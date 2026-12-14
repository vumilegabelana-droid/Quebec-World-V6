(function (global) {
  "use strict";

  const FALLBACK_META = Object.freeze({
    entity: "K2026244798",
    release: "v6.0.0-demo1",
    defaultPagesOrigin: "https://vumilegabelana.github.io",
    defaultGateCode: "QW6-K2026244798-DEMO1-GATE",
    defaultRouteKey: "world3d",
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

  const DEFAULT_OPTS = Object.freeze({
    padding: 16,
    quietZoneModules: 4,
    bgColor: "#ffffff",
    fgColor: "#0b1020",
    fallbackDim: 25,
    typeNumber: 0,
    errorCorrection: "M"
  });

  function getQwv6() {
    return global.QWV6 || null;
  }

  function getMeta() {
    const qwv6 = getQwv6();
    return (qwv6 && qwv6.meta) || FALLBACK_META;
  }

  function detectDefaultBaseUrlFallback() {
    const meta = getMeta();
    const fallbackOrigin = meta.defaultPagesOrigin || FALLBACK_META.defaultPagesOrigin;
    try {
      const loc = global.location;
      if (
        loc &&
        (loc.protocol === "https:" || loc.protocol === "http:") &&
        loc.hostname !== "localhost" &&
        loc.hostname !== "127.0.0.1"
      ) {
        const dir = loc.pathname.replace(/\/[^/]*$/, "/");
        return loc.origin + dir;
      }
    } catch (_err) {
      // Fall back to default GitHub Pages origin
    }
    return String(fallbackOrigin).replace(/\/+$/, "") + "/";
  }

  function normalizeBaseUrlFallback(urlInput) {
    let clean = String(urlInput || "").trim();
    if (!clean) {
      clean = detectDefaultBaseUrlFallback();
    }
    if (!/^https?:\/\//i.test(clean)) {
      clean = "https://" + clean;
    }
    if (!clean.endsWith("/")) {
      clean += "/";
    }
    return clean;
  }

  function buildGameLaunchUrlFallback(state, routeKey) {
    const qwv6 = getQwv6();
    const meta = getMeta();
    const routes = meta.routes || FALLBACK_META.routes;

    let activeState = state;
    if (!activeState && qwv6 && typeof qwv6.loadState === "function") {
      activeState = qwv6.loadState();
    }
    activeState = activeState || {};

    const key = routeKey || activeState.selectedRouteKey || FALLBACK_META.defaultRouteKey;
    const relPath = routes[key] || routes.world3d || FALLBACK_META.routes.world3d;
    const base = normalizeBaseUrl(activeState.pagesBaseUrl);

    const hashIdx = relPath.indexOf("#");
    const pagePart = hashIdx >= 0 ? relPath.slice(0, hashIdx) : relPath;
    const hashPart = hashIdx >= 0 ? relPath.slice(hashIdx) : "";

    const url = new URL(pagePart, base);
    url.searchParams.set("entity", meta.entity || FALLBACK_META.entity);
    url.searchParams.set("release", meta.release || FALLBACK_META.release);
    url.searchParams.set(
      "gate",
      activeState.gateCode || FALLBACK_META.defaultGateCode
    );
    url.searchParams.set("demo", "1");

    return url.toString() + hashPart;
  }

  function normalizeBaseUrl(urlInput) {
    const qwv6 = getQwv6();
    if (qwv6 && typeof qwv6.normalizeBaseUrl === "function") {
      return qwv6.normalizeBaseUrl(urlInput);
    }
    return normalizeBaseUrlFallback(urlInput);
  }

  function buildGameLaunchUrl(state, routeKey) {
    const qwv6 = getQwv6();
    if (qwv6 && typeof qwv6.buildGameLaunchUrl === "function") {
      return qwv6.buildGameLaunchUrl(state, routeKey);
    }
    return buildGameLaunchUrlFallback(state, routeKey);
  }

  function buildLibraryMatrix(payloadText, opts) {
    if (typeof global.qrcode !== "function") return null;
    try {
      const qr = global.qrcode(opts.typeNumber, opts.errorCorrection);
      qr.addData(String(payloadText || ""));
      qr.make();
      const count = qr.getModuleCount();
      return Array.from({ length: count }, (_, r) =>
        Array.from({ length: count }, (_, c) => Boolean(qr.isDark(r, c)))
      );
    } catch (_err) {
      return null;
    }
  }

  function buildFallbackMatrix(seedText, dim) {
    const size = dim || DEFAULT_OPTS.fallbackDim;
    const text = String(seedText || "");
    let hash = 2166136261;
    for (let i = 0; i < text.length; i++) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    const matrix = Array.from({ length: size }, () => Array(size).fill(false));

    function drawFinder(r0, c0) {
      for (let r = -1; r <= 7; r++) {
        for (let c = -1; c <= 7; c++) {
          const rr = r0 + r;
          const cc = c0 + c;
          if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
          const onBorder = r === -1 || r === 7 || c === -1 || c === 7;
          const inOuter = r === 0 || r === 6 || c === 0 || c === 6;
          const inInner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          matrix[rr][cc] = !onBorder && (inOuter || inInner);
        }
      }
    }

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    let s = hash >>> 0;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const inFinderZone =
          (r < 8 && c < 8) ||
          (r < 8 && c >= size - 8) ||
          (r >= size - 8 && c < 8);
        if (inFinderZone) continue;
        s = (Math.imul(1664525, s) + 1013904223) >>> 0;
        matrix[r][c] = ((s >>> 24) & 1) === 1;
      }
    }

    return matrix;
  }

  function renderQrCanvas(canvas, payloadText, userOpts) {
    if (!canvas) return null;
    const opts = Object.assign({}, DEFAULT_OPTS, userOpts || {});
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    const libMatrix = buildLibraryMatrix(payloadText, opts);
    const matrix = libMatrix || buildFallbackMatrix(payloadText, opts.fallbackDim);
    const usedFallback = !libMatrix;
    const dim = matrix.length;
    const quiet = usedFallback ? 0 : opts.quietZoneModules;
    const totalModules = dim + quiet * 2;

    const width = canvas.width;
    const height = canvas.height;
    const usable = Math.max(1, Math.min(width, height) - opts.padding * 2);
    const cell = Math.max(1, Math.floor(usable / totalModules));
    const total = cell * totalModules;
    const offsetX = Math.floor((width - total) / 2);
    const offsetY = Math.floor((height - total) / 2);

    ctx.fillStyle = opts.bgColor;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = opts.fgColor;
    for (let r = 0; r < dim; r++) {
      for (let c = 0; c < dim; c++) {
        if (matrix[r][c]) {
          ctx.fillRect(
            offsetX + (c + quiet) * cell,
            offsetY + (r + quiet) * cell,
            cell,
            cell
          );
        }
      }
    }

    return { dim, cell, total, usedFallback };
  }

  function downloadQrPng(canvas, filename) {
    if (!canvas || !global.document || !global.document.body) return;
    const link = global.document.createElement("a");
    link.download = filename || "quebec-world-v6-game-qr.png";
    link.href = canvas.toDataURL("image/png");
    global.document.body.appendChild(link);
    link.click();
    global.document.body.removeChild(link);
  }

  const existing = getQwv6() || {};
  global.QWV6 = Object.assign({}, existing, {
    normalizeBaseUrl: existing.normalizeBaseUrl || normalizeBaseUrlFallback,
    buildGameLaunchUrl: existing.buildGameLaunchUrl || buildGameLaunchUrlFallback,
    renderQrCanvas,
    downloadQrPng
  });
})(window);