import * as THREE from "three";

export const LAB_HUB_META = Object.freeze({
  zoneId: "LM-LAB",
  title: "Sky Tech & Lab Hub",
  tracks: ["QW-V6-RD11..RD19", "OceanSort AI-01", "RiverGuard AI", "Battery 29 Microgrid"],
  anchor: [-76, 0, -84],
  scaleMetersPerUnit: 1,
  entity: "Entity K2026244798",
  release: "v6.0.0-demo1",
  operating_demo: true,
  live_release: false,
  DISABLED_NON_SETTLEMENT: true,
  SETTLEMENT_REMOVED: true
});

export const LAB_WAYPOINTS = Object.freeze([
  { id: "LAB-SKYTECH", name: "Sky Technology Centre", x: -76, z: -84, color: "#2dd4bf" },
  { id: "LAB-OCEANSORT", name: "OceanSort AI-01 Bay", x: -90, z: -72, color: "#38bdf8" },
  { id: "LAB-RIVERGUARD", name: "RiverGuard & Battery 29", x: -62, z: -96, color: "#34d399" }
]);

function makeLabSign(text, accent = "#2dd4bf") {
  const canvas = document.createElement("canvas");
  canvas.width = 320;
  canvas.height = 72;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "rgba(7, 11, 22, 0.9)";
  ctx.fillRect(6, 6, 308, 60);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  ctx.strokeRect(6, 6, 308, 60);

  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 18px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 160, 36);

  const tex = new THREE.CanvasTexture(canvas);
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })
  );
  sprite.scale.set(6.4, 1.4, 1);
  return sprite;
}

export function installLabHub(scene) {
  const labGroup = new THREE.Group();
  labGroup.name = "SkyTechLabHub";

  const [ax, , az] = LAB_HUB_META.anchor;

  // R&D Campus Platform
  const campusDeck = new THREE.Mesh(
    new THREE.BoxGeometry(46, 0.35, 46),
    new THREE.MeshStandardMaterial({ color: "#13223e", roughness: 0.75, metalness: 0.22 })
  );
  campusDeck.position.set(ax, 0.17, az);
  labGroup.add(campusDeck);

  // Main Research Dome / Hangar
  const hangar = new THREE.Mesh(
    new THREE.CylinderGeometry(7.5, 8.2, 6.5, 24),
    new THREE.MeshStandardMaterial({ color: "#0f172a", metalness: 0.55, roughness: 0.32 })
  );
  hangar.position.set(ax, 3.6, az);
  labGroup.add(hangar);

  // Rotating Lab Gyroscope Ring
  const gyroRing = new THREE.Mesh(
    new THREE.TorusGeometry(4.6, 0.24, 14, 36),
    new THREE.MeshStandardMaterial({
      color: "#2dd4bf",
      emissive: "#0d9488",
      emissiveIntensity: 0.55
    })
  );
  gyroRing.position.set(ax, 9.8, az);
  labGroup.add(gyroRing);

  // Battery 29 Storage Bank Modules
  for (let i = 0; i < 3; i++) {
    const cell = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 3.4, 2.6),
      new THREE.MeshStandardMaterial({
        color: "#1e293b",
        emissive: "#10b981",
        emissiveIntensity: 0.28,
        metalness: 0.4,
        roughness: 0.4
      })
    );
    cell.position.set(ax + 12 + i * 3.4, 2.05, az + 8);
    labGroup.add(cell);
  }

  // OceanSort AI-01 & RiverGuard AI Rig Hull
  const rigHull = new THREE.Mesh(
    new THREE.BoxGeometry(8.5, 1.6, 4.2),
    new THREE.MeshStandardMaterial({
      color: "#38bdf8",
      emissive: "#0284c7",
      emissiveIntensity: 0.25,
      metalness: 0.45,
      roughness: 0.35
    })
  );
  rigHull.position.set(ax - 12, 1.15, az - 10);
  labGroup.add(rigHull);

  // Waypoint Signs & Checkpoint Rings
  const labTriggers = [];
  LAB_WAYPOINTS.forEach((wp) => {
    const sign = makeLabSign(wp.name, wp.color);
    sign.position.set(wp.x, wp.id === "LAB-SKYTECH" ? 13.5 : 8.5, wp.z);
    labGroup.add(sign);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(3.8, 0.16, 10, 30),
      new THREE.MeshStandardMaterial({
        color: wp.color,
        emissive: wp.color,
        emissiveIntensity: 0.5
      })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(wp.x, 0.42, wp.z + 4);
    labGroup.add(ring);

    labTriggers.push({ waypoint: wp, ring, lastTriggered: 0 });
  });

  scene.add(labGroup);

  return {
    group: labGroup,
    waypoints: LAB_WAYPOINTS,
    update(dt, roverPosition, onLabWaypointReached) {
      gyroRing.rotation.y += dt * 1.45;
      gyroRing.rotation.x += dt * 0.55;
      const now = performance.now();
      labTriggers.forEach((item) => {
        item.ring.rotation.z += dt * 1.1;
        if (!roverPosition) return;
        const dist = Math.hypot(
          roverPosition.x - item.ring.position.x,
          roverPosition.z - item.ring.position.z
        );
        if (dist < 4.2 && now - item.lastTriggered > 8000) {
          item.lastTriggered = now;
          if (typeof onLabWaypointReached === "function") {
            onLabWaypointReached(item.waypoint);
          }
        }
      });
    }
  };
}