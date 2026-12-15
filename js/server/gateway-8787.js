// QUEBEC WORLD V6 — server/gateway-8787.js
// Zero-dependency Node.js HTTP & SSE telemetry gateway on port 8787
// Guardrails: operating_demo: true | live_release: false | manual_review_required: true
// Note: Non-settlement pedagogical simulation gateway; zero PII, no real propulsion energy.

import http from "node:http";
import crypto from "node:crypto";

const HOST = process.env.QW_GATEWAY_HOST || "0.0.0.0";
const PORT = Number(process.env.QW_GATEWAY_PORT || 8787);
const MAX_BODY_BYTES = 1_048_576; // 1 MB safety cap

const GUARDRAILS = Object.freeze({
  operating_demo: true,
  live_release: false,
  manual_review_required: true,
  readOnlyVault: true,
  readOnlyBaseScene: true,
  fin_res_v6_read_only: true,
  reserve_buffer_rule: "minReserveM3 + foundationReserveBufferM3",
  canGeneratePropulsionEnergy: false,
  piiIncluded: false
});

function sanitizeSnapshot(raw = {}) {
  const safeInput = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  const {
    email,
    phone,
    password,
    token,
    secret,
    pii,
    ...rest
  } = safeInput;

  return {
    ...rest,
    ...GUARDRAILS,
    canGeneratePropulsionEnergy: false,
    piiIncluded: false,
    gatewayVersion: "QW-V6-GATEWAY-8787-2026",
    receivedAtIso: new Date().toISOString()
  };
}

let latestSnapshot = sanitizeSnapshot({
  gatewayId: "QUEBEC-SUPERCOMPUTER-GATEWAY-8787",
  joziCitiesLocked: true,
  tenIslandCount: 10,
  fiftyFourIslandCount: 54,
  fourRockets: { rocketCount: 4, rockets: [] },
  fourVehicles: { vehicleCount: 4, vehicles: [] },
  learnerRocketProgressionTelemetry: null
});

const sseClients = new Set();

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  res.end(body);
}

function broadcastSnapshot(snapshot) {
  const eventId = crypto.randomUUID();
  const data = `id: ${eventId}\nevent: snapshot\ndata: ${JSON.stringify(snapshot)}\n\n`;
  for (const clientRes of sseClients) {
    try {
      clientRes.write(data);
    } catch {
      sseClients.delete(clientRes);
    }
  }
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let totalBytes = 0;
    const chunks = [];

    req.on("data", (chunk) => {
      totalBytes += chunk.length;
      if (totalBytes > MAX_BODY_BYTES) {
        reject(Object.assign(new Error("PAYLOAD_TOO_LARGE"), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on("end", () => {
      try {
        const rawText = Buffer.concat(chunks).toString("utf8").trim();
        resolve(rawText ? JSON.parse(rawText) : {});
      } catch {
        reject(Object.assign(new Error("INVALID_JSON"), { statusCode: 400 }));
      }
    });

    req.on("error", (err) => reject(err));
  });
}

const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url || "/", `http://${req.headers.host || `127.0.0.1:${PORT}`}`);
  const pathname = reqUrl.pathname;

  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    });
    res.end();
    return;
  }

  if (req.method === "GET" && pathname === "/health") {
    sendJson(res, 200, {
      ok: true,
      service: "quebec-world-v6-gateway-8787",
      port: PORT,
      sseClients: sseClients.size,
      lastSnapshotAtIso: latestSnapshot.receivedAtIso,
      ...GUARDRAILS
    });
    return;
  }

  if (req.method === "GET" && pathname === "/api/quebec/mars-ai-sync") {
    sendJson(res, 200, latestSnapshot);
    return;
  }

  if (req.method === "POST" && pathname === "/api/quebec/mars-ai-sync") {
    try {
      const incoming = await readJsonBody(req);
      latestSnapshot = sanitizeSnapshot(incoming);
      broadcastSnapshot(latestSnapshot);
      sendJson(res, 200, {
        ok: true,
        broadcastCount: sseClients.size,
        snapshot: latestSnapshot
      });
    } catch (err) {
      const code = err?.statusCode || 400;
      sendJson(res, code, {
        ok: false,
        error: err?.message || "BAD_REQUEST",
        ...GUARDRAILS
      });
    }
    return;
  }

  if (req.method === "GET" && pathname === "/events") {
    res.writeHead(200, {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "Connection": "keep-alive",
      "Access-Control-Allow-Origin": "*"
    });
    res.write(`event: snapshot\ndata: ${JSON.stringify(latestSnapshot)}\n\n`);
    sseClients.add(res);

    const keepAlive = setInterval(() => {
      try {
        res.write(": keepalive\n\n");
      } catch {
        clearInterval(keepAlive);
        sseClients.delete(res);
      }
    }, 25_000);

    req.on("close", () => {
      clearInterval(keepAlive);
      sseClients.delete(res);
    });
    return;
  }

  sendJson(res, 404, {
    ok: false,
    error: "NOT_FOUND",
    path: pathname,
    ...GUARDRAILS
  });
});

