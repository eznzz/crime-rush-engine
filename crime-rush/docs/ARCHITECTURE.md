# CRIME RUSH / STANCE CRIME architecture

## Active contract — 13.12.2026

Native Drive uses Roadside HD v3 by default; generation is owned by ENGINE `engine/roadside/sites.js`, shared geometry by LIBRARY `roadside/service-model.js`, cached layout and render integration by `engine/world/environment.js`, service UI and transactions by `engine/gameplay/roadside-live.js`. Native mission and Roadside LAB share release layout/calibration, physics collision and service context. Road canisters and repair kits are no longer loaded, generated or collected by active Drive; medkits remain. Inert historical files and non-native compatibility previews remain pending complete reference audit. Frozen STANCE RUSH unchanged.

---

## Historical record — superseded where inconsistent

The material below is retained for traceability. It is not an active Roadside instruction, current release status or authority to restore old pickup mechanics.

# CRIME RUSH / STANCE CRIME architecture

> Historical migration notes; the approved architecture is now [ARCHITECTURE-TARGET.md](ARCHITECTURE-TARGET.md). The historical names and roster sizes below are not current requirements.

Protected canonical source: crime-rush/engine/. Engine changes require a dedicated PR, regression tests and an explicit release. The sandbox is adjacent, not part of the engine runtime. The engine sandbox only exposes garage and drive; reference roster: governor/pobeditel, schoolboy/yaichnitsa, tosha/sputnik, alex/vasilek. Only four reference pairs and two traffic models are included. Game-specific scenes remain outside the engine.

Game-specific settings, adapters and scenes belong in stance-crime/. Shared sprite sources remain in sprites/. Existing scene-preview HTML entrypoints remain compatible and reference the canonical engine; old supporting resources remain for legacy pages. No stable release tag until browser regression tests pass. Next: instance API, runtime config overrides, scene engine, plugins, debugger, version pinning and enforcement. This layout migration is not a claim that those features already exist.

## Autonomous reference assets (alpha.4)
The engine sandbox no longer depends on the shared sprite library or root fonts. Local catalog and registry are under assets/sprites/. Four reference pairs use new identifiers; game catalog remains separate. See SPRITE-STANDARD.md.

## Alpha.27 — dual condition
Damage table and power coefficients in engine/config/damage.config.js. Driver hearts and vehicle gears each max five, half-step. Atomic event application, failure on either zero. Overheat damage every ten continuous seconds at 105 C. Independent repair kit roll 2%, heals 1.5 vehicle points; medkits unchanged. Engine/oil warnings tied to vehicle condition; battery remains decorative. Preview repair resets both states. Existing obstacle damage toggle gates both conditions. UI/layout unchanged except functional gear fills. Browser playtest pending.

Alpha.28: FAILRUN and Sandbox share crime-rush/modules/drive/index.html, selecting only the game adapter via mode=game. Legacy drive URLs redirect with query parameters. Garage is the game menu; corner scene settings choose garage or original animated promenade renderer, retaining selected pair. Technical controls are hidden in game mode; sandbox remains a developer resource. Existing difficulty and records retained. Browser end-to-end testing pending.
