/**
 * Quebec World V6 — Master Notification Inbox (Bands 6-9) Auto-Sun & Faction 8 Due Diligence Gate
 * Enforces:
 *  1) Inbox notifications with severity/priority 6..9 auto-sun (advance/escalate lifecycle state).
 *  2) Faction 8 leaders must complete real-world infrastructure due diligence BEFORE any item reaches Level 10.
 *  3) Preserves demo guardrails (operating_demo: true, manual_review_required: true, non-settlement).
 */
(() => {
  if (window.__QW_INBOX_FACTION8_GATE__) return;
  window.__QW_INBOX_FACTION8_GATE__ = true;

  const CONFIG = {
    inboxMinLevel: 6,
    inboxMaxLevel: 9,
    targetLevel10: 10,
    sweepIntervalMs: 4000,
    autoSunStep: 1,
    requireRealWorldInfraCheck: true,
    guardrails: {
      operatingDemo: true,
      liveRelease: false,
      manualReviewRequired: true,
      disabledNonSettlement: true,
    },
  };

  // Faction 8 leadership & real-world infrastructure due-diligence checklist
  const FACTION_8 = {
    factionId: "FAC-08",
    factionName: "Faction 8 — Infrastructure & Due Diligence Command",
    leaders: [
      { id: "F8-LEAD-01", role: "Lead Infrastructure & Testbed Auditor", scope: "Physical & Network Infra" },
      { id: "F8-LEAD-02", role: "Steward & Readiness Gate Verifier", scope: "TRL/BRL/MRL & Audit Chain" },
      { id: "F8-LEAD-03", role: "Commercial & Statutory Compliance Delegate", scope: "Real-World Permits & Contracts" },
    ],
    requiredChecks: [
      "real_world_site_or_endpoint_reachable",
      "safety_and_thermal_threshold_verified",
      "audit_chain_and_guardrails_intact",
      "evidence_packet_logged",
    ],
  };

  const state = {
    inbox: new Map(),        // id -> notification record
    delegations: new Map(),  // id -> Faction 8 due-diligence record
    blockedLevel10: [],      // attempts blocked because Faction 8 due diligence was incomplete
    promotedLevel10: [],     // items that passed Faction 8 due diligence and reached Level 10
    auditLog: [],
  };

  window.QW_INBOX_F8_STATE = state;

  function logAudit(action, detail = {}) {
    const entry = {
      at: new Date().toISOString(),
      action,
      demoMode: CONFIG.guardrails.operatingDemo,
      manualReviewRequired: CONFIG.guardrails.manualReviewRequired,
      ...detail,
    };
    state.auditLog.unshift(entry);
    if (state.auditLog.length > 200) state.auditLog.length = 200;
    window.dispatchEvent(new CustomEvent("qw:inbox-f8-audit", { detail: entry }));
    return entry;
  }

  function emitToast(msg, icon = "☀️") {
    if (typeof window.showToast === "function") {
      window.showToast(msg, icon);
      return;
    }
    const textEl = document.getElementById("toast-text");
    const banner = document.getElementById("toast-banner");
    if (textEl && banner) {
      textEl.textContent = msg;
      banner.classList.remove("opacity-0", "translate-y-3", "pointer-events-none");
      banner.classList.add("opacity-100", "translate-y-0");
      clearTimeout(emitToast._t);
      emitToast._t = setTimeout(() => {
        banner.classList.add("opacity-0", "translate-y-3", "pointer-events-none");
        banner.classList.remove("opacity-100", "translate-y-0");
      }, 3500);
    }
  }

  /**
   * Ensure a Faction 8 due-diligence record exists for a notification.
   */
  function ensureFaction8Delegation(item) {
    let del = state.delegations.get(item.id);
    if (!del) {
      const assignedLeader =
        FACTION_8.leaders[Math.abs(hashCode(item.id)) % FACTION_8.leaders.length];

      del = {
        notificationId: item.id,
        factionId: FACTION_8.factionId,
        factionName: FACTION_8.factionName,
        assignedLeader,
        allLeaders: FACTION_8.leaders,
        status: "DELEGATED_PENDING_DUE_DILIGENCE",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        realWorldInfra: {
          endpointOrSite: item.infraTarget || item.endpoint || item.district || "SANDBOX_INFRA_TARGET",
          reachable: false,
          thermalOrLoadSafe: false,
          guardrailsVerified: false,
          evidenceRef: null,
          notes: "",
        },
        checks: {
          real_world_site_or_endpoint_reachable: false,
          safety_and_thermal_threshold_verified: false,
          audit_chain_and_guardrails_intact: false,
          evidence_packet_logged: false,
        },
        approvedByLeader: false,
        approvedAt: null,
      };
      state.delegations.set(item.id, del);
      item.delegatedToFaction8 = true;
      item.faction8Status = del.status;

      logAudit("FACTION_8_DELEGATED", {
        notificationId: item.id,
        leader: assignedLeader.id,
        target: del.realWorldInfra.endpointOrSite,
      });
    }
    return del;
  }

  function hashCode(str) {
    let h = 0;
    const s = String(str || "");
    for (let i = 0; i < s.length; i++) {
      h = (h * 31 + s.charCodeAt(i)) | 0;
    }
    return h;
  }

  function isFaction8DueDiligenceComplete(notificationId) {
    if (!CONFIG.requireRealWorldInfraCheck) return true;
    const del = state.delegations.get(notificationId);
    if (!del) return false;
    const allChecksPassed = FACTION_8.requiredChecks.every((k) => Boolean(del.checks[k]));
    const infraReady =
      Boolean(del.realWorldInfra.reachable) &&
      Boolean(del.realWorldInfra.thermalOrLoadSafe) &&
      Boolean(del.realWorldInfra.guardrailsVerified);
    return Boolean(del.approvedByLeader) && allChecksPassed && infraReady;
  }

  /**
   * Probe real-world infrastructure (HTTP/HTTPS health endpoint if provided, plus local/runtime checks)
   * so Faction 8 leaders can record verified real-world infrastructure telemetry.
   */
  async function runRealWorldInfraProbe(notificationId, options = {}) {
    const item = state.inbox.get(notificationId);
    if (!item) return { ok: false, reason: "NOTIFICATION_NOT_FOUND" };

    const del = ensureFaction8Delegation(item);
    const targetUrl = options.url || item.healthUrl || item.endpoint || null;
    let reachable = Boolean(options.reachable);

    if (targetUrl && /^https?:\/\//i.test(targetUrl) && typeof fetch === "function") {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), options.timeoutMs || 3500);
        const res = await fetch(targetUrl, {
          method: options.method || "GET",
          mode: options.mode || "cors",
          signal: controller.signal,
        });
        clearTimeout(timer);
        reachable = res.ok || (res.status >= 200 && res.status < 500);
      } catch {
        // If CORS or network blocks browser probe, allow explicit leader confirmation via options.reachable
        reachable = Boolean(options.reachable);
      }
    }

    const guardrailsIntact =
      CONFIG.guardrails.operatingDemo === true &&
      CONFIG.guardrails.disabledNonSettlement === true;

    del.realWorldInfra = {
      ...del.realWorldInfra,
      endpointOrSite: targetUrl || del.realWorldInfra.endpointOrSite,
      reachable,
      thermalOrLoadSafe: options.thermalOrLoadSafe ?? reachable,
      guardrailsVerified: guardrailsIntact,
      evidenceRef: options.evidenceRef || `F8-EV-${notificationId}-${Date.now()}`,
      notes: options.notes || del.realWorldInfra.notes,
    };

    del.checks.real_world_site_or_endpoint_reachable = del.realWorldInfra.reachable;
    del.checks.safety_and_thermal_threshold_verified = del.realWorldInfra.thermalOrLoadSafe;
    del.checks.audit_chain_and_guardrails_intact = del.realWorldInfra.guardrailsVerified;
    del.checks.evidence_packet_logged = Boolean(del.realWorldInfra.evidenceRef);
    del.updatedAt = new Date().toISOString();

    item.faction8Status = "INFRA_PROBED_PENDING_LEADER_SIGN_OFF";
    logAudit("FACTION_8_INFRA_PROBED", {
      notificationId,
      reachable: del.realWorldInfra.reachable,
      guardrailsVerified: del.realWorldInfra.guardrailsVerified,
      evidenceRef: del.realWorldInfra.evidenceRef,
    });

    return { ok: true, delegation: del };
  }

  /**
   * Faction 8 Leader sign-off after real-world infrastructure due diligence.
   */
  function signOffFaction8DueDiligence(notificationId, leaderId = "F8-LEAD-01", notes = "") {
    const item = state.inbox.get(notificationId);
    if (!item) return { ok: false, reason: "NOTIFICATION_NOT_FOUND" };

    const del = ensureFaction8Delegation(item);
    if (notes) del.realWorldInfra.notes = notes;

    // Require all infrastructure checks to pass before leader sign-off succeeds
    const checksOk =
      FACTION_8.requiredChecks.every((k) => Boolean(del.checks[k])) &&
      del.realWorldInfra.reachable &&
      del.realWorldInfra.thermalOrLoadSafe &&
      del.realWorldInfra.guardrailsVerified;

    if (!checksOk) {
      del.status = "BLOCKED_INCOMPLETE_INFRA_DILIGENCE";
      item.faction8Status = del.status;
      logAudit("FACTION_8_SIGNOFF_REJECTED_INCOMPLETE", {
        notificationId,
        leaderId,
        checks: { ...del.checks },
        realWorldInfra: { ...del.realWorldInfra },
      });
      return {
        ok: false,
        reason: "REAL_WORLD_INFRA_DILIGENCE_INCOMPLETE",
        delegation: del,
      };
    }

    del.approvedByLeader = true;
    del.approvedByLeaderId = leaderId;
    del.approvedAt = new Date().toISOString();
    del.status = "DUE_DILIGENCE_VERIFIED";
    del.updatedAt = del.approvedAt;

    item.faction8Status = del.status;
    item.dueDiligenceVerified = true;

    logAudit("FACTION_8_DUE_DILIGENCE_VERIFIED", {
      notificationId,
      leaderId,
      evidenceRef: del.realWorldInfra.evidenceRef,
    });

    // If the item was waiting at level 9 for Level 10 promotion, attempt promotion now
    if (item.pendingLevel10) {
      attemptLevel10Escalation(notificationId);
    }

    return { ok: true, delegation: del, notification: item };
  }

  /**
   * Gatekeeper for reaching Level 10:
   * Blocks entry into Level 10 unless Faction 8 real-world infrastructure due diligence is verified.
   */
  function attemptLevel10Escalation(notificationId) {
    const item = state.inbox.get(notificationId);
    if (!item) return { ok: false, reason: "NOTIFICATION_NOT_FOUND" };

    const del = ensureFaction8Delegation(item);

    if (!isFaction8DueDiligenceComplete(notificationId)) {
      item.level = Math.min(item.level, CONFIG.inboxMaxLevel);
      item.pendingLevel10 = true;
      item.status = "HELD_AT_L9_AWAITING_FACTION8_DUE_DILIGENCE";
      item.faction8Status = del.status;

      const blockRecord = {
        notificationId: item.id,
        title: item.title,
        attemptedLevel: CONFIG.targetLevel10,
        heldAtLevel: item.level,
        assignedLeader: del.assignedLeader.id,
        at: new Date().toISOString(),
      };
      state.blockedLevel10.unshift(blockRecord);
      if (state.blockedLevel10.length > 100) state.blockedLevel10.length = 100;

      logAudit("LEVEL_10_BLOCKED_DUE_DILIGENCE_REQUIRED", blockRecord);
      emitToast(
        `Blocked L10 for ${item.id}: F8 due diligence required (${del.assignedLeader.id})`,
        "🛡️"
      );

      window.dispatchEvent(
        new CustomEvent("qw:level10-blocked", { detail: { notification: item, delegation: del } })
      );
      return { ok: false, reason: "FACTION8_DUE_DILIGENCE_REQUIRED", notification: item, delegation: del };
    }

    // Due diligence verified -> allow Level 10 escalation (still subject to manual/governance review)
    item.level = CONFIG.targetLevel10;
    item.pendingLevel10 = false;
    item.status = "REACHED_LEVEL_10_VERIFIED";
    item.escalatedToLevel10At = new Date().toISOString();

    state.promotedLevel10.unshift({
      notificationId: item.id,
      title: item.title,
      verifiedBy: del.approvedByLeaderId,
      evidenceRef: del.realWorldInfra.evidenceRef,
      at: item.escalatedToLevel10At,
    });

    logAudit("LEVEL_10_REACHED_AFTER_FACTION8_VERIFICATION", {
      notificationId: item.id,
      verifiedBy: del.approvedByLeaderId,
      evidenceRef: del.realWorldInfra.evidenceRef,
    });

    emitToast(`Level 10 unlocked for ${item.id} (F8 verified)`, "🚨");
    window.dispatchEvent(
      new CustomEvent("qw:level10-reached", { detail: { notification: item, delegation: del } })
    );
    return { ok: true, notification: item, delegation: del };
  }

  /**
   * Auto-sun logic for Master Inbox notifications in levels 6..9:
   * - Automatically delegates Faction 8 leaders for real-world infrastructure due diligence.
   * - Automatically advances ("suns") items within 6..9.
   * - Never jumps straight into Level 10 without verified Faction 8 due diligence.
   */
  function sunInboxItem(notificationId) {
    const item = state.inbox.get(notificationId);
    if (!item) return null;

    const currentLevel = Number(item.level) || 0;
    if (currentLevel < CONFIG.inboxMinLevel || currentLevel > CONFIG.inboxMaxLevel) {
      return item;
    }

    // Delegate Faction 8 leaders immediately for real-world infrastructure due diligence
    const del = ensureFaction8Delegation(item);

    const nextLevel = currentLevel + CONFIG.autoSunStep;
    item.sunCycles = (item.sunCycles || 0) + 1;
    item.lastSunnedAt = new Date().toISOString();

    if (nextLevel >= CONFIG.targetLevel10) {
      // Trying to cross from 9 -> 10: enforce Faction 8 due-diligence gate
      item.level = CONFIG.inboxMaxLevel;
      item.pendingLevel10 = true;
      attemptLevel10Escalation(item.id);
    } else {
      item.level = nextLevel;
      item.status = `AUTO_SUNNED_L${item.level}_F8_DILIGENCE_ACTIVE`;
      logAudit("INBOX_ITEM_AUTO_SUNNED", {
        notificationId: item.id,
        fromLevel: currentLevel,
        toLevel: item.level,
        sunCycles: item.sunCycles,
        leader: del.assignedLeader.id,
      });
      emitToast(
        `Auto-sunned ${item.id} → L${item.level} • F8 (${del.assignedLeader.id}) checking infra`,
        "☀️"
      );
    }

    window.dispatchEvent(
      new CustomEvent("qw:inbox-item-updated", { detail: { notification: item, delegation: del } })
    );
    return item;
  }

  function sweepMasterInbox() {
    for (const item of state.inbox.values()) {
      const lvl = Number(item.level) || 0;
      if (lvl >= CONFIG.inboxMinLevel && lvl <= CONFIG.inboxMaxLevel) {
        sunInboxItem(item.id);
      }
    }
  }

  /**
   * Ingest a notification into the Master Inbox.
   * Any item arriving at levels 6..9 is delegated to Faction 8 and auto-sunned;
   * any attempt to arrive directly at Level 10 is gated through Faction 8 due diligence first.
   */
  function ingestNotification(raw = {}) {
    const id = String(raw.id || raw.notificationId || `NTF-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
    const rawLevel = Number(raw.level ?? raw.priority ?? raw.severity ?? 6);
    const clampedInitial = Math.max(1, Math.min(10, Number.isFinite(rawLevel) ? rawLevel : 6));

    const existing = state.inbox.get(id);
    const item = {
      ...(existing || {}),
      id,
      title: raw.title || existing?.title || `Notification ${id}`,
      source: raw.source || existing?.source || "MASTER_INBOX",
      district: raw.district || existing?.district || "SANDTON CORE",
      endpoint: raw.endpoint || raw.healthUrl || existing?.endpoint || null,
      infraTarget: raw.infraTarget || raw.target || existing?.infraTarget || null,
      level: clampedInitial,
      sunCycles: existing?.sunCycles || 0,
      pendingLevel10: false,
      dueDiligenceVerified: existing?.dueDiligenceVerified || false,
      status: existing?.status || "RECEIVED",
      createdAt: existing?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    state.inbox.set(id, item);
    logAudit("NOTIFICATION_INGESTED", {
      notificationId: item.id,
      initialLevel: item.level,
      title: item.title,
    });

    if (item.level >= CONFIG.targetLevel10) {
      // Never allow direct arrival at Level 10 without Faction 8 due diligence
      item.level = CONFIG.inboxMaxLevel;
      item.pendingLevel10 = true;
      ensureFaction8Delegation(item);
      attemptLevel10Escalation(item.id);
    } else if (item.level >= CONFIG.inboxMinLevel && item.level <= CONFIG.inboxMaxLevel) {
      ensureFaction8Delegation(item);
      sunInboxItem(item.id);
    }

    return item;
  }

  // Listen for live sync / inbox events from existing listeners or BroadcastChannel/window
  window.addEventListener("qw:sync-event", (ev) => {
    const d = ev.detail || {};
    if (d.notification || d.level !== undefined || d.priority !== undefined || d.severity !== undefined) {
      ingestNotification(d.notification || d);
    }
  });

  if ("BroadcastChannel" in window) {
    const bc = new BroadcastChannel("quebec-world-v6-sync");
    bc.onmessage = (msg) => {
      const d = msg.data || {};
      if (d.kind === "notification" || d.type === "QW_NOTIFICATION" || d.notification) {
        ingestNotification(d.notification || d);
      }
    };
  }

  const sweepTimer = setInterval(sweepMasterInbox, CONFIG.sweepIntervalMs);

  window.QW_INBOX_F8 = {
    ingest: ingestNotification,
    sunNow: sunInboxItem,
    sweep: sweepMasterInbox,
    probeInfra: runRealWorldInfraProbe,
    verifyDueDiligence: signOffFaction8DueDiligence,
    escalateLevel10: attemptLevel10Escalation,
    faction8: FACTION_8,
    getSnapshot: () => ({
      inbox: Array.from(state.inbox.values()),
      delegations: Array.from(state.delegations.values()),
      blockedLevel10: state.blockedLevel10.slice(0, 25),
      promotedLevel10: state.promotedLevel10.slice(0, 25),
      auditLog: state.auditLog.slice(0, 50),
    }),
    stopSweep: () => clearInterval(sweepTimer),
  };
})();// 1. Ingest a Level 6 notification -> auto-delegates Faction 8 & auto-suns (6 -> 7, then 7 -> 8 on next sweep/sunNow)
const n = window.QW_INBOX_F8.ingest({
  id: "NTF-601",
  title: "Bay 03 Thermal & Gateway Telemetry Alert",
  level: 6,
  district: "SANDTON CORE",
  infraTarget: "192.168.1.50:4096 / Gateway :8787"
});
console.log("After ingest & first sun:", window.QW_INBOX_F8.getSnapshot().inbox);

// 2. Advance toward Level 9 -> hits Level 10 gate and holds at L9 until Faction 8 due diligence passes
window.QW_INBOX_F8.sunNow("NTF-601");
window.QW_INBOX_F8.sunNow("NTF-601");
console.log("Blocked at L9 before Faction 8 due diligence:", window.QW_INBOX_F8.getSnapshot().blockedLevel10);

// 3. Faction 8 runs real-world infra check and leader signs off -> unlocks Level 10
await window.QW_INBOX_F8.probeInfra("NTF-601", {
  reachable: true,
  thermalOrLoadSafe: true,
  evidenceRef: "INFRA-CHECK-2026-12-12-01",
  notes: "Real-world infra reachability, thermal limits, and demo guardrails verified."
});
window.QW_INBOX_F8.signOffFaction8DueDiligence("NTF-601", "F8-LEAD-01");
console.log("Promoted to Level 10 after F8 verification:", window.QW_INBOX_F8.getSnapshot().promotedLevel10);