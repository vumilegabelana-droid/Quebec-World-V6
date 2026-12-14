import { parseQrQueryParams, loadQrRegistry, verifyQrSession } from './github-qr-session-verifier.js';

export async function runQuebecWorldQrStartupHook(options = {}) {
  const registryUrl = options.registryUrl || './qr-distribution-registry.json';
  const sceneController = options.sceneController || window.QuebecSceneController || null;
  const parsed = parseQrQueryParams(options.search || window.location.search);

  let session;
  try {
    const registry = await loadQrRegistry(registryUrl);
    session = verifyQrSession(parsed, registry);
  } catch (err) {
    const isLearner = parsed.tier === 'learner_readonly';
    session = {
      valid: false,
      reason: 'registry_unavailable',
      error: err?.message || 'Registry load error',
      qrToken: parsed.qrToken || null,
      entity: 'K2026244798',
      releaseMode: 'operating_demo',
      liveLaunchEnabled: false,
      accessTier: isLearner ? 'learner_readonly' : 'demo_tester',
      readonly: true,
      page: parsed.page || 'overview',
      world: parsed.world || 'Jozi CBD',
      wsHint: parsed.wsHint || null
    };
  }

  // Enforce operating_demo and learner_readonly sandbox lock on scene controller
  if (sceneController) {
    if (typeof sceneController.setReleaseMode === 'function') {
      sceneController.setReleaseMode('operating_demo', { liveLaunchEnabled: false });
    }
    if (typeof sceneController.setReadonly === 'function') {
      sceneController.setReadonly(Boolean(session.readonly));
    }
    if (typeof sceneController.setWorld === 'function' && session.world) {
      sceneController.setWorld(session.world);
    }
    if (typeof sceneController.applyQrSession === 'function') {
      sceneController.applyQrSession(session);
    }
  }

  window.__QUEBEC_WORLD_V6_QR_SESSION__ = Object.freeze({
    ...session,
    releaseMode: 'operating_demo',
    liveLaunchEnabled: false,
    bootedAt: new Date().toISOString()
  });

  window.dispatchEvent(new CustomEvent('qw:qr-session-ready', {
    detail: window.__QUEBEC_WORLD_V6_QR_SESSION__
  }));

  return window.__QUEBEC_WORLD_V6_QR_SESSION__;
}