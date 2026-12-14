<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Quebec World V6 — Master QR Gate</title>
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
    main {
      max-width: 820px;
      margin: 28px auto;
      padding: 0 20px 56px;
    }
    .card {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 24px;
      display: flex;
      flex-wrap: wrap;
      gap: 24px;
      align-items: center;
    }
    canvas { border-radius: 12px; background: #fff; }
    .controls { flex: 1; min-width: 260px; }
    input {
      width: 100%;
      margin-top: 8px;
      padding: 10px 12px;
      border-radius: 9px;
      border: 1px solid var(--border);
      background: #080d19;
      color: var(--text);
      font-family: ui-monospace, monospace;
    }
    button {
      margin-top: 12px;
      padding: 10px 14px;
      border-radius: 9px;
      border: none;
      background: var(--accent);
      color: #05101d;
      font-weight: 700;
      cursor: pointer;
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
  </style>
</head>
<body>
  <header>
    <div><strong>Master QR Gate</strong> — K2026244798 (<code>v6.0.0-demo1</code>)</div>
    <div>
      <a href="./index.html#home">Home</a> ·
      <a href="./index.html#qr">#qr</a> ·
      <a href="./world-3d.html">3D World</a> ·
      <a href="./signin.html">Sign In</a>
    </div>
  </header>

  <main>
    <div class="card">
      <canvas id="masterQrCanvas" width="230" height="230" aria-label="Master QR Gate Code"></canvas>
      <div class="controls">
        <h1 style="margin-top:0;">Master QR Gate</h1>
        <label for="gateInput">Gate Pass Token</label>
        <input id="gateInput" type="text" />
        <button id="updateGateBtn">Update &amp; Encode Gate</button>
        <pre id="payloadPreview"></pre>
      </div>
    </div>
  </main>

  <script src="./assets/qw-v6.js"></script>
  <script>
    (function () {
      let state = window.QWV6.loadState();
      const gateInput = document.getElementById("gateInput");
      const preview = document.getElementById("payloadPreview");
      const canvas = document.getElementById("masterQrCanvas");

      gateInput.value = state.gateCode;

      function refreshQr() {
        const payload = JSON.stringify({
          entity: window.QWV6.meta.entity,
          release: window.QWV6.meta.release,
          operating_demo: window.QWV6.meta.operating_demo,
          DISABLED_NON_SETTLEMENT: window.QWV6.meta.DISABLED_NON_SETTLEMENT,
          gateCode: state.gateCode,
          operator: state.operatorHandle
        }, null, 2);

        preview.textContent = payload;
        window.QWV6.renderQrCanvas(canvas, payload);
      }

      document.getElementById("updateGateBtn").addEventListener("click", () => {
        const nextVal = gateInput.value.trim();
        if (!nextVal) return;
        state.gateCode = nextVal;
        state = window.QWV6.saveState(state);
        refreshQr();
      });

      refreshQr();
    })();
  </script>
</body>
</html>