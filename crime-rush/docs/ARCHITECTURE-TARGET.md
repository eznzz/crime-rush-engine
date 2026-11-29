# CRIME RUSH ENGINE — approved architecture target

The target separates ENGINE (reusable core, clock, state, assets, renderer, vehicle/scene/mission runtimes, physics, world, gameplay, audio, input, storage and UI), LIBRARY (canonical assets, registry, Vehicle Lab Standard, presets), Sandbox/Labs and reference missions (clients), and STANCE RUSH (game composition).

Dependencies: applications -> ENGINE and LIBRARY; ENGINE must never depend on STANCE RUSH. LIBRARY provides data, not game state. Legacy and Vehicle Lab are transport families with shared engine-facing contracts. Vehicle Lab types T1/T2/T3 are independent geometry profiles; only T1 is enabled. Keep Alpha Physics stable and experimental physics opt-in. Per-instance state, resource lifecycle, fixed simulation step and migration of global scripts are target requirements, not completed features.

Migration gates: all three CI groups on the same SHA; five legacy pairs and reference/beta missions preserved; published WebP bytes unchanged; no unexpected 404s; portable releases verified; owner approval before merge. See ROADMAP.md for ordered stages.

## Migration 1 — unified static vehicle rendering

`CrimeRushVehicleRuntime.open(library, id)` resolves Legacy personal vehicles, Legacy traffic sprites and Vehicle Lab models. Instances expose `definition`, `load(view)`, `preload()`, `frame(view, options)`, `capture(view, options)`, `draw(ctx, view, x, y, width, options)` and `dispose()`. The shared `measure(capture, height)` and `drawCaptured(ctx, capture, x, y, height, options)` preserve the bottom-centred Legacy sprite geometry and the T1 profile anchor/height. Static captures are detached from the reusable procedural canvas. Scene Lab uses the common API for all vehicle actors; characters and backgrounds remain separate. The existing drive, traffic simulation, mission logic and physical profiles are not migrated by this step. Traffic entries remain outside the personal roster.

## Active sandboxes — Vehicle Lab only

The default Sandbox garage opens the shared Scene Lab garage composition; Drive opens Driving Lab. Scene Lab presets and vehicle selector use Vehicle Lab models only and store working scenes in a separate local storage namespace. Legacy scenes remain intact at explicit `?compat=legacy` URLs. Driving Lab and Road Lab default to a Vehicle Lab player, Experimental Physics, and no Legacy traffic; the bridge rejects Legacy selection and traffic in this mode. Legacy/Alpha comparison and Legacy traffic tests run via explicit compatibility URLs. The drive bootstrap still loads historical donor assets and shared legacy initialization internally; eliminating those dependencies and migrating mission internals are separate follow-up tasks. Mission Lab lists only the Vehicle Lab integration mission by default; Legacy reference/beta missions remain available via explicit compatibility URLs. The current Vehicle Lab mission still has donor and traffic dependencies and is not yet a pure VLS mission. Game and legacy mission entrypoints remain unchanged.

## Donor-free road preview

In explicit `vehicleLab=1&roadLab=1&drivingLab=1` mode, the drive adapter skips Legacy personal and traffic sprite setup and rare-traffic decoding. It loads world assets and the selected VLS body set only, requires the selected model's own physics passport and does not fall back to a Legacy frame. The established road projection reference 204 is preserved as a calibration value, not obtained from a donor. Diagnostics report the asset mode and any Legacy vehicle keys loaded into the drive image store. Legacy game and mission adapters still use the historical bootstrap; their migration is separate.

## Engine 2.0 foundation

The scoped Asset Manager (`engine/assets/manager.js`) deduplicates concurrent loads within one document, validates pinned Git blob hashes and decoded dimensions, returns independent JSON and byte copies, tracks references and bounds idle entries. Decoded images are shared read-only by convention. Scene Lab and Vehicle Runtime use it, including T1 published asset loading. It is not yet wired into all world/audio/editor byte loading or shared across iframe realms. Scene renderer and vehicle runtime support disposal.

Engine Core (`engine/core/engine.js`) provides independent lifecycle, a 60 Hz fixed-step clock, bounded catch-up, manual stepping, and injectable scheduling. Scene Lab is the first consumer; its existing visual animation uses the original timestamp to preserve appearance. Road/game simulation still runs its existing loop until physics and state migration is tested. Engine 2.0 is a target version, not a stable release. Existing classic scripts remain browser-compatible; migration to ES Modules will be incremental.

## Driving state and road clock migration

`engine/vehicles/driving-state.js` owns steering, longitudinal, pose and camera state per driving session. The existing driving bridge uses this state object and its reset operation. Active donor-free Driving/Road Lab starts `road-preview-runtime.js`, scheduling road movement and steering through the Engine Core fixed 60 Hz clock; visual effects remain on the existing renderer with a bounded visual delta. The compatibility and mission loops remain unchanged. The active preview world clock and distance now belong to `engine/world/road-state.js`, with the old renderer receiving synchronized scalar values and restart explicitly resetting the instance. Canvas, input, projection and other systems are still document-local bindings behind this adapter; multiple complete road engines in one document are not yet supported.

## Input / projection / surface extraction

Input State (`engine/input/input-state.js`) owns keyboard and multi-pointer actions; the active VLS preview samples a command and clears it on focus, visibility, settings, mode and lifecycle changes. Legacy keyboard compatibility remains behind the DOM adapter. Projection State (`engine/world/projection-state.js`) owns bounded geometry and projection caches for an explicit frame and retains the current mathematical formulas. Canvas Surface (`engine/renderer/surface.js`) owns the context and image store used by drawing primitives. The existing road renderer and world functions consume these through transitional bindings; the complete renderer and simulation are not yet independently instantiable. No visual assets, physics values or road dimensions were changed.

## Unified Engine Instance — composition boundary

`CrimeRushEngine.create({canvas, library, adapter, clock})` owns initialization, a fixed-step clock, start/pause/resume/stop, snapshots and disposal. Clock-only callers remain supported via the original options or `createClock`. Adapter factories own their subsystem resources; the scene adapter creates a renderer per canvas and releases it on disposal. Scene Lab uses the public instance, and browser acceptance constructs two independent scene instances on separate canvases in one document. Active Driving/Road Lab now also uses the public lifecycle via its transitional road adapter, including snapshot and disposal. Its rendering, controls and environment are still document-local bindings, so independent full road engines are not yet supported. No release version or asset format change is implied.
