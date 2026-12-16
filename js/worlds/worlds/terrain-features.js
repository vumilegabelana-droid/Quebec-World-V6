import * as THREE from "three";

export const TERRAIN_FEATURES_META = Object.freeze({
  zoneId: "LM-TERRAIN",
  title: "2,550-Unit Land, Sea, Mountains & Mines",
  worldRadius: 2550,
  worldSpan: 5100,
  entity: "Entity K2026244798",
  reg: "2026/244798/07",
  csd: "MAAA1704550",
  release: "v6.0.0-demo1",
  operating_demo: true,
  live_release: false,
  DISABLED_NON_SETTLEMENT: true,
  SETTLEMENT_REMOVED: true
});

function seatOnDeck(object3D, deckY = 0) {
  object3D.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(object3D);
  if (!box.isEmpty()) {
    object3D.position.y += deckY - box.min.y;
    object3D.updateMatrixWorld(true);
  }
  return object3D;
}

export function installTerrainFeatures(scene) {
  const terrainGroup = new THREE.Group();
  terrainGroup.name = "QuebecWorldTerrainFeatures2550";

  // 1. Outer Sea Basin (seated slightly below deck plane so coastal hubs & islands stay crisp)
  const seaMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(5100, 5100),
    new THREE.MeshStandardMaterial({
      color: "#072f49",
      emissive: "#042034",
      emissiveIntensity: 0.25,
      roughness: 0.28,
      metalness: 0.62
    })
  );
  seaMesh.rotation.x = -Math.PI / 2;
  seaMesh.position.y = -0.15;
  terrainGroup.add(seaMesh);

  // 2. Main Continental Land Mass seated at y = 0
  const continentLand = new THREE.Mesh(
    new THREE.BoxGeometry(2400, 0.4, 2100),
    new THREE.MeshStandardMaterial({
      color: "#0b172a",
      roughness: 0.88,
      metalness: 0.1
    })
  );
  continentLand.position.set(0, 0, -220);
  seatOnDeck(continentLand, 0);
  terrainGroup.add(continentLand);

  // 3. Mountain Peaks seated flush on land (y = 0.4) away from hub centers
  const mountainSpecs = [
    { x: 420, z: -640, rBottom: 155, height: 145, color: "#1e293b" },
    { x: -460, z: -660, rBottom: 140, height: 125, color: "#273549" },
    { x: 1080, z: -480, rBottom: 165, height: 160, color: "#1e293b" },
    { x: -1080, z: -480, rBottom: 150, height: 135, color: "#273549" }
  ];

  mountainSpecs.forEach((m) => {
    const peak = new THREE.Mesh(
      new THREE.ConeGeometry(m.rBottom, m.height, 7),
      new THREE.MeshStandardMaterial({
        color: m.color,
        roughness: 0.85,
        metalness: 0.12,
        flatShading: true
      })
    );
    peak.position.set(m.x, 0, m.z);
    seatOnDeck(peak, 0.4);
    terrainGroup.add(peak);
  });

  // 4. Mining Pits & Ore Extraction Rigs seated flush on land (y = 0.4)
  const mineSites = [
    { x: -210, z: 140, accent: "#fbbf24" },
    { x: 220, z: 150, accent: "#38bdf8" },
    { x: -490, z: -320, accent: "#34d399" }
  ];

  mineSites.forEach((site) => {
    const mineGroup = new THREE.Group();

    // Outer quarry rim ring
    const rim = new THREE.Mesh(
      new THREE.CylinderGeometry(36, 44, 3.5, 24, 1, true),
      new THREE.MeshStandardMaterial({
        color: "#334155",
        roughness: 0.85,
        side: THREE.DoubleSide
      })
    );
    rim.position.y = 1.75;
    mineGroup.add(rim);

    // Mining derrick / gantry tower
    const derrick = new THREE.Mesh(
      new THREE.BoxGeometry(9, 28, 9),
      new THREE.MeshStandardMaterial({
        color: "#0f172a",
        metalness: 0.5,
        roughness: 0.4
      })
    );
    derrick.position.set(0, 14, 0);
    mineGroup.add(derrick);

    // Ore beacon band
    const beacon = new THREE.Mesh(
      new THREE.BoxGeometry(10.4, 2.2, 10.4),
      new THREE.MeshStandardMaterial({
        color: site.accent,
        emissive: site.accent,
        emissiveIntensity: 0.45
      })
    );
    beacon.position.set(0, 26, 0);
    mineGroup.add(beacon);

    mineGroup.position.set(site.x, 0, site.z);
    seatOnDeck(mineGroup, 0.4);
    terrainGroup.add(mineGroup);
  });

  scene.add(terrainGroup);

  return {
    group: terrainGroup,
    meta: TERRAIN_FEATURES_META,
    mineSites
  };import * as THREE from "three";

