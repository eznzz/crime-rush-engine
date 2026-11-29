# CRIME RUSH — ENGINE 2.0 reference sandbox

Independent Canvas 2D engine, labs and reference missions. Keep `crime-rush/` and `crime-rush-library/` as siblings; serve their parent directory over HTTP using `python3 -m http.server 8000`. No game folder is required.

## Current development status

Release Candidate / Performance Optimization (2026-11-29). Feature scope implemented; not a Stable publication. The current `VERSION` remains alpha.32. Last fully green runtime `11a742d`; final review `18637b7` unit/catalog/native mission PASS, browser/release failed due to invalid test fixture, corrected test pending full CI. See PERFORMANCE.md. No further speculative optimization.

- [Sandbox](index.html), [Scene Lab](scene-lab/), [Driving Lab](scene-lab/driving/), [Vehicle Lab](vehicle-lab/), [Mission Lab](mission-lab/).
- [T1 / 6 MIN](mission.html?id=t1-native-mission): independent reference integration of garage/departure/drive/result, both native T1 vehicles, simple traffic and scripted atmosphere/AUTO. Current compatibility bootstrap and static mission suspension are intentional remaining boundaries.
- [Drive API](docs/DRIVE-API.md), [Engine guide](engine/README.md), [Architecture](docs/ARCHITECTURE-TARGET.md), [Animation clips](docs/ANIMATIONS.md), [Lighting](engine/docs/LIGHTING.md), [Performance](docs/PERFORMANCE.md), [Current ROADMAP](../ROADMAP.md).

Next: validate the current grain/sky/wet/verge optimizations, consider Vehicle Render only if profiling supports it, repeat visual/functional regression, full six-minute manual playthrough and actual-device checks. Publish an independent ENGINE/LIBRARY release only after owner approval and same-commit green CI. STANCE RUSH is FINAL on Legacy; no changes or migration.


Mobile adaptation is mandatory for all new engine modules, editors and integrations: [Mobile Platform Standard](docs/MOBILE-PLATFORM-STANDARD.md). Both orientations only for navigation/catalog menus; landscape gate for all active editors, rendered scenes and mission stages. CI and physical device acceptance are required.
