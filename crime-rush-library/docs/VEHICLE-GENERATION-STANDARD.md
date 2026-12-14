# Crime Rush Engine — Vehicle Generation Standard

**Редакция документа:** 1.1 (утверждено владельцем 14.12.2026)  
**Контракт движка:** `vehicle-standard`, `standardVersion: 1`  
**Назначение:** генерация, экспорт, проверка и интеграция пяти кузовных спрайтов для `vehicles` и `traffic`.

## 1. Нормативная основа

1. [vehicle-standard.json](https://github.com/eznzz/crime-rush-engine/blob/main/crime-rush-library/vehicles/standards/vehicle-standard.json) — приоритетный машинный контракт (проверенный blob `750e4e80bc27091a94540bee125af5880fed7541`).
2. [VEHICLE-STANDARD.md](https://github.com/eznzz/crime-rush-engine/blob/5d4f3f828caa9681037cf40b26f99b5385bac932/crime-rush-library/docs/VEHICLE-STANDARD.md) — исторический источник архитектуры и идентичности ресурсов (blob `ceae9e559a642d73fa0d9d23cfe9820a7cf28c8b`).
3. [VEHICLE-T1-STANDARD.md](https://github.com/eznzz/crime-rush-engine/blob/5d4f3f828caa9681037cf40b26f99b5385bac932/crime-rush-library/docs/VEHICLE-T1-STANDARD.md) — исторический источник производственного процесса и правил совместимости (blob `f147a7af9a0f567779af9fdd0b2b08e8a30e040a`).
4. `vehicle-generation-outrun.md`, v1.0 — художественное руководство OutRun Minimal Turn, предоставленное владельцем проекта.

При противоречиях машинный контракт имеет приоритет. Исторические T1–T6, TRFC, `vehicle-lab-standard`, `T1-SG-1.8`, `T1-SG-1.6` не являются новыми native-типами или версиями. Ссылки T1-документа на `t1.json` и специализированные валидаторы относятся к описанному там процессу; применимость проверяется в текущем коде. Настоящий документ не изменяет JSON, код, версии движка или статус релиза.

## 2. Выбор сценария до генерации

| Сценарий | Геометрия и alpha | Результат |
|---|---|---|
| A. Независимая модель | Собственная согласованная геометрия, пять согласованных видов, собственная калибровка и метаданные | Пять новых кузовов; отдельная интеграция |
| B. Производная перекраска канонической модели | Точное совпадение декодированной alpha каждого пикселя всех пяти видов с каноном, включая частичную прозрачность | Только изменение разрешённых цветов/поверхностных деталей |
| C. Замена turn-01 существующей модели | Сохранение идентичности и масштаба; три базовых файла неизменны побайтно | Два новых turn-файла и повторная калибровка затронутых видов |

Сценарий C меняет геометрию только при согласованной ревизии независимой/канонической модели; он не является допустимой перекраской B. Нельзя заменять опубликованный мастер или Yaichnitsa без отдельного согласования. При изменении канона необходимо отдельно проверить зависимые перекраски. Описанный T1-документом локальный импорт Vehicle Lab рассчитан на производные Master White с точной alpha, не произвольные силуэты; независимая модель требует согласования и интеграции. Возможности текущего Lab следует подтвердить перед импортом.

## 3. Обязательные пять видов

| Имя файла | Вид | Целевой yaw |
|---|---|---:|
| `body-side-90.webp` | Строгий профиль, нос влево | 90° |
| `body-front-00.webp` | Строго спереди | 0° |
| `body-front-turn-01.webp` | Почти прямо спереди, узкая боковина справа на изображении | 3° |
| `body-rear-00.webp` | Строго сзади | 0° |
| `body-rear-turn-01.webp` | Почти прямо сзади, узкая боковина справа на изображении | 3° |

Yaw отсчитывается относительно соответствующего прямого торцевого вида; 3° — цель, не сертифицированное измерение готового растра. Правый край изображения не означает физическую правую сторону машины. Для обоих turn-видов используется согласованное раскрытие справа; обратное направление реализуется отражением всей сборки движком. Не генерировать отдельные зеркальные файлы. Три знаковые дорожные позиции. Отражение индекса пикселя: `x' = 599 - x`; прямоугольника: `x' = 600 - x - width`. Координаты колёс, света и прочих элементов отражаются вместе со сборкой согласно runtime.

## 4. Холст, масштаб, проекция

| Параметр | Значение |
|---|---|
| Холст | 600 × 256 px |
| Каналы | RGBA uint8, row-major; alpha uint8, row-major |
| Origin | top-left |
| Anchor | (300, 240) |
| Bounds | right/bottom exclusive |
| Reference vehicle | classic |
| Reference height | 199 px |
| Ground Y | 240 |
| Reference body bottom Y | 219 |
| Проекция | ортографическая цель |
| Экспорт | отдельные статические lossless WebP |

199 и 219 — параметры эталона, не универсальный bbox каждой машины. Anchor не равен нижней границе кузова. Новая модель регистрируется по собственным размерам и калибровке. Не растягивать по одной оси, не применять shear, roll, наклон камеры, перспективное увеличение или поворот плоского изображения вместо yaw. Сравнение ширины размерной модели относится к её ограничивающему прямоугольнику и не является тестом силуэта. Не вводить выдуманные допуски пикселей или обязательную ширину боковой полосы.

## 5. Художественная спецификация

Все пять изображений представляют один автомобиль, год/комплектацию, окраску, материалы, пропорции, оптику, остекление, швы, ручки, молдинги и повреждения. Тонкие естественные контуры, сдержанные блики и хром, детализация по утверждённым оригиналам. Master White — белый канонический мастер; произвольная согласованная окраска независимой модели не запрещена.

- Side-90: строгий профиль без видимого торца из-за перспективы; боковая передняя фара — узкая выпуклая вертикальная линза серебристого/холодно-серого оттенка, без красного; отдельно янтарный повторитель. Задняя линза в профиль прямоугольная, красная, с тонким хромом, без свечения.
- Front-00/rear-00: торец прямо, сохранить реальную конструкцию и асимметричные особенности конкретной модели; не добавлять несуществующие фары или элементы.
- Turn-01: торец доминирует; только узкая боковая полоска справа, без выразительного 3/4. При переключении 00/turn-01 отсутствует заметный скачок масштаба, высоты, регистрации, освещения или стиля. Учитывать реальное небольшое смещение видимых деталей при yaw, не переносить их искусственно.
- Внешний фон и колёсные арки прозрачны; сохранять аккуратную частичную alpha на границах. Не запекать колёса, шины, выхлоп, дым, тени на земле, свечение, световые лучи, номерной текст, окружение, подписи и водяные знаки. Корпуса выключенных фонарей — часть кузова.

### 5.1. Blue Glass Reflection Style (`blue-glass-reflection-v1`)

Единый художественный стиль остекления для всех новых автомобилей `vehicles` и `traffic`, независимо от окраски кузова. Визуальный референс — предоставленные владельцем передний и задний turn-спрайты синей Нивы (только стекло и отражения, не геометрия автомобиля). Это художественное дополнение, не изменение машинного контракта.

- Стекло: холодный серо-голубой оттенок, низкая или умеренная насыщенность, мягкий градиент. Рекомендуемые sRGB ориентиры: тень `#536D80`, тёмный тон `#7797AE`, основной `#91AFC3`, светлый `#AEC5D4`, блик `#E6F3FC`. Это предложенная палитра, не измерение исходных референсов и не требование точного RGB каждого пикселя.
- На лобовом и заднем стекле — обычно одна или две группы диагональных отражений, направленных снизу слева вверх направо на исходных незеркальных видах. Каждая группа: широкая мягкая светлая полоса и более узкая параллельная полоса; умеренный контраст, без чисто белой непрозрачной заливки. Число и ширина зависят от площади стекла.
- На боковых и малых стёклах — тот же материал и палитра, более слабые и короткие отражения, адаптированные к форме и проекции. Не копировать полосы механически через стойки и рамки. Сохранить видимые конструктивные детали, дворники, уплотнители и умеренно различимый салон.
- Согласовать цвет, интенсивность и характер отражений на всех пяти видах; между 00 и turn-01 допустимо небольшое изменение положения отражения вследствие yaw, но не скачок цвета, контраста или направления. При runtime-отражении всей сборки отражается и рисунок стекла; отдельные зеркальные изображения не генерировать.
- Отражения ограничены внутренней областью стекла. Без свечения, ореолов, bloom, внешних отражённых объектов, чрезмерной зеркальности, чёрной непрозрачной тонировки и прозрачных отверстий вместо стекла. Визуальная полупрозрачность блика достигается смешением RGB, не уменьшением alpha кузова.
- A: применять стиль по умолчанию ко всем видимым стёклам. B: изменение RGB стекла допустимо только как согласованная поверхностная правка с точным сохранением канонической alpha. C: новые turn обязаны соответствовать неизменным 00; если старое остекление не соответствует новому стилю, не менять его только на turn. Переход существующей модели на новый стиль требует отдельно согласованной ревизии всех затронутых видов. Не изменять опубликованные оригиналы автоматически.

### Приоритет референсов для turn

1. Прямой вид целевой машины — форма торца, оптика, масштаб, крыша и стекло.
2. Профиль целевой машины — длина, двери, молдинги, цвет, декор и повреждения.
3. Утверждённые зелёные minimal-turn референсы и утверждённая пара ВАЗ-2106 — только принцип раскрытия боковины и ориентация.
4. Старые turn целевой модели — дополнительные детали, но не эталон угла, если ракурс слишком выраженный.

Не переносить чужую оптику, багажник, чемодан, цвет, двери или форму кузова. Если утверждённые визуальные референсы недоступны, использовать текстовую спецификацию, но не заявлять визуальное совпадение с ними. Эстетика OutRun — ориентир, не копирование игровых ассетов.

## 6. Входные данные и последовательность

Зафиксировать model ID (уникальный lowercase), название, год, тип (`vehicles`/`traffic`), сценарий, окраску/комплектацию, особенности, происхождение референсов и существующие `vehicle.json`/`artwork.json`, если есть. Зафиксировать стиль остекления, референс и согласованные исключения. Сохранить исходные файлы и их SHA-256, не перекодировать. Канонические ресурсы: [Master White](https://github.com/eznzz/crime-rush-engine/tree/main/crime-rush-library/vehicles/models/classic), [Yaichnitsa](https://github.com/eznzz/crime-rush-engine/tree/main/crime-rush-library/vehicles/models/yaichnitsa). Не заменять реальные оригиналы сгенерированными аналогами.

1. Для A утвердить дизайн и профиль, затем front-00 и rear-00 с единой регистрацией. После этого независимо генерировать front-turn-01 и rear-turn-01, используя утверждённые прямые виды и профиль. Для B использовать все пять канонических оригиналов как фиксированные маски и геометрические референсы. Для C сохранить три прямых/профильных оригинала, генерировать только два turn независимо.
2. Сохранить сырые рендеры и промпты вне runtime ZIP. Если генератор не выдаёт WebP или нужный размер, это промежуточный результат, не готовый ассет.
3. Провести художественное сравнение на одинаковом холсте, в том числе быстрым переключением 00/turn-01 и просмотром обоих зеркал.
4. Для A/C допускается пропорциональная регистрация нового рендера и удаление только подтверждённого мусора alpha вне кузова. Не использовать случайные полосы/пиксели для расчёта масштаба. Не уничтожать полупрозрачный контур, зеркала или арки. Для B запрещены ресайз, crop с перерегистрацией, сдвиг, пороговая обработка и изменение alpha.
5. Экспортировать новые изображения статическим lossless WebP (один VP8L-кадр); оригинальные мастер-файлы сохранять побайтно, включая VP8X/VP8L/PSAI на side-90. Не нормализовать оригинальные контейнеры ради формального совпадения кодирования.
6. Проверить декодированные данные, архив, художественную идентичность и калибровку. Только затем интегрировать и проверять runtime.

## 7. Универсальные промпты (EN, copy-ready)

Поля в квадратных скобках заменить конкретными данными. Общий блок 7.1 и блок остекления 7.1a передавать вместе с блоком сценария и ровно одним блоком вида при каждой независимой генерации. Архив и конвертацию выполняет отдельный этап, а не текстовый промпт сам по себе.

### 7.1 Common identity and rendering

```text
Create one body-only sprite of [MODEL, YEAR, TRIM, COLOR] for CRIME RUSH ENGINE, native vehicle-standard v1. Vehicle identity: [IDENTITY_DETAILS]. Treat supplied target-vehicle references as the exact design and artwork source. Preserve the same body proportions, roofline, windows, doors, panel seams, handles, mirrors, bumpers, optics, paint, chrome, materials and approved damage patterns across all views. Thin natural contours, restrained highlights and detail matching the supplied artwork. Orthographic target, fixed camera height, no pitch or roll, no perspective distortion, no shear or nonuniform scaling. Intended final canvas 600 x 256 RGBA, transparent exterior, registration anchor (300,240), scale and body baseline matched to the approved model calibration; classic reference height 199 px and reference body bottom Y219 are reference values only. Empty wheel arch openings. No wheels or tires, exhaust pipe, smoke, ground shadow, glow, beams, license plate text, scenery, captions, watermarks or extra objects. Render exactly the requested single view, not a contact sheet. Do not add or redesign vehicle features.
```

### 7.1a Common glazing and reflections (mandatory default)

```text
BLUE GLASS REFLECTION STYLE — blue-glass-reflection-v1.
Use a consistent cool, softly shaded, desaturated blue-gray automotive glazing material across all visible windows and all five vehicle views, regardless of body paint color. Use the supplied blue Niva glazing references for glass color and reflection treatment only, never for vehicle geometry, window shapes or body design. Suggested sRGB palette: shadow #536D80, dark blue-gray #7797AE, base #91AFC3, light #AEC5D4, reflection #E6F3FC. Treat these as color guidance, not flat fills or exact per-pixel targets.
On the windshield and rear window, paint one or two restrained groups of diagonal pale icy-blue reflections, rising from lower left to upper right in the authored unmirrored views. Each group consists of a broad softly defined band and a narrower parallel highlight. Adapt the spacing, width and length to the actual window shape and projection. On side windows use subtler, shorter reflections with the same cool blue-gray material. Clip all reflections to the glass interior; preserve window seals, pillars, wipers and existing window geometry. Keep interior details faintly readable where appropriate. Match glass hue, gradient, highlight direction and intensity between straight and minimal-turn views; allow only subtle view-dependent displacement. No pure white opaque glare, blacked-out glass, mirror-like scenery, bloom, glow, or highlights spilling onto the body. Paint reflections into RGB; do not punch holes in glass or change alpha to simulate reflections. For canonical recolors preserve every original alpha value exactly and change glazing RGB only if authorized. For turn-only regeneration match the immutable straight-view glazing, even if it predates this style; do not introduce a mismatched new tint. Preserve all other approved vehicle features.
```

### 7.2 Scenario block (choose one)

```text
A — INDEPENDENT MODEL: Establish approved model-specific geometry and common registration. Match all approved target-vehicle views; do not force a different model's alpha silhouette or calibration. Keep the same vehicle identity across all five renders.

B — CANONICAL RECOLOR: Use the five supplied original canonical bodies as immutable geometry and alpha references. Change only approved RGB paint and permitted surface detail. Preserve every decoded alpha value exactly, including partial alpha. No resize, crop, shift, threshold, re-registration, geometry, panel seam or light-position change. Output must be checked against the canonical decoded alpha; prompting alone cannot guarantee equality.

C — TURN REGENERATION: Use supplied original side-90, front-00 and rear-00 as immutable references. Render only the requested new turn-01. Old turn-01 is a detail reference, never the target angle if it exaggerates side reveal. Keep the other three files byte-for-byte unchanged. This is a separately approved geometry revision, not a canonical recolor.
```

### 7.3 View blocks

**SIDE-90**
```text
Exact orthographic side profile, nose pointing left, target yaw 90 degrees. Preserve length, axle and arch locations, doors, body silhouette and trim. Side front headlamp: narrow convex vertical silver/cool-gray lens, no red; separate amber repeater. Edge-on rear lens: rectangular red with thin chrome surround, no glow. No visible front or rear face from a three-quarter perspective. Output body-side-90.webp after validation.
```

**FRONT-00**
```text
Exact straight front view, target yaw 0 degrees. No deliberate side reveal. Preserve the approved model's actual grille, headlights, hood, windshield, roof, mirrors and bumper. Match the common scale and registration. Output body-front-00.webp after validation.
```

**REAR-00**
```text
Exact straight rear view, target yaw 0 degrees. No deliberate side reveal. Preserve the approved model's actual rear window, trunk or rear panel, taillights, roof, mirrors and bumper. Match the common scale and registration. Output body-rear-00.webp after validation.
```

**FRONT-TURN-01 — OutRun Minimal Turn**
```text
Use approved front-00 as the primary identity, face scale and registration reference; use side-90 for side details. Render an almost perfectly straight front view, target 3 degrees horizontal yaw from front-00. Reveal only a minimal sliver of the side at the right edge of the image. The front face must dominate. Use approved slight-turn examples only for orientation, not vehicle identity. Preserve front-face scale, roofline, headlights, grille, windows, mirrors, paint, contours, damage and bumper design. Do not exaggerate side reveal to show doors or decoration. No three-quarter view, no camera tilt, no planar sprite rotation. Output body-front-turn-01.webp after validation.
```

**REAR-TURN-01 — OutRun Minimal Turn**
```text
Use approved rear-00 as the primary identity, face scale and registration reference; use side-90 for side details. Render an almost perfectly straight rear view, target 3 degrees horizontal yaw from rear-00. Reveal only a minimal sliver of the side at the right edge of the image. The rear face must dominate. Use approved slight-turn examples only for orientation, not vehicle identity. Preserve rear-face scale, roofline, rear window, trunk or rear panel, taillights, mirrors, paint, contours, damage and bumper design. Do not exaggerate side reveal to show doors or decoration. No three-quarter view, no camera tilt, no planar sprite rotation. Output body-rear-turn-01.webp after validation.
```

Для B блок вида не разрешает изменять исходный угол или alpha даже если канон художественно отличается от цели 3°.

## 8. Техническая проверка и ZIP

Generation ZIP содержит ровно пять файлов из раздела 3 в корне, без каталогов, PNG, JSON, превью, дубликатов, зеркальных файлов и скрытых служебных записей. Ограничение 32 MiB взято из T1-процесса; использовать для совместимости, проверить актуальный импортёр. Отдельный review ZIP может содержать пять кузовов и `calibration.json` в соответствии с поддерживаемым Lab workflow; это не generation ZIP.

Проверка каждого файла: декодируется как 600×256 RGBA; WebP статический; новые файлы lossless; bbox по ненулевой alpha с exclusive right/bottom; внешний фон и открытые арки прозрачны, нет посторонних полос, островков или запечённых эффектов. Записать SHA-256 файла и декодированной alpha (row-major). Для B сравнить массивы alpha каждого вида с каноном, включая частичные значения; для C сравнить SHA-256 трёх неизменных файлов. Не заменять сравнение массива визуальной проверкой или bbox. Не объявлять автоматический тест alpha доказательством чистоты фона, правильности геометрии или yaw.

### Минимальная локальная проверка (рекомендуемый вспомогательный скрипт)

Требуется Python и Pillow. Не заменяет валидаторы движка. Запуск: `python verify_bodies.py generation.zip [--canonical canonical.zip | --original original.zip]`. Первый необязательный флаг — B, второй — C. Код сохранять отдельно от generation ZIP.

```python
import argparse, hashlib, io, zipfile
from PIL import Image

NAMES = {
    'body-side-90.webp', 'body-front-00.webp', 'body-front-turn-01.webp',
    'body-rear-00.webp', 'body-rear-turn-01.webp'
}
BASE = {'body-side-90.webp', 'body-front-00.webp', 'body-rear-00.webp'}
def require(ok, message):
    if not ok:
        raise ValueError(message)
def sha(b): return hashlib.sha256(b).hexdigest()
def chunks(b):
    require(len(b) >= 12 and b[:4] == b'RIFF' and b[8:12] == b'WEBP', 'Invalid WebP container')
    require(int.from_bytes(b[4:8], 'little') + 8 == len(b), 'RIFF size mismatch')
    pos, tags = 12, []
    while pos < len(b):
        require(pos + 8 <= len(b), 'Truncated chunk header')
        tag = b[pos:pos+4]
        size = int.from_bytes(b[pos+4:pos+8], 'little')
        pos += 8 + size + (size % 2)
        require(pos <= len(b), 'Truncated chunk')
        tags.append(tag)
    return tags
def load(path):
    import os
    require(os.path.getsize(path) <= 32*1024*1024, 'ZIP exceeds T1 limit')
    out = {}
    with zipfile.ZipFile(path) as z:
        infos = z.infolist()
        require(len(infos) == 5 and {i.filename for i in infos} == NAMES, 'Wrong ZIP entries')
        for i in infos:
            require(i.file_size <= 32*1024*1024, 'Unexpectedly large entry')
            b = z.read(i)
            tags = chunks(b)
            require(tags.count(b'VP8L') == 1 and not any(t in tags for t in (b'VP8 ', b'ANIM', b'ANMF')), 'Not static lossless WebP')
            with Image.open(io.BytesIO(b)) as im:
                require(im.format == 'WEBP' and im.size == (600,256) and im.mode == 'RGBA' and getattr(im,'n_frames',1)==1, 'Invalid decoded image')
                a = im.getchannel('A'); bbox = a.getbbox()
                require(bbox is not None and a.getextrema()[0] == 0, 'Empty body or no transparent pixels')
                out[i.filename] = (b, a.tobytes(), bbox)
    return out
p = argparse.ArgumentParser(); p.add_argument('zip')
g = p.add_mutually_exclusive_group(); g.add_argument('--canonical'); g.add_argument('--original')
args = p.parse_args(); current = load(args.zip)
if args.canonical:
    ref = load(args.canonical)
    for n in NAMES: require(current[n][1] == ref[n][1], f'{n}: alpha mismatch')
if args.original:
    ref = load(args.original)
    for n in BASE: require(current[n][0] == ref[n][0], f'{n}: original bytes changed')
for n,(b,a,bbox) in sorted(current.items()):
    print(n, 'bbox=',bbox, 'fileSHA256=',sha(b), 'alphaSHA256=',sha(a))
print('Structural checks passed; visual and runtime acceptance still required.')
```

Скрипт проверяет базовый структурный контракт для lossless наборов; если исторический оригинал не проходит этот тест, не перекодировать его автоматически: проверить утверждённый контейнер и актуальный валидатор. Действующая вспомогательная утилита репозитория: [`tools/verify_bodies.py`](../../tools/verify_bodies.py).

## 9. Runtime и интеграция

ENGINE отвечает за runtime; LIBRARY — ресурсы и стандарты; LAB и миссии используют их. Native consumers: `CrimeRushVehicleRenderer`, `CrimeRushVehicleWorkspace`, `CrimeRushVehicleZip`. Canonical ID = имя папки модели = ключ physics profile. Постоянные ресурсы:

```text
crime-rush-library/vehicles/models/<id>/
  vehicle.json
  artwork.json
  sprites/
    body-side-90.webp
    body-front-00.webp
    body-front-turn-01.webp
    body-rear-00.webp
    body-rear-turn-01.webp
```

`vehicle.json`, `artwork.json` и необходимые записи каталога/manifest/physics profile создаются или обновляются по существующей схеме, не включаются в generation ZIP. Native export envelope: `schemaVersion`, `standard`, `standardVersion`, `type`, `id`, `sourceId`, `config`. Не вводить активный `typeVersion`. Capability flags имеют приоритет; police — traffic-only для выбора миссий. Не менять исторические alias и precomposed ресурсы ради генерации.

### Калибровка (не параметры рисования кузова)

Числовые значения брать из актуального JSON, индивидуальные настройки — из паспорта. Контрольные ориентиры v1: wheel projection 0.14397689768976898 px/mm, reference radius 47.5 px, diameter 660 mm, neutral width 175 mm; straight tire rounding max 2 px, widthRatio 0.16, radiusRatio 0.055. Reference wheelbase 331 px / 52 world, track 200 px, halfTrackLane 0.1. Suspension groundY 240, referenceBodyBottomY 219, diameter range 480–700 mm, maxLowering 360 mm, bodyOffsetPx -20..10; roll max 0.35°, pivotX 300. Остальные bench, preview, lateral и lighting параметры не дублируются: читать машинный стандарт.

Для каждого вида проверить центры видимых колёс, оба моста, контакт с землёй, открытые арки, независимую подвеску, световые маски, поворотники, габариты и световые лучи, номерные и beacon-настройки по модели. Не копировать чужие offsets. В описанном T1 compositor порядок: body-anchored inner arch → wheels → body → lighting. Подложка арки генерируется из оригинальной alpha и нейтральной калибровки, следует displacement/roll, кешируется по виду и обновляется при смене паспорта. Не рисовать её в кузове или отдельно в сценах. В T1 rear-turn-01 обеих моделей требует видимое колесо переднего моста; у Yaichnitsa координаты provisional, нужна raster review. Для других моделей видимость определять индивидуально, не переносить это требование механически.

Passport: maxSpeedKmh 80–155 (default 140); personalPlate null или 6 символов A–Z/0–9 только для персонального авто; engineTone classic/bass/deep-bass (default classic). NPC plates генерируются. Звук, физика и эффекты остаются runtime. Проверять все пять видов и оба зеркала, raised/lowered, движение колёс, Scene Lab, Vehicle Lab, garage и mission в применимых текущих инструментах.

Публикация — через reviewed repository changes, каталог/manifest, physics profile и полные проверки. Локальная регистрация/экспорт не публикует GitHub; не предполагать автоматический LIBRARY installer. Сохранить действующие модели и общие ресурсы; вывод Legacy из эксплуатации выполняется отдельной проверяемой миграцией, а не генерацией кузовов. Упомянутый T1 `tools/verify-t1-r13.py` использовать только после проверки наличия и применимости; обязательны актуальные catalog/unit/browser-release CI и ручная проверка. Исторический PASS не распространяется на новые коммиты.

## 10. Приёмка (отдельные статусы)

### Художественная
- [ ] Все пять видов — одна согласованная модель, пропорции, цвет и детали.
- [ ] Side носом влево; 00 строго прямо; оба turn почти прямо, боковина справа, нет 3/4.
- [ ] Нет скачков масштаба, высоты и регистрации при переключении.
- [ ] Нет новых деталей, отсутствовавших в утверждённом дизайне.
- [ ] Остекление соответствует разделу 5.1: согласованный голубой тон, мягкий градиент, диагональные блики внутри стекла, без скачков 00/turn-01; исключения документированы.
- [ ] Владелец утвердил весь набор / изменённые виды.

### Техническая
- [ ] Ровно пять корректных WebP, 600×256 RGBA; новые файлы lossless.
- [ ] Прозрачный фон, чистые края и арки; нет запечённых эффектов.
- [ ] Остекление не содержит новых прозрачных отверстий; для B alpha сохранена точно.
- [ ] B: точное равенство alpha всех пяти видов; C: три файла побайтно неизменны.
- [ ] Мастер сохранён без перекодирования, bbox и anchor сверены с калибровкой.
- [ ] ZIP содержит ровно пять root-файлов, без лишних записей.
- [ ] Метаданные целостности, vehicle/artwork паспорта и каталог согласованы для публикации.

### Runtime и релиз
- [ ] Калибровка колёс, арок, света, подвески и физики проверена.
- [ ] Все виды, зеркала, движение и применимые сцены проверены.
- [ ] Актуальные CI и ручные проверки пройдены.
- [ ] Владелец разрешил публикацию; дополнительные release gates (физические устройства, playthrough, MAIN/Pages) выполнены по действующим правилам проекта.

Не считать визуальное утверждение физическим измерением yaw, техническую проверку — runtime acceptance, а импорт в Lab — production release.

## 11. Паспорт генерации (рекомендуемый внешний отчёт)

Хранить отдельно от generation ZIP: model ID, тип, сценарий, версия машинного контракта и его Git blob, исходные референсы и SHA-256, промпты, targetYawDeg каждого вида, размеры сырого и финального изображения, bbox, file/alpha SHA-256, сведения о регистрации и калибровке, `visualApproval`, `technicalApproval`, `runtimeApproval`, дата, замечания. Дополнительно фиксировать `glassStyle: blue-glass-reflection-v1`, референсы остекления, согласованные отклонения и результат визуальной проверки. Это информационный отчёт, не новая обязательная схема движка.

Исторический художественный пример из OutRun v1.0: потёртый синий ВАЗ-2106 с коричневой задней дверью, пара turn визуально утверждена владельцем 14.12.2026 (по предоставленному документу). Сырые PNG 1920×819 RGBA содержали отдельные низкоальфовые/изолированные пиксели; необходимы очистка, регистрация и экспорт. Физический yaw не измерялся, runtime-тест не проводился. Этот пример — художественный ориентир, не готовый нормативный runtime-ассет.

## 12. Статус документа

Объединённая редакция подготовлена по трём исходным документам и машинному контракту. Предложенные уточнения: разделение A/B/C, порядок приоритета, независимые этапы приёмки, отдельные промпты всех пяти видов и вспомогательная проверка ZIP. Скрипт является вспомогательной утилитой; актуальные проверки импортёра, рендерера и отдельная runtime-приёмка обязательны. Редакция 1.1 утверждена владельцем для применения в репозитории. Утверждение документа не подтверждает готовность какого-либо автомобиля к релизу.


**История редакций:** 1.1 — добавлены единый стиль голубого остекления (5.1), обязательный общий промпт (7.1a), проверки приёмки и поля внешнего отчёта; машинный контракт остаётся v1.
