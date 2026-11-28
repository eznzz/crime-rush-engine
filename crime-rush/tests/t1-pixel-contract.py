#!/usr/bin/env python3
"""Verify the canonical alpha contract of the approved T1 generation standard."""
from pathlib import Path
from hashlib import sha256
import json
from PIL import Image

root = Path(__file__).resolve().parents[2]
t1 = root / "crime-rush-library/vehicles/t1"
policy = json.loads((t1 / "reference.json").read_text())["artworkPolicy"]["pixelAlignment"]
assert policy["alphaTolerance"] == 0
for view, spec in policy["referenceViews"].items():
    def read(model):
        path = t1 / model / "sprites" / f"{model}-{view}.webp"
        with Image.open(path) as source:
            assert source.format == "WEBP" and source.size == (600, 256), path
            return source.convert("RGBA").getchannel("A")
    ref = read("t1-master-white")
    sprite = read("t1-yaichnitsa")
    assert list(ref.getbbox()) == spec["bbox"], view
    assert sha256(ref.tobytes()).hexdigest() == spec["alphaSha256"], view
    assert ref.tobytes() == sprite.tobytes(), f"{view}: canonical alpha differs"
print("T1 art-v2: 9/9 reference hashes, bounds and exact R4 alpha masks verified")
