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
})();