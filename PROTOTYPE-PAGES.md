<!<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Quebec World V6 — Master QR Gate</title>
  <style>
    :root {
      --bg: #070b14;
      --panel: #0e1627;
      --panel-2: #142038;
      --text: #eef4ff;
      --muted: #96a8c7;
      --accent: #38bdf8;
      --accent-2: #34d399;
      --warn: #fbbf24;
      --err: #f87171;
      --border: rgba(148, 163, 184, 0.2);
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
    }
    header {
      background: var(--panel);
      border-bottom: 1px solid var(--border);
      padding: 14px 20px;
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
    }
    header a { color: var(--accent); text-decoration: none; font-weight: 600; }
    main {
      max-width: 960px;
      margin: 28px auto;
      padding: 0 20px 64px;
      display: grid;
      gap: 20px;
    }
    .card {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 24px;
    }
    .gate-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 24px;
      align-items: flex-start;
    }
    canvas { border-radius: 12px; background: #fff; flex-shrink: 0; }
    .controls { flex: 1; min-width: 280px; }
    label { display: block; margin-top: 12px; color: var(--muted); font-size: 0.9rem; }
    input, select, textarea {
      width: 100%;
      margin-top: 6px;
      padding: 10px 12px;
      border-radius: 9px;
      border: 1px solid var(--border);
      background: #080d19;
      color: var(--text);
      font-family: ui-monospace, monospace;
    }
    textarea { min-height: 120px; font-size: 0.82rem; }
    .btn-row { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 14px; }
    button {
      padding: 10px 14px;
      border-radius: 9px;
      border: none;
      background: var(--accent);
      color: #05101d;
      font-weight: 700;
      cursor: pointer;
    }
    button.secondary {
      background: var(--panel-2);
      color: var(--text);
      border: 1px solid var(--border);
    }
    pre {
      background: #080d19;
      border: 1px solid var(--border);
      padding: 12px;
      border-radius: 10px;
      overflow-x: auto;
      color: var(--accent-2);
      font-size: 0.82rem;
    }
    .verify-banner {
      margin-top: 12px;
      padding: 10px 12px;
      border-radius: 9px;
      font-family: ui-monospace, monospace;
      font-size: 0.85rem;
    }
    .ok { background: rgba(52, 211, 153, 0.12); color: var(--accent-2); border: 1px solid rgba(52, 211, 153, 0.35); }
    .bad { background: rgba(248, 113, 113, 0.12); color: var(--err); border: 1px solid rgba(248, 113, 113, 0.35); }
  </style>
</head>
<body>
  <header>
    <div><strong>Master QR Gate</strong> — K2026244798 (<code>v6.0.0-demo1</code>)</div>
    <div>
      <a href="./index.html#home">Home</a> ·
      <a href="./index.html#founder">#founder</a> ·
      <a href="./index.html#qr">#qr</a> ·
      <a href="./world-3d.html">3D World</a> ·
      <a href="./smart-tv-multi-transport-stereo.html">Stereo</a> ·
      <a href="./signin.html">Sign In</a>
    </div>
  </header>

  <main>
    <section class="card gate-grid">
      <canvas id="masterQrCanvas" width="240" height="240" aria-label="Master QR Gate Code"></canvas>
      <div class="controls">
        <h1 style="margin-top:0;">Master QR Gate Builder</h1>

        <label for="routeSelect">Target V6 Route Preset</label>
        <select id="routeSelect">
          <option value="masterQr">Master QR Gate (./master-qr.html)</option>
          <option value="home">Master Home (./index.html#home)</option>
          <option value="founder">Founder Record (./index.html#founder)</option>
          <option value="qrHash">Home QR Hash (./index.html#qr)</option>
          <option value="world3d">3D World View (./world-3d.html)</option>
          <option value="stereo">3D Smart TV Stereo (./smart-tv-multi-transport-stereo.html)</option>
          <option value="signin">Sign In / Identity (./signin.html)</option>
        </select>

        <label for="gateInput">Gate Pass Token</label>
        <input id="gateInput" type="text" />

        <div class="btn-row">
          <button id="updateGateBtn">Build &amp; Save QR</button>
          <button class="secondary" id="copyPayloadBtn">Copy JSON</button>
          <button class="secondary" id="downloadPngBtn">Download PNG</button>
        </div>

        <pre id="payloadPreview"></pre>
      </div>
    </section>

    <section class="card">
      <h2 style="margin-top:0;">Gate Payload Verifier</h2>
      <p style="color:var(--muted);margin-top:0;">
        Paste or inspect a QR gate JSON payload to verify <code>K2026244798</code>, <code>v6.0.0-demo1</code>, <code>operating_demo: true</code>, and <code>DISABLED_NON_SETTLEMENT: true</code>.
      </p>
      <label for="verifyInput">Payload JSON</label>
      <textarea id="verifyInput"></textarea>
      <div class="btn-row">
        <button id="verifyBtn">Verify Payload</button>
        <button class="secondary" id="loadCurrentBtn">Load Active QR Payload</button>
      </div>
      <div id="verifyResult" class="verify-banner ok">Ready to verify.</div>
    </section>
  </main>

  <script src="./assets/qw-v6.js"></script>
  <script>
    (function () {
      let state = window.QWV6.loadState();
      const routeSelect = document.getElementById("routeSelect");
      const gateInput = document.getElementById("gateInput");
      const preview = document.getElementById("payloadPreview");
      const canvas = document.getElementById("masterQrCanvas");
      const verifyInput = document.getElementById("verifyInput");
      const verifyResult = document.getElementById("verifyResult");

      routeSelect.value = state.selectedRouteKey || "masterQr";
      gateInput.value = state.gateCode;

      function currentPayloadString() {
        return JSON.stringify(
          window.QWV6.buildGatePayload(state, routeSelect.value),
          null,
          2
        );
      }

      function refreshQr(syncVerifyBox) {
        const payloadText = currentPayloadString();
        preview.textContent = payloadText;
        window.QWV6.renderQrCanvas(canvas, payloadText);
        if (syncVerifyBox) {
          verifyInput.value = payloadText;
          runVerify(payloadText);
        }
      }

      function runVerify(text) {
        const res = window.QWV6.verifyGatePayload(text);
        if (res.valid) {
          verifyResult.className = "verify-banner ok";
          verifyResult.textContent = `VERIFIED — Entity ${res.parsed.entity} (${res.parsed.release}) | Route: ${res.parsed.route}`;
        } else {
          verifyResult.className = "verify-banner bad";
          verifyResult.textContent = `INVALID GATE — ${res.error || "Missing or mismatched required V6 demo/settlement flags"}`;
        }
      }

      document.getElementById("updateGateBtn").addEventListener("click", () => {
        const nextGate = gateInput.value.trim();
        if (!nextGate) return;
        state.gateCode = nextGate;
        state.selectedRouteKey = routeSelect.value;
        state = window.QWV6.saveState(state);
        refreshQr(true);
      });

      routeSelect.addEventListener("change", () => {
        state.selectedRouteKey = routeSelect.value;
        state = window.QWV6.saveState(state);
        refreshQr(true);
      });

      document.getElementById("copyPayloadBtn").addEventListener("click", () => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(currentPayloadString());
        }
      });

      document.getElementById("downloadPngBtn").addEventListener("click", () => {
        window.QWV6.downloadQrPng(canvas, `qw6-${routeSelect.value}-gate.png`);
      });

      document.getElementById("verifyBtn").addEventListener("click", () => {
        runVerify(verifyInput.value);
      });

      document.getElementById("loadCurrentBtn").addEventListener("click", () => {
        const text = currentPayloadString();
        verifyInput.value = text;
        runVerify(text);
      });

      refreshQr(true);
    })();
  </script>
</body>
</html>DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Quebec World V6 — Sign In / Identity</title>
  <style>
    :root {
      --bg: #070b14;
      --panel: #0e1627;
      --text: #eef4ff;
      --muted: #96a8c7;
      --accent: #38bdf8;
      --accent-2: #34d399;
      --border: rgba(148, 163, 184, 0.2);
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
    }
    header {
      background: var(--panel);
      border-bottom: 1px solid var(--border);
      padding: 14px 20px;
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
    }
    header a { color: var(--accent); text-decoration: none; font-weight: 600; }
    main { max-width: 640px; margin: 32px auto; padding: 0 20px 56px; }
    .card {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 24px;
    }
    label { display: block; margin-top: 14px; color: var(--muted); font-size: 0.9rem; }
    input, select {
      width: 100%;
      margin-top: 6px;
      padding: 10px 12px;
      border-radius: 9px;
      border: 1px solid var(--border);
      background: #080d19;
      color: var(--text);
      font-size: 1rem;
    }
    button {
      margin-top: 18px;
      padding: 11px 16px;
      border-radius: 9px;
      border: none;
      background: var(--accent);
      color: #05101d;
      font-weight: 700;
      cursor: pointer;
    }
    .status {
      margin-top: 16px;
      padding: 12px;
      border-radius: 10px;
      background: rgba(52, 211, 153, 0.1);
      border: 1px solid rgba(52, 211, 153, 0.35);
      color: var(--accent-2);
      font-size: 0.9rem;
    }
  </style>
</head>
<body>
  <header>
    <div><strong>Sign In / Identity</strong> — K2026244798</div>
    <div>
      <a href="./index.html#home">Home</a> ·
      <a href="./world-3d.html">3D World</a> ·
      <a href="./master-qr.html">QR Gate</a>
    </div>
  </header>

  <main>
    <div class="card">
      <h1 style="margin-top:0;">Operator Identity Pass</h1>
      <p style="color:var(--muted);">
        Local browser identity for <code>operating_demo: true</code> (<code>DISABLED_NON_SETTLEMENT: true</code>).
      </p>

      <form id="identityForm">
        <label for="opName">Operator Name</label>
        <input id="opName" type="text" required />

        <label for="opHandle">Handle</label>
        <input id="opHandle" type="text" required />

        <label for="opRole">Role</label>
        <select id="opRole">
          <option value="Research & Simulation Lead">Research &amp; Simulation Lead</option>
          <option value="3D Systems Assembler">3D Systems Assembler</option>
          <option value="Stereo Telemetry Observer">Stereo Telemetry Observer</option>
        </select>

        <button type="submit">Save Identity Pass</button>
      </form>

      <div id="statusBox" class="status"></div>
    </div>
  </main>

  <script src="./assets/qw-v6.js"></script>
  <script>
    (function () {
      let state = window.QWV6.loadState();
      const nameInput = document.getElementById("opName");
      const handleInput = document.getElementById("opHandle");
      const roleSelect = document.getElementById("opRole");
      const statusBox = document.getElementById("statusBox");

      function paint() {
        nameInput.value = state.operatorName;
        handleInput.value = state.operatorHandle;
        roleSelect.value = state.role;
        statusBox.textContent = `Active Demo Identity: ${state.operatorName} (${state.operatorHandle}) — ${state.role}`;
      }

      document.getElementById("identityForm").addEventListener("submit", (e) => {
        e.preventDefault();
        state.operatorName = nameInput.value.trim() || "Demo Operator";
        state.operatorHandle = handleInput.value.trim() || "@k2026244798-demo";
        state.role = roleSelect.value;
        state = window.QWV6.saveState(state);
        paint();
      });

      paint();
    })();
  </script>
</body>
</html>