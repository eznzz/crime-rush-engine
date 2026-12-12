# Vehicle Standard — Vehicle Lab Standard v1 (VLS)

The only current procedural vehicle production standard is Vehicle Lab Standard v1, machine ID `vehicle-lab-standard`. This document is the common human-readable contract; type-specific requirements live in separate documents in this directory.

## Resource families

- **Vehicle Lab:** procedural vehicles, independent runtime instances, one permanent model ID. T1 v1 is the first enabled type; T2/T3 are reserved, not implemented. See [T1 standard](VEHICLE-T1-STANDARD.md).
- **Legacy:** existing precomposed sprite vehicles, traffic and the five STANCE RUSH character pairs. Compatibility only; do not convert these assets to VLS or apply their old nominal angle set to T1. Preserve the approved images, camera, ground anchor, wheel appearance and existing lookup/mirroring behavior. Existing five-frame sets and other catalogued nominal-angle sets remain supported. Resources are in `../assets/sprites/vehicles/`.

## Current Vehicle Lab contract

One canonical model ID, published `vehicle.json`, `artwork.json`, original body resources in `sprites/`, isolated runtime instance and a separate local working copy. Each type defines its own canvas, views, ground anchor and calibration. Preserve published original lossless WebP bytes and alpha; do not store duplicate PNG or revision copies. Geometry, wheel and lighting calibration are per model.

New JSON and review ZIP exports carry schemaVersion, standard, standardVersion, type, typeVersion, id, sourceId and config. Historical T1 import envelopes may be recognized by the compatibility parser; they are not separate production standards. Do not silently convert incompatible old records or delete user-local data.

Machine-readable contract: [vehicle-lab-standard.json](../vehicles/standards/vehicle-lab-standard.json). ENGINE owns reusable runtime, LIBRARY owns resources and standards, LABS and missions consume ENGINE, STANCE RUSH remains a frozen game composition. New types require explicit approval, their own profile, validators, runtime and regression tests. All active editors/previews follow the [Mobile Platform Standard](../../crime-rush/docs/MOBILE-PLATFORM-STANDARD.md).

## Directory policy

All human-readable resource standards are in `docs/`. Machine-readable profiles stay in `vehicles/standards/`; physical parameters in `vehicles/physics/`; current models in `vehicles/<type>/<id>/`. Historical specifications, discarded implementations and revisions belong in Git history, not in the current library or release archives.

## Staged fleet expansion

T1 Niva, T3 Shestroyka, T5 M-universal, T6 Zazik and TRFC Bychok are calibration-only candidates. Each uses its canonical type/id directory, five original WebP frames, a model passport and Git blob artwork pins. T6 has a draft machine profile. Donor wheel/plate values are provisional, not approved geometry. Missing arch and optical masks must be calibrated independently before enabling gameplay or traffic. Lab loading is permitted independently of gameplay capability flags. Do not copy donor mask polygons as certified geometry.
