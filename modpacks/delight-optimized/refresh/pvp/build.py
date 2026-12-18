"""Compatibility entry point. Build the standard 1.21.11 pack and its PvP module together."""
from pathlib import Path
import runpy
import sys

if __name__ == '__main__':
    sys.argv.insert(1, '1.21.11')
    runpy.run_path(str(Path(__file__).resolve().parents[1] / 'packs.py'), run_name='__main__')
