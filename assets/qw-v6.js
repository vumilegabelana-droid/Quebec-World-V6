(function (global) {
  "use strict";

  const QW_META = Object.freeze({
    title: "Quebec World V6",
    entity: "K2026244798",
    release: "v6.0.0-demo1",
    operating_demo: true,
    live_release: false,
    manual_review_required: true,
    DISABLED_NON_SETTLEMENT: true,
    branch: "main",
    routes: {
      home: "./index.html",
      founder: "./index.html#founder",
      qrHash: "./index.html#qr",
      mobile: "./founder-mobile.html",
      stereo: "./smart-tv-multi-transport-stereo.html",
      world3d: "./world-3d.html",
      signin: "./signin.html",
      masterQr: "./master-qr.html",
      scanner: "./qr-scanner.html"
    }
  });

  const STORAGE_KEY = "quebec_world_v6_state";

  function defaultState() {
    return {
      operatorName: "Demo Operator",
      operatorHandle: "@k2026244798-demo",
      role: "Research & Simulation Lead",
      authenticated: true,
      simCredits: 12500,
      researchNodes: 4,
      assembledUnits: 18,
      activeChannel: 1,
      stereoGain: 0.25,
      receiptId: "MFG-RCP-QW6-0001",
      gateCode: "QW6-K2026244798-DEMO1-GATE"
    };
  }

  function loadState() {
    try {
      const raw = global.localStorage?.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      return Object.assign({}, defaultState(), JSON.parse(raw));
    } catch (_err) {
      return defaultState();
    }
  }

  function saveState(nextState) {
    try {
      global.localStorage?.setItem(STORAGE_KEY, JSON.stringify(nextState));
    } catch (_err) {
      // Ignore storage quota or restricted mode errors
    }
    return nextState;
  }

  function resetState() {
    return saveState(defaultState());
  }

  function normalizeBaseUrl(input) {
    const fallback = `${global.location?.origin || ""}${global.location?.pathname || "/"}`.replace(/[^/]*$/, "");
    const raw = (typeof input === "string" && input.trim()) ? input.trim() : fallback;
    return raw.endsWith("/") ? raw : `${raw}/`;
  }

  function buildGatePayload(opts = {}) {
    const routeKey = opts.routeKey || "world3d";
    return {
      entity: QW_META.entity,
      release: QW_META.release,
      operating_demo: true,
      live_release: false,
      manual_review_required: true,
      DISABLED_NON_SETTLEMENT: true,
      piiIncluded: false,
      routeKey,
      route: QW_META.routes[routeKey] || QW_META.routes.world3d,
      landmark: opts.landmark || "LM-AIRPORT",
      vehicleId: opts.vehicleId || "VEH-01",
      rocketId: opts.rocketId || "RKT-01",
      receiptId: opts.receiptId || "MFG-RCP-QW6-0001",
      issuedAt: new Date().toISOString()
    };
  }

  function encodeGateToken(payload) {
    const json = typeof payload === "string" ? payload : JSON.stringify(payload);
    const b64 = btoa(unescape(encodeURIComponent(json)));
    return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function verifyGatePayload(input) {
    try {
      const payload = typeof input === "string" ? JSON.parse(input) : input;
      if (!payload || typeof payload !== "object") {
        return { valid: false, reason: "Payload is not an object" };
      }
      if (payload.entity !== QW_META.entity) {
        return { valid: false, reason: `Entity mismatch (${payload.entity || "missing"})` };
      }
      if (payload.release !== QW_META.release) {
        return { valid: false, reason: `Release mismatch (${payload.release || "missing"})` };
      }
      if (payload.operating_demo !== true || payload.DISABLED_NON_SETTLEMENT !== true) {
        return { valid: false, reason: "Demo non-settlement guardrails missing" };
      }
      return { valid: true, payload };
    } catch (_err) {
      return { valid: false, reason: "Malformed JSON payload" };
    }
  }

  function buildGameLaunchUrl(opts = {}) {
    const routeKey = opts.routeKey || "world3d";
    const baseUrl = normalizeBaseUrl(opts.baseUrl);
    const routePath = (QW_META.routes[routeKey] || "./world-3d.html").replace(/^\.\//, "");
    const payload = opts.payload || buildGatePayload(opts);
    const url = new URL(routePath, baseUrl);
    url.searchParams.set("entity", QW_META.entity);
    url.searchParams.set("release", QW_META.release);
    url.searchParams.set("demo", "1");
    if (payload.landmark) url.searchParams.set("landmark", payload.landmark);
    if (payload.vehicleId) url.searchParams.set("vehicle", payload.vehicleId);
    if (payload.rocketId) url.searchParams.set("rocket", payload.rocketId);
    url.searchParams.set("gate", encodeGateToken(payload));
    return url.toString();
  }

  function buildQrMatrix(seedText, size) {
    const dim = size || 25;
    let hash = 2166136261;
    for (let i = 0; i < seedText.length; i++) {
      hash ^= seedText.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    const matrix = Array.from({ length: dim }, () => Array(dim).fill(false));

    function drawFinder(r0, c0) {
      for (let r = -1; r <= 7; r++) {
        for (let c = -1; c <= 7; c++) {
          const rr = r0 + r;
          const cc = c0 + c;
          if (rr < 0 || rr >= dim || cc < 0 || cc >= dim) continue;
          const onBorder = r === -1 || r === 7 || c === -1 || c === 7;
          const inOuter = r === 0 || r === 6 || c === 0 || c === 6;
          const inInner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          matrix[rr][cc] = !onBorder && (inOuter || inInner);
        }
      }
    }

    drawFinder(0, 0);
    drawFinder(0, dim - 7);
    drawFinder(dim - 7, 0);

    let s = hash >>> 0;
    for (let r = 0; r < dim; r++) {
      for (let c = 0; c < dim; c++) {
        const inFinderZone =
          (r < 8 && c < 8) ||
          (r < 8 && c >= dim - 8) ||
          (r >= dim - 8 && c < 8);
        if (inFinderZone) continue;
        s = (Math.imul(1664525, s) + 1013904223) >>> 0;
        matrix[r][c] = ((s >>> 24) & 1) === 1;
      }
    }

    return matrix;
  }

  function renderQrCanvas(canvas, payloadText) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const matrix = buildQrMatrix(String(payloadText || ""), 25);
    const dim = matrix.length;
    const pad = 16;
    const cell = Math.floor((canvas.width - pad * 2) / dim);
    const total = cell * dim;
    const offset = Math.floor((canvas.width - total) / 2);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#0b1020";
    for (let r = 0; r < dim; r++) {
      for (let c = 0; c < dim; c++) {
        if (matrix[r][c]) {
          ctx.fillRect(offset + c * cell, offset + r * cell, cell, cell);
        }
      }
    }
  }

  function downloadQrPng(canvas, filename) {
    if (!canvas) return;
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = filename || "qw6-master-qr.png";
    a.click();
  }

  global.QWV6 = Object.assign({}, global.QWV6, {
    meta: QW_META,
    loadState,
    saveState,
    resetState,
    normalizeBaseUrl,
    buildGatePayload,
    encodeGateToken,
    verifyGatePayload,
    buildGameLaunchUrl,
    renderQrCanvas,
    downloadQrPng
  });
})(window);