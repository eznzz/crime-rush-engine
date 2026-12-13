# CRIME RUSH — engine migration 2

## Active contract — 13.12.2026

13.12.2026 — ENGINE 2.0 RC, not Stable. Stacked [PR #309](https://github.com/eznzz/crime-rush-engine/pull/309), base #308 open/unmerged; documentation PR #307 also open. MAIN observed `2505993d022cf2aaf4894ccc857f44511bf7884f`. Runtime checkpoint `4c3b319479bdba03dd0388d7472d2987b791da6b`: [Unit](https://github.com/eznzz/crime-rush-engine/actions/runs/49070065844), [Catalog](https://github.com/eznzz/crime-rush-engine/actions/runs/49070065788), [Browser & Release](https://github.com/eznzz/crime-rush-engine/actions/runs/49070065789) PASS; targeted road iteration skipped. Documentation commit requires its own CI.

Native Drive uses Roadside HD v3 by default; generation is owned by ENGINE `engine/roadside/sites.js`, shared geometry by LIBRARY `roadside/service-model.js`, cached layout and render integration by `engine/world/environment.js`, service UI and transactions by `engine/gameplay/roadside-live.js`. Native mission and Roadside LAB share release layout/calibration, physics collision and service context. Road canisters and repair kits are no longer loaded, generated or collected by active Drive; medkits remain. Inert historical files and non-native compatibility previews remain pending complete reference audit. Frozen STANCE RUSH unchanged.

Dependency direction: route → site index → shared layout → renderer/physics/context → fuel and vehicle-condition models. LAB injects test selection through native adapter. Full modular migration is not complete.

---

## Historical record — superseded where inconsistent

The material below is retained for traceability. It is not an active Roadside instruction, current release status or authority to restore old pickup mechanics.

# CRIME RUSH — engine migration 2

> Current status: ENGINE 2.0 Release Candidate / Performance Optimization (2026-11-29). The five Legacy pairs remain supported for compatibility; STANCE RUSH is a frozen Legacy game, not an ENGINE 2.0 integration target. Historical migration notes below are not further implementation requirements. [Current ROADMAP](../../ROADMAP.md).

Shared classic JavaScript / Canvas 2D runtime for Scene Preview and STANCE CRIME. Both pages load the same core, world, vehicles, renderer and input scripts; adapters preserve their different menus and startup behavior. No bundler. Existing asset paths and public HTML URLs stay unchanged.

## Frozen Legacy game boundary

STANCE RUSH is FINAL on Legacy by owner decision. ENGINE 2.0 will not be integrated into that game. No changes to the game, its assets, balance, mechanics or Legacy behavior. Only ENGINE 2.0, LIBRARY, tools and reference T1 mission stabilization remain in scope. Historical references below do not authorize game migration. Keep Legacy regression coverage.

## Simplicity-first rules (current V1)

- Prefer the smallest working solution that meets a concrete gameplay need; reuse existing code, assets and data before adding abstractions.
- Keep Vehicle, World, Traffic and Lighting stylized and lightweight. Animation V1 only needs a simple authorable clip format and playback capability, not new animation content or an editor.
- No universal engine rewrite, speculative framework, advanced physics/AI, world streaming, networking or physically realistic lighting as V1 requirements.
- Add complexity only for a demonstrated gameplay requirement or reproducible defect, with a clear benefit and owner approval for scope expansion.
- Preserve pixel-art quality, original assets, Legacy compatibility and existing working mechanics. Measure performance, keep tests meaningful, update documentation/roadmap when scope or behavior changes.

The [root README](../../README.md) and [ROADMAP](../../ROADMAP.md) are the controlling scope. Historical migration descriptions below do not require architectural rewrites beyond the approved minimum.

## Implemented V1 runtime and remaining limits

| Component | Implemented contract / limit |
|---|---|
| Core / Assets | `CrimeRushEngine.create`, scoped asset manager, fixed 60 Hz clock in active lab adapters, disposal; document-local classic bindings remain. |
| Vehicle | `CrimeRushVehicleRuntime.open`, two calibrated native T1 model passports, wheel motion, lightweight laboratory suspension, independent light masks/emission/AUTO. |
| Road / Traffic | Existing road projection/world and route geometry, bounded four-car native traffic and arcade contacts; no new global world or AI. |
| Atmosphere | Existing preset, smooth/automatic/scripted time and weather, independent lab controls. |
| Animation | `CrimeRushAnimation.createClip` for data-defined frames or procedural effect ID; caller owns loading/drawing/clock. |
| Integration | Independent T1 six-minute reference mission; real garage/departure/travel/results tested, compatibility bootstrap/static mission suspension retained. |
| Optimization | Exact bounded grain/sky/wet caches and early verge cull restricted to native path, granular CPU submission timing, explicit fixed-quality captures, raster/queue parity checks. Grain/sky/wet verified; verge removed because benefit was not demonstrated. Native vehicle layout cache and final review await corrected full CI. |

Current fully verified runtime `11a742d`; review `18637b7` unit/catalog/native mission PASS, full browser/release failed due to invalid test fixture (corrected, CI pending). Matched review: 3.6% lower aggregate mean CPU submission, not FPS. See [PERFORMANCE](../docs/PERFORMANCE.md). Do not infer Stable or guaranteed 60 FPS. Pending: candidate review, conditional Vehicle Render work, repeat regression, manual full mission, visual and device acceptance, explicit release approval. 

## Structure
- core: state, loop, loading, assets
- config: speed, world, difficulty
- world: projection, road surface, scenery and crossroads
- vehicles: player, traffic, collision and behavior
- renderer: shadows, renderer, motion and effects
- weather: weather, wind, rain, wet effects
- gameplay: medkits and obstacles
- hud: DOM-only rendering and CSS
- indicators: warning flicker, simulated instruments, timed notifications
- gameplay: independent health, scoring, coolant temperature models
- core/drive-systems.js: active frame orchestration and resets
- config/gameplay.config.js and config/indicators.config.js: balance vs cosmetic settings
- audio, input, storage: support systems

## Migration boundaries
Classic scripts deliberately share the existing global lexical state and must load in the order specified by the pages. This is not a fully independent engine API yet. Legacy root scripts are retained for compatibility with other pages and external links. Do not edit them for the new drive/game pages. Health, scoring and temperature are independent of HUD; cosmetic blinking and simulated instruments have separate models. HUD reads their state. No new damage from temperature has been introduced. This paragraph describes the historical classic loop; the later lab adapters do have opt-in features and fixed-step clock, while the compatibility and mission loops retain their existing scheduling. The 140 km/h physical display limit and 160 km/h dial are distinct and retained. Existing gameplay parameters are not intentionally rebalanced.

## Validation
Run node --check for changed scripts and test both pages on desktop and mobile: load, steering, speed, traffic, collision, medkits, overheating, rain, pause/restart, records and fullscreen. Browser validation required before merge.

## Repository layout
Canonical engine lives in crime-rush/engine. Game-specific pairs and difficulty presets live in stance-crime/config. Shared sprites are resolved relative to sprites/library.js. Engine sandbox restricts the reference roster to four personal cars and four characters; traffic sprites are retained. Legacy HTML entrypoints load the canonical engine. Classic global state remains transitional; a public instance API exists for the migrated adapters, but full world instantiation is not complete or required for V1.

The standalone sandbox now loads its own catalog, registry and sprite library from assets/sprites/; the game can still use its existing asset library. Both identifier families are supported for existing brake-light rendering.

## ENGINE 2.0 lighting (experimental)
See [Lighting runtime and world integration](docs/LIGHTING.md) for the current T1 passport, independent masks, opt-in emission, road projection, atmosphere inputs and release gates. The existing legacy rendering path remains the default.

## Current V1 development scope

Owner-approved 2026-11-29: keep this a simple pixel-art Canvas game. The minimal plan at the top of [ROADMAP](../../ROADMAP.md) takes precedence over historical broad engine targets. Reuse existing Vehicle, World, Atmosphere and rendering mechanisms; implement only bounded simple traffic and an authorable basic animation clip foundation. Do not require a universal engine rewrite, advanced physics/AI, full animation editor, or multiple independently composed worlds for V1. Preserve compatibility, asset integrity, tests and release approval. This change documents scope only; it does not modify runtime.

## Release candidate evidence

The native T1 reference mission is the ENGINE 2.0 integration target, not STANCE RUSH. `1155d90` passed all CI groups including native mission browser smoke and engine-only smoke; see [performance evidence](../docs/PERFORMANCE.md) and [ROADMAP](../../ROADMAP.md). Automated result routing is accelerated, not a full manual six-minute playthrough. Final visual/device acceptance and owner release approval remain outstanding. Do not publish a new STANCE RUSH release or alter its Legacy configuration.

## Final acceptance checklist

[FINAL-ACCEPTANCE.md](../docs/FINAL-ACCEPTANCE.md) records verified and pending CI, preliminary screenshot review and repeatable owner/device playthrough. No Stable status until final same-SHA green checks and explicit release approval.
