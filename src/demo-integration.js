/* Quebec World V6 demo-only integration helpers.
 * This module has no payment, storefront, forex, or QBC redemption code.
 * Import and wire it from the scene entry point before treating it as integrated.
 */
export const DEMO_BUILD = Object.freeze({
  id: 'v6.0.0-demo1',
  mode: 'evaluation-only',
  commercialStatus: 'HOLD',
  watchStart: '2026-12-02',
  checkpoints: Object.freeze(['2026-12-04', '2026-12-05']),
  signoff: 'CE-SIGNOFF-V6.0.0-DEMO1-20261202'
});

const EPSILON = 1e-8;

/**
 * Move an X/Z footprint while sliding along axis-aligned obstacle bounds.
 * Obstacles: [{ minX, maxX, minZ, maxZ }]. Position is mutated and returned.
 * The caller should pass the desired delta for this frame; Y is untouched.
 */
export function resolveHorizontalMovement(position, delta, obstacles, radius = 0.35, iterations = 4) {
  if (!position || !delta || !Array.isArray(obstacles)) return position;
  const startX = Number(position.x) || 0;
  const startZ = Number(position.z) || 0;
  const dx = Number(delta.x) || 0;
  const dz = Number(delta.z) || 0;
  const r = Math.max(0, Number(radius) || 0);
  let x = startX;
  let z = startZ;

  // Resolve the axis with the larger requested displacement first, then the
  // other axis, preserving tangential movement instead of stopping entirely.
  const axes = Math.abs(dx) >= Math.abs(dz) ? [['x', dx], ['z', dz]] : [['z', dz], ['x', dx]];
  for (const [axis, amount] of axes) {
    if (Math.abs(amount) < EPSILON) continue;
    let candidate = axis === 'x' ? x + amount : z + amount;
    for (let pass = 0; pass < Math.max(1, iterations); pass++) {
      let corrected = false;
      for (const b of obstacles) {
        if (!b || !Number.isFinite(b.minX) || !Number.isFinite(b.maxX) ||
            !Number.isFinite(b.minZ) || !Number.isFinite(b.maxZ)) continue;
        const overlapsOtherAxis = axis === 'x'
          ? z + r > b.minZ && z - r < b.maxZ
          : x + r > b.minX && x - r < b.maxX;
        if (!overlapsOtherAxis) continue;
        const min = (axis === 'x' ? b.minX : b.minZ) - r;
        const max = (axis === 'x' ? b.maxX : b.maxZ) + r;
        const old = axis === 'x' ? x : z;
        if (old <= min && candidate > min && candidate < max) {
          candidate = min;
          corrected = true;
        } else if (old >= max && candidate < max && candidate > min) {
          candidate = max;
          corrected = true;
        }
      }
      if (!corrected) break;
    }
    if (axis === 'x') x = candidate;
    else z = candidate;
  }
  position.x = x;
  position.z = z;
  return position;
}

export const WORLD_MODES = Object.freeze([
  'exterior', 'building-interior', 'sandton', 'jozi-start', 'world-overview'
]);

/** Shared mode state for scene buttons, camera presets, and mobile controls. */
export function createModeController(initialMode = 'world-overview', onChange = () => {}) {
  let mode = WORLD_MODES.includes(initialMode) ? initialMode : 'world-overview';
  return Object.freeze({
    get mode() { return mode; },
    set(nextMode, details = {}) {
      if (!WORLD_MODES.includes(nextMode)) return false;
      const previous = mode;
      mode = nextMode;
      onChange({ mode, previous, ...details });
      document.dispatchEvent(new CustomEvent('qw:modechange', { detail: { mode, previous, ...details } }));
      return true;
    }
  });
}

/** Bind the requested inspector IDs. Actions are supplied by the scene owner. */
export function bindDeviceInspector(actions = {}) {
  const panel = document.getElementById('devicePanel');
  const title = document.getElementById('deviceTitle');
  const text = document.getElementById('deviceText');
  const actionHost = document.getElementById('deviceActions');
  const close = document.getElementById('deviceClose');
  if (!panel || !title || !text || !actionHost || !close) return null;

  const hide = () => { panel.hidden = true; };
  close.addEventListener('click', hide);
  return Object.freeze({
    open(device) {
      title.textContent = String(device?.title || 'Device');
      text.textContent = String(device?.text || 'Demo interaction only.');
      actionHost.replaceChildren();
      for (const item of (device?.actions || [])) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = String(item.label || 'Inspect');
        button.addEventListener('click', () => actions[item.action]?.(device));
        actionHost.append(button);
      }
      panel.hidden = false;
    },
    close: hide
  });
}
