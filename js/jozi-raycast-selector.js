// Configurable layer raycast selector and 54-island + 10-island archipelago
// builder for Quebec World V6 (Entity K2026244798, v6.0.0-demo1).
// Non-settlement simulation preview only: operating_demo: true | DISABLED_NON_SETTLEMENT: true.
import * as THREE from 'https://unpkg.com/three@0.170.0/build/three.module.js';

const DEFAULT_LAYERS = ['jozi-modular', 'island-54', 'island-10'];
const DEFAULT_HIGHLIGHT_HEX = 0x2b547e;

const SECTORS_54 = [
  'Southern Basin',
  'Eastern Rim',
  'Central Atolls',
  'Northern Ridge',
  'Western Shelf',
  'Orbital/Estuary Links'
];

const MODES = ['Land', 'Marine', 'Rail', 'Air'];

function getClampedNdc(clientX, clientY, domElement, targetVec) {
  const rect = domElement.getBoundingClientRect();
  if (!rect.width || !rect.height) return false;

  targetVec.x = Math.min(1, Math.max(-1, ((clientX - rect.left) / rect.width) * 2 - 1));
  targetVec.y = Math.min(1, Math.max(-1, -((clientY - rect.top) / rect.height) * 2 + 1));
  return true;
}

function isVisibleWithinGroup(object, rootGroup) {
  let current = object;
  while (current) {
    if (!current.visible) return false;
    if (current === rootGroup) return true;
    current = current.parent;
  }
  return false;
}

function matchesLayerRule(userData, allowedSet, predicate) {
  if (typeof predicate === 'function') {
    return Boolean(predicate(userData));
  }
  const layer = userData?.layer;
  return Boolean(layer && allowedSet.has(layer));
}

function resolveSelectableMesh(hitObject, rootGroup, allowedSet, predicate) {
  let current = hitObject;
  while (current) {
    if (matchesLayerRule(current.userData, allowedSet, predicate) && isVisibleWithinGroup(current, rootGroup)) {
      return current;
    }
    if (current === rootGroup) break;
    current = current.parent;
  }
  return null;
}

export function attachJoziRaycastSelector({
  domElement,
  camera,
  group,
  layers = DEFAULT_LAYERS,
  predicate,
  dragThresholdPx = 6,
  highlightHex = DEFAULT_HIGHLIGHT_HEX,
  onSelect
}) {
  if (!domElement || !camera || !group) {
    throw new Error('attachJoziRaycastSelector requires domElement, camera, and group.');
  }

  const allowedSet = new Set(Array.isArray(layers) && layers.length ? layers : DEFAULT_LAYERS);
  const raycaster = new THREE.Raycaster();
  const pointerNDC = new THREE.Vector2();

  let selectedMesh = null;
  let originalMaterial = null;
  let clonedHighlightMaterial = null;
  let activePointerId = null;
  let downPos = null;
  let movedBeyondThreshold = false;

  function clearSelection(notify = false) {
    if (selectedMesh) {
      if (originalMaterial) {
        selectedMesh.material = originalMaterial;
      }
      if (clonedHighlightMaterial) {
        clonedHighlightMaterial.dispose();
        clonedHighlightMaterial = null;
      }
      selectedMesh = null;
      originalMaterial = null;
    }

    if (notify && typeof onSelect === 'function') {
      onSelect(null, null);
    }
  }

  function applyHighlight(mesh) {
    clearSelection(false);
    selectedMesh = mesh;

    // Clone only the picked mesh material so shared geometries/materials
    // across districts and islands stay isolated.
    if (mesh?.material && !Array.isArray(mesh.material) && mesh.material.emissive) {
      originalMaterial = mesh.material;
      clonedHighlightMaterial = mesh.material.clone();
      clonedHighlightMaterial.emissive.setHex(highlightHex);
      mesh.material = clonedHighlightMaterial;
    }

    if (typeof onSelect === 'function') {
      onSelect(mesh.userData || {}, mesh);
    }
  }

  function selectAtClientCoords(clientX, clientY) {
    if (!group.visible) {
      clearSelection(true);
      return null;
    }

    if (!getClampedNdc(clientX, clientY, domElement, pointerNDC)) {
      return null;
    }

    camera.updateMatrixWorld?.();
    raycaster.setFromCamera(pointerNDC, camera);

    const hits = raycaster.intersectObjects(group.children, true);
    for (const hit of hits) {
      const candidate = resolveSelectableMesh(hit.object, group, allowedSet, predicate);
      if (candidate) {
        if (candidate !== selectedMesh) {
          applyHighlight(candidate);
        } else if (typeof onSelect === 'function') {
          onSelect(candidate.userData || {}, candidate);
        }
        return candidate;
      }
    }

    clearSelection(true);
    return null;
  }

  const handlePointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    if (activePointerId !== null) return;
    activePointerId = event.pointerId ?? 'mouse';
    downPos = { x: event.clientX, y: event.clientY };
    movedBeyondThreshold = false;
  };

  const handlePointerMove = (event) => {
    const pid = event.pointerId ?? 'mouse';
    if (activePointerId !== pid || !downPos || movedBeyondThreshold) return;
    if (Math.hypot(event.clientX - downPos.x, event.clientY - downPos.y) > dragThresholdPx) {
      movedBeyondThreshold = true;
    }
  };

  const handlePointerUp = (event) => {
    const pid = event.pointerId ?? 'mouse';
    if (activePointerId !== pid || !downPos) return;
    const wasDrag = movedBeyondThreshold;
    const { clientX, clientY } = event;

    activePointerId = null;
    downPos = null;
    movedBeyondThreshold = false;

    if (!wasDrag) {
      selectAtClientCoords(clientX, clientY);
    }
  };

  const handlePointerCancel = (event) => {
    const pid = event.pointerId ?? 'mouse';
    if (activePointerId === pid) {
      activePointerId = null;
      downPos = null;
      movedBeyondThreshold = false;
    }
  };

  domElement.addEventListener('pointerdown', handlePointerDown, { passive: true });
  domElement.addEventListener('pointermove', handlePointerMove, { passive: true });
  domElement.addEventListener('pointerup', handlePointerUp, { passive: true });
  domElement.addEventListener('pointercancel', handlePointerCancel, { passive: true });

  return {
    setLayers: (nextLayers) => {
      allowedSet.clear();
      (Array.isArray(nextLayers) ? nextLayers : DEFAULT_LAYERS).forEach((l) => allowedSet.add(l));
    },
    clearSelection: () => clearSelection(true),
    selectAtClientCoords,
    dispose: () => {
      domElement.removeEventListener('pointerdown', handlePointerDown);
      domElement.removeEventListener('pointermove', handlePointerMove);
      domElement.removeEventListener('pointerup', handlePointerUp);
      domElement.removeEventListener('pointercancel', handlePointerCancel);
      activePointerId = null;
      downPos = null;
      movedBeyondThreshold = false;
      clearSelection(false);
    }
  };
}

