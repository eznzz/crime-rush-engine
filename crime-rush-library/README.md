# CRIME RUSH LIBRARY

## Stable release candidate — 15.12.2026

Owner approved ENGINE 2.0.0 and LIBRARY 1.0.0 and requested publication. RA.1–RA.5 accepted by owner; exact runtime MAIN 2165709 and documentation MAIN 470547c passed full CI. [Unit](https://github.com/eznzz/crime-rush-engine/actions/runs/49522476334) · [Catalog](https://github.com/eznzz/crime-rush-engine/actions/runs/49522476185) · [Browser/Release](https://github.com/eznzz/crime-rush-engine/actions/runs/49522476326). This version-only and documentation candidate requires fresh full CI, merge, exact MAIN verification and confirmed Pages before publication. No tag or published Stable release is claimed. See [release notes](https://github.com/eznzz/crime-rush-engine/blob/stable-engine-2-library-1/RELEASE-NOTES.md). No new gameplay, physics, calibration or asset changes.

---

## Active contract — 14.12.2026

Automated checkpoint `3aea40f859b33e3b6b807cf84b3187b4c11e1fcb`: [Unit PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49168488481), [Catalog PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49168488484), [Browser & Release PASS](https://github.com/eznzz/crime-rush-engine/actions/runs/49168488476). Both standalone STANCE RUSH projects retired (640 files); their last complete tree is retained in Git at `71eb4e6a38f7ddbe864e843647c8b986d01a8e71`. Only ENGINE, LIBRARY, Sandbox and Test Mission are supported; LAB tools remain development utilities. 21 canonical models (12 vehicles / 9 traffic), `vehicle-standard` v1, no active typeVersion, historical import aliases retained. Manual visual review, physical devices, full 360-second owner playthrough, exact MAIN/Pages checks and release approval remain open. No VERSION change, merge or Stable publication. New commits require fresh CI.

All 21 native models (12 personal, 9 traffic) resolve through `crime-rush-library/vehicles/models/<stable-name>/`; 32 active Roadside WebP textures resolve through `crime-rush-library/roadside/assets/`. Migration map is applied; 179 transition files removed (8,258,084 bytes). Historical IDs remain compatible; old raw asset URLs are not guaranteed. Original visual bytes passed baseline verification. Both retired game trees are absent. Legacy modules, HD v1/v2, source archives, and pickup art remain until their consumers are proven replaceable.

See [Vehicle library](vehicles/README.md) and [Roadside standard](docs/ROADSIDE-SERVICE-SYSTEM-2.md). Native textures use `roadside/assets/` and `roadside/manifest.json`; HD v1/v2 remain compatibility packs. Source art is retained.

---

## Historical record — superseded where inconsistent

The material below is retained for traceability. It is not an active Roadside instruction, current release status or authority to restore old pickup mechanics.

# CRIME RUSH LIBRARY

Shared assets for CRIME RUSH and independent games. Runtime catalog: `assets/sprites/catalog.js`, registry: `assets/sprites/registry.js`, optional roster: `assets/sprites/extended-roster.js`. `manifest.js` lists original graphic resources. Open `index.html` for preview. The engine keeps the asset loader, not binary sprite copies.

New raster game sprites use lossless WebP. Do not store redundant PNG copies; retain unique source art and PNG platform icons. Existing deleted PNG counterparts remain recoverable from Git history.

## ENGINE 2.0 / LIBRARY current contract (2026-11-29)

LIBRARY remains the canonical data source, independent of a game. Legacy roster and sprites remain available; Vehicle Standard v1 has canonical native models (`classic`, `yaichnitsa` and others) with individual geometry, wheels, suspension and lighting passports. See [Vehicle Generation Standard](docs/VEHICLE-GENERATION-STANDARD.md) and [vehicles](vehicles/README.md). Human-readable resource standards live in `docs/`; only machine-readable vehicle profiles live in `vehicles/standards/`. Runtime composition, animation playback, projections and performance caches belong to ENGINE, not duplicate binary resources in LIBRARY. Preserve IDs, original published WebP bytes, dimensions, geometry and per-model calibration; do not overwrite Legacy resources.

Current VERSION alpha.29 unchanged. ENGINE 2.0 is in RC optimization/acceptance. Future LIBRARY work is limited to integrity/regression, standalone archive verification, documentation and approved release; new vehicle types or game content require a separate future request. STANCE RUSH is FINAL on Legacy, and its resource behavior must remain compatible. No game changes or new game package publication. See [current ROADMAP](../ROADMAP.md).

Resource previews and derived projects must follow the [Mobile Platform Standard](../crime-rush/docs/MOBILE-PLATFORM-STANDARD.md). The local `support/mobile-platform.css` provides the shared opt-in responsive layout without changing source artwork.

Landscape First v1.1: navigation/catalog menus may use portrait; all active resource editors, scene previews and mission stages require landscape on mobile.
