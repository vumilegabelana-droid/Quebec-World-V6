// Browser verification utility for Québec World V6 v6.0.0-demo1.
// Call await window.runBrowserCheck() from the browser console after the page loads.
export async function runBrowserCheck({
  buildId = 'v6.0.0-demo1',
  canvasSelector = 'canvas',
  expectedEntity = 'K2026244798'
} = {}) {
  const canvas = document.querySelector(canvasSelector);

  const activeGl2 = canvas?.getContext('webgl2', { preserveDrawingBuffer: true }) ?? null;
  const activeGl1 = !activeGl2 && canvas
    ? (canvas.getContext('webgl', { preserveDrawingBuffer: true }) ?? canvas.getContext('experimental-webgl'))
    : null;
  const gl = activeGl2 || activeGl1;

  let debugRenderer = 'N/A';
  let debugVendor = 'N/A';
  if (gl) {
    debugRenderer = String(gl.getParameter(gl.RENDERER) || 'N/A');
    debugVendor = String(gl.getParameter(gl.VENDOR) || 'N/A');
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    if (debugInfo) {
      debugRenderer = String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || debugRenderer);
      debugVendor = String(gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL) || debugVendor);
    }
  }

  const bodyText = document.body?.innerText || '';
  const guardrails = {
    entityPresent: bodyText.includes(expectedEntity),
    operatingDemoPresent: bodyText.includes('operating_demo: true'),
    nonSettlementGuardPresent: bodyText.includes('DISABLED_NON_SETTLEMENT: true')
  };

  const failedResources = performance
    .getEntriesByType('resource')
    .filter((entry) => typeof entry.responseStatus === 'number' && entry.responseStatus >= 400)
    .map((entry) => ({ name: entry.name, status: entry.responseStatus }));

  const swControlled = Boolean(navigator.serviceWorker?.controller);
  const cacheNames = 'caches' in window ? await caches.keys().catch(() => []) : [];

  const report = {
    buildId,
    entity: expectedEntity,
    timestampSAST: `${new Date().toLocaleString('en-ZA', { timeZone: 'Africa/Johannesburg' })} SAST`,
    url: window.location.href,
    userAgent: navigator.userAgent,
    viewport: {
      width: window.innerWidth,
      height: window.innerHeight,
      devicePixelRatio: window.devicePixelRatio || 1,
      orientation: screen.orientation?.type || (window.innerWidth > window.innerHeight ? 'landscape' : 'portrait')
    },
    webgl: {
      canvasFound: Boolean(canvas),
      canvasSize: canvas ? `${canvas.width}x${canvas.height}` : '0x0',
      contextType: activeGl2 ? 'webgl2' : activeGl1 ? 'webgl1' : 'none',
      renderer: debugRenderer,
      vendor: debugVendor
    },
    runtime: {
      serviceWorkerControlled: swControlled,
      cacheStorageKeys: cacheNames,
      ...guardrails
    },
    failedResourceCount: failedResources.length,
    failedResources
  };

  console.table(report.viewport);
  console.table(report.webgl);
  console.table(report.runtime);

  if (failedResources.length > 0) {
    console.warn(`[${buildId}] Failed network resources:`, failedResources);
  }
  if (!guardrails.entityPresent || !guardrails.operatingDemoPresent || !guardrails.nonSettlementGuardPresent) {
    console.warn(`[${buildId}] Missing expected V6 entity or non-settlement demo markers on page.`);
  }

  return report;
}

window.runBrowserCheck = runBrowserCheck;/**
 * Returns available cloud server / hosting targets during client registration.
 * Tailored for web/GitHub access flows and mobile/iOS (iPhone) clients.
 */
export function getCloudServerOptions() {
  return [
    {
      id: "za-jhb-demo-01",
      label: "Africa South (Johannesburg) — Demo & Gateway Node",
      region: "ZA-JNB",
      transport: "HTTPS + WebSocket",
      deviceHint: "Recommended for South Africa • Low latency on iPhone & mobile data",
      recommendedForIos: true
    },
    {
      id: "eu-west-relay-01",
      label: "Europe West — Global Relay & GitHub Sync Node",
      region: "EU-WEST",
      transport: "HTTPS + WebSocket",
      deviceHint: "Good fallback for international GitHub / OAuth & iOS Safari sessions",
      recommendedForIos: true
    },
    {
      id: "us-east-edge-01",
      label: "US East — Edge Sandbox & Test Node",
      region: "US-EAST",
      transport: "HTTPS + WebSocket",
      deviceHint: "General global edge node for cross-region testing",
      recommendedForIos: false
    },
    {
      id: "local-lan-gateway",
      label: "Local Gateway (127.0.0.1:8787 / LAN) — Offline or Lab Test",
      region: "LOCAL-LAB",
      transport: "Local HTTP / WS",
      deviceHint: "For local workstation or lab testing only (not for remote iPhones)",
      recommendedForIos: false
    }
  ];
}

/**
 * Detects whether the client is on an iPhone / iOS device and picks a sensible default cloud server.
 *
 * @param {string} [userAgent]
 * @returns {{ isIos: boolean, devicePlatform: string, defaultServerId: string }}
 */
export function detectClientDeviceAndDefaultServer(userAgent) {
  const ua = String(
    userAgent || (typeof navigator !== "undefined" ? navigator.userAgent : "")
  );
  const isIos = /iPhone|iPad|iPod/i.test(ua);
  const isAndroid = /Android/i.test(ua);

  const devicePlatform = isIos
    ? "iOS (iPhone/iPad)"
    : isAndroid
    ? "Android"
    : "Desktop / Web";

  return {
    isIos,
    devicePlatform,
    defaultServerId: isIos ? "za-jhb-demo-01" : "za-jhb-demo-01"
  };
}

/**
 * Resolves the selected cloud server object and builds a clean registration record.
 *
 * @param {Object} input
 * @param {string} [input.githubHandle]
 * @param {string} [input.cloudServerId]
 * @param {string} [input.userAgent]
 * @param {boolean} [input.zeroPiiOnly=true]
 */
export function buildClientRegistrationServerSelection(input = {}) {
  const options = getCloudServerOptions();
  const detected = detectClientDeviceAndDefaultServer(input.userAgent);
  const chosenId = input.cloudServerId || detected.defaultServerId;
  const server = options.find((opt) => opt.id === chosenId) || options[0];

  const cleanHandle = String(input.githubHandle || "")
    .trim()
    .replace(/^@+/, "");

  return {
    githubHandle: cleanHandle || null,
    devicePlatform: detected.devicePlatform,
    isIos: detected.isIos,
    cloudServer: {
      id: server.id,
      label: server.label,
      region: server.region,
      transport: server.transport
    },
    sandboxAlias: input.zeroPiiOnly !== false ? "Learner-01" : null,
    operatingDemo: true,
    liveRelease: false,
    registeredAt: new Date().toISOString()
  };
}