# Roadside Service System 2.0 — 2.13 C

Owner-approved design: one fixed player pump, optional through route without refuelling, common tapered access/exit, no free pump selection. Context service button first in existing preview-tools row only on site. Shop/repair interactions through that menu, not a separate driving destination. Reverse only inside service territory, with low-speed hold control and blocked outside, stop on release/blur/orientation. Provisional limits 20 km/h forward and 8 km/h reverse, subject to acceptance.

Existing geometry: fuel 1120 world units (220 tapers), service 900 (180 tapers), width 4.20/3.20 in road-half units. New independent contract in roadside/service-model.js describes routes, fixed target, reserved equipment and parking footprints, context availability and bounded reverse step. It does not change current live road access, fuel pickup, collision, renderer or mission mechanics. Numbers for target, footprints and speed are candidate parameters, not calibrated art.

Next integration: verify projected full vehicle envelope at entry/exit, render modular transparent HD neutral-day sprites (canopy roof/supports, fixed pump, shop, service building, pylon, fences, flowers, tables), separate emission masks, actual footprint metadata; no baked road, cars, sky or lighting. Use road projection for apron and markings and depth sort independent objects. Align real obstacles and parking to model, no blocking bypass/stop. Enable service territory only for native runtime; adapt signed motion, traffic/world deltas, reverse wheel phase, score/fuel and route boundaries; first context button, stop/hold and mobile safety. Preserve old pickups until replacement explicitly accepted. Real browser and owner visual acceptance in town/rural/village/forest/industrial/motorway and day/night/rain. Frozen legacy unchanged.

Current commit is phase 1 contract, not live gameplay or final artwork.

## Phase 2 — isolated maneuver preview
Historical (removed): `crime-rush/roadside-preview/` used the real apron profile and world speed conversion, with keyboard/touch, fixed destination and bypass demonstrations, first context action and bounded reverse. Geometry debug view only; no artwork acceptance, actual drive adapter, shop inventory or live fuel changes. The test fuel/condition values are local to the preview. Limits and footprints remain provisional. No new permanent LAB is added to the main menu.

## Phase 3 — opt-in projected art candidate
`service-art.js` contains seven transparent raster modules drawn once and cached, with world-space placement metadata. `roadsideV2=1` on a drive URL enables the visual candidate in the existing perspective queue; default art remains untouched. These are deliberately provisional procedural placeholders, not the approved concept converted to HD production art. Existing parking/decor and safe driving bounds still apply, no real reverse or context menu in drive yet; canopy occlusion, footprint projection, emissions and final raster assets need acceptance. No claim of live gameplay completion.

## Phase 4 — HD loader and regression repair
The approved lossless sprite pack must be extracted into `crime-rush-library/roadside/hd-v1/` (15 WebP, source-atlas.png, manifest.json, README.txt). The opt-in perspective renderer now loads seven mapped modules from this folder, retaining a procedural fallback until the files exist and decode. The pump island contains supports and remains a provisional composite; separate pump, emission masks and actual collision footprints still need preparation. The binary files are not included in this commit. Fix VM regression: URLSearchParams/location are optional when environment.js is evaluated in unit tests. No activation of live service gameplay or default artwork.

HD pack now exists in branch: original atlas, 15 WebP and manifest registered in LIBRARY. No raster edits. Live gameplay integration and visual acceptance still pending.

## Phase 5A — opt-in live forward access and context
Native active drive only, query roadsideV2=1 (not Road Lab or integration harness). Safe edge extends to fixed stop plus .30; candidate parking moved to outer slots, old decoration suppressed temporarily pending footprint calibration. Existing controls steer through apron, speed cap 20 on apron, first toolbar button opens modal at rest. Refuel/repair use existing gameplay quantities once per site per action; shop placeholder. Old pickups remain. Signed reverse, swept static collision, HD decor and visual acceptance remain open. No default activation.

