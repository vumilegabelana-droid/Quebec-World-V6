export function createDemoCommsAndGameSync(options = {}) {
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