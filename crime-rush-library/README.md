# CRIME RUSH LIBRARY

## Active contract — 13.12.2026

13.12.2026 — ENGINE 2.0 RC, not Stable. Stacked [PR #309](https://github.com/eznzz/crime-rush-engine/pull/309), base #308 open/unmerged; documentation PR #307 also open. MAIN observed `2505993d022cf2aaf4894ccc857f44511bf7884f`. Runtime checkpoint `4c3b319479bdba03dd0388d7472d2987b791da6b`: [Unit](https://github.com/eznzz/crime-rush-engine/actions/runs/49070065844), [Catalog](https://github.com/eznzz/crime-rush-engine/actions/runs/49070065788), [Browser & Release](https://github.com/eznzz/crime-rush-engine/actions/runs/49070065789) PASS; targeted road iteration skipped. Documentation commit requires its own CI.

LIBRARY owns Roadside geometry, projection and art contracts and HD v3 asset pack; ENGINE owns runtime generation and interaction. Historical asset packs remain available for compatibility, not the native default. [Roadside standard](docs/ROADSIDE-SERVICE-SYSTEM-2.md).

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
