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
</html><!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Quebec World V6 — QR Session Gate, Printable Cards &amp; SW/CI Inspector (v6.0.0-demo1)</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet" />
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
    @media print {
      body {
        background: #ffffff !important;
        color: #0f172a !important;
      }
      .no-print {
        display: none !important;
      }
      .print-sheet {
        box-shadow: none !important;
        border: none !important;
        background: #ffffff !important;
        color: #0f172a !important;
        padding: 0 !important;
      }
      .print-card {
        break-inside: avoid;
        page-break-inside: avoid;
        border-color: #cbd5e1 !important;
        background: #ffffff !important;
        color: #0f172a !important;
      }
    }
  </style>
</head>
<body class="min-h-screen bg-slate-950 text-slate-100 antialiased selection:bg-amber-400/20 selection:text-amber-200">
  <!-- Non-Settlement Guardrails Header -->
  <header class="no-print sticky top-0 z-30 border-b border-slate-800/90 bg-slate-950/95 backdrop-blur">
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
          <span id="sastClock" class="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-xs text-slate-300">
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

      <!-- Browser Diagnostics Trigger -->
      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          id="runDiagnosticsBtn"
          class="rounded-xl border border-amber-400/40 bg-amber-400/15 px-3.5 py-2 text-xs font-semibold text-amber-200 transition hover:bg-amber-400/25 disabled:opacity-50"
        >
          Diagnostics
        </button>
        <span id="diagnosticsStatus" class="max-w-md truncate rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2 font-mono text-[11px] text-slate-300">
          Idle — runDiagnostics or window.runBrowserCheck()
        </span>
      </div>
    </div>

    <div class="border-t border-slate-800/70 bg-slate-900/60 px-4 py-1.5 text-center text-[11px] text-slate-400">
      Quebec World V6 Non-Settlement Demo Gate — Browser-only simulation; no real credentials, settlement balances, or live financial ledger.
    </div>
  </header>

  <main class="mx-auto max-w-7xl space-y-6 px-4 py-6">
    <!-- Section 1 & 2: Master QR Target Builder + Session & Gate Config -->
    <section class="no-print grid grid-cols-1 gap-6 lg:grid-cols-12">
      <!-- Left 7 Cols: Target Selector, Session Payload & Checksum -->
      <div class="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow-xl lg:col-span-7">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div>
            <h1 class="text-base font-semibold text-white">Master QR Session Gate &amp; Shareable URL Builder</h1>
            <p class="text-xs text-slate-400">Encodes deterministic non-settlement demo session config with UTF-8 Base64 + FNV-1a checksum.</p>
          </div>
          <span class="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 font-mono text-[11px] text-emerald-300">
            main • v6.0.0-demo1
          </span>
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label for="targetPageSelect" class="block text-xs font-medium text-slate-300">Target Prototype Page</label>
            <select
              id="targetPageSelect"
              class="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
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
          </div>

          <div>
            <label for="gateChannelInput" class="block text-xs font-medium text-slate-300">Gate / Counter Channel Tag</label>
            <input
              type="text"
              id="gateChannelInput"
              value="jozi-gate-counter-01"
              class="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 font-mono text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
            />
          </div>
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label for="cardLayoutMode" class="block text-xs font-medium text-slate-300">Printable Card Mode</label>
            <select
              id="cardLayoutMode"
              class="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
            >
              <option value="6-up" selected>6-Up Counter Card Grid (6 slots)</option>
              <option value="tent">Foldable Table Tent Preview (3 dual-face tents)</option>
            </select>
          </div>

          <div>
            <label for="cardCaptionInput" class="block text-xs font-medium text-slate-300">Counter / Booth Label</label>
            <input
              type="text"
              id="cardCaptionInput"
              value="Quebec World V6 — Demo Booth"
              class="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
            />
          </div>
        </div>

        <p id="targetNotesBox" class="rounded-xl border border-slate-800/90 bg-slate-950/70 p-3 text-xs text-slate-300"></p>

        <div class="grid grid-cols-1 gap-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 sm:grid-cols-3">
          <div>
            <div class="text-[10px] uppercase tracking-wider text-slate-400">FNV-1a Checksum</div>
            <div id="checksumDisplay" class="mt-1 font-mono text-sm font-semibold text-amber-300">--------</div>
          </div>
          <div class="sm:col-span-2">
            <div class="text-[10px] uppercase tracking-wider text-slate-400">Shareable Target URL</div>
            <div id="shareUrlDisplay" class="mt-1 break-all font-mono text-[11px] text-sky-300"></div>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2.5 pt-1">
          <a
            id="linkOpen3dHub"
            href="#"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center justify-center rounded-xl bg-amber-400 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-amber-300"
          >
            Open Full-world modular prototype
          </a>
          <button
            type="button"
            id="copyLinkBtn"
            class="rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-slate-500"
          >
            Copy Link
          </button>
          <button
            type="button"
            id="printSheetBtn"
            class="rounded-xl border border-sky-400/40 bg-sky-500/15 px-3.5 py-2 text-xs font-semibold text-sky-200 transition hover:bg-sky-500/25"
          >
            Print Cards (@media print)
          </button>
        </div>
        <div id="qrStatusFeedback" class="min-h-[16px] font-mono text-[11px] text-emerald-400"></div>
      </div>

      <!-- Right 5 Cols: Primary Master QR Canvas & Payload Preview -->
      <div class="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow-xl lg:col-span-5">
        <div class="space-y-3">
          <h2 class="text-base font-semibold text-white">Primary Master QR Matrix</h2>
          <p class="text-xs text-slate-400">Rendered deterministically on 2D canvas with finder markers and checksum seed.</p>
          <div class="flex items-center justify-center rounded-2xl border border-slate-800 bg-slate-950 p-4">
            <canvas
              id="masterQrCanvas"
              width="196"
              height="196"
              class="h-[196px] w-[196px] rounded-xl border border-slate-800 bg-white"
            ></canvas>
          </div>
          <div>
            <div class="text-[10px] uppercase tracking-wider text-slate-400">Encoded Non-Settlement Payload</div>
            <pre id="encodedPayloadPreview" class="mt-1 max-h-28 overflow-auto rounded-xl border border-slate-800 bg-slate-950 p-2.5 font-mono text-[10px] text-emerald-300"></pre>
          </div>
        </div>
      </div>
    </section>

    <!-- Section 3: Printable 6-Up Counter Card & Tent Preview -->
    <section class="print-sheet rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow-xl">
      <div class="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <h2 class="text-base font-semibold text-white">Printable Counter Card &amp; Tent Preview</h2>
          <p class="text-xs text-slate-400">Matches active layout mode (<span id="activeLayoutBadge" class="font-mono text-amber-300">6-up</span>) and hides non-print controls during print.</p>
        </div>
        <div class="no-print font-mono text-[11px] text-slate-400">
          Entity K2026244798 • v6.0.0-demo1 • Non-Settlement Demo
        </div>
      </div>

      <div id="printableCardsGrid" class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"></div>
    </section>

    <!-- Section 4: Service Worker (sw.js) & CI/CD (v6-verify.yml) Simulator + Bundle Export -->
    <section class="no-print grid grid-cols-1 gap-6 lg:grid-cols-12">
      <!-- Left 6 Cols: sw.js Precache Manifest Inspector -->
      <div class="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow-xl lg:col-span-6">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div>
            <h2 class="text-base font-semibold text-white">Service Worker (<code class="text-sky-300">sw.js</code>) Cache Manifest</h2>
            <p class="text-xs text-slate-400">Inspect and toggle precache asset coverage for <code class="text-amber-300">quebec-world-v6-v6.0.0-demo1</code>.</p>
          </div>
          <span id="swCoverageScore" class="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-xs text-emerald-300">
            0/0 cached
          </span>
        </div>

        <div id="swAssetChecklist" class="grid grid-cols-1 gap-2 sm:grid-cols-2"></div>

        <div class="rounded-xl border border-slate-800 bg-slate-950 p-3">
          <div class="text-[10px] uppercase tracking-wider text-slate-400">Generated sw.js Precache Array</div>
          <pre id="swManifestSnippet" class="mt-1.5 max-h-40 overflow-auto font-mono text-[11px] text-sky-300"></pre>
        </div>
      </div>

      <!-- Right 6 Cols: .github/workflows/v6-verify.yml Route & Guardrail Runner -->
      <div class="flex flex-col justify-between space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow-xl lg:col-span-6">
        <div class="space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <h2 class="text-base font-semibold text-white">CI/CD Simulator (<code class="text-amber-300">.github/workflows/v6-verify.yml</code>)</h2>
              <p class="text-xs text-slate-400">Simulates static asset, guardrail marker, SW coverage, and GitHub Pages HTTP route checks on <code class="text-slate-200">main</code>.</p>
            </div>
            <button
              type="button"
              id="runCiSimBtn"
              class="rounded-xl bg-emerald-400 px-3.5 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-300"
            >
              Run Verify Checks
            </button>
          </div>

          <div id="ciCheckResults" class="space-y-2 rounded-xl border border-slate-800 bg-slate-950/90 p-3 font-mono text-xs">
            <div class="text-slate-400">Click "Run Verify Checks" to evaluate guardrails, SW coverage, and route targets.</div>
          </div>
        </div>

        <div class="space-y-2.5 border-t border-slate-800 pt-4">
          <div class="flex flex-wrap items-center gap-2">
            <button
              type="button"
              id="copyGitPushBtn"
              class="rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-amber-400/50 hover:text-amber-200"
            >
              Copy Git Push Checklist (main)
            </button>
            <button
              type="button"
              id="exportBundleBtn"
              class="rounded-xl border border-sky-400/40 bg-sky-500/15 px-3.5 py-2 text-xs font-semibold text-sky-200 transition hover:bg-sky-500/25"
            >
              Export Verified Bundle Report (.json)
            </button>
          </div>
          <div id="ciBundleStatus" class="min-h-[16px] font-mono text-[11px] text-emerald-400"></div>
        </div>
      </div>
    </section>
  </main>

  <script type="module">
    // -------------------------------------------------------------------------
    // 1. NON-SETTLEMENT GUARDRAILS & PROTOTYPE TARGETS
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
        notes: 'Public 3D preview and GitHub Pages root hub (#home, #founder, #qr).'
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
        notes: 'Three.js CDN + modular src/. Founder/Private view is a browser-only simulation; missing GLBs fall back to wireframe placeholders.'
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

    function fnv1aHex(str) {
      let hash = 0x811c9dc5;
      for (let i = 0; i < str.length; i += 1) {
        hash ^= str.charCodeAt(i);
        hash = Math.imul(hash, 0x01000193);
      }
      return (hash >>> 0).toString(16).padStart(8, '0');
    }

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
        payload: safeCfg,
        url: `${target.url}${separator}qw6_qr=${encoded}&fnv1a=${checksum}#qw6=${encoded}`,
        checksum
      };
    }

    // -------------------------------------------------------------------------
    // 2. LIVE SAST CLOCK
    // -------------------------------------------------------------------------
    const sastClockEl = document.getElementById('sastClock');
    function tickSastClock() {
      const formatted = new Date().toLocaleString('en-ZA', {
        timeZone: 'Africa/Johannesburg',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
      if (sastClockEl) sastClockEl.textContent = `${formatted} SAST`;
    }
    tickSastClock();
    setInterval(tickSastClock, 1000);

    // -------------------------------------------------------------------------
    // 3. DETERMINISTIC 2D QR MATRIX RENDERER
    // -------------------------------------------------------------------------
    function drawQrMatrix(canvas, text, seedHex) {
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const gridSize = 25;
      const cell = Math.floor(canvas.width / gridSize);
      const pad = Math.floor((canvas.width - cell * gridSize) / 2);

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      let state = 0x243f6a88;
      const seedSource = `${text}#${seedHex}`;
      for (let i = 0; i < seedSource.length; i += 1) {
        state ^= seedSource.charCodeAt(i);
        state = Math.imul(state, 0x27d4eb2d);
      }

      const finderMask = (r, c) => {
        const boxes = [
          [0, 0],
          [0, gridSize - 7],
          [gridSize - 7, 0]
        ];
        for (const [br, bc] of boxes) {
          if (r >= br && r < br + 7 && c >= bc && c < bc + 7) {
            const onOuter = r === br || r === br + 6 || c === bc || c === bc + 6;
            const inCenter = r >= br + 2 && r <= br + 4 && c >= bc + 2 && c <= bc + 4;
            return onOuter || inCenter;
          }
        }
        return null;
      };

      ctx.fillStyle = '#090d16';
      for (let r = 0; r < gridSize; r += 1) {
        for (let c = 0; c < gridSize; c += 1) {
          const finderBit = finderMask(r, c);
          let fillDark = false;
          if (finderBit !== null) {
            fillDark = finderBit;
          } else {
            state ^= state << 13;
            state ^= state >>> 17;
            state ^= state << 5;
            fillDark = ((state >>> 0) & 1) === 1;
          }
          if (fillDark) {
            ctx.fillRect(pad + c * cell, pad + r * cell, cell, cell);
          }
        }
      }
    }

    // -------------------------------------------------------------------------
    // 4. MASTER QR BUILDER & PRINTABLE 6-UP / TENT CARDS
    // -------------------------------------------------------------------------
    const targetSelect = document.getElementById('targetPageSelect');
    const channelInput = document.getElementById('gateChannelInput');
    const cardLayoutSelect = document.getElementById('cardLayoutMode');
    const cardCaptionInput = document.getElementById('cardCaptionInput');
    const targetNotesBox = document.getElementById('targetNotesBox');
    const checksumDisplay = document.getElementById('checksumDisplay');
    const shareUrlDisplay = document.getElementById('shareUrlDisplay');
    const openLinkEl = document.getElementById('linkOpen3dHub');
    const masterQrCanvas = document.getElementById('masterQrCanvas');
    const encodedPayloadPreview = document.getElementById('encodedPayloadPreview');
    const qrStatusFeedback = document.getElementById('qrStatusFeedback');
    const printableCardsGrid = document.getElementById('printableCardsGrid');
    const activeLayoutBadge = document.getElementById('activeLayoutBadge');

    let latestBuiltTarget = null;

    function renderPrintableCards(built, mode, caption) {
      if (!printableCardsGrid) return;
      printableCardsGrid.innerHTML = '';
      if (activeLayoutBadge) activeLayoutBadge.textContent = mode;

      const slotCount = mode === 'tent' ? 3 : 6;
      for (let idx = 0; idx < slotCount; idx += 1) {
        const slotTag = mode === 'tent' ? `TENT-PANEL-${idx + 1} (A/B)` : `CARD-0${idx + 1}/06`;
        const card = document.createElement('article');
        card.className = 'print-card flex items-center justify-between gap-3 rounded-xl border border-slate-700/90 bg-slate-950/90 p-3.5';

        const infoDiv = document.createElement('div');
        infoDiv.className = 'min-w-0 flex-1 space-y-1';
        infoDiv.innerHTML = `
          <div class="font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-400">${slotTag} • ${QW6_GUARDRAILS.entity}</div>
          <div class="truncate text-xs font-semibold text-white">${caption || built.target.label}</div>
          <div class="truncate font-mono text-[11px] text-sky-300">${built.target.relativePath}</div>
          <div class="font-mono text-[10px] text-slate-400">FNV-1a: ${built.checksum} • DEMO ONLY</div>
        `;

        const miniCanvas = document.createElement('canvas');
        miniCanvas.width = 84;
        miniCanvas.height = 84;
        miniCanvas.className = 'h-[84px] w-[84px] shrink-0 rounded-lg border border-slate-700 bg-white';
        drawQrMatrix(miniCanvas, `${built.url}#slot=${idx + 1}`, `${built.checksum}-${idx + 1}`);

        card.appendChild(infoDiv);
        card.appendChild(miniCanvas);
        printableCardsGrid.appendChild(card);
      }
    }

    function updateMasterQrAndCards() {
      const targetKey = targetSelect?.value || 'full_world_prototype';
      const channel = channelInput?.value?.trim() || 'jozi-gate-counter-01';
      const layoutMode = cardLayoutSelect?.value || '6-up';
      const caption = cardCaptionInput?.value?.trim() || 'Quebec World V6 — Demo Booth';

      const built = buildMasterQrTargetUrl(
        targetKey,
        {
          channel,
          layout: layoutMode,
          caption
        },
        fnv1aHex
      );
      latestBuiltTarget = built;

      if (targetNotesBox) targetNotesBox.textContent = built.target.notes;
      if (checksumDisplay) checksumDisplay.textContent = built.checksum;
      if (shareUrlDisplay) shareUrlDisplay.textContent = built.url;
      if (openLinkEl) {
        openLinkEl.href = built.url;
        openLinkEl.textContent = `Open ${built.target.label}`;
      }
      if (encodedPayloadPreview) {
        encodedPayloadPreview.textContent = JSON.stringify(built.payload, null, 2);
      }

      drawQrMatrix(masterQrCanvas, built.url, built.checksum);
      renderPrintableCards(built, layoutMode, caption);
    }

    [targetSelect, channelInput, cardLayoutSelect, cardCaptionInput].forEach((el) => {
      el?.addEventListener('input', updateMasterQrAndCards);
      el?.addEventListener('change', updateMasterQrAndCards);
    });

    document.getElementById('copyLinkBtn')?.addEventListener('click', () => {
      const urlText = latestBuiltTarget?.url || '';
      if (!urlText) return;
      const ta = document.createElement('textarea');
      ta.value = urlText;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        if (qrStatusFeedback) qrStatusFeedback.textContent = `Copied link (${latestBuiltTarget.checksum}) to clipboard.`;
      } catch (_e) {
        if (qrStatusFeedback) qrStatusFeedback.textContent = 'Clipboard copy unavailable in restricted frame.';
      }
      document.body.removeChild(ta);
    });

    document.getElementById('printSheetBtn')?.addEventListener('click', () => {
      window.print();
    });

    updateMasterQrAndCards();

    // -------------------------------------------------------------------------
    // 5. SERVICE WORKER (sw.js) PRECACHE COVERAGE INSPECTOR
    // -------------------------------------------------------------------------
    const SW_ASSETS = [
      './',
      './index.html',
      './world-3d.html',
      './district-3d-viewport.html',
      './master-qr-gate.html',
      './qr-counter-cards.html',
      './unified-dashboard-demo.html',
      './full-world-prototype.html',
      './qw6-qr-social-entry.html',
      './founder-mobile.html',
      './src/config/prototype-targets.js',
      './qw-browser-check.js',
      './quebec-archipelago-selector.js',
      './quebec-camera-focus.js'
    ];

    const includedSet = new Set(SW_ASSETS);
    const swChecklistEl = document.getElementById('swAssetChecklist');
    const swScoreEl = document.getElementById('swCoverageScore');
    const swSnippetEl = document.getElementById('swManifestSnippet');

    function renderSwInspector() {
      if (!swChecklistEl) return;
      swChecklistEl.innerHTML = '';

      SW_ASSETS.forEach((assetPath) => {
        const checked = includedSet.has(assetPath);
        const label = document.createElement('label');
        label.className = 'flex cursor-pointer items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/80 px-3 py-2 font-mono text-[11px] text-slate-200 hover:border-slate-700';

        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = checked;
        cb.className = 'h-3.5 w-3.5 rounded border-slate-600 bg-slate-900 text-amber-400 focus:ring-0';
        cb.addEventListener('change', () => {
          if (cb.checked) {
            includedSet.add(assetPath);
          } else {
            includedSet.delete(assetPath);
          }
          renderSwInspector();
        });

        const span = document.createElement('span');
        span.className = 'truncate';
        span.textContent = assetPath;

        label.appendChild(cb);
        label.appendChild(span);
        swChecklistEl.appendChild(label);
      });

      if (swScoreEl) {
        swScoreEl.textContent = `${includedSet.size}/${SW_ASSETS.length} cached`;
      }

      if (swSnippetEl) {
        const arrText = Array.from(includedSet).map((p) => `  '${p}'`).join(',\n');
        swSnippetEl.textContent = `const QW6_CACHE_NAME = 'quebec-world-v6-${QW6_GUARDRAILS.buildId}';\nconst QW6_CORE_ASSETS = [\n${arrText}\n];`;
      }
    }

    renderSwInspector();

    // -------------------------------------------------------------------------
    // 6. CI/CD SIMULATOR (v6-verify.yml) & BUNDLE / GIT CHECKLIST EXPORT
    // -------------------------------------------------------------------------
    const ciResultsEl = document.getElementById('ciCheckResults');
    const ciBundleStatusEl = document.getElementById('ciBundleStatus');
    let lastCiRun = null;

    function runCiVerificationSimulation() {
      const checks = [];

      // Check 1: Non-settlement demo guardrails
      const guardrailsValid =
        QW6_GUARDRAILS.entity === 'K2026244798' &&
        QW6_GUARDRAILS.operating_demo === true &&
        QW6_GUARDRAILS.DISABLED_NON_SETTLEMENT === true &&
        QW6_GUARDRAILS.simulation_only === true &&
        QW6_GUARDRAILS.real_financial_data === false;
      checks.push({
        name: 'Guardrails: Entity K2026244798 + non-settlement flags',
        passed: guardrailsValid,
        detail: guardrailsValid ? 'operating_demo=true, DISABLED_NON_SETTLEMENT=true' : 'Guardrail mismatch'
      });

      // Check 2: All 8 prototype targets present in QW6_PROTOTYPE_TARGETS
      const targetKeys = Object.keys(QW6_PROTOTYPE_TARGETS);
      checks.push({
        name: 'Config: QW6_PROTOTYPE_TARGETS route registry',
        passed: targetKeys.length >= 8,
        detail: `${targetKeys.length} prototype targets registered`
      });

      // Check 3: sw.js core precache coverage
      const swComplete = includedSet.size === SW_ASSETS.length;
      checks.push({
        name: 'Service Worker (sw.js): Core asset coverage',
        passed: swComplete,
        detail: `${includedSet.size}/${SW_ASSETS.length} assets selected`
      });

      // Check 4: Master QR URL & FNV-1a checksum integrity
      const qrValid = Boolean(latestBuiltTarget?.url) && /^[0-9a-f]{8}$/i.test(latestBuiltTarget?.checksum || '');
      checks.push({
        name: 'QR Gate: UTF-8 Base64 + FNV-1a checksum URL',
        passed: qrValid,
        detail: qrValid ? `fnv1a=${latestBuiltTarget.checksum}` : 'Invalid checksum'
      });

      // Check 5: GitHub Pages base route structure
      const pagesRouteValid = Object.values(QW6_PROTOTYPE_TARGETS).every((t) =>
        t.url.startsWith('https://vumilegabelana-droid.github.io/Quebec-World-V6/')
      );
      checks.push({
        name: 'GitHub Pages: Base route prefix alignment',
        passed: pagesRouteValid,
        detail: 'https://vumilegabelana-droid.github.io/Quebec-World-V6/'
      });

      lastCiRun = {
        timestampSAST: sastClockEl?.textContent || new Date().toISOString(),
        entity: QW6_GUARDRAILS.entity,
        buildId: QW6_GUARDRAILS.buildId,
        guardrails: QW6_GUARDRAILS,
        checks,
        allPassed: checks.every((c) => c.passed)
      };

      if (ciResultsEl) {
        ciResultsEl.innerHTML = '';
        checks.forEach((chk) => {
          const row = document.createElement('div');
          row.className = 'flex items-center justify-between gap-2 rounded-lg border border-slate-800/90 bg-slate-900/70 px-3 py-2';
          row.innerHTML = `
            <span class="${chk.passed ? 'text-emerald-300' : 'text-rose-300'}">${chk.passed ? 'PASS' : 'FAIL'} — ${chk.name}</span>
            <span class="text-[11px] text-slate-400">${chk.detail}</span>
          `;
          ciResultsEl.appendChild(row);
        });
      }
    }

    document.getElementById('runCiSimBtn')?.addEventListener('click', runCiVerificationSimulation);
    runCiVerificationSimulation();

    document.getElementById('copyGitPushBtn')?.addEventListener('click', () => {
      const checklist = [
        '# Quebec World V6 (v6.0.0-demo1, Entity K2026244798) — Git Push Checklist (main)',
        'git checkout main',
        'git status',
        'git add quebec-world-v6-qr-ci-inspector.html src/config/prototype-targets.js sw.js .github/workflows/v6-verify.yml',
        'git commit -m "feat(v6): add QR session gate, printable cards, and SW/CI inspector workbench on main"',
        'git push origin main'
      ].join('\n');

      const ta = document.createElement('textarea');
      ta.value = checklist;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        if (ciBundleStatusEl) ciBundleStatusEl.textContent = 'Copied Git push checklist for main to clipboard.';
      } catch (_e) {
        if (ciBundleStatusEl) ciBundleStatusEl.textContent = 'Unable to copy checklist in restricted frame.';
      }
      document.body.removeChild(ta);
    });

    document.getElementById('exportBundleBtn')?.addEventListener('click', () => {
      const bundle = {
        ...QW6_GUARDRAILS,
        exportedAtSAST: sastClockEl?.textContent || new Date().toISOString(),
        activeTarget: latestBuiltTarget,
        swCacheAssets: Array.from(includedSet),
        ciVerification: lastCiRun
      };
      const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'qw6-v6.0.0-demo1-verified-bundle.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      if (ciBundleStatusEl) ciBundleStatusEl.textContent = 'Exported qw6-v6.0.0-demo1-verified-bundle.json.';
    });

    // -------------------------------------------------------------------------
    // 7. BROWSER DIAGNOSTICS RUNNER (window.runBrowserCheck)
    // -------------------------------------------------------------------------
    export async function runBrowserCheck({
      buildId = QW6_GUARDRAILS.buildId,
      canvasSelector = '#masterQrCanvas',
      expectedEntity = QW6_GUARDRAILS.entity
    } = {}) {
      const canvas = document.querySelector(canvasSelector) || document.querySelector('canvas');
      const gl2 = canvas?.getContext('webgl2') ?? null;
      const gl1 = !gl2 && canvas ? (canvas.getContext('webgl') ?? canvas.getContext('experimental-webgl')) : null;
      const ctx2d = !gl2 && !gl1 && canvas ? canvas.getContext('2d') : null;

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
        timestampSAST: sastClockEl?.textContent || `${new Date().toLocaleString('en-ZA', { timeZone: 'Africa/Johannesburg' })} SAST`,
        url: window.location.href,
        userAgent: navigator.userAgent,
        viewport: {
          width: window.innerWidth,
          height: window.innerHeight,
          devicePixelRatio: window.devicePixelRatio || 1,
          orientation: screen.orientation?.type || (window.innerWidth > window.innerHeight ? 'landscape' : 'portrait')
        },
        canvasContext: {
          canvasFound: Boolean(canvas),
          canvasSize: canvas ? `${canvas.width}x${canvas.height}` : '0x0',
          contextMode: gl2 ? 'webgl2' : gl1 ? 'webgl1' : ctx2d ? '2d' : 'none'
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
      console.table(report.canvasContext);
      console.table(report.runtime);
      if (failedResources.length > 0) {
        console.warn(`[${buildId}] Failed network resources:`, failedResources);
      }
      return report;
    }

    window.runBrowserCheck = runBrowserCheck;

    const diagBtn = document.getElementById('runDiagnosticsBtn');
    const diagStatusEl = document.getElementById('diagnosticsStatus');

    diagBtn?.addEventListener('click', async () => {
      diagBtn.disabled = true;
      if (diagStatusEl) diagStatusEl.textContent = 'Running browser check...';
      try {
        const report = await runBrowserCheck();
        const guardOk =
          report.runtime.entityPresent &&
          report.runtime.operatingDemoPresent &&
          report.runtime.nonSettlementGuardPresent
            ? 'guards:OK'
            : 'guards:WARN';
        const swFlag = report.runtime.serviceWorkerControlled ? 'SW:active' : 'SW:none';
        const summary = `[${report.buildId}] ctx:${report.canvasContext.contextMode} (${report.canvasContext.canvasSize}) | ${swFlag} | ${guardOk} | err:${report.failedResourceCount}`;
        console.info(summary);
        if (diagStatusEl) diagStatusEl.textContent = summary;
      } finally {
        diagBtn.disabled = false;
      }
    });
  </script>
</body>
</html><!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Quebec World V6 — Founder Mobile OS, Telemetry &amp; Governance Console (v6.0.0-demo1)</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet" />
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
  </style>
</head>
<body class="min-h-screen bg-slate-950 text-slate-100 antialiased selection:bg-amber-400/25 selection:text-amber-200">
  <!-- Executive Top Bar: Entity, Release, Non-Settlement Guardrails & Live SAST Clock -->
  <header class="sticky top-0 z-30 border-b border-slate-800/90 bg-slate-950/95 backdrop-blur">
    <div class="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
      <div class="space-y-1.5">
        <div class="flex flex-wrap items-center gap-2">
          <span class="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/45 bg-amber-500/10 px-2.5 py-1 font-mono text-xs font-semibold text-amber-300">
            <span class="h-2 w-2 rounded-full bg-amber-400"></span>
            Entity K2026244798
          </span>
          <span class="rounded-xl border border-sky-400/35 bg-sky-500/10 px-2.5 py-1 font-mono text-xs font-medium text-sky-300">
            v6.0.0-demo1
          </span>
          <span id="sastClockDisplay" class="rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-xs text-amber-200">
            SAST: --:--:--
          </span>
        </div>
        <div class="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
          <span class="rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-2 py-0.5 text-emerald-300">operating_demo: true</span>
          <span class="rounded-lg border border-rose-500/35 bg-rose-500/10 px-2 py-0.5 text-rose-300">DISABLED_NON_SETTLEMENT: true</span>
          <span class="rounded-lg border border-amber-500/25 bg-amber-500/10 px-2 py-0.5 text-amber-200">NON-FINANCIAL SIMULATION ONLY</span>
        </div>
      </div>

      <!-- Primary View Switcher -->
      <nav aria-label="Founder Mobile OS Views" class="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          data-tab="telemetry"
          id="tabBtnTelemetry"
          class="tab-btn rounded-xl border border-amber-400 bg-amber-400 px-3.5 py-2 text-xs font-semibold text-slate-950 transition"
        >
          1. Telemetry &amp; Gateway
        </button>
        <button
          type="button"
          data-tab="governance"
          id="tabBtnGovernance"
          class="tab-btn rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-amber-400/50 hover:text-amber-200"
        >
          2. Governance &amp; Delegation
        </button>
        <button
          type="button"
          data-tab="runbook"
          id="tabBtnRunbook"
          class="tab-btn rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-amber-400/50 hover:text-amber-200"
        >
          3. Release &amp; Push Runbook
        </button>
      </nav>
    </div>

    <div class="border-t border-slate-800/80 bg-slate-900/70 px-4 py-1.5 text-center text-[11px] text-slate-400">
      Browser-only simulation for Quebec World V6 (<span class="font-mono text-amber-300">operating_demo: true</span>, <span class="font-mono text-rose-300">DISABLED_NON_SETTLEMENT: true</span>). Zero real financial balances, settlement claims, or live authentication.
    </div>
  </header>

  <main class="mx-auto max-w-7xl space-y-6 px-4 py-6">
    <!-- =====================================================================
         TAB 1: FOUNDER MOBILE TELEMETRY & GATEWAY (:8787 + 12 CAMS + QBC SIM)
         ===================================================================== -->
    <section id="tabPanelTelemetry" class="tab-panel space-y-6">
      <div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <!-- Gateway :8787 Simulation & Offline Fallback -->
        <div class="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/85 p-5 shadow-xl lg:col-span-5">
          <div class="flex items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <h1 class="text-base font-semibold text-white">Gateway :8787 Simulation &amp; Fallback</h1>
              <p class="text-xs text-slate-400">Local simulation bridge with automatic offline/sandbox fallback.</p>
            </div>
            <span id="gatewayModeBadge" class="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-1 font-mono text-[11px] text-emerald-300">
              :8787 SIM-ONLINE
            </span>
          </div>

          <div class="grid grid-cols-2 gap-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 font-mono text-xs">
            <div>
              <div class="text-[10px] uppercase tracking-wider text-slate-400">Bridge Endpoint</div>
              <div id="gatewayEndpointText" class="mt-1 text-amber-300">http://127.0.0.1:8787/sim</div>
            </div>
            <div>
              <div class="text-[10px] uppercase tracking-wider text-slate-400">Simulated Latency</div>
              <div id="gatewayLatencyText" class="mt-1 text-sky-300">14 ms (mock)</div>
            </div>
            <div>
              <div class="text-[10px] uppercase tracking-wider text-slate-400">Offline Fallback</div>
              <div id="offlineFallbackState" class="mt-1 text-emerald-300">Armed (Local Cache)</div>
            </div>
            <div>
              <div class="text-[10px] uppercase tracking-wider text-slate-400">Settlement Guard</div>
              <div class="mt-1 text-rose-300">DISABLED_NON_SETTLEMENT</div>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <button
              type="button"
              id="pingGatewayBtn"
              class="rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-semibold text-slate-950 transition hover:bg-amber-300"
            >
              Ping :8787 Sim
            </button>
            <button
              type="button"
              id="toggleOfflineFallbackBtn"
              class="rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-amber-400/50 hover:text-amber-200"
            >
              Simulate Offline Fallback
            </button>
          </div>
          <div id="gatewayActionLog" class="min-h-[18px] font-mono text-[11px] text-emerald-400"></div>
        </div>

        <!-- Simulated QBC Non-Settlement Ledger -->
        <div class="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/85 p-5 shadow-xl lg:col-span-7">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <h2 class="text-base font-semibold text-white">Simulated QBC Non-Settlement Ledger</h2>
              <p class="text-xs text-slate-400">Strictly non-financial simulation units; zero real-world monetary value or settlement.</p>
            </div>
            <span class="rounded-xl border border-amber-400/40 bg-amber-500/10 px-2.5 py-1 font-mono text-[11px] text-amber-300">
              NON-FINANCIAL SIMULATION ONLY
            </span>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/20 bg-slate-950/90 p-3.5">
            <div>
              <div class="text-[10px] uppercase tracking-wider text-slate-400">Simulated QBC Demo Balance (Non-Financial)</div>
              <div id="simQbcBalance" class="mt-1 font-mono text-xl font-bold text-amber-300">12,450.00 QBC (SIM)</div>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <button
                type="button"
                id="appendSimQbcTxBtn"
                class="rounded-xl border border-amber-400/40 bg-amber-400/15 px-3 py-2 text-xs font-semibold text-amber-200 transition hover:bg-amber-400/25"
              >
                + Record Sim QBC Event
              </button>
            </div>
          </div>

          <div class="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/70">
            <table class="w-full text-left font-mono text-xs">
              <thead class="border-b border-slate-800 bg-slate-900/90 text-[11px] uppercase text-slate-400">
                <tr>
                  <th class="px-3 py-2">Sim TX ID</th>
                  <th class="px-3 py-2">District / Event</th>
                  <th class="px-3 py-2">Sim Delta (QBC-SIM)</th>
                  <th class="px-3 py-2">Guardrail Tag</th>
                </tr>
              </thead>
              <tbody id="simLedgerBody" class="divide-y divide-slate-800/70 text-slate-200"></tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- 12-Camera Telemetry Grid Toggles -->
      <div class="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/85 p-5 shadow-xl">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div>
            <h2 class="text-base font-semibold text-white">12-Camera Telemetry Grid Toggles</h2>
            <p class="text-xs text-slate-400">Toggle active/standby state across Jozi modular, 54-island cluster, and 10-atoll simulation feeds.</p>
          </div>
          <div class="flex items-center gap-2">
            <span id="activeCamCountBadge" class="rounded-xl border border-sky-400/35 bg-sky-500/10 px-2.5 py-1 font-mono text-xs text-sky-300">
              0/12 CAMS ACTIVE
            </span>
            <button
              type="button"
              id="toggleAllCamsBtn"
              class="rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-amber-400/50 hover:text-amber-200"
            >
              Toggle All Cams
            </button>
          </div>
        </div>

        <div id="cameraGrid12" class="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"></div>
      </div>

      <!-- Chained FNV-1a Audit Log -->
      <div class="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/85 p-5 shadow-xl">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div>
            <h2 class="text-base font-semibold text-white">Chained FNV-1a Audit Log</h2>
            <p class="text-xs text-slate-400">Each entry hashes <code class="text-amber-300">prevHash + payload + timestampSAST</code> via FNV-1a 32-bit hex.</p>
          </div>
          <div class="flex items-center gap-2">
            <span id="auditChainStatus" class="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-1 font-mono text-xs text-emerald-300">
              CHAIN VERIFIED
            </span>
            <button
              type="button"
              id="appendAuditCheckpointBtn"
              class="rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-amber-400/50 hover:text-amber-200"
            >
              + Append Checkpoint
            </button>
          </div>
        </div>

        <div id="chainedAuditList" class="space-y-2 font-mono text-xs"></div>
      </div>
    </section>

    <!-- =====================================================================
         TAB 2: GOVERNANCE & DUTY DELEGATION MATRIX
         ===================================================================== -->
    <section id="tabPanelGovernance" class="tab-panel hidden space-y-6">
      <div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <!-- CEO vs BizDev Duty Delegation -->
        <div class="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/85 p-5 shadow-xl lg:col-span-7">
          <div class="border-b border-slate-800 pb-3">
            <h2 class="text-base font-semibold text-white">Governance &amp; Duty Delegation Matrix</h2>
            <p class="text-xs text-slate-400">Clear functional separation for Entity <span class="font-mono text-amber-300">K2026244798</span> (<span class="font-mono text-sky-300">v6.0.0-demo1</span>).</p>
          </div>

          <div class="space-y-3">
            <div class="rounded-xl border border-amber-400/30 bg-slate-950/85 p-4">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="font-mono text-xs font-semibold uppercase tracking-wider text-amber-300">CEO Mandate — Architecture &amp; 3D</span>
                <span class="rounded-md border border-amber-400/30 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] text-amber-200">TECHNICAL &amp; 3D SCOPE</span>
              </div>
              <p class="mt-2 text-xs leading-relaxed text-slate-300">
                Owns 3D world architecture, Jozi modular district layout, 54+10 archipelago scene geometry, camera focus/raycast modules, Three.js viewport rendering, browser diagnostics, and non-settlement simulation guardrails.
              </p>
            </div>

            <div class="rounded-xl border border-sky-400/30 bg-slate-950/85 p-4">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="font-mono text-xs font-semibold uppercase tracking-wider text-sky-300">Delegated Commercial, Licensing, Tax &amp; BizDev</span>
                <span class="font-mono text-xs text-amber-300">junior.gcaba@gmail.com</span>
              </div>
              <p class="mt-2 text-xs leading-relaxed text-slate-300">
                Delegated authority and coordination for commercial partnerships, licensing structures, tax compliance alignment, and business development workflows under <span class="font-mono text-emerald-300">operating_demo: true</span> and <span class="font-mono text-rose-300">DISABLED_NON_SETTLEMENT: true</span>.
              </p>
            </div>

            <div class="rounded-xl border border-emerald-400/30 bg-slate-950/85 p-4">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-300">Shareholder Disclosure Routing</span>
                <span class="rounded-md border border-emerald-400/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-200">DUAL RECIPIENT ROUTING</span>
              </div>
              <div class="mt-2 space-y-1.5 font-mono text-xs text-slate-200">
                <div class="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-2">
                  <span>Primary Shareholder / BizDev Route</span>
                  <span class="text-amber-300">junior.gcaba@gmail.com</span>
                </div>
                <div class="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-2">
                  <span>Secondary Shareholder Disclosure Route</span>
                  <span class="text-sky-300">skyndaba1212@gmail.com</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- TIA Case Ref 1-44436 & Compliance Checklist -->
        <div class="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/85 p-5 shadow-xl lg:col-span-5">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <h2 class="text-base font-semibold text-white">TIA Case Ref &amp; Compliance Checklist</h2>
              <p class="text-xs text-slate-400">Reference tracking and non-settlement verification items.</p>
            </div>
            <span class="rounded-xl border border-amber-400/40 bg-amber-500/10 px-2.5 py-1 font-mono text-xs font-semibold text-amber-300">
              TIA Ref: 1-44436
            </span>
          </div>

          <div id="complianceChecklistContainer" class="space-y-2.5"></div>
          <div id="complianceScoreSummary" class="rounded-xl border border-slate-800 bg-slate-950/90 p-3 font-mono text-xs text-emerald-300"></div>
        </div>
      </div>
    </section>

    <!-- =====================================================================
         TAB 3: RELEASE & PUSH RUNBOOK + DIAGNOSTICS
         ===================================================================== -->
    <section id="tabPanelRunbook" class="tab-panel hidden space-y-6">
      <div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <!-- Git Commands & Browser Diagnostics Runner -->
        <div class="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/85 p-5 shadow-xl lg:col-span-6">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <h2 class="text-base font-semibold text-white">Release &amp; Push Commands (<code class="text-amber-300">main</code>)</h2>
              <p class="text-xs text-slate-400">Copyable workflow commands for <code class="text-sky-300">v6.0.0-demo1</code> on <code class="text-slate-200">main</code>.</p>
            </div>
            <button
              type="button"
              id="copyGitRunbookBtn"
              class="rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-semibold text-slate-950 transition hover:bg-amber-300"
            >
              Copy Git Commands
            </button>
          </div>

          <pre id="gitRunbookCommands" class="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-emerald-300">git checkout main
git add .
git commit -m "release(v6): finalize v6.0.0-demo1 founder OS, governance, and diagnostics on main"
git push origin main</pre>
          <div id="runbookCopyStatus" class="min-h-[16px] font-mono text-[11px] text-emerald-400"></div>

          <!-- Diagnostics Button + Console + Status Summary -->
          <div class="space-y-3 rounded-xl border border-slate-800 bg-slate-950/85 p-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 class="text-sm font-semibold text-white">Browser Diagnostics (<code class="text-amber-300">window.runBrowserCheck</code>)</h3>
                <p class="text-xs text-slate-400">Logs structured telemetry table &amp; summary to console and updates status readout.</p>
              </div>
              <button
                type="button"
                id="runbookDiagnosticsBtn"
                class="rounded-xl border border-amber-400/45 bg-amber-400/15 px-3.5 py-2 text-xs font-semibold text-amber-200 transition hover:bg-amber-400/25 disabled:opacity-50"
              >
                Run Diagnostics
              </button>
            </div>
            <div id="runbookDiagnosticsStatus" class="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 font-mono text-[11px] text-slate-300">
              Diagnostics not yet executed in this session.
            </div>
            <pre id="runbookDiagnosticsJson" class="max-h-44 overflow-auto rounded-lg border border-slate-800 bg-slate-950 p-2.5 font-mono text-[10px] text-sky-300">{}</pre>
          </div>
        </div>

        <!-- Route Matrix -->
        <div class="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/85 p-5 shadow-xl lg:col-span-6">
          <div class="border-b border-slate-800 pb-3">
            <h2 class="text-base font-semibold text-white">Quebec World V6 Route Matrix</h2>
            <p class="text-xs text-slate-400">Verified routes and modules on <code class="text-amber-300">main</code> (<span class="font-mono text-sky-300">https://vumilegabelana-droid.github.io/Quebec-World-V6/</span>).</p>
          </div>

          <div class="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/70">
            <table class="w-full text-left text-xs">
              <thead class="border-b border-slate-800 bg-slate-900 text-[11px] uppercase text-slate-400">
                <tr>
                  <th class="px-3 py-2">Route / File</th>
                  <th class="px-3 py-2">Role</th>
                  <th class="px-3 py-2">Mode</th>
                </tr>
              </thead>
              <tbody id="routeMatrixTbody" class="divide-y divide-slate-800/70 font-mono text-[11px]"></tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  </main>

  <script type="module">
    // -------------------------------------------------------------------------
    // 1. NON-SETTLEMENT GUARDRAILS & GOVERNANCE CONSTANTS
    // -------------------------------------------------------------------------
    const FOUNDER_OS_CONFIG = Object.freeze({
      entity: 'K2026244798',
      release: 'v6.0.0-demo1',
      operating_demo: true,
      DISABLED_NON_SETTLEMENT: true,
      simulation_only: true,
      real_financial_data: false,
      tiaCaseRef: '1-44436',
      bizDevDelegate: 'junior.gcaba@gmail.com',
      shareholderDisclosure: [
        'junior.gcaba@gmail.com',
        'skyndaba1212@gmail.com'
      ]
    });

    // -------------------------------------------------------------------------
    // 2. LIVE SAST CLOCK
    // -------------------------------------------------------------------------
    const sastClockEl = document.getElementById('sastClockDisplay');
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
      if (sastClockEl) {
        sastClockEl.textContent = `${nowStr} SAST`;
      }
    }
    updateSastClock();
    setInterval(updateSastClock, 1000);

    // -------------------------------------------------------------------------
    // 3. TAB SWITCHING CONTROLLER
    // -------------------------------------------------------------------------
    const tabButtons = Array.from(document.querySelectorAll('.tab-btn'));
    const tabPanels = {
      telemetry: document.getElementById('tabPanelTelemetry'),
      governance: document.getElementById('tabPanelGovernance'),
      runbook: document.getElementById('tabPanelRunbook')
    };

    function activateTab(tabName) {
      tabButtons.forEach((btn) => {
        const isActive = btn.dataset.tab === tabName;
        btn.className = isActive
          ? 'tab-btn rounded-xl border border-amber-400 bg-amber-400 px-3.5 py-2 text-xs font-semibold text-slate-950 transition'
          : 'tab-btn rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-amber-400/50 hover:text-amber-200';
      });
      Object.entries(tabPanels).forEach(([key, panel]) => {
        if (!panel) return;
        panel.classList.toggle('hidden', key !== tabName);
      });
    }

    tabButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.tab) activateTab(btn.dataset.tab);
      });
    });

    // -------------------------------------------------------------------------
    // 4. FNV-1a 32-BIT CHECKSUM & CHAINED AUDIT LOG
    // -------------------------------------------------------------------------
    function fnv1aHex(str) {
      let hash = 0x811c9dc5;
      for (let i = 0; i < str.length; i += 1) {
        hash ^= str.charCodeAt(i);
        hash = Math.imul(hash, 0x01000193);
      }
      return (hash >>> 0).toString(16).padStart(8, '0');
    }

    const auditChain = [];
    const auditListEl = document.getElementById('chainedAuditList');

    function appendAuditEntry(eventLabel, detailText) {
      const prevHash = auditChain.length > 0 ? auditChain[auditChain.length - 1].hash : '00000000';
      const ts = sastClockEl?.textContent || `${new Date().toLocaleString('en-ZA', { timeZone: 'Africa/Johannesburg' })} SAST`;
      const payload = `${prevHash}|${FOUNDER_OS_CONFIG.entity}|${FOUNDER_OS_CONFIG.release}|${eventLabel}|${detailText}|${ts}`;
      const hash = fnv1aHex(payload);

      auditChain.push({
        seq: auditChain.length + 1,
        ts,
        eventLabel,
        detailText,
        prevHash,
        hash
      });
      renderAuditChain();
    }

    function renderAuditChain() {
      if (!auditListEl) return;
      auditListEl.innerHTML = '';
      auditChain.slice().reverse().forEach((item) => {
        const row = document.createElement('div');
        row.className = 'rounded-xl border border-slate-800 bg-slate-950/90 p-3';
        row.innerHTML = `
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-amber-300">#${String(item.seq).padStart(3, '0')} • ${item.eventLabel}</span>
            <span class="text-[11px] text-slate-400">${item.ts}</span>
          </div>
          <div class="mt-1 text-[11px] text-slate-200">${item.detailText}</div>
          <div class="mt-1.5 flex flex-wrap gap-3 text-[10px] text-sky-300">
            <span>prev: ${item.prevHash}</span>
            <span class="text-emerald-300">fnv1a: ${item.hash}</span>
          </div>
        `;
        auditListEl.appendChild(row);
      });
    }

    appendAuditEntry('BOOT_SIM', 'Founder Mobile OS initialized in non-settlement simulation mode (operating_demo: true).');
    appendAuditEntry('TIA_REF_BIND', 'Bound TIA Case Ref 1-44436 and shareholder disclosure routes.');

    document.getElementById('appendAuditCheckpointBtn')?.addEventListener('click', () => {
      appendAuditEntry('MANUAL_CHECKPOINT', 'Founder verified telemetry & non-settlement guardrails.');
    });

    // -------------------------------------------------------------------------
    // 5. GATEWAY :8787 SIMULATION & OFFLINE FALLBACK
    // -------------------------------------------------------------------------
    let offlineFallbackActive = false;
    const gatewayBadgeEl = document.getElementById('gatewayModeBadge');
    const gatewayLatencyEl = document.getElementById('gatewayLatencyText');
    const offlineStateEl = document.getElementById('offlineFallbackState');
    const gatewayLogEl = document.getElementById('gatewayActionLog');

    function syncGatewayBadge() {
      if (offlineFallbackActive) {
        if (gatewayBadgeEl) {
          gatewayBadgeEl.textContent = ':8787 OFFLINE-FALLBACK';
          gatewayBadgeEl.className = 'rounded-xl border border-amber-400/45 bg-amber-500/15 px-2.5 py-1 font-mono text-[11px] text-amber-300';
        }
        if (offlineStateEl) {
          offlineStateEl.textContent = 'ACTIVE (Local Cache)';
          offlineStateEl.className = 'mt-1 text-amber-300';
        }
        if (gatewayLatencyEl) {
          gatewayLatencyEl.textContent = '0 ms (local fallback)';
        }
      } else {
        if (gatewayBadgeEl) {
          gatewayBadgeEl.textContent = ':8787 SIM-ONLINE';
          gatewayBadgeEl.className = 'rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-1 font-mono text-[11px] text-emerald-300';
        }
        if (offlineStateEl) {
          offlineStateEl.textContent = 'Armed (Local Cache)';
          offlineStateEl.className = 'mt-1 text-emerald-300';
        }
        if (gatewayLatencyEl) {
          gatewayLatencyEl.textContent = '14 ms (mock)';
        }
      }
    }

    syncGatewayBadge();

    document.getElementById('pingGatewayBtn')?.addEventListener('click', () => {
      const modeLabel = offlineFallbackActive ? 'OFFLINE_FALLBACK' : 'GATEWAY_8787_SIM';
      const msg = `[${modeLabel}] Simulated heartbeat OK — DISABLED_NON_SETTLEMENT: true`;
      if (gatewayLogEl) gatewayLogEl.textContent = msg;
      appendAuditEntry('GATEWAY_PING', msg);
    });

    document.getElementById('toggleOfflineFallbackBtn')?.addEventListener('click', () => {
      offlineFallbackActive = !offlineFallbackActive;
      syncGatewayBadge();
      const msg = offlineFallbackActive
        ? 'Switched :8787 bridge to simulated offline fallback cache.'
        : 'Restored :8787 simulated online bridge mode.';
      if (gatewayLogEl) gatewayLogEl.textContent = msg;
      appendAuditEntry('OFFLINE_FALLBACK_TOGGLE', msg);
    });

    // -------------------------------------------------------------------------
    // 6. SIMULATED QBC NON-SETTLEMENT LEDGER (STRICTLY NON-FINANCIAL)
    // -------------------------------------------------------------------------
    let simQbcBalance = 12450.0;
    const simLedgerRows = [
      { id: 'SIM-QBC-101', event: 'Jozi Modular District Demo Tick', delta: '+450.00 QBC-SIM', tag: 'NON-SETTLEMENT SIM' },
      { id: 'SIM-QBC-102', event: '54+10 Archipelago Node Telemetry', delta: '+200.00 QBC-SIM', tag: 'NON-SETTLEMENT SIM' }
    ];

    const simBalanceEl = document.getElementById('simQbcBalance');
    const simLedgerBodyEl = document.getElementById('simLedgerBody');

    function renderSimLedger() {
      if (simBalanceEl) {
        simBalanceEl.textContent = `${simQbcBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} QBC (SIM)`;
      }
      if (!simLedgerBodyEl) return;
      simLedgerBodyEl.innerHTML = '';
      simLedgerRows.forEach((row) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td class="px-3 py-2 text-amber-300">${row.id}</td>
          <td class="px-3 py-2 font-sans text-xs text-slate-200">${row.event}</td>
          <td class="px-3 py-2 text-emerald-300">${row.delta}</td>
          <td class="px-3 py-2 text-[10px] text-rose-300">${row.tag}</td>
        `;
        simLedgerBodyEl.appendChild(tr);
      });
    }

    renderSimLedger();

    document.getElementById('appendSimQbcTxBtn')?.addEventListener('click', () => {
      const increment = 125.0;
      simQbcBalance += increment;
      const nextId = `SIM-QBC-${101 + simLedgerRows.length}`;
      simLedgerRows.unshift({
        id: nextId,
        event: 'Founder Simulation Sandbox Increment',
        delta: `+${increment.toFixed(2)} QBC-SIM`,
        tag: 'NON-SETTLEMENT SIM'
      });
      renderSimLedger();
      appendAuditEntry('SIM_QBC_EVENT', `Recorded non-financial ${nextId} (+125.00 QBC-SIM).`);
    });

    // -------------------------------------------------------------------------
    // 7. 12-CAMERA TELEMETRY GRID TOGGLES
    // -------------------------------------------------------------------------
    const cameras12 = Array.from({ length: 12 }, (_, i) => {
      const num = String(i + 1).padStart(2, '0');
      const zone = i < 4 ? 'Jozi Modular' : i < 8 ? '54-Cluster' : '10-Atoll';
      return {
        id: `CAM-${num}`,
        label: `Cam ${num} • ${zone}`,
        zone,
        active: i < 8
      };
    });

    const camGridEl = document.getElementById('cameraGrid12');
    const camCountBadgeEl = document.getElementById('activeCamCountBadge');

    function renderCameraGrid() {
      if (!camGridEl) return;
      camGridEl.innerHTML = '';
      let activeCount = 0;

      cameras12.forEach((cam) => {
        if (cam.active) activeCount += 1;
        const card = document.createElement('div');
        card.className = `flex items-center justify-between rounded-xl border p-3 transition ${
          cam.active
            ? 'border-emerald-500/35 bg-slate-950/90'
            : 'border-slate-800 bg-slate-950/50 opacity-75'
        }`;

        card.innerHTML = `
          <div>
            <div class="font-mono text-xs font-semibold text-white">${cam.id}</div>
            <div class="text-[11px] text-slate-400">${cam.zone}</div>
          </div>
          <button
            type="button"
            class="rounded-lg border px-2.5 py-1 font-mono text-[10px] font-semibold transition ${
              cam.active
                ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-300'
                : 'border-slate-700 bg-slate-900 text-slate-400'
            }"
          >
            ${cam.active ? 'ACTIVE' : 'STANDBY'}
          </button>
        `;

        card.querySelector('button')?.addEventListener('click', () => {
          cam.active = !cam.active;
          renderCameraGrid();
          appendAuditEntry('CAM_TOGGLE', `${cam.id} set to ${cam.active ? 'ACTIVE' : 'STANDBY'}.`);
        });

        camGridEl.appendChild(card);
      });

      if (camCountBadgeEl) {
        camCountBadgeEl.textContent = `${activeCount}/12 CAMS ACTIVE`;
      }
    }

    renderCameraGrid();

    document.getElementById('toggleAllCamsBtn')?.addEventListener('click', () => {
      const anyActive = cameras12.some((c) => c.active);
      cameras12.forEach((c) => {
        c.active = !anyActive;
      });
      renderCameraGrid();
      appendAuditEntry('CAM_BULK_TOGGLE', `Set all 12 cameras to ${!anyActive ? 'ACTIVE' : 'STANDBY'}.`);
    });

    // -------------------------------------------------------------------------
    // 8. COMPLIANCE CHECKLIST (TIA CASE REF 1-44436)
    // -------------------------------------------------------------------------
    const complianceItems = [
      { id: 'tia-ref', label: 'TIA Case Ref 1-44436 logged on governance record', checked: true },
      { id: 'non-settlement', label: 'operating_demo: true & DISABLED_NON_SETTLEMENT: true enforced', checked: true },
      { id: 'ceo-3d-scope', label: 'CEO mandate scoped to Architecture & 3D simulation', checked: true },
      { id: 'bizdev-delegate', label: 'Commercial, licensing, tax & BizDev delegated to junior.gcaba@gmail.com', checked: true },
      { id: 'shareholder-route', label: 'Shareholder disclosure routed to junior.gcaba@gmail.com & skyndaba1212@gmail.com', checked: true }
    ];

    const complianceContainerEl = document.getElementById('complianceChecklistContainer');
    const complianceScoreEl = document.getElementById('complianceScoreSummary');

    function renderComplianceChecklist() {
      if (!complianceContainerEl) return;
      complianceContainerEl.innerHTML = '';
      let done = 0;

      complianceItems.forEach((item) => {
        if (item.checked) done += 1;
        const row = document.createElement('label');
        row.className = 'flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs text-slate-200 hover:border-slate-700';

        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = item.checked;
        cb.className = 'mt-0.5 h-4 w-4 rounded border-slate-600 bg-slate-900 text-amber-400 focus:ring-0';
        cb.addEventListener('change', () => {
          item.checked = cb.checked;
          renderComplianceChecklist();
          appendAuditEntry('COMPLIANCE_CHECK', `${item.id}: ${item.checked ? 'CHECKED' : 'UNCHECKED'}`);
        });

        const text = document.createElement('span');
        text.textContent = item.label;

        row.appendChild(cb);
        row.appendChild(text);
        complianceContainerEl.appendChild(row);
      });

      if (complianceScoreEl) {
        complianceScoreEl.textContent = `TIA Case Ref ${FOUNDER_OS_CONFIG.tiaCaseRef} Checklist: ${done}/${complianceItems.length} verified`;
      }
    }

    renderComplianceChecklist();

    // -------------------------------------------------------------------------
    // 9. ROUTE MATRIX & RUNBOOK DIAGNOSTICS (window.runBrowserCheck)
    // -------------------------------------------------------------------------
    const ROUTE_MATRIX = [
      { path: './index.html', role: 'Master GitHub Home (#home, #founder, #qr)', mode: 'demo-guardrailed' },
      { path: './world-3d.html', role: '3D World View + Diagnostics', mode: 'demo-guardrailed' },
      { path: './district-3d-viewport.html', role: 'District 3D Viewport + Camera Focus', mode: 'demo-guardrailed' },
      { path: './master-qr-gate.html', role: 'Master QR Gate & Session Entry', mode: 'demo-guardrailed' },
      { path: './qr-counter-cards.html', role: 'Printable 6-Up Counter Cards', mode: 'demo-guardrailed' },
      { path: './unified-dashboard-demo.html', role: 'Unified Dashboard Simulation', mode: 'sim-only' },
      { path: './full-world-prototype.html', role: 'Full-World Modular 3D Prototype', mode: 'sim-only' },
      { path: './qw6-qr-social-entry.html', role: 'QR & Social Entry + Target Selector', mode: 'sim-only' },
      { path: './founder-mobile.html', role: 'Founder Mobile OS Telemetry', mode: 'sim-only' }
    ];

    const routeTbodyEl = document.getElementById('routeMatrixTbody');
    if (routeTbodyEl) {
      ROUTE_MATRIX.forEach((r) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td class="px-3 py-2 text-sky-300">${r.path}</td>
          <td class="px-3 py-2 font-sans text-xs text-slate-200">${r.role}</td>
          <td class="px-3 py-2 text-amber-300">${r.mode}</td>
        `;
        routeTbodyEl.appendChild(tr);
      });
    }

    export async function runBrowserCheck({
      buildId = FOUNDER_OS_CONFIG.release,
      canvasSelector = 'canvas',
      expectedEntity = FOUNDER_OS_CONFIG.entity
    } = {}) {
      const canvas = document.querySelector(canvasSelector);
      const gl2 = canvas?.getContext('webgl2') ?? null;
      const gl1 = !gl2 && canvas ? (canvas.getContext('webgl') ?? canvas.getContext('experimental-webgl')) : null;
      const ctx2d = !gl2 && !gl1 && canvas ? canvas.getContext('2d') : null;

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
        tiaCaseRef: FOUNDER_OS_CONFIG.tiaCaseRef,
        timestampSAST: sastClockEl?.textContent || `${new Date().toLocaleString('en-ZA', { timeZone: 'Africa/Johannesburg' })} SAST`,
        url: window.location.href,
        userAgent: navigator.userAgent,
        viewport: {
          width: window.innerWidth,
          height: window.innerHeight,
          devicePixelRatio: window.devicePixelRatio || 1,
          orientation: screen.orientation?.type || (window.innerWidth > window.innerHeight ? 'landscape' : 'portrait')
        },
        canvasContext: {
          canvasFound: Boolean(canvas),
          canvasSize: canvas ? `${canvas.width}x${canvas.height}` : '0x0',
          contextMode: gl2 ? 'webgl2' : gl1 ? 'webgl1' : ctx2d ? '2d' : 'none'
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
      console.table(report.canvasContext);
      console.table(report.runtime);
      if (failedResources.length > 0) {
        console.warn(`[${buildId}] Failed network resources:`, failedResources);
      }
      return report;
    }

    window.runBrowserCheck = runBrowserCheck;

    const runbookDiagBtn = document.getElementById('runbookDiagnosticsBtn');
    const runbookDiagStatusEl = document.getElementById('runbookDiagnosticsStatus');
    const runbookDiagJsonEl = document.getElementById('runbookDiagnosticsJson');

    runbookDiagBtn?.addEventListener('click', async () => {
      runbookDiagBtn.disabled = true;
      if (runbookDiagStatusEl) runbookDiagStatusEl.textContent = 'Running browser check...';
      try {
        const report = await runBrowserCheck();
        const guardOk =
          report.runtime.entityPresent &&
          report.runtime.operatingDemoPresent &&
          report.runtime.nonSettlementGuardPresent
            ? 'guards:OK'
            : 'guards:WARN';
        const swFlag = report.runtime.serviceWorkerControlled ? 'SW:active' : 'SW:none';
        const summary = `[${report.buildId}] ${guardOk} | ${swFlag} | err:${report.failedResourceCount} @ ${report.timestampSAST}`;
        console.info(summary);
        if (runbookDiagStatusEl) runbookDiagStatusEl.textContent = summary;
        if (runbookDiagJsonEl) runbookDiagJsonEl.textContent = JSON.stringify(report, null, 2);
        appendAuditEntry('BROWSER_DIAGNOSTICS', summary);
      } finally {
        runbookDiagBtn.disabled = false;
      }
    });

    const copyRunbookBtn = document.getElementById('copyGitRunbookBtn');
    const runbookCopyStatusEl = document.getElementById('runbookCopyStatus');
    copyRunbookBtn?.addEventListener('click', () => {
      const cmdText = document.getElementById('gitRunbookCommands')?.textContent || '';
      if (!cmdText) return;
      const ta = document.createElement('textarea');
      ta.value = cmdText;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        if (runbookCopyStatusEl) runbookCopyStatusEl.textContent = 'Copied main release & push commands to clipboard.';
      } catch (_err) {
        if (runbookCopyStatusEl) runbookCopyStatusEl.textContent = 'Clipboard copy unavailable in restricted frame.';
      }
      document.body.removeChild(ta);
    });
  </script>
