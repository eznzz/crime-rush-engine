#!/usr/bin/env python3
"""Verify the current independently calibrated T1 body set, not retired raster metadata."""
import hashlib, json, runpy
from pathlib import Path

root = Path(__file__).resolve().parents[1] / "crime-rush-library/vehicles/t1"
folder = root / "t1-yaichnitsa"
m = json.loads((folder / "artwork.json").read_text(encoding="utf-8"))
ref = json.loads((root / "t1-master-white/artwork.json").read_text(encoding="utf-8"))
inspect = runpy.run_path(str(Path(__file__).with_name("verify-t1-r13.py")))["inspect"]
def require(ok, message):
    if not ok:
        raise ValueError(message)
require(m["canonicalAlphaMatch"] is False, "Independent body policy required")
require([v["id"] for v in m["views"]] == [v["id"] for v in ref["views"]], "View order mismatch")
require({p.name for p in (folder/"sprites").glob("*.webp")} == {v["file"] for v in m["views"]}, "Missing or extra bodies")
for v in m["views"]:
    n = v["file"]
    b = (folder/"sprites"/n).read_bytes()
    require(len(b)==v["bytes"] and hashlib.sha1(b"blob "+str(len(b)).encode()+b"\0"+b).hexdigest()==v["gitBlobSHA1"], n+": Git blob mismatch")
    _, alpha, bounds, counts, _ = inspect(b)
    require(counts["zero"] > 0 and counts["partial"]+counts["opaque"] > 0, n+": invalid transparency")
    _, master_alpha, _, _, _ = inspect((root/"t1-master-white"/ref["bodyDirectory"]/n).read_bytes())
    delta = sum(a!=b for a,b in zip(alpha,master_alpha))
    print(n, "OK", bounds, "alpha differences", delta)
print("Current Yaichnitsa bodies verified; wheel and light fit requires visual review.")
