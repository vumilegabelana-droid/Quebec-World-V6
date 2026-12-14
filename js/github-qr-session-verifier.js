export function parseQrQueryParams(search = window.location.search) {
  const params = new URLSearchParams(search || '');
  return {
    qrToken: (params.get('qrToken') || '').trim(),
    tier: (params.get('tier') || 'demo_tester').trim(),
    page: (params.get('page') || 'overview').trim(),
    world: (params.get('world') || 'Jozi CBD').trim(),
    mode: (params.get('mode') || 'operating_demo').trim(),
    wsHint: (params.get('wsHint') || '').trim()
  };
}

export async function loadQrRegistry(registryUrl = './qr-distribution-registry.json') {
  const res = await fetch(registryUrl, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`Failed to load QR registry (${res.status})`);
  }
  return res.json();
}

export function verifyQrSession(parsedParams, registry) {
  const policy = registry?.runtimePolicy || {};
  const tokens = Array.isArray(registry?.tokens) ? registry.tokens : [];
  const token = parsedParams.qrToken;

  // Fallback for direct demo loads without a qrToken query string
  if (!token) {
    const isLearner = parsedParams.tier === 'learner_readonly';
    return {
      valid: true,
      mode: 'unauthenticated_demo_fallback',
      qrToken: null,
      entity: 'K2026244798',
      releaseMode: 'operating_demo',
      liveLaunchEnabled: false,
      accessTier: isLearner ? 'learner_readonly' : 'demo_tester',
      readonly: isLearner,
      page: parsedParams.page || 'overview',
      world: parsedParams.world || 'Jozi CBD',
      wsHint: parsedParams.wsHint || null
    };
  }

  const record = tokens.find((entry) => entry.token === token);
  if (!record) {
    return {
      valid: false,
      reason: 'token_not_found',
      qrToken: token,
      entity: 'K2026244798',
      releaseMode: 'operating_demo',
      liveLaunchEnabled: false,
      accessTier: 'learner_readonly',
      readonly: true,
      page: 'schools',
      world: parsedParams.world || 'Jozi CBD',
      wsHint: parsedParams.wsHint || null
    };
  }

  const isReadonly =
    record.accessTier === 'learner_readonly' ||
    Boolean(record.readonly) ||
    parsedParams.tier === 'learner_readonly';

  return {
    valid: true,
    mode: 'registry_verified',
    qrToken: record.token,
    entity: record.entity || 'K2026244798',
    releaseMode: policy.releaseMode || 'operating_demo',
    liveLaunchEnabled: false,
    accessTier: isReadonly ? 'learner_readonly' : (record.accessTier || 'demo_tester'),
    readonly: isReadonly,
    page: parsedParams.page || record.page || 'overview',
    world: parsedParams.world || record.world || 'Jozi CBD',
    wsHint: parsedParams.wsHint || record.wsHint || null,
    sha256: record.sha256 || null
  };
}