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
  console.log(`[QW-V6] Gateway 8787 listening on http://${HOST}:${PORT} (file: ${SNAPSHOT_FILE})`);
});