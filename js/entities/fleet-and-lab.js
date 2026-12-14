import { GOVERNANCE_FLAGS, VEHICLES_4, ROCKETS_4, fnv1a32Hex } from "../telemetry/runtime-core.js";

export function createInitialFleetState() {
  return {
    selectedVehicleId: VEHICLES_4[0].id,
    selectedRocketId: ROCKETS_4[0].id,
    labCycle: 1,
    activeRockets: Object.fromEntries(
      ROCKETS_4.map((r) => [r.id, { launched: false, altitudeKm: 0 }])
    )
  };
}

export function buildManufacturingReceipt({ vehicleId, rocketId, labCycle, zoneId, prevHash = "811c9dc5" }) {
  const vehicle = VEHICLES_4.find((v) => v.id === vehicleId) || VEHICLES_4[0];
  const rocket = ROCKETS_4.find((r) => r.id === rocketId) || ROCKETS_4[0];
  const issuedAt = new Date().toISOString();

  const payload = {
    entity: GOVERNANCE_FLAGS.ENTITY_NAME,
    version: GOVERNANCE_FLAGS.VERSION,
    zoneId,
    labCycle,
    vehicle: { id: vehicle.id, name: vehicle.name, classTag: vehicle.classTag },
    rocket: { id: rocket.id, name: rocket.name, targetAltitudeKm: rocket.altitudeKm },
    issuedAt,
    nonSettlement: true,
    operatingDemo: true,
    liveRelease: false
  };

  const receiptId = `MFG-${fnv1a32Hex(JSON.stringify(payload), prevHash).toUpperCase()}`;
  return { ...payload, receiptId };
}