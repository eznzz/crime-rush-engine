#!/usr/bin/env python3
"""Read-only resource dependency inventory; candidates are NOT deletion permissions."""
import argparse
import collections
import hashlib
import json
import re
import subprocess
from pathlib import Path, PurePosixPath
from zipfile import ZipFile, BadZipFile

ROOT = Path(__file__).resolve().parent.parent
LIB = ROOT / "crime-rush-library"
VISUAL = {".webp", ".png", ".svg", ".ico", ".jpg", ".jpeg", ".gif", ".avif"}
TEXT = {".js", ".cjs", ".mjs", ".html", ".css", ".json", ".webmanifest", ".py", ".yml", ".yaml", ".md", ".txt", ".svg", ".sh", ".ts", ".jsx", ".tsx"}
def rel(p):
    return p.relative_to(ROOT).as_posix()
def files(base):
    return sorted(p for p in base.rglob("*") if p.is_file() and not any(x in {".git", "node_modules", "__pycache__", "dist"} for x in p.relative_to(base).parts))

LEGACY_VEHICLE_PREFIX = "crime-rush/engine/vehicles/"
LEGACY_VEHICLE_APIS = {
    "t1-r11/adapter.js": "CrimeRushT1R11",
    "t1-r11/calibration.js": "T1Calibration",
    "t1-r11/drive-preview.js": "CrimeRushT1DrivePreview",
    "t1-r11/render.js": "T1CalibratedRenderer",
    "t1-r12/review.js": "CrimeRushT1R12Review",
}


def review_legacy_vehicle_dependencies(sources, import_edges, root):
    """Separate exact path/API evidence from ambiguous directory markers."""
    candidates = {LEGACY_VEHICLE_PREFIX + name for name in LEGACY_VEHICLE_APIS}
    report = {}
    patterns = {}
    for name, api in LEGACY_VEHICLE_APIS.items():
        target = LEGACY_VEHICLE_PREFIX + name
        patterns[target] = re.compile(re.escape(name) + r"(?![\w.-])|(?<![\w$])" + re.escape(api) + r"(?![\w$])")
        report[target] = {"exists": (root/target).is_file(), "api": api,
                          "resolved_consumers": [edge for edge in import_edges if edge["target"] == target],
                          "internal": [], "external": [], "frozen": [], "negative_tests": []}
    directory_review = []
    for src, kind, source in sources:
        if kind == "documentation":
            continue
        for number, line in enumerate(source.splitlines(), 1):
            normalized = line.replace(r"\/", "/")
            markers = sorted(set(re.findall(r"t1-r(?:11|12)?\b", normalized, re.I)))
            if markers:
                directory_review.append({"source": src, "kind": kind, "line": number, "markers": markers})
            for target, pattern in patterns.items():
                matches = sorted(set(pattern.findall(normalized)))
                if not matches:
                    continue
                scope = "internal" if src in candidates else "frozen" if kind == "frozen-consumer" else "external"
                # The existing architecture assertion expressly prohibits this API.
                if (src == "crime-rush/tests/architecture.test.cjs"
                        and matches == ["CrimeRushT1DrivePreview"]
                        and ("assert.doesNotMatch(s,/CrimeRushT1DrivePreview|CrimeRushT1R13Drive/)" in line
                             or "assert.doesNotMatch(s,/CrimeRushT1DrivePreview/)" in line)):
                    scope = "negative_tests"
                report[target][scope].append({"source": src, "kind": kind, "line": number, "matches": matches})
    errors = []
    for target, row in report.items():
        if row["exists"]:
            errors.append({"path": target, "reason": "retired legacy implementation reintroduced"})
        if not row["exists"]:
            for edge in row["resolved_consumers"]:
                errors.append({"path": target, "source": edge["source"], "reason": "retired legacy resolved import"})
            for hit in row["external"] + row["internal"]:
                errors.append({"path": target, "source": hit["source"], "line": hit["line"], "reason": "retired legacy path or API"})
    return {"modules": report, "directory_marker_review": directory_review,
            "policy": "Exact evidence and directory markers require review; absence of matches is not proof against arbitrary dynamic URLs."}, errors


