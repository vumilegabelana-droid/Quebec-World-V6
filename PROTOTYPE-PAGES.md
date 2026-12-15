import http from "node:http";
import { URL } from "node:url";

const HOST = "127.0.0.1";
const PORT = 8787;

const GUARDRAILS = Object.freeze({
  entity: "K2026244798",
  release: "v6.0.0-demo1",
  operating_demo: true,
  live_release: false,
  DISABLED_NON_SETTLEMENT: true,
  piiIncluded: false
});

const registeredGates = [];
const auditLog = [];

function fnv1a32Hex(value) {
  const str = typeof value === "string" ? value : JSON.stringify(value ?? "");
  let hash = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, "0");
}

function appendAudit(eventType, payload = {}) {
  const prevHash = auditLog.length > 0 ? auditLog[auditLog.length - 1].hash : "00000000";
  const entryCore = {
    index: auditLog.length,
    timestamp: new Date().toISOString(),
    eventType,
    entity: GUARDRAILS.entity,
    release: GUARDRAILS.release,
    operating_demo: GUARDRAILS.operating_demo,
    DISABLED_NON_SETTLEMENT: GUARDRAILS.DISABLED_NON_SETTLEMENT,
    payload,
    prevHash
  };
  const entry = { ...entryCore, hash: fnv1a32Hex(entryCore) };
  auditLog.push(entry);
  return entry;
}

function sendJson(res, statusCode, body) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  res.end(JSON.stringify(body, null, 2));
}

function readBodyJson(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk.toString("utf8");
      if (raw.length > 262144) {
        reject(new Error("Payload too large"));
      }
    });
    req.on("end", () => {
      if (!raw.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch (err) {
        reject(err);
      }
    });
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = new URL(req.url || "/", `http://${HOST}:${PORT}`);
  const pathname = parsedUrl.pathname;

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
      service: "qw6-gateway-8787",
      host: HOST,
      port: PORT,
      ...GUARDRAILS,
      registeredCount: registeredGates.length,
      auditCount: auditLog.length
    });
    return;
  }

  if (req.method === "POST" && pathname === "/api/qr/register") {
    try {
      const body = await readBodyJson(req);
      const record = {
        id: `QR-${String(registeredGates.length + 1).padStart(4, "0")}`,
        registeredAt: new Date().toISOString(),
        ...GUARDRAILS,
        gate: body.gate || body,
        digest: fnv1a32Hex(body.gate || body)
      };
      registeredGates.push(record);
      const auditEntry = appendAudit("QR_REGISTERED", { id: record.id, digest: record.digest });
      sendJson(res, 201, { ok: true, record, auditEntry });
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message || "Invalid JSON" });
    }
    return;
  }

  if (req.method === "GET" && pathname === "/api/qr/audit") {
    sendJson(res, 200, {
      ok: true,
      ...GUARDRAILS,
      seed: "0x811c9dc5",
      registeredGates,
      auditLog
    });
    return;
  }

  sendJson(res, 404, { ok: false, error: "Not found" });
});

server.listen(PORT, HOST, () => {
  appendAudit("GATEWAY_STARTED", { host: HOST, port: PORT });
  console.log(`Quebec World V6 gateway listening on http://${HOST}:${PORT}`);
});Quebec-World-V6/
├── gateway/
│   ├── server-8787.mjs        # Main HTTP bridge bound to 127.0.0.1:8787
│   ├── guardrails.mjs         # Shared V6 non-settlement & zero-PII locks
│   ├── audit-store.mjs        # Chained FNV-1a audit log (seed 0x811c9dc5)
│   └── handlers.mjs           # Route handlers (/health, /api/qr/*, /api/projects/*)
├── src/
│   ├── config/
│   │   ├── guardrails.js
│   │   ├── districts.js
│   │   ├── archipelagos.js
│   │   └── fleet-and-space.js
│   ├── session/
│   │   ├── qw6-3d-hub-receiver.js
│   │   ├── qw6-threejs-session-bridge.js
│   │   └── audit-chain.js
│   ├── world/
│   │   ├── scene-init.js
│   │   ├── terrain-islands.js
│   │   ├── vehicles-rig.js
│   │   ├── rockets-rig.js
│   │   ├── npc-factions.js
│   │   ├── internal-hardware-suite.js
│   │   ├── npc-tech-builders.js
│   │   └── learner-project-map.js
│   └── ui/
│       ├── qr-canvas.js
│       ├── print-cards.js
│       └── social-share.js
└── package.json               # Optional ES module / npm scripts helperexport const HOST = "127.0.0.1";
export const PORT = 8787;

