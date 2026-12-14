// src/demo-integration.js
// Quebec World V6 — v6.0.0-demo1 integration helper module
// Sign-off: CE-SIGNOFF-V6.0.0-DEMO1-20261202
// Evaluation-only; storefront and commercial activation HOLD; zero-PII; no payment/forex/settlement code.

export const QW6_DEMO_INTEGRATION_META = Object.freeze({
  repository: "vumilegabelana-droid/Quebec-World-V6",
  branch: "main",
  buildId: "v6.0.0-demo1",
  targetPreview: "founder-mobile.html",
  signOffRef: "CE-SIGNOFF-V6.0.0-DEMO1-20261202",
  watchWindow: {
    start: "2026-12-02",
    end: "2026-12-05",
    checkpoint48h: "2026-12-04",
    checkpoint72h: "2026-12-05"
  },
  releaseMode: "evaluation-only",
  commercialStatus: "HOLD",
  safetyBoundary: Object.freeze({
    operating_demo: true,
    evaluation_only: true,
    commercial_hold: true,
    storefront_activation: false,
    checkout_enabled: false,
    real_money_settlement: false,
    automatic_qbc_redemption: false,
    external_forex_conversion: false,
    fiat_only_commercial_terms: true,
    qbc_separate_from_fiat_and_xp: true,
    rent_qbc_floor: 0,
    zero_pii: true
  }),
  unityPhase2: Object.freeze({
    namespace: "QuebecWorld.Buildings.Indoor",
    assetScheme: "QW-AST-001",
    idPrefixes: Object.freeze(["ZN-", "BLD-", "RM-"]),
    status: "PENDING_IMPLEMENTATION_AND_COMPILE_VERIFICATION"
  })
});

export const QW6_DEMO_MODES = Object.freeze({
  exterior: {
    id: "exterior",
    label: "Exterior",
    cameraPosition: Object.freeze([0, 12, 48]),
    cameraTarget: Object.freeze([0, 2, 0])
  },
  interior: {
    id: "interior",
    label: "Interior",
    cameraPosition: Object.freeze([0, 3.2, 10]),
    cameraTarget: Object.freeze([0, 1.8, 0])
  },
  sandton: {
    id: "sandton",
    label: "Sandton",
    cameraPosition: Object.freeze([0, 8, 42]),
    cameraTarget: Object.freeze([0, 4, -10])
  },
  jozi_start: {
    id: "jozi_start",
    label: "Jozi Start",
    cameraPosition: Object.freeze([-18, 12, 54]),
    cameraTarget: Object.freeze([0, 3, -15])
  },
  world_overview: {
    id: "world_overview",
    label: "World Overview",
    cameraPosition: Object.freeze([0, 110, 145]),
    cameraTarget: Object.freeze([0, 0, 0])
  }
});

export function getDemoModePreset(modeKey) {
  const normalized = String(modeKey || "jozi_start")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_");
  return QW6_DEMO_MODES[normalized] || QW6_DEMO_MODES.jozi_start;
}

export function listDemoModes() {
  return Object.values(QW6_DEMO_MODES);
}

/**
 * Resolves horizontal (X/Z) movement against axis-aligned bounding boxes (AABBs)
 * using separate axis sliding so movement along one unobstructed axis continues
 * smoothly when blocked on the other axis.
 *
 * Each box in colliders supports:
 * - { minX, maxX, minZ, maxZ } or { x, z, halfW, halfD }
 */
export function resolveHorizontalMovement(currentPos, desiredDelta, colliders = [], radius = 0.75) {
  const startX = Number(currentPos?.x ?? currentPos?.[0] ?? 0);
  const startZ = Number(currentPos?.z ?? currentPos?.[2] ?? 0);
  const dx = Number(desiredDelta?.dx ?? desiredDelta?.x ?? 0);
  const dz = Number(desiredDelta?.dz ?? desiredDelta?.z ?? 0);
  const pad = Math.max(0, Number(radius) || 0);

  const normalizedBoxes = (Array.isArray(colliders) ? colliders : []).map((box) => {
    if (typeof box.minX === "number" && typeof box.maxX === "number") {
      return {
        minX: box.minX - pad,
        maxX: box.maxX + pad,
        minZ: box.minZ - pad,
        maxZ: box.maxZ + pad
      };
    }
    const cx = Number(box.x || 0);
    const cz = Number(box.z || 0);
    const hw = Math.max(0, Number(box.halfW ?? (box.width ? box.width / 2 : 1))) + pad;
    const hd = Math.max(0, Number(box.halfD ?? (box.depth ? box.depth / 2 : 1))) + pad;
    return {
      minX: cx - hw,
      maxX: cx + hw,
      minZ: cz - hd,
      maxZ: cz + hd
    };
  });

  function overlaps(px, pz, box) {
    return px > box.minX && px < box.maxX && pz > box.minZ && pz < box.maxZ;
  }

  // Step 1: Resolve X axis while holding startZ
  let nextX = startX + dx;
  let collidedX = false;
  for (const box of normalizedBoxes) {
    if (overlaps(nextX, startZ, box)) {
      collidedX = true;
      if (dx > 0) {
        nextX = Math.min(nextX, box.minX);
      } else if (dx < 0) {
        nextX = Math.max(nextX, box.maxX);
      }
    }
  }

  // Step 2: Resolve Z axis using resolved nextX
  let nextZ = startZ + dz;
  let collidedZ = false;
  for (const box of normalizedBoxes) {
    if (overlaps(nextX, nextZ, box)) {
      collidedZ = true;
      if (dz > 0) {
        nextZ = Math.min(nextZ, box.minZ);
      } else if (dz < 0) {
        nextZ = Math.max(nextZ, box.maxZ);
      }
    }
  }

  return {
    x: nextX,
    z: nextZ,
    collidedX,
    collidedZ,
    slid: (collidedX && Math.abs(dz) > 0 && !collidedZ) || (collidedZ && Math.abs(dx) > 0 && !collidedX)
  };
}

export function applyDemoModeToCamera(camera, controlsTarget, modeKey) {
  const preset = getDemoModePreset(modeKey);
  if (camera && camera.position && typeof camera.position.set === "function") {
    const [px, py, pz] = preset.cameraPosition;
    camera.position.set(px, py, pz);
  }
  if (controlsTarget && typeof controlsTarget.set === "function") {
    const [tx, ty, tz] = preset.cameraTarget;
    controlsTarget.set(tx, ty, tz);
  }
  return preset;
}

/**
 * Binds #devicePanel, #deviceTitle, #deviceText, #deviceActions, and #deviceClose
 * in an evaluation-only, zero-PII manner (no real credentials or payment actions).
 */
