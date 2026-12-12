# Vehicle library

Current resources only. See [Vehicle Standard](../docs/VEHICLE-STANDARD.md) and [T1 v1](../docs/VEHICLE-T1-STANDARD.md) for all developer requirements.

- `catalog.js`: canonical registry.
- `physics/`: game-physics profiles.
- `standards/`: machine-readable VLS and T1 specifications.
- `t1/t1-master-white/` and `t1/t1-yaichnitsa/`: model passports, artwork integrity metadata and five original body WebP files per model.

Legacy resources remain in `../assets/sprites/vehicles/`. Historical versions are recoverable from Git history; they are not active resource folders. T2–T5 are independent calibration drafts. `trfc/` contains traffic-only source bodies; see [TRFC staging contract](../docs/VEHICLE-TRFC-STANDARD.md). These resources are not yet active traffic.

The five expansion candidates (`t1-niva`, `t3-shestroyka`, `t5-muniversal`, `t6-zazik`, `trfc-bychok`) are registered in Vehicle Lab only. Their original bytes are preserved under canonical `sprites/` paths. Individual wheel, plate, light, dimension and physics acceptance is required before gameplay activation. T6 is a draft type, not a production standard.
