"""Renderer and network are mocked: these tests never draw a card or leave the machine."""
import copy
import inspect

import pytest
import requests
from PIL import Image

from app.services import render_service
from app.services.payload_validation import PayloadError, validate_render_payload
from app.utils import image as image_utils

SECRET = "test-internal-secret-0123456789012345"


def make_payload() -> dict:
    """Mirrors createPayloadData in frontend/src/api/render.api.ts."""
    stat_ids = ["critRate", "atk", "critDmg", "atkPct", "hp", "resonanceBns", "critRate"]
    colors = ["#fff", "#fff", "#ffaa00", "#aaa", "#555", "#aaa", "#ffaa00"]
    return {
        "base": {"lang": "kr"},
        "user": {"server": "Asia", "name": "Tester", "uid": "123456789", "level": 80},
        "character": {
            "id": "rover_electro", "name": "방랑자", "constell": 2, "elementType": "electro",
            "weaponType": "sword", "attackType": "liberation", "mainStatType": "",
        },
        "weapon": {"id": "sword001", "name": "테스트 검", "stats": ["587", "24.3"], "statType": "critRate", "imgKey": "ico001"},
        "stats": {
            "statId": ["hp", "atk", "def", "resonanceBns", "critRate", "critDmg", "electroBns", "liberationBns"],
            "statName": ["HP", "공격력", "방어력", "공명 효율", "크리티컬", "크리티컬 피해", "전도 피해 보너스", "공명 해방 피해 보너스"],
            "statValue": ["18234", "2345", "1123", "124.5%", "72.3%", "251.4%", "52.0%", "36.0%"],
            "additionalValue": ["7234", "1345", "223", "24.5%", "67.3%", "101.4%", "52.0%", "36.0%"],
            "harmony": [["Thunder", "하늘을 가르는 뇌명", "5"]],
            "score": [201.3, 312.4],
        },
        "namecard": {"score": 312.4, "rank": "SSS"},
        "echoes": [
            {
                "id": "A01", "harmonyId": "Thunder",
                "stats": [
                    {"statId": stat_id, "statValue": "8.6%", "statColorHex": color}
                    for stat_id, color in zip(stat_ids, colors)
                ],
                "scores": ["40.2", "62.5"], "rank": "SSS",
            }
            for _ in range(5)
        ],
    }


def set_path(payload: dict, path: tuple, value):
    target = payload
    for key in path[:-1]:
        target = target[key]
    target[path[-1]] = value
    return payload


@pytest.fixture
def rendered(monkeypatch):
    calls = []

    def fake_render(payload):
        calls.append(payload)
        return b"png-bytes"

    monkeypatch.setattr(render_service, "render_profile_card", fake_render)
    return calls


def test_frontend_payload_is_accepted(rendered):
    assert render_service.prepare_render_data(make_payload()) == b"png-bytes"
    character = rendered[0]["character"]
    assert character["stand_image_url"].endswith("/character/rover_electro/stand.png?v=1")
    assert str(character["overlay_image_url"]).endswith("CharacterC2.png")


def test_frontend_edge_values_are_accepted(rendered):
    payload = make_payload()
    # Guest profile, empty slots, a character without echoes and the placeholder weapon.
    payload["user"] = {"server": "Guest", "name": "Guest", "uid": "--- --- ---", "level": "--"}
    payload["weapon"].update({"id": "dummy", "imgKey": "", "statType": "dummy", "stats": ["0", "0.0"]})
    payload["stats"]["harmony"] = []
    payload["namecard"] = {"score": 0, "rank": "Empty"}
    payload["echoes"] = [{"id": "", "harmonyId": "", "stats": [
        {"statId": "dummy", "statValue": "0", "statColorHex": "#555"}], "scores": ["0.0", "0.0"], "rank": "Empty"}]
    payload["character"]["id"] = "luuk_herssen"
    payload["character"]["constell"] = 0
    assert render_service.prepare_render_data(payload) == b"png-bytes"
    for lang in ("en", "jp", "zh"):
        validate_render_payload(set_path(make_payload(), ("base", "lang"), lang))


TRAVERSAL = "../../../../etc/passwd"


@pytest.mark.parametrize("path,value", [
    (("character", "id"), TRAVERSAL),
    (("character", "id"), "lily/../../secret"),
    (("character", "id"), "lily?x=1"),
    (("character", "id"), "a" * 65),
    (("character", "constell"), "0/../../../BG"),
    (("character", "constell"), 7),
    (("character", "elementType"), "..\\..\\x"),
    (("character", "mainStatType"), "atk.webp/../x"),
    (("character", "attackType"), "%2e%2e%2f"),
    (("character", "weaponType"), ".."),
    (("weapon", "imgKey"), "ico001/../../x"),
    (("weapon", "statType"), TRAVERSAL),
    (("stats", "statId", 3), TRAVERSAL),
    (("stats", "harmony", 0, 0), "Thunder/../x"),
    (("namecard", "rank"), "../SSS"),
    (("echoes", 0, "id"), "A01#frag"),
    (("echoes", 0, "harmonyId"), TRAVERSAL),
    (("echoes", 0, "rank"), "sss/.."),
    (("echoes", 4, "stats", 0, "statId"), "C:\\Windows\\win"),
    (("echoes", 0, "stats", 0, "statColorHex"), "red"),
    (("base", "lang"), "../kr"),
])
def test_path_like_values_are_rejected(rendered, path, value):
    with pytest.raises(PayloadError):
        render_service.prepare_render_data(set_path(make_payload(), path, value))
    assert rendered == [], "nothing is rendered or fetched for a rejected payload"


