
export function mountQrSessionBanner(session = {}, options = {}) {
  const container = options.container || document.body;
  const existing = document.getElementById('qw-v6-qr-banner');
  if (existing) existing.remove();

  const banner = document.createElement('div');
  banner.id = 'qw-v6-qr-banner';
  banner.setAttribute('role', 'status');
  banner.setAttribute('aria-live', 'polite');

  const isReadonly = Boolean(session.readonly);
  const isValid = session.valid !== false;

  banner.style.cssText = [
    'position:fixed',
    'top:10px',
    'left:10px',
    'z-index:99990',
    'display:flex',
    'flex-wrap:wrap',
    'align-items:center',
    'gap:8px',
    'padding:8px 12px',
    'border-radius:8px',
    'font-family:ui-sans-serif,system-ui,-apple-system,sans-serif',
    'font-size:12px',
    'color:#f1f5f9',
    `background:${!isValid ? 'rgba(127,29,29,0.92)' : isReadonly ? 'rgba(120,53,15,0.92)' : 'rgba(15,23,42,0.9)'}`,
    `border:1px solid ${!isValid ? '#f87171' : isReadonly ? '#fbbf24' : '#38bdf8'}`,
    'backdrop-filter:blur(6px)'
  ].join(';');

  const tokenText = session.qrToken ? `QR: ${session.qrToken}` : 'QR: DEMO-DIRECT';
  const modeText = `MODE: operating_demo · ENTITY: ${session.entity || 'K2026244798'}`;
  const lockText = isReadonly
    ? 'READ-ONLY CLASSROOM LEARNER SANDBOX (Mutations Locked)'
    : !isValid
      ? `UNVERIFIED (${session.reason || 'locked'}) — Read-Only`
      : `TIER: ${session.accessTier || 'demo_tester'}`;

  banner.innerHTML = `
    <span style="font-weight:700;color:#7dd3fc;">${escapeHtml(tokenText)}</span>
    <span>·</span>
    <span>${escapeHtml(modeText)}</span>
    <span style="padding:2px 7px;border-radius:999px;font-weight:600;background:rgba(255,255,255,0.12);color:${isReadonly || !isValid ? '#fde68a' : '#86efac'};">
      ${escapeHtml(lockText)}
    </span>
  `;

  container.appendChild(banner);
  return {
    element: banner,
    unmount: () => banner.remove()
  };
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}