<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>Quebec World V6 — Unified Master Prototype</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet" />
  <!-- Three.js & QRCode.js via CDN with clean local/canvas fallbacks -->
  <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js" defer></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js" defer></script>
  <style>
    :root {
      --font-sans: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
      --font-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
    }
    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
      background-color: #060b16;
      color: #f1f5f9;
      font-family: var(--font-sans);
      -webkit-tap-highlight-color: transparent;
      user-select: none;
    }
    .mono {
      font-family: var(--font-mono);
    }
    #scene-canvas {
      display: block;
      width: 100%;
      height: 100%;
      touch-action: none;
    }
    /* Custom thin scrollbars inside drawers */
    .custom-scroll::-webkit-scrollbar {
      width: 6px;
      height: 6px;
    }
    .custom-scroll::-webkit-scrollbar-track {
      background: rgba(15, 23, 42, 0.5);
    }
    .custom-scroll::-webkit-scrollbar-thumb {
      background: rgba(56, 189, 248, 0.35);
      border-radius: 9999px;
    }
    .custom-scroll::-webkit-scrollbar-thumb:hover {
      background: rgba(56, 189, 248, 0.65);
    }
    /* Mobile virtual joystick */
    .joystick-base {
      width: 104px;
      height: 104px;
      border-radius: 9999px;
      background: rgba(15, 23, 42, 0.72);
      border: 1px solid rgba(56, 189, 248, 0.35);
      backdrop-filter: blur(10px);
      position: relative;
      touch-action: none;
    }
    .joystick-knob {
      width: 42px;
      height: 42px;
      border-radius: 9999px;
      background: linear-gradient(135deg, #38bdf8, #0284c7);
      border: 2px solid rgba(255, 255, 255, 0.6);
      position: absolute;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      box-shadow: 0 6px 18px rgba(2, 132, 199, 0.5);
      pointer-events: none;
    }
    /* Subtle pulse for active indicators */
    @keyframes pulseDot {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.45; transform: scale(0.85); }
    }
    .pulse-dot {
      animation: pulseDot 2s infinite ease-in-out;
    }
  </style>