## Phase 5B — owner-approved complex configuration and stop zones
Five configurations: fuel-small, fuel-big, fuel-service-small, fuel-service-big, service-only. Fuel implies a mandatory shop. Deterministic conditional fuel variant weights (small/big/service-small/service-big): motorway 15/30/20/35, town 20/35/15/30, industrial 20/10/40/30, village 70/10/15/5, rural 55/15/20/10, forest 80/5/15/0. Existing overall spawn frequency unchanged. Marked stop rectangles use a conservative full-car envelope and exact zero speed; menu hidden otherwise. Fuel zone adds refuel; bypass excludes it. Repair only if service exists. Shop type shown, transactions pending. Small shop temporarily scales same HD art; distinct artwork, marking occlusion, live reverse and collision acceptance pending.

## Phase 5C — architectural reference
New pure projection-standard.js describes five variants, road-aligned boxes, individual support feet, roof/underside and four walls, with near-plane clipping before perspective division. It consumes the existing engine project(z) and geometry(world) functions; no replacement camera or vertical terrain is introduced. Horizon reference .62, q=155/(155+z). All dimensions provisional, not meters: longitudinal engine units, lateral road-half-width, vertical pixels at q=1. Small shop 108 x .88 x 120, big 176 x 1.18 x 150, canopy 148 x 1.52 with underside at 180, garage 164/200 x 1.18 x 150. Current apron envelopes retained as first reference; validate before resizing. Tests cover 480 projection configurations across five variants, four curve profiles, six depths, two lateral offsets and motorway/nonmotorway. No live renderer switch, texture generation, UV mapping, depth occlusion or collision activation in this phase. The approved v1 art remains intact.

## Phase 5D/5E preparation — canopy texture projection
Owner approved canopy texture reconstruction and Small Shop design. Independent Canvas2D prototype now maps UV coordinates through world near clipping and subdivided affine triangles. Tests verify UV range and exact triangle vertex mapping over 24 camera configurations. The eight canopy files remain local until binary upload; role mapping only, no live activation. Face orientation, occlusion, lighting, texture seams and performance require visual/browser acceptance. Preserve all v1 assets. Bychok calibration is independent PR #289.

## Core architecture first — Phase 5E diagnostic
Owner prioritizes architectural review before decoration. Opt-in `roadsideV2=1&roadsideCore=1` queues subdivided core surfaces into the live environment, with neutral color fallback for missing textures. Parking, tables and pylon are omitted in this mode. Existing v1 and ordinary gameplay remain default. This is a first live geometry diagnostic, not a finished renderer: no face culling, full occlusion, shadows, approved HD binary upload or browser visual acceptance yet. Do not promote until these are verified.

## Core visual candidate — unified upload pack
The local package `roadside-core-hd-v2.zip` contains 16 WebP and core-manifest.json. It replaces the numbered pump with the approved unnumbered version. Core renderer now draws the independent pump at the projected ground point if its WebP loads, otherwise the existing box remains. Anchor .44/.998 is provisional; silhouette width is aspect-derived, not the physical footprint. Binary upload, catalog registration, actual visual run, shadows and occlusion remain pending. No new decoration or default activation.

## Core HD binary upload
All sixteen candidate WebP files and core-manifest.json are present in the branch and registered in the shared manifest. Added byte-level SHA-256 verification to unit CI. MAIN calibration merge #289 synchronized. Visual acceptance and actual runtime texture decoding remain pending; no decoration.

## Core visual acceptance tool
Historical (removed): `crime-rush/roadside-preview/core.html` used the real shared core renderer, projection state, curvature and layout. Five configurations, four curves, fixed camera distance and three lateral presets, shareable query, PNG and texture status. Ground and sky are diagnostic only; not a native driving or car occlusion test. No decoration. Browser visual acceptance still required.

## 2.13 C — Phase 5E.2–5E.5 candidate
Owner approved a single 1.5–2 lane maneuver area. Candidate uses 1.00 normalized width (two .50 lanes); common center .60 and existing 220/180-unit eased approaches, no 76-unit branch to pump. Two sequential stop zones on fuel sites at −70/+70, each 100 world units long, gap 40; second zone shop/repair as available; service-only one zone. Buildings outside corridor; pump and canopy relocated, shop upstream and garage downstream. Core pump projected as faces, UV winding corrected, Surface Test with labeled asymmetric grid default in core preview; HD v2 original binaries retained. Ordinary gameplay unchanged; opt-in runtime corridor adjusted, collisions/reverse and final art still pending. Full CI and owner visual acceptance required. HD v3 generation only after surface approval. No Stable claim.

