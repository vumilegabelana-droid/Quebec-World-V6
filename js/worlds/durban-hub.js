import * as THREE from "three";

export const DURBAN_HUB_META = Object.freeze({
  zoneId: "LM-DBN",
  title: "Durban Coast Hub",
  sectors: ["East Port Container Terminal", "Golden Mile Promenade", "Orbital Launch Pad Relay"],
  anchor: [-680, 0, -160],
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

const DX = DURBAN_HUB_META.anchor[0];
const DZ = DURBAN_HUB_META.anchor[2];
const D_DECK_Y = DURBAN_HUB_META.baseTopY;

export const DURBAN_WAYPOINTS = Object.freeze([
  { id: "DBN-PORT", name: "Durban East Port", x: DX, z: DZ, color: "#fbbf24" },
  { id: "DBN-PROMENADE", name: "Golden Mile Strip", x: DX - 75, z: DZ + 65, color: "#38bdf8" },
  { id: "DBN-PAD", name: "Coast Launch Relay", x: DX + 85, z: DZ - 80, color: "#34d399" }
]);

function seatOnDeck(object3D, deckY = D_DECK_Y) {
  object3D.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(object3D);
  if (!box.isEmpty()) {
    object3D.position.y += deckY - box.min.y;
    object3D.updateMatrixWorld(true);
  }
  return object3D;
}

function makePortSign(text, accent = "#fbbf24") {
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

export function installDurbanHub(scene) {
  const durbanGroup = new THREE.Group();
  durbanGroup.name = "DurbanCoastHub2550";

  // Ocean Channel Strip on ground (y = 0.02)
  const oceanStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(140, 320),
    new THREE.MeshStandardMaterial({
      color: "#0369a1",
      emissive: "#0284c7",
      emissiveIntensity: 0.22,
      roughness: 0.25,
      metalness: 0.6
    })
  );
  oceanStrip.rotation.x = -Math.PI / 2;
  oceanStrip.position.set(DX - 125, 0.02, DZ);
  durbanGroup.add(oceanStrip);

  // Port Apron seated on ground (y = 0)
  const portApron = new THREE.Mesh(
    new THREE.BoxGeometry(150, 0.4, 280),
    new THREE.MeshStandardMaterial({ color: "#13223e", roughness: 0.8, metalness: 0.15 })
  );
  portApron.position.set(DX, 0, DZ);
  seatOnDeck(portApron, 0);
  durbanGroup.add(portApron);

  // Stacked Cargo Containers seated flush on D_DECK_Y
  const containerColors = ["#fbbf24", "#38bdf8", "#34d399"];
  const stackGroup = new THREE.Group();
  for (let row = 0; row < 3; row++) {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(20, 7.5, 9.5),
      new THREE.MeshStandardMaterial({
        color: containerColors[row % containerColors.length],
        roughness: 0.5,
        metalness: 0.3
      })
    );
    box.position.set(0, 3.75 + row * 7.6, 0);
    stackGroup.add(box);
  }
  stackGroup.position.set(DX - 14, 0, DZ + 22);
  seatOnDeck(stackGroup, D_DECK_Y);
  durbanGroup.add(stackGroup);

  // Gantry Crane seated flush on D_DECK_Y
  const craneGroup = new THREE.Group();
  const craneTower = new THREE.Mesh(
    new THREE.BoxGeometry(7.5, 44, 7.5),
    new THREE.MeshStandardMaterial({ color: "#1e293b", metalness: 0.55, roughness: 0.35 })
  );
  craneTower.position.set(0, 22, 0);
  craneGroup.add(craneTower);

  const craneArm = new THREE.Mesh(
    new THREE.BoxGeometry(46, 3.4, 4.5),
    new THREE.MeshStandardMaterial({ color: "#fbbf24", emissive: "#d97706", emissiveIntensity: 0.3 })
  );
  craneArm.position.set(12, 44, 0);
  craneGroup.add(craneArm);

  craneGroup.position.set(DX - 42, 0, DZ - 34);
  seatOnDeck(craneGroup, D_DECK_Y);
  durbanGroup.add(craneGroup);

  // Rotating Launch Beacon
  const launchBeacon = new THREE.Mesh(
    new THREE.TorusGeometry(8.5, 0.65, 12, 32),
    new THREE.MeshStandardMaterial({ color: "#34d399", emissive: "#059669", emissiveIntensity: 0.5 })
  );
  launchBeacon.position.set(DX + 85, D_DECK_Y + 24, DZ - 80);
  durbanGroup.add(launchBeacon);

  // Waypoint Signs & Rings
  const checkpointRings = [];
  DURBAN_WAYPOINTS.forEach((wp) => {
    const sign = makePortSign(wp.name, wp.color);
    sign.position.set(wp.x, D_DECK_Y + (wp.id === "DBN-PORT" ? 54 : 26), wp.z);
    durbanGroup.add(sign);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(12, 0.55, 10, 32),
      new THREE.MeshStandardMaterial({ color: wp.color, emissive: wp.color, emissiveIntensity: 0.5 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(wp.x + 16, 0, wp.z + 14);
    seatOnDeck(ring, D_DECK_Y + 0.15);
    durbanGroup.add(ring);

    checkpointRings.push({ waypoint: wp, mesh: ring, lastTriggered: 0 });
  });

  scene.add(durbanGroup);

  return {
    group: durbanGroup,
    meta: DURBAN_HUB_META,
    waypoints: DURBAN_WAYPOINTS,
    update(dt, roverPosition, onWaypointReached) {
      launchBeacon.rotation.y += dt * 1.4;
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