#!/usr/bin/env python3
"""Install a Vehicle Lab 2.0 deployment package in a local checkout; no network."""
import argparse
import io
from PIL import Image, ImageChops
import json
import os
from pathlib import Path
import re
import struct
import subprocess
import tempfile
import zipfile
import zlib

ROOT = Path(__file__).resolve().parents[1]
LIB = ROOT / "crime-rush-library"
VIEWS = ("side-90", "front-00", "front-05", "front-10", "rear-00", "rear-05", "rear-10", "rear-15", "rear-20")
MAX = 32 * 1024 * 1024
def require(condition, message):
    if not condition:
        raise ValueError(message)
def check_png(data):
    require(data[:8] == b"\x89PNG\r\n\x1a\n", "Invalid PNG")
    p, first, end, idat, alpha = 8, True, False, False, False
    while p + 12 <= len(data):
        n, kind = struct.unpack_from(">I4s", data, p)
        require(n <= len(data) - p - 12, "Invalid PNG chunk length")
        chunk = data[p+8:p+8+n]
        require(zlib.crc32(kind+chunk) & 0xffffffff == struct.unpack_from(">I", data, p+8+n)[0], "Invalid PNG CRC")
        if first:
            require(kind == b"IHDR" and n == 13 and struct.unpack_from(">II", chunk) == (600,256), "PNG dimensions must be 600x256")
            alpha = chunk[9] in (4,6)
            first = False
        if kind == b"tRNS": alpha = True
        if kind == b"IDAT": idat = True
        p += n + 12
        if kind == b"IEND":
            end = True
            require(n == 0 and p == len(data), "Invalid PNG end")
            break
    require(end and idat and alpha, "PNG needs transparency and image data")
def lossless_body(data, ext, view):
    if ext == "png":
        check_png(data)
    else:
        require(data[:4] == b"RIFF" and data[8:12] == b"WEBP", "Invalid WebP")
    with Image.open(io.BytesIO(data)) as im:
        require(im.format == ("PNG" if ext == "png" else "WEBP") and im.size == (600,256) and getattr(im,"n_frames",1)==1, "Expected one 600x256 body")
        rgba=im.convert("RGBA")
    with Image.open(LIB/"vehicles/t1/t1-master-white/sprites"/f"t1-master-white-{view}.webp") as master:
        require(ImageChops.difference(rgba.getchannel("A"),master.convert("RGBA").getchannel("A")).getbbox() is None, f"{view}: alpha/arch silhouette differs from T1 White R11")
    # Preserve an already-lossless simple WebP, otherwise encode the decoded source losslessly.
    if ext == "webp" and data[12:16] == b"VP8L":
        result=data
    else:
        buffer=io.BytesIO()
        rgba.save(buffer,format="WEBP",lossless=True,exact=True,method=6)
        result=buffer.getvalue()
    with Image.open(io.BytesIO(result)) as check:
        require(check.convert("RGBA").tobytes()==rgba.tobytes(), f"{view}: WebP round-trip mismatch")
    return result

def verify_runtime(definition, passport):
    code = r"""
const fs=require('node:fs'),vm=require('node:vm');
const {definition:d,passport:p}=JSON.parse(fs.readFileSync(0,'utf8'));
const V=require('./crime-rush-library/vehicles/catalog.js'), C=require('./crime-rush/engine/vehicles/t1-r11/calibration.js');
const expected=V.definitionFor(d);
function stable(x){return x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,stable(x[k])])):x;}
if(JSON.stringify(stable(d))!==JSON.stringify(stable(expected)))throw Error('Definition must use the canonical paths and fields');
const verified=C.validate(C.clone(p));
if(verified.id!==d.id||verified.title!==d.title||verified.owner!==d.owner||verified.standard!==d.standard||verified.calibrationRevision!==d.calibrationRevision)throw Error('Passport mismatch');
if(JSON.stringify(verified)!==JSON.stringify(p))throw Error('Passport is not normalized; re-save in Vehicle Lab');
const scope={window:{}};scope.window=scope;
for(const path of ['registry.js','catalog.js','extended-roster.js'])vm.runInNewContext(fs.readFileSync('./crime-rush-library/assets/sprites/'+path,'utf8'),scope);
if(d.owner!==null&&!Object.hasOwn(scope.SPRITE_CATALOG.characters,d.owner))throw Error('Unknown owner');
const donor=scope.SPRITE_CATALOG.vehicles[d.physicsDonor];if(!donor?.side||!donor?.rear)throw Error('Unknown physics donor');
"""
    subprocess.run(["node", "-e", code], cwd=ROOT, input=json.dumps({"definition":definition,"passport":passport}), text=True, check=True)
