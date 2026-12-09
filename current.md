# CRIME RUSH ENGINE 2.0 — CURRENT
Срез: 09.12.2026. Статус: Visual Acceptance Build, НЕ Stable.
Репозиторий: https://github.com/eznzz/crime-rush-engine

## Проверенная базовая версия
- main: df1a34c365da400e830c9c7a05b7046b236e1d12 (код до документационного обновления).
- PR #220: мобильная платформа, упорядочение LIBRARY; объединён в reconstruction/t1-library-paths.
- PR #221: T1, арки, колёса, гараж, подвеска и дорожная физика; объединён, 4bd93d17520ed286986215a661e464df749767bb.
- PR #222: Driving Lab 2.0, единый визуальный стандарт LAB, страница приёмки; head 969ecb165388a32fe9540df0ea2989ff1439421c, отдельно ещё открыт в рабочую ветку; его изменения уже в main через PR #223. Не считать его отсутствие merge признаком отсутствия кода в Pages.
- PR #223: опубликована тестовая версия в main, без тега/релиза Stable.
- Unit PASS: https://github.com/eznzz/crime-rush-engine/actions/runs/46322747245
- Catalog PASS: https://github.com/eznzz/crime-rush-engine/actions/runs/46322747273
- Browser/release PASS: https://github.com/eznzz/crime-rush-engine/actions/runs/46322747155
- Pages PASS: https://github.com/eznzz/crime-rush-engine/actions/runs/46322747116
- CI относится к коду df1a34c, не к последующему docs-only коммиту.

## Входы в актуальную опубликованную версию
- Приёмка (14 ссылок): https://eznzz.github.io/crime-rush-engine/crime-rush/acceptance/
- Sandbox: https://eznzz.github.io/crime-rush-engine/crime-rush/sandbox/
- Vehicle Lab: https://eznzz.github.io/crime-rush-engine/crime-rush/vehicle-lab/
- Scene Lab: https://eznzz.github.io/crime-rush-engine/crime-rush/scene-lab/?preset=garage
- Driving Lab: https://eznzz.github.io/crime-rush-engine/crime-rush/scene-lab/driving/
- Миссии: https://eznzz.github.io/crime-rush-engine/crime-rush/mission-lab/
- Оба T1: t1-master-white (Классика 1), t1-yaichnitsa (Яичница). Прямой запуск: crime-rush/mission.html?id=t1-native-mission&nativeVehicle=<ID>.
- Старый локальный способ проверки не обязателен: владелец принимает через Pages.

## Архитектура и контракты
- ENGINE: crime-rush/, LIBRARY: crime-rush-library/. Canvas 2D, простые игровые механики, не универсальный симулятор.
- Vehicle Lab Standard v1 / T1 v1. Десять оригинальных WebP на модель, 600x256, anchor 300,240. Документы LIBRARY/docs/VEHICLE-STANDARD.md и VEHICLE-T1-STANDARD.md; JSON vehicles/standards/; физика vehicles/physics/; машины vehicles/t1/<ID>/. T1-SG-1.5/1.6 удалены, 1.8 остаётся историческим alias импорта. Оригинальные растры и исходные паспорта при структурной очистке сохранены; позднее калибровка Яичницы изменена.
- Общий wheel-runtime.js + T1 compositor: слой внутренних арок по alpha-силуэту, затем колёса, кузов, оптика. Арки не рисуются отдельно в сценах. Три слоя (арка, кузов, маска) синхронны при крене; колесо остаётся на точке опоры. Калибровка FL rear-turn-01 Яичницы расчётная (соседние ракурсы); визуально проверить.
- Актуальные гараж/поездка — T1, без JSON-инструментов, персонаж не привязан к Legacy-паре, передаётся canonical T1 ID; JSON остаётся только в редакторах.
- Миссия использует четырёхколёсную подвеску, контакты, поперечную нагрузку и крен. Встречка на неразделённых дорогах; грунтовая обочина там, где позволяют окружение и контакт; бордюры, перекрёстки, разделитель защищены. Городской начальный участок без выезда за бордюр, rural примерно с 50-й секунды.
- Scene Lab: яркость/контраст/насыщенность/температура всей сцены, слоя, персонажа, авто; в данных сцены, не CSS-only.
- Driving Lab 2.0: 8 разделов, реальный дорожный рендер, параметры авто, окружения/seed/позиции, ручная/автоматическая/сценарная атмосфера, Timeline, подвеска, руление, динамика, калибровка, диагностика. Road Lab сохранён как дополнительный редактор: перенос расширенных параметров ещё не завершён.
- Общий LAB Visual Standard: crime-rush/docs/LAB-VISUAL-STANDARD.md. BeetlePixel, палитра, панели, навигация, touch 44px. Mobile Platform Standard: меню обе ориентации, активные LAB/игра landscape, portrait пауза/очистка ввода, продолжение без сброса.
- STANCE RUSH FINAL из main f09ca2f хранится в final-games/stance-rush/ со своими зафиксированными зависимостями. SHA game tree 87a835361773bf00b16f2f23b288fff9c2f14c0c. Не изменять. Корневой старый каталог и смешанные Legacy-ветви/тесты ещё не полностью отделены. ENGINE/LIBRARY сборки исключают архив игры.

