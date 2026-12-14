// QUEBEC WORLD V6 — Manual Copy-and-Paste autoJoin Toggle for createQuebecV6QrRelease
// Guardrails: operating_demo: true | live_release: false | manual_review_required: true
// Note: Non-settlement QR release URL builder with optional autoJoin=1 query flag; zero PII.

export function createQuebecV6QrRelease({
  baseUrl = typeof window !== "undefined" && window.location?.origin
    ? `${window.location.origin}${window.location.pathname.replace(/[^/]*$/, "")}quebec-world-v6-open-world-lobby.html`
    : "https://vumilegabelana-droid.github.io/Quebec-World-V6/quebec-world-v6-open-world-lobby.html",
  defaultGatewayHost = "",
  defaultRole = "JUPITER_LEARNER",
  defaultSpawn = "PORTAL",
  defaultAutoJoin = false
} = {}) {
  const simMeta = {
    operating_demo: true,
    live_release: false,
    manual_review_required: true,
    readOnlyVault: true,
    readOnlyBaseScene: true,
    fin_res_v6_read_only: true,
    reserve_buffer_rule: "minReserveM3 + foundationReserveBufferM3",
    canGeneratePropulsionEnergy: false,
    piiIncluded: false
  };

  const allowedRoles = new Set([
    "JUPITER_LEARNER",
    "OPEN_WORLD_EXPLORER",
    "WORLD_ARCHITECT"
  ]);
  const allowedSpawns = new Set(["PORTAL", "SOUTH_ISLAND", "NORTH_ISLAND"]);

  function buildQrReleaseUrl({
    role = defaultRole,
    spawn = defaultSpawn,
    gatewayHost = defaultGatewayHost,
    islandId = "",
    autoJoin = defaultAutoJoin
  } = {}) {
    const cleanRole = allowedRoles.has(String(role).toUpperCase())
      ? String(role).toUpperCase()
      : defaultRole;
    const cleanSpawn = allowedSpawns.has(String(spawn).toUpperCase())
      ? String(spawn).toUpperCase()
      : defaultSpawn;
    const cleanGw = String(gatewayHost || "").replace(/[^A-Za-z0-9.:-]/g, "").slice(0, 64);
    const cleanIsland = String(islandId || "").replace(/[^A-Z0-9_-]/g, "").slice(0, 24);
    const shouldAutoJoin = Boolean(autoJoin);

    const url = new URL(baseUrl);
    url.searchParams.set("role", cleanRole);
    url.searchParams.set("spawn", cleanSpawn);
    url.searchParams.set("demo", "1");
    if (cleanGw) url.searchParams.set("gw", cleanGw);
    if (cleanIsland) url.searchParams.set("island", cleanIsland);
    if (shouldAutoJoin) {
      url.searchParams.set("autoJoin", "1");
    } else {
      url.searchParams.delete("autoJoin");
    }

    return url.toString();
  }

  function renderQrBadgeToCanvas(canvas, releaseUrl, labelText = "QW-V6 QR") {
    if (!canvas || typeof canvas.getContext !== "function") return null;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    const size = Math.min(canvas.width || 220, canvas.height || 220);
    const modules = 25;
    const margin = 16;
    const cell = Math.floor((size - margin * 2) / modules);
    const boardPx = cell * modules;
    const ox = Math.floor((size - boardPx) / 2);
    const oy = Math.floor((size - boardPx) / 2);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, size, size);

    let hash = 2166136261;
    for (let i = 0; i < releaseUrl.length; i += 1) {
      hash ^= releaseUrl.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    function isFinderCell(r, c) {
      const inTopLeft = r < 7 && c < 7;
      const inTopRight = r < 7 && c >= modules - 7;
      const inBottomLeft = r >= modules - 7 && c < 7;
      if (!inTopLeft && !inTopRight && !inBottomLeft) return false;
      const lr = r >= modules - 7 ? r - (modules - 7) : r;
      const lc = c >= modules - 7 ? c - (modules - 7) : c;
      const border = lr === 0 || lr === 6 || lc === 0 || lc === 6;
      const center = lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4;
      return border || center;
    }

    ctx.fillStyle = "#090d16";
    for (let r = 0; r < modules; r += 1) {
      for (let c = 0; c < modules; c += 1) {
        let dark = isFinderCell(r, c);
        if (!dark) {
          const mix = (hash ^ Math.imul(r + 1, 2654435761) ^ Math.imul(c + 1, 2246822519)) >>> 0;
          dark = (mix % 3) === 0;
        }
        if (dark) {
          ctx.fillRect(ox + c * cell, oy + r * cell, cell, cell);
        }
      }
    }

    ctx.fillStyle = "#090d16";
    ctx.font = "bold 10px monospace";
    ctx.fillText(String(labelText).slice(0, 18), ox, size - 4);

    return { releaseUrl, size };
  }

  function getSnapshot(options = {}) {
    const autoJoin = Boolean(options.autoJoin ?? defaultAutoJoin);
    const releaseUrl = buildQrReleaseUrl({ ...options, autoJoin });
    return {
      ...simMeta,
      releaseFormat: "QR_CODE_WEB_LINK",
      defaultAutoJoin: Boolean(defaultAutoJoin),
      autoJoin,
      releaseUrl,
      canGeneratePropulsionEnergy: false,
      piiIncluded: false
    };
  }

  return {
    buildQrReleaseUrl,
    renderQrBadgeToCanvas,
    getSnapshot
  };
}