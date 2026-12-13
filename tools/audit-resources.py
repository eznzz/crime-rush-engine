#!/usr/bin/env python3
"""Read-only resource dependency inventory; candidates are NOT deletion permissions."""
import argparse
import collections
import hashlib
import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LIB = ROOT / "crime-rush-library"
VISUAL = {".webp", ".png", ".svg", ".ico", ".jpg", ".jpeg", ".gif", ".avif"}
TEXT = {".js", ".cjs", ".mjs", ".html", ".css", ".json", ".webmanifest", ".py", ".yml", ".yaml", ".md", ".txt", ".svg", ".sh", ".ts", ".jsx", ".tsx"}
def rel(p):
    return p.relative_to(ROOT).as_posix()
def files(base):
    return sorted(p for p in base.rglob("*") if p.is_file() and not any(x in {".git", "node_modules", "__pycache__", "dist"} for x in p.relative_to(base).parts))
def build():
    library = files(LIB)
    assets = [p for p in library if p.suffix.lower() in VISUAL]
    manifest = set(re.findall(r'"([^"]+\.(?:webp|png|svg|ico|json|jpg|jpeg|gif|avif))"', (LIB/"manifest.js").read_text(encoding="utf-8"), re.I))
    missing = sorted(x for x in manifest if not (LIB/x).is_file())
    sources = []
    for base in [ROOT]:
        for p in files(base):
            if p.suffix.lower() not in TEXT or p == LIB/"manifest.js" or p.name == "audit-resources.py":
                continue
            s = p.read_text(encoding="utf-8", errors="replace")
            kind = "frozen-consumer" if p.relative_to(ROOT).parts[0] in {"stance-rush", "final-games"} else "test" if "tests" in p.parts else "documentation" if p.suffix in {".md", ".txt"} else "tooling" if p.relative_to(ROOT).parts[0] in {"tools", ".github"} else "runtime-or-lab"
            sources.append((rel(p),kind,s))
    byname=collections.Counter(p.name for p in assets)
    rows=[]
    hashes=collections.defaultdict(list)
    for p in assets:
        path=rel(p)
        key=p.relative_to(LIB).as_posix()
        digest=hashlib.sha256(p.read_bytes()).hexdigest()
        hashes[digest].append(path)
        # Exact relative path, or filename occurrence; the latter is weak evidence,
        # particularly for shared names such as body-side-90.webp.
        evidence=collections.defaultdict(list)
        for src,kind,s in sources:
            if key in s or path in s:
                evidence[kind].append(src)
            elif p.name in s:
                evidence["filename-only"].append(src)
        reserved=bool(re.search(r"promenade|waterfront|embankment|quay|naberezh",path,re.I))
        dynamic=bool(re.search(r"/vehicles/|/assets/sprites/|/roadside/|/assets/webp/|/assets/icons/",path))
        if reserved: status="protected-waterfront"
        elif evidence.get("frozen-consumer"): status="protected-shared"
        elif evidence.get("runtime-or-lab"): status="runtime-reference"
        elif evidence.get("tooling") or evidence.get("test"): status="tool-or-test-reference"
        elif dynamic: status="dynamic-resolution-review"
        else: status="manual-review"
        rows.append({"path":path,"bytes":p.stat().st_size,"sha256":digest,"manifest":key in manifest,"status":status,"filename_ambiguous":byname[p.name]>1,"references":dict(evidence)})
    dynamic_sites = []
    for src, kind, source in sources:
        if kind not in {"runtime-or-lab", "frozen-consumer", "tooling"}:
            continue
        for number, line in enumerate(source.splitlines(), 1):
            if re.search(r"\b(?:fetch|import|require|URL|resolve|loadImage)\s*\(|\.src\s*=|\$\{", line):
                dynamic_sites.append({"source": src, "line": number, "kind": kind, "excerpt": line.strip()[:400]})
    return {"schema":2,"dynamic_sites_review":dynamic_sites,"policy":"No deletion is authorized by this static inventory. Dynamic paths, compatibility consumers, LAB, frozen games and waterfront must be resolved separately.","library_files":len(library),"visual_assets":len(assets),"manifest_entries":len(manifest),"missing_manifest":missing,"unlisted_visuals":[x["path"] for x in rows if not x["manifest"]],"counts":dict(collections.Counter(x["status"] for x in rows)),"duplicate_bytes":[v for v in hashes.values() if len(v)>1],"vehicle_passports":[rel(p) for p in library if p.name=="vehicle.json"],"source_archives":[rel(p) for p in library if p.suffix==".zip"],"assets":rows}
def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output",type=Path)
    parser.add_argument("--baseline", help="Git ref whose frozen trees must remain unchanged")
    parser.add_argument("--check",action="store_true",help="Fail only on missing manifest entries or lost waterfront asset")
    args=parser.parse_args()
    report=build()
    if args.baseline:
        frozen = ["stance-rush", "final-games/stance-rush"]
        def tree(ref, name):
            return subprocess.check_output(["git", "rev-parse", "--verify", f"{ref}:{name}"], cwd=ROOT, text=True).strip()
        report["frozen_trees"] = {name: {"baseline": tree(args.baseline, name), "head": tree("HEAD", name)} for name in frozen}
        report["frozen_changed"] = [name for name, pair in report["frozen_trees"].items() if pair["baseline"] != pair["head"]]
        if report["frozen_changed"]:
            print("Frozen tree changed:", report["frozen_changed"])
    if args.output:
        args.output.parent.mkdir(parents=True,exist_ok=True)
        args.output.write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(json.dumps({k:v for k,v in report.items() if k not in {"assets", "dynamic_sites_review"}},ensure_ascii=False,indent=2))
    if args.check and (report.get("frozen_changed") or report["missing_manifest"] or not any(x["path"].endswith("/promenade-clear.webp") and x["status"]=="protected-waterfront" for x in report["assets"])):
        raise SystemExit(1)
if __name__=="__main__":
    main()
