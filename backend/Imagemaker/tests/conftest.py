import sys
from pathlib import Path

# Tests import the service as `app.*`, the same way `python run.py` does from this folder.
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