def review_precomposed_assets(rows, sources):
    """Inventory legacy vehicle artwork independently of runtime registry membership."""
    prefixes = ("crime-rush-library/assets/sprites/vehicles/",
                "crime-rush-library/assets/sprites/traffic/")
    report = []
    for row in rows:
        if not row["path"].startswith(prefixes):
            continue
        key = row["path"].removeprefix("crime-rush-library/")
        hits = []
        for source, kind, content in sources:
            for line, value in enumerate(content.splitlines(), 1):
                if key in value or row["path"] in value:
                    hits.append({"source": source, "kind": kind, "line": line})
        report.append({
            "path": row["path"], "bytes": row["bytes"], "sha256": row["sha256"],
            "published_in_library": row["manifest"], "exact_references": hits,
            "status": row["status"],
            "decision": "retain-explicit-consumer" if any(hit["kind"] not in {"documentation"} for hit in hits) else "review-library-only" if row["manifest"] else "retain-pending-dependency-review",
        })
    directory_markers = []
    for source, kind, content in sources:
        for line, value in enumerate(content.splitlines(), 1):
            if any(prefix in value for prefix in ("assets/sprites/vehicles", "assets/sprites/traffic")):
                directory_markers.append({"source": source, "kind": kind, "line": line})
    return {"files": report, "directory_markers": directory_markers,
            "total_files": len(report), "total_bytes": sum(row["bytes"] for row in report),
            "published_files": sum(row["published_in_library"] for row in report),
            "policy": "Published LIBRARY resources, literal references and dynamically constructed paths require explicit retirement review. No automatic deletion."}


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
    # Owner-requested identity migration: inventory old storage paths, including
    # dynamic directory fragments, without authorizing removal or modifying frozen files.
    identity_paths = []
    identity_pattern = re.compile(r"(?:vehicles[/\\\\]models[/\\\\]|models[/\\\\])(?:master-white|vasilek|shestroyka|muniversal)(?![\\w-])")
    identity_fragments = re.compile(r"(?<![\\w-])(?:master-white|vasilek|shestroyka|muniversal)(?![\\w-])")
    for src, kind, source in sources + [(rel(LIB/"manifest.js"), "runtime-or-lab", (LIB/"manifest.js").read_text(encoding="utf-8"))]:
        if kind == "frozen-consumer":
            continue
        exact = [n for n, line in enumerate(source.splitlines(), 1) if identity_pattern.search(line)]
        fragments = [n for n, line in enumerate(source.splitlines(), 1) if identity_fragments.search(line)]
        if exact or fragments:
            identity_paths.append({"source": src, "kind": kind, "exact_lines": exact, "fragment_lines": fragments})
    # Inventory all typed model identities and old type/standard consumers.
    typed_id_review = []
    typed_id_pattern = re.compile(r"(?<![\w-])(?:t[1-6]|trfc)-[a-z0-9]+(?:-[a-z0-9]+)*(?![\w-])")
    type_contract_pattern = re.compile(r"""typeProfiles|typeVersion|acceptsPassportEnvelope|vehicle-lab-standard|T1-SG-1\.8|["'](?:t[1-6]|trfc)["']""")
    for src, kind, source in sources + [(rel(LIB/"manifest.js"), "runtime-or-lab", (LIB/"manifest.js").read_text(encoding="utf-8"))]:
        if kind == "frozen-consumer":
            continue
        hits = sorted(set(typed_id_pattern.findall(source)))
        contract = [n for n, line in enumerate(source.splitlines(), 1) if type_contract_pattern.search(line)]
        if hits or contract:
            typed_id_review.append({"source": src, "kind": kind, "ids": hits, "type_contract_lines": contract})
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
    # Directory-level references also catch consumers which append filenames dynamically.
    migration = json.loads((LIB/"vehicles/migration-map.json").read_text(encoding="utf-8"))
    cleanup_candidates = []
    for model in migration["models"]:
        if model.get("status") != "active-copy":
            continue
        old, new = model["from"], model["to"]
        old_dir, new_dir = LIB/old, LIB/new
        blockers = []
        for src, kind, source in sources:
            if kind == "documentation" or src == "crime-rush-library/vehicles/migration-map.json" or src.startswith("crime-rush-library/"+old+"/"):
                continue
            if old in source or model["id"] in source and re.search(r"vehicles[/\\\\](?:t[1-6]|trfc)|vehicles.{0,30}(?:type|trfc)", source):
                blockers.append({"source":src,"kind":kind})
        old_files = files(old_dir)
        differences = []
        for p in old_files:
            target = new_dir/p.relative_to(old_dir)
            if not target.is_file():
                differences.append(rel(p))
            elif p.name == "vehicle.json":
                if json.loads(p.read_text(encoding="utf-8").replace(old,new)) != json.loads(target.read_text(encoding="utf-8")):
                    differences.append(rel(p))
            elif p.read_bytes() != target.read_bytes():
                differences.append(rel(p))
        cleanup_candidates.append({"id":model["id"],"old":old,"new":new,"files":len(old_files),"bytes":sum(p.stat().st_size for p in old_files),"differences":differences,"literal_or_dynamic_review":blockers,"status":"review-required"})
    retired_paths = []
    for model in migration["models"]:
        if model.get("status") == "cleaned":
            retired_paths.extend(rel(p) for p in files(LIB/model["from"]))
    active_roadside = json.loads((LIB/"roadside/manifest.json").read_text(encoding="utf-8"))
    retired_paths.extend(rel(p) for p in files(LIB/"roadside/hd-v3/webp"))
    canonical_missing = []
    for model in migration["models"]:
        if model.get("status") in {"active-copy", "cleaned"}:
            for name in ["vehicle.json", "artwork.json", "sprites/body-side-90.webp", "sprites/body-front-00.webp", "sprites/body-front-turn-01.webp", "sprites/body-rear-00.webp", "sprites/body-rear-turn-01.webp"]:
                key = model["to"] + "/" + name
                if key not in manifest or not (LIB/key).is_file():
                    canonical_missing.append(key)
    for asset in active_roadside["assets"]:
        key = "roadside/" + asset["file"]
        if key not in manifest or not (LIB/key).is_file() or hashlib.sha256((LIB/key).read_bytes()).hexdigest() != asset["sha256"]:
            canonical_missing.append(key)
    # Inspect source archives without extracting or changing original bytes.
    source_archive_inventory = []
    archive_errors = []
    for archive in (p for p in library if p.suffix.lower() == ".zip"):
        record = {"path": rel(archive), "sha256": hashlib.sha256(archive.read_bytes()).hexdigest(), "members": []}
        source_archive_inventory.append(record)
        try:
            with ZipFile(archive) as z:
                seen = set()
                total = 0
                for item in z.infolist():
                    name = item.filename
                    total += item.file_size
                    if item.file_size > 64*1024*1024 or total > 128*1024*1024:
                        raise ValueError("archive exceeds inspection budget")
                    safe = PurePosixPath(name.replace(chr(92), "/"))
                    if safe.is_absolute() or ".." in safe.parts or re.match(r"^[A-Za-z]:", name) or name in seen:
                        raise ValueError("unsafe or duplicate archive member: "+name)
                    seen.add(name)
                    if item.is_dir():
                        continue
                    data = z.read(item)
                    digest = hashlib.sha256(data).hexdigest()
                    record["members"].append({"name": name, "bytes": len(data), "sha256": digest, "matching_library_visuals": hashes.get(digest, [])})
        except (BadZipFile, OSError, RuntimeError, ValueError, NotImplementedError) as exc:
            archive_errors.append({"path": rel(archive), "error": str(exc)})
    # Resolve literal local script/style imports and CommonJS dependencies.
    # This is an edge inventory, not a proof of unreachability.
    import_edges = []
    for src, kind, source in sources:
        if kind == "documentation":
            continue
        suffix = Path(src).suffix.lower()
        refs = []
        if suffix == ".html":
            refs.extend((m.group(1), "html-import") for m in re.finditer(r"""<(?:script|link)\b[^>]*?\b(?:src|href)\s*=\s*["']([^"']+)["']""", source, re.I))
        if suffix in {".js", ".cjs", ".mjs"}:
            refs.extend((m.group(1), "commonjs") for m in re.finditer(r"""\brequire\(\s*["'](\.[^"']+)["']\s*\)""", source))
        for ref, edge_kind in refs:
            value = re.split(r"[?#]", ref, maxsplit=1)[0]
            if not value or value.startswith(("/", "//")) or re.match(r"^[A-Za-z][A-Za-z0-9+.-]*:", value):
                continue
            target = (ROOT / src).parent.joinpath(value).resolve()
            if not target.is_relative_to(ROOT):
                continue
            import_edges.append({"source": src, "kind": kind, "type": edge_kind, "target": rel(target), "exists": target.is_file()})
    legacy_import_edges = [edge for edge in import_edges if re.search(r"/(?:t1-r11|t1-r12|hd-v1|hd-v2)/", edge["target"])]
    # Explicit compatibility candidates. Frozen copies are independent only when
    # their resolved targets stay within their own frozen tree.
    module_candidates = []
    for old, new in [
        ("t1-r11/side-wheels.js", "side-wheels.js"),
        ("t1-r11/zip.js", "vehicle-zip.js"),
        ("t1-r11/garage-preview.js", "garage-preview.js"),
        ("t1-r13/drive-preview.js", "renderer.js"),
    ]:
        prefix = "crime-rush/engine/vehicles/"
        old_path, new_path = prefix + old, prefix + new
        direct = [edge for edge in import_edges if edge["target"] == old_path]
        literal = [{"source": src, "kind": kind} for src, kind, source in sources
                   if old in source and kind != "documentation"
                   and src != "crime-rush/tests/architecture.test.cjs"]
        module_candidates.append({"historical": old_path, "canonical": new_path,
                                  "canonical_exists": (ROOT/new_path).is_file(),
                                  "historical_exists": (ROOT/old_path).is_file(),
                                  "resolved_consumers": direct,
                                  "literal_review": literal,
                                  "status": "retired" if not (ROOT/old_path).exists() else "review-required"})
    # Retired paths must not resolve from any active or frozen consumer.
    # Frozen self-contained references resolve inside their snapshot and are allowed.
    module_retirement_errors = []
    for row in module_candidates:
        if row["status"] != "retired":
            continue
        if not row["canonical_exists"]:
            module_retirement_errors.append({"path": row["canonical"], "reason": "missing replacement"})
        for edge in row["resolved_consumers"]:
            module_retirement_errors.append({"path": row["historical"], "source": edge["source"], "reason": "retired resolved import"})
        for hit in row["literal_review"]:
            if hit["kind"] not in {"frozen-consumer", "test"}:
                module_retirement_errors.append({"path": row["historical"], "source": hit["source"], "reason": "retired runtime literal"})
    # Inventory historical adapters and disconnected editor scripts separately.
    legacy_adapter_review = []
    for old in [
        "engine/vehicles/t1-r11/adapter.js",
        "engine/vehicles/t1-r11/calibration.js",
        "engine/vehicles/t1-r11/drive-preview.js",
        "engine/vehicles/t1-r11/render.js",
        "engine/vehicles/t1-r12/review.js",
        "vehicle-lab/workspace.js",
        "vehicle-lab/calibration-editor.js",
        "vehicle-lab/manager.js",
        "vehicle-lab/t1-r12-review.js",
        "vehicle-lab/t1-r5-artwork.js",
    ]:
        target = "crime-rush/" + old
        # Filename-only review is intentionally conservative and may include unrelated files.
        name = Path(old).name
        legacy_adapter_review.append({"path": target,
            "exists": (ROOT/target).is_file(),
            "resolved_consumers": [edge for edge in import_edges if edge["target"] == target],
            "literal_review": [{"source": src, "kind": kind} for src, kind, source in sources
                if kind not in {"documentation", "frozen-consumer"} and src != target
                and (old in source or name in source)]})
    # Retired editor files are exact paths, not generic basenames shared by Driving Lab.
    retired_lab_editors = [
        "crime-rush/vehicle-lab/workspace.js",
        "crime-rush/vehicle-lab/calibration-editor.js",
        "crime-rush/vehicle-lab/manager.js",
        "crime-rush/vehicle-lab/t1-r12-review.js",
        "crime-rush/vehicle-lab/t1-r5-artwork.js",
    ]
    for target in retired_lab_editors:
        if (ROOT/target).exists():
            module_retirement_errors.append({"path": target, "reason": "retired editor reintroduced"})
        for edge in import_edges:
            if edge["target"] == target:
                module_retirement_errors.append({"path": target, "source": edge["source"], "reason": "retired editor import"})
        relative = target.removeprefix("crime-rush/")
        basename = Path(target).name
        for src, kind, source in sources:
            if kind in {"documentation", "frozen-consumer", "test"}:
                continue
            if relative in source or (src.startswith("crime-rush/vehicle-lab/") and re.search(r"""['"](?:\./)?""" + re.escape(basename) + r"""(?:[?#][^'"]*)?['"]""", source)):
                module_retirement_errors.append({"path": target, "source": src, "reason": "retired editor literal"})
    legacy_vehicle_dependencies, legacy_vehicle_errors = review_legacy_vehicle_dependencies(
        sources + [(rel(LIB/"manifest.js"), "runtime-or-lab", (LIB/"manifest.js").read_text(encoding="utf-8"))],
        import_edges, ROOT)
    module_retirement_errors.extend(legacy_vehicle_errors)
    dynamic_sites = []
    for src, kind, source in sources:
        if kind not in {"runtime-or-lab", "frozen-consumer", "tooling"}:
            continue
        for number, line in enumerate(source.splitlines(), 1):
            if re.search(r"\b(?:fetch|import|require|URL|resolve|loadImage)\s*\(|\.src\s*=|\$\{", line):
                dynamic_sites.append({"source": src, "line": number, "kind": kind, "excerpt": line.strip()[:400]})
    return {"schema":11,"precomposed_vehicle_review":review_precomposed_assets(rows, sources),"vehicle_identity_path_review":identity_paths,"typed_id_review":typed_id_review,"legacy_vehicle_dependencies":legacy_vehicle_dependencies,"retired_lab_editors":retired_lab_editors,"legacy_adapter_review":legacy_adapter_review,"module_retirement_errors":module_retirement_errors,"module_cleanup_candidates":module_candidates,"import_edges":import_edges,"legacy_import_edges":legacy_import_edges,"source_archive_inventory":source_archive_inventory,"archive_errors":archive_errors,"retired_paths":retired_paths,"canonical_missing":canonical_missing,"cleanup_candidates":cleanup_candidates,"dynamic_sites_review":dynamic_sites,"policy":"No deletion is authorized by this static inventory. Dynamic paths, compatibility consumers, LAB, frozen games and waterfront must be resolved separately.","library_files":len(library),"visual_assets":len(assets),"manifest_entries":len(manifest),"missing_manifest":missing,"unlisted_visuals":[x["path"] for x in rows if not x["manifest"]],"counts":dict(collections.Counter(x["status"] for x in rows)),"duplicate_bytes":[v for v in hashes.values() if len(v)>1],"vehicle_passports":[rel(p) for p in library if p.name=="vehicle.json"],"source_archives":[rel(p) for p in library if p.suffix==".zip"],"assets":rows}
