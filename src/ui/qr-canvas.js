import { QW6_GUARDRAILS } from "../config/guardrails.js";
import { getDistrictByIdOrName } from "../config/districts.js";
import {
  QW6_VEHICLES,
  QW6_ROCKETS,
  QW6_MANUFACTURING_RECEIPT
} from "../config/fleet-and-space.js";
import { fnv1a32Hex } from "../session/audit-chain.js";

const DEFAULT_BASE_URL = "https://vumilegabelana.github.io/";

const ROUTE_PATHS = Object.freeze({
  home: "./index.html#home",
  founder: "./index.html#founder",
  qr: "./index.html#qr",
  world3d: "./world-3d.html",
  unifiedWorld: "./unified-world.html",
  unifiedDashboard: "./unified-dashboard.html",
  masterQr: "./master-qr.html",
  scanner: "./qr-scanner.html",
  stereo: "./smart-tv-multi-transport-stereo.html",
  signin: "./signin.html"
});

export function normalizeBaseUrl(urlInput) {
  const existing = globalThis.window?.QWV6?.normalizeBaseUrl;
  if (typeof existing === "function") {
    return existing(urlInput);
  }

  let raw = typeof urlInput === "string" ? urlInput.trim() : "";
  if (!raw) {
    const loc = globalThis.window?.location;
    if (loc && loc.origin && !/localhost|127\.0\.0\.1/i.test(loc.hostname)) {
      const basePath = loc.pathname.endsWith("/")
        ? loc.pathname
        : loc.pathname.replace(/[^/]+$/, "");
      raw = `${loc.origin}${basePath || "/"}`;
    } else {
      raw = DEFAULT_BASE_URL;
    }
  }

  if (!/^https?:\/\//i.test(raw)) {
    raw = `https://${raw.replace(/^\/+/, "")}`;
  }

  return raw.endsWith("/") ? raw : `${raw}/`;
}

export function buildGatePayload(options = {}) {
  const existing = globalThis.window?.QWV6?.buildGatePayload;
  if (typeof existing === "function" && !options.forceV6Map) {
    return existing(options);
  }

  const district = getDistrictByIdOrName(options.landmark || options.district || "LM-JOZI");
  const vehicle =
    QW6_VEHICLES.find((v) => v.id === (options.vehicleId || options.vehicle)) || QW6_VEHICLES[0];
  const rocket =
    QW6_ROCKETS.find((r) => r.id === (options.rocketId || options.rocket)) || QW6_ROCKETS[0];
  const receiptId = options.receiptId || QW6_MANUFACTURING_RECEIPT.receiptId;
  const routeKey = options.routeKey || "world3d";

  const unsigned = {
    entity: QW6_GUARDRAILS.entity,
    release: QW6_GUARDRAILS.release,
    operating_demo: QW6_GUARDRAILS.operating_demo,
    DISABLED_NON_SETTLEMENT: QW6_GUARDRAILS.DISABLED_NON_SETTLEMENT,
    routeKey,
    landmarkId: district.id,
    landmark: district.name,
    vehicleId: vehicle.id,
    rocketId: rocket.id,
    receiptId,
    spawn: { ...district.cameraSpawn }
  };

  const checksum = fnv1a32Hex(unsigned);
  return Object.freeze({
    ...unsigned,
    checksum
  });
}

export function verifyGatePayload(payloadInput) {
  const existing = globalThis.window?.QWV6?.verifyGatePayload;
  if (typeof existing === "function" && payloadInput && !payloadInput.checksum) {
    return existing(payloadInput);
  }

  let parsed = payloadInput;
  if (typeof payloadInput === "string") {
    try {
      parsed = JSON.parse(payloadInput);
    } catch (_) {
      return { valid: false, reason: "Invalid JSON payload" };
    }
  }

  if (!parsed || typeof parsed !== "object") {
    return { valid: false, reason: "Missing payload object" };
  }

  if (parsed.entity !== QW6_GUARDRAILS.entity) {
    return { valid: false, reason: "Entity mismatch" };
  }

  if (parsed.release !== QW6_GUARDRAILS.release) {
    return { valid: false, reason: "Release mismatch" };
  }

  if (parsed.operating_demo !== true || parsed.DISABLED_NON_SETTLEMENT !== true) {
    return { valid: false, reason: "Demo guardrail flags required" };
  }

  if (parsed.checksum) {
    const { checksum, ...unsigned } = parsed;
    const expected = fnv1a32Hex(unsigned);
    if (checksum !== expected) {
      return { valid: false, reason: "Checksum mismatch" };
    }
  }

  return { valid: true, payload: parsed };
}

