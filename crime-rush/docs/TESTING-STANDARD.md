# Project Test Standard

Tests must describe the current intended behavior and verify it against the implementation's authoritative inputs and observable results.

Before changing an expected value, test method, fixture, selector, or assertion:

1. **Check the source of truth.** Read the current configuration, model/API contract, UI behavior, units, rounding rules, and initialization relevant to the assertion. For browser tests, inspect the actual rendered DOM and computed state; do not assume every dialogue node is a speech panel or that labels identify internal states.
2. **Reproduce and compare.** Run the focused test on the exact candidate revision when possible. Record the observed result and compare it with both the current contract and the test's expected result. A failure identifies a mismatch; it does not by itself prove that production code is wrong.
3. **Decide which side is stale.** If the implementation violates the contract, fix the implementation and retain the assertion. If the behavior intentionally changed and is correct, update all affected expected values, test methods, and fixtures in the same change, with the reason documented. If the test observes the wrong thing, change it to assert the actual public behavior.
4. **Keep tests independent and meaningful.** Prefer values derived from canonical configuration where appropriate, while retaining independent behavioral invariants. For numeric expectations, account for starting state, charges, credits, units, and rounding. Do not copy implementation internals into the expected result in a way that lets the same defect pass. Never weaken or remove coverage just to turn CI green.
5. **Verify the final revision.** Run the focused checks, then the required CI on the exact updated HEAD. Report any browser/device checks that could not run locally and do not carry a PASS result from an earlier SHA forward.

Apply this standard to unit, model, integration, browser, visual, performance, and release tests across the repository. When a behavior change affects several suites, update each affected suite and its documentation together.

## Selecting checks

For each pull request, run tests for changed components and their dependent integration/browser groups, as selected by `tools/unit-plan.cjs` and `tools/ci-plan.cjs`. Review the selected suite list in CI. Shared manifests, unknown paths, deletions, and changes to CI or tests trigger full coverage. Pushes to `main` run the complete verification and release gate. Keep tests in the repository; selection controls execution, not coverage. If a failure or cross-component effect appears, broaden the relevant groups before merging.
