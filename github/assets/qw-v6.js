(function (global) {
  "use strict";

  const QW_META = Object.freeze({
    title: "Quebec World V6",
    entity: "K2026244798",
    release: "v6.0.0-demo1",
    operating_demo: true,
    DISABLED_NON_SETTLEMENT: true,
    branch: "main",
    defaultPagesOrigin: "https://vumilegabelana.github.io",
    routes: {
      world3d: "world-3d.html",
      home: "index.html#home",
      founder: "index.html#founder",
      qrHash: "index.html#qr",
      stereo: "smart-tv-multi-transport-stereo.html",
      signin: "signin.html",
      masterQr: "master-qr.html",
      scanner: "qr-scanner.html"
    }
  });

  const STORAGE_KEY = "quebec_world_v6_state";

  function detectDefaultBaseUrl() {
    try {
      const loc = global.location;
      if (loc && (loc.protocol === "https:" || loc.protocol === "http:") && loc.hostname !== "localhost" && loc.hostname !== "127.0.0.1") {
        const dir = loc.pathname.replace(/\/[^/]*$/, "/");
        return loc.origin + dir;
      }
    } catch (_err) {
      // Fallback below
    }
    return QW_META.defaultPagesOrigin + "/";
  }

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
      gateCode: "QW6-K2026244798-DEMO1-GATE",
      selectedRouteKey: "world3d",
      pagesBaseUrl: detectDefaultBaseUrl()
    };
  }

  function loadState() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return Object.assign({}, defaultState(), parsed);
    } catch (_err) {
      return defaultState();
    }
  }

  function saveState(nextState) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    } catch (_err) {
      // Ignore storage quota or restricted mode errors
    }
    return nextState;
  }

  function resetState() {
    return saveState(defaultState());
  }

  function normalizeBaseUrl(urlInput) {
    let clean = (urlInput || "").trim();
    if (!clean) clean = detectDefaultBaseUrl();
    if (!/^https?:\/\//i.test(clean)) clean = "https://" + clean;
    if (!clean.endsWith("/")) clean += "/";
    return clean;
  }

  // Builds a direct, camera-clickable GitHub Pages URL for clients to launch the game
  function buildGameLaunchUrl(state, routeKey) {
    const activeState = state || loadState();
    const key = routeKey || activeState.selectedRouteKey || "world3d";
    const relPath = QW_META.routes[key] || QW_META.routes.world3d;
    const base = normalizeBaseUrl(activeState.pagesBaseUrl);

    const hashIdx = relPath.indexOf("#");
    const pagePart = hashIdx >= 0 ? relPath.slice(0, hashIdx) : relPath;
    const hashPart = hashIdx >= 0 ? relPath.slice(hashIdx) : "";

    const url = new URL(pagePart, base);
    url.searchParams.set("entity", QW_META.entity);
    url.searchParams.set("release", QW_META.release);
    url.searchParams.set("gate", activeState.gateCode);
    url.searchParams.set("demo", "1");
    return url.toString() + hashPart;
  }

  function buildGatePayload(state, routeKey) {
    const activeState = state || loadState();
    const key = routeKey || activeState.selectedRouteKey || "world3d";
    return {
      entity: QW_META.entity,
      release: QW_META.release,
      branch: QW_META.branch,
      operating_demo: QW_META.operating_demo,
      DISABLED_NON_SETTLEMENT: QW_META.DISABLED_NON_SETTLEMENT,
      routeKey: key,
      launchUrl: buildGameLaunchUrl(activeState, key),
      gateCode: activeState.gateCode,
      operator: activeState.operatorHandle
    };
  }

  // Accepts either a scanned GitHub Pages URL (?entity=...&gate=...) OR raw JSON
  function verifyGatePayload(rawInput) {
    const text = (rawInput || "").trim();
    if (!text) {
      return { valid: false, error: "Empty QR payload" };
    }

    if (/^https?:\/\//i.test(text)) {
      try {
        const u = new URL(text);
        const entity = u.searchParams.get("entity");
        const release = u.searchParams.get("release");
        const gateCode = u.searchParams.get("gate");
        const valid = entity === QW_META.entity && Boolean(gateCode);
        return {
          valid,
          mode: "url",
          parsed: {
            entity: entity || "UNKNOWN",
            release: release || QW_META.release,
            operating_demo: true,
            DISABLED_NON_SETTLEMENT: true,
            gateCode: gateCode || "",
            route: u.pathname + u.hash,
            launchUrl: text
          },
          error: valid ? null : "URL is missing valid entity=K2026244798 or gate token"
        };
      } catch (_err) {
        return { valid: false, error: "Malformed URL in QR code" };
      }
    }

    try {
      const parsed = JSON.parse(text);
      const valid = Boolean(
        parsed.entity === QW_META.entity &&
        parsed.release === QW_META.release &&
        parsed.operating_demo === true &&
        parsed.DISABLED_NON_SETTLEMENT === true
      );
      return {
        valid,
        mode: "json",
        parsed,
        error: valid ? null : "Missing or mismatched V6 demo/settlement flags"
      };
    } catch (err) {
      return {
        valid: false,
        error: err && err.message ? err.message : "Invalid QR format"
      };
    }
  }

  // Uses qrcode-generator (window.qrcode) to render a real scannable QR code
  function renderQrCanvas(canvas, textToEncode) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (typeof global.qrcode !== "function") {
      ctx.fillStyle = "#0b1020";
      ctx.font = "13px sans-serif";
      ctx.fillText("QR library loading...", 20, canvas.height / 2);
      return;
    }

    const qr = global.qrcode(0, "M");
    qr.addData(textToEncode);
    qr.make();

    const count = qr.getModuleCount();
    const quietZone = 4;
    const totalModules = count + quietZone * 2;
    const cell = Math.floor(Math.min(canvas.width, canvas.height) / totalModules);
    const offset = Math.floor((canvas.width - cell * totalModules) / 2);

    ctx.fillStyle = "#0b1020";
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (qr.isDark(r, c)) {
          ctx.fillRect(
            offset + (c + quietZone) * cell,
            offset + (r + quietZone) * cell,
            cell,
            cell
          );
        }
      }
    }
  }

  function downloadQrPng(canvas, filename) {
    if (!canvas) return;
    const link = global.document.createElement("a");
    link.download = filename || "quebec-world-v6-game-qr.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  // Automatically activates the client's QR gate pass when opening ?gate=... on GitHub Pages
  function consumeUrlGatePass() {
    try {
      const params = new URLSearchParams(global.location.search);
      const gate = params.get("gate");
      const entity = params.get("entity");
      if (gate && (!entity || entity === QW_META.entity)) {
        const state = loadState();
        state.gateCode = gate;
        state.authenticated = true;
        saveState(state);
        return { unlocked: true, gateCode: gate };
      }
    } catch (_err) {
      // Ignore
    }
    return { unlocked: false };
  }

  global.QWV6 = {
    meta: QW_META,
    loadState,
    saveState,
    resetState,
    normalizeBaseUrl,
    buildGameLaunchUrl,
    buildGatePayload,
    verifyGatePayload,
    renderQrCanvas,
    downloadQrPng,
    consumeUrlGatePass
  };
})(window);