/**
 * Builds a Three.js Group containing all 54 island/state meshes across the
 * 6 sectors plus the 10-island archipelago sector (64 pickable island meshes total).
 * All numeric allocations are non-settlement demo previews only.
 */
export function buildQuebecArchipelagoGroup({
  radius54 = 48,
  radius10 = 18,
  includeTenIslandRing = true
} = {}) {
  const rootGroup = new THREE.Group();
  rootGroup.name = 'quebec-v6-archipelago-group';

  const group54 = new THREE.Group();
  group54.name = 'archipelago-54-islands';
  rootGroup.add(group54);

  const geometries = [];
  const materials = [];

  for (let i = 0; i < 54; i++) {
    const idx = i + 1;
    const code = `ISL-${String(idx).padStart(2, '0')}`;
    const sector = SECTORS_54[i % SECTORS_54.length];
    const mode = MODES[i % MODES.length];
    const angle = (i / 54) * Math.PI * 2;
    const radialJitter = ((i * 7) % 5 - 2) * 1.1;
    const r = radius54 + radialJitter;

    const x = Math.cos(angle) * r;
    const z = Math.sin(angle) * r;
    const height = 1.4 + (i % 6) * 0.55;
    const topRadius = 1.6 + (i % 4) * 0.35;

    const geo = new THREE.CylinderGeometry(topRadius * 0.72, topRadius, height, 7);
    const mat = new THREE.MeshStandardMaterial({
      color: i % 2 === 0 ? 0x1d4ed8 : 0x0f766e,
      emissive: 0x061224,
      roughness: 0.65,
      metalness: 0.15
    });

    geometries.push(geo);
    materials.push(mat);

    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, height / 2, z);
    mesh.name = code;
    mesh.userData = {
      layer: 'island-54',
      archipelago: '54-island-atlas',
      id: code,
      name: `${sector} Node ${idx}`,
      sector,
      mode,
      demoQbcAllocation: 1200 + idx * 150,
      demoZarPreview: 25000 + idx * 4500,
      operating_demo: true,
      DISABLED_NON_SETTLEMENT: true
    };

    group54.add(mesh);
  }

  const group10 = new THREE.Group();
  group10.name = 'archipelago-10-islands';
  group10.visible = includeTenIslandRing;
  rootGroup.add(group10);

  if (includeTenIslandRing) {
    for (let j = 0; j < 10; j++) {
      const idx = j + 1;
      const code = `ARC10-${String(idx).padStart(2, '0')}`;
      const mode = MODES[j % MODES.length];
      const angle = (j / 10) * Math.PI * 2;
      const x = Math.cos(angle) * radius10;
      const z = Math.sin(angle) * radius10;
      const height = 2.2 + (j % 4) * 0.7;

      const geo = new THREE.CylinderGeometry(2.1, 2.7, height, 8);
      const mat = new THREE.MeshStandardMaterial({
        color: 0x0284c7,
        emissive: 0x051829,
        roughness: 0.5,
        metalness: 0.2
      });

      geometries.push(geo);
      materials.push(mat);

      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, height / 2, z);
      mesh.name = code;
      mesh.userData = {
        layer: 'island-10',
        archipelago: '10-island-sector',
        id: code,
        name: `Archipelago Island ${idx}`,
        sector: '10-Island Archipelago Sector',
        mode,
        demoQbcAllocation: 3000 + idx * 400,
        demoZarPreview: 60000 + idx * 8000,
        operating_demo: true,
        DISABLED_NON_SETTLEMENT: true
      };

      group10.add(mesh);
    }
  }

  return {
    group: rootGroup,
    group54,
    group10,
    totalCount: 54 + (includeTenIslandRing ? 10 : 0),
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    }
  };<!-- Add inside <main> or alongside your viewport controls in district-3d-viewport.html -->