server.listen(PORT, HOST, () => {
  console.log(`[QW-V6] Gateway 8787 listening on http://${HOST}:${PORT}`);
});// QUEBEC WORLD V6 — server/gateway-8787.js (with Non-PII Disk JSON Snapshot Persistence)
// Guardrails: operating_demo: true | live_release: false | manual_review_required: true
// Note: Non-settlement pedagogical simulation gateway; zero PII, no real propulsion energy.

import http from "node:http";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

const HOST = process.env.QW_GATEWAY_HOST || "0.0.0.0";
const PORT = Number(process.env.QW_GATEWAY_PORT || 8787);
const MAX_BODY_BYTES = 1_048_576; // 1 MB safety cap
const SNAPSHOT_FILE = path.resolve(
  process.cwd(),
  process.env.QW_SNAPSHOT_FILE || "snapshots/latest-gateway-snapshot.json"
);

const GUARDRAILS = Object.freeze({
  operating_demo: true,
  live_release: false,
  manual_review_required: true,
  readOnlyVault: true,
  readOnlyBaseScene: true,
  fin_res_v6_read_only: true,
  reserve_buffer_rule: "minReserveM3 + foundationReserveBufferM3",
  canGeneratePropulsionEnergy: false,
  piiIncluded: false
});

function sanitizeSnapshot(raw = {}) {
  const safeInput = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  const {
    email,
    phone,
    password,
    token,
    secret,
    pii,
    ...rest
  } = safeInput;

  return {
    ...rest,
    ...GUARDRAILS,
    canGeneratePropulsionEnergy: false,
    piiIncluded: false,
    gatewayVersion: "QW-V6-GATEWAY-8787-2026",
    receivedAtIso: new Date().toISOString()
  };
}

async function persistSnapshotToDisk(snapshot) {
  const safeSnap = sanitizeSnapshot(snapshot);
  await fs.mkdir(path.dirname(SNAPSHOT_FILE), { recursive: true });
  await fs.writeFile(SNAPSHOT_FILE, `${JSON.stringify(safeSnap, null, 2)}\n`, "utf8");
  return SNAPSHOT_FILE;
}

let latestSnapshot = sanitizeSnapshot({
  gatewayId: "QUEBEC-SUPERCOMPUTER-GATEWAY-8787",
  joziCitiesLocked: true,
  tenIslandCount: 10,
  fiftyFourIslandCount: 54,
  fourRockets: { rocketCount: 4, rockets: [] },
  fourVehicles: { vehicleCount: 4, vehicles: [] },
  learnerRocketProgressionTelemetry: null
});

const sseClients = new Set();

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  res.end(body);
}

