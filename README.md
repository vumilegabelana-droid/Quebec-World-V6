# QUEBEC WORLD V6 — Unified Prototype

**Demo candidate:** full-3D web prototype. This is not a production release.

## Fixed demonstration launch

Use this single URL for sponsor and user demos:

**https://vumilegabelana-droid.github.io/Quebec-World-V6/**

The root launcher opens `world-3d.html`. Share the root URL, not a feature-specific page. The Pages deployment must finish successfully before a demo session; after deployment, run the checks in [`DEMO-TEST-CHECKLIST.md`](./DEMO-TEST-CHECKLIST.md) on both desktop and mobile. Do not describe the candidate as tested or locked until those checks pass on the target devices.

## Full 3D experience

- [`world-3d.html`](./world-3d.html) — unified 3D city streets, 24 Grid buildings, Landmark-01, and selectable room templates
- [`street-01.html`](./street-01.html) — separate street-level prototype
- [`prototype-buildings.html`](./prototype-buildings.html) — detailed procedural building-block prototype
- [`build-012.html`](./build-012.html) — schematic 3D / QIA / Durban / transport preview
- [`founder-mobile.html`](./founder-mobile.html) — redirects to the unified full-3D world
- [`DEMO-TEST-CHECKLIST.md`](./DEMO-TEST-CHECKLIST.md) — desktop and mobile acceptance checklist

## Demo lock procedure

1. Test the fixed launch URL on the desktop and mobile target devices, using the checklist.
2. Confirm Pages deployment succeeded for the candidate commit.
3. Record the tested commit SHA, device/browser versions, date, and any known issues in the checklist.
4. Freeze changes to the demo candidate during sponsor presentations. Make future work on a separate development branch and update the demo only after rerunning the checklist.

The pages load Three.js and OrbitControls from a public CDN, so demos require internet access and WebGL support. City and building geometry is procedural concept art, not surveyed or geospatially accurate architecture. Room templates are illustrative.

No authentication, database, live Unreal connection, multiplayer, real bookings, payments, live dispatch, or production records are connected. This project is not production-approved.

Other project pages include [`operations.html`](./operations.html), [`modules.html`](./modules.html), [`blueprint.html`](./blueprint.html), and [`relationship-private-life.html`](./relationship-private-life.html).
