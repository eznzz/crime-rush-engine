# ENGINE 2.0 — performance evidence and optimization history

## Current summary (2026-11-29)

Latest fully green code `9e42152` (CI 46300117097). Latest implementation `fd1eeb8` unit/catalog PASS, browser/release pending at inspection; wet `11a742d` unit/catalog PASS, browser/release pending. Sky `c408767` failed extended mission benchmark when the car coasted to a stop; fixed capture setup in `11a742d`, not yet verified. Older alpha notes and earlier pending statuses below are historical.

| Candidate | Verified evidence / status |
|---|---|
| Integrated RC `1155d90` | 43.90–57.15 FPS, render P95 15–18.9 ms, simulation P95 .3–.4 ms; mobile is emulation. |
| Grain `9e42152` | Exact layer parity in six cases; mean day CPU 2.156→1.512 ms (White) and 1.821→1.414 ms (Yaichnitsa), quality 1; total FPS mixed. |
| Sky `c408767` | Unit palette parity PASS; incomplete live measurements, no final FPS claim. |
| Wet `11a742d` | Candidate; cache exact samples/colors, rain/glass timings; no complete result available. |
| Verge `fd1eeb8` | Candidate; early rejection using unchanged visibility threshold; no complete result available. |

Current browser benchmark has 22 live capture cases (45 warm-up + 120 measured frames each), quality locked at 1 only during explicit capture, speed reset to 66 km/h at each case; speed is not guaranteed constant throughout capture. Consecutive live road positions and runner load differ. Separate raster/queue-order tests check visual equivalence of the optimized layers. Do not compare unequal detail or infer causal overall FPS improvement from unmatched road segments. CPU submission metrics do not measure GPU time. Review full CI outputs before additional changes; only consider Vehicle Render if measured benefit justifies complexity. Complete repeatable final baseline/optimized comparison, cache/lifecycle checks, full mission playthrough and owner/real-device acceptance. 60 FPS is a target, not a guaranteed threshold or release claim. See [ROADMAP](../../ROADMAP.md). Legacy and frozen STANCE RUSH remain outside optimization scope.

## Historical performance acceptance notes (alpha.6)

Static analysis, not measured FPS: per-frame world grain and road wear are CPU-heavy; first-use full-resolution pixel readbacks and four wheel overlays are probable long tasks; synchronous music generation can stall input; repeated collision projection wastes work.

Implemented: wheel overlay generation bounded to 384 pixels on longest side (original vehicle body remains full resolution), reuse player collision position within tick and refresh after side impact, skip invisible traffic draw. Shared lowpass effects and one 78 BPM soundtrack at 22050 Hz (four-bar loop, reused across difficulties). Garage hidden labels now obey hidden attribute. Unified green LCD with unframed 2x2 indicators at all breakpoints.

Next: capture p50/p95/p99 frame time, long tasks and memory; prewarm image analyses before first drive; move audio synthesis and wheel processing to Worker or prebuilt assets; batch/cache road textures with quality presets; consider fixed-step simulation with interpolated rendering after collision regression tests. Do not change driving balance or impose FPS cap without testing.

## Alpha.14 warm-up
Reference drive awaits rare traffic load and decodes vehicle images before the first simulation frame. Prepares wheel masks/road tone, shadow footprint/bounds, collision silhouette, and sprite silhouette. Dense fine-pointer desktops also prebuild 15 quantized fog levels for vehicle sources. Uses weak caches and yields between assets/levels. Selecting a car prepares its sources before switching. Startup time and memory may increase; does not guarantee steady-state FPS. Inspect `CrimeRushCacheWarmup.report()` and compare ?perf=1 before/after. No visual browser or Mac benchmark yet.

Alpha.15: constant wheel tint baked into cached overlay frames instead of per-draw Canvas filter. Distant/small traffic wheel overlays skipped (28px height, fog depth 650); player retained. Soft shadow gradient cached in two 128px textures instead of recreated each draw. No physics changes; Mac FPS unmeasured. Glass HUD and 16px telltales updated separately.

