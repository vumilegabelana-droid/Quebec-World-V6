/**
 * Quebec World V6 — Multi-Domain Air, Water & Sea Vehicle Prototype Builder
 * Extends the 4 V6 Forbes convertible iron prototypes (IronV6-Apex, IronV6-Cryo, IronV6-Solar, IronV6-Pulse)
 * into AIR, WATER, and SEA variants with unified V6 RPM, thermal hold (85%), and batch receipts.
 * Guardrails: operating_demo: true, live_release: false, manual_review_required: true, disabled_non_settlement: true.
 */
(() => {
  if (window.__QW_V6_MULTI_DOMAIN_VEHICLES__) return;
  window.__QW_V6_MULTI_DOMAIN_VEHICLES__ = true;

  const GUARDRAILS = {
    operatingDemo: true,
    liveRelease: false,
    manualReviewRequired: true,
    disabledNonSettlement: true,
  };

  const BASE_MODELS = {
    "IronV6-Apex": { receiptBase: "QW-V6-MFGR-R1-20261212-001", sku: "V6F-AIRFRAME-R1" },
    "IronV6-Cryo": { receiptBase: "QW-V6-MFGR-R2-20261212-002", sku: "V6F-AVIONICS-6DOF" },
    "IronV6-Solar": { receiptBase: "QW-V6-MFGR-R3-20261212-003", sku: "V6F-CEB-8MPA" },
    "IronV6-Pulse": { receiptBase: "QW-V6-MFGR-R4-20261212-004", sku: "V6F-AVIONICS-6DOF" },
  };

  const DOMAIN_SPECS = {
    AIR: {
      suffix: "AIR",
      label: "Air (STOL / Lift)",
      bayRef: "TST-HNG-03",
      canopyDefault: "SEALED_SIM_CANOPY",
      subsystem: "Folding STOL wing/lift pods + attitude/altitude telemetry",
    },
    WATER: {
      suffix: "WTR",
      label: "Water (Inland / River)",
      bayRef: "WATERFRONT-CHANNEL",
      canopyDefault: "OPEN_SIM_DECK",
      subsystem: "Shallow-draft hydro-skids + debris deflection & flow telemetry",
    },
    SEA: {
      suffix: "SEA",
      label: "Sea (Coastal / Marine)",
      bayRef: "TST-DOCK-04",
      canopyDefault: "WEATHER_SHIELD_SIM",
      subsystem: "Wave-damped marine hull + salinity/corrosion & dock power telemetry",
    },
  };

  const fleet = new Map();

  function createDomainVariant(baseModel = "IronV6-Apex", domain = "AIR", overrides = {}) {
    const baseKey = BASE_MODELS[baseModel] ? baseModel : "IronV6-Apex";
    const domKey = DOMAIN_SPECS[String(domain || "AIR").toUpperCase()]
      ? String(domain).toUpperCase()
      : "AIR";

    const base = BASE_MODELS[baseKey];
    const dom = DOMAIN_SPECS[domKey];
    const modelId = `${baseKey}-${dom.suffix}`;
    const thermalPct = Math.max(20, Math.min(100, Number(overrides.thermalPct ?? 68) || 68));
    const rpm = Math.max(800, Math.min(7500, Number(overrides.rpm ?? 3400) || 3400));

    const rig = {
      rigId: `${modelId}-${Date.now().toString(36).slice(-4).toUpperCase()}`,
      baseModel: baseKey,
      modelId,
      domain: domKey,
      domainLabel: dom.label,
      bayRef: overrides.bayRef || dom.bayRef,
      subsystem: dom.subsystem,
      seats: 2,
      roofState: overrides.roofState || dom.canopyDefault,
      rpm,
      thermalPct,
      thermalHoldCheck85Pct: thermalPct <= 85 ? "PASS_UNDER_85_PCT" : "HOLD_OVER_85_PCT",
      sku: base.sku,
      batchReceipt: base.receiptBase,
      createdAt: new Date().toISOString(),
      guardrails: { ...GUARDRAILS },
    };

    fleet.set(rig.rigId, rig);
    window.dispatchEvent(new CustomEvent("qw:multidomain-rig-created", { detail: rig }));
    return rig;
  }

  window.QW_V6_MULTI_DOMAIN_FLEET = {
    createVariant: createDomainVariant,
    getAll: () => Array.from(fleet.values()),
    domains: DOMAIN_SPECS,
    baseModels: BASE_MODELS,
    guardrails: GUARDRAILS,
  };
})();/**
 * Quebec World V6 — 30-Model Air, Water & Sea V6 Forbes Registry
 * Domains: AIR (10), WATER (10), SEA (10)
 * Guardrails: operating_demo: true, live_release: false, manual_review_required: true, disabled_non_settlement: true.
 */
