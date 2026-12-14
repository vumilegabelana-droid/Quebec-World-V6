# Quebec World V6 — Operating Demo Guide (`v6.0.0-demo1`)

## Governance & Non-Settlement Guardrails
- **Entity:** Entity K2026244798 (`Reg 2026/244798/07` | CSD `MAAA1704550`)
- **Demo Status:** `DISABLED_NON_SETTLEMENT: true`, `SETTLEMENT_REMOVED: true`, `operating_demo: true`, `live_release: false`
- **Telemetry & Audit:** Uses `:8787` gateway with `LOCAL_FALLBACK` and chained `FNV-1a` (`811c9dc5`) audit entries.
- **Role Boundary:** Simulation telemetry and 3D/mobile/QR demo interfaces remain strictly separated from real-world banking/acquiring (`Standard Bank` `Ref: C-0030987139`), special-risk records (`Sasria` `Ref: CAS-79096-G9X1T0`), and commercial/licensing work handled by `junior.gcaba@gmail.com`.

## Repository Structure
- `index.html` — Visitor registration gate + unified Three.js 3D world with touch joystick, follow/orbit camera, and HUD controls.
- `worlds/world-engine.js` — 3D scene rendering, vehicle movement, rocket simulation, and camera tracking.
- `worlds/zones-catalog.js` — Primary world hubs (`jozi`, `capetown`, `durban`, `islands10`, `states54`, `labhub`), `ISLANDS_10`, and `STATES_54`.
- `worlds/zones-explorer.html` — Visitor-gated explorer for primary hubs, 10 Islands, and 54 States Grid.
- `entities/fleet-and-lab.js` — Fleet/lab state helpers and non-settlement 3D manufacturing receipt generator.
- `entities/fleet-lab-receipts.html` — Visitor-gated page for the 4 vehicles, 4 rockets, lab cycles, and 3D receipts.
- `mobile/founder-mobile.html` (and root `founder-mobile.html` redirect) — Visitor-gated Founder Mobile and Jupiter Mobile console with audit log viewer and JSON export.
- `qr/qr-studio.html` & `qr/session-gate.js` — Visitor registration prompt, ISO/IEC 18004 QR generator (4-module quiet zone, PNG export, 6-up print cards), social caption presets, and browser session pass gating.
- `telemetry/runtime-core.js` — Shared governance flags, transport config, `fnv1a32Hex`, `getLaunchContext`, and `TelemetryAuditEngine`.

## Supported URL Query Parameters
- `zone` — `jozi` | `capetown` | `durban` | `islands10` | `states54` | `labhub`
- `persona` — `founder` | `jupiter`
- `qr` — Campaign or pass tag (for example `QW-V6-MASTER` or `QW-V6-SOCIAL`)
- `visitor` — Visitor name or handle (syncs with `sessionStorage` key `qw_v6_visitor_reg_v1`)
- `demo_mode` — Always `non-settlement`