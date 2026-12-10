# CRIME RUSH ENGINE 2.0 — ROADMAP

**Актуализация: 10.12.2026 · Visual Acceptance Build (не Stable).**

Единый актуальный срез, результаты CI/Pages, ограничения и последовательность оставшихся работ: [current.md](current.md). Пакеты A/B объединены, последний подтверждённый merge PR #255: `aeaa90d7405114c5aab3ddd6cefe60e8693cbc4f`; HEAD `d7a0c90` — 3/3 PASS. Пакет C в разработке. Pages и повторная ручная приёмка ещё не подтверждены. [Ручная приёмка](https://eznzz.github.io/crime-rush-engine/crime-rush/acceptance/).

Canvas 2D — единственный активный компоновщик; T1 v1 принят, T2–T5 в калибровке, TRFC в разработке. Эксперимент T2/3D прекращён; его результаты не входят в продукт. Сохранён только утверждённый стандарт номеров. Единственный манифест создания автомобилей: [T1 v1](crime-rush-library/docs/VEHICLE-T1-STANDARD.md).

## TRFC / Vehicle Fleet Integration — согласовано владельцем 10.12.2026
Статус: реализация начата, не Stable. T1–T5 являются персональными автомобилями; в дорожном NPC-потоке появляются исключительно в событии «Машина друга». Обычный трафик — исключительно TRFC. Не считать текущий legacy/simple traffic соответствующим этому требованию до переключения всех активных генераторов.

- [ ] Объединить и проверить PR #241 (Сёрфер, Спутник, номера 2:1); не переносить статус CI между SHA.
- [ ] Перенести параметры колёс Спутника (W07/T01, 18″, перед 577×232 мм, зад 568×260 мм, вылет 0) на новые автомобили, сохраняя индивидуальные опорные точки, проверяя посадку; автобус калибровать по собственной геометрии. Принятые Классика 1 и Яичница защищены.
- [ ] Сплошная одноцветная подложка арок всех новых моделей, ограниченная реальным проёмом; не перекрывать кузов, не менять исходные WebP.
- [ ] Номера строго 2:1, равномерное масштабирование, центрирование по реальной площадке номера в каждом ракурсе (не по центру всего холста), читаемость зеркал.
- [ ] Проверить цветовые/световые спрайты поверх кузова: совпадение alpha, координат, масштаба, зеркал, смещения и крена; исключить цвет за пределами кузова.
- [ ] TRFC: Пазик, Калинка, Полиция 1, Приора синяя. Пять оригинальных WebP на модель, независимые манифесты и паспорта, Vehicle Lab, общий Canvas 2D-компоновщик. Никаких 3D.
- [ ] Пазик: линейный масштаб 2.0 относительно легкового TRFC; все слои, тень, якорь на дороге, дорожные габариты и обнаружение препятствий согласованы. Не менять физику игрока.
- [ ] Полиция 1: режим маячков off/on на экземпляр; красно-синие импульсы по существующим секциям, отдельный слой поверх кузова, пять ракурсов, зеркало, независимость от фар/тормозов/поворотников. Переключатель Vehicle Lab, тесты. Сирена и спецприоритет не входят в задачу.
- [ ] Подключить TRFC во всех обычных генераторах встречного/попутного трафика; пул события друга отдельно, исключить TRFC из игрока/гаража/друзей. Не активировать непроверенные паспорта молча.
- [ ] Проверить все 11 моделей / 55 кузовов, отсутствие подмен/искажений; полный Catalog/Unit/Browser CI, merge, Pages, ручная визуальная и звуковая приёмка владельца. Frozen STANCE RUSH неизменен; Stable только после явного утверждения.

## Активная дорожная карта
1. PR #235: пять ракурсов T1, индивидуальный паспорт; исправления камеры, трафика, обочины автострады, фонарей, фар игрока, L/H, температурных порогов, звуков местности и двигателя в катсцене. PR CI 3/3 PASS, merge выполнен. Подтвердить Pages и визуальную/звуковую приёмку.
2. После зелёного CI — Pages review build и ручная проверка обеих моделей, зеркал, принятых арок Классики 1, обочин, стоянки на встречной полосе, перестроений, столкновений, света, камеры и трёх тональностей двигателя на мобильных и desktop.
3. Довести согласованный перенос Road/Atmosphere и унификацию LAB до паритета; отделить frozen STANCE RUSH и её game-specific Legacy зависимости без правок frozen.
4. Два обычных 360-секундных заезда, физические iOS/Android, desktop.
5. Финальная регрессия одного SHA, независимые архивы, версии и release notes.
6. Явное окончательное утверждение владельца, затем Stable. Никаких новых функций вне согласованного объёма.


Исторические редакции и отменённые планы хранятся в Git history, а не в активной документации. [Текущий контекст](current.md).

### Игровой кандидат T1–T5
- Подключение пяти личных моделей к native registry, Driving/Physics Lab, гаражу, сценам и существующей шестиминутной миссии; индивидуальные baseline physics profiles. Статус калибровки draft сохраняется, production=false. TRFC остаётся только в Vehicle Lab до отдельной интеграции. CI и ручная приёмка обязательны.

### TRFC road runtime candidate
- Four TRFC in native road traffic; bus scales draw/shadow/contact envelope ×2. Police source-clipped red/blue beacon with on/off preview and encounter state. Personal roster excluded from ordinary native traffic. Preserve existing friend event mechanics; extend its roster separately. Legacy compatibility remains separate. CI and owner visual acceptance required.

### Native friend event candidate
- Reuse DriveTraffic.createPassing, existing rare probability and shuffled bag, contact/observe/avoid callbacks. Native pool is the seven personal passports minus current player; TRFC excluded. Friend-only adapter suppresses legacy ordinary spawn in native mode. Load via shared runtime and render new rear views. Legacy path unchanged.

### Fleet technical finish: ground contact
- Normalize the complete native assembly to the lowest calibrated wheel contact, without modifying individual passports or source WebP. Apply the same correction to projected contacts, shadows and all overlays, including police beacons. Seal translucent manual arch edges behind the original body. Regression: 55 views, both mirror states, scaled ground contacts, centered plate aspect preserved. Owner visual/audio acceptance still required.

### Fleet plate and optical regression
- Extract one authoritative centered plate placement helper, honor explicit per-view plateRect regardless of calibration status, preserve historical fallback. Test all 22 rear views and source-alpha containment of light masks across 55 views. No passport coordinate edits; owner visual alignment acceptance remains pending.

### RC feedback batch 1
- Mission picker: all mission-capable native models, no TRFC. Friend avoidance includes ordinary traffic and close road hazards. Shoulder dust adds bounded dirt fragments. Vehicle Lab per-rear-view plate rectangle controls; fixed preview and independent settings scroll in Vehicle/Scene/Driving Labs; Scene JSON import; existing file actions moved beneath preview. Driving full-config import remains follow-up. CI and owner review pending.

### RC feedback: visual calibration first implementation
- Add wheel-bound manualArchMask entries {wheelId,points}, 3–5 integer vertices, unique visible wheel, reject invalid/degenerate/self-intersecting geometry. Legacy arrays remain unchanged. Bound backing is rendered immediately before its wheel with body transform. Vehicle Lab pointer editor uses untransformed source canvas for arch, contact, plate and optical rectangles; undo/redo and apply to local passport. Existing masks are not silently migrated. Scene and Driving Lab browser checks updated for relocated controls. Shared cross-lab editor, editable police beacon and full Driving JSON import remain follow-up.
