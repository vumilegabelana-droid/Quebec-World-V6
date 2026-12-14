export function clampNpcCount(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.max(0, Math.min(130, Math.round(num)));
}

export function createWorldLayoutBridgeController(options = {}) {
  const state = {
    entity: 'K2026244798',
    releaseMode: 'operating_demo',
    liveLaunchEnabled: false,
    readonly: Boolean(options.readonly),
    world: options.world || 'Jozi CBD',
    npcCount: clampNpcCount(options.npcCount ?? 24),
    landmarks: Array.isArray(options.landmarks) && options.landmarks.length
      ? [...options.landmarks]
      : [
          { id: 'lm-jozi-tower', name: 'Nelson Mandela Bridge', district: 'Jozi CBD', source: 'drive_registered' },
          { id: 'lm-sandton-hub', name: 'Sandton Central Atrium', district: 'Sandton', source: 'drive_registered' },
          { id: 'lm-glendale-dock', name: 'Glendale Civic Pier', district: 'Glendale', source: 'drive_registered' },
          { id: 'lm-durban-port', name: 'Durban Harbour Bay', district: 'Durban', source: 'drive_registered' },
          { id: 'lm-pta-bay', name: 'Pretoria R&D Bay', district: 'Pretoria Project Bay', source: 'drive_registered' }
        ]
  };

  const subscribers = new Set();
  let bridgeSocket = null;

  function emit(type, payload = {}) {
    const snapshot = getState();
    subscribers.forEach((cb) => cb({ type, payload, state: snapshot }));
  }

  function setReadonly(flag) {
    state.readonly = Boolean(flag);
    emit('readonly_updated', { readonly: state.readonly });
    return getState();
  }

  function setNpcCount(count) {
    if (state.readonly) {
      return { ok: false, reason: 'learner_readonly_lock', state: getState() };
    }
    state.npcCount = clampNpcCount(count);
    emit('npc_count_updated', { npcCount: state.npcCount });
    sendBridgeMessage('npc:set_count', { npcCount: state.npcCount, world: state.world });
    return { ok: true, state: getState() };
  }

  function setWorld(worldName) {
    if (state.readonly) {
      return { ok: false, reason: 'learner_readonly_lock', state: getState() };
    }
    if (typeof worldName === 'string' && worldName.trim()) {
      state.world = worldName.trim();
      emit('world_changed', { world: state.world });
      sendBridgeMessage('world:select', { world: state.world });
    }
    return { ok: true, state: getState() };
  }

  function renameLandmarkStandard(landmarkId, standardName) {
    if (state.readonly) {
      return { ok: false, reason: 'learner_readonly_lock', state: getState() };
    }
    if (!standardName || /^grid[\s_-]?\d+/i.test(standardName.trim())) {
      return { ok: false, reason: 'grid_label_disallowed', state: getState() };
    }
    const item = state.landmarks.find((l) => l.id === landmarkId);
    if (!item) return { ok: false, reason: 'landmark_not_found', state: getState() };
    item.name = standardName.trim();
    emit('landmark_renamed', { landmark: { ...item } });
    sendBridgeMessage('landmark:update', { landmark: item });
    return { ok: true, state: getState() };
  }

  function sendBridgeMessage(eventType, data) {
    if (!bridgeSocket || bridgeSocket.readyState !== 1) return false;
    bridgeSocket.send(JSON.stringify({
      type: 'qw_v6_bridge',
      event: eventType,
      entity: state.entity,
      releaseMode: 'operating_demo',
      liveLaunchEnabled: false,
      readonly: state.readonly,
      data,
      ts: Date.now()
    }));
    return true;
  }

  function attachGatewaySocket(socket) {
    bridgeSocket = socket;
    if (!socket) return;
    socket.addEventListener('message', (ev) => {
      try {
        const msg = JSON.parse(ev.data);
        if (msg.event === 'npc:set_count' && typeof msg.data?.npcCount !== 'undefined' && !state.readonly) {
          state.npcCount = clampNpcCount(msg.data.npcCount);
          emit('npc_count_synced', { npcCount: state.npcCount });
        } else if (msg.event === 'world:select' && msg.data?.world && !state.readonly) {
          state.world = String(msg.data.world);
          emit('world_synced', { world: state.world });
        }
      } catch (_) {
        // Ignore malformed frame
      }
    });
  }

  function getState() {
    return {
      entity: state.entity,
      releaseMode: state.releaseMode,
      liveLaunchEnabled: false,
      readonly: state.readonly,
      world: state.world,
      npcCount: state.npcCount,
      landmarks: state.landmarks.map((l) => ({ ...l }))
    };
  }

  function subscribe(cb) {
    subscribers.add(cb);
    return () => subscribers.delete(cb);
  }

  return {
    getState,
    setReadonly,
    setNpcCount,
    setWorld,
    renameLandmarkStandard,
    attachGatewaySocket,
    sendBridgeMessage,
    subscribe
  };
}