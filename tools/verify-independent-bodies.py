#!/usr/bin/env python3
"""Validate selected independent vehicle bodies against pinned bytes and decode contract."""
import argparse, hashlib, io, json, struct
from pathlib import Path
from PIL import Image

parser = argparse.ArgumentParser()
parser.add_argument("model", choices=("surfer", "sputnik", "pobeditel", "vasilisa", "kosmich", "solyanka", "juls", "x-car"))
args = parser.parse_args()
root = Path(__file__).resolve().parents[1] / "crime-rush-library/vehicles/models" / args.model
art = json.loads((root / "artwork.json").read_text(encoding="utf-8"))
expected = {"body-" + v + ".webp" for v in ("side-90", "front-00", "front-turn-01", "rear-00", "rear-turn-01")}
assert {p.name for p in (root / "sprites").iterdir()} == expected
assert len(art["views"]) == 5 and {v["file"] for v in art["views"]} == expected
for view in art["views"]:
    name = view["file"]
    b = (root / "sprites" / name).read_bytes()
    assert len(b) == view["bytes"]
    assert hashlib.sha1(b"blob " + str(len(b)).encode() + b"\0" + b).hexdigest() == view["gitBlobSHA1"]
    assert b[:4] == b"RIFF" and b[8:12] == b"WEBP" and struct.unpack_from("<I", b, 4)[0] + 8 == len(b)
    pos, tags = 12, []
    while pos < len(b):
        tag, n = struct.unpack_from("<4sI", b, pos)
        tags.append(tag)
        pos += 8 + n + (n & 1)
    assert pos == len(b) and tags.count(b"VP8L") == 1 and not set(tags).intersection({b"VP8 ", b"ANIM", b"ANMF"})
    with Image.open(io.BytesIO(b)) as im:
        assert im.format == "WEBP" and im.mode == "RGBA" and im.size == (600, 256) and im.n_frames == 1
        alpha = im.getchannel("A")
        assert alpha.getbbox() is not None and alpha.getextrema()[0] == 0
        print(name, "bbox", alpha.getbbox(), "fileSHA256", hashlib.sha256(b).hexdigest(), "alphaSHA256", hashlib.sha256(alpha.tobytes()).hexdigest())
print(args.model, "structural integrity OK; visual and calibration review separate.")
