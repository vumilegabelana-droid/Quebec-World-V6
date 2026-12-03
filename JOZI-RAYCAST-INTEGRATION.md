# Québec World V6 — Jozi raycast integration

## Integrated scene behavior

- `world-3d.html` now creates `JoziModularDistrictGroup`.
- It contains three separate demo-only modular buildings:
  - `JHB-CBD-01` — Johannesburg CBD
  - `SDT-01` — Sandton
  - `GLN-01` — Glendale
- Every modular mesh carries `userData.layer = "jozi-modular"` and `scope = "v6.0.0-demo1-hold"`.
- The existing 24 Grid buildings and `Landmark-01` retain their existing pickables and selection behavior.
- The Jozi selector is scoped to `joziDistrictGroup` and ignores drag gestures beyond 6 px.
- A HUD readout reports the selected Jozi building or a cleared selection.
- `window.setJoziDistrictVisible(visible)` controls district visibility.
- `window.detachJoziRaycast()` removes the Jozi listener and clears its selection.

The scene remains evaluation-only. No checkout, storefront, live settlement, QBC redemption, or forex endpoints are enabled.
