import { QW6_GUARDRAILS } from "../config/guardrails.js";

const FNV_OFFSET_BASIS = 0x811c9dc5;
const FNV_PRIME = 0x01000193;
const STORAGE_KEY = "qw6_audit_chain_v6";

export function fnv1a32Hex(input) {
  const str = typeof input === "string" ? input : JSON.stringify(input ?? "");
  let hash = FNV_OFFSET_BASIS >>> 0;

  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, FNV_PRIME) >>> 0;
  }

  return hash.toString(16).padStart(8, "0");
}

export function createAuditChain(options = {}) {
  const {
    entity = QW6_GUARDRAILS.entity,
    release = QW6_GUARDRAILS.release,
    storageKey = STORAGE_KEY,
    targetStorage = typeof globalThis.localStorage !== "undefined"
      ? globalThis.localStorage
      : null
  } = options;

  let entries = [];

  if (targetStorage) {
    try {
      const raw = targetStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          entries = parsed;
        }
      }
    } catch (_) {}
  }

  function persist() {
    if (!targetStorage) return;
    try {
      targetStorage.setItem(storageKey, JSON.stringify(entries));
    } catch (_) {}
  }

  function appendEvent(eventType, details = {}) {
    const prevHash = entries.length > 0 ? entries[entries.length - 1].hash : "00000000";
    const index = entries.length;
    const timestamp = new Date().toISOString();

    const recordCore = {
      index,
      timestamp,
      eventType: String(eventType || "GATE_EVENT"),
      entity,
      release,
      operating_demo: QW6_GUARDRAILS.operating_demo,
      DISABLED_NON_SETTLEMENT: QW6_GUARDRAILS.DISABLED_NON_SETTLEMENT,
      details,
      prevHash
    };

    const hash = fnv1a32Hex(recordCore);
    const fullEntry = Object.freeze({
      ...recordCore,
      hash
    });

    entries.push(fullEntry);
    persist();
    return fullEntry;
  }

  function verifyChain() {
    let expectedPrev = "00000000";
    for (let i = 0; i < entries.length; i++) {
      const item = entries[i];
      if (item.prevHash !== expectedPrev) {
        return { valid: false, brokenAtIndex: i, reason: "prevHash mismatch" };
      }
      const { hash, ...core } = item;
      const recomputed = fnv1a32Hex(core);
      if (recomputed !== hash) {
        return { valid: false, brokenAtIndex: i, reason: "hash mismatch" };
      }
      expectedPrev = hash;
    }
    return { valid: true, count: entries.length };
  }

  function exportJson(pretty = true) {
    return JSON.stringify(
      {
        entity,
        release,
        operating_demo: QW6_GUARDRAILS.operating_demo,
        DISABLED_NON_SETTLEMENT: QW6_GUARDRAILS.DISABLED_NON_SETTLEMENT,
        seed: "0x811c9dc5",
        verification: verifyChain(),
        entries
      },
      null,
      pretty ? 2 : 0
    );
  }

  function clear() {
    entries = [];
    persist();
  }

  return {
    appendEvent,
    verifyChain,
    exportJson,
    clear,
    getEntries: () => [...entries]
  };
}