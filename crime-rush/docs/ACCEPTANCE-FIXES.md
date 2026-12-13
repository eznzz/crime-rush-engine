# Acceptance fixes alpha.5

## Active Roadside contract — 13.12.2026

Historical fixes below predate native Roadside. Active Drive no longer generates fuel canisters or repair kits; medkits unchanged. See [final acceptance](FINAL-ACCEPTANCE.md).

---

## Earlier standard and historical record

The active Roadside contract supersedes inconsistent historical implementation statements below.

# Acceptance fixes alpha.5
Garage: SecurityError from pixel readback is cosmetic; retain scene and use approximate canvas filter/tint fallback. Exact color matrix still used when readback is permitted.
Drive: skip invisible paint-wear texture loops, cache road sprite tint and shadow bounds, avoid per-frame canvas layout read (ResizeObserver and resize events remain), avoid unchanged HUD DOM writes. No gameplay rebalance. Performance benefit must be measured in browser; no FPS claim.
HUD: mobile tell-tales are a separate 2x2 panel within condition block; wide fan dial has four radial modes and dot fixed to mode 3 (cosmetic).

Mobile framing: isolated road viewport, bottom-aligned canvas at 125% of visible height (20% of source sky cropped at normal mobile aspect ratios). Keep the reference road width minimum and use contain when narrow; UI and dashboard are outside the clipping wrapper. Portrait viewport uses 5:2. Desktop unchanged. No physics or projection constants changed. Browser visual confirmation pending.
