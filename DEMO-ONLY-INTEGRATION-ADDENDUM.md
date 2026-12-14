// src/demo-integration.js
// Quebec World V6 — v6.0.0-demo1 integration helper module
// Sign-off: CE-SIGNOFF-V6.0.0-DEMO1-20261202
// Evaluation-only; storefront and commercial activation HOLD; zero-PII; no payment/forex/settlement code.

export const QW6_DEMO_INTEGRATION_META = Object.freeze({
  repository: "vumilegabelana-droid/Quebec-World-V6",
  branch: "main",
  buildId: "v6.0.0-demo1",
  targetPreview: "founder-mobile.html",
  signOffRef: "CE-SIGNOFF-V6.0.0-DEMO1-20261202",
  watchWindow: {
    start: "2026-12-02",
    end: "2026-12-05",
    checkpoint48h: "2026-12-04",
    checkpoint72h: "2026-12-05"
  },
  releaseMode: "evaluation-only",
  commercialStatus: "HOLD",
  safetyBoundary: Object.freeze({
    operating_demo: true,
    evaluation_only: true,
    commercial_hold: true,
    storefront_activation: false,
    checkout_enabled: false,
    real_money_settlement: false,
    automatic_qbc_redemption: false,
    external_forex_conversion: false,
    fiat_only_commercial_terms: true,
    qbc_separate_from_fiat_and_xp: true,
    rent_qbc_floor: 0,
    zero_pii: true
  }),
  unityPhase2: Object.freeze({
    namespace: "QuebecWorld.Buildings.Indoor",
    assetScheme: "QW-AST-001",
    idPrefixes: Object.freeze(["ZN-", "BLD-", "RM-"]),
    status: "PENDING_IMPLEMENTATION_AND_COMPILE_VERIFICATION"
  })
});

export const QW6_DEMO_MODES = Object.freeze({
  exterior: {
    id: "exterior",
    label: "Exterior",
    cameraPosition: Object.freeze([0, 12, 48]),
    cameraTarget: Object.freeze([0, 2, 0])
  },
  interior: {
    id: "interior",
    label: "Interior",
    cameraPosition: Object.freeze([0, 3.2, 10]),
    cameraTarget: Object.freeze([0, 1.8, 0])
  },
  sandton: {
    id: "sandton",
    label: "Sandton",
    cameraPosition: Object.freeze([0, 8, 42]),
    cameraTarget: Object.freeze([0, 4, -10])
  },
  jozi_start: {
    id: "jozi_start",
    label: "Jozi Start",
    cameraPosition: Object.freeze([-18, 12, 54]),
    cameraTarget: Object.freeze([0, 3, -15])
  },
  world_overview: {
    id: "world_overview",
    label: "World Overview",
    cameraPosition: Object.freeze([0, 110, 145]),
    cameraTarget: Object.freeze([0, 0, 0])
  }
});

export function getDemoModePreset(modeKey) {
  const normalized = String(modeKey || "jozi_start")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_");
  return QW6_DEMO_MODES[normalized] || QW6_DEMO_MODES.jozi_start;
}

export function listDemoModes() {
  return Object.values(QW6_DEMO_MODES);
}

/**
 * Resolves horizontal (X/Z) movement against axis-aligned bounding boxes (AABBs)
 * using separate axis sliding so movement along one unobstructed axis continues
 * smoothly when blocked on the other axis.
 *
 * Each box in colliders supports:
 * - { minX, maxX, minZ, maxZ } or { x, z, halfW, halfD }
 */
