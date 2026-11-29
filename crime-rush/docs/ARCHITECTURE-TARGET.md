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

## Vehicle Runtime 2.0 — instance identity and state contract

Each published T1 runtime now owns a Vehicle Instance State (schema 1), with an instance ID distinct from the model ID, standard/type versions and a physics profile ID. The validated serializable kinematics use road-space distance at the player ground plane, logical lane, lateral velocity, yaw, speed in km/h and braking; unloaded static vehicles have no road position. Snapshot import checks identity, schema and monotonic revisions; it is not a network protocol or an authoritative simulation. The active road adapter publishes its existing simulation state at fixed steps; physics ownership and rendering remote vehicles are subsequent work. Published body images are shared; mutable calibration copies and brake masks belong to each prepared renderer. Local unpublished review configurations remain outside the published identity contract. Legacy adapters retain their original rendering API.

The pure `engine/vehicles/motion.js` factory can drive an independent Vehicle Instance State using the existing longitudinal and steering models and the selected physics passport. The regression test drives two cars at different host frame rates on independent fixed-step clocks. This is a reusable simulation foundation, not yet the live road adapter's physics owner. Mutable T1 calibration remains cached per renderer (including returning to a previously selected model); the shared Asset Manager only shares decoded body resources.

## Character and animation architecture (approved target; not implemented)

All shared character and vehicle sprites, source artwork, published frame sequences, calibration passports and reusable animation clip data belong in CRIME RUSH LIBRARY. Engine code owns loading, simulation, playback, rendering and instance state; generated runtime buffers are not published artwork. Sandbox owns tools; game-specific narrative and selection metadata belong in STANCE RUSH. The existing character artwork under `assets/sprites/characters/` and Legacy vehicle paths remain unchanged until a separately verified compatible migration. No duplicate active artwork directories.

Target character packages: `characters/<id>/character.json`, `artwork.json`, `sprites/`, `animations/`, with CLS v1 under `characters/standards/` and a shared catalog. Canvas dimensions and proportions require source audit and approval. Character Runtime owns independent model and instance identity, state and attachment points. Unified Animation Runtime will support procedural, frame-based and keyframe tracks on engine time, preserving the current foot-locked breathing behavior. Character Lab and Animation Lab are clients; Scene Lab composes actors. Character/vehicle interaction will coordinate attachment points, seats, doors and events across separate instances. Complete the current Vehicle Runtime integration before implementing these planned modules.

### Live Vehicle Motion integration

The VLS driving adapter uses Vehicle Motion's split-step binding for longitudinal motion, steering and yaw, sharing the same implementation as independent Vehicle Motion. The split preserves the existing order of road projection, lane bounds and camera updates, including live calibration overrides and external speed changes. A newly selected published vehicle receives a new driving session; the camera configuration is retained. Legacy and mission paths retain their previous direct calls. The live adapter still synchronizes document-local speed and world bindings; this is not yet a fully independent multi-car road simulation.

### Experimental multi-vehicle road composition

Vehicle Fleet owns independently loaded VLS vehicle runtimes with their own motion, wheel phase and instance identity. The active road adapter exposes explicit add/remove/input/snapshot operations; additional cars update at the fixed step and enter the existing depth queue via the common projection. The default fleet is empty, clears on restart and disposes on navigation. The feature is an opt-in API preview: no traffic generation, collision response, AI, front-facing vehicles, route-specific lane constraints or UI yet. Legacy traffic remains disabled in active VLS labs.

### Unified Wheel Runtime

The common wheel module owns axle validation, calibrated projected geometry, rotation and projected tire/rim rendering. T1 projection constants are declared in the library type profile and its JSON contract. Existing side-wheel raster functions remain the shared compatibility backend; no second wheel style catalog. All current T1 views retain their dimensions, contact anchors and prior geometry. At the owner's request, only straight front-00 and rear-00 tread bands use a subtle rounded clip (maximum 2 logical pixels, additionally limited by width and radius); the flat ground contact remains, highlights and moving tread are clipped to the same contour. Other views retain the previous drawing path. Published body bytes are unchanged. Suspension extraction is a subsequent step; T2/T3 remain disabled.

### Unified Suspension Runtime — static stance

The type profile defines the reference body bottom, ground line, offset range, diameter range and maximum lowering. The shared suspension module owns the existing static equations, validation, clearance diagnostics and render bob bounds. The calibrated reference-line clearance is a visual proxy, not a measured physical chassis ground clearance. Both T1 passports, wheel contact points, all body sprites and static displacement remain unchanged. Explicit bob is clipped to the remaining visual clearance. Legacy paths retain their previous behavior. No default dynamic suspension or physical handling changes yet.

The Vehicle Lab has a separate suspension section with calibrated clearance diagnostics and an opt-in, independently owned critically damped visual displacement preview (maximum one logical pixel, 3 Hz parameter). It preserves wheel contact, limits downward movement to remaining reference-line clearance, and never persists animation state or modifies the vehicle passport. This is a visual bench test, not physical spring/damper tuning or automatic road suspension.

