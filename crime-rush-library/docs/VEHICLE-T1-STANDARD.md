# Vehicle Lab Standard — T1 v1

The active T1 type profile of [Vehicle Lab Standard v1](VEHICLE-STANDARD.md). The authoritative numeric values are in [t1.json](../vehicles/standards/t1.json); individual calibration is in each model's `vehicle.json`. The five-view contract applies to generation, runtime and model calibration.

## Canonical model resources

- [Классика 1 / Master White](../vehicles/models/master-white/) — canonical artwork reference.
- [Яичница](../vehicles/models/yaichnitsa/) — independent model with its own approved working geometry and alpha policy; no forced recolor geometry.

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

## Production workflow — the only active T1 generation manifest

The currently exposed Vehicle Lab registration is for derivative variants of Master White, with exact decoded alpha equality across all five files. It does **not** accept arbitrary independent silhouettes. Yaichnitsa is a separately integrated model with pinned original bytes; its artwork must not be overwritten. For a genuinely independent model, agree its geometry and integration first; perform individual wheel, arch, lighting and physics calibration. Never claim the generator alone has validated yaw or alpha.

1. Select the five original Master White reference files from the canonical folder above. Specify model name, unique lowercase ID, color and trim; do not alter reference geometry for local variants.
2. Generate exactly the five views listed above using the prompt below. Export individual static lossless WebP (one VP8L frame); do not substitute a different view by renaming it.
3. Pack only the five named files at ZIP root, maximum 32 MiB. No PNG, folders, preview, JSON or duplicate files in the generation ZIP. Preserve approved source bytes; never re-encode the published master.
4. In Vehicle Lab, register a local variant, check all five views and both mirrors, tune visible wheel contacts, arches, optics, suspension and passport. Export a body-only ZIP or a separate review ZIP (five bodies plus calibration.json). Local storage/export does not publish to GitHub. No supported automatic LIBRARY installer is assumed.
5. For publication use reviewed repository changes: model folder, vehicle.json, artwork.json, original sprite files, catalog/manifest registration and physics profile as applicable. Validate exact filenames, decoded size/alpha, artwork hashes, all five passport/lighting entries, original master integrity, runtime registration, full CI and manual review. Preserve existing models and frozen STANCE RUSH.

## Copy-ready generation prompt

```text
Create one consistent T1 vehicle body set for CRIME RUSH ENGINE 2.0 / Vehicle Lab Standard T1 v1.
Subject: [model, year, color and approved trim]. For a new local variant use the five supplied original Master White images as the mandatory geometric and alpha reference; change paint and permitted surface detail only. Do not invent a new silhouette. An independent silhouette requires separate approval, calibration and integration outside the current local registration workflow.
Output exactly five separate static lossless WebP images, each 600 × 256 RGBA, transparent exterior, common registration anchor (300,240), reference render height 199 px, orthographic target. Preserve scale, proportions, panel seams, wheel openings, transparent and partially transparent pixels and the position of lenses. For a recolor preserve decoded alpha at every pixel exactly; do not resize, crop, threshold, re-register or shift the reference.
body-side-90.webp — exact side profile, nose left.
body-front-00.webp — straight front.
body-front-turn-01.webp — front, subtle target yaw 3°.
body-rear-00.webp — straight rear.
body-rear-turn-01.webp — rear, subtle target yaw 3°; follow the supplied reference orientation.
Use restrained pixel-art detail, thin natural contours, natural highlights and restrained chrome. Side front headlamp is a narrow convex vertical silver/cool-gray lens, no red; separate amber indicators. Rear lens red, thin chrome surround, no glow. Do not add wheels, tires, license plate text, exhaust pipe, smoke, baked shadows, illuminated beams, external scenery, captions, watermarks or contact sheets. The runtime generates wheels, plate, light masks, shadows and effects separately. No additional angles or mirrored duplicates. Package the five files in the root of one ZIP, without folders, previews or JSON. Validate lossless encoding, canvas, alpha and consistency after generation; the prompt alone does not certify geometric yaw or pixel equality.
```

## Expected output and acceptance

A ZIP whose file list exactly equals `generationArchive.files` in [t1.json](../vehicles/standards/t1.json). The body images alone contain no runtime effects. Use the actual [Master White originals](../vehicles/models/master-white/sprites/) and [Yaichnitsa originals](../vehicles/models/yaichnitsa/sprites/) as visual references, not generated substitutes. The published model has its own `vehicle.json` and `artwork.json`; the generation ZIP does not contain these files. Existing local review records are not production releases. Validate with `tools/verify-t1-r13.py`, catalog, unit and browser/release CI; owner visual approval remains mandatory.
