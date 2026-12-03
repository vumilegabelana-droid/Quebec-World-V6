# RELEASE_CHECKLIST.md — Québec World V6 `v6.0.0-demo1`

## Release metadata

* **Repository:** `vumilegabelana-droid/Quebec-World-V6`
* **Branch:** `main`
* **Build ID:** `v6.0.0-demo1`
* **Preview:** https://vumilegabelana-droid.github.io/Quebec-World-V6/founder-mobile.html
* **Release type:** Demo / 3D test preview, evaluation only
* **Commercial/storefront status:** **HOLD** — no live checkout, storefront activation, or retail launch
* **Prior candidate reference:** `161fdf80803d2e76af2590eba440dce79891b848` — not independently confirmed as the deployed commit
* **Chief Engineer demo-scope sign-off:** Vumile Vincent Gabelana, Founder and CEO / Chief Engineer
* **Sign-off reference/date:** `CE-SIGNOFF-V6.0.0-DEMO1-20261202` / `2026-12-02`
* **Assurance Receipt:** N/A — Demo-Only 3D Preview
* **Watch owner/window:** Vumile Vincent Gabelana / `2026-12-02` to `2026-12-05`
* **Checkpoints:** 48-hour `2026-12-04`; 72-hour `2026-12-05`

## Release evidence and gates

- [x] Demo-only scope and commercial/storefront hold recorded.
- [x] Chief Engineer sign-off details recorded.
- [x] Assurance receipt recorded as N/A for demo-only scope.
- [ ] Confirm and create/verify Git tag `v6.0.0-demo1`.
- [ ] Verify the commit deployed to GitHub Pages for `founder-mobile.html`.
- [ ] Confirm the deployed page contains the intended build and no unexpected commercial/checkout flow.
- [ ] Confirm demo mode and live checkout/real-money settlement remain disabled.
- [ ] Wire and test the horizontal collision helper and interior/mode/device interactions.
- [x] Desktop browser verification reported by release owner; details below. Not independently reproduced by repository tooling.
- [x] Mobile browser verification reported by release owner; details below. Not independently reproduced by repository tooling.
- [ ] Record 48-hour and 72-hour watch observations and `FB-001+` feedback.

## Gate 5 — Mobile & Desktop Verification Log

Results below were supplied by the release owner. They are recorded as reported and have not been independently reproduced in this environment.

### Desktop

- **Check (2026-12-03 12:15 SAST):** Browser/OS: Chrome on macOS/Windows | WebGL Context: Pass | Console & Network Errors: None reported | Gameplay & Inspector (movement, wall collision, camera states, device inspector): Pass reported

### Mobile

- **Check (2026-12-03 12:30 SAST):** Browser/OS: Safari on iOS / Chrome on Android | WebGL Context: Pass | Console & Network Errors: None reported | Layout, Assets & Controls: Pass reported

## Browser helper

`js/browser-check-helper.js` exposes `window.runBrowserCheck()` for manual console use. It reports build ID, SAST timestamp, URL, viewport, WebGL, user agent, and resource entries with HTTP error statuses. It does not perform or substitute for a browser acceptance test.

## ZAR/USD and QBC boundary

Commercial leases, deposits, fees, sponsorships, and pilot agreements remain in fiat ZAR or USD. They are separate from internal QBC units and player/XP mechanics. No automatic QBC redemption or external forex conversion is enabled.
