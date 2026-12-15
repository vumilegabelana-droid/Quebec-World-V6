import { QW6_GUARDRAILS } from "./guardrails.js";

export const QW6_DISTRICTS = Object.freeze([
  Object.freeze({
    id: "LM-JOZI",
    slug: "jozi",
    name: "Jozi",
    sector: "west-highlands",
    role: "Command & Highland Hub",
    position: Object.freeze({ x: -34, y: 8, z: -18 }),
    cameraSpawn: Object.freeze({ x: -46, y: 20, z: -4, lookAtX: -34, lookAtY: 8, lookAtZ: -18 }),
    collisionRadius: 9,
    fogHex: "#1c2536",
    accentHex: "#f59e0b"
  }),
  Object.freeze({
    id: "LM-CAPETOWN",
    slug: "cape-town",
    name: "Cape Town",
    sector: "west-coast",
    role: "Western Bay & Coastal Gate",
    position: Object.freeze({ x: -42, y: 4, z: 22 }),
    cameraSpawn: Object.freeze({ x: -55, y: 15, z: 34, lookAtX: -42, lookAtY: 4, lookAtZ: 22 }),
    collisionRadius: 8.5,
    fogHex: "#152838",
    accentHex: "#38bdf8"
  }),
  Object.freeze({
    id: "LM-DURBAN",
    slug: "durban",
    name: "Durban",
    sector: "river-delta",
    role: "River Port & Maritime Corridor",
    position: Object.freeze({ x: -12, y: 2, z: 28 }),
    cameraSpawn: Object.freeze({ x: -22, y: 14, z: 42, lookAtX: -12, lookAtY: 2, lookAtZ: 28 }),
    collisionRadius: 8,
    fogHex: "#132a33",
    accentHex: "#2dd4bf"
  }),
  Object.freeze({
    id: "LM-RECEIPT",
    slug: "mfg-receipt",
    name: "Manufacturing Receipt",
    sector: "central-islets",
    role: "Assembly & Build Manifest Node",
    position: Object.freeze({ x: 4, y: 3, z: 4 }),
    cameraSpawn: Object.freeze({ x: -8, y: 15, z: 18, lookAtX: 4, lookAtY: 3, lookAtZ: 4 }),
    collisionRadius: 7.5,
    fogHex: "#1d2230",
    accentHex: "#a855f7"
  }),
  Object.freeze({
    id: "LM-JUPITER",
    slug: "jupiter",
    name: "Jupiter",
    sector: "east-north",
    role: "Heavy Telemetry & Orbital Relay",
    position: Object.freeze({ x: 32, y: 6, z: -16 }),
    cameraSpawn: Object.freeze({ x: 46, y: 19, z: -30, lookAtX: 32, lookAtY: 6, lookAtZ: -16 }),
    collisionRadius: 9.5,
    fogHex: "#241d2e",
    accentHex: "#fb923c"
  }),
  Object.freeze({
    id: "LM-MARS",
    slug: "mars",
    name: "Mars",
    sector: "east-south",
    role: "Deep-Space Sim & Launch Sector",
    position: Object.freeze({ x: 38, y: 5, z: 16 }),
    cameraSpawn: Object.freeze({ x: 52, y: 18, z: 30, lookAtX: 38, lookAtY: 5, lookAtZ: 16 }),
    collisionRadius: 9.5,
    fogHex: "#2b1919",
    accentHex: "#ef4444"
  })
]);

export const QW6_DISTRICT_INDEX = Object.freeze(
  Object.fromEntries(QW6_DISTRICTS.map((d) => [d.id, d]))
);

export function getDistrictByIdOrName(value) {
  if (!value) return QW6_DISTRICTS[0];
  const needle = String(value).trim().toLowerCase();
  return (
    QW6_DISTRICTS.find(
      (d) =>
        d.id.toLowerCase() === needle ||
        d.slug.toLowerCase() === needle ||
        d.name.toLowerCase() === needle
    ) || QW6_DISTRICTS[0]
  );
}

export const QW6_DISTRICT_META = Object.freeze({
  entity: QW6_GUARDRAILS.entity,
  release: QW6_GUARDRAILS.release,
  operating_demo: QW6_GUARDRAILS.operating_demo,
  DISABLED_NON_SETTLEMENT: QW6_GUARDRAILS.DISABLED_NON_SETTLEMENT
});