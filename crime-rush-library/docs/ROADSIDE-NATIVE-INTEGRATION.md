# Roadside Native Integration — 2.13 C

## Active contract — 13.12.2026

13.12.2026 — ENGINE 2.0 RC, not Stable. Stacked [PR #309](https://github.com/eznzz/crime-rush-engine/pull/309), base #308 open/unmerged; documentation PR #307 also open. MAIN observed `2505993d022cf2aaf4894ccc857f44511bf7884f`. Runtime checkpoint `4c3b319479bdba03dd0388d7472d2987b791da6b`: [Unit](https://github.com/eznzz/crime-rush-engine/actions/runs/49070065844), [Catalog](https://github.com/eznzz/crime-rush-engine/actions/runs/49070065788), [Browser & Release](https://github.com/eznzz/crime-rush-engine/actions/runs/49070065789) PASS; targeted road iteration skipped. Documentation commit requires its own CI.

Owner approved implementation. Native Drive uses Roadside HD v3 by default; generation is owned by ENGINE `engine/roadside/sites.js`, shared geometry by LIBRARY `roadside/service-model.js`, cached layout and render integration by `engine/world/environment.js`, service UI and transactions by `engine/gameplay/roadside-live.js`. Native mission and Roadside LAB share release layout/calibration, physics collision and service context. Road canisters and repair kits are no longer loaded, generated or collected by active Drive; medkits remain. Inert historical files and non-native compatibility previews remain pending complete reference audit. Frozen STANCE RUSH unchanged.

Five types: fuel-small, fuel-big, fuel-service-small, fuel-service-big, service-only. Fuel types always have shop; fixed player pump, separate repair stop for combined sites. Corridor width 1.00, through offset .25, service offset .795, stop length 105 and overlap >= .60; stationary contextual action. Fuel apron 1520 units (420 tapers), service-only 1300 (380 tapers). Paved maximum depth equals outer building edge + .08 road-half units. Near/buildings/far parcels; small has two planted islands (combined far island may be shallower on taper), big prioritizes marked parking, service-only combines trucks/passenger bays and planted strips with unmarked frontage car. Three/six umbrella tables at shop frontage. Connected perimeter follows outer taper, road-facing access stays open. Geometry tested; visual proportions and fence clearance require acceptance.

Roadside Driving LAB: `crime-rush/scene-lab/roadside/`. Stationary spawn 2000 world units before selected site; manual motion active, five types or automatic generation, starting seed and vehicle settings, repeatable respawn, distance/speed indicator, pause and canvas PNG. Calibration and direct seek are optional collapsed diagnostics. CI covers real acceleration, movement, respawn, PNG and seven service contexts via diagnostic seeks. It does NOT certify a complete unaided approach/stop/service/exit, reverse, all touch controls or actual-device acceptance.

Manual gates: capture all five types on approach, frontage and exit, check compact depth, planting, parking occupancy, terraces, connected fences, visibility, clear ingress/egress; drive from 2000-unit spawn, stop at each service zone, verify partial refuel/half-step repair and modal input guard, exit without teleport, test reverse separately (native reverse not yet confirmed), verify no road pickups and medkits unaffected. Shop economy remains placeholder. Physical iOS/Android and 360-second mission runs, owner approval and exact post-merge MAIN CI/Pages required before Stable.

---

## Historical record — superseded where inconsistent

The material below is retained for traceability. It is not an active Roadside instruction, current release status or authority to restore old pickup mechanics.

# Roadside Native Integration — 2.13 C
Date: 2026-12-13. Owner direction; implementation and acceptance pending.
Base: PR #308 HEAD 655be0919ff66c2b02ae6777c9297738ed6e1c22 (full pre-merge CI PASS). #308 is not merged at the time of this contract. Do not equate its test pass with owner visual acceptance.

## 1. Scope and invariants
Roadside HD v3 becomes the mandatory native ENGINE 2.0 service system, not an opt-in variant. Remove obsolete active station rendering, automatic roadside fuel canister collection, traffic-dropped and service-site repair kits. Retain the fuel and condition state models, health medkits, unrelated road events, fixed player pump, partial refuel and half-step repair. Shop remains a placeholder until economy is specified. Do not modify frozen stance-rush/ or final-games/stance-rush/. Preserve historical documentation and source art in history/archive rather than rewriting history; remove obsolete active instructions, controls, runtime dependencies and unused registrations after an audited reference check.

## 2. Dependency audit and module ownership
Current source evidence: engine/gameplay/fuel-pickups.js owns sites, serviceSites, prepareAccess, accessAt, signs, signReservedAt, reservedAt, protectedAt in addition to collection/rendering. engine/gameplay/repair-kits.js owns observe, serviceItems, tick, draw and shares the medkit probability roll. engine/world/environment.js owns candidateLayout, rendering, serviceEdge, exclusion, selection, zoom and collision. engine/gameplay/roadside-live.js independently reconstructs live layout with different calibration/release inputs. Native Scene Lab and ordinary mission have different clocks. LIBRARY roadside/service-model.js contains shared geometry and contextual rules; projection-standard.js, core-renderer.js, texture-projection.js and service-art.js contain projection/render/art contracts.

Target responsibilities (proposed paths; confirm actual dependency graph before moves):
- ENGINE roadside/sites: deterministic generation, stable site IDs, region eligibility, range queries, signs and reservation, spatial index. Extract non-pickup responsibilities before deleting fuel-pickups.
- ENGINE roadside/runtime: authoritative immutable layout instance per site/revision, access width, context, collision, service transaction boundary and lifecycle. One shared layout for rendering, physics and interaction. No UI or Canvas in generation/domain logic.
- LIBRARY roadside: pure geometry and configuration, resource manifests, materials, model and projection contract. Existing shared files may be retained or moved only after imports/tests are migrated.
- ENGINE renderer adapter: consume layout, projection and art; no second geometry calculation or gameplay mutation.
- ENGINE gameplay fuel/vehicle-condition: own resource values; service transactions clamp to capacity and validate context at commit. Remove old pickup-driven bonuses from active gameplay unless owner explicitly retains them as another mechanic. Medkits remain independent.
- ENGINE UI: context prompt and modal; consume context and submit validated commands; modal input guard and cleanup.
- LAB: same runtime, generation override through a documented test adapter; no separate physics or renderer; no mutation of production generation settings.
Dependency direction: world/route -> site index -> shared geometry -> authoritative runtime layout -> renderer, collision, UI; service command -> resource models. Avoid circular imports, global duplicate registries and redundant per-frame layout construction. Audit callers in loop, renderer, systems reset, road geometry, mission bridge, input, editor and tests before removal.

## 3. Territory specification
Define near pocket / buildings / far pocket along increasing world coordinate. Derive maximum lateral paved depth from outermost structural building edge (small safety/curb tolerance only); do not retain arbitrary paved space behind buildings. Keep approved through corridor 1.00, service center .795, 105-long stop envelope, overlap >= .60, independent ingress/egress and collision envelope. Any change to these rules is separately approved. Resize longitudinal allocation as needed; validate actual route and full service zone before accepting the layout. No clipping, silent placement failures, or overlap between parking, gardens, terraces and buildings. Fence follows continuous non-road-facing boundary, connected projected rails; openings only for required access, never across road-facing maneuver corridor. No isolated fence sprites. Garden fencing is closed around each island.

| Type | Near pocket | Buildings | Far pocket | Terrace |
|---|---|---|---|---|
| fuel-small | Large contiguous planted island | Fixed pump, canopy, shop, clear entrance | Large contiguous planted island | 3 umbrella tables |
| fuel-service-small | Large planted island | Shop and repair building, distinct active zones | Large planted island | 3 umbrella tables |
| fuel-big | Large marked passenger parking | Canopy and shop | Large marked passenger parking | 6 umbrella tables |
| fuel-service-big | Large marked parking | Canopy, shop, separate repair | Large marked parking, truck bays as space permits | 6 umbrella tables |
| service-only | Large planted area plus organized truck/passenger bays | Repair building; one unmarked frontage car outside active repair zone | Large planted area plus organized truck/passenger bays | None |

Service-only combines new large planting requirement with previously specified groups of trucks on both sides: reserve organized truck bays first, then fill remaining non-driving pocket area with contiguous planted zones. If space is insufficient, grow longitudinally or present an explicit layout trade-off; do not silently drop either requirement. Small shop gardens sit on the shop axis, on concrete bases, with trees, flowering shrubs and flowers; no planting directly at entrance. Big stations use remaining space for structured planting, lighting, bins, utility objects and terrace seating, never random obstruction. Parking markings independent from cars; no individual car outlines, no marked frontage stall at repair building. All counts validated for occupied spots as well as planned spots. Use real projected screenshots for visual acceptance; generated concepts are not runtime evidence.

## 4. Native Roadside LAB
After native integration, replace calibration-first default with drive-first test workflow:
- Spawn selected real vehicle 2000 world units before site center, on the ordinary driving lane, stationary and ready for manual control. Display actual distance to site and reset to same deterministic site/seed/vehicle/initial pose. Preserve native drive controls including reverse when implemented.
- Settings dialog: choose the five types or normal seeded generation, seed and vehicle; regenerate only via explicit apply; no production global override.
- Restart resets runtime/input/modal, vehicle resources and initial pose; PNG exports actual canvas. No nonfunctional decor placement editor.
- Keep diagnostic geometry and direct zone seek only in clearly marked optional developer tools; existing browser automation may use them but acceptance must also drive the real approach, stop, service and exit without teleporting.
- Desktop and mobile landscape interaction, orientation guard, keyboard and touch, modal freeze and resume, deterministic replay.

## 5. Delivery gates
1. Architecture inventory and contract: map every existing caller, public API, asset manifest and test; document ownership/dependencies and old/new behavioral differences.
2. Native core: extract sites and reservations, unify layout/cache, make HD v3 native default, connect ordinary live collision/context/transactions and reverse; remove old active fallback and pickup generation only once replacement paths are tested. Keep default game balance/mission duration under review; no automatic health changes.
3. Territory: implement near/building/far layout with bounded depth, connected fence, exact occupancy and terrace counts, green coverage, all service envelopes; test all five types across seeds and curves.
4. Drive-first LAB: 2000-unit spawn, manual ingress/egress, settings, restart, PNG; browser test actual physical journey and no pickup spawning.
5. Documentation: refresh ROADMAP.md, current.md, README, Roadside design contract, final acceptance, Lab and mission docs and relevant manifests. Distinguish current behavior from historical records; remove obsolete active opt-in URLs/flags only when no caller requires them.
6. Full CI: Unit, Catalog, Browser/Release, exact post-merge MAIN; owner visual approval of all five configurations; physical iOS/Android and 360-second mission runs before Stable. Assert no road canisters or repair kits, no old station render, medkit behavior unchanged, no duplicate generation, context and collision use same layout, no blocked ingress/egress, real service changes resource only when valid. No test weakening.

This contract is planning only. No runtime switch, asset deletion, visual acceptance or release is implied by its addition.

## Implementation checkpoint — 5E.9A / extraction
Owner approved implementation. Site discovery, signs, access and reservation extracted into ENGINE `engine/roadside/sites.js`. Primary environment, interaction and reset callers use the new API. Old pickup files are transitional inert adapters pending complete caller audit. Core loop and renderer no longer collect or render canisters/repair kits. Medkits unchanged. Native default, authoritative live geometry/collision and new territory/LAB remain pending; this intermediate branch is not a release candidate because ordinary gameplay replenishment is not yet fully integrated. CI pending.

## 5E.9B — first native runtime connection
Corrected site-index global dependency resolution exposed by VM unit test. Normal native missions now opt into HD v3 by default without Roadside query flags. Renderer, service context and swept collision share cached owner-calibrated release layout; native mission collision and camera zoom enabled. Non-native historical test modes remain isolated for now. CI and actual mission approach/exit, reverse, cleanup of compatibility scripts and final asset audit pending. Do not merge yet.

## 5E.9B — active bootstrap cleanup
Removed the old pickup scripts from Drive HTML, migrated remaining known road-object/event callers, consolidated fuel/service site queries and removed dependency on the old whole-station sprite for route-transition station rendering. Browser-only URL query detection restored for headless model tests. Native mission browser asserts mandatory release, absence of old pickup globals, and shared layout identity. Historical inert adapter files retained until repository-wide references are verified; non-native compatibility previews remain. Actual manual approach/exit, reverse, all CI and subsequent territory/LAB redesign remain pending.

## 5E.9B — CI regression: incremental mission route
CI 49068369464: both native mission shards failed because the new audit demanded sites before route boundaries were committed. Startup now checks native mode and removed pickup globals; at the end of existing mission functional/performance checks, the actual route planner commits remaining scheduled regions and the audit requires nonempty sites, identical cached release layouts, clear service zones and valid projection for every discovered site. Prepared access is invalidated on route/seed/environment revision; added a regression for initial empty route then committed town/rural transition. New CI pending.

## 5E.9C — compact territory implementation (first pass)
Release layouts derive paved depth from outer building edge + .08, preserve service corridor and approach/exit taper, expose near/buildings/far parcels, move terraces to shop frontage, reserve garden or marked parking pockets, preserve unmarked service frontage vehicle, and draw a continuous outer fence along the tapered boundary. Small combined far pocket uses a shallower planted strip where the garage reaches the taper. Big layouts prioritise parking. Parking occupancy and terrace placement fail explicitly rather than silently dropping objects. CI and owner visual review pending; final pocket proportions, service-only passenger capacity and actual drive acceptance remain open.

## 5E.9D — drive-first LAB (initial implementation)
5E.9C automated CI confirmed green at 429791d. Roadside LAB starts stationary 2000 units before selected site with native manual motion active, standard 135% service zoom, deterministic seed selection, five types plus automatic type, reset to the same site, actual canvas PNG, and separate collapsed generation/diagnostic panels. Existing diagnostic seeks retained for service transaction tests. Browser test covers real accelerator input, movement, respawn and PNG download; complete unassisted approach/turn/exit and reverse remain acceptance items. CI pending.
