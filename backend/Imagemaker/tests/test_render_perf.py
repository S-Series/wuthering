"""The speed-ups must not move a pixel: each is compared with the plain way of drawing."""
import os
import random
from io import BytesIO
from pathlib import Path

from PIL import Image, ImageDraw

from app.utils import draw as draw_utils


def _noise(size=(300, 200)) -> Image.Image:
    img = Image.new("RGBA", size)
    img.putdata([(i * 7 % 256, i * 13 % 256, i * 29 % 256, i * 3 % 256) for i in range(size[0] * size[1])])
    return img


def _replace_file(path, img: Image.Image):
    """Overwrite an asset the way a later edit would: a fast rewrite can keep the same timestamp."""
    stamp = os.stat(path).st_mtime_ns + 2_000_000_000
    img.save(path)
    os.utime(path, ns=(stamp, stamp))


def _full_canvas_rect(base, rect, fill, border, border_width):
    x, y, w, h = rect
    overlay = Image.new("RGBA", base.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    draw.rectangle((x, y, x + w, y + h), fill=fill)
    if border:
        draw.line([(x, y), (x + w, y)], fill=border, width=border_width)
        draw.line([(x + w, y), (x + w, y + h)], fill=border, width=border_width)
        draw.line([(x + w, y + h), (x, y + h)], fill=border, width=border_width)
        draw.line([(x, y + h), (x, y)], fill=border, width=border_width)
    base.alpha_composite(overlay)


def _full_canvas_line(base, start, end, fill, width):
    overlay = Image.new("RGBA", base.size, (0, 0, 0, 0))
    ImageDraw.Draw(overlay).line([start, end], fill=fill, width=width)
    base.alpha_composite(overlay)


def _coord(rng, low, high):
    # Renderers pass floats such as a 1.5px height; include values that sit on rounding edges.
    return rng.randint(low, high) + rng.choice([0, 0, 0.25, 0.49, 0.5, 0.51, 0.75, 1.5])


def test_shape_sized_overlays_match_full_canvas_drawing():
    rng = random.Random(1)
    noise = _noise()

    for _ in range(1500):
        expected, actual = noise.copy(), noise.copy()
        color = tuple(rng.randint(0, 255) for _ in range(rng.choice([3, 4])))
        width = rng.randint(1, 5)

        if rng.random() < 0.6:
            # Includes rects partly or fully outside the canvas.
            rect = (_coord(rng, -40, 320), _coord(rng, -40, 220), _coord(rng, 0, 150), _coord(rng, 0, 120))
            fill = rng.choice([(0, 0, 0, 0), color])
            border = rng.choice([None, (255, 255, 255), (10, 20, 30, 120)])
            _full_canvas_rect(expected, rect, fill, border, width)
            draw_utils.draw_rect(actual, rect, fill, border, width)
            case = ("rect", rect, fill, border, width)
        else:
            start = (_coord(rng, -40, 320), _coord(rng, -40, 220))
            end = rng.choice([
                (start[0], _coord(rng, -40, 220)),
                (_coord(rng, -40, 320), start[1]),
                (_coord(rng, -40, 320), _coord(rng, -40, 220)),  # slanted
            ])
            _full_canvas_line(expected, start, end, color, width)
            draw_utils.draw_line(actual, start, end, color, width)
            case = ("line", start, end, color, width)

        assert actual.tobytes() == expected.tobytes(), case


def test_fonts_are_loaded_once_per_path_and_size(monkeypatch):
    from app.utils import text as text_utils

    loads = []
    real_truetype = text_utils.ImageFont.truetype

    def counting_truetype(path, size):
        loads.append((path, size))
        return real_truetype(path, size)

    monkeypatch.setattr(text_utils.ImageFont, "truetype", counting_truetype)
    monkeypatch.setattr(text_utils, "_font_cache", text_utils.threading.local())
    monkeypatch.chdir(Path(__file__).resolve().parents[1])  # font paths are relative

    base = Image.new("RGBA", (200, 60), (0, 0, 0, 255))
    for _ in range(3):
        text_utils.draw_text(base, "Lv.80", (5, 5), "num", 28)
        text_utils.get_text_size("num", "Lv.80", 28, False)
    text_utils.draw_text(base, "Lv.80", (5, 30), "num", 21)

    assert loads == [(text_utils.NUM_FONT_PATH, 28), (text_utils.NUM_FONT_PATH, 21)]


def test_missing_font_still_falls_back_and_is_not_cached(monkeypatch):
    from app.utils import text as text_utils

    monkeypatch.setattr(text_utils, "_font_cache", text_utils.threading.local())
    monkeypatch.setitem(text_utils.FONT_MAP, "num", "./fonts/does-not-exist.ttf")

    base = Image.new("RGBA", (200, 60), (0, 0, 0, 255))
    text_utils.draw_text(base, "Lv.80", (5, 5), "num", 28)  # default font, no exception

    assert base.getbbox() is not None
    assert text_utils._font_cache.__dict__.get("fonts", {}) == {}


def _png_bytes(color, size=(4, 4)) -> bytes:
    buffer = BytesIO()
    Image.new("RGBA", size, color).save(buffer, format="PNG")
    return buffer.getvalue()


class _Response:
    def __init__(self, content: bytes):
        self.content = content

    def raise_for_status(self):
        pass


def _serve(monkeypatch, pages: dict) -> list:
    from app.utils import image as image_utils

    requested = []

    def fake_get(url, **kwargs):
        requested.append(url)
        return _Response(pages[url])

    monkeypatch.setattr(image_utils._session, "get", fake_get)
    return requested


def test_remote_asset_is_downloaded_once_and_callers_get_separate_images(monkeypatch):
    from app.utils import image as image_utils

    url = "https://assets.invalid/a.png"
    requested = _serve(monkeypatch, {url: _png_bytes((10, 20, 30, 255))})

    first = image_utils.fetch_image(url)
    first.putpixel((0, 0), (0, 0, 0, 0))  # a caller editing its image must not affect the next one
    second = image_utils.fetch_image(url)

    assert requested == [url]
    assert second.getpixel((0, 0)) == (10, 20, 30, 255)
    assert isinstance(image_utils._remote_cache[url], bytes)


def test_remote_cache_drops_least_recently_used_over_the_cap(monkeypatch):
    from app.utils import image as image_utils

    pages = {f"https://assets.invalid/{name}.png": _png_bytes((i, i, i, 255)) for i, name in enumerate("abc")}
    a, b, c = pages
    size = len(pages[a])
    assert all(len(data) == size for data in pages.values())
    monkeypatch.setattr(image_utils, "REMOTE_CACHE_MAX_BYTES", size * 2)
    requested = _serve(monkeypatch, pages)

    image_utils.fetch_image(a)
    image_utils.fetch_image(b)
    image_utils.fetch_image(a)  # a is now the most recently used
    image_utils.fetch_image(c)  # over the cap: b goes

    assert list(image_utils._remote_cache) == [a, c]
    assert image_utils._remote_cache_bytes == size * 2
    image_utils.fetch_image(b)
    assert requested == [a, b, c, b]


def test_remote_response_that_is_not_an_image_is_not_cached(monkeypatch):
    from app.utils import image as image_utils

    url = "https://assets.invalid/page.png"
    requested = _serve(monkeypatch, {url: b"<html>maintenance</html>"})

    for _ in range(2):
        try:
            image_utils.fetch_image(url)
        except image_utils.ImageLoadError:
            pass
        else:
            raise AssertionError("an HTML page was decoded as an image")

    assert requested == [url, url]
    assert image_utils._remote_cache_bytes == 0


def test_local_asset_is_decoded_once_and_callers_get_copies(monkeypatch, tmp_path):
    from app.utils import image as image_utils

    path = tmp_path / "icon.png"
    path.write_bytes(_png_bytes((10, 20, 30, 255)))

    opened = []
    real_open = Image.open
    monkeypatch.setattr(image_utils.Image, "open", lambda source: opened.append(source) or real_open(source))

    first = image_utils.load_local_image(str(path))
    first.putpixel((0, 0), (0, 0, 0, 0))
    second = image_utils.load_local_image(str(path))

    assert len(opened) == 1
    assert second.getpixel((0, 0)) == (10, 20, 30, 255)

    # A replaced file is decoded again.
    _replace_file(path, Image.new("RGBA", (5, 5), (200, 0, 0, 255)))
    assert image_utils.load_local_image(str(path)).size == (5, 5)
    assert len(opened) == 2


def test_missing_local_asset_raises_like_image_open(tmp_path):
    from app.utils import image as image_utils

    try:
        image_utils.load_local_image(str(tmp_path / "missing.png"))
    except FileNotFoundError:
        pass
    else:
        raise AssertionError("expected FileNotFoundError")


def test_caches_are_safe_under_concurrent_use(monkeypatch, tmp_path):
    from concurrent.futures import ThreadPoolExecutor

    from app.utils import image as image_utils

    pages = {f"https://assets.invalid/{i}.png": _png_bytes((i, i, i, 255), size=(32, 32)) for i in range(12)}
    monkeypatch.setattr(image_utils, "REMOTE_CACHE_MAX_BYTES", len(next(iter(pages.values()))) * 4)
    _serve(monkeypatch, pages)
    local = tmp_path / "icon.png"
    local.write_bytes(_png_bytes((1, 2, 3, 255)))

    def work(i):
        url = f"https://assets.invalid/{i % 12}.png"
        remote = image_utils.fetch_image(url).getpixel((0, 0))
        return remote == (i % 12, i % 12, i % 12, 255) and image_utils.load_local_image(str(local)).getpixel((0, 0)) == (1, 2, 3, 255)

    with ThreadPoolExecutor(8) as pool:
        assert all(pool.map(work, range(400)))

    assert image_utils._remote_cache_bytes == sum(len(data) for data in image_utils._remote_cache.values())
    assert image_utils._remote_cache_bytes <= image_utils.REMOTE_CACHE_MAX_BYTES


def _asset(tmp_path, name="asset.png", size=(40, 30)) -> str:
    path = tmp_path / name
    img = Image.new("RGBA", size)
    img.putdata([(i * 5 % 256, i * 11 % 256, i * 17 % 256, 55 + i * 7 % 200) for i in range(size[0] * size[1])])
    img.save(path)
    return str(path)


def _layer_draw_calls(path):
    from app.utils import image as image_utils

    return {
        "paste": lambda base: image_utils.paste_image(base, path, (10, 12, 50, 40)),
        "image": lambda base: image_utils.draw_image(base, path, (10, 12, 50, 40), (3, -2, 1.2), (200, 180, 255), 0.7),
        "contain": lambda base: image_utils.draw_contain_image(
            base, path, (10, 12, 50, 40), (3, -2, 0.9), opacity=0.8,
            glow_color=(255, 225, 120), glow_radius=4, glow_opacity=0.3,
        ),
        "topleft_round": lambda base: image_utils.draw_rect_topleft_round(
            base, (10, 12, 50, 40), (3, -2, 1.1), 8, border=((200, 200, 200), 3), img_path=path,
        ),
        "topleft_round_fill": lambda base: image_utils.draw_rect_topleft_round(
            base, (10, 12, 50, 40), (0, 0, 1), 8, fill=(1, 2, 3), color_filter=(250, 240, 230), img_path=path,
        ),
        "icon": lambda base: image_utils.draw_icon(base, path, (10, 12, 50, 40), (3, -2, 1.2), opacity=0.4),
    }


def test_cached_layers_draw_the_same_pixels_as_uncached(monkeypatch, tmp_path):
    from app.utils import image as image_utils

    path = _asset(tmp_path)
    noise = _noise((120, 90))

    calls = _layer_draw_calls(path)

    monkeypatch.setattr(image_utils, "LAYER_CACHE_MAX_BYTES", 0)  # nothing fits: every call builds
    expected = {}
    for name, call in calls.items():
        expected[name] = noise.copy()
        call(expected[name])
        assert expected[name].tobytes() != noise.tobytes(), name
    assert not image_utils._layer_cache

    monkeypatch.setattr(image_utils, "LAYER_CACHE_MAX_BYTES", 10**7)
    for attempt in ("build", "hit", "hit again"):
        for name, call in calls.items():
            actual = noise.copy()
            call(actual)
            assert actual.tobytes() == expected[name].tobytes(), (name, attempt)

    assert len(image_utils._layer_cache) == 6


def test_layer_is_built_once_and_rebuilt_when_the_file_changes(monkeypatch, tmp_path):
    from app.utils import image as image_utils

    path = _asset(tmp_path)
    loads = []
    real_load = image_utils.load_local_image
    monkeypatch.setattr(image_utils, "load_local_image", lambda p: loads.append(p) or real_load(p))

    first = Image.new("RGBA", (120, 90))
    for _ in range(3):
        image_utils.draw_icon(first, path, (10, 12, 50, 40))
    assert len(loads) == 1

    # Same call at another position reuses the layer; another size does not.
    image_utils.draw_icon(first, path, (60, 40, 50, 40))
    assert len(loads) == 1
    image_utils.draw_icon(first, path, (10, 12, 30, 30))
    assert len(loads) == 2

    _replace_file(path, Image.new("RGBA", (41, 30), (255, 0, 0, 255)))
    second = Image.new("RGBA", (120, 90))
    image_utils.draw_icon(second, path, (10, 12, 50, 40))
    assert len(loads) == 3
    assert second.getpixel((35, 32)) == (255, 0, 0, 255)


def test_layer_cache_drops_least_recently_used_over_the_cap(monkeypatch, tmp_path):
    from app.utils import image as image_utils

    paths = [_asset(tmp_path, f"{name}.png") for name in "abc"]
    layer_bytes = 50 * 40 * 4
    monkeypatch.setattr(image_utils, "LAYER_CACHE_MAX_BYTES", layer_bytes * 2)
    base = Image.new("RGBA", (120, 90))

    def draw(path):
        image_utils.draw_icon(base, path, (0, 0, 50, 40))

    draw(paths[0])
    draw(paths[1])
    draw(paths[0])  # a is now the most recently used
    draw(paths[2])  # over the cap: b goes

    assert [key[1][0] for key in image_utils._layer_cache] == [paths[0], paths[2]]
    assert image_utils._layer_cache_bytes == layer_bytes * 2


def test_failed_layer_is_not_cached_and_errors_stay_the_same(monkeypatch, tmp_path):
    from app.utils import image as image_utils

    url = "https://assets.invalid/stand.png"
    requested = _serve(monkeypatch, {url: b"<html>maintenance</html>"})
    base = Image.new("RGBA", (64, 64))
    missing = str(tmp_path / "missing.png")

    for _ in range(2):
        image_utils.draw_icon(base, url, (0, 0, 8, 8))  # optional image: skipped
        image_utils.draw_image(base, missing, (0, 0, 8, 8))
        for call in (
            lambda: image_utils.paste_image(base, url, (0, 0, 8, 8)),
            lambda: image_utils.draw_rect_topleft_round(base, (0, 0, 8, 8), (0, 0, 1), 2, img_path=url),
            lambda: image_utils.draw_rect_topleft_round(base, (0, 0, 8, 8), (0, 0, 1), 2, img_path=missing),
        ):
            try:
                call()
            except image_utils.ImageLoadError:
                pass
            else:
                raise AssertionError("expected ImageLoadError")

    assert len(requested) == 6
    assert not image_utils._layer_cache
    assert base.getbbox() is None


def test_layer_cache_is_safe_under_concurrent_use(monkeypatch, tmp_path):
    from concurrent.futures import ThreadPoolExecutor

    from app.utils import image as image_utils

    paths = [_asset(tmp_path, f"{i}.png") for i in range(6)]
    monkeypatch.setattr(image_utils, "LAYER_CACHE_MAX_BYTES", 50 * 40 * 4 * 3)
    noise = _noise((120, 90))

    def render(i):
        base = noise.copy()
        for call in _layer_draw_calls(paths[i % 6]).values():
            call(base)
        return i % 6, base.tobytes()

    expected = dict(render(i) for i in range(6))
    with ThreadPoolExecutor(8) as pool:
        results = list(pool.map(render, range(240)))

    assert all(pixels == expected[i] for i, pixels in results)
    assert image_utils._layer_cache_bytes == sum(size for _, size in image_utils._layer_cache.values())
    assert image_utils._layer_cache_bytes <= image_utils.LAYER_CACHE_MAX_BYTES


def test_background_canvas_matches_paste_onto_a_transparent_canvas(monkeypatch, tmp_path):
    from app.utils import image as image_utils

    # Translucent background: the mask paste is not a plain copy of the image.
    path = _asset(tmp_path, "bg.png", size=(37, 23))
    expected = Image.new("RGBA", (120, 90), (0, 0, 0, 0))
    image_utils.paste_image(expected, path, (0, 0, 120, 90))

    loads = []
    real_load = image_utils.load_local_image
    monkeypatch.setattr(image_utils, "load_local_image", lambda p: loads.append(p) or real_load(p))

    first = image_utils.new_canvas_with_background((120, 90), Path(path))
    assert first.tobytes() == expected.tobytes()

    first.paste((255, 0, 0, 255), (0, 0, 120, 90))  # a render drawing on its canvas
    second = image_utils.new_canvas_with_background((120, 90), Path(path))
    assert second.tobytes() == expected.tobytes()
    assert len(loads) == 1

    _replace_file(path, Image.new("RGBA", (12, 9), (0, 200, 0, 255)))
    assert image_utils.new_canvas_with_background((120, 90), path).getpixel((60, 45)) == (0, 200, 0, 255)


TEXT_CASES = [
    # text, xy, lang, size, color, anchor, bold
    ("Lv.80 Tester", (12, 10), "en", 22, (255, 255, 255, 255), "lt", True),
    ("크리티컬 피해", (20.5, 40.25), "kr", 28, (255, 255, 255, 255), "lm", True),
    ("251.4%", (290, 40), "num", 28, (255, 170, 0), "rm", False),
    ("251.4%", (290.5, 70), "num", 28, (255, 255, 255, 180), "rm", False),
    ("✦✦✦", (150, 95), "symbol", 30, (100, 100, 100), "lt", False),
    ("Unofficial", (150, 130), "en", 22.5, (255, 255, 255, 180), "mb", False),
]


def _draw_text_cases(draw_one) -> bytes:
    base = _noise((300, 140))
    for case in TEXT_CASES:
        draw_one(base, *case)
    return base.tobytes()


def _plain_pillow_text(base, text, xy, lang, size, color, anchor, bold):
    from PIL import ImageFont

    from app.utils import text as text_utils

    font = ImageFont.truetype(text_utils.FONT_MAP[lang + ("_bold" if bold else "")], size)
    ImageDraw.Draw(base).text(xy, text, fill=color, font=font, anchor=anchor)


def _cached_text(base, text, xy, lang, size, color, anchor, bold):
    from app.utils import text as text_utils

    text_utils.draw_text(base, text, xy, lang, size, color, anchor, bold)


def test_cached_text_masks_draw_the_same_pixels_as_plain_pillow(monkeypatch):
    from PIL import ImageFont

    from app.utils import text as text_utils

    monkeypatch.chdir(Path(__file__).resolve().parents[1])  # font paths are relative
    monkeypatch.setattr(text_utils, "_font_cache", text_utils.threading.local())
    expected = _draw_text_cases(_plain_pillow_text)

    rasterized = []
    real_getmask2 = ImageFont.FreeTypeFont.getmask2

    def counting_getmask2(self, text, *args, **kwargs):
        rasterized.append(text)
        return real_getmask2(self, text, *args, **kwargs)

    monkeypatch.setattr(ImageFont.FreeTypeFont, "getmask2", counting_getmask2)

    for attempt in ("build", "hit", "hit again"):
        assert _draw_text_cases(_cached_text) == expected, attempt

    # "251.4%" is drawn twice but at a different fractional x, which is a different mask.
    assert sorted(rasterized) == sorted(case[0] for case in TEXT_CASES)


def test_text_mask_cache_drops_least_recently_used_over_the_cap(monkeypatch):
    from app.utils import text as text_utils

    monkeypatch.chdir(Path(__file__).resolve().parents[1])
    monkeypatch.setattr(text_utils, "_font_cache", text_utils.threading.local())
    monkeypatch.setattr(text_utils, "TEXT_MASK_CACHE_MAX_ENTRIES", 2)
    base = Image.new("RGBA", (200, 60))

    for text in ("a", "b", "a", "c"):  # a is used again before c arrives, so b goes
        text_utils.draw_text(base, text, (5, 5), "num", 28)

    assert [key[3] for key in text_utils._mask_cache] == ["a", "c"]


def test_text_mask_cache_is_safe_under_concurrent_use(monkeypatch):
    from concurrent.futures import ThreadPoolExecutor

    from app.utils import text as text_utils

    monkeypatch.chdir(Path(__file__).resolve().parents[1])
    monkeypatch.setattr(text_utils, "_font_cache", text_utils.threading.local())
    monkeypatch.setattr(text_utils, "TEXT_MASK_CACHE_MAX_ENTRIES", 4)  # keeps evicting while threads draw
    expected = _draw_text_cases(_plain_pillow_text)

    with ThreadPoolExecutor(8) as pool:
        results = list(pool.map(lambda _: _draw_text_cases(_cached_text), range(160)))

    assert all(pixels == expected for pixels in results)
    assert len(text_utils._mask_cache) <= 4
