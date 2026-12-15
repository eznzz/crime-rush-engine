# CRIME RUSH ENGINE 2.0 — финальная приёмка RC

## Stable release candidate — 15.12.2026

Owner approved ENGINE 2.0.0 and LIBRARY 1.0.0 and requested publication. RA.1–RA.5 accepted by owner; exact runtime MAIN 2165709 and documentation MAIN 470547c passed full CI. [Unit](https://github.com/eznzz/crime-rush-engine/actions/runs/49522476334) · [Catalog](https://github.com/eznzz/crime-rush-engine/actions/runs/49522476185) · [Browser/Release](https://github.com/eznzz/crime-rush-engine/actions/runs/49522476326). This version-only and documentation candidate requires fresh full CI, merge, exact MAIN verification and confirmed Pages before publication. No tag or published Stable release is claimed. See [release notes](https://github.com/eznzz/crime-rush-engine/blob/stable-engine-2-library-1/RELEASE-NOTES.md). No new gameplay, physics, calibration or asset changes.

---

## RC acceptance opened — 14.12.2026

Exact verified runtime: `6c76a2d46da7a28b3aad1474a03325a9676bd8f2`. [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49176971739), [Catalog PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49176971760), [Browser & Release PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49176971809) (all 10 jobs successful). ENGINE 895 entries, LIBRARY 684 entries: CRC, source SHA256, manifest, isolation and extracted smoke PASS. Audit: 713 library files, 562 visuals, 619 manifest entries; no missing/unlisted visuals, missing original bytes, protected-path changes, retired runtime aliases or retired project paths. [Verified archives](https://github.com/eznzz/crime-rush-engine/actions/runs/49176971809/artifacts/16702966063); [extracted ENGINE requests](https://github.com/eznzz/crime-rush-engine/actions/runs/49176971809/artifacts/16702940891).

Architecture cleanup E.14–E.19 is automated-PASS at this runtime checkpoint. Feature development frozen for acceptance; fix only confirmed defects. The current documentation/UI checklist update does not certify a new SHA until CI reruns. Manual owner acceptance, physical devices, uninterrupted 360-second mission, exact MAIN/Pages checks and release approval remain open. No merge, version change or Stable publication.

### Current manual execution protocol

Extract the verified ENGINE ZIP (contains sibling ENGINE/LIBRARY); run `python3 -m http.server 8000` from its root. Start at `http://localhost:8000/crime-rush/acceptance/`. Use the same extracted package for physical iOS and Android via a trusted local network. Record exact SHA, OS/browser, vehicle, scenario, result and evidence. Do not mark PASS until observed.

| Gate | Required owner evidence | Status |
|---|---|---|
| A1 Sandbox | Launch, menus, garage, selection, return | PENDING |
| A2 Vehicles | 21 models, 105 source views and mirrors, 42 rear plates, 12 personal / 9 traffic, police beacon, Pazik/Bychok 2x, wheels/arches/lighting/exhaust/contacts; 180 mission pair combinations | PENDING |
| A3 Driving / Scene LAB | Steering, braking, roll, four contact points, weather, motorway, scene import/export and local save/reopen | PENDING |
| A4 Roadside | All five layouts: approach, stop, service, departure, reverse; pylon/parking/bus stop clearance; medkits; no fuel/repair road pickups | PENDING |
| A5 Test Mission | Full 360 game seconds without seek/teleport, Classic and Yaichnitsa; garage, traffic, weather, result, repeat/exit | PENDING |
| A6 Physical mobile | iOS Safari and Android Chrome; landscape, portrait gate, touch, fullscreen, pause/resume, actual mission | PENDING |
| A7 Owner RC approval | Evidence and explicitly accepted limitations | PENDING |
| A8 Release | Separate merge authorization, exact MAIN/Pages check, version/tag/publication approval | PENDING |

Shop economy remains a placeholder. No guaranteed 60 FPS claim. Automated accelerated mission tests do not replace full playthrough. If a defect is found, record steps, expected/actual, screenshot/video, console and SHA; rerun applicable CI and repeat affected manual gates after correction.

## Historical checkpoint — identity migration

Automated checkpoint `3aea40f859b33e3b6b807cf84b3187b4c11e1fcb`: [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49168488481), [Catalog PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49168488484), [Browser & Release PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49168488476). Both standalone STANCE RUSH projects retired (640 files); their last complete tree is retained in Git at `71eb4e6a38f7ddbe864e843647c8b986d01a8e71`. Only ENGINE, LIBRARY, Sandbox and Test Mission are supported; LAB tools remain development utilities. 21 canonical models (12 vehicles / 9 traffic), `vehicle-standard` v1, no active typeVersion, historical import aliases retained. Manual visual review, physical devices, full 360-second owner playthrough, exact MAIN/Pages checks and release approval remain open. No VERSION change, merge or Stable publication. New commits require fresh CI.

## G/H — candidate evidence and acceptance record

- ENGINE 894 entries and LIBRARY 683 entries at 7250c0de: CRC, source SHA256, manifest and isolation checks PASS; both extracted browser smoke checks PASS. SOURCES: 32 original ZIPs preserved byte-for-byte. These counts refer to that checkpoint, not a future archive.
- Schema 10: no missing manifest/canonical resources, no archive or retired-module errors, no active-copy candidates, no frozen tree changes. Keep HD v1/v2, residual pickup art and the unlisted failrun garage image until compatibility evidence permits removal.
- Record exact candidate SHA and links to all three successful CI workflows; preserve resource-audit, archive verification and extracted dependency evidence.
- Record owner review of 21 models / 105 source views and mirrors, 42 rear plates, 12 personal and nine traffic roles, both 2x trucks, police beacon, per-model wheel/lighting/physics and 180 mission pair combinations.
- Record physical iOS and Android device/browser/version, touch/orientation/fullscreen, screenshots/video and result; complete manual 360-second missions and all five Roadside approaches/services/exits plus reverse. No teleport or automated seek substitutes manual acceptance.
- Merge, Stable version/tag/publication require separate owner authorization and exact post-merge MAIN/Pages checks. VERSION unchanged.

Manual gates: capture all five types on approach, frontage and exit, check compact depth, planting, parking occupancy, terraces, connected fences, visibility, clear ingress/egress; drive from 2000-unit spawn, stop at each service zone, verify partial refuel/half-step repair and modal input guard, exit without teleport, test reverse separately (native reverse not yet confirmed), verify no road pickups and medkits unaffected. Shop economy remains placeholder. Physical iOS/Android and 360-second mission runs, owner approval and exact post-merge MAIN CI/Pages required before Stable.

- [ ] Fuel Small
- [ ] Fuel Big
- [ ] Fuel Service Small
- [ ] Fuel Service Big
- [ ] Service Only
- [ ] Native mission full approach/service/exit and reverse
- [ ] Physical iOS/Android, 360 seconds, owner approval, MAIN release verification

---

## Historical record — superseded where inconsistent

The material below is retained for traceability. It is not an active Roadside instruction, current release status or authority to restore old pickup mechanics.

# CRIME RUSH ENGINE 2.0 — финальная приёмка RC

**Дата проверки:** 29.11.2026. **Рабочая ветка:** `reconstruction/t1-library-paths`.
**Проверяемый код:** `770ddf4e951d08e5b6cccb4358d0d437e0445bb5` (исправленный тест и документация поверх `18637b7`). Документ не присваивает статус Stable и не является одобрением владельца. VERSION сохраняются: ENGINE alpha.32, LIBRARY alpha.29, STANCE RUSH alpha.31.

## Актуальный gate пакета C — 10.12.2026
Последний подтверждённый merge PR #255: `aeaa90d7405114c5aab3ddd6cefe60e8693cbc4f`; CI HEAD `d7a0c903f84d950f67c9fded3bc7e4d4f0fd0e20` — 3/3 PASS. См. [CURRENT](../../current.md). Таблицы ниже — исторические результаты, не подтверждение нового SHA.

Для приёмки отдельно отметить 7 личных моделей в миссии и 4 TRFC в трафике; 55 исходных видов и зеркала, 22 задних номера, Пазик 2×, обе фазы маячков, оптика/выхлоп/контакты, friend, HUD near, fullscreen город→другая местность, JSON roundtrip и реальные iOS/Android. Экспериментальный Hitbox не изменяет физику. Зафиксировать точный SHA, устройство, результат, скриншот/видео. Отдельно проверить Pages и независимые архивы. Ни один пункт не считается принятым автоматически.

## 1. Технические результаты

| Проверка | Статус на момент фиксации |
|---|---|
| Unit, каталог на 770ddf4 | PASS: [unit](https://github.com/eznzz/crime-rush-engine/actions/runs/46303902628), [catalog](https://github.com/eznzz/crime-rush-engine/actions/runs/46303902537) |
| Browser/release на 770ddf4 | [46303902630](https://github.com/eznzz/crime-rush-engine/actions/runs/46303902630) FAIL: lighting-emission исправлен и PASS; native mission profiling прервался из-за удаления iframe после 9 замеров первой модели; причина завершения точно не записана. Новый тест изолирует урон препятствий только в замерах. |
| Frozen STANCE RUSH | Контроль дерева в CI PASS; SHA дерева 87a835361773bf00b16f2f23b288fff9c2f14c0c совпадает с main f09ca2f |
| 18637b7 | 15 из 16 браузерных наборов PASS, включая native mission, WebKit, suspension и road lighting; lighting-emission FAIL из-за некорректной тестовой правки bodyDy; release пропущен |
| Последний полностью зелёный runtime | 11a742d, [46301450393](https://github.com/eznzz/crime-rush-engine/actions/runs/46301450393) |
| Final Performance Review | 24 блока/480 отрисовок; снижение среднего CPU submission на 3.6% при равном весе шести сценариев, 5/6 лучше; не прирост FPS и не гарантия 60 FPS |
| Vehicle layout cache | lighting-emission-browser PASS на 770ddf4: все ракурсы, редактирование, отклонение недопустимой правки, восстановление и disposal. Полный CI ещё не зелёный. |
| Release | Не утверждён; текущая сборка ожидает завершения CI |

Подробные замеры: [PERFORMANCE](PERFORMANCE.md). Работы по новым функциям и экспериментальным оптимизациям заморожены. Устранять только подтверждённые регрессии.

## 2. Предварительный визуальный просмотр (18637b7)

Просмотрены реальные PNG из браузерных артефактов, не сгенерированные иллюстрации. Эти артефакты принадлежат предыдущему проверенному набору с 15 PASS, не новому SHA. Рендер-код в 770ddf4 не менялся. 

| Материал | Наблюдение |
|---|---|
| [Native mission: 6 PNG](https://github.com/eznzz/crime-rush-engine/actions/runs/46303140410/artifacts/15327066460) | Оба T1 видны в городской сцене, днём, дождливым вечером и ночью; трафик, дорожная разметка, здания, небо. Нет перекрытия верхней части Canvas интерфейсом. |
| [Traffic: 3 PNG](https://github.com/eznzz/crime-rush-engine/actions/runs/46303140410/artifacts/15327001653) | Сельская дорога и две многополосные конфигурации; видны разделитель, обочина, автомобили. |
| [Road lighting: 10 PNG](https://github.com/eznzz/crime-rush-engine/actions/runs/46303140410/artifacts/15326722327) | Ближний/дальний свет, туман, дождь, после дождя; видимое различие длины светового пятна, оба T1. |
| [Suspension: 4 листа PNG](https://github.com/eznzz/crime-rush-engine/actions/runs/46303140410/artifacts/15327061421) | Оба T1, исходные/зеркальные ракурсы и небольшие смещения кузова; на обзорных листах нет очевидных грубых разрывов колесной геометрии. |

По обзорным кадрам явного дефекта, требующего новой архитектуры или правки графики, не выявлено. Это предварительный просмотр, не покадровая сертификация, не оценка плавности или коллизий и не утверждение визуального результата владельцем. Светлая внешность NPC относительно ночной сцены — вопрос художественной оценки; не изменять автоматически. HUD, ввод, полный игровой маршрут и движение проверяются отдельно.

## 3. Как воспроизвести приёмку

Использовать точный проверяемый SHA с сохранёнными соседними папками `crime-rush/` и `crime-rush-library/` (либо распаковать ENGINE-архив из успешного CI). Папка STANCE RUSH не нужна.

Из корня репозитория или распакованного архива:

```sh
python3 -m http.server 8000
```

Открыть в браузере на компьютере:
- Master White: http://localhost:8000/crime-rush/mission.html?id=t1-native-mission&nativeVehicle=t1-master-white
- Яичница: http://localhost:8000/crime-rush/mission.html?id=t1-native-mission&nativeVehicle=t1-yaichnitsa
- Инструменты: http://localhost:8000/crime-rush/mission-lab/ и http://localhost:8000/crime-rush/scene-lab/driving/

Для телефона использовать адрес компьютера в доверенной локальной сети и тот же порт, если сервер доступен через брандмауэр. Не публиковать локальный сервер в Интернет. Не менять настройки баланса, не подменять игровое время или здоровье через консоль. Сценарная погода: clear 0, overcast 100, rain 165, afterrain 250, clear 320; время суток плавно меняется от 14:00 до 23:00. Цель — 360 секунд игрового времени. Реальная длительность зависит от паузы/производительности.

## 4. Чек-лист владельца / реальное устройство

Заполнять отдельно для каждой модели. Статус PASS только после наблюдения; автоматические ускоренные исходы не заменяют полный заезд.

| Действие | Master White | Яичница |
|---|---|---|
| Выбор автомобиля и персонажа, гараж, выезд, загрузка | [ ] | [ ] |
| Управление, ускорение/торможение, колёса, повороты | [ ] | [ ] |
| Попутный/встречный трафик, простое столкновение | [ ] | [ ] |
| Дорога, смена окружений, разметка, заправки и события | [ ] | [ ] |
| Погода, мокрый асфальт, AUTO и переход к ночи | [ ] | [ ] |
| Непрерывная поездка до 360 игровых секунд без подмены состояния | [ ] | [ ] |
| Экран результата, повтор и выход | [ ] | [ ] |
| Driving Lab: опциональная подвеска и свет | [ ] | [ ] |
| Реальный телефон в landscape: сенсорные кнопки, HUD, повороты, пауза/возврат | [ ] | [ ] |

Проверять текущую четырёхколёсную подвеску и контакты в интегрированной миссии; лабораторные режимы не заменяют реальный заезд. При сбое записать SHA, устройство/OS/браузер, модель, время миссии, погоду, симптомы, шаги воспроизведения, скриншот/видео и ошибки консоли. Для FPS записать разрешение/детализацию, 2–3 повторяемых участка и наблюдаемую плавность; не сравнивать разные машины/экраны как контролируемый тест. Мобильный WebKit и эмуляция не заменяют устройство. Стабильные 60 FPS не доказаны.

## 5. Закрытие релиза

- [ ] На одном утверждаемом SHA успешно завершены unit, catalog, browser/release (включая engine-only smoke и защиту STANCE RUSH).
- [ ] Владелец подтвердил результаты раздела 4 либо явно принял ограничения.
- [ ] Проверены распаковка и запуск независимого ENGINE с соседним LIBRARY, отдельный архив LIBRARY, отсутствие `stance-rush/` в ENGINE-архиве.
- [ ] Утверждены номера версий и release notes, затем выпущены только ENGINE/LIBRARY.
- [ ] Явное согласие владельца на публикацию Stable и, отдельно, merge/tag main.

`python3 tools/build-release.py engine` и `python3 tools/build-release.py library` создают независимые архивы. CI `all` также собирает game для проверки совместимости; это не новый релиз STANCE RUSH, не разрешение на его публикацию. Никаких правок игры, переноса ENGINE 2.0 или изменения Legacy. После Stable — только поддержка самостоятельной платформы по конкретным запросам.

## 6. Mobile platform release gate (added after abb0077)

The previous same-SHA unit/catalog/browser CI passed on abb0077. It does not certify every editor layout or the subsequent mobile change. [Mobile Platform Standard](MOBILE-PLATFORM-STANDARD.md) is mandatory before Stable. Re-run all CI and the new mobile-platform browser suite on the candidate SHA, then verify all active workspaces and the native mission on physical iOS/Android in both orientations as specified. No new feature work or STANCE RUSH/Legacy changes. Status: pending.

### Landscape First v1.1 — owner-confirmed orientation gate

Only navigation/catalog menus allow portrait. All active laboratories, scene/drive/garage previews and every ENGINE mission stage use the original STANCE rotate-device dialog. Same-origin iframe stages inherit the top-level gate; pause motion and clear input on portrait, resume without reload or changing manual pause. New orientation regression and physical-device acceptance required. No STANCE RUSH source, artwork, physics or version changes. CI pending.

### Mobile regression follow-up

On `2c7bf21`, browser CI reported the intentionally hidden legacy Scene Lab action (#addCar) and native garage selection arrows at 44×36 CSS px on 568×320. The current mobile tests select the actual active #addT1 action; native mobile CSS now explicitly overrides the higher-specificity arrow size rules to enforce 44×44. The assertion is retained. Same-SHA CI and physical-device acceptance remain pending.

Browser CI on `5a8bdeb` passed the navigation/Scene Lab mobile orientation and font checks in Chromium before stopping on a Playwright `Browser.setWindowBounds` protocol error: a native fullscreen window cannot be resized by `setViewportSize`. The new regression checks native fullscreen enter/exit separately, then explicitly exercises the supported CSS fallback through portrait/landscape rotation. Real-device native fullscreen rotation remains a manual acceptance item; the older garage 44×36 failure is addressed by `e77907b`.

### Final LIBRARY structure cleanup


## Acceptance reopened — owner feedback (2026-11-30)

Stable is blocked by new owner-observed defects. First fix batch: remove JSON export toolbars from engine garage and drive screens; enable the existing T1 four-wheel suspension, surface, lateral and roll calculation in native missions using the same sampling path as Driving Lab; allow both halves of undivided roads and supported terrain shoulders in native missions, retain median/barrier constraints. These changes require new real-device and browser acceptance; no production release or claim of visual correctness. More work remains: VLS-only garage/drive setup, shared arch backing and per-view calibration, Driving Lab redesign with environment and surface tests, scene color grading, consistent LAB UI, independent final STANCE RUSH package and separation of game-specific tests/resources. Do not change the frozen game while migrating. No acceptance criteria are waived.

### Independent game snapshot — migration phase 1

Archived STANCE RUSH and its exact dependencies from main f09ca2f under `final-games/stance-rush/`. Development menu no longer links to the old game. Direct game browser checks replaced by native VLS smoke and WebKit checks; generic architecture no longer imports the game config. Active release `all` builds ENGINE and LIBRARY only; explicit `game` builds the pinned archive. Mixed compatibility suites and the original root game directory remain temporarily until their native replacements and extracted-game verification are complete. Do not consider the migration finished yet.

### Reopened visual acceptance after PR 220 merge

See current.md for the active five-view review and current candidate. Earlier evidence remains in Git history.

### Native garage ownership

In both standalone VLS garage and native mission garage, the sole vehicle selector uses canonical VLS model IDs. No legacy car options, legacy vehicle registry entries in the local garage resource map, or race-pair script are loaded; character selection is independent of the vehicle. The host validates the selected VLS ID directly and passes it to the drive stage, not a legacy donor. Explicit historical mission/compatibility branches remain isolated in code until migration of the remaining legacy suites; not used in current VLS screens. Frozen STANCE RUSH unchanged. Browser assertions require absent legacy selector and assets in both garage paths.

### Follow-up to browser run 46315530304

The run passed native mission steering, rural shoulder contact and the all-view T1 raster checks (Yaichnitsa turn-01 front wheel changed 1287 opaque pixels). Two regressions remained: town driving exceeded the historic .84 center-lane limit after measuring the native rendered footprint, and the roll alignment test assumed two transformed layers rather than the new three. Preserve a minimum .13 half-lane T1 safety envelope for body clearance, independently of rural wheel-contact terrain support. The roll test now requires all three transforms (arch backing, body and light mask) to be identical, the backing and body to use source-over, the lamp mask to use screen, and tire contact pixels to remain unchanged. No artwork or frozen game change. Same-SHA browser regression and visual acceptance remain required.

### Driving Lab 2.0 workspace (separate review)

Reorganize existing live controls into named groups and a shared-token navigation. Add real road start/seed/visibility and supported rural shoulder and motorway test-site shortcuts. Integrate the existing atmosphere timeline editor and automatic cycle through the shared RoadLab bridge; keep manual weather and original control IDs, calibration and dynamics tests. No new physical model; controls are actual runtime inputs. Road Lab remains a compatibility entry until migrated and verified. Browser/physical acceptance required.

### Unified LAB visual review workspace

Shared opt-in pixel UI tokens, section navigation and control styling now cover Vehicle Lab, Scene Lab, Driving Lab, auxiliary Road editor and Mission Lab. The Sandbox garage and drive entries now launch actual VLS gameplay modules rather than editors; Scene Lab remains the dedicated scene editor. Road is removed from the primary menu while its additional atmosphere controls remain accessible for regression/inspection until migration completes. `crime-rush/acceptance/` provides direct links to the actual modules, both T1 models, all LABs, wheel calibration and the two six-minute missions. This is a review build, not Stable. Verify the shared appearance, controls, all five active views and wheel arches on real devices. Frozen game snapshot unchanged; full removal of legacy compatibility and complete migration of remaining road event/atmosphere controls are outstanding.