## Подтверждённые результаты и ограничения
- На df1a34c все браузерные suites PASS, включая lab-visual-browser, driving-workspace-browser, native-mission-browser, t1-acceptance-browser, engine-only smoke; Chromium/WebKit mobile layout PASS.
- Пиксельное сравнение: обе модели, 10 ракурсов; вклад арок ненулевой во всех, FL rear-turn-01 Яичницы +1287 пикселей, Классика 1 +1651. Это подтверждает видимость, не точность визуальной калибровки.
- Тесты миссии подтвердили пересечение центра обеими моделями (lane около -0.236/-0.226), развитие состояния подвески, контакт с краем rural. Это не непрерывные реальные 6 минут.
- Артефакты: [LAB screenshots](https://github.com/eznzz/crime-rush-engine/actions/runs/46322747155/artifacts/15335281237), [T1 raster sheets](https://github.com/eznzz/crime-rush-engine/actions/runs/46322747155/artifacts/15334654197), [release archives](https://github.com/eznzz/crime-rush-engine/actions/runs/46322747155/artifacts/15335390149). Успешно созданы, содержимое последнего архива независимо не распаковано/не проверено; новые изображения визуально владельцем ещё не приняты.
- Последняя контролируемая оптимизация: 24 блока/480 draws, 5/6 сценариев лучше, среднее CPU submission -3.6% при равном весе, не обещание FPS. Не запускать новый цикл спекулятивной оптимизации.

## ROADMAP — порядок продолжения
1. Ручная визуальная приёмка через Pages: обе модели и все 10 ракурсов/зеркало, FL Яичницы, арки/колёса/посадка/оптика, Scene Lab цветокоррекция, все LAB экраны, гараж/поездка только T1 без JSON, мобильный ландшафт и пауза.
2. Исправить только подтверждённые визуальные/функциональные дефекты. Повторный CI и Pages; предоставлять проверяемый URL владельцу, не только ветку/localhost. Дополнить Driving Lab оставшимися реальными параметрами Road/Atmosphere и дорожных событий, если нужны для согласованного объёма; не удалять дополнительный редактор до проверки паритета.
3. Завершить уже согласованное отделение STANCE RUSH/Legacy: проверить запуск независимого frozen пакета, перенести оставшиеся game-specific тесты и зависимости из активной архитектуры, удалить старый корневой дубликат только после доказанной независимости. Не менять замороженную игру. Новые продукты размещаются отдельно.
4. Полные обычные 360 секунд для каждого T1: гараж, выезд, движение, встречка/обочина где разрешено, контакт подвески, трафик, события, погода clear 0/overcast 100/rain 165/afterrain 250/clear 320, время 14–23, итог/повтор/выход. Реальные iOS/Android и desktop; эмуляция не заменяет устройство.
5. Последний единый SHA: все CI, Pages, engine-only, frozen SHA, независимая распаковка/запуск ENGINE + LIBRARY и отдельного LIBRARY, отсутствие игры в новых пакетах. Согласовать версии и release notes.
6. Только после явной финальной приёмки владельцем — ENGINE 2.0 Stable. Рабочие PR разрешено объединять самостоятельно после зелёного CI; исключение для PR #223 — по явному запросу опубликован именно review build до завершения CI, впоследствии все проверки PASS. Без новых механик, арта, произвольных рефакторингов и оптимизаций вне подтверждённых дефектов.

Подробные исторические решения: [ROADMAP.md](ROADMAP.md). Чеклист: [FINAL-ACCEPTANCE.md](crime-rush/docs/FINAL-ACCEPTANCE.md). Статус «всё подтверждаю» на предыдущих этапах не заменяет новую ручную приёмку опубликованного визуала.
