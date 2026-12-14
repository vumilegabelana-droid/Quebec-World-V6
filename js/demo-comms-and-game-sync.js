export // QUEBEC WORLD V6 — Manual Copy-and-Paste World Communications HUD Readout
// Guardrails: operating_demo: true | live_release: false | manual_review_required: true
// Note: Non-settlement HUD readout for active comms link, connected node count, and latest radio packet; zero PII.

export function createWorldCommsHudReadout({
  containerId = "qw-world-comms-hud",
  mountParent = typeof document !== "undefined" ? document.body : null
} = {}) {
  const simMeta = {
    operating_demo: true,
    live_release: false,
    manual_review_required: true,
    readOnlyVault: true,
    readOnlyBaseScene: true,
    fin_res_v6_read_only: true,
    reserve_buffer_rule: "minReserveM3 + foundationReserveBufferM3",
    canGeneratePropulsionEnergy: false,
    piiIncluded: false
  };

  let rootEl = null;
  let lastRenderedSummary = {
    ...simMeta,
    linkState: "DISCONNECTED",
    roomId: "QW-V6-MRQA-QUANTUM-SYNC-ROOM",
    wsUrl: null,
    clientId: null,
    connectedClients: 0,
    latestPacket: {
      type: "NONE",
      channel: "N/A",
      messageCode: "NO_PACKET_YET",
      note: "",
      senderClientId: null
    }
  };

  function ensureDomElement() {
    if (typeof document === "undefined" || !mountParent) return null;
    if (rootEl && rootEl.isConnected) return rootEl;

    const existing = document.getElementById(containerId);
    if (existing) {
      rootEl = existing;
      return rootEl;
    }

    const el = document.createElement("aside");
    el.id = containerId;
    el.setAttribute("aria-label", "Quebec World V6 World Communications HUD");
    el.style.cssText = [
      "position:fixed",
      "right:12px",
      "bottom:12px",
      "z-index:9990",
      "max-width:340px",
      "padding:10px 12px",
      "border-radius:8px",
      "background:rgba(15,23,42,0.88)",
      "border:1px solid rgba(56,189,248,0.45)",
      "color:#f8fafc",
      "font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace",
      "font-size:12px",
      "line-height:1.4",
      "pointer-events:none"
    ].join(";");

    mountParent.appendChild(el);
    rootEl = el;
    return rootEl;
  }

  function extractLatestRadioPacket(messages = []) {
    if (!Array.isArray(messages) || messages.length === 0) {
      return {
        type: "NONE",
        channel: "N/A",
        messageCode: "NO_PACKET_YET",
        note: "",
        senderClientId: null
      };
    }

    for (let i = messages.length - 1; i >= 0; i -= 1) {
      const m = messages[i];
      if (!m || typeof m !== "object") continue;
      if (m.type === "DISPATCH_COMMS" || m.channel || m.messageCode) {
        return {
          type: String(m.type || "DISPATCH_COMMS"),
          channel: String(m.channel || "GENERAL_COMMS"),
          messageCode: String(m.messageCode || "PACKET_RX"),
          note: String(m.note || ""),
          senderClientId: m.senderClientId ? String(m.senderClientId) : null
        };
      }
    }

    const tail = messages[messages.length - 1];
    return {
      type: String(tail?.type || "EVENT"),
      channel: String(tail?.channel || "GATEWAY_BUS"),
      messageCode: String(tail?.messageCode || tail?.type || "FRAME_RX"),
      note: String(tail?.note || ""),
      senderClientId: tail?.senderClientId ? String(tail.senderClientId) : null
    };
  }

  function renderCommsHud(source = {}) {
    const comms =
      source && typeof source === "object" && source.worldCommsTelemetry
        ? source.worldCommsTelemetry
        : source || {};

    const msgs = Array.isArray(comms.recentMessages) ? comms.recentMessages : [];
    const latestPacket = extractLatestRadioPacket(msgs);

    lastRenderedSummary = {
      ...simMeta,
      linkState: String(comms.connectionState || "DISCONNECTED"),
      roomId: String(comms.roomId || "QW-V6-MRQA-QUANTUM-SYNC-ROOM"),
      wsUrl: comms.wsUrl ? String(comms.wsUrl) : null,
      clientId: comms.clientId ? String(comms.clientId) : null,
      connectedClients: Number(comms.connectedClients) || 0,
      latestPacket,
      canGeneratePropulsionEnergy: false,
      piiIncluded: false
    };

    const el = ensureDomElement();
    if (el) {
      const badgeColor =
        lastRenderedSummary.linkState === "CONNECTED" ? "#34d399" : "#fbbf24";
      const noteSuffix = lastRenderedSummary.latestPacket.note
        ? ` — ${lastRenderedSummary.latestPacket.note}`
        : "";

      el.innerHTML = [
        `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">`,
        `<strong style="color:#38bdf8;">QW-V6 WORLD COMMS</strong>`,
        `<span style="color:${badgeColor};font-weight:700;">${lastRenderedSummary.linkState}</span>`,
        `</div>`,
        `<div><strong>Room:</strong> ${lastRenderedSummary.roomId}</div>`,
        `<div><strong>Nodes Connected:</strong> ${lastRenderedSummary.connectedClients}</div>`,
        `<div><strong>Latest Packet:</strong> [${lastRenderedSummary.latestPacket.channel}] ${lastRenderedSummary.latestPacket.messageCode}${noteSuffix}</div>`
      ].join("");
    }

    return getSummary();
  }

  function getSummary() {
    return {
      ...lastRenderedSummary,
      latestPacket: { ...lastRenderedSummary.latestPacket }
    };
  }

  return {
    renderCommsHud,
    getSummary
  };
}function createDemoCommsAndGameSync(options = {}) {
  const session = options.session || window.__QUEBEC_WORLD_V6_QR_SESSION__ || {};
  const isReadonly = () => Boolean(session.readonly || window.__QUEBEC_WORLD_V6_QR_SESSION__?.readonly);
  let ws = null;
  let wsStatus = 'disconnected';
  const listeners = new Set();

  function notify(event) {
    listeners.forEach((cb) => cb(event));
  }

  function connectGateway(wsHint = session.wsHint) {
    if (!wsHint || typeof WebSocket === 'undefined') {
      return { ok: false, reason: 'no_ws_hint' };
    }
    try {
      const url = new URL(wsHint);
      if (session.qrToken) url.searchParams.set('qrToken', session.qrToken);
      url.searchParams.set('entity', 'K2026244798');
      url.searchParams.set('mode', 'operating_demo');
      ws = new WebSocket(url.toString());
      wsStatus = 'connecting';
      notify({ type: 'gateway_status', status: wsStatus, url: url.toString() });

      ws.addEventListener('open', () => {
        wsStatus = 'connected';
        notify({ type: 'gateway_status', status: wsStatus });
      });

      ws.addEventListener('message', (ev) => {
        try {
          const msg = JSON.parse(ev.data);
          notify({ type: 'gateway_message', payload: msg });
        } catch (_) {
          // Ignore non-JSON frame
        }
      });

      ws.addEventListener('close', () => {
        wsStatus = 'disconnected';
        notify({ type: 'gateway_status', status: wsStatus });
      });

      ws.addEventListener('error', () => {
        wsStatus = 'error';
        notify({ type: 'gateway_status', status: wsStatus });
      });

      return { ok: true, url: url.toString() };
    } catch (err) {
      return { ok: false, reason: err?.message || 'ws_connect_failed' };
    }
  }

  // Simulated in-demo call/text helper only — never invokes real carrier/PSTN/SMS APIs
  function simulateDemoComms({ channel = 'text', recipient = 'Demo Steward', message = 'Demo check-in' } = {}) {
    if (isReadonly()) {
      const blocked = {
        ok: false,
        simulated: true,
        carrierCall: false,
        reason: 'learner_readonly_lock',
        channel,
        recipient
      };
      notify({ type: 'comms_blocked', detail: blocked });
      return blocked;
    }

    const record = {
      ok: true,
      simulated: true,
      carrierCall: false,
      entity: 'K2026244798',
      releaseMode: 'operating_demo',
      channel: channel === 'call' ? 'simulated_voice_call' : 'simulated_demo_text',
      recipient,
      message,
      ts: new Date().toISOString()
    };

    if (ws && ws.readyState === 1) {
      ws.send(JSON.stringify({ type: 'demo_comms', data: record }));
    }
    notify({ type: 'comms_simulated', detail: record });
    return record;
  }

  function syncIndoorGameState({ room = 'Founder Control Bay', action = 'ping', payload = {} } = {}) {
    if (isReadonly()) {
      const blocked = {
        ok: false,
        simulated: true,
        reason: 'learner_readonly_lock',
        room,
        action
      };
      notify({ type: 'game_sync_blocked', detail: blocked });
      return blocked;
    }

    const syncEvent = {
      ok: true,
      simulated: true,
      entity: 'K2026244798',
      releaseMode: 'operating_demo',
      room,
      action,
      payload,
      ts: new Date().toISOString()
    };

    if (ws && ws.readyState === 1) {
      ws.send(JSON.stringify({ type: 'indoor_game_sync', data: syncEvent }));
    }
    window.dispatchEvent(new CustomEvent('qw:indoor-game-sync', { detail: syncEvent }));
    notify({ type: 'game_synced', detail: syncEvent });
    return syncEvent;
  }

  function subscribe(cb) {
    listeners.add(cb);
    return () => listeners.delete(cb);
  }

  return {
    connectGateway,
    simulateDemoComms,
    syncIndoorGameState,
    getGatewayStatus: () => wsStatus,
    subscribe
  };
}