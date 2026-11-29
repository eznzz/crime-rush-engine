# Vehicle Registry v3 — migration contract

Phase 1 adds the unified discovery API in vehicles/catalog.js. The existing CrimeRushNativeVehicles R11 API, definitionFor, views, installer markers and IndexedDB records stay intact. New callers use CrimeRushVehicleRegistry (Node: catalog.unified). The unified API merges the existing personal legacy roster and published R11/R13 definitions, preserving owner, physical donor, generation and view paths. Traffic is separate. A capability gate denotes implemented paths, not a promise of finished calibration. R13 is available in Driving Lab and Scene Lab; garage and mission are still gated. Current physics is deliberately the existing shared baseline, not an individual car simulation. Alpha masks and original binaries are unchanged.

## Migration order
1. Unified catalog, discovery, selection and angle-control regression.
2. Per-instance vehicle runtime and shared Scene Lab / garage renderer.
3. Vehicle Lab generation-specific import, edit and local archive adapter.
4. Physics profile and selected-model test identity.
5. Native test mission selection and departure / road continuity.
6. Acceptance gates: old character pairs and missions unchanged; both new models accessible; exact asset hashes; all model/browser tests green.

Do not promote experimental R13/R5 to production or copy R11 calibration coordinates without visual acceptance.

## Phase 2a — scene compositor

`engine/vehicles/runtime.js` dispatches native rendering by registry generation, with one R13 instance per model. Scene Lab keeps its existing preset schema, native R11 defaults, character rendering and per-frame cache; both R13 models are now selectable with all ten views. Their calibration remains experimental. The same adapter can subsequently serve the garage, Vehicle Lab and mission departure. No old files or saved scene IDs are migrated.

## Phase 3 — Vehicle Lab 3.0

R11 remains on its original editor and IndexedDB v2. A new R13 tab uses the registry, its own versioned IndexedDB, original WebP bytes and the shared instance renderer. Both published R13 models can be calibrated as local copies; published assets are not writable. New R13 variants require exactly ten root lossless WebP files and exact decoded alpha comparison with White R13. Independent R5 is grandfathered only by its published byte hashes; no exception for new imports. Working-copy JSON/ZIP exports are review artifacts, not a deployment installer. Physics, exhaust and automatic publication are not yet migrated.

JSON calibration import is supported for the matching ID/source. The review ZIP is not an automatic library installation package. Browser checks from PR #209: signed-angle Driving Lab passed; Scene Lab selection test timed out. This branch adds explicit state/error assertions after each scene selection; the failure must be resolved before release.

## Phase 4 — Vehicle Physics v1

`vehicles/physics/profiles.js` contains nine separately identified immutable game-physics passports with the previous approved baseline values. No real-world performance or mass assumptions. Registry `physicsProfile` is the vehicle ID; R13 does not load a legacy donor on selection. Legacy assets remain available as an explicit Alpha visual fallback, with separate selected/rendered identity diagnostics. R13 player reference scale remains 204 px input / native 199 px composition, independent of the fallback car's aspect ratio. Experimental advance uses the selected profile cap, condition, fuel bonus and working longitudinal settings; production Alpha is untouched. The calculation test selects all nine profiles, including R11; R11/R4 live road migration, permanent physics tuning and mission integration remain separate tasks.

The last PR #210 browser run stopped at Vehicle Lab documentation mobile overflow (390 px), before the new R13 editor test. This branch addresses responsive layout and adds mobile R13 coverage; it does not mark those tests as passed. Existing Scene Lab selection diagnostics remain active.

## T1 render / calibration repair

Scene Lab shadow uses the required seven Canvas ellipse arguments; all four T1 are tested with shadows enabled. R13 now uses the same wheel barrel, sidewall, rim and motion drawing primitive as R11, adapted to R13 centre coordinates; independent axle phase and non-mutating static previews. Published R11/R4 files and renderer remain unchanged. Measured arch crowns and lamp interiors were rechecked against the exact ten original rasters for each R13 model; wheel position and lamp rectangles adjusted, pending visual acceptance. Driving Lab calibration is a dedicated dock beneath the driving screen, with full 600×256 preview, wheel fields and diagnostics. Experimental Lab allows the whole undivided road, with edge camera panning; divided motorway retains the forward carriageway and median limits. Missions and Alpha rules unchanged. No WebP bytes changed.

R13 live tuning: paired sliders and precise numeric inputs, independent axle rotation preview, direct-view offset, and relative suspension lowering in mm. Zero additional lowering preserves existing artwork fit; conservative common body bottom 219 px limits lowering to the ground line 240. R11's original suspension semantics are unchanged. R13 smoke and editable arch foreground masks remain unsupported, not simulated by the UI.

White R13 user-approved calibration (2026-11-29): the exact submitted passport values are stored in master-white/approved-calibration.json and the active shared experimental-drive.json entry. R5 and R11 settings unchanged. Existing local Vehicle Lab versions are not overwritten. Approval covers calibration, not production/mission readiness.
