/**
 * Quebec World V6 — 54-Islands Archipelago Topology & 3D Scene Pin Sync
 * Restores the 54-island map (ISL-01 .. ISL-54) across the 64x40 (2,560-sector) world grid.
 * Preserves demo guardrails (operating_demo: true, live_release: false, manual_review_required: true).
 */
(() => {
  if (window.__QW_54_ISLANDS_ACTIVE__) return;
  window.__QW_54_ISLANDS_ACTIVE__ = true;

  const CONFIG = {
    totalIslands: 54,
    gridCols: 64,
    gridRows: 40,
    cellSizeMeters: 4.0,
    guardrails: {
      operatingDemo: true,
      liveRelease: false,
      manualReviewRequired: true,
      disabledNonSettlement: true,
    },
  };

  const REGIONS = [
    { key: "sandton",  name: "Sandton Archipelago",   cx: -14, cz: -8,  color: 0x38bdf8 },
    { key: "cbd",      name: "Jozi / CBD Archipelago", cx: -22, cz: 10,  color: 0x34d399 },
    { key: "glendale", name: "Glendale R&D Islands",   cx: 16,  cz: -12, color: 0xf59e0b },
    { key: "jozi",     name: "Jozi South Forge Isles", cx: -6,  cz: 16,  color: 0xa78bfa },
    { key: "durban",   name: "Durban Port Islands",    cx: 22,  cz: 14,  color: 0x2dd4bf },
    { key: "pretoria", name: "Pretoria Radar Islands", cx: 2,   cz: -20, color: 0xfb7185 },
  ];

  const BIOMES = [
    "Sandy Shoreline & Harbor",
    "Ridge & Communications Beacon",
    "Woodland & Reserve Buffer",
    "Testbed & Dockyard",
    "Civic & Residential Atoll",
    "Radar & Telemetry Outpost",
  ];

  const state = {
    islands: new Map(), // "ISL-01" .. "ISL-54" -> islandRecord
    meshes: new Map(),  // "ISL-01" .. "ISL-54" -> THREE.Mesh
    activeIslandId: "ISL-01",
  };

  window.QW_54_ISLANDS_STATE = state;

  function build54Islands() {
    state.islands.clear();
    const perRegion = CONFIG.totalIslands / REGIONS.length; // 9 islands per region

    for (let idx = 1; idx <= CONFIG.totalIslands; idx++) {
      const id = `ISL-${String(idx).padStart(2, "0")}`;
      const regionIndex = Math.floor((idx - 1) / perRegion);
      const localIndex = (idx - 1) % perRegion; // 0..8 (3x3 cluster per region)
      const region = REGIONS[regionIndex] || REGIONS[0];

      const row = Math.floor(localIndex / 3) - 1; // -1, 0, 1
      const col = (localIndex % 3) - 1;             // -1, 0, 1

      // Deterministic organic offset within the 64x40 grid
      const jitterX = (((idx * 7) % 5) - 2) * 0.65;
      const jitterZ = (((idx * 13) % 5) - 2) * 0.65;

      const worldX = Number((region.cx + col * 5.2 + jitterX).toFixed(2));
      const worldZ = Number((region.cz + row * 4.8 + jitterZ).toFixed(2));

      const gridX = Math.max(0, Math.min(CONFIG.gridCols - 1, Math.round(worldX + CONFIG.gridCols / 2)));
      const gridY = Math.max(0, Math.min(CONFIG.gridRows - 1, Math.round(worldZ + CONFIG.gridRows / 2)));

      const radius = Number((1.4 + ((idx * 3) % 4) * 0.35).toFixed(2));
      const elevation = Number((1.2 + ((idx * 5) % 4) * 0.6).toFixed(2));

      state.islands.set(id, {
        id,
        index: idx,
        name: `${region.name.split(" ")[0]} Isle ${String(idx).padStart(2, "0")}`,
        regionKey: region.key,
        regionName: region.name,
        biome: BIOMES[(idx - 1) % BIOMES.length],
        grid: { x: gridX, y: gridY, sector: gridY * CONFIG.gridCols + gridX },
        position: { x: worldX, y: elevation, z: worldZ },
        dimensions: { radius, elevation },
        color: region.color,
        status: "ACTIVE_DEMO",
        linkedTrackId: null,
        linkedDriveFile: null,
        updatedAt: new Date().toISOString(),
      });
    }
  }

  /**
   * Render or refresh all 54 islands inside the active Three.js scene (if available).
   */
  function sync54IslandsToScene() {
    const THREE = window.THREE;
    const scene = window.scene || window.QW_ENGINE?.scene;
    if (!THREE || !scene) return { rendered: 0, reason: "THREE_SCENE_NOT_READY" };

    let group = scene.getObjectByName("qw-54-islands-group");
    if (!group) {
      group = new THREE.Group();
      group.name = "qw-54-islands-group";
      scene.add(group);
    }

    for (const isl of state.islands.values()) {
      let mesh = state.meshes.get(isl.id);
      if (!mesh) {
        const geom = new THREE.CylinderGeometry(
          isl.dimensions.radius * 0.78,
          isl.dimensions.radius,
          isl.dimensions.elevation,
          7
        );
        const mat = new THREE.MeshStandardMaterial({
          color: isl.color,
          roughness: 0.72,
          metalness: 0.15,
        });
        mesh = new THREE.Mesh(geom, mat);
        mesh.name = `island-${isl.id}`;
        mesh.userData = { islandId: isl.id, regionKey: isl.regionKey };
        group.add(mesh);
        state.meshes.set(isl.id, mesh);
      }
      mesh.position.set(isl.position.x, isl.dimensions.elevation * 0.5, isl.position.z);
    }

    return { rendered: state.meshes.size };
  }

  /**
   * Focus/update a specific island (ISL-01..ISL-54) and drop/move its 3D pin.
   */
  function focusIsland(islandId, patch = {}) {
    const normalized = String(islandId || "ISL-01").toUpperCase();
    const isl = state.islands.get(normalized);
    if (!isl) return { ok: false, reason: "ISLAND_NOT_FOUND", islandId: normalized };

    Object.assign(isl, patch, { updatedAt: new Date().toISOString() });
    state.activeIslandId = isl.id;

    // Update header zone badge if present
    const zoneBadge = document.getElementById("hdr-zone-badge");
    if (zoneBadge) zoneBadge.textContent = `${isl.id} · ${isl.name.toUpperCase()}`;

    // Update 3D pin via QW_SYNC if loaded
    if (window.QW_SYNC && typeof window.QW_SYNC.emit === "function") {
      window.QW_SYNC.emit(
        {
          kind: "island_sync",
          pinId: isl.id,
          label: `${isl.id}: ${isl.name}`,
          district: isl.regionKey,
          status: isl.status,
          position: { x: isl.position.x, y: isl.position.y + 1.8, z: isl.position.z },
        },
        "54_ISLANDS"
      );
    }

    window.dispatchEvent(new CustomEvent("qw:island-focused", { detail: isl }));
    return { ok: true, island: isl };
  }

  // Listen for sync events that specify an islandId (e.g., islandId: "ISL-22")
  window.addEventListener("qw:sync-event", (ev) => {
    const d = ev.detail || {};
    if (d.islandId) {
      focusIsland(d.islandId, {
        status: d.status || "SYNCED",
        linkedTrackId: d.trackId || null,
        linkedDriveFile: d.fileName || d.driveFile || null,
      });
    }
  });

  build54Islands();
  sync54IslandsToScene();

  window.QW_54_ISLANDS = {
    total: CONFIG.totalIslands,
    regions: REGIONS,
    rebuild: () => {
      build54Islands();
      return sync54IslandsToScene();
    },
    syncScene: sync54IslandsToScene,
    focus: focusIsland,
    getIsland: (id) => state.islands.get(String(id || "").toUpperCase()) || null,
    getAll: () => Array.from(state.islands.values()),
    getByRegion: (regionKey) =>
      Array.from(state.islands.values()).filter((i) => i.regionKey === String(regionKey || "").toLowerCase()),
    guardrails: CONFIG.guardrails,
  };
})();/**
 * Quebec World V6 — 54-Island Selector & Interactive Mini-Map Overlay (ISL-01 .. ISL-54)
 * Click any island node on the 64x40 mini-map or pick from the ISL-01..ISL-54 selector
 * to focus the island, update the 3D scene pin, and sync HUD telemetry.
 */
