# CRIME RUSH ENGINE

Development platform: [Engine](crime-rush/), [Library](crime-rush-library/), [Mission Lab](crime-rush/mission-lab/), [STANCE RUSH](stance-rush/).

## Development principles — simplicity first

CRIME RUSH ENGINE supports a simple pixel-art game using JavaScript and Canvas 2D. It is not intended to become a general-purpose engine or a physical simulator. These rules were approved by the owner on 2026-11-29 and govern V1 development.

- Prefer the smallest working solution that meets a concrete gameplay need; reuse existing code, assets and data before adding abstractions.
- Keep Vehicle, World, Traffic and Lighting stylized and lightweight. Animation V1 only needs a simple authorable clip format and playback capability, not new animation content or an editor.
- No universal engine rewrite, speculative framework, advanced physics/AI, world streaming, networking or physically realistic lighting as V1 requirements.
- Add complexity only for a demonstrated gameplay requirement or reproducible defect, with a clear benefit and owner approval for scope expansion.
- Preserve pixel-art quality, original assets, Legacy compatibility and existing working mechanics. Measure performance, keep tests meaningful, update documentation/roadmap when scope or behavior changes.

The [current minimal ROADMAP](ROADMAP.md) supersedes earlier expanded plans. See also the [engine README](crime-rush/engine/README.md) and [architecture scope](crime-rush/docs/ARCHITECTURE-TARGET.md). Stable releases and merges into main require verified tests and owner approval.

Serve the repository root with `python3 -m http.server 8000`. The engine depends on the sibling library, not on a game. Games consume the drive API and shared resources. Versions are tracked independently. Historical code and original paths remain in `backup/alpha28-before-reconstruction`. Browser acceptance is pending.