## Phase 5E.5B — Architecture Lab candidate
Core preview uses isolated existing R13 compositor and native catalog, independent car position, road/apron/architecture camera, top plan, contact-anchor guides and PNG. Scale uses reference axle track relative to projected road width, not a certified physical size or verified live player height. Top plan uses conservative service-model envelope, not a new physics contour. No changes to live drive or original assets. Browser loading and visual acceptance pending.

## Phase 5E.5C — compact architecture candidate
Canopy width 1.52 -> 1.00, center 2.00 -> 1.90, length 148 -> 120; supports .08 -> .05, pump center 2.30 -> 1.60. Road-facing facade at 2.15; shop moved to -220 to avoid canopy overlap (garage remains +200). Shared 1.00 maneuver corridor unchanged. Validate solid overlaps, pump/support containment and canopy/building separation. Original art and renderer unchanged; visual calibration and physical collision integration pending.

## Owner V3 calibration
Supersedes previous candidate: canopyWidth 1.06, canopyOffset 1.55, pumpOffset 1.21, facadeOffset 2.22, supportWidth .12. Roof interval [1.02,2.08]; pump interval [1.10,1.32]. Support interval nearest road [1.08,1.20], longitudinally separated from pump. Native Scene integration remains separate; no visual acceptance implied.

## Multi-pump architecture candidate
Small 1x2, big 2x3; longitudinal pitch 150, cross pitch 8/7.5; canopy 310 x 1.06 or 460 x 1.736. Main pump remains at fuel-stop. Six/four supports generated with canopy. Big facade moved to 3.00 to clear expanded roof; candidate parking slots omitted for big to avoid buildings. Legacy billboard art retains its single-pump compatibility layout; core is the multi-pump reference. No new HD assets, no live NPC parking or full physical collision acceptance.

## Owner clarification — fixed station archetypes (supersedes multi-pump counts)
Small: one row of two pumps, two supports at the longitudinal midpoint. Big: two rows of two pumps, two supports at the midpoint (one per row). Both use pitch 150 and roof length 310. Existing lateral widths 1.06/1.736 retained, primary pump at world-70. Optional garage does not modify station geometry or shop. Geometry-only candidate; canopy structural engineering and native scene acceptance are not implied.

## Owner-approved longitudinal support layout (supersedes midpoint support arrangement)
Each row has exactly pump → support → support → pump on one lateral axis. Pump pitch 150, three equal center intervals of 50 world units (candidate 2.5 m). Small has 2 pumps and 2 supports; Big has 4 pumps and 4 supports. Primary pump unchanged; optional garage must not modify the station or shop. Core geometry only; legacy billboard compatibility, native scene visual review and physical collision integration remain pending.

## Owner-approved building layout
Shop centered behind canopy, pedestrian gap .40, same road-facing facade for optional garage, longitudinal building gap 60. Small facade 2.48, garage delta 201; big facade 3.156, garage delta 235. Repair zone aligns with garage center. Candidate full apron width 4.60 for big and 3.60 for service-only, unchanged 1.00 maneuver corridor. These widths are local to service model; native environment paving integration remains pending. Candidate parking relocated for small and service-only; big parking remains deferred. Billboard fallback retains single pump and is not the visual reference.

## 5E.5D.1 — native scene candidate
New scene-lab/roadside/ mounts the native Drive, chooses an existing motorway site by seed, selects its fixed architecture, uses R13 and actual camera, supports UV/HD, static seek, manual drive, PNG and JSON diagnostics. No new renderer. Local candidate paved width uses service model. Interactive geometry overrides, dedicated browser acceptance, full reverse/service interaction, and final HD remain pending.

