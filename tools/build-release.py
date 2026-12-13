"""Build portable releases with sibling library layout preserved."""
import argparse
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
root=Path(__file__).resolve().parent.parent
p=argparse.ArgumentParser()
p.add_argument("target",choices=["engine","game","library","sources","all"])
p.add_argument("--output",default="dist")
a=p.parse_args()
out=Path(a.output)
out.mkdir(parents=True,exist_ok=True)
groups={"engine":["crime-rush","crime-rush-library"],"game":["crime-rush","crime-rush-library","stance-rush"],"library":["crime-rush-library"]}
if a.target in {"sources","all"}:
    # Preserve source ZIPs byte-for-byte in an independently distributable archive.
    version=(root/"crime-rush-library"/"VERSION").read_text().strip()
    dest=out/f"crime-rush-sources-{version}.zip"
    with ZipFile(dest,"w",ZIP_DEFLATED) as z:
        for f in sorted((root/"crime-rush-library").rglob("*.zip")):
            z.write(f,f.relative_to(root).as_posix())
        z.write(root/"LICENSE","LICENSE")
    print(dest)
    if a.target=="sources":
        raise SystemExit(0)
frozen=root/"final-games"/"stance-rush"
for target in (["engine","library"] if a.target=="all" else [a.target]):
    source=frozen if target=="game" else root
    version=(source/("stance-rush" if target=="game" else "crime-rush-library" if target=="library" else "crime-rush")/"VERSION").read_text().strip()
    dest=out/f"crime-rush-{target}-{version}.zip"
    entry={"engine":"crime-rush/","game":"stance-rush/","library":"crime-rush-library/?standalone=1"}[target]
    with ZipFile(dest,"w",ZIP_DEFLATED) as z:
        for group in groups[target]:
            for f in sorted((source/group).rglob("*")):
                if f.is_file() and "tests" not in f.relative_to(source).parts:
                    if target != "game" and group == "crime-rush-library" and f.suffix.lower() == ".zip":
                        continue
                    z.write(f,f.relative_to(source).as_posix())
        z.writestr("index.html",f'<!doctype html><meta charset="utf-8"><script>location.replace("{entry}")</script><a href="{entry}">Open</a>')
        z.write(source/"manifest.webmanifest","manifest.webmanifest")
        z.write(source/"LICENSE","LICENSE")
    print(dest)
