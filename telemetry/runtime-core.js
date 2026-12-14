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

export const TELEMETRY_CONFIG = Object.freeze({
  GATEWAY_URL: "http://127.0.0.1:8787/telemetry",
  GATEWAY_TIMEOUT_MS: 900,
  FALLBACK_MODE: "LOCAL_FALLBACK",
  FNV_OFFSET_BASIS: 0x811c9dc5,
  FNV_PRIME: 0x01000193,
  STORAGE_KEY: "qw_v6_audit_chain_v1"
});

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

export function fnv1a32Hex(input, seedHex = "811c9dc5") {
  const bytes = new TextEncoder().encode(String(input));
  let hash = parseInt(seedHex, 16) >>> 0;
  for (let i = 0; i < bytes.length; i++) {
    hash ^= bytes[i];
    hash = Math.imul(hash, TELEMETRY_CONFIG.FNV_PRIME) >>> 0;
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

export function getLaunchContext(search = window.location.search) {
  const params = new URLSearchParams(search);
  const zoneParam = (params.get("zone") || "jozi").toLowerCase();
  const validZone = ZONES.some((z) => z.id === zoneParam) ? zoneParam : "jozi";
  const personaParam = (params.get("persona") || "founder").toLowerCase();
  const persona = personaParam === "jupiter" ? "jupiter" : "founder";
  return {
    qr: params.get("qr") || "QW-V6-MASTER",
    zone: validZone,
    persona,
    surface: params.get("surface") || "web-3d",
    demo_mode: "non-settlement",
    guardrails: GOVERNANCE_FLAGS
  };
}

export class TelemetryAuditEngine {
  constructor() {
    this.entries = this._loadInitial();
    this.transport = TELEMETRY_CONFIG.FALLBACK_MODE;
    this.wifiSignal = "98% · Supercomputer Indoor WiFi (Simulated)";
  }

  _loadInitial() {
    try {
      const raw = sessionStorage.getItem(TELEMETRY_CONFIG.STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    const genesisPayload = JSON.stringify({
      seq: 0,
      event: "BOOT_NON_SETTLEMENT_DEMO",
      version: GOVERNANCE_FLAGS.VERSION,
      prevHash: "00000000"
    });
    const hash = fnv1a32Hex(genesisPayload, "811c9dc5");
    return [{
      seq: 0,
      ts: new Date().toISOString(),
      event: "BOOT_NON_SETTLEMENT_DEMO",
      detail: "Guardrails locked: DISABLED_NON_SETTLEMENT=true, live_release=false",
      prevHash: "00000000",
      hash
    }];
  }

  _persist() {
    try {
      sessionStorage.setItem(TELEMETRY_CONFIG.STORAGE_KEY, JSON.stringify(this.entries.slice(-120)));
    } catch (_) {}
  }

  async record(event, detail = "") {
    const prev = this.entries[this.entries.length - 1];
    const seq = prev ? prev.seq + 1 : 1;
    const prevHash = prev ? prev.hash : "811c9dc5";
    const ts = new Date().toISOString();
    const recordBody = JSON.stringify({ seq, ts, event, detail, prevHash });
    const hash = fnv1a32Hex(recordBody, prevHash);

    const entry = { seq, ts, event, detail, prevHash, hash };
    this.entries.push(entry);
    this._persist();

    // Attempt :8787 gateway with fast timeout; always fall back cleanly to LOCAL_FALLBACK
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

    return entry;
  }
}