## ENGINE 2.0 Lighting stabilization

Dedicated CI capture `lighting-performance`: both T1 models, clear night OFF/LOW/HIGH and storm OFF/HIGH, same 864×432 render target expected (actual dimensions reported), speed 66, world section 14000, 45-frame warm-up and 120 measured frames. Reports p50/p95/p99 frame times, render/simulation p95, road-light CPU submission p95/mean, active beam frames, adaptive quality and unchanged cache revisions. Baseline OFF is opt-in with command off, not the historic atmospheric pool. This does not measure GPU time or prove mobile hardware performance. Compare like-for-like weather/model/quality before setting a numeric release budget. CI integrity checks are not FPS acceptance. Results pending until the artifact is produced and reviewed.

### Pixel-art road light budget (candidate)

Shared depth sampling reduces two-lamp `project`/roadBounds calls from 42 to 13 per active frame; gradient creation from 2 dry / 4 wet to 1; gradient stops from 42 dry / 84 wet to 13; polygon fills from 12 dry / 14 wet to 6 dry / 8 wet. Direct path emission avoids temporary ribbon arrays in the draw loop; zero strength returns before geometry. These are operation counts from the old/new code and new unit assertions, not elapsed-time measurements. Existing paired performance capture remains the benchmark. Wet ribbon now reuses the main gradient and three bands may appear more stepped; visual acceptance is required. No FPS claim before CI data.

### Confirmed pre-simplification baseline

CI `46287253153` (`ff27535`) PASS, 10 scenarios, quality 1, stable mask cache. Clear night OFF/LOW/HIGH approximately 60 FPS for both T1; storm OFF/HIGH Master White 57.60/56.25 FPS, Yaichnitsa 58.07/56.69 FPS. Active road-light CPU submission P95 0.2 ms; storm HIGH frame P95 33.3 ms for both. The effect is not a demonstrated bottleneck on this runner; simplification is motivated by bounded work and maintainability. Compare optimized benchmark before asserting a measured improvement. Identical low/high emission canvases now shared (independent masks/commands unchanged); browser test checks texture count and distinct-lens fallback. No GPU/memory-device benchmark claimed.

### Feature freeze
The simplified projection browser suites step passed on run `46287858093`; release verification was not complete at inspection. Texture-reuse run `46288127135` model/catalog passed, browser/release pending. The baseline result remains the only measured comparison available at freeze; optimized performance reports are not yet available. No measured speedup or 60 FPS guarantee across devices is asserted. Continue only with acceptance and bug fixes; additional lighting features are outside V1.

### Measured simplified projection — run 46287858093 (93749a1)

Full CI/release PASS. All 10 cases quality 1, cache stable. Active road-light CPU P95 0.1 ms vs baseline 0.2 ms (timer precision limited). Clear FPS: Master White OFF/LOW/HIGH 60.00/59.51/59.51; Yaichnitsa 59.51/59.02/60.00. Storm OFF/HIGH: Master White 52.56/51.43; Yaichnitsa 52.17/50.71. Storm high frame P95 33.4/33.3 ms. Baseline OFF also faster than current OFF, so runner/world-render variation is a confounder; overall FPS improvement not demonstrated, no causal regression assigned to lighting. Simplification is retained for bounded work and maintainability; real-device visual/performance acceptance and final texture-sharing CI remain open. No universal 60 FPS claim.

## Integrated native mission acceptance (candidate)

Use the actual existing T1 mission (garage/departure/drive/result) rather than a separate performance scene. The browser smoke records 45 warm-up and 120 measured frames for clear day, rain evening and clear night with four traffic cars. Master White desktop 1280×900; Yaichnitsa mobile-emulated landscape 844×390 DPR1, touch. These are different model/viewport scenarios, not a controlled model or device comparison. Weather timeline held at selected time during capture, normal drive clock continues. Record FPS, frame P95/P99, render/simulation P95, road-light CPU, quality and canvas size in native-mission-performance artifact. No absolute FPS threshold, real mobile hardware benchmark or six-minute endurance claim. Fix native departure runtime ownership: release on completion, cancellation or load failure; verify one open/one disposal in actual parent mission. No gameplay balance changes. Results pending CI.

