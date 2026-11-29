# ENGINE 2.0 — Lighting runtime and world integration

Status: feature-complete candidate for the approved simplified V1 scope; experimental opt-in on reconstruction/t1-library-paths. Stable is gated by final CI and owner visual/performance acceptance. This is a current technical contract, not visual acceptance. See root ROADMAP for chronological CI history.

## Ownership and order

Vehicle data: LIBRARY T1 vehicle.json Lighting Passport V1 in immutable original 600×256 coordinates. The profile in vehicles/standards/t1.json mirrors vehicles/catalog.js. No generated masks in JSON. rearRed inherits historical views.brakes. New amber masks own color-selected pixels within calibrated regions; historical rearRGBA remains byte-identical and is used with opt-in off. Low/high share a visible lens but have independent buffers. FrontPosition/reverse are explicitly excluded from current T1 V1 emission: no separately identifiable lens in the original artwork. Passport channels remain available for future verified calibration.

Engine: vehicles/lighting-runtime.js owns commands and blink phase, lighting-masks.js builds sparse masks, t1-r13/drive-preview.js caches cropped RGBA textures and anchors. World: world/road-light-projection.js samples the current road projection, clips to carriageway, draws before upright depth queue. No per-frame image reads or mask generation. Legacy atmospheric pool remains on the opt-out path.

## Atmosphere contract

One CrimeRushAtmosphere snapshot is read by the renderer. AUTO opt-in consumes headlightStrength in [0,1] or falls back to headlights boolean; only low beam is selected. Position and low lens alpha fade with strength; braking retains full alpha; turn phase is independent. Manual low/high ignore AUTO strength. Legacy state retains boolean semantics.

Road contrast = 1 - ambient * ambientContrast; rain transmission = 1 - precipitation * rainLoss; per-depth transmission = 1 - CrimeRushFog.opacity(distanceFromLamp, fog). Wet reflection is a narrower art-directed ribbon scaled by wet, reusing the same longitudinal gradient, not a physically accurate reflection or per-puddle simulation. Fog/precipitation reduce light contribution; no volumetric scattering. Existing wetness, time and weather controllers remain authoritative. All coefficients provisional.

## Test stand and gates

Driving Lab: choose a native T1, enable independent road lighting, choose OFF/POSITION/LOW/HIGH/AUTO and time/weather. Smooth checkbox enables 5-second transitions. Default mode off; selection resets experiment. Vehicle Lab has separate lens opt-in. No game rollout.

CI: model/catalog, mobile/desktop browser, mask parity + every calibrated region nonempty, emission locality + premultiplied brightness, mirror/brake/flash, road geometry and atmospheric raster comparisons. Artifacts lighting-mask-review, lighting-emission-review, road-light-projection-review contain original/actual renders and reports. A green CI is necessary but not visual approval. Remaining: owner review for all calibrated sections, paired lighting performance review, full release verification and explicit approval before Stable/main. Unidentifiable position/reverse are excluded from current V1 emission and are not blockers.

## Stable acceptance checklist

- Automated: all model, shared catalog, browser, standalone-engine and release steps pass on the same commit. Prior individual successes are evidence, not a release verdict.
- Performance: dedicated `lighting-performance` JSON, two T1 models, identical viewport/section/speed, clear night OFF/LOW/HIGH and storm OFF/HIGH, 45 warm-up + 120 measured frames per case. Report p50/p95/p99 frame time, simulation/render p95, road-light CPU submission p95/mean, active frames, max beams, adaptive quality and cache revisions. Road-light timings are CPU-side Canvas submission, not GPU time. OFF means opt-in enabled with lamp command off (no legacy pool). Tests require valid samples, two active beams when on, no beam when off, and unchanged mask revisions; no absolute FPS gate until comparable measurements are reviewed.
- Manual owner acceptance: compare original and mask overlays for every calibrated view, inspect amber/rearRed separation, low/high intensity, brake priority, mirrored signals and suspension, road clipping and dry/wet/fog transitions in real Driving Lab. Do not synthesize frontPosition/reverse on these T1 originals. Revisit only with authoritative artwork or calibration evidence. World-object lighting is explicitly outside the owner-approved V1 scope, not an acceptance blocker.
- Release: review desktop/mobile hardware performance and visual evidence; no production enablement, stable tag or main merge until explicitly approved.

## Pixel-art simplification (current optimization candidate)

Target is readable stylized light, not physical simulation. Keep individual calibrated lens masks, cached emission, low/high range and one ground light pass. Both headlights share 13 road slices (12 intervals) and one gradient; three nested bands per lamp, plus one wet highlight per lamp only when wet. OFF/zero strength skips projection. No per-pixel world illumination or shadow casting. World-object illumination is deferred beyond Lighting V1 by owner approval; no physical ray tracing, dynamic headlight shadows, volumetric light or physical reflections in V1. No deletion of existing modules. Visual comparison of the coarser bands and the reused wet gradient is required. Algorithmic operation counts are not measured FPS; compare the existing CI benchmark on both commits before declaring performance accepted.

## Approved V1 scope and remaining work

The owner approved simplification on 2026-11-29. The release scope is visible calibrated vehicle optics, cached emission, stylized low/high road pools and lightweight AUTO/day/night/weather modulation. Preserve legacy and existing asset geometry. Low/high retain independent commands and mask buffers but reuse one immutable cached emission canvas when pixel indices, alpha and RGB match; distinct lenses still get distinct canvases. No additional lighting systems without a concrete gameplay need. Remaining gates: compare before/after performance and visuals, review every calibrated section, full same-commit regression/release and owner approval. Do not infer new emitters from ambiguous artwork. No automatic main merge or production activation.

## V1 feature freeze — 2026-11-29

Development scope is closed at implementation commit `e747af6`. All 20 native T1 source views were rechecked for independently identifiable position and reverse lenses. Neither can be distinguished reliably; those channels stay empty. Existing rear red position/brake behavior and calibrated amber sections remain; no fabricated white reverse light or conversion of decorative reflectors into emitters. This source review is not owner approval of rendered masks. No changes to source WebP, geometry, individual passports, runtime or gameplay in this closure documentation commit.

Evidence: baseline `46287253153` full PASS; simplified projection `46287858093` model/catalog and browser suites step PASS (release step not completed at inspection); identical lens texture reuse `46288127135` model/catalog PASS, browser/release running at inspection. The final documentation-only commit has no executable changes; record the final same-commit CI as a separate release gate. Compare optimized timing reports when available; no measured speedup claimed. Artifacts on the final successful run must be checked visually in Vehicle Lab and Driving Lab. No production enablement, main merge or stable tag without explicit approval. Only defects in the accepted V1 scope should be fixed before release; further lighting features are deferred.

Follow-up evidence: simplified projection run `46287858093` completed full CI/release PASS. CPU road-light P95 decreased from 0.2 to 0.1 ms on the CI runner, but whole-frame storm FPS also decreased with lamps off; no overall speedup claim. See PERFORMANCE.md for exact measured rows. Final texture-reuse and documentation CI were pending at inspection; owner visual acceptance remains open.

Final code evidence: identical headlamp texture reuse `e747af6` passed all CI groups including [browser/release](https://github.com/eznzz/crime-rush-engine/actions/runs/46288127135); the subsequent freeze evidence commit `9e74252` also passed all groups ([browser/release](https://github.com/eznzz/crime-rush-engine/actions/runs/46288440699)). Functional scope remains closed. Owner visual acceptance and production rollout approval are separate and remain open.
