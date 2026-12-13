# ENVIRONMENT LIBRARY v1

## Active Roadside contract — 13.12.2026

Native Drive uses Roadside HD v3 by default. ENGINE engine/roadside/sites.js owns deterministic discovery and reservations; environment.js uses cached shared release layout width for same-side apron and object exclusion. Layout depth is outer building edge + .08 road-half units; near/buildings/far parcels, planted Small and Service Only, marked parking Big, continuous outer fence. No road canister or repair-kit generation in active Drive. See [current Roadside contract](ROADSIDE-SERVICE-SYSTEM-2.md). Manual geometry and drive acceptance remain pending.

---

## Earlier standard and historical record

The active Roadside contract supersedes inconsistent historical implementation statements below.

# ENVIRONMENT LIBRARY v1

Six independent visual environment presets: rural, forest, village, industrial, town, motorway. These are data definitions only until Phase 3. The legacy rural renderer remains the reference, including all eight existing layer switches. Other presets specify proposed ground/verge colors, enabled legacy layers, and procedural placement rules. No new art is supplied in this change; asset keys are semantic requests for the future renderer catalog. Do not treat them as file paths or available sprites.

Each rule specifies asset key, step in engine world units, per-slot chance [0,1], lateral offset in projected road half-widths (outside the road), scale range, and side. World placement uses seed + asset key + slot + side, independent of camera position and frame rate. The query window is half-open [from,to), maximum length 50000 world units. Stable IDs permit future transition fades and collision-free visual placement; no collision system is connected. Rules are independently distributed: overlap avoidance, continuous guardrails and building spacing are renderer follow-up tasks. RURAL delegates placement to its existing renderer instead of duplicating it.

Environment selection changes only the environment section; road geometry, atmosphere, traffic and event settings remain unchanged. Proposed colors, density, scale and layer switches require visual approval. In particular disabling a visual horse layer does not disable horse gameplay events. All new asset keys (pine, birch, shrub, village-house, village-shed, deciduous-tree, warehouse, industrial-fence, streetlight, town-building, town-tree, guardrail, road-sign) require artwork or explicit procedural renderer implementations. Phase 3 will bind actual art to these keys and connect placement to the perspective renderer, with legacy parity.

## Phase 3A — preview renderer
All six environments selectable in ROAD LAB. Non-rural ground/verge colors and deterministic placements are wired into the existing perspective and depth queue. Provisional procedural sprite rectangles in environment-art.js are deliberately not final artwork. Fog fades silhouettes and ambient light darkens them; exact atmospheric tinting, continuous guardrails, overlap tuning and approved HD sprites are pending. RURAL bypasses new rendering. No mission or standalone game activation. Road geometry and collision rules unchanged.

## Shared roadside catalog
`presets/roadside-assets.js` lists 30 approved sprite IDs grouped by category, with WebP runtime paths. Seed-stable variants selected by world placement ID. FOREST uses approved pine, birch and shrub variants. Approved sprites never fall back to prototype artwork. Shared guardrail and streetlight are also available in existing non-rural placements. Signs and other assets are catalogued only, not automatically placed. RURAL unchanged. All 30 WebP files are present in LIBRARY. PNG duplicates are not required.

FOREST depth pass: independent seeded back/deep pine and birch placement streams reuse approved sprite variants, offsets 3–9.5 road half-widths. Existing rural verge grass patterns reused in five additional forest rows. New environments close the road polygon at the horizon vanishing point; legacy rural projection unchanged.

Shared original RURAL grass pixel masters moved to `presets/roadside-grass.js`, no raster change. RURAL and FOREST share marker posts spaced 180 world units, both sides; legacy ground unchanged. FOREST has intermittent one-sided guardrail sprite groups and occasional right-side wildlife and forest signs. Chevron is catalogued for future curve-specific placement. Existing connected power lines and HD pole file stay in their existing shared library location. Guardrails are sprite groups, not yet continuous perspective geometry.

Visual distance profile `presets/visibility.js`: recommended trees/buildings/power 2600, signs/barriers 2400, shrubs 2000, grass 1800. Reference mode 1800 for all. Road Lab comparison selector; category-specific fade and cached placement window. No changes to gameplay depth, traffic or road geometry. LOD not implemented in this pass.

RURAL marker posts: seeded sparse groups of 4–8, one side per group, 180 unit spacing, 65% chance per 3960-unit block; FOREST markers unchanged. Guardrail uses the approved shared texture projected along roadside quadrilaterals in 12-unit slices, including partially visible spans and curve following. No physics changes.

FOREST roadside refinement: marker spacing 360; markers excluded on the same side within a guardrail span, using deterministic world-space checks independent of the visible window. Wildlife and forest signs chance 25% per slot (previously 55%). RURAL unchanged.

## VILLAGE art and yard placement
16 approved WebP sprites in roadside/buildings, barriers and vegetation; original blue tractor reused from drive/tractor-blue-hd.webp, not duplicated. Dedicated shared village-assets.js contains variant metadata and deterministic compound yard layout. Village house slots 600 world units, 82% occupancy, one coherent house/shed/garden/front fence/gate group. Tractor chance 12% per empty house slot, never within a yard; minimum 340 world units from a house anchor on the same roadside. Fences and gates use the same longitudinal projection as guardrails with their own height and span; buildings mirror on left side, no road geometry or atmosphere changes. Full yards excluded near crossroads. VILLAGE preview v1.0, status 17/17 (including reused tractor). Existing FOREST/RURAL art and placement parameters unchanged. Binary upload required before merging this integration.

