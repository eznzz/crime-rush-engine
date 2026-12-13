# Mission API

## Active contract — 13.12.2026

Native route boundaries commit incrementally; Roadside site discovery respects committed regions and invalidates prepared access on route revision. Initial empty site query is valid. Native Drive uses Roadside HD v3 by default; generation is owned by ENGINE `engine/roadside/sites.js`, shared geometry by LIBRARY `roadside/service-model.js`, cached layout and render integration by `engine/world/environment.js`, service UI and transactions by `engine/gameplay/roadside-live.js`. Native mission and Roadside LAB share release layout/calibration, physics collision and service context. Road canisters and repair kits are no longer loaded, generated or collected by active Drive; medkits remain. Inert historical files and non-native compatibility previews remain pending complete reference audit. Frozen STANCE RUSH unchanged.

---

## Historical record — superseded where inconsistent

The material below is retained for traceability. It is not an active Roadside instruction, current release status or authority to restore old pickup mechanics.

# Mission API

A project declares modules and a graph of stages. Screen, dialogue, animation, cinematic, event, interior and drive stages are supported. Dialogue accepts lines with speaker/text. Cinematic accepts src and next. Event dispatches crime-rush:mission-event on the mission host. Drive accepts objective and allowlisted settings, with success/failure routes. Game projects provide their own manifest. Events do not automatically grant rewards. The lab runs reference sequences only.
