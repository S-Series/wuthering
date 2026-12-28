"""The speed-ups must not move a pixel: each is compared with the plain way of drawing."""
import random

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
