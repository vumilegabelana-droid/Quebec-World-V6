/**
 * Quebec World V6 — Live R&D & Google Drive Sync Listener
 * Drop into a <script type="module"> or include before/after your engine bootstrap.
 * Supports WebSocket, EventSource (SSE), BroadcastChannel, and DOM/postMessage events.
 */
(() => {
  if (window.__QW_SYNC_LISTENER_ACTIVE__) return;
  window.__QW_SYNC_LISTENER_ACTIVE__ = true;

  const CONFIG = {
    wsUrl: window.QW_SYNC_WS_URL || null, // e.g. "ws://127.0.0.1:8787/ws/sync"
    sseUrl: window.QW_SYNC_SSE_URL || null, // e.g. "http://127.0.0.1:8787/api/sync/stream"
    channelName: "quebec-world-v6-sync",
    dedupeWindowMs: 1500,
    reconnectBaseMs: 1200,
    reconnectMaxMs: 15000,
    maxRecentEvents: 100,
  };

  // District coordinates aligned with Quebec World V6 layout (Sandton, CBD, Glendale, Jozi, Durban, Pretoria)
  const DISTRICT_COORDS = {
    sandton:  { x: 0,   y: 6, z: 0,   zone: "SANDTON CORE" },
    cbd:      { x: -18, y: 6, z: 12,  zone: "JOZI / CBD" },
    glendale: { x: 20,  y: 6, z: -14, zone: "GLENDALE BAY" },
    jozi:     { x: -14, y: 6, z: -18, zone: "JOZI SOUTH" },
    durban:   { x: 24,  y: 6, z: 18,  zone: "DURBAN PORT" },
    pretoria: { x: 0,   y: 6, z: -26, zone: "PRETORIA BAY" },
  };

  const state = {
    connected: false,
    lastSyncAt: null,
    lastSource: "INIT",
    seenEventIds: new Map(),
    pins: new Map(),       // pinId -> { id, label, trackId, district, position, status, driveFile, updatedAt, mesh }
    rdTracks: new Map(),   // trackId -> record
    driveFiles: new Map(), // driveKey -> record
    recentEvents: [],
    telemetry: {
      fps: null,
      npcs: null,
      fleet: null,
      treasury: null,
      sync: "READY",
    },
  };

  // Expose read-only / inspection state for debugging and dashboards
  window.QW_SYNC_STATE = state;

  function setText(selector, value) {
    if (value === undefined || value === null || value === "") return;
    const el = document.querySelector(selector);
    if (el) el.textContent = String(value);
  }

  function showToast(message, icon = "🔄") {
    if (typeof window.showToast === "function") {
      window.showToast(message, icon);
      return;
    }
    const banner = document.getElementById("toast-banner");
    const textEl = document.getElementById("toast-text");
    const iconEl = document.getElementById("toast-icon");
    if (!banner || !textEl) return;
    if (iconEl) iconEl.textContent = icon;
    textEl.textContent = message;
    banner.classList.remove("opacity-0", "translate-y-3", "pointer-events-none");
    banner.classList.add("opacity-100", "translate-y-0");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      banner.classList.add("opacity-0", "translate-y-3", "pointer-events-none");
      banner.classList.remove("opacity-100", "translate-y-0");
    }, 3600);
  }

  function isDuplicateEvent(evt) {
    const id =
      evt.eventId ||
      evt.id ||
      `${evt.kind || "sync"}:${evt.trackId || evt.fileName || evt.pinId || ""}:${evt.updatedAt || evt.timestamp || ""}`;
    const now = Date.now();

    for (const [key, exp] of state.seenEventIds.entries()) {
      if (exp < now) state.seenEventIds.delete(key);
    }

    if (state.seenEventIds.has(id)) return true;
    state.seenEventIds.set(id, now + CONFIG.dedupeWindowMs);
    return false;
  }

  function resolvePinPosition(payload) {
    if (payload.position && typeof payload.position.x === "number") {
      return {
        x: Number(payload.position.x) || 0,
        y: Number(payload.position.y ?? 6) || 6,
        z: Number(payload.position.z) || 0,
      };
    }
    const key = String(payload.district || payload.zone || "sandton").toLowerCase();
    const matchedKey = Object.keys(DISTRICT_COORDS).find((k) => key.includes(k)) || "sandton";
    const base = DISTRICT_COORDS[matchedKey];
    const hash = Array.from(String(payload.trackId || payload.pinId || payload.fileName || key))
      .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    const offsetX = ((hash % 9) - 4) * 1.4;
    const offsetZ = (((hash >> 3) % 9) - 4) * 1.4;
    return { x: base.x + offsetX, y: base.y, z: base.z + offsetZ };
  }

  /**
   * 1. UPDATE 3D SCENE PINS (Three.js + Banner + Optional Custom Pin Manager)
   */
  function updateScenePin(rawPin) {
    if (!rawPin || (!rawPin.pinId && !rawPin.trackId && !rawPin.fileName && !rawPin.label)) {
      return null;
    }

    const pinId = String(rawPin.pinId || rawPin.trackId || rawPin.fileName);
    const pos = resolvePinPosition(rawPin);
    const prev = state.pins.get(pinId) || {};

    const pinRecord = {
      ...prev,
      id: pinId,
      pinId,
      trackId: rawPin.trackId || prev.trackId || null,
      label: rawPin.label || rawPin.title || rawPin.fileName || rawPin.trackId || pinId,
      district: rawPin.district || rawPin.zone || prev.district || "SANDTON CORE",
      status: rawPin.status || rawPin.stage || prev.status || "SYNCED",
      driveFile: rawPin.driveFile || rawPin.fileName || prev.driveFile || null,
      position: pos,
      updatedAt: rawPin.updatedAt || new Date().toISOString(),
    };

    // Delegate to custom scene pin helper if present on window
    if (window.QW_SCENE_PINS && typeof window.QW_SCENE_PINS.upsertPin === "function") {
      window.QW_SCENE_PINS.upsertPin(pinRecord);
    } else if (window.THREE && (window.scene || window.QW_ENGINE?.scene)) {
      const THREE = window.THREE;
      const scene = window.scene || window.QW_ENGINE.scene;
      let mesh = prev.mesh;

      if (!mesh) {
        const geom = new THREE.OctahedronGeometry(1.15, 0);
        const mat = new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0284c7,
          emissiveIntensity: 0.55,
          roughness: 0.25,
          metalness: 0.6,
        });
        mesh = new THREE.Mesh(geom, mat);
        mesh.name = `qw-pin-${pinId}`;
        mesh.userData = { pinId, trackId: pinRecord.trackId };
        scene.add(mesh);
      }

      mesh.position.set(pos.x, pos.y, pos.z);
      const isComplete = String(pinRecord.status).toUpperCase().includes("COMPLETE") ||
                         String(pinRecord.status).toUpperCase().includes("PASS");
      mesh.material.color.setHex(isComplete ? 0x10b981 : 0xf59e0b);
      mesh.material.emissive.setHex(isComplete ? 0x059669 : 0xd97706);
      pinRecord.mesh = mesh;
    }

    state.pins.set(pinId, pinRecord);

    // Update HUD 3D Register Pin Active banner
    const banner = document.getElementById("scene-pin-banner");
    if (banner) banner.classList.remove("hidden");
    setText(
      "#scene-pin-label",
      `${pinRecord.label} • ${pinRecord.district} (${pinRecord.status})`
    );

    window.dispatchEvent(new CustomEvent("qw:pin-updated", { detail: pinRecord }));
    return pinRecord;
  }

  /**
   * 2. UPDATE TELEMETRY STRIP & ENGINE METRICS
   */
  function updateTelemetry(tel = {}, source = "SYNC") {
    const next = {
      fps: tel.fps ?? state.telemetry.fps,
      npcs: tel.npcs ?? tel.npcCount ?? state.telemetry.npcs,
      fleet: tel.fleet ?? tel.fleetCount ?? state.telemetry.fleet,
      treasury: tel.treasury ?? tel.treasuryFormatted ?? state.telemetry.treasury,
      sync: tel.sync || (source === "DRIVE" ? "DRIVE SYNC" : "LIVE R&D"),
    };

    state.telemetry = next;
    state.lastSyncAt = new Date().toISOString();
    state.lastSource = source;

    if (next.fps !== null) setText("#tel-fps", Math.round(Number(next.fps) || next.fps));
    if (next.npcs !== null) setText("#tel-npcs", next.npcs);
    if (next.fleet !== null) setText("#tel-fleet", next.fleet);
    if (next.treasury !== null) {
      setText(
        "#tel-treasury",
        typeof next.treasury === "number"
          ? `R ${(next.treasury / 1e6).toFixed(1)}M`
          : next.treasury
      );
    }
    setText("#tel-sync", next.sync);

    if (window.QW_ENGINE && typeof window.QW_ENGINE.applyTelemetry === "function") {
      window.QW_ENGINE.applyTelemetry(next);
    }

    window.dispatchEvent(new CustomEvent("qw:telemetry-updated", { detail: next }));
  }

  /**
   * 3. UPDATE R&D TRACKER (QW-V6-RD11..RD19, TRL/BRL/MRL GATES, MFGR RECEIPTS, DRIVE FILES)
   */
  function updateRdTracker(payload = {}) {
    const trackId = payload.trackId || payload.rdId || payload.code || null;
    const driveFile = payload.driveFile || payload.fileName || payload.title || null;
    const updatedAt = payload.updatedAt || payload.modifiedTime || new Date().toISOString();

    let updatedTrack = null;
    if (trackId) {
      const existing = state.rdTracks.get(trackId) || {
        trackId,
        title: payload.title || trackId,
        trl: null,
        brl: null,
        mrl: null,
        progress: 0,
        status: "ACTIVE",
        receipts: [],
      };

      const receipts = Array.isArray(existing.receipts) ? [...existing.receipts] : [];
      if (payload.receiptId || payload.mfgReceipt) {
        const rCode = payload.receiptId || payload.mfgReceipt;
        if (!receipts.includes(rCode)) receipts.push(rCode);
      }

      updatedTrack = {
        ...existing,
        title: payload.title || existing.title,
        trl: payload.trl ?? existing.trl,
        brl: payload.brl ?? existing.brl,
        mrl: payload.mrl ?? existing.mrl,
        progress:
          typeof payload.progress === "number"
            ? Math.max(0, Math.min(100, payload.progress))
            : existing.progress,
        status: payload.status || payload.gateStatus || existing.status,
        district: payload.district || existing.district || "SANDTON CORE",
        driveFile: driveFile || existing.driveFile || null,
        receipts,
        updatedAt,
      };

      state.rdTracks.set(trackId, updatedTrack);
    }

    if (driveFile) {
      const driveKey = payload.drivePath || driveFile;
      state.driveFiles.set(driveKey, {
        fileName: driveFile,
        folder: payload.folder || payload.driveFolder || "02_RD_AND_DRIVE_SYNC",
        trackId: trackId || payload.linkedTrackId || null,
        action: payload.action || payload.changeType || "UPDATED",
        version: payload.version || null,
        updatedAt,
      });
    }

    // Optional hooks for existing R&D tracker UI components
    if (window.QW_RD_TRACKER) {
      if (updatedTrack && typeof window.QW_RD_TRACKER.upsertTrack === "function") {
        window.QW_RD_TRACKER.upsertTrack(updatedTrack);
      }
      if (typeof window.QW_RD_TRACKER.render === "function") {
        window.QW_RD_TRACKER.render({
          tracks: Array.from(state.rdTracks.values()),
          driveFiles: Array.from(state.driveFiles.values()),
          latestEvent: payload,
        });
      }
    }

    // Optional DOM data-attribute sync for any rendered R&D cards on the page
    if (trackId) {
      const card = document.querySelector(`[data-rd-track="${CSS.escape(trackId)}"]`);
      if (card && updatedTrack) {
        card.setAttribute("data-rd-status", updatedTrack.status);
        card.setAttribute("data-rd-progress", String(updatedTrack.progress));
        const statusSlot = card.querySelector("[data-rd-field='status']");
        const progSlot = card.querySelector("[data-rd-field='progress']");
        const gateSlot = card.querySelector("[data-rd-field='gates']");
        if (statusSlot) statusSlot.textContent = updatedTrack.status;
        if (progSlot) progSlot.textContent = `${updatedTrack.progress}%`;
        if (gateSlot && (updatedTrack.trl || updatedTrack.brl || updatedTrack.mrl)) {
          gateSlot.textContent = `TRL ${updatedTrack.trl ?? "-"} | BRL ${updatedTrack.brl ?? "-"} | MRL ${updatedTrack.mrl ?? "-"}`;
        }
      }
    }

    window.dispatchEvent(
      new CustomEvent("qw:rd-tracker-updated", {
        detail: {
          track: updatedTrack,
          driveFile: driveFile ? state.driveFiles.get(payload.drivePath || driveFile) : null,
          raw: payload,
        },
      })
    );

    return updatedTrack;
  }

  /**
   * MASTER EVENT DISPATCHER
   * Accepts normalized or raw payloads from WebSocket, SSE, BroadcastChannel, or postMessage.
   */
  function handleIncomingSyncEvent(rawData, transport = "LOCAL") {
    let payload = rawData;
    if (typeof payload === "string") {
      try {
        payload = JSON.parse(payload);
      } catch {
        return;
      }
    }
    if (!payload || typeof payload !== "object") return;

    // Unwrap envelope formats like { type: "drive_sync", data: { ... } }
    const envelopeType = payload.type || payload.event || payload.kind || "sync";
    const data = payload.data && typeof payload.data === "object"
      ? { ...payload.data, kind: payload.data.kind || envelopeType }
      : { ...payload, kind: envelopeType };

    if (isDuplicateEvent(data)) return;

    const isDrive =
      String(data.kind).toLowerCase().includes("drive") ||
      Boolean(data.fileName || data.driveFile || data.driveFolder);
    const sourceLabel = isDrive ? "DRIVE" : "R&D";

    state.recentEvents.unshift({
      ...data,
      transport,
      source: sourceLabel,
      receivedAt: new Date().toISOString(),
    });
    if (state.recentEvents.length > CONFIG.maxRecentEvents) {
      state.recentEvents.length = CONFIG.maxRecentEvents;
    }

    // 1. Telemetry update
    if (data.telemetry || data.fps !== undefined || data.npcs !== undefined || data.treasury !== undefined) {
      updateTelemetry(data.telemetry || data, sourceLabel);
    } else {
      updateTelemetry({ sync: isDrive ? "DRIVE SYNCED" : "R&D UPDATED" }, sourceLabel);
    }

    // 2. R&D Tracker & Drive registry update
    const updatedTrack = updateRdTracker(data);

    // 3. 3D Scene Pin update (uses explicit pin payload or derives from R&D/Drive event)
    const pinInput = data.pin || {
      pinId: data.pinId || data.trackId || data.fileName,
      trackId: data.trackId || updatedTrack?.trackId,
      fileName: data.fileName || data.driveFile,
      label:
        data.pinLabel ||
        (updatedTrack ? `${updatedTrack.trackId}: ${updatedTrack.title}` : null) ||
        data.fileName ||
        data.title,
      district: data.district || data.zone || updatedTrack?.district || "SANDTON CORE",
      status: data.status || updatedTrack?.status || (isDrive ? "DRIVE SYNCED" : "UPDATED"),
      position: data.position,
      updatedAt: data.updatedAt,
    };
    updateScenePin(pinInput);

    // 4. User feedback toast
    const summaryLabel =
      data.trackId || data.fileName || data.label || data.title || envelopeType;
    showToast(
      `[${sourceLabel}/${transport}] Synced: ${summaryLabel}`,
      isDrive ? "📁" : "🧪"
    );
  }

  // Clear pin button support if present in DOM
  const clearPinBtn = document.getElementById("btn-clear-pin");
  if (clearPinBtn) {
    clearPinBtn.addEventListener("click", () => {
      const banner = document.getElementById("scene-pin-banner");
      if (banner) banner.classList.add("hidden");
      window.dispatchEvent(new CustomEvent("qw:pin-cleared"));
    });
  }

  /**
   * TRANSPORT 1: BroadcastChannel (cross-tab sync between dashboards, consoles & testbeds)
   */
  let bc = null;
  if ("BroadcastChannel" in window) {
    bc = new BroadcastChannel(CONFIG.channelName);
    bc.onmessage = (msg) => handleIncomingSyncEvent(msg.data, "BROADCAST");
  }

  /**
   * TRANSPORT 2: window.postMessage & CustomEvent ("qw:sync-event")
   */
  window.addEventListener("message", (event) => {
    if (!event || !event.data) return;
    const d = event.data;
    if (
      d.source === "QW_SYNC" ||
      d.type === "QW_RD_SYNC" ||
      d.type === "QW_DRIVE_SYNC" ||
      d.kind === "rd_sync" ||
      d.kind === "drive_sync"
    ) {
      handleIncomingSyncEvent(d, "POSTMESSAGE");
    }
  });

  window.addEventListener("qw:sync-event", (event) => {
    handleIncomingSyncEvent(event.detail, "DOM_EVENT");
  });

  /**
   * TRANSPORT 3: WebSocket with exponential backoff reconnect
   */
  let ws = null;
  let wsAttempts = 0;
  let wsReconnectTimer = null;

  function connectWebSocket(url) {
    if (!url) return;
    clearTimeout(wsReconnectTimer);
    try {
      ws = new WebSocket(url);
      ws.onopen = () => {
        wsAttempts = 0;
        state.connected = true;
        updateTelemetry({ sync: "WS LIVE" }, "R&D");
      };
      ws.onmessage = (ev) => handleIncomingSyncEvent(ev.data, "WS");
      ws.onclose = () => {
        state.connected = false;
        const delay = Math.min(
          CONFIG.reconnectMaxMs,
          CONFIG.reconnectBaseMs * Math.pow(1.6, wsAttempts++)
        );
        updateTelemetry({ sync: "WS RETRY" }, "R&D");
        wsReconnectTimer = setTimeout(() => connectWebSocket(url), delay);
      };
      ws.onerror = () => {
        state.connected = false;
      };
    } catch {
      // Ignore invalid or blocked local socket in offline demo mode
    }
  }

  /**
   * TRANSPORT 4: Server-Sent Events (SSE) stream
   */
  let sse = null;
  function connectSse(url) {
    if (!url || !("EventSource" in window)) return;
    try {
      sse = new EventSource(url);
      sse.onopen = () => {
        state.connected = true;
        updateTelemetry({ sync: "SSE LIVE" }, "DRIVE");
      };
      sse.onmessage = (ev) => handleIncomingSyncEvent(ev.data, "SSE");
      for (const namedEvt of ["rd_sync", "drive_sync", "telemetry", "pin_update"]) {
        sse.addEventListener(namedEvt, (ev) => handleIncomingSyncEvent(ev.data, "SSE"));
      }
      sse.onerror = () => {
        state.connected = false;
      };
    } catch {
      // Ignore if endpoint is not active
    }
  }

  if (CONFIG.wsUrl) connectWebSocket(CONFIG.wsUrl);
  if (CONFIG.sseUrl) connectSse(CONFIG.sseUrl);

  // Public helper API for manual wiring, gateway hooks, or console testing
  window.QW_SYNC = {
    emit: (payload, transport = "API") => handleIncomingSyncEvent(payload, transport),
    connectWs: (url) => {
      CONFIG.wsUrl = url;
      connectWebSocket(url);
    },
    connectSse: (url) => {
      CONFIG.sseUrl = url;
      connectSse(url);
    },
    getState: () => ({
      connected: state.connected,
      lastSyncAt: state.lastSyncAt,
      lastSource: state.lastSource,
      telemetry: { ...state.telemetry },
      pinsCount: state.pins.size,
      tracksCount: state.rdTracks.size,
      driveFilesCount: state.driveFiles.size,
      recentEvents: state.recentEvents.slice(0, 20),
    }),
    destroy: () => {
      clearTimeout(wsReconnectTimer);
      if (ws) ws.close();
      if (sse) sse.close();
      if (bc) bc.close();
      window.__QW_SYNC_LISTENER_ACTIVE__ = false;
    },
  };
})();