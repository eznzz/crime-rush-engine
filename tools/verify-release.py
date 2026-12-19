#!/usr/bin/env python3
"""Verify portable ENGINE and LIBRARY archives against their source trees."""
import hashlib
import json
from urllib.parse import urlsplit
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
                        if p.is_file() and "tests" not in p.relative_to(ROOT).parts
                        and not (group == "crime-rush-library" and p.suffix.lower() == ".zip"))
    with ZipFile(archive) as z:
        names = z.namelist()
        assert len(names) == len(set(names)), "Duplicate ZIP entries"
        assert set(names) == expected, (expected-set(names), set(names)-expected)
        assert all(not PurePosixPath(n).is_absolute() and ".." not in PurePosixPath(n).parts and "\\" not in n for n in names)
        assert z.testzip() is None, "ZIP CRC failure"
        for name in names:
            if name == "index.html":
                entry = "crime-rush/" if target == "engine" else "crime-rush-library/?standalone=1"
                html = z.read(name).decode("utf-8")
                assert re.findall(r'location\.replace\("([^"]+)"\)', html) == [entry]
                assert re.findall(r'href="([^"]+)"', html) == [entry]
                continue
            assert hashlib.sha256(z.read(name)).digest() == hashlib.sha256((ROOT/name).read_bytes()).digest(), name
        manifest = z.read("crime-rush-library/manifest.js").decode("utf-8")
        match = re.fullmatch(r'\s*window\.CrimeRushResourceManifest\s*=\s*Object\.freeze\((\[.*\])\);\s*', manifest, re.S)
        assert match is not None, "Unexpected resource manifest format"
        resources = json.loads(match.group(1))
        assert isinstance(resources, list) and resources and all(isinstance(p, str) and p for p in resources)
        assert all(not PurePosixPath(p).is_absolute() and ".." not in PurePosixPath(p).parts and "\\" not in p for p in resources)
        webmanifest = json.loads(z.read("manifest.webmanifest"))
        for icon in webmanifest["icons"]:
            url = urlsplit(icon["src"])
            assert not url.scheme and not url.netloc and url.path in expected, icon["src"]
        assert len(resources) == len(set(resources))
        assert all("crime-rush-library/"+p in expected for p in resources)
        assert not any(n.startswith(("stance-rush/", "final-games/", "archive/", "crime-rush-library/assets/sprites/vehicles/", "crime-rush-library/assets/sprites/traffic/")) for n in names)
    print(f"{target}: {len(names)} entries; CRC, source SHA256, manifest and isolation OK")
check("engine", ["crime-rush", "crime-rush-library"])
check("library", ["crime-rush-library"])

# Verify the separate source archive preserves every original source ZIP exactly.
version = (ROOT/"crime-rush-library"/"VERSION").read_text().strip()
expected_sources = {p.relative_to(ROOT).as_posix() for p in (ROOT/"crime-rush-library").rglob("*.zip") if p.is_file()}
assert len(expected_sources) == 32, "Unexpected source ZIP inventory; review packaging policy"
expected_sources.add("LICENSE")
with ZipFile(out/f"crime-rush-sources-{version}.zip") as z:
    names = z.namelist()
    assert len(names) == len(set(names)) and set(names) == expected_sources
    assert z.testzip() is None
    for name in names:
        assert hashlib.sha256(z.read(name)).digest() == hashlib.sha256((ROOT/name).read_bytes()).digest(), name
print("sources: 32 original ZIPs preserved byte-for-byte")
