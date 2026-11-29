# Vehicle library

Two families: **Legacy** (existing sprite vehicles and five game pairs) and **Vehicle Lab** (procedural vehicles). [Vehicle Lab Standard](standards/VEHICLE-LAB-STANDARD.md) defines the shared contract. T1 is the first enabled type; T2/T3 are reserved, not implemented. Current paths and IDs remain unchanged.

Current T1 vehicles: `t1/t1-master-white` (Классика 1), `t1/t1-yaichnitsa` (Яичница). The ten `body-*.webp` files, `artwork.json` and `vehicle.json` form each current model. `standards/t1.json` specifies the shared geometry. Update the existing model rather than registering a revision. The old nine-view renderer and tests still use their compatibility files; these are not removed in this migration step.
