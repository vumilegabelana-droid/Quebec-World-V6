import * as THREE from "three";

export const FLEET_SPACE_META = Object.freeze({
  zoneId: "LM-FLEET",
  title: "Multi-Transport Fleet & Rocket Launcher",
  modes: ["ROVER", "VESSEL", "ROCKET"],
  fleetCount: 4,
  rocketCount: 4,
  anchor: [320, 0, -420],
  baseTopY: 0.4,
  maxLaunchLift: 95,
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

const FX = FLEET_SPACE_META.anchor[0];
const FZ = FLEET_SPACE_META.anchor[2];
const F_DECK_Y = FLEET_SPACE_META.baseTopY;

const PAD_X = FX + 38;
const PAD_Z = FZ - 36;

function seatOnDeck(object3D, deckY = F_DECK_Y) {
  object3D.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(object3D);
  if (!box.isEmpty()) {
    object3D.position.y += deckY - box.min.y;
    object3D.updateMatrixWorld(true);
  }
  return object3D;
}

function makeFleetSign(text, accent = "#38bdf8") {
  const canvas = document.createElement("canvas");
  canvas.width = 380;
  canvas.height = 84;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "rgba(7, 11, 22, 0.92)";
  ctx.fillRect(6, 6, 368, 72);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, 368, 72);

  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 20px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 190, 42);

  const tex = new THREE.CanvasTexture(canvas);
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })
  );
  sprite.scale.set(24, 5.3, 1);
  return sprite;
}

