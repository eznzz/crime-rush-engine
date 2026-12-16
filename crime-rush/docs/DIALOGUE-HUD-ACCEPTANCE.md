# Dialogue HUD refactor — acceptance tests

Implementation pending. Do not merge until all checks pass.

- [ ] Both dialogue portraits move outward by 4% of panel width; no clipping or overlap.
- [ ] Active, disabled, selected and empty shop tiles share identical geometry.
- [ ] Large shop: 3 columns × 3 rows; small shop: 3 columns × 2 rows.
- [ ] Item icons render at three times the previous 16px baseline (48px).
- [ ] Player inventory displays four slots; vehicle inventory three; existing items are not silently lost.
- [ ] Shop and inventory share HUD frame materials, typography, shadows and coherent layout.
- [ ] Context menu side triangles have shadows consistent with text.
- [ ] Incoming call and SMS align with dialogue window; phone icon protrudes above speech panel.
- [ ] Verify buy, sell, cancel, insufficient funds, inventory counts, call accept/decline and SMS dismissal.
- [ ] Verify desktop and mobile landscape/portrait layouts, keyboard and touch interaction.
- [ ] Run existing dialogue model, fixtures, roadside browser and responsive HUD tests; record results in PR.