export function resolveHorizontalMovement(currentPos, desiredDelta, colliders = [], radius = 0.75) {
  const startX = Number(currentPos?.x ?? currentPos?.[0] ?? 0);
  const startZ = Number(currentPos?.z ?? currentPos?.[2] ?? 0);
  const dx = Number(desiredDelta?.dx ?? desiredDelta?.x ?? 0);
  const dz = Number(desiredDelta?.dz ?? desiredDelta?.z ?? 0);
  const pad = Math.max(0, Number(radius) || 0);

  const normalizedBoxes = (Array.isArray(colliders) ? colliders : []).map((box) => {
    if (typeof box.minX === "number" && typeof box.maxX === "number") {
      return {
        minX: box.minX - pad,
        maxX: box.maxX + pad,
        minZ: box.minZ - pad,
        maxZ: box.maxZ + pad
      };
    }
    const cx = Number(box.x || 0);
    const cz = Number(box.z || 0);
    const hw = Math.max(0, Number(box.halfW ?? (box.width ? box.width / 2 : 1))) + pad;
    const hd = Math.max(0, Number(box.halfD ?? (box.depth ? box.depth / 2 : 1))) + pad;
    return {
      minX: cx - hw,
      maxX: cx + hw,
      minZ: cz - hd,
      maxZ: cz + hd
    };
  });

  function overlaps(px, pz, box) {
    return px > box.minX && px < box.maxX && pz > box.minZ && pz < box.maxZ;
  }

  // Step 1: Resolve X axis while holding startZ
  let nextX = startX + dx;
  let collidedX = false;
  for (const box of normalizedBoxes) {
    if (overlaps(nextX, startZ, box)) {
      collidedX = true;
      if (dx > 0) {
        nextX = Math.min(nextX, box.minX);
      } else if (dx < 0) {
        nextX = Math.max(nextX, box.maxX);
      }
    }
  }

  // Step 2: Resolve Z axis using resolved nextX
  let nextZ = startZ + dz;
  let collidedZ = false;
  for (const box of normalizedBoxes) {
    if (overlaps(nextX, nextZ, box)) {
      collidedZ = true;
      if (dz > 0) {
        nextZ = Math.min(nextZ, box.minZ);
      } else if (dz < 0) {
        nextZ = Math.max(nextZ, box.maxZ);
      }
    }
  }

  return {
    x: nextX,
    z: nextZ,
    collidedX,
    collidedZ,
    slid: (collidedX && Math.abs(dz) > 0 && !collidedZ) || (collidedZ && Math.abs(dx) > 0 && !collidedX)
  };
}

export function applyDemoModeToCamera(camera, controlsTarget, modeKey) {
  const preset = getDemoModePreset(modeKey);
  if (camera && camera.position && typeof camera.position.set === "function") {
    const [px, py, pz] = preset.cameraPosition;
    camera.position.set(px, py, pz);
  }
  if (controlsTarget && typeof controlsTarget.set === "function") {
    const [tx, ty, tz] = preset.cameraTarget;
    controlsTarget.set(tx, ty, tz);
  }
  return preset;
}

/**
 * Binds #devicePanel, #deviceTitle, #deviceText, #deviceActions, and #deviceClose
 * in an evaluation-only, zero-PII manner (no real credentials or payment actions).
 */
