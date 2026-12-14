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
})();