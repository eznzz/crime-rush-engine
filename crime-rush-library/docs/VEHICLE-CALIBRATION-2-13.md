# 2.13 — intermediate vehicle calibration

Current status: historical calibration record below. The active 2.16 catalog has 12 personal and nine traffic models in canonical storage; test capabilities do not certify production. See [CURRENT](../../current.md). Roadside and release acceptance remain separate.
Five owner-provided JSON configs imported; all manualArchMask arrays cleared on those and Surfer, Pobeditel, Sputnik, Vasilek, Kosmich. No source artwork changes. TRFC available in Vehicle Lab editor solely for calibration, gameplay capabilities unchanged. Cache revalidation and invalid local record fallback added without deleting local records. Root cause of reported device-specific loading errors not proven; verify with browser CI and owner device. Roadside PR #287 remains separate.

CI #726 found the new Shestroyka rear rectangles do not yield the previously required red pixels. Owner-supplied optics are retained exactly; Shestroyka/Solyanka are provisional, with per-view pixel counts logged and emission consistency tested. Visual optical calibration remains open, not accepted. Remove superseded Solyanka donor-equality and Shestroyka empty-brakes assertions only.
