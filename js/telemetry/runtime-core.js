// 1. Governance & Non-Settlement Guardrails
export const GOVERNANCE_FLAGS = Object.freeze({
  ENTITY_NAME: "Entity K2026244798",
  REG_NUMBER: "2026/244798/07",
  CSD_NUMBER: "MAAA1704550",
  VERSION: "v6.0.0-demo1",
  DISABLED_NON_SETTLEMENT: true,
  SETTLEMENT_REMOVED: true,
  operating_demo: true,
  live_release: false,
  BIZDEV_EMAIL: "junior.gcaba@gmail.com",
  OWNER_EMAIL: "skyndaba1212@gmail.com",
  REPO_BASE: "https://vumilegabelana-droid.github.io/Quebec-World-V6/"
});

// 2. Gateway (:8787), Fallback & FNV-1a Constants
export const TELEMETRY_CONFIG = Object.freeze({
  GATEWAY_URL: "http://127.0.0.1:8787/telemetry",
  GATEWAY_TIMEOUT_MS: 900,
  FALLBACK_MODE: "LOCAL_FALLBACK",
  FNV_OFFSET_BASIS: 0x811c9dc5,
  FNV_PRIME: 0x01000193,
  STORAGE_KEY: "qw_v6_audit_chain_v1"
});

// 3. Shared World & Fleet Definitions
export const ZONES = Object.freeze([
  { id: "jozi", label: "3D Jozi Blueprint", pos: [0, 18, 42], target: [0, 0, 0], accent: "#38bdf8" },
  { id: "capetown", label: "Cape Town", pos: [-68, 22, 24], target: [-55, 0, 0], accent: "#2dd4bf" },
  { id: "durban", label: "Durban Coast", pos: [68, 20, 24], target: [55, 0, 0], accent: "#fb923c" },
  { id: "islands10", label: "10 Islands", pos: [0, 34, -58], target: [0, 0, -75], accent: "#a78bfa" },
  { id: "states54", label: "54 States Grid", pos: [95, 42, -55], target: [85, 0, -75], accent: "#facc15" },
  { id: "labhub", label: "Supercomputer & Lab Hub", pos: [-95, 24, -55], target: [-85, 0, -75], accent: "#f472b6" }
]);

export const VEHICLES_4 = Object.freeze([
  { id: "veh-1", name: "Jozi City Cruiser", speed: 26, zone: "jozi", classTag: "Urban EV" },
  { id: "veh-2", name: "Coastal GT", speed: 32, zone: "capetown", classTag: "Grand Tourer" },
  { id: "veh-3", name: "Sandton Aero-Rover", speed: 36, zone: "jozi", classTag: "Skimmer" },
  { id: "veh-4", name: "Supercomputer Utility Rig", speed: 22, zone: "labhub", classTag: "WiFi & Field Node" }
]);

export const ROCKETS_4 = Object.freeze([
  { id: "rkt-1", name: "V6-Alpha Orbiter", altitudeKm: 420, stage: "Nominal", zone: "durban" },
  { id: "rkt-2", name: "Jozi Heavy Lift", altitudeKm: 850, stage: "Standby", zone: "jozi" },
  { id: "rkt-3", name: "Cape Coastal Booster", altitudeKm: 1200, stage: "Ready", zone: "capetown" },
  { id: "rkt-4", name: "Deep-Space Explorer", altitudeKm: 4800, stage: "Telemetry Lock", zone: "islands10" }
]);

