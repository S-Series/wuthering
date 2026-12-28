import threading
from collections import OrderedDict

from PIL import Image, ImageDraw, ImageFont

KR_FONT_PATH = "./fonts/PretendardVariable.ttf"
EN_FONT_PATH = "./fonts/Roboto-Medium.ttf"
JP_FONT_PATH = "./fonts/NotoSansJP-Regular.ttf"
ZH_FONT_PATH = "./fonts/NotoSansTC-Regular.ttf"
NUM_FONT_PATH = "./fonts/WantedSans-Medium.ttf"

KR_FONT_BOLD_PATH = "./fonts/Pretendard-Bold.ttf"
EN_FONT_BOLD_PATH = "./fonts/Roboto-Bold.ttf"
JP_FONT_BOLD_PATH = "./fonts/NotoSansJP-Bold.ttf"
ZH_FONT_BOLD_PATH = "./fonts/NotoSansTC-Bold.ttf"
NUM_FONT_BOLD_PATH = "./fonts/WantedSans-Bold.ttf"

SYMBOL_FONT_PATH = "./fonts/Symbola.ttf"

FONT_MAP = {
    "kr": KR_FONT_PATH,
    "kr_bold": KR_FONT_BOLD_PATH,
    "en": EN_FONT_PATH,
    "en_bold": EN_FONT_BOLD_PATH,
    "jp": JP_FONT_PATH,
    "jp_bold": JP_FONT_BOLD_PATH,
    "zh": ZH_FONT_PATH,
    "zh_bold": ZH_FONT_BOLD_PATH,
    "num": NUM_FONT_PATH,
    "num_bold": NUM_FONT_BOLD_PATH,

    "symbol": SYMBOL_FONT_PATH,
}


# A card asks for the same few (font, size) pairs about a hundred times.
# Kept per thread: renders run in parallel threads and a FreeType face is not safe to share.
_font_cache = threading.local()


# Rendered text masks, least recently used first. Labels, stat names and most values repeat
# from card to card, so they are rasterized once. Shared by all threads: a mask is only read.
TEXT_MASK_CACHE_MAX_ENTRIES = 512
_mask_cache: OrderedDict = OrderedDict()
_mask_cache_lock = threading.Lock()


class _MaskCachingFont(ImageFont.FreeTypeFont):
    """A FreeTypeFont that reuses the mask of text it has already rendered."""

    def getmask2(self, text, mode="", direction=None, features=None, language=None,
                 stroke_width=0, anchor=None, ink=0, start=None, *args, **kwargs):
        def render():
            return super(_MaskCachingFont, self).getmask2(
                text, mode, direction, features, language, stroke_width, anchor, ink, start,
                *args, **kwargs,
            )

        # ImageDraw writes into an RGBA (colour glyph) mask, so those are never shared.
        if mode == "RGBA" or args:
            return render()

        key = (
            self.path, self.size, self.index, text, mode, direction,
            tuple(features) if features else None, language, stroke_width, anchor, ink,
            tuple(start) if start else None, tuple(sorted(kwargs.items())),
        )
        try:
            with _mask_cache_lock:
                cached = _mask_cache.get(key)
                if cached is not None:
                    _mask_cache.move_to_end(key)
                    return cached
        except TypeError:  # an unhashable argument
            return render()

        result = render()
        with _mask_cache_lock:
            _mask_cache[key] = result
            _mask_cache.move_to_end(key)
            while len(_mask_cache) > TEXT_MASK_CACHE_MAX_ENTRIES:
                _mask_cache.popitem(last=False)
        return result


def _truetype(font_path: str, size):
    fonts = _font_cache.__dict__.setdefault("fonts", {})
    key = (font_path, size)
    font = fonts.get(key)
    if font is None:
        # truetype() finds the file and raises as before; the same font is then reopened
        # as the mask-caching kind.
        found = ImageFont.truetype(font_path, size)
        font = fonts[key] = _MaskCachingFont(
            found.path, found.size, found.index, found.encoding, found.layout_engine
        )
    return font


def get_text_size(lang:str, text:str, size:int, is_bold:bool):
    font_code = f"{lang}{"_bold" if is_bold else ""}"
    font = _truetype(FONT_MAP[font_code] or FONT_MAP["kr"], size)
    bbox = font.getbbox(text)
    width = bbox[2] - bbox[0]
    height = bbox[3] - bbox[1]
    return width, height


def load_font(lang, font_size: int, is_bold: bool):
    try:
        key = key = lang.lower() + ("_bold" if is_bold else "")
        font_path = FONT_MAP.get(key, NUM_FONT_PATH)
        return _truetype(font_path, font_size)
    except OSError:
        return ImageFont.load_default()


def draw_text(base, text, xy, lang, font_size = 16, color = (255,255,255,255), anchor="lt", is_bold=False):
    draw = ImageDraw.Draw(base)
    if not isinstance(text, str):
        text = str(text) if text is not None else ""
    # --------------------------------------------------------
    try:
        font = load_font(lang, font_size, is_bold)
    except OSError:
        print("*Text Load Failed*: ", OSError)
        font = ImageFont.load_default()
    # --------------------------------------------------------
    try:
        draw.text(xy, text, fill=color, font=font, anchor=anchor)
    except OSError:
        print("*Text Draw Failed*: ", OSError)