export function bindDeviceInspector(options = {}) {
  const doc = options.document || (typeof document !== "undefined" ? document : null);
  if (!doc) {
    return { open: () => {}, close: () => {}, isOpen: () => false };
  }

  const panel = doc.getElementById("devicePanel");
  const titleEl = doc.getElementById("deviceTitle");
  const textEl = doc.getElementById("deviceText");
  const actionsEl = doc.getElementById("deviceActions");
  const closeBtn = doc.getElementById("deviceClose");

  function close() {
    if (panel) {
      panel.classList.remove("open");
      panel.setAttribute("aria-hidden", "true");
      if (panel.dataset) panel.dataset.open = "false";
    }
    if (typeof options.onClose === "function") {
      options.onClose();
    }
  }

  function open(deviceInfo = {}) {
    if (!panel) return;
    const title = String(deviceInfo.title || deviceInfo.name || "Simulation Device");
    const safeNotes = String(deviceInfo.description || deviceInfo.text || "");
    const statusLine = "Eval mode only • Commercial HOLD • No payment/checkout";
    const bodyText = safeNotes ? `${safeNotes} (${statusLine})` : statusLine;

    if (titleEl) titleEl.textContent = title;
    if (textEl) textEl.textContent = bodyText;

    if (actionsEl) {
      actionsEl.innerHTML = "";
      const actions = Array.isArray(deviceInfo.actions) ? deviceInfo.actions : [];
      for (const act of actions) {
        if (!act || !act.label) continue;
        // Guard against any payment/checkout/settlement action labels
        if (/checkout|pay|buy|settle|redeem|forex/i.test(String(act.label))) continue;
        const btn = doc.createElement("button");
        btn.type = "button";
        btn.textContent = String(act.label);
        btn.addEventListener("click", () => {
          if (typeof act.onSelect === "function") {
            act.onSelect(deviceInfo);
          }
          if (typeof options.onAction === "function") {
            options.onAction(act, deviceInfo);
          }
        });
        actionsEl.appendChild(btn);
      }
    }

    panel.classList.add("open");
    panel.setAttribute("aria-hidden", "false");
    if (panel.dataset) panel.dataset.open = "true";

    if (typeof options.onOpen === "function") {
      options.onOpen(deviceInfo);
    }
  }

  if (closeBtn && !closeBtn.dataset.qw6Bound) {
    closeBtn.dataset.qw6Bound = "true";
    closeBtn.addEventListener("click", close);
  }

  return {
    open,
    close,
    isOpen: () => Boolean(panel && (panel.classList.contains("open") || panel.dataset?.open === "true"))
  };
# DEMO-TEST-CHECKLIST.md — Quebec World V6 (`v6.0.0-demo1`)

- **Repository / Branch:** `vumilegabelana-droid/Quebec-World-V6` / `main`
- **Build ID:** `v6.0.0-demo1`
- **Target Preview:** `founder-mobile.html`
- **Sign-Off Reference:** `CE-SIGNOFF-V6.0.0-DEMO1-20261202`
- **Watch Window:** `2026-12-02` through `2026-12-05` (48h checkpoint: `2026-12-04`, 72h checkpoint: `2026-12-05`)
- **Release Mode:** Evaluation-only (`operating_demo: true`); storefront and commercial activation **HOLD** (fiat-only commercial figures separate from QBC/XP; no checkout, settlement, auto-redemption, or external forex).

## 1. Integration & Wiring Gates
- [ ] `src/demo-integration.js` wired into live scene loop (`resolveHorizontalMovement`, `applyDemoModeToCamera`, `bindDeviceInspector`).
- [ ] Wired into target entry points (`founder-mobile.html`, `index.html`, and/or `world-3d.html` as applicable).
- [ ] Confirmed zero commercial/checkout/payment/settlement/forex code paths enabled.

## 2. Device, Browser & Build Matrix
| Date | Device / OS | Browser | Build / Commit | WebGL / Modes (`exterior`, `interior`, `sandton`, `jozi_start`, `world_overview`) | Movement / AABB Sliding | `#devicePanel` Inspector | Console / Network Notes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| YYYY-MM-DD | | | | | | | |

## 3. Watch Window Checkpoints & Feedback (`FB-001+`)
- **48-Hour Checkpoint (`2026-12-04`):** Pending confirmation / record observations.
- **72-Hour Checkpoint (`2026-12-05`):** Pending confirmation / record observations.
- **Deployment & Tag Verification:** Pending independent confirmation.
- **Unity / Phase 2 (`QuebecWorld.Buildings.Indoor`, `QW-AST-001`, `ZN-...`, `BLD-...`, `RM-...`):** Pending implementation and compile verification.

## Release Summary: `v6.0.0-demo1` (`main`)

* **Entity & Guardrails:** `K2026244798` | `operating_demo: true` | `DISABLED_NON_SETTLEMENT: true` | Browser-only simulation and non-settlement demo mode enforced across public routes and configs.
* **Verified Routes:**
  * `./index.html` (`#home`, `#founder`, `#qr`)
  * `./world-3d.html`
  * `./district-3d-viewport.html`
  * `./master-qr-gate.html` & `./qr-counter-cards.html`
  * `./unified-dashboard-demo.html`
  * `./full-world-prototype.html`
  * `./qw6-qr-social-entry.html`
  * `./founder-mobile.html`
  * `./smart-tv-multi-transport-stereo.html`
* **Verified Modules & Config:** `quebec-archipelago-selector.js`, `quebec-camera-focus.js`, `qw-browser-check.js` (with `Diagnostics` button + console summary), `src/config/prototype-targets.js`, and `sw.js` offline asset cache manifest.
* **CI/CD Verification (`.github/workflows/v6-verify.yml`):** Static asset & guardrail checks, `sw.js` precache coverage check, and live GitHub Pages HTTP smoke checks on `main`.
=