<div class="viewport-hud" style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px;">
  <label style="font-size:0.82rem;">
    Pickable Layers:
    <select id="layerFilterSelect">
      <option value="all">All (jozi-modular + 54 + 10 Islands)</option>
      <option value="islands">Islands Only (island-54 + island-10)</option>
      <option value="jozi">Jozi Modular Only (jozi-modular)</option>
    </select>
  </label>
  <button type="button" id="toggleTenRingBtn">Toggle 10-Island Ring</button>
  <button type="button" id="clearPickBtn">Clear Selection</button>
  <span id="pickedNodeSummary" style="font-size:0.82rem;color:#38bdf8;">
    Selected: None (click or tap a Jozi building or island)
  </span>
</div>

<script type="module">
  import * as THREE from 'https://unpkg.com/three@0.170.0/build/three.module.js';
  import {
    attachJoziRaycastSelector,
    buildQuebecArchipelagoGroup
  } from './quebec-archipelago-selector.js';

  // Assume `scene`, `camera`, `renderer`, and `districtGroup` (containing `jozi-modular` meshes)
  // are already initialized in district-3d-viewport.html.
  const archipelago = buildQuebecArchipelagoGroup({
    radius54: 48,
    radius10: 18,
    includeTenIslandRing: true
  });

  // Combine Jozi modular meshes and all 54 + 10 island meshes under one selectable root group.
  const selectableRootGroup = new THREE.Group();
  selectableRootGroup.name = 'qw-v6-selectable-root';
  if (typeof districtGroup !== 'undefined' && districtGroup) {
    selectableRootGroup.add(districtGroup);
  }
  selectableRootGroup.add(archipelago.group);
  scene.add(selectableRootGroup);

  const summaryEl = document.getElementById('pickedNodeSummary');
  const layerSelect = document.getElementById('layerFilterSelect');
  const toggleRingBtn = document.getElementById('toggleTenRingBtn');
  const clearPickBtn = document.getElementById('clearPickBtn');

  function formatSelection(userData) {
    if (!userData) {
      summaryEl.textContent = 'Selected: None (click or tap a Jozi building or island)';
      return;
    }
    const idPart = userData.id ? `${userData.id} • ` : '';
    const namePart = userData.name || userData.layer || 'Node';
    const sectorPart = userData.sector ? ` [${userData.sector}]` : '';
    const qbcPart = userData.demoQbcAllocation ? ` • ${userData.demoQbcAllocation} QbC (demo)` : '';
    summaryEl.textContent = `Selected: ${idPart}${namePart}${sectorPart}${qbcPart}`;
  }

  const selector = attachJoziRaycastSelector({
    domElement: renderer.domElement,
    camera,
    group: selectableRootGroup,
    layers: ['jozi-modular', 'island-54', 'island-10'],
    dragThresholdPx: 6,
    onSelect: (userData) => {
      formatSelection(userData);
    }
  });

  layerSelect.addEventListener('change', () => {
    if (layerSelect.value === 'islands') {
      selector.setLayers(['island-54', 'island-10']);
    } else if (layerSelect.value === 'jozi') {
      selector.setLayers(['jozi-modular']);
    } else {
      selector.setLayers(['jozi-modular', 'island-54', 'island-10']);
    }
    selector.clearSelection();
  });

  toggleRingBtn.addEventListener('click', () => {
    archipelago.group10.visible = !archipelago.group10.visible;
    selector.clearSelection();
  });

  clearPickBtn.addEventListener('click', () => {
    selector.clearSelection();
  });

  window.addEventListener('beforeunload', () => {
    selector.dispose();
    archipelago.dispose();
  });
