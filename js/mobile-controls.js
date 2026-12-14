import * as THREE from "three";

export function createMobileJoystick({
  container = document.body,
  size = 128,
  deadZone = 0.14
} = {}) {
  const vector = new THREE.Vector2(0, 0); // x: right/left [-1..1], y: forward/back [-1..1]
  let activePointerId = null;
  let originX = 0;
  let originY = 0;

  const maxRadius = size * 0.36;

  const baseEl = document.createElement("div");
  baseEl.setAttribute("aria-label", "Movement joystick");
  Object.assign(baseEl.style, {
    position: "fixed",
    left: "max(20px, env(safe-area-inset-left))",
    bottom: "max(20px, env(safe-area-inset-bottom))",
    width: `${size}px`,
    height: `${size}px`,
    borderRadius: "50%",
    background: "rgba(15, 23, 42, 0.58)",
    border: "1.5px solid rgba(56, 189, 248, 0.45)",
    backdropFilter: "blur(8px)",
    touchAction: "none",
    userSelect: "none",
    zIndex: "30",
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  });

  const knobSize = Math.round(size * 0.42);
  const knobEl = document.createElement("div");
  Object.assign(knobEl.style, {
    width: `${knobSize}px`,
    height: `${knobSize}px`,
    borderRadius: "50%",
    background: "linear-gradient(135deg, #38bdf8, #22c55e)",
    boxShadow: "0 4px 16px rgba(0, 0, 0, 0.45)",
    transform: "translate3d(0px, 0px, 0)",
    transition: "transform 80ms ease-out",
    pointerEvents: "none"
  });

  baseEl.appendChild(knobEl);
  container.appendChild(baseEl);

  function setKnob(dx, dy) {
    knobEl.style.transition = "none";
    knobEl.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  }

  function resetKnob() {
    activePointerId = null;
    vector.set(0, 0);
    knobEl.style.transition = "transform 140ms ease-out";
    knobEl.style.transform = "translate3d(0px, 0px, 0)";
  }

  function updateFromClient(clientX, clientY) {
    let dx = clientX - originX;
    let dy = clientY - originY;
    const dist = Math.hypot(dx, dy);

    if (dist > maxRadius && dist > 0) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }

    setKnob(dx, dy);

    let nx = dx / maxRadius;
    // Screen Y down is negative forward movement in world space
    let ny = -(dy / maxRadius);

    const mag = Math.hypot(nx, ny);
    if (mag < deadZone) {
      vector.set(0, 0);
    } else {
      const scaled = (mag - deadZone) / (1 - deadZone);
      vector.set((nx / mag) * scaled, (ny / mag) * scaled);
    }
  }

  function onPointerDown(e) {
    if (activePointerId !== null) return;
    e.preventDefault();
    activePointerId = e.pointerId;
    baseEl.setPointerCapture(e.pointerId);
    const rect = baseEl.getBoundingClientRect();
    originX = rect.left + rect.width / 2;
    originY = rect.top + rect.height / 2;
    updateFromClient(e.clientX, e.clientY);
  }

  function onPointerMove(e) {
    if (e.pointerId !== activePointerId) return;
    e.preventDefault();
    updateFromClient(e.clientX, e.clientY);
  }

  function onPointerUp(e) {
    if (e.pointerId !== activePointerId) return;
    e.preventDefault();
    resetKnob();
  }

  baseEl.addEventListener("pointerdown", onPointerDown);
  baseEl.addEventListener("pointermove", onPointerMove);
  baseEl.addEventListener("pointerup", onPointerUp);
  baseEl.addEventListener("pointercancel", onPointerUp);

  return {
    getInput() {
      return vector; // x: strafe [-1..1], y: forward [-1..1]
    },
    dispose() {
      baseEl.removeEventListener("pointerdown", onPointerDown);
      baseEl.removeEventListener("pointermove", onPointerMove);
      baseEl.removeEventListener("pointerup", onPointerUp);
      baseEl.removeEventListener("pointercancel", onPointerUp);
      baseEl.remove();
    }
  };
}