(() => {
  if (window.__QW_54_ISLANDS_OVERLAY__) return;
  window.__QW_54_ISLANDS_OVERLAY__ = true;

  const STYLE_ID = "qw-54-islands-overlay-styles";
  if (!document.getElementById(STYLE_ID)) {
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      #qw-isl-overlay {
        position: relative;
        z-index: 20;
        width: 284px;
        max-width: calc(100% - 20px);
        background: rgba(7, 12, 24, 0.9);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        border: 1px solid rgba(56, 189, 248, 0.35);
        border-radius: 14px;
        padding: 10px;
        color: #e2e8f0;
        font-family: 'Inter', system-ui, -apple-system, sans-serif;
        box-shadow: 0 14px 34px rgba(0, 0, 0, 0.55);
        user-select: none;
      }
      #qw-isl-overlay.floating-dock {
        position: fixed;
        bottom: 16px;
        left: 16px;
      }
      .qw-isl-mono { font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace; }
      .qw-isl-top {
        display: flex; align-items: center; justify-content: space-between; gap: 6px;
        margin-bottom: 8px;
      }
      .qw-isl-title {
        font-size: 11px; font-weight: 800; letter-spacing: 0.04em; color: #7dd3fc;
      }
      .qw-isl-mini-btn {
        cursor: pointer; border: 1px solid #263859; background: #111a2e; color: #cbd5e1;
        border-radius: 6px; font-size: 10px; font-weight: 700; padding: 2px 7px;
      }
      .qw-isl-mini-btn:hover { border-color: #38bdf8; color: #fff; }
      .qw-isl-select, .qw-isl-region-select {
        width: 100%; background: #040812; color: #f8fafc; border: 1px solid #263859;
        border-radius: 8px; padding: 5px 8px; font-size: 11px; outline: none;
      }
      .qw-isl-select:focus, .qw-isl-region-select:focus { border-color: #38bdf8; }
      #qw-isl-minimap {
        display: block;
        width: 100%;
        height: 164px;
        border-radius: 10px;
        background: radial-gradient(circle at 50% 45%, #0b1930 0%, #040812 100%);
        border: 1px solid #1e2c49;
        cursor: crosshair;
        margin-top: 8px;
      }
      .qw-isl-meta {
        display: flex; align-items: center; justify-content: space-between; gap: 6px;
        margin-top: 7px; font-size: 10px; color: #94a3b8;
      }
      .qw-isl-nav-row {
        display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-top: 7px;
      }
    `;
    document.head.appendChild(style);
  }

  const overlayState = {
    regionFilter: "ALL",
    selectedId: "ISL-01",
    hoveredId: null,
    collapsed: false,
    nodeHitboxes: [], // { id, x, y, r }
  };

  function getIslandsList() {
    if (!window.QW_54_ISLANDS || typeof window.QW_54_ISLANDS.getAll !== "function") {
      return [];
    }
    const all = window.QW_54_ISLANDS.getAll();
    if (overlayState.regionFilter === "ALL") return all;
    return all.filter((i) => i.regionKey === overlayState.regionFilter);
  }

  function aimCameraAtIsland(isl) {
    if (!isl || !isl.position) return;
    if (window.QW_ENGINE && typeof window.QW_ENGINE.focusPosition === "function") {
      window.QW_ENGINE.focusPosition(isl.position.x, isl.position.y, isl.position.z);
    }
    if (window.controls && window.controls.target && typeof window.controls.target.set === "function") {
      window.controls.target.set(isl.position.x, isl.position.y, isl.position.z);
      if (typeof window.controls.update === "function") window.controls.update();
    }
  }

  function selectAndFocusIsland(islandId) {
    const id = String(islandId || "ISL-01").toUpperCase();
    overlayState.selectedId = id;
    if (window.QW_54_ISLANDS && typeof window.QW_54_ISLANDS.focus === "function") {
      const res = window.QW_54_ISLANDS.focus(id);
      if (res?.ok && res.island) aimCameraAtIsland(res.island);
    }
    renderOverlay();
  }

  function drawMinimap() {
    const canvas = document.getElementById("qw-isl-minimap");
    if (!canvas || overlayState.collapsed) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(200, Math.floor(rect.width || 262));
    const h = Math.max(120, Math.floor(rect.height || 164));

    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }

    const ctx = canvas.getContext("2d");
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    // Subtle 64x40 sector grid lines
    ctx.strokeStyle = "rgba(148, 163, 184, 0.08)";
    ctx.lineWidth = 1;
    const cols = 16;
    const rows = 10;
    for (let c = 1; c < cols; c++) {
      const gx = (w / cols) * c;
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, h);
      ctx.stroke();
    }
    for (let r = 1; r < rows; r++) {
      const gy = (h / rows) * r;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(w, gy);
      ctx.stroke();
    }

    const allIslands = window.QW_54_ISLANDS?.getAll ? window.QW_54_ISLANDS.getAll() : [];
    const filteredIds = new Set(getIslandsList().map((i) => i.id));
    overlayState.nodeHitboxes = [];

    for (const isl of allIslands) {
      // Map world coords (-32..32 X, -26..26 Z) cleanly inside mini-map padding
      const normX = Math.max(0.06, Math.min(0.94, (isl.position.x + 32) / 64));
      const normY = Math.max(0.08, Math.min(0.92, (isl.position.z + 26) / 52));
      const px = normX * w;
      const py = normY * h;
      const isDimmed = overlayState.regionFilter !== "ALL" && !filteredIds.has(isl.id);
      const isSelected = isl.id === overlayState.selectedId;
      const isHovered = isl.id === overlayState.hoveredId;
      const radius = isSelected ? 6 : isHovered ? 5.2 : 4;

      overlayState.nodeHitboxes.push({ id: isl.id, x: px, y: py, r: Math.max(7, radius + 3) });

      const hex = `#${(isl.color || 0x38bdf8).toString(16).padStart(6, "0")}`;
      ctx.save();
      ctx.globalAlpha = isDimmed ? 0.22 : 0.95;

      if (isSelected) {
        ctx.beginPath();
        ctx.arc(px, py, radius + 3.5, 0, Math.PI * 2);
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(px, py, radius, 0, Math.PI * 2);
      ctx.fillStyle = hex;
      ctx.fill();
      ctx.restore();
    }

    // Active / hovered island badge inside mini-map corner
    const focusId = overlayState.hoveredId || overlayState.selectedId;
    const focusIsl = allIslands.find((i) => i.id === focusId);
    if (focusIsl) {
      ctx.fillStyle = "rgba(4, 8, 18, 0.84)";
      ctx.fillRect(6, h - 22, w - 12, 16);
      ctx.fillStyle = "#e0f2fe";
      ctx.font = "600 10px 'JetBrains Mono', monospace";
      ctx.fillText(
        `${focusIsl.id} · ${focusIsl.name} (${focusIsl.grid.x},${focusIsl.grid.y})`,
        11,
        h - 11
      );
    }

    ctx.restore();
  }

  function renderOverlay() {
    const root = document.getElementById("qw-isl-overlay");
    if (!root) return;

    const allIslands = window.QW_54_ISLANDS?.getAll ? window.QW_54_ISLANDS.getAll() : [];
    const list = getIslandsList();
    const regions = window.QW_54_ISLANDS?.regions || [];
    const currentIsl = allIslands.find((i) => i.id === overlayState.selectedId) || allIslands[0];

    root.innerHTML = `
      <div class="qw-isl-top">
        <span class="qw-isl-title qw-isl-mono">🏝️ 54-ISLAND MAP & SELECTOR</span>
        <button type="button" class="qw-isl-mini-btn qw-isl-mono" id="qw-isl-toggle-btn">
          ${overlayState.collapsed ? "EXPAND" : "HIDE"}
        </button>
      </div>

      ${
        overlayState.collapsed
          ? `<div class="qw-isl-meta qw-isl-mono"><span>Selected: ${overlayState.selectedId}</span><span>54 Nodes</span></div>`
          : `
            <div style="display:grid;grid-template-columns:1fr 1.25fr;gap:6px;">
              <select id="qw-isl-region" class="qw-isl-region-select qw-isl-mono" title="Filter Archipelago Region">
                <option value="ALL" ${overlayState.regionFilter === "ALL" ? "selected" : ""}>All 54 Isles</option>
                ${regions
                  .map(
                    (r) =>
                      `<option value="${r.key}" ${overlayState.regionFilter === r.key ? "selected" : ""}>${r.key.toUpperCase()}</option>`
                  )
                  .join("")}
              </select>

              <select id="qw-isl-picker" class="qw-isl-select qw-isl-mono" title="Select ISL-01 to ISL-54">
                ${(list.length ? list : allIslands)
                  .map(
                    (isl) =>
                      `<option value="${isl.id}" ${isl.id === overlayState.selectedId ? "selected" : ""}>${isl.id} · ${isl.name}</option>`
                  )
                  .join("")}
              </select>
            </div>

            <canvas id="qw-isl-minimap"></canvas>

            <div class="qw-isl-meta qw-isl-mono">
              <span style="color:#bae6fd;font-weight:700;">${currentIsl ? currentIsl.id : overlayState.selectedId}</span>
              <span>${currentIsl ? currentIsl.regionName : "64×40 Grid"}</span>
            </div>

            <div class="qw-isl-nav-row">
              <button type="button" id="qw-isl-prev" class="qw-isl-mini-btn qw-isl-mono" style="padding:5px;">◀ Prev Isle</button>
              <button type="button" id="qw-isl-next" class="qw-isl-mini-btn qw-isl-mono" style="padding:5px;">Next Isle ▶</button>
            </div>
          `
      }
    `;

    bindOverlayEvents(root, allIslands);
    drawMinimap();
  }

  function findHitNode(px, py) {
    let best = null;
    let bestDist = Infinity;
    for (const h of overlayState.nodeHitboxes) {
      const d = Math.hypot(px - h.x, py - h.y);
      if (d <= h.r && d < bestDist) {
        best = h.id;
        bestDist = d;
      }
    }
    return best;
  }

  function bindOverlayEvents(root, allIslands) {
    const toggleBtn = root.querySelector("#qw-isl-toggle-btn");
    if (toggleBtn) {
      toggleBtn.onclick = () => {
        overlayState.collapsed = !overlayState.collapsed;
        renderOverlay();
      };
    }

    const regionSel = root.querySelector("#qw-isl-region");
    if (regionSel) {
      regionSel.onchange = (e) => {
        overlayState.regionFilter = e.target.value;
        const subset = getIslandsList();
        if (subset.length && !subset.some((i) => i.id === overlayState.selectedId)) {
          selectAndFocusIsland(subset[0].id);
        } else {
          renderOverlay();
        }
      };
    }

    const pickerSel = root.querySelector("#qw-isl-picker");
    if (pickerSel) {
      pickerSel.onchange = (e) => {
        selectAndFocusIsland(e.target.value);
      };
    }

    const prevBtn = root.querySelector("#qw-isl-prev");
    const nextBtn = root.querySelector("#qw-isl-next");
    const stepIsland = (delta) => {
      const ordered = allIslands.length ? allIslands : [];
      if (!ordered.length) return;
      const idx = Math.max(0, ordered.findIndex((i) => i.id === overlayState.selectedId));
      const nextIdx = (idx + delta + ordered.length) % ordered.length;
      selectAndFocusIsland(ordered[nextIdx].id);
    };
    if (prevBtn) prevBtn.onclick = () => stepIsland(-1);
    if (nextBtn) nextBtn.onclick = () => stepIsland(1);

    const canvas = root.querySelector("#qw-isl-minimap");
    if (canvas) {
      canvas.onmousemove = (ev) => {
        const rect = canvas.getBoundingClientRect();
        const hitId = findHitNode(ev.clientX - rect.left, ev.clientY - rect.top);
        if (hitId !== overlayState.hoveredId) {
          overlayState.hoveredId = hitId;
          drawMinimap();
        }
      };
      canvas.onmouseleave = () => {
        if (overlayState.hoveredId) {
          overlayState.hoveredId = null;
          drawMinimap();
        }
      };
      canvas.onclick = (ev) => {
        const rect = canvas.getBoundingClientRect();
        const hitId = findHitNode(ev.clientX - rect.left, ev.clientY - rect.top);
        if (hitId) {
          selectAndFocusIsland(hitId);
        }
      };
    }
  }

  function mountOverlay() {
    if (document.getElementById("qw-isl-overlay")) {
      renderOverlay();
      return;
    }

    const el = document.createElement("div");
    el.id = "qw-isl-overlay";

    const viewport =
      document.getElementById("scene-wrapper") ||
      document.getElementById("three-viewport-wrap") ||
      document.querySelector("[data-3d-viewport]");

    if (viewport) {
      el.style.position = "absolute";
      el.style.bottom = "12px";
      el.style.left = "12px";
      viewport.appendChild(el);
    } else {
      el.classList.add("floating-dock");
      document.body.appendChild(el);
    }

    renderOverlay();
  }

  window.addEventListener("qw:island-focused", (ev) => {
    const isl = ev.detail;
    if (isl?.id) {
      overlayState.selectedId = isl.id;
      renderOverlay();
    }
  });

  window.addEventListener("resize", drawMinimap);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountOverlay);
  } else {
    mountOverlay();
  }

  window.QW_54_ISLANDS_OVERLAY_API = {
    mount: mountOverlay,
    render: renderOverlay,
    select: selectAndFocusIsland,
  };
})();/**
 * Quebec World V6 — 54-Islands Authorization Gate (ISL-01 .. ISL-54)
 * Enforces:
 *  1) Login ONLY via National ID ("ID") or Passport ("PASSPORT").
 *  2) Country of Birth MUST be selected — otherwise NO AUTHORISATION.
 *  3) Masks sensitive credential numbers in session state (demo-safe, zero raw PII export).
 */
