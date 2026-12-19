# CRIME RUSH ENGINE 2.0 & LIBRARY — ROADMAP

## Текущие утверждённые стандарты и ближайшая работа

### Аудит и согласование тестов (в работе)

**Пакеты 1–2, рабочая ветка `refactor/test-suite-consolidation`:** изменения конфигурации внесены, merge и полный CI ещё не подтверждены.

- Устранён повторный запуск `ci-plan.test.cjs` в Browser CI; полный Browser/Release и Unit CI обязательны для Ready for Review и main.
- Отдельный `targeted-road.yml` удалён: семь unit- и шесть browser-наборов перенесены в основные планировщики без удаления тестовых файлов. Остались три workflow.
- Метка `ci: targeted-road` действует только в Draft PR; общий `tools/road-scope.cjs` проверяет 12 разрешённых путей по единому diff `BASE...HEAD`, запрещает удаления/переименования и отклоняет изменения вне scope.
- Дорожной метке соответствует дополнительное покрытие в основных планировщиках; обычные Draft PR используют компонентный выбор. Полный benchmark обеих машин сохраняется в полном Browser CI, в сокращённом режиме миссии функциональные.
- Регрессии планировщиков добавлены; фактическое прохождение CI и экономия времени требуют измерения. Перед merge проверить обязательные status checks: удалённый job `road` не должен оставаться обязательным. Настройки защиты main не проверены (API 403).
- Sprite Catalog и отдельные release smoke-контексты сохранены. Пересечение architecture с дорожным Unit CI устранено в пакете 3.

**Пакет 3 — ядро, архитектура и ресурсы:** реализация и статическая сверка завершены; динамическая приёмка открыта.

- Architecture и Resource Loader перенесены в основной Unit CI; ручной Sprite Catalog сохраняет оба теста, Python-аудит и инвентаризацию. Asset Manager и Resource Loader проверяют разные реализации и сохранены независимо.
- Architecture кеширует обход каталогов и чтение текстовых файлов; удалены повторные проверки канонических экспортов. Engine Instance объединён с Engine Core без удаления его сценариев; отдельный файл удалён.
- Responsive HUD: исключены подтверждённые переопределённые CSS-значения и дубли; Input State: удалена избыточная проверка конечности; Sandbox Navigation: переиспользуется содержимое исходников. Runtime и CSS не изменены.
- В рамках восьми исходных файлов пакета: 8 → 7 файлов, 351 → 338 статических вызовов assert (без новых регрессий планировщиков). Основной Unit CI: 45 уникальных существующих файлов; 25 browser-наборов и три workflow сохранены. Release-only `t1-r13-drive.test.cjs` остаётся до пакета 12.
- Проверены ссылки планировщиков и workflow на удалённые файлы. Добавлена регрессия существования всех запланированных Unit-наборов и отсутствия дублей. Фактический запуск тестов, визуальная приёмка HUD, длительность CI и обязательные status checks ещё не подтверждены.

**Пакет 4 — автомобили, колёса, подвеска и контакт с дорогой:** реализация и статическая сверка завершены; динамическая приёмка открыта.

- Vehicle Registry: общие проверки ресурсов закреплены за Architecture; совместный автоматический запуск защищён регрессиями планировщика. Vehicle Physics: единая эталонная траектория, все 23 профиля и 1200 сравнений на профиль сохранены. Vehicle Motion независим.
- Vehicle Fleet перенесён в Vehicle Instance (30 исходных assertions сохранены); отдельный файл и запуск удалены. Wheel Runtime и Suspension Runtime переиспользуют изолированные копии паспортов; статический клиренс вычисляется вне вложенных циклов. Все 24 стресс-сценария подвески (86 400 вызовов advance) сохранены.
- Road Surface переиспользует первый patch из детерминированного прохода; Hitbox сохраняет все проверки полигонов. Специализированные коллизии АЗС/автосервисов не изменены, аудит в пакете 6.
- Девять оставшихся файлов из десяти исходных: 516 → 506 статических вызовов assert (включая прямые вызовы require, без новых регрессий планировщика). 44 уникальных существующих Unit-набора, 25 browser-наборов, три workflow. В проверенных планировщиках, workflow, README и current нет активных ссылок на удалённый Fleet.
- Игровой код, паспорта, ресурсы и калибровки не изменены. Фактическое прохождение тестов, время CI и защита main остаются открытыми; merge не выполнен.

**Пакет 5 — дороги, трафик и игровой мир:** реализация и статическая сверка завершены; динамическая приёмка открыта.

- Road Model: объединены два геометрических прохода (на 6000 прямых вызовов L.at меньше) и пересекающиеся городские seed-сценарии (30 генераций меньше). Все исходные проверки сохранены.
- Road State и Projection State переиспользуют snapshots и эталонную геометрию; Simple Traffic объединяет два встречных сценария (600 шагов меньше), длительные симуляции сохранены. Sky Palette оставлен без изменений: повторные вызовы проверяют кеш.
- Browser: пять лишних запросов состояния устранены, визуальные артефакты и интеграционные сценарии сохранены. 481 статический assert в пяти Unit-файлах и 53 в трёх Browser-файлах сохранены.
- Исправлен компонентный выбор Unit CI: Road Surface включён также в world, Simple Traffic также в vehicle; общий Set исключает повторный запуск. Добавлены регрессии выбора. 44 уникальных Unit-набора, 25 Browser-наборов, три workflow; игровой код не изменён.
- Фактический запуск Unit/Playwright, измерение ускорения и полный CI остаются открытыми; merge не выполнен.

**Пакет 6 — АЗС и автосервисы:** реализация и статическая сверка; динамическая приёмка открыта.

- Road Model и Roadside Service сохраняют ручной агрегированный запуск; в полном Unit CI вложенные запуски отключаются только при полном наборе зависимостей. Семь связанных наборов: 16 → 7 исполнений (−9), включая Road Model и Performance Metrics.
- Roadside Projection сохраняет 480 кадров, Texture Projection — 24 кадра и 144 сетки; добавлены проверки полноты. Профили кривизны и неизменяемая геометрия переиспользуются. Core Renderer объединяет проверки разметки пяти комплексов.
- HD V2, HD V3 и decor: 57 уникальных ресурсов; 32 повторных SHA256 HD V3 делегированы Architecture при совместном запуске, ручной режим сохраняет хеширование. Форматы и согласованность манифестов проверяются отдельно.
- Performance Metrics и Browser/Mission: независимые сценарии и выборки сохранены; шесть лишних запросов Playwright устранены. 344 статических assert в четырёх основных browser-файлах сохранены. Шесть специализированных Unit-файлов: 380 → 385 статических assert.
- Draft CI Roadside дополнен Unit labs/vehicle и Browser labs/mobile; Architecture, Scene Lab, Dialogue, Hitbox, экономика и обе Native Mission конфигурации защищены регрессиями планировщиков. 44 уникальных Unit-набора, 25 Browser-наборов, три workflow.
- PR #431: игровой код, ресурсы, физика, экономика и утверждённые стандарты не изменены. Полный функциональный запуск, визуальная приёмка и измерение ускорения не подтверждены; merge не выполнен.

**Пакет 7 — диалоги, экономика, магазин и инвентарь:** реализация и статическая сверка завершены; динамическая приёмка открыта.

- Dialogue Model: 65 assert сохранены, явные snapshots 16 → 11. LAB: 192 комбинации (64 Standard, 64 Overflow, 64 диагностический Stress), валидации 384 → 192, snapshots матрицы 152 → 136 и запроса 2 → 1; добавлен guard полноты. Economy: два повторных snapshots устранены; независимые транзакции сохранены.
- Основные три Unit-файла: 127 → 159 статических assert, без вложенных запусков. Добавлены тестовые границы 4+3, независимость категорий, атомарность отказов, каталог шести предметов, перепродажа 50%, запрет продажи автомобильных предметов и сохранение предметов с баффами. Синтетические товары только в тестах.
- В 7.7–7.9 устранено семь явных Playwright evaluate и повторное получение CSS-стиля HUD. Независимые Desktop/Mobile, Chromium/WebKit, LAB и Native Mission сохранены; 394 assert в шести связанных browser-файлах без сокращения. Полный benchmark: 10 измерений и 12 matched-render блоков на автомобиль, 45 кадров прогрева и 120 кадров измерения; артефакты сохранены.
- Shared dialogue/economy paths, включая project/economy.js, требуют полного Unit и Browser CI даже в Draft; регрессии защищают обе Native Mission конфигурации и mobile. 44 уникальных Unit-набора, 25 Browser-наборов, три workflow.
- PR #431: сохранены проверки дробного топлива, полной заправки без выбора объёма, истории игрока, ремонта, отмены, защиты транзакций, изоляции LAB и геометрии. Игровой код, баланс и стандарты не изменены.
- Открыто: штатный Node/Playwright CI, визуальная приёмка 6×1/3×1, фактическое действие и сброс баффов, скорость печати и ручное закрытие всех SMS/звонков, ускорение CI. Магазин/инвентарь в текущем free-service контексте отключены; не активировались. Возможное расхождение эффекта Ёлочки с ТЗ (множитель урона вместо вероятности полного урона) требует отдельной проверки потребителя; не считается подтверждённым дефектом. Stress остаётся диагностикой, не визуальным эталоном. Изолированные JS-проверки с адаптером assertions не заменяют штатный CI. Merge не выполнен.

**Оставшийся аудит:**

- Перед любым объединением или удалением тестовых процессов подготовить полный список изменений и получить ручное согласование.
- Проверить целесообразность объединения сценариев `mission-classic` и `mission-yaichnitsa`, сохранив отдельную диагностику каждого автомобиля.
- Устранить реальное дублирование между CI-планом и workflow, не затрагивая намеренно раздельные browser-smoke контексты.
- Провести аудит повторяющихся внутренних assertions и зафиксировать, какие проверки остаются независимыми.


### Эталон АЗС и автосервисов — Drive Lab / Roadside Scene Lab

- Единая реализация: `modules/drive/index.html`, `roadside-live.js`, граф Fuelman, модель диалога и `service-model.js` используются лабораториями и всеми активными игровыми поездками. В текущем manifest единственная игровая миссия — `t1-native-mission` (T1 / 6 MIN).
- «Заправка» автоматически пополняет бак целиком (включая дробный расход); «Мне нужно заправиться» сохраняется как предыдущая реплика игрока, «Заправил полный бак!» — активная реплика NPC. Экран объёма и подтверждение для топлива запрещены.
- Правая граница физически доступного коридора — 95% проектной ширины (1.12 × 0.95 = 1.064). Покрытие, колонки, разметка и остановки сохраняют проектную геометрию; коллизии оборудования остаются включёнными.
- Регрессии проверяются в модели, обеих лабораториях и реальном модуле шестиминутной миссии; изолированные fixtures не заменяют проверки игрового расхода топлива.

### Диалоговая система — зафиксированный эталон

