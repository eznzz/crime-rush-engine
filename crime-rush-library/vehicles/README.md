# Vehicle library

Canonical registry: catalog.js. The native fleet contains 12 vehicles and 9 traffic models under models/<id>/, with a vehicle.json, artwork.json and five original WebP views per model. The canonical ID is also the physics key. Individual calibration and ownership are catalog-controlled; police remains traffic-only.

The shared machine contract is standards/vehicle-standard.json. Historical type specifications and staging metadata remain compatibility inputs, not active model types. See [Vehicle Standard](../docs/VEHICLE-GENERATION-STANDARD.md) and migration-map.json for the 21 canonical identities and historical aliases.

Original shared sprites and archive bytes must be preserved. Automated checkpoint `3aea40f859b33e3b6b807cf84b3187b4c11e1fcb`: [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49168488481), [Catalog PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49168488484), [Browser & Release PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49168488476). Both standalone STANCE RUSH projects retired (640 files); their last complete tree is retained in Git at `71eb4e6a38f7ddbe864e843647c8b986d01a8e71`. Only ENGINE, LIBRARY, Sandbox and Test Mission are supported; LAB tools remain development utilities. 21 canonical models (12 vehicles / 9 traffic), `vehicle-standard` v1, no active typeVersion, historical import aliases retained. Manual visual review, physical devices, full 360-second owner playthrough, exact MAIN/Pages checks and release approval remain open. No VERSION change, merge or Stable publication. New commits require fresh CI.

### Native-only runtime discovery (L.4 candidate)

The runtime registry no longer discovers precomposed sprite vehicles. The retired R11 registration API and empty published roster are removed; historical passport import aliases remain supported. Scene import maps known historical IDs and four historical view names explicitly; unknown identities and unsupported angles are rejected. The physical sprite inventory is unchanged pending L.5.


## Jules / X-Car — independent calibration candidates

- `juls` (Джулс) is the sole vehicle owned by character `juls`; `classic` remains a selectable test vehicle without an assigned owner. `x-car` (X-Car) belongs to `no-face`.
- Both use their own `vehicle.json`, `artwork.json`, five original owner-uploaded WebP views in `sprites/`, and individual physics keys. All initial calibration values are snapshots of Vasilisa, not runtime references to it. Do not edit Vasilisa to calibrate these models.
- Enabled for Vehicle, Scene, Driving and Physics LABs, Garage and the native test mission; not traffic or production. Exact blob integrity and initial functional behavior are automated checks. The owner calibration for juls is synchronized in vehicle.json, including wheel positions, wheel width and plate bounds. Pixel-level visual acceptance of wheel, light, plate and body fit remains pending.
