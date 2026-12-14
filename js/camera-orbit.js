import * as THREE from "three";

export function createOrbitCameraController(camera, {
  container = document.body,
  distance = 6.5,
  heightOffset = 2.2,
  lookAtHeight = 1.3,
  minPitch = -0.25, // radians (~ -14 deg)
  maxPitch = 0.85,  // radians (~ +49 deg)
  yawSensitivity = 0.0065,
  pitchSensitivity = 0.005,
  positionLerp = 0.14,
  lookLerp = 0.18,
  enableTouchDrag = true
} = {}) {
  let yaw = 0;       // horizontal angle around target (0 = looking toward -Z)
  let pitch = 0.22;  // vertical tilt angle
  let activePointerId = null;
  let lastX = 0;
  let lastY = 0;
  let initialized = false;

  const desiredPos = new THREE.Vector3();
  const desiredLook = new THREE.Vector3();
  const currentLook = new THREE.Vector3();
  const forwardFlat = new THREE.Vector3();
  const rightFlat = new THREE.Vector3();

  // Right half of the screen touch-drag zone (leaves left side free for joystick)
  const dragZone = document.createElement("div");
  dragZone.setAttribute("aria-label", "Camera orbit area");
  Object.assign(dragZone.style, {
    position: "fixed",
    top: "0",
    right: "0",
    width: "55vw",
    height: "100dvh",
    touchAction: "none",
    userSelect: "none",
    zIndex: "15",
    background: "transparent"
  });

  function onPointerDown(e) {
    if (activePointerId !== null) return;
    // Ignore touches on interactive HUD buttons/controls if any sit on the right
    if (e.target !== dragZone) return;
    e.preventDefault();
    activePointerId = e.pointerId;
    dragZone.setPointerCapture(e.pointerId);
    lastX = e.clientX;
    lastY = e.clientY;
  }

  function onPointerMove(e) {
    if (e.pointerId !== activePointerId) return;
    e.preventDefault();
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;

    yaw -= dx * yawSensitivity;
    pitch = THREE.MathUtils.clamp(pitch + dy * pitchSensitivity, minPitch, maxPitch);
  }

  function onPointerUp(e) {
    if (e.pointerId !== activePointerId) return;
    e.preventDefault();
    activePointerId = null;
  }

  if (enableTouchDrag) {
    dragZone.addEventListener("pointerdown", onPointerDown);
    dragZone.addEventListener("pointermove", onPointerMove);
    dragZone.addEventListener("pointerup", onPointerUp);
    dragZone.addEventListener("pointercancel", onPointerUp);
    container.appendChild(dragZone);
  }

  function computeOrbitPosition(targetPos, outVec) {
    const horizDist = Math.cos(pitch) * distance;
    const vertDist = Math.sin(pitch) * distance + heightOffset;

    outVec.set(
      targetPos.x + Math.sin(yaw) * horizDist,
      targetPos.y + vertDist,
      targetPos.z + Math.cos(yaw) * horizDist
    );
  }

  return {
    getYaw() {
      return yaw;
    },
    getFlatBasis(outForward, outRight) {
      // Direction from camera toward target projected onto XZ plane
      forwardFlat.set(-Math.sin(yaw), 0, -Math.cos(yaw)).normalize();
      rightFlat.set(Math.cos(yaw), 0, -Math.sin(yaw)).normalize();
      outForward.copy(forwardFlat);
      outRight.copy(rightFlat);
    },
    snapTo(targetObj) {
      computeOrbitPosition(targetObj.position, desiredPos);
      camera.position.copy(desiredPos);
      currentLook.set(
        targetObj.position.x,
        targetObj.position.y + lookAtHeight,
        targetObj.position.z
      );
      camera.lookAt(currentLook);
      initialized = true;
    },
    update(targetObj, dt = 0.016) {
      if (!initialized) {
        this.snapTo(targetObj);
        return;
      }

      const frameScale = Math.min(dt * 60, 2.5);
      const posAlpha = 1 - Math.pow(1 - positionLerp, frameScale);
      const lookAlpha = 1 - Math.pow(1 - lookLerp, frameScale);

      computeOrbitPosition(targetObj.position, desiredPos);
      camera.position.lerp(desiredPos, posAlpha);

      desiredLook.set(
        targetObj.position.x,
        targetObj.position.y + lookAtHeight,
        targetObj.position.z
      );
      currentLook.lerp(desiredLook, lookAlpha);
      camera.lookAt(currentLook);
    },
    dispose() {
      if (enableTouchDrag) {
        dragZone.removeEventListener("pointerdown", onPointerDown);
        dragZone.removeEventListener("pointermove", onPointerMove);
        dragZone.removeEventListener("pointerup", onPointerUp);
        dragZone.removeEventListener("pointercancel", onPointerUp);
        dragZone.remove();
      }
    }
  };
}