</body>
</html>bash -c 'set -e; git checkout main >/dev/null; mkdir -p src/config .github/workflows; cat << "EOF" > src/config/prototype-targets.js
export const QW6_PROTOTYPE_TARGETS = Object.freeze({
  public_3d_demo: {
    id: "PUBLIC_3D_DEMO",
    label: "Public 3D demo",
    url: "https://vumilegabelana-droid.github.io/Quebec-World-V6/",
    relativePath: "./index.html",
    notes: "Master GitHub Home (#home, #founder, #qr) and public 3D demo."
  },
  unified_dashboard_demo: {
    id: "UNIFIED_DASHBOARD_DEMO",
    label: "Unified dashboard simulation",
    url: "https://vumilegabelana-droid.github.io/Quebec-World-V6/unified-dashboard-demo.html",
    relativePath: "./unified-dashboard-demo.html",
    notes: "Client-side unified dashboard simulation."
  },
  full_world_prototype: {
    id: "FULL_WORLD_PROTOTYPE",
    label: "Full-world modular prototype",
    url: "https://vumilegabelana-droid.github.io/Quebec-World-V6/full-world-prototype.html",
    relativePath: "./full-world-prototype.html",
    notes: "Uses Three.js from a CDN and modular source under src/. Browser-only simulation; missing GLBs use wireframe placeholders."
  },
  qr_social_entry: {
    id: "QR_SOCIAL_ENTRY",
    label: "QR & Social Entry",
    url: "https://vumilegabelana-droid.github.io/Quebec-World-V6/qw6-qr-social-entry.html",
    relativePath: "./qw6-qr-social-entry.html",
    notes: "QR registration, share links, printable cards, and gateway bridge."
  },
  founder_mobile: {
    id: "FOUNDER_MOBILE",
    label: "Founder Mobile OS",
    url: "https://vumilegabelana-droid.github.io/Quebec-World-V6/founder-mobile.html",
    relativePath: "./founder-mobile.html",
    notes: "Browser-only founder telemetry and simulation console."
  },
  world_3d: {
    id: "WORLD_3D",
    label: "3D World View",
    url: "https://vumilegabelana-droid.github.io/Quebec-World-V6/world-3d.html",
    relativePath: "./world-3d.html",
    notes: "3D world view with browser diagnostics."
  },
  district_3d_viewport: {
    id: "DISTRICT_3D_VIEWPORT",
    label: "District 3D Viewport",
    url: "https://vumilegabelana-droid.github.io/Quebec-World-V6/district-3d-viewport.html",
    relativePath: "./district-3d-viewport.html",
    notes: "Jozi modular buildings and 54+10 archipelago viewport."
  },
  smart_tv_stereo: {
    id: "SMART_TV_STEREO",
    label: "3D Smart TV & Multi-Transport Stereo",
    url: "https://vumilegabelana-droid.github.io/Quebec-World-V6/smart-tv-multi-transport-stereo.html",
    relativePath: "./smart-tv-multi-transport-stereo.html",
    notes: "Smart TV and multi-transport stereo hub."
  }
});