function broadcastSnapshot(snapshot) {
  const eventId = crypto.randomUUID();
  const data = `id: ${eventId}\nevent: snapshot\ndata: ${JSON.stringify(snapshot)}\n\n`;
  for (const clientRes of sseClients) {
    try {
      clientRes.write(data);
    } catch {
      sseClients.delete(clientRes);
    }
  }
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let totalBytes = 0;
    const chunks = [];

    req.on("data", (chunk) => {
      totalBytes += chunk.length;
      if (totalBytes > MAX_BODY_BYTES) {
        reject(Object.assign(new Error("PAYLOAD_TOO_LARGE"), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on("end", () => {
      try {
        const rawText = Buffer.concat(chunks).toString("utf8").trim();
        resolve(rawText ? JSON.parse(rawText) : {});
      } catch {
        reject(Object.assign(new Error("INVALID_JSON"), { statusCode: 400 }));
      }
    });

    req.on("error", (err) => reject(err));
  });
}

const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url || "/", `http://${req.headers.host || `127.0.0.1:${PORT}`}`);
  const pathname = reqUrl.pathname;

  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    });
    res.end();
    return;
  }

  if (req.method === "GET" && pathname === "/health") {
    sendJson(res, 200, {
      ok: true,
      service: "quebec-world-v6-gateway-8787",
      port: PORT,
      snapshotFile: SNAPSHOT_FILE,
      sseClients: sseClients.size,
      lastSnapshotAtIso: latestSnapshot.receivedAtIso,
      ...GUARDRAILS
    });
    return;
  }

  if (req.method === "GET" && pathname === "/api/quebec/mars-ai-sync") {
    sendJson(res, 200, latestSnapshot);
    return;
  }

  if (req.method === "POST" && pathname === "/api/quebec/mars-ai-sync") {
    try {
      const incoming = await readJsonBody(req);
      latestSnapshot = sanitizeSnapshot(incoming);
      const savedPath = await persistSnapshotToDisk(latestSnapshot);
      broadcastSnapshot(latestSnapshot);
      sendJson(res, 200, {
        ok: true,
        savedToDisk: true,
        snapshotFile: savedPath,
        broadcastCount: sseClients.size,
        snapshot: latestSnapshot
      });
    } catch (err) {
      const code = err?.statusCode || 400;
      sendJson(res, code, {
        ok: false,
        error: err?.message || "BAD_REQUEST",
        ...GUARDRAILS
      });
    }
    return;
  }

  if (req.method === "GET" && pathname === "/events") {
    res.writeHead(200, {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "Connection": "keep-alive",
      "Access-Control-Allow-Origin": "*"
    });
    res.write(`event: snapshot\ndata: ${JSON.stringify(latestSnapshot)}\n\n`);
    sseClients.add(res);

    const keepAlive = setInterval(() => {
      try {
        res.write(": keepalive\n\n");
      } catch {
        clearInterval(keepAlive);
        sseClients.delete(res);
      }
    }, 25_000);

    req.on("close", () => {
      clearInterval(keepAlive);
      sseClients.delete(res);
    });
    return;
  }

  sendJson(res, 404, {
    ok: false,
    error: "NOT_FOUND",
    path: pathname,
    ...GUARDRAILS
  });
});

