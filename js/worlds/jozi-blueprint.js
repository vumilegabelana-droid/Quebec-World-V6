import * as THREE from "three";

export const JOZI_BLUEPRINT_META = Object.freeze({
  zoneId: "LM-JOZI",
  title: "Jozi Hub",
  sectors: ["Johannesburg CBD", "Sandton District", "Glendale Sector"],
  anchor: [0, 0, 0],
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

const JX = JOZI_BLUEPRINT_META.anchor[0];
const JZ = JOZI_BLUEPRINT_META.anchor[2];
const J_DECK_Y = JOZI_BLUEPRINT_META.baseTopY;

export const JOZI_WAYPOINTS = Object.freeze([
  { id: "JOZI-CBD", name: "Johannesburg CBD", x: JX, z: JZ, color: "#38bdf8" },
  { id: "JOZI-SANDTON", name: "Sandton Tower Hub", x: JX + 115, z: JZ - 85, color: "#34d399" },
  { id: "JOZI-GLENDALE", name: "Glendale Transit Ring", x: JX - 115, z: JZ + 80, color: "#fbbf24" }
]);

function seatOnDeck(object3D, deckY = J_DECK_Y) {
  object3D.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(object3D);
  if (!box.isEmpty()) {
    object3D.position.y += deckY - box.min.y;
    object3D.updateMatrixWorld(true);
  }
  return object3D;
}

function makeJoziSign(text, accent = "#38bdf8") {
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

export function installJoziBlueprint(scene) {
  const joziGroup = new THREE.Group();
  joziGroup.name = "JoziHubBlueprint2550";

  // Main Jozi District Plaza Deck seated on ground (y = 0)
  const plazaDeck = new THREE.Mesh(
    new THREE.CylinderGeometry(185, 192, 0.4, 48),
    new THREE.MeshStandardMaterial({ color: "#111e38", roughness: 0.78, metalness: 0.2 })
  );
  plazaDeck.position.set(JX, 0, JZ);
  seatOnDeck(plazaDeck, 0);
  joziGroup.add(plazaDeck);

  // CBD Skyline Towers & Sandton Landmark
  const towers = [
    { x: JX - 36, z: JZ - 32, w: 22, h: 68, d: 22, color: "#172554", accent: "#38bdf8" },
    { x: JX + 28, z: JZ - 42, w: 18, h: 52, d: 18, color: "#1e293b", accent: "#34d399" },
    { x: JX + 115, z: JZ - 85, w: 24, h: 78, d: 24, color: "#0f172a", accent: "#34d399" }
  ];

  towers.forEach((t) => {
    const towerGroup = new THREE.Group();

    const shaft = new THREE.Mesh(
      new THREE.BoxGeometry(t.w, t.h, t.d),
      new THREE.MeshStandardMaterial({ color: t.color, metalness: 0.45, roughness: 0.35 })
    );
    shaft.position.set(0, t.h / 2, 0);
    towerGroup.add(shaft);

    const crown = new THREE.Mesh(
      new THREE.BoxGeometry(t.w + 1.4, 2.4, t.d + 1.4),
      new THREE.MeshStandardMaterial({ color: t.accent, emissive: t.accent, emissiveIntensity: 0.45 })
    );
    crown.position.set(0, t.h + 1.2, 0);
    towerGroup.add(crown);

    towerGroup.position.set(t.x, 0, t.z);
    seatOnDeck(towerGroup, J_DECK_Y);
    joziGroup.add(towerGroup);
  });

  // Rotating Core Beacon above CBD
  const coreBeacon = new THREE.Mesh(
    new THREE.TorusGeometry(11, 0.65, 12, 32),
    new THREE.MeshStandardMaterial({ color: "#38bdf8", emissive: "#0284c7", emissiveIntensity: 0.55 })
  );
  coreBeacon.position.set(JX, J_DECK_Y + 42, JZ);
  joziGroup.add(coreBeacon);

  // Waypoint Signs & Ground-Snapped Rings
  const waypointTriggers = [];
  JOZI_WAYPOINTS.forEach((wp) => {
    const sign = makeJoziSign(wp.name, wp.color);
    const baseLift = wp.id === "JOZI-SANDTON" ? 84 : 26;
    sign.position.set(wp.x, J_DECK_Y + baseLift, wp.z);
    joziGroup.add(sign);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(12, 0.55, 10, 32),
      new THREE.MeshStandardMaterial({ color: wp.color, emissive: wp.color, emissiveIntensity: 0.5 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(wp.x, 0, wp.z + 16);
    seatOnDeck(ring, J_DECK_Y + 0.15);
    joziGroup.add(ring);

    waypointTriggers.push({ waypoint: wp, ring, lastTriggered: 0 });
  });

  scene.add(joziGroup);

  return {
    group: joziGroup,
    meta: JOZI_BLUEPRINT_META,
    waypoints: JOZI_WAYPOINTS,
    update(dt, roverPosition, onWaypointReached) {
      coreBeacon.rotation.y += dt * 1.2;
      const now = performance.now();
      waypointTriggers.forEach((item) => {
        item.ring.rotation.z += dt * 1.0;
        if (!roverPosition) return;
        const dist = Math.hypot(
          roverPosition.x - item.ring.position.x,
          roverPosition.z - item.ring.position.z
        );
        if (dist < 16 && now - item.lastTriggered > 8000) {
          item.lastTriggered = now;
          if (typeof onWaypointReached === "function") {
            onWaypointReached(item.waypoint);
          }
        }
      });
    }
  };
}