export function createCameraFollowController(camera, {
  offset = new THREE.Vector3(0, 2.4, 6.2),
  lookAtOffset = new THREE.Vector3(0, 1.3, 0),
  positionLerp = 0.1,
  lookLerp = 0.14
} = {}) {
  const desiredPos = new THREE.Vector3();
  const desiredLook = new THREE.Vector3();
  const currentLook = new THREE.Vector3();
  let initialized = false;

  return {
    snapTo(targetObj) {
      desiredPos.copy(targetObj.position).add(offset);
      camera.position.copy(desiredPos);
      currentLook.copy(targetObj.position).add(lookAtOffset);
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

      desiredPos.copy(targetObj.position).add(offset);
      camera.position.lerp(desiredPos, posAlpha);

      desiredLook.copy(targetObj.position).add(lookAtOffset);
      currentLook.lerp(desiredLook, lookAlpha);
      camera.lookAt(currentLook);
    }
  };import * as THREE from "three";

export function createMobileJoystick({
  container = document.body,
  size = 128,
  deadZone = 0.14
} = {}) {
  const vector = new THREE.Vector2(0, 0);
  let activePointerId = null;
  let originX = 0;
  let originY = 0;
  const maxRadius = size * 0.36;

  const baseEl = document.createElement("div");
  baseEl.setAttribute("aria-label", "Movement joystick");
  Object.assign(baseEl.style, {
    position: "fixed",
    left: "max(20px, env(safe-area-inset-left))",
    bottom: "max(20px, env(safe-area-inset-bottom))",
    width: `${size}px`,
    height: `${size}px`,
    borderRadius: "50%",
    background: "rgba(15, 23, 42, 0.58)",
    border: "1.5px solid rgba(56, 189, 248, 0.45)",
    backdropFilter: "blur(8px)",
    touchAction: "none",
    userSelect: "none",
    zIndex: "30",
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  });

  const knobSize = Math.round(size * 0.42);
  const knobEl = document.createElement("div");
  Object.assign(knobEl.style, {
    width: `${knobSize}px`,
    height: `${knobSize}px`,
    borderRadius: "50%",
    background: "linear-gradient(135deg, #38bdf8, #22c55e)",
    boxShadow: "0 4px 16px rgba(0, 0, 0, 0.45)",
    transform: "translate3d(0px, 0px, 0)",
    transition: "transform 80ms ease-out",
    pointerEvents: "none"
  });

  baseEl.appendChild(knobEl);
  container.appendChild(baseEl);

  function setKnob(dx, dy) {
    knobEl.style.transition = "none";
    knobEl.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  }

  function resetKnob() {
    activePointerId = null;
    vector.set(0, 0);
    knobEl.style.transition = "transform 140ms ease-out";
    knobEl.style.transform = "translate3d(0px, 0px, 0)";
  }

  function updateFromClient(clientX, clientY) {
    let dx = clientX - originX;
    let dy = clientY - originY;
    const dist = Math.hypot(dx, dy);

    if (dist > maxRadius && dist > 0) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }

    setKnob(dx, dy);

    const nx = dx / maxRadius;
    const ny = -(dy / maxRadius);
    const mag = Math.hypot(nx, ny);

    if (mag < deadZone) {
      vector.set(0, 0);
    } else {
      const scaled = (mag - deadZone) / (1 - deadZone);
      vector.set((nx / mag) * scaled, (ny / mag) * scaled);
    }
  }

  function onPointerDown(e) {
    if (activePointerId !== null) return;
    e.preventDefault();
    e.stopPropagation();
    activePointerId = e.pointerId;
    baseEl.setPointerCapture(e.pointerId);
    const rect = baseEl.getBoundingClientRect();
    originX = rect.left + rect.width / 2;
    originY = rect.top + rect.height / 2;
    updateFromClient(e.clientX, e.clientY);
  }

  function onPointerMove(e) {
    if (e.pointerId !== activePointerId) return;
    e.preventDefault();
    e.stopPropagation();
    updateFromClient(e.clientX, e.clientY);
  }

  function onPointerUp(e) {
    if (e.pointerId !== activePointerId) return;
    e.preventDefault();
    e.stopPropagation();
    resetKnob();
  }

  baseEl.addEventListener("pointerdown", onPointerDown);
  baseEl.addEventListener("pointermove", onPointerMove);
  baseEl.addEventListener("pointerup", onPointerUp);
  baseEl.addEventListener("pointercancel", onPointerUp);

  return {
    getInput() {
      return vector;
    },
    dispose() {
      baseEl.removeEventListener("pointerdown", onPointerDown);
      baseEl.removeEventListener("pointermove", onPointerMove);
      baseEl.removeEventListener("pointerup", onPointerUp);
      baseEl.removeEventListener("pointercancel", onPointerUp);
      baseEl.remove();
    }
  };
}

