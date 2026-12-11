"""Reject render payloads that could reach unexpected files/URLs or exhaust the renderer.

Every value that render_service interpolates into a local path or an asset URL must pass
ID_PATTERN. Limits follow what frontend/src/api/render.api.ts sends, with headroom.
"""
import re

ID_PATTERN = re.compile(r"^[A-Za-z0-9_-]{1,64}$")
COLOR_PATTERN = re.compile(r"^#?(?:[0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$")
LANGS = ("kr", "en", "jp", "zh")

MAX_TEXT = 100
MAX_USER_NAME = 200
MAX_VALUE_TEXT = 24
STAT_ROWS = 8
MAX_HARMONY = 10
MAX_ECHOES = 5
MAX_ECHO_STATS = 8
MAX_CONSTELL = 6
MAX_WEAPON_CONSTELL = 5


class PayloadError(ValueError):
    """Short, client-safe description of the first invalid field."""


def _fail(field: str, reason: str):
    raise PayloadError(f"{field}: {reason}")


def _section(payload: dict, key: str) -> dict:
    value = payload.get(key, {})
    if not isinstance(value, dict):
        _fail(key, "must be an object")
    return value


def _id(value, field: str, required: bool = False):
    # Empty values fall back to the "default" asset in render_service.
    if value is None or value == "":
        if required:
            _fail(field, "is required")
        return
    if not isinstance(value, str) or not ID_PATTERN.fullmatch(value):
        _fail(field, "invalid id")


def _text(value, field: str, limit: int = MAX_TEXT, required: bool = False, numbers: bool = True):
    if value is None:
        if required:
            _fail(field, "is required")
        return
    if isinstance(value, bool):
        _fail(field, "must be text")
    if isinstance(value, (int, float)):
        if not numbers:
            _fail(field, "must be text")
        return
    if not isinstance(value, str):
        _fail(field, "must be text")
    if len(value) > limit:
        _fail(field, "too long")


def _number(value, field: str, required: bool = False):
    if value is None:
        if required:
            _fail(field, "is required")
        return
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        _fail(field, "must be a number")


def _int_range(value, field: str, low: int, high: int):
    if value is None:
        return
    if isinstance(value, bool) or not isinstance(value, int) or not low <= value <= high:
        _fail(field, f"must be an integer from {low} to {high}")


def _list(value, field: str, *, exact: int | None = None, maximum: int | None = None, required: bool = True):
    if value is None and not required:
        return []
    if not isinstance(value, (list, tuple)):
        _fail(field, "must be a list")
    if exact is not None and len(value) != exact:
        _fail(field, f"must have {exact} items")
    if maximum is not None and len(value) > maximum:
        _fail(field, f"must have at most {maximum} items")
    return value


def _color(value, field: str):
    if not isinstance(value, str) or not COLOR_PATTERN.fullmatch(value):
        _fail(field, "invalid color")


def _validate_echo(echo, field: str):
    if not isinstance(echo, dict):
        _fail(field, "must be an object")

    _id(echo.get("id"), f"{field}.id")
    _id(echo.get("harmonyId"), f"{field}.harmonyId")
    _id(echo.get("rank"), f"{field}.rank")

    if "stats" in echo:
        for j, stat in enumerate(_list(echo["stats"], f"{field}.stats", maximum=MAX_ECHO_STATS)):
            stat_field = f"{field}.stats[{j}]"
            if not isinstance(stat, dict):
                _fail(stat_field, "must be an object")
            _id(stat.get("statId"), f"{stat_field}.statId")
            _text(stat.get("statValue"), f"{stat_field}.statValue", MAX_VALUE_TEXT)
            _color(stat.get("statColorHex"), f"{stat_field}.statColorHex")
    else:
        # Legacy flat form: three parallel lists.
        for j, stat_id in enumerate(_list(echo.get("statId"), f"{field}.statId", maximum=MAX_ECHO_STATS, required=False)):
            _id(stat_id, f"{field}.statId[{j}]")
        for j, value in enumerate(_list(echo.get("statValue"), f"{field}.statValue", maximum=MAX_ECHO_STATS, required=False)):
            _text(value, f"{field}.statValue[{j}]", MAX_VALUE_TEXT)
        for j, color in enumerate(_list(echo.get("statColorHex"), f"{field}.statColorHex", maximum=MAX_ECHO_STATS, required=False)):
            _color(color, f"{field}.statColorHex[{j}]")

    for j, score in enumerate(_list(echo.get("scores"), f"{field}.scores", exact=2)):
        _text(score, f"{field}.scores[{j}]", MAX_VALUE_TEXT, required=True)


