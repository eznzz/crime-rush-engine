#!/usr/bin/env python3
"""Auxiliary structural validation; not runtime or visual acceptance."""
import argparse, hashlib, io, zipfile
from PIL import Image

NAMES = {
    'body-side-90.webp', 'body-front-00.webp', 'body-front-turn-01.webp',
    'body-rear-00.webp', 'body-rear-turn-01.webp'
}
BASE = {'body-side-90.webp', 'body-front-00.webp', 'body-rear-00.webp'}
def require(ok, message):
    if not ok:
        raise ValueError(message)
def sha(b): return hashlib.sha256(b).hexdigest()
def chunks(b):
    require(len(b) >= 12 and b[:4] == b'RIFF' and b[8:12] == b'WEBP', 'Invalid WebP container')
    require(int.from_bytes(b[4:8], 'little') + 8 == len(b), 'RIFF size mismatch')
    pos, tags = 12, []
    while pos < len(b):
        require(pos + 8 <= len(b), 'Truncated chunk header')
        tag = b[pos:pos+4]
        size = int.from_bytes(b[pos+4:pos+8], 'little')
        pos += 8 + size + (size % 2)
        require(pos <= len(b), 'Truncated chunk')
        tags.append(tag)
    return tags
def load(path):
    import os
    require(os.path.getsize(path) <= 32*1024*1024, 'ZIP exceeds T1 limit')
    out = {}
    with zipfile.ZipFile(path) as z:
        infos = z.infolist()
        require(len(infos) == 5 and {i.filename for i in infos} == NAMES, 'Wrong ZIP entries')
        for i in infos:
            require(i.file_size <= 32*1024*1024, 'Unexpectedly large entry')
            b = z.read(i)
            tags = chunks(b)
            require(tags.count(b'VP8L') == 1 and not any(t in tags for t in (b'VP8 ', b'ANIM', b'ANMF')), 'Not static lossless WebP')
            with Image.open(io.BytesIO(b)) as im:
                require(im.format == 'WEBP' and im.size == (600,256) and im.mode == 'RGBA' and getattr(im,'n_frames',1)==1, 'Invalid decoded image')
                a = im.getchannel('A'); bbox = a.getbbox()
                require(bbox is not None and a.getextrema()[0] == 0, 'Empty body or no transparent pixels')
                out[i.filename] = (b, a.tobytes(), bbox)
    return out
p = argparse.ArgumentParser(); p.add_argument('zip')
g = p.add_mutually_exclusive_group(); g.add_argument('--canonical'); g.add_argument('--original')
args = p.parse_args(); current = load(args.zip)
if args.canonical:
    ref = load(args.canonical)
    for n in NAMES: require(current[n][1] == ref[n][1], f'{n}: alpha mismatch')
if args.original:
    ref = load(args.original)
    for n in BASE: require(current[n][0] == ref[n][0], f'{n}: original bytes changed')
for n,(b,a,bbox) in sorted(current.items()):
    print(n, 'bbox=',bbox, 'fileSHA256=',sha(b), 'alphaSHA256=',sha(a))
print('Structural checks passed; visual and runtime acceptance still required.')
