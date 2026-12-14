# LAB Visual Standard v1

## Active Roadside contract — 13.12.2026

Roadside Driving LAB starts stationary 2000 world units before selected site with native manual motion active. Five types or automatic generation, starting seed and vehicle settings, repeatable respawn, distance/speed indicator, pause and canvas PNG. Calibration and direct seek are optional collapsed diagnostics. CI covers real acceleration, movement, respawn, PNG and seven service contexts via diagnostic seeks; complete unaided approach/stop/service/exit and reverse remain unaccepted. Full shared workspace/style unification remains 2.14.

## Active transport integration — E.14

Vehicle LAB uses `vehicle-workspace.js` and `vehicle-editor.js`; Driving LAB uses its own `vehicle-editor.js` over the shared Renderer. Canonical globals: CrimeRushVehicleRenderer, CrimeRushVehicleRuntime, CrimeRushVehicleWorkspace, CrimeRushVehicleZip. Public compatibility aliases, persisted record keys and historical HTML redirects remain. E.13C legacy implementation retirement passed full CI; E.14 changes require fresh CI. This does not complete the separate 2.14 workspace or physical-device acceptance.

---

## Earlier standard and historical record

The active Roadside contract supersedes inconsistent historical implementation statements below.

# LAB Visual Standard v1

Applies to active ENGINE laboratories and mission menu, not to frozen games. Use the shared BeetlePixel font and existing engine UI palette, dark panel backgrounds, square pixel controls, focus indicators, labelled collapsible sections and semantic controls. Common visual layer: engine/ui/lab-workspace.css, opt-in data-cr-lab. Section links open the associated panel without resetting its values or runtime. Keep raster preview pixelated, preserve original aspect and avoid page overflow. Touch targets at least 44 CSS pixels; editors and gameplay remain landscape-first per MOBILE-PLATFORM-STANDARD.md. Menus can be portrait. Vehicle Lab and calibration share one workspace, Scene Lab edits compositions, Driving Lab controls the actual road runtime and its diagnostics. The sandbox garage and drive launch gameplay, not editors. JSON tools remain in editors only. Preserve all existing field IDs and working copies; do not introduce alternative rendering or physics. New LAB screens must use the same standard. Review via ../acceptance/ before release. Auxiliary Road editor remains until its remaining advanced settings are migrated. This document is a design contract; not certification of visual or device acceptance.
