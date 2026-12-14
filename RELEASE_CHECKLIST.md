<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Quebec World V6 — Fleet, Rockets, Lab & 3D Receipts</title>
  <style>
    :root {
      --bg: #070b16;
      --panel: #101930;
      --panel-alt: #080e1d;
      --line: #23345c;
      --ink: #f8fafc;
      --muted: #94a3b8;
      --accent: #38bdf8;
      --ok: #34d399;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: var(--bg);
      color: var(--ink);
      font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
      padding: 16px;
    }
    .shell {
      max-width: 980px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .header-card, .card {
      background: var(--panel);
      border: 1px solid var(--line);
      border-radius: 12px;
      padding: 14px 16px;
    }
    .header-card {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
    }
    .grid-2 {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
      gap: 14px;
    }
    .item-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
      gap: 8px;
      margin-top: 10px;
    }
    .pick-btn {
      background: var(--panel-alt);
      color: var(--ink);
      border: 1px solid var(--line);
      border-radius: 8px;
      padding: 8px 10px;
      font-size: 11px;
      text-align: left;
      cursor: pointer;
    }
    .pick-btn.active {
      border-color: var(--accent);
      background: rgba(56, 189, 248, 0.18);
    }
    .btn-row {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 10px;
    }
    button, a.btn {
      background: #0b1326;
      color: var(--ink);
      border: 1px solid var(--line);
      border-radius: 8px;
      padding: 8px 12px;
      font-size: 12px;
      cursor: pointer;
      text-decoration: none;
    }
    button.primary {
      background: var(--accent);
      color: #04101f;
      font-weight: 700;
      border-color: var(--accent);
    }
    .pill {
      display: inline-block;
      padding: 3px 9px;
      border-radius: 999px;
      font-size: 10px;
      font-weight: 700;
      background: rgba(52, 211, 153, 0.16);
      color: var(--ok);
    }
    .mono {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 11px;
      color: var(--muted);
    }
    .receipt-out {
      margin-top: 10px;
      background: var(--panel-alt);
      border: 1px dashed rgba(56, 189, 248, 0.5);
      border-radius: 8px;
      padding: 10px;
      white-space: pre-wrap;
      line-height: 1.45;
    }
    .gate-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(4, 7, 15, 0.92);
      backdrop-filter: blur(8px);
      z-index: 40;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
    }
    .gate-card {
      width: min(420px, 100%);
      background: var(--panel);
      border: 1px solid #2a3f6e;
      border-radius: 14px;
      padding: 18px;
    }
    input {
      width: 100%;
      margin-top: 6px;
      padding: 8px 10px;
      border-radius: 8px;
      border: 1px solid var(--line);
      background: var(--panel-alt);
      color: var(--ink);
      font-size: 12px;
    }
    label { display: block; font-size: 11px; color: var(--muted); margin-top: 10px; }
    .page-locked .shell { visibility: hidden; }
  </style>
