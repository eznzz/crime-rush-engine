# ENGINE 2.0 — Lighting runtime and world integration

Status: experimental on reconstruction/t1-library-paths. This is a current technical contract, not visual acceptance. See root ROADMAP for chronological CI history.

## Ownership and order

Vehicle data: LIBRARY T1 vehicle.json Lighting Passport V1 in immutable original 600×256 coordinates. The profile in vehicles/standards/t1.json mirrors vehicles/catalog.js. No generated masks in JSON. rearRed inherits historical views.brakes. New amber masks own color-selected pixels within calibrated regions; historical rearRGBA remains byte-identical and is used with opt-in off. Low/high share a visible lens but have independent buffers. FrontPosition/reverse remain uncalibrated.

Engine: vehicles/lighting-runtime.js owns commands and blink phase, lighting-masks.js builds sparse masks, t1-r13/drive-preview.js caches cropped RGBA textures and anchors. World: world/road-light-projection.js samples the current road projection, clips to carriageway, draws before upright depth queue. No per-frame image reads or mask generation. Legacy atmospheric pool remains on the opt-out path.

## Atmosphere contract

One CrimeRushAtmosphere snapshot is read by the renderer. AUTO opt-in consumes headlightStrength in [0,1] or falls back to headlights boolean; only low beam is selected. Position and low lens alpha fade with strength; braking retains full alpha; turn phase is independent. Manual low/high ignore AUTO strength. Legacy state retains boolean semantics.

Road contrast = 1 - ambient * ambientContrast; rain transmission = 1 - precipitation * rainLoss; per-depth transmission = 1 - CrimeRushFog.opacity(distanceFromLamp, fog). Wet reflection is a narrower art-directed ribbon scaled by wet, not a physically accurate reflection or per-puddle simulation. Fog/precipitation reduce light contribution; no volumetric scattering. Existing wetness, time and weather controllers remain authoritative. All coefficients provisional.

## Test stand and gates

Driving Lab: choose a native T1, enable independent road lighting, choose OFF/POSITION/LOW/HIGH/AUTO and time/weather. Smooth checkbox enables 5-second transitions. Default mode off; selection resets experiment. Vehicle Lab has separate lens opt-in. No game rollout.

CI: model/catalog, mobile/desktop browser, mask parity + every calibrated region nonempty, emission locality + premultiplied brightness, mirror/brake/flash, road geometry and atmospheric raster comparisons. Artifacts lighting-mask-review, lighting-emission-review, road-light-projection-review contain original/actual renders and reports. A green CI is necessary but not visual approval. Remaining: owner review for all calibrated sections, unresolved position/reverse, world-object illumination design, dedicated lighting performance measurements, full release verification and explicit approval before Stable/main.
