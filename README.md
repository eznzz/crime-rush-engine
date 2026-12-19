# CRIME RUSH ENGINE

## Test execution — consolidation candidate

From the repository root, use Node.js 22: `node tools/unit-plan.cjs` runs the full local Unit plan (45 suites); `node crime-rush/tests/mission.test.cjs` retains manual aggregation including T1 R13. For a single suite use `node crime-rush/tests/t1-r13-drive.test.cjs`. Serve the root with `python3 -m http.server 8000`; with Playwright 1.66 and Chromium/WebKit installed, run `node crime-rush/tests/browser-smoke.cjs` for source smoke. Full browser/release execution is defined in `.github/workflows/browser-release.yml`; archive smoke contexts are independent. See [ROADMAP](ROADMAP.md) for current candidate inventory and open acceptance gates. No fresh full CI PASS is claimed.


## Stable release candidate — 15.12.2026

Owner approved ENGINE 2.0.0 and LIBRARY 1.0.0 and requested publication. RA.1–RA.5 accepted by owner; exact runtime MAIN 2165709 and documentation MAIN 470547c passed full CI. [Unit](https://github.com/eznzz/crime-rush-engine/actions/runs/49522476334) · [Catalog](https://github.com/eznzz/crime-rush-engine/actions/runs/49522476185) · [Browser/Release](https://github.com/eznzz/crime-rush-engine/actions/runs/49522476326). This version-only and documentation candidate requires fresh full CI, merge, exact MAIN verification and confirmed Pages before publication. No tag or published Stable release is claimed. See [release notes](https://github.com/eznzz/crime-rush-engine/blob/stable-engine-2-library-1/RELEASE-NOTES.md). No new gameplay, physics, calibration or asset changes.

---

## Active contract — 14.12.2026

Automated checkpoint `3aea40f859b33e3b6b807cf84b3187b4c11e1fcb`: [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49168488481), [Catalog PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49168488484), [Browser & Release PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49168488476). Both standalone STANCE RUSH projects retired (640 files); their last complete tree is retained in Git at `71eb4e6a38f7ddbe864e843647c8b986d01a8e71`. Only ENGINE, LIBRARY, Sandbox and Test Mission are supported; LAB tools remain development utilities. 21 canonical models (12 vehicles / 9 traffic), `vehicle-standard` v1, no active typeVersion, historical import aliases retained. Manual visual review, physical devices, full 360-second owner playthrough, exact MAIN/Pages checks and release approval remain open. No VERSION change, merge or Stable publication. New commits require fresh CI.

All 21 native models (12 personal, 9 traffic) resolve through `crime-rush-library/vehicles/models/<stable-name>/`; 32 active Roadside WebP textures resolve through `crime-rush-library/roadside/assets/`. Migration map is applied; 179 transition files removed (8,258,084 bytes). Historical IDs remain compatible; old raw asset URLs are not guaranteed. Original visual bytes passed baseline verification. Fourteen disconnected program files have been retired. Canonical Renderer, Runtime, Vehicle Workspace and VehicleZip own active transport integration; public compatibility aliases remain. HD v1/v2, source archives and remaining pickup art are protected pending separate consumer review.

See [CURRENT](current.md) for facts, [ROADMAP](ROADMAP.md) for remaining gates, and [Release Architecture](crime-rush/docs/RELEASE-ARCHITECTURE.md). Serve the root over HTTP; ENGINE and LIBRARY remain siblings. Test expectations and verification rules are in the [Project Test Standard](crime-rush/docs/TESTING-STANDARD.md).

---

## Historical record — superseded where inconsistent

The material below is retained for traceability. It is not an active Roadside instruction, current release status or authority to restore old pickup mechanics.

# CRIME RUSH ENGINE

Development platform: [Engine](crime-rush/), [Library](crime-rush-library/), [Mission Lab](crime-rush/mission-lab/).

## Current status — 2026-11-29

**ENGINE 2.0 Release Candidate / Performance Optimization.** V1 feature scope is implemented: scoped core/assets and lab lifecycle, two native T1 models, wheels/suspension/lighting, simple four-car traffic, existing road and atmosphere, minimal authorable animation clips, standalone T1 six-minute reference mission. Dynamic suspension remains lab-only; the mission retains compatibility bootstrap. ENGINE is not a general-purpose simulator and is not yet Stable.

Last fully verified code: `11a742d` ([CI](https://github.com/eznzz/crime-rush-engine/actions/runs/46301450393)). Road grain, sky and wet layer parity verified; measured stage CPU benefits, overall FPS mixed. Verge candidate rejected (no benefit demonstrated, failed nonempty-case test); original scenery restored. Native vehicle layout cache implemented, unit/catalog and native mission PASS. Final matched review (18637b7): 480 draws, five of six mean CPU submission improvements, equal-case aggregate 3.6%; not display FPS. Browser/release failed due to a test requesting an invalid body lowering; fixture corrected, full CI pending. Optimization feature work frozen. No stable 60 FPS claim. Full six-minute playthrough, owner visual acceptance, physical-device validation and final same-SHA release approval remain.

Read the [current consolidated ROADMAP](ROADMAP.md), [performance evidence](crime-rush/docs/PERFORMANCE.md), [engine guide](crime-rush/engine/README.md) and [library guide](crime-rush-library/README.md). Current VERSION files remain ENGINE alpha.32, LIBRARY alpha.29; RC is a development status, not a new published version. Independent ENGINE/LIBRARY Stable release only after owner approval.

## Retired projects

Owner approved removal of both STANCE RUSH trees from the active repository. Their original contents remain in Git history at `71eb4e6a38f7ddbe864e843647c8b986d01a8e71`. Only CRIME RUSH ENGINE, LIBRARY, Sandbox and test missions are supported. Shared art and active compatibility paths are preserved.

## Development principles — simplicity first

CRIME RUSH ENGINE supports a simple pixel-art game using JavaScript and Canvas 2D. It is not intended to become a general-purpose engine or a physical simulator. These rules were approved by the owner on 2026-11-29 and govern V1 development.

- Prefer the smallest working solution that meets a concrete gameplay need; reuse existing code, assets and data before adding abstractions.
- Keep Vehicle, World, Traffic and Lighting stylized and lightweight. Animation V1 only needs a simple authorable clip format and playback capability, not new animation content or an editor.
- No universal engine rewrite, speculative framework, advanced physics/AI, world streaming, networking or physically realistic lighting as V1 requirements.
- Add complexity only for a demonstrated gameplay requirement or reproducible defect, with a clear benefit and owner approval for scope expansion.
- Preserve pixel-art quality, original assets, active CRIME RUSH compatibility and existing working mechanics. Measure performance, keep tests meaningful, update documentation/roadmap when scope or behavior changes.

The [current minimal ROADMAP](ROADMAP.md) supersedes earlier expanded plans. See also the [engine README](crime-rush/engine/README.md) and [architecture scope](crime-rush/docs/ARCHITECTURE-TARGET.md). Stable releases and merges into main require verified tests and owner approval.

Serve the repository root with `python3 -m http.server 8000`. The engine depends on the sibling library, not on a game. Games consume the drive API and shared resources. Versions are tracked independently. Historical code and original paths remain in `backup/alpha28-before-reconstruction`. Browser acceptance has passed on the last green code; current optimization and final owner/device acceptance remain open.

## Final acceptance

See [ENGINE 2.0 RC acceptance checklist](crime-rush/docs/FINAL-ACCEPTANCE.md): actual browser screenshot review, repeatable local startup, owner playthrough/physical-device checklist and independent release gates. Final performance feature work frozen. Last corrected CI is in progress at inspection; Stable not approved.

