# ROADMAP — RELEASE STABILIZATION v2.0

APPROVED — 20.12.2026. Базовый активный план: 26 направлений, 14 исключены; дополнительно 5 задач владельца. Все прежние записи ниже исторические и не возобновляют исключённые работы.

## P0 — HD STANDARD

- [ ] Глобальный HD Gate — все 21 точки входа
- [ ] Статичный экран ошибки ниже HD
- [ ] Регрессии HD / Full HD
- [ ] Landscape First
- [ ] Width-first artwork
- [ ] Приёмка standalone ENGINE / LIBRARY

## P1 — VEHICLE CORE

- [ ] Vehicle Registry
- [ ] Vehicle Instance
- [ ] Wheel Runtime
- [ ] CLASSIC — полноценная эталонная миссия

## P2 — REGRESSION OPTIMIZATION

- [ ] New Vehicle Missions — только запуск
- [ ] T1 Acceptance — дедупликация
- [ ] T1 R13 Drive Browser — дедупликация
- [ ] Vehicle Registry Browser — сокращение повторов
- [ ] Lighting Performance — условный запуск
- [ ] Suspension Performance — условный запуск
- [ ] Wheel Performance — условный запуск
- [ ] Legacy redirects — единый тест

## P3 — ACCEPTANCE

- [ ] REG-07 — диагностика источника ошибок
- [ ] Физическая приёмка iOS Safari
- [ ] Визуальная приёмка игровых сцен
- [ ] Оптимизация производительности

## P4 — RELEASE

- [ ] Синхронизация стандартов и документации
- [ ] Финальный релизный CI
- [ ] ENGINE 2.0.0
- [ ] LIBRARY 1.0.0

## Дополнение владельца — 5 новых задач (20.12.2026)

- [ ] LAB-FIX-01 — Drive Lab: восстановить односторонний режим движения. Сейчас, по сообщению владельца, работает только двусторонний. Приёмка: оба режима доступны и корректно работают при переключении.
- [ ] LAB-FIX-02 — Garage / Scene Lab: восстановить цветокоррекцию в гараже; разместить настройки Scene Lab сбоку по примеру Drive Lab. Приёмка: цветокоррекция применяется к сцене, боковая панель соответствует существующему образцу.
- [ ] VEH-MASK-01 — Vehicle Lab: интерактивное нанесение масок поверх существующих спрайтов автомобилей. Маски арок — выделение прямоугольников; маски освещения — выделение прямоугольников и кругов непосредственно на спрайте. Приёмка: интерактивное выделение и отображение масок поверх исходного спрайта с сохранением существующего формата ресурсов.
- [ ] VEH-FX-01 — Все автомобили: не отображать искры под автомобилем при занижении <= 50%. При занижении > 50% сохранять действующие условия появления искр; не включать их принудительно. Приёмка: граница 50% включительно, правило едино для всех моделей.

- [ ] VEH-LIGHT-01 — Фары автомобиля игрока: привести яркость света фар к яркости фар автомобилей трафика. По сообщению владельца, свет фар игрока сейчас едва заметен. Приёмка: сопоставимая яркость при одинаковых условиях освещения и режиме фар; сохранить действующее поведение фар трафика.

Пять задач добавлены по указанию владельца; 26 базовых направлений и 14 исключений сохраняются, кроме явно разрешённого узкого объёма VEH-MASK-01, VEH-FX-01 и VEH-LIGHT-01. Это не возобновляет полную переработку Vehicle Lab, Lighting Masks / Passport или физики. Порядок реализации отдельно не утверждён. Статус: TODO, дефекты пока не воспроизведены и не исправлены.

## Исключено из активного плана

- Vehicle Physics
- Vehicle Motion
- Suspension Dynamics / Runtime
- Lighting Masks / Passport
- Vehicle Lab — редактирование, импорт, экспорт
- Inventory — инвентарь игрока и автомобиля
- Fuel Shop — магазин и экономика
- Roadside — придорожные сервисы
- Fuelman — автоматическая заправка
- Dialogue — диалоги и история
- SMS / Phone — телефонные события
- Native Mission — полный игровой цикл
- Физическая приёмка Android Chrome
- HD-04 — динамическая блокировка и восстановление сессии

## Обязательный статус ENGINE 2.0.0 — экономика и инвентарь

DISABLED: экономика, денежные транзакции, магазин, инвентарь игрока и автомобиля. Заправка и ремонт — бесплатные услуги. Существующий код, ресурсы и необходимые зависимые проверки сохраняются. Повторная активация — только по решению владельца. Это обязательное ограничение релиза, а не только исключение из активного плана. Фактическое соответствие runtime подлежит отдельной проверке; данная запись не подтверждает её прохождение.

## HD MINIMUM — допуск только при загрузке (APPROVED)

HD-04 исключён по решению владельца 20.12.2026. HD Gate проверяет экран и viewport при каждой загрузке HTML-точки входа. После успешного допуска повторная HD-проверка, динамическая блокировка и восстановление сессии не требуются. Landscape First и адаптивность сохраняются. При уменьшении окна после запуска сессия не блокируется по HD-критерию. Регрессии только HD / Full HD.

## Ограничения

Сохранить существующий runtime, ресурсы и необходимые зависимые проверки. Не удалять уникальное покрытие без анализа. CLASSIC — единственный эталон; остальные модели — базовая совместимость и запуск. HD 1280×720 и Full HD 1920×1080; мобильные CSS профили DPR2: 640×360 / 360×640 и 960×540 / 540×960. Ниже HD — статичная ошибка без инициализации; отдельные регрессии ниже HD исключены. Chromium и WebKit сохраняются; физическая приёмка только iOS Safari. Performance — при изменениях соответствующих подсистем и перед релизом. Полный релизный CI обязателен. Merge только по отдельному согласованию. Отметки задач не являются подтверждением реализации.

## Исторический архив — предыдущие записи не являются активным планом

## Актуальное состояние — глобальный HD MINIMUM

### Утверждённые стандарты

- [HD DISPLAY STANDARD v1.0 — HD-STD-01](crime-rush/docs/HD-DISPLAY-STANDARD.md) — APPROVED / MANDATORY.
- [Mobile Platform Standard v1.3](crime-rush/docs/MOBILE-PLATFORM-STANDARD.md) — Landscape First / HD Minimum.
- [ROADMAP](ROADMAP.md) — активный план глобального внедрения.