(() => {
  if (window.__QW_54_ISLANDS_AUTH_GATE__) return;
  window.__QW_54_ISLANDS_AUTH_GATE__ = true;

  const COUNTRIES_OF_BIRTH = [
    "South Africa",
    "Botswana",
    "Eswatini",
    "Lesotho",
    "Mozambique",
    "Namibia",
    "Zimbabwe",
    "Zambia",
    "Malawi",
    "Angola",
    "Democratic Republic of the Congo",
    "Tanzania",
    "Madagascar",
    "Mauritius",
    "Seychelles",
    "Comoros",
    "Kenya",
    "Nigeria",
    "Ghana",
    "United Kingdom",
    "United States",
    "Canada",
    "France",
    "Germany",
    "India",
    "China",
    "Brazil",
    "Australia",
    "Other / Listed Sovereign State",
  ];

  const authState = {
    authorized: false,
    sessionToken: null,
    credentialType: null, // "ID" | "PASSPORT"
    maskedCredential: null,
    countryOfBirth: null,
    authorizedAt: null,
    lastDeniedReason: null,
    guardrails: {
      operatingDemo: true,
      liveRelease: false,
      manualReviewRequired: true,
      disabledNonSettlement: true,
    },
  };

  window.QW_54_ISLANDS_AUTH_STATE = authState;

  function maskCredential(raw) {
    const clean = String(raw || "").replace(/\s+/g, "");
    if (clean.length <= 4) return "****";
    return `${"*".repeat(clean.length - 4)}${clean.slice(-4)}`;
  }

  function validateCredentials(payload = {}) {
    const type = String(payload.credentialType || payload.docType || "")
      .trim()
      .toUpperCase();
    const docNumber = String(payload.credentialNumber || payload.idNumber || payload.passportNumber || "")
      .trim();
    const country = String(payload.countryOfBirth || "").trim();

    if (type !== "ID" && type !== "PASSPORT") {
      return {
        ok: false,
        code: "NO_AUTHORISATION_INVALID_CREDENTIAL_TYPE",
        message: "No authorisation: Login is restricted strictly to ID or Passport.",
      };
    }

    if (!docNumber || docNumber.length < 5 || !/^[A-Za-z0-9-]+$/.test(docNumber)) {
      return {
        ok: false,
        code: "NO_AUTHORISATION_MISSING_CREDENTIAL_NUMBER",
        message: `No authorisation: Enter a valid ${type === "ID" ? "ID" : "Passport"} number.`,
      };
    }

    if (!country || country === "SELECT_COUNTRY") {
      return {
        ok: false,
        code: "NO_AUTHORISATION_COUNTRY_OF_BIRTH_REQUIRED",
        message: "No authorisation: Country of birth must be selected.",
      };
    }

    return {
      ok: true,
      type,
      masked: maskCredential(docNumber),
      country,
    };
  }

  /**
   * Attempt login to 54 Islands using ID or Passport + mandatory Country of Birth.
   */
  function loginTo54Islands(credentials = {}) {
    const check = validateCredentials(credentials);
    if (!check.ok) {
      authState.authorized = false;
      authState.sessionToken = null;
      authState.lastDeniedReason = check.message;
      renderAuthModal();
      window.dispatchEvent(new CustomEvent("qw:54-islands-auth-denied", { detail: check }));
      return { ok: false, authorized: false, code: check.code, message: check.message };
    }

    authState.authorized = true;
    authState.sessionToken = `QW54-AUTH-${Date.now().toString(36).toUpperCase()}`;
    authState.credentialType = check.type;
    authState.maskedCredential = check.masked;
    authState.countryOfBirth = check.country;
    authState.authorizedAt = new Date().toISOString();
    authState.lastDeniedReason = null;

    hideAuthModal();
    updateAuthStatusPill();

    window.dispatchEvent(
      new CustomEvent("qw:54-islands-authorized", {
        detail: {
          authorized: true,
          credentialType: authState.credentialType,
          maskedCredential: authState.maskedCredential,
          countryOfBirth: authState.countryOfBirth,
          authorizedAt: authState.authorizedAt,
        },
      })
    );

    return {
      ok: true,
      authorized: true,
      sessionToken: authState.sessionToken,
      credentialType: authState.credentialType,
      maskedCredential: authState.maskedCredential,
      countryOfBirth: authState.countryOfBirth,
    };
  }

  function logoutFrom54Islands(reason = "Session ended — authorisation required.") {
    authState.authorized = false;
    authState.sessionToken = null;
    authState.credentialType = null;
    authState.maskedCredential = null;
    authState.countryOfBirth = null;
    authState.authorizedAt = null;
    authState.lastDeniedReason = reason;
    updateAuthStatusPill();
    showAuthModal();
    window.dispatchEvent(new CustomEvent("qw:54-islands-auth-revoked", { detail: { reason } }));
  }

  function requireAuthorisation(actionLabel = "54-Islands access") {
    if (authState.authorized && authState.countryOfBirth && (authState.credentialType === "ID" || authState.credentialType === "PASSPORT")) {
      return true;
    }
    authState.lastDeniedReason = `No authorisation for ${actionLabel}: Log in with ID or Passport and select Country of Birth.`;
    showAuthModal();
    return false;
  }

  /**
   * Wrap 54-Islands APIs so no island selection/focus runs without ID/Passport + Country of Birth authorisation.
   */
  function wrap54IslandApis() {
    if (window.QW_54_ISLANDS && !window.QW_54_ISLANDS.__authWrapped) {
      const origFocus = window.QW_54_ISLANDS.focus.bind(window.QW_54_ISLANDS);
      window.QW_54_ISLANDS.focus = (islandId, patch) => {
        if (!requireAuthorisation(`Island ${islandId}`)) {
          return { ok: false, authorized: false, reason: "NO_AUTHORISATION" };
        }
        return origFocus(islandId, patch);
      };
      window.QW_54_ISLANDS.__authWrapped = true;
    }

    if (window.QW_54_ISLANDS_OVERLAY_API && !window.QW_54_ISLANDS_OVERLAY_API.__authWrapped) {
      const origSelect = window.QW_54_ISLANDS_OVERLAY_API.select.bind(window.QW_54_ISLANDS_OVERLAY_API);
      window.QW_54_ISLANDS_OVERLAY_API.select = (islandId) => {
        if (!requireAuthorisation(`Island ${islandId}`)) return;
        return origSelect(islandId);
      };
      window.QW_54_ISLANDS_OVERLAY_API.__authWrapped = true;
    }

    if (window.QW_54_ISLANDS_RAYCASTER_API && !window.QW_54_ISLANDS_RAYCASTER_API.__authWrapped) {
      const origRaySelect = window.QW_54_ISLANDS_RAYCASTER_API.select.bind(window.QW_54_ISLANDS_RAYCASTER_API);
      window.QW_54_ISLANDS_RAYCASTER_API.select = (islandId, hitPoint, hitMesh) => {
        if (!requireAuthorisation(`3D Island ${islandId}`)) return;
        return origRaySelect(islandId, hitPoint, hitMesh);
      };
      window.QW_54_ISLANDS_RAYCASTER_API.__authWrapped = true;
    }
  }

  /**
   * Modal & Status UI
   */
  function injectStyles() {
    if (document.getElementById("qw-54-auth-styles")) return;
    const style = document.createElement("style");
    style.id = "qw-54-auth-styles";
    style.textContent = `
      #qw-54-auth-backdrop {
        position: fixed; inset: 0; z-index: 9999;
        background: rgba(4, 8, 18, 0.84); backdrop-filter: blur(10px);
        display: flex; align-items: center; justify-content: center; padding: 16px;
        font-family: 'Inter', system-ui, -apple-system, sans-serif; color: #f1f5f9;
      }
      #qw-54-auth-backdrop.hidden { display: none; }
      .qw-auth-card {
        width: 100%; max-width: 440px;
        background: linear-gradient(180deg, #0f172a 0%, #070b14 100%);
        border: 1px solid rgba(56, 189, 248, 0.4); border-radius: 16px;
        padding: 20px; box-shadow: 0 24px 60px rgba(0, 0, 0, 0.65);
      }
      .qw-auth-mono { font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace; }
      .qw-auth-label {
        display: block; font-size: 11px; font-weight: 700; color: #94a3b8;
        margin-bottom: 5px; text-transform: uppercase; letter-spacing: 0.04em;
      }
      .qw-auth-input, .qw-auth-select {
        width: 100%; background: #040812; border: 1px solid #263859; color: #f8fafc;
        border-radius: 10px; padding: 9px 11px; font-size: 13px; outline: none;
      }
      .qw-auth-input:focus, .qw-auth-select:focus { border-color: #38bdf8; }
      .qw-auth-radio-row {
        display: grid; grid-template-columns: 1fr 1fr; gap: 8px;
      }
      .qw-auth-doc-btn {
        cursor: pointer; border-radius: 10px; padding: 9px 10px; font-size: 12px; font-weight: 700;
        border: 1px solid #263859; background: #0c1220; color: #94a3b8; text-align: center;
      }
      .qw-auth-doc-btn.active {
        background: rgba(56, 189, 248, 0.2); border-color: #38bdf8; color: #e0f2fe;
      }
      .qw-auth-submit {
        width: 100%; cursor: pointer; border-radius: 11px; padding: 10px 14px;
        font-size: 13px; font-weight: 800; border: 1px solid rgba(16, 185, 129, 0.5);
        background: rgba(16, 185, 129, 0.22); color: #6ee7b7; margin-top: 14px;
      }
      .qw-auth-submit:hover { background: #059669; color: #fff; }
      .qw-auth-error {
        margin-top: 10px; padding: 9px 11px; border-radius: 10px; font-size: 12px;
        background: rgba(244, 63, 94, 0.16); border: 1px solid rgba(244, 63, 94, 0.45);
        color: #fda4af;
      }
      #qw-54-auth-pill {
        position: fixed; top: 12px; right: 12px; z-index: 60;
        background: rgba(12, 18, 32, 0.92); border: 1px solid #263859;
        border-radius: 9999px; padding: 5px 12px; font-size: 11px; color: #e2e8f0;
        display: flex; align-items: center; gap: 8px; box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
      }
    `;
    document.head.appendChild(style);
  }

  let selectedDocType = "ID";

  function renderAuthModal() {
    injectStyles();
    let backdrop = document.getElementById("qw-54-auth-backdrop");
    if (!backdrop) {
      backdrop = document.createElement("div");
      backdrop.id = "qw-54-auth-backdrop";
      document.body.appendChild(backdrop);
    }

    const prevNum = backdrop.querySelector("#qw-auth-doc-number")?.value || "";
    const prevCountry = backdrop.querySelector("#qw-auth-country")?.value || "";

    backdrop.innerHTML = `
      <div class="qw-auth-card">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;">
          <span class="qw-auth-mono" style="font-size:11px;font-weight:700;color:#38bdf8;">
            🏝️ 54-ISLANDS ACCESS CONTROL
          </span>
          <span class="qw-auth-mono" style="font-size:10px;padding:2px 8px;border-radius:9999px;background:rgba(245,158,11,0.16);color:#fcd34d;border:1px solid rgba(245,158,11,0.35);">
            ID / PASSPORT ONLY
          </span>
        </div>

        <div style="font-size:16px;font-weight:800;color:#fff;margin-bottom:4px;">
          54-Islands Authorisation Required
        </div>
        <div style="font-size:12px;color:#94a3b8;margin-bottom:14px;">
          Log in strictly with your <strong>ID</strong> or <strong>Passport</strong> and select your <strong>Country of Birth</strong>. Without both, no authorisation is granted.
        </div>

        <div style="margin-bottom:11px;">
          <label class="qw-auth-label qw-auth-mono">1. Credential Type (ID or Passport Only)</label>
          <div class="qw-auth-radio-row">
            <button type="button" class="qw-auth-doc-btn qw-auth-mono ${selectedDocType === "ID" ? "active" : ""}" data-doc-type="ID">
              NATIONAL ID
            </button>
            <button type="button" class="qw-auth-doc-btn qw-auth-mono ${selectedDocType === "PASSPORT" ? "active" : ""}" data-doc-type="PASSPORT">
              PASSPORT
            </button>
          </div>
        </div>

        <div style="margin-bottom:11px;">
          <label class="qw-auth-label qw-auth-mono" for="qw-auth-doc-number">
            2. ${selectedDocType === "ID" ? "National ID Number" : "Passport Number"}
          </label>
          <input id="qw-auth-doc-number" class="qw-auth-input qw-auth-mono" type="password" autocomplete="off"
            value="${prevNum.replace(/"/g, "&quot;")}"
            placeholder="${selectedDocType === "ID" ? "Enter ID number..." : "Enter Passport number..."}" />
        </div>

        <div>
          <label class="qw-auth-label qw-auth-mono" for="qw-auth-country">
            3. Country of Birth (Mandatory)
          </label>
          <select id="qw-auth-country" class="qw-auth-select">
            <option value="">-- Select Country of Birth (Required) --</option>
            ${COUNTRIES_OF_BIRTH.map(
              (c) => `<option value="${c}" ${prevCountry === c ? "selected" : ""}>${c}</option>`
            ).join("")}
          </select>
        </div>

        ${
          authState.lastDeniedReason
            ? `<div class="qw-auth-error">⛔ ${authState.lastDeniedReason}</div>`
            : ""
        }

        <button type="button" id="qw-auth-submit-btn" class="qw-auth-submit qw-auth-mono">
          VERIFY & AUTHORISE 54 ISLANDS
        </button>
      </div>
    `;

    backdrop.querySelectorAll("[data-doc-type]").forEach((btn) => {
      btn.onclick = () => {
        selectedDocType = btn.getAttribute("data-doc-type");
        renderAuthModal();
      };
    });

    const submitBtn = backdrop.querySelector("#qw-auth-submit-btn");
    if (submitBtn) {
      submitBtn.onclick = () => {
        const credentialNumber = backdrop.querySelector("#qw-auth-doc-number")?.value || "";
        const countryOfBirth = backdrop.querySelector("#qw-auth-country")?.value || "";
        loginTo54Islands({
          credentialType: selectedDocType,
          credentialNumber,
          countryOfBirth,
        });
      };
    }
  }

  function showAuthModal() {
    renderAuthModal();
    const backdrop = document.getElementById("qw-54-auth-backdrop");
    if (backdrop) backdrop.classList.remove("hidden");
  }

  function hideAuthModal() {
    const backdrop = document.getElementById("qw-54-auth-backdrop");
    if (backdrop) backdrop.classList.add("hidden");
  }

  function updateAuthStatusPill() {
    injectStyles();
    let pill = document.getElementById("qw-54-auth-pill");
    if (!pill) {
      pill = document.createElement("div");
      pill.id = "qw-54-auth-pill";
      pill.className = "qw-auth-mono";
      document.body.appendChild(pill);
    }

    if (authState.authorized) {
      pill.innerHTML = `
        <span style="color:#6ee7b7;font-weight:700;">● AUTHORISED</span>
        <span>${authState.credentialType} (${authState.maskedCredential}) · ${authState.countryOfBirth}</span>
        <button type="button" id="qw-54-logout-btn" style="cursor:pointer;background:#1e293b;border:1px solid #334155;color:#cbd5e1;border-radius:9999px;padding:2px 8px;font-size:10px;">
          Lock
        </button>
      `;
      const outBtn = pill.querySelector("#qw-54-logout-btn");
      if (outBtn) outBtn.onclick = () => logoutFrom54Islands("Locked by user — ID/Passport + Country of Birth required.");
    } else {
      pill.innerHTML = `
        <span style="color:#fda4af;font-weight:700;">● NO AUTHORISATION</span>
        <button type="button" id="qw-54-login-open-btn" style="cursor:pointer;background:rgba(56,189,248,0.2);border:1px solid #38bdf8;color:#e0f2fe;border-radius:9999px;padding:2px 8px;font-size:10px;">
          ID / Passport Login
        </button>
      `;
      const openBtn = pill.querySelector("#qw-54-login-open-btn");
      if (openBtn) openBtn.onclick = () => showAuthModal();
    }
  }

  function init() {
    wrap54IslandApis();
    updateAuthStatusPill();
    showAuthModal();
    // Re-wrap in case 54-island scripts load right after this file
    setTimeout(wrap54IslandApis, 300);
    setTimeout(wrap54IslandApis, 1200);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.QW_54_ISLANDS_AUTH = {
    login: loginTo54Islands,
    logout: logoutFrom54Islands,
    isAuthorised: () => Boolean(authState.authorized),
    requireAuthorisation,
    countries: COUNTRIES_OF_BIRTH,
    getState: () => ({ ...authState }),
  };
})();/**
 * Quebec World V6 — Country-of-Birth Island Clearance Tiers (ISL-01 .. ISL-54)
 * Maps each Country of Birth to a clearance tier and permitted 54-island archipelagos.
 * Integrates with QW_54_ISLANDS_AUTH, QW_54_ISLANDS, QW_54_ISLANDS_OVERLAY_API,
 * and QW_54_ISLANDS_RAYCASTER_API.
 * Preserves guardrails: operating_demo: true, live_release: false, manual_review_required: true.
 */
(() => {
  if (window.__QW_54_ISLANDS_CLEARANCE_TIERS__) return;
  window.__QW_54_ISLANDS_CLEARANCE_TIERS__ = true;

  const CLEARANCE_TIERS = {
    TIER_A_CORE: {
      tierId: "TIER_A_CORE",
      label: "Tier A · Full Archipelago Clearance",
      allowedRegions: ["sandton", "cbd", "glendale", "jozi", "durban", "pretoria"],
      badgeColor: "#10b981",
    },
    TIER_B_REGIONAL: {
      tierId: "TIER_B_REGIONAL",
      label: "Tier B · Regional & Port Clearance",
      allowedRegions: ["sandton", "cbd", "jozi", "durban"],
      badgeColor: "#38bdf8",
    },
    TIER_C_SANDBOX: {
      tierId: "TIER_C_SANDBOX",
      label: "Tier C · Civic & Coastal Sandbox Clearance",
      allowedRegions: ["sandton", "cbd", "durban"],
      badgeColor: "#f59e0b",
    },
    NO_CLEARANCE: {
      tierId: "NO_CLEARANCE",
      label: "No Clearance · Restricted",
      allowedRegions: [],
      badgeColor: "#f43f5e",
    },
  };

  // Explicit mapping of Country of Birth -> Tier ID
  const COUNTRY_TIER_MAP = {
    "South Africa": "TIER_A_CORE",
    "Botswana": "TIER_B_REGIONAL",
    "Eswatini": "TIER_B_REGIONAL",
    "Lesotho": "TIER_B_REGIONAL",
    "Mozambique": "TIER_B_REGIONAL",
    "Namibia": "TIER_B_REGIONAL",
    "Zimbabwe": "TIER_B_REGIONAL",
    "Zambia": "TIER_B_REGIONAL",
    "Malawi": "TIER_B_REGIONAL",
    "Angola": "TIER_B_REGIONAL",
    "Democratic Republic of the Congo": "TIER_B_REGIONAL",
    "Tanzania": "TIER_B_REGIONAL",
    "Madagascar": "TIER_B_REGIONAL",
    "Mauritius": "TIER_B_REGIONAL",
    "Seychelles": "TIER_B_REGIONAL",
    "Comoros": "TIER_B_REGIONAL",
    "Kenya": "TIER_C_SANDBOX",
    "Nigeria": "TIER_C_SANDBOX",
    "Ghana": "TIER_C_SANDBOX",
    "United Kingdom": "TIER_C_SANDBOX",
    "United States": "TIER_C_SANDBOX",
    "Canada": "TIER_C_SANDBOX",
    "France": "TIER_C_SANDBOX",
    "Germany": "TIER_C_SANDBOX",
    "India": "TIER_C_SANDBOX",
    "China": "TIER_C_SANDBOX",
    "Brazil": "TIER_C_SANDBOX",
    "Australia": "TIER_C_SANDBOX",
    "Other / Listed Sovereign State": "TIER_C_SANDBOX",
  };

  const clearanceState = {
    denialHistory: [],
    guardrails: {
      operatingDemo: true,
      liveRelease: false,
      manualReviewRequired: true,
      disabledNonSettlement: true,
    },
  };

  window.QW_54_CLEARANCE_STATE = clearanceState;

  function getCountryTier(countryOfBirth) {
    const clean = String(countryOfBirth || "").trim();
    if (!clean) return CLEARANCE_TIERS.NO_CLEARANCE;
    const tierKey = COUNTRY_TIER_MAP[clean] || "TIER_C_SANDBOX";
    return CLEARANCE_TIERS[tierKey] || CLEARANCE_TIERS.NO_CLEARANCE;
  }

  function getPermittedIslandsForCountry(countryOfBirth) {
    const tier = getCountryTier(countryOfBirth);
    const all = window.QW_54_ISLANDS?.getAll ? window.QW_54_ISLANDS.getAll() : [];
    const allowedSet = new Set(tier.allowedRegions);
    return all.filter((isl) => allowedSet.has(isl.regionKey));
  }

  function evaluateIslandAccess(islandId, authOverride = null) {
    const auth = authOverride || window.QW_54_ISLANDS_AUTH_STATE || {};
    const id = String(islandId || "").toUpperCase();

    if (!auth.authorized || !auth.countryOfBirth) {
      return {
        allowed: false,
        code: "NO_AUTHORISATION",
        reason: "No authorisation: Log in with ID or Passport and select Country of Birth.",
        islandId: id,
        countryOfBirth: auth.countryOfBirth || null,
        tier: CLEARANCE_TIERS.NO_CLEARANCE,
      };
    }

    const tier = getCountryTier(auth.countryOfBirth);
    const isl = window.QW_54_ISLANDS?.getIsland ? window.QW_54_ISLANDS.getIsland(id) : null;

    if (!isl) {
      return {
        allowed: false,
        code: "ISLAND_NOT_FOUND",
        reason: `Island ${id} not found in 54-island topology.`,
        islandId: id,
        countryOfBirth: auth.countryOfBirth,
        tier,
      };
    }

    const permitted = tier.allowedRegions.includes(isl.regionKey);
    if (!permitted) {
      return {
        allowed: false,
        code: "CLEARANCE_DENIED_ARCHIPELAGO",
        reason: `Clearance denied: ${auth.countryOfBirth} (${tier.label}) is not permitted on ${isl.id} (${isl.regionName}).`,
        islandId: isl.id,
        regionKey: isl.regionKey,
        regionName: isl.regionName,
        countryOfBirth: auth.countryOfBirth,
        tier,
      };
    }

    return {
      allowed: true,
      code: "CLEARANCE_GRANTED",
      reason: `Permitted under ${tier.label} for ${auth.countryOfBirth}.`,
      islandId: isl.id,
      regionKey: isl.regionKey,
      regionName: isl.regionName,
      countryOfBirth: auth.countryOfBirth,
      tier,
    };
  }

  function recordDenial(decision) {
    const entry = {
      ...decision,
      at: new Date().toISOString(),
    };
    clearanceState.denialHistory.unshift(entry);
    if (clearanceState.denialHistory.length > 100) {
      clearanceState.denialHistory.length = 100;
    }

    if (typeof window.showToast === "function") {
      window.showToast(decision.reason, "🚧");
    }

    window.dispatchEvent(new CustomEvent("qw:54-island-clearance-denied", { detail: entry }));
  }

  function enforceClearanceOnApis() {
    if (window.QW_54_ISLANDS && !window.QW_54_ISLANDS.__clearanceWrapped) {
      const origFocus = window.QW_54_ISLANDS.focus.bind(window.QW_54_ISLANDS);
      window.QW_54_ISLANDS.focus = (islandId, patch) => {
        const decision = evaluateIslandAccess(islandId);
        if (!decision.allowed) {
          recordDenial(decision);
          return {
            ok: false,
            authorized: decision.code !== "NO_AUTHORISATION",
            clearanceAllowed: false,
            reason: decision.code,
            message: decision.reason,
          };
        }
        return origFocus(islandId, patch);
      };
      window.QW_54_ISLANDS.__clearanceWrapped = true;
    }

    if (window.QW_54_ISLANDS_OVERLAY_API && !window.QW_54_ISLANDS_OVERLAY_API.__clearanceWrapped) {
      const origSelect = window.QW_54_ISLANDS_OVERLAY_API.select.bind(window.QW_54_ISLANDS_OVERLAY_API);
      window.QW_54_ISLANDS_OVERLAY_API.select = (islandId) => {
        const decision = evaluateIslandAccess(islandId);
        if (!decision.allowed) {
          recordDenial(decision);
          return;
        }
        return origSelect(islandId);
      };
      window.QW_54_ISLANDS_OVERLAY_API.__clearanceWrapped = true;
    }

    if (window.QW_54_ISLANDS_RAYCASTER_API && !window.QW_54_ISLANDS_RAYCASTER_API.__clearanceWrapped) {
      const origRaySelect = window.QW_54_ISLANDS_RAYCASTER_API.select.bind(window.QW_54_ISLANDS_RAYCASTER_API);
      window.QW_54_ISLANDS_RAYCASTER_API.select = (islandId, hitPoint, hitMesh) => {
        const decision = evaluateIslandAccess(islandId);
        if (!decision.allowed) {
          recordDenial(decision);
          return;
        }
        return origRaySelect(islandId, hitPoint, hitMesh);
      };
      window.QW_54_ISLANDS_RAYCASTER_API.__clearanceWrapped = true;
    }
  }

  function renderClearanceBadge() {
    const auth = window.QW_54_ISLANDS_AUTH_STATE || {};
    const tier = auth.authorized ? getCountryTier(auth.countryOfBirth) : CLEARANCE_TIERS.NO_CLEARANCE;
    const permittedCount = auth.authorized ? getPermittedIslandsForCountry(auth.countryOfBirth).length : 0;

    let badge = document.getElementById("qw-54-clearance-badge");
    if (!badge) {
      badge = document.createElement("div");
      badge.id = "qw-54-clearance-badge";
      badge.style.cssText = `
        position: fixed; top: 44px; right: 12px; z-index: 60;
        background: rgba(12, 18, 32, 0.92); border: 1px solid #263859;
        border-radius: 9999px; padding: 4px 11px; font-size: 10px;
        font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
        color: #e2e8f0; box-shadow: 0 8px 20px rgba(0,0,0,0.35);
      `;
      document.body.appendChild(badge);
    }

    badge.innerHTML = auth.authorized
      ? `<span style="color:${tier.badgeColor};font-weight:700;">${tier.tierId}</span> · ${permittedCount}/54 Isles Permitted`
      : `<span style="color:#fda4af;font-weight:700;">TIER LOCKED</span> · 0/54 Isles`;
  }

  function initClearance() {
    enforceClearanceOnApis();
    renderClearanceBadge();
    setTimeout(enforceClearanceOnApis, 300);
    setTimeout(enforceClearanceOnApis, 1200);
  }

  window.addEventListener("qw:54-islands-authorized", renderClearanceBadge);
  window.addEventListener("qw:54-islands-auth-revoked", renderClearanceBadge);
  window.addEventListener("qw:54-islands-auth-denied", renderClearanceBadge);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initClearance);
  } else {
    initClearance();
  }

  window.QW_54_CLEARANCE = {
    tiers: CLEARANCE_TIERS,
    countryTierMap: COUNTRY_TIER_MAP,
    getTierForCountry: getCountryTier,
    getPermittedIslands: getPermittedIslandsForCountry,
    evaluateAccess: evaluateIslandAccess,
    setCountryTier: (countryName, tierId) => {
      if (!CLEARANCE_TIERS[tierId]) return false;
      COUNTRY_TIER_MAP[String(countryName).trim()] = tierId;
      renderClearanceBadge();
      return true;
    },
    getDenials: () => clearanceState.denialHistory.slice(0, 50),
  };
})();/**
 * Quebec World V6 — Country-of-Birth Clearance for 54 Islands & Land Zones + Table Printer
 * Evaluates clearance across ISL-01..ISL-54 and land zones, and provides
 * printClearanceTable(countryOfBirth) + getClearanceMatrix(countryOfBirth).
 */