</script>git checkout main
git add quebec-archipelago-selector.js district-3d-viewport.html
git commit -m "feat(v6): wire 54+10 island group and configurable raycast selector into district-3d-viewport"
git push origin main/**
 * Quebec World V6 — 3D Viewport Raycaster for 54 Islands (ISL-01 .. ISL-54)
 * Clicks an island mesh (or pin) in the Three.js canvas and syncs it with
 * QW_54_ISLANDS and the mini-map selector (QW_54_ISLANDS_OVERLAY_API).
 */
(() => {
  if (window.__QW_54_ISLANDS_RAYCASTER__) return;
  window.__QW_54_ISLANDS_RAYCASTER__ = true;

  const RAY_CONFIG = {
    maxDragDistancePx: 6,
    islandPattern: /\b(ISL-(?:0[1-9]|[1-4][0-9]|5[0-4]))\b/i,
  };

  function getCanvas() {
    return (
      document.getElementById("world-canvas") ||
      document.getElementById("three-canvas") ||
      document.querySelector("#scene-wrapper canvas, #three-viewport-wrap canvas, canvas")
    );
  }

  function getSceneAndCamera() {
    const scene = window.scene || window.QW_ENGINE?.scene || null;
    const camera = window.camera || window.QW_ENGINE?.camera || null;
    return { scene, camera };
  }

  function getTargetObjects(scene) {
    const group =
      scene.getObjectByName("qw-54-islands-group") ||
      window.QW_54_ISLANDS_STATE?.meshes;

    if (group && typeof group.values === "function") {
      return Array.from(group.values()).filter(Boolean);
    }
    if (group && Array.isArray(group.children)) {
      return group.children;
    }
    return scene.children || [];
  }

  function extractIslandId(obj) {
    let cur = obj;
    while (cur) {
      const dataId = cur.userData?.islandId || cur.userData?.pinId;
      if (dataId && RAY_CONFIG.islandPattern.test(String(dataId))) {
        return String(dataId).toUpperCase().match(RAY_CONFIG.islandPattern)[1].toUpperCase();
      }
      if (cur.name && RAY_CONFIG.islandPattern.test(String(cur.name))) {
        return String(cur.name).toUpperCase().match(RAY_CONFIG.islandPattern)[1].toUpperCase();
      }
      cur = cur.parent;
    }
    return null;
  }

  function syncSelection(islandId, hitPoint = null) {
    const id = String(islandId).toUpperCase();

    if (window.QW_54_ISLANDS_OVERLAY_API && typeof window.QW_54_ISLANDS_OVERLAY_API.select === "function") {
      window.QW_54_ISLANDS_OVERLAY_API.select(id);
    } else if (window.QW_54_ISLANDS && typeof window.QW_54_ISLANDS.focus === "function") {
      window.QW_54_ISLANDS.focus(id);
    }

    window.dispatchEvent(
      new CustomEvent("qw:island-3d-clicked", {
        detail: { islandId: id, point: hitPoint || null },
      })
    );
  }

  function bindRaycaster() {
    const THREE = window.THREE;
    const canvas = getCanvas();
    if (!THREE || !canvas) return false;

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let downPos = null;

    canvas.addEventListener("pointerdown", (e) => {
      downPos = { x: e.clientX, y: e.clientY };
    });

    canvas.addEventListener("pointerup", (e) => {
      if (!downPos) return;
      const moved = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      downPos = null;
      if (moved > RAY_CONFIG.maxDragDistancePx) return; // Ignore camera orbit/drag

      const { scene, camera } = getSceneAndCamera();
      if (!scene || !camera) return;

      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointerNdc, camera);
      const targets = getTargetObjects(scene);
      const hits = raycaster.intersectObjects(targets, true);

      for (const hit of hits) {
        const islandId = extractIslandId(hit.object);
        if (islandId) {
          syncSelection(islandId, hit.point);
          break;
        }
      }
    });

    return true;
  }

  // Retry briefly if Three.js / canvas initializes slightly after script load
  if (!bindRaycaster()) {
    let tries = 0;
    const poll = setInterval(() => {
      tries += 1;
      if (bindRaycaster() || tries >= 40) clearInterval(poll);
    }, 250);
  }

  window.QW_54_ISLANDS_RAYCASTER_API = {
    bind: bindRaycaster,
    select: syncSelection,
  };
})();
}