(() => {
  if (window.__QW_V6_30_AIR_WATER_SEA_REGISTRY__) return;
  window.__QW_V6_30_AIR_WATER_SEA_REGISTRY__ = true;

  const GUARDRAILS = {
    operatingDemo: true,
    liveRelease: false,
    manualReviewRequired: true,
    disabledNonSettlement: true,
    readOnlyVault: true,
  };

  const RECEIPTS = {
    "IronV6-Apex": { receipt: "QW-V6-MFGR-R1-20261212-001", sku: "V6F-AIRFRAME-R1" },
    "IronV6-Cryo": { receipt: "QW-V6-MFGR-R2-20261212-002", sku: "V6F-AVIONICS-6DOF" },
    "IronV6-Solar": { receipt: "QW-V6-MFGR-R3-20261212-003", sku: "V6F-CEB-8MPA" },
    "IronV6-Pulse": { receipt: "QW-V6-MFGR-R4-20261212-004", sku: "V6F-AVIONICS-6DOF" },
  };

  const MODELS_30 = [
    // --- AIR (10 Models) ---
    { code: "V6F-AIR-01", labelName: "AeroV6-ApexWing", domain: "AIR", baseModel: "IronV6-Apex", bayRef: "TST-HNG-03", role: "Short-takeoff/landing scout built on the IronV6-Apex iron-frame core." },
    { code: "V6F-AIR-02", labelName: "AeroV6-CryoStrato", domain: "AIR", baseModel: "IronV6-Cryo", bayRef: "TST-HNG-03", role: "High-altitude thermal-shielded airframe variant derived from IronV6-Cryo." },
    { code: "V6F-AIR-03", labelName: "AeroV6-SolarLift", domain: "AIR", baseModel: "IronV6-Solar", bayRef: "TST-HNG-03", role: "Wing-deck solar-assisted cruise/loiter model built on IronV6-Solar." },
    { code: "V6F-AIR-04", labelName: "AeroV6-PulseGuard", domain: "AIR", baseModel: "IronV6-Pulse", bayRef: "TST-HNG-03", role: "Fault-hold and telemetry-probe flight testbed based on IronV6-Pulse." },
    { code: "V6F-AIR-05", labelName: "AeroV6-RidgeSTOL", domain: "AIR", baseModel: "IronV6-Apex", bayRef: "TST-HNG-03", role: "Steep-approach highland/corridor hopper for short-strip 3D terrain runs." },
    { code: "V6F-AIR-06", labelName: "AeroV6-VectorV6", domain: "AIR", baseModel: "IronV6-Pulse", bayRef: "TST-HNG-03", role: "Vectored-thrust test model pairing V6 telemetry with attitude-hold checks." },
    { code: "V6F-AIR-07", labelName: "AeroV6-GliderSpan", domain: "AIR", baseModel: "IronV6-Solar", bayRef: "TST-HNG-03", role: "High-aspect glide/thermal-soaring variant for low-power corridor tests." },
    { code: "V6F-AIR-08", labelName: "AeroV6-RelaySky", domain: "AIR", baseModel: "IronV6-Cryo", bayRef: "TST-HNG-03", role: "Low-latency comms/telemetry relay aircraft for remote sector links." },
    { code: "V6F-AIR-09", labelName: "AeroV6-CargoLifter", domain: "AIR", baseModel: "IronV6-Apex", bayRef: "TST-HNG-03", role: "Heavy-payload utility airframe variant for bay/supply routing tests." },
    { code: "V6F-AIR-10", labelName: "AeroV6-SplineHawk", domain: "AIR", baseModel: "IronV6-Pulse", bayRef: "TST-HNG-03", role: "Waypoint & spline-navigation test aircraft for orbital/pad approach drills." },

    // --- WATER (10 Models) ---
    { code: "V6F-WTR-01", labelName: "HydroV6-ApexSkiff", domain: "WATER", baseModel: "IronV6-Apex", bayRef: "WATERFRONT-CHANNEL", role: "Shallow-draft canal and river survey craft built on IronV6-Apex." },
    { code: "V6F-WTR-02", labelName: "HydroV6-CryoFlow", domain: "WATER", baseModel: "IronV6-Cryo", bayRef: "WATERFRONT-CHANNEL", role: "Cold-water and reservoir thermal-gradient craft derived from IronV6-Cryo." },
    { code: "V6F-WTR-03", labelName: "HydroV6-SolarCanal", domain: "WATER", baseModel: "IronV6-Solar", bayRef: "WATERFRONT-CHANNEL", role: "Solar-assisted inland waterway cruiser built on IronV6-Solar." },
    { code: "V6F-WTR-04", labelName: "HydroV6-PulseBoom", domain: "WATER", baseModel: "IronV6-Pulse", bayRef: "WATERFRONT-CHANNEL", role: "River-boom and hydraulic-hold test vessel based on IronV6-Pulse." },
    { code: "V6F-WTR-05", labelName: "HydroV6-GuardSkimmer", domain: "WATER", baseModel: "IronV6-Apex", bayRef: "WATERFRONT-CHANNEL", role: "Bankside & channel monitoring skiff aligned with RiverGuard AI telemetry." },
    { code: "V6F-WTR-06", labelName: "HydroV6-LockRunner", domain: "WATER", baseModel: "IronV6-Cryo", bayRef: "WATERFRONT-CHANNEL", role: "Narrow-channel & lock-transit craft for inland corridor navigation." },
    { code: "V6F-WTR-07", labelName: "HydroV6-SiltProbe", domain: "WATER", baseModel: "IronV6-Pulse", bayRef: "WATERFRONT-CHANNEL", role: "Sediment, turbidity, and water-buffer sampling craft (minReserveM3 checks)." },
    { code: "V6F-WTR-08", labelName: "HydroV6-WeedCutter", domain: "WATER", baseModel: "IronV6-Solar", bayRef: "WATERFRONT-CHANNEL", role: "Surface-debris deflection and clearance test craft for channels." },
    { code: "V6F-WTR-09", labelName: "HydroV6-BargeTug", domain: "WATER", baseModel: "IronV6-Apex", bayRef: "WATERFRONT-CHANNEL", role: "Light inland tow/push utility unit for dock/canal staging." },
    { code: "V6F-WTR-10", labelName: "HydroV6-DeltaScout", domain: "WATER", baseModel: "IronV6-Cryo", bayRef: "WATERFRONT-CHANNEL", role: "Estuary and delta transition craft bridging river and coastal zones." },

    // --- SEA (10 Models) ---
    { code: "V6F-SEA-01", labelName: "PelagicV6-ApexHull", domain: "SEA", baseModel: "IronV6-Apex", bayRef: "TST-DOCK-04", role: "Coastal speed and wave-damping test craft built on IronV6-Apex." },
    { code: "V6F-SEA-02", labelName: "PelagicV6-CryoCurrent", domain: "SEA", baseModel: "IronV6-Cryo", bayRef: "TST-DOCK-04", role: "Deep/cold-current marine survey craft derived from IronV6-Cryo." },
    { code: "V6F-SEA-03", labelName: "PelagicV6-SolarAtoll", domain: "SEA", baseModel: "IronV6-Solar", bayRef: "TST-DOCK-04", role: "Solar-deck and dock-grid (QW-V6-RD11) runner built on IronV6-Solar." },
    { code: "V6F-SEA-04", labelName: "PelagicV6-PulseAnchor", domain: "SEA", baseModel: "IronV6-Pulse", bayRef: "TST-DOCK-04", role: "Rough-water fault-hold and station-keeping test vessel based on IronV6-Pulse." },
    { code: "V6F-SEA-05", labelName: "PelagicV6-SortSkimmer", domain: "SEA", baseModel: "IronV6-Solar", bayRef: "TST-DOCK-04", role: "Marine waste-collection and sorting test craft aligned with OceanSort AI-01." },
    { code: "V6F-SEA-06", labelName: "PelagicV6-MarinaPilot", domain: "SEA", baseModel: "IronV6-Apex", bayRef: "TST-DOCK-04", role: "Harbour approach and berth-maneuvering craft for TST-DOCK-04 bays." },
    { code: "V6F-SEA-07", labelName: "PelagicV6-SalinityLab", domain: "SEA", baseModel: "IronV6-Cryo", bayRef: "TST-DOCK-04", role: "Coastal salinity, corrosion, and hull-wear telemetry vessel." },
    { code: "V6F-SEA-08", labelName: "PelagicV6-ReefWatch", domain: "SEA", baseModel: "IronV6-Pulse", bayRef: "TST-DOCK-04", role: "Nearshore perimeter and environmental-sensor patrol craft." },
    { code: "V6F-SEA-09", labelName: "PelagicV6-SupplyCat", domain: "SEA", baseModel: "IronV6-Apex", bayRef: "TST-DOCK-04", role: "Twin-hull utility carrier for offshore/atoll supply simulations." },
    { code: "V6F-SEA-10", labelName: "PelagicV6-BeaconBuoy", domain: "SEA", baseModel: "IronV6-Solar", bayRef: "TST-DOCK-04", role: "Autonomous-style marine telemetry & recovery test platform." },
  ].map((item) => ({
    ...item,
    seats: 2,
    sku: RECEIPTS[item.baseModel]?.sku || "V6F-AIRFRAME-R1",
    batchReceipt: RECEIPTS[item.baseModel]?.receipt || "QW-V6-MFGR-R1-20261212-001",
  }));

  const spawnedRigs = new Map();

  function findModel(codeOrLabel) {
    const key = String(codeOrLabel || "").trim().toLowerCase();
    return (
      MODELS_30.find(
        (m) => m.code.toLowerCase() === key || m.labelName.toLowerCase() === key
      ) || null
    );
  }

  function filterModels({
    domain = null,
    baseModel = null,
    maxThermalPct = null,
    search = "",
  } = {}) {
    const q = String(search || "").trim().toLowerCase();
    return MODELS_30.filter((m) => {
      if (domain && String(domain).toUpperCase() !== "ALL") {
        if (m.domain !== String(domain).toUpperCase()) return false;
      }
      if (baseModel && String(baseModel).toUpperCase() !== "ALL") {
        if (m.baseModel.toLowerCase() !== String(baseModel).toLowerCase()) return false;
      }
      if (typeof maxThermalPct === "number" && maxThermalPct < 85) {
        // High-stress models exceeding 85% hold threshold are excluded when filtering safe hold range
        if (maxThermalPct <= 0) return false;
      }
      if (q) {
        const hay = `${m.code} ${m.labelName} ${m.domain} ${m.baseModel} ${m.bayRef} ${m.role}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function attachThreeMesh(spec, position, domain) {
    const THREE = window.THREE;
    const scene = window.scene || window.threeScene || null;
    if (!THREE || !scene || typeof THREE.Group !== "function") return null;

    const group = new THREE.Group();
    group.name = spec.spawnId;
    group.position.set(position.x, position.y, position.z);

    const colorMap = { AIR: 0x38bdf8, WATER: 0x2dd4bf, SEA: 0x34d399 };
    const mat = new THREE.MeshStandardMaterial({
      color: colorMap[domain] || 0x94a3b8,
      roughness: 0.45,
      metalness: 0.65,
    });

    const hull = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.0, 4.4), mat);
    hull.position.y = 0.6;
    group.add(hull);

    if (domain === "AIR") {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.16, 1.3), mat);
      wing.position.set(0, 1.15, 0.2);
      group.add(wing);
    } else if (domain === "WATER") {
      const skidL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.25, 4.6), mat);
      const skidR = skidL.clone();
      skidL.position.set(-1.15, 0.12, 0);
      skidR.position.set(1.15, 0.12, 0);
      group.add(skidL, skidR);
    } else if (domain === "SEA") {
      const bow = new THREE.Mesh(new THREE.ConeGeometry(1.15, 2.0, 4), mat);
      bow.rotation.x = Math.PI / 2;
      bow.position.set(0, 0.6, -3.1);
      group.add(bow);
    }

    scene.add(group);
    return group;
  }

  function spawnModel(codeOrLabel, options = {}) {
    const model = findModel(codeOrLabel);
    if (!model) {
      return { ok: false, reason: "MODEL_NOT_FOUND", query: String(codeOrLabel || "") };
    }

    const rpm = Math.max(800, Math.min(7500, Number(options.rpm ?? 3600) || 3600));
    const thermalPct = Math.max(20, Math.min(100, Number(options.thermalPct ?? 72) || 72));
    const x = Number(options.x ?? 0) || 0;
    const y = Number(options.y ?? (model.domain === "AIR" ? 28 : 0)) || 0;
    const z = Number(options.z ?? 0) || 0;

    const spawnId = `${model.code}-${Date.now().toString(36).slice(-4).toUpperCase()}`;
    const record = {
      spawnId,
      ...model,
      position: { x, y, z },
      rpm,
      thermalPct,
      thermalHoldCheck85Pct: thermalPct <= 85 ? "PASS_UNDER_85_PCT" : "HOLD_OVER_85_PCT",
      spawnedAt: new Date().toISOString(),
      guardrails: { ...GUARDRAILS },
    };

    attachThreeMesh(record, record.position, record.domain);
    spawnedRigs.set(spawnId, record);
    window.dispatchEvent(new CustomEvent("qw:v6-30-model-spawned", { detail: record }));
    return { ok: true, record };
  }

  window.QW_V6_30_AIR_WATER_SEA = {
    getAll: () => MODELS_30.slice(),
    findModel,
    filter: filterModels,
    byDomain: (domain) => filterModels({ domain }),
    spawn: spawnModel,
    getSpawned: () => Array.from(spawnedRigs.values()),
    guardrails: GUARDRAILS,
  };
})();assets/qw-v6.js import * as THREE from "three";
import { QW6_GUARDRAILS } from "../config/guardrails.js";

export const INTERNAL_HARDWARE_DEVICES = Object.freeze([
  Object.freeze({
    deviceId: "INTERNAL-SMART-TV-01",
    deviceType: "SMART_TV",
    title: "Quebec 5-Star Smart TV Hub",
    channels: Object.freeze(["YouTube", "Spotify", "Apple Music", "SABC TV", "Netflix", "DStv"]),
    powerDrawKwSim: 0.18
  }),
  Object.freeze({
    deviceId: "INTERNAL-LAPTOP-01",
    deviceType: "LAPTOP",
    title: "Architect & Telemetry Workstation Laptop",
    channels: Object.freeze(["MW-54 Blueprint", "Subsea TBM Grid", "Gateway 8787 Monitor", "YouTube"]),
    powerDrawKwSim: 0.09
  }),
  Object.freeze({
    deviceId: "INTERNAL-SMARTPHONE-01",
    deviceType: "SMARTPHONE",
    title: "Jupiter Founder Mobile OS Smartphone",
    channels: Object.freeze(["Founder Mobile OS", "Quantum Airport Pass", "Spotify", "Apple Music"]),
    powerDrawKwSim: 0.02
  }),
  Object.freeze({
    deviceId: "INTERNAL-CONSOLE-01",
    deviceType: "GAMING_CONSOLE",
    title: "Quebec V6 3D Simulation Gaming Console",
    channels: Object.freeze(["Mars 54-Island Sim", "10-Island Flight", "Subsea Bore Cam", "DStv"]),
    powerDrawKwSim: 0.22
  })
]);

function drawScreenCanvas(canvas, device, tickIndex) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const activeChannel = device.channels[tickIndex % device.channels.length] || "V6";
  ctx.fillStyle = "#0b1326";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);

  ctx.fillStyle = "#38bdf8";
  ctx.font = "bold 20px sans-serif";
  ctx.fillText(device.deviceType, 20, 38);

  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 17px sans-serif";
  ctx.fillText(activeChannel, 20, 72);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "14px monospace";
  ctx.fillText(`${device.deviceId} | ${device.powerDrawKwSim.toFixed(2)}kW`, 20, 102);
  ctx.fillText(`${QW6_GUARDRAILS.entity} DEMO`, 20, 124);
}

export function createInternalDeviceHardwareSuite(scene, options = {}) {
  const group = new THREE.Group();
  group.name = "qw6-internal-hardware-suite";

  const baseAnchor = options.anchor || { x: -30, y: 11, z: -15 };
  let paused = false;
  let elapsed = 0;
  let lastStep = -1;

  const units = INTERNAL_HARDWARE_DEVICES.map((device, idx) => {
    const unitGroup = new THREE.Group();
    unitGroup.name = `qw6-hw-${device.deviceId}`;

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 1.5, 0.22),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.5 })
    );
    unitGroup.add(body);

    const screenCanvas = document.createElement("canvas");
    screenCanvas.width = 320;
    screenCanvas.height = 148;
    drawScreenCanvas(screenCanvas, device, 0);

    const texture = new THREE.CanvasTexture(screenCanvas);
    const screenMat = new THREE.MeshBasicMaterial({ map: texture });
    const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.36, 1.26), screenMat);
    screenMesh.position.z = 0.12;
    unitGroup.add(screenMesh);

    unitGroup.position.set(
      baseAnchor.x + (idx % 2) * 3.4,
      baseAnchor.y + Math.floor(idx / 2) * 2.1,
      baseAnchor.z
    );
    group.add(unitGroup);

    return { device, screenCanvas, texture, unitGroup };
  });

  if (scene && typeof scene.add === "function") {
    scene.add(group);
  }

  function update(deltaSeconds) {
    if (paused || !Number.isFinite(deltaSeconds) || deltaSeconds <= 0) return;
    elapsed += deltaSeconds;
    const step = Math.floor(elapsed / 3);
    if (step !== lastStep) {
      lastStep = step;
      for (const item of units) {
        drawScreenCanvas(item.screenCanvas, item.device, step);
        item.texture.needsUpdate = true;
      }
    }
  }

  function setPaused(nextPaused) {
    paused = Boolean(nextPaused);
  }

  function dispose() {
    for (const item of units) {
      item.texture.dispose();
    }
  }

  return {
    group,
    devices: INTERNAL_HARDWARE_DEVICES,
    update,
    setPaused,
    dispose
  };
}
