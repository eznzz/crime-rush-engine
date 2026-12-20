# ENGINE / LIBRARY — Mobile Platform Standard v1.3 — Landscape First / HD Minimum

Mobile support is a mandatory release gate, not a game-specific enhancement. Every new ENGINE module, editor, resource preview and game integration must implement a responsive layout from the start. STANCE RUSH and Legacy remain frozen; do not copy or modify their adapters to fix the platform.

## Mandatory HD admission

The [HD Display Standard](HD-DISPLAY-STANDARD.md) (HD-STD-01) is mandatory for all ENGINE and LIBRARY entrypoints.

Mobile layout and orientation requirements apply only after successful HD admission.

Functional support below HD-STD-01 minimum requirements is excluded.

Legacy, compatibility, standalone and integration routes must not bypass HD admission.

The shared display gate remains the sole owner of HD admission logic.

## Two display contracts — owner approved

- **Navigation and catalog only (workspace):** platform main menu, ENGINE SANDBOX menu, LIBRARY menu/resource catalog and Mission Lab mission-selection menu. Both orientations are permitted. These are navigation/list pages, not working previews.
- **All active working screens (landscape):** Vehicle Lab (including calibration), Scene Lab, Road / Atmosphere Lab, Driving Lab, garage, drive, mission host from launch through dialogue, animation, cinematic, result and exit. Any future playable, rendered or editing scene follows the same rule. On a mobile touch device in portrait the original STANCE CRIME / STANCE RUSH animated **ПОВЕРНИТЕ УСТРОЙСТВО** prompt covers the screen and blocks interaction; desktop mouse/keyboard users are not forced to rotate. This is a prompt, not an attempt to force OS rotation. On return to landscape restore the same state without reload, preserve manual pause, clear held inputs, freeze simulation and time-based scene/vehicle animations while blocked, pause playing cinematic video and resume only if it was playing. Menus, HUD and editors still reflow to short landscape screens and retain vertical scrolling where needed.
- The top-level active host owns the single orientation dialog. Same-origin mission and lab iframes inherit host orientation, never their own aspect ratio. No nested duplicate prompt, no iframe bypass. Existing standalone garage/drive use the same gate. Explicit legacy-only tools and the frozen STANCE RUSH project are not redesigned.

## Integration contract

HD admission must complete before mobile viewport bootstrap, orientation handling or initialization of active previews.

Load the existing `engine/core/orientation.css` and `engine/core/orientation.js` on all landscape entrypoints before initializing their previews. The shared stylesheet is `crime-rush-library/support/mobile-platform.css` and the shared viewport bootstrap is `crime-rush/engine/ui/mobile-platform.js`. The bootstrap assigns `data-cr-mobile="workspace|editor|mission|garage|drive"` to native entrypoints, detects the top-level host device, and updates CSS pixel viewport dimensions on resize, rotation and fullscreen. Include the stylesheet after page-specific CSS. Existing explicit legacy and integration exceptions apply only to mobile layout and orientation behavior, never to HD admission. Use a single viewport meta with width=device-width, initial-scale=1, viewport-fit=cover; do not disable zoom. For shared runtime entrypoints, retain existing game integration behavior. ENGINE mission hosts use the landscape gate for every stage, including compatibility mission sequences; explicit legacy-only tools are not redesigned. New integrations must explicitly adopt the contract. Use CSS media queries for viewport and pointer capabilities, safe-area insets, 100dvh with 100vh fallback and minmax(0,1fr) for shrinking grids. Do not change logical Canvas dimensions, physics, camera/projection, calibration, asset bytes or game balance to solve CSS layout. Maintain pixel-art sampling and the original raster aspect ratio.

