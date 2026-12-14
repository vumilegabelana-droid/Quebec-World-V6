export const QW6_GUARDRAILS = Object.freeze({
  entity: "K2026244798",
  release: "v6.0.0-demo1",
  operating_demo: true,
  DISABLED_NON_SETTLEMENT: true,
  simulation_only: true,
  real_financial_data: false,
  wireframe_fallback_for_missing_glb: true
});

export const QW6_HUB_TARGETS = Object.freeze({
  hub_home: {
    id: "HUB_HOME",
    label: "Hub QR & Game Entry",
    url: "https://vumilegabelana-droid.github.io/Quebec-World-V6/hub/",
    relativePath: "./index.html",
    notes: "Main QR code game hub landing view under hub/."
  },
  qr_gate: {
    id: "QR_GATE",
    label: "Master QR Gate",
    url: "https://vumilegabelana-droid.github.io/Quebec-World-V6/hub/qr/gate.html",
    relativePath: "./qr/gate.html",
    notes: "QR link builder, FNV-1a verification, and session gate."
  },
  qr_cards: {
    id: "QR_CARDS",
    label: "Printable QR Cards (6-Up & Tent)",
    url: "https://vumilegabelana-droid.github.io/Quebec-World-V6/hub/qr/cards.html",
    relativePath: "./qr/cards.html",
    notes: "Printable 6-up and table-tent QR cards for counter and event use."
  },
  world_3d: {
    id: "HUB_WORLD_3D",
    label: "3D World & Archipelago",
    url: "https://vumilegabelana-droid.github.io/Quebec-World-V6/hub/3d/world.html",
    relativePath: "./3d/world.html",
    notes: "Three.js 0.170.0 3D viewport with Jozi & archipelago focus and wireframe GLB fallback."
  },
  stereo_3d: {
    id: "HUB_STEREO_3D",
    label: "Smart TV & Multi-Transport Stereo",
    url: "https://vumilegabelana-droid.github.io/Quebec-World-V6/hub/3d/stereo.html",
    relativePath: "./3d/stereo.html",
    notes: "3D Smart TV and multi-transport stereo simulation hub."
  },
  founder_mobile: {
    id: "HUB_FOUNDER_MOBILE",
    label: "Founder Mobile OS",
    url: "https://vumilegabelana-droid.github.io/Quebec-World-V6/hub/os/founder-mobile.html",
    relativePath: "./os/founder-mobile.html",
    notes: "Browser-only non-financial telemetry, delegation, and release console."
  },
  root_home: {
    id: "ROOT_HOME",
    label: "Root GitHub Pages Home",
    url: "https://vumilegabelana-droid.github.io/Quebec-World-V6/",
    relativePath: "../index.html",
    notes: "Repository root landing page."
  }
});

export function fnv1aHex(input) {
  const str = String(input);
  let hash = 0x811c9dc5;
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

export function encodeBase64Utf8(jsonStr) {
  const bytes = new TextEncoder().encode(jsonStr);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function decodeBase64Utf8(b64Str) {
  const binary = atob(b64Str);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function getHubTarget(targetKey) {
  return QW6_HUB_TARGETS[targetKey] || QW6_HUB_TARGETS.world_3d;
}

export function buildMasterQrTargetUrl(targetKey, cfg = {}, checksumFn = fnv1aHex) {
  const target = getHubTarget(targetKey);
  const payload = Object.freeze({
    ...cfg,
    entity: QW6_GUARDRAILS.entity,
    release: QW6_GUARDRAILS.release,
    operating_demo: true,
    DISABLED_NON_SETTLEMENT: true,
    simulation_only: true,
    real_financial_data: false,
    wireframe_fallback_for_missing_glb: true,
    targetId: target.id
  });
  const json = JSON.stringify(payload);
  const checksum = checksumFn(json);
  const encoded = encodeURIComponent(encodeBase64Utf8(json));
  const sep = target.url.includes("?") ? "&" : "?";
  return {
    target,
    payload,
    checksum,
    url: `${target.url}${sep}qw6_qr=${encoded}&fnv1a=${checksum}#qw6=${encoded}`
  };
}