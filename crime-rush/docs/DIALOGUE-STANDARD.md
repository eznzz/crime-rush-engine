# Dialogue & Context Interaction Standard V1

## Mobile Dialogue Standard — кандидат на визуальную приёмку

Native Drive, mobile platform contract Landscape First:
- BeetlePixel: реплики 14 CSS px, ответы 13 CSS px, межстрочный интервал реплик 1.35.
- Фиксированная область портрета 88×80 CSS px, исходные пропорции и нормализация непрозрачной области сохраняются.
- Панель минимум 94 CSS px, ширина до 680 CSS px с учётом safe area, зазор 6 CSS px.
- Область реплики высотой три строки, вертикальная сенсорная прокрутка; посимвольное появление с автоматическим следованием за текстом. После завершения печати доступно чтение с начала; длинные реплики не переходят автоматически.
- Ответы и транзакционные элементы вне области прокрутки реплики, сенсорные цели минимум 44×44 CSS px.
- Desktop, магазин, исходные ресурсы, физика и экономика не меняются.
- Реализация: eae7383, 9d34bd6, ee6d95d. Приёмка: Chromium/WebKit landscape 568×320 и 844×390, физические iOS/Android; длинные реплики, свайп, выбор ответа, транзакции, звонок/SMS, поворот и сохранение состояния. До прохождения проверок геометрия остаётся кандидатом.

## Dialogue System Standard — approved (18.12.2026)

**Accepted runtime:** merge commit `34f442445f93554cc91f14d0247c1f5a176d2f28`, PR #397. Unit, Catalog, Browser/Release and mobile browser checks passed on PR head `8f77b1a59e267efc3883b10dfea21b1a64acbdb4`. Post-merge checks remain tracked separately.

### Window sizing and interaction
- **Standard** defines the minimum dialogue-window size.
- **Overflow** defines the maximum size and is the visual reference. **Stress is retired** and must not appear in the acceptance matrix.
- Window height is capped at 260 CSS px, reduced as needed for scene height. Long dialogue and overflowing actions scroll inside the window.
- Dialogue text appears progressively. After generation, the window stays open until the user closes/continues it manually. Keep current and previous dialogue available for rereading.
- Desktop retains the established dialogue geometry and appearance.

### Mobile
- Display exactly one dialogue panel at a time, centered on the actual viewport.
- Use 13px text while carrying over desktop sizing, spacing, borders, inset frame and visual style.
- Preserve progressive text, internal scrolling, and backward/forward history navigation.

### Phone, SMS and character portraits
- Calls and SMS use the same progressive text, scroll behavior, manual closing, sizing limits and visual treatment as dialogue phrases.
- An open call/SMS pauses simulation and blocks drive input for its duration.
- In mobile roadside dialogue, calls and SMS, portraits anchor to the inner bottom sill and the side matching their role: NPC right, player left. Keep the crop within the portrait slot and clear of the dialogue text. Do not apply character-specific horizontal shifts to Muscle Bob or DPS.

### Acceptance and changes
Standard/Overflow, desktop/mobile, both portrait roles, calls and SMS are the acceptance cases. Stress is excluded. This contract is the approved baseline; any change to it requires updating the standard and repeating the relevant checks. Pixel values are CSS pixels unless stated otherwise.

---


## Dialogue UI Standard V1.0 — утверждённая целевая геометрия (15.12.2026)

Эталон: 1024×609, игровая область 1024×496, нижний HUD 113 px. Начало координат в верхнем левом углу сцены, центральная ось интерфейса x=506. Размеры ниже — целевые визуальные значения, не доказательство текущего runtime-соответствия. 

| Элемент | Размер px | X/Y px |
|---|---|---|
| Верхняя панель NPC | 570×64 | 221/185 |
| Текст NPC | 420×42 | 241/196 |
| Портрет NPC, по пояс | 104×132 | 675/116 |
| Нижняя панель игрока | 570×98 | 221/286 |
| Портрет игрока, по пояс | 120×132 | 225/252 |
| Заголовок ответа | 420×16 | 358/308 |
| Кнопки ответа (3 в эталоне) | 113×23 | 358/334, 486/334, 614/334 |
| Телефон | 78×93 | 701/155 |
| Магазин/инвентарь | 570×230 | центр игровой области |
| Карточка товара | 170×128 | отступ 20, интервал 10 |
| Предмет | 48×48 | в карточке, исходник 64×64 |

