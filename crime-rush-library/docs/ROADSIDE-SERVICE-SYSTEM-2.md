# Roadside Service System 2.0 — 2.13 C

Owner-approved design: one fixed player pump, optional through route without refuelling, common tapered access/exit, no free pump selection. Context service button first in existing preview-tools row only on site. Shop/repair interactions through that menu, not a separate driving destination. Reverse only inside service territory, with low-speed hold control and blocked outside, stop on release/blur/orientation. Provisional limits 20 km/h forward and 8 km/h reverse, subject to acceptance.

Existing geometry: fuel 1120 world units (220 tapers), service 900 (180 tapers), width 4.20/3.20 in road-half units. New independent contract in roadside/service-model.js describes routes, fixed target, reserved equipment and parking footprints, context availability and bounded reverse step. It does not change current live road access, fuel pickup, collision, renderer or mission mechanics. Numbers for target, footprints and speed are candidate parameters, not calibrated art.

Next integration: verify projected full vehicle envelope at entry/exit, render modular transparent HD neutral-day sprites (canopy roof/supports, fixed pump, shop, service building, pylon, fences, flowers, tables), separate emission masks, actual footprint metadata; no baked road, cars, sky or lighting. Use road projection for apron and markings and depth sort independent objects. Align real obstacles and parking to model, no blocking bypass/stop. Enable service territory only for native runtime; adapt signed motion, traffic/world deltas, reverse wheel phase, score/fuel and route boundaries; first context button, stop/hold and mobile safety. Preserve old pickups until replacement explicitly accepted. Real browser and owner visual acceptance in town/rural/village/forest/industrial/motorway and day/night/rain. Frozen legacy unchanged.

Current commit is phase 1 contract, not live gameplay or final artwork.

## Phase 2 — isolated maneuver preview
`crime-rush/roadside-preview/` uses the real apron profile and world speed conversion, with keyboard/touch, fixed destination and bypass demonstrations, first context action and bounded reverse. Geometry debug view only; no artwork acceptance, actual drive adapter, shop inventory or live fuel changes. The test fuel/condition values are local to the preview. Limits and footprints remain provisional. No new permanent LAB is added to the main menu.

## Phase 3 — opt-in projected art candidate
`service-art.js` contains seven transparent raster modules drawn once and cached, with world-space placement metadata. `roadsideV2=1` on a drive URL enables the visual candidate in the existing perspective queue; default art remains untouched. These are deliberately provisional procedural placeholders, not the approved concept converted to HD production art. Existing parking/decor and safe driving bounds still apply, no real reverse or context menu in drive yet; canopy occlusion, footprint projection, emissions and final raster assets need acceptance. No claim of live gameplay completion.

## Phase 4 — HD loader and regression repair
The approved lossless sprite pack must be extracted into `crime-rush-library/roadside/hd-v1/` (15 WebP, source-atlas.png, manifest.json, README.txt). The opt-in perspective renderer now loads seven mapped modules from this folder, retaining a procedural fallback until the files exist and decode. The pump island contains supports and remains a provisional composite; separate pump, emission masks and actual collision footprints still need preparation. The binary files are not included in this commit. Fix VM regression: URLSearchParams/location are optional when environment.js is evaluated in unit tests. No activation of live service gameplay or default artwork.

HD pack now exists in branch: original atlas, 15 WebP and manifest registered in LIBRARY. No raster edits. Live gameplay integration and visual acceptance still pending.

## Phase 5A — opt-in live forward access and context
Native active drive only, query roadsideV2=1 (not Road Lab or integration harness). Safe edge extends to fixed stop plus .30; candidate parking moved to outer slots, old decoration suppressed temporarily pending footprint calibration. Existing controls steer through apron, speed cap 20 on apron, first toolbar button opens modal at rest. Refuel/repair use existing gameplay quantities once per site per action; shop placeholder. Old pickups remain. Signed reverse, swept static collision, HD decor and visual acceptance remain open. No default activation.