**Width-first artwork (owner feedback after #392):** the 864×432 road and 864×486 garage/departure canvas use the entire safe width of their actual frame. The canvas remains uniformly scaled and bottom anchored; only overflow above the visible scene is clipped. Keep the dashboard in its own existing row and keep tool buttons, dialogue, inventory and input controls as independent UI. The loading artwork uses the same width-first bottom anchor. Mission host and native test-drive shell must grant their child frame the whole usable viewport; editor preview limits (including 38dvh) must not apply to the full game. Recheck both the loading and ready states. The tests measure the full artwork width and aspect ratio, the clipped field and adjacent HUD, not just the presence of the mobile attribute or object-fit declaration.

Interactive workspace controls target at least 44 CSS px in height; driving buttons at least 44 x 44 where enabled. Keep actions reachable, editable fields selectable, native scrolling functional, keyboard focus visible, touch controls independent of HUD and safe areas. Compact decorative HUD indicators are not touch targets. For resource editors, preview, selection, editing, import/export, error/empty states and confirmation dialogs must work at mobile sizes. Do not assume touch from screen width alone or treat emulation as physical-device acceptance.

## Required regression matrix / definition of done

- Automated Chromium and WebKit touch emulation must comply with HD-STD-01. Use 640x360 CSS px as the minimum landscape functional profile and 360x640 as the minimum portrait profile. Use 844x390 as the primary mobile landscape profile and 932x430 as the large mobile profile, with corresponding portrait orientations where required. Add tablet and desktop checks for changed layouts. Screen dimensions and DPR must satisfy HD admission for all functional profiles. Below-minimum profiles are used exclusively for BLOCK verification under HD-STD-01. No horizontal page overflow or unreachable primary controls; portrait navigation remains usable; portrait editor/mission is blocked with the exact original orientation prompt and input rejected. Landscape editor/preview remains reachable. Preserve rotation without reload, safe areas and expanded preview exit. Existing browser suites, native mission tests and standalone ENGINE smoke must remain green on the same commit. Do not repeat complete gameplay scenarios across every supported resolution.
- Physical iOS Safari and Android Chrome on devices satisfying HD-STD-01: portrait/landscape, notches, browser toolbar changes, touch/scroll, fullscreen/fallback, virtual keyboard, editable fields, multi-touch steering/pedals, rotate/pause/resume, mission garage and result. Both T1 models in an uninterrupted 360-second normal mission; record device, OS, browser, SHA, screenshots and issues.
- Resource and derived game PRs: specify the layout contract, test changed entrypoints at mobile and desktop widths, attach evidence for changed visuals, preserve approved artwork and gameplay. If a resource is usable only on desktop, document the explicit owner-approved mobile layout exception before release. HD admission remains mandatory. Never claim stable or physical acceptance on CI alone.

Status of v1.3: HD-STD-01 is owner-approved. Global HD admission rollout, regression matrix migration, runtime viewport handling and final CI acceptance remain pending.

Physical-device acceptance remains open.

The native mission browser regression also exercises the small-landscape garage button geometry, host-owned portrait orientation prompt, inherited child pause, departure animation freeze, mobile steering/pedal clearance above the HUD, drive pause/resume and result screen orientation. Manual Lab mode must not reserve space for its intentionally hidden HUD.

The rotate-device dialog must use the original BeetlePixel font from the shared `crime-rush-library/support/preview-font.css`, including Vehicle Lab. The browser regression verifies the font face is loaded, not merely named in CSS; no system-font substitution is intended.


### Утверждённый контракт диалогов — ПК / mobile (17.12.2026)
Единый контентный компонент `.cr-dialogue-content`: текст реплики и действия в общей области, одинаковая типографика, отступы и оформление, действия выделены цветом. ПК: текущая и непосредственно предыдущая реплики (до двух, первая — одна). Mobile: тот же компонент, одна реплика по центру, 13px, навигация назад/вперёд по истории; возврат восстанавливает исходный DOM и таймер, не вызывает onNode и не повторяет транзакции. Действия появляются после текста; адаптивно 1–2 столбца. Калиброванный reference и товарные ячейки вне изменения. Утверждение дизайна владельцем не означает PASS CI; проверка runtime и физических устройств открыта.


### Уточнение по приёмке 18.12.2026 (кандидат)
Одна панель реплики, звонка или SMS строго по центру viewport, шрифт 13px. Общая внутренняя рамка и вертикальные отступы 18/14px, crop на внутренней нижней кромке. Предел 260px с адаптацией к высоте экрана; при переполнении прокручивается общий текст и действия. Минимальная вертикальная высота текстовых вариантов и навигации 22px (с переносом длинных подписей), исключение по решению владельца из 44px для обычных управляющих кнопок. Печать — посимвольная, при reduced motion мгновенная; закрытие финальной фразы только кнопкой. SMS и звонок блокируют симуляцию и ввод как обычный диалог. Приёмка физического экрана и CI нового кандидата ожидаются.

### Привязка портретов к внутренней рамке (18.12.2026)
В обычном runtime ПК и mobile кадр персонажа привязан к нижней и соответствующей боковой внутренней кромке: NPC справа, игрок слева. Индивидуальные горизонтальные сдвиги Muscle Bob и ДПС отменены; кадр ограничен выделенной колонкой и не перекрывает текст. Высота кадра, пропорции и выступание головы сохранены. Калиброванный reference и телефонный атлас не изменены. CI и визуальная проверка ожидаются.
