import { GOVERNANCE_FLAGS } from "../telemetry/runtime-core.js";

const SESSION_PASS_KEY = "qw_v6_session_pass_v1";

export function issueSessionPass({ visitor = "Guest", zone = "jozi", qr = "QW-V6-MASTER", persona = "founder" }) {
  const pass = {
    entity: GOVERNANCE_FLAGS.ENTITY_NAME,
    version: GOVERNANCE_FLAGS.VERSION,
    visitor: String(visitor || "Guest").trim(),
    zone,
    qr,
    persona,
    demo_mode: "non-settlement",
    issuedAt: new Date().toISOString()
  };
  try {
    sessionStorage.setItem(SESSION_PASS_KEY, JSON.stringify(pass));
  } catch (_) {}
  return pass;
}

export function getActiveSessionPass() {
  try {
    const raw = sessionStorage.getItem(SESSION_PASS_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (_) {
    return null;
  }
}

export function clearSessionPass() {
  try {
    sessionStorage.removeItem(SESSION_PASS_KEY);
  } catch (_) {}
}