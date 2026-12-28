import sys
from pathlib import Path

# Tests import the service as `app.*`, the same way `python run.py` does from this folder.
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import pytest


@pytest.fixture(autouse=True)
def empty_image_caches(monkeypatch):
    """Each test starts without cached assets or text."""
    from collections import OrderedDict

    from app.utils import image as image_utils

    monkeypatch.setattr(image_utils, "_remote_cache", OrderedDict())
    monkeypatch.setattr(image_utils, "_remote_cache_bytes", 0)
    monkeypatch.setattr(image_utils, "_local_cache", {})
    monkeypatch.setattr(image_utils, "_layer_cache", OrderedDict())
    monkeypatch.setattr(image_utils, "_layer_cache_bytes", 0)

    from app.utils import text as text_utils

    monkeypatch.setattr(text_utils, "_mask_cache", OrderedDict())
