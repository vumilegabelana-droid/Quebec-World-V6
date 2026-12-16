import * as THREE from "three";

export const CAPETOWN_HUB_META = Object.freeze({
  zoneId: "LM-CAPE",
  title: "Cape Town Coastal Hub",
  sectors: ["Table Bay Waterfront", "Signal Ridge Telemetry Array", "Coastal Marina Quay"],
  anchor: [680, 0, -160],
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

const CX = CAPETOWN_HUB_META.anchor[0];
const CZ = CAPETOWN_HUB_META.anchor[2];
const C_DECK_Y = CAPETOWN_HUB_META.baseTopY;

export const CAPETOWN_WAYPOINTS = Object.freeze([
  { id: "CPT-WATERFRONT", name: "Table Bay Waterfront", x: CX, z: CZ, color: "#34d399" },
  { id: "CPT-RIDGE", name: "Signal Ridge Relay", x: CX + 85, z: CZ - 80, color: "#38bdf8" },
  { id: "CPT-QUAY", name: "Coastal Marina Quay", x: CX - 75, z: CZ + 65, color: "#fbbf24" }
]);

function seatOnDeck(object3D, deckY = C_DECK_Y) {
  object3D.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(object3D);
  if (!box.isEmpty()) {
    object3D.position.y += deckY - box.min.y;
    object3D.updateMatrixWorld(true);
  }
  return object3D;
}

function makeCoastalSign(text, accent = "#34d399") {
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

export function installCapeTownHub(scene) {
  const capeGroup = new THREE.Group();
  capeGroup.name = "CapeTownCoastalHub2550";

  // Table Bay Coastal Water Strip on ground (y = 0.02)
  const bayWater = new THREE.Mesh(
    new THREE.PlaneGeometry(140, 320),
    new THREE.MeshStandardMaterial({
      color: "#0284c7",
      emissive: "#0369a1",
      emissiveIntensity: 0.25,
      roughness: 0.2,
      metalness: 0.65
    })
  );
  bayWater.rotation.x = -Math.PI / 2;
  bayWater.position.set(CX + 125, 0.02, CZ);
  capeGroup.add(bayWater);

  // Coastal Quay Deck seated on ground (y = 0)
  const quayDeck = new THREE.Mesh(
    new THREE.BoxGeometry(150, 0.4, 280),
    new THREE.MeshStandardMaterial({ color: "#13223e", roughness: 0.78, metalness: 0.18 })
  );
  quayDeck.position.set(CX, 0, CZ);
  seatOnDeck(quayDeck, 0);
  capeGroup.add(quayDeck);

  // Stepped Ridge Terrace + Telemetry Relay Mast seated flush on C_DECK_Y
  const ridgeGroup = new THREE.Group();
  const baseMass = new THREE.Mesh(
    new THREE.BoxGeometry(56, 22, 92),
    new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.65, metalness: 0.25 })
  );
  baseMass.position.set(0, 11, 0);
  ridgeGroup.add(baseMass);

  const upperMass = new THREE.Mesh(
    new THREE.BoxGeometry(40, 16, 70),
    new THREE.MeshStandardMaterial({ color: "#0f172a", roughness: 0.65, metalness: 0.25 })
  );
  upperMass.position.set(2, 30, 0);
  ridgeGroup.add(upperMass);

  const relayMast = new THREE.Mesh(
    new THREE.CylinderGeometry(1.4, 2.4, 26, 14),
    new THREE.MeshStandardMaterial({ color: "#34d399", emissive: "#059669", emissiveIntensity: 0.4 })
  );
  relayMast.position.set(2, 51, 0);
  ridgeGroup.add(relayMast);

  ridgeGroup.position.set(CX + 85, 0, CZ - 80);
  seatOnDeck(ridgeGroup, C_DECK_Y);
  capeGroup.add(ridgeGroup);

  const relayDish = new THREE.Mesh(
    new THREE.TorusGeometry(6.5, 0.6, 12, 32),
    new THREE.MeshStandardMaterial({ color: "#38bdf8", emissive: "#0284c7", emissiveIntensity: 0.55 })
  );
  relayDish.position.set(CX + 87, C_DECK_Y + 66, CZ - 80);
  capeGroup.add(relayDish);

  // Waterfront Pavilion & Marina Piers seated flush on C_DECK_Y
  const pavilion = new THREE.Mesh(
    new THREE.BoxGeometry(36, 18, 48),
    new THREE.MeshStandardMaterial({ color: "#172554", metalness: 0.45, roughness: 0.35 })
  );
  pavilion.position.set(CX, 0, CZ + 12);
  seatOnDeck(pavilion, C_DECK_Y);
  capeGroup.add(pavilion);

  [-52, 52].forEach((offsetZ) => {
    const pier = new THREE.Mesh(
      new THREE.BoxGeometry(54, 0.9, 12),
      new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.7 })
    );
    pier.position.set(CX + 88, 0, CZ + offsetZ);
    seatOnDeck(pier, C_DECK_Y);
    capeGroup.add(pier);
  });

  // Waypoint Signs & Rings
  const checkpointRings = [];
  CAPETOWN_WAYPOINTS.forEach((wp) => {
    const sign = makeCoastalSign(wp.name, wp.color);
    sign.position.set(wp.x, C_DECK_Y + (wp.id === "CPT-RIDGE" ? 74 : 26), wp.z);
    capeGroup.add(sign);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(12, 0.55, 10, 32),
      new THREE.MeshStandardMaterial({ color: wp.color, emissive: wp.color, emissiveIntensity: 0.5 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(wp.x - 16, 0, wp.z + 14);
    seatOnDeck(ring, C_DECK_Y + 0.15);
    capeGroup.add(ring);

    checkpointRings.push({ waypoint: wp, mesh: ring, lastTriggered: 0 });
  });

  scene.add(capeGroup);

  return {
    group: capeGroup,
    meta: CAPETOWN_HUB_META,
    waypoints: CAPETOWN_WAYPOINTS,
    update(dt, roverPosition, onWaypointReached) {
      relayDish.rotation.y += dt * 1.3;
      const now = performance.now();
      checkpointRings.forEach((cp) => {
        cp.mesh.rotation.z += dt * 1.1;
        if (!roverPosition) return;
        const dist = Math.hypot(
          roverPosition.x - cp.mesh.position.x,
          roverPosition.z - cp.mesh.position.z
        );
        if (dist < 16 && now - cp.lastTriggered > 8000) {
          cp.lastTriggered = now;
          if (typeof onWaypointReached === "function") {
            onWaypointReached(cp.waypoint);
          }
        }
      });
    }
  };
}