export const GUARDRAILS = Object.freeze({
  entity: "K2026244798",
  release: "v6.0.0-demo1",
  branch: "main",
  operating_demo: true,
  live_release: false,
  manual_review_required: true,
  DISABLED_NON_SETTLEMENT: true,
  canGeneratePropulsionEnergy: false,
  piiIncluded: false
});

export function validateNoPii(payload) {
  if (!payload || typeof payload !== "object") return { ok: true };
  const forbiddenKeys = ["email", "phone", "ssn", "idNumber", "passport", "bankAccount", "password"];
  const found = Object.keys(payload).filter((k) =>
    forbiddenKeys.some((bad) => k.toLowerCase().includes(bad.toLowerCase()))
  );
  if (found.length > 0) {
    return { ok: false, reason: `Zero-PII policy blocked fields: ${found.join(", ")}` };
  }
  return { ok: true };import { GUARDRAILS } from "./guardrails.mjs";

export const FNV1A_SEED = 0x811c9dc5;

export function fnv1a32Hex(value) {
  const str = typeof value === "string" ? value : JSON.stringify(value ?? "");
  let hash = FNV1A_SEED;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, "0");
}

export function createGatewayStore() {
  const registeredGates = [];
  const learnerReceipts = [];
  const auditLog = [];

  function appendAudit(eventType, payload = {}) {
    const prevHash = auditLog.length > 0 ? auditLog[auditLog.length - 1].hash : "00000000";
    const core = {
      index: auditLog.length,
      timestamp: new Date().toISOString(),
      eventType,
      entity: GUARDRAILS.entity,
      release: GUARDRAILS.release,
      operating_demo: GUARDRAILS.operating_demo,
      DISABLED_NON_SETTLEMENT: GUARDRAILS.DISABLED_NON_SETTLEMENT,
      payload,
      prevHash
    };
    const entry = { ...core, hash: fnv1a32Hex(core) };
    auditLog.push(entry);
    return entry;
  }

  function registerGate(gatePayload) {
    const record = {
      id: `QR-${String(registeredGates.length + 1).padStart(4, "0")}`,
      registeredAt: new Date().toISOString(),
      ...GUARDRAILS,
      gate: gatePayload,
      digest: fnv1a32Hex(gatePayload)
    };
    registeredGates.push(record);
    const auditEntry = appendAudit("QR_REGISTERED", { id: record.id, digest: record.digest });
    return { record, auditEntry };
  }

  function recordLearnerReceipt(receiptPayload) {
    const receipt = {
      receiptId: receiptPayload.receiptId || `MFG-LRN-${String(learnerReceipts.length + 1).padStart(4, "0")}`,
      recordedAt: new Date().toISOString(),
      ...GUARDRAILS,
      projectTitle: receiptPayload.projectTitle || "Student Archipelago Lab",
      teamLabel: receiptPayload.teamLabel || "Learner Group",
      zoneId: receiptPayload.zoneId || "mfg-receipt",
      techId: receiptPayload.techId || "VEH-01",
      techCategory: receiptPayload.techCategory || "VEHICLE",
      summary: receiptPayload.summary || "Simulated NPC tech build and map checkpoint"
    };
    learnerReceipts.unshift(receipt);
    if (learnerReceipts.length > 100) learnerReceipts.pop();

    const auditEntry = appendAudit("LEARNER_RECEIPT_LOGGED", {
      receiptId: receipt.receiptId,
      zoneId: receipt.zoneId,
      techId: receipt.techId
    });
    return { receipt, auditEntry };
  }

  function getSnapshot() {
    return {
      ...GUARDRAILS,
      seed: "0x811c9dc5",
      registeredCount: registeredGates.length,
      receiptCount: learnerReceipts.length,
      auditCount: auditLog.length,
      registeredGates,
      learnerReceipts,
      auditLog
    };
  }

  return { appendAudit, registerGate, recordLearnerReceipt, getSnapshot };
}import { GUARDRAILS, HOST, PORT, validateNoPii } from "./guardrails.mjs";

