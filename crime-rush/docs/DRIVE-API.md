# Drive API

## Active contract — 13.12.2026

Native Drive uses Roadside HD v3 by default; generation is owned by ENGINE `engine/roadside/sites.js`, shared geometry by LIBRARY `roadside/service-model.js`, cached layout and render integration by `engine/world/environment.js`, service UI and transactions by `engine/gameplay/roadside-live.js`. Native mission and Roadside LAB share release layout/calibration, physics collision and service context. Road canisters and repair kits are no longer loaded, generated or collected by active Drive; medkits remain. Inert historical files and non-native compatibility previews remain pending complete reference audit. Frozen STANCE RUSH unchanged.

Internal APIs: CrimeRushRoadsideSites.sites/serviceSites/allSites/accessAt/reservedAt; CrimeRushEnvironment.roadsideLayoutAt/roadsideCollision/roadsideRelease; CrimeRushRoadsideLive.update/reset/limit/blocksInput/snapshot. Internal classic-script APIs, not a new stable external integration contract.

---

## Historical record — superseded where inconsistent

The material below is retained for traceability. It is not an active Roadside instruction, current release status or authority to restore old pickup mechanics.

# Drive API

The optional same-origin integration receives `CrimeRushDrive` after the engine scripts load. `initialize(car)` loads assets, `start({car, music, health, weather, speed, controls})` resets and starts a run, `play()` starts the render loop once, `snapshot()` reports immutable run state, `pause(value)` and `clearInput()` manage controls. `CrimeRushDriveIntegration` provides `onFinish`, `loadingReady`, `blocksInput` callbacks. No game-specific import in engine.