### Latest laboratory evidence (d098b52, run 46297633186)

Browser/release overall FAIL: native-mission-browser timed out waiting for garage start, so no integrated mission measurements and release skipped. Other 15 browser suites PASS. Lighting: clear night White OFF/LOW/HIGH 59.51/58.54/58.54 FPS; Yaichnitsa 59.02/58.54/58.54. Storm OFF/HIGH White 51.43/50.71; Yaichnitsa 51.80/50.00. Active road-light CPU P95 0.1 ms. Suspension static/full White 59.50/58.54 FPS, Yaichnitsa 58.54/58.54, full suspension P95 0.2 ms on both; full render P95 14.6/14.5 ms. All these captures 120 frames, 864×432 DPR1, quality 1. Not a controlled real-device comparison and not a 60 FPS guarantee. Fix garage loader dependency blocker before interpreting mission performance.

## Integrated T1 mission — verified results (1155d90)

All three CI groups PASS: [unit](https://github.com/eznzz/crime-rush-engine/actions/runs/46298577855), [catalog](https://github.com/eznzz/crime-rush-engine/actions/runs/46298577868), [browser/release](https://github.com/eznzz/crime-rush-engine/actions/runs/46298577880). [Raw measurements](https://github.com/eznzz/crime-rush-engine/actions/runs/46298577880/artifacts/15325167156), Chromium 159.0.8154.6, 45 warm-up / 120 capture frames, four T1 traffic cars, quality 1, DPR1. Weather timeline held during each capture; normal road movement. White desktop viewport 1280×900 raster 758×432; Yaichnitsa emulated touch landscape 844×390 raster 864×432. Different model/viewport configurations; not a controlled device comparison.

| Model / scenario | FPS | Frame P95 / P99 ms | Simulation P95 ms | Render P95 ms | Road light P95 ms |
|---|---:|---:|---:|---:|---:|
| White clear day | 49.66 | 33.4 / 33.4 | 0.4 | 17.5 | 0 |
| White rain evening | 45.57 | 33.4 / 50.0 | 0.3 | 17.8 | 0.2 |
| White clear night | 57.15 | 16.8 / 33.4 | 0.3 | 15.0 | 0.1 |
| Yaichnitsa clear day | 52.56 | 33.4 / 33.4 | 0.4 | 17.8 | 0 |
| Yaichnitsa rain evening | 43.90 | 33.4 / 33.5 | 0.4 | 18.9 | 0.2 |
| Yaichnitsa clear night | 54.55 | 33.3 / 33.4 | 0.4 | 15.1 | 0.1 |

Measured rendering dominates simulation CPU; light projection is small. Stable 60 FPS is not demonstrated, no physical mobile benchmark or GPU timing. Do not expand the renderer just to chase a synthetic number. Browser mission test passed real garage/departure, both models, actual travel, AUTO and accelerated outcome routing. Full six-minute uninterrupted user playthrough remains required for owner acceptance. Latest visual captures used DOM screenshots that may be overlapped/clipped by lab layout; switch acceptance captures to the backing Canvas PNG, and collect mission frames too. This is an evidence-only change, no runtime or balance modifications.

## ENGINE 2.0 performance optimization — road grain candidate

Reference: verified `1155d90` integrated mission data above; current evidence commit `fcb5464` unit/catalog/browser suites PASS, release pending at inspection. Extend existing capture fields with landscape, painter, layer count and grain CPU submission P95/mean (where applicable). First candidate caches six exact Float64 deterministic hash samples per asphalt grain in world-space rows, maximum 320 rows × 12 samples × 6 × 8 bytes = 184,320 bytes of numeric payload, excluding Map/array overhead. No change to projected coordinates, density, color, alpha, draw order or viewport. Active native T1 only, Legacy still computes original values. Cache stores only invariant randomness, never camera projection or weather. Do not change adaptive detail rules. Benchmark within each actual mission: each fixed weather state gets baseline and optimized 45 warm-up + 120 capture frames; counterbalanced order across models, record start/end world distance and quality. Consecutive live segments are not identical camera poses and runner CPU/GPU conditions vary; not a controlled same-frame FPS proof. Separate frozen-world raster equality assertions compare the actual road grain layer, including nonempty pixels and cache bound; these are after live timing to avoid readback affecting captures. No claimed FPS increase until CI data is reviewed. Further optimization only if stage measurements justify it; preserve Legacy, original assets and frozen STANCE RUSH.

### Sky & Atmosphere — exact palette reuse (candidate)

Previous grain commit `9e42152` unit/catalog PASS, browser/release and actual benchmark still pending at inspection. Do not infer a grain speedup. Native T1 only: cache gradient row colors keyed by exact H/horizon/top/bottom/ground colors, LRU maximum 24 entries; original fillRect coordinates, order, alpha, cloud motion, sky blending and weather timeline preserved. Existing callers default to uncached draw/animate. Static analysis: at 432px height/183px horizon, each full backdrop computes 124 colors (61 sky + 63 ground), each endpoint 61 colors; a cache hit removes all these color mixes, not the fillRect calls. No new textures or resolution changes. Report sky P95/mean. Benchmark 18 live cases: baseline (both caches off), grain-only, optimized (both), order reversed by model, fixed weather but consecutive road positions differ. Compare grain-only vs combined to isolate candidate approximately; verify quality/distance before interpreting. Unit command parity, exact color invalidation/eviction and actual full sky pixel parity at eight scripted positions for each model. CI and measured gain pending; retain only if warranted. No changes to STANCE RUSH or Legacy rendering path.

### Wet Surface & Rain — exact sample reuse, benchmark repair

Grain `9e42152` all CI PASS (46300117097), six nonempty raster comparisons identical. Clear day grain mean White 2.156→1.512 ms at quality 1, Yaichnitsa 1.821→1.414 at quality 1; night Yaichnitsa 1.471→1.109 at quality .75. Overall FPS mixed; different distances and scene complexity prevent causal FPS claim. Sky `c408767` unit/catalog PASS, browser FAIL (46300374823): benchmark coasts until distance stops increasing, before parity and second model; release skipped. Partial White clear-day quality 1 baseline/grain/combined FPS 43.90/48.98/51.80; sky mean 2.744/2.477/2.043 ms, landscape P95 17.4/15.1/14.5 ms, but sequential world segments differ. Rain quality changed 1/.75/.5, invalid comparison. Fix benchmark: reset native mission speed to 66 km/h and initialize player motion at each case, force full detail only for explicit capture windows, ordinary adaptive policy unchanged. Retain actual travel assertion. Native wet patches cache exact Float64 hash rows (64×5×9×8 = 23,040 bytes numeric payload), bounded 320 patch colors invalidated by exact sky/road color pair. Unchanged polygon positions, density, alpha, palette and order; Legacy default uncached. Measure wet-road CPU and rain/glass draw separately; do not alter rain particles yet. 20 captures (four modes in rain, three otherwise), 16 additional wet-layer raster comparisons including dry and wet. New CI required; no measured wet improvement claimed. No game changes.

### World Scenery — early verge rejection (candidate)

`11a742d` wet optimization unit/catalog PASS; browser/mission measurements still pending at inspection. No measured wet/sky gain claimed. Native T1 grass verge only: skip rows strictly beyond existing q=.085 visibility threshold (both projections use q=1/(1+z/155); retain one extra row), reject invisible depth/seed before route/layer/fuel/crossroad checks, cache route reference for this call. Original final q test, grass density, geometry, draw order and fog remain. Legacy default path unchanged. Add verge CPU P95/mean. Existing 20 captures retained; two additional clear-day `all` cases enable scenery culling, compare with `optimized` (grain+sky+wet). Not identical driving positions; report actual quality and distance. Add actual isolated verge pixel and queue-order parity at four world positions per model. No new textures, resolution reductions, changed draw distance or gameplay. Results pending CI; further work depends on measurements.
