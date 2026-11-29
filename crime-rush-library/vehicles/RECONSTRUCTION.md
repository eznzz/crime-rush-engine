# Vehicle Registry v3 — migration contract

Phase 1 adds the unified discovery API in vehicles/catalog.js. The existing CrimeRushNativeVehicles R11 API, definitionFor, views, installer markers and IndexedDB records stay intact. New callers use CrimeRushVehicleRegistry (Node: catalog.unified). The unified API merges the existing personal legacy roster and published R11/R13 definitions, preserving owner, physical donor, generation and view paths. Traffic is separate. A capability gate denotes implemented paths, not a promise of finished calibration. R13 is available in Driving Lab only; full Vehicle Lab, Scene Lab, garage and mission are still gated. Current physics is deliberately the existing shared baseline, not an individual car simulation. Alpha masks and original binaries are unchanged.

## Migration order
1. Unified catalog, discovery, selection and angle-control regression.
2. Per-instance vehicle runtime and shared Scene Lab / garage renderer.
3. Vehicle Lab generation-specific import, edit and local archive adapter.
4. Physics profile and selected-model test identity.
5. Native test mission selection and departure / road continuity.
6. Acceptance gates: old character pairs and missions unchanged; both new models accessible; exact asset hashes; all model/browser tests green.

Do not promote experimental R13/R5 to production or copy R11 calibration coordinates without visual acceptance.
