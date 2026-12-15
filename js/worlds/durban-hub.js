import * as THREE from "three";

export const DURBAN_HUB_META = Object.freeze({
  zoneId: "LM-DBN",
  title: "Durban Coast Hub",
  sectors: ["East Port Container Terminal", "Golden Mile Promenade", "Orbital Launch Pad Relay"],
  anchor: [-56, 0, -20],
  scaleMetersPerUnit: 1,
  entity: "Entity K2026244798",
  release: "v6.0.0-demo1",
  operating_demo: true,
  live_release: false,
  DISABLED_NON_SETTLEMENT: true,
  SETTLEMENT_REMOVED: true
});

export const DURBAN_WAYPOINTS = Object.freeze([
  { id: "DBN-PORT", name: "Durban East Port", x: -56, z: -20, color: "#fbbf24" },
  { id: "DBN-PROMENADE", name: "Golden Mile Strip", x: -72, z: -6, color: "#38bdf8" },
  { id: "DBN-PAD", name: "Coast Launch Relay", x: -42, z: -36, color: "#34d399" }
]);

function makePortSign(text, accent = "#fbbf24") {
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
  ctx.font = "bold 19px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 160, 36);

  const tex = new THREE.CanvasTexture(canvas);
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })
  );
  sprite.scale.set(6.5, 1.45, 1);
  return sprite;
}

export function installDurbanHub(scene) {
  const durbanGroup = new THREE.Group();
  durbanGroup.name = "DurbanCoastHub";

  const [ax, , az] = DURBAN_HUB_META.anchor;

  // Indian Ocean Channel Strip (West/South-West edge of the hub)
  const oceanStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(36, 86),
    new THREE.MeshStandardMaterial({
      color: "#0369a1",
      emissive: "#0284c7",
      emissiveIntensity: 0.22,
      roughness: 0.25,
      metalness: 0.6
    })
  );
  oceanStrip.rotation.x = -Math.PI / 2;
  oceanStrip.position.set(ax - 34, 0.03, az);
  durbanGroup.add(oceanStrip);

  // Port Apron & Logistics Yard
  const portApron = new THREE.Mesh(
    new THREE.BoxGeometry(36, 0.35, 76),
    new THREE.MeshStandardMaterial({ color: "#13223e", roughness: 0.8, metalness: 0.15 })
  );
  portApron.position.set(ax, 0.17, az);
  durbanGroup.add(portApron);

  // Port Logistics Lane
  const logisticsLane = new THREE.Mesh(
    new THREE.BoxGeometry(5.5, 0.12, 72),
    new THREE.MeshStandardMaterial({ color: "#0f172a", roughness: 0.85 })
  );
  logisticsLane.position.set(ax + 8, 0.36, az);
  durbanGroup.add(logisticsLane);

  // Cargo Containers Stack
  const containerColors = ["#fbbf24", "#38bdf8", "#34d399"];
  for (let row = 0; row < 3; row++) {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(5.2, 2.2, 2.4),
      new THREE.MeshStandardMaterial({
        color: containerColors[row % containerColors.length],
        roughness: 0.5,
        metalness: 0.3
      })
    );
    box.position.set(ax - 4, 1.45 + row * 2.25, az + 6);
    durbanGroup.add(box);
  }

  // Port Gantry Crane & Rotating Beacon
  const craneTower = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 14, 2.2),
    new THREE.MeshStandardMaterial({ color: "#1e293b", metalness: 0.55, roughness: 0.35 })
  );
  craneTower.position.set(ax - 12, 7.3, az - 10);
  durbanGroup.add(craneTower);

  const craneArm = new THREE.Mesh(
    new THREE.BoxGeometry(14, 1.1, 1.4),
    new THREE.MeshStandardMaterial({ color: "#fbbf24", emissive: "#d97706", emissiveIntensity: 0.3 })
  );
  craneArm.position.set(ax - 8, 14.2, az - 10);
  durbanGroup.add(craneArm);

  const launchBeacon = new THREE.Mesh(
    new THREE.TorusGeometry(2.4, 0.2, 10, 28),
    new THREE.MeshStandardMaterial({ color: "#34d399", emissive: "#059669", emissiveIntensity: 0.5 })
  );
  launchBeacon.position.set(ax + 12, 5.5, az - 16);
  durbanGroup.add(launchBeacon);

  // Interactive Waypoint Signs & Rings
  const checkpointRings = [];
  DURBAN_WAYPOINTS.forEach((wp) => {
    const sign = makePortSign(wp.name, wp.color);
    sign.position.set(wp.x, wp.id === "DBN-PORT" ? 17.5 : 11, wp.z);
    durbanGroup.add(sign);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(4.2, 0.18, 10, 32),
      new THREE.MeshStandardMaterial({
        color: wp.color,
        emissive: wp.color,
        emissiveIntensity: 0.5
      })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(wp.x + 5, 0.42, wp.z + 4);
    durbanGroup.add(ring);

    checkpointRings.push({ waypoint: wp, mesh: ring, lastTriggered: 0 });
  });

  scene.add(durbanGroup);

  return {
    group: durbanGroup,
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
        if (dist < 4.5 && now - cp.lastTriggered > 8000) {
          cp.lastTriggered = now;
          if (typeof onWaypointReached === "function") {
            onWaypointReached(cp.waypoint);
          }
        }
      });
    }
  };
}