# RELEASE_CHECKLIST.md — Québec World V6 `v6.0.0-demo1`

## Release metadata

* **Repository:** `vumilegabelana-droid/Quebec-World-V6`
* **Branch:** `main`
* **Build ID:** `v6.0.0-demo1`
* **Entity:** `K2026244798` (CEO scope focused on system architecture and 3D development; commercial/licensing/tax compliance delegated to `junior.gcaba@gmail.com`; shareholder disclosures to `junior.gcaba@gmail.com` and `skyndaba1212@gmail.com`)
* **Preview:** https://vumilegabelana-droid.github.io/Quebec-World-V6/founder-mobile.html
* **Companion Entry & World Pages:** `index.html`, `qw6-qr-social-entry.html`, `world-3d.html`, `operations-demo.html`, `full-world-prototype.html`, `unified-dashboard-demo.html`
* **Release type:** Demo / 3D test preview, evaluation only (`operating_demo: true`, `simulation_only: true`, `zero_pii: true`, `0` QBC floor rent)
* **Commercial/storefront status:** **HOLD** — no live checkout, storefront activation, or retail launch (`DISABLED_NON_SETTLEMENT: true`, `SETTLEMENT_REMOVED: true`, `real_financial_data: false`)
* **Prior candidate reference:** `161fdf80803d2e76af2590eba440dce79891b848` — not independently confirmed as deployed
* **Jozi scene integration commit:** `ad7cd4c59d69bc973eebc34ba6037577e4d322e3`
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
- [ ] Verify the commit deployed to GitHub Pages for `founder-mobile.html` (and companion pages via `.github/workflows/pages.yml`).
- [ ] Confirm the deployed page contains the intended build and no unexpected commercial/checkout flow.
- [ ] Confirm demo mode and live checkout/real-money settlement remain disabled.
- [ ] Independently verify Jozi raycast integration, 10-island/54-island archipelagos, 4-vehicle/4-rocket rigs, and scene behavior on commit `ad7cd4c`.
- [ ] Wire and test `src/demo-integration.js` (`resolveHorizontalMovement` X/Z sliding, camera presets `exterior`, `interior`, `sandton`, `jozi_start`, `world_overview`, and `#devicePanel` inspector) across target entry points.
- [x] Owner-reported desktop and mobile checks for the Jozi-integrated commit recorded below; not independently reproduced.
- [ ] Record 48-hour (`2026-12-04`) and 72-hour (`2026-12-05`) watch observations and `FB-001+` feedback.
- [ ] Complete Unity / Phase 2 (`QuebecWorld.Buildings.Indoor`, `QW-AST-001`, `ZN-...`, `BLD-...`, `RM-...`) implementation and compile verification.

## Gate 5 — Mobile & Desktop Verification Log (`ad7cd4c` on `main`)

**Verification status:** Owner-reported — not independently reproduced. Live deployment at the preview URL and `v6.0.0-demo1` tag/deployment verification remain pending independent confirmation. Commercial / Storefront Status: **HOLD**.

- **Desktop Check (2026-12-03 12:15 SAST — Owner-Reported, Not Independently Reproduced):** Browser/OS: Chrome on Windows/macOS | WebGL Context: Pass (owner-reported) | Console & Network Errors: None (owner-reported) | Gameplay & Inspector (Jozi Start view, Jozi buildings/readout, Grid/Landmark pickers, movement, collision, camera, inspector): Pass (owner-reported; commercial HOLD)
- **Mobile Check (2026-12-03 12:15 SAST — Owner-Reported, Not Independently Reproduced):** Browser/OS: Chrome on Android / Safari on iOS | WebGL Context: Pass (owner-reported) | Console & Network Errors: None (owner-reported) | Layout, Assets & Controls (Jozi buildings/readout, Grid/Landmark pickers, viewport/safe areas, touch gestures): Pass (owner-reported; commercial HOLD)

Earlier owner-reported checks (2026-12-03 12:15 SAST desktop and 12:30 SAST mobile) refer to an earlier candidate and are not evidence of testing this Jozi integration commit.

## Browser helper

`js/browser-check-helper.js` exposes `window.runBrowserCheck()` for manual console use. It reports build ID, SAST timestamp, URL, viewport, WebGL, user agent, and resource entries with HTTP error statuses. It does not perform or substitute for a browser acceptance test.

## ZAR/USD and QBC boundary

Commercial leases, deposits, fees, sponsorships, and pilot agreements remain in fiat ZAR or USD. They are separate from internal QBC units and player/XP mechanics. No automatic QBC redemption or external forex conversion is enabled.