**Merge commit:** `34f442445f93554cc91f14d0247c1f5a176d2f28` ([PR #397](https://github.com/eznzz/crime-rush-engine/pull/397)). Проверки Unit, Catalog, Browser/Release и mobile прошли на PR head `8f77b1a59e267efc3883b10dfea21b1a64acbdb4`; post-merge CI проверяется отдельно.

- Standard — минимальный размер окна; Overflow — максимальный размер и визуальный эталон; Stress исключён.
- Предел окна 260 CSS px с адаптацией к высоте сцены; прокрутка текста и действий внутри.
- На desktop — постепенная печать, ручное закрытие, возврат к предыдущей реплике.
- На mobile — одно окно строго по центру viewport, шрифт 13px, размеры/стиль desktop-системы, внутренняя прокрутка и навигация по истории.
- SMS/звонок используют тот же контракт печати и прокрутки, закрываются вручную и ставят симуляцию на паузу.
- Mobile портреты привязаны к внутренним нижней и боковой кромкам: NPC справа, игрок слева, без выхода на текст и без индивидуальных сдвигов Muscle Bob/DPS.

Новые изменения диалогов — только при необходимости и с сохранением этого стандарта; корректировки стандарта и повторная проверка должны предшествовать принятию новых вариантов.

### P0 — Инвентарь и магазин заправки

Утверждённое ТЗ: [Inventory & Fuel Shop Standard](crime-rush/docs/INVENTORY-SHOP-STANDARD.md).

1. Реализовать два инвентарных контейнера в ряд: 4 слота игрока и 3 слота автомобиля; уникальный предмет занимает один слот, дубликаты запрещены.
2. Создать Big Fuel Shop 6×1 и Small Fuel Shop 3×1, выбирать вариант по точке на карте. Каталог каждого типа ограничить одним экземпляром товара, перемешивать порядок при открытии; пустые ячейки допустимы.
3. Реализовать покупку, продажу за 50% базовой цены, использование/выброс, выбор слотов, клавиатурное управление и обратную связь normal/hover/pressed/disabled/selected/error/success.
4. Реализовать эффекты шести типов предметов, ограничения баффов до конца поездки и отображение активных баффов в HUD.
5. Определить численные значения баланса: цены, максимумы состояния игрока/авто, начисление очков и курс обмена очков на валюту. Использовать конфиг баланса, не вшивать значения в layout.
6. Добавить адаптивную компоновку, общие HUD inset/glass/tick-mark рамки слотов и localisation keys.
7. Добавить проверки модели/экономики, Chromium/WebKit layout и визуальную приёмку на desktop и mobile по критериям стандарта.

**Статус:** ТЗ записано; разработка и тестирование не заявляются завершёнными. Существующий магазин/инвентарь требуют сверки с ним по каждому критерию.

---

## Исторический срез — Активная дорожная карта — 17.12.2026 · Mobile Dialogue / Inventory / Roadside

**Runtime MAIN:** [5ed2ac4](https://github.com/eznzz/crime-rush-engine/commit/5ed2ac45a9d878bf754415ea6fe466916f822fa6) до этого документационного обновления. См. [CURRENT](current.md). Архитектурные основы мобильного масштабирования приняты; последние CSS/runtime правки реализованы, визуальная приёмка текущего точного HEAD и CI ещё не подтверждены. Исторические разделы ниже сохранены для контекста.

### Реализовано в MAIN (приёмка открыта)

- [x] **Mobile dialogue panels:** единая фиксированная высота **120px** для панелей native Drive; тело текста/действий ограничено внутренними границами и имеет прокрутку при переполнении. Внутренний padding текста — 5%; мобильные фразы автоматически следуют за печатью и остаются прокручиваемыми вручную.
- [x] **Character portraits:** мобильная область кропа 211.2×192px, нижняя кромка привязана к внутреннему нижнему краю углублённой рамки; artwork не должен растягивать панель.
- [x] **Mobile dialogue controls:** основной текст 8.4px, ответы 7.8px; кнопки действий 31px высотой, ширина не менее 44px; горизонтальный gap 4px, вертикальный gap 0. Верхние roadside/inventory controls — 8.4px и 44px высотой.
- [x] **Phone/SMS:** на мобильных текст появляется последовательными порциями и автопрокручивается к последней строке; текстовая область имеет ограниченную высоту и отдельный scroll.
- [x] **Service range:** мобильные «−»/«+» у ползунка заправки/ремонта скрыты, ширина ползунка сокращена до 70% прежней. Desktop-контролы не менялись.
- [x] **Inventory/shop:** иконки инвентаря 30×30px, товары каталога магазина 24×24px. Инвентарь разбит на горизонтальные ряды «Предметы игрока» и «Багаж автомобиля»; ряды прокручиваются по горизонтали при переполнении. Кнопка «X» в магазине скрыта.
- [x] **MOBILE-01 / controls:** width-first, Landscape First, safe-area и независимый HUD; кнопки управления ограничены viewport.
- [x] **MISSION-FULLSCREEN:** fullscreen принадлежит постоянному Mission Host, а не сменяемому iframe; требуется проверить переходы.
- [x] **ROAD-02 candidate:** экспорт физической позиции/состояния камеры и сокращение покадровой работы overlay ([71d4e2b](https://github.com/eznzz/crime-rush-engine/commit/71d4e2b), [51e590b](https://github.com/eznzz/crime-rush-engine/commit/51e590b)).

### P0 — открытая проверка

- [ ] Визуально проверить на реальных iOS/Android и desktop: панель 120px, внутреннюю кромку углублённой рамки, отсутствие выхода текста/кнопок за панель, автоскролл длинной фразы, нижнюю панель парного диалога и телефон/SMS.
- [ ] Проверить переполнение большого числа действий в фиксированной панели, доступность прокрутки тела и текста, работу кнопок и ползунка заправки/ремонта.
- [ ] Проверить инвентарь: 30px иконки, горизонтальные ряды и категорийные отступы на узком экране и desktop; проверить, что товары магазина 24px не затронулись неверным селектором.
- [ ] Пройти desktop regression для магазина/инвентаря/диалогов, звуковые/игровые сценарии и реальные viewport 568×320, 844×390; сверить safe area и поворот.
- [ ] Запустить Unit / Catalog / Browser/Release и проверить публикацию Pages на точном текущем HEAD. Не переносить PASS со старого SHA.
- [ ] Воспроизвести просадку FPS у генерируемой АЗС, профилировать CPU/GPU и frame time; проверить заезд/выезд из площадок автомагистрали и синхронизацию физической позиции/камеры. Причина FPS пока не доказана.
- [ ] Проверить полноэкранный переход гараж → выезд → поездка → результат, ручной выход и ограничения iOS Safari.

**Следующий этап:** закрыть визуальную и браузерную приёмку, при необходимости скорректировать каскад CSS на основании экранных снимков. Не объявлять мобильный диалог или текущий runtime визуально утверждёнными до проверки. ENGINE 2.0.0 / LIBRARY 1.0.0 не менялись. Сохранять desktop, физику, экономику, исходные ресурсы и frozen Legacy.

---

## Исторический раздел — Активная дорожная карта — MOBILE-01: повторная приёмка (17.12.2026)

**База:** MAIN `91d243146ff9c6529cacb0ff5cf5db04670d37d6`, [#392](https://github.com/eznzz/crime-rush-engine/pull/392) объединён, post-merge Unit, Catalog, Browser/Release PASS. Владелец подтвердил, что мобильное масштабирование ещё некорректно. См. [CURRENT](current.md) и [Mobile Platform Standard](crime-rush/docs/MOBILE-PLATFORM-STANDARD.md).

- [ ] Принять единый пропорциональный масштаб по ширине в standalone garage, тестовой поездке со встроенными LAB, Test Mission: выбор, загрузка, выезд из гаража, поездка. На широких мобильных экранах обрезается только верх изображения; HUD, меню управления, инвентарь остаются на своих местах.
- [ ] Проверить новый PR на точном HEAD (Unit / Catalog / Browser/Release), затем Pages и фактическую визуальную приёмку на iOS/Android с учётом safe area, поворота и полноэкранного режима.

## Историческая дорожная карта — Mobile scaling / Dialogue LAB (17.12.2026)

**Актуальная база:** MAIN `feaaf671509bc65641454f163cf7445f059d32e9`, после объединения [#386](https://github.com/eznzz/crime-rush-engine/pull/386) и [#385](https://github.com/eznzz/crime-rush-engine/pull/385). На pre-merge HEAD #385 `7965dcd` Unit, Catalog и Browser/Release прошли; post-merge Unit и Catalog прошли, Browser/Release выполняется. Ручная приёмка и Pages остаются отдельными проверками.

- [x] #385: MOBILE-01, MOBILE-02, DIALOGUE-03 реализованы и объединены. Дорога вписывается в 2:1, гараж — в 16:9; мобильный текст диалога согласован со спидометром; `muscle-bob` смещён к центру на 7% в слоте игрока.
- [x] #386: `juls` (владелец `juls`) и `x-car` (владелец `no-face`) подключены к LAB и тестовой миссии; независимые паспорта и физика скопированы с Vasilisa, оригинальные изображения сохранены. `classic` не принадлежит `juls`.
- [ ] Визуально принять мобильный интерфейс на реальных iOS/Android и desktop, включая телефон/SMS и портреты; проверить Pages после merge.
- [ ] В Vehicle LAB проверить калибровку колёс, оптики и номеров `juls` / `x-car`: начальные значения скопированы с Vasilisa, индивидуальная визуальная приёмка не завершена.
- [ ] Проверить завершение post-merge Browser/Release на `feaaf67` и результаты нового MAIN после данного документационного PR.

**Историческая база V3.6:** [PR #375 merged](https://github.com/eznzz/crime-rush-engine/pull/375), runtime MAIN [81f96b3](https://github.com/eznzz/crime-rush-engine/commit/81f96b30adefed182a9ce92837f1f87f5c75bb8e). Точный HEAD `c443b4e`: [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49895313153), [Catalog PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49895313339), [Browser/Release PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49895313049). Targeted road iteration пропущен согласно фильтру. Post-merge runtime MAIN `81f96b3`: [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49896924956), [Catalog PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49896925005), [Browser/Release](https://github.com/eznzz/crime-rush-engine/actions/runs/49896924922) и [Pages](https://github.com/eznzz/crime-rush-engine/actions/runs/49896923740) отменены. На следующем документационном MAIN `e5f1618` [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49897024587), [Catalog PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49897024640), [Browser/Release](https://github.com/eznzz/crime-rush-engine/actions/runs/49897024600) и [Pages](https://github.com/eznzz/crime-rush-engine/actions/runs/49897023141) выполнялись при фиксации. После этого документационного обновления проверить актуальный HEAD и его CI/Pages; не переносить PASS на непроверенный SHA. Версии ENGINE 2.0.0 / LIBRARY 1.0.0 не изменены. Все старые планы ниже исторические, при противоречии руководствоваться верхним разделом и [CURRENT](current.md).

### Интегрировано в MAIN (не повторять как новую разработку)

- [x] #368–#370: scene-relative placement над HUD, продолжение диалога после focus loss, хронологические реплики, смещение окон к центру, единый HUD-контейнер и нормализованное кадрирование.
- [x] #371–#372: нижняя привязка и выступающие портреты, рамка/углубление по HUD, исправление переходов и compact, левое выравнивание вариантов.
- [x] #373–#374: устранение повторных вопросов; последовательные фразы одного говорящего в одной панели, последний текст перед сменой говорящего, новый цикл как продолжение; прежний масштаб V3.5 desktop 0.85 (−50% от V3.4), сдвиг portrait anchor на 10% к своему краю, компактный выбор объёма, общие интервалы кнопок, стоимость с суммой на отдельной строке; удалена внешняя рамка фокуса. Браузерная регрессия геометрии исправлена, точный HEAD PASS.
- [x] #375: Панель ответов растёт по содержимому: внутренний запас под заголовок и кнопки, перенос длинных вариантов, 44px интерактивные цели. Целевой масштаб desktop 1.105 (0.85 × 1.30), compact 1.3; desktop edge shift 15% от исходного расстояния центра к своему краю (было 10%), в compact — небольшой сдвиг 4% ширины кропа. Подъём группы на 15% высоты игровой сцены, ограниченный доступным пространством; при необходимости уменьшение дополнительного масштаба для коротких сцен. Горизонтальные позиции окон, ассеты, HUD, экономика, model, магазин/инвентарь/телефон и VERSION не менялись. Точный HEAD PASS, визуальную приёмку выполнить отдельно.
- [x] Обычные сценарии АЗС/сервиса/магазина/инвентаря и существующие телефон/SMS fixture доступны в runtime/LAB; экономику и исходные ассеты сохранить. Это не означает окончательную приёмку телефонного формата.

### История требований MOBILE-01 / MOBILE-02 / DIALOGUE-03 (реализация объединена, ручная приёмка открыта)

- [x] **MOBILE-01 — Единый масштаб игровой сцены и HUD.** На мобильных устройствах общий масштаб некорректен, границы обрезаются, HUD подстраивается с задержкой. Установить причину; обеспечить пропорциональное вписывание игрового поля в доступный viewport без обрезания, синхронный расчёт HUD и сцены до первого видимого кадра и при resize/orientation/fullscreen. Учесть safe-area и динамические панели браузера; не растягивать спрайты и не менять физику. Проверить гараж, миссию и LAB, desktop без регрессий, мобильные Chrome/Safari и реальные iOS/Android. Единый runtime PR вместе с MOBILE-02/DIALOGUE-03: CSS fit 2:1, одна сетка сцены/HUD и синхронизация overlay geometry с resize; автоматические проверки границ прошли; ручная приёмка ещё обязательна.
- [x] **MOBILE-02 — Dialogue LAB / runtime mobile typography.** Уменьшить мобильный шрифт реплик и вариантов ответа, звонков и SMS до фактического размера цифр электронного спидометра при том же viewport. Использовать общий адаптивный параметр HUD, сохранить 44px интерактивные цели и desktop-геометрию. Проверить Standard/Overflow/Stress, переносы, кадрирование и отсутствие обрезания. Выполнять с учётом MOBILE-01; проверки в native runtime и LAB; общий CSS-параметр `--cr-mobile-speed-font`, без принудительного desktop-минимума на мобильном.

- [x] **DIALOGUE-03 — Индивидуальный portrait anchor Масл-боба.** Только для персонажа Масл-боб в позиции игрока сместить спрайт от стандартной позиции на 7% ширины внутренней панели диалога в сторону центра (вправо для левого слота игрока). Сохранить размер, кадрирование, нижнюю привязку, положение окна и остальных персонажей, включая traffic-police. Проверить desktop/compact и LAB/runtime; канонический ID LIBRARY — `muscle-bob`; тесты сравнивают смещение с контрольной точкой и проверяют неизменность кропа.

PR #382, #383 и документационный #384 объединены по подтверждению владельца: общий каркас телефона/SMS, широкоформатный магазин, индивидуальный сдвиг traffic-police. Визуальная приёмка и post-merge CI остаются отдельными проверками; PASS не переносить на непроверенный SHA.

### P0 — проверка текущей базы

- [ ] Проверить завершение post-merge Browser/Release и публикацию Pages для актуального MAIN после V3.6; диагностика при сбое, не объявлять PASS без результата.
- [ ] Визуальная приёмка V3.6 владельцем на реальной сцене: приветствие, ответ, отказ (полный бак), успешная заправка/ремонт, отмена, повторный цикл, уход. Проверить печать/смещение вверх при включённой анимации, отсутствие дублированных панелей и прежнего приветствия, сохранение последней реплики и правильных NPC/player portrait anchors.
- [ ] Сверить рост панели ответов по содержимому, целевой +30% размер портретов, смещение к краям и подъём до 15% высоты сцены; общий HUD inset, размер/выступ/кадрирование персонажей, левое выравнивание, кнопки 44px, интервалы и цену на отдельной строке; desktop 1024×609 / 1280×720 / полный игровой экран, compact 844×390 и короткий embed. В малом desktop LAB допускается отсутствие выступа у высокой панели ответов, но оба выступают в явном 1024×609. Сохранять утверждённое расположение окон, не возвращать 1.7× размер и огромные вертикальные зазоры.

### P1 — Dialogue LAB: переключатель сценариев и stress-тесты (следующий пакет)

Владелец запросил переориентацию LAB с ручного перемещения элементов на тестирование реальных сценариев. Точная спецификация нового интерфейса и диапазонов подлежит согласованию; не заявлять реализованность. Текущий LAB уже имеет native iframe, сценарии, viewport, измерения, экспорт JSON и 134 калибровочных регулятора.

- [ ] P1.1 — выбрать NPC и player независимо из существующего каталога front-портретов, включая Fuelman, No-Face и остальные доступные персонажи; единое нормализованное кадрирование без индивидуального произвольного масштаба.
- [ ] P1.2 — переключать количество вариантов ответа и тесты **Standard / Overflow / Stress**; подготовить расширенные русские тестовые реплики и длинные варианты ответа (многострочность, длинные слова, максимальное наполнение, несколько циклов); конкретные лимиты и сценарии утвердить. Сценарии: приветствие, отказ, успех, транзакция, отмена, цикличность, уход, магазин/инвентарь, звонок/SMS. Применять fixtures только в LAB, без записи в кошелёк/инвентарь production.
- [ ] P1.3 — задействовать тот же runtime DOM/CSS/model/view, без имитации интерфейса; тесты не должны требовать объединения для проверки экспериментальной ветки. Удобный полноэкранный режим, выбор viewport, быстрый reset, измерения, экспорт JSON и полные PNG. Сохранить полезные прежние функции диагностики (при необходимости отдельная расширенная панель вместо удаления).
- [ ] P1.4 — автоматические тесты реальных сценариев: максимум две хронологические реплики, same-speaker reuse, сохранение последней фразы при смене говорящего, отсутствие возврата к старому приветствию, работа анимаций/паузы, проверки overflow/hit targets, рамки/кропа и всех персонажей, отсутствие изменения баланса при LAB fixtures. Проверить desktop/compact; отдельный PR, полный CI точного HEAD, визуальное утверждение владельца и только затем merge.
- [ ] P1.5 — точная широкоформатная/16:9 калибровка остаётся отдельной задачей после stress-аудита; не заявлять полное совпадение всех ранних координат эталона и всех анатомических кропов без фактических замеров.

### P2 — формат звонков и SMS (базовый каркас интегрирован в #382; дальнейшая визуальная приёмка)

- [ ] Отдельно согласовать окно входящего/активного звонка, принятие/отклонение/завершение, SMS (появление, чтение/закрытие), расположение, размер устройства, текст, кнопки, анимации и тайминги, desktop/compact; существующий телефонный атлас использовать как основу.
- [ ] Только после утверждения реализовать единые правила HUD и диалога, не блокировать управление без согласования, прогнать сценарии phone/SMS в LAB и runtime. Миссионные автоматические звонки, использование предметов и постоянное сохранение — самостоятельные будущие задачи, не включать скрыто.

### Открытые замечания владельца — Driving / Mission / Vehicle LAB (16.12.2026)

Новые задачи по результатам ручной проверки владельцем; не отменяют согласованную последовательность Dialogue LAB / Phone & SMS. Ниже зафиксированы наблюдаемые дефекты и критерии приёмки, а не установленные причины или реализованные исправления. Очерёдность отдельных пакетов согласовать при планировании.

#### Roadside / Driving Experience — геометрия проезда и въезд в комплекс

- [ ] **ROAD-01 — Правая граница проезда на АЗС.** При движении вдоль крайней правой разрешённой траектории автомобиль упирается в заправочные колонки и не может продолжить движение. Локально сместить правую границу проезжей части влево в зоне АЗС, обеспечив безопасный непрерывный проезд мимо островка колонок с учётом габаритов автомобиля. Согласовать видимую геометрию, допустимую траекторию и collision bounds; не менять глобальную ширину автомагистрали и не отключать столкновения. Приёмка: въезд, движение вдоль правой границы, проезд мимо всех колонок и выезд без застревания; проверить варианты комплексов в Roadside LAB и реальной миссии.
- [ ] **ROAD-02 — Фактический въезд на АЗС и сервис с автомагистрали в миссии.** Сейчас при рулении в сторону комплекса смещается камера, но автомобиль остаётся на обочине магистрали и не может заехать в зону обслуживания. Проверить согласованность позиции автомобиля, локальных границ проезда, режима камеры и доступных подъездов. Обеспечить реальное перемещение автомобиля в разрешённую зону АЗС/сервиса, возможность остановиться, открыть штатное обслуживание и безопасно выехать обратно на автомагистраль. Приёмка в реальной миссии, не только в LAB: оба направления руления, разные скорости, вход/выход из зоны комплекса, отсутствие телепорта и прохождения через препятствия; вне комплекса сохранить утверждённые границы дороги.

#### Vehicle Damage / Mission — каноническое финальное разрушение

- [ ] **DAMAGE-01 — Эталонный сценарий полного разрушения автомобиля.** Разработать оригинальную аркадную анимацию с динамикой классических гонок (ориентир владельца — OutRun 1991, без копирования конкретных кадров, спрайтов или анимации). При достижении состояния окончательного разрушения: удар и визуальная реакция кузова → разлёт отделившихся частей автомобиля → плавное затухание игрового кадра → меню результата/миссии либо катсцена, если она предусмотрена сценарием. Сделать общую последовательность ENGINE, вызываемую однократно при финальном разрушении, независимо от причины; не подменять обычные столкновения этой анимацией. Согласовать состав эффектов, тайминги, управление и интеграцию со сценариями. Приёмка: отсутствие повторного срабатывания, корректная пауза/возобновление, единственный переход, чистый reset и повтор миссии; визуальная проверка на разных автомобилях и устройствах.

#### LAB Workspace / Vehicle Lab — инструменты калибровки

- [ ] **LAB-01 — Убрать неработающий раздел тестирования подвески из пользовательского LAB.** Удалить его видимый пункт навигации и элементы тестового рабочего пространства. Не удалять физику/рендер подвески, канонические калибровки и автоматические регрессионные тесты; проверить отсутствие недоступных ссылок, сохранение остальных LAB и штатной подвески автомобилей в игре.
- [ ] **LAB-02 — Визуальный редактор масок освещения (Lighting Mask Calibration).** Заменить неудобную ручную настройку визуальным выделением зон непосредственно на исходном спрайте автомобиля: квадрат, прямоугольник и круг; выбор, перемещение и изменение размера зоны с видимой точной границей. Реализовать свободное масштабирование (zoom in/out, включая увеличенный просмотр деталей), панорамирование по спрайту и корректное обратное преобразование указателя в координаты исходного изображения; обеспечить доступ ко всей поверхности автомобиля. Сохранить раздельные световые каналы, исходную alpha и исходные WebP. Поддержать загрузку/сохранение и экспорт калибровки, совместимость существующих масок без автоматической миграции, просмотр результата в штатном рендере. Приёмка: мышь/touch, разные ракурсы/зеркало, точное выделение при разных zoom/pan, повторное открытие и независимость каналов; существующий внешний вид освещения вне явно изменённой маски не менять.

### Правила продолжения

Каждый новый runtime-пакет — отдельная ветка/PR, проверка exact HEAD Unit/Catalog/Browser, ручная приёмка, затем merge и post-merge CI. Не изменять исходные WebP, frozen legacy, принятый HUD, физику, пользовательские калибровки, цены или VERSION без отдельного согласования. Релизная база ENGINE 2.0.0 / LIBRARY 1.0.0 и вопрос публичной Stable publication остаются отдельно; не путать CI-архивы с публичным релизом. Ссылки и конкретные файлы — в [CURRENT](current.md).

---

## V2 staggered speech composition — 16.12.2026

Owner approved reference: close vertical pair, NPC right/player left, protruding lower portrait outside upper panel; single speech centered. Added explicit single/pair/shop layout state, only opposite-speaker transaction history retained, terminal messages single. Runtime responsive stagger and Lab default pair positions 321/185, 121/265 (legacy 1024x496 basis), 16px gap, seven additional controls (134 visible). Old sliders retained; individual offsets permit manual refinement. Compact runtime uses reduced portrait height and no lateral shift. Added tests for single terminal message and paired collision geometry. Full 16:9 coordinate migration, portrait anatomical scale and final visual acceptance remain open. Previous 5afd41a full CI PASS after retry. New CI pending, MAIN/VERSION unchanged.

---

## V2 owner review: portrait seating and compact square slots — 16.12.2026

Reviewed actual 101078f comparison and JSON: player panel 137.39 vs 98, response grid 103 high, NPC crop x675 extends beyond panel right edge x791; independent absolute crop coordinates cause floating/clip. Candidate anchors both crops to actual panel bottom and opposite inner edges, uses same 170×190 crop dimensions, retains original player image scale and source assets. Desktop calibrated welcome permits overflow for protruding portraits. Smaller font 10–11, button width 76, gap 4, 44px target height retained. Square 32px inventory and car cells, 44px catalog tiles, 32px owned tiles, 32 catalog/8 player/3 car counts preserved; reduced shop padding and common dialogue width. New square and bottom-anchor checks; actual visible anatomical crop and compactness pending CI/owner review. Exact 16:9 migration remains open. MAIN/VERSION unchanged.

---

## V2 HUD material and portrait framing — 16.12.2026

Owner provided portrait/phone reference frames and requested recessed HUD-style shop and inventory sections. Candidate uses original dash-leather and dash-cluster palette, inset shadows, instrument bezels, section/outer padding and spacing; preserves small 16px item artwork, persistent grids and confirmation. Portrait crop bottom anchored, independent artwork offsets retained, decorative regions pointer-transparent. Seven additional Lab controls (127 visible total), tests assert recessed section padding and shadows. Actual anatomical waist crop and non-overlap still require visual calibration against owner references; no asset modifications. Previous HEAD ec7a768 full CI PASS. New CI and visual acceptance open; MAIN/VERSION unchanged.

---

## V2 reading flow — 16.12.2026

Owner approved combined shop layout. HEAD f20c8f8 Unit/Catalog and all browser shards except mission-yaichnitsa PASS; mission failed before test due Microsoft apt HTTP403; rerun requested and in progress when inspected. New candidate: defer answer/transaction controls until full text plus 2500ms configurable reading delay (or explicit click/Enter/tap); manual mode suppresses automatic progression; passive messages retain single reading pause; generation guards and listener cleanup. Shop immediate and reduced-motion behavior retained. Added real-time browser assertions for manual/automatic reveal and 1280x720 screenshot. Exact 16:9 coordinate migration remains open. MAIN/VERSION unchanged; full new CI required.

---

## V2 combined shop window — 16.12.2026

Owner reference: shared dialogue width, independent height, catalog and player inventory inside a single portrait-free shop surface, dedicated confirmation zone. Native shop candidate retains 32 catalog cells and 8 owned cells during quantity selection, sale and trade. Confirmation disabled until selection; actual transaction remains through validated session. Icon artwork remains 16px; small cells and 44px purchase targets retained. Lab binds shop width to npcPanelWidth, adds height, grid gap, owned cell size and footer height; old shopWidth retained for JSON compatibility only (not a visible control); 120 visible sliders. New CI and visual acceptance pending; MAIN/VERSION untouched.

---

## V2 compact inventory/shop — 16.12.2026

Owner clarification: minimal screen footprint. Candidate defaults: 16px icons; shop width 438px, inventory width 244px, compact 2px spacing; shop interactive cells retain at least 44px target height, passive inventory cells 32px. Names and stock retained in accessible DOM and title, prices/counts visible. Four new controls: independent shop width/icon size/cell height and inventory cell height; 117 total. Original sprites unchanged. New CI and visual acceptance pending. Previous HEAD 562971f Unit/Catalog PASS, browser in progress when checked.

---

## Dialogue UI V2 — 16.12.2026

Owner approved eight visual changes. Candidate: ordinary dialog close X hidden, balance only shop/inventory, portrait-free shop surface with 32 cells (3 real goods + 29 placeholders), inventory 8 player + 3 reserved car slots (no new vehicle upgrades or capacity semantics), icons 24px, larger portraits, single-line smaller text/buttons with 44px touch minimum, 2500ms normal passive reading pause and manual continue, lab 1280×720 default plus pause/auto controls. Reduced-motion tests use shortened passive delay; exact 16:9 coordinate migration, choice reveal pacing and actual visual approval still open. Original HUD materials and source assets retained. Full CI required before merge; no VERSION bump.

---

## D.4.6 — fullscreen CI correction (16.12.2026)

HEAD 3ef3488: Unit/Catalog PASS, browser 49626221407 FAIL exclusively in dialogue-roadside-browser: JSON.parse on innerText of collapsed report. The report remains collapsed by design; tests read textContent, not rendered visibility. HUD shared height token now resolves to numeric CSS px from the actual iframe height for reliable measurement; normal exact-size preview is scrollable, fullscreen scenario changes avoid scrollIntoView. No changes to original HUD assets, gameplay or VERSION. Full CI and owner visual acceptance pending. MAIN ef42a43 unchanged; post-merge runs not returned by connector.

---

## D.4.6 — полноэкранное рабочее место (15.12.2026)

PR #363 объединён по решению владельца: MAIN ef42a43; pre-merge CI 4d57ecf PASS. Визуальная приёмка выявила неудобство вертикального редактора и некорректный HUD. Новый пакет: двухколоночное рабочее место, отдельный скролл правой панели, полноэкранный режим и скрытие меню, сохранение исходного iframe без перезагрузки, пропорциональное масштабирование полного кадра при фиксированном CSS viewport, согласование переменной --cluster-height с высотой штатного HUD. Прямая ссылка dialogueLab=1 открывает полноэкранный эталон 1024×609 с HUD и рабочей калибровкой. Добавлены проверки fit, HUD token, меню, возврата из полного экрана. Новый CI и визуальная проверка владельцем открыты. VERSION не изменён.

---

## D.4.6 — Owner workspace ergonomics (15.12.2026)

Владелец утвердил состав редактора 111 регуляторов / 20 групп; это не утверждение итоговой геометрии. HEAD d48683b: Unit/Catalog PASS, browser labs ещё выполнялся на момент проверки (49622203062). Добавлены опциональное закрепление кадра, поиск по названиям групп/ключам, счётчик, раскрытие/сворачивание групп, независимый сброс группы с сохранением остальных значений. Тесты проверяют фильтрацию, закрепление, раскрытие и изолированный сброс. Редактор/JSON schema 1 сохранены. Новый CI и ручная калибровка открыты. MAIN/VERSION не изменены.

---

## D.4.6 — Owner precision controls (15.12.2026)

HEAD 134b81e: Unit/Catalog PASS, browser infrastructure FAIL HTTP 403 packages.microsoft.com during Playwright install (49621267119). Добавлены 111 синхронных ползунков/числовых полей в 20 группах, включая независимые параметры панелей, текстовых зон, портретов, кнопок (до 8 по позиции, индивидуальные смещения и размеры, 0=авто для размеров), кошелька, телефона, магазина/инвентаря и анимаций. JSON schema 1 сохраняется, импорт старых файлов дополняется defaults. Параметры применяются только при включённой калибровке; размеры — минимальные или ограниченные доступным пространством, длинный текст не обрезается, 44px touch targets сохранены. Независимые координаты welcome — только при достаточном размере сцены. Перетаскивание непосредственно в кадре не реализовано. Добавлен тест числа контролов и двусторонней синхронизации, новый CI необходим. MAIN/VERSION не изменены.

---

## D.4.6 — внутреннее расположение welcome (15.12.2026)

HEAD d2a5bce: Unit 49619339635, Catalog 49619339541, Browser/Release 49619339445 PASS; labs 16916319091. Reference evidence получено. Добавлен отдельный welcome-only вариант внутренней компоновки для калибровки: компактные отступы, адаптивная сетка ответов, минимум 44 CSS px, перемещение кошелька выше NPC, независимый масштаб и вертикальный сдвиг исходного изображения внутри crop (без изменения LIBRARY), диагностические контуры без замены материала. Добавлена проверка walletOverlap и touch targets при reference capture. Более узкие кнопки при четырёх ответах — адаптивное исключение, не изменение канона трёх ответов; при необходимости сетка переносится и панель растёт. Итоговые размеры, попадания и визуальная приёмка требуют нового CI; production не изменён. MAIN/VERSION сохранены.

---

## D.4.6 — Native HUD evidence fix (15.12.2026)

HEAD f1efb67: Unit/Catalog PASS, labs FAIL (49617943332/job/152805248342), assertion HUD must have measurable geometry. Причина: road-lab-bridge намеренно скрывает .drive-hud и растягивает viewport на весь iframe. Добавлен отдельный опциональный флаг штатного HUD в Dialogue Lab, сохраняющий исходный режим Road Lab по умолчанию; используется существующая DOM-панель, а не копия. При reference capture HUD включается, при завершении проверяется возврат к скрытому состоянию. Исходная проверка геометрии HUD не ослаблена. Новый CI и визуальная приёмка открыты. MAIN/VERSION не изменены.

---

## D.4.6 — Reference viewport evidence (15.12.2026)

HEAD 09a3f41: полный CI PASS (Unit 49609239985, Catalog 49609239720, Browser/Release 49609239952; labs 16913632340). Предыдущие JSON фиксировали runtime, applied=false. Исправлен размер фиксированного iframe с учётом рамки: внутренний viewport 1024×609. Добавлены парные PNG/JSON welcome runtime и calibrated, calibrated inventory и phone; проверки точного viewport, applied/grid, конечных отклонений, измеримости HUD, очистки overrides и неизменности экономики. Полная видимость HUD записывается как диагностический факт, не как искусственный PASS. Отклонения от канона остаются предметом визуальной приёмки. Новый CI не подтверждён. MAIN/VERSION не изменены.

---

## D.4 RC — исправление focus lifecycle инвентаря (15.12.2026)

HEAD 2887524: Unit/Catalog PASS, Browser/Release FAIL в [dialogue-roadside-browser](https://github.com/eznzz/crime-rush-engine/actions/runs/49600781434/job/152743723941): отсутствует Inventory в geometry.targets. Исходный inventory blur handler закрывал окно при переходе к родительской панели измерения. Внесён ограниченный флаг только для явно открытого Dialogue Lab inventory в roadside lab; очистка ввода, закрытие при скрытии документа, обычный inventory blur и production сохранены. Флаг снимается при закрытии окна и сбое открытия. Добавлена проверка сохранения open при измерении и восстановления штатного blur после закрытия; исходная проверка geometry.targets сохранена. Новый CI и визуальная приёмка открыты. MAIN/VERSION не изменены.

---

## D.4 Precision Calibration — текст, кнопки, инвентарь и доказательства (15.12.2026)

HEAD a26cf88: Unit/Catalog/Labs/Release PASS; полный Browser CI ещё выполняется (49597130594). Добавлены рабочие координаты текста NPC/player, группы ответов и инвентаря, ширина и интервал кнопок с сохранением минимальной сенсорной цели. Отчёт включает текст, группу ответов, инвентарь. В browser suite добавлены полные PNG iframe с HUD и окнами и JSON замеров welcome/inventory. Ручной экспорт полного PNG из интерфейса не реализован: кнопка инструкции явно отличает canvas PNG от браузерного скриншота. Координатная калибровка остаётся экспериментальной, при компактном размере потоковая компоновка, соответствие эталону не утверждено. Новый CI нужен. MAIN/VERSION и production runtime не изменены.

---

## D.4 Precision Calibration — кандидат (15.12.2026)

HEAD 8ab4bb4: Unit, Catalog, Browser/Release PASS (49585236281, 49585236282, 49585236372). Добавлены scene-relative масштаб, координаты welcome/портретов/телефона, измерение отклонений (±2 эталонных px), тайминги и импорт JSON с валидацией и атомарным применением. Координатная подстройка только в лаборатории при S≥0.75; компактные/транзакционные состояния сохраняют потоковую компоновку. Добавлены проверки валидного и невалидного импорта и отчёта. Production default печати 25 ms неизменён. Новый CI не подтверждён. Открыто: точное позиционирование текста, кнопок, инвентаря, всех динамических состояний, полный PNG и визуальная приёмка. MAIN/VERSION не изменены.

---

## D.4 — Dialogue Lab V1, первый интегрированный пакет (15.12.2026)

Предыдущий HEAD aa4ad95: [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49581428492), [Catalog PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49581428605), [Browser/Release PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49581428506). Владелец разрешил начать Dialogue Lab до окончательной визуальной приёмки. Добавлен раздел существующего Roadside Lab и ссылка из Scene Lab, работа с нативным iframe (без копии интерфейса), прямые сценарии welcome/fuel/repair/shop/inventory/call/SMS, рабочие размеры панелей/портретов/телефона/предметов, пресеты viewport, сетка, замеры DOM и hit targets, экспорт JSON, reset и возврат runtime. Калибровка только в лабораторном iframe, production CSS/ресурсы и VERSION неизменны. Добавлены браузерные проверки входа, измерений, применения/сброса и отсутствия изменения баланса. Новый CI не подтверждён.

D.4.2–D.4.5: первый функциональный срез. Открыто: точные координаты X/Y и масштабирование относительно scene rect, управление таймингами, импорт JSON, экспорт полного композита PNG (не только canvas), автоматическое сравнение с эталонной геометрией, полная проверка сценариев и визуальная приёмка. Не заявлять точное соответствие канону. D.3.9/merge остаются открыты. MAIN не изменён.

---

## D.3.9 — повторный аудит runtime (15.12.2026)

HEAD [a6b984f](https://github.com/eznzz/crime-rush-engine/commit/a6b984fe7b4e34fc9b0ebc5e35f2936bafd4523e): [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49564119467), [Catalog PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49564119629), [Browser/Release 10/10 PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49564119504). Исправление hit testing подтверждено. Получен и просмотрен [browser-labs](https://github.com/eznzz/crime-rush-engine/actions/runs/49564119504/artifacts/16892903201), 9 PNG. Компактный iframe 786×240 CSS px, диалог x=31.4375..754.546875, y=8..232 (224 px), overflow=0, все 5 кнопок высотой 44 px. Работоспособность подтверждена, но портреты всё ещё слишком мелкие и видны почти в полный рост, телефон почти не выступает, компактный режим чрезмерно перекрывает сцену. Внесён кандидат: отдельный crop-контейнер с overflow:hidden, исходное изображение пропорционально ширине, нижняя привязка, компактные интервалы, выступ телефона и ширина inventory. Проверка реального обрезания добавлена в browser suite. Новый CI и визуальная проверка нужны; точная геометрия эталона пока не сертифицирована. D.4 Dialogue Lab остаётся следующим самостоятельным пакетом. PR #363 открыт, MAIN/VERSION не изменены.

---

## D.3.9 / D.4 — каноническая геометрия и регрессия ввода (15.12.2026)

Владелец одобрил спецификацию Dialogue UI Standard V1.0 и предложил отдельный тестовый режим позже. Геометрия зафиксирована в crime-rush/docs/DIALOGUE-STANDARD.md; текущее CSS-соответствие точным координатам не сертифицировано. HEAD ba13333: Unit и Catalog PASS, Release PASS, Browser/Release FAIL: [labs](https://github.com/eznzz/crime-rush-engine/actions/runs/49560534980/job/152598832811) — увеличенный портрет Fuelman перехватывает клик #roadsideClose. Исправление: pointer-events:none на декоративном портрете, приоритет слоя header/close; обычный Playwright click сохранён, добавлена проверка elementFromPoint. Новый CI и повторная визуальная приёмка открыты.

D.4 — Dialogue Lab V1, самостоятельный последующий пакет, не реализован:
- D.4.1: формализация стандарта — документация утверждённой целевой геометрии внесена; реализация и проверка остаются открыты.
- D.4.2: режим Scene Lab на реальных runtime-компонентах, сценарии NPC/player, телефон, магазин, инвентарь, сервис.
- D.4.3: калибровка координат, размеров, кропа, типографики, анимаций, desktop/mobile; сетка и границы.
- D.4.4: экспорт JSON, скриншоты, сброс к канону; без автоматической записи калибровок в MAIN.
- D.4.5: проверка геометрии, интерактивных целей и отсутствия перекрытий; D.4.6: приёмка владельца.

PR #363 открыт, MAIN/VERSION и исходные ресурсы неизменны. D.3.9 требует полного CI точного HEAD и визуальной приёмки до merge.

---

## D.3.9 — Фактическая визуальная проверка (15.12.2026)

HEAD [996cdcc](https://github.com/eznzz/crime-rush-engine/commit/996cdcc781afac11fb04df0a450e6bfffe2d1d4f): [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49558622748), [Catalog PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49558622559), [Browser/Release 10/10 PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49558622703). Из [browser-labs](https://github.com/eznzz/crime-rush-engine/actions/runs/49558622703/artifacts/16888605664) получены и просмотрены 9 фактических PNG: desktop welcome/refuel/shop/inventory, compact welcome/purchase, phone incoming/call/SMS. Рабочие спрайты и HUD-палитра подтверждены визуально. Выявлены отклонения от референса: маленькие портреты и телефон, чрезмерная высота панелей, высокая доля перекрытия сцены в compact. Кандидат исправления: независимое от высоты панели кадрирование портретов, увеличение телефона, сокращение отступов, отображение баланса только в контекстах обслуживания/торговли. Исходные ресурсы, HUD, экономика и физика неизменны. Новый CI, повторный просмотр скриншотов и приёмка владельца ещё открыты. MAIN/VERSION не изменены, PR #363 не объединён.

---

## D.3.5a/b — Inventory Asset Set V1 (15.12.2026)

Владелец утвердил полный набор: аптечка, вода, хот-дог. Предыдущий HEAD [2be6098](https://github.com/eznzz/crime-rush-engine/commit/2be6098ab695cab5d12dc1f090a1b4922c8c0f65) — [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49554658765), [Catalog PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49554658504), [Browser/Release PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49554658487).
- D.3.5a: утверждённая графика сохранена, без повторной генерации. Три вырезанных из исходного изображения предмета, общий runtime-атлас 192×64 (кадры 64×64), прозрачность, единая нижняя привязка, оптимизированная палитра, WebP lossless 2756 байт. SHA256 15073108b7bc29a84093050ba01c56d7ac5e44cb7018a2cfcfe5c0f1b314765c.
- D.3.5b: support/inventory-items.webp зарегистрирован в LIBRARY; manifest 569. CSS-пиктограммы заменены растровыми ресурсами магазина, продажи и инвентаря. food сохраняется как стабильный ID; отображаемое название «Хот-дог», цены 200/100 ₽ неизменны.
- D.3.8: добавлены проверки декодирования, прозрачности, размеров, трёх состояний карточек и названия товара. Новый полный CI и фактическая визуальная приёмка ещё не подтверждены.
- D.3.9: следующий крупный пакет — устранение обнаруженных регрессий, проверка полного CI, визуальная приёмка на desktop/mobile, merge и post-merge CI. Не менять VERSION, оригинальный HUD, физику, калибровки. Автоматические миссионные звонки, использование предметов и постоянное сохранение за пределами текущего V1. Stable publication отдельно.
PR #363. MAIN без изменений.

---

## Актуальная контрольная точка — Shop & Inventory UI V1 (15.12.2026)

Владелец утвердил визуальную концепцию магазина и инвентаря: карточки товаров, цену покупки/продажи, фактическое количество предметов, общие слоты и материалы оригинального HUD CRIME RUSH. Самостоятельная зелёная тема исключена. Принятие концепции не означает приёмку фактических скриншотов на всех устройствах.

Кандидат [06d9a90](https://github.com/eznzz/crime-rush-engine/commit/06d9a9026946c3839271130e37fcd56bfec92623), [PR #363](https://github.com/eznzz/crime-rush-engine/pull/363): [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49553827082), [Catalog PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49553827220), [Browser/Release](https://github.com/eznzz/crime-rush-engine/actions/runs/49553827212) на момент фиксации ещё выполняется. Исправление standalone manifest 567 → 568 и проверка загрузки phone-states.webp внесены; окончательный результат нового CI ещё не подтверждён. 

| Этап | Статус |
|---|---|
| D.1–D.2 — Dialogue, Economy, Inventory V1 | Функциональность реализована; предыдущие контрольные точки CI PASS, в составе открытого PR |
| D.3.1–3 — HUD, панели NPC/игрока, анимация | Концепция утверждена, реализация внесена, итоговая визуальная проверка открыта |
| D.3.4 — Shop UI V1 | Компоновка утверждена владельцем, реализована, новый полный CI ожидается |
| D.3.5 — Inventory UI V1 | Компоновка утверждена владельцем, реализована с временными CSS-пиктограммами |
| D.3.5a — Asset Production | Следующий пакет: канонические пиксельные спрайты аптечки, воды и еды |
| D.3.5b — Asset Integration | После утверждения графики: нормализация масштаба/ракурса, прозрачность без внешних теней, регистрация LIBRARY, замена CSS-пиктограмм в магазине и инвентаре |
| D.3.6–7 — Phone Runtime/Sprite/Preview | Телефонный дизайн принят, атлас подключён, браузерные проверки состояний на 8e6d6f4 PASS; автоматические события миссий ещё не реализованы |
| D.3.8 — Integration CI | Проверка нового HEAD, самостоятельного LIBRARY, транзакций, телефонных состояний, компактной компоновки и скриншотов |
| D.3.9 — Acceptance & merge | Фактическая визуальная и мобильная приёмка, полный CI точного SHA, merge и post-merge CI |

Текущие цены и правила экономики сохраняются. Не изменять оригинальный HUD, физику, исходные спрайты, калибровки или VERSION. MAIN остаётся b938146; публичная публикация Stable — отдельная задача. Более ранние контрольные точки ниже являются историей, а не текущим статусом.

---

## D.3.4–5 — HUD shop and inventory cards (15.12.2026)

Phone atlas HEAD 8e6d6f4: Unit, Catalog and all browser shards PASS; release standalone assertion failed on manifest 568 vs old 567. Update exact expected count to 568 and check standalone atlas decoding 312 × 124. Shop buy/sell screens now present shared item cards with configured price and current owned quantity, inventory uses matching slots. CSS pictograms are temporary, not owner-approved item artwork; no new binary item assets or economic changes. Browser assertions and shop screenshot added. Full CI of this package and visual acceptance pending. PR #363, MAIN and VERSION unchanged.

---

## D.3.6 — Канонический Phone Sprite V1 (15.12.2026)

Владелец утвердил дизайн телефона. Предыдущая контрольная точка [518f64d](https://github.com/eznzz/crime-rush-engine/commit/518f64ddb427cca30a14b0bc36ea2d8be39ebeef): [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49546748333), [Catalog PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49546748132), [Browser/Release PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49546748116). PR #363.

- D.3.6.1: дизайн принят владельцем, повторная генерация не проводилась.
- D.3.6.2–5: исходный дизайн нормализован на общей геометрии, три состояния LCD (call, sms, active), 104 × 124 px каждый. Runtime-атлас 312 × 124 px, 4590 bytes, WebP lossless после оптимизации общей палитры до 48 цветов; одинаковый альфа-канал и корпус, изменения только внутри LCD. LIBRARY support/phone-states.webp, запись в manifest.js, SHA256 803e97d6de12f7a679a14f8f52f97e462870269fa835ca905b0fe350b6c85da1. CSS-макет заменён атласом; переключение background-position 0/50/100%, без дополнительной трансформации и тени. HUD не изменён.
- D.3.6.6–7: браузерная регрессия расширена: загрузка атласа, размеры, идентичность альфа-каналов и корпуса, состояния, результаты звонка/SMS, сброс, скриншоты. Новый полный CI и визуальная проверка ещё не подтверждены.
- D.3.4–5: канонический магазин и предметные спрайты остаются открыты. Автоматические телефонные события миссий ещё не подключены. VERSION и MAIN без изменений. Публикация Stable отдельно.

---

## D.3 — Canonical HUD Interaction & Phone V1 (15.12.2026)

PR [#363](https://github.com/eznzz/crime-rush-engine/pull/363), branch dialogue-v1-fuelman. Verified baseline [8a3addd](https://github.com/eznzz/crime-rush-engine/commit/8a3adddb72b49ed2dbe059cde06e2c2d667bdc35): [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49545486170), [Catalog PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49545486117), [Browser/Release PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49545486015). This baseline did not exercise the standalone phone component. D.2 default dialogue activation implemented and verified; explicit dialogue=0 compatibility retained. D.3 owner approved composition, separate NPC/player panels and phone/SMS concept; rejected green theme. Use original HUD dash-leather.svg, neutral controls, BeetlePixel, bronze-grey frame, amber numeric readouts, green only for LCD. No change to accepted HUD, physics, prices, character assets or VERSION.

| Stage | Status |
|---|---|
| D.3.1–3 HUD materials, sequential panels and animation | Implemented; visual acceptance open |
| D.3.4 dedicated store presentation | Open; existing functional shop uses shared style |
| D.3.5 graphic inventory | Text grid styled; original item artwork pending |
| D.3.6 Phone V1 | Non-modal runtime mounted in native Drive; call accept/decline, SMS, choice result event, modal conflict/reset handling; provisional CSS handset |
| D.3.7 Phone preview | Roadside Lab buttons Test call / Test SMS |
| D.3.8 Browser verification | Extended scenario and screenshot artifacts; fresh CI pending |
| D.3.9 Visual acceptance, final integration | Open; real device review and canonical handset artwork pending |

Phone events are manually triggered in Lab; no automatic mission calls or actual mission effects yet. No phone modal or deliberate driving pause. Full CI on exact final head and owner visual acceptance before merge. MAIN remains b938146; stable publication still separate.

---

## Dialogue / Economy / Inventory V1 — D.2 acceptance checkpoint (15.12.2026)

PR [#363](https://github.com/eznzz/crime-rush-engine/pull/363), verified functional HEAD [803e263](https://github.com/eznzz/crime-rush-engine/commit/803e26375d6152a85743153eab3ae6c5fdeeeb76). [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49539196603) · [Catalog PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49539196325) · [Browser/Release PASS, 10/10](https://github.com/eznzz/crime-rush-engine/actions/runs/49539196308). The dedicated dialogue-roadside-browser suite passed in 34 seconds: all five roadside contexts, NPC portrait loading, cancellation, paid refuel and repair, purchase, trade, resale, inventory modal and run reset. Expected final balance 3540 ₽, one medkit and one water, verified by browser assertions. Diagnostic paused Lab inventory access fixed; normal driving guard retained.

D.1a/b and D.2.1–4 implemented and automated verification PASS on the functional HEAD above. D.2.5 responsive CSS implemented; dedicated real-device and owner visual acceptance still open (general mobile CI is not dedicated dialogue mobile acceptance). D.2.6 default activation and D.2.7 final merge remain open. Preview via Roadside Lab `?dialogue=1`, select complex and diagnostic fuel stop. Ordinary service menu unchanged. Provisional prices: 5000 ₽ starting balance, fuel 30 ₽/%, repair 50 ₽/% (10% step), medkit/water/food 500/100/200 ₽, resale 250/50/100 ₽, barter one medkit for three water. Inventory 99 per ID, run-scoped, no consumption or persistent storage. No VERSION, physics, calibration or artwork change. This documentation update requires fresh CI; no public Stable publication claimed.

---


## D.1b / Economy & Inventory V1 — 15.12.2026

Owner approved minimal functional services and requested inventory purchases plus future dialogue barter/resale. Candidate opt-in `dialogue=1`: wallet 5000 ₽; fuel 30 ₽/%; repair 50 ₽/% (existing 0.5 condition step = 10% = 500 ₽); medkit 500, water 100, food 200. Prices provisional. Shop purchases add real item counts; current dialogue displays wallet, inventory and quote. Pure economy API `buy`, `exchange({give,receive,money})`, `sell` supports atomic item exchange, removal/addition and resale; no negative stock/balance, max 99 per ID. Dialogue UI for barter/resale is implemented; final pricing remains future work. No consumption, persistence, income or new gameplay survival effects. Existing run reset clears test wallet/inventory; no reset on dialogue close. Ordinary menu unchanged until acceptance. Full CI and live browser tests required; no VERSION change.

---

## Dialogue V1 — новый этап разработки (15.12.2026)

Владелец утвердил внедрение самостоятельной системы диалогов и контекстных действий. [Dialogue Standard V1](crime-rush/docs/DIALOGUE-STANDARD.md). D.1a — foundation candidate: чистая модель, сценарий Fuelman, unit-тесты переходов, отмены, доступности, подтверждения и изоляции сессий. D.1b — портреты из текущих спрайтов, DOM/CSS, текстовая анимация, адаптер существующих операций АЗС, native Drive и Roadside LAB. D.2 — Scene Lab preview, интеграционные браузерные тесты всех пяти конфигураций, мобильная и визуальная приёмка. Интеграция в игровой runtime выполнена в экспериментальном режиме dialogue=1. Не менять экономику, физику, исходные ресурсы и VERSION. Релизная база 4654b51 (ENGINE 2.0.0 / LIBRARY 1.0.0) остаётся отдельно проверенной; публичные Stable releases и Pages пока не подтверждены. Новый PR требует собственного полного CI.

---

## Stable release candidate — 15.12.2026

Owner approved ENGINE 2.0.0 and LIBRARY 1.0.0 and requested publication. RA.1–RA.5 accepted by owner; exact runtime MAIN 2165709 and documentation MAIN 470547c passed full CI. [Unit](https://github.com/eznzz/crime-rush-engine/actions/runs/49522476334) · [Catalog](https://github.com/eznzz/crime-rush-engine/actions/runs/49522476185) · [Browser/Release](https://github.com/eznzz/crime-rush-engine/actions/runs/49522476326). This version-only and documentation candidate requires fresh full CI, merge, exact MAIN verification and confirmed Pages before publication. No tag or published Stable release is claimed. See [release notes](https://github.com/eznzz/crime-rush-engine/blob/stable-engine-2-library-1/RELEASE-NOTES.md). No new gameplay, physics, calibration or asset changes.

---

## Актуальная контрольная точка — 15.12.2026

Последний интегрированный и проверенный runtime MAIN: [2165709](https://github.com/eznzz/crime-rush-engine/commit/2165709d97051c8189482fbad5d85ceb693e6b6e), merge #359. L.0–L.6 завершены. Post-merge CI точного SHA: [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49513951449), [Catalog PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49513951533), [Browser/Release PASS, 10/10](https://github.com/eznzz/crime-rush-engine/actions/runs/49513951543).

### Состояние проекта

| Пакет | Фактический статус |
|---|---|
| L.0 — Active Routes | MAIN #330/#333/#334; завершён |
| L.1 — Legacy Loaders | MAIN #339–#341; закрыто с L.4/L.5 |
| L.2 — Legacy API | MAIN #339–#341/#353/#354: исторический lifecycle, старые SpriteLibrary API и недостижимые Garage branches удалены; Legacy Runtime Adapter удалён в #358 |
| L.3 — Physics | MAIN #338; 21 канонический профиль |
| L.4 — Registry Cleanup | MAIN #358: L.4.1–L.4.6 завершены; полный обязательный CI PASS |
| L.5 — Physical Assets | MAIN #359: 60/60 precomposed WebP перенесены, исходные blob сохранены; PASS |
| L.6 — Final Audit | MAIN #359: полный CI и post-merge CI PASS; отдельная Release Acceptance открыта |
| W.1–W.8 — Wheel Rendering | MAIN #344/#346/#348–#352 |
| W.9 — Sidewall Rotation | MAIN #356; все обязательные CI PASS, визуальная приёмка подтверждена владельцем 15.12.2026 |
| Roadside Atmospheric Fog | MAIN #355; все обязательные CI PASS, визуальная приёмка открыта |

### Последние интеграции

| PR | Изменение | Merge SHA (short) |
|---|---|---|
| #352 | W.8: регрессионный аудит колёс | `200f7ad` |
| #353 | Удалены устаревшие API высоты/контакта SpriteLibrary; каноническая проекция 204 px | `e1a0f49` |
| #354 | Удалены недостижимые Garage mode/departure branches | `8c119ec` |
| #355 | Туман текстурированных поверхностей и непрозрачных деталей дорожных комплексов | `f4878e8` |
| #356 | Вращение плечевого рельефа и боковины T01/T02 при движении | `8b38c0d` |

Канонический автопарк: 21 модель (12 личных / 9 traffic), 21 физический профиль, 5 ракурсов на модель. В MAIN #358 реестр Native-only; legacy-дескрипторы, fallback, runtime adapter и R11 registration удалены. Сохранить семь калибровок владельца #343, персонажей Fuelman/No-Face #345, канонические кузова, пять дорожных комплексов, геометрию дороги, HUD, звук и атмосферу.

### L.4 — завершённые критерии (история реализации)

| Подэтап | Работа / критерий завершения |
|---|---|
| L.4.1 | Scene Model: исследовать исторические сцены, явное отображение старых ID/ракурсов на канонические без изменения сохранённых координат, масштаба и персонажей; неизвестные ID не подменять произвольно; тесты импорта и рендеринга |
| L.4.2 | Удалить legacyModels и старые дескрипторы после миграции потребителей |
| L.4.3 | Удалить fallback resolve/resolveRenderable и старые capability gates; сохранить обоснованные aliases импорта калибровок |
| L.4.4 | Физически удалить Legacy Runtime Adapter после проверки всех потребителей |
| L.4.5 | Аудит R11 installer/archive compatibility; удалять лишь после миграции необходимых инструментов |
| L.4.6 | Регрессионный аудит 21 модели, Scene Lab, Garage, Drive Lab, Native Mission; полный CI |

Затем L.5: инвентаризация старых precomposed sprites, ссылки из manifest/catalog/release tools, удаление только доказанно неиспользуемых файлов с сохранением Git history. L.6: финальный аудит ENGINE/LIBRARY, CRC/SHA256, extracted smoke, документация, полный CI точного SHA.

### Release Acceptance — 15.12.2026

| Этап | Статус / свидетельство |
|---|---|
| RA.1 — W.1–W.9, визуальная приёмка колёс | PASS — подтверждение владельца |
| RA.2 — атмосферный туман | PASS — подтверждение владельца |
| RA.3 — производительность полной сцены | PASS — подтверждение владельца; численные измерения не предоставлены |
| RA.4 — реальные мобильные устройства | PASS — подтверждение владельца; модели устройств не предоставлены |
| RA.5 — непрерывная миссия 360 секунд | PASS — подтверждение владельца |
| RA.6 — MAIN, Pages, релизные архивы | MAIN и архивы PASS; Pages ещё не подтверждён независимым доступом |
| RA.7 — финальная документация и решение о релизе | Этот docs-only PR; собственный CI и решение после RA.6 |

RA.1–RA.5 приняты на основании явного сообщения владельца от 15.12.2026, не как независимые измерения агента. Исторический wheel-only benchmark #351 не является FPS полной сцены; цели 95% и 1–2 ms не сертифицированы. ENGINE 843 entries, LIBRARY 631 entries, 32 исходных ZIP сохранены byte-for-byte; CRC, source SHA256, manifest, isolation, extracted standalone LIBRARY PASS. [Архивы exact MAIN](https://github.com/eznzz/crime-rush-engine/actions/runs/49513951543/artifacts/16865946661). Проверка публичных Pages из текущего окружения недоступна; это не доказательство отказа сайта. Владелец отдельно утвердил ENGINE 2.0.0 / LIBRARY 1.0.0 и запросил публикацию; текущий кандидат меняет VERSION, публикация только после полного CI, exact MAIN и Pages.


Кандидат #358: точный промежуточный head `d96ef5e1a8b8f045560dc99ae66299df3cfe5e78` прошёл [Unit](https://github.com/eznzz/crime-rush-engine/actions/runs/49499053047), [Catalog](https://github.com/eznzz/crime-rush-engine/actions/runs/49499053012), [Browser/Release](https://github.com/eznzz/crime-rush-engine/actions/runs/49499052891). Последующая очистка R11 требует нового полного CI. Installer `tools/install-native-vehicle.py` отсутствует в проверенном дереве; сохранены импортные aliases и envelope T1-SG-1.8. Набережная и Гараж сохранены. Ресурсы, калибровки, VERSION и Stable не изменены.

### L.5–L.6 — история реализации (завершено в MAIN #359)

MAIN [8314e4c](https://github.com/eznzz/crime-rush-engine/commit/8314e4c1bab4da213ea79c540662cb0e38d1753b), merge #358. Проверенный head `424cd0147a85f14f6981b5e91c430efd77e3babb`: [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49500302449), [Catalog PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49500302465), [Browser/Release PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49500302463) (10/10 jobs). ENGINE 903 entries, LIBRARY 691 entries; CRC, SHA256, manifest, isolation и extracted smoke PASS. Audit: 720 library files, 568 visuals, 625 manifest entries, 0 missing/unlisted visuals, 0 missing original bytes, 0 protected path changes, 0 existing cleanup candidates. 258 dynamic-resolution-review + 15 manual-review требуют анализа, не являются разрешением на удаление. Новый аудит выделяет precomposed vehicle/traffic artwork, точные ссылки и directory markers; manifest также является публичным каталогом LIBRARY. Сохранены Гараж и Набережная. Физические ресурсы не удалены; новый SHA требует полного CI. VERSION и Stable неизменны.

Промежуточный аудит #359 (head `0d5d68ab`, Catalog PASS): 60 precomposed WebP, 29 732 110 байт, все опубликованы в LIBRARY. 59 файлов имеют точные ссылки только из старого sprite catalog/extended roster; боковой Победитель дополнительно используется в animations/config.js. Кандидат отключает регистрацию всех старых транспортных спрайтов, сохраняет identity metadata, manifest и физические файлы до проверки динамических потребителей. Это не завершённое физическое удаление. Новый полный CI обязателен.

Итоговый кандидат #359: 60/60 исторических WebP (29 732 110 байт) перенесены без изменения Git blob в `archive/legacy-vehicle-sprites/`, вне ENGINE/LIBRARY/SOURCES. Manifest 627 → 567 записей (625 → 565 учитываемых Resource Audit). Промежуточный SHA `8361062451ac18a8dafdb0e5c80980a5094e4e23` с 59 перенесёнными файлами: [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49511206098), [Catalog PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49511206201), [Browser/Release PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49511206274). Animation переведён на canonical nativeVehicle; итоговый head aa29d19 и post-merge MAIN 2165709 прошли полный CI. Защищены 21 модель/21 physics profile/105 ракурсов, калибровки, персонажи, Гараж и Набережная, 32 исходных ZIP. VERSION/Stable без изменений. RA.1–RA.5 подтверждены владельцем 15.12.2026; RA.6 Pages и RA.7 открыты.

Ниже — исторические контрольные точки. При противоречии приоритет имеет этот актуальный раздел.

## Wheel Rendering Correction — W.8 historical audit checkpoint (15.12.2026)

Verified pre-merge runtime head `291ef5a34ac1d319e87e19e77c7a4f093f7b2bd5`, integrated MAIN `0d820cec8c221fe1f61f55c57285698df0ce59da`. [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49483622612), [Catalog PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49483622666), [Browser & Release PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49483622751). W.8 subsequently merged in #352 after full CI.

| Stage | Status |
|---|---|
| W.1–W.3 | MAIN #344: cylindrical tread, opaque near face, independent inner face |
| W.4 | MAIN #346: shared angular templates (2 styles × 32 bins × 2 detail levels), constant-time raster byte accounting |
| W.5 | MAIN #348: four projected-diameter LOD bands (64/32/16 px), 24/16/8/1 rim phases, full capture/debug default |
| W.6 | MAIN #349/#351: bounded non-evicting warmup, corrected eligible-variant deduplication |
| W.7 | MAIN #350/#351: 12 Chromium cases × 60 samples; JSON report required |
| W.8 | MAIN #352: documentation and strengthened regression coverage |

Raster cache default: 256 entries, 16 MiB estimated RGBA storage; warm insertion ceilings 24 entries / 4 MiB; angular cache maximum 128 plans. Warmup prepares up to eight mission variants and two per primary traffic model, yields between requests and checks cancellation. Friend and additional scene warmup not yet covered. LOD thresholds remain provisional.

### Measured checkpoint (#351, adaptive LOD)

| Vehicles | Cold first frame (ms) | Warm first frame (ms) | Warm mean (ms) | Warm P95 (ms) | Warm raster hit rate |
|---:|---:|---:|---:|---:|---:|
| 4 | 3.9 | 0.2 | 0.90 | 2.4 | 86.0% |
| 12 | 6.8 | 0.5 | 2.16 | 4.4 | 86.8% |
| 24 | 9.7 | 0.8 | 2.79 | 5.1 | 93.3% |

24-vehicle adaptive warm case: 178 raster entries / 2,973,504 bytes (2.84 MiB). These are wheel-only CPU Canvas submission measurements for Classic and Yaichnitsa, not presented game FPS or GPU timing. Warm scenarios include bounded exact first-frame preparation in addition to production traffic warmup; angular plans are shared between cases. 95% hit-rate and 1–2 ms wheel budget remain goals, not certified gates. Manual visual approval of tread/LOD, physical-device performance, full-scene FPS and broader fleet measurements remain open. #342 and #347 closed as superseded. No VERSION change or Stable release.

### Resume Legacy Physical Retirement

L.3 physics consolidation is integrated (#338). L.1/L.2 loader and historical lifecycle removals are integrated (#339–#341), but remaining legacy rendering and registry branches require source-level audit before deletion. L.4 registry, L.5 physical assets, L.6 final documentation/release audit remain open. Seven owner calibrations (#343) and Fuelman/No-Face (#345) are integrated. Preserve these inputs. Older checkpoints below are historical, not statements of current MAIN.

> L.1/L.2 checkpoint: PR #339 and #340 merged after full CI. This candidate removes precomposed drive manifest, rare traffic loader, prefetch queue and obsolete frame-selection API. Native friend traffic remains owned by CrimeRushRoadRuntime. Remaining legacy render/registry branches are not retired yet; full CI required. VERSION and calibration unchanged.

> MAIN `1edf09a5bb5dd91d4e9bb4e0b8d67fa089c6bc6d`: пять новых кузовов Solyanka синхронизированы с artwork.json, точными заменами Resource Audit и общим CI-валидатором. 600 × 256, lossless RGBA, VP8X/VP8L/PSAI по заголовкам; декодирование и браузерная приёмка требуют нового CI. Калибровки, VERSION и Stable не изменены.

> Синхронизация кандидата #338: актуальный MAIN `f6177120251d25d54e0ed50f53e0bea57edb3102` содержит загрузки Vasilisa и Kosmich. В этот кандидат включены оба комплекта метаданных и проверки (10 кузовных файлов), вместе с 21 каноническим профилем физики. PR #337 заменяется этим кандидатом; полный CI нового SHA обязателен. Калибровки и VERSION не менялись.

## Исторический план 2.16 — Legacy Physical Retirement (14.12.2026)

Предыдущая RC freeze не отменяет утверждённую владельцем очистку. Приоритет — завершить Native-only архитектуру без регрессии gameplay и без публикации Stable.

| Пакет | Состояние / критерий |
|---|---|
| L.0 — Active routes | MAIN: #330/#333/#334; старые меню, четыре миссии, fallback renderer и preview traffic закрыты |
| L.1 — Loaders | Открыт: удалить старые SpriteLibrary загрузчики после миграции всех потребителей, сохранить общий loadAssets и character resources |
| L.2 — API | Открыт: удалить CrimeRushDrive historical lifecycle и остальные недостижимые runtime entry points |
| L.3 — Physics | Текущий кандидат: 26 → 21 профилей, native donor IDs, отсутствие legacy fallback; fresh CI обязателен |
| L.4 — Registry | Открыт: убрать Legacy descriptors, старые capabilities и соответствующие тестовые ожидания; проверить import aliases отдельно |
| L.5 — Assets | Открыт: удалить доказанно неиспользуемые precomposed sprites, manifest entries и release dependencies; исходники сохранить в Git history |
| L.6 — Docs & release | CURRENT/ROADMAP актуализированы этим кандидатом; итоговый audit, CRC/SHA256, extracted ENGINE/LIBRARY smoke, full CI и owner acceptance ещё открыты |

PR #337 (Vasilisa) проверяется отдельно. Не считать физическое удаление завершённым до L.1–L.6. Не снижать тестовое покрытие; сохранить канонические кузова, колёса, подвеску, геометрию дороги, персонажей, пять Roadside комплексов, HUD, звук и атмосферу. VERSION без изменения; Stable только после отдельной приёмки. Ниже сохранена история прежних этапов и контрольных точек.

## Актуальный контракт — 14.12.2026

## RC acceptance opened — 14.12.2026

Exact verified runtime: `6c76a2d46da7a28b3aad1474a03325a9676bd8f2`. [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49176971739), [Catalog PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49176971760), [Browser & Release PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49176971809) (all 10 jobs successful). ENGINE 895 entries, LIBRARY 684 entries: CRC, source SHA256, manifest, isolation and extracted smoke PASS. Audit: 713 library files, 562 visuals, 619 manifest entries; no missing/unlisted visuals, missing original bytes, protected-path changes, retired runtime aliases or retired project paths. [Verified archives](https://github.com/eznzz/crime-rush-engine/actions/runs/49176971809/artifacts/16702966063); [extracted ENGINE requests](https://github.com/eznzz/crime-rush-engine/actions/runs/49176971809/artifacts/16702940891).

Architecture cleanup E.14–E.19 is automated-PASS at this runtime checkpoint. Feature development frozen for acceptance; fix only confirmed defects. The current documentation/UI checklist update does not certify a new SHA until CI reruns. Manual owner acceptance, physical devices, uninterrupted 360-second mission, exact MAIN/Pages checks and release approval remain open. No merge, version change or Stable publication.

Acceptance gates A1–A8: [FINAL-ACCEPTANCE](crime-rush/docs/FINAL-ACCEPTANCE.md).


## E.16–E.19 — consolidated cleanup candidate

Prior exact green checkpoint: `6ec6d36195ba681030cf85420392b4db369974eb` ([Unit](https://github.com/eznzz/crime-rush-engine/actions/runs/49170276824), [Catalog](https://github.com/eznzz/crime-rush-engine/actions/runs/49170276873), [Browser & Release](https://github.com/eznzz/crime-rush-engine/actions/runs/49170276944)). This candidate retires the three obsolete browser globals CrimeRushT1R13Drive, CrimeRushR13Workspace and T1Zip; canonical exports and historical data-import aliases remain. Active JS/HTML architecture tests and resource audit reject reintroduction. Vehicle documentation and visible LAB terminology use Vehicle Standard. The prior audit reported 713 library files, 562 visuals, 618 manifest entries, zero missing manifest/canonical resources, zero archive errors and zero cleanup candidates. The one unlisted garage visual is now registered in the manifest. The identical HD v1/v2 fuel-support assets remain because distinct compatibility pack paths are still supported; 256 dynamic-review and 15 manual-review visuals are not proven unused. No visual or source archive bytes are deleted or altered. Physical-device, visual and owner mission acceptance remain open. Fresh full CI is required; no merge or version change.


Automated checkpoint `3aea40f859b33e3b6b807cf84b3187b4c11e1fcb`: [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49168488481), [Catalog PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49168488484), [Browser & Release PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49168488476). Both standalone STANCE RUSH projects retired (640 files); their last complete tree is retained in Git at `71eb4e6a38f7ddbe864e843647c8b986d01a8e71`. Only ENGINE, LIBRARY, Sandbox and Test Mission are supported; LAB tools remain development utilities. 21 canonical models (12 vehicles / 9 traffic), `vehicle-standard` v1, no active typeVersion, historical import aliases retained. Manual visual review, physical devices, full 360-second owner playthrough, exact MAIN/Pages checks and release approval remain open. No VERSION change, merge or Stable publication. New commits require fresh CI.

### Scope reduction — owner approved

Both standalone STANCE RUSH projects (`stance-rush/`, `final-games/`) are retired from the active repository. Their exact pre-removal contents remain in Git history at `71eb4e6a38f7ddbe864e843647c8b986d01a8e71`. This supersedes earlier frozen-tree requirements. Only CRIME RUSH ENGINE, LIBRARY, Sandbox and Test Mission remain supported; LAB tools remain internal development utilities. Shared originals, source archives and active scene compatibility are retained. CI now enforces absence of retired projects, not presence of frozen copies. No MAIN merge, version change or Stable publication.


**ENGINE 2.0 RC — не Stable.** Последний наблюдавшийся MAIN: `310c4106f363d7503d5140594b2f611fe3b2f417` (PR [#318](https://github.com/eznzz/crime-rush-engine/pull/318), Roadside 5E.28). Все три обязательные pre-merge проверки #318 прошли: [Unit](https://github.com/eznzz/crime-rush-engine/actions/runs/49113606280), [Catalog](https://github.com/eznzz/crime-rush-engine/actions/runs/49113606340), [Browser & Release](https://github.com/eznzz/crime-rush-engine/actions/runs/49113606295). Отдельная проверка точного post-merge MAIN и публикация Pages не подтверждены этим срезом. VERSION: ENGINE alpha.32, LIBRARY alpha.29; релизный тег не создан.

Владелец утвердил этап **2.16 — Release Architecture & Cleanup**. ENGINE 2.0 RC (not Stable). Draft [PR #319](https://github.com/eznzz/crime-rush-engine/pull/319), base MAIN `310c4106f363d7503d5140594b2f611fe3b2f417`. Полная контрольная точка `f3f29c9c` (E.13C): [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49156790860), [Catalog PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49156790931), [Browser/Release PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49156790852). E.14/F `7250c0de`: Catalog и Browser/Release PASS, Unit FAIL в Scene Model fixture (старое имя Renderer); fixture исправлен в кандидате G/H, требуется полный CI. VERSION unchanged: ENGINE alpha.32, LIBRARY alpha.29. Stable, публикация и ручная приёмка отдельно.

### Активная архитектура Roadside — 2.13 C / 5E.28

- ENGINE генерирует объекты в `engine/roadside/sites.js`; LIBRARY владеет общей геометрией `roadside/service-model.js` и проекцией/артом; ENGINE кэширует и интегрирует layout в `engine/world/environment.js`; взаимодействие и транзакции — `engine/gameplay/roadside-live.js`. Native mission, free drive и Roadside LAB используют общий native layout. Канонический native pack: `roadside/assets/` и `roadside/manifest.json`; HD v1/v2 сохраняются для совместимости.
- Пять конфигураций: fuel-small, fuel-big, fuel-service-small, fuel-service-big, service-only. Каждая АЗС имеет магазин. Единая зона остановки с тремя пунктами меню (заправка, сервис, магазин), недоступные услуги показывают пояснение без транзакций. Магазин остаётся заглушкой экономики. Полное прекращение движения для контекста; overlap .60 при соответствующем условии. Service-only halfLength 78.75, halfWidth .27.
- Native манёвровая ширина 1.12, центры through .35 и service .795; legacy остаётся отдельно. Это центры двух траекторий, не гарантия двух независимых полос для всех габаритов. Лимит 25 км/ч при offset > .23 внутри native зоны, не на дороге/обочине до .23. Нет автообъезда, автоматического руления, поднятого островка или коллизии с его разметкой. Коллизии с оборудованием и зданиями сохраняются.
- Островок 5E.28: ширина .402, границы −.040/.362, номинальная длина 511.2072 на АЗС и 370.44 на Service Only, ограничивается сохранением ≥30 единиц на обоих концах full-width segment. Продольный контур .023 как дорожная кромочная разметка, скошенные торцы, диагональная штриховка, прерывистая правая кромочная линия подавлена внутри продольного интервала. Проезжаемость сохранена.
- Контекстная кнопка 5E.26: «>> ОТКРЫТЬ КОНТЕКСТНОЕ МЕНЮ <<», прозрачный body overlay, минимум 48px, отступ 12px над HUD, появление 250ms, исчезновение 200ms, пульсация 1.8s. Владелец сообщил о работоспособности 5E.26; финальная визуальная приёмка 5E.28 отдельно не подтверждена.
- Roadside LAB: [страница](https://eznzz.github.io/crime-rush-engine/crime-rush/scene-lab/roadside/), старт без движения за 2000 единиц, пять типов/автогенерация, seed, модель, повторяемый respawn, PNG и сворачиваемая диагностика. Fuel apron 1520 (tapers 420), service-only 1300 (tapers 380). Два сада, без столиков и физического островка, без парковочной разметки service-only. Дорожные канистры и ремкомплекты не загружаются/не генерируются/не собираются активным Drive, но файлы остаются до аудита; аптечки сохранены.

### Релизный аудит — промежуточный срез E.13C

179 переходных файлов ресурсов (8 258 084 байта) удалены; 21/21 модель и 32/32 Roadside assets в каноническом хранилище. 4 дублирующих Vehicle Modules (49 647 байт) и 5 отключённых Vehicle LAB Editors (40 988 байт) удалены. Schema 10 контролирует целостность оригиналов, frozen-снимка и отсутствие импортов удалённых компонентов. Статический аудит не доказывает недостижимость всех динамических ресурсов. 32 ZIP оригиналов сохранены побайтово в отдельной сборке SOURCES; автономные ENGINE и LIBRARY проверены после распаковки. Пять отключённых R11/R12 модулей удалены на основании расширенного аудита: нет внешних точных ссылок/API, единственный resolved import внутренний. Каталожные исторические идентификаторы, HTML redirects и frozen-копии сохранены. HD v1/v2 и остаточные legacy pickups не удалять без отдельного подтверждения заменяемости.

### Активная транспортная архитектура — E.13A/B

- Канонические `engine/vehicles/renderer.js` и `runtime.js`; нейтральные `vehicle-lab/vehicle-workspace.js`, `vehicle-lab/vehicle-editor.js` и `scene-lab/driving/vehicle-editor.js`. Совместимые глобальные aliases и локальные данные сохраняются.
- TRFC профиль содержит все девять моделей: Пазик и Бычок 2×, остальные 1×; полицейский маячок сохранён. T6 отражает доступность калибровки и тестовой интеграции, production approval не включён.
- E.13B отключает по три R11 script imports в Mission и Scene LAB; дорожный Renderer и Driving LAB используют CrimeRushVehicleRenderer вместо исторических preview API. Тест выезда проверяет обе оси всех 12 индивидуальных Mission паспортов. E.13C удалил пять отключённых реализаций R11/R12; полный CI PASS. E.14 переводит внутренние Runtime, Workspace, Vehicle Editor и Driving LAB на канонические API, сохраняя экспортируемые aliases и локальные данные.

### 2.16 — этапы и оставшиеся gates

| Этап | Задача | Состояние / gate |
|---|---|---|
| A | Инвентаризация и зависимости | Schema 10 PASS; остаточные динамические потребители требуют проверки |
| B | Cleanup | 179 ресурсных и 14 программных файлов удалены; оригиналы и frozen защищены |
| C | Единый транспорт | 21/21 canonical storage, VLS, 12 personal / 9 traffic; TRFC 9/9 и T6 согласованы; индивидуальная визуальная приёмка отдельно |
| D | Постоянные имена | Canonical models, Roadside assets, renderer.js; E.12 нейтральные имена активных LAB редакторов внедрены; старые ID, локальные ключи и API совместимости сохраняются |
| E | Legacy | E.13C PASS; E.14 канонические внутренние API реализованы; тестовый fixture исправлен, новый CI открыт |
| F | Документация | CURRENT/ROADMAP, README, Release Architecture, Vehicle Standard и LAB Standard обновлены; уточнены T1/T5, калибровочные документы и Final Acceptance |
| G | Автономные сборки | ENGINE/LIBRARY/SOURCES CRC, SHA256, состав и manifest PASS; extracted ENGINE и LIBRARY browser smoke PASS на предыдущих проверках; frozen builder неизменен |
| H | Финальная приёмка | Полный CI f3f29c9c PASS; 7250c0de Catalog/Browser PASS, Unit FAIL; G/H требует fresh CI; физические устройства, 360 секунд, owner visual, exact MAIN/Pages открыты |

### Пять оставшихся пакетов до завершения 2.16

1. **E.13C — Final Legacy Cleanup.** Закрыт: пять отключённых модулей удалены, полный CI f3f29c9c PASS, frozen-копии защищены.
2. **E.14 — Final Architecture Unification.** Канонические внутренние обращения Runtime, Workspace и двух редакторов реализованы; требуется полный CI и окончательная проверка остальных потребителей. Сохранить необходимые aliases, ID, форматы и IndexedDB. HD v1/v2, остаточные pickups и прочие ресурсы — отдельная проверка заменяемости; не удалять ради счётчика.
3. **F — Documentation Finalization.** Сверить CURRENT, ROADMAP, README, RELEASE-ARCHITECTURE, транспортные стандарты и LAB-документацию с фактическим кодом и проверенными результатами. Не выдавать calibration-draft за production.
4. **G/H — Full Release Regression.** Полный CI точного кандидата, аудит оригинальных байтов и frozen-деревьев, проверка ZIP CRC/SHA256/состава, автономный запуск извлечённых ENGINE и LIBRARY, сохранность 32 ZIP SOURCES. Не сокращать обязательное покрытие.
5. **H — Final Acceptance.** Явная приёмка владельца, физические iOS/Android, полные ручные 360-секундные миссии и Roadside-сценарии. После разрешения на merge — проверка точного MAIN и Pages. Stable, тег и публикация только после выполнения соответствующих gates и отдельного согласования.

Ориентировочная готовность 2.16: 85–90% по экспертной оценке оставшегося объёма, не измеренный показатель CI и не готовность ENGINE 2.0 Stable. Пять пакетов — план, а не гарантия числа коммитов: выявленные регрессии требуют исправления. Независимые направления можно объединять без обхода обязательных проверок.

Архитектурный принцип: LIBRARY — канонические ресурсы и данные, ENGINE — игровая логика и runtime, LAB — инструменты поверх общего runtime. Не менять игровую механику при реорганизации. Не перегенерировать принятые оригиналы: сохранить байты, паспорта, освещение, колёса, подвеску, номера, размеры, физику и capabilities. Трафик/полиция/грузовики — роли, не отдельные стандарты. Никаких массовых удалений по одному лишь отсутствию буквальной ссылки. `stance-rush/` и `final-games/stance-rush/` заморожены; общие ресурсы, необходимые их потребителям, защищены. Существующее покрытие CI/CD 3.0 не сокращать.

### Оставшиеся задачи и релизные ограничения

2.12 — 180 сочетаний car/character реализованы; реальная приёмка отдельно. 2.13 A/B — индивидуальная визуальная калибровка транспорта и персонажей, не считать завершёнными по CI. 2.13 C — Roadside реализован до 5E.28; ручная проверка пяти типов, подход/остановка/обслуживание/выезд без teleport, отдельный reverse, medkits, touch. 2.14 — LAB Workspace Unification на базе Garage/Drive; 2.15 — Driving Experience & Physics, контакты, трафик, подвеска, звук и освещение; задачи не отменены утверждением 2.16, статус отдельно. Приоритет сейчас безопасная релизная реорганизация, без расширения игрового контента.

Stable только после явной финальной приёмки владельца, полных 360-секундных миссий, физических iOS/Android, полного CI точного релизного коммита, проверки самостоятельных ENGINE/LIBRARY архивов и Pages. Одобрение плана не означает публикацию или завершение этих gates.


### G/H — доказательства и остаточные ресурсы

На `7250c0de`: Schema 10 PASS, 712 файлов LIBRARY, 562 visual, 617 manifest entries; отсутствуют missing manifest/canonical, archive и retirement errors, active-copy candidates и frozen changes. HD v1/v2 (одна пара одинаковых байтов), остаточные pickups и unlisted failrun-garage-720p.webp сохраняются до отдельного доказательства заменяемости; удаления не требуются ради счётчика. Release job: ENGINE 894 entries, LIBRARY 683 entries, CRC/SHA256/manifest/isolation PASS, standalone smoke обеих распаковок PASS, SOURCES 32 оригинальных ZIP byte-for-byte. Это результаты предыдущего кандидата, не подтверждение нового HEAD. Ручные gates: [Final Acceptance](crime-rush/docs/FINAL-ACCEPTANCE.md).

### H — замечания ручной приёмки 13.12.2026

Технический checkpoint `ad2c1c43`: [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49159160378), [Catalog PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49159160231), [Browser/Release PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49159160227). Владелец выявил реальные дефекты; H остаётся открыт. Первый пакет исправляет конфликт площадки/стелы с перекрёстками, остаточную разметку и площадку остановки, spacing городских/региональных знаков, сегментацию проекции островка, уменьшает shake до 40% и отключает композитные маски арок Солянки/Шестёрки независимо от локальной конфигурации. Требуются новый CI и визуальная проверка. Магистральный заезд, ракурсы друга, полная проверка знаков и миграция владельцев/имён (Василиса, Кремовая, Космич-У, Классика) остаются отдельными задачами. Frozen, оригинальные WebP, VERSION и MAIN неизменны.

### H — второй пакет исправлений

`60bff43f`: Unit, Catalog, Browser/Release PASS. Общий nativeFrame для друга и TRFC сохраняет прежний контракт TRFC (18 world units, .20 lateral, mirror, исключение Пазика). Добавлены поведенческие тесты. Проекция motorwayPreviewPlayerX использует authoritative physicalPlayerLane при наличии, не ограничивая повторно координату основной полосой. Это устранение найденного повторного clamp, не подтверждение полного магистрального заезда; необходим реальный тест подхода/заезда/выезда без seek. Городские знаки резервируют общий интервал signSpacing относительно Roadside. Миграция владельцев и названий остаётся открытой. Новый CI обязателен.

### Vehicle Identity Migration — ownership and dependency inventory

В каталоге реализованы 13 связей моделей с владельцами, включая двух владельцев полиции; `oldie-2` соответствует действующему `juls`. Новые aliases `t1-classic`, `t3-vasilisa`, `t3-kremovaya`, `t5-kosmich-u` разрешаются в сохранённые технические ID. Выбор 180 комбинаций и production capabilities не меняются. Запланированные папки/названия зафиксированы в migration-map; физический перенос и переименование ещё не выполнены. Schema 10 дополнен инвентаризацией точных путей и фрагментов для полного дерева активной ветки. После отчёта — перенос тех же WebP blob SHA, обновление всех потребителей и документации, затем полный CI. Frozen неизменны.

### Утверждённый контракт Vehicle Identity Migration

21 модель, два типа `vehicles` (12) и `traffic` (9), единый `vehicle-standard` v1. ID совпадает с директорией и ключом физического профиля, без T1–T6/TRFC. Типы и стандарты прежних паспортов остаются исключительно для совместимого импорта. Индивидуальные геометрия, физика, колёса, свет, номера, звук, масштабы и спецсигналы сохраняются. Исторические sprite IDs необходимо изолировать от новых native IDs. Карта всех 21 переходов зафиксирована в `crime-rush-library/vehicles/migration-map.json` (targetContract). Это утверждённая цель, не реализованный runtime. HEAD `8dcd65f5` — Unit, Catalog, Browser/Release PASS; ручная H приёмка открыта. Расширенный Schema 10 инвентаризирует потребителей typed IDs и type/standard contracts до атомарной миграции.

### Vehicle Identity Migration — automated checkpoint PASS

Сформирован кандидат миграции: 21 модель, `vehicles` (12) и `traffic` (9), `vehicle-standard` v1, ID = директория = ключ физики. Перенесены classic, vasilisa, kremovaya, kosmich-u; оригинальные WebP сохранены. Обновлены каталоги, ENGINE, Workspace и регрессионные тесты. 27 aliases для исторического импорта; конфликтующие локальные записи сохраняются. Автоматические проверки на 3aea40f8 пройдены; ручная приёмка остаётся открытой. MAIN, VERSION и frozen STANCE RUSH не изменяются.

---

## Исторический архив — все прежние статусы ниже неактуальны при противоречии этому срезу

Предыдущий активный контракт и вся история сохранены без удаления; не использовать старые PR, геометрию или приоритеты как действующие инструкции.

## Active contract — 13.12.2026

13.12.2026 — ENGINE 2.0 RC, not Stable. Stacked [PR #309](https://github.com/eznzz/crime-rush-engine/pull/309), base #308 open/unmerged; documentation PR #307 also open. MAIN observed `2505993d022cf2aaf4894ccc857f44511bf7884f`. Runtime checkpoint `4c3b319479bdba03dd0388d7472d2987b791da6b`: [Unit](https://github.com/eznzz/crime-rush-engine/actions/runs/49070065844), [Catalog](https://github.com/eznzz/crime-rush-engine/actions/runs/49070065788), [Browser & Release](https://github.com/eznzz/crime-rush-engine/actions/runs/49070065789) PASS; targeted road iteration skipped. Documentation commit requires its own CI.

- 2.12: mission integration; 180 combinations and real-device/360-second acceptance remain distinct from CI.
- 2.13 A: vehicle visual calibration; B: character visual acceptance; C: Roadside current priority.
- 5E.9A: primary architecture extraction implemented; complete legacy dependency audit pending.
- 5E.9B: native integration, no active road fuel/repair pickups; CI PASS.
- 5E.9C: compact three-parcel territory; CI PASS.
- 5E.9D: drive-first LAB; CI PASS.
- 5E.9E: documentation synchronization; manual acceptance and final cleanup pending.
- 2.14: LAB Workspace Unification using Garage/Drive; 2.15: Driving Experience & Physics.
- CI/CD 3.0 remains frozen; no changes to stance-rush/ or final-games/stance-rush/.

Native Drive uses Roadside HD v3 by default; generation is owned by ENGINE `engine/roadside/sites.js`, shared geometry by LIBRARY `roadside/service-model.js`, cached layout and render integration by `engine/world/environment.js`, service UI and transactions by `engine/gameplay/roadside-live.js`. Native mission and Roadside LAB share release layout/calibration, physics collision and service context. Road canisters and repair kits are no longer loaded, generated or collected by active Drive; medkits remain. Inert historical files and non-native compatibility previews remain pending complete reference audit. Frozen STANCE RUSH unchanged.

Five types: fuel-small, fuel-big, fuel-service-small, fuel-service-big, service-only. Fuel types always have shop; fixed player pump, separate repair stop for combined sites. Corridor width 1.00, through offset .25, service offset .795, stop length 105 and overlap >= .60; stationary contextual action. Fuel apron 1520 units (420 tapers), service-only 1300 (380 tapers). Paved maximum depth equals outer building edge + .08 road-half units. Near/buildings/far parcels; small has two planted islands (combined far island may be shallower on taper), big prioritizes marked parking, service-only combines trucks/passenger bays and planted strips with unmarked frontage car. Three/six umbrella tables at shop frontage. Connected perimeter follows outer taper, road-facing access stays open. Geometry tested; visual proportions and fence clearance require acceptance.

Roadside Driving LAB: `crime-rush/scene-lab/roadside/`. Stationary spawn 2000 world units before selected site; manual motion active, five types or automatic generation, starting seed and vehicle settings, repeatable respawn, distance/speed indicator, pause and canvas PNG. Calibration and direct seek are optional collapsed diagnostics. CI covers real acceleration, movement, respawn, PNG and seven service contexts via diagnostic seeks. It does NOT certify a complete unaided approach/stop/service/exit, reverse, all touch controls or actual-device acceptance.

Manual gates: capture all five types on approach, frontage and exit, check compact depth, planting, parking occupancy, terraces, connected fences, visibility, clear ingress/egress; drive from 2000-unit spawn, stop at each service zone, verify partial refuel/half-step repair and modal input guard, exit without teleport, test reverse separately (native reverse not yet confirmed), verify no road pickups and medkits unaffected. Shop economy remains placeholder. Physical iOS/Android and 360-second mission runs, owner approval and exact post-merge MAIN CI/Pages required before Stable.

---

## Historical record — superseded where inconsistent

The material below is retained for traceability. It is not an active Roadside instruction, current release status or authority to restore old pickup mechanics.


## 2.13 C — Phase 5E.2–5E.5 candidate
Owner approved a single 1.5–2 lane maneuver area. Candidate uses 1.00 normalized width (two .50 lanes); common center .60 and existing 220/180-unit eased approaches, no 76-unit branch to pump. Two sequential stop zones on fuel sites at −70/+70, each 100 world units long, gap 40; second zone shop/repair as available; service-only one zone. Buildings outside corridor; pump and canopy relocated, shop upstream and garage downstream. Core pump projected as faces, UV winding corrected, Surface Test with labeled asymmetric grid default in core preview; HD v2 original binaries retained. Ordinary gameplay unchanged; opt-in runtime corridor adjusted, collisions/reverse and final art still pending. Full CI and owner visual acceptance required. HD v3 generation only after surface approval. No Stable claim.

# CRIME RUSH ENGINE 2.0 & LIBRARY — ROADMAP

## Актуальный срез — 13.12.2026

**ENGINE 2.0 RC, не Stable.** MAIN (код) `f8b1c6d0f934d03a0d4aba2e1b1473366a3d850b`: #279–282, #285, #286, #288 и #289 объединены. CI точного MAIN: Отдельный успешный прогон не найден. Открытый draft [#287](https://github.com/eznzz/crime-rush-engine/pull/287), последний проверенный код `0cb8ef14daa98e5053bef0f2de59282399b85db8`: [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49029791150), [Catalog PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49029791209), [Browser/Release PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49029791155); Targeted Road штатно skipped. Документационный коммит проверять отдельно.

- 12 личных машин, 9 TRFC, 15 персонажей. TRFC доступны для калибровки в Vehicle Lab, трафика и Scene Lab, но не как личный транспорт. Джулс (juls) вместо oldie-2; Redjacket только frozen Legacy. #285: 180 пар car/character, выбор в Mission Lab и native garage, повтор миссии; ручная приёмка и 360 секунд ещё нужны.
- #288: пять паспортов владельца, очистка manualArchMask на десяти личных моделях (50 видов); #289: обновлённые паспорта Бычка и Шестёрки. Исходные растры 600×256 и утверждённые паспорта сохранять. Оптика Шестёрки/Солянки требует визуальной проверки; причина прежней ошибки загрузки трёх моделей не доказана на устройстве.
- CI/CD 3.0 зафиксирован; frozen stance-rush/ и final-games/stance-rush/ не изменять. Защита MAIN — административная задача.

### 2.13 C — Roadside HD 2.0, текущий приоритет
PR #287 синхронизирован с merge #289. 16 WebP + core-manifest.json загружены и зарегистрированы в LIBRARY; SHA-256 тест прошёл на проверенном HEAD. Пять типов: fuel-small, fuel-big, fuel-service-small, fuel-service-big, service-only. Каждая АЗС имеет магазин; фиксированная колонка без номера, сквозной маршрут, контекстное обслуживание при полной остановке; задний ход пока диагностический, не завершён в live drive. Проекция граней, UV mesh, отсечение обратных граней и загрузчик фасадов/колонки подключены экспериментально (`roadsideV2=1&roadsideCore=1`). Обычный режим не меняется. Недостающие стены и кровли зданий нейтральные, некоторые детали запечены в фасады; опоры геометрические; тени, перекрытие автомобиля и производительность не приняты. Декорации отключены.

**Следующий gate — Phase 5E.1, визуальная приёмка основных зданий до благоустройства.** [Исходник теста](https://github.com/eznzz/crime-rush-engine/blob/roadside-service-system-2-13/crime-rush/roadside-preview/core.html), пять типов × четыре кривые × три позиции камеры, расстояние −250…1400, экспорт PNG и статус загрузки. Использует общий рендерер и проекцию, но диагностическое небо/землю, без настоящего автомобиля. CI не доказывает визуальную корректность. Фактических кадров и приёмки владельца ещё нет. Решение владельца: включить диагностический инструмент в MAIN как часть ENGINE после успешного CI актуального HEAD, сохраняя экспериментальный режим АЗС выключенным по умолчанию. Вход из Sandbox — Roadside HD 2.0. Публикацию Pages и визуальную приёмку проверить отдельно. Локально из ветки roadside-service-system-2-13: `python3 -m http.server 8000`, затем http://localhost:8000/crime-rush/roadside-preview/core.html .

## Приоритеты
- [x] 2.12 Mission & Gameplay Integration — код merged; визуальная и физическая приёмка остаётся.
- [ ] 2.13 A — индивидуальная визуальная калибровка 12 personal / 9 TRFC, оптика, арки, колёса, маячки и выхлоп, bodyHitbox отдельно от физики.
- [ ] 2.13 B — визуальная приёмка 11 новых персонажей, включая Джулса.
- [ ] 2.13 C — Roadside: 5D/5E core HD и диагностический инструмент реализованы; 5E.1 сначала кадры всех пяти конфигураций, масштабы, перспектива, въезд/выезд, контакт, навес, опоры и перекрытия; затем native drive. 5F — коллизии, безопасный локальный задний ход, остановка/обслуживание/магазин. 5G — декорации только после явного утверждения архитектуры. 5H — итоговая визуальная приёмка. Не выбирать колонку свободно.
- [ ] 2.14 LAB Workspace Unification — только после 2.13: существующие garage/drive UI, settings dialog, preview tools, landscape, JSON/ZIP, расширения калибровки вместо нового runtime.
- [ ] 2.15 Driving Experience & Physics — контакты, трафик, обгоны, подвеска, звук и освещение.
- [ ] Stable — явная приёмка владельца, реальные iOS/Android, полные 360-секундные заезды, отдельные Engine/Library releases, Pages.

## История (старые статусы не актуальны)


### 2.13 — Visual Acceptance & Calibration

2.13 C Roadside Service System 2.0: fixed pump, independent bypass, first contextual service button, local reverse. No pump choice. Phase 1 contract and tests; live integration and modular HD art pending. See [design contract](crime-rush-library/docs/ROADSIDE-SERVICE-SYSTEM-2.md).
Owner correction: character `juls` (Джулс), formerly incorrectly named `oldie-2`; rename only, preserve all three original Git blobs. Roster remains 15. Acceptance pending: new personal and TRFC vehicles, 11 new characters including Джулс, fuel station and service territory (scale, parking, fences, flowers, access, road contact and lighting). Complete visual acceptance and individual calibration before redesigning LAB interfaces around garage and drive. No Stable claim.

# CRIME RUSH ENGINE 2.0 & LIBRARY — ROADMAP

## Актуальный план — 12.12.2026
**RC, не Stable.** Базовый MAIN `1da9c9fbcab574c8c3b729e06c548cbcacdcae1f`. PR #279–282 объединены; заключительный CI #713 PASS до merge. Контрольный CI точного MAIN ещё не подтверждён. CI/CD 3.0 фиксируем без дальнейшей оптимизации; защита MAIN отдельная административная задача. Автопарк: 12 личных, 9 TRFC (Scene Lab и дорожный трафик), 15 персонажей. Redjacket только в frozen Legacy.

- **2.12 / P0 Mission & Gameplay Integration:** независимый выбор автомобиля и персонажа в Mission Lab и native garage, передача выбора через departure в drive, повтор миссии, регрессия 12×15; дорожная визуальная приёмка и физические заезды отдельно.
- **2.13 / P0 Visual Acceptance & Calibration:** завершить индивидуальную калибровку, общие инструменты арок/колёс/оптики/маячков/выхлопа, отделить bodyHitbox от физики. Сохранить исходные растры и принятые маски.
- **2.14 / P1 LAB Workspace Unification:** по решению владельца интерфейсы LAB строить на основе существующих гаража и поездки, а не создавать отдельную визуальную систему. Переиспользовать scene/drive UI, settings dialog, preview tools, mobile orientation и управление; калибровочные инструменты как расширения, не дублировать runtime. Утвердить точное распределение инструментов перед изменением интерфейсов. Сохранить JSON/ZIP и существующую функциональность.
- **2.15 / P1 Driving Experience & Physics:** контакты, трафик, обгоны, подвеска, звук и освещение, фактическая визуальная проверка.
- **ENGINE 2.0 Stable / P2:** явная приёмка владельца, реальные iOS/Android, полные 360-секундные заезды, независимые релизы Engine/Library, Pages.

Ниже — исторические записи предыдущих пакетов; устаревшие количества, статусы и задачи не считать актуальным планом.

- Owner calibration export `trfc-bus-pazik-calibration(1).json` supersedes earlier height 12 override: rear plate heights 13/13 (owner override of rear-turn-01), revised wheel coordinates, ground and radii across five views, engine tone deep-bass. Preserve body artwork and other vehicle configs. Full CI pending.

- 2.5.2 controlled apron decor: existing utility box and power cabinet only, fixed slots, runtime bounds check outside player corridor and within paved area, no random scenery. Mandatory motorway signs prioritized over optional signs. Targeted road CI opt-in on draft PR via `ci: targeted-road` label; scope allowlist, catalog remains unconditional, full Unit and Browser/Release automatically restored when ready for review or label removed; main always full. No label applied to this final candidate; full CI pending. Visual acceptance required.

- Approved tire artwork integrated as transparent 84×50 WebP (1334 bytes); original SVG retained as source, runtime uses WebP. Existing collision dimensions, bounce and damage unchanged. CI pending.

### Driving Experience 2.5.2 — acceptance corrections
- Fuel building offset 2.55→1.25, cars 1.75→1.02 with approach-side slots; service building 1.24→.95. Price pylon height 210→315, distance 400→470, offset 1.05→.87. Roadside sign spacing 600 (3× former closest transition spacing 200), parking sign clearance 45→135, site exclusion in independent motorway and regional render paths. PAZ rear plateRect heights both 12. Decoration slots defined, not yet enabled pending owner approval. Approved tire binary integration pending. Full CI unchanged; visual acceptance pending.

### Approved 2.5.1 artwork integrated
- Replaced motorway-fuel-station and motorway-service-area WebP with owner-approved red fuel station and blue/white garage. Added independent motorway-fuel-price-pylon to catalog and manifest. Runtime sprites: 320×93, 320×122 and 48×137, transparent; total 17,092 bytes. All three Git blob hashes checked against the local converted files. The larger source-resolution WebP variants are not stored in Git. Building footprint test uses actual runtime aspect ratios. New CI and visual acceptance pending; no merge or Stable declaration.

- Approved building-art layout: fuel apron 4.20 and service apron 3.20; regression checks full projected sprite width (480×139 fuel, 480×183 service). Separate price pylon planned at world−400, offset 1.05, height 210; renderer activates only when registered asset is present. Removed duplicate service exclusion that bypassed guardrail handling. Binary WebP replacement and pylon catalog registration still pending; CI and visual acceptance pending. No Stable claim.

- 2.5.1 follow-up: preserve 24,000-unit two-post motorway advance fuel sign implementation; expand fuel apron width from 1.90 to 3.20 so the building at offset 2.55 fits the existing conservative geometry assertion. Preserve player-only safe corridor; suppress generic scenery over motorway service footprint. Existing artwork retained pending replacement; visual acceptance and CI pending.

### 2.5.1 service and signage follow-up
- Advance fuel panel at 24000 world units, motorway-only, two generated support legs and whole panel outside guardrail. Omit if route cannot provide the requested lead distance on motorway. Nearby scenery/signs reserved while preserving longitudinal guardrails.
- Existing station building pushed outside the player corridor; service apron scenery and village wires filtered. New station/service artwork and visual verification still pending. CI pending.

- 2.5.1 owner screenshot: remove striped guardrail terminal placement (transverse sprite across roadside); retain crash barrels at starts and ordinary longitudinal guardrails. Source artwork retained in library, no active terminal generation. Regression requires barrel-only rail starts.

### Driving Experience 2.5.1 — final refinement, initial commit
- Remove three obsolete unscoped icon files from the active shared library and resource manifest; scoped engine/stance icons and frozen snapshots untouched. No Git history rewrite.
- Hybrid is the only camera selection; runtime normalizes legacy presentation mode to Hybrid, editor imports old JSON mode as Hybrid; add browser regression. Low-level compatibility math retained.
- Pending: new fuel station artwork/layout, dedicated pickup rendering and manual acceptance, CI. No Stable claim.

### 2.5 follow-up
- Updated beam and Hybrid browser expectations; weighted seeded traffic (Kalinka 40%, police 5%, Priora 45%, bus 10%), rear position intensity doubled capped at .85, asphalt aggregate across fuel and service aprons, rail terminal placement and barrel alignment. Legacy camera import still supported. New station artwork, icon cleanup and dedicated pickup visual regression remain outstanding. CI pending.

### Approved pickup sprites integrated
- `assets/sprites/pickups/fuel-canister.webp` (68×96, 2318 bytes) and `repair-kit.webp` (96×90, 3660 bytes), optimized runtime WebP from approved pixel-art originals. Git blob hashes verified against local conversions.
- Both registered in resource manifest; gameplay draw uses aspect-preserving, bottom-aligned nearest-neighbor rendering with procedural fallback until loaded. Normal fuel retains green hue, turbo red; collection and refill/repair logic unchanged. Visual and CI acceptance pending.

## Driving Experience 2.5 — initial implementation
- Owner acceptance 2.4: tractor, service access, motorway boundaries, Hybrid and friend PASS; horse FAIL; Immersive untested. Fuel parking overlap remains.
- Initial changes: reserve fuel sites/signs across regions, move fuel parked cars outward, advance motorway fuel sign, Hybrid adaptive zoom/default, beam offset +18%, horse lateral clearance adjustment.
- Pending: approved pickup binary assets, new station art/layout, asphalt texture, tail masks, traffic weights, rail terminals, icon reference cleanup, updated tests and CI. Legacy camera import compatibility retained. No release acceptance.

## Driving Experience 2.4 — road boundaries and traffic
- Base main `5bc5e08e7f07297b0d2bb8ec22aaa88b31ea4301`: all CI PASS, manual acceptance failed.
- Native player projection now reads the authoritative lane instead of clamping to the normal motorway carriageway; logical/physical median conversion aligned. Service corridor widened conservatively, still needs site-specific visual/contact verification.
- Classic camera follower shared by all modes; Hybrid lateral screen travel 85%, zoom 120%; Immersive speed zoom 120–100 with 0.8 s response. Raster-only transform.
- Bus obstacle lateral clearance uses physical width; friend follows lead speed with a distance-dependent cap and smoothing. Unit and browser regression additions. CI and owner acceptance pending. No Stable declaration.

## Driving Experience 2.3.1 — follow-up
- Base main `96abcd0b3db65d4993b1141ddd493ca3c0251c5c` all CI PASS (48844720078, 48844719988, 48844719979).
- Exclude town streetlights in actual parking spans; automatic native mission/ride suspension activation with four contacts and roll; friend longitudinal guard and stronger/fallback contact shadow. Driving Lab explicit suspension switches retained. Manual visual and collision validation remains required; no Stable declaration.

## Driving Experience 2.3 — manual acceptance corrections
- Base main `5ba5cba77c65d06a1c3745bf3046c1cb750f1ef3` all CI PASS; manual acceptance failed.
- Initial implementation: tractor scale -7%, Hybrid camera preset, authoritative motion lane, conservative apron boundary, low-speed lateral cap, previous traffic view logic. Remaining: verify apron projection/contact, town parking lamps, continuous suspension, friend collision avoidance and shadow, full CI and owner acceptance. Labs redesign deferred.

## 11.12.2026 — Driving Experience 2.2 / PR #270
- Confirmed main `c57314ae9a32b953b688150655237b5486320ce8`: Catalog 48792090412, Unit 48792090438, Browser/Release 48792090344 all PASS. Camera 2.1 owner functional check passed.
- PR #270 first HEAD `8bef4a131ee100d5eef32e67c72ee68cc8ec6788`: Catalog 48799419170, Unit 48799418964, Browser/Release 48799419062 all PASS. Immersive dynamic lateral target 5–12, cap 12, 80ms phase; Classic unchanged.
- Second package: local paved service access and wheel classification, live native friend chance, road-load amplification x1.5 with existing suspension travel limits, warning sign offset, relative NPC turn decision. New HEAD CI and manual visual/contact validation pending; NPC longitudinal window remains approximate. No Stable declaration.


**10.12.2026 · TEST CANDIDATE / RC в разработке · НЕ Stable.**

Авторитетный срез, точные SHA, ссылки CI, ограничения, автопарк и история: [current.md](current.md). Последний кодовый main `1224bbe2ca6e241c8a238c11d77cc3b9a3e7b193`, PR #260–264 merged, 15/15 проверок их HEAD PASS; открыты #265–267, 8/8 запущенных CI PASS на предыдущих HEAD (Unit #265 не запускался); merge не выполнен. Отдельный CI итогового main и Pages не подтверждены. [Приёмка](https://eznzz.github.io/crime-rush-engine/crime-rush/acceptance/).

## Выполнено — технический статус, не ручная приёмка
- [x] #241–249: семь личных моделей T1–T5 и четыре TRFC, индивидуальные паспорта и исходные WebP; native traffic/friend runtime; ground contact, plateRect 2:1, alpha optical masks, 55 ракурсов / 22 rear.
- [x] #250–256: Mission picker, friend avoidance, bounded dust, Scene/Driving JSON, visual calibration points, общий viewport, undo/redo, диагностический road-plane hitbox; browser/unit regressions.
- [x] #257–259: Fullsize и четыре LAB, отдельный номер, Canvas integrity и исправление scenery, перекрёстки/магистрали, seeded traffic в игре, bodyHitbox на спрайте, ?-справка.
- [x] #260: утверждённые размеры/позиции гаража; #261: трактор 140%, барьер 60%, АЗС 125%, clearance noise walls.
- [x] #262: rear turn только в зоне близкого разъезда; #263: ambient 48/12 с, horn H, light L.
- [x] #264: Immersive Camera 2.0 в Driving Lab: 120/100/15/8, Classic, JSON; миссии остаются на прежней камере.
- [x] #260–264 объединены после 3/3 CI каждого актуального HEAD. Frozen деревья и обе принятые модели сверены на кодовом main.

## P0 — интеграция Driving Experience 2.1
- [x] #266: пять точных калибровок, десять plateRect; Catalog/Unit/Browser PASS, не merged.
- [x] #267: трактор −30% от текущего, масштаб .98, пропорциональные габариты; Catalog/Unit/Browser PASS, не merged.
- [x] #265: предыдущий документационный HEAD Catalog/Browser PASS, Unit не запускался; новый HEAD проверять заново.
- [ ] Реализовать Soft Follow 120/98/15/8 и предложенное затухание 100 мс, ограничить отставание, убрать дальнейший боковой дрейф камеры на физической границе обочины.
- [ ] Dynamic Steering: стартовые 80 мс без turn, затем rear-turn-01 и +35% поперечной скорости; тест короткого нажатия, смены направления, отпускания, границ, dt и зеркала. Не менять продольную скорость.
- [ ] Убрать попутный horn; сохранить H и встречный horn; удалить кнопки «Приёмка» из меню/Sandbox/LAB и Experimental из Driving Lab, сохранив технические страницы и режим.
- [ ] Сместить передний луч игрока на 15% вперёд от текущего anchor offset; увеличить пятно уличного фонаря ×2 по линейному размеру (предложенная трактовка); проверить яркость/мягкость, день/ночь/дождь.
- [ ] Создать общий коммит/PR, включающий #265–267 и 2.1; регрессии на точном HEAD Catalog/Unit/Browser, затем merge и main/Pages. Общий коммит и CI пока отсутствуют. Детали и ссылки в [current.md](current.md).

## P0 — подтвердить сборку и принять последние изменения
- [ ] Проверить отдельные workflow runs/сборку точного итогового SHA и публикацию Pages; не переносить PASS с PR HEAD. Если main CI не настроен, обеспечить проверяемый прогон объединённой версии.
- [ ] Driving Lab: Classic vs Immersive 120%; проверить руление, остановку поперечного движения, S-кривые, крайние полосы магистрали, отсутствие обрезания автомобиля/значимых объектов, Fullsize, resize, touch, неизменную физику/HUD, JSON roundtrip. До подтверждения не переносить режим в миссии.
- [ ] Обгоны на разных скоростях/полосах: rear-00 вдали, rear-turn в момент близкого разъезда, правильное зеркало; встречный трафик без регрессий. Проверить порог 90/.20 по фактической картинке.
- [ ] H/L на разных раскладках, mute/unlock, встречный NPC horn и отсутствие попутного после 2.1, низкий/выключенный свет и дорожный луч, день/ночь/дождь; пение птиц и естественность петель, отсутствие скачков громкости. Фактическую звуковую оценку делает владелец.
- [ ] Трактор/барьер: визуальная геометрия и контакт, АЗС на всех типах дорог, заправка доступна, стены не перекрывают вид; гараж x494/y416/h150 и персонаж x218/y418/h183, совпадение Scene Lab и native garage/выезда.

## P1 — пакет A: Vehicle Lab Visual Calibration 2.0
- [ ] Единое окно исходного спрайта: колесо/контакт, арки, оптика, маячки, выхлоп, bodyHitbox; номер отдельно. Точность обратного преобразования при mirror/scale/ground/roll, mouse/touch, undo/redo до/после Apply, отдельные fill/outline. Проверить рабочую копию IndexedDB и JSON/ZIP.
- [ ] Разделить визуальный bodyHitbox и road-plane physics; согласовать правило преобразования в физический контур и проверить его на реальных контактах. Не подменять маску кузова произвольным прямоугольником, не включать неподтверждённые контуры в столкновения.
- [ ] Общие размеры кнопок/ползунков, минимум текста, контекстные ? popup; сохранить существующие возможности. Не менять принятые арки Классики 1, сплошную боковую подложку Яичницы, оригинальные WebP и опубликованные владельцем паспорта.

## P1 — пакет B: Driving/Scene Lab и мобильный workflow
- [ ] Общий редактор сцен/объектов и калибровок, закреплённый preview и независимая панель, Fullsize и реальный touch/landscape, корректный импорт/экспорт всех настроек, валидация/откат повреждённого JSON. Устранить дублирование UI, не удалять функциональность.
- [ ] Вариативная генерация трафика в Driving Lab; явный seed/fixture для воспроизводимой регрессии, смена моделей/полос/скоростей при recycle, отсутствие пересечений и неизменная логика друга. Сохранить native TRFC-only обычный трафик, Legacy compatibility отдельно.
- [ ] Повторная проверка движения по обочине через перекрёсток и на всех уровнях магистрали (без ложной тряски), не расширять обычную дорогу maxOuterLane=1.08. Стабильность Canvas, отсутствие ошибок/repairs/depth leaks.

## P2 — пакет C: ENGINE + LIBRARY, финальная техническая регрессия
- [ ] 7 личных авто во всех активных native меню/миссиях; обычный трафик только 4 TRFC, друг исключает игрока, частота/контакт/завершение события сохранены; Пазик 2× вся сборка; полиция независимый red/blue beacon без сирены.
- [ ] 11 моделей × 5 ракурсов и зеркала, 22 rear plates 2:1, исходная alpha, маски, колесо/земля, подвеска, тени, пыль/грязь/выхлоп; индивидуальные паспорта не считать production accepted до ручного подтверждения.
- [ ] День/ночь/дождь, мягкие фары игрока/NPC, L/H, температура >130 / <120, обочина и звук; проверить эквивалентность миссии, гараж → выезд → дорожные события → результат → повтор.
- [ ] Полные 360-секундные заезды desktop и физические iOS/Android; измерить производительность (не утверждать 60 FPS без измерений), orientation pause/clear input и продолжение без сброса.
- [ ] Catalog/Unit/Browser + engine-only smoke на одном SHA; независимая распаковка ENGINE+LIBRARY и LIBRARY, версии, release notes, исключить frozen игру; проверить Pages и исходные WebP/контрольные деревья.
- [ ] Stable только после явной визуальной и звуковой приёмки владельца.

## Неизменные правила
Canvas2D, Vehicle Lab Standard v1, общий T1-R13 compositor. ENGINE `crime-rush/`, LIBRARY `crime-rush-library/`, frozen `stance-rush/` и `final-games/stance-rush/` не изменять. Нет переноса ENGINE 2.0 в Legacy, нет 3D. Не публиковать локальную калибровку без владельца; не ослаблять тесты. Работать через отдельные ветки/PR, проверять exact HEAD 3/3 перед merge и итоговый main после merge. Исторические и отменённые планы — в Git history.

[Текущий срез](current.md) · [LAB Visual Standard](crime-rush/docs/LAB-VISUAL-STANDARD.md) · [Final acceptance](crime-rush/docs/FINAL-ACCEPTANCE.md) · [T1](crime-rush-library/docs/VEHICLE-T1-STANDARD.md) · [TRFC](crime-rush-library/docs/VEHICLE-TRFC-STANDARD.md)


## Mobile dialogue profile — 2026-12-17

- Mobile roadside dialogue and phone panels now reuse the desktop window geometry, spacing, borders, portrait sizing, and HUD surface styling; dialogue typography is fixed at 13px.
- Roadside conversations display one centered panel at a time. A message history control switches to earlier dialogue for reading and returns to the current message without advancing the conversation.
- Mobile browser coverage checks the centered panel, 13px type, one-panel visibility, history navigation, and phone behavior.


### Адаптивные текстовые варианты взаимодействия — эксперимент
Единый runtime для ПК и мобильных: текстовые действия без индивидуальных рамок и заливки, максимум два столбца; длинная фраза, не помещающаяся в половину доступной ширины, занимает отдельную строку. Новые подписи — до трёх коротких слов; существующие длинные подписи безопасно переносятся. Выравнивание по началу текста, сенсорная область не менее 44×44 CSS px, мобильный шрифт 13 px. Нативные button, фокус и disabled сохранены. Товарные ячейки, шкалы, калиброванный reference и физика не изменяются. Предыдущий контракт одного ряда заменён. CI и визуальная приёмка ожидаются.


### Утверждённый контракт диалогов — ПК / mobile (17.12.2026)
Единый контентный компонент `.cr-dialogue-content`: текст реплики и действия в общей области, одинаковая типографика, отступы и оформление, действия выделены цветом. ПК: текущая и непосредственно предыдущая реплики (до двух, первая — одна). Mobile: тот же компонент, одна реплика по центру, 13px, навигация назад/вперёд по истории; возврат восстанавливает исходный DOM и таймер, не вызывает onNode и не повторяет транзакции. Действия появляются после текста; адаптивно 1–2 столбца. Калиброванный reference и товарные ячейки вне изменения. Утверждение дизайна владельцем не означает PASS CI; проверка runtime и физических устройств открыта.


### Производительность городской сцены и АЗС — диагностика / план
В тестовой миссии на мобильных устройствах наблюдаются просадка производительности при приближении к городской АЗС и перекрытие спрайтов зданий. Проверить и профилировать генерацию городских roadside-объектов, плотность объектов в видимом диапазоне, кеширование неизменяемых сегментов, порядок сортировки по глубине и взаимодействие слоя заправки со зданиями. Уточнение после проверки: `scene-renderer.js` обслуживает Scene Lab и не вызывается игровым рендерером тестовой миссии; его цветокоррекция не объясняет эту просадку. Зафиксирован момент появления комплекса АЗС и исчезновения городских спрайтов; измерить отдельно городские площадки, построение очереди roadside-объектов и отрисовку, проверить резервирование территории, видимость и загрузку ассетов на границе. Добавить/обновить мобильный performance-тест тестовой миссии и визуальные проверки порядка слоёв. Статус: добавлен единый кеш состава городской зоны и АЗС, фиксация переходной станции перенесена за горизонт видимости. Мобильный браузерный сценарий сохраняет кадры и замеры на подходе и у станции; визуальная оценка кадров и CI точного HEAD ожидаются.