export function getPrototypeTarget(targetKey) {
  return QW6_PROTOTYPE_TARGETS[targetKey] || QW6_PROTOTYPE_TARGETS.full_world_prototype;
}

export function encodeBase64Utf8(jsonStr) {
  const bytes = new TextEncoder().encode(jsonStr);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function buildMasterQrTargetUrl(targetKey, cfg, fnv1aHexFn) {
  const target = getPrototypeTarget(targetKey);
  const safeCfg = Object.freeze({
    ...cfg,
    entity: cfg?.entity || "K2026244798",
    buildId: cfg?.buildId || "v6.0.0-demo1",
    operating_demo: true,
    DISABLED_NON_SETTLEMENT: true,
    simulation_only: true,
    real_financial_data: false,
    wireframe_fallback_for_missing_glb: true
  });
  const json = JSON.stringify(safeCfg);
  const checksum = fnv1aHexFn(json);
  const encoded = encodeURIComponent(encodeBase64Utf8(json));
  const separator = target.url.includes("?") ? "&" : "?";
  return {
    target,
    url: `${target.url}${separator}qw6_qr=${encoded}&fnv1a=${checksum}#qw6=${encoded}`,
    checksum
  };
}
EOF
git add src/config/prototype-targets.js
git commit -m "feat(v6): add synced prototype-targets config for v6.0.0-demo1 on main"
git push origin main'
=