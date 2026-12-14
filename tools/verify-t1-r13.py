#!/usr/bin/env python3
"""Verify canonical R13 OPTICS bytes or the exact alpha of a future variant ZIP."""
import argparse, hashlib, io, json, struct, zipfile, zlib
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1] / "crime-rush-library/vehicles/models/classic"
REF = json.loads((ROOT / "artwork.json").read_text(encoding="utf-8"))
def require(ok, msg):
    if not ok:
        raise ValueError(msg)
def sha(b):
    return hashlib.sha256(b).hexdigest()
def inspect(b):
    require(len(b)>=12 and b[:4]==b"RIFF" and b[8:12]==b"WEBP", "Not WebP")
    require(struct.unpack_from("<I",b,4)[0]+8==len(b), "Invalid RIFF length")
    p=12
    chunks=[]
    while p+8<=len(b):
        tag,n=struct.unpack_from("<4sI",b,p)
        chunks.append(tag.decode("ascii"))
        p+=8+n+(n&1)
    require(p==len(b) and "VP8L" in chunks and "VP8 " not in chunks and "ANIM" not in chunks and "ANMF" not in chunks, "Expected static WebP Lossless")
    with Image.open(io.BytesIO(b)) as im:
        require(im.size==(600,256) and im.n_frames==1, "Expected 600x256, one frame")
        require(im.mode=="RGBA", "Expected RGBA source")
        rgba=im.convert("RGBA")
        alpha=rgba.getchannel("A")
        hist=alpha.histogram()
        require(hist[0]>0 and sum(hist[1:])>0 and alpha.point(lambda x:255 if x>=128 else 0).getbbox() is not None, "Expected nonempty body and transparent background")
        return rgba.tobytes(),alpha.tobytes(),list(alpha.point(lambda x:255 if x>=128 else 0).getbbox()),{"zero":hist[0],"partial":sum(hist[1:255]),"opaque":hist[255]},chunks
def verify():
    ap=argparse.ArgumentParser()
    ap.add_argument("--variant",type=Path)
    args=ap.parse_args()
    files=REF["generationArchive"]["files"]
    require(len(files)==5 and len(set(files))==5 and set(files)=={v["file"] for v in REF["views"]}, "Reference list mismatch")
    z=zipfile.ZipFile(args.variant) if args.variant else None
    try:
        if z:
            require(len(z.namelist())==5 and set(z.namelist())==set(files) and z.testzip() is None, "ZIP must contain exactly the five root files")
        else:
            require({p.name for p in (ROOT/REF["bodyDirectory"]).glob("*.webp")}==set(files), "Missing or extra canonical assets")
        for v in REF["views"]:
            n=v["file"]
            b=z.read(n) if z else (ROOT/REF["bodyDirectory"]/n).read_bytes()
            rgba,alpha,bbox,counts,chunks=inspect(b)
            if REF.get("integrityPolicy")=="git-blob-sha1-pinned-decode-bounds":
                original=(ROOT/REF["bodyDirectory"]/n).read_bytes()
                require(len(original)==v["bytes"] and hashlib.sha1(b"blob "+str(len(original)).encode()+b"\0"+original).hexdigest()==v["gitBlobSHA1"], n+": canonical Git blob differs")
                _, original_alpha, original_bbox, _, _=inspect(original)
                require(alpha==original_alpha and bbox==original_bbox, n+": alpha differs from current master")
            else:
                require(sha(alpha)==v["alphaSHA256"] and bbox==v["alpha128Bounds"] and counts==v["alphaCounts"], n+": alpha differs")
                if not z:
                    require(len(b)==v["bytes"] and sha(b)==v["sha256"] and sha(rgba)==v["rgbaSHA256"] and chunks==v["riffChunks"], n+": master bytes differ")
                    require(hashlib.sha1(b"blob "+str(len(b)).encode()+b"\0"+b).hexdigest()==v["gitBlobSHA1"] and f"{zlib.crc32(b):08x}"==v["crc32"], n+": Git/CRC mismatch")
            print(n, "OK", "alpha128Bounds", bbox, "alphaSHA256", sha(alpha))
    finally:
        if z:
            z.close()
    print("Current T1 master verified; artistic geometry/yaw acceptance separate.")
if __name__=="__main__":
    verify()
