# CRIME RUSH — engine migration 2

> Historical migration baseline. Current architecture contract: [approved target](../docs/ARCHITECTURE-TARGET.md). Current game is STANCE RUSH; the five Legacy pairs remain supported and Vehicle Lab is the procedural family.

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
Classic scripts deliberately share the existing global lexical state and must load in the order specified by the pages. This is not a fully independent engine API yet. Legacy root scripts are retained for compatibility with other pages and external links. Do not edit them for the new drive/game pages. Health, scoring and temperature are independent of HUD; cosmetic blinking and simulated instruments have separate models. HUD reads their state. No new damage from temperature has been introduced. Feature flags and fixed-step clock are not yet introduced. The 140 km/h physical display limit and 160 km/h dial are distinct and retained. Existing gameplay parameters are not intentionally rebalanced.

## Validation
Run node --check for changed scripts and test both pages on desktop and mobile: load, steering, speed, traffic, collision, medkits, overheating, rain, pause/restart, records and fullscreen. Browser validation required before merge.

## Repository layout
Canonical engine lives in crime-rush/engine. Game-specific pairs and difficulty presets live in stance-crime/config. Shared sprites are resolved relative to sprites/library.js. Engine sandbox restricts the reference roster to four personal cars and four characters; traffic sprites are retained. Legacy HTML entrypoints load the canonical engine. Classic global state remains transitional; public instance API and browser validation are not finished.

The standalone sandbox now loads its own catalog, registry and sprite library from assets/sprites/; the game can still use its existing asset library. Both identifier families are supported for existing brake-light rendering.

## ENGINE 2.0 lighting (experimental)
See [Lighting runtime and world integration](docs/LIGHTING.md) for the current T1 passport, independent masks, opt-in emission, road projection, atmosphere inputs and release gates. The existing legacy rendering path remains the default.

## Current V1 development scope

Owner-approved 2026-11-29: keep this a simple pixel-art Canvas game. The minimal plan at the top of [ROADMAP](../../ROADMAP.md) takes precedence over historical broad engine targets. Reuse existing Vehicle, World, Atmosphere and rendering mechanisms; implement only bounded simple traffic and an authorable basic animation clip foundation. Do not require a universal engine rewrite, advanced physics/AI, full animation editor, or multiple independently composed worlds for V1. Preserve compatibility, asset integrity, tests and release approval. This change documents scope only; it does not modify runtime.

## Release candidate evidence

The native T1 reference mission is the ENGINE 2.0 integration target, not STANCE RUSH. `1155d90` passed all CI groups including native mission browser smoke and engine-only smoke; see [performance evidence](../docs/PERFORMANCE.md) and [ROADMAP](../../ROADMAP.md). Automated result routing is accelerated, not a full manual six-minute playthrough. Final visual/device acceptance and owner release approval remain outstanding. Do not publish a new STANCE RUSH release or alter its Legacy configuration.
