// Browser verification utility for Québec World V6 v6.0.0-demo1.
// Call window.runBrowserCheck() from the browser console after the page loads.
export function runBrowserCheck({ buildId = 'v6.0.0-demo1', canvasSelector = 'canvas' } = {}) {
  const canvas = document.querySelector(canvasSelector);
  const gl2 = canvas ? canvas.getContext('webgl2') : null;
  const gl1 = canvas ? canvas.getContext('webgl') : null;

  const report = {
    buildId,
    timestampSAST: new Date().toLocaleString('en-ZA', { timeZone: 'Africa/Johannesburg' }) + ' SAST',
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
      webgl2Available: Boolean(gl2),
      webgl1Available: Boolean(gl1),
      renderer: gl2?.getParameter(gl2.RENDERER) || gl1?.getParameter(gl1.RENDERER) || 'N/A',
      vendor: gl2?.getParameter(gl2.VENDOR) || gl1?.getParameter(gl1.VENDOR) || 'N/A'
    },
    failedResources: performance
      .getEntriesByType('resource')
      .filter((r) => 'responseStatus' in r && r.responseStatus >= 400)
      .map((r) => ({ name: r.name, status: r.responseStatus }))
  };

  console.table(report.viewport);
  console.table(report.webgl);
  if (report.failedResources.length) {
    console.warn('[v6.0.0-demo1] Failed network resources:', report.failedResources);
  }
  return report;
}

window.runBrowserCheck = runBrowserCheck;
