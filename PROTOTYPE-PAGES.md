<!DOCTYPE html>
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