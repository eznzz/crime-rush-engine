# Economy V1 — provisional roadside playtest

**ENGINE 2.0.0 — DISABLED (20.12.2026).** Economy, monetary transactions, shop and player/vehicle inventory are disabled; refueling and repair are free. Existing code, assets and dependent tests are retained. The specifications below are historical/inactive for this release; reactivation requires owner approval. Runtime acceptance is pending.

## D.3.5a/b — Inventory Asset Set V1 (15.12.2026)

Владелец утвердил полный набор: аптечка, вода, хот-дог. Предыдущий HEAD [2be6098](https://github.com/eznzz/crime-rush-engine/commit/2be6098ab695cab5d12dc1f090a1b4922c8c0f65) — [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49554658765), [Catalog PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49554658504), [Browser/Release PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49554658487).
- D.3.5a: утверждённая графика сохранена, без повторной генерации. Три вырезанных из исходного изображения предмета, общий runtime-атлас 192×64 (кадры 64×64), прозрачность, единая нижняя привязка, оптимизированная палитра, WebP lossless 2756 байт. SHA256 15073108b7bc29a84093050ba01c56d7ac5e44cb7018a2cfcfe5c0f1b314765c.
- D.3.5b: support/inventory-items.webp зарегистрирован в LIBRARY; manifest 569. CSS-пиктограммы заменены растровыми ресурсами магазина, продажи и инвентаря. food сохраняется как стабильный ID; отображаемое название «Хот-дог», цены 200/100 ₽ неизменны.
- D.3.8: добавлены проверки декодирования, прозрачности, размеров, трёх состояний карточек и названия товара. Новый полный CI и фактическая визуальная приёмка ещё не подтверждены.
- D.3.9: следующий крупный пакет — устранение обнаруженных регрессий, проверка полного CI, визуальная приёмка на desktop/mobile, merge и post-merge CI. Не менять VERSION, оригинальный HUD, физику, калибровки. Автоматические миссионные звонки, использование предметов и постоянное сохранение за пределами текущего V1. Stable publication отдельно.
PR #363. MAIN без изменений.

---

## Dialogue / Economy / Inventory V1 — D.2 acceptance checkpoint (15.12.2026)

PR [#363](https://github.com/eznzz/crime-rush-engine/pull/363), verified functional HEAD [803e263](https://github.com/eznzz/crime-rush-engine/commit/803e26375d6152a85743153eab3ae6c5fdeeeb76). [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49539196603) · [Catalog PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49539196325) · [Browser/Release PASS, 10/10](https://github.com/eznzz/crime-rush-engine/actions/runs/49539196308). The dedicated dialogue-roadside-browser suite passed in 34 seconds: all five roadside contexts, NPC portrait loading, cancellation, paid refuel and repair, purchase, trade, resale, inventory modal and run reset. Expected final balance 3540 ₽, one medkit and one water, verified by browser assertions. Diagnostic paused Lab inventory access fixed; normal driving guard retained.

D.1a/b and D.2.1–4 implemented and automated verification PASS on the functional HEAD above. D.2.5 responsive CSS implemented; dedicated real-device and owner visual acceptance still open (general mobile CI is not dedicated dialogue mobile acceptance). D.2.6 default activation and D.2.7 final merge remain open. Preview via Roadside Lab `?dialogue=1`, select complex and diagnostic fuel stop. Ordinary service menu unchanged. Provisional prices: 5000 ₽ starting balance, fuel 30 ₽/%, repair 50 ₽/% (10% step), medkit/water/food 500/100/200 ₽, resale 250/50/100 ₽, barter one medkit for three water. Inventory 99 per ID, run-scoped, no consumption or persistent storage. No VERSION, physics, calibration or artwork change. This documentation update requires fresh CI; no public Stable publication claimed.

---

15.12.2026. Owner requested minimal functional economy for dialogues. Candidate only, opt-in dialogue=1; existing released runtime, VERSION and ordinary service menu unchanged.

ENGINE owns a session wallet (integer rubles), bounded inventory and synchronous purchase accounting. Project owns configurable prices: initial 5000; fuel 30 per percentage point of tank; repair 50 per percentage point of condition; medkit 500, water 100, food 200. These are provisional, not final balance. Existing fuel 0–100 and condition 0–5 / step 0.5 remain authoritative. Repair step costs 500 rubles. Quote limits requested amount by need, available balance and original step. Actual successful application determines charge; no charge on cancel or rejected operation. Trusted synchronous adapters must apply no more than requested and return actual change. No asynchronous external transaction or rollback contract in V1. Inventory maximum 99 of each item; no item consumption, hunger, thirst, income, persistence or economy HUD yet. Wallet and inventory reset on existing run reset, not each conversation.

Dialogue displays current balance and quoted cost, uses real existing fuel and repair mutation and inventory purchase. Revalidate site, stationary context and affordability on confirmation. Keep modal input guard. No changes to damage, fuel consumption, service zones or mission duration. Shop inventory is local to the current run. Browser tests and visual acceptance are required before default activation. Future game supplies starting balance and prices via project config.

## D.1b / Economy & Inventory V1 — 15.12.2026

Owner approved minimal functional services and requested inventory purchases plus future dialogue barter/resale. Candidate opt-in `dialogue=1`: wallet 5000 ₽; fuel 30 ₽/%; repair 50 ₽/% (existing 0.5 condition step = 10% = 500 ₽); medkit 500, water 100, food 200. Prices provisional. Shop purchases add real item counts; current dialogue displays wallet, inventory and quote. Pure economy API `buy`, `exchange({give,receive,money})`, `sell` supports atomic item exchange, removal/addition and resale; no negative stock/balance, max 99 per ID. Dialogue UI for barter/resale is implemented; final pricing remains future work. No consumption, persistence, income or new gameplay survival effects. Existing run reset clears test wallet/inventory; no reset on dialogue close. Ordinary menu unchanged until acceptance. Full CI and live browser tests required; no VERSION change.