export const TERRAIN_FEATURES_META = Object.freeze({
  zoneId: "LM-TERRAIN",
  title: "2,550-Unit Land, Sea, Mountains & Mines",
  worldRadius: 2550,
  worldSpan: 5100,
  entity: "Entity K2026244798",
  reg: "2026/244798/07",
  csd: "MAAA1704550",
  release: "v6.0.0-demo1",
  operating_demo: true,
  live_release: false,
  DISABLED_NON_SETTLEMENT: true,
  SETTLEMENT_REMOVED: true
});

function seatOnDeck(object3D, deckY = 0) {
  object3D.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(object3D);
  if (!box.isEmpty()) {
    object3D.position.y += deckY - box.min.y;
    object3D.updateMatrixWorld(true);
  }
  return object3D;
}

export function installTerrainFeatures(scene) {
  const terrainGroup = new THREE.Group();
  terrainGroup.name = "QuebecWorldTerrainFeatures2550";

  // 1. Outer Sea Basin (seated slightly below deck plane so coastal hubs & islands stay crisp)
  const seaMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(5100, 5100),
    new THREE.MeshStandardMaterial({
      color: "#072f49",
      emissive: "#042034",
      emissiveIntensity: 0.25,
      roughness: 0.28,
      metalness: 0.62
    })
  );
  seaMesh.rotation.x = -Math.PI / 2;
  seaMesh.position.y = -0.15;
  terrainGroup.add(seaMesh);

  // 2. Main Continental Land Mass seated at y = 0
  const continentLand = new THREE.Mesh(
    new THREE.BoxGeometry(2400, 0.4, 2100),
    new THREE.MeshStandardMaterial({
      color: "#0b172a",
      roughness: 0.88,
      metalness: 0.1
    })
  );
  continentLand.position.set(0, 0, -220);
  seatOnDeck(continentLand, 0);
  terrainGroup.add(continentLand);

  // 3. Mountain Peaks seated flush on land (y = 0.4) away from hub centers
  const mountainSpecs = [
    { x: 420, z: -640, rBottom: 155, height: 145, color: "#1e293b" },
    { x: -460, z: -660, rBottom: 140, height: 125, color: "#273549" },
    { x: 1080, z: -480, rBottom: 165, height: 160, color: "#1e293b" },
    { x: -1080, z: -480, rBottom: 150, height: 135, color: "#273549" }
  ];

  mountainSpecs.forEach((m) => {
    const peak = new THREE.Mesh(
      new THREE.ConeGeometry(m.rBottom, m.height, 7),
      new THREE.MeshStandardMaterial({
        color: m.color,
        roughness: 0.85,
        metalness: 0.12,
        flatShading: true
      })
    );
    peak.position.set(m.x, 0, m.z);
    seatOnDeck(peak, 0.4);
    terrainGroup.add(peak);
  });

  // 4. Mining Pits & Ore Extraction Rigs seated flush on land (y = 0.4)
  const mineSites = [
    { x: -210, z: 140, accent: "#fbbf24" },
    { x: 220, z: 150, accent: "#38bdf8" },
    { x: -490, z: -320, accent: "#34d399" }
  ];

  mineSites.forEach((site) => {
    const mineGroup = new THREE.Group();

    // Outer quarry rim ring
    const rim = new THREE.Mesh(
      new THREE.CylinderGeometry(36, 44, 3.5, 24, 1, true),
      new THREE.MeshStandardMaterial({
        color: "#334155",
        roughness: 0.85,
        side: THREE.DoubleSide
      })
    );
    rim.position.y = 1.75;
    mineGroup.add(rim);

    // Mining derrick / gantry tower
    const derrick = new THREE.Mesh(
      new THREE.BoxGeometry(9, 28, 9),
      new THREE.MeshStandardMaterial({
        color: "#0f172a",
        metalness: 0.5,
        roughness: 0.4
      })
    );
    derrick.position.set(0, 14, 0);
    mineGroup.add(derrick);

    // Ore beacon band
    const beacon = new THREE.Mesh(
      new THREE.BoxGeometry(10.4, 2.2, 10.4),
      new THREE.MeshStandardMaterial({
        color: site.accent,
        emissive: site.accent,
        emissiveIntensity: 0.45
      })
    );
    beacon.position.set(0, 26, 0);
    mineGroup.add(beacon);

    mineGroup.position.set(site.x, 0, site.z);
    seatOnDeck(mineGroup, 0.4);
    terrainGroup.add(mineGroup);
  });

  scene.add(terrainGroup);

  return {
    group: terrainGroup,
    meta: TERRAIN_FEATURES_META,
    mineSites
  };
}
}