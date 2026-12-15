import * as THREE from "three";

export const STATES54_HUB_META = Object.freeze({
  zoneId: "LM-ST54",
  title: "54 States Grid",
  totalStates: 54,
  gridLayout: "9x6",
  anchor: [76, 0, -84],
  scaleMetersPerUnit: 1,
  entity: "Entity K2026244798",
  release: "v6.0.0-demo1",
  operating_demo: true,
  live_release: false,
  DISABLED_NON_SETTLEMENT: true,
  SETTLEMENT_REMOVED: true
});

export const STATES54_NODES = Object.freeze(
  Array.from({ length: 54 }, (_, idx) => {
    const col = idx % 9;
    const row = Math.floor(idx / 9);
    const code = `ST-${String(idx + 1).padStart(2, "0")}`;
    const palette = ["#fb7185", "#38bdf8", "#34d399", "#fbbf24", "#a78bfa", "#2dd4bf"];
    return {
      id: code,
      name: `State Sector ${String(idx + 1).padStart(2, "0")}`,
      col,
      row,
      x: 76 + (col - 4) * 6.5,
      z: -84 + (row - 2.5) * 6.5,
      color: palette[row % palette.length]
    };
  })
);

function makeGridBanner(text, accent = "#fb7185") {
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

export function installStates54Hub(scene) {
  const statesGroup = new THREE.Group();
  statesGroup.name = "States54GridHub";

  const [ax, , az] = STATES54_HUB_META.anchor;

  // Grid Deck & Coordinate Lanes
  const gridDeck = new THREE.Mesh(
    new THREE.BoxGeometry(66, 0.3, 46),
    new THREE.MeshStandardMaterial({ color: "#13223e", roughness: 0.78, metalness: 0.18 })
  );
  gridDeck.position.set(ax, 0.15, az);
  statesGroup.add(gridDeck);

  // Central Hub Beacon & Rotating Ring
  const hubBeacon = new THREE.Mesh(
    new THREE.TorusGeometry(4.2, 0.22, 12, 32),
    new THREE.MeshStandardMaterial({
      color: "#fb7185",
      emissive: "#e11d48",
      emissiveIntensity: 0.5
    })
  );
  hubBeacon.position.set(ax, 6.5, az);
  statesGroup.add(hubBeacon);

  const banner = makeGridBanner("54 STATES GRID · 9x6 MATRIX", "#fb7185");
  banner.position.set(ax, 11.2, az);
  statesGroup.add(banner);

  // 54 State Pillars & Checkpoint Rings
  const nodeTriggers = [];
  STATES54_NODES.forEach((st, idx) => {
    const pillarH = 1.6 + (idx % 4) * 0.7;
    const pillar = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, pillarH, 1.4),
      new THREE.MeshStandardMaterial({
        color: st.color,
        emissive: st.color,
        emissiveIntensity: 0.25,
        roughness: 0.45,
        metalness: 0.25
      })
    );
    pillar.position.set(st.x, 0.3 + pillarH / 2, st.z);
    statesGroup.add(pillar);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.1, 0.1, 8, 22),
      new THREE.MeshStandardMaterial({
        color: st.color,
        emissive: st.color,
        emissiveIntensity: 0.45
      })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(st.x, 0.35, st.z);
    statesGroup.add(ring);

    nodeTriggers.push({ node: st, ring, lastTriggered: 0 });
  });

  scene.add(statesGroup);

  return {
    group: statesGroup,
    nodes: STATES54_NODES,
    update(dt, roverPosition, onStateReached) {
      hubBeacon.rotation.y += dt * 1.25;
      const now = performance.now();
      nodeTriggers.forEach((item) => {
        item.ring.rotation.z += dt * 1.0;
        if (!roverPosition) return;
        const dist = Math.hypot(
          roverPosition.x - item.node.x,
          roverPosition.z - item.node.z
        );
        if (dist < 2.8 && now - item.lastTriggered > 8000) {
          item.lastTriggered = now;
          if (typeof onStateReached === "function") {
            onStateReached(item.node);
          }
        }
      });
    }
  };
}