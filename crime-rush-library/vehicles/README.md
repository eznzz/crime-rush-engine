# Vehicle library

Canonical registry: catalog.js. The native fleet contains 12 vehicles and 9 traffic models under models/<id>/, with a vehicle.json, artwork.json and five original WebP views per model. The canonical ID is also the physics key. Individual calibration and ownership are catalog-controlled; police remains traffic-only.

The shared machine contract is standards/vehicle-standard.json. Historical type specifications and staging metadata remain compatibility inputs, not active model types. See [Vehicle Standard](../docs/VEHICLE-STANDARD.md) and migration-map.json for the 21 canonical identities and historical aliases.

Original sprites, archive bytes and frozen consumers must be preserved. The migration candidate requires full CI and manual acceptance before release.
