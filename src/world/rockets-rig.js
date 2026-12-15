import * as THREE from "three";
import { QW6_ROCKETS } from "../config/fleet-and-space.js";
import { sampleTerrainHeight } from "./terrain-islands.js";

const ROCKET_ACCENTS = {
  "RKT-01": 0x38bdf8,
  "RKT-02": 0xef4444,
  "RKT-03": 0xa855f7,
  "RKT-04": 0xf59e0b
};

function buildRocketUnit(rocket, baseY) {
  const unit = new THREE.Group();
  unit.name = `qw6-rocket-${rocket.id}`;

  const pad = new THREE.Mesh(
    new THREE.CylinderGeometry(2.6, 3.1, 0.5, 16),
    new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.7,
      metalness: 0.35
    })
  );
  pad.position.set(0, 0.25, 0);
  pad.receiveShadow = true;
  unit.add(pad);

  const stack = new THREE.Group();
  const accent = ROCKET_ACCENTS[rocket.id] || 0xf8fafc;

  const fuselage = new THREE.Mesh(
    new THREE.CylinderGeometry(0.65, 0.78, 4.4, 16),
    new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.3,
      metalness: 0.5
    })
  );
  fuselage.position.y = 2.7;
  fuselage.castShadow = true;
  stack.add(fuselage);

  const nose = new THREE.Mesh(
    new THREE.ConeGeometry(0.65, 1.4, 16),
    new THREE.MeshStandardMaterial({
      color: accent,
      roughness: 0.35,
      metalness: 0.4
    })
  );
  nose.position.y = 5.6;
  nose.castShadow = true;
  stack.add(nose);

  const plume = new THREE.Mesh(
    new THREE.ConeGeometry(0.5, 1.5, 12),
    new THREE.MeshBasicMaterial({
      color: 0xfb923c,
      transparent: true,
      opacity: 0.85
    })
  );
  plume.rotation.x = Math.PI;
  plume.position.y = -0.25;
  plume.visible = false;
  stack.add(plume);

  const focusRing = new THREE.Mesh(
    new THREE.RingGeometry(3.3, 3.7, 28),
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      side: THREE.DoubleSide,
      visible: false
    })
  );
  focusRing.rotation.x = -Math.PI / 2;
  focusRing.position.y = 0.08;
  unit.add(focusRing);

  unit.add(stack);

  const spawnX = rocket.spawn?.x ?? 35;
  const spawnZ = rocket.spawn?.z ?? 0;
  const groundY = typeof baseY === "number" ? baseY : Math.max(0.6, sampleTerrainHeight(spawnX, spawnZ));
  unit.position.set(spawnX, groundY, spawnZ);

  return { unit, stack, plume, focusRing, groundY };
}

export function createRocketsRig(scene) {
  const group = new THREE.Group();
  group.name = "qw6-rockets-rig";

  let paused = false;
  let elapsed = 0;
  let focusedRocketId = null;

  const entries = QW6_ROCKETS.map((rocket, idx) => {
    const built = buildRocketUnit(rocket);
    group.add(built.unit);
    return {
      rocket,
      ...built,
      phase: idx * 1.55
    };
  });

  scene.add(group);

  function setFocusedRocket(rocketId) {
    focusedRocketId = rocketId;
    for (const entry of entries) {
      entry.focusRing.material.visible = entry.rocket.id === focusedRocketId;
    }
  }

  function setPaused(nextPaused) {
    paused = Boolean(nextPaused);
  }

  function update(deltaSeconds) {
    if (paused || !Number.isFinite(deltaSeconds) || deltaSeconds <= 0) return;
    elapsed += deltaSeconds;

    for (const entry of entries) {
      const { stack, plume, phase, rocket } = entry;
      const isFocused = rocket.id === focusedRocketId;
      const cycle = (Math.sin(elapsed * 0.9 + phase) + 1) * 0.5;
      const lift = isFocused ? cycle * 3.2 : cycle * 1.1;

      stack.position.y = lift;
      const activeThrust = isFocused || lift > 0.35;
      plume.visible = activeThrust;
      if (activeThrust) {
        plume.scale.set(1, 0.8 + Math.sin(elapsed * 26 + phase) * 0.25, 1);
      }
    }
  }

  return {
    group,
    entries,
    update,
    setPaused,
    setFocusedRocket
  };
}