export function buildGameLaunchUrl(stateOrOptions = {}, routeKey = "world3d") {
  const existing = globalThis.window?.QWV6?.buildGameLaunchUrl;
  if (typeof existing === "function" && !stateOrOptions.forceV6Map) {
    return existing(stateOrOptions, routeKey);
  }

  const resolvedRoute =
    typeof stateOrOptions === "string"
      ? stateOrOptions
      : stateOrOptions?.routeKey || routeKey || "world3d";

  const targetRel = ROUTE_PATHS[resolvedRoute] || ROUTE_PATHS.world3d;
  const [pagePart, hashPart] = targetRel.split("#");
  const base = normalizeBaseUrl(stateOrOptions?.baseUrl);
  const url = new URL(pagePart.replace(/^\.\//, ""), base);

  const payload =
    stateOrOptions?.payload ||
    buildGatePayload({
      ...(typeof stateOrOptions === "object" ? stateOrOptions : {}),
      routeKey: resolvedRoute
    });

  const encodedGate = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));

  url.searchParams.set("entity", QW6_GUARDRAILS.entity);
  url.searchParams.set("release", QW6_GUARDRAILS.release);
  url.searchParams.set("gate", encodedGate);
  url.searchParams.set("demo", "1");

  if (hashPart) {
    url.hash = `#${hashPart}`;
  }

  return url.toString();
}

function buildFallbackMatrix(text, size = 29) {
  const grid = Array.from({ length: size }, () => Array(size).fill(false));
  const seedHex = fnv1a32Hex(String(text || "QW6"));
  let seed = parseInt(seedHex, 16) || 0x811c9dc5;

  const drawFinder = (r0, c0) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = r0 + r;
        const cc = c0 + c;
        if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
        const inBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const inCore = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[rr][cc] = inBorder || inCore;
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inTopLeft = r <= 7 && c <= 7;
      const inTopRight = r <= 7 && c >= size - 8;
      const inBottomLeft = r >= size - 8 && c <= 7;
      if (inTopLeft || inTopRight || inBottomLeft) continue;

      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      grid[r][c] = ((seed >>> 24) & 1) === 1;
    }
  }

  return grid;
}

export function renderQrCanvas(canvas, payloadText, options = {}) {
  if (!canvas || typeof canvas.getContext !== "function") return null;

  const text = String(payloadText || "");
  const quietZone = options.quietZone ?? 4;
  const darkColor = options.darkColor || "#0b1020";
  const lightColor = options.lightColor || "#ffffff";

  let matrix = null;
  const qrLib = globalThis.qrcode;

  if (typeof qrLib === "function") {
    try {
      const qr = qrLib(0, options.errorCorrection || "M");
      qr.addData(text);
      qr.make();
      const count = qr.getModuleCount();
      matrix = Array.from({ length: count }, (_, r) =>
        Array.from({ length: count }, (_, c) => Boolean(qr.isDark(r, c)))
      );
    } catch (_) {
      matrix = null;
    }
  }

  if (!matrix) {
    matrix = buildFallbackMatrix(text, options.fallbackSize || 29);
  }

  const moduleCount = matrix.length;
  const totalModules = moduleCount + quietZone * 2;
  const cssSize = options.size || 240;
  const dpr = Math.min(globalThis.window?.devicePixelRatio || 1, 2);

  canvas.style.width = `${cssSize}px`;
  canvas.style.height = `${cssSize}px`;
  canvas.width = Math.round(cssSize * dpr);
  canvas.height = Math.round(cssSize * dpr);

  const ctx = canvas.getContext("2d");
  ctx.save();
  ctx.scale(dpr, dpr);

  ctx.fillStyle = lightColor;
  ctx.fillRect(0, 0, cssSize, cssSize);

  const cellSize = cssSize / totalModules;
  ctx.fillStyle = darkColor;

  for (let r = 0; r < moduleCount; r++) {
    for (let c = 0; c < moduleCount; c++) {
      if (matrix[r][c]) {
        const x = Math.floor((c + quietZone) * cellSize);
        const y = Math.floor((r + quietZone) * cellSize);
        const w = Math.ceil((c + quietZone + 1) * cellSize) - x;
        const h = Math.ceil((r + quietZone + 1) * cellSize) - y;
        ctx.fillRect(x, y, w, h);
      }
    }
  }

  ctx.restore();
  return matrix;
}

export function dataUrlFromCanvas(canvas) {
  if (!canvas || typeof canvas.toDataURL !== "function") return "";
  return canvas.toDataURL("image/png");
}

export function downloadQrPng(canvas, filename = "qw6-world3d-master-qr.png") {
  const dataUrl = dataUrlFromCanvas(canvas);
  if (!dataUrl || typeof document === "undefined") return false;

  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
}

if (typeof globalThis.window !== "undefined") {
  globalThis.window.QWV6 = Object.assign(
    {
      entity: QW6_GUARDRAILS.entity,
      release: QW6_GUARDRAILS.release,
      operating_demo: QW6_GUARDRAILS.operating_demo,
      DISABLED_NON_SETTLEMENT: QW6_GUARDRAILS.DISABLED_NON_SETTLEMENT
    },
    globalThis.window.QWV6 || {},
    {
      normalizeBaseUrl: globalThis.window.QWV6?.normalizeBaseUrl || normalizeBaseUrl,
      buildGatePayload: globalThis.window.QWV6?.buildGatePayload || buildGatePayload,
      verifyGatePayload: globalThis.window.QWV6?.verifyGatePayload || verifyGatePayload,
      buildGameLaunchUrl: globalThis.window.QWV6?.buildGameLaunchUrl || buildGameLaunchUrl,
      renderQrCanvas,
      dataUrlFromCanvas,
      downloadQrPng
    }
  );
}