export function installFleetAndSpace(scene) {
  const fleetGroup = new THREE.Group();
  fleetGroup.name = "MultiTransportFleetAndSpace2550";

  // Launch & Fleet Apron seated on ground (y = 0)
  const apron = new THREE.Mesh(
    new THREE.BoxGeometry(210, 0.4, 210),
    new THREE.MeshStandardMaterial({ color: "#13223e", roughness: 0.78, metalness: 0.2 })
  );
  apron.position.set(FX, 0, FZ);
  seatOnDeck(apron, 0);
  fleetGroup.add(apron);

  // Primary Orbital Launch Pad Platform seated flush on F_DECK_Y
  const padPlatform = new THREE.Mesh(
    new THREE.CylinderGeometry(34, 38, 1.8, 32),
    new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.5, metalness: 0.5 })
  );
  padPlatform.position.set(PAD_X, 0, PAD_Z);
  seatOnDeck(padPlatform, F_DECK_Y);
  fleetGroup.add(padPlatform);

  const padSurfaceY = F_DECK_Y + 1.8;

  // 4 Orbital Rockets seated flush on the Launch Pad Surface
  const rockets = [];
  const rocketOffsets = [
    [-9, -9],
    [9, -9],
    [-9, 9],
    [9, 9]
  ];

  rocketOffsets.forEach(([ox, oz], idx) => {
    const rGroup = new THREE.Group();

    const hull = new THREE.Mesh(
      new THREE.CylinderGeometry(2.2, 2.9, 26, 18),
      new THREE.MeshStandardMaterial({
        color: idx === 0 ? "#38bdf8" : "#e2e8f0",
        metalness: 0.55,
        roughness: 0.28
      })
    );
    hull.position.y = 13;
    rGroup.add(hull);

    const nose = new THREE.Mesh(
      new THREE.ConeGeometry(2.3, 7.5, 18),
      new THREE.MeshStandardMaterial({
        color: idx === 0 ? "#34d399" : "#fb7185",
        emissive: idx === 0 ? "#059669" : "#e11d48",
        emissiveIntensity: 0.35
      })
    );
    nose.position.y = 29.75;
    rGroup.add(nose);

    const plume = new THREE.Mesh(
      new THREE.ConeGeometry(1.9, 7.2, 14),
      new THREE.MeshBasicMaterial({ color: "#38bdf8" })
    );
    plume.rotation.x = Math.PI;
    plume.position.y = -3.4;
    plume.visible = false;
    rGroup.add(plume);

    rGroup.position.set(PAD_X + ox, 0, PAD_Z + oz);
    seatOnDeck(rGroup, padSurfaceY);
    fleetGroup.add(rGroup);

    rockets.push({
      group: rGroup,
      baseY: rGroup.position.y,
      plume,
      altitude: 0
    });
  });

  // 4 Multi-Transport Fleet Vehicles seated flush on F_DECK_Y
  const fleetColors = ["#38bdf8", "#34d399", "#fbbf24", "#a78bfa"];
  const fleetVehicles = [];

  for (let i = 0; i < 4; i++) {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const vx = FX - 66 + col * 24;
    const vz = FZ + 24 + row * 26;

    const vMesh = new THREE.Mesh(
      new THREE.BoxGeometry(8.5, 3.8, 15.5),
      new THREE.MeshStandardMaterial({
        color: fleetColors[i],
        roughness: 0.4,
        metalness: 0.3
      })
    );
    vMesh.position.set(vx, 0, vz);
    seatOnDeck(vMesh, F_DECK_Y);
    fleetGroup.add(vMesh);

    fleetVehicles.push({
      mesh: vMesh,
      baseY: vMesh.position.y,
      index: i
    });
  }

  // Launch Pad Beacon Ring & Sign
  const launchRing = new THREE.Mesh(
    new THREE.TorusGeometry(15, 0.65, 12, 36),
    new THREE.MeshStandardMaterial({ color: "#34d399", emissive: "#059669", emissiveIntensity: 0.5 })
  );
  launchRing.rotation.x = Math.PI / 2;
  launchRing.position.set(PAD_X, 0, PAD_Z + 22);
  seatOnDeck(launchRing, F_DECK_Y + 0.15);
  fleetGroup.add(launchRing);

  const banner = makeFleetSign("FLEET & ORBITAL LAUNCH BAY", "#38bdf8");
  banner.position.set(PAD_X, padSurfaceY + 42, PAD_Z);
  fleetGroup.add(banner);

  scene.add(fleetGroup);

  let mode = "ROVER";
  let launchLiftActive = false;
  let launchCooldownUntil = 0;

  function setMode(nextMode) {
    if (FLEET_SPACE_META.modes.includes(nextMode)) {
      mode = nextMode;
      const isRocket = mode === "ROCKET";
      rockets[0].plume.visible = launchLiftActive || isRocket;
    }
    return mode;
  }

  function triggerLaunchLift() {
    const now = performance.now();
    if (launchLiftActive || now < launchCooldownUntil) return false;
    mode = "ROCKET";
    launchLiftActive = true;
    rockets[0].altitude = 0.5;
    rockets[0].plume.visible = true;
    return true;
  }

  return {
    group: fleetGroup,
    meta: FLEET_SPACE_META,
    padPosition: { x: PAD_X, y: padSurfaceY, z: PAD_Z },
    setMode,
    getMode: () => mode,
    triggerLaunchLift,
    update(dt, roverPosition, onLaunchTriggered) {
      const now = performance.now();
      launchRing.rotation.z += dt * 1.1;

      fleetVehicles.forEach((veh) => {
        const t = now * 0.0012 + veh.index * 1.4;
        veh.mesh.rotation.y = Math.sin(t) * 0.35;
        veh.mesh.position.y = veh.baseY;
      });

      rockets.forEach((rk, idx) => {
        if (idx === 0 && launchLiftActive) {
          rk.altitude += dt * 28;
          rk.group.position.y = rk.baseY + rk.altitude;
          rk.plume.visible = true;

          if (rk.altitude >= FLEET_SPACE_META.maxLaunchLift) {
            launchLiftActive = false;
            launchCooldownUntil = now + 6000;
            rk.altitude = 0;
            rk.group.position.y = rk.baseY;
            rk.plume.visible = false;
          }
        } else {
          rk.group.position.y = rk.baseY;
          rk.plume.visible = false;
        }
      });

      if (!roverPosition) return;
      const distToRing = Math.hypot(
        roverPosition.x - launchRing.position.x,
        roverPosition.z - launchRing.position.z
      );
      if (distToRing < 18 && triggerLaunchLift() && typeof onLaunchTriggered === "function") {
        onLaunchTriggered({
          zoneId: FLEET_SPACE_META.zoneId,
          mode,
          maxLaunchLift: FLEET_SPACE_META.maxLaunchLift
        });
      }
    }
  };
}