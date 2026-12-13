#!/usr/bin/env python3
"""Verify portable ENGINE and LIBRARY archives against their source trees."""
import hashlib
import re
import sys
from pathlib import Path, PurePosixPath
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parent.parent
out = Path(sys.argv[1] if len(sys.argv) > 1 else "dist")
def check(target, groups):
    version = (ROOT / groups[0] / "VERSION").read_text().strip()
    archive = out / f"crime-rush-{target}-{version}.zip"
    expected = {"index.html", "manifest.webmanifest", "LICENSE"}
    for group in groups:
        expected.update(p.relative_to(ROOT).as_posix() for p in (ROOT/group).rglob("*")
                        if p.is_file() and "tests" not in p.relative_to(ROOT).parts)
    with ZipFile(archive) as z:
        names = z.namelist()
        assert len(names) == len(set(names)), "Duplicate ZIP entries"
        assert set(names) == expected, (expected-set(names), set(names)-expected)
        assert all(not PurePosixPath(n).is_absolute() and ".." not in PurePosixPath(n).parts and "\\" not in n for n in names)
        assert z.testzip() is None, "ZIP CRC failure"
        for name in names:
            if name == "index.html":
                assert (groups[0]+"/").encode() in z.read(name)
                continue
            assert hashlib.sha256(z.read(name)).digest() == hashlib.sha256((ROOT/name).read_bytes()).digest(), name
        manifest = z.read("crime-rush-library/manifest.js").decode("utf-8")
        resources = re.findall(r'"([^"]+\.(?:webp|png|svg|ico|json|jpg|jpeg|gif|avif))"', manifest, re.I)
        assert len(resources) == len(set(resources))
        assert all("crime-rush-library/"+p in expected for p in resources)
        assert not any(n.startswith(("stance-rush/", "final-games/")) for n in names)
    print(f"{target}: {len(names)} entries; CRC, source SHA256, manifest and isolation OK")
check("engine", ["crime-rush", "crime-rush-library"])
check("library", ["crime-rush-library"])
