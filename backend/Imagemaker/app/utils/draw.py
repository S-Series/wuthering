import math

from PIL import Image, ImageDraw


def _shape_overlay(base: Image.Image, x0, y0, x1, y1, pad: int):
    """Transparent overlay covering only the shape's bounding box (plus pad), clipped to base.

    Returns (overlay, left, top), or None when the box lies outside base.
    left/top are integers, so shifting coordinates by them keeps their fractional parts.
    """
    left = max(0, math.floor(min(x0, x1)) - pad)
    top = max(0, math.floor(min(y0, y1)) - pad)
    right = min(base.width, math.ceil(max(x0, x1)) + pad + 1)
    bottom = min(base.height, math.ceil(max(y0, y1)) + pad + 1)

    if right <= left or bottom <= top:
        return None

    return Image.new("RGBA", (right - left, bottom - top), (0, 0, 0, 0)), left, top


def draw_rect(base: Image.Image, rect: tuple[int, int, int, int], fill, border=None, border_width=1):
    x, y, w, h = rect
    x1, y1 = x + w, y + h

    target = _shape_overlay(base, x, y, x1, y1, (border_width if border else 0) + 2)
    if target is None:
        return
    overlay, left, top = target
    # Far corners are summed before shifting so float rounding matches unshifted drawing.
    x, y, x1, y1 = x - left, y - top, x1 - left, y1 - top

    draw = ImageDraw.Draw(overlay)
    draw.rectangle((x, y, x1, y1), fill=fill)

    if border:
        bw = border_width
        draw.line([(x, y), (x1, y)], fill=border, width=bw)
        draw.line([(x1, y), (x1, y1)], fill=border, width=bw)
        draw.line([(x1, y1), (x, y1)], fill=border, width=bw)
        draw.line([(x, y1), (x, y)], fill=border, width=bw)

    base.alpha_composite(overlay, dest=(left, top))


def draw_rounded_rect(
    base: Image.Image,
    rect: tuple[int, int, int, int],
    radius: int,
    fill
):
    x, y, w, h = rect

    overlay = Image.new("RGBA", base.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    draw.rounded_rectangle((x, y, x + w, y + h), radius=radius, fill=fill)

    base.alpha_composite(overlay)


def draw_line(
    base: Image.Image,
    start: tuple[int, int],
    end: tuple[int, int],
    fill,
    width: int = 1
):
    left, top = 0, 0

    if start[0] == end[0] or start[1] == end[1]:
        target = _shape_overlay(base, start[0], start[1], end[0], end[1], width + 2)
        if target is None:
            return
        overlay, left, top = target
        start = (start[0] - left, start[1] - top)
        end = (end[0] - left, end[1] - top)
    else:
        # Slanted lines keep the full-canvas overlay.
        overlay = Image.new("RGBA", base.size, (0, 0, 0, 0))

    draw = ImageDraw.Draw(overlay)
    draw.line([start, end], fill=fill, width=width)

    base.alpha_composite(overlay, dest=(left, top))
