# CRIME RUSH ENGINE 2.0.0 / LIBRARY 1.0.0

Status: owner-approved Stable candidate; publication pending exact versioned MAIN CI and GitHub Pages verification.

## Release highlights

- Native-only vehicle catalog: 21 models (12 personal, 9 traffic), 21 physics profiles, 105 body views.
- Unified vehicle rendering, wheel rotation W.1–W.9, shared suspension and lighting, roadside atmospheric fog.
- Garage and Promenade remain editable; native six-minute mission, five roadside complexes, existing controls and atmosphere preserved.
- L.0–L.6 retirement: 60 historical WebP files (29,732,110 bytes) moved byte-identically outside distributable roots. 32 original source ZIPs retained.
- Independent ENGINE and LIBRARY versioning; ENGINE archive includes sibling LIBRARY; standalone LIBRARY and SOURCES are separate.

## Acceptance and limitations

Owner confirmed RA.1–RA.5 (visual wheels and fog, full-scene performance, physical mobile devices, uninterrupted 360-second mission) on 15 December 2026. No numerical full-scene FPS or device models were supplied; no certified 60 FPS claim. Historical raw asset URLs are not guaranteed; supported import aliases retained. LAB remains an internal development utility. No STANCE RUSH distribution.

Runtime MAIN 2165709d97051c8189482fbad5d85ceb693e6b6e passed unit/catalog/browser-release and archive CRC/SHA256 and isolated smoke. Documentation MAIN 470547c36f5f07e37ee070016a6ddb19c91cbc00 passed all three workflows. New versioned SHA must pass separately. Pages has not been independently verified.

## Publication checklist

1. Full CI on version candidate, merge to MAIN, full post-merge CI.
2. Verify Pages against the exact approved runtime and versioned resources.
3. Create independent tags engine-v2.0.0 and library-v1.0.0 on the same verified MAIN SHA (proposed tag names).
4. Publish ENGINE and LIBRARY GitHub Releases with exact MAIN CI artifacts: crime-rush-engine-2.0.0.zip, crime-rush-library-1.0.0.zip, crime-rush-sources-1.0.0.zip. Record SHA256 and CI links. Do not publish earlier alpha archives as Stable.
5. Record publication URLs and tag SHA in CURRENT/ROADMAP.

## Local startup

Extract ENGINE ZIP and serve its root: python3 -m http.server 8000. Open http://localhost:8000/crime-rush/. Standalone LIBRARY ZIP: open its root over HTTP. Keep ENGINE and LIBRARY sibling layout.
