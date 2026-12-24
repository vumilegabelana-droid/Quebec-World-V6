/* Quebec World V6 — Shared State, Guardrails & QR Helper (assets/qw-v6.js) */
(function (global) {
  "use strict";

  const STORAGE_KEY = "qw6_v6_demo_state";
  const USER_KEY = "qw6_enrolled_user";

  const GUARDRAILS = Object.freeze({
    entity: "K2026244798",
    release: "v6.0.0-demo1",
    branch: "main",
    operating_demo: true,
    live_release: false,
    manual_review_required: true,
    DISABLED_NON_SETTLEMENT: true,
    piiIncluded: false,
    islandCount: 54,
    buildingsPerIsland: 90,
    totalBuildings: 54 * 90,
    worldSpan: 2550
  });

  const DEFAULT_STATE = Object.freeze({
    activeChannel: 1,
    stereoGain: 0.24,
    page: 1,
    islandId: "ISL-01",
    vehicle: "SEDAN",
    rocket: "RKT-01",
    callsign: "V6-SCOUT",
    skyMode: "DAY",
    annexesVisible: true
  });

  const ROUTE_PATHS = Object.freeze({
    home: "./index.html#home",
    founder: "./founder-mobile.html",
    qr: "./master-qr.html",
    scanner: "./qr-scanner.html",
    world3d: "./world-3d.html",
    stereo: "./smart-tv-multi-transport-stereo.html",
    signin: "./signin.html"
  });

  const memoryFallback = new Map();

  function readStorage(key) {
    try {
      return global.localStorage.getItem(key);
    } catch (_) {
      return memoryFallback.get(key) || null;
    }
  }

  function writeStorage(key, value) {
    try {
      global.localStorage.setItem(key, value);
    } catch (_) {
      memoryFallback.set(key, value);
    }
  }

  function fnv1a32Hex(value) {
    const str = typeof value === "string" ? value : JSON.stringify(value ?? "");
    let hash = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      hash ^= str.charCodeAt(i);
      hash = Math.imul(hash, 0x01000193) >>> 0;
    }
    return hash.toString(16).padStart(8, "0");
  }

  function loadState() {
    const raw = readStorage(STORAGE_KEY);
    if (!raw) return Object.assign({}, DEFAULT_STATE);
    try {
      const parsed = JSON.parse(raw);
      return Object.assign({}, DEFAULT_STATE, parsed && typeof parsed === "object" ? parsed : {});
    } catch (_) {
      return Object.assign({}, DEFAULT_STATE);
    }
  }

  function saveState(nextState) {
    const merged = Object.assign({}, loadState(), nextState && typeof nextState === "object" ? nextState : {});
    merged.activeChannel = [1, 2, 3].includes(Number(merged.activeChannel)) ? Number(merged.activeChannel) : 1;
    merged.stereoGain = Math.max(0, Math.min(0.6, Number(merged.stereoGain ?? DEFAULT_STATE.stereoGain) || 0));
    merged.page = Math.max(1, Math.min(30, Number(merged.page ?? DEFAULT_STATE.page) || 1));
    merged.callsign = String(merged.callsign || DEFAULT_STATE.callsign).trim().slice(0, 24) || DEFAULT_STATE.callsign;
    writeStorage(STORAGE_KEY, JSON.stringify(merged));
    return merged;
  }

  function loadUserPass() {
    const raw = readStorage(USER_KEY);
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : null;
    } catch (_) {
      return null;
    }
  }

  function saveUserPass(user) {
    const safeHandle = String(user?.handle || "@scout")
      .trim()
      .replace(/[^a-zA-Z0-9_@-]/g, "")
      .slice(0, 24);
    const record = {
      callsign: String(user?.callsign || "V6-SCOUT").trim().slice(0, 24) || "V6-SCOUT",
      handle: safeHandle.startsWith("@") ? safeHandle : `@${safeHandle || "scout"}`,
      islandId: String(user?.islandId || "ISL-01"),
      vehicle: String(user?.vehicle || "SEDAN"),
      page: Math.max(1, Math.min(30, Number(user?.page || 1))),
      entity: GUARDRAILS.entity,
      release: GUARDRAILS.release,
      operating_demo: true,
      DISABLED_NON_SETTLEMENT: true,
      piiIncluded: false
    };
    writeStorage(USER_KEY, JSON.stringify(record));
    return record;
  }

  function buildGatePayload(pageNumOrOpts, islandIdArg, extraArg) {
    const opts =
      typeof pageNumOrOpts === "object" && pageNumOrOpts !== null
        ? pageNumOrOpts
        : Object.assign({ page: pageNumOrOpts, islandId: islandIdArg }, extraArg || {});

    const state = loadState();
    const unsigned = {
      entity: GUARDRAILS.entity,
      release: GUARDRAILS.release,
      operating_demo: GUARDRAILS.operating_demo,
      DISABLED_NON_SETTLEMENT: GUARDRAILS.DISABLED_NON_SETTLEMENT,
      piiIncluded: GUARDRAILS.piiIncluded,
      routeKey: opts.routeKey || "world3d",
      page: Math.max(1, Math.min(30, Number(opts.page ?? state.page ?? 1))),
      islandId: String(opts.islandId || state.islandId || "ISL-01"),
      vehicle: String(opts.vehicle || state.vehicle || "SEDAN"),
      callsign: String(opts.callsign || state.callsign || "V6-SCOUT").slice