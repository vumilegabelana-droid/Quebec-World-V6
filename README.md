<!DOCTYPE html>      // === LOCAL NODE.JS GATEWAY (PORT 8787) BRIDGE WITH OFFLINE FALLBACK ===
      (function wireGateway8787() {
        const GATEWAY_BASE = "http://127.0.0.1:8787";
        const busBadge = document.getElementById("busStatusPill");
        const regBtn = document.getElementById("btnRegisterUnlock");
        const lockBtn = document.getElementById("btnLockGate");
        const resetBtn = document.getElementById("btnResetHub");

        function setBusLabel(text, ok) {
          if (!busBadge) return;
          busBadge.textContent = text;
          busBadge.className = ok ? "pill pill-emerald mono" : "pill mono";
        }

        async function postGateway(path, body) {
          const ctrl = new AbortController();
          const timer = setTimeout(() => ctrl.abort(), 1200);
          try {
            const resp = await fetch(`${GATEWAY_BASE}${path}`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(body || {}),
              signal: ctrl.signal
            });
            clearTimeout(timer);
            if (!resp.ok) return null;
            return await resp.json();
          } catch (_err) {
            clearTimeout(timer);
            return null;
          }
        }

        async function checkGatewayHealth() {
          const ctrl = new AbortController();
          const timer = setTimeout(() => ctrl.abort(), 1200);
          try {
            const resp = await fetch(`${GATEWAY_BASE}/health`, { signal: ctrl.signal });
            clearTimeout(timer);
            if (!resp.ok) {
              setBusLabel("Bus: Ready (Offline)", false);
              return false;
            }
            setBusLabel("Bus: 8787 Live", true);
            return true;
          } catch (_err) {
            clearTimeout(timer);
            setBusLabel("Bus: Ready (Offline)", false);
            return false;
          }
        }

        if (regBtn) {
          regBtn.addEventListener("click", async () => {
            const data = await postGateway("/api/qr/register", { config: state.config });
            if (data && data.ok && data.session) {
              state.gateUnlocked = true;
              state.session = data.session;
              saveState({ kind: "GATEWAY_8787_UNLOCKED", token: data.session.token });
              renderAll();
              setBusLabel("Bus: 8787 Synced", true);
              showToast(`Synced with 8787: ${data.session.token}`);
            }
          });
        }

        if (lockBtn) {
          lockBtn.addEventListener("click", async () => {
            const data = await postGateway("/api/qr/lock", {});
            if (data && data.ok) {
              setBusLabel("Bus: 8787 Locked", true);
            }
          });
        }

        if (resetBtn) {
          resetBtn.addEventListener("click", async () => {
            const data = await postGateway("/api/qr/reset", {});
            if (data && data.ok) {
              setBusLabel("Bus: 8787 Reset", true);
            }
          });
        }

        checkGatewayHealth().then((online) => {
          if (!online || typeof EventSource === "undefined") return;
          try {
            const es = new EventSource(`${GATEWAY_BASE}/api/qr/stream`);
            es.addEventListener("qr_update", (ev) => {
              try {
                const payload = JSON.parse(ev.data);
                if (typeof payload.gate_unlocked === "boolean") {
                  state.gateUnlocked = payload.gate_unlocked;
                }
                if (payload.session !== undefined) {
                  state.session = payload.session;
                }
                saveState({ kind: "SSE_8787_UPDATE" });
                renderAll();
                setBusLabel("Bus: 8787 SSE Live", true);
              } catch (_e) {
                // Ignore malformed SSE frame
              }
            });
            es.onerror = () => setBusLabel("Bus: Ready (Offline)", false);
          } catch (_err) {
            setBusLabel("Bus: Ready (Offline)", false);
          }
        });
      })();
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Quebec World V6 — Welcome, Features &amp; Guide</title>
  <style>
    :root {
      --bg: #060b16;
      --panel: #0d1628;
      --panel-2: #13213b;
      --border: #233658;
      --text: #f8fafc;
      --muted: #cbd5e1;
      --soft: #94a3b8;
      --sky: #38bdf8;
      --emerald: #34d399;
      --amber: #fbbf24;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.55;
    }
    header {
      position: sticky;
      top: 0;
      z-index: 20;
      background: rgba(6, 11, 22, 0.95);
      backdrop-filter: blur(8px);
      border-bottom: 1px solid var(--border);
      padding: 12px 16px;
    }
    .topbar {
      max-width: 1160px;
      margin: 0 auto;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .brand { font-weight: 800; font-size: 1.05rem; }
    .submeta { font-size: 0.78rem; color: var(--soft); margin-top: 2px; }
    .chip {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 999px;
      font-size: 0.72rem;
      font-weight: 700;
      border: 1px solid var(--border);
      background: var(--panel-2);
      color: var(--sky);
      margin-right: 6px;
    }
    .chip.demo { color: var(--amber); }
    nav { display: flex; flex-wrap: wrap; gap: 8px; }
    .nav-btn {
      background: var(--panel);
      color: var(--text);
      border: 1px solid var(--border);
      padding: 7px 12px;
      border-radius: 8px;
      cursor: pointer;
      font-size: 0.85rem;
      font-weight: 600;
    }
    .nav-btn.active {
      background: var(--sky);
      color: #04101d;
      border-color: var(--sky);
    }
    main {
      max-width: 1160px;
      margin: 20px auto 48px;
      padding: 0 16px;
    }
    .view { display: none; }
    .view.active { display: block; }
    .hero, .card {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 18px;
      margin-bottom: 16px;
    }
    .hero-top {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      justify-content: space-between;
      gap: 14px;
    }
    h1 { margin: 4px 0 8px; font-size: clamp(1.35rem, 2.5vw, 1.9rem); }
    h2 { margin: 0 0 8px; font-size: 1.12rem; }
    h3 { margin: 0 0 6px; font-size: 0.98rem; }
    p { margin: 0 0 10px; color: var(--muted); font-size: 0.92rem; }
    .actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
    .btn, a.btn {
      display: inline-block;
      background: var(--panel-2);
      color: var(--text);
      border: 1px solid var(--border);
      padding: 8px 13px;
      border-radius: 9px;
      text-decoration: none;
      font-size: 0.86rem;
      font-weight: 600;
      cursor: pointer;
    }
    .btn.primary {
      background: var(--sky);
      color: #04101d;
      border-color: var(--sky);
    }
    .btn.ok {
      background: var(--emerald);
      color: #041911;
      border-color: var(--emerald);
    }
    .grid-3 {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 14px;
    }
    .feature-tag {
      display: inline-block;
      font-size: 0.72rem;
      font-weight: 700;
      color: var(--emerald);
      background: rgba(52, 211, 153, 0.12);
      border: 1px solid rgba(52, 211, 153, 0.35);
      padding: 2px 8px;
      border-radius: 999px;
      margin-bottom: 8px;
    }
    .guide-steps {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 12px;
      margin-top: 10px;
    }
    .step-box {
      background: var(--panel-2);
      border: 1px solid var(--border);
      border-radius: 11px;
      padding: 12px;
    }
    .step-num {
      display: inline-block;
      width: 24px;
      height: 24px;
      line-height: 24px;
      text-align: center;
      border-radius: 999px;
      background: var(--sky);
      color: #04101d;
      font-weight: 800;
      font-size: 0.78rem;
      margin-bottom: 6px;
    }
    .help-answer {
      margin-top: 10px;
      background: var(--panel-2);
      border-left: 3px solid var(--emerald);
      border-radius: 8px;
      padding: 10px 12px;
      font-size: 0.88rem;
      color: var(--text);
    }
    .qr-box {
      background: #ffffff;
      color: #060b16;
      padding: 14px;
      border-radius: 12px;
      display: inline-block;
      margin: 10px 0;
    }
    pre {
      background: #040811;
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 10px;
      font-size: 0.78rem;
      color: #cbd5e1;
      overflow-x: auto;
      margin: 8px 0 0;
    }
    select {
      background: var(--panel-2);
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 7px 10px;
      font-size: 0.86rem;
      margin-right: 6px;
    }
  </style>
</head>
<body>
  <header>
    <div class="topbar">
      <div>
        <div class="brand">Quebec World V6</div>
        <div class="submeta">
          <span class="chip">Entity K2026244798</span>
          <span class="chip">v6.0.0-demo1</span>
          <span class="chip demo">Non-Settlement Simulation Demo</span>
          <span id="sastClock">SAST --:--:--</span>
        </div>
      </div>
      <nav aria-label="Main Sections">
        <button class="nav-btn active" data-route="home" onclick="setRoute('home')">Home &amp; Guide</button>
        <button class="nav-btn" data-route="founder" onclick="setRoute('founder')">Founder &amp; Architecture</button>
        <button class="nav-btn" data-route="qr" onclick="setRoute('qr')">Quick QR Pass</button>
      </nav>
    </div>
  </header>

  <main>
    <!-- #home -->
    <section id="view-home" class="view active">
      <div class="hero">
        <div class="hero-top">
          <div style="max-width:740px;">
            <span class="feature-tag">Built for Everyone • No App Install Required</span>
            <h1>Welcome to Quebec World V6 — Explore 3D Worlds, Districts &amp; Future Systems</h1>
            <p>
              This homepage is your starting point. Whether you are visiting for the first time, studying as a student or educator,
              testing on a phone or Smart TV, or reviewing our future prototypes, every button below has a clear label and guide.
            </p>
          </div>
          <div>
            <button class="btn ok" id="roleToggleBtn" onclick="toggleRole()">Viewing as: First-Time Visitor</button>
          </div>
        </div>

        <div id="roleTip" class="help-answer">
          <strong>Visitor Tip:</strong> Start with <strong>3D World Explorer</strong> to see the environment, or open <strong>Districts &amp; Islands Atlas</strong> to browse Jozi and the 54-island map at your own pace. Everything runs in safe simulation demo mode.
        </div>

        <div class="actions">
          <a class="btn primary" href="./world-3d.html">3D World Explorer (Interactive Map)</a>
          <a class="btn" href="./districts-atlas.html">Districts &amp; Islands Atlas (Jozi &amp; 54 Islands)</a>
          <a class="btn" href="./smart-tv-multi-transport-stereo.html">Smart TV &amp; Transport Hub</a>
          <a class="btn" href="./rd-environmental-telemetry.html">Future R&amp;D Lab (Clean Tech &amp; Telemetry)</a>
          <a class="btn" href="./junior-bizdev-division.html">Partnerships &amp; Licensing (BizDev)</a>
          <a class="btn" href="./signin.html">Guest / Demo Sign-In</a>
        </div>
      </div>

      <!-- Future Features Showcase -->
      <h2>Future Features &amp; What Each Label Means</h2>
      <div class="grid-3">
        <div class="card">
          <span class="feature-tag">Future 3D &amp; Spatial</span>
          <h3>3D World &amp; Multi-Transport</h3>
          <p>Explore cities, islands, transit corridors, and Smart TV stereo views directly in your web browser with future expansion toward multi-region worlds.</p>
          <a class="btn" href="./world-3d.html">Launch 3D World</a>
        </div>

        <div class="card">
          <span class="feature-tag">Future Clean Tech &amp; Robotics</span>
          <h3>R&amp;D Lab (Tracks RD11–RD19)</h3>
          <p>Preview future environmental and engineering concepts—such as OceanSort AI-01, RiverGuard AI, and Battery 29 microgrid telemetry—in a safe simulator.</p>
          <a class="btn" href="./rd-environmental-telemetry.html">Open R&amp;D Lab</a>
        </div>

        <div class="card">
          <span class="feature-tag">Future Access &amp; Economy Sandbox</span>
          <h3>QR Pass, BizDev &amp; Mobile View</h3>
          <p>Jump between devices using a local QR code, explore learner/partner workflows, or open the Founder Mobile view—all with non-settlement demo guardrails.</p>
          <a class="btn" href="./founder-mobile.html">Founder Mobile</a>
          <button class="btn" onclick="setRoute('qr')">Show QR Pass</button>
        </div>
      </div>

      <!-- Step-by-Step User Guide -->
      <div class="card" style="margin-top:16px;">
        <h2>Simple 4-Step Guide for Everyone</h2>
        <div class="guide-steps">
          <div class="step-box">
            <div class="step-num">1</div>
            <h3>Pick Your Starting View</h3>
            <p>Use plain-English buttons like <strong>3D World Explorer</strong> or <strong>Districts &amp; Islands Atlas</strong>. You can come back to this homepage anytime.</p>
          </div>
          <div class="step-box">
            <div class="step-num">2</div>
            <h3>Switch Between Views Easily</h3>
            <p>Use the top bar (<strong>Home &amp; Guide</strong>, <strong>Founder &amp; Architecture</strong>, <strong>Quick QR Pass</strong>) or your browser Back button without losing your place.</p>
          </div>
          <div class="step-box">
            <div class="step-num">3</div>
            <h3>Test Safely in Demo Mode</h3>
            <p>All numbers, credits, and telemetry readings in <code>v6.0.0-demo1</code> are simulation previews (<code>operating_demo: true</code>, <code>DISABLED_NON_SETTLEMENT: true</code>).</p>
          </div>
          <div class="step-box">
            <div class="step-num">4</div>
            <h3>Use Offline or Across Screens</h3>
            <p>Cached pages help on slow or local Wi-Fi connections, and <strong>Quick QR Pass</strong> helps you open sessions on another screen.</p>
          </div>
        </div>

        <div class="actions">
          <button class="btn" onclick="showGuideAnswer('where')">Where do I start first?</button>
          <button class="btn" onclick="showGuideAnswer('safe')">Is anything real money or billing?</button>
          <button class="btn" onclick="showGuideAnswer('tv')">Can I use a phone or Smart TV?</button>
        </div>
        <div id="guideAnswer" class="help-answer">
          <strong>Quick Help:</strong> Click any question button above to see a plain-language answer.
        </div>
      </div>
    </section>

    <!-- #founder -->
    <section id="view-founder" class="view">
      <div class="card">
        <h2>Founder &amp; System Architecture (#founder)</h2>
        <p>Focused on 3D world development, system architecture, local telemetry (<code>127.0.0.1:8787</code>), and manual <code>main</code> repository updates.</p>
        <span class="chip">CEO: Architecture &amp; 3D</span>
        <span class="chip">Commercial / Licensing / Tax: junior.gcaba@gmail.com</span>
        <span class="chip">Disclosures: junior.gcaba@gmail.com, skyndaba1212@gmail.com</span>
        <div class="actions">
          <a class="btn primary" href="./founder-mobile.html">Founder Mobile</a>
          <a class="btn" href="./junior-bizdev-division.html">Junior BizDev</a>
          <a class="btn" href="./rd-environmental-telemetry.html">R&amp;D Lab</a>
          <button class="btn" onclick="appendAudit('founder_guide_checked')">Log Check (811c9dc5)</button>
        </div>
        <pre id="auditBox"></pre>
      </div>
    </section>

    <!-- #qr -->
    <section id="view-qr" class="view">
      <div class="card">
        <h2>Quick QR Pass (#qr)</h2>
        <p>Generate a local demo QR pass for your device and network type with no third-party app required.</p>
        <div>
          <label>Device:
            <select id="qrDevice" onchange="renderQr()">
              <option value="Mobile">Mobile</option>
              <option value="Tablet">Tablet</option>
              <option value="Laptop">Laptop</option>
              <option value="SmartTV">Smart TV</option>
              <option value="Console">Console</option>
            </select>
          </label>
          <label>Network:
            <select id="qrTransport" onchange="renderQr()">
              <option value="Local Wi-Fi">Local Wi-Fi</option>
              <option value="Mobile Data">Mobile Data</option>
            </select>
          </label>
          <a class="btn" href="./master-qr.html">Full QR Studio</a>
        </div>
        <div class="qr-box">
          <canvas id="qrCanvas" width="170" height="170" aria-label="Quick QR Pass"></canvas>
        </div>
        <div id="qrPayload" class="submeta"></div>
      </div>
    </section>
  </main>

  <script>
    const ROUTES = ["home", "founder", "qr"];
    const ROLES = [
      ["First-Time Visitor", "<strong>Visitor Tip:</strong> Start with <strong>3D World Explorer</strong> to see the environment, or open <strong>Districts &amp; Islands Atlas</strong> to browse Jozi and the 54-island map at your own pace. Everything runs in safe simulation demo mode."],
      ["Student or Educator", "<strong>Learning Tip:</strong> Use <strong>Districts &amp; Islands Atlas</strong> and <strong>Future R&amp;D Lab</strong> to compare regions, clean-tech concepts, and telemetry pulses in a structured demo environment."],
      ["Partner or Team", "<strong>Team &amp; Partner Tip:</strong> Use <strong>Partnerships &amp; Licensing (BizDev)</strong> for commercial and licensing workflows, while architecture and 3D updates stay under the Founder &amp; Architecture view."]
    ];
    let roleIdx = 0;

    const AUDIT_KEY = "qw_v6_home_guide_audit";
    const channel = ("BroadcastChannel" in window) ? new BroadcastChannel("qw_v6_channel") : null;
    let logs = loadLogs();

    function loadLogs() {
      try {
        const raw = localStorage.getItem(AUDIT_KEY);
        return raw ? JSON.parse(raw) : ["[811c9dc5-0000] homepage guide ready (operating_demo=true, DISABLED_NON_SETTLEMENT=true)"];
      } catch {
        return ["[811c9dc5-0000] homepage guide ready"];
      }
    }

    function saveLogs() {
      try { localStorage.setItem(AUDIT_KEY, JSON.stringify(logs)); } catch {}
      if (channel) channel.postMessage({ logs });
    }

    if (channel) {
      channel.onmessage = (e) => {
        if (e.data && Array.isArray(e.data.logs)) {
          logs = e.data.logs;
          renderAudit();
        }
      };
    }

    function appendAudit(tag) {
      const clean = String(tag).replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, "[redacted]");
      const n = String(logs.length).padStart(4, "0");
      logs.unshift(`[811c9dc5-${n}] ${clean}`);
      logs = logs.slice(0, 12);
      saveLogs();
      renderAudit();
    }

    function renderAudit() {
      const el = document.getElementById("auditBox");
      if (el) el.textContent = logs.join("\n");
    }

    function toggleRole() {
      roleIdx = (roleIdx + 1) % ROLES.length;
      const [label, tip] = ROLES[roleIdx];
      document.getElementById("roleToggleBtn").textContent = "Viewing as: " + label;
      document.getElementById("roleTip").innerHTML = tip;
    }

    function showGuideAnswer(topic) {
      const box = document.getElementById("guideAnswer");
      if (topic === "where") {
        box.innerHTML = "<strong>Starting Order:</strong> Click <strong>3D World Explorer</strong> for the live visual scene, or <strong>Districts &amp; Islands Atlas</strong> for a clear map list of districts and islands.";
      } else if (topic === "safe") {
        box.innerHTML = "<strong>Safe Demo Mode:</strong> No—this release (<code>v6.0.0-demo1</code>) runs with <code>operating_demo: true</code> and <code>DISABLED_NON_SETTLEMENT: true</code>, so all balances and metrics are simulation previews only.";
      } else {
        box.innerHTML = "<strong>Phones &amp; Smart TVs:</strong> Yes—use <strong>Founder Mobile</strong> on phones, <strong>Smart TV &amp; Transport Hub</strong> for big-screen/media views, and <strong>Quick QR Pass</strong> to switch screens easily.";
      }
    }

    function getInitialRoute() {
      const hash = (window.location.hash || "").replace(/^#/, "").toLowerCase();
      return ROUTES.includes(hash) ? hash : "home";
    }

    function setRoute(route) {
      const target = ROUTES.includes(route) ? route : "home";
      ROUTES.forEach((r) => {
        document.getElementById("view-" + r).classList.toggle("active", r === target);
        document.querySelectorAll(`.nav-btn[data-route="${r}"]`).forEach((b) => {
          b.classList.toggle("active", r === target);
        });
      });
      if (window.location.hash !== "#" + target) {
        history.replaceState(null, "", "#" + target);
      }
    }

    function renderQr() {
      const device = document.getElementById("qrDevice").value;
      const transport = document.getElementById("qrTransport").value;
      const payload = `QWV6|K2026244798|v6.0.0-demo1|DEMO|${device}|${transport}`;
      document.getElementById("qrPayload").textContent = "Session Pass: " + payload;

      const canvas = document.getElementById("qrCanvas");
      const ctx = canvas.getContext("2d");
      const size = 21;
      const cell = Math.floor(canvas.width / size);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      let h = 2166136261 >>> 0;
      for (let i = 0; i < payload.length; i++) {
        h ^= payload.charCodeAt(i);
        h = Math.imul(h, 16777619) >>> 0;
      }

      const isFinder = (r, c) =>
        (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);

      ctx.fillStyle = "#060b16";
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          let dark = false;
          if (isFinder(r, c)) {
            const br = r < 7 ? r : r - (size - 7);
            const bc = c < 7 ? c : c - (size - 7);
            dark = br === 0 || br === 6 || bc === 0 || bc === 6 || (br >= 2 && br <= 4 && bc >= 2 && bc <= 4);
          } else {
            dark = (((h >>> ((r * size + c) % 24)) ^ (r * 13 + c * 7 + payload.length)) & 1) === 1;
          }
          if (dark) ctx.fillRect(c * cell, r * cell, cell, cell);
        }
      }
    }

    function tick() {
      const s = new Date().toLocaleTimeString("en-ZA", { timeZone: "Africa/Johannesburg", hour12: false });
      document.getElementById("sastClock").textContent = "SAST " + s;
    }

    window.addEventListener("hashchange", () => setRoute(getInitialRoute()));
    setRoute(getInitialRoute());
    renderQr();
    renderAudit();
    tick();
    setInterval(tick, 1000);
  </script>
</body>
</html><!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Jozi &amp; 54-Island District Navigator — Quebec World V6</title>
  <style>
    :root {
      --bg: #050a14;
      --surface: #0c1526;
      --surface-2: #122038;
      --surface-3: #182b4b;
      --border: #22385e;
      --border-bright: #38bdf8;
      --text: #f8fafc;
      --muted: #94a3b8;
      --sky: #38bdf8;
      --emerald: #34d399;
      --amber: #fbbf24;
      --rose: #fb7185;
      --violet: #a78bfa;
    }

    * {
      box-sizing: border-box;
    }

    html, body {
      margin: 0;
      padding: 0;
      min-height: 100%;
      background-color: var(--bg);
      color: var(--text);
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      line-height: 1.48;
      overflow-x: hidden;
    }

    .bg-mesh {
      background-image:
        radial-gradient(circle at 12% 8%, rgba(56, 189, 248, 0.12), transparent 36%),
        radial-gradient(circle at 88% 12%, rgba(52, 211, 153, 0.10), transparent 34%),
        linear-gradient(to right, rgba(34, 56, 94, 0.18) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(34, 56, 94, 0.18) 1px, transparent 1px);
      background-size: 100% 100%, 100% 100%, 36px 36px, 36px 36px;
    }

    .mono {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-variant-numeric: tabular-nums;
    }

    .container {
      max-width: 1440px;
      margin: 0 auto;
      padding: 14px 16px 40px;
    }

    /* Top Simulation Guardrail Strip */
    .guardrail-bar {
      background: rgba(251, 191, 36, 0.10);
      border: 1px solid rgba(251, 191, 36, 0.35);
      border-radius: 12px;
      padding: 8px 14px;
      margin-bottom: 12px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 0.78rem;
      color: #fde68a;
    }

    .pulse-dot {
      width: 8px;
      height: 8px;
      border-radius: 999px;
      background: var(--emerald);
      display: inline-block;
      box-shadow: 0 0 8px rgba(52, 211, 153, 0.8);
      animation: pulseAnim 2s infinite ease-in-out;
    }

    @keyframes pulseAnim {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.45; transform: scale(0.82); }
    }

    /* Sticky Top Governance Bar */
    header.gov-header {
      position: sticky;
      top: 0;
      z-index: 25;
      background: rgba(5, 10, 20, 0.94);
      backdrop-filter: blur(10px);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 14px 16px;
      margin-bottom: 16px;
    }

    .gov-top-row {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
    }

    .brand-block h1 {
      margin: 4px 0 4px;
      font-size: clamp(1.1rem, 2vw, 1.45rem);
      font-weight: 800;
      letter-spacing: -0.01em;
    }

    .brand-sub {
      font-size: 0.8rem;
      color: var(--muted);
    }

    .badges {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      align-items: center;
    }

    .badge {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 3px 9px;
      border-radius: 999px;
      font-size: 0.72rem;
      font-weight: 700;
      background: var(--surface-2);
      border: 1px solid var(--border);
      color: var(--sky);
    }

    .badge.ok {
      color: var(--emerald);
      border-color: rgba(52, 211, 153, 0.35);
      background: rgba(52, 211, 153, 0.10);
    }

    .badge.warn {
      color: var(--amber);
      border-color: rgba(251, 191, 36, 0.4);
      background: rgba(251, 191, 36, 0.12);
    }

    .clock-box {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 8px 12px;
      text-align: right;
    }

    .clock-time {
      font-size: 0.92rem;
      font-weight: 700;
      color: var(--emerald);
    }

    .clock-meta {
      font-size: 0.7rem;
      color: var(--muted);
    }

    .route-links {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 12px;
      padding-top: 12px;
      border-top: 1px solid rgba(34, 56, 94, 0.75);
    }

    .route-link {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 7px 11px;
      border-radius: 9px;
      background: var(--surface-2);
      border: 1px solid var(--border);
      color: var(--text);
      text-decoration: none;
      font-size: 0.78rem;
      font-weight: 600;
      transition: border-color 0.15s, background 0.15s, transform 0.15s;
    }

    .route-link:hover {
      border-color: var(--sky);
      background: var(--surface-3);
      transform: translateY(-1px);
    }

    .route-link.active-page {
      background: var(--sky);
      color: #04101f;
      border-color: var(--sky);
      font-weight: 700;
    }

    .gov-note {
      margin-top: 10px;
      background: rgba(18, 32, 56, 0.75);
      border: 1px solid rgba(56, 189, 248, 0.25);
      border-radius: 11px;
      padding: 9px 12px;
      font-size: 0.77rem;
      color: #cbd5e1;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 8px;
    }

    .gov-note strong {
      color: var(--sky);
    }

    /* Main Two-Column Workspace */
    .workspace {
      display: grid;
      grid-template-columns: minmax(0, 1.45fr) minmax(320px, 0.95fr);
      gap: 16px;
      align-items: start;
    }

    @media (max-width: 1024px) {
      .workspace {
        grid-template-columns: 1fr;
      }
    }

    .panel {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 16px;
      box-shadow: 0 12px 28px rgba(0, 0, 0, 0.28);
    }

    .panel + .panel {
      margin-top: 14px;
    }

    .panel-head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 12px;
      padding-bottom: 10px;
      border-bottom: 1px solid rgba(34, 56, 94, 0.7);
    }

    .panel-head h2 {
      margin: 0;
      font-size: 1rem;
      font-weight: 800;
    }

    .panel-head p {
      margin: 2px 0 0;
      font-size: 0.78rem;
      color: var(--muted);
    }

    /* Mode Switcher & Filters */
    .mode-tabs {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 12px;
    }

    .mode-btn {
      padding: 9px 14px;
      border-radius: 10px;
      border: 1px solid var(--border);
      background: var(--surface-2);
      color: var(--text);
      font-size: 0.82rem;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.15s;
    }

    .mode-btn.active {
      background: var(--sky);
      color: #04101f;
      border-color: var(--sky);
    }

    .controls-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(175px, 1fr));
      gap: 8px;
      margin-bottom: 12px;
    }

    input[type="text"],
    input[type="search"],
    select {
      width: 100%;
      padding: 8px 10px;
      border-radius: 9px;
      border: 1px solid var(--border);
      background: var(--surface-2);
      color: var(--text);
      font-size: 0.8rem;
    }

    input::placeholder {
      color: #64748b;
    }

    .sector-pills {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-bottom: 12px;
    }

    .sector-chip {
      padding: 5px 10px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--surface-2);
      color: var(--muted);
      font-size: 0.72rem;
      font-weight: 700;
      cursor: pointer;
    }

    .sector-chip.active {
      background: rgba(52, 211, 153, 0.16);
      border-color: var(--emerald);
      color: var(--emerald);
    }

    /* Cards Grid */
    .cards-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(235px, 1fr));
      gap: 10px;
      max-height: 620px;
      overflow-y: auto;
      padding-right: 4px;
    }

    .cards-grid::-webkit-scrollbar,
    .audit-scroll::-webkit-scrollbar {
      width: 6px;
    }

    .cards-grid::-webkit-scrollbar-track,
    .audit-scroll::-webkit-scrollbar-track {
      background: rgba(12, 21, 38, 0.6);
      border-radius: 999px;
    }

    .cards-grid::-webkit-scrollbar-thumb,
    .audit-scroll::-webkit-scrollbar-thumb {
      background: rgba(148, 163, 184, 0.35);
      border-radius: 999px;
    }

    .node-card {
      background: var(--surface-2);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 11px 12px;
      cursor: pointer;
      transition: border-color 0.15s, background 0.15s, transform 0.12s;
      text-align: left;
    }

    .node-card:hover {
      border-color: #64748b;
      background: var(--surface-3);
      transform: translateY(-1px);
    }

    .node-card.selected {
      border-color: var(--sky);
      background: rgba(56, 189, 248, 0.12);
      box-shadow: 0 0 0 1px rgba(56, 189, 248, 0.45);
    }

    .node-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 6px;
      font-size: 0.7rem;
      color: var(--muted);
      margin-bottom: 4px;
    }

    .node-code {
      color: var(--sky);
      font-weight: 700;
    }

    .node-title {
      font-size: 0.88rem;
      font-weight: 700;
      color: var(--text);
      margin-bottom: 4px;
    }

    .node-sector {
      font-size: 0.72rem;
      color: var(--emerald);
      font-weight: 600;
      margin-bottom: 6px;
    }

    .tag-row {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
      margin-bottom: 6px;
    }

    .mode-tag {
      font-size: 0.66rem;
      font-weight: 700;
      padding: 2px 6px;
      border-radius: 6px;
      background: rgba(15, 23, 42, 0.85);
      border: 1px solid rgba(148, 163, 184, 0.25);
      color: #e2e8f0;
    }

    .node-lease {
      font-size: 0.74rem;
      color: var(--amber);
      font-weight: 700;
    }

    /* Inspector & Dispatch Simulator */
    .inspector-box {
      background: var(--surface-2);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 12px;
      margin-bottom: 12px;
    }

    .inspector-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 8px;
      margin-bottom: 8px;
    }

    .inspector-title {
      margin: 0;
      font-size: 1rem;
      font-weight: 800;
    }

    .kv-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px;
      margin: 10px 0;
    }

    .kv-item {
      background: rgba(5, 10, 20, 0.65);
      border: 1px solid rgba(34, 56, 94, 0.85);
      border-radius: 9px;
      padding: 8px 10px;
    }

    .kv-label {
      display: block;
      font-size: 0.68rem;
      color: var(--muted);
      margin-bottom: 2px;
    }

    .kv-val {
      font-size: 0.82rem;
      font-weight: 700;
      color: var(--text);
    }

    .kv-val.sky { color: var(--sky); }
    .kv-val.emerald { color: var(--emerald); }
    .kv-val.amber { color: var(--amber); }

    .note-box {
      background: rgba(5, 10, 20, 0.55);
      border-left: 3px solid var(--sky);
      border-radius: 8px;
      padding: 8px 10px;
      font-size: 0.78rem;
      color: #cbd5e1;
      margin-top: 8px;
    }

    .dispatch-form {
      display: grid;
      gap: 8px;
      margin-top: 10px;
    }

    .btn-row {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    button.action-btn {
      padding: 9px 13px;
      border-radius: 10px;
      border: 1px solid var(--border);
      background: var(--surface-2);
      color: var(--text);
      font-size: 0.8rem;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.15s;
    }

    button.action-btn.primary {
      background: var(--emerald);
      color: #041911;
      border-color: var(--emerald);
    }

    button.action-btn.primary:hover {
      filter: brightness(1.06);
    }

    button.action-btn.sky {
      background: var(--sky);
      color: #04101f;
      border-color: var(--sky);
    }

    button.action-btn:hover {
      border-color: var(--sky);
    }

    .feedback-msg {
      min-height: 18px;
      font-size: 0.74rem;
      color: var(--emerald);
      margin-top: 4px;
    }

    /* Audit Log */
    .audit-scroll {
      max-height: 250px;
      overflow-y: auto;
      display: grid;
      gap: 6px;
    }

    .audit-entry {
      background: rgba(5, 10, 20, 0.78);
      border: 1px solid rgba(34, 56, 94, 0.85);
      border-radius: 9px;
      padding: 8px 10px;
      font-size: 0.73rem;
    }

    .audit-meta {
      display: flex;
      justify-content: space-between;
      gap: 8px;
      color: var(--sky);
      font-weight: 700;
      margin-bottom: 2px;
    }

    .audit-detail {
      color: #e2e8f0;
      word-break: break-word;
    }

    .audit-hash {
      color: var(--muted);
      font-size: 0.68rem;
      margin-top: 2px;
    }

    .sim-disclaimer {
      margin-top: 10px;
      font-size: 0.71rem;
      color: #fde68a;
      background: rgba(251, 191, 36, 0.08);
      border: 1px solid rgba(251, 191, 36, 0.25);
      border-radius: 9px;
      padding: 7px 10px;
    }
  </style>
</head>
<body class="bg-mesh">
  <div class="container">
    <!-- Top Non-Settlement Simulation Notice -->
    <div class="guardrail-bar mono">
      <span>
        <span class="pulse-dot"></span>
        NON-SETTLEMENT SIMULATION DEMO &bull; operating_demo: true &bull; DISABLED_NON_SETTLEMENT: true
      </span>
      <span>All QbC, ZAR, USD lease allocations &amp; coordinates are simulated demo figures only</span>
    </div>

    <!-- Top Governance Bar -->
    <header class="gov-header">
      <div class="gov-top-row">
        <div class="brand-block">
          <div class="badges">
            <span class="badge">Entity K2026244798</span>
            <span class="badge">Release v6.0.0-demo1</span>
            <span class="badge ok">operating_demo: true</span>
            <span class="badge warn">DISABLED_NON_SETTLEMENT: true</span>
          </div>
          <h1>Jozi &amp; 54-Island District Navigator — Quebec World V6</h1>
          <div class="brand-sub">
            Regional corridor atlas, 54-island/state sector catalog, and simulated dispatch telemetry (non-settlement).
          </div>
        </div>

        <div class="clock-box mono">
          <div id="sastClock" class="clock-time">SAST --:--:--</div>
          <div class="clock-meta">Audit Chain: 811c9dc5 (PII-scrubbed)</div>
        </div>
      </div>

      <!-- Navigation Links -->
      <nav class="route-links" aria-label="Quebec World V6 Navigation">
        <a class="route-link" href="./index.html#home">./index.html#home</a>
        <a class="route-link" href="./index.html#founder">./index.html#founder</a>
        <a class="route-link" href="./index.html#qr">./index.html#qr</a>
        <a class="route-link" href="./world-3d.html">./world-3d.html</a>
        <a class="route-link" href="./rd-environmental-telemetry.html">./rd-environmental-telemetry.html</a>
        <a class="route-link active-page" href="./districts-atlas.html">./districts-atlas.html</a>
      </nav>

      <!-- Clear Governance & Delegation Note -->
      <div class="gov-note">
        <div>
          <strong>CEO Scope:</strong> Covers system architecture &amp; 3D simulation only.
        </div>
        <div>
          <strong>Commercial, Licensing &amp; Tax:</strong> Delegated to <span class="mono">junior.gcaba@gmail.com</span>.
        </div>
        <div>
          <strong>Shareholder Disclosures:</strong> Routed to <span class="mono">junior.gcaba@gmail.com</span> &amp; <span class="mono">skyndaba1212@gmail.com</span>.
        </div>
      </div>
    </header>

    <!-- Workspace -->
    <div class="workspace">
      <!-- Left Column: District & Archipelago Navigator -->
      <section class="panel" aria-label="District and Archipelago Navigator">
        <div class="panel-head">
          <div>
            <h2>District &amp; Archipelago Navigator</h2>
            <p id="catalogSummary">Showing regional districts and 54-island simulation nodes (non-settlement demo).</p>
          </div>
          <span id="resultCount" class="badge mono">0 Nodes</span>
        </div>

        <!-- Two Region Modes -->
        <div class="mode-tabs" role="tablist" aria-label="Region Modes">
          <button id="modeJoziBtn" type="button" class="mode-btn active" role="tab" aria-selected="true">
            Jozi &amp; Regional Districts
          </button>
          <button id="mode54Btn" type="button" class="mode-btn" role="tab" aria-selected="false">
            54-Island / State Atlas
          </button>
        </div>

        <!-- Search & Transport Filter -->
        <div class="controls-grid">
          <input
            id="searchInput"
            type="search"
            placeholder="Search district, island, sector, or R&amp;D note..."
            aria-label="Search districts or islands"
          />
          <select id="transportFilter" aria-label="Filter by transport mode">
            <option value="ALL">All Transport Modes</option>
            <option value="Land">Land</option>
            <option value="Marine">Marine</option>
            <option value="Rail">Rail</option>
            <option value="Air">Air</option>
          </select>
        </div>

        <!-- Sector Filter Chips (Active in 54-Island Mode, plus quick view in Jozi mode) -->
        <div id="sectorFilterBar" class="sector-pills" aria-label="Sector Filters"></div>

        <!-- District / Island Cards Grid -->
        <div id="cardsGrid" class="cards-grid"></div>

        <div class="sim-disclaimer mono">
          DEMO NOTICE: operating_demo: true &bull; DISABLED_NON_SETTLEMENT: true. All QbC, ZAR, and USD lease allocations are simulated non-settlement figures for Entity K2026244798.
        </div>
      </section>

      <!-- Right Column: Interactive District Inspector, Dispatch Simulator & Audit Stream -->
      <div>
        <section class="panel" aria-label="Interactive District Inspector and Dispatch Simulator">
          <div class="panel-head">
            <div>
              <h2>District Inspector &amp; Dispatch Simulator</h2>
              <p>Inspect coordinates, transport links, NPC/faction count, and trigger a simulated pulse.</p>
            </div>
            <span id="inspectedCodeBadge" class="badge mono">---</span>
          </div>

          <div id="inspectorContent" class="inspector-box"></div>

          <form id="dispatchForm" class="dispatch-form">
            <label for="dispatchActionType" class="kv-label">Simulated Action &amp; Dispatch Note (PII auto-scrubbed)</label>
            <select id="dispatchActionType">
              <option value="INSPECTION_PULSE">Simulated Inspection Pulse (3D &amp; Corridor Check)</option>
              <option value="DESPATCH_UNIT">Simulated Despatch Unit (Non-Settlement Logistics)</option>
              <option value="TELEMETRY_PING">Simulated Telemetry Ping (127.0.0.1:8787 / RD Bridge)</option>
            </select>
            <input
              id="dispatchNoteInput"
              type="text"
              placeholder="Optional note (e.g. Check marine berth &amp; microgrid node status)"
            />
            <div class="btn-row">
              <button type="submit" class="action-btn primary">
                Trigger Inspection / Despatch Pulse
              </button>
              <button id="copyBriefBtn" type="button" class="action-btn sky">
                Copy Demo Brief
              </button>
            </div>
            <div id="dispatchFeedback" class="feedback-msg mono"></div>
          </form>
        </section>

        <section class="panel" aria-label="PII-Scrubbed Audit Stream">
          <div class="panel-head">
            <div>
              <h2>PII-Scrubbed Audit Stream (<span class="mono">811c9dc5</span>)</h2>
              <p>Synced across tabs via <span class="mono">localStorage</span> &amp; <span class="mono">BroadcastChannel</span>.</p>
            </div>
            <button id="verifyChainBtn" type="button" class="action-btn">Verify Chain</button>
          </div>
          <div id="auditStream" class="audit-scroll mono"></div>
        </section>
      </div>
    </div>
  </div>

  <script>
    (function () {
      "use strict";

      const STORAGE_KEY = "qw_v6_districts_atlas_v1";
      const CHANNEL_NAME = "qw_v6_districts_atlas_sync";
      const GENESIS_HASH = "811c9dc5";
      const ZAR_PER_QBC = 14.5;
      const USD_PER_QBC = 0.78;

      const SECTORS_54 = [
        "Southern Basin",
        "Eastern Rim",
        "Central Atolls",
        "Northern Ridge",
        "Western Shelf",
        "Orbital/Estuary Links"
      ];

      const JOZI_REGIONAL_NODES = [
        {
          id: "JZ-CBD-01",
          code: "JZ-01",
          name: "Johannesburg CBD",
          sector: "Gauteng Urban Core",
          coords: "26.2041° S, 28.0473° E • Elev 1,753m (Sim)",
          transport: ["Land", "Rail"],
          transportLinks: "Gautrain & Metro Rail Spine • Inner-City EV Transit Ring",
          qbcLease: 4800,
          factions: "Civic Grid Guild • Urban Mobility Corps • Learner/Educator Nodes",
          rdNote: "QW-V6-RD17 transit corridor & municipal telemetry simulation hub."
        },
        {
          id: "JZ-SND-02",
          code: "JZ-02",
          name: "Sandton Commercial Hub",
          sector: "Gauteng Innovation & Commercial Corridor",
          coords: "26.1076° S, 28.0567° E • Elev 1,620m (Sim)",
          transport: ["Land", "Rail", "Air"],
          transportLinks: "High-Speed Rail Link • Heliport & Regional Air Feeder • Fiber Ring",
          qbcLease: 6200,
          factions: "Commercial Simulation Desk • Enterprise Sandbox Partners",
          rdNote: "Commercial & licensing simulation showcase (non-settlement demo only)."
        },
        {
          id: "JZ-GLN-03",
          code: "JZ-03",
          name: "Glendale Industrial & Logistics",
          sector: "Megafactory & Assembly Corridor",
          coords: "26.1680° S, 28.1420° E • Elev 1,610m (Sim)",
          transport: ["Land", "Rail"],
          transportLinks: "Freight Rail Spur • Heavy Assembly Haulway • Battery 29 Microgrid Feeder",
          qbcLease: 7400,
          factions: "Megafactory Assembly Crew • 4-Vehicle Bay Ops • Smart Farm Robotics",
          rdNote: "QW-V6-RD15 Battery 29 microgrid & QW-V6-RD16 Megafactory 4-vehicle bay."
        },
        {
          id: "JZ-DBN-04",
          code: "JZ-04",
          name: "Durban Coastal & Port Corridor",
          sector: "Indian Ocean Marine & Estuary Gate",
          coords: "29.8587° S, 31.0218° E • Sea Level 0m (Sim)",
          transport: ["Marine", "Land", "Rail", "Air"],
          transportLinks: "Deepwater Berth 1–9 • Coastal Rail Trunk • Estuary Boom Channel",
          qbcLease: 6900,
          factions: "Estuary Recovery Fleet • Port Logistics Sim • Marine Telemetry Unit",
          rdNote: "QW-V6-RD11 OceanSort AI-01 & QW-V6-RD12 RiverGuard AI coastal testbed."
        },
        {
          id: "JZ-ARC-05",
          code: "JZ-10X",
          name: "10-Island Archipelago Sector",
          sector: "Coastal & Offshore Island Chain",
          coords: "30.4120° S, 31.8900° E • Offshore Sector (Sim)",
          transport: ["Marine", "Air"],
          transportLinks: "Hydrofoil Ferry Loop • Autonomous Skiff Lanes • Weather Relay",
          qbcLease: 5500,
          factions: "Archipelago Rangers • Coastal Microgrid Techs • Field Researchers",
          rdNote: "Offshore island relay, marine waste sorting, and microgrid islanding sim."
        }
      ];

      // Generate deterministic 54 simulated islands/states across 6 sectors
      function buildFiftyFourIslands() {
        const prefixes = [
          "Aethel", "Boreal", "Caldera", "Delta", "Eos", "Faro", "Gale", "Harbor", "Ion",
          "Jade", "Kestrel", "Lumen", "Maris", "Nereid", "Opal", "Pelago", "Quartz", "Rift",
          "Solis", "Tide", "Umbra", "Vesper", "Waverly", "Xeno", "Yara", "Zephyr", "Alba"
        ];
        const suffixes = ["Isle", "Atoll", "Key", "State", "Cove", "Sound", "Point", "Reach", "Bank"];
        const modeCombos = [
          ["Marine", "Air"],
          ["Marine", "Land"],
          ["Marine", "Rail", "Land"],
          ["Air", "Marine"],
          ["Marine"],
          ["Land", "Marine", "Air"]
        ];
        const rdNotes = [
          "QW-V6-RD11 coastal polymer & metal sorting telemetry node.",
          "QW-V6-RD12 river-to-sea debris containment & flow gauge.",
          "QW-V6-RD15 Battery 29 island microgrid load-balancing test.",
          "QW-V6-RD18 orbital & atmospheric telemetry relay station.",
          "QW-V6-RD19 TVET & university field-simulation waypoint.",
          "QW-V6-RD16 modular assembly & logistics staging island."
        ];

        const list = [];
        for (let i = 1; i <= 54; i++) {
          const sector = SECTORS_54[(i - 1) % SECTORS_54.length];
          const p = prefixes[(i * 7) % prefixes.length];
          const s = suffixes[(i * 3 + Math.floor(i / 6)) % suffixes.length];
          const numStr = String(i).padStart(2, "0");
          const modes = modeCombos[i % modeCombos.length];
          const qbcLease = 1800 + ((i * 370) % 6400);
          const latDeg = (18 + ((i * 1.37) % 19)).toFixed(2);
          const lonDeg = (16 + ((i * 2.19) % 24)).toFixed(2);
          const latHem = i % 2 === 0 ? "S" : "N";
          const lonHem = i % 3 === 0 ? "W" : "E";

          list.push({
            id: `ISL-${numStr}`,
            code: `ISL-${numStr}`,
            name: `${p} ${s} ${numStr}`,
            sector,
            coords: `${latDeg}° ${latHem}, ${lonDeg}° ${lonHem} • Sector Node #${numStr} (Sim)`,
            transport: modes,
            transportLinks: `${modes.join(" + ")} Feeder Grid • Local Wi-Fi / Mesh Relay`,
            qbcLease,
            factions: `Sector Wardens • ${sector} Sim Guild • Research Fellows`,
            rdNote: rdNotes[i % rdNotes.length]
          });
        }
        return list;
      }

      const ISLANDS_54 = buildFiftyFourIslands();

      function scrubPII(text) {
        return String(text || "")
          .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "[SCRUBBED_EMAIL]")
          .replace(/\b\+?\d[\d\s\-()]{6,}\b/g, "[SCRUBBED_NUM]")
          .replace(/\b\d{6,}\b/g, "[SCRUBBED_ID]")
          .trim();
      }

      function chainHash(prevHash, payload) {
        let h = 0x811c9dc5;
        const msg = `${prevHash}|${payload}`;
        for (let i = 0; i < msg.length; i++) {
          h ^= msg.charCodeAt(i);
          h = Math.imul(h, 0x01000193);
        }
        return (h >>> 0).toString(16).padStart(8, "0");
      }

      function formatSAST() {
        try {
          return (
            new Date().toLocaleTimeString("en-ZA", {
              timeZone: "Africa/Johannesburg",
              hour12: false,
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit"
            }) + " SAST"
          );
        } catch (_e) {
          return new Date().toTimeString().slice(0, 8) + " SAST";
        }
      }

      function escapeHtml(str) {
        return String(str)
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;");
      }

      function createInitialState() {
        const genesisHash = chainHash(GENESIS_HASH, "1|SYSTEM|DISTRICTS_ATLAS_INIT");
        return {
          mode: "jozi", // "jozi" | "islands54"
          search: "",
          transport: "ALL",
          sector: "ALL",
          selectedId: "JZ-CBD-01",
          audit: [
            {
              seq: 1,
              action: "ATLAS_GENESIS",
              detail: "Jozi & 54-Island District Navigator initialized (operating_demo: true, DISABLED_NON_SETTLEMENT: true).",
              time: "Genesis",
              prevHash: GENESIS_HASH,
              hash: genesisHash
            }
          ]
        };
      }

      let state = loadState();
      let channel = null;

      try {
        if ("BroadcastChannel" in window) {
          channel = new BroadcastChannel(CHANNEL_NAME);
          channel.onmessage = function (ev) {
            if (ev && ev.data && ev.data.type === "ATLAS_SYNC" && ev.data.state) {
              state = normalizeState(ev.data.state);
              renderAll(false);
            }
          };
        }
      } catch (_e) {
        channel = null;
      }

      function normalizeState(raw) {
        const base = createInitialState();
        if (!raw || typeof raw !== "object") return base;
        return {
          mode: raw.mode === "islands54" ? "islands54" : "jozi",
          search: typeof raw.search === "string" ? raw.search : "",
          transport: typeof raw.transport === "string" ? raw.transport : "ALL",
          sector: typeof raw.sector === "string" ? raw.sector : "ALL",
          selectedId: typeof raw.selectedId === "string" ? raw.selectedId : base.selectedId,
          audit: Array.isArray(raw.audit) && raw.audit.length ? raw.audit : base.audit
        };
      }

      function loadState() {
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          return raw ? normalizeState(JSON.parse(raw)) : createInitialState();
        } catch (_e) {
          return createInitialState();
        }
      }

      function saveState(broadcast) {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (_e) {
          // Ignore storage quota errors
        }
        if (broadcast && channel) {
          try {
            channel.postMessage({ type: "ATLAS_SYNC", state: state });
          } catch (_e) {
            // Ignore BroadcastChannel errors
          }
        }
      }

      function appendAudit(action, rawDetail) {
        const cleanDetail = scrubPII(rawDetail);
        const now = formatSAST();
        const latest = state.audit[0];
        const prevHash = latest ? latest.hash : GENESIS_HASH;
        const seq = (latest ? Number(latest.seq || 1) : 0) + 1;
        const hash = chainHash(prevHash, `${seq}|${action}|${cleanDetail}|${now}`);

        state.audit.unshift({
          seq,
          action: scrubPII(action),
          detail: cleanDetail,
          time: now,
          prevHash,
          hash
        });
        if (state.audit.length > 60) {
          state.audit.pop();
        }
      }

      function getPoolForMode() {
        return state.mode === "islands54" ? ISLANDS_54 : JOZI_REGIONAL_NODES;
      }

      function getFilteredNodes() {
        const pool = getPoolForMode();
        const q = state.search.trim().toLowerCase();

        return pool.filter((item) => {
          const matchesTransport =
            state.transport === "ALL" || item.transport.includes(state.transport);
          const matchesSector =
            state.mode !== "islands54" ||
            state.sector === "ALL" ||
            item.sector === state.sector;
          const matchesQuery =
            !q ||
            item.name.toLowerCase().includes(q) ||
            item.code.toLowerCase().includes(q) ||
            item.sector.toLowerCase().includes(q) ||
            item.rdNote.toLowerCase().includes(q) ||
            item.transport.some((m) => m.toLowerCase().includes(q));

          return matchesTransport && matchesSector && matchesQuery;
        });
      }

      function getSelectedNode(filteredNodes) {
        const allCombined = [...JOZI_REGIONAL_NODES, ...ISLANDS_54];
        const inFiltered = filteredNodes.find((n) => n.id === state.selectedId);
        if (inFiltered) return inFiltered;
        if (filteredNodes.length > 0) return filteredNodes[0];
        return allCombined.find((n) => n.id === state.selectedId) || JOZI_REGIONAL_NODES[0];
      }

      function renderSectorChips() {
        const bar = document.getElementById("sectorFilterBar");
        if (state.mode !== "islands54") {
          bar.innerHTML = `<span class="node-sector" style="margin:0;">Jozi &amp; Regional Corridors + 10-Island Archipelago Sector</span>`;
          return;
        }

        const chips = ["ALL", ...SECTORS_54];
        bar.innerHTML = chips
          .map((sec) => {
            const label = sec === "ALL" ? "All 6 Sectors (54)" : sec;
            const active = state.sector === sec ? "active" : "";
            return `<button type="button" class="sector-chip ${active}" data-sector="${escapeHtml(sec)}">${escapeHtml(label)}</button>`;
          })
          .join("");

        bar.querySelectorAll(".sector-chip").forEach((btn) => {
          btn.addEventListener("click", function () {
            state.sector = btn.getAttribute("data-sector") || "ALL";
            renderAll(true);
          });
        });
      }

      function renderCards(filteredNodes, selectedNode) {
        const grid = document.getElementById("cardsGrid");
        const countBadge = document.getElementById("resultCount");
        const summary = document.getElementById("catalogSummary");

        countBadge.textContent =
          state.mode === "islands54"
            ? `${filteredNodes.length} / 54 Islands`
            : `${filteredNodes.length} / 5 Districts`;

        summary.textContent =
          state.mode === "islands54"
            ? "54-Island / State Atlas across 6 sectors • Simulated QbC / ZAR lease allocations (non-settlement)."
            : "Jozi & Regional Districts (CBD, Sandton, Glendale, Durban, 10-Island Archipelago) • Non-settlement demo.";

        if (!filteredNodes.length) {
          grid.innerHTML = `<div class="node-card" style="grid-column:1/-1;cursor:default;">No districts or islands match the current search/filter criteria.</div>`;
          return;
        }

        grid.innerHTML = filteredNodes
          .map((item) => {
            const isSel = selectedNode && item.id === selectedNode.id;
            const zarDemo = Math.round(item.qbcLease * ZAR_PER_QBC).toLocaleString();
            const tagsHtml = item.transport
              .map((t) => `<span class="mode-tag">${escapeHtml(t)}</span>`)
              .join("");

            return `
              <button type="button" class="node-card ${isSel ? "selected" : ""}" data-node-id="${escapeHtml(item.id)}">
                <div class="node-top mono">
                  <span class="node-code">${escapeHtml(item.code)}</span>
                  <span>${escapeHtml(item.sector)}</span>
                </div>
                <div class="node-title">${escapeHtml(item.name)}</div>
                <div class="tag-row">${tagsHtml}</div>
                <div class="node-lease mono">
                  ${item.qbcLease.toLocaleString()} QbC &bull; R ${zarDemo} (demo)
                </div>
              </button>
            `;
          })
          .join("");

        grid.querySelectorAll(".node-card[data-node-id]").forEach((card) => {
          card.addEventListener("click", function () {
            const id = card.getAttribute("data-node-id");
            if (!id) return;
            state.selectedId = id;
            renderAll(true);
          });
        });
      }

      function renderInspector(node) {
        const badge = document.getElementById("inspectedCodeBadge");
        const box = document.getElementById("inspectorContent");
        badge.textContent = `${node.code} • DEMO`;

        const zarVal = Math.round(node.qbcLease * ZAR_PER_QBC).toLocaleString();
        const usdVal = Math.round(node.qbcLease * USD_PER_QBC).toLocaleString();

        box.innerHTML = `
          <div class="inspector-header">
            <div>
              <h3 class="inspector-title">${escapeHtml(node.name)}</h3>
              <div class="node-sector" style="margin:2px 0 0;">${escapeHtml(node.sector)}</div>
            </div>
            <span class="badge warn mono">NON-SETTLEMENT</span>
          </div>

          <div class="kv-grid mono">
            <div class="kv-item">
              <span class="kv-label">SIMULATED COORDINATES</span>
              <span class="kv-val sky">${escapeHtml(node.coords)}</span>
            </div>
            <div class="kv-item">
              <span class="kv-label">TRANSPORT MODES</span>
              <span class="kv-val emerald">${escapeHtml(node.transport.join(", "))}</span>
            </div>
            <div class="kv-item">
              <span class="kv-label">DEMO LEASE ALLOCATION</span>
              <span class="kv-val amber">${node.qbcLease.toLocaleString()} QbC</span>
            </div>
            <div class="kv-item">
              <span class="kv-label">SIMULATED ZAR / USD</span>
              <span class="kv-val">R ${zarVal} &bull; $${usdVal}</span>
            </div>
          </div>

          <div class="kv-item" style="margin-bottom:8px;">
            <span class="kv-label mono">TRANSPORT &amp; CORRIDOR LINKS</span>
            <span class="kv-val" style="font-size:0.78rem;font-weight:600;">${escapeHtml(node.transportLinks)}</span>
          </div>

          <div class="kv-item">
            <span class="kv-label mono">NPC / FACTION PRESENCE</span>
            <span class="kv-val" style="font-size:0.78rem;font-weight:600;">${escapeHtml(node.factions)}</span>
          </div>

          <div class="note-box">
            <strong>R&amp;D / District Note:</strong> ${escapeHtml(node.rdNote)}
          </div>
        `;
      }

      function renderAudit() {
        const listEl = document.getElementById("auditStream");
        listEl.innerHTML = state.audit
          .map(
            (entry) => `
            <div class="audit-entry">
              <div class="audit-meta">
                <span>#${entry.seq} ${escapeHtml(entry.action)}</span>
                <span>${escapeHtml(entry.time)}</span>
              </div>
              <div class="audit-detail">${escapeHtml(entry.detail)}</div>
              <div class="audit-hash">prev:${escapeHtml(entry.prevHash)} &rarr; hash:${escapeHtml(entry.hash)}</div>
            </div>
          `
          )
          .join("");
      }

      function renderAll(shouldSave) {
        const joziBtn = document.getElementById("modeJoziBtn");
        const i54Btn = document.getElementById("mode54Btn");

        joziBtn.classList.toggle("active", state.mode === "jozi");
        joziBtn.setAttribute("aria-selected", String(state.mode === "jozi"));
        i54Btn.classList.toggle("active", state.mode === "islands54");
        i54Btn.setAttribute("aria-selected", String(state.mode === "islands54"));

        document.getElementById("searchInput").value = state.search;
        document.getElementById("transportFilter").value = state.transport;

        renderSectorChips();
        const filtered = getFilteredNodes();
        const selected = getSelectedNode(filtered);
        if (selected) {
          state.selectedId = selected.id;
        }
        renderCards(filtered, selected);
        if (selected) {
          renderInspector(selected);
        }
        renderAudit();

        if (shouldSave) {
          saveState(true);
        }
      }

      function copyBriefText(text) {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
          navigator.clipboard
            .writeText(text)
            .then(function () {
              document.getElementById("dispatchFeedback").textContent =
                "Copied non-settlement district brief to clipboard.";
            })
            .catch(function () {
              fallbackCopy(text);
            });
        } else {
          fallbackCopy(text);
        }
      }

      function fallbackCopy(text) {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        let ok = false;
        try {
          ok = document.execCommand("copy");
        } catch (_e) {
          ok = false;
        }
        document.body.removeChild(ta);
        document.getElementById("dispatchFeedback").textContent = ok
          ? "Copied non-settlement district brief to clipboard."
          : "Clipboard blocked in browser context.";
      }

      // Wire Controls
      document.getElementById("modeJoziBtn").addEventListener("click", function () {
        state.mode = "jozi";
        state.sector = "ALL";
        state.selectedId = JOZI_REGIONAL_NODES[0].id;
        appendAudit("SWITCH_REGION_MODE", "Switched navigator to Jozi & Regional Districts.");
        renderAll(true);
      });

      document.getElementById("mode54Btn").addEventListener("click", function () {
        state.mode = "islands54";
        state.sector = "ALL";
        state.selectedId = ISLANDS_54[0].id;
        appendAudit("SWITCH_REGION_MODE", "Switched navigator to 54-Island / State Atlas.");
        renderAll(true);
      });

      document.getElementById("searchInput").addEventListener("input", function (ev) {
        state.search = ev.target.value || "";
        renderAll(true);
      });

      document.getElementById("transportFilter").addEventListener("change", function (ev) {
        state.transport = ev.target.value || "ALL";
        renderAll(true);
      });

      document.getElementById("dispatchForm").addEventListener("submit", function (ev) {
        ev.preventDefault();
        const filtered = getFilteredNodes();
        const node = getSelectedNode(filtered);
        const actionType = document.getElementById("dispatchActionType").value;
        const noteEl = document.getElementById("dispatchNoteInput");
        const cleanNote = scrubPII(noteEl.value);

        const summary = cleanNote
          ? `${actionType} @ ${node.code} (${node.name}) [${node.sector}] — "${cleanNote}" (non-settlement demo)`
          : `${actionType} @ ${node.code} (${node.name}) [${node.sector}] (non-settlement demo)`;

        appendAudit(actionType, summary);
        noteEl.value = "";
        document.getElementById("dispatchFeedback").textContent =
          `Logged ${actionType} for ${node.code} (${node.name}) into 811c9dc5 chain.`;
        renderAll(true);
      });

      document.getElementById("copyBriefBtn").addEventListener("click", function () {
        const filtered = getFilteredNodes();
        const node = getSelectedNode(filtered);
        const zarVal = Math.round(node.qbcLease * ZAR_PER_QBC).toLocaleString();
        const usdVal = Math.round(node.qbcLease * USD_PER_QBC).toLocaleString();
        const brief = [
          "QUEBEC WORLD V6 — DISTRICT / ISLAND DEMO BRIEF",
          "Entity: K2026244798 | Release: v6.0.0-demo1",
          "Mode: operating_demo: true | DISABLED_NON_SETTLEMENT: true",
          `Node: ${node.code} — ${node.name} (${node.sector})`,
          `Coordinates: ${node.coords}`,
          `Transport: ${node.transport.join(", ")} (${node.transportLinks})`,
          `Demo Allocation: ${node.qbcLease.toLocaleString()} QbC / R ${zarVal} / $${usdVal} (non-settlement)`,
          `Factions/NPCs: ${node.factions}`,
          `R&D Note: ${node.rdNote}`
        ].join("\n");
        copyBriefText(brief);
      });

      document.getElementById("verifyChainBtn").addEventListener("click", function () {
        const chronological = [...state.audit].reverse();
        let expectedPrev = GENESIS_HASH;
        let valid = true;

        for (let i = 0; i < chronological.length; i++) {
          const item = chronological[i];
          if (item.prevHash !== expectedPrev) {
            valid = false;
            break;
          }
          const recomputed = chainHash(item.prevHash, `${item.seq}|${item.action}|${item.detail}|${item.time}`);
          if (item.hash !== recomputed) {
            valid = false;
            break;
          }
          expectedPrev = item.hash;
        }

        appendAudit(
          "VERIFY_CHAIN",
          valid
            ? `Verified ${state.audit.length} audit entries anchored to ${GENESIS_HASH} (PII-scrubbed).`
            : "Chain integrity check flagged a mismatch."
        );
        document.getElementById("dispatchFeedback").textContent = valid
          ? `811c9dc5 audit chain verified (${state.audit.length} entries).`
          : "Chain mismatch detected.";
        renderAll(true);
      });

      function tickClock() {
        const clockEl = document.getElementById("sastClock");
        if (clockEl) {
          clockEl.textContent = "SAST " + formatSAST();
        }
      }

      tickClock();
      setInterval(tickClock, 1000);
      renderAll(false);
    })();
  </script>
</body>
</html>name: Quebec World V6 Main Verification

on:
  push:
    branches: [main]
  workflow_dispatch:

jobs:
  verify-v6-structure:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout main
        uses: actions/checkout@v4

      - name: Verify required routes and docs exist
        run: |
          for file in \
            README.md \
            index.html \
            founder-mobile.html \
            junior-bizdev-division.html \
            smart-tv-multi-transport-stereo.html \
            world-3d.html \
            master-qr.html \
            signin.html \
            LAUNCH_COMMUNICATION_PLAN.md \
            TIA_TVET_PILOT_BRIEF.md \
  const CORE_ASSETS = [
  "./",
  "./index.html",
  "./founder-mobile.html",
  "./junior-bizdev-division.html",
  "./smart-tv-multi-transport-stereo.html",
  "./world-3d.html",
  "./master-qr.html",
  "./signin.html",
  "./rd-environmental-telemetry.html"
];          GOVERNANCE_AND_DISCLOSURE_REGISTER.md; do
            if [ ! -f "$file" ]; then
              echo "MISSING: $file"
              exit 1
            fi
            echo "OK: $file"
          done

      - name: Ensure README.md contains no raw HTML tags
        run: |
          if grep -nE "<(html|head|body|script|style)" README.md; then
            echo "FAIL: Raw HTML detected in README.md"
            exit 1
          fi
          echo "PASS: README.md is clean Markdown"

      - name: Verify demo guardrails and entity markers
        run: |
          for html in index.html founder-mobile.html junior-bizdev-division.html smart-tv-multi-transport-stereo.html world-3d.html master-qr.html signin.html; do
            grep -q "K2026244798" "$html" || { echo "Missing entity in $html"; exit 1; }
            grep -q "operating_demo: true" "$html" || { echo "Missing operating_demo in $html"; exit 1; }
            grep -q "DISABLED_NON_SETTLEMENT: true" "$html" || { echo "Missing DISABLED_NON_SETTLEMENT in $html"; exit 1; }
          done
          echo "PASS: All HTML views enforce Entity K2026244798 and non-settlement demo guardrails"<!DOCTYPE html><!DOCTYPE html># Quebec World V6const CACHE_NAME = "quebec-world-v6-demo1-cache";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./founder-mobile.html",
  "./junior-bizdev-division.html",
  "./smart-tv-multi-transport-stereo.html",
  "./world-3d.html",
  "./master-qr.html",
  "./signin.html"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});

**Entity:** K2026244798 | **Release:** `v6.0.0-demo1` | **Mode:** `operating_demo: true` (`DISABLED_NON_SETTLEMENT: true`)

Browser-based 3D open-world, research, assembly, and economic simulation hub for **Quebec World V6**, structured for manual repository updates on `main` and GitHub Pages hosting.

## Key Routes & Files
- **Master GitHub Home (`#home`, `#founder`, `#qr`):** [`./index.html`](./index.html)
- **3D Smart TV & Multi-Transport Stereo:** [`./smart-tv-multi-transport-stereo.html`](./smart-tv-multi-transport-stereo.html)
- **3D World View:** [`./world-3d.html`](./world-3d.html)
- **Sign In / Identity:** [`./signin.html`](./signin.html)
- **Master QR Gate:** [`./master-qr.html`](./master-qr.html)

## Live GitHub Pages URL
- `https://vumilegabelana-droid.github.io/Quebec-World-V6/`
- `https://vumilegabelana-droid.github.io/Quebec-World-V6/smart-tv-multi-transport-stereo.html`

## Governance & Demo Scope
- This release operates in non-settlement simulation demo mode (`v6.0.0-demo1`).
- Executive architecture and 3D development sit with the CEO; commercial work, licensing, and tax compliance are delegated to `junior.gcaba@gmail.com`, with shareholder disclosures routed to `junior.gcaba@gmail.com` and `skyndaba1212@gmail.com`.
<html lang="en" class="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Quebec World V6 — Level 10 Master Command Home (K2026244798)</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <script>
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          fontFamily: {
            sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
            mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
          },
          colors: {
            space: '#060b16',
            panel: '#0f172a',
            panelAlt: '#1e293b',
            skyAccent: '#38bdf8',
            emeraldAccent: '#10b981',
          },
        },
      },
    };
  </script>
  <style>
    * {
      box-sizing: border-box;
    }
    html, body {
      margin: 0;
      padding: 0;
      background-color: #060b16;
      color: #f8fafc;
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
      overflow-x: hidden;
    }
    .font-mono {
      font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
    }
    ::-webkit-scrollbar {
      width: 7px;
      height: 7px;
    }
    ::-webkit-scrollbar-track {
      background: rgba(15, 23, 42, 0.7);
      border-radius: 9999px;
    }
    ::-webkit-scrollbar-thumb {
      background: rgba(148, 163, 184, 0.28);
      border-radius: 9999px;
    }
    ::-webkit-scrollbar-thumb:hover {
      background: rgba(56, 189, 248, 0.55);
    }
    .cmd-grid-bg {
      background-image:
        radial-gradient(circle at 12% 8%, rgba(56, 189, 248, 0.12), transparent 36%),
        radial-gradient(circle at 88% 12%, rgba(16, 185, 129, 0.10), transparent 34%),
        linear-gradient(to right, rgba(30, 41, 59, 0.30) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(30, 41, 59, 0.30) 1px, transparent 1px);
      background-size: 100% 100%, 100% 100%, 42px 42px, 42px 42px;
    }
    @keyframes pulseDot {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.4; transform: scale(0.84); }
    }
    .pulse-dot {
      animation: pulseDot 2s infinite ease-in-out;
    }
  </style>
</head>
<body class="cmd-grid-bg min-h-screen text-slate-100 antialiased selection:bg-sky-400/30 selection:text-sky-200">
  <div id="app" class="min-h-screen flex flex-col">
<!DOCTYPE html><!DOCTYPE html>
<html lang="en" class="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Quebec World V6 — Junior Business Development Division</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <script>
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          fontFamily: {
            sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
            mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
          },
          colors: {
            voidbg: '#060b16',
            cardbg: '#0f172a',
            cardalt: '#162036',
          },
        },
      },
    };
  </script>
  <style>
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      background-color: #060b16;
      color: #f8fafc;
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
      overflow-x: hidden;
    }
    .font-mono {
      font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
    }
    .bizdev-grid {
      background-image:
        radial-gradient(circle at 12% 6%, rgba(56, 189, 248, 0.13), transparent 36%),
        radial-gradient(circle at 88% 10%, rgba(16, 185, 129, 0.11), transparent 34%),
        linear-gradient(to right, rgba(30, 41, 59, 0.22) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(30, 41, 59, 0.22) 1px, transparent 1px);
      background-size: 100% 100%, 100% 100%, 40px 40px, 40px 40px;
    }
    ::-webkit-scrollbar { width: 7px; height: 7px; }
    ::-webkit-scrollbar-track { background: rgba(15, 23, 42, 0.78); border-radius: 9999px; }
    ::-webkit-scrollbar-thumb { background: rgba(148, 163, 184, 0.34); border-radius: 9999px; }
    ::-webkit-scrollbar-thumb:hover { background: rgba(56, 189, 248, 0.58); }
    @keyframes pulseDot {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.42; transform: scale(0.84); }
    }
    .pulse-dot { animation: pulseDot 2s infinite ease-in-out; }
    input[type="range"] { accent-color: #38bdf8; }
  </style>
</head>
<body class="bizdev-grid min-h-screen text-slate-100 antialiased selection:bg-sky-400/30 selection:text-sky-200">
  <div id="app" class="min-h-screen flex flex-col">

    <!-- ===================================================================== -->
    <!-- NON-SETTLEMENT DEMO GUARDRAIL BANNER                                 -->
    <!-- ===================================================================== -->
    <div class="bg-amber-500/12 border-b border-amber-400/35 px-3 sm:px-6 py-1.5 text-[11px] font-mono text-amber-200">
      <div class="max-w-[1680px] mx-auto flex flex-wrap items-center justify-between gap-2">
        <span class="inline-flex items-center gap-2 font-semibold">
          <span class="w-2 h-2 rounded-full bg-amber-400 pulse-dot"></span>
          NON-SETTLEMENT SIMULATION DEMO &bull; operating_demo: true &bull; DISABLED_NON_SETTLEMENT: true
        </span>
        <span class="text-amber-300/90">
          Entity <strong class="text-white">K2026244798</strong> &bull; Release <strong class="text-sky-300">v6.0.0-demo1</strong> &bull; QbC / ZAR / USD figures are simulated demo models only.
        </span>
      </div>
    </div>

    <!-- ===================================================================== -->
    <!-- STICKY TOP NAVIGATION & SAST CLOCK                                    -->
    <!-- ===================================================================== -->
    <header class="sticky top-0 z-30 border-b border-slate-800/95 bg-[#060b16]/95 backdrop-blur-xl">
      <div class="max-w-[1680px] mx-auto px-3 sm:px-6 py-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400/25 via-[#0f172a] to-sky-400/25 border border-emerald-400/40 flex items-center justify-center shrink-0">
            <svg class="w-5 h-5 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">
              <path d="M3 17L9 11L13 15L21 7" />
              <path d="M15 7H21V13" />
            </svg>
          </div>
          <div>
            <div class="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span class="text-sm sm:text-base font-extrabold tracking-wider text-white uppercase">
                Junior Business Development Division
              </span>
              <span class="px-2 py-0.5 rounded-md text-[10px] sm:text-[11px] font-mono font-bold bg-sky-400/15 text-sky-300 border border-sky-400/35">
                K2026244798
              </span>
              <span class="px-2 py-0.5 rounded-md text-[10px] sm:text-[11px] font-mono font-bold bg-slate-800 text-slate-200 border border-slate-700">
                v6.0.0-demo1
              </span>
              <span class="px-2 py-0.5 rounded-md text-[10px] sm:text-[11px] font-mono font-bold bg-emerald-400/15 text-emerald-300 border border-emerald-400/35">
                operating_demo: true
              </span>
              <span class="px-2 py-0.5 rounded-md text-[10px] sm:text-[11px] font-mono font-bold bg-amber-500/15 text-amber-300 border border-amber-400/35">
                DISABLED_NON_SETTLEMENT: true
              </span>
            </div>
            <div class="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-slate-400 font-mono mt-0.5">
              <span>Quebec World V6</span>
              <span>&bull;</span>
              <a href="./index.html#home" class="text-sky-300 hover:text-sky-200 underline underline-offset-2">./index.html#home</a>
              <span>&bull;</span>
              <a href="./index.html#founder" class="text-sky-300 hover:text-sky-200 underline underline-offset-2">./index.html#founder</a>
            </div>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <button
            id="reset-demo-btn"
            type="button"
            class="px-3 py-1.5 rounded-xl text-xs font-mono font-bold bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/35 transition"
          >
            Reset Demo State
          </button>
          <div class="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0f172a] border border-slate-800 font-mono text-xs">
            <span class="w-2 h-2 rounded-full bg-emerald-400 pulse-dot"></span>
            <span id="live-sast-clock" class="text-slate-100 font-semibold tabular-nums">--:--:-- SAST</span>
          </div>
        </div>
      </div>

      <!-- Status Banner -->
      <div id="status-banner" class="hidden border-t border-sky-400/30 bg-sky-500/10 px-3 sm:px-6 py-2">
        <div class="max-w-[1680px] mx-auto flex items-center justify-between gap-3 text-xs font-mono text-sky-200">
          <span id="status-banner-text"></span>
          <button id="status-banner-close" type="button" class="text-sky-300 hover:text-white px-1.5">&times;</button>
        </div>
      </div>
    </header>

    <!-- ===================================================================== -->
    <!-- MAIN WORKSPACE                                                        -->
    <!-- ===================================================================== -->
    <main class="flex-1 max-w-[1680px] w-full mx-auto px-3 sm:px-6 py-5 sm:py-6 space-y-6">

      <!-- =================================================================== -->
      <!-- 1. GOVERNANCE & ROLE BOUNDARIES                                     -->
      <!-- =================================================================== -->
      <section aria-label="Governance and Role Boundaries" class="rounded-2xl bg-[#0f172a]/95 border border-slate-800 p-4 sm:p-5 shadow-xl space-y-4">
        <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 border-b border-slate-800 pb-3">
          <div>
            <span class="text-[10px] font-mono uppercase tracking-wider text-sky-400 font-bold">
              Entity K2026244798 &bull; Divisional Charter &amp; Routing Guardrails
            </span>
            <h1 class="text-lg sm:text-2xl font-extrabold text-white tracking-tight mt-0.5">
              Governance &amp; Role Boundaries — Junior Business Development
            </h1>
          </div>
          <span class="px-3 py-1 rounded-xl text-[11px] font-mono font-bold bg-amber-500/15 text-amber-300 border border-amber-400/35 self-start lg:self-auto">
            DEMO SIMULATION ONLY &bull; NO LIVE SETTLEMENT
          </span>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 text-xs">
          <!-- CEO Scope -->
          <div class="lg:col-span-4 rounded-xl bg-[#060b16] border border-sky-400/30 p-4 space-y-2">
            <div class="flex items-center justify-between">
              <span class="px-2 py-0.5 rounded text-[10px] font-mono font-extrabold bg-sky-400/15 text-sky-300 border border-sky-400/30">
                CEO SCOPE
              </span>
              <span class="text-[11px] font-mono text-slate-400">Technical &amp; World</span>
            </div>
            <h2 class="text-sm font-extrabold text-white">3D Development &amp; System Architecture</h2>
            <p class="text-slate-300 leading-relaxed">
              Covers 3D world construction, Megafactory / Smart Farm / 4-vehicle assembly scenes, Smart TV &amp; Multi-Transport Stereo architecture, local gateway topology (<code class="text-sky-300">127.0.0.1:8787</code>), and core V6 simulation rules.
            </p>
          </div>

          <!-- Junior Business Development Scope -->
          <div class="lg:col-span-4 rounded-xl bg-[#060b16] border border-emerald-400/30 p-4 space-y-2">
            <div class="flex items-center justify-between">
              <span class="px-2 py-0.5 rounded text-[10px] font-mono font-extrabold bg-emerald-400/15 text-emerald-300 border border-emerald-400/30">
                JUNIOR BIZDEV SCOPE
              </span>
              <span class="text-[11px] font-mono text-emerald-300">Commercial &amp; Pipeline</span>
            </div>
            <h2 class="text-sm font-extrabold text-white">Outreach, Pipeline, Packages &amp; Compliance Checks</h2>
            <p class="text-slate-300 leading-relaxed">
              Covers structured commercial outreach, partnership &amp; institutional/TVET/TIA pipeline tracking, non-settlement licensing package simulations, and simulated tax/compliance checklist items.
            </p>
          </div>

          <!-- Disclosure Routing Awareness -->
          <div class="lg:col-span-4 rounded-xl bg-[#060b16] border border-amber-400/35 p-4 space-y-2">
            <div class="flex items-center justify-between">
              <span class="px-2 py-0.5 rounded text-[10px] font-mono font-extrabold bg-amber-400/15 text-amber-300 border border-amber-400/35">
                DISCLOSURE ROUTING
              </span>
              <span class="text-[11px] font-mono text-amber-300">PII-Scrubbed Logs</span>
            </div>
            <h2 class="text-sm font-extrabold text-white">Designated Commercial &amp; Disclosure Contacts</h2>
            <p class="text-slate-300 leading-relaxed">
              Commercial, licensing, and tax/compliance items are routed to <strong class="text-sky-300 font-mono">junior.gcaba@gmail.com</strong>, with formal disclosure packets routed to <strong class="text-sky-300 font-mono">junior.gcaba@gmail.com</strong> and <strong class="text-emerald-300 font-mono">skyndaba1212@gmail.com</strong>. Raw sensitive records are never exposed or stored in plain form.
            </p>
          </div>
        </div>
      </section>

      <!-- =================================================================== -->
      <!-- 2. COMMERCIAL & PARTNERSHIP PIPELINE BOARD                          -->
      <!-- =================================================================== -->
      <section aria-label="Commercial and Partnership Pipeline Board" class="rounded-2xl bg-[#0f172a]/95 border border-slate-800 p-4 sm:p-5 shadow-xl space-y-4">
        <div class="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3 border-b border-slate-800 pb-3">
          <div>
            <h2 class="text-sm sm:text-base font-extrabold uppercase tracking-wider text-white">
              Commercial &amp; Partnership Pipeline Board
            </h2>
            <p class="text-xs text-slate-400 mt-0.5">
              Track non-settlement demo partnerships across five stages &bull; Filter by stage or category &bull; Add leads or advance stages.
            </p>
          </div>

          <!-- Filters -->
          <div class="flex flex-wrap items-center gap-2 text-xs font-mono">
            <label for="filter-stage" class="text-slate-400">Stage:</label>
            <select id="filter-stage" class="px-2.5 py-1.5 rounded-lg bg-[#060b16] border border-slate-700 text-white">
              <option value="ALL">All Stages</option>
            </select>
            <label for="filter-category" class="text-slate-400">Category:</label>
            <select id="filter-category" class="px-2.5 py-1.5 rounded-lg bg-[#060b16] border border-slate-700 text-white">
              <option value="ALL">All Categories</option>
              <option value="Commercial">Commercial</option>
              <option value="Licensing">Licensing</option>
              <option value="Tax & Compliance">Tax &amp; Compliance</option>
              <option value="Institutional/TIA/University">Institutional/TIA/University</option>
            </select>
          </div>
        </div>

        <!-- Add Partnership / Deal Lead Form -->
        <form id="add-lead-form" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 p-3.5 rounded-xl bg-[#060b16] border border-slate-800 text-xs font-mono">
          <input
            id="lead-org"
            type="text"
            required
            placeholder="Partner / Org Alias (e.g. Highveld TVET Hub)"
            class="px-3 py-2 rounded-lg bg-[#0f172a] border border-slate-700 text-white focus:outline-none focus:border-sky-400"
          />
          <select id="lead-category" class="px-3 py-2 rounded-lg bg-[#0f172a] border border-slate-700 text-white">
            <option value="Commercial">Commercial</option>
            <option value="Licensing">Licensing</option>
            <option value="Tax & Compliance">Tax &amp; Compliance</option>
            <option value="Institutional/TIA/University">Institutional/TIA/University</option>
          </select>
          <select id="lead-tier" class="px-3 py-2 rounded-lg bg-[#0f172a] border border-slate-700 text-sky-300">
            <option value="Campus/TVET Pilot">Campus/TVET Pilot</option>
            <option value="Regional Commercial Partner">Regional Commercial Partner</option>
            <option value="Enterprise Simulation License">Enterprise Simulation License</option>
          </select>
          <input
            id="lead-seats"
            type="number"
            min="5"
            max="2500"
            value="40"
            placeholder="Seats / Nodes"
            class="px-3 py-2 rounded-lg bg-[#0f172a] border border-slate-700 text-white focus:outline-none focus:border-sky-400"
          />
          <button
            type="submit"
            class="px-3 py-2 rounded-lg text-xs font-mono font-extrabold bg-emerald-400 hover:bg-emerald-300 text-slate-950 transition"
          >
            + Add Deal Lead
          </button>
        </form>

        <!-- 5 Pipeline Stage Columns + Inspector -->
        <div class="grid grid-cols-1 xl:grid-cols-12 gap-4">
          <div id="pipeline-columns" class="xl:col-span-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5"></div>

          <!-- Selected Deal Detail Inspector -->
          <div class="xl:col-span-4 rounded-xl bg-[#060b16] border border-slate-800 p-4 space-y-3">
            <div class="flex items-center justify-between border-b border-slate-800 pb-2">
              <span class="text-xs font-mono font-extrabold uppercase tracking-wider text-sky-300">
                Deal Detail Inspector
              </span>
              <span id="inspected-deal-id" class="text-[11px] font-mono text-slate-400">None</span>
            </div>
            <div id="deal-inspector-body" class="text-xs space-y-2 text-slate-300">
              <p class="text-slate-400">Select any deal card on the pipeline board to inspect stage progress, simulated demo quote, and checklist posture.</p>
            </div>
          </div>
        </div>
      </section>

      <!-- =================================================================== -->
      <!-- 3. LICENSING & COMMERCIAL PACKAGE BUILDER + TAX/COMPLIANCE CHECKLIST -->
      <!-- =================================================================== -->
      <section aria-label="Licensing and Commercial Package Builder" class="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <!-- Package Configurator & Dual/Triple Currency Demo Quote (7 cols) -->
        <div class="xl:col-span-7 rounded-2xl bg-[#0f172a]/95 border border-slate-800 p-4 sm:p-5 shadow-xl space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <h2 class="text-sm sm:text-base font-extrabold uppercase tracking-wider text-white">
                Licensing &amp; Commercial Package Builder
              </h2>
              <p class="text-xs text-slate-400 mt-0.5">
                Non-settlement simulation figures in <code class="text-sky-300">QbC</code>, <code class="text-emerald-300">ZAR</code>, and <code class="text-amber-300">USD</code>.
              </p>
            </div>
            <span class="px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold bg-amber-500/15 text-amber-300 border border-amber-400/35">
              SIMULATED DEMO QUOTE
            </span>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
            <div>
              <label for="pkg-tier" class="block text-[10px] text-slate-400 mb-1">Package Tier</label>
              <select id="pkg-tier" class="w-full px-3 py-2 rounded-lg bg-[#060b16] border border-slate-700 text-white">
                <option value="Campus/TVET Pilot">Campus/TVET Pilot</option>
                <option value="Regional Commercial Partner">Regional Commercial Partner</option>
                <option value="Enterprise Simulation License">Enterprise Simulation License</option>
              </select>
            </div>

            <div>
              <label for="pkg-seats" class="block text-[10px] text-slate-400 mb-1">
                Seats / Nodes: <span id="pkg-seats-val" class="text-sky-300 font-bold">50</span>
              </label>
              <input id="pkg-seats" type="range" min="10" max="1000" step="10" value="50" class="w-full mt-2" />
            </div>

            <div>
              <label for="pkg-term-months" class="block text-[10px] text-slate-400 mb-1">
                Term (Months): <span id="pkg-term-val" class="text-emerald-300 font-bold">12</span>
              </label>
              <input id="pkg-term-months" type="range" min="3" max="36" step="3" value="12" class="w-full mt-2" />
            </div>
          </div>

          <!-- Simulated Quote Output Cards -->
          <div id="pkg-quote-grid" class="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono"></div>

          <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800 text-xs">
            <span id="pkg-summary-note" class="font-mono text-[11px] text-slate-300"></span>
            <button
              id="pkg-log-quote-btn"
              type="button"
              class="px-3 py-1.5 rounded-xl text-xs font-mono font-extrabold bg-sky-400 hover:bg-sky-300 text-slate-950 transition"
            >
              Log Demo Package Quote
            </button>
          </div>
        </div>

        <!-- Simulated Tax & Compliance Checklist (5 cols) -->
        <div class="xl:col-span-5 rounded-2xl bg-[#0f172a]/95 border border-slate-800 p-4 sm:p-5 shadow-xl space-y-4">
          <div class="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h2 class="text-sm sm:text-base font-extrabold uppercase tracking-wider text-white">
                Simulated Tax &amp; Compliance Checklist
              </h2>
              <p class="text-xs text-slate-400 mt-0.5">
                Routed to <code class="text-sky-300">junior.gcaba@gmail.com</code> (demo checklist).
              </p>
            </div>
            <span id="compliance-score-badge" class="px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold bg-emerald-400/15 text-emerald-300 border border-emerald-400/35">
              0/4 Ready
            </span>
          </div>

          <div id="compliance-checklist" class="space-y-2 text-xs"></div>
        </div>
      </section>

      <!-- =================================================================== -->
      <!-- 4. OUTREACH & DISCLOSURE PACKET GENERATOR                           -->
      <!-- =================================================================== -->
      <section aria-label="Outreach and Disclosure Packet Generator" class="rounded-2xl bg-[#0f172a]/95 border border-slate-800 p-4 sm:p-5 shadow-xl space-y-4">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-2 border-b border-slate-800 pb-3">
          <div>
            <h2 class="text-sm sm:text-base font-extrabold uppercase tracking-wider text-white">
              Outreach &amp; Disclosure Packet Generator
            </h2>
            <p class="text-xs text-slate-400 mt-0.5">
              Assemble structured commercial outreach or disclosure summaries with explicit routing to <code class="text-sky-300">junior.gcaba@gmail.com</code> and <code class="text-emerald-300">skyndaba1212@gmail.com</code>.
            </p>
          </div>
          <span class="text-[11px] font-mono text-amber-300">PII Scrubbed Automatically on Audit Log</span>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <!-- Packet Builder Controls (5 cols) -->
          <div class="lg:col-span-5 rounded-xl bg-[#060b16] border border-slate-800 p-4 space-y-3 text-xs font-mono">
            <div>
              <label for="pkt-type" class="block text-[10px] text-slate-400 mb-1">Packet Type</label>
              <select id="pkt-type" class="w-full px-3 py-2 rounded-lg bg-[#0f172a] border border-slate-700 text-white">
                <option value="Commercial Outreach Brief">Commercial Outreach Brief</option>
                <option value="Institutional / TVET / TIA Pilot Proposal">Institutional / TVET / TIA Pilot Proposal</option>
                <option value="Shareholder & Governance Disclosure Summary">Shareholder &amp; Governance Disclosure Summary</option>
              </select>
            </div>

            <div>
              <label for="pkt-deal-select" class="block text-[10px] text-slate-400 mb-1">Attach Pipeline Deal</label>
              <select id="pkt-deal-select" class="w-full px-3 py-2 rounded-lg bg-[#0f172a] border border-slate-700 text-sky-300"></select>
            </div>

            <div>
              <label for="pkt-notes" class="block text-[10px] text-slate-400 mb-1">Outreach / Disclosure Notes (PII auto-scrubbed in logs)</label>
              <input
                id="pkt-notes"
                type="text"
                placeholder="e.g. Emphasize non-settlement v6.0.0-demo1 scope &amp; 3D lab walk-through"
                class="w-full px-3 py-2 rounded-lg bg-[#0f172a] border border-slate-700 text-white"
              />
            </div>

            <div class="flex flex-wrap gap-2 pt-1">
              <button
                id="pkt-generate-btn"
                type="button"
                class="px-3 py-2 rounded-xl text-xs font-mono font-extrabold bg-emerald-400 hover:bg-emerald-300 text-slate-950 transition"
              >
                Generate &amp; Log Packet
              </button>
              <button
                id="pkt-copy-txt-btn"
                type="button"
                class="px-3 py-2 rounded-xl text-xs font-mono font-bold bg-sky-400 hover:bg-sky-300 text-slate-950 transition"
              >
                Copy Text
              </button>
              <button
                id="pkt-copy-json-btn"
                type="button"
                class="px-3 py-2 rounded-xl text-xs font-mono font-bold bg-slate-800 hover:bg-slate-700 text-white border border-slate-600 transition"
              >
                Copy JSON
              </button>
              <button
                id="pkt-download-json-btn"
                type="button"
                class="px-3 py-2 rounded-xl text-xs font-mono font-bold bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-slate-600 transition"
              >
                Download .JSON
              </button>
            </div>
            <div id="pkt-feedback" class="text-[11px] font-mono text-emerald-400"></div>
          </div>

          <!-- Packet Preview (7 cols) -->
          <div class="lg:col-span-7 rounded-xl bg-[#060b16] border border-slate-800 p-4 space-y-2">
            <div class="flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>STRUCTURED PACKET PREVIEW (DEMO NON-SETTLEMENT)</span>
              <span class="text-sky-300">Entity K2026244798</span>
            </div>
            <pre id="pkt-preview-pre" class="p-3.5 rounded-xl bg-[#0f172a] border border-slate-800 text-[11px] font-mono text-emerald-200 whitespace-pre-wrap max-h-72 overflow-y-auto"></pre>
          </div>
        </div>
      </section>

      <!-- =================================================================== -->
      <!-- 5. PII-SCRUBBED AUDIT TRAIL (811c9dc5) & MANUAL GIT MAIN HELPER     -->
      <!-- =================================================================== -->
      <section aria-label="PII Scrubbed Audit Trail and Manual Git Main Helper" class="rounded-2xl bg-[#0f172a]/95 border border-slate-800 p-4 sm:p-5 shadow-xl space-y-4">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-2 border-b border-slate-800 pb-3">
          <div>
            <h2 class="text-sm sm:text-base font-extrabold uppercase tracking-wider text-white">
              PII-Scrubbed Audit Trail (<span class="text-sky-400 font-mono">811c9dc5</span> Genesis) &amp; Manual Git <code class="text-emerald-300">main</code> Helper
            </h2>
            <p class="text-xs text-slate-400 mt-0.5">
              Hash-chained local division log with automatic PII redaction &bull; Copy manual Git commands to commit onto <code class="text-slate-200">main</code>.
            </p>
          </div>
          <button
            id="verify-chain-btn"
            type="button"
            class="px-3 py-1.5 rounded-xl text-xs font-mono font-bold bg-emerald-400 hover:bg-emerald-300 text-slate-950 transition self-start md:self-auto"
          >
            Verify 811c9dc5 Chain
          </button>
        </div>

        <div class="grid grid-cols-1 xl:grid-cols-12 gap-4">
          <!-- Audit Trail List (7 cols) -->
          <div id="audit-trail-list" class="xl:col-span-7 space-y-2 max-h-64 overflow-y-auto pr-1"></div>

          <!-- Manual Git main Commands (5 cols) -->
          <div class="xl:col-span-5 rounded-xl bg-[#060b16] border border-slate-800 p-4 space-y-2.5">
            <div class="flex items-center justify-between">
              <h3 class="text-xs font-mono font-bold uppercase tracking-wider text-sky-300">
                Manual Git <code class="text-white">main</code> Commit / Push Snippet
              </h3>
              <button
                id="copy-git-btn"
                type="button"
                class="px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold bg-sky-400 hover:bg-sky-300 text-slate-950 transition"
              >
                Copy Commands
              </button>
            </div>
            <pre id="git-commands-pre" class="p-3 rounded-xl bg-[#0f172a] border border-slate-800 text-[11px] font-mono text-emerald-200 whitespace-pre-wrap">git checkout main
git status
git add junior-bizdev-division.html
git commit -m "feat(v6): add Junior Business Development Division non-settlement prototype"
git push origin main</pre>
            <div id="git-copy-status" class="text-[11px] font-mono text-emerald-400"></div>
          </div>
        </div>
      </section>

    </main>

    <!-- FOOTER -->
    <footer class="border-t border-slate-800/90 bg-[#060b16]/95 mt-4">
      <div class="max-w-[1680px] mx-auto px-3 sm:px-6 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-mono text-slate-400">
        <div>
          QUEBEC WORLD V6 &bull; ENTITY <span class="text-slate-200">K2026244798</span> &bull; <span class="text-amber-300">operating_demo: true / DISABLED_NON_SETTLEMENT: true</span>
        </div>
        <div>
          Release <span class="text-sky-400">v6.0.0-demo1</span> &bull; Genesis <span class="text-emerald-400">811c9dc5</span>
        </div>
      </div>
    </footer>
  </div>

  <script>
    (function () {
      'use strict';

      const STORAGE_KEY = 'quebec_world_v6_junior_bizdev_v1';
      const CHANNEL_NAME = 'quebec_world_v6_bizdev_sync';
      const GENESIS_HASH = '811c9dc5';

      const STAGES = [
        'Discovery / Outreach',
        'Licensing & Commercial Review',
        'Demo & Pilot Sandbox',
        'Tax & Compliance Check',
        'Ready for Sign-Off',
      ];

      // Non-settlement demo rates and tier multipliers
      const TIER_CONFIG = {
        'Campus/TVET Pilot': { baseQbc: 1200, perSeatQbc: 28, mult: 0.85 },
        'Regional Commercial Partner': { baseQbc: 3400, perSeatQbc: 54, mult: 1.0 },
        'Enterprise Simulation License': { baseQbc: 7800, perSeatQbc: 92, mult: 1.2 },
      };

      const DEMO_FX = {
        zarPerQbc: 14.5, // Simulated non-settlement demo rate
        usdPerQbc: 0.78, // Simulated non-settlement demo rate
      };

      function formatSAST() {
        try {
          return (
            new Date().toLocaleTimeString('en-ZA', {
              timeZone: 'Africa/Johannesburg',
              hour12: false,
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            }) + ' SAST'
          );
        } catch (_e) {
          return new Date().toTimeString().slice(0, 8) + ' SAST';
        }
      }

      // FNV-1a 32-bit hex chain for non-cryptographic demo audit integrity
      function chainHash(prev, payload) {
        let h = 0x811c9dc5;
        const text = `${prev}|${payload}`;
        for (let i = 0; i < text.length; i++) {
          h ^= text.charCodeAt(i);
          h = Math.imul(h, 0x01000193);
        }
        return (h >>> 0).toString(16).padStart(8, '0');
      }

      // Scrubs email addresses, phone/ID numbers, or potential personal identifiers before logging
      function scrubPII(input) {
        return String(input || '')
          .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[SCRUBBED_EMAIL]')
          .replace(/\b\+?\d[\d\s\-()]{6,}\b/g, '[SCRUBBED_NUM]')
          .replace(/\b\d{6,}\b/g, '[SCRUBBED_ID]');
      }

      function escapeHtml(s) {
        return String(s)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;');
      }

      function calculatePackageQuote(tier, seats, months) {
        const cfg = TIER_CONFIG[tier] || TIER_CONFIG['Regional Commercial Partner'];
        const cleanSeats = Math.max(1, Number(seats) || 10);
        const cleanMonths = Math.max(1, Number(months) || 12);
        const termFactor = cleanMonths / 12;
        const demoQbc = Math.round((cfg.baseQbc + cfg.perSeatQbc * cleanSeats) * termFactor * cfg.mult);
        const demoZar = Math.round(demoQbc * DEMO_FX.zarPerQbc);
        const demoUsd = Math.round(demoQbc * DEMO_FX.usdPerQbc);
        return { demoQbc, demoZar, demoUsd };
      }

      function createDefaultState() {
        const gHash = chainHash(GENESIS_HASH, '1|SYSTEM|BIZDEV_GENESIS_811C9DC5');
        return {
          filterStage: 'ALL',
          filterCategory: 'ALL',
          selectedDealId: 'DEAL-201',
          pkg: {
            tier: 'Regional Commercial Partner',
            seats: 50,
            months: 12,
          },
          compliance: [
            {
              id: 'CMP-1',
              label: 'Non-Settlement Demo Disclosure Attached (operating_demo: true)',
              ownerRoute: 'junior.gcaba@gmail.com',
              checked: true,
            },
            {
              id: 'CMP-2',
              label: 'Commercial & Licensing Terms Mapped to K2026244798 Scope',
              ownerRoute: 'junior.gcaba@gmail.com',
              checked: true,
            },
            {
              id: 'CMP-3',
              label: 'Simulated Tax & Statutory Checklist Reviewed (Demo Only)',
              ownerRoute: 'junior.gcaba@gmail.com',
              checked: false,
            },
            {
              id: 'CMP-4',
              label: 'Disclosure Distribution List Confirmed (junior.gcaba@gmail.com & skyndaba1212@gmail.com)',
              ownerRoute: 'junior.gcaba@gmail.com & skyndaba1212@gmail.com',
              checked: false,
            },
          ],
          deals: [
            {
              id: 'DEAL-201',
              org: 'Gauteng TVET & Innovation Node',
              category: 'Institutional/TIA/University',
              stage: 'Demo & Pilot Sandbox',
              tier: 'Campus/TVET Pilot',
              seats: 60,
              months: 12,
              note: 'Testing 3D Megafactory & Smart Farm modules in non-settlement sandbox.',
            },
            {
              id: 'DEAL-202',
              org: 'Southern Corridor Logistics Group',
              category: 'Commercial',
              stage: 'Licensing & Commercial Review',
              tier: 'Regional Commercial Partner',
              seats: 120,
              months: 12,
              note: 'Reviewing commercial demo licensing terms; CEO owns 3D architecture boundary.',
            },
            {
              id: 'DEAL-203',
              org: 'Compliance & Tax Readiness Track A',
              category: 'Tax & Compliance',
              stage: 'Tax & Compliance Check',
              tier: 'Enterprise Simulation License',
              seats: 80,
              months: 24,
              note: 'Simulated tax/compliance checklist verification for Entity K2026244798.',
            },
            {
              id: 'DEAL-204',
              org: 'Regional Simulation Consortium',
              category: 'Licensing',
              stage: 'Discovery / Outreach',
              tier: 'Regional Commercial Partner',
              seats: 45,
              months: 12,
              note: 'Initial outreach packet queued for non-settlement demo walkthrough.',
            },
          ],
          packetType: 'Commercial Outreach Brief',
          packetDealId: 'DEAL-201',
          packetNotes: 'Non-settlement v6.0.0-demo1 briefing; CEO leads 3D/architecture, BizDev handles commercial/licensing/tax.',
          auditTrail: [
            {
              seq: 1,
              category: 'SYSTEM',
              action: 'GENESIS_ANCHOR',
              detail: 'Junior Business Development Division initialized (operating_demo: true, DISABLED_NON_SETTLEMENT: true).',
              time: 'Genesis',
              prevHash: GENESIS_HASH,
              hash: gHash,
            },
          ],
        };
      }

      let state = loadState();
      let channel = null;
      try {
        if ('BroadcastChannel' in window) {
          channel = new BroadcastChannel(CHANNEL_NAME);
          channel.onmessage = function (ev) {
            if (ev && ev.data && ev.data.type === 'BIZDEV_SYNC' && ev.data.payload) {
              state = normalizeState(ev.data.payload);
              renderAll(false);
            }
          };
        }
      } catch (_e) {
        channel = null;
      }

      function normalizeState(raw) {
        const def = createDefaultState();
        if (!raw || typeof raw !== 'object') return def;
        return {
          ...def,
          ...raw,
          pkg: { ...def.pkg, ...(raw.pkg || {}) },
          compliance: Array.isArray(raw.compliance) && raw.compliance.length ? raw.compliance : def.compliance,
          deals: Array.isArray(raw.deals) && raw.deals.length ? raw.deals : def.deals,
          auditTrail: Array.isArray(raw.auditTrail) && raw.auditTrail.length ? raw.auditTrail : def.auditTrail,
        };
      }

      function loadState() {
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          return raw ? normalizeState(JSON.parse(raw)) : createDefaultState();
        } catch (_e) {
          return createDefaultState();
        }
      }

      function persistState(broadcast = true) {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (_e) {
          // Ignore storage quota issues
        }
        if (broadcast && channel) {
          try {
            channel.postMessage({ type: 'BIZDEV_SYNC', payload: state });
          } catch (_e) {
            // Ignore postMessage issues
          }
        }
      }

      function recordAudit(category, action, rawDetail) {
        const cleanDetail = scrubPII(rawDetail);
        const now = formatSAST();
        const prev = state.auditTrail[0];
        const prevHash = prev ? prev.hash : GENESIS_HASH;
        const seq = (prev ? Number(prev.seq || 1) : 0) + 1;
        state.auditTrail.unshift({
          seq,
          category,
          action: scrubPII(action),
          detail: cleanDetail,
          time: now,
          prevHash,
          hash: chainHash(prevHash, `${seq}|${category}|${action}|${cleanDetail}`),
        });
        if (state.auditTrail.length > 80) state.auditTrail.pop();

        const banner = document.getElementById('status-banner');
        const bannerText = document.getElementById('status-banner-text');
        if (banner && bannerText) {
          bannerText.textContent = `[${now}] ${cleanDetail}`;
          banner.classList.remove('hidden');
        }
      }

      function getFilteredDeals() {
        return state.deals.filter((d) => {
          const stageOk = state.filterStage === 'ALL' || d.stage === state.filterStage;
          const catOk = state.filterCategory === 'ALL' || d.category === state.filterCategory;
          return stageOk && catOk;
        });
      }

      function renderPipeline() {
        const stageSelect = document.getElementById('filter-stage');
        if (stageSelect && stageSelect.options.length === 1) {
          STAGES.forEach((st) => {
            const opt = document.createElement('option');
            opt.value = st;
            opt.textContent = st;
            stageSelect.appendChild(opt);
          });
        }
        if (stageSelect) stageSelect.value = state.filterStage;
        const catSelect = document.getElementById('filter-category');
        if (catSelect) catSelect.value = state.filterCategory;

        const filtered = getFilteredDeals();
        const colsEl = document.getElementById('pipeline-columns');
        colsEl.innerHTML = STAGES.map((st) => {
          const cards = filtered.filter((d) => d.stage === st);
          return `
            <div class="rounded-xl bg-[#060b16] border border-slate-800 p-2.5 flex flex-col gap-2 min-h-[220px]">
              <div class="flex items-center justify-between border-b border-slate-800 pb-1.5">
                <span class="text-[10px] font-mono font-bold text-sky-300 leading-tight">${escapeHtml(st)}</span>
                <span class="px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-800 text-slate-200">${cards.length}</span>
              </div>
              <div class="space-y-2 flex-1">
                ${
                  cards.length
                    ? cards
                        .map((d) => {
                          const isSel = d.id === state.selectedDealId;
                          const quote = calculatePackageQuote(d.tier, d.seats, d.months);
                          return `
                            <div data-deal-id="${escapeHtml(d.id)}" class="deal-card p-2.5 rounded-lg border text-xs cursor-pointer transition ${
                              isSel
                                ? 'bg-[#162036] border-sky-400'
                                : 'bg-[#0f172a] border-slate-800 hover:border-slate-600'
                            }">
                              <div class="flex items-center justify-between font-mono text-[10px] text-slate-400">
                                <span>${escapeHtml(d.id)}</span>
                                <span class="text-emerald-400">${d.seats} seats</span>
                              </div>
                              <div class="font-bold text-white text-[11px] mt-0.5 leading-snug">${escapeHtml(scrubPII(d.org))}</div>
                              <div class="text-[10px] font-mono text-sky-300 mt-1">${escapeHtml(d.category)}</div>
                              <div class="text-[10px] font-mono text-amber-300 mt-0.5 tabular-nums">${quote.demoQbc.toLocaleString()} QbC (demo)</div>
                              <div class="mt-2 flex items-center justify-between gap-1">
                                <button
                                  type="button"
                                  data-advance-id="${escapeHtml(d.id)}"
                                  class="advance-deal-btn px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-sky-400/15 hover:bg-sky-400/30 text-sky-300 border border-sky-400/30"
                                >
                                  Advance &rarr;
                                </button>
                                <button
                                  type="button"
                                  data-pkt-id="${escapeHtml(d.id)}"
                                  class="load-pkt-btn px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-800 hover:bg-slate-700 text-slate-200"
                                >
                                  Packet
                                </button>
                              </div>
                            </div>
                          `;
                        })
                        .join('')
                    : '<div class="text-[10px] font-mono text-slate-500 py-4 text-center">No deals in stage</div>'
                }
              </div>
            </div>
          `;
        }).join('');

        document.querySelectorAll('.deal-card').forEach((el) => {
          el.addEventListener('click', (e) => {
            if (e.target.closest('.advance-deal-btn') || e.target.closest('.load-pkt-btn')) return;
            state.selectedDealId = el.getAttribute('data-deal-id');
            renderPipeline();
            persistState();
          });
        });

        document.querySelectorAll('.advance-deal-btn').forEach((btn) => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = btn.getAttribute('data-advance-id');
            const deal = state.deals.find((x) => x.id === id);
            if (!deal) return;
            const idx = STAGES.indexOf(deal.stage);
            const nextStage = STAGES[Math.min(STAGES.length - 1, idx + 1)];
            deal.stage = nextStage;
            state.selectedDealId = deal.id;
            recordAudit('PIPELINE', 'ADVANCE_STAGE', `Advanced ${deal.id} (${deal.org}) to stage "${nextStage}".`);
            renderAll();
          });
        });

        document.querySelectorAll('.load-pkt-btn').forEach((btn) => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = btn.getAttribute('data-pkt-id');
            state.packetDealId = id;
            state.selectedDealId = id;
            renderAll();
          });
        });

        // Deal Inspector
        const insp = state.deals.find((x) => x.id === state.selectedDealId) || state.deals[0];
        const inspIdEl = document.getElementById('inspected-deal-id');
        const inspBodyEl = document.getElementById('deal-inspector-body');
        if (insp && inspIdEl && inspBodyEl) {
          inspIdEl.textContent = insp.id;
          const q = calculatePackageQuote(insp.tier, insp.seats, insp.months);
          inspBodyEl.innerHTML = `
            <div class="font-extrabold text-sm text-white">${escapeHtml(scrubPII(insp.org))}</div>
            <div class="grid grid-cols-2 gap-2 font-mono text-[11px] pt-1">
              <div class="p-2 rounded bg-[#0f172a] border border-slate-800">
                <span class="text-slate-400 block text-[10px]">CATEGORY</span>
                <strong class="text-sky-300">${escapeHtml(insp.category)}</strong>
              </div>
              <div class="p-2 rounded bg-[#0f172a] border border-slate-800">
                <span class="text-slate-400 block text-[10px]">STAGE</span>
                <strong class="text-emerald-300">${escapeHtml(insp.stage)}</strong>
              </div>
              <div class="p-2 rounded bg-[#0f172a] border border-slate-800">
                <span class="text-slate-400 block text-[10px]">TIER &amp; SEATS</span>
                <strong class="text-white">${escapeHtml(insp.tier)} (${insp.seats})</strong>
              </div>
              <div class="p-2 rounded bg-[#0f172a] border border-slate-800">
                <span class="text-slate-400 block text-[10px]">DEMO QUOTE</span>
                <strong class="text-amber-300">${q.demoQbc.toLocaleString()} QbC</strong>
              </div>
            </div>
            <p class="text-xs text-slate-300 pt-1">${escapeHtml(scrubPII(insp.note))}</p>
            <div class="text-[10px] font-mono text-amber-200/90 pt-1">
              Non-settlement simulation only &bull; Commercial/tax routing: junior.gcaba@gmail.com
            </div>
          `;
        }
      }

      function renderPackageAndCompliance() {
        const tierEl = document.getElementById('pkg-tier');
        const seatsEl = document.getElementById('pkg-seats');
        const termEl = document.getElementById('pkg-term-months');
        if (tierEl) tierEl.value = state.pkg.tier;
        if (seatsEl) seatsEl.value = String(state.pkg.seats);
        if (termEl) termEl.value = String(state.pkg.months);

        document.getElementById('pkg-seats-val').textContent = String(state.pkg.seats);
        document.getElementById('pkg-term-val').textContent = String(state.pkg.months);

        const q = calculatePackageQuote(state.pkg.tier, state.pkg.seats, state.pkg.months);
        document.getElementById('pkg-quote-grid').innerHTML = `
          <div class="p-3 rounded-xl bg-[#060b16] border border-slate-800">
            <div class="text-[10px] text-slate-400">DEMO ALLOCATION (QbC)</div>
            <div class="text-base font-extrabold text-sky-300 mt-0.5 tabular-nums">${q.demoQbc.toLocaleString()} QbC</div>
            <div class="text-[10px] text-slate-400">Non-settlement unit</div>
          </div>
          <div class="p-3 rounded-xl bg-[#060b16] border border-slate-800">
            <div class="text-[10px] text-slate-400">SIMULATED EQUIV. (ZAR)</div>
            <div class="text-base font-extrabold text-emerald-400 mt-0.5 tabular-nums">R ${q.demoZar.toLocaleString()}</div>
            <div class="text-[10px] text-slate-400">Demo rate @ ${DEMO_FX.zarPerQbc}</div>
          </div>
          <div class="p-3 rounded-xl bg-[#060b16] border border-slate-800">
            <div class="text-[10px] text-slate-400">SIMULATED EQUIV. (USD)</div>
            <div class="text-base font-extrabold text-amber-300 mt-0.5 tabular-nums">$ ${q.demoUsd.toLocaleString()}</div>
            <div class="text-[10px] text-slate-400">Demo rate @ ${DEMO_FX.usdPerQbc}</div>
          </div>
        `;

        document.getElementById('pkg-summary-note').textContent =
          `${state.pkg.tier} • ${state.pkg.seats} seats • ${state.pkg.months} mos • DISABLED_NON_SETTLEMENT: true`;

        const doneCount = state.compliance.filter((c) => c.checked).length;
        document.getElementById('compliance-score-badge').textContent = `${doneCount}/${state.compliance.length} Ready`;

        document.getElementById('compliance-checklist').innerHTML = state.compliance
          .map(
            (item) => `
            <label class="flex items-start gap-2.5 p-2.5 rounded-xl bg-[#060b16] border border-slate-800 cursor-pointer hover:border-slate-700">
              <input
                type="checkbox"
                data-cmp-id="${escapeHtml(item.id)}"
                class="cmp-checkbox mt-0.5 accent-emerald-400"
                ${item.checked ? 'checked' : ''}
              />
              <span class="flex-1 space-y-0.5">
                <span class="block font-medium text-slate-100 ${item.checked ? 'line-through text-slate-400' : ''}">${escapeHtml(item.label)}</span>
                <span class="block font-mono text-[10px] text-sky-300">Route: ${escapeHtml(item.ownerRoute)}</span>
              </span>
            </label>
          `
          )
          .join('');

        document.querySelectorAll('.cmp-checkbox').forEach((cb) => {
          cb.addEventListener('change', () => {
            const id = cb.getAttribute('data-cmp-id');
            const target = state.compliance.find((x) => x.id === id);
            if (!target) return;
            target.checked = cb.checked;
            recordAudit('COMPLIANCE', 'TOGGLE_CHECKLIST', `Checklist "${target.id}" set to ${target.checked ? 'READY' : 'PENDING'}.`);
            renderAll();
          });
        });
      }

      function buildPacketObject() {
        const deal = state.deals.find((d) => d.id === state.packetDealId) || state.deals[0];
        const q = calculatePackageQuote(state.pkg.tier, state.pkg.seats, state.pkg.months);
        const readyItems = state.compliance.filter((c) => c.checked).map((c) => c.label);

        return {
          entity: 'K2026244798',
          division: 'Junior Business Development Division',
          release: 'v6.0.0-demo1',
          operating_demo: true,
          DISABLED_NON_SETTLEMENT: true,
          packetType: state.packetType,
          governanceBoundary: {
            ceoScope: '3D development and system architecture',
            bizDevScope: 'Commercial outreach, partnership pipeline, licensing packages, simulated tax/compliance checklist',
            commercialLicensingTaxDelegate: 'junior.gcaba@gmail.com',
            disclosureRecipients: ['junior.gcaba@gmail.com', 'skyndaba1212@gmail.com'],
          },
          deal: deal
            ? {
                id: deal.id,
                organization: scrubPII(deal.org),
                category: deal.category,
                stage: deal.stage,
              }
            : null,
          simulatedPackage: {
            tier: state.pkg.tier,
            seats: state.pkg.seats,
            termMonths: state.pkg.months,
            demoQuote: q,
          },
          complianceReadyItems: readyItems,
          notes: scrubPII(state.packetNotes),
        };
      }

      function formatPacketText(pkt) {
        const dealLine = pkt.deal
          ? `${pkt.deal.id} — ${pkt.deal.organization} [${pkt.deal.category} | ${pkt.deal.stage}]`
          : 'None selected';
        return [
          `QUEBEC WORLD V6 — ${pkt.packetType.toUpperCase()}`,
          `Entity: ${pkt.entity} | Release: ${pkt.release}`,
          `Guardrail: operating_demo=${pkt.operating_demo}, DISABLED_NON_SETTLEMENT=${pkt.DISABLED_NON_SETTLEMENT}`,
          `CEO Scope: ${pkt.governanceBoundary.ceoScope}`,
          `Junior BizDev Scope: ${pkt.governanceBoundary.bizDevScope}`,
          `Commercial/Licensing/Tax Route: ${pkt.governanceBoundary.commercialLicensingTaxDelegate}`,
          `Disclosure Recipients: ${pkt.governanceBoundary.disclosureRecipients.join(', ')}`,
          `Attached Deal: ${dealLine}`,
          `Simulated Package: ${pkt.simulatedPackage.tier} (${pkt.simulatedPackage.seats} seats, ${pkt.simulatedPackage.termMonths}m) -> ${pkt.simulatedPackage.demoQuote.demoQbc.toLocaleString()} QbC / R ${pkt.simulatedPackage.demoQuote.demoZar.toLocaleString()} / $${pkt.simulatedPackage.demoQuote.demoUsd.toLocaleString()} (DEMO ONLY)`,
          `Compliance Ready (${pkt.complianceReadyItems.length}): ${pkt.complianceReadyItems.join(' ; ') || 'None marked yet'}`,
          `Notes: ${pkt.notes || 'None'}`,
        ].join('\n');
      }

      function renderPacketSection() {
        const pktTypeEl = document.getElementById('pkt-type');
        const pktDealEl = document.getElementById('pkt-deal-select');
        const pktNotesEl = document.getElementById('pkt-notes');

        if (pktTypeEl) pktTypeEl.value = state.packetType;
        if (pktDealEl) {
          pktDealEl.innerHTML = state.deals
            .map((d) => `<option value="${escapeHtml(d.id)}">${escapeHtml(d.id)} — ${escapeHtml(scrubPII(d.org))}</option>`)
            .join('');
          pktDealEl.value = state.deals.some((d) => d.id === state.packetDealId) ? state.packetDealId : state.deals[0].id;
          state.packetDealId = pktDealEl.value;
        }
        if (pktNotesEl) pktNotesEl.value = state.packetNotes;

        const pkt = buildPacketObject();
        document.getElementById('pkt-preview-pre').textContent = formatPacketText(pkt);
      }

      function renderAuditTrail() {
        document.getElementById('audit-trail-list').innerHTML = state.auditTrail
          .map(
            (e) => `
            <div class="p-2.5 rounded-xl bg-[#060b16] border border-slate-800 text-xs font-mono space-y-0.5">
              <div class="flex justify-between text-[10px]">
                <span class="text-emerald-400 font-bold">#${e.seq} ${escapeHtml(e.action)}</span>
                <span class="text-slate-400">${escapeHtml(e.time)}</span>
              </div>
              <div class="font-sans text-slate-200 text-xs">${escapeHtml(scrubPII(e.detail))}</div>
              <div class="text-[10px] text-slate-500">prev: ${escapeHtml(e.prevHash)} -&gt; hash: <span class="text-sky-300">${escapeHtml(e.hash)}</span></div>
            </div>
          `
          )
          .join('');
      }

      function renderAll(shouldPersist = true) {
        renderPipeline();
        renderPackageAndCompliance();
        renderPacketSection();
        renderAuditTrail();
        if (shouldPersist) persistState(true);
      }

      function copyToClipboard(text, statusElId, okMsg) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        let ok = false;
        try {
          ok = document.execCommand('copy');
        } catch (_e) {
          ok = false;
        }
        document.body.removeChild(ta);
        const statusEl = document.getElementById(statusElId);
        if (statusEl) {
          statusEl.textContent = ok ? okMsg : 'Clipboard unavailable in frame; select text manually.';
        }
      }

      // =====================================================================
      // EVENT WIRING
      // =====================================================================
      document.getElementById('filter-stage')?.addEventListener('change', (e) => {
        state.filterStage = e.target.value;
        renderPipeline();
        persistState();
      });

      document.getElementById('filter-category')?.addEventListener('change', (e) => {
        state.filterCategory = e.target.value;
        renderPipeline();
        persistState();
      });

      document.getElementById('add-lead-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const orgInp = document.getElementById('lead-org');
        const catSel = document.getElementById('lead-category');
        const tierSel = document.getElementById('lead-tier');
        const seatsInp = document.getElementById('lead-seats');

        const org = scrubPII((orgInp ? orgInp.value : '').trim());
        if (!org) return;
        const id = 'DEAL-' + Math.floor(300 + Math.random() * 699);
        const seats = Math.max(5, Math.min(2500, Number(seatsInp ? seatsInp.value : 40) || 40));
        const category = catSel ? catSel.value : 'Commercial';
        const tier = tierSel ? tierSel.value : 'Campus/TVET Pilot';

        state.deals.unshift({
          id,
          org,
          category,
          stage: STAGES[0],
          tier,
          seats,
          months: 12,
          note: `Added to Discovery / Outreach (${tier}, ${seats} demo seats).`,
        });
        state.selectedDealId = id;
        state.packetDealId = id;
        if (orgInp) orgInp.value = '';
        recordAudit('PIPELINE', 'ADD_DEAL_LEAD', `Added ${id} (${org}) in category "${category}" with ${seats} demo seats.`);
        renderAll();
      });

      ['pkg-tier', 'pkg-seats', 'pkg-term-months'].forEach((id) => {
        document.getElementById(id)?.addEventListener('input', () => {
          state.pkg.tier = document.getElementById('pkg-tier').value;
          state.pkg.seats = Number(document.getElementById('pkg-seats').value) || 50;
          state.pkg.months = Number(document.getElementById('pkg-term-months').value) || 12;
          renderPackageAndCompliance();
          renderPacketSection();
          persistState();
        });
      });

      document.getElementById('pkg-log-quote-btn')?.addEventListener('click', () => {
        const q = calculatePackageQuote(state.pkg.tier, state.pkg.seats, state.pkg.months);
        recordAudit(
          'PACKAGE',
          'LOG_DEMO_QUOTE',
          `Logged simulated ${state.pkg.tier} quote (${state.pkg.seats} seats, ${state.pkg.months}m): ${q.demoQbc.toLocaleString()} QbC / R ${q.demoZar.toLocaleString()} / $${q.demoUsd.toLocaleString()} (non-settlement).`
        );
        renderAll();
      });

      ['pkt-type', 'pkt-deal-select', 'pkt-notes'].forEach((id) => {
        document.getElementById(id)?.addEventListener('input', () => {
          state.packetType = document.getElementById('pkt-type').value;
          state.packetDealId = document.getElementById('pkt-deal-select').value;
          state.packetNotes = scrubPII(document.getElementById('pkt-notes').value);
          renderPacketSection();
          persistState();
        });
      });

      document.getElementById('pkt-generate-btn')?.addEventListener('click', () => {
        const pkt = buildPacketObject();
        renderPacketSection();
        recordAudit(
          'PACKET',
          'GENERATE_DISCLOSURE_PACKET',
          `Generated ${pkt.packetType} for ${pkt.deal ? pkt.deal.id : 'general'} routed to disclosure recipients (non-settlement demo).`
        );
        renderAll();
        document.getElementById('pkt-feedback').textContent = 'Packet generated & logged to 811c9dc5 audit trail.';
      });

      document.getElementById('pkt-copy-txt-btn')?.addEventListener('click', () => {
        copyToClipboard(formatPacketText(buildPacketObject()), 'pkt-feedback', 'Copied structured text packet.');
      });

      document.getElementById('pkt-copy-json-btn')?.addEventListener('click', () => {
        copyToClipboard(JSON.stringify(buildPacketObject(), null, 2), 'pkt-feedback', 'Copied JSON packet.');
      });

      document.getElementById('pkt-download-json-btn')?.addEventListener('click', () => {
        const jsonStr = JSON.stringify(buildPacketObject(), null, 2);
        const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
        const href = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = href;
        a.download = 'quebec-world-v6-bizdev-packet-demo.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(href), 1000);
        document.getElementById('pkt-feedback').textContent = 'Downloaded JSON demo packet.';
      });

      document.getElementById('verify-chain-btn')?.addEventListener('click', () => {
        const chrono = [...state.auditTrail].reverse();
        let expected = GENESIS_HASH;
        let ok = true;
        for (let i = 0; i < chrono.length; i++) {
          if (chrono[i].prevHash !== expected) {
            ok = false;
            break;
          }
          expected = chrono[i].hash;
        }
        recordAudit(
          'SYSTEM',
          'VERIFY_AUDIT_CHAIN',
          ok
            ? `Verified ${state.auditTrail.length} audit entries anchored to ${GENESIS_HASH} (PII scrubbed).`
            : 'Chain mismatch detected.'
        );
        renderAll();
      });

      document.getElementById('copy-git-btn')?.addEventListener('click', () => {
        const txt = document.getElementById('git-commands-pre')?.textContent || '';
        copyToClipboard(txt, 'git-copy-status', 'Copied manual Git main commands.');
      });

      document.getElementById('status-banner-close')?.addEventListener('click', () => {
        document.getElementById('status-banner').classList.add('hidden');
      });

      document.getElementById('reset-demo-btn')?.addEventListener('click', () => {
        try {
          localStorage.removeItem(STORAGE_KEY);
        } catch (_e) {
          // Ignore storage errors
        }
        state = createDefaultState();
        renderAll(true);
      });

      function tickClock() {
        const el = document.getElementById('live-sast-clock');
        if (el) el.textContent = formatSAST();
      }

      window.onload = function () {
        tickClock();
        setInterval(tickClock, 1000);
        renderAll(false);
      };
    })();
  </script>
</body>
</html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Sign In &amp; Demo Session — Quebec World V6</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      min-height: 100%;
      font-family: "Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      background-color: #060b16;
      color: #f8fafc;
    }
  </style>
</head>
<body class="p-4 md:p-8">
  <div class="mx-auto max-w-3xl">
    <!-- Top Header -->
    <div class="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-950/90 p-4">
      <div class="flex flex-wrap items-center gap-2">
        <a href="./index.html" class="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-sky-300 hover:bg-slate-800">
          ← #home
        </a>
        <a href="./index.html#founder" class="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800">
          #founder
        </a>
        <a href="./master-qr.html" class="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800">
          #qr
        </a>
      </div>
      <div class="text-right">
        <div class="text-xs font-bold text-amber-300">operating_demo: true • DISABLED_NON_SETTLEMENT: true</div>
        <div id="sastClock" class="font-mono text-xs text-slate-400">SAST --:--:--</div>
      </div>
    </div>

    <!-- Sign-In / Session Card -->
    <div class="rounded-2xl border border-slate-800 bg-slate-950/90 p-6">
      <h1 class="text-xl font-bold text-white">Quebec World V6 — Demo Session &amp; Role Entry</h1>
      <p class="mt-1 text-xs text-slate-400">
        Entity K2026244798 • Release <span class="font-mono text-sky-300">v6.0.0-demo1</span> • Local simulation session only (no real-money settlement).
      </p>

      <form id="sessionForm" class="mt-5 space-y-4">
        <div>
          <label for="handleInput" class="block text-xs font-semibold text-slate-300">Demo Handle / Alias (Avoid personal emails or sensitive IDs)</label>
          <input id="handleInput" type="text" required placeholder="e.g. demo-architect-01" class="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white" />
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label for="roleSelect" class="block text-xs font-semibold text-slate-300">Session Scope</label>
            <select id="roleSelect" class="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white">
              <option value="Visitor / Player (#home)">Visitor / Player (#home)</option>
              <option value="Learner / Educator (#home)">Learner / Educator (#home)</option>
              <option value="Founder — Architecture & 3D (#founder)">Founder — Architecture &amp; 3D (#founder)</option>
            </select>
          </div>

          <div>
            <label for="deviceSelect" class="block text-xs font-semibold text-slate-300">Device Profile</label>
            <select id="deviceSelect" class="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white">
              <option value="Mobile">Mobile</option>
              <option value="Tablet">Tablet</option>
              <option value="Laptop">Laptop</option>
              <option value="Smart TV">Smart TV</option>
              <option value="Console">Console</option>
            </select>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2 pt-2">
          <button type="submit" class="rounded-lg bg-sky-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-sky-400">
            Activate Demo Session
          </button>
          <button id="clearBtn" type="button" class="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800">
            Clear Local Session
          </button>
        </div>
      </form>

      <!-- Active Session Status -->
      <div class="mt-6 rounded-xl border border-slate-800 bg-slate-900/70 p-4">
        <div class="text-xs font-semibold uppercase tracking-wider text-slate-400">Current Local Session</div>
        <div id="sessionSummary" class="mt-1 font-mono text-xs text-emerald-300">No active demo session stored yet.</div>
        <div class="mt-3 flex flex-wrap gap-2">
          <a href="./index.html#home" class="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700">Go to #home</a>
          <a href="./index.html#founder" class="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-sky-300 hover:bg-slate-700">Go to #founder</a>
          <a href="./index.html#qr" class="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:bg-slate-700">Go to #qr</a>
        </div>
      </div>
    </div>
  </div>

  <script>
    (function () {
      const SESSION_KEY = "qw_v6_demo_session";
      const HUB_KEY = "qw_v6_hub_state";
      const channel = ("BroadcastChannel" in window) ? new BroadcastChannel("qw_v6_channel") : null;

      const form = document.getElementById("sessionForm");
      const handleInput = document.getElementById("handleInput");
      const roleSelect = document.getElementById("roleSelect");
      const deviceSelect = document.getElementById("deviceSelect");
      const sessionSummary = document.getElementById("sessionSummary");
      const clearBtn = document.getElementById("clearBtn");
      const sastClock = document.getElementById("sastClock");

      function updateClock() {
        const now = new Date();
        sastClock.textContent = "SAST " + now.toLocaleTimeString("en-ZA", {
          timeZone: "Africa/Johannesburg",
          hour12: false
        });
      }
      updateClock();
      setInterval(updateClock, 1000);

      function scrub(val) {
        return String(val || "")
          .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, "[redacted]")
          .replace(/\b\d{6,}\b/g, "[redacted]")
          .trim()
          .slice(0, 40);
      }

      function appendHubAudit(tag) {
        try {
          const raw = localStorage.getItem(HUB_KEY);
          const hub = raw ? JSON.parse(raw) : { track: "Learner", audit: [] };
          const list = Array.isArray(hub.audit) ? hub.audit : [];
          const idx = String(list.length).padStart(4, "0");
          list.unshift(`[811c9dc5-${idx}] ${scrub(tag)}`);
          hub.audit = list.slice(0, 12);
          localStorage.setItem(HUB_KEY, JSON.stringify(hub));
          if (channel) channel.postMessage(hub);
        } catch {}
      }

      function renderSession() {
        try {
          const raw = localStorage.getItem(SESSION_KEY);
          if (!raw) {
            sessionSummary.textContent = "No active demo session stored yet.";
            return;
          }
          const s = JSON.parse(raw);
          sessionSummary.textContent =
            `Handle: ${s.handle} | Scope: ${s.role} | Device: ${s.device} | operating_demo: true`;
        } catch {
          sessionSummary.textContent = "Session state unavailable.";
        }
      }

      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const safeHandle = scrub(handleInput.value) || "demo-guest";
        const sessionObj = {
          handle: safeHandle,
          role: roleSelect.value,
          device: deviceSelect.value,
          operating_demo: true,
          DISABLED_NON_SETTLEMENT: true,
          updatedAt: new Date().toISOString()
        };
        try {
          localStorage.setItem(SESSION_KEY, JSON.stringify(sessionObj));
        } catch {}
        appendHubAudit(`session_activated:${sessionObj.device}`);
        renderSession();
      });

      clearBtn.addEventListener("click", () => {
        try { localStorage.removeItem(SESSION_KEY); } catch {}
        appendHubAudit("session_cleared");
        renderSession();
      });

      renderSession();
    })();
  </script>
</body>
</html>
    <!-- ===================================================================== -->
    <!-- 1. TOP EXECUTIVE HEADER & LEVEL 10 TELEMETRY BAR                      -->
    <!-- ===================================================================== -->
    <header class="sticky top-0 z-30 border-b border-slate-800/90 bg-[#060b16]/92 backdrop-blur-xl">
      <div class="max-w-[1640px] mx-auto px-3 sm:px-6 py-3 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
        <!-- Brand & Level 10 Badges -->
        <div class="flex flex-wrap items-center gap-2 sm:gap-3">
          <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-400/20 via-[#0f172a] to-emerald-400/20 border border-sky-400/40 flex items-center justify-center shadow-[0_0_24px_rgba(56,189,248,0.18)] shrink-0">
            <svg class="w-5 h-5 text-sky-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">
              <polygon points="12 2 21 7 21 17 12 22 3 17 3 7 12 2" />
              <circle cx="12" cy="12" r="3" class="fill-emerald-400 text-emerald-400" />
            </svg>
          </div>
          <div>
            <div class="flex items-center gap-2 flex-wrap">
              <h1 class="text-sm sm:text-base font-extrabold tracking-wider text-white uppercase">
                QUEBEC WORLD V6 — LEVEL 10 MASTER COMMAND HOME
              </h1>
              <span class="px-2 py-0.5 rounded-md text-[11px] font-mono font-bold bg-sky-400/15 text-sky-300 border border-sky-400/35">
                ENTITY K2026244798
              </span>
              <span class="px-2 py-0.5 rounded-md text-[11px] font-mono font-bold bg-emerald-400/15 text-emerald-300 border border-emerald-400/35">
                LEVEL 10 UNLOCKED
              </span>
            </div>
            <p class="text-[11px] sm:text-xs text-slate-400 font-mono">
              Quebec Bank V6 Asset Registry &bull; Lease Bond Engine &bull; 10-Commodity Economy &bull; NPC Despatch &bull; Project Viewer &bull; Intelligent Inbox
            </p>
          </div>
        </div>

        <!-- Mode Badge, Clock & Utility Controls -->
        <div class="flex flex-wrap items-center justify-between sm:justify-end gap-2">
          <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold bg-amber-500/10 text-amber-300 border border-amber-400/35">
            <span class="w-2 h-2 rounded-full bg-amber-400 pulse-dot"></span>
            DEMO MODE — NON-SETTLEMENT
          </span>

          <div class="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0f172a] border border-slate-800 font-mono text-xs">
            <span class="inline-flex items-center gap-1.5 text-emerald-400">
              <span class="w-2 h-2 rounded-full bg-emerald-400 pulse-dot"></span>
              L10 ONLINE
            </span>
            <span class="text-slate-600">|</span>
            <span id="live-clock" class="text-slate-200 font-semibold tabular-nums">--:--:-- SAST</span>
          </div>

          <button
            id="export-snapshot-btn"
            type="button"
            class="px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-slate-800 hover:bg-slate-700 text-sky-300 border border-slate-700 transition"
          >
            Export JSON
          </button>

          <button
            id="reset-state-btn"
            type="button"
            class="px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 transition"
          >
            Reset Demo
          </button>
        </div>
      </div>

      <!-- Status Banner Toast -->
      <div id="global-banner" class="hidden border-t border-sky-400/30 bg-sky-500/10 px-3 sm:px-6 py-2">
        <div class="max-w-[1640px] mx-auto flex items-center justify-between gap-3 text-xs font-mono text-sky-200">
          <span id="global-banner-text"></span>
          <button id="dismiss-banner-btn" type="button" class="text-sky-300 hover:text-white px-1.5">&times;</button>
        </div>
      </div>
    </header>

    <!-- MAIN COMMAND WORKSPACE -->
    <main class="flex-1 max-w-[1640px] w-full mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-6">

      <!-- TOP 4 KPI CARDS -->
      <section aria-label="Level 10 Executive KPIs" class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        <!-- KPI 1: Registered Bank Assets -->
        <div class="rounded-2xl bg-[#0f172a]/95 border border-slate-800 hover:border-sky-400/40 p-4 transition shadow-lg">
          <div class="flex items-center justify-between gap-2 mb-2">
            <span class="text-[11px] font-mono uppercase tracking-wider text-slate-400">Quebec Bank V6 Assets</span>
            <span id="kpi-asset-count" class="px-2 py-0.5 rounded-md text-[11px] font-mono bg-sky-400/10 text-sky-300 border border-sky-400/25 tabular-nums">
              0 ASSETS
            </span>
          </div>
          <p id="kpi-asset-qbc" class="text-xl sm:text-2xl font-extrabold text-white font-mono tabular-nums">
            0.00 QbC
          </p>
          <p id="kpi-asset-zar" class="mt-1 text-xs font-mono text-emerald-400 tabular-nums">
            R 0.00 ZAR Collateralized
          </p>
          <p class="mt-1 text-[11px] text-slate-400">
            Auto-registered buildings with title deed &amp; bank lien under K2026244798.
          </p>
        </div>

        <!-- KPI 2: Active Lease Bond Notes -->
        <div class="rounded-2xl bg-[#0f172a]/95 border border-slate-800 hover:border-emerald-400/40 p-4 transition shadow-lg">
          <div class="flex items-center justify-between gap-2 mb-2">
            <span class="text-[11px] font-mono uppercase tracking-wider text-slate-400">Active Lease Bond Notes</span>
            <span id="kpi-bond-count" class="px-2 py-0.5 rounded-md text-[11px] font-mono bg-emerald-400/10 text-emerald-300 border border-emerald-400/25 tabular-nums">
              0 BONDS
            </span>
          </div>
          <p id="kpi-bond-principal" class="text-xl sm:text-2xl font-extrabold text-emerald-400 font-mono tabular-nums">
            0.00 QbC
          </p>
          <p id="kpi-bond-monthly" class="mt-1 text-xs font-mono text-sky-300 tabular-nums">
            0.00 QbC / mo Covenant Yield
          </p>
          <p class="mt-1 text-[11px] text-slate-400">
            Issued whenever a player leases a Quebec Bank-registered property.
          </p>
        </div>

        <!-- KPI 3: 10-Commodity Economic Index -->
        <div class="rounded-2xl bg-[#0f172a]/95 border border-slate-800 hover:border-sky-400/40 p-4 transition shadow-lg">
          <div class="flex items-center justify-between gap-2 mb-2">
            <span class="text-[11px] font-mono uppercase tracking-wider text-slate-400">10-Commodity Econ Index</span>
            <span id="kpi-econ-delta" class="px-2 py-0.5 rounded-md text-[11px] font-mono bg-emerald-400/10 text-emerald-300 border border-emerald-400/25 tabular-nums">
              +0.0%
            </span>
          </div>
          <p id="kpi-econ-index" class="text-xl sm:text-2xl font-extrabold text-white font-mono tabular-nums">
            100.0 PTS
          </p>
          <p id="kpi-econ-yield" class="mt-1 text-xs font-mono text-sky-300 tabular-nums">
            Treasury Contribution: +0.00 QbC/cycle
          </p>
          <p class="mt-1 text-[11px] text-slate-400">
            Weighted across all 10 strategic commodities &amp; mining/orbital nodes.
          </p>
        </div>

        <!-- KPI 4: Level 10 World Status -->
        <div class="rounded-2xl bg-[#0f172a]/95 border border-slate-800 hover:border-emerald-400/40 p-4 transition shadow-lg">
          <div class="flex items-center justify-between gap-2 mb-2">
            <span class="text-[11px] font-mono uppercase tracking-wider text-slate-400">Level 10 World Status</span>
            <span id="kpi-unread-badge" class="px-2 py-0.5 rounded-md text-[11px] font-mono bg-sky-400/15 text-sky-300 border border-sky-400/30 tabular-nums">
              0 UNREAD
            </span>
          </div>
          <p id="kpi-npc-dispatched" class="text-xl sm:text-2xl font-extrabold text-sky-400 font-mono tabular-nums">
            0 NPCs Active
          </p>
          <p id="kpi-projects-summary" class="mt-1 text-xs font-mono text-slate-300 tabular-nums">
            0 Active Projects
          </p>
          <p class="mt-1 text-[11px] text-slate-400">
            Autonomous Level 10 crew despatch, active R&amp;D builds &amp; Intelligent Inbox.
          </p>
        </div>
      </section>
      
Subject: Quebec World V6 (K2026244798) — v6.0.0-demo1 Operating Demo & Role Scope Notice

This notice outlines the current operating-demo release (v6.0.0-demo1) for Quebec World V6 under Entity K2026244798 on the main branch:

- Demo Mode Guardrail: operating_demo: true and DISABLED_NON_SETTLEMENT: true remain active. All economic, bank asset, bond note, and commodity figures are non-settlement simulation outputs.
- Hub & Route Structure: Public/visitor entry is separated under #home, architecture/3D command under #founder, and device/network QR session entry under #qr (alongside standalone views including ./smart-tv-multi-transport-stereo.html, ./world-3d.html, ./master-qr.html, and ./signin.html).
- Responsibility Split: CEO scope covers system architecture and 3D development. Commercial work, licensing, and tax compliance are delegated to junior.gcaba@gmail.com.
- Disclosure Recipients: junior.gcaba@gmail.com and skyndaba1212@gmail.com.
      <!-- =================================================================== -->
      <!-- 2. AUTOMATIC QUEBEC BANK ASSET REGISTRATION & PLAYER LEASE BOND NOTES -->
      <!-- =================================================================== -->
      <section aria-label="Quebec Bank Asset Registration and Player Lease Bond Notes" class="grid grid-cols-1 xl:grid-cols-12 gap-4 sm:gap-5">
        <!-- Left (6 cols): Construct & Auto-Register Building under Quebec Bank V6 -->
        <div class="xl:col-span-6 rounded-2xl bg-[#0f172a]/95 border border-slate-800 p-4 sm:p-5 space-y-4 shadow-xl">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <h2 class="text-sm sm:text-base font-extrabold uppercase tracking-wider text-white">
                Construct &amp; Auto-Register Bank Asset
              </h2>
              <p class="text-xs text-slate-400 mt-0.5">
                Every new structure automatically receives a Title Deed, Lien &amp; Asset ID under <span class="text-sky-400 font-mono">Quebec Bank V6</span>.
              </p>
            </div>
            <span class="px-2.5 py-1 rounded-lg text-[10px] font-mono font-semibold bg-sky-400/10 text-sky-300 border border-sky-400/30">
              AUTO-BANK LIEN
            </span>
          </div>

          <form id="build-asset-form" class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div class="sm:col-span-2">
              <label for="bldg-name" class="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                Building / Structure Name
              </label>
              <input
                id="bldg-name"
                type="text"
                required
                placeholder="e.g., Sovereign Grid Spire Alpha"
                class="w-full px-3 py-2 rounded-xl bg-[#060b16] border border-slate-700 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
              />
            </div>

            <div>
              <label for="bldg-district" class="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                District / Sector
              </label>
              <select
                id="bldg-district"
                class="w-full px-3 py-2 rounded-xl bg-[#060b16] border border-slate-700 text-xs sm:text-sm text-white focus:outline-none focus:border-sky-400"
              >
                <option value="Jozi CBD">Jozi CBD</option>
                <option value="Sandton">Sandton</option>
                <option value="Glendale">Glendale</option>
                <option value="Durban">Durban</option>
                <option value="10-Island Archipelago">10-Island Archipelago</option>
                <option value="Mars Outpost">Mars Outpost</option>
                <option value="Milky Way Orbital">Milky Way Orbital</option>
              </select>
            </div>

            <div>
              <label for="bldg-type" class="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                Structure Class
              </label>
              <select
                id="bldg-type"
                class="w-full px-3 py-2 rounded-xl bg-[#060b16] border border-slate-700 text-xs sm:text-sm text-white focus:outline-none focus:border-sky-400"
              >
                <option value="Commercial Tower">Commercial Tower</option>
                <option value="Smart TV & Media Hub">Smart TV &amp; Media Hub</option>
                <option value="Commodity Refinery & Vault">Commodity Refinery &amp; Vault</option>
                <option value="R&D Robotics Bay">R&amp;D Robotics Bay</option>
                <option value="Transport & TBM Dock">Transport &amp; TBM Dock</option>
              </select>
            </div>

            <div>
              <label for="bldg-qbc" class="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                Valuation (QbC Credits)
              </label>
              <input
                id="bldg-qbc"
                type="number"
                min="500"
                step="100"
                value="45000"
                required
                class="w-full px-3 py-2 rounded-xl bg-[#060b16] border border-slate-700 text-xs sm:text-sm font-mono text-emerald-300 focus:outline-none focus:border-sky-400"
              />
            </div>

            <div>
              <label for="bldg-zar" class="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                Reference Valuation (ZAR Demo)
              </label>
              <input
                id="bldg-zar"
                type="number"
                min="1000"
                step="1000"
                value="828000"
                required
                class="w-full px-3 py-2 rounded-xl bg-[#060b16] border border-slate-700 text-xs sm:text-sm font-mono text-sky-300 focus:outline-none focus:border-sky-400"
              />
            </div>

            <div class="sm:col-span-2 pt-1">
              <button
                type="submit"
                class="w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-mono font-bold bg-sky-400 hover:bg-sky-300 text-slate-950 transition shadow-[0_0_20px_rgba(56,189,248,0.25)]"
              >
                + Construct &amp; Auto-Register Under Quebec Bank V6
              </button>
            </div>
          </form>

          <!-- Registered Quebec Bank Assets Table -->
          <div class="space-y-2 pt-1">
            <div class="flex items-center justify-between">
              <span class="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                Registered Quebec Bank Asset Ledger
              </span>
              <span id="asset-ledger-count" class="text-[11px] font-mono text-sky-300">0 entries</span>
            </div>
            <div class="max-h-56 overflow-y-auto rounded-xl border border-slate-800 bg-[#060b16]/90">
              <table class="w-full text-left border-collapse text-xs">
                <thead class="sticky top-0 bg-[#0f172a] text-[10px] font-mono uppercase text-slate-400 border-b border-slate-800">
                  <tr>
                    <th class="py-2 px-3">Asset / ID</th>
                    <th class="py-2 px-2">Sector</th>
                    <th class="py-2 px-2 text-right">QbC / ZAR</th>
                    <th class="py-2 px-3 text-right">Lease Status</th>
                  </tr>
                </thead>
                <tbody id="bank-assets-tbody" class="divide-y divide-slate-800/70"></tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Right (6 cols): Player Lease & Bond Note Generator + Active Bond Notes -->
        <div class="xl:col-span-6 rounded-2xl bg-[#0f172a]/95 border border-slate-800 p-4 sm:p-5 space-y-4 shadow-xl">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <h2 class="text-sm sm:text-base font-extrabold uppercase tracking-wider text-white">
                Player Lease &amp; Bond Note Issuance
              </h2>
              <p class="text-xs text-slate-400 mt-0.5">
                Every player lease on a registered building issues a formal <span class="text-emerald-400 font-mono">Quebec Bank Bond Note</span> &amp; alerts the Inbox.
              </p>
            </div>
            <span class="px-2.5 py-1 rounded-lg text-[10px] font-mono font-semibold bg-emerald-400/10 text-emerald-300 border border-emerald-400/30">
              BOND NOTE ENGINE
            </span>
          </div>

          <form id="lease-bond-form" class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div class="sm:col-span-2">
              <label for="bond-asset-select" class="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                Select Quebec Bank Registered Building
              </label>
              <select
                id="bond-asset-select"
                class="w-full px-3 py-2 rounded-xl bg-[#060b16] border border-slate-700 text-xs sm:text-sm font-mono text-white focus:outline-none focus:border-emerald-400"
              ></select>
            </div>

            <div>
              <label for="bond-player-handle" class="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                Player / Lessee Handle
              </label>
              <input
                id="bond-player-handle"
                type="text"
                required
                placeholder="e.g., @Commander_Naledi"
                class="w-full px-3 py-2 rounded-xl bg-[#060b16] border border-slate-700 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
              />
            </div>

            <div>
              <label for="bond-term-months" class="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                Lease Term (Months)
              </label>
              <input
                id="bond-term-months"
                type="number"
                min="1"
                max="120"
                value="24"
                required
                class="w-full px-3 py-2 rounded-xl bg-[#060b16] border border-slate-700 text-xs sm:text-sm font-mono text-white focus:outline-none focus:border-emerald-400"
              />
            </div>

            <div>
              <label for="bond-monthly-qbc" class="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                Monthly Lease Covenant (QbC)
              </label>
              <input
                id="bond-monthly-qbc"
                type="number"
                min="50"
                step="50"
                value="2400"
                required
                class="w-full px-3 py-2 rounded-xl bg-[#060b16] border border-slate-700 text-xs sm:text-sm font-mono text-emerald-300 focus:outline-none focus:border-emerald-400"
              />
            </div>

            <div>
              <label for="bond-yield-pct" class="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                Bond Coupon / Yield (%)
              </label>
              <input
                id="bond-yield-pct"
                type="number"
                min="0.5"
                max="35"
                step="0.5"
                value="6.5"
                required
                class="w-full px-3 py-2 rounded-xl bg-[#060b16] border border-slate-700 text-xs sm:text-sm font-mono text-sky-300 focus:outline-none focus:border-emerald-400"
              />
            </div>

            <div class="sm:col-span-2 pt-1">
              <button
                type="submit"
                class="w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-mono font-bold bg-emerald-400 hover:bg-emerald-300 text-slate-950 transition shadow-[0_0_20px_rgba(16,185,129,0.25)]"
              >
                Issue Player Lease Bond Note
              </button>
            </div>
          </form>

          <!-- Issued Bond Notes List -->
          <div class="space-y-2 pt-1">
            <div class="flex items-center justify-between">
              <span class="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                Issued Quebec Bank Bond Notes
              </span>
              <span id="bond-ledger-count" class="text-[11px] font-mono text-emerald-300">0 notes</span>
            </div>
            <div id="bond-notes-list" class="max-h-56 overflow-y-auto space-y-2 pr-1"></div>
          </div>
        </div>
      </section>

      <!-- =================================================================== -->
      <!-- 3. 10 COMMODITIES DISPLAY & ECONOMIC PERFORMANCE                    -->
      <!-- =================================================================== -->
      <section aria-label="10 Commodities and Economic Performance" class="rounded-2xl bg-[#0f172a]/95 border border-slate-800 p-4 sm:p-5 space-y-4 shadow-xl">
        <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 border-b border-slate-800 pb-3.5">
          <div>
            <div class="flex items-center gap-2 flex-wrap">
              <h2 class="text-sm sm:text-base font-extrabold uppercase tracking-wider text-white">
                10 Strategic Commodities &amp; Economy Performance
              </h2>
              <span class="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-sky-400/10 text-sky-300 border border-sky-400/30">
                10 ACTIVE COMMODITIES
              </span>
            </div>
            <p class="text-xs text-slate-400 mt-0.5">
              Live price, 24h shift, output index, and direct contribution toward Quebec World V6 GDP &amp; Quebec Bank V6 treasury yield.
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <div class="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#060b16] border border-slate-800 text-xs font-mono">
              <label for="demand-multiplier" class="text-slate-400">Demand:</label>
              <input
                id="demand-multiplier"
                type="range"
                min="0.7"
                max="1.5"
                step="0.05"
                value="1.05"
                class="w-20 accent-sky-400 cursor-pointer"
              />
              <span id="demand-multiplier-val" class="text-sky-300 font-bold tabular-nums">1.05x</span>
            </div>

            <button
              id="sim-market-tick-btn"
              type="button"
              class="px-3.5 py-2 rounded-xl text-xs font-mono font-bold bg-sky-400/15 hover:bg-sky-400/25 text-sky-300 border border-sky-400/40 transition"
            >
              Simulate Market Tick
            </button>
          </div>
        </div>

        <!-- 10 Commodity Cards Grid -->
        <div id="commodities-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"></div>
      </section>

      <!-- =================================================================== -->
      <!-- 4. LEVEL 10 DESPATCH BUTTON, PROJECT VIEWER & INTELLIGENT INBOX     -->
      <!-- =================================================================== -->
      <section aria-label="Level 10 Despatch, Project Viewer, and Intelligent Inbox" class="space-y-4">
        <!-- Prominent Level 10 Despatch Command Bar -->
        <div class="rounded-2xl bg-gradient-to-r from-[#0f172a] via-[#13213b] to-[#0f172a] border border-sky-400/35 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 shadow-xl">
          <div class="space-y-1">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-emerald-400/15 text-emerald-300 border border-emerald-400/35">
                LEVEL 10 AUTONOMOUS COMMAND
              </span>
              <span id="despatch-receipt-badge" class="text-xs font-mono text-sky-300">
                Last Despatch: Initialized
              </span>
            </div>
            <h2 class="text-base sm:text-lg font-extrabold text-white">
              Level 10 NPC Despatch, Project Viewer &amp; Intelligent Inbox
            </h2>
            <p class="text-xs text-slate-300">
              Despatch autonomous NPC crews across districts, R&amp;D labs, and commodity corridors while routing real-time intelligence into the Level 10 Inbox.
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-2.5 shrink-0">
            <select
              id="despatch-target-select"
              aria-label="Select Level 10 Despatch Target"
              class="px-3 py-2.5 rounded-xl bg-[#060b16] border border-slate-700 text-xs font-mono text-white focus:outline-none focus:border-sky-400"
            >
              <option value="All Level 10 Sectors (Jozi, Islands, Mars)">All Sectors (Jozi + Islands + Mars)</option>
              <option value="OceanSort AI-01 & RiverGuard AI">OceanSort AI-01 &amp; RiverGuard AI</option>
              <option value="Microgrid Battery 29 & RD11-RD19">Microgrid Battery 29 &amp; RD11-RD19</option>
              <option value="Quebec Bank Asset & Bond Security">Quebec Bank Asset &amp; Bond Security</option>
            </select>

            <button
              id="level10-despatch-btn"
              type="button"
              class="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-mono font-extrabold bg-emerald-400 hover:bg-emerald-300 text-slate-950 transition shadow-[0_0_24px_rgba(16,185,129,0.35)]"
            >
              &#9889; LEVEL 10 DESPATCH
            </button>
          </div>
        </div>

        <!-- 3-Column Level 10 Operational Grid: Despatch Log, Project Viewer, Intelligent Inbox -->
        <div class="grid grid-cols-1 xl:grid-cols-12 gap-4 sm:gap-5">

          <!-- Column A (3 cols): NPC Despatch Log -->
          <div class="xl:col-span-3 rounded-2xl bg-[#0f172a]/95 border border-slate-800 p-4 flex flex-col justify-between gap-3 shadow-xl">
            <div class="space-y-3">
              <div class="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <h3 class="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-white">
                  NPC Despatch Log
                </h3>
                <span id="despatch-count-badge" class="px-2 py-0.5 rounded text-[10px] font-mono bg-sky-400/10 text-sky-300 border border-sky-400/25">
                  0 RUNS
                </span>
              </div>
              <div id="despatch-log-list" class="space-y-2 max-h-[420px] overflow-y-auto pr-1"></div>
            </div>
          </div>

          <!-- Column B (4 cols): Project Viewer -->
          <div class="xl:col-span-4 rounded-2xl bg-[#0f172a]/95 border border-slate-800 p-4 flex flex-col gap-3 shadow-xl">
            <div class="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <div>
                <h3 class="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-white">
                  Project Viewer (L10)
                </h3>
                <p class="text-[11px] text-slate-400">R&amp;D, Sky Tech, Microgrids &amp; Active Builds</p>
              </div>
              <button
                id="add-quick-project-btn"
                type="button"
                class="px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold bg-sky-400/15 hover:bg-sky-400/25 text-sky-300 border border-sky-400/35 transition"
              >
                + New Project
              </button>
            </div>
            <div id="projects-viewer-list" class="space-y-2.5 max-h-[420px] overflow-y-auto pr-1"></div>
          </div>

          <!-- Column C (5 cols): Intelligent Inbox -->
          <div class="xl:col-span-5 rounded-2xl bg-[#0f172a]/95 border border-slate-800 p-4 flex flex-col gap-3 shadow-xl">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
              <div>
                <h3 class="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-white">
                  Intelligent Inbox — Level 10
                </h3>
                <p class="text-[11px] text-slate-400">Auto-triaged alerts across Bank Assets, Bonds, Commodities, Despatch &amp; Projects</p>
              </div>
              <button
                id="mark-all-read-btn"
                type="button"
                class="px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
              >
                Mark All Read
              </button>
            </div>

            <!-- Inbox Category Tabs -->
            <div id="inbox-filter-tabs" class="flex items-center gap-1.5 overflow-x-auto pb-1">
              <button type="button" data-inbox-cat="all" class="inbox-tab px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold bg-sky-400 text-slate-950 shrink-0 transition">
                All
              </button>
              <button type="button" data-inbox-cat="bank" class="inbox-tab px-2.5 py-1 rounded-lg text-[11px] font-mono bg-[#060b16] hover:bg-slate-800 text-slate-300 border border-slate-800 shrink-0 transition">
                Bank &amp; Bonds
              </button>
              <button type="button" data-inbox-cat="commodities" class="inbox-tab px-2.5 py-1 rounded-lg text-[11px] font-mono bg-[#060b16] hover:bg-slate-800 text-slate-300 border border-slate-800 shrink-0 transition">
                Commodities
              </button>
              <button type="button" data-inbox-cat="despatch" class="inbox-tab px-2.5 py-1 rounded-lg text-[11px] font-mono bg-[#060b16] hover:bg-slate-800 text-slate-300 border border-slate-800 shrink-0 transition">
                Despatch
              </button>
              <button type="button" data-inbox-cat="projects" class="inbox-tab px-2.5 py-1 rounded-lg text-[11px] font-mono bg-[#060b16] hover:bg-slate-800 text-slate-300 border border-slate-800 shrink-0 transition">
                Projects
              </button>
            </div>

            <div id="inbox-list" class="space-y-2 max-h-[370px] overflow-y-auto pr-1"></div>
          </div>

        </div>
      </section>
    </main>

    <!-- FOOTER -->
    <footer class="border-t border-slate-800/90 bg-[#060b16]/95 mt-6">
      <div class="max-w-[1640px] mx-auto px-3 sm:px-6 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400 font-mono">
        <div>
          QUEBEC WORLD V6 &bull; LEVEL 10 &bull; ENTITY <span class="text-slate-200">K2026244798</span> &bull; <span class="text-amber-300">DEMO MODE — NON-SETTLEMENT</span>
        </div>
        <div>
          Gateway <span class="text-sky-400">127.0.0.1:8787</span> &bull; Auto-Saved Locally
        </div>
      </div>
    </footer>
  </div>

  <!-- SNAPSHOT EXPORT MODAL -->
  <div id="snapshot-modal" class="fixed inset-0 z-50 hidden bg-black/75 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="snapshot-modal-title">
    <div class="w-full max-w-2xl rounded-2xl bg-[#0f172a] border border-slate-700 p-5 space-y-4 shadow-2xl">
      <div class="flex items-center justify-between border-b border-slate-800 pb-3">
        <div>
          <h3 id="snapshot-modal-title" class="text-sm sm:text-base font-extrabold text-white">
            Level 10 State Snapshot (JSON)
          </h3>
          <p class="text-xs text-slate-400">Copy or inspect Quebec Bank V6 assets, lease bond notes, 10 commodities &amp; inbox state.</p>
        </div>
        <button id="close-snapshot-btn" type="button" class="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-base">&times;</button>
      </div>
      <pre id="snapshot-json-pre" class="max-h-80 overflow-auto p-3 rounded-xl bg-[#060b16] border border-slate-800 text-[11px] font-mono text-emerald-300 whitespace-pre-wrap"></pre>
      <div class="flex items-center justify-between gap-2">
        <span id="snapshot-copy-status" class="text-xs font-mono text-sky-300"></span>
        <div class="flex items-center gap-2">
          <button id="copy-snapshot-btn" type="button" class="px-4 py-2 rounded-xl text-xs font-mono font-bold bg-sky-400 hover:bg-sky-300 text-slate-950 transition">
            Copy JSON
          </button>
          <button id="done-snapshot-btn" type="button" class="px-4 py-2 rounded-xl text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition">
            Close
          </button>
        </div>
      </div>
    </div>
  </div>

  <script>
    (function () {
      'use strict';

      const STORAGE_KEY = 'quebec_world_v6_level10_state_v1';

      // =====================================================================
      // INITIAL SEED DATA (10 COMMODITIES, ASSETS, BONDS, PROJECTS, INBOX)
      // =====================================================================
      const INITIAL_COMMODITIES = [
        { id: 'gold', name: 'Gold', symbol: 'XAU-Q', priceQbc: 1920, delta24h: 2.4, outputIdx: 88, weight: 0.14 },
        { id: 'platinum', name: 'Platinum', symbol: 'XPT-Q', priceQbc: 1140, delta24h: 1.8, outputIdx: 84, weight: 0.12 },
        { id: 'lithium', name: 'Lithium', symbol: 'LI-Q', priceQbc: 860, delta24h: 4.1, outputIdx: 91, weight: 0.11 },
        { id: 'cobalt', name: 'Cobalt', symbol: 'CO-Q', priceQbc: 690, delta24h: -0.9, outputIdx: 79, weight: 0.09 },
        { id: 'rare-earths', name: 'Rare Earths', symbol: 'REE-Q', priceQbc: 1480, delta24h: 3.3, outputIdx: 86, weight: 0.11 },
        { id: 'green-hydrogen', name: 'Green Hydrogen', symbol: 'GH2-Q', priceQbc: 540, delta24h: 5.2, outputIdx: 94, weight: 0.10 },
        { id: 'copper', name: 'Copper', symbol: 'CU-Q', priceQbc: 780, delta24h: 1.5, outputIdx: 89, weight: 0.10 },
        { id: 'titanium', name: 'Titanium', symbol: 'TI-Q', priceQbc: 930, delta24h: 2.1, outputIdx: 82, weight: 0.08 },
        { id: 'uranium', name: 'Uranium', symbol: 'U3O8-Q', priceQbc: 1350, delta24h: 1.2, outputIdx: 85, weight: 0.08 },
        { id: 'carbon-credits', name: 'Carbon Credits', symbol: 'CRB-Q', priceQbc: 420, delta24h: 6.0, outputIdx: 92, weight: 0.07 },
      ];

      function createDefaultState() {
        return {
          demandMultiplier: 1.05,
          npcsDispatchedTotal: 420,
          bankAssets: [
            {
              assetId: 'QBK-AST-1001',
              name: 'Jozi Nexus Tower I',
              district: 'Jozi CBD',
              type: 'Commercial Tower',
              valuationQbc: 120000,
              valuationZar: 2208000,
              lienStatus: 'REGISTERED LIEN (QBK-V6)',
              leasedTo: null,
            },
            {
              assetId: 'QBK-AST-1002',
              name: 'Sandton Stereo & Broadcast Hub',
              district: 'Sandton',
              type: 'Smart TV & Media Hub',
              valuationQbc: 95000,
              valuationZar: 1748000,
              lienStatus: 'REGISTERED LIEN (QBK-V6)',
              leasedTo: '@Vumi_Lead',
            },
            {
              assetId: 'QBK-AST-1003',
              name: '10-Island Marine Vault Alpha',
              district: '10-Island Archipelago',
              type: 'Commodity Refinery & Vault',
              valuationQbc: 145000,
              valuationZar: 2668000,
              lienStatus: 'REGISTERED LIEN (QBK-V6)',
              leasedTo: null,
            },
          ],
          bondNotes: [
            {
              bondId: 'QBK-BND-9001',
              assetId: 'QBK-AST-1002',
              assetName: 'Sandton Stereo & Broadcast Hub',
              lessee: '@Vumi_Lead',
              termMonths: 24,
              monthlyQbc: 3200,
              principalQbc: 76800,
              yieldPct: 6.5,
              issuedAt: 'Level 10 Genesis',
            },
          ],
          commodities: INITIAL_COMMODITIES.map((c) => ({ ...c })),
          despatchLogs: [
            {
              id: 'DSP-501',
              target: 'All Level 10 Sectors (Jozi, Islands, Mars)',
              crewSize: 140,
              sectorCode: 'L10-GRID',
              timestamp: 'Level 10 Boot',
              note: 'Patrol, TBM corridor check & bank vault perimeter sweep active.',
            },
            {
              id: 'DSP-502',
              target: 'OceanSort AI-01 & RiverGuard AI',
              crewSize: 120,
              sectorCode: 'AQUA-AI',
              timestamp: 'Level 10 Boot',
              note: 'Coastal & river sensor nodes synced across Durban & 10-Island zones.',
            },
            {
              id: 'DSP-503',
              target: 'Microgrid Battery 29 & RD11-RD19',
              crewSize: 160,
              sectorCode: 'RND-29',
              timestamp: 'Level 10 Boot',
              note: 'Battery 29 load balancing & RD11-RD19 robotics calibration running.',
            },
          ],
          projects: [
            {
              id: 'PRJ-01',
              code: 'QW-V6-RD11..19',
              title: 'R&D Robotics & Sky Tech Wing',
              sector: 'Sandton / Sky Corridor',
              stage: 'Phase 4 — Field Calibration',
              progress: 82,
              crew: 95,
            },
            {
              id: 'PRJ-02',
              code: 'OCN-AI-01',
              title: 'OceanSort AI-01 Marine Array',
              sector: 'Durban & 10-Island Archipelago',
              stage: 'Live Telemetry Trial',
              progress: 74,
              crew: 70,
            },
            {
              id: 'PRJ-03',
              code: 'RVR-GRD-AI',
              title: 'RiverGuard AI Basin Sentinel',
              sector: 'Glendale & Jozi Basin',
              stage: 'Autonomous Patrol',
              progress: 68,
              crew: 55,
            },
            {
              id: 'PRJ-04',
              code: 'MGRD-BAT-29',
              title: 'Microgrid Battery 29 Storage Node',
              sector: 'Jozi CBD & Mars Outpost',
              stage: 'Load Stress Test',
              progress: 91,
              crew: 80,
            },
          ],
          inbox: [
            {
              id: 'INB-101',
              category: 'bank',
              priority: 'HIGH',
              unread: true,
              title: 'Bond Note QBK-BND-9001 Active Under Quebec Bank V6',
              summary: 'AI Triage: @Vumi_Lead holds a 24-month lease covenant on Sandton Stereo & Broadcast Hub (3,200 QbC/mo @ 6.5% yield).',
              time: 'Just now',
            },
            {
              id: 'INB-102',
              category: 'commodities',
              priority: 'MEDIUM',
              unread: true,
              title: '10-Commodity Index Nominal at Level 10',
              summary: 'AI Triage: Green Hydrogen & Carbon Credits lead output velocity; simulate a market tick to test economic lift.',
              time: '1m ago',
            },
            {
              id: 'INB-103',
              category: 'projects',
              priority: 'MEDIUM',
              unread: false,
              title: 'Microgrid Battery 29 Reached 91% Readiness',
              summary: 'AI Triage: Storage stability exceeds Level 10 threshold; ready for next stage advance in Project Viewer.',
              time: '3m ago',
            },
          ],
        };
      }

      let state = loadState();

      function loadState() {
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          if (!raw) return createDefaultState();
          const parsed = JSON.parse(raw);
          const def = createDefaultState();
          return {
            ...def,
            ...parsed,
            bankAssets: Array.isArray(parsed.bankAssets) ? parsed.bankAssets : def.bankAssets,
            bondNotes: Array.isArray(parsed.bondNotes) ? parsed.bondNotes : def.bondNotes,
            commodities: Array.isArray(parsed.commodities) && parsed.commodities.length === 10 ? parsed.commodities : def.commodities,
            despatchLogs: Array.isArray(parsed.despatchLogs) ? parsed.despatchLogs : def.despatchLogs,
            projects: Array.isArray(parsed.projects) ? parsed.projects : def.projects,
            inbox: Array.isArray(parsed.inbox) ? parsed.inbox : def.inbox,
          };
        } catch (_e) {
          return createDefaultState();
        }
      }

      function saveState() {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (_e) {
          // Ignore storage quota issues
        }
      }

      function formatTimeSAST() {
        try {
          return new Date().toLocaleTimeString('en-ZA', {
            timeZone: 'Africa/Johannesburg',
            hour12: false,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          }) + ' SAST';
        } catch (_e) {
          return new Date().toTimeString().slice(0, 8) + ' SAST';
        }
      }

      function showBanner(msg) {
        const banner = document.getElementById('global-banner');
        const textEl = document.getElementById('global-banner-text');
        if (!banner || !textEl) return;
        textEl.textContent = msg;
        banner.classList.remove('hidden');
      }

      function pushInboxAlert(category, priority, title, summary) {
        state.inbox.unshift({
          id: 'INB-' + Math.floor(1000 + Math.random() * 9000),
          category,
          priority,
          unread: true,
          title,
          summary,
          time: formatTimeSAST(),
        });
        if (state.inbox.length > 40) {
          state.inbox = state.inbox.slice(0, 40);
        }
      }

      function computeEconomyMetrics() {
        const mult = Number(state.demandMultiplier) || 1;
        let weightedScore = 0;
        let totalYieldQbc = 0;
        let avgDelta = 0;

        state.commodities.forEach((c) => {
          const effectivePrice = c.priceQbc * mult;
          const perfFactor = (effectivePrice / 1000) * (c.outputIdx / 85) * (1 + c.delta24h / 100);
          weightedScore += perfFactor * c.weight * 100;
          totalYieldQbc += effectivePrice * (c.outputIdx / 100) * c.weight * 4.5;
          avgDelta += c.delta24h * c.weight;
        });

        const indexPoints = Math.max(40, weightedScore);
        const netDeltaPct = avgDelta * mult;

        return {
          indexPoints,
          netDeltaPct,
          totalYieldQbc,
        };
      }

      function escapeHtml(str) {
        return String(str)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;');
      }

      // =====================================================================
      // RENDER FUNCTIONS
      // =====================================================================
      function renderAll() {
        renderKPIs();
        renderBankAssets();
        renderBondSelectAndNotes();
        renderCommodities();
        renderDespatchLog();
        renderProjects();
        renderInbox();
        saveState();
      }

      function renderKPIs() {
        const totalAssetQbc = state.bankAssets.reduce((sum, a) => sum + Number(a.valuationQbc || 0), 0);
        const totalAssetZar = state.bankAssets.reduce((sum, a) => sum + Number(a.valuationZar || 0), 0);

        const totalBondPrincipal = state.bondNotes.reduce((sum, b) => sum + Number(b.principalQbc || 0), 0);
        const totalBondMonthly = state.bondNotes.reduce((sum, b) => sum + Number(b.monthlyQbc || 0), 0);

        const econ = computeEconomyMetrics();
        const unreadCount = state.inbox.filter((m) => m.unread).length;
        const activeProjCount = state.projects.filter((p) => p.progress < 100).length;

        document.getElementById('kpi-asset-count').textContent = `${state.bankAssets.length} ASSETS`;
        document.getElementById('kpi-asset-qbc').textContent = `${totalAssetQbc.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} QbC`;
        document.getElementById('kpi-asset-zar').textContent = `R ${totalAssetZar.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ZAR Collateralized`;

        document.getElementById('kpi-bond-count').textContent = `${state.bondNotes.length} BONDS`;
        document.getElementById('kpi-bond-principal').textContent = `${totalBondPrincipal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} QbC`;
        document.getElementById('kpi-bond-monthly').textContent = `${totalBondMonthly.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} QbC / mo Covenant Yield`;

        document.getElementById('kpi-econ-index').textContent = `${econ.indexPoints.toFixed(1)} PTS`;
        const deltaSign = econ.netDeltaPct >= 0 ? '+' : '';
        const deltaEl = document.getElementById('kpi-econ-delta');
        deltaEl.textContent = `${deltaSign}${econ.netDeltaPct.toFixed(2)}%`;
        deltaEl.className = econ.netDeltaPct >= 0
          ? 'px-2 py-0.5 rounded-md text-[11px] font-mono bg-emerald-400/10 text-emerald-300 border border-emerald-400/25 tabular-nums'
          : 'px-2 py-0.5 rounded-md text-[11px] font-mono bg-rose-500/10 text-rose-300 border border-rose-500/25 tabular-nums';
        document.getElementById('kpi-econ-yield').textContent = `Treasury Contribution: +${econ.totalYieldQbc.toFixed(2)} QbC/cycle`;

        document.getElementById('kpi-npc-dispatched').textContent = `${state.npcsDispatchedTotal.toLocaleString()} NPCs Active`;
        document.getElementById('kpi-projects-summary').textContent = `${activeProjCount} Active / ${state.projects.length} Total Projects`;
        document.getElementById('kpi-unread-badge').textContent = `${unreadCount} UNREAD`;
      }

      function renderBankAssets() {
        const tbody = document.getElementById('bank-assets-tbody');
        const countEl = document.getElementById('asset-ledger-count');
        if (!tbody) return;
        if (countEl) countEl.textContent = `${state.bankAssets.length} registered`;

        tbody.innerHTML = state.bankAssets
          .map((asset) => {
            const leaseBadge = asset.leasedTo
              ? `<span class="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-400/15 text-emerald-300 border border-emerald-400/30">LEASED: ${escapeHtml(asset.leasedTo)}</span>`
              : `<span class="px-2 py-0.5 rounded text-[10px] font-mono bg-sky-400/10 text-sky-300 border border-sky-400/25">AVAILABLE</span>`;

            return `
              <tr class="hover:bg-slate-800/40 transition">
                <td class="py-2.5 px-3">
                  <div class="font-bold text-white">${escapeHtml(asset.name)}</div>
                  <div class="text-[10px] font-mono text-sky-400">${escapeHtml(asset.assetId)} &bull; ${escapeHtml(asset.type)}</div>
                </td>
                <td class="py-2.5 px-2 text-xs text-slate-300 font-mono">${escapeHtml(asset.district)}</td>
                <td class="py-2.5 px-2 text-right font-mono">
                  <div class="text-emerald-400 font-semibold">${Number(asset.valuationQbc).toLocaleString()} QbC</div>
                  <div class="text-[10px] text-slate-400">R ${Number(asset.valuationZar).toLocaleString()}</div>
                </td>
                <td class="py-2.5 px-3 text-right">${leaseBadge}</td>
              </tr>
            `;
          })
          .join('');
      }

      function renderBondSelectAndNotes() {
        const selectEl = document.getElementById('bond-asset-select');
        const listEl = document.getElementById('bond-notes-list');
        const countEl = document.getElementById('bond-ledger-count');

        if (selectEl) {
          const prevVal = selectEl.value;
          selectEl.innerHTML = state.bankAssets
            .map(
              (a) =>
                `<option value="${escapeHtml(a.assetId)}">${escapeHtml(a.assetId)} — ${escapeHtml(a.name)} (${escapeHtml(a.district)})</option>`
            )
            .join('');
          if (prevVal && state.bankAssets.some((a) => a.assetId === prevVal)) {
            selectEl.value = prevVal;
          }
        }

        if (countEl) countEl.textContent = `${state.bondNotes.length} notes`;

        if (listEl) {
          if (state.bondNotes.length === 0) {
            listEl.innerHTML = `<div class="p-4 rounded-xl bg-[#060b16] border border-slate-800 text-xs font-mono text-slate-400 text-center">No lease bond notes issued yet.</div>`;
            return;
          }

          listEl.innerHTML = state.bondNotes
            .map(
              (b) => `
              <div class="p-3 rounded-xl bg-[#060b16] border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div class="space-y-0.5">
                  <div class="flex items-center gap-2 flex-wrap">
                    <span class="text-xs font-mono font-bold text-emerald-400">${escapeHtml(b.bondId)}</span>
                    <span class="text-xs font-bold text-white">${escapeHtml(b.lessee)}</span>
                    <span class="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">${escapeHtml(String(b.termMonths))}m @ ${escapeHtml(String(b.yieldPct))}%</span>
                  </div>
                  <div class="text-[11px] text-slate-400">
                    Asset: <span class="text-slate-200 font-mono">${escapeHtml(b.assetName)}</span> (${escapeHtml(b.assetId)})
                  </div>
                </div>
                <div class="text-left sm:text-right font-mono shrink-0">
                  <div class="text-xs font-bold text-sky-300">${Number(b.principalQbc).toLocaleString()} QbC Bond</div>
                  <div class="text-[10px] text-emerald-400">${Number(b.monthlyQbc).toLocaleString()} QbC / mo</div>
                </div>
              </div>
            `
            )
            .join('');
        }
      }

      function renderCommodities() {
        const gridEl = document.getElementById('commodities-grid');
        const multValEl = document.getElementById('demand-multiplier-val');
        const mult = Number(state.demandMultiplier) || 1;
        if (multValEl) multValEl.textContent = `${mult.toFixed(2)}x`;
        if (!gridEl) return;

        gridEl.innerHTML = state.commodities
          .map((c) => {
            const adjPrice = c.priceQbc * mult;
            const econImpactPct = (c.weight * 100 * (c.outputIdx / 100) * mult).toFixed(1);
            const yieldContrib = (adjPrice * (c.outputIdx / 100) * c.weight * 4.5).toFixed(1);
            const isPos = c.delta24h >= 0;
            const deltaText = `${isPos ? '+' : ''}${c.delta24h.toFixed(1)}%`;
            const deltaClass = isPos ? 'text-emerald-400 bg-emerald-400/10 border-emerald-400/25' : 'text-rose-400 bg-rose-500/10 border-rose-500/25';
            const barWidth = Math.max(12, Math.min(100, Math.round(c.outputIdx * mult * 0.85)));

            return `
              <div class="rounded-xl bg-[#060b16]/95 border border-slate-800 hover:border-sky-400/40 p-3.5 flex flex-col justify-between gap-2.5 transition">
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <div class="text-xs font-extrabold text-white">${escapeHtml(c.name)}</div>
                    <div class="text-[10px] font-mono text-slate-400">${escapeHtml(c.symbol)} &bull; Wt ${Math.round(c.weight * 100)}%</div>
                  </div>
                  <span class="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold border ${deltaClass} tabular-nums">
                    ${deltaText}
                  </span>
                </div>

                <div>
                  <div class="text-sm font-mono font-extrabold text-sky-300 tabular-nums">
                    ${adjPrice.toFixed(0)} QbC
                  </div>
                  <div class="text-[10px] font-mono text-emerald-400 tabular-nums">
                    Econ Impact: ${econImpactPct} pts &bull; +${yieldContrib} QbC
                  </div>
                </div>

                <div class="space-y-1">
                  <div class="flex items-center justify-between text-[10px] font-mono text-slate-400">
                    <span>Output Index</span>
                    <span class="text-slate-200 tabular-nums">${c.outputIdx}/100</span>
                  </div>
                  <div class="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div class="h-full rounded-full ${isPos ? 'bg-emerald-400' : 'bg-sky-400'}" style="width: ${barWidth}%"></div>
                  </div>
                </div>
              </div>
            `;
          })
          .join('');
      }

      function renderDespatchLog() {
        const listEl = document.getElementById('despatch-log-list');
        const countBadge = document.getElementById('despatch-count-badge');
        if (countBadge) countBadge.textContent = `${state.despatchLogs.length} RUNS`;
        if (!listEl) return;

        listEl.innerHTML = state.despatchLogs
          .map(
            (d) => `
            <div class="p-3 rounded-xl bg-[#060b16] border border-slate-800 space-y-1">
              <div class="flex items-center justify-between gap-2">
                <span class="text-[11px] font-mono font-bold text-emerald-400">${escapeHtml(d.id)}</span>
                <span class="text-[10px] font-mono text-slate-400">${escapeHtml(d.timestamp)}</span>
              </div>
              <div class="text-xs font-bold text-white">${escapeHtml(d.target)}</div>
              <div class="text-[11px] font-mono text-sky-300">+${escapeHtml(String(d.crewSize))} NPC Crew &bull; ${escapeHtml(d.sectorCode)}</div>
              <p class="text-[11px] text-slate-400 leading-snug">${escapeHtml(d.note)}</p>
            </div>
          `
          )
          .join('');
      }

      function renderProjects() {
        const listEl = document.getElementById('projects-viewer-list');
        if (!listEl) return;

        listEl.innerHTML = state.projects
          .map((p, idx) => {
            const pct = Math.min(100, Number(p.progress || 0));
            const isComplete = pct >= 100;
            return `
              <div class="p-3 rounded-xl bg-[#060b16] border border-slate-800 space-y-2">
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <div class="text-[10px] font-mono text-sky-400">${escapeHtml(p.code)} &bull; ${escapeHtml(p.sector)}</div>
                    <div class="text-xs font-bold text-white">${escapeHtml(p.title)}</div>
                  </div>
                  <span class="px-2 py-0.5 rounded text-[10px] font-mono font-bold ${isComplete ? 'bg-emerald-400/15 text-emerald-300 border border-emerald-400/30' : 'bg-sky-400/10 text-sky-300 border border-sky-400/25'}">
                    ${pct}%
                  </span>
                </div>

                <div class="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div class="h-full rounded-full ${isComplete ? 'bg-emerald-400' : 'bg-sky-400'}" style="width: ${pct}%"></div>
                </div>

                <div class="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
                  <span>${escapeHtml(p.stage)} &bull; ${escapeHtml(String(p.crew))} NPCs</span>
                  <button
                    type="button"
                    data-advance-idx="${idx}"
                    class="advance-proj-btn px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-slate-700 transition"
                  >
                    ${isComplete ? 'Completed' : 'Advance +10%'}
                  </button>
                </div>
              </div>
            `;
          })
          .join('');

        listEl.querySelectorAll('.advance-proj-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            const idx = Number(btn.getAttribute('data-advance-idx'));
            const proj = state.projects[idx];
            if (!proj || proj.progress >= 100) return;
            proj.progress = Math.min(100, proj.progress + 10);
            if (proj.progress >= 100) proj.stage = 'Level 10 Commissioning Complete';
            pushInboxAlert(
              'projects',
              proj.progress >= 100 ? 'HIGH' : 'MEDIUM',
              `Project Progress: ${proj.title} (${proj.progress}%)`,
              `AI Triage: ${proj.code} in ${proj.sector} is now at ${proj.progress}% (${proj.stage}).`
            );
            showBanner(`Advanced ${proj.title} to ${proj.progress}%`);
            renderAll();
          });
        });
      }

      let activeInboxCategory = 'all';

      function renderInbox() {
        const listEl = document.getElementById('inbox-list');
        if (!listEl) return;

        const items = state.inbox.filter(
          (m) => activeInboxCategory === 'all' || m.category === activeInboxCategory
        );

        if (items.length === 0) {
          listEl.innerHTML = `<div class="p-4 rounded-xl bg-[#060b16] border border-slate-800 text-xs font-mono text-slate-400 text-center">No messages in this Intelligent Inbox filter.</div>`;
          return;
        }

        listEl.innerHTML = items
          .map((m) => {
            const prioStyle =
              m.priority === 'HIGH'
                ? 'bg-emerald-400/15 text-emerald-300 border-emerald-400/30'
                : 'bg-sky-400/10 text-sky-300 border-sky-400/25';

            return `
              <div class="p-3 rounded-xl ${m.unread ? 'bg-[#132038] border-sky-400/40' : 'bg-[#060b16] border-slate-800'} border space-y-1.5 transition">
                <div class="flex items-center justify-between gap-2">
                  <div class="flex items-center gap-1.5 flex-wrap">
                    ${m.unread ? '<span class="w-2 h-2 rounded-full bg-emerald-400"></span>' : ''}
                    <span class="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold border ${prioStyle}">${escapeHtml(m.priority)}</span>
                    <span class="text-[10px] font-mono uppercase text-slate-400">${escapeHtml(m.category)}</span>
                  </div>
                  <span class="text-[10px] font-mono text-slate-400">${escapeHtml(m.time)}</span>
                </div>

                <div class="text-xs font-bold text-white">${escapeHtml(m.title)}</div>
                <p class="text-[11px] text-slate-300 leading-relaxed">${escapeHtml(m.summary)}</p>

                <div class="pt-1 flex justify-end">
                  <button
                    type="button"
                    data-msg-id="${escapeHtml(m.id)}"
                    class="toggle-read-btn text-[10px] font-mono text-sky-400 hover:text-sky-300"
                  >
                    ${m.unread ? 'Mark Read' : 'Mark Unread'}
                  </button>
                </div>
              </div>
            `;
          })
          .join('');

        listEl.querySelectorAll('.toggle-read-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-msg-id');
            const targetMsg = state.inbox.find((x) => x.id === id);
            if (targetMsg) {
              targetMsg.unread = !targetMsg.unread;
              renderAll();
            }
          });
        });
      }

      // =====================================================================
      // EVENT HANDLERS (FORMS, COMMODITIES, DESPATCH, INBOX, SNAPSHOT)
      // =====================================================================
      document.getElementById('build-asset-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const nameInput = document.getElementById('bldg-name');
        const districtInput = document.getElementById('bldg-district');
        const typeInput = document.getElementById('bldg-type');
        const qbcInput = document.getElementById('bldg-qbc');
        const zarInput = document.getElementById('bldg-zar');

        const name = (nameInput?.value || '').trim();
        if (!name) return;

        const district = districtInput?.value || 'Jozi CBD';
        const type = typeInput?.value || 'Commercial Tower';
        const valuationQbc = Math.max(100, Number(qbcInput?.value || 45000));
        const valuationZar = Math.max(1000, Number(zarInput?.value || valuationQbc * 18.4));
        const assetId = 'QBK-AST-' + Math.floor(1040 + Math.random() * 8900);

        const newAsset = {
          assetId,
          name,
          district,
          type,
          valuationQbc,
          valuationZar,
          lienStatus: 'REGISTERED LIEN (QBK-V6)',
          leasedTo: null,
        };

        state.bankAssets.unshift(newAsset);

        // Also mirror a new build project into Project Viewer
        state.projects.unshift({
          id: 'PRJ-' + Math.floor(100 + Math.random() * 899),
          code: assetId,
          title: `${name} (${type})`,
          sector: district,
          stage: 'Bank Collateralized & Active',
          progress: 65,
          crew: 45,
        });

        pushInboxAlert(
          'bank',
          'HIGH',
          `Auto-Registered Asset: ${name} (${assetId})`,
          `AI Triage: Automatically registered under Quebec Bank V6 in ${district} for ${valuationQbc.toLocaleString()} QbC / R ${valuationZar.toLocaleString()} ZAR.`
        );

        if (nameInput) nameInput.value = '';
        showBanner(`Constructed & auto-registered ${name} (${assetId}) under Quebec Bank V6.`);
        renderAll();
      });

      document.getElementById('lease-bond-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const assetId = document.getElementById('bond-asset-select')?.value;
        const lessee = (document.getElementById('bond-player-handle')?.value || '').trim();
        const termMonths = Math.max(1, Number(document.getElementById('bond-term-months')?.value || 12));
        const monthlyQbc = Math.max(50, Number(document.getElementById('bond-monthly-qbc')?.value || 1500));
        const yieldPct = Math.max(0.5, Number(document.getElementById('bond-yield-pct')?.value || 6.0));

        const asset = state.bankAssets.find((a) => a.assetId === assetId);
        if (!asset || !lessee) return;

        const bondId = 'QBK-BND-' + Math.floor(9010 + Math.random() * 890);
        const principalQbc = termMonths * monthlyQbc;

        asset.leasedTo = lessee;

        state.bondNotes.unshift({
          bondId,
          assetId: asset.assetId,
          assetName: asset.name,
          lessee,
          termMonths,
          monthlyQbc,
          principalQbc,
          yieldPct,
          issuedAt: formatTimeSAST(),
        });

        pushInboxAlert(
          'bank',
          'HIGH',
          `Lease Bond Note Issued: ${bondId} for ${lessee}`,
          `AI Triage: ${lessee} leased ${asset.name} (${asset.assetId}) for ${termMonths}m at ${monthlyQbc.toLocaleString()} QbC/mo (${principalQbc.toLocaleString()} QbC bond principal @ ${yieldPct}% yield).`
        );

        document.getElementById('bond-player-handle').value = '';
        showBanner(`Issued Bond Note ${bondId} to ${lessee} for ${asset.name}.`);
        renderAll();
      });

      document.getElementById('demand-multiplier')?.addEventListener('input', (e) => {
        state.demandMultiplier = Number(e.target.value || 1);
        renderAll();
      });

      document.getElementById('sim-market-tick-btn')?.addEventListener('click', () => {
        let topMover = state.commodities[0];
        let bestAbs = 0;

        state.commodities.forEach((c) => {
          const swing = (Math.random() - 0.42) * 3.8;
          c.delta24h = Number(Math.max(-9.5, Math.min(12.5, c.delta24h + swing)).toFixed(1));
          const priceFactor = 1 + swing / 100;
          c.priceQbc = Math.max(120, Math.round(c.priceQbc * priceFactor));
          c.outputIdx = Math.max(55, Math.min(100, Math.round(c.outputIdx + (Math.random() - 0.45) * 6)));

          if (Math.abs(swing) > bestAbs) {
            bestAbs = Math.abs(swing);
            topMover = c;
          }
        });

        const econ = computeEconomyMetrics();
        pushInboxAlert(
          'commodities',
          'MEDIUM',
          `10-Commodity Market Tick: Index at ${econ.indexPoints.toFixed(1)} PTS`,
          `AI Triage: ${topMover.name} (${topMover.symbol}) led the tick at ${topMover.priceQbc} QbC (${topMover.delta24h >= 0 ? '+' : ''}${topMover.delta24h}%). Treasury yield now +${econ.totalYieldQbc.toFixed(1)} QbC/cycle.`
        );

        showBanner(`Market tick simulated — 10-Commodity Index: ${econ.indexPoints.toFixed(1)} PTS.`);
        renderAll();
      });

      document.getElementById('level10-despatch-btn')?.addEventListener('click', () => {
        const target = document.getElementById('despatch-target-select')?.value || 'All Level 10 Sectors';
        const crewSize = Math.floor(85 + Math.random() * 95);
        const logId = 'DSP-' + Math.floor(600 + Math.random() * 399);
        const nowStr = formatTimeSAST();

        state.npcsDispatchedTotal += crewSize;
        state.despatchLogs.unshift({
          id: logId,
          target,
          crewSize,
          sectorCode: 'L10-DISP',
          timestamp: nowStr,
          note: `Level 10 autonomous crew deployed to ${target}; telemetry & safety checks active.`,
        });
        if (state.despatchLogs.length > 20) {
          state.despatchLogs = state.despatchLogs.slice(0, 20);
        }

        document.getElementById('despatch-receipt-badge').textContent = `Last Despatch: ${logId} (+${crewSize} NPCs @ ${nowStr})`;

        pushInboxAlert(
          'despatch',
          'HIGH',
          `Level 10 Despatch ${logId}: +${crewSize} NPCs to ${target}`,
          `AI Triage: Total active NPC force is now ${state.npcsDispatchedTotal.toLocaleString()}. Route & asset security confirmed.`
        );

        showBanner(`Level 10 Despatch ${logId} sent +${crewSize} NPCs to ${target}.`);
        renderAll();
      });

      document.getElementById('add-quick-project-btn')?.addEventListener('click', () => {
        const num = state.projects.length + 1;
        const proj = {
          id: 'PRJ-' + Math.floor(200 + Math.random() * 799),
          code: `QW-V6-L10-0${num}`,
          title: `Level 10 Orbital & Grid Node #${num}`,
          sector: 'Milky Way / Jozi Link',
          stage: 'Deployment Ready',
          progress: 40,
          crew: 60,
        };
        state.projects.unshift(proj);
        pushInboxAlert(
          'projects',
          'MEDIUM',
          `New Project Queued: ${proj.title}`,
          `AI Triage: Added ${proj.code} in ${proj.sector} at 40% progress with 60 assigned NPCs.`
        );
        showBanner(`Added project ${proj.title} to Project Viewer.`);
        renderAll();
      });

      document.querySelectorAll('.inbox-tab').forEach((tab) => {
        tab.addEventListener('click', () => {
          activeInboxCategory = tab.getAttribute('data-inbox-cat') || 'all';
          document.querySelectorAll('.inbox-tab').forEach((t) => {
            const active = t === tab;
            t.className = active
              ? 'inbox-tab px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold bg-sky-400 text-slate-950 shrink-0 transition'
              : 'inbox-tab px-2.5 py-1 rounded-lg text-[11px] font-mono bg-[#060b16] hover:bg-slate-800 text-slate-300 border border-slate-800 shrink-0 transition';
          });
          renderInbox();
        });
      });

      document.getElementById('mark-all-read-btn')?.addEventListener('click', () => {
        state.inbox.forEach((m) => {
          m.unread = false;
        });
        renderAll();
      });

      document.getElementById('dismiss-banner-btn')?.addEventListener('click', () => {
        document.getElementById('global-banner')?.classList.add('hidden');
      });

      // Snapshot Modal
      const snapshotModal = document.getElementById('snapshot-modal');
      const snapshotPre = document.getElementById('snapshot-json-pre');
      const snapshotStatus = document.getElementById('snapshot-copy-status');

      document.getElementById('export-snapshot-btn')?.addEventListener('click', () => {
        if (snapshotPre) {
          snapshotPre.textContent = JSON.stringify(
            {
              entity: 'K2026244798',
              level: 10,
              mode: 'DEMO MODE — NON-SETTLEMENT',
              timestampSAST: formatTimeSAST(),
              economy: computeEconomyMetrics(),
              state,
            },
            null,
            2
          );
        }
        if (snapshotStatus) snapshotStatus.textContent = '';
        snapshotModal?.classList.remove('hidden');
      });

      document.getElementById('copy-snapshot-btn')?.addEventListener('click', () => {
        const text = snapshotPre?.textContent || '';
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        let ok = false;
        try {
          ok = document.execCommand('copy');
        } catch (_e) {
          ok = false;
        }
        document.body.removeChild(ta);
        if (snapshotStatus) {
          snapshotStatus.textContent = ok ? 'Snapshot JSON copied to clipboard.' : 'Ready to select/copy below.';
        }
      });

      function closeSnapshotModal() {
        snapshotModal?.classList.add('hidden');
      }
      document.getElementById('close-snapshot-btn')?.addEventListener('click', closeSnapshotModal);
      document.getElementById('done-snapshot-btn')?.addEventListener('click', closeSnapshotModal);

      document.getElementById('reset-state-btn')?.addEventListener('click', () => {
        state = createDefaultState();
        localStorage.removeItem(STORAGE_KEY);
        showBanner('Reset Level 10 demo state to initial defaults.');
        renderAll();
      });

      // Clock tick
      const clockEl = document.getElementById('live-clock');
      function tickClock() {
        if (clockEl) clockEl.textContent = formatTimeSAST();
      }

      tickClock();
      renderAll();
      setInterval(tickClock, 1000);
    })();
  </script>
</body>
</html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>3D Smart TV & Multi-Transport Stereo</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
  <style>
    * {
      box-sizing: border-box;
      user-select: none;
      -webkit-user-select: none;
    }
    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
      background-color: #060b16;
      color: #f8fafc;
    }
    #canvas-container {
      position: fixed;
      inset: 0;
      width: 100%;
      height: 100%;
    }
    canvas {
      display: block;
      width: 100%;
      height: 100%;
      cursor: grab;
    }
    canvas:active {
      cursor: grabbing;
    }
    .custom-scroll::-webkit-scrollbar {
      width: 6px;
    }
    .custom-scroll::-webkit-scrollbar-track {
      background: rgba(15, 23, 42, 0.55);
      border-radius: 9999px;
    }
    .custom-scroll::-webkit-scrollbar-thumb {
      background: rgba(148, 163, 184, 0.35);
      border-radius: 9999px;
    }
    input[type="range"] {
      accent-color: #38bdf8;
    }
  </style>
</head>
<body>
  <!-- Fullscreen 3D Canvas Container -->
  <div id="canvas-container"></div>

  <!-- Hidden Media Elements for Smart TV VideoTexture & Custom Audio -->
  <video id="tv-video-el" class="hidden" playsinline crossorigin="anonymous" loop></video>
  <audio id="music-audio-el" class="hidden" crossorigin="anonymous"></audio>

  <!-- Top HUD Bar -->
  <div class="pointer-events-none fixed top-0 left-0 right-0 z-20 p-2.5 sm:p-4 flex flex-wrap items-start justify-between gap-2">
    <!-- Mode, Stereo Zone & Telemetry -->
    <div class="pointer-events-auto bg-slate-950/85 backdrop-blur-md border border-white/10 rounded-2xl px-3.5 py-2.5 shadow-xl max-w-full">
      <div class="flex items-center gap-2 flex-wrap">
        <span id="mode-dot" class="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]"></span>
        <span id="mode-label" class="text-xs sm:text-sm font-bold tracking-wide uppercase text-white">Walking</span>
        <span id="stereo-zone-pill" class="text-[11px] px-2 py-0.5 rounded-full bg-fuchsia-500/20 border border-fuchsia-400/35 text-fuchsia-200 font-mono">
          Stereo: Apartment Speaker
        </span>
        <span id="cam-label" class="text-[11px] px-2 py-0.5 rounded-full bg-white/10 text-slate-300 font-medium">
          Chase Cam
        </span>
      </div>
      <div id="telemetry-text" class="mt-1 text-[11px] sm:text-xs text-slate-300 font-mono flex flex-wrap gap-x-3 gap-y-0.5">
        <span>SPD: 0.0 m/s</span>
        <span>ALT: 0.0 m</span>
        <span>TV: ON (CH 1)</span>
      </div>

      <!-- Quick Mode & Stereo Zone Switcher -->
      <div class="mt-2 pt-2 border-t border-white/10 flex flex-wrap items-center gap-1.5">
        <button data-quick-mode="walk" type="button" class="quick-mode-btn px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-sky-400 text-slate-950 shadow transition cursor-pointer">
          Walk
        </button>
        <button data-quick-mode="car" type="button" class="quick-mode-btn px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white/10 border border-white/10 text-slate-200 hover:bg-white/20 transition cursor-pointer">
          Car
        </button>
        <button data-quick-mode="boat" type="button" class="quick-mode-btn px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white/10 border border-white/10 text-slate-200 hover:bg-white/20 transition cursor-pointer">
          Boat
        </button>
        <button data-quick-mode="plane" type="button" class="quick-mode-btn px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white/10 border border-white/10 text-slate-200 hover:bg-white/20 transition cursor-pointer">
          Plane
        </button>
      </div>
    </div>

    <!-- Camera Focus Presets & Media Deck Toggle -->
    <div class="pointer-events-auto flex flex-wrap items-center gap-1.5 sm:gap-2">
      <button data-cam-preset="tv" type="button" class="cam-preset-btn px-2.5 py-2 rounded-xl bg-slate-950/85 hover:bg-slate-900 border border-white/10 text-[11px] font-semibold text-fuchsia-200 shadow-lg transition cursor-pointer">
        Apt / TV
      </button>
      <button data-cam-preset="overview" type="button" class="cam-preset-btn px-2.5 py-2 rounded-xl bg-slate-950/85 hover:bg-slate-900 border border-white/10 text-[11px] font-semibold text-slate-200 shadow-lg transition cursor-pointer">
        Overview
      </button>
      <button data-cam-preset="car" type="button" class="cam-preset-btn px-2.5 py-2 rounded-xl bg-slate-950/85 hover:bg-slate-900 border border-white/10 text-[11px] font-semibold text-emerald-200 shadow-lg transition cursor-pointer">
        Car
      </button>
      <button data-cam-preset="boat" type="button" class="cam-preset-btn px-2.5 py-2 rounded-xl bg-slate-950/85 hover:bg-slate-900 border border-white/10 text-[11px] font-semibold text-sky-200 shadow-lg transition cursor-pointer">
        Boat
      </button>
      <button data-cam-preset="plane" type="button" class="cam-preset-btn px-2.5 py-2 rounded-xl bg-slate-950/85 hover:bg-slate-900 border border-white/10 text-[11px] font-semibold text-amber-200 shadow-lg transition cursor-pointer">
        Plane
      </button>
      <button id="btn-reset-world" type="button" class="px-2.5 py-2 rounded-xl bg-slate-950/85 hover:bg-slate-900 border border-white/10 text-[11px] font-semibold text-slate-200 shadow-lg transition cursor-pointer">
        Reset
      </button>
      <button id="btn-toggle-media" type="button" class="px-3 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 active:scale-95 text-xs font-bold text-slate-950 shadow-lg transition cursor-pointer">
        Smart TV & Stereo [M]
      </button>
    </div>
  </div>

  <!-- Toast & Proximity Prompt -->
  <div class="pointer-events-none fixed bottom-28 sm:bottom-24 left-1/2 -translate-x-1/2 z-20 w-[92%] max-w-lg flex flex-col items-center gap-2 text-center">
    <div id="status-toast" class="hidden px-4 py-1.5 rounded-full bg-amber-400/95 text-slate-950 text-xs font-bold shadow-lg transition-all"></div>
    <div id="prompt-banner" class="hidden px-4 py-2 rounded-2xl bg-slate-950/90 backdrop-blur-md border border-sky-400/45 text-xs sm:text-sm font-medium text-white shadow-2xl">
      Press <kbd class="px-1.5 py-0.5 mx-0.5 rounded bg-white/15 font-mono text-sky-300">E</kbd> to interact
    </div>
  </div>

  <!-- Collapsible Smart TV & Multi-Transport Stereo Deck -->
  <aside id="media-drawer" class="fixed top-20 right-2.5 sm:right-4 z-30 w-[calc(100vw-1.25rem)] sm:w-[425px] max-h-[75vh] overflow-y-auto custom-scroll bg-slate-950/95 backdrop-blur-xl border border-sky-400/30 rounded-2xl p-3.5 sm:p-4 shadow-2xl space-y-3 text-xs">
    <div class="flex items-center justify-between pb-2 border-b border-white/10">
      <div>
        <h2 class="text-sm font-bold text-white flex items-center gap-1.5">
          <span class="w-2 h-2 rounded-full bg-sky-400"></span>
          Smart TV & Transport Stereo Deck
        </h2>
        <p class="text-[11px] text-slate-400">Apartment Smart TV • Custom Playlist • Cabin Stereos</p>
      </div>
      <button id="btn-collapse-media" type="button" class="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-semibold text-slate-200 cursor-pointer">
        Hide
      </button>
    <div class="grid grid-cols-3 gap-1.5 bg-white/5 p-1 rounded-xl border border-white/10">
      <button data-deck-tab="stereo" type="button" class="deck-tab py-1.5 rounded-lg text-[11px] font-bold bg-sky-500 text-slate-950 cursor-pointer">
        Stereo & Music
      </button>
      <button data-deck-tab="tv" type="button" class="deck-tab py-1.5 rounded-lg text-[11px] font-semibold text-slate-300 hover:bg-white/10 cursor-pointer">
        Smart TV & Local
      </button>
      <button data-deck-tab="hub" type="button" class="deck-tab py-1.5 rounded-lg text-[11px] font-semibold text-slate-300 hover:bg-white/10 cursor-pointer">
        Services Hub
      </button>
    </div>

    <!-- TAB 1: CUSTOM MUSIC & MULTI-TRANSPORT STEREO -->
    <div id="deck-tab-stereo" class="space-y-3">
      <!-- Active Stereo Routing Zone -->
      <div class="bg-white/5 border border-white/10 rounded-xl p-2.5 space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Stereo Routing Zone</span>
          <label class="flex items-center gap-1.5 text-[11px] text-sky-300 cursor-pointer">
            <input id="chk-auto-follow-zone" type="checkbox" checked class="rounded" />
            <span>Auto-follow mode</span>
          </label>
        </div>
        <div class="grid grid-cols-2 gap-1.5">
          <button data-stereo-zone="apartment" type="button" class="stereo-zone-btn py-1.5 px-2 rounded-lg text-[11px] font-semibold bg-fuchsia-500/25 border border-fuchsia-400 text-fuchsia-200 cursor-pointer">
            Apt Speaker
          </button>
          <button data-stereo-zone="car" type="button" class="stereo-zone-btn py-1.5 px-2 rounded-lg text-[11px] font-semibold bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 cursor-pointer">
            Car Cabin Stereo
          </button>
          
          <button data-stereo-zone="boat" type="button" class="stereo-zone-btn py-1.5 px-2 rounded-lg text-[11px] font-semibold bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 cursor-pointer">
            Boat Helm Stereo
          </button>
          <button data-stereo-zone="plane" type="button" class="stereo-zone-btn py-1.5 px-2 rounded-lg text-[11px] font-semibold bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 cursor-pointer">
            Plane Cockpit Stereo
          </button>
        </div>
        <div id="stereo-eq-profile" class="text-[10px] font-mono text-slate-400 bg-slate-900/80 px-2.5 py-1.5 rounded-lg border border-white/5">
          EQ Profile: Warm Lounge • Bass +2dB • Spatial Room
        </div>
      </div>

      <!-- Now Playing & Transport Controls -->
      <div class="bg-slate-900/90 border border-white/10 rounded-xl p-3 space-y-2.5">
        <div class="flex items-center justify-between gap-2">
          <div class="min-w-0">
            <div id="now-playing-title" class="text-xs font-bold text-white truncate">Island Sunset Synth (Built-in)</div>
            <div id="now-playing-meta" class="text-[10px] font-mono text-sky-300">Procedural Web Audio • Ready</div>
          </div>
          <span id="tv-duck-badge" class="hidden px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/40 text-amber-300 font-mono text-[10px] font-bold shrink-0">
            TV DUCKED
          </span>
        </div>

        <div class="grid grid-cols-4 gap-1.5">
          <button id="btn-music-prev" type="button" class="py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-bold cursor-pointer">⏮ Prev</button>
          <button id="btn-music-play" type="button" class="col-span-2 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-[11px] font-extrabold cursor-pointer">▶ Play</button>
          <button id="btn-music-next" type="button" class="py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-bold cursor-pointer">Next ⏭</button>
        </div>

        <div class="grid grid-cols-2 gap-2.5 pt-1">
          <div>
            <div class="flex justify-between text-[10px] text-slate-300 mb-1">
              <span>Master Volume</span>
              <span id="val-music-vol" class="font-mono text-sky-300">75%</span>
            </div>
            <input id="sl-music-vol" type="range" min="0" max="1" step="0.02" value="0.75" class="w-full" />
          </div>
          <div>
            <div class="flex justify-between text-[10px] text-slate-300 mb-1">
              <span>Bass / Warmth</span>
              <span id="val-music-bass" class="font-mono text-amber-300">+3 dB</span>
            </div>
            <input id="sl-music-bass" type="range" min="-6" max="10" step="1" value="3" class="w-full" />
          </div>
        </div>
      </div>

      <!-- Load Local Audio Files or Direct URL -->
      <div class="bg-white/5 border border-white/10 rounded-xl p-2.5 space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Add Your Music</span>
          <label class="px-2.5 py-1 rounded-lg bg-sky-500/25 hover:bg-sky-500/35 border border-sky-400/40 text-sky-200 text-[10px] font-bold cursor-pointer">
            + Audio Files
            <input id="input-audio-files" type="file" accept="audio/*" multiple class="hidden" />
          </label>
        </div>
        <div class="flex gap-1.5">
          <input id="input-audio-url" type="text" placeholder="Paste direct .mp3 / .ogg / stream URL..." class="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-white/15 text-[11px] text-white placeholder-slate-500 focus:outline-none focus:border-sky-400" />
          <button id="btn-add-audio-url" type="button" class="px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-bold cursor-pointer">
            Add URL
          </button>
        </div>
      </div>

      <!-- Playlist -->
      <div class="space-y-1.5">
        <div class="flex items-center justify-between text-[10px] uppercase tracking-wider text-slate-400 font-bold px-0.5">
          <span>Playlist Queue</span>
          <span id="playlist-count" class="font-mono text-sky-300">3 Tracks</span>
        </div>
        <div id="playlist-container" class="max-h-36 overflow-y-auto custom-scroll space-y-1"></div>
      </div>
    </div>

    <!-- TAB 2: APARTMENT SMART TV -->
    <div id="deck-tab-tv" class="hidden space-y-3">
      <div class="bg-white/5 border border-white/10 rounded-xl p-3 space-y-2.5">
        <div class="flex items-center justify-between">
          <div>
            <div class="text-xs font-bold text-white">Living Room 65" Smart TV</div>
            <div id="tv-source-label" class="text-[10px] font-mono text-fuchsia-300">Channel 1 • Harbor & Runway Feed</div>
          </div>
          <div class="flex items-center gap-1.5">
            <button id="btn-tv-power" type="button" class="px-2.5 py-1 rounded-lg bg-emerald-500/25 border border-emerald-400/40 text-emerald-200 font-bold text-[10px] cursor-pointer">
              POWER: ON
            </button>
            <button id="btn-tv-play" type="button" class="px-2.5 py-1 rounded-lg bg-sky-500/25 border border-sky-400/40 text-sky-200 font-bold text-[10px] cursor-pointer">
              PAUSE
            </button>
          </div>
        </div>

        <!-- Built-in Smart TV Channels -->
        <div class="grid grid-cols-2 gap-1.5">
          <button data-tv-ch="feed" type="button" class="tv-ch-btn py-1.5 px-2 rounded-lg text-[10px] font-bold bg-fuchsia-500/30 border border-fuchsia-400 text-fuchsia-200 cursor-pointer">
            CH 1: Harbor & Runway Cam
          </button>
          <button data-tv-ch="viz" type="button" class="tv-ch-btn py-1.5 px-2 rounded-lg text-[10px] font-bold bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 cursor-pointer">
            CH 2: Audio EQ Visualizer
          </button>
          <button data-tv-ch="weather" type="button" class="tv-ch-btn py-1.5 px-2 rounded-lg text-[10px] font-bold bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 cursor-pointer">
            CH 3: Island & Flight Ticker
          </button>
          <button data-tv-ch="synth" type="button" class="tv-ch-btn py-1.5 px-2 rounded-lg text-[10px] font-bold bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 cursor-pointer">
            CH 4: Horizon Sunset Loop
          </button>
        </div>

        <div>
          <div class="flex justify-between text-[10px] text-slate-300 mb-1">
            <span>TV Screen / Media Volume</span>
            <span id="val-tv-vol" class="font-mono text-fuchsia-300">60%</span>
          </div>
          <input id="sl-tv-vol" type="range" min="0" max="1" step="0.02" value="0.6" class="w-full" />
        </div>

        <label class="flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer">
          <input id="chk-duck-music" type="checkbox" checked class="rounded" />
          <span>Auto-duck stereo music when Smart TV is active</span>
        </label>
      </div>

      <!-- Local Video Upload & Direct Video URL -->
      <div class="bg-white/5 border border-white/10 rounded-xl p-2.5 space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Play Video on Smart TV</span>
          <label class="px-2.5 py-1 rounded-lg bg-fuchsia-500/25 hover:bg-fuchsia-500/35 border border-fuchsia-400/40 text-fuchsia-200 text-[10px] font-bold cursor-pointer">
            Upload Video
            <input id="input-video-file" type="file" accept="video/*" class="hidden" />
          </label>
        </div>
        <div class="flex gap-1.5">
          <input id="input-video-url" type="text" placeholder="Paste CORS-enabled .mp4 / .webm URL..." class="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-white/15 text-[11px] text-white placeholder-slate-500 focus:outline-none focus:border-fuchsia-400" />
          <button id="btn-play-video-url" type="button" class="px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-bold cursor-pointer">
            Load
          </button>
        </div>
        <button id="btn-tv-focus-cam" type="button" class="w-full py-1.5 rounded-lg bg-sky-500/25 hover:bg-sky-500/35 border border-sky-400/40 text-sky-200 font-bold text-[11px] cursor-pointer">
          Focus Camera on Living Room & Smart TV
        </button>
      </div>
    </div>

    <!-- TAB 3: STREAMING SERVICES HUB (SPOTIFY, YOUTUBE, APPLE MUSIC, SABC TV, NETFLIX, DSTV) -->
    <div id="deck-tab-hub" class="hidden space-y-3">
      <!-- Service Selector Pills -->
      <div class="grid grid-cols-3 gap-1.5">
        <button data-svc="spotify" type="button" class="svc-pill-btn py-1.5 px-2 rounded-lg text-[10px] font-bold bg-emerald-500/25 border border-emerald-400 text-emerald-200 cursor-pointer">
          Spotify
        </button>
        <button data-svc="youtube" type="button" class="svc-pill-btn py-1.5 px-2 rounded-lg text-[10px] font-bold bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 cursor-pointer">
          YouTube
        </button>
        <button data-svc="apple_music" type="button" class="svc-pill-btn py-1.5 px-2 rounded-lg text-[10px] font-bold bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 cursor-pointer">
          Apple Music
        </button>
        <button data-svc="sabc_tv" type="button" class="svc-pill-btn py-1.5 px-2 rounded-lg text-[10px] font-bold bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 cursor-pointer">
          SABC TV
        </button>
        <button data-svc="netflix" type="button" class="svc-pill-btn py-1.5 px-2 rounded-lg text-[10px] font-bold bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 cursor-pointer">
          Netflix
        </button>
        <button data-svc="dstv" type="button" class="svc-pill-btn py-1.5 px-2 rounded-lg text-[10px] font-bold bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 cursor-pointer">
          DStv
        </button>
      </div>

      <!-- Active Service Connector & Launcher Card -->
      <div id="svc-connector-card" class="bg-slate-900/95 border border-white/15 rounded-xl p-3 space-y-2.5">
        <div class="flex items-center justify-between gap-2">
          <div>
            <div id="svc-title" class="text-xs font-extrabold text-white">Spotify</div>
            <div id="svc-subtitle" class="text-[10px] text-slate-400">Cabin & Apartment Stereo Embed + Launcher</div>
          </div>
          <div class="flex items-center gap-1.5">
            <span id="svc-status-badge" class="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-slate-800 text-slate-300 border border-white/10">
              DISCONNECTED
            </span>
            <button id="btn-svc-connect" type="button" class="px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-[10px] cursor-pointer">
              Connect
            </button>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-1.5">
          <input id="svc-handle-input" type="text" placeholder="Account / Profile handle..." class="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-white/10 text-[11px] text-white placeholder-slate-500 focus:outline-none focus:border-sky-400" />
          <input id="svc-media-input" type="text" placeholder="URL / ID / Channel..." class="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-white/10 text-[11px] text-white placeholder-slate-500 focus:outline-none focus:border-sky-400" />
        </div>

        <!-- Optional Channel / Package Selector (used for SABC TV & DStv) -->
        <div id="svc-channel-row" class="hidden space-y-1">
          <div class="text-[10px] text-slate-400 font-semibold">Quick Channel / Package Switcher</div>
          <div id="svc-channel-buttons" class="grid grid-cols-2 gap-1"></div>
        </div>

        <!-- Action Buttons: Apply/Route to Stereo/TV, Open External, Fallback -->
        <div class="grid grid-cols-2 gap-1.5">
          <button id="btn-svc-route" type="button" class="py-1.5 px-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-[10px] cursor-pointer">
            Route to Active Stereo / TV
          </button>
          <a id="btn-svc-launch" href="https://open.spotify.com" target="_blank" rel="noopener noreferrer" class="py-1.5 px-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-white font-bold text-[10px] text-center flex items-center justify-center">
            Open Service ↗
          </a>
        </div>

        <!-- Notice & Local/Built-In Fallback -->
        <div id="svc-notice-box" class="bg-amber-500/10 border border-amber-400/30 rounded-lg p-2 text-[10px] text-amber-200 leading-relaxed">
          Spotify embeds play inside the card when a valid track/playlist/album URL is provided; full SDK playback or external app launch opens in a new tab.
        </div>

        <!-- Interactive Embed Container -->
        <div id="svc-embed-frame-wrap" class="rounded-xl overflow-hidden border border-white/10 bg-slate-950 min-h-[160px] flex items-center justify-center">
          <div id="svc-embed-placeholder" class="p-3 text-center text-[10px] text-slate-400">
            Enter a media URL/ID and click <strong>Route to Active Stereo / TV</strong> to load the interactive widget, or use built-in/local media fallback.
          </div>
        </div>
      </div>

      <!-- Connected Services Summary Strip -->
      <div class="bg-white/5 border border-white/10 rounded-xl p-2.5">
        <div class="text-[10px] uppercase tracking-wider text-slate-400 font-bold mb-1.5">Connected Services Status</div>
        <div id="svc-summary-grid" class="grid grid-cols-2 gap-1.5 text-[10px] font-mono"></div>
      </div>
    </div>
  </aside>

  <!-- Bottom Controls Bar -->
  <div class="fixed bottom-0 left-0 right-0 z-20 p-2.5 sm:p-3 flex flex-col sm:flex-row items-center justify-between gap-2 pointer-events-none">
    <div id="controls-guide" class="pointer-events-auto bg-slate-950/80 backdrop-blur-md border border-white/10 rounded-2xl px-3 py-2 text-[11px] text-slate-300 shadow-lg max-w-full">
      <div id="guide-text" class="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span><strong class="text-white">WASD / Arrows</strong> Move & Turn</span>
        <span><strong class="text-white">Space</strong> Jump</span>
        <span><strong class="text-white">E</strong> Board / Watch TV</span>
        <span><strong class="text-white">M</strong> TV & Stereo</span>
        <span><strong class="text-white">Drag</strong> Orbit</span>
      </div>
    </div>

    <div class="pointer-events-auto flex items-center gap-2 bg-slate-950/85 backdrop-blur-md border border-white/10 rounded-2xl p-1.5 shadow-xl">
      <div class="grid grid-cols-3 gap-1">
        <div></div>
        <button data-ctrl="forward" type="button" class="ctrl-btn w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 active:bg-sky-500/40 text-xs font-bold flex items-center justify-center cursor-pointer" title="Forward / Pitch Down (W / Up)">▲</button>
        <div></div>
        <button data-ctrl="left" type="button" class="ctrl-btn w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 active:bg-sky-500/40 text-xs font-bold flex items-center justify-center cursor-pointer" title="Left / Roll Left (A / Left)">◀</button>
        <button data-ctrl="backward" type="button" class="ctrl-btn w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 active:bg-sky-500/40 text-xs font-bold flex items-center justify-center cursor-pointer" title="Brake / Pitch Up (S / Down)">▼</button>
        <button data-ctrl="right" type="button" class="ctrl-btn w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 active:bg-sky-500/40 text-xs font-bold flex items-center justify-center cursor-pointer" title="Right / Roll Right (D / Right)">▶</button>
      </div>

      <div class="flex flex-col gap-1 pl-1 border-l border-white/10">
        <button data-ctrl="up" type="button" class="ctrl-btn px-2.5 h-8 rounded-xl bg-white/10 hover:bg-white/20 active:bg-sky-500/40 text-[11px] font-semibold cursor-pointer" title="Jump / Throttle Up (Space)">Space ↑</button>
        <button data-ctrl="down" type="button" class="ctrl-btn px-2.5 h-8 rounded-xl bg-white/10 hover:bg-white/20 active:bg-sky-500/40 text-[11px] font-semibold cursor-pointer" title="Throttle Down / Brake (Shift)">Shift ↓</button>
      </div>

      <div class="flex flex-col gap-1 pl-1 border-l border-white/10">
        <button id="btn-board-exit" type="button" class="px-3 h-8 rounded-xl bg-emerald-500/25 hover:bg-emerald-500/35 border border-emerald-400/40 text-[11px] font-semibold text-emerald-200 cursor-pointer">
          Board [E]
        </button>
        <button data-ctrl="yawLeft" type="button" class="hidden md:inline-flex items-center justify-center px-2 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-[10px] font-semibold text-slate-300 cursor-pointer" title="Rudder / Yaw (Q / R)">Q/R Yaw</button>
      </div>
    </div>
  </div>

  <script>
    (function () {
      'use strict';

      // =========================================================================
      // 1. MODES, STEREO ZONES, SMART TV STATE & PLAYLIST
      // =========================================================================
      const TransportMode = Object.freeze({
        WALKING: 'Walking',
        PILOTING_CAR: 'PilotingCar',
        PILOTING_BOAT: 'PilotingBoat',
        PILOTING_PLANE: 'PilotingPlane'
      });

      const STEREO_PROFILES = {
        apartment: {
          label: 'Apartment Speaker',
          eqText: 'EQ Profile: Warm Lounge • Bass +3dB • Living Room Tower',
          pos: { x: 10, y: 3.4, z: 24 }
        },
        car: {
          label: 'Car Cabin Stereo',
          eqText: 'EQ Profile: Cabin Punch • Tight Bass • Door Speakers',
          pos: { x: 8, y: 3.2, z: 14 }
        },
        boat: {
          label: 'Boat Helm Stereo',
          eqText: 'EQ Profile: Marine Open-Air • Crisp Mids • Helm Array',
          pos: { x: -38, y: 2.2, z: 12 }
        },
        plane: {
          label: 'Plane Cockpit Stereo',
          eqText: 'EQ Profile: Cockpit Headset/Cabin • Clear Vocals • Avionics',
          pos: { x: 48, y: 3.8, z: 54 }
        }
      };

      const playlist = [
        { id: 'synth-1', title: 'Island Sunset Synth', sourceType: 'builtin', bpm: 96, rootFreq: 110, pattern: [0, 3, 7, 10, 7, 3] },
        { id: 'synth-2', title: 'Harbor Cruise Groove', sourceType: 'builtin', bpm: 112, rootFreq: 130.81, pattern: [0, 7, 12, 10, 7, 5] },
        { id: 'synth-3', title: 'Runway Ascent Pulse', sourceType: 'builtin', bpm: 124, rootFreq: 146.83, pattern: [0, 3, 7, 12, 15, 12] }
      ];

      const musicState = {
        trackIndex: 0,
        playing: false,
        volume: 0.75,
        bassDb: 3,
        activeZone: 'apartment',
        autoFollowZone: true,
        stepCounter: 0,
        stepTimer: 0
      };

      const tvState = {
        powerOn: true,
        paused: false,
        channel: 'feed', // 'feed' | 'viz' | 'weather' | 'synth' | 'custom_video' | 'sabc_tv' | 'netflix' | 'dstv' | 'youtube'
        customVideoName: '',
        volume: 0.6,
        duckMusic: true,
        activeServiceLabel: ''
      };

      const servicesState = {
        activeId: 'spotify',
        spotify: {
          id: 'spotify',
          name: 'Spotify',
          subtitle: 'Cabin & Apartment Stereo Embed + Launcher',
          connected: false,
          handle: '@island_driver',
          mediaInput: 'https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M',
          launchUrl: 'https://open.spotify.com',
          mode: 'audio',
          notice: 'Spotify renders an interactive embed widget for track, album, or playlist URLs while driving stereo equalizer telemetry. Full account playback also opens via Open Service.'
        },
        youtube: {
          id: 'youtube',
          name: 'YouTube',
          subtitle: 'Video & Music IFrame Embed + 3D Telemetry Sync',
          connected: false,
          handle: '@harbor_flier',
          mediaInput: 'dQw4w9WgXcQ',
          launchUrl: 'https://www.youtube.com',
          mode: 'video',
          notice: 'YouTube plays via an embedded player in the Hub/TV deck. Note: browsers block WebGL VideoTexture from reading cross-origin YouTube iframes, so the 3D screen displays live sync & fallback visuals.'
        },
        apple_music: {
          id: 'apple_music',
          name: 'Apple Music',
          subtitle: 'Spatial Stereo Embed + MusicKit Launcher',
          connected: false,
          handle: '@sky_lounge',
          mediaInput: 'https://music.apple.com/us/playlist/todays-hits/pl.f4d106fed2bd41149aaacabb233eb5eb',
          launchUrl: 'https://music.apple.com',
          mode: 'audio',
          notice: 'Apple Music supports embedded playlist/album/song previews and external launch. Route it to Apartment, Car, Boat, or Plane stereo for live cabin equalizer animation.'
        },
        sabc_tv: {
          id: 'sabc_tv',
          name: 'SABC TV',
          subtitle: 'SABC 1 / 2 / 3 / Sport Launcher + 3D Screen Feed',
          connected: false,
          handle: 'Pretoria Lounge',
          mediaInput: 'SABC 1',
          launchUrl: 'https://www.sabcplus.com',
          mode: 'video',
          channels: ['SABC 1', 'SABC 2', 'SABC 3', 'SABC Sport'],
          notice: 'SABC live streams/portals often block direct iframe embedding or cross-origin texture capture. Use Open Service to launch SABC+ or tune the in-world 3D Smart TV channel feed below.'
        },
        netflix: {
          id: 'netflix',
          name: 'Netflix',
          subtitle: 'Companion Launcher + DRM/Embed Fallback',
          connected: false,
          handle: 'Living Room Profile',
          mediaInput: 'Night Flight Series',
          launchUrl: 'https://www.netflix.com',
          mode: 'video',
          notice: 'Netflix uses strict DRM and blocks iframe embedding and WebGL screen capture. Use Open Service to launch Netflix in a companion window, or keep the 3D Smart TV active with built-in/local media.'
        },
        dstv: {
          id: 'dstv',
          name: 'DStv',
          subtitle: 'DStv Stream Channels + Companion Launcher',
          connected: false,
          handle: 'DStv Compact Plus',
          mediaInput: 'SuperSport',
          launchUrl: 'https://www.dstv.com',
          mode: 'video',
          channels: ['DStv Stream', 'Mzansi Magic', 'SuperSport', 'Newsroom'],
          notice: 'DStv Stream is DRM-protected and restricts iframe/canvas embedding. Launch DStv in a companion tab/app and use the channel selector + 3D Smart TV fallback display in the apartment.'
        }
      };

      function extractYouTubeId(raw) {
        if (!raw) return '';
        const trimmed = raw.trim();
        if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
        const m = trimmed.match(/(?:v=|youtu\.be\/|embed\/)([a-zA-Z0-9_-]{11})/);
        return m ? m[1] : '';
      }

      function toSpotifyEmbedUrl(raw) {
        if (!raw) return '';
        const uriMatch = raw.trim().match(/^spotify:(track|playlist|album|episode|show):([a-zA-Z0-9]+)$/);
        if (uriMatch) return `https://open.spotify.com/embed/${uriMatch[1]}/${uriMatch[2]}`;
        const urlMatch = raw.trim().match(/open\.spotify\.com\/(?:intl-[a-z]{2}\/)?(track|playlist|album|episode|show)\/([a-zA-Z0-9]+)/);
        if (urlMatch) return `https://open.spotify.com/embed/${urlMatch[1]}/${urlMatch[2]}`;
        return '';
      }

      function toAppleMusicEmbedUrl(raw) {
        if (!raw) return '';
        const trimmed = raw.trim();
        if (trimmed.startsWith('https://embed.music.apple.com/')) return trimmed;
        if (trimmed.startsWith('https://music.apple.com/')) {
          return trimmed.replace('https://music.apple.com/', 'https://embed.music.apple.com/');
        }
        return '';
      }

      function renderServiceEmbed(svc) {
        const wrap = document.getElementById('svc-embed-frame-wrap');
        wrap.innerHTML = '';

        if (svc.id === 'youtube') {
          const vid = extractYouTubeId(svc.mediaInput);
          if (vid) {
            const iframe = document.createElement('iframe');
            iframe.src = `https://www.youtube.com/embed/${encodeURIComponent(vid)}?rel=0`;
            iframe.className = 'w-full h-44 border-0';
            iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
            iframe.allowFullscreen = true;
            wrap.appendChild(iframe);
            return;
          }
        } else if (svc.id === 'spotify') {
          const emb = toSpotifyEmbedUrl(svc.mediaInput);
          if (emb) {
            const iframe = document.createElement('iframe');
            iframe.src = emb;
            iframe.className = 'w-full h-40 border-0';
            iframe.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
            wrap.appendChild(iframe);
            return;
          }
        } else if (svc.id === 'apple_music') {
          const emb = toAppleMusicEmbedUrl(svc.mediaInput);
          if (emb) {
            const iframe = document.createElement('iframe');
            iframe.src = emb;
            iframe.className = 'w-full h-40 border-0';
            iframe.allow = 'autoplay *; encrypted-media *; fullscreen *; clipboard-write';
            wrap.appendChild(iframe);
            return;
          }
        }

        const ph = document.createElement('div');
        ph.className = 'p-3 text-center text-[10px] text-slate-300 space-y-1.5';
        ph.innerHTML = `
          <div class="font-bold text-white">${svc.name} • ${svc.mediaInput || 'Ready'}</div>
          <div class="text-slate-400">${svc.notice}</div>
        `;
        wrap.appendChild(ph);
      }

      function routeServiceToWorld(svc) {
        svc.connected = true;
        tvState.activeServiceLabel = `${svc.name}: ${svc.mediaInput || svc.handle}`;

        if (svc.mode === 'audio') {
          // Drive stereo equalizer & playback state
          if (!musicState.playing) {
            toggleMusicPlay(true);
          }
          const customIdx = playlist.findIndex((t) => t.id === `svc-${svc.id}`);
          const trackObj = {
            id: `svc-${svc.id}`,
            title: `${svc.name} (${svc.mediaInput || svc.handle})`,
            sourceType: 'builtin',
            bpm: svc.id === 'spotify' ? 114 : 108,
            rootFreq: svc.id === 'spotify' ? 130.81 : 123.47,
            pattern: [0, 4, 7, 12, 7, 4]
          };
          if (customIdx >= 0) playlist[customIdx] = trackObj;
          else playlist.push(trackObj);
          setTrackIndex(customIdx >= 0 ? customIdx : playlist.length - 1);
          showToast(`Routed ${svc.name} to ${STEREO_PROFILES[musicState.activeZone].label}`);
        } else {
          // Video / TV service -> route to Smart TV screen & apply ducking
          tvState.powerOn = true;
          tvState.paused = false;
          videoEl.pause();
          if (svc.id === 'sabc_tv' || svc.id === 'netflix' || svc.id === 'dstv' || svc.id === 'youtube') {
            tvState.channel = svc.id;
          } else {
            tvState.channel = 'viz';
          }
          updateAudioGains();
          showToast(`Smart TV tuned to ${svc.name} (${svc.mediaInput || 'Live'})`);
        }

        renderServiceEmbed(svc);
        syncMediaUI();
      }

      function toggleMusicPlay(forcePlay = null) {
        const nextPlay = forcePlay !== null ? forcePlay : !musicState.playing;
        musicState.playing = nextPlay;
        const track = playlist[musicState.trackIndex];

        if (nextPlay) {
          ensureAudioGraph();
          if (track && track.sourceType !== 'builtin') {
            audioEl.play().catch(() => showToast('Click again or check audio file/URL'));
          } else if (track) {
            const semitone = track.pattern[0] || 0;
            const freq = track.rootFreq * Math.pow(2, semitone / 12);
            playSynthNote(freq, 0.26, 0.14);
          }
        } else {
          audioEl.pause();
        }
        updateAudioGains();
        syncMediaUI();
      }

      function updateMusicSequencer(dt) {
        updateAudioGains();
        if (!musicState.playing) return;
        const track = playlist[musicState.trackIndex];
        if (!track || track.sourceType !== 'builtin') return;

        const stepDuration = 60 / (track.bpm * 2);
        musicState.stepTimer += dt;
        while (musicState.stepTimer >= stepDuration) {
          musicState.stepTimer -= stepDuration;
          const deg = track.pattern[musicState.stepCounter % track.pattern.length];
          const freq = track.rootFreq * Math.pow(2, deg / 12);
          playSynthNote(freq, stepDuration * 0.85, 0.12);
          musicState.stepCounter++;
        }
      }

      // =========================================================================
      // 3. THREE.JS WORLD, APARTMENT LOUNGE, SMART TV VIDEOTEXTURE & STEREO TOWERS
      // =========================================================================
      const container = document.getElementById('canvas-container');
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x7cc6fe);
      scene.fog = new THREE.FogExp2(0x9bd3fe, 0.0018);

      const camera = new THREE.PerspectiveCamera(
        60,
        container.clientWidth / Math.max(1, container.clientHeight),
        0.2,
        1200
      );

      let renderer;
      try {
        if (!window.THREE) throw new Error('Three.js failed to load.');
        renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
        renderer.setSize(container.clientWidth, container.clientHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.06;
        container.appendChild(renderer.domElement);
      } catch (err) {
        state.webglReady = false;
        container.innerHTML = `<div class="p-6 text-center text-rose-300">WebGL unavailable: ${err.message}</div>`;
      }

      const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x3f6212, 0.88);
      hemiLight.position.set(0, 120, 0);
      scene.add(hemiLight);

      const sunLight = new THREE.DirectionalLight(0xfffbeb, 1.38);
      sunLight.position.set(95, 130, 75);
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.width = 2048;
      sunLight.shadow.mapSize.height = 2048;
      sunLight.shadow.camera.near = 10;
      sunLight.shadow.camera.far = 380;
      const ext = 145;
      sunLight.shadow.camera.left = -ext;
      sunLight.shadow.camera.right = ext;
      sunLight.shadow.camera.top = ext;
      sunLight.shadow.camera.bottom = -ext;
      sunLight.shadow.bias = -0.0005;
      scene.add(sunLight);

      const WATER_LEVEL = 0.0;
      const DOCK_DECK_Y = 1.35;

      function smoothstep(e0, e1, x) {
        const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
        return t * t * (3 - 2 * t);
      }

      function runwayFlattenFactor(x, z) {
        const fx = 1 - smoothstep(10, 24, Math.abs(x - 48));
        const fz = 1 - smoothstep(68, 84, Math.abs(z - 24));
        return fx * fz;
      }

      function corridorFlattenFactor(x, z) {
        const t1 = Math.max(0, Math.min(1, ((x - 10) * -48 + (z - 20) * -8) / (48 * 48 + 8 * 8)));
        const d1 = Math.hypot(x - (10 + t1 * -48), z - (20 + t1 * -8));
        const t2 = Math.max(0, Math.min(1, ((x - 10) * 38 + (z - 20) * 34) / (38 * 38 + 34 * 34)));
        const d2 = Math.hypot(x - (10 + t2 * 38), z - (20 + t2 * 34));
        return 1 - smoothstep(6.0, 14.0, Math.min(d1, d2));
      }

      function getTerrainHeight(x, z) {
        const dist = Math.hypot(x * 0.88, z * 0.92);
        const islandMask = 1 - smoothstep(86, 152, dist);
        const harborDist = Math.hypot((x + 38) * 1.15, (z - 12) * 0.9);
        const harborCut = 1 - smoothstep(14, 34, harborDist);
        const hillNoise =
          Math.sin(x * 0.045) * Math.cos(z * 0.045) * 5.5 +
          Math.sin(x * 0.11 + 1.3) * Math.sin(z * 0.09 - 0.7) * 1.8;

        let h = -8.5 + islandMask * (10.5 + hillNoise) - (1 - harborCut) * 7.5;
        const cFactor = corridorFlattenFactor(x, z);
        if (cFactor > 0.001) h = h * (1 - cFactor) + 2.2 * cFactor;
        const rFactor = runwayFlattenFactor(x, z);
        if (rFactor > 0.001) h = h * (1 - rFactor) + 2.4 * rFactor;
        return h;
      }

      function getWaterHeight(x, z, t = state.worldTime) {
        return WATER_LEVEL + Math.sin(x * 0.09 + t * 1.75) * 0.22 + Math.cos(z * 0.11 + t * 1.35) * 0.18;
      }

      function buildTerrain() {
        const geo = new THREE.PlaneGeometry(340, 340, 150, 150);
        geo.rotateX(-Math.PI / 2);
        const pos = geo.attributes.position;
        const colors = new Float32Array(pos.count * 3);

        const cDeep = new THREE.Color(0xc2a36b);
        const cSand = new THREE.Color(0xe6cc8a);
        const cGrass = new THREE.Color(0x4d7c0f);
        const cHigh = new THREE.Color(0x65a30d);
        const cRoad = new THREE.Color(0x78716c);
        const cRunway = new THREE.Color(0x334155);
        const tmp = new THREE.Color();

        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i);
          const z = pos.getZ(i);
          const y = getTerrainHeight(x, z);
          pos.setY(i, y);

          if (y < -1.2) tmp.copy(cDeep);
          else if (y < 1.1) tmp.copy(cSand);
          else if (y < 5.5) tmp.copy(cGrass).lerp(cHigh, (y - 1.1) / 4.4);
          else tmp.copy(cHigh);

          const cF = corridorFlattenFactor(x, z);
          if (cF > 0.25) tmp.lerp(cRoad, (cF - 0.25) * 1.1);
          const rF = runwayFlattenFactor(x, z);
          if (rF > 0.2) tmp.lerp(cRunway, rF);

          colors[i * 3] = tmp.r;
          colors[i * 3 + 1] = tmp.g;
          colors[i * 3 + 2] = tmp.b;
        }

        geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geo.computeVertexNormals();
        const mesh = new THREE.Mesh(
          geo,
          new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, metalness: 0.04 })
        );
        mesh.receiveShadow = true;
        scene.add(mesh);
      }

      let waterMesh;
      let waterBasePos;
      function buildWater() {
        const geo = new THREE.PlaneGeometry(860, 860, 96, 96);
        geo.rotateX(-Math.PI / 2);
        waterBasePos = new Float32Array(geo.attributes.position.array);
        waterMesh = new THREE.Mesh(
          geo,
          new THREE.MeshStandardMaterial({
            color: 0x0284c7,
            roughness: 0.22,
            metalness: 0.35,
            transparent: true,
            opacity: 0.82
          })
        );
        waterMesh.position.y = WATER_LEVEL;
        waterMesh.receiveShadow = true;
        scene.add(waterMesh);
      }

      function updateWaterVisuals(t) {
        if (!waterMesh || !waterBasePos) return;
        const pos = waterMesh.geometry.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const bx = waterBasePos[i * 3];
          const bz = waterBasePos[i * 3 + 2];
          pos.setY(i, getWaterHeight(bx, bz, t) - WATER_LEVEL);
        }
        pos.needsUpdate = true;
        waterMesh.geometry.computeVertexNormals();
      }

      // Smart TV 2D Canvas + VideoTexture Bridge
      const tvCanvas = document.createElement('canvas');
      tvCanvas.width = 640;
      tvCanvas.height = 360;
      const tvCtx = tvCanvas.getContext('2d');
      const tvCanvasTex = new THREE.CanvasTexture(tvCanvas);
      tvCanvasTex.minFilter = THREE.LinearFilter;
      tvCanvasTex.magFilter = THREE.LinearFilter;

      const videoEl = document.getElementById('tv-video-el');
      const tvVideoTex = new THREE.VideoTexture(videoEl);
      tvVideoTex.minFilter = THREE.LinearFilter;
      tvVideoTex.magFilter = THREE.LinearFilter;

      let tvScreenMat;
      const eqBarMeshes = [];
      const aptPos = { x: 10, z: 22 };
      const APT_FLOOR_Y = 2.25;

      function buildApartmentAndTV() {
        const aptGroup = new THREE.Group();
        aptGroup.position.set(aptPos.x, APT_FLOOR_Y, aptPos.z);
        scene.add(aptGroup);

        // Hardwood lounge floor & back/side walls (open front for camera clarity)
        const floor = new THREE.Mesh(
          new THREE.BoxGeometry(11.5, 0.26, 9.5),
          new THREE.MeshStandardMaterial({ color: 0x3b281c, roughness: 0.65 })
        );
        floor.position.set(0, 0.13, 0);
        floor.receiveShadow = true;
        aptGroup.add(floor);

        const rug = new THREE.Mesh(
          new THREE.BoxGeometry(6.2, 0.04, 4.4),
          new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9 })
        );
        rug.position.set(0, 0.28, 0.4);
        rug.receiveShadow = true;
        aptGroup.add(rug);

        const backWall = new THREE.Mesh(
          new THREE.BoxGeometry(11.5, 4.4, 0.28),
          new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 })
        );
        backWall.position.set(0, 2.2, -4.5);
        backWall.castShadow = true;
        backWall.receiveShadow = true;
        aptGroup.add(backWall);

        // Sofa facing the Smart TV
        const sofaMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.78 });
        const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.55, 1.35), sofaMat);
        sofaBase.position.set(0, 0.52, 2.4);
        sofaBase.castShadow = true;
        const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.72, 0.36), sofaMat);
        sofaBack.position.set(0, 1.05, 2.9);
        sofaBack.castShadow = true;
        aptGroup.add(sofaBase, sofaBack);

        // Coffee Table
        const coffeeTable = new THREE.Mesh(
          new THREE.BoxGeometry(2.3, 0.44, 1.15),
          new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.6 })
        );
        coffeeTable.position.set(0, 0.46, 0.65);
        coffeeTable.castShadow = true;
        aptGroup.add(coffeeTable);

        // Media Console + 65" Smart TV on Wall / Stand
        const consoleUnit = new THREE.Mesh(
          new THREE.BoxGeometry(4.6, 0.56, 0.75),
          new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5, metalness: 0.3 })
        );
        consoleUnit.position.set(0, 0.54, -3.55);
        consoleUnit.castShadow = true;
        aptGroup.add(consoleUnit);

        const tvBezel = new THREE.Mesh(
          new THREE.BoxGeometry(4.4, 2.52, 0.14),
          new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.3, metalness: 0.7 })
        );
        tvBezel.position.set(0, 2.25, -3.55);
        tvBezel.castShadow = true;
        aptGroup.add(tvBezel);

        tvScreenMat = new THREE.MeshBasicMaterial({ map: tvCanvasTex });
        const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(4.12, 2.28), tvScreenMat);
        tvScreen.position.set(0, 2.25, -3.47);
        aptGroup.add(tvScreen);

        // Left & Right Apartment Speaker Towers with 3D Equalizer Bars
        for (const side of [-1, 1]) {
          const tower = new THREE.Mesh(
            new THREE.BoxGeometry(0.62, 1.45, 0.62),
            new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.45, metalness: 0.4 })
          );
          tower.position.set(side * 3.25, 0.98, -3.45);
          tower.castShadow = true;
          aptGroup.add(tower);

          for (let b = 0; b < 4; b++) {
            const bar = new THREE.Mesh(
              new THREE.BoxGeometry(0.08, 0.35, 0.05),
              new THREE.MeshBasicMaterial({ color: b % 2 === 0 ? 0x38bdf8 : 0xe879f9 })
            );
            bar.position.set(side * 3.25 + (b - 1.5) * 0.13, 1.15, -3.12);
            aptGroup.add(bar);
            eqBarMeshes.push(bar);
          }
        }
      }

      function renderSmartTVScreen(t) {
        if (!tvScreenMat) return;
        if (!tvState.powerOn) {
          tvScreenMat.map = tvCanvasTex;
          tvCtx.fillStyle = '#050811';
          tvCtx.fillRect(0, 0, tvCanvas.width, tvCanvas.height);
          tvCtx.fillStyle = '#475569';
          tvCtx.font = 'bold 20px Inter, sans-serif';
          tvCtx.textAlign = 'center';
          tvCtx.fillText('SMART TV STANDBY', tvCanvas.width / 2, tvCanvas.height / 2);
          tvCanvasTex.needsUpdate = true;
          return;
        }

        if (tvState.channel === 'custom_video' && videoEl.src) {
          tvScreenMat.map = tvVideoTex;
          tvVideoTex.needsUpdate = true;
          return;
        }

        tvScreenMat.map = tvCanvasTex;
        const w = tvCanvas.width;
        const h = tvCanvas.height;

        if (tvState.channel === 'feed') {
          tvCtx.fillStyle = '#071324';
          tvCtx.fillRect(0, 0, w, h);
          // Animated ocean & runway horizon feed
          const waveY = h * 0.58 + Math.sin(t * 2.5) * 14;
          tvCtx.fillStyle = '#0284c7';
          tvCtx.fillRect(0, waveY, w, h - waveY);
          tvCtx.fillStyle = '#38bdf8';
          tvCtx.fillRect(40, waveY + 25 + Math.cos(t * 3) * 8, w - 80, 5);

          tvCtx.fillStyle = '#f8fafc';
          tvCtx.font = 'bold 20px Inter, sans-serif';
          tvCtx.textAlign = 'left';
          tvCtx.fillText('LIVE FEED • HARBOR & RUNWAY CAM 01', 26, 38);
          tvCtx.fillStyle = '#34d399';
          tvCtx.font = 'bold 16px monospace';
          tvCtx.fillText(`WIND ${Math.round(12 + Math.sin(t * 0.7) * 4)} KT   SEA STATE CALM`, 26, h - 24);
        } else if (tvState.channel === 'viz') {
          tvCtx.fillStyle = '#090516';
          tvCtx.fillRect(0, 0, w, h);
          const track = playlist[musicState.trackIndex];
          tvCtx.fillStyle = '#e879f9';
          tvCtx.font = 'bold 20px Inter, sans-serif';
          tvCtx.textAlign = 'left';
        } else if (tvState.channel === 'sabc_tv' || tvState.channel === 'netflix' || tvState.channel === 'dstv' || tvState.channel === 'youtube') {
          const svcMap = {
            sabc_tv: servicesState.sabc_tv,
            netflix: servicesState.netflix,
            dstv: servicesState.dstv,
            youtube: servicesState.youtube
          };
          const svc = svcMap[tvState.channel];
          tvCtx.fillStyle = '#090d1a';
          tvCtx.fillRect(0, 0, w, h);
          tvCtx.fillStyle = '#38bdf8';
          tvCtx.fillRect(0, 0, w, 54);
          tvCtx.fillStyle = '#060b16';
          tvCtx.font = 'bold 20px Inter, sans-serif';
          tvCtx.textAlign = 'left';
          tvCtx.fillText(`SMART TV HUB • ${svc.name.toUpperCase()}`, 24, 34);

          tvCtx.fillStyle = '#f8fafc';
          tvCtx.font = 'bold 26px Inter, sans-serif';
          tvCtx.fillText(svc.mediaInput || svc.subtitle, 28, 125);

          tvCtx.fillStyle = '#cbd5e1';
          tvCtx.font = '16px Inter, sans-serif';
          tvCtx.fillText(`Profile: ${svc.handle}  |  Stereo: ${STEREO_PROFILES[musicState.activeZone].label.toUpperCase()}`, 28, 165);

          tvCtx.fillStyle = '#fbbf24';
          tvCtx.font = '15px monospace';
          tvCtx.fillText('Interactive embed/launcher active in Services Hub deck.', 28, 225);
          tvCtx.fillStyle = '#34d399';
          tvCtx.fillText('Local MP4/MP3 & built-in channels always available as fallback.', 28, 255);
        } else {
          // 'synth' horizon loop
          const grad = tvCtx.createLinearGradient(0, 0, 0, h);
          grad.addColorStop(0, '#1e1b4b');
          grad.addColorStop(0.55, '#be185d');
          grad.addColorStop(1, '#f59e0b');
          tvCtx.fillStyle = grad;
          tvCtx.fillRect(0, 0, w, h);
          tvCtx.fillStyle = 'rgba(254, 240, 138, 0.85)';
          tvCtx.beginPath();
          tvCtx.arc(w * 0.5, h * 0.56 + Math.sin(t * 1.2) * 8, 56, 0, Math.PI * 2);
          tvCtx.fill();
        }
        tvCanvasTex.needsUpdate = true;
      }

      function buildSurroundingWorld() {
        // Road & Runway strips
        const roadStrip = new THREE.Mesh(
          new THREE.BoxGeometry(7.5, 0.12, 56),
          new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 })
        );
        roadStrip.position.set(-14, 2.26, 16);
        roadStrip.rotation.y = 0.14;
        roadStrip.receiveShadow = true;
        scene.add(roadStrip);

        const runwayStrip = new THREE.Mesh(
          new THREE.BoxGeometry(14, 0.14, 126),
          new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9 })
        );
        runwayStrip.position.set(48, 2.44, 24);
        runwayStrip.receiveShadow = true;
        scene.add(runwayStrip);

        // Harbor Dock
        const dockDeck = new THREE.Mesh(
          new THREE.BoxGeometry(24, 0.35, 6.8),
          new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.84 })
        );
        dockDeck.position.set(-37, DOCK_DECK_Y, 12);
        dockDeck.castShadow = true;
        dockDeck.receiveShadow = true;
        scene.add(dockDeck);

        // Trees
        const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 });
        const crownMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8 });
        for (const [tx, tz] of [
          [22, 18], [26, 8], [-6, 36], [-18, 34], [24, 38], [-12, 4]
        ]) {
          const ty = getTerrainHeight(tx, tz);
          const tree = new THREE.Group();
          const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.38, 2.6, 7), trunkMat);
          trunk.position.y = 1.3;
          trunk.castShadow = true;
          const crown = new THREE.Mesh(new THREE.ConeGeometry(1.9, 4.4, 7), crownMat);
          crown.position.y = 4.1;
          crown.castShadow = true;
          tree.add(trunk, crown);
          tree.position.set(tx, ty - 0.1, tz);
          scene.add(tree);
        }
      }

      // =========================================================================
      // 4. PLAYER, CAR, BOAT & PLANE WITH CABIN STEREO INDICATORS
      // =========================================================================
      function createPlayerRig() {
        const root = new THREE.Group();
        const bodyGroup = new THREE.Group();
        root.add(bodyGroup);

        const torsoMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.55 });
        const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.75 });
        const skinMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.5 });

        const torso = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.96, 0.44), torsoMat);
        torso.position.y = 1.24;
        torso.castShadow = true;
        bodyGroup.add(torso);

        const head = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.54, 0.54), skinMat);
        head.position.set(0, 1.98, 0);
        head.castShadow = true;
        bodyGroup.add(head);

        const leftArmPivot = new THREE.Group();
        leftArmPivot.position.set(-0.52, 1.62, 0);
        const la = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.72, 0.24), torsoMat);
        la.position.y = -0.32;
        leftArmPivot.add(la);
        bodyGroup.add(leftArmPivot);

        const rightArmPivot = new THREE.Group();
        rightArmPivot.position.set(0.52, 1.62, 0);
        const ra = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.72, 0.24), torsoMat);
        ra.position.y = -0.32;
        rightArmPivot.add(ra);
        bodyGroup.add(rightArmPivot);

        const leftLegPivot = new THREE.Group();
        leftLegPivot.position.set(-0.2, 0.76, 0);
        const ll = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.76, 0.3), pantsMat);
        ll.position.y = -0.38;
        leftLegPivot.add(ll);
        bodyGroup.add(leftLegPivot);

        const rightLegPivot = new THREE.Group();
        rightLegPivot.position.set(0.2, 0.76, 0);
        const rl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.76, 0.3), pantsMat);
        rl.position.y = -0.38;
        rightLegPivot.add(rl);
        bodyGroup.add(rightLegPivot);

        return { root, bodyGroup, leftArmPivot, rightArmPivot, leftLegPivot, rightLegPivot };
      }

      const playerRig = createPlayerRig();
      const player = {
        pos: new THREE.Vector3(10, APT_FLOOR_Y + 0.26, 23.4),
        vel: new THREE.Vector3(),
        yaw: 0,
        walkSpeed: 7.5,
        jumpSpeed: 8.2,
        gravity: 21.0,
        onGround: true,
        walkPhase: 0,
        mesh: playerRig.root
      };
      scene.add(player.mesh);

      function buildCarMesh() {
        const g = new THREE.Group();
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(2.2, 0.72, 4.4),
          new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.35, metalness: 0.3 })
        );
        body.position.set(0, 1.05, 0);
        body.castShadow = true;
        const cabin = new THREE.Mesh(
          new THREE.BoxGeometry(1.7, 0.56, 1.8),
          new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 })
        );
        cabin.position.set(0, 1.62, 0.1);
        cabin.castShadow = true;
        // Stereo pod on dash
        const stereoPod = new THREE.Mesh(
          new THREE.BoxGeometry(0.65, 0.18, 0.22),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
        );
        stereoPod.position.set(0, 1.38, -0.55);
        g.add(body, cabin, stereoPod);

        const wheels = [];
        const tireMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
        for (const [wx, wy, wz, isFront] of [
          [-1.25, 0.55, -1.35, true],
          [1.25, 0.55, -1.35, true],
          [-1.25, 0.55, 1.35, false],
          [1.25, 0.55, 1.35, false]
        ]) {
          const piv = new THREE.Group();
          piv.position.set(wx, wy, wz);
          const spin = new THREE.Group();
          const tGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.44, 14);
          tGeo.rotateZ(Math.PI / 2);
          const tMesh = new THREE.Mesh(tGeo, tireMat);
          tMesh.castShadow = true;
          spin.add(tMesh);
          piv.add(spin);
          g.add(piv);
          wheels.push({ piv, spin, isFront });
        }
        const seatAnchor = new THREE.Object3D();
        seatAnchor.position.set(0, 1.25, 0.15);
        g.add(seatAnchor);
        return { g, wheels, stereoPod, seatAnchor };
      }

      function buildBoatMesh() {
        const g = new THREE.Group();
        const hull = new THREE.Mesh(
          new THREE.BoxGeometry(2.8, 1.0, 5.8),
          new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.35, metalness: 0.25 })
        );
        hull.position.set(0, 0.22, 0);
        hull.castShadow = true;
        const helmStereo = new THREE.Mesh(
          new THREE.BoxGeometry(0.75, 0.22, 0.25),
          new THREE.MeshBasicMaterial({ color: 0xe879f9 })
        );
        helmStereo.position.set(0, 1.02, -0.4);
        const prop = new THREE.Group();
        prop.position.set(0, -0.18, 3.25);
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.55, 0.06), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.8 }));
        prop.add(blade);
        g.add(hull, helmStereo, prop);
        const seatAnchor = new THREE.Object3D();
        seatAnchor.position.set(0, 0.92, 0.4);
        g.add(seatAnchor);
        return { g, prop, helmStereo, seatAnchor };
      }

      function buildPlaneMesh() {
        const g = new THREE.Group();
        const fuse = new THREE.Mesh(
          new THREE.BoxGeometry(1.38, 1.2, 6.2),
          new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35, metalness: 0.3 })
        );
        fuse.position.set(0, 1.05, 0);
        fuse.castShadow = true;
        const wing = new THREE.Mesh(
          new THREE.BoxGeometry(11.2, 0.18, 2.0),
          new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 })
        );
        wing.position.set(0, 1.28, -0.4);
        wing.castShadow = true;
        const cockpitStereo = new THREE.Mesh(
          new THREE.BoxGeometry(0.58, 0.16, 0.2),
          new THREE.MeshBasicMaterial({ color: 0x34d399 })
        );
        cockpitStereo.position.set(0, 1.72, -0.75);
        const prop = new THREE.Group();
        prop.position.set(0, 1.05, -3.45);
        const pBlade = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.2, 0.07), new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.8 }));
        prop.add(pBlade);
        g.add(fuse, wing, cockpitStereo, prop);
        const seatAnchor = new THREE.Object3D();
        seatAnchor.position.set(0, 1.25, -0.1);
        g.add(seatAnchor);
        return { g, prop, cockpitStereo, seatAnchor };
      }

      const carRig = buildCarMesh();
      scene.add(carRig.g);
      const carCraft = {
        mode: TransportMode.PILOTING_CAR,
        pos: new THREE.Vector3(8, getTerrainHeight(8, 14), 14),
        vel: new THREE.Vector3(),
        yaw: 0.25,
        pitch: 0,
        roll: 0,
        speed: 0,
        steerAngle: 0,
        wheelSpin: 0,
        boardingRadius: 5.5,
        mesh: carRig.g,
        rig: carRig
      };
      carRig.g.position.copy(carCraft.pos);
      carRig.g.rotation.set(0, carCraft.yaw, 0);

      const boatRig = buildBoatMesh();
      scene.add(boatRig.g);
      const boatCraft = {
        mode: TransportMode.PILOTING_BOAT,
        pos: new THREE.Vector3(-38, getWaterHeight(-38, 12, 0), 12),
        vel: new THREE.Vector3(),
        yaw: Math.PI / 2,
        pitch: 0,
        roll: 0,
        angVelYaw: 0,
        boardingRadius: 5.5,
        mesh: boatRig.g,
        rig: boatRig
      };
      boatRig.g.position.copy(boatCraft.pos);
      boatRig.g.rotation.set(0, boatCraft.yaw, 0);

      const planeRig = buildPlaneMesh();
      scene.add(planeRig.g);
      const planeCraft = {
        mode: TransportMode.PILOTING_PLANE,
        pos: new THREE.Vector3(48, getTerrainHeight(48, 54), 54),
        vel: new THREE.Vector3(),
        yaw: 0,
        pitch: 0,
        roll: 0,
        throttle: 0.25,
        stalled: false,
        boardingRadius: 6.5,
        mesh: planeRig.g,
        rig: planeRig
      };
      planeRig.g.position.copy(planeCraft.pos);
      planeRig.g.rotation.set(0, planeCraft.yaw, 0);

      const allCrafts = [carCraft, boatCraft, planeCraft];

      // =========================================================================
      // 5. BOARDING, DISEMBARKING & PHYSICS
      // =========================================================================
      function getActiveCraft() {
        if (state.mode === TransportMode.PILOTING_CAR) return carCraft;
        if (state.mode === TransportMode.PILOTING_BOAT) return boatCraft;
        if (state.mode === TransportMode.PILOTING_PLANE) return planeCraft;
        return null;
      }

      function applyStereoZoneForMode(targetMode) {
        if (!musicState.autoFollowZone) return;
        if (targetMode === TransportMode.PILOTING_CAR) musicState.activeZone = 'car';
        else if (targetMode === TransportMode.PILOTING_BOAT) musicState.activeZone = 'boat';
        else if (targetMode === TransportMode.PILOTING_PLANE) musicState.activeZone = 'plane';
        else {
          const nearApt = Math.hypot(player.pos.x - aptPos.x, player.pos.z - aptPos.z) < 7.5;
          musicState.activeZone = nearApt ? 'apartment' : 'apartment';
        }
      }

      function anchorPlayerToSeat(craft) {
        craft.mesh.updateMatrixWorld(true);
        const worldSeat = new THREE.Vector3();
        craft.rig.seatAnchor.getWorldPosition(worldSeat);
        player.pos.copy(worldSeat);
        player.mesh.position.copy(worldSeat);
        player.mesh.rotation.set(craft.pitch, craft.yaw, craft.roll, 'YXZ');
        playerRig.leftLegPivot.rotation.x = -1.2;
        playerRig.rightLegPivot.rotation.x = -1.2;
      }

      function findSafeExitPosition(craft) {
        if (craft === boatCraft && Math.hypot(boatCraft.pos.x - -37, boatCraft.pos.z - 12) < 16) {
          return new THREE.Vector3(-38, DOCK_DECK_Y + 0.05, 12);
        }
        const right = new THREE.Vector3(Math.cos(craft.yaw), 0, -Math.sin(craft.yaw));
        const left = right.clone().negate();
        for (const off of [right.multiplyScalar(3.5), left.multiplyScalar(3.5)]) {
          const cx = craft.pos.x + off.x;
          const cz = craft.pos.z + off.z;
          const gy = getTerrainHeight(cx, cz);
          const wy = getWaterHeight(cx, cz);
          if (gy >= wy + 0.15) return new THREE.Vector3(cx, gy + 0.05, cz);
        }
        return new THREE.Vector3(craft.pos.x + 3.2, Math.max(getTerrainHeight(craft.pos.x, craft.pos.z), WATER_LEVEL) + 0.1, craft.pos.z);
      }

      function switchToMode(targetMode, force = false) {
        if (state.mode === targetMode) return;
        const current = getActiveCraft();
        if (current) {
          if (!force && targetMode === TransportMode.WALKING) {
            if (current === planeCraft && (planeCraft.pos.y - getTerrainHeight(planeCraft.pos.x, planeCraft.pos.z) > 2.5 || planeCraft.vel.length() > 7.5)) {
              showToast('Land & slow down before exiting the plane!');
              return;
            }
            if (current === carCraft && Math.abs(carCraft.speed) > 9.5) {
              showToast('Slow down the car before exiting!');
              return;
            }
            if (current === boatCraft && boatCraft.vel.length() > 8.5) {
              showToast('Slow down the boat before exiting!');
              return;
            }
          }

          if (current === carCraft) {
            carCraft.speed *= 0.25;
            carCraft.vel.multiplyScalar(0.25);
          } else if (current === boatCraft) {
            boatCraft.vel.multiplyScalar(0.2);
            boatCraft.angVelYaw *= 0.2;
          } else if (current === planeCraft) {
            planeCraft.throttle = Math.min(planeCraft.throttle, 0.1);
            planeCraft.vel.multiplyScalar(0.25);
          }

          if (targetMode === TransportMode.WALKING) {
            player.pos.copy(findSafeExitPosition(current));
            player.vel.set(0, 0, 0);
            player.yaw = current.yaw;
            player.onGround = true;
            player.mesh.position.copy(player.pos);
            player.mesh.rotation.set(0, player.yaw, 0);
          }
        }

        state.mode = targetMode;
        state.camFocusTarget = null;
        state.camYawOffset = 0;
        applyStereoZoneForMode(targetMode);

        const nextCraft = getActiveCraft();
        if (nextCraft) {
          player.vel.set(0, 0, 0);
          anchorPlayerToSeat(nextCraft);
          showToast(`Boarded • ${STEREO_PROFILES[musicState.activeZone].label} active`);
        } else {
          showToast(`Walking • ${STEREO_PROFILES[musicState.activeZone].label} active`);
        }
        syncMediaUI();
      }

      function findNearestBoardableCraft() {
        let best = null;
        let bestDist = Infinity;
        for (const c of allCrafts) {
          const d = player.pos.distanceTo(c.pos);
          if (d <= c.boardingRadius && d < bestDist) {
            best = c;
            bestDist = d;
          }
        }
        return best;
      }

      function handleKeyE() {
        if (state.mode !== TransportMode.WALKING) {
          switchToMode(TransportMode.WALKING, false);
          return;
        }
        const craft = findNearestBoardableCraft();
        if (craft) {
          switchToMode(craft.mode, true);
          return;
        }
        const distApt = Math.hypot(player.pos.x - aptPos.x, player.pos.z - aptPos.z);
        if (distApt < 7.5) {
          state.camFocusTarget = state.camFocusTarget === 'tv' ? null : 'tv';
          showToast(state.camFocusTarget === 'tv' ? 'Watching Living Room Smart TV' : 'Returned to walk camera');
        } else {
          showToast('Walk near the Car, Boat, Plane or Apartment TV [E]');
        }
      }

      function updateWalking(dt) {
        const moveFwd = (isInputActive('forward') ? 1 : 0) - (isInputActive('backward') ? 1 : 0);
        const turnIn = (isInputActive('left') ? 1 : 0) - (isInputActive('right') ? 1 : 0);
        if (turnIn !== 0) player.yaw += turnIn * 2.5 * dt;

        const fwd = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
        player.vel.x = THREE.MathUtils.lerp(player.vel.x, fwd.x * moveFwd * player.walkSpeed, Math.min(1, dt * 10));
        player.vel.z = THREE.MathUtils.lerp(player.vel.z, fwd.z * moveFwd * player.walkSpeed, Math.min(1, dt * 10));

        if (isInputActive('up') && player.onGround) {
          player.vel.y = player.jumpSpeed;
          player.onGround = false;
        }
        player.vel.y -= player.gravity * dt;

        player.pos.x += player.vel.x * dt;
        player.pos.y += player.vel.y * dt;
        player.pos.z += player.vel.z * dt;

        const rDist = Math.hypot(player.pos.x, player.pos.z);
        if (rDist > 138) {
          const s = 138 / rDist;
          player.pos.x *= s;
          player.pos.z *= s;
        }

        let floorY = getTerrainHeight(player.pos.x, player.pos.z);
        if (Math.abs(player.pos.x - aptPos.x) <= 5.6 && Math.abs(player.pos.z - aptPos.z) <= 4.6) {
          floorY = Math.max(floorY, APT_FLOOR_Y + 0.26);
        }
        if (player.pos.x >= -49 && player.pos.x <= -25 && player.pos.z >= 8.6 && player.pos.z <= 15.4) {
          floorY = Math.max(floorY, DOCK_DECK_Y + 0.175);
        }

        if (player.pos.y <= floorY) {
          player.pos.y = floorY;
          player.vel.y = 0;
          player.onGround = true;
        } else {
          player.onGround = false;
        }

        player.mesh.position.copy(player.pos);
        player.mesh.rotation.set(0, player.yaw, 0);

        const hSpd = Math.hypot(player.vel.x, player.vel.z);
        if (player.onGround && hSpd > 0.35) {
          player.walkPhase += hSpd * 1.45 * dt;
          const sw = Math.sin(player.walkPhase) * 0.72;
          playerRig.leftLegPivot.rotation.x = sw;
          playerRig.rightLegPivot.rotation.x = -sw;
          playerRig.leftArmPivot.rotation.x = -sw * 0.8;
          playerRig.rightArmPivot.rotation.x = sw * 0.8;
        } else {
          playerRig.leftLegPivot.rotation.x = THREE.MathUtils.lerp(playerRig.leftLegPivot.rotation.x, 0, dt * 10);
          playerRig.rightLegPivot.rotation.x = THREE.MathUtils.lerp(playerRig.rightLegPivot.rotation.x, 0, dt * 10);
          playerRig.leftArmPivot.rotation.x = THREE.MathUtils.lerp(playerRig.leftArmPivot.rotation.x, 0, dt * 10);
          playerRig.rightArmPivot.rotation.x = THREE.MathUtils.lerp(playerRig.rightArmPivot.rotation.x, 0, dt * 10);
        }
      }

      function updateCar(dt) {
        const throttle = (isInputActive('forward') ? 1 : 0) - (isInputActive('backward') ? 1 : 0);
        const steer = (isInputActive('left') ? 1 : 0) - (isInputActive('right') ? 1 : 0);
        const brake = isInputActive('up') || isInputActive('down');

        carCraft.steerAngle = THREE.MathUtils.lerp(carCraft.steerAngle, steer * 0.45, Math.min(1, dt * 11));
        if (throttle !== 0) carCraft.speed += throttle * 32 * dt;
        else carCraft.speed *= Math.pow(0.28, dt);
        if (brake) carCraft.speed *= Math.pow(0.05, dt);

        carCraft.speed = THREE.MathUtils.clamp(carCraft.speed, -15, 34);
        const sf = THREE.MathUtils.clamp(Math.abs(carCraft.speed) / 4.5, 0.15, 1.0);
        carCraft.yaw += steer * 2.3 * sf * (carCraft.speed >= -0.1 ? 1 : -1) * dt;

        const fwd = new THREE.Vector3(-Math.sin(carCraft.yaw), 0, -Math.cos(carCraft.yaw));
        carCraft.vel.copy(fwd).multiplyScalar(carCraft.speed);
        carCraft.pos.x += carCraft.vel.x * dt;
        carCraft.pos.z += carCraft.vel.z * dt;

        const hC = getTerrainHeight(carCraft.pos.x, carCraft.pos.z);
        const hF = getTerrainHeight(carCraft.pos.x + fwd.x * 1.6, carCraft.pos.z + fwd.z * 1.6);
        carCraft.pos.y = THREE.MathUtils.lerp(carCraft.pos.y, Math.max(hC, WATER_LEVEL - 0.35), Math.min(1, dt * 14));
        carCraft.pitch = THREE.MathUtils.lerp(carCraft.pitch, Math.atan2(hF - hC, 1.6) * 0.85, Math.min(1, dt * 10));
        carCraft.roll = THREE.MathUtils.lerp(carCraft.roll, -steer * (carCraft.speed * 0.008), Math.min(1, dt * 10));

        carCraft.mesh.position.copy(carCraft.pos);
        carCraft.mesh.rotation.set(carCraft.pitch, carCraft.yaw, carCraft.roll, 'YXZ');

        carCraft.wheelSpin -= (carCraft.speed / 0.55) * dt;
        for (const w of carCraft.rig.wheels) {
          if (w.isFront) w.piv.rotation.y = carCraft.steerAngle;
          w.spin.rotation.x = carCraft.wheelSpin;
        }
      }

      function updateBoat(dt) {
        const throttle = (isInputActive('forward') ? 1 : 0) - (isInputActive('backward') ? 1 : 0);
        const rudder = (isInputActive('left') ? 1 : 0) - (isInputActive('right') ? 1 : 0);
        const fwd = new THREE.Vector3(-Math.sin(boatCraft.yaw), 0, -Math.cos(boatCraft.yaw));
        const right = new THREE.Vector3(Math.cos(boatCraft.yaw), 0, -Math.sin(boatCraft.yaw));

        const pts = [
          boatCraft.pos.clone().addScaledVector(fwd, 2.6),
          boatCraft.pos.clone().addScaledVector(fwd, -2.6),
          boatCraft.pos.clone().addScaledVector(right, -1.3),
          boatCraft.pos.clone().addScaledVector(right, 1.3)
        ];

        let subCount = 0;
        let buoySum = 0;
        const wHeights = pts.map((p) => getWaterHeight(p.x, p.z, state.worldTime));
        wHeights.forEach((wy) => {
          const sub = wy - (boatCraft.pos.y - 0.35);
          if (sub > 0) {
            subCount++;
            buoySum += sub * 15.5;
          }
        });

        const inWater = subCount > 0 || boatCraft.pos.y < WATER_LEVEL + 0.25;
        const accelY = inWater ? buoySum / 4 - 9.8 - boatCraft.vel.y * 1.8 : -9.8 * 1.4;
        boatCraft.vel.y += accelY * dt;

        if (inWater) {
          boatCraft.vel.addScaledVector(fwd, throttle * 27 * dt);
          const hv = new THREE.Vector3(boatCraft.vel.x, 0, boatCraft.vel.z);
          const fSpd = hv.dot(fwd);
          const lSpd = hv.dot(right);
          const dFwd = fSpd * Math.exp(-1.25 * 0.45 * dt);
          const dLat = lSpd * Math.exp(-1.25 * 3.8 * dt);
          boatCraft.vel.x = fwd.x * dFwd + right.x * dLat;
          boatCraft.vel.z = fwd.z * dFwd + right.z * dLat;

          const auth = THREE.MathUtils.clamp(Math.abs(fSpd) / 5.5, 0.2, 1.15);
          boatCraft.angVelYaw = THREE.MathUtils.lerp(boatCraft.angVelYaw, rudder * 1.65 * auth, Math.min(1, dt * 6));
        } else {
          boatCraft.angVelYaw = THREE.MathUtils.lerp(boatCraft.angVelYaw, 0, Math.min(1, dt * 3));
        }

        boatCraft.yaw += boatCraft.angVelYaw * dt;
        boatCraft.pos.addScaledVector(boatCraft.vel, dt);

        const gy = getTerrainHeight(boatCraft.pos.x, boatCraft.pos.z);
        if (boatCraft.pos.y < gy + 0.35) {
          boatCraft.pos.y = gy + 0.35;
          if (boatCraft.vel.y < 0) boatCraft.vel.y = 0;
        }

        const hSpd = Math.hypot(boatCraft.vel.x, boatCraft.vel.z);
        boatCraft.pitch = THREE.MathUtils.lerp(
          boatCraft.pitch,
          Math.atan2(wHeights[0] - wHeights[1], 5.2) - Math.min(0.14, hSpd * 0.0045),
          Math.min(1, dt * 6)
        );
        boatCraft.roll = THREE.MathUtils.lerp(
          boatCraft.roll,
          Math.atan2(wHeights[2] - wHeights[3], 2.6) - rudder * Math.min(0.16, hSpd * 0.008),
          Math.min(1, dt * 6)
        );

        boatCraft.mesh.position.copy(boatCraft.pos);
        boatCraft.mesh.rotation.set(boatCraft.pitch, boatCraft.yaw, boatCraft.roll, 'YXZ');
        boatCraft.rig.prop.rotation.z += (6 + hSpd * 2.2) * dt;
      }

      function updatePlane(dt) {
        if (isInputActive('up')) planeCraft.throttle = Math.min(1.0, planeCraft.throttle + 0.55 * dt);
        if (isInputActive('down')) planeCraft.throttle = Math.max(0.0, planeCraft.throttle - 0.55 * dt);

        const pitchCmd = (isInputActive('backward') ? 1 : 0) - (isInputActive('forward') ? 1 : 0);
        const rollCmd = (isInputActive('left') ? 1 : 0) - (isInputActive('right') ? 1 : 0);
        const yawCmd = (isInputActive('yawLeft') ? 1 : 0) - (isInputActive('yawRight') ? 1 : 0);

        const gy = getTerrainHeight(planeCraft.pos.x, planeCraft.pos.z);
        const grounded = planeCraft.pos.y <= gy + 0.12 && planeCraft.vel.y <= 0.5;

        const fwd = new THREE.Vector3(
          -Math.sin(planeCraft.yaw) * Math.cos(planeCraft.pitch),
          Math.sin(planeCraft.pitch),
          -Math.cos(planeCraft.yaw) * Math.cos(planeCraft.pitch)
        ).normalize();

        const spd = planeCraft.vel.length();
        const auth = THREE.MathUtils.clamp(spd / 14.0, grounded ? 0.35 : 0.25, 1.0);

        planeCraft.pitch += pitchCmd * 1.8 * 0.85 * auth * dt;
        planeCraft.roll += rollCmd * 1.8 * 1.35 * auth * dt;
        planeCraft.yaw += (-Math.sin(planeCraft.roll) * 1.8 * 1.15 + yawCmd * 1.8 * 0.9 * auth) * dt;
        if (rollCmd === 0 && !grounded) planeCraft.roll *= Math.pow(0.45, dt);

        planeCraft.pitch = THREE.MathUtils.clamp(planeCraft.pitch, -0.75, 0.75);
        planeCraft.roll = THREE.MathUtils.clamp(planeCraft.roll, -1.15, 1.15);

        planeCraft.vel.addScaledVector(fwd, planeCraft.throttle * 52 * dt);
        planeCraft.vel.multiplyScalar(Math.max(0, 1 - planeCraft.vel.lengthSq() * 0.00095 * dt));

        const hSpd = Math.hypot(planeCraft.vel.x, planeCraft.vel.z);
        const ratio = hSpd / 10;
        let lift = Math.min(1.35, ratio * ratio) * 0.46 * 24.0 * (1 + THREE.MathUtils.clamp(planeCraft.pitch * 0.8, -0.35, 0.45));

        planeCraft.stalled = !grounded && hSpd < 10 && planeCraft.pos.y - gy > 1.5;
        if (planeCraft.stalled) {
          lift *= 0.25;
          planeCraft.pitch = THREE.MathUtils.lerp(planeCraft.pitch, -0.32, Math.min(1, dt * 2.5));
        }

        planeCraft.vel.y += (lift - 9.81) * dt;
        planeCraft.pos.addScaledVector(planeCraft.vel, dt);

        if (planeCraft.pos.y > 220) {
          planeCraft.pos.y = 220;
          if (planeCraft.vel.y > 0) planeCraft.vel.y = 0;
        }

        const floorY = Math.max(gy, WATER_LEVEL);
        if (planeCraft.pos.y <= floorY) {
          planeCraft.pos.y = floorY;
          if (planeCraft.vel.y < -14) {
            planeCraft.vel.y = -planeCraft.vel.y * 0.2;
            planeCraft.vel.multiplyScalar(0.65);
          } else {
            planeCraft.vel.y = 0;
          }
          planeCraft.pitch = THREE.MathUtils.lerp(planeCraft.pitch, 0, Math.min(1, dt * 8));
          planeCraft.roll = THREE.MathUtils.lerp(planeCraft.roll, 0, Math.min(1, dt * 10));
          planeCraft.vel.x *= Math.pow(0.82, dt);
          planeCraft.vel.z *= Math.pow(0.82, dt);
        }

        planeCraft.speed = planeCraft.vel.length();
        planeCraft.mesh.position.copy(planeCraft.pos);
        planeCraft.mesh.rotation.set(planeCraft.pitch, planeCraft.yaw, planeCraft.roll, 'YXZ');
        planeRig.prop.rotation.z += (8 + planeCraft.throttle * 48) * dt;
      }

      function updateStereoVisualizers(t) {
        const pulse = musicState.playing ? 0.65 + 0.65 * Math.abs(Math.sin(t * 7.5)) : 0.22;
        eqBarMeshes.forEach((bar, i) => {
          const s = Math.max(0.2, pulse * (0.5 + 0.5 * Math.abs(Math.cos(t * 5 + i))));
          bar.scale.y = s;
        });

        const z = musicState.activeZone;
        carRig.stereoPod.material.color.setHex(z === 'car' && musicState.playing ? 0x38bdf8 : 0x1e293b);
        boatRig.helmStereo.material.color.setHex(z === 'boat' && musicState.playing ? 0xe879f9 : 0x1e293b);
        planeRig.cockpitStereo.material.color.setHex(z === 'plane' && musicState.playing ? 0x34d399 : 0x1e293b);

        if (state.mode !== TransportMode.PILOTING_BOAT) {
          boatCraft.pos.y = THREE.MathUtils.lerp(
            boatCraft.pos.y,
            getWaterHeight(boatCraft.pos.x, boatCraft.pos.z, t),
            Math.min(1, 0.12)
          );
          boatCraft.mesh.position.copy(boatCraft.pos);
        }
      }

      // =========================================================================
      // 6. CAMERA PRESETS, HUD & EVENT BINDINGS
      // =========================================================================
      const CAM_NAMES = ['Chase Cam', 'Wide Cam', 'Close Cam'];

      function applyCameraPreset(preset) {
        state.camFocusTarget = preset;
        state.camYawOffset = 0;
        if (preset === 'tv') {
          state.currentCamPos.set(aptPos.x, APT_FLOOR_Y + 2.15, aptPos.z + 2.5);
          state.currentCamLook.set(aptPos.x, APT_FLOOR_Y + 2.25, aptPos.z - 3.5);
          showToast('Camera: Living Room Smart TV');
        } else if (preset === 'overview') {
          state.currentCamPos.set(8, 36, 62);
          state.currentCamLook.set(8, 2, 18);
          showToast('Camera: Island & Bay Overview');
        } else if (preset === 'car') {
          state.currentCamPos.set(carCraft.pos.x + 5, carCraft.pos.y + 4, carCraft.pos.z + 9);
          state.currentCamLook.copy(carCraft.pos);
          showToast('Camera: Car');
        } else if (preset === 'boat') {
          state.currentCamPos.set(boatCraft.pos.x - 9, boatCraft.pos.y + 5, boatCraft.pos.z + 7);
          state.currentCamLook.copy(boatCraft.pos);
          showToast('Camera: Boat');
        } else if (preset === 'plane') {
          state.currentCamPos.set(planeCraft.pos.x + 8, planeCraft.pos.y + 5, planeCraft.pos.z + 12);
          state.currentCamLook.copy(planeCraft.pos);
          showToast('Camera: Plane');
        }
      }

      function updateCamera(dt) {
        if (state.camFocusTarget === 'tv') {
          const targetPos = new THREE.Vector3(
            aptPos.x + Math.sin(state.camYawOffset) * 4.6,
            APT_FLOOR_Y + 2.1 + state.camPitchOffset * 1.4,
            aptPos.z + 1.4
          );
          const targetLook = new THREE.Vector3(aptPos.x, APT_FLOOR_Y + 2.25, aptPos.z - 3.5);
          const sf = 1 - Math.exp(-8 * dt);
          state.currentCamPos.lerp(targetPos, sf);
          state.currentCamLook.lerp(targetLook, sf);
          camera.position.copy(state.currentCamPos);
          camera.lookAt(state.currentCamLook);
          return;
        }

        if (state.camFocusTarget === 'overview') {
          const targetPos = new THREE.Vector3(8 + Math.sin(state.camYawOffset) * 58, 36, 18 + Math.cos(state.camYawOffset) * 58);
          const targetLook = new THREE.Vector3(8, 2, 18);
          const sf = 1 - Math.exp(-7 * dt);
          state.currentCamPos.lerp(targetPos, sf);
          state.currentCamLook.lerp(targetLook, sf);
          camera.position.copy(state.currentCamPos);
          camera.lookAt(state.currentCamLook);
          return;
        }

        let baseYaw = 0;
        let dist = 10.5;
        let hOff = 4.4;
        const lookAt = new THREE.Vector3();

        if (state.camFocusTarget === 'car') {
          baseYaw = carCraft.yaw;
          dist = 9.5;
          hOff = 4.0;
          lookAt.copy(carCraft.pos).add(new THREE.Vector3(0, 1.4, 0));
        } else if (state.camFocusTarget === 'boat') {
          baseYaw = boatCraft.yaw;
          dist = 10.5;
          hOff = 4.5;
          lookAt.copy(boatCraft.pos).add(new THREE.Vector3(0, 1.2, 0));
        } else if (state.camFocusTarget === 'plane') {
          baseYaw = planeCraft.yaw;
          dist = 14.0;
          hOff = 4.8;
          lookAt.copy(planeCraft.pos).add(new THREE.Vector3(0, 1.5, 0));
        } else if (state.mode === TransportMode.WALKING) {
          baseYaw = player.yaw;
          dist = state.camIndex === 0 ? 8.5 : state.camIndex === 1 ? 15.0 : 4.2;
          hOff = state.camIndex === 0 ? 3.8 : state.camIndex === 1 ? 8.5 : 2.2;
          lookAt.set(player.pos.x, player.pos.y + 1.6, player.pos.z);
        } else {
          const craft = getActiveCraft();
          baseYaw = craft.yaw;
          dist = state.camIndex === 0 ? (craft === planeCraft ? 15.5 : 11.0) : state.camIndex === 1 ? 22.0 : 5.5;
          hOff = state.camIndex === 0 ? 4.8 : state.camIndex === 1 ? 9.0 : 2.5;
          lookAt.set(craft.pos.x, craft.pos.y + 1.6, craft.pos.z);
        }

        const totalYaw = baseYaw + state.camYawOffset;
        const pitch = THREE.MathUtils.clamp(state.camPitchOffset, -0.15, 1.15);
        const targetPos = new THREE.Vector3(
          lookAt.x + Math.sin(totalYaw) * Math.cos(pitch) * dist,
          lookAt.y + Math.sin(pitch) * dist + hOff * 0.45,
          lookAt.z + Math.cos(totalYaw) * Math.cos(pitch) * dist
        );

        const minFloor = Math.max(getTerrainHeight(targetPos.x, targetPos.z), WATER_LEVEL) + 1.1;
        if (targetPos.y < minFloor) targetPos.y = minFloor;

        const sf = 1 - Math.exp(-7.5 * dt);
        state.currentCamPos.lerp(targetPos, sf);
        state.currentCamLook.lerp(lookAt, Math.min(1, sf * 1.35));
        camera.position.copy(state.currentCamPos);
        camera.lookAt(state.currentCamLook);
      }

      function syncMediaUI() {
        const zInfo = STEREO_PROFILES[musicState.activeZone];
        document.getElementById('stereo-zone-pill').textContent = `Stereo: ${zInfo.label}`;
        document.getElementById('stereo-eq-profile').textContent = zInfo.eqText;

        document.querySelectorAll('.stereo-zone-btn').forEach((b) => {
          b.className =
            b.getAttribute('data-stereo-zone') === musicState.activeZone
              ? 'stereo-zone-btn py-1.5 px-2 rounded-lg text-[11px] font-semibold bg-fuchsia-500/30 border border-fuchsia-400 text-fuchsia-200 cursor-pointer'
              : 'stereo-zone-btn py-1.5 px-2 rounded-lg text-[11px] font-semibold bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 cursor-pointer';
        });

        const track = playlist[musicState.trackIndex];
        document.getElementById('now-playing-title').textContent = track ? track.title : 'Empty Playlist';
        document.getElementById('now-playing-meta').textContent = track
          ? track.sourceType === 'builtin'
            ? `Procedural Synth • ${track.bpm} BPM`
            : `${track.sourceType.toUpperCase()} Track • Ready`
          : 'Add audio files or URL';

        document.getElementById('btn-music-play').textContent = musicState.playing ? '⏸ Pause' : '▶ Play';
        document.getElementById('val-music-vol').textContent = `${Math.round(musicState.volume * 100)}%`;
        document.getElementById('val-music-bass').textContent = `${musicState.bassDb >= 0 ? '+' : ''}${musicState.bassDb} dB`;
        document.getElementById('playlist-count').textContent = `${playlist.length} Tracks`;

        const listEl = document.getElementById('playlist-container');
        listEl.innerHTML = '';
        playlist.forEach((tr, idx) => {
          const active = idx === musicState.trackIndex;
          const row = document.createElement('button');
          row.type = 'button';
          row.className = `w-full text-left px-2.5 py-1.5 rounded-lg border flex items-center justify-between text-[11px] cursor-pointer ${
            active ? 'bg-sky-500/25 border-sky-400 text-white font-bold' : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-300'
          }`;
          row.innerHTML = `<span class="truncate">${idx + 1}. ${tr.title}</span><span class="text-[9px] font-mono text-slate-400 ml-2">${tr.sourceType}</span>`;
          row.addEventListener('click', () => {
            setTrackIndex(idx);
            toggleMusicPlay(true);
          });
          listEl.appendChild(row);
        });

        // Smart TV UI
        const pBtn = document.getElementById('btn-tv-power');
        pBtn.textContent = `POWER: ${tvState.powerOn ? 'ON' : 'OFF'}`;
        pBtn.className = tvState.powerOn
          ? 'px-2.5 py-1 rounded-lg bg-emerald-500/25 border border-emerald-400/40 text-emerald-200 font-bold text-[10px] cursor-pointer'
          : 'px-2.5 py-1 rounded-lg bg-rose-500/25 border border-rose-400/40 text-rose-200 font-bold text-[10px] cursor-pointer';

        document.getElementById('btn-tv-play').textContent = tvState.paused ? 'PLAY' : 'PAUSE';
        document.getElementById('val-tv-vol').textContent = `${Math.round(tvState.volume * 100)}%`;
        videoEl.volume = tvState.powerOn && !tvState.paused ? tvState.volume : 0;

        const chLabels = {
          feed: 'Channel 1 • Harbor & Runway Feed',
          viz: 'Channel 2 • Audio EQ Visualizer',
          weather: 'Channel 3 • Island & Flight Ticker',
          synth: 'Channel 4 • Horizon Sunset Loop',
          custom_video: `Custom Video • ${tvState.customVideoName || 'Uploaded Clip'}`,
          sabc_tv: `SABC TV • ${servicesState.sabc_tv.mediaInput || 'SABC 1'}`,
          netflix: `Netflix • ${servicesState.netflix.mediaInput || 'Featured'}`,
          dstv: `DStv • ${servicesState.dstv.mediaInput || 'DStv Stream'}`,
          youtube: `YouTube • ${servicesState.youtube.mediaInput || 'Video'}`
        };
        document.getElementById('tv-source-label').textContent = chLabels[tvState.channel] || chLabels.feed;

        document.querySelectorAll('.tv-ch-btn').forEach((b) => {
          b.className =
            b.getAttribute('data-tv-ch') === tvState.channel
              ? 'tv-ch-btn py-1.5 px-2 rounded-lg text-[10px] font-bold bg-fuchsia-500/30 border border-fuchsia-400 text-fuchsia-200 cursor-pointer'
              : 'tv-ch-btn py-1.5 px-2 rounded-lg text-[10px] font-bold bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 cursor-pointer';
        });

        // Streaming Services Hub UI
        const activeSvc = servicesState[servicesState.activeId];
        document.querySelectorAll('.svc-pill-btn').forEach((btn) => {
          const id = btn.getAttribute('data-svc');
          const s = servicesState[id];
          const isSel = id === servicesState.activeId;
          btn.className = isSel
            ? 'svc-pill-btn py-1.5 px-2 rounded-lg text-[10px] font-bold bg-sky-500/30 border border-sky-400 text-white cursor-pointer'
            : `svc-pill-btn py-1.5 px-2 rounded-lg text-[10px] font-bold bg-white/5 border ${
                s.connected ? 'border-emerald-400/40 text-emerald-200' : 'border-white/10 text-slate-300'
              } hover:bg-white/10 cursor-pointer`;
        });

        document.getElementById('svc-title').textContent = activeSvc.name;
        document.getElementById('svc-subtitle').textContent = activeSvc.subtitle;
        const badge = document.getElementById('svc-status-badge');
        badge.textContent = activeSvc.connected ? 'CONNECTED' : 'READY';
        badge.className = activeSvc.connected
          ? 'px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
          : 'px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-slate-800 text-slate-300 border border-white/10';

        document.getElementById('btn-svc-connect').textContent = activeSvc.connected ? 'Connected ✓' : 'Connect';
        document.getElementById('svc-handle-input').value = activeSvc.handle;
        document.getElementById('svc-media-input').value = activeSvc.mediaInput;
        document.getElementById('btn-svc-launch').href = activeSvc.launchUrl;
        document.getElementById('svc-notice-box').textContent = activeSvc.notice;

        const chRow = document.getElementById('svc-channel-row');
        const chBtns = document.getElementById('svc-channel-buttons');
        chBtns.innerHTML = '';
        if (Array.isArray(activeSvc.channels) && activeSvc.channels.length) {
          chRow.classList.remove('hidden');
          activeSvc.channels.forEach((chName) => {
            const b = document.createElement('button');
            b.type = 'button';
            const selected = activeSvc.mediaInput === chName;
            b.className = selected
              ? 'py-1 px-2 rounded bg-fuchsia-500/30 border border-fuchsia-400 text-fuchsia-100 text-[10px] font-bold cursor-pointer'
              : 'py-1 px-2 rounded bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 text-[10px] font-semibold cursor-pointer';
            b.textContent = chName;
            b.addEventListener('click', () => {
              activeSvc.mediaInput = chName;
              activeSvc.connected = true;
              routeServiceToWorld(activeSvc);
            });
            chBtns.appendChild(b);
          });
        } else {
          chRow.classList.add('hidden');
        }

        const sumGrid = document.getElementById('svc-summary-grid');
        sumGrid.innerHTML = '';
        Object.values(servicesState).forEach((s) => {
          const item = document.createElement('div');
          item.className = 'px-2 py-1 rounded-lg bg-slate-900/90 border border-white/10 flex items-center justify-between gap-1';
          item.innerHTML = `<span class="truncate text-slate-200">${s.name}</span><span class="${
            s.connected ? 'text-emerald-400 font-bold' : 'text-slate-500'
          }">${s.connected ? 'ON' : 'IDLE'}</span>`;
          sumGrid.appendChild(item);
        });
      }

      function updateHUD(dt) {
        if (state.toastTimer > 0) {
          state.toastTimer -= dt;
          if (state.toastTimer <= 0) document.getElementById('status-toast').classList.add('hidden');
        }

        document.getElementById('cam-label').textContent = state.camFocusTarget
          ? `Focus: ${state.camFocusTarget.toUpperCase()}`
          : CAM_NAMES[state.camIndex];

        document.querySelectorAll('.quick-mode-btn').forEach((btn) => {
          const m = btn.getAttribute('data-quick-mode');
          const active =
            (m === 'walk' && state.mode === TransportMode.WALKING) ||
            (m === 'car' && state.mode === TransportMode.PILOTING_CAR) ||
            (m === 'boat' && state.mode === TransportMode.PILOTING_BOAT) ||
            (m === 'plane' && state.mode === TransportMode.PILOTING_PLANE);
          btn.className = active
            ? 'quick-mode-btn px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-sky-400 text-slate-950 shadow transition cursor-pointer'
            : 'quick-mode-btn px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white/10 border border-white/10 text-slate-200 hover:bg-white/20 transition cursor-pointer';
        });

        const tvTag = tvState.powerOn ? (tvState.paused ? 'TV: PAUSED' : 'TV: ON') : 'TV: OFF';
        const modeDot = document.getElementById('mode-dot');
        const modeLabel = document.getElementById('mode-label');
        const tel = document.getElementById('telemetry-text');
        const prompt = document.getElementById('prompt-banner');
        const boardBtn = document.getElementById('btn-board-exit');

        if (state.mode === TransportMode.WALKING) {
          modeDot.className = 'w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]';
          modeLabel.textContent = 'Walking';
          const spd = Math.hypot(player.vel.x, player.vel.z);
          tel.innerHTML = `<span>SPD: ${spd.toFixed(1)} m/s</span><span>ALT: ${player.pos.y.toFixed(1)} m</span><span>${tvTag}</span>`;

          const nearCraft = findNearestBoardableCraft();
          const nearApt = Math.hypot(player.pos.x - aptPos.x, player.pos.z - aptPos.z) < 7.5;
          if (nearCraft) {
            prompt.classList.remove('hidden');
            prompt.innerHTML = `Press <kbd class="px-1.5 py-0.5 rounded bg-white/15 font-mono text-emerald-300">E</kbd> to board craft`;
            boardBtn.textContent = 'Board [E]';
          } else if (nearApt) {
            prompt.classList.remove('hidden');
            prompt.innerHTML = `Press <kbd class="px-1.5 py-0.5 rounded bg-white/15 font-mono text-fuchsia-300">E</kbd> to toggle Smart TV camera`;
            boardBtn.textContent = 'TV Cam [E]';
          } else {
            prompt.classList.add('hidden');
            boardBtn.textContent = 'Board [E]';
          }
        } else if (state.mode === TransportMode.PILOTING_CAR) {
          modeDot.className = 'w-2.5 h-2.5 rounded-full bg-emerald-300 shadow-[0_0_10px_#6ee7b7]';
          modeLabel.textContent = 'Driving Car';
          tel.innerHTML = `<span>SPD: ${Math.abs(carCraft.speed).toFixed(1)} m/s</span><span>STEREO: CAR</span><span>${tvTag}</span>`;
          prompt.classList.remove('hidden');
          prompt.innerHTML = `Press <kbd class="px-1.5 py-0.5 rounded bg-white/15 font-mono text-emerald-300">E</kbd> to exit car`;
          boardBtn.textContent = 'Exit [E]';
        } else if (state.mode === TransportMode.PILOTING_BOAT) {
          modeDot.className = 'w-2.5 h-2.5 rounded-full bg-sky-400 shadow-[0_0_10px_#38bdf8]';
          modeLabel.textContent = 'Piloting Boat';
          const bSpd = Math.hypot(boatCraft.vel.x, boatCraft.vel.z);
          tel.innerHTML = `<span>SPD: ${bSpd.toFixed(1)} m/s</span><span>STEREO: BOAT</span><span>${tvTag}</span>`;
          prompt.classList.remove('hidden');
          prompt.innerHTML = `Press <kbd class="px-1.5 py-0.5 rounded bg-white/15 font-mono text-sky-300">E</kbd> to exit boat`;
          boardBtn.textContent = 'Exit [E]';
        } else {
          modeDot.className = 'w-2.5 h-2.5 rounded-full bg-amber-400 shadow-[0_0_10px_#fbbf24]';
          modeLabel.innerHTML = `Piloting Plane${planeCraft.stalled ? ' • <span class="text-rose-400">STALL</span>' : ''}`;
          const agl = Math.max(0, planeCraft.pos.y - getTerrainHeight(planeCraft.pos.x, planeCraft.pos.z));
          tel.innerHTML = `<span>SPD: ${planeCraft.speed.toFixed(1)} m/s</span><span>ALT: ${agl.toFixed(1)} m</span><span>STEREO: PLANE</span>`;
          prompt.classList.remove('hidden');
          prompt.innerHTML = `Press <kbd class="px-1.5 py-0.5 rounded bg-white/15 font-mono text-amber-300">E</kbd> to exit (ground & slow)`;
          boardBtn.textContent = 'Exit [E]';
        }
      }

      // Deck & UI Event Listeners
      const mediaDrawer = document.getElementById('media-drawer');
      document.getElementById('btn-toggle-media').addEventListener('click', () => {
        mediaDrawer.classList.toggle('hidden');
      });
      document.getElementById('btn-collapse-media').addEventListener('click', () => {
        mediaDrawer.classList.add('hidden');
      });

      document.querySelectorAll('.deck-tab').forEach((tab) => {
        tab.addEventListener('click', () => {
          const t = tab.getAttribute('data-deck-tab');
          document.querySelectorAll('.deck-tab').forEach((tb) => {
            tb.className =
              tb.getAttribute('data-deck-tab') === t
                ? 'deck-tab py-1.5 rounded-lg text-[11px] font-bold bg-sky-500 text-slate-950 cursor-pointer'
                : 'deck-tab py-1.5 rounded-lg text-[11px] font-semibold text-slate-300 hover:bg-white/10 cursor-pointer';
          });
          document.getElementById('deck-tab-stereo').classList.toggle('hidden', t !== 'stereo');
          document.getElementById('deck-tab-tv').classList.toggle('hidden', t !== 'tv');
          document.getElementById('deck-tab-hub').classList.toggle('hidden', t !== 'hub');
        });
      });

      // Streaming Services Hub listeners
      document.querySelectorAll('.svc-pill-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          servicesState.activeId = btn.getAttribute('data-svc');
          renderServiceEmbed(servicesState[servicesState.activeId]);
          syncMediaUI();
        });
      });

      document.getElementById('svc-handle-input').addEventListener('input', (e) => {
        servicesState[servicesState.activeId].handle = e.target.value;
      });

      document.getElementById('svc-media-input').addEventListener('input', (e) => {
        servicesState[servicesState.activeId].mediaInput = e.target.value;
      });

      document.getElementById('btn-svc-connect').addEventListener('click', () => {
        const svc = servicesState[servicesState.activeId];
        svc.connected = !svc.connected;
        showToast(svc.connected ? `Connected ${svc.name}` : `Disconnected ${svc.name}`);
        renderServiceEmbed(svc);
        syncMediaUI();
      });

      document.getElementById('btn-svc-route').addEventListener('click', () => {
        const svc = servicesState[servicesState.activeId];
        routeServiceToWorld(svc);
      });
      });

      document.querySelectorAll('.stereo-zone-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          musicState.activeZone = btn.getAttribute('data-stereo-zone');
          showToast(`Routed to ${STEREO_PROFILES[musicState.activeZone].label}`);
          syncMediaUI();
        });
      });

      document.getElementById('chk-auto-follow-zone').addEventListener('change', (e) => {
        musicState.autoFollowZone = e.target.checked;
        if (musicState.autoFollowZone) applyStereoZoneForMode(state.mode);
        syncMediaUI();
      });

      document.getElementById('btn-music-play').addEventListener('click', () => toggleMusicPlay());
      document.getElementById('btn-music-prev').addEventListener('click', () => {
        setTrackIndex(musicState.trackIndex - 1);
        if (musicState.playing) toggleMusicPlay(true);
      });
      document.getElementById('btn-music-next').addEventListener('click', () => {
        setTrackIndex(musicState.trackIndex + 1);
        if (musicState.playing) toggleMusicPlay(true);
      });

      audioEl.addEventListener('ended', () => {
        setTrackIndex(musicState.trackIndex + 1);
        if (musicState.playing) toggleMusicPlay(true);
      });

      document.getElementById('sl-music-vol').addEventListener('input', (e) => {
        musicState.volume = parseFloat(e.target.value);
        updateAudioGains();
        syncMediaUI();
      });

      document.getElementById('sl-music-bass').addEventListener('input', (e) => {
        musicState.bassDb = parseInt(e.target.value, 10);
        updateAudioGains();
        syncMediaUI();
      });

      document.getElementById('input-audio-files').addEventListener('change', (e) => {
        const files = Array.from(e.target.files || []);
        if (!files.length) return;
        let firstNewIdx = -1;
        files.forEach((file) => {
          const url = URL.createObjectURL(file);
          playlist.push({
            id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            title: file.name,
            sourceType: 'local',
            url
          });
          if (firstNewIdx === -1) firstNewIdx = playlist.length - 1;
        });
        if (firstNewIdx >= 0) {
          setTrackIndex(firstNewIdx);
          toggleMusicPlay(true);
          showToast(`Added ${files.length} audio track(s)`);
        }
        e.target.value = '';
      });

      document.getElementById('btn-add-audio-url').addEventListener('click', () => {
        const inp = document.getElementById('input-audio-url');
        const raw = inp.value.trim();
        if (!raw) return;
        playlist.push({
          id: `url-${Date.now()}`,
          title: raw.split('/').pop() || 'Stream Track',
          sourceType: 'url',
          url: raw
        });
        inp.value = '';
        setTrackIndex(playlist.length - 1);
        toggleMusicPlay(true);
        showToast('Added audio stream URL');
      });

      // Smart TV controls
      document.getElementById('btn-tv-power').addEventListener('click', () => {
        tvState.powerOn = !tvState.powerOn;
        if (tvState.powerOn && tvState.channel === 'custom_video' && !tvState.paused && videoEl.src) {
          videoEl.play().catch(() => {});
        } else if (!tvState.powerOn) {
          videoEl.pause();
        }
        updateAudioGains();
        syncMediaUI();
      });

      document.getElementById('btn-tv-play').addEventListener('click', () => {
        tvState.paused = !tvState.paused;
        if (tvState.channel === 'custom_video' && videoEl.src) {
          if (tvState.paused || !tvState.powerOn) videoEl.pause();
          else videoEl.play().catch(() => {});
        }
        updateAudioGains();
        syncMediaUI();
      });

      document.querySelectorAll('.tv-ch-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          tvState.channel = btn.getAttribute('data-tv-ch');
          tvState.powerOn = true;
          tvState.paused = false;
          videoEl.pause();
          syncMediaUI();
        });
      });

      document.getElementById('sl-tv-vol').addEventListener('input', (e) => {
        tvState.volume = parseFloat(e.target.value);
        syncMediaUI();
      });

      document.getElementById('chk-duck-music').addEventListener('change', (e) => {
        tvState.duckMusic = e.target.checked;
        updateAudioGains();
      });

      document.getElementById('input-video-file').addEventListener('change', (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        videoEl.src = URL.createObjectURL(f);
        tvState.customVideoName = f.name;
        tvState.channel = 'custom_video';
        tvState.powerOn = true;
        tvState.paused = false;
        videoEl.play().catch(() => showToast('Click Play on TV if video autoplay is blocked'));
        syncMediaUI();
        showToast(`Playing video on Smart TV: ${f.name}`);
        e.target.value = '';
      });

      document.getElementById('btn-play-video-url').addEventListener('click', () => {
        const inp = document.getElementById('input-video-url');
        const url = inp.value.trim();
        if (!url) return;
        videoEl.src = url;
        tvState.customVideoName = url.split('/').pop() || 'Remote Video';
        tvState.channel = 'custom_video';
        tvState.powerOn = true;
        tvState.paused = false;
        videoEl.play().catch(() => showToast('Video stream blocked or unsupported codec'));
        syncMediaUI();
      });

      document.getElementById('btn-tv-focus-cam').addEventListener('click', () => applyCameraPreset('tv'));

      document.querySelectorAll('.cam-preset-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          applyCameraPreset(btn.getAttribute('data-cam-preset'));
        });
      });

      document.querySelectorAll('.quick-mode-btn').forEach((b) => {
        b.addEventListener('click', () => {
          const m = b.getAttribute('data-quick-mode');
          if (m === 'walk') switchToMode(TransportMode.WALKING, true);
          else if (m === 'car') switchToMode(TransportMode.PILOTING_CAR, true);
          else if (m === 'boat') switchToMode(TransportMode.PILOTING_BOAT, true);
          else if (m === 'plane') switchToMode(TransportMode.PILOTING_PLANE, true);
        });
      });

      document.getElementById('btn-reset-world').addEventListener('click', () => {
        state.camFocusTarget = null;
        state.camYawOffset = 0;
        state.camPitchOffset = 0.28;
        player.pos.set(10, APT_FLOOR_Y + 0.26, 23.4);
        player.vel.set(0, 0, 0);
        player.yaw = 0;
        switchToMode(TransportMode.WALKING, true);
        showToast('Reset position & camera');
      });

      document.getElementById('btn-board-exit').addEventListener('click', handleKeyE);

      document.querySelectorAll('.ctrl-btn').forEach((btn) => {
        const act = btn.getAttribute('data-ctrl');
        const setAct = (v) => { virtualKeys[act] = v; };
        btn.addEventListener('pointerdown', (e) => { e.preventDefault(); setAct(true); });
        btn.addEventListener('pointerup', () => setAct(false));
        btn.addEventListener('pointerleave', () => setAct(false));
        btn.addEventListener('pointercancel', () => setAct(false));
      });

      window.addEventListener('keydown', (e) => {
        if (document.activeElement && ['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
        keys[e.code] = true;
        if (e.code === 'KeyE') {
          e.preventDefault();
          handleKeyE();
        } else if (e.code === 'KeyM') {
          mediaDrawer.classList.toggle('hidden');
        }
      });

      window.addEventListener('keyup', (e) => {
        keys[e.code] = false;
      });

      const domElem = renderer.domElement;
      domElem.addEventListener('pointerdown', (e) => {
        state.isDraggingCam = true;
        state.lastPointerX = e.clientX;
        state.lastPointerY = e.clientY;
      });
      window.addEventListener('pointermove', (e) => {
        if (!state.isDraggingCam) return;
        state.camYawOffset -= (e.clientX - state.lastPointerX) * 0.007;
        state.camPitchOffset = THREE.MathUtils.clamp(
          state.camPitchOffset + (e.clientY - state.lastPointerY) * 0.005,
          -0.15,
          1.15
        );
        state.lastPointerX = e.clientX;
        state.lastPointerY = e.clientY;
      });
      window.addEventListener('pointerup', () => {
        state.isDraggingCam = false;
      });

      window.addEventListener('resize', () => {
        const w = container.clientWidth;
        const h = Math.max(1, container.clientHeight);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      });

      if (state.webglReady) {
        buildTerrain();
        buildWater();
        buildApartmentAndTV();
        buildSurroundingWorld();
        renderSmartTVScreen(0);
        renderServiceEmbed(servicesState[servicesState.activeId]);
        syncMediaUI();
      }

      let lastTime = performance.now();
      function animate(now) {
        requestAnimationFrame(animate);
        if (!state.webglReady || !renderer) return;

        try {
          const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
          lastTime = now;
          state.worldTime += dt;

          updateWaterVisuals(state.worldTime);
          updateMusicSequencer(dt);
          renderSmartTVScreen(state.worldTime);

          if (state.mode === TransportMode.WALKING) {
            updateWalking(dt);
          } else if (state.mode === TransportMode.PILOTING_CAR) {
            updateCar(dt);
            anchorPlayerToSeat(carCraft);
          } else if (state.mode === TransportMode.PILOTING_BOAT) {
            updateBoat(dt);
            anchorPlayerToSeat(boatCraft);
          } else if (state.mode === TransportMode.PILOTING_PLANE) {
            updatePlane(dt);
            anchorPlayerToSeat(planeCraft);
          }

          updateStereoVisualizers(state.worldTime);
          updateCamera(dt);
          updateHUD(dt);
          renderer.render(scene, camera);
        } catch (err) {
          console.error('Frame error:', err);
        }
      }

      window.onload = function () {
        lastTime = performance.now();
        requestAnimationFrame(animate);
      };
    })();
  </script>
</body>
</html>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#07111d">
  <meta name="description" content="QUEBEC WORLD V6 — Operating Demo Portal (v6.0.0-demo1) & Founder Command Hub.">
  <title>QUEBEC WORLD V6 | Home Hub</title>
  <style>
    :root {
      --bg: #07111d;
      --panel: #0d1d2c;
      --panel2: #11263a;
      --line: #23425a;
      --gold: #e9bd69;
      --cyan: #5bd5e8;
      --text: #edf5fa;
      --muted: #9db1c1;
      --green: #62c69a;
      --amber: #e6b75d;
      --radius: 16px;
    }
    * { box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body {
      margin: 0;
      background: radial-gradient(ellipse at 75% -10%, #18334b 0%, transparent 45%), var(--bg);
      color: var(--text);
      font: 15px/1.55 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    a { color: inherit; text-decoration: none; }
    .shell { max-width: 1200px; margin: auto; padding: 0 20px 48px; }
    .topbar {
      position: sticky; top: 0; z-index: 20;
      background: rgba(7, 17, 29, 0.92);
      border-bottom: 1px solid var(--line);
      backdrop-filter: blur(12px);
    }
    .topinner {
      max-width: 1200px; margin: auto; padding: 14px 20px;
      display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap;
    }
    .brand { display: flex; align-items: center; gap: 12px; }
    .mark {
      width: 40px; height: 40px; border: 1px solid #b98e4b; border-radius: 12px;
      display: grid; place-items: center; color: var(--gold); font-weight: 900; font-size: 19px;
      background: linear-gradient(145deg, #1c3347, #091521);
    }
    .brand b { display: block; letter-spacing: 0.09em; font-size: 14px; }
    .brand small { display: block; color: var(--muted); font-size: 10px; letter-spacing: 0.16em; }
    .pill {
      display: inline-flex; align-items: center; gap: 8px;
      border: 1px solid var(--line); border-radius: 999px;
      padding: 6px 12px; font-size: 11px; color: var(--muted); background: #0a1726;
    }
    .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--amber); }
    .dot.green { background: var(--green); box-shadow: 0 0 8px rgba(98, 198, 154, 0.6); }

    .hero {
      padding: 40px 0 28px;
      display: grid; grid-template-columns: 1.25fr 0.75fr; gap: 24px; align-items: center;
    }
    .eyebrow { color: var(--cyan); font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; font-weight: 700; }
    .hero h1 { font-size: clamp(30px, 5vw, 52px); line-height: 1.05; letter-spacing: -0.03em; margin: 12px 0; }
    .hero h1 span { color: var(--gold); }
    .lead { color: #b8c9d6; max-width: 620px; margin: 0 0 22px; }
    .actions { display: flex; gap: 10px; flex-wrap: wrap; }
    .btn {
      display: inline-flex; align-items: center; justify-content: center;
      border-radius: 11px; padding: 11px 16px; font-weight: 700; font-size: 13px;
      border: 1px solid var(--line); background: var(--panel2); color: var(--text);
    }
    .btn.primary {
      background: linear-gradient(135deg, #e9bd69, #bd8c43);
      color: #0e1720; border-color: var(--gold);
    }
    .btn:hover { filter: brightness(1.08); }

    .status-card {
      background: linear-gradient(155deg, #102338, #0b1927);
      border: 1px solid var(--line); border-radius: var(--radius); padding: 20px;
    }
    .status-card h2 { font-size: 13px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--gold); margin: 0 0 12px; }
    .stat-row {
      display: flex; justify-content: space-between; padding: 8px 0;
      border-bottom: 1px solid rgba(35, 66, 90, 0.6); font-size: 12px;
    }
    .stat-row:last-child { border-bottom: 0; }
    .stat-row span { color: var(--muted); }

    .section-title {
      margin: 28px 0 14px; font-size: 11px; letter-spacing: 0.18em;
      text-transform: uppercase; color: var(--muted);
    }
    .grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
    .card {
      background: linear-gradient(160deg, #102338, #0b1927);
      border: 1px solid var(--line); border-radius: var(--radius); padding: 19px;
      display: flex; flex-direction: column; gap: 10px; transition: transform 0.16s ease, border-color 0.16s ease;
    }
    .card:hover { transform: translateY(-2px); border-color: #487394; }
    .card .meta { font-size: 10px; color: var(--cyan); letter-spacing: 0.14em; text-transform: uppercase; font-weight: 700; }
    .card h3 { margin: 0; font-size: 16px; }
    .card p { margin: 0; color: var(--muted); font-size: 13px; }
    .card .link { margin-top: auto; padding-top: 8px; color: var(--gold); font-size: 12px; font-weight: 700; }

    .guardrail {
      margin-top: 26px; border-left: 4px solid var(--gold);
      background: rgba(16, 35, 56, 0.8); border-radius: 8px;
      padding: 13px 16px; font-size: 12px; color: #d8e5f0;
    }
    footer {
      margin-top: 36px; padding-top: 18px; border-top: 1px solid var(--line);
      display: flex; justify-content: space-between; flex-wrap: wrap; gap: 12px;
      font-size: 11px; color: var(--muted);
    }
    @media (max-width: 860px) {
      .hero { grid-template-columns: 1fr; }
      .grid { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="topinner">
      <a class="brand" href="./index.html">
        <div class="mark">Q</div>
        <div>
          <b>QUEBEC WORLD V6</b>
          <small>ENTITY K2026244798 • OPERATING DEMO HUB</small>
        </div>
      </a>
      <div class="pill">
        <span class="dot" id="gwDot"></span>
        <span id="gwText">Standalone GitHub Pages Mode</span>
      </div>
    </div>
  </header>

  <main class="shell">
    <section class="hero">
      <div>
        <div class="eyebrow">RELEASE BUILD • v6.0.0-demo1</div>
        <h1>Build. Explore.<br><span>Command V6.</span></h1>
        <p class="lead">
          Central browser entry point for Quebec World V6 — Three.js 3D districts, autonomous NPC operations,
          and the Founder Mobile OS command console.
        </p>
        <div class="actions">
          <a class="btn primary" href="./world-3d.html">Launch 3D World</a>
          <a class="btn" href="./founder-mobile.html">Founder Mobile OS</a>
          <a class="btn" href="./unified-world.html">Unified Prototype</a>
        </div>
      </div>

      <aside class="status-card">
        <h2>System Telemetry &amp; Scope</h2>
        <div class="stat-row"><span>Release Track</span><b>v6.0.0-demo1</b></div>
        <div class="stat-row"><span>Settlement Mode</span><b>NON-SETTLEMENT DEMO</b></div>
        <div class="stat-row"><span>NPC Crew Allocation</span><b>40 Active / 20 Depts</b></div>
        <div class="stat-row"><span>Local Gateway</span><b id="gwPort">127.0.0.1:8787 (Optional)</b></div>
      </aside>
    </section>

    <div class="section-title">Core Platform Modules</div>
    <section class="grid">
      <a class="card" href="./world-3d.html">
        <span class="meta">01 / 3D ENVIRONMENT</span>
        <h3>Jozi &amp; Archipelago 3D World</h3>
        <p>Interactive Three.js WebGL world with Jozi districts, cutaway building interiors, vehicles, and mobile joystick controls.</p>
        <span class="link">Open world-3d.html →</span>
      </a>

      <a class="card" href="./founder-mobile.html">
        <span class="meta">02 / EXECUTIVE CONSOLE</span>
        <h3>Founder Mobile OS</h3>
        <p>Mobile-first oversight console for 4-bay 3D radar, 40-NPC crew reallocation, governance registers, and audit logs.</p>
        <span class="link">Open founder-mobile.html →</span>
      </a>

      <a class="card" href="./quebec-world-v6-founder-mobile-all-pages.html">
        <span class="meta">03 / MULTI-PAGE SUITE</span>
        <h3>Founder All-Pages Console</h3>
        <p>Complete multi-view command center uniting world telemetry, Quebec Bank V6 demo ledgers, and R&amp;D tracks.</p>
        <span class="link">Open all-pages console →</span>
      </a>

      <a class="card" href="./unified-world.html">
        <span class="meta">04 / UNIFIED BUILD</span>
        <h3>Unified World Sandbox</h3>
        <p>Consolidated terrain, 64x40 sector grid, maritime zones, and multi-transport fleet simulation.</p>
        <span class="link">Open unified-world.html →</span>
      </a>

      <a class="card" href="./quebec-supercomputer-despatch-dashboard.html">
        <span class="meta">05 / TELEMETRY WALL</span>
        <h3>Supercomputer Despatch</h3>
        <p>12-camera monitoring grid and live Server-Sent Events stream linked to local gateway port 8787.</p>
        <span class="link">Open despatch dashboard →</span>
      </a>

      <a class="card" href="./LAUNCH_COMMUNICATION_PLAN.md">
        <span class="meta">06 / GOVERNANCE</span>
        <h3>Operating Demo Scope</h3>
        <p>Release gate documentation confirming demo boundaries, manual commit workflow, and Entity K2026244798 separation.</p>
        <span class="link">View release scope →</span>
      </a>
    </section>

    <div class="guardrail">
      <strong>DEMO GUARDRAIL ACTIVE:</strong> <code>DISABLED_NON_SETTLEMENT: true</code> • <code>SETTLEMENT_REMOVED: true</code>.
      Internal QbC units and telemetry inside this portal are strictly for sandboxed simulation and operating-demo testing.
    </div>

    <footer>
      <span>QUEBEC WORLD V6 • v6.0.0-demo1</span>
      <span>Manual Repository Control • Entity K2026244798</span>
    </footer>
  </main>

  <script>
    (async function probeGateway() {
      const dot = document.getElementById('gwDot');
      const text = document.getElementById('gwText');
      const port = document.getElementById('gwPort');
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 1200);
        const res = await fetch('http://127.0.0.1:8787/api/v1/world/health', { signal: controller.signal });
        clearTimeout(timer);
        if (res.ok) {
          dot.classList.add('green');
          text.textContent = 'Gateway Online (127.0.0.1:8787)';
          port.textContent = 'Connected (v034.1)';
        }
      } catch (_) {
        // Offline / GitHub Pages static fallback remains active
      }
    })();
  </script>
</body>
</html>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#07111d">
  <title>QUEBEC WORLD V6 | Research Telemetry &amp; Manufacturing Receipt Prototype</title>
  <style>
    :root {
      --bg: #07111d;
      --panel: #0d1d2c;
      --panel2: #11263a;
      --line: #23425a;
      --gold: #e9bd69;
      --cyan: #5bd5e8;
      --green: #62c69a;
      --red: #f06e6e;
      --text: #edf5fa;
      --muted: #9db1c1;
      --radius: 14px;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: radial-gradient(ellipse at 80% -10%, #17324a 0%, transparent 48%), var(--bg);
      color: var(--text);
      font: 14px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    .topbar {
      position: sticky; top: 0; z-index: 20;
      background: rgba(7, 17, 29, 0.94);
      border-bottom: 1px solid var(--line);
      backdrop-filter: blur(10px);
    }
    .topinner {
      max-width: 1240px; margin: auto; padding: 12px 18px;
      display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
    }
    .brand { display: flex; align-items: center; gap: 10px; }
    .mark {
      width: 36px; height: 36px; border-radius: 10px; border: 1px solid #b98e4b;
      display: grid; place-items: center; color: var(--gold); font-weight: 900;
      background: linear-gradient(145deg, #1c3347, #091521);
    }
    .brand b { display: block; font-size: 13px; letter-spacing: 0.08em; }
    .brand small { display: block; font-size: 10px; color: var(--muted); letter-spacing: 0.14em; }
    .pill {
      display: inline-flex; align-items: center; gap: 7px;
      padding: 5px 11px; border-radius: 999px; border: 1px solid var(--line);
      background: #0a1726; font-size: 11px; color: var(--muted);
    }
    .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--gold); }
    .dot.online { background: var(--green); box-shadow: 0 0 8px rgba(98, 198, 154, 0.65); }

    .wrap { max-width: 1240px; margin: auto; padding: 20px 18px 48px; }
    .grid { display: grid; grid-template-columns: 1.1fr 0.9fr; gap: 16px; }
    .panel {
      background: linear-gradient(160deg, #102338, #0b1927);
      border: 1px solid var(--line); border-radius: var(--radius); padding: 18px;
    }
    .panel h2 {
      margin: 0 0 12px; font-size: 12px; letter-spacing: 0.16em;
      text-transform: uppercase; color: var(--gold);
    }
    .form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
    .field { display: flex; flex-direction: column; gap: 5px; }
    .field.full { grid-column: 1 / -1; }
    label { font-size: 11px; color: var(--muted); letter-spacing: 0.04em; display: flex; justify-content: space-between; }
    label b { color: var(--cyan); font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
    select, input[type="text"], input[type="number"] {
      width: 100%; padding: 9px 11px; border-radius: 10px;
      border: 1px solid var(--line); background: #081421; color: var(--text);
      font-size: 13px;
    }
    input[type="range"] { width: 100%; accent-color: var(--gold); }

    .metrics {
      display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px;
      margin: 14px 0;
    }
    .metric {
      background: #081421; border: 1px solid var(--line); border-radius: 10px; padding: 10px;
    }
    .metric small { display: block; font-size: 10px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.08em; }
    .metric strong { display: block; font-size: 16px; color: var(--cyan); margin-top: 2px; font-family: ui-monospace, monospace; }
    .metric strong.warn { color: var(--gold); }
    .metric strong.danger { color: var(--red); }

    .actions { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 14px; }
    .btn {
      padding: 10px 15px; border-radius: 10px; border: 1px solid var(--line);
      background: var(--panel2); color: var(--text); font-weight: 700; font-size: 12px;
      cursor: pointer;
    }
    .btn.primary {
      background: linear-gradient(135deg, #e9bd69, #bd8c43);
      color: #0c1620; border-color: var(--gold);
    }
    .btn:hover { filter: brightness(1.08); }

    /* Printable / Auditable Manufacturing Receipt Card */
    .receipt-sheet {
      background: #08131f; border: 1px dashed #476c8a; border-radius: 12px; padding: 16px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px;
    }
    .receipt-head {
      display: flex; justify-content: space-between; align-items: flex-start;
      border-bottom: 1px solid var(--line); padding-bottom: 10px; margin-bottom: 10px;
    }
    .receipt-head h3 { margin: 0; font-size: 14px; color: var(--gold); }
    .badge {
      padding: 3px 8px; border-radius: 6px; font-size: 10px; font-weight: 700;
      background: rgba(98, 198, 154, 0.14); color: var(--green); border: 1px solid rgba(98, 198, 154, 0.4);
    }
    .r-row {
      display: flex; justify-content: space-between; gap: 12px;
      padding: 5px 0; border-bottom: 1px solid rgba(35, 66, 90, 0.45);
    }
    .r-row span { color: var(--muted); }
    .r-row b { text-align: right; color: var(--text); }
    .hash-box {
      margin-top: 10px; padding: 8px 10px; border-radius: 8px;
      background: #050d16; border: 1px solid var(--line); font-size: 11px; color: var(--cyan);
      word-break: break-all;
    }

    .ledger { margin-top: 16px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th, td { text-align: left; padding: 9px 10px; border-bottom: 1px solid var(--line); }
    th { color: var(--muted); font-size: 10px; text-transform: uppercase; letter-spacing: 0.1em; }
    td code { color: var(--gold); }

    .guardrail {
      margin-top: 16px; border-left: 4px solid var(--gold);
      background: rgba(16, 35, 56, 0.85); border-radius: 8px;
      padding: 11px 14px; font-size: 12px; color: #d5e3ef;
    }
    @media (max-width: 900px) {
      .grid { grid-template-columns: 1fr; }
      .form-grid { grid-template-columns: 1fr; }
      .metrics { grid-template-columns: 1fr; }
    }
    @media print {
      body { background: #fff; color: #000; }
      .topbar, .no-print { display: none !important; }
      .panel, .receipt-sheet { border: 1px solid #000; background: #fff; color: #000; }
    }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="topinner">
      <div class="brand">
        <div class="mark">Q</div>
        <div>
          <b>QUEBEC WORLD V6 • RESEARCH TELEMETRY &amp; MFGR RECEIPTS</b>
          <small>V6 FORBES / QUEBEC FORGE TWIN • ENTITY K2026244798 • v6.0.0-demo1</small>
        </div>
      </div>
      <div class="pill">
        <span class="dot" id="gwDot"></span>
        <span id="gwStatus">Offline-Safe Local Ledger (127.0.0.1:8787 Standby)</span>
      </div>
    </div>
  </header>

  <main class="wrap">
    <div class="grid">
      <!-- LEFT: LIVE R&D TELEMETRY BENCH -->
      <section class="panel no-print">
        <h2>1. R&amp;D Telemetry &amp; Prototype Bench Inputs</h2>
        <div class="form-grid">
          <div class="field">
            <label for="trackSelect">R&amp;D Track (QW-V6-RD11..19)</label>
            <select id="trackSelect">
              <option value="QW-V6-RD11">QW-V6-RD11 — Everything-to-Grid Nodes</option>
              <option value="QW-V6-RD12">QW-V6-RD12 — Direct Lithium &amp; Sodium Batteries</option>
              <option value="QW-V6-RD13" selected>QW-V6-RD13 — Structural Battery Composites</option>
              <option value="QW-V6-RD14">QW-V6-RD14 — Passive Radiative Cooling</option>
              <option value="QW-V6-RD15">QW-V6-RD15 — Humanoid &amp; Embodied AI</option>
              <option value="QW-V6-RD16">QW-V6-RD16 — Autonomous Freight &amp; Mobility</option>
              <option value="QW-V6-RD17">QW-V6-RD17 — Orbital Compute &amp; Telemetry</option>
              <option value="QW-V6-RD18">QW-V6-RD18 — Precision Bio-Cargo &amp; Fermentation</option>
              <option value="QW-V6-RD19">QW-V6-RD19 — Quantum Simulation &amp; Agentic Eng</option>
            </select>
          </div>

          <div class="field">
            <label for="assetSelect">Prototype / Rig ID</label>
            <select id="assetSelect">
              <option value="VEH-CAR-01" data-mass="1240">VEH-CAR-01 — IronV6-Apex Roadster (1,240 kg)</option>
              <option value="VEH-HVY-06" data-mass="4850">VEH-HVY-06 — Titan Autonomous Hauler (4,850 kg)</option>
              <option value="VEH-SEA-05" data-mass="2770">VEH-SEA-05 — OceanSort AI-01 / Skimmer (2,770 kg)</option>
              <option value="VEH-AIR-04" data-mass="1680">VEH-AIR-04 — Falcon STOL Telemetry Craft (1,680 kg)</option>
              <option value="QW-V6-R1" data-mass="9400">QW-V6-R1 — Rocket Testbed Airframe R1 (9,400 kg)</option>
              <option value="QW-V6-R4" data-mass="9850">QW-V6-R4 — Rocket Testbed Avionics R4 (9,850 kg)</option>
            </select>
          </div>

          <div class="field">
            <label for="stationSelect">Fabrication Bay &amp; Crew</label>
            <select id="stationSelect">
              <option value="01-BAT | BAT_CREW (HNPC-01..10)">01-BAT — Batteries &amp; Composite Crew</option>
              <option value="02-TLS | TLS_CREW (HNPC-11..20)">02-TLS — Tools &amp; Embodied AI Crew</option>
              <option value="03-PRT | PRT_CREW (HNPC-21..30)">03-PRT — Iron &amp; Structural Parts Crew</option>
              <option value="04-ASM | ASM_CREW (HNPC-31..40)" selected>04-ASM — V6 Forbes Final Assembly Bay</option>
            </select>
          </div>

          <div class="field">
            <label for="fabricSelect">Smart Fabric / Material Profile</label>
            <select id="fabricSelect">
              <option value="TEX-GRID-01">TEX-GRID-01 — Conductive Busbar Weave (28.4 S/m)</option>
              <option value="TEX-THERM-02" selected>TEX-THERM-02 — Radiative Cooling Skin (9.2 S/m)</option>
              <option value="TEX-AERO-03">TEX-AERO-03 — Piezoelectric Lift Skin (16.8 S/m)</option>
              <option value="TEX-BIO-04">TEX-BIO-04 — Haptic &amp; Bio-Cargo Weave (6.5 S/m)</option>
            </select>
          </div>

          <div class="field">
            <label>Iron Upgrade Tier <b id="tierVal">Tier 2</b></label>
            <input id="tierRange" type="range" min="0" max="4" step="1" value="2">
          </div>

          <div class="field">
            <label>Added Structural Iron (kg) <b id="ironVal">115 kg</b></label>
            <input id="ironRange" type="range" min="0" max="600" step="5" value="115">
          </div>

          <div class="field">
            <label>Energy Storage Pack (kWh) <b id="kwhVal">64 kWh</b></label>
            <input id="kwhRange" type="range" min="0" max="300" step="2" value="64">
          </div>

          <div class="field">
            <label>Thermal Load (°C) <b id="tempVal">42.5 °C</b></label>
            <input id="tempRange" type="range" min="-40" max="140" step="0.5" value="42.5">
          </div>

          <div class="field">
            <label>Surface Wear Uniform <b id="wearVal">0.120</b></label>
            <input id="wearRange" type="range" min="0" max="1" step="0.005" value="0.120">
          </div>

          <div class="field">
            <label>Rust Mask Uniform <b id="rustVal">0.045</b></label>
            <input id="rustRange" type="range" min="0" max="1" step="0.005" value="0.045">
          </div>
        </div>

        <div class="metrics">
          <div class="metric">
            <small>Total Computed Mass</small>
            <strong id="totalMassOut">1,355.00 kg</strong>
          </div>
          <div class="metric">
            <small>Strain &amp; Thermal Gate</small>
            <strong id="gateOut">PASS • NOMINAL</strong>
          </div>
          <div class="metric">
            <small>Demo Unit Cost (QBC)</small>
            <strong id="qbcOut">48,500 QBC</strong>
          </div>
        </div>

        <div class="actions">
          <button class="btn primary" id="issueBtn" type="button">Issue QW-V6-MFGR Receipt</button>
          <button class="btn" id="spikeBtn" type="button">Simulate Stress Spike</button>
          <button class="btn" id="printBtn" type="button">Print / Save PDF Receipt</button>
        </div>
      </section>

      <!-- RIGHT: VERIFIED MANUFACTURING RECEIPT PREVIEW -->
      <section class="panel">
        <h2>2. V6 Forbes Manufacturing &amp; Telemetry Receipt</h2>
        <div class="receipt-sheet" id="receiptCard">
          <div class="receipt-head">
            <div>
              <h3 id="rId">QW-V6-MFGR-20261213-0001</h3>
              <small style="color:var(--muted)">V6 FORBES / QUEBEC FORGE TWIN • K2026244798</small>
            </div>
            <span class="badge" id="rVerdict">QA_TELEMETRY_VERIFIED</span>
          </div>

          <div class="r-row"><span>Prototype &amp; Track</span><b id="rTrack">VEH-CAR-01 • QW-V6-RD13</b></div>
          <div class="r-row"><span>Fabrication Station</span><b id="rStation">04-ASM | ASM_CREW</b></div>
          <div class="r-row"><span>Smart Material</span><b id="rFabric">TEX-THERM-02</b></div>
          <div class="r-row"><span>Iron Tier &amp; Added Mass</span><b id="rIron">Tier 2 (+115.00 kg)</b></div>
          <div class="r-row"><span>Total Verified Mass</span><b id="rMass">1,355.00 kg</b></div>
          <div class="r-row"><span>Energy &amp; Thermal State</span><b id="rEnergy">64 kWh @ 42.5 °C</b></div>
          <div class="r-row"><span>Shader Uniforms</span><b id="rShader">Wear=0.120 | Rust=0.045</b></div>
          <div class="r-row"><span>Accounting Guardrail</span><b>QBC_INTERNAL_DEMO • ZAR_SEPARATED</b></div>
          <div class="r-row"><span>Vault &amp; Reserve Lock</span><b>FIN-RES-V6: READ_ONLY</b></div>
          <div class="r-row"><span>Issued Timestamp</span><b id="rTime">--</b></div>

          <div class="hash-box" id="rHash">
            FNV-1a Chain Hash: 811c9dc5 -> awaiting receipt commit
          </div>
        </div>

        <div class="guardrail">
          <strong>GOVERNANCE &amp; AUDIT GUARDRAIL:</strong>
          <code>operating_demo: true</code> • <code>live_release: false</code> • <code>manual_review_required: true</code>.
          Receipts are issued in sandboxed demo mode and require manual CEO repository commit to <code>vumilegabelana-droid/Quebec-World-V6</code>.
        </div>
      </section>
    </div>

    <!-- BOTTOM: APPEND-ONLY RECEIPT LEDGER -->
    <section class="panel ledger">
      <h2>3. Issued Manufacturing Receipts Ledger (Local + Gateway Sync)</h2>
      <div style="overflow-x:auto">
        <table>
          <thead>
            <tr>
              <th>Receipt ID</th>
              <th>Asset</th>
              <th>Track</th>
              <th>Total Mass</th>
              <th>Energy / Temp</th>
              <th>Demo QBC</th>
              <th>Sync Status</th>
              <th>FNV-1a Hash</th>
            </tr>
          </thead>
          <tbody id="ledgerBody"></tbody>
        </table>
      </div>
    </section>
  </main>

  <script>
    (() => {
      const STORAGE_KEY = 'qw_v6_mfgr_telemetry_ledger_v1';
      let chainSeed = 0x811c9dc5;

      function fnv1aChain(str) {
        let h = chainSeed >>> 0;
        for (let i = 0; i < str.length; i++) {
          h ^= str.charCodeAt(i);
          h = Math.imul(h, 0x01000193);
        }
        chainSeed = h >>> 0;
        return chainSeed.toString(16).padStart(8, '0');
      }

      const els = {
        track: document.getElementById('trackSelect'),
        asset: document.getElementById('assetSelect'),
        station: document.getElementById('stationSelect'),
        fabric: document.getElementById('fabricSelect'),
        tier: document.getElementById('tierRange'),
        iron: document.getElementById('ironRange'),
        kwh: document.getElementById('kwhRange'),
        temp: document.getElementById('tempRange'),
        wear: document.getElementById('wearRange'),
        rust: document.getElementById('rustRange'),
        tierVal: document.getElementById('tierVal'),
        ironVal: document.getElementById('ironVal'),
        kwhVal: document.getElementById('kwhVal'),
        tempVal: document.getElementById('tempVal'),
        wearVal: document.getElementById('wearVal'),
        rustVal: document.getElementById('rustVal'),
        totalMassOut: document.getElementById('totalMassOut'),
        gateOut: document.getElementById('gateOut'),
        qbcOut: document.getElementById('qbcOut'),
        issueBtn: document.getElementById('issueBtn'),
        spikeBtn: document.getElementById('spikeBtn'),
        printBtn: document.getElementById('printBtn'),
        ledgerBody: document.getElementById('ledgerBody'),
        gwDot: document.getElementById('gwDot'),
        gwStatus: document.getElementById('gwStatus')
      };

      function getCurrentTelemetry() {
        const opt = els.asset.options[els.asset.selectedIndex];
        const baseMass = Number(opt.dataset.mass || 1240);
        const tier = Number(els.tier.value);
        const addedIron = Number(els.iron.value);
        const kwh = Number(els.kwh.value);
        const temp = Number(els.temp.value);
        const wear = Number(els.wear.value);
        const rust = Number(els.rust.value);
        const totalMass = baseMass + addedIron;
        const qbcEstimate = Math.round(18000 + tier * 6500 + addedIron * 95 + kwh * 180);

        let verdict = 'PASS • NOMINAL';
        let gateClass = '';
        if (temp > 110 || wear > 0.75 || rust > 0.65) {
          verdict = 'HOLD • THERMAL/WEAR LIMIT';
          gateClass = 'danger';
        } else if (temp > 85 || wear > 0.45) {
          verdict = 'WARN • ELEVATED LOAD';
          gateClass = 'warn';
        }

        return {
          track: els.track.value,
          vehicleId: els.asset.value,
          station: els.station.value,
          fabric: els.fabric.value,
          ironUpgradeTier: tier,
          baseMassKg: baseMass,
          addedIronMassKg: addedIron,
          totalMassKg: totalMass,
          energyStorageKwh: kwh,
          thermalTempC: temp,
          wearAmount: wear,
          rustMaskStrength: rust,
          qbcEstimate,
          verdict,
          gateClass
        };
      }

      function updateLivePreview() {
        const t = getCurrentTelemetry();
        els.tierVal.textContent = `Tier ${t.ironUpgradeTier}`;
        els.ironVal.textContent = `${t.addedIronMassKg} kg`;
        els.kwhVal.textContent = `${t.energyStorageKwh} kWh`;
        els.tempVal.textContent = `${t.thermalTempC.toFixed(1)} °C`;
        els.wearVal.textContent = t.wearAmount.toFixed(3);
        els.rustVal.textContent = t.rustMaskStrength.toFixed(3);

        els.totalMassOut.textContent = `${t.totalMassKg.toLocaleString('en-US', { minimumFractionDigits: 2 })} kg`;
        els.gateOut.textContent = t.verdict;
        els.gateOut.className = t.gateClass;
        els.qbcOut.textContent = `${t.qbcEstimate.toLocaleString('en-US')} QBC`;
      }

      function renderReceiptCard(rec) {
        document.getElementById('rId').textContent = rec.receiptId;
        document.getElementById('rVerdict').textContent = rec.verdict.startsWith('PASS')
          ? 'QA_TELEMETRY_VERIFIED'
          : 'HOLD_ENGINEERING_REVIEW';
        document.getElementById('rTrack').textContent = `${rec.vehicleId} • ${rec.track}`;
        document.getElementById('rStation').textContent = rec.station;
        document.getElementById('rFabric').textContent = rec.fabric;
        document.getElementById('rIron').textContent = `Tier ${rec.ironUpgradeTier} (+${rec.addedIronMassKg.toFixed(2)} kg)`;
        document.getElementById('rMass').textContent = `${rec.totalMassKg.toFixed(2)} kg`;
        document.getElementById('rEnergy').textContent = `${rec.energyStorageKwh} kWh @ ${rec.thermalTempC.toFixed(1)} °C`;
        document.getElementById('rShader').textContent = `Wear=${rec.wearAmount.toFixed(3)} | Rust=${rec.rustMaskStrength.toFixed(3)}`;
        document.getElementById('rTime').textContent = rec.issuedAt;
        document.getElementById('rHash').textContent = `FNV-1a Chain Hash: ${rec.hash} (prev: ${rec.prevHash})`;
      }

      function loadLedger() {
        try {
          return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
        } catch {
          return [];
        }
      }

      function saveLedger(items) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, 50)));
      }

      function renderLedger() {
        const items = loadLedger();
        if (items.length > 0) {
          chainSeed = parseInt(items[0].hash, 16) || 0x811c9dc5;
          renderReceiptCard(items[0]);
        }
        els.ledgerBody.innerHTML = items.map(item => `
          <tr>
            <td><code>${item.receiptId}</code></td>
            <td>${item.vehicleId}</td>
            <td>${item.track}</td>
            <td>${item.totalMassKg.toFixed(2)} kg</td>
            <td>${item.energyStorageKwh} kWh / ${item.thermalTempC.toFixed(1)} °C</td>
            <td>${item.qbcEstimate.toLocaleString('en-US')} QBC</td>
            <td>${item.syncMode}</td>
            <td><code>${item.hash}</code></td>
          </tr>
        `).join('');
      }

      async function issueReceipt() {
        const t = getCurrentTelemetry();
        const items = loadLedger();
        const seq = String(items.length + 1).padStart(4, '0');
        const dateStamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
        const receiptId = `QW-V6-MFGR-${dateStamp}-${seq}`;
        const issuedAt = new Date().toISOString();
        const prevHash = chainSeed.toString(16).padStart(8, '0');
        const hash = fnv1aChain(JSON.stringify({ receiptId, ...t, issuedAt }));

        let syncMode = 'LOCAL_LEDGER_SAVED';
        try {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 1200);
          const res = await fetch('http://127.0.0.1:8787/api/v1/recipes/export-mfgr', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Idempotency-Key': `IDEM-${receiptId}`
            },
            body: JSON.stringify({
              receiptId,
              vehicleId: t.vehicleId,
              track: t.track,
              ironUpgradeTier: t.ironUpgradeTier,
              addedIronMassKg: t.addedIronMassKg,
              wearAmount: t.wearAmount,
              rustMaskStrength: t.rustMaskStrength,
              energyStorageKwh: t.energyStorageKwh
            }),
            signal: controller.signal
          });
          clearTimeout(timer);
          if (res.ok) {
            syncMode = 'GATEWAY_8787_SYNCED';
          }
        } catch (_) {
          // Offline-safe local ledger remains active
        }

        const record = { receiptId, ...t, issuedAt, prevHash, hash, syncMode };
        items.unshift(record);
        saveLedger(items);
        renderReceiptCard(record);
        renderLedger();
      }

      ['track', 'asset', 'station', 'fabric', 'tier', 'iron', 'kwh', 'temp', 'wear', 'rust']
        .forEach(k => els[k].addEventListener('input', updateLivePreview));

      els.issueBtn.addEventListener('click', issueReceipt);
      els.spikeBtn.addEventListener('click', () => {
        els.temp.value = '118.5';
        els.wear.value = '0.820';
        updateLivePreview();
      });
      els.printBtn.addEventListener('click', () => window.print());

      (async function probeGateway() {
        try {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 1100);
          const res = await fetch('http://127.0.0.1:8787/api/v1/world/health', { signal: controller.signal });
          clearTimeout(timer);
          if (res.ok) {
            els.gwDot.classList.add('online');
            els.gwStatus.textContent = 'Gateway Online (127.0.0.1:8787 ACID Ready)';
          }
        } catch (_) {}
      })();

      updateLivePreview();
      renderLedger();
    })();
  </script>
</body>
</html>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <meta name="theme-color" content="#07111d" />
  <title>QUEBEC WORLD V6 | Complete Operating Demo &amp; Jupiter Farm Bench (v6.0.0-demo1)</title>
  <style>
    :root {
      --bg: #07111d;
      --panel: #0d1d2c;
      --panel2: #11263a;
      --line: #23425a;
      --gold: #e9bd69;
      --cyan: #5bd5e8;
      --green: #62c69a;
      --amber: #f5b956;
      --red: #f06e6e;
      --text: #edf5fa;
      --muted: #9db1c1;
      --radius: 14px;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: radial-gradient(ellipse at 80% -10%, #17334b 0%, transparent 48%), var(--bg);
      color: var(--text);
      font: 14px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    .topbar {
      position: sticky; top: 0; z-index: 20;
      background: rgba(7, 17, 29, 0.94);
      border-bottom: 1px solid var(--line);
      backdrop-filter: blur(10px);
    }
    .topinner {
      max-width: 1260px; margin: auto; padding: 12px 18px;
      display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
    }
    .brand { display: flex; align-items: center; gap: 10px; }
    .mark {
      width: 38px; height: 38px; border-radius: 11px; border: 1px solid #b98e4b;
      display: grid; place-items: center; color: var(--gold); font-weight: 900; font-size: 18px;
      background: linear-gradient(145deg, #1c3347, #091521);
    }
    .brand b { display: block; font-size: 13px; letter-spacing: 0.08em; }
    .brand small { display: block; font-size: 10px; color: var(--muted); letter-spacing: 0.13em; }
    .pill-row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
    .pill {
      display: inline-flex; align-items: center; gap: 7px;
      padding: 5px 11px; border-radius: 999px; border: 1px solid var(--line);
      background: #0a1726; font-size: 11px; color: var(--muted); font-family: ui-monospace, monospace;
    }
    .pill.ok { color: var(--green); border-color: rgba(98, 198, 154, 0.38); }
    .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--gold); }
    .dot.online { background: var(--green); box-shadow: 0 0 8px rgba(98, 198, 154, 0.65); }

    .wrap { max-width: 1260px; margin: auto; padding: 20px 18px 56px; }
    .hub-strip {
      display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin-bottom: 16px;
    }
    .hub-tile {
      background: linear-gradient(155deg, #102338, #0b1927);
      border: 1px solid var(--line); border-radius: 12px; padding: 12px 14px;
      display: flex; flex-direction: column; gap: 4px;
    }
    .hub-tile small { font-size: 10px; color: var(--cyan); letter-spacing: 0.14em; text-transform: uppercase; font-weight: 700; }
    .hub-tile strong { font-size: 14px; color: var(--text); }
    .hub-tile span { font-size: 12px; color: var(--muted); }

    .inv-strip {
      display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px;
      background: rgba(13, 29, 44, 0.85); border: 1px solid var(--line);
      border-radius: 12px; padding: 10px 14px; font-size: 11px; color: var(--muted);
    }
    .inv-strip span {
      background: #081421; border: 1px solid rgba(35, 66, 90, 0.85);
      padding: 4px 9px; border-radius: 8px; font-family: ui-monospace, monospace; color: #cfe2f2;
    }

    .grid { display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 16px; }
    .panel {
      background: linear-gradient(160deg, #102338, #0b1927);
      border: 1px solid var(--line); border-radius: var(--radius); padding: 18px;
      margin-bottom: 16px;
    }
    .panel h2 {
      margin: 0 0 12px; font-size: 12px; letter-spacing: 0.15em;
      text-transform: uppercase; color: var(--gold);
    }
    .form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
    .field { display: flex; flex-direction: column; gap: 5px; }
    .field.full { grid-column: 1 / -1; }
    label { font-size: 11px; color: var(--muted); display: flex; justify-content: space-between; gap: 8px; }
    label b { color: var(--cyan); font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
    select, input[type="text"] {
      width: 100%; padding: 9px 11px; border-radius: 10px;
      border: 1px solid var(--line); background: #081421; color: var(--text); font-size: 13px;
    }
    input[type="range"] { width: 100%; accent-color: var(--gold); }

    .metrics { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin: 14px 0; }
    .metric { background: #081421; border: 1px solid var(--line); border-radius: 10px; padding: 10px; }
    .metric small { display: block; font-size: 10px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.08em; }
    .metric strong { display: block; font-size: 15px; color: var(--cyan); margin-top: 3px; font-family: ui-monospace, monospace; }
    .metric strong.ok { color: var(--green); }
    .metric strong.warn { color: var(--amber); }
    .metric strong.danger { color: var(--red); }

    .reserve-bar-wrap {
      background: #081421; border: 1px solid var(--line); border-radius: 10px; padding: 11px 12px; margin-top: 10px;
    }
    .reserve-meta { display: flex; justify-content: space-between; gap: 8px; flex-wrap: wrap; font-size: 11px; font-family: ui-monospace, monospace; margin-bottom: 6px; }
    .track { height: 10px; border-radius: 999px; background: #050c14; overflow: hidden; border: 1px solid #1d364b; }
    .fill { height: 100%; background: linear-gradient(90deg, var(--cyan), var(--green)); transition: width 0.25s ease; }
    .fill.hold { background: linear-gradient(90deg, var(--red), var(--amber)); }

    .stages4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 7px; margin: 10px 0; }
    .st4 {
      border: 1px solid var(--line); background: #081421; border-radius: 9px;
      padding: 8px; font-size: 11px; font-family: ui-monospace, monospace; color: var(--muted);
    }
    .st4.active {
      border-color: var(--gold); background: rgba(233, 189, 105, 0.14);
      color: var(--gold); font-weight: 700;
    }

    .actions { display: flex; gap: 9px; flex-wrap: wrap; margin-top: 12px; }
    .btn {
      padding: 9px 14px; border-radius: 10px; border: 1px solid var(--line);
      background: var(--panel2); color: var(--text); font-weight: 700; font-size: 12px; cursor: pointer;
    }
    .btn.primary { background: linear-gradient(135deg, #e9bd69, #bd8c43); color: #0c1620; border-color: var(--gold); }
    .btn.cyan { background: rgba(91, 213, 232, 0.16); border-color: var(--cyan); color: #d6f7fd; }
    .btn:hover { filter: brightness(1.08); }

    .receipt-sheet {
      background: #08131f; border: 1px dashed #476c8a; border-radius: 12px; padding: 15px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px;
    }
    .receipt-head {
      display: flex; justify-content: space-between; align-items: flex-start; gap: 8px;
      border-bottom: 1px solid var(--line); padding-bottom: 10px; margin-bottom: 10px;
    }
    .receipt-head h3 { margin: 0; font-size: 14px; color: var(--gold); }
    .badge {
      padding: 3px 8px; border-radius: 6px; font-size: 10px; font-weight: 700;
      background: rgba(98, 198, 154, 0.14); color: var(--green); border: 1px solid rgba(98, 198, 154, 0.4);
    }
    .badge.hold { background: rgba(240, 110, 110, 0.16); color: var(--red); border-color: rgba(240, 110, 110, 0.45); }
    .r-row {
      display: flex; justify-content: space-between; gap: 12px;
      padding: 5px 0; border-bottom: 1px solid rgba(35, 66, 90, 0.45);
    }
    .r-row span { color: var(--muted); }
    .r-row b { text-align: right; color: var(--text); }
    .hash-box {
      margin-top: 10px; padding: 8px 10px; border-radius: 8px;
      background: #050d16; border: 1px solid var(--line); font-size: 11px; color: var(--cyan); word-break: break-all;
    }

    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th, td { text-align: left; padding: 9px 10px; border-bottom: 1px solid var(--line); }
    th { color: var(--muted); font-size: 10px; text-transform: uppercase; letter-spacing: 0.1em; }
    td code { color: var(--gold); }

    .guardrail {
      margin-top: 14px; border-left: 4px solid var(--gold);
      background: rgba(16, 35, 56, 0.85); border-radius: 8px;
      padding: 11px 14px; font-size: 12px; color: #d5e3ef;
    }
    @media (max-width: 960px) {
      .hub-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .grid { grid-template-columns: 1fr; }
    }
    @media (max-width: 600px) {
      .hub-strip, .form-grid, .metrics, .stages4 { grid-template-columns: 1fr; }
    }
    @media print {
      body { background: #fff; color: #000; }
      .topbar, .no-print { display: none !important; }
      .panel, .receipt-sheet { border: 1px solid #000; background: #fff; color: #000; }
    }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="topinner">
      <div class="brand">
        <div class="mark">Q</div>
        <div>
          <b>QUEBEC WORLD V6 • COMPLETE PROTOTYPE</b>
          <small>ENTITY K2026244798 • VUMILE GABELANA TRUST FOUNDATION • v6.0.0-demo1</small>
        </div>
      </div>
      <div class="pill-row">
        <span class="pill ok">operating_demo: true</span>
        <span class="pill">DISABLED_NON_SETTLEMENT: true</span>
        <span class="pill"><span class="dot" id="gwDot"></span><span id="gwStatus">Offline-Safe Local Ledger (127.0.0.1:8787)</span></span>
      </div>
    </div>
  </header>

  <main class="wrap">
    <section class="hub-strip">
      <div class="hub-tile">
        <small>01 / Governance</small>
        <strong>K2026244798 · v6.0.0-demo1</strong>
        <span>Non-settlement demo · QBC_INTERNAL_DEMO isolated from ZAR/USD</span>
      </div>
      <div class="hub-tile">
        <small>02 / Spatial &amp; Telemetry</small>
        <strong>Jozi · Jupiter · Gateway :8787</strong>
        <span>Three.js districts, Learner-01 read-only sandbox &amp; FNV-1a chain</span>
      </div>
      <div class="hub-tile">
        <small>03 / Farm &amp; Agrivoltaics</small>
        <strong>1,400 ppm TDS · SCI Bench</strong>
        <span>Drip-pulse leaching, Shadow Coverage Index &amp; 450 m³ floor guard</span>
      </div>
      <div class="hub-tile">
        <small>04 / TIA Readiness</small>
        <strong>Case Ref 1-44436 · TRL 4–6</strong>
        <span>9-week TVET/university validation &amp; QW-V6-MFGR receipts</span>
      </div>
    </section>

    <div class="inv-strip">
      <span>46 Drip Kits</span>
      <span>32 Operator Kits</span>
      <span>9 CEB Presses</span>
      <span>23 Sensors</span>
      <span>96 Stabilizers</span>
      <span>132 GPS Tags</span>
      <span>6L Seed Coating</span>
      <span>18L Bio-Fertilizer</span>
      <span>1,400 ppm TDS Ref</span>
      <span>Genesis Hash: 811c9dc5</span>
    </div>

    <div class="grid">
      <div>
        <section class="panel no-print">
          <h2>1. Jupiter Farm Drip-Salinity, Agrivoltaic SCI &amp; Reserve Guard</h2>
          <div class="form-grid">
            <div class="field">
              <label for="cropStage">Crop &amp; Phenology Stage</label>
              <select id="cropStage">
                <option value="Sorghum — Emergence (Kc 0.45)">Grain Sorghum — Emergence (Kc 0.45)</option>
                <option value="Sorghum — Vegetative (Kc 0.85)" selected>Grain Sorghum — Vegetative (Kc 0.85)</option>
                <option value="Sorghum — Grain Fill (Kc 1.10)">Grain Sorghum — Grain Fill (Kc 1.10)</option>
                <option value="CEB Soil Cure &amp; Solar Frame Trial">CEB Soil Cure &amp; Solar Frame Trial</option>
              </select>
            </div>

            <div class="field">
              <label for="hwTier">Field Hardware &amp; Batch Tier</label>
              <select id="hwTier">
                <option value="Tier A | Portable Micro-Node Terminal">Tier A — Portable Micro-Node (.json/.md)</option>
                <option value="Tier B | Soil/Water/Solar Sensor Kit" selected>Tier B — Soil, Water &amp; Solar Sensor Kit</option>
                <option value="Tier C | CEB Press, Moulds &amp; Frame Rig">Tier C — CEB Press, Moulds &amp; Solar Brackets</option>
              </select>
            </div>

            <div class="field">
              <label>Shadow Coverage Index (SCI) <b id="sciVal">0.40</b></label>
              <input id="sciRange" type="range" min="0" max="1" step="0.05" value="0.40" />
            </div>

            <div class="field">
              <label>Aquifer Feed Salinity (TDS) <b id="tdsVal">1,400 ppm</b></label>
              <input id="tdsRange" type="range" min="400" max="3200" step="50" value="1400" />
            </div>

            <div class="field">
              <label>Active Drip Pulse Rate <b id="pulseVal">18.0 m³/day</b></label>
              <input id="pulseRange" type="range" min="4" max="45" step="1" value="18" />
            </div>

            <div class="field">
              <label>CEB Stabilizer Ratio (%) <b id="cebVal">7.0%</b></label>
              <input id="cebRange" type="range" min="0" max="12" step="0.5" value="7.0" />
            </div>
          </div>

          <div class="metrics">
            <div class="metric">
              <small>Leaching Fraction &amp; Root EC</small>
              <strong id="salinityOut">LF 14.2% • 2.19 dS/m</strong>
            </div>
            <div class="metric">
              <small>Agrivoltaic Balance (PV vs ET)</small>
              <strong id="sciOut" class="ok">42 kWh • -22% ET</strong>
            </div>
            <div class="metric">
              <small>Reserve Floor Guard</small>
              <strong id="guardOut" class="ok">SAFE • +290 m³</strong>
            </div>
          </div>

          <div class="reserve-bar-wrap">
            <div class="reserve-meta">
              <span id="resLabel">Current Aquifer Reserve: 740 m³</span>
              <span>Floor: 450 m³ (minReserveM3 300 + buffer 150)</span>
            </div>
            <div class="track">
              <div class="fill" id="resFill" style="width: 62%"></div>
            </div>
          </div>

          <div class="actions">
            <button class="btn cyan" id="runPulseBtn" type="button">Execute 24h Drip-Pulse Cycle</button>
            <button class="btn" id="refillBtn" type="button">Simulate Recharge (+120 m³)</button>
            <button class="btn primary" id="issueReceiptBtn" type="button">Issue QW-V6-MFGR Receipt</button>
            <button class="btn" id="exportJsonBtn" type="button">Export JSON</button>
          </div>
        </section>

        <section class="panel no-print">
          <h2>2. Learner-01 Read-Only 4-Stage Research Loop</h2>
          <div class="stages4" id="stageGrid">
            <div class="st4 active">1. input_hypothesis</div>
            <div class="st4">2. process_simulation</div>
            <div class="st4">3. measured_output</div>
            <div class="st4">4. real_world_takeaway</div>
          </div>
          <p id="stageDesc" style="margin: 8px 0 10px; font-size: 12px; color: var(--muted);">
            Stage 1 (input_hypothesis): Configure SCI shading, aquifer TDS salinity, and CEB stabilizer ratio inside the read-only sandbox.
          </p>
          <div class="actions">
            <button class="btn" id="nextStageBtn" type="button">Advance Research Stage</button>
            <button class="btn" id="printBtn" type="button">Print / Save PDF</button>
          </div>
        </section>
      </div>

      <div>
        <section class="panel">
          <h2>3. QW-V6-MFGR Batch &amp; Telemetry Receipt</h2>
          <div class="receipt-sheet">
            <div class="receipt-head">
              <div>
                <h3 id="rId">QW-V6-MFGR-FARM-0001</h3>
                <small style="color: var(--muted)">JUPITER FARM · V6 FORBES / QUEBEC FORGE · TIA 1-44436</small>
              </div>
              <span class="badge" id="rBadge">FARM_TELEMETRY_VERIFIED</span>
            </div>

            <div class="r-row"><span>Record Pipeline</span><b id="rPipe">QIU-V6-01 → RES-V6-01 → FIN-RES-V6</b></div>
            <div class="r-row"><span>Crop / Trial Focus</span><b id="rCrop">Sorghum — Vegetative (Kc 0.85)</b></div>
            <div class="r-row"><span>Hardware Tier</span><b id="rTier">Tier B | Soil/Water/Solar Sensor Kit</b></div>
            <div class="r-row"><span>Agrivoltaic SCI</span><b id="rSci">SCI 0.40 (42 kWh | -22% ET)</b></div>
            <div class="r-row"><span>Aquifer TDS &amp; EC</span><b id="rTds">1,400 ppm (LF 14.2% | 2.19 dS/m)</b></div>
            <div class="r-row"><span>Net Draw &amp; Reserve</span><b id="rWater">16.0 m³/day (Reserve 740 m³ / Floor 450 m³)</b></div>
            <div class="r-row"><span>CEB Stabilizer Target</span><b id="rCeb">7.0% Stabilizer (~6.8 MPa Target)</b></div>
            <div class="r-row"><span>Readiness &amp; Mode</span><b>TRL 4–6 · operating_demo: true</b></div>
            <div class="r-row"><span>Accounting &amp; Vault</span><b>QBC_INTERNAL_DEMO · FIN-RES-V6 READ_ONLY</b></div>
            <div class="r-row"><span>Issued Timestamp</span><b id="rTime">--</b></div>

            <div class="hash-box" id="rHash">FNV-1a Chain Hash: 811c9dc5 → awaiting receipt commit</div>
          </div>

          <div class="guardrail">
            <strong>GOVERNANCE &amp; DEMO GUARDRAIL:</strong>
            <code>operating_demo: true</code> · <code>live_release: false</code> · <code>manual_review_required: true</code> ·
            <code>DISABLED_NON_SETTLEMENT: true</code> · <code>SETTLEMENT_REMOVED: true</code>.
          </div>
        </section>
      </div>
    </div>

    <section class="panel">
      <h2>4. Issued Receipts &amp; Audit Chain Ledger</h2>
      <div style="overflow-x: auto">
        <table>
          <thead>
            <tr>
              <th>Receipt ID</th>
              <th>Trial / Stage</th>
              <th>SCI</th>
              <th>TDS / Root EC</th>
              <th>Reserve</th>
              <th>Sync</th>
              <th>FNV-1a Hash</th>
            </tr>
          </thead>
          <tbody id="ledgerBody"></tbody>
        </table>
      </div>
    </section>
  </main>

  <script>
    (() => {
      const STORAGE_KEY = 'qw_v6_complete_prototype_ledger_v1';
      const MIN_RESERVE_M3 = 300;
      const FOUNDATION_BUFFER_M3 = 150;
      const FLOOR_M3 = MIN_RESERVE_M3 + FOUNDATION_BUFFER_M3; // 450 m3

      let reserveM3 = 740;
      let stageIdx = 0;
      let chainSeed = 0x811c9dc5;

      const STAGES = [
        { key: 'input_hypothesis', text: 'Stage 1 (input_hypothesis): Configure SCI shading, aquifer TDS salinity, and CEB stabilizer ratio inside the read-only sandbox.' },
        { key: 'process_simulation', text: 'Stage 2 (process_simulation): Execute 24h drip-pulse cycles while enforcing the 450 m³ reserve floor and leaching fraction.' },
        { key: 'measured_output', text: 'Stage 3 (measured_output): Capture root-zone EC, evapotranspiration savings, and PV output for QW-V6-MFGR.' },
        { key: 'real_world_takeaway', text: 'Stage 4 (real_world_takeaway): Export batch receipt for TVET / university bench verification under TIA Case Ref 1-44436.' }
      ];

      function fnv1aChain(str) {
        let h = chainSeed >>> 0;
        for (let i = 0; i < str.length; i++) {
          h ^= str.charCodeAt(i);
          h = Math.imul(h, 0x01000193);
        }
        chainSeed = h >>> 0;
        return chainSeed.toString(16).padStart(8, '0');
      }

      const els = {
        cropStage: document.getElementById('cropStage'),
        hwTier: document.getElementById('hwTier'),
        sciRange: document.getElementById('sciRange'),
        tdsRange: document.getElementById('tdsRange'),
        pulseRange: document.getElementById('pulseRange'),
        cebRange: document.getElementById('cebRange'),
        sciVal: document.getElementById('sciVal'),
        tdsVal: document.getElementById('tdsVal'),
        pulseVal: document.getElementById('pulseVal'),
        cebVal: document.getElementById('cebVal'),
        salinityOut: document.getElementById('salinityOut'),
        sciOut: document.getElementById('sciOut'),
        guardOut: document.getElementById('guardOut'),
        resLabel: document.getElementById('resLabel'),
        resFill: document.getElementById('resFill'),
        ledgerBody: document.getElementById('ledgerBody'),
        gwDot: document.getElementById('gwDot'),
        gwStatus: document.getElementById('gwStatus')
      };

      function computeTelemetry() {
        const sci = Number(els.sciRange.value);
        const tds = Number(els.tdsRange.value);
        const rawPulse = Number(els.pulseRange.value);
        const ceb = Number(els.cebRange.value);

        const ecW = tds / 640;
        const ecMax = 6.0;
        const lf = Math.min(0.45, Math.max(0.05, ecW / (5 * ecMax - ecW)));
        const rootEc = ecW / (2 * lf);

        const etReductionPct = Math.round(sci * 45);
        const pvKwh = Math.round(12 + sci * 76);
        const effectiveDrawM3 = Number((rawPulse * (1 - sci * 0.32) * (1 + lf * 0.35)).toFixed(1));
        const headroomM3 = Math.round(reserveM3 - FLOOR_M3);
        const floorHold = reserveM3 <= FLOOR_M3;
        const cebMpa = (2.4 + ceb * 0.62).toFixed(1);

        return {
          cropStage: els.cropStage.value,
          hwTier: els.hwTier.value,
          sci, tds,
          lfPct: (lf * 100).toFixed(1),
          rootEc: rootEc.toFixed(2),
          etReductionPct, pvKwh, effectiveDrawM3,
          ceb, cebMpa, reserveM3, headroomM3, floorHold,
          researchStage: STAGES[stageIdx].key
        };
      }

      function updateUI() {
        const t = computeTelemetry();
        els.sciVal.textContent = t.sci.toFixed(2);
        els.tdsVal.textContent = `${t.tds.toLocaleString('en-US')} ppm`;
        els.pulseVal.textContent = `${Number(els.pulseRange.value).toFixed(1)} m³/day`;
        els.cebVal.textContent = `${t.ceb.toFixed(1)}%`;

        els.salinityOut.textContent = `LF ${t.lfPct}% • ${t.rootEc} dS/m`;
        els.salinityOut.className = Number(t.rootEc) > 4.2 ? 'warn' : '';

        els.sciOut.textContent = `${t.pvKwh} kWh • -${t.etReductionPct}% ET`;
        els.sciOut.className = t.sci >= 0.25 && t.sci <= 0.65 ? 'ok' : 'warn';

        if (t.floorHold) {
          els.guardOut.textContent = 'FLOOR HOLD • THROTTLED';
          els.guardOut.className = 'danger';
          els.resFill.classList.add('hold');
        } else {
          els.guardOut.textContent = `SAFE • +${t.headroomM3} m³`;
          els.guardOut.className = t.headroomM3 < 100 ? 'warn' : 'ok';
          els.resFill.classList.remove('hold');
        }

        els.resLabel.textContent = `Current Aquifer Reserve: ${t.reserveM3} m³ (Net Draw: ${t.effectiveDrawM3} m³/day)`;
        els.resFill.style.width = `${Math.min(100, Math.max(6, Math.round((t.reserveM3 / 1200) * 100)))}%`;

        document.querySelectorAll('#stageGrid .st4').forEach((el, idx) => {
          el.classList.toggle('active', idx === stageIdx);
        });
        document.getElementById('stageDesc').textContent = STAGES[stageIdx].text;
      }

      function renderReceipt(rec) {
        document.getElementById('rId').textContent = rec.receiptId;
        const badge = document.getElementById('rBadge');
        badge.textContent = rec.floorHold ? 'RESERVE_FLOOR_THROTTLED' : 'FARM_TELEMETRY_VERIFIED';
        badge.className = rec.floorHold ? 'badge hold' : 'badge';

        document.getElementById('rPipe').textContent = `${rec.pipelineId} → FIN-RES-V6`;
        document.getElementById('rCrop').textContent = rec.cropStage;
        document.getElementById('rTier').textContent = rec.hwTier;
        document.getElementById('rSci').textContent = `SCI ${rec.sci.toFixed(2)} (${rec.pvKwh} kWh | -${rec.etReductionPct}% ET)`;
        document.getElementById('rTds').textContent = `${rec.tds} ppm (LF ${rec.lfPct}% | ${rec.rootEc} dS/m)`;
        document.getElementById('rWater').textContent = `${rec.effectiveDrawM3} m³/day (Reserve ${rec.reserveM3} m³ / Floor ${FLOOR_M3} m³)`;
        document.getElementById('rCeb').textContent = `${rec.ceb.toFixed(1)}% Stabilizer (~${rec.cebMpa} MPa Target)`;
        document.getElementById('rTime').textContent = rec.issuedAt;
        document.getElementById('rHash').textContent = `FNV-1a Chain Hash: ${rec.hash} (prev: ${rec.prevHash})`;
      }

      function loadLedger() {
        try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch { return []; }
      }

      function renderLedger() {
        const items = loadLedger();
        if (items.length > 0) {
          chainSeed = parseInt(items[0].hash, 16) || 0x811c9dc5;
          renderReceipt(items[0]);
        }
        els.ledgerBody.innerHTML = items.map(item => `
          <tr>
            <td><code>${item.receiptId}</code></td>
            <td>${item.cropStage}</td>
            <td>${item.sci.toFixed(2)}</td>
            <td>${item.tds} ppm / ${item.rootEc} dS/m</td>
            <td>${item.reserveM3} m³</td>
            <td>${item.syncMode}</td>
            <td><code>${item.hash}</code></td>
          </tr>
        `).join('');
      }

      async function issueBatchReceipt() {
        const t = computeTelemetry();
        const items = loadLedger();
        const seq = String(items.length + 1).padStart(4, '0');
        const dateStamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
        const receiptId = `QW-V6-MFGR-FARM-${dateStamp}-${seq}`;
        const pipelineId = `QIU-V6-${seq} → RES-V6-${seq}`;
        const issuedAt = new Date().toISOString();
        const prevHash = chainSeed.toString(16).padStart(8, '0');
        const hash = fnv1aChain(JSON.stringify({ receiptId, ...t, issuedAt }));

        let syncMode = 'LOCAL_LEDGER_SAVED';
        try {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 1200);
          const res = await fetch('http://127.0.0.1:8787/api/v1/recipes/export-mfgr', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Idempotency-Key': `IDEM-${receiptId}` },
            body: JSON.stringify({ receiptId, domain: 'JUPITER_FARM_PROTOTYPE', track: 'QW-V6-RD11-RD14', ...t }),
            signal: controller.signal
          });
          clearTimeout(timer);
          if (res.ok) syncMode = 'GATEWAY_8787_SYNCED';
        } catch (_) {}

        const record = { receiptId, pipelineId, ...t, issuedAt, prevHash, hash, syncMode };
        items.unshift(record);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, 50)));
        renderReceipt(record);
        renderLedger();
      }

      document.getElementById('runPulseBtn').addEventListener('click', () => {
        const t = computeTelemetry();
        if (reserveM3 > FLOOR_M3) reserveM3 = Math.max(FLOOR_M3, Math.round(reserveM3 - t.effectiveDrawM3));
        stageIdx = 1;
        updateUI();
      });

      document.getElementById('refillBtn').addEventListener('click', () => {
        reserveM3 = Math.min(1200, reserveM3 + 120);
        updateUI();
      });

      document.getElementById('nextStageBtn').addEventListener('click', () => {
        stageIdx = (stageIdx + 1) % STAGES.length;
        updateUI();
      });

      document.getElementById('issueReceiptBtn').addEventListener('click', () => {
        stageIdx = 2;
        updateUI();
        issueBatchReceipt();
      });

      document.getElementById('exportJsonBtn').addEventListener('click', () => {
        const payload = {
          version: 'v6.0.0-demo1',
          entityId: 'K2026244798',
          tiaCaseRef: '1-44436',
          guardrails: {
            operating_demo: true,
            live_release: false,
            manual_review_required: true,
            DISABLED_NON_SETTLEMENT: true,
            SETTLEMENT_REMOVED: true,
            accountingUnit: 'QBC_INTERNAL_DEMO'
          },
          currentTelemetry: computeTelemetry(),
          ledger: loadLedger()
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'quebec-world-v6-complete-prototype-export.json';
        a.click();
        URL.revokeObjectURL(url);
      });

      document.getElementById('printBtn').addEventListener('click', () => window.print());

      ['cropStage', 'hwTier', 'sciRange', 'tdsRange', 'pulseRange', 'cebRange']
        .forEach(k => els[k].addEventListener('input', updateUI));

      (async function probeGateway() {
        try {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 1100);
          const res = await fetch('http://127.0.0.1:8787/api/v1/world/health', { signal: controller.signal });
          clearTimeout(timer);
          if (res.ok) {
            els.gwDot.classList.add('online');
            els.gwStatus.textContent = 'Gateway Online (127.0.0.1:8787 ACID Ready)';
          }
        } catch (_) {}
      })();

      updateUI();
      renderLedger();
    })();
  </script>
</body>
</html>
export const DEMO_GUARDRAILS = Object.freeze({
  version: 'v6.0.0-demo1',
  entityId: 'K2026244798',
  tiaCaseRef: '1-44436',
  standardBankRef: 'C-0030987139',
  operating_demo: true,
  live_release: false,
  manual_review_required: true,
  DISABLED_NON_SETTLEMENT: true,
  SETTLEMENT_REMOVED: true,
  readOnlyVault: true,
  readOnlyBaseScene: true,
  reserveFloorM3: 450,
  salinityRefPpm: 1400,
  accountingUnit: 'QBC_INTERNAL_DEMO',
  commercialMode: 'zar_commercial_separated'
});

export function enforceDemoState(candidate = {}) {
  return {
    ...candidate,
    operating_demo: true,
    live_release: false,
    manual_review_required: true,
    DISABLED_NON_SETTLEMENT: true,
    SETTLEMENT_REMOVED: true,
    readOnlyVault: true,
    readOnlyBaseScene: true
  };
}
export const FNV1A_GENESIS_HEX = '811c9dc5';

export function fnv1a32Hex(input) {
  let hash = 0x811c9dc5;
  const text = String(input);
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}

export function createAuditChain(initialHash = FNV1A_GENESIS_HEX) {
  let headHash = initialHash;
  const records = [];

  return {
    getHead: () => headHash,
    getRecords: () => [...records],
    append(eventType, data = {}) {
      const timestamp = new Date().toISOString();
      const prevHash = headHash;
      const nextHash = fnv1a32Hex(`${prevHash}|${eventType}|${JSON.stringify(data)}|${timestamp}`);
      const item = { eventType, data, timestamp, prevHash, hash: nextHash };
      headHash = nextHash;
      records.push(item);
      return item;
    }
  };
}export const FNV1A_GENESIS_HEX = '811c9dc5';

export function fnv1a32Hex(input) {
  let hash = 0x811c9dc5;
  const text = String(input);
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}

export function createAuditChain(initialHash = FNV1A_GENESIS_HEX) {
  let headHash = initialHash;
  const records = [];

  return {
    getHead: () => headHash,
    getRecords: () => [...records],
    append(eventType, data = {}) {
      const timestamp = new Date().toISOString();
      const prevHash = headHash;
      const nextHash = fnv1a32Hex(`${prevHash}|${eventType}|${JSON.stringify(data)}|${timestamp}`);
      const item = { eventType, data, timestamp, prevHash, hash: nextHash };
      headHash = nextHash;
      records.push(item);
      return item;
    }
  };
}export const FNV1A_GENESIS_HEX = '811c9dc5';

export function fnv1a32Hex(input) {
  let hash = 0x811c9dc5;
  const text = String(input);
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}

export function createAuditChain(initialHash = FNV1A_GENESIS_HEX) {
  let headHash = initialHash;
  const records = [];

  return {
    getHead: () => headHash,
    getRecords: () => [...records],
    append(eventType, data = {}) {
      const timestamp = new Date().toISOString();
      const prevHash = headHash;
      const nextHash = fnv1a32Hex(`${prevHash}|${eventType}|${JSON.stringify(data)}|${timestamp}`);
      const item = { eventType, data, timestamp, prevHash, hash: nextHash };
      headHash = nextHash;
      records.push(item);
      return item;
    }
  };
}
import http from 'node:http';
import { randomUUID } from 'node:crypto';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { createAuditChain } from '../src/audit-chain.mjs';
import { DEMO_GUARDRAILS } from '../src/demo-guardrails.mjs';

const HOST = process.env.HOST || '127.0.0.1';
const PORT = Number(process.env.PORT || 8787);
const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), 'data');
const STATE_FILE = path.join(DATA_DIR, 'world-state.json');

const now = () => new Date().toISOString();
const chain = createAuditChain();
chain.append('GATEWAY_INIT', { host: HOST, port: PORT, guardrails: DEMO_GUARDRAILS });

const seedServices = [
  { id: 'JOZI_3D', name: 'JOZI 3D City Client', kind: 'city-client', status: 'awaiting-heartbeat', description: 'Playable city and scene interaction client' },
  { id: 'CENTRAL_TOWER', name: 'Central Control Tower', kind: 'control-centre', status: 'registered', description: 'City network monitoring and command interface' },
  { id: 'INVENTORY', name: 'City Inventory Service', kind: 'gameplay-service', status: 'online', description: 'Player, building and business inventory with audited transfers' },
  { id: 'BUSINESS', name: 'Business Network', kind: 'gameplay-service', status: 'planned', description: 'Business operations and service records' },
  { id: 'TRANSPORT', name: 'Transport Network', kind: 'city-service', status: 'planned', description: 'Road, airport and public transport state' },
  { id: 'EMERGENCY', name: 'Emergency Services', kind: 'city-service', status: 'planned', description: 'Emergency response and incident coordination' },
  { id: 'SUPERCOMPUTER', name: 'QUEBEC Supercomputer Gateway', kind: 'core', status: 'online', description: 'Local API gateway and event relay' }
];

let state = {
  services: seedServices,
  events: [],
  commands: [],
  inventory: [],
  inventoryTransactions: [],
  lastSync: null,
  startedAt: now()
};

try {
  await mkdir(DATA_DIR, { recursive: true });
  state = { ...state, ...JSON.parse(await readFile(STATE_FILE, 'utf8')) };
} catch {}

state.inventory ||= [];
state.inventoryTransactions ||= [];

const sseClients = new Set();

function validOwner(type, id) {
  return ['player', 'building', 'business'].includes(type) && typeof id === 'string' && id.trim().length > 0 && id.length <= 80;
}

function cleanItemId(v) {
  return typeof v === 'string' && /^[a-zA-Z0-9_-]{1,48}$/.test(v) ? v : null;
}

function inventoryFor(type, id) {
  return state.inventory.find((x) => x.ownerType === type && x.ownerId === id) || null;
}

function inventorySummary() {
  return {
    owners: state.inventory.length,
    stacks: state.inventory.reduce((n, x) => n + x.items.length, 0),
    units: state.inventory.reduce((n, x) => n + x.items.reduce((a, i) => a + i.quantity, 0), 0),
    transactions: state.inventoryTransactions.length
  };
}

async function persist() {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(STATE_FILE, JSON.stringify(state, null, 2));
}

function json(res, status, obj) {
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'access-control-allow-origin': '*',
    'access-control-allow-methods': 'GET,POST,OPTIONS',
    'access-control-allow-headers': 'Content-Type,Idempotency-Key'
  });
  res.end(JSON.stringify(obj));
}

function broadcast(data) {
  const msg = `data: ${JSON.stringify(data)}\n\n`;
  for (const c of sseClients) {
    try {
      c.write(msg);
    } catch {
      sseClients.delete(c);
    }
  }
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (c) => {
      raw += c;
      if (raw.length > 1_000_000) reject(new Error('Payload too large'));
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function addEvent(type, payload = {}) {
  const audit = chain.append(type, payload);
  const e = { eventId: randomUUID(), type, payload, auditHash: audit.hash, receivedAt: now() };
  state.events.push(e);
  state.events = state.events.slice(-500);
  broadcast(e);
  return e;
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'access-control-allow-origin': '*',
      'access-control-allow-methods': 'GET,POST,OPTIONS',
      'access-control-allow-headers': 'Content-Type,Idempotency-Key'
    });
    return res.end();
  }

  const u = new URL(req.url, `http://${HOST}:${PORT}`);

  try {
    if (req.method === 'GET' && u.pathname === '/api/v1/world/health') {
      return json(res, 200, {
        ok: true,
        service: 'QUEBEC_SUPERCOMPUTER_GATEWAY',
        version: '036.1',
        status: 'online',
        guardrails: DEMO_GUARDRAILS,
        auditHead: chain.getHead(),
        lastSync: state.lastSync,
        serviceCount: state.services.length,
        eventCount: state.events.length,
        serverTime: now()
      });
    }

    if (req.method === 'GET' && u.pathname === '/api/v1/telemetry/stream') {
      res.writeHead(200, {
        'content-type': 'text/event-stream; charset=utf-8',
        'cache-control': 'no-cache',
        'connection': 'keep-alive',
        'access-control-allow-origin': '*'
      });
      res.write(`event: init\ndata: ${JSON.stringify({ auditHead: chain.getHead(), guardrails: DEMO_GUARDRAILS })}\n\n`);
      sseClients.add(res);
      req.on('close', () => sseClients.delete(res));
      return;
    }

    if (req.method === 'GET' && u.pathname === '/api/v1/tower/overview') {
      return json(res, 200, {
        ok: true,
        tower: 'CENTRAL_CONTROL_TOWER',
        mode: 'monitoring',
        guardrails: DEMO_GUARDRAILS,
        auditHead: chain.getHead(),
        services: state.services,
        inventory: inventorySummary(),
        openCommands: state.commands.filter((x) => x.status === 'pending').length,
        lastSync: state.lastSync,
        generatedAt: now()
      });
    }

    if (req.method === 'GET' && u.pathname === '/api/v1/tower/services') {
      return json(res, 200, { ok: true, services: state.services });
    }

    if (req.method === 'GET' && u.pathname === '/api/v1/inventory/overview') {
      return json(res, 200, {
        ok: true,
        summary: inventorySummary(),
        owners: state.inventory.map((x) => ({
          ownerType: x.ownerType,
          ownerId: x.ownerId,
          stackCount: x.items.length,
          unitCount: x.items.reduce((a, i) => a + i.quantity, 0),
          updatedAt: x.updatedAt
        })),
        recentTransactions: state.inventoryTransactions.slice(-20).reverse()
      });
    }

    if (req.method === 'GET' && u.pathname === '/api/v1/inventory') {
      const type = u.searchParams.get('ownerType');
      const id = u.searchParams.get('ownerId');
      if (!validOwner(type, id)) return json(res, 400, { ok: false, error: 'Valid ownerType (player, building, business) and ownerId are required' });
      const inv = inventoryFor(type, id);
      return json(res, 200, { ok: true, owner: { ownerType: type, ownerId: id }, items: inv?.items || [], updatedAt: inv?.updatedAt || null });
    }

    if (req.method === 'POST' && u.pathname === '/api/v1/inventory/items') {
      const b = await readBody(req);
      const type = b.ownerType;
      const id = String(b.ownerId || '').trim();
      const itemId = cleanItemId(b.itemId);
      const name = String(b.name || '').trim();
      const qty = Number(b.quantity);
      if (!validOwner(type, id) || !itemId || !name || name.length > 80 || !Number.isSafeInteger(qty) || qty < 1 || qty > 1000000) {
        return json(res, 400, { ok: false, error: 'Invalid owner, item ID, name or quantity' });
      }
      let inv = inventoryFor(type, id);
      if (!inv) {
        inv = { ownerType: type, ownerId: id, items: [], createdAt: now() };
        state.inventory.push(inv);
      }
      const item = inv.items.find((x) => x.itemId === itemId);
      if (item) {
        if (item.name !== name) return json(res, 409, { ok: false, error: 'Item ID already exists with a different name' });
        item.quantity += qty;
        item.updatedAt = now();
      } else {
        inv.items.push({ itemId, name, quantity: qty, updatedAt: now() });
      }
      inv.updatedAt = now();
      const tx = { transactionId: randomUUID(), action: 'ITEM_ADDED', itemId, name, quantity: qty, to: { ownerType: type, ownerId: id }, at: now() };
      state.inventoryTransactions.push(tx);
      state.inventoryTransactions = state.inventoryTransactions.slice(-500);
      await persist();
      addEvent('INVENTORY_ITEM_ADDED', tx);
      return json(res, 201, { ok: true, inventory: inv, transaction: tx });
    }

    if (req.method === 'POST' && u.pathname === '/api/v1/inventory/transfer') {
      const b = await readBody(req);
      const from = b.from || {};
      const to = b.to || {};
      const itemId = cleanItemId(b.itemId);
      const qty = Number(b.quantity);
      if (!validOwner(from.ownerType, from.ownerId) || !validOwner(to.ownerType, to.ownerId) || (from.ownerType === to.ownerType && from.ownerId === to.ownerId) || !itemId || !Number.isSafeInteger(qty) || qty < 1 || qty > 1000000) {
        return json(res, 400, { ok: false, error: 'Invalid transfer details' });
      }
      const src = inventoryFor(from.ownerType, from.ownerId);
      const item = src?.items.find((x) => x.itemId === itemId);
      if (!item || item.quantity < qty) return json(res, 400, { ok: false, error: 'Insufficient quantity in source inventory' });

      let dest = inventoryFor(to.ownerType, to.ownerId);
      if (!dest) {
        dest = { ownerType: to.ownerType, ownerId: to.ownerId, items: [], createdAt: now() };
        state.inventory.push(dest);
      }
      const target = dest.items.find((x) => x.itemId === itemId);
      if (target && target.name !== item.name) return json(res, 409, { ok: false, error: 'Destination item record conflicts' });

      item.quantity -= qty;
      if (item.quantity === 0) src.items = src.items.filter((x) => x.itemId !== itemId);
      if (target) {
        target.quantity += qty;
        target.updatedAt = now();
      } else {
        dest.items.push({ itemId, name: item.name, quantity: qty, updatedAt: now() });
      }
      src.updatedAt = dest.updatedAt = now();

      const tx = { transactionId: randomUUID(), action: 'TRANSFER', itemId, name: item.name, quantity: qty, from, to, at: now() };
      state.inventoryTransactions.push(tx);
      state.inventoryTransactions = state.inventoryTransactions.slice(-500);
      await persist();
      addEvent('INVENTORY_TRANSFER', tx);
      return json(res, 200, { ok: true, transaction: tx, source: src, destination: dest });
    }

    if (req.method === 'GET' && u.pathname === '/api/v1/inventory/transactions') {
      return json(res, 200, { ok: true, transactions: state.inventoryTransactions.slice(-100).reverse() });
    }

    if (req.method === 'POST' && u.pathname === '/api/v1/tower/heartbeat') {
      const b = await readBody(req);
      const svc = state.services.find((x) => x.id === b.serviceId);
      if (!svc) return json(res, 404, { ok: false, error: 'Unknown service' });
      svc.status = 'online';
      svc.lastHeartbeat = now();
      svc.details = String(b.details || '').slice(0, 240);
      await persist();
      const e = addEvent('SERVICE_HEARTBEAT', { serviceId: svc.id, status: svc.status });
      return json(res, 200, { ok: true, service: svc, eventId: e.eventId, auditHash: e.auditHash });
    }

    if (req.method === 'POST' && u.pathname === '/api/v1/tower/commands') {
      const b = await readBody(req);
      const allowed = ['REQUEST_CITY_SYNC', 'RUN_HEALTH_CHECK'];
      if (!allowed.includes(b.action)) return json(res, 400, { ok: false, error: 'Unsupported or destructive command' });
      const c = { commandId: randomUUID(), action: b.action, target: String(b.target || 'JOZI_3D'), status: 'pending', createdAt: now(), requestedBy: 'FOUNDER_CONTROL_INTERFACE' };
      state.commands.push(c);
      state.commands = state.commands.slice(-200);
      if (b.action === 'REQUEST_CITY_SYNC') state.lastSync = now();
      await persist();
      const ev = addEvent('TOWER_COMMAND_QUEUED', c);
      return json(res, 202, { ok: true, command: c, auditHash: ev.auditHash });
    }

    if (req.method === 'GET' && u.pathname === '/api/v1/tower/commands') {
      return json(res, 200, { ok: true, commands: state.commands.slice(-50) });
    }

    if (req.method === 'POST' && u.pathname === '/api/v1/recipes/export-mfgr') {
      const b = await readBody(req);
      const ev = addEvent('EXPORT_MFGR_RECEIPT', {
        receiptId: String(b.receiptId || 'QW-V6-MFGR-UNSET').slice(0, 80),
        track: String(b.track || 'QW-V6-RD11-RD14').slice(0, 64),
        tiaCaseRef: DEMO_GUARDRAILS.tiaCaseRef,
        operating_demo: true
      });
      await persist();
      return json(res, 200, { accepted: true, eventId: ev.eventId, auditHash: ev.auditHash, auditHead: chain.getHead() });
    }

    return json(res, 404, { error: 'NOT_FOUND' });
  } catch (err) {
    return json(res, 400, { ok: false, error: err?.message || 'BAD_REQUEST' });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Quebec V6 Gateway running at http://${HOST}:${PORT} (auditHead=${chain.getHead()})`);
});
import { DEMO_GUARDRAILS, enforceDemoState } from './demo-guardrails.mjs';
import { createAuditChain, FNV1A_GENESIS_HEX } from './audit-chain.mjs';

const DEFAULT_BASE_URL = 'http://127.0.0.1:8787';

export function createGatewayClient({
  baseUrl = DEFAULT_BASE_URL,
  storageKey = 'qw_v6_audit_chain_v1',
  initialHash = FNV1A_GENESIS_HEX
} = {}) {
  const chain = createAuditChain(initialHash);
  const listeners = new Set();
  let eventSource = null;
  let online = false;

  function loadStoredRecords() {
    try {
      return JSON.parse(localStorage.getItem(storageKey) || '[]');
    } catch {
      return [];
    }
  }

  function saveStoredRecords(records) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(records.slice(-200)));
    } catch {}
  }

  function notify(eventName, payload) {
    for (const fn of listeners) {
      try {
        fn({ eventName, payload, online, auditHead: chain.getHead(), guardrails: DEMO_GUARDRAILS });
      } catch {}
    }
  }

  async function request(path, { method = 'GET', body = null, idempotencyKey = null, timeoutMs = 1500 } = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const headers = { 'Content-Type': 'application/json' };
    if (idempotencyKey) headers['Idempotency-Key'] = idempotencyKey;

    try {
      const res = await fetch(`${baseUrl}${path}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
        signal: controller.signal
      });
      clearTimeout(timer);
      if (!res.ok) throw new Error(`HTTP_${res.status}`);
      online = true;
      return await res.json();
    } catch (err) {
      clearTimeout(timer);
      online = false;
      throw err;
    }
  }

  return {
    getGuardrails: () => enforceDemoState(DEMO_GUARDRAILS),
    isOnline: () => online,
    getAuditHead: () => chain.getHead(),
    getRecords: () => [...chain.getRecords(), ...loadStoredRecords()],
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },

    async checkHealth() {
      try {
        const data = await request('/api/v1/world/health');
        notify('health_online', data);
        return { online: true, data };
      } catch (err) {
        const fallback = {
          online: false,
          service: 'OFFLINE_LOCAL_FALLBACK',
          guardrails: enforceDemoState(DEMO_GUARDRAILS),
          auditHead: chain.getHead(),
          error: err?.message || 'UNREACHABLE'
        };
        notify('health_offline', fallback);
        return fallback;
      }
    },

    connectStream() {
      if (typeof EventSource === 'undefined' || eventSource) return;
      try {
        eventSource = new EventSource(`${baseUrl}/api/v1/telemetry/stream`);
        eventSource.onopen = () => {
          online = true;
          notify('sse_open', { baseUrl });
        };
        eventSource.onmessage = (ev) => {
          try {
            const parsed = JSON.parse(ev.data);
            notify('sse_event', parsed);
          } catch {}
        };
        eventSource.onerror = () => {
          online = false;
          notify('sse_error', { baseUrl });
        };
      } catch {}
    },

    async fetchTowerOverview() {
      try {
        const data = await request('/api/v1/tower/overview');
        return { online: true, data };
      } catch {
        return {
          online: false,
          data: {
            tower: 'CENTRAL_CONTROL_TOWER_OFFLINE',
            mode: 'offline-safe-demo',
            guardrails: enforceDemoState(DEMO_GUARDRAILS),
            auditHead: chain.getHead()
          }
        };
      }
    },

    async sendHeartbeat(serviceId = 'JOZI_3D', details = 'Founder mobile check') {
      const record = chain.append('CLIENT_HEARTBEAT', { serviceId, details });
      const stored = loadStoredRecords();
      stored.unshift(record);
      saveStoredRecords(stored);

      try {
        const res = await request('/api/v1/tower/heartbeat', {
          method: 'POST',
          body: { serviceId, details },
          idempotencyKey: `HB-${record.hash}`
        });
        notify('heartbeat_synced', { record, res });
        return { online: true, record, res };
      } catch {
        notify('heartbeat_local', { record });
        return { online: false, record };
      }
    },

    async queueCommand(action = 'RUN_HEALTH_CHECK', target = 'JOZI_3D') {
      const record = chain.append('QUEUE_TOWER_COMMAND', { action, target });
      const stored = loadStoredRecords();
      stored.unshift(record);
      saveStoredRecords(stored);

      try {
        const res = await request('/api/v1/tower/commands', {
          method: 'POST',
          body: { action, target },
          idempotencyKey: `CMD-${record.hash}`
        });
        notify('command_synced', { record, res });
        return { online: true, record, res };
      } catch {
        notify('command_local', { record });
        return { online: false, record };
      }
    },

    async exportMfgrReceipt({ receiptId, track = 'QW-V6-RD11-RD14', metrics = {} }) {
      const safeReceiptId = String(receiptId || 'QW-V6-MFGR-UNSET');
      const record = chain.append('EXPORT_MFGR_RECEIPT', {
        receiptId: safeReceiptId,
        track,
        tiaCaseRef: DEMO_GUARDRAILS.tiaCaseRef,
        metrics,
        guardrails: enforceDemoState(DEMO_GUARDRAILS)
      });
      const stored = loadStoredRecords();
      stored.unshift(record);
      saveStoredRecords(stored);

      try {
        const res = await request('/api/v1/recipes/export-mfgr', {
          method: 'POST',
          body: { receiptId: safeReceiptId, track, metrics },
          idempotencyKey: `MFGR-${safeReceiptId}-${record.hash}`
        });
        notify('mfgr_synced', { record, res });
        return { online: true, record, res };
      } catch {
        notify('mfgr_local', { record });
        return { online: false, record };
      }
    }
  };
}
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <title>QUEBEC WORLD V6 | Founder Telemetry &amp; MFGR Console (v6.0.0-demo1)</title>
  <style>
    :root {
      --bg: #07111d;
      --panel: #0d1d2c;
      --line: #23425a;
      --gold: #e9bd69;
      --cyan: #5bd5e8;
      --green: #62c69a;
      --amber: #f5b956;
      --text: #edf5fa;
      --muted: #9db1c1;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: radial-gradient(ellipse at 80% -10%, #17334b 0%, transparent 48%), var(--bg);
      color: var(--text);
      font: 14px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      padding: 18px;
    }
    .wrap { max-width: 960px; margin: auto; }
    .panel {
      background: linear-gradient(160deg, #102338, #0b1927);
      border: 1px solid var(--line);
      border-radius: 14px;
      padding: 18px;
      margin-bottom: 14px;
    }
    .top { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; }
    h1 { margin: 0; font-size: 18px; color: var(--gold); }
    .pill {
      font-family: ui-monospace, monospace;
      font-size: 11px;
      padding: 4px 10px;
      border-radius: 999px;
      border: 1px solid var(--line);
      background: #081421;
      color: var(--amber);
    }
    .pill.ok { color: var(--green); border-color: rgba(98, 198, 154, 0.4); }
    .row { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 10px; margin: 14px 0; }
    .box { background: #081421; border: 1px solid var(--line); border-radius: 10px; padding: 10px; }
    .box small { color: var(--muted); font-size: 10px; text-transform: uppercase; letter-spacing: 0.08em; display: block; }
    .box strong { color: var(--cyan); font-family: ui-monospace, monospace; font-size: 14px; margin-top: 3px; display: block; }
    .actions { display: flex; gap: 8px; flex-wrap: wrap; margin: 10px 0; }
    button {
      padding: 9px 14px;
      border-radius: 10px;
      border: 1px solid var(--line);
      background: #11263a;
      color: var(--text);
      font-weight: 700;
      font-size: 12px;
      cursor: pointer;
    }
    button.primary { background: var(--gold); border-color: var(--gold); color: #07111d; }
    button.cyan { background: rgba(91, 213, 232, 0.16); border-color: var(--cyan); color: #d6f7fd; }
    pre {
      background: #050c14;
      border: 1px solid var(--line);
      border-radius: 10px;
      padding: 12px;
      font-size: 12px;
      color: var(--green);
      overflow-x: auto;
      margin: 10px 0 0;
    }
  </style>
</head>
<body>
  <main class="wrap">
    <section class="panel">
      <div class="top">
        <h1>Quebec World V6 • Founder Telemetry &amp; MFGR Console</h1>
        <span class="pill" id="connBadge">GATEWAY: PROBE / OFFLINE-SAFE</span>
      </div>
      <div class="row">
        <div class="box"><small>Entity &amp; Case</small><strong>K2026244798 · TIA 1-44436</strong></div>
        <div class="box"><small>Farm Reference</small><strong>1,400 ppm TDS · 450 m³ Floor</strong></div>
        <div class="box"><small>Audit Head (FNV-1a)</small><strong id="auditHeadVal">811c9dc5</strong></div>
        <div class="box"><small>Mode</small><strong>operating_demo: true</strong></div>
      </div>

      <div class="actions">
        <button class="primary" id="mfgrBtn" type="button">Issue &amp; Sync QW-V6-MFGR Receipt</button>
        <button class="cyan" id="hbBtn" type="button">Send Heartbeat (JOZI_3D)</button>
        <button id="cmdBtn" type="button">Queue Health Check</button>
        <button id="healthBtn" type="button">Re-Check Gateway :8787</button>
      </div>

      <pre id="consoleOut">Initializing client (genesis 811c9dc5)...</pre>
    </section>
  </main>

  <script type="module">
    import { createGatewayClient } from './src/gateway-client.mjs';

    const client = createGatewayClient();
    const connBadge = document.getElementById('connBadge');
    const auditHeadVal = document.getElementById('auditHeadVal');
    const consoleOut = document.getElementById('consoleOut');
    let seq = 1;

    function syncHeader(online) {
      connBadge.textContent = online ? 'GATEWAY: ONLINE (127.0.0.1:8787)' : 'GATEWAY: OFFLINE-SAFE LOCAL';
      connBadge.className = online ? 'pill ok' : 'pill';
      auditHeadVal.textContent = client.getAuditHead();
    }

    function writeLog(label, data) {
      syncHeader(client.isOnline());
      consoleOut.textContent = JSON.stringify({ event: label, auditHead: client.getAuditHead(), data }, null, 2);
    }

    client.subscribe(({ eventName, payload, online }) => {
      syncHeader(online);
      if (eventName === 'sse_event') {
        writeLog('SSE_TELEMETRY', payload);
      }
    });

    document.getElementById('healthBtn').addEventListener('click', async () => {
      const res = await client.checkHealth();
      writeLog('HEALTH_CHECK', res);
    });

    document.getElementById('hbBtn').addEventListener('click', async () => {
      const res = await client.sendHeartbeat('JOZI_3D', 'Founder mobile telemetry heartbeat');
      writeLog('HEARTBEAT', res);
    });

    document.getElementById('cmdBtn').addEventListener('click', async () => {
      const res = await client.queueCommand('RUN_HEALTH_CHECK', 'JOZI_3D');
      writeLog('TOWER_COMMAND', res);
    });

    document.getElementById('mfgrBtn').addEventListener('click', async () => {
      const receiptId = `QW-V6-MFGR-${String(seq++).padStart(4, '0')}`;
      const res = await client.exportMfgrReceipt({
        receiptId,
        track: 'QW-V6-RD11-RD14',
        metrics: { salinityPpm: 1400, reserveFloorM3: 450, sci: 0.4 }
      });
      writeLog('MFGR_RECEIPT', res);
    });

    client.connectStream();
    const initial = await client.checkHealth();
    writeLog('BOOT_HEALTH', initial);
  </script>
</body>
</html>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <meta name="theme-color" content="#07111d" />
  <title>QUEBEC WORLD V6 | Portal &amp; Gateway Status (v6.0.0-demo1)</title>
  <style>
    :root {
      --bg: #07111d;
      --panel: #0d1d2c;
      --line: #23425a;
      --gold: #e9bd69;
      --cyan: #5bd5e8;
      --green: #62c69a;
      --amber: #f5b956;
      --text: #edf5fa;
      --muted: #9db1c1;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: radial-gradient(ellipse at 80% -10%, #17334b 0%, transparent 48%), var(--bg);
      color: var(--text);
      font: 14px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    .wrap { max-width: 980px; margin: auto; padding: 28px 18px 64px; }
    .card {
      background: linear-gradient(160deg, #102338, #0b1927);
      border: 1px solid var(--line);
      border-radius: 14px;
      padding: 20px;
      margin-bottom: 16px;
    }
    .pills { display: flex; flex-wrap: wrap; gap: 8px; }
    .pill {
      font-family: ui-monospace, monospace;
      font-size: 11px;
      padding: 4px 10px;
      border-radius: 999px;
      border: 1px solid var(--line);
      background: #081421;
      color: var(--muted);
    }
    .pill.ok {
      border-color: rgba(98, 198, 154, 0.4);
      color: var(--green);
      background: rgba(98, 198, 154, 0.08);
    }
    .pill.warn {
      border-color: rgba(245, 185, 86, 0.4);
      color: var(--amber);
    }
    h1 { margin: 14px 0 6px; font-size: 21px; color: var(--gold); }
    p { margin: 0 0 12px; color: var(--muted); }
    .meta-bar {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
      gap: 10px;
      margin: 14px 0;
    }
    .meta-box {
      background: #081421;
      border: 1px solid var(--line);
      border-radius: 10px;
      padding: 10px 12px;
    }
    .meta-box small { display: block; font-size: 10px; text-transform: uppercase; letter-spacing: 0.08em; color: var(--muted); }
    .meta-box strong { display: block; margin-top: 2px; font-family: ui-monospace, monospace; font-size: 13px; color: var(--cyan); }
    .links { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 12px; margin-top: 14px; }
    .tile {
      display: block;
      text-decoration: none;
      color: var(--text);
      background: #081421;
      border: 1px solid var(--line);
      border-radius: 12px;
      padding: 14px;
    }
    .tile:hover { border-color: var(--cyan); }
    .tile strong { display: block; color: var(--cyan); 
                margin-bottom: 4px; }
    .tile span { font-size: 12px; color: var(--muted); }
    .actions { display
    
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <title>QUEBEC WORLD V6 | 3D Scene (v6.0.0-demo1)</title>
  <style>
    html, body { margin: 0; height: 100%; overflow: hidden; background: #07111d; color: #edf5fa; font: 13px/1.4 -apple-system, sans-serif; }
    .hud {
      position: fixed; top: 12px; left: 12px; z-index: 10;
      background: rgba(11, 25, 39, 0.9); border: 1px solid #23425a;
      border-radius: 12px; padding: 10px 14px; max-width: 360px;
    }
    .hud b { color: #e9bd69; display: block; margin-bottom: 4px; }
    .hud small { color: #9db1c1; display: block; font-family: ui-monospace, monospace; font-size: 11px; }
    .hud-actions { margin-top: 8px; display: flex; gap: 6px; flex-wrap: wrap; }
    .hud-actions button, .hud-actions a {
      text-decoration: none;
      font-size: 11px;
      font-weight: 700;
      padding: 5px 9px;
      border-radius: 8px;
      border: 1px solid #23425a;
      background: #11263a;
      color: #edf5fa;
      cursor: pointer;
    }
    .hud-actions button.gold { background: #e9bd69; border-color: #e9bd69; color: #07111d; }
    .joy {
      position: fixed; bottom: 20px; left: 20px; width: 108px; height: 108px;
      border-radius: 50%; border: 1px solid rgba(91, 213, 232, 0.45);
      background: rgba(11, 25, 39, 0.65); touch-action: none; z-index: 10;
    }
    .knob {
      position: absolute; top: 34px; left: 34px; width: 40px; height: 40px;
      border-radius: 50%; background: rgba(233, 189, 105, 0.85);
    }
  </style>
</head>
<body>
  <div class="hud">
    <b>QUEBEC WORLD V6 • 3D SCENE</b>
    <small id="guardLine">operating_demo: true · readOnlyBaseScene: true</small>
    <small id="gwLine">Gateway: probing :8787 · Audit: 811c9dc5</small>
    <small id="posLabel">Pos: (0.0, 0.0) · Reserve Floor: 450 m³</small>
    <div class="hud-actions">
      <button class="gold" id="hb3dBtn" type="button">Sync JOZI_3D Heartbeat</button>
      <a href="./index.html">Portal</a>
      <a href="./founder-mobile.html">Telemetry</a>
    </div>
  </div>
  <div class="joy" id="joy"><div class="knob" id="knob"></div></div>

  <script type="module">
    import * as THREE from 'https://unpkg.com/three@0.170.0/build/three.module.js';
    import { DEMO_GUARDRAILS } from './src/demo-guardrails.mjs';
    import { createGatewayClient } from './src/gateway-client.mjs';

    const client = createGatewayClient();
    const guardLine = document.getElementById('guardLine');
    const gwLine = document.getElementById('gwLine');

    guardLine.textContent = `operating_demo: ${DEMO_GUARDRAILS.operating_demo} · readOnlyBaseScene: ${DEMO_GUARDRAILS.readOnlyBaseScene}`;

    function updateGwText(online) {
      gwLine.textContent = `Gateway: ${online ? 'ONLINE :8787' : 'OFFLINE-SAFE'} · Audit: ${client.getAuditHead()}`;
    }

    client.subscribe(({ online }) => updateGwText(online));
    client.connectStream();
    client.checkHealth().then((r) => updateGwText(Boolean(r.online)));

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x07111d);

    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 250);
    camera.position.set(0, 9, 16);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.body.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.8));
    const dir = new THREE.DirectionalLight(0xfff0cc, 1.1);
    dir.position.set(10, 18, 12);
    scene.add(dir);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(80, 80),
      new THREE.MeshStandardMaterial({ color: 0x102338, roughness: 0.9 })
    );
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);

    const grid = new THREE.GridHelper(80, 32, 0x23425a, 0x152c40);
    grid.position.y = 0.02;
    scene.add(grid);

    const rig = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 2.2, 2.2),
      new THREE.MeshStandardMaterial({ color: 0xe9bd69 })
    );
    rig.position.y = 1.1;
    scene.add(rig);

    const joy = document.getElementById('joy');
    const knob = document.getElementById('knob');
    const posLabel = document.getElementById('posLabel');
    let joyVec = { x: 0, z: 0 };
    let activeId = null;

    function resetKnob() {
      joyVec = { x: 0, z: 0 };
      knob.style.transform = 'translate(0px, 0px)';
    }

    joy.addEventListener('pointerdown', (e) => {
      activeId = e.pointerId;
      joy.setPointerCapture(activeId);
    });
    joy.addEventListener('pointermove', (e) => {
      if (e.pointerId !== activeId) return;
      const rect = joy.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const maxR = 32;
      let dx = e.clientX - cx;
      let dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
      joyVec = { x: dx / maxR, z: dy / maxR };
    });
    joy.addEventListener('pointerup', resetKnob);
    joy.addEventListener('pointercancel', resetKnob);

    document.getElementById('hb3dBtn').addEventListener('click', async () => {
      const pos = `(${rig.position.x.toFixed(1)}, ${rig.position.z.toFixed(1)})`;
      const res = await client.sendHeartbeat('JOZI_3D', `Scene position ${pos}`);
      updateGwText(Boolean(res.online));
    });

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    function tick() {
      requestAnimationFrame(tick);
      rig.position.x = Math.max(-36, Math.min(36, rig.position.x + joyVec.x * 0.18));
      rig.position.z = Math.max(-36, Math.min(36, rig.position.z + joyVec.z * 0.18));
      camera.position.x = rig.position.x;
      camera.position.z = rig.position.z + 16;
      camera.lookAt(rig.position.x, 1, rig.position.z);
      posLabel.textContent = `Pos: (${rig.position.x.toFixed(1)}, ${rig.position.z.toFixed(1)}) · Reserve Floor: ${DEMO_GUARDRAILS.reserveFloorM3} m³`;
      renderer.render(scene, camera);
    }
    tick();
  </script>
</body>
</html>
import fs from 'node:fs';
import path from 'node:path';
import { createAuditChain, FNV1A_GENESIS_HEX } from '../src/audit-chain.mjs';
import { DEMO_GUARDRAILS } from '../src/demo-guardrails.mjs';

const REQUIRED_FILES = [
  'index.html',
  'world-3d.html',
  'founder-mobile.html',
  'src/demo-guardrails.mjs',
  'src/audit-chain.mjs',
  'src/gateway-client.mjs',
  'gateway/server.mjs',
  'README.md'
];

const FORBIDDEN_PATTERNS = [
  /-----BEGIN (RSA|EC|OPENSSH|PGP) PRIVATE KEY-----/,
  /\b(sk_live_|pk_live_|ghp_|AKIA[0-9A-Z]{16})\b/,
  /settlement_disabled:\s*false/i,
  /live_release:\s*true/i,
  /DISABLED_NON_SETTLEMENT:\s*false/i
];

function walkFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules' || entry.name === 'data') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, out);
    else out.push(full);
  }
  return out;
}

const root = process.cwd();
const missing = REQUIRED_FILES.filter((f) => !fs.existsSync(path.join(root, f)));
if (missing.length) {
  console.error('MISSING_REQUIRED_FILES:', missing);
  process.exit(1);
}

if (
  DEMO_GUARDRAILS.operating_demo !== true ||
  DEMO_GUARDRAILS.live_release !== false ||
  DEMO_GUARDRAILS.DISABLED_NON_SETTLEMENT !== true ||
  DEMO_GUARDRAILS.SETTLEMENT_REMOVED !== true
) {
  console.error('GUARDRAIL_ASSERTION_FAILED:', DEMO_GUARDRAILS);
  process.exit(1);
}

const chain = createAuditChain(FNV1A_GENESIS_HEX);
chain.append('PRE_PACK_CHECK', { caseRef: DEMO_GUARDRAILS.tiaCaseRef, entity: DEMO_GUARDRAILS.entityId });

const violations = [];
for (const file of walkFiles(root)) {
  const rel = path.relative(root, file);
  const content = fs.readFileSync(file, 'utf8');
  for (const pattern of FORBIDDEN_PATTERNS) {
    if (pattern.test(content)) {
      violations.push({ file: rel, pattern: String(pattern) });
    }
  }
}

if (violations.length) {
  console.error('HYGIENE_VIOLATIONS_FOUND:', violations);
  process.exit(1);
}

console.log(
  JSON.stringify(
    {
      status: 'PASS',
      version: DEMO_GUARDRAILS.version,
      tiaCaseRef: DEMO_GUARDRAILS.tiaCaseRef,
      checkedFiles: REQUIRED_FILES.length,
      auditGenesis: FNV1A_GENESIS_HEX,
      auditHead: chain.getHead()
    },
    null,
    2
  )
  # COPILOT DIRECTIVE: QUEBEC WORLD V6 SCENE & IMPORT VERIFICATION (v6.0.0-demo1)

Inspect the repository `Quebec-World-V6` under manual-commit control (`MANUAL_ONLY`) and verify scene/module loading without modifying unrelated code or weakening demo guardrails.

1. **Verify Required Entrypoints & Modules:**
   - Confirm presence and relative import paths for `index.html`, `world-3d.html`, `founder-mobile.html`, `src/demo-guardrails.mjs`, `src/audit-chain.mjs`, `src/gateway-client.mjs`, and `gateway/server.mjs`.
   - Check that ES module imports in HTML/JS files use valid relative paths (`./src/...` from root HTML files, `../src/...` from `gateway/server.mjs`) and pinned Three.js (`three@0.170.0`).

2. **Verify Scene & Telemetry Contracts:**
   - Confirm `DEMO_GUARDRAILS` enforces `operating_demo: true`, `live_release: false`, `manual_review_required: true`, `DISABLED_NON_SETTLEMENT: true`, `SETTLEMENT_REMOVED: true`, `readOnlyVault: true`, and `readOnlyBaseScene: true`.
   - Confirm `audit-chain.mjs` starts from genesis `811c9dc5`, and Jupiter Farm / gateway checks preserve `1,400 ppm TDS` and the `450 m³` reserve floor (`300 + 150`).

3. **Report & Next Action Only:**
   - Output a concise pass/fail table listing every expected scene/file, its import status, and any broken reference—without auto-committing or altering `QBC_INTERNAL_DEMO` vs. `zar_commercial_separated` boundaries.

);
import fs from 'node:fs';
import path from 'node:path';
import { DEMO_GUARDRAILS } from '../src/demo-guardrails.mjs';
import { FNV1A_GENESIS_HEX } from '../src/audit-chain.mjs';

const EXPECTED_SCENES_AND_MODULES = [
  { file: 'index.html', kind: 'portal-scene' },
  { file: 'world-3d.html', kind: 'threejs-3d-scene' },
  { file: 'founder-mobile.html', kind: 'telemetry-console-scene' },
  { file: 'src/demo-guardrails.mjs', kind: 'guardrail-module' },
  { file: 'src/audit-chain.mjs', kind: 'audit-module' },
  { file: 'src/gateway-client.mjs', kind: 'client-module' },
  { file: 'gateway/server.mjs', kind: 'gateway-service' }
];

const root = process.cwd();
const results = [];
let hasFailure = false;

for (const entry of EXPECTED_SCENES_AND_MODULES) {
  const fullPath = path.join(root, entry.file);
  if (!fs.existsSync(fullPath)) {
    hasFailure = true;
    results.push({ file: entry.file, kind: entry.kind, status: 'MISSING', details: 'File not found on disk' });
    continue;
  }

  const source = fs.readFileSync(fullPath, 'utf8');
  const issues = [];

  // Check relative import targets
  const importRegex = /(?:import|from)\s+['"](\.[^'"]+)['"]/g;
  let match;
  while ((match = importRegex.exec(source)) !== null) {
    const spec = match[1];
    const resolved = path.resolve(path.dirname(fullPath), spec);
    if (!fs.existsSync(resolved)) {
      issues.push(`Broken import target: ${spec}`);
    }
  }

  // Check Three.js pin in 3D scene if present
  if (entry.file === 'world-3d.html' && source.includes('three') && !source.includes('three@0.170.0')) {
    issues.push('Three.js import is not pinned to three@0.170.0');
  }

  if (issues.length > 0) {
    hasFailure = true;
    results.push({ file: entry.file, kind: entry.kind, status: 'FAIL', details: issues.join('; ') });
  } else {
    results.push({ file: entry.file, kind: entry.kind, status: 'PASS', details: 'Present & imports valid' });
  }
}

const guardrailsOk =
  DEMO_GUARDRAILS.operating_demo === true &&
  DEMO_GUARDRAILS.live_release === false &&
  DEMO_GUARDRAILS.DISABLED_NON_SETTLEMENT === true &&
  DEMO_GUARDRAILS.SETTLEMENT_REMOVED === true &&
  DEMO_GUARDRAILS.readOnlyVault === true &&
  DEMO_GUARDRAILS.readOnlyBaseScene === true &&
  FNV1A_GENESIS_HEX === '811c9dc5';

if (!guardrailsOk) hasFailure = true;

console.log(
  JSON.stringify(
    {
      status: hasFailure ? 'FAIL' : 'PASS',
      guardrailsOk,
      genesis: FNV1A_GENESIS_HEX,
      results
    },
    null,
    2
  )
);

if (hasFailure) process.exit(1);
git add scripts/check-scenes.mjs scripts/verify-repo.mjs
git commit -m "chore(v6.0.0-demo1): add scene import and pre-pack verification scripts"
node scripts/check-scenes.mjs
node scripts/verify-repo.mjs

git add docs/TIA_CASE_1-44436_DOSSIER.md
 bn

git commit -m "docs(v6.0.0-demo1): add TIA Case Ref 1-44436 readiness and governance dossier"

git add scripts/smoke-test.mjs
git commit -m "test(v6.0.0-demo1): add local FNV-1a and demo guardrail smoke test"
# Quebec World V6 (`v6.0.0-demo1`)

Full source bundle for **Quebec World V6** under **Entity K2026244798** (Reg. `2026/244798/07`, CSD `MAAA1704550`) and **TIA Case Ref 1-44436**.

## Operating & Governance Scope
- `operating_demo: true`, `live_release: false`, `manual_review_required: true`, `DISABLED_NON_SETTLEMENT: true`, `SETTLEMENT_REMOVED: true`, `readOnlyVault: true`, `readOnlyBaseScene: true`.
- `QBC_INTERNAL_DEMO` remains strictly segregated from commercial `ZAR` and Standard Bank Ref `C-0030987139` records (`zar_commercial_separated`).
- All repository updates follow manual review and commit control (`MANUAL_ONLY`).

## Repository Layout
- `index.html` — Main browser portal with gateway probe, navigation & non-settlement guardrails
- `world-3d.html` — Three.js (`three@0.170.0`) 3D scene with touch joystick & QR gate parameters
- `founder-mobile.html` — Jupiter Farm (`1,400 ppm TDS`, `450 m³` floor) & `QW-V6-MFGR` telemetry console
- `master-qr.html` — Offline ISO/IEC 18004 Master QR generator & printable 6-up device/store sheet
- `signin.html` — Multi-provider sign-in (Guest/QR, Passkey, Facebook/Google/Apple OIDC, Email, TV Pairing) & progress merge UI
- `src/demo-guardrails.mjs` — Frozen operating-demo and read-only state guardrails
- `src/audit-chain.mjs` — Chained 32-bit FNV-1a audit helper (`811c9dc5` genesis)
- `src/player-identity.mjs` — Canonical player ID resolution, guest-to-account merge & PII scrubbing
- `src/gateway-client.mjs` — Browser gateway client with SSE telemetry, player progress sync & `localStorage` offline fallback
- `src/qr-encoder.mjs` — Zero-dependency ISO/IEC 18004 Version 4-L QR matrix & SVG renderer
- `gateway/server.mjs` — Local Node.js HTTP & SSE server (`127.0.0.1:8787`) with player progress persistence
- `scripts/check-scenes.mjs`, `scripts/verify-repo.mjs`, `scripts/smoke-test.mjs`, `scripts/check-all.mjs` — Local verification suite
- `docs/TIA_CASE_1-44436_DOSSIER.md` — TIA Case Ref `1-44436` readiness & governance dossier

## Local Commands
```bash
node gateway/server.mjs
node scripts/check-all.mjs
export const DEMO_GUARDRAILS = Object.freeze({
  version: 'v6.0.0-demo1',
  entityId: 'K2026244798',
  registrationNo: '2026/244798/07',
  csdNo: 'MAAA1704550',
  tiaCaseRef: '1-44436',
  standardBankRef: 'C-0030987139',
  operating_demo: true,
  live_release: false,
  manual_review_required: true,
  DISABLED_NON_SETTLEMENT: true,
  SETTLEMENT_REMOVED: true,
  readOnlyVault: true,
  readOnlyBaseScene: true,
  reserveFloorM3: 450,
  salinityRefPpm: 1400,
  accountingUnit: 'QBC_INTERNAL_DEMO',
  commercialMode: 'zar_commercial_separated'
});

export function enforceDemoState(candidate = {}) {
  return {
    ...candidate,
    operating_demo: true,
    live_release: false,
    manual_review_required: true,
    DISABLED_NON_SETTLEMENT: true,
    SETTLEMENT_REMOVED: true,
    readOnlyVault: true,
    readOnlyBaseScene: true
  };
  export const FNV1A_GENESIS_HEX = '811c9dc5';

export function fnv1a32Hex(input) {
  let hash = 0x811c9dc5;
  const text = String(input);
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}

export function createAuditChain(initialHash = FNV1A_GENESIS_HEX) {
  let headHash = initialHash;
  const records = [];

  return {
    getHead: () => headHash,
    getRecords: () => [...records],
    append(eventType, data = {}) {
      const timestamp = new Date().toISOString();
      const prevHash = headHash;
      const nextHash = fnv1a32Hex(`${prevHash}|${eventType}|${JSON.stringify(data)}|${timestamp}`);
      const item = { eventType, data, timestamp, prevHash, hash: nextHash };
      headHash = nextHash;
      records.push(item);
      return item;
    }
  };
  // Canonical Player Identity, Multi-Provider Keying & PII-Safe Envelope Builder
// Supports Guest/QR sessions, Passkeys (WebAuthn), OIDC (Facebook/Google/Apple),
// Email (normalized digest), and Device Pairing codes while keeping FNV-1a audit chains PII-free.

import { fnv1a32Hex } from './audit-chain.mjs';
import { DEMO_GUARDRAILS, enforceDemoState } from './demo-guardrails.mjs';

export function normalizeEmailKey(email = '') {
  return String(email).trim().toLowerCase();
}

export function digestIdentifier(rawValue = '') {
  const normalized = String(rawValue).trim().toLowerCase();
  if (!normalized) return '';
  const h1 = fnv1a32Hex(`qw_v6_id_v1|${normalized}`);
  const h2 = fnv1a32Hex(`${h1}|${normalized.length}|${normalized}`);
  return `${h1}${h2}`;
}

export function resolvePlayerKey({
  existingPlayerId = null,
  guestId = null,
  passkeyCredentialId = null,
  oidcIssuer = null,
  oidcSubject = null,
  email = null,
  emailDigest = null,
  devicePairCode = null
} = {}) {
  if (existingPlayerId && String(existingPlayerId).trim()) {
    const canonicalId = String(existingPlayerId).trim();
    return {
      canonicalId,
      provider: 'account',
      linkKey: null,
      piiScrubbed: true
    };
  }

  if (passkeyCredentialId && String(passkeyCredentialId).trim()) {
    const digest = digestIdentifier(`passkey:${String(passkeyCredentialId).trim()}`);
    return {
      canonicalId: `ply_pk_${digest.slice(0, 16)}`,
      provider: 'passkey',
      linkKey: `qw_v6_auth:passkey:${digest}`,
      piiScrubbed: true
    };
  }

  if (oidcSubject && String(oidcSubject).trim()) {
    const issuer = String(oidcIssuer || 'oidc').trim().toLowerCase();
    const digest = digestIdentifier(`oidc:${issuer}:${String(oidcSubject).trim()}`);
    return {
      canonicalId: `ply_oidc_${digest.slice(0, 16)}`,
      provider: 'oidc',
      linkKey: `qw_v6_auth:oidc:${issuer}:${digest}`,
      piiScrubbed: true
    };
  }

  const effectiveEmailDigest =
    emailDigest && String(emailDigest).trim()
      ? String(emailDigest).trim().toLowerCase()
      : email && normalizeEmailKey(email)
        ? digestIdentifier(`email:${normalizeEmailKey(email)}`)
        : '';

  if (effectiveEmailDigest) {
    return {
      canonicalId: `ply_em_${effectiveEmailDigest.slice(0, 16)}`,
      provider: 'email',
      linkKey: `qw_v6_auth:email:${effectiveEmailDigest}`,
      piiScrubbed: true
    };
  }

  if (devicePairCode && String(devicePairCode).trim()) {
    const digest = digestIdentifier(`device:${String(devicePairCode).trim().toUpperCase()}`);
    return {
      canonicalId: `ply_dev_${digest.slice(0, 16)}`,
      provider: 'device-code',
      linkKey: `qw_v6_auth:device:${digest}`,
      piiScrubbed: true
    };
  }

  const safeGuest = String(guestId || 'default').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40) || 'default';
  return {
    canonicalId: `guest:${safeGuest}`,
    provider: 'guest',
    linkKey: null,
    piiScrubbed: true
  };
}

export function buildStorageKeys({ canonicalId, linkKey = null }) {
  const safeId = String(canonicalId || 'guest:default').trim();
  return {
    canonicalId: safeId,
    progressKey: `qw_v6_progress:${safeId}`,
    linksKey: `qw_v6_links:${safeId}`,
    linkKey: linkKey || null
  };
}

export function createProgressEnvelope({
  canonicalId,
  provider = 'guest',
  zone = 'JOZI-HUB',
  device = 'mobile',
  linkedProviders = [],
  sceneState = {}
}) {
  const guards = enforceDemoState(DEMO_GUARDRAILS);
  return {
    playerId: String(canonicalId || 'guest:default'),
    provider,
    linkedProviders: Array.from(new Set(linkedProviders)),
    zone,
    device,
    operating_demo: guards.operating_demo,
    live_release: guards.live_release,
    DISABLED_NON_SETTLEMENT: guards.DISABLED_NON_SETTLEMENT,
    SETTLEMENT_REMOVED: guards.SETTLEMENT_REMOVED,
    readOnlyVault: guards.readOnlyVault,
    readOnlyBaseScene: guards.readOnlyBaseScene,
    accountingUnit: DEMO_GUARDRAILS.accountingUnit,
    commercialMode: DEMO_GUARDRAILS.commercialMode,
    updatedAt: new Date().toISOString(),
    sceneState
  };
}

export function mergeProgressEnvelopes(accountEnvelope, guestEnvelope) {
  const base = createProgressEnvelope({
    canonicalId: accountEnvelope?.playerId || 'guest:default',
    provider: accountEnvelope?.provider || 'account',
    zone: accountEnvelope?.zone || guestEnvelope?.zone || 'JOZI-HUB',
    device: accountEnvelope?.device || guestEnvelope?.device || 'mobile',
    linkedProviders: [
      ...(accountEnvelope?.linkedProviders || []),
      ...(accountEnvelope?.provider ? [accountEnvelope.provider] : []),
      ...(guestEnvelope?.provider && guestEnvelope.provider !== 'guest' ? [guestEnvelope.provider] : [])
    ],
    sceneState: { ...(accountEnvelope?.sceneState || {}) }
  });

  if (!guestEnvelope || !guestEnvelope.sceneState) {
    return base;
  }

  const gState = guestEnvelope.sceneState;
  const aState = base.sceneState;

  const accSteps = Number(aState.steps || 0);
  const guestSteps = Number(gState.steps || 0);
  const accDemoCredits = Number(aState.demoCredits || 0);
  const guestDemoCredits = Number(gState.demoCredits || 0);

  base.sceneState = {
    ...aState,
    x: guestSteps > accSteps && typeof gState.x === 'number' ? gState.x : (aState.x ?? 0),
    z: guestSteps > accSteps && typeof gState.z === 'number' ? gState.z : (aState.z ?? 0),
    steps: Math.max(accSteps, guestSteps),
    demoCredits: Math.max(accDemoCredits, guestDemoCredits),
    lastMergedFrom: guestEnvelope.playerId || 'guest:default',
    lastMergedAt: new Date().toISOString()
  };

  return base;
}

export function scrubAuditPayload(payload = {}) {
  const blockedKeys = new Set(['email', 'password', 'token', 'accessToken', 'refreshToken', 'rawId', 'secret']);
  const out = {};
  for (const [k, v] of Object.entries(payload || {})) {
    if (blockedKeys.has(k)) continue;
    out[k] = v;
  }
  return out;
  
}// Zero-dependency ISO/IEC 18004 Byte-mode QR Code Matrix & SVG Renderer
// Version 4-L (33x33 modules, up to 78 UTF-8 bytes) with 4-module quiet zone

const EC_CODEWORDS_V4_L = 20;
const DATA_CODEWORDS_V4_L = 80;
const MATRIX_SIZE_V4 = 33;

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i += 1) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i += 1) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a, b) {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree) {
  let poly = [1];
  for (let i = 0; i < degree; i += 1) {
    const next = new Array(poly.length + 1).fill(0);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j += 1) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function rsRemainder(dataBytes, ecLen) {
  const gen = rsGeneratorPoly(ecLen);
  const res = new Uint8Array(dataBytes.length + ecLen);
  res.set(dataBytes);
  for (let i = 0; i < dataBytes.length; i += 1) {
    const coef = res[i];
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j += 1) {
        res[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return res.slice(dataBytes.length);
}

function encodeDataCodewordsV4L(text) {
  const bytes = new TextEncoder().encode(text);
  if (bytes.length > 78) {
    throw new Error(`QR payload too long (${bytes.length} bytes > 78 bytes max for V4-L)`);
  }

  const bits = [];
  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i -= 1) bits.push((val >>> i) & 1);
  };

  pushBits(0b0100, 4);
  pushBits(bytes.length, 8);
  for (const b of bytes) pushBits(b, 8);

  const maxDataBits = DATA_CODEWORDS_V4_L * 8;
  const termLen = Math.min(4, maxDataBits - bits.length);
  pushBits(0, termLen);
  while (bits.length % 8 !== 0) bits.push(0);

  const codewords = new Uint8Array(DATA_CODEWORDS_V4_L);
  for (let i = 0; i < bits.length / 8; i += 1) {
    let val = 0;
    for (let b = 0; b < 8; b += 1) val = (val << 1) | bits[i * 8 + b];
    codewords[i] = val;
  }

  const pads = [0xec, 0x11];
  let pIdx = 0;
  for (let i = bits.length / 8; i < DATA_CODEWORDS_V4_L; i += 1) {
    codewords[i] = pads[pIdx % 2];
    pIdx += 1;
  }

  const ec = rsRemainder(codewords, EC_CODEWORDS_V4_L);
  const full = new Uint8Array(DATA_CODEWORDS_V4_L + EC_CODEWORDS_V4_L);
  full.set(codewords);
  full.set(ec, DATA_CODEWORDS_V4_L);
  return full;
}

function buildBaseMatrixV4() {
  const size = MATRIX_SIZE_V4;
  const mod = Array.from({ length: size }, () => new Uint8Array(size));
  const reserved = Array.from({ length: size }, () => new Uint8Array(size));

  const setFixed = (r, c, dark) => {
    if (r >= 0 && r < size && c >= 0 && c < size) {
      mod[r][c] = dark ? 1 : 0;
      reserved[r][c] = 1;
    }
  };

  const placeFinder = (top, left) => {
    for (let dr = -1; dr <= 7; dr += 1) {
      for (let dc = -1; dc <= 7; dc += 1) {
        const r = top + dr;
        const c = left + dc;
        if (r < 0 || r >= size || c < 0 || c >= size) continue;
        const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const inCore = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
        const onBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
        setFixed(r, c, inOuter && (inCore || onBorder));
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  for (let dr = -2; dr <= 2; dr += 1) {
    for (let dc = -2; dc <= 2; dc += 1) {
      const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
      setFixed(26 + dr, 26 + dc, dark);
    }
  }

  for (let i = 8; i < size - 8; i += 1) {
    setFixed(6, i, i % 2 === 0);
    setFixed(i, 6, i % 2 === 0);
  }

  setFixed(size - 8, 8, true);
  for (let i = 0; i < 9; i += 1) {
    if (i !== 6) {
      reserved[8][i] = 1;
      reserved[i][8] = 1;
    }
  }
  for (let i = 0; i < 8; i += 1) {
    reserved[8][size - 1 - i] = 1;
    reserved[size - 1 - i][8] = 1;
  }

  return { size, mod, reserved };
}

function applyFormatInfo(mod, size, maskId) {
  const data = (0b01 << 3) | maskId;
  let rem = data << 10;
  const poly = 0x537;
  for (let i = 14; i >= 10; i -= 1) {
    if ((rem >>> i) & 1) rem ^= poly << (i - 10);
  }
  const format = ((data << 10) | rem) ^ 0x5412;

  const bit = (i) => (format >>> i) & 1;
  const coordsA = [
    [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
    [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]
  ];
  for (let i = 0; i < 15; i += 1) {
    const [r, c] = coordsA[i];
    mod[r][c] = bit(i);
  }
  for (let i = 0; i < 7; i += 1) {
    mod[size - 1 - i][8] = bit(i);
  }
  for (let i = 7; i < 15; i += 1) {
    mod[8][size - 15 + i] = bit(i);
  }
}

export function generateQrMatrix(text) {
  const codewords = encodeDataCodewordsV4L(text);
  const { size, mod, reserved } = buildBaseMatrixV4();

  let bitIndex = 0;
  const totalBits = codewords.length * 8;
  let upward = true;

  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let step = 0; step < size; step += 1) {
      const r = upward ? size - 1 - step : step;
      for (let dx = 0; dx < 2; dx += 1) {
        const c = right - dx;
        if (reserved[r][c]) continue;
        let dark = false;
        if (bitIndex < totalBits) {
          const cw = codewords[bitIndex >>> 3];
          dark = ((cw >>> (7 - (bitIndex & 7))) & 1) === 1;
          bitIndex += 1;
        }
        if ((r + c) % 2 === 0) dark = !dark;
        mod[r][c] = dark ? 1 : 0;
      }
    }
    upward = !upward;
  }

  applyFormatInfo(mod, size, 0);
  return { size, modules: mod, quietZone: 4 };
}

export function renderQrSvg(text, { scale = 6, fg = '#07111d', bg = '#ffffff', label = 'V6 World Master QR' } = {}) {
  const { size, modules, quietZone } = generateQrMatrix(text);
  const full = size + quietZone * 2;
  const dim = full * scale;
  const rects = [];

  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (modules[r][c]) {
        rects.push(`<rect x="${(c + quietZone) * scale}" y="${(r + quietZone) * scale}" width="${scale}" height="${scale}"/>`);
      }
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dim} ${dim}" width="${dim}" height="${dim}" role="img" aria-label="${label}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="${bg}"/><g fill="${fg}">${rects.join('')}</g></svg>`;
}
}
  
}
import { DEMO_GUARDRAILS, enforceDemoState } from './demo-guardrails.mjs';
import { createAuditChain, FNV1A_GENESIS_HEX } from './audit-chain.mjs';
import {
  resolvePlayerKey,
  buildStorageKeys,
  createProgressEnvelope,
  mergeProgressEnvelopes,
  scrubAuditPayload
} from './player-identity.mjs';

const DEFAULT_BASE_URL = 'http://127.0.0.1:8787';
const ACTIVE_SESSION_KEY = 'qw_v6_active_session_v1';

export function createGatewayClient({
  baseUrl = DEFAULT_BASE_URL,
  storageKey = 'qw_v6_audit_chain_v1',
  initialHash = FNV1A_GENESIS_HEX
} = {}) {
  const chain = createAuditChain(initialHash);
  const listeners = new Set();
  let eventSource = null;
  let online = false;

  function loadStoredRecords() {
    try {
      return JSON.parse(localStorage.getItem(storageKey) || '[]');
    } catch {
      return [];
    }
  }

  function saveStoredRecords(records) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(records.slice(-200)));
    } catch {}
  }

  function readJson(key, fallback = null) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }

  function getOrCreateGuestId() {
    const existing = readJson(ACTIVE_SESSION_KEY, null);
    if (existing?.guestId) return existing.guestId;
    const generated = `qr_${Math.random().toString(36).slice(2, 10)}`;
    writeJson(ACTIVE_SESSION_KEY, {
      guestId: generated,
      canonicalId: existing?.canonicalId || `guest:${generated}`,
      provider: existing?.provider || 'guest'
    });
    return generated;
  }

  let currentIdentity = (() => {
    const guestId = getOrCreateGuestId();
    const saved = readJson(ACTIVE_SESSION_KEY, null);
    if (saved?.canonicalId && saved.canonicalId !== `guest:${guestId}`) {
      return {
        canonicalId: saved.canonicalId,
        provider: saved.provider || 'account',
        linkKey: saved.linkKey || null,
        guestId,
        linkedProviders: saved.linkedProviders || [saved.provider || 'account']
      };
    }
    return {
      canonicalId: `guest:${guestId}`,
      provider: 'guest',
      linkKey: null,
      guestId,
      linkedProviders: ['guest']
    };
  })();

  function persistActiveSession() {
    writeJson(ACTIVE_SESSION_KEY, {
      guestId: currentIdentity.guestId,
      canonicalId: currentIdentity.canonicalId,
      provider: currentIdentity.provider,
      linkKey: currentIdentity.linkKey,
      linkedProviders: currentIdentity.linkedProviders
    });
  }

  function notify(eventName, payload) {
    for (const fn of listeners) {
      try {
        fn({
          eventName,
          payload,
          online,
          auditHead: chain.getHead(),
          guardrails: enforceDemoState(DEMO_GUARDRAILS),
          identity: { ...currentIdentity }
        });
      } catch {}
    }
  }

  async function request(path, { method = 'GET', body = null, idempotencyKey = null, timeoutMs = 1500 } = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const headers = { 'Content-Type': 'application/json' };
    if (idempotencyKey) headers['Idempotency-Key'] = idempotencyKey;

    try {
      const res = await fetch(`${baseUrl}${path}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
        signal: controller.signal
      });
      clearTimeout(timer);
      if (!res.ok) throw new Error(`HTTP_${res.status}`);
      online = true;
      return await res.json();
    } catch (err) {
      clearTimeout(timer);
      online = false;
      throw err;
    }
  }

  return {
    getGuardrails: () => enforceDemoState(DEMO_GUARDRAILS),
    isOnline: () => online,
    getAuditHead: () => chain.getHead(),
    getRecords: () => [...chain.getRecords(), ...loadStoredRecords()],
    getIdentity: () => ({ ...currentIdentity }),
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },

    async signInWithProvider(signInInput = {}, { mergeGuestProgress = true } = {}) {
      const guestId = getOrCreateGuestId();
      const guestCanonicalId = `guest:${guestId}`;
      const guestKeys = buildStorageKeys({ canonicalId: guestCanonicalId });
      const guestEnvelope = readJson(guestKeys.progressKey, null);

      const resolved = resolvePlayerKey({
        existingPlayerId: signInInput.existingPlayerId || null,
        guestId,
        passkeyCredentialId: signInInput.passkeyCredentialId || null,
        oidcIssuer: signInInput.oidcIssuer || null,
        oidcSubject: signInInput.oidcSubject || null,
        email: signInInput.email || null,
        emailDigest: signInInput.emailDigest || null,
        devicePairCode: signInInput.devicePairCode || null
      });

      const targetKeys = buildStorageKeys({
        canonicalId: resolved.canonicalId,
        linkKey: resolved.linkKey
      });

      const existingAccountEnv = readJson(targetKeys.progressKey, null);
      const merged =
        mergeGuestProgress && resolved.provider !== 'guest' && guestEnvelope
          ? mergeProgressEnvelopes(
              existingAccountEnv ||
                createProgressEnvelope({
                  canonicalId: resolved.canonicalId,
                  provider: resolved.provider,
                  zone: signInInput.zone || 'JOZI-HUB',
                  device: signInInput.device || 'mobile'
                }),
              guestEnvelope
            )
          : existingAccountEnv ||
            createProgressEnvelope({
              canonicalId: resolved.canonicalId,
              provider: resolved.provider,
              zone: signInInput.zone || 'JOZI-HUB',
              device: signInInput.device || 'mobile',
              linkedProviders: [resolved.provider]
            });

      const lockedEnvelope = createProgressEnvelope({
        ...merged,
        canonicalId: resolved.canonicalId,
        provider: resolved.provider,
        linkedProviders: [...(merged.linkedProviders || []), resolved.provider]
      });

      writeJson(targetKeys.progressKey, lockedEnvelope);
      const links = readJson(targetKeys.linksKey, []);
      if (resolved.linkKey && !links.includes(resolved.linkKey)) {
        links.push(resolved.linkKey);
        writeJson(targetKeys.linksKey, links);
      }

      currentIdentity = {
        canonicalId: resolved.canonicalId,
        provider: resolved.provider,
        linkKey: resolved.linkKey,
        guestId,
        linkedProviders: lockedEnvelope.linkedProviders
      };
      persistActiveSession();

      const auditRecord = chain.append(
        'PLAYER_SESSION_RESOLVED',
        scrubAuditPayload({
          playerId: currentIdentity.canonicalId,
          provider: currentIdentity.provider,
          linkedCount: currentIdentity.linkedProviders.length,
          mergedGuest: Boolean(mergeGuestProgress && resolved.provider !== 'guest' && guestEnvelope),
          operating_demo: true,
          DISABLED_NON_SETTLEMENT: true
        })
      );

      let serverSync = null;
      try {
        serverSync = await request(`/api/v1/players/${encodeURIComponent(currentIdentity.canonicalId)}/progress`, {
          method: 'POST',
          body: {
            envelope: lockedEnvelope,
            linkKey: currentIdentity.linkKey
          },
          idempotencyKey: `PLY-${auditRecord.hash}`
        });
      } catch {}

      notify('identity_changed', { identity: currentIdentity, envelope: lockedEnvelope, serverSync });
      return { identity: { ...currentIdentity }, envelope: lockedEnvelope, serverSync, auditRecord };
    },

    loadProgress(canonicalId = currentIdentity.canonicalId, { zone = 'JOZI-HUB', device = 'mobile' } = {}) {
      const keys = buildStorageKeys({ canonicalId });
      const stored = readJson(keys.progressKey, null);
      if (stored) {
        return createProgressEnvelope({ ...stored, canonicalId });
      }
      return createProgressEnvelope({
        canonicalId,
        provider: currentIdentity.provider,
        zone,
        device,
        linkedProviders: currentIdentity.linkedProviders
      });
    },

    async saveProgress(sceneState = {}, { zone = 'JOZI-HUB', device = 'mobile' } = {}) {
      const existing = this.loadProgress(currentIdentity.canonicalId, { zone, device });
      const nextEnvelope = createProgressEnvelope({
        canonicalId: currentIdentity.canonicalId,
        provider: currentIdentity.provider,
        zone,
        device,
        linkedProviders: currentIdentity.linkedProviders,
        sceneState: {
          ...existing.sceneState,
          ...sceneState
        }
      });

      const keys = buildStorageKeys({ canonicalId: currentIdentity.canonicalId });
      writeJson(keys.progressKey, nextEnvelope);

      const auditRecord = chain.append(
        'PLAYER_PROGRESS_SAVED',
        scrubAuditPayload({
          playerId: currentIdentity.canonicalId,
          provider: currentIdentity.provider,
          zone,
          device,
          steps: Number(nextEnvelope.sceneState?.steps || 0),
          operating_demo: true,
          DISABLED_NON_SETTLEMENT: true
        })
      );

      try {
        const res = await request(`/api/v1/players/${encodeURIComponent(currentIdentity.canonicalId)}/progress`, {
          method: 'POST',
          body: { envelope: nextEnvelope, linkKey: currentIdentity.linkKey },
          idempotencyKey: `PRG-${auditRecord.hash}`
        });
        notify('progress_synced', { envelope: nextEnvelope, res });
        return { online: true, envelope: nextEnvelope, res, auditRecord };
      } catch {
        notify('progress_local', { envelope: nextEnvelope });
        return { online: false, envelope: nextEnvelope, auditRecord };
      }
    },

    async checkHealth() {
      try {
        const data = await request('/api/v1/world/health');
        notify('health_online', data);
        return { online: true, data };
      } catch (err) {
        const fallback = {
          online: false,
          service: 'OFFLINE_LOCAL_FALLBACK',
          guardrails: enforceDemoState(DEMO_GUARDRAILS),
          auditHead: chain.getHead(),
          error: err?.message || 'UNREACHABLE'
        };
        notify('health_offline', fallback);
        return fallback;
      }
    },

    connectStream() {
      if (typeof EventSource === 'undefined' || eventSource) return;
      try {
        eventSource = new EventSource(`${baseUrl}/api/v1/telemetry/stream`);
        eventSource.onopen = () => {
          online = true;
          notify('sse_open', { baseUrl });
        };
        eventSource.onmessage = (ev) => {
          try {
            const parsed = JSON.parse(ev.data);
            notify('sse_event', parsed);
          } catch {}
        };
        eventSource.onerror = () => {
          online = false;
          notify('sse_error', { baseUrl });
        };
      } catch {}
    },

    async fetchTowerOverview() {
      try {
        const data = await request('/api/v1/tower/overview');
        return { online: true, data };
      } catch {
        return {
          online: false,
          data: {
            tower: 'CENTRAL_CONTROL_TOWER_OFFLINE',
            mode: 'offline-safe-demo',
            guardrails: enforceDemoState(DEMO_GUARDRAILS),
            auditHead: chain.getHead()
          }
        };
      }
    },

    async sendHeartbeat(serviceId = 'JOZI_3D', details = 'Founder mobile check') {
      const record = chain.append(
        'CLIENT_HEARTBEAT',
        scrubAuditPayload({ serviceId, details, playerId: currentIdentity.canonicalId })
      );
      const stored = loadStoredRecords();
      stored.unshift(record);
      saveStoredRecords(stored);

      try {
        const res = await request('/api/v1/tower/heartbeat', {
          method: 'POST',
          body: { serviceId, details },
          idempotencyKey: `HB-${record.hash}`
        });
        notify('heartbeat_synced', { record, res });
        return { online: true, record, res };
      } catch {
        notify('heartbeat_local', { record });
        return { online: false, record };
      }
    },

    async queueCommand(action = 'RUN_HEALTH_CHECK', target = 'JOZI_3D') {
      const record = chain.append(
        'QUEUE_TOWER_COMMAND',
        scrubAuditPayload({ action, target, playerId: currentIdentity.canonicalId })
      );
      const stored = loadStoredRecords();
      stored.unshift(record);
      saveStoredRecords(stored);

      try {
        const res = await request('/api/v1/tower/commands', {
          method: 'POST',
          body: { action, target },
          idempotencyKey: `CMD-${record.hash}`
        });
        notify('command_synced', { record, res });
        return { online: true, record, res };
      } catch {
        notify('command_local', { record });
        return { online: false, record };
      }
    },

    async exportMfgrReceipt({ receiptId, track = 'QW-V6-RD11-RD14', metrics = {} }) {
      const safeReceiptId = String(receiptId || 'QW-V6-MFGR-UNSET');
      const record = chain.append(
        'EXPORT_MFGR_RECEIPT',
        scrubAuditPayload({
          receiptId: safeReceiptId,
          track,
          tiaCaseRef: DEMO_GUARDRAILS.tiaCaseRef,
          metrics,
          guardrails: enforceDemoState(DEMO_GUARDRAILS)
        })
      );
      const stored = loadStoredRecords();
      stored.unshift(record);
      saveStoredRecords(stored);

      try {
        const res = await request('/api/v1/recipes/export-mfgr', {
          method: 'POST',
          body: { receiptId: safeReceiptId, track, metrics },
          idempotencyKey: `MFGR-${safeReceiptId}-${record.hash}`
        });
        notify('mfgr_synced', { record, res });
        return { online: true, record, res };
      } catch {
        notify('mfgr_local', { record });
        return { online: false, record };
      }
    }
  };
  import http from 'node:http';
import { randomUUID } from 'node:crypto';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { createAuditChain } from '../src/audit-chain.mjs';
import { DEMO_GUARDRAILS, enforceDemoState } from '../src/demo-guardrails.mjs';
import { scrubAuditPayload, createProgressEnvelope } from '../src/player-identity.mjs';

const HOST = process.env.HOST || '127.0.0.1';
const PORT = Number(process.env.PORT || 8787);
const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), 'data');
const STATE_FILE = path.join(DATA_DIR, 'world-state.json');

const now = () => new Date().toISOString();
const chain = createAuditChain();
chain.append('GATEWAY_INIT', { host: HOST, port: PORT, guardrails: DEMO_GUARDRAILS });

const seedServices = [
  { id: 'JOZI_3D', name: 'JOZI 3D City Client', kind: 'city-client', status: 'awaiting-heartbeat', description: 'Playable city and scene interaction client' },
  { id: 'CENTRAL_TOWER', name: 'Central Control Tower', kind: 'control-centre', status: 'registered', description: 'City network monitoring and command interface' },
  { id: 'INVENTORY', name: 'City Inventory Service', kind: 'gameplay-service', status: 'online', description: 'Player, building and business inventory with audited transfers' },
  { id: 'BUSINESS', name: 'Business Network', kind: 'gameplay-service', status: 'planned', description: 'Business operations and service records' },
  { id: 'TRANSPORT', name: 'Transport Network', kind: 'city-service', status: 'planned', description: 'Road, airport and public transport state' },
  { id: 'EMERGENCY', name: 'Emergency Services', kind: 'city-service', status: 'planned', description: 'Emergency response and incident coordination' },
  { id: 'SUPERCOMPUTER', name: 'QUEBEC Supercomputer Gateway', kind: 'core', status: 'online', description: 'Local API gateway and event relay' }
];

let state = {
  services: seedServices,
  events: [],
  commands: [],
  inventory: [],
  inventoryTransactions: [],
  players: {},
  providerLinks: {},
  lastSync: null,
  startedAt: now()
};

try {
  await mkdir(DATA_DIR, { recursive: true });
  state = { ...state, ...JSON.parse(await readFile(STATE_FILE, 'utf8')) };
} catch {}

state.inventory ||= [];
state.inventoryTransactions ||= [];
state.players ||= {};
state.providerLinks ||= {};

const sseClients = new Set();

function validOwner(type, id) {
  return ['player', 'building', 'business'].includes(type) && typeof id === 'string' && id.trim().length > 0 && id.length <= 80;
}

function cleanItemId(v) {
  return typeof v === 'string' && /^[a-zA-Z0-9_-]{1,48}$/.test(v) ? v : null;
}

function cleanPlayerId(v) {
  return typeof v === 'string' && /^[a-zA-Z0-9:_-]{1,80}$/.test(v) ? v : null;
}

function inventoryFor(type, id) {
  return state.inventory.find((x) => x.ownerType === type && x.ownerId === id) || null;
}

function inventorySummary() {
  return {
    owners: state.inventory.length,
    stacks: state.inventory.reduce((n, x) => n + x.items.length, 0),
    units: state.inventory.reduce((n, x) => n + x.items.reduce((a, i) => a + i.quantity, 0), 0),
    transactions: state.inventoryTransactions.length
  };
}

async function persist() {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(STATE_FILE, JSON.stringify(state, null, 2));
}

function json(res, status, obj) {
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'access-control-allow-origin': '*',
    'access-control-allow-methods': 'GET,POST,OPTIONS',
    'access-control-allow-headers': 'Content-Type,Idempotency-Key'
  });
  res.end(JSON.stringify(obj));
}

function broadcast(data) {
  const msg = `data: ${JSON.stringify(data)}\n\n`;
  for (const c of sseClients) {
    try {
      c.write(msg);
    } catch {
      sseClients.delete(c);
    }
  }
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (c) => {
      raw += c;
      if (raw.length > 1_000_000) reject(new Error('Payload too large'));
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function addEvent(type, payload = {}) {
  const safePayload = scrubAuditPayload(payload);
  const audit = chain.append(type, safePayload);
  const e = { eventId: randomUUID(), type, payload: safePayload, auditHash: audit.hash, receivedAt: now() };
  state.events.push(e);
  state.events = state.events.slice(-500);
  broadcast(e);
  return e;
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'access-control-allow-origin': '*',
      'access-control-allow-methods': 'GET,POST,OPTIONS',
      'access-control-allow-headers': 'Content-Type,Idempotency-Key'
    });
    return res.end();
  }

  const u = new URL(req.url, `http://${HOST}:${PORT}`);

  try {
    if (req.method === 'GET' && u.pathname === '/api/v1/world/health') {
      return json(res, 200, {
        ok: true,
        service: 'QUEBEC_SUPERCOMPUTER_GATEWAY',
        version: '037.0',
        status: 'online',
        guardrails: enforceDemoState(DEMO_GUARDRAILS),
        auditHead: chain.getHead(),
        playerProfiles: Object.keys(state.players).length,
        lastSync: state.lastSync,
        serviceCount: state.services.length,
        eventCount: state.events.length,
        serverTime: now()
      });
    }

    if (req.method === 'GET' && u.pathname === '/api/v1/telemetry/stream') {
      res.writeHead(200, {
        'content-type': 'text/event-stream; charset=utf-8',
        'cache-control': 'no-cache',
        'connection': 'keep-alive',
        'access-control-allow-origin': '*'
      });
      res.write(`event: init\ndata: ${JSON.stringify({ auditHead: chain.getHead(), guardrails: enforceDemoState(DEMO_GUARDRAILS) })}\n\n`);
      sseClients.add(res);
      req.on('close', () => sseClients.delete(res));
      return;
    }

    const playerMatch = u.pathname.match(/^\/api\/v1\/players\/([^/]+)\/progress$/);
    if (playerMatch) {
      const rawId = decodeURIComponent(playerMatch[1]);
      const playerId = cleanPlayerId(rawId);
      if (!playerId) return json(res, 400, { ok: false, error: 'Invalid playerId' });

      if (req.method === 'GET') {
        const envelope = state.players[playerId] || createProgressEnvelope({ canonicalId: playerId });
        return json(res, 200, { ok: true, playerId, envelope });
      }

      if (req.method === 'POST') {
        const b = await readBody(req);
        const incoming = b.envelope || {};
        const safeEnvelope = createProgressEnvelope({
          canonicalId: playerId,
          provider: incoming.provider || 'guest',
          zone: incoming.zone || 'JOZI-HUB',
          device: incoming.device || 'mobile',
          linkedProviders: incoming.linkedProviders || [],
          sceneState: incoming.sceneState || {}
        });
        state.players[playerId] = safeEnvelope;

        if (typeof b.linkKey === 'string' && b.linkKey.startsWith('qw_v6_auth:') && b.linkKey.length <= 140) {
          state.providerLinks[b.linkKey] = playerId;
        }

        await persist();
        const ev = addEvent('PLAYER_PROGRESS_SYNCED', {
          playerId,
          provider: safeEnvelope.provider,
          steps: Number(safeEnvelope.sceneState?.steps || 0)
        });
        return json(res, 200, { ok: true, playerId, envelope: safeEnvelope, auditHash: ev.auditHash });
      }
    }

    if (req.method === 'GET' && u.pathname === '/api/v1/tower/overview') {
      return json(res, 200, {
        ok: true,
        tower: 'CENTRAL_CONTROL_TOWER',
        mode: 'monitoring',
        guardrails: enforceDemoState(DEMO_GUARDRAILS),
        auditHead: chain.getHead(),
        services: state.services,
        inventory: inventorySummary(),
        openCommands: state.commands.filter((x) => x.status === 'pending').length,
        lastSync: state.lastSync,
        generatedAt: now()
      });
    }

    if (req.method === 'GET' && u.pathname === '/api/v1/tower/services') {
      return json(res, 200, { ok: true, services: state.services });
    }

    if (req.method === 'GET' && u.pathname === '/api/v1/inventory/overview') {
      return json(res, 200, {
        ok: true,
        summary: inventorySummary(),
        owners: state.inventory.map((x) => ({
          ownerType: x.ownerType,
          ownerId: x.ownerId,
          stackCount: x.items.length,
          unitCount: x.items.reduce((a, i) => a + i.quantity, 0),
          updatedAt: x.updatedAt
        })),
        recentTransactions: state.inventoryTransactions.slice(-20).reverse()
      });
    }

    if (req.method === 'GET' && u.pathname === '/api/v1/inventory') {
      const type = u.searchParams.get('ownerType');
      const id = u.searchParams.get('ownerId');
      if (!validOwner(type, id)) return json(res, 400, { ok: false, error: 'Valid ownerType (player, building, business) and ownerId are required' });
      const inv = inventoryFor(type, id);
      return json(res, 200, { ok: true, owner: { ownerType: type, ownerId: id }, items: inv?.items || [], updatedAt: inv?.updatedAt || null });
    }

    if (req.method === 'POST' && u.pathname === '/api/v1/inventory/items') {
      const b = await readBody(req);
      const type = b.ownerType;
      const id = String(b.ownerId || '').trim();
      const itemId = cleanItemId(b.itemId);
      const name = String(b.name || '').trim();
      const qty = Number(b.quantity);
      if (!validOwner(type, id) || !itemId || !name || name.length > 80 || !Number.isSafeInteger(qty) || qty < 1 || qty > 1000000) {
        return json(res, 400, { ok: false, error: 'Invalid owner, item ID, name or quantity' });
      }
      let inv = inventoryFor(type, id);
      if (!inv) {
        inv = { ownerType: type, ownerId: id, items: [], createdAt: now() };
        state.inventory.push(inv);
      }
      const item = inv.items.find((x) => x.itemId === itemId);
      if (item) {
        if (item.name !== name) return json(res, 409, { ok: false, error: 'Item ID already exists with a different name' });
        item.quantity += qty;
        item.updatedAt = now();
      } else {
        inv.items.push({ itemId, name, quantity: qty, updatedAt: now() });
      }
      inv.updatedAt = now();
      const tx = { transactionId: randomUUID(), action: 'ITEM_ADDED', itemId, name, quantity: qty, to: { ownerType: type, ownerId: id }, at: now() };
      state.inventoryTransactions.push(tx);
      state.inventoryTransactions = state.inventoryTransactions.slice(-500);
      await persist();
      addEvent('INVENTORY_ITEM_ADDED', tx);
      return json(res, 201, { ok: true, inventory: inv, transaction: tx });
    }

    if (req.method === 'POST' && u.pathname === '/api/v1/inventory/transfer') {
      const b = await readBody(req);
      const from = b.from || {};
      const to = b.to || {};
      const itemId = cleanItemId(b.itemId);
      const qty = Number(b.quantity);
      if (!validOwner(from.ownerType, from.ownerId) || !validOwner(to.ownerType, to.ownerId) || (from.ownerType === to.ownerType && from.ownerId === to.ownerId) || !itemId || !Number.isSafeInteger(qty) || qty < 1 || qty > 1000000) {
        return json(res, 400, { ok: false, error: 'Invalid transfer details' });
      }
      const src = inventoryFor(from.ownerType, from.ownerId);
      const item = src?.items.find((x) => x.itemId === itemId);
      if (!item || item.quantity < qty) return json(res, 400, { ok: false, error: 'Insufficient quantity in source inventory' });

      let dest = inventoryFor(to.ownerType, to.ownerId);
      if (!dest) {
        dest = { ownerType: to.ownerType, ownerId: to.ownerId, items: [], createdAt: now() };
        state.inventory.push(dest);
      }
      const target = dest.items.find((x) => x.itemId === itemId);
      if (target && target.name !== item.name) return json(res, 409, { ok: false, error: 'Destination item record conflicts' });

      item.quantity -= qty;
      if (item.quantity === 0) src.items = src.items.filter((x) => x.itemId !== itemId);
      if (target) {
        target.quantity += qty;
        target.updatedAt = now();
      } else {
        dest.items.push({ itemId, name: item.name, quantity: qty, updatedAt: now() });
      }
      src.updatedAt = dest.updatedAt = now();

      const tx = { transactionId: randomUUID(), action: 'TRANSFER', itemId, name: item.name, quantity: qty, from, to, at: now() };
      state.inventoryTransactions.push(tx);
      state.inventoryTransactions = state.inventoryTransactions.slice(-500);
      await persist();
      addEvent('INVENTORY_TRANSFER', tx);
      return json(res, 200, { ok: true, transaction: tx, source: src, destination: dest });
    }

    if (req.method === 'GET' && u.pathname === '/api/v1/inventory/transactions') {
      return json(res, 200, { ok: true, transactions: state.inventoryTransactions.slice(-100).reverse() });
    }

    if (req.method === 'POST' && u.pathname === '/api/v1/tower/heartbeat') {
      const b = await readBody(req);
      const svc = state.services.find((x) => x.id === b.serviceId);
      if (!svc) return json(res, 404, { ok: false, error: 'Unknown service' });
      svc.status = 'online';
      svc.lastHeartbeat = now();
      svc.details = String(b.details || '').slice(0, 240);
      await persist();
      const e = addEvent('SERVICE_HEARTBEAT', { serviceId: svc.id, status: svc.status });
      return json(res, 200, { ok: true, service: svc, eventId: e.eventId, auditHash: e.auditHash });
    }

    if (req.method === 'POST' && u.pathname === '/api/v1/tower/commands') {
      const b = await readBody(req);
      const allowed = ['REQUEST_CITY_SYNC', 'RUN_HEALTH_CHECK'];
      if (!allowed.includes(b.action)) return json(res, 400, { ok: false, error: 'Unsupported or destructive command' });
      const c = { commandId: randomUUID(), action: b.action, target: String(b.target || 'JOZI_3D'), status: 'pending', createdAt: now(), requestedBy: 'FOUNDER_CONTROL_INTERFACE' };
      state.commands.push(c);
      state.commands = state.commands.slice(-200);
      if (b.action === 'REQUEST_CITY_SYNC') state.lastSync = now();
      await persist();
      const ev = addEvent('TOWER_COMMAND_QUEUED', c);
      return json(res, 202, { ok: true, command: c, auditHash: ev.auditHash });
    }

    if (req.method === 'GET' && u.pathname === '/api/v1/tower/commands') {
      return json(res, 200, { ok: true, commands: state.commands.slice(-50) });
    }

    if (req.method === 'POST' && u.pathname === '/api/v1/recipes/export-mfgr') {
      const b = await readBody(req);
      const ev = addEvent('EXPORT_MFGR_RECEIPT', {
        receiptId: String(b.receiptId || 'QW-V6-MFGR-UNSET').slice(0, 80),
        track: String(b.track || 'QW-V6-RD11-RD14').slice(0, 64),
        tiaCaseRef: DEMO_GUARDRAILS.tiaCaseRef,
        operating_demo: true
      });
      await persist();
      return json(res, 200, { accepted: true, eventId: ev.eventId, auditHash: ev.auditHash, auditHead: chain.getHead() });
    }

    return json(res, 404, { error: 'NOT_FOUND' });
  } catch (err) {
    return json(res, 400, { ok: false, error: err?.message || 'BAD_REQUEST' });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Quebec V6 Gateway running at http://${HOST}:${PORT} (auditHead=${chain.getHead()})`);
});
import fs from 'node:fs';
import path from 'node:path';
import { DEMO_GUARDRAILS } from '../src/demo-guardrails.mjs';
import { FNV1A_GENESIS_HEX } from '../src/audit-chain.mjs';

const EXPECTED_SCENES_AND_MODULES = [
  { file: 'index.html', kind: 'portal-scene' },
  { file: 'world-3d.html', kind: 'threejs-3d-scene' },
  { file: 'founder-mobile.html', kind: 'telemetry-console-scene' },
  { file: 'master-qr.html', kind: 'master-qr-gate-scene' },
  { file: 'signin.html', kind: 'identity-signin-scene' },
  { file: 'src/demo-guardrails.mjs', kind: 'guardrail-module' },
  { file: 'src/audit-chain.mjs', kind: 'audit-module' },
  { file: 'src/player-identity.mjs', kind: 'identity-module' },
  { file: 'src/gateway-client.mjs', kind: 'client-module' },
  { file: 'src/qr-encoder.mjs', kind: 'qr-module' },
  { file: 'gateway/server.mjs', kind: 'gateway-service' }
];

const root = process.cwd();
const results = [];
let hasFailure = false;

for (const entry of EXPECTED_SCENES_AND_MODULES) {
  const fullPath = path.join(root, entry.file);
  if (!fs.existsSync(fullPath)) {
    hasFailure = true;
    results.push({ file: entry.file, kind: entry.kind, status: 'MISSING', details: 'File not found on disk' });
    continue;
  }

  const source = fs.readFileSync(fullPath, 'utf8');
  const issues = [];

  const importRegex = /(?:import|from)\s+['"](\.[^'"]+)['"]/g;
  let match;
  while ((match = importRegex.exec(source)) !== null) {
    const spec = match[1];
    const resolved = path.resolve(path.dirname(fullPath), spec);
    if (!fs.existsSync(resolved)) {
      issues.push(`Broken import target: ${spec}`);
    }
  }

  if (entry.file === 'world-3d.html' && source.includes('three') && !source.includes('three@0.170.0')) {
    issues.push('Three.js import is not pinned to three@0.170.0');
  }

  if (issues.length > 0) {
    hasFailure = true;
    results.push({ file: entry.file, kind: entry.kind, status: 'FAIL', details: issues.join('; ') });
  } else {
    results.push({ file: entry.file, kind: entry.kind, status: 'PASS', details: 'Present & imports valid' });
  }
}

const guardrailsOk =
  DEMO_GUARDRAILS.operating_demo === true &&
  DEMO_GUARDRAILS.live_release === false &&
  DEMO_GUARDRAILS.DISABLED_NON_SETTLEMENT === true &&
  DEMO_GUARDRAILS.SETTLEMENT_REMOVED === true &&
  DEMO_GUARDRAILS.readOnlyVault === true &&
  DEMO_GUARDRAILS.readOnlyBaseScene === true &&
  FNV1A_GENESIS_HEX === '811c9dc5';

if (!guardrailsOk) hasFailure = true;

console.log(
  JSON.stringify(
    {
      status: hasFailure ? 'FAIL' : 'PASS',
      guardrailsOk,
      genesis: FNV1A_GENESIS_HEX,
      results
    },
    null,
    2
  )
);

if (hasFailure) process.exit(1);

}import fs from 'node:fs';
import path from 'node:path';
import { createAuditChain, FNV1A_GENESIS_HEX } from '../src/audit-chain.mjs';
import { DEMO_GUARDRAILS } from '../src/demo-guardrails.mjs';

const REQUIRED_FILES = [
  'package.json',
  'index.html',
  'world-3d.html',
  'founder-mobile.html',
  'master-qr.html',
  'signin.html',
  'src/demo-guardrails.mjs',
  'src/audit-chain.mjs',
  'src/player-identity.mjs',
  'src/gateway-client.mjs',
  'src/qr-encoder.mjs',
  'gateway/server.mjs',
  'docs/TIA_CASE_1-44436_DOSSIER.md',
  'README.md'
];

const FORBIDDEN_PATTERNS = [
  /-----BEGIN (RSA|EC|OPENSSH|PGP) PRIVATE KEY-----/,
  /\b(sk_live_|pk_live_|ghp_|AKIA[0-9A-Z]{16})\b/,
  /settlement_disabled:\s*false/i,
  /live_release:\s*true/i,
  /DISABLED_NON_SETTLEMENT:\s*false/i
];

function walkFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules' || entry.name === 'data') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, out);
    else out.push(full);
  }
  return out;
}

const root = process.cwd();
const missing = REQUIRED_FILES.filter((f) => !fs.existsSync(path.join(root, f)));
if (missing.length) {
  console.error('MISSING_REQUIRED_FILES:', missing);
  process.exit(1);
}

if (
  DEMO_GUARDRAILS.operating_demo !== true ||
  DEMO_GUARDRAILS.live_release !== false ||
  DEMO_GUARDRAILS.DISABLED_NON_SETTLEMENT !== true ||
  DEMO_GUARDRAILS.SETTLEMENT_REMOVED !== true
) {
  console.error('GUARDRAIL_ASSERTION_FAILED:', DEMO_GUARDRAILS);
  process.exit(1);
}

const chain = createAuditChain(FNV1A_GENESIS_HEX);
chain.append('PRE_PACK_CHECK', { caseRef: DEMO_GUARDRAILS.tiaCaseRef, entity: DEMO_GUARDRAILS.entityId });

const violations = [];
for (const file of walkFiles(root)) {
  const rel = path.relative(root, file);
  const content = fs.readFileSync(file, 'utf8');
  for (const pattern of FORBIDDEN_PATTERNS) {
    if (pattern.test(content)) {
      violations.push({ file: rel, pattern: String(pattern) });
    }
  }
}

if (violations.length) {
  console.error('HYGIENE_VIOLATIONS_FOUND:', violations);
  process.exit(1);
}

console.log(
  JSON.stringify(
    {
      status: 'PASS',
      version: DEMO_GUARDRAILS.version,
      tiaCaseRef: DEMO_GUARDRAILS.tiaCaseRef,
      checkedFiles: REQUIRED_FILES.length,
      auditGenesis: FNV1A_GENESIS_HEX,
      auditHead: chain.getHead()
    },
    null,
    2
  )
);
import { createAuditChain, FNV1A_GENESIS_HEX } from '../src/audit-chain.mjs';
import { DEMO_GUARDRAILS, enforceDemoState } from '../src/demo-guardrails.mjs';
import {
  resolvePlayerKey,
  createProgressEnvelope,
  mergeProgressEnvelopes,
  scrubAuditPayload
} from '../src/player-identity.mjs';

const chain = createAuditChain(FNV1A_GENESIS_HEX);
if (chain.getHead() !== '811c9dc5') {
  console.error('GENESIS_MISMATCH:', chain.getHead());
  process.exit(1);
}

const guest = resolvePlayerKey({ guestId: 'qr_scan_01' });
const fbUser = resolvePlayerKey({ oidcIssuer: 'facebook', oidcSubject: 'fb_sub_998877' });
const emailUser = resolvePlayerKey({ email: 'Tester@Example.org' });
const passkeyUser = resolvePlayerKey({ passkeyCredentialId: 'pk_cred_abc123' });
const tvPairUser = resolvePlayerKey({ devicePairCode: 'TV-JOZI-77' });

if (!guest.canonicalId.startsWith('guest:')) {
  console.error('GUEST_KEY_FAILED:', guest);
  process.exit(1);
}

const guestEnv = createProgressEnvelope({
  canonicalId: guest.canonicalId,
  provider: 'guest',
  sceneState: { x: 12.5, z: -4.2, steps: 48, demoCredits: 250 }
});
const fbEnv = createProgressEnvelope({
  canonicalId: fbUser.canonicalId,
  provider: 'oidc',
  sceneState: { x: 0, z: 0, steps: 10, demoCredits: 100 }
});

const merged = mergeProgressEnvelopes(fbEnv, guestEnv);
if (
  merged.sceneState.steps !== 48 ||
  merged.sceneState.demoCredits !== 250 ||
  merged.operating_demo !== true ||
  merged.DISABLED_NON_SETTLEMENT !== true
) {
  console.error('MERGE_GUARDRAIL_FAILED:', merged);
  process.exit(1);
}

const scrubbed = scrubAuditPayload({
  playerId: fbUser.canonicalId,
  email: 'should-not-appear@example.org',
  accessToken: 'secret-token-value',
  provider: 'oidc'
});
if (scrubbed.email || scrubbed.accessToken) {
  console.error('PII_SCRUB_FAILED:', scrubbed);
  process.exit(1);
}

const enforced = enforceDemoState({ operating_demo: false, live_release: true });
if (enforced.operating_demo !== true || enforced.live_release !== false) {
  console.error('ENFORCE_DEMO_STATE_FAILED:', enforced);
  process.exit(1);
}

const r1 = chain.append('IDENTITY_SMOKE_CHECK', {
  playerId: fbUser.canonicalId,
  providersTested: [guest.provider, fbUser.provider, emailUser.provider, passkeyUser.provider, tvPairUser.provider],
  salinityPpm: DEMO_GUARDRAILS.salinityRefPpm,
  reserveFloorM3: DEMO_GUARDRAILS.reserveFloorM3
});

console.log(
  JSON.stringify(
    {
      status: 'PASS',
      version: DEMO_GUARDRAILS.version,
      entityId: DEMO_GUARDRAILS.entityId,
      tiaCaseRef: DEMO_GUARDRAILS.tiaCaseRef,
      genesis: FNV1A_GENESIS_HEX,
      latestHash: r1.hash,
      chainHead: chain.getHead(),
      sampleCanonicalIds: {
        guest: guest.canonicalId,
        oidcFacebook: fbUser.canonicalId,
        email: emailUser.canonicalId,
        passkey: passkeyUser.canonicalId,
        devicePair: tvPairUser.canonicalId
      }
    },
    null,
    2
  )
);import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { DEMO_GUARDRAILS } from '../src/demo-guardrails.mjs';
import { FNV1A_GENESIS_HEX } from '../src/audit-chain.mjs';

const root = process.cwd();
const run = (script) => {
  const out = execFileSync(process.execPath, [path.join(root, script)], { encoding: 'utf8' });
  return JSON.parse(out);
};

const sceneCheck = run('scripts/check-scenes.mjs');
const repoVerify = run('scripts/verify-repo.mjs');
const smokeTest = run('scripts/smoke-test.mjs');

const summary = {
  status: 'PASS',
  version: DEMO_GUARDRAILS.version,
  entityId: DEMO_GUARDRAILS.entityId,
  registrationNo: DEMO_GUARDRAILS.registrationNo,
  csdNo: DEMO_GUARDRAILS.csdNo,
  tiaCaseRef: DEMO_GUARDRAILS.tiaCaseRef,
  standardBankRef: DEMO_GUARDRAILS.standardBankRef,
  genesis: FNV1A_GENESIS_HEX,
  guardrails: {
    operating_demo: DEMO_GUARDRAILS.operating_demo,
    live_release: DEMO_GUARDRAILS.live_release,
    manual_review_required: DEMO_GUARDRAILS.manual_review_required,
    DISABLED_NON_SETTLEMENT: DEMO_GUARDRAILS.DISABLED_NON_SETTLEMENT,
    SETTLEMENT_REMOVED: DEMO_GUARDRAILS.SETTLEMENT_REMOVED,
    readOnlyVault: DEMO_GUARDRAILS.readOnlyVault,
    readOnlyBaseScene: DEMO_GUARDRAILS.readOnlyBaseScene,
    accountingUnit: DEMO_GUARDRAILS.accountingUnit,
    commercialMode: DEMO_GUARDRAILS.commercialMode
  },
  checks: {
    scenes: sceneCheck.status,
    repo: repoVerify.status,
    smoke: smokeTest.status
  },
  checkedAt: new Date().toISOString()
};

fs.mkdirSync(path.join(root, 'data'), { recursive: true });
fs.writeFileSync(path.join(root, 'data/readiness-report.json'), JSON.stringify(summary, null, 2));
console.log(JSON.stringify(summary, null, 2));

 

  nn
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <meta name="theme-color" content="#07111d" />
  <title>QUEBEC WORLD V6 | Portal &amp; Gateway Status (v6.0.0-demo1)</title>
  <style>
    :root {
      --bg: #07111d;
      --panel: #0d1d2c;
      --line: #23425a;
      --gold: #e9bd69;
      --cyan: #5bd5e8;
      --green: #62c69a;
      --amber: #f5b956;
      --text: #edf5fa;
      --muted: #9db1c1;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: radial-gradient(ellipse at 80% -10%, #17334b 0%, transparent 48%), var(--bg);
      color: var(--text);
      font: 14px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    .wrap { max-width: 980px; margin: auto; padding: 28px 18px 64px; }
    .card {
      background: linear-gradient(160deg, #102338, #0b1927);
      border: 1px solid var(--line);
      border-radius: 14px;
      padding: 20px;
      margin-bottom: 16px;
    }
    .pills { display: flex; flex-wrap: wrap; gap: 8px; }
    .pill {
      font-family: ui-monospace, monospace;
      font-size: 11px;
      padding: 4px 10px;
      border-radius: 999px;
      border: 1px solid var(--line);
      background: #081421;
      color: var(--muted);
    }
    .pill.ok {
      border-color: rgba(98, 198, 154, 0.4);
      color: var(--green);
      background: rgba(98, 198, 154, 0.08);
    }
    .pill.warn {
      border-color: rgba(245, 185, 86, 0.4);
      color: var(--amber);
    }
    h1 { margin: 14px 0 6px; font-size: 21px; color: var(--gold); }
    p { margin: 0 0 12px; color: var(--muted); }
    .meta-bar {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
      gap: 10px;
      margin: 14px 0;
    }
    .meta-box {
      background: #081421;
      border: 1px solid var(--line);
      border-radius: 10px;
      padding: 10px 12px;
    }
    .meta-box small { display: block; font-size: 10px; text-transform: uppercase; letter-spacing: 0.08em; color: var(--muted); }
    .meta-box strong { display: block; margin-top: 2px; font-family: ui-monospace, monospace; font-size: 13px; color: var(--cyan); }
    .links { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 12px; margin-top: 14px; }
    .tile {
      display: block;
      text-decoration: none;
      color: var(--text);
      background: #081421;
      border: 1px solid var(--line);
      border-radius: 12px;
      padding: 14px;
    }
    .tile:hover { border-color: var(--cyan); }
    .tile strong { display: block; color: var(--cyan); margin-bottom: 4px; }
    .tile span { font-size: 12px; color: var(--muted); }
    .actions { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 14px; }
    button {
      padding: 8px 13px;
      border-radius: 10px;
      border: 1px solid var(--line);
      background: #11263a;
      color: var(--text);
      font-weight: 700;
      font-size: 12px;
      cursor: pointer;
    }
    button.primary { background: var(--gold); border-color: var(--gold); color: #07111d; }
  </style>
</head>
<body>
  <main class="wrap">
    <section class="card">
      <div class="pills">
        <span class="pill ok" id="demoFlag">operating_demo: true</span>
        <span class="pill ok" id="settleFlag">DISABLED_NON_SETTLEMENT: true</span>
        <span class="pill warn" id="gwPill">GATEWAY: PROBING :8787</span>
      </div>
      <h1>Quebec World V6 (v6.0.0-demo1)</h1>
      <p>Browser simulation portal for Entity K2026244798 (Reg. 2026/244798/07 · CSD MAAA1704550) and TIA Case Ref 1-44436.</p>

      <div class="meta-bar">
        <div class="meta-box"><small>Accounting Mode</small><strong id="acctUnit">QBC_INTERNAL_DEMO</strong></div>
        <div class="meta-box"><small>Commercial Boundary</small><strong id="commMode">zar_commercial_separated</strong></div>
        <div class="meta-box"><small>Reserve Floor Guard</small><strong id="floorVal">450 m³</strong></div>
        <div class="meta-box"><small>Audit Head</small><strong id="auditHead">811c9dc5</strong></div>
      </div>

      <div class="links">
        <a class="tile" href="./world-3d.html">
          <strong>world-3d.html</strong>
          <span>Three.js 3D scene with touch joystick, gateway sync &amp; read-only base scene lock</span>
        </a>
        <a class="tile" href="./founder-mobile.html">
          <strong>founder-mobile.html</strong>
          <span>Jupiter Farm bench, QW-V6-MFGR receipts &amp; FNV-1a audit chain</span>
        </a>
        <a class="tile" href="./signin.html">
          <strong>signin.html</strong>
          <span>Multi-provider sign-in (Guest/QR, Passkey, Facebook/Google/Apple OIDC, Email, TV Pairing) &amp; progress sync</span>
        </a>
        <a class="tile" href="./master-qr.html">
          <strong>master-qr.html</strong>
          <span>Offline ISO/IEC 18004 Master QR generator &amp; printable 6-up device/store cards</span>
        </a>
      </div>

      <div class="actions">
        <button class="primary" id="probeBtn" type="button">Probe Gateway (127.0.0.1:8787)</button>
        <button id="hbPortalBtn" type="button">Log Portal Heartbeat</button>
      </div>
    </section>
  </main>

  <script type="module">
    import { DEMO_GUARDRAILS } from './src/demo-guardrails.mjs';
    import { createGatewayClient } from './src/gateway-client.mjs';

    const client = createGatewayClient();
    const gwPill = document.getElementById('gwPill');
    const auditHead = document.getElementById('auditHead');

    document.getElementById('acctUnit').textContent = DEMO_GUARDRAILS.accountingUnit;
    document.getElementById('commMode').textContent = DEMO_GUARDRAILS.commercialMode;
    document.getElementById('floorVal').textContent = `${DEMO_GUARDRAILS.reserveFloorM3} m³`;

    function renderGatewayState(online) {
      gwPill.textContent = online ? 'GATEWAY: ONLINE (127.0.0.1:8787)' : 'GATEWAY: OFFLINE-SAFE LOCAL';
      gwPill.className = online ? 'pill ok' : 'pill warn';
      auditHead.textContent = client.getAuditHead();
    }

    async function runProbe() {
      const res = await client.checkHealth();
      renderGatewayState(Boolean(res.online));
    }

    document.getElementById('probeBtn').addEventListener('click', runProbe);
    document.getElementById('hbPortalBtn').addEventListener('click', async () => {
      const res = await client.sendHeartbeat('SUPERCOMPUTER', 'Portal landing check');
      renderGatewayState(Boolean(res.online));
    });

    client.connectStream();
    runProbe();
  </script>
</body>
</html>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <title>QUEBEC WORLD V6 | 3D Scene (v6.0.0-demo1)</title>
  <style>
    html, body { margin: 0; height: 100%; overflow: hidden; background: #07111d; color: #edf5fa; font: 13px/1.4 -apple-system, sans-serif; }
    .hud {
      position: fixed; top: 12px; left: 12px; z-index: 10;
      background: rgba(11, 25, 39, 0.9); border: 1px solid #23425a;
      border-radius: 12px; padding: 10px 14px; max-width: 380px;
    }
    .hud b { color: #e9bd69; display: block; margin-bottom: 4px; }
    .hud small { color: #9db1c1; display: block; font-family: ui-monospace, monospace; font-size: 11px; }
    .hud-actions { margin-top: 8px; display: flex; gap: 6px; flex-wrap: wrap; }
    .hud-actions button, .hud-actions a {
      text-decoration: none;
      font-size: 11px;
      font-weight: 700;
      padding: 5px 9px;
      border-radius: 8px;
      border: 1px solid #23425a;
      background: #11263a;
      color: #edf5fa;
      cursor: pointer;
    }
    .hud-actions button.gold { background: #e9bd69; border-color: #e9bd69; color: #07111d; }
    .joy {
      position: fixed; bottom: 20px; left: 20px; width: 108px; height: 108px;
      border-radius: 50%; border: 1px solid rgba(91, 213, 232, 0.45);
      background: rgba(11, 25, 39, 0.65); touch-action: none; z-index: 10;
    }
    .knob {
      position: absolute; top: 34px; left: 34px; width: 40px; height: 40px;
      border-radius: 50%; background: rgba(233, 189, 105, 0.85);
    }
  </style>
</head>
<body>
  <div class="hud">
    <b>QUEBEC WORLD V6 • 3D SCENE</b>
    <small id="guardLine">operating_demo: true · readOnlyBaseScene: true</small>
    <small id="gateLine">Gate: DIRECT · Device: BROWSER</small>
    <small id="gwLine">Gateway: probing :8787 · Audit: 811c9dc5</small>
    <small id="posLabel">Pos: (0.0, 0.0) · Reserve Floor: 450 m³</small>
    <div class="hud-actions">
      <button class="gold" id="hb3dBtn" type="button">Sync JOZI_3D Heartbeat</button>
      <a href="./index.html">Portal</a>
      <a href="./founder-mobile.html">Telemetry</a>
      <a href="./master-qr.html">Master QR</a>
    </div>
  </div>
  <div class="joy" id="joy"><div class="knob" id="knob"></div></div>

  <script type="module">
    import * as THREE from 'https://unpkg.com/three@0.170.0/build/three.module.js';
    import { DEMO_GUARDRAILS } from './src/demo-guardrails.mjs';
    import { createGatewayClient } from './src/gateway-client.mjs';

    const params = new URLSearchParams(window.location.search);
    const deviceParam = params.get('d') || 'browser';
    const zoneParam = params.get('z') || 'JOZI-HUB';

    const client = createGatewayClient();
    const guardLine = document.getElementById('guardLine');
    const gateLine = document.getElementById('gateLine');
    const gwLine = document.getElementById('gwLine');

    guardLine.textContent = `operating_demo: ${DEMO_GUARDRAILS.operating_demo} · readOnlyBaseScene: ${DEMO_GUARDRAILS.readOnlyBaseScene}`;
    gateLine.textContent = `Gate: ${zoneParam} · Device: ${deviceParam.toUpperCase()}`;

    function updateGwText(online) {
      gwLine.textContent = `Gateway: ${online ? 'ONLINE :8787' : 'OFFLINE-SAFE'} · Audit: ${client.getAuditHead()}`;
    }

    client.subscribe(({ online }) => updateGwText(online));
    client.connectStream();
    client.checkHealth().then((r) => updateGwText(Boolean(r.online)));

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x07111d);

    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 250);
    camera.position.set(0, 9, 16);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.body.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.8));
    const dir = new THREE.DirectionalLight(0xfff0cc, 1.1);
    dir.position.set(10, 18, 12);
    scene.add(dir);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(80, 80),
      new THREE.MeshStandardMaterial({ color: 0x102338, roughness: 0.9 })
    );
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);

    const grid = new THREE.GridHelper(80, 32, 0x23425a, 0x152c40);
    grid.position.y = 0.02;
    scene.add(grid);

    const rig = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 2.2, 2.2),
      new THREE.MeshStandardMaterial({ color: 0xe9bd69 })
    );
    rig.position.y = 1.1;
    scene.add(rig);

    const joy = document.getElementById('joy');
    const knob = document.getElementById('knob');
    const posLabel = document.getElementById('posLabel');
    let joyVec = { x: 0, z: 0 };
    let activeId = null;

    function resetKnob() {
      joyVec = { x: 0, z: 0 };
      knob.style.transform = 'translate(0px, 0px)';
    }

    joy.addEventListener('pointerdown', (e) => {
      activeId = e.pointerId;
      joy.setPointerCapture(activeId);
    });
    joy.addEventListener('pointermove', (e) => {
      if (e.pointerId !== activeId) return;
      const rect = joy.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const maxR = 32;
      let dx = e.clientX - cx;
      let dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
      joyVec = { x: dx / maxR, z: dy / maxR };
    });
    joy.addEventListener('pointerup', resetKnob);
    joy.addEventListener('pointercancel', resetKnob);

    document.getElementById('hb3dBtn').addEventListener('click', async () => {
      const pos = `(${rig.position.x.toFixed(1)}, ${rig.position.z.toFixed(1)})`;
      const res = await client.sendHeartbeat('JOZI_3D', `Zone ${zoneParam} (${deviceParam}) pos ${pos}`);
      updateGwText(Boolean(res.online));
    });

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    function tick() {
      requestAnimationFrame(tick);
      rig.position.x = Math.max(-36, Math.min(36, rig.position.x + joyVec.x * 0.18));
      rig.position.z = Math.max(-36, Math.min(36, rig.position.z + joyVec.z * 0.18));
      camera.position.x = rig.position.x;
      camera.position.z = rig.position.z + 16;
      camera.lookAt(rig.position.x, 1, rig.position.z);
      posLabel.textContent = `Pos: (${rig.position.x.toFixed(1)}, ${rig.position.z.toFixed(1)}) · Reserve Floor: ${DEMO_GUARDRAILS.reserveFloorM3} m³`;
      renderer.render(scene, camera);
    }
    tick();
  </script>
</body>
</html>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <title>QUEBEC WORLD V6 | Founder Telemetry &amp; MFGR Console (v6.0.0-demo1)</title>
  <style>
    :root {
      --bg: #07111d;
      --panel: #0d1d2c;
      --line: #23425a;
      --gold: #e9bd69;
      --cyan: #5bd5e8;
      --green: #62c69a;
      --amber: #f5b956;
      --text: #edf5fa;
      --muted: #9db1c1;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: radial-gradient(ellipse at 80% -10%, #17334b 0%, transparent 48%), var(--bg);
      color: var(--text);
      font: 14px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      padding: 18px;
    }
    .wrap { max-width: 960px; margin: auto; }
    .panel {
      background: linear-gradient(160deg, #102338, #0b1927);
      border: 1px solid var(--line);
      border-radius: 14px;
      padding: 18px;
      margin-bottom: 14px;
    }
    .top { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; }
    h1 { margin: 0; font-size: 18px; color: var(--gold); }
    .pill {
      font-family: ui-monospace, monospace;
      font-size: 11px;
      padding: 4px 10px;
      border-radius: 999px;
      border: 1px solid var(--line);
      background: #081421;
      color: var(--amber);
    }
    .pill.ok { color: var(--green); border-color: rgba(98, 198, 154, 0.4); }
    .row { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 10px; margin: 14px 0; }
    .box { background: #081421; border: 1px solid var(--line); border-radius: 10px; padding: 10px; }
    .box small { color: var(--muted); font-size: 10px; text-transform: uppercase; letter-spacing: 0.08em; display: block; }
    .box strong { color: var(--cyan); font-family: ui-monospace, monospace; font-size: 14px; margin-top: 3px; display: block; }
    .actions { display: flex; gap: 8px; flex-wrap: wrap; margin: 10px 0; }
    button, a.btn {
      text-decoration: none;
      padding: 9px 14px;
      border-radius: 10px;
      border: 1px solid var(--line);
      background: #11263a;
      color: var(--text);
      font-weight: 700;
      font-size: 12px;
      cursor: pointer;
    }
    button.primary { background: var(--gold); border-color: var(--gold); color: #07111d; }
    button.cyan { background: rgba(91, 213, 232, 0.16); border-color: var(--cyan); color: #d6f7fd; }
    pre {
      background: #050c14;
      border: 1px solid var(--line);
      border-radius: 10px;
      padding: 12px;
      font-size: 12px;
      color: var(--green);
      overflow-x: auto;
      margin: 10px 0 0;
    }
  </style>
</head>
<body>
  <main class="wrap">
    <section class="panel">
      <div class="top">
        <h1>Quebec World V6 • Founder Telemetry &amp; MFGR Console</h1>
        <span class="pill" id="connBadge">GATEWAY: PROBE / OFFLINE-SAFE</span>
      </div>
      <div class="row">
        <div class="box"><small>Entity &amp; Case</small><strong>K2026244798 · TIA 1-44436</strong></div>
        <div class="box"><small>Farm Reference</small><strong>1,400 ppm TDS · 450 m³ Floor</strong></div>
        <div class="box"><small>Audit Head (FNV-1a)</small><strong id="auditHeadVal">811c9dc5</strong></div>
        <div class="box"><small>Mode</small><strong>operating_demo: true</strong></div>
      </div>

      <div class="actions">
        <button class="primary" id="mfgrBtn" type="button">Issue &amp; Sync QW-V6-MFGR Receipt</button>
        <button class="cyan" id="hbBtn" type="button">Send Heartbeat (JOZI_3D)</button>
        <button id="cmdBtn" type="button">Queue Health Check</button>
        <button id="healthBtn" type="button">Re-Check Gateway :8787</button>
        <a class="btn" href="./index.html">Portal</a>
        <a class="btn" href="./master-qr.html">Master QR</a>
      </div>

      <pre id="consoleOut">Initializing client (genesis 811c9dc5)...</pre>
    </section>
  </main>

  <script type="module">
    import { createGatewayClient } from './src/gateway-client.mjs';

    const client = createGatewayClient();
    const connBadge = document.getElementById('connBadge');
    const auditHeadVal = document.getElementById('auditHeadVal');
    const consoleOut = document.getElementById('consoleOut');
    let seq = 1;

    function syncHeader(online) {
      connBadge.textContent = online ? 'GATEWAY: ONLINE (127.0.0.1:8787)' : 'GATEWAY: OFFLINE-SAFE LOCAL';
      connBadge.className = online ? 'pill ok' : 'pill';
      auditHeadVal.textContent = client.getAuditHead();
    }

    function writeLog(label, data) {
      syncHeader(client.isOnline());
      consoleOut.textContent = JSON.stringify({ event: label, auditHead: client.getAuditHead(), data }, null, 2);
    }

    client.subscribe(({ eventName, payload, online }) => {
      syncHeader(online);
      if (eventName === 'sse_event') {
        writeLog('SSE_TELEMETRY', payload);
      }
    });

    document.getElementById('healthBtn').addEventListener('click', async () => {
      const res = await client.checkHealth();
      writeLog('HEALTH_CHECK', res);
    });

    document.getElementById('hbBtn').addEventListener('click', async () => {
      const res = await client.sendHeartbeat('JOZI_3D', 'Founder mobile telemetry heartbeat');
      writeLog('HEARTBEAT', res);
    });

    document.getElementById('cmdBtn').addEventListener('click', async () => {
      const res = await client.queueCommand('RUN_HEALTH_CHECK', 'JOZI_3D');
      writeLog('TOWER_COMMAND', res);
    });

    document.getElementById('mfgrBtn').addEventListener('click', async () => {
      const receiptId = `QW-V6-MFGR-${String(seq++).padStart(4, '0')}`;
      const res = await client.exportMfgrReceipt({
        receiptId,
        track: 'QW-V6-RD11-RD14',
        metrics: { salinityPpm: 1400, reserveFloorM3: 450, sci: 0.4 }
      });
      writeLog('MFGR_RECEIPT', res);
    });

    client.connectStream();
    const initial = await client.checkHealth();
    writeLog('BOOT_HEALTH', initial);
  </script>
</body>
</html>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <title>QUEBEC WORLD V6 | Master QR Code &amp; Print Cards (v6.0.0-demo1)</title>
  <style>
    :root {
      --bg: #07111d;
      --panel: #0d1d2c;
      --line: #23425a;
      --gold: #e9bd69;
      --cyan: #5bd5e8;
      --green: #62c69a;
      --text: #edf5fa;
      --muted: #9db1c1;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: radial-gradient(ellipse at 80% -10%, #17334b 0%, transparent 48%), var(--bg);
      color: var(--text);
      font: 14px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      padding: 18px;
    }
    .wrap { max-width: 1020px; margin: auto; }
    .panel {
      background: linear-gradient(160deg, #102338, #0b1927);
      border: 1px solid var(--line);
      border-radius: 14px;
      padding: 18px;
      margin-bottom: 16px;
    }
    h1 { margin: 0 0 6px; font-size: 19px; color: var(--gold); }
    p { margin: 0 0 12px; color: var(--muted); }
    .controls { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 10px; margin: 12px 0; }
    label { display: block; font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: var(--muted); }
    select, input {
      width: 100%;
      margin-top: 4px;
      padding: 9px 10px;
      border-radius: 9px;
      border: 1px solid var(--line);
      background: #081421;
      color: var(--text);
      font-family: ui-monospace, monospace;
      font-size: 12px;
    }
    .actions { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 12px; }
    button, a.btn {
      text-decoration: none;
      padding: 9px 14px;
      border-radius: 10px;
      border: 1px solid var(--line);
      background: #11263a;
      color: var(--text);
      font-weight: 700;
      font-size: 12px;
      cursor: pointer;
    }
    button.primary { background: var(--gold); border-color: var(--gold); color: #07111d; }
    .hero-qr {
      display: grid;
      grid-template-columns: auto 1fr;
      gap: 18px;
      align-items: center;
      background: #081421;
      border: 1px solid var(--line);
      border-radius: 12px;
      padding: 14px;
      margin-top: 14px;
    }
    .qr-box { background: #ffffff; padding: 8px; border-radius: 10px; display: inline-flex; }
    .meta code {
      display: block;
      background: #050c14;
      border: 1px solid var(--line);
      border-radius: 8px;
      padding: 8px 10px;
      color: var(--cyan);
      font-size: 12px;
      word-break: break-all;
      margin-top: 6px;
    }
    .sheet-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
      margin-top: 14px;
    }
    .store-card {
      background: #ffffff;
      color: #07111d;
      border: 2px solid #0d1d2c;
      border-radius: 12px;
      padding: 12px;
      text-align: center;
    }
    .store-card strong { display: block; font-size: 13px; letter-spacing: 0.04em; }
    .store-card small { display: block; font-size: 10px; color: #334e68; margin: 3px 0 8px; font-family: ui-monospace, monospace; }
    .store-card .mini-qr svg { width: 132px; height: 132px; }
    .store-card .foot { margin-top: 6px; font-size: 10px; font-weight: 700; color: #0d1d2c; }

    @media print {
      body { background: #ffffff; color: #000000; padding: 0; }
      .no-print { display: none !important; }
      .panel { border: none; background: #ffffff; padding: 0; }
      .sheet-grid { grid-template-columns: repeat(3, 1fr); gap: 10px; }
      .store-card { break-inside: avoid; border: 1.5px solid #000000; }
    }
  </style>
</head>
<body>
  <main class="wrap">
    <section class="panel no-print">
      <h1>V6 World Master QR Code — Zero-App Session Gating (v6.0.0-demo1)</h1>
      <p>ISO/IEC 18004 offline QR generator for Mobile, Smart TV, Laptop, Tablet &amp; Console onboarding over local Wi-Fi or mobile data (Entity K2026244798 · operating_demo: true).</p>

      <div class="controls">
        <div>
          <label for="baseUrlInput">Target Host / Local Wi-Fi URL</label>
          <input id="baseUrlInput" type="text" value="https://vumilegabelana-droid.github.io/Quebec-World-V6/" />
        </div>
        <div>
          <label for="deviceSelect">Device Target</label>
          <select id="deviceSelect">
            <option value="mobile">Mobile Browser (iOS / Android)</option>
            <option value="tv">Smart TV / Living Room Hub</option>
            <option value="console">Gaming Console Browser</option>
            <option value="tablet">Tablet / Kiosk Display</option>
            <option value="laptop">Laptop / Desktop Browser</option>
          </select>
        </div>
        <div>
          <label for="zoneSelect">District / Store Gate</label>
          <select id="zoneSelect">
            <option value="JOZI-HUB">Jozi Central Hub</option>
            <option value="SANDTON-01">Sandton Flagship Store</option>
            <option value="GLENDALE-02">Glendale Outfitters</option>
            <option value="DURBAN-03">Durban Coastal Apparel</option>
            <option value="JUPITER-FARM">Jupiter Farm Lab (TIA 1-44436)</option>
          </select>
        </div>
      </div>

      <div class="actions">
        <button class="primary" id="regenBtn" type="button">Regenerate Master QR &amp; 6-Up Sheet</button>
        <button id="downloadSvgBtn" type="button">Download Master QR (.svg)</button>
        <button id="printBtn" type="button">Print 6-Up Store Sheet</button>
        <a class="btn" href="./index.html">Back to Portal</a>
      </div>

      <div class="hero-qr">
        <div class="qr-box" id="heroQrMount"></div>
        <div class="meta">
          <strong style="color: var(--gold);">Active Session Gate Payload (Non-Settlement Demo)</strong>
          <code id="payloadOut"></code>
          <p style="margin-top: 8px; font-size: 12px;">Zero third-party app required. Scan opens the browser session directly with <strong style="color: var(--green);">operating_demo: true</strong> and <strong style="color: var(--green);">DISABLED_NON_SETTLEMENT: true</strong>.</p>
        </div>
      </div>
    </section>

    <section class="panel">
      <div class="no-print">
        <h1 style="font-size: 16px;">Printable 6-Up Store &amp; Device Counter Cards</h1>
        <p>Print on A4 or cut along card borders for counter stands, Smart TV pairing, and store entrances.</p>
      </div>
      <div class="sheet-grid" id="sixUpGrid"></div>
    </section>
  </main>

  <script type="module">
    import { renderQrSvg } from './src/qr-encoder.mjs';
    import { createAuditChain } from './src/audit-chain.mjs';
    import { DEMO_GUARDRAILS } from './src/demo-guardrails.mjs';

    const chain = createAuditChain();
    const baseUrlInput = document.getElementById('baseUrlInput');
    const deviceSelect = document.getElementById('deviceSelect');
    const zoneSelect = document.getElementById('zoneSelect');
    const heroQrMount = document.getElementById('heroQrMount');
    const payloadOut = document.getElementById('payloadOut');
    const sixUpGrid = document.getElementById('sixUpGrid');

    const CARD_PRESETS = [
      { title: 'JOZI CENTRAL HUB', device: 'mobile', zone: 'JOZI-HUB' },
      { title: 'SANDTON FLAGSHIP', device: 'mobile', zone: 'SANDTON-01' },
      { title: 'GLENDALE OUTFITTERS', device: 'tablet', zone: 'GLENDALE-02' },
      { title: 'DURBAN COASTAL', device: 'mobile', zone: 'DURBAN-03' },
      { title: 'SMART TV / LOUNGE', device: 'tv', zone: 'TV-HUB' },
      { title: 'JUPITER FARM LAB', device: 'laptop', zone: 'JUPITER-FARM' }
    ];

    let currentSvg = '';

    function buildGateUrl(base, device, zone) {
      const cleanBase = base.trim().replace(/\/+$/, '');
      return `${cleanBase}/world-3d.html?d=${encodeURIComponent(device)}&z=${encodeURIComponent(zone)}&m=demo1`;
    }

    function renderAll() {
      const url = buildGateUrl(baseUrlInput.value, deviceSelect.value, zoneSelect.value);
      const audit = chain.append('QR_GATE_RENDERED', {
        url,
        entityId: DEMO_GUARDRAILS.entityId,
        operating_demo: DEMO_GUARDRAILS.operating_demo
      });

      currentSvg = renderQrSvg(url, { scale: 6, label: `V6 Master QR (${zoneSelect.value})` });
      heroQrMount.innerHTML = currentSvg;
      payloadOut.textContent = `${url}  [audit:${audit.hash}]`;

      sixUpGrid.innerHTML = CARD_PRESETS.map((card) => {
        const cardUrl = buildGateUrl(baseUrlInput.value, card.device, card.zone);
        const svg = renderQrSvg(cardUrl, { scale: 4, label: card.title });
        return `
          <div class="store-card">
            <strong>${card.title}</strong>
            <small>GATE: ${card.zone} · ${card.device.toUpperCase()}</small>
            <div class="mini-qr">${svg}</div>
            <div class="foot">SCAN IN BROWSER · NO APP REQUIRED<br/>QUEBEC WORLD V6 (${DEMO_GUARDRAILS.version})</div>
          </div>
        `;
      }).join('');
    }

    document.getElementById('regenBtn').addEventListener('click', renderAll);
    deviceSelect.addEventListener('change', renderAll);
    zoneSelect.addEventListener('change', renderAll);
    document.getElementById('printBtn').addEventListener('click', () => window.print());

    document.getElementById('downloadSvgBtn').addEventListener('click', () => {
      const blob = new Blob([currentSvg], { type: 'image/svg+xml;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `quebec-world-v6-master-qr-${zoneSelect.value.toLowerCase()}.svg`;
      a.click();
      URL.revokeObjectURL(a.href);
    });

    renderAll();
  </script>
</body>
</html>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <title>QUEBEC WORLD V6 | Multi-Provider Sign-In &amp; Progress Sync (v6.0.0-demo1)</title>
  <style>
    :root {
      --bg: #07111d;
      --panel: #0d1d2c;
      --line: #23425a;
      --gold: #e9bd69;
      --cyan: #5bd5e8;
      --green: #62c69a;
      --amber: #f5b956;
      --text: #edf5fa;
      --muted: #9db1c1;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: radial-gradient(ellipse at 80% -10%, #17334b 0%, transparent 48%), var(--bg);
      color: var(--text);
      font: 14px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      padding: 18px;
    }
    .wrap { max-width: 980px; margin: auto; }
    .panel {
      background: linear-gradient(160deg, #102338, #0b1927);
      border: 1px solid var(--line);
      border-radius: 14px;
      padding: 18px;
      margin-bottom: 14px;
    }
    .top { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; }
    h1 { margin: 0; font-size: 18px; color: var(--gold); }
    p { margin: 6px 0 12px; color: var(--muted); }
    .pill {
      font-family: ui-monospace, monospace;
      font-size: 11px;
      padding: 4px 10px;
      border-radius: 999px;
      border: 1px solid var(--line);
      background: #081421;
      color: var(--green);
    }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 12px; margin-top: 12px; }
    .box {
      background: #081421;
      border: 1px solid var(--line);
      border-radius: 12px;
      padding: 12px;
    }
    .box h2 { margin: 0 0 6px; font-size: 14px; color: var(--cyan); }
    label { display: block; font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: var(--muted); margin-top: 8px; }
    input, select {
      width: 100%;
      margin-top: 4px;
      padding: 8px 10px;
      border-radius: 9px;
      border: 1px solid var(--line);
      background: #050c14;
      color: var(--text);
      font-family: ui-monospace, monospace;
      font-size: 12px;
    }
    .actions { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 12px; }
    button, a.btn {
      text-decoration: none;
      padding: 8px 13px;
      border-radius: 10px;
      border: 1px solid var(--line);
      background: #11263a;
      color: var(--text);
      font-weight: 700;
      font-size: 12px;
      cursor: pointer;
    }
    button.primary { background: var(--gold); border-color: var(--gold); color: #07111d; }
    button.cyan { background: rgba(91, 213, 232, 0.16); border-color: var(--cyan); color: #d6f7fd; }
    .meta { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 10px; margin-top: 12px; }
    .kv { background: #081421; border: 1px solid var(--line); border-radius: 10px; padding: 10px; }
    .kv small { display: block; font-size: 10px; text-transform: uppercase; color: var(--muted); }
    .kv strong { display: block; margin-top: 2px; font-family: ui-monospace, monospace; font-size: 12px; color: var(--gold); word-break: break-all; }
    pre {
      background: #050c14;
      border: 1px solid var(--line);
      border-radius: 10px;
      padding: 12px;
      font-size: 12px;
      color: var(--green);
      overflow-x: auto;
      margin: 10px 0 0;
    }
  </style>
</head>
<body>
  <main class="wrap">
    <section class="panel">
      <div class="top">
        <h1>Quebec World V6 • Multi-Provider Sign-In &amp; Progress Keying</h1>
        <span class="pill" id="guardPill">operating_demo: true · NON-SETTLEMENT</span>
      </div>
      <p>Map Guest/QR sessions, Passkeys, OIDC providers (Facebook, Google, Apple), Email, and TV/Console Device Codes to one canonical <code>playerId</code> with offline fallback and automatic guest progress merge.</p>

      <div class="meta">
        <div class="kv"><small>Active Canonical ID</small><strong id="idVal">guest:default</strong></div>
        <div class="kv"><small>Active Provider</small><strong id="provVal">guest</strong></div>
        <div class="kv"><small>Linked Providers</small><strong id="linksVal">guest</strong></div>
        <div class="kv"><small>Audit Head (FNV-1a)</small><strong id="auditVal">811c9dc5</strong></div>
      </div>

      <div class="actions">
        <a class="btn" href="./index.html">Portal</a>
        <a class="btn" href="./world-3d.html">3D Scene</a>
        <a class="btn" href="./master-qr.html">Master QR</a>
        <a class="btn" href="./founder-mobile.html">Telemetry Console</a>
      </div>
    </section>

    <section class="panel">
      <div class="grid">
        <div class="box">
          <h2>1. OIDC Social Sign-In (Facebook / Google / Apple)</h2>
          <label for="oidcIssuer">Provider</label>
          <select id="oidcIssuer">
            <option value="facebook">Facebook (OIDC)</option>
            <option value="google">Google (OIDC)</option>
            <option value="apple">Apple (OIDC)</option>
          </select>
          <label for="oidcSub">Provider Subject / Account ID</label>
          <input id="oidcSub" type="text" value="fb_demo_subject_01" />
          <div class="actions">
            <button class="primary" id="oidcBtn" type="button">Sign In &amp; Merge Guest</button>
          </div>
        </div>

        <div class="box">
          <h2>2. Email Registration / Lookup</h2>
          <label for="emailInput">Email Address (Normalized &amp; Digested)</label>
          <input id="emailInput" type="email" placeholder="player@example.org" value="player@example.org" />
          <div class="actions">
            <button class="cyan" id="emailBtn" type="button">Continue with Email</button>
          </div>
        </div>

        <div class="box">
          <h2>3. Passkey (WebAuthn) &amp; TV/Console Pairing</h2>
          <label for="passkeyInput">Passkey Credential ID</label>
          <input id="passkeyInput" type="text" value="pk_webauthn_demo_01" />
          <label for="pairInput">Smart TV / Console Pairing Code</label>
          <input id="pairInput" type="text" value="TV-JOZI-88" />
          <div class="actions">
            <button id="passkeyBtn" type="button">Sign In Passkey</button>
            <button id="pairBtn" type="button">Pair TV / Console</button>
          </div>
        </div>
      </div>

      <div class="actions">
        <button class="primary" id="saveSampleBtn" type="button">Save Sample Scene Checkpoint</button>
        <button id="reloadEnvBtn" type="button">Load Active Progress Envelope</button>
      </div>

      <pre id="outBox">Ready.</pre>
    </section>
  </main>

  <script type="module">
    import { createGatewayClient } from './src/gateway-client.mjs';

    const client = createGatewayClient();
    const idVal = document.getElementById('idVal');
    const provVal = document.getElementById('provVal');
    const linksVal = document.getElementById('linksVal');
    const auditVal = document.getElementById('auditVal');
    const outBox = document.getElementById('outBox');

    function refreshHeader() {
      const id = client.getIdentity();
      idVal.textContent = id.canonicalId;
      provVal.textContent = id.provider;
      linksVal.textContent = (id.linkedProviders || [id.provider]).join(', ');
      auditVal.textContent = client.getAuditHead();
    }

    function show(label, payload) {
      refreshHeader();
      outBox.textContent = JSON.stringify({ event: label, auditHead: client.getAuditHead(), payload }, null, 2);
    }

    document.getElementById('oidcBtn').addEventListener('click', async () => {
      const res = await client.signInWithProvider({
        oidcIssuer: document.getElementById('oidcIssuer').value,
        oidcSubject: document.getElementById('oidcSub').value
      });
      show('OIDC_SIGN_IN', res);
    });

    document.getElementById('emailBtn').addEventListener('click', async () => {
      const res = await client.signInWithProvider({
        email: document.getElementById('emailInput').value
      });
      show('EMAIL_SIGN_IN', res);
    });

    document.getElementById('passkeyBtn').addEventListener('click', async () => {
      const res = await client.signInWithProvider({
        passkeyCredentialId: document.getElementById('passkeyInput').value
      });
      show('PASSKEY_SIGN_IN', res);
    });

    document.getElementById('pairBtn').addEventListener('click', async () => {
      const res = await client.signInWithProvider({
        devicePairCode: document.getElementById('pairInput').value,
        device: 'tv'
      });
      show('DEVICE_PAIR_SIGN_IN', res);
    });

    document.getElementById('saveSampleBtn').addEventListener('click', async () => {
      const current = client.loadProgress();
      const prevSteps = Number(current.sceneState?.steps || 0);
      const prevCredits = Number(current.sceneState?.demoCredits || 0);
      const res = await client.saveProgress({
        x: Number((Number(current.sceneState?.x || 0) + 1.5).toFixed(1)),
        z: Number((Number(current.sceneState?.z || 0) - 0.5).toFixed(1)),
        steps: prevSteps + 12,
        demoCredits: prevCredits + 50
      });
      show('PROGRESS_SAVED', res);
    });

    document.getElementById('reloadEnvBtn').addEventListener('click', () => {
      const env = client.loadProgress();
      show('PROGRESS_LOADED', env);
    });

    refreshHeader();
    show('ACTIVE_SESSION_INIT', { identity: client.getIdentity(), progress: client.loadProgress() });
  </script>
</body>
</html>
node scripts/check-all.mjs
git status
git add .
git commit -m "feat(v6): add multi-provider sign-in, progress sync & verification suite (v6.0.0-demo1)"

<!DOCTYPE html>
<html lang="en" class="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Quebec World V6 — Master Home Hub (Entity K2026244798)</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js" onerror="window.__THREE_LOAD_FAILED__ = true;"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <script>
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          fontFamily: {
            sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
            mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
          },
          colors: {
            space: '#060b16',
            panel: '#0f172a',
            panelAlt: '#1e293b',
            skyAccent: '#38bdf8',
            emeraldAccent: '#10b981',
          },
        },
      },
    };
  </script>
  <style>
    * {
      box-sizing: border-box;
    }
    html, body {
      margin: 0;
      padding: 0;
      background-color: #060b16;
      color: #f8fafc;
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
      overflow-x: hidden;
    }
    .font-mono {
      font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
    }
    /* Custom subtle dark scrollbars */
    ::-webkit-scrollbar {
      width: 7px;
      height: 7px;
    }
    ::-webkit-scrollbar-track {
      background: rgba(15, 23, 42, 0.65);
      border-radius: 9999px;
    }
    ::-webkit-scrollbar-thumb {
      background: rgba(148, 163, 184, 0.28);
      border-radius: 9999px;
    }
    ::-webkit-scrollbar-thumb:hover {
      background: rgba(56, 189, 248, 0.5);
    }
    /* Subtle grid background & radar pulse */
    .hub-grid-bg {
      background-image:
        radial-gradient(circle at 18% 12%, rgba(56, 189, 248, 0.11), transparent 36%),
        radial-gradient(circle at 82% 16%, rgba(16, 185, 129, 0.09), transparent 34%),
        linear-gradient(to right, rgba(30, 41, 59, 0.34) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(30, 41, 59, 0.34) 1px, transparent 1px);
      background-size: 100% 100%, 100% 100%, 44px 44px, 44px 44px;
    }
    @keyframes pulseDot {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.45; transform: scale(0.85); }
    }
    .pulse-dot {
      animation: pulseDot 2s infinite ease-in-out;
    }
    #scene-canvas-host {
      width: 100%;
      height: 100%;
      position: relative;
    }
    #scene-canvas-host canvas {
      display: block;
      width: 100%;
      height: 100%;
    }
  </style>
</head>
<body class="hub-grid-bg min-h-screen text-slate-100 antialiased selection:bg-sky-400/30 selection:text-sky-200">
  <!-- App Shell -->
  <div id="app" class="min-h-screen flex flex-col">

    <!-- 1. TOP STATUS HEADER -->
    <header class="sticky top-0 z-30 border-b border-slate-800/90 bg-[#060b16]/90 backdrop-blur-xl">
      <div class="max-w-[1600px] mx-auto px-3 sm:px-6 py-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <!-- Brand & Mode Badge -->
        <div class="flex flex-wrap items-center justify-between sm:justify-start gap-2.5 sm:gap-3">
          <div class="flex items-center gap-2.5">
            <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-400/20 via-[#0f172a] to-emerald-400/20 border border-sky-400/40 flex items-center justify-center shadow-[0_0_20px_rgba(56,189,248,0.18)]">
              <svg class="w-5 h-5 text-sky-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(-18 12 12)" />
                <circle cx="12" cy="12" r="2.2" class="fill-emerald-400 text-emerald-400" />
              </svg>
            </div>
            <div>
              <div class="flex items-center gap-2 flex-wrap">
                <h1 class="text-sm sm:text-base font-extrabold tracking-wider text-white uppercase">
                  QUEBEC WORLD V6 — MASTER HOME HUB
                </h1>
                <span class="hidden sm:inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-mono bg-slate-800/90 text-slate-300 border border-slate-700">
                  ENTITY K2026244798
                </span>
              </div>
              <p class="text-[11px] sm:text-xs text-slate-400 font-mono">
                Command Console &bull; Branch: <span class="text-sky-400">main</span> &bull; Release <span class="text-emerald-400">v6.0.0-demo1</span>
              </p>
            </div>
          </div>

          <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold bg-amber-500/10 text-amber-300 border border-amber-400/35">
            <span class="w-2 h-2 rounded-full bg-amber-400 pulse-dot"></span>
            DEMO MODE — NON-SETTLEMENT
          </span>
        </div>

        <!-- Search Filter & Live Clock -->
        <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3">
          <div class="relative flex-1 sm:w-72 md:w-80">
            <svg class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              id="module-search"
              type="search"
              placeholder="Filter modules, districts, QbC, RD11-RD19..."
              aria-label="Filter modules across Quebec World V6"
              class="w-full pl-9 pr-8 py-2 rounded-xl bg-[#0f172a] border border-slate-700/80 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20 transition"
            />
            <button
              id="clear-search-btn"
              type="button"
              title="Clear search"
              class="hidden absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs px-1"
            >
              &times;
            </button>
          </div>

          <div class="flex items-center justify-between sm:justify-end gap-2 px-3 py-2 rounded-xl bg-[#0f172a] border border-slate-800 font-mono text-xs shrink-0">
            <span class="inline-flex items-center gap-1.5 text-emerald-400">
              <span class="w-2 h-2 rounded-full bg-emerald-400 pulse-dot"></span>
              SYS ONLINE
            </span>
            <span class="text-slate-600">|</span>
            <span id="live-clock" class="text-slate-200 font-semibold tabular-nums">--:--:-- SAST</span>
          </div>
        </div>
      </div>
    </header>

    <!-- MAIN WORKSPACE -->
    <main class="flex-1 max-w-[1600px] w-full mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-5 sm:space-y-6">

      <!-- 2. SUMMARY TELEMETRY STRIP -->
      <section aria-label="System Telemetry Summary" class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        <!-- Card 1: Active 3D Worlds & Districts -->
        <div class="rounded-2xl bg-[#0f172a]/90 border border-slate-800 hover:border-sky-400/40 p-4 transition shadow-lg">
          <div class="flex items-center justify-between gap-2 mb-2">
            <span class="text-[11px] font-mono uppercase tracking-wider text-slate-400">3D Worlds &amp; Districts</span>
            <span class="px-2 py-0.5 rounded-md text-[11px] font-mono bg-sky-400/10 text-sky-300 border border-sky-400/25">7 SECTORS</span>
          </div>
          <div class="flex items-baseline justify-between gap-2">
            <p class="text-xl sm:text-2xl font-extrabold text-white font-mono">Jozi &bull; 10/54 Isl &bull; Mars</p>
            <span class="text-xs font-mono text-emerald-400">+Milky Way</span>
          </div>
          <p class="mt-1.5 text-xs text-slate-400 leading-relaxed">
            JHB CBD, Sandton, Glendale, Durban, 10/54-island archipelagos, Mars outpost &amp; Milky Way orbital lanes.
          </p>
        </div>

        <!-- Card 2: Active NPC Crews & Transport Fleet -->
        <div class="rounded-2xl bg-[#0f172a]/90 border border-slate-800 hover:border-emerald-400/40 p-4 transition shadow-lg">
          <div class="flex items-center justify-between gap-2 mb-2">
            <span class="text-[11px] font-mono uppercase tracking-wider text-slate-400">NPC Crews &amp; Fleet</span>
            <span class="px-2 py-0.5 rounded-md text-[11px] font-mono bg-emerald-400/10 text-emerald-300 border border-emerald-400/25">MULTI-TRANSPORT</span>
          </div>
          <div class="flex items-baseline justify-between gap-2">
            <p id="telemetry-npc" class="text-xl sm:text-2xl font-extrabold text-white font-mono tabular-nums">1,428 NPCs</p>
            <span id="telemetry-fleet" class="text-xs font-mono text-sky-400 tabular-nums">86 Fleet Units</span>
          </div>
          <p class="mt-1.5 text-xs text-slate-400 leading-relaxed">
            Land vehicles, boats, planes, rockets, tunnel-boring machines (TBMs) &amp; Smart TV stereo nodes.
          </p>
        </div>

        <!-- Card 3: Quebec Bank V6 Ledger -->
        <div class="rounded-2xl bg-[#0f172a]/90 border border-slate-800 hover:border-sky-400/40 p-4 transition shadow-lg">
          <div class="flex items-center justify-between gap-2 mb-2">
            <span class="text-[11px] font-mono uppercase tracking-wider text-slate-400">Quebec Bank V6 (Demo)</span>
            <span class="px-2 py-0.5 rounded-md text-[11px] font-mono bg-emerald-400/10 text-emerald-300 border border-emerald-400/25">10 COMMODITIES</span>
          </div>
          <div class="flex items-baseline justify-between gap-2">
            <p id="telemetry-qbc" class="text-xl sm:text-2xl font-extrabold text-emerald-400 font-mono tabular-nums">84,250.00 QbC</p>
            <span id="telemetry-fx" class="text-xs font-mono text-slate-300 tabular-nums">R 18.40 / $1.00</span>
          </div>
          <p class="mt-1.5 text-xs text-slate-400 leading-relaxed">
            Virtual credits + <span class="text-slate-200 font-mono">ZAR</span>/<span class="text-slate-200 font-mono">USD</span> non-settlement ledger, mining nodes, tax &amp; FX sim.
          </p>
        </div>

        <!-- Card 4: Gateway & Release Status -->
        <div class="rounded-2xl bg-[#0f172a]/90 border border-slate-800 hover:border-sky-400/40 p-4 transition shadow-lg">
          <div class="flex items-center justify-between gap-2 mb-2">
            <span class="text-[11px] font-mono uppercase tracking-wider text-slate-400">Gateway &amp; Build</span>
            <span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-mono bg-sky-400/10 text-sky-300 border border-sky-400/25">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              v6.0.0-demo1
            </span>
          </div>
          <div class="flex items-baseline justify-between gap-2">
            <p class="text-lg sm:text-xl font-extrabold text-sky-400 font-mono truncate">127.0.0.1:8787</p>
            <span id="telemetry-ping" class="text-xs font-mono text-emerald-400 tabular-nums">14 ms</span>
          </div>
          <p class="mt-1.5 text-xs text-slate-400 leading-relaxed">
            Local command gateway + GitHub Pages (<span class="font-mono text-slate-300">main</span>) &bull; Entity K2026244798.
          </p>
        </div>
      </section>

      <!-- 3. INTERACTIVE 3D PREVIEW CANVAS + QUICK COMMAND BAR -->
      <section aria-label="Interactive 3D Command Skyline Preview" class="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <!-- 3D Viewport (8 cols on xl) -->
        <div class="xl:col-span-8 rounded-2xl bg-[#0f172a] border border-slate-800 overflow-hidden flex flex-col shadow-xl">
          <div class="px-4 py-3 border-b border-slate-800/90 bg-[#0f172a] flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <span class="w-2.5 h-2.5 rounded-full bg-sky-400"></span>
              <h2 class="text-xs sm:text-sm font-bold uppercase tracking-wider text-white">
                3D Command Skyline &amp; Orbital Grid
              </h2>
              <span id="renderer-badge" class="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-sky-300 border border-slate-700">
                Three.js r128
              </span>
            </div>

            <!-- Camera Angle Presets & Playback Controls -->
            <div class="flex flex-wrap items-center gap-1.5">
              <button type="button" data-cam="overview" class="cam-preset-btn px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold bg-sky-400/20 text-sky-300 border border-sky-400/40 transition">
                Orbit
              </button>
              <button type="button" data-cam="skyline" class="cam-preset-btn px-2.5 py-1 rounded-lg text-[11px] font-mono bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition">
                Skyline
              </button>
              <button type="button" data-cam="orbital" class="cam-preset-btn px-2.5 py-1 rounded-lg text-[11px] font-mono bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition">
                Orbital Top
              </button>
              <button id="toggle-3d-btn" type="button" class="px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-400/35 transition">
                Pause
              </button>
              <button id="reset-3d-btn" type="button" class="px-2.5 py-1 rounded-lg text-[11px] font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition">
                Reset
              </button>
            </div>
          </div>

          <!-- Canvas Container -->
          <div class="relative h-[300px] sm:h-[360px] lg:h-[390px] w-full bg-[#060b16]">
            <div id="scene-canvas-host" title="Drag to orbit view"></div>

            <!-- Top-left HUD Overlay -->
            <div class="pointer-events-none absolute top-3 left-3 flex flex-col gap-1.5">
              <div class="px-2.5 py-1 rounded-lg bg-[#060b16]/80 backdrop-blur border border-slate-800/90 text-[11px] font-mono text-slate-300">
                SECTOR: <span id="hud-sector" class="text-sky-400 font-semibold">JOZI-PRIME / ORBITAL RING</span>
              </div>
              <div class="px-2.5 py-1 rounded-lg bg-[#060b16]/80 backdrop-blur border border-slate-800/90 text-[11px] font-mono text-slate-400">
                Drag canvas to pan/orbit &bull; Presets snap camera
              </div>
            </div>

            <!-- Bottom-right HUD Overlay -->
            <div class="pointer-events-none absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-[#060b16]/80 backdrop-blur border border-slate-800/90 text-[11px] font-mono text-emerald-400">
              GRID: 64x64km &bull; BEACONS: 24 ACTIVE
            </div>
          </div>
        </div>

        <!-- Quick Sector & Deployment Command Panel (4 cols on xl) -->
        <div class="xl:col-span-4 rounded-2xl bg-[#0f172a] border border-slate-800 p-4 flex flex-col justify-between gap-4 shadow-xl">
          <div class="space-y-4">
            <div class="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h2 class="text-xs sm:text-sm font-bold uppercase tracking-wider text-white">
                  Command &amp; Release Dispatch
                </h2>
                <p class="text-xs text-slate-400 mt-0.5">Quick jump into flagship modules or Git <span class="font-mono text-sky-400">main</span> workflow.</p>
              </div>
              <span class="px-2 py-1 rounded-md text-[10px] font-mono uppercase bg-sky-400/10 text-sky-300 border border-sky-400/30">
                HUB v6
              </span>
            </div>

            <!-- Flagship Direct Launchers -->
            <div class="space-y-2">
              <div class="text-[11px] font-mono uppercase tracking-wider text-slate-400">Priority Modules</div>

              <button
                type="button"
                data-open-module="multi-transport-tv"
                class="quick-launch-btn w-full text-left p-3 rounded-xl bg-[#1e293b]/70 hover:bg-[#1e293b] border border-slate-700/80 hover:border-sky-400/50 transition group"
              >
                <div class="flex items-center justify-between">
                  <span class="text-xs sm:text-sm font-bold text-white group-hover:text-sky-300 transition">
                    Multi-Transport Fleet &amp; Smart TV Hub
                  </span>
                  <span class="text-xs font-mono text-sky-400">&rarr;</span>
                </div>
                <p class="text-[11px] font-mono text-slate-400 mt-1 truncate">
                  ./smart-tv-multi-transport-stereo.html
                </p>
              </button>

              <button
                type="button"
                data-open-module="quebec-bank-v6"
                class="quick-launch-btn w-full text-left p-3 rounded-xl bg-[#1e293b]/70 hover:bg-[#1e293b] border border-slate-700/80 hover:border-emerald-400/50 transition group"
              >
                <div class="flex items-center justify-between">
                  <span class="text-xs sm:text-sm font-bold text-white group-hover:text-emerald-300 transition">
                    Quebec Bank V6 &amp; Quebec Pay
                  </span>
                  <span class="text-xs font-mono text-emerald-400">&rarr;</span>
                </div>
                <p class="text-[11px] font-mono text-slate-400 mt-1">
                  QbC Credits &bull; ZAR/USD Demo &bull; 10 Commodities
                </p>
              </button>

              <button
                type="button"
                data-open-module="master-qr-governance"
                class="quick-launch-btn w-full text-left p-3 rounded-xl bg-[#1e293b]/70 hover:bg-[#1e293b] border border-slate-700/80 hover:border-sky-400/50 transition group"
              >
                <div class="flex items-center justify-between">
                  <span class="text-xs sm:text-sm font-bold text-white group-hover:text-sky-300 transition">
                    V6 Master QR Access &amp; Governance
                  </span>
                  <span class="text-xs font-mono text-sky-400">&rarr;</span>
                </div>
                <p class="text-[11px] font-mono text-slate-400 mt-1">
                  Entity K2026244798 &bull; Zero-App QR &bull; Compliance
                </p>
              </button>
            </div>

            <!-- Live Demo Telemetry Switch -->
            <div class="p-3 rounded-xl bg-[#060b16]/80 border border-slate-800 space-y-2">
              <div class="flex items-center justify-between">
                <span class="text-xs font-semibold text-slate-200">Live Telemetry Pulse</span>
                <button
                  id="telemetry-pulse-toggle"
                  type="button"
                  class="px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-400/35 hover:bg-emerald-500/25 transition"
                >
                  ACTIVE
                </button>
              </div>
              <p class="text-[11px] text-slate-400">
                Simulates NPC movements, QbC demo ledger updates, and gateway latency (`127.0.0.1:8787`) without real settlement.
              </p>
            </div>
          </div>

          <!-- Bottom Gateway / Branch Bar -->
          <div class="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-400">
            <span>REPO: <strong class="text-slate-200">Quebec-World-V6</strong></span>
            <button id="open-git-helper-btn" type="button" class="text-sky-400 hover:text-sky-300 underline underline-offset-2">
              main push guide
            </button>
          </div>
        </div>
      </section>

      <!-- 4. CATEGORY FILTER TABS & MODULE LAUNCHER GRID -->
      <section aria-label="Quebec World V6 Ecosystem Modules" class="space-y-4">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h2 class="text-base sm:text-lg font-extrabold tracking-tight text-white">
              Ecosystem Command Modules
            </h2>
            <p class="text-xs sm:text-sm text-slate-400">
              Select any module card to inspect route paths, copy launch/Git snippets, or adjust demo telemetry states.
            </p>
          </div>

          <!-- Category Filter Pills -->
          <div id="category-tabs" class="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            <button type="button" data-category="all" class="cat-tab px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-sky-400 text-slate-950 shrink-0 transition">
              All Modules (<span id="count-all">7</span>)
            </button>
            <button type="button" data-category="worlds" class="cat-tab px-3 py-1.5 rounded-xl text-xs font-mono bg-[#0f172a] hover:bg-[#1e293b] text-slate-300 border border-slate-800 shrink-0 transition">
              3D Worlds
            </button>
            <button type="button" data-category="transport" class="cat-tab px-3 py-1.5 rounded-xl text-xs font-mono bg-[#0f172a] hover:bg-[#1e293b] text-slate-300 border border-slate-800 shrink-0 transition">
              Transport &amp; TV
            </button>
            <button type="button" data-category="commerce" class="cat-tab px-3 py-1.5 rounded-xl text-xs font-mono bg-[#0f172a] hover:bg-[#1e293b] text-slate-300 border border-slate-800 shrink-0 transition">
              Storefronts &amp; Bank
            </button>
            <button type="button" data-category="rnd" class="cat-tab px-3 py-1.5 rounded-xl text-xs font-mono bg-[#0f172a] hover:bg-[#1e293b] text-slate-300 border border-slate-800 shrink-0 transition">
              R&amp;D, OS &amp; QR
            </button>
          </div>
        </div>

        <!-- Module Cards Grid -->
        <div id="modules-grid" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          <!-- Populated dynamically via JS from structured module definitions -->
        </div>

        <!-- Empty Search State -->
        <div id="empty-modules-state" class="hidden rounded-2xl bg-[#0f172a] border border-slate-800 p-8 text-center space-y-2">
          <p class="text-sm font-semibold text-white">No modules match your current filter</p>
          <p class="text-xs text-slate-400">Try clearing the search box or switching back to All Modules.</p>
          <button id="reset-filters-btn" type="button" class="mt-2 px-4 py-2 rounded-xl text-xs font-mono font-semibold bg-sky-400/20 text-sky-300 border border-sky-400/40 hover:bg-sky-400/30 transition">
            Reset Filters
          </button>
        </div>
      </section>
    </main>

    <!-- FOOTER -->
    <footer class="border-t border-slate-800/90 bg-[#060b16]/95 mt-8">
      <div class="max-w-[1600px] mx-auto px-3 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400 font-mono">
        <div>
          QUEBEC WORLD V6 &bull; Entity <span class="text-slate-200">K2026244798</span> &bull; <span class="text-amber-300">DEMO MODE — NON-SETTLEMENT</span>
        </div>
        <div>
          Gateway <span class="text-sky-400">127.0.0.1:8787</span> &bull; Build <span class="text-emerald-400">v6.0.0-demo1</span>
        </div>
      </div>
    </footer>
  </div>

  <!-- 5. INTERACTIVE MODULE DETAIL / LAUNCH MODAL & DRAWER -->
  <div id="module-modal-backdrop" class="fixed inset-0 z-50 hidden bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4" role="dialog" aria-modal="true" aria-labelledby="modal-title">
    <div id="module-modal-panel" class="w-full sm:max-w-2xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-[#0f172a] border border-slate-700/90 shadow-2xl p-5 sm:p-6 space-y-5">
      <!-- Modal Header -->
      <div class="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
        <div class="space-y-1">
          <div class="flex items-center gap-2 flex-wrap">
            <span id="modal-code" class="px-2 py-0.5 rounded-md text-[11px] font-mono font-semibold bg-sky-400/15 text-sky-300 border border-sky-400/30">
              MOD-01
            </span>
            <span id="modal-status-badge" class="px-2 py-0.5 rounded-md text-[11px] font-mono font-semibold bg-emerald-400/15 text-emerald-300 border border-emerald-400/30">
              DEMO ACTIVE
            </span>
          </div>
          <h3 id="modal-title" class="text-lg sm:text-xl font-extrabold text-white">Module Title</h3>
          <p id="modal-subtitle" class="text-xs sm:text-sm text-slate-400">Module subtitle</p>
        </div>

        <button
          id="close-modal-btn"
          type="button"
          aria-label="Close module inspector"
          class="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center text-lg shrink-0 transition"
        >
          &times;
        </button>
      </div>

      <!-- Modal Body -->
      <div class="space-y-4">
        <p id="modal-description" class="text-xs sm:text-sm text-slate-300 leading-relaxed"></p>

        <!-- Route & Gateway Targets -->
        <div class="rounded-xl bg-[#060b16] border border-slate-800 p-3.5 space-y-2">
          <div class="flex items-center justify-between">
            <span class="text-[11px] font-mono uppercase tracking-wider text-slate-400">Target Route / Entrypoint</span>
            <button id="copy-route-btn" type="button" class="text-[11px] font-mono text-sky-400 hover:text-sky-300">
              Copy Route
            </button>
          </div>
          <code id="modal-route" class="block text-xs sm:text-sm font-mono text-emerald-400 break-all">
            ./smart-tv-multi-transport-stereo.html
          </code>
          <p id="modal-gateway-note" class="text-[11px] font-mono text-slate-400"></p>
        </div>

        <!-- Highlights / Sub-systems -->
        <div>
          <h4 class="text-xs font-mono uppercase tracking-wider text-slate-400 mb-2">Included Sub-Systems &amp; Telemetry</h4>
          <ul id="modal-highlights" class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-200"></ul>
        </div>

        <!-- Live Demo Telemetry State Toggle inside Modal -->
        <div class="rounded-xl bg-[#1e293b]/65 border border-slate-700/70 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div class="text-xs font-bold text-white">Module Demo Telemetry State</div>
            <div id="modal-state-desc" class="text-[11px] text-slate-400 mt-0.5">
              Toggle between Online Demo and Standby Simulation for this module.
            </div>
          </div>
          <button
            id="modal-toggle-state-btn"
            type="button"
            class="px-3.5 py-2 rounded-xl text-xs font-mono font-semibold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-400/40 shrink-0 transition"
          >
            Toggle State
          </button>
        </div>

        <!-- Launch Snippet & GitHub main Push Helper -->
        <div class="rounded-xl bg-[#060b16] border border-slate-800 p-3.5 space-y-2">
          <div class="flex items-center justify-between">
            <span class="text-[11px] font-mono uppercase tracking-wider text-slate-400">Launch / GitHub `main` Snippet</span>
            <button id="copy-snippet-btn" type="button" class="text-[11px] font-mono text-sky-400 hover:text-sky-300">
              Copy Snippet
            </button>
          </div>
          <pre id="modal-snippet" class="text-[11px] font-mono text-slate-300 overflow-x-auto p-2.5 rounded-lg bg-[#0f172a] border border-slate-800/80 whitespace-pre-wrap"></pre>
        </div>
      </div>

      <!-- Modal Footer Actions -->
      <div class="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
        <span id="modal-toast" class="text-xs font-mono text-emerald-400 h-4"></span>
        <div class="flex items-center gap-2">
          <button id="modal-close-secondary" type="button" class="px-4 py-2 rounded-xl text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition">
            Close
          </button>
          <a
            id="modal-launch-link"
            href="#smart-tv-multi-transport-stereo.html"
            class="px-4 py-2 rounded-xl text-xs font-mono font-bold bg-sky-400 hover:bg-sky-300 text-slate-950 transition shadow-[0_0_20px_rgba(56,189,248,0.25)]"
          >
            Open Target Route &rarr;
          </a>
        </div>
      </div>
    </div>
  </div>

  <!-- APPLICATION SCRIPT -->
  <script>
    (function () {
      'use strict';

      // =========================================================================
      // 1. ECOSYSTEM MODULE REGISTRY
      // =========================================================================
      const MODULES = [
        {
          id: 'open-world-districts',
          code: 'MOD-01',
          category: 'worlds',
          title: '3D Open World & Districts',
          subtitle: 'Jozi CBD, Sandton, Glendale, Durban, 10/54-Island Archipelagos, Mars & Milky Way',
          badge: '7 SECTORS',
          accent: 'sky',
          route: './districts/jozi-mars-hub.html',
          gatewayNote: 'Gateway 127.0.0.1:8787/v6/worlds • Demo spatial streaming (non-settlement)',
          description:
            'Unified spatial command index spanning Johannesburg CBD, Sandton, Glendale, and Durban alongside 10/54-island archipelagos, Mars surface bases, and Milky Way orbital corridors.',
          highlights: [
            'Johannesburg CBD & Sandton skyline grids',
            'Glendale & Durban coastal districts',
            '10/54-Island Archipelagos sector map',
            'Mars colony & Milky Way transit lanes',
          ],
          snippet:
            '# Verify world district files on main before pushing\ngit status -s\ngit add .\ngit commit -m "feat(v6): update 3D open world and district hub"\ngit push origin main',
        },
        {
          id: 'multi-transport-tv',
          code: 'MOD-02',
          category: 'transport',
          title: 'Multi-Transport Fleet & Smart TV Hub',
          subtitle: 'Land, Boats, Planes, Rockets, Tunnel-Boring Machines & Smart TV Stereo',
          badge: 'FLAGSHIP .HTML',
          accent: 'emerald',
          route: './smart-tv-multi-transport-stereo.html',
          gatewayNote: 'Dedicated root page • Three.js r128 + multi-transport telemetry',
          description:
            'Command launcher for land vehicles, boats, aircraft, orbital rockets, tunnel-boring machines (TBMs), and the 3D Smart TV stereo audio/visual stage.',
          highlights: [
            'Land, marine boats, planes & rockets',
            'Tunnel-Boring Machines (TBM) depth feed',
            '3D Smart TV & multi-transport stereo',
            'Standalone route: ./smart-tv-multi-transport-stereo.html',
          ],
          snippet:
            '# Publish standalone Smart TV & Multi-Transport page from main\ngit add smart-tv-multi-transport-stereo.html README.md\ngit commit -m "feat(transport): add smart-tv-multi-transport-stereo.html"\ngit push origin main',
        },
        {
          id: 'fashion-storefronts-2026',
          code: 'MOD-03',
          category: 'commerce',
          title: '5 Themed Fashion & Apparel Storefronts',
          subtitle: '2026 Storefront Showcase • Virtual Try-On & Demo QbC Cart',
          badge: '5 STOREFRONTS',
          accent: 'sky',
          route: './storefronts/fashion-2026-hub.html',
          gatewayNote: 'Demo catalog mode • Non-settlement QbC / ZAR / USD preview pricing',
          description:
            'Five curated 2026 themed apparel and street/orbital fashion storefronts integrated with Quebec World V6 districts and demo virtual credit previews.',
          highlights: [
            '5 distinct 2026 themed fashion houses',
            'District-linked showroom previews',
            'Demo QbC / ZAR / USD price tags',
            'Zero-settlement catalog simulation',
          ],
          snippet:
            '# Preview or serve storefront showcase locally on gateway port\n# Gateway target: http://127.0.0.1:8787/storefronts/fashion-2026-hub.html',
        },
        {
          id: 'quebec-bank-v6',
          code: 'MOD-04',
          category: 'commerce',
          title: 'Quebec Bank V6 & Quebec Pay',
          subtitle: 'QbC Virtual Credits, ZAR/USD Demo Ledger, 10 Commodities & Tax/FX Sim',
          badge: 'DEMO LEDGER',
          accent: 'emerald',
          route: './bank/quebec-bank-v6.html',
          gatewayNote: 'NON-SETTLEMENT DEMO • QbC virtual credits + ZAR/USD FX & tax model',
          description:
            'Simulation ledger for Quebec Bank V6 and Quebec Pay featuring QbC virtual credits, ZAR/USD display conversion, 10 commodity mining nodes, and tax/FX scenario modeling.',
          highlights: [
            'QbC virtual credits & Quebec Pay flow',
            'ZAR / USD non-settlement demo ledger',
            '10-commodity mining node yields',
            'Interactive tax & FX rate simulator',
          ],
          snippet:
            '# Quebec Bank V6 Demo Guardrail\n# Mode: DEMO MODE — NON-SETTLEMENT\n# Virtual Unit: QbC | Reference Display: ZAR / USD',
        },
        {
          id: 'rnd-robotics-sky',
          code: 'MOD-05',
          category: 'rnd',
          title: 'R&D Robotics & Sky Technology Centre',
          subtitle: 'QW-V6-RD11 to QW-V6-RD19, OceanSort AI-01, RiverGuard AI & Microgrid Battery 29',
          badge: 'RD11–RD19',
          accent: 'sky',
          route: './rnd/robotics-sky-centre.html',
          gatewayNote: 'R&D Telemetry • OceanSort AI-01, RiverGuard AI & Battery 29',
          description:
            'Engineering and sky-tech lab index covering units QW-V6-RD11 through QW-V6-RD19, OceanSort AI-01 marine sorting, RiverGuard AI telemetry, and Microgrid Battery 29.',
          highlights: [
            'Units QW-V6-RD11 through QW-V6-RD19',
            'OceanSort AI-01 & RiverGuard AI',
            'Microgrid & Battery 29 storage telemetry',
            'Sky & autonomous field test bench',
          ],
          snippet:
            '# Inspect R&D telemetry units QW-V6-RD11 .. QW-V6-RD19\n# Subsystems: OceanSort AI-01, RiverGuard AI, Microgrid Battery 29',
        },
        {
          id: 'founder-mobile-os',
          code: 'MOD-06',
          category: 'rnd',
          title: 'Founder Mobile OS & Telemetry Console',
          subtitle: '12-Camera Wall, Live Audit Log & Snapshot Export',
          badge: '12-CAM WALL',
          accent: 'emerald',
          route: './console/founder-mobile-os.html',
          gatewayNote: 'Gateway 127.0.0.1:8787 • Audit log & JSON/telemetry snapshot export',
          description:
            'Mobile-first founder command interface providing a 12-camera telemetry wall, real-time event audit log, and one-click diagnostic snapshot export.',
          highlights: [
            '12-camera live sector wall layout',
            'Chronological command audit log',
            'Telemetry & state snapshot export',
            'Responsive mobile & desktop controls',
          ],
          snippet:
            '# Export local telemetry snapshot from gateway v6.0.0-demo1\n# Endpoint: http://127.0.0.1:8787/api/v6/snapshot',
        },
        {
          id: 'master-qr-governance',
          code: 'MOD-07',
          category: 'rnd',
          title: 'V6 World Master QR Access & Governance',
          subtitle: 'Zero-App QR Launch, Entity K2026244798 Compliance & TIA/Bank/Insurer Status',
          badge: 'K2026244798',
          accent: 'sky',
          route: './governance/master-qr-access.html',
          gatewayNote: 'Entity K2026244798 • Zero-app QR launch & partner compliance matrix',
          description:
            'Master QR entry pass and governance registry for Entity K2026244798, detailing zero-app browser QR launch paths and TIA, banking, and insurer readiness badges.',
          highlights: [
            'Zero-app browser QR deep-link launch',
            'Entity K2026244798 governance record',
            'TIA, banking & insurer status checks',
            'Demo mode non-settlement disclosure',
          ],
          snippet:
            '# Entity: K2026244798 | Release: v6.0.0-demo1\n# Access: Zero-App Web QR -> GitHub Pages / Gateway 127.0.0.1:8787',
        },
      ];

      // =========================================================================
      // 2. STATE & TELEMETRY SIMULATION
      // =========================================================================
      const state = {
        search: '',
        category: 'all',
        selectedModuleId: MODULES[1].id, // Default to Multi-Transport & Smart TV
        telemetryActive: true,
        moduleStates: MODULES.reduce((acc, mod) => {
          acc[mod.id] = 'DEMO ACTIVE';
          return acc;
        }, {}),
        npcCount: 1428,
        fleetCount: 86,
        qbcBalance: 84250.0,
        zarPerUsd: 18.4,
        pingMs: 14,
      };

      // =========================================================================
      // 3. LIVE CLOCK & TELEMETRY LOOP
      // =========================================================================
      const clockEl = document.getElementById('live-clock');
      const npcEl = document.getElementById('telemetry-npc');
      const fleetEl = document.getElementById('telemetry-fleet');
      const qbcEl = document.getElementById('telemetry-qbc');
      const fxEl = document.getElementById('telemetry-fx');
      const pingEl = document.getElementById('telemetry-ping');

      function updateClock() {
        try {
          const now = new Date();
          const formatted = now.toLocaleTimeString('en-ZA', {
            timeZone: 'Africa/Johannesburg',
            hour12: false,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          });
          if (clockEl) {
            clockEl.textContent = `${formatted} SAST`;
          }
        } catch (_err) {
          if (clockEl) {
            clockEl.textContent = new Date().toTimeString().slice(0, 8);
          }
        }
      }

      function renderTelemetry() {
        if (npcEl) npcEl.textContent = `${state.npcCount.toLocaleString()} NPCs`;
        if (fleetEl) fleetEl.textContent = `${state.fleetCount} Fleet Units`;
        if (qbcEl) {
          qbcEl.textContent = `${state.qbcBalance.toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })} QbC`;
        }
        if (fxEl) fxEl.textContent = `R ${state.zarPerUsd.toFixed(2)} / $1.00`;
        if (pingEl) pingEl.textContent = `${state.pingMs} ms`;
      }

      function tickTelemetry() {
        if (!state.telemetryActive) return;
        const npcDelta = Math.floor(Math.random() * 11) - 5;
        const fleetDelta = Math.floor(Math.random() * 3) - 1;
        const qbcDelta = (Math.random() - 0.42) * 185;
        const fxDelta = (Math.random() - 0.5) * 0.06;

        state.npcCount = Math.max(1150, Math.min(1850, state.npcCount + npcDelta));
        state.fleetCount = Math.max(68, Math.min(110, state.fleetCount + fleetDelta));
        state.qbcBalance = Math.max(25000, state.qbcBalance + qbcDelta);
        state.zarPerUsd = Math.max(17.2, Math.min(19.8, state.zarPerUsd + fxDelta));
        state.pingMs = Math.floor(9 + Math.random() * 14);
        renderTelemetry();
      }

      // =========================================================================
      // 4. MODULE GRID RENDERING & FILTERING
      // =========================================================================
      const modulesGridEl = document.getElementById('modules-grid');
      const emptyStateEl = document.getElementById('empty-modules-state');
      const searchInputEl = document.getElementById('module-search');
      const clearSearchBtn = document.getElementById('clear-search-btn');
      const resetFiltersBtn = document.getElementById('reset-filters-btn');
      const categoryTabs = document.querySelectorAll('.cat-tab');

      function getFilteredModules() {
        const q = state.search.trim().toLowerCase();
        return MODULES.filter((mod) => {
          const matchesCat = state.category === 'all' || mod.category === state.category;
          if (!matchesCat) return false;
          if (!q) return true;
          const haystack = [
            mod.code,
            mod.title,
            mod.subtitle,
            mod.description,
            mod.route,
            ...mod.highlights,
          ]
            .join(' ')
            .toLowerCase();
          return haystack.includes(q);
        });
      }

      function renderModules() {
        const list = getFilteredModules();
        if (!modulesGridEl) return;

        if (list.length === 0) {
          modulesGridEl.innerHTML = '';
          emptyStateEl?.classList.remove('hidden');
          return;
        }

        emptyStateEl?.classList.add('hidden');

        modulesGridEl.innerHTML = list
          .map((mod) => {
            const modStatus = state.moduleStates[mod.id] || 'DEMO ACTIVE';
            const isActive = modStatus === 'DEMO ACTIVE';
            const accentBorder =
              mod.accent === 'emerald'
                ? 'hover:border-emerald-400/50'
                : 'hover:border-sky-400/50';
            const badgeStyle =
              mod.accent === 'emerald'
                ? 'bg-emerald-400/10 text-emerald-300 border-emerald-400/30'
                : 'bg-sky-400/10 text-sky-300 border-sky-400/30';
            const statusDotStyle = isActive
              ? 'bg-emerald-400/15 text-emerald-300 border-emerald-400/30'
              : 'bg-amber-400/15 text-amber-300 border-amber-400/30';

            return `
              <article
                data-module-id="${mod.id}"
                tabindex="0"
                role="button"
                aria-label="Inspect ${escapeHtml(mod.title)}"
                class="module-card group rounded-2xl bg-[#0f172a]/95 border border-slate-800 ${accentBorder} p-4 sm:p-5 flex flex-col justify-between gap-4 cursor-pointer transition shadow-lg focus:outline-none focus:ring-2 focus:ring-sky-400/50"
              >
                <div class="space-y-3">
                  <div class="flex items-center justify-between gap-2">
                    <div class="flex items-center gap-2">
                      <span class="text-[11px] font-mono text-slate-400">${escapeHtml(mod.code)}</span>
                      <span class="px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold border ${badgeStyle}">
                        ${escapeHtml(mod.badge)}
                      </span>
                    </div>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold border ${statusDotStyle}">
                      ${escapeHtml(modStatus)}
                    </span>
                  </div>

                  <div>
                    <h3 class="text-sm sm:text-base font-extrabold text-white group-hover:text-sky-300 transition">
                      ${escapeHtml(mod.title)}
                    </h3>
                    <p class="text-xs text-slate-400 mt-1 line-clamp-2">
                      ${escapeHtml(mod.subtitle)}
                    </p>
                  </div>

                  <ul class="space-y-1 pt-1">
                    ${mod.highlights
                      .slice(0, 3)
                      .map(
                        (item) => `
                        <li class="text-xs text-slate-300 flex items-center gap-2">
                          <span class="w-1.5 h-1.5 rounded-full ${mod.accent === 'emerald' ? 'bg-emerald-400' : 'bg-sky-400'} shrink-0"></span>
                          <span class="truncate">${escapeHtml(item)}</span>
                        </li>`
                      )
                      .join('')}
                  </ul>
                </div>

                <div class="pt-3 border-t border-slate-800/90 flex items-center justify-between gap-2">
                  <code class="text-[11px] font-mono text-slate-400 truncate">
                    ${escapeHtml(mod.route)}
                  </code>
                  <span class="text-xs font-mono font-semibold text-sky-400 group-hover:translate-x-0.5 transition shrink-0">
                    Inspect &rarr;
                  </span>
                </div>
              </article>
            `;
          })
          .join('');

        // Bind click & keyboard activation on cards
        modulesGridEl.querySelectorAll('.module-card').forEach((card) => {
          const id = card.getAttribute('data-module-id');
          card.addEventListener('click', () => openModuleModal(id));
          card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openModuleModal(id);
            }
          });
        });
      }

      function escapeHtml(str) {
        return String(str)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;');
      }

      // =========================================================================
      // 5. MODULE INSPECTOR / LAUNCH MODAL
      // =========================================================================
      const modalBackdrop = document.getElementById('module-modal-backdrop');
      const closeModalBtn = document.getElementById('close-modal-btn');
      const modalCloseSecondary = document.getElementById('modal-close-secondary');
      const modalCodeEl = document.getElementById('modal-code');
      const modalStatusBadgeEl = document.getElementById('modal-status-badge');
      const modalTitleEl = document.getElementById('modal-title');
      const modalSubtitleEl = document.getElementById('modal-subtitle');
      const modalDescriptionEl = document.getElementById('modal-description');
      const modalRouteEl = document.getElementById('modal-route');
      const modalGatewayNoteEl = document.getElementById('modal-gateway-note');
      const modalHighlightsEl = document.getElementById('modal-highlights');
      const modalSnippetEl = document.getElementById('modal-snippet');
      const modalLaunchLink = document.getElementById('modal-launch-link');
      const modalToggleStateBtn = document.getElementById('modal-toggle-state-btn');
      const modalToastEl = document.getElementById('modal-toast');
      const copyRouteBtn = document.getElementById('copy-route-btn');
      const copySnippetBtn = document.getElementById('copy-snippet-btn');

      function showModalToast(message) {
        if (!modalToastEl) return;
        modalToastEl.textContent = message;
        clearTimeout(showModalToast._timer);
        showModalToast._timer = setTimeout(() => {
          modalToastEl.textContent = '';
        }, 2200);
      }

      function openModuleModal(moduleId) {
        const mod = MODULES.find((m) => m.id === moduleId) || MODULES[0];
        state.selectedModuleId = mod.id;

        if (modalCodeEl) modalCodeEl.textContent = mod.code;
        if (modalTitleEl) modalTitleEl.textContent = mod.title;
        if (modalSubtitleEl) modalSubtitleEl.textContent = mod.subtitle;
        if (modalDescriptionEl) modalDescriptionEl.textContent = mod.description;
        if (modalRouteEl) modalRouteEl.textContent = mod.route;
        if (modalGatewayNoteEl) modalGatewayNoteEl.textContent = mod.gatewayNote;
        if (modalSnippetEl) modalSnippetEl.textContent = mod.snippet;
        if (modalLaunchLink) {
          modalLaunchLink.setAttribute('href', mod.route);
        }

        const currentModState = state.moduleStates[mod.id] || 'DEMO ACTIVE';
        if (modalStatusBadgeEl) {
          modalStatusBadgeEl.textContent = currentModState;
        }

        if (modalHighlightsEl) {
          modalHighlightsEl.innerHTML = mod.highlights
            .map(
              (h) => `
              <li class="p-2.5 rounded-lg bg-[#060b16] border border-slate-800/90 flex items-center gap-2">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0"></span>
                <span>${escapeHtml(h)}</span>
              </li>`
            )
            .join('');
        }

        modalBackdrop?.classList.remove('hidden');
        document.body.classList.add('overflow-hidden');
      }

      function closeModuleModal() {
        modalBackdrop?.classList.add('hidden');
        document.body.classList.remove('overflow-hidden');
      }

      function copyTextFallback(text, label) {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        let copied = false;
        try {
          copied = document.execCommand('copy');
        } catch (_err) {
          copied = false;
        }
        document.body.removeChild(textarea);
        showModalToast(copied ? `${label} copied` : `Ready: ${text}`);
      }

      closeModalBtn?.addEventListener('click', closeModuleModal);
      modalCloseSecondary?.addEventListener('click', closeModuleModal);
      modalBackdrop?.addEventListener('click', (e) => {
        if (e.target === modalBackdrop) closeModuleModal();
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !modalBackdrop?.classList.contains('hidden')) {
          closeModuleModal();
        }
      });

      modalToggleStateBtn?.addEventListener('click', () => {
        const id = state.selectedModuleId;
        const nextState =
          state.moduleStates[id] === 'DEMO ACTIVE' ? 'STANDBY SIM' : 'DEMO ACTIVE';
        state.moduleStates[id] = nextState;
        if (modalStatusBadgeEl) modalStatusBadgeEl.textContent = nextState;
        renderModules();
        showModalToast(`Set ${id} to ${nextState}`);
      });

      copyRouteBtn?.addEventListener('click', () => {
        copyTextFallback(modalRouteEl?.textContent || '', 'Route');
      });

      copySnippetBtn?.addEventListener('click', () => {
        copyTextFallback(modalSnippetEl?.textContent || '', 'Snippet');
      });

      // =========================================================================
      // 6. INTERACTIVE 3D PREVIEW (THREE.JS WITH 2D CANVAS FALLBACK)
      // =========================================================================
      const canvasHost = document.getElementById('scene-canvas-host');
      const rendererBadge = document.getElementById('renderer-badge');
      const hudSectorEl = document.getElementById('hud-sector');
      const toggle3dBtn = document.getElementById('toggle-3d-btn');
      const reset3dBtn = document.getElementById('reset-3d-btn');
      const camPresetBtns = document.querySelectorAll('.cam-preset-btn');

      let is3dPlaying = true;
      let cameraMode = 'overview';
      let userYaw = 0.55;
      let userPitch = 0.42;
      let isDragging = false;
      let lastPointerX = 0;
      let lastPointerY = 0;

      function setCameraPreset(mode) {
        cameraMode = mode;
        camPresetBtns.forEach((btn) => {
          const active = btn.getAttribute('data-cam') === mode;
          btn.className = active
            ? 'cam-preset-btn px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold bg-sky-400/20 text-sky-300 border border-sky-400/40 transition'
            : 'cam-preset-btn px-2.5 py-1 rounded-lg text-[11px] font-mono bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition';
        });

        if (mode === 'overview') {
          userYaw = 0.55;
          userPitch = 0.42;
          if (hudSectorEl) hudSectorEl.textContent = 'JOZI-PRIME / ORBITAL RING';
        } else if (mode === 'skyline') {
          userYaw = 0.12;
          userPitch = 0.16;
          if (hudSectorEl) hudSectorEl.textContent = 'SANDTON & CBD SKYLINE CORRIDOR';
        } else if (mode === 'orbital') {
          userYaw = 0.85;
          userPitch = 1.18;
          if (hudSectorEl) hudSectorEl.textContent = '10/54 ARCHIPELAGO & MARS ORBIT';
        }
      }

      camPresetBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          setCameraPreset(btn.getAttribute('data-cam') || 'overview');
        });
      });

      toggle3dBtn?.addEventListener('click', () => {
        is3dPlaying = !is3dPlaying;
        if (toggle3dBtn) {
          toggle3dBtn.textContent = is3dPlaying ? 'Pause' : 'Play';
        }
      });

      reset3dBtn?.addEventListener('click', () => {
        is3dPlaying = true;
        if (toggle3dBtn) toggle3dBtn.textContent = 'Pause';
        setCameraPreset('overview');
      });

      function init3DScene() {
        if (!canvasHost) return;
        const canUseWebGL =
          typeof window.THREE !== 'undefined' &&
          !window.__THREE_LOAD_FAILED__ &&
          typeof window.THREE.WebGLRenderer === 'function';

        if (!canUseWebGL) {
          if (rendererBadge) rendererBadge.textContent = '2D Radar Fallback';
          init2DFallbackCanvas();
          return;
        }

        try {
          const scene = new THREE.Scene();
          scene.background = new THREE.Color(0x060b16);
          scene.fog = new THREE.FogExp2(0x060b16, 0.022);

          const width = Math.max(300, canvasHost.clientWidth || 640);
          const height = Math.max(240, canvasHost.clientHeight || 360);

          const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 200);
          const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
          renderer.setSize(width, height);
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
          canvasHost.innerHTML = '';
          canvasHost.appendChild(renderer.domElement);

          // Lighting
          const ambientLight = new THREE.AmbientLight(0x94a3b8, 0.85);
          scene.add(ambientLight);

          const skyLight = new THREE.DirectionalLight(0x38bdf8, 1.35);
          skyLight.position.set(14, 24, 16);
          scene.add(skyLight);

          const emeraldLight = new THREE.PointLight(0x10b981, 1.4, 45);
          emeraldLight.position.set(-10, 8, -10);
          scene.add(emeraldLight);

          // Command Grid
          const gridHelper = new THREE.GridHelper(44, 28, 0x38bdf8, 0x1e293b);
          gridHelper.position.y = -0.01;
          scene.add(gridHelper);

          // Skyline Towers Group
          const towersGroup = new THREE.Group();
          const towerGeo = new THREE.BoxGeometry(1, 1, 1);

          for (let i = 0; i < 42; i++) {
            const angle = (i / 42) * Math.PI * 2;
            const ringRadius = 4.5 + ((i * 7) % 11) * 1.15;
            const x = Math.cos(angle) * ringRadius;
            const z = Math.sin(angle) * ringRadius;
            const h = 1.6 + ((i * 13) % 8) * 1.15;
            const w = 0.75 + (i % 3) * 0.35;

            const isBeacon = i % 7 === 0;
            const mat = new THREE.MeshStandardMaterial({
              color: isBeacon ? 0x0f172a : 0x1e293b,
              emissive: isBeacon ? (i % 14 === 0 ? 0x10b981 : 0x38bdf8) : 0x091326,
              emissiveIntensity: isBeacon ? 0.55 : 0.2,
              roughness: 0.35,
              metalness: 0.65,
            });

            const mesh = new THREE.Mesh(towerGeo, mat);
            mesh.scale.set(w, h, w);
            mesh.position.set(x, h / 2, z);
            towersGroup.add(mesh);
          }
          scene.add(towersGroup);

          // Central Command Spire & Orbital Ring
          const spireGeo = new THREE.CylinderGeometry(0.4, 1.6, 8.5, 6);
          const spireMat = new THREE.MeshStandardMaterial({
            color: 0x0f172a,
            emissive: 0x38bdf8,
            emissiveIntensity: 0.38,
            roughness: 0.25,
            metalness: 0.8,
          });
          const spire = new THREE.Mesh(spireGeo, spireMat);
          spire.position.y = 4.25;
          scene.add(spire);

          const orbitGeo = new THREE.TorusGeometry(9.2, 0.08, 12, 72);
          const orbitMat = new THREE.MeshBasicMaterial({ color: 0x10b981 });
          const orbitRing = new THREE.Mesh(orbitGeo, orbitMat);
          orbitRing.rotation.x = Math.PI / 2.4;
          orbitRing.position.y = 6.2;
          scene.add(orbitRing);

          // Pointer drag orbit support
          const dom = renderer.domElement;
          dom.addEventListener('pointerdown', (e) => {
            isDragging = true;
            lastPointerX = e.clientX;
            lastPointerY = e.clientY;
          });
          window.addEventListener('pointermove', (e) => {
            if (!isDragging) return;
            const dx = e.clientX - lastPointerX;
            const dy = e.clientY - lastPointerY;
            lastPointerX = e.clientX;
            lastPointerY = e.clientY;
            userYaw -= dx * 0.007;
            userPitch = Math.max(0.12, Math.min(1.35, userPitch + dy * 0.006));
          });
          window.addEventListener('pointerup', () => {
            isDragging = false;
          });

          window.addEventListener('resize', () => {
            const w = Math.max(300, canvasHost.clientWidth || 640);
            const h = Math.max(240, canvasHost.clientHeight || 360);
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
          });

          let elapsed = 0;
          function animate() {
            requestAnimationFrame(animate);
            if (is3dPlaying) {
              elapsed += 0.008;
              if (!isDragging) {
                userYaw += 0.0022;
              }
            }
            orbitRing.rotation.z = elapsed * 0.7;

            const radius = cameraMode === 'orbital' ? 23 : 20.5;
            const camX = Math.cos(userYaw) * Math.cos(userPitch) * radius;
            const camY = Math.max(2.2, Math.sin(userPitch) * radius);
            const camZ = Math.sin(userYaw) * Math.cos(userPitch) * radius;

            camera.position.set(camX, camY, camZ);
            camera.lookAt(0, 3.2, 0);
            renderer.render(scene, camera);
          }
          animate();
        } catch (_webglErr) {
          if (rendererBadge) rendererBadge.textContent = '2D Radar Fallback';
          init2DFallbackCanvas();
        }
      }

      function init2DFallbackCanvas() {
        if (!canvasHost) return;
        const canvas = document.createElement('canvas');
        canvasHost.innerHTML = '';
        canvasHost.appendChild(canvas);
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        function resizeCanvas() {
          canvas.width = Math.max(300, canvasHost.clientWidth || 640);
          canvas.height = Math.max(240, canvasHost.clientHeight || 360);
        }
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        let angle = 0;
        function draw2D() {
          requestAnimationFrame(draw2D);
          if (is3dPlaying) angle += 0.015;
          const w = canvas.width;
          const h = canvas.height;
          const cx = w / 2;
          const cy = h / 2;

          ctx.fillStyle = '#060b16';
          ctx.fillRect(0, 0, w, h);

          ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
          ctx.lineWidth = 1;
          [40, 80, 120].forEach((r) => {
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.stroke();
          });

          // Sweeping orbital vector
          ctx.strokeStyle = '#10b981';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(angle) * 120, cy + Math.sin(angle) * 120);
          ctx.stroke();

          ctx.fillStyle = '#38bdf8';
          ctx.font = '12px monospace';
          ctx.fillText('QUEBEC WORLD V6 — ORBITAL RADAR PREVIEW', 16, h - 16);
        }
        draw2D();
      }

      // =========================================================================
      // 7. EVENT BINDINGS & INITIALIZATION
      // =========================================================================
      searchInputEl?.addEventListener('input', (e) => {
        state.search = e.target.value || '';
        clearSearchBtn?.classList.toggle('hidden', !state.search.length);
        renderModules();
      });

      clearSearchBtn?.addEventListener('click', () => {
        state.search = '';
        if (searchInputEl) searchInputEl.value = '';
        clearSearchBtn.classList.add('hidden');
        renderModules();
      });

      resetFiltersBtn?.addEventListener('click', () => {
        state.search = '';
        state.category = 'all';
        if (searchInputEl) searchInputEl.value = '';
        clearSearchBtn?.classList.add('hidden');
        categoryTabs.forEach((t, idx) => {
          t.className =
            idx === 0
              ? 'cat-tab px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-sky-400 text-slate-950 shrink-0 transition'
              : 'cat-tab px-3 py-1.5 rounded-xl text-xs font-mono bg-[#0f172a] hover:bg-[#1e293b] text-slate-300 border border-slate-800 shrink-0 transition';
        });
        renderModules();
      });

      categoryTabs.forEach((tab) => {
        tab.addEventListener('click', () => {
          state.category = tab.getAttribute('data-category') || 'all';
          categoryTabs.forEach((t) => {
            const active = t === tab;
            t.className = active
              ? 'cat-tab px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-sky-400 text-slate-950 shrink-0 transition'
              : 'cat-tab px-3 py-1.5 rounded-xl text-xs font-mono bg-[#0f172a] hover:bg-[#1e293b] text-slate-300 border border-slate-800 shrink-0 transition';
          });
          renderModules();
        });
      });

      document.querySelectorAll('.quick-launch-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const modId = btn.getAttribute('data-open-module');
          if (modId) openModuleModal(modId);
        });
      });

      document.getElementById('open-git-helper-btn')?.addEventListener('click', () => {
        openModuleModal('multi-transport-tv');
      });

      const pulseToggleBtn = document.getElementById('telemetry-pulse-toggle');
      pulseToggleBtn?.addEventListener('click', () => {
        state.telemetryActive = !state.telemetryActive;
        if (pulseToggleBtn) {
          pulseToggleBtn.textContent = state.telemetryActive ? 'ACTIVE' : 'PAUSED';
          pulseToggleBtn.className = state.telemetryActive
            ? 'px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-400/35 hover:bg-emerald-500/25 transition'
            : 'px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold bg-amber-500/15 text-amber-300 border border-amber-400/35 hover:bg-amber-500/25 transition';
        }
      });

      // Boot sequence
      updateClock();
      renderTelemetry();
      renderModules();
      init3DScene();

      setInterval(updateClock, 1000);
      setInterval(tickTelemetry, 2600);
    })();
  </script>
</body>
</html>
<!DOCTYPE html>
<html lang="en" class="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Quebec World V6 — Research Panel Viewer &amp; 3D Assembly Studio</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <script>
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          fontFamily: {
            sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
            mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
          },
          colors: {
            voidbg: '#060b16',
            cardbg: '#0f172a',
            cardalt: '#162036',
          },
        },
      },
    };
  </script>
  <style>
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      background-color: #060b16;
      color: #f8fafc;
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
      overflow-x: hidden;
    }
    .font-mono {
      font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
    }
    .studio-grid {
      background-image:
        radial-gradient(circle at 15% 8%, rgba(56, 189, 248, 0.11), transparent 36%),
        radial-gradient(circle at 86% 12%, rgba(16, 185, 129, 0.09), transparent 34%),
        linear-gradient(to right, rgba(30, 41, 59, 0.25) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(30, 41, 59, 0.25) 1px, transparent 1px);
      background-size: 100% 100%, 100% 100%, 40px 40px, 40px 40px;
    }
    ::-webkit-scrollbar { width: 7px; height: 7px; }
    ::-webkit-scrollbar-track { background: rgba(15, 23, 42, 0.75); border-radius: 9999px; }
    ::-webkit-scrollbar-thumb { background: rgba(148, 163, 184, 0.3); border-radius: 9999px; }
    ::-webkit-scrollbar-thumb:hover { background: rgba(56, 189, 248, 0.55); }
    @keyframes pulseDot {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.42; transform: scale(0.84); }
    }
    .pulse-dot { animation: pulseDot 2s infinite ease-in-out; }
    @media print {
      body { background: #ffffff !important; color: #0f172a !important; }
      .no-print { display: none !important; }
      .print-sheet {
        background: #ffffff !important;
        color: #0f172a !important;
        border: 1px solid #cbd5e1 !important;
        box-shadow: none !important;
      }
    }
  </style>
</head>
<body class="studio-grid min-h-screen text-slate-100 antialiased selection:bg-sky-400/30 selection:text-sky-200">
  <div id="app" class="min-h-screen flex flex-col">

    <!-- ===================================================================== -->
    <!-- TOP COMMAND STATUS BAR                                                -->
    <!-- ===================================================================== -->
    <header class="no-print sticky top-0 z-30 border-b border-slate-800/90 bg-[#060b16]/92 backdrop-blur-xl">
      <div class="max-w-[1680px] mx-auto px-3 sm:px-6 py-3 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-400/20 via-[#0f172a] to-emerald-400/20 border border-sky-400/40 flex items-center justify-center shrink-0">
            <svg class="w-5 h-5 text-sky-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">
              <polygon points="12 2 21 7 21 17 12 22 3 17 3 7 12 2" />
              <circle cx="12" cy="12" r="3" class="fill-emerald-400 text-emerald-400" />
            </svg>
          </div>
          <div>
            <div class="flex items-center gap-2 flex-wrap">
              <h1 class="text-sm sm:text-base font-extrabold tracking-wider text-white uppercase">
                Quebec World V6 — Research Panel Viewer &amp; 3D Assembly Studio
              </h1>
              <span class="px-2 py-0.5 rounded-md text-[11px] font-mono font-bold bg-sky-400/15 text-sky-300 border border-sky-400/35">
                ENTITY K2026244798
              </span>
              <span class="px-2 py-0.5 rounded-md text-[11px] font-mono font-bold bg-slate-800 text-slate-200 border border-slate-700">
                v6.0.0-demo1
              </span>
            </div>
            <p class="text-[11px] sm:text-xs text-slate-400 font-mono">
              Quebec Institute &amp; Sky Tech Centre &bull; Learner &amp; Educator Kits &bull; 3D Megafactory, Farm &amp; 4-Vehicle Line &bull; BOM Receipts &bull; Learn From Scratch
            </p>
          </div>
        </div>

        <div class="flex flex-wrap items-center justify-between sm:justify-end gap-2">
          <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold bg-amber-500/10 text-amber-300 border border-amber-400/35">
            <span class="w-2 h-2 rounded-full bg-amber-400 pulse-dot"></span>
            DEMO MODE — NON-SETTLEMENT
          </span>

          <span class="px-2.5 py-1 rounded-xl text-[11px] font-mono bg-[#0f172a] text-sky-300 border border-slate-800">
            GW 127.0.0.1:8787
          </span>

          <div class="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0f172a] border border-slate-800 font-mono text-xs">
            <span class="w-2 h-2 rounded-full bg-emerald-400 pulse-dot"></span>
            <span id="live-clock" class="text-slate-100 font-semibold tabular-nums">--:--:-- SAST</span>
          </div>

          <button
            id="reset-studio-btn"
            type="button"
            class="px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 transition"
          >
            Reset Demo
          </button>
        </div>
      </div>

      <!-- Primary Workspace Navigation Bar -->
      <div class="border-t border-slate-800/80 bg-[#080f1e]/90">
        <div class="max-w-[1680px] mx-auto px-3 sm:px-6 py-2 flex items-center justify-between gap-3 overflow-x-auto">
          <nav aria-label="Primary Studio Panels" class="flex items-center gap-1.5 shrink-0">
            <button type="button" data-panel="overview" class="panel-nav-btn px-3 py-1.5 rounded-xl text-xs font-mono font-bold bg-sky-400 text-slate-950 transition">
              All Panels (Unified)
            </button>
            <button type="button" data-panel="research" class="panel-nav-btn px-3 py-1.5 rounded-xl text-xs font-mono bg-[#0f172a] hover:bg-slate-800 text-slate-300 border border-slate-800 transition">
              1. Research &amp; Modules
            </button>
            <button type="button" data-panel="materials" class="panel-nav-btn px-3 py-1.5 rounded-xl text-xs font-mono bg-[#0f172a] hover:bg-slate-800 text-slate-300 border border-slate-800 transition">
              2. Learner &amp; Educator Material
            </button>
            <button type="button" data-panel="assembly3d" class="panel-nav-btn px-3 py-1.5 rounded-xl text-xs font-mono bg-[#0f172a] hover:bg-slate-800 text-slate-300 border border-slate-800 transition">
              3. Live 3D Assembly
            </button>
            <button type="button" data-panel="receipts" class="panel-nav-btn px-3 py-1.5 rounded-xl text-xs font-mono bg-[#0f172a] hover:bg-slate-800 text-slate-300 border border-slate-800 transition">
              4. Manufacturing Receipt
            </button>
            <button type="button" data-panel="scratch" class="panel-nav-btn px-3 py-1.5 rounded-xl text-xs font-mono bg-[#0f172a] hover:bg-slate-800 text-slate-300 border border-slate-800 transition">
              5. Learn From Scratch
            </button>
          </nav>

          <div id="studio-status-pill" class="hidden md:flex items-center gap-2 text-[11px] font-mono text-emerald-300 shrink-0">
            <span>Ready &bull; Demo Non-Settlement</span>
          </div>
        </div>
      </div>

      <!-- Toast Notification Banner -->
      <div id="toast-banner" class="hidden border-t border-sky-400/30 bg-sky-500/10 px-3 sm:px-6 py-2">
        <div class="max-w-[1680px] mx-auto flex items-center justify-between gap-3 text-xs font-mono text-sky-200">
          <span id="toast-banner-text"></span>
          <button id="toast-close-btn" type="button" class="text-sky-300 hover:text-white px-1.5">&times;</button>
        </div>
      </div>
    </header>

    <!-- ===================================================================== -->
    <!-- MAIN WORKSPACE                                                        -->
    <!-- ===================================================================== -->
    <main class="flex-1 max-w-[1680px] w-full mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-6">

      <!-- TOP SUMMARY METRICS STRIP -->
      <section aria-label="Studio Summary KPIs" class="no-print grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        <div class="rounded-2xl bg-[#0f172a]/95 border border-slate-800 p-4 shadow-lg">
          <div class="flex items-center justify-between gap-2 mb-1.5">
            <span class="text-[11px] font-mono uppercase tracking-wider text-slate-400">Research Grant Pool</span>
            <span id="kpi-research-pct" class="px-2 py-0.5 rounded text-[10px] font-mono bg-sky-400/10 text-sky-300 border border-sky-400/25">100% ALLOC</span>
          </div>
          <p id="kpi-research-qbc" class="text-xl sm:text-2xl font-extrabold font-mono text-white tabular-nums">0 QbC</p>
          <p id="kpi-research-zar" class="text-xs font-mono text-emerald-400 mt-0.5 tabular-nums">R 0 ZAR Demo Grant</p>
        </div>

        <div class="rounded-2xl bg-[#0f172a]/95 border border-slate-800 p-4 shadow-lg">
          <div class="flex items-center justify-between gap-2 mb-1.5">
            <span class="text-[11px] font-mono uppercase tracking-wider text-slate-400">Distribution Readiness</span>
            <span class="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-400/10 text-emerald-300 border border-emerald-400/25">LEARNER + EDUCATOR</span>
          </div>
          <p id="kpi-checklist-progress" class="text-xl sm:text-2xl font-extrabold font-mono text-emerald-400 tabular-nums">0 / 0 Labs</p>
          <p class="text-xs font-mono text-slate-400 mt-0.5">Printable packets &amp; rubrics synced</p>
        </div>

        <div class="rounded-2xl bg-[#0f172a]/95 border border-slate-800 p-4 shadow-lg">
          <div class="flex items-center justify-between gap-2 mb-1.5">
            <span class="text-[11px] font-mono uppercase tracking-wider text-slate-400">3D Assembly Line</span>
            <span id="kpi-scene-badge" class="px-2 py-0.5 rounded text-[10px] font-mono bg-sky-400/10 text-sky-300 border border-sky-400/25">MEGAFACTORY</span>
          </div>
          <p id="kpi-avg-assembly" class="text-xl sm:text-2xl font-extrabold font-mono text-sky-300 tabular-nums">0% Complete</p>
          <p id="kpi-4veh-status" class="text-xs font-mono text-slate-400 mt-0.5">4 Vehicles &bull; Megafactory &bull; Smart Farm</p>
        </div>

        <div class="rounded-2xl bg-[#0f172a]/95 border border-slate-800 p-4 shadow-lg">
          <div class="flex items-center justify-between gap-2 mb-1.5">
            <span class="text-[11px] font-mono uppercase tracking-wider text-slate-400">Receipts &amp; Scratch Path</span>
            <span id="kpi-receipt-count" class="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-400/10 text-emerald-300 border border-emerald-400/25">0 RECEIPTS</span>
          </div>
          <p id="kpi-scratch-score" class="text-xl sm:text-2xl font-extrabold font-mono text-white tabular-nums">0 / 5 Steps</p>
          <p id="kpi-latest-receipt" class="text-xs font-mono text-emerald-400 mt-0.5 truncate">Ready to issue BOM receipt</p>
        </div>
      </section>

      <!-- =================================================================== -->
      <!-- PANEL 1: RESEARCH ALLOCATION & MODULES                              -->
      <!-- =================================================================== -->
      <section id="section-research" aria-label="Research Allocation and Modules" class="studio-section no-print rounded-2xl bg-[#0f172a]/95 border border-slate-800 p-4 sm:p-5 space-y-4 shadow-xl">
        <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 border-b border-slate-800 pb-3.5">
          <div>
            <div class="flex items-center gap-2 flex-wrap">
              <h2 class="text-sm sm:text-base font-extrabold uppercase tracking-wider text-white">
                1. Research Allocation &amp; Modules
              </h2>
              <span class="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-sky-400/10 text-sky-300 border border-sky-400/30">
                QUEBEC INSTITUTE &amp; SKY TECH CENTRE
              </span>
            </div>
            <p class="text-xs text-slate-400 mt-0.5">
              Adjust research grant allocations across RD11–RD19, OceanSort AI-01, RiverGuard AI, Microgrid Battery 29, Smart TV Stereo &amp; Autonomous Assembly, or dispatch a Lv.10 research crew.
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <select id="research-dispatch-select" class="px-3 py-2 rounded-xl bg-[#060b16] border border-slate-700 text-xs font-mono text-white focus:outline-none focus:border-sky-400"></select>
            <button
              id="dispatch-research-crew-btn"
              type="button"
              class="px-4 py-2 rounded-xl text-xs font-mono font-extrabold bg-emerald-400 hover:bg-emerald-300 text-slate-950 transition shadow-[0_0_20px_rgba(16,185,129,0.28)]"
            >
              Dispatch Research Crew (Lv.10)
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 xl:grid-cols-12 gap-4">
          <!-- Left 8 cols: Adjustable Research Modules -->
          <div id="research-modules-grid" class="xl:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-3"></div>

          <!-- Right 4 cols: Allocation Summary & Research Dispatch Log -->
          <div class="xl:col-span-4 rounded-xl bg-[#060b16]/95 border border-slate-800 p-4 flex flex-col justify-between gap-4">
            <div class="space-y-3">
              <div class="flex items-center justify-between border-b border-slate-800 pb-2">
                <h3 class="text-xs font-mono font-bold uppercase tracking-wider text-sky-300">
                  Grant Distribution Breakdown
                </h3>
                <span id="research-total-qbc-badge" class="text-xs font-mono font-bold text-emerald-400">0 QbC</span>
              </div>
              <div id="research-bars-list" class="space-y-2.5"></div>
            </div>

            <div class="space-y-2 border-t border-slate-800 pt-3">
              <div class="flex items-center justify-between">
                <span class="text-[11px] font-mono uppercase text-slate-400">Recent Research Crew Dispatches</span>
                <span id="research-dispatch-count" class="text-[11px] font-mono text-sky-300">0 runs</span>
              </div>
              <div id="research-dispatch-log" class="max-h-44 overflow-y-auto space-y-1.5 pr-1"></div>
            </div>
          </div>
        </div>
      </section>

      <!-- =================================================================== -->
      <!-- PANEL 2: LEARNER & EDUCATOR DISTRIBUTION MATERIAL                  -->
      <!-- =================================================================== -->
      <section id="section-materials" aria-label="Learner and Educator Distribution Material" class="studio-section no-print rounded-2xl bg-[#0f172a]/95 border border-slate-800 p-4 sm:p-5 space-y-4 shadow-xl">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-3 border-b border-slate-800 pb-3.5">
          <div>
            <h2 class="text-sm sm:text-base font-extrabold uppercase tracking-wider text-white">
              2. Learner Distribution Material &amp; Educator Distribution Material
            </h2>
            <p class="text-xs text-slate-400 mt-0.5">
              Structured study packets, interactive lab checklists, facilitator guides, rubrics, and printable/downloadable distribution kits.
            </p>
          </div>
          <div class="flex items-center gap-2">
            <button
              id="open-learner-kit-btn"
              type="button"
              class="px-3.5 py-2 rounded-xl text-xs font-mono font-bold bg-sky-400 hover:bg-sky-300 text-slate-950 transition"
            >
              Learner Kit Packet
            </button>
            <button
              id="open-educator-kit-btn"
              type="button"
              class="px-3.5 py-2 rounded-xl text-xs font-mono font-bold bg-emerald-400 hover:bg-emerald-300 text-slate-950 transition"
            >
              Educator Kit Packet
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 xl:grid-cols-12 gap-4">
          <!-- Left 6 cols: Learner Distribution Material -->
          <div class="xl:col-span-6 rounded-xl bg-[#060b16]/90 border border-slate-800 p-4 space-y-3.5">
            <div class="flex items-center justify-between">
              <div>
                <span class="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-sky-400/15 text-sky-300 border border-sky-400/30">
                  LEARNER DISTRIBUTION MATERIAL
                </span>
                <h3 class="text-sm font-extrabold text-white mt-1.5">Field Packets &amp; Lab Worksheets</h3>
              </div>
              <span id="learner-done-badge" class="text-xs font-mono text-sky-300">0/4 checked</span>
            </div>

            <div id="learner-packets-list" class="space-y-2.5"></div>

            <div class="border-t border-slate-800 pt-3 space-y-2">
              <div class="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                Interactive Learner Study Checklist
              </div>
              <div id="learner-checklist" class="space-y-1.5"></div>
            </div>
          </div>

          <!-- Right 6 cols: Educator Distribution Material -->
          <div class="xl:col-span-6 rounded-xl bg-[#060b16]/90 border border-slate-800 p-4 space-y-3.5">
            <div class="flex items-center justify-between">
              <div>
                <span class="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-400/15 text-emerald-300 border border-emerald-400/30">
                  EDUCATOR DISTRIBUTION MATERIAL
                </span>
                <h3 class="text-sm font-extrabold text-white mt-1.5">Facilitator Guides, Rubrics &amp; Safety Briefs</h3>
              </div>
              <span class="text-[11px] font-mono text-emerald-400">COHORT READY</span>
            </div>

            <div id="educator-modules-list" class="space-y-2.5"></div>

            <div class="border-t border-slate-800 pt-3 space-y-2">
              <div class="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                Assessment Rubric &amp; Operating-Demo Guardrails
              </div>
              <div class="rounded-xl bg-[#0f172a] border border-slate-800 p-3 text-xs text-slate-300 space-y-1.5">
                <div class="flex justify-between font-mono text-[11px]">
                  <span class="text-sky-300">1. Assembly &amp; Telemetry Accuracy</span>
                  <span class="text-emerald-400">35% Weight</span>
                </div>
                <div class="flex justify-between font-mono text-[11px]">
                  <span class="text-sky-300">2. BOM &amp; Manufacturing Receipt Audit</span>
                  <span class="text-emerald-400">35% Weight</span>
                </div>
                <div class="flex justify-between font-mono text-[11px]">
                  <span class="text-sky-300">3. Non-Settlement Demo Governance</span>
                  <span class="text-emerald-400">30% Weight</span>
                </div>
                <p class="text-[11px] text-amber-300/90 pt-1 font-mono">
                  Facilitator Note: All QbC/ZAR figures in this studio run in DEMO MODE — NON-SETTLEMENT for educational &amp; simulation training.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- =================================================================== -->
      <!-- PANEL 3: CURRENT LIVE 3D ASSEMBLY VIEWPORT (MEGAFACTORY, FARM, 4 VEH) -->
      <!-- =================================================================== -->
      <section id="section-assembly3d" aria-label="Current Live 3D Assembly Viewport" class="studio-section no-print rounded-2xl bg-[#0f172a]/95 border border-slate-800 p-4 sm:p-5 space-y-4 shadow-xl">
        <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 border-b border-slate-800 pb-3.5">
          <div>
            <h2 class="text-sm sm:text-base font-extrabold uppercase tracking-wider text-white">
              3. Current Live 3D Assembly Viewport — Megafactory, Smart Farm &amp; 4-Vehicle Line
            </h2>
            <p class="text-xs text-slate-400 mt-0.5">
              Drag to orbit camera, switch between live 3D scenes, adjust assembly speed, or inspect each of the 4 vehicles in production.
            </p>
          </div>

          <!-- Scene Switcher & Motion Controls -->
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" data-scene="megafactory" class="scene-switch-btn px-3 py-1.5 rounded-xl text-xs font-mono font-bold bg-sky-400 text-slate-950 transition">
              Megafactory Assembly
            </button>
            <button type="button" data-scene="farm" class="scene-switch-btn px-3 py-1.5 rounded-xl text-xs font-mono bg-[#060b16] hover:bg-slate-800 text-slate-300 border border-slate-800 transition">
              Smart Farm Assembly
            </button>
            <button type="button" data-scene="vehicles4" class="scene-switch-btn px-3 py-1.5 rounded-xl text-xs font-mono bg-[#060b16] hover:bg-slate-800 text-slate-300 border border-slate-800 transition">
              4-Vehicle Assembly Line
            </button>

            <button
              id="toggle-3d-anim-btn"
              type="button"
              class="px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-emerald-400/15 hover:bg-emerald-400/25 text-emerald-300 border border-emerald-400/35 transition"
            >
              Pause Motion
            </button>

            <div class="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#060b16] border border-slate-800 text-xs font-mono">
              <label for="assembly-speed-range" class="text-slate-400">Speed:</label>
              <input id="assembly-speed-range" type="range" min="0.2" max="3" step="0.1" value="1.0" class="w-16 accent-sky-400 cursor-pointer" />
              <span id="assembly-speed-val" class="text-sky-300 font-bold tabular-nums">1.0x</span>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 xl:grid-cols-12 gap-4">
          <!-- Left 8 cols: Live 3D Canvas Container -->
          <div class="xl:col-span-8 space-y-3">
            <div class="relative h-[360px] sm:h-[430px] w-full rounded-2xl overflow-hidden border border-slate-800 bg-[#060b16]">
              <div id="three-canvas-host" class="w-full h-full"></div>
              <canvas id="fallback-2d-canvas" class="hidden w-full h-full"></canvas>

              <!-- Top-left HUD overlay -->
              <div class="pointer-events-none absolute top-3 left-3 flex flex-wrap items-center gap-2">
                <span id="hud-scene-title" class="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-[#060b16]/85 text-sky-300 border border-sky-400/35 backdrop-blur">
                  SCENE: MEGAFACTORY ASSEMBLY
                </span>
                <span id="hud-renderer-mode" class="px-2.5 py-1 rounded-lg text-[11px] font-mono bg-[#060b16]/85 text-emerald-300 border border-slate-700 backdrop-blur">
                  Three.js WebGL
                </span>
              </div>

              <!-- Bottom-left HUD telemetry -->
              <div class="pointer-events-none absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono bg-[#060b16]/85 border border-slate-800/90 rounded-xl px-3 py-2 backdrop-blur">
                <span id="hud-station-readout" class="text-slate-200">Station 01–04 Active &bull; Drag canvas to orbit</span>
                <span id="hud-cycle-readout" class="text-emerald-400 tabular-nums">Cycle Completion: 78%</span>
              </div>
            </div>
          </div>

          <!-- Right 4 cols: Scene Telemetry & 4-Vehicle Bay Controls -->
          <div class="xl:col-span-4 rounded-xl bg-[#060b16]/95 border border-slate-800 p-4 flex flex-col justify-between gap-3">
            <div class="space-y-3">
              <div class="flex items-center justify-between border-b border-slate-800 pb-2">
                <h3 class="text-xs font-mono font-bold uppercase tracking-wider text-sky-300">
                  4-Vehicle Line &amp; Bay Controls
                </h3>
                <span class="text-[10px] font-mono text-emerald-400">4 BAYS LIVE</span>
              </div>

              <div id="vehicles-4-list" class="space-y-2 max-h-[310px] overflow-y-auto pr-1"></div>
            </div>

            <button
              id="issue-receipt-from-3d-btn"
              type="button"
              class="w-full py-2.5 px-4 rounded-xl text-xs font-mono font-extrabold bg-sky-400 hover:bg-sky-300 text-slate-950 transition"
            >
              Generate Manufacturing Receipt for Active Selection
            </button>
          </div>
        </div>
      </section>

      <!-- =================================================================== -->
      <!-- PANEL 4: MANUFACTURING RECEIPT GENERATOR & LEDGER                   -->
      <!-- =================================================================== -->
      <section id="section-receipts" aria-label="Manufacturing Receipt Generator and Ledger" class="studio-section rounded-2xl bg-[#0f172a]/95 border border-slate-800 p-4 sm:p-5 space-y-4 shadow-xl">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-3 border-b border-slate-800 pb-3.5 no-print">
          <div>
            <h2 class="text-sm sm:text-base font-extrabold uppercase tracking-wider text-white">
              4. Manufacturing Receipt Generator &amp; Ledger
            </h2>
            <p class="text-xs text-slate-400 mt-0.5">
              Issue itemized BOM manufacturing receipts for Megafactory, Smart Farm, or any of the 4 Vehicles—logged under Entity K2026244798 (Demo Non-Settlement).
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <select id="receipt-target-select" class="px-3 py-2 rounded-xl bg-[#060b16] border border-slate-700 text-xs font-mono text-white focus:outline-none focus:border-sky-400">
              <option value="megafactory">Megafactory — Core Robotics &amp; Chassis Line</option>
              <option value="farm">Smart Farm — Automated Hydroponic &amp; Harvest Bay</option>
              <option value="veh-1">Vehicle 01 — Jozi EV Rover</option>
              <option value="veh-2">Vehicle 02 — Sky Transport Shuttle</option>
              <option value="veh-3">Vehicle 03 — Hydro-Agri Hauler</option>
              <option value="veh-4">Vehicle 04 — Subterranean TBM Carrier</option>
            </select>
            <button
              id="generate-receipt-btn"
              type="button"
              class="px-4 py-2 rounded-xl text-xs font-mono font-extrabold bg-emerald-400 hover:bg-emerald-300 text-slate-950 transition"
            >
              + Issue Receipt
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 xl:grid-cols-12 gap-4">
          <!-- Left 7 cols: Active Printable Receipt Sheet -->
          <div class="xl:col-span-7 print-sheet rounded-xl bg-[#060b16] border border-slate-800 p-4 sm:p-5 space-y-4">
            <div class="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <div class="text-[10px] font-mono uppercase tracking-wider text-sky-400">
                  QUEBEC WORLD V6 &bull; MANUFACTURING RECEIPT (DEMO — NON-SETTLEMENT)
                </div>
                <h3 id="rcpt-title" class="text-base sm:text-lg font-extrabold text-white mt-0.5">
                  Jozi EV Rover Assembly Receipt
                </h3>
                <p id="rcpt-meta" class="text-[11px] font-mono text-slate-400 mt-0.5">
                  ID: QWC-MFG-8001 &bull; Entity K2026244798 &bull; SAST
                </p>
              </div>
              <span class="px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold bg-emerald-400/15 text-emerald-300 border border-emerald-400/30">
                QBK-V6 ASSET LOGGED
              </span>
            </div>

            <div class="overflow-x-auto rounded-lg border border-slate-800">
              <table class="w-full text-left border-collapse text-xs">
                <thead class="bg-[#0f172a] text-[10px] font-mono uppercase text-slate-400 border-b border-slate-800">
                  <tr>
                    <th class="py-2 px-3">BOM Line Item</th>
                    <th class="py-2 px-2 text-right">Qty</th>
                    <th class="py-2 px-2 text-right">Unit QbC</th>
                    <th class="py-2 px-3 text-right">Subtotal QbC</th>
                  </tr>
                </thead>
                <tbody id="rcpt-bom-tbody" class="divide-y divide-slate-800/70 font-mono"></tbody>
              </table>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs font-mono">
              <div class="p-3 rounded-xl bg-[#0f172a] border border-slate-800">
                <div class="text-[10px] text-slate-400">Robotics / Labor Hrs</div>
                <div id="rcpt-labor-hrs" class="text-sm font-bold text-sky-300 mt-0.5">18.5 hrs</div>
              </div>
              <div class="p-3 rounded-xl bg-[#0f172a] border border-slate-800">
                <div class="text-[10px] text-slate-400">Total QbC (Demo)</div>
                <div id="rcpt-total-qbc" class="text-sm font-bold text-emerald-400 mt-0.5">0 QbC</div>
              </div>
              <div class="p-3 rounded-xl bg-[#0f172a] border border-slate-800">
                <div class="text-[10px] text-slate-400">Ref ZAR (Non-Settlement)</div>
                <div id="rcpt-total-zar" class="text-sm font-bold text-white mt-0.5">R 0</div>
              </div>
            </div>

            <div class="no-print flex flex-wrap items-center justify-between gap-2 pt-1">
              <span id="rcpt-action-feedback" class="text-xs font-mono text-sky-300"></span>
              <div class="flex flex-wrap items-center gap-2">
                <button id="copy-receipt-btn" type="button" class="px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-slate-800 hover:bg-slate-700 text-sky-300 border border-slate-700 transition">
                  Copy Receipt
                </button>
                <button id="download-receipt-btn" type="button" class="px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-slate-700 transition">
                  Download .TXT
                </button>
                <button id="print-receipt-btn" type="button" class="px-3 py-1.5 rounded-xl text-xs font-mono font-bold bg-sky-400 hover:bg-sky-300 text-slate-950 transition">
                  Print Receipt
                </button>
              </div>
            </div>
          </div>

          <!-- Right 5 cols: Issued Manufacturing Receipts History -->
          <div class="xl:col-span-5 no-print rounded-xl bg-[#060b16]/90 border border-slate-800 p-4 space-y-2.5">
            <div class="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 class="text-xs font-mono font-bold uppercase tracking-wider text-sky-300">
                Issued Receipts Ledger
              </h3>
              <span id="receipts-history-count" class="text-xs font-mono text-emerald-400">0 issued</span>
            </div>
            <div id="receipts-history-list" class="space-y-2 max-h-[390px] overflow-y-auto pr-1"></div>
          </div>
        </div>
      </section>

      <!-- =================================================================== -->
      <!-- PANEL 5: LEARN FROM SCRATCH INTERACTIVE VIEWER                      -->
      <!-- =================================================================== -->
      <section id="section-scratch" aria-label="Learn From Scratch Interactive Viewer" class="studio-section no-print rounded-2xl bg-[#0f172a]/95 border border-slate-800 p-4 sm:p-5 space-y-4 shadow-xl">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-3 border-b border-slate-800 pb-3.5">
          <div>
            <h2 class="text-sm sm:text-base font-extrabold uppercase tracking-wider text-white">
              5. Learn From Scratch Interactive Viewer
            </h2>
            <p class="text-xs text-slate-400 mt-0.5">
              Start from zero with five guided steps, mini knowledge checks, and instant jumps to the live 3D or receipt workspace.
            </p>
          </div>
          <span id="scratch-completion-pill" class="px-3 py-1 rounded-full text-xs font-mono font-bold bg-sky-400/15 text-sky-300 border border-sky-400/35 self-start md:self-auto">
            0 / 5 Steps Completed
          </span>
        </div>

        <div class="grid grid-cols-1 xl:grid-cols-12 gap-4">
          <!-- Left 4 cols: Step Selector -->
          <div id="scratch-steps-nav" class="xl:col-span-4 space-y-2"></div>

          <!-- Right 8 cols: Active Lesson & Mini Check -->
          <div id="scratch-lesson-card" class="xl:col-span-8 rounded-xl bg-[#060b16] border border-slate-800 p-4 sm:p-5 space-y-4"></div>
        </div>
      </section>

    </main>

    <!-- FOOTER -->
    <footer class="no-print border-t border-slate-800/90 bg-[#060b16]/95 mt-6">
      <div class="max-w-[1680px] mx-auto px-3 sm:px-6 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-mono text-slate-400">
        <div>
          QUEBEC WORLD V6 &bull; ENTITY <span class="text-slate-200">K2026244798</span> &bull; <span class="text-amber-300">DEMO MODE — NON-SETTLEMENT</span>
        </div>
        <div>
          Build <span class="text-sky-400">v6.0.0-demo1</span> &bull; Gateway <span class="text-emerald-400">127.0.0.1:8787</span>
        </div>
      </div>
    </footer>
  </div>

  <!-- DISTRIBUTION PACKET MODAL (LEARNER / EDUCATOR) -->
  <div id="packet-modal" class="no-print fixed inset-0 z-50 hidden bg-black/75 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="packet-modal-title">
    <div class="w-full max-w-2xl rounded-2xl bg-[#0f172a] border border-slate-700 p-5 space-y-4 shadow-2xl">
      <div class="flex items-center justify-between border-b border-slate-800 pb-3">
        <div>
          <span id="packet-modal-tag" class="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-sky-400/15 text-sky-300 border border-sky-400/30">PACKET</span>
          <h3 id="packet-modal-title" class="text-base font-extrabold text-white mt-1">Distribution Packet</h3>
        </div>
        <button id="close-packet-modal-btn" type="button" class="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300">&times;</button>
      </div>
      <pre id="packet-modal-body" class="max-h-80 overflow-auto p-3.5 rounded-xl bg-[#060b16] border border-slate-800 text-xs font-mono text-slate-200 whitespace-pre-wrap leading-relaxed"></pre>
      <div class="flex items-center justify-between gap-2">
        <span id="packet-modal-status" class="text-xs font-mono text-emerald-400"></span>
        <div class="flex items-center gap-2">
          <button id="download-packet-btn" type="button" class="px-3.5 py-2 rounded-xl text-xs font-mono font-bold bg-sky-400 hover:bg-sky-300 text-slate-950 transition">
            Download Packet
          </button>
          <button id="close-packet-modal-done" type="button" class="px-3.5 py-2 rounded-xl text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition">
            Close
          </button>
        </div>
      </div>
    </div>
  </div>

  <script>
    (function () {
      'use strict';

      const STORAGE_KEY = 'quebec_world_v6_research_3d_studio_v1';
      const ZAR_RATE = 18.4;

      // =====================================================================
      // CATALOG DATA: RESEARCH MODULES, LEARNER/EDUCATOR KITS, 4 VEHICLES,
      // BOM TEMPLATES & LEARN FROM SCRATCH STEPS
      // =====================================================================
      const INITIAL_RESEARCH_MODULES = [
        {
          id: 'rd11-19',
          code: 'QW-V6-RD11..19',
          name: 'Quebec Institute R&D (RD11–RD19)',
          lead: 'Dr. T. Mokoena',
          trl: 'TRL 7',
          allocationQbc: 140000,
          progress: 78,
          milestone: 'Autonomous robotics & sky-tech flight telemetry validation',
        },
        {
          id: 'oceansort',
          code: 'OCN-AI-01',
          name: 'OceanSort AI-01 Marine Array',
          lead: 'C. Naidoo',
          trl: 'TRL 7',
          allocationQbc: 95000,
          progress: 72,
          milestone: 'Coastal & island debris sorting vision pipeline',
        },
        {
          id: 'riverguard',
          code: 'RVR-GRD-AI',
          name: 'RiverGuard AI Basin Sentinel',
          lead: 'L. Dlamini',
          trl: 'TRL 6',
          allocationQbc: 75000,
          progress: 66,
          milestone: 'Basin water-level & sediment anomaly alert nodes',
        },
        {
          id: 'battery29',
          code: 'MGRD-BAT-29',
          name: 'Microgrid Battery 29 Storage',
          lead: 'S. van der Merwe',
          trl: 'TRL 8',
          allocationQbc: 110000,
          progress: 86,
          milestone: 'High-cycle peak load shaving & island microgrid sync',
        },
        {
          id: 'smart-tv-stereo',
          code: 'STV-MTS-V6',
          name: 'Smart TV & Multi-Transport Stereo',
          lead: 'K. Pillay',
          trl: 'TRL 7',
          allocationQbc: 65000,
          progress: 74,
          milestone: 'Spatial audio & multi-transport display bridge',
        },
        {
          id: 'auto-assembly',
          code: 'SKY-AUTO-ASM',
          name: 'Sky Tech Autonomous Assembly',
          lead: 'R. Botha',
          trl: 'TRL 7',
          allocationQbc: 115000,
          progress: 80,
          milestone: 'Synchronized multi-arm chassis & 4-vehicle bay orchestration',
        },
      ];

      const LEARNER_PACKETS = [
        {
          id: 'LP-01',
          title: 'Packet L1: Reading 3D Assembly Bays & Telemetry',
          level: 'Foundation',
          summary: 'Learn how robotic stations, conveyors, and farm/vehicle bays map to live progress states.',
        },
        {
          id: 'LP-02',
          title: 'Packet L2: Bill of Materials (BOM) to Receipt Math',
          level: 'Applied',
          summary: 'Trace part quantities, QbC unit values, labor hours, and non-settlement ZAR reference totals.',
        },
        {
          id: 'LP-03',
          title: 'Packet L3: Research Grants & Module Milestones',
          level: 'Systems',
          summary: 'Inspect how grant allocations shift priority across RD11–RD19, OceanSort, RiverGuard, and Battery 29.',
        },
      ];

      const LEARNER_CHECKLIST_ITEMS = [
        { id: 'chk-1', text: 'Switch between Megafactory, Smart Farm, and 4-Vehicle Line in 3D view' },
        { id: 'chk-2', text: 'Adjust a research module grant slider and dispatch a Lv.10 research crew' },
        { id: 'chk-3', text: 'Update a vehicle assembly stage and observe completion percentage change' },
        { id: 'chk-4', text: 'Generate and copy/download a BOM Manufacturing Receipt' },
      ];

      const EDUCATOR_MODULES = [
        {
          id: 'EM-01',
          title: 'Facilitator Guide: 60-Min Studio Walkthrough',
          duration: '60 mins',
          focus: 'Guided lab sequence from Learn From Scratch through 3D inspection and receipt auditing.',
        },
        {
          id: 'EM-02',
          title: 'Lesson Plan: Applied Systems & Resource Trade-Offs',
          duration: '90 mins',
          focus: 'Comparing grant allocations, crew dispatches, and BOM cost drivers across 4 vehicle types.',
        },
        {
          id: 'EM-03',
          title: 'Safety & Demo Governance Brief (K2026244798)',
          duration: '20 mins',
          focus: 'Enforcing DEMO MODE — NON-SETTLEMENT rules and local gateway (127.0.0.1:8787) boundaries.',
        },
      ];

      const INITIAL_VEHICLES = [
        {
          id: 'veh-1',
          name: '1. Jozi EV Rover',
          code: 'VEH-JZI-01',
          stage: 'Drivetrain & Pack Integration',
          progress: 82,
          color: '#38bdf8',
          laborHrs: 18.5,
          bom: [
            { item: 'Dual-Motor EV Drivetrain Module', qty: 1, unitQbc: 6400 },
            { item: 'Solid-State Cell Pack (96 kWh)', qty: 2, unitQbc: 4200 },
            { item: 'Urban LIDAR & Chassis Frame', qty: 1, unitQbc: 3800 },
          ],
        },
        {
          id: 'veh-2',
          name: '2. Sky Transport Shuttle',
          code: 'VEH-SKY-02',
          stage: 'Avionics & Lift Rotor Calibration',
          progress: 68,
          color: '#10b981',
          laborHrs: 26.0,
          bom: [
            { item: 'Tilt-Rotor Lift Pod Assembly', qty: 4, unitQbc: 5500 },
            { item: 'Composite Airframe Shell', qty: 1, unitQbc: 9200 },
            { item: 'Flight Telemetry & Stereo Bus', qty: 1, unitQbc: 4600 },
          ],
        },
        {
          id: 'veh-3',
          name: '3. Hydro-Agri Hauler',
          code: 'VEH-AGRI-03',
          stage: 'Harvest Bed & Nutrient Tank Fit',
          progress: 75,
          color: '#f59e0b',
          laborHrs: 16.0,
          bom: [
            { item: 'Modular Harvest Hopper Bay', qty: 1, unitQbc: 4900 },
            { item: 'Precision Irrigation Pump Rig', qty: 2, unitQbc: 1850 },
            { item: 'All-Terrain Suspension Bogie', qty: 2, unitQbc: 2700 },
          ],
        },
        {
          id: 'veh-4',
          name: '4. Subterranean TBM Carrier',
          code: 'VEH-TBM-04',
          stage: 'Cutterhead & Conveyor Alignment',
          progress: 61,
          color: '#a78bfa',
          laborHrs: 34.0,
          bom: [
            { item: 'Micro-Cutterhead Drive Ring', qty: 1, unitQbc: 12500 },
            { item: 'Hydraulic Thrust Jack Array', qty: 6, unitQbc: 2400 },
            { item: 'Muck Conveyor & Liner Seal Kit', qty: 1, unitQbc: 5800 },
          ],
        },
      ];

      const SCENE_BOM_TEMPLATES = {
        megafactory: {
          title: 'Megafactory Assembly Line Receipt',
          stationCode: 'MEGA-ASM-LINE-01',
          laborHrs: 28.0,
          bom: [
            { item: '6-Axis Robotic Welding & Assembly Arm', qty: 4, unitQbc: 7200 },
            { item: 'High-Speed Conveyor & Optical Gate', qty: 2, unitQbc: 3600 },
            { item: 'Microgrid Battery 29 Buffer Rack', qty: 1, unitQbc: 8500 },
          ],
        },
        farm: {
          title: 'Smart Farm Assembly & Hydroponic Bay Receipt',
          stationCode: 'FARM-HYDRO-BAY-02',
          laborHrs: 14.5,
          bom: [
            { item: 'Automated Vertical Hydroponic Pod', qty: 6, unitQbc: 2300 },
            { item: 'Solar-Smart Irrigation Controller', qty: 3, unitQbc: 1650 },
            { item: 'RiverGuard / Crop Sensor Node', qty: 4, unitQbc: 950 },
          ],
        },
      };

      const SCRATCH_STEPS = [
        {
          id: 1,
          title: 'Step 1: Quebec World V6 & Demo Mode',
          subtitle: 'Entity K2026244798, v6.0.0-demo1, local gateway 127.0.0.1:8787',
          explanation:
            'Quebec World V6 runs under Entity K2026244798 in DEMO MODE — NON-SETTLEMENT. Every credit (QbC) or Rand (ZAR) figure shown in this studio is a simulation figure for research, learning, and workflow testing—never real-world financial settlement.',
          takeaway: 'Always verify the DEMO MODE — NON-SETTLEMENT badge and Entity K2026244798 when reviewing figures or exporting receipts.',
          question: 'What does DEMO MODE — NON-SETTLEMENT mean for QbC and ZAR values in this studio?',
          options: [
            'They are simulated demo/training figures with no real-world financial settlement.',
            'They automatically wire live bank funds over the internet.',
            'They disable all 3D and research controls.',
          ],
          correctIndex: 0,
          jumpPanel: 'research',
          jumpLabel: 'Explore Research Modules',
        },
        {
          id: 2,
          title: 'Step 2: Reading 3D Scenes & Assembly Stages',
          subtitle: 'Megafactory, Smart Farm & 4-Vehicle Line in live 3D',
          explanation:
            'In the Live 3D Assembly Viewport, you can switch between the Megafactory line, the Smart Farm assembly bay, and the 4-Vehicle Assembly Line (Jozi EV Rover, Sky Transport Shuttle, Hydro-Agri Hauler, Subterranean TBM Carrier). Dragging orbits the camera, while stage selectors and speed sliders update live progress.',
          takeaway: 'Changing a vehicle stage or advancing assembly progress updates both the live viewport telemetry and the KPI strip.',
          question: 'How many vehicles are tracked on the 4-Vehicle Assembly Line?',
          options: ['Two vehicles', 'Four vehicles', 'Ten vehicles'],
          correctIndex: 1,
          jumpPanel: 'assembly3d',
          jumpLabel: 'Open Live 3D Assembly',
        },
        {
          id: 3,
          title: 'Step 3: Bill of Materials (BOM) to Receipt',
          subtitle: 'Turning parts, labor hours & QbC into an itemized receipt',
          explanation:
            'Each scene or vehicle has a Bill of Materials (BOM) listing parts, quantities, unit QbC costs, and robotics/labor hours. Issuing a Manufacturing Receipt creates a timestamped SAST record with QbC total, ZAR demo equivalent, copyable text, printable sheet, and .TXT download.',
          takeaway: 'Every issued receipt is saved in the Issued Receipts Ledger so learners and auditors can compare builds.',
          question: 'What information is included on a generated Manufacturing Receipt?',
          options: [
            'Only a single total number with no parts list',
            'Receipt ID, SAST timestamp, BOM line items, labor hours, and QbC/ZAR totals',
            'External social media login tokens',
          ],
          correctIndex: 1,
          jumpPanel: 'receipts',
          jumpLabel: 'Open Manufacturing Receipt',
        },
        {
          id: 4,
          title: 'Step 4: Research Grants & Crew Dispatches',
          subtitle: 'Allocating resources across RD11–RD19, OceanSort, RiverGuard & Battery 29',
          explanation:
            'Research modules represent active tracks across the Quebec Institute and Sky Technology Centre. Adjusting grant allocations rebalances funding shares, and clicking "Dispatch Research Crew (Lv.10)" logs a crew run while advancing module readiness.',
          takeaway: 'Balanced allocation and regular crew dispatches keep research milestones moving forward.',
          question: 'What happens when you click "Dispatch Research Crew (Lv.10)"?',
          options: [
            'It deletes all research modules',
            'It logs a Level 10 crew dispatch and advances module progress',
            'It hides the top status bar',
          ],
          correctIndex: 1,
          jumpPanel: 'research',
          jumpLabel: 'Go to Research Panel',
        },
        {
          id: 5,
          title: 'Step 5: Learner & Educator Distribution Kits',
          subtitle: 'Running workshops, checklists & rubrics smoothly',
          explanation:
            'Learners use structured study packets and an interactive lab checklist to master each step, while educators use facilitator guides, lesson durations, assessment rubrics, and printable/downloadable kits to run structured sessions.',
          takeaway: 'Use Learner Kit Packet and Educator Kit Packet to export clean text kits for offline or printed study.',
          question: 'Which tools help run a structured class or self-paced study session?',
          options: [
            'Learner Kit Packet, study checklist, Educator Kit Packet & rubric',
            'Only raw unformatted console logs',
            'Browser cache deletion only',
          ],
          correctIndex: 0,
          jumpPanel: 'materials',
          jumpLabel: 'Open Learner & Educator Material',
        },
      ];

      // =====================================================================
      // STATE MANAGEMENT
      // =====================================================================
      function createDefaultState() {
        const firstReceipt = buildReceiptObject('veh-1', INITIAL_VEHICLES, 'QWC-MFG-8001', 'Initial Demo Build');
        return {
          activePanel: 'overview',
          activeScene: 'megafactory',
          animRunning: true,
          animSpeed: 1.0,
          selectedReceiptTarget: 'veh-1',
          researchModules: INITIAL_RESEARCH_MODULES.map((m) => ({ ...m })),
          researchDispatches: [
            {
              id: 'RDISP-101',
              moduleCode: 'QW-V6-RD11..19',
              moduleName: 'Quebec Institute R&D (RD11–RD19)',
              crew: 48,
              time: 'Genesis',
              note: 'Initial Lv.10 research telemetry & bench alignment.',
            },
          ],
          checkedLabs: ['chk-1'],
          vehicles: INITIAL_VEHICLES.map((v) => ({ ...v, bom: v.bom.map((b) => ({ ...b })) })),
          receipts: [firstReceipt],
          activeReceipt: firstReceipt,
          scratchStepIndex: 0,
          completedScratchSteps: [],
          scratchAnswers: {},
        };
      }

      function formatSASTTime() {
        try {
          return (
            new Date().toLocaleTimeString('en-ZA', {
              timeZone: 'Africa/Johannesburg',
              hour12: false,
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            }) + ' SAST'
          );
        } catch (_e) {
          return new Date().toTimeString().slice(0, 8) + ' SAST';
        }
      }

      function buildReceiptObject(targetKey, vehiclesList, customId, customTime) {
        const nowTime = customTime || formatSASTTime();
        const id = customId || 'QWC-MFG-' + Math.floor(8010 + Math.random() * 1980);

        if (targetKey && targetKey.startsWith('veh-')) {
          const v = vehiclesList.find((x) => x.id === targetKey) || vehiclesList[0];
          const subtotal = v.bom.reduce((s, row) => s + row.qty * row.unitQbc, 0);
          const laborQbc = Math.round(v.laborHrs * 140);
          const totalQbc = subtotal + laborQbc;
          const totalZar = Math.round(totalQbc * ZAR_RATE);
          return {
            id,
            targetKey: v.id,
            title: `${v.name} Manufacturing Receipt`,
            stationCode: v.code,
            stage: v.stage,
            progress: v.progress,
            timestamp: nowTime,
            laborHrs: v.laborHrs,
            bom: [...v.bom, { item: 'Assembly Bay Robotics & QC Labor', qty: 1, unitQbc: laborQbc }],
            totalQbc,
            totalZar,
          };
        }

        const tpl = SCENE_BOM_TEMPLATES[targetKey] || SCENE_BOM_TEMPLATES.megafactory;
        const subtotal = tpl.bom.reduce((s, row) => s + row.qty * row.unitQbc, 0);
        const laborQbc = Math.round(tpl.laborHrs * 140);
        const totalQbc = subtotal + laborQbc;
        const totalZar = Math.round(totalQbc * ZAR_RATE);
        return {
          id,
          targetKey: targetKey || 'megafactory',
          title: tpl.title,
          stationCode: tpl.stationCode,
          stage: targetKey === 'farm' ? 'Automated Hydroponic & Harvest Cycle' : 'Multi-Arm Chassis Line Active',
          progress: 78,
          timestamp: nowTime,
          laborHrs: tpl.laborHrs,
          bom: [...tpl.bom, { item: 'Autonomous Line Operations & QC', qty: 1, unitQbc: laborQbc }],
          totalQbc,
          totalZar,
        };
      }

      let state = loadState();

      function loadState() {
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          if (!raw) return createDefaultState();
          const parsed = JSON.parse(raw);
          const def = createDefaultState();
          return {
            ...def,
            ...parsed,
            researchModules: Array.isArray(parsed.researchModules) ? parsed.researchModules : def.researchModules,
            researchDispatches: Array.isArray(parsed.researchDispatches) ? parsed.researchDispatches : def.researchDispatches,
            checkedLabs: Array.isArray(parsed.checkedLabs) ? parsed.checkedLabs : def.checkedLabs,
            vehicles: Array.isArray(parsed.vehicles) ? parsed.vehicles : def.vehicles,
            receipts: Array.isArray(parsed.receipts) && parsed.receipts.length > 0 ? parsed.receipts : def.receipts,
            activeReceipt: parsed.activeReceipt || def.activeReceipt,
            completedScratchSteps: Array.isArray(parsed.completedScratchSteps) ? parsed.completedScratchSteps : [],
            scratchAnswers: parsed.scratchAnswers && typeof parsed.scratchAnswers === 'object' ? parsed.scratchAnswers : {},
          };
        } catch (_e) {
          return createDefaultState();
        }
      }

      function saveState() {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (_e) {
          // Ignore storage errors
        }
      }

      function escapeHtml(s) {
        return String(s)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;');
      }

      function showToast(msg) {
        const banner = document.getElementById('toast-banner');
        const textEl = document.getElementById('toast-banner-text');
        if (!banner || !textEl) return;
        textEl.textContent = msg;
        banner.classList.remove('hidden');
      }

      // =====================================================================
      // PANEL NAVIGATION & RENDER ORCHESTRATION
      // =====================================================================
      function setActivePanel(panelKey) {
        state.activePanel = panelKey;
        document.querySelectorAll('.panel-nav-btn').forEach((btn) => {
          const isMatch = btn.getAttribute('data-panel') === panelKey;
          btn.className = isMatch
            ? 'panel-nav-btn px-3 py-1.5 rounded-xl text-xs font-mono font-bold bg-sky-400 text-slate-950 transition'
            : 'panel-nav-btn px-3 py-1.5 rounded-xl text-xs font-mono bg-[#0f172a] hover:bg-slate-800 text-slate-300 border border-slate-800 transition';
        });

        document.querySelectorAll('.studio-section').forEach((sec) => {
          if (panelKey === 'overview') {
            sec.classList.remove('hidden');
          } else {
            const matchId = 'section-' + panelKey;
            if (sec.id === matchId) sec.classList.remove('hidden');
            else sec.classList.add('hidden');
          }
        });

        if (panelKey === 'overview' || panelKey === 'assembly3d') {
          resize3DViewport();
        }
        saveState();
      }

      function renderAll() {
        renderKPIs();
        renderResearchPanel();
        renderMaterialsPanel();
        renderVehicles4Panel();
        renderReceiptPanel();
        renderScratchPanel();
        update3DHudText();
        saveState();
      }

      function renderKPIs() {
        const totalQbc = state.researchModules.reduce((s, m) => s + Number(m.allocationQbc || 0), 0);
        const totalZar = Math.round(totalQbc * ZAR_RATE);
        document.getElementById('kpi-research-qbc').textContent = `${totalQbc.toLocaleString()} QbC`;
        document.getElementById('kpi-research-zar').textContent = `R ${totalZar.toLocaleString()} ZAR Demo Grant`;

        document.getElementById('kpi-checklist-progress').textContent = `${state.checkedLabs.length} / ${LEARNER_CHECKLIST_ITEMS.length} Labs`;

        const avgVeh = Math.round(
          state.vehicles.reduce((s, v) => s + Number(v.progress || 0), 0) / Math.max(1, state.vehicles.length)
        );
        const sceneLabels = {
          megafactory: 'MEGAFACTORY',
          farm: 'SMART FARM',
          vehicles4: '4-VEHICLE LINE',
        };
        document.getElementById('kpi-scene-badge').textContent = sceneLabels[state.activeScene] || 'MEGAFACTORY';
        document.getElementById('kpi-avg-assembly').textContent = `${avgVeh}% Avg Fleet`;

        document.getElementById('kpi-receipt-count').textContent = `${state.receipts.length} RECEIPTS`;
        document.getElementById('kpi-scratch-score').textContent = `${state.completedScratchSteps.length} / ${SCRATCH_STEPS.length} Steps`;
        const latest = state.activeReceipt || state.receipts[0];
        if (latest) {
          document.getElementById('kpi-latest-receipt').textContent = `${latest.id} • ${latest.totalQbc.toLocaleString()} QbC`;
        }
      }

      // =====================================================================
      // 1. RESEARCH ALLOCATION & MODULES
      // =====================================================================
      function renderResearchPanel() {
        const gridEl = document.getElementById('research-modules-grid');
        const barsEl = document.getElementById('research-bars-list');
        const selectEl = document.getElementById('research-dispatch-select');
        const logEl = document.getElementById('research-dispatch-log');
        const totalBadge = document.getElementById('research-total-qbc-badge');
        const countBadge = document.getElementById('research-dispatch-count');

        const totalGrant = Math.max(1, state.researchModules.reduce((s, m) => s + Number(m.allocationQbc || 0), 0));
        if (totalBadge) totalBadge.textContent = `${totalGrant.toLocaleString()} QbC`;
        if (countBadge) countBadge.textContent = `${state.researchDispatches.length} runs`;

        if (selectEl) {
          const prev = selectEl.value;
          selectEl.innerHTML = state.researchModules
            .map((m) => `<option value="${escapeHtml(m.id)}">${escapeHtml(m.code)} — ${escapeHtml(m.name)}</option>`)
            .join('');
          if (prev && state.researchModules.some((m) => m.id === prev)) selectEl.value = prev;
        }

        if (gridEl) {
          gridEl.innerHTML = state.researchModules
            .map((m, idx) => {
              const sharePct = ((m.allocationQbc / totalGrant) * 100).toFixed(1);
              return `
                <div class="rounded-xl bg-[#060b16]/95 border border-slate-800 hover:border-sky-400/40 p-3.5 flex flex-col justify-between gap-2.5 transition">
                  <div class="flex items-start justify-between gap-2">
                    <div>
                      <div class="text-[10px] font-mono text-sky-400">${escapeHtml(m.code)} &bull; ${escapeHtml(m.trl)} &bull; Lead: ${escapeHtml(m.lead)}</div>
                      <div class="text-xs sm:text-sm font-bold text-white mt-0.5">${escapeHtml(m.name)}</div>
                    </div>
                    <span class="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-400/10 text-emerald-300 border border-emerald-400/25 shrink-0">
                      ${sharePct}%
                    </span>
                  </div>

                  <p class="text-[11px] text-slate-400 leading-snug">${escapeHtml(m.milestone)}</p>

                  <div class="space-y-1">
                    <div class="flex items-center justify-between text-[11px] font-mono">
                      <span class="text-slate-400">Grant: <strong class="text-sky-300">${Number(m.allocationQbc).toLocaleString()} QbC</strong></span>
                      <span class="text-emerald-400">Readiness: ${m.progress}%</span>
                    </div>
                    <input
                      type="range"
                      min="20000"
                      max="250000"
                      step="5000"
                      value="${m.allocationQbc}"
                      data-alloc-idx="${idx}"
                      aria-label="Grant allocation for ${escapeHtml(m.name)}"
                      class="alloc-slider w-full accent-sky-400 cursor-pointer"
                    />
                    <div class="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div class="h-full rounded-full bg-emerald-400" style="width: ${Math.min(100, m.progress)}%"></div>
                    </div>
                  </div>
                </div>
              `;
            })
            .join('');

          gridEl.querySelectorAll('.alloc-slider').forEach((slider) => {
            slider.addEventListener('input', (e) => {
              const idx = Number(e.target.getAttribute('data-alloc-idx'));
              if (state.researchModules[idx]) {
                state.researchModules[idx].allocationQbc = Number(e.target.value);
                renderAll();
              }
            });
          });
        }

        if (barsEl) {
          barsEl.innerHTML = state.researchModules
            .map((m) => {
              const pct = Math.round((m.allocationQbc / totalGrant) * 100);
              return `
                <div class="space-y-1">
                  <div class="flex justify-between text-[11px] font-mono">
                    <span class="text-slate-200 truncate pr-2">${escapeHtml(m.code)}</span>
                    <span class="text-sky-300 shrink-0">${Number(m.allocationQbc).toLocaleString()} QbC (${pct}%)</span>
                  </div>
                  <div class="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div class="h-full rounded-full bg-sky-400" style="width: ${pct}%"></div>
                  </div>
                </div>
              `;
            })
            .join('');
        }

        if (logEl) {
          logEl.innerHTML = state.researchDispatches
            .map(
              (d) => `
              <div class="p-2 rounded-lg bg-[#0f172a] border border-slate-800 text-[11px] font-mono space-y-0.5">
                <div class="flex justify-between text-emerald-400 font-bold">
                  <span>${escapeHtml(d.id)} &bull; ${escapeHtml(d.moduleCode)}</span>
                  <span class="text-slate-400">${escapeHtml(d.time)}</span>
                </div>
                <div class="text-slate-200">+${escapeHtml(String(d.crew))} Lv.10 Crew &mdash; ${escapeHtml(d.note)}</div>
              </div>
            `
            )
            .join('');
        }
      }

      document.getElementById('dispatch-research-crew-btn')?.addEventListener('click', () => {
        const modId = document.getElementById('research-dispatch-select')?.value;
        const mod = state.researchModules.find((m) => m.id === modId) || state.researchModules[0];
        if (!mod) return;

        const crew = Math.floor(35 + Math.random() * 45);
        mod.progress = Math.min(100, mod.progress + 5);
        const nowStr = formatSASTTime();
        const runId = 'RDISP-' + Math.floor(105 + Math.random() * 890);

        state.researchDispatches.unshift({
          id: runId,
          moduleCode: mod.code,
          moduleName: mod.name,
          crew,
          time: nowStr,
          note: `${mod.name} readiness now ${mod.progress}%.`,
        });
        if (state.researchDispatches.length > 15) state.researchDispatches.pop();

        showToast(`Dispatched ${crew} Lv.10 researchers to ${mod.code} (${mod.progress}% readiness).`);
        renderAll();
      });

      // =====================================================================
      // 2. LEARNER & EDUCATOR DISTRIBUTION MATERIAL
      // =====================================================================
      function renderMaterialsPanel() {
        const lpList = document.getElementById('learner-packets-list');
        const chkList = document.getElementById('learner-checklist');
        const doneBadge = document.getElementById('learner-done-badge');
        const emList = document.getElementById('educator-modules-list');

        if (doneBadge) doneBadge.textContent = `${state.checkedLabs.length}/${LEARNER_CHECKLIST_ITEMS.length} checked`;

        if (lpList) {
          lpList.innerHTML = LEARNER_PACKETS.map(
            (p) => `
            <div class="p-3 rounded-xl bg-[#0f172a] border border-slate-800 space-y-1">
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-bold text-white">${escapeHtml(p.title)}</span>
                <span class="px-2 py-0.5 rounded text-[10px] font-mono bg-sky-400/10 text-sky-300 border border-sky-400/25">${escapeHtml(p.level)}</span>
              </div>
              <p class="text-[11px] text-slate-400 leading-snug">${escapeHtml(p.summary)}</p>
            </div>
          `
          ).join('');
        }

        if (chkList) {
          chkList.innerHTML = LEARNER_CHECKLIST_ITEMS.map((item) => {
            const checked = state.checkedLabs.includes(item.id);
            return `
              <label class="flex items-center gap-2.5 p-2 rounded-lg bg-[#0f172a]/80 border border-slate-800/90 text-xs text-slate-200 cursor-pointer hover:border-sky-400/40 transition">
                <input type="checkbox" data-chk-id="${escapeHtml(item.id)}" ${checked ? 'checked' : ''} class="lab-chk w-4 h-4 accent-sky-400 rounded cursor-pointer" />
                <span class="${checked ? 'line-through text-slate-400' : ''}">${escapeHtml(item.text)}</span>
              </label>
            `;
          }).join('');

          chkList.querySelectorAll('.lab-chk').forEach((cb) => {
            cb.addEventListener('change', () => {
              const id = cb.getAttribute('data-chk-id');
              if (!id) return;
              if (cb.checked) {
                if (!state.checkedLabs.includes(id)) state.checkedLabs.push(id);
              } else {
                state.checkedLabs = state.checkedLabs.filter((x) => x !== id);
              }
              renderAll();
            });
          });
        }

        if (emList) {
          emList.innerHTML = EDUCATOR_MODULES.map(
            (m) => `
            <div class="p-3 rounded-xl bg-[#0f172a] border border-slate-800 space-y-1">
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-bold text-white">${escapeHtml(m.title)}</span>
                <span class="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-400/10 text-emerald-300 border border-emerald-400/25">${escapeHtml(m.duration)}</span>
              </div>
              <p class="text-[11px] text-slate-400 leading-snug">${escapeHtml(m.focus)}</p>
            </div>
          `
          ).join('');
        }
      }

      // Distribution Kit Modal
      const packetModal = document.getElementById('packet-modal');
      const packetTag = document.getElementById('packet-modal-tag');
      const packetTitle = document.getElementById('packet-modal-title');
      const packetBody = document.getElementById('packet-modal-body');
      const packetStatus = document.getElementById('packet-modal-status');
      let activePacketFilename = 'quebec-world-v6-kit.txt';

      function openDistributionKit(kind) {
        if (kind === 'learner') {
          activePacketFilename = 'quebec-world-v6-learner-kit.txt';
          packetTag.textContent = 'LEARNER DISTRIBUTION PACKET';
          packetTitle.textContent = 'Quebec World V6 — Learner Study & Lab Packet';
          const lines = [
            'ENTITY: K2026244798 | BUILD: v6.0.0-demo1 | MODE: DEMO MODE — NON-SETTLEMENT',
            'GATEWAY: 127.0.0.1:8787',
            '',
            '--- LEARNER PACKETS ---',
            ...LEARNER_PACKETS.map((p) => `[${p.id}] ${p.title} (${p.level})\n  ${p.summary}`),
            '',
            '--- LAB CHECKLIST STATUS ---',
            ...LEARNER_CHECKLIST_ITEMS.map((c) => {
              const done = state.checkedLabs.includes(c.id) ? '[X]' : '[ ]';
              return `${done} ${c.text}`;
            }),
          ];
          packetBody.textContent = lines.join('\n');
        } else {
          activePacketFilename = 'quebec-world-v6-educator-kit.txt';
          packetTag.textContent = 'EDUCATOR DISTRIBUTION PACKET';
          packetTitle.textContent = 'Quebec World V6 — Educator Facilitator & Rubric Kit';
          const lines = [
            'ENTITY: K2026244798 | BUILD: v6.0.0-demo1 | MODE: DEMO MODE — NON-SETTLEMENT',
            'GATEWAY: 127.0.0.1:8787',
            '',
            '--- EDUCATOR MODULES ---',
            ...EDUCATOR_MODULES.map((m) => `[${m.id}] ${m.title} (${m.duration})\n  ${m.focus}`),
            '',
            '--- ASSESSMENT RUBRIC ---',
            '- Assembly & Telemetry Accuracy: 35%',
            '- BOM & Manufacturing Receipt Audit: 35%',
            '- Non-Settlement Demo Governance: 30%',
          ];
          packetBody.textContent = lines.join('\n');
        }
        packetStatus.textContent = '';
        packetModal.classList.remove('hidden');
      }

      document.getElementById('open-learner-kit-btn')?.addEventListener('click', () => openDistributionKit('learner'));
      document.getElementById('open-educator-kit-btn')?.addEventListener('click', () => openDistributionKit('educator'));

      function closePacketModal() {
        packetModal.classList.add('hidden');
      }
      document.getElementById('close-packet-modal-btn')?.addEventListener('click', closePacketModal);
      document.getElementById('close-packet-modal-done')?.addEventListener('click', closePacketModal);

      function triggerTextDownload(filename, textContent) {
        const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }

      document.getElementById('download-packet-btn')?.addEventListener('click', () => {
        triggerTextDownload(activePacketFilename, packetBody.textContent || '');
        packetStatus.textContent = `Downloaded ${activePacketFilename}`;
      });

      // =====================================================================
      // 3. LIVE 3D ASSEMBLY VIEWPORT (THREE.JS + 2D FALLBACK + 4 VEHICLES)
      // =====================================================================
      const VEHICLE_STAGES = [
        'Chassis & Frame Prep',
        'Drivetrain & Pack Integration',
        'Avionics & Lift Rotor Calibration',
        'Harvest Bed & Nutrient Tank Fit',
        'Cutterhead & Conveyor Alignment',
        'Final QA & Rollout',
      ];

      function renderVehicles4Panel() {
        const listEl = document.getElementById('vehicles-4-list');
        if (!listEl) return;

        listEl.innerHTML = state.vehicles
          .map((v, idx) => {
            const stageOptions = VEHICLE_STAGES.map(
              (st) => `<option value="${escapeHtml(st)}" ${v.stage === st ? 'selected' : ''}>${escapeHtml(st)}</option>`
            ).join('');

            return `
              <div class="p-3 rounded-xl bg-[#0f172a] border border-slate-800 space-y-2">
                <div class="flex items-center justify-between gap-2">
                  <div class="flex items-center gap-2">
                    <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${escapeHtml(v.color)}"></span>
                    <span class="text-xs font-bold text-white">${escapeHtml(v.name)}</span>
                  </div>
                  <span class="text-xs font-mono font-bold text-sky-300 tabular-nums">${v.progress}%</span>
                </div>

                <div class="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div class="h-full rounded-full bg-emerald-400" style="width:${Math.min(100, v.progress)}%"></div>
                </div>

                <div class="flex items-center gap-2">
                  <select data-veh-stage-idx="${idx}" aria-label="Assembly stage for ${escapeHtml(v.name)}" class="veh-stage-select flex-1 px-2 py-1 rounded-lg bg-[#060b16] border border-slate-700 text-[11px] font-mono text-slate-200 focus:outline-none focus:border-sky-400">
                    ${stageOptions}
                  </select>
                  <button type="button" data-veh-step-idx="${idx}" class="veh-step-btn px-2 py-1 rounded-lg text-[11px] font-mono font-bold bg-sky-400/15 hover:bg-sky-400/25 text-sky-300 border border-sky-400/30 transition">
                    +8%
                  </button>
                </div>
              </div>
            `;
          })
          .join('');

        listEl.querySelectorAll('.veh-stage-select').forEach((sel) => {
          sel.addEventListener('change', () => {
            const idx = Number(sel.getAttribute('data-veh-stage-idx'));
            if (state.vehicles[idx]) {
              state.vehicles[idx].stage = sel.value;
              showToast(`${state.vehicles[idx].name} stage -> ${sel.value}`);
              renderAll();
            }
          });
        });

        listEl.querySelectorAll('.veh-step-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            const idx = Number(btn.getAttribute('data-veh-step-idx'));
            const v = state.vehicles[idx];
            if (!v) return;
            v.progress = v.progress >= 100 ? 40 : Math.min(100, v.progress + 8);
            showToast(`${v.name} assembly progress: ${v.progress}%`);
            renderAll();
          });
        });
      }

      function setActiveScene(sceneKey) {
        state.activeScene = sceneKey;
        document.querySelectorAll('.scene-switch-btn').forEach((btn) => {
          const match = btn.getAttribute('data-scene') === sceneKey;
          btn.className = match
            ? 'scene-switch-btn px-3 py-1.5 rounded-xl text-xs font-mono font-bold bg-sky-400 text-slate-950 transition'
            : 'scene-switch-btn px-3 py-1.5 rounded-xl text-xs font-mono bg-[#060b16] hover:bg-slate-800 text-slate-300 border border-slate-800 transition';
        });
        rebuild3DSceneContent();
        update3DHudText();
        renderKPIs();
        saveState();
      }

      function update3DHudText() {
        const titleEl = document.getElementById('hud-scene-title');
        const stationEl = document.getElementById('hud-station-readout');
        const cycleEl = document.getElementById('hud-cycle-readout');

        if (state.activeScene === 'megafactory') {
          if (titleEl) titleEl.textContent = 'SCENE: MEGAFACTORY ASSEMBLY';
          if (stationEl) stationEl.textContent = '4 Robotic Arms + Conveyor + Battery 29 Rack • Drag to orbit';
          if (cycleEl) cycleEl.textContent = `Line Speed ${state.animSpeed.toFixed(1)}x • Cycle 78%`;
        } else if (state.activeScene === 'farm') {
          if (titleEl) titleEl.textContent = 'SCENE: SMART FARM ASSEMBLY & HYDRO BAYS';
          if (stationEl) stationEl.textContent = '6 Hydroponic Pods + Solar Irrigation + RiverGuard Array';
          if (cycleEl) cycleEl.textContent = `Growth & Harvest Loop ${state.animSpeed.toFixed(1)}x • Yield 92%`;
        } else {
          const avg = Math.round(
            state.vehicles.reduce((s, v) => s + Number(v.progress || 0), 0) / Math.max(1, state.vehicles.length)
          );
          if (titleEl) titleEl.textContent = 'SCENE: 4-VEHICLE ASSEMBLY LINE';
          if (stationEl) stationEl.textContent = 'Bay 1 EV Rover • Bay 2 Sky Shuttle • Bay 3 Agri Hauler • Bay 4 TBM';
          if (cycleEl) cycleEl.textContent = `Fleet Avg: ${avg}% • Speed ${state.animSpeed.toFixed(1)}x`;
        }
      }

      // Three.js Viewport Controller with Safe 2D Canvas Fallback
      let threeScene = null;
      let threeCamera = null;
      let threeRenderer = null;
      let sceneGroup = null;
      let animatedParts = [];
      let use2DFallback = false;
      let yawAngle = 0.65;
      let pitchAngle = 0.42;
      let isDragging3D = false;
      let lastPointerX = 0;
      let lastPointerY = 0;

      function init3DViewport() {
        const host = document.getElementById('three-canvas-host');
        const fallbackCanvas = document.getElementById('fallback-2d-canvas');
        const modeBadge = document.getElementById('hud-renderer-mode');

        try {
          if (typeof THREE === 'undefined' || !host) {
            throw new Error('Three.js unavailable');
          }
          const testCanvas = document.createElement('canvas');
          const gl = testCanvas.getContext('webgl') || testCanvas.getContext('experimental-webgl');
          if (!gl) throw new Error('WebGL context blocked');

          threeScene = new THREE.Scene();
          threeScene.background = new THREE.Color('#060b16');
          threeScene.fog = new THREE.FogExp2('#060b16', 0.032);

          const w = Math.max(300, host.clientWidth || 640);
          const h = Math.max(240, host.clientHeight || 400);
          threeCamera = new THREE.PerspectiveCamera(48, w / h, 0.1, 120);

          threeRenderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'default' });
          threeRenderer.setSize(w, h);
          threeRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
          host.innerHTML = '';
          host.appendChild(threeRenderer.domElement);

          const ambient = new THREE.AmbientLight(0xdbeafe, 0.85);
          threeScene.add(ambient);

          const dirLight = new THREE.DirectionalLight(0xffffff, 1.15);
          dirLight.position.set(10, 16, 12);
          threeScene.add(dirLight);

          const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.7);
          rimLight.position.set(-10, 8, -10);
          threeScene.add(rimLight);

          const grid = new THREE.GridHelper(22, 22, 0x1e3a5f, 0x111c33);
          grid.position.y = -1.2;
          threeScene.add(grid);

          sceneGroup = new THREE.Group();
          threeScene.add(sceneGroup);

          rebuild3DSceneContent();
          if (modeBadge) modeBadge.textContent = 'Three.js Live 3D';
          use2DFallback = false;
        } catch (_err) {
          use2DFallback = true;
          if (host) host.classList.add('hidden');
          if (fallbackCanvas) fallbackCanvas.classList.remove('hidden');
          if (modeBadge) modeBadge.textContent = '2D Assembly Radar Fallback';
          resize2DFallback();
        }

        // Pointer drag orbit for both Three.js and 2D fallback
        const pointerTarget = use2DFallback ? fallbackCanvas : host;
        if (pointerTarget) {
          pointerTarget.addEventListener('pointerdown', (e) => {
            isDragging3D = true;
            lastPointerX = e.clientX;
            lastPointerY = e.clientY;
          });
          window.addEventListener('pointerup', () => {
            isDragging3D = false;
          });
          window.addEventListener('pointermove', (e) => {
            if (!isDragging3D) return;
            const dx = e.clientX - lastPointerX;
            const dy = e.clientY - lastPointerY;
            lastPointerX = e.clientX;
            lastPointerY = e.clientY;
            yawAngle += dx * 0.008;
            pitchAngle = Math.max(0.12, Math.min(1.25, pitchAngle + dy * 0.006));
          });
        }

        window.addEventListener('resize', resize3DViewport);
      }

      function rebuild3DSceneContent() {
        animatedParts = [];
        if (!sceneGroup || typeof THREE === 'undefined') return;

        while (sceneGroup.children.length > 0) {
          sceneGroup.remove(sceneGroup.children[0]);
        }

        if (state.activeScene === 'megafactory') {
          // Conveyor rail
          const railGeo = new THREE.BoxGeometry(12, 0.35, 1.8);
          const railMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.35 });
          const rail = new THREE.Mesh(railGeo, railMat);
          rail.position.set(0, -0.8, 0);
          sceneGroup.add(rail);

          // Moving chassis blocks along conveyor
          for (let i = 0; i < 3; i++) {
            const boxGeo = new THREE.BoxGeometry(1.6, 0.9, 1.2);
            const boxMat = new THREE.MeshStandardMaterial({
              color: i === 1 ? 0x10b981 : 0x38bdf8,
              metalness: 0.4,
              roughness: 0.3,
            });
            const box = new THREE.Mesh(boxGeo, boxMat);
            box.position.set(-4 + i * 4, -0.15, 0);
            sceneGroup.add(box);
            animatedParts.push({ mesh: box, kind: 'conveyor', baseX: box.position.x });
          }

          // Robotic assembly arms
          [-2.5, 2.5].forEach((xPos, idx) => {
            const base = new THREE.Mesh(
              new THREE.CylinderGeometry(0.55, 0.7, 0.6, 16),
              new THREE.MeshStandardMaterial({ color: 0x334155 })
            );
            base.position.set(xPos, -0.9, 2.2);
            sceneGroup.add(base);

            const armPivot = new THREE.Group();
            armPivot.position.set(xPos, -0.5, 2.2);
            const arm = new THREE.Mesh(
              new THREE.BoxGeometry(0.32, 2.4, 0.32),
              new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.5, roughness: 0.25 })
            );
            arm.position.set(0, 1.1, -0.4);
            armPivot.add(arm);
            sceneGroup.add(armPivot);
            animatedParts.push({ mesh: armPivot, kind: 'arm', phase: idx * 1.4 });
          });
        } else if (state.activeScene === 'farm') {
          // 6 Hydroponic / Smart Farm pods
          for (let r = 0; r < 2; r++) {
            for (let c = 0; c < 3; c++) {
              const pod = new THREE.Mesh(
                new THREE.BoxGeometry(2.1, 0.7, 1.6),
                new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45 })
              );
              pod.position.set(-3.4 + c * 3.4, -0.8, -1.7 + r * 3.4);
              sceneGroup.add(pod);

              const canopy = new THREE.Mesh(
                new THREE.BoxGeometry(1.6, 0.45, 1.1),
                new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x064e3b, roughness: 0.4 })
              );
              canopy.position.set(pod.position.x, -0.2, pod.position.z);
              sceneGroup.add(canopy);
              animatedParts.push({ mesh: canopy, kind: 'crop', baseY: canopy.position.y, phase: c + r });
            }
          }
        } else {
          // 4-Vehicle Assembly Line side-by-side in 4 bays
          const bayPositions = [-5.4, -1.8, 1.8, 5.4];
          state.vehicles.forEach((v, idx) => {
            const x = bayPositions[idx] || 0;
            const pad = new THREE.Mesh(
              new THREE.BoxGeometry(2.5, 0.2, 4.4),
              new THREE.MeshStandardMaterial({ color: 0x1e293b })
            );
            pad.position.set(x, -1.05, 0);
            sceneGroup.add(pad);

            const bodyColor = new THREE.Color(v.color || '#38bdf8');
            const hull = new THREE.Mesh(
              new THREE.BoxGeometry(1.5, 0.9, 2.8),
              new THREE.MeshStandardMaterial({ color: bodyColor, metalness: 0.45, roughness: 0.3 })
            );
            hull.position.set(x, -0.45, 0);
            sceneGroup.add(hull);
            animatedParts.push({ mesh: hull, kind: 'vehicle', baseY: hull.position.y, phase: idx * 0.9 });
          });
        }
      }

      function resize2DFallback() {
        const canvas = document.getElementById('fallback-2d-canvas');
        if (!canvas || !canvas.parentElement) return;
        const rect = canvas.parentElement.getBoundingClientRect();
        canvas.width = Math.max(300, Math.floor(rect.width));
        canvas.height = Math.max(220, Math.floor(rect.height));
      }

      function resize3DViewport() {
        const host = document.getElementById('three-canvas-host');
        if (use2DFallback) {
          resize2DFallback();
          return;
        }
        if (threeRenderer && threeCamera && host) {
          const w = Math.max(300, host.clientWidth || 640);
          const h = Math.max(240, host.clientHeight || 400);
          threeCamera.aspect = w / h;
          threeCamera.updateProjectionMatrix();
          threeRenderer.setSize(w, h);
        }
      }

      let elapsedClock = 0;

      function animateLoop() {
        requestAnimationFrame(animateLoop);

        const stepDt = state.animRunning ? 0.016 * Number(state.animSpeed || 1) : 0;
        elapsedClock += stepDt;

        if (!use2DFallback && threeRenderer && threeScene && threeCamera) {
          const radius = 11.5;
          threeCamera.position.x = radius * Math.sin(yawAngle) * Math.cos(pitchAngle);
          threeCamera.position.y = Math.max(1.8, radius * Math.sin(pitchAngle));
          threeCamera.position.z = radius * Math.cos(yawAngle) * Math.cos(pitchAngle);
          threeCamera.lookAt(0, -0.3, 0);

          animatedParts.forEach((p) => {
            if (p.kind === 'conveyor') {
              const span = 12;
              const raw = ((p.baseX + 6 + elapsedClock * 1.4) % span) - 6;
              p.mesh.position.x = raw;
            } else if (p.kind === 'arm') {
              p.mesh.rotation.z = Math.sin(elapsedClock * 2.2 + p.phase) * 0.35;
            } else if (p.kind === 'crop') {
              p.mesh.position.y = p.baseY + Math.sin(elapsedClock * 1.8 + p.phase) * 0.08;
            } else if (p.kind === 'vehicle') {
              p.mesh.position.y = p.baseY + Math.abs(Math.sin(elapsedClock * 1.6 + p.phase)) * 0.14;
            }
          });

          threeRenderer.render(threeScene, threeCamera);
        } else if (use2DFallback) {
          const canvas = document.getElementById('fallback-2d-canvas');
          const ctx = canvas ? canvas.getContext('2d') : null;
          if (canvas && ctx) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = '#060b16';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            const cx = canvas.width / 2;
            const cy = canvas.height / 2 + 10;
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
            ctx.lineWidth = 1.5;

            for (let i = 1; i <= 3; i++) {
              ctx.beginPath();
              ctx.arc(cx, cy, i * 48, 0, Math.PI * 2);
              ctx.stroke();
            }

            const pulseX = cx + Math.cos(elapsedClock * 1.5 + yawAngle) * 75;
            const pulseY = cy + Math.sin(elapsedClock * 1.5 + pitchAngle) * 45;
            ctx.fillStyle = '#10b981';
            ctx.beginPath();
            ctx.arc(pulseX, pulseY, 8, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#e2e8f0';
            ctx.font = '12px JetBrains Mono, monospace';
            ctx.fillText(`Active 3D Bay: ${state.activeScene.toUpperCase()}`, 16, canvas.height - 20);
          }
        }
      }

      document.getElementById('toggle-3d-anim-btn')?.addEventListener('click', (e) => {
        state.animRunning = !state.animRunning;
        e.target.textContent = state.animRunning ? 'Pause Motion' : 'Resume Motion';
        saveState();
      });

      document.getElementById('assembly-speed-range')?.addEventListener('input', (e) => {
        state.animSpeed = Number(e.target.value || 1);
        document.getElementById('assembly-speed-val').textContent = `${state.animSpeed.toFixed(1)}x`;
        update3DHudText();
        saveState();
      });

      document.querySelectorAll('.scene-switch-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const sc = btn.getAttribute('data-scene');
          if (sc) setActiveScene(sc);
        });
      });

      document.getElementById('issue-receipt-from-3d-btn')?.addEventListener('click', () => {
        const target = state.activeScene === 'vehicles4' ? state.vehicles[0].id : state.activeScene;
        state.selectedReceiptTarget = target;
        const sel = document.getElementById('receipt-target-select');
        if (sel) sel.value = target;
        issueNewReceipt(target);
      });

      // =====================================================================
      // 4. MANUFACTURING RECEIPT GENERATOR & LEDGER
      // =====================================================================
      function issueNewReceipt(targetKey) {
        const rcpt = buildReceiptObject(targetKey, state.vehicles);
        state.receipts.unshift(rcpt);
        if (state.receipts.length > 25) state.receipts.pop();
        state.activeReceipt = rcpt;
        showToast(`Issued Manufacturing Receipt ${rcpt.id} (${rcpt.totalQbc.toLocaleString()} QbC).`);
        renderAll();
      }

      function formatReceiptPlainText(rcpt) {
        const lines = [
          '====================================================',
          'QUEBEC WORLD V6 — MANUFACTURING RECEIPT',
          'ENTITY: K2026244798 | BUILD: v6.0.0-demo1',
          'MODE: DEMO MODE — NON-SETTLEMENT',
          '====================================================',
          `Receipt ID : ${rcpt.id}`,
          `Timestamp  : ${rcpt.timestamp}`,
          `Item / Bay : ${rcpt.title} (${rcpt.stationCode})`,
          `Stage      : ${rcpt.stage} (${rcpt.progress}%)`,
          `Labor Hrs  : ${rcpt.laborHrs} hrs`,
          '----------------------------------------------------',
          'BILL OF MATERIALS (BOM):',
          ...rcpt.bom.map(
            (row) => `  - ${row.item} | Qty: ${row.qty} | Unit: ${row.unitQbc} QbC | Sub: ${row.qty * row.unitQbc} QbC`
          ),
          '----------------------------------------------------',
          `TOTAL (DEMO) : ${rcpt.totalQbc.toLocaleString()} QbC  |  R ${rcpt.totalZar.toLocaleString()} ZAR`,
          '====================================================',
        ];
        return lines.join('\n');
      }

      function renderReceiptPanel() {
        const rcpt = state.activeReceipt || state.receipts[0];
        if (!rcpt) return;

        const sel = document.getElementById('receipt-target-select');
        if (sel && state.selectedReceiptTarget) sel.value = state.selectedReceiptTarget;

        document.getElementById('rcpt-title').textContent = rcpt.title;
        document.getElementById('rcpt-meta').textContent =
          `ID: ${rcpt.id} • ${rcpt.stationCode} • Entity K2026244798 • ${rcpt.timestamp}`;
        document.getElementById('rcpt-labor-hrs').textContent = `${rcpt.laborHrs} hrs`;
        document.getElementById('rcpt-total-qbc').textContent = `${rcpt.totalQbc.toLocaleString()} QbC`;
        document.getElementById('rcpt-total-zar').textContent = `R ${rcpt.totalZar.toLocaleString()}`;

        const tbody = document.getElementById('rcpt-bom-tbody');
        if (tbody) {
          tbody.innerHTML = rcpt.bom
            .map((row) => {
              const sub = row.qty * row.unitQbc;
              return `
                <tr>
                  <td class="py-2 px-3 font-sans text-slate-200">${escapeHtml(row.item)}</td>
                  <td class="py-2 px-2 text-right text-slate-300">${row.qty}</td>
                  <td class="py-2 px-2 text-right text-sky-300">${Number(row.unitQbc).toLocaleString()}</td>
                  <td class="py-2 px-3 text-right text-emerald-400 font-semibold">${Number(sub).toLocaleString()}</td>
                </tr>
              `;
            })
            .join('');
        }

        const histCount = document.getElementById('receipts-history-count');
        const histList = document.getElementById('receipts-history-list');
        if (histCount) histCount.textContent = `${state.receipts.length} issued`;

        if (histList) {
          histList.innerHTML = state.receipts
            .map(
              (r, idx) => `
              <button
                type="button"
                data-rcpt-idx="${idx}"
                class="rcpt-select-btn w-full text-left p-3 rounded-xl ${r.id === rcpt.id ? 'bg-[#13223c] border-sky-400/50' : 'bg-[#0f172a] border-slate-800 hover:border-slate-700'} border transition space-y-1"
              >
                <div class="flex items-center justify-between text-xs font-mono">
                  <span class="font-bold text-emerald-400">${escapeHtml(r.id)}</span>
                  <span class="text-slate-400 text-[10px]">${escapeHtml(r.timestamp)}</span>
                </div>
                <div class="text-xs font-bold text-white truncate">${escapeHtml(r.title)}</div>
                <div class="text-[11px] font-mono text-sky-300">${Number(r.totalQbc).toLocaleString()} QbC &bull; R ${Number(r.totalZar).toLocaleString()}</div>
              </button>
            `
            )
            .join('');

          histList.querySelectorAll('.rcpt-select-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
              const idx = Number(btn.getAttribute('data-rcpt-idx'));
              if (state.receipts[idx]) {
                state.activeReceipt = state.receipts[idx];
                renderAll();
              }
            });
          });
        }
      }

      document.getElementById('receipt-target-select')?.addEventListener('change', (e) => {
        state.selectedReceiptTarget = e.target.value;
        saveState();
      });

      document.getElementById('generate-receipt-btn')?.addEventListener('click', () => {
        const target = document.getElementById('receipt-target-select')?.value || 'veh-1';
        state.selectedReceiptTarget = target;
        issueNewReceipt(target);
      });

      document.getElementById('copy-receipt-btn')?.addEventListener('click', () => {
        const rcpt = state.activeReceipt || state.receipts[0];
        if (!rcpt) return;
        const plain = formatReceiptPlainText(rcpt);
        const ta = document.createElement('textarea');
        ta.value = plain;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        let ok = false;
        try {
          ok = document.execCommand('copy');
        } catch (_e) {
          ok = false;
        }
        document.body.removeChild(ta);
        document.getElementById('rcpt-action-feedback').textContent = ok
          ? `Copied ${rcpt.id} to clipboard.`
          : 'Select receipt text to copy.';
      });

      document.getElementById('download-receipt-btn')?.addEventListener('click', () => {
        const rcpt = state.activeReceipt || state.receipts[0];
        if (!rcpt) return;
        triggerTextDownload(`${rcpt.id.toLowerCase()}.txt`, formatReceiptPlainText(rcpt));
        document.getElementById('rcpt-action-feedback').textContent = `Downloaded ${rcpt.id.toLowerCase()}.txt`;
      });

      document.getElementById('print-receipt-btn')?.addEventListener('click', () => {
        window.print();
      });

      // =====================================================================
      // 5. LEARN FROM SCRATCH INTERACTIVE VIEWER
      // =====================================================================
      function renderScratchPanel() {
        const navEl = document.getElementById('scratch-steps-nav');
        const cardEl = document.getElementById('scratch-lesson-card');
        const pillEl = document.getElementById('scratch-completion-pill');

        const idx = Math.max(0, Math.min(SCRATCH_STEPS.length - 1, Number(state.scratchStepIndex || 0)));
        const step = SCRATCH_STEPS[idx];

        if (pillEl) {
          pillEl.textContent = `${state.completedScratchSteps.length} / ${SCRATCH_STEPS.length} Steps Completed`;
        }

        if (navEl) {
          navEl.innerHTML = SCRATCH_STEPS.map((s, i) => {
            const active = i === idx;
            const done = state.completedScratchSteps.includes(s.id);
            return `
              <button
                type="button"
                data-scratch-idx="${i}"
                class="scratch-step-btn w-full text-left p-3 rounded-xl ${active ? 'bg-[#13223c] border-sky-400/50' : 'bg-[#060b16] border-slate-800 hover:border-slate-700'} border transition flex items-center justify-between gap-2"
              >
                <div>
                  <div class="text-xs font-bold text-white">${escapeHtml(s.title)}</div>
                  <div class="text-[11px] text-slate-400 truncate">${escapeHtml(s.subtitle)}</div>
                </div>
                <span class="px-2 py-0.5 rounded text-[10px] font-mono font-bold shrink-0 ${done ? 'bg-emerald-400/15 text-emerald-300 border border-emerald-400/30' : 'bg-slate-800 text-slate-400'}">
                  ${done ? 'DONE' : 'STEP ' + (i + 1)}
                </span>
              </button>
            `;
          }).join('');

          navEl.querySelectorAll('.scratch-step-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
              state.scratchStepIndex = Number(btn.getAttribute('data-scratch-idx'));
              renderAll();
            });
          });
        }

        if (cardEl && step) {
          const chosen = state.scratchAnswers[step.id];
          const isCorrect = chosen === step.correctIndex;

          cardEl.innerHTML = `
            <div class="space-y-3">
              <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
                <div>
                  <span class="text-[10px] font-mono uppercase text-sky-400">GUIDED WALKTHROUGH &bull; STEP ${idx + 1} OF ${SCRATCH_STEPS.length}</span>
                  <h3 class="text-base font-extrabold text-white mt-0.5">${escapeHtml(step.title)}</h3>
                </div>
                <button type="button" id="scratch-jump-btn" class="px-3 py-1.5 rounded-xl text-xs font-mono font-bold bg-sky-400/15 hover:bg-sky-400/25 text-sky-300 border border-sky-400/35 transition">
                  ${escapeHtml(step.jumpLabel)} &rarr;
                </button>
              </div>

              <p class="text-xs sm:text-sm text-slate-200 leading-relaxed">${escapeHtml(step.explanation)}</p>

              <div class="p-3 rounded-xl bg-[#0f172a] border border-emerald-400/25 text-xs text-emerald-300 font-mono">
                Key Takeaway: ${escapeHtml(step.takeaway)}
              </div>

              <div class="space-y-2 pt-1">
                <div class="text-xs font-mono font-bold text-white">Mini Check: ${escapeHtml(step.question)}</div>
                <div class="space-y-1.5">
                  ${step.options
                    .map((opt, optIdx) => {
                      const picked = chosen === optIdx;
                      const style = picked
                        ? optIdx === step.correctIndex
                          ? 'bg-emerald-500/15 border-emerald-400 text-emerald-200'
                          : 'bg-rose-500/15 border-rose-400 text-rose-200'
                        : 'bg-[#0f172a] border-slate-800 hover:border-slate-700 text-slate-200';
                      return `
                        <button type="button" data-opt-idx="${optIdx}" class="scratch-opt-btn w-full text-left px-3 py-2 rounded-xl border text-xs transition ${style}">
                          ${escapeHtml(opt)}
                        </button>
                      `;
                    })
                    .join('')}
                </div>
                ${
                  chosen !== undefined
                    ? `<div class="text-xs font-mono pt-1 ${isCorrect ? 'text-emerald-400' : 'text-amber-300'}">${
                        isCorrect
                          ? 'Correct — Step marked complete!'
                          : 'Not quite — try another option to complete this step.'
                      }</div>`
                    : ''
                }
              </div>
            </div>
          `;

          cardEl.querySelectorAll('.scratch-opt-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
              const optIdx = Number(btn.getAttribute('data-opt-idx'));
              state.scratchAnswers[step.id] = optIdx;
              if (optIdx === step.correctIndex && !state.completedScratchSteps.includes(step.id)) {
                state.completedScratchSteps.push(step.id);
              }
              renderAll();
            });
          });

          document.getElementById('scratch-jump-btn')?.addEventListener('click', () => {
            setActivePanel(step.jumpPanel);
          });
        }
      }

      // =====================================================================
      // GLOBAL CONTROLS & CLOCK
      // =====================================================================
      document.querySelectorAll('.panel-nav-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const p = btn.getAttribute('data-panel');
          if (p) setActivePanel(p);
        });
      });

      document.getElementById('toast-close-btn')?.addEventListener('click', () => {
        document.getElementById('toast-banner')?.classList.add('hidden');
      });

      document.getElementById('reset-studio-btn')?.addEventListener('click', () => {
        localStorage.removeItem(STORAGE_KEY);
        state = createDefaultState();
        setActivePanel('overview');
        rebuild3DSceneContent();
        showToast('Reset Quebec World V6 Studio to default demo state.');
        renderAll();
      });

      const clockEl = document.getElementById('live-clock');
      function updateClock() {
        if (clockEl) clockEl.textContent = formatSASTTime();
      }

      window.onload = function () {
        updateClock();
        setInterval(updateClock, 1000);
        init3DViewport();
        setActivePanel(state.activePanel || 'overview');
        
        renderAll();
        animateLoop();
      };
    })();
  </script>
</body>
</html><!DOCTYPE html>
<html lang="en" class="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Quebec World V6 — Economy Tools &amp; Action Hub</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <script>
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          fontFamily: {
            sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
            mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
          },
          colors: {
            voidbg: '#060b16',
            cardbg: '#0f172a',
            cardalt: '#162036',
          },
        },
      },
    };
  </script>
  <style>
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      background-color: #060b16;
      color: #f8fafc;
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
      overflow-x: hidden;
    }
    .font-mono {
      font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
    }
    .econ-grid {
      background-image:
        radial-gradient(circle at 14% 8%, rgba(56, 189, 248, 0.12), transparent 36%),
        radial-gradient(circle at 86% 12%, rgba(16, 185, 129, 0.10), transparent 34%),
        linear-gradient(to right, rgba(30, 41, 59, 0.25) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(30, 41, 59, 0.25) 1px, transparent 1px);
      background-size: 100% 100%, 100% 100%, 40px 40px, 40px 40px;
    }
    ::-webkit-scrollbar { width: 7px; height: 7px; }
    ::-webkit-scrollbar-track { background: rgba(15, 23, 42, 0.75); border-radius: 9999px; }
    ::-webkit-scrollbar-thumb { background: rgba(148, 163, 184, 0.3); border-radius: 9999px; }
    ::-webkit-scrollbar-thumb:hover { background: rgba(56, 189, 248, 0.55); }
    @keyframes pulseDot {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.42; transform: scale(0.84); }
    }
    .pulse-dot { animation: pulseDot 2s infinite ease-in-out; }
  </style>
</head>
<body class="econ-grid min-h-screen text-slate-100 antialiased selection:bg-sky-400/30 selection:text-sky-200">
  <div id="app" class="min-h-screen flex flex-col">

    <!-- ===================================================================== -->
    <!-- TOP HEADER BAR & QUICK ACTION COMMAND STRIP                           -->
    <!-- ===================================================================== -->
    <header class="sticky top-0 z-30 border-b border-slate-800/90 bg-[#060b16]/94 backdrop-blur-xl">
      <div class="max-w-[1680px] mx-auto px-3 sm:px-6 py-3 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-400/20 via-[#0f172a] to-emerald-400/20 border border-sky-400/40 flex items-center justify-center shrink-0">
            <svg class="w-5 h-5 text-sky-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">
              <path d="M12 2L20 7V17L12 22L4 17V7L12 2Z" />
              <path d="M12 7V17M8.5 9.5C8.5 8.4 10.1 7.8 12 7.8C13.9 7.8 15.5 8.4 15.5 9.6C15.5 11.4 8.5 11.2 8.5 13.6C8.5 14.9 10.1 15.6 12 15.6C13.9 15.6 15.5 14.9 15.5 13.8" />
            </svg>
          </div>
          <div>
            <div class="flex items-center gap-2 flex-wrap">
              <h1 class="text-sm sm:text-base font-extrabold tracking-wider text-white uppercase">
                Quebec World V6 — Economy Tools &amp; Action Hub
              </h1>
              <span class="px-2 py-0.5 rounded-md text-[11px] font-mono font-bold bg-sky-400/15 text-sky-300 border border-sky-400/35">
                ENTITY K2026244798
              </span>
              <span class="px-2 py-0.5 rounded-md text-[11px] font-mono font-bold bg-slate-800 text-slate-200 border border-slate-700">
                v6.0.0-demo1
              </span>
            </div>
            <p class="text-[11px] sm:text-xs text-slate-400 font-mono">
              operating_demo: true &bull; DISABLED_NON_SETTLEMENT: true &bull; Gateway 127.0.0.1:8787 &bull; Genesis 811c9dc5
            </p>
          </div>
        </div>

        <div class="flex flex-wrap items-center justify-between sm:justify-end gap-2">
          <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold bg-amber-500/10 text-amber-300 border border-amber-400/35">
            <span class="w-2 h-2 rounded-full bg-amber-400 pulse-dot"></span>
            DEMO MODE — NON-SETTLEMENT
          </span>

          <div class="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0f172a] border border-slate-800 font-mono text-xs">
            <span class="w-2 h-2 rounded-full bg-emerald-400 pulse-dot"></span>
            <span id="live-clock" class="text-slate-100 font-semibold tabular-nums">--:--:-- SAST</span>
          </div>

          <button
            id="reset-economy-btn"
            type="button"
            class="px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 transition"
          >
            Reset Demo
          </button>
        </div>
      </div>

      <!-- Quick Jump Navigation + Core Economy Action Buttons Bar -->
      <div class="border-t border-slate-800/80 bg-[#080f1e]/95">
        <div class="max-w-[1680px] mx-auto px-3 sm:px-6 py-2.5 flex flex-col gap-2.5">
          <div class="flex items-center justify-between gap-2 overflow-x-auto pb-0.5">
            <nav aria-label="Economy Section Jump" class="flex items-center gap-1.5 shrink-0">
              <a href="#section-fx-tax" class="px-3 py-1 rounded-lg text-[11px] font-mono bg-[#0f172a] hover:bg-slate-800 text-sky-300 border border-slate-800 transition">
                FX &amp; Tax Calc
              </a>
              <a href="#section-collateral-bonds" class="px-3 py-1 rounded-lg text-[11px] font-mono bg-[#0f172a] hover:bg-slate-800 text-emerald-300 border border-slate-800 transition">
                Assets &amp; Bond Notes
              </a>
              <a href="#section-commodities" class="px-3 py-1 rounded-lg text-[11px] font-mono bg-[#0f172a] hover:bg-slate-800 text-amber-300 border border-slate-800 transition">
                10 Commodities
              </a>
              <a href="#section-audit" class="px-3 py-1 rounded-lg text-[11px] font-mono bg-[#0f172a] hover:bg-slate-800 text-slate-200 border border-slate-800 transition">
                Audit Log (811c9dc5)
              </a>
            </nav>

            <span id="last-action-badge" class="hidden md:inline-block text-[11px] font-mono text-emerald-400 truncate">
              Action Hub Ready &bull; Non-Settlement Active
            </span>
          </div>

          <!-- 7 Prominent Action Buttons -->
          <div id="economy-action-bar" class="flex flex-wrap items-center gap-2">
            <button
              id="action-mint-qbc"
              type="button"
              class="px-3 py-1.5 rounded-xl text-xs font-mono font-extrabold bg-emerald-400 hover:bg-emerald-300 text-slate-950 transition shadow-[0_0_16px_rgba(16,185,129,0.25)]"
            >
              + Mint Demo QbC
            </button>
            <button
              id="action-issue-bond"
              type="button"
              class="px-3 py-1.5 rounded-xl text-xs font-mono font-extrabold bg-sky-400 hover:bg-sky-300 text-slate-950 transition shadow-[0_0_16px_rgba(56,189,248,0.22)]"
            >
              Issue Bond Note
            </button>
            <button
              id="action-market-tick"
              type="button"
              class="px-3 py-1.5 rounded-xl text-xs font-mono font-bold bg-[#0f172a] hover:bg-slate-800 text-amber-300 border border-amber-400/35 transition"
            >
              Simulate Market Tick
            </button>
            <button
              id="action-tax-fx"
              type="button"
              class="px-3 py-1.5 rounded-xl text-xs font-mono font-bold bg-[#0f172a] hover:bg-slate-800 text-sky-300 border border-sky-400/35 transition"
            >
              Run Tax &amp; FX Calc
            </button>
            <button
              id="action-audit-check"
              type="button"
              class="px-3 py-1.5 rounded-xl text-xs font-mono font-bold bg-[#0f172a] hover:bg-slate-800 text-emerald-300 border border-emerald-400/35 transition"
            >
              Audit Ledger Check
            </button>
            <button
              id="action-dispatch-crew"
              type="button"
              class="px-3 py-1.5 rounded-xl text-xs font-mono font-bold bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-200 border border-indigo-400/40 transition"
            >
              Dispatch Economy Crew (Lv.10)
            </button>
            <button
              id="action-export-json"
              type="button"
              class="px-3 py-1.5 rounded-xl text-xs font-mono font-bold bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-600 transition"
            >
              Export Demo Snapshot (JSON)
            </button>
          </div>
        </div>
      </div>

      <!-- Live Action Toast Banner -->
      <div id="action-toast" class="hidden border-t border-sky-400/30 bg-sky-500/10 px-3 sm:px-6 py-2">
        <div class="max-w-[1680px] mx-auto flex items-center justify-between gap-3 text-xs font-mono text-sky-200">
          <span id="action-toast-text"></span>
          <button id="action-toast-close" type="button" class="text-sky-300 hover:text-white px-1.5">&times;</button>
        </div>
      </div>
    </header>

    <!-- ===================================================================== -->
    <!-- MAIN ECONOMY WORKSPACE                                                -->
    <!-- ===================================================================== -->
    <main class="flex-1 max-w-[1680px] w-full mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-6">

      <!-- KPI SUMMARY CARDS -->
      <section aria-label="Economy KPI Overview" class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        <div class="rounded-2xl bg-[#0f172a]/95 border border-slate-800 p-4 shadow-lg">
          <div class="flex items-center justify-between gap-2 mb-1.5">
            <span class="text-[11px] font-mono uppercase tracking-wider text-slate-400">Demo Treasury (QbC)</span>
            <span class="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-400/10 text-emerald-300 border border-emerald-400/25">NON-SETTLEMENT</span>
          </div>
          <p id="kpi-treasury-qbc" class="text-xl sm:text-2xl font-extrabold font-mono text-white tabular-nums">0 QbC</p>
          <p id="kpi-treasury-zar" class="text-xs font-mono text-emerald-400 mt-0.5 tabular-nums">R 0 ZAR Demo Eq.</p>
        </div>

        <div class="rounded-2xl bg-[#0f172a]/95 border border-slate-800 p-4 shadow-lg">
          <div class="flex items-center justify-between gap-2 mb-1.5">
            <span class="text-[11px] font-mono uppercase tracking-wider text-slate-400">Quebec Bank Assets</span>
            <span id="kpi-asset-count" class="px-2 py-0.5 rounded text-[10px] font-mono bg-sky-400/10 text-sky-300 border border-sky-400/25">0 ASSETS</span>
          </div>
          <p id="kpi-collateral-qbc" class="text-xl sm:text-2xl font-extrabold font-mono text-sky-300 tabular-nums">0 QbC</p>
          <p id="kpi-bonds-summary" class="text-xs font-mono text-slate-400 mt-0.5">0 Active Bond Notes</p>
        </div>

        <div class="rounded-2xl bg-[#0f172a]/95 border border-slate-800 p-4 shadow-lg">
          <div class="flex items-center justify-between gap-2 mb-1.5">
            <span class="text-[11px] font-mono uppercase tracking-wider text-slate-400">10-Commodity Econ Score</span>
            <span id="kpi-market-tick" class="px-2 py-0.5 rounded text-[10px] font-mono bg-amber-400/10 text-amber-300 border border-amber-400/25">TICK #0</span>
          </div>
          <p id="kpi-econ-score" class="text-xl sm:text-2xl font-extrabold font-mono text-emerald-400 tabular-nums">100.0 pts</p>
          <p id="kpi-commodity-index" class="text-xs font-mono text-slate-400 mt-0.5">10 Commodities Tracked</p>
        </div>

        <div class="rounded-2xl bg-[#0f172a]/95 border border-slate-800 p-4 shadow-lg">
          <div class="flex items-center justify-between gap-2 mb-1.5">
            <span class="text-[11px] font-mono uppercase tracking-wider text-slate-400">Audit Chain (811c9dc5)</span>
            <span id="kpi-chain-status" class="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-400/10 text-emerald-300 border border-emerald-400/25">VERIFIED</span>
          </div>
          <p id="kpi-audit-entries" class="text-xl sm:text-2xl font-extrabold font-mono text-white tabular-nums">0 Events</p>
          <p id="kpi-crew-runs" class="text-xs font-mono text-sky-300 mt-0.5">0 Lv.10 Economy Dispatches</p>
        </div>
      </section>

      <!-- =================================================================== -->
      <!-- SECTION 1: DUAL-CURRENCY & FX / TAX SIMULATOR (QbC, ZAR, USD)      -->
      <!-- =================================================================== -->
      <section id="section-fx-tax" aria-label="Dual Currency and FX Tax Simulator" class="rounded-2xl bg-[#0f172a]/95 border border-slate-800 p-4 sm:p-5 space-y-4 shadow-xl">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-3 border-b border-slate-800 pb-3.5">
          <div>
            <h2 class="text-sm sm:text-base font-extrabold uppercase tracking-wider text-white">
              1. Dual-Currency &amp; FX / Tax Simulator (QbC &bull; ZAR &bull; USD)
            </h2>
            <p class="text-xs text-slate-400 mt-0.5">
              Convert between Quebec Credits (QbC), South African Rand (ZAR), and US Dollar (USD) with demo tax/SARS/global parameters and Quebec Bank reserve ratio.
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button
              id="apply-fx-calc-btn"
              type="button"
              class="px-3.5 py-2 rounded-xl text-xs font-mono font-bold bg-sky-400 hover:bg-sky-300 text-slate-950 transition"
            >
              Apply Rate &amp; Recalculate
            </button>
            <button
              id="log-fx-run-btn"
              type="button"
              class="px-3.5 py-2 rounded-xl text-xs font-mono font-bold bg-emerald-400 hover:bg-emerald-300 text-slate-950 transition"
            >
              Log FX/Tax Run
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 xl:grid-cols-12 gap-4">
          <!-- Inputs: 7 cols -->
          <div class="xl:col-span-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div class="p-3.5 rounded-xl bg-[#060b16] border border-slate-800 space-y-1.5">
              <label for="fx-amount-input" class="block text-[11px] font-mono text-slate-400">Base Amount (QbC)</label>
              <input id="fx-amount-input" type="number" min="0" step="100" value="50000" class="w-full px-3 py-2 rounded-lg bg-[#0f172a] border border-slate-700 text-xs font-mono text-white focus:outline-none focus:border-sky-400" />
              <span class="block text-[10px] font-mono text-slate-500">Demo simulation principal</span>
            </div>

            <div class="p-3.5 rounded-xl bg-[#060b16] border border-slate-800 space-y-1.5">
              <label for="fx-qbc-to-zar" class="block text-[11px] font-mono text-slate-400">1 QbC -&gt; ZAR Rate</label>
              <input id="fx-qbc-to-zar" type="number" min="0.1" step="0.1" value="18.4" class="w-full px-3 py-2 rounded-lg bg-[#0f172a] border border-slate-700 text-xs font-mono text-white focus:outline-none focus:border-sky-400" />
              <span class="block text-[10px] font-mono text-slate-500">Demo ZAR peg rate</span>
            </div>

            <div class="p-3.5 rounded-xl bg-[#060b16] border border-slate-800 space-y-1.5">
              <label for="fx-zar-to-usd" class="block text-[11px] font-mono text-slate-400">1 USD -&gt; ZAR Rate</label>
              <input id="fx-zar-to-usd" type="number" min="1" step="0.1" value="18.2" class="w-full px-3 py-2 rounded-lg bg-[#0f172a] border border-slate-700 text-xs font-mono text-white focus:outline-none focus:border-sky-400" />
              <span class="block text-[10px] font-mono text-slate-500">USD reference rate</span>
            </div>

            <div class="p-3.5 rounded-xl bg-[#060b16] border border-slate-800 space-y-1.5">
              <label for="fx-tax-rate" class="block text-[11px] font-mono text-slate-400">Demo Tax / VAT Sim (%)</label>
              <input id="fx-tax-rate" type="number" min="0" max="50" step="0.5" value="15.0" class="w-full px-3 py-2 rounded-lg bg-[#0f172a] border border-slate-700 text-xs font-mono text-white focus:outline-none focus:border-sky-400" />
              <span class="block text-[10px] font-mono text-slate-500">VAT / SARS sim levy</span>
            </div>

            <div class="p-3.5 rounded-xl bg-[#060b16] border border-slate-800 space-y-1.5">
              <label for="fx-reserve-ratio" class="block text-[11px] font-mono text-slate-400">QBK Reserve Ratio (%)</label>
              <input id="fx-reserve-ratio" type="number" min="5" max="90" step="1" value="25" class="w-full px-3 py-2 rounded-lg bg-[#0f172a] border border-slate-700 text-xs font-mono text-white focus:outline-none focus:border-sky-400" />
              <span class="block text-[10px] font-mono text-slate-500">Quebec Bank vault hold</span>
            </div>

            <div class="p-3.5 rounded-xl bg-[#060b16] border border-slate-800 space-y-1.5">
              <label for="fx-covenant-fee" class="block text-[11px] font-mono text-slate-400">Demo Covenant Fee (%)</label>
              <input id="fx-covenant-fee" type="number" min="0" max="25" step="0.25" value="2.5" class="w-full px-3 py-2 rounded-lg bg-[#0f172a] border border-slate-700 text-xs font-mono text-white focus:outline-none focus:border-sky-400" />
              <span class="block text-[10px] font-mono text-slate-500">Non-settlement sim fee</span>
            </div>
          </div>

          <!-- Outputs: 5 cols -->
          <div class="xl:col-span-5 rounded-xl bg-[#060b16] border border-slate-800 p-4 space-y-3">
            <div class="flex items-center justify-between border-b border-slate-800 pb-2">
              <span class="text-xs font-mono font-bold uppercase tracking-wider text-sky-300">Calculated Demo Breakdown</span>
              <span class="text-[10px] font-mono text-amber-300">SIMULATION ONLY</span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs font-mono">
              <div class="p-3 rounded-xl bg-[#0f172a] border border-slate-800">
                <div class="text-[10px] text-slate-400">ZAR Equivalent</div>
                <div id="out-fx-zar" class="text-sm font-bold text-emerald-400 mt-0.5 tabular-nums">R 0.00</div>
              </div>
              <div class="p-3 rounded-xl bg-[#0f172a] border border-slate-800">
                <div class="text-[10px] text-slate-400">USD Equivalent</div>
                <div id="out-fx-usd" class="text-sm font-bold text-sky-300 mt-0.5 tabular-nums">$ 0.00</div>
              </div>
              <div class="p-3 rounded-xl bg-[#0f172a] border border-slate-800">
                <div class="text-[10px] text-slate-400">Sim Tax &amp; Covenant Levy</div>
                <div id="out-fx-tax" class="text-sm font-bold text-amber-300 mt-0.5 tabular-nums">0 QbC</div>
              </div>
              <div class="p-3 rounded-xl bg-[#0f172a] border border-slate-800">
                <div class="text-[10px] text-slate-400">Net After Tax &amp; Reserve</div>
                <div id="out-fx-net" class="text-sm font-bold text-white mt-0.5 tabular-nums">0 QbC</div>
              </div>
            </div>
            <p id="out-fx-summary" class="text-[11px] font-mono text-slate-400 leading-relaxed">
              Adjust parameters and click Apply Rate &amp; Recalculate or Log FX/Tax Run.
            </p>
          </div>
        </div>
      </section>

      <!-- =================================================================== -->
      <!-- SECTION 2: QUEBEC BANK ASSET COLLATERAL & BOND NOTE CALCULATOR      -->
      <!-- =================================================================== -->
      <section id="section-collateral-bonds" aria-label="Quebec Bank Asset Collateral and Bond Note Calculator" class="rounded-2xl bg-[#0f172a]/95 border border-slate-800 p-4 sm:p-5 space-y-4 shadow-xl">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-3 border-b border-slate-800 pb-3.5">
          <div>
            <h2 class="text-sm sm:text-base font-extrabold uppercase tracking-wider text-white">
              2. Quebec Bank Asset Collateral &amp; Bond Note Calculator
            </h2>
            <p class="text-xs text-slate-400 mt-0.5">
              Register buildings/constructions as Quebec Bank V6 assets and issue player lease Bond Notes with collateral coverage and monthly covenant calculations.
            </p>
          </div>
          <span class="px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold bg-sky-400/10 text-sky-300 border border-sky-400/30 self-start md:self-auto">
            QBK-V6 COLLATERAL REGISTRY
          </span>
        </div>

        <div class="grid grid-cols-1 xl:grid-cols-12 gap-4">
          <!-- Left 5 cols: Asset Registration & Bond Note Form -->
          <div class="xl:col-span-5 rounded-xl bg-[#060b16] border border-slate-800 p-4 space-y-3.5">
            <div class="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400 border-b border-slate-800 pb-2">
              A. Register New Building / Construction Asset
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label for="new-asset-name" class="block text-[11px] font-mono text-slate-400 mb-1">Building Name</label>
                <input id="new-asset-name" type="text" placeholder="e.g. Pretoria Solar Tower" class="w-full px-3 py-1.5 rounded-lg bg-[#0f172a] border border-slate-700 text-xs font-mono text-white focus:outline-none focus:border-sky-400" />
              </div>
              <div>
                <label for="new-asset-val" class="block text-[11px] font-mono text-slate-400 mb-1">Valuation (QbC)</label>
                <input id="new-asset-val" type="number" min="10000" step="5000" value="180000" class="w-full px-3 py-1.5 rounded-lg bg-[#0f172a] border border-slate-700 text-xs font-mono text-white focus:outline-none focus:border-sky-400" />
              </div>
            </div>
            <button
              id="register-asset-btn"
              type="button"
              class="w-full py-2 px-3 rounded-xl text-xs font-mono font-bold bg-emerald-400/15 hover:bg-emerald-400/25 text-emerald-300 border border-emerald-400/35 transition"
            >
              + Register Asset Under Quebec Bank
            </button>

            <div class="text-xs font-mono font-bold uppercase tracking-wider text-sky-300 border-b border-slate-800 pt-2 pb-2">
              B. Player Lease &amp; Bond Note Terms
            </div>
            <div class="space-y-2.5">
              <div>
                <label for="bond-asset-select" class="block text-[11px] font-mono text-slate-400 mb-1">Collateral Asset</label>
                <select id="bond-asset-select" class="w-full px-3 py-2 rounded-lg bg-[#0f172a] border border-slate-700 text-xs font-mono text-white focus:outline-none focus:border-sky-400"></select>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label for="bond-tenant-input" class="block text-[11px] font-mono text-slate-400 mb-1">Player Handle</label>
                  <input id="bond-tenant-input" type="text" value="player_qbc_09" class="w-full px-3 py-1.5 rounded-lg bg-[#0f172a] border border-slate-700 text-xs font-mono text-white focus:outline-none focus:border-sky-400" />
                </div>
                <div>
                  <label for="bond-principal-input" class="block text-[11px] font-mono text-slate-400 mb-1">Lease Principal (QbC)</label>
                  <input id="bond-principal-input" type="number" min="1000" step="1000" value="85000" class="w-full px-3 py-1.5 rounded-lg bg-[#0f172a] border border-slate-700 text-xs font-mono text-white focus:outline-none focus:border-sky-400" />
                </div>
                <div>
                  <label for="bond-term-input" class="block text-[11px] font-mono text-slate-400 mb-1">Term (Months)</label>
                  <input id="bond-term-input" type="number" min="3" max="120" step="3" value="24" class="w-full px-3 py-1.5 rounded-lg bg-[#0f172a] border border-slate-700 text-xs font-mono text-white focus:outline-none focus:border-sky-400" />
                </div>
                <div>
                  <label for="bond-yield-input" class="block text-[11px] font-mono text-slate-400 mb-1">Coupon / Yield (% APR)</label>
                  <input id="bond-yield-input" type="number" min="1" max="30" step="0.5" value="8.5" class="w-full px-3 py-1.5 rounded-lg bg-[#0f172a] border border-slate-700 text-xs font-mono text-white focus:outline-none focus:border-sky-400" />
                </div>
              </div>

              <div class="p-3 rounded-xl bg-[#0f172a] border border-slate-800 flex items-center justify-between text-xs font-mono">
                <span class="text-slate-400">Est. Monthly Covenant:</span>
                <span id="bond-preview-monthly" class="text-emerald-400 font-bold tabular-nums">0 QbC / mo</span>
              </div>

              <button
                id="generate-bond-note-btn"
                type="button"
                class="w-full py-2.5 px-4 rounded-xl text-xs font-mono font-extrabold bg-sky-400 hover:bg-sky-300 text-slate-950 transition"
              >
                Generate &amp; Issue Bond Note
              </button>
            </div>
          </div>

          <!-- Right 7 cols: Registered Assets & Issued Bond Notes Table -->
          <div class="xl:col-span-7 space-y-4">
            <div class="rounded-xl bg-[#060b16] border border-slate-800 p-4 space-y-2.5">
              <div class="flex items-center justify-between">
                <h3 class="text-xs font-mono font-bold uppercase tracking-wider text-sky-300">
                  Registered Quebec Bank Assets
                </h3>
                <span id="assets-table-count" class="text-xs font-mono text-emerald-400">0 buildings</span>
              </div>
              <div id="bank-assets-list" class="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-48 overflow-y-auto pr-1"></div>
            </div>

            <div class="rounded-xl bg-[#060b16] border border-slate-800 p-4 space-y-2.5">
              <div class="flex items-center justify-between">
                <h3 class="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400">
                  Issued Lease Bond Notes Ledger
                </h3>
                <span id="bonds-table-count" class="text-xs font-mono text-sky-300">0 notes</span>
              </div>
              <div class="overflow-x-auto max-h-60 overflow-y-auto rounded-lg border border-slate-800">
                <table class="w-full text-left border-collapse text-xs">
                  <thead class="bg-[#0f172a] text-[10px] font-mono uppercase text-slate-400 border-b border-slate-800">
                    <tr>
                      <th class="py-2 px-2.5">Bond ID</th>
                      <th class="py-2 px-2.5">Asset / Tenant</th>
                      <th class="py-2 px-2.5 text-right">Principal</th>
                      <th class="py-2 px-2.5 text-right">Monthly</th>
                      <th class="py-2 px-2.5 text-right">Cov.</th>
                    </tr>
                  </thead>
                  <tbody id="bond-notes-tbody" class="divide-y divide-slate-800/70 font-mono"></tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- =================================================================== -->
      <!-- SECTION 3: 10-COMMODITY MARKET & ECONOMIC IMPACT TOOL               -->
      <!-- =================================================================== -->
      <section id="section-commodities" aria-label="10 Commodity Market and Economic Impact Tool" class="rounded-2xl bg-[#0f172a]/95 border border-slate-800 p-4 sm:p-5 space-y-4 shadow-xl">
        <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 border-b border-slate-800 pb-3.5">
          <div>
            <h2 class="text-sm sm:text-base font-extrabold uppercase tracking-wider text-white">
              3. 10-Commodity Market &amp; Quebec World V6 Economic Performance
            </h2>
            <p class="text-xs text-slate-400 mt-0.5">
              Tune demand/output across all 10 strategic commodities or simulate a market tick to see live economic impact and bar weights.
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button
              id="cmd-simulate-tick-btn"
              type="button"
              class="px-3.5 py-2 rounded-xl text-xs font-mono font-extrabold bg-amber-400 hover:bg-amber-300 text-slate-950 transition"
            >
              Simulate Market Tick
            </button>
            <button
              id="cmd-boost-strategic-btn"
              type="button"
              class="px-3.5 py-2 rounded-xl text-xs font-mono font-bold bg-emerald-400/15 hover:bg-emerald-400/25 text-emerald-300 border border-emerald-400/35 transition"
            >
              Boost Strategic Commodity
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 xl:grid-cols-12 gap-4">
          <!-- Left 8 cols: 10 Commodity Cards -->
          <div id="commodities-grid" class="xl:col-span-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-3"></div>

          <!-- Right 4 cols: Live Economic Impact & Contribution Bars -->
          <div class="xl:col-span-4 rounded-xl bg-[#060b16] border border-slate-800 p-4 space-y-3.5">
            <div class="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 class="text-xs font-mono font-bold uppercase tracking-wider text-sky-300">
                Economic Performance Breakdown
              </h3>
              <span id="econ-score-pill" class="px-2 py-0.5 rounded text-xs font-mono font-bold bg-emerald-400/15 text-emerald-300">
                100.0 pts
              </span>
            </div>
            <div class="p-3 rounded-xl bg-[#0f172a] border border-slate-800 space-y-1 text-xs font-mono">
              <div class="flex justify-between">
                <span class="text-slate-400">Weighted Output Index:</span>
                <span id="econ-output-index" class="text-sky-300 font-bold">100%</span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-400">Demo GDP / Trade Momentum:</span>
                <span id="econ-momentum-label" class="text-emerald-400 font-bold">Balanced Growth</span>
              </div>
            </div>
            <div id="commodities-bars" class="space-y-2 max-h-[430px] overflow-y-auto pr-1"></div>
          </div>
        </div>
      </section>

      <!-- =================================================================== -->
      <!-- SECTION 4: PII-SCRUBBED AUDIT & ACTION LOG (811c9dc5 GENESIS)       -->
      <!-- =================================================================== -->
      <section id="section-audit" aria-label="PII Scrubbed Audit and Action Log" class="rounded-2xl bg-[#0f172a]/95 border border-slate-800 p-4 sm:p-5 space-y-4 shadow-xl">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-3 border-b border-slate-800 pb-3.5">
          <div>
            <h2 class="text-sm sm:text-base font-extrabold uppercase tracking-wider text-white">
              4. PII-Scrubbed Audit &amp; Action Log (Genesis <span class="text-sky-400 font-mono">811c9dc5</span>)
            </h2>
            <p class="text-xs text-slate-400 mt-0.5">
              Chained checksum log anchored to 811c9dc5 with automatic PII scrubbing, category filter, chain verification, and log reset.
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <select id="audit-filter-select" class="px-3 py-2 rounded-xl bg-[#060b16] border border-slate-700 text-xs font-mono text-white focus:outline-none focus:border-sky-400">
              <option value="ALL">All Actions</option>
              <option value="MINT">Mint QbC</option>
              <option value="BOND">Bond Notes &amp; Assets</option>
              <option value="MARKET">Market Tick &amp; Commodities</option>
              <option value="FX_TAX">FX &amp; Tax</option>
              <option value="CREW">Lv.10 Crew Dispatch</option>
              <option value="SYSTEM">Audit &amp; Snapshot</option>
            </select>
            <button
              id="verify-chain-btn"
              type="button"
              class="px-3.5 py-2 rounded-xl text-xs font-mono font-bold bg-emerald-400 hover:bg-emerald-300 text-slate-950 transition"
            >
              Verify Chain Integrity
            </button>
            <button
              id="clear-audit-btn"
              type="button"
              class="px-3.5 py-2 rounded-xl text-xs font-mono font-semibold bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/35 transition"
            >
              Clear Demo Log
            </button>
          </div>
        </div>

        <div id="audit-chain-banner" class="p-3 rounded-xl bg-[#060b16] border border-emerald-400/30 text-xs font-mono text-emerald-300 flex items-center justify-between gap-2">
          <span>Genesis Anchor: 811c9dc5 &bull; PII Scrubbing: Active &bull; Mode: DEMO — NON-SETTLEMENT</span>
          <span id="audit-verified-badge" class="font-bold">CHAIN INTACT</span>
        </div>

        <div id="audit-log-list" class="space-y-2 max-h-80 overflow-y-auto pr-1"></div>
      </section>

    </main>

    <!-- FOOTER -->
    <footer class="border-t border-slate-800/90 bg-[#060b16]/95 mt-6">
      <div class="max-w-[1680px] mx-auto px-3 sm:px-6 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-mono text-slate-400">
        <div>
          QUEBEC WORLD V6 &bull; ENTITY <span class="text-slate-200">K2026244798</span> &bull; <span class="text-amber-300">operating_demo: true / DISABLED_NON_SETTLEMENT: true</span>
        </div>
        <div>
          Build <span class="text-sky-400">v6.0.0-demo1</span> &bull; Gateway <span class="text-emerald-400">127.0.0.1:8787</span>
        </div>
      </div>
    </footer>
  </div>

  <!-- EXPORT SNAPSHOT MODAL -->
  <div id="snapshot-modal" class="fixed inset-0 z-50 hidden bg-black/75 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="snapshot-modal-title">
    <div class="w-full max-w-2xl rounded-2xl bg-[#0f172a] border border-slate-700 p-5 space-y-4 shadow-2xl">
      <div class="flex items-center justify-between border-b border-slate-800 pb-3">
        <div>
          <span class="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-emerald-400/15 text-emerald-300 border border-emerald-400/30">
            DEMO SNAPSHOT (NON-SETTLEMENT)
          </span>
          <h3 id="snapshot-modal-title" class="text-base font-extrabold text-white mt-1">Quebec World V6 Economy Snapshot JSON</h3>
        </div>
        <button id="close-snapshot-modal" type="button" class="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300">&times;</button>
      </div>
      <pre id="snapshot-json-pre" class="max-h-72 overflow-auto p-3.5 rounded-xl bg-[#060b16] border border-slate-800 text-[11px] font-mono text-sky-200 whitespace-pre-wrap"></pre>
      <div class="flex items-center justify-between gap-2">
        <span id="snapshot-modal-status" class="text-xs font-mono text-emerald-400"></span>
        <div class="flex items-center gap-2">
          <button id="copy-snapshot-btn" type="button" class="px-3.5 py-2 rounded-xl text-xs font-mono font-bold bg-sky-400 hover:bg-sky-300 text-slate-950 transition">
            Copy JSON
          </button>
          <button id="download-snapshot-btn" type="button" class="px-3.5 py-2 rounded-xl text-xs font-mono font-bold bg-emerald-400 hover:bg-emerald-300 text-slate-950 transition">
            Download .JSON
          </button>
        </div>
      </div>
    </div>
  </div>

  <script>
    (function () {
      'use strict';

      const STORAGE_KEY = 'quebec_world_v6_economy_action_hub_v1';
      const GENESIS_HASH = '811c9dc5';

      const INITIAL_ASSETS = [
        { id: 'QBK-AST-101', name: 'Sandton Sky Tower', valuationQbc: 420000, leasedTo: 'tenant_alpha', status: 'Leased (Bond Active)' },
        { id: 'QBK-AST-102', name: 'Jozi Logistics Hub', valuationQbc: 310000, leasedTo: null, status: 'Available Collateral' },
        { id: 'QBK-AST-103', name: 'Glendale Hydro Bay', valuationQbc: 275000, leasedTo: null, status: 'Available Collateral' },
        { id: 'QBK-AST-104', name: 'Durban Port Terminal', valuationQbc: 390000, leasedTo: null, status: 'Available Collateral' },
      ];

      const INITIAL_COMMODITIES = [
        { id: 'gold', name: 'Gold', symbol: 'XAU-Q', priceQbc: 1480, demand: 72, weight: 0.14 },
        { id: 'platinum', name: 'Platinum', symbol: 'XPT-Q', priceQbc: 1120, demand: 76, weight: 0.13 },
        { id: 'lithium', name: 'Lithium', symbol: 'LI-Q6', priceQbc: 890, demand: 84, weight: 0.11 },
        { id: 'cobalt', name: 'Cobalt', symbol: 'CO-Q6', priceQbc: 760, demand: 74, weight: 0.09 },
        { id: 'rare-earths', name: 'Rare Earths', symbol: 'REE-Q', priceQbc: 1340, demand: 81, weight: 0.11 },
        { id: 'green-hydrogen', name: 'Green Hydrogen', symbol: 'GH2-Q', priceQbc: 640, demand: 88, weight: 0.10 },
        { id: 'copper', name: 'Copper', symbol: 'CU-Q6', priceQbc: 580, demand: 79, weight: 0.09 },
        { id: 'titanium', name: 'Titanium', symbol: 'TI-Q6', priceQbc: 950, demand: 71, weight: 0.08 },
        { id: 'uranium', name: 'Uranium', symbol: 'U-Q6', priceQbc: 1210, demand: 75, weight: 0.08 },
        { id: 'carbon-credits', name: 'Carbon Credits', symbol: 'CRB-Q', priceQbc: 430, demand: 82, weight: 0.07 },
      ];

      // FNV-1a 32-bit hex helper for chained non-cryptographic demo audit checksums
      function computeChainedHash(prevHash, payloadStr) {
        let h = 0x811c9dc5;
        const combined = `${prevHash}|${payloadStr}`;
        for (let i = 0; i < combined.length; i++) {
          h ^= combined.charCodeAt(i);
          h = Math.imul(h, 0x01000193);
        }
        return (h >>> 0).toString(16).padStart(8, '0');
      }

      // Scrub email-like strings or phone-like patterns from audit details
      function scrubPII(text) {
        return String(text || '')
          .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[SCRUBBED_EMAIL]')
          .replace(/\b\+?\d[\d\s\-()]{7,}\b/g, '[SCRUBBED_CONTACT]');
      }

      function formatSASTTime() {
        try {
          return (
            new Date().toLocaleTimeString('en-ZA', {
              timeZone: 'Africa/Johannesburg',
              hour12: false,
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            }) + ' SAST'
          );
        } catch (_e) {
          return new Date().toTimeString().slice(0, 8) + ' SAST';
        }
      }

      function createDefaultState() {
        const firstBond = {
          id: 'BND-QBK-5001',
          assetId: 'QBK-AST-101',
          assetName: 'Sandton Sky Tower',
          tenant: 'tenant_alpha',
          principalQbc: 120000,
          termMonths: 24,
          yieldApr: 8.5,
          monthlyCovenantQbc: computeMonthlyCovenant(120000, 24, 8.5),
          coverageRatio: (420000 / 120000).toFixed(2) + 'x',
          time: 'Genesis',
        };

        const genesisEntry = {
          seq: 1,
          category: 'SYSTEM',
          action: 'GENESIS_ANCHOR',
          detail: 'Quebec World V6 Economy Hub initialized under Entity K2026244798 (operating_demo: true).',
          time: 'Genesis',
          prevHash: GENESIS_HASH,
          hash: computeChainedHash(GENESIS_HASH, '1|SYSTEM|GENESIS_ANCHOR'),
        };

        return {
          treasuryQbc: 1250000,
          marketTick: 0,
          crewDispatches: 0,
          fx: {
            amountQbc: 50000,
            qbcToZar: 18.4,
            zarToUsd: 18.2,
            taxPct: 15.0,
            reservePct: 25,
            covenantFeePct: 2.5,
          },
          assets: INITIAL_ASSETS.map((a) => ({ ...a })),
          bondNotes: [firstBond],
          commodities: INITIAL_COMMODITIES.map((c) => ({ ...c })),
          auditLog: [genesisEntry],
          auditFilter: 'ALL',
        };
      }

      function computeMonthlyCovenant(principal, months, apr) {
        const p = Math.max(0, Number(principal || 0));
        const n = Math.max(1, Number(months || 12));
        const r = Math.max(0, Number(apr || 0)) / 100 / 12;
        if (r === 0) return Math.round(p / n);
        const factor = Math.pow(1 + r, n);
        const payment = (p * (r * factor)) / (factor - 1);
        return Math.round(payment);
      }

      let state = loadState();

      function loadState() {
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          if (!raw) return createDefaultState();
          const parsed = JSON.parse(raw);
          const def = createDefaultState();
          return {
            ...def,
            ...parsed,
            fx: { ...def.fx, ...(parsed.fx || {}) },
            assets: Array.isArray(parsed.assets) && parsed.assets.length > 0 ? parsed.assets : def.assets,
            bondNotes: Array.isArray(parsed.bondNotes) ? parsed.bondNotes : def.bondNotes,
            commodities: Array.isArray(parsed.commodities) && parsed.commodities.length === 10 ? parsed.commodities : def.commodities,
            auditLog: Array.isArray(parsed.auditLog) && parsed.auditLog.length > 0 ? parsed.auditLog : def.auditLog,
          };
        } catch (_e) {
          return createDefaultState();
        }
      }

      function saveState() {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (_e) {
          // Ignore storage quota errors
        }
      }

      function escapeHtml(s) {
        return String(s)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;');
      }

      function triggerActionFeedback(message, category, actionName) {
        const cleanMsg = scrubPII(message);
        const toast = document.getElementById('action-toast');
        const toastText = document.getElementById('action-toast-text');
        const badge = document.getElementById('last-action-badge');
        if (toast && toastText) {
          toastText.textContent = cleanMsg;
          toast.classList.remove('hidden');
        }
        if (badge) {
          badge.textContent = cleanMsg;
        }

        const lastEntry = state.auditLog[0];
        const prevHash = lastEntry ? lastEntry.hash : GENESIS_HASH;
        const nextSeq = (lastEntry ? Number(lastEntry.seq || 1) : 0) + 1;
        const nowStr = formatSASTTime();
        const safeAction = scrubPII(actionName || 'ACTION');
        const entry = {
          seq: nextSeq,
          category: category || 'SYSTEM',
          action: safeAction,
          detail: cleanMsg,
          time: nowStr,
          prevHash,
          hash: computeChainedHash(prevHash, `${nextSeq}|${category}|${safeAction}|${cleanMsg}`),
        };
        state.auditLog.unshift(entry);
        if (state.auditLog.length > 80) state.auditLog.pop();
        renderAll();
      }

      // =====================================================================
      // CORE ACTION BUTTON HANDLERS
      // =====================================================================
      function handleMintDemoQbc() {
        const mintAmt = 75000;
        state.treasuryQbc += mintAmt;
        triggerActionFeedback(
          `Minted +${mintAmt.toLocaleString()} demo QbC under Entity K2026244798 (Non-Settlement). Treasury: ${state.treasuryQbc.toLocaleString()} QbC.`,
          'MINT',
          'MINT_DEMO_QBC'
        );
      }

      function handleIssueBondNoteFromBar() {
        const assetSelect = document.getElementById('bond-asset-select');
        const assetId = assetSelect ? assetSelect.value : state.assets[0]?.id;
        const asset = state.assets.find((a) => a.id === assetId) || state.assets[0];
        const tenantInput = document.getElementById('bond-tenant-input');
        const principalInput = document.getElementById('bond-principal-input');
        const termInput = document.getElementById('bond-term-input');
        const yieldInput = document.getElementById('bond-yield-input');

        const tenant = scrubPII((tenantInput ? tenantInput.value : '').trim() || 'player_qbc_09');
        const principal = Math.max(1000, Number(principalInput ? principalInput.value : 85000));
        const termMonths = Math.max(3, Number(termInput ? termInput.value : 24));
        const yieldApr = Math.max(0.5, Number(yieldInput ? yieldInput.value : 8.5));
        const monthly = computeMonthlyCovenant(principal, termMonths, yieldApr);
        const coverage = asset ? (Number(asset.valuationQbc) / principal).toFixed(2) + 'x' : '1.50x';
        const bondId = 'BND-QBK-' + Math.floor(5010 + Math.random() * 4980);

        const note = {
          id: bondId,
          assetId: asset ? asset.id : 'QBK-AST-101',
          assetName: asset ? asset.name : 'Sandton Sky Tower',
          tenant,
          principalQbc: principal,
          termMonths,
          yieldApr,
          monthlyCovenantQbc: monthly,
          coverageRatio: coverage,
          time: formatSASTTime(),
        };

        state.bondNotes.unshift(note);
        if (asset) {
          asset.leasedTo = tenant;
          asset.status = `Leased (${bondId})`;
        }

        triggerActionFeedback(
          `Issued Bond Note ${bondId} on ${note.assetName} for ${tenant} (${principal.toLocaleString()} QbC, ${monthly.toLocaleString()} QbC/mo).`,
          'BOND',
          'ISSUE_BOND_NOTE'
        );
      }

      function handleSimulateMarketTick() {
        state.marketTick += 1;
        state.commodities = state.commodities.map((c) => {
          const deltaDemand = Math.floor(-6 + Math.random() * 13);
          const nextDemand = Math.max(25, Math.min(100, c.demand + deltaDemand));
          const priceFactor = 0.94 + Math.random() * 0.14;
          const nextPrice = Math.max(120, Math.round(c.priceQbc * priceFactor));
          return { ...c, demand: nextDemand, priceQbc: nextPrice };
        });

        const score = calculateEconomicScore();
        triggerActionFeedback(
          `Market Tick #${state.marketTick} simulated across 10 commodities. Quebec World V6 Econ Score: ${score.toFixed(1)} pts.`,
          'MARKET',
          'SIMULATE_MARKET_TICK'
        );
      }

      function handleBoostStrategicCommodity() {
        state.marketTick += 1;
        // Boost Green Hydrogen & Rare Earths
        state.commodities = state.commodities.map((c) => {
          if (c.id === 'green-hydrogen' || c.id === 'rare-earths' || c.id === 'lithium') {
            return {
              ...c,
              demand: Math.min(100, c.demand + 6),
              priceQbc: Math.round(c.priceQbc * 1.05),
            };
          }
          return c;
        });
        const score = calculateEconomicScore();
        triggerActionFeedback(
          `Boosted strategic commodities (Green Hydrogen, Rare Earths, Lithium). Econ Score: ${score.toFixed(1)} pts.`,
          'MARKET',
          'BOOST_STRATEGIC_COMMODITY'
        );
      }

      function handleRunTaxAndFxCalc() {
        readFxInputsIntoState();
        const calc = calculateFxBreakdown();
        triggerActionFeedback(
          `FX & Tax run: ${state.fx.amountQbc.toLocaleString()} QbC = R ${calc.zar.toLocaleString(undefined, { maximumFractionDigits: 0 })} / $${calc.usd.toLocaleString(undefined, { maximumFractionDigits: 0 })} USD | Net ${calc.netQbc.toLocaleString(undefined, { maximumFractionDigits: 0 })} QbC.`,
          'FX_TAX',
          'RUN_TAX_FX_CALC'
        );
      }

      function handleAuditLedgerCheck() {
        const valid = verifyAuditChain();
        triggerActionFeedback(
          valid
            ? `Audit Chain Check PASSED (${state.auditLog.length} events anchored to ${GENESIS_HASH}, PII scrubbed).`
            : `Audit Chain Check WARNING: mismatch detected in log chain.`,
          'SYSTEM',
          'AUDIT_LEDGER_CHECK'
        );
      }

      function handleDispatchEconomyCrew() {
        state.crewDispatches += 1;
        const yieldBoost = 12500;
        state.treasuryQbc += yieldBoost;
        triggerActionFeedback(
          `Dispatched Lv.10 Economy Crew #${state.crewDispatches} to audit collateral & commodity bays (+${yieldBoost.toLocaleString()} demo QbC yield).`,
          'CREW',
          'DISPATCH_ECONOMY_CREW_LV10'
        );
      }

      function handleExportSnapshot() {
        const snapshot = {
          entity: 'K2026244798',
          build: 'v6.0.0-demo1',
          operating_demo: true,
          DISABLED_NON_SETTLEMENT: true,
          gateway: '127.0.0.1:8787',
          genesis_hash: GENESIS_HASH,
          exported_at_sast: formatSASTTime(),
          treasury_qbc: state.treasuryQbc,
          market_tick: state.marketTick,
          economic_score: Number(calculateEconomicScore().toFixed(2)),
          assets_count: state.assets.length,
          bond_notes_count: state.bondNotes.length,
          commodities: state.commodities,
        };
        const pre = document.getElementById('snapshot-json-pre');
        const status = document.getElementById('snapshot-modal-status');
        const modal = document.getElementById('snapshot-modal');
        if (pre) pre.textContent = JSON.stringify(snapshot, null, 2);
        if (status) status.textContent = '';
        if (modal) modal.classList.remove('hidden');

        const lastEntry = state.auditLog[0];
        const prevHash = lastEntry ? lastEntry.hash : GENESIS_HASH;
        const nextSeq = (lastEntry ? Number(lastEntry.seq || 1) : 0) + 1;
        state.auditLog.unshift({
          seq: nextSeq,
          category: 'SYSTEM',
          action: 'EXPORT_DEMO_SNAPSHOT',
          detail: 'Exported non-settlement economy JSON snapshot (operating_demo: true).',
          time: formatSASTTime(),
          prevHash,
          hash: computeChainedHash(prevHash, `${nextSeq}|SYSTEM|EXPORT_DEMO_SNAPSHOT`),
        });
        renderAll();
      }

      // =====================================================================
      // 1. FX & TAX SIMULATOR RENDERING
      // =====================================================================
      function readFxInputsIntoState() {
        const amt = document.getElementById('fx-amount-input');
        const q2z = document.getElementById('fx-qbc-to-zar');
        const z2u = document.getElementById('fx-zar-to-usd');
        const tax = document.getElementById('fx-tax-rate');
        const res = document.getElementById('fx-reserve-ratio');
        const cov = document.getElementById('fx-covenant-fee');

        if (amt) state.fx.amountQbc = Math.max(0, Number(amt.value || 0));
        if (q2z) state.fx.qbcToZar = Math.max(0.01, Number(q2z.value || 18.4));
        if (z2u) state.fx.zarToUsd = Math.max(0.1, Number(z2u.value || 18.2));
        if (tax) state.fx.taxPct = Math.max(0, Math.min(90, Number(tax.value || 0)));
        if (res) state.fx.reservePct = Math.max(0, Math.min(95, Number(res.value || 0)));
        if (cov) state.fx.covenantFeePct = Math.max(0, Math.min(50, Number(cov.value || 0)));
      }

      function calculateFxBreakdown() {
        const amt = state.fx.amountQbc;
        const zar = amt * state.fx.qbcToZar;
        const usd = zar / state.fx.zarToUsd;
        const taxLevyQbc = amt * (state.fx.taxPct / 100);
        const covLevyQbc = amt * (state.fx.covenantFeePct / 100);
        const totalLevyQbc = taxLevyQbc + covLevyQbc;
        const reserveHoldQbc = Math.max(0, amt - totalLevyQbc) * (state.fx.reservePct / 100);
        const netQbc = Math.max(0, amt - totalLevyQbc - reserveHoldQbc);
        return { zar, usd, totalLevyQbc, reserveHoldQbc, netQbc };
      }

      function renderFxPanel() {
        document.getElementById('fx-amount-input').value = state.fx.amountQbc;
        document.getElementById('fx-qbc-to-zar').value = state.fx.qbcToZar;
        document.getElementById('fx-zar-to-usd').value = state.fx.zarToUsd;
        document.getElementById('fx-tax-rate').value = state.fx.taxPct;
        document.getElementById('fx-reserve-ratio').value = state.fx.reservePct;
        document.getElementById('fx-covenant-fee').value = state.fx.covenantFeePct;

        const c = calculateFxBreakdown();
        document.getElementById('out-fx-zar').textContent = `R ${c.zar.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        document.getElementById('out-fx-usd').textContent = `$ ${c.usd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        document.getElementById('out-fx-tax').textContent = `${c.totalLevyQbc.toLocaleString(undefined, { maximumFractionDigits: 0 })} QbC`;
        document.getElementById('out-fx-net').textContent = `${c.netQbc.toLocaleString(undefined, { maximumFractionDigits: 0 })} QbC`;
        document.getElementById('out-fx-summary').textContent =
          `Reserve hold: ${c.reserveHoldQbc.toLocaleString(undefined, { maximumFractionDigits: 0 })} QbC (${state.fx.reservePct}%). Demo simulation only — non-settlement.`;
      }

      // =====================================================================
      // 2. QUEBEC BANK ASSETS & BOND NOTES RENDERING
      // =====================================================================
      function renderCollateralAndBonds() {
        const selectEl = document.getElementById('bond-asset-select');
        const assetsListEl = document.getElementById('bank-assets-list');
        const assetsCountEl = document.getElementById('assets-table-count');
        const bondsBodyEl = document.getElementById('bond-notes-tbody');
        const bondsCountEl = document.getElementById('bonds-table-count');

        if (selectEl) {
          const prev = selectEl.value;
          selectEl.innerHTML = state.assets
            .map(
              (a) =>
                `<option value="${escapeHtml(a.id)}">${escapeHtml(a.name)} (${Number(a.valuationQbc).toLocaleString()} QbC)</option>`
            )
            .join('');
          if (prev && state.assets.some((a) => a.id === prev)) selectEl.value = prev;
        }

        if (assetsCountEl) assetsCountEl.textContent = `${state.assets.length} buildings`;
        if (assetsListEl) {
          assetsListEl.innerHTML = state.assets
            .map(
              (a) => `
              <div class="p-3 rounded-xl bg-[#0f172a] border border-slate-800 space-y-1">
                <div class="flex items-center justify-between text-[10px] font-mono">
                  <span class="text-sky-400 font-bold">${escapeHtml(a.id)}</span>
                  <span class="text-emerald-400">${escapeHtml(a.status)}</span>
                </div>
                <div class="text-xs font-bold text-white">${escapeHtml(a.name)}</div>
                <div class="text-[11px] font-mono text-slate-300">Collateral: ${Number(a.valuationQbc).toLocaleString()} QbC</div>
              </div>
            `
            )
            .join('');
        }

        const pVal = Number(document.getElementById('bond-principal-input')?.value || 85000);
        const tVal = Number(document.getElementById('bond-term-input')?.value || 24);
        const yVal = Number(document.getElementById('bond-yield-input')?.value || 8.5);
        const previewMonthly = document.getElementById('bond-preview-monthly');
        if (previewMonthly) {
          previewMonthly.textContent = `${computeMonthlyCovenant(pVal, tVal, yVal).toLocaleString()} QbC / mo`;
        }

        if (bondsCountEl) bondsCountEl.textContent = `${state.bondNotes.length} notes`;
        if (bondsBodyEl) {
          bondsBodyEl.innerHTML = state.bondNotes
            .map(
              (b) => `
              <tr>
                <td class="py-2 px-2.5 text-sky-300 font-bold whitespace-nowrap">${escapeHtml(b.id)}</td>
                <td class="py-2 px-2.5 font-sans text-slate-200">
                  <div class="font-semibold">${escapeHtml(b.assetName)}</div>
                  <div class="text-[10px] font-mono text-slate-400">Tenant: ${escapeHtml(b.tenant)} &bull; ${b.termMonths}m @ ${b.yieldApr}%</div>
                </td>
                <td class="py-2 px-2.5 text-right text-white">${Number(b.principalQbc).toLocaleString()}</td>
                <td class="py-2 px-2.5 text-right text-emerald-400 font-semibold">${Number(b.monthlyCovenantQbc).toLocaleString()}/m</td>
                <td class="py-2 px-2.5 text-right text-amber-300">${escapeHtml(b.coverageRatio)}</td>
              </tr>
            `
            )
            .join('');
        }
      }

      document.getElementById('register-asset-btn')?.addEventListener('click', () => {
        const nameInput = document.getElementById('new-asset-name');
        const valInput = document.getElementById('new-asset-val');
        const rawName = (nameInput ? nameInput.value : '').trim();
        const val = Math.max(10000, Number(valInput ? valInput.value : 180000));
        const finalName = rawName || `Quebec Sector Build #${state.assets.length + 1}`;
        const newId = 'QBK-AST-' + Math.floor(105 + Math.random() * 890);

        state.assets.unshift({
          id: newId,
          name: finalName,
          valuationQbc: val,
          leasedTo: null,
          status: 'Registered Collateral',
        });
        if (nameInput) nameInput.value = '';

        triggerActionFeedback(
          `Registered "${finalName}" (${newId}) under Quebec Bank V6 for ${val.toLocaleString()} QbC collateral.`,
          'BOND',
          'REGISTER_BANK_ASSET'
        );
      });

      ['bond-principal-input', 'bond-term-input', 'bond-yield-input'].forEach((id) => {
        document.getElementById(id)?.addEventListener('input', renderCollateralAndBonds);
      });

      document.getElementById('generate-bond-note-btn')?.addEventListener('click', handleIssueBondNoteFromBar);

      // =====================================================================
      // 3. 10 COMMODITIES & ECONOMIC PERFORMANCE RENDERING
      // =====================================================================
      function calculateEconomicScore() {
        const weighted = state.commodities.reduce((sum, c) => {
          const factor = (Number(c.demand || 50) / 75) * (Number(c.priceQbc || 500) / 900);
          return sum + factor * Number(c.weight || 0.1) * 100;
        }, 0);
        return Math.max(40, Math.min(200, weighted));
      }

      function renderCommoditiesPanel() {
        const gridEl = document.getElementById('commodities-grid');
        const barsEl = document.getElementById('commodities-bars');
        const score = calculateEconomicScore();
        const avgDemand = Math.round(
          state.commodities.reduce((s, c) => s + Number(c.demand || 0), 0) / state.commodities.length
        );

        document.getElementById('econ-score-pill').textContent = `${score.toFixed(1)} pts`;
        document.getElementById('econ-output-index').textContent = `${avgDemand}% Demand Index`;
        document.getElementById('econ-momentum-label').textContent =
          score >= 115 ? 'Expansionary' : score >= 92 ? 'Balanced Growth' : 'Cautious / Rebalancing';

        if (gridEl) {
          gridEl.innerHTML = state.commodities
            .map((c, idx) => {
              const contribPts = ((c.demand / 75) * (c.priceQbc / 900) * c.weight * 100).toFixed(1);
              return `
                <div class="p-3 rounded-xl bg-[#060b16] border border-slate-800 space-y-2">
                  <div class="flex items-center justify-between gap-2">
                    <div>
                      <span class="text-[10px] font-mono text-sky-400">${escapeHtml(c.symbol)}</span>
                      <div class="text-xs font-bold text-white">${escapeHtml(c.name)}</div>
                    </div>
                    <div class="text-right font-mono">
                      <div class="text-xs font-bold text-emerald-400">${Number(c.priceQbc).toLocaleString()} QbC</div>
                      <div class="text-[10px] text-amber-300">+${contribPts} pts</div>
                    </div>
                  </div>
                  <div class="flex items-center justify-between text-[11px] font-mono text-slate-400">
                    <span>Demand: <strong class="text-slate-200">${c.demand}%</strong></span>
                    <span>Weight: ${(c.weight * 100).toFixed(0)}%</span>
                  </div>
                  <input
                    type="range"
                    min="20"
                    max="100"
                    step="1"
                    value="${c.demand}"
                    data-cmd-idx="${idx}"
                    aria-label="Demand slider for ${escapeHtml(c.name)}"
                    class="cmd-demand-slider w-full accent-emerald-400 cursor-pointer"
                  />
                </div>
              `;
            })
            .join('');

          gridEl.querySelectorAll('.cmd-demand-slider').forEach((sl) => {
            sl.addEventListener('input', (e) => {
              const idx = Number(e.target.getAttribute('data-cmd-idx'));
              if (state.commodities[idx]) {
                state.commodities[idx].demand = Number(e.target.value);
                renderAll();
              }
            });
          });
        }

        if (barsEl) {
          barsEl.innerHTML = state.commodities
            .map((c) => {
              const pct = Math.min(100, Math.round(c.demand));
              return `
                <div class="space-y-1">
                  <div class="flex justify-between text-[11px] font-mono">
                    <span class="text-slate-200">${escapeHtml(c.name)} (${escapeHtml(c.symbol)})</span>
                    <span class="text-emerald-400">${pct}% &bull; ${Number(c.priceQbc).toLocaleString()} QbC</span>
                  </div>
                  <div class="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div class="h-full rounded-full bg-emerald-400" style="width:${pct}%"></div>
                  </div>
                </div>
              `;
            })
            .join('');
        }
      }

      // =====================================================================
      // 4. AUDIT LOG (811c9dc5 GENESIS) RENDERING & VERIFICATION
      // =====================================================================
      function verifyAuditChain() {
        const chronological = [...state.auditLog].reverse();
        let expectedPrev = GENESIS_HASH;
        for (let i = 0; i < chronological.length; i++) {
          const item = chronological[i];
          if (item.prevHash !== expectedPrev) return false;
          expectedPrev = item.hash;
        }
        return true;
      }

      function renderAuditPanel() {
        const filterEl = document.getElementById('audit-filter-select');
        const listEl = document.getElementById('audit-log-list');
        const verifiedBadge = document.getElementById('audit-verified-badge');
        const filterVal = filterEl ? filterEl.value : state.auditFilter;

        const intact = verifyAuditChain();
        if (verifiedBadge) {
          verifiedBadge.textContent = intact ? 'CHAIN INTACT (811c9dc5)' : 'CHAIN MISMATCH';
          verifiedBadge.className = intact ? 'font-bold text-emerald-400' : 'font-bold text-rose-400';
        }

        const filtered =
          filterVal === 'ALL' ? state.auditLog : state.auditLog.filter((item) => item.category === filterVal);

        if (listEl) {
          listEl.innerHTML = filtered
            .map(
              (item) => `
              <div class="p-3 rounded-xl bg-[#060b16] border border-slate-800 text-xs font-mono space-y-1">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div class="flex items-center gap-2">
                    <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-sky-400/15 text-sky-300 border border-sky-400/30">#${item.seq}</span>
                    <span class="text-emerald-400 font-bold">${escapeHtml(item.action)}</span>
                  </div>
                  <span class="text-[11px] text-slate-400">${escapeHtml(item.time)}</span>
                </div>
                <p class="font-sans text-slate-200 text-xs">${escapeHtml(scrubPII(item.detail))}</p>
                <div class="text-[10px] text-slate-500">
                  prev: <span class="text-slate-400">${escapeHtml(item.prevHash)}</span> &rarr; hash: <span class="text-sky-300">${escapeHtml(item.hash)}</span>
                </div>
              </div>
            `
            )
            .join('');
        }
      }

      // =====================================================================
      // KPI & MASTER RENDER
      // =====================================================================
      function renderKPIs() {
        const totalCollateral = state.assets.reduce((s, a) => s + Number(a.valuationQbc || 0), 0);
        const totalBondPrincipal = state.bondNotes.reduce((s, b) => s + Number(b.principalQbc || 0), 0);
        const score = calculateEconomicScore();
        const intact = verifyAuditChain();

        document.getElementById('kpi-treasury-qbc').textContent = `${Number(state.treasuryQbc).toLocaleString()} QbC`;
        document.getElementById('kpi-treasury-zar').textContent =
          `R ${Math.round(state.treasuryQbc * state.fx.qbcToZar).toLocaleString()} ZAR Demo Eq.`;

        document.getElementById('kpi-asset-count').textContent = `${state.assets.length} ASSETS`;
        document.getElementById('kpi-collateral-qbc').textContent = `${totalCollateral.toLocaleString()} QbC`;
        document.getElementById('kpi-bonds-summary').textContent =
          `${state.bondNotes.length} Bond Notes (${totalBondPrincipal.toLocaleString()} QbC)`;

        document.getElementById('kpi-market-tick').textContent = `TICK #${state.marketTick}`;
        document.getElementById('kpi-econ-score').textContent = `${score.toFixed(1)} pts`;

        document.getElementById('kpi-audit-entries').textContent = `${state.auditLog.length} Events`;
        document.getElementById('kpi-crew-runs').textContent = `${state.crewDispatches} Lv.10 Crew Runs`;

        const chainPill = document.getElementById('kpi-chain-status');
        if (chainPill) {
          chainPill.textContent = intact ? 'VERIFIED' : 'CHECK';
          chainPill.className = intact
            ? 'px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-400/10 text-emerald-300 border border-emerald-400/25'
            : 'px-2 py-0.5 rounded text-[10px] font-mono bg-rose-500/15 text-rose-300 border border-rose-500/30';
        }
      }

      function renderAll() {
        renderKPIs();
        renderFxPanel();
        renderCollateralAndBonds();
        renderCommoditiesPanel();
        renderAuditPanel();
        saveState();
      }

      // =====================================================================
      // WIRING BUTTONS, MODALS & SAST CLOCK
      // =====================================================================
      document.getElementById('action-mint-qbc')?.addEventListener('click', handleMintDemoQbc);
      document.getElementById('action-issue-bond')?.addEventListener('click', handleIssueBondNoteFromBar);
      document.getElementById('action-market-tick')?.addEventListener('click', handleSimulateMarketTick);
      document.getElementById('cmd-simulate-tick-btn')?.addEventListener('click', handleSimulateMarketTick);
      document.getElementById('cmd-boost-strategic-btn')?.addEventListener('click', handleBoostStrategicCommodity);
      document.getElementById('action-tax-fx')?.addEventListener('click', handleRunTaxAndFxCalc);
      document.getElementById('apply-fx-calc-btn')?.addEventListener('click', () => {
        readFxInputsIntoState();
        renderAll();
      });
      document.getElementById('log-fx-run-btn')?.addEventListener('click', handleRunTaxAndFxCalc);
      document.getElementById('action-audit-check')?.addEventListener('click', handleAuditLedgerCheck);
      document.getElementById('verify-chain-btn')?.addEventListener('click', handleAuditLedgerCheck);
      document.getElementById('action-dispatch-crew')?.addEventListener('click', handleDispatchEconomyCrew);
      document.getElementById('action-export-json')?.addEventListener('click', handleExportSnapshot);

      document.getElementById('audit-filter-select')?.addEventListener('change', renderAuditPanel);
      document.getElementById('clear-audit-btn')?.addEventListener('click', () => {
        const genesis = {
          seq: 1,
          category: 'SYSTEM',
          action: 'LOG_RESET_TO_GENESIS',
          detail: `Audit log reset to genesis anchor ${GENESIS_HASH} (operating_demo: true).`,
          time: formatSASTTime(),
          prevHash: GENESIS_HASH,
          hash: computeChainedHash(GENESIS_HASH, `1|SYSTEM|LOG_RESET_TO_GENESIS`),
        };
        state.auditLog = [genesis];
        renderAll();
      });

      document.getElementById('action-toast-close')?.addEventListener('click', () => {
        document.getElementById('action-toast')?.classList.add('hidden');
      });

      // Snapshot Modal controls
      const snapModal = document.getElementById('snapshot-modal');
      document.getElementById('close-snapshot-modal')?.addEventListener('click', () => snapModal.classList.add('hidden'));
      document.getElementById('copy-snapshot-btn')?.addEventListener('click', () => {
        const text = document.getElementById('snapshot-json-pre')?.textContent || '';
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        let ok = false;
        try {
          ok = document.execCommand('copy');
        } catch (_e) {
          ok = false;
        }
        document.body.removeChild(ta);
        document.getElementById('snapshot-modal-status').textContent = ok ? 'Copied snapshot JSON.' : 'Select text to copy.';
      });
      document.getElementById('download-snapshot-btn')?.addEventListener('click', () => {
        const text = document.getElementById('snapshot-json-pre')?.textContent || '{}';
        const blob = new Blob([text], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'quebec-world-v6-economy-snapshot.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        document.getElementById('snapshot-modal-status').textContent = 'Downloaded quebec-world-v6-economy-snapshot.json';
      });

      document.getElementById('reset-economy-btn')?.addEventListener('click', () => {
        localStorage.removeItem(STORAGE_KEY);
        state = createDefaultState();
        renderAll();
      });

      const clockEl = document.getElementById('live-clock');
      function tickClock() {
        if (clockEl) clockEl.textContent = formatSASTTime();
      }

      window.onload = function () {
        tickClock();
        setInterval(tickClock, 1000);
        renderAll();
      };
    })();
  </script>
</body>
</html> 
# Quebec World V6

**Entity:** K2026244798 | **Release:** `v6.0.0-demo1` | **Mode:** `operating_demo: true` (`DISABLED_NON_SETTLEMENT: true`)

Browser-based 3D open-world, research, assembly, and economic simulation hub for **Quebec World V6**, structured for manual repository updates on `main` and GitHub Pages hosting.

## Key Routes & Files
- **Master GitHub Home (`#home`, `#founder`, `#qr`):** [`./index.html`](./index.html)
- **3D Smart TV & Multi-Transport Stereo:** [`./smart-tv-multi-transport-stereo.html`](./smart-tv-multi-transport-stereo.html)
- **3D World View:** [`./world-3d.html`](./world-3d.html)
- **Sign In / Identity:** [`./signin.html`](./signin.html)
- **Master QR Gate:** [`./master-qr.html`](./master-qr.html)

## Live GitHub Pages URL
- `https://vumilegabelana-droid.github.io/Quebec-World-V6/`
- `https://vumilegabelana-droid.github.io/Quebec-World-V6/smart-tv-multi-transport-stereo.html`

## Governance & Demo Scope
- This release operates in non-settlement simulation demo mode (`v6.0.0-demo1`).
- Executive architecture and 3D development sit with the CEO; commercial work, licensing, and tax compliance are delegated to `junior.gcaba@gmail.com`, with shareholder disclosures routed to `junior.gcaba@gmail.com` and `skyndaba1212@gmail.com`.
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Quebec World V6 — Master Hub (#home | #founder | #qr)</title>
  <style>
    :root {
      --bg: #070c16;
      --panel: #0e1729;
      --panel-2: #132038;
      --border: #243656;
      --text: #f1f5f9;
      --muted: #94a3b8;
      --accent: #38bdf8;
      --accent-2: #34d399;
      --warn: #fbbf24;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.5;
    }
    header {
      position: sticky;
      top: 0;
      z-index: 20;
      background: rgba(7, 12, 22, 0.94);
      backdrop-filter: blur(8px);
      border-bottom: 1px solid var(--border);
      padding: 12px 16px;
    }
    .topbar {
      max-width: 1160px;
      margin: 0 auto;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .brand-title { font-weight: 700; font-size: 1.05rem; }
    .meta-line { font-size: 0.8rem; color: var(--muted); }
    .badge {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 999px;
      font-size: 0.72rem;
      font-weight: 600;
      border: 1px solid var(--border);
      background: var(--panel-2);
      color: var(--accent);
      margin-right: 6px;
    }
    .badge.warn { color: var(--warn); }
    nav { display: flex; flex-wrap: wrap; gap: 8px; }
    .nav-btn {
      background: var(--panel);
      color: var(--text);
      border: 1px solid var(--border);
      padding: 7px 13px;
      border-radius: 8px;
      cursor: pointer;
      font-size: 0.88rem;
      font-weight: 600;
    }
    .nav-btn.active {
      background: var(--accent);
      color: #04101d;
      border-color: var(--accent);
    }
    main {
      max-width: 1160px;
      margin: 20px auto 48px;
      padding: 0 16px;
    }
    .view { display: none; }
    .view.active { display: block; }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
      gap: 14px;
      margin-top: 14px;
    }
    .card {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 16px;
    }
    h1, h2, h3 { margin: 0 0 8px; }
    p { margin: 0 0 10px; color: var(--muted); }
    .btn {
      display: inline-block;
      background: var(--panel-2);
      color: var(--text);
      border: 1px solid var(--border);
      padding: 8px 12px;
      border-radius: 8px;
      text-decoration: none;
      font-size: 0.86rem;
      font-weight: 600;
      cursor: pointer;
      margin-right: 8px;
      margin-top: 4px;
    }
    .btn.primary {
      background: var(--accent);
      color: #04101d;
      border-color: var(--accent);
    }
    .commodity-list {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
      gap: 8px;
      margin-top: 10px;
    }
    .comm-item {
      background: var(--panel-2);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 8px 10px;
      font-size: 0.82rem;
    }
    .comm-item strong { display: block; color: var(--text); }
    .comm-item span { color: var(--accent-2); }
    .qr-box {
      background: #ffffff;
      color: #070c16;
      padding: 14px;
      border-radius: 12px;
      display: inline-block;
      margin: 10px 0;
    }
    pre {
      background: #050911;
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 10px;
      font-size: 0.78rem;
      overflow-x: auto;
      color: #cbd5e1;
      margin: 8px 0 0;
    }
    select, input {
      background: var(--panel-2);
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 7px 10px;
      font-size: 0.86rem;
      margin-right: 6px;
      margin-top: 4px;
    }
    @media print {
      header, .no-print { display: none !important; }
      body { background: #fff; color: #000; }
      .card { border-color: #ccc; background: #fff; color: #000; }
    }
  </style>
</head>
<body>
  <header>
    <div class="topbar">
      <div>
        <div class="brand-title">Quebec World V6</div>
        <div class="meta-line">
          <span class="badge">Entity K2026244798</span>
          <span class="badge">v6.0.0-demo1</span>
          <span class="badge warn">operating_demo: true | DISABLED_NON_SETTLEMENT: true</span>
          <span id="sastClock">SAST: --:--:--</span>
        </div>
      </div>
      <nav class="no-print" aria-label="Primary Views">
        <button class="nav-btn active" data-route="home" onclick="setRoute('home')">#home (Visitor)</button>
        <button class="nav-btn" data-route="founder" onclick="setRoute('founder')">#founder (Command)</button>
        <button class="nav-btn" data-route="qr" onclick="setRoute('qr')">#qr (Master QR)</button>
      </nav>
    </div>
  </header>

  <main>
    <!-- #home -->
    <section id="view-home" class="view active">
      <div class="card">
        <h1>Public &amp; Player World Entry (#home)</h1>
        <p>Non-settlement simulation entry for visitors, learners, and educators exploring Quebec World V6 across desktop, mobile, and Smart TV routes.</p>
        <a class="btn primary" href="./world-3d.html">Open 3D World</a>
        <a class="btn" href="./smart-tv-multi-transport-stereo.html">Smart TV &amp; Stereo</a>
        <a class="btn" href="./signin.html">Sign In / Identity</a>
        <button class="btn" onclick="setRoute('qr')">Open #qr Gate</button>
      </div>

      <div class="grid">
        <div class="card">
          <h3>Track Mode</h3>
          <p>Switch between Learner and Educator study framing in non-settlement demo mode.</p>
          <button class="btn" id="trackLearnerBtn" onclick="setTrack('Learner')">Learner Track</button>
          <button class="btn" id="trackEducatorBtn" onclick="setTrack('Educator')">Educator Track</button>
          <p id="trackStatus" style="margin-top:10px;color:var(--accent);">Active Track: Learner</p>
        </div>

        <div class="card">
          <h3>10-Commodity Demo Index</h3>
          <p>Simulated economic performance overview (non-settlement demo figures).</p>
          <div id="commodityGrid" class="commodity-list"></div>
        </div>
      </div>
    </section>

    <!-- #founder -->
    <section id="view-founder" class="view">
      <div class="card">
        <h2>Founder Command Portal (#founder)</h2>
        <p>Scoped to architecture, 3D world development, local telemetry (`127.0.0.1:8787`), and manual `main` repository control.</p>
        <span class="badge">CEO Scope: Architecture &amp; 3D</span>
        <span class="badge">Commercial / Licensing / Tax: junior.gcaba@gmail.com</span>
        <span class="badge">Disclosures: junior.gcaba@gmail.com, skyndaba1212@gmail.com</span>
      </div>

      <div class="grid">
        <div class="card">
          <h3>Assembly &amp; Telemetry Snapshot</h3>
          <p>Megafactory, Smart Farm, and 4-Vehicle Assembly status with Quebec Bank asset &amp; bond note notes.</p>
          <p><strong>Gateway:</strong> <code>127.0.0.1:8787</code> (local)</p>
          <p><strong>Genesis Log Prefix:</strong> <code>811c9dc5</code> (PII-scrubbed)</p>
          <button class="btn primary" onclick="appendAudit('founder_telemetry_checked')">Record Audit Event</button>
        </div>

        <div class="card">
          <h3>Audit &amp; Delegation Log</h3>
          <p>Local browser state synced via <code>localStorage</code> and <code>BroadcastChannel</code>.</p>
          <pre id="auditBox"></pre>
        </div>
      </div>
    </section>

    <!-- #qr -->
    <section id="view-qr" class="view">
      <div class="card">
        <h2>V6 Master QR Code Gate (#qr)</h2>
        <p>Deterministic QR matrix generated locally with zero third-party app dependencies for session &amp; device routing.</p>
        <div>
          <label>Device:
            <select id="qrDevice" onchange="renderQr()">
              <option value="Mobile">Mobile</option>
              <option value="Tablet">Tablet</option>
              <option value="Laptop">Laptop</option>
              <option value="SmartTV">Smart TV</option>
              <option value="Console">Console</option>
            </select>
          </label>
          <label>Transport:
            <select id="qrTransport" onchange="renderQr()">
              <option value="Local Wi-Fi">Local Wi-Fi</option>
              <option value="Mobile Data">Mobile Data</option>
            </select>
          </label>
          <button class="btn primary no-print" onclick="window.print()">Print Counter Card</button>
        </div>

        <div class="qr-box">
          <canvas id="qrCanvas" width="180" height="180" aria-label="V6 Master QR Code"></canvas>
        </div>
        <div id="qrPayload" class="meta-line"></div>
      </div>
    </section>
  </main>

  <script>
    const ROUTES = ["home", "founder", "qr"];
    const COMMODITIES = [
      ["Gold", "+2.4%"], ["Platinum", "+1.8%"], ["Lithium", "+4.1%"],
      ["Cobalt", "+1.2%"], ["Rare Earths", "+3.0%"], ["Green Hydrogen", "+2.9%"],
      ["Copper", "+1.5%"], ["Titanium", "+0.9%"], ["Uranium", "+2.1%"],
      ["Carbon Credits", "+3.4%"]
    ];
    const STORAGE_KEY = "qw_v6_hub_state";
    const channel = ("BroadcastChannel" in window) ? new BroadcastChannel("qw_v6_channel") : null;

    const defaultState = {
      track: "Learner",
      audit: ["[811c9dc5-0000] genesis initialized (operating_demo=true, PII-scrubbed)"]
    };

    let state = loadState();

    function loadState() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? { ...defaultState, ...JSON.parse(raw) } : { ...defaultState };
      } catch {
        return { ...defaultState };
      }
    }

    function saveState() {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
      if (channel) channel.postMessage(state);
    }

    if (channel) {
      channel.onmessage = (e) => {
        if (e.data) {
          state = { ...defaultState, ...e.data };
          renderAll();
        }
      };
    }

    function getInitialRoute() {
      const params = new URLSearchParams(window.location.search);
      const qView = (params.get("view") || "").toLowerCase();
      const hash = (window.location.hash || "").replace(/^#/, "").toLowerCase();
      if (ROUTES.includes(hash)) return hash;
      if (ROUTES.includes(qView)) return qView;
      return "home";
    }

    function setRoute(route) {
      const target = ROUTES.includes(route) ? route : "home";
      ROUTES.forEach((r) => {
        document.getElementById("view-" + r).classList.toggle("active", r === target);
        document.querySelectorAll(`.nav-btn[data-route="${r}"]`).forEach((b) => {
          b.classList.toggle("active", r === target);
        });
      });
      if (window.location.hash !== "#" + target) {
        history.replaceState(null, "", "#" + target);
      }
    }

    function setTrack(trackName) {
      state.track = trackName;
      appendAudit("track_selected:" + trackName.toLowerCase());
      saveState();
      renderAll();
    }

    function appendAudit(tag) {
      const cleanTag = String(tag).replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, "[redacted]");
      const idx = String(state.audit.length).padStart(4, "0");
      state.audit.unshift(`[811c9dc5-${idx}] ${cleanTag}`);
      state.audit = state.audit.slice(0, 12);
      saveState();
      renderAudit();
    }

    function renderCommodities() {
      const el = document.getElementById("commodityGrid");
      el.innerHTML = COMMODITIES.map(([name, perf]) =>
        `<div class="comm-item"><strong>${name}</strong><span>${perf}</span></div>`
      ).join("");
    }

    function renderAudit() {
      document.getElementById("auditBox").textContent = state.audit.join("\n");
    }

    function renderQr() {
      const device = document.getElementById("qrDevice").value;
      const transport = document.getElementById("qrTransport").value;
      const payload = `QWV6|K2026244798|v6.0.0-demo1|DEMO|${device}|${transport}`;
      document.getElementById("qrPayload").textContent = "Session Token: " + payload;

      const canvas = document.getElementById("qrCanvas");
      const ctx = canvas.getContext("2d");
      const size = 21;
      const cell = Math.floor(canvas.width / size);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      let hash = 2166136261 >>> 0;
      for (let i = 0; i < payload.length; i++) {
        hash ^= payload.charCodeAt(i);
        hash = Math.imul(hash, 16777619) >>> 0;
      }

      const isFinder = (r, c) =>
        (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);

      ctx.fillStyle = "#070c16";
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          let dark = false;
          if (isFinder(r, c)) {
            const br = r < 7 ? r : r - (size - 7);
            const bc = c < 7 ? c : c - (size - 7);
            dark = br === 0 || br === 6 || bc === 0 || bc === 6 || (br >= 2 && br <= 4 && bc >= 2 && bc <= 4);
          } else {
            const bit = ((hash >>> ((r * size + c) % 24)) ^ (r * 13 + c * 7 + payload.length)) & 1;
            dark = bit === 1;
          }
          if (dark) ctx.fillRect(c * cell, r * cell, cell, cell);
        }
      }
    }

    function renderAll() {
      document.getElementById("trackStatus").textContent = "Active Track: " + state.track;
      renderCommodities();
      renderAudit();
      renderQr();
    }

    function updateClock() {
      const now = new Date();
      const sast = now.toLocaleTimeString("en-ZA", {
        timeZone: "Africa/Johannesburg",
        hour12: false
      });
      document.getElementById("sastClock").textContent = "SAST: " + sast;
    }

    window.addEventListener("hashchange", () => setRoute(getInitialRoute()));
    setRoute(getInitialRoute());
    renderAll();
    updateClock();
    setInterval(updateClock, 1000);
  </script>
</body>
</html>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>3D Smart TV &amp; Multi-Transport Stereo — Quebec World V6</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
  <style>
    * { box-sizing: border-box; user-select: none; -webkit-user-select: none; }
    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
      font-family: "Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      background-color: #060b16;
      color: #f8fafc;
    }
    #canvas-container {
      position: fixed;
      inset: 0;
      width: 100%;
      height: 100%;
    }
    canvas {
      display: block;
      width: 100%;
      height: 100%;
      cursor: grab;
    }
    canvas:active { cursor: grabbing; }
    .custom-scrollbar::-webkit-scrollbar { width: 6px; }
    .custom-scrollbar::-webkit-scrollbar-track {
      background: rgba(15, 23, 42, 0.55);
      border-radius: 9999px;
    }
    .custom-scrollbar::-webkit-scrollbar-thumb {
      background: rgba(148, 163, 184, 0.35);
      border-radius: 9999px;
    }
    input[type="range"] { accent-color: #38bdf8; }
  </style>
</head>
<body>
  <div id="canvas-container"></div>

  <!-- Top HUD -->
  <div class="pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-wrap items-center justify-between gap-2 p-3">
    <div class="pointer-events-auto flex flex-wrap items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-950/85 px-3.5 py-2 backdrop-blur-md">
      <a href="./index.html" class="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-semibold text-sky-300 hover:bg-slate-800">
        ← #home
      </a>
      <div>
        <div class="text-sm font-bold tracking-tight text-white">3D Smart TV &amp; Multi-Transport Stereo</div>
        <div class="text-[11px] text-slate-400">
          Entity K2026244798 • v6.0.0-demo1 • operating_demo: true • DISABLED_NON_SETTLEMENT: true
        </div>
      </div>
    </div>

    <div class="pointer-events-auto flex items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-950/85 px-3.5 py-2 text-xs backdrop-blur-md">
      <span class="inline-block h-2 w-2 rounded-full bg-emerald-400"></span>
      <span id="statusText" class="font-medium text-slate-200">Active Zone: Smart TV Lounge</span>
      <span id="sastClock" class="ml-2 font-mono text-slate-400">SAST --:--:--</span>
    </div>
  </div>

  <!-- Bottom / Side Control Dock -->
  <div class="fixed bottom-3 left-3 right-3 z-20 mx-auto max-w-5xl rounded-2xl border border-slate-700/80 bg-slate-950/90 p-3.5 shadow-2xl backdrop-blur-md">
    <div class="grid grid-cols-1 gap-3 md:grid-cols-3">
      <!-- Zone & Stereo Mode -->
      <div>
        <div class="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Zone &amp; Stereo Hub</div>
        <div class="flex flex-wrap gap-1.5" id="zoneButtons">
          <button data-zone="Apartment Smart TV" class="zone-btn rounded-lg bg-sky-500 px-2.5 py-1.5 text-xs font-semibold text-slate-950">Smart TV Lounge</button>
          <button data-zone="Transport Cabin" class="zone-btn rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800">Transport Cabin</button>
          <button data-zone="Walking Stereo" class="zone-btn rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800">Walking Stereo</button>
        </div>
      </div>

      <!-- Source & Volume -->
      <div>
        <div class="mb-1.5 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          <span>Media Source</span>
          <span id="volLabel" class="font-mono text-sky-300">Vol 68%</span>
        </div>
        <div class="flex items-center gap-2">
          <select id="sourceSelect" class="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-100">
            <option value="Spatial Synth Stream (Demo)">Spatial Synth Stream (Demo)</option>
            <option value="Jozi Night Pulse (Demo)">Jozi Night Pulse (Demo)</option>
            <option value="Cabin Ambient Bus (Demo)">Cabin Ambient Bus (Demo)</option>
            <option value="Smart TV Broadcast Feed (Demo)">Smart TV Broadcast Feed (Demo)</option>
          </select>
          <input id="volSlider" type="range" min="0" max="100" value="68" class="w-28" />
        </div>
      </div>

      <!-- Transport & Camera -->
      <div class="flex flex-wrap items-end justify-start gap-2 md:justify-end">
        <button id="togglePlayBtn" class="rounded-lg bg-emerald-400 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-300">
          Pause Pulse
        </button>
        <button id="resetCamBtn" class="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800">
          Reset View
        </button>
      </div>
    </div>
  </div>

  <script>
    (function () {
      const container = document.getElementById("canvas-container");
      const statusText = document.getElementById("statusText");
      const sourceSelect = document.getElementById("sourceSelect");
      const volSlider = document.getElementById("volSlider");
      const volLabel = document.getElementById("volLabel");
      const togglePlayBtn = document.getElementById("togglePlayBtn");
      const resetCamBtn = document.getElementById("resetCamBtn");
      const sastClock = document.getElementById("sastClock");

      let activeZone = "Apartment Smart TV";
      let playing = true;
      let volume = 0.68;

      function tickClock() {
        const now = new Date();
        sastClock.textContent = "SAST " + now.toLocaleTimeString("en-ZA", {
          timeZone: "Africa/Johannesburg",
          hour12: false
        });
      }
      tickClock();
      setInterval(tickClock, 1000);

      // Three.js scene with 2D canvas fallback
      let useWebGL = Boolean(window.THREE);
      let scene, camera, renderer, tvScreenMat, bars = [], cabinGroup;
      let yaw = 0.45, pitch = 0.35, radius = 9.5, dragging = false, lastX = 0, lastY = 0;

      if (useWebGL) {
        try {
          scene = new THREE.Scene();
          scene.background = new THREE.Color(0x060b16);

          camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 100);
          renderer = new THREE.WebGLRenderer({ antialias: true });
          renderer.setSize(window.innerWidth, window.innerHeight);
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
          container.appendChild(renderer.domElement);

          const ambient = new THREE.AmbientLight(0x94a3b8, 0.9);
          scene.add(ambient);

          const keyLight = new THREE.DirectionalLight(0x38bdf8, 1.4);
          keyLight.position.set(5, 8, 6);
          scene.add(keyLight);

          const floor = new THREE.Mesh(
            new THREE.BoxGeometry(14, 0.25, 10),
            new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7 })
          );
          floor.position.y = -1.5;
          scene.add(floor);

          // Smart TV frame & emissive screen
          const tvFrame = new THREE.Mesh(
            new THREE.BoxGeometry(5.2, 2.9, 0.22),
            new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.5, roughness: 0.3 })
          );
          tvFrame.position.set(0, 0.9, -2.6);
          scene.add(tvFrame);

          tvScreenMat = new THREE.MeshStandardMaterial({
            color: 0x0ea5e9,
            emissive: 0x0284c7,
            emissiveIntensity: 0.55
          });
          const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(4.85, 2.55), tvScreenMat);
          tvScreen.position.set(0, 0.9, -2.47);
          scene.add(tvScreen);

          // Multi-transport stereo cabin / speaker array
          cabinGroup = new THREE.Group();
          cabinGroup.position.set(0, -0.4, 1.4);
          const cabinChassis = new THREE.Mesh(
            new THREE.BoxGeometry(3.2, 1.2, 2.2),
            new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45 })
          );
          cabinGroup.add(cabinChassis);

          for (let i = 0; i < 12; i++) {
            const bar = new THREE.Mesh(
              new THREE.BoxGeometry(0.18, 1, 0.18),
              new THREE.MeshStandardMaterial({
                color: i % 2 === 0 ? 0x38bdf8 : 0x34d399,
                emissive: i % 2 === 0 ? 0x0369a1 : 0x059669,
                emissiveIntensity: 0.4
              })
            );
            bar.position.set(-1.1 + i * 0.2, 0.85, 0);
            cabinGroup.add(bar);
            bars.push(bar);
          }
          scene.add(cabinGroup);

          const el = renderer.domElement;
          el.addEventListener("pointerdown", (e) => {
            dragging = true;
            lastX = e.clientX;
            lastY = e.clientY;
          });
          window.addEventListener("pointermove", (e) => {
            if (!dragging) return;
            yaw -= (e.clientX - lastX) * 0.006;
            pitch = Math.max(0.1, Math.min(1.2, pitch + (e.clientY - lastY) * 0.006));
            lastX = e.clientX;
            lastY = e.clientY;
          });
          window.addEventListener("pointerup", () => { dragging = false; });
          window.addEventListener("resize", () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
          });
        } catch {
          useWebGL = false;
        }
      }

      let fallbackCanvas, fallbackCtx;
      if (!useWebGL) {
        container.innerHTML = "";
        fallbackCanvas = document.createElement("canvas");
        fallbackCanvas.width = window.innerWidth;
        fallbackCanvas.height = window.innerHeight;
        container.appendChild(fallbackCanvas);
        fallbackCtx = fallbackCanvas.getContext("2d");
        window.addEventListener("resize", () => {
          fallbackCanvas.width = window.innerWidth;
          fallbackCanvas.height = window.innerHeight;
        });
      }

      function updateStatus() {
        statusText.textContent =
          `${activeZone} • ${sourceSelect.value} • ${playing ? "Playing" : "Paused"}`;
      }

      document.querySelectorAll(".zone-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeZone = btn.dataset.zone;
          document.querySelectorAll(".zone-btn").forEach((b) => {
            b.className = "zone-btn rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800";
          });
          btn.className = "zone-btn rounded-lg bg-sky-500 px-2.5 py-1.5 text-xs font-semibold text-slate-950";
          if (activeZone === "Transport Cabin") { yaw = 0.85; pitch = 0.45; radius = 7.2; }
          else if (activeZone === "Walking Stereo") { yaw = -0.55; pitch = 0.32; radius = 8.0; }
          else { yaw = 0.45; pitch = 0.35; radius = 9.5; }
          updateStatus();
        });
      });

      sourceSelect.addEventListener("change", updateStatus);
      volSlider.addEventListener("input", () => {
        volume = Number(volSlider.value) / 100;
        volLabel.textContent = `Vol ${volSlider.value}%`;
      });
      togglePlayBtn.addEventListener("click", () => {
        playing = !playing;
        togglePlayBtn.textContent = playing ? "Pause Pulse" : "Resume Pulse";
        updateStatus();
      });
      resetCamBtn.addEventListener("click", () => {
        yaw = 0.45; pitch = 0.35; radius = 9.5;
      });

      updateStatus();

      let t = 0;
      function animate() {
        requestAnimationFrame(animate);
        if (playing) t += 0.04 + volume * 0.03;

        if (useWebGL && renderer && scene && camera) {
          camera.position.set(
            radius * Math.sin(yaw) * Math.cos(pitch),
            radius * Math.sin(pitch) + 1.0,
            radius * Math.cos(yaw) * Math.cos(pitch)
          );
          camera.lookAt(0, 0.4, -0.5);

          if (tvScreenMat) {
            tvScreenMat.emissiveIntensity = playing ? (0.35 + Math.abs(Math.sin(t)) * volume * 0.9) : 0.2;
          }
          bars.forEach((bar, idx) => {
            const amp = playing ? (0.25 + Math.abs(Math.sin(t + idx * 0.45)) * volume * 1.4) : 0.15;
            bar.scale.y = amp;
            bar.position.y = -0.35 + amp * 0.5;
          });
          renderer.render(scene, camera);
        } else if (fallbackCtx) {
          const w = fallbackCanvas.width;
          const h = fallbackCanvas.height;
          fallbackCtx.fillStyle = "#060b16";
          fallbackCtx.fillRect(0, 0, w, h);
          fallbackCtx.fillStyle = "#38bdf8";
          fallbackCtx.font = "600 16px sans-serif";
          fallbackCtx.fillText(`${activeZone} — ${sourceSelect.value}`, 24, 96);

          const count = 16;
          for (let i = 0; i < count; i++) {
            const val = playing ? (0.2 + Math.abs(Math.sin(t + i * 0.4)) * volume) : 0.15;
            const bh = Math.max(12, val * 140);
            fallbackCtx.fillStyle = i % 2 === 0 ? "#38bdf8" : "#34d399";
            fallbackCtx.fillRect(24 + i * 24, h * 0.55 - bh / 2, 14, bh);
          }
        }
      }
      animate();
    })();
  </script>
</body>
</html>
git add smart-tv-multi-transport-stereo.html README.md
git commit -m "feat(v6): add standalone 3D Smart TV & Multi-Transport Stereo page"
git push origin main 
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>3D World View — Quebec World V6</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
  <style>
    * { box-sizing: border-box; user-select: none; -webkit-user-select: none; }
    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
      font-family: "Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      background-color: #060b16;
      color: #f8fafc;
    }
    #canvas-container {
      position: fixed;
      inset: 0;
      width: 100%;
      height: 100%;
    }
    canvas {
      display: block;
      width: 100%;
      height: 100%;
      cursor: grab;
    }
    canvas:active { cursor: grabbing; }
  </style>
</head>
<body>
  <div id="canvas-container"></div>

  <!-- Top Bar -->
  <div class="pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-wrap items-center justify-between gap-2 p-3">
    <div class="pointer-events-auto flex flex-wrap items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-950/85 px-3.5 py-2 backdrop-blur-md">
      <a href="./index.html" class="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-semibold text-sky-300 hover:bg-slate-800">
        ← #home
      </a>
      <a href="./smart-tv-multi-transport-stereo.html" class="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-semibold text-slate-200 hover:bg-slate-800">
        Smart TV &amp; Stereo
      </a>
      <div>
        <div class="text-sm font-bold text-white">Quebec World V6 — 3D World View</div>
        <div class="text-[11px] text-slate-400">
          Entity K2026244798 • v6.0.0-demo1 • operating_demo: true • DISABLED_NON_SETTLEMENT: true
        </div>
      </div>
    </div>

    <div class="pointer-events-auto flex items-center gap-3 rounded-xl border border-slate-700/80 bg-slate-950/85 px-3.5 py-2 text-xs backdrop-blur-md">
      <span id="sectorLabel" class="font-semibold text-emerald-300">Sector: Jozi CBD &amp; Sandton</span>
      <span id="sastClock" class="font-mono text-slate-400">SAST --:--:--</span>
    </div>
  </div>

  <!-- Bottom Sector Selector -->
  <div class="fixed bottom-3 left-3 right-3 z-20 mx-auto max-w-4xl rounded-2xl border border-slate-700/80 bg-slate-950/90 p-3 backdrop-blur-md">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="flex flex-wrap gap-1.5" id="sectorButtons">
        <button data-sector="Jozi CBD & Sandton" data-yaw="0.55" data-pitch="0.42" data-rad="14" class="sec-btn rounded-lg bg-sky-500 px-2.5 py-1.5 text-xs font-semibold text-slate-950">Jozi CBD &amp; Sandton</button>
        <button data-sector="Archipelago & Coastal Grid" data-yaw="-0.65" data-pitch="0.38" data-rad="16" class="sec-btn rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800">Archipelago Grid</button>
        <button data-sector="Megafactory & Smart Farm" data-yaw="1.15" data-pitch="0.48" data-rad="13" class="sec-btn rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800">Megafactory &amp; Farm</button>
        <button data-sector="Mars & Orbital Relay" data-yaw="-1.2" data-pitch="0.52" data-rad="18" class="sec-btn rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800">Mars &amp; Orbital</button>
      </div>
      <button id="resetBtn" class="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800">
        Reset Camera
      </button>
    </div>
  </div>

  <script>
    (function () {
      const container = document.getElementById("canvas-container");
      const sectorLabel = document.getElementById("sectorLabel");
      const sastClock = document.getElementById("sastClock");
      const resetBtn = document.getElementById("resetBtn");

      let activeSector = "Jozi CBD & Sandton";
      let targetYaw = 0.55, targetPitch = 0.42, targetRadius = 14;
      let yaw = targetYaw, pitch = targetPitch, radius = targetRadius;
      let dragging = false, lastX = 0, lastY = 0;

      function updateClock() {
        const now = new Date();
        sastClock.textContent = "SAST " + now.toLocaleTimeString("en-ZA", {
          timeZone: "Africa/Johannesburg",
          hour12: false
        });
      }
      updateClock();
      setInterval(updateClock, 1000);

      let useWebGL = Boolean(window.THREE);
      let scene, camera, renderer, beaconMesh, worldGroup;

      if (useWebGL) {
        try {
          scene = new THREE.Scene();
          scene.background = new THREE.Color(0x060b16);

          camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 150);
          renderer = new THREE.WebGLRenderer({ antialias: true });
          renderer.setSize(window.innerWidth, window.innerHeight);
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
          container.appendChild(renderer.domElement);

          scene.add(new THREE.AmbientLight(0x94a3b8, 0.85));
          const dir = new THREE.DirectionalLight(0x38bdf8, 1.35);
          dir.position.set(10, 16, 12);
          scene.add(dir);

          worldGroup = new THREE.Group();
          const ground = new THREE.Mesh(
            new THREE.BoxGeometry(24, 0.4, 24),
            new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 })
          );
          ground.position.y = -0.2;
          worldGroup.add(ground);

          const towerColors = [0x1e293b, 0x243656, 0x17253b];
          const positions = [
            [-5, 2.2, -4], [0, 3.4, -3], [5, 2.6, -5],
            [-6, 1.6, 3], [4, 2.9, 4], [0, 1.8, 5]
          ];
          positions.forEach(([x, h, z], idx) => {
            const b = new THREE.Mesh(
              new THREE.BoxGeometry(2.1, h * 2, 2.1),
              new THREE.MeshStandardMaterial({ color: towerColors[idx % towerColors.length], roughness: 0.45 })
            );
            b.position.set(x, h, z);
            worldGroup.add(b);
          });

          beaconMesh = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.9, 0),
            new THREE.MeshStandardMaterial({
              color: 0x34d399,
              emissive: 0x059669,
              emissiveIntensity: 0.65
            })
          );
          beaconMesh.position.set(0, 8.2, 0);
          worldGroup.add(beaconMesh);
          scene.add(worldGroup);

          const dom = renderer.domElement;
          dom.addEventListener("pointerdown", (e) => {
            dragging = true;
            lastX = e.clientX;
            lastY = e.clientY;
          });
          window.addEventListener("pointermove", (e) => {
            if (!dragging) return;
            targetYaw -= (e.clientX - lastX) * 0.006;
            targetPitch = Math.max(0.12, Math.min(1.25, targetPitch + (e.clientY - lastY) * 0.006));
            lastX = e.clientX;
            lastY = e.clientY;
          });
          window.addEventListener("pointerup", () => { dragging = false; });
          window.addEventListener("resize", () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
          });
        } catch {
          useWebGL = false;
        }
      }

      let fbCanvas, fbCtx;
      if (!useWebGL) {
        container.innerHTML = "";
        fbCanvas = document.createElement("canvas");
        fbCanvas.width = window.innerWidth;
        fbCanvas.height = window.innerHeight;
        container.appendChild(fbCanvas);
        fbCtx = fbCanvas.getContext("2d");
        window.addEventListener("resize", () => {
          fbCanvas.width = window.innerWidth;
          fbCanvas.height = window.innerHeight;
        });
      }

      document.querySelectorAll(".sec-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeSector = btn.dataset.sector;
          targetYaw = Number(btn.dataset.yaw);
          targetPitch = Number(btn.dataset.pitch);
          targetRadius = Number(btn.dataset.rad);
          sectorLabel.textContent = "Sector: " + activeSector;
          document.querySelectorAll(".sec-btn").forEach((b) => {
            b.className = "sec-btn rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800";
          });
          btn.className = "sec-btn rounded-lg bg-sky-500 px-2.5 py-1.5 text-xs font-semibold text-slate-950";
        });
      });

      resetBtn.addEventListener("click", () => {
        targetYaw = 0.55; targetPitch = 0.42; targetRadius = 14;
      });

      let t = 0;
      function loop() {
        requestAnimationFrame(loop);
        t += 0.02;
        yaw += (targetYaw - yaw) * 0.08;
        pitch += (targetPitch - pitch) * 0.08;
        radius += (targetRadius - radius) * 0.08;

        if (useWebGL && renderer && scene && camera) {
          camera.position.set(
            radius * Math.sin(yaw) * Math.cos(pitch),
            radius * Math.sin(pitch) + 1.5,
            radius * Math.cos(yaw) * Math.cos(pitch)
          );
          camera.lookAt(0, 2.2, 0);
          if (beaconMesh) {
            beaconMesh.rotation.y = t;
            beaconMesh.position.y = 8.2 + Math.sin(t * 2) * 0.35;
          }
          renderer.render(scene, camera);
        } else if (fbCtx) {
          const w = fbCanvas.width;
          const h = fbCanvas.height;
          fbCtx.fillStyle = "#060b16";
          fbCtx.fillRect(0, 0, w, h);
          fbCtx.fillStyle = "#38bdf8";
          fbCtx.font = "600 16px sans-serif";
          fbCtx.fillText(`${activeSector} (Fallback Radar View)`, 24, 96);
          const cx = w / 2, cy = h / 2;
          fbCtx.strokeStyle = "#34d399";
          fbCtx.beginPath();
          fbCtx.arc(cx, cy, 70, 0, Math.PI * 2);
          fbCtx.stroke();
          fbCtx.beginPath();
          fbCtx.moveTo(cx, cy);
          fbCtx.lineTo(cx + Math.cos(t) * 70, cy + Math.sin(t) * 70);
          fbCtx.stroke();
        }
      }
      loop();
    })();
  </script>
</body>
</html>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>V6 Master QR Code Gate — Quebec World V6</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      min-height: 100%;
      font-family: "Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      background-color: #060b16;
      color: #f8fafc;
    }
    @media print {
      .no-print { display: none !important; }
      body { background: #ffffff !important; color: #060b16 !important; }
      .print-card {
        border: 2px solid #060b16 !important;
        background: #ffffff !important;
        color: #060b16 !important;
        box-shadow: none !important;
      }
    }
  </style>
</head>
<body class="p-4 md:p-8">
  <div class="mx-auto max-w-4xl">
    <!-- Top Header -->
    <div class="no-print mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-950/90 p-4">
      <div class="flex flex-wrap items-center gap-2">
        <a href="./index.html" class="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-sky-300 hover:bg-slate-800">
          ← #home
        </a>
        <a href="./index.html#founder" class="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800">
          #founder
        </a>
        <a href="./world-3d.html" class="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800">
          3D World
        </a>
      </div>
      <div class="text-right">
        <div class="text-xs font-bold text-amber-300">operating_demo: true • DISABLED_NON_SETTLEMENT: true</div>
        <div id="sastClock" class="font-mono text-xs text-slate-400">SAST --:--:--</div>
      </div>
    </div>

    <!-- Main QR Card -->
    <div class="print-card grid grid-cols-1 gap-6 rounded-2xl border border-slate-800 bg-slate-950/90 p-6 md:grid-cols-2">
      <!-- Left: Controls -->
      <div class="no-print flex flex-col justify-between space-y-4">
        <div>
          <h1 class="text-xl font-bold text-white">V6 Master QR Code Gate</h1>
          <p class="mt-1 text-xs text-slate-400">
            Entity K2026244798 • Release <span class="font-mono text-sky-300">v6.0.0-demo1</span> • Zero third-party QR app or external generator dependencies.
          </p>

          <div class="mt-4 space-y-3">
            <div>
              <label for="deviceSelect" class="block text-xs font-semibold text-slate-300">Target Device Profile</label>
              <select id="deviceSelect" class="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white">
                <option value="Mobile">Mobile (iOS / Android)</option>
                <option value="Tablet">Tablet</option>
                <option value="Laptop">Laptop / Desktop</option>
                <option value="Smart TV">Smart TV</option>
                <option value="Console">Gaming Console</option>
              </select>
            </div>

            <div>
              <label for="transportSelect" class="block text-xs font-semibold text-slate-300">Network / Transport Mode</label>
              <select id="transportSelect" class="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white">
                <option value="Local Wi-Fi">Local Wi-Fi (LAN / Offline-Ready)</option>
                <option value="Mobile Data">Mobile Data</option>
              </select>
            </div>

            <div>
              <label for="routeSelect" class="block text-xs font-semibold text-slate-300">Entry Route</label>
              <select id="routeSelect" class="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white">
                <option value="#home">./index.html#home</option>
                <option value="#founder">./index.html#founder</option>
                <option value="world-3d.html">./world-3d.html</option>
                <option value="smart-tv-multi-transport-stereo.html">./smart-tv-multi-transport-stereo.html</option>
              </select>
            </div>
          </div>
        </div>

        <div class="flex flex-wrap gap-2 pt-2">
          <button id="downloadSvgBtn" type="button" class="rounded-lg bg-sky-500 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-sky-400">
            Download .SVG
          </button>
          <button id="downloadPngBtn" type="button" class="rounded-lg bg-emerald-400 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-300">
            Download .PNG
          </button>
          <button id="downloadJsonBtn" type="button" class="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800">
            Download .JSON
          </button>
          <button id="printBtn" type="button" class="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800">
            Print Counter Card
          </button>
        </div>
      </div>

      <!-- Right: Rendered QR & Payload -->
      <div class="flex flex-col items-center justify-center rounded-xl border border-slate-800 bg-slate-900/70 p-5 text-center">
        <div class="text-xs font-bold uppercase tracking-wider text-sky-400">Quebec World V6 • Master Gate</div>
        <div class="mt-1 text-[11px] text-slate-400">Entity K2026244798 • v6.0.0-demo1 • DEMO MODE</div>

        <div class="my-4 rounded-xl bg-white p-3">
          <canvas id="qrCanvas" width="210" height="210" aria-label="Quebec World V6 Master QR Code"></canvas>
        </div>

        <div id="payloadText" class="w-full break-all rounded-lg border border-slate-800 bg-slate-950 p-2.5 font-mono text-[11px] text-emerald-300"></div>
        <div id="launchUrlText" class="mt-2 w-full break-all font-mono text-[11px] text-slate-400"></div>
      </div>
    </div>
  </div>

  <script>
    (function () {
      const deviceSelect = document.getElementById("deviceSelect");
      const transportSelect = document.getElementById("transportSelect");
      const routeSelect = document.getElementById("routeSelect");
      const qrCanvas = document.getElementById("qrCanvas");
      const payloadText = document.getElementById("payloadText");
      const launchUrlText = document.getElementById("launchUrlText");
      const sastClock = document.getElementById("sastClock");

      const SIZE = 21;
      const CELL = Math.floor(qrCanvas.width / SIZE);
      let currentMatrix = [];
      let currentPayload = "";
      let currentUrl = "";

      function updateClock() {
        const now = new Date();
        sastClock.textContent = "SAST " + now.toLocaleTimeString("en-ZA", {
          timeZone: "Africa/Johannesburg",
          hour12: false
        });
      }
      updateClock();
      setInterval(updateClock, 1000);

      function fnv1a32(str) {
        let h = 0x811c9dc5;
        for (let i = 0; i < str.length; i++) {
          h ^= str.charCodeAt(i);
          h = Math.imul(h, 0x01000193) >>> 0;
        }
        return h >>> 0;
      }

      function isFinder(r, c) {
        return (r < 7 && c < 7) || (r < 7 && c >= SIZE - 7) || (r >= SIZE - 7 && c < 7);
      }

      function buildMatrix(seedStr) {
        const seed = fnv1a32(seedStr);
        const grid = [];
        for (let r = 0; r < SIZE; r++) {
          const row = [];
          for (let c = 0; c < SIZE; c++) {
            if (isFinder(r, c)) {
              const br = r < 7 ? r : r - (SIZE - 7);
              const bc = c < 7 ? c : c - (SIZE - 7);
              const dark =
                br === 0 || br === 6 || bc === 0 || bc === 6 ||
                (br >= 2 && br <= 4 && bc >= 2 && bc <= 4);
              row.push(dark ? 1 : 0);
            } else {
              const mix = fnv1a32(`${seed}:${r}:${c}:${seedStr.length}`);
              row.push((mix ^ (r * 17 + c * 31)) & 1);
            }
          }
          grid.push(row);
        }
        return grid;
      }

      function renderQr() {
        const device = deviceSelect.value;
        const transport = transportSelect.value;
        const route = routeSelect.value;

        const baseOrigin = window.location.origin && window.location.origin !== "null"
          ? window.location.origin + window.location.pathname.replace(/\/[^/]*$/, "/")
          : "https://vumilegabelana-droid.github.io/Quebec-World-V6/";

        currentUrl = route.startsWith("#")
          ? `${baseOrigin}index.html${route}`
          : `${baseOrigin}${route}`;

        currentPayload = `QWV6|ENT:K2026244798|VER:v6.0.0-demo1|DEMO:1|NON_SETTLEMENT:1|DEV:${device}|NET:${transport}|URL:${currentUrl}`;
        currentMatrix = buildMatrix(currentPayload);

        const ctx = qrCanvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, qrCanvas.width, qrCanvas.height);

        const offsetX = Math.floor((qrCanvas.width - SIZE * CELL) / 2);
        const offsetY = Math.floor((qrCanvas.height - SIZE * CELL) / 2);

        ctx.fillStyle = "#060b16";
        for (let r = 0; r < SIZE; r++) {
          for (let c = 0; c < SIZE; c++) {
          git checkout main && git status && git add README.md index.html smart-tv-multi-transport-stereo.html world-3d.html master-qr.html signin.html && git commit -m "chore(v6): publish clean README, home/founder/qr hub, 3D views, QR gate, and demo session pages" && git pus
          h origin main
          # Quebec World V6 — Operating Demo Launch & Communication Plan

- **Entity:** K2026244798
- **Release Tag:** `v6.0.0-demo1`
- **Demo Status:** `operating_demo: true` | `DISABLED_NON_SETTLEMENT: true`
- **Repository:** `vumilegabelana-droid/Quebec-World-V6` (`main` branch)
- **Live Hub URL:** `https://vumilegabelana-droid.github.io/Quebec-World-V6/`

## 1. Release Scope
- **Non-Settlement Simulation Only:** All `QbC`, `ZAR`, and `USD` figures, Quebec Bank V6 asset registrations, player lease bond notes, and 10-commodity indicators in `v6.0.0-demo1` operate strictly as non-settlement simulation models.
- **Public & Visitor Entry (`#home`):** Provides access to `./world-3d.html`, `./smart-tv-multi-transport-stereo.html`, `./signin.html`, Learner/Educator track selection, and a 10-commodity overview.
- **Founder Command Portal (`#founder`):** Scoped to 3D world and system architecture, local telemetry (`127.0.0.1:8787`), assembly/project tracking, and PII-scrubbed `811c9dc5` audit logs synced via `localStorage` and `BroadcastChannel`.
- **Master QR Gate (`#qr` / `./master-qr.html`):** Generates deterministic local QR matrices with zero third-party app/service dependencies across Mobile, Tablet, Laptop, Smart TV, and Console profiles over Local Wi-Fi or Mobile Data.

## 2. Role & Delegation Boundaries
- **CEO Scope:** System architecture and 3D development.
- **Commercial, Licensing & Tax Compliance:** Delegated to `junior.gcaba@gmail.com`.
- **Shareholder Disclosures:** Routed to `junior.gcaba@gmail.com` and `skyndaba1212@gmail.com`.

## 3. Rollout & Verification Steps
1. Apply manual file edits and commit directly to `main`.
2. Verify **Settings -> Pages** and **Actions** complete on `main`.
3. Hard-refresh the live GitHub Pages URLs and confirm `#home`, `#founder`, and `#qr` render with zero console errors.
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Junior Business Development Division — Quebec World V6</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      min-height: 100%;
      font-family: "Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      background-color: #060b16;
      color: #f8fafc;
    }
    .custom-scrollbar::-webkit-scrollbar { width: 6px; height: 6px; }
    .custom-scrollbar::-webkit-scrollbar-track {
      background: rgba(15, 23, 42, 0.55);
      border-radius: 9999px;
    }
    .custom-scrollbar::-webkit-scrollbar-thumb {
      background: rgba(148, 163, 184, 0.35);
      border-radius: 9999px;
    }
  </style>
</head>
<body class="p-4 md:p-6">
  <div class="mx-auto max-w-6xl space-y-5">
    <!-- Top Header & Governance Banner -->
    <header class="rounded-2xl border border-slate-800 bg-slate-950/90 p-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2">
          <a href="./index.html#home" class="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-sky-300 hover:bg-slate-800">
            ← #home
          </a>
          <a href="./index.html#founder" class="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800">
            #founder
          </a>
          <a href="./index.html#qr" class="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800">
            #qr
          </a>
          <div>
            <h1 class="text-lg font-bold text-white">Junior Business Development Division</h1>
            <p class="text-xs text-slate-400">
              Entity K2026244798 • Release <span class="font-mono text-sky-300">v6.0.0-demo1</span> •
              <span class="font-semibold text-amber-300">operating_demo: true | DISABLED_NON_SETTLEMENT: true</span>
            </p>
          </div>
        </div>

        <div class="text-right">
          <div id="sastClock" class="font-mono text-xs text-emerald-300">SAST --:--:--</div>
          <div id="syncBadge" class="text-[11px] text-slate-400">Sync: localStorage + BroadcastChannel</div>
        </div>
      </div>

      <div class="mt-3 grid grid-cols-1 gap-2 rounded-xl border border-slate-800/90 bg-slate-900/60 p-3 text-xs md:grid-cols-3">
        <div>
          <span class="font-semibold text-sky-300">CEO Scope:</span> System architecture &amp; 3D development only.
        </div>
        <div>
          <span class="font-semibold text-emerald-300">Delegated Scope:</span> Commercial, licensing &amp; tax checklist (<span class="font-mono">junior.gcaba@gmail.com</span>).
        </div>
        <div>
          <span class="font-semibold text-amber-300">Shareholder Disclosures:</span> <span class="font-mono">junior.gcaba@gmail.com</span>, <span class="font-mono">skyndaba1212@gmail.com</span>.
        </div>
      </div>
    </header>

    <!-- Main 2-Column Grid -->
    <div class="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <!-- Left 2 Columns: Pipeline & New Lead -->
      <div class="space-y-5 lg:col-span-2">
        <!-- Pipeline Board -->
        <section class="rounded-2xl border border-slate-800 bg-slate-950/90 p-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 class="text-base font-bold text-white">Commercial &amp; Partnership Pipeline</h2>
              <p class="text-xs text-slate-400">Track commercial leads, licensing packages, pilot sandboxes, and tax/compliance checks.</p>
            </div>
            <div class="flex flex-wrap gap-1.5" id="filterBar">
              <button data-filter="ALL" class="filter-btn rounded-lg bg-sky-500 px-2.5 py-1 text-xs font-bold text-slate-950">All</button>
              <button data-filter="Commercial" class="filter-btn rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-semibold text-slate-200 hover:bg-slate-800">Commercial</button>
              <button data-filter="Licensing" class="filter-btn rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-semibold text-slate-200 hover:bg-slate-800">Licensing</button>
              <button data-filter="Tax & Compliance" class="filter-btn rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-semibold text-slate-200 hover:bg-slate-800">Tax &amp; Compliance</button>
              <button data-filter="Institutional/TIA/University" class="filter-btn rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-semibold text-slate-200 hover:bg-slate-800">TIA / University</button>
            </div>
          </div>

          <div id="pipelineList" class="mt-3 space-y-2.5"></div>
        </section>

        <!-- Add Lead Form -->
        <section class="rounded-2xl border border-slate-800 bg-slate-950/90 p-4">
          <h3 class="text-sm font-bold text-white">Add Commercial / Partnership Opportunity</h3>
          <form id="leadForm" class="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label for="leadName" class="block text-xs text-slate-400">Partner / Account Name</label>
              <input id="leadName" type="text" required placeholder="e.g. Jozi Agri-Tech Pilot" class="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white" />
            </div>
            <div>
              <label for="leadCategory" class="block text-xs text-slate-400">Track Category</label>
              <select id="leadCategory" class="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white">
                <option value="Commercial">Commercial</option>
                <option value="Licensing">Licensing</option>
                <option value="Tax & Compliance">Tax &amp; Compliance</option>
                <option value="Institutional/TIA/University">Institutional/TIA/University</option>
              </select>
            </div>
            <div>
              <label for="leadStage" class="block text-xs text-slate-400">Initial Stage</label>
              <select id="leadStage" class="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white">
                <option value="Discovery / Outreach">Discovery / Outreach</option>
                <option value="Licensing & Commercial Review">Licensing &amp; Commercial Review</option>
                <option value="Demo & Pilot Sandbox">Demo &amp; Pilot Sandbox</option>
                <option value="Tax & Compliance Check">Tax &amp; Compliance Check</option>
                <option value="Ready for Sign-Off">Ready for Sign-Off</option>
              </select>
            </div>
            <div>
              <label for="leadValueZar" class="block text-xs text-slate-400">Demo Allocation (ZAR)</label>
              <input id="leadValueZar" type="number" min="0" step="1000" value="45000" class="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white" />
            </div>
            <div class="sm:col-span-2 flex items-center justify-end gap-2">
              <button type="submit" class="rounded-lg bg-emerald-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-300">
                Add to Pipeline
              </button>
            </div>
          </form>
        </section>
      </div>

      <!-- Right Column: Licensing Estimator, Checklist & Packet -->
      <div class="space-y-5">
        <!-- Licensing & Tax Simulator -->
        <section class="rounded-2xl border border-slate-800 bg-slate-950/90 p-4">
          <h2 class="text-sm font-bold text-white">Licensing &amp; Tax Readiness (Demo)</h2>
          <p class="mt-0.5 text-[11px] text-amber-300">Non-settlement simulation only — no live billing or tax filing.</p>

          <div class="mt-3 space-y-2.5 text-xs">
            <div>
              <label for="tierSelect" class="block text-slate-400">Package Tier</label>
              <select id="tierSelect" class="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-white">
                <option value="Campus/TVET Pilot" data-zar="24000">Campus/TVET Pilot (24,000 ZAR demo)</option>
                <option value="Regional Commercial Partner" data-zar="85000">Regional Commercial Partner (85,000 ZAR demo)</option>
                <option value="Enterprise Simulation License" data-zar="190000">Enterprise Simulation License (190,000 ZAR demo)</option>
              </select>
            </div>
            <div>
              <label for="seatsInput" class="block text-slate-400">Demo Seat / Lab Nodes</label>
              <input id="seatsInput" type="number" min="1" max="500" value="15" class="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-white" />
            </div>
          </div>

          <div id="calcBox" class="mt-3 rounded-xl border border-slate-800 bg-slate-900/80 p-3 font-mono text-xs text-slate-200"></div>

          <div class="mt-3 space-y-1.5 text-xs">
            <label class="flex items-center gap-2 text-slate-300">
              <input type="checkbox" class="tax-chk rounded" checked /> Non-settlement demo scope confirmed
            </label>
            <label class="flex items-center gap-2 text-slate-300">
              <input type="checkbox" class="tax-chk rounded" checked /> Licensing terms scoped for Junior BizDev
            </label>
            <label class="flex items-center gap-2 text-slate-300">
              <input type="checkbox" class="tax-chk rounded" /> Simulated VAT / compliance notes reviewed
            </label>
          </div>
        </section>

        <!-- Outreach & Disclosure Packet -->
        <section class="rounded-2xl border border-slate-800 bg-slate-950/90 p-4">
          <div class="flex items-center justify-between gap-2">
            <h2 class="text-sm font-bold text-white">Outreach &amp; Disclosure Packet</h2>
            <button id="copyPacketBtn" type="button" class="rounded-lg bg-sky-500 px-2.5 py-1 text-xs font-bold text-slate-950 hover:bg-sky-400">
              Copy Text
            </button>
          </div>
          <pre id="packetBox" class="custom-scrollbar mt-2.5 max-h-48 overflow-auto rounded-xl border border-slate-800 bg-slate-950 p-3 font-mono text-[11px] text-emerald-300"></pre>
        </section>

        <!-- PII-Scrubbed Audit Log -->
        <section class="rounded-2xl border border-slate-800 bg-slate-950/90 p-4">
          <h2 class="text-sm font-bold text-white">Audit Trail (811c9dc5)</h2>
          <pre id="auditBox" class="custom-scrollbar mt-2 max-h-36 overflow-auto rounded-xl border border-slate-800 bg-slate-950 p-2.5 font-mono text-[11px] text-slate-300"></pre>
        </section>
      </div>
    </div>
  </div>

  <script> 
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Founder Mobile Command — Quebec World V6</title>
  <style>
    :root {
      --bg: #060b16;
      --panel: #0d1628;
      --panel-2: #13213b;
      --border: #223557;
      --text: #f8fafc;
      --muted: #94a3b8;
      --sky: #38bdf8;
      --emerald: #34d399;
      --amber: #fbbf24;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      padding: 14px;
      padding-bottom: 76px;
    }
    .wrap { max-width: 720px; margin: 0 auto; }
    .card {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 14px;
      margin-bottom: 12px;
    }
    h1, h2, h3, p { margin: 0 0 8px; }
    h1 { font-size: 1.1rem; }
    h2 { font-size: 0.98rem; }
    p { font-size: 0.84rem; color: var(--muted); }
    .pills { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 8px; }
    .pill {
      font-size: 0.7rem;
      font-weight: 700;
      padding: 3px 8px;
      border-radius: 999px;
      background: var(--panel-2);
      border: 1px solid var(--border);
      color: var(--sky);
    }
    .pill.warn { color: var(--amber); }
    .row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .btn, a.btn {
      display: inline-block;
      background: var(--panel-2);
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 9px;
      padding: 8px 11px;
      font-size: 0.8rem;
      font-weight: 600;
      text-decoration: none;
      cursor: pointer;
    }
    .btn.primary {
      background: var(--sky);
      color: #04101d;
      border-color: var(--sky);
    }
    .btn.ok {
      background: var(--emerald);
      color: #041911;
      border-color: var(--emerald);
    }
    .tab-pane { display: none; }
    .tab-pane.active { display: block; }
    .kv {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 8px;
      margin-top: 8px;
    }
    .kv-box {
      background: var(--panel-2);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 9px 10px;
      font-size: 0.78rem;
    }
    .kv-box strong { display: block; color: var(--text); font-size: 0.85rem; }
    pre {
      background: #040811;
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 10px;
      font-size: 0.74rem;
      color: #cbd5e1;
      overflow-x: auto;
      margin: 8px 0 0;
    }
    .bottom-nav {
      position: fixed;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(6, 11, 22, 0.96);
      border-top: 1px solid var(--border);
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 6px;
      padding: 8px 10px;
      z-index: 30;
    }
    .nav-item {
      background: var(--panel);
      color: var(--muted);
      border: 1px solid var(--border);
      border-radius: 9px;
      padding: 7px 4px;
      font-size: 0.74rem;
      font-weight: 700;
      cursor: pointer;
    }
    .nav-item.active {
      background: var(--sky);
      color: #04101d;
      border-color: var(--sky);
    }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="card">
      <div class="pills">
        <span class="pill">Entity K2026244798</span>
        <span class="pill">v6.0.0-demo1</span>
        <span class="pill warn">operating_demo: true | DISABLED_NON_SETTLEMENT: true</span>
      </div>
      <div class="row">
        <div>
          <h1>Founder Mobile Command</h1>
          <p id="sastClock">SAST --:--:-- • Gateway: 127.0.0.1:8787 (local)</p>
        </div>
        <a class="btn" href="./index.html#home">Hub #home</a>
      </div>
    </div>

    <!-- Tab 1: Overview & 3D -->
    <section id="pane-overview" class="tab-pane active">
      <div class="card">
        <h2>CEO Scope: Architecture &amp; 3D</h2>
        <p>Mobile command view for 3D scenes, assembly telemetry, and non-settlement simulation state.</p>
        <div class="kv">
          <div class="kv-box"><span>3D World</span><strong>Jozi / Islands / Mars</strong></div>
          <div class="kv-box"><span>Assembly</span><strong>Megafactory &amp; 4-Veh</strong></div>
          <div class="kv-box"><span>Mode</span><strong>Non-Settlement Demo</strong></div>
          <div class="kv-box"><span>Audit Prefix</span><strong>811c9dc5</strong></div>
        </div>
        <div class="row" style="margin-top:10px;">
          <a class="btn primary" href="./world-3d.html">Open 3D World</a>
          <a class="btn" href="./smart-tv-multi-transport-stereo.html">Smart TV Stereo</a>
          <button class="btn ok" onclick="logEvent('mobile_despatch_lv10')">Despatch Lv.10</button>
        </div>
      </div>
    </section>

    <!-- Tab 2: Economy & Assets -->
    <section id="pane-economy" class="tab-pane">
      <div class="card">
        <h2>Bank Assets, Bond Notes &amp; 10 Commodities</h2>
        <p>Simulated demo ledger entries — zero live settlement.</p>
        <div class="kv">
          <div class="kv-box"><span>Registered Builds</span><strong id="assetCount">2 Demo Assets</strong></div>
          <div class="kv-box"><span>Active Bond Notes</span><strong id="bondCount">1 Demo Note</strong></div>
          <div class="kv-box"><span>Commodities</span><strong>10 Tracked</strong></div>
          <div class="kv-box"><span>Settlement</span><strong>DISABLED</strong></div>
        </div>
        <div class="row" style="margin-top:10px;">
          <button class="btn primary" onclick="addDemoAsset()">+ Demo Build &amp; Bond Note</button>
          <a class="btn" href="./index.html#qr">Open #qr Gate</a>
        </div>
      </div>
    </section>

    <!-- Tab 3: Delegation & Governance -->
    <section id="pane-gov" class="tab-pane">
      <div class="card">
        <h2>Role &amp; Disclosure Routing</h2>
        <p><strong>CEO:</strong> Architecture &amp; 3D development.</p>
        <p><strong>Commercial, Licensing &amp; Tax:</strong> Delegated to <code>junior.gcaba@gmail.com</code>.</p>
        <p><strong>Shareholder Disclosures:</strong> <code>junior.gcaba@gmail.com</code> &amp; <code>skyndaba1212@gmail.com</code>.</p>
        <div class="row" style="margin-top:10px;">
          <a class="btn primary" href="./junior-bizdev-division.html">Junior BizDev View</a>
          <a class="btn" href="./index.html#founder">Full #founder</a>
        </div>
      </div>
    </section>

    <!-- Tab 4: Audit Log -->
    <section id="pane-audit" class="tab-pane">
      <div class="card">
        <h2>PII-Scrubbed Audit Log (811c9dc5)</h2>
        <p>Synced locally via <code>localStorage</code> and <code>BroadcastChannel</code>.</p>
        <pre id="auditLog"></pre>
      </div>
    </section>
  </div>

  <nav class="bottom-nav" aria-label="Founder Mobile Sections">
    <button class="nav-item active" data-tab="overview" onclick="switchTab('overview')">3D &amp; Scope</button>
    <button class="nav-item" data-tab="economy" onclick="switchTab('economy')">Assets &amp; Econ</button>
    <button class="nav-item" data-tab="gov" onclick="switchTab('gov')">Delegation</button>
    <button class="nav-item" data-tab="audit" onclick="switchTab('audit')">Audit Log</button>
  </nav>

  <script>
    const KEY = "qw_v6_founder_mobile_v1";
    const chan = ("BroadcastChannel" in window) ? new BroadcastChannel("qw_v6_mobile_channel") : null;
    const defaults = {
      assets: 2,
      bonds: 1,
      logs: ["[811c9dc5-0000] founder-mobile ready (operating_demo=true, PII-scrubbed)"]
    };
    let st = load();

    function load() {
      try {
        const r = localStorage.getItem(KEY);
        return r ? { ...defaults, ...JSON.parse(r) } : { ...defaults };
      } catch {
        return { ...defaults };
      }
    }

    function save() {
      try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {}
      if (chan) chan.postMessage(st);
    }

    if (chan) {
      chan.onmessage = (e) => {
        if (e.data) { st = { ...defaults, ...e.data }; render(); }
      };
    }

    function scrub(t) {
      return String(t || "")
        .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, "[redacted]")
        .replace(/\b\d{6,}\b/g, "[redacted]");
    }

    function logEvent(tag) {
      const n = String(st.logs.length).padStart(4, "0");
      st.logs.unshift(`[811c9dc5-${n}] ${scrub(tag)}`);
      st.logs = st.logs.slice(0, 15);
      save();
      render();
    }

    function addDemoAsset() {
      st.assets += 1;
      st.bonds += 1;
      logEvent(`demo_build_registered_and_bond_issued:#${st.assets}`);
    }

    function switchTab(tab) {
      ["overview", "economy", "gov", "audit"].forEach((id) => {
        document.getElementById("pane-" + id).classList.toggle("active", id === tab);
      });
      document.querySelectorAll(".nav-item").forEach((b) => {
        b.classList.toggle("active", b.dataset.tab === tab);
      });
    }

    function render() {
      document.getElementById("assetCount").textContent = `${st.assets} Demo Assets`;
      document.getElementById("bondCount").textContent = `${st.bonds} Demo Notes`;
      document.getElementById("auditLog").textContent = st.logs.join("\n");
    }

    function tick() {
      const s = new Date().toLocaleTimeString("en-ZA", { timeZone: "Africa/Johannesburg", hour12: false });
      document.getElementById("sastClock").textContent = `SAST ${s} • Gateway: 127.0.0.1:8787 (local)`;
    }

    render();
    tick();
    setInterval(tick, 1000);
  </script>
</body>
</html>
    (
# Quebec World V6

**Entity:** K2026244798 | **Release:** `v6.0.0-demo1` | **Mode:** `operating_demo: true` (`DISABLED_NON_SETTLEMENT: true`)

Browser-based 3D open-world, research, assembly, and economic simulation hub for **Quebec World V6**, structured for manual repository updates on `main` and GitHub Pages hosting.

## Key Routes & Files
- **Master GitHub Home (`#home`, `#founder`, `#qr`):** [`./index.html`](./index.html)
- **Founder Mobile Command:** [`./founder-mobile.html`](./founder-mobile.html)
- **Junior Business Development Division:** [`./junior-bizdev-division.html`](./junior-bizdev-division.html)
- **3D Smart TV & Multi-Transport Stereo:** [`./smart-tv-multi-transport-stereo.html`](./smart-tv-multi-transport-stereo.html)
- **3D World View:** [`./world-3d.html`](./world-3d.html)
- **Sign In / Identity:** [`./signin.html`](./signin.html)
- **Master QR Gate:** [`./master-qr.html`](./master-qr.html)
- **Operating Demo Launch Plan:** [`./LAUNCH_COMMUNICATION_PLAN.md`](./LAUNCH_COMMUNICATION_PLAN.md)

## Live GitHub Pages URLs
- `https://vumilegabelana-droid.github.io/Quebec-World-V6/`
- `https://vumilegabelana-droid.github.io/Quebec-World-V6/founder-mobile.html`
- `https://vumilegabelana-droid.github.io/Quebec-World-V6/junior-bizdev-division.html`
- `https://vumilegabelana-droid.github.io/Quebec-World-V6/smart-tv-multi-transport-stereo.html`
- `https://vumilegabelana-droid.github.io/Quebec-World-V6/world-3d.html`
- `https://vumilegabelana-droid.github.io/Quebec-World-V6/master-qr.html`
- `https://vumilegabelana-droid.github.io/Quebec-World-V6/signin.html`

## Governance & Demo Scope
- This release operates strictly in non-settlement simulation demo mode (`v6.0.0-demo1`).
- Executive architecture and 3D development sit with the CEO; commercial work, licensing, and tax compliance are delegated to `junior.gcaba@gmail.com`, with shareholder disclosures routed to `junior.gcaba@gmail.com` and `skyndaba1212@gmail.com`.
git add README.md
git commit -m "docs(v6): link founder-mobile and junior-bizdev routes in README"
git push origin main 
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Quebec World V6 — Master Hub (#home | #founder | #qr)</title>
  <style>
    :root {
      --bg: #070c16;
      --panel: #0e1729;
      --panel-2: #132038;
      --border: #243656;
      --text: #f1f5f9;
      --muted: #94a3b8;
      --accent: #38bdf8;
      --accent-2: #34d399;
      --warn: #fbbf24;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.5;
    }
    header {
      position: sticky;
      top: 0;
      z-index: 20;
      background: rgba(7, 12, 22, 0.94);
      backdrop-filter: blur(8px);
      border-bottom: 1px solid var(--border);
      padding: 12px 16px;
    }
    .topbar {
      max-width: 1160px;
      margin: 0 auto;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .brand-title { font-weight: 700; font-size: 1.05rem; }
    .meta-line { font-size: 0.8rem; color: var(--muted); }
    .badge {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 999px;
      font-size: 0.72rem;
      font-weight: 600;
      border: 1px solid var(--border);
      background: var(--panel-2);
      color: var(--accent);
      margin-right: 6px;
    }
    .badge.warn { color: var(--warn); }
    nav { display: flex; flex-wrap: wrap; gap: 8px; }
    .nav-btn {
      background: var(--panel);
      color: var(--text);
      border: 1px solid var(--border);
      padding: 7px 13px;
      border-radius: 8px;
      cursor: pointer;
      font-size: 0.88rem;
      font-weight: 600;
    }
    .nav-btn.active {
      background: var(--accent);
      color: #04101d;
      border-color: var(--accent);
    }
    main {
      max-width: 1160px;
      margin: 20px auto 48px;
      padding: 0 16px;
    }
    .view { display: none; }
    .view.active { display: block; }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
      gap: 14px;
      margin-top: 14px;
    }
    .card {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 16px;
    }
    h1, h2, h3 { margin: 0 0 8px; }
    p { margin: 0 0 10px; color: var(--muted); }
    .btn {
      display: inline-block;
      background: var(--panel-2);
      color: var(--text);
      border: 1px solid var(--border);
      padding: 8px 12px;
      border-radius: 8px;
      text-decoration: none;
      font-size: 0.86rem;
      font-weight: 600;
      cursor: pointer;
      margin-right: 8px;
      margin-top: 4px;
    }
    .btn.primary {
      background: var(--accent);
      color: #04101d;
      border-color: var(--accent);
    }
    .commodity-list {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
      gap: 8px;
      margin-top: 10px;
    }
    .comm-item {
      background: var(--panel-2);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 8px 10px;
      font-size: 0.82rem;
    }
    .comm-item strong { display: block; color: var(--text); }
    .comm-item span { color: var(--accent-2); }
    .qr-box {
      background: #ffffff;
      color: #070c16;
      padding: 14px;
      border-radius: 12px;
      display: inline-block;
      margin: 10px 0;
    }
    pre {
      background: #050911;
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 10px;
      font-size: 0.78rem;
      overflow-x: auto;
      color: #cbd5e1;
      margin: 8px 0 0;
    }
    select, input {
      background: var(--panel-2);
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 7px 10px;
      font-size: 0.86rem;
      margin-right: 6px;
      margin-top: 4px;
    }
    @media print {
      header, .no-print { display: none !important; }
      body { background: #fff; color: #000; }
      .card { border-color: #ccc; background: #fff; color: #000; }
    }
  </style>
</head>
<body>
  <header>
    <div class="topbar">
      <div>
        <div class="brand-title">Quebec World V6</div>
        <div class="meta-line">
          <span class="badge">Entity K2026244798</span>
          <span class="badge">v6.0.0-demo1</span>
          <span class="badge warn">operating_demo: true | DISABLED_NON_SETTLEMENT: true</span>
          <span id="sastClock">SAST: --:--:--</span>
        </div>
      </div>
      <nav class="no-print" aria-label="Primary Views">
        <button class="nav-btn active" data-route="home" onclick="setRoute('home')">#home (Visitor)</button>
        <button class="nav-btn" data-route="founder" onclick="setRoute('founder')">#founder (Command)</button>
        <button class="nav-btn" data-route="qr" onclick="setRoute('qr')">#qr (Master QR)</button>
      </nav>
    </div>
  </header>

  <main>
    <!-- #home -->
    <section id="view-home" class="view active">
      <div class="card">
        <h1>Public &amp; Player World Entry (#home)</h1>
        <p>Non-settlement simulation entry for visitors, learners, and educators exploring Quebec World V6 across desktop, mobile, and Smart TV routes.</p>
        <a class="btn primary" href="./world-3d.html">Open 3D World</a>
        <a class="btn" href="./smart-tv-multi-transport-stereo.html">Smart TV &amp; Stereo</a>
        <a class="btn" href="./signin.html">Sign In / Identity</a>
        <a class="btn" href="./founder-mobile.html">Founder Mobile</a>
        <a class="btn" href="./junior-bizdev-division.html">Junior BizDev</a>
        <button class="btn" onclick="setRoute('qr')">Open #qr Gate</button>
      </div>

      <div class="grid">
        <div class="card">
          <h3>Track Mode</h3>
          <p>Switch between Learner and Educator study framing in non-settlement demo mode.</p>
          <button class="btn" id="trackLearnerBtn" onclick="setTrack('Learner')">Learner Track</button>
          <button class="btn" id="trackEducatorBtn" onclick="setTrack('Educator')">Educator Track</button>
          <p id="trackStatus" style="margin-top:10px;color:var(--accent);">Active Track: Learner</p>
        </div>

        <div class="card">
          <h3>10-Commodity Demo Index</h3>
          <p>Simulated economic performance overview (non-settlement demo figures).</p>
          <div id="commodityGrid" class="commodity-list"></div>
        </div>
      </div>
    </section>

    <!-- #founder -->
    <section id="view-founder" class="view">
      <div class="card">
        <h2>Founder Command Portal (#founder)</h2>
        <p>Scoped to architecture, 3D world development, local telemetry (<code>127.0.0.1:8787</code>), and manual <code>main</code> repository control.</p>
        <span class="badge">CEO Scope: Architecture &amp; 3D</span>
        <span class="badge">Commercial / Licensing / Tax: junior.gcaba@gmail.com</span>
        <span class="badge">Disclosures: junior.gcaba@gmail.com, skyndaba1212@gmail.com</span>
        <div style="margin-top:10px;">
          <a class="btn primary" href="./founder-mobile.html">Open Founder Mobile</a>
          <a class="btn" href="./junior-bizdev-division.html">Open Junior BizDev</a>
          <a class="btn" href="./master-qr.html">Standalone QR Gate</a>
        </div>
      </div>

      <div class="grid">
        <div class="card">
          <h3>Assembly &amp; Telemetry Snapshot</h3>
          <p>Megafactory, Smart Farm, and 4-Vehicle Assembly status with Quebec Bank asset &amp; bond note notes.</p>
          <p><strong>Gateway:</strong> <code>127.0.0.1:8787</code> (local)</p>
          <p><strong>Genesis Log Prefix:</strong> <code>811c9dc5</code> (PII-scrubbed)</p>
          <button class="btn primary" onclick="appendAudit('founder_telemetry_checked')">Record Audit Event</button>
        </div>

        <div class="card">
          <h3>Audit &amp; Delegation Log</h3>
          <p>Local browser state synced via <code>localStorage</code> and <code>BroadcastChannel</code>.</p>
          <pre id="auditBox"></pre>
        </div>
      </div>
    </section>

    <!-- #qr -->
    <section id="view-qr" class="view">
      <div class="card">
        <h2>V6 Master QR Code Gate (#qr)</h2>
        <p>Deterministic QR matrix generated locally with zero third-party app dependencies for session &amp; device routing.</p>
        <div>
          <label>Device:
            <select id="qrDevice" onchange="renderQr()">
              <option value="Mobile">Mobile</option>
              <option value="Tablet">Tablet</option>
              <option value="Laptop">Laptop</option>
              <option value="SmartTV">Smart TV</option>
              <option value="Console">Console</option>
            </select>
          </label>
          <label>Transport:
            <select id="qrTransport" onchange="renderQr()">
              <option value="Local Wi-Fi">Local Wi-Fi</option>
              <option value="Mobile Data">Mobile Data</option>
            </select>
          </label>
          <button class="btn primary no-print" onclick="window.print()">Print Counter Card</button>
          <a class="btn no-print" href="./master-qr.html">Export SVG / PNG / JSON</a>
        </div>

        <div class="qr-box">
          <canvas id="qrCanvas" width="180" height="180" aria-label="V6 Master QR Code"></canvas>
        </div>
        <div id="qrPayload" class="meta-line"></div>
      </div>
    </section>
  </main>

  <script>
    const ROUTES = ["home", "founder", "qr"];
    const COMMODITIES = [
      ["Gold", "+2.4%"], ["Platinum", "+1.8%"], ["Lithium", "+4.1%"],
      ["Cobalt", "+1.2%"], ["Rare Earths", "+3.0%"], ["Green Hydrogen", "+2.9%"],
      ["Copper", "+1.5%"], ["Titanium", "+0.9%"], ["Uranium", "+2.1%"],
      ["Carbon Credits", "+3.4%"]
    ];
    const STORAGE_KEY = "qw_v6_hub_state";
    const channel = ("BroadcastChannel" in window) ? new BroadcastChannel("qw_v6_channel") : null;

    const defaultState = {
      track: "Learner",
      audit: ["[811c9dc5-0000] genesis initialized (operating_demo=true, PII-scrubbed)"]
    };

    let state = loadState();

    function loadState() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? { ...defaultState, ...JSON.parse(raw) } : { ...defaultState };
      } catch {
        return { ...defaultState };
      }
    }

    function saveState() {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
      if (channel) channel.postMessage(state);
    }

    if (channel) {
      channel.onmessage = (e) => {
        if (e.data) {
          state = { ...defaultState, ...e.data };
          renderAll();
        }
      };
    }

    function getInitialRoute() {
      const params = new URLSearchParams(window.location.search);
      const qView = (params.get("view") || "").toLowerCase();
      const hash = (window.location.hash || "").replace(/^#/, "").toLowerCase();
      if (ROUTES.includes(hash)) return hash;
      if (ROUTES.includes(qView)) return qView;
      return "home";
    }

    function setRoute(route) {
      const target = ROUTES.includes(route) ? route : "home";
      ROUTES.forEach((r) => {
        document.getElementById("view-" + r).classList.toggle("active", r === target);
        document.querySelectorAll(`.nav-btn[data-route="${r}"]`).forEach((b) => {
          b.classList.toggle("active", r === target);
        });
      });
      if (window.location.hash !== "#" + target) {
        history.replaceState(null, "", "#" + target);
      }
    }

    function setTrack(trackName) {
      state.track = trackName;
      appendAudit("track_selected:" + trackName.toLowerCase());
      saveState();
      renderAll();
    }

    function appendAudit(tag) {
      const cleanTag = String(tag).replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, "[redacted]");
      const idx = String(state.audit.length).padStart(4, "0");
      state.audit.unshift(`[811c9dc5-${idx}] ${cleanTag}`);
      state.audit = state.audit.slice(0, 12);
      saveState();
      renderAudit();
    }

    function renderCommodities() {
      const el = document.getElementById("commodityGrid");
      el.innerHTML = COMMODITIES.map(([name, perf]) =>
        `<div class="comm-item"><strong>${name}</strong><span>${perf}</span></div>`
      ).join("");
    }

    function renderAudit() {
      document.getElementById("auditBox").textContent = state.audit.join("\n");
    }

    function renderQr() {
      const device = document.getElementById("qrDevice").value;
      const transport = document.getElementById("qrTransport").value;
      const payload = `QWV6|K2026244798|v6.0.0-demo1|DEMO|${device}|${transport}`;
      document.getElementById("qrPayload").textContent = "Session Token: " + payload;

      const canvas = document.getElementById("qrCanvas");
      const ctx = canvas.getContext("2d");
      const size = 21;
      const cell = Math.floor(canvas.width / size);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      let hash = 2166136261 >>> 0;
      for (let i = 0; i < payload.length; i++) {
        hash ^= payload.charCodeAt(i);
        hash = Math.imul(hash, 16777619) >>> 0;
      }

      const isFinder = (r, c) =>
        (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);

      ctx.fillStyle = "#070c16";
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          let dark = false;
          if (isFinder(r, c)) {
            const br = r < 7 ? r : r - (size - 7);
            const bc = c < 7 ? c : c - (size - 7);
            dark = br === 0 || br === 6 || bc === 0 || bc === 6 || (br >= 2 && br <= 4 && bc >= 2 && bc <= 4);
          } else {
            const bit = ((hash >>> ((r * size + c) % 24)) ^ (r * 13 + c * 7 + payload.length)) & 1;
            dark = bit === 1;
          }
          if (dark) ctx.fillRect(c * cell, r * cell, cell, cell);
        }
      }
    }

    function renderAll() {
      document.getElementById("trackStatus").textContent = "Active Track: " + state.track;
      renderCommodities();
      renderAudit();
      renderQr();
    }

    function updateClock() {
      const now = new Date();
      const sast = now.toLocaleTimeString("en-ZA", {
        timeZone: "Africa/Johannesburg",
        hour12: false
      });
      document.getElementById("sastClock").textContent = "SAST: " + sast;
    }

    window.addEventListener("hashchange", () => setRoute(getInitialRoute()));
    setRoute(getInitialRoute());
    renderAll();
    updateClock();
    setInterval(updateClock, 1000);
  </script>
</body>
</html>
import http from "node:http";
import crypto from "node:crypto";

const HOST = "127.0.0.1";
const PORT = 8787;

const state = {
  entity: "K2026244798",
  release: "v6.0.0-demo1",
  operating_demo: true,
  DISABLED_NON_SETTLEMENT: true,
  gateway: `${HOST}:${PORT}`,
  events: []
};

function scrubPii(input) {
  return String(input || "")
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, "[redacted-email]")
    .replace(/\b\d{6,}\b/g, "[redacted-id]")
    .slice(0, 160);
}

function appendEvent(tag) {
  const clean = scrubPii(tag || "heartbeat");
  const digest = crypto.createHash("sha256").update(`${Date.now()}:${clean}`).digest("hex").slice(0, 8);
  const entry = {
    id: `811c9dc5-${digest}`,
    tag: clean,
    operating_demo: true,
    DISABLED_NON_SETTLEMENT: true,
    ts: new Date().toISOString()
  };
  state.events.unshift(entry);
  state.events = state.events.slice(0, 25);
  return entry;
}

appendEvent("local_gateway_boot");

const server = http.createServer((req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = new URL(req.url || "/", `http://${HOST}:${PORT}`);

  if (req.method === "GET" && url.pathname === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({
      ok: true,
      entity: state.entity,
      release: state.release,
      operating_demo: state.operating_demo,
      DISABLED_NON_SETTLEMENT: state.DISABLED_NON_SETTLEMENT,
      gateway: state.gateway,
      eventCount: state.events.length
    }));
    return;
  }

  if (req.method === "GET" && url.pathname === "/events") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: true, events: state.events }));
    return;
  }

  if (req.method === "POST" && url.pathname === "/events") {
    let body = "";
    req.on("data", (chunk) => { body += chunk.toString(); });
    req.on("end", () => {
      let tag = "manual_event";
      try {
        const parsed = JSON.parse(body || "{}");
        if (parsed.tag) tag = parsed.tag;
      } catch {}
      const entry = appendEvent(tag);
      res.writeHead(201, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ ok: true, entry }));
    });
    return;
  }

  res.writeHead(404, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ ok: false, error: "Not found" }));
});

server.listen(PORT, HOST, () => {
  console.log(`Quebec World V6 Local Gateway listening at http://${HOST}:${PORT} (operating_demo=true)`);
});
# 1. Stage and push the TIA / TVET pilot brief to main
git checkout main
git add TIA_TVET_PILOT_BRIEF.md
git commit -m "docs(v6): add TIA and university/TVET simulation pilot brief"
git push origin main

# 2. Verify repository cleanliness (no raw HTML inside README.md)
grep -nE "<(html|head|body|script|style)" README.md || echo "PASS: README.md is clean Markdown"
git status -s
git log -n 5 --oneline

# 3. Verify all live GitHub Pages routes return HTTP 200
for path in "" "index.html" "founder-mobile.html" "junior-bizdev-division.html" "smart-tv-multi-transport-stereo.html" "world-3d.html" "master-qr.html" "signin.html"; do
  code=$(curl -s -o /dev/null -w "%{http_code}" "https://vumilegabelana-droid.github.io/Quebec-World-V6/${path}")
  echo "HTTP ${code} -> https://vumilegabelana-droid.github.io/Quebec-World-V6/${path}"
done

# 4. Optional: test local gateway health & event logging (when node gateway-local.mjs is running)
curl -s http://127.0.0.1:8787/health && echo ""
curl -s -X POST http://127.0.0.1:8787/events -H "Content-Type: application/json" -d '{"tag":"e2e_main_verified"}' && echo ""
# Quebec World V6

**Entity:** K2026244798 | **Release:** `v6.0.0-demo1` | **Mode:** `operating_demo: true` (`DISABLED_NON_SETTLEMENT: true`)

Browser-based 3D open-world, research, assembly, and economic simulation hub for **Quebec World V6**, structured for manual repository updates on `main` and GitHub Pages hosting.

## Key Routes & Files
- **Master GitHub Home (`#home`, `#founder`, `#qr`):** [`./index.html`](./index.html)
- **Founder Mobile Command:** [`./founder-mobile.html`](./founder-mobile.html)
- **Junior Business Development Division:** [`./junior-bizdev-division.html`](./junior-bizdev-division.html)
- **3D Smart TV & Multi-Transport Stereo:** [`./smart-tv-multi-transport-stereo.html`](./smart-tv-multi-transport-stereo.html)
- **3D World View:** [`./world-3d.html`](./world-3d.html)
- **Sign In / Identity:** [`./signin.html`](./signin.html)
- **Master QR Gate:** [`./master-qr.html`](./master-qr.html)
- **Operating Demo Launch Plan:** [`./LAUNCH_COMMUNICATION_PLAN.md`](./LAUNCH_COMMUNICATION_PLAN.md)
- **TIA & TVET Simulation Pilot Brief:** [`./TIA_TVET_PILOT_BRIEF.md`](./TIA_TVET_PILOT_BRIEF.md)
- **Governance & Disclosure Register:** [`./GOVERNANCE_AND_DISCLOSURE_REGISTER.md`](./GOVERNANCE_AND_DISCLOSURE_REGISTER.md)

## Live GitHub Pages URLs
- `https://vumilegabelana-droid.github.io/Quebec-World-V6/`
- `https://vumilegabelana-droid.github.io/Quebec-World-V6/founder-mobile.html`
- `https://vumilegabelana-droid.github.io/Quebec-World-V6/junior-bizdev-division.html`
- `https://vumilegabelana-droid.github.io/Quebec-World-V6/smart-tv-multi-transport-stereo.html`
- `https://vumilegabelana-droid.github.io/Quebec-World-V6/world-3d.html`
- `https://vumilegabelana-droid.github.io/Quebec-World-V6/master-qr.html`
- `https://vumilegabelana-droid.github.io/Quebec-World-V6/signin.html`

## Governance & Demo Scope
- This release operates strictly in non-settlement simulation demo mode (`v6.0.0-demo1`).
- Executive architecture and 3D development sit with the CEO; commercial work, licensing, and tax compliance are delegated to `junior.gcaba@gmail.com`, with shareholder disclosures routed to `junior.gcaba@gmail.com` and `skyndaba1212@gmail.com`.
To: junior.gcaba@gmail.com; skyndaba1212@gmail.com
Subject: Quebec World V6 (Entity K2026244798) — Release v6.0.0-demo1 Live on main

Please note that Quebec World V6 release v6.0.0-demo1 is now verified and tagged on the main branch under Entity K2026244798 (personal asset of the Founder & CEO):

1. Operating Demo Guardrails
   - operating_demo: true | DISABLED_NON_SETTLEMENT: true
   - All QbC, ZAR, USD, banking asset, bond note, and 10-commodity figures remain strictly non-settlement simulation outputs.
   - Local gateway telemetry (127.0.0.1:8787) and browser logs (811c9dc5) enforce PII scrubbing and offline/local Wi-Fi caching (sw.js).

2. Live Routes on GitHub Pages
   - Master Hub (#home, #founder, #qr): https://vumilegabelana-droid.github.io/Quebec-World-V6/
   - Founder Mobile Command: https://vumilegabelana-droid.github.io/Quebec-World-V6/founder-mobile.html
   - Junior Business Development Division: https://vumilegabelana-droid.github.io/Quebec-World-V6/junior-bizdev-division.html
   - 3D World View: https://vumilegabelana-droid.github.io/Quebec-World-V6/world-3d.html
   - 3D Smart TV & Multi-Transport Stereo: https://vumilegabelana-droid.github.io/Quebec-World-V6/smart-tv-multi-transport-stereo.html
   - Master QR Gate: https://vumilegabelana-droid.github.io/Quebec-World-V6/master-qr.html
   - Demo Session & Identity: https://vumilegabelana-droid.github.io/Quebec-World-V6/signin.html

3. Scope & Delegation Summary
   - Founder & CEO: System architecture, 3D development, and main branch release gates.
   - Junior Business Development (junior.gcaba@gmail.com): Commercial outreach, licensing packages, and tax/compliance readiness checklists.
   - Supporting Documentation on main: README.md, LAUNCH_COMMUNICATION_PLAN.md, TIA_TVET_PILOT_BRIEF.md, and GOVERNANCE_AND_DISCLOSURE_REGISTER.md.
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>R&amp;D Tracks QW-V6-RD11–RD19 — Quebec World V6</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      min-height: 100%;
      font-family: "Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      background-color: #060b16;
      color: #f8fafc;
    }
  </style>
</head>
<body class="p-4 md:p-6">
  <div class="mx-auto max-w-6xl space-y-5">
    <!-- Top Bar -->
    <header class="rounded-2xl border border-slate-800 bg-slate-950/90 p-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2">
          <a href="./index.html#home" class="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-sky-300 hover:bg-slate-800">
            ← #home
          </a>
          <a href="./index.html#founder" class="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800">
            #founder
          </a>
          <a href="./world-3d.html" class="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800">
            3D World
          </a>
          <div>
            <h1 class="text-lg font-bold text-white">Sky Technology Centre &amp; Quebec Institute — R&amp;D Telemetry</h1>
            <p class="text-xs text-slate-400">
              Entity K2026244798 • TIA Ref <span class="font-mono text-sky-300">1-44436</span> • Release <span class="font-mono text-sky-300">v6.0.0-demo1</span> •
              <span class="font-semibold text-amber-300">operating_demo: true | DISABLED_NON_SETTLEMENT: true</span>
            </p>
          </div>
        </div>
        <div class="text-right">
          <div id="sastClock" class="font-mono text-xs text-emerald-300">SAST --:--:--</div>
          <div class="text-[11px] text-slate-400">CEO Scope: System Architecture &amp; 3D Simulation</div>
        </div>
      </div>
    </header>

    <!-- Active Prototype Highlight Cards -->
    <section class="grid grid-cols-1 gap-4 md:grid-cols-3">
      <div class="rounded-2xl border border-slate-800 bg-slate-950/90 p-4">
        <div class="flex items-center justify-between">
          <span class="rounded bg-sky-500/20 px-2 py-0.5 font-mono text-xs font-bold text-sky-300">QW-V6-RD11</span>
          <span class="text-xs font-semibold text-emerald-300">SIMULATION ACTIVE</span>
        </div>
        <h2 class="mt-2 text-base font-bold text-white">OceanSort AI-01</h2>
        <p class="mt-1 text-xs text-slate-400">Marine waste sorting vessel &amp; optical conveyor telemetry rig for coastal estuary recovery testing.</p>
        <div class="mt-3 rounded-lg border border-slate-800 bg-slate-900/75 p-2.5 font-mono text-xs text-slate-200">
          Throughput: <span id="oceanRate" class="text-emerald-300">1,420 kg/hr (sim)</span><br />
          Sort Purity: <span class="text-sky-300">94.8% polymer/metal</span>
        </div>
      </div>

      <div class="rounded-2xl border border-slate-800 bg-slate-950/90 p-4">
        <div class="flex items-center justify-between">
          <span class="rounded bg-sky-500/20 px-2 py-0.5 font-mono text-xs font-bold text-sky-300">QW-V6-RD12</span>
          <span class="text-xs font-semibold text-emerald-300">SIMULATION ACTIVE</span>
        </div>
        <h2 class="mt-2 text-base font-bold text-white">RiverGuard AI</h2>
        <p class="mt-1 text-xs text-slate-400">Floating river containment boom &amp; hydraulic flow telemetry node preventing inland debris drift.</p>
        <div class="mt-3 rounded-lg border border-slate-800 bg-slate-900/75 p-2.5 font-mono text-xs text-slate-200">
          Flow Velocity: <span id="riverFlow" class="text-emerald-300">1.85 m/
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>3D District Viewport — Quebec World V6 (Entity K2026244798)</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <script type="importmap">
    {
      "imports": {
        "three": "https://unpkg.com/three@0.170.0/build/three.module.js",
        "three/addons/": "https://unpkg.com/three@0.170.0/examples/jsm/"
      }
    }
  </script>
  <style>
    /* Custom styling & responsive viewport rules for the 3D district simulator */
    * {
      box-sizing: border-box;
    }
    html, body {
      margin: 0;
      padding: 0;
      min-height: 100%;
      font-family: "Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background-color: #050a14;
      color: #f8fafc;
      overflow-x: hidden;
    }
    #viewportHost {
      position: relative;
      width: 100%;
      height: 460px;
      min-height: 360px;
      border-radius: 14px;
      overflow: hidden;
      border: 1px solid #1e3358;
      background: radial-gradient(circle at 50% 25%, #102342 0%, #060d1c 75%);
      touch-action: none;
    }
    @media (min-width: 768px) {
      #viewportHost {
        height: 540px;
      }
    }
    #viewportHost canvas {
      display: block;
      width: 100%;
      height: 100%;
    }
    .sim-banner {
      background: linear-gradient(90deg, rgba(245, 158, 11, 0.16), rgba(56, 189, 248, 0.14));
      border: 1px solid rgba(251, 191, 36, 0.45);
    }
    .active-pill {
      background-color: #38bdf8 !important;
      color: #04101d !important;
      border-color: #38bdf8 !important;
      font-weight: 700 !important;
    }
    .preset-active {
      background-color: #34d399 !important;
      color: #03170f !important;
      border-color: #34d399 !important;
      font-weight: 700 !important;
    }
  </style>
</head>
<body class="min-h-screen bg-[#050a14] text-slate-100 antialiased">
  <div class="mx-auto max-w-7xl px-3 py-3 sm:px-5 sm:py-5 space-y-4">

    <!-- Top Non-Settlement Simulation Guardrail Banner -->
    <div class="sim-banner rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
      <div class="flex flex-wrap items-center gap-2 font-mono">
        <span class="inline-block h-2 w-2 rounded-full bg-emerald-400"></span>
        <span class="font-bold text-amber-300">operating_demo: true</span>
        <span class="text-slate-400">|</span>
        <span class="font-bold text-amber-300">DISABLED_NON_SETTLEMENT: true</span>
        <span class="text-slate-400">|</span>
        <span class="text-sky-300">Release v6.0.0-demo1</span>
      </div>
      <div class="text-slate-300">
        Non-settlement 3D simulation only — QbC / ZAR / USD figures are simulated demo previews.
      </div>
    </div>

    <!-- Header, Governance & Route Navigation -->
    <header class="rounded-2xl border border-slate-800 bg-slate-950/90 p-4 shadow-lg space-y-3">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div class="flex flex-wrap items-center gap-2 mb-1">
            <span class="rounded-full border border-sky-500/40 bg-sky-500/15 px-2.5 py-0.5 font-mono text-xs font-semibold text-sky-300">
              Entity K2026244798
            </span>
            <span class="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-xs font-semibold text-emerald-300">
              Three.js r0.170.0
            </span>
            <span class="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-0.5 font-mono text-xs text-slate-300">
              Audit Chain: 811c9dc5
            </span>
          </div>
          <h1 class="text-lg sm:text-2xl font-extrabold tracking-tight text-white">
            Quebec World V6 — 3D District Viewport
          </h1>
          <p class="text-xs sm:text-sm text-slate-400 mt-0.5">
            Interactive 3D architectural, corridor, harbor, and island-grid simulator for learners, educators, and stakeholders.
          </p>
        </div>

        <!-- SAST Clock & Gateway Heartbeat Status -->
        <div class="rounded-xl border border-slate-800 bg-slate-900/90 px-3.5 py-2.5 text-right min-w-[215px]">
          <div id="sastClock" class="font-mono text-xs sm:text-sm font-bold text-emerald-300">SAST --:--:--</div>
          <div id="gatewayBadge" class="mt-1 font-mono text-[11px] text-amber-300">
            Gateway (127.0.0.1:8787): Checking...
          </div>
          <button
            id="checkGatewayBtn"
            type="button"
            class="mt-1.5 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-sky-300 hover:bg-slate-700 cursor-pointer"
          >
            Ping Gateway Now
          </button>
        </div>
      </div>

      <!-- Required Navigation Links -->
      <nav aria-label="Quebec World V6 Routes" class="flex flex-wrap gap-2 pt-2 border-t border-slate-800/80">
        <a href="./index.html#home" class="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-sky-400 hover:text-sky-300">
          ./index.html#home
        </a>
        <a href="./index.html#founder" class="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-sky-400 hover:text-sky-300">
          ./index.html#founder
        </a>
        <a href="./districts-atlas.html" class="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-sky-400 hover:text-sky-300">
          ./districts-atlas.html
        </a>
        <a href="./vehicle-test-bed.html" class="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-sky-400 hover:text-sky-300">
          ./vehicle-test-bed.html
        </a>
        <a href="./quebec-bank-demo.html" class="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-sky-400 hover:text-sky-300">
          ./quebec-bank-demo.html
        </a>
      </nav>

      <!-- Clear Governance & Role Delegation Notice -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-2.5 rounded-xl border border-sky-900/60 bg-slate-900/70 p-3 text-xs">
        <div>
          <span class="font-bold text-sky-300">CEO Scope:</span>
          <span class="text-slate-300"> System architecture &amp; 3D world/viewport development only.</span>
        </div>
        <div>
          <span class="font-bold text-emerald-300">Commercial, Licensing &amp; Tax:</span>
          <span class="text-slate-300"> Delegated to <span class="font-mono text-white">junior.gcaba@gmail.com</span>.</span>
        </div>
        <div>
          <span class="font-bold text-amber-300">Shareholder Disclosures:</span>
          <span class="text-slate-300"> Routed to <span class="font-mono text-white">junior.gcaba@gmail.com</span> &amp; <span class="font-mono text-white">skyndaba1212@gmail.com</span>.</span>
        </div>
      </div>
    </header>

    <!-- District Selector & Camera Presets Bar -->
    <section class="rounded-2xl border border-slate-800 bg-slate-950/90 p-4 space-y-3">
      <div>
        <div class="flex items-center justify-between gap-2 mb-2">
          <h2 class="text-xs font-bold uppercase tracking-wider text-slate-400">
            Select Active 3D District / Sector
          </h2>
          <span id="activeDistrictMeta" class="font-mono text-xs text-sky-300"></span>
        </div>
        <div id="districtButtons" class="flex flex-wrap gap-2"></div>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80">
        <div class="flex flex-wrap items-center gap-2">
          <span class="text-xs font-bold uppercase tracking-wider text-slate-400 mr-1">Camera Preset:</span>
          <button type="button" data-preset="overview" class="cam-preset-btn preset-active rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-emerald-400 cursor-pointer">
            Overview
          </button>
          <button type="button" data-preset="corridor" class="cam-preset-btn rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-emerald-400 cursor-pointer">
            Street Corridor
          </button>
          <button type="button" data-preset="harbor" class="cam-preset-btn rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-emerald-400 cursor-pointer">
            Harbor/Skyline
          </button>
          <button type="button" data-preset="orbit" class="cam-preset-btn rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-emerald-400 cursor-pointer">
            Orbit
          </button>
        </div>

        <div class="text-[11px] text-slate-400">
          Tip: Click or tap any 3D structure/node in the scene to inspect non-settlement demo metrics. Drag or swipe to rotate.
        </div>
      </div>
    </section>

    <!-- Main 3D Viewport + Inspector & Audit Workspace -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">

      <!-- 3D Three.js Canvas Container -->
      <section class="lg:col-span-8 rounded-2xl border border-slate-800 bg-slate-950/90 p-3 sm:p-4 space-y-3">
        <div id="viewportHost" aria-label="Three.js 3D District Viewport"></div>
        <div id="webglFallback" class="hidden rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-200">
          WebGL could not initialize in this browser context. District selection, inspector cards, and audit logging remain active below.
        </div>
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <span id="districtSummaryText"></span>
          <span class="font-mono text-[11px] text-emerald-300">NON-SETTLEMENT DEMO MODE</span>
        </div>
      </section>

      <!-- Right Column: Selected Building/Node Inspector + 811c9dc5 Audit Log -->
      <aside class="lg:col-span-4 space-y-4">

        <!-- Selected Building / Node Inspector -->
        <section class="rounded-2xl border border-slate-800 bg-slate-950/90 p-4 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <h2 class="text-sm font-bold text-white">Selected Building / Node Inspector</h2>
            <span class="rounded-md border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-300">
              DEMO PREVIEW
            </span>
          </div>

          <div id="nodeInspectorCard" class="rounded-xl border border-slate-800 bg-slate-900/85 p-3 space-y-2.5">
            <div class="flex items-start justify-between gap-2">
              <div>
                <div id="inspNodeCode" class="font-mono text-xs font-bold text-sky-300">NODE-01</div>
                <h3 id="inspNodeName" class="text-base font-bold text-white">Loading Node...</h3>
              </div>
              <span id="inspNodeRole" class="rounded-md bg-slate-800 px-2 py-1 text-[11px] font-semibold text-emerald-300">
                Sector Hub
              </span>
            </div>
            <p id="inspNodeDesc" class="text-xs text-slate-300"></p>

            <!-- Simulated Non-Settlement QbC / ZAR / USD Tags -->
            <div class="grid grid-cols-3 gap-2 pt-1 font-mono">
              <div class="rounded-lg border border-slate-800 bg-slate-950/80 p-2">
                <div class="text-[10px] text-slate-400">DEMO QbC</div>
                <div id="inspQbc" class="text-xs font-bold text-sky-300">0 QbC</div>
              </div>
              <div class="rounded-lg border border-slate-800 bg-slate-950/80 p-2">
                <div class="text-[10px] text-slate-400">DEMO ZAR</div>
                <div id="inspZar" class="text-xs font-bold text-emerald-300">R 0</div>
              </div>
              <div class="rounded-lg border border-slate-800 bg-slate-950/80 p-2">
                <div class="text-[10px] text-slate-400">DEMO USD</div>
                <div id="inspUsd" class="text-xs font-bold text-amber-300">$0</div>
              </div>
            </div>

            <div class="rounded-lg border border-amber-500/25 bg-amber-500/10 px-2.5 py-1.5 text-[11px] text-amber-200">
              Simulated non-settlement preview tag (DISABLED_NON_SETTLEMENT: true). Not a financial balance or live settlement.
            </div>
          </div>

          <div class="flex flex-wrap gap-2">
            <button
              id="focusSelectedBtn"
              type="button"
              class="flex-1 rounded-lg bg-sky-500 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-sky-400 cursor-pointer"
            >
              Focus &amp; Log Node
            </button>
            <button
              id="cycleNodeBtn"
              type="button"
              class="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800 cursor-pointer"
            >
              Next Node
            </button>
          </div>
          <div id="actionStatusMsg" class="font-mono text-[11px] text-emerald-300 min-h-[16px]"></div>
        </section>

        <!-- PII-Scrubbed 811c9dc5 Audit Log -->
        <section class="rounded-2xl border border-slate-800 bg-slate-950/90 p-4 space-y-2.5">
          <div class="flex items-center justify-between gap-2">
            <div>
              <h2 class="text-sm font-bold text-white">Audit Log (<span class="font-mono text-sky-300">811c9dc5</span>)</h2>
              <p class="text-[11px] text-slate-400">PII-scrubbed &bull; Synced via localStorage &amp; BroadcastChannel</p>
            </div>
            <button
              id="clearLocalAuditBtn"
              type="button"
              class="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:bg-slate-800 cursor-pointer"
            >
              Reset Log
            </button>
          </div>

          <div id="auditLogList" class="max-h-60 overflow-y-auto space-y-1.5 pr-1 font-mono text-[11px]"></div>
        </section>
      </aside>
    </div>
  </div>

  <script type="module">
    import * as THREE from "three";
    import { OrbitControls } from "three/addons/controls/OrbitControls.js";

    const STORAGE_KEY = "qw_v6_3d_viewport_state_v1";
    const CHANNEL_NAME = "qw_v6_viewport_sync";
    const GATEWAY_URL = "http://127.0.0.1:8787/health";
    const AUDIT_PREFIX = "811c9dc5";

    const DISTRICTS = [
      {
        id: "jhb-cbd",
        label: "Johannesburg CBD",
        zoneType: "urban",
        summary: "High-density civic & transit simulation corridor with tower cores, rail avenues, and microgrid substations.",
        themeColor: 0x38bdf8,
        groundColor: 0x101c30,
        nodes: [
          { code: "JHB-T01", name: "Civic Spire & Transit Tower", role: "Civic Core", x: -6, z: -4, w: 3.2, h: 7.5, d: 3.2, color: 0x38bdf8, qbc: 4200, zar: 60900, usd: 3276, desc: "Simulated municipal telemetry tower & rail interchange hub." },
          { code: "JHB-T02", name: "Metro Rail Arcade Block", role: "Transit Node", x: 5, z: -3, w: 3.8, h: 5.2, d: 3.0, color: 0x34d399, qbc: 2950, zar: 42775, usd: 2301, desc: "Simulated urban rail concourse & passenger flow testbed." },
          { code: "JHB-T03", name: "Battery 29 Substation", role: "Microgrid Node", x: -4, z: 5, w: 3.0, h: 3.4, d: 3.0, color: 0xfbbf24, qbc: 3600, zar: 52200, usd: 2808, desc: "Simulated local grid stabilization & storage bank (QW-V6-RD15)." },
          { code: "JHB-T04", name: "TVET Simulation Atrium", role: "Learner Lab", x: 6, z: 5, w: 3.4, h: 4.4, d: 3.2, color: 0xa78bfa, qbc: 1850, zar: 26825, usd: 1443, desc: "Simulated academic & engineering study module (QW-V6-RD19)." }
        ]
      },
      {
        id: "sandton-hub",
        label: "Sandton Commercial Hub",
        zoneType: "urban",
        summary: "Commercial innovation district with glass-toned towers, expressway loop, and sandbox partner pavilions.",
        themeColor: 0x60a5fa,
        groundColor: 0x0f1e36,
        nodes: [
          { code: "SND-C01", name: "Sandton Nexus Plaza", role: "Commercial Sim", x: -5, z: -5, w: 3.6, h: 8.8, d: 3.6, color: 0x38bdf8, qbc: 6400, zar: 92800, usd: 4992, desc: "Simulated commercial & partner sandbox tower (non-settlement)." },
          { code: "SND-C02", name: "Expressway Skybridge", role: "Corridor Link", x: 5, z: -4, w: 4.2, h: 4.8, d: 2.8, color: 0x34d399, qbc: 3900, zar: 56550, usd: 3042, desc: "Simulated high-speed commuter & freight artery model." },
          { code: "SND-C03", name: "Licensing & Policy Pavilion", role: "BizDev Sim", x: -4, z: 5, w: 3.2, h: 4.0, d: 3.2, color: 0xfbbf24, qbc: 2750, zar: 39875, usd: 2145, desc: "Simulated commercial licensing workspace (junior.gcaba@gmail.com)." },
          { code: "SND-C04", name: "Orbital Relay Dish Deck", role: "Comms Node", x: 6, z: 4, w: 3.0, h: 6.2, d: 3.0, color: 0x818cf8, qbc: 4500, zar: 65250, usd: 3510, desc: "Simulated low-latency telemetry & relay tower (QW-V6-RD18)." }
        ]
      },
      {
        id: "glendale-ind",
        label: "Glendale Industrial & Logistics",
        zoneType: "industrial",
        summary: "Megafactory assembly bays, Smart Farm greenhouses, and 4-vehicle test tracks in non-settlement demo mode.",
        themeColor: 0xf59e0b,
        groundColor: 0x161b29,
        nodes: [
          { code: "GLN-M01", name: "Megafactory Assembly Hall A", role: "Assembly Bay", x: -6, z: -4, w: 4.8, h: 4.6, d: 4.0, color: 0xfbbf24, qbc: 7800, zar: 113100, usd: 6084, desc: "Simulated modular industrial assembly bay (QW-V6-RD16)." },
          { code: "GLN-M02", name: "4-Vehicle Test Track Bay", role: "Vehicle Bench", x: 5, z: -4, w: 4.4, h: 3.2, d: 3.8, color: 0x38bdf8, qbc: 5400, zar: 78300, usd: 4212, desc: "Simulated EV, hybrid, LCV & transit pod dynamics bench." },
          { code: "GLN-M03", name: "Smart Farm Hydroponic Dome", role: "Agri-Tech Sim", x: -5, z: 5, w: 3.8, h: 3.6, d: 3.6, color: 0x34d399, qbc: 3200, zar: 46400, usd: 2496, desc: "Simulated closed-loop water & nutrient telemetry bay." },
          { code: "GLN-M04", name: "Freight Rail Spur Terminal", role: "Logistics Hub", x: 5, z: 5, w: 4.0, h: 3.8, d: 3.2, color: 0xfb7185, qbc: 4650, zar: 67425, usd: 3627, desc: "Simulated intermodal freight staging & container yard." }
        ]
      },
      {
        id: "durban-port",
        label: "Durban Coastal & Port Corridor",
        zoneType: "marine",
        summary: "Harbor channel, OceanSort AI-01 marine sorting berth, RiverGuard AI boom gate, and coastal rail/port links.",
        themeColor: 0x2dd4bf,
        groundColor: 0x091c2b,
        nodes: [
          { code: "DBN-P01", name: "OceanSort AI-01 Berth", role: "Marine Robotics", x: -5, z: -4, w: 3.8, h: 4.2, d: 3.6, color: 0x2dd4bf, qbc: 5900, zar: 85550, usd: 4596, desc: "Simulated marine waste sorting vessel & conveyor berth (QW-V6-RD11)." },
          { code: "DBN-P02", name: "RiverGuard AI Estuary Gate", role: "River Containment", x: 5, z: -4, w: 3.4, h: 3.5, d: 3.4, color: 0x38bdf8, qbc: 4100, zar: 59450, usd: 3198, desc: "Simulated estuary boom & hydraulic debris capture node (QW-V6-RD12)." },
          { code: "DBN-P03", name: "Deepwater Container Crane Row", role: "Port Corridor", x: -5, z: 5, w: 4.2, h: 6.4, d: 3.0, color: 0xfbbf24, qbc: 6700, zar: 97150, usd: 5226, desc: "Simulated port gantry & coastal freight transfer node." },
          { code: "DBN-P04", name: "Coastal Microgrid Buoy Array", role: "Offshore Power", x: 5, z: 5, w: 3.2, h: 3.2, d: 3.2, color: 0x34d399, qbc: 3450, zar: 50025, usd: 2691, desc: "Simulated wave/coastal microgrid telemetry station." }
        ]
      },
      {
        id: "islands-54",
        label: "54-Island Archipelago Sector",
        zoneType: "archipelago",
        summary: "Distributed island & atoll simulation grid across 6 sectors with ferry lanes, beacons, and microgrid hubs.",
        themeColor: 0x34d399,
        groundColor: 0x071929,
        nodes: [
          { code: "ISL-01", name: "Aethel Isle Relay Beacon", role: "Southern Basin", x: -6, z: -5, w: 3.2, h: 5.4, d: 3.2, color: 0x34d399, qbc: 3800, zar: 55100, usd: 2964, desc: "Simulated island telemetry beacon & ferry landing." },
          { code: "ISL-14", name: "Maris Atoll Microgrid Hub", role: "Central Atolls", x: 5, z: -5, w: 3.4, h: 4.6, d: 3.4, color: 0x38bdf8, qbc: 4400, zar: 63800, usd: 3432, desc: "Simulated island microgrid storage & weather station." },
          { code: "ISL-29", name: "Battery 29 Atoll Reserve", role: "Eastern Rim", x: -5, z: 5, w: 3.6, h: 4.2, d: 3.6, color: 0xfbbf24, qbc: 5100, zar: 73950, usd: 3978, desc: "Simulated off-grid island energy storage test node." },
          { code: "ISL-54", name: "Zephyr Reach Observatory", role: "Orbital/Estuary", x: 6, z: 5, w: 3.2, h: 6.6, d: 3.2, color: 0xa78bfa, qbc: 4950, zar: 71775, usd: 3861, desc: "Simulated outer-archipelago environmental & tracking node." }
        ]
      }
    ];

    const CAMERA_PRESETS = {
      overview: { pos: [0, 15.5, 19], target: [0, 1.2, 0] },
      corridor: { pos: [-11.5, 4.2, 11.5], target: [2.5, 2.0, -1.5] },
      harbor: { pos: [12.5, 7.5, -13.5], target: [-1.0, 2.2, 1.0] },
      orbit: { pos: [0, 11.0, 16.5], target: [0, 1.5, 0] }
    };

    function scrubPII(text) {
      return String(text || "")
        .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "[SCRUBBED_EMAIL]")
        .replace(/\b\+?\d[\d\s\-()]{6,}\b/g, "[SCRUBBED_PHONE]")
        .replace(/\b\d{6,}\b/g, "[SCRUBBED_ID]")
        .trim();
    }

    function formatSASTTime() {
      try {
        return new Date().toLocaleTimeString("en-ZA", {
          timeZone: "Africa/Johannesburg",
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit"
        }) + " SAST";
      } catch (_err) {
        return new Date().toTimeString().slice(0, 8) + " SAST";
      }
    }

    function makeAuditEntry(action, detail) {
      const cleanAction = scrubPII(action);
      const cleanDetail = scrubPII(detail);
      const stamp = formatSASTTime();
      const randHex = Math.floor(Math.random() * 0xffff).toString(16).padStart(4, "0");
      return {
        id: `${AUDIT_PREFIX}-${randHex}`,
        time: stamp,
        action: cleanAction,
        detail: cleanDetail
      };
    }

    function createDefaultState() {
      return {
        districtId: DISTRICTS[0].id,
        selectedCode: DISTRICTS[0].nodes[0].code,
        preset: "overview",
        audit: [
          makeAuditEntry("VIEWPORT_INIT", "Loaded 3D District Viewport (operating_demo=true, DISABLED_NON_SETTLEMENT=true)")
        ]
      };
    }

    function loadState() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return createDefaultState();
        const parsed = JSON.parse(raw);
        const validDistrict = DISTRICTS.some((d) => d.id === parsed.districtId) ? parsed.districtId : DISTRICTS[0].id;
        return {
          districtId: validDistrict,
          selectedCode: typeof parsed.selectedCode === "string" ? parsed.selectedCode : "",
          preset: CAMERA_PRESETS[parsed.preset] ? parsed.preset : "overview",
          audit: Array.isArray(parsed.audit) && parsed.audit.length ? parsed.audit : createDefaultState().audit
        };
      } catch (_err) {
        return createDefaultState();
      }
    }

    let state = loadState();
    let syncChannel = null;

    try {
      if ("BroadcastChannel" in window) {
        syncChannel = new BroadcastChannel(CHANNEL_NAME);
        syncChannel.onmessage = (event) => {
          if (event && event.data && event.data.type === "STATE_UPDATE" && event.data.payload) {
            state = {
              ...state,
              ...event.data.payload,
              audit: Array.isArray(event.data.payload.audit) ? event.data.payload.audit : state.audit
            };
            syncUIAndScene(false);
          }
        };
      }
    } catch (_err) {
      syncChannel = null;
    }

    function persistState(broadcast = true) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (_err) {
        // Ignore storage errors in restricted contexts
      }
      if (broadcast && syncChannel) {
        try {
          syncChannel.postMessage({ type: "STATE_UPDATE", payload: state });
        } catch (_err) {
          // Ignore channel errors
        }
      }
    }

    function appendAudit(action, detail, broadcast = true) {
      state.audit = [makeAuditEntry(action, detail), ...state.audit].slice(0, 40);
      renderAuditLog();
      persistState(broadcast);
    }

    function getActiveDistrict() {
      return DISTRICTS.find((d) => d.id === state.districtId) || DISTRICTS[0];
    }

    function getSelectedNode(district) {
      const found = district.nodes.find((n) => n.code === state.selectedCode);
      return found || district.nodes[0];
    }

    // Three.js scene state
    let renderer = null;
    let scene = null;
    let camera = null;
    let controls = null;
    let worldGroup = null;
    let selectableMeshes = [];
    let highlightRing = null;
    let webglAvailable = true;
    let autoOrbitPreset = false;

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    function initThreeScene() {
      const host = document.getElementById("viewportHost");
      const fallback = document.getElementById("webglFallback");

      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "default" });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        host.innerHTML = "";
        host.appendChild(renderer.domElement);
      } catch (_err) {
        webglAvailable = false;
        host.classList.add("hidden");
        fallback.classList.remove("hidden");
        return;
      }

      scene = new THREE.Scene();
      scene.background = new THREE.Color(0x060e1f);
      scene.fog = new THREE.FogExp2(0x060e1f, 0.018);

      const width = Math.max(host.clientWidth || 640, 240);
      const height = Math.max(host.clientHeight || 360, 200);

      camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 180);
      const p = CAMERA_PRESETS[state.preset] || CAMERA_PRESETS.overview;
      camera.position.set(...p.pos);

      controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.07;
      controls.maxPolarAngle = Math.PI * 0.475;
      controls.minDistance = 5;
      controls.maxDistance = 42;
      controls.target.set(...p.target);
      controls.update();

      const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 1.05);
      scene.add(hemiLight);

      const dirLight = new THREE.DirectionalLight(0xffffff, 1.45);
      dirLight.position.set(14, 22, 12);
      dirLight.castShadow = true;
      dirLight.shadow.mapSize.width = 1024;
      dirLight.shadow.mapSize.height = 1024;
      scene.add(dirLight);

      const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.55);
      rimLight.position.set(-14, 10, -12);
      scene.add(rimLight);

      worldGroup = new THREE.Group();
      scene.add(worldGroup);

      const ringGeo = new THREE.RingGeometry(2.2, 2.65, 36);
      ringGeo.rotateX(-Math.PI / 2);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x34d399,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9
      });
      highlightRing = new THREE.Mesh(ringGeo, ringMat);
      highlightRing.position.y = 0.08;
      scene.add(highlightRing);

      resizeThreeViewport();
      window.addEventListener("resize", resizeThreeViewport);

      renderer.domElement.addEventListener("pointerdown", (e) => {
        pointerDownPos = { x: e.clientX, y: e.clientY };
      });

      renderer.domElement.addEventListener("pointerup", (e) => {
        const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
        if (moved > 8) return; // Ignore drag/swipe gestures
        handleScenePick(e.clientX, e.clientY);
      });

      animateScene();
    }

    function resizeThreeViewport() {
      if (!webglAvailable || !renderer || !camera) return;
      const host = document.getElementById("viewportHost");
      const width = Math.max(host.clientWidth || 640, 240);
      const height = Math.max(host.clientHeight || 360, 200);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    }

    function clearWorldGroup() {
      if (!worldGroup) return;
      while (worldGroup.children.length > 0) {
        const child = worldGroup.children[0];
        worldGroup.remove(child);
      }
      selectableMeshes = [];
    }

    function rebuildDistrictScene(district) {
      if (!webglAvailable || !scene || !worldGroup) return;
      clearWorldGroup();

      scene.background = new THREE.Color(district.groundColor);
      scene.fog = new THREE.FogExp2(district.groundColor, 0.016);

      // Base terrain / water deck
      const isWaterZone = district.zoneType === "marine" || district.zoneType === "archipelago";
      const baseGeo = new THREE.CylinderGeometry(16.5, 17.5, 0.8, 48);
      const baseMat = new THREE.MeshStandardMaterial({
        color: isWaterZone ? 0x0c4a6e : 0x16243b,
        roughness: isWaterZone ? 0.25 : 0.85,
        metalness: isWaterZone ? 0.35 : 0.1
      });
      const baseMesh = new THREE.Mesh(baseGeo, baseMat);
      baseMesh.position.y = -0.4;
      baseMesh.receiveShadow = true;
      worldGroup.add(baseMesh);

      // Grid overlay for spatial orientation
      const grid = new THREE.GridHelper(28, 14, district.themeColor, 0x243b5e);
      grid.position.y = 0.02;
      worldGroup.add(grid);

      // Corridor / lane markers along X and Z axes
      const laneMat = new THREE.MeshStandardMaterial({
        color: 0x334155,
        roughness: 0.7
      });
      const laneX = new THREE.Mesh(new THREE.BoxGeometry(24, 0.06, 1.3), laneMat);
      laneX.position.y = 0.03;
      worldGroup.add(laneX);

      const laneZ = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.06, 24), laneMat);
      laneZ.position.y = 0.03;
      worldGroup.add(laneZ);

      // District structures / nodes
      district.nodes.forEach((node, idx) => {
        const group = new THREE.Group();
        group.position.set(node.x, 0, node.z);

        // Plinth
        const plinth = new THREE.Mesh(
          new THREE.BoxGeometry(node.w + 0.7, 0.35, node.d + 0.7),
          new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 })
        );
        plinth.position.y = 0.175;
        plinth.receiveShadow = true;
        group.add(plinth);

        // Main volume (box or cylinder depending on index)
        const geo = idx % 2 === 0
          ? new THREE.BoxGeometry(node.w, node.h, node.d)
          : new THREE.CylinderGeometry(node.w * 0.54, node.w * 0.62, node.h, 20);

        const mat = new THREE.MeshStandardMaterial({
          color: node.color,
          roughness: 0.35,
          metalness: 0.25
        });

        const bodyMesh = new THREE.Mesh(geo, mat);
        bodyMesh.position.y = 0.35 + node.h / 2;
        bodyMesh.castShadow = true;
        bodyMesh.receiveShadow = true;
        bodyMesh.userData = { nodeCode: node.code, nodeName: node.name, x: node.x, y: node.h + 0.6, z: node.z };
        group.add(bodyMesh);
        selectableMeshes.push(bodyMesh);

        // Beacon cap on top of each node
        const capMesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.32, 16, 16),
          new THREE.MeshBasicMaterial({ color: 0xffffff })
        );
        capMesh.position.y = 0.35 + node.h + 0.45;
        group.add(capMesh);

        worldGroup.add(group);
      });

      updateHighlightRing(district);
    }

    function updateHighlightRing(district) {
      if (!webglAvailable || !highlightRing) return;
      const sel = getSelectedNode(district);
      highlightRing.position.set(sel.x, 0.08, sel.z);
    }

    function applyCameraPreset(presetName) {
      const cfg = CAMERA_PRESETS[presetName] || CAMERA_PRESETS.overview;
      state.preset = presetName;
      autoOrbitPreset = presetName === "orbit";

      document.querySelectorAll(".cam-preset-btn").forEach((btn) => {
        btn.classList.toggle("preset-active", btn.dataset.preset === presetName);
      });

      if (webglAvailable && camera && controls) {
        camera.position.set(...cfg.pos);
        controls.target.set(...cfg.target);
        controls.update();
      }
    }

    function handleScenePick(clientX, clientY) {
      if (!webglAvailable || !renderer || !camera || selectableMeshes.length === 0) return;
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(selectableMeshes, false);
      if (hits.length > 0) {
        const pickedCode = hits[0].object.userData && hits[0].object.userData.nodeCode;
        if (pickedCode) {
          state.selectedCode = pickedCode;
          const dist = getActiveDistrict();
          const node = getSelectedNode(dist);
          renderInspector(node);
          updateHighlightRing(dist);
          appendAudit("3D_NODE_SELECTED", `${dist.label} -> ${node.code} (${node.name})`);
          setStatusMessage(`Selected ${node.code} (${node.name}) in 3D scene.`);
        }
      }
    }

    function animateScene() {
      if (!webglAvailable || !renderer || !scene || !camera || !controls) return;
      requestAnimationFrame(animateScene);

      if (autoOrbitPreset) {
        controls.autoRotate = true;
        controls.autoRotateSpeed = 1.4;
      } else {
        controls.autoRotate = false;
      }

      if (highlightRing) {
        const pulse = 1 + Math.sin(performance.now() * 0.005) * 0.08;
        highlightRing.scale.set(pulse, 1, pulse);
      }

      controls.update();
      renderer.render(scene, camera);
    }

    function setStatusMessage(msg) {
      const el = document.getElementById("actionStatusMsg");
      if (el) el.textContent = msg;
    }

    function renderDistrictButtons() {
      const container = document.getElementById("districtButtons");
      container.innerHTML = "";

      DISTRICTS.forEach((d) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = d.label;
        const isActive = d.id === state.districtId;
        btn.className = `rounded-xl border px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
          isActive
            ? "active-pill border-sky-400 bg-sky-500 text-slate-950"
            : "border-slate-700 bg-slate-900 text-slate-200 hover:border-sky-400"
        }`;
        btn.addEventListener("click", () => {
          state.districtId = d.id;
          state.selectedCode = d.nodes[0].code;
          syncUIAndScene(true);
          appendAudit("DISTRICT_SWITCHED", `Active 3D district set to ${d.label}`);
          setStatusMessage(`Switched 3D viewport to ${d.label}.`);
        });
        container.appendChild(btn);
      });
    }

    function renderInspector(node) {
      document.getElementById("inspNodeCode").textContent = node.code;
      document.getElementById("inspNodeName").textContent = node.name;
      document.getElementById("inspNodeRole").textContent = node.role;
      document.getElementById("inspNodeDesc").textContent = node.desc;
      document.getElementById("inspQbc").textContent = `${Number(node.qbc).toLocaleString()} QbC`;
      document.getElementById("inspZar").textContent = `R ${Number(node.zar).toLocaleString()}`;
      document.getElementById("inspUsd").textContent = `$${Number(node.usd).toLocaleString()}`;
    }

    function renderAuditLog() {
      const list = document.getElementById("auditLogList");
      if (!state.audit.length) {
        list.innerHTML = `<div class="rounded-lg border border-slate-800 bg-slate-900 p-2.5 text-slate-400">No entries logged yet.</div>`;
        return;
      }

      list.innerHTML = state.audit
        .map(
          (entry) => `
          <div class="rounded-lg border border-slate-800/90 bg-slate-900/80 p-2">
            <div class="flex items-center justify-between gap-2 text-[10px] text-sky-300">
              <span class="font-bold">[${entry.id}] ${entry.action}</span>
              <span class="text-slate-400">${entry.time}</span>
            </div>
            <div class="mt-0.5 text-slate-200 break-words">${entry.detail}</div>
          </div>
        `
        )
        .join("");
    }

    function syncUIAndScene(shouldPersist = true) {
      const district = getActiveDistrict();
      const selected = getSelectedNode(district);
      state.selectedCode = selected.code;

      renderDistrictButtons();
      document.getElementById("activeDistrictMeta").textContent =
        `${district.nodes.length} Interactive 3D Nodes • ${district.zoneType.toUpperCase()}`;
      document.getElementById("districtSummaryText").textContent = district.summary;
      renderInspector(selected);
      renderAuditLog();
      rebuildDistrictScene(district);
      applyCameraPreset(state.preset);

      if (shouldPersist) {
        persistState(true);
      }
    }

    async function checkLocalGatewayHeartbeat() {
      const badge = document.getElementById("gatewayBadge");
      badge.textContent = "Gateway (127.0.0.1:8787): Probing...";
      badge.className = "mt-1 font-mono text-[11px] text-amber-300";

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 1400);

      try {
        const res = await fetch(GATEWAY_URL, {
          method: "GET",
          signal: controller.signal,
          cache: "no-store"
        });
        clearTimeout(timeoutId);
        if (res.ok) {
          badge.textContent = "Gateway (127.0.0.1:8787): Online";
          badge.className = "mt-1 font-mono text-[11px] text-emerald-300";
          appendAudit("GATEWAY_HEARTBEAT_OK", "Local gateway 127.0.0.1:8787 responded OK");
        } else {
          throw new Error(`HTTP ${res.status}`);
        }
      } catch (_err) {
        clearTimeout(timeoutId);
        badge.textContent = "Gateway (127.0.0.1:8787): Offline (Demo Fallback)";
        badge.className = "mt-1 font-mono text-[11px] text-slate-400";
        appendAudit("GATEWAY_OFFLINE_FALLBACK", "Local gateway 127.0.0.1:8787 unreachable; running offline demo mode");
      }
    }

    // Wire UI events
    document.querySelectorAll(".cam-preset-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const preset = btn.dataset.preset;
        if (!preset || !CAMERA_PRESETS[preset]) return;
        applyCameraPreset(preset);
        persistState(true);
        appendAudit("CAMERA_PRESET_APPLIED", `Camera set to ${preset.toUpperCase()}`);
        setStatusMessage(`Camera preset switched to ${preset.toUpperCase()}.`);
      });
    });

    document.getElementById("focusSelectedBtn").addEventListener("click", () => {
      const district = getActiveDistrict();
      const node = getSelectedNode(district);
      if (webglAvailable && camera && controls) {
        controls.target.set(node.x, Math.min(node.h * 0.5, 3.5), node.z);
        camera.position.set(node.x + 5.5, Math.max(node.h + 3.0, 6.5), node.z + 7.5);
        controls.update();
      }
      appendAudit("NODE_FOCUSED", `Focused ${node.code} (${node.name}) in ${district.label}`);
      setStatusMessage(`Focused camera on ${node.code} — ${node.name}.`);
    });

    document.getElementById("cycleNodeBtn").addEventListener("click", () => {
      const district = getActiveDistrict();
      const currentIdx = district.nodes.findIndex((n) => n.code === state.selectedCode);
      const nextNode = district.nodes[(currentIdx + 1) % district.nodes.length];
      state.selectedCode = nextNode.code;
      renderInspector(nextNode);
      updateHighlightRing(district);
      persistState(true);
      appendAudit("NODE_CYCLED", `Inspected next node ${nextNode.code} (${nextNode.name})`);
      setStatusMessage(`Inspecting ${nextNode.code} (${nextNode.name}).`);
    });

    document.getElementById("checkGatewayBtn").addEventListener("click", () => {
      checkLocalGatewayHeartbeat();
    });

    document.getElementById("clearLocalAuditBtn").addEventListener("click", () => {
      state.audit = [
        makeAuditEntry("AUDIT_RESET", "Cleared local viewport log; non-settlement demo active")
      ];
      renderAuditLog();
      persistState(true);
      setStatusMessage("Reset local 811c9dc5 audit log.");
    });

    function updateClock() {
      const clockEl = document.getElementById("sastClock");
      if (clockEl) {
        clockEl.textContent = `SAST ${formatSASTTime()}`;
      }
    }

    // Initialize application
    updateClock();
    setInterval(updateClock, 1000);
    initThreeScene();
    syncUIAndScene(false);
    checkLocalGatewayHeartbeat();
  </script>
</body>
</html>
import http from "node:http";
import crypto from "node:crypto";

const PORT = Number(process.env.QW6_GATEWAY_PORT || 8787);
const HOST = process.env.QW6_GATEWAY_HOST || "0.0.0.0";
const GENESIS_SEED = "0x811c9dc5";

const GUARDRAILS = Object.freeze({
  entity: "K2026244798",
  release: "v6.0.0-demo1",
  operating_demo: true,
  live_release: false,
  DISABLED_NON_SETTLEMENT: true,
  SETTLEMENT_REMOVED: true,
  manual_review_required: true,
  rent_qbc_floor: 0,
  zero_pii: true
});

function fnv1aHex(input) {
  let hash = 0x811c9dc5;
  const str = String(input);
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

function sanitizeHandle(raw) {
  const cleaned = String(raw || "").trim().replace(/[^A-Za-z0-9._-]/g, "").slice(0, 32);
  return cleaned || "QW6-CITIZEN-01";
}

const gatewayState = {
  started_at: new Date().toISOString(),
  gate_unlocked: false,
  active_session: null,
  latest_config: null,
  audit_chain: [
    {
      seq: 1,
      ts: new Date().toISOString(),
      type: "GATEWAY_8787_GENESIS",
      detail: "Initialized v6.0.0-demo1 One Master QR gateway on port 8787",
      prevHash: GENESIS_SEED,
      hash: fnv1aHex(`${GENESIS_SEED}|1|GATEWAY_8787_GENESIS|8787`)
    }
  ]
};

const sseClients = new Set();

function appendGatewayAudit(type, detail) {
  const prev = gatewayState.audit_chain[gatewayState.audit_chain.length - 1];
  const prevHash = prev ? prev.hash : GENESIS_SEED;
  const seq = (prev ? prev.seq : 0) + 1;
  const ts = new Date().toISOString();
  const hash = fnv1aHex(`${prevHash}|${seq}|${ts}|${type}|${detail}`);
  const entry = { seq, ts, type, detail, prevHash, hash };
  gatewayState.audit_chain.push(entry);
  if (gatewayState.audit_chain.length > 200) {
    gatewayState.audit_chain = gatewayState.audit_chain.slice(-200);
  }
  return entry;
}

function broadcastSse(eventName, payload) {
  const frame = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const res of sseClients) {
    try {
      res.write(frame);
    } catch (_err) {
      sseClients.delete(res);
    }
  }
}

function sendJson(res, statusCode, body) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  res.end(JSON.stringify(body));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 256_000) {
        reject(new Error("Payload too large"));
        req.destroy();
      }
    });
    req.on("end", () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (err) {
        reject(err);
      }
    });
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || `127.0.0.1:${PORT}`}`);

  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    });
    return res.end();
  }

  // Server-Sent Events stream for live dashboard / mobile sync
  if (req.method === "GET" && url.pathname === "/api/qr/stream") {
    res.writeHead(200, {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
      "Access-Control-Allow-Origin": "*"
    });
    res.write(`event: connected\ndata: ${JSON.stringify({ guardrails: GUARDRAILS, state: gatewayState })}\n\n`);
    sseClients.add(res);
    req.on("close", () => sseClients.delete(res));
    return;
  }

  if (req.method === "GET" && (url.pathname === "/health" || url.pathname === "/api/qr/status")) {
    return sendJson(res, 200, {
      ok: true,
      gateway: "QUEBEC_SUPERCOMPUTER_GATEWAY_8787",
      port: PORT,
      guardrails: GUARDRAILS,
      gate_unlocked: gatewayState.gate_unlocked,
      active_session: gatewayState.active_session,
      audit_length: gatewayState.audit_chain.length,
      latest_hash: gatewayState.audit_chain[gatewayState.audit_chain.length - 1]?.hash || GENESIS_SEED
    });
  }

  if (req.method === "GET" && url.pathname === "/api/qr/audit") {
    return sendJson(res, 200, {
      ok: true,
      genesis_seed: GENESIS_SEED,
      audit_chain: gatewayState.audit_chain
    });
  }

  if (req.method === "POST" && url.pathname === "/api/qr/register") {
    try {
      const body = await readJsonBody(req);
      const cfg = body.config || {};
      const handle = sanitizeHandle(cfg.handle);
      const passLevel = String(cfg.passLevel || "ARCHITECT_STEWARD|T4").split("|")[0];
      const district = String(cfg.district || "JHB-SANDTON-CORE");
      const endpoint = String(cfg.endpoint || "MOBILE-TABLET-IOS-ANDROID");
      const speechMode = cfg.speechMode === "AUTO_NPC" ? "AUTO_NPC" : "PLAYER_DECIDED";
      const lang = String(cfg.language || "en-ZA");
      const factionStep = Math.min(20, Math.max(1, Number(cfg.factionStep || 1)));
      const capability = String(cfg.capability || "FULL_3D_BAY_AUDIT");

      const digest = fnv1aHex(JSON.stringify({ handle, passLevel, district, endpoint, speechMode, lang, factionStep, capability }));
      const nonce = crypto.randomBytes(3).toString("hex").toUpperCase();
      const token = `QW6-8787-${digest.toUpperCase()}-${nonce}`;

      gatewayState.latest_config = {
        handle,
        passLevel,
        district,
        endpoint,
        speechMode,
        language: lang,
        factionStep,
        capability
      };
      gatewayState.gate_unlocked = true;
      gatewayState.active_session = {
        token,
        issued_at: new Date().toISOString(),
        handle,
        pass_level: passLevel,
        district,
        endpoint,
        speech_mode: speechMode,
        lang,
        faction_step: factionStep,
        faction_leader: `SA-${String(factionStep).padStart(2, "0")}`,
        capability,
        ...GUARDRAILS
      };

      const entry = appendGatewayAudit(
        "GATEWAY_8787_REGISTER_UNLOCK",
        `token=${token} | handle=${handle} | step=${factionStep} | speech=${speechMode}`
      );
      broadcastSse("qr_update", { gate_unlocked: true, session: gatewayState.active_session, audit: entry });

      return sendJson(res, 200, {
        ok: true,
        guardrails: GUARDRAILS,
        gate_unlocked: true,
        session: gatewayState.active_session,
        audit: entry
      });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err.message || "Invalid JSON body" });
    }
  }

  if (req.method === "POST" && url.pathname === "/api/qr/lock") {
    gatewayState.gate_unlocked = false;
    const entry = appendGatewayAudit("GATEWAY_8787_GATE_LOCKED", "Session gate locked via gateway");
    broadcastSse("qr_update", { gate_unlocked: false, audit: entry });
    return sendJson(res, 200, { ok: true, gate_unlocked: false, audit: entry });
  }

  if (req.method === "POST" && url.pathname === "/api/qr/reset") {
    gatewayState.gate_unlocked = false;
    gatewayState.active_session = null;
    gatewayState.latest_config = null;
    const entry = appendGatewayAudit("GATEWAY_8787_HUB_RESET", "Reset One Master QR state to v6.0.0-demo1 defaults");
    broadcastSse("qr_update", { gate_unlocked: false, session: null, audit: entry });
    return sendJson(res, 200, { ok: true, gate_unlocked: false, session: null, audit: entry });
  }

  return sendJson(res, 404, { ok: false, error: "Not Found" });
});

server.listen(PORT, HOST, () => {
  console.log(`[QW6-8787] One Master QR Gateway listening on http://127.0.0.1:${PORT} (v6.0.0-demo1, non-settlement locked)`);
}); 
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Quebec World V6 — QR, Social, Print Cards &amp; 8787 Bridge Entry (v6.0.0-demo1)</title>
  <meta name="description" content="Quebec World V6 (v6.0.0-demo1) single-QR, social, printable cards &amp; port 8787 entry hub for Entity K2026244798. Operating demo only; non-settlement locked." />
  <meta property="og:title" content="Quebec World V6 — One Master QR Entry" />
  <meta property="og:description" content="Launch your zero-PII v6.0.0-demo1 session, choose speech mode &amp; SADC audio language, share on social media, print store/tent cards, and sync with port 8787." />
  <meta property="og:type" content="website" />
  <style>
    :root {
      --bg: #050b14;
      --card: #0c1627;
      --card-2: #122038;
      --border: #233a5c;
      --text: #f1f5f9;
      --muted: #94a3b8;
      --gold: #d6b36a;
      --gold-bg: rgba(214, 179, 106, 0.14);
      --cyan: #38bdf8;
      --cyan-bg: rgba(56, 189, 248, 0.14);
      --emerald: #34d399;
      --emerald-bg: rgba(52, 211, 153, 0.14);
      --mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      --sans: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }

    * { box-sizing: border-box; }

    body {
      margin: 0;
      padding: 0;
      min-height: 100dvh;
      background:
        radial-gradient(circle at 15% 5%, rgba(56, 189, 248, 0.12), transparent 40%),
        radial-gradient(circle at 85% 12%, rgba(214, 179, 106, 0.12), transparent 42%),
        var(--bg);
      color: var(--text);
      font-family: var(--sans);
      line-height: 1.45;
    }

    .mono { font-family: var(--mono); }

    .wrap {
      max-width: 680px;
      margin: 0 auto;
      padding: 16px 14px 48px;
    }

    .card {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 16px;
      margin-bottom: 14px;
      box-shadow: 0 14px 34px rgba(0, 0, 0, 0.42);
    }

    .top-head {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .logo {
      width: 46px;
      height: 46px;
      border-radius: 12px;
      background: linear-gradient(135deg, rgba(214, 179, 106, 0.25), rgba(56, 189, 248, 0.22));
      border: 1px solid rgba(214, 179, 106, 0.5);
      display: grid;
      place-items: center;
      font-weight: 800;
      color: var(--gold);
      font-size: 15px;
      flex-shrink: 0;
    }

    h1 {
      margin: 0;
      font-size: 17px;
      font-weight: 800;
      letter-spacing: 0.01em;
    }

    h2 {
      margin: 0 0 10px;
      font-size: 14px;
      font-weight: 700;
      color: var(--gold);
    }

    .muted {
      color: var(--muted);
      font-size: 12px;
    }

    .tags {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 10px;
    }

    .tag {
      font-family: var(--mono);
      font-size: 10.5px;
      padding: 3px 8px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--card-2);
      color: var(--cyan);
    }

    .tag.gold {
      color: var(--gold);
      background: var(--gold-bg);
      border-color: rgba(214, 179, 106, 0.45);
    }

    .tag.green {
      color: var(--emerald);
      background: var(--emerald-bg);
      border-color: rgba(52, 211, 153, 0.45);
    }

    .grid-2 {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }

    @media (max-width: 520px) {
      .grid-2 { grid-template-columns: 1fr; }
    }

    label {
      display: block;
      font-size: 11px;
      font-weight: 600;
      color: #cbd5e1;
      margin-bottom: 4px;
    }

    input, select, textarea {
      width: 100%;
      background: var(--bg);
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 9px 10px;
      font-size: 13px;
      font-family: inherit;
    }

    textarea {
      font-family: var(--mono);
      font-size: 11.5px;
      min-height: 76px;
      resize: vertical;
    }

    .qr-center {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 10px;
    }

    .qr-box {
      background: #ffffff;
      padding: 10px;
      border-radius: 12px;
      border: 3px solid var(--gold);
    }

    canvas {
      display: block;
      image-rendering: pixelated;
    }

    .btn-row {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 10px;
    }

    button, a.btn-link {
      appearance: none;
      text-decoration: none;
      font-family: inherit;
      font-size: 12.5px;
      font-weight: 600;
      border-radius: 10px;
      padding: 9px 12px;
      border: 1px solid var(--border);
      background: var(--card-2);
      color: var(--text);
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
    }

    button:hover, a.btn-link:hover {
      border-color: var(--gold);
    }

    .btn-primary {
      background: linear-gradient(135deg, #d6b36a, #b48836);
      color: #070d18;
      border-color: #e6c684;
      font-weight: 800;
    }

    .btn-cyan {
      background: var(--cyan-bg);
      border-color: rgba(56, 189, 248, 0.45);
      color: #7dd3fc;
    }

    .btn-emerald {
      background: var(--emerald-bg);
      border-color: rgba(52, 211, 153, 0.55);
      color: #6ee7b7;
      font-weight: 700;
    }

    .share-url {
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 8px 10px;
      font-family: var(--mono);
      font-size: 11px;
      color: var(--cyan);
      word-break: break-all;
      margin-top: 8px;
    }

    .print-sheet {
      display: none;
    }

    .toast {
      position: fixed;
      bottom: 14px;
      left: 50%;
      transform: translateX(-50%) translateY(10px);
      background: var(--card-2);
      border: 1px solid var(--gold);
      color: var(--text);
      padding: 9px 14px;
      border-radius: 999px;
      font-family: var(--mono);
      font-size: 11.5px;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.2s ease, transform 0.2s ease;
      z-index: 99;
    }

    .toast.show {
      opacity: 1;
      transform: translateX(-50%) translateY(0);
    }

    @media print {
      body {
        background: #ffffff !important;
        color: #0f172a !important;
      }
      .no-print, .toast {
        display: none !important;
      }
      .print-sheet {
        display: block !important;
        padding: 8mm;
      }
      .print-6up {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 6mm;
      }
      .print-card {
        border: 1.5px solid #1e293b;
        border-radius: 8px;
        padding: 6mm;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 4mm;
        break-inside: avoid;
      }
      .print-tent {
        margin-top: 8mm;
        border: 2px dashed #334155;
        border-radius: 10px;
        padding: 8mm;
        text-align: center;
        break-inside: avoid;
      }
      .print-tent-grid {
        display: grid;
        grid-template-columns: 1fr auto;
        gap: 6mm;
        align-items: center;
        margin-top: 4mm;
        text-align: left;
      }
      .print-title {
        font-size: 13px;
        font-weight: 800;
        color: #0f172a;
      }
      .print-meta {
        font-family: var(--mono);
        font-size: 9.5px;
        color: #334155;
        margin-top: 2px;
      }
    }
  </style>
</head>
<body>
  <main class="wrap no-print">
    <!-- HEADER & GUARDRAILS -->
    <section class="card">
      <div class="top-head">
        <div class="logo">QW6</div>
        <div>
          <h1>QUEBEC WORLD V6 — QR &amp; SOCIAL ENTRY</h1>
          <div class="muted">
            <span class="mono">v6.0.0-demo1</span> • Entity <strong class="mono">K2026244798</strong> • CEO Architecture &amp; 3D
          </div>
        </div>
      </div>

      <div class="tags">
        <span class="tag gold">operating_demo: true</span>
        <span class="tag">DISABLED_NON_SETTLEMENT: true</span>
        <span class="tag">SETTLEMENT_REMOVED: true</span>
        <span class="tag">manual_review_required: true</span>
        <span class="tag green">0 QBC FLOOR RENT</span>
        <span class="tag">ZERO-PII</span>
        <span id="gatewayStatusTag" class="tag mono">8787: OFFLINE FALLBACK</span>
      </div>
    </section>

    <!-- QUICK SESSION CONFIG -->
    <section class="card">
      <h2>1. Session Pass &amp; Hub Config</h2>
      <div class="grid-2">
        <div>
          <label for="handleInput">Citizen / Tester Alias</label>
          <input id="handleInput" type="text" maxlength="32" value="QW6-SOCIAL-01" />
        </div>

        <div>
          <label for="passSelect">Pass Tier</label>
          <select id="passSelect">
            <option value="GUEST_VISITOR">GUEST_VISITOR (Tier 1)</option>
            <option value="CITIZEN_RESIDENT">CITIZEN_RESIDENT (Tier 2)</option>
            <option value="RESEARCH_SANDBOX" selected>RESEARCH_SANDBOX (Tier 3)</option>
            <option value="ARCHITECT_STEWARD">ARCHITECT_STEWARD (Tier 4)</option>
          </select>
        </div>

        <div>
          <label for="districtSelect">District / Hub</label>
          <select id="districtSelect">
            <option value="JHB-SANDTON-CORE" selected>Johannesburg — Sandton Core</option>
            <option value="JHB-CBD-TOWERS">Johannesburg — CBD Towers</option>
            <option value="CPT-WATERFRONT-SOLAR">Cape Town — Waterfront &amp; Solar Atoll</option>
            <option value="DBN-COASTAL-MARINE">Durban — Coastal &amp; Marine Hub</option>
            <option value="RD-OCEANSORT-RIVERGUARD">R&amp;D Lab — OceanSort AI-01 / RiverGuard AI</option>
          </select>
        </div>

        <div>
          <label for="speechSelect">NPC Speech Mode</label>
          <select id="speechSelect">
            <option value="PLAYER_DECIDED" selected>PLAYER_DECIDED (On-Demand)</option>
            <option value="AUTO_NPC">AUTO_NPC (Auto Speak)</option>
          </select>
        </div>

        <div>
          <label for="langSelect">Audio Reply Language</label>
          <select id="langSelect">
            <option value="en-ZA" selected>English (en-ZA)</option>
            <option value="zu-ZA">isiZulu (zu-ZA)</option>
            <option value="xh-ZA">isiXhosa (xh-ZA)</option>
            <option value="st-ZA">Sesotho (st-ZA)</option>
            <option value="tn-ZA">Setswana (tn-ZA)</option>
            <option value="af-ZA">Afrikaans (af-ZA)</option>
            <option value="sw-KE">kiSwahili (sw-KE)</option>
            <option value="pt-PT">Portuguese (pt-PT)</option>
            <option value="fr-FR">French (fr-FR)</option>
          </select>
        </div>

        <div>
          <label for="factionSelect">Faction Step (SA-01..SA-20)</label>
          <select id="factionSelect"></select>
        </div>
      </div>

      <div style="margin-top:10px;">
        <label for="gatewayUrlInput">Optional Local / LAN Node.js Gateway (Port 8787)</label>
        <input id="gatewayUrlInput" type="text" value="http://127.0.0.1:8787" class="mono" />
      </div>

      <div class="btn-row">
        <button id="btnActivatePass" type="button" class="btn-primary">Activate &amp; Sync Pass</button>
        <a id="linkOpen3dHub" href="https://vumilegabelana-droid.github.io/Quebec-World-V6/" class="btn-link btn-emerald" target="_blank" rel="noopener noreferrer">Open in Full 3D Hub</a>
        <button id="btnCopyUrl" type="button" class="btn-cyan">Copy Shareable Link</button>
        <button id="btnDownloadQr" type="button">Download QR PNG</button>
        <button id="btnExportJsonAudit" type="button">JSON / Audit Export</button>
        <button id="btnPrintCards" type="button">Print 6-Up &amp; Tent Cards</button>
      </div>

      <div id="passStatus" class="muted" style="margin-top:8px;">
        Ready in zero-PII operating demo mode (non-settlement locked).
      </div>
    </section>

    <!-- LIVE QR MATRIX FOR THIS SHARE LINK -->
    <section class="card">
      <h2>2. Live QR Matrix for Current Link</h2>
      <div class="qr-center">
        <div class="qr-box">
          <canvas id="qrCanvas" width="196" height="196" aria-label="Quebec World V6 QR Code"></canvas>
        </div>
        <div id="fnvBadge" class="tag gold mono">FNV-1a: 00000000</div>
        <div id="shareUrlBox" class="share-url" style="width:100%; text-align:left;"></div>
      </div>
    </section>

    <!-- SOCIAL MEDIA SHARE & CAPTION -->
    <section class="card">
      <h2>3. Share on Social Media</h2>
      <label for="socialCaption">Post Caption</label>
      <textarea id="socialCaption"></textarea>

      <div class="btn-row">
        <button id="btnNativeShare" type="button" class="btn-primary">Share via Device</button>
        <a id="linkWhatsApp" class="btn-link btn-cyan" target="_blank" rel="noopener noreferrer">WhatsApp</a>
        <a id="linkX" class="btn-link" target="_blank" rel="noopener noreferrer">X / Post</a>
        <a id="linkFacebook" class="btn-link" target="_blank" rel="noopener noreferrer">Facebook</a>
        <a id="linkLinkedIn" class="btn-link" target="_blank" rel="noopener noreferrer">LinkedIn</a>
        <a id="linkTelegram" class="btn-link" target="_blank" rel="noopener noreferrer">Telegram</a>
        <button id="btnCopyCaption" type="button">Copy Caption + Link</button>
      </div>
    </section>
  </main>

  <!-- PRINTABLE 6-UP CARDS & COUNTER TENT CARD -->
  <section class="print-sheet" aria-hidden="true">
    <div id="print6UpGrid" class="print-6up"></div>
    <div id="printTentCard" class="print-tent"></div>
  </section>

  <div id="toast" class="toast" role="status" aria-live="polite"></div>

  <script>
    (function () {
      "use strict";

      const STORAGE_KEY = "QW6_QR_SOCIAL_ENTRY_V6_0_0_DEMO1";
      const AUDIT_STORAGE_KEY = "QW6_QR_SOCIAL_AUDIT_CHAIN_V6_0_0_DEMO1";
      const GENESIS_SEED = "0x811c9dc5";
      const FULL_3D_HUB_BASE = "https://vumilegabelana-droid.github.io/Quebec-World-V6/";

      function fnv1aHex(str) {
        let h = 0x811c9dc5;
        for (let i = 0; i < str.length; i++) {
          h ^= str.charCodeAt(i);
          h = Math.imul(h, 0x01000193);
        }
        return (h >>> 0).toString(16).padStart(8, "0");
      }

      function cleanAlias(raw) {
        const s = String(raw || "").trim().replace(/[^A-Za-z0-9._-]/g, "").slice(0, 32);
        return s || "QW6-SOCIAL-01";
      }

      function cleanGatewayBase(raw) {
        const val = String(raw || "").trim().replace(/\/+$/, "");
        return val || "http://127.0.0.1:8787";
      }

      function toast(msg) {
        const el = document.getElementById("toast");
        el.textContent = msg;
        el.classList.add("show");
        clearTimeout(toast._t);
        toast._t = setTimeout(() => el.classList.remove("show"), 2200);
      }

      function loadAuditChain() {
        try {
          const raw = localStorage.getItem(AUDIT_STORAGE_KEY);
          const parsed = raw ? JSON.parse(raw) : null;
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed;
          }
        } catch (_e) {}
        return [
          {
            seq: 1,
            ts: new Date().toISOString(),
            type: "QR_SOCIAL_ENTRY_GENESIS",
            detail: "Initialized v6.0.0-demo1 zero-PII QR & Social entry audit chain",
            prevHash: GENESIS_SEED,
            hash: fnv1aHex(`${GENESIS_SEED}|1|QR_SOCIAL_ENTRY_GENESIS|v6.0.0-demo1`)
          }
        ];
      }

      let auditChain = loadAuditChain();

      function saveAuditChain() {
        try {
          localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(auditChain.slice(-200)));
        } catch (_e) {}
      }

      function appendAuditEvent(type, detail) {
        const prev = auditChain[auditChain.length - 1];
        const prevHash = prev ? prev.hash : GENESIS_SEED;
        const seq = (prev ? prev.seq : 0) + 1;
        const ts = new Date().toISOString();
        const hash = fnv1aHex(`${prevHash}|${seq}|${ts}|${type}|${detail}`);
        const entry = { seq, ts, type, detail, prevHash, hash };
        auditChain.push(entry);
        if (auditChain.length > 200) {
          auditChain = auditChain.slice(-200);
        }
        saveAuditChain();
        return entry;
      }

      function populateFactions() {
        const sel = document.getElementById("factionSelect");
        for (let i = 1; i <= 20; i++) {
          const code = "SA-" + String(i).padStart(2, "0");
          const opt = document.createElement("option");
          opt.value = String(i);
          opt.textContent = `Step ${String(i).padStart(2, "0")} • ${code}`;
          if (i === 5) opt.selected = true;
          sel.appendChild(opt);
        }
      }

      function readIncomingParams() {
        const url = new URL(window.location.href);
        const qParam = url.searchParams.get("qw6_qr");
        const hashRaw = window.location.hash && window.location.hash.startsWith("#qw6=")
          ? window.location.hash.slice(5)
          : "";
        const encoded = qParam || hashRaw;
        if (!encoded) return null;

        try {
          const jsonStr = decodeURIComponent(escape(atob(decodeURIComponent(encoded))));
          const obj = JSON.parse(jsonStr);
          if (!obj || typeof obj !== "object") return null;
          return {
            handle: cleanAlias(obj.handle),
            pass_level: String(obj.pass_level || "RESEARCH_SANDBOX"),
            district: String(obj.district || "JHB-SANDTON-CORE"),
            speech_mode: obj.speech_mode === "AUTO_NPC" ? "AUTO_NPC" : "PLAYER_DECIDED",
            lang: String(obj.lang || "en-ZA"),
            faction_step: Math.min(20, Math.max(1, Number(obj.faction_step || 5)))
          };
        } catch (_e) {
          return null;
        }
      }

      function getFormConfig() {
        return {
          v: "v6.0.0-demo1",
          entity: "K2026244798",
          operating_demo: true,
          DISABLED_NON_SETTLEMENT: true,
          SETTLEMENT_REMOVED: true,
          manual_review_required: true,
          rent_qbc_floor: 0,
          handle: cleanAlias(document.getElementById("handleInput").value),
          pass_level: document.getElementById("passSelect").value,
          district: document.getElementById("districtSelect").value,
          speech_mode: document.getElementById("speechSelect").value,
          lang: document.getElementById("langSelect").value,
          faction_step: Number(document.getElementById("factionSelect").value)
        };
      }

      function encodeConfigPayload(cfg) {
        const json = JSON.stringify(cfg);
        const checksum = fnv1aHex(json);
        const encoded = encodeURIComponent(btoa(unescape(encodeURIComponent(json))));
        return { json, checksum, encoded };
      }

      function buildShareableUrl(cfg) {
        const { checksum, encoded } = encodeConfigPayload(cfg);
        const base = `${window.location.origin}${window.location.pathname}`;
        const originBase = base.startsWith("http")
          ? base
          : "https://vumilegabelana-droid.github.io/Quebec-World-V6/qw6-qr-social-entry.html";
        return {
          url: `${originBase}?qw6_qr=${encoded}&fnv1a=${checksum}#qw6=${encoded}`,
          checksum
        };
      }

      function buildFull3dHubUrl(cfg) {
        const { checksum, encoded } = encodeConfigPayload(cfg);
        const sep = FULL_3D_HUB_BASE.includes("?") ? "&" : "?";
        return `${FULL_3D_HUB_BASE}${sep}qw6_qr=${encoded}&fnv1a=${checksum}#qw6=${encoded}`;
      }

      function drawQr(canvas, text) {
        const ctx = canvas.getContext("2d");
        const size = 27;
        const cell = Math.floor(canvas.width / size);
        const pad = Math.floor((canvas.width - cell * size) / 2);

        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const grid = Array.from({ length: size }, () => Array(size).fill(0));
        const fixed = Array.from({ length: size }, () => Array(size).fill(false));

        function finder(r0, c0) {
          for (let r = -1; r <= 7; r++) {
            for (let c = -1; c <= 7; c++) {
              const rr = r0 + r;
              const cc = c0 + c;
              if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
              fixed[rr][cc] = true;
              const border = r === 0 || r === 6 || c === 0 || c === 6;
              const center = r >= 2 && r <= 4 && c >= 2 && c <= 4;
              grid[rr][cc] = (border || center) ? 1 : 0;
            }
          }
        }

        finder(0, 0);
        finder(0, size - 7);
        finder(size - 7, 0);

        for (let i = 8; i < size - 8; i++) {
          fixed[6][i] = fixed[i][6] = true;
          grid[6][i] = grid[i][6] = (i % 2 === 0) ? 1 : 0;
        }

        const sig = fnv1aHex(text) + fnv1aHex(text.split("").reverse().join(""));
        const bits = [];
        for (let i = 0; i < text.length; i++) {
          const ch = text.charCodeAt(i);
          for (let b = 7; b >= 0; b--) bits.push((ch >> b) & 1);
        }
        for (let i = 0; i < sig.length; i++) {
          const n = parseInt(sig[i], 16);
          for (let b = 3; b >= 0; b--) bits.push((n >> b) & 1);
        }

        let k = 0;
        for (let r = 0; r < size; r++) {
          for (let c = 0; c < size; c++) {
            if (fixed[r][c]) continue;
            const bit = bits.length ? bits[k % bits.length] : 0;
            k++;
            grid[r][c] = bit ^ (((r + c) % 2 === 0) ? 1 : 0);
          }
        }

        ctx.fillStyle = "#050b14";
        for (let r = 0; r < size; r++) {
          for (let c = 0; c < size; c++) {
            if (grid[r][c]) {
              ctx.fillRect(pad + c * cell, pad + r * cell, cell, cell);
            }
          }
        }
      }

      function renderPrintSheets(cfg, shareUrl, checksum) {
        const saCode = "SA-" + String(cfg.faction_step).padStart(2, "0");
        const gridEl = document.getElementById("print6UpGrid");
        const tentEl = document.getElementById("printTentCard");
        gridEl.innerHTML = "";

        for (let i = 1; i <= 6; i++) {
          const card = document.createElement("div");
          card.className = "print-card";

          const info = document.createElement("div");
          const title = document.createElement("div");
          title.className = "print-title";
          title.textContent = `Quebec World V6 • Card #${i}`;

          const meta = document.createElement("div");
          meta.className = "print-meta";
          meta.textContent = `K2026244798 | v6.0.0-demo1 | ${cfg.district} | ${saCode} | ${cfg.speech_mode} | ${cfg.lang} | FNV-1a:${checksum} | DEMO ONLY`;

          info.appendChild(title);
          info.appendChild(meta);

          const miniCanvas = document.createElement("canvas");
          miniCanvas.width = 72;
          miniCanvas.height = 72;
          drawQr(miniCanvas, shareUrl);

          card.appendChild(info);
          card.appendChild(miniCanvas);
          gridEl.appendChild(card);
        }

        tentEl.innerHTML = "";
        const tentHead = document.createElement("div");
        tentHead.className = "print-title";
        tentHead.textContent = "COUNTER TENT CARD — QUEBEC WORLD V6 (v6.0.0-demo1)";

        const tentSub = document.createElement("div");
        tentSub.className = "print-meta";
        tentSub.textContent = "Entity K2026244798 • Operating Demo Only • Non-Settlement Locked • 0 QBC Floor Rent • Zero-PII";

        const tentSplit = document.createElement("div");
        tentSplit.className = "print-tent-grid";

        const tentDetails = document.createElement("div");
        tentDetails.className = "print-meta";
        tentDetails.textContent = `Handle: ${cfg.handle} | Pass: ${cfg.pass_level} | Hub: ${cfg.district} | Faction: ${saCode} | Speech: ${cfg.speech_mode} | Lang: ${cfg.lang} | FNV-1a: ${checksum}`;

        const tentCanvas = document.createElement("canvas");
        tentCanvas.width = 112;
        tentCanvas.height = 112;
        drawQr(tentCanvas, shareUrl);

        tentSplit.appendChild(tentDetails);
        tentSplit.appendChild(tentCanvas);
        tentEl.appendChild(tentHead);
        tentEl.appendChild(tentSub);
        tentEl.appendChild(tentSplit);
      }

      function updateSocialLinks(cfg, shareUrl) {
        const saCode = "SA-" + String(cfg.faction_step).padStart(2, "0");
        const captionEl = document.getElementById("socialCaption");
        const defaultText = `Quebec World V6 (v6.0.0-demo1 • Operating Demo) — ${cfg.district} | ${saCode} | ${cfg.speech_mode} | ${cfg.lang}. Zero-PII non-settlement demo.`;
        if (!captionEl.dataset.userEdited) {
          captionEl.value = defaultText;
        }
        const text = captionEl.value.trim() || defaultText;
        const encUrl = encodeURIComponent(shareUrl);
        const encText = encodeURIComponent(text);

        document.getElementById("linkWhatsApp").href = `https://wa.me/?text=${encodeURIComponent(text + " " + shareUrl)}`;
        document.getElementById("linkX").href = `https://twitter.com/intent/tweet?text=${encText}&url=${encUrl}`;
        document.getElementById("linkFacebook").href = `https://www.facebook.com/sharer/sharer.php?u=${encUrl}`;
        document.getElementById("linkLinkedIn").href = `https://www.linkedin.com/sharing/share-offsite/?url=${encUrl}`;
        document.getElementById("linkTelegram").href = `https://t.me/share/url?url=${encUrl}&text=${encText}`;
      }

      function setGatewayTag(label, ok) {
        const el = document.getElementById("gatewayStatusTag");
        if (!el) return;
        el.textContent = label;
        el.className = ok ? "tag green mono" : "tag mono";
      }

      async function pingGateway8787() {
        const base = cleanGatewayBase(document.getElementById("gatewayUrlInput").value);
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), 900);
        try {
          const r = await fetch(`${base}/health`, { signal: ctrl.signal });
          clearTimeout(t);
          if (!r.ok) {
            setGatewayTag("8787: OFFLINE FALLBACK", false);
            return false;
          }
          setGatewayTag("8787: ONLINE", true);
          return true;
        } catch (_e) {
          clearTimeout(t);
          setGatewayTag("8787: OFFLINE FALLBACK", false);
          return false;
        }
      }

      async function tryRegisterGateway8787(cfg) {
        const base = cleanGatewayBase(document.getElementById("gatewayUrlInput").value);
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), 1100);
        try {
          const r = await fetch(`${base}/api/qr/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              config: {
                handle: cfg.handle,
                passLevel: cfg.pass_level,
                district: cfg.district,
                endpoint: "QR-SOCIAL-ENTRY",
                speechMode: cfg.speech_mode,
                language: cfg.lang,
                factionStep: cfg.faction_step,
                capability: "QR_SOCIAL_DEMO_ENTRY"
              }
            }),
            signal: ctrl.signal
          });
          clearTimeout(t);
          if (!r.ok) return null;
          return await r.json();
        } catch (_e) {
          clearTimeout(t);
          return null;
        }
      }

      async function tryFetchGatewayAudit8787() {
        const base = cleanGatewayBase(document.getElementById("gatewayUrlInput").value);
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), 1100);
        try {
          const r = await fetch(`${base}/api/qr/audit`, { signal: ctrl.signal });
          clearTimeout(t);
          if (!r.ok) return null;
          return await r.json();
        } catch (_e) {
          clearTimeout(t);
          return null;
        }
      }

      function refresh() {
        const cfg = getFormConfig();
        const { url, checksum } = buildShareableUrl(cfg);
        document.getElementById("linkOpen3dHub").href = buildFull3dHubUrl(cfg);
        document.getElementById("fnvBadge").textContent = `FNV-1a: ${checksum}`;
        document.getElementById("shareUrlBox").textContent = url;
        drawQr(document.getElementById("qrCanvas"), url);
        renderPrintSheets(cfg, url, checksum);
        updateSocialLinks(cfg, url);
      }

      function copyText(str, msg) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(str).then(() => toast(msg), () => toast("Copied"));
        } else {
          toast("Select & copy from box");
        }
      }

      populateFactions();

      const incoming = readIncomingParams();
      if (incoming) {
        document.getElementById("handleInput").value = incoming.handle;
        document.getElementById("passSelect").value = incoming.pass_level;
        document.getElementById("districtSelect").value = incoming.district;
        document.getElementById("speechSelect").value = incoming.speech_mode;
        document.getElementById("langSelect").value = incoming.lang;
        document.getElementById("factionSelect").value = String(incoming.faction_step);
        document.getElementById("passStatus").textContent = `Hydrated from QR/link for ${incoming.handle} (${incoming.district}).`;
        appendAuditEvent("QR_LINK_HYDRATED", `handle=${incoming.handle} | district=${incoming.district} | step=${incoming.faction_step}`);
      }

      ["handleInput", "passSelect", "districtSelect", "speechSelect", "langSelect", "factionSelect"].forEach((id) => {
        document.getElementById(id).addEventListener("change", refresh);
      });

      document.getElementById("gatewayUrlInput").addEventListener("change", () => {
        pingGateway8787();
      });

      document.getElementById("socialCaption").addEventListener("input", function () {
        this.dataset.userEdited = "1";
        const { url } = buildShareableUrl(getFormConfig());
        updateSocialLinks(getFormConfig(), url);
      });

      document.getElementById("btnActivatePass").addEventListener("click", async () => {
        const cfg = getFormConfig();
        const { checksum } = buildShareableUrl(cfg);
        const localPass = {
          pass_id: `QW6-PASS-${checksum.toUpperCase()}`,
          activated_at: new Date().toISOString(),
          config: cfg
        };
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(localPass));
        } catch (_e) {}
        appendAuditEvent("DEMO_PASS_ACTIVATED", `pass=${localPass.pass_id} | handle=${cfg.handle} | step=${cfg.faction_step}`);

        const gw = await tryRegisterGateway8787(cfg);
        if (gw && gw.ok && gw.session && gw.session.token) {
          setGatewayTag("8787: SYNCED", true);
          document.getElementById("passStatus").textContent = `Active & synced with 8787: ${gw.session.token} (non-settlement locked).`;
          toast(`Synced: ${gw.session.token}`);
        } else {
          setGatewayTag("8787: OFFLINE FALLBACK", false);
          document.getElementById("passStatus").textContent = `Local demo pass active: ${localPass.pass_id} (offline fallback; non-settlement locked).`;
          toast(`Active: ${localPass.pass_id}`);
        }
      });

      document.getElementById("linkOpen3dHub").addEventListener("click", () => {
        const cfg = getFormConfig();
        const { checksum } = buildShareableUrl(cfg);
        const localPass = {
          pass_id: `QW6-PASS-${checksum.toUpperCase()}`,
          activated_at: new Date().toISOString(),
          config: cfg
        };
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(localPass));
        } catch (_e) {}
        appendAuditEvent("FULL_3D_HUB_LAUNCHED", `pass=${localPass.pass_id} | district=${cfg.district}`);
        toast("Launching Full 3D Hub with session parameters");
      });

      document.getElementById("btnCopyUrl").addEventListener("click", () => {
        const { url, checksum } = buildShareableUrl(getFormConfig());
        appendAuditEvent("QR_LINK_COPIED", `fnv1a=${checksum}`);
        copyText(url, "Shareable QR link copied");
      });

      document.getElementById("btnDownloadQr").addEventListener("click", () => {
        const { checksum } = buildShareableUrl(getFormConfig());
        const a = document.createElement("a");
        a.download = `quebec-world-v6-qr-${checksum}.png`;
        a.href = document.getElementById("qrCanvas").toDataURL("image/png");
        a.click();
        appendAuditEvent("QR_PNG_EXPORTED", `fnv1a=${checksum}`);
        toast("QR PNG downloaded");
      });

      document.getElementById("btnExportJsonAudit").addEventListener("click", async () => {
        const cfg = getFormConfig();
        const { url, checksum } = buildShareableUrl(cfg);
        const caption = document.getElementById("socialCaption").value.trim();
        appendAuditEvent("JSON_AUDIT_EXPORTED", `handle=${cfg.handle} | fnv1a=${checksum}`);

        let storedPass = null;
        try {
          const rawPass = localStorage.getItem(STORAGE_KEY);
          storedPass = rawPass ? JSON.parse(rawPass) : null;
        } catch (_e) {}

        const gwAudit = await tryFetchGatewayAudit8787();
        const exportBundle = {
          schema: "QW6-QR-SOCIAL-AUDIT-EXPORT-V1",
          exported_at: new Date().toISOString(),
          guardrails: {
            entity: "K2026244798",
            release: "v6.0.0-demo1",
            operating_demo: true,
            DISABLED_NON_SETTLEMENT: true,
            SETTLEMENT_REMOVED: true,
            manual_review_required: true,
            rent_qbc_floor: 0,
            zero_pii: true
          },
          config: cfg,
          share_url: url,
          config_fnv1a: checksum,
          social_caption: caption,
          active_local_pass: storedPass,
          local_audit_chain: {
            genesis_seed: GENESIS_SEED,
            length: auditChain.length,
            latest_hash: auditChain[auditChain.length - 1]?.hash || GENESIS_SEED,
            entries: auditChain
          },
          gateway_8787_audit: gwAudit || { reachable: false, fallback: "local_only" }
        };

        const blob = new Blob([JSON.stringify(exportBundle, null, 2)], { type: "application/json;charset=utf-8" });
        const objectUrl = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.download = `quebec-world-v6-audit-${cfg.handle}-${checksum}.json`;
        a.href = objectUrl;
        a.click();
        setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
        toast(`Exported JSON + Audit (${auditChain.length} entries)`);
      });

      document.getElementById("btnPrintCards").addEventListener("click", () => {
        const { checksum } = buildShareableUrl(getFormConfig());
        appendAuditEvent("PRINT_6UP_TENT_CARDS", `fnv1a=${checksum}`);
        window.print();
      });

      document.getElementById("btnCopyCaption").addEventListener("click", () => {
        const { url, checksum } = buildShareableUrl(getFormConfig());
        const caption = document.getElementById("socialCaption").value.trim();
        appendAuditEvent("SOCIAL_CAPTION_COPIED", `fnv1a=${checksum}`);
        copyText(`${caption}\n${url}`, "Caption + link copied");
      });

      document.getElementById("btnNativeShare").addEventListener("click", async () => {
        const { url, checksum } = buildShareableUrl(getFormConfig());
        const text = document.getElementById("socialCaption").value.trim();
        appendAuditEvent("NATIVE_SHARE_TRIGGERED", `fnv1a=${checksum}`);
        if (navigator.share) {
          try {
            await navigator.share({
              title: "Quebec World V6 — One Master QR Entry",
              text,
              url
            });
            toast("Shared");
          } catch (_e) {
            toast("Share cancelled");
          }
        } else {
          copyText(`${text}\n${url}`, "Share sheet unavailable — copied caption + link");
        }
      });

      refresh();
      pingGateway8787();
    })();
  </script>
</body>
</html>