def validate_render_payload(payload) -> None:
    """Raise PayloadError unless the payload is safe to hand to the renderer."""
    if not isinstance(payload, dict):
        _fail("payload", "must be an object")

    base = _section(payload, "base")
    if base.get("lang") not in LANGS:
        _fail("base.lang", "unsupported language")

    character = _section(payload, "character")
    _id(character.get("id"), "character.id")
    _text(character.get("name"), "character.name", numbers=False)
    _int_range(character.get("constell"), "character.constell", 0, MAX_CONSTELL)
    for key in ("elementType", "mainStatType", "attackType", "weaponType"):
        _id(character.get(key), f"character.{key}")

    user = _section(payload, "user")
    _text(user.get("server"), "user.server", numbers=False)
    _text(user.get("name"), "user.name", MAX_USER_NAME, numbers=False)
    _text(user.get("uid"), "user.uid", numbers=False)
    _text(user.get("level"), "user.level", MAX_VALUE_TEXT)

    weapon = _section(payload, "weapon")
    _id(weapon.get("imgKey"), "weapon.imgKey")
    _id(weapon.get("statType"), "weapon.statType")
    _text(weapon.get("name"), "weapon.name", numbers=False)
    _int_range(weapon.get("constell"), "weapon.constell", 0, MAX_WEAPON_CONSTELL)
    for i, value in enumerate(_list(weapon.get("stats"), "weapon.stats", exact=2)):
        if not isinstance(value, str):
            _fail(f"weapon.stats[{i}]", "must be text")
        _text(value, f"weapon.stats[{i}]", MAX_VALUE_TEXT)

    stats = _section(payload, "stats")
    for i, stat_id in enumerate(_list(stats.get("statId"), "stats.statId", exact=STAT_ROWS)):
        _id(stat_id, f"stats.statId[{i}]", required=True)
    for i, name in enumerate(_list(stats.get("statName"), "stats.statName", exact=STAT_ROWS)):
        _text(name, f"stats.statName[{i}]", required=True)
    for i, value in enumerate(_list(stats.get("statValue"), "stats.statValue", exact=STAT_ROWS)):
        _text(value, f"stats.statValue[{i}]", MAX_VALUE_TEXT, required=True)
    for i, value in enumerate(_list(stats.get("additionalValue"), "stats.additionalValue", exact=STAT_ROWS)):
        _text(value, f"stats.additionalValue[{i}]", MAX_VALUE_TEXT, required=True, numbers=False)
    for i, item in enumerate(_list(stats.get("harmony"), "stats.harmony", maximum=MAX_HARMONY, required=False)):
        field = f"stats.harmony[{i}]"
        item = _list(item, field, maximum=3)
        if len(item) > 0:
            _id(item[0], f"{field}[0]", required=True)
        if len(item) > 1:
            _text(item[1], f"{field}[1]", required=True, numbers=False)
        if len(item) > 2:
            _text(item[2], f"{field}[2]", MAX_VALUE_TEXT, required=True)
    for i, score in enumerate(_list(stats.get("score"), "stats.score", exact=2)):
        _text(score, f"stats.score[{i}]", MAX_VALUE_TEXT, required=True)

    namecard = _section(payload, "namecard")
    _number(namecard.get("score"), "namecard.score")
    _id(namecard.get("rank"), "namecard.rank")

    echoes = payload.get("echoes", [])
    for i, echo in enumerate(_list(echoes, "echoes", maximum=MAX_ECHOES)):
        _validate_echo(echo, f"echoes[{i}]")
