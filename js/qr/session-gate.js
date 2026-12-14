import { GOVERNANCE_FLAGS, getLaunchContext, TelemetryAuditEngine } from "../telemetry/runtime-core.js";

const SESSION_KEY = "qw_v6_qr_session_v1";

export async function initializeQrSessionGate() {
  const ctx = getLaunchContext();
  const audit = new TelemetryAuditEngine();

  let session = null;
  try {
    session = JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
  } catch (_) {}

  if (!session || session.qr !== ctx.qr) {
    session = {
      sessionId: `QW6-${Date.now().toString(36).toUpperCase()}`,
      qr: ctx.qr,
      zone: ctx.zone,
      persona: ctx.persona,
      issuedAt: new Date().toISOString(),
      operating_demo: GOVERNANCE_FLAGS.operating_demo,
      live_release: GOVERNANCE_FLAGS.live_release,
      DISABLED_NON_SETTLEMENT: GOVERNANCE_FLAGS.DISABLED_NON_SETTLEMENT
    };
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } catch (_) {}
    await audit.record("QR_SESSION_GATED", `Session=${session.sessionId} QR=${ctx.qr} Zone=${ctx.zone}`);
  }

  return { ctx, session, audit };
}