export function createMobileActionButtons({ container = document.body } = {}) {
  let sprintHeld = false;
  let jumpQueued = false;

  const padEl = document.createElement("div");
  padEl.setAttribute("aria-label", "Action buttons");
  Object.assign(padEl.style, {
    position: "fixed",
    right: "max(20px, env(safe-area-inset-right))",
    bottom: "max(22px, env(safe-area-inset-bottom))",
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    gap: "12px",
    zIndex: "30",
    pointerEvents: "none"
  });

  function makeBtn(label, sizePx, accentBg) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = label;
    Object.assign(btn.style, {
      pointerEvents: "auto",
      width: `${sizePx}px`,
      height: `${sizePx}px`,
      borderRadius: "50%",
      border: "1.5px solid rgba(255, 255, 255, 0.25)",
      background: accentBg,
      color: "#06101d",
      fontWeight: "700",
      fontSize: sizePx >= 64 ? "0.85rem" : "0.75rem",
      letterSpacing: "0.03em",
      touchAction: "none",
      userSelect: "none",
      boxShadow: "0 6px 18px rgba(0, 0, 0, 0.4)"
    });
    return btn;
  }

  const jumpBtn = makeBtn("JUMP", 64, "linear-gradient(135deg, #38bdf8, #818cf8)");
  const sprintBtn = makeBtn("SPRINT", 56, "linear-gradient(135deg, #22c55e, #4ade80)");

  function stopBubble(e) {
    e.stopPropagation();
  }

  function onJumpDown(e) {
    e.preventDefault();
    e.stopPropagation();
    jumpQueued = true;
  }

  function onSprintDown(e) {
    e.preventDefault();
    e.stopPropagation();
    sprintHeld = true;
    sprintBtn.style.transform = "scale(0.94)";
  }

  function onSprintUp(e) {
    e.preventDefault();
    e.stopPropagation();
    sprintHeld = false;
    sprintBtn.style.transform = "scale(1)";
  }

  jumpBtn.addEventListener("pointerdown", onJumpDown);
  jumpBtn.addEventListener("pointerup", stopBubble);
  jumpBtn.addEventListener("pointercancel", stopBubble);

  sprintBtn.addEventListener("pointerdown", onSprintDown);
  sprintBtn.addEventListener("pointerup", onSprintUp);
  sprintBtn.addEventListener("pointercancel", onSprintUp);
  sprintBtn.addEventListener("pointerleave", onSprintUp);

  padEl.append(jumpBtn, sprintBtn);
  container.appendChild(padEl);

  return {
    isSprinting() {
      return sprintHeld;
    },
    consumeJump() {
      const pressed = jumpQueued;
      jumpQueued = false;
      return pressed;
    },
    dispose() {
      jumpBtn.removeEventListener("pointerdown", onJumpDown);
      jumpBtn.removeEventListener("pointerup", stopBubble);
      jumpBtn.removeEventListener("pointercancel", stopBubble);

      sprintBtn.removeEventListener("pointerdown", onSprintDown);
      sprintBtn.removeEventListener("pointerup", onSprintUp);
      sprintBtn.removeEventListener("pointercancel", onSprintUp);
      sprintBtn.removeEventListener("pointerleave", onSprintUp);
      padEl.remove();
    }
  };
}
}