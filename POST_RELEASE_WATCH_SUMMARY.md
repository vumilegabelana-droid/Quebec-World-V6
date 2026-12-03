# Québec World V6 — Post-Release Watch Summary

* **Build:** `v6.0.0-demo1`
* **Type:** Demo / 3D test preview, evaluation only
* **Preview:** https://vumilegabelana-droid.github.io/Quebec-World-V6/founder-mobile.html
* **Commercial/storefront:** **HOLD**
* **Sign-off:** `CE-SIGNOFF-V6.0.0-DEMO1-20261202` / `2026-12-02`
* **Assurance Receipt:** N/A — Demo-Only 3D Preview
* **Watch owner:** Vumile Vincent Gabelana
* **Watch window:** `2026-12-02` to `2026-12-05`
* **Checkpoints:** 48-hour `2026-12-04`; 72-hour `2026-12-05`
* **Jozi scene integration commit:** `ad7cd4c59d69bc973eebc34ba6037577e4d322e3`
* **Summary status:** Watch ongoing. Jozi-integrated desktop/mobile checks are owner-reported for 2026-12-03 12:12 SAST; browser/OS detail, independent reproduction, tag, and deployment verification remain pending.

## Availability and test results

| Check | Status | Evidence / notes |
|---|---|---|
| Deployed commit / tag | Pending | Candidate SHA `161fdf80803d2e76af2590eba440dce79891b848`; deployment and tag remain independently unverified |
| Desktop, earlier candidate | Owner-reported pass | 2026-12-03 12:15 SAST; Chrome on macOS/Windows; WebGL pass; no console/network errors reported; gameplay/inspector pass reported. Not independent; predates Jozi integration commit. |
| Mobile, earlier candidate | Owner-reported pass | 2026-12-03 12:30 SAST; Safari on iOS / Chrome on Android; WebGL pass; no console/network errors reported; layout/assets/controls pass reported. Not independent; predates Jozi integration commit. |
| Desktop, `ad7cd4c` Jozi integration | Owner-reported pass | 2026-12-03 12:12 SAST; desktop browser/OS to be filled; WebGL pass and no console/network errors reported; Jozi Start/buildings/readout, Grid/Landmark pickers, movement, collision, camera states, and inspector pass reported. Not independently reproduced. |
| Mobile, `ad7cd4c` Jozi integration | Owner-reported pass | 2026-12-03 12:12 SAST; mobile browser/OS to be filled; WebGL pass and no console/network errors reported; Jozi/readout, Grid/Landmark pickers, layout, assets, controls, viewport/safe areas, and touch gestures pass reported. Not independently reproduced. |
| Data-light behavior | Pending | No network-condition test evidence supplied |
| Commercial/checkout hold | Required | Keep checkout, storefront activation, and real-money settlement disabled |
| ZAR/USD and QBC separation | Required | Keep fiat terms separate from QBC and player/XP mechanics |
| Other scene/helper integration | Pending | Collision helper and device/mode integration checks remain outstanding |

## Feedback and incidents

No sponsor feedback or incident details have been provided. Add any item as `FB-001+` in `LAUNCH_COMMUNICATION_PLAN.md` with timestamp, source, severity, environment, owner, next action, and status.

## Watch closure

Complete after the 72-hour checkpoint with actual observations, issue dispositions, any verified hotfix reference, and release-owner approval. Keep commercial/storefront status on HOLD.