Межпанельный зазор 37 px. Телефон использует утверждённый атлас 104×124 на кадр, без дополнительного поворота/тени. Портреты используют неизменённые фронтальные спрайты LIBRARY, сохраняют пропорции, обрезаются по пояс, декоративные области не перехватывают ввод. Кнопки: визуальная высота 23 px, реальные сенсорные цели не менее 44×44 CSS px; при необходимости адаптивное расширение, не наложение целей. Длинный текст, четыре и более вариантов ответа, транзакции требуют адаптивного увеличения панелей; не обрезать содержимое. Масштаб относительно игровой области S=min(W/1024,Hscene/496). Анимация: вход 160 ms, печать 25 ms/символ, перемещение первой панели вверх на 64 px за 240 ms, появление ответа 200 ms, замена 160 ms, reduced-motion без анимации. Материалы исходного HUD, не отдельная зелёная тема. Геометрия утверждена владельцем в разговоре; точная реализация и измерительная приёмка остаются открыты.

---

## D.3.5a/b — Inventory Asset Set V1 (15.12.2026)

Владелец утвердил полный набор: аптечка, вода, хот-дог. Предыдущий HEAD [2be6098](https://github.com/eznzz/crime-rush-engine/commit/2be6098ab695cab5d12dc1f090a1b4922c8c0f65) — [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49554658765), [Catalog PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49554658504), [Browser/Release PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49554658487).
- D.3.5a: утверждённая графика сохранена, без повторной генерации. Три вырезанных из исходного изображения предмета, общий runtime-атлас 192×64 (кадры 64×64), прозрачность, единая нижняя привязка, оптимизированная палитра, WebP lossless 2756 байт. SHA256 15073108b7bc29a84093050ba01c56d7ac5e44cb7018a2cfcfe5c0f1b314765c.
- D.3.5b: support/inventory-items.webp зарегистрирован в LIBRARY; manifest 569. CSS-пиктограммы заменены растровыми ресурсами магазина, продажи и инвентаря. food сохраняется как стабильный ID; отображаемое название «Хот-дог», цены 200/100 ₽ неизменны.
- D.3.8: добавлены проверки декодирования, прозрачности, размеров, трёх состояний карточек и названия товара. Новый полный CI и фактическая визуальная приёмка ещё не подтверждены.
- D.3.9: следующий крупный пакет — устранение обнаруженных регрессий, проверка полного CI, визуальная приёмка на desktop/mobile, merge и post-merge CI. Не менять VERSION, оригинальный HUD, физику, калибровки. Автоматические миссионные звонки, использование предметов и постоянное сохранение за пределами текущего V1. Stable publication отдельно.
PR #363. MAIN без изменений.

---

## D.3.6 — Канонический Phone Sprite V1 (15.12.2026)

Владелец утвердил дизайн телефона. Предыдущая контрольная точка [518f64d](https://github.com/eznzz/crime-rush-engine/commit/518f64ddb427cca30a14b0bc36ea2d8be39ebeef): [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49546748333), [Catalog PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49546748132), [Browser/Release PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49546748116). PR #363.

- D.3.6.1: дизайн принят владельцем, повторная генерация не проводилась.
- D.3.6.2–5: исходный дизайн нормализован на общей геометрии, три состояния LCD (call, sms, active), 104 × 124 px каждый. Runtime-атлас 312 × 124 px, 4590 bytes, WebP lossless после оптимизации общей палитры до 48 цветов; одинаковый альфа-канал и корпус, изменения только внутри LCD. LIBRARY support/phone-states.webp, запись в manifest.js, SHA256 803e97d6de12f7a679a14f8f52f97e462870269fa835ca905b0fe350b6c85da1. CSS-макет заменён атласом; переключение background-position 0/50/100%, без дополнительной трансформации и тени. HUD не изменён.
- D.3.6.6–7: браузерная регрессия расширена: загрузка атласа, размеры, идентичность альфа-каналов и корпуса, состояния, результаты звонка/SMS, сброс, скриншоты. Новый полный CI и визуальная проверка ещё не подтверждены.
- D.3.4–5: канонический магазин и предметные спрайты остаются открыты. Автоматические телефонные события миссий ещё не подключены. VERSION и MAIN без изменений. Публикация Stable отдельно.

---

## D.3 — Owner-approved HUD visual language (15.12.2026)

Owner approved sequential NPC/player panels, protruding original portraits, consistent shop/inventory and separate call/SMS formats; explicitly rejected the independent green style. Canonical materials come from existing drive HUD: original LIBRARY support/dash-leather.svg, dash-cluster dark vinyl gradients and #67635a bezel, dash-switches recessed neutral controls, BeetlePixel and #c6bba1 instrument labels. Amber #f4c37d for numerical readouts; green only for existing LCD semantics, not general panel or button styling. Preserve accepted HUD itself. Phone runtime and dedicated store presentation remain pending. D.3 visual and full CI acceptance open.

---

## Dialogue / Economy / Inventory V1 — D.2 acceptance checkpoint (15.12.2026)

PR [#363](https://github.com/eznzz/crime-rush-engine/pull/363), verified functional HEAD [803e263](https://github.com/eznzz/crime-rush-engine/commit/803e26375d6152a85743153eab3ae6c5fdeeeb76). [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49539196603) · [Catalog PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49539196325) · [Browser/Release PASS, 10/10](https://github.com/eznzz/crime-rush-engine/actions/runs/49539196308). The dedicated dialogue-roadside-browser suite passed in 34 seconds: all five roadside contexts, NPC portrait loading, cancellation, paid refuel and repair, purchase, trade, resale, inventory modal and run reset. Expected final balance 3540 ₽, one medkit and one water, verified by browser assertions. Diagnostic paused Lab inventory access fixed; normal driving guard retained.

D.1a/b and D.2.1–4 implemented and automated verification PASS on the functional HEAD above. D.2.5 responsive CSS implemented; dedicated real-device and owner visual acceptance still open (general mobile CI is not dedicated dialogue mobile acceptance). D.2.6 default activation and D.2.7 final merge remain open. Preview via Roadside Lab `?dialogue=1`, select complex and diagnostic fuel stop. Ordinary service menu unchanged. Provisional prices: 5000 ₽ starting balance, fuel 30 ₽/%, repair 50 ₽/% (10% step), medkit/water/food 500/100/200 ₽, resale 250/50/100 ₽, barter one medkit for three water. Inventory 99 per ID, run-scoped, no consumption or persistent storage. No VERSION, physics, calibration or artwork change. This documentation update requires fresh CI; no public Stable publication claimed.

---


## D.1b / Economy & Inventory V1 — 15.12.2026

Owner approved minimal functional services and requested inventory purchases plus future dialogue barter/resale. Candidate opt-in `dialogue=1`: wallet 5000 ₽; fuel 30 ₽/%; repair 50 ₽/% (existing 0.5 condition step = 10% = 500 ₽); medkit 500, water 100, food 200. Prices provisional. Shop purchases add real item counts; current dialogue displays wallet, inventory and quote. Pure economy API `buy`, `exchange({give,receive,money})`, `sell` supports atomic item exchange, removal/addition and resale; no negative stock/balance, max 99 per ID. Dialogue UI for barter/resale is implemented; final pricing remains future work. No consumption, persistence, income or new gameplay survival effects. Existing run reset clears test wallet/inventory; no reset on dialogue close. Ordinary menu unchanged until acceptance. Full CI and live browser tests required; no VERSION change.

---

Status: D.1 foundation candidate, 15.12.2026. Owner requested implementation after approval of ENGINE 2.0.0 / LIBRARY 1.0.0. Existing release versions and accepted runtime remain unchanged; public Stable publication is a separate outstanding gate.

## Responsibility boundaries

ENGINE engine/dialogue owns validated session state, transitions, input lifecycle and DOM/CSS view. Project project/dialogues owns Russian lines, choices and outcomes. LIBRARY owns character sprites, fonts and portrait crop metadata. Existing Roadside service model owns availability and stop geometry; roadside-live owns actual fuel and repair operations. Dialogue must never implement a second fuel, damage or economy model. No eval, script strings, arbitrary actions or HTML from scenario text.

## UI contract

Reference: dark textured pixel-art panels, NPC portrait on right, selected player portrait on left; existing man-front sprite cropped from top, original WebP preserved. Crop metadata normalized, initial 55% height provisional until visual review. Resolve selected character via existing identity/catalog; no hardcoded player. DOM overlay above Canvas, HUD visible. Current and previous message, stepped panel entrance 120–200 ms, text reveal 20–35 ms per character, tap to reveal, automatic player reply transition, previous line shifts upward. Reduced-motion option, keyboard and touch controls, 44px minimum touch target, responsive safe area and orientation guard. No per-frame DOM rebuild.

## Model V1

Schema version 1: id, mode passive/interactive/modal, start, nodes. Nodes have speaker (character ID or $player), text, and exactly one of next, choices, transaction, end. Choice requires optional capability; IDs and targets validated. Modal transaction uses explicit success/cancel/unavailable targets. Session snapshot carries revision; stale buttons cannot commit twice. Action adapters are synchronous and trusted; validate current context and actual amount immediately before execution. Currency and prices are owned by the economy adapter, not the dialogue model; no liters or changes to existing repair increments. Session history bounded, cleanup on close/reset/blur/orientation or context loss. Current foundation exposes result amount and unit; future view formats localized templates without innerHTML. Adapter returns actual applied amount in display units; input quote and execution must use the same normalized step and unit.

## Fuelman first scenario

At the existing stationary service prompt: greeting, refuel / service / shop / leave. Player reply precedes amount selection. Confirm invokes existing fuel/repair operation, cancel changes nothing, unavailable returns to menu. Menu retains context; full tank and unavailable services require clear feedback. Shop supports configured purchases, resale and barter in the opt-in mode. Goodbye closes and releases input. Service availability remains authoritative; no new access zones. Modal preserves current mission clock and traffic/weather policy; existing input guard remains active. No new pause semantics.

## Delivery

D.1a: pure graph model, Fuelman scenario and unit CI (this PR). D.1b: portrait resolver, DOM/CSS view, text animation, adapter and active native Drive / Roadside Lab integration; verify actual character selection and unit conversion. D.2: Scene Lab preview, all five complex configurations, actual browser transactions and keyboard/mobile safety, visual acceptance. Future passive telephone and interactive driving dialogues share model; no new gameplay content in foundation. Existing mission dialogue stage remains unchanged until explicit integration. No new VERSION bump or publication.


### Адаптивные текстовые варианты взаимодействия — эксперимент
Единый runtime для ПК и мобильных: текстовые действия без индивидуальных рамок и заливки, максимум два столбца; длинная фраза, не помещающаяся в половину доступной ширины, занимает отдельную строку. Новые подписи — до трёх коротких слов; существующие длинные подписи безопасно переносятся. Выравнивание по началу текста, сенсорная область не менее 44×44 CSS px, мобильный шрифт 13 px. Нативные button, фокус и disabled сохранены. Товарные ячейки, шкалы, калиброванный reference и физика не изменяются. Предыдущий контракт одного ряда заменён. CI и визуальная приёмка ожидаются.


### Единый контент диалога (кандидат)
В активной реплике NPC/игрока и телефонном окне текст и действия размещены в одном `.cr-dialogue-content`: общая типографика, отступы, поток и мобильная прокрутка; действия выделены цветом и появляются после текста. На ПК отдельная панель выбора исключена из обычного runtime; предыдущие реплики и специальный калиброванный reference сохранены. 44px — минимальная область нажатия, не размер шрифта. CI и визуальная проверка ожидаются; старые desktop-тесты двух панелей выбора требуют пересмотра.


### Утверждённый контракт диалогов — ПК / mobile (17.12.2026)
Единый контентный компонент `.cr-dialogue-content`: текст реплики и действия в общей области, одинаковая типографика, отступы и оформление, действия выделены цветом. ПК: текущая и непосредственно предыдущая реплики (до двух, первая — одна). Mobile: тот же компонент, одна реплика по центру, 13px, навигация назад/вперёд по истории; возврат восстанавливает исходный DOM и таймер, не вызывает onNode и не повторяет транзакции. Действия появляются после текста; адаптивно 1–2 столбца. Калиброванный reference и товарные ячейки вне изменения. Утверждение дизайна владельцем не означает PASS CI; проверка runtime и физических устройств открыта.

### Привязка портретов к внутренней рамке (18.12.2026)
В обычном runtime ПК и mobile кадр персонажа привязан к нижней и соответствующей боковой внутренней кромке: NPC справа, игрок слева. Индивидуальные горизонтальные сдвиги Muscle Bob и ДПС отменены; кадр ограничен выделенной колонкой и не перекрывает текст. Высота кадра, пропорции и выступание головы сохранены. Калиброванный reference и телефонный атлас не изменены. CI и визуальная проверка ожидаются.