def test_legacy_flat_echo_stats_are_validated(rendered):
    payload = make_payload()
    payload["echoes"][0] = {"id": "A01", "harmonyId": "Thunder", "rank": "S", "scores": ["1.0", "2.0"],
                            "statId": ["atk"], "statValue": ["150"], "statColorHex": ["#fff"]}
    assert render_service.prepare_render_data(copy.deepcopy(payload)) == b"png-bytes"
    payload["echoes"][0]["statId"] = [TRAVERSAL]
    with pytest.raises(PayloadError):
        render_service.prepare_render_data(payload)


@pytest.mark.parametrize("mutate", [
    lambda p: p.__setitem__("echoes", p["echoes"] * 2),
    lambda p: p["echoes"][0].__setitem__("stats", p["echoes"][0]["stats"] * 2),
    lambda p: p["echoes"][0].__setitem__("scores", ["1.0"]),
    lambda p: p["stats"].__setitem__("harmony", [["Thunder", "x", "5"]] * 11),
    lambda p: p["stats"].__setitem__("statId", ["hp"] * 9),
    lambda p: p["stats"].__setitem__("statName", ["HP"] * 7),
    lambda p: p["stats"]["statName"].__setitem__(0, "가" * 101),
    lambda p: p["stats"]["statValue"].__setitem__(0, "9" * 25),
    lambda p: p["stats"]["harmony"][0].__setitem__(1, "x" * 101),
    lambda p: p["character"].__setitem__("name", "x" * 101),
    lambda p: p["weapon"].__setitem__("name", "x" * 5000),
    lambda p: p["weapon"].__setitem__("stats", ["1", "2", "3"]),
    lambda p: p["user"].__setitem__("name", "x" * 201),
    lambda p: p["user"].__setitem__("uid", "1" * 101),
    lambda p: p.__setitem__("stats", ["not", "an", "object"]),
    lambda p: p.__setitem__("echoes", {"0": {}}),
])
def test_oversized_or_malformed_values_are_rejected(rendered, mutate):
    payload = make_payload()
    mutate(payload)
    with pytest.raises(PayloadError):
        render_service.prepare_render_data(payload)
    assert rendered == []


def test_every_outbound_request_has_a_timeout(monkeypatch):
    seen = []

    def fake_get(url, **kwargs):
        seen.append(kwargs.get("timeout"))
        raise requests.Timeout("stalled")

    monkeypatch.setattr(image_utils.requests, "get", fake_get)
    base = Image.new("RGBA", (64, 64))
    url = "https://assets.invalid/x.png"

    # These helpers treat a missing image as optional and keep drawing.
    image_utils.draw_image(base, url, (0, 0, 8, 8))
    image_utils.draw_icon(base, url, (0, 0, 8, 8))
    image_utils.draw_contain_image(base, url, (0, 0, 8, 8))
    # These need the image, so the failure surfaces as one clean error type.
    for call in (
        lambda: image_utils.open_image(url),
        lambda: image_utils.paste_image(base, url, (0, 0, 8, 8)),
        lambda: image_utils.draw_rect_topleft_round(base, (0, 0, 8, 8), (0, 0, 1), 2, img_path=url),
    ):
        with pytest.raises(image_utils.ImageLoadError):
            call()

    assert seen == [image_utils.REQUEST_TIMEOUT] * 6
    assert image_utils.REQUEST_TIMEOUT == 10


def test_error_page_is_not_decoded_as_an_image(monkeypatch):
    class NotFound:
        content = b"<html>404</html>"

        def raise_for_status(self):
            raise requests.HTTPError("404")

    monkeypatch.setattr(image_utils.requests, "get", lambda url, **kwargs: NotFound())
    with pytest.raises(image_utils.ImageLoadError):
        image_utils.fetch_image("https://assets.invalid/missing.png")


def test_render_endpoint_runs_off_the_event_loop():
    from app.api.render import render_card

    # A plain function is dispatched to the threadpool; `async def` would block the loop.
    assert not inspect.iscoroutinefunction(render_card)


def test_api_status_codes(monkeypatch, rendered):
    pytest.importorskip("httpx")
    from fastapi.testclient import TestClient
    from app.main import app

    monkeypatch.setenv("INTERNAL_API_SECRET", SECRET)
    client = TestClient(app)
    headers = {"x-internal-secret": SECRET}

    ok = client.post("/render/card", json=make_payload(), headers=headers)
    assert ok.status_code == 200
    assert ok.headers["content-type"] == "image/png"
    assert ok.content == b"png-bytes"

    bad = client.post("/render/card", json=set_path(make_payload(), ("character", "id"), TRAVERSAL), headers=headers)
    assert bad.status_code == 422
    assert bad.json() == {"detail": "character.id: invalid id"}
    assert TRAVERSAL not in bad.text

    too_many = make_payload()
    too_many["echoes"] = too_many["echoes"] * 2
    assert client.post("/render/card", json=too_many, headers=headers).status_code == 422
    assert client.post("/render/card", json=["not", "an", "object"], headers=headers).status_code == 422
    assert client.post("/render/card", json=make_payload()).status_code == 401
    assert len(rendered) == 1

    def failing_render(payload):
        raise image_utils.ImageLoadError("image fetch failed")

    monkeypatch.setattr(render_service, "render_profile_card", failing_render)
    failed = client.post("/render/card", json=make_payload(), headers=headers)
    assert failed.status_code == 502
    assert failed.json() == {"detail": "asset load failed"}
