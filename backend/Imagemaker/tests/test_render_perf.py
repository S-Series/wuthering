"""The speed-ups must not move a pixel: each is compared with the plain way of drawing."""
import random
from pathlib import Path

from PIL import Image, ImageDraw

from app.utils import draw as draw_utils


def _noise(size=(300, 200)) -> Image.Image:
    img = Image.new("RGBA", size)
    img.putdata([(i * 7 % 256, i * 13 % 256, i * 29 % 256, i * 3 % 256) for i in range(size[0] * size[1])])
    return img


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
