# Procedural vehicles / Vehicle Lab 2.0

Open [Vehicle Lab](../../crime-rush/vehicle-lab/index.html) and its Documentation tab. The published registry is catalog.js; the per-type R11 reference is t1/reference.json. Every new model uses vehicles/<type>/<type>-<name>/, its own <id>.json passport and sprites/<id>-<view>.webp. The original T1 White is copied byte-identically into t1/t1-master-white/ with its original PNG and WebP assets; legacy paths are retained for compatibility.

## Workflow

1. Prepare nine wheel-less T1 body lossless WebP sprites (PNG source accepted) (600x256, ground anchor 300/240). ZIP them and use the Add vehicle tab.
2. Set ID, display name, owner from the character roster and temporary physics donor. Every new passport starts from the published T1 White R11 configuration, then has independent geometry, tuning and assets.
3. Verify all views in Configurations. Save versions, restore archived snapshots, replace body ZIPs or import a matching JSON passport as required. IndexedDB stores local records and does not change published files.
4. Export the saved LIBRARY package. In a repository checkout run `python3 tools/install-native-vehicle.py <id>-library.zip --dry-run`, then run without --dry-run. For an existing published model use --replace. The script validates the package and updates the catalog and resource manifest. Review changes and CI before publishing.

Only T1-SG-1.6 is enabled. T2/T3 are reserved until independently calibrated. A different body must not blindly inherit T1 geometry. White is immutable in the new workspace. The prior editor and local archive remain available at legacy.html; old local drafts are not silently migrated.

Published variants become selectable in Scene Lab. Mission Lab lets testers choose any published T1 for the native six-minute mission; the same ID is used in garage, departure and drive. Standalone Garage/Driving Lab previews retain the default unless explicitly configured. The selection does not change regular missions or owner pairings. Owner is persisted metadata, not yet a gameplay pairing; per-car brake zones, physical model, body-dependent auto-centering and clearance still require development. Runtime sprites are always WebP Lossless. Vehicle Lab preserves imported bytes (prefers WebP); the installer converts PNG sources losslessly and verifies every alpha pixel against the corresponding T1 White R11 frame. Install the Python Pillow dependency (`python3 -m pip install 'Pillow>=11.1,<13'`) before installing a package. Existing legacy PNG assets are retained.

## Artwork standard (photo-based variants)

Use the nine canonical White R11 frames, not new free-form angles. Preserve exact proportions, silhouettes, wheel arches, anchor, panel seams and original line widths. Use thin natural outlines, restrained natural highlights, subtle gradients, chrome reflections and fine pixel detail; avoid thick black strokes and exaggerated arches. Photographs are references for color, local rust, scratches, primer and decals only. Keep trunk paint strictly within the trunk panel; no stray white paint or halos. No license plates, wheels, exhaust pipes, baked FX or external shadows. Opposite views are mirrored in the engine. Verify each frame against White and assemble with the R11 renderer before release. The machine-readable artworkPolicy is in t1/reference.json.

### Generation archive naming (mandatory)

Every newly generated T1 sprite ZIP contains exactly nine files at its root, no PNG, metadata, previews or duplicates:

```text
body-front-00.webp
body-front-05.webp
body-front-10.webp
body-rear-00.webp
body-rear-05.webp
body-rear-10.webp
body-rear-15.webp
body-rear-20.webp
body-side-90.webp
```
Do not rename a different perspective to fill a missing view. Vehicle Lab adds the vehicle ID prefix at LIBRARY publication; legacy imports remain compatible.

## T1-SG-1.7 / R12 review

The expanded 12-view reference uses ordinal turn names, not nominal yaw numbers. See [R12 reference and generation manifest](t1-sg-1.7/MANIFEST.md) and [R12 calibration review](../../crime-rush/vehicle-lab/t1-r12-review.html). The new reference is artwork-approved but not production-calibrated. The nine-view R11 package remains the only active runtime standard until R12 acceptance; do not import twelve-view ZIPs into the R11 workspace.

## T1-SG-1.8 / R13 OPTICS

The user-approved final artwork reference is documented in [R13 manifest](t1-sg-1.8/MANIFEST.md) and [per-file byte and alpha metadata](t1-sg-1.8/reference.json). The ten-frame generation standard is independent of R11/R12; runtime migration is pending. Upload original R13 sprites into the dedicated directory and run `python3 tools/verify-t1-r13.py` before accepting the asset commit.

## Yaichnitsa R5 original views

[Independent artwork set](t1-sg-1.8/yaichnitsa-r5/README.md), not alpha-compatible with R13; review-only. R4 remains active.
