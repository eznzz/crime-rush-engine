# T5 v1 — Космич

Канонический ID: `t5-kosmich`. Пять оригинальных кузовов: `vehicles/t5/t5-kosmich/sprites/`. Машинный профиль: [t5.json](../vehicles/standards/t5.json). Манифест: [artwork.json](../vehicles/t5/t5-kosmich/artwork.json).

Статус: подготовка ресурсов, runtime отключён. Хеши Git blob соответствуют загруженным файлам; декодированные RGBA/alpha и границы требуют повторной проверки. Паспорт и индивидуальная калибровка ещё не готовы. T1 и frozen STANCE RUSH не изменяются.

## Промпт генерации

```text
CRIME RUSH ENGINE 2.0 — T5 v1 / Космич (t5-kosmich)
Subject: [unique model ID, model name, year, paint, trim and variant mode].
Family: Космич — four-door classic sedan.
Use the five t5-kosmich WebP files as geometry and orientation reference after their visual approval.
Geometry: Three-box four-door sedan with original hood and trunk, narrow pillars, curved roof, distinct front grille, rear corner fins and original wheel openings. Keep continuous lower panels and approved bumper geometry.
Optics: Two round silver/cool-gray main headlights, one per side, in a black rectangular grille surround with horizontal chrome bars and fine vertical grille slats. Separate small amber lamps beneath outer headlights. Rear: narrow upright tapered red lenses above outboard ends of horizontal rectangular red lamp assemblies, with clear inboard reverse-lens sections. Preserve lens geometry and placement across views; no baked emission. A single auxiliary round lamp is optional only with explicit approval.
Canonical identity: Orange paint, chrome bumpers without vertical guards, two round main headlights, horizontal chrome grille bars, small amber front lamps, rear upright tapered red lenses and horizontal red/clear clusters, brown interior, small hanging ornament, blank plate area.
Permitted variant details: Paint, livery, interior trim and approved accessories; geometry or alpha changes require independent approval.
For a recolor or surface-only variant, keep the exact decoded alpha (including partial alpha) of all five references, without any resize, shift, crop or threshold. For a new independent model within this family, use its own approved consistent silhouette; obtain approval and individual wheel, suspension, lighting and physics calibration before integration. Do not copy reference hashes or wheel offsets into a new model.
Output five separate static lossless WebP (VP8L) RGBA images, 600 x 256 each. Anchor (300,240), road Y=240, nominal reference render height 199 px, nominal main body bottom Y=219. Preserve uniform scale and proportions; no shear or anisotropic scaling. The nominal height is not a mandatory resize of the approved reference; accessories may change full alpha bounds.
body-side-90.webp — exact side profile, nose left.
body-front-00.webp — straight front.
body-front-turn-01.webp — subtle front yaw target 3 degrees, reference orientation.
body-rear-00.webp — straight rear.
body-rear-turn-01.webp — subtle rear yaw target 3 degrees, reference orientation.
Use restrained game sprite detail, thin natural contours, neutral lighting, open transparent wheel arches. No wheels, tires, hubcaps, exhaust, license plate text, baked shadows, smoke, emission, glow, external background, captions, watermarks or mirrored duplicates. Runtime supplies wheels, plates, lighting and effects.
Pack exactly the five named files at ZIP root, maximum 32 MiB. No folders, previews or JSON. Validate decoded size, alpha, encoding, names, consistency and integrity; visual approval and runtime testing are separate. Target yaw is not certified by image generation.
```
