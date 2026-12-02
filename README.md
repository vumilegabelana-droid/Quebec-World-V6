# QUEBEC WORLD V6 — Unified Prototype

Development preview; not production-approved.

## Open
- [`index.html`](./index.html) — unified module launcher
- [`street-01.html`](./street-01.html) — 3D street and building entrance prototype
- [`prototype-buildings.html`](./prototype-buildings.html) — detailed 3D street block, 24 buildings, Landmark-01 and room templates
- [`build-012.html`](./build-012.html) — primary schematic 3D / QIA / Durban / transport preview
- [`founder-mobile.html`](./founder-mobile.html) — mobile-first dashboard prototype
- [`operations.html`](./operations.html) — local transport and command-centre interactions
- [`modules.html`](./modules.html) — submitted-file inventory and integration status
- [`blueprint.html`](./blueprint.html) — three-city architecture summary
- [`relationship-private-life.html`](./relationship-private-life.html) — local consent interaction concept

## 3D testing entry points
Open these in a full Chrome or Safari browser on WebGL-capable hardware:

- https://vumilegabelana-droid.github.io/Quebec-World-V6/street-01.html
- https://vumilegabelana-droid.github.io/Quebec-World-V6/prototype-buildings.html

Testing checklist:
1. Confirm the street or building scene renders rather than the WebGL error screen.
2. Select Grid-01 through Grid-24 and confirm the facade/height variation and room assignment.
3. Select Landmark-01 and confirm its signature presentation.
4. Enter Lobby-01, Office-01, Conference-01 and Bedroom-01.
5. Orbit, pinch/scroll and use Exit Room, Block Overview and Zoom controls.
6. Open the same pages through Founder Mobile.

The detailed street-block page uses a reusable procedural facade system with windows, entrances, canopies, roofs, lights, planters and sidewalks. It is representative concept geometry, not surveyed real-world architecture.

The build-012 page is a curated integration, not a byte-for-byte archive of the full HTML pasted in chat. The file inventory explicitly marks what is represented versus separately archived. Binary assets and full original source collections remain available from the repository inventory.

The 3D previews load Three.js and OrbitControls from a public CDN, requiring internet access and WebGL support. City, street and airport geometry is schematic, not geospatially accurate, surveyed, or production-ready.

No authentication, database, live Unreal connection, multiplayer, real bookings, payments, live dispatch, or production records are connected. For public Pages, use `main` and `/ (root)` in the Pages settings.
