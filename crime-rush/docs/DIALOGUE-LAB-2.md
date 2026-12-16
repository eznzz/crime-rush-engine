# Dialogue LAB 2.0 — native test-drive candidate

Base: Dialogue V3.7, PR #376 merged on owner approval and exact HEAD all three PASS, runtime main 8cf60aa753151b374d716ae23186f207c1dd1dd5. This separate package is pending CI and visual approval.

Entry: Vehicle Lab → Test drive → Dialogue LAB in the existing navigation bar. No additional iframe or mock dialogue DOM. The configuration window opens inside the existing native test-drive viewport. Production missions and regular preview do not expose fixture APIs.

- Independent NPC/player from the current front-portrait catalog, 1–8 choices in the welcome/follow-up menus, Standard / Overflow / Stress. Extra answers loop into the follow-up menu; 1 choice is exit-only.
- Welcome/cycle/exit, refuel/repair with successful or cancelled transaction, full-tank refusal, shop, inventory, existing call/SMS.
- Each launch creates a separate in-memory wallet and bounded service amounts. No live fuel/condition, inventory or balance writes. Use the existing native view, dialogue model, HUD, inventory and phone.
- Reopen Dialogue LAB to close the current fixture and view its last-frame geometry; reset defaults, rerun and export diagnostic JSON. Stress failures are diagnostic findings, not a claim that all extreme text fits.
- Current viewport and fullscreen belong to the existing test drive. The old Roadside Dialogue LAB remains available with its 134 manual calibration controls, viewport presets and existing screenshots. Direct full PNG export, exhaustive cross-portrait and animation/overflow acceptance remain separate follow-up work. Existing Phone/SMS look is unchanged.
