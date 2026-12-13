# Vehicle Standard v1

The current native transport contract is `vehicle-standard`, version 1. There are exactly two types: `vehicles` (12 personal models) and `traffic` (9 traffic models). Capability flags remain authoritative; police is traffic-only for mission selection and no calibration draft is promoted to production.

## Identity and resources

Canonical ID = model folder = physics profile key. Every model has a published vehicle.json, artwork.json and five original WebP body views under vehicles/models/<id>/sprites/. The shared projection, geometry, wheel, suspension and lighting contract is defined in [vehicle-standard.json](../vehicles/standards/vehicle-standard.json). Individual model geometry, masks, plates, sound, physics, scales and beacon settings remain independent.

## Compatibility

Historical T1–T6 and TRFC IDs, type profiles and older standard envelopes are retained only for compatibility. The migration map defines the canonical aliases. Legacy precomposed sprite cars retain their original resources and have separate registry identities. Existing local workspace records are migrated transactionally; conflicting records are retained rather than overwritten. New exports use schemaVersion, standard, standardVersion, type, id, sourceId and config.

ENGINE owns runtime; LIBRARY owns resources and standards; LAB and missions consume them. Frozen STANCE RUSH must remain unchanged. Preserve original WebP bytes and alpha. Calibration, physical-device acceptance and release approval remain separate from this migration.

Migration candidate: automated regression and release verification pending.
