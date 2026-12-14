<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>Quebec World V6 — Full Open-World 3D, Smart Fabric, Transit & Audio Source</title>
  <style>
    :root {
      --bg: #070b14;
      --panel: #0e1626;
      --panel-2: #142036;
      --border: #233554;
      --text: #e6eefc;
      --muted: #8fa6cc;
      --accent: #38bdf8;
      --accent-2: #10b981;
      --warn: #f59e0b;
      --danger: #ef4444;
    }
    * { box-sizing: border-box; user-select: none; -webkit-tap-highlight-color: transparent; }
    html, body {
      margin: 0; padding: 0; width: 100%; height: 100%;
      background: var(--bg); color: var(--text);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      overflow: hidden;
    }
    #app {
      display: grid;
      grid-template-rows: 48px 1fr;
      grid-template-columns: 1fr 360px;
      width: 100%; height: 100%;
    }
    header {
      grid-column: 1 / -1;
      display: flex; align-items: center; justify-content: space-between;
      padding: 0 12px; gap: 8px;
      background: var(--panel); border-bottom: 1px solid var(--border);
      z-index: 20;
    }
    .brand { display: flex; align-items: center; gap: 8px; font-weight: 700; font-size: 13px; letter-spacing: 0.4px; }
    .badge {
      padding: 2px 7px; border-radius: 999px; font-size: 10px; font-weight: 700;
      background: rgba(56, 189, 248, 0.15); color: var(--accent); border: 1px solid rgba(56, 189, 248, 0.35);
    }
    .badge.demo { background: rgba(16, 185, 129, 0.15); color: var(--accent-2); border-color: rgba(16, 185, 129, 0.35); }
    .hud-strip { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; font-size: 11px; }
    .chip {
      padding: 3px 8px; border-radius: 6px; background: var(--panel-2);
      border: 1px solid var(--border); color: var(--text); white-space: nowrap;
    }
    #stageWrap { position: relative; width: 100%; height: 100%; overflow: hidden; background: #050911; }
    #worldCanvas { display: block; width: 100%; height: 100%; touch-action: none; }
    #tv-video-el { display: none; }
    .overlay-top-left {
      position: absolute; top: 10px; left: 10px; z-index: 10;
      display: flex; flex-direction: column; gap: 6px; pointer-events: none;
    }
    .telemetry-card {
      background: rgba(10, 17, 30, 0.82); backdrop-filter: blur(8px);
      border: 1px solid var(--border); border-radius: 8px; padding: 7px 10px;
      font-size: 11px; line-height: 1.45; max-width: 310px;
    }
    .touch-controls {
      position: absolute; bottom: 12px; left: 12px; right: 12px; z-index: 12;
      display: flex; justify-content: space-between; align-items: flex-end; pointer-events: none;
    }
    .pad-grid {
      display: grid; grid-template-columns: repeat(3, 44px); grid-template-rows: repeat(2, 44px);
      gap: 5px; pointer-events: auto;
    }
    .action-cluster {
      display: flex; flex-wrap: wrap; gap: 6px; max-width: 240px; justify-content: flex-end; pointer-events: auto;
    }
    button.vbtn {
      min-width: 44px; min-height: 44px; padding: 0 9px;
      border-radius: 8px; border: 1px solid var(--border);
      background: rgba(18, 29, 49, 0.88); color: var(--text);
      font-size: 11px; font-weight: 700; cursor: pointer;
    }
    button.vbtn:active, button.vbtn.active { background: var(--accent); color: #04101c; border-color: var(--accent); }
    aside {
      background: var(--panel); border-left: 1px solid var(--border);
      display: flex; flex-direction: column; height: 100%; overflow: hidden;
    }
    .tabs {
      display: grid; grid-template-columns: repeat(4, 1fr);
      border-bottom: 1px solid var(--border); background: var(--panel-2);
    }
    .tab-btn {
      padding: 9px 4px; font-size: 11px; font-weight: 700; border: none;
      background: transparent; color: var(--muted); cursor: pointer; border-bottom: 2px solid transparent;
    }
    .tab-btn.active { color: var(--accent); border-bottom-color: var(--accent); background: rgba(56,189,248,0.06); }
    .tab-body { flex: 1; overflow-y: auto; padding: 10px; display: none; flex-direction: column; gap: 10px; }
    .tab-body.active { display: flex; }
    .sec {
      background: var(--panel-2); border: 1px solid var(--border); border-radius: 8px;
      padding: 9px; display: flex; flex-direction: column; gap: 7px;
    }
    .sec-title { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.4px; color: var(--accent); }
    .row { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
    select, input[type="text"], input[type="range"] {
      background: var(--bg); color: var(--text); border: 1px solid var(--border);
      border-radius: 6px; padding: 5px 7px; font-size: 11px;
    }
    select, input[type="text"] { flex: 1; min-width: 90px; }
    button.act {
      padding: 6px 9px; border-radius: 6px; border: 1px solid var(--border);
      background: #1b2c49; color: var(--text); font-size: 11px; font-weight: 600; cursor: pointer;
    }
    button.act.pri { background: var(--accent); color: #05111d; border-color: var(--accent); font-weight: 700; }
    button.act.ok { background: rgba(16,185,129,0.2); color: #6ee7b7; border-color: rgba(16,185,129,0.5); }
    .kv { display: flex; justify-content: space-between; font-size: 11px; color: var(--muted); }
    .kv strong { color: var(--text); }
    .prog-wrap { width: 100%; height: 8px; background: var(--bg); border-radius: 999px; overflow: hidden; border: 1px solid var(--border); }
    .prog-bar { height: 100%; width: 0%; background: linear-gradient(90deg, var(--accent), var(--accent-2)); transition: width 0.2s; }
    .feed {
      max-height: 150px; overflow-y: auto; background: var(--bg);
      border: 1px solid var(--border); border-radius: 6px; padding: 6px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 10px;
      display: flex; flex-direction: column; gap: 4px;
    }
    .feed-item { padding: 3px 5px; border-radius: 4px; background: rgba(255,255,255,0.03); border-left: 2px solid var(--accent); }
    pre.json-box {
      margin: 0; max-height: 140px; overflow: auto; background: var(--bg);
      border: 1px solid var(--border); border-radius: 6px; padding: 6px;
      font-size: 10px; color: #bae6fd;
    }
    #toast {
      position: fixed; bottom: 68px; left: 50%; transform: translateX(-50%);
      background: rgba(15, 23, 42, 0.95); color: var(--text);
      border: 1px solid var(--accent); padding: 7px 14px; border-radius: 999px;
      font-size: 11px; font-weight: 600; z-index: 50; opacity: 0; pointer-events: none;
      transition: opacity 0.2s;
    }
    #toast.show { opacity: 1; }
    @media (max-width: 900px) {
      #app { grid-template-columns: 1fr; grid-template-rows: 46px 54vh 1fr; }
      aside { border-left: none; border-top: 1px solid var(--border); }
    }
  </style>
</head>
<body>
  <video id="tv-video-el" crossorigin="anonymous" loop playsinline muted></video>
  <div id="toast"></div>

  <div id="app">
    <header>
      <div class="brand">
        <span>QUEBEC WORLD V6</span>
        <span class="badge demo">6.0.0-demo1</span>
        <span class="badge" id="hdrMode">WALKING</span>
      </div>
      <div class="hud-strip">
        <span class="chip" id="hdrInput">INPUT: IDLE</span>
        <span class="chip" id="hdrDistrict">JHB-SANDTON-CORE</span>
        <span class="chip" id="hdrSupply">SUPPLY: 0%</span>
        <span class="chip" id="hdrQbc">QBC_DEMO: 25000</span>
      </div>
    </header>

    <div id="stageWrap">
      <canvas id="worldCanvas"></canvas>

      <div class="overlay-top-left">
        <div class="telemetry-card" id="liveTelemetry">
          <div><strong>Player:</strong> <span id="telPos">0.0, 0.0, 12.0</span> | <strong>IK:</strong> <span id="telIk">IDLE (0.00)</span></div>
          <div><strong>Fabric:</strong> <span id="telFabric">TEX-GRID-01</span> | <strong>Stereo:</strong> <span id="telStereo">Apt Speaker (100%)</span></div>
          <div><strong>Ledger Guard:</strong> QBC_INTERNAL_DEMO (settlement_disabled: true) || zar_commercial_separated</div>
        </div>
      </div>

      <div class="touch-controls">
        <div class="pad-grid">
          <div></div>
          <button class="vbtn" data-key="KeyW">W / FWD</button>
          <div></div>
          <button class="vbtn" data-key="KeyA">A / LFT</button>
          <button class="vbtn" data-key="KeyS">S / REV</button>
          <button class="vbtn" data-key="KeyD">D / RGT</button>
        </div>
        <div class="action-cluster">
          <button class="vbtn" id="btnBoard">E · BOARD/EXIT</button>
          <button class="vbtn" data-key="Space">SPACE · UP</button>
          <button class="vbtn" data-key="ShiftLeft">SHIFT · DN</button>
          <button class="vbtn" id="btnMount">M · MOUNT</button>
          <button class="vbtn" id="btnSupply">+1 SUPPLY</button>
        </div>
      </div>
    </div>

    <aside>
      <div class="tabs">
        <button class="tab-btn active" data-tab="world">WORLD</button>
        <button class="tab-btn" data-tab="fabric">FABRIC/AV</button>
        <button class="tab-btn" data-tab="media">TV/AUDIO</button>
        <button class="tab-btn" data-tab="ops">LAN/LEDGER</button>
      </div>

      <!-- TAB 1: WORLD, ISLANDS, BRIDGES, BAYS & NPC SUPPLY -->
      <div class="tab-body active" id="tab-world">
        <div class="sec">
          <div class="sec-title">Transport Mode & Archipelagos</div>
          <div class="row">
            <button class="act pri" data-mode="walking">Walk</button>
            <button class="act" data-mode="car">Car (Strada V10)</button>
            <button class="act" data-mode="boat">Boat (Corsair 38)</button>
            <button class="act" data-mode="plane">Plane (Falcon STOL)</button>
          </div>
          <div class="row">
            <select id="presetSelect">
              <option value="jozi_start">Preset: Jozi CBD / Water Bridge</option>
              <option value="sandton">Preset: Sandton Core & Bays</option>
              <option value="island_alpha">Island: Alpha Terminal Isle</option>
              <option value="island_beta">Island: Beta Mega-Hub Isle</option>
              <option value="island_gamma">Island: Gamma Outpost Isle</option>
              <option value="apartment">Zone: 65" Smart TV Apartment</option>
            </select>
            <button class="act" id="btnGoPreset">Jump</button>
          </div>
        </div>

        <div class="sec">
          <div class="sec-title">4 Manufacturing Bays & 40-NPC Supply Loop</div>
          <div class="kv"><span>Stage Pipeline</span><strong id="supplyStageLabel">01-BAT → 02-TLS → 03-PRT → 04-ASM</strong></div>
          <div class="prog-wrap"><div class="prog-bar" id="supplyBar"></div></div>
          <div class="row">
            <button class="act pri" id="btnStepSupply">Step (+25%)</button>
            <button class="act ok" id="btnCycleSupply">Run 4-Stage Cycle</button>
            <button class="act" id="btnResetSupply">Reset</button>
          </div>
          <div class="kv"><span>NPC Crew Builders</span><strong id="npcSummary">40 Humanoids Active (4 Bays)</strong></div>
          <div class="kv"><span>Latest Receipt</span><strong id="latestReceipt">NONE</strong></div>
        </div>

        <div class="sec">
          <div class="sec-title">Test Bays & Waypoint Route</div>
          <div class="row">
            <select id="baySelect">
              <option value="TST-TWR-01">TST-TWR-01 (Tower Bay)</option>
              <option value="TST-LAB-02">TST-LAB-02 (Fabric/Battery Lab)</option>
              <option value="TST-HNG-03">TST-HNG-03 (STOL Hangar)</option>
              <option value="TST-DOCK-04">TST-DOCK-04 (Marine Dock)</option>
            </select>
            <button class="act" id="btnBayReceipt">Issue Bay Receipt</button>
          </div>
          <div class="kv"><span>Active Route Waypoint</span><strong id="waypointLabel">Click 3D Canvas to Route</strong></div>
        </div>
      </div>

      <!-- TAB 2: SMART FABRIC & WARDROBE TELEMETRY -->
      <div class="tab-body" id="tab-fabric">
        <div class="sec">
          <div class="sec-title">Smart Technology Fabrics (QW-V6-RD11–RD19)</div>
          <select id="fabricSelect">
            <option value="TEX-GRID-01">TEX-GRID-01 · Conductive Busbar Weave (RD11/RD12)</option>
            <option value="TEX-THERM-02">TEX-THERM-02 · Radiative Cooling Skin (RD14)</option>
            <option value="TEX-AERO-03">TEX-AERO-03 · Piezoelectric Lift Weave (RD17)</option>
            <option value="TEX-BIO-04">TEX-BIO-04 · Haptic & Bio-Cargo Weave (RD18/RD19)</option>
          </select>
          <div class="kv"><span>Conductivity / Strain / ΔT</span><strong id="fabricMetrics">0.92 S/m · 0.14 · +1.8°C</strong></div>
          <div class="kv"><span>Iron Tier & Added Mass</span><strong id="ironMetrics">Tier 2 · +140 kg (Wear 8%)</strong></div>
          <button class="act pri" id="btnSyncFabric">Sync Smart Fabric & Iron Rig</button>
        </div>

        <div class="sec">
          <div class="sec-title">Wardrobe & Silhouette Switcher</div>
          <div class="row">
            <select id="bodyTypeSelect">
              <option value="MASCULINE_FRAME">Silhouette: Masculine Frame</option>
              <option value="FEMININE_FRAME">Silhouette: Feminine Frame</option>
              <option value="EXOSKELETON_RIG">Silhouette: Exo-Field Rig</option>
            </select>
            <select id="wardrobeSlotSelect">
              <option value="SLOT_1_SHELL">Slot 1: Outer Shell</option>
              <option value="SLOT_2_LINER">Slot 2: Thermal Liner</option>
              <option value="SLOT_3_HARNESS">Slot 3: Utility Harness</option>
              <option value="SLOT_4_VISOR">Slot 4: Optics / Helm</option>
              <option value="SLOT_5_GAUNTLET">Slot 5: Haptic Gloves</option>
              <option value="SLOT_6_BOOTS">Slot 6: Mag-Grip Boots</option>
            </select>
          </div>
          <div class="row">
            <button class="act" data-tint="#38bdf8">Cyan</button>
            <button class="act" data-tint="#10b981">Emerald</button>
            <button class="act" data-tint="#f59e0b">Amber</button>
            <button class="act" data-tint="#f43f5e">Crimson</button>
            <button class="act" data-tint="#e2e8f0">Titanium</button>
          </div>
        </div>
      </div>

      <!-- TAB 3: 65" SMART TV, STEREO TOWERS & WEB AUDIO -->
      <div class="tab-body" id="tab-media">
        <div class="sec">
          <div class="sec-title">Web Audio Engine & Bass EQ</div>
          <div class="row">
            <button class="act pri" id="btnAudioToggle">Play / Synth Beat</button>
            <button class="act" id="btnNextTrack">Next Track</button>
            <button class="act" id="btnDuckToggle">TV Ducking: ON</button>
          </div>
          <div class="kv"><span>Active Track</span><strong id="trackTitle">01 · Jozi Night Pulse (Synth)</strong></div>
          <label class="kv"><span>Master Gain</span><strong id="masterGainVal">75%</strong></label>
          <input type="range" id="rngMaster" min="0" max="100" value="75" />
          <label class="kv"><span>Bass EQ (Low-Shelf)</span><strong id="bassGainVal">+5 dB</strong></label>
          <input type="range" id="rngBass" min="-12" max="15" value="5" />
        </div>

        <div class="sec">
          <div class="sec-title">65" Smart TV & Stereo Towers</div>
          <div class="row">
            <select id="tvSourceSelect">
              <option value="CANVAS_TELEMETRY">65" Canvas: Live World & EQ</option>
              <option value="SERVICE_SPOTIFY">Service Hub: Spotify</option>
              <option value="SERVICE_YOUTUBE">Service Hub: YouTube</option>
              <option value="SERVICE_APPLE_MUSIC">Service Hub: Apple Music</option>
              <option value="SERVICE_SABC">Service Hub: SABC TV</option>
              <option value="SERVICE_NETFLIX">Service Hub: Netflix</option>
              <option value="SERVICE_DSTV">Service Hub: DStv</option>
              <option value="VIDEO_URL">VideoTexture URL Stream</option>
            </select>
          </div>
          <div class="row">
            <input type="text" id="tvUrlInput" placeholder="Optional MP4/WebM URL for VideoTexture..." />
            <button class="act" id="btnApplyTv">Load TV</button>
          </div>
          <div class="kv"><span>Stereo Routing Zone</span><strong id="stereoZoneLabel">Apt Speaker (100%)</strong></div>
        </div>
      </div>

      <!-- TAB 4: LAN GATEWAY, EVENT FEED & LEDGER -->
      <div class="tab-body" id="tab-ops">
        <div class="sec">
          <div class="sec-title">LAN Gateway (/api/v1/world/*) & Ledger</div>
          <div class="row">
            <input type="text" id="lanUrlInput" value="http://localhost:8787" />
            <button class="act" id="btnPingLan">Sync / Stream</button>
          </div>
          <div class="kv"><span>QBC_INTERNAL_DEMO</span><strong>settlement_disabled: true</strong></div>
          <div class="kv"><span>Commercial Boundary</span><strong>zar_commercial_separated</strong></div>
          <div class="row">
            <button class="act" id="btnExportJson">Export JSON</button>
            <button class="act" id="btnClearFeed">Clear Feed</button>
          </div>
        </div>

        <div class="sec">
          <div class="sec-title">Live Event Feed</div>
          <div class="feed" id="eventFeed"></div>
        </div>

        <div class="sec">
          <div class="sec-title">JSON Inspector</div>
          <pre class="json-box" id="jsonInspector">{}</pre>
        </div>
      </div>
    </aside>
  </div>

  <script type="module">
    import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

    // =========================================================================
    // 1. CORE STATE, INPUT, TOAST & WEB AUDIO GRAPH
    // =========================================================================
    const state = {
      buildId: "6.0.0-demo1",
      gatewayVersion: "QUEBEC SUPERCOMPUTER GATEWAY v034.3",
      transportMode: "walking", // walking | car | boat | plane
      mounted: false,
      district: "JHB-SANDTON-CORE",
      player: { x: 0, y: 1.6, z: 16, yaw: 0, vx: 0, vz: 0 },
      ik: { animState: "IDLE", weight: 0, timer: 0, targetMode: "walking" },
      supplyStage: 0, // 0..4 (0%, 25%, 50%, 75%, 100%)
      latestReceipt: "NONE",
      qbDemoBalance: 25000,
      taxSinkTotal: 0,
      fabricId: "TEX-GRID-01",
      ironTier: 2,
      addedIronMassKg: 140,
      wearAmount: 0.08,
      bodyFrame: "MASCULINE_FRAME",
      wardrobeSlot: "SLOT_1_SHELL",
      wardrobeTint: "#38bdf8",
      tvChannel: "CANVAS_TELEMETRY",
      tvDucking: true,
      trackIndex: 0,
      audioPlaying: false,
      masterGain: 0.75,
      bassGainDb: 5,
      waypoint: null,
      lanUrl: "http://localhost:8787",
      events: []
    };

    const FABRICS = {
      "TEX-GRID-01": { name: "Conductive Busbar Weave", track: "QW-V6-RD11/12", cond: 0.92, strain: 0.14, deltaT: 1.8, color: 0x38bdf8 },
      "TEX-THERM-02": { name: "Radiative Cooling Skin", track: "QW-V6-RD14", cond: 0.45, strain: 0.09, deltaT: -2.4, color: 0x10b981 },
      "TEX-AERO-03": { name: "Piezoelectric Lift Weave", track: "QW-V6-RD17", cond: 0.78, strain: 0.31, deltaT: 1.1, color: 0xf59e0b },
      "TEX-BIO-04": { name: "Haptic & Bio-Cargo Weave", track: "QW-V6-RD18/19", cond: 0.64, strain: 0.19, deltaT: 0.5, color: 0xa855f7 }
    };

    const TRACKS = [
      { title: "01 · Jozi Night Pulse (Synth)", baseFreq: 110, tempoMs: 420 },
      { title: "02 · Sandton Grid Arp (Synth)", baseFreq: 146.83, tempoMs: 340 },
      { title: "03 · Archipelago Drift (Synth)", baseFreq: 98, tempoMs: 520 }
    ];

    const keys = Object.create(null);
    const virtualKeys = Object.create(null);

    function isInputActive(code) {
      return Boolean(keys[code] || virtualKeys[code]);
    }

    function activeInputSource() {
      if (Object.values(virtualKeys).some(Boolean)) return "TOUCH";
      if (Object.values(keys).some(Boolean)) return "KEYBOARD";
      const gps = navigator.getGamepads ? navigator.getGamepads() : [];
      for (const gp of gps) {
        if (gp && gp.connected && (gp.buttons.some(b => b.pressed) || gp.axes.some(a => Math.abs(a) > 0.2))) {
          return "GAMEPAD";
        }
      }
      return "IDLE";
    }

    let toastTimer = null;
    function showToast(msg) {
      const el = document.getElementById("toast");
      el.textContent = msg;
      el.classList.add("show");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
    }

    function logEvent(type, payload = {}) {
      const entry = {
        id: `EVT-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        ts: new Date().toISOString(),
        type,
        build: state.buildId,
        ledger_guard: {
          QBC_INTERNAL_DEMO: { settlement_disabled: true, balance: state.qbDemoBalance },
          zar_commercial_separated: true
        },
        payload
      };
      state.events.unshift(entry);
      if (state.events.length > 80) state.events.pop();
      renderFeedAndInspector(entry);
      return entry;
    }

    // Web Audio API Graph
    const audioEl = new Audio();
    audioEl.crossOrigin = "anonymous";
    audioEl.loop = true;

    let audioCtx = null;
    let masterGainNode = null;
    let bassFilterNode = null;
    let mediaSourceNode = null;
    let synthInterval = null;
    let synthStep = 0;

    function ensureAudioGraph() {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        audioCtx = new Ctx();
        bassFilterNode = audioCtx.createBiquadFilter();
        bassFilterNode.type = "lowshelf";
        bassFilterNode.frequency.value = 160;
        bassFilterNode.gain.value = state.bassGainDb;

        masterGainNode = audioCtx.createGain();
        masterGainNode.gain.value = state.masterGain;

        bassFilterNode.connect(masterGainNode);
        masterGainNode.connect(audioCtx.destination);

        try {
          mediaSourceNode = audioCtx.createMediaElementSource(audioEl);
          mediaSourceNode.connect(bassFilterNode);
        } catch (_) {
          // Audio element without active external stream is optional
        }
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
      }
      updateAudioGains();
    }

    function getStereoRoutingInfo() {
      if (state.district === "APT-LOUNGE") return { zone: "Apt Speaker", factor: 1.0 };
      if (state.transportMode === "car") return { zone: "Car Cabin Stereo", factor: 0.92 };
      if (state.transportMode === "boat") return { zone: "Boat Helm Stereo", factor: 0.88 };
      if (state.transportMode === "plane") return { zone: "Plane Cockpit Stereo", factor: 0.84 };
      return { zone: "Apt Speaker", factor: 1.0 };
    }

    function updateAudioGains() {
      const routing = getStereoRoutingInfo();
      const duckMultiplier = state.tvDucking && state.tvChannel !== "CANVAS_TELEMETRY" ? 0.65 : 1.0;
      const effectiveGain = Math.max(0, Math.min(1.5, state.masterGain * routing.factor * duckMultiplier));
      if (bassFilterNode && audioCtx) {
        bassFilterNode.gain.setTargetAtTime(state.bassGainDb, audioCtx.currentTime, 0.04);
      }
      if (masterGainNode && audioCtx) {
        masterGainNode.gain.setTargetAtTime(effectiveGain, audioCtx.currentTime, 0.04);
      }
      document.getElementById("stereoZoneLabel").textContent = `${routing.zone} (${Math.round(routing.factor * 100)}%)`;
      document.getElementById("telStereo").textContent = `${routing.zone} (${Math.round(effectiveGain * 100)}%)`;
    }

    function playSynthNote(freq, duration = 0.18) {
      if (!audioCtx || audioCtx.state !== "running") return;
      const osc = audioCtx.createOscillator();
      const env = audioCtx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      env.gain.setValueAtTime(0.001, audioCtx.currentTime);
      env.gain.linearRampToValueAtTime(0.14, audioCtx.currentTime + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0008, audioCtx.currentTime + duration);
      osc.connect(env);
      env.connect(bassFilterNode);
      osc.start();
      osc.stop(audioCtx.currentTime + duration + 0.02);
    }

    function startSynthLoop() {
      clearInterval(synthInterval);
      const tr = TRACKS[state.trackIndex] || TRACKS[0];
      const scaleRatios = [1, 1.189, 1.335, 1.498, 1.782, 1.498];
      synthInterval = setInterval(() => {
        if (!state.audioPlaying) return;
        const ratio = scaleRatios[synthStep % scaleRatios.length];
        const octave = synthStep % 8 >= 4 ? 1.5 : 1;
        playSynthNote(tr.baseFreq * ratio * octave, 0.2);
        synthStep++;
      }, tr.tempoMs);
    }

    function setTrackIndex(idx) {
      state.trackIndex = ((idx % TRACKS.length) + TRACKS.length) % TRACKS.length;
      const tr = TRACKS[state.trackIndex];
      document.getElementById("trackTitle").textContent = tr.title;
      if (state.audioPlaying) startSynthLoop();
      logEvent("AUDIO_TRACK_CHANGED", { index: state.trackIndex, title: tr.title });
    }

    // =========================================================================
    // 2. THREE.JS SCENE, ISLANDS, BRIDGES, BAYS, APARTMENT TV & VEHICLES
    // =========================================================================
    const canvas = document.getElementById("worldCanvas");
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x071120);
    scene.fog = new THREE.FogExp2(0x071120, 0.0045);

    const camera = new THREE.PerspectiveCamera(60, 16 / 9, 0.2, 800);
    camera.position.set(0, 14, 34);

    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x1e293b, 1.0);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.35);
    dirLight.position.set(35, 55, 25);
    dirLight.castShadow = true;
    scene.add(dirLight);

    // Water channel & shoreline
    const waterMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(600, 600),
      new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.25, metalness: 0.6, transparent: true, opacity: 0.86 })
    );
    waterMesh.rotation.x = -Math.PI / 2;
    waterMesh.position.y = 0;
    scene.add(waterMesh);

    const gridHelper = new THREE.GridHelper(240, 48, 0x1e3a5f, 0x0f1f38);
    gridHelper.position.y = 0.02;
    scene.add(gridHelper);

    // Island Builder with Terrain Height Sampler
    function createIsland({ id, x, z, rx, rz, height, color }) {
      const group = new THREE.Group();
      group.name = id;
      group.position.set(x, 0, z);
      const geo = new THREE.CylinderGeometry(rx * 0.72, rx, height, 28, 1, false);
      const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0.08 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.y = height * 0.5 - 1.2;
      mesh.receiveShadow = true;
      mesh.castShadow = true;
      group.add(mesh);

      const padRing = new THREE.Mesh(
        new THREE.RingGeometry(rx * 0.35, rx * 0.42, 32),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide })
      );
      padRing.rotation.x = -Math.PI / 2;
      padRing.position.y = Math.max(0.2, height - 1.15);
      group.add(padRing);

      scene.add(group);
      return {
        id, x, z, rx, rz, height, group,
        getHeightAt(wx, wz) {
          const d = Math.hypot((wx - x) / rx, (wz - z) / rz);
          return d <= 1.0 ? Math.max(0.2, height - 1.2) : 0;
        }
      };
    }

    const islands = [
      createIsland({ id: "island_alpha", x: -46, z: -18, rx: 18, rz: 18, height: 4.2, color: 0x15803d }),
      createIsland({ id: "island_beta", x: 46, z: -18, rx: 20, rz: 20, height: 4.8, color: 0x0f766e }),
      createIsland({ id: "island_gamma", x: 0, z: -56, rx: 16, rz: 16, height: 3.8, color: 0x1d4ed8 })
    ];

    // Bridges connecting mainland & islands
    function createBridge(x1, z1, x2, z2, y = 2.8) {
      const p1 = new THREE.Vector3(x1, y, z1);
      const p2 = new THREE.Vector3(x2, y, z2);
      const len = p1.distanceTo(p2);
      const deck = new THREE.Mesh(
        new THREE.BoxGeometry(5.2, 0.5, len),
        new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.5, metalness: 0.4 })
      );
      deck.position.copy(p1).lerp(p2, 0.5);
      deck.lookAt(p2);
      deck.castShadow = true;
      deck.receiveShadow = true;
      scene.add(deck);
    }
    createBridge(0, 2.5, -34, -18, 2.8);
    createBridge(0, 2.5, 34, -18, 2.8);
    createBridge(-34, -18, -10, -48, 2.8);
    createBridge(34, -18, 10, -48, 2.8);

    // 4 Walk-Through Manufacturing Bays with Doorway Colliders & Cutaway Roofs
    const solidColliders = [];
    const bays = [];

    function createBay(code, x, z, color) {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      const w = 14, d = 12, h = 6.5, doorW = 4.2, t = 0.6;
      const wallMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6, metalness: 0.35 });

      const back = new THREE.Mesh(new THREE.BoxGeometry(w, h, t), wallMat);
      back.position.set(0, h / 2, -d / 2 + t / 2);
      const left = new THREE.Mesh(new THREE.BoxGeometry(t, h, d), wallMat);
      left.position.set(-w / 2 + t / 2, h / 2, 0);
      const right = new THREE.Mesh(new THREE.BoxGeometry(t, h, d), wallMat);
      right.position.set(w / 2 - t / 2, h / 2, 0);

      const frontSideW = (w - doorW) / 2;
      const fLeft = new THREE.Mesh(new THREE.BoxGeometry(frontSideW, h, t), wallMat);
      fLeft.position.set(-(doorW / 2 + frontSideW / 2), h / 2, d / 2 - t / 2);
      const fRight = new THREE.Mesh(new THREE.BoxGeometry(frontSideW, h, t), wallMat);
      fRight.position.set(doorW / 2 + frontSideW / 2, h / 2, d / 2 - t / 2);

      const roofMesh = new THREE.Mesh(
        new THREE.BoxGeometry(w, 0.4, d),
        new THREE.MeshStandardMaterial({ color, transparent: true, opacity: 0.55, roughness: 0.3 })
      );
      roofMesh.position.set(0, h + 0.2, 0);

      g.add(back, left, right, fLeft, fRight, roofMesh);
      scene.add(g);

      solidColliders.push(
        { minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2 - t, maxZ: z - d / 2 + t },
        { minX: x - w / 2 - t, maxX: x - w / 2 + t, minZ: z - d / 2, maxZ: z + d / 2 },
        { minX: x + w / 2 - t, maxX: x + w / 2 + t, minZ: z - d / 2, maxZ: z + d / 2 },
        { minX: x - w / 2, maxX: x - doorW / 2, minZ: z + d / 2 - t, maxZ: z + d / 2 + t },
        { minX: x + doorW / 2, maxX: x + w / 2, minZ: z + d / 2 - t, maxZ: z + d / 2 + t }
      );
      bays.push({ code, x, z, roofMesh });
    }

    createBay("TST-TWR-01", -18, 12, 0x38bdf8);
    createBay("TST-LAB-02", 18, 12, 0x10b981);
    createBay("TST-HNG-03", -18, 28, 0xf59e0b);
    createBay("TST-DOCK-04", 18, 28, 0x6366f1);

    // 40 Humanoid NPCs across the 4 Bays
    const npcMeshes = [];
    const npcGeo = new THREE.CapsuleGeometry(0.28, 0.85, 4, 8);
    const npcMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.5 });
    for (let b = 0; b < 4; b++) {
      const bay = bays[b];
      for (let n = 0; n < 10; n++) {
        const npc = new THREE.Mesh(npcGeo, npcMat);
        const angle = (n / 10) * Math.PI * 2;
        npc.position.set(bay.x + Math.cos(angle) * 3.5, 0.7, bay.z + Math.sin(angle) * 3.5);
        npc.userData = { bayX: bay.x, bayZ: bay.z, angle, radius: 3.5, speed: 0.7 + (n % 3) * 0.25 };
        scene.add(npc);
        npcMeshes.push(npc);
      }
    }

    // Apartment Lounge, 65" Smart TV & Stereo Towers with Equalizer Bars
    const aptGroup = new THREE.Group();
    aptGroup.position.set(0, 0, 46);
    const tvCanvas = document.createElement("canvas");
    tvCanvas.width = 640;
    tvCanvas.height = 360;
    const tvCtx = tvCanvas.getContext("2d");
    const tvCanvasTex = new THREE.CanvasTexture(tvCanvas);
    const tvVideoEl = document.getElementById("tv-video-el");
    const tvVideoTex = new THREE.VideoTexture(tvVideoEl);

    const tvScreenMat = new THREE.MeshBasicMaterial({ map: tvCanvasTex });
    const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 4.05), tvScreenMat);
    tvScreen.position.set(0, 3.2, -3.5);
    aptGroup.add(tvScreen);

    const eqBars = [];
    for (const side of [-1, 1]) {
      const tower = new THREE.Mesh(
        new THREE.BoxGeometry(0.9, 3.4, 0.9),
        new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.6, roughness: 0.3 })
      );
      tower.position.set(side * 4.6, 1.7, -3.3);
      aptGroup.add(tower);

      for (let barIdx = 0; barIdx < 4; barIdx++) {
        const bar = new THREE.Mesh(
          new THREE.BoxGeometry(0.14, 0.6, 0.12),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
        );
        bar.position.set(side * 4.6 - 0.3 + barIdx * 0.2, 2.2, -2.82);
        aptGroup.add(bar);
        eqBars.push(bar);
      }
    }
    scene.add(aptGroup);

    // Player & Multi-Transport Rig
    const playerRig = new THREE.Group();
    const playerBodyMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.4, metalness: 0.3 });
    const playerBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 1.0, 6, 12), playerBodyMat);
    playerBody.position.y = 0.95;
    playerBody.castShadow = true;
    playerRig.add(playerBody);

    const vehicleHull = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 1.1, 4.2),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35, metalness: 0.5 })
    );
    vehicleHull.position.y = 0.65;
    vehicleHull.visible = false;
    playerRig.add(vehicleHull);
    scene.add(playerRig);

    // Waypoint Marker & Route Line
    const waypointMarker = new THREE.Mesh(
      new THREE.CylinderGeometry(0.3, 0.3, 4, 12),
      new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.75 })
    );
    waypointMarker.visible = false;
    scene.add(waypointMarker);

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

    canvas.addEventListener("pointerdown", (e) => {
      const rect = canvas.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hitPoint = new THREE.Vector3();
      if (raycaster.ray.intersectPlane(groundPlane, hitPoint)) {
        state.waypoint = { x: Number(hitPoint.x.toFixed(1)), z: Number(hitPoint.z.toFixed(1)) };
        waypointMarker.position.set(hitPoint.x, 2, hitPoint.z);
        waypointMarker.visible = true;
        document.getElementById("waypointLabel").textContent = `${state.waypoint.x}, ${state.waypoint.z}`;
        logEvent("WAYPOINT_SET", state.waypoint);
      }
    });

    function switchToMode(mode) {
      const allowed = ["walking", "car", "boat", "plane"];
      if (!allowed.includes(mode)) return;
      state.ik.animState = state.transportMode === mode ? "EXITING" : "ENTERING";
      state.ik.timer = 0.25;
      state.ik.weight = 0.35;
      state.transportMode = mode;
      state.mounted = mode !== "walking";
      if (mode === "boat" && state.player.z > 2.5) state.player.z = -5;
      if (mode === "plane" && state.player.y < 6) state.player.y = 8;
      if (mode === "walking" && state.player.y > 2) state.player.y = 0;

      vehicleHull.visible = state.mounted;
      if (mode === "car") vehicleHull.scale.set(1, 0.9, 1);
      if (mode === "boat") vehicleHull.scale.set(1.25, 1.1, 1.45);
      if (mode === "plane") vehicleHull.scale.set(2.8, 0.65, 1.35);

      document.getElementById("hdrMode").textContent = mode.toUpperCase();
      document.querySelectorAll("[data-mode]").forEach(b => b.classList.toggle("pri", b.dataset.mode === mode));
      updateAudioGains();
      logEvent("TRANSPORT_MODE_SWITCH", { mode, mounted: state.mounted, ik: state.ik.animState });
    }

    function resolveWallCollision(x, z, radius = 0.65) {
      let nx = x, nz = z;
      for (const box of solidColliders) {
        const cx = Math.max(box.minX, Math.min(nx, box.maxX));
        const cz = Math.max(box.minZ, Math.min(nz, box.maxZ));
        const dx = nx - cx;
        const dz = nz - cz;
        const distSq = dx * dx + dz * dz;
        if (distSq < radius * radius) {
          const dist = Math.sqrt(distSq) || 0.001;
          const push = radius - dist;
          nx += (dx / dist) * push;
          nz += (dz / dist) * push;
        }
      }
      return { x: nx, z: nz };
    }

    function updateWalking(dt, forward, turn) {
      state.player.yaw -= turn * 2.2 * dt;
      const speed = isInputActive("ShiftLeft") ? 14 : 7.5;
      state.player.x += Math.sin(state.player.yaw) * forward * speed * dt;
      state.player.z += Math.cos(state.player.yaw) * forward * speed * dt;
      if (isInputActive("Space")) state.player.y = Math.min(12, state.player.y + 6 * dt);
      else state.player.y = Math.max(0, state.player.y - 8 * dt);
      const col = resolveWallCollision(state.player.x, state.player.z, 0.65);
      state.player.x = col.x;
      state.player.z = col.z;
    }

    function updateCar(dt, forward, turn) {
      state.player.yaw -= turn * 2.4 * dt;
      const speed = forward * (isInputActive("ShiftLeft") ? 28 : 18);
      state.player.x += Math.sin(state.player.yaw) * speed * dt;
      state.player.z += Math.cos(state.player.yaw) * speed * dt;
      state.player.y = 0;
      const col = resolveWallCollision(state.player.x, state.player.z, 1.1);
      state.player.x = col.x;
      state.player.z = col.z;
    }

    function updateBoat(dt, forward, turn) {
      state.player.yaw -= turn * 1.8 * dt;
      const speed = forward * 15;
      const nextX = state.player.x + Math.sin(state.player.yaw) * speed * dt;
      const nextZ = Math.min(2.2, state.player.z + Math.cos(state.player.yaw) * speed * dt);
      state.player.x = nextX;
      state.player.z = nextZ;
      state.player.y = 0.15;
    }

    function updatePlane(dt, forward, turn) {
      state.player.yaw -= turn * 1.9 * dt;
      const speed = 24 + forward * 14;
      state.player.x += Math.sin(state.player.yaw) * speed * dt;
      state.player.z += Math.cos(state.player.yaw) * speed * dt;
      if (isInputActive("Space")) state.player.y = Math.min(45, state.player.y + 12 * dt);
      if (isInputActive("ShiftLeft")) state.player.y = Math.max(3, state.player.y - 12 * dt);
    }

    function renderSmartTVScreen(timeSec) {
      const w = tvCanvas.width, h = tvCanvas.height;
      if (state.tvChannel === "VIDEO_URL" && tvVideoEl.readyState >= 2) {
        tvScreenMat.map = tvVideoTex;
        tvScreenMat.needsUpdate = true;
        return;
      }
      tvScreenMat.map = tvCanvasTex;
      tvCtx.fillStyle = "#060d1b";
      tvCtx.fillRect(0, 0, w, h);

      tvCtx.strokeStyle = "#38bdf8";
      tvCtx.lineWidth = 3;
      tvCtx.strokeRect(12, 12, w - 24, h - 24);

      tvCtx.fillStyle = "#e6eefc";
      tvCtx.font = "bold 24px sans-serif";
      tvCtx.fillText(`QUEBEC WORLD V6 · ${state.tvChannel}`, 32, 54);

      tvCtx.fillStyle = "#10b981";
      tvCtx.font = "16px monospace";
      tvCtx.fillText(`SUPPLY: ${state.supplyStage * 25}% | FABRIC: ${state.fabricId} | AUDIO: ${state.audioPlaying ? "LIVE" : "STANDBY"}`, 32, 86);

      for (let i = 0; i < 24; i++) {
        const barH = 25 + Math.abs(Math.sin(timeSec * 3.2 + i * 0.45)) * 120 * (state.audioPlaying ? 1 : 0.25);
        tvCtx.fillStyle = i % 2 === 0 ? "#38bdf8" : "#10b981";
        tvCtx.fillRect(34 + i * 23, h - 42 - barH, 15, barH);
      }
      tvCanvasTex.needsUpdate = true;
    }

    // =========================================================================
    // 3. UI BINDINGS, SUPPLY LOOP, SMART FABRIC & LAN GATEWAY
    // =========================================================================
    function renderFeedAndInspector(latest) {
      const feed = document.getElementById("eventFeed");
      feed.innerHTML = state.events.slice(0, 20).map(ev =>
        `<div class="feed-item"><strong>${ev.type}</strong> · ${ev.ts.slice(11, 19)}</div>`
      ).join("");
      document.getElementById("jsonInspector").textContent = JSON.stringify(latest || state, null, 2);
    }

    function updateSupplyUI() {
      const pct = state.supplyStage * 25;
      document.getElementById("supplyBar").style.width = `${pct}%`;
      document.getElementById("hdrSupply").textContent = `SUPPLY: ${pct}%`;
      document.getElementById("latestReceipt").textContent = state.latestReceipt;
    }

    function stepSupplyOnce() {
      const stages = ["01-BAT → 02-TLS", "02-TLS → 03-PRT", "03-PRT → 04-ASM", "04-ASM MINT"];
      state.supplyStage = (state.supplyStage + 1) % 5;
      const taxSink = 12.5;
      state.taxSinkTotal = Number((state.taxSinkTotal + taxSink).toFixed(2));
      if (state.supplyStage === 4) {
        state.latestReceipt = `QW-V6-MFGR-${Date.now().toString().slice(-6)}`;
      }
      document.getElementById("supplyStageLabel").textContent = stages[Math.max(0, state.supplyStage - 1)] || "READY (01-BAT)";
      updateSupplyUI();
      logEvent("NPC_SUPPLY_STEP", {
        stage: state.supplyStage,
        progressPct: state.supplyStage * 25,
        taxSink5Pct: taxSink,
        receipt: state.latestReceipt
      });
    }

    function syncFabricAndWardrobe() {
      const f = FABRICS[state.fabricId] || FABRICS["TEX-GRID-01"];
      playerBodyMat.color.setHex(f.color);
      document.getElementById("fabricMetrics").textContent = `${f.cond} S/m · ${f.strain} · ${f.deltaT > 0 ? "+" : ""}${f.deltaT}°C`;
      document.getElementById("ironMetrics").textContent = `Tier ${state.ironTier} · +${state.addedIronMassKg} kg (Wear ${Math.round(state.wearAmount * 100)}%)`;
      document.getElementById("telFabric").textContent = `${state.fabricId} (${state.bodyFrame.split("_")[0]})`;
      logEvent("SMART_FABRIC_SYNCED", {
        fabricId: state.fabricId,
        track: f.track,
        bodyFrame: state.bodyFrame,
        wardrobeSlot: state.wardrobeSlot,
        wardrobeTint: state.wardrobeTint,
        ironUpgradeTier: state.ironTier,
        addedIronMassKg: state.addedIronMassKg,
        wearAmount: state.wearAmount
      });
    }

    // Tabs
    document.querySelectorAll(".tab-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".tab-btn").forEach(b => b.classList.toggle("active", b === btn));
        document.querySelectorAll(".tab-body").forEach(p => p.classList.toggle("active", p.id === `tab-${btn.dataset.tab}`));
      });
    });

    // Keyboard & Touch Controls
    window.addEventListener("keydown", (e) => {
      keys[e.code] = true;
      if (e.code === "KeyE") switchToMode(state.mounted ? "walking" : "car");
      if (e.code === "KeyM") {
        state.mounted = !state.mounted;
        vehicleHull.visible = state.mounted;
        showToast(state.mounted ? "Mount / Rig Active" : "Dismounted");
      }
    });
    window.addEventListener("keyup", (e) => { keys[e.code] = false; });

    document.querySelectorAll("[data-key]").forEach(btn => {
      const code = btn.dataset.key;
      const on = (e) => { e.preventDefault(); virtualKeys[code] = true; btn.classList.add("active"); };
      const off = (e) => { e.preventDefault(); virtualKeys[code] = false; btn.classList.remove("active"); };
      btn.addEventListener("pointerdown", on);
      btn.addEventListener("pointerup", off);
      btn.addEventListener("pointerleave", off);
      btn.addEventListener("pointercancel", off);
    });

    document.getElementById("btnBoard").addEventListener("click", () => switchToMode(state.mounted ? "walking" : "car"));
    document.getElementById("btnMount").addEventListener("click", () => {
      state.mounted = !state.mounted;
      vehicleHull.visible = state.mounted;
      showToast(state.mounted ? "Mount Boost Enabled" : "Mount Stowed");
    });
    document.getElementById("btnSupply").addEventListener("click", stepSupplyOnce);
    document.getElementById("btnStepSupply").addEventListener("click", stepSupplyOnce);
    document.getElementById("btnCycleSupply").addEventListener("click", () => {
      for (let i = 0; i < 4; i++) stepSupplyOnce();
    });
    document.getElementById("btnResetSupply").addEventListener("click", () => {
      state.supplyStage = 0;
      updateSupplyUI();
      logEvent("NPC_SUPPLY_RESET", {});
    });

    document.querySelectorAll("[data-mode]").forEach(b => b.addEventListener("click", () => switchToMode(b.dataset.mode)));

    document.getElementById("btnGoPreset").addEventListener("click", () => {
      const v = document.getElementById("presetSelect").value;
      if (v === "jozi_start") { state.player.x = 0; state.player.z = 16; state.district = "JHB-CBD-WATER"; }
      if (v === "sandton") { state.player.x = 18; state.player.z = 12; state.district = "JHB-SANDTON-CORE"; }
      if (v === "island_alpha") { state.player.x = -46; state.player.z = -18; state.district = "ISLAND-ALPHA"; }
      if (v === "island_beta") { state.player.x = 46; state.player.z = -18; state.district = "ISLAND-BETA"; }
      if (v === "island_gamma") { state.player.x = 0; state.player.z = -56; state.district = "ISLAND-GAMMA"; }
      if (v === "apartment") { state.player.x = 0; state.player.z = 44; state.district = "APT-LOUNGE"; }
      document.getElementById("hdrDistrict").textContent = state.district;
      updateAudioGains();
      logEvent("PRESET_WARP", { preset: v, district: state.district });
    });

    document.getElementById("btnBayReceipt").addEventListener("click", () => {
      const bayCode = document.getElementById("baySelect").value;
      state.latestReceipt = `QW-V6-MFGR-${bayCode}-${Math.floor(1000 + Math.random() * 9000)}`;
      updateSupplyUI();
      logEvent("MFGR_TEST_RECEIPT", { bay: bayCode, receipt: state.latestReceipt, fabric: state.fabricId });
    });

    document.getElementById("fabricSelect").addEventListener("change", (e) => { state.fabricId = e.target.value; syncFabricAndWardrobe(); });
    document.getElementById("bodyTypeSelect").addEventListener("change", (e) => { state.bodyFrame = e.target.value; syncFabricAndWardrobe(); });
    document.getElementById("wardrobeSlotSelect").addEventListener("change", (e) => { state.wardrobeSlot = e.target.value; syncFabricAndWardrobe(); });
    document.querySelectorAll("[data-tint]").forEach(b => {
      b.addEventListener("click", () => {
        state.wardrobeTint = b.dataset.tint;
        playerBodyMat.color.set(state.wardrobeTint);
        syncFabricAndWardrobe();
      });
    });
    document.getElementById("btnSyncFabric").addEventListener("click", syncFabricAndWardrobe);

    // Audio & Smart TV Controls
    document.getElementById("btnAudioToggle").addEventListener("click", () => {
      ensureAudioGraph();
      state.audioPlaying = !state.audioPlaying;
      if (state.audioPlaying) startSynthLoop();
      else clearInterval(synthInterval);
      showToast(state.audioPlaying ? "Synth Audio Playing" : "Audio Paused");
      logEvent("AUDIO_TOGGLE", { playing: state.audioPlaying });
    });
    document.getElementById("btnNextTrack").addEventListener("click", () => { ensureAudioGraph(); setTrackIndex(state.trackIndex + 1); });
    document.getElementById("btnDuckToggle").addEventListener("click", (e) => {
      state.tvDucking = !state.tvDucking;
      e.target.textContent = `TV Ducking: ${state.tvDucking ? "ON" : "OFF"}`;
      updateAudioGains();
    });
    document.getElementById("rngMaster").addEventListener("input", (e) => {
      state.masterGain = Number(e.target.value) / 100;
      document.getElementById("masterGainVal").textContent = `${e.target.value}%`;
      updateAudioGains();
    });
    document.getElementById("rngBass").addEventListener("input", (e) => {
      state.bassGainDb = Number(e.target.value);
      document.getElementById("bassGainVal").textContent = `${state.bassGainDb >= 0 ? "+" : ""}${state.bassGainDb} dB`;
      updateAudioGains();
    });
    document.getElementById("btnApplyTv").addEventListener("click", () => {
      state.tvChannel = document.getElementById("tvSourceSelect").value;
      const url = document.getElementById("tvUrlInput").value.trim();
      if (state.tvChannel === "VIDEO_URL" && url) {
        tvVideoEl.src = url;
        tvVideoEl.play().catch(() => {});
      }
      updateAudioGains();
      logEvent("SMART_TV_SOURCE_SET", { channel: state.tvChannel, hasUrl: Boolean(url) });
    });

    // LAN Gateway & Export
    document.getElementById("btnPingLan").addEventListener("click", async () => {
      state.lanUrl = document.getElementById("lanUrlInput").value.trim() || "http://localhost:8787";
      try {
        const res = await fetch(`${state.lanUrl}/api/v1/world/events`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Idempotency-Key": `qw6-${Date.now()}` },
          body: JSON.stringify(state.events[0] || { type: "PING", build: state.buildId })
        });
        showToast(res.ok ? "Synced to LAN Gateway" : `LAN Status ${res.status}`);
        logEvent("LAN_SYNC_ATTEMPT", { url: state.lanUrl, ok: res.ok, status: res.status });
      } catch (_) {
        showToast("Offline-First Mode Active (LAN unreachable)");
        logEvent("LAN_OFFLINE_FALLBACK", { url: state.lanUrl });
      }
    });

    document.getElementById("btnExportJson").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "quebec-world-v6-state.json";
      a.click();
      logEvent("STATE_EXPORTED", { count: state.events.length });
    });

    document.getElementById("btnClearFeed").addEventListener("click", () => {
      state.events = [];
      renderFeedAndInspector(null);
    });

    // =========================================================================
    // 4. RESIZE & MAIN ANIMATION LOOP
    // =========================================================================
    function handleResize() {
      const wrap = document.getElementById("stageWrap");
      const w = Math.max(1, wrap.clientWidth);
      const h = Math.max(1, wrap.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    }
    window.addEventListener("resize", handleResize);
    handleResize();

    syncFabricAndWardrobe();
    logEvent("SYSTEM_BOOT", { build: state.buildId, gateway: state.gatewayVersion });

    let lastTime = performance.now();
    function animate(now) {
      requestAnimationFrame(animate);
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;
      const tSec = now / 1000;

      const forward = (isInputActive("KeyW") || isInputActive("ArrowUp") ? 1 : 0) - (isInputActive("KeyS") || isInputActive("ArrowDown") ? 1 : 0);
      const turn = (isInputActive("KeyD") || isInputActive("ArrowRight") ? 1 : 0) - (isInputActive("KeyA") || isInputActive("ArrowLeft") ? 1 : 0);

      if (state.transportMode === "car") updateCar(dt, forward, turn);
      else if (state.transportMode === "boat") updateBoat(dt, forward, turn);
      else if (state.transportMode === "plane") updatePlane(dt, forward, turn);
      else updateWalking(dt, forward, turn);

      if (state.ik.timer > 0) {
        state.ik.timer = Math.max(0, state.ik.timer - dt);
        state.ik.weight = Number((1 - state.ik.timer / 0.25).toFixed(2));
        if (state.ik.timer === 0) {
          state.ik.animState = state.mounted ? "SEATED" : "IDLE";
          state.ik.weight = state.mounted ? 1 : 0;
        }
      }

      playerRig.position.set(state.player.x, state.player.y, state.player.z);
      playerRig.rotation.y = state.player.yaw;

      // Bay roof cutaways & 40 NPC builders
      for (const bay of bays) {
        const dist = Math.hypot(state.player.x - bay.x, state.player.z - bay.z);
        bay.roofMesh.visible = dist > 8.5;
      }
      for (const npc of npcMeshes) {
        npc.userData.angle += npc.userData.speed * dt;
        npc.position.x = npc.userData.bayX + Math.cos(npc.userData.angle) * npc.userData.radius;
        npc.position.z = npc.userData.bayZ + Math.sin(npc.userData.angle) * npc.userData.radius;
      }

      // Equalizer bars & Smart TV Canvas
      eqBars.forEach((bar, idx) => {
        const scaleY = 0.4 + Math.abs(Math.sin(tSec * 6 + idx * 0.8)) * (state.audioPlaying ? 2.1 : 0.35);
        bar.scale.y = scaleY;
      });
      renderSmartTVScreen(tSec);

      // Chase Camera
      const camDist = state.transportMode === "plane" ? 18 : state.transportMode === "car" ? 12 : 9.5;
      const camH = state.transportMode === "plane" ? 7.5 : 5.2;
      const desiredCamX = state.player.x - Math.sin(state.player.yaw) * camDist;
      const desiredCamZ = state.player.z - Math.cos(state.player.yaw) * camDist;
      camera.position.lerp(new THREE.Vector3(desiredCamX, state.player.y + camH, desiredCamZ), 0.12);
      camera.lookAt(state.player.x, state.player.y + 1.5, state.player.z);

      // Telemetry HUD
      document.getElementById("hdrInput").textContent = `INPUT: ${activeInputSource()}`;
      document.getElementById("telPos").textContent = `${state.player.x.toFixed(1)}, ${state.player.y.toFixed(1)}, ${state.player.z.toFixed(1)}`;
      document.getElementById("telIk").textContent = `${state.ik.animState} (${state.ik.weight.toFixed(2)})`;

      renderer.render(scene, camera);
    }
    requestAnimationFrame(animate);
  </script>
</body>
</html>