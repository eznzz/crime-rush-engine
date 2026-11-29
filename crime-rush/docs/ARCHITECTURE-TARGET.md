# CRIME RUSH ENGINE — approved architecture target

The target separates ENGINE (reusable core, clock, state, assets, renderer, vehicle/scene/mission runtimes, physics, world, gameplay, audio, input, storage and UI), LIBRARY (canonical assets, registry, Vehicle Lab Standard, presets), Sandbox/Labs and reference missions (clients), and STANCE RUSH (game composition).

Dependencies: applications -> ENGINE and LIBRARY; ENGINE must never depend on STANCE RUSH. LIBRARY provides data, not game state. Legacy and Vehicle Lab are transport families with shared engine-facing contracts. Vehicle Lab types T1/T2/T3 are independent geometry profiles; only T1 is enabled. Keep Alpha Physics stable and experimental physics opt-in. Per-instance state, resource lifecycle, fixed simulation step and migration of global scripts are target requirements, not completed features.

Migration gates: all three CI groups on the same SHA; five legacy pairs and reference/beta missions preserved; published WebP bytes unchanged; no unexpected 404s; portable releases verified; owner approval before merge. See ROADMAP.md for ordered stages.

## Migration 1 — unified static vehicle rendering

`CrimeRushVehicleRuntime.open(library, id)` resolves Legacy personal vehicles, Legacy traffic sprites and Vehicle Lab models. Instances expose `definition`, `load(view)`, `preload()`, `frame(view, options)`, `capture(view, options)`, `draw(ctx, view, x, y, width, options)` and `dispose()`. The shared `measure(capture, height)` and `drawCaptured(ctx, capture, x, y, height, options)` preserve the bottom-centred Legacy sprite geometry and the T1 profile anchor/height. Static captures are detached from the reusable procedural canvas. Scene Lab uses the common API for all vehicle actors; characters and backgrounds remain separate. The existing drive, traffic simulation, mission logic and physical profiles are not migrated by this step. Traffic entries remain outside the personal roster.

## Active sandboxes — Vehicle Lab only

The default Sandbox garage opens the shared Scene Lab garage composition; Drive opens Driving Lab. Scene Lab presets and vehicle selector use Vehicle Lab models only and store working scenes in a separate local storage namespace. Legacy scenes remain intact at explicit `?compat=legacy` URLs. Driving Lab and Road Lab default to a Vehicle Lab player, Experimental Physics, and no Legacy traffic; the bridge rejects Legacy selection and traffic in this mode. Legacy/Alpha comparison and Legacy traffic tests run via explicit compatibility URLs. The drive bootstrap still loads historical donor assets and shared legacy initialization internally; eliminating those dependencies and migrating the Mission Lab are separate follow-up tasks. Game and legacy mission entrypoints remain unchanged.
