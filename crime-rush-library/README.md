# CRIME RUSH LIBRARY

## Active contract — 13.12.2026

ENGINE 2.0 RC (not Stable). Draft [PR #319](https://github.com/eznzz/crime-rush-engine/pull/319), base MAIN `310c4106f363d7503d5140594b2f611fe3b2f417`. Verified implementation `4a8ec826`: [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49126789112), [Catalog/Audit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49126789114), [Browser/Release PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49126789125), including extracted ENGINE smoke. New commits require fresh CI. VERSION unchanged: ENGINE alpha.32, LIBRARY alpha.29. No Stable tag or publication; owner acceptance, real mobile, full 360-second manual missions and exact MAIN/Pages checks remain.

All 21 native models (12 personal, 9 traffic) resolve through `crime-rush-library/vehicles/models/<stable-name>/`; 32 active Roadside WebP textures resolve through `crime-rush-library/roadside/assets/`. Migration map is applied; 179 transition files removed (8,258,084 bytes). Historical IDs remain compatible; old raw asset URLs are not guaranteed. Original visual bytes and both frozen trees passed baseline verification. Legacy modules, HD v1/v2, source archives, and pickup art remain until their consumers are proven replaceable.

See [Vehicle library](vehicles/README.md) and [Roadside standard](docs/ROADSIDE-SERVICE-SYSTEM-2.md). Native textures use `roadside/assets/` and `roadside/manifest.json`; HD v1/v2 remain compatibility packs. Source art is retained.

---

## Historical record — superseded where inconsistent

The material below is retained for traceability. It is not an active Roadside instruction, current release status or authority to restore old pickup mechanics.

# CRIME RUSH LIBRARY

Shared assets for CRIME RUSH and independent games. Runtime catalog: `assets/sprites/catalog.js`, registry: `assets/sprites/registry.js`, optional roster: `assets/sprites/extended-roster.js`. `manifest.js` lists original graphic resources. Open `index.html` for preview. The engine keeps the asset loader, not binary sprite copies.

New raster game sprites use lossless WebP. Do not store redundant PNG copies; retain unique source art and PNG platform icons. Existing deleted PNG counterparts remain recoverable from Git history.

## ENGINE 2.0 / LIBRARY current contract (2026-11-29)

LIBRARY remains the canonical data source, independent of a game. Legacy roster and sprites remain available; Vehicle Lab Standard / T1 has two enabled native models (`t1-master-white`, `t1-yaichnitsa`) with individual geometry, wheels, suspension and lighting passports. See [Vehicle Standard](docs/VEHICLE-STANDARD.md), [T1 standard](docs/VEHICLE-T1-STANDARD.md) and [vehicles](vehicles/README.md). Human-readable resource standards live in `docs/`; only machine-readable vehicle profiles live in `vehicles/standards/`. Runtime composition, animation playback, projections and performance caches belong to ENGINE, not duplicate binary resources in LIBRARY. Preserve IDs, original published WebP bytes, dimensions, geometry and per-model calibration; do not overwrite Legacy resources. T2/T3 reserved, not current release tasks.

Current VERSION alpha.29 unchanged. ENGINE 2.0 is in RC optimization/acceptance. Future LIBRARY work is limited to integrity/regression, standalone archive verification, documentation and approved release; new vehicle types or game content require a separate future request. STANCE RUSH is FINAL on Legacy, and its resource behavior must remain compatible. No game changes or new game package publication. See [current ROADMAP](../ROADMAP.md).

Resource previews and derived projects must follow the [Mobile Platform Standard](../crime-rush/docs/MOBILE-PLATFORM-STANDARD.md). The local `support/mobile-platform.css` provides the shared opt-in responsive layout without changing source artwork.

Landscape First v1.1: navigation/catalog menus may use portrait; all active resource editors, scene previews and mission stages require landscape on mobile.