(() => {
  if (window.__QW_54_ISLANDS_LAND_CLEARANCE__) return;
  window.__QW_54_ISLANDS_LAND_CLEARANCE__ = true;

  const LAND_ZONES = ["sandton", "cbd", "glendale", "jozi", "durban", "pretoria"];

  const CLEARANCE_TIERS = {
    TIER_A_CORE: {
      tierId: "TIER_A_CORE",
      label: "Tier A · Full Island & Land Clearance",
      allowedRegions: ["sandton", "cbd", "glendale", "jozi", "durban", "pretoria"],
      allowLandZones: true,
      badgeColor: "#10b981",
    },
    TIER_B_REGIONAL: {
      tierId: "TIER_B_REGIONAL",
      label: "Tier B · Regional Island & Land Clearance",
      allowedRegions: ["sandton", "cbd", "jozi", "durban"],
      allowLandZones: true,
      badgeColor: "#38bdf8",
    },
    TIER_C_SANDBOX: {
      tierId: "TIER_C_SANDBOX",
      label: "Tier C · Civic & Coastal Sandbox Clearance",
      allowedRegions: ["sandton", "cbd", "durban"],
      allowLandZones: true,
      badgeColor: "#f59e0b",
    },
    NO_CLEARANCE: {
      tierId: "NO_CLEARANCE",
      label: "No Clearance · Restricted",
      allowedRegions: [],
      allowLandZones: false,
      badgeColor: "#f43f5e",
    },
  };

  const COUNTRY_TIER_MAP = {
    "South Africa": "TIER_A_CORE",
    "Botswana": "TIER_B_REGIONAL",
    "Eswatini": "TIER_B_REGIONAL",
    "Lesotho": "TIER_B_REGIONAL",
    "Mozambique": "TIER_B_REGIONAL",
    "Namibia": "TIER_B_REGIONAL",
    "Zimbabwe": "TIER_B_REGIONAL",
    "Zambia": "TIER_B_REGIONAL",
    "Malawi": "TIER_B_REGIONAL",
    "Angola": "TIER_B_REGIONAL",
    "Democratic Republic of the Congo": "TIER_B_REGIONAL",
    "Tanzania": "TIER_B_REGIONAL",
    "Madagascar": "TIER_B_REGIONAL",
    "Mauritius": "TIER_B_REGIONAL",
    "Seychelles": "TIER_B_REGIONAL",
    "Comoros": "TIER_B_REGIONAL",
    "Kenya": "TIER_C_SANDBOX",
    "Nigeria": "TIER_C_SANDBOX",
    "Ghana": "TIER_C_SANDBOX",
    "United Kingdom": "TIER_C_SANDBOX",
    "United States": "TIER_C_SANDBOX",
    "Canada": "TIER_C_SANDBOX",
    "France": "TIER_C_SANDBOX",
    "Germany": "TIER_C_SANDBOX",
    "India": "TIER_C_SANDBOX",
    "China": "TIER_C_SANDBOX",
    "Brazil": "TIER_C_SANDBOX",
    "Australia": "TIER_C_SANDBOX",
    "Other / Listed Sovereign State": "TIER_C_SANDBOX",
  };

  const clearanceState = {
    denialHistory: [],
    guardrails: {
      operatingDemo: true,
      liveRelease: false,
      manualReviewRequired: true,
      disabledNonSettlement: true,
    },
  };

  window.QW_54_CLEARANCE_STATE = clearanceState;

  function getCountryTier(countryOfBirth) {
    const clean = String(countryOfBirth || "").trim();
    if (!clean) return CLEARANCE_TIERS.NO_CLEARANCE;
    const tierKey = COUNTRY_TIER_MAP[clean] || "TIER_C_SANDBOX";
    return CLEARANCE_TIERS[tierKey] || CLEARANCE_TIERS.NO_CLEARANCE;
  }

  function normalizeRegion(regionHint) {
    const q = String(regionHint || "sandton").toLowerCase();
    for (const r of LAND_ZONES) {
      if (q.includes(r)) return r;
    }
    return "sandton";
  }

  function getAll54IslandIds() {
    if (window.QW_54_ISLANDS?.getAll) {
      const list = window.QW_54_ISLANDS.getAll();
      if (Array.isArray(list) && list.length) {
        return list.map((i) => i.id);
      }
    }
    return Array.from({ length: 54 }, (_, idx) => `ISL-${String(idx + 1).padStart(2, "0")}`);
  }

  function getPermittedIslandsForCountry(countryOfBirth) {
    const tier = getCountryTier(countryOfBirth);
    const all = window.QW_54_ISLANDS?.getAll ? window.QW_54_ISLANDS.getAll() : [];
    const allowedSet = new Set(tier.allowedRegions);
    return all.filter((isl) => allowedSet.has(isl.regionKey));
  }

  function getPermittedLandRegionsForCountry(countryOfBirth) {
    const tier = getCountryTier(countryOfBirth);
    if (!tier.allowLandZones) return [];
    return [...tier.allowedRegions];
  }

  function evaluateAccess(targetIdOrRegion, options = {}) {
    const auth = options.authOverride || window.QW_54_ISLANDS_AUTH_STATE || {};
    const effectiveCountry = options.countryOfBirth || auth.countryOfBirth || "";
    const isAuthorized = options.ignoreAuth ? Boolean(effectiveCountry) : Boolean(auth.authorized && effectiveCountry);

    const raw = String(targetIdOrRegion || "").trim();
    const upper = raw.toUpperCase();

    if (!isAuthorized) {
      return {
        allowed: false,
        code: "NO_AUTHORISATION",
        domain: upper.startsWith("ISL-") ? "ISLAND" : "LAND",
        reason: "No authorisation: Log in with ID or Passport and select Country of Birth.",
        target: raw,
        countryOfBirth: effectiveCountry || null,
        tier: CLEARANCE_TIERS.NO_CLEARANCE,
      };
    }

    const tier = getCountryTier(effectiveCountry);
    const isIsland = /^ISL-(?:0[1-9]|[1-4][0-9]|5[0-4])$/.test(upper);

    if (isIsland) {
      const isl = window.QW_54_ISLANDS?.getIsland ? window.QW_54_ISLANDS.getIsland(upper) : null;
      const regionKey = isl?.regionKey || LAND_ZONES[(parseInt(upper.slice(4), 10) - 1) % LAND_ZONES.length];
      const permitted = tier.allowedRegions.includes(regionKey);

      return {
        allowed: permitted,
        code: permitted ? "CLEARANCE_GRANTED" : "CLEARANCE_DENIED_ARCHIPELAGO",
        domain: "ISLAND",
        reason: permitted
          ? `Permitted on ${upper} (${regionKey}) under ${tier.tierId}.`
          : `Denied on ${upper} (${regionKey}): outside ${tier.tierId} regions.`,
        target: upper,
        regionKey,
        regionName: isl?.regionName || regionKey.toUpperCase(),
        countryOfBirth: effectiveCountry,
        tier,
      };
    }

    const regionKey = normalizeRegion(options.region || raw);
    const landAllowed = Boolean(tier.allowLandZones) && tier.allowedRegions.includes(regionKey);

    return {
      allowed: landAllowed,
      code: landAllowed ? "LAND_CLEARANCE_GRANTED" : "CLEARANCE_DENIED_LAND_ZONE",
      domain: "LAND",
      reason: landAllowed
        ? `Land permitted in ${regionKey.toUpperCase()} under ${tier.tierId}.`
        : `Land denied in ${regionKey.toUpperCase()}: outside ${tier.tierId} zones.`,
      target: raw.startsWith("LAND-") ? upper : `LAND-${regionKey.toUpperCase()}`,
      regionKey,
      regionName: `${regionKey.toUpperCase()} Land Zone`,
      countryOfBirth: effectiveCountry,
      tier,
    };
  }

  /**
   * Builds clearance matrix across all 54 islands (ISL-01..ISL-54) and all 6 land zones.
   */
  function getClearanceMatrix(countryOfBirth) {
    const auth = window.QW_54_ISLANDS_AUTH_STATE || {};
    const country = String(countryOfBirth || auth.countryOfBirth || "").trim();
    const useAuthSession = !countryOfBirth && Boolean(auth.authorized && auth.countryOfBirth);

    const rows = [];

    for (const islId of getAll54IslandIds()) {
      const res = evaluateAccess(islId, {
        countryOfBirth: country,
        ignoreAuth: !useAuthSession && Boolean(country),
      });
      rows.push({
        target: res.target,
        domain: "ISLAND",
        region: res.regionKey || "unknown",
        status: res.allowed ? "ALLOWED" : "DENIED",
        tier: res.tier?.tierId || "NO_CLEARANCE",
        code: res.code,
        reason: res.reason,
      });
    }

    for (const lz of LAND_ZONES) {
      const res = evaluateAccess(`LAND-${lz.toUpperCase()}`, {
        region: lz,
        countryOfBirth: country,
        ignoreAuth: !useAuthSession && Boolean(country),
      });
      rows.push({
        target: res.target,
        domain: "LAND",
        region: lz,
        status: res.allowed ? "ALLOWED" : "DENIED",
        tier: res.tier?.tierId || "NO_CLEARANCE",
        code: res.code,
        reason: res.reason,
      });
    }

    return rows;
  }

  /**
   * Prints the country-of-birth clearance table across all 54 islands and land zones to console.
   */
  function printClearanceTable(countryOfBirth) {
    const auth = window.QW_54_ISLANDS_AUTH_STATE || {};
    const country = String(countryOfBirth || auth.countryOfBirth || "").trim();
    const tier = getCountryTier(country);
    const matrix = getClearanceMatrix(country);

    const allowedIslands = matrix.filter((r) => r.domain === "ISLAND" && r.status === "ALLOWED").length;
    const allowedLand = matrix.filter((r) => r.domain === "LAND" && r.status === "ALLOWED").length;

    console.group(
      `[QW-V6 CLEARANCE MATRIX] Country of Birth: ${country || "(UNSELECTED)"} | Tier: ${tier.tierId} | Islands: ${allowedIslands}/54 | Land Zones: ${allowedLand}/${LAND_ZONES.length}`
    );
    console.table(matrix);
    console.groupEnd();

    return matrix;
  }

  function recordDenial(decision) {
    const entry = { ...decision, at: new Date().toISOString() };
    clearanceState.denialHistory.unshift(entry);
    if (clearanceState.denialHistory.length > 100) clearanceState.denialHistory.length = 100;
    if (typeof window.showToast === "function") window.showToast(decision.reason, "🚧");
    window.dispatchEvent(new CustomEvent("qw:clearance-denied", { detail: entry }));
  }

  function enforceClearanceOnApis() {
    if (window.QW_54_ISLANDS && !window.QW_54_ISLANDS.__landClearanceWrapped) {
      const origFocus = window.QW_54_ISLANDS.focus.bind(window.QW_54_ISLANDS);
      window.QW_54_ISLANDS.focus = (islandId, patch = {}) => {
        const target = patch.terrainType === "land" && patch.regionKey ? patch.regionKey : islandId;
        const decision = evaluateAccess(target, { region: patch.regionKey });
        if (!decision.allowed) {
          recordDenial(decision);
          return {
            ok: false,
            authorized: decision.code !== "NO_AUTHORISATION",
            clearanceAllowed: false,
            reason: decision.code,
            message: decision.reason,
          };
        }
        return origFocus(islandId, patch);
      };
      window.QW_54_ISLANDS.__landClearanceWrapped = true;
    }

    if (window.QW_54_ISLANDS_OVERLAY_API && !window.QW_54_ISLANDS_OVERLAY_API.__landClearanceWrapped) {
      const origSelect = window.QW_54_ISLANDS_OVERLAY_API.select.bind(window.QW_54_ISLANDS_OVERLAY_API);
      window.QW_54_ISLANDS_OVERLAY_API.select = (islandId) => {
        const decision = evaluateAccess(islandId);
        if (!decision.allowed) {
          recordDenial(decision);
          return;
        }
        return origSelect(islandId);
      };
      window.QW_54_ISLANDS_OVERLAY_API.__landClearanceWrapped = true;
    }

    if (window.QW_54_ISLANDS_RAYCASTER_API && !window.QW_54_ISLANDS_RAYCASTER_API.__landClearanceWrapped) {
      const origRaySelect = window.QW_54_ISLANDS_RAYCASTER_API.select.bind(window.QW_54_ISLANDS_RAYCASTER_API);
      window.QW_54_ISLANDS_RAYCASTER_API.select = (islandId, hitPoint, hitMesh) => {
        const decision = evaluateAccess(islandId);
        if (!decision.allowed) {
          recordDenial(decision);
          return;
        }
        return origRaySelect(islandId, hitPoint, hitMesh);
      };
      window.QW_54_ISLANDS_RAYCASTER_API.__landClearanceWrapped = true;
    }
  }

  function renderClearanceBadge() {
    const auth = window.QW_54_ISLANDS_AUTH_STATE || {};
    const tier = auth.authorized ? getCountryTier(auth.countryOfBirth) : CLEARANCE_TIERS.NO_CLEARANCE;
    const permittedIslands = auth.authorized ? getPermittedIslandsForCountry(auth.countryOfBirth).length : 0;
    const permittedLand = auth.authorized ? getPermittedLandRegionsForCountry(auth.countryOfBirth).length : 0;

    let badge = document.getElementById("qw-54-clearance-badge");
    if (!badge) {
      badge = document.createElement("div");
      badge.id = "qw-54-clearance-badge";
      badge.style.cssText = `
        position: fixed; top: 44px; right: 12px; z-index: 60;
        background: rgba(12, 18, 32, 0.92); border: 1px solid #263859;
        border-radius: 9999px; padding: 4px 11px; font-size: 10px;
        font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
        color: #e2e8f0; box-shadow: 0 8px 20px rgba(0,0,0,0.35);
      `;
      document.body.appendChild(badge);
    }

    badge.innerHTML = auth.authorized
      ? `<span style="color:${tier.badgeColor};font-weight:700;">${tier.tierId}</span> · ${permittedIslands}/54 Isles · ${permittedLand}/6 Land Zones`
      : `<span style="color:#fda4af;font-weight:700;">TIER LOCKED</span> · 0/54 Isles · 0 Land`;
  }

  function initClearance() {
    enforceClearanceOnApis();
    renderClearanceBadge();
    setTimeout(enforceClearanceOnApis, 300);
    setTimeout(enforceClearanceOnApis, 1200);
  }

  window.addEventListener("qw:54-islands-authorized", renderClearanceBadge);
  window.addEventListener("qw:54-islands-auth-revoked", renderClearanceBadge);
  window.addEventListener("qw:54-islands-auth-denied", renderClearanceBadge);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initClearance);
  } else {
    initClearance();
  }

  window.QW_54_CLEARANCE = {
    tiers: CLEARANCE_TIERS,
    countryTierMap: COUNTRY_TIER_MAP,
    landZones: LAND_ZONES,
    getTierForCountry: getCountryTier,
    getPermittedIslands: getPermittedIslandsForCountry,
    getPermittedLandRegions: getPermittedLandRegionsForCountry,
    evaluateAccess,
    getClearanceMatrix,
    printClearanceTable,
    setCountryTier: (countryName, tierId) => {
      if (!CLEARANCE_TIERS[tierId]) return false;
      COUNTRY_TIER_MAP[String(countryName).trim()] = tierId;
      renderClearanceBadge();
      return true;
    },
    getDenials: () => clearanceState.denialHistory.slice(0, 50),
  };
})();