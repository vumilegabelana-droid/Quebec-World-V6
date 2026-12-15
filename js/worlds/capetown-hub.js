import * as THREE from "three";

export const CAPETOWN_HUB_META = Object.freeze({
  zoneId: "LM-CAPE",
  title: "Cape Town Coastal Hub",
  sectors: ["Table Bay Waterfront", "Signal Ridge Telemetry Array", "Coastal Marina Quay"],
  anchor: [56, 0, -20],
  scaleMetersPerUnit: 1,
  entity: "Entity K2026244798",
  release: "v6.0.0-demo1",
  operating_demo: true,
  live_release: false,
  DISABLED_NON_SETTLEMENT: true,
  SETTLEMENT_REMOVED: true
});

export const CAPETOWN_WAYPOINTS = Object.freeze([
  { id: "CPT-WATERFRONT", name: "Table Bay Waterfront", x: 56, z: -20, color: "#34d399" },
  { id: "CPT-RIDGE", name: "Signal Ridge Relay", x: 74, z: -36, color: "#38bdf8" },
  { id: "CPT-QUAY", name: "Coastal Marina Quay", x: 42, z: -6, color: "#fbbf24" }
]);

function makeCoastalSign(text, accent = "#34d399") {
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

export function installCapeTownHub(scene) {
  const capeGroup = new THREE.Group();
  capeGroup.name = "CapeTownCoastalHub";

  const [ax, , az] = CAPETOWN_HUB_META.anchor;

  // Table Bay Coastal Water Strip (East side of the hub)
  const bayWater = new THREE.Mesh(
    new THREE.PlaneGeometry(38, 86),
    new THREE.MeshStandardMaterial({
      color: "#0284c7",
      emissive: "#0369a1",
      emissiveIntensity: 0.25,
      roughness: 0.2,
      metalness: 0.65
    })
  );
  bayWater.rotation.x = -Math.PI / 2;
  bayWater.position.set(ax + 34, 0.03, az);
  capeGroup.add(bayWater);

  // Coastal Promenade & Quay Deck
  const quayDeck = new THREE.Mesh(
    new THREE.BoxGeometry(36, 0.35, 76),
    new THREE.MeshStandardMaterial({ color: "#13223e", roughness: 0.78, metalness: 0.18 })
  );
  quayDeck.position.set(ax, 0.17, az);
  capeGroup.add(quayDeck);

  // Coastal Transit Road linking Waterfront & Marina Quay
  const coastalRoad = new THREE.Mesh(
    new THREE.BoxGeometry(5.5, 0.12, 72),
    new THREE.MeshStandardMaterial({ color: "#0f172a", roughness: 0.85 })
  );
  coastalRoad.position.set(ax - 8, 0.36, az);
  capeGroup.add(coastalRoad);

  // Table Mountain / Signal Ridge Stepped Terrace Profile
  const ridgeSteps = [
    { x: ax + 18, y: 4.5, z: az - 18, w: 16, h: 9, d: 28, color: "#1e293b" },
    { x: ax + 19, y: 10.5, z: az - 18, w: 12, h: 6, d: 22, color: "#0f172a" }
  ];
  ridgeSteps.forEach((s) => {
    const block = new THREE.Mesh(
      new THREE.BoxGeometry(s.w, s.h, s.d),
      new THREE.MeshStandardMaterial({ color: s.color, roughness: 0.65, metalness: 0.25 })
    );
    block.position.set(s.x, s.y, s.z);
    capeGroup.add(block);
  });

  // Signal Ridge Telemetry Relay Mast & Rotating Dish
  const relayMast = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.75, 10, 12),
    new THREE.MeshStandardMaterial({ color: "#34d399", emissive: "#059669", emissiveIntensity: 0.4 })
  );
  relayMast.position.set(ax + 18, 18.5, az - 16);
  capeGroup.add(relayMast);

  const relayDish = new THREE.Mesh(
    new THREE.TorusGeometry(2.2, 0.2, 10, 28),
    new THREE.MeshStandardMaterial({ color: "#38bdf8", emissive: "#0284c7", emissiveIntensity: 0.55 })
  );
  relayDish.position.set(ax + 18, 23.8, az - 16);
  capeGroup.add(relayDish);

  // Waterfront Pavilion & Marina Piers
  const pavilion = new THREE.Mesh(
    new THREE.BoxGeometry(10, 5.5, 14),
    new THREE.MeshStandardMaterial({ color: "#172554", metalness: 0.45, roughness: 0.35 })
  );
  pavilion.position.set(ax + 2, 3.1, az + 4);
  capeGroup.add(pavilion);

  [-14, 14].forEach((offsetZ) => {
    const pier = new THREE.Mesh(
      new THREE.BoxGeometry(14, 0.35, 3.2),
      new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.7 })
    );
    pier.position.set(ax + 22, 0.22, az + offsetZ);
    capeGroup.add(pier);
  });

  // Interactive Waypoint Signs & Rings
  const checkpointRings = [];
  CAPETOWN_WAYPOINTS.forEach((wp) => {
    const sign = makeCoastalSign(wp.name, wp.color);
    sign.position.set(wp.x, wp.id === "CPT-RIDGE" ? 27 : 11, wp.z);
    capeGroup.add(sign);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(4.2, 0.18, 10, 32),
      new THREE.MeshStandardMaterial({
        color: wp.color,
        emissive: wp.color,
        emissiveIntensity: 0.5
      })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(wp.x - 5, 0.42, wp.z + 4);
    capeGroup.add(ring);

    checkpointRings.push({ waypoint: wp, mesh: ring, lastTriggered: 0 });
  });

  scene.add(capeGroup);

  return {
    group: capeGroup,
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