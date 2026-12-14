#!/usr/bin/env python3
"""Compatibility entry point for the shared independent-body validator."""
import runpy, sys
from pathlib import Path
sys.argv = [sys.argv[0], "surfer"]
runpy.run_path(str(Path(__file__).with_name("verify-independent-bodies.py")), run_name="__main__")
