#!/usr/bin/env python3
"""Check the published R4 variant against the canonical T1 alpha masks."""
from pathlib import Path
from PIL import Image, ImageChops

root = Path(__file__).resolve().parents[1] / "crime-rush-library/vehicles/t1"
views = ["side-90","front-00","front-05","front-10","rear-00","rear-05","rear-10","rear-15","rear-20"]
for view in views:
    source = root / "t1-yaichnitsa/sprites" / f"t1-yaichnitsa-{view}.webp"
    master = root / "t1-master-white/sprites" / f"t1-master-white-{view}.webp"
    assert source.read_bytes()[12:16] == b"VP8L", f"{view}: WebP must be lossless"
    with Image.open(source) as im, Image.open(master) as ref:
        assert im.size == ref.size == (600, 256), view
        assert getattr(im, "n_frames", 1) == 1, view
        assert ImageChops.difference(im.convert("RGBA").getchannel("A"), ref.convert("RGBA").getchannel("A")).getbbox() is None, f"{view}: alpha mask mismatch"
print("T1 Yaichnitsa R4: all nine lossless bodies match the canonical alpha masks.")
