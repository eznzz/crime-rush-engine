# Vehicle library

Canonical registry: `catalog.js`; `migration-map.json` records the applied storage migration. All 21 native models live in `models/<stable-name>/`, each with `vehicle.json`, `artwork.json` and five original WebP body views under `sprites/`. Runtime IDs remain stable, independent of storage name. Twelve personal models support mission/garage; nine traffic models are available to native traffic, including police and scaled trucks. Production approval remains separate from runtime capability.

`physics/` contains game physics profiles; `standards/` contains machine-readable VLS and type specifications. Individual geometry, wheel, plate, light and physics calibration is preserved. `trfc/trfc-staging.json` retains staging metadata for four earlier traffic models, not a second model store; the catalog is authoritative for the complete roster. Legacy resources remain in `../assets/sprites/vehicles/` pending consumer review. Old raw resource URLs are not guaranteed.

See [Vehicle Standard](../docs/VEHICLE-STANDARD.md), [T1](../docs/VEHICLE-T1-STANDARD.md), [TRFC](../docs/VEHICLE-TRFC-STANDARD.md) and [CURRENT](../../current.md). Historical type directories were retired after parity and CI verification; do not recreate them.

## Owner identity migration (in progress)

Native ownership now lives in `catalog.js` (`owner`, `ownerIds`, `vehiclesForOwner`); police has two owners and remains traffic-only for mission selection. Former `oldie-2` resolves to the current character `juls` in owner lookup. Existing technical IDs and physics profiles are unchanged. The four requested new aliases resolve to existing model IDs. The pending directory/name mapping is recorded in `migration-map.json`; published directories and titles are not yet moved. Full path audit and fresh CI required before retiring old paths.
