# RELEASE_CHECKLIST.md — Québec World V6 `v6.0.0-demo1`

## Release metadata

* **Repository:** `vumilegabelana-droid/Quebec-World-V6`
* **Branch:** `main`
* **Build ID:** `v6.0.0-demo1` (provisional)
* **Preview:** https://vumilegabelana-droid.github.io/Quebec-World-V6/founder-mobile.html
* **Release type:** Demo / 3D test preview, evaluation only
* **Commercial/storefront status:** **HOLD** — no live checkout, storefront activation, or retail launch
* **Candidate commit reference supplied:** `161fdf80803d2e76af2590eba440dce79891b848` (deployment not independently verified)
* **Chief Engineer demo-scope sign-off:** Vumile Vincent Gabelana, Founder and CEO / Chief Engineer
* **Sign-off reference/date:** `CE-SIGNOFF-V6.0.0-DEMO1-20261202` / `2026-12-02`
* **First Assurance Receipt:** N/A — demo-only preview; this does not authorize commercial activity
* **Watch owner/window:** Vumile Vincent Gabelana / `2026-12-02` to `2026-12-05`
* **Checkpoints:** 48 hours `2026-12-04`; 72 hours `2026-12-05`

## Release evidence and gates

- [x] Demo-only sponsor preview scope and commercial/storefront hold recorded.
- [x] Demo-scope Chief Engineer sign-off details recorded as provided by the release owner.
- [x] First Assurance Receipt determined N/A for this demo-only scope.
- [ ] Create and verify Git tag `v6.0.0-demo1`. **Not yet confirmed.**
- [ ] Verify which commit GitHub Pages deployed for `founder-mobile.html`. Candidate SHA above is not sufficient proof of deployment.
- [ ] Confirm deployed page contains the intended build and no unexpected commercial/checkout flow.
- [ ] Confirm `DEMO_MODE` is active and live checkout/real-money settlement is disabled or gated.
- [ ] Desktop verification: record date/time, browser/OS, WebGL, gameplay/navigation, console and network results.
- [ ] Mobile verification: record date/time, browser/OS, WebGL, layout/controls, assets, console and network results.
- [ ] Verify low-bandwidth/data-light behavior and record any limitations.
- [ ] Verify ZAR/USD commercial terms remain separate from internal QBC units and player/XP progression.
- [ ] Replace sponsor-specific fields only when actual recipients/contact details are known; do not send notices to placeholders.
- [ ] Save matching artifacts to the approved Google Drive handover folder. **Drive sync not verified.**
- [ ] Complete watch summary with actual observations and feedback; do not mark as complete before the watch ends.

## Test log

| Target | Date/time (SAST) | Browser / OS | WebGL | Page/assets/network/console | Navigation/layout/controls | Result |
|---|---|---|---|---|---|---|
| Desktop | Not yet tested | Not recorded | Not recorded | Not recorded | Not recorded | Pending |
| Mobile | Not yet tested | Not recorded | Not recorded | Not recorded | Not recorded | Pending |
| Data-light | Not yet tested | Not recorded | N/A | Not recorded | Not recorded | Pending |

## ZAR/USD and QBC boundary

Commercial leases, deposits, fees, sponsorships, and pilot agreements must be scoped/settled in fiat ZAR or USD and kept separate from QBC accounting units and player/XP mechanics. No automatic QBC cash redemption or external forex conversion is represented.

## Watch and escalation

* **Owner:** Vumile Vincent Gabelana
* **Window:** `2026-12-02` to `2026-12-05`
* **48-hour checkpoint:** `2026-12-04`
* **72-hour checkpoint:** `2026-12-05`
* **Feedback/issues:** Record as `FB-001+` in `LAUNCH_COMMUNICATION_PLAN.md`; assign severity, owner, next action, and status.
* **Hotfix:** Only issue a versioned demo hotfix after documenting the issue and verifying the replacement build. Keep commercial/storefront status on hold.