## Final scene art policy
RURAL, FOREST and VILLAGE use approved sprites only in the environment object renderer. Approved shared and village sprites are omitted while loading or if unavailable; no procedural substitute is permitted in any environment for a catalogued sprite. Unfinished environments may retain prototypes only for keys without approved artwork. Forest vegetation, signs and guardrail and Village shared vegetation are preloaded on selection. Approved HD power poles and their connected wires are omitted until the pole image is ready. Intentionally retained original RURAL grass patterns, terrain and other established layers are not prototype substitutes. Projection, density, physics and placement rules are unchanged.

## INDUSTRIAL approved art
28 WebP assets, catalogued in environments.js. Separate seeded roadside sites (2200 units, 82% occupancy): 38% garage cooperatives of 4–8 independent garages, otherwise fenced factory grounds. Abandoned car chance 80% per garage group, in front of one garage. Each factory perimeter follows the shared longitudinal projection; entire sites excluded at crossroads. Independent buildings use shared perspective and mirrored left-side sprites. No procedural industrial fallback. Provisional world heights and densities subject to visual review. No smoke animation or physics change.

INDUSTRIAL orientation pass: streetlights on both roadsides use fixed 800-unit anchors; right-side lamp and garage art mirrored horizontally so arms and doors face the road (left-side source art retained). VILLAGE adds a separate deep birch stream at lateral offsets 5.8–8.4, step 150, chance 85%, scale 1–1.35; existing yards and other environments unchanged.

INDUSTRIAL aged lighting: only left roadside lamps, fixed 800-unit spacing. Stable per-lamp brightness 30–100% and 28% faulty lamps with independently seeded intermittent flicker. Warm glow anchored to lamp head, fades with ambient daylight and fog. No changes to road geometry or traffic. Visual tuning pending.

INDUSTRIAL garage approaches: seeded world-space dirt surface under garage rows only, with uneven tapered edges, compacted earth, parallel intermittent wheel ruts, scattered gravel and grass islands. Surface follows road projection and is painted before asphalt, fog and roadside objects. Wetness darkens the earth; factory sites and crossroads excluded. Visual-only, no physics changes.

## TOWN approved art
All 30 town WebP assets replace provisional art. Seeded 1500-unit blocks (94% occupancy) contain residential buildings, small retail, bus stops, garages, parked traffic, vegetation and occasional utility poles. Main building offsets 3.5–4.2, secondary buildings farther back. Streetlights on both sides at 600-unit intervals, steady warm glow according to ambient light. Procedural curb and paved sidewalk follow the road projection, interrupted at crossroads. Roadside objects and entire blocks excluded at junctions. No physics changes. Visual dimensions and density provisional until browser review.

### TOWN streets and lighting refinement
Residential density increased to five building anchors per non-garage block, including two far-offset buildings. Garage block probability 2%. Seeded lot surfaces, access paths and parking bays share the road projection. Secondary intersections use town-only 3200-unit slots with 35% chance, versus legacy 4800 / 10%; secondary sidewalks and housing extend laterally. Town streetlight step 800, 4.5% soft faults, base brightness .78–.98; industrial fault cycles .4–.9 seconds. Bus shelters and garage facades use mirrored and aspect-adjusted existing art, not newly rendered camera angles. Visual review needed.

## TOWN v1.5 — approved
User accepted the town environment after PR 133. Eleven residential anchors per block, sixteen at junctions, parking pockets, wiring, green/yellow signals, stop lines, bus stop zigzags, rare vacant sites and shared vegetation. Town lamps 1000 units both sides; industrial lamps 1300 units left only. Browser/performance checks remain separate from user visual approval.

## MOTORWAY foundation v0.1
Independent visual preset using approved shared art exclusively. Continuous 80-unit guardrail segments on both sides at offset 1.28; paved shoulders to 1.22 and narrow gravel edge to 1.27, steady-style streetlights every 1200 units, seeded distant pines/birches and sparse shrubs/grass outside the rail. No at-grade junctions even if the legacy checkbox is enabled. Edge and dashed markings visible in motorway mode; double centre line only for two-way traffic. Existing lane geometry, collision, speeds and traffic rules unchanged. Directional signs, service areas, bridges and motorway-specific art are follow-up visual design work. Pending user review.

## MOTORWAY v0.7 — noise barriers
Four approved WebP wall materials (metal, glass, mesh, ivy), four coherent runs per 30000-unit road cycle. 100-unit longitudinal modules, 1200–1700-unit runs, fixed material per run selected by environment seed and cycle. Wall offset is outer road edge + .66, behind the existing outer guardrail (+.28). Uses the shared perspective texture projection with near clipping at -70, 2400-unit recommended visibility and reference depth in reference mode. Road Lab only; no collision, camera, traffic or road geometry change. Height and density provisional until visual review.

## MOTORWAY batch integration — visual preview
75 approved assets in shared resource manifest with MOTORWAY filter. Seed-stable site layout: three gantries, two overpasses, roadside fuel and service buildings, narrowing sign, fuel sign, route/kilometer marker and camera. Span profiles use measured approximate clear-opening fractions of the approved sprites; horizontal projection fits support clearance on each road width without camera movement. Service structures are roadside scenery only; no playable ramps or service interactions. Event-bound signs, closure displays and roadworks stay catalog-only. Existing lamps/rails retained until visual approval of replacements. Browser validation and visual acceptance pending.

## MOTORWAY v0.14 — sparse infrastructure
Stable seeded site selection per candidate: service buildings 10%, optional signs and spans 5%, camera and phone sites 1%; service signs depend on their corresponding building. Required motorway boundaries and existing continuous scenery remain. White markers excluded from placement, not removed from the art library. SOS sites reserve a 240-unit rail opening. Rail starts and restarts use approved crash barrels or work barriers. Narrowing panel receives a generated metal post. Roadside anchors use the outer rail plus .035. Overpass edges extend horizontally using cropped edge art while retaining the central support geometry. Scene Lab only; visual verification pending.
