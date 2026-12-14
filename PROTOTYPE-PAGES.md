This repository contains public previews and client-side prototypes for Quebec World V6.

## Prototype pages

- [Public 3D demo](https://vumilegabelana-droid.github.io/Quebec-World-V6/)
- [Unified dashboard simulation](https://vumilegabelana-droid.github.io/Quebec-World-V6/unified-dashboard-demo.html)
- [Full-world modular prototype](https://vumilegabelana-droid.github.io/Quebec-World-V6/full-world-prototype.html)

The full-world page uses Three.js from a CDN and modular source under `src/`. Its Founder/Private view is a browser-only simulation, not authentication or a private area. Do not enter real credentials or treat simulated QBC balances and ledger entries as real financial data. NPC model files are optional; missing department GLBs use wireframe placeholders.
export const QW6_PROTOTYPE_TARGETS = Object.freeze({
  public_3d_demo: {
    id: "PUBLIC_3D_DEMO",
    label: "Public 3D demo",
    url: "https://vumilegabelana-droid.github.io/Quebec-World-V6/",
    relativePath: "./index.html",
    notes: "Public 3D preview for Quebec World V6."
  },
  unified_dashboard_demo: {
    id: "UNIFIED_DASHBOARD_DEMO",
    label: "Unified dashboard simulation",
    url: "https://vumilegabelana-droid.github.io/Quebec-World-V6/unified-dashboard-demo.html",
    relativePath: "./unified-dashboard-demo.html",
    notes: "Client-side unified dashboard simulation."
  },
  full_world_prototype: {
    id: "FULL_WORLD_PROTOTYPE",
    label: "Full-world modular prototype",
    url: "https://vumilegabelana-droid.github.io/Quebec-World-V6/full-world-prototype.html",
    relativePath: "./full-world-prototype.html",
    notes: "Uses Three.js from a CDN and modular source under src/. Founder/Private view is a browser-only simulation (no real credentials or real financial data). Missing department GLBs fall back to wireframe placeholders."
  },
  qr_social_entry: {
    id: "QR_SOCIAL_ENTRY",
    label: "QR & Social Entry",
    url: "https://vumilegabelana-droid.github.io/Quebec-World-V6/qw6-qr-social-entry.html",
    relativePath: "./qw6-qr-social-entry.html",
    notes: "Master QR generator, share links, 6-up/tent print cards, and 8787 bridge."
  },
  founder_mobile: {
    id: "FOUNDER_MOBILE",
    label: "Founder Mobile OS",
    url: "https://vumilegabelana-droid.github.io/Quebec-World-V6/founder-mobile.html",
    relativePath: "./founder-mobile.html",
    notes: "Browser-only simulation telemetry view."
  }
});

export function getPrototypeTarget(targetKey) {
  return QW6_PROTOTYPE_TARGETS[targetKey] || QW6_PROTOTYPE_TARGETS.full_world_prototype;
}

export function buildMasterQrTargetUrl(targetKey, cfg, fnv1aHexFn) {
  const target = getPrototypeTarget(targetKey);
  const json = JSON.stringify(cfg);
  const checksum = fnv1aHexFn(json);
  const encoded = encodeURIComponent(btoa(unescape(encodeURIComponent(json))));
  const separator = target.url.includes("?") ? "&" : "?";
  return {
    target,
    url: `${target.url}${separator}qw6_qr=${encoded}&fnv1a=${checksum}#qw6=${encoded}`,
    checksum
  };
}<div>
  <label for="targetPageSelect">Target Prototype Page</label>
  <select id="targetPageSelect">
    <option value="public_3d_demo">Public 3D demo (index.html)</option>
    <option value="unified_dashboard_demo">Unified dashboard simulation (unified-dashboard-demo.html)</option>
    <option value="full_world_prototype" selected>Full-world modular prototype (full-world-prototype.html)</option>
    <option value="qr_social_entry">QR &amp; Social Entry (qw6-qr-social-entry.html)</option>
    <option value="founder_mobile">Founder Mobile OS (founder-mobile.html)</option>
  </select>
</div>import { buildMasterQrTargetUrl, getPrototypeTarget } from "./src/config/prototype-targets.js";

function buildShareableUrl(cfg) {
  const targetKey = document.getElementById("targetPageSelect")?.value || "full_world_prototype";
  const built = buildMasterQrTargetUrl(targetKey, cfg, fnv1aHex);
  const openLink = document.getElementById("linkOpen3dHub");
  if (openLink) {
    openLink.href = built.url;
    openLink.textContent = `Open ${built.target.label}`;
  }
  return { url: built.url, checksum: built.checksum, target: built.target };
}simulation_only: true,
real_financial_data: false,
wireframe_fallback_for_missing_glb: true,
      });

      refresh();
      pingGateway8787();
    })();
  </script>
</body>
</html>