export function sendJson(res, statusCode, body) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  res.end(JSON.stringify(body, null, 2));
}

export function readBodyJson(req, maxBytes = 262144) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk.toString("utf8");
      if (raw.length > maxBytes) {
        reject(new Error("Payload too large"));
      }
    });
    req.on("end", () => {
      if (!raw.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch (err) {
        reject(new Error("Invalid JSON body"));
      }
    });
    req.on("error", reject);
  });
}

export function createRouteHandler(store) {
  return async function handleRequest(req, res, pathname) {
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
      const snap = store.getSnapshot();
      sendJson(res, 200, {
        ok: true,
        service: "qw6-gateway-8787",
        host: HOST,
        port: PORT,
        ...GUARDRAILS,
        registeredCount: snap.registeredCount,
        receiptCount: snap.receiptCount,
        auditCount: snap.auditCount
      });
      return;
    }

    if (req.method === "POST" && pathname === "/api/qr/register") {
      try {
        const body = await readBodyJson(req);
        const gate = body.gate || body;
        const piiCheck = validateNoPii(gate);
        if (!piiCheck.ok) {
          sendJson(res, 400, { ok: false, error: piiCheck.reason });
          return;
        }
        const { record, auditEntry } = store.registerGate(gate);
        sendJson(res, 201, { ok: true, record, auditEntry });
      } catch (err) {
        sendJson(res, 400, { ok: false, error: err.message });
      }
      return;
    }

    if (req.method === "GET" && pathname === "/api/qr/audit") {
      sendJson(res, 200, { ok: true, ...store.getSnapshot() });
      return;
    }

    if (req.method === "GET" && pathname === "/api/projects/receipts") {
      const snap = store.getSnapshot();
      sendJson(res, 200, {
        ok: true,
        ...GUARDRAILS,
        receiptCount: snap.receiptCount,
        learnerReceipts: snap.learnerReceipts
      });
      return;
    }

    if (req.method === "POST" && pathname === "/api/projects/receipts") {
      try {
        const body = await readBodyJson(req);
        const piiCheck = validateNoPii(body);
        if (!piiCheck.ok) {
          sendJson(res, 400, { ok: false, error: piiCheck.reason });
          return;
        }
        const { receipt, auditEntry } = store.recordLearnerReceipt(body);
        sendJson(res, 201, { ok: true, receipt, auditEntry });
      } catch (err) {
        sendJson(res, 400, { ok: false, error: err.message });
      }
      return;
    }

    sendJson(res, 404, { ok: false, error: "Route not found" });
  };
}import http from "node:http";
import { URL } from "node:url";
import { HOST, PORT } from "./guardrails.mjs";
import { createGatewayStore } from "./audit-store.mjs";
import { createRouteHandler } from "./handlers.mjs";

const store = createGatewayStore();
const handleRequest = createRouteHandler(store);

const server = http.createServer(async (req, res) => {
  const parsedUrl = new URL(req.url || "/", `http://${HOST}:${PORT}`);
  await handleRequest(req, res, parsedUrl.pathname);
});

server.listen(PORT, HOST, () => {
  store.appendAudit("GATEWAY_STARTED", { host: HOST, port: PORT });
  console.log(`Quebec World V6 gateway listening on http://${HOST}:${PORT}`);
});
}