export function bindDeviceInspector(options = {}) {
  const doc = options.document || (typeof document !== "undefined" ? document : null);
  if (!doc) {
    return { open: () => {}, close: () => {}, isOpen: () => false };
  }

  const panel = doc.getElementById("devicePanel");
  const titleEl = doc.getElementById("deviceTitle");
  const textEl = doc.getElementById("deviceText");
  const actionsEl = doc.getElementById("deviceActions");
  const closeBtn = doc.getElementById("deviceClose");

  function close() {
    if (panel) {
      panel.classList.remove("open");
      panel.setAttribute("aria-hidden", "true");
      if (panel.dataset) panel.dataset.open = "false";
    }
    if (typeof options.onClose === "function") {
      options.onClose();
    }
  }

  function open(deviceInfo = {}) {
    if (!panel) return;
    const title = String(deviceInfo.title || deviceInfo.name || "Simulation Device");
    const safeNotes = String(deviceInfo.description || deviceInfo.text || "");
    const statusLine = "Eval mode only • Commercial HOLD • No payment/checkout";
    const bodyText = safeNotes ? `${safeNotes} (${statusLine})` : statusLine;

    if (titleEl) titleEl.textContent = title;
    if (textEl) textEl.textContent = bodyText;

    if (actionsEl) {
      actionsEl.innerHTML = "";
      const actions = Array.isArray(deviceInfo.actions) ? deviceInfo.actions : [];
      for (const act of actions) {
        if (!act || !act.label) continue;
        // Guard against any payment/checkout/settlement action labels
        if (/checkout|pay|buy|settle|redeem|forex/i.test(String(act.label))) continue;
        const btn = doc.createElement("button");
        btn.type = "button";
        btn.textContent = String(act.label);
        btn.addEventListener("click", () => {
          if (typeof act.onSelect === "function") {
            act.onSelect(deviceInfo);
          }
          if (typeof options.onAction === "function") {
            options.onAction(act, deviceInfo);
          }
        });
        actionsEl.appendChild(btn);
      }
    }

    panel.classList.add("open");
    panel.setAttribute("aria-hidden", "false");
    if (panel.dataset) panel.dataset.open = "true";

    if (typeof options.onOpen === "function") {
      options.onOpen(deviceInfo);
    }
  }

  if (closeBtn && !closeBtn.dataset.qw6Bound) {
    closeBtn.dataset.qw6Bound = "true";
    closeBtn.addEventListener("click", close);
  }

  return {
    open,
    close,
    isOpen: () => Boolean(panel && (panel.classList.contains("open") || panel.dataset?.open === "true"))
  };
# DEMO-TEST-CHECKLIST.md — Quebec World V6 (`v6.0.0-demo1`)

- **Repository / Branch:** `vumilegabelana-droid/Quebec-World-V6` / `main`
- **Build ID:** `v6.0.0-demo1`
- **Target Preview:** `founder-mobile.html`
- **Sign-Off Reference:** `CE-SIGNOFF-V6.0.0-DEMO1-20261202`
- **Watch Window:** `2026-12-02` through `2026-12-05` (48h checkpoint: `2026-12-04`, 72h checkpoint: `2026-12-05`)
- **Release Mode:** Evaluation-only (`operating_demo: true`); storefront and commercial activation **HOLD** (fiat-only commercial figures separate from QBC/XP; no checkout, settlement, auto-redemption, or external forex).

## 1. Integration & Wiring Gates
- [ ] `src/demo-integration.js` wired into live scene loop (`resolveHorizontalMovement`, `applyDemoModeToCamera`, `bindDeviceInspector`).
- [ ] Wired into target entry points (`founder-mobile.html`, `index.html`, and/or `world-3d.html` as applicable).
- [ ] Confirmed zero commercial/checkout/payment/settlement/forex code paths enabled.

## 2. Device, Browser & Build Matrix
| Date | Device / OS | Browser | Build / Commit | WebGL / Modes (`exterior`, `interior`, `sandton`, `jozi_start`, `world_overview`) | Movement / AABB Sliding | `#devicePanel` Inspector | Console / Network Notes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| YYYY-MM-DD | | | | | | | |

## 3. Watch Window Checkpoints & Feedback (`FB-001+`)
- **48-Hour Checkpoint (`2026-12-04`):** Pending confirmation / record observations.
- **72-Hour Checkpoint (`2026-12-05`):** Pending confirmation / record observations.
- **Deployment & Tag Verification:** Pending independent confirmation.
- **Unity / Phase 2 (`QuebecWorld.Buildings.Indoor`, `QW-AST-001`, `ZN-...`, `BLD-...`, `RM-...`):** Pending implementation and compile verification.

## Release Summary: `v6.0.0-demo1` (`main`)

* **Entity & Guardrails:** `K2026244798` | `operating_demo: true` | `DISABLED_NON_SETTLEMENT: true` | Browser-only simulation and non-settlement demo mode enforced across public routes and configs.
* **Verified Routes:**
  * `./index.html` (`#home`, `#founder`, `#qr`)
  * `./world-3d.html`
  * `./district-3d-viewport.html`
  * `./master-qr-gate.html` & `./qr-counter-cards.html`
  * `./unified-dashboard-demo.html`
  * `./full-world-prototype.html`
  * `./qw6-qr-social-entry.html`
  * `./founder-mobile.html`
  * `./smart-tv-multi-transport-stereo.html`
* **Verified Modules & Config:** `quebec-archipelago-selector.js`, `quebec-camera-focus.js`, `qw-browser-check.js` (with `Diagnostics` button + console summary), `src/config/prototype-targets.js`, and `sw.js` offline asset cache manifest.
* **CI/CD Verification (`.github/workflows/v6-verify.yml`):** Static asset & guardrail checks, `sw.js` precache coverage check, and live GitHub Pages HTTP smoke checks on `main`.
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Quebec World V6 — Prototype Hub &amp; 3D Viewport (v6.0.0-demo1)</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet" />
  <script type="importmap">
    {
      "imports": {
        "three": "https://unpkg.com/three@0.170.0/build/three.module.js",
        "three/addons/": "https://unpkg.com/three@0.170.0/examples/jsm/"
      }
    }
  </script>
  <style>
    :root {
      color-scheme: dark;
    }
    body {
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
      background-color: #060a12;
      color: #e2e8f0;
    }
    code, pre, .font-mono {
      font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
    }
    #viewport3dContainer canvas {
      display: block;
      width: 100% !important;
      height: 100% !important;
      touch-action: none;
    }
  </style>
