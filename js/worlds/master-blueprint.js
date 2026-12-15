import * as THREE from "three";

export const MASTER_BLUEPRINT_META = Object.freeze({
  blueprintId: "QW6-MASTER-BLUEPRINT-V6-2550",
  worldRadius: 2550,
  worldSpan: 5100,
  gridDivisions: 510,
  entity: "Entity K2026244798",
  reg: "2026/244798/07",
  csd: "MAAA1704550",
  release: "v6.0.0-demo1",
  operating_demo: true,
  live_release: false,
  DISABLED_NON_SETTLEMENT: true,
  SETTLEMENT_REMOVED: true
});

export const BLUEPRINT_ZONES = Object.freeze([
  {
    id: "LM-JOZI",
    name: "Jozi Hub",
    x: 0,
    z: 0,
    radius: 260,
    baseTopY: 0.08,
    cam: [0, 95, 220],
    color: "#38bdf8"
  },
  {
    id: "LM-CAPE",
    name: "Cape Town",
    x: 680,
    z: -160,
    radius: 210,
    baseTopY: 0.35,
    cam: [680, 90, 20],
    color: "#34d399"
  },
  {
    id: "LM-DBN",
    name: "Durban Coast",
    x: -680,
    z: -160,
    radius: 210,
    baseTopY: 0.35,
    cam: [-680, 90, 20],
    color: "#fbbf24"
  },
  {
    id: "LM-ISL10",
    name: "10 Islands",
    x: 0,
    z: -920,
    radius: 320,
    baseTopY: 0.45,
    cam: [0, 120, -680],
    color: "#a78bfa"
  },
  {
    id: "LM-ST54",
    name: "54 States",
    x: 820,
    z: -920,
    radius: 320,
    baseTopY: 0.3,
    cam: [820, 120, -680],
    color: "#fb7185"
  },
  {
    id: "LM-LAB",
    name: "Sky Tech & Lab",
    x: -820,
    z: -920,
    radius: 250,
    baseTopY: 0.35,
    cam: [-820, 110, -700],
    color: "#2dd4bf"
  },
  {
    id: "LM-SC01",
    name: "Supercomputer",
    x: -320,
    z: -420,
    radius: 130,
    baseTopY: 0.8,
    cam: [-320, 75, -240],
    color: "#2dd4bf"
  },
  {
    id: "LM-FLEET",
    name: "Fleet & Launch",
    x: 320,
    z: -420,
    radius: 170,
    baseTopY: 0.35,
    cam: [320, 85, -220],
    color: "#38bdf8"
  }
]);

export const BLUEPRINT_LINKS = Object.freeze([
  { from: "LM-JOZI", to: "LM-CAPE", color: "#34d399" },
  { from: "LM-JOZI", to: "LM-DBN", color: "#fbbf24" },
  { from: "LM-JOZI", to: "LM-ISL10", color: "#a78bfa" },
  { from: "LM-JOZI", to: "LM-SC01", color: "#2dd4bf" },
  { from: "LM-JOZI", to: "LM-FLEET", color: "#38bdf8" },
  { from: "LM-ISL10", to: "LM-ST54", color: "#fb7185" },
  { from: "LM-ISL10", to: "LM-LAB", color: "#2dd4bf" }
]);

export function getBlueprintGroundY(x, z) {
  for (const zone of BLUEPRINT_ZONES) {
    if (Math.hypot(x - zone.x, z - zone.z) <= zone.radius) {
      return zone.baseTopY;
    }
  }
  return 0;
}

export function snapObjectToGround(object3D, supportY = null) {
  object3D.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(object3D);
  if (!box.isEmpty()) {
    const targetY =
      supportY !== null ? supportY : getBlueprintGroundY(object3D.position.x, object3D.position.z);
    object3D.position.y += targetY - box.min.y;
    object3D.updateMatrixWorld(true);
  }
  return object3D;
}

export function installMasterBlueprintMap(scene) {
  const mapGroup = new THREE.Group();
  mapGroup.name = "QuebecWorldMasterBlueprint2550";

  const mainGround = new THREE.Mesh(
    new THREE.PlaneGeometry(MASTER_BLUEPRINT_META.worldSpan, MASTER_BLUEPRINT_META.worldSpan),
    new THREE.MeshStandardMaterial({ color: "#070d1d", roughness: 0.92, metalness: 0.08 })
  );
  mainGround.rotation.x = -Math.PI / 2;
  mainGround.position.y = 0;
  mapGroup.add(mainGround);

  const grid = new THREE.GridHelper(
    MASTER_BLUEPRINT_META.worldSpan,
    MASTER_BLUEPRINT_META.gridDivisions,
    "#1e3a5f",
    "#0e1b30"
  );
  grid.position.y = 0.01;
  mapGroup.add(grid);

  const zoneMap = new Map(BLUEPRINT_ZONES.map((z) => [z.id, z]));

  BLUEPRINT_ZONES.forEach((zone) => {
    const boundary = new THREE.Mesh(
      new THREE.RingGeometry(zone.radius - 2.0, zone.radius, 64),
      new THREE.MeshBasicMaterial({
        color: zone.color,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.35
      })
    );
    boundary.rotation.x = -Math.PI / 2;
    boundary.position.set(zone.x, 0.025, zone.z);
    mapGroup.add(boundary);
  });

  BLUEPRINT_LINKS.forEach((link) => {
    const a = zoneMap.get(link.from);
    const b = zoneMap.get(link.to);
    if (!a || !b) return;
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const len = Math.hypot(dx, dz);
    const corridor = new THREE.Mesh(
      new THREE.BoxGeometry(12, 0.06, len),
      new THREE.MeshStandardMaterial({ color: "#152442", roughness: 0.85 })
    );
    corridor.position.set((a.x + b.x) / 2, 0.03, (a.z + b.z) / 2);
    corridor.rotation.y = Math.atan2(dx, dz);
    mapGroup.add(corridor);
  });

  scene.add(mapGroup);

  return {
    group: mapGroup,
    zones: BLUEPRINT_ZONES,
    getZoneById: (id) => zoneMap.get(id) || BLUEPRINT_ZONES[0],
    getGroundY: getBlueprintGroundY,
    snapToGround: snapObjectToGround
  };
}