### Two-axle suspension bench

The experimental suspension dynamics module uses independent normalized spring/damper responses for the front and rear at a 120 Hz internal step, with adjustable frequency, damping and intensity. Acceleration and braking apply opposing axle demands; the bump scenario applies a delayed pulse to the rear. The lab plots both axle displacements and their difference; only bounded average heave reaches the existing renderer, with no pitch/roll transform, no changes to wheel anchors or original body data. The visual reference clearance clamps compression. These are illustrative loads and timing, not measured physical coefficients, wheelbase or road forces. The bench settings remain ephemeral and the driving runtime is unchanged.

### Independent axle tuning / opt-in live road suspension

The experimental dynamics integrator accepts independent front/rear frequency, damping and optional response strength, with previous flat settings as defaults. Driving Lab exposes opt-in continuous suspension; the active VLS fixed-step road adapter feeds the actual change in simulated speed divided by 3.6 and elapsed seconds (manual mode only). A provisional 3 m/s² normalization saturates visual demand. Static stance, wheel anchors, physics forces, speed and sprites remain unchanged; only bounded mean heave moves body and brake mask. Preview settings are not persisted. Restart resets transient state; vehicle selection recreates the state on the next moving tick. Additional fleet vehicles, real road bumps, pitch/roll drawing and Legacy are not switched to this experimental mode.

### Approved unified atmosphere target

One Atmosphere Runtime nested under World Runtime at the target path `engine/world/atmosphere/` owns per-world state and consumes engine-clock updates. Weather, precipitation, wind, sky/celestial, time, clouds, visibility, lighting and transitions are internal composed components, not separate top-level runtimes. One Atmosphere Lab exposes manual, automatic and scripted controls. LIBRARY owns presets and artwork; the World/Surface runtime owns wetness accumulation, puddles and grip in the target architecture, consuming atmospheric conditions. Preserve existing renderer behavior during migration and avoid duplicate resource paths. No separate Weather Runtime/Lab. Implementation follows Vehicle Runtime.

### Experimental surface coupling

Shared world/surface-state generates the same asphalt wear descriptors used by RoadWear. A bounded swept sample estimates normalized axle excitation from a feature's approximate footprint, using a provisional 52-world-unit axle separation and shared library response coefficients. The player adapter uses this only if the separate surface toggle and experimental suspension are enabled in manual VLS mode. Motorway and non-asphalt samples are unsupported. No physical height field, wheel-track contact, grip changes or body rotation; the visible wear shapes and old static stance are preserved. No new artwork.

## Approved World hierarchy and optional module contract

World composes state, environment, terrain, roads, surface, scenery and Atmosphere. Weather remains internal to Atmosphere. Vehicle owns mandatory static stance and optional Suspension Dynamics. LIBRARY target world/ groups shared world resources; vehicles and characters retain independent packages. Labs are engine clients, not mirrors of directory structure.

Use explicit composition and injected interfaces for optional capabilities. Neutral atmosphere provides stable base lighting and no atmospheric loads or precipitation without erasing unrelated surface state; disabled suspension dynamics restores static stance and wheel anchors; disabled traffic is empty, audio is silent, damage effects are absent, networking is local-only. Essential clock, geometry and required renderer assets are not optional. Disable skips updates, clears transient outputs and releases owned resources/subscriptions; re-enable must not reset unrelated state. Test disabled features separately from absent scripts/assets.

Planned acceptance matrix: minimal world/player, vehicle with neutral atmosphere, world without transport, scene composition, full engine, independent instances and repeated module lifecycle. Verify controls, movement, rendering, deterministic state where applicable, cleanup and no unexpected errors or requests. Relocate paths only after dependency audit, preserving compatibility and original assets. Baseline 925620d passed all three CI groups. These are approved targets, not implemented by this documentation change; no main merge without owner approval.

### Shared shoulder surface geometry

Surface State now owns the same deterministic shoulder extent and band boundaries used by RoadsideSoil (edge, gravel, soil, grass fringe). Library response coefficients are provisional visual demands, not friction or height. Sampling outside asphalt is explicitly gated by the caller's shoulder availability; the road adapter checks the soil layer and junction exclusion. Motorway and off-fringe terrain remain unsupported. Existing steering bounds are intentionally unchanged, so ordinary driving does not yet exercise off-road sampling. Per-wheel contact and controlled shoulder traversal require separate calibration. No published artwork or physics balance changes.

### Four-wheel surface contact preview

Wheel Runtime derives relative axle track from calibrated straight-view wheel centres and wheelbase from side-view hubs. T1 library contactProjection supplies provisional road-space conversion; no physical dimensions are certified. Surface State samples four road-aligned wheel centres over longitudinal and lateral movement, returning separate material/load records and average axle demand. Driving Lab exposes an opt-in four-contact mode, preserving centre-axle sampling by default. Disabling surface/suspension resets the mode. No yaw-dependent footprint, independent spring motion per wheel, traction change, roll drawing or widened steering bounds. The experimental sampler excludes motorway and respects existing shoulder availability. Static rendering and original passports remain unchanged.
