# Vehicle library

Canonical registry: `catalog.js`; `migration-map.json` records the applied storage migration. All 21 native models live in `models/<stable-name>/`, each with `vehicle.json`, `artwork.json` and five original WebP body views under `sprites/`. Runtime IDs remain stable, independent of storage name. Twelve personal models support mission/garage; nine traffic models are available to native traffic, including police and scaled trucks. Production approval remains separate from runtime capability.

`physics/` contains game physics profiles; `standards/` contains machine-readable VLS and type specifications. Individual geometry, wheel, plate, light and physics calibration is preserved. `trfc/trfc-staging.json` retains staging metadata for four earlier traffic models, not a second model store; the catalog is authoritative for the complete roster. Legacy resources remain in `../assets/sprites/vehicles/` pending consumer review. Old raw resource URLs are not guaranteed.

See [Vehicle Standard](../docs/VEHICLE-STANDARD.md), [T1](../docs/VEHICLE-T1-STANDARD.md), [TRFC](../docs/VEHICLE-TRFC-STANDARD.md) and [CURRENT](../../current.md). Historical type directories were retired after parity and CI verification; do not recreate them.
