# CRIME RUSH — ENGINE 2.0 reference sandbox

## Running tests

Run commands from the repository root; see [test execution and CI inventory](../README.md) and [current acceptance gates](../ROADMAP.md). The full local Unit command is `node tools/unit-plan.cjs`; the manual Mission test retains its nested T1 R13 test. Serve the repository root over HTTP for browser tests. The consolidation candidate has not yet passed full CI.


## Active contract — 14.12.2026

Automated checkpoint `3aea40f859b33e3b6b807cf84b3187b4c11e1fcb`: [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49168488481), [Catalog PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49168488484), [Browser & Release PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49168488476). Both standalone STANCE RUSH projects retired (640 files); their last complete tree is retained in Git at `71eb4e6a38f7ddbe864e843647c8b986d01a8e71`. Only ENGINE, LIBRARY, Sandbox and Test Mission are supported; LAB tools remain development utilities. 21 canonical models (12 vehicles / 9 traffic), `vehicle-standard` v1, no active typeVersion, historical import aliases retained. Manual visual review, physical devices, full 360-second owner playthrough, exact MAIN/Pages checks and release approval remain open. No VERSION change, merge or Stable publication. New commits require fresh CI.

All 21 native models (12 personal, 9 traffic) resolve through `crime-rush-library/vehicles/models/<stable-name>/`; 32 active Roadside WebP textures resolve through `crime-rush-library/roadside/assets/`. Migration map is applied; 179 transition files removed (8,258,084 bytes). Historical IDs remain compatible; old raw asset URLs are not guaranteed. Original visual bytes passed baseline verification. Both retired game trees are absent. Legacy modules, HD v1/v2, source archives, and pickup art remain until their consumers are proven replaceable.

Use [Sandbox](sandbox/), [Vehicle Lab](vehicle-lab/), [Scene Lab](scene-lab/) and [Roadside Experience](scene-lab/roadside/). Serve the sibling ENGINE/LIBRARY tree over HTTP; no game folder required. Follow the repository-wide [Project Test Standard](docs/TESTING-STANDARD.md) when adding or updating tests.

---

## Historical record — superseded where inconsistent

The material below is retained for traceability. It is not an active Roadside instruction, current release status or authority to restore old pickup mechanics.

# CRIME RUSH — ENGINE 2.0 reference sandbox

Independent Canvas 2D engine, labs and reference missions. Keep `crime-rush/` and `crime-rush-library/` as siblings; serve their parent directory over HTTP using `python3 -m http.server 8000`. No game folder is required.

## Current development status

Release Candidate / Performance Optimization (2026-11-29). Feature scope implemented; not a Stable publication. The current `VERSION` remains alpha.32. Last fully green runtime `11a742d`; final review `18637b7` unit/catalog/native mission PASS, browser/release failed due to invalid test fixture, corrected test pending full CI. See PERFORMANCE.md. No further speculative optimization.

- [Sandbox](index.html), [Scene Lab](scene-lab/), [Driving Lab](scene-lab/driving/), [Vehicle Lab](vehicle-lab/), [Mission Lab](mission-lab/).
- [T1 / 6 MIN](mission.html?id=t1-native-mission): independent reference integration of garage/departure/drive/result, both native T1 vehicles, simple traffic and scripted atmosphere/AUTO. Current compatibility bootstrap and static mission suspension are intentional remaining boundaries.
- [Drive API](docs/DRIVE-API.md), [Engine guide](engine/README.md), [Architecture](docs/ARCHITECTURE-TARGET.md), [Animation clips](docs/ANIMATIONS.md), [Lighting](engine/docs/LIGHTING.md), [Performance](docs/PERFORMANCE.md), [Current ROADMAP](../ROADMAP.md).

Next: validate the current grain/sky/wet/verge optimizations, consider Vehicle Render only if profiling supports it, repeat visual/functional regression, full six-minute manual playthrough and actual-device checks. Publish an independent ENGINE/LIBRARY release only after owner approval and same-commit green CI. STANCE RUSH is FINAL on Legacy; no changes or migration.


Mobile adaptation is mandatory for all new engine modules, editors and integrations: [Mobile Platform Standard](docs/MOBILE-PLATFORM-STANDARD.md). Both orientations only for navigation/catalog menus; landscape gate for all active editors, rendered scenes and mission stages. CI and physical device acceptance are required.
