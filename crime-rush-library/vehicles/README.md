# Procedural vehicles catalog

Source: `crime-rush-library/vehicles/catalog.js` (shared LIBRARY, separate from legacy sprite roster).

The production catalog currently contains one approved T1 vehicle, `t1-master-white`. A definition declares id, title, body standard, calibration revision, passport path, body directory, canonical canvas/anchor, reference height, and temporary legacy physics donor. All nine WebP body paths are derived by the registry. Source PNG and runtime WebP assets must remain registered in LIBRARY manifest.

For a new **T1-compatible** vehicle:
1. Prepare nine native wheel-less 600×256 bodies, canonical anchor (300,240), same approved body geometry/standard; calibrate the individual passport, using R11 offsets as seeds only. No painted exhaust pipe or baked wheels.
2. Register body assets and passport in the resource manifest; add one definition to catalog.js with unique id and matching passport id/standard/revision.
3. Verify in Scene Lab via the sprite selector, and run the resource/identity/rendering regressions. Distinct model/view caches are isolated.
4. Garage and Driving Lab previews still select the default id; Vehicle Lab calibrates the default body only. The current six-minute mission is explicitly T1 Master White. Additional mission selection, per-model brake zones, independent physics, body-dependent auto-centering/clearance and other body standards are subsequent work. A different body must not inherit T1's geometry blindly.

Do not add untested variants to the live roster. Current catalog only accepts T1-SG-1.6, 600×256 and referenceHeight 224. The approved R11 passport and source artwork remain unchanged. Physics donor yaichnitsa is temporary, not a native physics model.
