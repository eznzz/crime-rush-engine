# CRIME RUSH ENGINE

Development platform: [Engine](crime-rush/), [Library](crime-rush-library/), [Mission Lab](crime-rush/mission-lab/), [STANCE RUSH](stance-rush/).

## Frozen game boundary — STANCE RUSH FINAL (Legacy)

Owner decision 2026-11-29: STANCE RUSH is final on Legacy. No ENGINE 2.0 integration, game updates, balance, art, resource or gameplay changes are planned. Do not modify `stance-rush/` or its Legacy behavior/dependencies for ENGINE 2.0 work. ENGINE 2.0, LIBRARY and its reference T1 mission/tools are a separate development target for future games. Existing game regression tests remain read-only acceptance checks. The frozen `stance-rush/` subtree at main `f09ca2f` is `87a835361773bf00b16f2f23b288fff9c2f14c0c`; the working branch matches it. This subtree check is not proof of full shared-dependency equivalence; preserve Legacy behavior and verify regressions before any release.

## Development principles — simplicity first

CRIME RUSH ENGINE supports a simple pixel-art game using JavaScript and Canvas 2D. It is not intended to become a general-purpose engine or a physical simulator. These rules were approved by the owner on 2026-11-29 and govern V1 development.

- Prefer the smallest working solution that meets a concrete gameplay need; reuse existing code, assets and data before adding abstractions.
- Keep Vehicle, World, Traffic and Lighting stylized and lightweight. Animation V1 only needs a simple authorable clip format and playback capability, not new animation content or an editor.
- No universal engine rewrite, speculative framework, advanced physics/AI, world streaming, networking or physically realistic lighting as V1 requirements.
- Add complexity only for a demonstrated gameplay requirement or reproducible defect, with a clear benefit and owner approval for scope expansion.
- Preserve pixel-art quality, original assets, Legacy compatibility and existing working mechanics. Measure performance, keep tests meaningful, update documentation/roadmap when scope or behavior changes.

The [current minimal ROADMAP](ROADMAP.md) supersedes earlier expanded plans. See also the [engine README](crime-rush/engine/README.md) and [architecture scope](crime-rush/docs/ARCHITECTURE-TARGET.md). Stable releases and merges into main require verified tests and owner approval.

Serve the repository root with `python3 -m http.server 8000`. The engine depends on the sibling library, not on a game. Games consume the drive API and shared resources. Versions are tracked independently. Historical code and original paths remain in `backup/alpha28-before-reconstruction`. Browser acceptance is pending.
