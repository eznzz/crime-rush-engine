# JSON для ChatGPT — обмен настройками редакторов

## Active Roadside contract — 13.12.2026

Roadside Driving LAB diagnostic JSON contains site/seed/configuration, pose, spawnDistance, moving, calibration, buildings, territory, parking, gardens, fences, interaction and render diagnostics. It is not a production save format or a declaration of visual acceptance. PNG exports actual game canvas. See [Roadside design](../../crime-rush-library/docs/ROADSIDE-SERVICE-SYSTEM-2.md).

---

## Earlier standard and historical record

The active Roadside contract supersedes inconsistent historical implementation statements below.

# JSON для ChatGPT — обмен настройками редакторов

В Vehicle Lab, Scene Lab, Road Lab, Driving Lab, Mission Lab и настройках Garage/Drive есть две кнопки: «JSON для ChatGPT» скачивает файл, «Копировать JSON» копирует тот же снимок или открывает поле ручного копирования. Снимок формируется в момент нажатия без сохранения/публикации рабочей копии.

Схема crime-rush.editor-snapshot v1: repository, editor, capturedAt, sourceFiles (подсказки по релевантным исходникам, не инструкция автоматической записи), configuration (структурированные параметры), context (выбранная модель, сцена, режим и другие обстоятельства), optional diagnostics (временное состояние) и pending (отдельно указанные черновые поля). Не используйте diagnostics как настройки по умолчанию. Неприменённый текст JSON в Scene Lab остаётся pending, а не утверждённой конфигурацией. В Vehicle Lab текущие название/владелец/донор включены в паспорт при корректных метаданных; некорректные метаданные отмечаются отдельно. Raw JSON в Vehicle Lab необходимо применить через штатную кнопку. Если изменены спрайты, JSON не заменяет архив LIBRARY. Данные из других вкладок и локальные архивы не собираются; файлы, секретные/скрытые поля и двоичные изображения не экспортируются этим инструментом.

Прикрепите файл *-chat-config.json в ChatGPT и укажите, какие изменения следует внести и куда: только рабочий эталон, конкретная сцена, автомобиль, настройки по умолчанию или игра. ChatGPT должен сопоставить файл с актуальной веткой, проверить различия и подготовить изменения с тестами; экспорт сам не изменяет GitHub. Старые JSON/ZIP-экспорты сохраняют прежний формат.
