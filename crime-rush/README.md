# CRIME RUSH — ENGINE 2.0 reference sandbox

## Active contract — 13.12.2026

13.12.2026 — ENGINE 2.0 RC, not Stable. Stacked [PR #309](https://github.com/eznzz/crime-rush-engine/pull/309), base #308 open/unmerged; documentation PR #307 also open. MAIN observed `2505993d022cf2aaf4894ccc857f44511bf7884f`. Runtime checkpoint `4c3b319479bdba03dd0388d7472d2987b791da6b`: [Unit](https://github.com/eznzz/crime-rush-engine/actions/runs/49070065844), [Catalog](https://github.com/eznzz/crime-rush-engine/actions/runs/49070065788), [Browser & Release](https://github.com/eznzz/crime-rush-engine/actions/runs/49070065789) PASS; targeted road iteration skipped. Documentation commit requires its own CI.

Native Drive uses Roadside HD v3 by default; generation is owned by ENGINE `engine/roadside/sites.js`, shared geometry by LIBRARY `roadside/service-model.js`, cached layout and render integration by `engine/world/environment.js`, service UI and transactions by `engine/gameplay/roadside-live.js`. Native mission and Roadside LAB share release layout/calibration, physics collision and service context. Road canisters and repair kits are no longer loaded, generated or collected by active Drive; medkits remain. Inert historical files and non-native compatibility previews remain pending complete reference audit. Frozen STANCE RUSH unchanged.

Roadside Driving LAB: `crime-rush/scene-lab/roadside/`. Stationary spawn 2000 world units before selected site; manual motion active, five types or automatic generation, starting seed and vehicle settings, repeatable respawn, distance/speed indicator, pause and canvas PNG. Calibration and direct seek are optional collapsed diagnostics. CI covers real acceleration, movement, respawn, PNG and seven service contexts via diagnostic seeks. It does NOT certify a complete unaided approach/stop/service/exit, reverse, all touch controls or actual-device acceptance.

Manual gates: capture all five types on approach, frontage and exit, check compact depth, planting, parking occupancy, terraces, connected fences, visibility, clear ingress/egress; drive from 2000-unit spawn, stop at each service zone, verify partial refuel/half-step repair and modal input guard, exit without teleport, test reverse separately (native reverse not yet confirmed), verify no road pickups and medkits unaffected. Shop economy remains placeholder. Physical iOS/Android and 360-second mission runs, owner approval and exact post-merge MAIN CI/Pages required before Stable.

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
