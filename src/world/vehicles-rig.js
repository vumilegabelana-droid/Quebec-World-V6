import * as THREE from "three";
import { QW6_VEHICLES } from "../config/fleet-and-space.js";
import { sampleTerrainHeight } from "./terrain-islands.js";

const MODE_COLORS = {
  ground: 0xf59e0b,
  air: 0x38bdf8,
  marine: 0x2dd4bf,
  river: 0x60a5fa
};

function buildVehicleMesh(vehicle) {
  const root = new THREE.Group();
  root.name = `qw6-vehicle-${vehicle.id}`;

  const color = MODE_COLORS[vehicle.category] || 0xfbbf24;
  const bodyMat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.35,
    metalness: 0.45
  });

  const hull = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.9, 1.2), bodyMat);
  hull.castShadow = true;
  hull.receiveShadow = true;
  root.add(hull);

  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.55, 0.95),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2 })
  );
  cabin.position.set(0.1, 0.7, 0);
  root.add(cabin);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(1.5, 1.85, 24),
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      side: THREE.DoubleSide,
      visible: false
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = -0.35;
  root.add(ring);

  return { root, hull, ring, bodyMat };
}

export function createVehiclesRig(scene, options = {}) {
  const { resolveHorizontalCollision = null } = options;
  const group = new THREE.Group();
  group.name = "qw6-vehicles-rig";

  let paused = false;
  let elapsed = 0;
  let focusedVehicleId = null;

  const entries = QW6_VEHICLES.map((vehicle, idx) => {
    const built = buildVehicleMesh(vehicle);
    const waypoints =
      Array.isArray(vehicle.waypoints) && vehicle.waypoints.length > 0
        ? vehicle.waypoints
        : [vehicle.spawn || { x: 0, y: 2, z: 0 }];

    const start = waypoints[0];
    built.root.position.set(start.x, start.y, start.z);
    group.add(built.root);

    return {
      vehicle,
      ...built,
      waypoints,
      phase: idx * 1.35
    };
  });

  scene.add(group);

  function setFocusedVehicle(vehicleId) {
    focusedVehicleId = vehicleId;
    for (const entry of entries) {
      entry.ring.material.visible = entry.vehicle.id === focusedVehicleId;
    }
  }

  function setPaused(nextPaused) {
    paused = Boolean(nextPaused);
  }

  function update(deltaSeconds) {
    if (paused || !Number.isFinite(deltaSeconds) || deltaSeconds <= 0) return;
    elapsed += deltaSeconds;

    for (const entry of entries) {
      const { vehicle, root, waypoints, phase } = entry;
      const speed = vehicle.category === "air" ? 0.35 : 0.22;
      const t = elapsed * speed + phase;

      const count = waypoints.length;
      const segFloat = ((t % count) + count) % count;
      const idxA = Math.floor(segFloat) % count;
      const idxB = (idxA + 1) % count;
      const alpha = segFloat - Math.floor(segFloat);

      const a = waypoints[idxA];
      const b = waypoints[idxB];

      let nextX = a.x + (b.x - a.x) * alpha;
      let nextZ = a.z + (b.z - a.z) * alpha;

      if (vehicle.category === "ground" && typeof resolveHorizontalCollision === "function") {
        const resolved = resolveHorizontalCollision(nextX, nextZ, 1.1, vehicle.id);
        nextX = resolved.x;
        nextZ = resolved.z;
      }

      let nextY = a.y + (b.y - a.y) * alpha;
      if (vehicle.category === "ground") {
        nextY = Math.max(0.8, sampleTerrainHeight(nextX, nextZ) + 0.6);
      } else if (vehicle.category === "marine" || vehicle.category === "river") {
        nextY = 0.75 + Math.sin(elapsed * 2.4 + phase) * 0.12;
      } else if (vehicle.category === "air") {
        nextY = nextY + Math.sin(elapsed * 1.8 + phase) * 0.6;
      }

      const dx = b.x - a.x;
      const dz = b.z - a.z;
      if (Math.abs(dx) + Math.abs(dz) > 0.001) {
        root.rotation.y = Math.atan2(dx, dz);
      }

      root.position.set(nextX, nextY, nextZ);
    }
  }

  return {
    group,
    entries,
    update,
    setPaused,
    setFocusedVehicle
  };
}