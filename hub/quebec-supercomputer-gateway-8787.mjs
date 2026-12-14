import http from "node:http";

const PORT = Number.parseInt(process.env.GATEWAY_PORT || "8787", 10);
const HOST = process.env.GATEWAY_HOST || "0.0.0.0";
const GATEWAY_VERSION = "034.1";
const STALE_TIMEOUT_MS = Number.parseInt(process.env.SUPERCOMPUTER_STALE_MS || "8000", 10);
const TICK_INTERVAL_MS = Number.parseInt(process.env.TELEMETRY_TICK_MS || "2000", 10);
const AUTH_TOKEN = process.env.GATEWAY_AUTH_TOKEN || "";

const GUARDRAILS = Object.freeze({
  entityRef: "K2026244798",
  regNumber: "2026/244798/07",
  csdNumber: "MAAA1704550",
  standardBankRef: "C-0030987139",
  tiaRef: "1-44436",
  sasriaRef: "CAS-79096-G9X1T0",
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

function clampNum(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

class QuebecSupercomputerGateway {
  constructor() {
    this.tickSeq = 0;
    this.lastUpstreamAtMs = 0;
    this.lastUpstreamError = "NO_UPSTREAM_PUSH_YET";
    this.latestUpstreamPayload = null;
    this.auditChain = [];
    this.sseClients = new Set();
    this.latestFrame = null;

    this._appendAudit("GATEWAY_BOOT", {
      gatewayVersion: GATEWAY_VERSION,
      port: PORT,
      staleTimeoutMs: STALE_TIMEOUT_MS
    });

    this.buildFrame();
  }

  _appendAudit(eventType, details) {
    const prevHash =
      this.auditChain.length > 0
        ? this.auditChain[this.auditChain.length - 1].hash
        : "811c9dc5";
    const seq = this.auditChain.length + 1;
    const payload = {
      ...details,
      DISABLED_NON_SETTLEMENT: true,
      SETTLEMENT_REMOVED: true,
      operating_demo: true,
      live_release: false
    };
    const hash = chainFnv1a32(
      JSON.stringify({ seq, prevHash, eventType, payload }),
      prevHash
    );
    const entry = {
      seq,
      timestampIso: new Date().toISOString(),
      entityRef: GUARDRAILS.entityRef,
      eventType,
      prevHash,
      hash,
      payload
    };
    this.auditChain.push(entry);
    if (this.auditChain.length > 500) {
      this.auditChain.shift();
    }
    return entry;
  }

  ingestUpstreamFrame(rawBody) {
    if (!rawBody || typeof rawBody !== "object") {
      this.lastUpstreamError = "INVALID_JSON_PAYLOAD";
      throw new Error("Telemetry payload must be a JSON object.");
    }

    const nowMs = Date.now();
    this.lastUpstreamAtMs = nowMs;
    this.lastUpstreamError = null;
    this.latestUpstreamPayload = {
      solarFactor: clampNum(rawBody.solarFactor ?? rawBody.grid?.solarFactor, 0.1, 2.5, 1.0),
      v2gExportEnabled:
        typeof (rawBody.v2gExportEnabled ?? rawBody.grid?.v2gExportEnabled) === "boolean"
          ? Boolean(rawBody.v2gExportEnabled ?? rawBody.grid?.v2gExportEnabled)
          : true,
      computeLoadKw: clampNum(
        rawBody.computeLoadKw ?? rawBody.supercomputer?.computeLoadKw,
        0,
        1500,
        120
      ),
      externalFrequencyHz: clampNum(
        rawBody.externalFrequencyHz ?? rawBody.grid?.externalFrequencyHz,
        49.0,
        51.0,
        50.0
      ),
      rdTrackId:
        typeof rawBody.rdTrackId === "string" && rawBody.rdTrackId.trim()
          ? rawBody.rdTrackId.trim()
          : "QW-V6-RD11",
      clusterJobId:
        typeof rawBody.clusterJobId === "string" && rawBody.clusterJobId.trim()
          ? rawBody.clusterJobId.trim()
          : "HPC-SIM-BATCH",
      ecoMetrics: {
        riverGuardAlertLevel: clampNum(rawBody.ecoMetrics?.riverGuardAlertLevel, 0, 10, 1),
        oceanSortRecoveryPct: clampNum(rawBody.ecoMetrics?.oceanSortRecoveryPct, 0, 100, 74)
      }
    };

    this._appendAudit("SUPERCOMPUTER_UPSTREAM_INGEST", {
      rdTrackId: this.latestUpstreamPayload.rdTrackId,
      clusterJobId: this.latestUpstreamPayload.clusterJobId,
      solarFactor: this.latestUpstreamPayload.solarFactor,
      v2gExportEnabled: this.latestUpstreamPayload.v2gExportEnabled,
      computeLoadKw: this.latestUpstreamPayload.computeLoadKw
    });

    return this.buildFrame();
  }

  buildFrame() {
    this.tickSeq += 1;
    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    const ageMs = this.lastUpstreamAtMs > 0 ? Math.max(0, nowMs - this.lastUpstreamAtMs) : -1;

    const hasFreshUpstream =
      this.latestUpstreamPayload !== null &&
      this.lastUpstreamAtMs > 0 &&
      ageMs <= STALE_TIMEOUT_MS;

    const streamMode = hasFreshUpstream ? "LIVE_GATEWAY" : "LOCAL_FALLBACK";
    const provenance = hasFreshUpstream ? "SUPERCOMPUTER_LIVE" : "LOCAL_FALLBACK";
    const fallbackActive = !hasFreshUpstream;
    const fallbackReason = !hasFreshUpstream
      ? this.latestUpstreamPayload === null
        ? this.lastUpstreamError || "NO_UPSTREAM_PUSH_YET"
        : `UPSTREAM_STALE_${ageMs}MS_EXCEEDS_${STALE_TIMEOUT_MS}MS`
      : "NONE";

    const wave = 0.82 + 0.22 * Math.sin(this.tickSeq * 0.65);
    const solarFactor = hasFreshUpstream
      ? this.latestUpstreamPayload.solarFactor
      : Number((0.95 + 0.25 * Math.sin(this.tickSeq * 0.45)).toFixed(2));
    const v2gExportEnabled = hasFreshUpstream
      ? this.latestUpstreamPayload.v2gExportEnabled
      : true;
    const computeLoadKw = hasFreshUpstream
      ? this.latestUpstreamPayload.computeLoadKw
      : 120;

    const generationKw = Math.round(540 * solarFactor * wave + 360 * 0.75);
    const v2gSupportKw = v2gExportEnabled ? 290 : 0;
    const totalLoadKw = Math.round(420 + 215 + 170 + 195 + computeLoadKw);
    const netBalanceKw = generationKw + v2gSupportKw - totalLoadKw;
    const frequencyHz = Number(
      Math.max(49.5, Math.min(50.5, 50.0 + netBalanceKw / 4200)).toFixed(2)
    );

    const auditEntry = this._appendAudit("TELEMETRY_FRAME_EMIT", {
      tickSeq: this.tickSeq,
      streamMode,
      provenance,
      fallbackActive,
      netBalanceKw,
      frequencyHz
    });

    const frame = {
      gateway: "QUEBEC SUPERCOMPUTER GATEWAY",
      gatewayVersion: GATEWAY_VERSION,
      guardrails: GUARDRAILS,
      streamMode,
      provenance,
      fallback: {
        active: fallbackActive,
        autoFallbackEnabled: true,
        reason: fallbackReason,
        upstreamAgeMs: ageMs,
        staleTimeoutMs: STALE_TIMEOUT_MS
      },
      timestampIso: nowIso,
      tickSeq: this.tickSeq,
      rdTrackId: hasFreshUpstream ? this.latestUpstreamPayload.rdTrackId : "QW-V6-RD11",
      clusterJobId: hasFreshUpstream
        ? this.latestUpstreamPayload.clusterJobId
        : "LOCAL-DETERMINISTIC-FALLBACK",
      grid: {
        solarFactor,
        v2gExportEnabled,
        computeLoadKw,
        generationKw,
        v2gSupportKw,
        totalLoadKw,
        netBalanceKw,
        frequencyHz
      },
      districts: [
        { hub: "PTA", district: "Pretoria Project Bays", role: "LITH_SODIUM_BANK", socPct: 70 },
        { hub: "GLN", district: "Glendale", role: "SOLAR_WIND_HUB", socPct: 72 },
        { hub: "SND", district: "Sandton", role: "V2G_EV_FLEET", socPct: 68 },
        { hub: "DBN", district: "Durban", role: "COURIER_RIG", socPct: 64 },
        { hub: "JHB", district: "Jozi CBD", role: "INDUSTRIAL_MINE_LOAD", socPct: 45 }
      ],
      ecoMetrics: hasFreshUpstream
        ? this.latestUpstreamPayload.ecoMetrics
        : { riverGuardAlertLevel: 1, oceanSortRecoveryPct: 74 },
      auditHead: {
        seq: auditEntry.seq,
        prevHash: auditEntry.prevHash,
        hash: auditEntry.hash
      }
    };

    this.latestFrame = frame;
    return frame;
  }

  getResponseHeaders(frame, extra = {}) {
    return {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Cache-Control": "no-store, no-cache, must-revalidate",
      "X-Quebec-Entity": GUARDRAILS.entityRef,
      "X-Quebec-Release": GUARDRAILS.releaseVersion,
      "X-Quebec-Non-Settlement": "true",
      "X-Quebec-Settlement-Removed": "true",
      "X-Quebec-Operating-Demo": "true",
      "X-Quebec-Auto-Fallback": "enabled",
      "X-Quebec-Fallback-Mode": frame.fallback.active ? "LOCAL_FALLBACK" : "NONE",
      "X-Quebec-Fallback-Reason": frame.fallback.reason,
      "X-Quebec-Stream-Provenance": frame.provenance,
      "X-Quebec-Frame-Age-Ms": String(frame.fallback.upstreamAgeMs),
      "X-Quebec-Audit-Hash": frame.auditHead.hash,
      ...extra
    };
  }

  broadcastSse(frame) {
    const payload = `event: telemetry\ndata: ${JSON.stringify(frame)}\n\n`;
    for (const res of this.sseClients) {
      try {
        res.write(payload);
      } catch (_err) {
        this.sseClients.delete(res);
      }
    }
  }
}

const gateway = new QuebecSupercomputerGateway();

function isAuthorized(req) {
  if (!AUTH_TOKEN) return true;
  const header = req.headers.authorization || "";
  return header === `Bearer ${AUTH_TOKEN}`;
}

function readJsonBody(req, maxBytes = 256 * 1024) {
  return new Promise((resolve, reject) => {
    let raw = "";
    let bytes = 0;
    req.on("data", (chunk) => {
      bytes += chunk.length;
      if (bytes > maxBytes) {
        reject(new Error("Payload too large"));
        req.destroy();
        return;
      }
      raw += chunk.toString("utf8");
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (_err) {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || `localhost:${PORT}`}`);
  const pathname = url.pathname;

  if (req.method === "OPTIONS") {
    res.writeHead(204, gateway.getResponseHeaders(gateway.latestFrame));
    res.end();
    return;
  }

  if (pathname === "/api/health" && req.method === "GET") {
    const frame = gateway.latestFrame;
    res.writeHead(200, gateway.getResponseHeaders(frame, { "Content-Type": "application/json" }));
    res.end(
      JSON.stringify(
        {
          status: "OK",
          service: "QUEBEC SUPERCOMPUTER GATEWAY",
          version: GATEWAY_VERSION,
          port: PORT,
          guardrails: GUARDRAILS,
          streamMode: frame.streamMode,
          provenance: frame.provenance,
          fallback: frame.fallback,
          sseClientsConnected: gateway.sseClients.size,
          auditChainLength: gateway.auditChain.length,
          auditHead: frame.auditHead
        },
        null,
        2
      )
    );
    return;
  }

  if (pathname === "/api/telemetry/frame" && req.method === "GET") {
    const frame = gateway.buildFrame();
    res.writeHead(200, gateway.getResponseHeaders(frame, { "Content-Type": "application/json" }));
    res.end(JSON.stringify(frame, null, 2));
    return;
  }

  if (pathname === "/api/telemetry/stream" && req.method === "GET") {
    const initialFrame = gateway.latestFrame || gateway.buildFrame();
    res.writeHead(
      200,
      gateway.getResponseHeaders(initialFrame, {
        "Content-Type": "text/event-stream",
        Connection: "keep-alive"
      })
    );
    res.write(`retry: ${TICK_INTERVAL_MS}\n`);
    res.write(`event: telemetry\ndata: ${JSON.stringify(initialFrame)}\n\n`);
    gateway.sseClients.add(res);

    req.on("close", () => {
      gateway.sseClients.delete(res);
    });
    return;
  }

  if (pathname === "/api/telemetry/ingest" && req.method === "POST") {
    if (!isAuthorized(req)) {
      res.writeHead(
        401,
        gateway.getResponseHeaders(gateway.latestFrame, { "Content-Type": "application/json" })
      );
      res.end(JSON.stringify({ error: "Unauthorized upstream supercomputer token" }));
      return;
    }

    try {
      const body = await readJsonBody(req);
      const updatedFrame = gateway.ingestUpstreamFrame(body);
      gateway.broadcastSse(updatedFrame);
      res.writeHead(
        200,
        gateway.getResponseHeaders(updatedFrame, { "Content-Type": "application/json" })
      );
      res.end(JSON.stringify({ accepted: true, frame: updatedFrame }, null, 2));
    } catch (err) {
      res.writeHead(
        400,
        gateway.getResponseHeaders(gateway.latestFrame, { "Content-Type": "application/json" })
      );
      res.end(JSON.stringify({ accepted: false, error: err.message }));
    }
    return;
  }

  res.writeHead(
    404,
    gateway.getResponseHeaders(gateway.latestFrame, { "Content-Type": "application/json" })
  );
  res.end(
    JSON.stringify({
      error: "Not Found",
      endpoints: [
        "GET /api/health",
        "GET /api/telemetry/frame",
        "GET /api/telemetry/stream",
        "POST /api/telemetry/ingest"
      ]
    })
  );
});

setInterval(() => {
  const frame = gateway.buildFrame();
  gateway.broadcastSse(frame);
}, TICK_INTERVAL_MS);

server.listen(PORT, HOST, () => {
  console.log(
    `[QUEBEC SUPERCOMPUTER GATEWAY v${GATEWAY_VERSION}] listening on http://${HOST}:${PORT} | Entity ${GUARDRAILS.entityRef} | NON-SETTLEMENT DEMO`
  );
});