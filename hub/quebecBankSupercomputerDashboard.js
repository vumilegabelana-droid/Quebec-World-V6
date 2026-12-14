export const QUEBEC_BANK_GUARDRAILS = Object.freeze({
  entityRef: "K2026244798",
  regNumber: "2026/244798/07",
  csdNumber: "MAAA1704550",
  releaseVersion: "v6.0.0-demo1",
  DISABLED_NON_SETTLEMENT: true,
  SETTLEMENT_REMOVED: true,
  operating_demo: true,
  live_release: false
});

function chainFnv1a32(input, prevHashHex = "811c9dc5") {
  let hash = Number.parseInt(prevHashHex, 16) >>> 0;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, "0");
}

export class QuebecBankSupercomputerController {
  constructor({ gatewayUrl = "http://127.0.0.1:8787/api/telemetry/stream", onUpdate } = {}) {
    this.gatewayUrl = gatewayUrl;
    this.onUpdate = onUpdate || null;
    this.streamMode = "LOCAL_FALLBACK";
    this.lastProvenance = "LOCAL_SANDBOX";
    this.lastFrameAt = null;
    this.tick = 0;
    this.frequencyHz = 50.0;
    this.solarFactor = 1.0;
    this.v2gExportEnabled = true;
    this.computeLoadKw = 120;
    this.auditLog = [];
    this._pollTimer = null;
  }

  _appendAudit(eventType, details) {
    const prevHash =
      this.auditLog.length > 0 ? this.auditLog[this.auditLog.length - 1].hash : "811c9dc5";
    const seq = this.auditLog.length + 1;
    const payload = {
      ...details,
      DISABLED_NON_SETTLEMENT: true,
      SETTLEMENT_REMOVED: true,
      operating_demo: true,
      live_release: false
    };
    const hash = chainFnv1a32(JSON.stringify({ seq, prevHash, eventType, payload }), prevHash);
    const entry = {
      seq,
      timestampIso: new Date().toISOString(),
      entityRef: QUEBEC_BANK_GUARDRAILS.entityRef,
      eventType,
      prevHash,
      hash,
      payload
    };
    this.auditLog.push(entry);
    return entry;
  }

  stepSimulation({ provenance = "LOCAL_SANDBOX", solarFactor, v2gExportEnabled, computeLoadKw } = {}) {
    if (typeof solarFactor === "number") this.solarFactor = Math.max(0.2, Math.min(2.5, solarFactor));
    if (typeof v2gExportEnabled === "boolean") this.v2gExportEnabled = v2gExportEnabled;
    if (typeof computeLoadKw === "number") this.computeLoadKw = Math.max(0, Math.min(1000, computeLoadKw));

    this.tick += 1;
    this.lastProvenance = provenance;
    this.lastFrameAt = new Date().toISOString();

    const wave = 0.8 + 0.25 * Math.sin(this.tick * 0.7);
    const generationKw = Math.round((540 * this.solarFactor * wave) + (360 * 0.75));
    const v2gSupportKw = this.v2gExportEnabled ? 290 : 0;
    const totalLoadKw = Math.round(420 + 215 + 170 + 195 + this.computeLoadKw);
    const netBalanceKw = generationKw + v2gSupportKw - totalLoadKw;

    this.frequencyHz = Number(
      Math.max(49.5, Math.min(50.5, 50.0 + netBalanceKw / 4200)).toFixed(2)
    );

    const state = {
      guardrails: QUEBEC_BANK_GUARDRAILS,
      streamMode: this.streamMode,
      provenance: this.lastProvenance,
      lastFrameAt: this.lastFrameAt,
      tick: this.tick,
      solarFactor: this.solarFactor,
      v2gExportEnabled: this.v2gExportEnabled,
      computeLoadKw: this.computeLoadKw,
      generationKw,
      v2gSupportKw,
      totalLoadKw,
      netBalanceKw,
      frequencyHz: this.frequencyHz,
      latestAudit: this._appendAudit("SUPERCOMPUTER_BANK_TICK", {
        tick: this.tick,
        provenance: this.lastProvenance,
        netBalanceKw,
        frequencyHz: this.frequencyHz
      })
    };

    if (typeof this.onUpdate === "function") {
      this.onUpdate(state);
    }
    return state;
  }

  async connectGateway({ intervalMs = 4000 } = {}) {
    this.stopGateway();
    this.streamMode = "CONNECTING";
    this.stepSimulation({ provenance: "GATEWAY_CONNECTING" });

    const pollOnce = async () => {
      try {
        const res = await fetch(this.gatewayUrl, { cache: "no-store" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const pkt = await res.json();
        this.streamMode = "LIVE_GATEWAY";
        this.stepSimulation({
          provenance: "SUPERCOMPUTER_LIVE",
          solarFactor: typeof pkt.solarFactor === "number" ? pkt.solarFactor : this.solarFactor,
          v2gExportEnabled:
            typeof pkt.v2gExportEnabled === "boolean" ? pkt.v2gExportEnabled : this.v2gExportEnabled,
          computeLoadKw: typeof pkt.computeLoadKw === "number" ? pkt.computeLoadKw : this.computeLoadKw
        });
      } catch (_err) {
        this.streamMode = "LOCAL_FALLBACK";
        this.stepSimulation({ provenance: "LOCAL_FALLBACK" });
      }
    };

    await pollOnce();
    this._pollTimer = setInterval(pollOnce, intervalMs);
  }

  stopGateway() {
    if (this._pollTimer) {
      clearInterval(this._pollTimer);
      this._pollTimer = null;
    }
    this.streamMode = "LOCAL_FALLBACK";
  }
}