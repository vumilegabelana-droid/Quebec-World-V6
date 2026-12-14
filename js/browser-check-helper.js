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

window.runBrowserCheck = runBrowserCheck;