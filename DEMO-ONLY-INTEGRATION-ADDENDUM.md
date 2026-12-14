<!<!DOCTYPE html><!DOCTYPE html>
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
    canvas {
      border-radius: 12px;
      background: #ffffff;
      flex-shrink: 0;
    }
    .controls { flex: 1; min-width: 280px; }
    label { display: block; margin-top: 12px; color: var(--muted); font-size: 0.9rem; }
    input, select {
      width: 100%;
      margin-top: 6px;
      padding: 10px 12px;
      border-radius: 9px;
      border: 1px solid var(--border);
      background: #080d19;
      color: var(--text);
      font-family: ui-monospace, monospace;
    }
    .btn-row { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 14px; }
    button, a.btn {
      padding: 10px 14px;
      border-radius: 9px;
      border: none;
      background: var(--accent);
      color: #05101d;
      font-weight: 700;
      font-size: 0.9rem;
      text-decoration: none;
      cursor: pointer;
      display: inline-block;
    }
    button.secondary, a.btn.secondary {
      background: var(--panel-2);
      color: var(--text);
      border: 1px solid var(--border);
    }
    .url-box {
      margin-top: 14px;
      padding: 12px;
      border-radius: 10px;
      background: #080d19;
      border: 1px solid var(--border);
      color: var(--accent-2);
      font-family: ui-monospace, monospace;
      font-size: 0.84rem;
      word-break: break-all;
    }
    .status-msg {
      margin-top: 10px;
      font-size: 0.85rem;
      color: var(--muted);
      min-height: 20px;
    }
  </style>
