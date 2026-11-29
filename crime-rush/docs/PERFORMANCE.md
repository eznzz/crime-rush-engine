# Performance acceptance notes (alpha.6)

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
