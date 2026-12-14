import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { WebSocketServer } from 'ws';

const MUTATING_EVENTS = new Set([
  'npc:set_count',
  'world:select',
  'landmark:update',
  'demo_comms',
  'indoor_game_sync',
  'mutate',
  'state:write'
]);

export function createGatewayQrGate(options = {}) {
  const port = options.port || 8787;
  const registryPath = options.registryPath || path.resolve(process.cwd(), 'qr-distribution-registry.json');
  const activeTokens = new Map(); // qrToken -> { sessionId, accessTier, readonly, connectedAt }

  function readRegistry() {
    const raw = fs.readFileSync(registryPath, 'utf8');
    return JSON.parse(raw);
  }

  function validateToken(qrToken, requestedTier = '') {
    if (!qrToken || typeof qrToken !== 'string') {
      return { valid: false, reason: 'missing_qr_token' };
    }
    let registry;
    try {
      registry = readRegistry();
    } catch (_) {
      return { valid: false, reason: 'registry_unreadable' };
    }

    const allowDupes = Boolean(registry?.runtimePolicy?.allowDuplicateSessions);
    const tokens = Array.isArray(registry?.tokens) ? registry.tokens : [];
    const record = tokens.find((t) => t.token === qrToken);

    if (!record) {
      return { valid: false, reason: 'unknown_qr_token' };
    }

    if (!allowDupes && activeTokens.has(qrToken)) {
      return { valid: false, reason: 'duplicate_qr_session_blocked' };
    }

    const readonly =
      record.accessTier === 'learner_readonly' ||
      Boolean(record.readonly) ||
      requestedTier === 'learner_readonly';

    return {
      valid: true,
      qrToken: record.token,
      entity: record.entity || 'K2026244798',
      releaseMode: 'operating_demo',
      liveLaunchEnabled: false,
      accessTier: readonly ? 'learner_readonly' : (record.accessTier || 'demo_tester'),
      readonly
    };
  }

  function registerSession(qrToken, sessionId, accessTier, readonly) {
    activeTokens.set(qrToken, {
      sessionId,
      accessTier,
      readonly,
      connectedAt: new Date().toISOString()
    });
  }

  function releaseSession(qrToken, sessionId) {
    const current = activeTokens.get(qrToken);
    if (current && (!sessionId || current.sessionId === sessionId)) {
      activeTokens.delete(qrToken);
    }
  }

  function handleHttpRequest(req, res) {
    const url = new URL(req.url, `http://127.0.0.1:${port}`);
    if (url.pathname !== '/qr-handshake') {
      return false;
    }

    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    const qrToken = (url.searchParams.get('qrToken') || '').trim();
    const tier = (url.searchParams.get('tier') || '').trim();
    const check = validateToken(qrToken, tier);

    if (!check.valid) {
      res.statusCode = check.reason === 'duplicate_qr_session_blocked' ? 409 : 403;
      res.end(JSON.stringify({
        ok: false,
        port,
        entity: 'K2026244798',
        releaseMode: 'operating_demo',
        liveLaunchEnabled: false,
        reason: check.reason
      }));
      return true;
    }

    const sessionId = crypto.randomUUID();
    registerSession(check.qrToken, sessionId, check.accessTier, check.readonly);

    res.statusCode = 200;
    res.end(JSON.stringify({
      ok: true,
      port,
      sessionId,
      qrToken: check.qrToken,
      entity: check.entity,
      releaseMode: 'operating_demo',
      liveLaunchEnabled: false,
      accessTier: check.accessTier,
      readonly: check.readonly
    }));
    return true;
  }

  function attachWebSocketGate(httpServer) {
    const wss = new WebSocketServer({ noServer: true });

    httpServer.on('upgrade', (req, socket, head) => {
      const url = new URL(req.url, `http://127.0.0.1:${port}`);
      const qrToken = (url.searchParams.get('qrToken') || '').trim();
      const tier = (url.searchParams.get('tier') || '').trim();
      const check = validateToken(qrToken, tier);

      if (!check.valid) {
        socket.write('HTTP/1.1 403 Forbidden\r\nContent-Type: text/plain\r\n\r\nQR session rejected\r\n');
        socket.destroy();
        return;
      }

      wss.handleUpgrade(req, socket, head, (ws) => {
        const sessionId = crypto.randomUUID();
        registerSession(check.qrToken, sessionId, check.accessTier, check.readonly);
        ws.qwSession = {
          sessionId,
          qrToken: check.qrToken,
          accessTier: check.accessTier,
          readonly: check.readonly
        };

        ws.send(JSON.stringify({
          type: 'qr_handshake_accepted',
          sessionId,
          qrToken: check.qrToken,
          entity: 'K2026244798',
          releaseMode: 'operating_demo',
          liveLaunchEnabled: false,
          accessTier: check.accessTier,
          readonly: check.readonly
        }));

        ws.on('message', (raw) => {
          let parsed;
          try {
            parsed = JSON.parse(String(raw));
          } catch (_) {
            ws.send(JSON.stringify({ type: 'error', reason: 'invalid_json' }));
            return;
          }

          const eventName = parsed?.event || parsed?.type || '';
          const isMutating = MUTATING_EVENTS.has(eventName) || Boolean(parsed?.mutate);

          if (ws.qwSession.readonly && isMutating) {
            ws.send(JSON.stringify({
              type: 'command_blocked',
              reason: 'learner_readonly_lock',
              event: eventName
            }));
            return;
          }

          ws.send(JSON.stringify({
            type: 'ack',
            event: eventName,
            releaseMode: 'operating_demo',
            liveLaunchEnabled: false,
            ts: Date.now()
          }));
        });

        ws.on('close', () => {
          releaseSession(ws.qwSession.qrToken, ws.qwSession.sessionId);
        });
      });
    });

    return wss;
  }

  return {
    port,
    validateToken,
    handleHttpRequest,
    attachWebSocketGate,
    getActiveSessions: () => Array.from(activeTokens.entries())
  };
}

export function attachGatewayQrMiddleware(httpServer, options = {}) {
  const gate = createGatewayQrGate(options);
  httpServer.on('request', (req, res, next) => {
    const handled = gate.handleHttpRequest(req, res);
    if (!handled && typeof next === 'function') next();
  });
  gate.attachWebSocketGate(httpServer);
  return gate;
}