"""Render one fixed card offline and print its pixel hash and render time.

Run from backend/Imagemaker:  python tests/bench_render.py [--runs 10] [--threads 4]

Remote asset requests are answered from backend/assets, so nothing leaves the machine.
The hash covers the decoded RGBA pixels, not the PNG bytes.
"""
import argparse
import copy
import hashlib
import statistics
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from io import BytesIO
from pathlib import Path
from urllib.parse import urlsplit

import requests
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from app.services import render_service  # noqa: E402

REMOTE_ASSET_DIR = ROOT.parent / "assets"

ECHO_STAT_IDS = ["critRate", "critDmg", "atkPct", "atk", "hp", "resonanceBns", "basicBns"]
ECHO_STAT_COLORS = ["#ffaa00", "#ffaa00", "#fff", "#aaa", "#555", "#aaa", "#fff"]

PAYLOAD = {
    "base": {"lang": "kr"},
    "user": {"server": "Asia", "name": "Tester", "uid": "123456789", "level": 80},
    "character": {
        "id": "camellya", "name": "카멜리아", "constell": 2, "elementType": "Havoc",
        "mainStatType": "atk", "attackType": "basic", "weaponType": "broadblade",
    },
    "weapon": {
        "id": "broadblade001", "name": "테스트 대검", "imgKey": "ico001",
        "statType": "critRate", "stats": ["587", "24.3"], "constell": 1,
    },
    "stats": {
        "statId": ["hp", "atk", "def", "critRate", "critDmg", "atkPct", "skillBns", "aeroBns"],
        "statName": ["HP", "공격력", "방어력", "크리티컬", "크리티컬 피해", "공격력%", "공명 스킬 피해 보너스", "기류 피해 보너스"],
        "statValue": ["18234", "2345", "1123", "72.3%", "251.4%", "43.2%", "36.0%", "52.0%"],
        "additionalValue": ["7234", "1345", "223", "67.3%", "101.4%", "43.2%", "36.0%", "52.0%"],
        "harmony": [["Adam", "A", 3], ["Clouds", "B", 2], ["Courage", "C", 2]],
        "score": ["180.0", "210.5"],
    },
    "namecard": {"score": 210.5, "rank": "SS"},
    "echoes": [
        {
            "id": f"A0{i + 1}", "harmonyId": "Clouds", "rank": "S",
            "stats": [
                {"statId": stat_id, "statValue": "8.6%", "statColorHex": color}
                for stat_id, color in zip(ECHO_STAT_IDS, ECHO_STAT_COLORS)
            ],
            "scores": ["30.0", "40.0"],
        }
        for i in range(5)
    ],
}


class _LocalResponse:
    def __init__(self, path: Path):
        self._path = path
        self.content = path.read_bytes() if path.is_file() else b""

    def raise_for_status(self):
        if not self._path.is_file():
            raise requests.HTTPError(f"404: {self._path}")


def _local_request(self, method, url, **kwargs):
    return _LocalResponse(REMOTE_ASSET_DIR / urlsplit(url).path.lstrip("/"))


def render(payload=PAYLOAD) -> tuple[bytes, float]:
    start = time.perf_counter()
    png = render_service.prepare_render_data(copy.deepcopy(payload))
    return png, time.perf_counter() - start


def pixel_hash(png: bytes) -> str:
    img = Image.open(BytesIO(png))
    assert img.mode == "RGBA", img.mode
    return hashlib.sha256(img.tobytes()).hexdigest()


def encode_seconds(png: bytes) -> float:
    """Time of the PNG save alone, re-saving the same pixels the way the renderer does."""
    img = Image.open(BytesIO(png))
    img.load()
    times = []
    for _ in range(5):
        start = time.perf_counter()
        img.save(BytesIO(), format="PNG")
        times.append(time.perf_counter() - start)
    return statistics.median(times)


def other_character_payload() -> dict:
    payload = copy.deepcopy(PAYLOAD)
    payload["character"].update({"id": "changli", "name": "장리"})
    return payload


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--runs", type=int, default=10)
    parser.add_argument("--threads", type=int, default=0)
    args = parser.parse_args()

    # requests.get and Session.get both end up here.
    requests.sessions.Session.request = _local_request

    png, first_seconds = render()
    first = pixel_hash(png)
    encode = encode_seconds(png)
    print("sha256", first)
    print(f"first render after start {first_seconds * 1000:.0f} ms")

    times = []
    for _ in range(args.runs):
        png, seconds = render()
        times.append(seconds)
        assert pixel_hash(png) == first, "hash changed between runs"
    if times:
        warm = statistics.median(times)
        print(f"warm median {warm * 1000:.0f} ms over {len(times)} runs "
              f"(min {min(times) * 1000:.0f}, max {max(times) * 1000:.0f}) "
              f"= draw {(warm - encode) * 1000:.0f} ms + png encode {encode * 1000:.0f} ms")

    # A different character while everything else is already warm.
    png, seconds = render(other_character_payload())
    print("sha256 other character", pixel_hash(png))
    print(f"other character, first time {seconds * 1000:.0f} ms")

    if args.threads:
        with ThreadPoolExecutor(args.threads) as pool:
            digests = list(pool.map(lambda _: pixel_hash(render()[0]), range(args.threads * 3)))
        assert set(digests) == {first}, "hash differs under concurrent renders"
        print(f"concurrent ok: {len(digests)} renders on {args.threads} threads, same hash")


if __name__ == "__main__":
    main()
