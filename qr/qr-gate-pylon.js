export const DEFAULT_PAGES_BASE = "https://vumilegabelana-droid.github.io/Quebec-World-V6/";

export const PYLON_ROUTES = Object.freeze({
  world: "index.html",
  zones: "worlds/zones-explorer.html",
  fleet: "entities/fleet-lab-receipts.html",
  mobile: "mobile/founder-mobile.html",
  studio: "qr/qr-studio.html"
});

export function normalizeBaseUrl(rawUrl) {
  const cleaned = String(rawUrl || "").trim() || DEFAULT_PAGES_BASE;
  return cleaned.endsWith("/") ? cleaned : `${cleaned}/`;
}

export function buildLiveLaunchLink({
  baseUrl = DEFAULT_PAGES_BASE,
  route = "world",
  zone = "jozi",
  visitor = "",
  gate = "QW6-K2026244798-DEMO1-GATE",
  persona = ""
} = {}) {
  const base = normalizeBaseUrl(baseUrl);
  const relPath = PYLON_ROUTES[route] || PYLON_ROUTES.world;
  const url = new URL(relPath, base);

  url.searchParams.set("zone", zone || "jozi");
  url.searchParams.set("gate", String(gate || "QW6-K2026244798-DEMO1-GATE").trim());
  url.searchParams.set("demo_mode", "non-settlement");
  url.searchParams.set("operating_demo", "true");
  url.searchParams.set("live_release", "false");

  if (visitor && String(visitor).trim()) {
    url.searchParams.set("visitor", String(visitor).trim());
  }
  if (persona && String(persona).trim()) {
    url.searchParams.set("persona", String(persona).trim());
  }

  return url.toString();
}

export function renderQrToCanvas(canvas, payloadText, { ecc = "M", quietModules = 4 } = {}) {
  if (!canvas || typeof window.qrcode !== "function") return null;

  const qr = window.qrcode(0, ecc);
  qr.addData(String(payloadText || ""));
  qr.make();

  const count = qr.getModuleCount();
  const totalModules = count + quietModules * 2;
  const size = Math.min(canvas.width || 220, canvas.height || 220);
  const cellPx = Math.max(1, Math.floor(size / totalModules));
  const drawnSize = cellPx * totalModules;
  const pad = Math.floor((size - drawnSize) / 2);

  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#070b16";
  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (qr.isDark(r, c)) {
        ctx.fillRect(
          pad + (c + quietModules) * cellPx,
          pad + (r + quietModules) * cellPx,
          cellPx,
          cellPx
        );
      }
    }
  }

  return canvas.toDataURL("image/png");
}

export function wireQrGatePylon({
  canvasId,
  urlTextId,
  launchAnchorId,
  copyBtnId,
  getOptions,
  onAfterUpdate
} = {}) {
  const canvas = canvasId ? document.getElementById(canvasId) : null;
  const urlTextEl = urlTextId ? document.getElementById(urlTextId) : null;
  const launchAnchor = launchAnchorId ? document.getElementById(launchAnchorId) : null;
  const copyBtn = copyBtnId ? document.getElementById(copyBtnId) : null;

  function sync() {
    const opts = typeof getOptions === "function" ? getOptions() : {};
    const liveUrl = buildLiveLaunchLink(opts);

    if (urlTextEl) {
      if ("value" in urlTextEl) urlTextEl.value = liveUrl;
      else urlTextEl.textContent = liveUrl;
    }
    if (launchAnchor) {
      launchAnchor.href = liveUrl;
    }
    const pngDataUrl = canvas ? renderQrToCanvas(canvas, liveUrl) : "";
    if (typeof onAfterUpdate === "function") {
      onAfterUpdate({ liveUrl, pngDataUrl, opts });
    }
    return liveUrl;
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const liveUrl = sync();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(liveUrl);
        } catch (_) {}
      }
    });
  }

  sync();
  return { sync, buildLiveLaunchLink };<script src="https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js"></script>
<script type="module">
  import { DEFAULT_PAGES_BASE, wireQrGatePylon } from "./qr/qr-gate-pylon.js";

  const pylon = wireQrGatePylon({
    canvasId: "pylon-qr-canvas",
    urlTextId: "pylon-live-url",
    launchAnchorId: "pylon-open-link",
    copyBtnId: "pylon-copy-link",
    getOptions: () => {
      const params = new URLSearchParams(window.location.search);
      let savedVisitor = null;
      try {
        savedVisitor = JSON.parse(sessionStorage.getItem("qw_v6_visitor_reg_v1") || "null");
      } catch (_) {}

      return {
        baseUrl: DEFAULT_PAGES_BASE,
        route: "world",
        zone: params.get("zone") || "jozi",
        visitor: params.get("visitor") || savedVisitor?.name || "",
        gate: params.get("gate") || "QW6-K2026244798-DEMO1-GATE"
      };
    }
  });

  window.addEventListener("hashchange", () => pylon.sync());
</script>
}