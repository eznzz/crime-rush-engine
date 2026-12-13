# STANCE CRIME — Object Sprite Standard v1.0

## Active Roadside contract — 13.12.2026

Native Roadside HD v3 uses modular projected geometry and independent art, not a whole-building billboard. Independent parking markings, continuous world-space fences, raised planting islands and frontage terraces consume shared layout. Historical sprite standards below still apply to relevant raster assets. See [Roadside design](ROADSIDE-SERVICE-SYSTEM-2.md).

---

## Earlier standard and historical record

The active Roadside contract supersedes inconsistent historical implementation statements below.

# STANCE CRIME — Object Sprite Standard v1.0

Approved baseline: Sprite Lab v22 — HD 16-bit Sprite Update.

## Visual quality

The actual v22 vehicle and character assets are the approved reference for future objects. Use detailed, crisp 16-bit-inspired pixel art, controlled highlights, clear silhouettes and consistent pixel scale. Preserve the identity, proportions, colors, pose and distinguishing details of each object. No baked ground shadows or opaque background. Export PNG source and lossless WebP runtime files; do not use smooth resampling for in-game display.

## Vehicles

For existing precomposed Legacy vehicle objects, preserve the catalogued artwork and nominal views in `assets/sprites/vehicles/`; follow the Legacy section of [VEHICLE-STANDARD.md](VEHICLE-STANDARD.md). For procedural Vehicle Lab vehicles, follow the common standard and [VEHICLE-T1-STANDARD.md](VEHICLE-T1-STANDARD.md), not the Legacy angle set.

## Characters

Reference: `characters/schoolboy/`. Five mandatory views: `man-front` (front), `man` (front three-quarter), `man-side` (side), `man-three-quarter-back` (rear three-quarter), `man-back` (rear). Keep body proportions, clothing, face, tattoos and accessories consistent across views. Use a common ground anchor and compatible scale.

## Repository compatibility

Keep existing naming and folder structure. Preserve legacy vehicle assets for compatibility; they are not the approved v22 visual references. Rebuild `sprites/catalog.js` using `python3 tools/build_catalog.py` when filenames change. v22 does not change the scene renderer or Promenade v1.0 Final.