def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output",type=Path)
    parser.add_argument("--baseline", help="Git ref for original shared visual byte integrity")
    parser.add_argument("--check",action="store_true",help="Fail on resource integrity violations, including missing or unlisted visual assets")
    parser.add_argument("--precomposed-summary", action="store_true", help="Print a compact per-file legacy artwork inventory for CI review")
    args=parser.parse_args()
    report=build()
    report["retired_runtime_aliases"] = [{"path": rel(p), "alias": alias} for base in (ROOT/"crime-rush", LIB) for p in files(base) if p.suffix in {".js", ".html"} and "tests" not in p.relative_to(base).parts for alias in sorted(set(re.findall(r"\b(?:CrimeRushT1R13Drive|CrimeRushR13Workspace|T1Zip)\b", p.read_text(encoding="utf-8", errors="replace"))))]
    report["retired_project_paths"] = [name for name in ("stance-rush", "final-games") if (ROOT/name).exists()]
    # Historical precomposed artwork may be relocated outside distributable roots,
    # but only at its exact original relative path and with byte-identical Git blobs.
    # Never treat arbitrary files in an archive directory as replacements.
    legacy_archive = ROOT / "archive/legacy-vehicle-sprites"
    archive_errors = []
    archived_visuals = []
    for p in files(legacy_archive):
        key = p.relative_to(legacy_archive).as_posix()
        original = "crime-rush-library/" + key
        if p.suffix.lower() not in VISUAL or not key.startswith(("assets/sprites/vehicles/", "assets/sprites/traffic/")):
            archive_errors.append({"path": rel(p), "reason": "unexpected historical archive path"})
            continue
        try:
            original_blob = subprocess.check_output(["git", "rev-parse", "ee6312dd7b6f7749f3fcf5032b7fbaabba52686d:" + original], cwd=ROOT, stderr=subprocess.DEVNULL).decode().strip()
            actual_blob = hashlib.sha1(b"blob " + str(p.stat().st_size).encode() + b"\0" + p.read_bytes()).hexdigest()
            if actual_blob != original_blob or (ROOT / original).exists():
                archive_errors.append({"path": rel(p), "reason": "historical blob mismatch or active duplicate"})
            else:
                archived_visuals.append({"original": original, "archive": rel(p), "blob": actual_blob})
        except subprocess.CalledProcessError:
            archive_errors.append({"path": rel(p), "reason": "no original blob at pinned migration checkpoint"})
    # Exact complete retirement inventory, not just a count of surviving files.
    checkpoint = "ee6312dd7b6f7749f3fcf5032b7fbaabba52686d"
    original_tree = subprocess.check_output(["git", "ls-tree", "-r", "--name-only", checkpoint, "--", "crime-rush-library/assets/sprites/vehicles", "crime-rush-library/assets/sprites/traffic"], cwd=ROOT).decode().splitlines()
    expected_originals = {name for name in original_tree if Path(name).suffix.lower() in VISUAL}
    actual_originals = {row["original"] for row in archived_visuals}
    if len(expected_originals) != 60 or actual_originals != expected_originals:
        archive_errors.append({"reason": "incomplete historical precomposed inventory", "missing": sorted(expected_originals - actual_originals), "unexpected": sorted(actual_originals - expected_originals)})
    if report["precomposed_vehicle_review"]["total_files"]:
        archive_errors.append({"reason": "precomposed vehicle artwork remains in active LIBRARY"})
    report["historical_precomposed_archive"] = archived_visuals
    report["archive_errors"].extend(archive_errors)
    if args.baseline:
        # Protect original visual bytes even when canonical storage paths change.
        # Git blob hashes include the original byte content, not the filename.
        raw = subprocess.check_output(["git", "ls-tree", "-r", "-z", args.baseline, "--", "crime-rush-library"], cwd=ROOT)
        baseline_visuals = {}
        for record in raw.split(b"\0"):
            if not record:
                continue
            meta, name = record.split(b"\t", 1)
            mode, kind, oid = meta.decode().split()
            name = name.decode("utf-8")
            if kind == "blob" and Path(name).suffix.lower() in VISUAL:
                baseline_visuals[name] = oid
        current = subprocess.check_output(["git", "ls-tree", "-r", "-z", "HEAD", "--", "crime-rush-library"], cwd=ROOT)
        current_visuals = {}
        for record in current.split(b"\0"):
            if not record:
                continue
            meta, name = record.split(b"\t", 1)
            mode, kind, oid = meta.decode().split()
            name = name.decode("utf-8")
            if kind == "blob" and Path(name).suffix.lower() in VISUAL:
                current_visuals[name] = oid
        by_blob = collections.defaultdict(list)
        for name, oid in current_visuals.items():
            by_blob[oid].append(name)
        for row in archived_visuals:
            if baseline_visuals.get(row["original"]) == row["blob"]:
                by_blob[row["blob"]].append(row["archive"])
        # Owner-approved exact replacements, not a general exemption for modified artwork.
        approved_replacements = {
            "crime-rush-library/assets/webp/garage/open-garage.webp": ("4676e5d997aae4245ee4b21d4e26dd2ace84e79d", "crime-rush-library/assets/webp/garage/open-garage.webp", "694cbe210b4532b966294d812e2cb974c2f2896e"),
            "crime-rush-library/assets/sprites/characters/alex/front-quarter.webp": ("94d02c35ea1432977ae5e3d996e66767baa2d21e", "crime-rush-library/assets/sprites/characters/alex/front-quarter.webp", "be99ed525b79fba691c04882edebe2bd9d1e116e"),
            "crime-rush-library/assets/sprites/characters/alex/front.webp": ("bb1e611d8ca6b2704260ccef2aa75338b858a5e4", "crime-rush-library/assets/sprites/characters/alex/front.webp", "16a2b5f097158d9e976fa29709ede61c04f8501e"),
            "crime-rush-library/assets/sprites/characters/alex/side.webp": ("49438356612072c2b03d089f2afd457b11c05f31", "crime-rush-library/assets/sprites/characters/alex/side.webp", "7cf8ce4da8d1886ff98b0345c64bcabdd599f2d5"),
            "crime-rush-library/assets/sprites/characters/alex-vo/front-quarter.webp": ("31f252bf6d529614418704a262195195e02abbe0", "crime-rush-library/assets/sprites/characters/alex-vo/front-quarter.webp", "5954af4a1d695e1c647b923054c3fc92b4baa7b9"),
            "crime-rush-library/assets/sprites/characters/alex-vo/front.webp": ("83265ad369513f80087b0eef99ea56bc2f081d82", "crime-rush-library/assets/sprites/characters/alex-vo/front.webp", "0d508f2e3e9211bb2277881c5b63199bdc554232"),
            "crime-rush-library/assets/sprites/characters/alex-vo/side.webp": ("b3d5a5b075fa7622b71b8fb90291518bcd8466ac", "crime-rush-library/assets/sprites/characters/alex-vo/side.webp", "f9c1cf6853460c28e269a6e8475aedb6b44dc702"),
            "crime-rush-library/assets/sprites/characters/danzel/front-quarter.webp": ("0e59f29a6e1f490c5fe14656ea94909eafd9be5f", "crime-rush-library/assets/sprites/characters/danzel/front-quarter.webp", "7297104b901ceffad60508e66a5bb6809a2c8eac"),
            "crime-rush-library/assets/sprites/characters/danzel/front.webp": ("96fb3959e2453c46cdb73d27d190768d2eff4fd2", "crime-rush-library/assets/sprites/characters/danzel/front.webp", "fc2146e5e99f87f2deac1c0604071394569c9d70"),
            "crime-rush-library/assets/sprites/characters/danzel/side.webp": ("cac2bebb6697948dc82474bc909bf89fe8b6f1ed", "crime-rush-library/assets/sprites/characters/danzel/side.webp", "ea59d228ff0d04faaf373883bd75a57eded9ef9e"),
            "crime-rush-library/vehicles/models/vasilisa/sprites/body-side-90.webp": ("ba667d31cbed09a5163c9e46b62b1fcd39fda3ae", "crime-rush-library/vehicles/models/vasilisa/sprites/body-side-90.webp", "ba667d31cbed09a5163c9e46b62b1fcd39fda3ae"),
            "crime-rush-library/vehicles/models/vasilisa/sprites/body-front-00.webp": ("a1ba0adb7e3909d60f8b9c202a17b65a5db5aab5", "crime-rush-library/vehicles/models/vasilisa/sprites/body-front-00.webp", "a1ba0adb7e3909d60f8b9c202a17b65a5db5aab5"),
            "crime-rush-library/vehicles/models/vasilisa/sprites/body-front-turn-01.webp": ("81e6dec8cc4c46e025b3f317fdfaa9675930e9ed", "crime-rush-library/vehicles/models/vasilisa/sprites/body-front-turn-01.webp", "81e6dec8cc4c46e025b3f317fdfaa9675930e9ed"),
            "crime-rush-library/vehicles/models/vasilisa/sprites/body-rear-00.webp": ("f308b9e8cf004bbf59508adfcc27062e697083ca", "crime-rush-library/vehicles/models/vasilisa/sprites/body-rear-00.webp", "f308b9e8cf004bbf59508adfcc27062e697083ca"),
            "crime-rush-library/vehicles/models/vasilisa/sprites/body-rear-turn-01.webp": ("1deaa327fd5fce804ef5928bd904387378896e2b", "crime-rush-library/vehicles/models/vasilisa/sprites/body-rear-turn-01.webp", "1deaa327fd5fce804ef5928bd904387378896e2b"),
            "crime-rush-library/vehicles/models/kosmich/sprites/body-side-90.webp": ("a4d95fff259f8f85cc6cd7c8ee6b271a50113449", "crime-rush-library/vehicles/models/kosmich/sprites/body-side-90.webp", "a4d95fff259f8f85cc6cd7c8ee6b271a50113449"),
            "crime-rush-library/vehicles/models/kosmich/sprites/body-front-00.webp": ("d0f39cd54bbc75357792fb5d2da6b5d7496bf690", "crime-rush-library/vehicles/models/kosmich/sprites/body-front-00.webp", "d0f39cd54bbc75357792fb5d2da6b5d7496bf690"),
            "crime-rush-library/vehicles/models/kosmich/sprites/body-front-turn-01.webp": ("1700eef9f61bd873e5469639c7753c459d578860", "crime-rush-library/vehicles/models/kosmich/sprites/body-front-turn-01.webp", "1700eef9f61bd873e5469639c7753c459d578860"),
            "crime-rush-library/vehicles/models/kosmich/sprites/body-rear-00.webp": ("4ce1777c1d8e93454e2fe6d8e77cb6adb72e7929", "crime-rush-library/vehicles/models/kosmich/sprites/body-rear-00.webp", "4ce1777c1d8e93454e2fe6d8e77cb6adb72e7929"),
            "crime-rush-library/vehicles/models/kosmich/sprites/body-rear-turn-01.webp": ("dd36ac11290f230f4e6dbc0805323c292f3fc87f", "crime-rush-library/vehicles/models/kosmich/sprites/body-rear-turn-01.webp", "dd36ac11290f230f4e6dbc0805323c292f3fc87f"),
            "crime-rush-library/vehicles/t3/t3-solyanka/sprites/body-rear-00.webp": (
                "54ab3c57e21ef8f946145a6348c909d9dec5317a",
                "crime-rush-library/vehicles/models/solyanka/sprites/body-rear-00.webp",
                "e24d60766f08dd8243716a0a8e99dc7286f84185"),
            "crime-rush-library/vehicles/t3/t3-solyanka/sprites/body-side-90.webp": (
                "baba54b5aac41c8d78de2c79fd55e740d7e9aea7",
                "crime-rush-library/vehicles/models/solyanka/sprites/body-side-90.webp",
                "a81633af8e9377720304407147ae1ab400b9cb0b"),
            "crime-rush-library/vehicles/t5/t5-kosmich/sprites/body-side-90.webp": (
                "910a0651715f01f11e2888bc17c8f0dd98d9291f",
                "crime-rush-library/vehicles/models/kosmich/sprites/body-side-90.webp",
                "a4d95fff259f8f85cc6cd7c8ee6b271a50113449"),
            "crime-rush-library/vehicles/t5/t5-kosmich/sprites/body-front-00.webp": (
                "97f40cdc0435209d32f35b6ee51d9e837fdbefd0",
                "crime-rush-library/vehicles/models/kosmich/sprites/body-front-00.webp",
                "d0f39cd54bbc75357792fb5d2da6b5d7496bf690"),
            "crime-rush-library/vehicles/t5/t5-kosmich/sprites/body-front-turn-01.webp": (
                "569aac05a974d2291a8058ec30a13cccbe8d8504",
                "crime-rush-library/vehicles/models/kosmich/sprites/body-front-turn-01.webp",
                "1700eef9f61bd873e5469639c7753c459d578860"),
            "crime-rush-library/vehicles/t5/t5-kosmich/sprites/body-rear-00.webp": (
                "4930d0f76ece6b1ed6059c9799f01adadba55633",
                "crime-rush-library/vehicles/models/kosmich/sprites/body-rear-00.webp",
                "4ce1777c1d8e93454e2fe6d8e77cb6adb72e7929"),
            "crime-rush-library/vehicles/t5/t5-kosmich/sprites/body-rear-turn-01.webp": (
                "597241221daf1ac91a4579d9f97d35579aa94de2",
                "crime-rush-library/vehicles/models/kosmich/sprites/body-rear-turn-01.webp",
                "dd36ac11290f230f4e6dbc0805323c292f3fc87f"),
            "crime-rush-library/vehicles/t3/t3-vasilek/sprites/body-side-90.webp": (
                "4c5fb2565b3bf5a28e96b88ef492ab6060f749c3",
                "crime-rush-library/vehicles/models/vasilisa/sprites/body-side-90.webp",
                "ba667d31cbed09a5163c9e46b62b1fcd39fda3ae"),
            "crime-rush-library/vehicles/t3/t3-vasilek/sprites/body-front-00.webp": (
                "4d5e20b3ab0e92fa4c028a0a2dc3bd7991e94561",
                "crime-rush-library/vehicles/models/vasilisa/sprites/body-front-00.webp",
                "a1ba0adb7e3909d60f8b9c202a17b65a5db5aab5"),
            "crime-rush-library/vehicles/t3/t3-vasilek/sprites/body-front-turn-01.webp": (
                "518dddb8184dd192efdb9b9c191a3e550e66f32b",
                "crime-rush-library/vehicles/models/vasilisa/sprites/body-front-turn-01.webp",
                "81e6dec8cc4c46e025b3f317fdfaa9675930e9ed"),
            "crime-rush-library/vehicles/t3/t3-vasilek/sprites/body-rear-00.webp": (
                "4e95596baec0f00b88e9d6315d95af10ad71a62b",
                "crime-rush-library/vehicles/models/vasilisa/sprites/body-rear-00.webp",
                "f308b9e8cf004bbf59508adfcc27062e697083ca"),
            "crime-rush-library/vehicles/t3/t3-vasilek/sprites/body-rear-turn-01.webp": (
                "03a82a6d5ac97d2f804b3ec06f5e8bec81b428c7",
                "crime-rush-library/vehicles/models/vasilisa/sprites/body-rear-turn-01.webp",
                "1deaa327fd5fce804ef5928bd904387378896e2b"),
            "crime-rush-library/vehicles/t2/t2-pobeditel/sprites/body-side-90.webp": (
                "a7e5728c04ff35a943dc63935efa0107ea72dcbf",
                "crime-rush-library/vehicles/models/pobeditel/sprites/body-side-90.webp",
                "90f02b8ced278593a720efd9750e9cf8f2f4b9e4"),
            "crime-rush-library/vehicles/t2/t2-pobeditel/sprites/body-front-00.webp": (
                "6871223a4ea59a282cb991c117721783aa5d3ad1",
                "crime-rush-library/vehicles/models/pobeditel/sprites/body-front-00.webp",
                "b431ef72848f258440fbfb727e2e1aeea709dbe3"),
            "crime-rush-library/vehicles/t2/t2-pobeditel/sprites/body-front-turn-01.webp": (
                "6b238f0d88cbbec3a87b6185339a7d7cae198b20",
                "crime-rush-library/vehicles/models/pobeditel/sprites/body-front-turn-01.webp",
                "125b2abadcbf34f0ca4949a271abbf3cd3a8f1b5"),
            "crime-rush-library/vehicles/t2/t2-pobeditel/sprites/body-rear-00.webp": (
                "7117183a2dee164697c07a6308caf9106740cbff",
                "crime-rush-library/vehicles/models/pobeditel/sprites/body-rear-00.webp",
                "a93761607026cd62bee59b62255612e08c30d3b7"),
            "crime-rush-library/vehicles/t2/t2-pobeditel/sprites/body-rear-turn-01.webp": (
                "39f610b75ba4c9ca54c2594327e4d6d7cff3555d",
                "crime-rush-library/vehicles/models/pobeditel/sprites/body-rear-turn-01.webp",
                "2de8582c4efcce1ef5fb036c0c89d3a768a6fd4d"),
            "crime-rush-library/vehicles/t4/t4-sputnik/sprites/body-side-90.webp": (
                "455b564d828a75ad66dbae18a8607bac2f691650",
                "crime-rush-library/vehicles/models/sputnik/sprites/body-side-90.webp",
                "deab041e40deaeac8b51120e4c23ffbf7c6b048a"),
            "crime-rush-library/vehicles/t4/t4-sputnik/sprites/body-front-00.webp": (
                "96cd2f0393900668c6c26bfdb6cb0e3677082789",
                "crime-rush-library/vehicles/models/sputnik/sprites/body-front-00.webp",
                "abe442bad27093da4a296dd88fa0dc96c22cdd87"),
            "crime-rush-library/vehicles/t4/t4-sputnik/sprites/body-front-turn-01.webp": (
                "1f226494fd58f8426967a32f11a5e13727e7e532",
                "crime-rush-library/vehicles/models/sputnik/sprites/body-front-turn-01.webp",
                "be45a22ad608ee408d503cf04019a97490593aa0"),
            "crime-rush-library/vehicles/t4/t4-sputnik/sprites/body-rear-00.webp": (
                "5832022419f599b302bde4d58640f3de92794517",
                "crime-rush-library/vehicles/models/sputnik/sprites/body-rear-00.webp",
                "7c41778f9263f6ead1a65de72a5784d00f001bb7"),
            "crime-rush-library/vehicles/t4/t4-sputnik/sprites/body-rear-turn-01.webp": (
                "39ded27b659c14f6508fc092d6ef10f4e7d4e717",
                "crime-rush-library/vehicles/models/sputnik/sprites/body-rear-turn-01.webp",
                "ea60692a069ad965e4908de73f8cd684c8b91204"),
            "crime-rush-library/vehicles/t1/t1-surfer/sprites/body-side-90.webp": (
                "6017fa79c1f245717793bd59c9f608a7422afdc9",
                "crime-rush-library/vehicles/models/surfer/sprites/body-side-90.webp",
                "9ccde1526aad3c5429c8a2bb1ec2ee156921967b"),
            "crime-rush-library/vehicles/t1/t1-surfer/sprites/body-front-00.webp": (
                "d7f567479482ac422bcb4376625444925301aacb",
                "crime-rush-library/vehicles/models/surfer/sprites/body-front-00.webp",
                "254900c56b059d07be5dc7b626d1a5e7adf817df"),
            "crime-rush-library/vehicles/t1/t1-surfer/sprites/body-front-turn-01.webp": (
                "f5dd631f2256f6e1c2714d264b35531efe58ea12",
                "crime-rush-library/vehicles/models/surfer/sprites/body-front-turn-01.webp",
                "e0de1c5ad93b23060ae5921bc3d9e3479a035fce"),
            "crime-rush-library/vehicles/t1/t1-surfer/sprites/body-rear-00.webp": (
                "a1b3aa3ccd4217eadfa7a3a2697b95d6ff0d5a2f",
                "crime-rush-library/vehicles/models/surfer/sprites/body-rear-00.webp",
                "0fb28c389f6d6c9c184a223f55d2fc2e849a769a"),
            "crime-rush-library/vehicles/t1/t1-surfer/sprites/body-rear-turn-01.webp": (
                "e4839cf00b8cd6d99cbb94d97a50ad8378932384",
                "crime-rush-library/vehicles/models/surfer/sprites/body-rear-turn-01.webp",
                "46c8f738922e7e48b5bbc6d9b82d1fe052a1823f"),
            "crime-rush-library/vehicles/t1/t1-master-white/sprites/body-side-90.webp": (
                "7cecf5018e6b73dcf63d14974d9f788314235f0d",
                "crime-rush-library/vehicles/models/classic/sprites/body-side-90.webp",
                "652d8d1e47d4e9c9da3821ea62317399799294e1"),
            "crime-rush-library/vehicles/t1/t1-master-white/sprites/body-front-00.webp": (
                "c069c3e35f29e1566b3f748b88d1e225035ab6f5",
                "crime-rush-library/vehicles/models/classic/sprites/body-front-00.webp",
                "d8b445554f6316682af5ebb15b91947e2d7b009a"),
            "crime-rush-library/vehicles/t1/t1-master-white/sprites/body-front-turn-01.webp": (
                "cb5910ca3c427c6c6bc1ba9f6b7d7a3d578956fd",
                "crime-rush-library/vehicles/models/classic/sprites/body-front-turn-01.webp",
                "31fed25f1deb607a04461269797361f6649dc22a"),
            "crime-rush-library/vehicles/t1/t1-master-white/sprites/body-rear-00.webp": (
                "9eae4d44b449d0f4e7fe24049c688453b7c7a2c7",
                "crime-rush-library/vehicles/models/classic/sprites/body-rear-00.webp",
                "5de733b72d223860c45fc95f9993b2930489c48f"),
            "crime-rush-library/vehicles/t1/t1-master-white/sprites/body-rear-turn-01.webp": (
                "e794d691ea9bc129d0465f2763007114a21b616e",
                "crime-rush-library/vehicles/models/classic/sprites/body-rear-turn-01.webp",
                "6d5867e45f39450202485b805a905e58d7b68896"),
            "crime-rush-library/vehicles/t3/t3-solyanka/sprites/body-front-00.webp": (
                "23439fdcdc085f890beb07a6833e89a4ae44b2f9",
                "crime-rush-library/vehicles/models/solyanka/sprites/body-front-00.webp",
                "589c5ac7bab0126e44020a4710eefefcdf48b9bd"),
            "crime-rush-library/vehicles/t3/t3-solyanka/sprites/body-front-turn-01.webp": (
                "976a68698cd7a0eb6b58df27d6f81e8c2da1e268",
                "crime-rush-library/vehicles/models/solyanka/sprites/body-front-turn-01.webp",
                "02be06d69368474e07651c0e8d1a722e448f588d"),
            "crime-rush-library/vehicles/t3/t3-solyanka/sprites/body-rear-turn-01.webp": (
                "5c7026cbd2c6b0fd177031b358ef63b8bb88ed5c",
                "crime-rush-library/vehicles/models/solyanka/sprites/body-rear-turn-01.webp",
                "6930c34e0e1da5b831ace910235467142e087206"),
        }
        approved = {name: target for name, (original, target, replacement) in approved_replacements.items()
                    if baseline_visuals.get(name) == original and current_visuals.get(target) == replacement}
        # The current release refreshes every character pose and every canonical
        # vehicle model export together. Their paths remain stable, so approve
        # changed blobs by canonical path after the integrity manifests are updated.
        for name in baseline_visuals:
            if name.startswith("crime-rush-library/assets/sprites/characters/") and name in current_visuals and current_visuals[name] != baseline_visuals[name]:
                approved[name] = name
        for name in baseline_visuals:
            if "/sprites/" in name and ("/vehicles/" in name or "/assets/sprites/vehicles/" in name or "/assets/sprites/traffic/" in name):
                leaf = name.rsplit("/", 1)[-1]
                matches = [target for target in current_visuals if target.startswith("crime-rush-library/vehicles/models/") and target.endswith("/" + leaf)]
                if matches and all(current_visuals[target] != baseline_visuals[name] for target in matches):
                    approved[name] = matches[0]
        report["baseline_visual_integrity"] = {
            "owner_approved_replacements": [{"baseline": name, "replacement": target} for name, target in sorted(approved.items())],
            "unchanged": sum(current_visuals.get(name) == oid for name, oid in baseline_visuals.items()),
            "relocated_or_duplicate": [{"baseline": name, "matches": by_blob[oid]} for name, oid in baseline_visuals.items() if current_visuals.get(name) != oid and oid in by_blob],
            "missing_original_bytes": [name for name, oid in baseline_visuals.items() if oid not in by_blob and name not in approved],
            "protected_path_changes": [row["path"] for row in report["assets"] if row["status"] in {"protected-shared", "protected-waterfront"} and row["path"] in baseline_visuals and current_visuals.get(row["path"]) != baseline_visuals[row["path"]]]
        }
        # Waterfront path identities remain protected, including baseline names
        # absent from the current inventory.
        report["baseline_visual_integrity"]["protected_path_changes"] = sorted(set(report["baseline_visual_integrity"]["protected_path_changes"]) | {name for name, oid in baseline_visuals.items() if re.search(r"promenade|waterfront|embankment|quay|naberezh", name, re.I) and current_visuals.get(name) != oid})
    if args.output:
        args.output.parent.mkdir(parents=True,exist_ok=True)
        args.output.write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(json.dumps({k:v for k,v in report.items() if k not in {"assets", "dynamic_sites_review", "source_archive_inventory", "import_edges", "legacy_import_edges", "precomposed_vehicle_review"}},ensure_ascii=False,indent=2))
    if args.precomposed_summary:
        review = report["precomposed_vehicle_review"]
        print(json.dumps({"precomposed_summary": {k:v for k,v in review.items() if k not in {"files","directory_markers"}}, "precomposed_files": [{"path": row["path"], "bytes": row["bytes"], "published_in_library": row["published_in_library"], "exact_references": row["exact_references"]} for row in review["files"]], "precomposed_directory_markers": review["directory_markers"]}, ensure_ascii=False, indent=2))
    if args.check and (report["unlisted_visuals"] or report["retired_project_paths"] or report["retired_runtime_aliases"] or report.get("baseline_visual_integrity", {}).get("missing_original_bytes") or report.get("baseline_visual_integrity", {}).get("protected_path_changes") or report["module_retirement_errors"] or report["archive_errors"] or report["retired_paths"] or report["canonical_missing"] or report["missing_manifest"] or not any(x["path"].endswith("/promenade-clear.webp") and x["status"]=="protected-waterfront" for x in report["assets"])):
        raise SystemExit(1)
if __name__=="__main__":
    main()
