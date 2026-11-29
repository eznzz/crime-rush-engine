#!/usr/bin/env python3
import hashlib, io, json, struct
from pathlib import Path
from PIL import Image, ImageChops

root = Path(__file__).resolve().parents[1] / "crime-rush-library/vehicles/t1-sg-1.8"
folder = root / "yaichnitsa-r5"
m = json.loads((folder / "artwork.json").read_text(encoding="utf-8"))
ref = json.loads((root / "reference.json").read_text(encoding="utf-8"))
def require(ok, message):
    if not ok:
        raise ValueError(message)
require(m["runtimeEnabled"] is False and m["canonicalAlphaMatch"] is False, "R5 must remain isolated")
require([v["id"] for v in m["views"]] == [v["id"] for v in ref["views"]], "View order mismatch")
require({p.name for p in (folder/"sprites").glob("*.webp")} == {v["file"] for v in m["views"]}, "Missing or extra R5 sprites")
for v in m["views"]:
    n = v["file"]
    b = (folder/"sprites"/n).read_bytes()
    require(len(b)==v["bytes"] and hashlib.sha256(b).hexdigest()==v["sha256"], n+": original bytes mismatch")
    require(hashlib.sha1(b"blob "+str(len(b)).encode()+b"\0"+b).hexdigest()==v["gitBlobSHA1"], n+": Git hash mismatch")
    require(b[:4]==b"RIFF" and b[8:16]==b"WEBPVP8L" and struct.unpack_from("<I",b,4)[0]+8==len(b), n+": invalid lossless WebP")
    with Image.open(io.BytesIO(b)) as im, Image.open(root/ref["bodyDirectory"]/n) as master:
        require(im.size==(600,256) and im.n_frames==1, n+": dimensions")
        a=im.convert("RGBA").getchannel("A")
        require(hashlib.sha256(a.tobytes()).hexdigest()==v["alphaSHA256"], n+": alpha hash")
        require(list(a.point(lambda x:255 if x>=128 else 0).getbbox())==v["alpha128Bounds"], n+": bounds")
        delta=sum(ImageChops.difference(a,master.convert("RGBA").getchannel("A")).histogram()[1:])
        require(delta==v["alphaDifferentPixels"] and delta>0, n+": alpha comparison mismatch")
    print(n, "OK", delta, "different alpha pixels vs R13")
print("R5 originals verified; runtime remains disabled.")