def atomic_write(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    require(path.resolve().is_relative_to(ROOT), "Path escapes repository")
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as f:
        temp = Path(f.name)
        f.write(data)
    try:
        os.chmod(temp, 0o644)
        os.replace(temp, path)
    finally:
        temp.unlink(missing_ok=True)
def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("package",type=Path)
    parser.add_argument("--replace",action="store_true")
    parser.add_argument("--dry-run",action="store_true")
    args=parser.parse_args()
    require(args.package.stat().st_size <= MAX,"Package too large")
    with zipfile.ZipFile(args.package) as z:
        infos=z.infolist()
        require(len(infos)==11 and len({i.filename for i in infos})==11 and sum(i.file_size for i in infos)<=MAX and all(i.file_size<=4*1024*1024 and not i.is_dir() and not (i.flag_bits&1) and i.compress_type in (0,8) for i in infos),"Unexpected ZIP structure or limits")
        registration=json.loads(z.read("registration.json"))
        require(registration.get("schemaVersion")==1,"Unknown registration schema")
        d=registration["definition"]; vid=d["id"]
        require(isinstance(vid,str) and re.fullmatch(r"t1-[a-z0-9]+(?:-[a-z0-9]+)*",vid) and vid!="t1-master-white","Invalid or protected ID")
        folder=f"vehicles/t1/{vid}"
        config_path=f"{folder}/{vid}.json"
        bodies=[f"{folder}/sprites/{vid}-{v}" for v in VIEWS]
        names=set(z.namelist())
        expected={"registration.json","crime-rush-library/"+config_path}
        data={config_path:z.read("crime-rush-library/"+config_path)}
        for view,body in zip(VIEWS,bodies):
            candidates=[ext for ext in ("webp","png") if "crime-rush-library/"+body+"."+ext in names]
            require(len(candidates)==1, f"{view}: missing or duplicate body")
            ext=candidates[0]
            member="crime-rush-library/"+body+"."+ext
            expected.add(member)
            data[body+".webp"]=lossless_body(z.read(member),ext,view)
        require(names==expected,"Unexpected or missing files")
    passport=json.loads(data[config_path])
    # Accept pre-WebP local exports while publishing only canonical WebP paths.
    require(d.get("bodyExtension") in ("png","webp"), "Unsupported body extension")
    d={**d,"bodyExtension":"webp"}
    verify_runtime(d,passport)
    catalog=LIB/"vehicles/catalog.js"; manifest=LIB/"manifest.js"
    src=catalog.read_text(encoding="utf-8")
    match=re.search(r"const publishedDefinitions = (\[[\s\S]*?\]);\n// END PUBLISHED DEFINITIONS",src)
    require(match is not None,"Cannot find catalog marker")
    definitions=json.loads(match[1])
    exists=any(e["id"]==vid for e in definitions)
    require(exists==args.replace,"Use --replace only for an existing published vehicle; new ID must be unique")
    require(exists or not (LIB/folder).exists(),"Vehicle folder already exists; inspect it before installation")
    definitions=[e for e in definitions if e["id"]!=vid]+[d]
    catalog_out=src[:match.start(1)]+json.dumps(definitions,ensure_ascii=False,indent=2)+src[match.end(1):]
    msrc=manifest.read_text(encoding="utf-8")
    entries=json.loads(msrc[msrc.index("["):msrc.rindex("]")+1])
    entries=sorted(set(entries)|set(data))
    manifest_out="window.CrimeRushResourceManifest=Object.freeze("+json.dumps(entries,ensure_ascii=False,indent=2)+");\n"
    print(f"{vid}: 9 sprites + passport; catalog and manifest {'update' if exists else 'registration'} validated.")
    if args.dry_run: return
    for p in data: require((LIB/p).resolve().is_relative_to(LIB),"Path escapes LIBRARY")
    for p, b in data.items(): atomic_write(LIB/p,b)
    atomic_write(catalog,catalog_out.encode("utf-8"))
    atomic_write(manifest,manifest_out.encode("utf-8"))
    print("Installed in local checkout. Inspect git diff and run CI before committing.")
if __name__=="__main__":
    try: main()
    except (ValueError,KeyError,TypeError,OSError,zipfile.BadZipFile,subprocess.CalledProcessError) as e:
        raise SystemExit(f"Installation rejected: {e}")
