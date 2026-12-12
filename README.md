# QUEBEC WORLD V6 — 
Unified Prototype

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
# QUEBEC WORLD V6 — MANUAL COPY-AND-PASTE COMMIT CHECKLIST
Entity: K2026244798 | Founder & Virtual Landlord: Vumile Vincent Gabelana | Mode: operating_demo
Repository: vumilegabelana-droid/Quebec-World-V6 | Custody: Manual Copy-Paste Only

## 1. Repository Root Files (Commit Manually)
- [ ] `qr-distribution-registry.json` (minted unique QR tokens, deep-links, SHA-256 digests, entity & operating_demo lock)
- [ ] `quebec-world-qr-github-distributor.html` (internal unique QR minting, batching, PNG export & JSON registry builder)
- [ ] `founder-20-pages-es-module.js` (20 control-center pages, worlds list, router & operating_demo config)
- [ ] `world-layout-bridge-controller.js` (standard landmark labels, clamped NPC count 0-130 & bridge message sync)
- [ ] `github-qr-session-verifier.js` (URL param parser & registry verification with learner_readonly sandbox lock)
- [ ] `quebec-world-qr-startup-hook.js` (page-load boot hook wiring QR status into scene controller)
- [ ] `github-qr-ui-banner.js` (status badge & read-only classroom learner banner)
- [ ] `demo-comms-and-game-sync.js` (simulated call/text & indoor game sync helpers with zero real carrier calls)
- [ ] `demo-comms-toast-widget.js` (floating HUD toast notifications for simulated comms & game sync)

## 2. index.html Paste Target
- [ ] Paste the `<script type="module">` boot snippet right before `</body>` so `mountQrSessionBanner`, `createDemoCommsAndGameSync`, and `mountDemoCommsToastWidget` initialize on load and connect to `:8787` when `wsHint` is present.

## 3. Local :8787 Gateway Paste Target
- [ ] Place `gateway-8787-qr-session-gate.js` and `gateway-8787-wiring-example.js` alongside your `:8787` gateway server and attach `attachGatewayQrMiddleware(server, { port: 8787 })` to enforce `/qr-handshake`, block duplicate QR sessions, and lock mutating commands in `learner_readonly` mode.

## 4. Pre-Commit Verification
- [ ] Confirm `liveLaunchEnabled` remains `false` and `releaseMode` remains `"operating_demo"`.
- [ ] Confirm zero personal/PII data is stored in `qr-distribution-registry.json` or committed scripts.
- [ ] Manually inspect and paste/commit each file into `vumilegabelana-droid/Quebec-World-V6`.
- [ ] 
