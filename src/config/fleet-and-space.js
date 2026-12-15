import { QW6_GUARDRAILS } from "./guardrails.js";
import { QW6_DISTRICT_INDEX } from "./districts.js";

const withAnchor = (item, landmarkKey) => {
  const anchor = QW6_DISTRICT_INDEX[item[landmarkKey]] || QW6_DISTRICT_INDEX["LM-JOZI"];
  return Object.freeze({
    ...item,
    anchorName: anchor.name,
    anchorSector: anchor.sector,
    spawn: Object.freeze({
      x: anchor.position.x + (item.offset?.x ?? 0),
      y: anchor.position.y + (item.offset?.y ?? 0),
      z: anchor.position.z + (item.offset?.z ?? 0)
    })
  });
};

const RAW_VEHICLES = [
  {
    id: "VEH-01",
    name: "Ground Cruiser",
    mode: "ground",
    homeLandmark: "LM-JOZI",
    offset: { x: 4, y: 0, z: 3 },
    speedUnitsPerSec: 12
  },
  {
    id: "VEH-02",
    name: "Aero Interceptor",
    mode: "air",
    homeLandmark: "LM-CAPETOWN",
    offset: { x: 3, y: 8, z: -3 },
    speedUnitsPerSec: 22
  },
  {
    id: "VEH-03",
    name: "OceanSort AI-01",
    mode: "marine",
    homeLandmark: "LM-DURBAN",
    offset: { x: 5, y: 0, z: 4 },
    speedUnitsPerSec: 10
  },
  {
    id: "VEH-04",
    name: "RiverGuard AI",
    mode: "river",
    homeLandmark: "LM-RECEIPT",
    offset: { x: -4, y: 0, z: 3 },
    speedUnitsPerSec: 11
  }
];

const RAW_ROCKETS = [
  {
    id: "RKT-01",
    name: "LEO Booster",
    target: "Low Earth Orbit",
    padLandmark: "LM-JUPITER",
    offset: { x: -4, y: 0, z: -4 },
    padId: "PAD-E1"
  },
  {
    id: "RKT-02",
    name: "Mars Transit",
    target: "Mars",
    padLandmark: "LM-MARS",
    offset: { x: -4, y: 0, z: 4 },
    padId: "PAD-E2"
  },
  {
    id: "RKT-03",
    name: "Milky Way Deep",
    target: "Milky Way",
    padLandmark: "LM-JUPITER",
    offset: { x: 5, y: 0, z: -3 },
    padId: "PAD-E3"
  },
  {
    id: "RKT-04",
    name: "Cargo Hauler",
    target: "Orbital Depot",
    padLandmark: "LM-MARS",
    offset: { x: 5, y: 0, z: 3 },
    padId: "PAD-E4"
  }
];

export const QW6_VEHICLES = Object.freeze(
  RAW_VEHICLES.map((v) => withAnchor(v, "homeLandmark"))
);

export const QW6_ROCKETS = Object.freeze(
  RAW_ROCKETS.map((r) => withAnchor(r, "padLandmark"))
);

export const QW6_MANUFACTURING_RECEIPT = Object.freeze({
  receiptId: "MFG-RCP-QW6-0001",
  entity: QW6_GUARDRAILS.entity,
  release: QW6_GUARDRAILS.release,
  operating_demo: QW6_GUARDRAILS.operating_demo,
  DISABLED_NON_SETTLEMENT: QW6_GUARDRAILS.DISABLED_NON_SETTLEMENT,
  status: "DEMO_BUILD_READY",
  receiptLandmarkId: "LM-RECEIPT",
  counts: Object.freeze({
    landmarks: 6,
    vehicles: QW6_VEHICLES.length,
    rockets: QW6_ROCKETS.length
  }),
  manifest: Object.freeze({
    vehicleIds: QW6_VEHICLES.map((v) => v.id),
    rocketIds: QW6_ROCKETS.map((r) => r.id)
  })
});