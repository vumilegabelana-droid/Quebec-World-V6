import * as THREE from "three";

export const FLEET_SPACE_META = Object.freeze({
  zoneId: "LM-FLEET",
  title: "Multi-Transport Fleet & Rocket Launcher",
  modes: ["ROVER", "VESSEL", "ROCKET"],
  fleetCount: 4,
  rocketCount: 4,
  anchor: [16, 0, -34],
  scaleMetersPerUnit: 1,
  entity: "Entity K2026244798",
  release: "v6.0.0-demo1",
  operating_demo: true,
  live_release: false,
  DISABLED_NON_SETTLEMENT: true,
  SETTLEMENT_REMOVED: true
});

function makeFleetSign(text, accent = "#38bdf8") {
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

export function installFleetAndSpace(scene) {
  const fleetGroup = new THREE.Group();
  fleetGroup.name = "MultiTransportFleetAndSpace";

  const [ax, , az] = FLEET_SPACE_META.anchor;

  // Launch Pad & Fleet Apron
  const apron = new THREE.Mesh(
    new THREE.BoxGeometry(36, 0.35, 36),
    new THREE.MeshStandardMaterial({ color: "#13223e", roughness: 0.78, metalness: 0.2 })
  );
  apron.position.set(ax, 0.17, az);
  fleetGroup.add(apron);

  const padRing = new THREE.Mesh(
    new THREE.CylinderGeometry(6.5, 7.2, 0.5, 24),
    new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.5, metalness: 0.5 })
  );
  padRing.position.set(ax + 6, 0.42, az - 6);
  fleetGroup.add(padRing);

  // 4 Orbital Rockets on Launch Stands
  const rockets = [];
  const rocketCoords = [
    [ax + 6, 0.65, az - 6],
    [ax + 13, 0.65, az - 6],
    [ax + 6, 0.65, az - 13],
    [ax + 13, 0.65, az - 13]
  ];

  rocketCoords.forEach(([rx, ry, rz], idx) => {
    const rGroup = new THREE.Group();
    const hull = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.85, 7.5, 16),
      new THREE.MeshStandardMaterial({
        color: idx === 0 ? "#38bdf8" : "#e2e8f0",
        metalness: 0.55,
        roughness: 0.28
      })
    );
    hull.position.y = 3.75;
    rGroup.add(hull);

    const nose = new THREE.Mesh(
      new THREE.ConeGeometry(0.68, 2.2, 16),
      new THREE.MeshStandardMaterial({
        color: idx === 0 ? "#34d399" : "#fb7185",
        emissive: idx === 0 ? "#059669" : "#e11d48",
        emissiveIntensity: 0.35
      })
    );
    nose.position.y = 8.6;
    rGroup.add(nose);

    const plume = new THREE.Mesh(
      new THREE.ConeGeometry(0.55, 2.0, 12),
      new THREE.MeshBasicMaterial({ color: "#38bdf8" })
    );
    plume.rotation.x = Math.PI;
    plume.position.y = -0.9;
    plume.visible = false;
    rGroup.add(plume);

    rGroup.position.set(rx, ry, rz);
    fleetGroup.add(rGroup);
    rockets.push({ group: rGroup, baseY: ry, plume, active: idx === 0, altitude: 0 });
  });

  // 4 Surface & Marine Fleet Vehicles
  const fleetColors = ["#38bdf8", "#34d399", "#fbbf24", "#a78bfa"];
  const fleetVehicles = [];
  for (let i = 0; i < 4; i++) {
    const vMesh = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 1.0, 4.0),
      new THREE.MeshStandardMaterial({
        color: fleetColors[i],
        roughness: 0.4,
        metalness: 0.3
      })
    );
    vMesh.position.set(ax - 11 + (i % 2) * 5.5, 0.85, az + 6 + Math.floor(i / 2) * 5.5);
    fleetGroup.add(vMesh);
    fleetVehicles.push(vMesh);
  }

  const banner = makeFleetSign("FLEET & ORBITAL LAUNCH BAY", "#38bdf8");
  banner.position.set(ax + 4, 12.2, az - 6);
  fleetGroup.add(banner);

  scene.add(fleetGroup);

  let mode = "ROVER";
  let rocketBoostActive = false;

  function setMode(nextMode) {
    if (FLEET_SPACE_META.modes.includes(nextMode)) {
      mode = nextMode;
      rocketBoostActive = mode === "ROCKET";
      rockets[0].plume.visible = rocketBoostActive;
    }
    return mode;
  }

  function triggerRocketLaunch() {
    mode = "ROCKET";
    rocketBoostActive = true;
    rockets[0].plume.visible = true;
    rockets[0].altitude = 0.2;
  }

  return {
    group: fleetGroup,
    setMode,
    getMode: () => mode,
    triggerRocketLaunch,
    update(dt, roverPosition) {
      fleetVehicles.forEach((veh, idx) => {
        const t = performance.now() * 0.0012 + idx * 1.4;
        veh.rotation.y = Math.sin(t) * 0.35;
      });

      rockets.forEach((rk, idx) => {
        if (idx === 0 && rocketBoostActive) {
          rk.altitude = Math.min(28, rk.altitude + dt * 9);
          rk.group.position.y = rk.baseY + rk.altitude;
          if (rk.altitude >= 28) {
            rocketBoostActive = false;
            rk.plume.visible = false;
            rk.altitude = 0;
            rk.group.position.y = rk.baseY;
          }
        } else {
          rk.group.position.y = rk.baseY + Math.sin(performance.now() * 0.002 + idx) * 0.08;
        }
      });

      if (!roverPosition) return;
      const distToPad = Math.hypot(roverPosition.x - (ax + 6), roverPosition.z - (az - 6));
      if (distToPad < 5.0 && !rocketBoostActive && mode === "ROCKET") {
        triggerRocketLaunch();
      }
    }
  };
}