Минимальное расчётное разрешение экрана — 1280 × 720. Минимальный viewport — 640 × 360 CSS px в Landscape или 360 × 640 CSS px в Portrait.

HD MINIMUM обязателен для всех существующих и будущих HTML-точек входа ENGINE и LIBRARY независимо от категории устройства.

При невыполнении требований отображается исключительно статичное уведомление без инициализации проекта и загрузки игровых ресурсов.

Функциональная поддержка разрешений ниже HD исключена. Такие разрешения используются только для проверки BLOCK.

Исторические требования, противоречащие HD-STD-01, не являются действующими.

### Состояние MAIN

MAIN: `7e6a1c63e7cc02089f86ee3d8ab119cb0570bc4d`.

PR #434 и #435 объединены. Unit, Sprite Catalog, Browser/Release и Pages на указанном MAIN завершены успешно.

ENGINE 2.0.0 / LIBRARY 1.0.0. Версии не изменены.

### Экспериментальная реализация HD

Ветка: `experiment/hd-display-gate`.

Draft PR: [#436](https://github.com/eznzz/crime-rush-engine/pull/436).

Единый механизм допуска: `crime-rush-library/support/display-gate.js`.

Последний проверенный runtime-кандидат: `56050ac8a04a9c487af08f4585a5a2c276efb3da`.

[Browser/Release CI #50558921257](https://github.com/eznzz/crime-rush-engine/actions/runs/50558921257):

- HD display gate: 20/20 PASS.
- Chromium: 10/10 PASS.
- WebKit: 10/10 PASS.
- BLOCK: 10/10 PASS.
- ALLOW: 10/10 PASS.
- Автономные архивы ENGINE и LIBRARY: PASS.
- Unit и Sprite Catalog: PASS.
- Старый mobile-platform regression: FAIL из-за неподдерживаемого начального viewport.

Полная CI-приёмка экспериментальной ветки не подтверждена. Физическая приёмка устройств открыта.

### Покрытие HTML-точек входа

Приняты:

- `index.html`
- `crime-rush-library/index.html`
- `crime-rush/index.html`
- `crime-rush/sandbox/index.html`
- `crime-rush/mission-lab/index.html`

Покрытие: 5/21 (23,8%). Остаётся 16 HTML-точек входа.

### Документация

- HD-DISPLAY-STANDARD.md — опубликован.
- MOBILE-PLATFORM-STANDARD.md v1.3 — опубликован.
- ROADMAP.md — актуализирован.
- current.md — синхронизирован.

### Открытые задачи

- HD-03: распространение допуска на оставшиеся 16 HTML-точек входа.
- HD-04: актуализация функциональной тестовой матрицы.
- HD-05: безопасное ограничение доступа при уменьшении viewport после запуска.
- HD-06: актуализация документации; повторная сверка при итоговой приёмке.
- HD-07: итоговый CI и автономные поставки.
- HD-08: отдельное согласование merge.

REG-07 остаётся отдельной задачей диагностики и не считается закрытым вследствие введения HD MINIMUM.

Глобальный стандарт утверждён, реализация частичная. Экспериментальная ветка не объединена с MAIN.

Исторические записи ниже сохраняются. Результаты проверок относятся исключительно к указанным в них коммитам.

## Второй пакет консолидации (историческая запись)

OPT-01/02: Classic benchmark lighting 5, suspension 2; Yaichnitsa retains full suspension contact check and both visual sheets. Wheel 12 unchanged. OPT-04: 78 viewport combinations (66 geometry, 12 blocked); retain both landscape widths due to CSS breakpoints. OPT-05/06: Classic-only synthetic cache mutation, both models retain 10 raster views and PNG. OPT-07: road projection, vehicle lab, city station unchanged. OPT-08: exact performance and lighting report gates. 45 Unit, 25 Browser, 7 matrix jobs, 43 benchmark cases, 3060 measured frames, 833 fixed warmup frames plus wheel warmup. REG-07 forced failure verification pending. Historical results below remain historical.

## Native Mission: единый владелец (историческая запись)

Classic desktop — полный интеграционный сценарий, успех, 10 benchmark и 12 matched blocks. Classic mobile — короткий функциональный проход в том же job: orientation garage/departure/drive/result, touch, roadside dialogue navigation, поражение. Общие steering/AUTO/raster/benchmark не повторяются на mobile. Yaichnitsa остаётся в physics (23 профиля), lighting masks (оба автомобиля), suspension performance (оба автомобиля) и специализированных проверках. 45 Unit, 25 Browser, 7 matrix jobs; 50 benchmark случаев, 3900 измеряемых кадров вместо 5340. Отдельная история Native Mission Yaichnitsa и мобильная raster parity удалены осознанно. Динамическая приёмка кандидата ожидается; исторические PASS ниже не относятся к нему.

# CRIME RUSH ENGINE 2.0 & LIBRARY — CURRENT

## Исторический кандидат консолидации тестов — 12.8

Ветка `refactor/test-suite-consolidation`, проверенный исходный HEAD `38b60a35f4d951eb51ec7ec94078b89dbd419422`. 45 Unit, 25 Browser, 3 workflow, 13 Python-вызовов. PERF-09/REL-02 устранены на уровне реализации; ISO-01/02, CI-01 и регрессии описаны в верхнем разделе [ROADMAP](ROADMAP.md). Это не новый MAIN, не PASS и не релиз. REG-05/06/07, штатный CI и required checks остаются открытыми. Исторические PASS ниже относятся только к указанным SHA. PR/merge отсутствуют.


## Диалоговая система — утверждённый стандарт

**Эталонный runtime:** merge commit `34f442445f93554cc91f14d0247c1f5a176d2f28` ([PR #397](https://github.com/eznzz/crime-rush-engine/pull/397)). ENGINE/LIBRARY версии не менялись. Unit, Catalog, Browser/Release и мобильные browser-проверки прошли на PR head `8f77b1a59e267efc3883b10dfea21b1a64acbdb4`; post-merge проверки main запущены отдельно.

- **Размеры:** Standard — минимальный размер окна; Overflow — максимальный размер и визуальный эталон. Stress исключён. Общий предел текущего окна — 260 CSS px с адаптацией к высоте сцены; длинный текст/действия прокручиваются внутри окна.
- **ПК:** текст появляется постепенно. Окно не закрывается автоматически после набора — закрытие только вручную. Сохраняются текущая/предыдущая реплики, чтобы можно было вернуться и перечитать.
- **Mobile:** одна панель диалога за раз, строго по центру viewport; шрифт 13px, размеры, рамка, отступы и стиль по desktop-контракту. Печать и внутренний скролл сохраняются, история переключается назад/вперёд.
- **SMS и звонки:** повторяют настройки фраз диалога — постепенную печать, автопрокрутку, ручное закрытие и визуальные ограничения. При открытом звонке/SMS симуляция и ввод приостановлены.
- **Портреты:** в mobile roadside, SMS и звонках спрайты привязаны к нижней внутренней кромке и боковой кромке своей панели: NPC справа, игрок слева. Кадр ограничен слотом и не заходит на текст; индивидуальные сдвиги Muscle Bob и DPS не используются.

**Статус:** контракт утверждён владельцем и зафиксирован как стандарт. Эталон Standard/Overflow принят; новые изменения диалогов требуют обновления этого стандарта и повторной проверки.

---

## Инвентарь и магазин заправки — утверждённое ТЗ, реализация открыта

Полное ТЗ, состояния, механики и критерии приёмки: [Inventory & Fuel Shop Standard](crime-rush/docs/INVENTORY-SHOP-STANDARD.md). В кратком виде: пиксельные inset-панели единого HUD; инвентарь игрока на 4 предмета и авто на 3; магазин Big 6×1 / Small 3×1; по одному экземпляру каждого типа; покупки, продажа за 50% базовой цены, предметные эффекты и обмен очков на валюту. Пустые слоты и все интерактивные состояния должны быть оформлены.

**Статус:** ТЗ утверждено как направление разработки. Реализация, баланс цен/обмена, тесты и визуальная приёмка остаются открытыми; существующий UI не считать соответствующим новому ТЗ до завершения и проверки.

---

## Исторический срез — Актуальный срез — 17.12.2026 · Mobile Dialogue / Inventory / Roadside

**Runtime MAIN:** [5ed2ac4](https://github.com/eznzz/crime-rush-engine/commit/5ed2ac45a9d878bf754415ea6fe466916f822fa6) до этого документационного обновления. ENGINE 2.0.0 / LIBRARY 1.0.0; версии не менялись. CI, Pages и визуальная приёмка этого SHA не проверены.

- **Мобильные окна диалога:** фактические стили находятся в `crime-rush/engine/dialogue/dialogue.css`, логика текста — в `view.js`, вызов/SMS — в `phone.js`. Панели native Drive фиксированы на **120 CSS px**. Тело ограничено внутренней областью; длинный текст и переполняющиеся действия прокручиваются, фраза автоматически следует за набором. Внутренний отступ текста — 5%. Нижняя граница кропа персонажа выровнена по внутреннему нижнему краю углубления; мобильный кроп — 211.2×192px (после увеличений в этом рабочем цикле).
- **Мобильная типографика и действия:** реплики 8.4px, ответы 7.8px; кнопки действий 31px по высоте и минимум 44px по ширине. Горизонтальные интервалы кнопок 4px, вертикальные сведены к 0. Верхние roadside/inventory controls — 8.4px с высотой 44px.
- **Телефон:** звонки/SMS на мобильном устройстве появляются небольшими порциями и автоматически прокручиваются вслед за текущей строкой. Полоса текста ограничена по высоте и прокручивается отдельно.
- **Заправка и ремонт:** мобильные кнопки «−»/«+» скрыты; ползунок занимает 70% прежней ширины. Desktop-управление сохранено.
- **Магазин и инвентарь:** товарные иконки магазина 24×24px; кнопка закрытия «X» скрыта. Иконки инвентаря 30×30px. Предметы игрока и багаж автомобиля показаны отдельными горизонтальными рядами с прокруткой при переполнении. Категория предметов игрока имеет заголовок.
- **Roadside / производительность:** ранее внесён кандидат с физической позицией/состоянием камеры и сокращением покадровой раскладки overlay ([71d4e2b](https://github.com/eznzz/crime-rush-engine/commit/71d4e2b), [51e590b](https://github.com/eznzz/crime-rush-engine/commit/51e590b)). Просадка FPS у АЗС и корректность заезда/выезда на площадки автомагистрали остаются непроверенными.
- **Fullscreen:** постоянный Mission Host вместо fullscreen-состояния сменяемого iframe ([9bcb11e](https://github.com/eznzz/crime-rush-engine/commit/9bcb11e) и последующие исправления); переходы между режимами требуют ручной проверки.

**Открытая приёмка:** проверить реальный мобильный layout на коротких и обычных экранах, переполнение действий/текста, внутреннюю кромку рамки, телефон/SMS, магазин и инвентарь; проверить desktop-регрессию, CI и Pages на новом HEAD. Изменения зафиксированы в MAIN, но визуальная приёмка и CI не заявляются как пройденные. Критерии — в [ROADMAP](ROADMAP.md).

---

## Исторический раздел — Актуальный срез — 17.12.2026 · MOBILE-01, повторная приёмка

**База MAIN:** `91d243146ff9c6529cacb0ff5cf5db04670d37d6` после [#392](https://github.com/eznzz/crime-rush-engine/pull/392). Post-merge [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/50010742504), [Catalog PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/50010742591), [Browser/Release PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/50010742512). ENGINE 2.0.0 / LIBRARY 1.0.0 без изменения.

- По обратной связи владельца масштабирование #392 не принято: standalone garage после загрузки, тестовая поездка со встроенными LAB и Test Mission (выбор, загрузка и поездка). Отдельная анимация выезда выглядит масштабированной.
- Новый кандидат: единый расчёт ширины artwork по viewport текущего iframe, устройство определяется на уровне host; исходные 2:1 / 16:9 сохраняются, холст закреплён снизу и обрезается сверху контейнером. Исправлен конфликт ограничения 38dvh обычного предпросмотра с полноэкранной тестовой поездкой. HUD и управляющие слои остаются независимыми. Обновлены версия ссылок на мобильные ресурсы и критерии браузерной проверки.
- Ожидаются проверки точного HEAD нового PR, Pages после merge и повторная ручная приёмка на реальных телефонах. [Mobile Platform Standard](crime-rush/docs/MOBILE-PLATFORM-STANDARD.md).

---

## Исторический срез — 17.12.2026

**MAIN:** `feaaf671509bc65641454f163cf7445f059d32e9` после объединения [#386](https://github.com/eznzz/crime-rush-engine/pull/386) и [#385](https://github.com/eznzz/crime-rush-engine/pull/385). ENGINE 2.0.0 / LIBRARY 1.0.0; версии не изменены.

- #385: MOBILE-01 — пропорциональное вписывание дороги 2:1 и HUD, гараж 16:9, safe area и resize; MOBILE-02 — мобильный текст диалога, звонка/SMS и электронный спидометр используют общий размер; DIALOGUE-03 — `muscle-bob` в слоте игрока смещён к центру на 7% внутренней ширины панели.
- #386: автомобили `juls` и `x-car` включены в LAB, гараж и тестовую миссию. Владельцы — соответственно `juls` и `no-face`; у `juls` только автомобиль `juls`, `classic` без назначенного владельца. Отдельные паспорта и физические настройки скопированы с Vasilisa; исходные спрайты сохранены. Физические настройки, положение колёс, оптика и номера требуют отдельной визуальной приёмки на новых кузовах.
- Pre-merge HEAD #385 `7965dcd`: [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49947374953), [Catalog PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49947375096), [Browser/Release PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49947374929). Pre-merge #386 `f5a09e8`: [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49946064501), [Catalog PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49946064358), [Browser/Release PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49946064326).
- На MAIN `feaaf67` [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49948190037), [Catalog PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49948190065); [Browser/Release](https://github.com/eznzz/crime-rush-engine/actions/runs/49948190160) выполнялся при фиксации. Проверить его окончательный результат и Pages, а также CI нового документационного MAIN после merge.
- Осталось: ручная проверка мобильного масштабирования и диалогов на реальных iOS/Android и desktop, визуальная калибровка обеих машин; дальнейшие задачи и приоритеты — в [ROADMAP](ROADMAP.md).

---

## Исторический срез — 16.12.2026

**Dialogue V3.6 интегрирован в MAIN.** Владелец объединил [PR #375](https://github.com/eznzz/crime-rush-engine/pull/375) после успешных тестов. Последняя интеграция runtime — [81f96b3](https://github.com/eznzz/crime-rush-engine/commit/81f96b30adefed182a9ce92837f1f87f5c75bb8e), pre-merge HEAD `c443b4e3f4f93148a2519f0b464315f8acb37b08`. ENGINE **2.0.0**, LIBRARY **1.0.0** (VERSION не изменены). Это актуальный контракт для продолжения работ; все предыдущие записи ниже — исторические и не отменяют этот срез.

### Проверки и интеграции

- Точный HEAD `c443b4e`: [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49895313153), [Catalog PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49895313339), [Browser/Release PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49895313049). Targeted road iteration пропущен согласно фильтру.
- Post-merge runtime MAIN `81f96b3`: [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49896924956), [Catalog PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49896925005), [Browser/Release](https://github.com/eznzz/crime-rush-engine/actions/runs/49896924922) и [Pages](https://github.com/eznzz/crime-rush-engine/actions/runs/49896923740) отменены. На следующем документационном MAIN `e5f1618` [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49897024587), [Catalog PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49897024640), [Browser/Release](https://github.com/eznzz/crime-rush-engine/actions/runs/49897024600) и [Pages](https://github.com/eznzz/crime-rush-engine/actions/runs/49897023141) выполнялись при фиксации. После этого документационного обновления проверить актуальный HEAD и его CI/Pages; не переносить PASS на непроверенный SHA. Merge не означает окончательную визуальную приёмку всех режимов.
- #368 — привязка диалога над HUD к реальному viewport, пауза/возобновление при потере фокуса, пропуск недоступной транзакции.
- #369–#370 — хронология реплик, дополнительное смещение окон к центру, общий HUD-контейнер и единый масштаб кропа персонажей.
- #371–#372 — нижняя привязка портретов, выступ над панелью, внешний HUD-материал и внутреннее углубление, восстановление переходов и компактного viewport, ответы выровнены по левому краю.
- #373 — устранение повторных фраз, компактный ползунок с +/- и общий интервал действий; промежуточный масштаб портретов 1.7.
- #374 (V3.5) — прежний масштаб 0.85 от V3.3 (50% от V3.4), сдвиг центра кропа на 10% его исходного расстояния до собственного внешнего края, объединение последовательных реплик говорящего, удаление внешней focus-рамки, раздельные строки объёма/стоимости и исправление вертикальных отступов панели ответов.

- #375 (V3.6) — Панель ответов растёт по содержимому: внутренний запас под заголовок и кнопки, перенос длинных вариантов, 44px интерактивные цели. Целевой масштаб desktop 1.105 (0.85 × 1.30), compact 1.3; desktop edge shift 15% от исходного расстояния центра к своему краю (было 10%), в compact — небольшой сдвиг 4% ширины кропа. Подъём группы на 15% высоты игровой сцены, ограниченный доступным пространством; при необходимости уменьшение дополнительного масштаба для коротких сцен. Горизонтальные позиции окон, ассеты, HUD, экономика, model, магазин/инвентарь/телефон и VERSION не менялись.

### Действующий UI/логический контракт

- NPC справа, игрок слева; не менять ранее одобренное горизонтальное расположение самих окон. Обычно максимум две последние реплики разных говорящих; порядок сверху вниз хронологический, не привязан к роли. Одиночная реплика центрируется. Последовательные фразы одного говорящего обновляют его существующую панель, без двух одинаковых портретов. Перед ответом другого персонажа остаётся последняя реплика; отказ/успех сохраняет контекст и запускает следующий цикл как продолжение, не возвращая предыдущее приветствие. Выход сохраняет выбранную реплику игрока перед прощанием.
- Единый нормализованный upper-body crop по непрозрачным границам исходного портрета, одинаковый принцип для игрока и NPC, привязка к нижней линии внутреннего HUD-контейнера, верх портрета выступает над рамкой, ничего не перекрывает интерактивные зоны. Исходные спрайты не изменены. Целевой desktop scale 1.105, compact scale 1.3 со своими малыми размерами; допускается адаптивное уменьшение дополнительного масштаба при недостатке места. Общий подъём до 15% высоты игровой сцены, desktop anchor 15% ближе к собственному внешнему краю относительно исходного расстояния; обычный вертикальный интервал 8 CSS px, динамическое увеличение только при перекрытии содержимого. В режиме узкого desktop LAB (ширина <1024 CSS px) высокая панель ответа может не иметь выступа; при явном 1024×609 оба портрета обязаны выступать. Это известное адаптивное исключение, не новый визуальный канон.
- Внешняя поверхность/тени HUD и внутренний отступ/рамка dash-cluster (8px recess inset на desktop + 3px border); материальная/геометрическая паритетность проверяется в browser suite. Текст и ответы по левому краю текстовой зоны; не возвращать центрирование кнопок. Общий интервал кнопок 12px по горизонтали desktop / адаптивные 8px и 6px в compact; 44px доступные интерактивные цели. Панель ответов растёт по содержимому с внутренним запасом и переносом длинных ответов. Убрать синюю рамку вокруг целого диалога, но сохранить видимый фокус отдельных интерактивных контролов.
- Транзакция: компактная зона до 300px, ползунок и +/-; «Подтвердить» и «Отмена» разнесены. Объём и «Стоимость: сумма ₽» отдельными строками, сумма и валюта вместе; аналогичное отображение получения при продаже. Не менять единицы, расчёты экономики, цены, ограничения и транзакционные проверки. Дублирующий вопрос в сообщении о результате удалён.
- Печать текста, пауза чтения, ручное продолжение, защита от устаревших подтверждений и таймеров, focus lifecycle; при reduced motion сохраняется логика без анимации. Проверить реальный визуальный переход с анимацией при следующей приёмке, не считать автоматический PASS полным визуальным утверждением.
- Магазин/инвентарь остаются самостоятельными портрет-free HUD-панелями: 32 каталожных слота, 8 player и 3 car, прежние предметы/атлас; звонок/SMS имеют существующие сценарии и спрайт телефона, финальный формат ещё не утверждён.

### Точки входа и продолжение

- [Roadside / Dialogue LAB](https://eznzz.github.io/crime-rush-engine/crime-rush/scene-lab/roadside/) · [fullscreen Dialogue LAB](https://eznzz.github.io/crime-rush-engine/crime-rush/scene-lab/roadside/?dialogueLab=1) (публикация Pages этого SHA отдельно не подтверждена).
- Runtime: `crime-rush/engine/dialogue/{model.js,view.js,dialogue.css}`, сценарий `crime-rush/project/dialogues/fuelman.js`, интеграция `crime-rush/modules/drive/index.html`. LAB: `crime-rush/scene-lab/roadside/{index.html,dialogue-lab.js,dialogue-workspace.css}`. Тесты: `crime-rush/tests/dialogue-model.test.cjs`, `crime-rush/tests/dialogue-roadside-browser.cjs`; артефакты dialogue PNG и JSON, включая hud-geometry, portrait-scale, portrait-catalog и response-fit-lift.
- **Следующий пакет (предложенный порядок, без нового утверждения дизайна):** пересобрать текущий Dialogue LAB из редактора движения элементов в стенд сценариев: выбор портретов NPC/player из каталога, количество кнопок, режимы Standard / Overflow / Stress с расширенными тестовыми текстами, переключение сценариев и проверка на реальном runtime. Существующие 134 калибровочных контролов пока присутствуют; режимы stress и полноценный отдельный стенд не считать реализованными. Сохранить измерения и возможность диагностики без автоматического изменения production.
- После визуальной проверки стандартного/длинного диалога на desktop и compact отдельно согласовать дизайн звонка и SMS, включая состояния и кнопки. Не изменять без согласования HUD, физику, калибровки, ресурсы, frozen Legacy, VERSION или стабильную релизную базу. Публичный Stable Release отдельно не подтверждён.

- Открытые замечания ROAD-01/02, DAMAGE-01, LAB-01/02 добавлены в активный ROADMAP: проезд АЗС, въезд с автомагистрали в миссии, финальное разрушение, скрытие нерабочего теста подвески и визуальный редактор масок. Пока не реализованы; порядок отдельных пакетов согласовать.

[Актуальные дальнейшие этапы](ROADMAP.md). Для нового чата сначала прочитать этот раздел и верх ROADMAP, проверить MAIN и CI, затем продолжать с согласования/реализации следующего пакета, не повторяя принятые изменения.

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

## Актуальный релизный статус — 15.12.2026

**ENGINE 2.0.0 / LIBRARY 1.0.0 — утверждены владельцем, интегрированы в MAIN; публичный Stable Release ещё не подтверждён.**

Релизный MAIN: [4654b51](https://github.com/eznzz/crime-rush-engine/commit/4654b51ca27d73392e43f4dfd1a431ed1ef2f934), merge [#361](https://github.com/eznzz/crime-rush-engine/pull/361). VERSION: ENGINE 2.0.0, LIBRARY 1.0.0. Полный post-merge CI точного SHA: [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49525202811) · [Catalog PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49525202672) · [Browser/Release PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49525202908). [Версионные архивы exact MAIN](https://github.com/eznzz/crime-rush-engine/actions/runs/49525202908/artifacts/16870618658). [Release Notes](RELEASE-NOTES.md).

L.0–L.6 завершены; RA.1–RA.5 приняты владельцем 15.12.2026. RA.6: MAIN и архивы PASS; GitHub Pages остаётся неподтверждённым. RA.7: версии утверждены, документация и release notes интегрированы; публичные теги и GitHub Releases ещё не созданы/не подтверждены. Предложенные теги engine-v2.0.0 и library-v1.0.0 должны указывать на проверенный релизный MAIN. Не считать CI artifacts публичными GitHub Releases. Никаких изменений runtime, ресурсов, физики или калибровок после принятого #359. Этот docs-only checkpoint требует собственного CI.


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
| L.6 — Final Audit | MAIN #359: полный CI и post-merge CI PASS; RA.1–RA.5 приняты владельцем, публикация открыта |
| W.1–W.8 — Wheel Rendering | MAIN #344/#346/#348–#352 |
| W.9 — Sidewall Rotation | MAIN #356; все обязательные CI PASS, визуальная приёмка подтверждена владельцем 15.12.2026 |
| Roadside Atmospheric Fog | MAIN #355; все обязательные CI PASS, визуальная приёмка подтверждена владельцем 15.12.2026 |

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
| RA.7 — финальная документация и решение о релизе | Владелец утвердил версии; #360 и #361 MAIN, полный CI PASS; публикация ещё открыта |

RA.1–RA.5 приняты на основании явного сообщения владельца от 15.12.2026, не как независимые измерения агента. Исторический wheel-only benchmark #351 не является FPS полной сцены; цели 95% и 1–2 ms не сертифицированы. ENGINE 843 entries, LIBRARY 631 entries, 32 исходных ZIP сохранены byte-for-byte; CRC, source SHA256, manifest, isolation, extracted standalone LIBRARY PASS. [Архивы exact MAIN](https://github.com/eznzz/crime-rush-engine/actions/runs/49513951543/artifacts/16865946661). Проверка публичных Pages из текущего окружения недоступна; это не доказательство отказа сайта. Владелец отдельно утвердил ENGINE 2.0.0 / LIBRARY 1.0.0 и запросил публикацию; VERSION изменены в MAIN #361, post-merge CI PASS; Pages и публичная публикация остаются открытыми.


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

## Историческая актуализация 2.16 — Legacy Physical Retirement (14.12.2026)

Последний подтверждённый MAIN перед этим кандидатом: `93c4ef1bec432c6fda16bf2f0a01a165734a2f70` (PR #336, Classic). PR #330, #333 и #334 закрыли старые меню, четыре миссии, неканонические маршруты Drive, Alpha-переключение, резервный precomposed renderer и старый preview traffic. Общие функции advance и road-angle geometry сохранены. PR #331/#332/#335/#336 синхронизировали Surfer, Sputnik, Pobeditel и Classic. PR #337 — Vasilisa, отдельная ветка; финальный CI на момент подготовки открыт.

Текущий кандидат физически удаляет пять Legacy physics passports, убирает lookup fallback и переводит physicsDonor канонических моделей на существующие native ID. 21 профиль (12 personal / 9 traffic); параметры прежнего общего баланса не меняются. Исторические импортные aliases не создают отдельных профилей. Старые registry descriptors, SpriteLibrary loaders, CrimeRushDrive lifecycle, precomposed assets и остальные renderer branches ещё существуют: полное удаление Legacy НЕ завершено. Тесты требуют точного набора 21 ID, отклонения удалённых профилей и сохранения baseline trajectory.

Активная архитектура: Garage, Vehicle LAB, Drive LAB/Test Drive и отдельная Test Mission; Driving LAB, Roadside и атмосфера используют общий test-drive runtime. Native Vehicle Standard v1, Generation Standard 1.1. Пять дорожных комплексов. Визуальная приёмка новых кузовов и калибровок, физические устройства, 360-секундная миссия, точный MAIN/Pages и релиз остаются открыты. VERSION и Stable неизменны. Все предыдущие срезы ниже — исторические, не текущие подтверждения.

## Актуальный контракт — 14.12.2026

## RC acceptance opened — 14.12.2026

Exact verified runtime: `6c76a2d46da7a28b3aad1474a03325a9676bd8f2`. [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49176971739), [Catalog PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49176971760), [Browser & Release PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49176971809) (all 10 jobs successful). ENGINE 895 entries, LIBRARY 684 entries: CRC, source SHA256, manifest, isolation and extracted smoke PASS. Audit: 713 library files, 562 visuals, 619 manifest entries; no missing/unlisted visuals, missing original bytes, protected-path changes, retired runtime aliases or retired project paths. [Verified archives](https://github.com/eznzz/crime-rush-engine/actions/runs/49176971809/artifacts/16702966063); [extracted ENGINE requests](https://github.com/eznzz/crime-rush-engine/actions/runs/49176971809/artifacts/16702940891).

Architecture cleanup E.14–E.19 is automated-PASS at this runtime checkpoint. Feature development frozen for acceptance; fix only confirmed defects. The current documentation/UI checklist update does not certify a new SHA until CI reruns. Manual owner acceptance, physical devices, uninterrupted 360-second mission, exact MAIN/Pages checks and release approval remain open. No merge, version change or Stable publication.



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

# CRIME RUSH ENGINE 2.0 & LIBRARY — CURRENT

## Актуальный срез — 13.12.2026

**ENGINE 2.0 RC, не Stable.** MAIN (код) `f8b1c6d0f934d03a0d4aba2e1b1473366a3d850b`: #279–282, #285, #286, #288 и #289 объединены. CI точного MAIN: Отдельный успешный прогон не найден. Открытый draft [#287](https://github.com/eznzz/crime-rush-engine/pull/287), последний проверенный код `0cb8ef14daa98e5053bef0f2de59282399b85db8`: [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49029791150), [Catalog PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49029791209), [Browser/Release PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49029791155); Targeted Road штатно skipped. Документационный коммит проверять отдельно.

- 12 личных машин, 9 TRFC, 15 персонажей. TRFC доступны для калибровки в Vehicle Lab, трафика и Scene Lab, но не как личный транспорт. Джулс (juls) вместо oldie-2; Redjacket только frozen Legacy. #285: 180 пар car/character, выбор в Mission Lab и native garage, повтор миссии; ручная приёмка и 360 секунд ещё нужны.
- #288: пять паспортов владельца, очистка manualArchMask на десяти личных моделях (50 видов); #289: обновлённые паспорта Бычка и Шестёрки. Исходные растры 600×256 и утверждённые паспорта сохранять. Оптика Шестёрки/Солянки требует визуальной проверки; причина прежней ошибки загрузки трёх моделей не доказана на устройстве.
- CI/CD 3.0 зафиксирован; frozen stance-rush/ и final-games/stance-rush/ не изменять. Защита MAIN — административная задача.

### 2.13 C — Roadside HD 2.0, текущий приоритет
PR #287 синхронизирован с merge #289. 16 WebP + core-manifest.json загружены и зарегистрированы в LIBRARY; SHA-256 тест прошёл на проверенном HEAD. Пять типов: fuel-small, fuel-big, fuel-service-small, fuel-service-big, service-only. Каждая АЗС имеет магазин; фиксированная колонка без номера, сквозной маршрут, контекстное обслуживание при полной остановке; задний ход пока диагностический, не завершён в live drive. Проекция граней, UV mesh, отсечение обратных граней и загрузчик фасадов/колонки подключены экспериментально (`roadsideV2=1&roadsideCore=1`). Обычный режим не меняется. Недостающие стены и кровли зданий нейтральные, некоторые детали запечены в фасады; опоры геометрические; тени, перекрытие автомобиля и производительность не приняты. Декорации отключены.

**Следующий gate — Phase 5E.1, визуальная приёмка основных зданий до благоустройства.** [Исходник теста](https://github.com/eznzz/crime-rush-engine/blob/roadside-service-system-2-13/crime-rush/roadside-preview/core.html), пять типов × четыре кривые × три позиции камеры, расстояние −250…1400, экспорт PNG и статус загрузки. Использует общий рендерер и проекцию, но диагностическое небо/землю, без настоящего автомобиля. CI не доказывает визуальную корректность. Фактических кадров и приёмки владельца ещё нет. Решение владельца: включить диагностический инструмент в MAIN как часть ENGINE после успешного CI актуального HEAD, сохраняя экспериментальный режим АЗС выключенным по умолчанию. Вход из Sandbox — Roadside HD 2.0. Публикацию Pages и визуальную приёмку проверить отдельно. Локально из ветки roadside-service-system-2-13: `python3 -m http.server 8000`, затем http://localhost:8000/crime-rush/roadside-preview/core.html .

## История (старые статусы не актуальны)


### 2.13 — Visual Acceptance & Calibration
Owner correction: character `juls` (Джулс), formerly incorrectly named `oldie-2`; rename only, preserve all three original Git blobs. Roster remains 15. Acceptance pending: new personal and TRFC vehicles, 11 new characters including Джулс, fuel station and service territory (scale, parking, fences, flowers, access, road contact and lighting). Complete visual acceptance and individual calibration before redesigning LAB interfaces around garage and drive. No Stable claim.

## Актуальный срез 12.12.2026 — RC / 2.11 MAIN, 2.12 candidate

MAIN `1da9c9fbcab574c8c3b729e06c548cbcacdcae1f` включает #279–282; pre-merge CI #713 PASS, post-merge exact MAIN CI не подтверждён. 12 личных моделей, 9 TRFC, 15 персонажей; TRFC только Scene Lab и дорожный трафик, не личный выбор. CI/CD 3.0 зафиксирован; FULL 2:53 против 10:29. Защита MAIN требует администратора.

Пакет 2.12: независимый выбор native car/character в Mission Lab и гараже, подтверждение capability mission на хосте, выбранная пара передаётся в выезд и поездку. Новые тесты 180 допустимых комбинаций и browser garage roster. CI и визуальная приёмка этого кандидата ещё не подтверждены. Интерфейсы LAB в следующем пакете строить на базе гаража и поездки; текущая работа не является редизайном лабораторий.

Ниже исторический срез, не актуальные статусы.

# CRIME RUSH ENGINE 2.0 & LIBRARY — CURRENT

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

Срез: 10.12.2026. RC в разработке / TEST CANDIDATE. НЕ Stable.
Репозиторий: https://github.com/eznzz/crime-rush-engine

## Контрольная точка
- Последний подтверждённый кодовый main: `1224bbe2ca6e241c8a238c11d77cc3b9a3e7b193` (merge #260); дерево `1730cbe63d7d22c304bb55c7b82b34f17e6baeca`. На момент нового среза открыты #265–267; кодовый main не изменился.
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

## Открытые PR и проверенные кандидаты (ещё НЕ main)
| PR | HEAD | Catalog | Unit | Browser/Release |
|---|---|---|---|---|
| [#265](https://github.com/eznzz/crime-rush-engine/pull/265) — документация, предыдущая редакция | `e154a2329a9848dc9e90d64ae8fe88aa43e2ff93` | [PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/48630904264) | не запускался | [PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/48630904180) |
| [#266](https://github.com/eznzz/crime-rush-engine/pull/266) — калибровки | `fc2c25690aece13fe0d6e22fa5f1550187c00844` | [PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/48633269676) | [PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/48633269929) | [PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/48633269584) |
| [#267](https://github.com/eznzz/crime-rush-engine/pull/267) — трактор | `a907ac6b86ecf3db5178726601e372285eb73155` | [PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/48637149529) | [PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/48637149502) | [PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/48637149471) |

На момент среза 8/8 запущенных проверок PASS; #265 Unit не запускался. После нового документационного коммита #265 прежний HEAD исторический, его PASS не переносить. Все три PR открыты; merge не выполнялся. Общий интеграционный коммит ещё не создан; CI общего пакета не запускался.

### #266 — точные калибровки владельца
Пять загруженных config объектов Vehicle Lab Standard v1; изменены только десять plateRect в пяти vehicle.json. Координаты X/Y/W/H в исходном холсте 600×256:

| ID | rear-00 | rear-turn-01 |
|---|---|---|
| t1-surfer | 267,149,69,25 | 220,148,48,25 |
| t2-pobeditel | 281,133,50,25 | 224,132,48,25 |
| t3-vasilek | 274,151,52,25 | 246,151,51,25 |
| t4-sputnik | 253,143,94,25 | 209,143,88,25 |
| t5-kosmich | 277,150,54,25 | 248,150,52,25 |

Остальные данные совпадают с main; draft сохранён. Не перезаписывать реконструкцией. Растры, манифесты, TRFC, Классика 1 и Яичница не затронуты. Проверить contain 2:1, обе зеркальные ориентации, загрузку в LAB и миссии после интеграции.

### #267 — дорожные работы
Уменьшение текущего трактора на 30%: 1.4 × .7 = .98 относительно исходного масштаба. Ширина 455→318.5, высота 243.88→170.716, глубина 80.08→56.056; габариты контакта масштабируются вместе с рисунком. Барьеры .6, АЗС и прочие тракторы без изменений. Регрессионный тест обновлён, cache token tractor-size2. В main пока остаётся масштаб 1.4.

## Следующий пакет — Driving Experience 2.1 (согласован, НЕ реализован)
- Soft Follow в native Driving Lab: zoom120%, lock98%, anticipation15%, shake8%, предложенное затухание 100 мс; ограничить отставание несколькими пикселями, без overshoot, без зависимости от FPS и накопления, с быстрым возвратом при отпускании. Не подменять временную инерцию постоянным смещением. Classic и миссии не менять до приёмки.
- Автомагистраль: при достижении правой физической границы дальнейшее удержание руления не должно смещать камеру; проверить обе границы, разную геометрию, изменения кривизны, реальную позицию автомобиля и отсутствие обхода collision/shoulder bounds.
- Dynamic Steering: предложенная стартовая фаза 80 мс, стандартная поперечная скорость и rear-00; после порога +35% к скорости перестроения и rear-turn-01 (доступный повёрнутый ракурс), корректное зеркало. Отпускание/смена направления/остановка/достижение границы сбрасывают фазу; короткие нажатия не включают turn. Проверить разные dt, скорость, ограничения и возврат, не увеличивать продольную скорость. 80 мс и 100 мс — предложенные стартовые настройки для ручной приёмки, не измеренные результаты.
- Убрать возможность сигналить у попутного NPC; сохранить H игрока и встречный horn, остальные реакции/avoidance не ломать. Обновить тесты на отсутствие попутного и сохранение встречного сигнала.
- Убрать видимые кнопки «Приёмка» в меню, Sandbox и всех LAB; внутреннюю страницу/регрессию приёмки сохранить. Скрыть видимую Experimental в Driving Lab, сохранить нативный режим и совместимость JSON.
- Передний луч игрока сместить вперёд на 15% от текущего frontOffset; пятно уличного фонаря увеличить вдвое по линейным размерам (предложенная трактовка, визуально проверить), яркость и мягкость не менять. Сохранить NPC профили и оптику кузова.
- Собрать все изменения #265–267 и выше в общий PR/коммит с точным HEAD, без изменения исходных WebP/frozen. Старые PR не закрывать до подтверждения включения их изменений. Запустить Catalog/Unit/Browser и проверить реальные результаты; никаких заявлений о PASS до завершения. 

## Приёмка и следующие шаги
- [ ] P0: реализовать Driving Experience 2.1 и объединить #265–267 в общий кандидат, проверить CI точного HEAD, затем main/Pages и ручную приёмку #260–267/2.1; зафиксировать реальные скриншоты/звук/устройства.
- [ ] P1: завершить Visual Calibration Editor 2.0: прямые точки на спрайте, согласовать физическую проекцию bodyHitbox (не включать неподтверждённую маску), объединить рабочие процессы Vehicle/Driving/Scene Lab, упрощение ?-справки и мобильного интерфейса; проверить сохранение/повторное открытие всех форматов.
- [ ] P1: вариативный трафик в Driving Lab с явным детерминированным fixture/seed для регрессий, не ослаблять старые проверки.
- [ ] Проверить 7 личных авто в реальной миссии; 4 TRFC, Пазик 2×, маячки обе фазы, друг не проходит сквозь объекты/машины, не меняется частота события.
- [ ] Все 55 ракурсов и зеркала, 22 номера, маски/цветовые слои, контакт дороги, пыль/грязь, выхлоп, тени, подвеска.
- [ ] День/ночь/дождь, мягкие фары игрока, NPC, температура, обочина, автострада, звуки.
- [ ] Полный 360-секундный заезд desktop и реальные iOS/Android, гараж/выезд/события/результат/повтор; не заявлять 60 FPS без измерений.
- [ ] Проверить публикацию Pages и CI итогового SHA; engine-only smoke, независимая распаковка ENGINE+LIBRARY и LIBRARY, исключение frozen игры, версии и release notes.
- [ ] Stable только после явной визуальной и звуковой приёмки владельцем.

Точки входа: [Sandbox](https://eznzz.github.io/crime-rush-engine/crime-rush/sandbox/), [Mission Lab](https://eznzz.github.io/crime-rush-engine/crime-rush/mission-lab/), [Vehicle Lab](https://eznzz.github.io/crime-rush-engine/crime-rush/vehicle-lab/), [Driving Lab](https://eznzz.github.io/crime-rush-engine/crime-rush/scene-lab/driving/), [Scene Lab](https://eznzz.github.io/crime-rush-engine/crime-rush/scene-lab/), [Roadmap](ROADMAP.md), [Final acceptance](crime-rush/docs/FINAL-ACCEPTANCE.md).


## Latest mobile dialogue revision — 2026-12-17

Mobile roadside dialogue and phone windows now reuse desktop geometry, spacing, portrait size, borders, and HUD material, with dialogue text and controls set to 13px. Roadside messages appear one at a time in a centered window. The history control opens earlier messages for reading and returns to the active message without changing the dialogue state. Mobile browser tests cover centering, panel count, font size, navigation, and phone layout.


### Адаптивные текстовые варианты взаимодействия — эксперимент
Единый runtime для ПК и мобильных: текстовые действия без индивидуальных рамок и заливки, максимум два столбца; длинная фраза, не помещающаяся в половину доступной ширины, занимает отдельную строку. Новые подписи — до трёх коротких слов; существующие длинные подписи безопасно переносятся. Выравнивание по началу текста, сенсорная область не менее 44×44 CSS px, мобильный шрифт 13 px. Нативные button, фокус и disabled сохранены. Товарные ячейки, шкалы, калиброванный reference и физика не изменяются. Предыдущий контракт одного ряда заменён. CI и визуальная приёмка ожидаются.


### Единый контент диалога (кандидат)
В активной реплике NPC/игрока и телефонном окне текст и действия размещены в одном `.cr-dialogue-content`: общая типографика, отступы, поток и мобильная прокрутка; действия выделены цветом и появляются после текста. На ПК отдельная панель выбора исключена из обычного runtime; предыдущие реплики и специальный калиброванный reference сохранены. 44px — минимальная область нажатия, не размер шрифта. CI и визуальная проверка ожидаются; старые desktop-тесты двух панелей выбора требуют пересмотра.


### Утверждённый контракт диалогов — ПК / mobile (17.12.2026)
Единый контентный компонент `.cr-dialogue-content`: текст реплики и действия в общей области, одинаковая типографика, отступы и оформление, действия выделены цветом. ПК: текущая и непосредственно предыдущая реплики (до двух, первая — одна). Mobile: тот же компонент, одна реплика по центру, 13px, навигация назад/вперёд по истории; возврат восстанавливает исходный DOM и таймер, не вызывает onNode и не повторяет транзакции. Действия появляются после текста; адаптивно 1–2 столбца. Калиброванный reference и товарные ячейки вне изменения. Утверждение дизайна владельцем не означает PASS CI; проверка runtime и физических устройств открыта.

### Привязка портретов к внутренней рамке (18.12.2026)
В обычном runtime ПК и mobile кадр персонажа привязан к нижней и соответствующей боковой внутренней кромке: NPC справа, игрок слева. Индивидуальные горизонтальные сдвиги Muscle Bob и ДПС отменены; кадр ограничен выделенной колонкой и не перекрывает текст. Высота кадра, пропорции и выступание головы сохранены. Калиброванный reference и телефонный атлас не изменены. CI и визуальная проверка ожидаются.