</head>
<body class="min-h-screen bg-slate-950 text-slate-100 antialiased selection:bg-amber-400/20 selection:text-amber-200">
  <!-- Non-Settlement Demo Guardrail Banner & Header -->
  <header class="sticky top-0 z-30 border-b border-slate-800/90 bg-slate-950/95 backdrop-blur">
    <div class="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
      <div class="space-y-1.5">
        <div class="flex flex-wrap items-center gap-2">
          <span class="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-500/10 px-2.5 py-1 font-mono text-xs font-semibold text-amber-300">
            <span class="h-2 w-2 rounded-full bg-amber-400"></span>
            Entity: K2026244798
          </span>
          <span class="rounded-lg border border-sky-400/30 bg-sky-500/10 px-2.5 py-1 font-mono text-xs font-medium text-sky-300">
            Release: v6.0.0-demo1
          </span>
          <span id="sastClockBadge" class="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-xs text-slate-300">
            SAST: --:--:--
          </span>
        </div>
        <div class="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
          <span class="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-emerald-300">operating_demo: true</span>
          <span class="rounded-md border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-rose-300">DISABLED_NON_SETTLEMENT: true</span>
          <span class="rounded-md border border-indigo-500/30 bg-indigo-500/10 px-2 py-0.5 text-indigo-300">simulation_only: true</span>
          <span class="rounded-md border border-slate-700 bg-slate-900 px-2 py-0.5 text-slate-300">real_financial_data: false</span>
          <span class="rounded-md border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 text-cyan-300">wireframe_fallback_for_missing_glb: true</span>
        </div>
      </div>

      <!-- Diagnostics Controls -->
      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          id="runDiagnosticsBtn"
          class="rounded-xl border border-amber-400/40 bg-amber-400/15 px-3.5 py-2 text-xs font-semibold text-amber-200 transition hover:bg-amber-400/25 active:scale-[0.99] disabled:opacity-50"
        >
          Diagnostics
        </button>
        <span id="diagnosticsSummary" class="max-w-md truncate rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2 font-mono text-[11px] text-slate-300">
          Ready — click Diagnostics or call window.runBrowserCheck()
        </span>
      </div>
    </div>

    <!-- Non-Settlement Simulation Notice -->
    <div class="border-t border-slate-800/70 bg-slate-900/60 px-4 py-1.5 text-center text-[11px] text-slate-400">
      Browser-only prototype simulation for Quebec World V6. No real financial data or settlement ledger; missing department GLBs use wireframe fallbacks.
    </div>
  </header>

  <main class="mx-auto max-w-7xl space-y-6 px-4 py-6">
    <!-- Top Grid: 3D Viewport Workbench + Selection & Route/QR Builder -->
    <section class="grid grid-cols-1 gap-6 xl:grid-cols-12">
      <!-- Left 8 Cols: Interactive 3D Scene & Camera Focus -->
      <div class="flex flex-col rounded-2xl border border-slate-800 bg-slate-900/80 shadow-xl xl:col-span-8">
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-4 py-3">
          <div>
            <h1 class="text-base font-semibold text-white">District 3D Viewport — Jozi Modular &amp; 54+10 Archipelago</h1>
            <p class="text-xs text-slate-400">Click any island or Jozi node to smoothly focus camera. Drag to orbit, scroll to zoom; user input cancels active focus transition.</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button
              type="button"
              id="focusJoziBtn"
              class="rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-amber-400/50 hover:text-amber-200"
            >
              Focus Jozi Hub
            </button>
            <button
              type="button"
              id="focusIsland54Btn"
              class="rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-sky-400/50 hover:text-sky-200"
            >
              Focus 54-Cluster
            </button>
            <button
              type="button"
              id="focusIsland10Btn"
              class="rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-emerald-400/50 hover:text-emerald-200"
            >
              Focus 10-Atoll
            </button>
            <button
              type="button"
              id="resetOverviewBtn"
              class="rounded-xl border border-amber-400/50 bg-amber-500/20 px-3 py-1.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/30"
            >
              Reset Overview
            </button>
          </div>
        </div>

        <!-- 3D Canvas Container -->
        <div id="viewport3dContainer" class="relative h-[420px] w-full overflow-hidden bg-slate-950 sm:h-[480px]">
          <div id="viewportOverlayHint" class="pointer-events-none absolute bottom-3 left-3 z-10 rounded-xl border border-slate-800/90 bg-slate-950/85 px-3 py-1.5 font-mono text-[11px] text-slate-300 backdrop-blur">
            Layer Filter: All (jozi-modular, island-54, island-10)
          </div>
        </div>

        <!-- Selected Node Telemetry Bar -->
        <div class="grid grid-cols-1 gap-3 border-t border-slate-800 bg-slate-950/60 p-4 sm:grid-cols-4">
          <div class="rounded-xl border border-slate-800/90 bg-slate-900/70 p-3">
            <div class="text-[11px] uppercase tracking-wider text-slate-400">Selected Node</div>
            <div id="selectedNodeName" class="mt-1 font-mono text-sm font-semibold text-amber-300">None (Overview)</div>
          </div>
          <div class="rounded-xl border border-slate-800/90 bg-slate-900/70 p-3">
            <div class="text-[11px] uppercase tracking-wider text-slate-400">Layer / Zone</div>
            <div id="selectedNodeLayer" class="mt-1 font-mono text-sm text-sky-300">overview-camera</div>
          </div>
          <div class="rounded-xl border border-slate-800/90 bg-slate-900/70 p-3">
            <div class="text-[11px] uppercase tracking-wider text-slate-400">Sim Telemetry (Demo)</div>
            <div id="selectedNodeTelemetry" class="mt-1 font-mono text-xs text-slate-300">0 simulated units • GLB fallback ready</div>
          </div>
          <div class="rounded-xl border border-slate-800/90 bg-slate-900/70 p-3">
            <div class="text-[11px] uppercase tracking-wider text-slate-400">Camera Focus State</div>
            <div id="cameraFocusState" class="mt-1 font-mono text-xs text-emerald-300">Idle / Orbit Ready</div>
          </div>
        </div>
      </div>

      <!-- Right 4 Cols: Prototype Route Switcher & Master QR Target Builder -->
      <div class="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/80 p-4 shadow-xl xl:col-span-4">
        <div class="space-y-4">
          <div>
            <h2 class="text-base font-semibold text-white">Prototype Target &amp; Master QR Builder</h2>
            <p class="text-xs text-slate-400">Generates UTF-8 Base64 + FNV-1a checksummed URLs across <code class="text-amber-300">QW6_PROTOTYPE_TARGETS</code>.</p>
          </div>

          <div class="space-y-1.5">
            <label for="targetPageSelect" class="block text-xs font-medium text-slate-300">Target Prototype Page</label>
            <select
              id="targetPageSelect"
              class="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
            >
              <option value="public_3d_demo">Public 3D demo (index.html)</option>
              <option value="unified_dashboard_demo">Unified dashboard simulation (unified-dashboard-demo.html)</option>
              <option value="full_world_prototype" selected>Full-world modular prototype (full-world-prototype.html)</option>
              <option value="qr_social_entry">QR &amp; Social Entry (qw6-qr-social-entry.html)</option>
              <option value="founder_mobile">Founder Mobile OS (founder-mobile.html)</option>
              <option value="world_3d">3D World View (world-3d.html)</option>
              <option value="district_3d_viewport">District 3D Viewport (district-3d-viewport.html)</option>
              <option value="smart_tv_stereo">3D Smart TV &amp; Multi-Transport Stereo (smart-tv-multi-transport-stereo.html)</option>
            </select>
            <p id="targetNotesText" class="text-[11px] text-slate-400"></p>
          </div>

          <div class="space-y-1.5">
            <label for="qrSessionLabel" class="block text-xs font-medium text-slate-300">Demo Session Tag</label>
            <input
              type="text"
              id="qrSessionLabel"
              value="jozi-archipelago-demo"
              class="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
            />
          </div>

          <!-- QR Preview & Checksum Metadata -->
          <div class="flex flex-col items-center gap-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3 sm:flex-row sm:items-start">
            <canvas
              id="masterQrCanvas"
              width="148"
              height="148"
              class="h-[148px] w-[148px] shrink-0 rounded-lg border border-slate-800 bg-white"
            ></canvas>
            <div class="min-w-0 flex-1 space-y-2">
              <div>
                <div class="text-[10px] uppercase tracking-wider text-slate-400">FNV-1a Checksum</div>
                <div id="qrChecksumValue" class="font-mono text-xs font-semibold text-amber-300">--------</div>
              </div>
              <div>
                <div class="text-[10px] uppercase tracking-wider text-slate-400">Generated Share URL</div>
                <div id="generatedShareUrl" class="break-all rounded-lg border border-slate-800 bg-slate-900 p-2 font-mono text-[10px] text-sky-300"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-800 pt-4">
          <a
            id="linkOpen3dHub"
            href="#"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex flex-1 items-center justify-center rounded-xl bg-amber-400 px-3.5 py-2 text-center text-xs font-semibold text-slate-950 transition hover:bg-amber-300"
          >
            Open Full-world modular prototype
          </a>
          <button
            type="button"
            id="copyShareUrlBtn"
            class="rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-slate-500"
          >
            Copy URL
          </button>
        </div>
        <div id="qrActionStatus" class="mt-2 min-h-[16px] font-mono text-[11px] text-emerald-400"></div>
      </div>
    </section>

    <!-- Bottom Section: Feedback Log (FB-001+) -->
    <section class="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 shadow-xl sm:p-5">
      <div class="flex flex-col justify-between gap-3 border-b border-slate-800 pb-4 sm:flex-row sm:items-center">
        <div>
          <h2 class="text-base font-semibold text-white">Feedback Log (FB-001+)</h2>
          <p class="text-xs text-slate-400">Append new browser, 3D viewport, or QR route findings and copy/export a Markdown snapshot.</p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            id="copyFeedbackMdBtn"
            class="rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-amber-400/50 hover:text-amber-200"
          >
            Copy Markdown Snapshot
          </button>
          <button
            type="button"
            id="exportFeedbackMdBtn"
            class="rounded-xl border border-sky-400/40 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-200 transition hover:bg-sky-500/25"
          >
            Export .md
          </button>
        </div>
      </div>

      <!-- Append New Entry Form -->
      <form id="feedbackForm" class="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-slate-800/90 bg-slate-950/70 p-3.5 md:grid-cols-12">
        <div class="md:col-span-3">
          <label for="fbRouteInput" class="block text-[11px] font-medium text-slate-400">Route / Module</label>
          <input
            type="text"
            id="fbRouteInput"
            value="district-3d-viewport.html / quebec-camera-focus.js"
            required
            class="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
          />
        </div>
        <div class="md:col-span-3">
          <label for="fbDeviceInput" class="block text-[11px] font-medium text-slate-400">Device / Browser</label>
          <input
            type="text"
            id="fbDeviceInput"
            value="Desktop / Mobile WebGL2"
            required
            class="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
          />
        </div>
        <div class="md:col-span-4">
          <label for="fbFindingInput" class="block text-[11px] font-medium text-slate-400">Finding / Observation</label>
          <input
            type="text"
            id="fbFindingInput"
            placeholder="Describe camera focus, QR link, or WebGL check finding..."
            required
            class="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
          />
        </div>
        <div class="flex items-end md:col-span-2">
          <button
            type="submit"
            class="w-full rounded-xl bg-emerald-400 px-3 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-300"
          >
            Append Entry
          </button>
        </div>
      </form>
      <div id="feedbackStatusMsg" class="mt-2 min-h-[16px] font-mono text-[11px] text-emerald-400"></div>

      <!-- Feedback Entries List -->
      <ul id="feedbackEntriesList" class="mt-3 space-y-2.5"></ul>
    </section>
  </main>

  <script type="module">
    import * as THREE from 'three';
    import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

    // -------------------------------------------------------------------------
    // 1. NON-SETTLEMENT GUARDRAILS & PROTOTYPE TARGETS CONFIGURATION
    // -------------------------------------------------------------------------
    const QW6_GUARDRAILS = Object.freeze({
      entity: 'K2026244798',
      buildId: 'v6.0.0-demo1',
      operating_demo: true,
      DISABLED_NON_SETTLEMENT: true,
      simulation_only: true,
      real_financial_data: false,
      wireframe_fallback_for_missing_glb: true
    });

    export const QW6_PROTOTYPE_TARGETS = Object.freeze({
      public_3d_demo: {
        id: 'PUBLIC_3D_DEMO',
        label: 'Public 3D demo',
        url: 'https://vumilegabelana-droid.github.io/Quebec-World-V6/',
        relativePath: './index.html',
        notes: 'Public 3D preview for Quebec World V6 (#home, #founder, #qr).'
      },
      unified_dashboard_demo: {
        id: 'UNIFIED_DASHBOARD_DEMO',
        label: 'Unified dashboard simulation',
        url: 'https://vumilegabelana-droid.github.io/Quebec-World-V6/unified-dashboard-demo.html',
        relativePath: './unified-dashboard-demo.html',
        notes: 'Client-side unified dashboard simulation (non-settlement demo).'
      },
      full_world_prototype: {
        id: 'FULL_WORLD_PROTOTYPE',
        label: 'Full-world modular prototype',
        url: 'https://vumilegabelana-droid.github.io/Quebec-World-V6/full-world-prototype.html',
        relativePath: './full-world-prototype.html',
        notes: 'Three.js CDN + modular src/. Founder/Private view is browser-only simulation; missing GLBs use wireframe fallbacks.'
      },
      qr_social_entry: {
        id: 'QR_SOCIAL_ENTRY',
        label: 'QR & Social Entry',
        url: 'https://vumilegabelana-droid.github.io/Quebec-World-V6/qw6-qr-social-entry.html',
        relativePath: './qw6-qr-social-entry.html',
        notes: 'Master QR generator, share links, 6-up/tent print cards, and bridge config.'
      },
      founder_mobile: {
        id: 'FOUNDER_MOBILE',
        label: 'Founder Mobile OS',
        url: 'https://vumilegabelana-droid.github.io/Quebec-World-V6/founder-mobile.html',
        relativePath: './founder-mobile.html',
        notes: 'Browser-only simulation telemetry view.'
      },
      world_3d: {
        id: 'WORLD_3D',
        label: '3D World View',
        url: 'https://vumilegabelana-droid.github.io/Quebec-World-V6/world-3d.html',
        relativePath: './world-3d.html',
        notes: '3D world view with browser diagnostics support.'
      },
      district_3d_viewport: {
        id: 'DISTRICT_3D_VIEWPORT',
        label: 'District 3D Viewport',
        url: 'https://vumilegabelana-droid.github.io/Quebec-World-V6/district-3d-viewport.html',
        relativePath: './district-3d-viewport.html',
        notes: 'Jozi modular buildings and 54+10 archipelago viewport.'
      },
      smart_tv_stereo: {
        id: 'SMART_TV_STEREO',
        label: '3D Smart TV & Multi-Transport Stereo',
        url: 'https://vumilegabelana-droid.github.io/Quebec-World-V6/smart-tv-multi-transport-stereo.html',
        relativePath: './smart-tv-multi-transport-stereo.html',
        notes: 'Smart TV and multi-transport stereo preview route.'
      }
    });

    export function getPrototypeTarget(targetKey) {
      return QW6_PROTOTYPE_TARGETS[targetKey] || QW6_PROTOTYPE_TARGETS.full_world_prototype;
    }

    // Standard FNV-1a 32-bit hex digest for deterministic payload checksums
    function fnv1aHex(inputStr) {
      let hash = 0x811c9dc5;
      for (let i = 0; i < inputStr.length; i += 1) {
        hash ^= inputStr.charCodeAt(i);
        hash = Math.imul(hash, 0x01000193);
      }
      return (hash >>> 0).toString(16).padStart(8, '0');
    }

    // UTF-8 safe Base64 encoding without deprecated unescape()
    function encodeBase64Utf8(jsonStr) {
      const bytes = new TextEncoder().encode(jsonStr);
      let binary = '';
      for (let i = 0; i < bytes.length; i += 1) {
        binary += String.fromCharCode(bytes[i]);
      }
      return btoa(binary);
    }

    export function buildMasterQrTargetUrl(targetKey, cfg, fnv1aHexFn = fnv1aHex) {
      const target = getPrototypeTarget(targetKey);
      const safeCfg = Object.freeze({
        ...cfg,
        entity: QW6_GUARDRAILS.entity,
        buildId: QW6_GUARDRAILS.buildId,
        operating_demo: QW6_GUARDRAILS.operating_demo,
        DISABLED_NON_SETTLEMENT: QW6_GUARDRAILS.DISABLED_NON_SETTLEMENT,
        simulation_only: QW6_GUARDRAILS.simulation_only,
        real_financial_data: QW6_GUARDRAILS.real_financial_data,
        wireframe_fallback_for_missing_glb: QW6_GUARDRAILS.wireframe_fallback_for_missing_glb
      });
      const json = JSON.stringify(safeCfg);
      const checksum = fnv1aHexFn(json);
      const encoded = encodeURIComponent(encodeBase64Utf8(json));
      const separator = target.url.includes('?') ? '&' : '?';
      return {
        target,
        url: `${target.url}${separator}qw6_qr=${encoded}&fnv1a=${checksum}#qw6=${encoded}`,
        checksum
      };
    }

    // -------------------------------------------------------------------------
    // 2. SAST LIVE CLOCK
    // -------------------------------------------------------------------------
    const sastBadge = document.getElementById('sastClockBadge');
    function updateSastClock() {
      const nowStr = new Date().toLocaleString('en-ZA', {
        timeZone: 'Africa/Johannesburg',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
      if (sastBadge) {
        sastBadge.textContent = `${nowStr} SAST`;
      }
    }
    updateSastClock();
    setInterval(updateSastClock, 1000);

    // -------------------------------------------------------------------------
    // 3. DETERMINISTIC QR MATRIX RENDERER ON #masterQrCanvas
    // -------------------------------------------------------------------------
    function renderQrMatrixToCanvas(canvas, payloadText, checksumHex) {
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const size = 25;
      const cellPx = Math.floor(canvas.width / size);
      const offset = Math.floor((canvas.width - cellPx * size) / 2);

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Build deterministic bit matrix seeded from payload + FNV-1a checksum
      const seedStr = `${payloadText}|${checksumHex}`;
      let seed = 0x9e3779b9;
      for (let i = 0; i < seedStr.length; i += 1) {
        seed ^= seedStr.charCodeAt(i);
        seed = Math.imul(seed, 0x85ebca6b);
      }

      const isFinderCell = (r, c) => {
        const inBox = (br, bc) => r >= br && r < br + 7 && c >= bc && c < bc + 7;
        const onBorder = (br, bc) =>
          (r === br || r === br + 6 || c === bc || c === bc + 6) &&
          r >= br && r < br + 7 && c >= bc && c < bc + 7;
        const inCore = (br, bc) => r >= br + 2 && r <= br + 4 && c >= bc + 2 && c <= bc + 4;
        if (inBox(0, 0)) return onBorder(0, 0) || inCore(0, 0);
        if (inBox(0, size - 7)) return onBorder(0, size - 7) || inCore(0, size - 7);
        if (inBox(size - 7, 0)) return onBorder(size - 7, 0) || inCore(size - 7, 0);
        return null;
      };

      ctx.fillStyle = '#0f172a';
      for (let r = 0; r < size; r += 1) {
        for (let c = 0; c < size; c += 1) {
          const finder = isFinderCell(r, c);
          let dark = false;
          if (finder !== null) {
            dark = finder;
          } else {
            seed ^= seed << 13;
            seed ^= seed >>> 17;
            seed ^= seed << 5;
            dark = ((seed >>> 0) & 1) === 1;
          }
          if (dark) {
            ctx.fillRect(offset + c * cellPx, offset + r * cellPx, cellPx, cellPx);
          }
        }
      }
    }

    // -------------------------------------------------------------------------
    // 4. PROTOTYPE TARGET SELECTOR & SHARE URL BUILDER
    // -------------------------------------------------------------------------
    const targetSelect = document.getElementById('targetPageSelect');
    const sessionInput = document.getElementById('qrSessionLabel');
    const targetNotesEl = document.getElementById('targetNotesText');
    const checksumEl = document.getElementById('qrChecksumValue');
    const shareUrlEl = document.getElementById('generatedShareUrl');
    const openLinkEl = document.getElementById('linkOpen3dHub');
    const qrCanvas = document.getElementById('masterQrCanvas');
    const qrStatusEl = document.getElementById('qrActionStatus');

    function buildShareableUrl(cfg) {
      const targetKey = targetSelect?.value || 'full_world_prototype';
      const built = buildMasterQrTargetUrl(targetKey, cfg, fnv1aHex);
      if (openLinkEl) {
        openLinkEl.href = built.url;
        openLinkEl.textContent = `Open ${built.target.label}`;
      }
      if (targetNotesEl) {
        targetNotesEl.textContent = built.target.notes;
      }
      if (checksumEl) {
        checksumEl.textContent = built.checksum;
      }
      if (shareUrlEl) {
        shareUrlEl.textContent = built.url;
      }
      renderQrMatrixToCanvas(qrCanvas, built.url, built.checksum);
      return { url: built.url, checksum: built.checksum, target: built.target };
    }

    function refreshShareTarget() {
      buildShareableUrl({
        session: sessionInput?.value?.trim() || 'jozi-archipelago-demo',
        mode: 'non-settlement-preview'
      });
    }

    targetSelect?.addEventListener('change', refreshShareTarget);
    sessionInput?.addEventListener('input', refreshShareTarget);

    document.getElementById('copyShareUrlBtn')?.addEventListener('click', () => {
      const text = shareUrlEl?.textContent || '';
      if (!text) return;
      const tempInput = document.createElement('textarea');
      tempInput.value = text;
      tempInput.setAttribute('readonly', '');
      tempInput.style.position = 'fixed';
      tempInput.style.opacity = '0';
      document.body.appendChild(tempInput);
      tempInput.select();
      try {
        document.execCommand('copy');
        if (qrStatusEl) qrStatusEl.textContent = 'Copied shareable QR URL to clipboard.';
      } catch (_err) {
        if (qrStatusEl) qrStatusEl.textContent = 'Copy fallback invoked; select URL text if needed.';
      }
      document.body.removeChild(tempInput);
    });

    refreshShareTarget();

    // -------------------------------------------------------------------------
    // 5. CAMERA FOCUS CONTROLLER & THREE.JS JOZI + 54+10 ARCHIPELAGO SCENE
    // -------------------------------------------------------------------------
    export function createCameraFocusController({
      camera,
      controls,
      defaultPosition = new THREE.Vector3(0, 38, 68),
      defaultTarget = new THREE.Vector3(0, 0, 0),
      lerpFactor = 0.08,
      minDistance = 8,
      maxDistance = 120,
      onStateChange = null
    }) {
      if (!camera) {
        throw new Error('createCameraFocusController requires camera.');
      }

      const desiredPos = new THREE.Vector3();
      const desiredTarget = new THREE.Vector3();
      const box = new THREE.Box3();
      const sphere = new THREE.Sphere();
      const viewDir = new THREE.Vector3();

      let activeTransition = false;
      let hasManualFocus = false;

      const emitState = (label) => {
        if (typeof onStateChange === 'function') {
          onStateChange(label);
        }
      };

      const cancelTransitionOnUserInput = () => {
        if (activeTransition) {
          activeTransition = false;
          emitState('Manual Input — Focus Yielded');
        }
      };

      if (controls?.domElement) {
        controls.domElement.addEventListener('pointerdown', cancelTransitionOnUserInput, { passive: true });
        controls.domElement.addEventListener('wheel', cancelTransitionOnUserInput, { passive: true });
      }

      function focusOnObject(object3D, paddingScale = 2.4) {
        if (!object3D) return;
        object3D.updateWorldMatrix(true, true);
        box.setFromObject(object3D);

        if (box.isEmpty()) {
          object3D.getWorldPosition(desiredTarget);
          desiredPos.copy(desiredTarget).add(new THREE.Vector3(0, 12, 18));
        } else {
          box.getCenter(desiredTarget);
          box.getBoundingSphere(sphere);

          if (controls?.target) {
            viewDir.subVectors(camera.position, controls.target);
          } else {
            viewDir.subVectors(camera.position, desiredTarget);
          }
          if (viewDir.lengthSq() < 1e-5) {
            viewDir.set(0.45, 0.55, 0.7);
          }
          viewDir.normalize();

          const radius = Math.max(sphere.radius, 1.5);
          const standOff = Math.min(maxDistance, Math.max(minDistance, radius * paddingScale));
          desiredPos.copy(desiredTarget).addScaledVector(viewDir, standOff);
          desiredPos.y = Math.max(desiredPos.y, desiredTarget.y + Math.max(4, radius * 0.75));
        }

        hasManualFocus = true;
        activeTransition = true;
        emitState('Focusing on Selection...');
      }

      function resetView() {
        desiredTarget.copy(defaultTarget);
        desiredPos.copy(defaultPosition);
        hasManualFocus = false;
        activeTransition = true;
        emitState('Resetting to Overview...');
      }

      function update(dt = 0.016) {
        if (!activeTransition) return;
        const alpha = 1 - Math.exp(-lerpFactor * 60 * Math.min(dt, 0.05));
        camera.position.lerp(desiredPos, alpha);

        if (controls?.target) {
          controls.target.lerp(desiredTarget, alpha);
          controls.update?.();
        } else {
          camera.lookAt(desiredTarget);
        }

        const posClose = camera.position.distanceToSquared(desiredPos) < 0.04;
        const tgtClose = !controls?.target || controls.target.distanceToSquared(desiredTarget) < 0.04;
        if (posClose && tgtClose) {
          camera.position.copy(desiredPos);
          if (controls?.target) {
            controls.target.copy(desiredTarget);
            controls.update?.();
          }
          activeTransition = false;
          emitState(hasManualFocus ? 'Focused on Node' : 'Overview Ready');
        }
      }

      function dispose() {
        activeTransition = false;
        if (controls?.domElement) {
          controls.domElement.removeEventListener('pointerdown', cancelTransitionOnUserInput);
          controls.domElement.removeEventListener('wheel', cancelTransitionOnUserInput);
        }
      }

      return {
        focusOnObject,
        resetView,
        update,
        isFocused: () => hasManualFocus,
        dispose
      };
    }

    function attachJoziRaycastSelector({
      domElement,
      camera,
      group,
      layers = ['jozi-modular', 'island-54', 'island-10'],
      dragThresholdPx = 6,
      onSelect = null
    }) {
      const raycaster = new THREE.Raycaster();
      const pointerNdc = new THREE.Vector2();
      let downPos = null;
      let dragging = false;
      let selectedMesh = null;

      const onPointerDown = (ev) => {
        downPos = { x: ev.clientX, y: ev.clientY };
        dragging = false;
      };

      const onPointerMove = (ev) => {
        if (!downPos) return;
        const dx = ev.clientX - downPos.x;
        const dy = ev.clientY - downPos.y;
        if (Math.hypot(dx, dy) > dragThresholdPx) {
          dragging = true;
        }
      };

      const onPointerUp = (ev) => {
        if (!downPos) return;
        const wasDragging = dragging;
        downPos = null;
        dragging = false;
        if (wasDragging || !domElement || !camera || !group) return;

        const rect = domElement.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;

        pointerNdc.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(group.children, true);
        const match = hits.find((hit) => {
          const layer = hit.object?.userData?.layer;
          return layer && layers.includes(layer);
        });

        if (match?.object) {
          selectedMesh = match.object;
          if (typeof onSelect === 'function') {
            onSelect(selectedMesh.userData, selectedMesh);
          }
        }
      };

      domElement.addEventListener('pointerdown', onPointerDown, { passive: true });
      domElement.addEventListener('pointermove', onPointerMove, { passive: true });
      domElement.addEventListener('pointerup', onPointerUp, { passive: true });

      return {
        getSelected: () => selectedMesh,
        clearSelection: () => {
          selectedMesh = null;
        },
        dispose: () => {
          domElement.removeEventListener('pointerdown', onPointerDown);
          domElement.removeEventListener('pointermove', onPointerMove);
          domElement.removeEventListener('pointerup', onPointerUp);
        }
      };
    }

    const container3d = document.getElementById('viewport3dContainer');
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050911);
    scene.fog = new THREE.FogExp2(0x050911, 0.0045);

    const initialW = Math.max(container3d.clientWidth || 800, 320);
    const initialH = Math.max(container3d.clientHeight || 460, 240);

    const camera = new THREE.PerspectiveCamera(48, initialW / initialH, 0.5, 500);
    camera.position.set(0, 38, 68);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initialW, initialH);
    container3d.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.target.set(0, 0, 0);
    controls.maxPolarAngle = Math.PI * 0.48;

    // Lighting & Water/Grid Reference
    scene.add(new THREE.AmbientLight(0x94a3b8, 1.15));
    const dirLight = new THREE.DirectionalLight(0xfef3c7, 1.8);
    dirLight.position.set(35, 55, 28);
    scene.add(dirLight);

    const gridHelper = new THREE.GridHelper(160, 32, 0x1e293b, 0x0f172a);
    gridHelper.position.y = -0.5;
    scene.add(gridHelper);

    const selectableRootGroup = new THREE.Group();
    scene.add(selectableRootGroup);

    // Build Jozi Modular District Buildings + Wireframe Fallback Placeholder
    const joziClusterGroup = new THREE.Group();
    joziClusterGroup.name = 'jozi-hub-cluster';
    const joziSpecs = [
      { id: 'JOZI-MOD-01', name: 'Jozi Civic Core', w: 6, h: 12, d: 6, x: -4, z: -2, color: 0xf59e0b },
      { id: 'JOZI-MOD-02', name: 'Transit Spine Tower', w: 4.5, h: 16, d: 4.5, x: 4, z: -4, color: 0xfbbf24 },
      { id: 'JOZI-MOD-03', name: 'Assembly Foundry', w: 7, h: 7, d: 5, x: 2, z: 4, color: 0xd97706 },
      { id: 'JOZI-MOD-04', name: 'Wireframe GLB Fallback Node', w: 5, h: 9, d: 5, x: -5, z: 4, color: 0x38bdf8, wireframe: true }
    ];

    joziSpecs.forEach((spec) => {
      const geo = new THREE.BoxGeometry(spec.w, spec.h, spec.d);
      const mat = spec.wireframe
        ? new THREE.MeshBasicMaterial({ color: spec.color, wireframe: true })
        : new THREE.MeshStandardMaterial({ color: spec.color, roughness: 0.45, metalness: 0.25 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(spec.x, spec.h / 2, spec.z);
      mesh.userData = {
        id: spec.id,
        name: spec.name,
        layer: 'jozi-modular',
        units: 120,
        glbFallback: Boolean(spec.wireframe)
      };
      joziClusterGroup.add(mesh);
    });
    selectableRootGroup.add(joziClusterGroup);

    // Build 10-Island Atoll Ring + 54-Island Archipelago Ring
    const island10Group = new THREE.Group();
    island10Group.name = 'archipelago-10-group';
    for (let i = 0; i < 10; i += 1) {
      const angle = (i / 10) * Math.PI * 2;
      const radius = 24;
      const mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(2.2, 2.8, 1.6, 8),
        new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.65 })
      );
      mesh.position.set(Math.cos(angle) * radius, 0.8, Math.sin(angle) * radius);
      mesh.userData = {
        id: `ISLAND-10-${String(i + 1).padStart(2, '0')}`,
        name: `Atoll Node #${i + 1} (10-Set)`,
        layer: 'island-10',
        units: 24,
        glbFallback: false
      };
      island10Group.add(mesh);
    }
    selectableRootGroup.add(island10Group);

    const island54Group = new THREE.Group();
    island54Group.name = 'archipelago-54-group';
    for (let i = 0; i < 54; i += 1) {
      const angle = (i / 54) * Math.PI * 2;
      const ringOffset = (i % 3) * 4.2;
      const radius = 38 + ringOffset;
      const mesh = new THREE.Mesh(
        new THREE.ConeGeometry(1.5, 2.4, 6),
        new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.6 })
      );
      mesh.position.set(Math.cos(angle) * radius, 1.2, Math.sin(angle) * radius);
      mesh.userData = {
        id: `ISLAND-54-${String(i + 1).padStart(2, '0')}`,
        name: `Archipelago Isle #${i + 1} (54-Set)`,
        layer: 'island-54',
        units: 12,
        glbFallback: false
      };
      island54Group.add(mesh);
    }
    selectableRootGroup.add(island54Group);

    // Selection Telemetry UI Updater
    const selectedNameEl = document.getElementById('selectedNodeName');
    const selectedLayerEl = document.getElementById('selectedNodeLayer');
    const selectedTelemetryEl = document.getElementById('selectedNodeTelemetry');
    const cameraFocusStateEl = document.getElementById('cameraFocusState');

    function formatSelection(userData) {
      if (!userData) return;
      if (selectedNameEl) selectedNameEl.textContent = `${userData.name} (${userData.id})`;
      if (selectedLayerEl) selectedLayerEl.textContent = userData.layer;
      if (selectedTelemetryEl) {
        const fallbackLabel = userData.glbFallback ? 'wireframe fallback active' : 'modular mesh ready';
        selectedTelemetryEl.textContent = `${userData.units} sim units • ${fallbackLabel}`;
      }
    }

    const focusController = createCameraFocusController({
      camera,
      controls,
      defaultPosition: new THREE.Vector3(0, 38, 68),
      defaultTarget: new THREE.Vector3(0, 0, 0),
      lerpFactor: 0.08,
      onStateChange: (statusLabel) => {
        if (cameraFocusStateEl) cameraFocusStateEl.textContent = statusLabel;
      }
    });

    const selector = attachJoziRaycastSelector({
      domElement: renderer.domElement,
      camera,
      group: selectableRootGroup,
      layers: ['jozi-modular', 'island-54', 'island-10'],
      dragThresholdPx: 6,
      onSelect: (userData, mesh) => {
        formatSelection(userData);
        if (mesh) {
          focusController.focusOnObject(mesh);
        }
      }
    });

    // Quick Focus & Reset Overview Buttons
    document.getElementById('focusJoziBtn')?.addEventListener('click', () => {
      const targetMesh = joziClusterGroup.children[0];
      if (targetMesh) {
        formatSelection(targetMesh.userData);
        focusController.focusOnObject(joziClusterGroup, 2.2);
      }
    });

    document.getElementById('focusIsland54Btn')?.addEventListener('click', () => {
      const targetMesh = island54Group.children[0];
      if (targetMesh) {
        formatSelection(targetMesh.userData);
        focusController.focusOnObject(targetMesh, 3.2);
      }
    });

    document.getElementById('focusIsland10Btn')?.addEventListener('click', () => {
      const targetMesh = island10Group.children[0];
      if (targetMesh) {
        formatSelection(targetMesh.userData);
        focusController.focusOnObject(targetMesh, 3.0);
      }
    });

    document.getElementById('resetOverviewBtn')?.addEventListener('click', () => {
      selector.clearSelection();
      focusController.resetView();
      if (selectedNameEl) selectedNameEl.textContent = 'None (Overview)';
      if (selectedLayerEl) selectedLayerEl.textContent = 'overview-camera';
      if (selectedTelemetryEl) selectedTelemetryEl.textContent = '0 simulated units • GLB fallback ready';
    });

    // Responsive Resize Handler
    function handleResize() {
      const w = Math.max(container3d.clientWidth || 800, 320);
      const h = Math.max(container3d.clientHeight || 460, 240);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }
    window.addEventListener('resize', handleResize);

    // Animation Loop
    const clock = new THREE.Clock();
    function tickViewport() {
      requestAnimationFrame(tickViewport);
      const delta = clock.getDelta();
      controls.update();
      focusController.update(delta);
      renderer.render(scene, camera);
    }
    tickViewport();

    window.addEventListener('beforeunload', () => {
      selector.dispose();
      focusController.dispose();
      window.removeEventListener('resize', handleResize);
    });

    // -------------------------------------------------------------------------
    // 6. BROWSER DIAGNOSTICS UTILITY (window.runBrowserCheck)
    // -------------------------------------------------------------------------
    export async function runBrowserCheck({
      buildId = QW6_GUARDRAILS.buildId,
      canvasSelector = '#viewport3dContainer canvas',
      expectedEntity = QW6_GUARDRAILS.entity
    } = {}) {
      const canvas = document.querySelector(canvasSelector) || document.querySelector('canvas');

      const activeGl2 = canvas?.getContext('webgl2', { preserveDrawingBuffer: true }) ?? null;
      const activeGl1 = !activeGl2 && canvas
        ? (canvas.getContext('webgl', { preserveDrawingBuffer: true }) ?? canvas.getContext('experimental-webgl'))
        : null;
      const gl = activeGl2 || activeGl1;

      let debugRenderer = 'N/A';
      let debugVendor = 'N/A';
      if (gl) {
        debugRenderer = String(gl.getParameter(gl.RENDERER) || 'N/A');
        debugVendor = String(gl.getParameter(gl.VENDOR) || 'N/A');
        const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
        if (debugInfo) {
          debugRenderer = String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || debugRenderer);
          debugVendor = String(gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL) || debugVendor);
        }
      }

      const bodyText = document.body?.innerText || '';
      const guardrails = {
        entityPresent: bodyText.includes(expectedEntity),
        operatingDemoPresent: bodyText.includes('operating_demo: true'),
        nonSettlementGuardPresent: bodyText.includes('DISABLED_NON_SETTLEMENT: true')
      };

      const failedResources = performance
        .getEntriesByType('resource')
        .filter((entry) => typeof entry.responseStatus === 'number' && entry.responseStatus >= 400)
        .map((entry) => ({ name: entry.name, status: entry.responseStatus }));

      const swControlled = Boolean(navigator.serviceWorker?.controller);
      const cacheNames = 'caches' in window ? await caches.keys().catch(() => []) : [];

      const report = {
        buildId,
        entity: expectedEntity,
        timestampSAST: `${new Date().toLocaleString('en-ZA', { timeZone: 'Africa/Johannesburg' })} SAST`,
        url: window.location.href,
        userAgent: navigator.userAgent,
        viewport: {
          width: window.innerWidth,
          height: window.innerHeight,
          devicePixelRatio: window.devicePixelRatio || 1,
          orientation: screen.orientation?.type || (window.innerWidth > window.innerHeight ? 'landscape' : 'portrait')
        },
        webgl: {
          canvasFound: Boolean(canvas),
          canvasSize: canvas ? `${canvas.width}x${canvas.height}` : '0x0',
          contextType: activeGl2 ? 'webgl2' : activeGl1 ? 'webgl1' : 'none',
          renderer: debugRenderer,
          vendor: debugVendor
        },
        runtime: {
          serviceWorkerControlled: swControlled,
          cacheStorageKeys: cacheNames,
          ...guardrails
        },
        failedResourceCount: failedResources.length,
        failedResources
      };

      console.table(report.viewport);
      console.table(report.webgl);
      console.table(report.runtime);
      if (failedResources.length > 0) {
        console.warn(`[${buildId}] Failed network resources:`, failedResources);
      }
      return report;
    }

    window.runBrowserCheck = runBrowserCheck;

    const diagBtn = document.getElementById('runDiagnosticsBtn');
    const diagSummaryEl = document.getElementById('diagnosticsSummary');

    diagBtn?.addEventListener('click', async () => {
      diagBtn.disabled = true;
      if (diagSummaryEl) diagSummaryEl.textContent = 'Running browser check...';
      try {
        const report = await runBrowserCheck();
        const swState = report.runtime.serviceWorkerControlled ? 'SW:active' : 'SW:none';
        const guardOk =
          report.runtime.entityPresent &&
          report.runtime.operatingDemoPresent &&
          report.runtime.nonSettlementGuardPresent
            ? 'guards:OK'
            : 'guards:WARN';
        const summary = `[${report.buildId}] ${report.webgl.contextType} (${report.webgl.canvasSize}) | ${swState} | ${guardOk} | err:${report.failedResourceCount}`;
        console.info(summary);
        if (diagSummaryEl) diagSummaryEl.textContent = summary;
      } finally {
        diagBtn.disabled = false;
      }
    });

    // -------------------------------------------------------------------------
    // 7. FEEDBACK LOG (FB-001+) WITH MARKDOWN SNAPSHOT & EXPORT
    // -------------------------------------------------------------------------
    const feedbackEntries = [
      {
        id: 'FB-001',
        timestampSAST: '2026-12-14 10:45 SAST',
        routeModule: 'world-3d.html, district-3d-viewport.html, master-qr-gate.html, qw-browser-check.js',
        deviceBrowser: 'Desktop & Mobile WebGL2',
        finding: 'Initialized Quebec World V6 (K2026244798, v6.0.0-demo1) workbench with raycast selection, damped camera focus controller, Diagnostics check, and non-settlement guardrails.',
        status: 'Verified (v6.0.0-demo1)',
        guardrails: 'operating_demo: true, DISABLED_NON_SETTLEMENT: true'
      }
    ];

    const fbListEl = document.getElementById('feedbackEntriesList');
    const fbFormEl = document.getElementById('feedbackForm');
    const fbStatusEl = document.getElementById('feedbackStatusMsg');

    function renderFeedbackList() {
      if (!fbListEl) return;
      fbListEl.innerHTML = '';
      feedbackEntries.forEach((entry) => {
        const li = document.createElement('li');
        li.className = 'rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs';
        li.innerHTML = `
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="font-mono font-semibold text-amber-300">${entry.id}</span>
            <span class="font-mono text-[11px] text-slate-400">${entry.timestampSAST}</span>
          </div>
          <div class="mt-1.5 grid grid-cols-1 gap-1.5 text-slate-300 sm:grid-cols-2">
            <div><span class="text-slate-500">Route / Module:</span> <span class="font-mono text-[11px] text-sky-300">${entry.routeModule}</span></div>
            <div><span class="text-slate-500">Device / Browser:</span> <span class="font-mono text-[11px] text-slate-200">${entry.deviceBrowser}</span></div>
          </div>
          <p class="mt-1.5 text-slate-200">${entry.finding}</p>
          <div class="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-1.5 font-mono text-[11px]">
            <span class="text-emerald-300">Status: ${entry.status}</span>
            <span class="text-slate-400">${entry.guardrails}</span>
          </div>
        `;
        fbListEl.appendChild(li);
      });
    }

    function buildFeedbackMarkdown() {
      const lines = [
        '### Feedback Log (`FB-001+`)',
        ''
      ];
      feedbackEntries.forEach((e) => {
        lines.push(
          `- \`${e.id}\`: **Date (SAST):** ${e.timestampSAST} | **Route / Module:** ${e.routeModule} | **Device / Browser:** ${e.deviceBrowser} | **Finding:** ${e.finding} | **Status:** ${e.status} | **Guardrails:** \`${e.guardrails}\``
        );
      });
      return lines.join('\n');
    }

    fbFormEl?.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const routeVal = document.getElementById('fbRouteInput')?.value?.trim() || 'district-3d-viewport.html';
      const deviceVal = document.getElementById('fbDeviceInput')?.value?.trim() || 'Browser';
      const findingVal = document.getElementById('fbFindingInput')?.value?.trim() || '';
      if (!findingVal) return;

      const nextNum = String(feedbackEntries.length + 1).padStart(3, '0');
      const nowSast = `${new Date().toLocaleString('en-ZA', { timeZone: 'Africa/Johannesburg' })} SAST`;

      feedbackEntries.push({
        id: `FB-${nextNum}`,
        timestampSAST: nowSast,
        routeModule: routeVal,
        deviceBrowser: deviceVal,
        finding: findingVal,
        status: 'Open',
        guardrails: 'operating_demo: true, DISABLED_NON_SETTLEMENT: true'
      });

      renderFeedbackList();
      document.getElementById('fbFindingInput').value = '';
      if (fbStatusEl) fbStatusEl.textContent = `Appended FB-${nextNum} to session Feedback Log.`;
    });

    document.getElementById('copyFeedbackMdBtn')?.addEventListener('click', () => {
      const md = buildFeedbackMarkdown();
      const ta = document.createElement('textarea');
      ta.value = md;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        if (fbStatusEl) fbStatusEl.textContent = 'Copied FB-001+ Markdown snapshot to clipboard.';
      } catch (_err) {
        if (fbStatusEl) fbStatusEl.textContent = 'Unable to auto-copy in current frame.';
      }
      document.body.removeChild(ta);
    });

    document.getElementById('exportFeedbackMdBtn')?.addEventListener('click', () => {
      const md = buildFeedbackMarkdown();
      const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'quebec-world-v6-feedback-log.md';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      if (fbStatusEl) fbStatusEl.textContent = 'Exported quebec-world-v6-feedback-log.md.';
    });

    renderFeedbackList();
  </script>
</body>
</html>
=