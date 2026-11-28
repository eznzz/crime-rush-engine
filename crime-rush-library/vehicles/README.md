# Procedural vehicles / Vehicle Lab 2.0

Open [Vehicle Lab](../../crime-rush/vehicle-lab/index.html) and its Documentation tab. The published registry is catalog.js; the per-type R11 reference is t1/reference.json. Every new model uses vehicles/<type>/<type>-<name>/, its own <id>.json passport and sprites/<id>-<view>.webp. The original T1 White is copied byte-identically into t1/t1-master-white/ with its original PNG and WebP assets; legacy paths are retained for compatibility.

## Workflow

1. Prepare nine wheel-less T1 body lossless WebP sprites (PNG source accepted) (600x256, ground anchor 300/240). ZIP them and use the Add vehicle tab.
2. Set ID, display name, owner from the character roster and temporary physics donor. Every new passport starts from the published T1 White R11 configuration, then has independent geometry, tuning and assets.
3. Verify all views in Configurations. Save versions, restore archived snapshots, replace body ZIPs or import a matching JSON passport as required. IndexedDB stores local records and does not change published files.
4. Export the saved LIBRARY package. In a repository checkout run `python3 tools/install-native-vehicle.py <id>-library.zip --dry-run`, then run without --dry-run. For an existing published model use --replace. The script validates the package and updates the catalog and resource manifest. Review changes and CI before publishing.

Only T1-SG-1.6 is enabled. T2/T3 are reserved until independently calibrated. A different body must not blindly inherit T1 geometry. White is immutable in the new workspace. The prior editor and local archive remain available at legacy.html; old local drafts are not silently migrated.

Published variants become selectable in Scene Lab. Garage/Driving Lab previews still use T1 White; the native six-minute test mission uses t1-yaichnitsa. Owner is persisted metadata, not yet a gameplay pairing; per-car brake zones, physical model, body-dependent auto-centering and clearance still require development. Runtime sprites are always WebP Lossless. Vehicle Lab preserves imported bytes (prefers WebP); the installer converts PNG sources losslessly and verifies every alpha pixel against the corresponding T1 White R11 frame. Install the Python Pillow dependency (`python3 -m pip install 'Pillow>=11.1,<13'`) before installing a package. Existing legacy PNG assets are retained.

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

### Art-v2: pixel registration and acceptance

The canonical source is each individual original frame (not a montage). The per-view bounding boxes, original WebP byte sizes and row-major alpha SHA-256 values are recorded in `t1/reference.json`, artworkPolicy.pixelAlignment. Bounding-box right/bottom are exclusive. Use alpha > 0, including antialiased edges. File sizes are informative only.

For each new reskin, identify its actual perspective, transfer the artwork with panel-local masks, preserve the original light/shadow and thin edge rendering, and copy the original alpha exactly (zero differing pixels). Never fit an entire generated view by stretching or cropping, never replace a missing rear view with a profile, never thicken or threshold the outline/arch mask. If a view is missing, create its styling on the corresponding original T1 frame.

Compare both the alpha and the visible RGB contours; check the inner edges of arches, seams, fenders, trunk, lamps and chrome at 100% and at 2x/4x nearest-neighbor against light and dark backgrounds. No heavy black edge bands, white paint leaks, halos, or paint crossing panel seams. The alpha comparison proves geometry only, not aesthetic quality. Export each approved frame independently as lossless WebP and compare decoded visible RGB with the source PNG. Assemble the complete set with the real R11 runtime and mirrored views. Do not include previews or metadata in the generation ZIP.

Yaichnitsa R4 is the first approved reskin. Its geometry is unchanged, with W01 steel wheels, owner schoolboy and legacy yaichnitsa physics donor. The six-minute mission explicitly selects its passport for garage, departure and drive. Model ID, rather than display label, is used by the export snapshot.
