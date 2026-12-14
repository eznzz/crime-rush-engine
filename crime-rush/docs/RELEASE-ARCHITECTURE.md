# 2.16 — Release Architecture & Cleanup

Status: RC. Baseline MAIN `310c4106f363d7503d5140594b2f611fe3b2f417` (5E.28 merged). Owner approved the cleanup direction; publication and Stable remain separate gates.


## RC acceptance opened — 14.12.2026

Exact verified runtime: `6c76a2d46da7a28b3aad1474a03325a9676bd8f2`. [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49176971739), [Catalog PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49176971760), [Browser & Release PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49176971809) (all 10 jobs successful). ENGINE 895 entries, LIBRARY 684 entries: CRC, source SHA256, manifest, isolation and extracted smoke PASS. Audit: 713 library files, 562 visuals, 619 manifest entries; no missing/unlisted visuals, missing original bytes, protected-path changes, retired runtime aliases or retired project paths. [Verified archives](https://github.com/eznzz/crime-rush-engine/actions/runs/49176971809/artifacts/16702966063); [extracted ENGINE requests](https://github.com/eznzz/crime-rush-engine/actions/runs/49176971809/artifacts/16702940891).

Architecture cleanup E.14–E.19 is automated-PASS at this runtime checkpoint. Feature development frozen for acceptance; fix only confirmed defects. The current documentation/UI checklist update does not certify a new SHA until CI reruns. Manual owner acceptance, physical devices, uninterrupted 360-second mission, exact MAIN/Pages checks and release approval remain open. No merge, version change or Stable publication.

## Historical E.16–E.19 — consolidated cleanup candidate

Prior exact green checkpoint: `6ec6d36195ba681030cf85420392b4db369974eb` ([Unit](https://github.com/eznzz/crime-rush-engine/actions/runs/49170276824), [Catalog](https://github.com/eznzz/crime-rush-engine/actions/runs/49170276873), [Browser & Release](https://github.com/eznzz/crime-rush-engine/actions/runs/49170276944)). This candidate retires the three obsolete browser globals CrimeRushT1R13Drive, CrimeRushR13Workspace and T1Zip; canonical exports and historical data-import aliases remain. Active JS/HTML architecture tests and resource audit reject reintroduction. Vehicle documentation and visible LAB terminology use Vehicle Standard. The prior audit reported 713 library files, 562 visuals, 618 manifest entries, zero missing manifest/canonical resources, zero archive errors and zero cleanup candidates. The one unlisted garage visual is now registered in the manifest. The identical HD v1/v2 fuel-support assets remain because distinct compatibility pack paths are still supported; 256 dynamic-review and 15 manual-review visuals are not proven unused. No visual or source archive bytes are deleted or altered. Physical-device, visual and owner mission acceptance remain open. Fresh full CI is required; no merge or version change.

## Active checkpoint — identity migration and project retirement

Automated checkpoint `3aea40f859b33e3b6b807cf84b3187b4c11e1fcb`: [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49168488481), [Catalog PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49168488484), [Browser & Release PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49168488476). Both standalone STANCE RUSH projects retired (640 files); their last complete tree is retained in Git at `71eb4e6a38f7ddbe864e843647c8b986d01a8e71`. Only ENGINE, LIBRARY, Sandbox and Test Mission are supported; LAB tools remain development utilities. 21 canonical models (12 vehicles / 9 traffic), `vehicle-standard` v1, no active typeVersion, historical import aliases retained. Manual visual review, physical devices, full 360-second owner playthrough, exact MAIN/Pages checks and release approval remain open. No VERSION change, merge or Stable publication. New commits require fresh CI.

## Canonical runtime consumers

Drive adapter, road preview runtime, Driving LAB and Roadside LAB use CrimeRushVehicleRenderer directly. Historical global aliases remain at their defining modules for existing compatibility consumers and regression tests; no new runtime fallback is permitted. No geometry, physics, artwork, storage or mission changes. Fresh CI required.

## Historical checkpoint — E.14 / F

E.13C `f3f29c9c`: full [Unit](https://github.com/eznzz/crime-rush-engine/actions/runs/49156790860), [Catalog / Schema 10](https://github.com/eznzz/crime-rush-engine/actions/runs/49156790931) and [Browser / Release](https://github.com/eznzz/crime-rush-engine/actions/runs/49156790852) PASS. 179 transition resource files and 14 disconnected program files retired. All 21 native models and 32 active Roadside textures use canonical storage. Five R11/R12 implementations removed; historical HTML redirects, catalog metadata and frozen copies remain. Schema 10 protects against reintroduction and exact dependency regressions.

E.14 internal Runtime, Vehicle Workspace, Vehicle Editor and Driving LAB now consume canonical Renderer/Workspace/VehicleZip exports. Public aliases remain identical at their owners; existing IDs, IndexedDB and import formats remain unchanged. No production approval is inferred from test capabilities. HD v1/v2, remaining pickups and shared/frozen resources require independent consumer proof. New candidate requires full CI; local/physical acceptance and exact MAIN/Pages remain open. Earlier checkpoints below are historical.

## G/H — remaining resource disposition and archive evidence

At `7250c0de`, [Schema 10](https://github.com/eznzz/crime-rush-engine/actions/runs/49158599023) passed: 712 library files, 562 visuals, 617 manifest entries; 318 shared-protected, 54 runtime references, 187 dynamic-review, two tool/test references and one waterfront asset. Zero active-copy candidates, missing manifest/canonical assets, archive or retirement errors. Frozen hashes match baseline. The single duplicate-byte group is HD v1/v2 fuel-support-hd.webp; identical bytes alone do not prove interchangeable URLs. The unlisted failrun-garage-720p.webp remains pending consumer proof. Retain HD v1/v2 and residual pickup art for compatibility; no new resource deletion is approved. Source archives remain independent of runtime packaging.

[Browser/Release](https://github.com/eznzz/crime-rush-engine/actions/runs/49158598929) at the same SHA: PASS; ENGINE 894 and LIBRARY 683 entries pass CRC, source SHA256, manifest and isolation; 32 original source ZIPs preserved byte-for-byte; both extracted standalone smoke checks PASS. Unit failed at the Scene Model fixture using the historical global; the candidate updates that fixture to the canonical API without changing assertions. Full exact-candidate CI is required; see [Final Acceptance](FINAL-ACCEPTANCE.md).

## A — Resource inventory

Baseline tree: 708 library files, 562 visual files, 98,140,045 bytes of library content (Git tree size), 21 native vehicle passports, 32 ZIP source archives. Roadside historical packs: HD v1 10 files / 2,644,182 bytes; HD v2 18 / 2,089,204; HD v3 104 / 13,426,723. The prior manifest check found 616 resource paths, zero missing and one unlisted visual (failrun-garage-720p.webp). These are inventory counts, not proven unused assets. Exact duplicate example: HD v1/v2 fuel-support-hd.webp.

Run `python3 tools/audit-resources.py --check --output /tmp/resource-audit.json`. This read-only audit records hashes, manifest membership, literal references, weak filename evidence, shared consumers, waterfront protection and dynamic-path review. It does not execute JavaScript or certify unused resources. CI will run the audit integrity check alongside existing catalog validation. Review computed paths, all active and compatibility LABs, actual browser requests and packaging before deleting any file. In particular old fuel-canister/repair-kit, source ZIPs and HD v1/v2 are candidates for investigation, not approved deletion.

## B–H — staged migration

B: prove each removal against active engine, compatibility and shared consumers; retain waterfront and original artwork needed by tools. C: migrate 21 model directories into vehicles/models/<stable-name>/, one shared T1 rendering/geometry contract; preserve per-model passport and role flags, calibration, physics and original hashes; alias old IDs without collisions with legacy IDs. D: stable unversioned paths/labels, versions only in metadata and release tags; preserve old links via compatibility mapping as needed. E: retire historical packs/modules only after replacement and dependency proof. F: reconcile current.md, README, ROADMAP and standards with actual runtime. G: build and test standalone engine/library archives; frozen game uses its frozen source tree. H: full CI, real mobile, six-minute mission, owner visual acceptance, exact MAIN and Pages verification; release tagging/publication only after gates.

Frozen paths stance-rush/ and final-games/stance-rush/ must not be modified. Runtime changes are staged behind regression gates; original binary artwork bytes remain protected. Existing CI coverage must not be reduced. No automatic deletion or Stable version bump.

### D — first presentation cleanup

Roadside navigation and LAB heading use Roadside Experience; version/type labels removed from the Roadside introduction and Scene Lab subtitle. Internal compatibility identifiers and URLs are unchanged. This is a presentation-only migration, not completion of D or A–F. Existing tests updated only if they assert changed display strings. CI pending.

## A.2 / parallel migration and test contract

Repository-wide static inventory now includes final-games, SVG, shell and TypeScript consumers; schema 2 reports potential dynamic loading sites by source and line. These are review leads, not resolved runtime edges. CI compares the two frozen trees against baseline MAIN and publishes resource-audit.json. Browser request coverage, source archive internals, shared asset baseline hashes and resolver-level dependency proof remain open.

Run A–H as coordinated workstreams, with destructive operations gated by dependency proof. C/D define canonical stable IDs and paths before B/E retire superseded consumers. Keep compatibility fixtures for old IDs, URLs, persisted settings and public exports; use catalog-derived cases for current models and assert independent behavioral invariants (roles, calibration, original asset hashes, collisions, service transactions). Do not replace assertions with implementation-derived expectations that can pass when behavior regresses. Test private variable renames through public behavior, not source-text spelling. Existing coverage remains mandatory; no weakening of functional gates.

First test corrections: touch-guard cache token is no longer fixed; resource manifest entries must be unique, confined to LIBRARY and regular files; sandbox navigation checks route identity and accessible labels rather than display wording. CI for the updated HEAD is required. No runtime, asset deletion, T1 directory migration, standalone packaging or final acceptance is claimed by this checkpoint.

## C.1–C.3 — Native catalog preparation

Explicit compatibilityAliases preserve the two historical native IDs and avoid inherited object keys. Native storage directories are explicit metadata for all 21 models, independent of type; existing physical paths and model IDs are unchanged. Catalog-driven architecture tests enumerate native and calibration models, resolve passport/artwork/body resources against the shared manifest, and guard roster size, mission/traffic capabilities and historical aliases. New HEAD CI is required; no physical migration or deletion yet.

## D.1 — Roadside asset pack contract

Core renderer exports active and compatibility pack IDs and a shared active-pack predicate. Native environment consumes that contract; active face and pump-number textures use one path builder. Existing physical pack directories and historical IDs remain unchanged. Architecture tests resolve face mappings for both shop sizes against registered files. No geometry, physics, artwork or legacy pack deletion is intended. The manifest's historical candidate status and remaining direct consumers must be reconciled before moving assets. CI for this checkpoint is required.

## D.3–D.5 — Shared sprite identity

LIBRARY exposes CrimeRushSpriteIdentity for canonical and historical IDs using the existing live sprite registry. Garage persisted selections and ENGINE sprite labels consume the shared resolver. Catalog tests preserve 15 characters, their three pose roles, manifest registration and historical aliases. Unknown IDs do not become inherited object properties. This checkpoint does not change character artwork, pose calibration, cache tokens, native mission selection semantics or frozen consumers. Full CI is required on the exact new HEAD.

## A/D.6–D.7 — Resource loader behavior

ENGINE SpriteLibrary retains its existing public API, per-store in-flight deduplication and fallback URLs. Invalid catalog entries and zero-width decoded images are rejected; successful images are published as own properties. Dedicated behavioral tests exercise concurrent requests, fallback, retry, cached reuse and invalid keys in Catalog CI. This is loader hardening, not yet a shared loader migration for Roadside and native vehicle consumers. No asset paths or frozen files changed. Exact HEAD CI is required.

## C.4–C.6 — Physical migration prerequisites

Resource audit compares baseline and HEAD visual Git blob IDs across the entire LIBRARY, permitting byte-identical relocation while rejecting loss of original visual bytes and changes to protected paths. This is a conservative migration gate; later intentional removals require separately reviewed policy changes and dependency evidence. It does not certify dynamic or frozen consumers of relocated assets. The collision-free vehicles/migration-map.json covers 21 native models with stable destination directory names and retains current runtime IDs. Architecture tests check map coverage and registry consistency. Status remains planned-not-applied: no binary paths have moved. Physical migration requires full tree access, consumer updates, manifest updates, and exact HEAD CI.

## C.8–C.10 — Canonical vehicle storage activation

All 21 native models now resolve through vehicles/models/<stable-name>/. Original historical paths remain as compatibility copies during consumer verification; this is not cleanup completion. Each new directory contains its original five artwork blobs and artwork manifest, with passport path references updated only. Runtime IDs, type metadata, physics and capability policy are unchanged. The migration map records active-copy per model; removal requires verified consumer and packaging coverage. Exact HEAD CI and physical visual acceptance remain required.

## D.9 — Canonical Roadside textures

The active renderer resolves 32 original WebP resources from roadside/assets/, with a stable roadside/manifest.json and SHA256 checks. Historical candidateFileFor and HD packs remain available for compatibility. Source PNG, ZIP and reference assets remain in the historical pack. No geometry, transactions, physics, or visual calibration changes. Cleanup requires consumer proof and exact HEAD CI.

## G.1 — Release archive integrity and mixed-cache compatibility

ENGINE and LIBRARY archive CI verifies exact source membership, duplicate-free safe ZIP paths, CRC, source SHA256 parity and resource manifest closure. Frozen game builder is unchanged. This check is not yet a browser launch of an extracted ZIP. Roadside environment tolerates the historical renderer API during mixed-cache loading; active asset pack and geometry remain unchanged. Baseline HEAD 7a60fd3b passed Unit, Catalog and full Browser/Release CI; the new HEAD requires fresh verification. Vehicle cleanup stands at 19/21 models; remaining historical paths are retained pending consumer proof.

## E/G — Complete canonical storage retirement and extracted ENGINE verification

The 21 native models and 32 active Roadside WebP resources use canonical directories. Historical copies are removed after byte comparison (vehicle passports differ by storage paths only, as reported by the prior audit). The historical Roadside manifest retains provenance and points at canonical textures; candidateFileFor remains a callable compatibility alias, not a guarantee of historical raw URLs. Updated Drive cache tokens select the new renderer. Frozen snapshots remain untouched. CI now checks retired paths, canonical manifest closure and Roadside SHA256, and launches the full ENGINE smoke suite from an isolated extracted release ZIP. The previous HEAD 06826364 passed full CI. This checkpoint requires fresh CI and owner visual/physical acceptance; no Stable release or publication.

## F.1 — Verified implementation and documentation alignment

ENGINE 2.0 RC (not Stable). Draft [PR #319](https://github.com/eznzz/crime-rush-engine/pull/319), base MAIN `310c4106f363d7503d5140594b2f611fe3b2f417`. Verified implementation `4a8ec826`: [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49126789112), [Catalog/Audit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49126789114), [Browser/Release PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49126789125), including extracted ENGINE smoke. New commits require fresh CI. VERSION unchanged: ENGINE alpha.32, LIBRARY alpha.29. No Stable tag or publication; owner acceptance, real mobile, full 360-second manual missions and exact MAIN/Pages checks remain.

All 21 native models (12 personal, 9 traffic) resolve through `crime-rush-library/vehicles/models/<stable-name>/`; 32 active Roadside WebP textures resolve through `crime-rush-library/roadside/assets/`. Migration map is applied; 179 transition files removed (8,258,084 bytes). Historical IDs remain compatible; old raw asset URLs are not guaranteed. Original visual bytes and both frozen trees passed baseline verification. Legacy modules, HD v1/v2, source archives, and pickup art remain until their consumers are proven replaceable.

Current inventory at the verified implementation: 710 LIBRARY files, 98,153,602 bytes, 562 visuals, 617 manifest entries, 32 source ZIPs. Schema 4 reports no missing canonical resources, retired paths, missing original visual bytes or frozen changes. This is not permission to delete remaining historical packages. Active README/current/ROADMAP contracts supersede retained historical notes. Physical and visual acceptance remain open.

## A/E/C — Observed dependencies, source archive inspection, shared standard gates

Schema 5 inventories source ZIP members without extraction, records SHA256 and exact matches against library visual bytes, and gates unsafe/corrupt archives. Extracted ENGINE smoke publishes observed same-origin resource requests, HTTP status and request failures; this is positive evidence only, not exhaustive reachability. Seven type profiles are checked against the shared native canvas, view envelope and T1 numeric projection/lighting contracts. Historical LAB redirects and shared workspace imports are checked. R11 calibration, side-wheel, renderer and ZIP helpers remain active in Vehicle Lab; do not delete the directory. All 32 source ZIPs and remaining legacy assets are retained until evidence supports retirement. Previous HEAD 5069b0dd passed full CI; new HEAD requires fresh verification.

## E.3 / A.6 — Native LAB bootstrap and explicit dependency edges

Native Vehicle Lab no longer loads the R11 calibration and compositor scripts; Scene Lab and compatibility consumers retain them. Shared archive helper exposes CrimeRushVehicleZip with T1Zip retained as the exact same compatibility API. Its existing physical path remains until all import consumers and frozen dependencies are resolved. Dependency audit schema 6 adds resolved literal HTML and CommonJS import edges and a separate legacy subset; dynamic and nonliteral edges remain review leads. No source ZIP or legacy artwork deletion is authorized by this report. HEAD 4d276bc8 passed full CI; fresh CI is required.

## E.4 — Canonical shared vehicle helper entry points

Wheel raster and vehicle ZIP helpers now have neutral entry points under engine/vehicles/side-wheels.js and engine/vehicles/vehicle-zip.js. Drive, Scene Lab, Vehicle Lab and the CommonJS wheel runtime use these paths. Historical implementations remain byte-identical compatibility copies for old script URLs and unresolved consumers; architecture CI checks equality to prevent drift. This is activation of canonical consumers, not physical retirement of the two historical copies. No wheel algorithm or archive format changes. Prior HEAD cf26ff1b passed full CI, including Schema 6 with no archive errors. Fresh CI required.

## E.5/G.3 — Source archive separation and neutral Garage bootstrap

ENGINE and LIBRARY runtime ZIPs exclude the 32 nested source ZIPs; the separate SOURCES package retains their exact bytes and LICENSE. The release verifier checks membership and SHA256 for all three packages, and extracted ENGINE browser smoke remains mandatory. Repository source ZIPs, registered PNGs and frozen game packaging are unchanged. Garage now uses engine/vehicles/garage-preview.js and the neutral wheel helper; the historical entry remains compatible. Prior HEAD 67971598 passed full CI. Fresh CI is required; archive separation does not prove all optional source materials are unused.

## E.6 — Canonical Vehicle Renderer activation

Drive, Scene Lab, Vehicle Lab and the dynamic Garage loader now use engine/vehicles/renderer.js. The renderer exposes CrimeRushVehicleRenderer and the identical historical browser alias CrimeRushT1R13Drive. Runtime and native workspace prefer the neutral API with mixed-cache fallback. The original R13 script remains a compatibility copy; CI enforces source equality after relative CommonJS import normalization. No numerical calibration, physics, artwork, view or passport changes. Historical CommonJS consumers remain supported. Prior HEAD 81ebb40d passed full CI, including split ENGINE/LIBRARY/SOURCES verification. Fresh CI is required; physical retirement of historical copies is not yet authorized.

## E.6 regression correction

Catalog CI caught an incorrect relative CommonJS catalog import in the canonical renderer: the normalization expression also matched nested parent paths. Restrict normalization to sibling JS dependencies and retain the correct three-level LIBRARY path. Release smoke independently timed out on rural shoulder contact despite passing browser shards; use trusted keyboard input in the focused drive frame, verify input state, and log physical/contact diagnostics on failure. Contact assertion and 20-second deadline remain unchanged. Exact cause of the shoulder timeout is not established yet; fresh full CI required.

## E.7 — Canonical renderer consumers and regression coverage

Verified HEAD 2eb41763 passed Unit, Catalog and full Browser/Release, including rural shoulder smoke and extracted ENGINE. Five behavioral unit suites now import the canonical renderer, while architecture retains explicit historical compatibility coverage. Vehicle Lab editor, Driving Lab editor, Roadside Lab, lighting input and loop prefer the neutral global with historical fallback; browser smoke asserts alias identity on actual Drive and Mission pages. No calibration or physical changes. Historical copies remain until remaining consumers are resolved. Fresh CI required.

## E.8 — Compatibility module retirement evidence

HEAD d8f545b9 passed all mandatory CI, including canonical renderer behavior tests. Historical Garage now dynamically loads the canonical Renderer, removing its remaining R13 file dependency. Schema 7 reports resolved consumers and literal review leads for four compatibility copies (wheel, ZIP, Garage and Renderer), separating resolved targets from ambiguous frozen references. No physical deletion until these results and dynamic consumers have been reviewed. Raw historical URLs remain supported in this checkpoint. Fresh full CI required.

## E.9 — Physical retirement of four duplicate implementations

HEAD 2bc05c28 passed full CI. Schema 7 identified active Mission imports of historical wheels and renderer, plus test imports in vehicle-lab-r13-browser and simple-traffic and historical Garage test fixtures. These consumers now use canonical paths. Removed four active ENGINE copies: R11 side-wheels, ZIP, Garage Preview and R13 drive-preview. Frozen final-games snapshot contains its own copies and remains unchanged. Browser global aliases remain, but old raw active ENGINE script URLs are retired; stale cached HTML must reload. R11 calibration, render and other adapters remain pending independent audit. Schema 8 gates resolved references to retired modules and active runtime literals. Full fresh CI required before acceptance.

## E.10/G.4 — Standalone LIBRARY and LAB platform alignment

LIBRARY catalogue now loads its mobile selection guard and CSS locally; architecture tests require byte equality with ENGINE versions until shared ownership is consolidated. The standalone release launcher marks the catalogue as standalone and hides the ENGINE-only Vehicle Lab link. A mandatory extracted LIBRARY browser test verifies root launch, manifest count, resource filtering, decoded sample image, JSON navigation target, and zero ENGINE requests/HTTP errors. Roadside Lab opts into the shared mobile platform and touch guard without changing controls or generation logic. Schema 9 inventories remaining R11/R12 adapters and inactive editor-script candidates; none removed without consumer review. HEAD 062c8560 Unit/Catalog passed; browser completion was pending when this package began. Fresh full CI required; real device and owner visual acceptance still outstanding.

## E.10 regression correction — mission shoulder smoke

HEAD 5e456a0c passed Unit, Catalog, LAB, Mobile, World, Performance, both native mission shards and Release including extracted LIBRARY (683 entries), ENGINE (904 entries) and 32 source ZIPs. Core smoke failed with seed 799076150: steering=1, gas=false, speed=0, lane=.272, contact=null. Prepare the real rural soil segment with sufficient right-side wheel clearance, reset condition and longitudinal state at 66 km/h before unpausing, focus the frame, hold trusted throttle and steering together, verify both are received and released. Preserve real wheel contact assertion and 20-second timeout. The exact contribution of generated obstacles or coasting to the stop was not isolated; no gameplay code changes. Fresh CI required.

## E.11 — Retire disconnected Vehicle Lab editors

HEAD 1022e9e6 passed all mandatory CI, including extracted ENGINE and LIBRARY. Schema 9 found zero resolved imports for the five old Vehicle Lab scripts; same-basename hits belong to active Driving Lab, shared manager or R13 workspace files. The three historical Vehicle Lab HTML routes redirect to the current editor and their browser tests pass. Removed five inactive scripts (40,988 bytes); identical Git blobs remain in the untouched frozen snapshot. Preserve the historical HTML redirects and old IndexedDB data; no automatic migration or deletion of local records. Schema 10 rejects reintroduced retired scripts, resolved imports and active qualified references. Active R11 calibration, renderer and adapter remain pending migration; no claim of complete R11/R12 retirement. Fresh full CI required.

## E.12 — Neutral LAB entry points and intermediate documentation

Vehicle Lab loads vehicle-workspace.js and vehicle-editor.js, Driving Lab loads vehicle-editor.js. Workspace exposes CrimeRushVehicleWorkspace and the historical alias. Existing database names, DOM IDs, tab identifiers, formats and model IDs are deliberately unchanged. Browser instrumentation targets the canonical workspace. CURRENT and ROADMAP record verified versus pending CI and retain historical sections. Remaining R11/R12 adapters require separate consumer migration. Fresh full CI required.

## E.13A — Machine-readable traffic and T6 profile alignment

TRFC profile lists all nine active native traffic models instead of four historical entries. Bus and truck retain scale 2, others scale 1, police beacon metadata unchanged. T6 declares calibration availability and preliminary test registration; production approval remains false. Registry tests compare exact traffic roster, scale, beacon role and production gates, and T6 capabilities. No renderer, physics, passport or artwork changes. HEAD 512694c6 Unit/Catalog passed; browser was pending when this package began. Remaining R11/R12 adapter retirement requires independent migration. Fresh full CI required.

## E.13B — Disconnect historical compositor from active entry points

Verified d61e04b1 full CI PASS. Mission and Scene Lab no longer load R11 calibration, render or adapter scripts. Both already use Vehicle Runtime for native rendering. Road renderer and Driving Lab now consume the canonical Vehicle Renderer directly, removing the inactive R11 preview fallback. Departure phase regression uses all 12 published mission passports and both axles at unchanged mm scale. Added architecture assertions on active entry points. Historical module files remain until fresh full CI and residual dependency review; no physical adapter deletion in this commit. No gameplay physics or asset changes.