</head>
<body class="bg-slate-950 text-slate-100">
  <!-- Main 3D Viewport Container -->
  <div id="app-shell" class="relative w-full h-full overflow-hidden">
    <canvas id="scene-canvas"></canvas>

    <!-- Fallback 2D Tactical Radar/Map Canvas if WebGL / Three.js is unavailable -->
    <canvas id="fallback-2d-canvas" class="hidden absolute inset-0 w-full h-full bg-slate-950"></canvas>

    <!-- Top HUD Bar -->
    <header class="pointer-events-none absolute top-0 left-0 right-0 z-20 p-2.5 sm:p-4 flex flex-col gap-2">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <!-- Brand & Guardrail Pill -->
        <div class="pointer-events-auto flex items-center gap-2.5 bg-slate-900/85 hover:bg-slate-900/95 border border-sky-400/30 backdrop-blur-md rounded-2xl px-3 py-2 shadow-xl">
          <span class="w-2.5 h-2.5 rounded-full bg-emerald-400 pulse-dot shrink-0"></span>
          <div class="leading-tight">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="text-xs sm:text-sm font-extrabold tracking-tight text-white">QUEBEC WORLD V6</span>
              <span class="mono text-[10px] px-1.5 py-0.5 rounded-md bg-sky-500/20 text-sky-300 border border-sky-400/30">v6.0.0-demo1</span>
              <span class="mono text-[10px] px-1.5 py-0.5 rounded-md bg-amber-500/15 text-amber-300 border border-amber-400/30">NON-SETTLEMENT DEMO</span>
            </div>
            <div class="text-[10px] text-slate-400 mono truncate max-w-[260px] sm:max-w-none">
              K2026244798 · CSD MAAA1704550 · SBSA C-0030987139 · SASRIA CAS-79096-G9X1T0
            </div>
          </div>
        </div>

        <!-- Top Action Controls -->
        <div class="pointer-events-auto flex items-center gap-1.5 sm:gap-2 flex-wrap">
          <button id="btn-toggle-founder" type="button" class="px-3 py-2 rounded-xl text-xs font-bold bg-sky-500 hover:bg-sky-400 text-slate-950 shadow-lg shadow-sky-500/25 transition flex items-center gap-1.5">
            <span>Founder Mobile</span>
          </button>
          <button id="btn-toggle-jupiter" type="button" class="px-3 py-2 rounded-xl text-xs font-bold bg-indigo-500/25 hover:bg-indigo-500/40 text-indigo-200 border border-indigo-400/40 backdrop-blur-md transition flex items-center gap-1.5">
            <span>Jupiter Mobile</span>
          </button>
          <button id="btn-toggle-qr" type="button" class="px-3 py-2 rounded-xl text-xs font-bold bg-emerald-500/20 hover:bg-emerald-500/35 text-emerald-200 border border-emerald-400/40 backdrop-blur-md transition flex items-center gap-1.5">
            <span>QR &amp; Social Studio</span>
          </button>
          <button id="btn-toggle-hud" type="button" class="px-2.5 py-2 rounded-xl text-xs font-semibold bg-slate-900/80 hover:bg-slate-800 text-slate-300 border border-slate-700 backdrop-blur-md transition" title="Toggle Compact / Full HUD">
            HUD
          </button>
        </div>
      </div>

      <!-- Region Fast-Travel Strip -->
      <nav id="region-strip" aria-label="World Regions" class="pointer-events-auto flex items-center gap-1.5 overflow-x-auto pb-1 custom-scroll">
        <button data-region="jozi" class="region-btn px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-900/85 hover:bg-slate-800 text-slate-200 border border-slate-700/80 backdrop-blur-md shrink-0 transition">
          Jozi Blueprint
        </button>
        <button data-region="capetown" class="region-btn px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-900/85 hover:bg-slate-800 text-slate-200 border border-slate-700/80 backdrop-blur-md shrink-0 transition">
          Cape Town
        </button>
        <button data-region="durban" class="region-btn px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-900/85 hover:bg-slate-800 text-slate-200 border border-slate-700/80 backdrop-blur-md shrink-0 transition">
          Durban Coast
        </button>
        <button data-region="islands" class="region-btn px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-900/85 hover:bg-slate-800 text-slate-200 border border-slate-700/80 backdrop-blur-md shrink-0 transition">
          10 Islands
        </button>
        <button data-region="states54" class="region-btn px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-900/85 hover:bg-slate-800 text-slate-200 border border-slate-700/80 backdrop-blur-md shrink-0 transition">
          54 States Grid
        </button>
        <button data-region="hub" class="region-btn px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-900/85 hover:bg-slate-800 text-slate-200 border border-slate-700/80 backdrop-blur-md shrink-0 transition">
          Supercomputer &amp; Lab Hub
        </button>
      </nav>
    </header>

    <!-- Bottom Compact Flight/Drive & Telemetry Quick Bar (Desktop + Mobile friendly) -->
    <footer id="bottom-quickbar" class="pointer-events-none absolute bottom-0 left-0 right-0 z-20 p-2.5 sm:p-4 flex flex-col sm:flex-row items-stretch sm:items-end justify-between gap-2.5">
      <!-- Mobile Touch Joystick + Quick Boost/Launch -->
      <div class="pointer-events-auto flex items-center justify-between sm:justify-start gap-3">
        <div id="touch-joystick" class="joystick-base flex sm:hidden items-center justify-center" title="Move / Drive Joystick">
          <div id="joystick-knob" class="joystick-knob"></div>
        </div>
        <div class="flex flex-col gap-1.5 bg-slate-900/85 border border-slate-700/80 backdrop-blur-md rounded-2xl p-2.5 shadow-xl">
          <div class="text-[10px] mono text-slate-400 uppercase tracking-wider">Piloting &amp; Flight Deck</div>
          <div class="flex items-center gap-1.5 flex-wrap">
            <button id="btn-boost-vehicle" type="button" class="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-sky-500/20 hover:bg-sky-500/35 text-sky-200 border border-sky-400/40 transition">
              Boost Vehicle
            </button>
            <button id="btn-launch-rocket" type="button" class="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-orange-500/20 hover:bg-orange-500/35 text-orange-200 border border-orange-400/40 transition">
              Launch Rocket
            </button>
            <button id="btn-reset-camera" type="button" class="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 transition">
              Reset Cam
            </button>
          </div>
          <div class="hidden sm:block text-[10px] text-slate-400">
            Drag to orbit · Scroll to zoom · <span class="mono text-sky-300">WASD / Arrows</span> to drive/fly · <span class="mono text-amber-300">Space</span> boost
          </div>
        </div>
      </div>

      <!-- Live Telemetry Ticker Pill -->
      <div class="pointer-events-auto bg-slate-900/85 border border-slate-700/80 backdrop-blur-md rounded-2xl px-3.5 py-2 shadow-xl flex items-center justify-between gap-4 text-[11px] mono">
        <div>
          <span class="text-slate-400">ZONE:</span>
          <span id="hud-zone" class="text-sky-300 font-bold">JOZI BLUEPRINT</span>
        </div>
        <div>
          <span class="text-slate-400">WIFI:</span>
          <span id="hud-wifi" class="text-emerald-300 font-bold">-34 dBm · 9.4 Gbps</span>
        </div>
        <div>
          <span class="text-slate-400">HASH:</span>
          <span id="hud-hash" class="text-amber-300 font-bold">811c9dc5</span>
        </div>
      </div>
    </footer>

    <!-- Toast / Status Banner (replaces alert/confirm) -->
    <div id="status-toast" class="pointer-events-none fixed top-24 left-1/2 -translate-x-1/2 z-50 transition-all duration-300 opacity-0 -translate-y-2 bg-slate-900/95 border border-sky-400/50 text-sky-100 px-4 py-2 rounded-2xl text-xs font-semibold shadow-2xl backdrop-blur-md">
      Ready
    </div>

    <!-- ===================================================================== -->
    <!-- FOUNDER MOBILE & JUPITER MOBILE MANAGEMENT DRAWER                     -->
    <!-- ===================================================================== -->
    <aside id="management-drawer" class="hidden fixed inset-y-0 right-0 z-40 w-full sm:w-[460px] max-w-full bg-slate-950/95 border-l border-slate-800 backdrop-blur-xl shadow-2xl flex flex-col">
      <!-- Drawer Header -->
      <div class="p-3.5 border-b border-slate-800 flex items-center justify-between gap-2 bg-slate-900/70">
        <div class="flex items-center gap-2">
          <div class="flex rounded-xl bg-slate-950 p-1 border border-slate-800">
            <button id="tab-founder-mobile" type="button" class="px-3 py-1.5 rounded-lg text-xs font-bold bg-sky-500 text-slate-950 transition">
              Founder Mobile
            </button>
            <button id="tab-jupiter-mobile" type="button" class="px-3 py-1.5 rounded-lg text-xs font-bold text-slate-300 hover:text-white transition">
              Jupiter Mobile
            </button>
          </div>
          <span id="drawer-mode-badge" class="hidden md:inline-block mono text-[10px] px-2 py-1 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-400/30">
            CMD CENTER
          </span>
        </div>
        <button id="btn-close-drawer" type="button" class="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700">
          Close ✕
        </button>
      </div>

      <!-- Drawer Sub-Navigation Tabs -->
      <div class="px-3.5 py-2 border-b border-slate-800/80 flex items-center gap-1.5 overflow-x-auto custom-scroll bg-slate-900/40 text-xs font-semibold">
        <button data-panel="fleet" class="subtab-btn px-2.5 py-1.5 rounded-lg bg-sky-500/20 text-sky-200 border border-sky-400/40 shrink-0">Vehicles &amp; Rockets</button>
        <button data-panel="states" class="subtab-btn px-2.5 py-1.5 rounded-lg text-slate-300 hover:bg-slate-800 shrink-0">10 Islands &amp; 54 States</button>
        <button data-panel="labfab" class="subtab-btn px-2.5 py-1.5 rounded-lg text-slate-300 hover:bg-slate-800 shrink-0">Lab &amp; 3D Receipt</button>
        <button data-panel="bizwifi" class="subtab-btn px-2.5 py-1.5 rounded-lg text-slate-300 hover:bg-slate-800 shrink-0">BizDev &amp; Indoor WiFi</button>
        <button data-panel="telemetry" class="subtab-btn px-2.5 py-1.5 rounded-lg text-slate-300 hover:bg-slate-800 shrink-0">Telemetry &amp; Audit</button>
      </div>

      <!-- Drawer Scrollable Content -->
      <div class="flex-1 overflow-y-auto p-4 space-y-4 custom-scroll">
        <!-- Founder / Jupiter Profile Banner -->
        <div id="mobile-persona-card" class="rounded-2xl p-3.5 bg-gradient-to-br from-sky-950/70 via-slate-900 to-indigo-950/60 border border-sky-400/25">
          <div class="flex items-center justify-between gap-2">
            <div>
              <div id="persona-title" class="text-sm font-extrabold text-white">Founder Mobile — Executive Command</div>
              <div id="persona-subtitle" class="text-[11px] text-sky-200/80">Vumile Vincent Gabelana · Sky Tech &amp; Quebec Bank V6</div>
            </div>
            <span class="mono text-[10px] px-2 py-1 rounded-lg bg-amber-500/15 text-amber-300 border border-amber-400/30">
              DEMO LOCKED
            </span>
          </div>
          <p id="persona-note" class="mt-2 text-[11px] text-slate-300 leading-relaxed">
            Hard-coded <span class="mono text-sky-300">DISABLED_NON_SETTLEMENT: true</span> &amp; <span class="mono text-sky-300">SETTLEMENT_REMOVED: true</span>. Real-world ZAR banking &amp; insurance onboarding remain strictly separated from simulation entries.
          </p>
        </div>

        <!-- PANEL 1: 4 VEHICLES & 4 ROCKETS -->
        <div id="panel-fleet" class="drawer-panel space-y-4">
          <section class="rounded-2xl bg-slate-900/90 border border-slate-800 p-3.5 space-y-2.5">
            <div class="flex items-center justify-between">
              <h3 class="text-xs font-extrabold uppercase tracking-wider text-sky-300">4 Interactive 3D Vehicles</h3>
              <span class="text-[10px] mono text-slate-400">SELECT TO PILOT</span>
            </div>
            <div id="vehicles-list" class="grid grid-cols-1 gap-2"></div>
          </section>

          <section class="rounded-2xl bg-slate-900/90 border border-slate-800 p-3.5 space-y-2.5">
            <div class="flex items-center justify-between">
              <h3 class="text-xs font-extrabold uppercase tracking-wider text-orange-300">4 Launchpad Rockets</h3>
              <span class="text-[10px] mono text-slate-400">IGNITION &amp; TRACK</span>
            </div>
            <div id="rockets-list" class="grid grid-cols-1 gap-2"></div>
          </section>
        </div>

        <!-- PANEL 2: 10 ISLANDS & 54 STATES -->
        <div id="panel-states" class="drawer-panel hidden space-y-4">
          <section class="rounded-2xl bg-slate-900/90 border border-slate-800 p-3.5 space-y-2.5">
            <div class="flex items-center justify-between">
              <h3 class="text-xs font-extrabold uppercase tracking-wider text-teal-300">10 Islands Archipelago</h3>
              <button id="btn-jump-islands" type="button" class="text-[11px] font-bold text-teal-300 hover:underline">Focus Cluster</button>
            </div>
            <div id="islands-grid" class="grid grid-cols-2 gap-1.5"></div>
          </section>

          <section class="rounded-2xl bg-slate-900/90 border border-slate-800 p-3.5 space-y-2.5">
            <div class="flex items-center justify-between">
              <h3 class="text-xs font-extrabold uppercase tracking-wider text-indigo-300">54 States Network (54 Nodes)</h3>
              <span id="selected-state-badge" class="mono text-[10px] text-indigo-200">STATE-01</span>
            </div>
            <div id="state-inspector" class="rounded-xl bg-slate-950/90 border border-indigo-500/30 p-2.5 text-xs space-y-1">
              <div class="font-bold text-white" id="state-insp-name">State 01 — Sovereign Node Alpha</div>
              <div class="mono text-[10px] text-slate-400" id="state-insp-meta">Sector: Continental Ring · Telemetry Link: NOMINAL · Simulation Mode</div>
            </div>
            <div id="states54-grid" class="grid grid-cols-6 gap-1 max-h-48 overflow-y-auto custom-scroll pr-1"></div>
          </section>
        </div>

        <!-- PANEL 3: LAB RESEARCH & 3D MANUFACTURING RECEIPT -->
        <div id="panel-labfab" class="drawer-panel hidden space-y-4">
          <section class="rounded-2xl bg-slate-900/90 border border-slate-800 p-3.5 space-y-2.5">
            <div class="flex items-center justify-between">
              <h3 class="text-xs font-extrabold uppercase tracking-wider text-emerald-300">Lab Research Hub</h3>
              <button id="btn-run-experiment" type="button" class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-500/20 hover:bg-emerald-500/35 text-emerald-200 border border-emerald-400/40">
                Run Cycle
              </button>
            </div>
            <div id="lab-metrics" class="grid grid-cols-2 gap-2 text-xs mono">
              <div class="rounded-xl bg-slate-950 p-2.5 border border-slate-800">
                <div class="text-[10px] text-slate-400">GRID HARMONICS</div>
                <div id="lab-hz" class="text-sm font-bold text-emerald-300">50.02 Hz</div>
              </div>
              <div class="rounded-xl bg-slate-950 p-2.5 border border-slate-800">
                <div class="text-[10px] text-slate-400">SIM CYCLES</div>
                <div id="lab-cycles" class="text-sm font-bold text-sky-300">#00148</div>
              </div>
            </div>
            <p class="text-[11px] text-slate-300 leading-relaxed">
              Tracks <span class="mono text-sky-300">QW-V6-RD11..RD19</span> microgrid &amp; environmental telemetry twins in non-settlement simulation mode.
            </p>
          </section>

          <section class="rounded-2xl bg-slate-900/90 border border-slate-800 p-3.5 space-y-2.5">
            <div class="flex items-center justify-between">
              <h3 class="text-xs font-extrabold uppercase tracking-wider text-amber-300">3D Manufacturing Receipt</h3>
              <button id="btn-mint-receipt" type="button" class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-500/20 hover:bg-amber-500/35 text-amber-200 border border-amber-400/40">
                Fabricate Unit
              </button>
            </div>
            <div id="receipt-card" class="rounded-xl bg-slate-950 border border-amber-400/30 p-3 mono text-[11px] space-y-1">
              <div class="flex justify-between text-amber-300 font-bold">
                <span id="rcpt-id">RCPT-QW6-8841</span>
                <span id="rcpt-status">SIMULATION_ONLY</span>
              </div>
              <div class="text-slate-300">ITEM: <span id="rcpt-item" class="text-white">Microgrid Telemetry Relay Core</span></div>
              <div class="text-slate-400">BATCH: <span id="rcpt-batch">FAB-JOZI-04</span> · MAT: <span id="rcpt-mat">AL-6061 / CU-OFHC</span></div>
              <div class="text-slate-400">SETTLEMENT: <span class="text-emerald-300">NONE (DISABLED_NON_SETTLEMENT=true)</span></div>
            </div>
          </section>
        </div>

        <!-- PANEL 4: JUNIOR BUSINESS DEVELOPMENT & SUPERCOMPUTER INDOOR WIFI -->
        <div id="panel-bizwifi" class="drawer-panel hidden space-y-4">
          <section class="rounded-2xl bg-slate-900/90 border border-slate-800 p-3.5 space-y-2">
            <div class="flex items-center justify-between">
              <h3 class="text-xs font-extrabold uppercase tracking-wider text-purple-300">Junior Business Development</h3>
              <span class="mono text-[10px] px-2 py-0.5 rounded bg-purple-500/20 text-purple-200 border border-purple-400/30">COMMERCIAL &amp; LICENSING</span>
            </div>
            <div class="text-xs text-slate-200 space-y-1.5">
              <div><span class="text-slate-400">Lead Contact:</span> <span class="mono text-sky-300">junior.gcaba@gmail.com</span></div>
              <div><span class="text-slate-400">Mandate:</span> Commercial outreach, licensing frameworks, institutional/partner onboarding &amp; real-world ZAR/insurance coordination.</div>
              <div><span class="text-slate-400">3D &amp; Systems:</span> Sky Technology Centre (<span class="mono text-slate-300">Quebec-World-V6</span>).</div>
            </div>
          </section>

          <section class="rounded-2xl bg-slate-900/90 border border-slate-800 p-3.5 space-y-2.5">
            <div class="flex items-center justify-between">
              <h3 class="text-xs font-extrabold uppercase tracking-wider text-cyan-300">Supercomputer Indoor WiFi</h3>
              <button id="btn-toggle-wifi-mesh" type="button" class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-cyan-500/20 hover:bg-cyan-500/35 text-cyan-200 border border-cyan-400/40">
                Toggle Mesh Ring
              </button>
            </div>
            <div class="grid grid-cols-2 gap-2 mono text-xs">
              <div class="rounded-xl bg-slate-950 p-2.5 border border-slate-800">
                <div class="text-[10px] text-slate-400">SSID / BAND</div>
                <div class="font-bold text-cyan-300">QW6-CORE-6GHz</div>
              </div>
              <div class="rounded-xl bg-slate-950 p-2.5 border border-slate-800">
                <div class="text-[10px] text-slate-400">SIGNAL &amp; LINK</div>
                <div id="wifi-signal-readout" class="font-bold text-emerald-300">-34 dBm · 9.4 Gbps</div>
              </div>
            </div>
            <div class="flex items-center gap-2">
              <button id="btn-jump-supercomputer" type="button" class="flex-1 py-2 rounded-xl text-xs font-bold bg-cyan-500/20 hover:bg-cyan-500/35 text-cyan-200 border border-cyan-400/40">
                Inspect 3D Supercomputer
              </button>
              <button id="btn-cycle-wifi-channel" type="button" class="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700">
                Tune Channel
              </button>
            </div>
          </section>
        </div>

        <!-- PANEL 5: TELEMETRY & FNV-1A AUDIT STREAM -->
        <div id="panel-telemetry" class="drawer-panel hidden space-y-3">
          <div class="flex items-center justify-between gap-2">
            <h3 class="text-xs font-extrabold uppercase tracking-wider text-sky-300">Live Telemetry &amp; Audit Chain</h3>
            <div class="flex items-center gap-1.5">
              <button id="btn-pause-telemetry" type="button" class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700">
                Pause
              </button>
              <button id="btn-export-telemetry" type="button" class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-sky-500/20 hover:bg-sky-500/35 text-sky-200 border border-sky-400/40">
                Export JSON
              </button>
            </div>
          </div>
          <div id="telemetry-log" class="rounded-2xl bg-slate-950 border border-slate-800 p-3 mono text-[10.5px] space-y-1.5 max-h-80 overflow-y-auto custom-scroll"></div>
        </div>
      </div>
    </aside>

    <!-- ===================================================================== -->
    <!-- SOCIAL MEDIA QR CODE DISTRIBUTION & PASS STUDIO MODAL                  -->
    <!-- ===================================================================== -->
    <div id="qr-studio-modal" class="hidden fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5">
      <div class="w-full max-w-2xl bg-slate-900 border border-slate-700/90 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        <div class="px-5 py-4 border-b border-slate-800 flex items-center justify-between gap-3">
          <div>
            <div class="text-xs font-extrabold uppercase tracking-wider text-emerald-400">Social Media Distribution &amp; Pass Studio</div>
            <h2 class="text-base sm:text-lg font-extrabold text-white">Quebec World V6 — Shareable QR &amp; Launch Pass</h2>
          </div>
          <button id="btn-close-qr" type="button" class="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700">
            Close ✕
          </button>
        </div>

        <div class="p-5 overflow-y-auto custom-scroll grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
          <!-- QR Visual Preview Card -->
          <div class="flex flex-col items-center bg-slate-950 border border-slate-800 rounded-2xl p-4 text-center space-y-3">
            <div class="text-[10px] mono uppercase tracking-wider text-sky-300" id="qr-preset-label">DIRECT WEB LAUNCH · NON-SETTLEMENT</div>
            <div class="bg-white p-3 rounded-2xl shadow-inner inline-flex items-center justify-center">
              <div id="qr-code-container" class="w-40 h-40 flex items-center justify-center"></div>
            </div>
            <div class="w-full">
              <div class="text-[10px] text-slate-400 mono mb-1">ENCODED LAUNCH PAYLOAD</div>
              <div id="qr-payload-preview" class="mono text-[10px] text-emerald-300 bg-slate-900 border border-slate-800 rounded-xl p-2 break-all text-left"></div>
            </div>
            <div class="flex items-center gap-2 w-full">
              <button id="btn-copy-qr-url" type="button" class="flex-1 py-2 rounded-xl text-xs font-bold bg-sky-500 hover:bg-sky-400 text-slate-950 transition">
                Copy Link
              </button>
              <button id="btn-download-qr" type="button" class="flex-1 py-2 rounded-xl text-xs font-bold bg-emerald-500/20 hover:bg-emerald-500/35 text-emerald-200 border border-emerald-400/40 transition">
                Download PNG
              </button>
            </div>
          </div>

          <!-- Distribution Config & Social Presets -->
          <div class="space-y-3.5">
            <div>
              <label class="block text-[11px] font-bold text-slate-300 mb-1">Base App / Portal URL</label>
              <input id="qr-base-input" type="text" value="https://vumilegabelana-droid.github.io/Quebec-World-V6/" class="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs mono text-white focus:outline-none focus:border-sky-400" />
            </div>

            <div class="grid grid-cols-2 gap-2.5">
              <div>
                <label class="block text-[11px] font-bold text-slate-300 mb-1">Entry Zone</label>
                <select id="qr-zone-select" class="w-full px-2.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-sky-400">
                  <option value="jozi">Jozi Blueprint</option>
                  <option value="capetown">Cape Town</option>
                  <option value="durban">Durban Coast</option>
                  <option value="islands">10 Islands</option>
                  <option value="states54">54 States Grid</option>
                  <option value="hub">Supercomputer &amp; Lab</option>
                </select>
              </div>
              <div>
                <label class="block text-[11px] font-bold text-slate-300 mb-1">Mobile View Mode</label>
                <select id="qr-mode-select" class="w-full px-2.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-sky-400">
                  <option value="player">Player 3D World</option>
                  <option value="founder">Founder Mobile</option>
                  <option value="jupiter">Jupiter Mobile</option>
                </select>
              </div>
            </div>

            <div>
              <label class="block text-[11px] font-bold text-slate-300 mb-1.5">Social Media Channel Presets</label>
              <div class="grid grid-cols-2 gap-1.5">
                <button type="button" data-social="whatsapp" class="social-preset-btn px-2.5 py-2 rounded-xl text-xs font-semibold bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-700 text-left">
                  WhatsApp / Telegram
                </button>
                <button type="button" data-social="tiktok" class="social-preset-btn px-2.5 py-2 rounded-xl text-xs font-semibold bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-700 text-left">
                  TikTok / Reels Bio
                </button>
                <button type="button" data-social="x_insta" class="social-preset-btn px-2.5 py-2 rounded-xl text-xs font-semibold bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-700 text-left">
                  X / Instagram Post
                </button>
                <button type="button" data-social="founder_card" class="social-preset-btn px-2.5 py-2 rounded-xl text-xs font-semibold bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-700 text-left">
                  Founder Pass Card
                </button>
              </div>
            </div>

            <div>
              <label class="block text-[11px] font-bold text-slate-300 mb-1">Ready-to-Post Social Caption</label>
              <textarea id="qr-caption-box" rows="3" class="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-sky-400"></textarea>
              <button id="btn-copy-caption" type="button" class="mt-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold bg-slate-800 hover:bg-slate-700 text-sky-300 border border-slate-700">
                Copy Caption
              </button>
            </div>

            <div class="rounded-xl bg-amber-500/10 border border-amber-400/30 p-2.5 text-[11px] text-amber-200 leading-snug">
              <strong>Non-Settlement Demo Notice:</strong> Quebec World V6 (<span class="mono">v6.0.0-demo1</span>) runs as an interactive non-settlement simulation (<span class="mono">DISABLED_NON_SETTLEMENT: true</span>). No real-world ZAR payment settlement or live financial binding occurs via QR scan.
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <script>
    (function () {
      "use strict";

      // =====================================================================
      // 1. UNIFIED STATE & CONFIGURATION (NON-SETTLEMENT OPERATING DEMO)
      // =====================================================================
      const STATE = {
        version: "v6.0.0-demo1",
        entity: "K2026244798",
        regNo: "2026/244798/07",
        csd: "MAAA1704550",
        guardrails: {
          DISABLED_NON_SETTLEMENT: true,
          SETTLEMENT_REMOVED: true,
          operating_demo: true,
          live_release: false
        },
        activeRegion: "jozi",
        mobilePersona: "founder", // "founder" | "jupiter"
        selectedVehicleIdx: 0,
        selectedRocketIdx: 0,
        selectedStateIdx: 0,
        wifiChannel: "CH-149 (6GHz)",
        wifiMeshVisible: true,
        telemetryPaused: false,
        simCycles: 148,
        receiptCounter: 8841,
        auditHash: "811c9dc5",
        auditChain: [],
        socialChannel: "whatsapp",
        keys: {},
        moveVec: { x: 0, z: 0 },
        boostTimer: 0
      };

      const REGIONS = {
        jozi: {
          label: "JOZI BLUEPRINT",
          camPos: [0, 32, 56],
          camTarget: [0, 2, -6],
          desc: "Johannesburg CBD skyline, Sandton, Vlakfontein & Glendale blueprint grid."
        },
        capetown: {
          label: "CAPE TOWN",
          camPos: [-78, 28, 36],
          camTarget: [-72, 2, -14],
          desc: "Table Mountain ridge, Atlantic bay & waterfront promenade."
        },
        durban: {
          label: "DURBAN COAST",
          camPos: [78, 26, 36],
          camTarget: [72, 2, -14],
          desc: "Indian Ocean beachfront, harbour arches & coastal boulevard."
        },
        islands: {
          label: "10 ISLANDS",
          camPos: [0, 44, -68],
          camTarget: [0, 2, -105],
          desc: "10 interconnected archipelago islands with bridges & beacon towers."
        },
        states54: {
          label: "54 STATES GRID",
          camPos: [0, 56, 78],
          camTarget: [0, 4, -20],
          desc: "54 interactive state nodes arranged in a structured continental telemetry array."
        },
        hub: {
          label: "SUPERCOMPUTER & LAB HUB",
          camPos: [0, 18, 26],
          camTarget: [0, 3, -4],
          desc: "Supercomputer Indoor WiFi core, Lab Research Hub & 3D Manufacturing Receipt bay."
        }
      };

      const VEHICLES_DATA = [
        { id: "VEH-01", name: "Jozi City Cruiser", role: "Urban Blueprint Patrol", color: 0x38bdf8, speed: 24, pos: [-8, 0.7, 14] },
        { id: "VEH-02", name: "Coastal GT", role: "Cape-Durban Express", color: 0xf97316, speed: 30, pos: [-68, 0.7, 6] },
        { id: "VEH-03", name: "Sandton Aero-Rover", role: "All-Terrain Survey", color: 0xa855f7, speed: 26, pos: [12, 0.7, 10] },
        { id: "VEH-04", name: "Supercomputer Utility Rig", role: "WiFi & Grid Support", color: 0x10b981, speed: 20, pos: [68, 0.7, 6] }
      ];

      const ROCKETS_DATA = [
        { id: "RKT-01", name: "V6-Alpha Orbiter", padPos: [-24, 0, -34], color: 0xf8fafc, accent: 0x38bdf8, altitude: 0, launched: false },
        { id: "RKT-02", name: "Jozi Heavy Lift", padPos: [-8, 0, -34], color: 0xe2e8f0, accent: 0xf97316, altitude: 0, launched: false },
        { id: "RKT-03", name: "Cape Coastal Booster", padPos: [8, 0, -34], color: 0xf8fafc, accent: 0x10b981, altitude: 0, launched: false },
        { id: "RKT-04", name: "Deep-Space Explorer", padPos: [24, 0, -34], color: 0xe2e8f0, accent: 0xc084fc, altitude: 0, launched: false }
      ];

      const ISLANDS_DATA = Array.from({ length: 10 }, (_, i) => ({
        index: i + 1,
        code: `ISL-${String(i + 1).padStart(2, "0")}`,
        name: `Atoll ${i + 1}`,
        x: Math.cos((i / 10) * Math.PI * 2) * 34,
        z: -105 + Math.sin((i / 10) * Math.PI * 2) * 24
      }));

      const STATES54_DATA = Array.from({ length: 54 }, (_, i) => {
        const code = `ST-${String(i + 1).padStart(2, "0")}`;
        const sectors = ["North Sector", "South Sector", "East Corridor", "West Corridor", "Central Hub"];
        return {
          index: i + 1,
          code,
          name: `State ${String(i + 1).padStart(2, "0")} — ${sectors[i % sectors.length]}`,
          latency: `${11 + (i % 19)}ms`,
          status: i % 11 === 0 ? "STANDBY" : "SYNCED"
        };
      });

      const FAB_ITEMS = [
        { item: "Microgrid Telemetry Relay Core", batch: "FAB-JOZI-04", mat: "AL-6061 / CU-OFHC" },
        { item: "Indoor 6GHz Supercomputer Blade", batch: "FAB-HUB-09", mat: "SI-WAFER / TI-ALLOY" },
        { item: "Archipelago Beacon Sensor Pod", batch: "FAB-ISL-02", mat: "FRP-MARINE / LI-FE" },
        { item: "Orbital Launch Avionics Module", batch: "FAB-PAD-07", mat: "CFRP / INCONEL-718" }
      ];

      // =====================================================================
      // 2. FNV-1A CHAINED INTEGRITY HASH & TOAST HELPER
      // =====================================================================
      function fnv1aChain(prevHex, message) {
        let hash = parseInt(prevHex, 16) >>> 0;
        const prime = 0x01000193;
        for (let i = 0; i < message.length; i++) {
          hash ^= message.charCodeAt(i);
          hash = Math.imul(hash, prime) >>> 0;
        }
        return hash.toString(16).padStart(8, "0");
      }

      function recordAuditEvent(source, detail) {
        STATE.auditHash = fnv1aChain(STATE.auditHash, `${source}:${detail}:${Date.now()}`);
        const entry = {
          ts: new Date().toLocaleTimeString("en-GB", { hour12: false }),
          source,
          detail,
          hash: STATE.auditHash
        };
        STATE.auditChain.unshift(entry);
        if (STATE.auditChain.length > 60) STATE.auditChain.pop();

        const hudHash = document.getElementById("hud-hash");
        if (hudHash) hudHash.textContent = STATE.auditHash;

        renderTelemetryLog();
      }

      let toastTimer = null;
      function showToast(msg) {
        const el = document.getElementById("status-toast");
        if (!el) return;
        el.textContent = msg;
        el.classList.remove("opacity-0", "-translate-y-2");
        el.classList.add("opacity-100", "translate-y-0");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
          el.classList.remove("opacity-100", "translate-y-0");
          el.classList.add("opacity-0", "-translate-y-2");
        }, 2400);
      }

      // =====================================================================
      // 3. THREE.JS 3D WORLD ENGINE (WITH AUTOMATIC 2D RADAR FALLBACK)
      // =====================================================================
      let use3D = false;
      let scene = null, camera = null, renderer = null;
      let vehicleMeshes = [];
      let rocketGroups = [];
      let stateNodeMeshes = [];
      let wifiMeshGroup = null;
      let supercomputerCore = null;
      let labBeacon = null;
      let receiptCrystal = null;
      let camTargetPos = new THREE.Vector3(...REGIONS.jozi.camPos);
      let camLookTarget = new THREE.Vector3(...REGIONS.jozi.camTarget);
      let isDragging = false;
      let prevPointer = { x: 0, y: 0 };
      let orbitYaw = 0;
      let orbitPitch = 0.42;
      let orbitDistance = 58;

      function init3DWorld() {
        const canvas = document.getElementById("scene-canvas");
        const fallbackCanvas = document.getElementById("fallback-2d-canvas");

        if (typeof window.THREE === "undefined") {
          canvas.classList.add("hidden");
          fallbackCanvas.classList.remove("hidden");
          start2DFallbackLoop(fallbackCanvas);
          return;
        }

        try {
          renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
          renderer.setSize(window.innerWidth, window.innerHeight);
          renderer.shadowMap.enabled = true;
          renderer.shadowMap.type = THREE.PCFSoftShadowMap;
          renderer.toneMapping = THREE.ACESFilmicToneMapping;
          renderer.toneMappingExposure = 1.12;
        } catch (err) {
          canvas.classList.add("hidden");
          fallbackCanvas.classList.remove("hidden");
          start2DFallbackLoop(fallbackCanvas);
          return;
        }

        use3D = true;
        scene = new THREE.Scene();
        scene.background = new THREE.Color(0x060b16);
        scene.fog = new THREE.FogExp2(0x060b16, 0.0042);

        camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.5, 650);
        camera.position.set(...REGIONS.jozi.camPos);

        // Lighting
        const hemiLight = new THREE.HemisphereLight(0x7dd3fc, 0x0f172a, 0.9);
        scene.add(hemiLight);

        const dirLight = new THREE.DirectionalLight(0xffffff, 1.15);
        dirLight.position.set(45, 75, 40);
        dirLight.castShadow = true;
        dirLight.shadow.mapSize.width = 1024;
        dirLight.shadow.mapSize.height = 1024;
        scene.add(dirLight);

        // Base Terrain & Ocean Plane
        const groundGeo = new THREE.PlaneGeometry(420, 420, 32, 32);
        const groundMat = new THREE.MeshStandardMaterial({
          color: 0x0b1528,
          roughness: 0.85,
          metalness: 0.15
        });
        const ground = new THREE.Mesh(groundGeo, groundMat);
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        scene.add(ground);

        const gridHelper = new THREE.GridHelper(320, 64, 0x1e3a5f, 0x102038);
        gridHelper.position.y = 0.05;
        scene.add(gridHelper);

        buildJoziBlueprint();
        buildCapeTownRegion();
        buildDurbanRegion();
        buildTenIslands();
        buildFiftyFourStates();
        buildSupercomputerLabAndReceipt();
        buildVehicles();
        buildRockets();

        window.addEventListener("resize", handleResize);
        bindCameraAndInputEvents(canvas);
        requestAnimationFrame(animate3D);
      }

      function addLabelPlate(text, colorHex, x, y, z) {
        const canvas = document.createElement("canvas");
        canvas.width = 256;
        canvas.height = 64;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
        ctx.fillRect(0, 0, 256, 64);
        ctx.strokeStyle = colorHex;
        ctx.lineWidth = 4;
        ctx.strokeRect(2, 2, 252, 60);
        ctx.fillStyle = "#f8fafc";
        ctx.font = "bold 22px Inter, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(text, 128, 33);

        const tex = new THREE.CanvasTexture(canvas);
        const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide });
        const sprite = new THREE.Mesh(new THREE.PlaneGeometry(11, 2.75), mat);
        sprite.position.set(x, y, z);
        scene.add(sprite);
      }

      // 1. 3D Jozi World Blueprint
      function buildJoziBlueprint() {
        const joziGroup = new THREE.Group();
        const padMat = new THREE.MeshStandardMaterial({ color: 0x132238, roughness: 0.7 });
        const pad = new THREE.Mesh(new THREE.BoxGeometry(36, 0.4, 36), padMat);
        pad.position.set(0, 0.2, 4);
        pad.receiveShadow = true;
        joziGroup.add(pad);

        const towerColors = [0x0ea5e9, 0x38bdf8, 0x6366f1, 0x14b8a6];
        const coords = [
          [-10, -4, 6, 16, 6], [-2, -7, 7, 22, 7], [6, -3, 6, 14, 6],
          [-7, 6, 5, 10, 5], [2, 5, 6, 12, 6], [10, 7, 5, 9, 5]
        ];
        coords.forEach(([x, z, w, h, d], idx) => {
          const mat = new THREE.MeshStandardMaterial({
            color: towerColors[idx % towerColors.length],
            roughness: 0.35,
            metalness: 0.55
          });
          const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
          mesh.position.set(x, h / 2 + 0.4, z);
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          joziGroup.add(mesh);

          // Blueprint wireframe overlay
          const wire = new THREE.LineSegments(
            new THREE.EdgesGeometry(new THREE.BoxGeometry(w + 0.12, h + 0.12, d + 0.12)),
            new THREE.LineBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.45 })
          );
          wire.position.copy(mesh.position);
          joziGroup.add(wire);
        });

        scene.add(joziGroup);
        addLabelPlate("JOZI BLUEPRINT", "#38bdf8", 0, 25, 4);
      }

      // 2. Cape Town Region (Table Mountain & Bay)
      function buildCapeTownRegion() {
        const ctGroup = new THREE.Group();
        ctGroup.position.set(-72, 0, -14);

        // Table Mountain flat-top massif
        const mountainGeo = new THREE.CylinderGeometry(12, 20, 14, 6);
        const mountainMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 });
        const mountain = new THREE.Mesh(mountainGeo, mountainMat);
        mountain.position.set(-6, 7, -12);
        mountain.scale.set(1.4, 1, 0.7);
        mountain.castShadow = true;
        ctGroup.add(mountain);

        // Atlantic Bay water disc
        const bayGeo = new THREE.CylinderGeometry(18, 18, 0.3, 28);
        const bayMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.2, metalness: 0.4 });
        const bay = new THREE.Mesh(bayGeo, bayMat);
        bay.position.set(10, 0.15, 10);
        ctGroup.add(bay);

        scene.add(ctGroup);
        addLabelPlate("CAPE TOWN", "#38bdf8", -72, 18, -14);
      }

      // 3. Durban Region (Coastal Beachfront & Harbour)
      function buildDurbanRegion() {
        const dbnGroup = new THREE.Group();
        dbnGroup.position.set(72, 0, -14);

        const sandGeo = new THREE.BoxGeometry(28, 0.4, 34);
        const sandMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.85 });
        const sand = new THREE.Mesh(sandGeo, sandMat);
        sand.position.set(0, 0.2, 0);
        sand.receiveShadow = true;
        dbnGroup.add(sand);

        // Coastal arch landmark
        const archGeo = new THREE.TorusGeometry(7, 0.8, 12, 28, Math.PI);
        const archMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, metalness: 0.3, roughness: 0.4 });
        const arch = new THREE.Mesh(archGeo, archMat);
        arch.position.set(0, 0.4, 4);
        dbnGroup.add(arch);

        scene.add(dbnGroup);
        addLabelPlate("DURBAN COAST", "#fbbf24", 72, 14, -14);
      }

      // 4. 10 Islands Archipelago
      function buildTenIslands() {
        const islandMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.75 });
        const beaconMat = new THREE.MeshBasicMaterial({ color: 0x2dd4bf });

        ISLANDS_DATA.forEach((isl) => {
          const disc = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 7.2, 1.4, 18), islandMat);
          disc.position.set(isl.x, 0.7, isl.z);
          disc.receiveShadow = true;
          scene.add(disc);

          const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(1.1, 0), beaconMat);
          beacon.position.set(isl.x, 3.2, isl.z);
          scene.add(beacon);
        });

        addLabelPlate("10 ISLANDS ARCHIPELAGO", "#2dd4bf", 0, 11, -105);
      }

      // 5. 54 States Continental Grid
      function buildFiftyFourStates() {
        const statesGroup = new THREE.Group();
        statesGroup.position.set(0, 0, 38);

        const cols = 9;
        const rows = 6;
        const spacingX = 6.2;
        const spacingZ = 5.4;

        STATES54_DATA.forEach((st, idx) => {
          const c = idx % cols;
          const r = Math.floor(idx / cols);
          const x = (c - (cols - 1) / 2) * spacingX;
          const z = (r - (rows - 1) / 2) * spacingZ;

          const active = idx === STATE.selectedStateIdx;
          const mat = new THREE.MeshStandardMaterial({
            color: active ? 0xfbbf24 : (st.status === "SYNCED" ? 0x6366f1 : 0x475569),
            emissive: active ? 0xb45309 : 0x000000,
            roughness: 0.4,
            metalness: 0.4
          });
          const node = new THREE.Mesh(new THREE.BoxGeometry(3.4, active ? 2.4 : 1.3, 3.4), mat);
          node.position.set(x, (active ? 2.4 : 1.3) / 2 + 0.2, z);
          node.castShadow = true;
          statesGroup.add(node);
          stateNodeMeshes.push(node);
        });

        scene.add(statesGroup);
        addLabelPlate("54 STATES GRID", "#818cf8", 0, 10, 38);
      }

      // 6. Supercomputer Indoor WiFi, Lab Research & 3D Manufacturing Receipt
      function buildSupercomputerLabAndReceipt() {
        const hubGroup = new THREE.Group();
        hubGroup.position.set(0, 0, -14);

        // Supercomputer Core Tower
        const scMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x083344, metalness: 0.7, roughness: 0.25 });
        supercomputerCore = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.2, 8.5, 8), scMat);
        supercomputerCore.position.set(0, 4.3, 0);
        supercomputerCore.castShadow = true;
        hubGroup.add(supercomputerCore);

        // Indoor WiFi Coverage Rings
        wifiMeshGroup = new THREE.Group();
        wifiMeshGroup.position.set(0, 2.2, 0);
        [6, 11, 16].forEach((rad, i) => {
          const ringGeo = new THREE.RingGeometry(rad - 0.15, rad + 0.15, 48);
          const ringMat = new THREE.MeshBasicMaterial({
            color: i === 0 ? 0x22d3ee : (i === 1 ? 0x38bdf8 : 0x818cf8),
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.45 - i * 0.1
          });
          const ring = new THREE.Mesh(ringGeo, ringMat);
          ring.rotation.x = -Math.PI / 2;
          wifiMeshGroup.add(ring);
        });
        hubGroup.add(wifiMeshGroup);

        // Lab Research Station (Left of Core)
        const labMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.35, metalness: 0.5 });
        const labBase = new THREE.Mesh(new THREE.BoxGeometry(5.5, 3.6, 5.5), labMat);
        labBase.position.set(-10, 1.8, 0);
        labBase.castShadow = true;
        hubGroup.add(labBase);

        labBeacon = new THREE.Mesh(
          new THREE.SphereGeometry(1.1, 16, 16),
          new THREE.MeshBasicMaterial({ color: 0x34d399 })
        );
        labBeacon.position.set(-10, 5.2, 0);
        hubGroup.add(labBeacon);

        // 3D Manufacturing Receipt Pedestal (Right of Core)
        const fabMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35, metalness: 0.5 });
        const fabBase = new THREE.Mesh(new THREE.BoxGeometry(5.5, 3.2, 5.5), fabMat);
        fabBase.position.set(10, 1.6, 0);
        fabBase.castShadow = true;
        hubGroup.add(fabBase);

        receiptCrystal = new THREE.Mesh(
          new THREE.OctahedronGeometry(1.4, 0),
          new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
        );
        receiptCrystal.position.set(10, 4.8, 0);
        hubGroup.add(receiptCrystal);

        scene.add(hubGroup);
        addLabelPlate("LAB · SUPERCOMPUTER WIFI · 3D RECEIPT", "#22d3ee", 0, 11, -14);
      }

      // 7. 4 Interactive Vehicles
      function buildVehicles() {
        vehicleMeshes = VEHICLES_DATA.map((v, idx) => {
          const grp = new THREE.Group();
          const bodyMat = new THREE.MeshStandardMaterial({ color: v.color, roughness: 0.3, metalness: 0.6 });
          const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.0, 4.2), bodyMat);
          chassis.position.y = 0.6;
          chassis.castShadow = true;
          grp.add(chassis);

          const cabin = new THREE.Mesh(
            new THREE.BoxGeometry(1.8, 0.75, 2.0),
            new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.15, metalness: 0.8 })
          );
          cabin.position.set(0, 1.35, -0.2);
          grp.add(cabin);

          // Selection ring under active vehicle
          const selRing = new THREE.Mesh(
            new THREE.RingGeometry(2.6, 3.0, 24),
            new THREE.MeshBasicMaterial({ color: 0xfbbf24, side: THREE.DoubleSide })
          );
          selRing.rotation.x = -Math.PI / 2;
          selRing.position.y = 0.08;
          selRing.visible = idx === STATE.selectedVehicleIdx;
          grp.add(selRing);
          grp.userData.selRing = selRing;

          grp.position.set(...v.pos);
          scene.add(grp);
          return grp;
        });
      }

      // 8. 4 Launchpad Rockets
      function buildRockets() {
        rocketGroups = ROCKETS_DATA.map((r) => {
          const grp = new THREE.Group();
          grp.position.set(...r.padPos);

          const pad = new THREE.Mesh(
            new THREE.CylinderGeometry(3.4, 4.0, 0.6, 16),
            new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 })
          );
          pad.position.y = 0.3;
          grp.add(pad);

          const body = new THREE.Mesh(
            new THREE.CylinderGeometry(0.95, 1.15, 7.5, 16),
            new THREE.MeshStandardMaterial({ color: r.color, roughness: 0.3, metalness: 0.5 })
          );
          body.position.y = 4.3;
          body.castShadow = true;
          grp.add(body);

          const nose = new THREE.Mesh(
            new THREE.ConeGeometry(0.96, 2.4, 16),
            new THREE.MeshStandardMaterial({ color: r.accent, roughness: 0.25, metalness: 0.6 })
          );
          nose.position.y = 9.2;
          grp.add(nose);

          const flame = new THREE.Mesh(
            new THREE.ConeGeometry(0.85, 3.2, 12),
            new THREE.MeshBasicMaterial({ color: 0xf97316 })
          );
          flame.rotation.x = Math.PI;
          flame.position.y = -0.9;
          flame.visible = false;
          grp.add(flame);
          grp.userData.flame = flame;

          scene.add(grp);
          return grp;
        });
      }

      function handleResize() {
        if (!renderer || !camera) return;
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      }

      function bindCameraAndInputEvents(canvas) {
        canvas.addEventListener("pointerdown", (e) => {
          isDragging = true;
          prevPointer = { x: e.clientX, y: e.clientY };
        });
        window.addEventListener("pointerup", () => {
          isDragging = false;
        });
        window.addEventListener("pointermove", (e) => {
          if (!isDragging) return;
          const dx = e.clientX - prevPointer.x;
          const dy = e.clientY - prevPointer.y;
          prevPointer = { x: e.clientX, y: e.clientY };
          orbitYaw -= dx * 0.006;
          orbitPitch = Math.max(0.12, Math.min(1.35, orbitPitch + dy * 0.006));
        });
        canvas.addEventListener("wheel", (e) => {
          e.preventDefault();
          orbitDistance = Math.max(12, Math.min(140, orbitDistance + e.deltaY * 0.03));
        }, { passive: false });

        window.addEventListener("keydown", (e) => {
          STATE.keys[e.code] = true;
          if (e.code === "Space") {
            triggerVehicleBoost();
          }
        });
        window.addEventListener("keyup", (e) => {
          STATE.keys[e.code] = false;
        });
      }

      function setRegionFocus(regionKey) {
        const reg = REGIONS[regionKey];
        if (!reg) return;
        STATE.activeRegion = regionKey;
        const hudZone = document.getElementById("hud-zone");
        if (hudZone) hudZone.textContent = reg.label;

        document.querySelectorAll(".region-btn").forEach((btn) => {
          const active = btn.dataset.region === regionKey;
          btn.classList.toggle("bg-sky-500", active);
          btn.classList.toggle("text-slate-950", active);
          btn.classList.toggle("font-extrabold", active);
          btn.classList.toggle("bg-slate-900/85", !active);
          btn.classList.toggle("text-slate-200", !active);
        });

        if (use3D) {
          camTargetPos.set(...reg.camPos);
          camLookTarget.set(...reg.camTarget);
          orbitYaw = 0;
          orbitPitch = 0.42;
        }
        recordAuditEvent("REGION", `Switched to ${reg.label}`);
        showToast(`Warped to ${reg.label}`);
      }

      function triggerVehicleBoost() {
        STATE.boostTimer = 1.6;
        const v = VEHICLES_DATA[STATE.selectedVehicleIdx];
        recordAuditEvent("VEHICLE", `Boost engaged on ${v.name}`);
        showToast(`${v.name} boost active!`);
      }

      function launchSelectedRocket() {
        const idx = STATE.selectedRocketIdx;
        const rData = ROCKETS_DATA[idx];
        rData.launched = true;
        rData.altitude = Math.max(rData.altitude, 2);
        if (rocketGroups[idx] && rocketGroups[idx].userData.flame) {
          rocketGroups[idx].userData.flame.visible = true;
        }
        recordAuditEvent("ROCKET", `Ignition & liftoff: ${rData.name}`);
        showToast(`${rData.name} launched!`);
        renderFleetLists();
      }

      let lastFrameTime = performance.now();
      function animate3D(now) {
        requestAnimationFrame(animate3D);
        const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
        lastFrameTime = now;

        // Movement vector from WASD / Arrows + mobile joystick
        let moveX = STATE.moveVec.x;
        let moveZ = STATE.moveVec.z;
        if (STATE.keys["KeyA"] || STATE.keys["ArrowLeft"]) moveX -= 1;
        if (STATE.keys["KeyD"] || STATE.keys["ArrowRight"]) moveX += 1;
        if (STATE.keys["KeyW"] || STATE.keys["ArrowUp"]) moveZ -= 1;
        if (STATE.keys["KeyS"] || STATE.keys["ArrowDown"]) moveZ += 1;

        const vInfo = VEHICLES_DATA[STATE.selectedVehicleIdx];
        const vMesh = vehicleMeshes[STATE.selectedVehicleIdx];
        if (vMesh && vInfo && (Math.abs(moveX) > 0.01 || Math.abs(moveZ) > 0.01)) {
          const boostMult = STATE.boostTimer > 0 ? 1.85 : 1.0;
          const speed = vInfo.speed * boostMult * dt;
          vMesh.position.x += moveX * speed;
          vMesh.position.z += moveZ * speed;
          vMesh.rotation.y = Math.atan2(moveX, moveZ);
          camLookTarget.lerp(new THREE.Vector3(vMesh.position.x, 2, vMesh.position.z), 0.08);
        }

        if (STATE.boostTimer > 0) {
          STATE.boostTimer = Math.max(0, STATE.boostTimer - dt);
        }

        // Update vehicle selection rings
        vehicleMeshes.forEach((m, i) => {
          if (m.userData && m.userData.selRing) {
            m.userData.selRing.visible = i === STATE.selectedVehicleIdx;
            if (i === STATE.selectedVehicleIdx) m.userData.selRing.rotation.z += dt * 1.8;
          }
        });

        // Animate rockets
        ROCKETS_DATA.forEach((rData, i) => {
          const grp = rocketGroups[i];
          if (!grp) return;
          if (rData.launched) {
            rData.altitude += 18 * dt;
            grp.position.y = rData.altitude;
            if (rData.altitude > 110) {
              rData.launched = false;
              rData.altitude = 0;
              grp.position.y = 0;
              if (grp.userData.flame) grp.userData.flame.visible = false;
              renderFleetLists();
            }
          }
        });

        // Animate Supercomputer, WiFi Mesh, Lab Beacon & Receipt Crystal
        if (supercomputerCore) supercomputerCore.rotation.y += dt * 0.7;
        if (wifiMeshGroup) {
          wifiMeshGroup.visible = STATE.wifiMeshVisible;
          wifiMeshGroup.rotation.z += dt * 0.4;
        }
        if (labBeacon) labBeacon.position.y = 5.2 + Math.sin(now * 0.004) * 0.45;
        if (receiptCrystal) {
          receiptCrystal.rotation.y += dt * 1.4;
          receiptCrystal.position.y = 4.8 + Math.cos(now * 0.003) * 0.35;
        }

        // Smooth camera follow
        const desiredPos = new THREE.Vector3(
          camLookTarget.x + Math.sin(orbitYaw) * Math.cos(orbitPitch) * orbitDistance,
          Math.max(5, camLookTarget.y + Math.sin(orbitPitch) * orbitDistance),
          camLookTarget.z + Math.cos(orbitYaw) * Math.cos(orbitPitch) * orbitDistance
        );
        camTargetPos.lerp(desiredPos, 0.08);
        camera.position.lerp(camTargetPos, 0.12);
        camera.lookAt(camLookTarget);

        renderer.render(scene, camera);
      }

      // Fallback 2D Tactical Map if WebGL is unavailable
      function start2DFallbackLoop(canvas) {
        const ctx = canvas.getContext("2d");
        function draw2D() {
          canvas.width = window.innerWidth;
          canvas.height = window.innerHeight;
          ctx.fillStyle = "#060b16";
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          ctx.strokeStyle = "rgba(56, 189, 248, 0.12)";
          for (let x = 0; x < canvas.width; x += 40) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
          }
          for (let y = 0; y < canvas.height; y += 40) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
          }

          ctx.fillStyle = "#38bdf8";
          ctx.font = "bold 16px Inter, sans-serif";
          ctx.fillText(`QUEBEC WORLD V6 (${STATE.version}) — TACTICAL FALLBACK VIEW · ZONE: ${REGIONS[STATE.activeRegion].label}`, 24, 96);
          requestAnimationFrame(draw2D);
        }
        requestAnimationFrame(draw2D);
      }

      // =====================================================================
      // 4. FOUNDER MOBILE & JUPITER MOBILE UI RENDERERS
      // =====================================================================
      function setMobilePersona(persona) {
        STATE.mobilePersona = persona;
        const founderTab = document.getElementById("tab-founder-mobile");
        const jupiterTab = document.getElementById("tab-jupiter-mobile");
        const titleEl = document.getElementById("persona-title");
        const subEl = document.getElementById("persona-subtitle");
        const noteEl = document.getElementById("persona-note");

        if (persona === "founder") {
          founderTab.className = "px-3 py-1.5 rounded-lg text-xs font-bold bg-sky-500 text-slate-950 transition";
          jupiterTab.className = "px-3 py-1.5 rounded-lg text-xs font-bold text-slate-300 hover:text-white transition";
          titleEl.textContent = "Founder Mobile — Executive Command";
          subEl.textContent = "Vumile Vincent Gabelana · Sky Tech & Quebec Bank V6";
          noteEl.innerHTML = 'Full command over 4 vehicles, 4 rockets, 10 islands, 54 states, Lab &amp; 3D Receipt, Supercomputer WiFi, and BizDev (<span class="mono text-sky-300">junior.gcaba@gmail.com</span>). Non-settlement demo locked.';
        } else {
          jupiterTab.className = "px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-500 text-white transition";
          founderTab.className = "px-3 py-1.5 rounded-lg text-xs font-bold text-slate-300 hover:text-white transition";
          titleEl.textContent = "Jupiter Mobile — Field & Player Companion";
          subEl.textContent = "Rapid Map Jump · Vehicle/Rocket Switch · Live WiFi";
          noteEl.innerHTML = 'Streamlined mobile companion for quick travel across Jozi, Cape Town, Durban, 10 Islands &amp; 54 States in <span class="mono text-indigo-300">v6.0.0-demo1</span> non-settlement mode.';
        }
        recordAuditEvent("MOBILE_MODE", `Switched to ${persona.toUpperCase()} Mobile`);
      }

      function renderFleetLists() {
        const vContainer = document.getElementById("vehicles-list");
        const rContainer = document.getElementById("rockets-list");
        if (!vContainer || !rContainer) return;

        vContainer.innerHTML = VEHICLES_DATA.map((v, idx) => {
          const active = idx === STATE.selectedVehicleIdx;
          return `
            <button type="button" data-v-idx="${idx}" class="veh-select-btn w-full text-left p-2.5 rounded-xl border transition flex items-center justify-between ${active ? "bg-sky-500/20 border-sky-400 text-white" : "bg-slate-950/80 border-slate-800 text-slate-300 hover:border-slate-700"}">
              <div>
                <div class="text-xs font-bold">${v.id} · ${v.name}</div>
                <div class="text-[10px] text-slate-400">${v.role} · Speed ${v.speed}</div>
              </div>
              <span class="mono text-[10px] px-2 py-0.5 rounded ${active ? "bg-sky-400 text-slate-950 font-bold" : "bg-slate-800 text-slate-400"}">
                ${active ? "PILOTING" : "SELECT"}
              </span>
            </button>
          `;
        }).join("");

        rContainer.innerHTML = ROCKETS_DATA.map((r, idx) => {
          const active = idx === STATE.selectedRocketIdx;
          return `
            <div class="p-2.5 rounded-xl border flex items-center justify-between gap-2 ${active ? "bg-orange-500/15 border-orange-400/70" : "bg-slate-950/80 border-slate-800"}">
              <button type="button" data-r-select="${idx}" class="text-left flex-1">
                <div class="text-xs font-bold text-white">${r.id} · ${r.name}</div>
                <div class="mono text-[10px] text-slate-400">${r.launched ? `IN FLIGHT · ALT ${Math.round(r.altitude)}m` : "PAD READY · NOMINAL"}</div>
              </button>
              <button type="button" data-r-launch="${idx}" class="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-orange-500 hover:bg-orange-400 text-slate-950 transition shrink-0">
                Launch
              </button>
            </div>
          `;
        }).join("");

        vContainer.querySelectorAll(".veh-select-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            STATE.selectedVehicleIdx = Number(btn.dataset.vIdx);
            const chosen = VEHICLES_DATA[STATE.selectedVehicleIdx];
            if (use3D && vehicleMeshes[STATE.selectedVehicleIdx]) {
              const p = vehicleMeshes[STATE.selectedVehicleIdx].position;
              camLookTarget.set(p.x, 2, p.z);
            }
            renderFleetLists();
            recordAuditEvent("VEHICLE", `Selected ${chosen.name}`);
            showToast(`Piloting ${chosen.name}`);
          });
        });

        rContainer.querySelectorAll("[data-r-select]").forEach((btn) => {
          btn.addEventListener("click", () => {
            STATE.selectedRocketIdx = Number(btn.dataset.rSelect);
            const r = ROCKETS_DATA[STATE.selectedRocketIdx];
            if (use3D && rocketGroups[STATE.selectedRocketIdx]) {
              const p = rocketGroups[STATE.selectedRocketIdx].position;
              camLookTarget.set(p.x, Math.max(4, p.y + 4), p.z);
            }
            renderFleetLists();
            showToast(`Tracking ${r.name}`);
          });
        });

        rContainer.querySelectorAll("[data-r-launch]").forEach((btn) => {
          btn.addEventListener("click", () => {
            STATE.selectedRocketIdx = Number(btn.dataset.rLaunch);
            launchSelectedRocket();
          });
        });
      }

      function renderIslandsAndStates() {
        const islGrid = document.getElementById("islands-grid");
        const stGrid = document.getElementById("states54-grid");

        if (islGrid) {
          islGrid.innerHTML = ISLANDS_DATA.map((isl) => `
            <button type="button" data-isl-idx="${isl.index - 1}" class="isl-btn p-2 rounded-xl bg-slate-950 hover:bg-teal-950/50 border border-slate-800 hover:border-teal-400/50 text-left transition">
              <div class="mono text-[10px] text-teal-300 font-bold">${isl.code}</div>
              <div class="text-xs font-semibold text-white">${isl.name}</div>
            </button>
          `).join("");

          islGrid.querySelectorAll(".isl-btn").forEach((btn) => {
            btn.addEventListener("click", () => {
              const isl = ISLANDS_DATA[Number(btn.dataset.islIdx)];
              STATE.activeRegion = "islands";
              document.getElementById("hud-zone").textContent = `10 ISLANDS (${isl.code})`;
              if (use3D) {
                camLookTarget.set(isl.x, 2, isl.z);
                orbitDistance = 26;
              }
              recordAuditEvent("ISLAND", `Visited ${isl.code} (${isl.name})`);
              showToast(`Focused ${isl.code} — ${isl.name}`);
            });
          });
        }

        if (stGrid) {
          stGrid.innerHTML = STATES54_DATA.map((st, idx) => {
            const active = idx === STATE.selectedStateIdx;
            return `
              <button type="button" data-st-idx="${idx}" class="st-btn py-1.5 rounded-lg mono text-[10px] font-bold border transition ${active ? "bg-amber-400 text-slate-950 border-amber-300" : "bg-slate-950 text-slate-300 border-slate-800 hover:border-indigo-400/50"}">
                ${st.index}
              </button>
            `;
          }).join("");

          stGrid.querySelectorAll(".st-btn").forEach((btn) => {
            btn.addEventListener("click", () => {
              STATE.selectedStateIdx = Number(btn.dataset.stIdx);
              const st = STATES54_DATA[STATE.selectedStateIdx];
              document.getElementById("selected-state-badge").textContent = st.code;
              document.getElementById("state-insp-name").textContent = st.name;
              document.getElementById("state-insp-meta").textContent = `Latency: ${st.latency} · Status: ${st.status} · Non-Settlement`;

              if (use3D && stateNodeMeshes.length) {
                stateNodeMeshes.forEach((m, i) => {
                  const isSel = i === STATE.selectedStateIdx;
                  m.scale.y = isSel ? 1.85 : 1.0;
                  m.material.color.setHex(isSel ? 0xfbbf24 : (STATES54_DATA[i].status === "SYNCED" ? 0x6366f1 : 0x475569));
                });
                const nodeMesh = stateNodeMeshes[STATE.selectedStateIdx];
                camLookTarget.set(nodeMesh.position.x, 3, nodeMesh.position.z + 38);
              }
              renderIslandsAndStates();
              recordAuditEvent("STATE54", `Selected ${st.code}`);
            });
          });
        }
      }

      function renderTelemetryLog() {
        const logEl = document.getElementById("telemetry-log");
        if (!logEl) return;
        logEl.innerHTML = STATE.auditChain.map((item) => `
          <div class="border-b border-slate-800/80 pb-1 last:border-b-0">
            <div class="flex items-center justify-between text-[10px]">
              <span class="text-sky-300 font-bold">[${item.ts}] ${item.source}</span>
              <span class="text-amber-300">#${item.hash}</span>
            </div>
            <div class="text-slate-300">${item.detail}</div>
          </div>
        `).join("");
      }

      // =====================================================================
      // 5. SOCIAL MEDIA QR CODE STUDIO (WITH REAL QRCODE.JS + CANVAS FALLBACK)
      // =====================================================================
      function buildShareUrl() {
        const baseInput = document.getElementById("qr-base-input");
        const zoneSel = document.getElementById("qr-zone-select");
        const modeSel = document.getElementById("qr-mode-select");
        const base = (baseInput && baseInput.value.trim()) || "https://vumilegabelana-droid.github.io/Quebec-World-V6/";
        const zone = (zoneSel && zoneSel.value) || STATE.activeRegion;
        const mode = (modeSel && modeSel.value) || "player";
        const sep = base.includes("?") ? "&" : "?";
        return `${base}${sep}zone=${encodeURIComponent(zone)}&view=${encodeURIComponent(mode)}&demo=non-settlement&ver=${encodeURIComponent(STATE.version)}`;
      }

      function updateSocialCaption(url) {
        const zoneSel = document.getElementById("qr-zone-select");
        const zoneLabel = zoneSel ? zoneSel.options[zoneSel.selectedIndex].text : "Jozi Blueprint";
        const box = document.getElementById("qr-caption-box");
        const presetLabel = document.getElementById("qr-preset-label");
        if (!box) return;

        const captions = {
          whatsapp: `Explore Quebec World V6 (${STATE.version}) — ${zoneLabel}, 4 vehicles, 4 rockets, 10 islands & 54 states in browser: ${url} (Non-settlement simulation demo).`,
          tiktok: `Scan to enter Quebec World V6 3D (${zoneLabel}) — Jozi, Cape Town, Durban, rockets & supercomputer WiFi demo! ${url} #QuebecWorldV6 #3DWorld`,
          x_insta: `Quebec World V6 (${STATE.version}) Unified Prototype — ${zoneLabel} live 3D & telemetry demo. Scan QR or launch: ${url} [Non-Settlement Demo]`,
          founder_card: `Quebec World V6 Founder Pass (${STATE.entity}) · Zone: ${zoneLabel} · Launch: ${url} · Non-settlement simulation environment.`
        };

        const labels = {
          whatsapp: "WHATSAPP / TELEGRAM PASS · NON-SETTLEMENT",
          tiktok: "TIKTOK / REELS BIO LINK · NON-SETTLEMENT",
          x_insta: "X / INSTAGRAM POST CARD · NON-SETTLEMENT",
          founder_card: "FOUNDER DISTRIBUTION PASS · NON-SETTLEMENT"
        };

        box.value = captions[STATE.socialChannel] || captions.whatsapp;
        if (presetLabel) presetLabel.textContent = labels[STATE.socialChannel] || labels.whatsapp;
      }

      function renderQRCode() {
        const container = document.getElementById("qr-code-container");
        const payloadEl = document.getElementById("qr-payload-preview");
        if (!container) return;

        const url = buildShareUrl();
        if (payloadEl) payloadEl.textContent = url;
        updateSocialCaption(url);

        container.innerHTML = "";
        if (typeof window.QRCode === "function") {
          new window.QRCode(container, {
            text: url,
            width: 156,
            height: 156,
            colorDark: "#060b16",
            colorLight: "#ffffff",
            correctLevel: window.QRCode.CorrectLevel.M
          });
        } else {
          // Clean deterministic fallback matrix canvas if QRCode CDN is blocked
          const c = document.createElement("canvas");
          c.width = 156;
          c.height = 156;
          const ctx = c.getContext("2d");
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, 156, 156);
          ctx.fillStyle = "#060b16";
          const n = 21;
          const cell = Math.floor(156 / n);
          for (let r = 0; r < n; r++) {
            for (let col = 0; col < n; col++) {
              const code = url.charCodeAt((r * n + col) % url.length);
              if (((code + r * 3 + col * 5) & 1) === 0) {
                ctx.fillRect(col * cell, r * cell, cell, cell);
              }
            }
          }
          container.appendChild(c);
        }
      }

      function downloadQRCodePng() {
        const container = document.getElementById("qr-code-container");
        if (!container) return;
        const canvas = container.querySelector("canvas");
        const img = container.querySelector("img");
        let dataUrl = null;

        if (canvas) {
          dataUrl = canvas.toDataURL("image/png");
        } else if (img && img.src) {
          dataUrl = img.src;
        }

        if (!dataUrl) {
          showToast("QR image not ready yet");
          return;
        }
        const link = document.createElement("a");
        link.download = `quebec-world-v6-qr-${STATE.activeRegion}.png`;
        link.href = dataUrl;
        link.click();
        recordAuditEvent("QR_STUDIO", `Downloaded QR PNG for ${STATE.activeRegion}`);
        showToast("QR PNG downloaded");
      }

      function copyTextWithFallback(text, successMsg) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(() => showToast(successMsg)).catch(() => {
            legacyCopy(text, successMsg);
          });
        } else {
          legacyCopy(text, successMsg);
        }
      }

      function legacyCopy(text, successMsg) {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand("copy");
          showToast(successMsg);
        } catch (e) {
          showToast("Copy unavailable in browser");
        }
        document.body.removeChild(ta);
      }

      // =====================================================================
      // 6. EVENT WIRING & INITIALIZATION
      // =====================================================================
      function bindUIEvents() {
        // Region fast travel buttons
        document.querySelectorAll(".region-btn").forEach((btn) => {
          btn.addEventListener("click", () => setRegionFocus(btn.dataset.region));
        });

        // Open Founder / Jupiter Mobile Drawer
        const drawer = document.getElementById("management-drawer");
        document.getElementById("btn-toggle-founder").addEventListener("click", () => {
          drawer.classList.remove("hidden");
          setMobilePersona("founder");
        });
        document.getElementById("btn-toggle-jupiter").addEventListener("click", () => {
          drawer.classList.remove("hidden");
          setMobilePersona("jupiter");
        });
        document.getElementById("btn-close-drawer").addEventListener("click", () => {
          drawer.classList.add("hidden");
        });

        document.getElementById("tab-founder-mobile").addEventListener("click", () => setMobilePersona("founder"));
        document.getElementById("tab-jupiter-mobile").addEventListener("click", () => setMobilePersona("jupiter"));

        // Sub-panels inside drawer
        document.querySelectorAll(".subtab-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            const targetId = `panel-${btn.dataset.panel}`;
            document.querySelectorAll(".subtab-btn").forEach((b) => {
              b.className = "subtab-btn px-2.5 py-1.5 rounded-lg text-slate-300 hover:bg-slate-800 shrink-0";
            });
            btn.className = "subtab-btn px-2.5 py-1.5 rounded-lg bg-sky-500/20 text-sky-200 border border-sky-400/40 shrink-0";

            document.querySelectorAll(".drawer-panel").forEach((p) => {
              p.classList.toggle("hidden", p.id !== targetId);
            });
          });
        });

        // HUD compact toggle
        document.getElementById("btn-toggle-hud").addEventListener("click", () => {
          const strip = document.getElementById("region-strip");
          const quickbar = document.getElementById("bottom-quickbar");
          const isHidden = strip.classList.contains("hidden");
          strip.classList.toggle("hidden", !isHidden);
          quickbar.classList.toggle("hidden", !isHidden);
          showToast(isHidden ? "Full HUD restored" : "Compact view active");
        });

        // Vehicle / Rocket / Camera buttons
        document.getElementById("btn-boost-vehicle").addEventListener("click", triggerVehicleBoost);
        document.getElementById("btn-launch-rocket").addEventListener("click", launchSelectedRocket);
        document.getElementById("btn-reset-camera").addEventListener("click", () => {
          orbitYaw = 0;
          orbitPitch = 0.42;
          orbitDistance = 58;
          setRegionFocus(STATE.activeRegion);
        });

        document.getElementById("btn-jump-islands").addEventListener("click", () => setRegionFocus("islands"));

        // Lab & 3D Manufacturing Receipt actions
        document.getElementById("btn-run-experiment").addEventListener("click", () => {
          STATE.simCycles += 1;
          const hz = (49.95 + Math.random() * 0.12).toFixed(2);
          document.getElementById("lab-hz").textContent = `${hz} Hz`;
          document.getElementById("lab-cycles").textContent = `#${String(STATE.simCycles).padStart(5, "0")}`;
          recordAuditEvent("LAB_R&D", `Cycle #${STATE.simCycles} at ${hz} Hz`);
          showToast(`Lab cycle #${STATE.simCycles} completed`);
        });

        document.getElementById("btn-mint-receipt").addEventListener("click", () => {
          STATE.receiptCounter += 1;
          const spec = FAB_ITEMS[STATE.receiptCounter % FAB_ITEMS.length];
          document.getElementById("rcpt-id").textContent = `RCPT-QW6-${STATE.receiptCounter}`;
          document.getElementById("rcpt-item").textContent = spec.item;
          document.getElementById("rcpt-batch").textContent = spec.batch;
          document.getElementById("rcpt-mat").textContent = spec.mat;
          if (use3D) {
            camLookTarget.set(10, 3, -14);
          }
          recordAuditEvent("3D_FAB_RECEIPT", `Minted RCPT-QW6-${STATE.receiptCounter} (${spec.item})`);
          showToast(`3D Receipt RCPT-QW6-${STATE.receiptCounter} generated`);
        });

        // Supercomputer Indoor WiFi actions
        document.getElementById("btn-toggle-wifi-mesh").addEventListener("click", () => {
          STATE.wifiMeshVisible = !STATE.wifiMeshVisible;
          recordAuditEvent("INDOOR_WIFI", `Mesh overlay ${STATE.wifiMeshVisible ? "ENABLED" : "HIDDEN"}`);
          showToast(`WiFi mesh overlay ${STATE.wifiMeshVisible ? "enabled" : "hidden"}`);
        });

        document.getElementById("btn-jump-supercomputer").addEventListener("click", () => {
          setRegionFocus("hub");
          if (use3D) {
            camLookTarget.set(0, 4, -14);
            orbitDistance = 24;
          }
        });

        document.getElementById("btn-cycle-wifi-channel").addEventListener("click", () => {
          const channels = ["CH-149 (6GHz)", "CH-36 (5GHz)", "CH-11 (2.4GHz)"];
          const nextIdx = (channels.indexOf(STATE.wifiChannel) + 1) % channels.length;
          STATE.wifiChannel = channels[nextIdx];
          const dbm = nextIdx === 0 ? -34 : (nextIdx === 1 ? -38 : -43);
          const gbps = nextIdx === 0 ? "9.4 Gbps" : (nextIdx === 1 ? "4.8 Gbps" : "1.2 Gbps");
          document.getElementById("wifi-signal-readout").textContent = `${dbm} dBm · ${gbps}`;
          document.getElementById("hud-wifi").textContent = `${dbm} dBm · ${gbps}`;
          recordAuditEvent("INDOOR_WIFI", `Tuned ${STATE.wifiChannel} (${dbm} dBm)`);
          showToast(`WiFi tuned to ${STATE.wifiChannel}`);
        });

        // Telemetry pause / export
        document.getElementById("btn-pause-telemetry").addEventListener("click", (e) => {
          STATE.telemetryPaused = !STATE.telemetryPaused;
          e.target.textContent = STATE.telemetryPaused ? "Resume" : "Pause";
          showToast(STATE.telemetryPaused ? "Telemetry stream paused" : "Telemetry stream resumed");
        });

        document.getElementById("btn-export-telemetry").addEventListener("click", () => {
          const payload = JSON.stringify({
            entity: STATE.entity,
            regNo: STATE.regNo,
            csd: STATE.csd,
            version: STATE.version,
            guardrails: STATE.guardrails,
            activeRegion: STATE.activeRegion,
            auditHash: STATE.auditHash,
            events: STATE.auditChain
          }, null, 2);
          const blob = new Blob([payload], { type: "application/json" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `quebec-world-v6-telemetry-${Date.now()}.json`;
          a.click();
          URL.revokeObjectURL(url);
          showToast("Telemetry JSON exported");
        });

        // QR & Social Studio Modal
        const qrModal = document.getElementById("qr-studio-modal");
        document.getElementById("btn-toggle-qr").addEventListener("click", () => {
          document.getElementById("qr-zone-select").value = STATE.activeRegion;
          renderQRCode();
          qrModal.classList.remove("hidden");
        });
        document.getElementById("btn-close-qr").addEventListener("click", () => {
          qrModal.classList.add("hidden");
        });

        ["qr-base-input", "qr-zone-select", "qr-mode-select"].forEach((id) => {
          document.getElementById(id).addEventListener("input", renderQRCode);
          document.getElementById(id).addEventListener("change", renderQRCode);
        });

        document.querySelectorAll(".social-preset-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            STATE.socialChannel = btn.dataset.social;
            if (STATE.socialChannel === "founder_card") {
              document.getElementById("qr-mode-select").value = "founder";
            }
            renderQRCode();
          });
        });

        document.getElementById("btn-copy-qr-url").addEventListener("click", () => {
          copyTextWithFallback(buildShareUrl(), "Launch URL copied!");
        });
        document.getElementById("btn-copy-caption").addEventListener("click", () => {
          copyTextWithFallback(document.getElementById("qr-caption-box").value, "Social caption copied!");
        });
        document.getElementById("btn-download-qr").addEventListener("click", downloadQRCodePng);

        // Mobile Touch Joystick
        const joyEl = document.getElementById("touch-joystick");
        const knobEl = document.getElementById("joystick-knob");
        if (joyEl && knobEl) {
          let joyActive = false;
          const maxRadius = 32;

          function updateJoystick(clientX, clientY) {
            const rect = joyEl.getBoundingClientRect();
            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height / 2;
            let dx = clientX - cx;
            let dy = clientY - cy;
            const dist = Math.hypot(dx, dy);
            if (dist > maxRadius) {
              dx = (dx / dist) * maxRadius;
              dy = (dy / dist) * maxRadius;
            }
            knobEl.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
            STATE.moveVec.x = dx / maxRadius;
            STATE.moveVec.z = dy / maxRadius;
          }

          joyEl.addEventListener("touchstart", (e) => {
            e.preventDefault();
            joyActive = true;
            const t = e.touches[0];
            updateJoystick(t.clientX, t.clientY);
          }, { passive: false });

          joyEl.addEventListener("touchmove", (e) => {
            e.preventDefault();
            if (!joyActive) return;
            const t = e.touches[0];
            updateJoystick(t.clientX, t.clientY);
          }, { passive: false });

          const endJoy = () => {
            joyActive = false;
            knobEl.style.transform = "translate(-50%, -50%)";
            STATE.moveVec.x = 0;
            STATE.moveVec.z = 0;
          };
          joyEl.addEventListener("touchend", endJoy);
          joyEl.addEventListener("touchcancel", endJoy);
        }

        // Background telemetry pulse
        setInterval(() => {
          if (STATE.telemetryPaused) return;
          recordAuditEvent("TELEMETRY", `Zone=${REGIONS[STATE.activeRegion].label} · WiFi=${STATE.wifiChannel} · NonSettlement=true`);
        }, 7000);
      }

      window.addEventListener("DOMContentLoaded", () => {
        // Seed initial audit chain entries
        recordAuditEvent("SYSTEM_BOOT", `Quebec World V6 (${STATE.version}) initialized · DISABLED_NON_SETTLEMENT=true`);
        recordAuditEvent("GOVERNANCE", `Entity ${STATE.entity} · BizDev=junior.gcaba@gmail.com · Sky Tech Active`);

        renderFleetLists();
        renderIslandsAndStates();
        bindUIEvents();
        setRegionFocus("jozi");
        init3DWorld();
      });
    })();
  </script>
</body>
</html>    <div class="hud-box" style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
      <a id="link-founder-mobile" href="./mobile/founder-mobile.html?persona=founder&amp;demo_mode=non-settlement">Founder Mobile</a>
      <a id="link-jupiter-mobile" href="./mobile/founder-mobile.html?persona=jupiter&amp;demo_mode=non-settlement">Jupiter Mobile</a>
      <a id="link-qr-studio" href="./qr/qr-studio.html?demo_mode=non-settlement">QR Studio</a>
      <button id="btn-toggle-drawer" type="button">Controls</button>
    </div><!DOCTYPE html>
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
</html>