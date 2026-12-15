import * as THREE from "three";

export const JOZI_BLUEPRINT_META = Object.freeze({
  zoneId: "LM-JOZI",
  title: "3D Jozi Blueprint & Urban Corridors",
  sectors: ["Johannesburg CBD", "Sandton Financial Node", "Glendale Tech Corridor"],
  scaleMetersPerUnit: 1,
  entity: "Entity K2026244798",
  release: "v6.0.0-demo1",
  operating_demo: true,
  live_release: false,
  DISABLED_NON_SETTLEMENT: true,
  SETTLEMENT_REMOVED: true
});

export const JOZI_WAYPOINTS = Object.freeze([
  { id: "JOZI-CBD", name: "Johannesburg CBD Core", x: 0, z: 0, color: "#38bdf8" },
  { id: "JOZI-SANDTON", name: "Sandton Tower Plaza", x: 24, z: -18, color: "#34d399" },
  { id: "JOZI-GLENDALE", name: "Glendale Mobility Depot", x: -24, z: 16, color: "#fbbf24" }
]);

function makeDistrictSign(text, accent = "#38bdf8") {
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

export function installJoziBlueprint(scene) {
  const joziGroup = new THREE.Group();
  joziGroup.name = "JoziBlueprintDistrict";

  // Asphalt Urban Corridors (North-South & East-West Boulevards + Diagonal Connector)
  const roadMat = new THREE.MeshStandardMaterial({
    color: "#111827",
    roughness: 0.85,
    metalness: 0.15
  });
  const laneLineMat = new THREE.MeshBasicMaterial({ color: "#38bdf8" });

  const nsRoad = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.08, 92), roadMat);
  nsRoad.position.set(0, 0.04, 0);
  joziGroup.add(nsRoad);

  const nsStripe = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.1, 90), laneLineMat);
  nsStripe.position.set(0, 0.05, 0);
  joziGroup.add(nsStripe);

  const ewRoad = new THREE.Mesh(new THREE.BoxGeometry(92, 0.08, 6.5), roadMat);
  ewRoad.position.set(0, 0.04, 0);
  joziGroup.add(ewRoad);

  const ewStripe = new THREE.Mesh(new THREE.BoxGeometry(90, 0.1, 0.22), laneLineMat);
  ewStripe.position.set(0, 0.05, 0);
  joziGroup.add(ewStripe);

  // Skyline Towers (Johannesburg CBD, Sandton, Glendale)
  const buildingSpecs = [
    // Johannesburg CBD Cluster
    { x: -9, z: -10, w: 6, h: 22, d: 6, color: "#1e293b", trim: "#38bdf8" },
    { x: 9, z: -10, w: 5.5, h: 18, d: 5.5, color: "#172554", trim: "#38bdf8" },
    { x: -9, z: 10, w: 6.5, h: 14, d: 5, color: "#1e293b", trim: "#38bdf8" },
    // Sandton Financial Node
    { x: 24, z: -18, w: 7, h: 28, d: 7, color: "#0f172a", trim: "#34d399" },
    { x: 33, z: -14, w: 5.5, h: 20, d: 5.5, color: "#1e293b", trim: "#34d399" },
    // Glendale Tech Corridor
    { x: -24, z: 16, w: 8, h: 12, d: 6, color: "#1e293b", trim: "#fbbf24" },
    { x: -33, z: 22, w: 6, h: 15, d: 6, color: "#0f172a", trim: "#fbbf24" }
  ];

  buildingSpecs.forEach((b) => {
    const tower = new THREE.Mesh(
      new THREE.BoxGeometry(b.w, b.h, b.d),
      new THREE.MeshStandardMaterial({ color: b.color, metalness: 0.45, roughness: 0.35 })
    );
    tower.position.set(b.x, b.h / 2, b.z);
    joziGroup.add(tower);

    const crown = new THREE.Mesh(
      new THREE.BoxGeometry(b.w + 0.25, 0.45, b.d + 0.25),
      new THREE.MeshStandardMaterial({
        color: b.trim,
        emissive: b.trim,
        emissiveIntensity: 0.55
      })
    );
    crown.position.set(b.x, b.h + 0.2, b.z);
    joziGroup.add(crown);
  });

  // Elevated Skybridge connecting CBD East & West Towers
  const skybridge = new THREE.Mesh(
    new THREE.BoxGeometry(14, 1.4, 2.4),
    new THREE.MeshStandardMaterial({
      color: "#38bdf8",
      emissive: "#0284c7",
      emissiveIntensity: 0.35,
      metalness: 0.6,
      roughness: 0.25
    })
  );
  skybridge.position.set(0, 11.5, -10);
  joziGroup.add(skybridge);

  // Waypoint Signs & Rings
  const checkpointRings = [];
  JOZI_WAYPOINTS.forEach((wp) => {
    const sign = makeDistrictSign(wp.name, wp.color);
    sign.position.set(wp.x, wp.id === "JOZI-SANDTON" ? 31 : 25, wp.z);
    joziGroup.add(sign);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(4.2, 0.18, 10, 32),
      new THREE.MeshStandardMaterial({
        color: wp.color,
        emissive: wp.color,
        emissiveIntensity: 0.5
      })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(wp.x + 6, 0.22, wp.z + 6);
    joziGroup.add(ring);

    checkpointRings.push({ waypoint: wp, mesh: ring, lastTriggered: 0 });
  });

  scene.add(joziGroup);

  return {
    group: joziGroup,
    waypoints: JOZI_WAYPOINTS,
    update(dt, roverPosition, onWaypointReached) {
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