# CRIME RUSH ENGINE

## Active contract — 13.12.2026

13.12.2026 — ENGINE 2.0 RC, not Stable. Stacked [PR #309](https://github.com/eznzz/crime-rush-engine/pull/309), base #308 open/unmerged; documentation PR #307 also open. MAIN observed `2505993d022cf2aaf4894ccc857f44511bf7884f`. Runtime checkpoint `4c3b319479bdba03dd0388d7472d2987b791da6b`: [Unit](https://github.com/eznzz/crime-rush-engine/actions/runs/49070065844), [Catalog](https://github.com/eznzz/crime-rush-engine/actions/runs/49070065788), [Browser & Release](https://github.com/eznzz/crime-rush-engine/actions/runs/49070065789) PASS; targeted road iteration skipped. Documentation commit requires its own CI.

Native Drive uses Roadside HD v3 by default; generation is owned by ENGINE `engine/roadside/sites.js`, shared geometry by LIBRARY `roadside/service-model.js`, cached layout and render integration by `engine/world/environment.js`, service UI and transactions by `engine/gameplay/roadside-live.js`. Native mission and Roadside LAB share release layout/calibration, physics collision and service context. Road canisters and repair kits are no longer loaded, generated or collected by active Drive; medkits remain. Inert historical files and non-native compatibility previews remain pending complete reference audit. Frozen STANCE RUSH unchanged.

Roadside Driving LAB: `crime-rush/scene-lab/roadside/`. Stationary spawn 2000 world units before selected site; manual motion active, five types or automatic generation, starting seed and vehicle settings, repeatable respawn, distance/speed indicator, pause and canvas PNG. Calibration and direct seek are optional collapsed diagnostics. CI covers real acceleration, movement, respawn, PNG and seven service contexts via diagnostic seeks. It does NOT certify a complete unaided approach/stop/service/exit, reverse, all touch controls or actual-device acceptance.

See [ROADMAP](ROADMAP.md), [CURRENT](current.md).

---

## Historical record — superseded where inconsistent

The material below is retained for traceability. It is not an active Roadside instruction, current release status or authority to restore old pickup mechanics.

# CRIME RUSH ENGINE

Development platform: [Engine](crime-rush/), [Library](crime-rush-library/), [Mission Lab](crime-rush/mission-lab/), [Archived STANCE RUSH FINAL](final-games/stance-rush/).

## Current status — 2026-11-29

**ENGINE 2.0 Release Candidate / Performance Optimization.** V1 feature scope is implemented: scoped core/assets and lab lifecycle, two native T1 models, wheels/suspension/lighting, simple four-car traffic, existing road and atmosphere, minimal authorable animation clips, standalone T1 six-minute reference mission. Dynamic suspension remains lab-only; the mission retains compatibility bootstrap. ENGINE is not a general-purpose simulator and is not yet Stable.

Last fully verified code: `11a742d` ([CI](https://github.com/eznzz/crime-rush-engine/actions/runs/46301450393)). Road grain, sky and wet layer parity verified; measured stage CPU benefits, overall FPS mixed. Verge candidate rejected (no benefit demonstrated, failed nonempty-case test); original scenery restored. Native vehicle layout cache implemented, unit/catalog and native mission PASS. Final matched review (18637b7): 480 draws, five of six mean CPU submission improvements, equal-case aggregate 3.6%; not display FPS. Browser/release failed due to a test requesting an invalid body lowering; fixture corrected, full CI pending. Optimization feature work frozen. No stable 60 FPS claim. Full six-minute playthrough, owner visual acceptance, physical-device validation and final same-SHA release approval remain.

Read the [current consolidated ROADMAP](ROADMAP.md), [performance evidence](crime-rush/docs/PERFORMANCE.md), [engine guide](crime-rush/engine/README.md) and [library guide](crime-rush-library/README.md). Current VERSION files remain ENGINE alpha.32, LIBRARY alpha.29, STANCE RUSH alpha.31; RC is a development status, not a new published version. Independent ENGINE/LIBRARY Stable release only after owner approval.

## Frozen game boundary — STANCE RUSH FINAL (Legacy)

Owner decision 2026-11-29: STANCE RUSH is final on Legacy. No ENGINE 2.0 integration, game updates, balance, art, resource or gameplay changes are planned. Do not modify `stance-rush/` or its Legacy behavior/dependencies for ENGINE 2.0 work. ENGINE 2.0, LIBRARY and its reference T1 mission/tools are a separate development target for future games. Existing game regression tests remain read-only acceptance checks. The frozen `stance-rush/` subtree at main `f09ca2f` is `87a835361773bf00b16f2f23b288fff9c2f14c0c`; the working branch matches it. This subtree check is not proof of full shared-dependency equivalence; preserve Legacy behavior and verify regressions before any release.

## Development principles — simplicity first

CRIME RUSH ENGINE supports a simple pixel-art game using JavaScript and Canvas 2D. It is not intended to become a general-purpose engine or a physical simulator. These rules were approved by the owner on 2026-11-29 and govern V1 development.

- Prefer the smallest working solution that meets a concrete gameplay need; reuse existing code, assets and data before adding abstractions.
- Keep Vehicle, World, Traffic and Lighting stylized and lightweight. Animation V1 only needs a simple authorable clip format and playback capability, not new animation content or an editor.
- No universal engine rewrite, speculative framework, advanced physics/AI, world streaming, networking or physically realistic lighting as V1 requirements.
- Add complexity only for a demonstrated gameplay requirement or reproducible defect, with a clear benefit and owner approval for scope expansion.
- Preserve pixel-art quality, original assets, Legacy compatibility and existing working mechanics. Measure performance, keep tests meaningful, update documentation/roadmap when scope or behavior changes.

The [current minimal ROADMAP](ROADMAP.md) supersedes earlier expanded plans. See also the [engine README](crime-rush/engine/README.md) and [architecture scope](crime-rush/docs/ARCHITECTURE-TARGET.md). Stable releases and merges into main require verified tests and owner approval.

Serve the repository root with `python3 -m http.server 8000`. The engine depends on the sibling library, not on a game. Games consume the drive API and shared resources. Versions are tracked independently. Historical code and original paths remain in `backup/alpha28-before-reconstruction`. Browser acceptance has passed on the last green code; current optimization and final owner/device acceptance remain open.

## Final acceptance

See [ENGINE 2.0 RC acceptance checklist](crime-rush/docs/FINAL-ACCEPTANCE.md): actual browser screenshot review, repeatable local startup, owner playthrough/physical-device checklist and independent release gates. Final performance feature work frozen. Last corrected CI is in progress at inspection; Stable not approved.

## Independent final game archive

`final-games/stance-rush/` pins the final game and matching engine/library trees from main f09ca2f. It is not an ENGINE 2.0 client or a development menu entry. Engine/library packages exclude it; game builds use only that frozen snapshot and are not part of active ENGINE release CI. The previous root `stance-rush/` is retained temporarily during dependency/test migration and must be removed once the isolated launch and remaining legacy tests are migrated. No game changes are authorized.
