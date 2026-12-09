# Vehicle Standard — T2 Hybrid v1 (draft)

Owner approved the hybrid direction on 2026-12-09. Direct Stable preparation is paused. T2 is experimental until pilot acceptance; T1 remains the working reference and fallback. STANCE RUSH FINAL is immutable.

## Source of truth
One editable high-detail master per vehicle, with separate mesh nodes for body, glass, interior, trim, wheel arches, wheels and lighting. Blender source and GLB interchange; pixel textures and nearest sampling. No requirement for voxel geometry. Preserve original T1 artwork and use it as reference, not as generated output. Pilot: Классика 1 (t1-master-white), then Яичница independently. The pilot must be reviewed against actual original artwork before approval.

## Coordinate and asset contract
GLB uses glTF coordinates: +Y up, +Z vehicle front, +X vehicle left (looking forward); units meters. Origin on ground at longitudinal midpoint between axles. Authoring transforms must be applied on export. Four named hub nodes FL/FR/RL/RR and corresponding neutral ground contacts; front wheels steer, wheels spin independently. Body, arches and lights move together under suspension; wheel contacts remain governed by existing physics. Do not derive physical dimensions from unverified sprite yaw. Existing physical parameters remain authoritative until explicitly calibrated.

Per-model directory vehicles/t2/<id>/:
- vehicle.json: version, stable ID, reference T1 ID, source and texture paths, hardpoints and export recipe references.
- source/vehicle.blend, source/vehicle.glb
- textures/body-uv.png (guide only), body-base.png (neutral paint), body-mask.png (paint region), details.png if needed
- styles/<id>/style.png and metadata
- materials/materials.json, rig/hardpoints.json
- generated/runtime-2d/ (rebuildable only)

UV0: unique, non-overlapping body islands for asymmetric liveries; no mirrored text; documented PNG orientation and island padding. Pilot texture size 512x512 proposed, adjust against visual evidence. PNG guide must not be rendered on vehicle. Color affects paint region only; preserve glass, lamps, rubber and trim. Style overlay uses alpha and must not replace geometry. Export/import round trip must be tested with an asymmetric design. Reject incompatible dimensions and invalid images with useful errors.

## Editor and generation
Vehicle Lab 3D: isolated WebGL/Three.js module, pinned dependency, no 3D dependency in Canvas 2D gameplay. Orbit, materials, UV import/export, hardpoints, light controls, pixel preview and build. Follow LAB Visual Standard and mobile policy. Use fixed camera, lighting, resolution and sampling; export transparent lossless images with independent body, arch and light layers where required by existing compositor. Wheels excluded from body export. No baked road shadow, glow or background. Derive projected hubs and contacts from master; preserve current physics. Validate all generated paths and metadata against existing runtime contract before integration.

Compatibility target: 600x256 RGBA, anchor (300,240), reference height 199 px. Ten T1 view names and target angles: side-90 nose left; front-00, front-turn-01/02 (0/3/6 degrees); rear-00, rear-turn-01..05 (0/3/6/9/11/15 degrees). Angles are target presets, not certified measurements. Existing mirrored assembly cannot blindly mirror asymmetric liveries: generate explicit opposite-side views when required and adapt shared renderer only after compatibility tests. Do not distort geometry to force agreement. Record source hashes, recipe version and tool versions; test reproducible output in pinned environment.

## Acceptance gates
1. Actual master GLB and UV with editable source, recognizable silhouette against original T1; owner visual review via Pages.
2. Orbit, paint isolation, asymmetric PNG round trip, wheel/arch/light separation.
3. Generated views, alpha, anchor, hardpoints and repeatable build; compare T1 and T2 side-by-side.
4. Opt-in shared Canvas 2D integration for garage, drive, mission, Driving Lab; no physics rewrite or T1 deletion.
5. Second model independently validates contract; mobile/desktop regression and archive checks. Existing Road/Atmosphere parity, frozen isolation and two normal 360-second drives remain outstanding release gates.
6. Stable only after explicit owner approval. Future live 3D runtime is out of scope.

No claim that a model, editor or generator exists merely because this draft is committed.

## Revised geometry policy — owner decision 2026-12-09
The previous low-poly geometry requirement is superseded. R3–R6 procedural approximations are not accepted masters. Build a detailed surface model from the owner's VAZ-2101 side/front/rear/top drawing, using VAZ-21011 only as a secondary surface reference and T1 as a game identity reference. Preserve curvature, stamped panel lines, roof and pillars, arch contours, chrome trim and lamp profiles. Use sufficient topology/subdivision for smooth accurate surfaces; no arbitrary polygon cap. Geometry acceptance is performed in neutral clay render and orthographic overlays before pixel styling. A pixel effect is produced by texture sampling, palette/shading and render resolution, not by decimating the master. The approved concept is the appearance target, not a dimensional drawing. A later optimized derivative may be made only if silhouette and appearance are preserved. Keep editable source, UV paint masks, separate wheels/lights/plates, original BeetlePixel, US 2:1 plate standard, and Canvas 2D runtime boundary. No exact reconstruction claim without measured overlay evidence and owner acceptance.
