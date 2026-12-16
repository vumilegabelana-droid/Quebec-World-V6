import * as THREE from "three";

export const LAB_HUB_META = Object.freeze({
  zoneId: "LM-LAB",
  title: "Sky Tech & Lab Hub",
  tracks: ["QW-V6-RD11..RD19", "OceanSort AI-01", "RiverGuard AI", "Battery 29 Microgrid"],
  anchor: [-820, 0, -920],
  baseTopY: 0.4,
  scaleMetersPerUnit: 1,
  entity: "Entity K2026244798",
  reg: "2026/244798/07",
  csd: "MAAA1704550",
  release: "v6.0.0-demo1",
  operating_demo: true,
  live_release: false,
  DISABLED_NON_SETTLEMENT: true,
  SETTLEMENT_REMOVED: true
});

const LX = LAB_HUB_META.anchor[0];
const LZ = LAB_HUB_META.anchor[2];
const L_DECK_Y = LAB_HUB_META.baseTopY;

export const LAB_WAYPOINTS = Object.freeze([
  { id: "LAB-SKYTECH", name: "Sky Technology Centre", x: LX, z: LZ, color: "#2dd4bf" },
  { id: "LAB-OCEANSORT", name: "OceanSort AI-01 Bay", x: LX - 75, z: LZ + 65, color: "#38bdf8" },
  { id: "LAB-RIVERGUARD", name: "RiverGuard & Battery 29", x: LX + 75, z: LZ - 65, color: "#34d399" }
]);

function seatOnDeck(object3D, deckY = L_DECK_Y) {
  object3D.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(object3D);
  if (!box.isEmpty()) {
    object3D.position.y += deckY - box.min.y;
    object3D.updateMatrixWorld(true);
  }
  return object3D;
}

function makeLabSign(text, accent = "#2dd4bf") {
  const canvas = document.createElement("canvas");
  canvas.width = 360;
  canvas.height = 80;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "rgba(7, 11, 22, 0.92)";
  ctx.fillRect(6, 6, 348, 68);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, 348, 68);

  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 20px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 180, 40);

  const tex = new THREE.CanvasTexture(canvas);
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })
  );
  sprite.scale.set(22, 4.9, 1);
  return sprite;
}

export function installLabHub(scene) {
  const labGroup = new THREE.Group();
  labGroup.name = "SkyTechLabHub2550";

  // R&D Campus Deck seated on ground (y = 0)
  const campusDeck = new THREE.Mesh(
    new THREE.BoxGeometry(220, 0.4, 220),
    new THREE.MeshStandardMaterial({ color: "#13223e", roughness: 0.75, metalness: 0.22 })
  );
  campusDeck.position.set(LX, 0, LZ);
  seatOnDeck(campusDeck, 0);
  labGroup.add(campusDeck);

  // Main Research Dome / Hangar seated flush on L_DECK_Y
  const hangar = new THREE.Mesh(
    new THREE.CylinderGeometry(28, 32, 24, 28),
    new THREE.MeshStandardMaterial({ color: "#0f172a", metalness: 0.55, roughness: 0.32 })
  );
  hangar.position.set(LX, 0, LZ);
  seatOnDeck(hangar, L_DECK_Y);
  labGroup.add(hangar);

  // Rotating Lab Gyroscope Ring above Hangar
  const gyroRing = new THREE.Mesh(
    new THREE.TorusGeometry(15, 0.85, 14, 36),
    new THREE.MeshStandardMaterial({ color: "#2dd4bf", emissive: "#0d9488", emissiveIntensity: 0.55 })
  );
  gyroRing.position.set(LX, L_DECK_Y + 34, LZ);
  labGroup.add(gyroRing);

  // Battery 29 Storage Bank Modules seated flush on L_DECK_Y
  for (let i = 0; i < 3; i++) {
    const cell = new THREE.Mesh(
      new THREE.BoxGeometry(10, 13, 10),
      new THREE.MeshStandardMaterial({
        color: "#1e293b",
        emissive: "#10b981",
        emissiveIntensity: 0.28,
        metalness: 0.4,
        roughness: 0.4
      })
    );
    cell.position.set(LX + 52 + i * 13, 0, LZ + 34);
    seatOnDeck(cell, L_DECK_Y);
    labGroup.add(cell);
  }

  // OceanSort AI-01 & RiverGuard AI Rig Hull seated flush on L_DECK_Y
  const rigHull = new THREE.Mesh(
    new THREE.BoxGeometry(32, 6.2, 16),
    new THREE.MeshStandardMaterial({
      color: "#38bdf8",
      emissive: "#0284c7",
      emissiveIntensity: 0.25,
      metalness: 0.45,
      roughness: 0.35
    })
  );
  rigHull.position.set(LX - 56, 0, LZ - 42);
  seatOnDeck(rigHull, L_DECK_Y);
  labGroup.add(rigHull);

  // Waypoint Signs & Rings
  const labTriggers = [];
  LAB_WAYPOINTS.forEach((wp) => {
    const sign = makeLabSign(wp.name, wp.color);
    sign.position.set(wp.x, L_DECK_Y + (wp.id === "LAB-SKYTECH" ? 48 : 24), wp.z);
    labGroup.add(sign);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(12, 0.55, 10, 32),
      new THREE.MeshStandardMaterial({ color: wp.color, emissive: wp.color, emissiveIntensity: 0.5 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(wp.x, 0, wp.z + 15);
    seatOnDeck(ring, L_DECK_Y + 0.15);
    labGroup.add(ring);

    labTriggers.push({ waypoint: wp, ring, lastTriggered: 0 });
  });

  scene.add(labGroup);

  return {
    group: labGroup,
    meta: LAB_HUB_META,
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
        if (dist < 16 && now - item.lastTriggered > 8000) {
          item.lastTriggered = now;
          if (typeof onLabWaypointReached === "function") {
            onLabWaypointReached(item.waypoint);
          }
        }
      });
    }
  };
}