</head>
<body>
  <header>
    <div><strong>Master QR Gate</strong> — K2026244798 (<code>v6.0.0-demo1</code>)</div>
    <div>
      <a href="./index.html#home">Home</a> ·
      <a href="./world-3d.html">3D World</a> ·
      <a href="./smart-tv-multi-transport-stereo.html">Stereo</a> ·
      <a href="./qr-scanner.html">QR Scanner</a> ·
      <a href="./signin.html">Sign In</a>
    </div>
  </header>

  <main>
    <section class="card gate-grid">
      <canvas id="masterQrCanvas" width="260" height="260" aria-label="Scannable GitHub Pages Game QR Code"></canvas>
      <div class="controls">
        <h1 style="margin-top:0;">Client Game Launch QR</h1>
        <p style="color:var(--muted);margin-top:0;">
          Scan with any phone camera to open your live GitHub Pages game with the active gate token (Non-Settlement Demo).
        </p>

        <label for="baseUrlInput">Live GitHub Pages Base URL</label>
        <input id="baseUrlInput" type="url" placeholder="https://vumilegabelana-droid.github.io/Quebec-World-V6/" />

        <label for="routeSelect">Destination Page</label>
        <select id="routeSelect">
          <option value="world3d">3D World Game (world-3d.html)</option>
          <option value="home">Master Home (index.html#home)</option>
          <option value="stereo">3D Smart TV Stereo (smart-tv-multi-transport-stereo.html)</option>
          <option value="founder">Founder Record (index.html#founder)</option>
          <option value="signin">Sign In / Identity (signin.html)</option>
          <option value="masterQr">Master QR Gate (master-qr.html)</option>
        </select>

        <label for="gateInput">Client Gate Pass Token</label>
        <input id="gateInput" type="text" />

        <div class="btn-row">
          <button id="updateGateBtn" type="button">Generate Game QR</button>
          <a id="testLaunchLink" class="btn secondary" href="./world-3d.html" target="_blank" rel="noopener">Test Launch Link</a>
          <button class="secondary" id="copyUrlBtn" type="button">Copy Link</button>
          <button class="secondary" id="downloadPngBtn" type="button">Download QR PNG</button>
        </div>

        <div id="encodedUrlBox" class="url-box"></div>
        <div id="statusMsg" class="status-msg" role="status" aria-live="polite"></div>
      </div>
    </section>
  </main>

  <script src="https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js"></script>
  <script src="./assets/qw-v6.js"></script>
  <script>
    (function () {
      let state = window.QWV6.loadState();
      const baseUrlInput = document.getElementById("baseUrlInput");
      const routeSelect = document.getElementById("routeSelect");
      const gateInput = document.getElementById("gateInput");
      const canvas = document.getElementById("masterQrCanvas");
      const encodedUrlBox = document.getElementById("encodedUrlBox");
      const testLaunchLink = document.getElementById("testLaunchLink");
      const statusMsg = document.getElementById("status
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
    input, select {
      width: 100%;
      margin-top: 6px;
      padding: 10px 12px;
      border-radius: 9px;
      border: 1px solid var(--border);
      background: #080d19;
      color: var(--text);
      font-family: ui-monospace, monospace;
    }
    .btn-row { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 14px; }
    button, a.btn {
      padding: 10px 14px;
      border-radius: 9px;
      border: none;
      background: var(--accent);
      color: #05101d;
      font-weight: 700;
      font-size: 0.9rem;
      text-decoration: none;
      cursor: pointer;
      display: inline-block;
    }
    button.secondary, a.btn.secondary {
      background: var(--panel-2);
      color: var(--text);
      border: 1px solid var(--border);
    }
    .url-box {
      margin-top: 14px;
      padding: 12px;
      border-radius: 10px;
      background: #080d19;
      border: 1px solid var(--border);
      color: var(--accent-2);
      font-family: ui-monospace, monospace;
      font-size: 0.84rem;
      word-break: break-all;
    }
  </style>
</head>
<body>
  <header>
    <div><strong>Master QR Gate</strong> — K2026244798 (<code>v6.0.0-demo1</code>)</div>
    <div>
      <a href="./index.html#home">Home</a> ·
      <a href="./world-3d.html">3D World</a> ·
      <a href="./smart-tv-multi-transport-stereo.html">Stereo</a> ·
      <a href="./qr-scanner.html">QR Scanner</a> ·
      <a href="./signin.html">Sign In</a>
    </div>
  </header>

  <main>
    <section class="card gate-grid">
      <canvas id="masterQrCanvas" width="260" height="260" aria-label="Scannable GitHub Pages Game QR Code"></canvas>
      <div class="controls">
        <h1 style="margin-top:0;">Client Game Launch QR</h1>
        <p style="color:var(--muted);margin-top:0;">
          Scan with any phone camera to open your live GitHub Pages game with the active gate token.
        </p>

        <label for="baseUrlInput">Live GitHub Pages Base URL</label>
        <input id="baseUrlInput" type="url" placeholder="https://vumilegabelana-your-repo.github.io/your-repo/" />

        <label for="routeSelect">Destination Page</label>
        <select id="routeSelect">
          <option value="world3d">3D World Game (world-3d.html)</option>
          <option value="home">Master Home (index.html#home)</option>
          <option value="stereo">3D Smart TV Stereo (smart-tv-multi-transport-stereo.html)</option>
          <option value="founder">Founder Record (index.html#founder)</option>
          <option value="signin">Sign In / Identity (signin.html)</option>
          <option value="masterQr">Master QR Gate (master-qr.html)</option>
        </select>

        <label for="gateInput">Client Gate Pass Token</label>
        <input id="gateInput" type="text" />

        <div class="btn-row">
          <button id="updateGateBtn">Generate Game QR</button>
          <a id="testLaunchLink" class="btn secondary" href="./world-3d.html" target="_blank" rel="noopener">Test Launch Link</a>
          <button class="secondary" id="copyUrlBtn">Copy Link</button>
          <button class="secondary" id="downloadPngBtn">Download QR PNG</button>
        </div>

        <div id="encodedUrlBox" class="url-box"></div>
      </div>
    </section>
  </main>

  <script src="https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js"></script>
  <script src="./assets/qw-v6.js"></script>
  <script>
    (function () {
      let state = window.QWV6.loadState();
      const baseUrlInput = document.getElementById("baseUrlInput");
      const routeSelect = document.getElementById("routeSelect");
      const gateInput = document.getElementById("gateInput");
      const canvas = document.getElementById("masterQrCanvas");
      const encodedUrlBox = document.getElementById("encodedUrlBox");
      const testLaunchLink = document.getElementById("testLaunchLink");

      baseUrlInput.value = state.pagesBaseUrl;
      routeSelect.value = state.selectedRouteKey || "world3d";
      gateInput.value = state.gateCode;

      function refreshQr() {
        const launchUrl = window.QWV6.buildGameLaunchUrl(state, routeSelect.value);
        encodedUrlBox.textContent = launchUrl;
        testLaunchLink.href = launchUrl;
        window.QWV6.renderQrCanvas(canvas, launchUrl);
      }

      document.getElementById("updateGateBtn").addEventListener("click", () => {
        state.pagesBaseUrl = window.QWV6.normalizeBaseUrl(baseUrlInput.value);
        state.selectedRouteKey = routeSelect.value;
        state.gateCode = gateInput.value.trim() || "QW6-K2026244798-DEMO1-GATE";
        baseUrlInput.value = state.pagesBaseUrl;
        state = window.QWV6.saveState(state);
        refreshQr();
      });

      routeSelect.addEventListener("change", () => {
        state.selectedRouteKey = routeSelect.value;
        state = window.QWV6.saveState(state);
        refreshQr();
      });

      document.getElementById("copyUrlBtn").addEventListener("click", () => {
        const url = window.QWV6.buildGameLaunchUrl(state, routeSelect.value);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url);
        }
      });

      document.getElementById("downloadPngBtn").addEventListener("click", () => {
        window.QWV6.downloadQrPng(canvas, `qw6-${routeSelect.value}-launch-qr.png`);
      });

      refreshQr();
    })();
  </script>
</body>
</html>DOCTYPE html>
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