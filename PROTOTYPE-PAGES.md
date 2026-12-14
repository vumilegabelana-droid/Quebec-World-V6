<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Quebec World V6 — Prototype Hub (v6.0.0-demo1)</title>
  <style>
    :root {
      --bg: #070b14;
      --panel: #0f172a;
      --panel-2: #111c33;
      --border: #243452;
      --text: #e2e8f0;
      --muted: #94a3b8;
      --accent: #38bdf8;
      --accent-2: #22c55e;
      --warn: #f59e0b;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.45;
    }
    .guardrail-bar {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      padding: 8px 14px;
      background: #10192d;
      border-bottom: 1px solid var(--border);
      font-size: 0.82rem;
    }
    .badges { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
    .badge {
      padding: 2px 8px;
      border-radius: 999px;
      border: 1px solid #2e4369;
      background: #09101e;
      color: #cbd5e1;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.75rem;
    }
    .badge.ok { border-color: rgba(34, 197, 94, 0.45); color: #86efac; }
    .badge.sim { border-color: rgba(245, 158, 11, 0.45); color: #fcd34d; }
    .top-nav {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      padding: 10px 14px;
      background: var(--panel);
      border-bottom: 1px solid var(--border);
    }
    .top-nav a {
      color: var(--accent);
      text-decoration: none;
      font-size: 0.85rem;
      padding: 4px 8px;
      border-radius: 6px;
      background: rgba(56, 189, 248, 0.08);
      border: 1px solid rgba(56, 189, 248, 0.25);
    }
    .top-nav a:hover { background: rgba(56, 189, 248, 0.18); }
    .layout {
      display: grid;
      grid-template-columns: minmax(0, 1.6fr) minmax(300px, 1fr);
      gap: 14px;
      padding: 14px;
      max-width: 1440px;
      margin: 0 auto;
    }
    @media (max-width: 900px) {
      .layout { grid-template-columns: 1fr; }
    }
    .card {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 12px;
    }
    .viewport-wrap {
      position: relative;
      height: 440px;
      border-radius: 8px;
      overflow: hidden;
      border: 1px solid var(--border);
      background: #04070e;
    }
    #qw6-canvas { width: 100%; height: 100%; display: block; }
    .hud-overlay {
      position: absolute;
      top: 10px;
      left: 10px;
      right: 10px;
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 8px;
      pointer-events: none;
    }
    .hud-pill {
      pointer-events: auto;
      background: rgba(7, 11, 20, 0.82);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 6px 10px;
      font-size: 0.78rem;
    }
    .controls-row {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 10px;
      align-items: center;
    }
    select, button {
      background: var(--panel-2);
      color: var(--text);
      border: 1px solid #32486e;
      border-radius: 7px;
      padding: 7px 11px;
      font-size: 0.85rem;
      cursor: pointer;
    }
    button.primary {
      background: rgba(56, 189, 248, 0.16);
      border-color: var(--accent);
      color: #bae6fd;
      font-weight: 600;
    }
    .stack { display: flex; flex-direction: column; gap: 12px; }
    h1 { margin: 0 0 4px; font-size: 1.15rem; }
    h2 { margin: 0 0 8px; font-size: 0.98rem; color: #f8fafc; }
    .muted { color: var(--muted); font-size: 0.82rem; }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.78rem; }
    pre {
      margin: 8px 0 0;
      padding: 10px;
      border-radius: 8px;
      background: #060911;
      border: 1px solid #1e2d47;
      color: #cbd5e1;
      font-size: 0.76rem;
      max-height: 210px;
      overflow: auto;
      white-space: pre-wrap;
      word-break: break-word;
    }
    .link-out {
      display: inline-block;
      margin-top: 8px;
      color: var(--accent-2);
      font-size: 0.82rem;
      word-break: break-all;
    }
  </style>
</head>
<body>
  <header class="guardrail-bar">
    <div class="badges">
      <span class="badge ok">Entity: K2026244798</span>
      <span class="badge">Release: v6.0.0-demo1</span>
      <span class="badge sim">operating_demo: true</span>
      <span class="badge sim">DISABLED_NON_SETTLEMENT: true</span>
    </div>
    <div class="mono" id="sast-clock">SAST: --:--:--</div>
  </header>

  <nav class="top-nav" aria-label="Prototype Navigation">
    <a href="./index.html#home">Home</a>
    <a href="./index.html#founder">Founder</a>
    <a href="./index.html#qr">QR Hub</a>
    <a href="./unified-dashboard-demo.html">Unified Dashboard</a>
    <a href="./full-world-prototype.html">Full-World Prototype</a>
    <a href="./qw6-qr-social-entry.html">QR &amp; Social Entry</a>
    <a href="./founder-mobile.html">Founder Mobile OS</a>
    <a href="./world-3d.html">3D World</a>
    <a href="./district-3d-viewport.html">District 3D</a>
    <a href="./smart-tv-multi-transport-stereo.html">Smart TV Stereo</a>
  </nav>

  <main class="layout">
    <section class="card">
      <h1>Quebec World V6 — Interactive Prototype Viewport</h1>
      <p class="muted">
        Browser-only non-settlement simulation (<code>simulation_only: true</code>, <code>real_financial_data: false</code>).
        Drag to orbit, click a district/island beacon to focus, or drag/scroll to cancel camera focus. Missing optional GLBs fall back to wireframe placeholders.
      </p>

      <div class="viewport-wrap">
        <canvas id="qw6-canvas"></canvas>
        <div class="hud-overlay">
          <div class="hud-pill" id="focus-readout">Focus: Jozi CBD Hub | Simulation Only</div>
          <div class="hud-pill mono" id="webgl-status">WebGL: Initializing...</div>
        </div>
      </div>

      <div class="controls-row">
        <button class="primary" id="btn-focus-cbd" type="button">Focus Jozi CBD</button>
        <button id="btn-focus-arch" type="button">Focus Archipelago</button>
        <button id="btn-diagnostics" type="button">Diagnostics</button>
        <button id="btn-wireframe-fallback" type="button">Test Wireframe Fallback</button>
      </div>
    </section>

    <aside class="stack">
      <section class="card">
        <h2>Prototype Target &amp; FNV-1a Link Builder</h2>
        <label for="targetPageSelect" class="muted">Target Prototype Page</label>
        <div class="controls-row" style="margin-top:6px;">
          <select id="targetPageSelect">
            <option value="public_3d_demo">Public 3D demo (index.html)</option>
            <option value="unified_dashboard_demo">Unified dashboard simulation (unified-dashboard-demo.html)</option>
            <option value="full_world_prototype" selected>Full-world modular prototype (full-world-prototype.html)</option>
            <option value="qr_social_entry">QR &amp; Social Entry (qw6-qr-social-entry.html)</option>
            <option value="founder_mobile">Founder Mobile OS (founder-mobile.html)</option>
            <option value="world_3d">3D World View (world-3d.html)</option>
            <option value="district_3d_viewport">District 3D Viewport (district-3d-viewport.html)</option>
            <option value="smart_tv_stereo">3D Smart TV Stereo (smart-tv-multi-transport-stereo.html)</option>
          </select>
          <button id="btn-copy-link" type="button">Copy Link</button>
        </div>
        <div class="mono" id="fnv1a-readout" style="margin-top:8px;">FNV-1a: --------</div>
        <a class="link-out mono" id="linkOpen3dHub" href="./full-world-prototype.html" target="_blank" rel="noopener">Open Full-world modular prototype</a>
      </section>

      <section class="card">
        <h2>Browser Diagnostics (<code>runBrowserCheck</code>)</h2>
        <p class="muted">Runs route, guardrails, WebGL, and service worker checks and logs a summary to console.</p>
        <pre id="diag-output">Ready. Click "Diagnostics" or run window.runBrowserCheck().</pre>
      </section>
    </aside>
  </main>

  <script type="module">
    import * as THREE from "https://unpkg.com/three@0.170.0/build/three.module.js";

    const QW6_GUARDRAILS = Object.freeze({
      entity: "K2026244798",
      release: "v6.0.0-demo1",
      operating_demo: true,
      DISABLED_NON_SETTLEMENT: true,
      simulation_only: true,
      real_financial_data: false,
      wireframe_fallback_for_missing_glb: true
    });

    const QW6_PROTOTYPE_TARGETS = Object.freeze({
      public_3d_demo: {
        id: "PUBLIC_3D_DEMO",
        label: "Public 3D demo",
        url: "https://vumilegabelana-droid.github.io/Quebec-World-V6/",
        relativePath: "./index.html"
      },
      unified_dashboard_demo: {
        id: "UNIFIED_DASHBOARD_DEMO",
        label: "Unified dashboard simulation",
        url: "https://vumilegabelana-droid.github.io/Quebec-World-V6/unified-dashboard-demo.html",
        relativePath: "./unified-dashboard-demo.html"
      },
      full_world_prototype: {
        id: "FULL_WORLD_PROTOTYPE",
        label: "Full-world modular prototype",
        url: "https://vumilegabelana-droid.github.io/Quebec-World-V6/full-world-prototype.html",
        relativePath: "./full-world-prototype.html"
      },
      qr_social_entry: {
        id: "QR_SOCIAL_ENTRY",
        label: "QR & Social Entry",
        url: "https://vumilegabelana-droid.github.io/Quebec-World-V6/qw6-qr-social-entry.html",
        relativePath: "./qw6-qr-social-entry.html"
      },
      founder_mobile: {
        id: "FOUNDER_MOBILE",
        label: "Founder Mobile OS",
        url: "https://vumilegabelana-droid.github.io/Quebec-World-V6/founder-mobile.html",
        relativePath: "./founder-mobile.html"
      },
      world_3d: {
        id: "WORLD_3D",
        label: "3D World View",
        url: "https://vumilegabelana-droid.github.io/Quebec-World-V6/world-3d.html",
        relativePath: "./world-3d.html"
      },
      district_3d_viewport: {
        id: "DISTRICT_3D_VIEWPORT",
        label: "District 3D Viewport",
        url: "https://vumilegabelana-droid.github.io/Quebec-World-V6/district-3d-viewport.html",
        relativePath: "./district-3d-viewport.html"
      },
      smart_tv_stereo: {
        id: "SMART_TV_STEREO",
        label: "3D Smart TV & Multi-Transport Stereo",
        url: "https://vumilegabelana-droid.github.io/Quebec-World-V6/smart-tv-multi-transport-stereo.html",
        relativePath: "./smart-tv-multi-transport-stereo.html"
      }
    });

    function fnv1aHex(str) {
      let hash = 0x811c9dc5;
      for (let i = 0; i < str.length; i += 1) {
        hash ^= str.charCodeAt(i);
        hash = Math.imul(hash, 0x01000193);
      }
      return (hash >>> 0).toString(16).padStart(8, "0");
    }

    function encodeBase64Utf8(jsonStr) {
      const bytes = new TextEncoder().encode(jsonStr);
      let bin = "";
      for (let i = 0; i < bytes.length; i += 1) bin += String.fromCharCode(bytes[i]);
      return btoa(bin);
    }

    function buildMasterQrTargetUrl(targetKey, cfg) {
      const target = QW6_PROTOTYPE_TARGETS[targetKey] || QW6_PROTOTYPE_TARGETS.full_world_prototype;
      const payload = { ...cfg, ...QW6_GUARDRAILS, targetId: target.id };
      const json = JSON.stringify(payload);
      const checksum = fnv1aHex(json);
      const encoded = encodeURIComponent(encodeBase64Utf8(json));
      const sep = target.url.includes("?") ? "&" : "?";
      return {
        target,
        url: `${target.url}${sep}qw6_qr=${encoded}&fnv1a=${checksum}#qw6=${encoded}`,
        checksum
      };
    }

    // Live SAST clock (UTC+2)
    const clockEl = document.getElementById("sast-clock");
    function updateSastClock() {
      const now = new Date();
      const sast = new Intl.DateTimeFormat("en-ZA", {
        timeZone: "Africa/Johannesburg",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
      }).format(now);
      clockEl.textContent = `SAST: ${sast}`;
    }
    updateSastClock();
    setInterval(updateSastClock, 1000);

    // Three.js viewport with raycast focus and user-input cancellation
    const canvas = document.getElementById("qw6-canvas");
    const webglStatusEl = document.getElementById("webgl-status");
    const focusReadoutEl = document.getElementById("focus-readout");
    let renderer = null;
    let webglAvailable = false;

    const camera = new THREE.PerspectiveCamera(50, canvas.clientWidth / Math.max(1, canvas.clientHeight), 0.1, 250);
    camera.position.set(0, 14, 24);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050913);
    scene.add(new THREE.AmbientLight(0x94a3b8, 1.1));
    const dirLight = new THREE.DirectionalLight(0x38bdf8, 1.4);
    dirLight.position.set(12, 22, 14);
    scene.add(dirLight);

    const grid = new THREE.GridHelper(44, 22, 0x1e3a5f, 0x0f1e36);
    scene.add(grid);

    const beacons = [];
    function createBeacon(name, x, y, z, colorHex, wireframeOnly = false) {
      const geo = new THREE.BoxGeometry(2.4, name.includes("CBD") ? 5.2 : 2.2, 2.4);
      const mat = wireframeOnly
        ? new THREE.MeshBasicMaterial({ color: colorHex, wireframe: true })
        : new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.4, metalness: 0.25 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, z);
      mesh.userData.label = name;
      scene.add(mesh);
      beacons.push(mesh);
      return mesh;
    }

    createBeacon("Jozi CBD Hub", -4, 2.6, 2, 0x38bdf8, false);
    createBeacon("Sandton & Glendale Node", 3, 1.8, -2, 0x22c55e, false);
    createBeacon("54+10 Archipelago Beacon", 9, 1.4, 6, 0xf59e0b, false);

    // Wireframe fallback helper for optional missing GLB assets
    function spawnOptionalGlbWithFallback(urlOrMissing, name, pos) {
      const placeholder = createBeacon(name, pos[0], pos[1], pos[2], 0x38bdf8, true);
      if (!urlOrMissing) {
        focusReadoutEl.textContent = `Focus: ${name} (Wireframe Fallback — Optional GLB Absent)`;
      }
      return placeholder;
    }

    let focusGoal = null;
    const lookAtTarget = new THREE.Vector3(-4, 2, 2);
    camera.lookAt(lookAtTarget);

    function startCameraFocus(posVec, lookVec, label) {
      focusGoal = { pos: posVec.clone(), look: lookVec.clone() };
      focusReadoutEl.textContent = `Focus: ${label} | Operating Demo`;
    }

    function cancelCameraFocus() {
      focusGoal = null;
    }

    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let yaw = 0.45;
    let pitch = 0.52;
    let radius = 26;

    function syncCameraFromOrbit() {
      const cx = lookAtTarget.x + radius * Math.cos(pitch) * Math.sin(yaw);
      const cy = Math.max(2.5, lookAtTarget.y + radius * Math.sin(pitch));
      const cz = lookAtTarget.z + radius * Math.cos(pitch) * Math.cos(yaw);
      camera.position.set(cx, cy, cz);
      camera.lookAt(lookAtTarget);
    }

    canvas.addEventListener("pointerdown", (e) => {
      cancelCameraFocus();
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    });
    window.addEventListener("pointerup", () => { isDragging = false; });
    window.addEventListener("pointermove", (e) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;
      yaw -= dx * 0.006;
      pitch = Math.min(1.25, Math.max(0.12, pitch + dy * 0.006));
      syncCameraFromOrbit();
    });
    canvas.addEventListener("wheel", (e) => {
      cancelCameraFocus();
      radius = Math.min(60, Math.max(8, radius + e.deltaY * 0.015));
      syncCameraFromOrbit();
    }, { passive: true });

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    canvas.addEventListener("click", (e) => {
      const rect = canvas.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(beacons, false);
      if (hits.length > 0) {
        const hitPos = hits[0].object.position;
        startCameraFocus(
          new THREE.Vector3(hitPos.x + 7, hitPos.y + 6, hitPos.z + 9),
          hitPos,
          hits[0].object.userData.label
        );
      }
    });

    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      webglAvailable = true;
      webglStatusEl.textContent = "WebGL: Active (Three.js 0.170.0)";
    } catch (err) {
      webglAvailable = false;
      webglStatusEl.textContent = "WebGL: Fallback Mode";
    }

    function resizeViewport() {
      const w = canvas.clientWidth || 640;
      const h = canvas.clientHeight || 440;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      if (renderer) renderer.setSize(w, h, false);
    }
    window.addEventListener("resize", resizeViewport);
    resizeViewport();

    function animate() {
      requestAnimationFrame(animate);
      if (focusGoal) {
        camera.position.lerp(focusGoal.pos, 0.08);
        lookAtTarget.lerp(focusGoal.look, 0.08);
        camera.lookAt(lookAtTarget);
        if (camera.position.distanceTo(focusGoal.pos) < 0.08) {
          focusGoal = null;
        }
      }
      if (renderer && webglAvailable) {
        renderer.render(scene, camera);
      }
    }
    animate();

    document.getElementById("btn-focus-cbd").addEventListener("click", () => {
      startCameraFocus(new THREE.Vector3(2, 10, 12), new THREE.Vector3(-4, 2, 2), "Jozi CBD Hub");
    });
    document.getElementById("btn-focus-arch").addEventListener("click", () => {
      startCameraFocus(new THREE.Vector3(16, 11, 15), new THREE.Vector3(9, 1.5, 6), "54+10 Archipelago Beacon");
    });
    document.getElementById("btn-wireframe-fallback").addEventListener("click", () => {
      spawnOptionalGlbWithFallback(null, "Optional Dept GLB (Wireframe)", [0, 2.2, -7]);
    });

    // Target selector & FNV-1a URL builder
    const targetSelect = document.getElementById("targetPageSelect");
    const fnv1aReadout = document.getElementById("fnv1a-readout");
    const linkOpen3dHub = document.getElementById("linkOpen3dHub");

    function buildShareableUrl(cfg = {}) {
      const targetKey = targetSelect?.value || "full_world_prototype";
      const built = buildMasterQrTargetUrl(targetKey, cfg, fnv1aHex);
      fnv1aReadout.textContent = `FNV-1a: ${built.checksum} (${built.target.id})`;
      if (linkOpen3dHub) {
        linkOpen3dHub.href = built.url;
        linkOpen3dHub.textContent = `Open ${built.target.label}`;
      }
      return built;
    }

    targetSelect.addEventListener("change", () => buildShareableUrl());
    document.getElementById("btn-copy-link").addEventListener("click", async () => {
      const built = buildShareableUrl();
      try {
        await navigator.clipboard.writeText(built.url);
        fnv1aReadout.textContent = `Copied: ${built.checksum}`;
      } catch {
        fnv1aReadout.textContent = `URL ready: ${built.checksum}`;
      }
    });
    buildShareableUrl();

    // Standardized runBrowserCheck diagnostics
    const diagOutput = document.getElementById("diag-output");
    async function runBrowserCheck() {
      const built = buildShareableUrl();
      const swRegistered = "serviceWorker" in navigator
        ? Boolean(await navigator.serviceWorker.getRegistration())
        : false;

      const report = {
        entity: QW6_GUARDRAILS.entity,
        release: QW6_GUARDRAILS.release,
        guardrails: {
          operating_demo: QW6_GUARDRAILS.operating_demo,
          DISABLED_NON_SETTLEMENT: QW6_GUARDRAILS.DISABLED_NON_SETTLEMENT,
          simulation_only: QW6_GUARDRAILS.simulation_only,
          real_financial_data: QW6_GUARDRAILS.real_financial_data
        },
        route: window.location.pathname || "./prototype.html",
        selectedTarget: built.target.relativePath,
        fnv1aChecksum: built.checksum,
        webglAvailable,
        serviceWorkerRegistered: swRegistered,
        checkedAtSast: new Date().toLocaleString("en-ZA", { timeZone: "Africa/Johannesburg" })
      };

      const summaryLine = `[QW6 runBrowserCheck] Entity=${report.entity} Release=${report.release} WebGL=${report.webglAvailable} SW=${report.serviceWorkerRegistered} FNV1a=${report.fnv1aChecksum}`;
      console.log(summaryLine, report);
      diagOutput.textContent = JSON.stringify(report, null, 2);
      return report;
    }

    window.runBrowserCheck = runBrowserCheck;
    document.getElementById("btn-diagnostics").addEventListener("click", () => {
      runBrowserCheck();
    });

    if ("serviceWorker" in navigator) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js").catch(() => {});
      });
    }
  </script>
</body>
</html>git checkout main
git add prototype.html
git commit -m "feat(v6): add interactive prototype.html hub with Three.js viewport, FNV-1a links, and runBrowserCheck"
git push origin main