// 4. Chained FNV-1a (811c9dc5) Hash Helper
export function fnv1a32Hex(input, seedHex = "811c9dc5") {
  const bytes = new TextEncoder().encode(String(input));
  let hash = parseInt(seedHex, 16) >>> 0;
  for (let i = 0; i < bytes.length; i++) {
    hash ^= bytes[i];
    hash = Math.imul(hash, TELEMETRY_CONFIG.FNV_PRIME) >>> 0;
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

// 5. URL Launch Context Parser
export function getLaunchContext(search = window.location.search) {
  const params = new URLSearchParams(search);
  const zoneParam = (params.get("zone") || "jozi").toLowerCase();
  const validZone = ZONES.some((z) => z.id === zoneParam) ? zoneParam : "jozi";
  const persona = (params.get("persona") || "founder").toLowerCase() === "jupiter" ? "jupiter" : "founder";
  return {
    qr: params.get("qr") || "QW-V6-MASTER",
    zone: validZone,
    persona,
    surface: params.get("surface") || "web-3d",
    demo_mode: "non-settlement",
    guardrails: GOVERNANCE_FLAGS
  };
}

// 6. Telemetry Audit Engine (:8787 -> LOCAL_FALLBACK)
export class TelemetryAuditEngine {
  constructor() {
    this.entries = this._loadOrInitChain();
    this.transport = TELEMETRY_CONFIG.FALLBACK_MODE;
    this.wifiSignal = "98% · Supercomputer Indoor WiFi (Simulated)";
  }

  _loadOrInitChain() {
    try {
      const saved = sessionStorage.getItem(TELEMETRY_CONFIG.STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (_) {}

    const genesis = {
      seq: 0,
      ts: new Date().toISOString(),
      event: "BOOT_NON_SETTLEMENT_DEMO",
      detail: "DISABLED_NON_SETTLEMENT=true · operating_demo=true · live_release=false",
      prevHash: "00000000"
    };
    genesis.hash = fnv1a32Hex(JSON.stringify(genesis), "811c9dc5");
    return [genesis];
  }

  _saveChain() {
    try {
      sessionStorage.setItem(TELEMETRY_CONFIG.STORAGE_KEY, JSON.stringify(this.entries.slice(-150)));
    } catch (_) {}
  }

  async record(event, detail = "") {
    const prev = this.entries[this.entries.length - 1];
    const seq = prev ? prev.seq + 1 : 1;
    const prevHash = prev ? prev.hash : "811c9dc5";
    const ts = new Date().toISOString();
    const hash = fnv1a32Hex(JSON.stringify({ seq, ts, event, detail, prevHash }), prevHash);

    const entry = { seq, ts, event, detail, prevHash, hash };
    this.entries.push(entry);
    this._saveChain();

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TELEMETRY_CONFIG.GATEWAY_TIMEOUT_MS);
    try {
      const res = await fetch(TELEMETRY_CONFIG.GATEWAY_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...entry, nonSettlement: true, operatingDemo: true }),
        signal: controller.signal
      });
      this.transport = res.ok ? "GATEWAY_:8787" : TELEMETRY_CONFIG.FALLBACK_MODE;
    } catch (_) {
      this.transport = TELEMETRY_CONFIG.FALLBACK_MODE;
    } finally {
      clearTimeout(timer);
    }
    return entry;// QUEBEC WORLD V6 — Manual Copy-and-Paste worldCommsTelemetry in buildGatewaySnapshot()
// Guardrails: operating_demo: true | live_release: false | manual_review_required: true
// Note: Non-settlement gateway telemetry for real-time WebSocket + HTTP world communications; zero PII.

export const TRACKED_ROVER_IDS = Object.freeze(["VEH-01", "VEH-02", "VEH-03", "VEH-04"]);
export const TRACKED_ISLAND_IDS = Object.freeze([
  "ISL-01", "ISL-02", "ISL-03", "ISL-04", "ISL-05",
  "ISL-06", "ISL-07", "ISL-08", "ISL-09", "ISL-10"
]);
export const TRACKED_MINING_IDS = Object.freeze(
  Array.from({ length: 19 }, (_, i) => `QHM-${String(i + 1).padStart(2, "0")}`)
);

export function createSupercomputerGatewaySnapshotter({
  roverTransit = null,
  airportCorridor = null,
  airportsAndLinks = null,
  tunnelFleet = null,
  islandBuilder = null,
  seaController = null,
  dockPlacer = null,
  miningSim = null,
  openWorldGame = null,
  world = null,
  learnerGpsFlight = null,
  medBioSim = null,
  bat29Factories = null,
  tenIslandNetwork = null,
  learnerChecklist = null,
  offCampusStudentDept = null,
  smartCityLandscape = null,
  buildingGridSystems = null,
  emptyLandIndustries = null,
  marsDomeCrops = null,
  lauraMarsFlightProject = null,
  fiveStarInteriors = null,
  marsRocketQuantumAirport = null,
  quantumAirportToTenIslandTransit = null,
  exoplanetSevenSlotSim = null,
  milkyWaySimExplorer = null,
  marsSeaArchipelago = null,
  af54Nicknames = null,
  subseaBoringRouter = null,
  multiDeviceConsoleHub = null,
  internalDeviceHardwareSuite = null,
  worldComms = null,
  gatewayUrl = "http://127.0.0.1:8787/api/quebec/mars-ai-sync"
} = {}) {
  const simMeta = {
    operating_demo: true,
    live_release: false,
    manual_review_required: true,
    readOnlyVault: true,
    readOnlyBaseScene: true,
    fin_res_v6_read_only: true,
    reserve_buffer_rule: "minReserveM3 + foundationReserveBufferM3",
    canGeneratePropulsionEnergy: false,
    piiIncluded: false
  };

  function collectActiveCorridors() {
    const airportCorridors =
      airportCorridor && typeof airportCorridor.getSnapshot === "function"
        ? airportCorridor.getSnapshot().corridors || []
        : [];
    const roadLinks =
      airportsAndLinks && typeof airportsAndLinks.getSnapshot === "function"
        ? airportsAndLinks.getSnapshot().roadTunnelLinks || []
        : [];

    const normalized = [
      ...airportCorridors.map((c) => ({
        id: c.id,
        kind: "AIRPORT_TO_QAI_BORE",
        airportId: c.airportId || null,
        machineId: c.machineId || null,
        connected: Boolean(c.connected ?? true)
      })),
      ...roadLinks.map((l) => ({
        id: l.id,
        kind: "ROAD_TO_TUNNEL",
        airportId: null,
        machineId: l.tunnelId || null,
        connected: Boolean(l.connected ?? true)
      }))
    ];

    return {
      corridorCount: normalized.length,
      corridors: normalized
    };
  }

  function collectVeh01To04Reassignments() {
    const rSnap =
      roverTransit && typeof roverTransit.getSnapshot === "function"
        ? roverTransit.getSnapshot()
        : { rovers: [] };
    const allRovers = Array.isArray(rSnap.rovers) ? rSnap.rovers : [];
    const byId = new Map(allRovers.filter(Boolean).map((r) => [r.id, r]));

    const vehicles = TRACKED_ROVER_IDS.map((roverId) => {
      const r = byId.get(roverId);
      const reassignmentCount = Number(r?.reassignmentCount) || 0;
      return {
        roverId,
        presentInSim: Boolean(r),
        reassignmentCount,
        activeCorridorId: r?.corridorId || null,
        previousCorridorId: r?.previousCorridorId || null,
        targetMachineId: r?.targetMachineId || null,
        state: r?.state || "UNASSIGNED",
        waypointIndex: Number(r?.waypointIndex) || 0,
        enteredPortal: Boolean(r?.enteredPortal)
      };
    });

    const totalReassignments = vehicles.reduce((acc, v) => acc + v.reassignmentCount, 0);
    const activeCorridorIds = Array.from(
      new Set(vehicles.map((v) => v.activeCorridorId).filter(Boolean))
    );

    return {
      totalReassignments,
      activeCorridorIds,
      vehicles
    };
  }

  function collectIslandsAndBuildings() {
    const bSnap =
      islandBuilder && typeof islandBuilder.getSnapshot === "function"
        ? islandBuilder.getSnapshot()
        : { islands: [], buildings: [] };

    const rawIslands = Array.isArray(bSnap.islands) ? bSnap.islands : [];
    const rawBuildings = Array.isArray(bSnap.buildings) ? bSnap.buildings : [];

    const normalizedBuildings = rawBuildings.map((b) => ({
      id: b.id,
      islandId: b.islandId || null,
      kind: b.kind || b.type || "OUTPOST_MODULE",
      stage: b.stage || "SITE_CLEARED",
      stageIndex: Number(b.stageIndex) || 0,
      progress: Number((Number(b.progress) || 0).toFixed(3)),
      pos: b.pos ? { x: b.pos.x, y: b.pos.y, z: b.pos.z } : null
    }));

    const buildingsByIsland = new Map();
    for (const b of normalizedBuildings) {
      if (!b.islandId) continue;
      if (!buildingsByIsland.has(b.islandId)) buildingsByIsland.set(b.islandId, []);
      buildingsByIsland.get(b.islandId).push(b);
    }

    const islandMap = new Map(rawIslands.filter(Boolean).map((isl) => [isl.id, isl]));
    const islandIds = Array.from(
      new Set([...TRACKED_ISLAND_IDS, ...Array.from(islandMap.keys())])
    );

    const islands = islandIds.map((id) => {
      const isl = islandMap.get(id);
      const bList = buildingsByIsland.get(id) || [];
      return {
        id,
        name: isl?.name || id,
        presentInSim: Boolean(isl),
        x: isl?.x ?? null,
        z: isl?.z ?? null,
        radius: isl?.radius ?? null,
        buildingCount: bList.length,
        buildings: bList
      };
    });

    return {
      islandCount: islands.length,
      buildingCount: normalizedBuildings.length,
      islands,
      buildings: normalizedBuildings
    };
  }

  function collectBoats() {
    const sSnap =
      seaController && typeof seaController.getSnapshot === "function"
        ? seaController.getSnapshot()
        : { boats: [] };
    const rawBoats = Array.isArray(sSnap.boats) ? sSnap.boats : [];

    const dSnap =
      dockPlacer && typeof dockPlacer.getSnapshot === "function"
        ? dockPlacer.getSnapshot()
        : { docks: [] };
    const dockByIsland = new Map(
      (Array.isArray(dSnap.docks) ? dSnap.docks : [])
        .filter((d) => d && d.islandId)
        .map((d) => [d.islandId, d.id])
    );

    const boats = rawBoats.filter(Boolean).map((boat) => {
      const dockedIsland =
        boat.dockedAtIslandId || (boat.state === "ARRIVED_AT_ISLAND" ? boat.targetIslandId : null);
      return {
        id: boat.id,
        targetIslandId: boat.targetIslandId || null,
        dockedAtIslandId: dockedIsland || null,
        dockId: boat.dockId || (dockedIsland ? dockByIsland.get(dockedIsland) || null : null),
        state: boat.state || "IDLE_AT_DOCK",
        waypointIndex: Number(boat.waypointIndex) || 0,
        pos: boat.pos ? { x: boat.pos.x, y: boat.pos.y, z: boat.pos.z } : null,
        yawRad: Number(boat.yawRad) || 0
      };
    });

    return {
      boatCount: boats.length,
      boats
    };
  }

  function collectMiningAndSurveyorReports() {
    if (!miningSim || typeof miningSim.getSnapshot !== "function") {
      return null;
    }

    const mSnap = miningSim.getSnapshot();
    const rawMachines = Array.isArray(mSnap.machines) ? mSnap.machines : [];
    const rawSurveyors = Array.isArray(mSnap.surveyors) ? mSnap.surveyors : [];
    const rawDeposits = Array.isArray(mSnap.commodityDeposits) ? mSnap.commodityDeposits : [];

    const machineById = new Map(rawMachines.filter(Boolean).map((m) => [m.id, m]));
    const depositById = new Map(rawDeposits.filter(Boolean).map((d) => [d.id, d]));

    const qhmExtraction = TRACKED_MINING_IDS.map((id) => {
      const m = machineById.get(id);
      return {
        id,
        presentInSim: Boolean(m),
        commodity: m?.commodity || null,
        depositId: m?.depositId || null,
        islandId: m?.islandId || null,
        state: m?.state || "UNINITIALIZED",
        extractedM3: Number((Number(m?.extractedM3) || 0).toFixed(2)),
        extractRateM3PerSec: Number(m?.extractRateM3PerSec) || 0,
        holdReason: m?.holdReason || null
      };
    });

    const totalExtractedM3 = Number(
      qhmExtraction.reduce((sum, item) => sum + item.extractedM3, 0).toFixed(2)
    );

    const surveyorReports = rawSurveyors.filter(Boolean).map((npc) => {
      const dep = depositById.get(npc.targetDepositId) || null;
      return {
        surveyorId: npc.id,
        role: npc.role || "COMMODITY_SURVEYOR_NPC",
        assignedCommodity: npc.assignedCommodity || null,
        targetDepositId: npc.targetDepositId || null,
        state: npc.state || "SURVEYING_COMMODITY",
        surveysCompleted: Number(npc.surveysCompleted) || 0,
        lastSurveyConfidence: Number(npc.lastSurveyConfidence) || 0,
        depositAvailableM3: dep ? Number(dep.availableM3) || 0 : null,
        depositSurveyed: dep ? Boolean(dep.surveyed) : false,
        piiIncluded: false
      };
    });

    const byCommodity = new Map();
    for (const m of qhmExtraction) {
      if (!m.commodity) continue;
      if (!byCommodity.has(m.commodity)) {
        byCommodity.set(m.commodity, {
          commodity: m.commodity,
          machineCount: 0,
          extractedM3: 0,
          surveyorCount: 0,
          maxSurveyConfidence: 0
        });
      }
      const entry = byCommodity.get(m.commodity);
      entry.machineCount += 1;
      entry.extractedM3 = Number((entry.extractedM3 + m.extractedM3).toFixed(2));
    }

    for (const s of surveyorReports) {
      if (!s.assignedCommodity) continue;
      if (!byCommodity.has(s.assignedCommodity)) {
        byCommodity.set(s.assignedCommodity, {
          commodity: s.assignedCommodity,
          machineCount: 0,
          extractedM3: 0,
          surveyorCount: 0,
          maxSurveyConfidence: 0
        });
      }
      const entry = byCommodity.get(s.assignedCommodity);
      entry.surveyorCount += 1;
      entry.maxSurveyConfidence = Math.max(entry.maxSurveyConfidence, s.lastSurveyConfidence);
    }

    return {
      machineCount: qhmExtraction.length,
      reserveFloorM3: Number(mSnap.reserveFloorM3) || 0,
      totalExtractedM3,
      qhmExtraction,
      surveyorCount: surveyorReports.length,
      surveyorReports,
      commodityReports: Array.from(byCommodity.values()),
      piiIncluded: false
    };
  }

  function collectExplorerTelemetry() {
    if (!openWorldGame || typeof openWorldGame.getSnapshot !== "function") {
      return null;
    }

    const gSnap = openWorldGame.getSnapshot();
    const player = gSnap?.player;
    const pos = player?.pos;
    if (!pos || !Number.isFinite(Number(pos.x)) || !Number.isFinite(Number(pos.z))) {
      return null;
    }

    const x = Number(Number(pos.x).toFixed(2));
    const y = Number((Number(pos.y) || 0).toFixed(2));
    const z = Number(Number(pos.z).toFixed(2));
    const biomeObj =
      world && typeof world.getBiomeAt === "function"
        ? world.getBiomeAt(x, z)
        : null;

    return {
      explorerId: player.id || "EXPLORER-01",
      pos: { x, y, z },
      yawRad: Number(player.yawRad) || 0,
      cameraMode: player.cameraMode || "FOLLOW_PLAYER",
      biomeId: biomeObj?.id || "UNKNOWN_BIOME",
      biomeLabel: biomeObj?.label || biomeObj?.id || "Unknown Biome",
      piiIncluded: false
    };
  }

  function collectLearnerGpsFlightTelemetry() {
    if (!learnerGpsFlight || typeof learnerGpsFlight.getSnapshot !== "function") {
      return null;
    }
    const fSnap = learnerGpsFlight.getSnapshot();
    if (!fSnap || typeof fSnap !== "object") return null;

    return {
      learnerCode: fSnap.learner?.learnerCode || "LEARNER-SANDBOX-01",
      classroomSandbox: Boolean(fSnap.learner?.classroomSandbox ?? true),
      linkedRoverId: fSnap.learner?.linkedRoverId || "VEH-01",
      flightState: fSnap.flightState || "GROUND_ROAM",
      flightProgress: Number(fSnap.flightProgress) || 0,
      launchWorldPos: fSnap.launchWorldPos ? { ...fSnap.launchWorldPos } : null,
      currentWorldPos: fSnap.currentWorldPos ? { ...fSnap.currentWorldPos } : null,
      gpsCoords: fSnap.gpsCoords ? { ...fSnap.gpsCoords } : null,
      piiIncluded: false
    };
  }

  function collectMedBioTelemetry() {
    if (!medBioSim || typeof medBioSim.getSnapshot !== "function") {
      return null;
    }
    const mbSnap = medBioSim.getSnapshot();
    if (!mbSnap || typeof mbSnap !== "object") return null;

    const bays = Array.isArray(mbSnap.bays) ? mbSnap.bays : [];
    const crewSlots = Array.isArray(mbSnap.crewSlots) ? mbSnap.crewSlots : [];

    return {
      bayCount: Number(mbSnap.bayCount) || bays.length,
      totalCompletedCycles: Number(mbSnap.totalCompletedCycles) || 0,
      totalResearchSamplesSim: Number(mbSnap.totalResearchSamplesSim) || 0,
      crewSlots: crewSlots.map((slot) => ({
        slotId: slot.slotId,
        simReadinessPct: Number(slot.simReadinessPct) || 0,
        radShieldingPct: Number(slot.radShieldingPct) || 0,
        state: slot.state || "NOMINAL",
        piiIncluded: false
      })),
      bays: bays.map((b) => ({
        id: b.id,
        protocolFocus: b.protocolFocus || "BIOMED_RESEARCH",
        biomeId: b.biomeId || "UNKNOWN_BIOME",
        batchProgress: Number(b.batchProgress) || 0,
        completedCycles: Number(b.completedCycles) || 0,
        researchSamplesSim: Number(b.researchSamplesSim) || 0,
        state: b.state || "BIOMED_ACTIVE",
        holdReason: b.holdReason || null,
        piiIncluded: false
      })),
      piiIncluded: false
    };
  }

  function collectBattery29MegaFactoryTelemetry() {
    if (!bat29Factories || typeof bat29Factories.getSnapshot !== "function") {
      return null;
    }
    const bSnap = bat29Factories.getSnapshot();
    if (!bSnap || typeof bSnap !== "object") return null;

    const list = Array.isArray(bSnap.megaFactories) ? bSnap.megaFactories : [];
    const totalCompletedBatches = Number(
      bSnap.totalCompletedBatches ??
        list.reduce((sum, f) => sum + (Number(f.completedBatches) || 0), 0)
    ) || 0;
    const totalSimPackUnits = Number(
      bSnap.totalSimPackUnits ??
        list.reduce((sum, f) => sum + (Number(f.simPackUnits) || 0), 0)
    ) || 0;
    const totalRoofSolarKwSim = Number(
      (
        Number(
          bSnap.totalRoofSolarKwSim ??
            list.reduce((sum, f) => sum + (Number(f.roofSolarKwSim) || 0), 0)
        ) || 0
      ).toFixed(2)
    );
    const totalConsumedFeedstockM3 = Number(
      (
        Number(
          bSnap.totalConsumedFeedstockM3 ??
            list.reduce((sum, f) => sum + (Number(f.consumedFeedstockM3) || 0), 0)
        ) || 0
      ).toFixed(2)
    );

    return {
      batteryModel: bSnap.batteryModel || "BATTERY_29",
      megaFactoryCount: Number(bSnap.megaFactoryCount) || list.length,
      totalCompletedBatches,
      totalSimPackUnits,
      totalConsumedFeedstockM3,
      totalRoofSolarKwSim,
      canGeneratePropulsionEnergy: false,
      piiIncluded: false,
      megaFactories: list.map((f) => ({
        id: f.id,
        biomeId: f.biomeId || "UNKNOWN_BIOME",
        completedBatches: Number(f.completedBatches) || 0,
        simPackUnits: Number(f.simPackUnits) || 0,
        batchProgress: Number(f.batchProgress) || 0,
        roofPanelsCount: Number(f.roofPanelsCount) || 0,
        roofSolarTiltRad: Number(f.roofSolarTiltRad) || 0,
        roofSolarKwSim: Number((Number(f.roofSolarKwSim) || 0).toFixed(2)),
        state: f.state || "ASSEMBLING_BAT29",
        holdReason: f.holdReason || null,
        canGeneratePropulsionEnergy: false,
        piiIncluded: false
      }))
    };
  }

  function collectTenIslandNetworkTelemetry() {
    if (!tenIslandNetwork || typeof tenIslandNetwork.getSnapshot !== "function") {
      return null;
    }
    const tSnap = tenIslandNetwork.getSnapshot();
    if (!tSnap || typeof tSnap !== "object") return null;

    const list = Array.isArray(tSnap.islands) ? tSnap.islands : [];
    const linkList = Array.isArray(tSnap.links) ? tSnap.links : [];
    const univList = Array.isArray(tSnap.universityBuildings) ? tSnap.universityBuildings : [];

    return {
      islandCount: Number(tSnap.islandCount) || list.length,
      linkCount: Number(tSnap.linkCount) || linkList.length,
      universitiesPerIsland: Number(tSnap.universitiesPerIsland) || 10,
      universityBuildingCount: Number(tSnap.universityBuildingCount) || univList.length,
      allTenConnected: Boolean(tSnap.allTenConnected ?? (list.length === 10 && linkList.length >= 10)),
      piiIncluded: false,
      islands: list.map((isl) => ({
        id: isl.id,
        name: isl.name || isl.id,
        x: Number(isl.x) || 0,
        y: Number(isl.y) || 0,
        z: Number(isl.z) || 0,
        radius: Number(isl.radius) || 0,
        biomeId: isl.biomeId || "UNKNOWN_BIOME",
        universityBuildingCount: Number(isl.universityBuildingCount) || 0,
        connectedTo: Array.isArray(isl.connectedTo) ? [...isl.connectedTo] : [],
        piiIncluded: false
      })),
      links: linkList.map((l) => ({ ...l }))
    };
  }

  function collectIslandUniversityBuildingsTelemetry() {
    if (!tenIslandNetwork || typeof tenIslandNetwork.getSnapshot !== "function") {
      return null;
    }
    const tSnap = tenIslandNetwork.getSnapshot();
    if (!tSnap || typeof tSnap !== "object") return null;

    const univList = Array.isArray(tSnap.universityBuildings) ? tSnap.universityBuildings : [];
    const countsByIslandId = {};

    const normalized = univList.filter(Boolean).map((u, idx) => {
      const islId = u.islandId || "UNKNOWN_ISLAND";
      countsByIslandId[islId] = (countsByIslandId[islId] || 0) + 1;
      return {
        id: String(u.id || `UNIV-${idx + 1}`),
        name: String(u.name || u.id || `University ${idx + 1}`),
        islandId: islId,
        kind: u.kind || "UNIVERSITY_BUILDING",
        facultyType: u.facultyType || "GENERAL_SCIENCE_HALL",
        campusIndex: Number(u.campusIndex) || idx + 1,
        pos: u.pos
          ? {
              x: Number(u.pos.x) || 0,
              y: Number(u.pos.y) || 0,
              z: Number(u.pos.z) || 0
            }
          : null,
        yawRad: Number(u.yawRad) || 0,
        status: u.status || "OPERATIONAL_SIM",
        piiIncluded: false
      };
    });

    return {
      universitiesPerIsland: Number(tSnap.universitiesPerIsland) || 10,
      universityBuildingCount: Number(tSnap.universityBuildingCount) || normalized.length,
      countsByIslandId,
      piiIncluded: false,
      universityBuildings: normalized
    };
  }

  function collectIslandZoningTelemetry() {
    if (!tenIslandNetwork || typeof tenIslandNetwork.getSnapshot !== "function") {
      return null;
    }
    const tSnap = tenIslandNetwork.getSnapshot();
    if (!tSnap || typeof tSnap !== "object") return null;

    const centres = Array.isArray(tSnap.universityCentres) ? tSnap.universityCentres : [];
    const univList = Array.isArray(tSnap.universityBuildings) ? tSnap.universityBuildings : [];
    const bizList = Array.isArray(tSnap.businessBuildings) ? tSnap.businessBuildings : [];
    const homeList = Array.isArray(tSnap.privateHomes) ? tSnap.privateHomes : [];

    return {
      edgeCoversFullCycle: Boolean(tSnap.edgeCoversFullCycle ?? true),
      universityCentreCount: Number(tSnap.universityCentreCount) || centres.length,
      universityBuildingCount: Number(tSnap.universityBuildingCount) || univList.length,
      businessBuildingCount: Number(tSnap.businessBuildingCount) || bizList.length,
      privateHomeCount: Number(tSnap.privateHomeCount) || homeList.length,
      piiIncluded: false,
      universityCentres: centres.map((c) => ({ ...c, pos: c.pos ? { ...c.pos } : null, piiIncluded: false })),
      universityBuildings: univList.map((u) => ({ ...u, pos: u.pos ? { ...u.pos } : null, piiIncluded: false })),
      businessBuildings: bizList.map((b) => ({ ...b, pos: b.pos ? { ...b.pos } : null, piiIncluded: false })),
      privateHomes: homeList.map((h) => ({ ...h, pos: h.pos ? { ...h.pos } : null, piiIncluded: false }))
    };
  }

  function collectLearnerChecklistTelemetry() {
    if (!learnerChecklist || typeof learnerChecklist.getSnapshot !== "function") {
      return null;
    }
    const cSnap = learnerChecklist.getSnapshot();
    if (!cSnap || typeof cSnap !== "object") return null;

    const list = Array.isArray(cSnap.items) ? cSnap.items : [];
    const completedCount = Number(
      cSnap.completedCount ?? list.filter((i) => Boolean(i.completed)).length
    ) || 0;
    const totalCount = Number(cSnap.totalCount) || list.length;
    const completionPct = Number(
      (
        Number(
          cSnap.completionPct ??
            (totalCount > 0 ? (completedCount / totalCount) * 100 : 0)
        ) || 0
      ).toFixed(1)
    );

    return {
      learnerCode: cSnap.learnerCode || "LEARNER-SANDBOX-01",
      readOnlySandbox: Boolean(cSnap.readOnlySandbox ?? true),
      completedCount,
      totalCount,
      completionPct,
      allCompleted: Boolean(cSnap.allCompleted ?? (totalCount > 0 && completedCount === totalCount)),
      piiIncluded: false,
      items: list.map((entry) => ({
        id: String(entry.id),
        title: String(entry.title),
        completed: Boolean(entry.completed),
        piiIncluded: false
      }))
    };
  }

  function collectOffCampusStudentDepartmentTelemetry() {
    if (!offCampusStudentDept || typeof offCampusStudentDept.getSnapshot !== "function") {
      return null;
    }
    const dSnap = offCampusStudentDept.getSnapshot();
    if (!dSnap || typeof dSnap !== "object") return null;

    const commList = Array.isArray(dSnap.communities) ? dSnap.communities : [];
    const bldgList = Array.isArray(dSnap.buildings) ? dSnap.buildings : [];

    return {
      departmentId: dSnap.departmentId || "OFF_CAMPUS_STUDENT_COMMUNITIES_DEPT",
      campusScope: dSnap.campusScope || "OFF_CAMPUS",
      communityCount: Number(dSnap.communityCount) || commList.length,
      buildingCount: Number(dSnap.buildingCount) || bldgList.length,
      totalSimUnitCapacity: Number(dSnap.totalSimUnitCapacity) || 0,
      totalSimOccupiedUnits: Number(dSnap.totalSimOccupiedUnits) || 0,
      piiIncluded: false,
      communities: commList.map((c) => ({
        id: c.id,
        name: c.name || c.id,
        departmentId: c.departmentId || "OFF_CAMPUS_STUDENT_COMMUNITIES_DEPT",
        campusScope: c.campusScope || "OFF_CAMPUS",
        x: Number(c.x) || 0,
        y: Number(c.y) || 0,
        z: Number(c.z) || 0,
        radius: Number(c.radius) || 14,
        biomeId: c.biomeId || "UNKNOWN_BIOME",
        buildingCount: Number(c.buildingCount) || (Array.isArray(c.buildingIds) ? c.buildingIds.length : 0),
        buildingIds: Array.isArray(c.buildingIds) ? [...c.buildingIds] : [],
        piiIncluded: false
      })),
      buildings: bldgList.map((b) => ({
        id: b.id,
        name: b.name || b.id,
        communityId: b.communityId || null,
        departmentId: b.departmentId || "OFF_CAMPUS_STUDENT_COMMUNITIES_DEPT",
        campusScope: b.campusScope || "OFF_CAMPUS",
        kind: b.kind || "OFF_CAMPUS_STUDENT_BUILDING",
        buildingType: b.buildingType || "STUDENT_RESIDENCE_HALL",
        pos: b.pos
          ? {
              x: Number(b.pos.x) || 0,
              y: Number(b.pos.y) || 0,
              z: Number(b.pos.z) || 0
            }
          : null,
        yawRad: Number(b.yawRad) || 0,
        simUnitCapacity: Number(b.simUnitCapacity) || 0,
        simOccupiedUnits: Number(b.simOccupiedUnits) || 0,
        status: b.status || "ACTIVE_SIM",
        piiIncluded: false
      }))
    };
  }

  function collectSmartCityLandscapeTelemetry() {
    if (!smartCityLandscape || typeof smartCityLandscape.getSnapshot !== "function") {
      return null;
    }
    const scSnap = smartCityLandscape.getSnapshot();
    if (!scSnap || typeof scSnap !== "object") return null;

    const bldgs = Array.isArray(scSnap.smartBuildings) ? scSnap.smartBuildings : [];
    const xroads = Array.isArray(scSnap.intersections) ? scSnap.intersections : [];
    const hwys = Array.isArray(scSnap.highways) ? scSnap.highways : [];
    const portals = Array.isArray(scSnap.tunnelPortals) ? scSnap.tunnelPortals : [];
    const conns = Array.isArray(scSnap.tunnelConnections) ? scSnap.tunnelConnections : [];

    return {
      landscapeStyle: scSnap.landscapeStyle || "SMART_CITY_HIGHWAYS_4WAY_TUNNELS",
      smartBuildingCount: Number(scSnap.smartBuildingCount) || bldgs.length,
      intersectionCount: Number(scSnap.intersectionCount) || xroads.length,
      highwayCount: Number(scSnap.highwayCount) || hwys.length,
      tunnelPortalCount: Number(scSnap.tunnelPortalCount) || portals.length,
      tunnelConnectionCount: Number(scSnap.tunnelConnectionCount) || conns.length,
      linkedTunnelFleetMachines: Number(scSnap.linkedTunnelFleetMachines) || 0,
      linkedRoadTunnelLinks: Number(scSnap.linkedRoadTunnelLinks) || 0,
      piiIncluded: false,
      smartBuildings: bldgs.map((b) => ({ ...b, pos: b.pos ? { ...b.pos } : null, piiIncluded: false })),
      intersections: xroads.map((x) => ({
        ...x,
        pos: x.pos ? { ...x.pos } : null,
        approaches: Array.isArray(x.approaches) ? [...x.approaches] : [],
        piiIncluded: false
      })),
      highways: hwys.map((h) => ({ ...h, pos: h.pos ? { ...h.pos } : null, piiIncluded: false })),
      tunnelPortals: portals.map((p) => ({
        ...p,
        pos: p.pos ? { ...p.pos } : null,
        targetPos: p.targetPos ? { ...p.targetPos } : null,
        piiIncluded: false
      })),
      tunnelConnections: conns.map((c) => ({
        ...c,
        portalIds: Array.isArray(c.portalIds) ? [...c.portalIds] : [],
        entryPos: c.entryPos ? { ...c.entryPos } : null,
        borePos: c.borePos ? { ...c.borePos } : null,
        exitBorePos: c.exitBorePos ? { ...c.exitBorePos } : null,
        piiIncluded: false
      }))
    };
  }

  function collectBuildingGridSystemsTelemetry() {
    if (!buildingGridSystems || typeof buildingGridSystems.getSnapshot !== "function") {
      return null;
    }
    const gSnap = buildingGridSystems.getSnapshot();
    if (!gSnap || typeof gSnap !== "object") return null;

    const bldgs = Array.isArray(gSnap.buildings) ? gSnap.buildings : [];
    const inv = Array.isArray(gSnap.virtualInventory) ? gSnap.virtualInventory : [];

    return {
      readOnlyInventory: Boolean(gSnap.readOnlyInventory ?? true),
      connectedBuildingCount: Number(gSnap.connectedBuildingCount) || bldgs.length,
      gridConnectedCount: Number(gSnap.gridConnectedCount) || 0,
      lightingActiveCount: Number(gSnap.lightingActiveCount) || 0,
      smartTvPoweredCount: Number(gSnap.smartTvPoweredCount) || 0,
      totalDrawKwSim: Number((Number(gSnap.totalDrawKwSim) || 0).toFixed(2)),
      virtualInventoryItemCount: Number(gSnap.virtualInventoryItemCount) || inv.length,
      totalVirtualUnitsSim: Number(gSnap.totalVirtualUnitsSim) || 0,
      canGeneratePropulsionEnergy: false,
      piiIncluded: false,
      buildings: bldgs.map((b) => ({
        ...b,
        pos: b.pos ? { ...b.pos } : null,
        canGeneratePropulsionEnergy: false,
        piiIncluded: false
      })),
      virtualInventory: inv.map((item) => ({ ...item, readOnly: true, piiIncluded: false }))
    };
  }

  function collectEmptyLandIndustriesTelemetry() {
    if (!emptyLandIndustries || typeof emptyLandIndustries.getSnapshot !== "function") {
      return null;
    }
    const iSnap = emptyLandIndustries.getSnapshot();
    if (!iSnap || typeof iSnap !== "object") return null;

    const list = Array.isArray(iSnap.facilities) ? iSnap.facilities : [];

    return {
      facilityCount: Number(iSnap.facilityCount) || list.length,
      jockeyFacilityCount: Number(iSnap.jockeyFacilityCount) || 0,
      shipFacilityCount: Number(iSnap.shipFacilityCount) || 0,
      airbusFacilityCount: Number(iSnap.airbusFacilityCount) || 0,
      totalJockeyLaunches: Number(iSnap.totalJockeyLaunches) || 0,
      totalCompletedShips: Number(iSnap.totalCompletedShips) || 0,
      totalCompletedAirbuses: Number(iSnap.totalCompletedAirbuses) || 0,
      canGeneratePropulsionEnergy: false,
      piiIncluded: false,
      facilities: list.map((f) => ({
        ...f,
        pos: f.pos ? { ...f.pos } : null,
        jockeyCraft: f.jockeyCraft ? { ...f.jockeyCraft } : undefined,
        vesselBuild: f.vesselBuild ? { ...f.vesselBuild } : undefined,
        airbusBuild: f.airbusBuild ? { ...f.airbusBuild } : undefined,
        canGeneratePropulsionEnergy: false,
        piiIncluded: false
      }))
    };
  }

  function collectMarsDomeCropTelemetry() {
    if (!marsDomeCrops || typeof marsDomeCrops.getSnapshot !== "function") {
      return null;
    }
    const cSnap = marsDomeCrops.getSnapshot();
    if (!cSnap || typeof cSnap !== "object") return null;

    const beds = Array.isArray(cSnap.cropBeds) ? cSnap.cropBeds : [];

    return {
      cropBedCount: Number(cSnap.cropBedCount) || beds.length,
      totalHarvestCycles: Number(cSnap.totalHarvestCycles) || 0,
      totalYieldKgSim: Number((Number(cSnap.totalYieldKgSim) || 0).toFixed(2)),
      canGeneratePropulsionEnergy: false,
      piiIncluded: false,
      cropBeds: beds.map((b) => ({
        ...b,
        pos: b.pos ? { ...b.pos } : null,
        canGeneratePropulsionEnergy: false,
        piiIncluded: false
      }))
    };
  }

  function collectLauraMarsFlightTelemetry() {
    if (!lauraMarsFlightProject || typeof lauraMarsFlightProject.getSnapshot !== "function") {
      return null;
    }
    const lSnap = lauraMarsFlightProject.getSnapshot();
    if (!lSnap || typeof lSnap !== "object") return null;

    return {
      projectName: lSnap.projectName || "LAURA_MARS_FLIGHT_PROJECT",
      flightProjectId: lSnap.flightProjectId || "LAURA-MARS-01",
      pricingModel: lSnap.pricingModel || "PREMIUM_TIER_FREE_FOR_LEARNERS",
      premiumSuiteLabel: lSnap.premiumSuiteLabel || "QUEBEC_WORLD_V6_PREMIUM_SIM",
      learnerAccessFee: 0,
      learnerFreeAccess: Boolean(lSnap.learnerFreeAccess ?? true),
      flightState: lSnap.flightState || "PREFLIGHT_READY",
      flightProgress: Number(lSnap.flightProgress) || 0,
      rangeKmSim: Number(lSnap.rangeKmSim) || 0,
      altitudeKmSim: Number(lSnap.altitudeKmSim) || 0,
      completedMarsFlights: Number(lSnap.completedMarsFlights) || 0,
      activeViewerRole: lSnap.activeViewerRole || "LEARNER_FREE_SANDBOX",
      pos: lSnap.pos ? { ...lSnap.pos } : null,
      canGeneratePropulsionEnergy: false,
      piiIncluded: false
    };
  }

  function collectFiveStarInteriorTelemetry() {
    if (!fiveStarInteriors || typeof fiveStarInteriors.getSnapshot !== "function") {
      return null;
    }
    const fSnap = fiveStarInteriors.getSnapshot();
    if (!fSnap || typeof fSnap !== "object") return null;

    const suites = Array.isArray(fSnap.interiorSuites) ? fSnap.interiorSuites : [];

    return {
      interiorSuiteCount: Number(fSnap.interiorSuiteCount) || suites.length,
      allFiveStarDesigned: Boolean(
        fSnap.allFiveStarDesigned ?? (suites.length > 0 && suites.every((s) => Number(s.starRating) === 5))
      ),
      canGeneratePropulsionEnergy: false,
      piiIncluded: false,
      interiorSuites: suites.map((s) => ({
        ...s,
        starRating: 5,
        pos: s.pos ? { ...s.pos } : null,
        features: Array.isArray(s.features) ? [...s.features] : [],
        canGeneratePropulsionEnergy: false,
        piiIncluded: false
      }))
    };
  }

  function collectMarsRocketQuantumAirportTelemetry() {
    if (!marsRocketQuantumAirport || typeof marsRocketQuantumAirport.getSnapshot !== "function") {
      return null;
    }
    const qSnap = marsRocketQuantumAirport.getSnapshot();
    if (!qSnap || typeof qSnap !== "object") return null;

    const players = Array.isArray(qSnap.players) ? qSnap.players : [];

    return {
      portalId: qSnap.portalId || "MRQA-QUANTUM-PORTAL-01",
      portalName: qSnap.portalName || "Mars Rocket Quantum Airport",
      roomId: qSnap.roomId || "QW-V6-MRQA-QUANTUM-SYNC-ROOM",
      exclusiveMeetingPortal: Boolean(qSnap.exclusiveMeetingPortal ?? true),
      originPortalAgnostic: Boolean(qSnap.originPortalAgnostic ?? true),
      profileAgnostic: Boolean(qSnap.profileAgnostic ?? true),
      ticketRequired: Boolean(qSnap.ticketRequired ?? true),
      ticketTier: qSnap.ticketTier || "PREMIUM_TICKET",
      ticketPriceLabel: qSnap.ticketPriceLabel || "PREMIUM_TICKET",
      portalPos: qSnap.portalPos ? { ...qSnap.portalPos } : null,
      issuedPremiumTicketCount: Number(qSnap.issuedPremiumTicketCount) || 0,
      syncedPlayerCount: Number(qSnap.syncedPlayerCount) || 0,
      ticketHoldCount: Number(qSnap.ticketHoldCount) || 0,
      canGeneratePropulsionEnergy: false,
      piiIncluded: false,
      players: players.map((p) => ({
        ...p,
        pos: p.pos ? { ...p.pos } : null,
        canGeneratePropulsionEnergy: false,
        piiIncluded: false
      }))
    };
  }

  function collectQuantumAirportIslandTransitTelemetry() {
    if (
      !quantumAirportToTenIslandTransit ||
      typeof quantumAirportToTenIslandTransit.getSnapshot !== "function"
    ) {
      return null;
    }
    const tSnap = quantumAirportToTenIslandTransit.getSnapshot();
    if (!tSnap || typeof tSnap !== "object") return null;

    const list = Array.isArray(tSnap.transfers) ? tSnap.transfers : [];

    return {
      sourcePortalId: tSnap.sourcePortalId || "MRQA-QUANTUM-PORTAL-01",
      targetIslandRange: tSnap.targetIslandRange || "ISL-01..ISL-10",
      jupiterLearnerFreeTravel: Boolean(tSnap.jupiterLearnerFreeTravel ?? true),
      jupiterLearnerFee: 0,
      activeTransferCount: Number(tSnap.activeTransferCount) || list.length,
      jupiterFreeTransferCount: Number(tSnap.jupiterFreeTransferCount) || 0,
      completedIslandTrips: Number(tSnap.completedIslandTrips) || 0,
      canGeneratePropulsionEnergy: false,
      piiIncluded: false,
      transfers: list.map((t) => ({
        ...t,
        originPos: t.originPos ? { ...t.originPos } : null,
        destPos: t.destPos ? { ...t.destPos } : null,
        currentPos: t.currentPos ? { ...t.currentPos } : null,
        canGeneratePropulsionEnergy: false,
        piiIncluded: false
      }))
    };
  }

  function collectExoplanetSevenSlotTelemetry() {
    if (!exoplanetSevenSlotSim || typeof exoplanetSevenSlotSim.getSnapshot !== "function") {
      return null;
    }
    const eSnap = exoplanetSevenSlotSim.getSnapshot();
    if (!eSnap || typeof eSnap !== "object") return null;

    const slots = Array.isArray(eSnap.slots) ? eSnap.slots : [];
    const placed = Array.isArray(eSnap.placedStructures) ? eSnap.placedStructures : [];

    return {
      realWorldInterstellarTravelPossible: false,
      realWorldExoplanetBuildingPossible: false,
      activeSlotId: eSnap.activeSlotId || "EXO-7-05",
      activeSlot: eSnap.activeSlot ? { ...eSnap.activeSlot } : null,
      slots: slots.map((s) => ({ ...s })),
      placedStructureCount: Number(eSnap.placedStructureCount) || placed.length,
      placedStructures: placed.map((b) => ({ ...b, pos: b.pos ? { ...b.pos } : null, piiIncluded: false })),
      canGeneratePropulsionEnergy: false,
      piiIncluded: false
    };
  }

  function collectMilkyWayExplorationTelemetry() {
    if (!milkyWaySimExplorer || typeof milkyWaySimExplorer.getSnapshot !== "function") {
      return null;
    }
    const mwSnap = milkyWaySimExplorer.getSnapshot();
    if (!mwSnap || typeof mwSnap !== "object") return null;

    const waypoints = Array.isArray(mwSnap.waypoints) ? mwSnap.waypoints : [];

    return {
      galaxyName: mwSnap.galaxyName || "MILKY_WAY",
      crewedGalacticTravelPossible: false,
      simulatedObservationOnly: true,
      activeWaypointId: mwSnap.activeWaypointId || "MW-WP-01",
      activeWaypoint: mwSnap.activeWaypoint ? { ...mwSnap.activeWaypoint } : null,
      scanProgressSim: Number(mwSnap.scanProgressSim) || 0,
      waypoints: waypoints.map((w) => ({ ...w })),
      canGeneratePropulsionEnergy: false,
      piiIncluded: false
    };
  }

  function collectMarsSea54ArchipelagoTelemetry() {
    if (!marsSeaArchipelago || typeof marsSeaArchipelago.getSnapshot !== "function") {
      return null;
    }
    const sSnap = marsSeaArchipelago.getSnapshot();
    if (!sSnap || typeof sSnap !== "object") return null;

    const nickSnap =
      af54Nicknames && typeof af54Nicknames.getSnapshot === "function"
        ? af54Nicknames.getSnapshot()
        : null;
    const nickMap = new Map(
      (Array.isArray(nickSnap?.nicknames) ? nickSnap.nicknames : []).map((n) => [
        n.islandId,
        n.originalNickname
      ])
    );

    const islands = Array.isArray(sSnap.islands) ? sSnap.islands : [];
    const corridors = Array.isArray(sSnap.subseaBoringCorridors) ? sSnap.subseaBoringCorridors : [];

    return {
      archipelagoId: sSnap.archipelagoId || "ZA-MARS-54-SEA-ARCHIPELAGO",
      islandCount: Number(sSnap.islandCount) || islands.length,
      seaLevelY: Number(sSnap.seaLevelY ?? -1.6),
      subseaBoreY: Number(sSnap.subseaBoreY ?? -4.5),
      minSeaGapClearanceSim: Number(sSnap.minSeaGapClearanceSim ?? 14),
      marsDesignIdenticalAcrossAllIslands: Boolean(sSnap.marsDesignIdenticalAcrossAllIslands ?? true),
      usesRealCountryNames: false,
      anonymousSectorNamingOnly: true,
      subseaBoringCorridorCount: Number(sSnap.subseaBoringCorridorCount) || corridors.length,
      subseaBoringCorridors: corridors.map((c) => ({
        ...c,
        fromPos: c.fromPos ? { ...c.fromPos } : null,
        toPos: c.toPos ? { ...c.toPos } : null,
        piiIncluded: false
      })),
      islands: islands.map((isl, idx) => {
        const code = String(idx + 1).padStart(2, "0");
        const id = isl.islandId || `AF-ISL-${code}`;
        return {
          ...isl,
          islandId: id,
          originalNickname: nickMap.get(id) || `Sector Island ${code}`,
          usesRealCountryNames: false,
          piiIncluded: false
        };
      }),
      canGeneratePropulsionEnergy: false,
      piiIncluded: false
    };
  }

  function collectSubseaBoringMachineTelemetry() {
    if (!subseaBoringRouter || typeof subseaBoringRouter.getSnapshot !== "function") {
      return null;
    }
    const tbmSnap = subseaBoringRouter.getSnapshot();
    if (!tbmSnap || typeof tbmSnap !== "object") return null;

    const machines = Array.isArray(tbmSnap.machines) ? tbmSnap.machines : [];

    return {
      archipelagoId: tbmSnap.archipelagoId || "ZA-MARS-54-SEA-ARCHIPELAGO",
      seaLevelY: Number(tbmSnap.seaLevelY ?? -1.6),
      machineCount: Number(tbmSnap.machineCount) || machines.length,
      activeSubseaCount: Number(tbmSnap.activeSubseaCount) || 0,
      completedSubseaBores: Number(tbmSnap.completedSubseaBores) || 0,
      allSubseaVerified: Boolean(tbmSnap.allSubseaVerified ?? true),
      machines: machines.map((m) => ({
        ...m,
        startPos: m.startPos ? { ...m.startPos } : null,
        endPos: m.endPos ? { ...m.endPos } : null,
        currentPos: m.currentPos ? { ...m.currentPos } : null,
        canGeneratePropulsionEnergy: false,
        piiIncluded: false
      })),
      canGeneratePropulsionEnergy: false,
      piiIncluded: false
    };
  }

  function collectMultiDeviceHubTelemetry() {
    if (!multiDeviceConsoleHub || typeof multiDeviceConsoleHub.getSnapshot !== "function") {
      return null;
    }
    const hSnap = multiDeviceConsoleHub.getSnapshot();
    if (!hSnap || typeof hSnap !== "object") return null;

    const suites = Array.isArray(hSnap.islandDeviceSuites) ? hSnap.islandDeviceSuites : [];

    return {
      hubId: hSnap.hubId || "QW-V6-MULTI-DEVICE-HUB-01",
      deviceCategories: Array.isArray(hSnap.deviceCategories)
        ? [...hSnap.deviceCategories]
        : ["SMART_TV", "CELLPHONE", "LAPTOP", "TABLET", "GAMING_CONSOLE"],
      devicesPerIsland: Number(hSnap.devicesPerIsland) || 5,
      islandSuiteCount: Number(hSnap.islandSuiteCount) || suites.length,
      linkedFiveStarSuiteCount: Number(hSnap.linkedFiveStarSuiteCount) || 0,
      totalDevicesProvisioned: Number(hSnap.totalDevicesProvisioned) || 0,
      totalPowerDrawKwSim: Number(hSnap.totalPowerDrawKwSim) || 0,
      activeIslandId: hSnap.activeIslandId || "AF-ISL-01",
      activeDeviceType: hSnap.activeDeviceType || "SMART_TV",
      activeChannelSim: hSnap.activeChannelSim || "YouTube",
      jupiterLearnerFreeAccess: true,
      jupiterLearnerAccessFee: 0,
      usesRealCountryNames: false,
      readOnlyInventory: true,
      islandDeviceSuites: suites.map((s) => ({
        ...s,
        pos: s.pos ? { ...s.pos } : null,
        devices: Array.isArray(s.devices) ? s.devices.map((d) => ({ ...d })) : [],
        piiIncluded: false
      })),
      canGeneratePropulsionEnergy: false,
      piiIncluded: false
    };
  }

  function collectInternalDeviceTelemetry() {
    if (!internalDeviceHardwareSuite || typeof internalDeviceHardwareSuite.getSnapshot !== "function") {
      return null;
    }
    const iSnap = internalDeviceHardwareSuite.getSnapshot();
    if (!iSnap || typeof iSnap !== "object") return null;

    const devices = Array.isArray(iSnap.devices) ? iSnap.devices : [];

    return {
      suiteId: iSnap.suiteId || "QW-V6-INTERNAL-HARDWARE-SUITE-01",
      focusedDeviceType: iSnap.focusedDeviceType || "SMART_TV",
      deviceCount: Number(iSnap.deviceCount) || devices.length,
      totalPowerDrawKwSim: Number(iSnap.totalPowerDrawKwSim) || 0,
      devices: devices.map((d) => ({
        ...d,
        channels: Array.isArray(d.channels) ? [...d.channels] : [],
        canGeneratePropulsionEnergy: false,
        piiIncluded: false
      })),
      canGeneratePropulsionEnergy: false,
      piiIncluded: false
    };
  }

  function collectWorldCommsTelemetry() {
    if (!worldComms || typeof worldComms.getSnapshot !== "function") {
      return null;
    }
    const cSnap = worldComms.getSnapshot();
    if (!cSnap || typeof cSnap !== "object") return null;

    const msgs = Array.isArray(cSnap.recentMessages) ? cSnap.recentMessages : [];

    return {
      commsId: cSnap.commsId || "QW-V6-WORLD-COMMS-01",
      baseHttpUrl: cSnap.baseHttpUrl || null,
      wsUrl: cSnap.wsUrl || null,
      roomId: cSnap.roomId || "QW-V6-MRQA-QUANTUM-SYNC-ROOM",
      clientId: cSnap.clientId || null,
      deviceType: cSnap.deviceType || "LAPTOP",
      islandId: cSnap.islandId || "AF-ISL-01",
      roleCode: cSnap.roleCode || "FOUNDER_ARCHITECT_SIM",
      connectionState: cSnap.connectionState || "DISCONNECTED",
      connectedClients: Number(cSnap.connectedClients) || 0,
      recentMessageCount: Number(cSnap.recentMessageCount) || msgs.length,
      recentMessages: msgs.map((m) => ({ ...m, piiIncluded: false })),
      canGeneratePropulsionEnergy: false,
      piiIncluded: false
    };
  }

  function buildGatewaySnapshot() {
    const corridorInfo = collectActiveCorridors();
    const roverInfo = collectVeh01To04Reassignments();
    const islandInfo = collectIslandsAndBuildings();
    const boatInfo = collectBoats();
    const miningSurveyInfo = collectMiningAndSurveyorReports();
    const explorerTelemetry = collectExplorerTelemetry();
    const learnerGpsFlightTelemetry = collectLearnerGpsFlightTelemetry();
    const medBioTelemetry = collectMedBioTelemetry();
    const battery29MegaFactoryTelemetry = collectBattery29MegaFactoryTelemetry();
    const tenIslandNetworkTelemetry = collectTenIslandNetworkTelemetry();
    const islandUniversityBuildingsTelemetry = collectIslandUniversityBuildingsTelemetry();
    const islandZoningTelemetry = collectIslandZoningTelemetry();
    const learnerChecklistTelemetry = collectLearnerChecklistTelemetry();
    const offCampusStudentDepartmentTelemetry = collectOffCampusStudentDepartmentTelemetry();
    const smartCityLandscapeTelemetry = collectSmartCityLandscapeTelemetry();
    const buildingGridSystemsTelemetry = collectBuildingGridSystemsTelemetry();
    const emptyLandIndustriesTelemetry = collectEmptyLandIndustriesTelemetry();
    const marsDomeCropTelemetry = collectMarsDomeCropTelemetry();
    const lauraMarsFlightTelemetry = collectLauraMarsFlightTelemetry();
    const fiveStarInteriorTelemetry = collectFiveStarInteriorTelemetry();
    const marsRocketQuantumAirportTelemetry = collectMarsRocketQuantumAirportTelemetry();
    const quantumAirportIslandTransitTelemetry = collectQuantumAirportIslandTransitTelemetry();
    const exoplanetSevenSlotTelemetry = collectExoplanetSevenSlotTelemetry();
    const milkyWayExplorationTelemetry = collectMilkyWayExplorationTelemetry();
    const marsSea54ArchipelagoTelemetry = collectMarsSea54ArchipelagoTelemetry();
    const subseaBoringMachineTelemetry = collectSubseaBoringMachineTelemetry();
    const multiDeviceHubTelemetry = collectMultiDeviceHubTelemetry();
    const internalDeviceTelemetry = collectInternalDeviceTelemetry();
    const worldCommsTelemetry = collectWorldCommsTelemetry();
    const fleetSnap =
      tunnelFleet && typeof tunnelFleet.getSnapshot === "function"
        ? tunnelFleet.getSnapshot()
        : null;

    return {
      ...simMeta,
      syncedAtIso: new Date().toISOString(),
      explorerTelemetry,
      learnerGpsFlightTelemetry,
      medBioTelemetry,
      battery29MegaFactoryTelemetry,
      tenIslandNetworkTelemetry,
      islandUniversityBuildingsTelemetry,
      islandZoningTelemetry,
      learnerChecklistTelemetry,
      offCampusStudentDepartmentTelemetry,
      smartCityLandscapeTelemetry,
      buildingGridSystemsTelemetry,
      emptyLandIndustriesTelemetry,
      marsDomeCropTelemetry,
      lauraMarsFlightTelemetry,
      fiveStarInteriorTelemetry,
      marsRocketQuantumAirportTelemetry,
      quantumAirportIslandTransitTelemetry,
      exoplanetSevenSlotTelemetry,
      milkyWayExplorationTelemetry,
      marsSea54ArchipelagoTelemetry,
      subseaBoringMachineTelemetry,
      multiDeviceHubTelemetry,
      internalDeviceTelemetry,
      worldCommsTelemetry,
      activeCorridors: corridorInfo.corridors,
      activeCorridorCount: corridorInfo.corridorCount,
      veh01To04Reassignments: {
        totalReassignments: roverInfo.totalReassignments,
        activeCorridorIds: roverInfo.activeCorridorIds,
        vehicles: roverInfo.vehicles
      },
      islandsAndBuildings: {
        islandCount: islandInfo.islandCount,
        buildingCount: islandInfo.buildingCount,
        islands: islandInfo.islands,
        buildings: islandInfo.buildings
      },
      boats: boatInfo.boats,
      boatCount: boatInfo.boatCount,
      miningAndSurveyReports: miningSurveyInfo,
      tunnelFleetSummary: fleetSnap
        ? {
            machineCount: fleetSnap.machineCount ?? (fleetSnap.machines?.length || 0),
            machines: (fleetSnap.machines || []).map((m) => ({
              id: m.id,
              aiName: m.aiName,
              state: m.state,
              progress: m.progress,
              fromIslandId: m.fromIslandId,
              toIslandId: m.toIslandId
            }))
          }
        : null
    };
  }

  async function pushSnapshotToGateway(customUrl = null) {
    const targetUrl = customUrl || gatewayUrl;
    const snapshot = buildGatewaySnapshot();

    if (typeof fetch !== "function") {
      return { ok: false, reason: "FETCH_UNAVAILABLE", snapshot };
    }

    try {
      const res = await fetch(targetUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(snapshot)
      });
      return { ok: res.ok, status: res.status, snapshot };
    } catch (err) {
      return {
        ok: false,
        reason: "GATEWAY_UNREACHABLE",
        error: String(err?.message || err),
        snapshot
      };
    }
  }

  return {
    collectActiveCorridors,
    collectVeh01To04Reassignments,
    collectIslandsAndBuildings,
    collectBoats,
    collectMiningAndSurveyorReports,
    collectExplorerTelemetry,
    collectLearnerGpsFlightTelemetry,
    collectMedBioTelemetry,
    collectBattery29MegaFactoryTelemetry,
    collectTenIslandNetworkTelemetry,
    collectIslandUniversityBuildingsTelemetry,
    collectIslandZoningTelemetry,
    collectLearnerChecklistTelemetry,
    collectOffCampusStudentDepartmentTelemetry,
    collectSmartCityLandscapeTelemetry,
    collectBuildingGridSystemsTelemetry,
    collectEmptyLandIndustriesTelemetry,
    collectMarsDomeCropTelemetry,
    collectLauraMarsFlightTelemetry,
    collectFiveStarInteriorTelemetry,
    collectMarsRocketQuantumAirportTelemetry,
    collectQuantumAirportIslandTransitTelemetry,
    collectExoplanetSevenSlotTelemetry,
    collectMilkyWayExplorationTelemetry,
    collectMarsSea54ArchipelagoTelemetry,
    collectSubseaBoringMachineTelemetry,
    collectMultiDeviceHubTelemetry,
    collectInternalDeviceTelemetry,
    collectWorldCommsTelemetry,
    buildGatewaySnapshot,
    pushSnapshotToGateway
  };
}
  }
}