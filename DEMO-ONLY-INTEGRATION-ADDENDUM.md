# Quebec World V6 — v6.0.0-demo1 integration addendum

- **Repository / branch:** `vumilegabelana-droid/Quebec-World-V6` / `main`
- **Build ID:** `v6.0.0-demo1`
- **Target preview:** `founder-mobile.html`
- **Sign-off reference:** `CE-SIGNOFF-V6.0.0-DEMO1-20261202`
- **Watch window:** 2026-12-02 through 2026-12-05; 48-hour checkpoint 2026-12-04; 72-hour checkpoint 2026-12-05
- **Release mode:** evaluation-only; storefront and commercial activation **HOLD**

## Safety and accounting boundary

Do not enable checkout, storefront activation, real-money settlement, automatic QBC redemption, or external forex conversion. Any commercial lease, deposit, pilot, or sponsorship amount must be presented only in fiat (ZAR or USD) and kept separate from QBC units and player/XP progression.

## Integration code delivered

`src/demo-integration.js` provides an X/Z AABB footprint resolver (`resolveHorizontalMovement`) with axis sliding, the shared exterior/interior/Sandton/Jozi Start/World Overview mode vocabulary, and a DOM inspector binder for `#devicePanel`, `#deviceTitle`, `#deviceText`, `#deviceActions`, and `#deviceClose`. It contains no commercial/payment implementation.

**Important: the helper module is not yet wired into `founder-mobile.html`, `index.html`, or `world-3d.html`.** The current `founder-mobile.html` is a redirect and the existing scene source is minified; this update intentionally does not replace the live scene or imply that collision, camera transitions, inspector behavior, browser verification, or deployment has been completed. Import the helpers and connect them to the actual scene movement, camera presets, and device interactions before marking the feature acceptance checks complete.

## Unity / Phase 2 naming

Unity scripts should use namespace `QuebecWorld.Buildings.Indoor` and QW-AST-001 identifiers in the `ZN-...`, `BLD-...`, and `RM-...` forms. No Unity project/scripts were present in the inspected repository files, so Unity implementation and compile verification remain pending rather than being represented as complete.

## Verification and release gates

- [ ] Wire helper module into the web scene and both target entry points as appropriate.
- [ ] Verify desktop and mobile WebGL, movement/sliding, all five modes, and inspector controls in full browsers.
- [ ] Inspect browser console and network; record actual device/browser/build commit results in `DEMO-TEST-CHECKLIST.md`.
- [ ] Keep deployment and tag verification pending until independently confirmed.
- [ ] Record the 2026-12-04 and 2026-12-05 watch observations and any `FB-001+` feedback.
- [ ] Keep storefront/commercial status on HOLD throughout the evaluation watch.
