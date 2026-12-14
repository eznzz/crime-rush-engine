# Vehicle Standard v1

The current native transport contract is `vehicle-standard`, version 1. There are exactly two types: `vehicles` (12 personal models) and `traffic` (9 traffic models). Capability flags remain authoritative; police is traffic-only for mission selection and no calibration draft is promoted to production.

## Identity and resources

Canonical ID = model folder = physics profile key. Every model has a published vehicle.json, artwork.json and five original WebP body views under vehicles/models/<id>/sprites/. The shared projection, geometry, wheel, suspension and lighting contract is defined in [vehicle-standard.json](../vehicles/standards/vehicle-standard.json). Individual model geometry, masks, plates, sound, physics, scales and beacon settings remain independent.

## Compatibility

Historical T1–T6 and TRFC IDs, type profiles and older standard envelopes are retained only for compatibility. The migration map defines the canonical aliases. Legacy precomposed sprite cars retain their original resources and have separate registry identities. Existing local workspace records are migrated transactionally; conflicting records are retained rather than overwritten. New exports use schemaVersion, standard, standardVersion, type, id, sourceId and config.

ENGINE owns runtime; LIBRARY owns resources and standards; LAB and missions consume them. Both standalone STANCE RUSH projects are retired; preserve active CRIME RUSH resources. Preserve original WebP bytes and alpha. Calibration, physical-device acceptance and release approval remain separate from this migration.

Automated checkpoint `3aea40f859b33e3b6b807cf84b3187b4c11e1fcb`: [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49168488481), [Catalog PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49168488484), [Browser & Release PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49168488476). Both standalone STANCE RUSH projects retired (640 files); their last complete tree is retained in Git at `71eb4e6a38f7ddbe864e843647c8b986d01a8e71`. Only ENGINE, LIBRARY, Sandbox and Test Mission are supported; LAB tools remain development utilities. 21 canonical models (12 vehicles / 9 traffic), `vehicle-standard` v1, no active typeVersion, historical import aliases retained. Manual visual review, physical devices, full 360-second owner playthrough, exact MAIN/Pages checks and release approval remain open. No VERSION change, merge or Stable publication. New commits require fresh CI.

Runtime consumers use only CrimeRushVehicleRenderer, CrimeRushVehicleWorkspace and CrimeRushVehicleZip. Historical model identifiers and passport import envelopes are separate data compatibility contracts.
