# Roadside Service System 2.0 — 2.13 C

## Active contract — 13.12.2026

13.12.2026 — ENGINE 2.0 RC, not Stable. Stacked [PR #309](https://github.com/eznzz/crime-rush-engine/pull/309), base #308 open/unmerged; documentation PR #307 also open. MAIN observed `2505993d022cf2aaf4894ccc857f44511bf7884f`. Runtime checkpoint `4c3b319479bdba03dd0388d7472d2987b791da6b`: [Unit](https://github.com/eznzz/crime-rush-engine/actions/runs/49070065844), [Catalog](https://github.com/eznzz/crime-rush-engine/actions/runs/49070065788), [Browser & Release](https://github.com/eznzz/crime-rush-engine/actions/runs/49070065789) PASS; targeted road iteration skipped. Documentation commit requires its own CI.

Native Drive uses Roadside HD v3 by default; generation is owned by ENGINE `engine/roadside/sites.js`, shared geometry by LIBRARY `roadside/service-model.js`, cached layout and render integration by `engine/world/environment.js`, service UI and transactions by `engine/gameplay/roadside-live.js`. Native mission and Roadside LAB share release layout/calibration, physics collision and service context. Road canisters and repair kits are no longer loaded, generated or collected by active Drive; medkits remain. Inert historical files and non-native compatibility previews remain pending complete reference audit. Frozen STANCE RUSH unchanged.

Five types: fuel-small, fuel-big, fuel-service-small, fuel-service-big, service-only. Fuel types always have shop; fixed player pump, separate repair stop for combined sites. Corridor width 1.00, through offset .25, service offset .795, stop length 105 and overlap >= .60; stationary contextual action. Fuel apron 1520 units (420 tapers), service-only 1300 (380 tapers). Paved maximum depth equals outer building edge + .08 road-half units. Near/buildings/far parcels; small has two planted islands (combined far island may be shallower on taper), big prioritizes marked parking, service-only combines trucks/passenger bays and planted strips with unmarked frontage car. Three/six umbrella tables at shop frontage. External perimeter fence removed after owner visual review; only island railings retained, road-facing access stays open. Geometry tested; visual proportions and fence clearance require acceptance.

Roadside Driving LAB: `crime-rush/scene-lab/roadside/`. Stationary spawn 2000 world units before selected site; manual motion active, five types or automatic generation, starting seed and vehicle settings, repeatable respawn, distance/speed indicator, pause and canvas PNG. Calibration and direct seek are optional collapsed diagnostics. CI covers real acceleration, movement, respawn, PNG and seven service contexts via diagnostic seeks. It does NOT certify a complete unaided approach/stop/service/exit, reverse, all touch controls or actual-device acceptance.

Manual gates: capture all five types on approach, frontage and exit, check compact depth, planting, parking occupancy, terraces, connected fences, visibility, clear ingress/egress; drive from 2000-unit spawn, stop at each service zone, verify partial refuel/half-step repair and modal input guard, exit without teleport, test reverse separately (native reverse not yet confirmed), verify no road pickups and medkits unaffected. Shop economy remains placeholder. Physical iOS/Android and 360-second mission runs, owner approval and exact post-merge MAIN CI/Pages required before Stable.

---

## Historical record — superseded where inconsistent

The material below is retained for traceability. It is not an active Roadside instruction, current release status or authority to restore old pickup mechanics.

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

## 5E.6B.5 — Roadside HD v3 RC
Native Scene Lab defaults to HD v3 RC with UV diagnostic only. Native RC uses one chamfered raised concrete island per pump/support row, two protective striped posts per pump, conservative rectangular collision envelope, 8 reference pixels foundation height (physical cm not calibrated). Support tops and canopy height unchanged. White broad corner markings and centered fuel/repair/shop stencils, no internal traffic lines; original service dimensions and overlap threshold unchanged. Native pavement uses calibrated width and removes the old gray internal band. HD v1/v2 runtime fallback paths retained outside native lab pending separate live migration; frozen Legacy untouched. Extracted nine decor sprites into a separate candidate reuse catalog with byte-identical hashes; source-atlas backgrounds remain and must be cleaned before activation. Not Stable: live service integration, final decor, pylon, lighting, owner visual acceptance and real device validation pending.

RC follow-up: 9 decor assets moved (not duplicated) out of hd-v1 into `roadside/decor/`, shared manifest and fallback table path updated; original hashes unchanged. Other old architecture textures still used by non-native fallback and cannot be removed without live migration. Native RC shows approved HD v3 price pylon on approach, baked example prices decorative only, no economy integration. Native site layouts cached and low-detail post faces bounded. Dedicated roadside unit tests now explicitly run in CI, plus browser exercise of all five configurations.

### Architecture migration quality gate
Any tracked-file deletion or rename triggers full browser/release CI even in a draft. Targeted-road label rejects deletions and renames. Both complete frozen Legacy trees are pinned by SHA, in addition to the independent snapshot check. Removed assets must have no remaining runtime/import/manifest references; update obsolete assertions only alongside migration and replacement coverage. Dedicated Roadside regressions remain mandatory.

## 5E.6C.2 polish
Native HD v3 removes the UV diagnostic UI and generated test texture path. Internal texture coordinates retained. One fuel zone at first pump; second zone beyond canopy (shop-only where no garage). Central stencils reduced to 40% of prior dimensions. Shop foundation exactly 5% of pump island height; pylon has independent full-height foundation, moved further before entry, outside carriageway. Candidate clip bleed addresses raster seams; visual proof pending. Shoulder color blends across taper. Approved asset bytes untouched. Separate approved repair/fuel sprites, red stripe alignment and expanded decor still pending.

Owner correction: native RC fuel-only complexes have exactly one stop zone (refuel/shop); no second shop-only zone, no corresponding marking or editor destination. Combined complexes retain separate repair stop beyond canopy; service-only retains its single repair stop. Non-native historical fallback remains unchanged pending migration.

## 5E.6C.3 — Landscaping
Native RC deterministic decor plan: facade flower beds and procedural bins, perimeter planting/fence/tree, approach/exit lamp posts, repair utility cabinet/box, parking signs when space permits. Reuse existing motorway catalog sprites; no new binary art. Each placement reserves a world-space footprint, rejects overlap with buildings, pumps, parking, service zones and other decor, and is contained within the paved plateau outside the maneuver corridor. Sprite width is capped by the footprint; lamps are visual daytime objects (emission pending). Ground parcels are flat concrete/green panels, not raised curbs. Legacy alpha-contaminated HD v1 decor remains inactive. Bench/table assets and final lighting pending. Actual placement depends on calibration and available space; visual acceptance pending.

## 5E.6C.5 — Territory refill and editor
Native concrete top is a single octagonal polygon, each solid face filled without mesh triangles. Decor uses building ends, perimeter groups, lamps by facade/edge and parked-car pockets; existing car 01/02 sprites reused. Relative-coordinate versioned JSON import/export; drag/drop, numeric position, scale, mirror, add/delete/reset. Validation in service model, no overlap with fixed objects/stop zones/other decor, no maneuver corridor or taper placement. Editor-only schematic (not a driving camera). No arbitrary rotation of billboard images; fixed road alignment. Manual edits retained per type for session, export for persistence; calibration changes reset auto layout. Visual acceptance pending.

## 5E.6C.6 — Owner parking reference and green verge
Parking targets: six for big combined, four big fuel, three small combined, two others; exact count conditional on valid footprint. Reference entrance, shop flank, stepped exit parking; no moving traffic. Green verge editor extends 1.25 road-half-width units beyond plateau; vegetation, fences and lamps only in verified outside-apron zone. Cars stay on pavement. Tall lamp/tree sprite proportions no longer limited by narrow ground footprint; visual scale and orientation remain acceptance items. No new source art.

## 5E.6C.7 — Parking, Patio and Small gardens
Removed nonfunctional placement UI and custom scene input, retained geometry calibration and diagnostic JSON. Separate reserved parking rows, open-ended shared markings instead of per-car rectangles. Service-only truck/vehicle rows on both sides and one front space subject to clearance. Cafe tables use provisional Canvas2D art; count conditional on available pavement. Small stations receive two raised green islands aligned with shop, with library trees/flowers/fence pieces, physical footprint. Combined small station uses the shorter gap between shop and garage. Visual acceptance and exact occupancy pending. No source textures changed.

## 5E.6C.8 — Site integration contract
Native/candidate placement uses shared relative road-edge envelope. Pylon anchor .46 instead of 1.05, foundation width .24, same longitudinal position. Sightline ahead of pylon blends over 320 world units. Apron exclusion follows actual width with smooth edge buffer; same side only. Existing vegetation shifts outward by footprint intrusion rather than clearing entire region; nonvegetation intruders omitted. Power spans and pole anchors checked together, town wires and rural fences checked. Original terrain palette unchanged. Other side and distant background retained. Candidate-only; normal legacy runtime unchanged until live migration. Visual acceptance required; wall modules and safety signage retain existing stricter policies.

## 5E.7A — Context interaction preview
HUD-relative transparent BeetlePixel button with upward pixel arrow; native selected layout is the interaction authority in Scene Lab. Menu sections only from stopped marker context. Fuel amount is clamped to missing capacity; repair is clamped to missing condition in native half-heart increments. Shop catalog is a placeholder, no prices or economy. Modal blocks lab motion as well as mission input. Close/back do not service the vehicle. Existing opt-in mission scope retained; no default live migration. Fixed road-model VM regression by safe geometry fallback.

5E.7A correction: interaction uses the same fixed world-space vehicle envelope as roadside swept collision, not projected sprite width. Native lab exposes authoritative roadside pose; no threshold reduction. Browser logs pose, overlap and clearance and verifies partial refuel/repair and road-side prompt hiding. Full CI pending.


## 5E.7A — Native interaction reliability follow-up
The native road-preview clock updates the shared interaction controller and blocks motion during its dialog. Native lab prompt uses a viewport overlay outside the hidden HUD. Scene viewport has a bounded explicit height and precedes collapsed calibration controls; editor seeks reset stale dialogs and refresh context. Input adapter rejects driving commands while a service modal is open. Browser regression checks the real iframe and button hit targets, performs unforced clicks, and exercises partial fuel and repair at both combined-site service zones. Full CI and owner acceptance remain required.


## 5E.8A — coherent landscape and parking candidate
Raised shop-axis gardens before and after each shop; combined sites reserve a longer gap before the garage. No individual frontage plant parcels. Three Small / six Big umbrella tables. Service-only uses two truck bays per side, additional passenger rows and one unmarked frontage car. Fences use connected world-space rail segments around every island and along the outer tapered boundary; road-facing access remains open. Visual acceptance of projection, occupancy and art pending.

## 5E.10 — owner visual corrections
Owner rejected the first published visuals: pylon lower information hidden by guardrail, missing paving, crowded parking, excessive/misoriented lamps and protruding external fence. Active surface renderer migrated from removed pickup global to Roadside sites and explicit world sampling. Pylon independent raised foundation 64 world height units; parking markings retained with capped occupancy (Small 2–4, Big 4–6, Combined Small 3–5, Combined Big 5–7); Service Only marked occupied spaces 2 passenger + 2 trucks, unmarked frontage car separate. Two inward-facing site lamps maximum, no outer perimeter fence. Island rails retained. CI and renewed visual review pending.

## 5E.11 — second visual review
Owner requested corrected parking paint, unobstructed access to additional pumps and shop doorway, removal of rear boundary lamps and grass sprites in planted islands. Reserve a 48-unit transverse approach before canopy; paint each bay independently, not across gaps; keep central shop entrance clear, move tables close to facade; remove dedicated site lamps (ordinary road lighting retained); reuse original LIBRARY pixel grass masters on raised islands. CI and visual acceptance pending. Terrace walkway clearance and actual approach to additional pumps still require visual/functional confirmation.

### Dedicated food zone (owner refinement)
Tables removed entirely from the shop frontage. Separate paved pedestrian food zone in the near pocket, reserved before parking allocation; three tables for Small and six in two rows for Big. Small uses a compact portion of the planted pocket while retaining both islands; Big reserves parking area. No food zone in Service Only. Actual parking capacity, pedestrian access and visual acceptance pending CI and review.

### Owner refinement: pylon, signs, vegetation and activation
Pylon foundation reduced from 64 to 32. Standard fuel advance sign is 800 world units before the pylon, only in motorway/rural/forest/industrial at the sign location; existing motorway 3km sign unchanged. Island planting uses shrub-flower-02, village-lilac-01, flower-02, flower-03 and town-tree-01 plus shared grass. Painted zone remains 105 x .36, native invisible activation envelope is 126 x .432, same center; mandatory stopped state, 60% overlap and safe physical vehicle envelope remain. Proposed visual style (not yet implemented): darker inset asphalt, restrained white corner markings, centered fuel/repair stencil and small amber accents; no change to painted footprint. CI pending.

## 5E.12 — owner approved
All five types receive paired planting islands. Remove food zones and tables, hide parking paint except Service Only. Keep original stop markings with orange accents only. Native fuel stop spans both longitudinal pumps, invisible envelope remains centered laterally with +20% size; visible marking moves outward .025. Add low shoulder-edge island with 1–2 streetlight-01 sprites and low planting; keep nominal transit envelope clear. First implementation locates narrow island at road/shoulder edge rather than blocking the lane. CI and actual visual/drive review pending.

## 5E.13 — owner visual corrections
Move edge island to .26 (inner edge .23, beyond .22 motorway shoulder). Native through path center .50, fixed service center .795 unchanged; island participates in swept collision even below .75. Visible marking offset +.065 instead of +.025; activation unchanged. Suppress procedural body vibration and rendered suspension bounce/roll while vehicle center is on the paved native apron, preserve wheels and normal road behavior. Manual clearance and lighting review and CI pending.

### 5E.13 follow-up — full painted stop and solid curb
Native service context accepts a stopped vehicle center throughout the visible marking provided the physical footprint fits paving and intersects no solid object; expanded invisible envelope still uses the overlap rule beyond paint. Safe steering range extends by .10 only alongside stop zones. Both native mission and LAB use the same physical pose. Edge island is checked by swept collision from either direction, including when center is still on carriageway; LAB uses selected layout. Added edge-to-edge paint and four-direction curb tests. CI and actual manual confirmation pending.

## 5E.14 — Unified Roadside Service Interaction (owner approved)
Supersedes separate repair-stop rules in earlier sections. Native release has exactly one stop/paint/activation zone per complex: longitudinal fuel row for all fuel types, existing service stop for Service Only. All three menu entries (refuel, repair, shop) are shown; capability flags come from configuration. Missing services display explanatory text and never expose resource transactions. Combined stations refuel and repair without moving the vehicle. Garage geometry, collision, visible paint offset and expanded activation remain. Non-release historical fixtures retain their old model. Browser tests exercise both operations at the same stop and unavailable information screens, unit tests check capabilities along the zone. CI pending.

## 5E.15 — wide passage and grounded lamps
Native single shared passage: maneuver width 1.12, through reference .66, service .795. Island width .11 at .285, collision only against footprints with escape from existing overlap permitted. Lamp base anchored by opaque bottom pixels rather than sprite center; height 245. Remove all parking paint; retain parked vehicles. Service Only visible stop 157.5 × .54; activation 189 × .648 (+50% from previous). CI and actual free driving review pending.

## 5E.16 — curb guidance
Before either end of the edge island, guide a threatened vehicle toward the nearest side with a bounded lateral shift proportional to travel. Keep longitudinal movement when the swept footprint is free; if blocked, allow lateral clearance without advancing into the obstacle. Steering collision retains the previous safe lateral pose. No teleport through the curb, no bounce. Other solid objects retain normal collision. Native LAB and missions share the helper. Unit tests cover approach from both longitudinal directions and multiple lateral offsets; actual driving and CI pending.

## 5E.17 — Service Only advance sign
Use existing motorway-service-zone panel mounted on a single post, on the same shoulder anchor as motorway-sign-fuel. Place exactly 500 world units before Service Only access start (not building center), width 1.5 times rendered fuel sign, preserve panel proportions and mounted artwork aspect ratio. Reserve sign space and suppress legacy rest sign in native Roadside. Fuel signs unchanged. CI and visual acceptance pending.

## 5E.18 — shoulder speed and softer curb guidance
Separate speed limit from general interaction context: native apron speed applies only on the facility side of the planted separator, not on road/shoulder. Replace edge-island flower decoration with existing grass pixel sprites. Guide begins 240 units before contact; smoothstep approach ramp, lower maximum lateral shift and easing near target. Solid swept collision checks remain. CI and visual acceptance pending.

## 5E.19 — shorter planted separator
Reduce native edge island length to 70% of its previous station-relative length, symmetrically around the original center. The physical collision and guidance footprint use the same shortened geometry. Use one lamp at the exact island center; retain width, grass, height, speed boundary and all service markings. CI and visual acceptance pending.

## 5E.20 — intent-based curb guidance, no native apron speed cap
Observe explicit steering input up to 400 units before the island. Persist the selected side for the current site/direction until explicit steering reversal before the solid nose; preserve nearest safe path for neutral approaches. Swept collision remains authoritative; if longitudinal travel is constrained, reduce speed progressively. Remove native Roadside 20 km/h cap from all five configurations; ordinary vehicle/route limits, stop-to-interact and legacy fixtures remain. No island geometry changes. CI and manual review pending.

## 5E.21 — pump equipment corridor
Compute safe lateral edge from actual solid pump/support/island/bollard footprints plus the current vehicle envelope. Prevent steering farther into equipment within 120 units; guide left smoothly within 160 units of equipment, retaining forward travel only if swept collision is clear. Permit departure from a boundary-only contact. No geometry, speed limit or service menu changes. Regression tests include different vehicle widths, both directions, multiple approach offsets and contact departure. CI/manual verification pending.

## 5E.22 — unified native route
Use a single nominal lateral center .750 for through travel and service stops in all five native configurations. Preserve the existing tapered access and 1.12 maneuver width. Legacy through/service identifiers are aliases for native layouts; historical non-native layouts retain their original routes. Equipment guidance aims at .750 or a narrower safe bound calculated from the actual vehicle envelope. Marking retains the approved +.065 visual offset; dimensions and geometry unchanged. Regression checks cover matching route aliases, clearance at three vehicle widths, swept passage, and stopped-only interaction. CI/manual verification pending.

## 5E.23 — restore native service speed limit at 25 km/h
Supersedes 5E.20's removal of the native cap. Apply 25 km/h to the facility-side maneuvering corridor in all five native configurations, beyond the outer edge of the planted separator. Main road and road-side shoulder remain unaffected. Legacy model cap remains 20 km/h. Unified .750 route, geometry and collision guidance unchanged. CI/manual verification pending.

## 5E.24 — painted safety island and two nominal routes
Remove the raised edge island, lamp and grass, all island/equipment automatic steering and intent state. Replace with white diagonal hatching and outline at road surface, no collision footprint. Restore native through center .350 and service center .795 within existing 1.12 corridor; .350 chosen to maintain 0.30 half-width clearance without the physical separator. Keep solid pump/support/building collisions and 25 km/h facility cap beyond .23 (road-side shoulder unaffected). Preserve legacy routes and service menu. Replace superseded island/auto-guidance tests with crossing, both routes, service and speed regressions. CI and manual acceptance pending.

## 5E.25 — safety marking length
For fuel complexes, derive the longitudinal extent from the outer faces of the first and last pumps (including their physical length), multiply by 1.15 and center on that extent. Extend 7.5% of the pump span at either end. Default calibration: 168 × 1.15 = 193.2 world units. Service Only has no pumps and retains its previous 140-unit marking. Width, flat paint, collision-free status, routes and speed limits unchanged.

## 5E.26 — context overlay and enlarged safety marking
Move the native context button into a fixed body overlay for LAB, mission and free drive. Position it above actual HUD top with 12px gap, minimum 48px hit height; LAB uses viewport bottom. Transparent text, 250ms appearance, 200ms disappearance, 1.8s opacity pulse, immediate input disable and reduced-motion support. Keep the dialog's existing service validation and modal input blocking. Scale safety marking length, width and hatch details by 1.4 around the existing center: default fuel 270.48 × .154, service-only 196 × .154; spans lateral .208–.362, crossing shoulder boundary .23 and through center .35. Paint only; collision and speed boundary unchanged. CI and mission/free-drive manual hit testing pending.

## 5E.27 — extended asymmetric safety marking
Scale length another 35%, preserve at least 30 world units at both ends of the full-width maneuvering segment, extend only the left edge to -.040 while keeping the right edge .362. Default fuel length 365.148, service-only 264.6, width .402. Beveled right corners, flat outline and diagonal hatching. Suppress only the right-hand motorway edge line over the marking's exact longitudinal span, inserting boundary samples to preserve markings outside it. No collision, route, speed or HUD changes. CI/manual verification pending.

## 5E.28 — longer safety marking
Requested length +40% relative to 5E.27, bounded by existing 30-unit entry/exit gaps; nominal fuel 511.2072, service-only 370.44. Preserve lateral limits -.040/.362 and width .402. Match longitudinal outline stroke to motorway edge marking thickness .023 (formerly .0126). No HUD, collision or speed changes. CI/manual verification pending.