server.listen(PORT, HOST, async () => {
  try {
    await persistSnapshotToDisk(latestSnapshot);
  } catch (err) {
    console.warn(`[QW-V6] Initial snapshot write warning: ${String(err?.message || err)}`);
  }
  console.log(`[QW-V6] Gateway 8787 listening on import http from "node:http";
import crypto from "node:crypto";

const HOST = "0.0.0.0";
const PORT = 8787;
const PEER_TTL_MS = 15000;
const MAX_AUDIT_ENTRIES = 500;
const FNV_OFFSET_BASIS = 0x811c9dc5;
const FNV_PRIME = 0x01000193;

const DEMO_GUARDRAILS = Object.freeze({
  entity: "Entity K2026244798",
  reg: "2026/244798/07",
  csd: "MAAA1704550",
  release: "v6.0.0-demo1",
  worldRadius: 2550,
  worldSpan: 5100,
  operating_demo: true,
  live_release: false,
  DISABLED_NON_SETTLEMENT: true,
  SETTLEMENT_REMOVED: true,
  mode: "LOCAL_GATEWAY_8787"
});

const peers = new Map();
const auditChain = [];
let chainHeadHash = FNV_OFFSET_BASIS.toString(16).padStart(8, "0");

function fnv1a32Hex(input, seed = FNV_OFFSET_BASIS) {
  const bytes = Buffer.from(String(input ?? ""), "utf8");
  let hash = seed >>> 0;
  for (let i = 0; i < bytes.length; i++) {
    hash ^= bytes[i];
    hash = Math.imul(hash, FNV_PRIME) >>> 0;
  }
  return hash.toString(16).padStart(8, "0");
}

function appendAuditEntry(eventType, actorId, summary, extra = {}) {
  const seq = auditChain.length + 1;
  const ts = new Date().toISOString();
  const prevHash = chainHeadHash;
  const canonical = `${seq}|${ts}|${eventType}|${actorId}|${summary}|${prevHash}|${JSON.stringify(extra)}`;
  const hash = fnv1a32Hex(canonical, FNV_OFFSET_BASIS);
  chainHeadHash = hash;

  const entry = {
    seq,
    ts,
    eventType,
    actorId,
    summary,
    prevHash,
    hash,
    algorithm: "FNV-1a-32",
    operating_demo: true,
    live_release: false,
    DISABLED_NON_SETTLEMENT: true,
    SETTLEMENT_REMOVED: true
  };

  auditChain.push(entry);
  if (auditChain.length > MAX_AUDIT_ENTRIES) {
    auditChain.shift();
  }
  return entry;
}

function pruneExpiredPeers(nowMs = Date.now()) {
  for (const [id, peer] of peers.entries()) {
    if (nowMs - peer.lastSeenMs > PEER_TTL_MS) {
      peers.delete(id);
    }
  }
}

function setCorsHeaders(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

function sendJson(res, statusCode, payload) {
  setCorsHeaders(res);
  res.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req, maxBytes = 64 * 1024) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error("Payload too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        const raw = Buffer.concat(chunks).toString("utf8").trim();
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on("error", reject);
  });
}

function clampCoord(val, limit = DEMO_GUARDRAILS.worldRadius) {
  const num = Number(val);
  if (!Number.isFinite(num)) return 0;
  return Math.max(-limit, Math.min(limit, num));
}

function sanitizeColor(color) {
  return typeof color === "string" && /^#[0-9a-fA-F]{6}$/.test(color)
    ? color
    : "#38bdf8";
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "127.0.0.1:8787"}`);

  if (req.method === "OPTIONS") {
    setCorsHeaders(res);
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method === "GET" && url.pathname === "/health") {
    pruneExpiredPeers();
    sendJson(res, 200, {
      ok: true,
      host: HOST,
      port: PORT,
      activePeers: peers.size,
      auditEntries: auditChain.length,
      chainHeadHash,
      guardrails: DEMO_GUARDRAILS
    });
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/world/presence") {
    pruneExpiredPeers();
    sendJson(res, 200, {
      ok: true,
      peers: Array.from(peers.values()),
      chainHeadHash,
      guardrails: DEMO_GUARDRAILS
    });
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/world/presence") {
    try {
      const body = await readJsonBody(req);
      const rawId = String(body.id || "").trim().slice(0, 40);
      const id = rawId || `PLR-${crypto.randomBytes(3).toString("hex")}`;
      const callsign = String(body.callsign || "Explorer-01").trim().slice(0, 24) || "Explorer-01";
      const zoneId = String(body.zoneId || "LM-JOZI").trim().slice(0, 20) || "LM-JOZI";
      const color = sanitizeColor(body.color);
      const x = clampCoord(body.x);
      const z = clampCoord(body.z);
      const yaw = Number.isFinite(Number(body.yaw)) ? Number(body.yaw) : 0;
      const beacons = Number.isFinite(Number(body.beacons)) ? Math.max(0, Math.floor(Number(body.beacons))) : 0;

      const nowMs = Date.now();
      pruneExpiredPeers(nowMs);
      const isNewJoin = !peers.has(id);

      const peerRecord = {
        id,
        callsign,
        zoneId,
        color,
        x,
        z,
        yaw,
        beacons,
        lastSeenMs: nowMs,
        operating_demo: true,
        live_release: false,
        DISABLED_NON_SETTLEMENT: true,
        SETTLEMENT_REMOVED: true
      };
      peers.set(id, peerRecord);

      if (isNewJoin || body.event === "BEACON" || body.event === "HUB_WP") {
        appendAuditEntry(
          isNewJoin ? "PEER_JOIN" : String(body.event || "PRESENCE_TICK"),
          id,
          `${callsign} in ${zoneId} (${x.toFixed(1)}, ${z.toFixed(1)}) beacons=${beacons}`,
          { zoneId, beacons }
        );
      }

      const otherPeers = Array.from(peers.values()).filter((p) => p.id !== id);
      sendJson(res, 200, {
        ok: true,
        peer: peerRecord,
        peers: otherPeers,
        chainHeadHash,
        guardrails: DEMO_GUARDRAILS
      });
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message || "Invalid JSON payload" });
    }
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/audit/logs") {
    const limitParam = Number(url.searchParams.get("limit") || "50");
    const limit = Number.isFinite(limitParam) ? Math.max(1, Math.min(200, limitParam)) : 50;
    const recent = auditChain.slice(-limit);
    sendJson(res, 200, {
      ok: true,
      count: recent.length,
      total: auditChain.length,
      chainHeadHash,
      entries: recent,
      guardrails: DEMO_GUARDRAILS
    });
    return;
  }

  sendJson(res, 404, { ok: false, error: "Not found" });
});

appendAuditEntry(
  "GATEWAY_BOOT",
  "SYS-01",
  `Quebec World V6 gateway started on ${HOST}:${PORT} (2550-unit radius, non-settlement demo)`
);

server.listen(PORT, HOST, () => {
  console.log(`[QW6 Gateway] Listening on http://${HOST}:${PORT} (${DEMO_GUARDRAILS.release})`);
});http://${HOST}:${PORT} (file: ${SNAPSHOT_FILE})`);
});