#!/usr/bin/env python3
"""Verify owner-selected T2/T3/T4 originals before runtime registration.
Run from repository root after extracting the staging package.
No changes are made to files. Missing resources fail validation.
"""
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "crime-rush-library" / "vehicles"
VIEWS = ("side-90", "front-00", "front-turn-01", "rear-00", "rear-turn-01")
EXPECTED = {
  "t2-pobeditel": [
    "a7e5728c04ff35a943dc63935efa0107ea72dcbf",
    "6871223a4ea59a282cb991c117721783aa5d3ad1",
    "9f895406b0ab0a5740e76fb544860f6e6b8663f2",
    "7117183a2dee164697c07a6308caf9106740cbff",
    "39f610b75ba4c9ca54c2594327e4d6d7cff3555d"
  ],
  "t3-vasilek": [
    "481158c218df8705c3ae09cd5941a0e53dc2db37",
    "8a2143659dec528e9f013b07fd683513758f80a9",
    "674fbac1315e7e72ffe65afb2582ec2fd1aa92f6",
    "7d45974454f08f408f33c3345d10ed82bccfba3d",
    "3cfac62dc6cf0044adda4f81ab214a9d232e51ad"
  ],
  "t4-sputnik": [
    "a64d0f03171e87feecf7460b0434d1490c769b7c",
    "5b863c67735dceb928a83667aff25f77f12f71fc",
    "3697a31d92b49c4df3b8b8fbd72b29f8aa380640",
    "30a9b0000472043e8bf9b6a3fa7a53de91b8ec36",
    "ab82d5ff9eb9dfa72b9c2f6c86b8ec40f0072e75"
  ]
}

def main():
    for model, hashes in EXPECTED.items():
        kind = model.split("-")[0]
        directory = ROOT / kind / model
        artwork = json.loads((directory / "artwork.json").read_text(encoding="utf-8"))
        profile = json.loads((ROOT / "standards" / (kind + ".json")).read_text(encoding="utf-8"))
        assert profile["runtimeIntegration"]["enabled"] is False
        assert profile["referenceVehicle"] == model
        assert artwork["id"] == model and artwork["type"] == kind
        names = {f"body-{view}.webp" for view in VIEWS}
        assert {p.name for p in (directory / "sprites").iterdir()} == names
        for manifest_views in (artwork["views"], profile["referenceArtwork"]["views"]):
            assert len(manifest_views) == len(VIEWS)
            indexed = {v["id"]: v for v in manifest_views}
            assert set(indexed) == set(VIEWS)
            for view, expected in zip(VIEWS, hashes):
                entry = indexed[view]
                name = f"body-{view}.webp"
                body = (directory / "sprites" / name).read_bytes()
                actual = hashlib.sha1(f"blob {len(body)}\0".encode() + body).hexdigest()
                assert actual == expected == entry["gitBlobSHA1"], (model, view, actual)
                assert entry["bytes"] == len(body) and entry["file"] == name
        print(model + ": 5 original blobs verified")
    print("15/15 original blobs verified; runtime still disabled")

if __name__ == "__main__":
    main()
