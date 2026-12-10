# CRIME RUSH ENGINE 2.0 & LIBRARY — CURRENT
Срез: 10.12.2026. RC в разработке / TEST CANDIDATE. НЕ Stable.
Репозиторий: https://github.com/eznzz/crime-rush-engine

## Контрольная точка
- Последний подтверждённый кодовый main: `1224bbe2ca6e241c8a238c11d77cc3b9a3e7b193` (merge #260); дерево `1730cbe63d7d22c304bb55c7b82b34f17e6baeca`. Открытых PR на момент проверки после merge: 0.
- Все пять последних PR объединены, 15/15 проверок их точных HEAD успешны. Это не результат CI единого итогового SHA. Запрос workflow runs для кодового main ранее вернул пустой список; публикация Pages не подтверждена (endpoint deployments недоступен через текущий GitHub connector). Не считать ручную приёмку выполненной.
- Frozen stance-rush tree: `87a835361773bf00b16f2f23b288fff9c2f14c0c`; final-games/stance-rush tree: `b501d156fedb39e96a6085f3880c86f671fbd8a4`. Оба сверены на итоговом кодовом main, совпадают с контрольной точкой #255. LIBRARY tree `65c0c20fcd4e180751ee8b13c3c3d06110817ffa` (согласованные изменения пресетов).
- Документационный коммит не заменяет кодовый SHA; результаты CI проверять отдельно.

| PR | Проверенный HEAD | Merge SHA | Catalog | Unit | Browser/Release |
|---|---|---|---|---|---|
| [#260](https://github.com/eznzz/crime-rush-engine/pull/260) | `576a0114627f9c22016adc22dc1eeb9ed97617ee` | `1224bbe2ca6e241c8a238c11d77cc3b9a3e7b193` | [PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/48621591449) | [PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/48621591325) | [PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/48621591306) |
| [#261](https://github.com/eznzz/crime-rush-engine/pull/261) | `adb323e24f91c63727e3e14200e30f6ea62386d8` | `8679b6cab86ba09f6bbdd0757702592a96631cb3` | [PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/48613711667) | [PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/48613711651) | [PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/48613711768) |
| [#262](https://github.com/eznzz/crime-rush-engine/pull/262) | `fe0bc2d626185f80e2116e6bdc7f1b4fcc3ff69f` | `f789118cf20ba3baf1b64bb901157e10915f1b7c` | [PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/48621527437) | [PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/48621527486) | [PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/48621527358) |
| [#263](https://github.com/eznzz/crime-rush-engine/pull/263) | `2444836970f00942c4c6db9f9fc38a377e756239` | `41c525fe04995aa835c3949c2633ba2a94754fd0` | [PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/48614756381) | [PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/48614756543) | [PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/48614756378) |
| [#264](https://github.com/eznzz/crime-rush-engine/pull/264) | `d977dc9d0dcb4395b4393c78590c9f7d0602217b` | `e65ed46b5e985ba030a829230033e9ce1895c9af` | [PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/48618393537) | [PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/48618393621) | [PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/48618393763) |

## Автопарк и архитектура
ENGINE: crime-rush/; LIBRARY: crime-rush-library/. Canvas 2D, единый T1-R13 compositor для T1–T5 и TRFC. Vehicle Lab Standard v1. Пять WebP Lossless 600×256 RGBA, anchor (300,240), referenceHeight 199: side-90, front-00, front-turn-01, rear-00, rear-turn-01. Зеркало всей сборки; оригинальные байты не перекодировать. Каталог → vehicle.json → artwork.json → 5 body-*.webp в sprites/. Нативные паспорта в vehicles/<type>/<id>/; старые Legacy наборы не применять к новым моделям. Документы [T1](crime-rush-library/docs/VEHICLE-T1-STANDARD.md), [TRFC](crime-rush-library/docs/VEHICLE-TRFC-STANDARD.md); профиль vehicles/standards/t1.json.

| Тип | ID | Название | Роль |
|---|---|---|---|
| T1 | t1-master-white | Классика 1 | личный / друг |
| T1 | t1-yaichnitsa | Яичница | личный / друг |
| T1 | t1-surfer | Сёрфер | личный / друг |
| T2 | t2-pobeditel | Победитель | личный / друг |
| T3 | t3-vasilek | Василёк | личный / друг |
| T4 | t4-sputnik | Спутник | личный / друг |
| T5 | t5-kosmich | Космич | личный / друг |
| TRFC | trfc-bus-pazik | Пазик | только трафик, линейный масштаб 2× |
| TRFC | trfc-kalinka | Калинка | только трафик |
| TRFC | trfc-police1 | Полиция 1 | только трафик, маячки on/off |
| TRFC | trfc-priora-blue | Приора | только трафик |

Девять новых моделей — calibration-draft, не production acceptance. Все 7 личных доступны по capability mission; обычный трафик только TRFC; друг исключает машину игрока. Существующее событие друга сохранять (вероятность, механика, завершение); фактическая частота и отсутствие пересечений с препятствиями/трафиком требуют проверки. Пазик масштабируется целиком, включая тень и контакт; маячки полиции независимы по экземпляру, без добавления сирены.

## История последних пакетов
- #241: калибровка Спутника; номер 128×64, centered contain 2:1.
- #242–243: стандарт TRFC, четыре паспорта, 20 оригинальных WebP, манифесты.
- #244: личные T1–T5 в реестре, лабораториях, гараже и миссии.
- #245: TRFC runtime, масштаб автобуса, маячки; временные колёсные настройки Спутника.
- #246: подключение личных моделей к существующему событию друга; отдельные рендереры, столкновения. Игровая эквивалентность не доказана CI.
- #247: импорт восьми точных пользовательских JSON-калибровок (Сёрфер, Победитель, Василёк, Космич, 4 TRFC); сохранены traffic metadata, исходные растры и манифесты. Спутник сохраняет отдельную калибровку #241. Не перезаписывать временными настройками или реконструкцией.
- #248: groundOffset = 240 − max(ground колёс); вся сборка/контакты/тени согласованы. Сплошные маски для draft, историческое поведение alpha для принятых машин. 55 ракурсов и зеркала в регрессии. Merge 046e6dfe00ac41bed1a5bf5258bb2de3ca4c253d.
- #249: plateRect приоритетен независимо от статуса; fallback между фонарями только без явной области. Проверки 22 задних ракурсов, 2:1, alpha масок оптики по 55 видам. Merge 7b4e59e7eadcece77fbe22eec7b1f3ff2434fdac.
- #250: исправлен T1-only фильтр меню миссии; в обходе другом учитываются обычный трафик и близкие препятствия; частицы грунта внутри пыли, общий лимит 120. Vehicle/Driving/Scene Lab: закреплённый предпросмотр, боковая прокрутка настроек, часть файловых действий под окном; Scene JSON import. Vehicle Lab: поля plateRect и первый pointer-редактор арок/контактов/номеров/оптики. Исправлены проверки расположения элементов UI и ошибка setupVisual вне scope. Полный PR CI PASS. Ручная приёмка ещё нужна.

## Visual Calibration Editor — состояние после пакетов A/B
- #251–252: общий viewport/transform, редактирование на главном canvas.
- #253: undo/redo применения, явная работа с legacy-масками, маячки/выхлоп, ракурсы и закладки под preview, приоритет near HUD, плавное смешение палитр.
- #254–255: экспериментальные выпуклые Hitbox, диагностические цвета транспорта, drag/scale Scene Lab, импорт Driving JSON v6 с попыткой отката, отдельный экспорт подвески с сохранением старого API. Все три CI последнего PR HEAD PASS. Индивидуальные контуры не утверждены и не включены в физику.
- #256: атомарная валидация Legacy calibration overrides, Driving JSON v6 roundtrip, hitbox unit CI, регрессия палитры перекрёстка. Merge bb623fbc87c30d6064ca119853dfbbe2684c9dc3.
- #257: отдельные ползунки номера, общий Fullsize, четыре LAB в Sandbox/Acceptance, старые технические адреса сохранены. Merge 05e7499883115e954224f5fae49280f511506b07.
- #258: исправление ошибки farm item.side, защитный Canvas scope, диагностика errors/repairs/depth, устранение конфликта namespace, кэширование проекции/окружения. Merge 9e329d509c43b015202df6c5ccb446b237b69dee.
- #259: учёт реального покрытия на перекрёстках и магистралях; seeded traffic в игре, фиксированный fixture Driving Lab пока сохранён; bodyHitbox на исходном спрайте, отдельный road-plane hitbox; ?-справка, упрощение UI. Merge 4c85ca176969741ed12da89c90b6be88dbfb9a3b. Контур кузова не связан с физикой столкновений. Полная унификация редакторов остаётся задачей.

### Контракт Visual Editor и оставшиеся проверки
Реализовано в Vehicle Lab: отдельный исходный canvas 600×256 без зеркала и смещений, выбор видимого колеса FL/FR/RL/RR, 3–5 точек, перетаскивание, удаление последней точки, очистка, отмена/повтор черновика, применение к рабочей копии; прямоугольники номера и 7 каналов оптики, контакт колеса.
Новый формат:
```json
{"manualArchMask":[{"wheelId":"FL","points":[[76,209],[82,173],[125,150],[167,173],[175,209]]}]}
```
- Старые массивы полигонов (до 32 точек) продолжают читаться; не мигрировать автоматически. Новые записи привязаны к видимому колесу, уникальны, 3–5 целочисленных точек, в границах 600×256, без вырождения/самопересечения. До 4 записей всего. Новая подложка рисуется непосредственно перед своим колесом, общий порядок глубины; кузов и маска используют общую трансформацию, колёса остаются на опоре. Маска не деформируется автоматически при перемещении колеса.
- Общий модуль engine/ui, главный canvas, zoom/pan, обратное преобразование, выбор точек и undo/redo уже реализованы частично (#251–259). Проверить реальный touch, зеркало, крен, письмо/чтение bodyHitbox, независимый fill/outline; довести единый workflow всех LAB. Старые маски явно назначать колесу/заменять, не дублируя их.
- Редактирование маячков/выхлопа, Scene drag/scale, Driving JSON v6 import/export реализованы; требуется регрессия всех форматов и реальных pointer/touch, без обязательного JSON. Номер калибруется отдельно. Визуальный bodyHitbox не считать физическим контуром.
- UI: на широком экране неподвижный автомобиль/сцена слева, независимый скролл настроек справа; на узких закреплённый preview, без прокрутки самого canvas. Под окном Save/Load/Export/Reset. Проверить touch, landscape, переполнение, resize. Текущий sticky UI не равнозначен завершённому общему редактору.
- Тестировать реальными pointer events, 3/5/6 точек, недопустимое колесо, дубликаты/пересечения, сохранение/импорт, зеркало, крен/ground, независимость масок и экземпляров, сохранение legacy raster parity.

## Ограничения / сохранённые решения
- Классика 1: принятые арки не менять; Яичница: сплошная боковая подложка, индивидуальная геометрия; опубликованные оригиналы сохранять. Контрольные деревья этих моделей: 2aa4b3f58eb3cce8075fdb8f6824e81b98b63a83 и c66c81106f84f0b63061496fa3bc768bf73fd182 (оба дерева сверены и совпадают на итоговом кодовом main; сверять при последующих записях).
- Обычная дорога maxOuterLane=1.08, не расширять. Обочины только там, где позволяют покрытие/геометрия. Classic и камера миссий сохраняются; Immersive 2.0 только Driving Lab до приёмки. Не изменять физику ради визуального дефекта.
- Номера пока rear-only, 6 A-Z/0-9, BeetlePixel, 2:1 contain, индивидуальный plateRect, зеркало читаемое. Проверить реальную посадку, не утверждать визуальную точность по числовому тесту. Личный номер игрока; проверить уникальность NPC.
- Оптика: исходная alpha, цветовые каналы раздельны, янтарь исключён из красной маски; общий кузовной transform. Профиль NPC low/high lens .38/.63, road .36/.56, edgeBands 6, wetReflection .16; отдельный мягкий профиль игрока PR #235. L/H, нагрев >130, охлаждение <120. Проверить день/ночь/дождь, звук двигателя и окружения.
- Vehicle Lab сохраняет рабочую копию локально (IndexedDB), экспорт JSON/ZIP; не публикует в репозиторий. Импорт владельца через PR, без изменения исходных WebP. Независимые кузова требуют отдельной интеграции; локальная регистрация вариантов мастера проверяет точный decoded alpha.
- Frozen STANCE RUSH не менять, не переносить ENGINE 2.0 в Legacy игру. [LAB Visual Standard](crime-rush/docs/LAB-VISUAL-STANDARD.md), mobile landscape для активной игры/LAB, portrait pause/clear input, продолжение без сброса.
- Перед записью проверять main SHA и PR HEAD, изменять минимальный набор файлов, не ослаблять тесты; merge только при всех трёх PASS, затем перепроверять main. Не обещать фоновые работы.

## Консолидация интерфейса (после #257–259)
Четыре рабочих пространства Vehicle, Driving, Scene, Mission Lab; Sandbox — единая навигация и чек-лист. Отдельные старые wheel/road страницы сохранены как технические адреса, не как основные разделы. Номер: live-ползунки X/Y/ширина/высота области, contain 2:1 без изменения растров. Fullsize: preview и независимая панель настроек. CI отдельных PR пройден; физический touch и полная стандартизация ещё требуют приёмки.

## Последние исправления #260–264 (MERGED)
- #260: общий native garage preset 864×486; Победитель `t2-pobeditel`, side-90, x494 y416 height150 z20 shadow true mirror false; governor man-side x218 y418 height183 z21 shadow true; дыхание amplitude .009, frequency 2.3, lockFeet true. Native garage использует геометрию пресета и выбранную игроком модель; Legacy runtime сохранён. Smoke/registry tests проверяют точный ID и координаты вместо устаревшего t1-only префикса. Визуальную паритетность Scene Lab, гаража и выезда проверить.
- #261: трактор ×1.4, барьер ×0.6, АЗС ×1.25 (asset 240→300; профиль высоты 300→375); noise wall исключается на стороне реальной АЗС в зоне подъезда (1200 до начала service-site, 300 после конца). Проверить события, столкновения и все варианты стен вручную; оригинальные растры не изменялись.
- #262: попутный трафик использует straight rear до зоны близкого разъезда; rear turn при |z−playerZ|≤90 и |lateral|≥.20. Зеркало относительно игрока; встречный ракурс не менялся. Порог условный, не доказана точность момента реального обгона; проверить обе стороны, скорости, магистрали, Пазик, друзей, Classic/Immersive. Ветка синхронизирована с #261/#263/#264.
- #263: procedural bird loop 2→48 с, разнообразные фразы/паузы; terrain/wind/urban/industry 2→12 с, кэш буферов; двухтональный horn .48 с, H (KeyH), L (KeyL) toggles low/off по фактическому состоянию, без key repeat/в текстовых полях, уважает mute. Legacy beam override; проверить фактическую слышимость, звук NPC, освещение днём/ночью/дождём и сохранение состояния при смене машины.
- #264: Immersive Camera 2.0, native Driving Lab default, Classic доступен; zoom 120%, positional lock 100%, anticipation 15% от базового lookAhead, shake 8% от штатной тряски. Stateless positional coupling, общий canvas transform вокруг player ground, HUD вне масштабирования; настройки в JSON v6 cameraPresentation, старые JSON без блока импортируются как Classic. Миссии не переведены на новый режим. Unit/browser CI PASS на PR HEAD; визуальная оценка, отсутствие остаточного смещения при реальном рулении, крайние полосы при 120%, Fullsize/touch и независимость столкновений требуют дополнительной проверки.

## Приёмка и следующие шаги
- [ ] P0: проверить CI итогового SHA, Pages и ручную приёмку #260–264; зафиксировать реальные скриншоты/звук/устройства.
- [ ] P1: завершить Visual Calibration Editor 2.0: прямые точки на спрайте, согласовать физическую проекцию bodyHitbox (не включать неподтверждённую маску), объединить рабочие процессы Vehicle/Driving/Scene Lab, упрощение ?-справки и мобильного интерфейса; проверить сохранение/повторное открытие всех форматов.
- [ ] P1: вариативный трафик в Driving Lab с явным детерминированным fixture/seed для регрессий, не ослаблять старые проверки.
- [ ] Проверить 7 личных авто в реальной миссии; 4 TRFC, Пазик 2×, маячки обе фазы, друг не проходит сквозь объекты/машины, не меняется частота события.
- [ ] Все 55 ракурсов и зеркала, 22 номера, маски/цветовые слои, контакт дороги, пыль/грязь, выхлоп, тени, подвеска.
- [ ] День/ночь/дождь, мягкие фары игрока, NPC, температура, обочина, автострада, звуки.
- [ ] Полный 360-секундный заезд desktop и реальные iOS/Android, гараж/выезд/события/результат/повтор; не заявлять 60 FPS без измерений.
- [ ] Проверить публикацию Pages и CI итогового SHA; engine-only smoke, независимая распаковка ENGINE+LIBRARY и LIBRARY, исключение frozen игры, версии и release notes.
- [ ] Stable только после явной визуальной и звуковой приёмки владельцем.

Точки входа: [Sandbox](https://eznzz.github.io/crime-rush-engine/crime-rush/sandbox/), [Mission Lab](https://eznzz.github.io/crime-rush-engine/crime-rush/mission-lab/), [Vehicle Lab](https://eznzz.github.io/crime-rush-engine/crime-rush/vehicle-lab/), [Driving Lab](https://eznzz.github.io/crime-rush-engine/crime-rush/scene-lab/driving/), [Scene Lab](https://eznzz.github.io/crime-rush-engine/crime-rush/scene-lab/), [Roadmap](ROADMAP.md), [Final acceptance](crime-rush/docs/FINAL-ACCEPTANCE.md).
