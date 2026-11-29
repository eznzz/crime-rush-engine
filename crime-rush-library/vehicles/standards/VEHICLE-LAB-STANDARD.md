# Vehicle Lab Standard (VLS)

Version 1; machine ID `vehicle-lab-standard`. Legacy is a separate compatibility family, not a VLS type. Vehicle Lab is the procedural family. T1 is the first enabled type (v1); T2 and T3 are reserved and have no geometry or runtime until approved. Future types define their own canvas, views, ground anchor and calibration.

The common contract is one canonical model ID, published vehicle passport, artwork integrity metadata, original body resources, isolated runtime instance and a separate working copy. New JSON and review ZIP exports carry schemaVersion, standard, standardVersion, type, typeVersion, id, sourceId and config. The T1-SG-1.8 envelope remains accepted for T1 imports only. Historic R11/R12 data is not silently converted. Published asset paths and original body bytes remain unchanged. See [T1 profile](t1.json) and [T1 requirements](T1-MANIFEST.md).

Engine architecture: ENGINE owns reusable runtime, LIBRARY owns resources and standards, LABS and missions consume ENGINE, STANCE RUSH is a game composition. Legacy rendering remains supported. Do not activate a new type until its geometry, validators, runtime and regression tests exist.
