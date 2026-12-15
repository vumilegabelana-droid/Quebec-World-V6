import * as THREE from "three";

export const ISLANDS10_HUB_META = Object.freeze({
  zoneId: "LM-ISL10",
  title: "10 Islands Archipelago",
  islands: [
    "ISL-01", "ISL-02", "ISL-03", "ISL-04", "ISL-05",
    "ISL-06", "ISL-07", "ISL-08", "ISL-09", "ISL-10"
  ],
  anchor: [0, 0, -84],
  scaleMetersPerUnit: 1,
  entity: "Entity K2026244798",
  release: "v6.0.0-demo1",
  operating_demo: true,
  live_release: false,
  DISABLED_NON_SETTLEMENT: true,
  SETTLEMENT_REMOVED: true
});

export const ISLANDS10_NODES = Object.freeze([
  { id: "ISL-01", name: "North Atoll Alpha", x: -24, z: -72, atoll: "NORTH", color: "#a78bfa" },
  { id: "ISL-02", name: "North Atoll Beta", x: -12, z: -70, atoll: "NORTH", color: "#38bdf8" },
  { id: "ISL-03", name: "North Atoll Gamma", x: 0, z: -68, atoll: "NORTH", color: "#34d399" },
  { id: "ISL-04", name: "North Atoll Delta", x: 12, z: -70, atoll: "NORTH", color: "#fbbf24" },
  { id: "ISL-05", name: "North Atoll Echo", x: 24, z: -72, atoll: "NORTH", color: "#fb7185" },
  { id: "ISL-06", name: "South Atoll Foxtrot", x: -24, z: -96, atoll: "SOUTH", color: "#38bdf8" },
  { id: "ISL-07", name: "South Atoll Golf", x: -12, z: -98, atoll: "SOUTH", color: "#34d399" },
  { id: "ISL-08", name: "South Atoll Hotel", x: 0, z: -100, atoll: "SOUTH", color: "#a78bfa" },
  { id: "ISL-09", name: "South Atoll India", x: 12, z: -98, atoll: "SOUTH", color: "#fbbf24" },
  { id: "ISL-10", name: "South Atoll Juliet", x: 24, z: -96, atoll: "SOUTH", color: "#2dd4bf" }
]);

function makeIslandSign(text, accent = "#a78bfa") {
  const canvas = document.createElement("canvas");
  canvas.width = 300;
  canvas.height = 68;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "rgba(7, 11, 22, 0.9)";
  ctx.fillRect(6, 6, 288, 56);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  ctx.strokeRect(6, 6, 288, 56);

  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 17px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 150, 34);

  const tex = new THREE.CanvasTexture(canvas);
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })
  );
  sprite.scale.set(5.8, 1.3, 1);
  return sprite;
}

export function installIslands10Hub(scene) {
  const islandsGroup = new THREE.Group();
  islandsGroup.name = "Islands10ArchipelagoHub";

  const [ax, , az] = ISLANDS10_HUB_META.anchor;

  // Archipelago Sea Basin
  const seaBasin = new THREE.Mesh(
    new THREE.PlaneGeometry(88, 56),
    new THREE.MeshStandardMaterial({
      color: "#0c4a6e",
      emissive: "#075985",
      emissiveIntensity: 0.25,
      roughness: 0.2,
      metalness: 0.65
    })
  );
  seaBasin.rotation.x = -Math.PI / 2;
  seaBasin.position.set(ax, 0.03, az);
  islandsGroup.add(seaBasin);

  // Central Causeway Bridge linking North & South Atolls
  const causeway = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.35, 34),
    new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.6, metalness: 0.3 })
  );
  causeway.position.set(ax, 0.22, az);
  islandsGroup.add(causeway);

  // 10 Island Platforms, Relay Towers & Checkpoint Rings
  const islandRings = [];
  ISLANDS10_NODES.forEach((node, idx) => {
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(3.8, 4.4, 0.45, 20),
      new THREE.MeshStandardMaterial({ color: "#13223e", roughness: 0.72, metalness: 0.2 })
    );
    pad.position.set(node.x, 0.24, node.z);
    islandsGroup.add(pad);

    const spireHeight = 4.5 + (idx % 3) * 1.8;
    const spire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.85, spireHeight, 12),
      new THREE.MeshStandardMaterial({
        color: node.color,
        emissive: node.color,
        emissiveIntensity: 0.35
      })
    );
    spire.position.set(node.x, 0.45 + spireHeight / 2, node.z);
    islandsGroup.add(spire);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(3.2, 0.14, 8, 28),
      new THREE.MeshStandardMaterial({
        color: node.color,
        emissive: node.color,
        emissiveIntensity: 0.5
      })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(node.x, 0.52, node.z);
    islandsGroup.add(ring);

    if (idx === 2 || idx === 7) {
      const sign = makeIslandSign(`${node.id} · ${node.atoll} ATOLL`, node.color);
      sign.position.set(node.x, 10.5, node.z);
      islandsGroup.add(sign);
    }

    islandRings.push({ node, ring, lastTriggered: 0 });
  });

  scene.add(islandsGroup);

  return {
    group: islandsGroup,
    nodes: ISLANDS10_NODES,
    update(dt, roverPosition, onNodeReached) {
      const now = performance.now();
      islandRings.forEach((item) => {
        item.ring.rotation.z += dt * 1.05;
        if (!roverPosition) return;
        const dist = Math.hypot(
          roverPosition.x - item.node.x,
          roverPosition.z - item.node.z
        );
        if (dist < 3.8 && now - item.lastTriggered > 8000) {
          item.lastTriggered = now;
          if (typeof onNodeReached === "function") {
            onNodeReached(item.node);
          }
        }
      });
    }
  };
}