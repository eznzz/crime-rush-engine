# ENGINE / LIBRARY — Mobile Platform Standard v1

Mobile support is a mandatory release gate, not a game-specific enhancement. Every new ENGINE module, editor, resource preview and game integration must implement a responsive layout from the start. STANCE RUSH and Legacy remain frozen; do not copy or modify their adapters to fix the platform.

## Two display contracts

- **Workspace / editor:** platform navigation, Library, Sandbox, Vehicle Lab, Scene Lab, Road / Atmosphere Lab, Driving Lab, Mission Lab. Both portrait and landscape work; the page scrolls vertically, forms reflow, previews retain their aspect ratio or use the renderer's approved crop. No global overflow-x hiding, CSS zoom or desktop-only forced rotation. Portrait road/drive previews retain a usable minimum frame height; expanded mode occupies the available dynamic viewport and retains an accessible exit.
- **Runtime / mission:** full-viewport garage and drive use the existing landscape orientation gate, input clear and pause/resume behavior. Mission host sizes its iframe to the available viewport; menus, dialogue, result and cinematic screens fit without horizontal scrolling. A landscape-only scene may display the orientation prompt on touch devices; editors themselves must never be blocked. Road Lab previews deliberately do not activate the game's landscape gate.

## Integration contract

The shared stylesheet is `crime-rush-library/support/mobile-platform.css` (no JS, game dependency or asset duplication). Include it after page-specific CSS and opt in on the document root via `data-cr-mobile="workspace|editor|mission|garage|drive"`. Use a single viewport meta with width=device-width, initial-scale=1, viewport-fit=cover; do not disable zoom. For shared runtime entrypoints, scope opt-in to the new native paths, not Legacy or existing game integration. New native integrations must explicitly adopt the contract. Use CSS media queries for viewport and pointer capabilities, safe-area insets, 100dvh with 100vh fallback and minmax(0,1fr) for shrinking grids. Do not change logical Canvas dimensions, physics, camera/projection, calibration, asset bytes or game balance to solve CSS layout. Maintain pixel-art sampling and existing renderer aspect/crop policy.

Interactive workspace controls target at least 44 CSS px in height; driving buttons at least 44 x 44 where enabled. Keep actions reachable, editable fields selectable, native scrolling functional, keyboard focus visible, touch controls independent of HUD and safe areas. Compact decorative HUD indicators are not touch targets. For resource editors, preview, selection, editing, import/export, error/empty states and confirmation dialogs must work at mobile sizes. Do not assume touch from screen width alone or treat emulation as physical-device acceptance.

## Required regression matrix / definition of done

- Automated Chromium and WebKit touch emulation: 320x568, 390x844, 568x320, 844x390 CSS px; add tablet and desktop checks for changed layouts. No page horizontal overflow, no unreachable primary controls; portrait editor and landscape preview, resize without reload, safe-area and expanded preview exit. Existing browser suites, native mission tests and standalone ENGINE smoke must remain green on the same commit.
- Physical iOS Safari and Android Chrome: portrait/landscape, notches, browser toolbar changes, touch/scroll, fullscreen/fallback, virtual keyboard, editable fields, multi-touch steering/pedals, rotate/pause/resume, mission garage and result. Both T1 models in an uninterrupted 360-second normal mission; record device, OS, browser, SHA, screenshots and issues.
- Resource and derived game PRs: specify the layout contract, test changed entrypoints at mobile and desktop widths, attach evidence for changed visuals, preserve approved artwork and gameplay. If a resource is usable only on desktop, document the explicit owner-approved exception before release. Never claim stable or physical acceptance on CI alone.

Status of this change: implementation and new automated checks submitted; CI and manual visual/device review pending.

The native mission browser regression also exercises the small-landscape garage button geometry, portrait orientation prompt, mobile steering/pedal clearance above the HUD and orientation pause/resume. Manual Lab mode must not reserve space for its intentionally hidden HUD.
