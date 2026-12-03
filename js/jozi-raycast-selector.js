// Jozi-only raycast selector for the Quebec World V6 demo scene.
// This helper is opt-in: it only raycasts the supplied group and does not
// replace or alter any other scene pickers.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const joziRaycaster = new THREE.Raycaster();
const joziPointerNDC = new THREE.Vector2();
let selectedJoziBuilding = null;
let selectedOriginalEmissive = null;

function clearJoziSelection() {
  if (selectedJoziBuilding?.material?.emissive && selectedOriginalEmissive) {
    selectedJoziBuilding.material.emissive.copy(selectedOriginalEmissive);
  }
  selectedJoziBuilding = null;
  selectedOriginalEmissive = null;
}

function selectJoziBuildingAtClientCoords(clientX, clientY, domElement, camera, group, onSelect) {
  if (!group) return null;

  const rect = domElement.getBoundingClientRect();
  if (!rect.width || !rect.height) return null;

  joziPointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  joziPointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;

  joziRaycaster.setFromCamera(joziPointerNDC, camera);

  // Restrict intersections to this group's descendants, then select only
  // explicitly tagged Jozi modular meshes.
  const hits = joziRaycaster.intersectObjects(group.children, true);
  const hitMesh = hits.find((hit) => {
    let object = hit.object;
    while (object && object !== group) {
      if (!object.visible) return false;
      object = object.parent;
    }
    return hit.object?.userData?.layer === 'jozi-modular';
  })?.object || null;

  clearJoziSelection();

  if (hitMesh) {
    selectedJoziBuilding = hitMesh;
    if (hitMesh.material?.emissive) {
      selectedOriginalEmissive = hitMesh.material.emissive.clone();
      hitMesh.material.emissive.setHex(0x2b547e);
    }
    if (typeof onSelect === 'function') {
      onSelect(hitMesh.userData, hitMesh);
    }
  } else if (typeof onSelect === 'function') {
    onSelect(null, null);
  }

  return hitMesh;
}

export function attachJoziRaycastSelector({
  domElement,
  camera,
  group,
  dragThresholdPx = 6,
  onSelect
}) {
  if (!domElement || !camera || !group) {
    throw new Error('attachJoziRaycastSelector requires domElement, camera, and group.');
  }

  let downPos = null;
  let movedBeyondThreshold = false;

  const handlePointerDown = (event) => {
    if (event.button !== undefined && event.button !== 0) return;
    downPos = { x: event.clientX, y: event.clientY };
    movedBeyondThreshold = false;
  };

  const handlePointerMove = (event) => {
    if (!downPos || movedBeyondThreshold) return;
    const dx = event.clientX - downPos.x;
    const dy = event.clientY - downPos.y;
    if (Math.hypot(dx, dy) > dragThresholdPx) {
      movedBeyondThreshold = true;
    }
  };

  const handlePointerUp = (event) => {
    if (event.button !== undefined && event.button !== 0) return;
    if (!downPos) return;
    const wasDrag = movedBeyondThreshold;
    downPos = null;
    movedBeyondThreshold = false;

    if (wasDrag) return;
    selectJoziBuildingAtClientCoords(event.clientX, event.clientY, domElement, camera, group, onSelect);
  };

  const handlePointerCancel = () => {
    downPos = null;
    movedBeyondThreshold = false;
  };

  domElement.addEventListener('pointerdown', handlePointerDown);
  domElement.addEventListener('pointermove', handlePointerMove);
  domElement.addEventListener('pointerup', handlePointerUp);
  domElement.addEventListener('pointercancel', handlePointerCancel);

  return () => {
    domElement.removeEventListener('pointerdown', handlePointerDown);
    domElement.removeEventListener('pointermove', handlePointerMove);
    domElement.removeEventListener('pointerup', handlePointerUp);
    domElement.removeEventListener('pointercancel', handlePointerCancel);
    clearJoziSelection();
  };
}