</head>
<body class="page-locked">
  <div class="gate-backdrop" id="fleet-gate">
    <form class="gate-card" id="fleet-gate-form">
      <span class="pill">NON-SETTLEMENT DEMO</span>
      <h2 style="margin:10px 0 4px;font-size:17px;">Fleet &amp; Lab Registration</h2>
      <div class="mono">Entity K2026244798 · Reg 2026/244798/07 · CSD MAAA1704550</div>
      <label for="gate-name">Visitor Name or Handle</label>
      <input id="gate-name" type="text" placeholder="Enter visitor name or handle" required />
      <button class="primary" type="submit" style="width:100%;margin-top:14px;">Unlock Fleet &amp; Lab Page</button>
    </form>
  </div>

  <div class="shell">
    <header class="header-card">
      <div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <strong>QUEBEC WORLD V6 — FLEET, ROCKETS &amp; LAB RECEIPTS</strong>
          <span class="pill">NON-SETTLEMENT DEMO</span>
        </div>
        <div class="mono" style="margin-top:4px;">
          Entity K2026244798 · v6.0.0-demo1 · <span id="visitor-badge"></span>
        </div>
      </div>
      <div class="btn-row" style="margin-top:0;">
        <a class="btn" href="../index.html?demo_mode=non-settlement">3D World</a>
        <a class="btn" href="../mobile/founder-mobile.html?demo_mode=non-settlement">Mobile Console</a>
        <a class="btn" href="../qr/qr-studio.html?demo_mode=non-settlement">QR Studio</a>
      </div>
    </header>

    <div class="grid-2">
      <section class="card">
        <strong>1. Select Active Vehicle (4 Units)</strong>
        <div class="item-grid" id="vehicle-grid"></div>

        <strong style="display:block;margin-top:14px;">2. Select Rocket &amp; Launch Sim (4 Units)</strong>
        <div class="item-grid" id="rocket-grid"></div>
        <div class="btn-row">
          <button class="primary" id="btn-sim-rocket" type="button">Trigger Rocket Sim</button>
        </div>
      </section>

      <section class="card">
        <strong>3. Lab Research &amp; 3D Manufacturing Receipt</strong>
        <div class="mono" id="lab-status" style="margin-top:4px;">Lab Cycle #1 · Simulation Mode Only</div>
        <div class="btn-row">
          <button id="btn-run-lab" type="button">Advance Lab Research Cycle</button>
          <button class="primary" id="btn-gen-receipt" type="button">Generate 3D Receipt</button>
        </div>
        <div class="receipt-out mono" id="receipt-box">Select a vehicle and rocket, advance lab research if desired, then generate a non-settlement 3D manufacturing receipt.</div>
      </section>
    </div>

    <section class="card">
      <strong>Governance &amp; Commercial Boundary</strong>
      <div class="mono" style="margin-top:6px;line-height:1.5;">
        DISABLED_NON_SETTLEMENT=true · SETTLEMENT_REMOVED=true · operating_demo=true · live_release=false.
        Telemetry uses :8787 gateway with LOCAL_FALLBACK and FNV-1a (811c9dc5) audit chaining.
        Commercial &amp; licensing inquiries: junior.gcaba@gmail.com.
      </div>
    </section>
  </div>

  <script type="module">
    import {
      GOVERNANCE_FLAGS,
      VEHICLES_4,
      ROCKETS_4,
      getLaunchContext,
      TelemetryAuditEngine
    } from "../telemetry/runtime-core.js";
    import { createInitialFleetState, buildManufacturingReceipt } from "./fleet-and-lab.js";

    const REG_KEY = "qw_v6_visitor_reg_v1";
    const ctx = getLaunchContext();
    const audit = new TelemetryAuditEngine();
    const state = createInitialFleetState();

    const params = new URLSearchParams(window.location.search);
    let saved = null;
    try { saved = JSON.parse(sessionStorage.getItem(REG_KEY) || "null"); } catch (_) {}
    let visitorName = (params.get("visitor") || saved?.name || "").trim();

    function renderSelectors() {
      const vGrid = document.getElementById("vehicle-grid");
      vGrid.innerHTML = "";
      VEHICLES_4.forEach((v) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `pick-btn ${v.id === state.selectedVehicleId ? "active" : ""}`;
        btn.innerHTML = `<strong>${v.name}</strong><br/><span class="mono">${v.classTag} · ${v.speed}u/s</span>`;
        btn.addEventListener("click", async () => {
          state.selectedVehicleId = v.id;
          await audit.record("FLEET_VEHICLE_PICKED", `${v.id}:${v.name}`);
          renderSelectors();
        });
        vGrid.appendChild(btn);
      });

      const rGrid = document.getElementById("rocket-grid");
      rGrid.innerHTML = "";
      ROCKETS_4.forEach((r) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `pick-btn ${r.id === state.selectedRocketId ? "active" : ""}`;
        btn.innerHTML = `<strong>${r.name}</strong><br/><span class="mono">${r.altitudeKm}km · ${r.stage}</span>`;
        btn.addEventListener("click", async () => {
          state.selectedRocketId = r.id;
          await audit.record("FLEET_ROCKET_PICKED", `${r.id}:${r.name}`);
          renderSelectors();
        });
        rGrid.appendChild(btn);
      });

      document.getElementById("lab-status").textContent =
        `Lab Cycle #${state.labCycle} · Transport: ${audit.transport} · Entity: ${GOVERNANCE_FLAGS.ENTITY_NAME}`;
      document.getElementById("visitor-badge").textContent = visitorName ? `Visitor: ${visitorName}` : "";
    }

    document.getElementById("btn-sim-rocket").addEventListener("click", async () => {
      const rkt = ROCKETS_4.find((r) => r.id === state.selectedRocketId) || ROCKETS_4[0];
      const entry = await audit.record("ROCKET_FLIGHT_SIM", `${rkt.id}:${rkt.name} (${rkt.altitudeKm}km sim)`);
      document.getElementById("receipt-box").textContent =
        `Rocket Sim Triggered: ${rkt.name} (${rkt.altitudeKm}km target)\nAudit Hash: ${entry.hash} · Transport: ${audit.transport}\nMode: NON-SETTLEMENT DEMO`;
      renderSelectors();
    });

    document.getElementById("btn-run-lab").addEventListener("click", async () => {
      state.labCycle += 1;
      const entry = await audit.record("LAB_CYCLE_ADVANCED", `Cycle #${state.labCycle}`);
      document.getElementById("receipt-box").textContent =
        `Lab Research Cycle #${state.labCycle} complete.\nAudit Hash: ${entry.hash} · Mode: NON-SETTLEMENT DEMO`;
      renderSelectors();
    });

    document.getElementById("btn-gen-receipt").addEventListener("click", async () => {
      const prevHash = audit.entries[audit.entries.length - 1]?.hash || "811c9dc5";
      const receipt = buildManufacturingReceipt({
        vehicleId: state.selectedVehicleId,
        rocketId: state.selectedRocketId,
        labCycle: state.labCycle,
        zoneId: ctx.zone,
        prevHash
      });
      const entry = await audit.record("MFG_RECEIPT_GENERATED", `${receipt.receiptId} · Cycle #${state.labCycle}`);
      document.getElementById("receipt-box").textContent = JSON.stringify(
        { ...receipt, auditHash: entry.hash, transport: audit.transport },
        null,
        2
      );
      renderSelectors();
    });

    async function unlockPage(name) {
      visitorName = name.trim();
      try {
        sessionStorage.setItem(REG_KEY, JSON.stringify({
          ...(saved || {}),
          name: visitorName,
          registeredAt: new Date().toISOString()
        }));
      } catch (_) {}
      document.getElementById("fleet-gate").style.display = "none";
      document.body.classList.remove("page-locked");
      await audit.record("FLEET_LAB_PAGE_OPEN", `Visitor=${visitorName}`);
      renderSelectors();
    }

    document.getElementById("fleet-gate-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const val = document.getElementById("gate-name").value.trim();
      if (!val) return;
      await unlockPage(val);
    });

    if (visitorName) {
      document.getElementById("gate-name").value = visitorName;
      unlockPage(visitorName);
    } else {
      renderSelectors();
    }
  </script>
</body>
</html>RELEASE_CHECKLIST.md — Québec World V6 `v6.0.0-demo1`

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