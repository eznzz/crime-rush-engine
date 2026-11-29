# CRIME RUSH ENGINE — approved architecture target

The target separates ENGINE (reusable core, clock, state, assets, renderer, vehicle/scene/mission runtimes, physics, world, gameplay, audio, input, storage and UI), LIBRARY (canonical assets, registry, Vehicle Lab Standard, presets), Sandbox/Labs and reference missions (clients), and STANCE RUSH (game composition).

Dependencies: applications -> ENGINE and LIBRARY; ENGINE must never depend on STANCE RUSH. LIBRARY provides data, not game state. Legacy and Vehicle Lab are transport families with shared engine-facing contracts. Vehicle Lab types T1/T2/T3 are independent geometry profiles; only T1 is enabled. Keep Alpha Physics stable and experimental physics opt-in. Per-instance state, resource lifecycle, fixed simulation step and migration of global scripts are target requirements, not completed features.

Migration gates: all three CI groups on the same SHA; five legacy pairs and reference/beta missions preserved; published WebP bytes unchanged; no unexpected 404s; portable releases verified; owner approval before merge. See ROADMAP.md for ordered stages.
