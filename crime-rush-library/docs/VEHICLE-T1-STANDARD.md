# Vehicle Lab Standard — T1 v1

The active T1 type profile of [Vehicle Lab Standard v1](VEHICLE-STANDARD.md). The authoritative numeric values are in [t1.json](../vehicles/standards/t1.json); individual calibration is in each model's `vehicle.json`. The five-view contract applies to generation, runtime and model calibration.

## Canonical model resources

- [Классика 1 / Master White](../vehicles/t1/t1-master-white/) — canonical artwork reference.
- [Яичница](../vehicles/t1/t1-yaichnitsa/) — independent model with its own approved working geometry and alpha policy; no forced recolor geometry.

Each permanent model directory contains `vehicle.json`, `artwork.json`, and exactly five lossless WebP bodies in `sprites/`. Update the existing model; retain revisions in Git and external review archives.

## Canvas and views

600×256 RGBA, anchor (300,240), top-left origin, right/bottom exclusive bounds. Reference render height 199 px. Rear yaw targets 0/3°, front 0/3°, side 90° (nose left). The angles are targets, not certified physical camera measurements. Three signed road positions; mirror the whole assembly, not individual wheels. No shear or anisotropic scaling.

The generation ZIP contains exactly these five root files:
- `body-side-90.webp`
- `body-front-00.webp`
- `body-front-turn-01.webp`
- `body-rear-00.webp`
- `body-rear-turn-01.webp`

## Artwork and calibration

Keep original body geometry, thin natural contours, restrained highlights, arch openings and transparent edges. No wheels, exhaust, baked shadows, smoke, glow or external background in body sprites. Derivative recolors must match the current canonical decoded alpha exactly, including partial alpha; no thresholding or re-registration. Independently approved models use independent calibration and integrity metadata. Preserve original master bytes, including its side-view WebP chunks. Preserve seams, lamp positions, front chrome/cool-gray headlamp lenses, separate amber repeaters and red rear lenses. Do not claim that artwork integrity certifies actual physical yaw.

Wheel projection, independent axle tuning, suspension travel/ground limits, contact projection, lighting/emission and road-beam parameters are defined by the machine-readable T1 profile and model passports. Runtime-generated effects are separate from artwork. Use the current Vehicle Lab calibration and validators; never copy a different model's offsets blindly. The active renderer and normal mission must pass the release regression and manual acceptance; this document does not assert Stable status.

### Wheel-arch backing and visibility

The shared T1 compositor now derives a dark inner-wheel-arch backing from each original body alpha silhouette and neutral wheel calibration, before rendering wheels and body. It follows body displacement/roll, is cached per view and invalidated on passport changes; no source WebP is modified. Rear-turn-01 on both T1 models requires a front-axle wheel. Yaichnitsa's provisional hub coordinates were extrapolated from adjacent frames; raster review is required before acceptance. Visual verification must cover all five views, both mirrors, lowered/raised bodies and moving wheels, across Scene Lab, Vehicle Lab, garage and mission.

All scenes consume the shared wheel module and T1 compositor; scene code must never paint its own wheel-arch backing. Layer order: body-anchored inner arch, wheels, body, lighting. The native garage uses the same captured composite and canonical VLS model ID; character selection does not select a legacy vehicle or donor.

## Individual vehicle passport

`maxSpeedKmh`: 80–155 km/h (default 140); `personalPlate`: null or six uppercase Latin letters/digits, personal vehicle only; `engineTone`: `classic`, `bass`, `deep-bass` (default classic). NPC plates remain generated. Motor layers follow RPM and load; all engine layers use half the previous master gain. Existing body geometry, lighting, suspension and wheel calibration are preserved.
