
# Quebec World V6

**Entity:** `K2026244798` | **Release:** `v6.0.0-demo1` | **Branch:** `main`  
**Guardrails:** `operating_demo: true` | `live_release: false` | `manual_review_required: true` | `DISABLED_NON_SETTLEMENT: true` | Zero PII

Browser-based 3D open-world, research, assembly, and V6 Master QR simulation hub for **Quebec World V6**, built for static hosting on **GitHub Pages** and optional local bridge testing on `127.0.0.1:8787`.

## Entry Pages & Routes

- **Main 3D Hub & Home (`#home`, `#founder`, `#qr`):** `./index.html`
- **3D World Scene:** `./world-3d.html`
- **Master QR Builder & Verifier:** `./master-qr.html`
- **QR Gate Scanner:** `./qr-scanner.html`
- **Founder Mobile OS & Telemetry:** `./founder-mobile.html`
- **QR, Social Share & Print Entry:** `./qw6-qr-social-entry.html`
- **3D Smart TV & Multi-Transport Stereo:** `./smart-tv-multi-transport-stereo.html`
- **Sign In / Operator & Player Roster:** `./signin.html`

## Repository Layout

- `.github/workflows/pages.yml` — Automated GitHub Pages deployment on pushes to `main` and `workflow_dispatch`
- `src/config/` — Guardrails (`guardrails.js`), districts/landmarks (`districts.js`), island constellations (`archipelagos.js`), and fleet/space (`fleet-and-space.js`)
- `src/session/` — Gate pass receiver (`qw6-3d-hub-receiver.js`), Three.js bridge (`qw6-threejs-session-bridge.js`), and chained FNV-1a audit log (`audit-chain.js`)
- `src/world/` — Scene setup (`scene-init.js`), terrain & collisions (`terrain-islands.js`), 4 vehicles (`vehicles-rig.js`), 4 rockets (`rockets-rig.js`), factions (`npc-factions.js`), and internal hardware displays (`internal-hardware-suite.js`)
- `src/ui/` — Canvas QR matrix & PNG export (`qr-canvas.js`), print cards (`print-cards.js`), and social share helpers (`social-share.js`)
- `gateway/server-8787.mjs` — Local Node.js bridge on `127.0.0.1:8787` (`/health`, `/api/qr/register`, `/api/qr/audit`)
- `docs/` — Architecture notes (`ARCHITECTURE.md`) and launch communications (`LAUNCH_COMMUNICATION_PLAN.md`)

## Running Locally & Deploying

1. **Static Preview:** Serve the repository root over HTTP (for example `npx serve .` or via **GitHub Codespaces** / **GitHub Pages**).
2. **Optional Local Gateway (`8787`):**
   ```bash
   node gateway/server-8787.mjs