## 5E.5D.3A — native calibration controls
Opt-in per-size calibration: longitudinal/lateral pump center pitch, pump/support dimensions, shared support height and roof underside, roof thickness, manual footprint or auto footprint with end/side margins, building heights. Fixed row counts and support ordering. Invalid footprint rejected before committing scene override. Road pose now opposite fuel zone rather than duplicating approach. JSON includes applied calibration. Independent camera, import, dedicated browser acceptance remain separate.

## 5E.5D.3B.1 — right-hand service zones and native collision guard
Owner-approved corridor 1.00, transit center .25, service center .75, zone .45 x 105. Both lanes retain smooth taper. Owner Calibration V1 Big uses supplied dimensions with Auto selected per owner preference (manual export was false). Native selected-site forward travel and lateral steering check swept solid footprints; no collision against overhead roof. Conservative fixed longitudinal envelope and native lateral half-width. Reverse sweep tested at model level, not yet native reverse controls. Independent camera, top view, JSON import, live gameplay collision and visual acceptance pending.

## 5E.5D.3B.2 — native near clipping experiment
Native Scene Lab only: extend near plane from +1 to -120 (perspective singularity at -155 remains excluded), preserve UV interpolation and original world geometry. Native core no longer depends on billboard sprite readiness or center projection before dispatch; Canvas viewport handles lateral clipping. Optional service zoom +60/+80% over existing raster, smooth distance/lateral weight near fuel stop, off by default. No independent camera/top view or physics changes. Browser visual acceptance required.

## 5E.5D.3B.3A — Sandbox navigation and owner reference
Sandbox Roadside HD entry now targets native scene lab; old standalone preview is removed at owner request. Native editor starts and resets to Owner Calibration V1 / Auto for both archetypes (small uses one row) and service-only. Big owner accepted; Small derived reference still requires visual confirmation. Stop Zoom and longer exit are separate integration changes pending.

## 5E.5D.3B.3B — owner approval
Service Zone V2: width .36, center .795, length 105, minimum footprint overlap .60 at full stop; collision envelope and apron containment remain independent. Symmetric fuel transitions 340 / total 1360; service transitions 300 / total 1140. Shared motorway profiles synchronize fuel access and rail gaps. Native R13 Drive stop zoom +35%, uniform raster, no HUD or physics changes; experimental Service Zoom takes max, not multiplication with stop zoom. Owner Auto default in Native LAB. Old standalone preview deleted. Live service activation adapter and browser/mobile validation pending.

## 5E.5D.3B.4 — Dynamic Stop Zoom
Owner visual acceptance: navigation, reference preset, zones, transit, collisions and symmetric entry/exit confirmed. Camera refinement requested: speed-dependent smoothstep target 135% at <=1 km/h, 100% at >=20 km/h, symmetric for reverse; time constants 2.2 s in / 2.6 s out, maximum 12 percentage points per second. These tuning values are candidates for owner visual acceptance. No architecture, physics, HUD or Legacy changes. Native R13 scope unchanged.

## 5E.6B.4 — Smooth access and canopy shadowing
Fuel taper 420+420, total 1520; service 380+380, total 1300. Existing smoothstep retained for pavement; candidate maneuver edge now follows the same normalized curve, eliminating early saturation. Shared apron profiles affect noncandidate ENGINE sites too; frozen Legacy paths unchanged. HD v3 Native candidate only: layered ground ambient occlusion below roof (~15%), base contact shadows (~18%), underside tint, projected lane dashes, zone outlines, parking outlines where contained, transit arrows, and approved motorway greenery beyond the paved perimeter. No new solid decor, no changes to architecture or stop zone dimensions. Lighting is ambient approximation, not sun-direction shadows. Candidate visual acceptance pending. Existing motorway fence, flowers, shrub, lamps, signs and utility artwork can be reused; HD v1 tables/flowerbeds/curbs/light islands are candidate extractions, inspect alpha and anchors first. HD v3 pylon/decor still needs alpha/dynamic data. No new binary assets.

Owner correction: no internal lane dashes or direction arrows; retain service/parking outlines, add yellow individual pump footprint markings. Deterministic numbering row-major (road-side row 1/2, outer row 3/4); both functional faces use cached badge compositing from uploaded number assets. The badge placement is a candidate UV calibration and requires visual review. No original asset modification.
