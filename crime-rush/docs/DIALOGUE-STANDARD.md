# Dialogue & Context Interaction Standard V1


## D.1b / Economy & Inventory V1 — 15.12.2026

Owner approved minimal functional services and requested inventory purchases plus future dialogue barter/resale. Candidate opt-in `dialogue=1`: wallet 5000 ₽; fuel 30 ₽/%; repair 50 ₽/% (existing 0.5 condition step = 10% = 500 ₽); medkit 500, water 100, food 200. Prices provisional. Shop purchases add real item counts; current dialogue displays wallet, inventory and quote. Pure economy API `buy`, `exchange({give,receive,money})`, `sell` supports atomic item exchange, removal/addition and resale; no negative stock/balance, max 99 per ID. Dialogue UI for barter/resale and final pricing remain future work. No consumption, persistence, income or new gameplay survival effects. Existing run reset clears test wallet/inventory; no reset on dialogue close. Ordinary menu unchanged until acceptance. Full CI and live browser tests required; no VERSION change.

---

Status: D.1 foundation candidate, 15.12.2026. Owner requested implementation after approval of ENGINE 2.0.0 / LIBRARY 1.0.0. Existing release versions and accepted runtime remain unchanged; public Stable publication is a separate outstanding gate.

## Responsibility boundaries

ENGINE engine/dialogue owns validated session state, transitions, input lifecycle and DOM/CSS view. Project project/dialogues owns Russian lines, choices and outcomes. LIBRARY owns character sprites, fonts and portrait crop metadata. Existing Roadside service model owns availability and stop geometry; roadside-live owns actual fuel and repair operations. Dialogue must never implement a second fuel, damage or economy model. No eval, script strings, arbitrary actions or HTML from scenario text.

## UI contract

Reference: dark textured pixel-art panels, NPC portrait on right, selected player portrait on left; existing man-front sprite cropped from top, original WebP preserved. Crop metadata normalized, initial 55% height provisional until visual review. Resolve selected character via existing identity/catalog; no hardcoded player. DOM overlay above Canvas, HUD visible. Current and previous message, stepped panel entrance 120–200 ms, text reveal 20–35 ms per character, tap to reveal, automatic player reply transition, previous line shifts upward. Reduced-motion option, keyboard and touch controls, 44px minimum touch target, responsive safe area and orientation guard. No per-frame DOM rebuild.

## Model V1

Schema version 1: id, mode passive/interactive/modal, start, nodes. Nodes have speaker (character ID or $player), text, and exactly one of next, choices, transaction, end. Choice requires optional capability; IDs and targets validated. Modal transaction uses explicit success/cancel/unavailable targets. Session snapshot carries revision; stale buttons cannot commit twice. Action adapters are synchronous and trusted; validate current context and actual amount immediately before execution. No currency, liters, prices, purchase mechanics or changes to existing repair increments. Session history bounded, cleanup on close/reset/blur/orientation or context loss. Current foundation exposes result amount and unit; future view formats localized templates without innerHTML. Adapter returns actual applied amount in display units; input quote and execution must use the same normalized step and unit.

## Fuelman first scenario

At the existing stationary service prompt: greeting, refuel / service / shop / leave. Player reply precedes amount selection. Confirm invokes existing fuel/repair operation, cancel changes nothing, unavailable returns to menu. Menu retains context; full tank and unavailable services require clear feedback. Shop stays informational placeholder until economy is approved. Goodbye closes and releases input. Service availability remains authoritative; no new access zones. Modal preserves current mission clock and traffic/weather policy; existing input guard remains active. No new pause semantics.

## Delivery

D.1a: pure graph model, Fuelman scenario and unit CI (this PR). D.1b: portrait resolver, DOM/CSS view, text animation, adapter and active native Drive / Roadside Lab integration; verify actual character selection and unit conversion. D.2: Scene Lab preview, all five complex configurations, actual browser transactions and keyboard/mobile safety, visual acceptance. Future passive telephone and interactive driving dialogues share model; no new gameplay content in foundation. Existing mission dialogue stage remains unchanged until explicit integration. No new VERSION bump or publication.
