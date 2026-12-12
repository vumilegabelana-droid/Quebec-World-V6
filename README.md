# QUEBEC WORLD V6 — 
Unified Prototype

**Demo candidate:** full-3D web prototype. This is not a production release.

## Fixed demonstration launch

Use this single URL for sponsor and user demos:

**https://vumilegabelana-droid.github.io/Quebec-World-V6/**

The root launcher opens `world-3d.html`. Share the root URL, not a feature-specific page. The Pages deployment must finish successfully before a demo session; after deployment, run the checks in [`DEMO-TEST-CHECKLIST.md`](./DEMO-TEST-CHECKLIST.md) on both desktop and mobile. Do not describe the candidate as tested or locked until those checks pass on the target devices.

## Full 3D experience

- [`world-3d.html`](./world-3d.html) — unified 3D city streets, 24 Grid buildings, Landmark-01, and selectable room templates
- [`street-01.html`](./street-01.html) — separate street-level prototype
- [`prototype-buildings.html`](./prototype-buildings.html) — detailed procedural building-block prototype
- [`build-012.html`](./build-012.html) — schematic 3D / QIA / Durban / transport preview
- [`founder-mobile.html`](./founder-mobile.html) — redirects to the unified full-3D world
- [`DEMO-TEST-CHECKLIST.md`](./DEMO-TEST-CHECKLIST.md) — desktop and mobile acceptance checklist

## Demo lock procedure

1. Test the fixed launch URL on the desktop and mobile target devices, using the checklist.
2. Confirm Pages deployment succeeded for the candidate commit.
3. Record the tested commit SHA, device/browser versions, date, and any known issues in the checklist.
4. Freeze changes to the demo candidate during sponsor presentations. Make future work on a separate development branch and update the demo only after rerunning the checklist.

The pages load Three.js and OrbitControls from a public CDN, so demos require internet access and WebGL support. City and building geometry is procedural concept art, not surveyed or geospatially accurate architecture. Room templates are illustrative.

No authentication, database, live Unreal connection, multiplayer, real bookings, payments, live dispatch, or production records are connected. This project is not production-approved.

Other project pages include [`operations.html`](./operations.html), [`modules.html`](./modules.html), [`blueprint.html`](./blueprint.html), and [`relationship-private-life.html`](./relationship-private-life.html).
# QUEBEC WORLD V6 — MANUAL COPY-AND-PASTE COMMIT CHECKLIST
Entity: K2026244798 | Founder & Virtual Landlord: Vumile Vincent Gabelana | Mode: operating_demo
Repository: vumilegabelana-droid/Quebec-World-V6 | Custody: Manual Copy-Paste Only

## 1. Repository Root Files (Commit Manually)
- [ ] `qr-distribution-registry.json` (minted unique QR tokens, deep-links, SHA-256 digests, entity & operating_demo lock)
- [ ] `quebec-world-qr-github-distributor.html` (internal unique QR minting, batching, PNG export & JSON registry builder)
- [ ] `founder-20-pages-es-module.js` (20 control-center pages, worlds list, router & operating_demo config)
- [ ] `world-layout-bridge-controller.js` (standard landmark labels, clamped NPC count 0-130 & bridge message sync)
- [ ] `github-qr-session-verifier.js` (URL param parser & registry verification with learner_readonly sandbox lock)
- [ ] `quebec-world-qr-startup-hook.js` (page-load boot hook wiring QR status into scene controller)
- [ ] `github-qr-ui-banner.js` (status badge & read-only classroom learner banner)
- [ ] `demo-comms-and-game-sync.js` (simulated call/text & indoor game sync helpers with zero real carrier calls)
- [ ] `demo-comms-toast-widget.js` (floating HUD toast notifications for simulated comms & game sync)

## 2. index.html Paste Target
- [ ] Paste the `<script type="module">` boot snippet right before `</body>` so `mountQrSessionBanner`, `createDemoCommsAndGameSync`, and `mountDemoCommsToastWidget` initialize on load and connect to `:8787` when `wsHint` is present.

## 3. Local :8787 Gateway Paste Target
- [ ] Place `gateway-8787-qr-session-gate.js` and `gateway-8787-wiring-example.js` alongside your `:8787` gateway server and attach `attachGatewayQrMiddleware(server, { port: 8787 })` to enforce `/qr-handshake`, block duplicate QR sessions, and lock mutating commands in `learner_readonly` mode.

## 4. Pre-Commit Verification
- [ ] Confirm `liveLaunchEnabled` remains `false` and `releaseMode` remains `"operating_demo"`.
- [ ] Confirm zero personal/PII data is stored in `qr-distribution-registry.json` or committed scripts.
- [ ] Manually inspect and paste/commit each file into `vumilegabelana-droid/Quebec-World-V6`.
- export function createUserQrPassRegistration({
  baseUrl = 'https://vumilegabelana-droid.github.io/Quebec-World-V6/',
  registryTokens = [],
  onPassIssued = null
} = {}) {
  const knownTokens = new Set(
    Array.isArray(registryTokens) ? registryTokens.map((t) => t.token) : []
  );

  function generatePassId(prefix = 'QW-V6-PASS') {
    let candidate = '';
    do {
      const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
      const seq = String(Math.floor(100 + Math.random() * 900));
      candidate = `${prefix}-${seq}-${rand}`;
    } while (knownTokens.has(candidate));
    knownTokens.add(candidate);
    return candidate;
  }

  function build3dLaunchUrl({ token, tier = 'demo_tester', world = 'Jozi CBD', page = 'overview', wsHint = '' }) {
    const url = new URL(baseUrl);
    url.searchParams.set('qrToken', token);
    url.searchParams.set('tier', tier);
    url.searchParams.set('world', world);
    url.searchParams.set('page', page);
    url.searchParams.set('mode', 'operating_demo');
    if (wsHint) url.searchParams.set('wsHint', wsHint);
    return url.toString();
  }

  function drawPassCardCanvas(canvas, passRecord) {
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    canvas.width = 360;
    canvas.height = 190;

    // High-contrast light card with dark text for reliable camera/screen clarity
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3;
    ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('QUEBEC WORLD V6 · 3D DEMO PASS', 20, 34);

    ctx.font = '12px monospace';
    ctx.fillText(`ENTITY: K2026244798 (operating_demo)`, 20, 56);
    ctx.fillText(`PASS ID: ${passRecord.token}`, 20, 76);
    ctx.fillText(`ALIAS: ${passRecord.alias} · TIER: ${passRecord.tier}`, 20, 96);
    ctx.fillText(`WORLD: ${passRecord.world}`, 20, 116);

    // Visual token stripe (for display/verification badge; pair with direct link or ISO QR encoder for camera scan)
    const seed = passRecord.token.split('').reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) % 1000000007, 7);
    for (let i = 0; i < 64; i++) {
      const bit = ((seed >> (i % 24)) ^ (i * 7)) & 1;
      if (bit === 1) {
        ctx.fillRect(20 + i * 5, 130, 3.5, 22);
      }
    }

    ctx.font = '10px monospace';
    ctx.fillText('NO THIRD-PARTY APP REQUIRED · DEMO MODE ONLY', 20, 170);
    return canvas.toDataURL('image/png');
  }

  function mountRegistrationForm(container, options = {}) {
    if (!container) return null;
    container.innerHTML = `
      <form id="qw-reg-form" style="display:grid;gap:10px;max-width:420px;padding:14px;border:1px solid #334155;border-radius:10px;background:#0f172a;color:#f8fafc;font-family:system-ui,sans-serif;">
        <div style="font-weight:700;font-size:15px;">3D Demo Registration &amp; Pass Generator</div>
        <label style="display:grid;gap:4px;font-size:12px;color:#cbd5e1;">
          Player Alias (no personal info)
          <input name="alias" type="text" maxlength="24" placeholder="Guest-01" required style="padding:8px;border-radius:6px;border:1px solid #475569;background:#020617;color:#fff;" />
        </label>
        <label style="display:grid;gap:4px;font-size:12px;color:#cbd5e1;">
          Starting World
          <select name="world" style="padding:8px;border-radius:6px;border:1px solid #475569;background:#020617;color:#fff;">
            <option value="Jozi CBD">Jozi CBD</option>
            <option value="Sandton">Sandton</option>
            <option value="Glendale">Glendale</option>
            <option value="Durban">Durban</option>
            <option value="Pretoria Project Bay">Pretoria Project Bay</option>
          </select>
        </label>
        <label style="display:grid;gap:4px;font-size:12px;color:#cbd5e1;">
          Session Tier
          <select name="tier" style="padding:8px;border-radius:6px;border:1px solid #475569;background:#020617;color:#fff;">
            <option value="demo_tester">demo_tester</option>
            <option value="learner_readonly">learner_readonly (Read-Only Sandbox)</option>
          </select>
        </label>
        <button type="submit" style="padding:9px 12px;border:0;border-radius:6px;background:#38bdf8;color:#041019;font-weight:700;cursor:pointer;">
          Register &amp; Generate 3D Pass
        </button>
        <div id="qw-reg-result" style="display:none;grid-gap:8px;margin-top:4px;">
          <canvas id="qw-pass-canvas" style="width:100%;border-radius:6px;"></canvas>
          <a id="qw-launch-3d" href="#" style="text-align:center;padding:8px 10px;border-radius:6px;background:#22c55e;color:#052e16;font-weight:700;text-decoration:none;">
            Enter 3D Game Now
          </a>
          <a id="qw-download-pass" download="qw-v6-pass.png" style="text-align:center;font-size:12px;color:#7dd3fc;">
            Download Pass PNG
          </a>
        </div>
      </form>
    `;

    const form = container.querySelector('#qw-reg-form');
    const resultBox = container.querySelector('#qw-reg-result');
    const canvas = container.querySelector('#qw-pass-canvas');
    const launchLink = container.querySelector('#qw-launch-3d');
    const downloadLink = container.querySelector('#qw-download-pass');

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const rawAlias = String(fd.get('alias') || 'Demo-Player').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 20) || 'Demo-Player';
      const world = String(fd.get('world') || 'Jozi CBD');
      const tier = String(fd.get('tier') || 'demo_tester');
      const token = generatePassId();
      const launchUrl = build3dLaunchUrl({
        token,
        tier,
        world,
        wsHint: options.wsHint || ''
      });

      const passRecord = {
        token,
        alias: rawAlias,
        world,
        tier,
        readonly: tier === 'learner_readonly',
        entity: 'K2026244798',
        releaseMode: 'operating_demo',
        liveLaunchEnabled: false,
        launchUrl,
        createdAt: new Date().toISOString()
      };

      const pngDataUrl = drawPassCardCanvas(canvas, passRecord);
      launchLink.href = launchUrl;
      if (pngDataUrl) downloadLink.href = pngDataUrl;
      downloadLink.download = `${token}.png`;
      resultBox.style.display = 'grid';

      if (typeof onPassIssued === 'function') {// Pure JS ISO/IEC 18004 QR Code Generator (Version 2-L, Byte mode, up to 32 bytes)
// Zero third-party apps or external network APIs.

const GF256_EXP = new Uint8Array(512);
const GF256_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF256_EXP[i] = x;
    GF256_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) {
    GF256_EXP[i] = GF256_EXP[i - 255];
  }
})();

function gfMul(a, b) {
  if (a === 0 || b === 0) return 0;
  return GF256_EXP[(GF256_LOG[a] + GF256_LOG[b]) % 255];
}

function reedSolomonGeneratorPoly(ecLen) {
  let poly = [1];
  for (let i = 0; i < ecLen; i++) {
    const next = new Array(poly.length + 1).fill(0);
    const factor = GF256_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function computeEcCodewords(dataBytes, ecLen) {
  const gen = reedSolomonGeneratorPoly(ecLen);
  const msg = dataBytes.concat(new Array(ecLen).fill(0));
  for (let i = 0; i < dataBytes.length; i++) {
    const coef = msg[i];
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j++) {
        msg[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return msg.slice(dataBytes.length);
}

// Format bits for ECC level L (01) + mask pattern (0..7)
const FORMAT_BITS_L = [
  0x77c4, 0x72f3, 0x7daa, 0x789d, 0x662f, 0x6318, 0x6c41, 0x6976
];

// Version 2-L parameters: 25x25 grid, 34 data codewords, 10 EC codewords (44 total)
export function encodeQrV2LMatrix(text) {
  const utf8 = new TextEncoder().encode(String(text));
  const maxBytes = 32; // 34 data codewords * 8 bits = 272 bits; 4 (mode) + 8 (len) + 32*8 (data) + 4 (term) = 272 bits
  if (utf8.length === 0 || utf8.length > maxBytes) {
    throw new Error(`QR V2-L supports 1-${maxBytes} UTF-8 bytes (got ${utf8.length}). Shorten URL/payload.`);
  }

  const bits = [];
  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
  };

  pushBits(0b0100, 4);          // Byte mode indicator
  pushBits(utf8.length, 8);    // Character count (8-bit for V1-9 byte mode)
  for (const b of utf8) pushBits(b, 8);
  pushBits(0, Math.min(4, 272 - bits.length)); // Terminator
  while (bits.length % 8 !== 0) bits.push(0);

  const dataBytes = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
    dataBytes.push(byte);
  }
  const padBytes = [0xec, 0x11];
  let padIdx = 0;
  while (dataBytes.length < 34) {
    dataBytes.push(padBytes[padIdx % 2]);
    padIdx++;
  }

  const ecBytes = computeEcCodewords(dataBytes, 10);
  const fullCodewords = dataBytes.concat(ecBytes);

  const size = 25;
  const grid = Array.from({ length: size }, () => Array(size).fill(null));
  const reserved = Array.from({ length: size }, () => Array(size).fill(false));

  function placeFinder(r0, c0) {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = r0 + r;
        const cc = c0 + c;
        if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
        const inBox = r >= 0 && r <= 6 && c >= 0 && c <= 6;
        const border = r === 0 || r === 6 || c === 0 || c === 6;
        const center = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[rr][cc] = inBox && (border || center) ? 1 : 0;
        reserved[rr][cc] = true;
      }
    }
  }

  function placeAlignment(r0, c0) {
    for (let r = -2; r <= 2; r++) {
      for (let c = -2; c <= 2; c++) {
        const rr = r0 + r;
        const cc = c0 + c;
        if (reserved[rr][cc]) continue;
        const dark = Math.max(Math.abs(r), Math.abs(c)) !== 1;
        grid[rr][cc] = dark ? 1 : 0;
        reserved[rr][cc] = true;
      }
    }
  }

  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);
  placeAlignment(18, 18); // Version 2 alignment center

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    const val = i % 2 === 0 ? 1 : 0;
    if (!reserved[6][i]) { grid[6][i] = val; reserved[6][i] = true; }
    if (!reserved[i][6]) { grid[i][6] = val; reserved[i][6] = true; }
  }

  // Dark module
  grid[size - 8][8] = 1;
  reserved[size - 8][8] = true;

  // Reserve format info areas
  for (let i = 0; i < 9; i++) {
    if (i < size) { reserved[8][i] = true; reserved[i][8] = true; }
  }
  for (let i = 0; i < 8; i++) {
    reserved[8][size - 1 - i] = true;
    reserved[size - 1 - i][8] = true;
  }

  // Data placement (upward/downward zig-zag)
  const msgBits = [];
  for (const cw of fullCodewords) {
    for (let b = 7; b >= 0; b--) msgBits.push((cw >> b) & 1);
  }

  let bitPtr = 0;
  let goingUp = true;
  for (let col = size - 1; col >= 1; col -= 2) {
    if (col === 6) col = 5; // Skip vertical timing column
    for (let step = 0; step < size; step++) {
      const row = goingUp ? size - 1 - step : step;
      for (let dCol = 0; dCol <= 1; dCol++) {
        const c = col - dCol;
        if (reserved[row][c]) continue;
        const rawBit = bitPtr < msgBits.length ? msgBits[bitPtr++] : 0;
        // Apply mask pattern 0: (row + col) % 2 === 0
        const masked = ((row + c) % 2 === 0) ? (rawBit ^ 1) : rawBit;
        grid[row][c] = masked;
      }
    }
    goingUp = !goingUp;
  }

  // Write format bits for ECC L + Mask 0
  const fmt = FORMAT_BITS_L[0];
  const fmtBits = [];
  for (let i = 14; i >= 0; i--) fmtBits.push((fmt >> i) & 1);

  const aroundTopLeft = [
    [0, 8], [1, 8], [2, 8], [3, 8], [4, 8], [5, 8], [7, 8], [8, 8],
    [8, 7], [8, 5], [8, 4], [8, 3], [8, 2], [8, 1], [8, 0]
  ];
  aroundTopLeft.forEach(([r, c], idx) => { grid[r][c] = fmtBits[idx]; });

  for (let i = 0; i < 7; i++) grid[size - 1 - i][8] = fmtBits[i];
  for (let i = 7; i < 15; i++) grid[8][size - 15 + i] = fmtBits[i];

  return grid;
}

export function renderQrToCanvas(canvas, text, { quietZone = 4, modulePx = 8 } = {}) {
  const matrix = encodeQrV2LMatrix(text);
  const totalModules = matrix.length + quietZone * 2;
  canvas.width = totalModules * modulePx;
  canvas.height = totalModules * modulePx;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#000000';
  for (let r = 0; r < matrix.length; r++) {
    for (let c = 0; c < matrix.length; c++) {
      if (matrix[r][c] === 1) {
        ctx.fillRect(
          (c + quietZone) * modulePx,
          (r + quietZone) * modulePx,
          modulePx,
          modulePx
        );
      }
    }
  }
  return canvas.toDataURL('image/png');
}

export function mountCameraQrRegistration(container, {
  baseUrl = 'https://vumilegabelana-droid.github.io/Quebec-World-V6/',
  onIssued = null
} = {}) {
  if (!container) return null;
  container.innerHTML = `
    <div style="display:grid;gap:12px;max-width:380px;padding:14px;border:1px solid #334155;border-radius:10px;background:#0f172a;color:#f8fafc;font-family:system-ui,sans-serif;">
      <div style="font-weight:700;font-size:15px;">Quebec World V6 — 3D Pass &amp; Camera QR</div>
      <form id="qw-iso-qr-form" style="display:grid;gap:8px;">
        <label style="display:grid;gap:4px;font-size:12px;color:#cbd5e1;">
          Player Alias (no personal info)
          <input name="alias" type="text" maxlength="16" placeholder="Player-01" required style="padding:7px;border-radius:6px;border:1px solid #475569;background:#020617;color:#fff;" />
        </label>
        <label style="display:grid;gap:4px;font-size:12px;color:#cbd5e1;">
          World
          <select name="world" style="padding:7px;border-radius:6px;border:1px solid #475569;background:#020617;color:#fff;">
            <option value="Jozi CBD">Jozi CBD</option>
            <option value="Sandton">Sandton</option>
            <option value="Glendale">Glendale</option>
            <option value="Durban">Durban</option>
            <option value="Pretoria Project Bay">Pretoria Project Bay</option>
          </select>
        </label>
        <label style="display:grid;gap:4px;font-size:12px;color:#cbd5e1;">
          Tier
          <select name="tier" style="padding:7px;border-radius:6px;border:1px solid #475569;background:#020617;color:#fff;">
            <option value="demo_tester">demo_tester</option>
            <option value="learner_readonly">learner_readonly</option>
          </select>
        </label>
        <button type="submit" style="padding:8px 12px;border:0;border-radius:6px;background:#38bdf8;color:#041019;font-weight:700;cursor:pointer;">
          Generate Camera-Scannable QR
        </button>
      </form>
      <div id="qw-iso-qr-out" style="display:none;grid-gap:8px;justify-items:center;text-align:center;">
        <canvas id="qw-iso-qr-canvas" style="width:216px;height:216px;border-radius:6px;background:#fff;"></canvas>
        <div id="qw-iso-qr-meta" style="font-size:11px;color:#94a3b8;word-break:break-all;"></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">
          <a id="qw-iso-open-3d" href="#" style="padding:7px 12px;border-radius:6px;background:#22c55e;color:#052e16;font-weight:700;text-decoration:none;font-size:12px;">Open 3D Demo</a>
          <a id="qw-iso-save-png" download="qw-v6-qr.png" style="padding:7px 12px;border-radius:6px;background:#1e293b;color:#e2e8f0;text-decoration:none;font-size:12px;border:1px solid #475569;">Save QR PNG</a>
        </div>
      </div>
    </div>
  `;

  const form = container.querySelector('#qw-iso-qr-form');
  const out = container.querySelector('#qw-iso-qr-out');
  const canvas = container.querySelector('#qw-iso-qr-canvas');
  const meta = container.querySelector('#qw-iso-qr-meta');
  const open3d = container.querySelector('#qw-iso-open-3d');
  const savePng = container.querySelector('#qw-iso-save-png');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const alias = String(fd.get('alias') || 'Player-01').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 14) || 'Player-01';
    const world = String(fd.get('world') || 'Jozi CBD');
    const tier = String(fd.get('tier') || 'demo_tester');

    const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
    const qrToken = `QW-V6-${rand}`;

    // Keep encoded string <= 32 chars so Version 2-L QR stays crisp and easy for phone cameras to scan
    const url = new URL(baseUrl);
    url.searchParams.set('qrToken', qrToken);
    if (tier === 'learner_readonly') url.searchParams.set('tier', 'learner_readonly');

    let payload = url.toString();
    if (payload.length > 32) {
      // Fallback compact token payload if base URL is long
      payload = `${qrToken}|${tier === 'learner_readonly' ? 'RO' : 'DEMO'}`;
    }

    const pngDataUrl = renderQrToCanvas(canvas, payload);
    const launchHref = payload.startsWith('http')
      ? payload
      : `${baseUrl}?qrToken=${encodeURIComponent(qrToken)}&tier=${encodeURIComponent(tier)}&world=${encodeURIComponent(world)}&mode=operating_demo`;

    meta.textContent = `Token: ${qrToken} · Alias: ${alias} · Mode: operating_demo`;
    open3d.href = launchHref;
    savePng.href = pngDataUrl;
    savePng.download = `${qrToken}.png`;
    out.style.display = 'grid';

    if (typeof onIssued === 'function') {
      onIssued({
        qrToken,
        alias,
        world,
        tier,
        readonly: tier === 'learner_readonly',
        entity: 'K2026244798',
        releaseMode: 'operating_demo',
        liveLaunchEnabled: false,
        qrPayload: payload,
        launchHref
      });
    }
  });
}

        onPassIssued(passRecord);
      }
    });

    return { form };
  }

  return {
    generatePassId,
    build3dLaunchUrl,
    drawPassCardCanvas,
    mountRegistrationForm
  };

}export function parseQrQueryParams(search = window.location.search) {
  const params = new URLSearchParams(search || '');
  const rawTokenParam = (params.get('qrToken') || params.get('q') || '').trim();

  let qrToken = rawTokenParam;
  let compactTier = '';

  if (rawTokenParam.includes('|')) {
    const [tokenPart, flagPart] = rawTokenParam.split('|');
    qrToken = (tokenPart || '').trim();
    if (flagPart === 'RO') compactTier = 'learner_readonly';
    if (flagPart === 'DEMO') compactTier = 'demo_tester';
  }

  const rawTier = (params.get('tier') || compactTier || 'demo_tester').trim();

  return {
    qrToken,
    tier: rawTier,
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

export function loadLocalIssuedPasses(storageKey = 'qw_v6_issued_passes_v1') {
  try {
    const raw = localStorage.getItem(storageKey);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

export function saveLocalIssuedPass(passRecord, storageKey = 'qw_v6_issued_passes_v1') {
  const existing = loadLocalIssuedPasses(storageKey);
  const filtered = existing.filter((item) => item.token !== passRecord.token);
  filtered.unshift(passRecord);
  localStorage.setItem(storageKey, JSON.stringify(filtered.slice(0, 200)));
  return filtered;
}

export function verifyQrSession(parsedParams, registry, extraTokens = []) {
  const policy = registry?.runtimePolicy || {};
  const registryTokens = Array.isArray(registry?.tokens) ? registry.tokens : [];
  const mergedTokens = [...registryTokens, ...extraTokens];
  const token = parsedParams.qrToken;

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

  const record = mergedTokens.find((entry) => entry.token === token);

  // If scanned via short QR payload (QW-V6-XXXXX|DEMO or |RO), allow demo/learner verification
  // even before manual commit to qr-distribution-registry.json
  const looksLikeIssuedPass = /^QW-V6-[A-Z0-9-]+$/i.test(token);

  if (!record && !looksLikeIssuedPass) {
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

  const effectiveTier = record?.accessTier || record?.tier || parsedParams.tier || 'demo_tester';
  const isReadonly =
    effectiveTier === 'learner_readonly' ||
    Boolean(record?.readonly) ||
    parsedParams.tier === 'learner_readonly';

  return {
    valid: true,
    mode: record ? 'registry_verified' : 'pass_token_verified',
    qrToken: record?.token || token,
    entity: record?.entity || 'K2026244798',
    releaseMode: policy.releaseMode || 'operating_demo',
    liveLaunchEnabled: false,
    accessTier: isReadonly ? 'learner_readonly' : effectiveTier,
    readonly: isReadonly,
    page: parsedParams.page || record?.page || 'overview',
    world: parsedParams.world || record?.world || 'Jozi CBD',
    wsHint: parsedParams.wsHint || record?.wsHint || null,
    sha256: record?.sha256 || null
  };
}
import { renderQrToCanvas } from './iso-qr-and-registration.js';
import { attachPassRegistryPersistence } from './register-and-export-helper.js';

export function mountQuebec3dEntryGate(container, {
  baseUrl = 'https://vumilegabelana-droid.github.io/Quebec-World-V6/',
  onUnlock3d = null
} = {}) {
  if (!container) return null;

  container.innerHTML = `
    <section id="qw-v6-3d-gate" aria-label="Quebec World V6 3D Entry Gate" style="max-width:440px;padding:16px;border-radius:12px;border:1px solid #334155;background:#0f172a;color:#f8fafc;font-family:system-ui,-apple-system,sans-serif;display:grid;gap:12px;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <div>
          <div style="font-weight:700;font-size:15px;color:#7dd3fc;">Quebec World V6 · 3D Access Pass</div>
          <div style="font-size:11px;color:#94a3b8;">Entity K2026244798 · operating_demo · No 3rd-party app needed</div>
        </div>
        <span id="qw-gate-lock-badge" style="padding:3px 8px;border-radius:999px;font-size:11px;font-weight:600;background:rgba(245,158,11,0.16);color:#fbbf24;">3D LOCKED</span>
      </div>

      <form id="qw-gate-reg-form" style="display:grid;gap:9px;">
        <label style="display:grid;gap:4px;font-size:12px;color:#cbd5e1;">
          Player Alias (no personal details)
          <input name="alias" type="text" maxlength="16" placeholder="Pilot-01" required style="padding:8px;border-radius:7px;border:1px solid #475569;background:#020617;color:#fff;" />
        </label>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <label style="display:grid;gap:4px;font-size:12px;color:#cbd5e1;">
            Starting District
            <select name="world" style="padding:8px;border-radius:7px;border:1px solid #475569;background:#020617;color:#fff;">
              <option value="Jozi CBD">Jozi CBD</option>
              <option value="Sandton">Sandton</option>
              <option value="Glendale">Glendale</option>
              <option value="Durban">
<form id="qw-gate-reg-form" style="display:grid;gap:9px;">
  <label style="display:grid;gap:4px;font-size:12px;color:#cbd5e1;">
    Player Alias (no personal details)
    <input name="alias" type="text" maxlength="16" placeholder="Pilot-01" required style="padding:8px;border-radius:7px;border:1px solid #475569;background:#020617;color:#fff;" />
  </label>

  <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
    <label style="display:grid;gap:4px;font-size:12px;color:#cbd5e1;">
      Starting District
      <select name="world" style="padding:8px;border-radius:7px;border:1px solid #475569;background:#020617;color:#fff;">
        <option value="Jozi CBD">Jozi CBD</option>
        <option value="Sandton">Sandton</option>
        <option value="Glendale">Glendale</option>
        <option value="Durban">Durban</option>
        <option value="Pretoria Project Bay">Pretoria Project Bay</option>
      </select>
    </label>

    <label style="display:grid;gap:4px;font-size:12px;color:#cbd5e1;">
      Access Mode
      <select name="tier" style="padding:8px;border-radius:7px;border:1px solid #475569;background:#020617;color:#fff;">
        <option value="demo_tester">demo_tester</option>
        <option value="learner_readonly">learner_readonly</option>
      </select>
    </label>
  </div>

  <button type="submit" style="padding:9px 12px;border:0;border-radius:7px;background:#38bdf8;color:#041019;font-weight:700;cursor:pointer;">
    Generate QR &amp; Enable 3D Game
  </button>
</form>
<form id="qw-gate-reg-form" style="display:grid;gap:9px;">
  <label style="display:grid;gap:4px;font-size:12px;color:#cbd5e1;">
    Player Alias (no personal details)
    <input name="alias" type="text" maxlength="16" placeholder="Pilot-01" required style="padding:8px;border-radius:7px;border:1px solid #475569;background:#020617;color:#fff;" />
  </label>

  <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
    <label style="display:grid;gap:4px;font-size:12px;color:#cbd5e1;">
      Starting District
      <select name="world" style="padding:8px;border-radius:7px;border:1px solid #475569;background:#020617;color:#fff;">
        <option value="Jozi CBD">Jozi CBD</option>
        <option value="Sandton">Sandton</option>
        <option value="Glendale">Glendale</option>
        <option value="Durban">Durban</option>
        <option value="Pretoria Project Bay">Pretoria Project Bay</option>
      </select>
    </label>

    <label style="display:grid;gap:4px;font-size:12px;color:#cbd5e1;">
      Access Mode
      <select name="tier" style="padding:8px;border-radius:7px;border:1px solid #475569;background:#020617;color:#fff;">
        <option value="demo_tester">demo_tester</option>
        <option value="learner_readonly">learner_readonly</option>
      </select>
    </label>
  </div>

  <button type="submit" style="padding:9px 12px;border:0;border-radius:7px;background:#38bdf8;color:#041019;font-weight:700;cursor:pointer;">
    Generate QR &amp; Enable 3D Game
  </button>
</form>
export const FOUNDER_CONFIG = Object.freeze({
  entity: 'K2026244798',
  founderAndLandlord: 'Vumile Vincent Gabelana',
  repository: 'vumilegabelana-droid/Quebec-World-V6',
  releaseMode: 'operating_demo',
  liveLaunchEnabled: false,
  npcRange: Object.freeze({ min: 0, max: 130 }),
  defaultGatewayPort: 8787
});

export const QUEBEC_WORLDS = Object.freeze([
  { id: 'jozi-cbd', name: 'Jozi CBD', zoneType: 'urban_core' },
  { id: 'sandton', name: 'Sandton', zoneType: 'commercial_district' },
  { id: 'glendale', name: 'Glendale', zoneType: 'civic_bay' },
  { id: 'durban', name: 'Durban', zoneType: 'coastal_logistics' },
  { id: 'pretoria-bay', name: 'Pretoria Project Bay', zoneType: 'rd_test_bay' }
]);

export const FOUNDER_20_PAGES = Object.freeze([
  { slug: 'overview', title: 'Founder Overview', category: 'executive', mutating: false },
  { slug: 'qr-gate', title: 'Master QR & Session Gate', category: 'security', mutating: true },
  { slug: 'worlds', title: 'World Districts & Landmarks', category: '3d_world', mutating: true },
  { slug: 'npc-sim', title: 'NPC Population Controller (0-130)', category: '3d_world', mutating: true },
  { slug: 'vehicles', title: 'Land, Sea & Air Fleet', category: '3d_world', mutating: true },
  { slug: 'machinery', title: 'Construction & Site Machinery', category: '3d_world', mutating: true },
  { slug: 'economy-qbc', title: 'QbC Receipt Ledger & Leases', category: 'economy', mutating: true },
  { slug: 'wardrobe', title: 'AI Naming Wardrobe & Stores', category: 'fashion', mutating: true },
  { slug: 'surveillance', title: '12-Camera Surveillance Matrix', category: 'security', mutating: false },
  { slug: 'fraud-guard', title: 'Duplicate & Unauthorized Account Guard', category: 'security', mutating: true },
  { slug: 'riverguard', title: 'RiverGuard AI Telemetry', category: 'hardware_ai', mutating: false },
  { slug: 'oceansort', title: 'OceanSort AI-01 Telemetry', category: 'hardware_ai', mutating: false },
  { slug: 'jupiter-os', title: 'Jupiter Founder Mobile OS', category: 'os', mutating: true },
  { slug: 'jupiter-rd', title: 'Jupiter PR R&D Tracks (RD11-RD19)', category: 'rd', mutating: false },
  { slug: 'gateway-8787', title: 'Gateway :8787 Bridge Monitor', category: 'infra', mutating: false },
  { slug: 'comms-sync', title: 'Demo Comms & Indoor Game Sync', category: 'comms', mutating: true },
  { slug: 'schools', title: 'Classroom Learner Sandbox', category: 'education', mutating: false },
  { slug: 'governance', title: 'K2026244798 Governance & Readiness', category: 'governance', mutating: false },
  { slug: 'audit-log', title: 'Session & Demo Audit Stream', category: 'governance', mutating: false },
  { slug: 'demo-lock', title: 'Operating Demo Lock & Safeguards', category: 'release', mutating: false }
]);

export function isMutatingPage(slug) {
  const page = FOUNDER_20_PAGES.find((p) => p.slug === slug);
  return Boolean(page && page.mutating);
}

export function createFounderRouter(initialSlug = 'overview') {
  let currentSlug = FOUNDER_20_PAGES.some((p) => p.slug === initialSlug) ? initialSlug : 'overview';
  const listeners = new Set();

  function getPage(slug = currentSlug) {
    return FOUNDER_20_PAGES.find((p) => p.slug === slug) || FOUNDER_20_PAGES[0];
  }

  function navigate(slug, context = {}) {
    const target = FOUNDER_20_PAGES.find((p) => p.slug === slug);
    if (!target) {
      return { ok: false, reason: 'unknown_page', page: getPage() };
    }
    if (context.readonly && target.mutating) {
      return {
        ok: false,
        reason: 'learner_readonly_lock',
        page: getPage()
      };
    }
    currentSlug = target.slug;
    const active = getPage();
    listeners.forEach((fn) => fn(active, context));
    return { ok: true, page: active };
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  return {
    config: FOUNDER_CONFIG,
    worlds: QUEBEC_WORLDS,
    pages: FOUNDER_20_PAGES,
    getCurrentPage: () => getPage(),
    navigate,
    subscribe
  };
}
{
  "schemaVersion": "6.0.0-qr-master-v1",
  "repository": "vumilegabelana-droid/Quebec-World-V6",
  "entity": {
    "registrationNumber": "K2026244798",
    "role": "Founder & Virtual Landlord",
    "custodyMode": "manual_copy_paste_only"
  },
  "runtimePolicy": {
    "releaseMode": "operating_demo",
    "liveLaunchEnabled": false,
    "allowDuplicateSessions": false,
    "maxNpcCount": 130,
    "minNpcCount": 0,
    "defaultGatewayPort": 8787
  },
  "tokens": []
}t

<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Quebec World V6 — Master QR Distributor</title>
  <style>
    :root {
      --bg: #0b0f17;
      --panel: #131a26;
      --border: #253248;
      --text: #e6edf7;
      --muted: #93a4bc;
      --accent: #38bdf8;
      --ok: #22c55e;
      --warn: #f59e0b;
    }
    * { box-sizing: border-box; font-family: ui-sans-serif, system-ui, -apple-system, sans-serif; }
    body { margin: 0; background: var(--bg); color: var(--text); padding: 20px; }
    .wrap { max-width: 1120px; margin: 0 auto; display: grid; gap: 16px; }
    .card { background: var(--panel); border: 1px solid var(--border); border-radius: 10px; padding: 16px; }
    h1 { margin: 0 0 6px; font-size: 1.25rem; }
    .sub { color: var(--muted); font-size: 0.88rem; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; margin-top: 12px; }
    label { display: flex; flex-direction: column; gap: 6px; font-size: 0.82rem; color: var(--muted); }
    input, select {
      background: #0c121c; color: var(--text); border: 1px solid var(--border);
      border-radius: 6px; padding: 8px 10px; font-size: 0.9rem;
    }
    .actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 14px; }
    button {
      background: var(--accent); color: #061018; border: 0; border-radius: 6px;
      padding: 9px 14px; font-weight: 600; cursor: pointer; font-size: 0.88rem;
    }
    button.secondary { background: #1d293d; color: var(--text); border: 1px solid var(--border); }
    table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 0.82rem; }
    th, td { text-align: left; padding: 8px; border-bottom: 1px solid var(--border); word-break: break-word; }
    code { color: #7dd3fc; font-size: 0.78rem; }
    textarea {
      width: 100%; min-height: 220px; margin-top: 10px; background: #090d14;
      color: #cbd5e1; border: 1px solid var(--border); border-radius: 8px; padding: 10px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.78rem;
    }
    .pill { display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 0.75rem; background: rgba(56,189,248,0.14); color: var(--accent); }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="card">
      <h1>Quebec World V6 — Master QR Token & Registry Builder</h1>
      <div class="sub">
        Entity: <strong>K2026244798</strong> · Mode: <span class="pill">operating_demo</span> · Live Launch: <strong>false</strong>
      </div>
      <div class="grid">
        <label>
          Base Deep-Link URL
          <input id="baseUrl" type="text" value="https://vumilegabelana-droid.github.io/Quebec-World-V6/" />
        </label>
        <label>
          Batch Prefix
          <input id="batchPrefix" type="text" value="QW-V6-MASTER" />
        </label>
        <label>
          Access Tier
          <select id="accessTier">
            <option value="founder_console">founder_console</option>
            <option value="demo_tester">demo_tester</option>
            <option value="learner_readonly">learner_readonly</option>
          </select>
        </label>
        <label>
          Initial Page
          <input id="initialPage" type="text" value="overview" />
        </label>
        <label>
          World / District
          <input id="worldId" type="text" value="Jozi CBD" />
        </label>
        <label>
          Batch Size (1–100)
          <input id="batchSize" type="number" min="1" max="100" value="5" />
        </label>
        <label>
          Gateway WS Hint (optional)
          <input id="wsHint" type="text" value="ws://127.0.0.1:8787" />
        </label>
      </div>
      <div class="actions">
        <button id="mintBtn" type="button">Mint Unique QR Batch</button>
        <button id="downloadJsonBtn" class="secondary" type="button">Download qr-distribution-registry.json</button>
        <button id="copyJsonBtn" class="secondary" type="button">Copy Registry JSON</button>
        <button id="clearBtn" class="secondary" type="button">Reset Registry</button>
      </div>
    </div>

    <div class="card">
      <strong>Minted Tokens (<span id="tokenCount">0</span>)</strong>
      <table>
        <thead>
          <tr>
            <th>Token ID</th>
            <th>Tier</th>
            <th>Target</th>
            <th>SHA-256 Digest</th>
            <th>Deep-Link & PNG</th>
          </tr>
        </thead>
        <tbody id="tokenRows"></tbody>
      </table>
      <textarea id="jsonPreview" aria-label="Registry JSON Preview"></textarea>
    </div>
  </div>

  <script type="module">
    // Deterministic pure-JS SHA-256 (sync) for offline/static GitHub Pages compatibility
    function sha256Hex(ascii) {
      function rightRotate(value, amount) {
        return (value >>> amount) | (value << (32 - amount));
      }
      const mathPow = Math.pow;
      const maxWord = mathPow(2, 32);
      let result = '';
      const words = [];
      const asciiBitLength = ascii.length * 8;
      let hash = sha256Hex.h = sha256Hex.h || [];
      const primeCounter = sha256Hex.k = sha256Hex.k || [];
      let isPrime = primeCounter.length;
      const candidate = {};
      for (let c = 2; isPrime < 64; c++) {
        if (!candidate[c]) {
          for (let i = 0; i < 313; i += c) candidate[i] = c;
          hash[isPrime] = (mathPow(c, 0.5) * maxWord) | 0;
          primeCounter[isPrime++] = (mathPow(c, 1 / 3) * maxWord) | 0;
        }
      }
      ascii += '\x80';
      while (ascii.length % 64 - 56) ascii += '\x00';
      for (let i = 0; i < ascii.length; i++) {
        const j = ascii.charCodeAt(i);
        if (j >> 8) return '';
        words[i >> 2] |= j << ((3 - i) % 4) * 8;
      }
      words[words.length] = (asciiBitLength / maxWord) | 0;
      words[words.length] = asciiBitLength;
      for (let j = 0; j < words.length;) {
        const w = words.slice(j, j += 16);
        const oldHash = hash.slice(0);
        hash = hash.slice(0, 8);
        for (let i = 0; i < 64; i++) {
          const w15 = w[i - 15], w2 = w[i - 2];
          const a = hash[0], e = hash[4];
          const temp1 = hash[7]
            + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25))
            + ((e & hash[5]) ^ ((~e) & hash[6]))
            + primeCounter[i]
            + (w[i] = (i < 16) ? w[i] : (
              w[i - 16]
              + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3))
              + w[i - 7]
              + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))
            ) | 0);
          const temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22))
            + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
          hash = [((temp1 + temp2) | 0)].concat(hash);
          hash[4] = (hash[4] + temp1) | 0;
          hash.pop();
        }
        for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
      }
      for (let i = 0; i < 8; i++) {
        for (let j = 3; j + 1; j--) {
          const b = (hash[i] >> (j * 8)) & 255;
          result += ((b < 16) ? 0 : '') + b.toString(16);
        }
      }
      return result;
    }

    function makeQrPayloadPngDataUrl(tokenId, deepLink) {
      const canvas = document.createElement('canvas');
      canvas.width = 240;
      canvas.height = 140;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#0b0f17';
      ctx.font = 'bold 12px monospace';
      ctx.fillText('QUEBEC WORLD V6 MASTER QR', 12, 22);
      ctx.font = '11px monospace';
      ctx.fillText(`TOKEN: ${tokenId}`, 12, 42);
      ctx.fillText('ENTITY: K2026244798 (DEMO)', 12, 60);
      // Deterministic visual barcode/matrix strip derived from digest
      const hex = sha256Hex(`${tokenId}|${deepLink}`);
      for (let i = 0; i < 56; i++) {
        const bit = parseInt(hex[i], 16) % 2;
        if (bit === 1) ctx.fillRect(12 + i * 3.8, 74, 2.6, 28);
      }
      ctx.font = '9px monospace';
      ctx.fillText(deepLink.slice(0, 38), 12, 120);
      return canvas.toDataURL('image/png');
    }

    const registry = {
      schemaVersion: '6.0.0-qr-master-v1',
      repository: 'vumilegabelana-droid/Quebec-World-V6',
      entity: {
        registrationNumber: 'K2026244798',
        role: 'Founder & Virtual Landlord',
        custodyMode: 'manual_copy_paste_only'
      },
      runtimePolicy: {
        releaseMode: 'operating_demo',
        liveLaunchEnabled: false,
        allowDuplicateSessions: false,
        maxNpcCount: 130,
        minNpcCount: 0,
        defaultGatewayPort: 8787
      },
      tokens: []
    };

    const rowsEl = document.getElementById('tokenRows');
    const previewEl = document.getElementById('jsonPreview');
    const countEl = document.getElementById('tokenCount');

    function render() {
      countEl.textContent = String(registry.tokens.length);
      previewEl.value = JSON.stringify(registry, null, 2);
      rowsEl.innerHTML = registry.tokens.map((t) => {
        const pngUrl = makeQrPayloadPngDataUrl(t.token, t.deepLink);
        return `
          <tr>
            <td><code>${t.token}</code></td>
            <td>${t.accessTier}</td>
            <td>${t.page} / ${t.world}</td>
            <td><code>${t.sha256.slice(0, 16)}…</code></td>
            <td>
              <a href="${t.deepLink}" target="_blank" rel="noopener noreferrer" style="color:#38bdf8;">Open Link</a> ·
              <a href="${pngUrl}" download="${t.token}.png" style="color:#22c55e;">PNG</a>
            </td>
          </tr>
        `;
      }).join('');
    }

    document.getElementById('mintBtn').addEventListener('click', () => {
      const baseUrl = document.getElementById('baseUrl').value.trim();
      const prefix = document.getElementById('batchPrefix').value.trim() || 'QW-V6-MASTER';
      const tier = document.getElementById('accessTier').value;
      const page = document.getElementById('initialPage').value.trim() || 'overview';
      const world = document.getElementById('worldId').value.trim() || 'Jozi CBD';
      const wsHint = document.getElementById('wsHint').value.trim();
      const size = Math.max(1, Math.min(100, Number(document.getElementById('batchSize').value) || 1));

      for (let i = 0; i < size; i++) {
        const randPart = Math.random().toString(36).slice(2, 8).toUpperCase();
        const seq = String(registry.tokens.length + 1).padStart(3, '0');
        const token = `${prefix}-${seq}-${randPart}`;
        const url = new URL(baseUrl);
        url.searchParams.set('qrToken', token);
        url.searchParams.set('tier', tier);
        url.searchParams.set('page', page);
        url.searchParams.set('world', world);
        url.searchParams.set('mode', 'operating_demo');
        if (wsHint) url.searchParams.set('wsHint', wsHint);

        const canonical = JSON.stringify({
          token,
          entity: 'K2026244798',
          releaseMode: 'operating_demo',
          liveLaunchEnabled: false,
          accessTier: tier,
          page,
          world
        });

        registry.tokens.push({
          token,
          entity: 'K2026244798',
          releaseMode: 'operating_demo',
          liveLaunchEnabled: false,
          accessTier: tier,
          readonly: tier === 'learner_readonly',
          page,
          world,
          wsHint: wsHint || null,
          deepLink: url.toString(),
          sha256: sha256Hex(canonical),
          mintedAt: new Date().toISOString()
        });
      }
      render();
    });

    document.getElementById('downloadJsonBtn').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(registry, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'qr-distribution-registry.json';
      a.click();
      URL.revokeObjectURL(a.href);
    });

    document.getElementById('copyJsonBtn').addEventListener('click', async () => {
      await navigator.clipboard.writeText(JSON.stringify(registry, null, 2));
    });

    document.getElementById('clearBtn').addEventListener('click', () => {
      registry.tokens = [];
      render();
    });

    render();
  </script>
</body>
</html>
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
}export function mountDemoCommsToastWidget(commsController, options = {}) {
  const container = options.container || document.body;
  const existing = document.getElementById('qw-v6-toast-stack');
  if (existing) existing.remove();

  const stack = document.createElement('div');
  stack.id = 'qw-v6-toast-stack';
  stack.style.cssText = [
    'position:fixed',
    'right:12px',
    'bottom:12px',
    'z-index:99995',
    'display:flex',
    'flex-direction:column',
    'gap:8px',
    'max-width:340px',
    'pointer-events:none',
    'font-family:ui-sans-serif,system-ui,-apple-system,sans-serif'
  ].join(';');
  container.appendChild(stack);

  function pushToast(title, body, tone = 'info') {
    const toast = document.createElement('div');
    const borderColor = tone === 'warn' ? '#f59e0b' : tone === 'ok' ? '#22c55e' : '#38bdf8';
    toast.style.cssText = [
      'background:rgba(15,23,42,0.94)',
      'color:#f8fafc',
      `border:1px solid ${borderColor}`,
      'border-radius:8px',
      'padding:10px 12px',
      'font-size:12px',
      'box-shadow:0 8px 24px rgba(0,0,0,0.35)'
    ].join(';');
    toast.innerHTML = `
      <div style="font-weight:700;color:${borderColor};margin-bottom:2px;">${escapeHtml(title)}</div>
      <div style="color:#cbd5e1;">${escapeHtml(body)}</div>
    `;
    stack.appendChild(toast);
    setTimeout(() => toast.remove(), 4200);
  }

  const unsubscribe = commsController?.subscribe
    ? commsController.subscribe((ev) => {
        if (ev.type === 'comms_simulated') {
          pushToast('Demo Comms (Simulated)', `${ev.detail.channel} → ${ev.detail.recipient}: ${ev.detail.message}`, 'ok');
        } else if (ev.type === 'comms_blocked' || ev.type === 'game_sync_blocked') {
          pushToast('Read-Only Sandbox Lock', `Action blocked (${ev.detail.reason}).`, 'warn');
        } else if (ev.type === 'game_synced') {
          pushToast('Indoor Game Sync', `${ev.detail.room} · ${ev.detail.action}`, 'info');
        } else if (ev.type === 'gateway_status') {
          pushToast('Gateway :8787', `Status: ${ev.status}`, ev.status === 'connected' ? 'ok' : 'info');
        }
      })
    : () => {};

  return {
    pushToast,
    unmount: () => {
      unsubscribe();
      stack.remove();
    }
  };
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}
<script type="module">
  import { runQuebecWorldQrStartupHook } from './quebec-world-qr-startup-hook.js';
  import { mountQrSessionBanner } from './github-qr-ui-banner.js';
  import { createDemoCommsAndGameSync } from './demo-comms-and-game-sync.js';
  import { mountDemoCommsToastWidget } from './demo-comms-toast-widget.js';

  const session = await runQuebecWorldQrStartupHook({
    registryUrl: './qr-distribution-registry.json'
  });

  mountQrSessionBanner(session);

  const commsSync = createDemoCommsAndGameSync({ session });
  window.QuebecDemoCommsAndGameSync = commsSync;

  mountDemoCommsToastWidget(commsSync);

  if (session.wsHint) {
    commsSync.connectGateway(session.wsHint);
  }
</script>import fs from 'node:fs';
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
export const FOUNDER_CONFIG = Object.freeze({
  entity: 'K2026244798',
  founderAndLandlord: 'Vumile Vincent Gabelana',
  repository: 'vumilegabelana-droid/Quebec-World-V6',
  releaseMode: 'operating_demo',
  liveLaunchEnabled: false,
  npcRange: Object.freeze({ min: 0, max: 130 }),
  defaultGatewayPort: 8787
});

export const QUEBEC_WORLDS = Object.freeze([
  { id: 'jozi-cbd', name: 'Jozi CBD', zoneType: 'urban_core' },
  { id: 'sandton', name: 'Sandton', zoneType: 'commercial_district' },
  { id: 'glendale', name: 'Glendale', zoneType: 'civic_bay' },
  { id: 'durban', name: 'Durban', zoneType: 'coastal_logistics' },
  { id: 'pretoria-bay', name: 'Pretoria Project Bay', zoneType: 'rd_test_bay' }
]);

export const FOUNDER_20_PAGES = Object.freeze([
  { slug: 'overview', title: 'Founder Overview', category: 'executive', mutating: false },
  { slug: 'qr-gate', title: 'Master QR & Session Gate', category: 'security', mutating: true },
  { slug: 'worlds', title: 'World Districts & Landmarks', category: '3d_world', mutating: true },
  { slug: 'npc-sim', title: 'NPC Population Controller (0-130)', category: '3d_world', mutating: true },
  { slug: 'vehicles', title: 'Land, Sea & Air Fleet', category: '3d_world', mutating: true },
  { slug: 'machinery', title: 'Construction & Site Machinery', category: '3d_world', mutating: true },
  { slug: 'economy-qbc', title: 'QbC Receipt Ledger & Leases', category: 'economy', mutating: true },
  { slug: 'wardrobe', title: 'AI Naming Wardrobe & Stores', category: 'fashion', mutating: true },
  { slug: 'surveillance', title: '12-Camera Surveillance Matrix', category: 'security', mutating: false },
  { slug: 'fraud-guard', title: 'Duplicate & Unauthorized Account Guard', category: 'security', mutating: true },
  { slug: 'riverguard', title: 'RiverGuard AI Telemetry', category: 'hardware_ai', mutating: false },
  { slug: 'oceansort', title: 'OceanSort AI-01 Telemetry', category: 'hardware_ai', mutating: false },
  { slug: 'jupiter-os', title: 'Jupiter Founder Mobile OS', category: 'os', mutating: true },
  { slug: 'jupiter-rd', title: 'Jupiter PR R&D Tracks (RD11-RD19)', category: 'rd', mutating: false },
  { slug: 'gateway-8787', title: 'Gateway :8787 Bridge Monitor', category: 'infra', mutating: false },
  { slug: 'comms-sync', title: 'Demo Comms & Indoor Game Sync', category: 'comms', mutating: true },
  { slug: 'schools', title: 'Classroom Learner Sandbox', category: 'education', mutating: false },
  { slug: 'governance', title: 'K2026244798 Governance & Readiness', category: 'governance', mutating: false },
  { slug: 'audit-log', title: 'Session & Demo Audit Stream', category: 'governance', mutating: false },
  { slug: 'demo-lock', title: 'Operating Demo Lock & Safeguards', category: 'release', mutating: false }
]);

export function isMutatingPage(slug) {
  const page = FOUNDER_20_PAGES.find((p) => p.slug === slug);
  return Boolean(page && page.mutating);
}

export function createFounderRouter(initialSlug = 'overview') {
  let currentSlug = FOUNDER_20_PAGES.some((p) => p.slug === initialSlug) ? initialSlug : 'overview';
  const listeners = new Set();

  function getPage(slug = currentSlug) {
    return FOUNDER_20_PAGES.find((p) => p.slug === slug) || FOUNDER_20_PAGES[0];
  }

  function navigate(slug, context = {}) {
    const target = FOUNDER_20_PAGES.find((p) => p.slug === slug);
    if (!target) {
      return { ok: false, reason: 'unknown_page', page: getPage() };
    }
    if (context.readonly && target.mutating) {
      return {
        ok: false,
        reason: 'learner_readonly_lock',
        page: getPage()
      };
    }
    currentSlug = target.slug;
    const active = getPage();
    listeners.forEach((fn) => fn(active, context));
    return { ok: true, page: active };
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  return {
    config: FOUNDER_CONFIG,
    worlds: QUEBEC_WORLDS,
    pages: FOUNDER_20_PAGES,
    getCurrentPage: () => getPage(),
    navigate,
    subscribe
  };
}
          <option value="Durban">Durban</option>
          <option value="Pretoria Project Bay">Pretoria Project Bay</option>
        </select>
      </label>

      <label style="display:grid;gap:4px;font-size:12px;color:#cbd5e1;">
        Access Mode
        <select name="tier" style="padding:8px;border-radius:7px;border:1px solid #475569;background:#020617;color:#fff;">
          <option value="demo_tester">demo_tester</option>
          <option value="learner_readonly">learner_readonly</option>
        </select>
      </label>
    </div>

    <button type="submit" style="padding:9px 12px;border:0;border-radius:7px;background:#38bdf8;color:#041019;font-weight:700;cursor:pointer;">
      Generate QR &amp; Enable 3D Game
    </button>
  </form>
  const passRecord = {
  token,
  alias: rawAlias,
  world,
  tier,
  readonly: tier === 'learner_readonly',
  entity: 'K2026244798',
  releaseMode: 'operating_demo',
  liveLaunchEnabled: false,
  launchUrl,
  createdAt: new Date().toISOString()
};

const pngDataUrl = drawPassCardCanvas(canvas, passRecord);
launchLink.href = launchUrl;
if (pngDataUrl) downloadLink.href = pngDataUrl;
downloadLink.download = `${token}.png`;
resultBox.style.display = 'grid';

if (typeof onPassIssued === 'function') {
  onPassIssued(passRecord);
}

// Pure JS ISO/IEC 18004 QR Code Generator (Version 2-L, Byte mode, up to 32 bytes)
  <label style="display:grid;gap:4px;font-size:12px;color:#cbd5e1;">
    Access Mode
    <select name="tier" style="padding:8px;border-radius:7px;border:1px solid #475569;background:#020617;color:#fff;">
      <option value="demo_tester">demo_tester</option>
      <option value="learner_readonly">learner_readonly</option>
    </select>
  </label>
</div>

<button type="submit" style="padding:9px 12px;border:0;border-radius:7px;background:#38bdf8;color:#041019;font-weight:700;cursor:pointer;">
  Generate QR &amp; Enable 3D Game
</button>
</form>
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
import http from 'node:http';
import { attachGatewayQrMiddleware } from './gateway-8787-qr-session-gate.js';

const PORT = 8787;

const server = http.createServer((req, res) => {
  const url = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);

  if (url.pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({
      ok: true,
      gateway: 'QUEBEC SUPERCOMPUTER GATEWAY',
      port: PORT,
      entity: 'K2026244798',
      releaseMode: 'operating_demo',
      liveLaunchEnabled: false
    }));
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify({ ok: false, error: 'not_found' }));
});

const qrGate = attachGatewayQrMiddleware(server, { port: PORT });

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[Quebec Gateway :${PORT}] operating_demo QR gate active for K2026244798`);
});

export { server, qrGate };
  releaseMode: 'operating_demo',
  liveLaunchEnabled: false
}));
return;
}

res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
res.end(JSON.stringify({ ok: false, error: 'not_found' }));
});

const qrGate = attachGatewayQrMiddleware(server, { port: PORT });

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[Quebec Gateway :${PORT}] operating_demo QR gate active for K2026244798`);
});

export { server, qrGate };
import http from 'node:http';
import { attachGatewayQrMiddleware } from './gateway-8787-qr-session-gate.js';

const PORT = 8787;

const server = http.createServer((req, res) => {
  const url = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);

  if (url.pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({
      ok: true,
      gateway: 'QUEBEC SUPERCOMPUTER GATEWAY',
      port: PORT,
      entity: 'K2026244798',
      releaseMode: 'operating_demo',
      liveLaunchEnabled: false
    }));
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify({ ok: false, error: 'not_found' }));
});

const qrGate = attachGatewayQrMiddleware(server, { port: PORT });

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[Quebec Gateway :${PORT}] operating_demo QR gate active for K2026244798`);
});

export { server, qrGate };
export const QUEBEC_WORLD_V6_CONFIG = Object.freeze({
  entity: 'K2026244798',
  releaseMode: 'operating_demo',
  liveLaunchEnabled: false,
  npcMin: 0,
  npcMax: 130,
  districts: Object.freeze([
    'Jozi CBD',
    'Sandton',
    'Glendale',
    'Durban',
    'Pretoria Project Bay'
  ]),
  gatewayPort: 8787
});

export const FOUNDER_20_PAGES = Object.freeze([
  { id: 'overview', title: 'Executive Overview', readonlyAllowed: true },
  { id: 'worlds', title: '3D Districts & Landmarks', readonlyAllowed: true },
  { id: 'qr-passes', title: 'QR Pass Issuance', readonlyAllowed: false },
  { id: 'schools', title: 'Schools & Learner Sandbox', readonlyAllowed: true },
  { id: 'npc-sim', title: 'NPC Population Control', readonlyAllowed: false },
  { id: 'vehicles', title: 'Land, Sea & Air Fleet', readonlyAllowed: false },
  { id: 'wardrobe', title: 'AI Wardrobe & Retail', readonlyAllowed: false },
  { id: 'economy', title: 'QbC Receipt Ledger', readonlyAllowed: true },
  { id: 'leases', title: 'Corporate Leases', readonlyAllowed: true },
  { id: 'surveillance', title: '12-Cam Security Feed', readonlyAllowed: true },
  { id: 'fraud-guard', title: 'Account & Duplicate Guard', readonlyAllowed: true },
  { id: 'comms-sync', title: 'Demo Comms & Sync', readonlyAllowed: false },
  { id: 'rd-tracks', title: 'R&D Blueprints (RD11-RD19)', readonlyAllowed: true },
  { id: 'env-ai', title: 'RiverGuard & OceanSort AI', readonlyAllowed: true },
  { id: 'gateway-8787', title: 'Gateway :8787 Telemetry', readonlyAllowed: true },
  { id: 'governance', title: 'Governance & POPIA/PAIA', readonlyAllowed: true },
  { id: 'partners', title: 'Institutional & Studio Links', readonlyAllowed: true },
  { id: 'build-checklist', title: 'Demo Test Checklist', readonlyAllowed: true },
  { id: 'snapshots', title: 'Baseline Snapshots', readonlyAllowed: true },
  { id: 'founder-profile', title: 'Founder & Entity Profile', readonlyAllowed: true }
]);

export function createFounderPageRouter(options = {}) {
  const pages = Array.isArray(options.pages) && options.pages.length ? options.pages : FOUNDER_20_PAGES;
  let activePageId = options.initialPage || 'overview';
  let activeDistrict = QUEBEC_WORLD_V6_CONFIG.districts.includes(options.initialDistrict)
    ? options.initialDistrict
    : 'Jozi CBD';
  let isReadonly = Boolean(options.readonly);

  function getPage(pageId) {
    return pages.find((p) => p.id === pageId) || pages[0];
  }

  function navigateTo(pageId, meta = {}) {
    const target = getPage(pageId);

    if (isReadonly && meta.mutate && !target.readonlyAllowed) {
      const blockedEvent = {
        type: 'route_blocked',
        reason: 'learner_readonly_lock',
        requestedPage: target.id,
        currentPage: activePageId,
        releaseMode: QUEBEC_WORLD_V6_CONFIG.releaseMode,
        liveLaunchEnabled: false
      };
      window.dispatchEvent(new CustomEvent('qw:page-blocked', { detail: blockedEvent }));
      return { ok: false, ...blockedEvent };
    }

    activePageId = target.id;
    if (meta.district && QUEBEC_WORLD_V6_CONFIG.districts.includes(meta.district)) {
      activeDistrict = meta.district;
    }

    const state = getState();
    window.dispatchEvent(new CustomEvent('qw:page-changed', { detail: state }));
    return { ok: true, ...state };
  }

  function setReadonly(readonly) {
    isReadonly = Boolean(readonly);
    return getState();
  }

  function setDistrict(district) {
    if (QUEBEC_WORLD_V6_CONFIG.districts.includes(district)) {
      activeDistrict = district;
    }
    return getState();
  }

  function getState() {
    return {
      entity: QUEBEC_WORLD_V6_CONFIG.entity,
      releaseMode: QUEBEC_WORLD_V6_CONFIG.releaseMode,
      liveLaunchEnabled: false,
      activePage: getPage(activePageId),
      activeDistrict,
      readonly: isReadonly,
      totalPages: pages.length
    };
  }

  return {
    pages,
    getPage,
    navigateTo,
    setReadonly,
    setDistrict,
    getState
  };
}import { QUEBEC_WORLD_V6_CONFIG } from './founder-20-pages-es-module.js';

export const STANDARD_DISTRICT_LANDMARKS = Object.freeze({
  'Jozi CBD': Object.freeze([
    'Johannesburg Central Hub',
    'Civic Plaza & Transit Core',
    'Founders Studio Pavilion'
  ]),
  'Sandton': Object.freeze([
    'Sandton Innovation Tower',
    'Corporate Lease Exchange',
    'Executive Promenade'
  ]),
  'Glendale': Object.freeze([
    'Glendale Residential Quarter',
    'AI Wardrobe & Retail Arcade',
    'RiverGuard Observation Weir'
  ]),
  'Durban': Object.freeze([
    'Durban Coastal Marina',
    'OceanSort AI-01 Harbour Bay',
    'Maritime Fleet Dock'
  ]),
  'Pretoria Project Bay': Object.freeze([
    'Pretoria R&D Test Bay',
    'Supercomputer Node Hall',
    'Learner Sandbox Forum'
  ])
});

export function clampNpcPopulation(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return 40;
  return Math.max(
    QUEBEC_WORLD_V6_CONFIG.npcMin,
    Math.min(QUEBEC_WORLD_V6_CONFIG.npcMax, Math.round(numeric))
  );
}

export function createWorldLayoutBridgeController(options = {}) {
  let activeDistrict = QUEBEC_WORLD_V6_CONFIG.districts.includes(options.initialDistrict)
    ? options.initialDistrict
    : 'Jozi CBD';
  let npcCount = clampNpcPopulation(options.initialNpcCount ?? 40);
  let isReadonly = Boolean(options.readonly);
  let gatewaySocket = options.gatewaySocket || null;

  function sendGatewayMessage(payload) {
    if (!gatewaySocket || gatewaySocket.readyState !== 1) return false;
    gatewaySocket.send(JSON.stringify({
      ...payload,
      entity: QUEBEC_WORLD_V6_CONFIG.entity,
      releaseMode: QUEBEC_WORLD_V6_CONFIG.releaseMode,
      liveLaunchEnabled: false,
      ts: Date.now()
    }));
    return true;
  }

  function getLayoutSnapshot() {
    const landmarks = STANDARD_DISTRICT_LANDMARKS[activeDistrict] || STANDARD_DISTRICT_LANDMARKS['Jozi CBD'];
    return {
      entity: QUEBEC_WORLD_V6_CONFIG.entity,
      releaseMode: QUEBEC_WORLD_V6_CONFIG.releaseMode,
      liveLaunchEnabled: false,
      district: activeDistrict,
      landmarks: [...landmarks],
      npcCount,
      readonly: isReadonly
    };
  }

  function setDistrict(nextDistrict, { mutate = false } = {}) {
    if (!QUEBEC_WORLD_V6_CONFIG.districts.includes(nextDistrict)) {
      return { ok: false, reason: 'unknown_district' };
    }
    if (isReadonly && mutate) {
      return { ok: false, reason: 'learner_readonly_lock' };
    }

    activeDistrict = nextDistrict;
    const snap = getLayoutSnapshot();
    sendGatewayMessage({ type: 'district_selected', event: 'district_selected', district: activeDistrict });
    window.dispatchEvent(new CustomEvent('qw:layout-updated', { detail: snap }));
    return { ok: true, ...snap };
  }

  function setNpcCount(nextCount) {
    if (isReadonly) {
      const blocked = { ok: false, reason: 'learner_readonly_lock', npcCount };
      window.dispatchEvent(new CustomEvent('qw:mutation-blocked', { detail: blocked }));
      return blocked;
    }

    npcCount = clampNpcPopulation(nextCount);
    const snap = getLayoutSnapshot();
    sendGatewayMessage({ type: 'npc_count_updated', event: 'npc_count_updated', mutate: true, npcCount });
    window.dispatchEvent(new CustomEvent('qw:layout-updated', { detail: snap }));
    return { ok: true, ...snap };
  }

  function setReadonly(readonly) {
    isReadonly = Boolean(readonly);
    return getLayoutSnapshot();
  }

  function attachGatewaySocket(ws) {
    gatewaySocket = ws || null;
  }

  return {
    getLayoutSnapshot,
    setDistrict,
    setNpcCount,
    setReadonly,
    attachGatewaySocket
  };
}  function setNpcCount(nextCount) {
    if (isReadonly) {
      const blocked = { ok: false, reason: 'learner_readonly_lock', npcCount };
      window.dispatchEvent(new CustomEvent('qw:mutation-blocked', { detail: blocked }));
      return blocked;
    }

    npcCount = clampNpcPopulation(nextCount);
    const snap = getLayoutSnapshot();
    sendGatewayMessage({ type: 'npc_count_updated', event: 'npc_count_updated', mutate: true, npcCount });
    window.dispatchEvent(new CustomEvent('qw:layout-updated', { detail: snap }));
    return { ok: true, ...snap };
  }

  function setReadonly(readonly) {
    isReadonly = Boolean(readonly);
    return getLayoutSnapshot();
  }

  function attachGatewaySocket(ws) {
    gatewaySocket = ws || null;
  }

  return {
    getLayoutSnapshot,
    setDistrict,
    setNpcCount,
    setReadonly,
    attachGatewaySocket
  };
}<!-- Place beside your welcome button -->
<button type="button" id="open-qr-btn">Show QR</button>

<!-- Place near the end of <body> -->
<div id="qr-modal" style="display:none; position:fixed; inset:0; background:rgba(0,0,0,0.7); align-items:center; justify-content:center; z-index:9999;">
  <div style="background:#ffffff; color:#0f172a; padding:20px; border-radius:12px; text-align:center; max-width:300px; width:90%;">
    <p style="margin:0 0 12px; font-weight:700;">Scan to open Quebec World V6</p>
    <div id="welcome-qr-box" style="display:inline-block; padding:12px; background:#ffffff;"></div>
    <p style="margin:10px 0 14px; font-size:12px; word-break:break-all;">https://vumilegabelana-droid.github.io/Quebec-World-V6/</p>
    <button type="button" id="close-qr-btn">Close</button>
  </div>
</div>

<script>
  const QW_DEMO_URL = "https://vumilegabelana-droid.github.io/Quebec-World-V6/";
  const openQrBtn = document.getElementById("open-qr-btn");
  const closeQrBtn = document.getElementById("close-qr-btn");
  const qrModal = document.getElementById("qr-modal");
  const qrBox = document.getElementById("welcome-qr-box");
  let qrRendered = false;

  openQrBtn.addEventListener("click", () => {
    if (!qrRendered && typeof QRCode !== "undefined") {
      new QRCode(qrBox, {
        text: QW_DEMO_URL,
        width: 180,
        height: 180,
        colorDark: "#000000",
        colorLight: "#ffffff",
        correctLevel: QRCode.CorrectLevel.M
      });
      qrRendered = true;
    }
    qrModal.style.display = "flex";
  });

  closeQrBtn.addEventListener("click", () => {
    qrModal.style.display = "none";
  });
</script>
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

export const PLANETS_7 = [
  { id: 'P1-JOZI', label: 'Jozi / Terra Prime', gravityG: 1.0, waterLevel: 0.0, accent: 0x38bdf8 },
  { id: 'P2-JUPITER', label: 'Jupiter Frontier', gravityG: 1.35, waterLevel: -2.0, accent: 0xf59e0b },
  { id: 'P3-ISLANDS-10', label: '10 Islands Sector', gravityG: 0.92, waterLevel: 0.5, accent: 0x10b981 },
  { id: 'P4-STATES-54', label: '54 States Grid', gravityG: 1.0, waterLevel: 0.0, accent: 0x6366f1 },
  { id: 'P5-CRYO', label: 'Cryo Basin', gravityG: 0.85, waterLevel: 0.2, accent: 0x22d3ee },
  { id: 'P6-FORGE', label: 'Iron Forge World', gravityG: 1.15, waterLevel: -1.0, accent: 0xeab308 },
  { id: 'P7-ORBIT', label: 'Orbital Quantum Ring', gravityG: 0.45, waterLevel: -99, accent: 0xf43f5e }
];

export const VEHICLES_4 = [
  { id: 'VEH-01-HEAVY', name: 'Ironclad Heavy Rig', class: 'LAND', category: 'heavy', track: 'QW-V6-RD11', ironTier: 2, addedIronKg: 650, wear: 0.08, rust: 0.02 },
  { id: 'VEH-02-CAR', name: 'Veloce Strada GT', class: 'LAND', category: 'car', track: 'QW-V6-RD13', ironTier: 1, addedIronKg: 180, wear: 0.04, rust: 0.01 },
  { id: 'VEH-03-SCOUT', name: 'Ridge-Viper Cycle', class: 'LAND', category: 'bike', track: 'QW-V6-RD16', ironTier: 1, addedIronKg: 65, wear: 0.05, rust: 0.01 },
  { id: 'VEH-04-MARINE', name: 'Corsair Coastal Craft', class: 'SEA', category: 'boat', track: 'QW-V6-RD17', ironTier: 2, addedIronKg: 420, wear: 0.12, rust: 0.09 }
];

export const ROCKETS_4 = [
  { id: 'RKT-01-CARGO', name: 'Aegis Heavy Booster', role: 'HEAVY_PAYLOAD', track: 'QW-V6-RD11', altitude: 0, state: 'READY' },
  { id: 'RKT-02-CREW', name: 'Valkyrie Shift Shuttle', role: 'CREW_ROTATION', track: 'QW-V6-RD15', altitude: 0, state: 'READY' },
  { id: 'RKT-03-BIO', name: 'Helios Bio-Carrier', role: 'COLD_CARGO', track: 'QW-V6-RD18', altitude: 0, state: 'READY' },
  { id: 'RKT-04-QUANT', name: 'Q-Vector Relay Craft', role: 'QUANTUM_LINK', track: 'QW-V6-RD19', altitude: 0, state: 'READY' }
];

export const ROTATION_HUBS = ['JOZI', 'JUPITER', 'ISLANDS_10', 'STATES_54'];
export const SHIFT_SLOTS = ['SHIFT_A', 'SHIFT_B', 'SHIFT_C'];

/**
 * Quantum (QW-V6-RD19) candidate scorer for shift/corridor/launch decisions.
 */
export function quantumScoreCandidates(candidates, { gravityG = 1.0, loadFactor = 0.5 } = {}) {
  let best = null;
  let bestScore = -Infinity;
  for (let i = 0; i < candidates.length; i++) {
    const c = candidates[i];
    const phase = (c.phase ?? i * 0.65) + loadFactor * Math.PI * 0.5;
    const coherence = (c.baseScore ?? 0.6) * (0.75 + 0.25 * Math.cos(phase));
    const gDelta = Math.abs(gravityG - (c.idealGravityG ?? 1.0)) * 0.22;
    const score = coherence - gDelta;
    if (score > bestScore) {
      bestScore = score;
      best = { ...c, quantumScore: Number(score.toFixed(4)) };
    }
  }
  return best;
}

/**
 * Attaches rig sockets & IK state onto a 3D vehicle or rocket object.
 */
export function attachVehicleRigSockets(obj, category = 'car') {
  const isHeavy = category === 'heavy' || category === 'rocket';
  const isBoat = category === 'boat';
  obj.userData.rig = {
    skeleton: 'SK_Player_Rig',
    sockets: {
      Socket_Pelvis_Seat: new THREE.Vector3(0, isHeavy ? 2.4 : 1.35, 0),
      Socket_Entry_Point: new THREE.Vector3(-3.0, 0, isBoat ? 1.5 : 0),
      Socket_Hand_L: new THREE.Vector3(-0.35, isHeavy ? 2.8 : 1.75, -0.55),
      Socket_Hand_R: new THREE.Vector3(0.35, isHeavy ? 2.8 : 1.75, -0.55),
      Socket_Foot_L: new THREE.Vector3(-0.25, isHeavy ? 2.0 : 0.75, -0.75),
      Socket_Foot_R: new THREE.Vector3(0.25, isHeavy ? 2.0 : 0.75, -0.75),
      Socket_Head_Camera: new THREE.Vector3(0, isHeavy ? 3.2 : 1.95, -0.15)
    },
    animState: 'IDLE',
    ikWeight: 0
  };
}

/**
 * Creates a full-body articulated humanoid worker with jointed limbs.
 */
export function createArticulatedHumanoid({ id, name, hub, shift, suitColor = 0x2563eb, hatColor = 0xf59e0b }) {
  const root = new THREE.Group();
  root.name = `HUMANOID_${id}`;

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd9a87e, roughness: 0.72 });
  const suitMat = new THREE.MeshStandardMaterial({ color: suitColor, roughness: 0.62, metalness: 0.15 });
  const legMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.75 });
  const hatMat = new THREE.MeshStandardMaterial({ color: hatColor, roughness: 0.35, metalness: 0.2 });

  const pelvis = new THREE.Group();
  pelvis.position.y = 0.95;
  root.add(pelvis);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.72, 0.3), suitMat);
  torso.position.y = 0.36;
  torso.castShadow = true;
  pelvis.add(torso);

  const headPivot = new THREE.Group();
  headPivot.position.y = 0.82;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.36, 0.34), skinMat);
  head.position.y = 0.18;
  const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.16, 16), hatMat);
  hat.position.y = 0.38;
  headPivot.add(head, hat);
  pelvis.add(headPivot);

  function limb(w, h, d, mat, x, y) {
    const p = new THREE.Group();
    p.position.set(x, y, 0);
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.y = -h * 0.5;
    m.castShadow = true;
    p.add(m);
    return p;
  }

  const leftArm = limb(0.16, 0.58, 0.16, suitMat, -0.38, 0.66);
  const rightArm = limb(0.16, 0.58, 0.16, suitMat, 0.38, 0.66);
  const leftLeg = limb(0.2, 0.82, 0.22, legMat, -0.15, 0.02);
  const rightLeg = limb(0.2, 0.82, 0.22, legMat, 0.15, 0.02);
  pelvis.add(leftArm, rightArm, leftLeg, rightLeg);

  root.userData = {
    id,
    name,
    hub,
    shift,
    phase: Math.random() * Math.PI * 2,
    joints: { pelvis, headPivot, leftArm, rightArm, leftLeg, rightLeg }
  };

  return root;
}

export function stepHumanoidLimbs(humanoid, dt, mode = 'WALK') {
  const ud = humanoid.userData;
  const { pelvis, headPivot, leftArm, rightArm, leftLeg, rightLeg } = ud.joints;
  if (mode === 'WALK') {
    ud.phase += dt * 9.5;
    const s = Math.sin(ud.phase) * 0.65;
    leftLeg.rotation.x = s;
    rightLeg.rotation.x = -s;
    leftArm.rotation.x = -s * 0.75;
    rightArm.rotation.x = s * 0.75;
    pelvis.position.y = 0.95 + Math.abs(Math.cos(ud.phase)) * 0.06;
    headPivot.rotation.y = Math.sin(ud.phase * 0.5) * 0.08;
  } else if (mode === 'WORK') {
    ud.phase += dt * 11.0;
    const c = Math.sin(ud.phase) * 0.85;
    leftLeg.rotation.x = -0.16;
    rightLeg.rotation.x = 0.16;
    leftArm.rotation.x = -0.7 + c * 0.5;
    rightArm.rotation.x = -0.9 + c;
    pelvis.position.y = 0.91 + Math.abs(Math.sin(ud.phase)) * 0.04;
    headPivot.rotation.x = 0.22;
  } else {
    leftLeg.rotation.x = THREE.MathUtils.lerp(leftLeg.rotation.x, 0, dt * 6);
    rightLeg.rotation.x = THREE.MathUtils.lerp(rightLeg.rotation.x, 0, dt * 6);
    leftArm.rotation.x = THREE.MathUtils.lerp(leftArm.rotation.x, -0.05, dt * 6);
    rightArm.rotation.x = THREE.MathUtils.lerp(rightArm.rotation.x, 0.05, dt * 6);
  }
}

/**
 * Builds megastructure hub with doorway opening and cutaway roof mesh, plus a bullet train consist.
 */
export function buildMegastructureAndBulletTrain(scene) {
  const group = new THREE.Group();
  group.name = 'CIVIL_MEGA_AND_BULLET_TRAIN';

  const wallMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.62, metalness: 0.3 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.35, metalness: 0.5 });
  const roofMesh = new THREE.Mesh(
    new THREE.BoxGeometry(22, 0.4, 14),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, transparent: true, opacity: 0.92 })
  );
  roofMesh.position.set(36, 9.2, -18);

  const hub = new THREE.Group();
  hub.position.set(36, 0, -18);
  const backW = new THREE.Mesh(new THREE.BoxGeometry(22, 9, 0.6), wallMat);
  backW.position.set(0, 4.5, -6.7);
  const leftW = new THREE.Mesh(new THREE.BoxGeometry(0.6, 9, 14), wallMat);
  leftW.position.set(-10.7, 4.5, 0);
  const rightW = new THREE.Mesh(new THREE.BoxGeometry(0.6, 9, 14), wallMat);
  rightW.position.set(10.7, 4.5, 0);
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(6, 2.2, 0.6), trimMat);
  lintel.position.set(0, 7.9, 6.7);
  hub.add(backW, leftW, rightW, lintel, roofMesh);
  group.add(hub);

  // Elevated guideway & bullet train consist
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-45, 5.5, 22),
    new THREE.Vector3(-10, 6.5, 26),
    new THREE.Vector3(25, 6.5, 22),
    new THREE.Vector3(55, 5.5, 14)
  ]);

  const railPts = curve.getPoints(60);
  const railGeom = new THREE.BufferGeometry().setFromPoints(railPts);
  const railLine = new THREE.Line(
    railGeom,
    new THREE.LineBasicMaterial({ color: 0x38bdf8 })
  );
  group.add(railLine);

  const trainCars = [];
  const trainMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25, metalness: 0.65 });
  const noseMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.3, metalness: 0.45 });
  for (let i = 0; i < 4; i++) {
    const car = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.7, 5.5), i === 0 ? noseMat : trainMat);
    car.castShadow = true;
    group.add(car);
    trainCars.push(car);
  }

  if (scene) scene.add(group);

  let tHead = 0;
  return {
    setCutaway(enabled) {
      roofMesh.visible = !enabled;
    },
    stepTrain(dt) {
      tHead = (tHead + dt * 0.09) % 1;
      const up = new THREE.Vector3(0, 1, 0);
      trainCars.forEach((car, idx) => {
        const t = (tHead - idx * 0.045 + 1) % 1;
        const pos = curve.getPointAt(t);
        const tan = curve.getTangentAt(t).normalize();
        car.position.copy(pos);
        const m = new THREE.Matrix4().lookAt(new THREE.Vector3(0, 0, 0), tan, up);
        car.quaternion.setFromRotationMatrix(m);
      });
    }
  };
}

/**
 * Main universe controller tying together 7 planets, 4 vehicles, 4 rockets,
 * rotating humanoid shifts across Jozi/Jupiter/10 Islands/54 States, and Quantum RD19.
 */
export function createUniverseController({ scene = window.__jhbScene, shiftSec = 40 } = {}) {
  let planetIndex = 0;
  let rotationIndex = 0;
  let simTime = 0;

  if (typeof window.worldState === 'object' && window.worldState) {
    window.worldState.vehicles = window.worldState.vehicles || VEHICLES_4.map((v) => ({ ...v }));
    window.worldState.rockets = window.worldState.rockets || ROCKETS_4.map((r) => ({ ...r }));
  }

  const megaAndTrain = buildMegastructureAndBulletTrain(scene);
  const humanoids = [];
  if (scene) {
    for (let i = 0; i < 8; i++) {
      const hub = ROTATION_HUBS[i % ROTATION_HUBS.length];
      const shift = SHIFT_SLOTS[i % SHIFT_SLOTS.length];
      const h = createArticulatedHumanoid({
        id: `H-0${i + 1}`,
        name: `Crew-${hub}-${i + 1}`,
        hub,
        shift
      });
      h.position.set(16 + (i % 4) * 4.5, 0, -10 + Math.floor(i / 4) * 5);
      scene.add(h);
      humanoids.push(h);
    }
  }

  function emit(ev) {
    if (typeof window.addItem === 'function') window.addItem(ev);
    if (typeof window.inspectObject === 'function') window.inspectObject(ev);
    if (typeof window.notifyNativeBridge === 'function') window.notifyNativeBridge('haptic', ev.type);
  }

  function setPlanet(indexOrId) {
    const nextIdx =
      typeof indexOrId === 'number'
        ? ((indexOrId % PLANETS_7.length) + PLANETS_7.length) % PLANETS_7.length
        : Math.max(0, PLANETS_7.findIndex((p) => p.id === indexOrId));
    planetIndex = nextIdx;
    const planet = PLANETS_7[planetIndex];

    const qPick = quantumScoreCandidates(
      [
        { id: 'CAND-SHIFT-A', baseScore: 0.88, idealGravityG: 1.0, phase: 0.2 },
        { id: 'CAND-SHIFT-B', baseScore: 0.84, idealGravityG: 1.25, phase: 1.1 },
        { id: 'CAND-SHIFT-C', baseScore: 0.86, idealGravityG: 0.85, phase: 2.0 }
      ],
      { gravityG: planet.gravityG, loadFactor: 0.5 }
    );

    const ev = {
      type: 'PLANET_SECTOR_ACTIVE',
      planet,
      quantumCandidate: qPick,
      activeHub: ROTATION_HUBS[rotationIndex % ROTATION_HUBS.length],
      activeShift: SHIFT_SLOTS[rotationIndex % SHIFT_SLOTS.length],
      vehiclesCount: VEHICLES_4.length,
      rocketsCount: ROCKETS_4.length,
      at: new Date().toISOString()
    };
    emit(ev);
    return ev;
  }

  function step(dt = 0.016) {
    simTime += dt;
    megaAndTrain.stepTrain(dt);

    const activeHub = ROTATION_HUBS[rotationIndex % ROTATION_HUBS.length];
    const activeShift = SHIFT_SLOTS[rotationIndex % SHIFT_SLOTS.length];

    humanoids.forEach((h, idx) => {
      const mode = h.userData.hub === activeHub ? 'WORK' : 'WALK';
      stepHumanoidLimbs(h, dt, mode);
      h.position.x += Math.cos(simTime * 0.7 + idx) * dt * 0.6;
      h.position.z += Math.sin(simTime * 0.7 + idx) * dt * 0.6;
    });

    const nextRotations = Math.floor(simTime / shiftSec);
    if (nextRotations > rotationIndex) {
      rotationIndex = nextRotations;
      const newHub = ROTATION_HUBS[rotationIndex % ROTATION_HUBS.length];
      const newShift = SHIFT_SLOTS[rotationIndex % SHIFT_SLOTS.length];
      const planet = PLANETS_7[planetIndex];
      const qPick = quantumScoreCandidates(
        [
          { id: 'ROUTE-CORRIDOR-ALPHA', baseScore: 0.9, idealGravityG: planet.gravityG, phase: rotationIndex * 0.4 },
          { id: 'ROUTE-ORBIT-RELAY', baseScore: 0.87, idealGravityG: 0.7, phase: rotationIndex * 0.9 }
        ],
        { gravityG: planet.gravityG, loadFactor: (rotationIndex % 5) * 0.2 }
      );

      humanoids.forEach((h, idx) => {
        h.userData.hub = ROTATION_HUBS[(rotationIndex + idx) % ROTATION_HUBS.length];
        h.userData.shift = SHIFT_SLOTS[(rotationIndex + idx) % SHIFT_SLOTS.length];
      });

      emit({
        type: 'ROTATION_SHIFT_SYNC',
        rotationIndex,
        planetId: planet.id,
        hub: newHub,
        shift: newShift,
        quantumPick: qPick,
        at: new Date().toISOString()
      });
    }
  }

  return {
    step,
    setPlanet,
    setCutaway: megaAndTrain.setCutaway,
    getState: () => ({
      simTime,
      planet: PLANETS_7[planetIndex],
      rotationIndex,
      activeHub: ROTATION_HUBS[rotationIndex % ROTATION_HUBS.length],
      activeShift: SHIFT_SLOTS[rotationIndex % SHIFT_SLOTS.length],
      vehicles: VEHICLES_4,
      rockets: ROCKETS_4
    })
  };
}
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

/**
 * Wraps a universe controller with 0.25s IK boarding/exiting, roof cutaway updates,
 * and rocket launch/landing triggers tied to the 7 planets & Quantum (RD19) scorer.
 */
export function attachNextStageInteractions({
  universeController,
  player,
  buildingsManager = null,
  cutawayGroups = []
} = {}) {
  let activeBoardTarget = null;
  let boardingProgress = 0; // 0 = outside, 1 = seated
  let isBoarding = false;
  let isExiting = false;
  const BOARD_DURATION = 0.25;

  function emit(type, detail) {
    const payload = { type, ...detail, at: new Date().toISOString() };
    if (typeof window.addItem === 'function') window.addItem(payload);
    if (typeof window.inspectObject === 'function') window.inspectObject(payload);
    if (typeof window.notifyNativeBridge === 'function') window.notifyNativeBridge('haptic', type);
    return payload;
  }

  function requestBoard(targetObj, meta = {}) {
    if (!targetObj || !player) return;
    activeBoardTarget = { obj: targetObj, meta };
    isBoarding = true;
    isExiting = false;
    if (targetObj.userData?.rig) {
      targetObj.userData.rig.animState = 'ENTERING';
    }
    emit('BOARDING_STARTED', { targetName: targetObj.name || meta.id || 'Craft', ...meta });
  }

  function requestExit() {
    if (!activeBoardTarget) return;
    isExiting = true;
    isBoarding = false;
    if (activeBoardTarget.obj.userData?.rig) {
      activeBoardTarget.obj.userData.rig.animState = 'EXITING';
    }
    emit('EXITING_STARTED', { targetName: activeBoardTarget.obj.name || activeBoardTarget.meta.id || 'Craft' });
  }

  function triggerRocketPulse(rocketId) {
    const state = universeController?.getState?.();
    const rockets = state?.rockets || [];
    const rkt = rockets.find((r) => r.id === rocketId) || rockets[0];
    if (!rkt) return null;

    rkt.state = rkt.state === 'IN_FLIGHT' ? 'PAD_READY' : 'IN_FLIGHT';
    rkt.altitude = rkt.state === 'IN_FLIGHT' ? 120 : 0;

    return emit('ROCKET_STAGE_TOGGLED', {
      rocketId: rkt.id,
      name: rkt.name,
      track: rkt.track,
      state: rkt.state,
      altitude: rkt.altitude,
      planetId: state?.planet?.id || 'P1-JOZI'
    });
  }

  function step(dt = 0.016) {
    universeController?.step?.(dt);

    const playerPos = player?.position || window.__jhbPlayer?.position;
    if (buildingsManager?.updateWalkthroughCutaways && playerPos) {
      buildingsManager.updateWalkthroughCutaways(playerPos);
    }

    for (const grp of cutawayGroups) {
      const roof = grp?.userData?.roofMesh || grp?.userData?.megastructure?.roofMesh;
      const radius = grp?.userData?.cutawayRadius ?? 12;
      if (roof && playerPos) {
        roof.visible = playerPos.distanceTo(grp.position) > radius;
      }
    }

    if (activeBoardTarget && player) {
      const { obj, meta } = activeBoardTarget;
      const rig = obj.userData?.rig;
      const seatOffset = rig?.sockets?.Socket_Pelvis_Seat || new THREE.Vector3(0, 1.4, 0);
      const entryOffset = rig?.sockets?.Socket_Entry_Point || new THREE.Vector3(-3, 0, 0);

      const seatWorld = obj.position.clone().add(seatOffset);
      const entryWorld = obj.position.clone().add(entryOffset);

      if (isBoarding) {
        boardingProgress = Math.min(1, boardingProgress + dt / BOARD_DURATION);
        player.position.lerpVectors(entryWorld, seatWorld, boardingProgress);
        if (rig) rig.ikWeight = boardingProgress;
        if (boardingProgress >= 1) {
          isBoarding = false;
          if (rig) rig.animState = 'SEATED';
          emit('BOARDING_COMPLETE', { targetName: obj.name || meta.id || 'Craft', ...meta });
        }
      } else if (isExiting) {
        boardingProgress = Math.max(0, boardingProgress - dt / BOARD_DURATION);
        player.position.lerpVectors(entryWorld, seatWorld, boardingProgress);
        if (rig) rig.ikWeight = boardingProgress;
        if (boardingProgress <= 0) {
          isExiting = false;
          if (rig) rig.animState = 'IDLE';
          emit('EXITING_COMPLETE', { targetName: obj.name || meta.id || 'Craft', ...meta });
          activeBoardTarget = null;
        }
      } else if (boardingProgress >= 1) {
        player.position.copy(seatWorld);
      }
    }
  }

  return {
    step,
    requestBoard,
    requestExit,
    triggerRocketPulse,
    getBoardingState: () => ({
      active: Boolean(activeBoardTarget),
      progress: boardingProgress,
      isBoarding,
      isExiting
    })
  };
}
/**
 * Mounts a compact HUD & control bar wired to universeController and nextStageInteractions.
 */
export function mountUniverseHudBar({
  universeController,
  nextStage = null,
  container = document.body
} = {}) {
  if (!universeController || !container) return null;

  const styleId = 'qw-v6-universe-hud-styles';
  if (!document.getElementById(styleId)) {
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
      #qwUniverseHud {
        position: fixed;
        right: 12px;
        bottom: 12px;
        z-index: 40;
        width: min(360px, calc(100vw - 24px));
        background: rgba(15, 23, 42, 0.88);
        color: #f8fafc;
        border: 1px solid rgba(148, 163, 184, 0.35);
        border-radius: 12px;
        padding: 10px 12px;
        font-family: system-ui, -apple-system, sans-serif;
        font-size: 12px;
        backdrop-filter: blur(8px);
        box-shadow: 0 10px 28px rgba(0, 0, 0, 0.4);
      }
      #qwUniverseHud .hud-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 8px;
      }
      #qwUniverseHud .hud-title {
        font-weight: 700;
        font-size: 12px;
        letter-spacing: 0.03em;
        color: #38bdf8;
      }
      #qwUniverseHud .hud-row {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 6px;
      }
      #qwUniverseHud select, #qwUniverseHud button {
        background: #1e293b;
        color: #f8fafc;
        border: 1px solid #475569;
        border-radius: 7px;
        padding: 5px 8px;
        font-size: 11px;
        cursor: pointer;
      }
      #qwUniverseHud button:hover {
        background: #334155;
      }
      #qwUniverseHud .hud-meta {
        font-size: 11px;
        line-height: 1.4;
        color: #cbd5e1;
      }
      #qwUniverseHud.collapsed .hud-body {
        display: none;
      }
    `;
    document.head.appendChild(style);
  }

  const root = document.createElement('div');
  root.id = 'qwUniverseHud';
  root.innerHTML = `
    <div class="hud-top">
      <span class="hud-title">QW-V6 · 7P / 4V / 4R / RD19</span>
      <button type="button" id="qwHudToggleBtn">Minimize</button>
    </div>
    <div class="hud-body">
      <div class="hud-meta" id="qwHudStatus">Loading universe state...</div>
      <div class="hud-row">
        <button type="button" id="qwPrevPlanetBtn">◀ Planet</button>
        <button type="button" id="qwNextPlanetBtn">Planet ▶</button>
        <button type="button" id="qwCutawayBtn">Cutaway: OFF</button>
      </div>
      <div class="hud-row">
        <select id="qwVehicleSelect" aria-label="Select Vehicle"></select>
        <button type="button" id="qwBoardBtn">Board</button>
        <button type="button" id="qwExitBtn">Exit</button>
      </div>
      <div class="hud-row">
        <select id="qwRocketSelect" aria-label="Select Rocket"></select>
        <button type="button" id="qwRocketPulseBtn">Launch / Pad</button>
      </div>
    </div>
  `;
  container.appendChild(root);

  const statusEl = root.querySelector('#qwHudStatus');
  const vehSelect = root.querySelector('#qwVehicleSelect');
  const rktSelect = root.querySelector('#qwRocketSelect');
  const cutawayBtn = root.querySelector('#qwCutawayBtn');

  let currentPlanetIdx = 0;
  let cutawayOn = false;

  const initState = universeController.getState();
  for (const v of initState.vehicles || []) {
    const opt = document.createElement('option');
    opt.value = v.id;
    opt.textContent = `${v.id} · ${v.name}`;
    vehSelect.appendChild(opt);
  }
  for (const r of initState.rockets || []) {
    const opt = document.createElement('option');
    opt.value = r.id;
    opt.textContent = `${r.id} · ${r.name}`;
    rktSelect.appendChild(opt);
  }

  function refreshStatus() {
    const st = universeController.getState();
    const p = st.planet;
    statusEl.textContent = `${p.id} (${p.gravityG}g) · Hub: ${st.activeHub} [${st.activeShift}] · Rot #${st.rotationIndex} · RD19 Active`;
  }

  root.querySelector('#qwHudToggleBtn').addEventListener('click', (e) => {
    root.classList.toggle('collapsed');
    e.target.textContent = root.classList.contains('collapsed') ? 'Expand' : 'Minimize';
  });

  root.querySelector('#qwPrevPlanetBtn').addEventListener('click', () => {
    currentPlanetIdx = (currentPlanetIdx + 6) % 7;
    universeController.setPlanet(currentPlanetIdx);
    refreshStatus();
  });

  root.querySelector('#qwNextPlanetBtn').addEventListener('click', () => {
    currentPlanetIdx = (currentPlanetIdx + 1) % 7;
    universeController.setPlanet(currentPlanetIdx);
    refreshStatus();
  });

  cutawayBtn.addEventListener('click', () => {
    cutawayOn = !cutawayOn;
    universeController.setCutaway(cutawayOn);
    cutawayBtn.textContent = `Cutaway: ${cutawayOn ? 'ON' : 'OFF'}`;
  });

  root.querySelector('#qwBoardBtn').addEventListener('click', () => {
    const target =
      window.__jhbActiveVehicle ||
      (window.__jhbCityObjects || []).find((o) => o.name?.includes('VEHICLE') || o.name?.includes('RIG'));
    nextStage?.requestBoard?.(target, { vehicleId: vehSelect.value });
  });

  root.querySelector('#qwExitBtn').addEventListener('click', () => {
    nextStage?.requestExit?.();
  });

  root.querySelector('#qwRocketPulseBtn').addEventListener('click', () => {
    nextStage?.triggerRocketPulse?.(rktSelect.value);
    refreshStatus();
  });

  const intervalId = window.setInterval(refreshStatus, 500);
  refreshStatus();

  return {
    root,
    refreshStatus,
    destroy() {
      window.clearInterval(intervalId);
      root.remove();
    }
  };
}
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Ctrqnsportation — Quebec World V6 Manual Push Bundle</title>
  <style>
    :root {
      --bg: #070c16;
      --panel: rgba(15, 23, 42, 0.9);
      --border: rgba(148, 163, 184, 0.25);
      --text: #f8fafc;
      --muted: #94a3b8;
      --accent: #38bdf8;
      --accent-2: #f59e0b;
      --ok: #10b981;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: var(--bg);
      color: var(--text);
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      overflow: hidden;
    }
    #sceneCanvas {
      display: block;
      width: 100vw;
      height: 100vh;
    }
    .hud-top {
      position: fixed;
      top: 12px;
      left: 12px;
      right: 12px;
      z-index: 30;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      pointer-events: none;
    }
    .hud-group {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
      pointer-events: auto;
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 6px 10px;
      backdrop-filter: blur(8px);
    }
    .badge {
      font-size: 11px;
      font-weight: 700;
      padding: 3px 8px;
      border-radius: 999px;
      background: rgba(56, 189, 248, 0.15);
      color: var(--accent);
      border: 1px solid rgba(56, 189, 248, 0.35);
    }
    .badge.warn {
      background: rgba(245, 158, 11, 0.15);
      color: var(--accent-2);
      border-color: rgba(245, 158, 11, 0.35);
    }
    button, select, input {
      background: #1e293b;
      color: var(--text);
      border: 1px solid #475569;
      border-radius: 7px;
      padding: 5px 9px;
      font-size: 11px;
      cursor: pointer;
    }
    input[type="text"] {
      background: #090e1a;
      cursor: text;
    }
    button:hover { background: #334155; }
    .hud-bottom {
      position: fixed;
      left: 12px;
      bottom: 12px;
      z-index: 30;
      width: min(440px, calc(100vw - 24px));
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 10px 12px;
      backdrop-filter: blur(8px);
      font-size: 11px;
    }
    .row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      margin-top: 6px;
    }
    .log-box {
      margin-top: 8px;
      max-height: 110px;
      overflow-y: auto;
      background: #090e1a;
      border: 1px solid rgba(148, 163, 184, 0.18);
      border-radius: 8px;
      padding: 6px 8px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 10px;
      color: #cbd5e1;
      white-space: pre-wrap;
    }
  </style>
</head>
<body>
  <canvas id="sceneCanvas"></canvas>

  <div class="hud-top">
    <div class="hud-group">
      <span class="badge">QW-V6 · MANUAL PUSH BUNDLE</span>
      <span id="inputBadge" class="badge warn">INPUT: KEYBOARD</span>
      <span id="lanBadge" class="badge">LAN:
// Manual copy-paste ES module blueprint for Quebec World V6 Founder Mobile Home Screen
// Consolidates all 20 control-center pages, 4 live 3D worlds, QR session & sandbox rules,
// simulated comms/game sync, and QbC/lease/wardrobe/fraud guardrails into one blueprint object.
// Entity: K2026244798 | Founder & Virtual Landlord: Vumile Vincent Gabelana | Mode: operating_demo

export const FOUNDER_MOBILE_HOME_BLUEPRINT = Object.freeze({
  entity: "K2026244798",
  repository: "vumilegabelana-droid/Quebec-World-V6",
  founderRole: "CEO, Founder & Virtual Landlord (3D Architecture & 3D Testing Sign-Off)",
  releaseMode: "operating_demo",
  liveLaunchEnabled: false,
  manualCustodyOnly: true,

  worlds: Object.freeze({
    jozi: { id: "jozi", label: "Jozi", landmarks: ["Johannesburg CBD", "Sandton", "Glendale", "Durban", "Pretoria Bays"], npcRange: [0, 130] },
    jupiter: { id: "jupiter", label: "Jupiter", tracks: ["QW-V6-RD11", "QW-V6-RD19"], mfgrPrefix: "QW-V6-MFGR-" },
    islands_54: { id: "islands_54", label: "54 Island", prototypes: ["RiverGuard AI", "OceanSort AI-01"] },
    islands_10: { id: "islands_10", label: "10 Island", prototypes: ["RiverGuard AI", "OceanSort AI-01"] }
  }),

  homeScreenSections: Object.freeze([
    {
      id: "top_status_and_qr_bar",
      title: "Top Status, Entity & QR Session Bar",
      controls: ["entity_k2026244798_badge", "operating_demo_lock_pill", "qr_token_verifier_status", "learner_readonly_banner"]
    },
    {
      id: "world_and_page_dock",
      title: "4-World Switcher & 20-Page Launch Dock",
      controls: ["world_selector_4", "page_grid_20", "quick_return_home"]
    },
    {
      id: "live_3d_viewport_and_joypad",
      title: "Live 3D Viewport, Joypad & :8787 Bridge HUD",
      controls: ["threejs_canvas_frame", "dual_touchpad_joypad", "ws_8787_handshake_indicator", "sim_call_text_game_sync_toasts"]
    },
    {
      id: "economy_wardrobe_and_fraud_panel",
      title: "QbC Ledger, Corporate Leases, AI Wardrobe & Fraud Guard",
      controls: ["qbc_receipt_log", "corporate_lease_notes", "ai_wardrobe_store_gate", "dup_and_unauth_account_alerts"]
    },
    {
      id: "governance_and_validation_rail",
      title: "Governance, TIA (1-44436) & External Ref Rail",
      controls: ["demo_readiness_gate", "delegation_and_shareholder_routing", "tia_1_44436_notes", "standard_bank_and_sasria_refs"]
    }
  ]),

  pages20: Object.freeze([
    { pageNo: 1, id: "home", title: "Home 3D Frame", section: "top_status_and_qr_bar", worldScoped: true, mutatingInLearner: false },
    { pageNo: 2, id: "districts", title: "Districts & Bays", section: "world_and_page_dock", worldScoped: true, mutatingInLearner: true },
    { pageNo: 3, id: "terrain", title: "Terrain & Sculptor", section: "live_3d_viewport_and_joypad", worldScoped: true, mutatingInLearner: true },
    { pageNo: 4, id: "fleet", title: "Fleet & Machinery", section: "live_3d_viewport_and_joypad", worldScoped: true, mutatingInLearner: true },
    { pageNo: 5, id: "npc", title: "NPC Director (0-130)", section: "live_3d_viewport_and_joypad", worldScoped: true, mutatingInLearner: true },
    { pageNo: 6, id: "rd_blueprints", title: "Jupiter RD11-RD19", section: "governance_and_validation_rail", worldScoped: false, mutatingInLearner: false },
    { pageNo: 7, id: "mfgr_receipts", title: "MFGR Receipts", section: "governance_and_validation_rail", worldScoped: false, mutatingInLearner: false },
    { pageNo: 8, id: "riverguard", title: "RiverGuard AI", section: "live_3d_viewport_and_joypad", worldScoped: true, mutatingInLearner: false },
    { pageNo: 9, id: "oceansort", title: "OceanSort AI-01", section: "live_3d_viewport_and_joypad", worldScoped: true, mutatingInLearner: false },
    { pageNo: 10, id: "qbc_leases", title: "QbC & Corporate Leases", section: "economy_wardrobe_and_fraud_panel", worldScoped: false, mutatingInLearner: true },
    { pageNo: 11, id: "wardrobe_atelier", title: "AI Wardrobe Store", section: "economy_wardrobe_and_fraud_panel", worldScoped: true, mutatingInLearner: true },
    { pageNo: 12, id: "fraud_guard", title: "Account Fraud Guard", section: "economy_wardrobe_and_fraud_panel", worldScoped: false, mutatingInLearner: false },
    { pageNo: 13, id: "joypad", title: "Joypad & QR Pair", section: "live_3d_viewport_and_joypad", worldScoped: true, mutatingInLearner: false },
    { pageNo: 14, id: "tv", title: "Smart TV & Media", section: "live_3d_viewport_and_joypad", worldScoped: true, mutatingInLearner: false },
    { pageNo: 15, id: "bridge", title: "WS Bridge :8787", section: "live_3d_viewport_and_joypad", worldScoped: false, mutatingInLearner: false },
    { pageNo: 16, id: "learner_sandbox", title: "Learner Sandbox", section: "top_status_and_qr_bar", worldScoped: false, mutatingInLearner: false },
    { pageNo: 17, id: "demo_readiness", title: "Demo Readiness", section: "governance_and_validation_rail", worldScoped: false, mutatingInLearner: false },
    { pageNo: 18, id: "role_delegation", title: "Role Delegation", section: "governance_and_validation_rail", worldScoped: false, mutatingInLearner: false },
    { pageNo: 19, id: "compliance_audit", title: "Compliance & Audit", section: "governance_and_validation_rail", worldScoped: false, mutatingInLearner: false },
    { pageNo: 20, id: "funding_tracker", title: "TIA & Partner Refs", section: "governance_and_validation_rail", worldScoped: false, mutatingInLearner: false }
  ]),

  guardrails: Object.freeze({
    qrRegistryRequiredForVerifiedSession: true,
    learnerReadonlyBlocksMutations: true,
    simulatedCommsOnly: true,
    wardrobeRequiresPurchaseFirst: true,
    wardrobeNamingMode: "custom_ai_brand",
    qbcSeparateFromRealMoneyLeases: true,
    fraudTriggers: Object.freeze(["unauthorised_user", "duplicated_account"]),
    externalRefs: Object.freeze({
      tia: "1-44436",
      standardBank: ["C-0030987139", "72186351"],
      sasria: "CAS-79096-G9X1T0"
    })
  })
});

export function buildHomeScreenPageGroups(blueprint = FOUNDER_MOBILE_HOME_BLUEPRINT) {
  const grouped = new Map();
  for (const sec of blueprint.homeScreenSections) {
    grouped.set(sec.id, {
      section: sec,
      pages: []
    });
  }
  for (const page of blueprint.pages20) {
    const bucket = grouped.get(page.section);
    if (bucket) bucket.pages.push(page);
  }
  return Array.from(grouped.values());
}
<script type="module">
  import { initQuebecWorldFounderHome } from "./quebec-world-founder-home-mount.js";
  await initQuebecWorldFounderHome({ containerEl: document.body, registryUrl: "./qr-distribution-registry.json" });
</script>
// Manual copy-paste ES module blueprint for Quebec World V6 Founder Mobile Home Screen
// Consolidates all 20 control-center pages, 4 live 3D worlds, QR session & sandbox rules,
// simulated comms/game sync, and QbC/lease/wardrobe/fraud guardrails into one blueprint object.
// Entity: K2026244798 | Founder & Virtual Landlord: Vumile Vincent Gabelana | Mode: operating_demo

export const FOUNDER_MOBILE_HOME_BLUEPRINT = Object.freeze({
  entity: "K2026244798",
  repository: "vumilegabelana-droid/Quebec-World-V6",
  founderRole: "CEO, Founder & Virtual Landlord (3D Architecture & 3D Testing Sign-Off)",
  releaseMode: "operating_demo",
  liveLaunchEnabled: false,
  manualCustodyOnly: true,

  worlds: Object.freeze({
    jozi: {
      id: "jozi",
      label: "Jozi",
      landmarks: ["Johannesburg CBD", "Sandton", "Glendale", "Durban", "Pretoria Bays"],
      npcRange: [0, 130]
    },
    jupiter: {
      id: "jupiter",
      label: "Jupiter",
      tracks: ["QW-V6-RD11", "QW-V6-RD19"],
      mfgrPrefix: "QW-V6-MFGR-"
    },
    islands_54: {
      id: "islands_54",
      label: "54 Island",
      prototypes: ["RiverGuard AI", "OceanSort AI-01"]
    },
    islands_10: {
      id: "islands_10",
      label: "10 Island",
      prototypes: ["RiverGuard AI", "OceanSort AI-01"]
    }
  }),

  homeScreenSections: Object.freeze([
    {
      id: "top_status_and_qr_bar",
      title: "Top Status, Entity & QR Session Bar",
      controls: [
        "entity_k2026244798_badge",
        "operating_demo_lock_pill",
        "qr_token_verifier_status",
        "learner_readonly_banner"
      ]
    },
    {
      id: "world_and_page_dock",
      title: "4-World Switcher & 20-Page Launch Dock",
      controls: [
        "world_selector_4",
        "page_grid_20",
        "quick_return_home"
      ]
    },
    {
      id: "live_3d_viewport_and_joypad",
      title: "Live 3D Viewport, Joypad & :8787 Bridge HUD",
      controls: [
        "threejs_canvas_frame",
        "dual_touchpad_joypad",
        "ws_8787_handshake_indicator",
        "sim_call_text_game_sync_toasts"
      ]
    },
    {
      id: "economy_wardrobe_and_fraud_panel",
      title: "QbC Ledger, Corporate Leases, AI Wardrobe & Fraud Guard",
      controls: [
        "qbc_receipt_log",
        "corporate_lease_notes",
        "ai_wardrobe_store_gate",
        "dup_and_unauth_account_alerts"
      ]
    },
    {
      id: "governance_and_validation_rail",
      title: "Governance, TIA (1-44436) & External Ref Rail",
      controls: [
        "demo_readiness_gate",
        "delegation_and_shareholder_routing",
        "tia_1_44436_notes",
        "standard_bank_and_sasria_refs"
      ]
    }
  ]),

  pages20: Object.freeze([
    { pageNo: 1, id: "home", title: "Home 3D Frame", section: "top_status_and_qr_bar", worldScoped: true, mutatingInLearner: false },
    { pageNo: 2, id: "districts", title: "Districts & Bays", section: "world_and_page_dock", worldScoped: true, mutatingInLearner: true },
    { pageNo: 3, id: "terrain", title: "Terrain & Sculptor", section: "live_3d_viewport_and_joypad", worldScoped: true, mutatingInLearner: true },
    { pageNo: 4, id: "fleet", title: "Fleet & Machinery", section: "live_3d_viewport_and_joypad", worldScoped: true, mutatingInLearner: true },
    { pageNo: 5, id: "npc", title: "NPC Director (0-130)", section: "live_3d_viewport_and_joypad", worldScoped: true, mutatingInLearner: true },
    { pageNo: 6, id: "rd_blueprints", title: "Jupiter RD11-RD19", section: "governance_and_validation_rail", worldScoped: false, mutatingInLearner: false },
    { pageNo: 7, id: "mfgr_receipts", title: "MFGR Receipts", section: "governance_and_validation_rail", worldScoped: false, mutatingInLearner: false },
    { pageNo: 8, id: "riverguard", title: "RiverGuard AI", section: "live_3d_viewport_and_joypad", worldScoped: true, mutatingInLearner: false },
    { pageNo: 9, id: "oceansort", title: "OceanSort AI-01", section: "live_3d_viewport_and_joypad", worldScoped: true, mutatingInLearner: false },
    { pageNo: 10, id: "qbc_leases", title: "QbC & Corporate Leases", section: "economy_wardrobe_and_fraud_panel", worldScoped: false, mutatingInLearner: true },
    { pageNo: 11, id: "wardrobe_atelier", title: "AI Wardrobe Store", section: "economy_wardrobe_and_fraud_panel", worldScoped: true, mutatingInLearner: true },
    { pageNo: 12, id: "fraud_guard", title: "Account Fraud Guard", section: "economy_wardrobe_and_fraud_panel", worldScoped: false, mutatingInLearner: false },
    { pageNo: 13, id: "joypad", title: "Joypad & QR Pair", section: "live_3d_viewport_and_joypad", worldScoped: true, mutatingInLearner: false },
    { pageNo: 14, id: "tv", title: "Smart TV & Media", section: "live_3d_viewport_and_joypad", worldScoped: true, mutatingInLearner: false },
    { pageNo: 15, id: "bridge", title: "WS Bridge :8787", section: "live_3d_viewport_and_joypad", worldScoped: false, mutatingInLearner: false },
    { pageNo: 16, id: "learner_sandbox", title: "Learner Sandbox", section: "top_status_and_qr_bar", worldScoped: false, mutatingInLearner: false },
    { pageNo: 17, id: "demo_readiness", title: "Demo Readiness", section: "governance_and_validation_rail", worldScoped: false, mutatingInLearner: false },
    { pageNo: 18, id: "role_delegation", title: "Role Delegation", section: "governance_and_validation_rail", worldScoped: false, mutatingInLearner: false },
    { pageNo: 19, id: "compliance_audit", title: "Compliance & Audit", section: "governance_and_validation_rail", worldScoped: false, mutatingInLearner: false },
    { pageNo: 20, id: "funding_tracker", title: "TIA & Partner Refs", section: "governance_and_validation_rail", worldScoped: false, mutatingInLearner: false }
  ]),

  guardrails: Object.freeze({
    qrRegistryRequiredForVerifiedSession: true,
    learnerReadonlyBlocksMutations: true,
    simulatedCommsOnly: true,
    wardrobeRequiresPurchaseFirst: true,
    wardrobeNamingMode: "custom_ai_brand",
    qbcSeparateFromRealMoneyLeases: true,
    fraudTriggers: Object.freeze(["unauthorised_user", "duplicated_account"]),
    externalRefs: Object.freeze({
      tia: "1-44436",
      standardBank: ["C-0030987139", "72186351"],
      sasria: "CAS-79096-G9X1T0"
    })
  })
});

export function buildHomeScreenPageGroups(blueprint = FOUNDER_MOBILE_HOME_BLUEPRINT) {
  const grouped = new Map();
  for (const sec of blueprint.homeScreenSections) {
    grouped.set(sec.id, {
      section: sec,
      pages: []
    });
  }
  for (const page of blueprint.pages20) {
    const bucket = grouped.get(page.section);
    if (bucket) bucket.pages.push(page);
  }
  return Array.from(grouped.values());
}
// Manual copy-paste ES module prototype for Quebec World V6 Communications Hub
// Supports simulated voice call channel, simulated SMS/text channel, Smart TV / multi-transport
// stereo media state, and :8787 WebSocket / MQTT-style bridge event dispatch under operating_demo.
// Entity: K2026244798 | Founder & Virtual Landlord: Vumile Vincent Gabelana | Mode: operating_demo

export const COMMS_MEDIA_CHANNELS = Object.freeze({
  simulatedVoice: Object.freeze(["ops_dispatch", "bay_intercom", "fleet_radio"]),
  simulatedText: Object.freeze(["bay_alert", "demo_note", "learner_prompt"]),
  stereoMediaTargets: Object.freeze(["smart_tv", "jozi_transport", "jupiter_bay", "islands_hub"])
});

export function createV6WorldCommsPrototype({
  entity = "K2026244798",
  releaseMode = "operating_demo",
  readOnlySandbox = false,
  socket = null,
  onEvent = null
} = {}) {
  const history = [];
  let activeCall = null;
  let stereoState = {
    sourceLabel: "Demo Stereo Stream",
    target: "smart_tv",
    playing: false,
    volume: 65,
    muted: false
  };

  function recordAndEmit(kind, detail) {
    const entry = {
      id: `COMMS-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      entity,
      releaseMode,
      simulatedOnly: true,
      kind,
      detail,
      timestamp: new Date().toISOString()
    };
    history.unshift(entry);
    if (history.length > 100) history.pop();

    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("quebec:v6-comms", { detail: entry }));
      window.dispatchEvent(new CustomEvent("quebec:demo-comms-sync", {
        detail: {
          id: entry.id,
          kind: kind === "voice_call" ? "simulated_call" : kind === "text_msg" ? "simulated_text" : "indoor_game_sync",
          simulatedOnly: true,
          callerLabel: detail.peer || detail.sender || detail.target,
          senderLabel: detail.sender || detail.peer,
          topic: detail.topic || detail.channel,
          message: detail.message || detail.sourceLabel || "",
          zone: detail.world || "jozi",
          action: kind,
          coords: detail.coords || { x: 0, y: 0, z: 0 },
          timestamp: entry.timestamp
        }
      }));
    }

    if (typeof onEvent === "function") {
      onEvent(entry);
    }

    if (!readOnlySandbox && socket && socket.readyState === 1) {
      socket.send(JSON.stringify({
        entity,
        command: "v6_comms_proto_event",
        payload: entry
      }));
    }

    return entry;
  }

  return {
    getHistory: () => history.slice(),
    getActiveCall: () => (activeCall ? { ...activeCall } : null),
    getStereoState: () => ({ ...stereoState }),

    startSimulatedCall({ peer = "Sandton Bay Ops", channel = "ops_dispatch", topic = "3D Bay Check", world = "jozi" } = {}) {
      activeCall = {
        callId: `VC-${Date.now().toString(36).toUpperCase()}`,
        peer,
        channel: COMMS_MEDIA_CHANNELS.simulatedVoice.includes(channel) ? channel : "ops_dispatch",
        topic,
        world,
        state: "connected_simulated",
        startedAt: new Date().toISOString()
      };
      return recordAndEmit("voice_call", { ...activeCall });
    },

    endSimulatedCall(reason = "completed") {
      if (!activeCall) return null;
      const ended = { ...activeCall, state: "ended_simulated", reason, endedAt: new Date().toISOString() };
      activeCall = null;
      return recordAndEmit("voice_call", ended);
    },

    sendSimulatedText({ sender = "Pretoria Project Bay", channel = "bay_alert", message = "Demo telemetry check ready.", world = "jozi" } = {}) {
      return recordAndEmit("text_msg", {
        sender,
        channel: COMMS_MEDIA_CHANNELS.simulatedText.includes(channel) ? channel : "bay_alert",
        message,
        world
      });
    },

    updateStereoMedia(patch = {}) {
      const nextTarget = COMMS_MEDIA_CHANNELS.stereoMediaTargets.includes(patch.target)
        ? patch.target
        : stereoState.target;
      const nextVol = typeof patch.volume === "number"
        ? Math.max(0, Math.min(100, Math.round(patch.volume)))
        : stereoState.volume;

      stereoState = {
        ...stereoState,
        sourceLabel: typeof patch.sourceLabel === "string" && patch.sourceLabel.trim()
          ? patch.sourceLabel.trim()
          : stereoState.sourceLabel,
        target: nextTarget,
        playing: typeof patch.playing === "boolean" ? patch.playing : stereoState.playing,
        volume: nextVol,
        muted: typeof patch.muted === "boolean" ? patch.muted : stereoState.muted
      };

      return recordAndEmit("stereo_media", { ...stereoState });
    },

    handleIncomingBridgeMessage(rawData) {
      try {
        const parsed = typeof rawData === "string" ? JSON.parse(rawData) : rawData;
        if (!parsed || typeof parsed !== "object") return null;
        if (parsed.command === "v6_comms_proto_event" && parsed.payload) {
          return recordAndEmit(parsed.payload.kind || "bridge_sync", parsed.payload.detail || parsed.payload);
        }
        return null;
      } catch {
        return null;
      }
    }
  };
}
// Manual copy-paste ES module prototype for Quebec World V6 Energy Grid & Microgrid Simulation
// Models district bus loads, battery reserve balancing (lithium/sodium simulation labels),
// passive radiative cooling offsets & :8787 bridge telemetry under operating_demo.
// Entity: K2026244798 | Founder & Virtual Landlord: Vumile Vincent Gabelana | Mode: operating_demo

export const ENERGY_GRID_ZONES = Object.freeze({
  jozi: Object.freeze(["Johannesburg CBD Bus", "Sandton Bus", "Glendale Bus", "Durban Bus", "Pretoria Bays Bus"]),
  jupiter: Object.freeze(["Jupiter Core Bus", "RD11 Grid Bay", "RD19 Orbital Relay Bus"]),
  islands_54: Object.freeze(["54 Island Microgrid", "RiverGuard Station Bus"]),
  islands_10: Object.freeze(["10 Island Microgrid", "OceanSort Dock Bus"])
});

export function createV6EnergyGridPrototype({
  entity = "K2026244798",
  releaseMode = "operating_demo",
  readOnlySandbox = false,
  socket = null,
  onTelemetry = null
} = {}) {
  let state = {
    world: "jozi",
    busId: "Johannesburg CBD Bus",
    generationKw: 420,
    loadKw: 310,
    batterySocPct: 78,
    batteryChemistryMode: "hybrid_li_na_sim",
    passiveCoolingOffsetKw: 24,
    gridStatus: "balanced_simulated",
    simulatedOnly: true
  };

  const telemetryLog = [];

  function recomputeGridStatus() {
    const netAvailableKw = state.generationKw + state.passiveCoolingOffsetKw - state.loadKw;
    if (netAvailableKw < -40 || state.batterySocPct < 15) {
      state.gridStatus = "reserve_shed_simulated";
    } else if (netAvailableKw >= 0) {
      state.gridStatus = "balanced_simulated";
    } else {
      state.gridStatus = "battery_draw_simulated";
    }
    return netAvailableKw;
  }

  function emitSnapshot(reason = "update") {
    const netKw = recomputeGridStatus();
    const packet = {
      id: `GRID-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`,
      entity,
      releaseMode,
      rdTrackRef: "QW-V6-RD11",
      simulatedOnly: true,
      reason,
      netKw,
      state: { ...state },
      timestamp: new Date().toISOString()
    };

    telemetryLog.unshift(packet);
    if (telemetryLog.length > 100) telemetryLog.pop();

    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("quebec:energy-grid-telemetry", { detail: packet }));
    }
    if (typeof onTelemetry === "function") {
      onTelemetry(packet);
    }
    if (!readOnlySandbox && socket && socket.readyState === 1) {
      socket.send(JSON.stringify({
        entity,
        command: "energy_grid_telemetry",
        payload: packet
      }));
    }

    return packet;
  }

  recomputeGridStatus();

  return {
    getState: () => ({ ...state }),
    getZones: () => ENERGY_GRID_ZONES,
    getTelemetryLog: () => telemetryLog.slice(),

    setBus({ world = state.world, busId = null } = {}) {
      const validWorlds = Object.keys(ENERGY_GRID_ZONES);
      const nextWorld = validWorlds.includes(world) ? world : state.world;
      const buses = ENERGY_GRID_ZONES[nextWorld];
      const nextBus = busId && buses.includes(busId) ? busId : buses[0];
      state = { ...state, world: nextWorld, busId: nextBus };
      return emitSnapshot("bus_switch");
    },

    adjustFlows({ generationKw, loadKw, batterySocPct, passiveCoolingOffsetKw, batteryChemistryMode } = {}) {
      if (readOnlySandbox) {
        return { ok: false, reason: "read_only_learner_sandbox_blocked", state: { ...state } };
      }

      state = {
        ...state,
        generationKw: typeof generationKw === "number" && Number.isFinite(generationKw)
          ? Math.max(0, Math.min(5000, generationKw))
          : state.generationKw,
        loadKw: typeof loadKw === "number" && Number.isFinite(loadKw)
          ? Math.max(0, Math.min(5000, loadKw))
          : state.loadKw,
        batterySocPct: typeof batterySocPct === "number" && Number.isFinite(batterySocPct)
          ? Math.max(0, Math.min(100, batterySocPct))
          : state.batterySocPct,
        passiveCoolingOffsetKw: typeof passiveCoolingOffsetKw === "number" && Number.isFinite(passiveCoolingOffsetKw)
          ? Math.max(0, Math.min(1000, passiveCoolingOffsetKw))
          : state.passiveCoolingOffsetKw,
        batteryChemistryMode: typeof batteryChemistryMode === "string" && batteryChemistryMode.trim()
          ? batteryChemistryMode.trim()
          : state.batteryChemistryMode
      };

      const packet = emitSnapshot("flow_adjustment");
      return { ok: true, packet };
    },

    tickSimulation(deltaSeconds = 1) {
      const dt = Math.max(0.1, Math.min(60, Number(deltaSeconds) || 1));
      const netKw = state.generationKw + state.passiveCoolingOffsetKw - state.loadKw;
      const socDelta = (netKw * (dt / 3600)) * 0.25;
      state.batterySocPct = Math.max(0, Math.min(100, Number((state.batterySocPct + socDelta).toFixed(2))));
      return emitSnapshot("sim_tick");
    }
  };
}
// Manual copy-paste ES module prototype for Quebec World V6 WiFi Mesh & Solar PV Simulation
// Models solar array generation, inverter/MPPT load sharing, WiFi mesh node RSSI & link budget,
// power-save / brownout shedding & :8787 bridge telemetry under operating_demo.
// Entity: K2026244798 | Founder & Virtual Landlord: Vumile Vincent Gabelana | Mode: operating_demo

export const WIFI_SOLAR_SITES = Object.freeze({
  jozi: Object.freeze(["Johannesburg CBD Hub", "Sandton Relay", "Glendale Node", "Durban Coastal Link", "Pretoria Bay AP"]),
  jupiter: Object.freeze(["Jupiter Core Array", "RD11 Solar Bay", "RD19 Orbital Uplink AP"]),
  islands_54: Object.freeze(["54 Island Solar Ring", "RiverGuard Bank AP"]),
  islands_10: Object.freeze(["10 Island Solar Array", "OceanSort Dock AP"])
});

export function createV6WifiAndSolarPrototype({
  entity = "K2026244798",
  releaseMode = "operating_demo",
  readOnlySandbox = false,
  socket = null,
  onTelemetry = null
} = {}) {
  let state = {
    world: "jozi",
    siteId: "Johannesburg CBD Hub",
    irradianceWm2: 780,
    arrayCapacityKw: 48,
    solarOutputKw: 37.4,
    inverterEfficiencyPct: 96.5,
    wifiLoadKw: 4.8,
    meshNodesOnline: 12,
    meshNodesTotal: 12,
    avgRssiDbm: -52,
    throughputMbps: 840,
    wifiPowerMode: "full_mesh_simulated",
    simulatedOnly: true
  };

  const telemetryLog = [];

  function recomputeLinks() {
    const usableSolarKw = Number(((state.solarOutputKw * state.inverterEfficiencyPct) / 100).toFixed(2));
    if (usableSolarKw < state.wifiLoadKw * 0.6) {
      state.wifiPowerMode = "eco_shed_simulated";
      state.meshNodesOnline = Math.max(2, Math.floor(state.meshNodesTotal * 0.5));
      state.avgRssiDbm = Math.min(-68, state.avgRssiDbm - 10);
      state.throughputMbps = 220;
    } else if (usableSolarKw < state.wifiLoadKw) {
      state.wifiPowerMode = "throttled_link_simulated";
      state.meshNodesOnline = Math.max(4, Math.floor(state.meshNodesTotal * 0.75));
      state.avgRssiDbm = Math.min(-60, state.avgRssiDbm - 4);
      state.throughputMbps = 510;
    } else {
      state.wifiPowerMode = "full_mesh_simulated";
      state.meshNodesOnline = state.meshNodesTotal;
      state.throughputMbps = 840;
    }
    return usableSolarKw;
  }

  function emitSnapshot(reason = "update") {
    const usableSolarKw = recomputeLinks();
    const packet = {
      id: `WSOL-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`,
      entity,
      releaseMode,
      rdTrackRef: "QW-V6-RD11",
      simulatedOnly: true,
      reason,
      usableSolarKw,
      state: { ...state },
      timestamp: new Date().toISOString()
    };

    telemetryLog.unshift(packet);
    if (telemetryLog.length > 100) telemetryLog.pop();

    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("quebec:wifi-solar-telemetry", { detail: packet }));
    }
    if (typeof onTelemetry === "function") {
      onTelemetry(packet);
    }
    if (!readOnlySandbox && socket && socket.readyState === 1) {
      socket.send(JSON.stringify({
        entity,
        command: "wifi_solar_telemetry",
        payload: packet
      }));
    }

    return packet;
  }

  recomputeLinks();

  return {
    getState: () => ({ ...state }),
    getSites: () => WIFI_SOLAR_SITES,
    getTelemetryLog: () => telemetryLog.slice(),

    setSite({ world = state.world, siteId = null } = {}) {
      const validWorlds = Object.keys(WIFI_SOLAR_SITES);
      const nextWorld = validWorlds.includes(world) ? world : state.world;
      const sites = WIFI_SOLAR_SITES[nextWorld];
      const nextSite = siteId && sites.includes(siteId) ? siteId : sites[0];
      state = { ...state, world: nextWorld, siteId: nextSite };
      return emitSnapshot("site_switch");
    },

    updateSolarAndWifi({
      irradianceWm2,
      arrayCapacityKw,
      inverterEfficiencyPct,
      wifiLoadKw,
      meshNodesTotal,
      avgRssiDbm
    } = {}) {
      if (readOnlySandbox) {
        return { ok: false, reason: "read_only_learner_sandbox_blocked", state: { ...state } };
      }

      if (typeof arrayCapacityKw === "number" && Number.isFinite(arrayCapacityKw)) {
        state.arrayCapacityKw = Math.max(1, Math.min(2000, arrayCapacityKw));
      }
      if (typeof irradianceWm2 === "number" && Number.isFinite(irradianceWm2)) {
        state.irradianceWm2 = Math.max(0, Math.min(1400, irradianceWm2));
      }
      if (typeof inverterEfficiencyPct === "number" && Number.isFinite(inverterEfficiencyPct)) {
        state.inverterEfficiencyPct = Math.max(50, Math.min(99.5, inverterEfficiencyPct));
      }
      if (typeof wifiLoadKw === "number" && Number.isFinite(wifiLoadKw)) {
        state.wifiLoadKw = Math.max(0.1, Math.min(500, wifiLoadKw));
      }
      if (typeof meshNodesTotal === "number" && Number.isFinite(meshNodesTotal)) {
        state.meshNodesTotal = Math.max(1, Math.min(256, Math.round(meshNodesTotal)));
      }
      if (typeof avgRssiDbm === "number" && Number.isFinite(avgRssiDbm)) {
        state.avgRssiDbm = Math.max(-95, Math.min(-25, Math.round(avgRssiDbm)));
      }

      const deratedFactor = Math.min(1, state.irradianceWm2 / 1000);
      state.solarOutputKw = Number((state.arrayCapacityKw * deratedFactor).toFixed(2));

      const packet = emitSnapshot("solar_wifi_update");
      return { ok: true, packet };
    }
  };
}
// Manual copy-paste ES module prototype for Quebec World V6 Supercomputer Control Centre Island
// Models compute cluster nodes, cooling/energy & solar-WiFi integration, RiverGuard AI & OceanSort AI-01
// island telemetry, and :8787 WebSocket / MQTT-style bridge packets under operating_demo.
// Entity: K2026244798 | Founder & Virtual Landlord: Vumile Vincent Gabelana | Mode: operating_demo

export const SUPERCOMPUTER_ISLAND_ZONES = Object.freeze({
  islands_54: Object.freeze(["54 Island Core Ring", "RiverGuard Bank Telemetry Bay", "Solar-Mesh Relay Pier"]),
  islands_10: Object.freeze(["10 Island Core Ring", "OceanSort Dock Telemetry Bay", "Solar-Mesh Relay Pier"])
});

export function createV6SupercomputerIslandPrototype({
  entity = "K2026244798",
  releaseMode = "operating_demo",
  readOnlySandbox = false,
  socket = null,
  onTelemetry = null
} = {}) {
  let state = {
    world: "islands_54",
    islandZone: "54 Island Core Ring",
    activeRacks: 16,
    totalRacks: 16,
    computeLoadPct: 64,
    rackTempC: 31.5,
    passiveRadiativeCoolingKw: 38,
    solarInputKw: 44,
    batteryReservePct: 86,
    meshLinkHealthy: true,
    riverGuardAlertLevel: "nominal_sim",
    oceanSortBatchRateKgHr: 145,
    simulatedOnly: true
  };

  const telemetryLog = [];

  function recomputeIslandHealth() {
    const netPowerKw = state.solarInputKw + state.passiveRadiativeCoolingKw - (state.computeLoadPct * 0.85);
    if (state.rackTempC > 42 || state.batteryReservePct < 15) {
      state.activeRacks = Math.max(4, Math.floor(state.totalRacks * 0.5));
      state.meshLinkHealthy = false;
    } else if (netPowerKw < 0) {
      state.activeRacks = Math.max(8, Math.floor(state.totalRacks * 0.75));
      state.meshLinkHealthy = true;
    } else {
      state.activeRacks = state.totalRacks;
      state.meshLinkHealthy = true;
    }
    return Number(netPowerKw.toFixed(2));
  }

  function emitSnapshot(reason = "update") {
    const netPowerKw = recomputeIslandHealth();
    const packet = {
      id: `ISLC-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`,
      entity,
      releaseMode,
      rdTrackRef: "QW-V6-RD11..RD19",
      simulatedOnly: true,
      reason,
      netPowerKw,
      state: { ...state },
      timestamp: new Date().toISOString()
    };

    telemetryLog.unshift(packet);
    if (telemetryLog.length > 100) telemetryLog.pop();

    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("quebec:supercomputer-island-telemetry", { detail: packet }));
    }
    if (typeof onTelemetry === "function") {
      onTelemetry(packet);
    }
    if (!readOnlySandbox && socket && socket.readyState === 1) {
      socket.send(JSON.stringify({
        entity,
        command: "supercomputer_island_telemetry",
        payload: packet
      }));
    }

    return packet;
  }

  recomputeIslandHealth();

  return {
    getState: () => ({ ...state }),
    getZones: () => SUPERCOMPUTER_ISLAND_ZONES,
    getTelemetryLog: () => telemetryLog.slice(),

    setIslandZone({ world = "islands_54", islandZone = null } = {}) {
      const targetWorld = world === "islands_10" ? "islands_10" : "islands_54";
      const zones = SUPERCOMPUTER_ISLAND_ZONES[targetWorld];
      const nextZone = islandZone && zones.includes(islandZone) ? islandZone : zones[0];
      state = { ...state, world: targetWorld, islandZone: nextZone };
      return emitSnapshot("island_zone_switch");
    },

    updateIslandSystems({
      computeLoadPct,
      rackTempC,
      passiveRadiativeCoolingKw,
      solarInputKw,
      batteryReservePct,
      riverGuardAlertLevel,
      oceanSortBatchRateKgHr
    } = {}) {
      if (readOnlySandbox) {
        return { ok: false, reason: "read_only_learner_sandbox_blocked", state: { ...state } };
      }

      if (typeof computeLoadPct === "number" && Number.isFinite(computeLoadPct)) {
        state.computeLoadPct = Math.max(0, Math.min(100, computeLoadPct));
      }
      if (typeof rackTempC === "number" && Number.isFinite(rackTempC)) {
        state.rackTempC = Math.max(10, Math.min(85, rackTempC));
      }
      if (typeof passiveRadiativeCoolingKw === "number" && Number.isFinite(passiveRadiativeCoolingKw)) {
        state.passiveRadiativeCoolingKw = Math.max(0, Math.min(1000, passiveRadiativeCoolingKw));
      }
      if (typeof solarInputKw === "number" && Number.isFinite(solarInputKw)) {
        state.solarInputKw = Math.max(0, Math.min(2000, solarInputKw));
      }
      if (typeof batteryReservePct === "number" && Number.isFinite(batteryReservePct)) {
        state.batteryReservePct = Math.max(0, Math.min(100, batteryReservePct));
      }
      if (typeof riverGuardAlertLevel === "string" && riverGuardAlertLevel.trim()) {
        state.riverGuardAlertLevel = riverGuardAlertLevel.trim();
      }
      if (typeof oceanSortBatchRateKgHr === "number" && Number.isFinite(oceanSortBatchRateKgHr)) {
        state.oceanSortBatchRateKgHr = Math.max(0, Math.min(5000, oceanSortBatchRateKgHr));
      }

      const packet = emitSnapshot("island_systems_update");
      return { ok: true, packet };
    }
  };
}
// Manual copy-paste ES module panel for Quebec World V6 Energy Grid, Solar/WiFi & Island Control
// Renders live telemetry & controls for createV6EnergyGridPrototype, createV6WifiAndSolarPrototype,
// and createV6SupercomputerIslandPrototype under Entity K2026244798 (operating_demo).
// Entity: K2026244798 | Founder & Virtual Landlord: Vumile Vincent Gabelana | Mode: operating_demo

function escHtml(val) {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function mountEnergySolarWifiIslandPanel({
  containerEl = typeof document !== "undefined" ? document.body : null,
  energyGrid = null,
  wifiSolar = null,
  islandCtrl = null
} = {}) {
  if (!containerEl || typeof document === "undefined") {
    return { refresh() {}, destroy() {} };
  }

  let root = document.getElementById("qw-v6-energy-solar-island-panel");
  if (!root) {
    root = document.createElement("section");
    root.id = "qw-v6-energy-solar-island-panel";
    root.style.cssText = [
      "margin:12px 0",
      "padding:14px",
      "border-radius:14px",
      "background:#0b1220",
      "border:1px solid #233552",
      "color:#eef4ff",
      "font-family:ui-monospace,SFMono-Regular,Menlo,monospace",
      "font-size:12px"
    ].join(";");
    containerEl.appendChild(root);
  }

  function refresh() {
    const gridState = energyGrid?.getState ? energyGrid.getState() : null;
    const wsState = wifiSolar?.getState ? wifiSolar.getState() : null;
    const islState = islandCtrl?.getState ? islandCtrl.getState() : null;

    const netGridKw = gridState
      ? gridState.generationKw + gridState.passiveCoolingOffsetKw - gridState.loadKw
      : 0;
    const usableSolarKw = wsState
      ? Number(((wsState.solarOutputKw * wsState.inverterEfficiencyPct) / 100).toFixed(2))
      : 0;
    const netIslandKw = islState
      ? Number((islState.solarInputKw + islState.passiveRadiativeCoolingKw - islState.computeLoadPct * 0.85).toFixed(2))
      : 0;

    root.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
        <div>
          <div style="font-size:13px;font-weight:700;color:#d6b36a;">QUEBEC WORLD V6 — ENERGY GRID, SOLAR/WIFI & ISLAND TELEMETRY</div>
          <div style="font-size:11px;color:#98abc7;">Entity K2026244798 • Mode: operating_demo • Simulated Telemetry Only</div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button type="button" data-qw-sim="tick_grid" style="padding:5px 9px;border-radius:8px;border:1px solid #38bdf8;background:#101b2e;color:#38bdf8;cursor:pointer;font-size:11px;">Tick Grid +15s</button>
          <button type="button" data-qw-sim="solar_eco" style="padding:5px 9px;border-radius:8px;border:1px solid #fbbf24;background:#101b2e;color:#fbbf24;cursor:pointer;font-size:11px;">Test Low Solar</button>
          <button type="button" data-qw-sim="solar_full" style="padding:5px 9px;border-radius:8px;border:1px solid #34d399;background:#101b2e;color:#34d399;cursor:pointer;font-size:11px;">Restore Full Solar</button>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;">
        <div style="padding:10px;border-radius:10px;background:#0f192a;border:1px solid #1b2a42;">
          <div style="font-weight:700;color:#34d399;margin-bottom:6px;">Energy Grid (RD11)</div>
          <div>Bus: ${escHtml(gridState?.busId || "N/A")}</div>
          <div>Gen: ${escHtml(gridState?.generationKw ?? 0)} kW • Load: ${escHtml(gridState?.loadKw ?? 0)} kW</div>
          <div>Passive Cool: +${escHtml(gridState?.passiveCoolingOffsetKw ?? 0)} kW • Net: ${escHtml(netGridKw)} kW</div>
          <div>Battery SoC: ${escHtml(gridState?.batterySocPct ?? 0)}% • ${escHtml(gridState?.gridStatus || "idle")}</div>
        </div>

        <div style="padding:10px;border-radius:10px;background:#0f192a;border:1px solid #1b2a42;">
          <div style="font-weight:700;color:#fbbf24;margin-bottom:6px;">Solar PV & WiFi Mesh</div>
          <div>Site: ${escHtml(wsState?.siteId || "N/A")}</div>
          <div>Irradiance: ${escHtml(wsState?.irradianceWm2 ?? 0)} W/m² • Usable: ${escHtml(usableSolarKw)} kW</div>
          <div>Mesh APs: ${escHtml(wsState?.meshNodesOnline ?? 0)}/${escHtml(wsState?.meshNodesTotal ?? 0)} • RSSI: ${escHtml(wsState?.avgRssiDbm ?? 0)} dBm</div>
          <div>Link Mode: ${escHtml(wsState?.wifiPowerMode || "idle")} • ${escHtml(wsState?.throughputMbps ?? 0)} Mbps</div>
        </div>

        <div style="padding:10px;border-radius:10px;background:#0f192a;border:1px solid #1b2a42;">
          <div style="font-weight:700;color:#38bdf8;margin-bottom:6px;">Supercomputer Island</div>
          <div>Zone: ${escHtml(islState?.islandZone || "N/A")}</div>
          <div>Racks: ${escHtml(islState?.activeRacks ?? 0)}/${escHtml(islState?.totalRacks ?? 0)} • Load: ${escHtml(islState?.computeLoadPct ?? 0)}%</div>
          <div>Temp: ${escHtml(islState?.rackTempC ?? 0)}°C • Net Power: ${escHtml(netIslandKw)} kW</div>
          <div>RiverGuard: ${escHtml(islState?.riverGuardAlertLevel || "nominal_sim")} • OceanSort: ${escHtml(islState?.oceanSortBatchRateKgHr ?? 0)} kg/h</div>
        </div>
      </div>
    `;

    root.querySelector('[data-qw-sim="tick_grid"]')?.addEventListener("click", () => {
      energyGrid?.tickSimulation?.(15);
      refresh();
    });
    root.querySelector('[data-qw-sim="solar_eco"]')?.addEventListener("click", () => {
      wifiSolar?.updateSolarAndWifi?.({ irradianceWm2: 80, wifiLoadKw: 12 });
      refresh();
    });
    root.querySelector('[data-qw-sim="solar_full"]')?.addEventListener("click", () => {
      wifiSolar?.updateSolarAndWifi?.({ irradianceWm2: 820, wifiLoadKw: 4.8 });
      refresh();
    });
  }

  refresh();

  if (typeof window !== "undefined") {
    const onAnyTelemetry = () => refresh();
    window.addEventListener("quebec:energy-grid-telemetry", onAnyTelemetry);
    window.addEventListener("quebec:wifi-solar-telemetry", onAnyTelemetry);
    window.addEventListener("quebec:supercomputer-island-telemetry", onAnyTelemetry);

    return {
      refresh,
      destroy() {
        window.removeEventListener("quebec:energy-grid-telemetry", onAnyTelemetry);
        window.removeEventListener("quebec:wifi-solar-telemetry", onAnyTelemetry);
        window.removeEventListener("quebec:supercomputer-island-telemetry", onAnyTelemetry);
        if (root.parentNode) root.parentNode.removeChild(root);
      }
    };
  }

  return { refresh, destroy() {} };
}
// Manual copy-paste ES module test & mount harness for Quebec World V6
// Wires createV6WorldCommsPrototype, createV6EnergyGridPrototype, createV6WifiAndSolarPrototype,
// createV6SupercomputerIslandPrototype & mountEnergySolarWifiIslandPanel into one harness.
// Entity: K2026244798 | Founder & Virtual Landlord: Vumile Vincent Gabelana | Mode: operating_demo

import { createV6WorldCommsPrototype } from "./v6-world-communications-prototype.js";
import { createV6EnergyGridPrototype } from "./v6-energy-grid-prototype.js";
import { createV6WifiAndSolarPrototype } from "./v6-wifi-and-solar-prototype.js";
import { createV6SupercomputerIslandPrototype } from "./v6-supercomputer-island-prototype.js";
import { mountEnergySolarWifiIslandPanel } from "./v6-energy-solar-wifi-island-panel.js";

export function createV6SystemsTestHarness({
  containerEl = typeof document !== "undefined" ? document.body : null,
  readOnlySandbox = false,
  socket = null
} = {}) {
  const comms = createV6WorldCommsPrototype({
    entity: "K2026244798",
    releaseMode: "operating_demo",
    readOnlySandbox,
    socket
  });

  const energyGrid = createV6EnergyGridPrototype({
    entity: "K2026244798",
    releaseMode: "operating_demo",
    readOnlySandbox,
    socket
  });

  const wifiSolar = createV6WifiAndSolarPrototype({
    entity: "K2026244798",
    releaseMode: "operating_demo",
    readOnlySandbox,
    socket
  });

  const islandCtrl = createV6SupercomputerIslandPrototype({
    entity: "K2026244798",
    releaseMode: "operating_demo",
    readOnlySandbox,
    socket
  });

  const panel = mountEnergySolarWifiIslandPanel({
    containerEl,
    energyGrid,
    wifiSolar,
    islandCtrl
  });

  function runTelemetrySmokeCheck() {
    const callEvt = comms.startSimulatedCall({
      peer: "54 Island Relay",
      channel: "bay_intercom",
      topic: "Solar & Grid Link Check",
      world: "islands_54"
    });
    const textEvt = comms.sendSimulatedText({
      sender: "RiverGuard AI Bay",
      channel: "bay_alert",
      message: "Simulated bank telemetry nominal.",
      world: "islands_54"
    });
    const gridEvt = energyGrid.tickSimulation(10);
    const wsEvt = wifiSolar.updateSolarAndWifi({ irradianceWm2: 840, wifiLoadKw: 5.2 });
    const islEvt = islandCtrl.updateIslandSystems({ computeLoadPct: 58, rackTempC: 30.8 });

    panel.refresh();

    return {
      ok: Boolean(callEvt?.id && textEvt?.id && gridEvt?.id && wsEvt?.id && islEvt?.id),
      entity: "K2026244798",
      releaseMode: "operating_demo",
      liveLaunchEnabled: false,
      lastEvents: {
        callId: callEvt.id,
        textId: textEvt.id,
        gridId: gridEvt.id,
        wifiSolarId: wsEvt.id,
        islandId: islEvt.id
      }
    };
  }

  return {
    comms,
    energyGrid,
    wifiSolar,
    islandCtrl,
    panel,
    runTelemetrySmokeCheck,
    destroy() {
      panel.destroy();
    }
  };
}
// Complete copy-paste ES module test & mount harness for Quebec World V6
// Wires createV6WorldCommsPrototype, createV6EnergyGridPrototype, createV6WifiAndSolarPrototype,
// createV6SupercomputerIslandPrototype & mountEnergySolarWifiIslandPanel into one harness.
// Entity: K2026244798 | Founder & Virtual Landlord: Vumile Vincent Gabelana | Mode: operating_demo

import { createV6WorldCommsPrototype } from "./v6-world-communications-prototype.js";
import { createV6EnergyGridPrototype } from "./v6-energy-grid-prototype.js";
import { createV6WifiAndSolarPrototype } from "./v6-wifi-and-solar-prototype.js";
import { createV6SupercomputerIslandPrototype } from "./v6-supercomputer-island-prototype.js";
import { mountEnergySolarWifiIslandPanel } from "./v6-energy-solar-wifi-island-panel.js";

export function createV6SystemsTestHarness({
  containerEl = typeof document !== "undefined" ? document.body : null,
  readOnlySandbox = false,
  socket = null
} = {}) {
  const comms = createV6WorldCommsPrototype({
    entity: "K2026244798",
    releaseMode: "operating_demo",
    readOnlySandbox,
    socket
  });

  const energyGrid = createV6EnergyGridPrototype({
    entity: "K2026244798",
    releaseMode: "operating_demo",
    readOnlySandbox,
    socket
  });

  const wifiSolar = createV6WifiAndSolarPrototype({
    entity: "K2026244798",
    releaseMode: "operating_demo",
    readOnlySandbox,
    socket
  });

  const islandCtrl = createV6SupercomputerIslandPrototype({
    entity: "K2026244798",
    releaseMode: "operating_demo",
    readOnlySandbox,
    socket
  });

  const panel = mountEnergySolarWifiIslandPanel({
    containerEl,
    energyGrid,
    wifiSolar,
    islandCtrl
  });

  function runTelemetrySmokeCheck() {
    const callEvt = comms.startSimulatedCall({
      peer: "54 Island Relay",
      channel: "bay_intercom",
      topic: "Solar & Grid Link Check",
      world: "islands_54"
    });
    const textEvt = comms.sendSimulatedText({
      sender: "RiverGuard AI Bay",
      channel: "bay_alert",
      message: "Simulated bank telemetry nominal.",
      world: "islands_54"
    });
    const gridEvt = energyGrid.tickSimulation(10);
    const wsEvt = wifiSolar.updateSolarAndWifi({ irradianceWm2: 840, wifiLoadKw: 5.2 });
    const islEvt = islandCtrl.updateIslandSystems({ computeLoadPct: 58, rackTempC: 30.8 });

    panel.refresh();

    return {
      ok: Boolean(callEvt?.id && textEvt?.id && gridEvt?.id && wsEvt?.id && islEvt?.id),
      entity: "K2026244798",
      releaseMode: "operating_demo",
      liveLaunchEnabled: false,
      lastEvents: {
        callId: callEvt.id,
        textId: textEvt.id,
        gridId: gridEvt.id,
        wifiSolarId: wsEvt.id,
        islandId: islEvt.id
      }
    };
  }

  return {
    comms,
    energyGrid,
    wifiSolar,
    islandCtrl,
    panel,
    runTelemetrySmokeCheck,
    destroy() {
      panel.destroy();
    }
  };
}// Complete copy-paste ES module test & mount harness for Quebec World V6
// Wires createV6WorldCommsPrototype, createV6EnergyGridPrototype, createV6WifiAndSolarPrototype,
// createV6SupercomputerIslandPrototype & mountEnergySolarWifiIslandPanel into one harness.
// Entity: K2026244798 | Founder & Virtual Landlord: Vumile Vincent Gabelana | Mode: operating_demo

import { createV6WorldCommsPrototype } from "./v6-world-communications-prototype.js";
import { createV6EnergyGridPrototype } from "./v6-energy-grid-prototype.js";
import { createV6WifiAndSolarPrototype } from "./v6-wifi-and-solar-prototype.js";
import { createV6SupercomputerIslandPrototype } from "./v6-supercomputer-island-prototype.js";
import { mountEnergySolarWifiIslandPanel } from "./v6-energy-solar-wifi-island-panel.js";

export function createV6SystemsTestHarness({
  containerEl = typeof document !== "undefined" ? document.body : null,
  readOnlySandbox = false,
  socket = null
} = {}) {
  const comms = createV6WorldCommsPrototype({
    entity: "K2026244798",
    releaseMode: "operating_demo",
    readOnlySandbox,
    socket
  });

  const energyGrid = createV6EnergyGridPrototype({
    entity: "K2026244798",
    releaseMode: "operating_demo",
    readOnlySandbox,
    socket
  });

  const wifiSolar = createV6WifiAndSolarPrototype({
    entity: "K2026244798",
    releaseMode: "operating_demo",
    readOnlySandbox,
    socket
  });

  const islandCtrl = createV6SupercomputerIslandPrototype({
    entity: "K2026244798",
    releaseMode: "operating_demo",
    readOnlySandbox,
    socket
  });

  const panel = mountEnergySolarWifiIslandPanel({
    containerEl,
    energyGrid,
    wifiSolar,
    islandCtrl
  });

  function runTelemetrySmokeCheck() {
    const callEvt = comms.startSimulatedCall({
      peer: "54 Island Relay",
      channel: "bay_intercom",
      topic: "Solar & Grid Link Check",
      world: "islands_54"
    });
    const textEvt = comms.sendSimulatedText({
      sender: "RiverGuard AI Bay",
      channel: "bay_alert",
      message: "Simulated bank telemetry nominal.",
      world: "islands_54"
    });
    const gridEvt = energyGrid.tickSimulation(10);
    const wsEvt = wifiSolar.updateSolarAndWifi({ irradianceWm2: 840, wifiLoadKw: 5.2 });
    const islEvt = islandCtrl.updateIslandSystems({ computeLoadPct: 58, rackTempC: 30.8 });

    panel.refresh();

    return {
      ok: Boolean(callEvt?.id && textEvt?.id && gridEvt?.id && wsEvt?.id && islEvt?.id),
      entity: "K2026244798",
      releaseMode: "operating_demo",
      liveLaunchEnabled: false,
      lastEvents: {
        callId: callEvt.id,
        textId: textEvt.id,
        gridId: gridEvt.id,
        wifiSolarId: wsEvt.id,
        islandId: islEvt.id
      }
    };
  }

  return {
    comms,
    energyGrid,
    wifiSolar,
    islandCtrl,
    panel,
    runTelemetrySmokeCheck,
    destroy() {
      panel.destroy();
    }
  };
}
// Manual copy-paste ES module prototype for Quebec World V6 Fauna & Habitat Simulation
// Models world-scoped animal habitats, patrol/foraging/conservation behaviors, environmental
// sensor interactions (RiverGuard AI / OceanSort AI-01 / terrain zones), read-only learner sandbox
// protection & :8787 bridge telemetry under operating_demo.
// Entity: K2026244798 | Founder & Virtual Landlord: Vumile Vincent Gabelana | Mode: operating_demo

export const ANIMAL_HABITAT_ZONES = Object.freeze({
  jozi: Object.freeze(["Highveld Savanna Reserve", "Glendale Creek Sanctuary", "Sandton Greenbelt"]),
  jupiter: Object.freeze(["Jupiter Bio-Dome Sector", "RD11 Terra-Bay Enclosure"]),
  islands_54: Object.freeze(["54 Island Estuary Reserve", "RiverGuard Wetland Corridor"]),
  islands_10: Object.freeze(["10 Island Coastal Reef", "OceanSort Pelagic Sanctuary"])
});

export const ANIMAL_BEHAVIOR_MODES = Object.freeze([
  "foraging_sim",
  "corridor_patrol_sim",
  "habitat_rest_sim",
  "conservation_alert_sim"
]);

export function createV6AnimalsPrototype({
  entity = "K2026244798",
  releaseMode = "operating_demo",
  readOnlySandbox = false,
  socket = null,
  onTelemetry = null
} = {}) {
  let activeWorld = "jozi";
  let activeHabitat = "Highveld Savanna Reserve";

  const herdsOrGroups = [
    {
      groupId: "FAUNA-JOZI-01",
      world: "jozi",
      habitat: "Highveld Savanna Reserve",
      speciesLabel: "Highveld Ungulate Herd (Sim)",
      count: 18,
      behavior: "foraging_sim",
      healthScore: 94,
      coords: { x: 42, y: 0, z: -18 }
    },
    {
      groupId: "FAUNA-ISL54-01",
      world: "islands_54",
      habitat: "54 Island Estuary Reserve",
      speciesLabel: "Estuary Avian & Otter Pod (Sim)",
      count: 14,
      behavior: "corridor_patrol_sim",
      healthScore: 91,
      coords: { x: -24, y: 0, z: 36 }
    },
    {
      groupId: "FAUNA-ISL10-01",
      world: "islands_10",
      habitat: "10 Island Coastal Reef",
      speciesLabel: "Coastal Marine Fauna Group (Sim)",
      count: 26,
      behavior: "conservation_alert_sim",
      healthScore: 88,
      coords: { x: 15, y: -2, z: 22 }
    },
    {
      groupId: "FAUNA-JUP-01",
      world: "jupiter",
      habitat: "Jupiter Bio-Dome Sector",
      speciesLabel: "Closed-Loop Bio-Dome Specimen Pod (Sim)",
      count: 8,
      behavior: "habitat_rest_sim",
      healthScore: 97,
      coords: { x: 0, y: 4, z: 0 }
    }
  ];

  const telemetryLog = [];

  function cloneGroups() {
    return herdsOrGroups.map((g) => ({ ...g, coords: { ...g.coords } }));
  }

  function emitSnapshot(reason = "update") {
    const packet = {
      id: `FAUNA-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`,
      entity,
      releaseMode,
      rdTrackRef: "QW-V6-RD14",
      simulatedOnly: true,
      reason,
      activeWorld,
      activeHabitat,
      groups: cloneGroups(),
      timestamp: new Date().toISOString()
    };

    telemetryLog.unshift(packet);
    if (telemetryLog.length > 100) telemetryLog.pop();

    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("quebec:animals-telemetry", { detail: packet }));
    }
    if (typeof onTelemetry === "function") {
      onTelemetry(packet);
    }
    if (!readOnlySandbox && socket && socket.readyState === 1) {
      socket.send(JSON.stringify({
        entity,
        command: "animals_habitat_telemetry",
        payload: packet
      }));
    }

    return packet;
  }

  return {
    getState: () => ({
      entity,
      releaseMode,
      activeWorld,
      activeHabitat,
      groups: cloneGroups(),
      simulatedOnly: true
    }),
    getZones: () => ANIMAL_HABITAT_ZONES,
    getTelemetryLog: () => telemetryLog.slice(),

    setHabitat({ world = activeWorld, habitat = null } = {}) {
      const validWorlds = Object.keys(ANIMAL_HABITAT_ZONES);
      const nextWorld = validWorlds.includes(world) ? world : activeWorld;
      const habitats = ANIMAL_HABITAT_ZONES[nextWorld];
      const nextHabitat = habitat && habitats.includes(habitat) ? habitat : habitats[0];
      activeWorld = nextWorld;
      activeHabitat = nextHabitat;
      return emitSnapshot("habitat_switch");
    },

    updateGroup({ groupId, behavior, countDelta = 0, healthDelta = 0, coords = null } = {}) {
      if (readOnlySandbox) {
        return { ok: false, reason: "read_only_learner_sandbox_blocked" };
      }
      const target = herdsOrGroups.find((g) => g.groupId === groupId);
      if (!target) {
        return { ok: false, reason: "unknown_fauna_group" };
      }

      if (typeof behavior === "string" && ANIMAL_BEHAVIOR_MODES.includes(behavior)) {
        target.behavior = behavior;
      }
      if (typeof countDelta === "number" && Number.isFinite(countDelta)) {
        target.count = Math.max(0, Math.min(500, Math.round(target.count + countDelta)));
      }
      if (typeof healthDelta === "number" && Number.isFinite(healthDelta)) {
        target.healthScore = Math.max(0, Math.min(100, Math.round(target.healthScore + healthDelta)));
      }
      if (coords && typeof coords === "object") {
        target.coords = {
          x: typeof coords.x === "number" ? coords.x : target.coords.x,
          y: typeof coords.y === "number" ? coords.y : target.coords.y,
          z: typeof coords.z === "number" ? coords.z : target.coords.z
        };
      }

      const packet = emitSnapshot("group_update");
      return { ok: true, packet };
    },

    stepSimulation(steps = 1) {
      const n = Math.max(1, Math.min(30, Math.round(Number(steps) || 1)));
      for (let i = 0; i < n; i += 1) {
        for (const g of herdsOrGroups) {
          const drift = g.behavior === "corridor_patrol_sim" ? 2.5 : g.behavior === "foraging_sim" ? 1.2 : 0.4;
          g.coords.x = Number((g.coords.x + drift).toFixed(2));
          g.coords.z = Number((g.coords.z - drift * 0.5).toFixed(2));
        }
      }
      return emitSnapshot("sim_step");
    }
  };
}
// Manual copy-paste ES module prototype for Quebec World V6 3D Layout & Profile Customization
// Models world-scoped 3D layout anchors/landmarks & prop placements across Jozi, Jupiter,
// 54 Island, 10 Island & Founders Island, alongside founder/user profile customization with
// strict read-only learner sandbox guards & :8787 bridge telemetry under operating_demo.
// Entity: K2026244798 | Founder & Virtual Landlord: Vumile Vincent Gabelana | Mode: operating_demo

export const WORLD_3D_LAYOUT_ANCHORS = Object.freeze({
  jozi: Object.freeze([
    { anchorId: "JOZI-ANC-CBD", label: "Johannesburg CBD Core", category: "district_hub", coords: { x: 0, y: 0, z: 0 }, yawDeg: 0 },
    { anchorId: "JOZI-ANC-SANDTON", label: "Sandton Tower & Bay", category: "district_hub", coords: { x: 48, y: 2, z: -36 }, yawDeg: 25 },
    { anchorId: "JOZI-ANC-GLENDALE", label: "Glendale Reserve & Creek", category: "habitat_zone", coords: { x: -54, y: 0, z: 28 }, yawDeg: -40 },
    { anchorId: "JOZI-ANC-PTA-BAYS", label: "Pretoria Bays Dock", category: "transport_bay", coords: { x: 22, y: 0, z: 64 }, yawDeg: 90 }
  ]),
  jupiter: Object.freeze([
    { anchorId: "JUP-ANC-CORE", label: "Jupiter Core Platform", category: "rd_bay", coords: { x: 0, y: 16, z: 0 }, yawDeg: 0 },
    { anchorId: "JUP-ANC-RD11", label: "RD11 Microgrid & Cooling Bay", category: "energy_node", coords: { x: -32, y: 14, z: -18 }, yawDeg: 45 },
    { anchorId: "JUP-ANC-RD19", label: "RD19 Orbital Telemetry Ring", category: "telemetry_node", coords: { x: 34, y: 20, z: 16 }, yawDeg: -60 }
  ]),
  islands_54: Object.freeze([
    { anchorId: "ISL54-ANC-RING", label: "54 Island Supercomputer Ring", category: "compute_island", coords: { x: 0, y: 6, z: 0 }, yawDeg: 0 },
    { anchorId: "ISL54-ANC-RIVERGUARD", label: "RiverGuard AI Boom Station", category: "env_robotics", coords: { x: -30, y: 1, z: 24 }, yawDeg: 115 }
  ]),
  islands_10: Object.freeze([
    { anchorId: "ISL10-ANC-DOCK", label: "10 Island OceanSort Pier", category: "env_robotics", coords: { x: 12, y: 1, z: -20 }, yawDeg: 30 },
    { anchorId: "ISL10-ANC-SOLAR", label: "10 Island Solar-Mesh Array", category: "solar_wifi_node", coords: { x: -20, y: 3, z: 18 }, yawDeg: -75 }
  ]),
  founders_island: Object.freeze([
    { anchorId: "FND-ANC-CITADEL", label: "Founder Command Citadel", category: "command_hub", coords: { x: 0, y: 12, z: 0 }, yawDeg: 0 },
    { anchorId: "FND-ANC-UPLINK", label: "Quad-World Uplink Pier", category: "uplink_hub", coords: { x: 28, y: 4, z: -14 }, yawDeg: -35 }
  ])
});

export function createV6LayoutAndProfilePrototype({
  entity = "K2026244798",
  founderName = "Vumile Vincent Gabelana",
  releaseMode = "operating_demo",
  readOnlySandbox = false,
  socket = null,
  onTelemetry = null
} = {}) {
  let activeWorld = "jozi";
  let cameraPreset = {
    mode: "orbit_3d_sim",
    distance: 45,
    elevationDeg: 28,
    target: { x: 0, y: 2, z: 0 }
  };

  let placements = WORLD_3D_LAYOUT_ANCHORS.jozi.map((a) => ({
    ...a,
    world: "jozi",
    coords: { ...a.coords },
    scale: 1,
    locked: true
  }));

  let profile = {
    entity,
    displayName: founderName,
    roleTitle: "CEO, Founder & Virtual Landlord",
    scopeFocus: "3D Architecture & 3D Testing Sign-Off",
    avatarStyle: "architect_command_sim",
    themeAccent: "#d6b36a",
    hudDensity: "mobile_compact",
    wardrobeRequiresPurchaseFirst: true,
    wardrobeNamingMode: "custom_ai_brand",
    equippedAiBrandItem: null,
    simulatedOnly: true
  };

  const telemetryLog = [];

  function cloneState() {
    return {
      entity,
      releaseMode,
      liveLaunchEnabled: false,
      readOnlySandbox,
      activeWorld,
      cameraPreset: { ...cameraPreset, target: { ...cameraPreset.target } },
      placements: placements.map((p) => ({ ...p, coords: { ...p.coords } })),
      profile: { ...profile }
    };
  }

  function emitTelemetry(kind, reason, payload) {
    const packet = {
      id: `LAYP-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`,
      entity,
      releaseMode,
      simulatedOnly: true,
      kind,
      reason,
      payload,
      timestamp: new Date().toISOString()
    };

    telemetryLog.unshift(packet);
    if (telemetryLog.length > 100) telemetryLog.pop();

    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("quebec:layout-profile-telemetry", { detail: packet }));
    }
    if (typeof onTelemetry === "function") {
      onTelemetry(packet);
    }
    if (!readOnlySandbox && socket && socket.readyState === 1) {
      socket.send(JSON.stringify({
        entity,
        command: "layout_profile_telemetry",
        payload: packet
      }));
    }

    return packet;
  }

  return {
    getState: cloneState,
    getAnchors: () => WORLD_3D_LAYOUT_ANCHORS,
    getTelemetryLog: () => telemetryLog.slice(),

    setWorldLayout(worldKey) {
      const anchors = WORLD_3D_LAYOUT_ANCHORS[worldKey];
      if (!anchors) {
        return { ok: false, reason: "unknown_3d_layout_world" };
      }
      activeWorld = worldKey;
      placements = anchors.map((a) => ({
        ...a,
        world: worldKey,
        coords: { ...a.coords },
        scale: 1,
        locked: true
      }));
      cameraPreset.target = { ...anchors[0].coords };
      const packet = emitTelemetry("layout", "world_layout_loaded", {
        activeWorld,
        anchorCount: placements.length
      });
      return { ok: true, packet };
    },

    updatePlacement({ anchorId, coords, yawDeg, scale } = {}) {
      if (readOnlySandbox) {
        return { ok: false, reason: "read_only_learner_sandbox_blocked" };
      }
      const item = placements.find((p) => p.anchorId === anchorId);
      if (!item) {
        return { ok: false, reason: "anchor_not_found" };
      }
      if (coords && typeof coords === "object") {
        item.coords = {
          x: typeof coords.x === "number" && Number.isFinite(coords.x) ? Number(coords.x.toFixed(2)) : item.coords.x,
          y: typeof coords.y === "number" && Number.isFinite(coords.y) ? Number(coords.y.toFixed(2)) : item.coords.y,
          z: typeof coords.z === "number" && Number.isFinite(coords.z) ? Number(coords.z.toFixed(2)) : item.coords.z
        };
      }
      if (typeof yawDeg === "number" && Number.isFinite(yawDeg)) {
        item.yawDeg = ((Math.round(yawDeg) % 360) + 360) % 360;
      }
      if (typeof scale === "number" && Number.isFinite(scale)) {
        item.scale = Math.max(0.25, Math.min(5, Number(scale.toFixed(2))));
      }
      item.locked = false;
      const packet = emitTelemetry("layout", "placement_updated", { item: { ...item, coords: { ...item.coords } } });
      return { ok: true, packet };
    },

    setCameraPreset(patch = {}) {
      cameraPreset = {
        ...cameraPreset,
        mode: typeof patch.mode === "string" && patch.mode.trim() ? patch.mode.trim() : cameraPreset.mode,
        distance: typeof patch.distance === "number" && Number.isFinite(patch.distance)
          ? Math.max(5, Math.min(300, Number(patch.distance.toFixed(1))))
          : cameraPreset.distance,
        elevationDeg: typeof patch.elevationDeg === "number" && Number.isFinite(patch.elevationDeg)
          ? Math.max(-85, Math.min(85, Math.round(patch.elevationDeg)))
          : cameraPreset.elevationDeg,
        target: patch.target && typeof patch.target === "object"
          ? {
              x: typeof patch.target.x === "number" ? patch.target.x : cameraPreset.target.x,
              y: typeof patch.target.y === "number" ? patch.target.y : cameraPreset.target.y,
              z: typeof patch.target.z === "number" ? patch.target.z : cameraPreset.target.z
            }
          : { ...cameraPreset.target }
      };
      const packet = emitTelemetry("layout", "camera_preset_updated", { cameraPreset: { ...cameraPreset } });
      return { ok: true, packet };
    },

    updateProfile(patch = {}) {
      if (readOnlySandbox) {
        return { ok: false, reason: "read_only_learner_sandbox_blocked" };
      }
      if (typeof patch.displayName === "string" && patch.displayName.trim()) {
        profile.displayName = patch.displayName.trim();
      }
      if (typeof patch.avatarStyle === "string" && patch.avatarStyle.trim()) {
        profile.avatarStyle = patch.avatarStyle.trim();
      }
      if (typeof patch.themeAccent === "string" && patch.themeAccent.trim()) {
        profile.themeAccent = patch.themeAccent.trim();
      }
      if (typeof patch.hudDensity === "string" && patch.hudDensity.trim()) {
        profile.hudDensity = patch.hudDensity.trim();
      }
      if (patch.equippedAiBrandItem && typeof patch.equippedAiBrandItem === "object") {
        const purchased = Boolean(patch.equippedAiBrandItem.purchased);
        const brandName = String(patch.equippedAiBrandItem.brandName || "").trim();
        if (!purchased || !brandName) {
          return { ok: false, reason: "wardrobe_requires_purchase_and_custom_ai_brand_name" };
        }
        profile.equippedAiBrandItem = {
          itemId: String(patch.equippedAiBrandItem.itemId || `AIW-${Date.now().toString(36).toUpperCase()}`),
          brandName,
          purchased: true,
          namingMode: "custom_ai_brand"
        };
      }
      const packet = emitTelemetry("profile", "profile_updated", { profile: { ...profile } });
      return { ok: true, packet };
    }
  };
}
// Manual copy-paste ES module UI panel for Quebec World V6 3D Layout & Profile Customization
// Renders live state & controls for createV6LayoutAndProfilePrototype across Jozi, Jupiter,
// 54 Island, 10 Island & Founders Island under Entity K2026244798 (operating_demo).
// Entity: K2026244798 | Founder & Virtual Landlord: Vumile Vincent Gabelana | Mode: operating_demo

function escHtml(val) {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function mountV6LayoutAndProfilePanel({
  containerEl = typeof document !== "undefined" ? document.body : null,
  layoutProfile = null
} = {}) {
  if (!containerEl || typeof document === "undefined") {
    return { refresh() {}, destroy() {} };
  }

  let root = document.getElementById("qw-v6-layout-profile-panel");
  if (!root) {
    root = document.createElement("section");
    root.id = "qw-v6-layout-profile-panel";
    root.style.cssText = [
      "margin:12px 0",
      "padding:14px",
      "border-radius:14px",
      "background:#0b1220",
      "border:1px solid #233552",
      "color:#eef4ff",
      "font-family:ui-monospace,SFMono-Regular,Menlo,monospace",
      "font-size:12px"
    ].join(";");
    containerEl.appendChild(root);
  }

  function refresh() {
    const snap = layoutProfile?.getState ? layoutProfile.getState() : null;
    const worldKeys = ["jozi", "jupiter", "islands_54", "islands_10", "founders_island"];

    const worldButtons = worldKeys
      .map((wk) => {
        const active = snap?.activeWorld === wk;
        return `<button type="button" data-qw-lworld="${escHtml(wk)}" style="padding:5px 9px;border-radius:8px;border:1px solid ${active ? "#34d399" : "#233552"};background:${active ? "rgba(52,211,153,0.16)" : "#111b2e"};color:${active ? "#34d399" : "#eef4ff"};cursor:pointer;font-size:11px;font-weight:700;">${escHtml(wk)}</button>`;
      })
      .join("");

    const anchorRows = (snap?.placements || [])
      .map((p) => {
        return `<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:6px 8px;margin-top:5px;border-radius:8px;background:#0b1220;border:1px solid #18263d;font-size:11px;flex-wrap:wrap;">
          <span><strong>${escHtml(p.label)}</strong> (${escHtml(p.anchorId)}) • (${escHtml(p.coords.x)}, ${escHtml(p.coords.y)}, ${escHtml(p.coords.z)}) • yaw ${escHtml(p.yawDeg)}° • x${escHtml(p.scale)}</span>
          <button type="button" data-qw-nudge="${escHtml(p.anchorId)}" style="padding:4px 8px;border-radius:6px;border:1px solid #38bdf8;background:#101b2e;color:#38bdf8;cursor:pointer;font-size:10px;">Nudge +5m / +15°</button>
        </div>`;
      })
      .join("");

    const prof = snap?.profile || {};
    const wardrobeLabel = prof.equippedAiBrandItem
      ? `${prof.equippedAiBrandItem.brandName} (Purchased)`
      : "None Equipped (Purchase + Custom AI Brand Required)";

    root.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
        <div>
          <div style="font-size:13px;font-weight:700;color:#d6b36a;">QUEBEC WORLD V6 — 3D LAYOUT & PROFILE CUSTOMIZATION</div>
          <div style="font-size:11px;color:#98abc7;">Entity K2026244798 • Mode: operating_demo • Sandbox: ${snap?.readOnlySandbox ? "READ_ONLY" : "INTERACTIVE_DEMO"}</div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button type="button" data-qw-cam="orbit_reset" style="padding:5px 9px;border-radius:8px;border:1px solid #38bdf8;background:#101b2e;color:#38bdf8;cursor:pointer;font-size:11px;">Cam Orbit 45m</button>
          <button type="button" data-qw-cam="aerial_high" style="padding:5px 9px;border-radius:8px;border:1px solid #d6b36a;background:#101b2e;color:#d6b36a;cursor:pointer;font-size:11px;">Cam Aerial 110m</button>
        </div>
      </div>

      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">${worldButtons}</div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;">
        <div style="padding:10px;border-radius:10px;background:#0f192a;border:1px solid #1b2a42;">
          <div style="font-weight:700;color:#38bdf8;margin-bottom:4px;">3D Layout Anchors (${escHtml(snap?.activeWorld || "jozi")})</div>
          <div style="font-size:11px;color:#98abc7;margin-bottom:6px;">Camera: ${escHtml(snap?.cameraPreset?.mode || "orbit_3d_sim")} • dist ${escHtml(snap?.cameraPreset?.distance ?? 45)}m • elev ${escHtml(snap?.cameraPreset?.elevationDeg ?? 28)}°</div>
          ${anchorRows || `<div style="color:#98abc7;font-size:11px;">No anchors loaded.</div>`}
        </div>

        <div style="padding:10px;border-radius:10px;background:#0f192a;border:1px solid #1b2a42;">
          <div style="font-weight:700;color:#d6b36a;margin-bottom:6px;">Founder & User Profile</div>
          <div>Name: ${escHtml(prof.displayName || "Vumile Vincent Gabelana")}</div>
          <div>Role: ${escHtml(prof.roleTitle || "CEO, Founder & Virtual Landlord")}</div>
          <div>Scope: ${escHtml(prof.scopeFocus || "3D Architecture & 3D Testing Sign-Off")}</div>
          <div>Avatar: ${escHtml(prof.avatarStyle || "architect_command_sim")} • HUD: ${escHtml(prof.hudDensity || "mobile_compact")}</div>
          <div>Accent: <span style="color:${escHtml(prof.themeAccent || "#d6b36a")};font-weight:700;">${escHtml(prof.themeAccent || "#d6b36a")}</span></div>
          <div style="margin-top:4px;font-size:11px;color:#98abc7;">Wardrobe: ${escHtml(wardrobeLabel)}</div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;">
            <button type="button" data-qw-prof="compact_hud" style="padding:5px 8px;border-radius:7px;border:1px solid #34d399;background:#101b2e;color:#34d399;cursor:pointer;font-size:11px;">Mobile Compact HUD</button>
            <button type="button" data-qw-prof="equip_sample_ai" style="padding:5px 8px;border-radius:7px;border:1px solid #d6b36a;background:#101b2e;color:#d6b36a;cursor:pointer;font-size:11px;">Equip Sample AI Brand</button>
          </div>
        </div>
      </div>
    `;

    root.querySelectorAll("[data-qw-lworld]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const wk = btn.getAttribute("data-qw-lworld");
        layoutProfile?.setWorldLayout?.(wk);
        refresh();
      });
    });

    root.querySelectorAll("[data-qw-nudge]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const anchorId = btn.getAttribute("data-qw-nudge");
        const cur = snap?.placements?.find((p) => p.anchorId === anchorId);
        if (cur && layoutProfile?.updatePlacement) {
          layoutProfile.updatePlacement({
            anchorId,
            coords: { x: cur.coords.x + 5, y: cur.coords.y, z: cur.coords.z },
            yawDeg: cur.yawDeg + 15
          });
          refresh();
        }
      });
    });

    root.querySelector('[data-qw-cam="orbit_reset"]')?.addEventListener("click", () => {
      layoutProfile?.setCameraPreset?.({ mode: "orbit_3d_sim", distance: 45, elevationDeg: 28 });
      refresh();
    });

    root.querySelector('[data-qw-cam="aerial_high"]')?.addEventListener("click", () => {
      layoutProfile?.setCameraPreset?.({ mode: "aerial_overview_sim", distance: 110, elevationDeg: 58 });
      refresh();
    });

    root.querySelector('[data-qw-prof="compact_hud"]')?.addEventListener("click", () => {
      layoutProfile?.updateProfile?.({ hudDensity: "mobile_compact", themeAccent: "#d6b36a" });
      refresh();
    });

    root.querySelector('[data-qw-prof="equip_sample_ai"]')?.addEventListener("click", () => {
      layoutProfile?.updateProfile?.({
        equippedAiBrandItem: {
          itemId: "AIW-CMD-01",
          brandName: "AetherGrid Atelier",
          purchased: true
        }
      });
      refresh();
    });
  }

  refresh();

  if (typeof window !== "undefined") {
    const onTelemetry = () => refresh();
    window.addEventListener("quebec:layout-profile-telemetry", onTelemetry);
    return {
      refresh,
      destroy() {
        window.removeEventListener("quebec:layout-profile-telemetry", onTelemetry);
        if (root.parentNode) root.parentNode.removeChild(root);
      }
    };
  }

  return { refresh, destroy() {} };
}
// Manual copy-paste ES module harness for Quebec World V6 3D Layout & Profile Customization
// Wires createV6LayoutAndProfilePrototype & mountV6LayoutAndProfilePanel and provides a smoke
// check covering world layout switching, anchor placement, camera presets, profile customization,
// custom AI brand wardrobe gating & read-only learner sandbox protection under operating_demo.
// Entity: K2026244798 | Founder & Virtual Landlord: Vumile Vincent Gabelana | Mode: operating_demo

import { createV6LayoutAndProfilePrototype } from "./v6-3d-layout-and-profile-prototype.js";
import { mountV6LayoutAndProfilePanel } from "./v6-3d-layout-and-profile-panel.js";

export function createV6LayoutAndProfileHarness({
  containerEl = typeof document !== "undefined" ? document.body : null,
  readOnlySandbox = false,
  socket = null
} = {}) {
  const layoutProfile = createV6LayoutAndProfilePrototype({
    entity: "K2026244798",
    founderName: "Vumile Vincent Gabelana",
    releaseMode: "operating_demo",
    readOnlySandbox,
    socket
  });

  const panel = mountV6LayoutAndProfilePanel({
    containerEl,
    layoutProfile
  });

  function runLayoutAndProfileSmokeCheck() {
    const worldRes = layoutProfile.setWorldLayout("founders_island");
    const camRes = layoutProfile.setCameraPreset({ mode: "citadel_overlook_sim", distance: 65, elevationDeg: 34 });
    const profRes = layoutProfile.updateProfile({
      hudDensity: "mobile_compact",
      themeAccent: "#d6b36a",
      equippedAiBrandItem: {
        itemId: "AIW-FND-01",
        brandName: "V6 Architect Studio",
        purchased: true
      }
    });

    const unpurchasedBlock = layoutProfile.updateProfile({
      equippedAiBrandItem: {
        itemId: "AIW-UNPAID-01",
        brandName: "Unpaid Brand",
        purchased: false
      }
    });

    const nudgeRes = layoutProfile.updatePlacement({
      anchorId: "FND-ANC-CITADEL",
      coords: { x: 4, y: 12, z: -2 },
      yawDeg: 15
    });

    panel.refresh();

    return {
      ok: Boolean(
        worldRes?.ok &&
        camRes?.ok &&
        profRes?.ok &&
        unpurchasedBlock?.ok === false &&
        (readOnlySandbox ? nudgeRes?.ok === false : nudgeRes?.ok === true)
      ),
      entity: "K2026244798",
      releaseMode: "operating_demo",
      liveLaunchEnabled: false,
      readOnlySandbox,
      lastEvents: {
        worldEventId: worldRes?.packet?.id || null,
        cameraEventId: camRes?.packet?.id || null,
        profileEventId: profRes?.packet?.id || null,
        placementEventId: nudgeRes?.packet?.id || null,
        blockedUnpurchasedReason: unpurchasedBlock?.reason || null
      }
    };
  }

  return {
    layoutProfile,
    panel,
    runLayoutAndProfileSmokeCheck,
    destroy() {
      panel.destroy();
    }
  };
}
// Manual copy-paste ES module master test runner for Quebec World V6
// Combines createV6SystemsTestHarness and createV6LayoutAndProfileHarness into a single
// end-to-end smoke runner covering comms, energy grid, solar/WiFi mesh, supercomputer island,
// 3D layout anchors, camera presets, profile customization & wardrobe/sandbox guardrails.
// Entity: K2026244798 | Founder & Virtual Landlord: Vumile Vincent Gabelana | Mode: operating_demo

import { createV6SystemsTestHarness } from "./v6-systems-test-harness.js";
import { createV6LayoutAndProfileHarness } from "./v6-3d-layout-and-profile-harness.js";

export function createV6MasterTestRunner({
  containerEl = typeof document !== "undefined" ? document.body : null,
  readOnlySandbox = false,
  socket = null
} = {}) {
  const systemsHarness = createV6SystemsTestHarness({
    containerEl,
    readOnlySandbox,
    socket
  });

  const layoutProfileHarness = createV6LayoutAndProfileHarness({
    containerEl,
    readOnlySandbox,
    socket
  });

  function runAllSmokeChecks() {
    const telemetryReport = systemsHarness.runTelemetrySmokeCheck();
    const layoutProfileReport = layoutProfileHarness.runLayoutAndProfileSmokeCheck();

    return {
      ok: Boolean(telemetryReport?.ok && layoutProfileReport?.ok),
      entity: "K2026244798",
      releaseMode: "operating_demo",
      liveLaunchEnabled: false,
      readOnlySandbox,
      timestamp: new Date().toISOString(),
      telemetryReport,
      layoutProfileReport
    };
  }

  return {
    systemsHarness,
    layoutProfileHarness,
    runAllSmokeChecks,
    destroy() {
      systemsHarness.destroy();
      layoutProfileHarness.destroy();
    }
  };
}
// Manual copy-paste ES module for Quebec World V6 Demo Lock & Release Gate
// Codifies operating_demo lock state, Pages deployment & checklist verification records,
// branch freeze & re-verification rules, runtime/environment disclosures & non-production
// boundaries across index.html, operations.html, modules.html, blueprint.html &
// relationship-private-life.html.
// Entity: K2026244798 | Founder & Virtual Landlord: Vumile Vincent Gabelana | Mode: operating_demo

export const DEMO_LOCK_PROJECT_PAGES = Object.freeze([
  "index.html",
  "operations.html",
  "modules.html",
  "blueprint.html",
  "relationship-private-life.html"
]);

export const DEMO_LOCK_DISCLOSURES = Object.freeze({
  runtimeRequirements: Object.freeze([
    "Loads Three.js and OrbitControls from a public CDN — requires internet access and WebGL support",
    "City and building geometry is procedural concept art, not surveyed or geospatially accurate architecture",
    "Room templates are illustrative"
  ]),
  disconnectedAndNonProduction: Object.freeze([
    "No authentication connected",
    "No database connected",
    "No live Unreal connection connected",
    "No multiplayer connected",
    "No real bookings connected",
    "No payments connected",
    "No live dispatch connected",
    "No production records connected",
    "This project is not production-approved"
  ])
});

export function createV6DemoLockProcedure({
  entity = "K2026244798",
  founderName = "Vumile Vincent Gabelana",
  repository = "vumilegabelana-droid/Quebec-World-V6",
  launchUrl = "https://vumilegabelana-droid.github.io/Quebec-World-V6/",
  releaseMode = "operating_demo",
  socket = null,
  onTelemetry = null
} = {}) {
  let lockRecord = {
    entity,
    founderName,
    repository,
    launchUrl,
    releaseMode,
    liveLaunchEnabled: false,
    productionApproved: false,
    candidateCommitSha: null,
    pagesDeploymentSucceeded: false,
    desktopTested: false,
    mobileTested: false,
    deviceBrowserVersions: [],
    testedDateIso: null,
    knownIssues: [],
    sponsorFreezeActive: false,
    activeBranch: "main",
    checklistPassed: false,
    simulatedOnly: true,
    pages: DEMO_LOCK_PROJECT_PAGES.slice()
  };

  const auditLog = [];

  function emitAudit(reason, extra = {}) {
    const entry = {
      id: `DLOCK-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`,
      entity,
      releaseMode,
      liveLaunchEnabled: false,
      productionApproved: false,
      reason,
      lockState: {
        ...lockRecord,
        deviceBrowserVersions: lockRecord.deviceBrowserVersions.slice(),
        knownIssues: lockRecord.knownIssues.slice(),
        pages: lockRecord.pages.slice()
      },
      extra,
      timestamp: new Date().toISOString()
    };

    auditLog.unshift(entry);
    if (auditLog.length > 100) auditLog.pop();

    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("quebec:demo-lock-audit", { detail: entry }));
    }
    if (typeof onTelemetry === "function") {
      onTelemetry(entry);
    }
    if (socket && socket.readyState === 1) {
      socket.send(JSON.stringify({
        entity,
        command: "demo_lock_audit",
        payload: entry
      }));
    }

    return entry;
  }

  return {
    getState: () => ({
      ...lockRecord,
      deviceBrowserVersions: lockRecord.deviceBrowserVersions.slice(),
      knownIssues: lockRecord.knownIssues.slice(),
      pages: lockRecord.pages.slice(),
      disclosures: DEMO_LOCK_DISCLOSURES
    }),
    getAuditLog: () => auditLog.slice(),

    recordChecklistVerification({
      candidateCommitSha,
      pagesDeploymentSucceeded = false,
      desktopTested = false,
      mobileTested = false,
      deviceBrowserVersions = [],
      testedDateIso = new Date().toISOString(),
      knownIssues = []
    } = {}) {
      if (lockRecord.sponsorFreezeActive) {
        return { ok: false, reason: "sponsor_presentation_freeze_active" };
      }
      const sha = String(candidateCommitSha || "").trim();
      if (!sha) {
        return { ok: false, reason: "candidate_commit_sha_required" };
      }

      const versions = Array.isArray(deviceBrowserVersions)
        ? deviceBrowserVersions.map((v) => String(v).trim()).filter(Boolean)
        : [];
      const issues = Array.isArray(knownIssues)
        ? knownIssues.map((i) => String(i).trim()).filter(Boolean)
        : [];

      const passed = Boolean(
        pagesDeploymentSucceeded &&
        desktopTested &&
        mobileTested &&
        versions.length > 0 &&
        testedDateIso
      );

      lockRecord = {
        ...lockRecord,
        candidateCommitSha: sha,
        pagesDeploymentSucceeded: Boolean(pagesDeploymentSucceeded),
        desktopTested: Boolean(desktopTested),
        mobileTested: Boolean(mobileTested),
        deviceBrowserVersions: versions,
        testedDateIso: String(testedDateIso),
        knownIssues: issues,
        checklistPassed: passed
      };

      return { ok: true, entry: emitAudit("checklist_recorded", { checklistPassed: passed }) };
    },

    setSponsorPresentationFreeze(freezeEnabled = true, devBranch = "dev/operating-demo") {
      const enabled = Boolean(freezeEnabled);
      lockRecord = {
        ...lockRecord,
        sponsorFreezeActive: enabled,
        activeBranch: enabled ? String(devBranch || "dev/operating-demo").trim() : "main"
      };
      return {
        ok: true,
        entry: emitAudit(enabled ? "sponsor_freeze_enabled" : "sponsor_freeze_released", {
          sponsorFreezeActive: lockRecord.sponsorFreezeActive,
          activeBranch: lockRecord.activeBranch
        })
      };
    },

    stageBranchUpdateBeforeRerun(nextCommitSha) {
      if (!lockRecord.sponsorFreezeActive) {
        return { ok: false, reason: "must_freeze_demo_on_dev_branch_before_updating" };
      }
      lockRecord = {
        ...lockRecord,
        candidateCommitSha: String(nextCommitSha || "").trim() || lockRecord.candidateCommitSha,
        pagesDeploymentSucceeded: false,
        desktopTested: false,
        mobileTested: false,
        checklistPassed: false
      };
      return {
        ok: true,
        entry: emitAudit("branch_update_staged_requires_checklist_rerun", {
          activeBranch: lockRecord.activeBranch,
          checklistPassed: false
        })
      };
    }
  };
}
// Manual copy-paste ES module for Quebec World V6 Demo Lock & Release Gate
// Codifies operating_demo lock state, Pages deployment & checklist verification records,
// branch freeze & re-verification rules, runtime/environment disclosures & non-production
// boundaries across index.html, operations.html, modules.html, blueprint.html &
// relationship-private-life.html.
// Entity: K2026244798 | Founder & Virtual Landlord: Vumile Vincent Gabelana | Mode: operating_demo

export const DEMO_LOCK_PROJECT_PAGES = Object.freeze([
  "index.html",
  "operations.html",
  "modules.html",
  "blueprint.html",
  "relationship-private-life.html"
]);

export const DEMO_LOCK_DISCLOSURES = Object.freeze({
  runtimeRequirements: Object.freeze([
    "Loads Three.js and OrbitControls from a public CDN — requires internet access and WebGL support",
    "City and building geometry is procedural concept art, not surveyed or geospatially accurate architecture",
    "Room templates are illustrative"
  ]),
  disconnectedAndNonProduction: Object.freeze([
    "No authentication connected",
    "No database connected",
    "No live Unreal connection connected",
    "No multiplayer connected",
    "No real bookings connected",
    "No payments connected",
    "No live dispatch connected",
    "No production records connected",
    "This project is not production-approved"
  ])
});

export function createV6DemoLockProcedure({
  entity = "K2026244798",
  founderName = "Vumile Vincent Gabelana",
  repository = "vumilegabelana-droid/Quebec-World-V6",
  launchUrl = "https://vumilegabelana-droid.github.io/Quebec-World-V6/",
  releaseMode = "operating_demo",
  socket = null,
  onTelemetry = null
} = {}) {
  let lockRecord = {
    entity,
    founderName,
    repository,
    launchUrl,
    releaseMode,
    liveLaunchEnabled: false,
    productionApproved: false,
    candidateCommitSha: null,
    pagesDeploymentSucceeded: false,
    desktopTested: false,
    mobileTested: false,
    deviceBrowserVersions: [],
    testedDateIso: null,
    knownIssues: [],
    sponsorFreezeActive: false,
    activeBranch: "main",
    checklistPassed: false,
    simulatedOnly: true,
    pages: DEMO_LOCK_PROJECT_PAGES.slice()
  };

  const auditLog = [];

  function emitAudit(reason, extra = {}) {
    const entry = {
      id: `DLOCK-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`,
      entity,
      releaseMode,
      liveLaunchEnabled: false,
      productionApproved: false,
      reason,
      lockState: {
        ...lockRecord,
        deviceBrowserVersions: lockRecord.deviceBrowserVersions.slice(),
        knownIssues: lockRecord.knownIssues.slice(),
        pages: lockRecord.pages.slice()
      },
      extra,
      timestamp: new Date().toISOString()
    };

    auditLog.unshift(entry);
    if (auditLog.length > 100) auditLog.pop();

    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("quebec:demo-lock-audit", { detail: entry }));
    }
    if (typeof onTelemetry === "function") {
      onTelemetry(entry);
    }
    if (socket && socket.readyState === 1) {
      socket.send(JSON.stringify({
        entity,
        command: "demo_lock_audit",
        payload: entry
      }));
    }

    return entry;
  }

  return {
    getState: () => ({
      ...lockRecord,
      deviceBrowserVersions: lockRecord.deviceBrowserVersions.slice(),
      knownIssues: lockRecord.knownIssues.slice(),
      pages: lockRecord.pages.slice(),
      disclosures: DEMO_LOCK_DISCLOSURES
    }),
    getAuditLog: () => auditLog.slice(),

    recordChecklistVerification({
      candidateCommitSha,
      pagesDeploymentSucceeded = false,
      desktopTested = false,
      mobileTested = false,
      deviceBrowserVersions = [],
      testedDateIso = new Date().toISOString(),
      knownIssues = []
    } = {}) {
      if (lockRecord.sponsorFreezeActive) {
        return { ok: false, reason: "sponsor_presentation_freeze_active" };
      }
      const sha = String(candidateCommitSha || "").trim();
      if (!sha) {
        return { ok: false, reason: "candidate_commit_sha_required" };
      }

      const versions = Array.isArray(deviceBrowserVersions)
        ? deviceBrowserVersions.map((v) => String(v).trim()).filter(Boolean)
        : [];
      const issues = Array.isArray(knownIssues)
        ? knownIssues.map((i) => String(i).trim()).filter(Boolean)
        : [];

      const passed = Boolean(
        pagesDeploymentSucceeded &&
        desktopTested &&
        mobileTested &&
        versions.length > 0 &&
        testedDateIso
      );

      lockRecord = {
        ...lockRecord,
        candidateCommitSha: sha,
        pagesDeploymentSucceeded: Boolean(pagesDeploymentSucceeded),
        desktopTested: Boolean(desktopTested),
        mobileTested: Boolean(mobileTested),
        deviceBrowserVersions: versions,
        testedDateIso: String(testedDateIso),
        knownIssues: issues,
        checklistPassed: passed
      };

      return { ok: true, entry: emitAudit("checklist_recorded", { checklistPassed: passed }) };
    },

    setSponsorPresentationFreeze(freezeEnabled = true, devBranch = "dev/operating-demo") {
      const enabled = Boolean(freezeEnabled);
      lockRecord = {
        ...lockRecord,
        sponsorFreezeActive: enabled,
        activeBranch: enabled ? String(devBranch || "dev/operating-demo").trim() : "main"
      };
      return {
        ok: true,
        entry: emitAudit(enabled ? "sponsor_freeze_enabled" : "sponsor_freeze_released", {
          sponsorFreezeActive: lockRecord.sponsorFreezeActive,
          activeBranch: lockRecord.activeBranch
        })
      };
    },

    stageBranchUpdateBeforeRerun(nextCommitSha) {
      if (!lockRecord.sponsorFreezeActive) {
        return { ok: false, reason: "must_freeze_demo_on_dev_branch_before_updating" };
      }
      lockRecord = {
        ...lockRecord,
        candidateCommitSha: String(nextCommitSha || "").trim() || lockRecord.candidateCommitSha,
        pagesDeploymentSucceeded: false,
        desktopTested: false,
        mobileTested: false,
        checklistPassed: false
      };
      return {
        ok: true,
        entry: emitAudit("branch_update_staged_requires_checklist_rerun", {
          activeBranch: lockRecord.activeBranch,
          checklistPassed: false
        })
      };
    }
  };
}
// Complete copy-paste ES module for Quebec World V6 Demo Lock & Release Gate
// Codifies operating_demo lock state, Pages deployment & checklist verification records,
// branch freeze & re-verification rules, runtime/environment disclosures & non-production
// boundaries across index.html, operations.html, modules.html, blueprint.html &
// relationship-private-life.html.
// Entity: K2026244798 | Founder & Virtual Landlord: Vumile Vincent Gabelana | Mode: operating_demo

export const DEMO_LOCK_PROJECT_PAGES = Object.freeze([
  "index.html",
  "operations.html",
  "modules.html",
  "blueprint.html",
  "relationship-private-life.html"
]);

export const DEMO_LOCK_DISCLOSURES = Object.freeze({
  runtimeRequirements: Object.freeze([
    "Loads Three.js and OrbitControls from a public CDN — requires internet access and WebGL support",
    "City and building geometry is procedural concept art, not surveyed or geospatially accurate architecture",
    "Room templates are illustrative"
  ]),
  disconnectedAndNonProduction: Object.freeze([
    "No authentication connected",
    "No database connected",
    "No live Unreal connection connected",
    "No multiplayer connected",
    "No real bookings connected",
    "No payments connected",
    "No live dispatch connected",
    "No production records connected",
    "This project is not production-approved"
  ])
});

export function createV6DemoLockProcedure({
  entity = "K2026244798",
  founderName = "Vumile Vincent Gabelana",
  repository = "vumilegabelana-droid/Quebec-World-V6",
  launchUrl = "https://vumilegabelana-droid.github.io/Quebec-World-V6/",
  releaseMode = "operating_demo",
  socket = null,
  onTelemetry = null
} = {}) {
  let lockRecord = {
    entity,
    founderName,
    repository,
    launchUrl,
    releaseMode,
    liveLaunchEnabled: false,
    productionApproved: false,
    candidateCommitSha: null,
    pagesDeploymentSucceeded: false,
    desktopTested: false,
    mobileTested: false,
    deviceBrowserVersions: [],
    testedDateIso: null,
    knownIssues: [],
    sponsorFreezeActive: false,
    activeBranch: "main",
    checklistPassed: false,
    simulatedOnly: true,
    pages: DEMO_LOCK_PROJECT_PAGES.slice()
  };

  const auditLog = [];

  function emitAudit(reason, extra = {}) {
    const entry = {
      id: `DLOCK-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`,
      entity,
      releaseMode,
      liveLaunchEnabled: false,
      productionApproved: false,
      reason,
      lockState: {
        ...lockRecord,
        deviceBrowserVersions: lockRecord.deviceBrowserVersions.slice(),
        knownIssues: lockRecord.knownIssues.slice(),
        pages: lockRecord.pages.slice()
      },
      extra,
      timestamp: new Date().toISOString()
    };

    auditLog.unshift(entry);
    if (auditLog.length > 100) auditLog.pop();

    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("quebec:demo-lock-audit", { detail: entry }));
    }
    if (typeof onTelemetry === "function") {
      onTelemetry(entry);
    }
    if (socket && socket.readyState === 1) {
      socket.send(JSON.stringify({
        entity,
        command: "demo_lock_audit",
        payload: entry
      }));
    }

    return entry;
  }

  return {
    getState: () => ({
      ...lockRecord,
      deviceBrowserVersions: lockRecord.deviceBrowserVersions.slice(),
      knownIssues: lockRecord.knownIssues.slice(),
      pages: lockRecord.pages.slice(),
      disclosures: DEMO_LOCK_DISCLOSURES
    }),
    getAuditLog: () => auditLog.slice(),

    recordChecklistVerification({
      candidateCommitSha,
      pagesDeploymentSucceeded = false,
      desktopTested = false,
      mobileTested = false,
      deviceBrowserVersions = [],
      testedDateIso = new Date().toISOString(),
      knownIssues = []
    } = {}) {
      if (lockRecord.sponsorFreezeActive) {
        return { ok: false, reason: "sponsor_presentation_freeze_active" };
      }
      const sha = String(candidateCommitSha || "").trim();
      if (!sha) {
        return { ok: false, reason: "candidate_commit_sha_required" };
      }

      const versions = Array.isArray(deviceBrowserVersions)
        ? deviceBrowserVersions.map((v) => String(v).trim()).filter(Boolean)
        : [];
      const issues = Array.isArray(knownIssues)
        ? knownIssues.map((i) => String(i).trim()).filter(Boolean)
        : [];

      const passed = Boolean(
        pagesDeploymentSucceeded &&
        desktopTested &&
        mobileTested &&
        versions.length > 0 &&
        testedDateIso
      );

      lockRecord = {
        ...lockRecord,
        candidateCommitSha: sha,
        pagesDeploymentSucceeded: Boolean(pagesDeploymentSucceeded),
        desktopTested: Boolean(desktopTested),
        mobileTested: Boolean(mobileTested),
        deviceBrowserVersions: versions,
        testedDateIso: String(testedDateIso),
        knownIssues: issues,
        checklistPassed: passed
      };

      return { ok: true, entry: emitAudit("checklist_recorded", { checklistPassed: passed }) };
    },

    setSponsorPresentationFreeze(freezeEnabled = true, devBranch = "dev/operating-demo") {
      const enabled = Boolean(freezeEnabled);
      lockRecord = {
        ...lockRecord,
        sponsorFreezeActive: enabled,
        activeBranch: enabled ? String(devBranch || "dev/operating-demo").trim() : "main"
      };
      return {
        ok: true,
        entry: emitAudit(enabled ? "sponsor_freeze_enabled" : "sponsor_freeze_released", {
          sponsorFreezeActive: lockRecord.sponsorFreezeActive,
          activeBranch: lockRecord.activeBranch
        })
      };
    },

    stageBranchUpdateBeforeRerun(nextCommitSha) {
      if (!lockRecord.sponsorFreezeActive) {
        return { ok: false, reason: "must_freeze_demo_on_dev_branch_before_updating" };
      }
      lockRecord = {
        ...lockRecord,
        candidateCommitSha: String(nextCommitSha || "").trim() || lockRecord.candidateCommitSha,
        pagesDeploymentSucceeded: false,
        desktopTested: false,
        mobileTested: false,
        checklistPassed: false
      };
      return {
        ok: true,
        entry: emitAudit("branch_update_staged_requires_checklist_rerun", {
          activeBranch: lockRecord.activeBranch,
          checklistPassed: false
        })
      };
    }
  };
}
// Manual copy-paste ES module UI panel for Quebec World V6 Demo Lock & Release Gate
// Renders live lock state, Pages/device checklist verification, sponsor freeze controls,
// project pages & runtime/non-production disclosures for createV6DemoLockProcedure.
// Entity: K2026244798 | Founder & Virtual Landlord: Vumile Vincent Gabelana | Mode: operating_demo

function escHtml(val) {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function mountV6DemoLockPanel({
  containerEl = typeof document !== "undefined" ? document.body : null,
  demoLock = null
} = {}) {
  if (!containerEl || typeof document === "undefined") {
    return { refresh() {}, destroy() {} };
  }

  let root = document.getElementById("qw-v6-demo-lock-panel");
  if (!root) {
    root = document.createElement("section");
    root.id = "qw-v6-demo-lock-panel";
    root.style.cssText = [
      "margin:12px 0",
      "padding:14px",
      "border-radius:14px",
      "background:#0b1220",
      "border:1px solid #233552",
      "color:#eef4ff",
      "font-family:ui-monospace,SFMono-Regular,Menlo,monospace",
      "font-size:12px"
    ].join(";");
    containerEl.appendChild(root);
  }

  function refresh() {
    const snap = demoLock?.getState ? demoLock.getState() : null;
    const pagesList = (snap?.pages || [])
      .map((p) => `<span style="padding:3px 7px;border-radius:6px;background:#0f192a;border:1px solid #1b2a42;font-size:11px;">${escHtml(p)}</span>`)
      .join(" ");

    const runtimeItems = (snap?.disclosures?.runtimeRequirements || [])
      .map((item) => `<li style="margin-bottom:4px;">${escHtml(item)}</li>`)
      .join("");

    const nonProdItems = (snap?.disclosures?.disconnectedAndNonProduction || [])
      .map((item) => `<li style="margin-bottom:4px;">${escHtml(item)}</li>`)
      .join("");

    const versionsText = (snap?.deviceBrowserVersions || []).length
      ? snap.deviceBrowserVersions.join(", ")
      : "None recorded";

    const issuesText = (snap?.knownIssues || []).length
      ? snap.knownIssues.join("; ")
      : "None recorded";

    root.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
        <div>
          <div style="font-size:13px;font-weight:700;color:#d6b36a;">QUEBEC WORLD V6 — DEMO LOCK & RELEASE GATE</div>
          <div style="font-size:11px;color:#98abc7;">Entity ${escHtml(snap?.entity || "K2026244798")} • Mode: ${escHtml(snap?.releaseMode || "operating_demo")} • Branch: ${escHtml(snap?.activeBranch || "main")} • Live Launch: FALSE</div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button type="button" data-qw-dlock="record_sample" style="padding:5px 9px;border-radius:8px;border:1px solid #34d399;background:#101b2e;color:#34d399;cursor:pointer;font-size:11px;">Record Sample Check</button>
          <button type="button" data-qw-dlock="toggle_freeze" style="padding:5px 9px;border-radius:8px;border:1px solid #fbbf24;background:#101b2e;color:#fbbf24;cursor:pointer;font-size:11px;">${snap?.sponsorFreezeActive ? "Release Freeze" : "Freeze for Sponsor"}</button>
          <button type="button" data-qw-dlock="stage_update" style="padding:5px 9px;border-radius:8px;border:1px solid #38bdf8;background:#101b2e;color:#38bdf8;cursor:pointer;font-size:11px;">Stage Dev Update</button>
        </div>
      </div>

      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">${pagesList}</div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;">
        <div style="padding:10px;border-radius:10px;background:#0f192a;border:1px solid #1b2a42;">
          <div style="font-weight:700;color:#34d399;margin-bottom:6px;">Checklist & Deployment Status</div>
          <div>Launch URL: ${escHtml(snap?.launchUrl || "")}</div>
          <div>Candidate SHA: ${escHtml(snap?.candidateCommitSha || "Unset")}</div>
          <div>Pages Deployed: ${snap?.pagesDeploymentSucceeded ? "YES" : "NO"} • Checklist Passed: ${snap?.checklistPassed ? "YES" : "NO"}</div>
          <div>Desktop Tested: ${snap?.desktopTested ? "YES" : "NO"} • Mobile Tested: ${snap?.mobileTested ? "YES" : "NO"}</div>
          <div>Devices/Browsers: ${escHtml(versionsText)}</div>
          <div>Tested Date: ${escHtml(snap?.testedDateIso || "Not recorded")}</div>
          <div>Known Issues: ${escHtml(issuesText)}</div>
        </div>

        <div style="padding:10px;border-radius:10px;background:#0f192a;border:1px solid #1b2a42;">
          <div style="font-weight:700;color:#38bdf8;margin-bottom:6px;">Runtime & Geometry Disclosures</div>
          <ul style="margin:0 0 8px 16px;padding:0;font-size:11px;">${runtimeItems}</ul>
          <div style="font-weight:700;color:#fbbf24;margin-bottom:4px;">Disconnected & Non-Production Status</div>
          <ul style="margin:0 0 0 16px;padding:0;font-size:11px;">${nonProdItems}</ul>
        </div>
      </div>
    `;

    root.querySelector('[data-qw-dlock="record_sample"]')?.addEventListener("click", () => {
      demoLock?.recordChecklistVerification?.({
        candidateCommitSha: snap?.candidateCommitSha || "operating_demo_candidate",
        pagesDeploymentSucceeded: true,
        desktopTested: true,
        mobileTested: true,
        deviceBrowserVersions: ["Desktop Chrome", "Mobile Browser"],
        testedDateIso: new Date().toISOString(),
        knownIssues: []
      });
      refresh();
    });

    root.querySelector('[data-qw-dlock="toggle_freeze"]')?.addEventListener("click", () => {
      demoLock?.setSponsorPresentationFreeze?.(!snap?.sponsorFreezeActive, "dev/operating-demo");
      refresh();
    });

    root.querySelector('[data-qw-dlock="stage_update"]')?.addEventListener("click", () => {
      demoLock?.stageBranchUpdateBeforeRerun?.("dev-next-candidate");
      refresh();
    });
  }

  refresh();

  if (typeof window !== "undefined") {
    const onAudit = () => refresh();
    window.addEventListener("quebec:demo-lock-audit", onAudit);
    return {
      refresh,
      destroy() {
        window.removeEventListener("quebec:demo-lock-audit", onAudit);
        if (root.parentNode) root.parentNode.removeChild(root);
      }
    };
  }

  return { refresh, destroy() {} };
}
// Manual copy-paste ES module for Quebec World V6 User QR Pass Registration
// Builds QR pass registration URLs, token validation against registryTokens, read-only learner
// sandbox & operating_demo guardrails, and event/callback pass issuance under K2026244798.
// Entity: K2026244798 | Founder & Virtual Landlord: Vumile Vincent Gabelana | Mode: operating_demo

export function createUserQrPassRegistration({
  entity = "K2026244798",
  releaseMode = "operating_demo",
  readOnlySandbox = false,
  baseUrl = "https://vumilegabelana-droid.github.io/Quebec-World-V6/",
  registryTokens = [],
  onPassIssued = null
} = {}) {
  const knownTokens = new Set(
    Array.isArray(registryTokens)
      ? registryTokens
          .map((t) => (typeof t === "string" ? t : t?.token))
          .filter((tok) => typeof tok === "string" && tok.trim().length > 0)
          .map((tok) => tok.trim())
      : []
  );

  const issuedPasses = [];

  function buildPassUrl(pass) {
    const cleanBase = String(baseUrl || "https://vumilegabelana-droid.github.io/Quebec-World-V6/");
    const sep = cleanBase.includes("?") ? "&" : "?";
    const params = new URLSearchParams({
      passId: pass.passId,
      token: pass.token,
      world: pass.world,
      mode: pass.releaseMode,
      sandbox: pass.readOnlySandbox ? "learner_readonly" : "operating_demo"
    });
    return `${cleanBase}${sep}${params.toString()}`;
  }

  return {
    getKnownTokens: () => Array.from(knownTokens),
    getIssuedPasses: () => issuedPasses.slice(),

    registerToken(token) {
      if (readOnlySandbox) {
        return { ok: false, reason: "read_only_learner_sandbox_blocked" };
      }
      const clean = String(token || "").trim();
      if (!clean) {
        return { ok: false, reason: "token_required" };
      }
      knownTokens.add(clean);
      return { ok: true, token: clean, totalKnown: knownTokens.size };
    },

    issueQrPass({
      token,
      displayName = "Demo Visitor",
      world = "jozi",
      deviceClass = "mobile_browser"
    } = {}) {
      if (readOnlySandbox) {
        return { ok: false, reason: "read_only_learner_sandbox_blocked" };
      }
      const cleanToken = String(token || "").trim();
      if (!cleanToken) {
        return { ok: false, reason: "token_required" };
      }
      if (!knownTokens.has(cleanToken)) {
        return { ok: false, reason: "unregistered_qr_token", token: cleanToken };
      }

      const pass = {
        passId: `QRP-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`,
        entity,
        releaseMode,
        liveLaunchEnabled: false,
        productionApproved: false,
        readOnlySandbox: Boolean(readOnlySandbox),
        token: cleanToken,
        displayName: String(displayName || "Demo Visitor").trim() || "Demo Visitor",
        world: ["jozi", "jupiter", "islands_54", "islands_10", "founders_island"].includes(world) ? world : "jozi",
        deviceClass: String(deviceClass || "mobile_browser").trim() || "mobile_browser",
        simulatedOnly: true,
        issuedAt: new Date().toISOString()
      };
      pass.passUrl = buildPassUrl(pass);

      issuedPasses.unshift(pass);
      if (issuedPasses.length > 200) issuedPasses.pop();

      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("quebec:qr-pass-issued", { detail: pass }));
      }
      if (typeof onPassIssued === "function") {
        onPassIssued(pass);
      }

      return { ok: true, pass };
    }
  };
}
// Manual copy-paste ES module for Quebec World V6 Simulated AI Advisors
// Provides offline-safe, deterministic rule-based advisors for telemetry/environmental
// alerts, fauna habitat health, 3D layout/camera framing & demo lock checklist readiness
// without external API dependencies or live production side effects.
// Entity: K2026244798 | Founder & Virtual Landlord: Vumile Vincent Gabelana | Mode: operating_demo

export function createV6SimulatedAiAdvisor({
  entity = "K2026244798",
  releaseMode = "operating_demo",
  readOnlySandbox = false,
  socket = null,
  onAdvice = null
} = {}) {
  const adviceHistory = [];

  function recordAdvice(domain, severity, summary, recommendations = [], meta = {}) {
    const packet = {
      id: `AIADV-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`,
      entity,
      releaseMode,
      liveLaunchEnabled: false,
      productionApproved: false,
      simulatedOnly: true,
      deterministicLocalRules: true,
      domain,
      severity,
      summary,
      recommendations: recommendations.slice(),
      meta,
      timestamp: new Date().toISOString()
    };

    adviceHistory.unshift(packet);
    if (adviceHistory.length > 100) adviceHistory.pop();

    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("quebec:ai-advisor-note", { detail: packet }));
    }
    if (typeof onAdvice === "function") {
      onAdvice(packet);
    }
    if (!readOnlySandbox && socket && socket.readyState === 1) {
      socket.send(JSON.stringify({
        entity,
        command: "simulated_ai_advice",
        payload: packet
      }));
    }

    return packet;
  }

  return {
    getHistory: () => adviceHistory.slice(),

    adviseTelemetry({
      gridLoadKw = 18.4,
      batteryPct = 76,
      irradianceWm2 = 780,
      wifiLoadKw = 4.6,
      rackTempC = 31.2,
      computeLoadPct = 54
    } = {}) {
      const recs = [];
      let severity = "nominal";

      if (rackTempC >= 38 || computeLoadPct >= 85) {
        severity = "watch";
        recs.push("Throttle non-essential island compute tasks and increase bay airflow simulation.");
      }
      if (batteryPct <= 30 && irradianceWm2 < 350) {
        severity = "caution";
        recs.push("Prioritize critical comms/telemetry relays and shed secondary WiFi mesh load.");
      }
      if (!recs.length) {
        recs.push("Maintain current microgrid dispatch, solar/WiFi balance, and cooling setpoint.");
      }

      const summary = `Telemetry advisory (${severity}): grid ${gridLoadKw}kW, battery ${batteryPct}%, solar ${irradianceWm2}W/m², WiFi ${wifiLoadKw}kW, rack ${rackTempC}°C (${computeLoadPct}% load).`;
      return recordAdvice("telemetry_grid_island", severity, summary, recs, {
        gridLoadKw,
        batteryPct,
        irradianceWm2,
        wifiLoadKw,
        rackTempC,
        computeLoadPct
      });
    },

    adviseFaunaHabitat({ groups = [] } = {}) {
      const list = Array.isArray(groups) ? groups : [];
      const lowHealth = list.filter((g) => Number(g?.healthScore ?? 100) < 90);
      const severity = lowHealth.length > 0 ? "watch" : "nominal";
      const recs = lowHealth.length > 0
        ? lowHealth.map((g) => `Review ${g.groupId} (${g.habitat}) — health score ${g.healthScore}%; consider conservation_alert_sim check.`)
        : ["All simulated fauna groups show healthy baseline scores; continue corridor_patrol_sim and foraging_sim steps."];

      const summary = `Fauna advisory (${severity}): monitored ${list.length} simulated groups; ${lowHealth.length} below health threshold 90.`;
      return recordAdvice("fauna_habitat", severity, summary, recs, {
        groupCount: list.length,
        lowHealthIds: lowHealth.map((g) => g.groupId)
      });
    },

    adviseLayoutAndCamera({ activeWorld = "jozi", placements = [], cameraPreset = null } = {}) {
      const world = String(activeWorld || "jozi");
      const count = Array.isArray(placements) ? placements.length : 0;
      const dist = Number(cameraPreset?.distance ?? 45);
      const suggestedPreset = dist > 95
        ? { mode: "orbit_3d_sim", distance: 45, elevationDeg: 28 }
        : { mode: "aerial_overview_sim", distance: 105, elevationDeg: 55 };

      const summary = `3D layout advisory for ${world}: ${count} anchor(s) mapped; current camera distance ${dist}m.`;
      return recordAdvice("layout_3d_camera", "nominal", summary, [
        `Test ${suggestedPreset.mode} (distance ${suggestedPreset.distance}m, elevation ${suggestedPreset.elevationDeg}°) across ${world}.`,
        "Verify procedural geometry framing on both desktop and mobile viewports."
      ], { activeWorld: world, anchorCount: count, suggestedPreset });
    },

    adviseDemoLockReadiness(lockState = {}) {
      const missing = [];
      if (!lockState?.candidateCommitSha) missing.push("candidateCommitSha");
      if (!lockState?.pagesDeploymentSucceeded) missing.push("pagesDeploymentSucceeded");
      if (!lockState?.desktopTested) missing.push("desktopTested");
      if (!lockState?.mobileTested) missing.push("mobileTested");
      if (!Array.isArray(lockState?.deviceBrowserVersions) || lockState.deviceBrowserVersions.length === 0) {
        missing.push("deviceBrowserVersions");
      }
      if (!lockState?.testedDateIso) missing.push("testedDateIso");

      const ready = missing.length === 0 && Boolean(lockState?.checklistPassed);
      const severity = ready ? "nominal" : "watch";
      const recs = ready
        ? ["Checklist complete for current candidate; keep sponsor freeze active during presentations and use a dev branch for edits."]
        : [`Complete missing checklist items before locking: ${missing.join(", ")}.`];

      const summary = ready
        ? `Demo lock checklist verified for SHA ${lockState.candidateCommitSha}.`
        : `Demo lock pending (${missing.length} item(s) missing/incomplete); project remains not production-approved.`;

      return recordAdvice("demo_lock_gate", severity, summary, recs, {
        ready,
        missing
      });
    }
  };
}
// Manual copy-paste ES module for Quebec World V6 Google Drive Master Inbox Connector
// Supports any document format (Word/.docx, Excel/.xlsx, CSV, PDF, Markdown, TXT, Google Docs/Sheets)
// when enqueueing, flushing & exporting Master Inbox records under Entity K2026244798
// (operating_demo), while keeping readOnlySandbox & non-production guardrails intact.
// Entity: K2026244798 | Founder & Virtual Landlord: Vumile Vincent Gabelana | Mode: operating_demo

export const SUPPORTED_MASTER_INBOX_FORMATS = Object.freeze([
  { format: "json", ext: ".json", mimeType: "application/json", label: "JSON Bundle" },
  { format: "csv", ext: ".csv", mimeType: "text/csv", label: "Excel / Spreadsheet CSV" },
  { format: "xlsx", ext: ".xlsx", mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", label: "Excel Workbook (.xlsx)" },
  { format: "docx", ext: ".docx", mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", label: "Word Document (.docx)" },
  { format: "pdf", ext: ".pdf", mimeType: "application/pdf", label: "PDF Document" },
  { format: "md", ext: ".md", mimeType: "text/markdown", label: "Markdown (.md)" },
  { format: "txt", ext: ".txt", mimeType: "text/plain", label: "Plain Text (.txt)" },
  { format: "gdoc", ext: ".gdoc", mimeType: "application/vnd.google-apps.document", label: "Google Doc" },
  { format: "gsheet", ext: ".gsheet", mimeType: "application/vnd.google-apps.spreadsheet", label: "Google Sheet" }
]);

function normalizeFormat(fmt) {
  const clean = String(fmt || "json").trim().toLowerCase().replace(/^\./, "");
  return SUPPORTED_MASTER_INBOX_FORMATS.find((f) => f.format === clean) || {
    format: clean || "custom",
    ext: clean ? `.${clean}` : ".bin",
    mimeType: "application/octet-stream",
    label: `Custom (${clean || "format"})`
  };
}

function escapeCsvCell(val) {
  const s = String(val ?? "");
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function createDriveMasterInboxConnector({
  entity = "K2026244798",
  founderName = "Vumile Vincent Gabelana",
  releaseMode = "operating_demo",
  readOnlySandbox = false,
  inboxConfig = null,
  driveAdapter = null,
  socket = null,
  onSynced = null
} = {}) {
  const defaultConfig = {
    driveTargetName: "Quebec World V6 Master Inbox",
    folderPath: "Quebec World V6 / Master Workspace / Master Inbox",
    fileId: null,
    webViewLink: null,
    defaultFormat: "json",
    syncChannel: "simulated_demo_inbox_bridge"
  };

  let target = {
    ...defaultConfig,
    ...(inboxConfig && typeof inboxConfig === "object" ? inboxConfig : {}),
    entity,
    founderName,
    releaseMode
  };

  const outboxQueue = [];
  const syncedReceipts = [];

  function buildInboxRecord(packet = {}, sourceDomain = "simulated_ai_advisor", documentFormat = null) {
    const fmtSpec = normalizeFormat(documentFormat || target.defaultFormat || "json");
    return {
      recordId: `GMINB-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`,
      entity,
      founderName,
      releaseMode,
      liveLaunchEnabled: false,
      productionApproved: false,
      simulatedOnly: true,
      sourceDomain,
      documentFormat: fmtSpec.format,
      fileExtension: fmtSpec.ext,
      mimeType: fmtSpec.mimeType,
      formatLabel: fmtSpec.label,
      driveTargetName: target.driveTargetName,
      folderPath: target.folderPath,
      fileId: target.fileId || null,
      advisoryId: packet?.id || null,
      severity: packet?.severity || "nominal",
      summary: packet?.summary || "",
      recommendations: Array.isArray(packet?.recommendations) ? packet.recommendations.slice() : [],
      timestamp: new Date().toISOString()
    };
  }

  function renderCsvFromRecords(records) {
    const headers = [
      "recordId",
      "entity",
      "releaseMode",
      "sourceDomain",
      "documentFormat",
      "advisoryId",
      "severity",
      "summary",
      "recommendations",
      "timestamp"
    ];
    const rows = (records || []).map((r) => [
      r.recordId,
      r.entity,
      r.releaseMode,
      r.sourceDomain,
      r.documentFormat,
      r.advisoryId,
      r.severity,
      r.summary,
      (r.recommendations || []).join(" | "),
      r.timestamp
    ].map(escapeCsvCell).join(","));
    return [headers.join(","), ...rows].join("\n");
  }

  function renderTextOrMarkdownFromRecords(records, asMarkdown = false) {
    const title = asMarkdown
      ? `# Quebec World V6 Master Inbox (${entity})`
      : `QUEBEC WORLD V6 MASTER INBOX (${entity})`;
    const lines = [
      title,
      `Founder: ${founderName} | Mode: ${releaseMode} | Live Launch: false | Production Approved: false`,
      ""
    ];
    for (const r of records || []) {
      lines.push(
        asMarkdown
          ? `- **${r.recordId}** [${r.documentFormat}] (${r.severity}) — ${r.summary}`
          : `${r.recordId} [${r.documentFormat}] (${r.severity}) — ${r.summary}`
      );
      for (const rec of r.recommendations || []) {
        lines.push(asMarkdown ? `  - ${rec}` : `  * ${rec}`);
      }
    }
    return lines.join("\n");
  }

  async function flushToMasterInbox({ format = null } = {}) {
    if (readOnlySandbox) {
      return { ok: false, reason: "read_only_learner_sandbox_blocked", pendingCount: outboxQueue.length };
    }
    if (!outboxQueue.length) {
      return { ok: true, flushedCount: 0, receipt: null };
    }

    const fmtSpec = normalizeFormat(format || target.defaultFormat || "json");
    const batch = outboxQueue.splice(0, outboxQueue.length).map((rec) => ({
      ...rec,
      documentFormat: fmtSpec.format,
      fileExtension: fmtSpec.ext,
      mimeType: fmtSpec.mimeType,
      formatLabel: fmtSpec.label
    }));

    let adapterResult = null;
    if (driveAdapter && typeof driveAdapter.appendMasterInboxRecords === "function") {
      adapterResult = await driveAdapter.appendMasterInboxRecords({
        target,
        format: fmtSpec,
        records: batch
      });
    }

    if (socket && socket.readyState === 1) {
      socket.send(JSON.stringify({
        entity,
        command: "drive_master_inbox_sync",
        payload: {
          target,
          format: fmtSpec,
          records: batch
        }
      }));
    }

    const receipt = {
      receiptId: `INBR-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`,
      entity,
      releaseMode,
      driveTargetName: target.driveTargetName,
      folderPath: target.folderPath,
      documentFormat: fmtSpec.format,
      fileExtension: fmtSpec.ext,
      mimeType: fmtSpec.mimeType,
      flushedCount: batch.length,
      records: batch,
      adapterResult,
      syncedAt: new Date().toISOString()
    };

    syncedReceipts.unshift(receipt);
    if (syncedReceipts.length > 100) syncedReceipts.pop();

    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("quebec:drive-master-inbox-synced", { detail: receipt }));
    }
    if (typeof onSynced === "function") {
      onSynced(receipt);
    }

    return { ok: true, flushedCount: batch.length, receipt };
  }

  return {
    getSupportedFormats: () => SUPPORTED_MASTER_INBOX_FORMATS.slice(),
    getTarget: () => ({ ...target }),
    getOutboxQueue: () => outboxQueue.slice(),
    getSyncedReceipts: () => syncedReceipts.slice(),

    configureMasterInbox(patch = {}) {
      if (readOnlySandbox) {
        return { ok: false, reason: "read_only_learner_sandbox_blocked" };
      }
      const nextFmt = patch.defaultFormat ? normalizeFormat(patch.defaultFormat).format : target.defaultFormat;
      target = {
        ...target,
        driveTargetName: typeof patch.driveTargetName === "string" && patch.driveTargetName.trim()
          ? patch.driveTargetName.trim()
          : target.driveTargetName,
        folderPath: typeof patch.folderPath === "string" && patch.folderPath.trim()
          ? patch.folderPath.trim()
          : target.folderPath,
        fileId: patch.fileId !== undefined ? patch.fileId : target.fileId,
        webViewLink: patch.webViewLink !== undefined ? patch.webViewLink : target.webViewLink,
        defaultFormat: nextFmt,
        syncChannel: typeof patch.syncChannel === "string" && patch.syncChannel.trim()
          ? patch.syncChannel.trim()
          : target.syncChannel
      };
      return { ok: true, target: { ...target } };
    },

    enqueueAdvisory(packet, sourceDomain = "simulated_ai_advisor", documentFormat = null) {
      if (readOnlySandbox) {
        return { ok: false, reason: "read_only_learner_sandbox_blocked" };
      }
      const record = buildInboxRecord(packet, sourceDomain, documentFormat);
      outboxQueue.unshift(record);
      if (outboxQueue.length > 200) outboxQueue.pop();
      return { ok: true, record, pendingCount: outboxQueue.length };
    },

    flushToMasterInbox,

    exportSnapshot({ format = null } = {}) {
      const fmtSpec = normalizeFormat(format || target.defaultFormat || "json");
      const allRecords = [
        ...outboxQueue,
        ...syncedReceipts.flatMap((r) => r.records || [])
      ];

      if (fmtSpec.format === "csv") {
        return { format: "csv", mimeType: fmtSpec.mimeType, content: renderCsvFromRecords(allRecords) };
      }
      if (fmtSpec.format === "md") {
        return { format: "md", mimeType: fmtSpec.mimeType, content: renderTextOrMarkdownFromRecords(allRecords, true) };
      }
      if (fmtSpec.format === "txt") {
        return { format: "txt", mimeType: fmtSpec.mimeType, content: renderTextOrMarkdownFromRecords(allRecords, false) };
      }

      return {
        format: fmtSpec.format,
        fileExtension: fmtSpec.ext,
        mimeType: fmtSpec.mimeType,
        content: JSON.stringify({
          entity,
          founderName,
          releaseMode,
          liveLaunchEnabled: false,
          productionApproved: false,
          simulatedOnly: true,
          target,
          exportFormat: fmtSpec,
          pendingCount: outboxQueue.length,
          pendingQueue: outboxQueue,
          syncedReceipts
        }, null, 2)
      };
    },

    exportJsonSnapshot() {
      return this.exportSnapshot({ format: "json" }).content;
    }
  };
  
}/**
 * Live Keyboard & Touch Controls for Human Tool & Machine Operation
 * Self-contained single-file module for Three.js / WebGL prototypes.
 * Pairs with HumanCharacterRig & HumanToolInventory (or standalone fallback).
 */

class LiveHumanControls {
  constructor(characterRig, options = {}) {
    this.rig = characterRig;
    this.toolCycle = options.toolCycle || ['jackhammer', 'weldTorch', 'blueprintPad', null];
    this.machineCycle = options.machineCycle || ['excavator', 'crane', 'dumpTruck', 'bulldozer'];
    this.toolIndex = 0;
    this.machineIndex = 0;
    this.autoUsePulse = false;
    this.pulseAccumulator = 0;

    this._buildTouchHUD();
    this._bindKeyboard();
    this._refreshHUD();
  }

  _buildTouchHUD() {
    const existing = document.getElementById('qw-human-touch-controls');
    if (existing) existing.remove();

    this.hud = document.createElement('div');
    this.hud.id = 'qw-human-touch-controls';
    this.hud.style.cssText = `
      position: fixed;
      bottom: 14px;
      left: 14px;
      right: 14px;
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
      justify-content: space-between;
      background: rgba(15, 23, 42, 0.88);
      backdrop-filter: blur(8px);
      border: 1px solid rgba(255, 255, 255, 0.16);
      border-radius: 10px;
      padding: 10px 12px;
      color: #f8fafc;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      font-size: 12px;
      z-index: 200;
      touch-action: manipulation;
    `;

    this.statusEl = document.createElement('div');
    this.statusEl.style.cssText = 'font-weight: 600; color: #fbbf24; min-width: 190px;';

    const btnGroup = document.createElement('div');
    btnGroup.style.cssText = 'display: flex; flex-wrap: wrap; gap: 6px;';

    const makeBtn = (label, bg, onPress) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = label;
      btn.style.cssText = `
        background: ${bg};
        color: #ffffff;
        border: none;
        border-radius: 7px;
        padding: 8px 11px;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        user-select: none;
      `;
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        onPress();
        this._refreshHUD();
      });
      return btn;
    };

    this.switchToolBtn = makeBtn('Tool [Q]', '#2563eb', () => this.cycleHandTool());
    this.useToolBtn = makeBtn('Use Tool [F]', '#16a34a', () => this.triggerUseTool(2.5));
    this.boardBtn = makeBtn('Board/Exit [E]', '#d97706', () => this.toggleMachineBoard());
    this.nextMachBtn = makeBtn('Machine [R]', '#7c3aed', () => this.cycleMachineType());

    btnGroup.append(this.switchToolBtn, this.useToolBtn, this.boardBtn, this.nextMachBtn);
    this.hud.append(this.statusEl, btnGroup);
    document.body.appendChild(this.hud);
  }

  _bindKeyboard() {
    this._onKeyDown = (event) => {
      const key = event.key.toLowerCase();
      if (key === 'q') {
        this.cycleHandTool();
        this._refreshHUD();
      } else if (key === 'f') {
        this.triggerUseTool(2.5);
        this._refreshHUD();
      } else if (key === 'e') {
        this.toggleMachineBoard();
        this._refreshHUD();
      } else if (key === 'r') {
        this.cycleMachineType();
        this._refreshHUD();
      }
    };
    window.addEventListener('keydown', this._onKeyDown);
  }

  cycleHandTool() {
    if (!this.rig) return;
    if (this.rig.operatingMachine) {
      this.rig.exitMachine();
    }
    this.toolIndex = (this.toolIndex + 1) % this.toolCycle.length;
    const nextTool = this.toolCycle[this.toolIndex];
    if (nextTool) {
      this.rig.equipHandTool(nextTool);
    } else {
      this.rig.unequipHandTool();
    }
  }

  triggerUseTool(durationSec = 2.5) {
    if (!this.rig) return;
    if (!this.rig.equippedToolId) {
      this.rig.equipHandTool('jackhammer');
      const idx = this.toolCycle.indexOf('jackhammer');
      if (idx !== -1) this.toolIndex = idx;
    }
    this.rig.useEquippedTool(durationSec);
    this.autoUsePulse = true;
    this.pulseAccumulator = durationSec;
  }

  cycleMachineType() {
    this.machineIndex = (this.machineIndex + 1) % this.machineCycle.length;
    if (this.rig && this.rig.operatingMachine) {
      const nextType = this.machineCycle[this.machineIndex];
      this.rig.boardMachine(nextType, { x: 2.0, z: 0 });
    }
  }

  toggleMachineBoard() {
    if (!this.rig) return;
    if (this.rig.operatingMachine) {
      this.rig.exitMachine();
    } else {
      const type = this.machineCycle[this.machineIndex];
      this.rig.boardMachine(type, { x: 2.0, z: 0 });
    }
  }

  _refreshHUD() {
    if (!this.rig || !this.statusEl) return;
    const machineType = this.rig.operatingMachine?.type;
    const toolName = this.rig.equippedToolId || 'None';
    const selectedMach = this.machineCycle[this.machineIndex];

    if (machineType) {
      this.statusEl.textContent = `🚜 Operating: ${machineType} | Speed x${this.rig.getActiveSpeedMultiplier().toFixed(1)}`;
      this.boardBtn.textContent = 'Exit Machine [E]';
    } else {
      const activeFlag = this.rig.isUsingTool ? ' (ACTIVE)' : '';
      this.statusEl.textContent = `🛠️ Tool: ${toolName}${activeFlag} | Next Mach: ${selectedMach}`;
      this.boardBtn.textContent = `Board ${selectedMach} [E]`;
    }
  }

  update(deltaTime) {
    if (this.autoUsePulse) {
      this.pulseAccumulator -= deltaTime;
      if (this.pulseAccumulator <= 0) {
        this.autoUsePulse = false;
        this._refreshHUD();
      }
    }
  }

  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    if (this.hud && this.hud.parentNode) {
      this.hud.parentNode.removeChild(this.hud);
    }
  }
}

// --- USAGE EXAMPLE ---
// const playerRig = new HumanCharacterRig(scene, { isPlayer: true, x: 0, y: 0, z: -2 });
// const humanControls = new LiveHumanControls(playerRig);
// // Inside animation loop:
// // playerRig.update(deltaTime, moveSpeed);
// // humanControls.update(deltaTime);
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#0b1220">
<title>QUEBEC WORLD | Founder Mobile</title>
<style>
:root{--bg:#080e19;--panel:#101a2b;--panel2:#142137;--line:#24344d;--text:#edf3ff;--muted:#9aabc4;--gold:#d6b36a;--blue:#7da9ff;--green:#69c79a;--red:#e5a06f}
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:radial-gradient(ellipse at 80% -10%,#1c3151 0,transparent 42%),var(--bg);color:var(--text);font:15px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
button{font:inherit;color:inherit;cursor:pointer}.shell{max-width:1180px;margin:auto;padding:22px 22px 48px}.topbar{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:8px 0 24px;border-bottom:1px solid var(--line)}
.brand{display:flex;align-items:center;gap:12px}.mark{width:43px;height:43px;border:1px solid #8e7544;border-radius:13px;display:grid;place-items:center;color:var(--gold);font-weight:800;letter-spacing:-2px;background:linear-gradient(145deg,#1b2a40,#0c1422);font-size:19px}.brand strong{display:block;letter-spacing:.13em;font-size:13px}.brand small{color:var(--muted);font-size:11px;letter-spacing:.16em}
.top-actions{display:flex;align-items:center;gap:10px}.pill{border:1px solid var(--line);border-radius:999px;padding:8px 12px;color:var(--muted);font-size:12px;background:#0c1524}.avatar{width:36px;height:36px;border-radius:50%;border:1px solid #6d5b3d;background:#1b2a40;color:var(--gold);display:grid;place-items:center;font-weight:700}
.hero{padding:34px 0 25px;display:flex;justify-content:space-between;align-items:flex-end;gap:20px}.eyebrow{color:var(--gold);font-size:11px;letter-spacing:.2em;text-transform:uppercase}.hero h1{font-size:clamp(28px,5vw,44px);line-height:1.08;margin:8px 0 10px;letter-spacing:-.04em}.hero p{margin:0;color:var(--muted);max-width:620px}.datebox{text-align:right;color:var(--muted);font-size:12px;white-space:nowrap}.datebox b{display:block;color:var(--text);font-size:20px;font-weight:600}
.grid{display:grid;grid-template-columns:repeat(12,1fr);gap:15px}.card{background:linear-gradient(145deg,rgba(20,33,55,.96),rgba(13,22,37,.96));border:1px solid var(--line);border-radius:17px;padding:19px;min-width:0;box-shadow:0 12px 32px #0002}.welcome{grid-column:span 8;min-height:190px;position:relative;overflow:hidden}.welcome:after{content:"Q";position:absolute;right:22px;bottom:-70px;font-size:240px;line-height:1;color:#d6b36a0b;font-weight:900;pointer-events:none}.welcome h2{font-size:23px;margin:8px 0}.welcome p{color:var(--muted);max-width:510px;margin:0 0 18px}.actions{display:flex;gap:9px;flex-wrap:wrap;position:relative;z-index:1}.btn{border:1px solid var(--line);background:#17263d;border-radius:10px;padding:10px 14px;font-size:13px}.btn.primary{background:var(--gold);color:#111827;border-color:var(--gold);font-weight:700}.status{grid-column:span 4}.cardhead{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:14px}.cardhead h3{font-size:14px;margin:0;letter-spacing:.02em}.tag{font-size:10px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);border:1px solid var(--line);padding:4px 7px;border-radius:999px}.statusline{display:flex;align-items:center;gap:9px;margin:12px 0;color:var(--muted);font-size:13px}.dot{width:8px;height:8px;border-radius:50%;background:var(--gold);box-shadow:0 0 10px #d6b36a55}.dot.green{background:var(--green);box-shadow:0 0 10px #69c79a55}.dot.grey{background:#718096}
.section-title{grid-column:1/-1;margin:9px 0 -3px;color:var(--muted);font-size:11px;letter-spacing:.18em;text-transform:uppercase}
.module{grid-column:span 3;min-height:145px;display:flex;flex-direction:column;gap:10px;transition:.18s}.module:hover{transform:translateY(-2px);border-color:#526987}.module .ico{width:35px;height:35px;border-radius:10px;background:#1c2d46;display:grid;place-items:center;color:var(--gold);font-size:17px}.module h3{font-size:14px;margin:0}.module p{font-size:12px;color:var(--muted);margin:0}.module button{margin-top:auto;align-self:flex-start;background:none;border:0;padding:0;color:var(--blue);font-size:12px}
.wide{grid-column:span 6}.activity{list-style:none;padding:0;margin:0}.activity li{padding:10px 0;border-bottom:1px solid #26364b;color:var(--muted);font-size:12px}.activity li:last-child{border:0}.activity b{color:var(--text);font-weight:600}.notice{grid-column:span 6}.notice p{color:var(--muted);font-size:13px;margin:0}.notice strong{color:var(--gold)}
.footer{display:flex;justify-content:space-between;gap:15px;flex-wrap:wrap;color:#71829b;font-size:11px;padding:24px 2px 0}.modal{display:none;position:fixed;inset:0;background:#02060dcc;z-index:5;place-items:center;padding:18px}.modal.open{display:grid}.dialog{width:min(480px,100%);background:#101b2d;border:1px solid var(--line);border-radius:18px;padding:22px}.dialog h2{margin:0 0 8px}.dialog p{color:var(--muted);font-size:13px}.dialog .btn{margin-top:8px}
@media(max-width:760px){.shell{padding:15px 14px 35px}.topbar{padding-bottom:16px}.pill.hide-mobile{display:none}.hero{padding:27px 0 20px;align-items:flex-start;flex-direction:column}.datebox{text-align:left}.welcome,.status,.wide,.notice{grid-column:1/-1}.module{grid-column:span 6}.welcome{min-height:205px}.footer{flex-direction:column}}
@media(max-width:390px){.module{grid-column:1/-1}.brand strong{font-size:11px}.brand small{font-size:9px}}
</style>
</head>
<body>
<div class="shell">
<header class="topbar">
  <div class="brand"><div class="mark">QW</div><div><strong>QUEBEC WORLD</strong><small>FOUNDER MOBILE</small></div></div>
  <div class="top-actions"><span class="pill hide-mobile">Founder workspace</span><span class="pill">Prototype · Local UI</span><div class="avatar" aria-label="Founder profile">F</div></div>
</header>
<main>
  <section class="hero">
    <div><div class="eyebrow">Founder control centre</div><h1>Welcome to Founder Mobile.</h1><p>Your central workspace for QUEBEC WORLD oversight, development, governance and platform services.</p></div>
    <div class="datebox"><b id="clock">--:--</b><span id="today">Loading date…</span></div>
  </section>
  <div class="grid">
    <section class="card welcome">
      <div class="eyebrow">QUEBEC WORLD · Founder access</div><h2>One workspace. A connected world.</h2>
      <p>Access your founder tools, review system readiness and continue approved development work from one mobile-friendly home screen.</p>
      <div class="actions"><button class="btn primary" onclick="showInfo('Founder workspace','This home screen is a standalone front-end prototype. Connect your approved authentication service to enable protected founder access.')">Open workspace</button><button class="btn" onclick="showInfo('System overview','Review the service cards below. Live connection states require configured services and verified credentials.')">System overview</button></div>
    </section>
    <section class="card status">
      <div class="cardhead"><h3>Platform connections</h3><span class="tag">Setup required</span></div>
      <div class="statusline"><span class="dot grey"></span><span>Founder authentication</span><span style="margin-left:auto">Not connected</span></div>
      <div class="statusline"><span class="dot grey"></span><span>iCloud backup</span><span style="margin-left:auto">Not connected</span></div>
      <div class="statusline"><span class="dot grey"></span><span>SUPERCOMPUTER</span><span style="margin-left:auto">Not verified</span></div>
      <p style="font-size:11px;color:var(--muted);margin:15px 0 0">No account, cloud or server connection is made by this offline prototype.</p>
    </section>

    <div class="section-title">Founder applications</div>
    <section class="card module"><div class="ico">▦</div><h3>Founder Dashboard</h3><p>Workspace overview, priorities and system status.</p><button onclick="showInfo('Founder Dashboard','Dashboard panels are represented in this prototype. Live operational data requires backend integration.')">Open module →</button></section>
    <section class="card module"><div class="ico">⌘</div><h3>Developer Studio</h3><p>QUEBEC WORLD development tools and SDK workspace.</p><button onclick="showInfo('Developer Studio','Connect the approved QMOBILE developer services to enable projects, builds and SDK tools.')">Open module →</button></section>
    <section class="card module"><div class="ico">◇</div><h3>Founder Store</h3><p>Application catalogue and approved platform services.</p><button onclick="showInfo('Founder Store','The catalogue interface can be connected to the Founder Store service when available.')">Open module →</button></section>
    <section class="card module"><div class="ico">▤</div><h3>Governance</h3><p>Ownership, permissions, policies and audit records.</p><button onclick="showInfo('Governance','QUEBEC WORLD ownership and role-based access policies must be enforced by the backend, not this screen.')">Open module →</button></section>

    <div class="section-title">Infrastructure & protection</div>
    <section class="card module"><div class="ico">☁</div><h3>iCloud & Backup</h3><p>Planned cloud storage, backup scheduling and recovery.</p><button onclick="showInfo('iCloud & Backup','iCloud integration is not active. A native iOS app, Apple entitlements, user sign-in and CloudKit configuration are required.')">View setup →</button></section>
    <section class="card module"><div class="ico">⬡</div><h3>SUPERCOMPUTER</h3><p>Verified infrastructure status and protected data services.</p><button onclick="showInfo('SUPERCOMPUTER','No connection or data access is present. Integrate only through an authenticated, approved API with least-privilege access.')">View status →</button></section>
    <section class="card module"><div class="ico">▣</div><h3>Security Centre</h3><p>Authentication, device sessions and security controls.</p><button onclick="showInfo('Security Centre','Security controls shown here are placeholders. Production security needs server-side identity, authorization, logging and recovery.')">Open security →</button></section>
    <section class="card module"><div class="ico">↻</div><h3>Recovery Manager</h3><p>Restore planning, backup history and recovery checks.</p><button onclick="showInfo('Recovery Manager','Recovery workflows require verified backup snapshots and tested restore procedures.')">Open recovery →</button></section>

    <section class="card wide">
      <div class="cardhead"><h3>Workspace activity</h3><span class="tag">Demo data</span></div>
      <ul class="activity"><li><b>Founder Mobile home screen</b> — interface prototype available</li><li><b>Cloud integration</b> — architecture defined; provider setup pending</li><li><b>Authentication</b> — implementation and identity provider required</li></ul>
    </section>
    <section class="card notice">
      <div class="cardhead"><h3>Ownership & data protection</h3><span class="tag">Platform principle</span></div>
      <p><strong>QUEBEC WORLD owns Founder Mobile.</strong> Production deployment should preserve QUEBEC WORLD intellectual-property rights, founder authorization, role-based access and SUPERCOMPUTER confidentiality. Do not place secrets or private credentials in this HTML file.</p>
    </section>
  </div>
</main>
<footer class="footer"><span>© QUEBEC WORLD · Founder Mobile</span><span>Standalone HTML prototype · No live services connected</span></footer>
</div>
<div class="modal" id="modal" role="dialog" aria-modal="true" aria-labelledby="modalTitle" onclick="if(event.target===this)closeInfo()">
  <div class="dialog"><div class="eyebrow">Founder Mobile</div><h2 id="modalTitle">Module</h2><p id="modalText"></p><button class="btn primary" onclick="closeInfo()">Close</button></div>
</div>
<script>
function showInfo(title, text){document.getElementById('modalTitle').textContent=title;document.getElementById('modalText').textContent=text;document.getElementById('modal').classList.add('open')}
function closeInfo(){document.getElementById('modal').classList.remove('open')}
function tick(){const d=new Date();document.getElementById('clock').textContent=d.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});document.getElementById('today').textContent=d.toLocaleDateString([], {weekday:'long',day:'numeric',month:'long',year:'numeric'})}
tick();setInterval(tick,30000);
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeInfo()});
</script>
</body>
</html>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#080e19">
<title>QUEBEC WORLD V6 | Step 2 Mission & V6 Fleet Prototype</title>
<style>
:root{--bg:#080e19;--panel:#101a2b;--line:#24344d;--text:#edf3ff;--muted:#9aabc4;--gold:#d6b36a;--blue:#7da9ff;--green:#69c79a;--warn:#f59e0b}
*{box-sizing:border-box}body{margin:0;background:radial-gradient(ellipse at 85% -10%,#1b3050 0,transparent 42%),var(--bg);color:var(--text);font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
button,select,input{font:inherit;color:inherit}button{cursor:pointer}.wrap{max-width:1120px;margin:auto;padding:18px 18px 48px}
.banner{border:1px solid #8a6a2b;background:#261c09;color:#fde68a;border-radius:12px;padding:10px 14px;font-size:12px;margin-bottom:16px}
.top{display:flex;justify-content:space-between;align-items:flex-start;gap:14px;flex-wrap:wrap;margin-bottom:16px}
.eyebrow{font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:var(--gold)}.top h1{margin:4px 0;font-size:26px}.muted{color:var(--muted)}
.pills{display:flex;gap:8px;flex-wrap:wrap}.pill{border:1px solid var(--line);background:#0d1626;border-radius:999px;padding:6px 11px;font-size:12px;color:var(--muted)}
.targets{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px}.tbtn{border:1px solid var(--line);background:#101a2b;border-radius:999px;padding:7px 12px;font-size:12px}.tbtn.active{background:var(--gold);color:#111827;border-color:var(--gold);font-weight:700}
.grid{display:grid;grid-template-columns:repeat(12,1fr);gap:14px}.card{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:16px;min-width:0}
.s7{grid-column:span 7}.s5{grid-column:span 5}.s12{grid-column:1/-1}
.card h2{margin:0 0 10px;font-size:15px}.kv{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:10px}.box{border:1px solid var(--line);background:#0c1422;border-radius:12px;padding:10px}.box small{display:block;color:var(--muted);font-size:11px}.box b{font-size:14px}
.row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px}.btn{border:1px solid var(--line);background:#17263d;border-radius:10px;padding:8px 12px;font-size:12px}.btn.gold{background:var(--gold);color:#111827;border-color:var(--gold);font-weight:700}
.status-chip{display:inline-block;padding:4px 9px;border-radius:999px;font-size:11px;font-weight:700;background:#132b22;color:var(--green);border:1px solid #295c48}
.status-chip.hold{background:#331f07;color:#fbbf24;border-color:#7c4a10}
.seats{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px;margin-top:10px}.seat{border:1px solid var(--line);background:#0b1320;border-radius:8px;padding:6px;text-align:center;font-size:11px}
label{display:block;font-size:12px;color:var(--muted);margin-top:10px}input[type=range]{width:100%;margin-top:4px}
@media(max-width:820px){.s7,.s5{grid-column:1/-1}.seats{grid-template-columns:repeat(3,minmax(0,1fr))}}
</style>
</head>
<body>
<div class="wrap">
  <div class="banner">SIMULATION / DEMO ONLY: v6.0.0-demo1 prototype · operating_demo: true · live_release: false · manual_review_required: true · FIN-RES-V6: READ_ONLY · Learner-01 zero-PII sandbox · Reserve rule: minReserveM3 + foundationReserveBufferM3 intact.</div>
  <header class="top">
    <div>
      <div class="eyebrow">Step 2 Prototype · Quebec World V6 / V6 Forbes</div>
      <h1>7 Targets, 4 Rockets & V6 Iron Fleet</h1>
      <div class="muted">CEO 3D & Rocket Simulation Prototype · Entity K2026244798 · Manual GitHub Commit Only</div>
    </div>
    <div class="pills">
      <span class="pill" id="clock">UTC --:--:--</span>
      <span class="pill">Seats: 30 (P-01..P-30) + 4 NPC Pilots</span>
      <span class="pill">Fleet: 15 Two-Seaters</span>
    </div>
  </header>

  <nav class="targets" id="targetBar" aria-label="7 Exploration Targets"></nav>

  <div class="grid">
    <section class="card s7">
      <h2>Active Target & Rocket Mission Briefing</h2>
      <div id="missionSummary" class="muted"></div>
      <div class="kv">
        <div class="box"><small>Rocket Archetype</small><b id="rocketId">QW-V6-R1</b></div>
        <div class="box"><small>V6 Forbes Batch Receipt</small><b id="batchId">QW-V6-MFGR-R1-20261212-001</b></div>
        <div class="box"><small>Landing Zone & Sky Node</small><b id="lzNode">LZ-R1-A · sky-planet-QW-V6-R1</b></div>
        <div class="box"><small>NPC Pilots & Guardrail</small><b id="pilotGuard">PILOT-01..04 · FIN-RES-V6 Read-Only</b></div>
      </div>
      <div class="row">
        <button class="btn" id="roofBtn" type="button">Roof: OPEN</button>
        <button class="btn gold" id="verdictBtn" type="button">Toggle Landing Verdict</button>
        <span class="status-chip" id="verdictChip">SAFE_TO_LAND</span>
      </div>
    </section>

    <section class="card s5">
      <h2>V6 Convertible Iron Two-Seater Telemetry</h2>
      <label for="vehSelect">Select V6 Iron Model (15 Units = 30 Players)</label>
      <select id="vehSelect" style="width:100%;padding:8px 10px;border-radius:10px;background:#0c1422;border:1px solid var(--line);margin-top:4px"></select>

      <label for="rpmRange">V6 Engine RPM: <strong id="rpmVal">3200</strong> RPM (800–7,500)</label>
      <input id="rpmRange" type="range" min="800" max="7500" step="50" value="3200">

      <label for="thermRange">Iron Block Thermal Load: <strong id="thermVal">64</strong>% (20–100% · Hold @ &gt;85%)</label>
      <input id="thermRange" type="range" min="20" max="100" step="1" value="64">

      <div class="row" style="justify-content:space-between;margin-top:12px">
        <span class="status-chip" id="thermChip">NOMINAL</span>
        <span class="muted" id="pairInfo">Pair: V-01 (P-01 + P-02)</span>
      </div>
    </section>

    <section class="card s12">
      <h2>Rockets Quantum Cabin Roster (Zero-PII P-01..P-30)</h2>
      <div class="muted">Paired across 15 two-seater units on active simulation target <strong id="rosterTarget">Proxima Centauri b</strong>.</div>
      <div class="seats" id="seatGrid"></div>
    </section>
  </div>
</div>

<script>
const TARGETS = [
  { id:"proxima", name:"Proxima Centauri b", rocket:"QW-V6-R1", batch:"QW-V6-MFGR-R1-20261212-001", lz:"LZ-R1-A", sky:"sky-planet-QW-V6-R1", pilots:"PILOT-01..04", ref:"~0.0485 AU · ~11.18 d · ~234 K (-39 °C) simulation benchmark." },
  { id:"lhs1140", name:"LHS 1140 b", rocket:"QW-V6-R2", batch:"QW-V6-MFGR-R2-20261212-002", lz:"LZ-R2-B", sky:"sky-planet-QW-V6-R2", pilots:"PILOT-05..08", ref:"~0.0946 AU · ~24.74 d · ~226 K (-47 °C) cryo-thermal simulation benchmark." },
  { id:"kepler452", name:"Kepler-452b", rocket:"QW-V6-R3", batch:"QW-V6-MFGR-R3-20261212-003", lz:"LZ-R3-C", sky:"sky-planet-QW-V6-R3", pilots:"PILOT-09..12", ref:"~1.046 AU · ~384.8 d · ~265 K (-8 °C) solar/energy simulation benchmark." },
  { id:"gj3378", name:"GJ 3378 b", rocket:"QW-V6-R4", batch:"QW-V6-MFGR-R4-20261212-004", lz:"LZ-R4-D", sky:"sky-planet-QW-V6-R4", pilots:"PILOT-13..16", ref:"~0.09673 AU · ~21.5 d · super-Earth fault-hold simulation benchmark." },
  { id:"moon", name:"Moon (Spline Ref)", rocket:"QW-V6-R1", batch:"QW-V6-MFGR-R1-20261212-001", lz:"LUNAR-PAD-01", sky:"sky-spline-MOON", pilots:"PILOT-01..04", ref:"Nearby lunar spline & landing-pad reference profile." },
  { id:"mars", name:"Mars (Spline Ref)", rocket:"QW-V6-R2", batch:"QW-V6-MFGR-R2-20261212-002", lz:"MARS-PAD-02", sky:"sky-spline-MARS", pilots:"PILOT-05..08", ref:"Nearby Martian slope & thermal-trim spline reference profile." },
  { id:"venus", name:"Venus (Spline Ref)", rocket:"QW-V6-R3", batch:"QW-V6-MFGR-R3-20261212-003", lz:"VENUS-REF-03", sky:"sky-spline-VENUS", pilots:"PILOT-09..12", ref:"High-altitude & solar-bus reference spline profile." }
];
const VEHICLES = [
  { model:"IronV6-Apex", bay:"V6F-AIRFRAME-R1", unit:"V-01", pair:"P-01 + P-02" },
  { model:"IronV6-Cryo", bay:"V6F-AVIONICS-6DOF", unit:"V-05", pair:"P-09 + P-10" },
  { model:"IronV6-Solar", bay:"V6F-CEB-8MPA", unit:"V-09", pair:"P-17 + P-18" },
  { model:"IronV6-Pulse", bay:"V6F-AVIONICS-6DOF", unit:"V-13", pair:"P-25 + P-26" }
];
let activeTarget = TARGETS[0], roofOpen = true, safeLand = true;

const targetBar = document.getElementById("targetBar");
const vehSelect = document.getElementById("vehSelect");
VEHICLES.forEach((v, i) => {
  const opt = document.createElement("option");
  opt.value = i; opt.textContent = `${v.model} (${v.bay})`;
  vehSelect.appendChild(opt);
});

function renderTargets(){
  targetBar.innerHTML = "";
  TARGETS.forEach(t => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "tbtn" + (t.id === activeTarget.id ? " active" : "");
    b.textContent = t.name;
    b.onclick = () => { activeTarget = t; renderAll(); };
    targetBar.appendChild(b);
  });
}

function renderSeats(){
  const grid = document.getElementById("seatGrid");
  grid.innerHTML = "";
  for(let i = 1; i <= 30; i++){
    const code = `P-${String(i).padStart(2,"0")}`;
    const unit = `V-${String(Math.ceil(i/2)).padStart(2,"0")}`;
    const d = document.createElement("div");
    d.className = "seat";
    d.innerHTML = `<strong>${code}</strong><br><span class="muted">${unit}</span>`;
    grid.appendChild(d);
  }
}

function renderThermal(){
  const rpm = Number(document.getElementById("rpmRange").value);
  const therm = Number(document.getElementById("thermRange").value);
  const v = VEHICLES[Number(vehSelect.value)];
  document.getElementById("rpmVal").textContent = rpm;
  document.getElementById("thermVal").textContent = therm;
  document.getElementById("pairInfo").textContent = `Pair: ${v.unit} (${v.pair})`;
  const chip = document.getElementById("thermChip");
  if(therm > 85
     
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#09111f">
<title>QUEBEC WORLD V6 | Step 3 NPC Dispatch & Gateway Prototype</title>
<style>
:root{--bg:#09111f;--panel:#111d32;--sub:#162540;--line:#263957;--text:#eef4ff;--muted:#9cb0cc;--sky:#38bdf8;--emerald:#34d399;--gold:#eab308}
*{box-sizing:border-box}body{margin:0;background:radial-gradient(circle at 80% 0%,#1a3052 0,transparent 45%),var(--bg);color:var(--text);font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
button,select,input,textarea{font:inherit;color:inherit}button{cursor:pointer}.wrap{max-width:1100px;margin:auto;padding:18px 18px 48px}
.top{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;border-bottom:1px solid var(--line);padding-bottom:14px;margin-bottom:16px}
.top h1{margin:0;font-size:21px}.badge{font-size:11px;font-family:monospace;padding:4px 10px;border-radius:999px;border:1px solid rgba(56,189,248,.35);background:rgba(56,189,248,.12);color:#bae6fd}
.bar{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin:12px 0;font-size:12px;color:var(--muted)}
.btn{border:1px solid var(--line);background:var(--sub);border-radius:10px;padding:7px 11px;font-size:12px}
.btn.sky{border-color:rgba(56,189,248,.4);background:rgba(56,189,248,.18);color:#e0f2fe;font-weight:600}
.btn.em{border-color:rgba(52,211,153,.45);background:rgba(52,211,153,.2);color:#d1fae5;font-weight:600}
.npc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px;margin-bottom:14px}
.npc-card{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:6px}
.npc-card.active{border-color:var(--sky);box-shadow:0 0 0 1px rgba(56,189,248,.35)}
.npc-top{display:flex;justify-content:space-between;align-items:center;gap:8px;font-weight:700;font-size:13px}
.card,.subcard{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:14px}
.subcard{background:var(--sub);border-radius:12px;margin-top:12px}
.cols4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-top:10px}
.split{display:grid;grid-template-columns:repeat(12,1fr);gap:12px;margin-top:14px}
.c5{grid-column:span 5}.c7{grid-column:span 7}
label{display:block;font-size:11px;color:var(--muted);margin-bottom:4px}
select,input[type=text],textarea{width:100%;padding:8px 10px;border-radius:10px;background:#0c1627;border:1px solid var(--line);font-size:12px}
.log{max-height:220px;overflow:auto;display:flex;flex-direction:column;gap:8px;margin-top:8px}
.msg{border:1px solid var(--line);background:#0c1627;border-radius:10px;padding:8px 10px;font-size:12px}
.status{margin-top:12px;font-size:12px;color:var(--muted)}
@media(max-width:860px){.cols4{grid-template-columns:repeat(2,minmax(0,1fr))}.c5,.c7{grid-column:1/-1}}
</style>
</head>
<body>
<div class="wrap">
  <header class="top">
    <div>
      <h1>NPC Dispatch & Job Allocation (Demo)</h1>
      <div style="font-size:12px;color:var(--muted)">Allocate jobs to a single NPC or in bulk, chat directly or broadcast, and test local gateway (<code style="font-family:monospace">127.0.0.1:8787</code>) payload envelopes.</div>
    </div>
    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
      <span class="badge">127.0.0.1:8787 · Sim Ready</span>
      <button id="npc-reconnect-gw" class="btn" type="button">Sync 8787 Gateway</button>
      <span style="font-size:12px;color:var(--muted)">Pool: <strong id="npc-count-readout" style="font-family:monospace">6</strong></span>
      <button id="npc-add-btn" class="btn" type="button">+6 NPCs</button>
    </div>
  </header>

  <div class="bar">
    <span>Click a card to focus for chat/single job, or check boxes for bulk job allocation: <strong id="npc-bulk-count" style="font-family:monospace;color:#6ee7b7">0 selected</strong></span>
    <span style="display:flex;gap:8px">
      <button id="npc-select-all-btn" class="btn" type="button">Select All</button>
      <button id="npc-clear-sel-btn" class="btn" type="button">Clear Bulk</button>
    </span>
  </div>

  <div id="npc-list" class="npc-grid"></div>

  <section class="subcard">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
      <strong style="font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#6ee7b7">Job Allocation (Single NPC or Bulk Multi-NPC)</strong>
      <span id="npc-job-target-label" style="font-size:11px;font-family:monospace;color:#7dd3fc">Single Target: NPC-101 · Bulk Checked: 0</span>
    </div>
    <div class="cols4">
      <div>
        <label for="npc-job-preset">Job / Role</label>
        <select id="npc-job-preset">
          <option>Sandton Concierge</option>
          <option>Structural Inspector</option>
          <option>Fleet Dispatcher</option>
          <option>Atrium Steward</option>
          <option>Facade & Glass Tech</option>
          <option>Security Patrol Lead</option>
          <option>Telemetry Specialist</option>
        </select>
      </div>
      <div>
        <label for="npc-job-custom">Custom Job Override (Optional)</label>
        <input id="npc-job-custom" type="text" placeholder="e.g., Skydeck VIP Guide">
      </div>
      <div>
        <label for="npc-job-zone">Assigned Zone</label>
        <select id="npc-job-zone">
          <option>Ground Atrium</option>
          <option>Sky Penthouse</option>
          <option>Ops Deck</option>
          <option>Harbor Plaza</option>
          <option>Tower Core</option>
          <option>Glass Command</option>
        </select>
      </div>
      <div>
        <label for="npc-job-state">Duty State</label>
        <select id="npc-job-state">
          <option>Routing</option>
          <option>Inspecting</option>
          <option>Monitoring</option>
          <option>Patrolling</option>
          <option>Streaming</option>
        </select>
      </div>
    </div>
    <div class="bar" style="margin-bottom:0">
      <span style="font-size:11px">Local state key: <code style="font-family:monospace">qbc_v6_city_foundation_005</code> · Emits <code style="font-family:monospace">npc.job_assigned</code> / <code style="font-family:monospace">npc.job_bulk_assigned</code></span>
      <span style="display:flex;gap:8px;flex-wrap:wrap">
        <button id="npc-assign-job-btn" class="btn sky" type="button">Assign Selected NPC</button>
        <button id="npc-assign-bulk-btn" class="btn em" type="button">Bulk Assign Checked</button>
      </span>
    </div>
  </section>

  <div class="split">
    <section class="card c5">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <strong style="font-size:12px;text-transform:uppercase;color:#7dd3fc">Chat & Dispatch Message</strong>
        <span id="npc-selected-badge" style="font-size:11px;font-family:monospace;color:#7dd3fc">NPC-101</span>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px">
        <div>
          <label for="npc-target-select">Recipient</label>
          <select id="npc-target-select"></select>
        </div>
        <div>
          <label for="npc-state-select">Update Route State</label>
          <select id="npc-state-select">
            <option>Routing</option><option>Inspecting</option><option>Monitoring</option>
            <option>Walking</option><option>Patrolling</option><option>Streaming</option>
          </select>
        </div>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">
        <button type="button" class="btn npc-quick-btn" data-quick-msg="Hold position at Sandton Atrium concourse and report status.">Atrium Hold</button>
        <button type="button" class="btn npc-quick-btn" data-quick-msg="Proceed to Sky Penthouse west glass perimeter for inspection.">Penthouse Sweep</button>
        <button type="button" class="btn npc-quick-btn" data-quick-msg="All units: Sandton Rush telemetry sync confirmed.">Sync Ping</button>
      </div>
      <div style="margin-top:8px">
        <label for="npc-message-input">Chat / Directive Message</label>
        <textarea id="npc-message-input" rows="2" placeholder="Write a chat message or directive..."></textarea>
      </div>
      <div style="display:flex;gap:14px;flex-wrap:wrap;margin:8px 0;font-size:11px;color:var(--muted)">
        <label style="display:inline-flex;align-items:center;gap:5px;margin:0"><input id="npc-autoreply-toggle" type="checkbox" checked> Simulated NPC auto-reply</label>
        <label style="display:inline-flex;align-items:center;gap:5px;margin:0"><input id="npc-chime-toggle" type="checkbox" checked> Audio chime</label>
      </div>
      <div style="display:flex;gap:8px">
        <button id="npc-send-btn" class="btn sky" style="flex:1" type="button">Send Chat Message</button>
        <button id="npc-broadcast-btn" class="btn" type="button">Broadcast All</button>
      </div>
    </section>

    <section class="card c7">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <strong style="font-size:12px;text-transform:uppercase;color:#7dd3fc">Dispatch & Telemetry Thread</strong>
        <button id="npc-clear-log-btn" class="btn" type="button">Clear Thread</button>
      </div>
      <div id="npc-log" class="log"></div>
    </section>
  </div>

  <div class="status" id="npc-status">Ready · Local simulation mode (no external network required).</div>
</div>

<script>
const ROLES = ["Sandton Concierge","Structural Inspector","Fleet Dispatcher","Atrium Steward","Facade & Glass Tech","Security Patrol Lead","Telemetry Specialist"];
const ZONES = ["Ground Atrium","Sky Penthouse","Ops Deck","Harbor Plaza","Tower Core","Glass Command"];
const STATES = ["Routing","Inspecting","Monitoring","Patrolling","Streaming"];
const STORAGE_KEY = "qbc_v6_city_foundation_005_step3";

let state = {
  selectedId: "NPC-101",
  bulkIds: [],
  npcs: Array.from({length:6}, (_,i)=>({
    id:`NPC-${101+i}`, name:`Unit ${101+i}`, role:ROLES[i%ROLES.length], zone:ZONES[i%ZONES.length], state:STATES[i%STATES.length]
  })),
  messages: [{ id:"INIT-1", ts:new Date().toTimeString().slice(0,8), from:"System", to:"All Units", text:"Step 3 NPC Dispatch sandbox initialized." }]
};

try{ const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)); if(saved?.npcs?.length) state = saved; }catch(_){}

function save(){ try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }catch(_){} }
function setStatus(msg){ document.getElementById("npc-status").textContent = msg; }
function chime(f1=540,f2=760){
  if(!document.getElementById("npc-chime-toggle").checked) return;
  try{
    const ctx = new (window.AudioContext||window.webkitAudioContext)();
    const o = ctx.createOscillator(); const g = ctx.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(f1, ctx.currentTime); o.frequency.exponentialRampToValueAtTime(f2, ctx.currentTime+.12);
    g.gain.setValueAtTime(.04, ctx.currentTime); g.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime+.14);
    o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime+.15);
  }catch(_){}
}
function activeNpc(){ return state.npcs.find(n=>n.id===state.selectedId) || state.npcs[0]; }

function render(){
  const cur = activeNpc();
  state.selectedId = cur.id;
  document.getElementById("npc-count-readout").
    <!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#08101d">
<title>QUEBEC WORLD V6 | Step 4 Live Supply-Stage Progress Prototype</title>
<style>
:root{--bg:#08101d;--panel:#101c31;--sub:#152540;--line:#253a5b;--text:#eef4ff;--muted:#9cb0cc;--sky:#38bdf8;--emerald:#34d399;--gold:#eab308}
*{box-sizing:border-box}body{margin:0;background:radial-gradient(circle at 80% 0%,#1a3256 0,transparent 45%),var(--bg);color:var(--text);font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
button{font:inherit;color:inherit;cursor:pointer}.wrap{max-width:1100px;margin:auto;padding:18px 18px 48px}
.top{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;border-bottom:1px solid var(--line);padding-bottom:14px;margin-bottom:16px}
.top h1{margin:0;font-size:21px}.pill{font-size:11px;font-family:monospace;padding:5px 10px;border-radius:999px;border:1px solid var(--line);background:#0c1627;color:#bae6fd}
.stations{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-bottom:14px}
.st{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:12px}
.st.active{border-color:var(--emerald);box-shadow:0 0 0 1px rgba(52,211,153,.3)}
.st small{display:block;font-family:monospace;color:var(--sky);font-size:11px}.st strong{display:block;font-size:14px;margin:2px 0}.st span{font-size:12px;color:var(--muted)}
.card{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:16px;margin-bottom:14px}
.prog-head{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;font-family:monospace;font-size:12px}
.bar-track{height:12px;border-radius:999px;background:#091220;border:1px solid var(--line);overflow:hidden;margin:10px 0 12px}
.bar-fill{height:100%;width:25%;background:linear-gradient(90deg,var(--sky),var(--emerald));transition:width .25s ease}
.stages{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:10px}
.stage{border:1px solid var(--line);background:var(--sub);border-radius:10px;padding:8px 10px;font-size:12px}
.stage.done{border-color:rgba(52,211,153,.45);background:rgba(52,211,153,.1)}
.stage.curr{border-color:var(--sky);background:rgba(56,189,248,.14);font-weight:700}
.canvas-box{position:relative;height:250px;border-radius:14px;overflow:hidden;border:1px solid var(--line);background:#070e1a}
canvas{width:100%;height:100%;display:block}
.controls{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:12px}
.btn{border:1px solid var(--line);background:var(--sub);border-radius:10px;padding:8px 13px;font-size:12px}
.btn.em{border-color:rgba(52,211,153,.5);background:rgba(52,211,153,.2);color:#d1fae5;font-weight:700}
.btn.sky{border-color:rgba(56,189,248,.5);background:rgba(56,189,248,.18);color:#e0f2fe;font-weight:600}
.meta{margin-top:10px;font-size:12px;color:var(--muted);font-family:monospace}
@media(max-width:820px){.stations,.stages{grid-template-columns:repeat(2,minmax(0,1fr))}}
</style>
</head>
<body>
<div class="wrap">
  <header class="top">
    <div>
      <h1>Supply Chain Stations · QBC_INTERNAL_DEMO</h1>
      <div style="font-size:12px;color:var(--muted)">3D Supply Chain + Live Progress Bar Ready · settlement_disabled: true · zar_commercial_separated: true · Manual GitHub Commit Only</div>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <span class="pill">Latest Receipt: QW-V6-MFGR-READY</span>
      <span class="pill" id="rigReadout">Rigs: 2 · Cycles: 0</span>
    </div>
  </header>

  <section class="stations" id="stationGrid"></section>

  <section class="card">
    <div class="prog-head">
      <span id="pctLabel" style="color:#6ee7b7;font-weight:700">25% · STAGE 1/4</span>
      <span id="stepLabel">Active Step: 1. BAT → TLS (battery_cells)</span>
      <span id="cycleLabel">Cycles Completed: 0 · Rigs: 2</span>
    </div>
    <div class="bar-track"><div class="bar-fill" id="barFill"></div></div>

    <div class="stages" id="stageList"></div>

    <div class="canvas-box" style="margin-top:12px">
      <canvas id="sceneCanvas"></canvas>
    </div>

    <div class="controls">
      <button class="btn em" id="stepBtn" type="button">Step Exchange (+1)</button>
      <button class="btn sky" id="cycleBtn" type="button">Run 4-Stage Cycle</button>
      <button class="btn" id="resetCamBtn" type="button">Reset Camera</button>
      <span style="font-size:12px;color:var(--muted);margin-left:auto">WASD / Arrows move rig · Step Exchange advances progress bar & animated supply packet</span>
    </div>
    <div class="meta" id="statusLine">Ready — Live supply-stage progress bar wired into scene.</div>
  </section>
</div>

<script>
const STATIONS = [
  { code:"01-BATRD12", line:"BAT: 24 bat · 120,000 QBC", x:0.14, y:0.56 },
  { code:"02-TLSRD14", line:"TLS: 20 tls · 120,000 QBC", x:0.38, y:0.34 },
  { code:"03-PRTRD11", line:"PRT: 32 prt · 140,000 QBC", x:0.62, y:0.62 },
  { code:"04-ASMRD16", line:"ASM: 2 rigs · 180,000 QBC", x:0.86, y:0.40 }
];
const STAGES = [
  { step:1, label:"1. BAT → TLS", detail:"battery_cells", from:0, to:1 },
  { step:2, label:"2. TLS → PRT", detail:"thermal_lattice_sets", from:1, to:2 },
  { step:3, label:"3. PRT → ASM", detail:"power_rail_trays", from:2, to:3 },
  { step:4, label:"4. ASM MINT", detail:"qbc_internal_demo_batch", from:3, to:3 }
];

let stageIdx = 0, cycles = 0, rigs = 2, packetT = 0, camOffset = { x:0, y:0 }, rigPos = { x:0.14, y:0.56 };
const keys = {};

const stationGrid = document.getElementById("stationGrid");
const stageList = document.getElementById("stageList");
const canvas = document.getElementById("sceneCanvas");
const ctx = canvas.getContext("2d");

function renderStations(){
  const curStage = STAGES[stageIdx];
  stationGrid.innerHTML = STATIONS.map((s,i)=>{
    const active = i===curStage.from || i===curStage.to;
    return `<div class="st ${active?"active":""}"><small>${s.code}</small><strong>${s.code.slice(3)}</strong><span>${s.line}</span></div>`;
  }).join("");
}

function renderStages(){
  stageList.innerHTML = STAGES.map((st,i)=>{
    const cls = i < stageIdx ? "stage done" : i === stageIdx ? "stage curr" : "stage";
    return `<div class="${cls}">${st.label}<br><span style="font-size:11px;opacity:.8">${st.detail}</span></div>`;
  }).join("");
}

function renderProgress(){
  const st = STAGES[stageIdx];
  const pct = Math.round(((stageIdx + 1) / STAGES.length) * 100);
  document.getElementById("pctLabel").textContent = `${pct}% · STAGE ${st.step}/4`;
  document.getElementById("stepLabel").textContent = `Active Step: ${st.label} (${st.detail})`;
  document.getElementById("cycleLabel").textContent = `Cycles Completed: ${cycles} · Rigs: ${rigs}`;
  document.getElementById("rigReadout").textContent = `Rigs: ${rigs} · Cycles: ${cycles}`;
  document.getElementById("barFill").style.width = `${pct}%`;
  renderStations();
  renderStages();
}

function advanceStep(){
  packetT = 0;
  if(stageIdx < STAGES.length - 1){
    stageIdx += 1;
  }else{
    stageIdx = 0;
    cycles += 1;
  }
  const targetStation = STATIONS[STAGES[stageIdx].to];
  rigPos.x = targetStation.x;
  rigPos.y = targetStation.y;
  renderProgress();
  document.getElementById("statusLine").textContent = `Advanced to Stage ${STAGES[stageIdx].step}/4 (${STAGES[stageIdx].label}) · Cycles: ${cycles} · QW-V6-MFGR-READY`;
}

function runCycle(){
  const remaining = STAGES.length - stageIdx;
  for(let i=0;i<remaining;i++) advanceStep();
}

function resize(){
  const r = canvas.getBoundingClientRect();
  canvas.width = Math.max(1, Math.floor(r.width * devicePixelRatio));
  canvas.height = Math.max(1, Math.floor(r.height * devicePixelRatio));
}

function draw(){
  resize();
  const w = canvas.width, h = canvas.height;
  ctx.clearRect(0,0,w,h);

  // Subtle isometric-style grid
  ctx.strokeStyle = "rgba(56,189,248,0.10)";
  ctx.lineWidth = 1;
  const step = 36 * devicePixelRatio;
  for(let x=(camOffset.x%step);x<w;x+=step){ ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,h); ctx.stroke(); }
  for(let y=(camOffset.y%step);y<h;y+=step){ ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(w,y); ctx.stroke(); }

  const pts = STATIONS.map(s=>({ x:s.x*w + camOffset.x, y:s.y*h + camOffset.y, label:s.code }));
  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 2.5 * devicePixelRatio;
  ctx.setLineDash([7*devicePixelRatio, 5*devicePixelRatio]);
  ctx.beginPath();
  pts.forEach((p,i)=> i===0 ? ctx.moveTo(p.x,p.y) : ctx.lineTo(p.x,p.y));
  ctx.stroke();
  ctx.setLineDash([]);

  // Animated supply packet along current stage
  const st = STAGES[stageIdx];
  const pA = pts[st.from
    <!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<meta name="theme-color" content="#050914">
<title>Quebec World V6 (v6.0.0-demo1) — Step 5 Glass Display & 3D Sector Prototype</title>
<script src="https://cdn.tailwindcss.com"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>
:root{
  --glass-blur:18px;
  --glass-opacity:0.74;
  --glass-sheen:0.16;
  --accent-primary:#38bdf8;
  --accent-secondary:#34d399;
  --accent-warn:#fbbf24;
  --surface-bg:#050914;
  --surface-card:rgba(10,18,36,var(--glass-opacity));
  --surface-border:rgba(148,163,184,0.22);
  --text-main:#f1f5f9;
  --text-muted:#94a3b8;
}
*{box-sizing:border-box;font-family:'Inter',system-ui,-apple-system,BlinkMacSystemFont,sans-serif;}
html,body{margin:0;padding:0;min-height:100vh;background-color:var(--surface-bg);color:var(--text-main);overflow-x:hidden;}
.glass-panel{
  position:relative;
  background:var(--surface-card);
  backdrop-filter:blur(var(--glass-blur)) saturate(155%);
  -webkit-backdrop-filter:blur(var(--glass-blur)) saturate(155%);
  border:1px solid var(--surface-border);
  border-radius:1rem;
  box-shadow:0 18px 40px -12px rgba(0,0,0,0.45),inset 0 1px 0 0 rgba(255,255,255,var(--glass-sheen));
}
.live-dot{animation:pulseDot 1.8s infinite;}
@keyframes pulseDot{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.45;transform:scale(.82)}}
.tab-btn.active{background:rgba(56,189,248,.22);border-color:rgba(56,189,248,.55);color:#e0f2fe;}
.cam-preset-btn.active{background:rgba(52,211,153,.2);border-color:rgba(52,211,153,.5);color:#d1fae5;}
#scene-host{position:relative;width:100%;height:340px;border-radius:.85rem;overflow:hidden;border:1px solid rgba(148,163,184,.2);background:#040811;}
#scene-host canvas{width:100%;height:100%;display:block;}
</style>
</head>
<body>
<!-- Command Palette Modal -->
<div id="cmdk-modal" class="fixed inset-0 z-50 hidden items-start justify-center bg-black/75 p-4 pt-16">
  <div class="glass-panel w-full max-w-lg p-4">
    <div class="flex items-center justify-between gap-2 pb-3 border-b border-slate-400/20">
      <div class="flex items-center gap-2 flex-1">
        <span class="text-xs font-mono px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-400/30">⌘K</span>
        <input id="cmdk-input" type="text" placeholder="Search tabs, Finale tour, Demo Guard, Release Checklist, NPCs, Fleet..." class="w-full bg-transparent text-sm outline-none placeholder:opacity-50">
      </div>
      <button id="cmdk-close" type="button" class="text-xs px-2.5 py-1.5 rounded-lg border border-slate-400/25 hover:bg-white/10">ESC</button>
    </div>
    <div id="cmdk-results" class="mt-3 max-h-72 overflow-y-auto space-y-1.5 pr-1"></div>
  </div>
</div>

<!-- Main Shell Container -->
<div class="mx-auto max-w-[1520px] px-3 py-3 sm:px-5 sm:py-4 space-y-3 sm:space-y-4">
  <header class="glass-panel px-3.5 py-3 sm:px-5 sm:py-3.5 space-y-3">
    <div class="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
      <div class="flex flex-wrap items-center gap-2.5">
        <span class="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/20 border border-sky-400/40 text-sky-300 font-extrabold text-sm">Q6</span>
        <div>
          <div class="flex flex-wrap items-center gap-2">
            <h1 class="text-sm sm:text-base font-extrabold tracking-tight">Quebec World V6</h1>
            <span class="text-[11px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/35 font-semibold">v6.0.0-demo1</span>
            <button id="topbar-demo-guard-btn" type="button" title="Toggle Pre-Publish Demo Mode Guard" class="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/40 hover:bg-amber-500/30 transition cursor-pointer">
              <span class="h-1.5 w-1.5 rounded-full bg-amber-300 live-dot"></span>
              <span id="topbar-guard-label">DEMO GUARD: ACTIVE</span>
            </button>
          </div>
          <p class="text-[11px] text-slate-400">Step 5 Glass Display Dashboard & 3D Sector Prototype · Manual GitHub Commit Only · QBC_INTERNAL_DEMO isolated</p>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button id="cmdk-open" type="button" class="text-xs px-3 py-1.5 rounded-xl border border-slate-400/25 bg-white/5 hover:bg-white/10">⌘K Command Palette</button>
        <nav class="flex flex-wrap items-center gap-1.5" aria-label="Workspace Tabs">
          <button type="button" data-tab-btn="viewport" class="tab-btn active px-3 py-1.5 rounded-xl text-xs font-semibold border border-transparent hover:bg-white/10">3D Sector <span class="opacity-65 font-mono text-[10px]">Alt+1</span></button>
          <button type="button" data-tab-btn="ops" class="tab-btn px-3 py-1.5 rounded-xl text-xs font-semibold border border-transparent hover:bg-white/10">Linked Ops Hub <span class="opacity-65 font-mono text-[10px]">Alt+O</span></button>
          <button type="button" data-tab-btn="finale" class="tab-btn px-3 py-1.5 rounded-xl text-xs font-semibold border border-amber-400/30 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20">Finale & Release Gate <span class="opacity-65 font-mono text-[10px]">Alt+F</span></button>
        </nav>
      </div>
    </div>
  </header>

  <div class="grid grid-cols-1 xl:grid-cols-12 gap-3 sm:gap-4 items-start">
    <section class="xl:col-span-7 glass-panel p-3.5 sm:p-4 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div class="flex items-center gap-2">
            <h2 class="text-sm font-bold">Quebec World V6 — Live 3D Sector Viewport</h2>
            <span class="text-[11px] font-mono px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-300 border border-sky-400/30" id="active-sector-badge">Sector: Old Quebec & Harbour</span>
          </div>
          <p class="text-[11px] text-slate-400">Drag to orbit · Scroll to zoom · Click any 3D hub/tower mesh for raycast selection</p>
        </div>
        <div class="flex items-center gap-1.5 text-[11px] font-mono">
          <span class="px-2 py-1 rounded-lg bg-black/30 border border-slate-400/20" id="selection-readout">Target: None</span>
          <span class="px-2 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-400/30" id="fps-readout">60 FPS</span>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-1.5">
        <span class="text-[11px] text-slate-400 mr-1">Camera Framing:</span>
        <button type="button" data-cam-preset="overview" class="cam-preset-btn active px-2.5 py-1 rounded-lg
        <!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<meta name="theme-color" content="#071523">
<title>QUEBEC BANK V6 — Johannesburg + Sandton Interior World Build 096</title>
<style>
:root{--gold:#d8b56a;--ink:#071523;--panel:rgba(7,21,35,.91);--line:rgba(216,181,106,.35);--muted:#b7c5d3}
*{box-sizing:border-box}
html,body{margin:0;width:100%;height:100%;overflow:hidden;background:#071523;color:#fff;font-family:Inter,system-ui,Arial,sans-serif}
canvas{display:block}
#hud{position:fixed;inset:0;pointer-events:none}
.top{position:absolute;top:12px;left:12px;right:12px;display:flex;justify-content:space-between;gap:10px;align-items:flex-start}
.brand,.stats,.panel,.hint{background:var(--panel);border:1px solid var(--line);border-radius:12px;backdrop-filter:blur(10px);box-shadow:0 8px 30px #0005}
.brand{padding:10px 13px}
.brand b{letter-spacing:.12em;color:var(--gold);font-size:13px}
.brand small{display:block;color:var(--muted);font-size:10px;margin-top:3px}
.stats{padding:9px 12px;display:flex;gap:12px;font-size:11px;color:var(--muted)}
.stats strong{color:#fff;display:block;font-size:14px}
.panel{position:absolute;right:12px;top:82px;width:min(290px,calc(100vw - 24px));padding:13px;pointer-events:auto}
.panel h2{font-size:14px;color:var(--gold);margin:0 0 8px}
.panel p{font-size:12px;line-height:1.45;color:var(--muted);margin:5px 0}
.panel button,.action{border:1px solid var(--line);border-radius:8px;background:#17324a;color:white;padding:9px 11px;font-weight:650;font-size:11px;cursor:pointer}
.panel button{margin:5px 4px 0 0}
.panel button.primary{background:var(--gold);color:#071523}
.hint{position:absolute;left:12px;bottom:12px;padding:9px 12px;font-size:11px;color:var(--muted);max-width:calc(100vw - 24px)}
#toast{position:absolute;top:76px;left:50%;transform:translateX(-50%);background:#102a40;border:1px solid var(--line);border-radius:9px;padding:9px 13px;font-size:12px;opacity:0;transition:opacity .2s}
#toast.show{opacity:1}
.mobile{display:none;position:absolute;left:16px;bottom:85px;pointer-events:auto;gap:7px}
.mobile button{width:47px;height:47px;border-radius:50%;border:1px solid var(--line);background:#0b2238dd;color:white;font-size:17px}
.mobile .stack{display:grid;grid-template-columns:repeat(3,47px);gap:5px}
.mobile .stack button{width:47px;height:43px;border-radius:10px}
.bottomBtns{position:absolute;right:12px;bottom:85px;display:flex;flex-direction:column;gap:7px;pointer-events:auto}
.bottomBtns button{background:#0b2238dd;border:1px solid var(--line);color:#fff;padding:10px;border-radius:9px;font-size:11px}
.tag{display:inline-block;color:var(--gold);font-size:10px;letter-spacing:.08em;margin-bottom:6px}
.bar{height:5px;background:#294156;border-radius:5px;overflow:hidden;margin:5px 0}
.bar i{display:block;height:100%;background:var(--gold);width:0}
#zoneList{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}
#zoneList span{border:1px solid #38536a;border-radius:20px;padding:4px 7px;font-size:10px;color:#cbd6df}
@media(max-width:700px){
  .stats{gap:8px}.stats div:nth-child(3){display:none}
  .panel{top:auto;bottom:12px;right:12px;width:min(245px,58vw);max-height:38vh;overflow:auto}
  .hint{bottom:12px;left:12px;max-width:37vw;font-size:10px}
  .mobile{display:flex}.bottomBtns{bottom:42vh}.brand small{max-width:135px}.top{align-items:flex-start}
}
</style>
</head>
<body>
<div id="hud">
  <div class="top">
    <div class="brand"><b>QUEBEC BANK V6</b><small>JOHANNESBURG · SANDTON INTERIOR WORLD · BUILD 096</small></div>
    <div class="stats">
      <div><strong id="level">1</strong>LEVEL</div>
      <div><strong id="xp">0</strong>XP</div>
      <div><strong id="visited">0</strong>VISITED</div>
    </div>
  </div>
  <div class="panel">
    <span class="tag">WORLD EXPLORER</span>
    <h2 id="zoneTitle">Johannesburg · Central District</h2>
    <p id="zoneDesc">Explore the first foundation district. Select highlighted buildings and zones to inspect them.</p>
    <div class="bar"><i id="xpbar"></i></div>
    <p id="progressText">0 / 100 XP to next level</p>
    <div id="zoneList"></div>
    <button class="primary" id="enterBtn" disabled>ENTER SELECTED BUILDING</button>
    <button id="exitBtn" style="display:none">EXIT BUILDING</button>
    <button id="interiorGuideBtn" style="display:none">INTERIOR CONTROLS</button>
    <button id="sandtonBtn">GO TO SANDTON</button>
    <button id="saveBtn">SAVE LOCAL PROGRESS</button>
    <button id="resetBtn">RESET DEMO</button>
    <p style="font-size:10px">Founder Control Centre: manual GitHub commit workflow · simulation guard active</p>
  </div>
  <div class="hint">WASD / arrow keys to move · Drag to look · Tap a building to inspect · Explore zones to earn XP</div>
  <div id="toast"></div>
  <div class="mobile">
    <div class="stack">
      <span></span><button data-move="forward">▲</button><span></span>
      <button data-move="left">◀</button><button data-move="back">▼</button><button data-move="right">▶</button>
    </div>
  </div>
  <div class="bottomBtns">
    <button id="homeBtn">JOZI START</button>
    <button id="mapBtn">WORLD OVERVIEW</button>
  </div>
</div>

<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js"></script>
<script>
const SAVE = "qbc_v6_city_foundation_005";
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bc4d5);
scene.fog = new THREE.Fog(0x9bc4d5, 180, 520);

const camera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, 0.1, 1200);
camera.position.set(75, 95, 115);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputEncoding = THREE.sRGBEncoding;
document.body.appendChild(renderer.domElement);

const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.target.set(0, 0, 0);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI * 0.48;
controls.minDistance = 22;
controls.maxDistance = 310;

scene.add(new THREE.HemisphereLight(0xeaf6ff, 0x526044, 2.1));
const sun = new THREE.DirectionalLight(0xffedcf, 2.2);
sun.position.set(-90, 150, 80);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -240;
sun.shadow.camera.right = 240;
sun.shadow.camera.
  <!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<meta name="theme-color" content="#071523">
<title>QUEBEC BANK V6 — Johannesburg + Sandton + QIA Airport Build 010</title>
<style>
:root{--gold:#d8b56a;--ink:#071523;--panel:rgba(7,21,35,.91);--line:rgba(216,181,106,.35);--muted:#b7c5d3}
*{box-sizing:border-box}
html,body{margin:0;width:100%;height:100%;overflow:hidden;background:#071523;color:#fff;font-family:Inter,system-ui,Arial,sans-serif}
canvas{display:block}
#hud{position:fixed;inset:0;pointer-events:none}
.top{position:absolute;top:12px;left:12px;right:12px;display:flex;justify-content:space-between;gap:10px;align-items:flex-start}
.brand,.stats,.panel,.hint{background:var(--panel);border:1px solid var(--line);border-radius:12px;backdrop-filter:blur(10px);box-shadow:0 8px 30px #0005}
.brand{padding:10px 13px}
.brand b{letter-spacing:.12em;color:var(--gold);font-size:13px}
.brand small{display:block;color:var(--muted);font-size:10px;margin-top:3px}
.stats{padding:9px 12px;display:flex;gap:12px;font-size:11px;color:var(--muted)}
.stats strong{color:#fff;display:block;font-size:14px}
.panel{position:absolute;right:12px;top:82px;width:min(295px,calc(100vw - 24px));padding:13px;pointer-events:auto}
.panel h2{font-size:14px;color:var(--gold);margin:0 0 8px}
.panel p{font-size:12px;line-height:1.45;color:var(--muted);margin:5px 0}
.panel button{border:1px solid var(--line);border-radius:8px;background:#17324a;color:white;padding:8px 10px;font-weight:650;font-size:11px;cursor:pointer;margin:5px 4px 0 0}
.panel button.primary{background:var(--gold);color:#071523}
.hint{position:absolute;left:12px;bottom:12px;padding:9px 12px;font-size:11px;color:var(--muted);max-width:calc(100vw - 24px)}
#toast{position:absolute;top:76px;left:50%;transform:translateX(-50%);background:#102a40;border:1px solid var(--line);border-radius:9px;padding:9px 13px;font-size:12px;opacity:0;transition:opacity .2s}
#toast.show{opacity:1}
.mobile{display:none;position:absolute;left:16px;bottom:85px;pointer-events:auto;gap:7px}
.mobile .stack{display:grid;grid-template-columns:repeat(3,47px);gap:5px}
.mobile .stack button{width:47px;height:43px;border-radius:10px;border:1px solid var(--line);background:#0b2238dd;color:white;font-size:17px}
.bottomBtns{position:absolute;right:12px;bottom:85px;display:flex;flex-direction:column;gap:7px;pointer-events:auto}
.bottomBtns button{background:#0b2238dd;border:1px solid var(--line);color:#fff;padding:10px;border-radius:9px;font-size:11px;cursor:pointer}
.tag{display:inline-block;color:var(--gold);font-size:10px;letter-spacing:.08em;margin-bottom:6px}
.bar{height:5px;background:#294156;border-radius:5px;overflow:hidden;margin:5px 0}
.bar i{display:block;height:100%;background:var(--gold);width:0}
#zoneList{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}
#zoneList span{border:1px solid #38536a;border-radius:20px;padding:4px 7px;font-size:10px;color:#cbd6df}
@media(max-width:700px){
  .stats{gap:8px}.stats div:nth-child(3){display:none}
  .panel{top:auto;bottom:12px;right:12px;width:min(250px,58vw);max-height:38vh;overflow:auto}
  .hint{bottom:12px;left:12px;max-width:37vw;font-size:10px}
  .mobile{display:flex}.bottomBtns{bottom:42vh}
}
</style>
</head>
<body>
<div id="hud">
  <div class="top">
    <div class="brand"><b>QUEBEC
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>QUEBEC BANK V6 — Durban 3D City Prototype (Step 8)</title>
<style>
html,body{margin:0;height:100%;overflow:hidden;background:#081521;color:#eef6ff;font-family:system-ui,-apple-system,Segoe UI,sans-serif}
#scene{position:fixed;inset:0}
#hud{position:fixed;inset:0;pointer-events:none}
.panel{pointer-events:auto;background:rgba(5,17,29,.82);backdrop-filter:blur(12px);border:1px solid rgba(155,205,230,.22);border-radius:14px;padding:12px 14px;box-shadow:0 8px 30px #0005}
.brand{position:absolute;top:12px;left:12px;max-width:min(390px,calc(100vw - 24px))}
.brand strong{letter-spacing:.08em;font-size:12px;color:#8fd5ed}
.brand h1{font-size:19px;margin:4px 0}
.brand p{font-size:12px;color:#b8c9d7;margin:0}
.zones{position:absolute;top:12px;right:12px;width:195px;display:grid;gap:7px}
.zones button,.controls button{border:1px solid #537184;background:#10283a;color:#eaf7ff;border-radius:9px;padding:9px;text-align:left;font-size:12px;cursor:pointer}
.zones button.active{background:#14536a;border-color:#7ed5ed}
.info{position:absolute;left:12px;bottom:12px;width:min(365px,calc(100vw - 24px));font-size:12px;line-height:1.45}
.info h2{font-size:15px;margin:0 0 5px}
.info p{margin:0;color:#c2d3df}
.controls{position:absolute;right:12px;bottom:12px;display:flex;gap:6px;pointer-events:auto}
.controls button{padding:10px 12px;text-align:center}
.hint{position:absolute;left:50%;bottom:18px;transform:translateX(-50%);font-size:11px;color:#c6d8e3;background:#081521aa;padding:6px 10px;border-radius:20px;white-space:nowrap}
@media(max-width:650px){
  .zones{top:auto;bottom:95px;right:10px;width:155px}
  .brand{max-width:calc(100vw - 20px)}
  .brand p{max-width:210px}
  .info{bottom:12px;width:calc(100vw - 200px);min-height:64px}
  .hint{display:none}
  .controls{right:10px;bottom:12px}
}
</style>
</head>
<body>
<div id="scene"></div>
<div id="hud">
  <div class="panel brand">
    <strong>QUEBEC BANK V6 · WORLD DEVELOPMENT</strong>
    <h1>Durban — Exterior Architecture Pass</h1>
    <p>Connected 3D city · Facades, entrances, windows, signage & roof details · v6.0.0-demo1</p>
  </div>
  <div class="panel zones" id="zones">
    <button class="active" data-zone="port">01 · Port & Harbour</button>
    <button data-zone="industry">02 · Industrial Estate</button>
    <button data-zone="central">03 · Central Business District</button>
    <button data-zone="beach">04 · Golden Mile</button>
    <button data-zone="marina">05 · Grand Marina</button>
    <button data-zone="network">06 · National Connections</button>
  </div>
  <div class="panel info">
    <h2 id="infoTitle">Port & Harbour</h2>
    <p id="infoText">Exterior pass added: port administration frontage, customs gatehouse details, container-yard structures and illuminated operational entrances. The port feeds the industrial estate and national logistics network.</p>
  </div>
  <div class="controls">
    <button id="reset">Reset view</button>
    <button id="labels">Hide labels</button>
  </div>
  <div class="hint">Drag to orbit · Pinch / scroll to zoom · Select a district to inspect</div>
</div>

<script type="module">
import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { OrbitControls } from 'https://unpkg.com/three@0.160.0/examples/jsm/controls/OrbitControls.js';

const mount = document.getElementById('scene');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9cc6d4);
scene.fog = new THREE.Fog(0x9cc6d4, 150, 340);

const camera = new THREE.PerspectiveCamera(48, innerWidth / innerHeight, 0.1, 800);
camera.position.set(105, 105, 135);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
mount.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.target.set(0, 0, 0);
controls.maxPolarAngle = Math.PI * 0.48;
controls.minDistance = 35;
controls.maxDistance = 260;

scene.add(new THREE.HemisphereLight(0xe8f7ff, 0x50606a, 2));
const sun = new THREE.DirectionalLight(0xfff2d7, 2.2);
sun.position.set(-80, 130, 70);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
scene.add(sun);

const mat = (c, r = 0.85) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
const mats = {
  land: mat(0x9baf9a),
  road: mat(0x303b43),
  line: mat(0xe7d6a0),
  water: mat(0x287d9d, 0.35),
  concrete: mat(0x9ba6a9),
  warehouse: mat(0xc4c6bc),
  roof: mat(0x65757c),
  glass: mat(0x8bb7c4, 0.25),
  sand: mat(0xe2c99b),
  green: mat(0x427a53),
  crane: mat(0xe2a23b),
  white: mat(0xe8eceb),
  red: mat(0xc75b49),
  blue: mat(0x397f9e),
  dark: mat(0x26343c)
};

function box(parent, x, y, z, w, h, d, m) {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  o.position.set(x, y + h / 2, z);
  o.castShadow = true;
  o.receiveShadow = true;
  parent.add(o);
  return o;
}

const world = new THREE.Group();
scene.add(world);

// Coastal base: ocean east, mainland west
box(world, 0, -2, 0, 220, 3, 190, mats.land);
box(world, 95, -1, -5, 70, 1, 210, mats.water);
box(world, 38, -0.2, -75, 105, 1, 45, mats.water);

// Beach strip
box(world, 42, -0.2, 35, 12, 0.6, 95, mats.sand);

// Roads and markings
function road(x, z, w, d) {
  box(world, x, 0.05, z, w, 0.25, d, mats.road);
  if (w > d) {
    for (let a = -w / 2 + 5; a < w / 2 - 3; a += 9) box(world, x + a, 0.19, z, 0.9, 0.025, 0.18, mats.line);
  } else {
    for (let a = -d / 2 + 5; a < d / 2 - 3; a += 9) box(world, x, 0.19, z + a, 0.18, 0.025, 0.9, mats.line);
  }
}
road(-18, 8, 18, 150);
road(8, -18, 120, 13);
road(5, 42, 120, 10);
road(-45, -12, 10, 90);
road(28, -55, 100, 9);

// 01 Port terminal north-east
const port = new THREE.Group();
world.add(port);
for (let i = 0; i < 5
     <!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
<meta name="theme-color" content="#060b16" />
<title>Quebec World V6 — Step 9 Smart TV & Multi-Transport Stereo (v6.44.0)</title>
<script src="https://cdn.tailwindcss.com"></script>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
<style>
* {
  box-sizing: border-box;
  user-select: none;
  -webkit-user-select: none;
}
html, body {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
  background-color: #060b16;
  color: #f8fafc;
}
#canvas-container {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
}
canvas {
  display: block;
  width: 100%;
  height: 100%;
  cursor: grab;
}
canvas:active {
  cursor: grabbing;
}
.custom-scroll::-webkit-scrollbar { width: 6px; }
.custom-scroll::-webkit-scrollbar-track { background: rgba(15, 23, 42, 0.55); border-radius: 9999px; }
.custom-scroll::-webkit-scrollbar-thumb { background: rgba(148, 163, 184, 0.35); border-radius: 9999px; }
input[type="range"] { accent-color: #38bdf8; }
</style>
</head>
<body>
<div id="canvas-container"></div>

<video id="tv-video-el" class="hidden" playsinline crossorigin="anonymous" loop></video>
<audio id="music-audio-el" class="hidden" crossorigin="anonymous"></audio>

<!-- Top HUD Bar -->
<div class="pointer-events-none fixed top-0 left-0 right-0 z-20 p-2.5 sm:p-4 flex flex-wrap items-start justify-between gap-2">
  <div class="pointer-events-auto bg-slate-950/85 backdrop-blur-md border border-white/10 rounded-2xl px-3.5 py-2.5 shadow-xl max-w-full">
    <div class="flex items-center gap-2 flex-wrap">
      <span id="mode-dot" class="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]"></span>
      <span id="mode-label" class="text-xs sm:text-sm font-bold tracking-wide uppercase text-white">Walking</span>
      <span id="stereo-zone-pill" class="text-[11px] px-2 py-0.5 rounded-full bg-fuchsia-500/20 border border-fuchsia-400/35 text-fuchsia-200 font-mono">
        Stereo: Apartment Speaker
      </span>
      <span id="cam-label" class="text-[11px] px-2 py-0.5 rounded-full bg-white/10 text-slate-300 font-medium">
        Apt / TV Cam
      </span>
    </div>
    <div id="telemetry-text" class="mt-1 text-[11px] sm:text-xs text-slate-300 font-mono flex flex-wrap gap-x-3 gap-y-0.5">
      <span>SPD: 0.0 m/s</span>
      <span>ALT: 2.3 m</span>
      <span>TV: ON (CH 1)</span>
    </div>
    <div class="mt-2 pt-2 border-t border-white/10 flex flex-wrap items-center gap-1.5">
      <button data-quick-mode="walk" type="button" class="quick-mode-btn px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-sky-400 text-slate-950 shadow transition cursor-pointer">Walk</button>
      <button data-quick-mode="car" type="button" class="quick-mode-btn px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white/10 border border-white/10 text-slate-200 hover:bg-white/20 transition cursor-pointer">Car</button>
      <button data-quick-mode="boat" type="button" class="quick-mode-btn px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white/10 border border-white/10 text-slate-200 hover:bg-white/20 transition cursor-pointer">Boat</button>
      <button data-quick-mode="plane" type="button" class="quick-mode-btn px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white/10 border border-white/10 text-slate-200 hover:bg-white/20 transition cursor-pointer">Plane</button>
    </div>
  </div>

  <!-- Camera Focus Presets & Media Deck Toggle -->
  <div class="pointer-events-auto flex flex-wrap items-center gap-1.5 sm:gap-2">
    <button data-cam-preset="tv" type="button" class="cam-preset-btn px-2.5 py-2 rounded-xl bg-slate-950/85 hover:bg-slate-900 border border-fuchsia-400/40 text-[11px] font-semibold text-fuchsia-200 shadow-lg transition cursor-pointer">Apt / TV</button>
    <button data-cam-preset="overview" type="button" class="cam-preset-btn px-2.5 py-2 rounded-xl bg-slate-950/85 hover:bg-slate-900 border border-white/10 text-[11px] font-semibold text-slate-200 shadow-lg transition cursor-pointer">Overview</button>
    <button data-cam-preset="car" type="button" class="cam-preset-btn px-2.5 py-2 rounded-xl bg-slate-950/85 hover:bg-slate-900 border border-white/10 text-[11px] font-semibold text-emerald-200 shadow-lg transition cursor-pointer">Car</button>
    <button data-cam-preset="boat" type="button" class="cam-preset-btn px-2.5 py-2 rounded-xl bg-slate-950/85 hover:bg-slate-900 border border-white/10 text-[11px] font-semibold text-sky-200 shadow-lg transition cursor-pointer">Boat</button>
    <button data-cam-preset="plane" type="button" class="cam-preset-btn px-2.5 py-2 rounded-xl bg-slate-950/85 hover:bg-slate-900 border border-white/10 text-[11px] font-semibold text-amber-200 shadow-lg transition cursor-pointer">Plane</button>
    <button id="btn-reset-world" type="button" class="px-2.5 py-2 rounded-xl bg-slate-950/85 hover:bg-slate-900 border border-white/10 text-[11px] font-semibold text-slate-200 shadow-lg transition cursor-pointer">Reset</button>
    <button id="btn-toggle-media" type="button" class="px-3 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 active:scale-95 text-xs font-bold text-slate-950 shadow-lg transition cursor-pointer">Smart TV & Stereo [M]</button>
  </div>
</div>

<!-- Toast & Proximity Prompt -->
<div class="pointer-events-none fixed bottom-24
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#070e1a">
<title>QUEBEC WORLD V6 | Step 10 — 54-Island Archipelago, 5 Stores & QR Pass</title>
<style>
:root{--bg:#070e1a;--panel:#0f1b2f;--sub:#152540;--line:#253a5d;--text:#eef4ff;--muted:#9cb0cc;--sky:#38bdf8;--emerald:#34d399;--gold:#eab308;--rose:#fb7185}
*{box-sizing:border-box}body{margin:0;background:radial-gradient(circle at 85% -5%,#193054 0,transparent 42%),var(--bg);color:var(--text);font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
button,select,input{font:inherit;color:inherit}button{cursor:pointer}.wrap{max-width:1180px;margin:auto;padding:18px 18px 54px}
.banner{border:1px solid rgba(56,189,248,.35);background:rgba(56,189,248,.1);color:#bae6fd;border-radius:12px;padding:9px 13px;font-size:12px;margin-bottom:16px}
.top{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;border-bottom:1px solid var(--line);padding-bottom:14px;margin-bottom:16px}
.top h1{margin:0;font-size:21px}.pill{font-size:11px;font-family:monospace;padding:5px 10px;border-radius:999px;border:1px solid var(--line);background:#0b1526;color:#cbd5e1}
.grid{display:grid;grid-template-columns:repeat(12,1fr);gap:14px}.card{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:16px;min-width:0}
.s7{grid-column:span 7}.s5{grid-column:span 5}.s12{grid-column:1/-1}
.card h2{margin:0 0 8px;font-size:15px}
.isl-grid{display:grid;grid-template-columns:repeat(9,minmax(0,1fr));gap:6px;margin-top:10px}
.isl{border:1px solid var(--line);background:var(--sub);border-radius:8px;padding:6px 4px;text-align:center;font-family:monospace;font-size:11px}
.isl.active{background:rgba(56,189,248,.22);border-color:var(--sky);color:#e0f2fe;font-weight:700}
.isl.unlocked{border-color:rgba(52,211,153,.45);color:#a7f3d0}
.stores{display:grid;grid-template-columns:repeat(auto-fill,minmax(195px,1fr));gap:10px;margin-top:10px}
.store{border:1px solid var(--line);background:var(--sub);border-radius:12px;padding:11px;display:flex;flex-direction:column;gap:5px}
.store.selected{border-color:var(--gold);box-shadow:0 0 0 1px rgba(234,179,8,.35)}
.store small{font-family:monospace;color:var(--sky);font-size:10px}.store strong{font-size:13px}.store span{font-size:11px;color:var(--muted)}
.btn{border:1px solid var(--line);background:var(--sub);border-radius:10px;padding:7px 11px;font-size:12px}
.btn.sky{border-color:rgba(56,189,248,.45);background:rgba(56,189,248,.18);color:#e0f2fe;font-weight:600}
.btn.em{border-color:rgba(52,211,153,.45);background:rgba(52,211,153,.2);color:#d1fae5;font-weight:700}
.btn.gold{border-color:rgba(234,179,8,.5);background:rgba(234,179,8,.2);color:#fef08a;font-weight:700}
.qr-box{display:flex;gap:14px;align-items:center;flex-wrap:wrap;background:#091221;border:1px solid var(--line);border-radius:14px;padding:12px;margin-top:10px}
.qr-canvas{border-radius:10px;border:2px solid rgba(56,189,248,.35);background:#fff}
.row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px}
.status{margin-top:12px;font-size:12px;color:var(--muted);font-family:monospace}
@media(max-width:860px){.s7,.s5{grid-column:1/-1}.isl-grid{grid-template-columns:repeat(6,minmax(0,1fr))}}
</style>
</head>
<body>
<div class="wrap">
  <div class="banner">v6.0.0-demo1 · Simulation Guard Active · Zero-PII Sandbox · Non-Settlement (QBC Internal Demo Only) · Manual GitHub Commit Workflow</div>
  <header class="top">
    <div>
      <h1>54-Island Archipelago, 5 Stores & Master QR Pass</h1>
      <div style="font-size:12px;color:var(--muted)">Step 10 Prototype · Island Sector Selector (ISL-01..ISL-54), 5 Themed Stores & Offline/LAN Session QR</div>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <span class="pill" id="islCountPill">Active: ISL-01</span>
      <span class="pill" id="bagPill">Demo Bag: 0 QBC</span>
    </div>
  </header>

  <div class="grid">
    <section class="card s7">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
        <h2 style="margin:0">54-Island Archipelago Matrix (ISL-01..ISL-54)</h2>
        <div style="display:flex;gap:6px">
          <button class="btn" id="prevIslBtn" type="button">◀ Prev</button>
          <button class="btn" id="nextIslBtn" type="button">Next ▶</button>
        </div>
      </div>
      <div style="font-size:12px;color:var(--muted);margin-top:4px" id="islDetail">ISL-01 · Harbour Gateway Atoll · Sector A · Status: Active</div>
      <div class="isl-grid" id="islandGrid"></div>
    </section>

    <section class="card s5">
      <h2>V6 World Master QR Session Pass</h2>
      <div style="font-size:12px;color:var(--muted)">Zero-third-party-app local session code for mobile, tablet, laptop, Smart TV & console.</div>
      <div class="row" style="margin-top:8px">
        <select id="deviceSelect" style="flex:1;padding:7px 9px;border-radius:10px;background:#091221;border:1px solid var(--line);font-size:12px">
          <option value="MOBILE">Mobile Browser</option>
          <option value="SMART_TV">Smart TV Browser</option>
          <option value="LAPTOP">Laptop / Desktop</option>
          <option value="TABLET">Tablet</option>
          <option value="CONSOLE">Gaming Console</option>
        </select>
        <button class="btn sky" id="genQrBtn" type="button">Issue Pass</button>
      </div>
      <div class="qr-box">
        <canvas id="qrCanvas" class="qr-canvas" width="112" height="112"></canvas>
        <div style="flex:1;min-width:160px;font-family:monospace;font-size:11px">
          <div>PASS: <strong id="qrCodeText" style="color:#7dd3fc">QW6-DEMO-ISL01-MOB</strong></div>
          <div style="color:var(--muted);margin-top:4px" id="qrMetaText">Device: MOBILE · Island: ISL-01 · Mode: DEMO_SANDBOX</div>
          <div class="row" style="margin-top:8px">
            <button class="btn em" id="saveStateBtn" type="button">Save JSON</button>
            <button class="btn" id="loadStateBtn" type="button">Load JSON</button>
          </div>
        </div>
      </div>
    </section>

    <section class="card s12">
      <h2>5 Themed Archipelago & District Stores (Simulated QBC Catalog)</h2>
      <div class="stores" id="storeGrid"></div>
    </section>
  </div>

  <div class="status" id="statusBar">Ready · Step 10 prototype loaded locally (no external payment or settlement).</div>
</div>

<script>
const STORAGE_KEY = "qbc_v6_step10_archipelago_qr";
const SECTORS = ["Harbour Ring", "Sandton Sky", "Jozi Core", "Durban Coast", "QIA Airfield", "Outer Atolls"];
const STORES = [
  { id:"STR-01", code:"STORE 01 · SKYLINE", name:"Jozi Glass & Neon Threads", item:"V6 Windbreaker (Demo)", qbc:180, desc:"Weather-shell jackets & visor caps for coastal and CBD shifts." },
  { id:"STR-02", code:"STORE 02 · SANDTON", name:"Sandton Executive Tailors", item:"Atrium Blazer Kit (Demo)", qbc:240, desc:"Structured urban coats, badges & dispatch satchels." },
  { id:"STR-03", code:"STORE 03 · MARINA", name:"Golden Mile Surf & Deck", item:"Marina Rash & Deck Boots (Demo)", qbc:150, desc:"Quick-dry marina apparel and non-slip deck footwear." },
  { id:"STR-04", code:"STORE 04 · AIRFIELD", name:"QIA Flight & Cargo Gear", item:"Runway Utility Vest (Demo)", qbc:210, desc:"High-visibility tarmac vests, flight gloves & headset cases." },
  { id:"STR-05", code:"STORE 05 · ARCHIPELAGO", name:"54-Island Expedition Outfitter", item:"Atoll Surveyor Pack (Demo)", qbc:260, desc:"Modular field packs & thermal layers across ISL-01..ISL-54." }
];

let state = {
  activeIsland: 1,
  unlockedIslands: [1, 2, 3],
  selectedStoreId: STORES[0].id,
  bagQbc: 0,
  bagItems: [],
  device: "MOBILE",
  passNonce: "A01"
};

try{ const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)); if(saved?.activeIsland) state = saved; }catch(_){}

function saveLocal(){
  try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); document.getElementById("statusBar").textContent = "Saved Step 10 state to localStorage."; }catch(_){}
}
function loadLocal(){
  try{
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if(saved?.activeIsland){ state = saved; renderAll(); document.getElementById("statusBar").textContent = "Loaded Step 10 state from localStorage."; }
  }catch(_){}
}

function drawQrMatrix(seedStr){
  const c = document.getElementById("qrCanvas");
  const ctx = c.getContext("2d");
  const cells = 15, pad = 8, size = c.width - pad * 2, cell = size / cells;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, c.width, c.height);

  let hash = 2166136261;
  for(let i = 0; i < seedStr.length; i++){
    hash ^= seedStr.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  ctx.fillStyle = "#070e1a";
  for(let r = 0; r < cells; r++){
    for(let col = 0; col < cells; col++){
      const inCorner = (r < 4 && col < 4) || (r < 4 && col >= cells - 4) || (r >= cells - 4 && col < 4);
      const bit = inCorner ? ((r === 0 || r === 3 || col === 0 || col === 3 || (r === 1 && col === 1) || (r === 2 && col === 2)) ? 1 : 0) : (((hash >>> ((r * cells + col) % 24)) ^ (r * 7 + col * 13)) & 1);
      if(bit) ctx.fillRect(pad + col * cell, pad + r * cell, Math.ceil(cell), Math.ceil(cell));
    }
  }
}

function renderIslands(){
  const grid = document.getElementById("islandGrid");
  grid.innerHTML = "";
  for(let i = 1; i <= 54; i++){
    const code = `ISL-${String(i).padStart(2, "0")}`;
    const btn = document.createElement("button");
    btn.type = "button";
    const isActive = state.activeIsland === i;
    const isUnlocked = state.unlockedIslands.includes(i);
    btn.className = "isl" + (isActive ? " active" : isUnlocked ? " unlocked" : "");
    btn.textContent = code;
    btn.onclick = () => {
      state.activeIsland = i;
      if(!state.unlockedIslands.includes(i)) state.unlockedIslands.push(i);
      renderAll();
    };
    grid.appendChild(btn);
  }
  const islCode = `ISL-${String(state.activeIsland).padStart(2, "0")}`;
  const sector = SECTORS[(state.activeIsland - 1) % SECTORS.length];
  document.getElementById("islCountPill").textContent = `Active: ${islCode}`;
  document.getElementById("islDetail").textContent = `${islCode} · ${sector} · Unlocked: ${state.unlockedIslands.length}/54 · Status: Active`;
}

function renderStores(){
  const grid = document.getElementById("storeGrid");
  grid.innerHTML = "";
  STORES.forEach(st => {
    const el = document.createElement("div");
    el.className = "store" + (st.id === state.selectedStoreId ? " selected" : "");
    el.innerHTML = `<small>${st.code}</small><strong>${st.name}</strong><span>${st.desc}</span><div style="font-family:monospace;font-size:11px;color:#fde68a;margin-top:4px">${st.item} · ${st.qbc} QBC</div><button class="btn gold" style="margin-top:6px" type="button">Add Demo Item</button>`;
    el.querySelector("button").onclick = e => {
      e.stopPropagation();
      state.selectedStoreId = st.id;
      state.bagQbc += st.qbc;
      state.bagItems.push(st.item);
      renderAll();
      document.getElementById("statusBar").textContent = `Added "${st.item}" (${st.qbc} QBC sim) · Total Sim Bag: ${state.bagQbc} QBC.`;
    };
    el.onclick
    <!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#070e1a">
<title>QUEBEC WORLD V6 | Step 11 — 20-Faction Shift Payroll, Reserves & R&D Telemetry</title>
<style>
:root{--bg:#070e1a;--panel:#0f1b2f;--sub:#152540;--line:#253a5d;--text:#eef4ff;--muted:#9cb0cc;--sky:#38bdf8;--emerald:#34d399;--gold:#eab308;--amber:#f59e0b}
*{box-sizing:border-box}body{margin:0;background:radial-gradient(circle at 80% -5%,#193054 0,transparent 42%),var(--bg);color:var(--text);font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
button,select,input{font:inherit;color:inherit}button{cursor:pointer}.wrap{max-width:1180px;margin:auto;padding:18px 18px 54px}
.banner{border:1px solid rgba(52,211,153,.35);background:rgba(52,211,153,.1);color:#a7f3d0;border-radius:12px;padding:9px 13px;font-size:12px;margin-bottom:16px}
.top{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;border-bottom:1px solid var(--line);padding-bottom:14px;margin-bottom:16px}
.top h1{margin:0;font-size:21px}.pill{font-size:11px;font-family:monospace;padding:5px 10px;border-radius:999px;border:1px solid var(--line);background:#0b1526;color:#cbd5e1}
.grid{display:grid;grid-template-columns:repeat(12,1fr);gap:14px}.card{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:16px;min-width:0}
.s6{grid-column:span 6}.s12{grid-column:1/-1}.card h2{margin:0 0 8px;font-size:15px}
.factions{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;max-height:220px;overflow:auto;margin-top:10px;padding-right:4px}
.fbtn{border:1px solid var(--line);background:var(--sub);border-radius:8px;padding:6px 8px;text-align:left;font-size:11px}
.fbtn.active{background:rgba(56,189,248,.22);border-color:var(--sky);color:#e0f2fe;font-weight:700}
.kv{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:10px}
.box{border:1px solid var(--line);background:#091221;border-radius:10px;padding:9px}.box small{display:block;color:var(--muted);font-size:10px}.box b{font-family:monospace;font-size:13px}
.btn{border:1px solid var(--line);background:var(--sub);border-radius:10px;padding:7px 11px;font-size:12px}
.btn.em{border-color:rgba(52,211,153,.45);background:rgba(52,211,153,.2);color:#d1fae5;font-weight:700}
.btn.gold{border-color:rgba(234,179,8,.5);background:rgba(234,179,8,.2);color:#fef08a;font-weight:700}
label{display:block;font-size:12px;color:var(--muted);margin-top:10px}input[type=range]{width:100%;margin-top:4px}
.status{margin-top:12px;font-size:12px;color:var(--muted);font-family:monospace}
@media(max-width:860px){.s6{grid-column:1/-1}.factions{grid-template-columns:repeat(2,minmax(0,1fr))}.kv{grid-template-columns:1fr}}
</style>
</head>
<body>
<div class="wrap">
  <div class="banner">QBC_INTERNAL_DEMO (settlement_disabled: true · zar_commercial_separated: true) · Reserve Floor Guard: minReserveM3 + foundationReserveBufferM3 · Manual GitHub Commit Only</div>
  <header class="top">
    <div>
      <h1>20-Faction Shift Payroll, Reserves & Field Telemetry</h1>
      <div style="font-size:12px;color:var(--muted)">Step 11 Prototype · DEPT-01..DEPT-20 · Shift Tiers (100/175/250 QBC) · OceanSort AI-01 & RiverGuard AI</div>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <span class="pill" id="payrollTotalPill">Sim Shift Ledger: 0 QBC</span>
      <span class="pill" id="reservePill">Reserve Guard: SAFE</span>
    </div>
  </header>

  <div class="grid">
    <section class="card s6">
      <h2>20 Faction Departments & Shift Payroll (100 / 175 / 250 QBC)</h2>
      <div style="font-size:12px;color:var(--muted)" id="activeFactionInfo">DEPT-01 · 3D Megastructure & District Architecture · Base Grade: 175 QBC/shift</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
        <button class="btn" data-tier="100" type="button">Tier A: 100 QBC</button>
        <button class="btn em" data-tier="175" type="button">Tier B: 175 QBC</button>
        <button class="btn gold" data-tier="250" type="button">Tier C: 250 QBC</button>
        <button class="btn" id="runShiftBtn" type="button">Log Demo Shift</button>
      </div>
      <div class="factions" id="factionGrid"></div>
    </section>

    <section class="card s6">
      <h2>Reserve Buffer & Environmental R&D Nodes</h2>
      <label>Water & Energy Reserve Level: <strong id="resVal">780</strong> m³ (Floor = minReserveM3 300 + foundationReserveBufferM3 150 = <strong>450 m³</strong>)</label>
      <input id="resRange" type="range" min="200" max="1200" step="10" value="780">

      <label>R&D Track Focus (QW-V6-RD11..RD19):</label>
      <select id="rdSelect" style="width:100%;padding:7px 9px;border-radius:10px;background:#091221;border:1px solid var(--line);font-size:12px">
        <option value="QW-V6-RD11 · Everything-to-Grid Nodes (OceanSort AI-01)">QW-V6-RD11 · Everything-to-Grid Nodes (OceanSort AI-01)</option>
        <option value="QW-V6-RD12 · Direct Lithium Extraction & Sodium Batteries">QW-V6-RD12 · Direct Lithium Extraction & Sodium Batteries</option>
        <option value="QW-V6-RD14 · Passive Radiative Cooling (RiverGuard AI)">QW-V6-RD14 · Passive Radiative Cooling (RiverGuard AI)</option>
        <option value="QW-V6-RD16 · Autonomous Freight & Urban Mobility">QW-V6-RD16 · Autonomous Freight & Urban Mobility</option>
        <option value="QW-V6-RD19 · Quantum Simulation & Agentic Engineering">QW-V6-RD19 · Quantum Simulation & Agentic Engineering</option>
      </select>

      <div class="kv">
        <div class="box"><small>OceanSort AI-01
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#070e1a">
<title>QUEBEC WORLD V6 | Step 12 — TRL/BRL/MRL Matrix, Learner-01 Sandbox & FNV-1a Log</title>
<style>
:root{--bg:#070e1a;--panel:#0f1b2f;--sub:#152540;--line:#253a5d;--text:#eef4ff;--muted:#9cb0cc;--sky:#38bdf8;--emerald:#34d399;--gold:#eab308}
*{box-sizing:border-box}body{margin:0;background:radial-gradient(circle at 85% -5%,#193054 0,transparent 42%),var(--bg);color:var(--text);font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
button,select,input{font:inherit;color:inherit}button{cursor:pointer}.wrap{max-width:1180px;margin:auto;padding:18px 18px 54px}
.banner{border:1px solid rgba(56,189,248,.35);background:rgba(56,189,248,.1);color:#bae6fd;border-radius:12px;padding:9px 13px;font-size:12px;margin-bottom:16px}
.top{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;border-bottom:1px solid var(--line);padding-bottom:14px;margin-bottom:16px}
.top h1{margin:0;font-size:21px}.pill{font-size:11px;font-family:monospace;padding:5px 10px;border-radius:999px;border:1px solid var(--line);background:#0b1526;color:#cbd5e1}
.grid{display:grid;grid-template-columns:repeat(12,1fr);gap:14px}.card{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:16px;min-width:0}
.s6{grid-column:span 6}.s12{grid-column:1/-1}.card h2{margin:0 0 8px;font-size:15px}
.bars{display:grid;gap:10px;margin-top:10px}
.bar-row{background:var(--sub);border:1px solid var(--line);border-radius:10px;padding:9px 11px}
.bar-top{display:flex;justify-content:space-between;font-family:monospace;font-size:12px;margin-bottom:5px}
.track{height:8px;border-radius:999px;background:#091221;overflow:hidden}.fill{height:100%;background:linear-gradient(90deg,var(--sky),var(--emerald));transition:width .25s}
.stages4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-top:10px}
.st4{border:1px solid var(--line);background:#091221;border-radius:8px;padding:7px;font-size:11px}.st4.active{border-color:var(--gold);background:rgba(234,179,8,.14);color:#fef08a;font-weight:700}
.btn{border:1px solid var(--line);background:var(--sub);border-radius:10px;padding:7px 11px;font-size:12px}
.btn.sky{border-color:rgba(56,189,248,.45);background:rgba(56,189,248,.18);color:#e0f2fe;font-weight:600}
.btn.gold{border-color:rgba(234,179,8,.5);background:rgba(234,179,8,.2);color:#fef08a;font-weight:700}
.audit-box{margin-top:10px;border:1px solid var(--line);background:#091221;border-radius:10px;padding:10px;font-family:monospace;font-size:11px;max-height:130px;overflow:auto}
@media(max-width:860px){.s6{grid-column:1/-1}.stages4{grid-template-columns:repeat(2,minmax(0,1fr))}}
</style>
</head>
<body>
<div class="wrap">
  <div class="banner">operating_demo: true · live_release: false · readOnlyVault: true · readOnlyBaseScene: true · Learner-01 Zero-PII Sandbox · Manual GitHub Commit Only</div>
  <header class="top">
    <div>
      <h1>TRL / BRL / MRL Readiness, Learner Sandbox & Audit Chain</h1>
      <div style="font-size:12px;color:var(--muted)">Step 12 Prototype · v6.0.0-demo1 Baseline · 4-Stage Research Flow · Chained FNV-1a Genesis 811c9dc5</div>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <span class="pill" id="fnvPill">FNV-1a: 811c9dc5</span>
      <span class="pill">Entity: K2026244798</span>
    </div>
  </header>

  <div class="grid">
    <section class="card s6">
      <h2>Readiness Matrix (TRL / BRL / MRL Scale 1–9)</h2>
      <div style="font-size:12px;color:var(--muted)">Baseline v6.0.0-demo1 at TRL 4–5 / BRL 4–5 / MRL 4–5; advance milestones as verification logs complete.</div>
      <div class="bars">
        <div class="bar-row">
          <div class="bar-top"><span>TRL (Technology)</span><strong id="trlVal">5 / 9</strong></div>
          <div class="track"><div class="fill" id="trlBar" style="width:55%"></div></div>
        </div>
        <div class="bar-row">
          <div class="bar-top"><span>BRL (Business)</span><strong id="brlVal">5 / 9</strong></div>
          <div class="track"><div class="fill" id="brlBar" style="width:55%"></div></div>
        </div>
        <div class="bar-row">
          <div class="bar-top"><span>MRL (Market / Pilot)</span><strong id="mrlVal">4 / 9</strong></div>
          <div class="track"><div class="fill" id="mrlBar" style="width:44%"></div></div>
        </div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
        <button class="btn sky" id="bumpReadinessBtn" type="button">Record Verification Gate (+1)</button>
        <button class="btn" id="resetReadinessBtn" type="button">Reset to Demo1 Baseline</button>
      </div>
    </section>

    <section class="card s6">
      <h2>Learner-01 Read-Only Sandbox (4-Stage Flow)</h2>
      <select id="topicSelect" style="width:100%;padding:7px 9px;border-radius:10px;background:#091221;border:1px solid var(--line);font-size:12px">
        <option>Agriculture & Drip-Pulse Trials (1,400 ppm TDS Ref)</option>
        <option>Structural CEB & Solar Frame Testing</option>
        <option>Marine Waste & River Boom Telemetry</option>
        <option>Renewable Microgrid & Battery 29 Storage</option>
      </select>
      <div class="stages4" id="flow4">
        <div class="st4 active">1. input_hypothesis</div>
        <div class="st4">2. process_simulation</div>
        <div class="st4">3. measured_output</div>
        <div class="st4">4. real_world_takeaway</div>
      </div>
      <p id="flowDesc" style="font-size:12px;color:var(--muted);margin:10px 0 0">Stage 1 (input_hypothesis): Define controlled parameters under read-only vault rules without mutating base scene state.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
        <button class="btn gold" id="nextFlowBtn" type="button">Advance Research Stage</button>
      </div>
    </section>

    <section class="card s12">
      <h2>Deterministic FNV-1a Audit Log (Genesis 811c9dc5)</h2>
      <div class="audit-box" id="auditLog"></div>
    </section>
  </div>
</div>

<script>
const FLOW_STAGES = [
  { key:"input_hypothesis", desc:"Stage 1 (input_hypothesis): Define controlled parameters under read-only vault rules without mutating base scene state." },
  { key:"process_simulation", desc:"Stage 2 (process_simulation): Run local browser simulation with reserve buffer and thermal safety guards active." },
  { key:"measured_output", desc:"Stage 3 (measured_output): Capture deterministic metrics and zero-PII Learner-01 sandbox telemetry." },
  { key:"real_world_takeaway", desc:"Stage 4 (real_world_takeaway): Document lab/TVET validation notes for manual review prior to physical trials." }
];

let trl = 5, brl = 5, mrl = 4, flowIdx = 0, fnvHash = 0x811c9dc5;
const entries = ["[GENESIS] 811c9dc5 · v6.0.0-demo1 read-only baseline initialized"];

function fnv1aStep(str){
  let h = fnvHash >>> 0;
  for(let i = 0; i < str.length; i++){
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  fnvHash = h;
  return h.toString(16).padStart(8, "0");
}

function renderReadiness(){
  document.getElementById("trlVal").textContent = `${trl} / 9`;
  document.getElementById("brlVal").textContent = `${brl} / 9`;
  document.getElementById("mrlVal").textContent = `${mrl} / 9`;
  document.getElementById("trlBar").style.width = `${Math.round((trl/9)*100)}%`;
  document.getElementById("brlBar").style.width = `${Math.round((brl/9)*100)}%`;
  document.getElementById("mrlBar").style.width = `${Math.round((mrl/9)*100)}%`;
}

function renderFlow(){
  const els = document.querySelectorAll("#flow4 .st4");
  els.forEach((el, i) => el.classList.toggle("active", i === flowIdx));
  document.getElementById("flowDesc").textContent = FLOW_STAGES[flowIdx].desc;
}

function renderAudit(){
  const hex = (fnvHash >>> 0).toString(16).padStart(8, "0");
  document.getElementById("fnvPill").textContent = `FNV-1a: ${hex}`;
  document.getElementById("auditLog").innerHTML = entries.slice(0, 12).map(e => `<div>${e}</div>`).join("");
}

document.getElementById("bumpReadinessBtn").onclick = () => {
  trl = Math.min(9, trl + 1);
  brl = Math.min(9, brl + (trl % 2 === 0 ? 1 : 0));
  mrl = Math.min(9, mrl + (trl % 3 === 0 ? 1 : 0));
  const digest = fnv1aStep(`READINESS:${trl}:${brl}:${mrl}`);
  entries.unshift(`[${digest}] TRL ${trl}/9 · BRL ${brl}/9 · MRL ${mrl}/9 recorded (demo1)`);
  renderReadiness(); renderAudit();
};

document.getElementById("resetReadinessBtn").onclick = () => {
  trl = 5; brl = 5; mrl = 4;
  const digest = fnv1aStep("RESET_BASELINE");
  entries.unshift(`[${digest}] Reset to TRL 5 / BRL 5 / MRL 4 baseline`);
  renderReadiness(); renderAudit();
};

document.getElementById("nextFlowBtn").onclick = () => {
  flowIdx = (flowIdx + 1) % FLOW_STAGES.length;
  const topic = document.getElementById("topicSelect").value;
  const st = FLOW_STAGES[flowIdx].key;
  const digest = fnv1aStep(`LEARNER-01:${topic}:${st}`);
  entries.unshift(`[${digest}] Learner-01 · ${st} · ${topic}`);
  renderFlow(); renderAudit();
};

renderReadiness();
renderFlow();
renderAudit();
</script>
</body>
</html>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#070e1a">
<title>QUEBEC WORLD V6 | Step 13 — Unified Founder Mobile Display (v6.0.0-demo1)</title>
<style>
:root{--bg:#070e1a;--panel:#0f1b2f;--sub:#152540;--line:#253a5d;--text:#eef4ff;--muted:#9cb0cc;--sky:#38bdf8;--emerald:#34d399;--gold:#eab308;--amber:#f59e0b}
*{box-sizing:border-box}body{margin:0;background:radial-gradient(circle at 80% -5%,#193054 0,transparent 42%),var(--bg);color:var(--text);font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
button,select{font:inherit;color:inherit}button{cursor:pointer}.wrap{max-width:1200px;margin:auto;padding:18px 18px 54px}
.top{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;border-bottom:1px solid var(--line);padding-bottom:12px;margin-bottom:14px}
.brand{display:flex;align-items:center;gap:10px}.mark{width:38px;height:38px;border-radius:11px;background:rgba(56,189,248,.16);border:1px solid rgba(56,189,248,.4);color:var(--sky);font-weight:800;display:grid;place-items:center}
.pill{font-size:11px;font-family:monospace;padding:5px 10px;border-radius:999px;border:1px solid var(--line);background:#0b1526;color:#cbd5e1}
.btn{border:1px solid var(--line);background:var(--sub);border-radius:10px;padding:7px 11px;font-size:12px}
.btn.sky{border-color:rgba(56,189,248,.45);background:rgba(56,189,248,.18);color:#e0f2fe;font-weight:600}
.btn.em{border-color:rgba(52,211,153,.45);background:rgba(52,211,153,.2);color:#d1fae5;font-weight:700}
.btn.gold{border-color:rgba(234,179,8,.5);background:rgba(234,179,8,.2);color:#fef08a;font-weight:700}
.roles{display:flex;gap:6px;flex-wrap:wrap}.role-btn.active{background:var(--gold);color:#09111f;border-color:var(--gold);font-weight:700}
.frames{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-bottom:14px}
.frame{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:12px}
.frame.focused{border-color:var(--sky);box-shadow:0 0 0 1px rgba(56,189,248,.35)}
.grid{display:grid;grid-template-columns:repeat(12,1fr);gap:14px}.card{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:15px;min-width:0}
.s6{grid-column:span 6}.s4{grid-column:span 4}.s8{grid-column:span 8}.s12{grid-column:1/-1}
.track{height:9px;border-radius:999px;background:#091221;overflow:hidden;margin-top:8px}.fill{height:100%;background:linear-gradient(90deg,var(--sky),var(--emerald));transition:width .25s}
.log{max-height:130px;overflow:auto;font-family:monospace;font-size:11px;background:#091221;border:1px solid var(--line);border-radius:10px;padding:9px;margin-top:8px}
@media(max-width:860px){.frames{grid-template-columns:repeat(2,minmax(0,1fr))}.s6,.s4,.s8{grid-column:1/-1}}
</style>
</head>
<body>
<div class="wrap">
  <header class="top">
    <div class="brand">
      <div class="mark">QW</div>
      <div>
        <strong style="letter-spacing:.08em;font-size:14px">QUEBEC WORLD V6 OPERATING_DEMO</strong>
        <div style="font-size:11px;color:var(--muted)" id="tickMeta">v6.0.0-demo1 · DEMO_SIMULATED · Tick 24 · Manual GitHub Commit Only</div>
      </div>
    </div>
    <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
      <span class="pill" id="sysPill">FPS: 60 · GATEWAY :8787 · 2027-Q1 KPI: 68.0%</span>
      <button class="btn sky" id="tickBtn" type="button">+1 Tick</button>
    </div>
  </header>

  <section class="frames">
    <div class="frame focused" data-frame="F1">
      <div style="font-family:monospace;font-size:11px;color:var(--sky)">F1 · PARCELS & CUES</div>
      <div style="font-weight:700;margin:3px 0" id="f1Parcel">BLDG_01 · LEASE_ACTIVE</div>
      <div style="font-size:11px;color:var(--muted)">Grid: NOMINAL · Demo cues synced</div>
      <button class="btn" style="margin-top:8px" data-focus="F1" type="button">Focus</button>
    </div>
    <div class="frame" data-frame="F2">
      <div style="font-family:monospace;font-size:11px;color:var(--emerald)">F2 · JOZI & SUPERCOMPUTER</div>
      <div style="font-weight:700;margin:3px 0">Sandton / Jozi / Glendale</div>
      <div style="font-size:11px;color:var(--muted)">13F command rigs · :8787 probes</div>
      <button class="btn" style="margin-top:8px" data-focus="F2" type="button">Focus</button>
    </div>
    <div class="frame" data-frame="F3">
      <div style="font-family:monospace;font-size:11px;color:var(--gold)">F3 · JUPITER SECTOR</div>
      <div style="font-weight:700;margin:3px 0">LAT -22° · LON 148°</div>
      <div style="font-size:11px;color:var(--muted)">GRS relay · Io, Europa & Ganymede</div>
      <button class="btn" style="margin-top:8px" data-focus="F3" type="button">Focus</button>
    </div>
    <div class="frame" data-frame="F4">
      <div style="font-family:monospace;font-size:11px;color:var(--amber)">F4 · PATROL & :8787 BUS</div>
      <div style="font-weight:700;margin:3px 0" id="f4Probe">127.0.0.1:8787 · RTT 4.2ms</div>
      <div style="font-size:11px;color:var(--muted)">SSE & event replay simulation</div>
      <button class="btn" style="margin-top:8px" data-focus="F4" type="button">Focus</button>
    </div>
  </section>

  <div class="grid">
    <section class="card s8">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
        <h2 style="margin:0;font-size:15px">Role-Gated Command Bar</h2>
        <div class="roles" id="roleBar">
          <button class="btn role-btn active" data-role="FOUNDER" type="button">FOUNDER</button>
          <button class="btn role-btn" data-role="GOV" type="button">GOV</button>
          <button class="btn role-btn" data-role="CORP" type="button">CORP</button>
          <button class="btn role-btn" data-role="PLAYER" type="button">PLAYER</button>
        </div>
      </div>
      <div style="font-size:12px;color:var(--muted);margin-top:8px" id="roleDesc">Active Role: FOUNDER · Full 3D architecture, reserve & audit inspection (DEMO_SIMULATED only).</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
        <button class="btn sky" id="leaseBtn" type="button">Sign / Toggle Lease</button>
        <button class="btn" id="shedBtn" type="button">Toggle Load-Shed</button>
        <button class="btn gold" id="xferBtn" type="button">Transfer 100 QbC (Sim)</button>
        <button class="btn" id="probeBtn" type="button">Probe :8787</button>
      </div>
    </section>

    <section class="card s4">
      <h2 style="margin:0 0 6px;font-size:15px">Treasury & Reserves (Sim)</h2>
      <div style="font-family:monospace;font-size:16px;font-weight:700;color:var(--emerald)" id="qbcLedger">2,050 QbC · R 184.2M Ref</div>
      <div style="font-size:11px;color:var(--muted);margin-top:4px">QBC_INTERNAL_DEMO isolated from live settlement · Reserve floor enforced.</div>
    </section>

    <section class="card s6">
      <h2 style="margin:0 0 6px;font-size:15px">2027-Q1 Pilot Cycle Tracker (Target &ge; 75%)</h2>
      <div style="display:flex;justify-content:space-between;font-family:monospace;font-size:12px">
        <span id="kpiLabel">Current Readiness: 68.0%</span>
        <span>Target: 75.0%</span>
      </div>
      <div class="track"><div class="fill" id="kpiBar" style="width:68%"></div></div>
      <button class="btn em" style="margin-top:10px" id="milestoneBtn" type="button">Complete Pilot Milestone (+8%)</button>
    </section>

    <section class="card s6">
      <h2 style="margin:0 0 6px;font-size:15px">Governance Audit Log</h2>
      <div class="log" id="auditEntries"><div>[00:00:00] Unified Founder Mobile Display initialized (DEMO_SIMULATED).</div></div>
    </section>
  </div>
</div>

<script>
let tick = 24, role = "FOUNDER", qbc = 2050, kpi = 68.0, leaseActive = true, loadShed = false;
const ROLE_NOTES = {
  FOUNDER: "Active Role: FOUNDER · 3D architecture, reserve & audit inspection (DEMO_SIMULATED only).",
  GOV: "Active Role: GOV · Steward/compliance audit and non-settlement guardrail verification.",
  CORP: "Active Role: CORP · Segregated ZAR/USD commercial lease & entity K2026244798 review.",
  PLAYER: "Active Role: PLAYER · 3D exploration, QbC demo ledger & sector cues."
};

function logEvent(msg){
  const el = document.getElementById("auditEntries");
  const ts = new Date().toTimeString().slice(0,8);
  el.innerHTML = `<div>[${ts}] (${role}) ${msg}</div>` + el.innerHTML;
}

function render(){
  document.getElementById("tickMeta").textContent = `v6.0.0-demo1 · DEMO_SIMULATED · Tick ${tick} · Manual GitHub Commit Only`;
  document.getElementById("sysPill").textContent = `FPS: 60 · GATEWAY :8787 · 2027-Q1 KPI: ${kpi.toFixed(1)}%`;
  document.getElementById("f1Parcel").textContent = `BLDG_01 · ${leaseActive ? "LEASE_ACTIVE" : "LEASE_STANDBY"}`;
  document.getElementById("qbcLedger").textContent = `${qbc.toLocaleString()} QbC · R 184.2M Ref`;
  document.getElementById("kpiLabel").textContent = `Current Readiness: ${kpi.toFixed(1)}%${kpi >= 75 ? " (TARGET MET)" : ""}`;
  document.getElementById("kpiBar").style.width = `${Math.min(100, kpi)}%`;
  document.getElementById("roleDesc").textContent = ROLE_NOTES[role];
}

document.querySelectorAll("[data-focus]").forEach(btn=>{
  btn.onclick = ()=>{
    const f = btn.dataset.focus;
    document.querySelectorAll(".frame").forEach(el=>el.classList.toggle("focused", el.dataset.frame === f));
    logEvent(`Focused viewport frame ${f}.`);
  };
});
document.querySelectorAll(".role-btn").forEach(btn=>{
  btn.onclick = ()=>{
    role = btn.dataset.role;
    document.querySelectorAll(".role-btn").forEach(b=>b.classList.toggle("active", b.dataset.role === role));
    render();
    logEvent(`Switched active role to ${role}.`);
  };
});
document.getElementById("tickBtn").onclick = ()=>{ tick += 1; render(); logEvent(`Advanced simulation to Tick ${tick}.`); };
document.getElementById("leaseBtn").onclick = ()=>{ leaseActive = !leaseActive; render(); logEvent(`Toggled BLDG_01 lease state to ${leaseActive ? "LEASE_ACTIVE" : "LEASE_STANDBY"}.`); };
document.getElementById("shedBtn").onclick = ()=>{ loadShed = !loadShed; logEvent(`Load-shedding set to ${loadShed ? "ENGAGED" : "NOMINAL"}.`); };
document.getElementById("xferBtn").onclick = ()=>{ qbc = Math.max(0, qbc - 100); render(); logEvent("Simulated 100 QbC internal demo transfer (zero live settlement)."); };
document.getElementById("probeBtn").onclick = ()=>{
  const rtt = (3.4 + Math.random() * 2.5).toFixed(1);
  document.getElementById("f4Probe").textContent = `127.0.0.1:8787 · RTT ${rtt}ms`;
  logEvent(`Probed 127.0.0.1:8787 simulation endpoint · RTT ${rtt}ms.`);
};
document.getElementById("milestoneBtn").onclick = ()=>{ kpi = Math.min(100, kpi + 8.0); render(); logEvent(`Recorded pilot milestone (+8.0%) -> ${kpi.toFixed(1)}%.`); };

render();
</script>
</body>
</html>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#070e1a">
<title>QUEBEC WORLD V6 | Step 14 — Zero-Start Clearing & Island Outpost Prototype</title>
<style>
:root{--bg:#070e1a;--panel:#0f1b2f;--sub:#152540;--line:#253a5d;--text:#eef4ff;--muted:#9cb0cc;--sky:#38bdf8;--emerald:#34d399;--gold:#eab308;--rose:#fb7185}
*{box-sizing:border-box}body{margin:0;background:radial-gradient(circle at 80% -5%,#193054 0,transparent 42%),var(--bg);color:var(--text);font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
button,input{font:inherit;color:inherit}button{cursor:pointer}.wrap{max-width:1180px;margin:auto;padding:18px 18px 54px}
.top{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;border-bottom:1px solid var(--line);padding-bottom:12px;margin-bottom:14px}
.top h1{margin:0;font-size:21px}.pill{font-size:11px;font-family:monospace;padding:5px 10px;border-radius:999px;border:1px solid var(--line);background:#0b1526;color:#cbd5e1}
.grid{display:grid;grid-template-columns:repeat(12,1fr);gap:14px}.card{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:15px;min-width:0}
.s7{grid-column:span 7}.s5{grid-column:span 5}.s12{grid-column:1/-1}.card h2{margin:0 0 8px;font-size:15px}
.kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:10px}
.kpi{border:1px solid var(--line);background:#091221;border-radius:10px;padding:9px}.kpi small{display:block;color:var(--muted);font-size:10px}.kpi b{font-family:monospace;font-size:13px}
.zones{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}
.zone-box{border:1px solid var(--line);background:var(--sub);border-radius:12px;padding:11px}
.btn{border:1px solid var(--line);background:var(--sub);border-radius:10px;padding:7px 11px;font-size:12px}
.btn.sky{border-color:rgba(56,189,248,.45);background:rgba(56,189,248,.18);color:#e0f2fe;font-weight:600}
.btn.em{border-color:rgba(52,211,153,.45);background:rgba(52,211,153,.2);color:#d1fae5;font-weight:700}
.btn.gold{border-color:rgba(234,179,8,.5);background:rgba(234,179,8,.2);color:#fef08a;font-weight:700}
.log{max-height:145px;overflow:auto;font-family:monospace;font-size:11px;background:#091221;border:1px solid var(--line);border-radius:10px;padding:9px;margin-top:8px}
@media(max-width:860px){.s7,.s5{grid-column:1/-1}.kpis{grid-template-columns:repeat(2,minmax(0,1fr))}.zones{grid-template-columns:1fr}}
</style>
</head>
<body>
<div class="wrap">
  <header class="top">
    <div>
      <h1>QUEBEC WORLD V6 · Zero-Start Clearing & Island Site</h1>
      <div style="font-size:12px;color:var(--muted)">Step 14 Prototype · v6.0.0-demo1 · 40 Crew (16A·12B·12F) & 20 Depts · Manual GitHub Commit Only</div>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button class="btn em" id="tickBtn" type="button">Despatch +1 Tick</button>
      <button class="btn" id="saveBtn" type="button">Save JSON</button>
      <button class="btn" id="loadBtn" type="button">Load JSON</button>
    </div>
  </header>

  <div class="kpis">
    <div class="kpi"><small>Tick / Time</small><b id="tickVal">T0 · 08:00</b></div>
    <div class="kpi"><small>Blueprints Built</small><b id="bpVal">0 (0 Ex · 0 Int)</b></div>
    <div class="kpi"><small>Stockpile & Threat</small><b id="stockVal">W40 · S25 · Threat 14%</b></div>
    <div class="kpi"><small>Crew Split</small><b id="crewVal">40 NPCs · 16A·12B·12F</b></div>
  </div>

  <div class="grid" style="margin-top:14px">
    <section class="card s7">
      <h2>Zero-Start Map & Blueprints</h2>
      <div style="font-size:12px;color:var(--muted)">Starts on an empty map with zero pre-existing buildings across Zone_MainClearing and Zone_IslandSite.</div>
      <div class="zones">
        <div class="zone-box">
          <div style="font-family:monospace;font-size:11px;color:var(--sky)">ZONE_MAINCLEARING</div>
          <div style="font-weight:700;margin:2px 0">Mainland Clearing</div>
          <div style="font-size:11px;color:var(--muted)" id="mainBuilt">Structures: None placed</div>
        </div>
        <div class="zone-box">
          <div style="font-family:monospace;font-size:11px;color:var(--gold)">ZONE_ISLANDSITE</div>
          <div style="font-weight:700;margin:2px 0" id="islandStateLabel">Island Site (LOCKED)</div>
          <div style="font-size:11px;color:var(--muted)" id="islandBuilt">Structures: None placed</div>
        </div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
        <button class="btn sky" data-bp="Outpost" type="button">+ Outpost</button>
        <button class="btn sky" data-bp="Bridge" type="button">+ Bridge</button>
        <button class="btn sky" data-bp="StorageHall" type="button">+ StorageHall</button>
        <button class="btn sky" data-bp="FortificationWall" type="button">+ FortificationWall</button>
        <button class="btn gold" id="lockBtn" type="button">Unlock / Lock Island</button>
      </div>
    </section>

    <section class="card s5">
      <h2>Prototype Event Log</h2>
      <div style="font-size:12px;color:var(--muted)">Flex crew cooldown: <strong style="font-family:monospace;color:var(--sky)" id="flexCd">20s Ready</strong></div>
      <div class="log" id="eventLog"><div>[T0 · 08:00] Empty clearing & island site initialized (zero pre-existing buildings).</div></div>
    </section>
  </div>
</div>

<script>
const SAVE_KEY = "qbc_v6_step14_zero_start";
let sim = {
  tick: 0,
  wood: 40,
  stone: 25,
  threat: 14,
  islandUnlocked: false,
  flexCooldown: 0,
  mainList: [],
  islandList: [],
  logs: ["[T0 · 08:00] Empty clearing & island site initialized (zero pre-existing buildings)."]
};

try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s && typeof s.tick === "number") sim = s; } catch (_) {}

function formatClock(t) {
  const totalMins = 8 * 60 + t * 15;
  const hh = String(Math.floor((totalMins / 60) % 24)).padStart(2, "0");
  const mm = String(totalMins % 60).padStart(2, "0");
  return `T${t} · ${hh}:${mm}`;
}

function addLog(line) {
  sim.logs.unshift(`[${formatClock(sim.tick)}] ${line}`);
  sim.logs = sim.logs.slice(0, 30);
}

function render() {
  const totalBp = sim.mainList.length + sim.islandList.length;
  const intCount = Math.floor(totalBp / 2);
  document.getElementById("tickVal").textContent = formatClock(sim.tick);
  document.getElementById("bpVal").textContent = `${totalBp} (${totalBp} Ex · ${intCount} Int)`;
  document.getElementById("stockVal").textContent = `W${sim.wood} · S${sim.stone} · Threat ${sim.threat}%`;
  document.getElementById("mainBuilt").textContent = sim.mainList.length ? `Structures: ${sim.mainList.join(", ")}` : "Structures: None placed";
  document.getElementById("islandStateLabel").textContent = sim.islandUnlocked ? "Island Site (UNLOCKED)" : "Island Site (LOCKED)";
  document.getElementById("islandBuilt").textContent = sim.islandList.length ? `Structures: ${sim.islandList.join(", ")}` : "Structures: None placed";
  document.getElementById("flexCd").textContent = sim.flexCooldown > 0 ? `${sim.flexCooldown}s Cooldown` : "20s Ready";
  document.getElementById("eventLog").innerHTML = sim.logs.map(l => `<div>${l}</div>`).join("");
}

document.querySelectorAll("[data-bp]").forEach(btn => {
  btn.onclick = () => {
    const bp = btn.dataset.bp;
    if (bp === "Bridge" && !sim.islandUnlocked) {
      addLog("Bridge placed to unlock Zone_IslandSite.");
      sim.islandUnlocked = true;
      sim.mainList.push(bp);
    } else if (sim.islandUnlocked && bp !== "Bridge") {
      sim.islandList.push(bp);
      addLog(`Built ${bp} on Zone_IslandSite.`);
    } else {
      sim.mainList.push(bp);
      addLog(`Built ${bp} on Zone_MainClearing.`);
    }
    sim.wood = Math.max(0, sim.wood - 5);
    sim.stone = Math.max(0, sim.stone - 4);
    render();
  };
});

document.getElementById("lockBtn").onclick = () => {
  sim.islandUnlocked = !sim.islandUnlocked;
  addLog(`Zone_IslandSite ${sim.islandUnlocked ? "unlocked" : "locked"}.`);
  render();
};

document.getElementById("tickBtn").onclick = () => {
  sim.tick += 1;
  sim.wood += 6;
  sim.stone += 4;
  sim.threat = Math.min(95, Math.max(5, sim.threat + ((sim.tick % 3 === 0) ? -2 : 1)));
  sim.flexCooldown = sim.flexCooldown > 0 ? Math.max(0, sim.flexCooldown - 5) : 20;
  addLog("Despatched 40 crew (16A·12B·12F) across 20 faction departments.");
  render();
};

document.getElementById("saveBtn").onclick = () => {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(sim)); addLog("Saved state to localStorage JSON."); render(); } catch (_) {}
};
document.getElementById("loadBtn").onclick = () => {
  try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s) { sim = s; addLog("Loaded state from localStorage JSON."); render(); } } catch (_) {}
};

render();
</script>
</body>
</html>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#070e1a">
<title>QUEBEC WORLD V6 | Step 15 — Founder Mobile 3D World (QW-DASH-008)</title>
<style>
:root{--bg:#070e1a;--panel:#0f1b2f;--sub:#152540;--line:#253a5d;--text:#eef4ff;--muted:#9cb0cc;--sky:#38bdf8;--emerald:#34d399;--gold:#eab308;--amber:#f59e0b}
*{box-sizing:border-box}body{margin:0;background:radial-gradient(circle at 80% -5%,#193054 0,transparent 42%),var(--bg);color:var(--text);font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
button,select{font:inherit;color:inherit}button{cursor:pointer}.wrap{max-width:1200px;margin:auto;padding:18px 18px 54px}
.modebar{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;background:#0a1424;border:1px solid var(--line);border-radius:12px;padding:8px 12px;font-family:monospace;font-size:11px;color:#bae6fd;margin-bottom:14px}
.top{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;border-bottom:1px solid var(--line);padding-bottom:12px;margin-bottom:14px}
.top h1{margin:2px 0 0;font-size:24px;letter-spacing:-.02em}
.subchips{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}.chip{font-size:11px;font-family:monospace;padding:4px 9px;border-radius:999px;border:1px solid var(--line);background:#0c1729;color:#cbd5e1}
.btn{border:1px solid var(--line);background:var(--sub);border-radius:10px;padding:7px 11px;font-size:12px}
.btn.sky{border-color:rgba(56,189,248,.45);background:rgba(56,189,248,.18);color:#e0f2fe;font-weight:600}
.btn.em{border-color:rgba(52,211,153,.45);background:rgba(52,211,153,.2);color:#d1fae5;font-weight:700}
.btn.gold{border-color:rgba(234,179,8,.5);background:rgba(234,179,8,.2);color:#fef08a;font-weight:700}
.kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-bottom:14px}
.kpi{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:12px}.kpi small{display:block;color:var(--muted);font-size:11px}.kpi b{display:block;font-family:monospace;font-size:16px;margin:2px 0}.kpi span{font-size:11px;color:var(--sky)}
.grid{display:grid;grid-template-columns:repeat(12,1fr);gap:14px}.card{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:15px;min-width:0}
.s7{grid-column:span 7}.s5{grid-column:span 5}.s12{grid-column:1/-1}.card h2{margin:0 0 8px;font-size:15px}
.vp{position:relative;height:230px;border-radius:12px;border:1px solid var(--line);overflow:hidden;background:#060c17}
.vp canvas{width:100%;height:100%;display:block}
.vp-hud{position:absolute;top:8px;left:8px;right:8px;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-family:monospace;font-size:10px;color:#cbd5e1;pointer-events:none}
.crew-split{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:10px}
.cbox{border:1px solid var(--line);background:#091221;border-radius:10px;padding:9px;font-size:11px}.cbox strong{display:block;font-family:monospace;font-size:13px;color:var(--emerald)}
.log{max-height:145px;overflow:auto;font-family:monospace;font-size:11px;background:#091221;border:1px solid var(--line);border-radius:10px;padding:9px;margin-top:8px}
@media(max-width:860px){.s7,.s5{grid-column:1/-1}.kpis{grid-template-columns:repeat(2,minmax(0,1fr))}.crew-split{grid-template-columns:1fr}}
</style>
</head>
<body>
<div class="wrap">
  <div class="modebar">
    <span>DATA-FREE TEST MODE · QW-DASH-008 / QW-INT-002</span>
    <span id="lanPill">LAN: FALLBACK (192.168.1.x:8787)</span>
    <span>v6.0.0-demo1 · MANUAL COMMIT ONLY</span>
  </div>

  <header class="top">
    <div>
      <div style="font-family:monospace;font-size:11px;color:var(--gold);letter-spacing:.12em">QUEBEC WORLD V6 · 3D PROTOTYPE</div>
      <h1>Founder Mobile 3D World</h1>
      <div class="subchips">
        <span class="chip" id="worldChip">3D World</span>
        <span class="chip">40 Crew &amp; 20 Depts</span>
        <span class="chip">LAN &amp; Save/Load</span>
      </div>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button class="btn em" id="despatchBtn" type="button">Despatch +1 Tick</button>
      <button class="btn" id="refreshBtn" type="button">Refresh</button>
    </div>
  </header>

  <section class="kpis">
    <div class="kpi"><small>Tick / Clock</small><b id="kpiTick">T0 · 08:00</b><span id="kpiWeather">Clear · 1.0x</span></div>
    <div class="kpi"><small>Blueprints</small><b id="kpiBp">0</b><span id="kpiBpSub">0 Ex · 0 Int</span></div>
    <div class="kpi"><small>Stockpile</small><b id="kpiStock">W45 · S30</b><span id="kpiThreat">Threat 15%</span></div>
    <div class="kpi"><small>Active Crew</small><b>40 NPCs</b><span>16A·12B·12F</span></div>
  </section>

  <div class="grid">
    <section class="card s7">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
        <h2 style="margin:0">3D Viewport · Zero-Build Start</h2>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          <button class="btn" id="autoBtn" type="button">Auto: ON</button>
          <button class="btn" id="camBtn" type="button">Cam: Orbit</button>
          <button class="btn gold" id="lockBtn" type="button">Island Lock</button>
          <button class="btn sky" id="syncLanBtn" type="button">Sync LAN</button>
        </div>
      </div>

      <div class="vp">
        <canvas id="vpCanvas"></canvas>
        <div class="vp-hud">
          <span id="hudLeft">ZONE_MAINCLEARING · ZONE_ISLANDSITE</span>
          <span id="hudRight">0 Ex · 0 Int · Lock: ON</span>
        </div>
      </div>

      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">
        <button class="btn sky" data-place="Outpost" type="button">Outpost</button>
        <button class="btn sky" data-place="Bridge" type="button">Bridge</button>
        <button class="btn sky" data-place="StorageHall" type="button">StorageHall</button>
        <button class="btn sky" data-place="FortificationWall" type="button">FortificationWall</button>
        <button class="btn" data-zone="Zone_MainClearing" type="button">Zone_MainClearing</button>
        <button class="btn" data-zone="Zone_IslandSite" type="button">Zone_IslandSite</button>
      </div>
    </section>

    <section class="card s5">
      <h2>Audit &amp; Simulation Log #811c9dc5</h2>
      <div class="crew-split">
        <div class="cbox"><strong>16 Fixed A</strong>Zone_MainClearing</div>
        <div class="cbox"><strong>12 Fixed B</strong>Zone_IslandSite</div>
        <div class="cbox"><strong>12 Flex</strong><span id="flexLabel">20s Cooldown</span></div>
      </div>
      <div style="font-size:11px;color:var(--muted);margin-top:10px">20 Faction Departments active · JSON Snapshot &amp; LAN Bridge (192.168.1.x:8787 offline fallback)</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
        <button class="btn em" id="saveJsonBtn" type="button">Save JSON</button>
        <button class="btn" id="loadJsonBtn" type="button">Load JSON</button>
      </div>
      <div class="log" id="simLog"><div>[#811c9dc5 · T0] Zero-build start initialized · 40 NPCs &amp; 20 Depts ready.</div></div>
    </section>
  </div>
</div>

<script>
const SNAP_KEY = "qw_v6_step15_snapshot_811c9dc5";
let d = {
  tick: 0,
  wood: 45,
  stone: 30,
  threat: 15,
  ex: 0,
  intCount: 0,
  auto: true,
  camMode: "Orbit",
  islandLocked: true,
  activeZone: "Zone_MainClearing",
  flexSec: 20,
  logs: ["[#811c9dc5 · T0] Zero-build start initialized · 40 NPCs & 20 Depts ready."]
};

try { const s = JSON.parse(localStorage.getItem(SNAP_KEY)); if (s && typeof s.tick === "number") d = s; } catch (_) {}

function pushLog(msg) {
  d.logs.unshift(`[#811c9dc5 · T${d.tick}] ${msg}`);
  d.logs = d.logs.slice(0, 25);
}

function render() {
  const hh = String(Math.floor((8 * 60 + d.tick * 15) / 60) % 24).padStart(2, "0");
  const mm = String((8 * 60 + d.tick * 15) % 60).padStart(2, "0");
  document.getElementById("kpiTick").textContent = `T${d.tick} · ${hh}:${mm}`;
  document.getElementById("kpiBp").textContent = String(d.ex + d.intCount);
  document.getElementById("kpiBpSub").textContent = `${d.ex} Ex · ${d.intCount} Int`;
  document.getElementById("kpiStock").textContent = `W${d.wood} · S${d.stone}`;
  document.getElementById("kpiThreat").textContent = `Threat ${d.threat}%`;
  document.getElementById("autoBtn").textContent = `Auto: ${d.auto ? "ON" : "OFF"}`;
  document.getElementById("camBtn").textContent = `Cam: ${d.camMode}`;
  document.getElementById("hudLeft").textContent = `${d.activeZone} · Cam: ${d.camMode}`;
  document.getElementById("hudRight").textContent = `${d.ex} Ex · ${d.intCount} Int · Lock: ${d.islandLocked ? "ON" : "OFF"}`;
  document.getElementById("flexLabel").textContent = `${d.flexSec}s Cooldown`;
  document.getElementById("simLog").innerHTML = d.logs.map(x => `<div>${x}</div>`).join("");
}

document.querySelectorAll("[data-place]").forEach(b => {
  b.onclick = () => {
    if (d.activeZone === "Zone_IslandSite" && d.islandLocked) {
      pushLog("Zone_IslandSite locked — toggle Island Lock to place on island.");
      render();
      return;
    }
    d.ex += 1;
    if (d.ex % 2 === 0) d.intCount += 1;
    d.wood = Math.max(0, d.wood - 4);
    d.stone = Math.max(0, d.stone - 3);
    pushLog(`Placed ${b.dataset.place} in ${d.activeZone}.`);
    render();
  };
});

document.querySelectorAll("[data-zone]").forEach(b => {
  b.onclick = () => { d.activeZone = b.dataset.zone; pushLog(`Switched zone focus to ${d.activeZone}.`); render(); };
});

document.getElementById("lockBtn").onclick = () => { d.islandLocked = !d.islandLocked; pushLog(`Island Lock set to ${d.islandLocked ? "ON" : "OFF"}.`); render(); };
document.getElementById("autoBtn").onclick = () => { d.auto = !d.auto; pushLog(`Auto-despatch set to ${d.auto ? "ON" : "OFF"}.`); render(); };
document.getElementById("camBtn").onclick = () => { d.camMode = d.camMode === "Orbit" ? "Follow" : "Orbit"; render(); };
document.getElementById("syncLanBtn").onclick = () => {
  document.getElementById("lanPill").textContent = "LAN: FALLBACK (192.168.1.x:8787 synced)";
  pushLog("LAN bridge check complete (offline fallback active).");
  render();
};
document.getElementById("despatchBtn").onclick = () => {
  d.tick += 1; d.wood += 5; d.stone += 4;
  d.flexSec = d.flexSec <= 5 ? 20 : d.flexSec - 5;
  pushLog("Despatched +1 tick across 40 crew (16A·12B·12F) & 20 Depts.");
  render();
};
document.getElementById("refreshBtn").onclick = () => { render(); pushLog("Viewport & counters refreshed."); };
document.getElementById("saveJsonBtn").onclick = () => { try { localStorage.setItem(SNAP_KEY, JSON.stringify(d)); pushLog("Saved JSON snapshot locally."); render(); } catch (_) {} };
document.getElementById("loadJsonBtn").onclick = () => { try { const s = JSON.parse(localStorage.getItem(SNAP_KEY)); if (s) { d = s; pushLog("Loaded JSON snapshot from storage."); render(); } } catch (_) {} };

const vc = document.getElementById("vpCanvas");
const vctx = vc.getContext("2d");
let t = 0;
function drawVp() {
  requestAnimationFrame(drawVp);
  t += 0.02;
  vc.width = vc.clientWidth || 600;
  vc.height = vc.clientHeight || 230;
  const w = vc.width, h = vc.height;
  vctx.fillStyle = "#060d19";
  vctx.fillRect(0, 0, w, h);

  // Main clearing (left) & Island site (right)
  vctx.fillStyle = "#12263d";
  vctx.fillRect(w * 0.08, h * 0.
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
<meta name="theme-color" content="#0d121e" />
<title>Quebec World V6 — Step 16 Glass HUD & Camera Rig Prototype (v6.0.0-demo1)</title>
<script src="https://cdn.tailwindcss.com"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
<style>
:root {
  --glass-blur: 18px;
  --glass-opacity: 0.72;
  --glass-sheen: 0.24;
  --glass-bg: 13, 18, 30;
  --glass-panel: 20, 28, 46;
  --glass-text: 241, 245, 249;
  --glass-muted: 148, 163, 184;
  --glass-accent: 56, 189, 248;
  --glass-border: 255, 255, 255;
}

html, body {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, sans-serif;
  background-color: rgb(var(--glass-bg));
  color: rgb(var(--glass-text));
  user-select: none;
}

#three-stage {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100vh;
  z-index: 0;
  display: block;
}

.glass-surface {
  background: rgba(var(--glass-panel), var(--glass-opacity));
  backdrop-filter: blur(var(--glass-blur)) saturate(145%);
  -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(145%);
  border: 1px solid rgba(var(--glass-border), var(--glass-sheen));
  box-shadow: inset 0 1px 0 0 rgba(var(--glass-border), calc(var(--glass-sheen) * 1.4)), 0 14px 36px -10px rgba(0, 0, 0, 0.45);
}

.glass-subcard {
  background: rgba(var(--glass-bg), calc(var(--glass-opacity) * 0.78));
  border: 1px solid rgba(var(--glass-border), calc(var(--glass-sheen) * 0.75));
}

@keyframes pulseDot {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.45; transform: scale(0.85); }
}
.live-dot { animation: pulseDot 1.8s infinite ease-in-out; }
</style>
</head>
<body>
<canvas id="three-stage" aria-label="Quebec World V6 Step 16 3D Viewport"></canvas>

<div class="relative z-10 w-screen h-screen flex flex-col justify-between p-2.5 sm:p-4 pointer-events-none">
  <!-- Top Bar -->
  <header class="glass-surface rounded-2xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 pointer-events-auto">
    <div class="flex items-center gap-2.5 min-w-0">
      <div class="w-9 h-9 rounded-xl glass-subcard flex items-center justify-center shrink-0 text-sky-400 font-extrabold text-sm">Q6</div>
      <div class="truncate">
        <div class="flex items-center gap-2 flex-wrap">
          <span class="font-bold text-sm sm:text-base tracking-tight">Quebec World V6</span>
          <span class="text-[11px] font-mono px-2 py-0.5 rounded-full glass-subcard text-sky-300">v6.0.0-demo1</span>
          <span class="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 live-dot"></span>
            <span>Demo Guard Active</span>
          </span>
        </div>
        <div class="text-[11px] text-slate-400 truncate">
          Glass HUD &amp; Rig Telemetry · <span id="top-rig-label" class="text-sky-300 font-medium">Exterior Orbit</span> · <span id="top-fps-label" class="font-mono">-- FPS</span> · <span class="font-mono text-sky-300">127.0.0.1:8787 (Sim)</span>
        </div>
      </div>
    </div>

    <div class="flex items-center gap-1.5 sm:gap-2 flex-wrap">
      <button id="btn-hud-mode" type="button" class="px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-sky-500/20 hover:bg-sky-500/30 text-sky-200 border border-sky-400/40 cursor-pointer">
        <span id="hud-mode-label">HUD Mode</span>
      </button>
      <button id="btn-ptt" type="button" class="px-2.5 py-1.5 rounded-xl text-xs font-medium glass-subcard hover:brightness-110 flex items-center gap-1.5 cursor-pointer">
        <span id="ptt-dot" class="w-2 h-2 rounded-full bg-slate-400"></span>
        <span id="ptt-label">PTT</span>
      </button>
      <button id="btn-bookmark" type="button" class="px-2.5 py-1.5 rounded-xl text-xs font-medium glass-subcard hover:brightness-110 cursor-pointer">+ Bookmark</button>
    </div>
  </header>

  <!-- Floating Glass Telemetry & Quick Deck -->
  <div id="floating-glass-hud" class="flex-1 my-2 flex flex-col justify-between pointer-events-none">
    <div class="flex flex-wrap items-start justify-between gap-2">
      <div class="glass-surface rounded-2xl p-3 w-full sm:w-72 pointer-events-auto">
        <div class="flex items-center justify-between mb-1.5">
          <span class="text-[11px] font-semibold uppercase tracking-wider text-sky-300">Glass HUD Telemetry</span>
          <span id="hud-preset-badge" class="text-[10px] font-mono px-2 py-0.5 rounded-full glass-subcard text-slate-200">Obsidian Frost</span>
        </div>
        <div class="grid grid-cols-3 gap-2 text-center">
          <div class="glass-subcard rounded-xl p-2">
            <div id="hud-fps" class="text-sm font-bold font-mono">60</div>
            <div class="text-[10px] text-slate-400">FPS</div>
          </div>
          <div class="glass-subcard rounded-xl p-2">
            <div id="hud-fleet" class="text-sm font-bold font-mono">3/4</div>
            <div class="text-[10px] text-slate-400">Fleet</div>
          </div>
          <div class="glass-subcard rounded-xl p-2">
            <div id="hud-npc" class="text-sm font-bold font-mono">24</div>
            <div class="text-[10px] text-slate-400">NPCs</div>
          </div>
        </div>
        <div class="mt-2 flex items-center justify-between text-[11px] text-slate-400">
          <span>Gateway: <strong class="text-emerald-300 font-mono">127.0.0.1:8787</strong></span>
          <span id="hud-sim-time" class="font-mono">08:00</span>
        </div>
      </div>

      <div class="glass-surface rounded-2xl p-3 pointer-events-auto flex flex-col gap-2 w-full sm:w-64">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-semibold uppercase tracking-wider text-sky-300">Quick Glass Deck</span>
          <span id="bookmark-count" class="text-[10px] font-mono text-emerald-300">0 Pins</span>
        </div>
        <div class="grid grid-cols-2 gap-1.5 text-xs">
          <button type="button" data-rig="orbit" class="hud-rig-btn glass-subcard rounded-xl px-2 py-1.5 text-left hover:brightness-110 cursor-pointer">Orbit Rig</button>
          <button type="button" data-rig="sandton" class="hud-rig-btn glass-subcard rounded-xl px-2 py-1.5 text-left hover:brightness-110 cursor-pointer">Sandton Atrium</button>
          <button type="button" data-rig="penthouse" class="hud-rig-btn glass-subcard rounded-xl px-2 py-1.5 text-left hover:brightness-110 cursor-pointer">Sky Penthouse</button>
          <button type="button" data-rig="fleet" class="hud-rig-btn glass-subcard rounded-xl px-2 py-1.5 text-left hover:brightness-110 cursor-pointer">Fleet Deck</button>
        </div>
        <div id="toast-line" class="text-[11px] font-mono text-amber-300 truncate">Ready · Manual GitHub commit workflow</div>
      </div>
    </div>
  </div>
</div>

<script>
const canvas = document.getElementById("three-stage");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x07101f);
scene.fog = new THREE.Fog(0x07101f, 45, 160);

const camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.2, 400);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);

scene.add(new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 1.35));
const keyLight = new THREE.DirectionalLight(0xfef08a, 1.25);
keyLight.position.set(22, 38, 26);
scene.add(keyLight);

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(140, 140),
  new THREE.MeshStandardMaterial({ color: 0x0f1f36, roughness: 0.88 })
);
ground.rotation.x = -Math.PI / 2;
scene.add(ground);

const grid = new THREE.GridHelper(140, 28, 0x38bdf8, 0x172742);
grid.position.y = 0.02;
scene.add(grid);

const tower = new THREE.Mesh(
  new THREE.BoxGeometry(7, 22, 7),
  new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.3, roughness: 0.3 })
);
tower.position.set(-4, 11, -6);
scene.add(tower);

const penthouse = new THREE.Mesh(
  new THREE.BoxGeometry(9, 4, 9),
  new THREE.MeshStandardMaterial({ color: 0x34d399, metalness: 0.25, roughness: 0.35 })
);
penthouse.position.set(-4, 24, -6);
scene.add(penthouse);

const fleetPad = new THREE.Mesh(
  new THREE.CylinderGeometry(8, 8, 0.6, 24),
  new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.2, roughness: 0.5 })
);
fleetPad.position.set(11, 0.3, 9);
scene.add(fleetPad);

const RIGS = {
  orbit: { label: "Exterior Orbit", pos: [18, 18, 24], look: [0, 6, 0] },
  sandton: { label: "Sandton Atrium", pos: [5, 7, 6], look: [-4, 6, -6] },
  penthouse: { label: "Sky Penthouse", pos: [7, 27, 8], look: [-4, 24, -6] },
  fleet: { label: "Fleet Deck", pos: [20, 9, 19], look: [11, 2, 9] }
};

let activeRig = "orbit";
let targetPos = new THREE.Vector3(...RIGS.orbit.pos);
let targetLook = new THREE.Vector3(...RIGS.orbit.look);
let bookmarks = [];
let compactHud = false;

function setToast(msg) {
  document.getElementById("toast-line").textContent = msg;
}

function applyRig(key) {
  const r = RIGS[key] || RIGS.orbit;
  activeRig = key;
  targetPos.set(...r.pos);
  targetLook.set(...r.look);
  document.getElementById("top-rig-label").textContent = r.label;
  setToast(`Camera rig -> ${r.label}`);
}

document.querySelectorAll(".hud-rig-btn").forEach(btn => {
  btn.onclick = () => applyRig(btn.dataset.rig);
});

document.getElementById("btn-hud-mode").onclick = () => {
  compactHud = !compactHud;
  document.getElementById("hud-mode-label").textContent = compactHud ? "Full HUD" : "HUD Mode";
  document.getElementById("hud-preset-badge").textContent = compactHud ? "Compact HUD" : "Obsidian Frost";
  setToast(compactHud ? "Compact telemetry badge active" : "Obsidian Frost HUD active");
};

document.getElementById("btn-bookmark").onclick = () => {
  bookmarks.push(activeRig);
  document.getElementById("bookmark-count").textContent = `${bookmarks.length} Pins`;
  setToast(`Bookmarked ${RIGS[activeRig].label} (${bookmarks.length} total)`);
};

let pttActive = false;
document.getElementById("btn-ptt").onclick = () => {
  pttActive = !pttActive;
  document.getElementById("ptt-dot").className = pttActive ? "w-2 h-2 rounded-full bg-emerald-400 live-dot" : "w-2 h-2 rounded-full bg-slate-400";
  document.getElementById("ptt-label").textContent = pttActive ? "LIVE" : "PTT";
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = pttActive ? 680 : 440;
    gain.gain.value = 0.03;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.08);
  } catch (_) {}
  setToast(pttActive ? "PTT comms channel keyed (local sim)" : "PTT released
           
/**
 * Connects stereo transport routing, shoreline/NPC road & building steps,
 * and bay drive-through QW-V6-MFGR-TST-... test-run telemetry.
 */
export function createNextStageTelemetryBridge({
  simController = window.simController,
  worldState = window.worldState,
  setStereoZone = null,
  stepShorelineOnce = null,
  toggleBridges = null
} = {}) {
  const testedBayCooldown = new Map();
  const testReceipts = [];

  function emit(type, payload) {
    const entry = {
      type,
      ...payload,
      accounting: {
        unit: 'QBC_INTERNAL_DEMO',
        settlement_disabled: true,
        zar_commercial_separated: true
      },
      at: new Date().toISOString()
    };
    if (typeof window.addItem === 'function') window.addItem(entry);
    if (typeof window.inspectObject === 'function') window.inspectObject(entry);
    if (typeof window.notifyNativeBridge === 'function') window.notifyNativeBridge('haptic', type);
    return entry;
  }

  function syncModeToStereo(mode = 'ON_FOOT') {
    const zoneMap = {
      ON_FOOT: 'Apt Speaker',
      DRIVING: 'Car Cabin Stereo',
      SAILING: 'Boat Helm Stereo',
      FLYING: 'Plane Cockpit Stereo'
    };
    const zone = zoneMap[mode] || 'Apt Speaker';
    if (typeof setStereoZone === 'function') {
      setStereoZone(zone);
    }
    return zone;
  }

  function stepRoadAndNpc(dt = 0.016, amount = 0.1) {
    if (typeof stepShorelineOnce === 'function') {
      stepShorelineOnce(amount);
    }
    if (simController && Array.isArray(simController.npcJobs)) {
      for (const job of simController.npcJobs) {
        if (job.status !== 'COMPLETE') {
          job.progress = Math.min(1, Number((job.progress + dt * amount).toFixed(3)));
          if (job.progress >= 1) job.status = 'COMPLETE';
        }
      }
    }
  }

  function evaluateBayTestRun({ bayId, bayName, track = 'QW-V6-RD13', completed = true, vehicleId = 'VEH-01-HEAVY', speed = 0 }) {
    if (!bayId || !completed) return null;
    const now = Date.now();
    const lastTs = testedBayCooldown.get(bayId) || 0;
    if (now - lastTs < 8000) return null; // Prevent duplicate receipts every frame
    testedBayCooldown.set(bayId, now);

    const passed = speed <= 45;
    const receiptId = `QW-V6-MFGR-TST-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
    const receipt = {
      receipt_id: receiptId,
      bayId,
      bayName,
      vehicleId,
      prototype_track: track,
      result: passed ? 'PASS' : 'OVERSPEED_WARN',
      speed: Number(speed.toFixed(1)),
      planetIndex: worldState?.planetIndex ?? 0
    };
    testReceipts.unshift(receipt);
    emit('BAY_TEST_RECEIPT_MINTED', receipt);
    return receipt;
  }

  return {
    syncModeToStereo,
    stepRoadAndNpc,
    toggleBridges,
    evaluateBayTestRun,
    getTestReceipts: () => testReceipts.slice()
  };
}
  const VALID_RESEARCH_TRACKS = new Set([
  'QW-V6-RD11', 'QW-V6-RD12', 'QW-V6-RD13',
  'QW-V6-RD14', 'QW-V6-RD15', 'QW-V6-RD16',
  'QW-V6-RD17', 'QW-V6-RD18', 'QW-V6-RD19'
]);

const DEFAULT_TEST_BAYS = [
  { id: 'TST-TWR-01', x: 18, z: -28, radius: 6.5, track: 'QW-V6-RD17', speed: 175, thermal: 0.64, energy: -4.8, wear: 0.025, rust: 0.005 },
  { id: 'TST-LAB-02', x: -24, z: -18, radius: 8.5, track: 'QW-V6-RD13', speed: 148, thermal: 0.72, energy: -5.5, wear: 0.035, rust: 0.010 },
  { id: 'TST-HNG-03', x: 52, z: 18, radius: 11.5, track: 'QW-V6-RD18', speed: 190, thermal: 0.61, energy: -7.2, wear: 0.030, rust: 0.006 },
  { id: 'TST-DOCK-04', x: -36, z: -8, radius: 8.5, track: 'QW-V6-RD11', speed: 68, thermal: 0.49, energy: 3.4, wear: 0.020, rust: 0.035 }
];

function clampNumber(val, min, max, fallback) {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

export function buildClampedMfgrReceipt(data = {}) {
  const track = VALID_RESEARCH_TRACKS.has(data.track) ? data.track : 'QW-V6-RD13';
  const suffix = Math.random().toString(36).slice(2, 10).toUpperCase();
  return {
    type: 'MFGR_RECEIPT_ISSUED',
    receipt_id: `QW-V6-MFGR-${suffix}`,
    vehicle_id: String(data.vehicleId || 'VEH-CAR-01'),
    prototype_track: track,
    platform: data.platform || 'web_lan',
    ironState: {
      ironUpgradeTier: Math.round(clampNumber(data.ironUpgradeTier, 0, 4, 1)),
      addedIronMassKg: Number(clampNumber(data.addedIronMassKg, 0, 2500, 25).toFixed(2)),
      wearAmount: Number(clampNumber(data.wearAmount, 0, 1, 0.1).toFixed(3)),
      rustMaskStrength: Number(clampNumber(data.rustMaskStrength, 0, 1, 0.05).toFixed(3)),
      energyStorageKwh: Number(clampNumber(data.energyStorageKwh, 0, 500, 18).toFixed(2))
    },
    accounting: {
      unit: 'QBC_INTERNAL_DEMO',
      settlement_disabled: true,
      zar_commercial_separated: true
    },
    engineeringReviewRequired: true,
    issuedAt: new Date().toISOString()
  };
}

export function createBayReceiptSyncController({
  gatewayUrl = '',
  bays = DEFAULT_TEST_BAYS
} = {}) {
  const bayState = {
    lastVehicleId: null,
    activeInsideBayIds: new Set()
  };

  async function postEventToGateway(payload) {
    if (typeof window.addItem === 'function') window.addItem(payload);
    if (typeof window.inspectObject === 'function') window.inspectObject(payload);
    if (!gatewayUrl) return null;

    try {
      const res = await fetch(`${gatewayUrl.replace(/\/$/, '')}/api/v1/world/events`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': `EVT-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
        },
        body: JSON.stringify(payload)
      });
      return res.ok ? await res.json().catch(() => ({ ok: true })) : null;
    } catch {
      return null;
    }
  }

  function update(pos) {
    const ctrl = window.simController;
    if (!pos || !ctrl || !ctrl.possessedVehicleId) return null;

    const vehId = ctrl.possessedVehicleId;
    if (bayState.lastVehicleId !== vehId) {
      bayState.lastVehicleId = vehId;
      bayState.activeInsideBayIds.clear();
    }

    for (const bay of bays) {
      const dist = Math.hypot((pos.x || 0) - bay.x, (pos.z || 0) - bay.z);
      if (dist <= bay.radius) {
        if (!bayState.activeInsideBayIds.has(bay.id)) {
          bayState.activeInsideBayIds.add(bay.id);
          if (typeof window.recordVehicleTestRun === 'function') {
            const receipt = window.recordVehicleTestRun({
              vehicleId: vehId,
              facilityId: bay.id,
              track: bay.track,
              peakSpeedKmh: bay.speed,
              thermalLoad: bay.thermal,
              energyDeltaKwh: bay.energy,
              wearDelta: bay.wear,
              rustDelta: bay.rust,
              qbcEvalFee: 50
            });
            postEventToGateway(receipt);
            return receipt;
          }
        }
      } else if (dist > bay.radius + 2.5) {
        bayState.activeInsideBayIds.delete(bay.id);
      }
    }
    return null;
  }

  return {
    update,
    postEventToGateway,
    buildClampedMfgrReceipt
  };
}
  const BASE_URL = process.env.LAN_GATEWAY_URL || 'http://127.0.0.1:8787';

async function postJson(path, body, idempotencyKey) {
  const headers = { 'Content-Type': 'application/json' };
  if (idempotencyKey) headers['Idempotency-Key'] = idempotencyKey;

  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body)
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text };
  }
  return { status: res.status, ok: res.ok, json };
}

async function runVerification() {
  console.log('1. Checking /api/v1/world/health ...');
  const healthRes = await fetch(`${BASE_URL}/api/v1/world/health`);
  console.log('Health status:', healthRes.status, await healthRes.text());

  console.log('2. Verifying snapshot coordinate echo ...');
  const snapKey = `SNAP-VERIFY-${Date.now()}`;
  const snapRes = await postJson(
    '/api/v1/city/snapshot',
    {
      playerId: 'PLAYER-TEST-01',
      reason: 'VERIFY_SNAPSHOT_COORDS',
      position: { x: 24.5, y: 0.25, z: -12.0, yaw: 1.57 }
    },
    snapKey
  );
  console.log('Snapshot response:', snapRes.status, snapRes.json);

  console.log('3. Testing idempotent POST /api/v1/vehicles/mint-receipt ...');
  const mintKey = `MINT-VERIFY-${Date.now()}`;
  const mintPayload = {
    playerId: 'PLAYER-BUYER',
    receiptId: process.env.TEST_RECEIPT_ID || 'QW-V6-MFGR-20261207-00551'
  };
  const mintFirst = await postJson('/api/v1/vehicles/mint-receipt', mintPayload, mintKey);
  const mintReplay = await postJson('/api/v1/vehicles/mint-receipt', mintPayload, mintKey);
  console.log('Mint first:', mintFirst.status, mintFirst.json);
  console.log('Mint replay:', mintReplay.status, mintReplay.json);

  console.log('4. Testing idempotent POST /api/market/listings/:id/buy ...');
  const listingId = process.env.TEST_LISTING_ID || 'LST-196000';
  const buyKey = `BUY-VERIFY-${Date.now()}`;
  const buyPayload = { buyerId: 'PLAYER-BUYER' };
  const buyFirst = await postJson(`/api/market/listings/${listingId}/buy`, buyPayload, buyKey);
  const buyReplay = await postJson(`/api/market/listings/${listingId}/buy`, buyPayload, buyKey);
  console.log('Buy first:', buyFirst.status, buyFirst.json);
  console.log('Buy replay:', buyReplay.status, buyReplay.json);
}

runVerification().catch((err) => {
  console.error('Verification failed:', err);
  process.exitCode = 1;
});
  import http from 'node:http';
import os from 'node:os';
import { randomUUID } from 'node:crypto';
import pg from 'pg';

const { Pool } = pg;

const PORT = Number(process.env.PORT || 8787);
const HOST = process.env.HOST || '0.0.0.0';
const DATABASE_URL = process.env.DATABASE_URL || '';

const ALLOWED_TRACKS = new Set([
  'QW-V6-RD11',
  'QW-V6-RD12',
  'QW-V6-RD13',
  'QW-V6-RD14',
  'QW-V6-RD15',
  'QW-V6-RD16',
  'QW-V6-RD17',
  'QW-V6-RD18',
  'QW-V6-RD19'
]);

const TIER_DEFAULTS = {
  LAN_SANDBOX: { maxGarageSlots: 12, dailyMintLimit: 5 },
  SUPPORTER: { maxGarageSlots: 60, dailyMintLimit: 25 },
  WORKSHOP: { maxGarageSlots: 120, dailyMintLimit: 200 },
  STUDIO: { maxGarageSlots: 9999, dailyMintLimit: 9999 }
};

const pool = DATABASE_URL ? new Pool({ connectionString: DATABASE_URL }) : null;

// In-memory fallback store when DATABASE_URL is unset or offline
const memStore = {
  idempotency: new Map(),
  events: [],
  eventSeq: 0,
  sseClients: new Set(),
  receipts: new Map([
    [
      'QW-V6-MFGR-20261207-00551',
      {
        receipt_id: 'QW-V6-MFGR-20261207-00551',
        vehicle_id: 'VEH-CAR-01',
        prototype_track: 'QW-V6-RD13',
        iron_upgrade_tier: 2,
        added_iron_mass_kg: 140,
        wear_amount: 0.06,
        rust_mask_strength: 0.02,
        energy_storage_kwh: 48,
        is_consumed: false,
        consumed_by_player_id: null,
        consumed_at: null
      }
    ]
  ]),
  wallets: new Map([
    ['PLAYER-BUYER', { player_id: 'PLAYER-BUYER', soft_currency: 50000 }],
    ['PLAYER-SELLER', { player_id: 'PLAYER-SELLER', soft_currency: 10000 }]
  ]),
  vehicles: new Map([
    [
      'VEH-INST-196000',
      {
        instance_id: 'VEH-INST-196000',
        player_id: 'PLAYER-SELLER',
        vehicle_id: 'VEH-CAR-01',
        mfgr_receipt_id: 'QW-V6-MFGR-SEED-196000',
        active_track_code: 'QW-V6-RD13',
        status: 'IN_MARKET',
        iron_upgrade_tier: 1,
        added_iron_mass_kg: 80,
        wear_amount: 0.05,
        rust_mask_strength: 0.01,
        energy_storage_kwh: 40
      }
    ]
  ]),
  listings: new Map([
    [
      'LST-196000',
      {
        listing_id: 'LST-196000',
        instance_id: 'VEH-INST-196000',
        seller_id: 'PLAYER-SELLER',
        listing_type: 'FIXED_PRICE',
        buyout_price: 2500,
        status: 'ACTIVE',
        expires_at: new Date(Date.now() + 72 * 3600 * 1000).toISOString()
      }
    ]
  ]),
  entitlements: new Map([
    [
      'PLAYER-BUYER',
      {
        player_id: 'PLAYER-BUYER',
        tier_code: 'WORKSHOP',
        billing_mode: 'QBC_INTERNAL_DEMO_ZAR_SEPARATED',
        max_garage_slots: 120,
        daily_mint_limit: 200,
        allowed_tracks: Array.from(ALLOWED_TRACKS),
        expires_at: null
      }
    ],
    [
      'PLAYER-SELLER',
      {
        player_id: 'PLAYER-SELLER',
        tier_code: 'LAN_SANDBOX',
        billing_mode: 'QBC_INTERNAL_DEMO_ZAR_SEPARATED',
        max_garage_slots: 12,
        daily_mint_limit: 5,
        allowed_tracks: Array.from(ALLOWED_TRACKS),
        expires_at: null
      }
    ]
  ]),
  ledger: []
};

function getLanIpv4() {
  const nets = os.networkInterfaces();
  const ips = [];
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) ips.push(net.address);
    }
  }
  return ips;
}

function broadcastSse(eventName, payload) {
  memStore.eventSeq += 1;
  const id = String(memStore.eventSeq);
  const frameObj = {
    id,
    event: eventName,
    payload,
    accounting: {
      unit: 'QBC_INTERNAL_DEMO',
      settlement_disabled: true,
      zar_commercial_separated: true
    },
    at: new Date().toISOString()
  };
  memStore.events.push(frameObj);
  if (memStore.events.length > 500) memStore.events.shift();

  const wire = `id: ${id}\nevent: ${eventName}\ndata: ${JSON.stringify(frameObj)}\n\n`;
  for (const res of memStore.sseClients) {
    try {
      res.write(wire);
    } catch {
      memStore.sseClients.delete(res);
    }
  }
  return frameObj;
}

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Idempotency-Key, Last-Event-ID'
  });
  res.end(JSON.stringify(data));
}

async function readJsonBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  return JSON.parse(raw);
}

async function assertEntitlementAndQuotaPg(client, { playerId, prototypeTrack, isNewGarageSlot, enforceDailyMint = true }) {
  await client.query(
    `INSERT INTO account_entitlements (player_id)
     VALUES ($1)
     ON CONFLICT (player_id) DO NOTHING`,
    [playerId]
  );

  const entRes = await client.query(
    `SELECT player_id, tier_code, billing_mode, max_garage_slots,
            daily_mint_limit, allowed_tracks, expires_at
     FROM account_entitlements
     WHERE player_id = $1
     FOR UPDATE`,
    [playerId]
  );
  const ent = entRes.rows[0];
  if (ent.expires_at && new Date(ent.expires_at).getTime() <= Date.now()) {
    throw new Error('ENTITLEMENT_EXPIRED');
  }

  const allowedTracks = Array.isArray(ent.allowed_tracks)
    ? ent.allowed_tracks.map(String)
    : Array.from(ALLOWED_TRACKS);

  if (allowedTracks.length > 0 && !allowedTracks.includes(prototypeTrack)) {
    throw new Error('PROTOTYPE_TRACK_NOT_ENTITLED');
  }

  const garageRes = await client.query(
    `SELECT COUNT(*)::int AS used_count FROM owned_vehicles WHERE player_id = $1`,
    [playerId]
  );
  const garageUsed = Number(garageRes.rows[0]?.used_count ?? 0);
  const garageMax = Number(ent.max_garage_slots ?? 12);
  if (isNewGarageSlot && garageUsed >= garageMax) {
    throw new Error('GARAGE_SLOT_QUOTA_EXCEEDED');
  }

  const mintRes = await client.query(
    `SELECT COUNT(*)::int AS mint_count
     FROM manufacturing_receipts
     WHERE consumed_by_player_id = $1
       AND is_consumed = TRUE
       AND consumed_at >= NOW() - INTERVAL '24 hours'`,
    [playerId]
  );
  const mintsUsedToday = Number(mintRes.rows[0]?.mint_count ?? 0);
  const dailyMintLimit = Number(ent.daily_mint_limit ?? 5);
  if (enforceDailyMint && mintsUsedToday >= dailyMintLimit) {
    throw new Error('DAILY_MFGR_MINT_QUOTA_EXCEEDED');
  }

  return {
    tierCode: ent.tier_code,
    billingMode: ent.billing_mode,
    garageUsed,
    garageMax,
    mintsUsedToday,
    dailyMintLimit,
    allowedTracks
  };
}

function assertEntitlementAndQuotaMemory({ playerId, prototypeTrack, isNewGarageSlot, enforceDailyMint = true }) {
  let ent = memStore.entitlements.get(playerId);
  if (!ent) {
    ent = {
      player_id: playerId,
      tier_code: 'LAN_SANDBOX',
      billing_mode: 'QBC_INTERNAL_DEMO_ZAR_SEPARATED',
      max_garage_slots: TIER_DEFAULTS.LAN_SANDBOX.maxGarageSlots,
      daily_mint_limit: TIER_DEFAULTS.LAN_SANDBOX.dailyMintLimit,
      allowed_tracks: Array.from(ALLOWED_TRACKS),
      expires_at: null
    };
    memStore.entitlements.set(playerId, ent);
  }

  if (ent.expires_at && new Date(ent.expires_at).getTime() <= Date.now()) {
    throw new Error('ENTITLEMENT_EXPIRED');
  }
  if (Array.isArray(ent.allowed_tracks) && !ent.allowed_tracks.includes(prototypeTrack)) {
    throw new Error('PROTOTYPE_TRACK_NOT_ENTITLED');
  }

  let garageUsed = 0;
  for (const v of memStore.vehicles.values()) {
    if (v.player_id === playerId) garageUsed += 1;
  }
  const garageMax = Number(ent.max_garage_slots ?? 12);
  if (isNewGarageSlot && garageUsed >= garageMax) {
    throw new Error('GARAGE_SLOT_QUOTA_EXCEEDED');
  }

  const cutoff = Date.now() - 24 * 3600 * 1000;
  let mintsUsedToday = 0;
  for (const r of memStore.receipts.values()) {
    if (r.is_consumed && r.consumed_by_player_id === playerId && r.consumed_at && new Date(r.consumed_at).getTime() >= cutoff) {
      mintsUsedToday += 1;
    }
  }
  const dailyMintLimit = Number(ent.daily_mint_limit ?? 5);
  if (enforceDailyMint && mintsUsedToday >= dailyMintLimit) {
    throw new Error('DAILY_MFGR_MINT_QUOTA_EXCEEDED');
  }

  return {
    tierCode: ent.tier_code,
    billingMode: ent.billing_mode,
    garageUsed,
    garageMax,
    mintsUsedToday,
    dailyMintLimit,
    allowedTracks: ent.allowed_tracks
  };
}

async function handleMintReceipt({ playerId, receiptId, idempotencyKey }) {
  if (!playerId || !receiptId) throw new Error('MISSING_PLAYER_OR_RECEIPT');
  if (!idempotencyKey) throw new Error('MISSING_IDEMPOTENCY_KEY');

  if (pool) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const idemRes = await client.query(
        `SELECT response_json FROM idempotency_records WHERE idempotency_key = $1`,
        [idempotencyKey]
      );
      if (idemRes.rowCount > 0) {
        await client.query('COMMIT');
        return { ...idemRes.rows[0].response_json, idempotentReplay: true, persistenceMode: 'POSTGRES_ACID' };
      }

      const recRes = await client.query(
        `SELECT receipt_id, vehicle_id, prototype_track, iron_upgrade_tier,
                added_iron_mass_kg, wear_amount, rust_mask_strength, energy_storage_kwh, is_consumed
         FROM manufacturing_receipts WHERE receipt_id = $1 FOR UPDATE`,
        [receiptId]
      );
      if (recRes.rowCount === 0) throw new Error('RECEIPT_NOT_FOUND');
      const rec = recRes.rows[0];
      if (rec.is_consumed) throw new Error('RECEIPT_ALREADY_CONSUMED');
      if (!ALLOWED_TRACKS.has(rec.prototype_track)) throw new Error('INVALID_PROTOTYPE_TRACK');

      const snap = await assertEntitlementAndQuotaPg(client, {
        playerId,
        prototypeTrack: rec.prototype_track,
        isNewGarageSlot: true,
        enforceDailyMint: true
      });

      const instanceId = `VEH-${randomUUID().slice(0, 8).toUpperCase()}`;
      await client.query(
        `INSERT INTO owned_vehicles (
           instance_id, player_id, vehicle_id, mfgr_receipt_id, active_track_code,
           status, iron_upgrade_tier, added_iron_mass_kg, wear_amount, rust_mask_strength, energy_storage_kwh
         ) VALUES ($1, $2, $3, $4, $5, 'IN_GARAGE', $6, $7, $8, $9, $10)`,
        [
          instanceId,
          playerId,
          rec.vehicle_id,
          rec.receipt_id,
          rec.prototype_track,
          rec.iron_upgrade_tier,
          rec.added_iron_mass_kg,
          rec.wear_amount,
          rec.rust_mask_strength,
          rec.energy_storage_kwh
        ]
      );

      await client.query(
        `UPDATE manufacturing_receipts
         SET is_consumed = TRUE, consumed_by_player_id = $1, consumed_at = NOW()
         WHERE receipt_id = $2`,
        [playerId, rec.receipt_id]
      );

      await client.query(
        `INSERT INTO currency_ledger (player_id, delta_soft, delta_premium, reason, reference_id, idempotency_key)
         VALUES ($1, 0, 0, 'MFGR_RECEIPT_MINTED', $2, $3)`,
        [playerId, `${rec.receipt_id}:${instanceId}`, idempotencyKey]
      );

      const responsePayload = {
        ok: true,
        persistenceMode: 'POSTGRES_ACID',
        idempotentReplay: false,
        receiptId: rec.receipt_id,
        instanceId,
        vehicleId: rec.vehicle_id,
        prototypeTrack: rec.prototype_track,
        entitlement: {
          ...snap,
          garageUsed: snap.garageUsed + 1,
          mintsUsedToday: snap.mintsUsedToday + 1
        },
        accounting: {
          unit: 'QBC_INTERNAL_DEMO',
          settlement_disabled: true,
          zar_commercial_separated: true
        }
      };

      await client.query(
        `INSERT INTO idempotency_records (idempotency_key, response_json) VALUES ($1, $2::jsonb)`,
        [idempotencyKey, JSON.stringify(responsePayload)]
      );

      await client.query('COMMIT');
      broadcastSse('VEHICLE_MINTED', responsePayload);
      return responsePayload;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  // In-memory LAN fallback
  if (memStore.idempotency.has(idempotencyKey)) {
    return { ...memStore.idempotency.get(idempotencyKey), idempotentReplay: true, persistenceMode: 'LAN_IN_MEMORY' };
  }
  const rec = memStore.receipts.get(receiptId);
  if (!rec) throw new Error('RECEIPT_NOT_FOUND');
  if (rec.is_consumed) throw new Error('RECEIPT_ALREADY_CONSUMED');
  if (!ALLOWED_TRACKS.has(rec.prototype_track)) throw new Error('INVALID_PROTOTYPE_TRACK');

  const snap = assertEntitlementAndQuotaMemory({
    playerId,
    prototypeTrack: rec.prototype_track,
    isNewGarageSlot: true,
    enforceDailyMint: true
  });

  const instanceId = `VEH-${randomUUID().slice(0, 8).toUpperCase()}`;
  const vehRow = {
    instance_id: instanceId,
    player_id: playerId,
    vehicle_id: rec.vehicle_id,
    mfgr_receipt_id: rec.receipt_id,
    active_track_code: rec.prototype_track,
    status: 'IN_GARAGE',
    iron_upgrade_tier: rec.iron_upgrade_tier,
    added_iron_mass_kg: rec.added_iron_mass_kg,
    wear_amount: rec.wear_amount,
    rust_mask_strength: rec.rust_mask_strength,
    energy_storage_kwh: rec.energy_storage_kwh
  };
  memStore.vehicles.set(instanceId, vehRow);
  rec.is_consumed = true;
  rec.consumed_by_player_id = playerId;
  rec.consumed_at = new Date().toISOString();

  const responsePayload = {
    ok: true,
    persistenceMode: 'LAN_IN_MEMORY',
    idempotentReplay: false,
    receiptId: rec.receipt_id,
    instanceId,
    vehicleId: rec.vehicle_id,
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Quebec World V6 — Wardrobe, Body Types &amp; Store Demo</title>
  <style>
    :root {
      --bg-dark: #0a0c10;
      --panel-bg: rgba(16, 22, 34, 0.9);
      --border-color: #1e293b;
      --accent-blue: #38bdf8;
      --accent-gold: #f59e0b;
      --accent-green: #10b981;
      --accent-red: #f87171;
      --text-main: #f8fafc;
      --text-muted: #94a3b8;
      --slot-bg: #131d31;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
      user-select: none;
    }

    body {
      background-color: var(--bg-dark);
      color: var(--text-main);
      overflow: hidden;
      width: 100vw;
      height: 100vh;
    }

    #canvas-container {
      position: absolute;
      inset: 0;
      z-index: 1;
    }

    #wardrobe-interface {
      position: absolute;
      inset: 0;
      z-index: 10;
      display: grid;
      grid-template-columns: 345px 1fr 415px;
      gap: 20px;
      padding: 20px;
      pointer-events: none;
    }

    .ui-panel {
      background: var(--panel-bg);
      backdrop-filter: blur(12px);
      border: 1px solid var(--border-color);
      border-radius: 12px;
      padding: 16px;
      pointer-events: auto;
      display: flex;
      flex-direction: column;
      gap: 11px;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.55);
      max-height: calc(100vh - 40px);
    }

    h2 {
      font-size: 0.95rem;
      text-transform: uppercase;
      letter-spacing: 1.2px;
      color: var(--accent-blue);
      border-bottom: 1px solid var(--border-color);
      padding-bottom: 8px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
    }

    .mode-badge {
      font-size: 0.64rem;
      padding: 2px 8px;
      border-radius: 999px;
      background: rgba(56, 189, 248, 0.14);
      color: var(--accent-blue);
      border: 1px solid rgba(56, 189, 248, 0.35);
      letter-spacing: 0.4px;
      white-space: nowrap;
    }

    .body-switcher {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px;
      background: rgba(0, 0, 0, 0.35);
      border: 1px solid var(--border-color);
      border-radius: 8px;
      padding: 6px;
    }

    .body-btn {
      background: var(--slot-bg);
      border: 1px solid var(--border-color);
      color: var(--text-muted);
      padding: 6px 10px;
      border-radius: 6px;
      font-size: 0.75rem;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.15s ease;
    }

    .body-btn.active {
      background: var(--accent-blue);
      color: #041019;
      border-color: var(--accent-blue);
    }

    .wallet-bar {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      background: rgba(0, 0, 0, 0.35);
      border: 1px solid var(--border-color);
      border-radius: 8px;
      padding: 9px 10px;
    }

    .wallet-stat {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .wallet-label {
      font-size: 0.66rem;
      color: var(--text-muted);
      text-transform: uppercase;
    }

    .wallet-val {
      font-size: 0.9rem;
      font-weight: 700;
      color: var(--accent-gold);
    }

    .sandbox-controls {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
    }

    .equipment-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
    }

    .equip-slot {
      background: var(--slot-bg);
      border: 1px dashed #334155;
      border-radius: 8px;
      min-height: 64px;
      padding: 7px 8px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      cursor: pointer;
      transition: all 0.16s ease;
    }

    .equip-slot.active {
      border: 1px solid var(--accent-blue);
      background: rgba(56, 189, 248, 0.12);
    }

    .equip-slot .slot-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.63rem;
      color: var(--text-muted);
      text-transform: uppercase;
    }

    .tint-dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.45);
      display: inline-block;
    }

    .equip-slot .item-name {
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--text-main);
      line-height: 1.2;
    }

    .stats-container,
    .gate-box,
    .presets-box,
    .color-picker-section {
      background: rgba(0, 0, 0, 0.32);
      border: 1px solid rgba(30, 41, 59, 0.85);
      border-radius: 8px;
      padding: 9px 11px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .stat-row {
      display: flex;
      justify-content: space-between;
      font-size: 0.79rem;
    }

    .stat-value {
      color: var(--accent-gold);
      font-weight: 700;
    }

    .gate-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
    }

    .gate-select {
      flex: 1;
      background: var(--slot-bg);
      border: 1px solid var(--border-color);
      color: var(--text-main);
      border-radius: 6px;
      padding: 5px 8px;
      font-size: 0.74rem;
      outline: none;
    }

    .gate-badge {
      font-size: 0.65rem;
      font-weight: 700;
      padding: 3px 8px;
      border-radius: 999px;
      text-transform: uppercase;
      white-space: nowrap;
    }

    .gate-badge.pass {
      background: rgba(16, 185, 129, 0.16);
      color: var(--accent-green);
      border: 1px solid rgba(16, 185, 129, 0.4);
    }

    .gate-badge.fail {
      background: rgba(248, 113, 113, 0.16);
      color: var(--accent-red);
      border: 1px solid rgba(248, 113, 113, 0.4);
    }

    .gate-checks {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 6px;
    }

    .gate-metric {
      background: var(--slot-bg);
      border: 1px solid var(--border-color);
      border-radius: 6px;
      padding: 5px 6px;
      display: flex;
      flex-direction: column;
      gap: 2px;
      font-size: 0.67rem;
    }

    .gate-metric.met {
      border-color: rgba(16, 185, 129, 0.45);
    }

    .gate-metric.unmet {
      border-color: rgba(248, 113, 113, 0.45);
    }

    .gate-metric-title {
      color: var(--text-muted);
      font-size: 0.62rem;
    }

    .gate-metric-val {
      font-weight: 700;
      color: var(--text-main);
    }

    .gate-summary {
      font-size: 0.71rem;
      line-height: 1.25;
    }

    .gate-summary.pass {
      color: var(--accent-green);
    }

    .gate-summary.fail {
      color: var(--accent-red);
    }

    .preset-row-create {
      display: flex;
      gap: 6px;
    }

    .preset-input {
      flex: 1;
      background: var(--slot-bg);
      border: 1px solid var(--border-color);
      color: var(--text-main);
      border-radius: 6px;
      padding: 5px 8px;
      font-size: 0.75rem;
      user-select: text;
      outline: none;
    }

    .preset-list {
      display: flex;
      flex-direction: column;
      gap: 5px;
      max-height: 84px;
      overflow-y: auto;
    }

    .preset-chip {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      background: var(--slot-bg);
      border: 1px solid var(--border-color);
      border-radius: 6px;
      padding: 5px 8px;
      font-size: 0.74rem;
    }

    .preset-name {
      flex: 1;
      cursor: pointer;
      font-weight: 600;
    }

    .preset-name:hover {
      color: var(--accent-blue);
    }

    .filter-strip {
      display: flex;
      gap: 5px;
      overflow-x: auto;
      padding-bottom: 3px;
    }

    .tab-btn {
      background: var(--slot-bg);
      border: 1px solid var(--border-color);
      color: var(--text-muted);
      padding: 5px 9px;
      border-radius: 6px;
      font-size: 0.7rem;
      cursor: pointer;
      white-space: nowrap;
    }

    .tab-btn.active {
      background: var(--accent-blue);
      color: #041019;
      font-weight: 700;
      border-color: var(--accent-blue);
    }

    .store-btn.active {
      background: rgba(245, 158, 11, 0.2);
      color: var(--accent-gold);
      border-color: var(--accent-gold);
      font-weight: 700;
    }

    .inventory-list {
      flex: 1;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding-right: 4px;
    }

    .inventory-item {
      background: var(--slot-bg);
      border: 1px solid var(--border-color);
      border-radius: 8px;
      padding: 9px 10px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      transition: border-color 0.16s;
    }

    .inventory-item:hover {
      border-color: var(--accent-blue);
    }

    .inventory-item.equipped {
      border-color: var(--accent-gold);
    }

    .inventory-item.locked {
      opacity: 0.92;
      border-style: dashed;
    }

    .item-info h4 {
      font-size: 0.82rem;
      color: var(--text-main);
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }

    .store-tag {
      font-size: 0.61rem;
      padding: 1px 6px;
      border-radius: 4px;
      background: rgba(148, 163, 184, 0.15);
      color: var(--text-muted);
    }

    .fit-tag {
      font-size: 0.6rem;
      padding: 1px 5px;
      border-radius: 4px;
      background: rgba(56, 189, 248, 0.12);
      color: var(--accent-blue);
      text-transform: uppercase;
    }

    .item-info p {
      font-size: 0.68rem;
      color: var(--text-muted);
      margin-top: 2px;
    }

    .item-actions {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 4px;
      min-width: 84px;
    }

    .color-header {
      display: flex;
      justify-content: space-between;
      font-size: 0.74rem;
      color: var(--text-muted);
    }

    .color-options {
      display: flex;
      gap: 10px;
      align-items: center;
    }

    .color-swatch {
      width: 25px;
      height: 25px;
      border-radius: 50%;
      cursor: pointer;
      border: 2px solid transparent;
      transition: transform 0.15s;
    }

    .color-swatch.selected {
      border-color: #ffffff;
      transform: scale(1.12);
    }

    .center-space {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      align-items: center;
      pointer-events: none;
      padding-bottom: 10px;
    }

    .status-toast {
      background: rgba(16, 22, 34, 0.88);
      border: 1px solid var(--border-color);
      color: var(--text-main);
      padding: 6px 14px;
      border-radius: 999px;
      font-size: 0.75rem;
      max-width: 100%;
      text-align: center;
    }

    .action-bar {
      pointer-events: auto;
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      justify-content: center;
    }

    .btn {
      background: var(--accent-blue);
      color: #041019;
      border: none;
      padding: 7px 14px;
      border-radius: 7px;
      font-weight: 700;
      font-size: 0.75rem;
      cursor: pointer;
      transition: background-color 0.15s, transform 0.1s;
    }

    .btn:hover:not(:disabled) {
      background: #7dd3fc;
    }

    .btn:active:not(:disabled) {
      transform: scale(0.97);
    }

    .btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .btn-unlock {
      background: var(--accent-gold);
      color: #09090b;
    }

    .btn-unlock:hover:not(:disabled) {
      background: #fbbf24;
    }

    .btn-secondary {
      background: transparent;
      border: 1px solid var(--border-color);
      color: var(--text-main);
    }

    .btn-secondary:hover:not(:disabled) {
      background: rgba(255, 255, 255, 0.06);
    }

    .btn-mini {
      padding: 4px 8px;
      font-size: 0.67rem;
      border-radius: 5px;
    }
  </style>
  <script type="importmap">
    {
      "imports": {
        "three": "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js",
        "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"
      }
    }
  </script>
</head>
<body>
  <div id="canvas-container"></div>

  <div id="wardrobe-interface">
    <!-- Left Panel: Body Switcher, Wallet, 6 Slots, Stats, District Gate & Presets -->
    <div class="ui-panel">
      <h2>
        Wardrobe &amp; Rig
        <span class="mode-badge" id="loader-mode-badge">Procedural Fallback</span>
      </h2>

      <div class="body-switcher" role="group" aria-label="Body Type Switcher">
        <button class="body-btn active" id="body-male-btn" type="button">Male Body</button>
        <button class="body-btn" id="body-female-btn" type="button">Female Body</button>
      </div>

      <div class="wallet-bar">
        <div class="wallet-stat">
          <span class="wallet-label">Demo Balance</span>
          <span class="wallet-val" id="demo-credits-val">1,200 QBC</span>
        </div>
        <div class="wallet-stat">
          <span class="wallet-label">District Rep</span>
          <span class="wallet-val" id="district-rep-val">+15%</span>
        </div>
      </div>

      <div class="sandbox-controls">
        <button class="btn btn-secondary btn-mini" id="add-credits-btn">+500 QBC</button>
        <button class="btn btn-secondary btn-mini" id="add-rep-btn">+10% Rep</button>
        <button class="btn btn-secondary btn-mini" id="reset-demo-btn">Reset Demo</button>
      </div>

      <div class="equipment-grid" id="equipment-grid"></div>

      <div class="stats-container">
        <div class="stat-row">
          <span>Style Score</span>
          <span class="stat-value" id="stat-style">0</span>
        </div>
        <div class="stat-row">
          <span>Thermal Protection</span>
          <span class="stat-value" id="stat-thermal">0</span>
        </div>
        <div class="stat-row">
          <span>Outfit Rep Bonus</span>
          <span class="stat-value" id="stat-rep">+0%</span>
        </div>
      </div>

      <div class="gate-box">
        <div class="gate-header">
          <select id="district-selector" class="gate-select" aria-label="District Threshold Selector"></select>
          <span id="gate-status-badge" class="gate-badge fail">Fail</span>
        </div>
        <div class="gate-checks" id="gate-checks"></div>
        <p class="gate-summary fail" id="gate-summary"></p>
      </div>

      <div class="presets-box">
        <div class="color-header">
          <span>Apartment Presets</span>
          <span id="preset-count">0</span>
        </div>
        <div class="preset-row-create">
          <input
            type="text"
            id="preset-name-input"
            class="preset-input"
            placeholder="Preset name (e.g. Client Meeting)"
            maxlength="28"
          />
          <button class="btn btn-mini" id="save-preset-btn">Save</button>
        </div>
        <div class="preset-list" id="preset-list"></div>
      </div>
    </div>

    <!-- Center Viewport Controls -->
    <div class="center-space">
      <div class="status-toast" id="status-toast">Ready — Male Silhouette Active</div>
      <div class="action-bar">
        <button class="btn btn-secondary" id="reset-camera-btn">Reset View</button>
        <button class="btn btn-secondary" id="unequip-slot-btn">Clear Active Slot</button>
        <button class="btn btn-secondary" id="restore-equipped-btn">Restore Equipped</button>
        <button class="btn" id="quick-save-btn">Quick Save Preset</button>
      </div>
    </div>

    <!-- Right Panel: Store Filters, Slot Tabs, Catalog & Tint Controls -->
    <div class="ui-panel">
      <h2>Boutique &amp; Catalog</h2>

      <div class="filter-strip" id="store-filters"></div>
      <div class="filter-strip" id="category-tabs"></div>
      <div class="inventory-list" id="inventory-list"></div>

      <div class="color-picker-section">
        <div class="color-header">
          <span>Slot Tint (<span id="tint-slot-label">Top</span>)</span>
          <span id="tint-hex-label">#FFFFFF</span>
        </div>
        <div class="color-options" id="color-options"></div>
      </div>
    </div>
  </div>

  <script type="module">
    import * as THREE from 'three';
    import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
    import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

    export const WARDROBE_SLOTS = {
      HEADWEAR: 'Headwear',
      TOP: 'Top',
      OUTERWEAR: 'Outerwear',
      PANTS: 'Pants',
      FOOTWEAR: 'Footwear',
      ACCESSORY: 'Accessory',
    };

    export const BODY_TYPES = {
      MALE: 'male',
      FEMALE: 'female',
    };

    export const DISTRICT_ENTRY_THRESHOLDS = {
      sandton_financial: {
        id: 'sandton_financial',
        name: 'Sandton Financial Quarter',
        minStyle: 65,
        minThermal: 10,
        minRep: 20,
      },
      nightlife_strip: {
        id: 'nightlife_strip',
        name: 'Nightlife District',
        minStyle: 45,
        minThermal: 0,
        minRep: 5,
      },
      highland_ridge: {
        id: 'highland_ridge',
        name: 'Highland Ridge (Cool Evening)',
        minStyle: 25,
        minThermal: 35,
        minRep: 0,
      },
    };

    export function resolveGarmentVariant(item, bodyType = BODY_TYPES.MALE) {
      if (!item) return null;
      const variant = item.variants?.[bodyType] || item.variants?.unisex || null;
      return {
        url: variant?.url ?? item.url ?? null,
        socketName: variant?.socketName ?? item.socketName ?? null,
        hideBodyZones: variant?.hideBodyZones ?? item.hideBodyZones ?? [],
        offset: variant?.offset ?? item.offset ?? {},
        fallbackGeom: variant?.fallbackGeom ?? item.fallbackGeom ?? null,
      };
    }

    export function computeOutfitStats(slotState, catalog) {
      const byId = new Map(catalog.map((item) => [item.id, item]));
      let style = 0;
      let thermal = 0;
      let rep = 0;

      Object.values(slotState || {}).forEach((entry) => {
        if (!entry || !entry.itemId) return;
        const item = byId.get(entry.itemId);
        if (!item) return;
        style += item.style || 0;
        thermal += item.thermal || 0;
        rep += item.rep || 0;
      });

      return { style, thermal, rep };
    }

    export function evaluateDistrictEntry(stats, threshold) {
      const minStyle = threshold.minStyle || 0;
      const minThermal = threshold.minThermal || 0;
      const minRep = threshold.minRep || 0;

      const checks = [
        {
          stat: 'style',
          label: 'Style',
          current: stats.style,
          required: minStyle,
          met: stats.style >= minStyle,
          deficit: Math.max(0, minStyle - stats.style),
        },
        {
          stat: 'thermal',
          label: 'Thermal',
          current: stats.thermal,
          required: minThermal,
          met: stats.thermal >= minThermal,
          deficit: Math.max(0, minThermal - stats.thermal),
        },
        {
          stat: 'rep',
          label: 'Outfit Rep',
          current: stats.rep,
          required: minRep,
          met: stats.rep >= minRep,
          deficit: Math.max(0, minRep - stats.rep),
        },
      ];

      const missing = checks.filter((c) => !c.met);
      const allowed = missing.length === 0;

      const summary = allowed
        ? `Entry approved for ${threshold.name}`
        : `${threshold.name} needs: ${missing
            .map((m) => `+${m.deficit}${m.stat === 'rep' ? '%' : ''} ${m.label}`)
            .join(', ')}`;

      return {
        allowed,
        districtName: threshold.name,
        stats,
        checks,
        missing,
        summary,
      };
    }

    const STORE_THEMES = [
      'All',
      'Streetwear',
      'Executive Atelier',
      'Nightlife',
      'Activewear',
    ];

    const PRESET_STORAGE_KEY = 'qw_v6_wardrobe_presets_v3';

    const INITIAL_CATALOG = [
      {
        id: 'h1',
        name: 'Cyber Visor v1',
        slot: WARDROBE_SLOTS.HEADWEAR,
        storeTheme: 'Nightlife',
        bodyType: 'unisex',
        tier: 2,
        demoPrice: 350,
        requiredRep: 10,
        unlocked: false,
        socketName: 'head_socket',
        hideBodyZones: [],
        style: 25,
        thermal: 0,
        rep: 5,
        baseColor: 0x38bdf8,
        fallbackGeom: 'visor',
        variants: {
          male: { url: '/assets/garments/male/prop_head_h1_visor.glb', socketName: 'head_socket', fallbackGeom: 'visor' },
          female: { url: '/assets/garments/female/prop_head_h1_visor.glb', socketName: 'head_socket', fallbackGeom: 'visor' },
        },
      },
      {
        id: 'h2',
        name: 'Streetwear Beanie',
        slot: WARDROBE_SLOTS.HEADWEAR,
        storeTheme: 'Streetwear',
        bodyType: 'unisex',
        tier: 1,
        demoPrice: 120,
        requiredRep: 0,
        unlocked: true,
        socketName: 'head_socket',
        hideBodyZones: ['head_scalp'],
        style: 12,
        thermal: 15,
        rep: 0,
        baseColor: 0x475569,
        fallbackGeom: 'beanie',
        variants: {
          male: { url: '/assets/garments/male/garment_head_h2_beanie.glb', socketName: 'head_socket', fallbackGeom: 'beanie' },
          female: { url: '/assets/garments/female/garment_head_h2_beanie.glb', socketName: 'head_socket', fallbackGeom: 'beanie' },
        },
      },
      {
        id: 't1',
        name: 'Fitted Tech Tee',
        slot: WARDROBE_SLOTS.TOP,
        storeTheme: 'Activewear',
        bodyType: 'unisex',
        tier: 1,
        demoPrice: 0,
        requiredRep: 0,
        unlocked: true,
        hideBodyZones: ['torso_front', 'torso_back', 'upper_arms'],
        style: 15,
        thermal: 5,
        rep: 2,
        baseColor: 0x334155,
        fallbackGeom: 'top',
        variants: {
          male: { url: '/assets/garments/male/garment_top_t1_tee.glb', fallbackGeom: 'top' },
          female: { url: '/assets/garments/female/garment_top_t1_tee.glb', fallbackGeom: 'top' },
        },
      },
      {
        id: 't2',
        name: 'Executive Silk Shirt',
        slot: WARDROBE_SLOTS.TOP,
        storeTheme: 'Executive Atelier',
        bodyType: 'unisex',
        tier: 2,
        demoPrice: 400,
        requiredRep: 15,
        unlocked: false,
        hideBodyZones: ['torso_front', 'torso_back', 'upper_arms'],
        style: 45,
        thermal: 2,
        rep: 15,
        baseColor: 0xf8fafc,
        fallbackGeom: 'top',
        variants: {
          male: { url: '/assets/garments/male/garment_top_t2_silk.glb', fallbackGeom: 'top' },
          female: { url: '/assets/garments/female/garment_top_t2_silk.glb', fallbackGeom: 'top' },
        },
      },
      {
        id: 'o1',
        name: 'Sandton Leather Trench',
        slot: WARDROBE_SLOTS.OUTERWEAR,
        storeTheme: 'Executive Atelier',
        bodyType: 'unisex',
        tier: 3,
        demoPrice: 750,
        requiredRep: 25,
        unlocked: false,
        hideBodyZones: ['torso_front', 'torso_back', 'upper_arms', 'legs_thighs'],
        style: 60,
        thermal: 30,
        rep: 20,
        baseColor: 0x5c4033,
        fallbackGeom: 'outer',
        variants: {
          male: { url: '/assets/garments/male/garment_outer_o1_trench.glb', fallbackGeom: 'outer' },
          female: { url: '/assets/garments/female/garment_outer_o1_trench.glb', fallbackGeom: 'outer' },
        },
      },
      {
        id: 'o2',
        name: 'Neon Bomber Jacket',
        slot: WARDROBE_SLOTS.OUTERWEAR,
        storeTheme: 'Nightlife',
        bodyType: 'unisex',
        tier: 2,
        demoPrice: 420,
        requiredRep: 10,
        unlocked: true,
        hideBodyZones: ['torso_front', 'torso_back', 'upper_arms'],
        style: 40,
        thermal: 20,
        rep: 5,
        baseColor: 0xef4444,
        fallbackGeom: 'outer',
        variants: {
          male: { url: '/assets/garments/male/garment_outer_o2_bomber.glb', fallbackGeom: 'outer' },
          female: { url: '/assets/garments/female/garment_outer_o2_bomber.glb', fallbackGeom: 'outer' },
        },
      },
      {
        id: 'p1',
        name: 'Tactical Cargo Pants',
        slot: WARDROBE_SLOTS.PANTS,
        storeTheme: 'Streetwear',
        bodyType: 'unisex',
        tier: 1,
        demoPrice: 0,
        requiredRep: 0,
        unlocked: true,
        hideBodyZones: ['legs_thighs', 'legs_calves'],
        style: 20,
        thermal: 10,
        rep: 0,
        baseColor: 0x1e293b,
        fallbackGeom: 'pants',
        variants: {
          male: { url: '/assets/garments/male/garment_pants_p1_cargo.glb', fallbackGeom: 'pants' },
          female: { url: '/assets/garments/female/garment_pants_p1_cargo.glb', fallbackGeom: 'pants' },
        },
      },
      {
        id: 'p2',
        name: 'Tailored Trousers',
        slot: WARDROBE_SLOTS.PANTS,
        storeTheme: 'Executive Atelier',
        bodyType: 'unisex',
        tier: 2,
        demoPrice: 380,
        requiredRep: 15,
        unlocked: false,
        hideBodyZones: ['legs_thighs', 'legs_calves'],
        style: 35,
        thermal: 5,
        rep: 12,
        baseColor: 0x475569,
        fallbackGeom: 'pants',
        variants: {
          male: { url: '/assets/garments/male/garment_pants_p2_tailored.glb', fallbackGeom: 'pants' },
          female: { url: '/assets/garments/female/garment_pants_p2_tailored.glb', fallbackGeom: 'pants' },
        },
      },
      {
        id: 'f1',
        name: 'High-Top Runners',
        slot: WARDROBE_SLOTS.FOOTWEAR,
        storeTheme: 'Activewear',
        bodyType: 'unisex',
        tier: 1,
        demoPrice: 0,
        requiredRep: 0,
        unlocked: true,
        hideBodyZones: ['feet'],
        style: 20,
        thermal: 5,
        rep: 2,
        baseColor: 0xe2e8f0,
        fallbackGeom: 'shoes',
        variants: {
          male: { url: '/assets/garments/male/garment_foot_f1_runners.glb', fallbackGeom: 'shoes' },
          female: { url: '/assets/garments/female/garment_foot_f1_runners.glb', fallbackGeom: 'shoes' },
        },
      },
      {
        id: 'f2',
        name: 'Formal Oxford Shoes',
        slot: WARDROBE_SLOTS.FOOTWEAR,
        storeTheme: 'Executive Atelier',
        bodyType: 'unisex',
        tier: 2,
        demoPrice: 320,
        requiredRep: 10,
        unlocked: false,
        hideBodyZones: ['feet'],
        style: 30,
        thermal: 0,
        rep: 10,
        baseColor: 0x292524,
        fallbackGeom: 'shoes',
        variants: {
          male: { url: '/assets/garments/male/garment_foot_f2_oxfords.glb', fallbackGeom: 'shoes' },
          female: { url: '/assets/garments/female/garment_foot_f2_oxfords.glb', fallbackGeom: 'shoes' },
        },
      },
      {
        id: 'a1',
        name: 'Gold QBC Pendant',
        slot: WARDROBE_SLOTS.ACCESSORY,
        storeTheme: 'Nightlife',
        bodyType: 'unisex',
        tier: 3,
        demoPrice: 850,
        requiredRep: 25,
        unlocked: false,
        socketName: 'chest_socket',
        hideBodyZones: [],
        style: 50,
        thermal: 0,
        rep: 25,
        baseColor: 0xf59e0b,
        fallbackGeom: 'pendant',
        variants: {
          male: { url: '/assets/garments/male/prop_acc_a1_pendant.glb', socketName: 'chest_socket', fallbackGeom: 'pendant' },
          female: { url: '/assets/garments/female/prop_acc_a1_pendant.glb', socketName: 'chest_socket', fallbackGeom: 'pendant' },
        },
      },
    ];

    const TINT_SWATCHES = [
      { label: 'Pure', hex: '#FFFFFF' },
      { label: 'Sky', hex: '#38BDF8' },
      { label: 'Cobalt', hex: '#3B82F6' },
      { label: 'Crimson', hex: '#EF4444' },
      { label: 'Emerald', hex: '#10B981' },
      { label: 'Gold', hex: '#F59E0B' },
    ];

    export class ModularGarmentLoader {
      constructor(options = {}) {
        this.loader = options.loader || new GLTFLoader();
        this.fallbackBuilder = options.fallbackBuilder || null;
        this.onModeChange = options.onModeChange || null;
        this.cache = new Map();
        this.failedUrls = new Set();
        this.baseRoot = null;
        this.bodyType = BODY_TYPES.MALE;
        this.baseSkeleton = null;
        this.baseBones = new Map();
        this.sockets = new Map();
        this.bodyZoneTargets = new Map();
        this.equippedSlots = new Map();
        this._sharedHiddenMat = null;
        this._usedFallback = false;
      }

      setBaseCharacter(baseRoot, bodyType = BODY_TYPES.MALE) {
        this.clearAllSlots();
        this.baseRoot = baseRoot;
        this.bodyType = bodyType;
        this.baseSkeleton = null;
        this.baseBones.clear();
        this.sockets.clear();
        this.bodyZoneTargets.clear();

        baseRoot.traverse((obj) => {
          if (obj.isBone) this.baseBones.set(obj.name, obj);
          if (obj.name && obj.name.endsWith('_socket')) this.sockets.set(obj.name, obj);
          if (obj.isSkinnedMesh && obj.skeleton && !this.baseSkeleton) {
            this.baseSkeleton = obj.skeleton;
            obj.skeleton.bones.forEach((b) => this.baseBones.set(b.name, b));
          }
          if (obj.userData && obj.userData.bodyZone) {
            this._registerBodyZoneTarget(obj.userData.bodyZone, obj);
          }
        });

        if (!this.baseSkeleton && this.baseBones.size > 0) {
          this.baseSkeleton = new THREE.Skeleton(Array.from(this.baseBones.values()));
        }
      }

      _registerBodyZoneTarget(zone, obj) {
        if (!this.bodyZoneTargets.has(zone)) this.bodyZoneTargets.set(zone, []);
        const list = this.bodyZoneTargets.get(zone);
        if (Array.isArray(obj.material)) {
          obj.material.forEach((mat, idx) => {
            if (mat && mat.userData && mat.userData.bodyZone === zone) {
              list.push({ mesh: obj, materialIndex: idx, originalMaterial: mat });
            }
          });
        } else {
          list.push({ mesh: obj, materialIndex: null, originalMaterial: obj.material });
        }
      }

      async loadAsset(url, item, resolvedVariant) {
        if (!url || this.failedUrls.has(url)) {
          return this._buildFallbackTemplate(item, resolvedVariant);
        }
        if (this.cache.has(url)) {
          return this.cache.get(url);
        }
        try {
          const gltf = await new Promise((resolve, reject) => {
            this.loader.load(url, resolve, undefined, reject);
          });
          const template = gltf.scene || gltf.scenes[0];
          this.cache.set(url, template);
          return template;
        } catch {
          this.failedUrls.add(url);
          if (!this._usedFallback) {
            this._usedFallback = true;
            if (this.onModeChange) this.onModeChange('Procedural Fallback');
          }
          return this._buildFallbackTemplate(item, resolvedVariant);
        }
      }

      _buildFallbackTemplate(item, resolvedVariant) {
        if (this.fallbackBuilder) {
          return this.fallbackBuilder(item, this.bodyType, resolvedVariant);
        }
        const group = new THREE.Group();
        const mesh = new THREE.Mesh(
          new THREE.BoxGeometry(0.2, 0.2, 0.2),
          new THREE.MeshStandardMaterial({ color: item?.baseColor || 0x38bdf8, roughness: 0.4 })
        );
        group.add(mesh);
        return group;
      }

      async equipGarment(config) {
        if (!this.baseRoot) {
          throw new Error('ModularGarmentLoader: setBaseCharacter() must be called first.');
        }

        const {
          slot,
          item,
          tintHex = '#FFFFFF',
          socketName = null,
          hideBodyZones = [],
          offset = {},
        } = config;

        const resolved = resolveGarmentVariant(item, this.bodyType) || {};
        const effectiveUrl = resolved.url ?? item.url ?? null;
        const effectiveSocket = socketName ?? resolved.socketName ?? item.socketName ?? null;
        const effectiveZones =
          hideBodyZones.length > 0 ? hideBodyZones : resolved.hideBodyZones ?? item.hideBodyZones ?? [];
        const effectiveOffset = { ...(resolved.offset || {}), ...offset };

        this.unequipSlot(slot);

        const template = await this.loadAsset(effectiveUrl, item, resolved);
        const garmentRoot = this._instantiateGarment(template, {
          slot,
          socketName: effectiveSocket,
          offset: effectiveOffset,
        });
        const disposables = [];
        this._prepareMaterials(garmentRoot, disposables);

        this.equippedSlots.set(slot, {
          itemId: item.id,
          rootObject: garmentRoot,
          hideBodyZones: effectiveZones,
          disposables,
        });

        this.applyTintToSlot(slot, tintHex);
        this.recomputeHiddenBodyZones();
        return garmentRoot;
      }

      _instantiateGarment(template, { slot, socketName, offset }) {
        const clone = template.clone(true);
        const container = new THREE.Group();
        container.name = `equipped_${slot}`;

        const skinnedMeshes = [];
        const rigidMeshes = [];

        clone.traverse((child) => {
          if (child.isSkinnedMesh) skinnedMeshes.push(child);
          else if (child.isMesh) rigidMeshes.push(child);
        });

        if (skinnedMeshes.length > 0 && this.baseSkeleton) {
          skinnedMeshes.forEach((m) => {
            m.bind(this.baseSkeleton, m.bindMatrix);
            m.frustumCulled = false;
            container.add(m);
          });
          this.baseRoot.add(container);
        } else {
          const anchor = this._resolveAnchor(socketName, slot);
          rigidMeshes.forEach((m) => container.add(m));
          anchor.add(container);
        }

        if (offset.position) container.position.set(...offset.position);
        if (offset.rotation) container.rotation.set(...offset.rotation);
        if (offset.scale) container.scale.set(...offset.scale);

        return container;
      }

      _resolveAnchor(socketName, slot) {
        if (socketName && this.sockets.has(socketName)) return this.sockets.get(socketName);

        const defaultSockets = {
          [WARDROBE_SLOTS.HEADWEAR]: 'head_socket',
          [WARDROBE_SLOTS.ACCESSORY]: 'chest_socket',
        };
        const inferred = defaultSockets[slot];
        if (inferred && this.sockets.has(inferred)) return this.sockets.get(inferred);

        const fallbackBones = {
          [WARDROBE_SLOTS.HEADWEAR]: 'Head',
          [WARDROBE_SLOTS.TOP]: 'Spine2',
          [WARDROBE_SLOTS.OUTERWEAR]: 'Spine2',
          [WARDROBE_SLOTS.PANTS]: 'Hips',
          [WARDROBE_SLOTS.FOOTWEAR]: 'Hips',
          [WARDROBE_SLOTS.ACCESSORY]: 'Spine2',
        };
        return this.baseBones.get(fallbackBones[slot]) || this.baseRoot;
      }

      _prepareMaterials(root, disposables) {
        root.traverse((obj) => {
          if (!obj.isMesh || !obj.material) return;
          const cloneOne = (mat) => {
            const cloned = mat.clone();
            if (cloned.color && !cloned.userData.baseColor) {
              cloned.userData.baseColor = cloned.color.clone();
            }
            disposables.push(cloned);
            return cloned;
          };
          obj.material = Array.isArray(obj.material)
            ? obj.material.map(cloneOne)
            : cloneOne(obj.material);
        });
      }

      applyTintToSlot(slot, tintHex) {
        const entry = this.equippedSlots.get(slot);
        if (!entry) return;
        const tintColor = new THREE.Color(tintHex);

        entry.rootObject.traverse((obj) => {
          if (!obj.isMesh || !obj.material) return;
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((mat) => {
            if (!mat || !mat.color) return;
            if (mat.userData && mat.userData.tintable === false) return;
            const base = mat.userData.baseColor || mat.color;
            mat.color.copy(base).multiply(tintColor);
            mat.needsUpdate = true;
          });
        });
      }

      recomputeHiddenBodyZones() {
        const zonesToHide = new Set();
        this.equippedSlots.forEach((entry) => {
          (entry.hideBodyZones || []).forEach((z) => zonesToHide.add(z));
        });

        this.bodyZoneTargets.forEach((targets, zone) => {
          const hide = zonesToHide.has(zone);
          targets.forEach(({ mesh, materialIndex, originalMaterial }) => {
            if (materialIndex === null) {
              mesh.visible = !hide;
              return;
            }
            if (hide) {
              if (!this._sharedHiddenMat) {
                this._sharedHiddenMat = new THREE.MeshBasicMaterial({ visible: false });
              }
              mesh.material[materialIndex] = this._sharedHiddenMat;
            } else {
              mesh.material[materialIndex] = originalMaterial;
            }
          });
        });
      }

      unequipSlot(slot) {
        const entry = this.equippedSlots.get(slot);
        if (!entry) return;
        if (entry.rootObject.parent) {
          entry.rootObject.parent.remove(entry.rootObject);
        }
        entry.disposables.forEach((m) => m.dispose());
        this.equippedSlots.delete(slot);
        this.recomputeHiddenBodyZones();
      }

      clearAllSlots() {
        Array.from(this.equippedSlots.keys()).forEach((slot) => this.unequipSlot(slot));
      }
    }

    export class WardrobeStoreBridge {
      constructor({
        catalog,
        slotState,
        onEquipItem,
        onPreviewItem,
        onStateChange,
        initialCredits = 1200,
        initialRep = 15,
      }) {
        this.catalog = catalog;
        this.slotState = slotState;
        this.onEquipItem = onEquipItem;
        this.onPreviewItem = onPreviewItem;
        this.onStateChange = onStateChange;

        this.initialCredits = initialCredits;
        this.initialRep = initialRep;
        this.demoCredits = initialCredits;
        this.districtRep = initialRep;
        this.activeStoreFilter = 'All';
      }

      getFilteredCatalog(selectedSlot) {
        return this.catalog.filter((item) => {
          const matchesSlot = !selectedSlot || item.slot === selectedSlot;
          const matchesStore =
            this.activeStoreFilter === 'All' || item.storeTheme === this.activeStoreFilter;
          return matchesSlot && matchesStore;
        });
      }

      canUnlock(item) {
        if (item.unlocked) return { ok: true, reason: 'Unlocked' };
        const reqRep = item.requiredRep || 0;
        const price = item.demoPrice || 0;

        if (this.districtRep < reqRep) {
          return { ok: false, reason: `Needs ${reqRep}% Rep` };
        }
        if (this.demoCredits < price) {
          return { ok: false, reason: `Needs ${price} QBC` };
        }
        return { ok: true, reason: `Unlock (${price} QBC)` };
      }

      async unlockItem(itemId) {
        const item = this.catalog.find((i) => i.id === itemId);
        if (!item) return { success: false, message: 'Item not found' };
        if (item.unlocked) return { success: true, message: `${item.name} already unlocked` };

        const check = this.canUnlock(item);
        if (!check.ok) {
          return { success: false, message: `${item.name}: ${check.reason}` };
        }

        this.demoCredits -= item.demoPrice || 0;
        item.unlocked = true;
        if (this.onStateChange) this.onStateChange();
        return { success: true, message: `Unlocked ${item.name}` };
      }

      async selectCatalogItem(item, { autoEquipUnlocked = true } = {}) {
        if (!item.unlocked) {
          if (this.onPreviewItem) {
            await this.onPreviewItem(item);
          }
          return { action: 'preview', item };
        }

        if (autoEquipUnlocked && this.onEquipItem) {
          await this.onEquipItem(item);
          return { action: 'equipped', item };
        }

        return { action: 'selected', item };
      }

      addDemoProgress({ credits = 0, rep = 0 } = {}) {
        this.demoCredits = Math.max(0, this.demoCredits + credits);
        this.districtRep = Math.max(0, this.districtRep + rep);
        if (this.onStateChange) this.onStateChange();
      }

      resetDemoProgress() {
        this.demoCredits = this.initialCredits;
        this.districtRep = this.initialRep;
        this.activeStoreFilter = 'All';
        if (this.onStateChange) this.onStateChange();
      }
    }

    // --- THREE.JS MANNEQUINS (MALE & FEMALE SILHOUETTES + SOCKETS) ---
    const container = document.getElementById('canvas-container');
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0c10);
    scene.fog = new THREE.FogExp2(0x0a0c10, 0.14);

    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 1.25, 3.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.minDistance = 1.4;
    controls.maxDistance = 5.0;
    controls.target.set(0, 1.0, 0);

    scene.add(new THREE.AmbientLight(0xffffff, 0.75));
    const keyLight = new THREE.DirectionalLight(0x38bdf8, 1.2);
    keyLight.position.set(2, 3, 2);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0xf59e0b, 0.45);
    fillLight.position.set(-2, 1.5, -2);
    scene.add(fillLight);

    scene.add(new THREE.GridHelper(10, 20, 0x38bdf8, 0x1e293b));

    function createBodyMannequin(bodyType = BODY_TYPES.MALE) {
      const isFemale = bodyType === BODY_TYPES.FEMALE;
      const root = new THREE.Group();
      root.name = `base_mannequin_${bodyType}`;

      const skinMat = new THREE.MeshStandardMaterial({
        color: isFemale ? 0x78889e : 0x64748b,
        roughness: 0.52,
      });

      const headY = isFemale ? 1.58 : 1.65;
      const headRadius = isFemale ? 0.11 : 0.12;
      const head = new THREE.Mesh(new THREE.SphereGeometry(headRadius, 16, 16), skinMat);
      head.position.set(0, headY, 0);
      head.userData.bodyZone = 'head_scalp';

      const torsoTop = isFemale ? 0.145 : 0.185;
      const torsoBottom = isFemale ? 0.115 : 0.125;
      const torsoHeight = isFemale ? 0.54 : 0.6;
      const torsoY = isFemale ? 1.22 : 1.25;
      const torso = new THREE.Mesh(
        new THREE.CylinderGeometry(torsoTop, torsoBottom, torsoHeight, 16),
        skinMat
      );
      torso.position.set(0, torsoY, 0);
      torso.userData.bodyZone = 'torso_front';

      const legSpread = isFemale ? 0.078 : 0.09;
      const legRadiusTop = isFemale ? 0.055 : 0.062;
      const legRadiusBot = isFemale ? 0.042 : 0.048;
      const legHeight = isFemale ? 0.68 : 0.7;
      const legY = legHeight * 0.5 + 0.25;

      const legL = new THREE.Mesh(
        new THREE.CylinderGeometry(legRadiusTop, legRadiusBot, legHeight, 16),
        skinMat
      );
      legL.position.set(-legSpread, legY, 0);
      legL.userData.bodyZone = 'legs_thighs';

      const legR = legL.clone();
      legR.position.set(legSpread, legY, 0);

      const headSocket = new THREE.Object3D();
      headSocket.name = 'head_socket';
      headSocket.position.set(0, headY + 0.01, 0);

      const chestSocket = new THREE.Object3D();
      chestSocket.name = 'chest_socket';
      chestSocket.position.set(0, torsoY + 0.14, torsoTop * 0.68);

      root.add(head, torso, legL, legR, headSocket, chestSocket);
      return root;
    }

    function buildProceduralGarmentFallback(item, bodyType, resolvedVariant) {
      const isFemale = bodyType === BODY_TYPES.FEMALE;
      const geomType = resolvedVariant?.fallbackGeom || item.fallbackGeom;
      const group = new THREE.Group();
      const mat = new THREE.MeshStandardMaterial({
        color: item.baseColor || 0x38bdf8,
        roughness: 0.35,
        metalness: 0.1,
      });

      const torsoTop = isFemale ? 0.155 : 0.195;
      const torsoBottom = isFemale ? 0.125 : 0.135;
      const torsoHeight = isFemale ? 0.52 : 0.58;
      const torsoY = isFemale ? 1.23 : 1.26;
      const legSpread = isFemale ? 0.078 : 0.09;

      let mesh;
      switch (geomType) {
        case 'visor':
          mesh = new THREE.Mesh(
            new THREE.BoxGeometry(isFemale ? 0.21 : 0.24, 0.055, 0.17),
            mat
          );
          mesh.position.set(0, 0.015, isFemale ? 0.05 : 0.06);
          break;
        case 'beanie':
          mesh = new THREE.Mesh(
            new THREE.SphereGeometry(isFemale ? 0.12 : 0.13, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
            mat
          );
          break;
        case 'top':
          mesh = new THREE.Mesh(
            new THREE.CylinderGeometry(torsoTop, torsoBottom, torsoHeight, 16),
            mat
          );
          mesh.position.set(0, torsoY, 0);
          break;
        case 'outer':
          mesh = new THREE.Mesh(
            new THREE.CylinderGeometry(torsoTop + 0.03, torsoBottom + 0.035, torsoHeight + 0.08, 16),
            mat
          );
          mesh.position.set(0, torsoY - 0.03, 0);
          break;
        case 'pants': {
          const g = new THREE.Group();
          const pL = new THREE.Mesh(
            new THREE.CylinderGeometry(isFemale ? 0.062 : 0.072, isFemale ? 0.05 : 0.058, 0.66, 16),
            mat
          );
          pL.position.set(-legSpread, 0.59, 0);
          const pR = pL.clone();
          pR.position.set(legSpread, 0.59, 0);
          g.add(pL, pR);
          mesh = g;
          break;
        }
        case 'shoes': {
          const g = new THREE.Group();
          const sL = new THREE.Mesh(
            new THREE.BoxGeometry(isFemale ? 0.078 : 0.09, 0.075, isFemale ? 0.18 : 0.2),
            mat
          );
          sL.position.set(-legSpread, 0.038, 0.03);
          const sR = sL.clone();
          sR.position.set(legSpread, 0.038, 0.03);
          g.add(sL, sR);
          mesh = g;
          break;
        }
        case 'pendant':
          mesh = new THREE.Mesh(
            new THREE.TorusGeometry(isFemale ? 0.065 : 0.075, 0.011, 8, 24),
            mat
          );
          mesh.position.set(0, -0.025, 0.015);
          mesh.rotation.x = Math.PI / 3;
          break;
        default:
          mesh = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), mat);
      }

      group.add(mesh);
      return group;
    }

    const catalog = structuredClone(INITIAL_CATALOG);
    let activeBodyType = BODY_TYPES.MALE;
    let activeMannequin = createBodyMannequin(activeBodyType);
    scene.add(activeMannequin);

    const garmentLoader = new ModularGarmentLoader({
      fallbackBuilder: buildProceduralGarmentFallback,
      onModeChange: (label) => {
        document.getElementById('loader-mode-badge').textContent = label;
      },
    });
    garmentLoader.setBaseCharacter(activeMannequin, activeBodyType);

    let selectedSlot = WARDROBE_SLOTS.TOP;
    let selectedDistrictId = 'sandton_financial';
    let previewingItem = null;

    const slotState = {
      [WARDROBE_SLOTS.HEADWEAR]: { itemId: null, tintHex: '#FFFFFF' },
      [WARDROBE_SLOTS.TOP]: { itemId: 't1', tintHex: '#FFFFFF' },
      [WARDROBE_SLOTS.OUTERWEAR]: { itemId: null, tintHex: '#FFFFFF' },
      [WARDROBE_SLOTS.PANTS]: { itemId: 'p1', tintHex: '#FFFFFF' },
      [WARDROBE_SLOTS.FOOTWEAR]: { itemId: 'f1', tintHex: '#FFFFFF' },
      [WARDROBE_SLOTS.ACCESSORY]: { itemId: null, tintHex: '#FFFFFF' },
    };

    const DEFAULT_PRESETS = [
      {
        id: 'preset_street_day',
        name: 'Streetwear Day',
        bodyType: BODY_TYPES.MALE,
        slots: {
          [WARDROBE_SLOTS.HEADWEAR]: { itemId: 'h2', tintHex: '#38BDF8' },
          [WARDROBE_SLOTS.TOP]: { itemId: 't1', tintHex: '#FFFFFF' },
          [WARDROBE_SLOTS.OUTERWEAR]: { itemId: 'o2', tintHex: '#EF4444' },
          [WARDROBE_SLOTS.PANTS]: { itemId: 'p1', tintHex: '#FFFFFF' },
          [WARDROBE_SLOTS.FOOTWEAR]: { itemId: 'f1', tintHex: '#FFFFFF' },
          [WARDROBE_SLOTS.ACCESSORY]: { itemId: null, tintHex: '#FFFFFF' },
        },
      },
    ];

    let presets = loadPresetsFromStorage();

    function loadPresetsFromStorage() {
      try {
        const raw = localStorage.getItem(PRESET_STORAGE_KEY);
        if (!raw) return structuredClone(DEFAULT_PRESETS);
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) && parsed.length > 0 ? parsed : structuredClone(DEFAULT_PRESETS);
      } catch {
        return structuredClone(DEFAULT_PRESETS);
      }
    }

    function savePresetsToStorage() {
      try {
        localStorage.setItem(PRESET_STORAGE_KEY, JSON.stringify(presets));
      } catch {
        // Ignore storage errors in demo context
      }
    }

    function setStatus(msg) {
      document.getElementById('status-toast').textContent = msg;
    }

    function getItemById(id) {
      return catalog.find((i) => i.id === id) || null;
    }

    async function switchBodyType(nextBodyType) {
      if (nextBodyType === activeBodyType) return;
      activeBodyType = nextBodyType;

      if (activeMannequin.parent) {
        activeMannequin.parent.remove(activeMannequin);
      }

      activeMannequin = createBodyMannequin(activeBodyType);
      scene.add(activeMannequin);
      garmentLoader.setBaseCharacter(activeMannequin, activeBodyType);

      if (previewingItem) {
        await garmentLoader.equipGarment({
          slot: previewingItem.slot,
          item: previewingItem,
          tintHex: slotState[previewingItem.slot].tintHex,
        });
      }

      for (const slot of Object.values(WARDROBE_SLOTS)) {
        const currentId = slotState[slot].itemId;
        if (!currentId) continue;
        const item = getItemById(currentId);
        if (!item) continue;
        if (item.bodyType && item.bodyType !== 'unisex' && item.bodyType !== activeBodyType) {
          slotState[slot].itemId = null;
          continue;
        }
        await garmentLoader.equipGarment({
          slot,
          item,
          tintHex: slotState[slot].tintHex,
        });
      }

      const label = activeBodyType === BODY_TYPES.FEMALE ? 'Female' : 'Male';
      setStatus(`Switched mannequin & sockets to ${label} silhouette`);
      renderAllUI();
    }

    async function syncSlotToLoader(slot) {
      const state = slotState[slot];
      const item = getItemById(state.itemId);
      if (!item) {
        garmentLoader.unequipSlot(slot);
        return;
      }
      await garmentLoader.equipGarment({
        slot,
        item,
        tintHex: state.tintHex,
      });
    }

    async function syncAllSlotsToLoader() {
      previewingItem = null;
      for (const slot of Object.values(WARDROBE_SLOTS)) {
        await syncSlotToLoader(slot);
      }
    }

    const storeBridge = new WardrobeStoreBridge({
      catalog,
      slotState,
      onPreviewItem: async (item) => {
        previewingItem = item;
        await garmentLoader.equipGarment({
          slot: item.slot,
          item,
          tintHex: slotState[item.slot].tintHex,
        });
        setStatus(`Previewing locked item: ${item.name} (${activeBodyType})`);
        renderAllUI();
      },
      onEquipItem: async (item) => {
        previewingItem = null;
        const current = slotState[item.slot];
        if (current.itemId === item.id) {
          current.itemId = null;
          garmentLoader.unequipSlot(item.slot);
          setStatus(`Unequipped ${item.name}`);
        } else {
          current.itemId = item.id;
          await syncSlotToLoader(item.slot);
          setStatus(`Equipped ${item.name} on ${activeBodyType} rig`);
        }
        renderAllUI();
      },
      onStateChange: () => {
        renderAllUI();
      },
    });

    async function handleUnlockClick(event, item) {
      event.stopPropagation();
      const res = await storeBridge.unlockItem(item.id);
      if (!res.success) {
        setStatus(res.message);
        return;
      }
      slotState[item.slot].itemId = item.id;
      previewingItem = null;
      await syncSlotToLoader(item.slot);
      setStatus(`${res.message} — equipped to ${item.slot}`);
      renderAllUI();
    }

    function applyTintToActiveSlot(hex) {
      const state = slotState[selectedSlot];
      state.tintHex = hex;
      if ((previewingItem && previewingItem.slot === selectedSlot) || state.itemId) {
        garmentLoader.applyTintToSlot(selectedSlot, hex);
      }
      setStatus(`Tinted ${selectedSlot} → ${hex}`);
      renderAllUI();
    }

    function saveCurrentAsPreset(customName) {
      const name = (customName || '').trim() || `Look #${presets.length + 1}`;
      const snapshot = structuredClone(slotState);
      const existingIdx = presets.findIndex((p) => p.name.toLowerCase() === name.toLowerCase());

      if (existingIdx >= 0) {
        presets[existingIdx].slots = snapshot;
        presets[existingIdx].bodyType = activeBodyType;
        setStatus(`Updated preset "${presets[existingIdx].name}"`);
      } else {
        presets.unshift({
          id: `preset_${Date.now()}`,
          name,
          bodyType: activeBodyType,
          slots: snapshot,
        });
        setStatus(`Saved preset "${name}"`);
      }

      savePresetsToStorage();
      document.getElementById('preset-name-input').value = '';
      renderPresets();
    }

    async function applyPreset(presetId) {
      const preset = presets.find((p) => p.id === presetId);
      if (!preset) return;

      if (preset.bodyType && preset.bodyType !== activeBodyType) {
        await switchBodyType(preset.bodyType);
      }

      for (const slot of Object.values(WARDROBE_SLOTS)) {
        const incoming = preset.slots?.[slot] || { itemId: null, tintHex: '#FFFFFF' };
        const candidate = getItemById(incoming.itemId);
        slotState[slot] = {
          itemId: candidate && candidate.unlocked ? candidate.id : null,
          tintHex: incoming.tintHex || '#FFFFFF',
        };
      }

      await syncAllSlotsToLoader();
      setStatus(`Applied preset "${preset.name}"`);
      renderAllUI();
    }

    function deletePreset(presetId) {
      const target = presets.find((p) => p.id === presetId);
      presets = presets.filter((p) => p.id !== presetId);
      savePresetsToStorage();
      if (target) setStatus(`Removed preset "${target.name}"`);
      renderPresets();
    }

    function initDistrictSelector() {
      const select = document.getElementById('district-selector');
      select.innerHTML = '';
      Object.values(DISTRICT_ENTRY_THRESHOLDS).forEach((district) => {
        const opt = document.createElement('option');
        opt.value = district.id;
        opt.textContent = district.name;
        select.appendChild(opt);
      });
      select.value = selectedDistrictId;
      select.onchange = (e) => {
        selectedDistrictId = e.target.value;
        updateWalletStatsAndGate();
      };
    }

    function updateWalletStatsAndGate() {
      document.getElementById('body-male-btn').classList.toggle('active', activeBodyType === BODY_TYPES.MALE);
      document.getElementById('body-female-btn').classList.toggle('active', activeBodyType === BODY_TYPES.FEMALE);

      document.getElementById('demo-credits-val').textContent =
        `${storeBridge.demoCredits.toLocaleString()} QBC`;
      document.getElementById('district-rep-val').textContent = `+${storeBridge.districtRep}%`;

      const stats = computeOutfitStats(slotState, catalog);
      document.getElementById('stat-style').textContent = stats.style;
      document.getElementById('stat-thermal').textContent = stats.thermal;
      document.getElementById('stat-rep').textContent = `+${stats.rep}%`;

      const threshold =
        DISTRICT_ENTRY_THRESHOLDS[selectedDistrictId] ||
        Object.values(DISTRICT_ENTRY_THRESHOLDS)[0];
      const gate = evaluateDistrictEntry(stats, threshold);

      const badge = document.getElementById('gate-status-badge');
      badge.textContent = gate.allowed ? 'Pass' : 'Fail';
      badge.className = `gate-badge ${gate.allowed ? 'pass' : 'fail'}`;

      const checksContainer = document.getElementById('gate-checks');
      checksContainer.innerHTML = '';
      gate.checks.forEach((c) => {
        const box = document.createElement('div');
        box.className = `gate-metric ${c.met ? 'met' : 'unmet'}`;
        const suffix = c.stat === 'rep' ? '%' : '';
        box.innerHTML = `
          <span class="gate-metric-title">${c.label}</span>
          <span class="gate-metric-val">${c.current}${suffix} / ${c.required}${suffix}</span>
        `;
        checksContainer.appendChild(box);
      });

      const summaryEl = document.getElementById('gate-summary');
      summaryEl.textContent = gate.summary;
      summaryEl.className = `gate-summary ${gate.allowed ? 'pass' : 'fail'}`;
    }

    function renderEquipmentGrid() {
      const grid = document.getElementById('equipment-grid');
      grid.innerHTML = '';

      Object.values(WARDROBE_SLOTS).forEach((slot) => {
        const st = slotState[slot];
        const item = getItemById(st.itemId);
        const div = document.createElement('div');
        div.className = `equip-slot ${selectedSlot === slot ? 'active' : ''}`;
        div.onclick = () => {
          selectedSlot = slot;
          renderAllUI();
        };

        div.innerHTML = `
          <div class="slot-top">
            <span>${slot}</span>
            <span class="tint-dot" style="background:${st.tintHex}" title="Tint ${st.tintHex}"></span>
          </div>
          <div class="item-name">${item ? item.name : 'Empty'}</div>
        `;
        grid.appendChild(div);
      });
    }

    function renderStoreFilters() {
      const strip = document.getElementById('store-filters');
      strip.innerHTML = '';

      STORE_THEMES.forEach((theme) => {
        const btn = document.createElement('button');
        btn.className = `tab-btn store-btn ${storeBridge.activeStoreFilter === theme ? 'active' : ''}`;
        btn.textContent = theme === 'All' ? 'All Stores' : theme;
        btn.onclick = () => {
          storeBridge.activeStoreFilter = theme;
          renderCatalogList();
          renderStoreFilters();
        };
        strip.appendChild(btn);
      });
    }

    function renderCategoryTabs() {
      const tabs = document.getElementById('category-tabs');
      tabs.innerHTML = '';

      Object.values(WARDROBE_SLOTS).forEach((slot) => {
        const btn = document.createElement('button');
        btn.className = `tab-btn ${selectedSlot === slot ? 'active' : ''}`;
        btn.textContent = slot;
        btn.onclick = () => {
          selectedSlot = slot;
          renderAllUI();
        };
        tabs.appendChild(btn);
      });
    }

    function renderCatalogList() {
      const list = document.getElementById('inventory-list');
      list.innerHTML = '';

      const items = storeBridge.getFilteredCatalog(selectedSlot);
      if (items.length === 0) {
        list.innerHTML = `<p style="font-size:0.76rem;color:var(--text-muted);padding:8px;">No ${selectedSlot} items in ${storeBridge.activeStoreFilter}.</p>`;
        return;
      }

      items.forEach((item) => {
        const isEquipped = slotState[item.slot].itemId === item.id;
        const unlockCheck = storeBridge.canUnlock(item);
        const fitLabel = item.variants?.[activeBodyType]
          ? `${activeBodyType} fit`
          : item.bodyType || 'unisex';

        const row = document.createElement('div');
        row.className = `inventory-item ${isEquipped ? 'equipped' : ''} ${!item.unlocked ? 'locked' : ''}`;
        row.onclick = () => storeBridge.selectCatalogItem(item);

        const metaText = item.unlocked
          ? `Style +${item.style} · Thermal +${item.thermal} · Rep +${item.rep}%`
          : `${item.demoPrice} QBC · Req ${item.requiredRep}% Rep · Style +${item.style}`;

        const actionBtn = item.unlocked
          ? `<button class="btn btn-secondary btn-mini">${isEquipped ? 'Unequip' : 'Equip'}</button>`
          : `<button class="btn btn-unlock btn-mini" ${unlockCheck.ok ? '' : 'disabled'}>${
              unlockCheck.ok ? `Unlock (${item.demoPrice})` : unlockCheck.reason
            }</button>`;

        row.innerHTML = `
          <div class="item-info">
            <h4>
              ${item.name}
              <span class="store-tag">${item.storeTheme}</span>
              <span class="fit-tag">${fitLabel}</span>
            </h4>
            <p>${metaText}</p>
          </div>
          <div class="item-actions">${actionBtn}</div>
        `;

        if (!item.unlocked) {
          const btn = row.querySelector('button');
          btn.onclick = (e) => handleUnlockClick(e, item);
        }

        list.appendChild(row);
      });
    }

    function renderTintControls() {
      const activeTint = slotState[selectedSlot].tintHex.toUpperCase();
      document.getElementById('tint-slot-label').textContent = selectedSlot;
      document.getElementById('tint-hex-label').textContent = activeTint;

      const wrap = document.getElementById('color-options');
      wrap.innerHTML = '';

      TINT_SWATCHES.forEach((sw) => {
        const el = document.createElement('div');
        el.className = `color-swatch ${sw.hex.toUpperCase() === activeTint ? 'selected' : ''}`;
        el.style.background = sw.hex;
        el.title = `${sw.label} (${sw.hex})`;
        el.onclick = () => applyTintToActiveSlot(sw.hex);
        wrap.appendChild(el);
      });
    }

    function renderPresets() {
      const list = document.getElementById('preset-list');
      document.getElementById('preset-count').textContent = String(presets.length);
      list.innerHTML = '';

      presets.forEach((p) => {
        const chip = document.createElement('div');
        chip.className = 'preset-chip';

        const fitTag = p.bodyType ? ` (${p.bodyType[0].toUpperCase()})` : '';
        const nameSpan = document.createElement('span');
        nameSpan.className = 'preset-name';
        nameSpan.textContent = `${p.name}${fitTag}`;
        nameSpan.onclick = () => applyPreset(p.id);

        const applyBtn = document.createElement('button');
        applyBtn.className = 'btn btn-mini';
        applyBtn.textContent = 'Load';
        applyBtn.onclick = () => applyPreset(p.id);

        const delBtn = document.createElement('button');
        delBtn.className = 'btn btn-secondary btn-mini';
        delBtn.textContent = '×';
        delBtn.title = 'Delete preset';
        delBtn.onclick = () => deletePreset(p.id);

        chip.append(nameSpan, applyBtn, delBtn);
        list.appendChild(chip);
      });
    }

    function renderAllUI() {
      renderEquipmentGrid();
      renderStoreFilters();
      renderCategoryTabs();
      renderCatalogList();
      renderTintControls();
      renderPresets();
      updateWalletStatsAndGate();
    }

    document.getElementById('body-male-btn').onclick = () => switchBodyType(BODY_TYPES.MALE);
    document.getElementById('body-female-btn').onclick = () => switchBodyType(BODY_TYPES.FEMALE);

    document.getElementById('add-credits-btn').onclick = () => {
      storeBridge.addDemoProgress({ credits: 500 });
      setStatus('Added +500 QBC demo balance');
    };

    document.getElementById('add-rep-btn').onclick = () => {
      storeBridge.addDemoProgress({ rep: 10 });
      setStatus('Increased District Rep by +10%');
    };

    document.getElementById('reset-demo-btn').onclick = async () => {
      catalog.splice(0, catalog.length, ...structuredClone(INITIAL_CATALOG));
      storeBridge.resetDemoProgress();
      slotState[WARDROBE_SLOTS.HEADWEAR] = { itemId: null, tintHex: '#FFFFFF' };
      slotState[WARDROBE_SLOTS.TOP] = { itemId: 't1', tintHex: '#FFFFFF' };
      slotState[WARDROBE_SLOTS.OUTERWEAR] = { itemId: null, tintHex: '#FFFFFF' };
      slotState[WARDROBE_SLOTS.PANTS] = { itemId: 'p1', tintHex: '#FFFFFF' };
      slotState[WARDROBE_SLOTS.FOOTWEAR] = { itemId: 'f1', tintHex: '#FFFFFF' };
      slotState[WARDROBE_SLOTS.ACCESSORY] = { itemId: null, tintHex: '#FFFFFF' };
      await syncAllSlotsToLoader();
      setStatus('Reset demo credits, reputation, and starter loadout');
      renderAllUI();
    };

    document.getElementById('reset-camera-btn').onclick = () => {
      camera.position.set(0, 1.25, 3.2);
      controls.target.set(0, 1.0, 0);
      controls.update();
    };

    document.getElementById('unequip-slot-btn').onclick = async () => {
      previewingItem = null;
      slotState[selectedSlot].itemId = null;
      await syncSlotToLoader(selectedSlot);
      setStatus(`Cleared ${selectedSlot}`);
      renderAllUI();
    };

    document.getElementById('restore-equipped-btn').onclick = async () => {
      await syncAllSlotsToLoader();
      setStatus('Restored equipped wardrobe items');
      renderAllUI();
    };

    document.getElementById('save-preset-btn').onclick = () => {
      saveCurrentAsPreset(document.getElementById('preset-name-input').value);
    };

    document.getElementById('quick-save-btn').onclick = () => {
      saveCurrentAsPreset(document.getElementById('preset-name-input').value);
    };

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    function animate() {
      requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    }

    initDistrictSelector();
    await syncAllSlotsToLoader();
    renderAllUI();
    animate();
  </script>
</body>
</html>
export const QUEBEC_ENTITY_GUARDRAILS = Object.freeze({
  entityRef: "K2026244798",
  regNumber: "2026/244798/07",
  csdNumber: "MAAA1704550",
  standardBankRef: "C-0030987139",
  releaseVersion: "v6.0.0-demo1",
  DISABLED_NON_SETTLEMENT: true,
  SETTLEMENT_REMOVED: true,
  operating_demo: true,
  live_release: false
});

export function createRealWorldAssetRecord({
  itemId,
  name,
  assetClass = "PHYSICAL_EQUIPMENT_HARDWARE",
  custodyChannel = "COMPANY_FIXED_ASSET_REGISTER",
  recordedByStandardBank = false,
  currency = "ZAR",
  acquisitionDateIso = "2026-12-01",
  costAmount = 0,
  assetTag = "",
  sarsWearAndTearSection = "SEC_11E",
  usefulLifeYears = 3,
  supportingDocumentRef = "",
  ownerDomain = "JUNIOR_BIZDEV_COMMERCIAL_COMPLIANCE"
}) {
  const bankBacked =
    custodyChannel === "STANDARD_BANK_ACCOUNT_LEDGER" ||
    custodyChannel === "STANDARD_BANK_CUSTODY_CSD"
      ? true
      : Boolean(recordedByStandardBank);

  return {
    itemId,
    name,
    realm: "REAL_WORLD_ASSET",
    entityRef: QUEBEC_ENTITY_GUARDRAILS.entityRef,
    releaseVersion: QUEBEC_ENTITY_GUARDRAILS.releaseVersion,
    ownerDomain,
    DISABLED_NON_SETTLEMENT: true,
    SETTLEMENT_REMOVED: true,
    operating_demo: true,
    live_release: false,
    realWorldDetails: {
      assetClass,
      custodyChannel,
      recordedByStandardBank: bankBacked,
      currency,
      acquisitionDateIso,
      costAmount: Number(costAmount) || 0,
      assetTag,
      sarsWearAndTearSection,
      usefulLifeYears: Number(usefulLifeYears) || 0,
      supportingDocumentRef
    }
  };
}

export function createSimulationItemRecord({
  itemId,
  name,
  simKind = "DISTRICT_3D_OR_BUILDING",
  rdTrackId = "QW-V6-RD11",
  qbcUnitsSim = 0,
  ownerDomain = "SKY_TECH_3D_ARCHITECTURE"
}) {
  return {
    itemId,
    name,
    realm: "SIMULATION_ONLY",
    entityRef: QUEBEC_ENTITY_GUARDRAILS.entityRef,
    releaseVersion: QUEBEC_ENTITY_GUARDRAILS.releaseVersion,
    ownerDomain,
    DISABLED_NON_SETTLEMENT: true,
    SETTLEMENT_REMOVED: true,
    operating_demo: true,
    live_release: false,
    simulationDetails: {
      simKind,
      recordedByStandardBank: false,
      settlesRealFunds: false,
      rdTrackId,
      qbcUnitsSim: Number(qbcUnitsSim) || 0
    }
  };
}

export function validateSeparatedItem(item) {
  const errors = [];
  if (!item || typeof item !== "object") {
    return { valid: false, errors: ["Item must be an object."] };
  }
  if (!item.itemId || typeof item.itemId !== "string") {
    errors.push("Missing valid itemId.");
  }
  if (!item.name || typeof item.name !== "string") {
    errors.push("Missing valid name.");
  }
  if (item.entityRef !== "K2026244798") {
    errors.push("entityRef must be K2026244798.");
  }
  if (
    item.DISABLED_NON_SETTLEMENT !== true ||
    item.SETTLEMENT_REMOVED !== true ||
    item.operating_demo !== true ||
    item.live_release !== false
  ) {
    errors.push("Non-settlement demo guardrail flags must remain enforced.");
  }

  if (item.realm === "REAL_WORLD_ASSET") {
    const rw = item.realWorldDetails;
    if (!rw || typeof rw !== "object") {
      errors.push("REAL_WORLD_ASSET requires realWorldDetails.");
    } else {
      if (!rw.assetClass) errors.push("Missing realWorldDetails.assetClass.");
      if (!rw.custodyChannel) errors.push("Missing realWorldDetails.custodyChannel.");
      if (!rw.currency || !/^[A-Z]{3}$/.test(rw.currency)) {
        errors.push("realWorldDetails.currency must be a 3-letter code.");
      }
      if (typeof rw.costAmount !== "number" || rw.costAmount < 0) {
        errors.push("realWorldDetails.costAmount must be a non-negative number.");
      }
    }
  } else if (item.realm === "SIMULATION_ONLY") {
    const sim = item.simulationDetails;
    if (!sim || typeof sim !== "object") {
      errors.push("SIMULATION_ONLY requires simulationDetails.");
    } else {
      if (!sim.simKind) errors.push("Missing simulationDetails.simKind.");
      if (sim.recordedByStandardBank !== false || sim.settlesRealFunds !== false) {
        errors.push("Simulation items cannot be recorded by Standard Bank or settle real funds.");
      }
    }
  } else {
    errors.push("realm must be REAL_WORLD_ASSET or SIMULATION_ONLY.");
  }

  return { valid: errors.length === 0, errors };
}

export function separateRealWorldAndSimulation(items = []) {
  const realWorldAssets = [];
  const simulationItems = [];
  const invalidItems = [];

  for (const item of items) {
    const check = validateSeparatedItem(item);
    if (!check.valid) {
      invalidItems.push({ item, errors: check.errors });
      continue;
    }
    if (item.realm === "REAL_WORLD_ASSET") {
      realWorldAssets.push(item);
    } else {
      simulationItems.push(item);
    }
  }

  const standardBankRecordedAssets = realWorldAssets.filter(
    (x) => x.realWorldDetails.recordedByStandardBank === true
  );
  const companyRegisterOnlyAssets = realWorldAssets.filter(
    (x) => x.realWorldDetails.recordedByStandardBank === false
  );

  return {
    realWorldAssets,
    simulationItems,
    invalidItems,
    summary: {
      totalInput: items.length,
      realWorldCount: realWorldAssets.length,
      simulationCount: simulationItems.length,
      standardBankRecordedCount: standardBankRecordedAssets.length,
      companyRegisterOnlyCount: companyRegisterOnlyAssets.length,
      invalidCount: invalidItems.length
    }
  };
}
export function buildQbcFxGlobalTaxRecord({
  qbcUnitsSim = 100,
  baseCurrency = "ZAR",
  targetCurrency = "USD",
  indicativeFxRate = null,
  jurisdictionCode = "ZA",
  crossBorder = false,
  taxCategory = "STANDARD_COMMERCIAL_SIM",
  vatApplicable = false
} = {}) {
  const rate =
    typeof indicativeFxRate === "number" && Number.isFinite(indicativeFxRate) && indicativeFxRate > 0
      ? indicativeFxRate
      : null;

  return {
    entityRef: "K2026244798",
    release: "v6.0.0-demo1",
    DISABLED_NON_SETTLEMENT: true,
    SETTLEMENT_REMOVED: true,
    operating_demo: true,
    live_release: false,
    qbc: {
      unitsSim: Number(qbcUnitsSim) || 0,
      settlementMode: "NON_SETTLEMENT_SIMULATION"
    },
    fx: {
      baseCurrency,
      targetCurrency,
      indicativeRate: rate,
      mode: "SANDBOX_REFERENCE_ONLY",
      regulatedRailNote: "Real-world FX and ZAR transfers require SARB Authorised Dealer rails."
    },
    globalTax: {
      jurisdictionCode,
      crossBorder: Boolean(crossBorder),
      taxCategory,
      vatApplicable: Boolean(vatApplicable),
      complianceStatus: "DEMO_METADATA_ONLY_NO_LIVE_FILING"
    }
  };
}
export const QUEBEC_PAY_PRICING_TIERS = Object.freeze({
  FOOD_MARKETPLACE: {
    id: "FOOD_MARKETPLACE",
    name: "Food + Marketplace Delivery (Uber Eats / Mr D / Bolt)",
    pct: 0.01,
    flatZar: 2.0,
    under120CapZar: 3.5,
    maxZar: null
  },
  DIRECT_COURIER: {
    id: "DIRECT_COURIER",
    name: "Direct Merchant + 3rd-Party Courier",
    pct: 0.015,
    flatZar: 2.5,
    under120CapZar: null,
    maxZar: null
  },
  RETAIL_COMMERCE: {
    id: "RETAIL_COMMERCE",
    name: "Retail, Fashion & Merchant Goods",
    pct: 0.015,
    flatZar: 2.0,
    under120CapZar: null,
    maxZar: 35.0
  },
  B2B_INDUSTRIAL: {
    id: "B2B_INDUSTRIAL",
    name: "B2B, Commodities, Logistics & Microgrid",
    pct: 0.0075,
    flatZar: 5.0,
    under120CapZar: null,
    maxZar: 250.0
  },
  SUBSCRIPTION: {
    id: "SUBSCRIPTION",
    name: "Recurring Subscription / Pass",
    pct: 0.01,
    flatZar: 0.0,
    under120CapZar: null,
    maxZar: null
  },
  DEMO_SANDBOX: {
    id: "DEMO_SANDBOX",
    name: "Non-Settlement Demo / Schools Sandbox",
    pct: 0.0,
    flatZar: 0.0,
    under120CapZar: null,
    maxZar: 0.0
  }
});

function roundZar(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

export function quoteQuebecPayZar(tierId, orderAmountZar) {
  const amount = Math.max(0, Number(orderAmountZar) || 0);
  const tier = QUEBEC_PAY_PRICING_TIERS[tierId] || QUEBEC_PAY_PRICING_TIERS.FOOD_MARKETPLACE;

  let feeZar = roundZar(amount * tier.pct + tier.flatZar);
  if (amount < 120 && typeof tier.under120CapZar === "number") {
    feeZar = Math.min(feeZar, tier.under120CapZar);
  }
  if (typeof tier.maxZar === "number") {
    feeZar = Math.min(feeZar, tier.maxZar);
  }

  return {
    tierId: tier.id,
    tierName: tier.name,
    currency: "ZAR",
    rail: "Standard Bank (ZAR)",
    orderAmountZar: roundZar(amount),
    quebecPayFeeZar: feeZar,
    DISABLED_NON_SETTLEMENT: true,
    SETTLEMENT_REMOVED: true
  };
}
export const QUEBEC_PROTOTYPE_REGISTRY = Object.freeze([
  {
    id: "QW-V6-RD11",
    name: "Everything-to-Grid & Microgrid Balancing Prototype",
    stageBand: "TRL 4-5 (Simulated Environment)",
    settlementStatus: "NON_SETTLEMENT_DEMO",
    DISABLED_NON_SETTLEMENT: true,
    SETTLEMENT_REMOVED: true
  },
  {
    id: "QW-V6-RD14",
    name: "RiverGuard AI & OceanSort AI-01 Telemetry Twin",
    stageBand: "TRL 3-5 (Prototype & Telemetry Link)",
    settlementStatus: "NON_SETTLEMENT_DEMO",
    DISABLED_NON_SETTLEMENT: true,
    SETTLEMENT_REMOVED: true
  },
  {
    id: "QW-V6-GW8787",
    name: "Quebec Supercomputer Gateway (:8787) + Auto-Fallback",
    stageBand: "TRL 4-6 (Gateway & Fallback Testbed)",
    settlementStatus: "NON_SETTLEMENT_DEMO",
    DISABLED_NON_SETTLEMENT: true,
    SETTLEMENT_REMOVED: true
  }
]);

export function getPrototypeSummary(id) {
  return (
    QUEBEC_PROTOTYPE_REGISTRY.find((item) => item.id === id) || {
      id,
      name: "Unregistered Research Track",
      stageBand: "TRL 1-3 (Early Research)",
      settlementStatus: "NON_SETTLEMENT_DEMO",
      DISABLED_NON_SETTLEMENT: true,
      SETTLEMENT_REMOVED: true
    }
  );
}export const QUEBEC_PROTOTYPE_REGISTRY = Object.freeze([
  {
    id: "QW-V6-RD11",
    name: "Everything-to-Grid & Microgrid Balancing Prototype",
    stageBand: "TRL 4-5 (Simulated Environment)",
    settlementStatus: "NON_SETTLEMENT_DEMO",
    DISABLED_NON_SETTLEMENT: true,
    SETTLEMENT_REMOVED: true
  },
  {
    id: "QW-V6-RD14",
    name: "RiverGuard AI & OceanSort AI-01 Telemetry Twin",
    stageBand: "TRL 3-5 (Prototype & Telemetry Link)",
    settlementStatus: "NON_SETTLEMENT_DEMO",
    DISABLED_NON_SETTLEMENT: true,
    SETTLEMENT_REMOVED: true
  },
  {
    id: "QW-V6-GW8787",
    name: "Quebec Supercomputer Gateway (:8787) + Auto-Fallback",
    stageBand: "TRL 4-6 (Gateway & Fallback Testbed)",
    settlementStatus: "NON_SETTLEMENT_DEMO",
    DISABLED_NON_SETTLEMENT: true,
    SETTLEMENT_REMOVED: true
  }
]);

export function getPrototypeSummary(id) {
  return (
    QUEBEC_PROTOTYPE_REGISTRY.find((item) => item.id === id) || {
      id,
      name: "Unregistered Research Track",
      stageBand: "TRL 1-3 (Early Research)",
      settlementStatus: "NON_SETTLEMENT_DEMO",
      DISABLED_NON_SETTLEMENT: true,
      SETTLEMENT_REMOVED: true
    }
  );
}
export const QUEBEC_PAY_CATEGORY_SCHEDULES = Object.freeze({
  FOOD_MARKETPLACE_DELIVERY: {
    label: "Food & Marketplace Delivery (Bolt / Uber Eats / Mr D)",
    pctRate: 0.01,
    fixedZar: 2.0,
    smallOrderCapZar: 3.5,
    maxFeeZar: null
  },
  FOOD_DIRECT_COURIER: {
    label: "Direct Food Merchant + 3rd-Party Courier",
    pctRate: 0.015,
    fixedZar: 2.5,
    smallOrderCapZar: null,
    maxFeeZar: null
  },
  RETAIL_COMMERCE: {
    label: "Retail, Fashion & Merchant Goods",
    pctRate: 0.015,
    fixedZar: 2.0,
    smallOrderCapZar: null,
    maxFeeZar: 35.0
  },
  B2B_INDUSTRIAL_GRID: {
    label: "B2B, Commodity, Logistics & Microgrid Services",
    pctRate: 0.0075,
    fixedZar: 5.0,
    smallOrderCapZar: null,
    maxFeeZar: 250.0
  },
  RECURRING_SUBSCRIPTION: {
    label: "Recurring Subscriptions & Memberships",
    pctRate: 0.01,
    fixedZar: 0.0,
    smallOrderCapZar: null,
    maxFeeZar: null
  },
  SANDBOX_DEMO_FREE: {
    label: "Non-Settlement Demo / Schools Sandbox",
    pctRate: 0.0,
    fixedZar: 0.0,
    smallOrderCapZar: null,
    maxFeeZar: 0.0
  }
});

function round2(n) {
  return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
}

export function computeQuebecPayBusinessFee({
  category = "FOOD_MARKETPLACE_DELIVERY",
  amountZar = 175
} = {}) {
  const amt = Math.max(0, Number(amountZar) || 0);
  const rule =
    QUEBEC_PAY_CATEGORY_SCHEDULES[category] ||
    QUEBEC_PAY_CATEGORY_SCHEDULES.FOOD_MARKETPLACE_DELIVERY;

  let feeZar = round2(amt * rule.pctRate + rule.fixedZar);
  if (amt < 120 && typeof rule.smallOrderCapZar === "number") {
    feeZar = Math.min(feeZar, rule.smallOrderCapZar);
  }
  if (typeof rule.maxFeeZar === "number") {
    feeZar = Math.min(feeZar, rule.maxFeeZar);
  }

  return {
    category,
    scheduleLabel: rule.label,
    currency: "ZAR",
    rail: "Standard Bank (ZAR)",
    amountZar: round2(amt),
    quebecPayFeeZar: feeZar,
    DISABLED_NON_SETTLEMENT: true,
    SETTLEMENT_REMOVED: true
  };
}
export const QUEBEC_PAY_ZAR_FEE_RULES = Object.freeze({
  currency: "ZAR",
  acquiringBank: "Standard Bank",
  entityRef: "K2026244798",
  nonSettlementDemo: true,
  tiers: {
    MARKETPLACE_DELIVERY: {
      label: "Marketplace Delivery (Bolt / Uber Eats / Mr D)",
      pctRate: 0.01,      // 1.0%
      fixedZar: 2.0,       // R2.00
      smallOrderCapZar: 3.50
    },
    DIRECT_THIRD_PARTY_COURIER: {
      label: "Direct Merchant + 3rd-Party Courier",
      pctRate: 0.015,     // 1.5%
      fixedZar: 2.5        // R2.50
    },
    DIRECT_ECOSYSTEM: {
      label: "Direct Store / Standard Bank Rail",
      pctRate: 0.012,     // 1.2%
      fixedZar: 1.5,       // R1.50
      maxFeeZar: 25.0
    }
  }
});

function roundZar(amount) {
  return Math.round((Number(amount) + Number.EPSILON) * 100) / 100;
}

export function calculateQuebecPayPizzaOrder({
  pizzaSubtotalZar = 150,
  deliveryFeeZar = 25,
  provider = "Bolt",
  routeType = "MARKETPLACE_DELIVERY",
  estimatedPlatformCommissionPct = null
} = {}) {
  const subtotal = Math.max(0, Number(pizzaSubtotalZar) || 0);
  const delivery = Math.max(0, Number(deliveryFeeZar) || 0);
  const grossOrderZar = roundZar(subtotal + delivery);

  const tier =
    QUEBEC_PAY_ZAR_FEE_RULES.tiers[routeType] ||
    QUEBEC_PAY_ZAR_FEE_RULES.tiers.MARKETPLACE_DELIVERY;

  let quebecPayFeeZar = roundZar(grossOrderZar * tier.pctRate + tier.fixedZar);
  if (grossOrderZar < 120 && tier.smallOrderCapZar) {
    quebecPayFeeZar = Math.min(quebecPayFeeZar, tier.smallOrderCapZar);
  }
  if (tier.maxFeeZar) {
    quebecPayFeeZar = Math.min(quebecPayFeeZar, tier.maxFeeZar);
  }

  const indicativePartnerShareZar =
    typeof estimatedPlatformCommissionPct === "number"
      ? roundZar(subtotal * estimatedPlatformCommissionPct)
      : null;

  return {
    currency: "ZAR",
    rail: "Standard Bank (ZAR)",
    provider,
    routeType,
    tierLabel: tier.label,
    pizzaSubtotalZar: roundZar(subtotal),
    deliveryFeeZar: roundZar(delivery),
    grossOrderZar,
    quebecPayFeeZar,
    indicativePartnerShareZar,
    DISABLED_NON_SETTLEMENT: true,
    SETTLEMENT_REMOVED: true
  };
}
export const QUEBEC_PAY_ZAR_FEE_RULES = Object.freeze({
  currency: "ZAR",
  acquiringBank: "Standard Bank",
  entityRef: "K2026244798",
  nonSettlementDemo: true,
  tiers: {
    MARKETPLACE_DELIVERY: {
      label: "Marketplace Delivery (Bolt / Uber Eats / Mr D)",
      pctRate: 0.01,      // 1.0%
      fixedZar: 2.0,       // R2.00
      smallOrderCapZar: 3.50
    },
    DIRECT_THIRD_PARTY_COURIER: {
      label: "Direct Merchant + 3rd-Party Courier",
      pctRate: 0.015,     // 1.5%
      fixedZar: 2.5        // R2.50
    },
    DIRECT_ECOSYSTEM: {
      label: "Direct Store / Standard Bank Rail",
      pctRate: 0.012,     // 1.2%
      fixedZar: 1.5,       // R1.50
      maxFeeZar: 25.0
    }
  }
});

function roundZar(amount) {
  return Math.round((Number(amount) + Number.EPSILON) * 100) / 100;
}

export function calculateQuebecPayPizzaOrder({
  pizzaSubtotalZar = 150,
  deliveryFeeZar = 25,
  provider = "Bolt",
  routeType = "MARKETPLACE_DELIVERY",
  estimatedPlatformCommissionPct = null
} = {}) {
  const subtotal = Math.max(0, Number(pizzaSubtotalZar) || 0);
  const delivery = Math.max(0, Number(deliveryFeeZar) || 0);
  const grossOrderZar = roundZar(subtotal + delivery);

  const tier =
    QUEBEC_PAY_ZAR_FEE_RULES.tiers[routeType] ||
    QUEBEC_PAY_ZAR_FEE_RULES.tiers.MARKETPLACE_DELIVERY;

  let quebecPayFeeZar = roundZar(grossOrderZar * tier.pctRate + tier.fixedZar);
  if (grossOrderZar < 120 && tier.smallOrderCapZar) {
    quebecPayFeeZar = Math.min(quebecPayFeeZar, tier.smallOrderCapZar);
  }
  if (tier.maxFeeZar) {
    quebecPayFeeZar = Math.min(quebecPayFeeZar, tier.maxFeeZar);
  }

  const indicativePartnerShareZar =
    typeof estimatedPlatformCommissionPct === "number"
      ? roundZar(subtotal * estimatedPlatformCommissionPct)
      : null;

  return {
    currency: "ZAR",
    rail: "Standard Bank (ZAR)",
    provider,
    routeType,
    tierLabel: tier.label,
    pizzaSubtotalZar: roundZar(subtotal),
    deliveryFeeZar: roundZar(delivery),
    grossOrderZar,
    quebecPayFeeZar,
    indicativePartnerShareZar,
    DISABLED_NON_SETTLEMENT: true,
    SETTLEMENT_REMOVED: true
  };
}

Upstream Supercomputer / HPC / Telemetry Feeds
  (Grid models, climate/river/ocean sims, routing/optimization batches)
        │
        ▼  HTTPS / MQTT / WebSocket / Webhook (validated schema + auth)
Local Node.js Gateway (:8787) — "QUEBEC SUPERCOMPUTER GATEWAY"
  (Normalizes payload, stamps source=SUPERCOMPUTER_LIVE, enforces guardrails)
        │
        ├──► Chained FNV-1a (811c9dc5) Audit Ledger (verifiable event history)
        └──► WebSocket / SSE / JSON Feed ──► Quebec World V6 & Bank V6 Master Console
                                              (3D districts, microgrid, receipts, HUD)
                                              import { fnv1a32 } from "./quebecBankUnifiedConnector.js";

export class QuebecPayGateway {
  constructor(connector, options = {}) {
    this.connector = connector;
    this.gatewayId = options.gatewayId || "QPAY-SBSA-GW-01";
    this.gatewayName = "Quebec Pay";
    this.licenseProvider = "Standard Bank";
    this.caseReference = options.caseReference || "C-0030987139";
    this.entityRef = options.entityRef || "K2026244798";
    this.licensingDelegate = options.licensingDelegate || "junior.gcaba@gmail.com";

    // Strict non-settlement guardrails inherited from Quebec Bank V6
    this.disabledNonSettlement = true;
    this.settlementRemoved = true;
    this.liveSettlementEnabled = false;
    this.licenseStatus = options.licenseStatus || "SANDBOX_GATEWAY_DESIGNATED";
    this.routingLog = [];
  }

  _recordGatewayAudit(eventType, payload) {
    if (this.connector && Array.isArray(this.connector.auditChain)) {
      const prevHash =
        this.connector.auditChain.length > 0
          ? this.connector.auditChain[this.connector.auditChain.length - 1].hash
          : "811c9dc5";
      const seq = this.connector.auditChain.length + 1;
      const digestInput = JSON.stringify({
        seq,
        entityRef: this.entityRef,
        eventType,
        prevHash,
        payload
      });
      const hash = fnv1a32(digestInput, parseInt(prevHash, 16));
      this.connector.auditChain.push({
        seq,
        entityRef: this.entityRef,
        eventType,
        prevHash,
        hash,
        payload
      });
    }
  }

  routeSimulatedPayment({
    orderId,
    buyerId,
    merchantId,
    amountQbc,
    currency = "QBC",
    channel = "IN_GAME_COMMERCE"
  }) {
    if (this.liveSettlementEnabled || !this.disabledNonSettlement || !this.settlementRemoved) {
      throw new Error("Live settlement is prohibited in Quebec World V6 demo.");
    }

    const txRef = `QPAY-${String(this.routingLog.length + 1).padStart(4, "0")}`;
    const record = {
      txRef,
      gatewayId: this.gatewayId,
      gatewayName: this.gatewayName,
      licenseProvider: this.licenseProvider,
      caseReference: this.caseReference,
      orderId: orderId || "SIM-ORDER",
      buyerId,
      merchantId,
      amountQbc: Number(amountQbc || 0),
      currency,
      channel,
      settlementState: "SIMULATED_ONLY_NO_SETTLEMENT",
      disabledNonSettlement: this.disabledNonSettlement,
      settlementRemoved: this.settlementRemoved,
      timestamp: new Date().toISOString()
    };

    this.routingLog.push(record);
    this._recordGatewayAudit("QUEBEC_PAY_GATEWAY_ROUTED", record);
    return record;
  }

  getGatewayStatus() {
    return {
      gatewayName: this.gatewayName,
      gatewayId: this.gatewayId,
      licenseProvider: this.licenseProvider,
      caseReference: this.caseReference,
      entityRef: this.entityRef,
      licensingDelegate: this.licensingDelegate,
      licenseStatus: this.licenseStatus,
      disabledNonSettlement: this.disabledNonSettlement,
      settlementRemoved: this.settlementRemoved,
      routedCount: this.routingLog.length,
      lastRoute: this.routingLog[this.routingLog.length - 1] || null
    };
  }
}
export class QuebecBankHudController {
  constructor(connector, options = {}) {
    this.connector = connector;
    this.mineScene = options.mineScene || null;
    this.selectedSite = null;
    this.trackedAccounts = options.trackedAccounts || [
      "PLAYER-01",
      "SUP-GLD-01",
      "REST-JHB-01",
      "COURIER-BOT-01"
    ];
    this.fxPairs = options.fxPairs || [
      ["QBC", "ZAR"],
      ["USD", "ZAR"],
      ["EUR", "ZAR"],
      ["GBP", "ZAR"]
    ];
    this.chainVerifiedStatus = "UNVERIFIED";
    this.lastActionMessage = "Ready • Non-settlement simulation active.";

    this.testOrderConfig = options.testOrderConfig || {
      buyerId: "PLAYER-01",
      merchantId: "REST-JHB-01",
      sku: "MEAL_PACK_01",
      qty: 1,
      unitPriceQbc: 75,
      deliveryFeeQbc: 10,
      courierId: "COURIER-BOT-01",
      destination3D: { x: 28, y: 0, z: 18 }
    };

    this.mineRestockConfig = options.mineRestockConfig || {
      nodeId: "MINE-JOZI-GOLD-01",
      supplierId: "SUP-GLD-01",
      merchantId: "REST-JHB-01",
      sku: "MEAL_PACK_01",
      requestedUnits: 10,
      quoteCurrency: "ZAR"
    };

    this.activeHolderId = options.activeHolderId || "PLAYER-01";
    this._bindEvents();
    if (this.mineScene) {
      this.attachMineScene(this.mineScene);
    }
  }

  attachMineScene(mineScene) {
    this.mineScene = mineScene;
    const prevSelect = mineScene.onSelectMine;
    const prevExtracted = mineScene.onMineExtracted;

    mineScene.onSelectMine = (site, nodeState) => {
      this.setSelectedMine(site, nodeState);
      if (typeof prevSelect === "function") prevSelect(site, nodeState);
    };

    mineScene.onMineExtracted = (site, res) => {
      this.setSelectedMine(site, this.connector?.mining?.nodes?.get(site.nodeId));
      this._setStatus(
        `Mined ${res.mineResult.refinedUnits} ${site.commodityId} at ${site.siteName} • Restocked ${res.newStockLevel ?? "node"}`
      );
      if (typeof prevExtracted === "function") prevExtracted(site, res);
    };

    this.render();
  }

  setSelectedMine(site, nodeState = null) {
    this.selectedSite = site || null;
    if (site) {
      const state = nodeState || this.connector?.mining?.nodes?.get(site.nodeId);
      const rem = state ? Number(state.reserveUnits).toFixed(1) : site.reserveUnits;
      this._setStatus(
        `Selected ${site.nodeId} (${site.district} • ${site.commodityId}) — Reserve: ${rem}`
      );
    } else {
      this.render();
    }
  }

  _bindEvents() {
    const mineSelectedBtn = document.getElementById("qbc-btn-mine-selected");
    if (mineSelectedBtn) {
      mineSelectedBtn.addEventListener("click", () => {
        try {
          if (!this.selectedSite) {
            this._setStatus("Select a 3D mine node in the viewport first.");
            return;
          }
          if (!this.mineScene) {
            this._setStatus("3D mining scene manager is not attached.");
            return;
          }

          const res = this.mineScene.triggerPlayerMineAction(this.selectedSite.nodeId, {
            actorId: this.activeHolderId,
            merchantId: this.selectedSite.defaultMerchantId,
            sku: this.selectedSite.defaultSku,
            requestedUnits: 15,
            equipmentEfficiency: 1.0,
            jurisdiction: "ZA",
            quoteCurrency: "ZAR",
            playerTaxRate: 0.15
          });

          const state = this.connector?.mining?.nodes?.get(this.selectedSite.nodeId);
          const rem = state ? Number(state.reserveUnits).toFixed(1) : "—";
          this._setStatus(
            `Extracted ${res.mineResult.refinedUnits} ${this.selectedSite.commodityId} -> ${this.selectedSite.defaultMerchantId} (${this.selectedSite.defaultSku}) • Rem: ${rem}`
          );
        } catch (err) {
          this._setStatus(`Mine node error: ${err.message}`);
        }
      });
    }

    // Keep existing Place Test Order, Advance Delivery Tick, Step Market Cycle, Mine & Restock, Verify Chain handlers here
  }

  renderSelectedMineCard() {
    const cardEl = document.getElementById("qbc-hud-selected-mine");
    const btnEl = document.getElementById("qbc-btn-mine-selected");

    if (!this.selectedSite) {
      if (btnEl) btnEl.disabled = true;
      if (cardEl) {
        cardEl.innerHTML = `
          <div style="color:#94a3b8;">Selected 3D Mine Site: <strong style="color:#f8fafc;">None</strong></div>
          <div class="qbc-hud-mono" style="color:#94a3b8; margin-top:2px;">
            Click any of the 10 district mine landmarks in the 3D scene.
          </div>`;
      }
      return;
    }

    if (btnEl) {
      btnEl.disabled = false;
      btnEl.textContent = `Mine Selected 3D Node (${this.selectedSite.commodityId})`;
    }

    const state = this.connector?.mining?.nodes?.get(this.selectedSite.nodeId);
    const remaining = state ? Number(state.reserveUnits).toFixed(1) : this.selectedSite.reserveUnits;
    const gradePct = Math.round((state?.oreGrade ?? this.selectedSite.oreGrade) * 100);

    if (cardEl) {
      cardEl.innerHTML = `
        <div class="qbc-hud-row" style="padding:0 0 2px 0;">
          <strong style="color:#38bdf8;">${this.selectedSite.nodeId}</strong>
          <span class="qbc-hud-mono">${this.selectedSite.district}</span>
        </div>
        <div class="qbc-hud-row" style="padding:0; font-size:11px; color:#cbd5e1;">
          <span>Commodity: <strong>${this.selectedSite.commodityId}</strong> (Grade ${gradePct}%)</span>
          <span class="qbc-hud-mono">Reserve: ${remaining}</span>
        </div>
        <div class="qbc-hud-mono" style="color:#94a3b8; margin-top:2px;">
          Restocks: ${this.selectedSite.defaultMerchantId} [${this.selectedSite.defaultSku}]
        </div>`;
    }
  }

  render() {
    this.renderSelectedMineCard();
    // ...existing render logic for status, entity, balances, FX, tax buckets, deliveries, and FNV-1a chain...
  }
}
<style>
  .qbc-hud-selected-card {
    background: rgba(2, 6, 23, 0.75);
    border: 1px solid rgba(56, 189, 248, 0.25);
    border-radius: 6px;
    padding: 7px 8px;
    margin-bottom: 6px;
    font-size: 11px;
  }
  .qbc-hud-btn-full {
    grid-column: 1 / -1;
    background: rgba(16, 185, 129, 0.22);
    color: #a7f3d0;
    border-color: rgba(16, 185, 129, 0.55);
  }
  .qbc-hud-btn-full:hover:not(:disabled) {
    background: rgba(16, 185, 129, 0.34);
  }
  .qbc-hud-btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
</style>

<!-- Inside #qbc-bank-hud Simulation Controls section -->
<div class="qbc-hud-section">
  <div class="qbc-hud-section-title">Simulation Controls (Non-Settlement)</div>

  <div class="qbc-hud-selected-card" id="qbc-hud-selected-mine">
    <div style="color:#94a3b8;">Selected 3D Mine Site: <strong style="color:#f8fafc;">None</strong></div>
    <div class="qbc-hud-mono" style="color:#94a3b8; margin-top:2px;">
      Click any of the 10 district mine landmarks in the 3D scene.
    </div>
  </div>

  <div class="qbc-actions-grid">
    <button
      type="button"
      class="qbc-hud-btn qbc-hud-btn-full"
      id="qbc-btn-mine-selected"
      disabled
    >
      Mine Selected 3D Node
    </button>
    <button type="button" class="qbc-hud-btn qbc-hud-btn-emerald" id="qbc-btn-place-order">
      Place Test Order
    </button>
    <button type="button" class="qbc-hud-btn" id="qbc-btn-advance-delivery">
      Advance Delivery Tick
    </button>
    <button type="button" class="qbc-hud-btn qbc-hud-btn-amber" id="qbc-btn-step-market">
      Step Market Cycle
    </button>
    <button type="button" class="qbc-hud-btn" id="qbc-btn-mine-restock">
      Mine &amp; Restock Default
    </button>
  </div>
  <div class="qbc-hud-mono qbc-hud-status-log" id="qbc-hud-last-action">
    Ready • Non-settlement simulation active.
  </div>
</div>
export const ORDER_STATES = Object.freeze({
  ESCROW_HELD: "ESCROW_HELD",
  PREPARING: "PREPARING",
  IN_TRANSIT: "IN_TRANSIT",
  DELIVERED: "DELIVERED",
  CANCELLED: "CANCELLED"
});

export class QuebecBankCommerceEngine {
  constructor({ taxAndFxEngine, options = {} } = {}) {
    this.taxAndFx = taxAndFxEngine || null;
    this.nonSettlement = options.nonSettlement ?? true;
    this.settlementRemoved = options.settlementRemoved ?? true;

    this.balancesQbc = new Map(); // accountId -> QBC balance
    this.merchants = new Map();   // merchantId -> { id, name, kind: 'SUPPLIER' | 'STORE' | 'RESTAURANT', hubId, stock: Map }
    this.orders = new Map();      // orderId -> order record
    this._seq = 0;
  }

  setBalance(accountId, amountQbc) {
    this.balancesQbc.set(accountId, Number(Math.max(0, amountQbc).toFixed(4)));
  }

  getBalance(accountId) {
    return this.balancesQbc.get(accountId) || 0;
  }

  registerMerchant({ id, name, kind, hubId, initialStock = {} }) {
    const stock = new Map(Object.entries(initialStock));
    this.merchants.set(id, { id, name, kind, hubId, stock });
    return { id, name, kind, hubId };
  }

  restockMerchant(merchantId, sku, qty) {
    const merchant = this.merchants.get(merchantId);
    if (!merchant) throw new Error(`Merchant not found: ${merchantId}`);
    const next = Number(((merchant.stock.get(sku) || 0) + qty).toFixed(4));
    merchant.stock.set(sku, next);
    return next;
  }

  placeOrder({
    buyerId,
    merchantId,
    sku,
    qty = 1,
    unitPriceQbc,
    deliveryFeeQbc = 5,
    courierId = "NPC-COURIER-01",
    destination3D = { x: 0, y: 0, z: 0 },
    jurisdiction = "ZA",
    isVatApplicable = true,
    playerTaxRate = 0.15
  }) {
    const merchant = this.merchants.get(merchantId);
    if (!merchant) throw new Error(`Merchant not found: ${merchantId}`);

    const available = merchant.stock.get(sku) || 0;
    if (available < qty) {
      throw new Error(`Insufficient stock for ${sku} at ${merchantId} (${available} < ${qty})`);
    }

    const subtotalQbc = Number((qty * unitPriceQbc).toFixed(4));
    const taxAssessment = this.taxAndFx
      ? this.taxAndFx.assessPlayerTax({
          playerId: buyerId,
          jurisdiction,
          grossAmount: subtotalQbc,
          isVatApplicable,
          playerTaxRate
        })
      : {
          totalTax: 0,
          sarsShare: 0,
          playerNetAmount: subtotalQbc,
          sarsRemittanceExecuted: false
        };

    const totalChargeQbc = Number(
      (subtotalQbc + deliveryFeeQbc).toFixed(4)
    );
    const buyerBal = this.getBalance(buyerId);
    if (buyerBal < totalChargeQbc) {
      throw new Error(`Insufficient QBC balance for ${buyerId}: needs ${totalChargeQbc}, has ${buyerBal}`);
    }

    // Reserve stock and hold buyer funds in simulation escrow
    merchant.stock.set(sku, Number((available - qty).toFixed(4)));
    this.setBalance(buyerId, buyerBal - totalChargeQbc);

    this._seq += 1;
    const orderId = `QBC-ORD-${String(this._seq).padStart(6, "0")}`;

    const order = {
      orderId,
      mode: this.nonSettlement ? "NON_SETTLEMENT_SIMULATION" : "LIVE_BRIDGE",
      settlementRemoved: this.settlementRemoved,
      buyerId,
      merchantId,
      merchantKind: merchant.kind,
      hubId: merchant.hubId,
      sku,
      qty,
      subtotalQbc,
      deliveryFeeQbc,
      totalChargeQbc,
      merchantPayoutQbc: Number(Math.max(0, taxAssessment.playerNetAmount).toFixed(4)),
      taxAssessment,
      courierId,
      destination3D,
      progress: 0, // 0.0 -> 1.0
      status: ORDER_STATES.ESCROW_HELD,
      createdAtTick: Date.now(),
      sarsRemittanceExecuted: false
    };

    this.orders.set(orderId, order);
    return { ...order };
  }

  advanceDelivery(orderId, deltaProgress = 0.25) {
    const order = this.orders.get(orderId);
    if (!order) throw new Error(`Order not found: ${orderId}`);
    if (order.status === ORDER_STATES.DELIVERED || order.status === ORDER_STATES.CANCELLED) {
      return { ...order };
    }

    if (order.status === ORDER_STATES.ESCROW_HELD) {
      order.status = ORDER_STATES.PREPARING;
      return { ...order };
    }

    if (order.status === ORDER_STATES.PREPARING) {
      order.status = ORDER_STATES.IN_TRANSIT;
    }

    order.progress = Number(Math.min(1, order.progress + deltaProgress).toFixed(4));

    if (order.progress >= 1) {
      order.status = ORDER_STATES.DELIVERED;
      // Release simulated QBC to merchant and delivery courier
      this.setBalance(
        order.merchantId,
        this.getBalance(order.merchantId) + order.merchantPayoutQbc
      );
      this.setBalance(
        order.courierId,
        this.getBalance(order.courierId) + order.deliveryFeeQbc
      );
    }

    return { ...order };
  }

  cancelOrder(orderId) {
    const order = this.orders.get(orderId);
    if (!order) throw new Error(`Order not found: ${orderId}`);
    if (order.status === ORDER_STATES.DELIVERED) {
      throw new Error(`Cannot cancel already delivered order: ${orderId}`);
    }
    if (order.status !== ORDER_STATES.CANCELLED) {
      order.status = ORDER_STATES.CANCELLED;
      // Restore stock and refund buyer QBC hold
      const merchant = this.merchants.get(order.merchantId);
      if (merchant) {
        merchant.stock.set(
          order.sku,
          Number(((merchant.stock.get(order.sku) || 0) + order.qty).toFixed(4))
        );
      }
      this.setBalance(
        order.buyerId,
        this.getBalance(order.buyerId) + order.totalChargeQbc
      );
    }
    return { ...order };
  }
}
import { QbcTaxAndFxEngine } from "./qbcTaxAndFxEngine.js";
import { QbcCommodityMiningEngine, COMMODITIES } from "./qbcCommodityMiningEngine.js";
import { QbcBindsAndSharesEngine } from "./qbcBindsAndSharesEngine.js";
import { QuebecBankCommerceEngine } from "./quebecBankCommerceEngine.js";

// Deterministic FNV-1a (32-bit) starting from genesis 811c9dc5
export function fnv1a32(input, seed = 0x811c9dc5) {
  let hash = seed >>> 0;
  const str = String(input);
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, "0");
}

export class QuebecBankUnifiedConnector {
  constructor(options = {}) {
    this.entityRef = options.entityRef || "K2026244798";
    this.buildTag = options.buildTag || "v6.0.0-demo1";
    this.nonSettlement = options.nonSettlement ?? true;
    this.settlementRemoved = options.settlementRemoved ?? true;

    this.taxAndFx = new QbcTaxAndFxEngine({
      nonSettlement: this.nonSettlement,
      settlementRemoved: this.settlementRemoved,
      ...options.taxAndFx
    });

    this.mining = new QbcCommodityMiningEngine(this.taxAndFx, {
      nonSettlement: this.nonSettlement,
      settlementRemoved: this.settlementRemoved
    });

    this.bindsAndShares = new QbcBindsAndSharesEngine({
      taxAndFxEngine: this.taxAndFx,
      miningEngine: this.mining,
      options: {
        nonSettlement: this.nonSettlement,
        settlementRemoved: this.settlementRemoved
      }
    });

    this.commerce = new QuebecBankCommerceEngine({
      taxAndFxEngine: this.taxAndFx,
      options: {
        nonSettlement: this.nonSettlement,
        settlementRemoved: this.settlementRemoved
      }
    });

    this.spatialSpawner = options.spatialSpawner || null;
    this.auditChain = [];
    this.lastHash = "811c9dc5";
    this._eventSeq = 0;
  }

  recordAuditEvent(eventType, payload) {
    this._eventSeq += 1;
    const entry = {
      seq: this._eventSeq,
      entityRef: this.entityRef,
      buildTag: this.buildTag,
      mode: this.nonSettlement ? "NON_SETTLEMENT_SIMULATION" : "LIVE_BRIDGE",
      settlementRemoved: this.settlementRemoved,
      eventType,
      prevHash: this.lastHash,
      payload,
      timestamp: new Date().toISOString()
    };
    const digestInput = JSON.stringify({
      seq: entry.seq,
      entityRef: entry.entityRef,
      eventType: entry.eventType,
      prevHash: entry.prevHash,
      payload: entry.payload
    });
    entry.hash = fnv1a32(digestInput, parseInt(this.lastHash, 16));
    this.lastHash = entry.hash;
    this.auditChain.push(entry);
    return entry;
  }

  // 1. Mine & refine 3D commodity -> credit supplier stock in QBC -> log audit
  mineAndSupplyMerchant({
    nodeId,
    supplierId,
    merchantId,
    sku,
    jurisdiction = "ZA",
    requestedUnits,
    equipmentEfficiency = 1.0,
    quoteCurrency = "ZAR",
    playerTaxRate = 0.15
  }) {
    const mineResult = this.mining.mineAndRefine({
      nodeId,
      actorId: supplierId,
      jurisdiction,
      requestedUnits,
      equipmentEfficiency,
      quoteCurrency,
      playerTaxRate
    });

    // Credit net QBC value to supplier and restock target store/restaurant/hub
    const currentSupplierBal = this.commerce.getBalance(supplierId);
    this.commerce.setBalance(
      supplierId,
      currentSupplierBal + mineResult.taxAssessment.playerNetAmount
    );

    const restockQty = Number(mineResult.refinedUnits.toFixed(4));
    const newStockLevel = this.commerce.restockMerchant(merchantId, sku, restockQty);

    this.syncSpatialScene();
    const audit = this.recordAuditEvent("MINE_AND_RESTOCK", {
      mineResult,
      supplierId,
      merchantId,
      sku,
      restockedUnits: restockQty,
      newStockLevel
    });

    return { mineResult, newStockLevel, audit };
  }

  // 2. Place live store or restaurant order with QBC escrow + local/global tax
  orderMerchandiseOrMeal(params) {
    const order = this.commerce.placeOrder(params);
    const audit = this.recordAuditEvent("ORDER_PLACED_ESCROW", order);
    return { order, audit };
  }

  // 3. Advance live 3D delivery progress -> settle on arrival -> log audit
  tickDelivery(orderId, deltaProgress = 0.25) {
    const order = this.commerce.advanceDelivery(orderId, deltaProgress);
    const audit = this.recordAuditEvent("DELIVERY_TICK", {
      orderId: order.orderId,
      status: order.status,
      progress: order.progress,
      courierId: order.courierId,
      merchantPayoutQbc: order.merchantPayoutQbc,
      deliveryFeeQbc: order.deliveryFeeQbc
    });
    return { order, audit };
  }

  // 4. Advance Binds & Shares cycle + sync 3D scene
  stepMarketCycle({ holderId, playerTaxRate = 0.15 } = {}) {
    const marketResult = this.bindsAndShares.stepCycle({ holderId, playerTaxRate });
    this.syncSpatialScene();
    const audit = this.recordAuditEvent("BINDS_SHARES_CYCLE", marketResult);
    return { marketResult, audit };
  }

  syncSpatialScene() {
    if (this.spatialSpawner && typeof this.spatialSpawner.syncFromEngines === "function") {
      this.spatialSpawner.syncFromEngines({
        miningEngine: this.mining,
        bindsAndSharesEngine: this.bindsAndShares
      });
    }
  }

  getQuebecBankSnapshot(accountIds = []) {
    const balances = {};
    for (const id of accountIds) {
      balances[id] = this.commerce.getBalance(id);
    }
    return {
      entityRef: this.entityRef,
      buildTag: this.buildTag,
      mode: this.nonSettlement ? "NON_SETTLEMENT_SIMULATION" : "LIVE_BRIDGE",
      settlementRemoved: this.settlementRemoved,
      sarsRemittanceExecuted: false,
      balances,
      taxAndFxBuckets: { ...this.taxAndFx.buckets },
      simulatedRoyaltyPoolQbc: this.mining.simulatedRoyaltyPoolQbc,
      auditHeadHash: this.lastHash,
      auditEventCount: this.auditChain.length,
      supportedCommodities: Object.keys(COMMODITIES)
    };
  }
}
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <title>Quebec World V6 — Founder Mobile Console</title>
    <!-- Three.js for 3D Spatial Rendering -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
    <style>
        :root {
            --bg-color: #090d13;
            --card-bg: #141a23;
            --card-border: #212936;
            --accent-blue: #2f81f7;
            --accent-green: #238636;
            --accent-amber: #d29922;
            --accent-red: #da3633;
            --text-primary: #f0f6fc;
            --text-secondary: #8b949e;
        }

        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            -webkit-tap-highlight-color: transparent;
        }

        body {
            background-color: var(--bg-color);
            color: var(--text-primary);
            padding: 10px;
            padding-bottom: 30px;
        }

        .header {
            padding-bottom: 10px;
            border-bottom: 1px solid var(--card-border);
            margin-bottom: 10px;
        }

        .header-top {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
        }

        .header h1 {
            font-size: 1.1rem;
            font-weight: 700;
        }

        .meta-line {
            font-size: 0.7rem;
            color: var(--text-secondary);
            margin-top: 2px;
        }

        .badge-container {
            display: flex;
            gap: 4px;
            margin-top: 6px;
        }

        .badge {
            font-size: 0.65rem;
            padding: 2px 6px;
            border-radius: 4px;
            font-weight: 600;
            text-transform: uppercase;
        }

        .badge-demo {
            background: rgba(47, 129, 247, 0.15);
            color: var(--accent-blue);
            border: 1px solid var(--accent-blue);
        }

        .badge-disabled {
            background: rgba(218, 54, 51, 0.15);
            color: var(--accent-red);
            border: 1px solid var(--accent-red);
        }

        .card {
            background: var(--card-bg);
            border: 1px solid var(--card-border);
            border-radius: 8px;
            padding: 10px;
            margin-bottom: 10px;
        }

        .card-title {
            font-size: 0.75rem;
            font-weight: 700;
            color: var(--text-secondary);
            margin-bottom: 8px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            display: flex;
            justify-content: space-between;
        }

        /* 3D Spatial Viewport Canvas */
        #viewport-container {
            position: relative;
            width: 100%;
            height: 220px;
            border-radius: 6px;
            overflow: hidden;
            border: 1px solid var(--card-border);
            background: #000;
        }

        #spatial-canvas {
            width: 100%;
            height: 100%;
            display: block;
        }

        .viewport-overlay {
            position: absolute;
            top: 6px;
            left: 6px;
            background: rgba(12, 16, 23, 0.85);
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 0.65rem;
            font-family: monospace;
            border: 1px solid var(--card-border);
        }

        .grid-2 {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 8px;
        }

        .stat-box {
            background: rgba(255, 255, 255, 0.02);
            border: 1px solid var(--card-border);
            border-radius: 6px;
            padding: 6px;
            text-align: center;
        }

        .stat-val {
            font-size: 1rem;
            font-weight: 700;
        }

        .stat-lbl {
            font-size: 0.65rem;
            color: var(--text-secondary);
        }

        /* Controls & Buttons */
        .btn-group {
            display: flex;
            gap: 6px;
            margin-top: 6px;
        }

        button {
            flex: 1;
            background: #1c232d;
            color: var(--text-primary);
            border: 1px solid var(--card-border);
            border-radius: 6px;
            padding: 8px;
            font-size: 0.75rem;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.15s ease;
        }

        button:active {
            transform: scale(0.97);
        }

        button.active {
            background: var(--accent-blue);
            border-color: var(--accent-blue);
            color: #fff;
        }

        select {
            width: 100%;
            background: #1c232d;
            color: var(--text-primary);
            border: 1px solid var(--card-border);
            border-radius: 6px;
            padding: 8px;
            font-size: 0.8rem;
            margin-bottom: 6px;
        }

        /* Crew Allocation Rows */
        .hub-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 6px 0;
            border-bottom: 1px solid rgba(255, 255, 255, 0.04);
        }

        .hub-row:last-child {
            border-bottom: none;
        }

        .hub-info {
            display: flex;
            flex-direction: column;
        }

        .hub-name {
            font-size: 0.8rem;
            font-weight: 600;
        }

        .hub-sub {
            font-size: 0.65rem;
            color: var(--text-secondary);
        }

        .counter-ctrl {
            display: flex;
            align-items: center;
            gap: 6px;
        }

        .btn-sm {
            width: 26px;
            height: 26px;
            padding: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 0.9rem;
            border-radius: 4px;
        }

        .counter-val {
            font-size: 0.85rem;
            font-weight: 700;
            min-width: 32px;
            text-align: center;
        }

        /* Threshold Alert Banner */
        .alert-banner {
            font-size: 0.7rem;
            padding: 6px 8px;
            border-radius: 4px;
            margin-bottom: 8px;
            display: none;
            font-weight: 600;
        }

        .alert-warning {
            background: rgba(210, 153, 34, 0.15);
            color: var(--accent-amber);
            border: 1px solid var(--accent-amber);
        }

        .alert-danger {
            background: rgba(218, 54, 51, 0.15);
            color: var(--accent-red);
            border: 1px solid var(--accent-red);
        }

        /* Audit Log */
        .audit-log {
            font-family: monospace;
            font-size: 0.65rem;
            color: #7ee787;
            background: #090c10;
            border: 1px solid var(--card-border);
            border-radius: 6px;
            padding: 8px;
            max-height: 110px;
            overflow-y: auto;
            word-break: break-all;
            line-height: 1.3;
        }
    </style>
</head>
<body>

    <!-- Header Governance Metadata -->
    <div class="header">
        <div class="header-top">
            <div>
                <h1>Quebec World V6</h1>
                <div class="meta-line">Entity: K2026244798 | CSD: MAAA1704550</div>
                <div class="meta-line">CEO & Landlord Console</div>
            </div>
            <div>
                <span class="badge badge-demo">v6.0.0-demo1</span>
            </div>
        </div>
        <div class="badge-container">
            <span class="badge badge-disabled">DISABLED_NON_SETTLEMENT: true</span>
            <span class="badge badge-disabled">SETTLEMENT_REMOVED: true</span>
        </div>
    </div>

    <!-- 3D Spatial Zoning & Inspection Viewport -->
    <div class="card">
        <div class="card-title">
            <span>3D Spatial Zoning Viewport</span>
            <span id="camera-label" style="color: var(--accent-blue);">WALK VIEW</span>
        </div>
        <div id="viewport-container">
            <canvas id="spatial-canvas"></canvas>
            <div class="viewport-overlay" id="spatial-overlay">
                ZONE: District 1 Grid | Height: 45m | Storeys: 12
            </div>
        </div>
        
        <!-- Multi-View Inspection Controls -->
        <div class="btn-group">
            <button id="v-walk" class="active" onclick="setView('walk')">Walk</button>
            <button id="v-drive" onclick="setView('drive')">Drive</button>
            <button id="v-sail" onclick="setView('sail')">Sail</button>
            <button id="v-fly" onclick="setView('fly')">Fly</button>
        </div>
    </div>

    <!-- Active Regional Coordination Selection -->
    <div class="card">
        <div class="card-title">Regional Coordination Centre</div>
        <select id="hub-selector" onchange="switchHub(this.value)">
            <option value="JHB">Johannesburg (Primary Coordination Centre)</option>
            <option value="CPT">Cape Town (Coastal Hub)</option>
            <option value="DBN">Durban (Maritime Logistics Hub)</option>
        </select>
    </div>

    <!-- 4-Phase Spatial Sequencing -->
    <div class="card">
        <div class="card-title">4-Phase Spatial Sequence</div>
        <div class="btn-group">
            <button id="p1" class="active" onclick="setPhase(1)">P1: Site Prep</button>
            <button id="p2" onclick="setPhase(2)">P2: Staging</button>
        </div>
        <div class="btn-group">
            <button id="p3" onclick="setPhase(3)">P3: Fit-Out</button>
            <button id="p4" onclick="setPhase(4)">P4: Access</button>
        </div>
    </div>

    <!-- Multi-Hub Crew Allocation & Dual-Pool Capacity -->
    <div class="card">
        <div class="card-title">
            <span>Crew Allocation (Active vs Reserve)</span>
            <span id="capacity-status" style="color: var(--accent-green);">CAPACITY OK</span>
        </div>

        <div id="alert-box" class="alert-banner"></div>

        <div class="hub-row">
            <div class="hub-info">
                <span class="hub-name">Management Pool</span>
                <span class="hub-sub" id="sub-mgmt">Active: 4 | Reserve: 6</span>
            </div>
            <div class="counter-ctrl">
                <button class="btn-sm" onclick="adjCrew('mgmt', -1)">-</button>
                <span class="counter-val" id="cnt-mgmt">4</span>
                <button class="btn-sm" onclick="adjCrew('mgmt', 1)">+</button>
            </div>
        </div>

        <div class="hub-row">
            <div class="hub-info">
                <span class="hub-name">Construction Crew</span>
                <span class="hub-sub" id="sub-const">Active: 12 | Reserve: 8</span>
            </div>
            <div class="counter-ctrl">
                <button class="btn-sm" onclick="adjCrew('const', -1)">-</button>
                <span class="counter-val" id="cnt-const">12</span>
                <button class="btn-sm" onclick="adjCrew('const', 1)">+</button>
            </div>
        </div>

        <div class="hub-row">
            <div class="hub-info">
                <span class="hub-name">Tech Dev & Engineering</span>
                <span class="hub-sub" id="sub-tech">Active: 8 | Reserve: 4</span>
            </div>
            <div class="counter-ctrl">
                <button class="btn-sm" onclick="adjCrew('tech', -1)">-</button>
                <span class="counter-val" id="cnt-tech">8</span>
                <button class="btn-sm" onclick="adjCrew('tech', 1)">+</button>
            </div>
        </div>

        <div class="hub-row">
            <div class="hub-info">
                <span class="hub-name">Raw Materials Logistics</span>
                <span class="hub-sub" id="sub-raw">Active: 6 | Reserve: 10</span>
            </div>
            <div class="counter-ctrl">
                <button class="btn-sm" onclick="adjCrew('raw', -1)">-</button>
                <span class="counter-val" id="cnt-raw">6</span>
                <button class="btn-sm" onclick="adjCrew('raw', 1)">+</button>
            </div>
        </div>
    </div>

    <!-- Audit Chain Integrity Log -->
    <div class="card">
        <div class="card-title">Chained FNV-1a State Audit Log</div>
        <div class="audit-log" id="audit-log"></div>
    </div>

    <script>
        // --- 1. Global State Definition ---
        let state = {
            hub: 'JHB',
            phase: 1,
            view: 'walk',
            crew: {
                mgmt: { active: 4, reserve: 6, maxActive: 8 },
                const: { active: 12, reserve: 8, maxActive: 18 },
                tech: { active: 8, reserve: 4, maxActive: 10 },
                raw: { active: 6, reserve: 10, maxActive: 12 }
            },
            prevHash: '811c9dc5'
        };

        // --- 2. BroadcastChannel Cross-Tab Synchronization ---
        const channel = new BroadcastChannel('quebec_world_v6_sync');
        channel.onmessage = (event) => {
            if (event.data && event.data.type === 'STATE_UPDATE') {
                state = event.data.state;
                updateUI(false);
                appendLog(`[CROSS_TAB_SYNC] State synced from external window.`);
            }
        };

        function broadcastState() {
            channel.postMessage({ type: 'STATE_UPDATE', state: state });
        }

        // --- 3. FNV-1a Hash Chain Implementation ---
        function fnv1a(str, seedHex = '811c9dc5') {
            let hash = parseInt(seedHex, 16);
            for (let i = 0; i < str.length; i++) {
                hash ^= str.charCodeAt(i);
                hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
            }
            return (hash >>> 0).toString(16).padStart(8, '0');
        }

        function appendLog(actionText) {
            const logElement = document.getElementById('audit-log');
            const payload = `${actionText}|HUB:${state.hub}|P:${state.phase}|V:${state.view}|CREW:${JSON.stringify(state.crew)}`;
            const newHash = fnv1a(payload, state.prevHash);
            const timestamp = new Date().toLocaleTimeString();

            const entry = `[${timestamp}] ${actionText}<br>&gt; HASH: 0x${newHash} (Prev: 0x${state.prevHash})<br>`;
            logElement.innerHTML = entry + logElement.innerHTML;
            state.prevHash = newHash;
        }

        // --- 4. Dual-Pool Crew Allocation & Threshold Alerts ---
        function adjCrew(poolKey, delta) {
            const pool = state.crew[poolKey];
            if (delta > 0) {
                if (pool.reserve <= 0) {
                    showAlert(`Reserve pool for ${poolKey.toUpperCase()} depleted!`, 'danger');
                    return;
                }
                if (pool.active + 1 > pool.maxActive) {
                    showAlert(`Capacity limit reached for ${poolKey.toUpperCase()}! Dual-pool protection active.`, 'warning');
                    return;
                }
                pool.active += 1;
                pool.reserve -= 1;
            } else if (delta < 0) {
                if (pool.active <= 0) return;
                pool.active -= 1;
                pool.reserve += 1;
            }

            clearAlert();
            updateUI(true);
            appendLog(`Crew updated [${poolKey.toUpperCase()}]: Active=${pool.active}, Reserve=${pool.reserve}`);
        }

        function showAlert(msg, type) {
            const alertBox = document.getElementById('alert-box');
            alertBox.innerText = msg;
            alertBox.className = `alert-banner alert-${type}`;
            alertBox.style.display = 'block';
        }

        function clearAlert() {
            const alertBox = document.getElementById('alert-box');
            alertBox.style.display = 'none';
        }

        // --- 5. Phase & View Controllers ---
        function setPhase(p) {
            state.phase = p;
            [1, 2, 3, 4].forEach(i => {
                document.getElementById(`p${i}`).classList.toggle('active', i === p);
            });
            updateBuildingPhaseVisuals(p);
            updateUI(true);
            appendLog(`Phase shifted to P${p}`);
        }

        function setView(v) {
            state.view = v;
            ['walk', 'drive', 'sail', 'fly'].forEach(mode => {
                document.getElementById(`v-${mode}`).classList.toggle('active', mode === v);
            });
            document.getElementById('camera-label').innerText = `${v.toUpperCase()} VIEW`;
            updateCameraPosition(v);
            updateUI(true);
            appendLog(`Camera view mode: ${v.toUpperCase()}`);
        }

        function switchHub(hubCode) {
            state.hub = hubCode;
            updateUI(true);
            appendLog(`Regional hub selected: ${hubCode}`);
        }

        function updateUI(triggerBroadcast = true) {
            // Update Crew Counts
            Object.keys(state.crew).forEach(key => {
                const pool = state.crew[key];
                document.getElementById(`cnt-${key}`).innerText = pool.active;
                document.getElementById(`sub-${key}`).innerText = `Active: ${pool.active} | Reserve: ${pool.reserve}`;
            });

            // Update Hub Selector
            document.getElementById('hub-selector').value = state.hub;

            if (triggerBroadcast) broadcastState();
        }

        // --- 6. Three.js 3D Viewport Setup ---
        let scene, camera, renderer, buildings = [];

        function init3D() {
            const container = document.getElementById('viewport-container');
            const canvas = document.getElementById('spatial-canvas');

            scene = new THREE.Scene();
            scene.background = new THREE.Color(0x090d13);

            camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 1000);
            renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
            renderer.setSize(container.clientWidth, container.clientHeight);

            // Lighting
            const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
            scene.add(ambientLight);

            const dirLight = new THREE.DirectionalLight(0x2f81f7, 0.8);
            dirLight.position.set(20, 40, 20);
            scene.add(dirLight);

            // Grid Floor
            const gridHelper = new THREE.GridHelper(60, 20, 0x212936, 0x141a23);
            scene.add(gridHelper);

            // Procedural District Grid Buildings
            const buildingGeo = new THREE.BoxGeometry(3, 1, 3);
            for (let x = -15; x <= 15; x += 8) {
                for (let z = -15; z <= 15; z += 8) {
                    const height = Math.floor(Math.random() * 12) + 4;
                    const mat = new THREE.MeshLambertMaterial({
                        color: 0x1c232d,
                        wireframe: false
                    });
                    const mesh = new THREE.Mesh(buildingGeo, mat);
                    mesh.scale.set(1, height, 1);
                    mesh.position.set(x, height / 2, z);
                    scene.add(mesh);
                    buildings.push({ mesh, baseHeight: height });
                }
            }

            setView('walk');
            animate();
        }

        function updateCameraPosition(mode) {
            if (!camera) return;
            switch (mode) {
                case 'walk':
                    camera.position.set(0, 3, 25);
                    camera.lookAt(0, 3, 0);
                    break;
                case 'drive':
                    camera.position.set(0, 6, 18);
                    camera.lookAt(0, 2, -10);
                    break;
                case 'sail':
                    camera.position.set(-25, 8, 25);
                    camera.lookAt(0, 0, 0);
                    break;
                case 'fly':
                    camera.position.set(0, 45, 0.1);
                    camera.lookAt(0, 0, 0);
                    break;
            }
        }

        function updateBuildingPhaseVisuals(phase) {
            const colors = { 1: 0xd29922, 2: 0x2f81f7, 3: 0x238636, 4: 0x7ee787 };
            buildings.forEach(b => {
                b.mesh.material.color.setHex(colors[phase]);
            });
            document.getElementById('spatial-overlay').innerText = 
                `PHASE ${phase}: ${['Site Prep', 'Staging', 'Fit-Out', 'Corridor Access'][phase-1]} | Grid: 4x4 Blocks`;
        }

        function animate() {
            requestAnimationFrame(animate);
            if (scene) scene.rotation.y += 0.002;
            renderer.render(scene, camera);
        }

        // --- 7. Initialization ---
        window.onload = () => {
            init3D();
            updateUI(false);
            appendLog(`[SYS_INIT] Quebec World V6 (v6.0.0-demo1) initialized.`);
        };

        window.onresize = () => {
            const container = document.getElementById('viewport-container');
            if (camera && renderer && container) {
                camera.aspect = container.clientWidth / container.clientHeight;
                camera.updateProjectionMatrix();
                renderer.setSize(container.clientWidth, container.clientHeight);
            }
        };
    </script>
</body>
</html>t

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <title>Quebec World V6 — Founder Mobile Console</title>
    <!-- Three.js for 3D Spatial Rendering -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
    <style>
        :root {
            --bg-color: #090d13;
            --card-bg: #141a23;
            --card-border: #212936;
            --accent-blue: #2f81f7;
            --accent-green: #238636;
            --accent-amber: #d29922;
            --accent-red: #da3633;
            --text-primary: #f0f6fc;
            --text-secondary: #8b949e;
        }

        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            -webkit-tap-highlight-color: transparent;
        }

        body {
            background-color: var(--bg-color);
            color: var(--text-primary);
            padding: 10px;
            padding-bottom: 30px;
        }

        .header {
            padding-bottom: 10px;
            border-bottom: 1px solid var(--card-border);
            margin-bottom: 10px;
        }

        .header-top {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
        }

        .header h1 {
            font-size: 1.1rem;
            font-weight: 700;
        }

        .meta-line {
            font-size: 0.7rem;
            color: var(--text-secondary);
            margin-top: 2px;
        }

        .badge-container {
            display: flex;
            gap: 4px;
            margin-top: 6px;
        }

        .badge {
            font-size: 0.65rem;
            padding: 2px 6px;
            border-radius: 4px;
            font-weight: 600;
            text-transform: uppercase;
        }

        .badge-demo {
            background: rgba(47, 129, 247, 0.15);
            color: var(--accent-blue);
            border: 1px solid var(--accent-blue);
        }

        .badge-disabled {
            background: rgba(218, 54, 51, 0.15);
            color: var(--accent-red);
            border: 1px solid var(--accent-red);
        }

        .card {
            background: var(--card-bg);
            border: 1px solid var(--card-border);
            border-radius: 8px;
            padding: 10px;
            margin-bottom: 10px;
        }

        .card-title {
            font-size: 0.75rem;
            font-weight: 700;
            color: var(--text-secondary);
            margin-bottom: 8px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            display: flex;
            justify-content: space-between;
        }

        /* 3D Spatial Viewport Canvas */
        #viewport-container {
            position: relative;
            width: 100%;
            height: 220px;
            border-radius: 6px;
            overflow: hidden;
            border: 1px solid var(--card-border);
            background: #000;
        }

        #spatial-canvas {
            width: 100%;
            height: 100%;
            display: block;
        }

        .viewport-overlay {
            position: absolute;
            top: 6px;
            left: 6px;
            background: rgba(12, 16, 23, 0.85);
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 0.65rem;
            font-family: monospace;
            border: 1px solid var(--card-border);
        }

        .grid-2 {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 8px;
        }

        .stat-box {
            background: rgba(255, 255, 255, 0.02);
            border: 1px solid var(--card-border);
            border-radius: 6px;
            padding: 6px;
            text-align: center;
        }

        .stat-val {
            font-size: 1rem;
            font-weight: 700;
        }

        .stat-lbl {
            font-size: 0.65rem;
            color: var(--text-secondary);
        }

        /* Controls & Buttons */
        .btn-group {
            display: flex;
            gap: 6px;
            margin-top: 6px;
        }

        button {
            flex: 1;
            background: #1c232d;
            color: var(--text-primary);
            border: 1px solid var(--card-border);
            border-radius: 6px;
            padding: 8px;
            font-size: 0.75rem;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.15s ease;
        }

        button:active {
            transform: scale(0.97);
        }

        button.active {
            background: var(--accent-blue);
            border-color: var(--accent-blue);
            color: #fff;
        }

        select {
            width: 100%;
            background: #1c232d;
            color: var(--text-primary);
            border: 1px solid var(--card-border);
            border-radius: 6px;
            padding: 8px;
            font-size: 0.8rem;
            margin-bottom: 6px;
        }

        /* Crew Allocation Rows */
        .hub-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 6px 0;
            border-bottom: 1px solid rgba(255, 255, 255, 0.04);
        }

        .hub-row:last-child {
            border-bottom: none;
        }

        .hub-info {
            display: flex;
            flex-direction: column;
        }

        .hub-name {
            font-size: 0.8rem;
            font-weight: 600;
        }

        .hub-sub {
            font-size: 0.65rem;
            color: var(--text-secondary);
        }

        .counter-ctrl {
            display: flex;
            align-items: center;
            gap: 6px;
        }

        .btn-sm {
            width: 26px;
            height: 26px;
            padding: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 0.9rem;
            border-radius: 4px;
        }

        .counter-val {
            font-size: 0.85rem;
            font-weight: 700;
            min-width: 32px;
            text-align: center;
        }

        /* Threshold Alert Banner */
        .alert-banner {
            font-size: 0.7rem;
            padding: 6px 8px;
            border-radius: 4px;
            margin-bottom: 8px;
            display: none;
            font-weight: 600;
        }

        .alert-warning {
            background: rgba(210, 153, 34, 0.15);
            color: var(--accent-amber);
            border: 1px solid var(--accent-amber);
        }

        .alert-danger {
            background: rgba(218, 54, 51, 0.15);
            color: var(--accent-red);
            border: 1px solid var(--accent-red);
        }

        /* Audit Log */
        .audit-log {
            font-family: monospace;
            font-size: 0.65rem;
            color: #7ee787;
            background: #090c10;
            border: 1px solid var(--card-border);
            border-radius: 6px;
            padding: 8px;
            max-height: 110px;
            overflow-y: auto;
            word-break: break-all;
            line-height: 1.3;
        }
    </style>
</head>
<body>

    <!-- Header Governance Metadata -->
    <div class="header">
        <div class="header-top">
            <div>
                <h1>Quebec World V6</h1>
                <div class="meta-line">Entity: K2026244798 | CSD: MAAA1704550</div>
                <div class="meta-line">CEO & Landlord Console</div>
            </div>
            <div>
                <span class="badge badge-demo">v6.0.0-demo1</span>
            </div>
        </div>
        <div class="badge-container">
            <span class="badge badge-disabled">DISABLED_NON_SETTLEMENT: true</span>
            <span class="badge badge-disabled">SETTLEMENT_REMOVED: true</span>
        </div>
    </div>

    <!-- 3D Spatial Zoning & Inspection Viewport -->
    <div class="card">
        <div class="card-title">
            <span>3D Spatial Zoning Viewport</span>
            <span id="camera-label" style="color: var(--accent-blue);">WALK VIEW</span>
        </div>
        <div id="viewport-container">
            <canvas id="spatial-canvas"></canvas>
            <div class="viewport-overlay" id="spatial-overlay">
                ZONE: District 1 Grid | Height: 45m | Storeys: 12
            </div>
        </div>
        
        <!-- Multi-View Inspection Controls -->
        <div class="btn-group">
            <button id="v-walk" class="active" onclick="setView('walk')">Walk</button>
            <button id="v-drive" onclick="setView('drive')">Drive</button>
            <button id="v-sail" onclick="setView('sail')">Sail</button>
            <button id="v-fly" onclick="setView('fly')">Fly</button>
        </div>
    </div>

    <!-- Active Regional Coordination Selection -->
    <div class="card">
        <div class="card-title">Regional Coordination Centre</div>
        <select id="hub-selector" onchange="switchHub(this.value)">
            <option value="JHB">Johannesburg (Primary Coordination Centre)</option>
            <option value="CPT">Cape Town (Coastal Hub)</option>
            <option value="DBN">Durban (Maritime Logistics Hub)</option>
        </select>
    </div>

    <!-- 4-Phase Spatial Sequencing -->
    <div class="card">
        <div class="card-title">4-Phase Spatial Sequence</div>
        <div class="btn-group">
            <button id="p1" class="active" onclick="setPhase(1)">P1: Site Prep</button>
            <button id="p2" onclick="setPhase(2)">P2: Staging</button>
        </div>
        <div class="btn-group">
            <button id="p3" onclick="setPhase(3)">P3: Fit-Out</button>
            <button id="p4" onclick="setPhase(4)">P4: Access</button>
        </div>
    </div>

    <!-- Multi-Hub Crew Allocation & Dual-Pool Capacity -->
    <div class="card">
        <div class="card-title">
            <span>Crew Allocation (Active vs Reserve)</span>
            <span id="capacity-status" style="color: var(--accent-green);">CAPACITY OK</span>
        </div>

        <div id="alert-box" class="alert-banner"></div>

        <div class="hub-row">
            <div class="hub-info">
                <span class="hub-name">Management Pool</span>
                <span class="hub-sub" id="sub-mgmt">Active: 4 | Reserve: 6</span>
            </div>
            <div class="counter-ctrl">
                <button class="btn-sm" onclick="adjCrew('mgmt', -1)">-</button>
                <span class="counter-val" id="cnt-mgmt">4</span>
                <button class="btn-sm" onclick="adjCrew('mgmt', 1)">+</button>
            </div>
        </div>

        <div class="hub-row">
            <div class="hub-info">
                <span class="hub-name">Construction Crew</span>
                <span class="hub-sub" id="sub-const">Active: 12 | Reserve: 8</span>
            </div>
            <div class="counter-ctrl">
                <button class="btn-sm" onclick="adjCrew('const', -1)">-</button>
                <span class="counter-val" id="cnt-const">12</span>
                <button class="btn-sm" onclick="adjCrew('const', 1)">+</button>
            </div>
        </div>

        <div class="hub-row">
            <div class="hub-info">
                <span class="hub-name">Tech Dev & Engineering</span>
                <span class="hub-sub" id="sub-tech">Active: 8 | Reserve: 4</span>
            </div>
            <div class="counter-ctrl">
                <button class="btn-sm" onclick="adjCrew('tech', -1)">-</button>
                <span class="counter-val" id="cnt-tech">8</span>
                <button class="btn-sm" onclick="adjCrew('tech', 1)">+</button>
            </div>
        </div>

        <div class="hub-row">
            <div class="hub-info">
                <span class="hub-name">Raw Materials Logistics</span>
                <span class="hub-sub" id="sub-raw">Active: 6 | Reserve: 10</span>
            </div>
            <div class="counter-ctrl">
                <button class="btn-sm" onclick="adjCrew('raw', -1)">-</button>
                <span class="counter-val" id="cnt-raw">6</span>
                <button class="btn-sm" onclick="adjCrew('raw', 1)">+</button>
            </div>
        </div>
    </div>

    <!-- Audit Chain Integrity Log -->
    <div class="card">
        <div class="card-title">Chained FNV-1a State Audit Log</div>
        <div class="audit-log" id="audit-log"></div>
    </div>

    <script>
        // --- 1. Global State Definition ---
        let state = {
            hub: 'JHB',
            phase: 1,
            view: 'walk',
            crew: {
                mgmt: { active: 4, reserve: 6, maxActive: 8 },
                const: { active: 12, reserve: 8, maxActive: 18 },
                tech: { active: 8, reserve: 4, maxActive: 10 },
                raw: { active: 6, reserve: 10, maxActive: 12 }
            },
            prevHash: '811c9dc5'
        };

        // --- 2. BroadcastChannel Cross-Tab Synchronization ---
        const channel = new BroadcastChannel('quebec_world_v6_sync');
        channel.onmessage = (event) => {
            if (event.data && event.data.type === 'STATE_UPDATE') {
                state = event.data.state;
                updateUI(false);
                appendLog(`[CROSS_TAB_SYNC] State synced from external window.`);
            }
        };

        function broadcastState() {
            channel.postMessage({ type: 'STATE_UPDATE', state: state });
        }

        // --- 3. FNV-1a Hash Chain Implementation ---
        function fnv1a(str, seedHex = '811c9dc5') {
            let hash = parseInt(seedHex, 16);
            for (let i = 0; i < str.length; i++) {
                hash ^= str.charCodeAt(i);
                hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
            }
            return (hash >>> 0).toString(16).padStart(8, '0');
        }

        function appendLog(actionText) {
            const logElement = document.getElementById('audit-log');
            const payload = `${actionText}|HUB:${state.hub}|P:${state.phase}|V:${state.view}|CREW:${JSON.stringify(state.crew)}`;
            const newHash = fnv1a(payload, state.prevHash);
            const timestamp = new Date().toLocaleTimeString();

            const entry = `[${timestamp}] ${actionText}<br>&gt; HASH: 0x${newHash} (Prev: 0x${state.prevHash})<br>`;
            logElement.innerHTML = entry + logElement.innerHTML;
            state.prevHash = newHash;
        }

        // --- 4. Dual-Pool Crew Allocation & Threshold Alerts ---
        function adjCrew(poolKey, delta) {
            const pool = state.crew[poolKey];
            if (delta > 0) {
                if (pool.reserve <= 0) {
                    showAlert(`Reserve pool for ${poolKey.toUpperCase()} depleted!`, 'danger');
                    return;
                }
                if (pool.active + 1 > pool.maxActive) {
                    showAlert(`Capacity limit reached for ${poolKey.toUpperCase()}! Dual-pool protection active.`, 'warning');
                    return;
                }
                pool.active += 1;
                pool.reserve -= 1;
            } else if (delta < 0) {
                if (pool.active <= 0) return;
                pool.active -= 1;
                pool.reserve += 1;
            }

            clearAlert();
            updateUI(true);
            appendLog(`Crew updated [${poolKey.toUpperCase()}]: Active=${pool.active}, Reserve=${pool.reserve}`);
        }

        function showAlert(msg, type) {
            const alertBox = document.getElementById('alert-box');
            alertBox.innerText = msg;
            alertBox.className = `alert-banner alert-${type}`;
            alertBox.style.display = 'block';
        }

        function clearAlert() {
            const alertBox = document.getElementById('alert-box');
            alertBox.style.display = 'none';
        }

        // --- 5. Phase & View Controllers ---
        function setPhase(p) {
            state.phase = p;
            [1, 2, 3, 4].forEach(i => {
                document.getElementById(`p${i}`).classList.toggle('active', i === p);
            });
            updateBuildingPhaseVisuals(p);
            updateUI(true);
            appendLog(`Phase shifted to P${p}`);
        }

        function setView(v) {
            state.view = v;
            ['walk', 'drive', 'sail', 'fly'].forEach(mode => {
                document.getElementById(`v-${mode}`).classList.toggle('active', mode === v);
            });
            document.getElementById('camera-label').innerText = `${v.toUpperCase()} VIEW`;
            updateCameraPosition(v);
            updateUI(true);
            appendLog(`Camera view mode: ${v.toUpperCase()}`);
        }

        function switchHub(hubCode) {
            state.hub = hubCode;
            updateUI(true);
            appendLog(`Regional hub selected: ${hubCode}`);
        }

        function updateUI(triggerBroadcast = true) {
            // Update Crew Counts
            Object.keys(state.crew).forEach(key => {
                const pool = state.crew[key];
                document.getElementById(`cnt-${key}`).innerText = pool.active;
                document.getElementById(`sub-${key}`).innerText = `Active: ${pool.active} | Reserve: ${pool.reserve}`;
            });

            // Update Hub Selector
            document.getElementById('hub-selector').value = state.hub;

            if (triggerBroadcast) broadcastState();
        }

        // --- 6. Three.js 3D Viewport Setup ---
        let scene, camera, renderer, buildings = [];

        function init3D() {
            const container = document.getElementById('viewport-container');
            const canvas = document.getElementById('spatial-canvas');

            scene = new THREE.Scene();
            scene.background = new THREE.Color(0x090d13);

            camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 1000);
            renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
            renderer.setSize(container.clientWidth, container.clientHeight);

            // Lighting
            const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
            scene.add(ambientLight);

            const dirLight = new THREE.DirectionalLight(0x2f81f7, 0.8);
            dirLight.position.set(20, 40, 20);
            scene.add(dirLight);

            // Grid Floor
            const gridHelper = new THREE.GridHelper(60, 20, 0x212936, 0x141a23);
            scene.add(gridHelper);

            // Procedural District Grid Buildings
            const buildingGeo = new THREE.BoxGeometry(3, 1, 3);
            for (let x = -15; x <= 15; x += 8) {
                for (let z = -15; z <= 15; z += 8) {
                    const height = Math.floor(Math.random() * 12) + 4;
                    const mat = new THREE.MeshLambertMaterial({
                        color: 0x1c232d,
                        wireframe: false
                    });
                    const mesh = new THREE.Mesh(buildingGeo, mat);
                    mesh.scale.set(1, height, 1);
                    mesh.position.set(x, height / 2, z);
                    scene.add(mesh);
                    buildings.push({ mesh, baseHeight: height });
                }
            }

            setView('walk');
            animate();
        }

        function updateCameraPosition(mode) {
            if (!camera) return;
            switch (mode) {
                case 'walk':
                    camera.position.set(0, 3, 25);
                    camera.lookAt(0, 3, 0);
                    break;
                case 'drive':
                    camera.position.set(0, 6, 18);
                    camera.lookAt(0, 2, -10);
                    break;
                case 'sail':
                    camera.position.set(-25, 8, 25);
                    camera.lookAt(0, 0, 0);
                    break;
                case 'fly':
                    camera.position.set(0, 45, 0.1);
                    camera.lookAt(0, 0, 0);
                    break;
            }
        }

        function updateBuildingPhaseVisuals(phase) {
            const colors = { 1: 0xd29922, 2: 0x2f81f7, 3: 0x238636, 4: 0x7ee787 };
            buildings.forEach(b => {
                b.mesh.material.color.setHex(colors[phase]);
            });
            document.getElementById('spatial-overlay').innerText = 
                `PHASE ${phase}: ${['Site Prep', 'Staging', 'Fit-Out', 'Corridor Access'][phase-1]} | Grid: 4x4 Blocks`;
        }

        function animate() {
            requestAnimationFrame(animate);
            if (scene) scene.rotation.y += 0.002;
            renderer.render(scene, camera);
        }

        // --- 7. Initialization ---
        window.onload = () => {
            init3D();
            updateUI(false);
            appendLog(`[SYS_INIT] Quebec World V6 (v6.0.0-demo1) initialized.`);
        };

        window.onresize = () => {
            const container = document.getElementById('viewport-container');
            if (camera && renderer && container) {
                camera.aspect = container.clientWidth / container.clientHeight;
                camera.updateProjectionMatrix();
                renderer.setSize(container.clientWidth, container.clientHeight);
            }
        };
    </script>
</body>
</html>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <title>Quebec World V6 — Founder Mobile Console</title>
    <!-- Three.js for 3D Spatial Rendering -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
    <style>
        :root {
            --bg-color: #090d13;
            --card-bg: #141a23;
            --card-border: #212936;
            --accent-blue: #2f81f7;
            --accent-green: #238636;
            --accent-amber: #d29922;
            --accent-red: #da3633;
            --text-primary: #f0f6fc;
            --text-secondary: #8b949e;
        }

        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            -webkit-tap-highlight-color: transparent;
        }

        body {
            background-color: var(--bg-color);
            color: var(--text-primary);
            padding: 10px;
            padding-bottom: 30px;
        }

        .header {
            padding-bottom: 10px;
            border-bottom: 1px solid var(--card-border);
            margin-bottom: 10px;
        }

        .header-top {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
        }

        .header h1 {
            font-size: 1.1rem;
            font-weight: 700;
        }

        .meta-line {
            font-size: 0.7rem;
            color: var(--text-secondary);
            margin-top: 2px;
        }

        .badge-container {
            display: flex;
            gap: 4px;
            margin-top: 6px;
        }

        .badge {
            font-size: 0.65rem;
            padding: 2px 6px;
            border-radius: 4px;
            font-weight: 600;
            text-transform: uppercase;
        }

        .badge-demo {
            background: rgba(47, 129, 247, 0.15);
            color: var(--accent-blue);
            border: 1px solid var(--accent-blue);
        }

        .badge-disabled {
            background: rgba(218, 54, 51, 0.15);
            color: var(--accent-red);
            border: 1px solid var(--accent-red);
        }

        .card {
            background: var(--card-bg);
            border: 1px solid var(--card-border);
            border-radius: 8px;
            padding: 10px;
            margin-bottom: 10px;
        }

        .card-title {
            font-size: 0.75rem;
            font-weight: 700;
            color: var(--text-secondary);
            margin-bottom: 8px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            display: flex;
            justify-content: space-between;
        }

        /* 3D Spatial Viewport Canvas */
        #viewport-container {
            position: relative;
            width: 100%;
            height: 220px;
            border-radius: 6px;
            overflow: hidden;
            border: 1px solid var(--card-border);
            background: #000;
        }

        #spatial-canvas {
            width: 100%;
            height: 100%;
            display: block;
        }

        .viewport-overlay {
            position: absolute;
            top: 6px;
            left: 6px;
            background: rgba(12, 16, 23, 0.85);
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 0.65rem;
            font-family: monospace;
            border: 1px solid var(--card-border);
        }

        .grid-2 {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 8px;
        }

        .stat-box {
            background: rgba(255, 255, 255, 0.02);
            border: 1px solid var(--card-border);
            border-radius: 6px;
            padding: 6px;
            text-align: center;
        }

        .stat-val {
            font-size: 1rem;
            font-weight: 700;
        }

        .stat-lbl {
            font-size: 0.65rem;
            color: var(--text-secondary);
        }

        /* Controls & Buttons */
        .btn-group {
            display: flex;
            gap: 6px;
            margin-top: 6px;
        }

        button {
            flex: 1;
            background: #1c232d;
            color: var(--text-primary);
            border: 1px solid var(--card-border);
            border-radius: 6px;
            padding: 8px;
            font-size: 0.75rem;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.15s ease;
        }

        button:active {
            transform: scale(0.97);
        }

        button.active {
            background: var(--accent-blue);
            border-color: var(--accent-blue);
            color: #fff;
        }

        select {
            width: 100%;
            background: #1c232d;
            color: var(--text-primary);
            border: 1px solid var(--card-border);
            border-radius: 6px;
            padding: 8px;
            font-size: 0.8rem;
            margin-bottom: 6px;
        }

        /* Crew Allocation Rows */
        .hub-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 6px 0;
            border-bottom: 1px solid rgba(255, 255, 255, 0.04);
        }

        .hub-row:last-child {
            border-bottom: none;
        }

        .hub-info {
            display: flex;
            flex-direction: column;
        }

        .hub-name {
            font-size: 0.8rem;
            font-weight: 600;
        }

        .hub-sub {
            font-size: 0.65rem;
            color: var(--text-secondary);
        }

        .counter-ctrl {
            display: flex;
            align-items: center;
            gap: 6px;
        }

        .btn-sm {
            width: 26px;
            height: 26px;
            padding: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 0.9rem;
            border-radius: 4px;
        }

        .counter-val {
            font-size: 0.85rem;
            font-weight: 700;
            min-width: 32px;
            text-align: center;
        }

        /* Threshold Alert Banner */
        .alert-banner {
            font-size: 0.7rem;
            padding: 6px 8px;
            border-radius: 4px;
            margin-bottom: 8px;
            display: none;
            font-weight: 600;
        }

        .alert-warning {
            background: rgba(210, 153, 34, 0.15);
            color: var(--accent-amber);
            border: 1px solid var(--accent-amber);
        }

        .alert-danger {
            background: rgba(218, 54, 51, 0.15);
            color: var(--accent-red);
            border: 1px solid var(--accent-red);
        }

        /* Audit Log */
        .audit-log {
            font-family: monospace;
            font-size: 0.65rem;
            color: #7ee787;
            background: #090c10;
            border: 1px solid var(--card-border);
            border-radius: 6px;
            padding: 8px;
            max-height: 110px;
            overflow-y: auto;
            word-break: break-all;
            line-height: 1.3;
        }
    </style>
</head>
<body>

    <!-- Header Governance Metadata -->
    <div class="header">
        <div class="header-top">
            <div>
                <h1>Quebec World V6</h1>
                <div class="meta-line">Entity: K2026244798 | CSD: MAAA1704550</div>
                <div class="meta-line">CEO & Landlord Console</div>
            </div>
            <div>
                <span class="badge badge-demo">v6.0.0-demo1</span>
            </div>
        </div>
        <div class="badge-container">
            <span class="badge badge-disabled">DISABLED_NON_SETTLEMENT: true</span>
            <span class="badge badge-disabled">SETTLEMENT_REMOVED: true</span>
        </div>
    </div>

    <!-- 3D Spatial Zoning & Inspection Viewport -->
    <div class="card">
        <div class="card-title">
            <span>3D Spatial Zoning Viewport</span>
            <span id="camera-label" style="color: var(--accent-blue);">WALK VIEW</span>
        </div>
        <div id="viewport-container">
            <canvas id="spatial-canvas"></canvas>
            <div class="viewport-overlay" id="spatial-overlay">
                ZONE: District 1 Grid | Height: 45m | Storeys: 12
            </div>
        </div>
        
        <!-- Multi-View Inspection Controls -->
        <div class="btn-group">
            <button id="v-walk" class="active" onclick="setView('walk')">Walk</button>
            <button id="v-drive" onclick="setView('drive')">Drive</button>
            <button id="v-sail" onclick="setView('sail')">Sail</button>
            <button id="v-fly" onclick="setView('fly')">Fly</button>
        </div>
    </div>

    <!-- Active Regional Coordination Selection -->
    <div class="card">
        <div class="card-title">Regional Coordination Centre</div>
        <select id="hub-selector" onchange="switchHub(this.value)">
            <option value="JHB">Johannesburg (Primary Coordination Centre)</option>
            <option value="CPT">Cape Town (Coastal Hub)</option>
            <option value="DBN">Durban (Maritime Logistics Hub)</option>
        </select>
    </div>

    <!-- 4-Phase Spatial Sequencing -->
    <div class="card">
        <div class="card-title">4-Phase Spatial Sequence</div>
        <div class="btn-group">
            <button id="p1" class="active" onclick="setPhase(1)">P1: Site Prep</button>
            <button id="p2" onclick="setPhase(2)">P2: Staging</button>
        </div>
        <div class="btn-group">
            <button id="p3" onclick="setPhase(3)">P3: Fit-Out</button>
            <button id="p4" onclick="setPhase(4)">P4: Access</button>
        </div>
    </div>

    <!-- Multi-Hub Crew Allocation & Dual-Pool Capacity -->
    <div class="card">
        <div class="card-title">
            <span>Crew Allocation (Active vs Reserve)</span>
            <span id="capacity-status" style="color: var(--accent-green);">CAPACITY OK</span>
        </div>

        <div id="alert-box" class="alert-banner"></div>

        <div class="hub-row">
            <div class="hub-info">
                <span class="hub-name">Management Pool</span>
                <span class="hub-sub" id="sub-mgmt">Active: 4 | Reserve: 6</span>
            </div>
            <div class="counter-ctrl">
                <button class="btn-sm" onclick="adjCrew('mgmt', -1)">-</button>
                <span class="counter-val" id="cnt-mgmt">4</span>
                <button class="btn-sm" onclick="adjCrew('mgmt', 1)">+</button>
            </div>
        </div>

        <div class="hub-row">
            <div class="hub-info">
                <span class="hub-name">Construction Crew</span>
                <span class="hub-sub" id="sub-const">Active: 12 | Reserve: 8</span>
            </div>
            <div class="counter-ctrl">
                <button class="btn-sm" onclick="adjCrew('const', -1)">-</button>
                <span class="counter-val" id="cnt-const">12</span>
                <button class="btn-sm" onclick="adjCrew('const', 1)">+</button>
            </div>
        </div>

        <div class="hub-row">
            <div class="hub-info">
                <span class="hub-name">Tech Dev & Engineering</span>
                <span class="hub-sub" id="sub-tech">Active: 8 | Reserve: 4</span>
            </div>
            <div class="counter-ctrl">
                <button class="btn-sm" onclick="adjCrew('tech', -1)">-</button>
                <span class="counter-val" id="cnt-tech">8</span>
                <button class="btn-sm" onclick="adjCrew('tech', 1)">+</button>
            </div>
        </div>

        <div class="hub-row">
            <div class="hub-info">
                <span class="hub-name">Raw Materials Logistics</span>
                <span class="hub-sub" id="sub-raw">Active: 6 | Reserve: 10</span>
            </div>
            <div class="counter-ctrl">
                <button class="btn-sm" onclick="adjCrew('raw', -1)">-</button>
                <span class="counter-val" id="cnt-raw">6</span>
                <button class="btn-sm" onclick="adjCrew('raw', 1)">+</button>
            </div>
        </div>
    </div>

    <!-- Audit Chain Integrity Log -->
    <div class="card">
        <div class="card-title">Chained FNV-1a State Audit Log</div>
        <div class="audit-log" id="audit-log"></div>
    </div>

    <script>
        // --- 1. Global State Definition ---
        let state = {
            hub: 'JHB',
            phase: 1,
            view: 'walk',
            crew: {
                mgmt: { active: 4, reserve: 6, maxActive: 8 },
                const: { active: 12, reserve: 8, maxActive: 18 },
                tech: { active: 8, reserve: 4, maxActive: 10 },
                raw: { active: 6, reserve: 10, maxActive: 12 }
            },
            prevHash: '811c9dc5'
        };

        // --- 2. BroadcastChannel Cross-Tab Synchronization ---
        const channel = new BroadcastChannel('quebec_world_v6_sync');
        channel.onmessage = (event) => {
            if (event.data && event.data.type === 'STATE_UPDATE') {
                state = event.data.state;
                updateUI(false);
                appendLog(`[CROSS_TAB_SYNC] State synced from external window.`);
            }
        };

        function broadcastState() {
            channel.postMessage({ type: 'STATE_UPDATE', state: state });
        }

        // --- 3. FNV-1a Hash Chain Implementation ---
        function fnv1a(str, seedHex = '811c9dc5') {
            let hash = parseInt(seedHex, 16);
            for (let i = 0; i < str.length; i++) {
                hash ^= str.charCodeAt(i);
                hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
            }
            return (hash >>> 0).toString(16).padStart(8, '0');
        }

        function appendLog(actionText) {
            const logElement = document.getElementById('audit-log');
            const payload = `${actionText}|HUB:${state.hub}|P:${state.phase}|V:${state.view}|CREW:${JSON.stringify(state.crew)}`;
            const newHash = fnv1a(payload, state.prevHash);
            const timestamp = new Date().toLocaleTimeString();

            const entry = `[${timestamp}] ${actionText}<br>&gt; HASH: 0x${newHash} (Prev: 0x${state.prevHash})<br>`;
            logElement.innerHTML = entry + logElement.innerHTML;
            state.prevHash = newHash;
        }

        // --- 4. Dual-Pool Crew Allocation & Threshold Alerts ---
        function adjCrew(poolKey, delta) {
            const pool = state.crew[poolKey];
            if (delta > 0) {
                if (pool.reserve <= 0) {
                    showAlert(`Reserve pool for ${poolKey.toUpperCase()} depleted!`, 'danger');
                    return;
                }
                if (pool.active + 1 > pool.maxActive) {
                    showAlert(`Capacity limit reached for ${poolKey.toUpperCase()}! Dual-pool protection active.`, 'warning');
                    return;
                }
                pool.active += 1;
                pool.reserve -= 1;
            } else if (delta < 0) {
                if (pool.active <= 0) return;
                pool.active -= 1;
                pool.reserve += 1;
            }

            clearAlert();
            updateUI(true);
            appendLog(`Crew updated [${poolKey.toUpperCase()}]: Active=${pool.active}, Reserve=${pool.reserve}`);
        }

        function showAlert(msg, type) {
            const alertBox = document.getElementById('alert-box');
            alertBox.innerText = msg;
            alertBox.className = `alert-banner alert-${type}`;
            alertBox.style.display = 'block';
        }

        function clearAlert() {
            const alertBox = document.getElementById('alert-box');
            alertBox.style.display = 'none';
        }

        // --- 5. Phase & View Controllers ---
        function setPhase(p) {
            state.phase = p;
            [1, 2, 3, 4].forEach(i => {
                document.getElementById(`p${i}`).classList.toggle('active', i === p);
            });
            updateBuildingPhaseVisuals(p);
            updateUI(true);
            appendLog(`Phase shifted to P${p}`);
        }

        function setView(v) {
            state.view = v;
            ['walk', 'drive', 'sail', 'fly'].forEach(mode => {
                document.getElementById(`v-${mode}`).classList.toggle('active', mode === v);
            });
            document.getElementById('camera-label').innerText = `${v.toUpperCase()} VIEW`;
            updateCameraPosition(v);
            updateUI(true);
            appendLog(`Camera view mode: ${v.toUpperCase()}`);
        }

        function switchHub(hubCode) {
            state.hub = hubCode;
            updateUI(true);
            appendLog(`Regional hub selected: ${hubCode}`);
        }

        function updateUI(triggerBroadcast = true) {
            // Update Crew Counts
            Object.keys(state.crew).forEach(key => {
                const pool = state.crew[key];
                document.getElementById(`cnt-${key}`).innerText = pool.active;
                document.getElementById(`sub-${key}`).innerText = `Active: ${pool.active} | Reserve: ${pool.reserve}`;
            });

            // Update Hub Selector
            document.getElementById('hub-selector').value = state.hub;

            if (triggerBroadcast) broadcastState();
        }

        // --- 6. Three.js 3D Viewport Setup ---
        let scene, camera, renderer, buildings = [];

        function init3D() {
            const container = document.getElementById('viewport-container');
            const canvas = document.getElementById('spatial-canvas');

            scene = new THREE.Scene();
            scene.background = new THREE.Color(0x090d13);

            camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 1000);
            renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
            renderer.setSize(container.clientWidth, container.clientHeight);

            // Lighting
            const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
            scene.add(ambientLight);

            const dirLight = new THREE.DirectionalLight(0x2f81f7, 0.8);
            dirLight.position.set(20, 40, 20);
            scene.add(dirLight);

            // Grid Floor
            const gridHelper = new THREE.GridHelper(60, 20, 0x212936, 0x141a23);
            scene.add(gridHelper);

            // Procedural District Grid Buildings
            const buildingGeo = new THREE.BoxGeometry(3, 1, 3);
            for (let x = -15; x <= 15; x += 8) {
                for (let z = -15; z <= 15; z += 8) {
                    const height = Math.floor(Math.random() * 12) + 4;
                    const mat = new THREE.MeshLambertMaterial({
                        color: 0x1c232d,
                        wireframe: false
                    });
                    const mesh = new THREE.Mesh(buildingGeo, mat);
                    mesh.scale.set(1, height, 1);
                    mesh.position.set(x, height / 2, z);
                    scene.add(mesh);
                    buildings.push({ mesh, baseHeight: height });
                }
            }

            setView('walk');
            animate();
        }

        function updateCameraPosition(mode) {
            if (!camera) return;
            switch (mode) {
                case 'walk':
                    camera.position.set(0, 3, 25);
                    camera.lookAt(0, 3, 0);
                    break;
                case 'drive':
                    camera.position.set(0, 6, 18);
                    camera.lookAt(0, 2, -10);
                    break;
                case 'sail':
                    camera.position.set(-25, 8, 25);
                    camera.lookAt(0, 0, 0);
                    break;
                case 'fly':
                    camera.position.set(0, 45, 0.1);
                    camera.lookAt(0, 0, 0);
                    break;
            }
        }

        function updateBuildingPhaseVisuals(phase) {
            const colors = { 1: 0xd29922, 2: 0x2f81f7, 3: 0x238636, 4: 0x7ee787 };
            buildings.forEach(b => {
                b.mesh.material.color.setHex(colors[phase]);
            });
            document.getElementById('spatial-overlay').innerText = 
                `PHASE ${phase}: ${['Site Prep', 'Staging', 'Fit-Out', 'Corridor Access'][phase-1]} | Grid: 4x4 Blocks`;
        }

        function animate() {
            requestAnimationFrame(animate);
            if (scene) scene.rotation.y += 0.002;
            renderer.render(scene, camera);
        }

        // --- 7. Initialization ---
        window.onload = () => {
            init3D();
            updateUI(false);
            appendLog(`[SYS_INIT] Quebec World V6 (v6.0.0-demo1) initialized.`);
        };

        window.onresize = () => {
            const container = document.getElementById('viewport-container');
            if (camera && renderer && container) {
                camera.aspect = container.clientWidth / container.clientHeight;
                camera.updateProjectionMatrix();
                renderer.setSize(container.clientWidth, container.clientHeight);
            }
        };
    </script>
</body>
</html>
<!-- ... existing code ... -->
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Quebec World V6 — Jupiter Music &amp; Video Studios + x5 Inventory (v6.0.0-demo1)</title>
  <script src="https://cdn.tailwindcss.com"></script>
<!-- ... existing code ... -->
      <span class="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-400/50 text-amber-200 font-bold mono">
        SIMULATION / DEMO ONLY: v6.0.0-demo1
      </span>
      <span class="text-amber-100/95 font-medium">
        Entity <span class="mono text-cyan-300 font-bold">K2026244798</span> (ZA) • <span class="mono text-amber-200">DEMO / PITCH SIMULATION</span>
      </span>
    </div>
    <div class="flex flex-wrap items-center gap-1.5 text-[11px] mono">
      <span id="headerSseBadge" class="px-2 py-0.5 rounded-md bg-cyan-500/15 border border-cyan-400/40 text-cyan-200">
        :8787 SSE LIVE (#1)
      </span>
      <span class="px-2 py-0.5 rounded-md bg-rose-500/20 border border-rose-400/45 text-rose-200 font-semibold">
        DISABLED_NON_SETTLEMENT
      </span>
      <span class="px-2 py-0.5 rounded-md bg-slate-900/90 border border-slate-600 text-emerald-300 font-semibold">
        STATE: SETTLEMENT_REMOVED
      </span>
    </div>
  </header>
<!-- ... existing code ... -->
        <!-- 3D Top-Left HUD -->
        <div class="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 z-10 max-w-[78%]">
          <span class="px-2.5 py-1 rounded-lg bg-slate-950/85 border border-cyan-400/40 text-[11px] mono text-cyan-300 font-semibold">
            JUPITER 3D • 47 NODES • 49 CREW • MUSIC/VIDEO STUDIOS • INV x5 • AI CARS • TECH-BP
          </span>
          <span id="mainCamBadge" class="px-2.5 py-1 rounded-lg bg-slate-950/85 border border-slate-700 text-[11px] mono text-slate-300">
            CAM: OVERVIEW
          </span>
        </div>
<!-- ... existing code ... -->
          <div id="mainGridGuardPill" class="pointer-events-auto px-2.5 py-1 rounded-xl bg-emerald-950/90 border border-emerald-500/45 text-[10px] mono text-emerald-300 font-semibold">
            GRID: BALANCED_AUTO • GATE &lt;=35% • 8 STUDIOS • ALL 47 BLDGS x5 INV
          </div>
        </div>
      </div>

      <!-- Camera Focus Presets, Blueprint Bay Controls & Facade Sync -->
      <div class="glass-shell rounded-2xl p-3 space-y-2.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-xs font-bold uppercase tracking-wider text-cyan-300 mono">Jupiter 3D Camera Presets, Music/Video Studios &amp; x5 Inventory</span>
          <span class="text-[11px] mono text-slate-400">Pretoria / ZA • Music &amp; Video Studios • x5 Per-Building Inventory • Full-Iron AI Cars &amp; Tech-BP</span>
        </div>

        <div id="cameraPresetStrip" class="flex flex-wrap gap-1.5 text-[11px]">
          <button type="button" data-preset="overview" class="cam-btn px-2.5 py-1 rounded-lg bg-cyan-500/25 border border-cyan-400 text-cyan-200 font-semibold">Overview</button>
          <button type="button" data-preset="music_studios" class="cam-btn px-2.5 py-1 rounded-lg bg-fuchsia-500/25 hover:bg-fuchsia-500/35 border border-fuchsia-400/60 text-fuchsia-200 font-semibold">MUSIC STUDIOS</button>
          <button type="button" data-preset="video_studios" class="cam-btn px-2.5 py-1 rounded-lg bg-sky-500/25 hover:bg-sky-500/35 border border-sky-400/60 text-sky-200 font-semibold">VIDEO STUDIOS</button>
          <button type="button" data-preset="iron_foundry" class="cam-btn px-2.5 py-1 rounded-lg bg-zinc-700/40 hover:bg-zinc-600/50 border border-zinc-400/60 text-zinc-100 font-semibold">IRON FOUNDRY</button>
          <button type="button" data-preset="blueprint_bay" class="cam-btn px-2.5 py-1 rounded-lg bg-indigo-500/25 hover:bg-indigo-500/35 border border-indigo-400/60 text-indigo-200 font-semibold">BLUEPRINT BAY</button>
          <button type="button" data-preset="tech_rack" class="cam-btn px-2.5 py-1 rounded-lg bg-violet-500/25 hover:bg-violet-500/35 border border-violet-400/60 text-violet-200 font-semibold">TECH-BP RACK</button>
          <button type="button" data-preset="iron_fleet" class="cam-btn px-2.5 py-1 rounded-lg bg-slate-800/90 hover:bg-slate-700 border border-cyan-400/45 text-cyan-200 font-semibold">AI &amp; IRON FLEET</button>
          <button type="button" data-preset="tunnel" class="cam-btn px-2.5 py-1 rounded-lg bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-slate-200">Glass Tunnel &amp; LEDs</button>
          <button type="button" data-preset="resort" class="cam-btn px-2.5 py-1 rounded-lg bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-slate-200">Resort Island &amp; Spa</button>
          <button type="button" data-preset="campus" class="cam-btn px-2.5 py-1 rounded-lg bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-slate-200">5 Universities &amp; Arena</button>
          <button type="button" data-preset="airports" class="cam-btn px-2.5 py-1 rounded-lg bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-slate-200">2 Airports (APT-01/02)</button>
          <button type="button" data-preset="mines" class="cam-btn px-2.5 py-1 rounded-lg bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-slate-200">5 Mines (MINE-01..05)</button>
          <button type="button" data-preset="microgrid" class="cam-btn px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/50 text-emerald-200 font-semibold">4 Microgrid Hubs</button>
          <button type="button" data-preset="interior" class="cam-btn px-2.5 py-1 rounded-lg bg-teal-500/20 hover:bg-teal-500/30 border border-teal-400/50 text-teal-200 font-semibold">Glass Interior &amp; TV</button>
        </div>
<!-- ... existing code ... -->
            <button id="quickAllocAllTechBtn" type="button" class="px-2.5 py-1.5 rounded-lg bg-violet-500/25 hover:bg-violet-500/35 border border-violet-400/55 text-violet-100 font-bold mono">
              ⚡ ALLOC TECH-BP +20%
            </button>
            <button id="quickVerifyInvX5Btn" type="button" class="px-2.5 py-1.5 rounded-lg bg-emerald-500/25 hover:bg-emerald-500/35 border border-emerald-400/55 text-emerald-100 font-bold mono">
              📦 LOCK ALL x5 INV
            </button>
          </div>
          <div class="flex items-center gap-2 mono text-[11px] text-slate-300">
<!-- ... existing code ... -->
        <!-- Mobile OS Tab Bar (6 Tabs including STUDIOS & INV x5) -->
        <nav id="mobileOsTabs" class="grid grid-cols-3 sm:grid-cols-6 gap-1 bg-slate-950/90 p-1 rounded-2xl border border-slate-800 text-[9.5px] mono font-bold">
          <button type="button" data-os-tab="home" class="os-tab-btn py-2 px-1 rounded-xl bg-cyan-400 text-slate-950 text-center">HOME / EXEC</button>
          <button type="button" data-os-tab="studios" class="os-tab-btn py-2 px-1 rounded-xl text-fuchsia-200 hover:bg-slate-800 text-center">STUDIOS &amp; INV x5</button>
          <button type="button" data-os-tab="pip" class="os-tab-btn py-2 px-1 rounded-xl text-slate-300 hover:bg-slate-800 text-center">3D PIP</button>
          <button type="button" data-os-tab="crew" class="os-tab-btn py-2 px-1 rounded-xl text-slate-300 hover:bg-slate-800 text-center">CREW VITALS</button>
          <button type="button" data-os-tab="ops" class="os-tab-btn py-2 px-1 rounded-xl text-slate-300 hover:bg-slate-800 text-center">OPS &amp; GRID</button>
          <button type="button" data-os-tab="leasing" class="os-tab-btn py-2 px-1 rounded-xl text-slate-300 hover:bg-slate-800 text-center">LEASING/AUDIT</button>
        </nav>

        <!-- Mobile OS Screen Body -->
        <div class="bg-slate-950/85 border border-slate-800/90 rounded-2xl p-3 min-h-[470px] max-h-[560px] overflow-y-auto custom-scroll space-y-3">

          <!-- TAB 1: HOME / EXEC -->
          <div id="os-panel-home" class="os-panel space-y-3">
            <div class="grid grid-cols-2 gap-2 text-[11px] mono">
              <div class="os-card rounded-xl p-2.5">
                <div class="text-[10px] text-slate-400">NODES / CREW</div>
                <div class="text-sm font-extrabold text-cyan-300 mt-0.5">47 NODES • 49 CREW</div>
                <div id="execGateCapLabel" class="text-[10px] text-emerald-300 mt-0.5">GATE CAP: ≤35.0%</div>
              </div>
              <div class="os-card rounded-xl p-2.5">
                <div class="text-[10px] text-slate-400">MICROGRID &amp; BESS</div>
                <div id="execGridMw" class="text-sm font-extrabold text-emerald-300 mt-0.5">148.0 MW</div>
                <div id="execBessPct" class="text-[10px] text-cyan-300 mt-0.5">BESS: 82.4%</div>
              </div>
              <div class="os-card rounded-xl p-2.5">
                <div class="text-[10px] text-slate-400">IRON FOUNDRY &amp; ORE</div>
                <div id="execOreTons" class="text-sm font-extrabold text-amber-300 mt-0.5">58,290t ORE</div>
                <div id="execIronStock" class="text-[10px] text-zinc-200 mt-0.5">IRON-MFG-01: 14,800t Fe</div>
              </div>
              <div class="os-card rounded-xl p-2.5">
                <div class="text-[10px] text-slate-400">STUDIOS &amp; x5 INV</div>
                <div id="execStudiosInvKpi" class="text-sm font-extrabold text-fuchsia-300 mt-0.5">8 STUDIOS • 47x5 INV</div>
                <div id="execSpaTemp" class="text-[10px] text-pink-300 mt-0.5">38.5°C SPA • 9 FLIGHTS</div>
              </div>
            </div>

            <!-- Music & Video Studios Summary + x5 Inventory Quick Matrix on HOME / EXEC -->
            <div class="os-card rounded-xl p-2.5 space-y-2 border border-fuchsia-400/40">
              <div class="flex items-center justify-between text-[10px] mono">
                <span class="font-bold text-fuchsia-300">MUSIC &amp; VIDEO STUDIOS (MUS-01..04 / VID-01..04)</span>
                <button id="homeOpenStudiosTabBtn" type="button" class="px-2 py-0.5 rounded bg-fuchsia-500/20 border border-fuchsia-400/45 text-fuchsia-200 font-bold">OPEN STUDIO SUITE</button>
              </div>
              <div class="grid grid-cols-3 gap-1.5 text-[10px] mono font-bold">
                <button id="homeRecordMusicBtn" type="button" class="py-1.5 px-1.5 rounded-lg bg-fuchsia-500/20 hover:bg-fuchsia-500/30 border border-fuchsia-400/45 text-fuchsia-200">🎵 Music Take</button>
                <button id="homeShootVideoBtn" type="button" class="py-1.5 px-1.5 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/45 text-sky-200">🎬 Video Shoot</button>
                <button id="homeSyncAvBtn" type="button" class="py-1.5 px-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/45 text-cyan-200">🎛 A/V Sync</button>
              </div>
              <div id="homeStudiosCompactList" class="space-y-1 max-h-28 overflow-y-auto custom-scroll text-[10px] mono"></div>
            </div>

            <div class="os-card rounded-xl p-2.5 space-y-2 border border-emerald-400/40">
              <div class="flex items-center justify-between text-[10px] mono">
                <span class="font-bold text-emerald-300">PER-BUILDING INVENTORY ALLOCATION (x5 EACH)</span>
                <span id="homeInvX5SummaryBadge" class="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 font-bold">47/47 AT x5</span>
              </div>
              <div id="homeInvX5Preview" class="text-[10px] mono text-slate-200 bg-slate-950/90 border border-slate-800 rounded-lg p-2 space-y-1"></div>
              <div class="flex gap-1.5 text-[10px] mono font-bold">
                <button id="homeDispatchInvX5Btn" type="button" class="flex-1 py-1.5 px-2 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/45 text-emerald-200">Dispatch x5 Crate to Node</button>
                <button id="homeLockAllInvX5Btn" type="button" class="flex-1 py-1.5 px-2 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/45 text-cyan-200">Verify &amp; Lock All x5</button>
              </div>
            </div>
<!-- ... existing code ... -->
          <!-- NEW TAB: STUDIOS & INV x5 -->
          <div id="os-panel-studios" class="os-panel hidden space-y-2.5">
            <!-- Music Studios (MUS-STU-01 .. MUS-STU-04) -->
            <div class="os-card rounded-xl p-2.5 space-y-2 border border-fuchsia-400/40">
              <div class="flex items-center justify-between text-[11px] mono">
                <span class="font-bold text-fuchsia-300">MUSIC PRODUCTION STUDIOS (MUS-STU-01..04)</span>
                <button id="studioSnapMusicBtn" type="button" class="px-2 py-0.5 rounded bg-fuchsia-500/20 border border-fuchsia-400/45 text-fuchsia-200 font-bold text-[10px]">SNAP 3D</button>
              </div>
              <div class="grid grid-cols-3 gap-1.5 text-[10px] mono font-bold">
                <button id="musRecordSessionBtn" type="button" class="py-1.5 px-1.5 rounded-lg bg-fuchsia-500/20 hover:bg-fuchsia-500/30 border border-fuchsia-400/45 text-fuchsia-200">🎵 Record Master</button>
                <button id="musSynthChordBtn" type="button" class="py-1.5 px-1.5 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/45 text-purple-200">🎹 Synth Cue</button>
                <button id="musMixStemBtn" type="button" class="py-1.5 px-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/45 text-cyan-200">🎚 Stem Mix</button>
              </div>
              <div id="musicStudiosList" class="space-y-1.5 text-[10px] mono"></div>
            </div>

            <!-- Video & Cinema Studios (VID-STU-01 .. VID-STU-04) -->
            <div class="os-card rounded-xl p-2.5 space-y-2 border border-sky-400/40">
              <div class="flex items-center justify-between text-[11px] mono">
                <span class="font-bold text-sky-300">VIDEO &amp; CINEMA STUDIOS (VID-STU-01..04)</span>
                <button id="studioSnapVideoBtn" type="button" class="px-2 py-0.5 rounded bg-sky-500/20 border border-sky-400/45 text-sky-200 font-bold text-[10px]">SNAP 3D</button>
              </div>
              <div class="grid grid-cols-3 gap-1.5 text-[10px] mono font-bold">
                <button id="vidShootReelBtn" type="button" class="py-1.5 px-1.5 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/45 text-sky-200">🎬 Shoot Reel</button>
                <button id="vidColorGradeBtn" type="button" class="py-1.5 px-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/45 text-amber-200">🎨 HDR Grade</button>
                <button id="vidSyncMasterBtn" type="button" class="py-1.5 px-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/45 text-emerald-200">📡 Sync A/V</button>
              </div>
              <div id="videoStudiosList" class="space-y-1.5 text-[10px] mono"></div>
            </div>

            <!-- Per-Building x5 Inventory Allocation Inspector (INV-X5-MATRIX) -->
            <div class="os-card rounded-xl p-2.5 space-y-2 border border-emerald-400/45">
              <div class="flex items-center justify-between text-[11px] mono">
                <span class="font-bold text-emerald-300">INV-X5-MATRIX • x5 PER BUILDING</span>
                <span id="invX5GlobalCountBadge" class="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/45 text-emerald-200 font-bold text-[10px]">25u / BLDG</span>
              </div>
              <div class="flex items-center gap-1.5 text-[10px] mono">
                <select id="invX5BuildingSelect" class="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-cyan-200"></select>
                <button id="invX5FocusBuildingBtn" type="button" class="px-2.5 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/45 text-cyan-200 font-bold">FOCUS</button>
              </div>
              <div id="invX5BuildingDetailList" class="space-y-1 text-[10px] mono bg-slate-950/90 border border-slate-800 rounded-lg p-2"></div>
              <div class="grid grid-cols-2 gap-1.5 text-[10px] mono font-bold">
                <button id="invX5DispatchCrateBtn" type="button" class="py-1.5 px-2 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/45 text-emerald-200">Dispatch x5 to Building</button>
                <button id="invX5VerifyAllBtn" type="button" class="py-1.5 px-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/45 text-amber-200">Verify &amp; Lock All (x5 Each)</button>
              </div>
              <div id="invX5RosterSummary" class="space-y-1 max-h-36 overflow-y-auto custom-scroll text-[10px] mono"></div>
            </div>
          </div>

          <!-- TAB 2: 3D PIP -->
<!-- ... existing code ... -->
      const STORAGE_KEY = "quebec_world_v6_jupiter_music_video_studios_inv_x5_k2026244798_v1";

      function fnv1a32Hex(str, seed = 0x811c9dc5) {
// ... existing code ...
      const IRON_FOUNDRY_POS = { x: -24, z: 8 };
      const BLUEPRINT_BAY_POS = { x: -12, z: -8 };
      const TECH_RACK_POS = { x: 14, z: -12 };

      // 5 Standardized Inventory Slots Allocated at x5 Units Per Building
      const BUILDING_INV_X5_CATEGORIES = [
        { code: "INV-AVM", name: "Studio Monitors & A/V Rigs", qty: 5 },
        { code: "INV-TVM", name: "Smart TV & Workstation Displays", qty: 5 },
        { code: "INV-BPC", name: "Microgrid BESS & Power Cells", qty: 5 },
        { code: "INV-IRP", name: "Full-Iron Drone & Utility Pods", qty: 5 },
        { code: "INV-MDK", name: "Medical & Vitals Spa Kits", qty: 5 }
      ];

      function createInitialBuildingInventoryX5() {
        const map = {};
        JUPITER_NODES.forEach((n, idx) => {
          map[n.id] = {
            nodeId: n.id,
            nodeName: n.name,
            sector: n.sector,
            verifiedX5: true,
            dispatchesX5: 1 + (idx % 3),
            items: BUILDING_INV_X5_CATEGORIES.map((cat) => ({
              code: cat.code,
              name: cat.name,
              allocated: 5,
              target: 5
            }))
          };
        });
        return map;
      }

      // 4 Music Production Studios (MUS-STU-01 .. MUS-STU-04)
      function createInitialMusicStudios() {
        return [
          { id: "MUS-STU-01", name: "Jupiter Dolby Atmos Mastering Hall", x: 24, z: 18, bpm: 124, takes: 18, activeTrack: "Pretoria Dawn Atmos Master", status: "RECORDING_ATMOS" },
          { id: "MUS-STU-02", name: "Amapiano & Synth Analog Lab", x: 30, z: 22, bpm: 115, takes: 24, activeTrack: "Subsea Pulse Rhodes Session", status: "LIVE_SYNTH" },
          { id: "MUS-STU-03", name: "Orchestral Foley & Scoring Room", x: 22, z: 26, bpm: 96, takes: 12, activeTrack: "Grand Arena Anthem Score", status: "TRACKING_STRINGS" },
          { id: "MUS-STU-04", name: "Vocal Booth & Spatial Stem Suite", x: 28, z: 14, bpm: 120, takes: 15, activeTrack: "K2026 Spatial Stem Pack", status: "MIXING_STEMS" }
        ];
      }

      // 4 Video & Cinema Production Studios (VID-STU-01 .. VID-STU-04)
      function createInitialVideoStudios() {
        return [
          { id: "VID-STU-01", name: "Jupiter LED Volume Soundstage", x: 38, z: 12, fps: 60, reels: 14, activeReel: "Jupiter AI Fleet Commercial", status: "LED_VOLUME_SHOOT" },
          { id: "VID-STU-02", name: "Cinema Crane & Motion-Control Bay", x: 44, z: 16, fps: 120, reels: 9, activeReel: "Subsea Glass Tunnel Flythrough", status: "MOTION_RIG_ACTIVE" },
          { id: "VID-STU-03", name: "8K HDR Color Grading & DI Suite", x: 36, z: 20, fps: 48, reels: 21, activeReel: "Resort Spa & Microgrid Pitch", status: "HDR_GRADING" },
          { id: "VID-STU-04", name: "Live Broadcast & XR Virtual Stage", x: 42, z: 8, fps: 60, reels: 16, activeReel: "Founder OS Executive Keynote", status: "XR_BROADCAST_READY" }
        ];
      }

      // Full-Iron Transport Blueprints (Planes, Boats, AI Cars -> Body, Parts, Engines)
// ... existing code ...
      const defaultOsState = {
        schema: "quebec.world.v6.jupiter_music_video_studios_inv_x5",
        version: "v6.0.0-demo1",
        entityId: "K2026244798",
        jurisdiction: "South Africa",
        mode: "DEMO / PITCH SIMULATION",
        policy: "DISABLED_NON_SETTLEMENT",
        settlementRemoved: true,
        activeOsTab: "home",
        cameraPreset: "overview",
        selectedNodeId: "SC-JUPITER-01",
        selectedNpcId: "NPC-01",
        selectedIronId: "IR-TRK-01",
        selectedAiCarCode: "AICAR-01",
        selectedTechBpId: "TECH-BP-TVMON",
        selectedMusicStudioId: "MUS-STU-01",
        selectedVideoStudioId: "VID-STU-01",
        musicStudios: createInitialMusicStudios(),
        videoStudios: createInitialVideoStudios(),
        buildingInventoryX5: createInitialBuildingInventoryX5(),
        voiceGender: "FEMALE",
// ... existing code ...
          if (!Array.isArray(osState.aiCars) || osState.aiCars.length !== 12) osState.aiCars = createInitialAiCars();
          if (!Array.isArray(osState.techBlueprints) || osState.techBlueprints.length !== 7) osState.techBlueprints = createInitialTechBlueprints();
          if (!Array.isArray(osState.musicStudios) || osState.musicStudios.length !== 4) osState.musicStudios = createInitialMusicStudios();
          if (!Array.isArray(osState.videoStudios) || osState.videoStudios.length !== 4) osState.videoStudios = createInitialVideoStudios();
          if (!osState.buildingInventoryX5 || Object.keys(osState.buildingInventoryX5).length !== 47) {
            osState.buildingInventoryX5 = createInitialBuildingInventoryX5();
          }
          if (!Array.isArray(osState.ironFleet) || osState.ironFleet.length !== 4) osState.ironFleet = createInitialIronFleet();
// ... existing code ...
        ironFleetVisuals: [],
        blueprintBayMeshes: [],
        techRackMeshes: [],
        musicStudioMeshes: [],
        videoStudioMeshes: [],
        forgeBeacon: null,
// ... existing code ...
        targetScene.add(rackGroup);
      }

      // Build 3D Music Production Studios (MUS-STU-01 .. MUS-STU-04) & Video Studios (VID-STU-01 .. VID-STU-04)
      function buildMusicAndVideoStudios3D(targetScene, isMain) {
        const musAcoustMat = new THREE.MeshStandardMaterial({ color: "#3b0764", metalness: 0.72, roughness: 0.32 });
        const musWaveMat = new THREE.MeshBasicMaterial({ color: "#e879f9" });

        osState.musicStudios.forEach((ms, idx) => {
          const mg = new THREE.Group();
          mg.position.set(ms.x, 0, ms.z);

          const hall = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.8, 4.8), musAcoustMat);
          hall.position.y = 1.9;
          hall.userData = { musicStudioId: ms.id };
          mg.add(hall);

          const waveBar = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.32, 0.2), musWaveMat);
          waveBar.position.set(0, 3.15, 2.46);
          waveBar.userData = { musicStudioId: ms.id };
          mg.add(waveBar);

          const spire = new THREE.Mesh(
            new THREE.CylinderGeometry(0.18, 0.26, 2.2, 8),
            new THREE.MeshBasicMaterial({ color: "#c084fc" })
          );
          spire.position.set(1.8, 4.8, -1.2);
          spire.userData = { musicStudioId: ms.id };
          mg.add(spire);

          targetScene.add(mg);
          if (isMain) threeCtx.musicStudioMeshes.push({ studioId: ms.id, mesh: mg, waveBar, idx });
        });

        const vidStageMat = new THREE.MeshStandardMaterial({ color: "#0c4a6e", metalness: 0.78, roughness: 0.28 });
        const vidLedMat = new THREE.MeshBasicMaterial({ color: "#38bdf8" });

        osState.videoStudios.forEach((vs, idx) => {
          const vg = new THREE.Group();
          vg.position.set(vs.x, 0, vs.z);

          const stage = new THREE.Mesh(new THREE.BoxGeometry(6.2, 4.2, 5.2), vidStageMat);
          stage.position.y = 2.1;
          stage.userData = { videoStudioId: vs.id };
          vg.add(stage);

          const ledWall = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.5, 0.22), vidLedMat);
          ledWall.position.set(0, 2.35, 2.66);
          ledWall.userData = { videoStudioId: vs.id };
          vg.add(ledWall);

          const jibArm = new THREE.Mesh(
            new THREE.BoxGeometry(0.24, 0.24, 3.6),
            new THREE.MeshStandardMaterial({ color: "#e2e8f0", metalness: 0.85, roughness: 0.2 })
          );
          jibArm.position.set(0, 4.55, 0.4);
          jibArm.userData = { videoStudioId: vs.id };
          vg.add(jibArm);

          targetScene.add(vg);
          if (isMain) threeCtx.videoStudioMeshes.push({ studioId: vs.id, mesh: vg, ledWall, idx });
        });
      }

      function buildJupiterWorld(targetScene, isMain) {
// ... existing code ...
        // 3D TECH-BP-MATRIX Hardware & Iron Enclosure Rack
        buildTechBlueprintRack(targetScene, isMain);

        // Dedicated 3D Music Studios & Video Production Studios
        buildMusicAndVideoStudios3D(targetScene, isMain);

        // 47 High-Rise Buildings with Glass Front Walls, Unlocked Doors, Smart TVs & Live Billboards
// ... existing code ...
        for (let i = 0; i < hits.length; i++) {
          const ud = hits[i].object.userData || {};
          if (ud.musicStudioId) {
            const ms = osState.musicStudios.find((m) => m.id === ud.musicStudioId);
            if (ms) {
              osState.selectedMusicStudioId = ms.id;
              synthAudio.playChime(523.25);
              renderStudiosAndInventoryUI();
              notifyOs(`${ms.id} (${ms.name}): ${ms.bpm} BPM • ${ms.takes} takes • ${ms.activeTrack}.`);
              return;
            }
          }
          if (ud.videoStudioId) {
            const vs = osState.videoStudios.find((v) => v.id === ud.videoStudioId);
            if (vs) {
              osState.selectedVideoStudioId = vs.id;
              synthAudio.playChime(659.25);
              renderStudiosAndInventoryUI();
              notifyOs(`${vs.id} (${vs.name}): ${vs.fps} FPS • ${vs.reels} reels • ${vs.activeReel}.`);
              return;
            }
          }
          if (ud.techBpId) {
// ... existing code ...
        const orb = threeCtx.mainOrbit;
        if (preset === "overview") { orb.tx = 0; orb.tz = 0; orb.radius = 94; orb.pitch = 0.68; orb.yaw = 0.52; }
        else if (preset === "music_studios") { orb.tx = 26; orb.tz = 20; orb.radius = 24; orb.pitch = 0.50; orb.yaw = 0.45; }
        else if (preset === "video_studios") { orb.tx = 40; orb.tz = 14; orb.radius = 24; orb.pitch = 0.50; orb.yaw = 0.35; }
        else if (preset === "iron_foundry") { orb.tx = IRON_FOUNDRY_POS.x; orb.tz = IRON_FOUNDRY_POS.z; orb.radius = 24; orb.pitch = 0.46; orb.yaw = 0.55; }
// ... existing code ...
      // Music Studios, Video Studios & x5 Per-Building Inventory Functions
      function recordMusicSession() {
        const ms = osState.musicStudios.find((m) => m.id === osState.selectedMusicStudioId) || osState.musicStudios[0];
        ms.takes += 1;
        ms.status = "MASTER_CAPTURED";
        synthAudio.playChime(587.33);
        setTimeout(() => synthAudio.playChime(880.0), 110);
        renderStudiosAndInventoryUI();
        saveOsState();
        const msg = `${ms.id} (${ms.name}) captured Take #${ms.takes} at ${ms.bpm} BPM ("${ms.activeTrack}").`;
        speakAnnouncement(`Recorded master take at ${ms.name}.`, osState.voiceGender);
        pushAlert("MUSIC STUDIO", msg);
        appendAudit("MUSIC_SESSION", msg);
        notifyOs(msg);
      }

      function shootVideoReel() {
        const vs = osState.videoStudios.find((v) => v.id === osState.selectedVideoStudioId) || osState.videoStudios[0];
        vs.reels += 1;
        vs.status = "REEL_CAPTURED";
        synthAudio.playChime(659.25);
        renderStudiosAndInventoryUI();
        saveOsState();
        const msg = `${vs.id} (${vs.name}) shot Reel #${vs.reels} at ${vs.fps} FPS ("${vs.activeReel}").`;
        speakAnnouncement(`Shot cinema reel at ${vs.name}.`, osState.voiceGender);
        pushAlert("VIDEO STUDIO", msg);
        appendAudit("VIDEO_SHOOT", msg);
        notifyOs(msg);
      }

      function syncAudioVideoMaster() {
        const ms = osState.musicStudios.find((m) => m.id === osState.selectedMusicStudioId) || osState.musicStudios[0];
        const vs = osState.videoStudios.find((v) => v.id === osState.selectedVideoStudioId) || osState.videoStudios[0];
        ms.takes += 1;
        vs.reels += 1;
        synthAudio.playChime(783.99);
        renderStudiosAndInventoryUI();
        saveOsState();
        const msg = `Synced A/V Master between ${ms.id} (${ms.activeTrack}) and ${vs.id} (${vs.activeReel}).`;
        pushAlert("A/V SYNC", msg);
        appendAudit("AV_MASTER_SYNC", msg);
        notifyOs(msg);
      }

      function dispatchInventoryX5ToBuilding(nodeId = null) {
        const targetId = nodeId || osState.selectedNodeId || "SC-JUPITER-01";
        const rec = osState.buildingInventoryX5[targetId];
        if (!rec) return;
        rec.items.forEach((it) => { it.allocated = 5; it.target = 5; });
        rec.verifiedX5 = true;
        rec.dispatchesX5 += 1;
        synthAudio.playChime(783.99);
        renderStudiosAndInventoryUI();
        saveOsState();
        const msg = `Dispatched x5 inventory crate (5 units each across 5 categories = 25u) to ${targetId} (${rec.nodeName}).`;
        pushAlert("INV x5", msg);
        appendAudit("INV_X5_DISPATCH", msg);
        notifyOs(msg);
      }

      function verifyAndLockAllBuildingsX5() {
        let count = 0;
        JUPITER_NODES.forEach((n) => {
          const rec = osState.buildingInventoryX5[n.id] || {
            nodeId: n.id,
            nodeName: n.name,
            sector: n.sector,
            verifiedX5: true,
            dispatchesX5: 1,
            items: BUILDING_INV_X5_CATEGORIES.map((c) => ({ code: c.code, name: c.name, allocated: 5, target: 5 }))
          };
          rec.items.forEach((it) => { it.allocated = 5; it.target = 5; });
          rec.verifiedX5 = true;
          osState.buildingInventoryX5[n.id] = rec;
          count += 1;
        });
        synthAudio.playForgePulse();
        renderStudiosAndInventoryUI();
        saveOsState();
        const msg = `Verified & locked x5 per-category inventory (25 units/building) across all ${count} Jupiter buildings.`;
        speakAnnouncement(`Verified x5 inventory allocation across all ${count} buildings.`, osState.voiceGender);
        pushAlert("INV x5 LOCK", msg);
        appendAudit("INV_X5_LOCK_ALL", msg);
        notifyOs(msg);
      }

      function renderStudiosAndInventoryUI() {
        const kpiEl = document.getElementById("execStudiosInvKpi");
        if (kpiEl) kpiEl.textContent = "8 STUDIOS • 47x5 INV";

        const homeStudiosEl = document.getElementById("homeStudiosCompactList");
        if (homeStudiosEl) {
          const activeMs = osState.musicStudios.find((m) => m.id === osState.selectedMusicStudioId) || osState.musicStudios[0];
          const activeVs = osState.videoStudios.find((v) => v.id === osState.selectedVideoStudioId) || osState.videoStudios[0];
          homeStudiosEl.innerHTML = `
            <div class="flex items-center justify-between bg-slate-950/90 border border-slate-800 rounded-lg px-2 py-1">
              <span class="truncate"><b class="text-fuchsia-300">🎵 ${activeMs.id}</b> ${activeMs.name}</span>
              <span class="text-cyan-300 shrink-0">${activeMs.bpm}BPM • ${activeMs.takes}t</span>
            </div>
            <div class="flex items-center justify-between bg-slate-950/90 border border-slate-800 rounded-lg px-2 py-1">
              <span class="truncate"><b class="text-sky-300">🎬 ${activeVs.id}</b> ${activeVs.name}</span>
              <span class="text-emerald-300 shrink-0">${activeVs.fps}FPS • ${activeVs.reels}r</span>
            </div>
          `;
        }

        const selNodeId = osState.selectedNodeId || "SC-JUPITER-01";
        const selRec = osState.buildingInventoryX5[selNodeId] || osState.buildingInventoryX5["SC-JUPITER-01"];
        const homeInvPreview = document.getElementById("homeInvX5Preview");
        if (homeInvPreview && selRec) {
          homeInvPreview.innerHTML = `
            <div class="flex items-center justify-between font-bold text-cyan-300">
              <span>${selRec.nodeId} • ${selRec.nodeName}</span>
              <span class="text-emerald-300">LOCKED x5 EACH (25u)</span>
            </div>
            <div class="text-[9.5px] text-slate-300">${selRec.items.map((it) => `${it.code}: x${it.allocated}`).join(" • ")}</div>
          `;
        }

        const musList = document.getElementById("musicStudiosList");
        if (musList) {
          musList.innerHTML = osState.musicStudios.map((ms) => {
            const active = ms.id === osState.selectedMusicStudioId;
            return `
              <div data-mus="${ms.id}" class="mus-studio-row cursor-pointer rounded-lg p-1.5 border ${active ? "bg-fuchsia-500/20 border-fuchsia-400 text-white" : "bg-slate-950/90 border-slate-800 text-slate-300 hover:bg-slate-900"}">
                <div class="flex items-center justify-between">
                  <span class="font-bold text-fuchsia-300">${ms.id} • ${ms.name}</span>
                  <span class="text-cyan-300 font-bold shrink-0">${ms.bpm} BPM • ${ms.takes} takes</span>
                </div>
                <div class="text-[9px] text-slate-300 truncate">Session: ${ms.activeTrack} (${ms.status})</div>
              </div>
            `;
          }).join("");
          musList.querySelectorAll(".mus-studio-row").forEach((row) => {
            row.addEventListener("click", () => {
              osState.selectedMusicStudioId = row.getAttribute("data-mus");
              renderStudiosAndInventoryUI();
              saveOsState();
            });
          });
        }

        const vidList = document.getElementById("videoStudiosList");
        if (vidList) {
          vidList.innerHTML = osState.videoStudios.map((vs) => {
            const active = vs.id === osState.selectedVideoStudioId;
            return `
              <div data-vid="${vs.id}" class="vid-studio-row cursor-pointer rounded-lg p-1.5 border ${active ? "bg-sky-500/20 border-sky-400 text-white" : "bg-slate-950/90 border-slate-800 text-slate-300 hover:bg-slate-900"}">
                <div class="flex items-center justify-between">
                  <span class="font-bold text-sky-300">${vs.id} • ${vs.name}</span>
                  <span class="text-emerald-300 font-bold shrink-0">${vs.fps} FPS • ${vs.reels} reels</span>
                </div>
                <div class="text-[9px] text-slate-300 truncate">Reel: ${vs.activeReel} (${vs.status})</div>
              </div>
            `;
          }).join("");
          vidList.querySelectorAll(".vid-studio-row").forEach((row) => {
            row.addEventListener("click", () => {
              osState.selectedVideoStudioId = row.getAttribute("data-vid");
              renderStudiosAndInventoryUI();
              saveOsState();
            });
          });
        }

        const invSel = document.getElementById("invX5BuildingSelect");
        if (invSel) {
          if (invSel.options.length !== JUPITER_NODES.length) {
            invSel.innerHTML = JUPITER_NODES.map((n) => `<option value="${n.id}">${n.id} • ${n.name} (x5)</option>`).join("");
          }
          invSel.value = selNodeId;
        }

        const invDetail = document.getElementById("invX5BuildingDetailList");
        if (invDetail && selRec) {
          invDetail.innerHTML = selRec.items.map((it) => `
            <div class="flex items-center justify-between py-0.5 border-b border-slate-900 last:border-b-0">
              <span class="text-slate-200 truncate"><b class="text-cyan-300">${it.code}</b> ${it.name}</span>
              <span class="text-emerald-300 font-bold shrink-0">x${it.allocated} / ${it.target}</span>
            </div>
          `).join("");
        }

        const rosterEl = document.getElementById("invX5RosterSummary");
        if (rosterEl) {
          rosterEl.innerHTML = JUPITER_NODES.slice(0, 12).map((n) => {
            const r = osState.buildingInventoryX5[n.id];
            const totalU = r ? r.items.reduce((s, x) => s + x.allocated, 0) : 25;
            return `
              <div class="flex items-center justify-between bg-slate-950/90 border border-slate-800 rounded-lg px-2 py-1">
                <span class="truncate"><b class="text-cyan-300">${n.id}</b> ${n.name}</span>
                <span class="text-emerald-300 font-bold shrink-0">x5 ea (${totalU}u)</span>
              </div>
            `;
          }).join("");
        }
      }

      // High-R&D Full-Iron Manufacturing Suite Functions
// ... existing code ...
        document.getElementById("pause3dBtn").addEventListener("click", (e) => {
          osState.paused3d = !osState.paused3d;
          e.target.textContent = osState.paused3d ? "Resume 3D" : "Pause 3D";
        });
        document.getElementById("reset3dCamBtn").addEventListener("click", () => applyCameraPreset("overview"));

        // Studios & x5 Inventory Buttons
        document.getElementById("quickVerifyInvX5Btn").addEventListener("click", verifyAndLockAllBuildingsX5);
        document.getElementById("homeOpenStudiosTabBtn").addEventListener("click", () => activateOsTab("studios"));
        document.getElementById("homeRecordMusicBtn").addEventListener("click", recordMusicSession);
        document.getElementById("homeShootVideoBtn").addEventListener("click", shootVideoReel);
        document.getElementById("homeSyncAvBtn").addEventListener("click", syncAudioVideoMaster);
        document.getElementById("homeDispatchInvX5Btn").addEventListener("click", () => dispatchInventoryX5ToBuilding(osState.selectedNodeId));
        document.getElementById("homeLockAllInvX5Btn").addEventListener("click", verifyAndLockAllBuildingsX5);

        document.getElementById("studioSnapMusicBtn").addEventListener("click", () => applyCameraPreset("music_studios"));
        document.getElementById("studioSnapVideoBtn").addEventListener("click", () => applyCameraPreset("video_studios"));
        document.getElementById("musRecordSessionBtn").addEventListener("click", recordMusicSession);
        document.getElementById("musSynthChordBtn").addEventListener("click", () => {
          synthAudio.playChime(523.25);
          setTimeout(() => synthAudio.playChime(659.25), 90);
          setTimeout(() => synthAudio.playChime(783.99), 180);
          notifyOs("Played studio synth chord cue.");
        });
        document.getElementById("musMixStemBtn").addEventListener("click", recordMusicSession);
        document.getElementById("vidShootReelBtn").addEventListener("click", shootVideoReel);
        document.getElementById("vidColorGradeBtn").addEventListener("click", shootVideoReel);
        document.getElementById("vidSyncMasterBtn").addEventListener("click", syncAudioVideoMaster);

        const invSel = document.getElementById("invX5BuildingSelect");
        invSel.addEventListener("change", (e) => {
          selectNodeFocus(e.target.value, false);
          renderStudiosAndInventoryUI();
        });
        document.getElementById("invX5FocusBuildingBtn").addEventListener("click", () => {
          selectNodeFocus(invSel.value, true);
        });
        document.getElementById("invX5DispatchCrateBtn").addEventListener("click", () => {
          dispatchInventoryX5ToBuilding(invSel.value);
        });
        document.getElementById("invX5VerifyAllBtn").addEventListener("click", verifyAndLockAllBuildingsX5);

        // Transport Blueprint Allocation & Rollout Buttons
// ... existing code ...
          threeCtx.techRackMeshes.forEach((tr, idx) => {
            if (tr.mesh) {
              tr.mesh.position.y = tr.baseY + Math.sin(t * 2.1 + idx * 0.6) * 0.06;
            }
          });

          threeCtx.musicStudioMeshes.forEach((mm) => {
            if (mm.waveBar) {
              mm.waveBar.scale.x = 0.85 + Math.abs(Math.sin(t * 4.2 + mm.idx)) * 0.25;
            }
          });

          threeCtx.videoStudioMeshes.forEach((vm) => {
            if (vm.ledWall && vm.ledWall.material) {
              vm.ledWall.material.color.set((Math.floor(t * 3 + vm.idx) % 2 === 0) ? "#38bdf8" : "#22d3ee");
            }
          });

          if (threeCtx.forgeBeacon) {
// ... existing code ...
        renderBlueprintsUI();
        renderAiCarsUI();
        renderTechBlueprintsUI();
        renderStudiosAndInventoryUI();
        renderIronFleetPanels();
// ... existing code ...
<!-- ... existing code ... -->
            <button id="drillClearQuickBtn" type="button" class="px-2.5 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 font-semibold">
              Clear Incident
            </button>
            <button id="rotateShiftQuickBtn" type="button" class="px-2.5 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 font-semibold">
              Rotate Shift Crew
            </button>
          </div>
          <div class="flex items-center gap-2 mono text-[11px] text-slate-300">
<!-- ... existing code ... -->
          <!-- Predictive Guard & Scenario Drill Engine -->
          <div class="sub-card rounded-xl p-3 space-y-2 border border-amber-400/35">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-bold uppercase tracking-wider text-amber-300 mono">Predictive Guard &amp; Scenario Drills</span>
              <span id="incidentStatusBadge" class="text-[10px] mono px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/40 text-emerald-300">
                NOMINAL • GUARD ACTIVE
              </span>
            </div>
            <div id="predictiveGuardSummary" class="bg-slate-950/90 border border-slate-800 rounded-lg p-2 text-[11px] mono text-slate-200 space-y-0.5">
              GRID LOAD: 64.0% • ORE STOCKPILE: 58,290t • MAX MAT GATE: 34.0% (≤35.0%)
            </div>
            <div class="flex flex-wrap gap-1.5 text-[10px] mono font-bold">
              <button id="guardBalanceGridBtn" type="button" class="px-2 py-1 rounded bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-200">
                Balance Grid Load
              </button>
              <button id="guardThrottleGateBtn" type="button" class="px-2 py-1 rounded bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200">
                Throttle Ore Gate &lt;=35%
              </button>
              <button id="guardRerouteVitalsBtn" type="button" class="px-2 py-1 rounded bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/40 text-purple-200">
                Re-Route Crew Vitals
              </button>
            </div>
            <div class="flex flex-wrap gap-1.5 pt-0.5 text-[10px] mono font-bold">
              <button id="drillTunnelBtn" type="button" class="px-2 py-1 rounded bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/40 text-rose-200">
                Subsea Pressure &amp; Tunnel Drill
              </button>
              <button id="drillResortBtn" type="button" class="px-2 py-1 rounded bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200">
                Port &amp; Resort Surge Drill
              </button>
              <button id="drillGridBtn" type="button" class="px-2 py-1 rounded bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/40 text-indigo-200">
                Grid Compute Peak Load Drill
              </button>
              <button id="drillClearBtn" type="button" class="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200">
                Clear Active Incident
              </button>
            </div>
          </div>

          <!-- Autonomous Shift Scheduler, Fatigue/Morale Recovery & Telemetry Replay Engine -->
          <div class="sub-card rounded-xl p-3 space-y-2 border border-cyan-400/35">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-bold uppercase tracking-wider text-cyan-300 mono">Shift Scheduler &amp; Telemetry Replay</span>
              <span id="replayModeBadge" class="text-[10px] mono px-2 py-0.5 rounded bg-cyan-500/15 border border-cyan-400/40 text-cyan-200">
                LIVE STREAM
              </span>
            </div>
            <div id="shiftTelemetrySummary" class="bg-slate-950/90 border border-slate-800 rounded-lg p-2 text-[11px] mono text-slate-200 space-y-0.5">
              AVG FATIGUE: 24.0% • AVG MORALE: 86.0% • AUTO-SHIFT: ON • CYCLE: #1
            </div>
            <div class="flex flex-wrap gap-1.5 text-[10px] mono font-bold">
              <button id="rotateShiftBtn" type="button" class="px-2 py-1 rounded bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200">
                Rotate Shift Crew
              </button>
              <button id="spaRecoveryWaveBtn" type="button" class="px-2 py-1 rounded bg-pink-500/20 hover:bg-pink-500/30 border border-pink-400/40 text-pink-200">
                Spa &amp; Vitals Recovery Wave
              </button>
              <button id="toggleAutoShiftBtn" type="button" class="px-2 py-1 rounded bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200">
                Auto-Shift: ON
              </button>
            </div>
            <div class="space-y-1.5 pt-1 border-t border-slate-800/80">
              <div class="flex items-center justify-between text-[10px] mono text-slate-300">
                <span id="replayScrubberLabel">REPLAY FRAME: LIVE (0 / 0)</span>
                <span id="replayFrameDetail" class="text-cyan-300">SAST LIVE</span>
              </div>
              <input id="replayScrubberInput" type="range" min="0" max="0" value="0" class="w-full accent-cyan-400 cursor-pointer" />
              <div class="flex flex-wrap gap-1.5 text-[10px] mono font-bold">
                <button id="toggleReplayPlayBtn" type="button" class="px-2 py-1 rounded bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/40 text-indigo-200">
                  Play Replay
                </button>
                <button id="exitReplayLiveBtn" type="button" class="px-2 py-1 rounded bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-200">
                  Return to Live
                </button>
              </div>
            </div>
          </div>
        </div>
<!-- ... existing code ... -->
          hydration: 72 + ((i * 5) % 26),
          energy: 74 + ((i * 7) % 24),
          fatigue: 18 + ((i * 6) % 34),
          morale: 76 + ((i * 4) % 22),
          shiftState: i % 14 === 0 ? "SPA_RECOVERY" : (i % 7 === 0 ? "ROTATING_RELIEF" : "ACTIVE_SHIFT"),
          mood: 76 + ((i * 4) % 22),
<!-- ... existing code ... -->
          paused3d: false,
          spaTempC: 38.5,
          gridLoadPct: 64.0,
          activeIncident: null,
          autoShiftEnabled: true,
          shiftCycleCount: 1,
          replayBuffer: [],
          replayIndex: -1,
          replayPlaying: false,
          sseConnected: true,
          sseSeq: 1,
          selectedRouteId: "TR-LAND-01",
<!-- ... existing code ... -->
        billboardCanvases: [],
        npcVisuals: [],
        planeMeshes: [],
        transportVisuals: [],
        incidentBeaconGroup: null,
        lastReplayRecord: 0,
        lastAutoShiftTick: 0,
        raycaster: new THREE.Raycaster(),
<!-- ... existing code ... -->
      function getTotalOreTons() {
        return state.mines.reduce((sum, m) => sum + (Number(m.extractedTons) || 0), 0);
      }

      function getAvgCrewFatigue() {
        if (!state.npcs || !state.npcs.length) return 24.0;
        const sum = state.npcs.reduce((acc, n) => acc + (Number(n.fatigue) || 0), 0);
        return Number((sum / state.npcs.length).toFixed(1));
      }

      function getAvgCrewMorale() {
        if (!state.npcs || !state.npcs.length) return 85.0;
        const sum = state.npcs.reduce((acc, n) => acc + (Number(n.morale) || 0), 0);
        return Number((sum / state.npcs.length).toFixed(1));
      }

      function recordReplaySnapshot(force = false) {
        const nowSec = Math.floor(world3D.elapsed || 0);
        if (!force && nowSec === world3D.lastReplayRecord) return;
        world3D.lastReplayRecord = nowSec;
        const frame = {
          tick: state.sseSeq,
          timestamp: new Date().toTimeString().slice(0, 8),
          sseSeq: state.sseSeq,
          avgFatigue: getAvgCrewFatigue(),
          avgMorale: getAvgCrewMorale(),
          oreTotal: getTotalOreTons(),
          gridLoad: Number(state.gridLoadPct.toFixed(1)),
          activeIncident: state.activeIncident ? state.activeIncident.code : "NONE",
          selectedNode: state.selectedNodeId,
          cameraPreset: state.cameraPreset
        };
        state.replayBuffer.push(frame);
        if (state.replayBuffer.length > 120) {
          state.replayBuffer.shift();
          if (state.replayIndex > 0) state.replayIndex -= 1;
        }
        syncReplayUI();
      }

      function applyReplayFrameVisuals(frame) {
        if (!frame) return;
        const idx = state.npcs.findIndex((n) => n.id === state.selectedNpcId);
        if (idx >= 0 && world3D.npcVisuals[idx]) {
          const vis = world3D.npcVisuals[idx];
          const fRatio = Math.min(1, Math.max(0, (frame.avgFatigue || 20) / 100));
          vis.ring.material.color.set(fRatio > 0.55 ? "#fbbf24" : "#22d3ee");
        }
        const detail = document.getElementById("replayFrameDetail");
        if (detail) {
          detail.textContent = `${frame.timestamp} • F:${frame.avgFatigue}% M:${frame.avgMorale}% • ${frame.activeIncident}`;
        }
      }

      function syncReplayUI() {
        const total = state.replayBuffer.length;
        const scrubber = document.getElementById("replayScrubberInput");
        const label = document.getElementById("replayScrubberLabel");
        const badge = document.getElementById("replayModeBadge");
        const playBtn = document.getElementById("toggleReplayPlayBtn");
        const shiftSum = document.getElementById("shiftTelemetrySummary");

        if (scrubber) {
          scrubber.max = String(Math.max(0, total - 1));
          if (state.replayIndex >= 0 && state.replayIndex < total) {
            scrubber.value = String(state.replayIndex);
          } else {
            scrubber.value = String(Math.max(0, total - 1));
          }
        }

        if (state.replayIndex >= 0 && state.replayIndex < total) {
          const fr = state.replayBuffer[state.replayIndex];
          if (label) label.textContent = `REPLAY FRAME: #${state.replayIndex + 1} / ${total}`;
          if (badge) {
            badge.className = "text-[10px] mono px-2 py-0.5 rounded bg-indigo-500/20 border border-indigo-400/50 text-indigo-200 font-bold";
            badge.textContent = state.replayPlaying ? "REPLAY PLAYING" : "REPLAY SCRUBBED";
          }
          applyReplayFrameVisuals(fr);
        } else {
          if (label) label.textContent = `REPLAY FRAME: LIVE (${total} / 120)`;
          if (badge) {
            badge.className = "text-[10px] mono px-2 py-0.5 rounded bg-cyan-500/15 border border-cyan-400/40 text-cyan-200";
            badge.textContent = "LIVE STREAM";
          }
          const detail = document.getElementById("replayFrameDetail");
          if (detail) {
            detail.textContent = `SSE #${state.sseSeq} • ORE ${getTotalOreTons().toLocaleString()}t`;
          }
        }

        if (playBtn) {
          playBtn.textContent = state.replayPlaying ? "Pause Replay" : "Play Replay";
        }

        if (shiftSum) {
          shiftSum.textContent =
            `AVG FATIGUE: ${getAvgCrewFatigue().toFixed(1)}% • AVG MORALE: ${getAvgCrewMorale().toFixed(1)}% • ` +
            `AUTO-SHIFT: ${state.autoShiftEnabled ? "ON" : "OFF"} • CYCLE #${state.shiftCycleCount}`;
        }
      }

      function rotateShiftCrew(isAuto = false) {
        state.shiftCycleCount += 1;
        const sectors = [
          "MINING_EXTRACTION",
          "AVIATION_RUNWAY",
          "UNIVERSITY_CAMPUS",
          "SUBSEA_TUNNEL",
          "VISITOR_RESORT_SPA",
          "FURNISHED_NODE_OPS"
        ];
        state.npcs.forEach((npc, idx) => {
          if (npc.fatigue >= 45 || idx % 4 === 0) {
            npc.fatigue = Math.max(10, npc.fatigue - 22);
            npc.morale = Math.min(100, npc.morale + 8);
            npc.shiftState = "ROTATING_RELIEF";
            const nextSec = sectors[(idx + state.shiftCycleCount) % sectors.length];
            npc.sector = nextSec;
            npc.activity = `Shift #${state.shiftCycleCount} @ ${nextSec}`;
          } else {
            npc.fatigue = Math.min(100, npc.fatigue + 6);
            npc.shiftState = "ACTIVE_SHIFT";
          }
        });
        renderCrewTab();
        renderOpsTab();
        syncReplayUI();
        recordReplaySnapshot(true);
        saveState();
        audioEngine.playInteriorChime(1);
        const lead = state.npcs[0] || { name: "Naledi", gender: "FEMALE" };
        const msg = `${isAuto ? "Auto-Shift" : "Shift Rotation"} #${state.shiftCycleCount}: rotated relieved crew across Jupiter sectors.`;
        if (!isAuto) {
          speakLine(`Shift cycle ${state.shiftCycleCount} complete. Relieved crew rotated across Jupiter sectors.`, lead.gender);
        }
        pushFeed(isAuto ? "AUTO-SHIFT SCHEDULER" : "SHIFT SCHEDULER", `CYCLE #${state.shiftCycleCount}`, msg);
        logAudit("SHIFT_ROTATION", msg);
        if (!isAuto) showBannerMsg(msg);
      }

      function triggerSpaRecoveryWave() {
        state.spaTempC = 38.5;
        state.npcs.forEach((npc, idx) => {
          npc.fatigue = Math.max(6, npc.fatigue - 26);
          npc.morale = Math.min(100, npc.morale + 12);
          npc.hydration = Math.min(100, npc.hydration + 14);
          npc.energy = Math.min(100, npc.energy + 14);
          if (idx % 3 === 0) {
            npc.shiftState = "SPA_RECOVERY";
            npc.activity = "Hydrotherapy & Spa Recovery";
          } else {
            npc.shiftState = "STANDBY";
          }
        });
        renderCrewTab();
        renderOpsTab();
        syncReplayUI();
        recordReplaySnapshot(true);
        saveState();
        audioEngine.playInteriorChime(2);
        const msg = `Spa & Vitals Recovery Wave completed: fatigue lowered, morale & hydration boosted across all 49 crew.`;
        speakLine("Spa and vitals recovery wave complete. Crew fatigue reduced and morale restored.", "FEMALE");
        pushFeed("SPA & VITALS WAVE", "RECOVERY", msg);
        logAudit("SPA_RECOVERY_WAVE", msg);
        showBannerMsg(msg);
      }

      function toggleAutoShiftScheduler() {
        state.autoShiftEnabled = !state.autoShiftEnabled;
        syncReplayUI();
        saveState();
        audioEngine.playInteriorChime(0);
        const msg = `Autonomous Shift Scheduler set to ${state.autoShiftEnabled ? "ON" : "OFF"}.`;
        pushFeed("SHIFT SCHEDULER", state.autoShiftEnabled ? "AUTO ON" : "AUTO OFF", msg);
        logAudit("AUTO_SHIFT_TOGGLE", msg);
        showBannerMsg(msg);
      }

      function scrubReplayIndex(newIndex) {
        if (!state.replayBuffer.length) {
          recordReplaySnapshot(true);
        }
        const maxIdx = Math.max(0, state.replayBuffer.length - 1);
        const clamped = Math.max(0, Math.min(maxIdx, Number(newIndex) || 0));
        state.replayIndex = clamped;
        state.replayPlaying = false;
        syncReplayUI();
      }

      function toggleReplayPlayback() {
        if (!state.replayBuffer.length) {
          recordReplaySnapshot(true);
        }
        if (state.replayPlaying) {
          state.replayPlaying = false;
          syncReplayUI();
          return;
        }
        if (state.replayIndex < 0 || state.replayIndex >= state.replayBuffer.length - 1) {
          state.replayIndex = 0;
        }
        state.replayPlaying = true;
        syncReplayUI();
        logAudit("REPLAY_PLAY", `Started multi-district telemetry replay from frame #${state.replayIndex + 1}.`);
      }

      function exitReplayToLive() {
        state.replayPlaying = false;
        state.replayIndex = -1;
        syncReplayUI();
        const detail = document.getElementById("replayFrameDetail");
        if (detail) {
          detail.textContent = `LIVE STREAM • SSE #${state.sseSeq}`;
        }
        showBannerMsg("Returned telemetry monitor to LIVE stream.");
      }

      function syncIncidentVisuals() {
// ... existing code ...
        document.getElementById("rotateShiftQuickBtn").addEventListener("click", () => rotateShiftCrew(false));
        document.getElementById("rotateShiftBtn").addEventListener("click", () => rotateShiftCrew(false));
        document.getElementById("spaRecoveryWaveBtn").addEventListener("click", triggerSpaRecoveryWave);
        document.getElementById("toggleAutoShiftBtn").addEventListener("click", toggleAutoShiftScheduler);
        document.getElementById("replayScrubberInput").addEventListener("input", (ev) => scrubReplayIndex(ev.target.value));
        document.getElementById("toggleReplayPlayBtn").addEventListener("click", toggleReplayPlayback);
        document.getElementById("exitReplayLiveBtn").addEventListener("click", exitReplayToLive);

        document.getElementById("copyChainSummaryBtn").addEventListener("click", copyChainSummary);
// ... existing code ...
          // Periodic :8787 SSE telemetry counter tick
          if (state.sseConnected && now - world3D.lastSseTick > 2500) {
            world3D.lastSseTick = now;
            state.sseSeq += 1;
            const sseBadge = document.getElementById("sseStreamBadge");
            if (sseBadge) sseBadge.textContent = `:8787 SSE LIVE (#${state.sseSeq})`;
            if (state.autoShiftEnabled && !state.replayPlaying && now - world3D.lastAutoShiftTick > 18000) {
              world3D.lastAutoShiftTick = now;
              rotateShiftCrew(true);
            } else {
              recordReplaySnapshot(false);
            }
          }

          // Advance telemetry replay playback frame when active
          if (state.replayPlaying && state.replayBuffer.length > 0 && now - world3D.lastReplayRecord > 0.75) {
            world3D.lastReplayRecord = now;
            if (state.replayIndex < state.replayBuffer.length - 1) {
              state.replayIndex += 1;
              syncReplayUI();
            } else {
              state.replayPlaying = false;
              syncReplayUI();
            }
          }

          // Pulse active scenario drill 3D beacon ring
// ... existing code ...
        renderMinesAirTab();
        renderLeasingAndAudit();
        syncIncidentVisuals();
        recordReplaySnapshot(true);
        syncReplayUI();
        draw2DMap();
        requestAnimationFrame(animate);
      });
    })();
  </script>
</body>
</html>

const BASE_URL = process.env.GATEWAY_URL || process.env.LAN_GATEWAY_URL || 'http://127.0.0.1:8787';

function assert(condition, message) {
  if (!condition) {
    throw new Error(`ASSERTION_FAILED: ${message}`);
  }
}

async function reqJson(method, path, body = null, headers = {}) {
  const opts = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...headers
    }
  };
  if (body !== null) {
    opts.body = JSON.stringify(body);
  }
  const res = await fetch(`${BASE_URL}${path}`, opts);
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text };
  }
  return { status: res.status, ok: res.ok, json };
}

async function verifyStreamReachable() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 1500);
  try {
    const res = await fetch(`${BASE_URL}/api/v1/world/stream?lastEventId=0`, {
      signal: controller.signal,
      headers: { Accept: 'text/event-stream' }
    });
    assert(res.status === 200, `Expected SSE 200, got ${res.status}`);
    const reader = res.body?.getReader();
    if (reader) {
      const { value } = await reader.read();
      const chunk = new TextDecoder().decode(value || new Uint8Array());
      assert(chunk.includes(':') || chunk.includes('event:'), `Unexpected SSE chunk: ${chunk}`);
    }
  } catch (err) {
    if (err?.name !== 'AbortError') throw err;
  } finally {
    clearTimeout(timer);
  }
}

async function run() {
  console.log(`Running Ctrqnsportation ACID & Entitlement verification against ${BASE_URL} ...`);

  // 1. Health & accounting isolation check
  const health = await reqJson('GET', '/api/v1/world/health?playerId=PLAYER-BUYER');
  assert(health.status === 200 && health.json?.ok === true, 'Health endpoint failed');
  assert(health.json?.accounting?.unit === 'QBC_INTERNAL_DEMO', 'Expected QBC_INTERNAL_DEMO unit');
  assert(health.json?.accounting?.settlement_disabled === true, 'Expected settlement_disabled: true');
  assert(health.json?.accounting?.zar_commercial_separated === true, 'Expected zar_commercial_separated: true');
  console.log('[PASS] 1. Health & accounting isolation verified');

  // 2. Coordinate snapshot echo check
  const snapKey = `SNAP-ACID-${Date.now()}`;
  const snap = await reqJson(
    'POST',
    '/api/v1/city/snapshot',
    {
      playerId: 'PLAYER-BUYER',
      reason: 'ACID_VERIFY_SNAPSHOT',
      position: { x: 18.5, y: 0.0, z: -28.0, yaw: 0.75 }
    },
    { 'Idempotency-Key': snapKey }
  );
  assert(snap.status === 200, `Snapshot failed with ${snap.status}`);
  assert(snap.json?.type === 'CITY_SNAPSHOT_ACK', 'Expected CITY_SNAPSHOT_ACK');
  assert(snap.json?.position?.x === 18.5 && snap.json?.position?.z === -28.0, 'Snapshot coordinates mismatch');
  console.log('[PASS] 2. Coordinate snapshot echo verified');

  // 3. Receipt mint + idempotent replay check
  const mintKey = `MINT-ACID-${Date.now()}`;
  const receiptId = process.env.TEST_RECEIPT_ID || 'QW-V6-MFGR-20261207-00551';
  const mintFirst = await reqJson(
    'POST',
    '/api/v1/vehicles/mint-receipt',
    { playerId: 'PLAYER-BUYER', receiptId },
    { 'Idempotency-Key': mintKey }
  );
  assert(mintFirst.status === 200 && mintFirst.json?.ok === true, `Mint first failed: ${JSON.stringify(mintFirst.json)}`);
  assert(mintFirst.json?.idempotentReplay === false, 'Expected idempotentReplay: false on initial mint');

  const mintReplay = await reqJson(
    'POST',
    '/api/v1/vehicles/mint-receipt',
    { playerId: 'PLAYER-BUYER', receiptId },
    { 'Idempotency-Key': mintKey }
  );
  assert(mintReplay.status === 200 && mintReplay.json?.idempotentReplay === true, 'Expected idempotentReplay: true on mint replay');
  assert(mintReplay.json?.instanceId === mintFirst.json?.instanceId, 'Expected matching instanceId on mint replay');
  console.log('[PASS] 3. Receipt mint & idempotent replay verified');

  // 4. Marketplace listing buy + idempotent replay check
  const buyKey = `BUY-ACID-${Date.now()}`;
  const listingId = process.env.TEST_LISTING_ID || 'LST-196000';
  const buyFirst = await reqJson(
    'POST',
    `/api/market/listings/${encodeURIComponent(listingId)}/buy`,
    { buyerId: 'PLAYER-BUYER' },
    { 'Idempotency-Key': buyKey }
  );
  assert(buyFirst.status === 200 && buyFirst.json?.ok === true, `Buy first failed: ${JSON.stringify(buyFirst.json)}`);
  assert(buyFirst.json?.idempotentReplay === false, 'Expected idempotentReplay: false on initial buy');
  assert(typeof buyFirst.json?.taxSinkQbc === 'number' && buyFirst.json?.payoutQbc > 0, 'Expected taxSinkQbc and payoutQbc');

  const buyReplay = await reqJson(
    'POST',
    `/api/market/listings/${encodeURIComponent(listingId)}/buy`,
    { buyerId: 'PLAYER-BUYER' },
    { 'Idempotency-Key': buyKey }
  );
  assert(buyReplay.status === 200 && buyReplay.json?.idempotentReplay === true, 'Expected idempotentReplay: true on buy replay');
  console.log('[PASS] 4. Marketplace buy & idempotent replay verified');

  // 5. Quota / entitlement 403 check (when /api/v1/entitlements/set-tier is available)
  const setTierZero = await reqJson('POST', '/api/v1/entitlements/set-tier', {
    playerId: 'PLAYER-QUOTA-TEST',
    tierCode: 'LAN_SANDBOX',
    maxGarageSlots: 0,
    dailyMintLimit: 0
  });
  if (setTierZero.status === 200) {
    const quotaFail = await reqJson(
      'POST',
      `/api/market/listings/${encodeURIComponent(listingId)}/buy`,
      { buyerId: 'PLAYER-QUOTA-TEST' },
      { 'Idempotency-Key': `QUOTA-FAIL-${Date.now()}` }
    );
    assert(quotaFail.status === 403, `Expected HTTP 403 on quota exceedance, got ${quotaFail.status}`);
    console.log('[PASS] 5. Entitlement/garage HTTP 403 enforcement verified');
  } else {
    console.log('[SKIP] 5. /api/v1/entitlements/set-tier not mounted on target gateway');
  }

  // 6. SSE stream check
  await verifyStreamReachable();
  console.log('[PASS] 6. SSE stream endpoint verified');

  console.log('ALL VERIFICATION CHECKS PASSED.');
}

run().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>Quebec World V6 (v6.0.0-demo1) — Jupiter 49-NPC Fleet, Route Dispatch &amp; Live Map Suite</title>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/0.187.0/three.min.js" crossorigin="anonymous"></script>
  <style>
    /* =========================================================================
       DESIGN TOKENS, RESPONSIVE LAYOUT & VISUAL DEPTH FOR JUPITER SIMULATION
       ========================================================================= */
    :root {
      --bg: #050912;
      --panel: rgba(11, 18, 32, 0.92);
      --panel-2: rgba(17, 27, 45, 0.97);
      --border: rgba(125, 175, 255, 0.25);
      --accent: #38bdf8;
      --accent-2: #f59e0b;
      --aqua: #22d3ee;
      --ok: #22c55e;
      --warn: #eab308;
      --danger: #ef4444;
      --text: #e6eefc;
      --muted: #8fa3c4;
      --font-sans: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif;
      --font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 100%;
      height: 100%;
      background: var(--bg);
      color: var(--text);
      font-family: var(--font-sans);
      overflow: hidden;
      touch-action: manipulation;
    }

    #app {
      position: relative;
      width: 100vw;
      height: 100vh;
      display: grid;
      grid-template-rows: auto 1fr;
    }

    header.topbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 8px 14px;
      background: var(--panel-2);
      border-bottom: 1px solid var(--border);
      z-index: 25;
    }

    .brand-group, .top-controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
    }

    .brand-title {
      font-weight: 700;
      font-size: 13.5px;
      letter-spacing: 0.04em;
      color: #ffffff;
    }

    .badge {
      font-family: var(--font-mono);
      font-size: 10px;
      padding: 2px 7px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: rgba(56, 189, 248, 0.12);
      color: #bae6fd;
    }

    .badge.warn {
      background: rgba(245, 158, 11, 0.16);
      border-color: rgba(245, 158, 11, 0.45);
      color: #fde68a;
    }

    .badge.ok {
      background: rgba(34, 197, 94, 0.15);
      border-color: rgba(34, 197, 94, 0.45);
      color: #bbf7d0;
    }

    .badge.alert {
      background: rgba(239, 68, 68, 0.2);
      border-color: rgba(239, 68, 68, 0.6);
      color: #fecaca;
    }

    button, select, input, textarea {
      font-family: inherit;
      font-size: 12px;
      color: var(--text);
      background: rgba(15, 24, 41, 0.95);
      border: 1px solid var(--border);
      border-radius: 6px;
      padding: 5px 9px;
    }

    button {
      cursor: pointer;
      font-weight: 600;
      transition: background 0.15s ease, border-color 0.15s ease, transform 0.08s ease;
    }

    button:hover {
      border-color: rgba(56, 189, 248, 0.72);
      background: rgba(25, 40, 68, 0.95);
    }

    button:active { transform: scale(0.98); }

    button.primary {
      background: linear-gradient(135deg, #0284c7, #2563eb);
      border-color: #60a5fa;
      color: #ffffff;
    }

    button.amber {
      background: rgba(245, 158, 11, 0.2);
      border-color: rgba(245, 158, 11, 0.6);
      color: #fef08a;
    }

    button.ok {
      background: rgba(34, 197, 94, 0.18);
      border-color: rgba(34, 197, 94, 0.55);
      color: #bbf7d0;
    }

    button.danger {
      background: rgba(239, 68, 68, 0.22);
      border-color: rgba(239, 68, 68, 0.65);
      color: #fecaca;
    }

    /* Always-visible Live Jupiter Map overlay with zoom, pan/orbit & camera snap */
    .live-map-panel {
      position: fixed;
      left: 356px;
      bottom: 12px;
      width: min(464px, calc(100vw - 380px));
      background: rgba(8, 15, 28, 0.96);
      border: 1px solid rgba(56, 189, 248, 0.65);
      border-radius: 14px;
      padding: 10px;
      z-index: 28;
      box-shadow: 0 16px 40px rgba(0, 0, 0, 0.75);
      display: block;
    }

    .live-map-panel.collapsed .live-map-body {
      display: none;
    }

    .live-map-canvas-wrap {
      position: relative;
      width: 100%;
      height: 196px;
      border-radius: 10px;
      overflow: hidden;
      border: 1px solid rgba(125, 175, 255, 0.28);
      background: #040b16;
      margin-top: 6px;
      touch-action: none;
    }

    #jupiter-live-map-canvas {
      width: 100%;
      height: 100%;
      display: block;
      cursor: grab;
    }

    #jupiter-live-map-canvas:active {
      cursor: grabbing;
    }

    .main-stage {
      position: relative;
      width: 100%;
      height: 100%;
      overflow: hidden;
    }

    #viewport { position: absolute; inset: 0; width: 100%; height: 100%; }
    canvas.render-layer { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }

    .hud-left, .hud-right {
      position: absolute;
      top: 10px;
      width: 336px;
      max-height: calc(100% - 20px);
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 8px;
      z-index: 12;
    }

    .hud-left { left: 10px; }
    .hud-right { right: 10px; }

    .card {
      background: var(--panel);
      backdrop-filter: blur(8px);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 10px;
    }

    .card-title {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--accent);
      margin-bottom: 6px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }

    .kv-grid {
      display: grid;
      grid-template-columns: 1fr auto;
      gap: 4px 8px;
      font-size: 11.5px;
    }

    .kv-label { color: var(--muted); }
    .kv-val { font-family: var(--font-mono); font-weight: 600; text-align: right; }

    .meter {
      width: 100%;
      height: 7px;
      background: rgba(255, 255, 255, 0.08);
      border-radius: 999px;
      overflow: hidden;
      margin-top: 6px;
    }

    .meter > span {
      display: block;
      height: 100%;
      background: linear-gradient(90deg, #0ea5e9, #22c55e);
      transition: width 0.2s ease;
    }

    .vital-row {
      display: grid;
      grid-template-columns: 74px 1fr 38px;
      align-items: center;
      gap: 6px;
      font-size: 10.5px;
      font-family: var(--font-mono);
      margin-top: 4px;
    }

    .vital-bar {
      height: 6px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.09);
      overflow: hidden;
    }

    .vital-bar > i {
      display: block;
      height: 100%;
      transition: width 0.2s ease;
    }

    .structure-list {
      display: flex;
      flex-direction: column;
      gap: 6px;
      max-height: 176px;
      overflow-y: auto;
    }

    .struct-item {
      padding: 7px 8px;
      border-radius: 7px;
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(255, 255, 255, 0.08);
      cursor: pointer;
      font-size: 11.5px;
    }

    .struct-item.active {
      border-color: var(--accent);
      background: rgba(56, 189, 248, 0.14);
    }

    .struct-item.live-slot {
      border-color: rgba(34, 197, 94, 0.55);
      background: rgba(34, 197, 94, 0.09);
    }

    .struct-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-weight: 700;
      gap: 6px;
    }

    .struct-sub {
      color: var(--muted);
      font-size: 10.5px;
      margin-top: 2px;
      font-family: var(--font-mono);
    }

    .task-chip {
      display: inline-block;
      margin: 2px 3px 0 0;
      padding: 1px 6px;
      border-radius: 4px;
      font-size: 10px;
      font-family: var(--font-mono);
      background: rgba(255, 255, 255, 0.07);
      border: 1px solid rgba(255, 255, 255, 0.12);
    }

    .task-chip.done {
      background: rgba(34, 197, 94, 0.18);
      border-color: rgba(34, 197, 94, 0.45);
      color: #bbf7d0;
    }

    .task-chip.queued {
      background: rgba(245, 158, 11, 0.18);
      border-color: rgba(245, 158, 11, 0.45);
      color: #fef08a;
    }

    .room-box {
      margin-top: 8px;
      padding: 8px;
      border-radius: 8px;
      background: rgba(8, 15, 28, 0.85);
      border: 1px solid rgba(56, 189, 248, 0.25);
    }

    .screen-preview {
      margin-top: 6px;
      padding: 7px;
      border-radius: 6px;
      background: #050d1a;
      border: 1px solid rgba(34, 211, 238, 0.35);
      font-family: var(--font-mono);
      font-size: 10.5px;
      color: #a5f3fc;
      line-height: 1.35;
    }

    .audit-box {
      max-height: 122px;
      overflow-y: auto;
      font-family: var(--font-mono);
      font-size: 10.5px;
      line-height: 1.4;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .audit-row {
      padding: 4px 6px;
      border-radius: 5px;
      background: rgba(0, 0, 0, 0.35);
      border-left: 2px solid var(--accent);
      word-break: break-word;
    }

    .phone-drawer {
      position: fixed;
      right: 12px;
      bottom: 12px;
      width: min(420px, calc(100vw - 24px));
      max-height: 86vh;
      overflow-y: auto;
      background: rgba(9, 16, 30, 0.98);
      border: 1px solid rgba(34, 211, 238, 0.65);
      border-radius: 22px;
      padding: 12px;
      z-index: 35;
      box-shadow: 0 20px 48px rgba(0, 0, 0, 0.78);
      display: none;
    }

    .phone-drawer.open { display: block; }

    .mobile-pip-shell {
      position: relative;
      width: 100%;
      height: 158px;
      margin-top: 8px;
      border-radius: 12px;
      overflow: hidden;
      border: 1px solid rgba(56, 189, 248, 0.45);
      background: #050c18;
    }

    #mobile-pip-viewport {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      cursor: crosshair;
      touch-action: none;
    }

    .mobile-pip-hud {
      position: absolute;
      top: 6px;
      left: 8px;
      right: 8px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      pointer-events: none;
      font-family: var(--font-mono);
      font-size: 9.5px;
      color: #bae6fd;
      text-shadow: 0 1px 3px rgba(0, 0, 0, 0.95);
    }

    .dpad-grid {
      display: grid;
      grid-template-columns: repeat(3, 38px);
      gap: 4px;
      justify-content: center;
      align-items: center;
    }

    .dpad-grid .dpad-spacer {
      width: 38px;
      height: 28px;
    }

    .dpad-btn {
      padding: 5px 0;
      text-align: center;
      font-family: var(--font-mono);
      font-size: 11px;
    }

    .row-flex {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      align-items: center;
      margin-top: 6px;
    }

    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.72);
      z-index: 45;
      display: none;
      align-items: center;
      justify-content: center;
      padding: 16px;
    }

    .modal-backdrop.open { display: flex; }

    .modal-card {
      width: min(720px, 100%);
      max-height: 85vh;
      overflow-y: auto;
      background: #0d1524;
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 14px;
    }

    textarea.bundle-io {
      width: 100%;
      min-height: 190px;
      font-family: var(--font-mono);
      font-size: 11px;
      margin-top: 8px;
    }

    @media (max-width: 980px) {
      .hud-left, .hud-right {
        width: calc(50% - 14px);
        max-height: 44vh;
        top: auto;
        bottom: 10px;
      }
      .live-map-panel {
        left: 10px;
        width: calc(100% - 20px);
        bottom: calc(44vh + 18px);
      }
    }

    @media (max-width: 640px) {
      .hud-left { display: none; }
      .hud-right {
        left: 10px;
        right: 10px;
        width: auto;
        max-height: 36vh;
        top: auto;
        bottom: 10px;
      }
      .live-map-panel {
        left: 10px;
        width: calc(100% - 20px);
        bottom: calc(36vh + 18px);
      }
    }
  </style>
</head>
<body>
  <div id="app">
    <header class="topbar">
      <div class="brand-group">
        <span class="brand-title">QUEBEC WORLD V6 · JUPITER</span>
        <span class="badge" id="hdr-ver">v6.0.0-demo1</span>
        <span class="badge warn">DEMO / PITCH SIMULATION</span>
        <span class="badge">ENTITY K2026244798 (ZA)</span>
        <span class="badge">DISABLED_NON_SETTLEMENT</span>
        <span class="badge">SETTLEMENT_REMOVED: true</span>
        <span class="badge" id="hdr-gw">:8787 PROBING</span>
        <span class="badge ok" id="hdr-failover">DRILL: STANDBY</span>
      </div>
      <div class="top-controls">
        <button id="btn-pause" class="amber">Pause</button>
        <button id="btn-step">Step +1 Tick</button>
        <button id="btn-speed">Speed: 1x</button>
        <button id="btn-depot-mode" class="ok">Auto Depot: ON</button>
        <button id="btn-live-map" class="ok">Live Map: ON</button>
        <button id="btn-pitch-report" class="ok">Pitch Report</button>
        <button id="btn-grant">+100W / +120S</button>
        <button id="btn-phone" class="primary">In-Game Phone &amp; Mobile</button>
        <button id="btn-bundle">Bundle v1.0.0</button>
        <button id="btn-reset">Reset Demo</button>
      </div>
    </header>

    <!-- Always-visible Live Jupiter Map with Zoom, Pan/Camera Mode, Snap & Full Ground-to-Top Building Heights -->
    <section class="live-map-panel" id="live-map-panel" aria-label="Live Jupiter Map & Gateway Telemetry">
      <div class="card-title">
        <span>Live Jupiter Map · Zoom, Camera &amp; Heights</span>
        <span class="badge ok" id="map-feed-badge">SYNTH LIVE</span>
        <button id="btn-collapse-map" style="font-size:10px;padding:2px 6px;">Fold</button>
      </div>
      <div class="live-map-body">
        <div class="row-flex" style="margin-top:2px;">
          <button id="map-zoom-in" style="font-size:10.5px;padding:3px 7px;">Zoom +</button>
          <button id="map-zoom-out" style="font-size:10.5px;padding:3px 7px;">Zoom -</button>
          <button id="map-zoom-reset" style="font-size:10.5px;padding:3px 7px;">1.0x</button>
          <button id="map-cam-mode" class="ok" style="font-size:10.5px;padding:3px 7px;">Mode: Map Pan</button>
          <button id="map-snap-sel" class="primary" style="font-size:10.5px;padding:3px 7px;">Snap Selected</button>
          <button id="map-snap-overview" style="font-size:10.5px;padding:3px 7px;">Snap Overview</button>
        </div>
        <div class="row-flex" style="margin-top:4px;">
          <button id="map-layer-sectors" class="ok" style="font-size:10.5px;padding:3px 7px;">Sectors</button>
          <button id="map-layer-rings" class="ok" style="font-size:10.5px;padding:3px 7px;">Grid/Water/SC Rings</button>
          <button id="map-layer-corridors" class="ok" style="font-size:10.5px;padding:3px 7px;">Corridors</button>
          <button id="map-layer-actors" class="ok" style="font-size:10.5px;padding:3px 7px;">49 Crew &amp; Veh</button>
          <button id="btn-sync-map" class="amber" style="font-size:10.5px;padding:3px 7px;">Sync :8787 / Feed</button>
          <button id="btn-sim-sse-packet" style="font-size:10.5px;padding:3px 7px;">Test SSE</button>
        </div>
        <div class="live-map-canvas-wrap">
          <canvas id="jupiter-live-map-canvas"></canvas>
        </div>
        <div class="screen-preview" id="gateway-packet-inspector" style="margin-top:6px;font-size:10px;">
          GATEWAY (:8787): PROBING · SNAPSHOT: SYNTH_FALLBACK · SSE: IDLE · LAST PACKET: NONE
        </div>
        <div class="row-flex" style="justify-content:space-between;font-family:var(--font-mono);font-size:10px;color:var(--muted);">
          <span id="map-hover-coord">COORD: (0.0, 0.0) · DRAG/WHEEL/CLICK</span>
          <span id="map-event-summary">EVT: LIVE_STREAM</span>
        </div>
      </div>
    </section>

    <div class="main-stage">
      <div id="viewport"></div>

      <aside class="hud-left">
        <div class="card">
          <div class="card-title">
            <span>Grid, Water, Wi-Fi &amp; SC Telemetry</span>
            <span id="sim-clock" style="font-family:var(--font-mono);color:#bae6fd;">T+0000</span>
          </div>
          <div class="kv-grid">
            <span class="kv-label">Wood / Stone Stock</span>
            <span class="kv-val" id="res-stock">0 / 0</span>
            <span class="kv-label">Wood / Stone Cap</span>
            <span class="kv-val" id="res-caps">0 / 0</span>
            <span class="kv-label">Water Loop &amp; Swimmers</span>
            <span class="kv-val" id="water-swimmers">0% · 0 SWIM</span>
            <span class="kv-label">Grid Supply / Load</span>
            <span class="kv-val" id="grid-load">0 / 0 MW</span>
            <span class="kv-label">Supercomputer Compute</span>
            <span class="kv-val" id="sc-compute">0 TFLOPS</span>
            <span class="kv-label">49-NPC Fleet &amp; Route</span>
            <span class="kv-val" id="depot-route-mode">49/49 VEH · AUTO</span>
            <span class="kv-label">Active User Phone</span>
            <span class="kv-val" id="active-user">USR-01</span>
          </div>
          <div class="meter"><span id="grid-bar" style="width:0%"></span></div>
        </div>

        <div class="card">
          <div class="card-title">
            <span>Active Character Vitals &amp; Water Actions</span>
            <span id="char-activity-badge" class="badge ok">WORK</span>
          </div>
          <div id="char-vitals-box"></div>
          <div class="row-flex">
            <button id="act-drink">Drink Water</button>
            <button id="act-shower">Shower Bay</button>
            <button id="act-swim">Swim Sea/Beach</button>
            <button id="act-eat">Eat Food Court</button>
          </div>
        </div>

        <!-- Fleet Route Dispatch & Live Corridor Telemetry Console -->
        <div class="card">
          <div class="card-title">
            <span>Fleet Route &amp; Corridor Console</span>
            <span class="badge ok" id="corridor-active-badge">49 ROUTES</span>
          </div>
          <div class="row-flex" style="margin-top:2px;">
            <select id="route-corridor-select" aria-label="Select route corridor" style="flex:1;font-size:11px;padding:4px 6px;">
              <option value="LAND_ROADS_BRIDGES">Land Roads &amp; Bridges (RD-01..03 · BR-01..04)</option>
              <option value="MARITIME_BAY_SEA">Maritime (PT-01 · BB-01/02 · Sea &amp; Between-Island)</option>
              <option value="AVIATION_AIRWAY">Aviation (AP-01 Airway &amp; Rapid Logistics)</option>
              <option value="BEACHFRONT_CORRIDOR">Beachfront Causeway (BR-04 -> ENT-BEACH-01/02)</option>
            </select>
          </div>
          <div class="row-flex">
            <button id="btn-dispatch-corridor" class="primary" style="flex:1;font-size:11px;padding:4px 7px;">Dispatch Corridor</button>
            <button id="btn-reroute-all-49" class="amber" style="font-size:11px;padding:4px 7px;">Reroute All 49</button>
          </div>
          <div id="corridor-telemetry-list" class="structure-list" style="max-height:112px;margin-top:6px;"></div>
        </div>

        <!-- Automated Event & Entertainment Schedule + Emergency Grid/Water Failover Drill Engine -->
        <div class="card">
          <div class="card-title">
            <span>Beach Event Schedule &amp; Failover Drill</span>
            <span class="badge ok" id="drill-phase-badge">NORMAL</span>
          </div>
          <div class="kv-grid">
            <span class="kv-label">Live Beach Slot</span>
            <span class="kv-val" id="active-event-slot" style="color:#4ade80;">STADIUM FINALS</span>
            <span class="kv-label">Failover Drill State</span>
            <span class="kv-val" id="failover-drill-summary">STANDBY · HVDC/RESERVE OK</span>
          </div>
          <div class="row-flex">
            <button id="btn-cycle-event" class="primary" style="flex:1;">Cycle Beach Event</button>
            <button id="btn-auto-sched" class="ok" style="font-size:10.5px;padding:4px 7px;">Auto-Sched: ON</button>
          </div>
          <div class="row-flex">
            <button id="btn-trigger-failover" class="danger" style="flex:1;">Run Grid/Water Failover Drill</button>
            <button id="btn-restore-normal" style="font-size:10.5px;padding:4px 7px;">Restore Normal</button>
          </div>
          <div id="event-schedule-list" class="structure-list" style="max-height:104px;margin-top:6px;"></div>
        </div>

        <div class="card">
          <div class="card-title">
            <span>Jupiter Nodes (47 Total)</span>
            <select id="filter-cat" aria-label="Filter structures">
              <option value="ALL">All (47 Nodes)</option>
              <option value="FACTION_30">30 Factions (F01–F30)</option>
              <option value="ROAD_BRIDGE">Roads &amp; Bridges (RD/BR)</option>
              <option value="ENTERTAINMENT">Beachfront Entertainment (2)</option>
              <option value="MARITIME_AIR">Boat Bays, Port &amp; Airport</option>
              <option value="BACKBONE">Grid Megastructures &amp; SC</option>
            </select>
          </div>
          <div class="structure-list" id="bp-list"></div>
        </div>

        <div class="card">
          <div class="card-title"><span>ZAR (R) + 15% VAT Quote Engine</span></div>
          <div class="row-flex">
            <select id="quote-item" style="flex:1;min-width:160px;"></select>
            <input id="quote-qty" type="number" min="1" max="50" value="1" style="width:62px;" />
          </div>
          <div class="kv-grid" style="margin-top:8px;">
            <span class="kv-label">Subtotal (excl. VAT)</span>
            <span class="kv-val" id="q-sub">R0.00</span>
            <span class="kv-label">VAT @ 15% (ZA)</span>
            <span class="kv-val" id="q-vat">R0.00</span>
            <span class="kv-label">Total (incl. 15% VAT)</span>
            <span class="kv-val" id="q-tot" style="color:#4ade80;">R0.00</span>
          </div>
          <div class="row-flex">
            <button id="btn-quote-log" style="flex:1;">Record Quote in Audit</button>
          </div>
        </div>

        <!-- Commercial Sponsorship & Leasing Tier Engine (Tiers 1-4 · Integer-Cent ZAR + 15% VAT) -->
        <div class="card">
          <div class="card-title">
            <span>Sponsorship &amp; Leasing (T1–T4)</span>
            <span class="badge ok" id="lease-active-count">0 ACTIVE</span>
          </div>
          <div class="row-flex" style="margin-top:2px;">
            <select id="lease-tier" aria-label="Leasing tier" style="flex:1;">
              <option value="T1_BILLBOARD">Tier 1 · Billboard &amp; Signage Feed</option>
              <option value="T2_BEACH_VENUE">Tier 2 · Beachfront Venue (Stadium/Cinema/Food/Bar/Conf)</option>
              <option value="T3_NODE_LEASE">Tier 3 · Dedicated Node &amp; Corridor Lease</option>
              <option value="T4_BACKBONE_PARTNER">Tier 4 · Grid / SC / Port / Airport Anchor</option>
            </select>
          </div>
          <div class="row-flex">
            <input id="lease-sponsor-name" type="text" placeholder="Sponsor / Lessee (e.g. Jupiter Coast Media)" style="flex:1;min-width:145px;" />
            <input id="lease-months" type="number" min="1" max="36" value="12" style="width:58px;" title="Term months" />
          </div>
          <div class="kv-grid" style="margin-top:6px;">
            <span class="kv-label">Lease Subtotal (excl. VAT)</span>
            <span class="kv-val" id="l-sub">R0.00</span>
            <span class="kv-label">VAT @ 15% (ZA)</span>
            <span class="kv-val" id="l-vat">R0.00</span>
            <span class="kv-label">Contract Total (incl. 15% VAT)</span>
            <span class="kv-val" id="l-tot" style="color:#38bdf8;">R0.00</span>
          </div>
          <div class="row-flex">
            <button id="btn-assign-lease" class="primary" style="flex:1;">Assign Lease to Selected</button>
            <button id="btn-clear-lease">Release</button>
          </div>
          <div class="row-flex">
            <button id="btn-export-lease-csv" style="flex:1;font-size:10.5px;padding:4px 6px;">Export CSV</button>
            <button id="btn-export-lease-json" style="flex:1;font-size:10.5px;padding:4px 6px;">Export JSON</button>
            <button id="btn-export-lease-txt" style="flex:1;font-size:10.5px;padding:4px 6px;">Export TXT</button>
          </div>
          <div id="lease-export-preview" class="screen-preview" style="display:none;max-height:92px;overflow-y:auto;"></div>
          <div id="lease-list" class="structure-list" style="max-height:105px;margin-top:6px;"></div>
        </div>
      </aside>

      <aside class="hud-right">
        <div class="card">
          <div class="card-title"><span>Selected Node, Ground-to-Top Height &amp; Room</span></div>
          <div id="sel-detail" style="font-size:12px;color:var(--muted);">Select a node in 3D or the list.</div>
          <div class="room-box" id="room-console"></div>
        </div>

        <div class="card">
          <div class="card-title">
            <span>Smart Appliance, Utility &amp; Room Matrix</span>
            <button id="btn-matrix-all-on" style="font-size:10px;padding:2px 6px;">All TV/Lap/Light ON</button>
          </div>
          <div id="appliance-matrix" class="structure-list" style="max-height:122px;"></div>
        </div>

        <div class="card">
          <div class="card-title">
            <span>49-NPC Fleet, Crews &amp; Vitals</span>
            <button id="btn-dispatch-vitals" class="ok" style="font-size:10px;padding:2px 6px;">Auto-Care Crew</button>
          </div>
          <div class="row-flex" style="margin-top:2px;margin-bottom:5px;">
            <select id="npc-sector-filter" aria-label="Filter 49 NPC crew" style="flex:1;font-size:10.5px;padding:3px 6px;">
              <option value="ALL">All 49 Crew (NPC-001..049)</option>
              <option value="GRID_COMPUTE">Grid &amp; Compute (8)</option>
              <option value="FACTIONS_CORRIDORS">Factions &amp; Corridors (15)</option>
              <option value="BEACHFRONT_ENT">Beachfront Venues (10)</option>
              <option value="MARITIME_PORT">Maritime &amp; Port (10)</option>
              <option value="AVIATION_HUB">Aviation Ops (6)</option>
            </select>
            <select id="npc-reassign-mode" aria-label="Reassign vehicle mode" style="width:94px;font-size:10.5px;padding:3px 6px;">
              <option value="TRK">TRK Haul</option>
              <option value="VAN">VAN Tech</option>
              <option value="CYC">CYC Cycle</option>
              <option value="SEA">SEA Vessel</option>
              <option value="AIR">AIR Craft</option>
            </select>
            <button id="btn-reassign-npc-veh" class="primary" style="font-size:10.5px;padding:3px 7px;">Set Veh</button>
          </div>
          <div id="npc-list" class="structure-list" style="max-height:142px;"></div>
        </div>

        <div class="card">
          <div class="card-title">
            <span>FNV-1a Audit &amp; Telemetry Inspector</span>
            <span id="chain-head" style="font-family:var(--font-mono);font-size:10px;color:#86efac;">#00000000</span>
          </div>
          <div class="row-flex" style="margin-top:2px;margin-bottom:6px;">
            <select id="audit-filter-tag" aria-label="Filter audit events" style="flex:1;font-size:11px;padding:3px 6px;">
              <option value="ALL">All Events</option>
              <option value="ROUTE">Route Dispatch &amp; Fleet</option>
              <option value="DRILL">Failover Drill &amp; Events</option>
              <option value="LEASE">Leases &amp; Quotes</option>
              <option value="EXT_DONE">Build &amp; Fit-Out</option>
              <option value="BILLBOARD">Lights &amp; Billboards</option>
              <option value="JUPITER_MAP">Map &amp; Gateway</option>
            </select>
            <button id="btn-verify-chain" class="ok" style="font-size:11px;padding:3px 8px;">Verify Chain</button>
          </div>
          <div id="chain-verify-status" style="font-family:var(--font-mono);font-size:10px;color:#93c5fd;margin-bottom:4px;">Chain status: Ready for verification</div>
          <div id="audit-log" class="audit-box"></div>
        </div>
      </aside>
    </div>
  </div>

  <!-- Per-User In-Game Phone & Founder Mobile Drawer -->
  <div class="phone-drawer" id="phone-drawer">
    <div class="card-title">
      <span>Founder Mobile 3D Dashboard</span>
      <button id="btn-close-phone">Close</button>
    </div>
    <div class="row-flex">
      <label style="font-size:11px;color:var(--muted);">User Profile:</label>
      <select id="user-select" style="flex:1;"></select>
    </div>

    <!-- Live Embedded 3D Mini-Radar & Camera PiP Viewport -->
    <div class="mobile-pip-shell">
      <div id="mobile-pip-viewport"></div>
      <div class="mobile-pip-hud">
        <span id="pip-mode-tag">3D MINI-RADAR · TAP NODE</span>
        <span id="pip-focus-tag">FOCUS: SC-JUPITER-01</span>
      </div>
    </div>

    <!-- Touch D-Pad, Orbit, Zoom & Focus Controls -->
    <div class="row-flex" style="justify-content:space-between;margin-top:8px;">
      <div class="dpad-grid" aria-label="3D Camera D-Pad">
        <span class="dpad-spacer"></span>
        <button id="dpad-up" class="dpad-btn" title="Pan / Pitch Up">▲</button>
        <span class="dpad-spacer"></span>
        <button id="dpad-left" class="dpad-btn" title="Orbit Left">◀</button>
        <button id="dpad-center" class="dpad-btn primary" title="Focus Selected">◎</button>
        <button id="dpad-right" class="dpad-btn" title="Orbit Right">▶</button>
        <span class="dpad-spacer"></span>
        <button id="dpad-down" class="dpad-btn" title="Pan / Pitch Down">▼</button>
        <span class="dpad-spacer"></span>
      </div>
      <div style="display:flex;flex-direction:column;gap:5px;flex:1;max-width:210px;">
        <div class="row-flex" style="margin-top:0;">
          <button id="mob-zoom-in" style="flex:1;">Zoom +</button>
          <button id="mob-zoom-out" style="flex:1;">Zoom -</button>
        </div>
        <div class="row-flex" style="margin-top:0;">
          <button id="mob-focus-sel" style="flex:1;">Focus Node</button>
          <button id="mob-overview" style="flex:1;">World View</button>
        </div>
      </div>
    </div>

    <div class="screen-preview" id="phone-screen"></div>
    <div class="row-flex">
      <button id="p-drink">Drink</button>
      <button id="p-shower">Shower</button>
      <button id="p-swim">Swim</button>
      <button id="p-eat">Eat</button>
    </div>
    <div class="row-flex">
      <button id="p-toggle-lights">Toggle Lights</button>
      <button id="p-cycle-billboard">Cycle Billboard</button>
      <button id="p-energize-all" class="primary">Energize Grid &amp; SC</button>
      <button id="p-ping-gw" class="amber">Probe :8787</button>
    </div>
    <div style="margin-top:10px;">
      <div class="card-title"><span>Simulated Founder SMS Dispatch</span></div>
      <div class="row-flex">
        <input id="sms-input" type="text" placeholder="e.g. DISPATCH MARITIME & BEACH CORRIDOR NOW" style="flex:1;" />
        <button id="btn-send-sms" class="primary">Send SMS</button>
      </div>
      <div id="sms-log" class="audit-box" style="margin-top:8px;max-height:95px;"></div>
    </div>
  </div>

  <!-- Portable Bundle v1.0.0 Modal -->
  <div class="modal-backdrop" id="bundle-modal">
    <div class="modal-card">
      <div class="card-title">
        <span>Portable State Bundle (qbc_v6_portable_state_bundle · v1.0.0)</span>
        <button id="btn-close-bundle">Close</button>
      </div>
      <div class="row-flex">
        <button id="btn-export-bundle" class="primary">Refresh JSON</button>
        <button id="btn-copy-bundle">Copy JSON</button>
        <button id="btn-download-bundle">Download .json</button>
        <button id="btn-import-bundle" class="amber">Import JSON Below</button>
      </div>
      <textarea id="bundle-text" class="bundle-io" spellcheck="false"></textarea>
      <div id="bundle-status" style="margin-top:6px;font-size:11px;font-family:var(--font-mono);color:#93c5fd;"></div>
    </div>
  </div>

  <!-- Sector Readiness & Demo Pitch Telemetry Report Modal -->
  <div class="modal-backdrop" id="pitch-report-modal" aria-label="Sector Readiness and Demo Pitch Telemetry Report">
    <div class="modal-card">
      <div class="card-title">
        <span>Jupiter Sector Readiness &amp; Demo Pitch Telemetry Report</span>
        <button id="btn-close-pitch-report">Close</button>
      </div>
      <div class="row-flex">
        <button id="btn-refresh-pitch-report" class="primary">Recompute Report</button>
        <button id="btn-batch-readiness" class="amber">Run Batch Demo-Readiness Pass</button>
        <button id="btn-export-pitch-txt" class="ok">Export Report (.txt)</button>
        <button id="btn-export-pitch-json">Export Report (.json)</button>
      </div>
      <div class="kv-grid" style="margin-top:10px;" id="pitch-kpi-grid"></div>
      <div id="pitch-sector-breakdown" style="margin-top:8px;display:flex;flex-direction:column;gap:5px;"></div>
      <textarea id="pitch-report-text" class="bundle-io" spellcheck="false" style="min-height:175px;"></textarea>
      <div id="pitch-report-status" style="margin-top:6px;font-size:11px;font-family:var(--font-mono);color:#86efac;"></div>
    </div>
  </div>

  <script>
    (function () {
      'use strict';

      // =========================================================================
      // 1. CONSTANTS, GOVERNANCE, CORRIDORS, SCHEDULE SLOTS & DUAL STORAGE KEYS
      // =========================================================================
      const SIM_VERSION = 'v6.0.0-demo1';
      const BUNDLE_VERSION = '1.0.0';
      const ENTITY_ID = 'K2026244798';
      const MODE_TAG = 'DEMO / PITCH SIMULATION';
      const SETTLEMENT_POLICY = 'DISABLED_NON_SETTLEMENT';
      const SETTLEMENT_REMOVED = true;
      const VAT_RATE_PCT = 15;
      const CREW_COUNT_TARGET = 49;
      const PRIMARY_STORAGE_KEY = 'qbc_v6_jupiter_49npc_complete_primary';
      const MIRROR_STORAGE_KEY = 'qbc_v6_jupiter_49npc_complete_mirror';
      const GATEWAY_BASE = 'http://127.0.0.1:8787';

      const CORRIDOR_PROFILES = {
        LAND_ROADS_BRIDGES: {
          code: 'LAND_ROADS_BRIDGES',
          label: 'Land Roads & Bridges (RD-01..03 · BR-01..04)',
          corridorText: 'PT-01->RD-01/03->BR-01/02',
          defaultPool: 'TRK',
          defaultTargetId: 'GS-MEGA-A',
          etaTicks: 2,
          loadLabel: '24t Wood/Stone/Grid'
        },
        MARITIME_BAY_SEA: {
          code: 'MARITIME_BAY_SEA',
          label: 'Maritime (PT-01 · BB-01/02 · Sea & Between-Island)',
          corridorText: 'PT-01/BB-01/02->SEA_CHANNEL',
          defaultPool: 'SEA',
          defaultTargetId: 'PT-01',
          etaTicks: 3,
          loadLabel: '38t Marine/Bay Freight'
        },
        AVIATION_AIRWAY: {
          code: 'AVIATION_AIRWAY',
          label: 'Aviation (AP-01 Airway & Rapid Logistics)',
          corridorText: 'AP-01(AIRWAY)->SC-JUPITER-01',
          defaultPool: 'AIR',
          defaultTargetId: 'AP-01',
          etaTicks: 1,
          loadLabel: '9t Cryo/Avionics Cargo'
        },
        BEACHFRONT_CORRIDOR: {
          code: 'BEACHFRONT_CORRIDOR',
          label: 'Beachfront Causeway (BR-04 -> ENT-BEACH-01/02)',
          corridorText: 'RD-02->BR-04->ENT-BEACH-01/02',
          defaultPool: 'VAN',
          defaultTargetId: 'ENT-BEACH-01',
          etaTicks: 2,
          loadLabel: '14t Venue/AV/Catering'
        }
      };

      const VEHICLE_POOLS = {
        TRK: { code: 'TRK', label: 'Heavy Haul Truck', mode: 'LAND_TRUCK', color: 0xf59e0b, hex: '#f59e0b' },
        VAN: { code: 'VAN', label: 'Service & Fit-Out Van', mode: 'LAND_VAN', color: 0x38bdf8, hex: '#38bdf8' },
        CYC: { code: 'CYC', label: 'Site Bike / Scooter', mode: 'MICRO_CYCLE', color: 0xa3e635, hex: '#a3e635' },
        SEA: { code: 'SEA', label: 'Coastal Workboat / Bay Craft', mode: 'SEA_VESSEL', color: 0x22d3ee, hex: '#22d3ee' },
        AIR: { code: 'AIR', label: 'Utility Logistics Aircraft', mode: 'AIR_CRAFT', color: 0xf472b6, hex: '#f472b6' }
      };

      const ENTERTAINMENT_SCHEDULE_SLOTS = [
        {
          id: 'EVT-01',
          spaceId: 'ENT-BEACH-01',
          venue: 'Stadium',
          title: 'Coastal Stadium Floodlit Cup & Broadcast',
          windowLabel: 'T+00..T+05',
          billboardHeadline: 'LIVE STADIUM CUP · ENT-BEACH-01 · FLOODLIGHTS ON',
          tvChannel: 'Stadium Pitch Cam & Crowd Telemetry'
        },
        {
          id: 'EVT-02',
          spaceId: 'ENT-BEACH-01',
          venue: 'Cinemas',
          title: 'Beachfront Multi-Screen Premiere & Acoustic Showcase',
          windowLabel: 'T+06..T+11',
          billboardHeadline: 'CINEMAS PREMIERE · ENT-BEACH-01 · DOLBY HALLS',
          tvChannel: 'Cinema Reel Queue & Acoustic Array Status'
        },
        {
          id: 'EVT-03',
          spaceId: 'ENT-BEACH-02',
          venue: 'Food Court & Bar',
          title: 'Shoreline Food Court & Coastal Bar Tasting',
          windowLabel: 'T+12..T+17',
          billboardHeadline: 'FOOD COURT & BAR · ENT-BEACH-02 · REFRESHMENTS',
          tvChannel: 'Food Court Kitchen Bays & Bar Chiller Feed'
        },
        {
          id: 'EVT-04',
          spaceId: 'ENT-BEACH-01 / 02',
          venue: 'Conference Centre',
          title: 'Jupiter Infrastructure & Smart Grid Summit',
          windowLabel: 'T+18..T+23',
          billboardHeadline: 'CONFERENCE CENTRE · JUPITER SUMMIT · K2026244798',
          tvChannel: 'Plenary Keynote, Smart TV & Laptop Telemetry'
        }
      ];

      const FAILOVER_DRILL_PHASES = [
        'STANDBY',
        'BUS_TRIP_SIMULATED',
        'HVDC_CRYO_FAILOVER',
        'WATER_LOOP_ISOLATED',
        'AUTO_RESTORED'
      ];

      const SPONSORSHIP_TIERS = {
        T1_BILLBOARD: {
          code: 'T1_BILLBOARD',
          label: 'Tier 1 · Billboard & Signage Feed',
          monthlyCents: 4500000,
          venueTag: 'Billboard & Room Smart TV Feed'
        },
        T2_BEACH_VENUE: {
          code: 'T2_BEACH_VENUE',
          label: 'Tier 2 · Beachfront Venue Lease',
          monthlyCents: 16500000,
          venueTag: 'Stadium / Cinemas / Food Court / Bar / Conference Centre'
        },
        T3_NODE_LEASE: {
          code: 'T3_NODE_LEASE',
          label: 'Tier 3 · Node & Corridor Lease',
          monthlyCents: 22000000,
          venueTag: 'Dedicated Facility, Faction Bay or Corridor'
        },
        T4_BACKBONE_PARTNER: {
          code: 'T4_BACKBONE_PARTNER',
          label: 'Tier 4 · Grid / SC / Port / Airport Anchor',
          monthlyCents: 49500000,
          venueTag: 'Megastructure Grid, Supercomputer, Port or Airport'
        }
      };

      const BILLBOARD_CHANNELS = [
        'JUPITER COMPLETE (F01–F30) · K2026244798',
        'BEACH ARENA: STADIUM · CINEMAS · FOOD COURT · BAR · CONFERENCE',
        'WATER, HYDRATION, SHOWERS & SEA SWIM ZONES ACTIVE',
        'GRID MEGA A/B + SUPERCOMPUTER + WI-FI MESH ONLINE'
      ];

      // =========================================================================
      // 2. INTEGER-CENT ZAR (R) + 15% VAT & FNV-1a HELPERS
      // =========================================================================
      function formatZarFromCents(cents) {
        const neg = cents < 0;
        const abs = Math.abs(Math.round(cents));
        const rands = Math.floor(abs / 100);
        const rem = abs % 100;
        const formattedRands = rands.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
        return `${neg ? '-' : ''}R${formattedRands}.${String(rem).padStart(2, '0')}`;
      }

      function computeVatQuoteCents(unitCents, qty) {
        const safeQty = Math.max(1, Math.floor(Number(qty) || 1));
        const subtotalCents = Math.round(unitCents) * safeQty;
        const vatCents = Math.round((subtotalCents * VAT_RATE_PCT) / 100);
        const totalCents = subtotalCents + vatCents;
        return { subtotalCents, vatCents, totalCents, qty: safeQty };
      }

      function fnv1a32Hex(str, seedHex) {
        let hash = seedHex ? (parseInt(seedHex, 16) >>> 0) : 0x811c9dc5;
        for (let i = 0; i < str.length; i++) {
          hash ^= str.charCodeAt(i);
          hash = Math.imul(hash, 0x01000193) >>> 0;
        }
        return hash.toString(16).padStart(8, '0');
      }

      // =========================================================================
      // 3. COMPLETE JUPITER BLUEPRINT CATALOG (47 NODES) & 49-NPC FLEET ROSTER
      // =========================================================================
      function buildCompleteCatalog() {
        const specs = [
          {
            id: 'GS-MEGA-A',
            name: 'Grid Megastructure A — HV Busbar & Generation',
            category: 'BACKBONE',
            specsLabel: 'HV Busbar + Generation · 460 MW · Failover Bus A',
            x: -34, z: -16, w: 10, d: 8, h: 11.5,
            woodRequired: 55, stoneRequired: 80, basePriority: 24,
            carveOnExteriorComplete: true, powerOutputMW: 460, reserveBonusMWh: 90,
            quoteUnitCents: 48500000
          },
          {
            id: 'GS-MEGA-B',
            name: 'Grid Megastructure B — Reserve Storage & HVDC Citadel',
            category: 'BACKBONE',
            specsLabel: 'Reserve Storage + HVDC Citadel · 210 MW / +660 MWh Backup',
            x: -34, z: 16, w: 10, d: 8, h: 10.5,
            woodRequired: 50, stoneRequired: 75, basePriority: 23,
            carveOnExteriorComplete: true, powerOutputMW: 210, reserveBonusMWh: 660,
            quoteUnitCents: 44000000
          },
          {
            id: 'SC-JUPITER-01',
            name: 'Supercomputer Building — Jupiter Core Compute Hall',
            category: 'BACKBONE',
            specsLabel: 'Core Compute Cluster + Cryo Cooling · 2000 TFLOPS',
            x: -20, z: -18, w: 11, d: 9, h: 15.0,
            woodRequired: 60, stoneRequired: 85, basePriority: 25,
            carveOnExteriorComplete: true, computeBonusTflops: 2000, powerDrawMW: 160,
            quoteUnitCents: 72000000
          },
          {
            id: 'ENT-BEACH-01',
            name: 'Beachfront Entertainment Space 1 — Stadium, Cinemas & Conference Centre',
            category: 'ENTERTAINMENT',
            specsLabel: 'Medium Beach Plot · Stadium + Cinemas + Conference Centre',
            x: 34, z: -14, w: 12, d: 9, h: 9.2,
            woodRequired: 38, stoneRequired: 48, basePriority: 21,
            carveOnExteriorComplete: true, computeBonusTflops: 65, powerDrawMW: 45,
            quoteUnitCents: 34500000
          },
          {
            id: 'ENT-BEACH-02',
            name: 'Beachfront Entertainment Space 2 — Food Court, Bar & Conference Centre',
            category: 'ENTERTAINMENT',
            specsLabel: 'Medium Beach Plot · Food Court + Bar + Conference Centre',
            x: 34, z: 14, w: 12, d: 9, h: 7.8,
            woodRequired: 34, stoneRequired: 40, basePriority: 20,
            carveOnExteriorComplete: true, computeBonusTflops: 45, powerDrawMW: 38,
            quoteUnitCents: 28500000
          },
          {
            id: 'BB-01',
            name: 'Boat Bay Alpha — Between-Water Channel Slipway',
            category: 'MARITIME_AIR',
            specsLabel: 'Channel Slipway & Swim Access · Water & Grid Link',
            x: 2, z: 18, w: 7, d: 5, h: 3.2,
            woodRequired: 20, stoneRequired: 24, basePriority: 17,
            carveOnExteriorComplete: true, powerDrawMW: 14,
            quoteUnitCents: 14500000
          },
          {
            id: 'BB-02',
            name: 'Boat Bay Beta — Island Cove Mooring & Dock',
            category: 'MARITIME_AIR',
            specsLabel: 'Island Cove Slipway & Swim Zone · Water & Wi-Fi Link',
            x: 8, z: 18, w: 7, d: 5, h: 3.2,
            woodRequired: 20, stoneRequired: 24, basePriority: 17,
            carveOnExteriorComplete: true, powerDrawMW: 14,
            quoteUnitCents: 14500000
          },
          {
            id: 'PT-01',
            name: 'Jupiter Commercial Port — Gantry Quay & Logistics Hub',
            category: 'MARITIME_AIR',
            specsLabel: 'Deepwater Port · +140 Wood / +140 Stone Cap',
            x: -44, z: 0, w: 10, d: 14, h: 7.5,
            woodRequired: 35, stoneRequired: 45, basePriority: 21,
            carveOnExteriorComplete: true, bonusWoodCap: 140, bonusStoneCap: 140, powerDrawMW: 36,
            quoteUnitCents: 31000000
          },
          {
            id: 'AP-01',
            name: 'Jupiter Airport & Airfield — Runway, Hangar & Radar Tower',
            category: 'MARITIME_AIR',
            specsLabel: 'Runway + Hangar + Radar Tower · Unlocks Zone_SkyCorridor',
            x: 48, z: 0, w: 10, d: 15, h: 10.5,
            woodRequired: 35, stoneRequired: 50, basePriority: 22,
            carveOnExteriorComplete: true, unlocksZoneId: 'Zone_SkyCorridor', computeBonusTflops: 120, powerDrawMW: 42,
            quoteUnitCents: 39500000
          },
          { id: 'RD-01', name: 'RD-01 Industrial Arterial Road', x: -12, z: -6, w: 11, d: 2.2, h: 1.1, unlocksZoneId: '' },
          { id: 'RD-02', name: 'RD-02 Civic & Spire Boulevard', x: 4, z: -6, w: 11, d: 2.2, h: 1.1, unlocksZoneId: '' },
          { id: 'RD-03', name: 'RD-03 Manufacturing Ringway', x: -12, z: 7, w: 11, d: 2.2, h: 1.1, unlocksZoneId: '' },
          { id: 'BR-01', name: 'BR-01 Outer Basin Bridge', x: 18, z: -14, w: 9, d: 2.8, h: 2.2, unlocksZoneId: 'Zone_OuterBasin' },
          { id: 'BR-02', name: 'BR-02 North Ridge Viaduct', x: 18, z: 0, w: 9, d: 2.8, h: 2.2, unlocksZoneId: 'Zone_NorthRidge' },
          { id: 'BR-03', name: 'BR-03 Canyon Rift Crossing', x: 18, z: 14, w: 9, d: 2.8, h: 2.2, unlocksZoneId: 'Zone_CanyonRift' },
          { id: 'BR-04', name: 'BR-04 Beach & Island Causeway', x: 26, z: 0, w: 8, d: 2.6, h: 2.0, unlocksZoneId: 'Zone_BeachShore' }
        ].map((item) => item.category ? item : ({
          id: item.id,
          name: item.name,
          category: 'ROAD_BRIDGE',
          specsLabel: `Non-Blocking Corridor · carveOnExteriorComplete=false${item.unlocksZoneId ? ' · Unlocks ' + item.unlocksZoneId : ''}`,
          x: item.x, z: item.z, w: item.w, d: item.d, h: item.h,
          woodRequired: 20, stoneRequired: 25, basePriority: 18,
          carveOnExteriorComplete: false,
          unlocksZoneId: item.unlocksZoneId || '',
          powerDrawMW: 12,
          quoteUnitCents: 13500000
        }));

        const factionNames = [
          'Alpha Spire Command', 'Orbital Relay Corps', 'Glazing & Curtain Guild', 'Central Concourse Trade', 'Transit Galleria Hub',
          'Atrium & Acoustic Works', 'Foundry & Smelting Guild', 'CNC Precision Machining', 'Modular Assembly Line', 'Quality & Metrology Lab',
          'Robotics & Maintenance', 'Packaging & Dispatch', 'Alloy & Composite Forge', 'Sensor & Control Fab', 'Basin Span Engineers',
          'Ridge Viaduct Crew', 'Rift Crossing Corps', 'Bulk Quartermaster', 'Vault & Reserve Guard', 'Heritage & Cultural Guild',
          'Acoustic & Stage Dir.', 'State Civic Chancery', 'Public Registry & Records', 'Horizon Hotel Main', 'Horizon Hotel Ridge',
          'Frontier Outpost Sec-1', 'Perimeter Bastion Corps', 'Geodesy & Mapping Obs.', 'Microgrid & Power Relay', 'Heavy Civil Reserve'
        ];

        for (let i = 0; i < 30; i++) {
          const code = `F${String(i + 1).padStart(2, '0')}`;
          const col = i % 6;
          const row = Math.floor(i / 6);
          const x = -15 + col * 5.6;
          const z = -11 + row * 5.2;
          const isTall = i < 3;
          specs.push({
            id: code,
            name: `${code} · ${factionNames[i]}`,
            category: 'FACTION_30',
            specsLabel: `${code} Facility · Water + High-End Tech + TV/Laptop + Light/Billboard`,
            x, z, w: 3.9, d: 3.9, h: isTall ? 12.5 : (5.2 + (i % 4) * 1.4),
            woodRequired: 22 + (i % 5) * 4,
            stoneRequired: 28 + (i % 6) * 5,
            basePriority: 14 + (i % 7),
            carveOnExteriorComplete: true,
            computeBonusTflops: i < 6 ? 35 : 15,
            powerDrawMW: 18,
            quoteUnitCents: 18000000 + (i % 5) * 2500000
          });
        }

        return specs;
      }

      const COMPLETE_SPECS = buildCompleteCatalog();

      function buildVehicleForCrew(seq, poolCode) {
        const pool = VEHICLE_POOLS[poolCode] || VEHICLE_POOLS.VAN;
        const unitNum = String(((seq - 1) % 30) + 1).padStart(2, '0');
        return {
          vehicleId: `${pool.code}-${unitNum}`,
          vehicleType: pool.code,
          transportMode: pool.mode,
          transportLabel: pool.label,
          callsign: `JUP-${pool.code}${unitNum}`
        };
      }

      function buildRouteCorridor(bp, transportMode) {
        const targetId = bp ? bp.id : 'SC-JUPITER-01';
        if (transportMode === 'AIR_CRAFT') return `AP-01(AIRWAY)->${targetId}`;
        if (transportMode === 'SEA_VESSEL') return `PT-01/BB-01/02(SEA)->${targetId}`;
        if (bp && (bp.category === 'ENTERTAINMENT' || bp.x > 16)) {
          return `RD-02->BR-01/02->BEACH(${targetId})`;
        }
        return `PT-01->RD-01/03->${targetId}`;
      }

      function create49CrewRoster(blueprints) {
        const rosterGroups = [
          { count: 8,  role: 'Grid & SC Fit-Out Lead', sector: 'GRID_COMPUTE',      defaultPool: 'TRK', nodes: ['GS-MEGA-A', 'GS-MEGA-B', 'SC-JUPITER-01'] },
          { count: 15, role: 'Faction & Corridor Crew', sector: 'FACTIONS_CORRIDORS', defaultPool: 'TRK', nodes: ['F01', 'F04', 'F08', 'F12', 'F18', 'F24', 'RD-01', 'RD-02', 'RD-03', 'BR-01', 'BR-02', 'BR-03', 'BR-04'] },
          { count: 10, role: 'Beachfront Venue Crew',   sector: 'BEACHFRONT_ENT',    defaultPool: 'VAN', nodes: ['ENT-BEACH-01', 'ENT-BEACH-02'] },
          { count: 10, role: 'Port & Boat Bay Crew',    sector: 'MARITIME_PORT',     defaultPool: 'SEA', nodes: ['PT-01', 'BB-01', 'BB-02'] },
          { count: 6,  role: 'Airport & Air Ops Crew',  sector: 'AVIATION_HUB',      defaultPool: 'AIR', nodes: ['AP-01', 'SC-JUPITER-01', 'ENT-BEACH-01'] }
        ];

        const npcs = [];
        let seq = 1;
        for (const grp of rosterGroups) {
          for (let i = 0; i < grp.count; i++) {
            const id = `NPC-${String(seq).padStart(3, '0')}`;
            const chosenPool = (i % 3 === 2 && grp.defaultPool !== 'SEA' && grp.defaultPool !== 'AIR')
              ? 'CYC'
              : grp.defaultPool;
            const veh = buildVehicleForCrew(seq, chosenPool);
            const targetNodeId = grp.nodes[i % grp.nodes.length];
            const bp = blueprints.find((b) => b.id === targetNodeId) || blueprints[0];
            const angle = seq * 0.85;
            const startX = Math.max(-44, Math.min(46, (bp ? bp.x : 0) + Math.cos(angle) * 2.2));
            const startZ = Math.max(-18, Math.min(18, (bp ? bp.z : 0) + Math.sin(angle) * 2.2));

            npcs.push({
              id,
              name: `Jupiter Crew ${seq}`,
              role: grp.role,
              sector: grp.sector,
              x: startX,
              z: startZ,
              targetId: targetNodeId,
              action: `HAUL_${veh.vehicleType}`,
              vehicleId: veh.vehicleId,
              vehicleType: veh.vehicleType,
              transportMode: veh.transportMode,
              transportLabel: veh.transportLabel,
              callsign: veh.callsign,
              routeCorridor: buildRouteCorridor(bp, veh.transportMode),
              etaTicks: 2,
              cargoLoad: chosenPool === 'SEA' ? '38t Marine' : (chosenPool === 'AIR' ? '9t Air' : '24t Haul'),
              vehicleStatus: 'DISPATCHED',
              hydration: 70 + ((seq * 7) % 26),
              hygiene: 72 + ((seq * 5) % 25),
              nutrition: 68 + ((seq * 11) % 28),
              stamina: 74 + ((seq * 3) % 23)
            });
            seq += 1;
          }
        }
        return npcs;
      }

      function createInitialState() {
        const blueprints = COMPLETE_SPECS.map((spec) => ({
          id: spec.id,
          name: spec.name,
          category: spec.category,
          specsLabel: spec.specsLabel,
          x: spec.x, z: spec.z, w: spec.w, d: spec.d, h: spec.h,
          woodRequired: spec.woodRequired,
          stoneRequired: spec.stoneRequired,
          woodDelivered: Math.floor(spec.woodRequired * 0.5),
          stoneDelivered: Math.floor(spec.stoneRequired * 0.5),
          exteriorProgress: 0.35,
          exteriorCompleted: false,
          carveOnExteriorComplete: Boolean(spec.carveOnExteriorComplete),
          unlocksZoneId: spec.unlocksZoneId || '',
          powerOutputMW: spec.powerOutputMW || 0,
          reserveBonusMWh: spec.reserveBonusMWh || 0,
          computeBonusTflops: spec.computeBonusTflops || 0,
          powerDrawMW: spec.powerDrawMW || 20,
          bonusWoodCap: spec.bonusWoodCap || 0,
          bonusStoneCap: spec.bonusStoneCap || 0,
          quoteUnitCents: spec.quoteUnitCents,
          basePriority: spec.basePriority,
          mustConnect: { grid: true, water: true, wifiAndSupercomputer: true },
          lightsOn: true,
          billboardIndex: 0,
          room: {
            roomName: `${spec.id} Ops & Fit-Out Room`,
            smartTvOn: true,
            smartTvChannel: `${spec.id} Telemetry & Feed`,
            laptopActive: true,
            laptopApp: `${spec.id} Terminal v6`,
            laptopNote: 'Smart TV, Laptop, Water & Grid/Wi-Fi hookups ready.'
          },
          billboardText: `${spec.id} · ${spec.name.slice(0, 26)}`,
          interiorTasks: [
            { id: `${spec.id}-T1`, name: 'Water System & Cooling Hookup', priority: spec.basePriority + 1, queued: false, done: false },
            { id: `${spec.id}-T2`, name: 'High-End Tech, Smart TV & Laptop Fit-Out', priority: spec.basePriority, queued: false, done: false },
            { id: `${spec.id}-T3`, name: 'Lights, Billboard & Grid/SC Link', priority: spec.basePriority - 1, queued: false, done: false }
          ]
        }));

        const npcs = create49CrewRoster(blueprints);

        const users = [
          {
            id: 'USR-01',
            name: 'Vumile G. (CEO / Landlord)',
            phoneModel: 'QBC-Phone Pro (ZA)',
            signal: 'Wi-Fi Mesh + SC Sync',
            hydration: 88,
            hygiene: 90,
            nutrition: 86,
            stamina: 92,
            activity: 'IDLE_OPS',
            x: 0,
            z: 0
          },
          {
            id: 'USR-02',
            name: '30-Faction & Corridor Lead',
            phoneModel: 'QBC-Phone Field (ZA)',
            signal: 'Wi-Fi Mesh + SC Sync',
            hydration: 76,
            hygiene: 74,
            nutrition: 78,
            stamina: 80,
            activity: 'INSPECT_GRID',
            x: -14,
            z: -6
          },
          {
            id: 'USR-03',
            name: 'Beach, Port & Airport Duty',
            phoneModel: 'QBC-Phone Ops (ZA)',
            signal: 'Wi-Fi Mesh + SC Sync',
            hydration: 72,
            hygiene: 70,
            nutrition: 75,
            stamina: 74,
            activity: 'COASTAL_PATROL',
            x: 32,
            z: -8
          }
        ];

        const state = {
          meta: {
            project: 'Quebec World V6 — Jupiter Complete',
            version: SIM_VERSION,
            entityId: ENTITY_ID,
            jurisdiction: 'South Africa',
            mode: MODE_TAG,
            settlementPolicy: SETTLEMENT_POLICY,
            settlementRemoved: SETTLEMENT_REMOVED,
            vatRatePct: VAT_RATE_PCT
          },
          tick: 0,
          paused: false,
          speed: 1,
          selectedBpId: 'SC-JUPITER-01',
          activeUserId: 'USR-01',
          users,
          resources: {
            wood: 480,
            stone: 580,
            baseWoodCap: 600,
            baseStoneCap: 700,
            waterLitersUsed: 0,
            fleetUnitsTotal: 150,
            autoDepotEnabled: true,
            lastDispatchRoute: 'PORT(PT-01)->RD-01'
          },
          unlockedZones: ['Zone_JupiterCore', 'Zone_MidIsland'],
          gatewayStatus: ':8787 PROBING',
          sseStatus: 'SSE IDLE',
          mapFeedStatus: 'SYNTH_LIVE',
          mapLastEvent: 'MAP_BOOT',
          lastTelemetryPacket: {
            source: 'LOCAL_SYNTH',
            endpoint: '/api/v1/city/snapshot + /api/v1/world/events',
            tick: 0,
            summary: `Initialized 47 Jupiter nodes, ${npcs.length} vehicle-assigned NPC crews & 3 user phones`
          },
          mapView: {
            zoom: 1.0,
            panX: 0,
            panY: 0,
            camOrbitMode: false
          },
          mapLayers: {
            sectors: true,
            rings: true,
            corridors: true,
            actors: true
          },
          eventSchedule: {
            autoScheduleEnabled: true,
            activeSlotIndex: 0
          },
          failoverDrill: {
            active: false,
            phaseIndex: 0,
            phaseLabel: 'STANDBY',
            ticksInPhase: 0,
            lastDrillResult: 'READY'
          },
          leases: [
            {
              id: 'LSE-01',
              targetId: 'ENT-BEACH-01',
              tierCode: 'T2_BEACH_VENUE',
              sponsor: 'Jupiter Coastal Arena & Cinema Consortium',
              venueScope: 'Stadium + Cinemas + Conference Centre',
              months: 12,
              totalCentsInclVat: computeVatQuoteCents(SPONSORSHIP_TIERS.T2_BEACH_VENUE.monthlyCents, 12).totalCents
            },
            {
              id: 'LSE-02',
              targetId: 'ENT-BEACH-02',
              tierCode: 'T2_BEACH_VENUE',
              sponsor: 'Shoreline Culinary, Bar & Summit Group',
              venueScope: 'Food Court + Bar + Conference Centre',
              months: 12,
              totalCentsInclVat: computeVatQuoteCents(SPONSORSHIP_TIERS.T2_BEACH_VENUE.monthlyCents, 12).totalCents
            }
          ],
          blueprints,
          npcs,
          smsLog: [
            { ts: 'T+0000', msg: 'JUPITER V6: 49 vehicle-assigned NPCs, live route dispatch console, map zoom & ground-to-top heights active.' }
          ],
          auditLog: []
        };

        appendAudit(state, 'INIT', `Jupiter Complete ${SIM_VERSION} initialized (${npcs.length} NPCs, ${ENTITY_ID}, ${SETTLEMENT_POLICY})`);
        return state;
      }

      function appendAudit(state, tag, detail) {
        const prevHash = state.auditLog.length > 0
          ? state.auditLog[state.auditLog.length - 1].hash
          : '00000000';
        const payload = `${state.tick}|${tag}|${detail}|${prevHash}`;
        const hash = fnv1a32Hex(payload, prevHash);
        state.auditLog.unshift({ tick: state.tick, tag, detail, prevHash, hash });
        if (state.auditLog.length > 120) state.auditLog.length = 120;
      }

      // =========================================================================
      // 4. DUAL LOCALSTORAGE & PORTABLE BUNDLE v1.0.0
      // =========================================================================
      function saveDualStorage(state) {
        try {
          const raw = JSON.stringify(state);
          localStorage.setItem(PRIMARY_STORAGE_KEY, raw);
          localStorage.setItem(MIRROR_STORAGE_KEY, raw);
        } catch (_err) {
          // Safe fallback
        }
      }

      function loadDualStorage() {
        for (const key of [PRIMARY_STORAGE_KEY, MIRROR_STORAGE_KEY]) {
          try {
            const raw = localStorage.getItem(key);
            if (!raw) continue;
            const parsed = JSON.parse(raw);
            if (parsed && Array.isArray(parsed.blueprints) && Array.isArray(parsed.npcs) && parsed.npcs.length === CREW_COUNT_TARGET) {
              parsed.meta = Object.assign({
                project: 'Quebec World V6 — Jupiter Complete',
                version: SIM_VERSION,
                entityId: ENTITY_ID,
                jurisdiction: 'South Africa',
                mode: MODE_TAG,
                settlementPolicy: SETTLEMENT_POLICY,
                settlementRemoved: SETTLEMENT_REMOVED,
                vatRatePct: VAT_RATE_PCT
              }, parsed.meta || {});
              parsed.meta.settlementPolicy = SETTLEMENT_POLICY;
              parsed.meta.settlementRemoved = SETTLEMENT_REMOVED;
              if (!Array.isArray(parsed.users) || parsed.users.length === 0) {
                parsed.users = [
                  { id: 'USR-01', name: 'Vumile G. (CEO / Landlord)', phoneModel: 'QBC-Phone Pro (ZA)', signal: 'Wi-Fi Mesh + SC Sync', hydration: 88, hygiene: 90, nutrition: 86, stamina: 92, activity: 'IDLE_OPS', x: 0, z: 0 }
                ];
              }
              if (!parsed.activeUserId) parsed.activeUserId = parsed.users[0].id;
              if (!Array.isArray(parsed.auditLog)) parsed.auditLog = [];
              if (!Array.isArray(parsed.smsLog)) parsed.smsLog = [];
              if (!Array.isArray(parsed.unlockedZones)) parsed.unlockedZones = ['Zone_JupiterCore', 'Zone_MidIsland'];
              if (!Array.isArray(parsed.leases)) parsed.leases = [];
              if (!parsed.mapView) parsed.mapView = { zoom: 1.0, panX: 0, panY: 0, camOrbitMode: false };
              if (!parsed.eventSchedule) parsed.eventSchedule = { autoScheduleEnabled: true, activeSlotIndex: 0 };
              if (!parsed.failoverDrill) parsed.failoverDrill = { active: false, phaseIndex: 0, phaseLabel: 'STANDBY', ticksInPhase: 0, lastDrillResult: 'READY' };
              if (!parsed.lastTelemetryPacket) {
                parsed.lastTelemetryPacket = {
                  source: 'LOCAL_SYNTH',
                  endpoint: '/api/v1/city/snapshot + /api/v1/world/events',
                  tick: parsed.tick || 0,
                  summary: 'Restored session telemetry snapshot'
                };
              }
              return parsed;
            }
          } catch (_err) {
            // Try mirror key
          }
        }
        return createInitialState();
      }

      function buildPortableBundle(state) {
        return {
          schema: 'qbc_v6_portable_state_bundle',
          version: BUNDLE_VERSION,
          simVersion: SIM_VERSION,
          entityId: ENTITY_ID,
          mode: MODE_TAG,
          settlementPolicy: SETTLEMENT_POLICY,
          settlementRemoved: SETTLEMENT_REMOVED,
          exportedAtTick: state.tick,
          state
        };
      }

      function applyPortableBundle(rawText) {
        const parsed = JSON.parse(rawText);
        const candidate = parsed && parsed.schema === 'qbc_v6_portable_state_bundle' && parsed.state
          ? parsed.state
          : parsed;
        if (!candidate || !Array.isArray(candidate.blueprints) || !Array.isArray(candidate.npcs)) {
          throw new Error('Invalid bundle payload.');
        }
        candidate.meta = Object.assign({
          project: 'Quebec World V6 — Jupiter Complete',
          version: SIM_VERSION,
          entityId: ENTITY_ID,
          jurisdiction: 'South Africa',
          mode: MODE_TAG,
          settlementPolicy: SETTLEMENT_POLICY,
          settlementRemoved: SETTLEMENT_REMOVED,
          vatRatePct: VAT_RATE_PCT
        }, candidate.meta || {});
        candidate.meta.settlementPolicy = SETTLEMENT_POLICY;
        candidate.meta.settlementRemoved = SETTLEMENT_REMOVED;
        return candidate;
      }

      // =========================================================================
      // 5. SIMULATION, ROUTE DISPATCH, EVENT SCHEDULE, FAILOVER DRILL & VITALS
      // =========================================================================
      let state = loadDualStorage();

      function dispatchCorridorProfile(corridorKey, rerouteAll49) {
        const prof = CORRIDOR_PROFILES[corridorKey] || CORRIDOR_PROFILES.LAND_ROADS_BRIDGES;
        const selBp = state.blueprints.find((b) => b.id === state.selectedBpId)
          || state.blueprints.find((b) => b.id === prof.defaultTargetId)
          || state.blueprints[0];

        const targets = rerouteAll49
          ? state.npcs
          : state.npcs.filter((n) => {
              if (corridorKey === 'MARITIME_BAY_SEA') return n.sector === 'MARITIME_PORT' || n.vehicleType === 'SEA';
              if (corridorKey === 'AVIATION_AIRWAY') return n.sector === 'AVIATION_HUB' || n.vehicleType === 'AIR';
              if (corridorKey === 'BEACHFRONT_CORRIDOR') return n.sector === 'BEACHFRONT_ENT' || n.targetId === 'ENT-BEACH-01' || n.targetId === 'ENT-BEACH-02';
              return n.sector === 'GRID_COMPUTE' || n.sector === 'FACTIONS_CORRIDORS' || n.vehicleType === 'TRK' || n.vehicleType === 'CYC';
            });

        const list = targets.length > 0 ? targets : state.npcs.slice(0, 6);
        for (let i = 0; i < list.length; i++) {
          const npc = list[i];
          const seq = parseInt(npc.id.replace(/\D+/g, ''), 10) || (i + 1);
          const poolCode = rerouteAll49 ? prof.defaultPool : (npc.vehicleType || prof.defaultPool);
          const veh = buildVehicleForCrew(seq, poolCode);
          const destBp = rerouteAll49 && selBp ? selBp : (state.blueprints.find((b) => b.id === npc.targetId) || selBp);
          npc.vehicleId = veh.vehicleId;
          npc.vehicleType = veh.vehicleType;
          npc.transportMode = veh.transportMode;
          npc.transportLabel = veh.transportLabel;
          npc.callsign = veh.callsign;
          npc.targetId = destBp ? destBp.id : prof.defaultTargetId;
          npc.routeCorridor = `${prof.corridorText}->${npc.targetId}`;
          npc.etaTicks = Math.max(1, prof.etaTicks + (i % 2));
          npc.cargoLoad = prof.loadLabel;
          npc.vehicleStatus = 'ROUTE_DISPATCHED';
          npc.action = `ROUTE ${veh.vehicleId}->${npc.targetId}`;
        }

        state.resources.lastDispatchRoute = `${prof.corridorText} (${list.length} VEH)`;
        appendAudit(
          state,
          'ROUTE_DISPATCH',
          `Dispatched ${list.length} NPC vehicles on ${prof.label} -> ${state.resources.lastDispatchRoute}`
        );
        saveDualStorage(state);
        renderAll();
      }

      function applyActiveEventSlot(st, slotIndex, logChange) {
        const safeIdx = ((slotIndex % ENTERTAINMENT_SCHEDULE_SLOTS.length) + ENTERTAINMENT_SCHEDULE_SLOTS.length) % ENTERTAINMENT_SCHEDULE_SLOTS.length;
        st.eventSchedule.activeSlotIndex = safeIdx;
        const slot = ENTERTAINMENT_SCHEDULE_SLOTS[safeIdx];

        for (const beachId of ['ENT-BEACH-01', 'ENT-BEACH-02']) {
          const bp = st.blueprints.find((b) => b.id === beachId);
          if (!bp) continue;
          bp.lightsOn = true;
          bp.room.smartTvOn = true;
          bp.room.smartTvChannel = `${slot.venue} · ${slot.tvChannel}`;
          bp.billboardText = slot.billboardHeadline;
        }

        if (logChange) {
          appendAudit(st, 'EVENT_SLOT', `${slot.id} (${slot.venue}) live: "${slot.title}" [${slot.windowLabel}]`);
        }
      }

      function setFailoverDrillPhase(st, phaseIndex, logChange) {
        const safeIdx = Math.max(0, Math.min(FAILOVER_DRILL_PHASES.length - 1, phaseIndex));
        const label = FAILOVER_DRILL_PHASES[safeIdx];
        st.failoverDrill.phaseIndex = safeIdx;
        st.failoverDrill.phaseLabel = label;
        st.failoverDrill.ticksInPhase = 0;

        if (label === 'STANDBY' || label === 'AUTO_RESTORED') {
          st.failoverDrill.active = (label === 'AUTO_RESTORED');
          if (label === 'AUTO_RESTORED') st.failoverDrill.lastDrillResult = 'PASS · HVDC+WATER RESTORED';
          for (const bp of st.blueprints) {
            if (bp.id === 'GS-MEGA-A' || bp.id === 'GS-MEGA-B' || bp.id === 'SC-JUPITER-01' || bp.category === 'ENTERTAINMENT') {
              bp.lightsOn = true;
              bp.room.smartTvOn = true;
            }
          }
        } else if (label === 'BUS_TRIP_SIMULATED') {
          st.failoverDrill.active = true;
          const megaA = st.blueprints.find((b) => b.id === 'GS-MEGA-A');
          if (megaA) megaA.lightsOn = false;
        } else if (label === 'HVDC_CRYO_FAILOVER') {
          st.failoverDrill.active = true;
          const sc = st.blueprints.find((b) => b.id === 'SC-JUPITER-01');
          if (sc) sc.room.laptopNote = 'FAILOVER DRILL: HVDC reserve (GS-MEGA-B) sustaining cryo cluster.';
        } else if (label === 'WATER_LOOP_ISOLATED') {
          st.failoverDrill.active = true;
          for (const beachId of ['ENT-BEACH-01', 'ENT-BEACH-02']) {
            const b = st.blueprints.find((item) => item.id === beachId);
            if (b) b.room.laptopNote = 'FAILOVER DRILL: Beach water loop isolated & pressure-balanced.';
          }
        }

        if (logChange) {
          appendAudit(st, 'FAILOVER_DRILL', `Drill phase -> ${label} across GS-MEGA-A/B, SC-JUPITER-01 & ENT-BEACH-01/02`);
        }
      }

      function tickEventScheduleAndFailover(st) {
        if (!st.eventSchedule) st.eventSchedule = { autoScheduleEnabled: true, activeSlotIndex: 0 };
        if (!st.failoverDrill) st.failoverDrill = { active: false, phaseIndex: 0, phaseLabel: 'STANDBY', ticksInPhase: 0, lastDrillResult: 'READY' };

        if (st.eventSchedule.autoScheduleEnabled && st.tick > 0 && st.tick % 6 === 0) {
          applyActiveEventSlot(st, st.eventSchedule.activeSlotIndex + 1, true);
        }

        if (st.failoverDrill.active && st.failoverDrill.phaseLabel !== 'AUTO_RESTORED') {
          st.failoverDrill.ticksInPhase += 1;
          if (st.failoverDrill.ticksInPhase >= 2) {
            const nextIdx = st.failoverDrill.phaseIndex + 1;
            if (nextIdx < FAILOVER_DRILL_PHASES.length) {
              setFailoverDrillPhase(st, nextIdx, true);
            } else {
              st.failoverDrill.active = false;
            }
          }
        }
      }

      function computeResourceCaps(st) {
        let woodCap = st.resources.baseWoodCap;
        let stoneCap = st.resources.baseStoneCap;
        for (const bp of st.blueprints) {
          if (bp.exteriorProgress >= 0.35) {
            woodCap += (bp.bonusWoodCap || 0);
            stoneCap += (bp.bonusStoneCap || 0);
          }
        }
        return { woodCap, stoneCap };
      }

      function computeTelemetry(st) {
        let totalPowerMW = 0;
        let totalLoadMW = 0;
        let reserveMWh = 120;
        let computeTflops = 0;
        let waterConnectedCount = 0;

        const drillPhase = st.failoverDrill ? st.failoverDrill.phaseLabel : 'STANDBY';
        const busTripScale = drillPhase === 'BUS_TRIP_SIMULATED' ? 0.55 : 1.0;
        const hvdcBoostMW = (drillPhase === 'BUS_TRIP_SIMULATED' || drillPhase === 'HVDC_CRYO_FAILOVER') ? 140 : 0;

        for (const bp of st.blueprints) {
          const extRatio = Math.max(0, Math.min(1, bp.exteriorProgress));
          const doneCount = bp.interiorTasks.filter((t) => t.done).length;
          const taskRatio = bp.interiorTasks.length > 0 ? doneCount / bp.interiorTasks.length : 1;
          const activeFactor = bp.exteriorCompleted ? (0.65 + 0.35 * taskRatio) : (extRatio * 0.45);

          totalLoadMW += Math.round((bp.powerDrawMW || 20) * (0.4 + 0.6 * extRatio));
          if (bp.powerOutputMW > 0) {
            const nodeScale = bp.id === 'GS-MEGA-A' ? busTripScale : 1.0;
            totalPowerMW += Math.round(bp.powerOutputMW * activeFactor * nodeScale);
          }
          if (bp.reserveBonusMWh > 0) reserveMWh += Math.round(bp.reserveBonusMWh * activeFactor);
          if (bp.computeBonusTflops > 0) {
            const ratio = totalLoadMW > 0 ? Math.min(1.25, totalPowerMW / totalLoadMW) : 1;
            computeTflops += Math.round(bp.computeBonusTflops * activeFactor * Math.max(0.25, ratio));
          }
          if (bp.exteriorProgress >= 0.35) waterConnectedCount += 1;
        }

        totalPowerMW += hvdcBoostMW;
        const gridRatio = totalLoadMW > 0 ? totalPowerMW / totalLoadMW : 1;
        let gridStabilityPct = Math.max(15, Math.min(100, Math.round(gridRatio * 88 + Math.min(12, reserveMWh / 80))));
        let waterPressurePct = Math.round((waterConnectedCount / Math.max(1, st.blueprints.length)) * 100);
        if (drillPhase === 'WATER_LOOP_ISOLATED') {
          waterPressurePct = Math.max(40, waterPressurePct - 18);
        }
        const wifiMeshPct = Math.min(100, Math.round(gridStabilityPct * 0.65 + (computeTflops > 0 ? 35 : 15)));
        const caps = computeResourceCaps(st);

        let swimmers = 0;
        for (const u of st.users || []) {
          if (u.activity === 'SWIM') swimmers += 1;
        }
        for (const n of st.npcs || []) {
          if (n.action === 'SWIM') swimmers += 1;
        }

        return {
          totalPowerMW, totalLoadMW, reserveMWh, computeTflops,
          gridStabilityPct, waterPressurePct, wifiMeshPct,
          woodCap: caps.woodCap, stoneCap: caps.stoneCap, swimmers
        };
      }

      function applyCharacterAction(actor, actionType, st, waterReady, gridReady) {
        if (!actor) return;
        if (actionType === 'DRINK') {
          if (!waterReady) {
            actor.activity = 'WATER_WAIT';
            return;
          }
          actor.action = 'DRINK';
          actor.activity = 'DRINK';
          actor.hydration = Math.min(100, (actor.hydration ?? 80) + 18);
          actor.stamina = Math.min(100, (actor.stamina ?? 80) + 3);
          st.resources.waterLitersUsed = (st.resources.waterLitersUsed || 0) + 2;
        } else if (actionType === 'SHOWER') {
          if (!waterReady) {
            actor.activity = 'WATER_WAIT';
            return;
          }
          actor.action = 'SHOWER';
          actor.activity = 'SHOWER';
          actor.hygiene = Math.min(100, (actor.hygiene ?? 80) + 20);
          actor.stamina = Math.min(100, (actor.stamina ?? 80) + 5);
          st.resources.waterLitersUsed = (st.resources.waterLitersUsed || 0) + 18;
        } else if (actionType === 'SWIM') {
          actor.action = 'SWIM';
          actor.activity = 'SWIM';
          actor.stamina = Math.min(100, (actor.stamina ?? 80) + 18);
          actor.hygiene = Math.min(100, (actor.hygiene ?? 80) + 8);
          actor.x = 40;
          actor.z = (actor.id === 'USR-02' || actor.id.endsWith('4') || actor.id.endsWith('9')) ? 16 : -14;
        } else if (actionType === 'EAT') {
          if (!gridReady || !waterReady) {
            actor.activity = 'FOOD_WAIT';
            return;
          }
          actor.action = 'EAT';
          actor.activity = 'EAT';
          actor.nutrition = Math.min(100, (actor.nutrition ?? 80) + 20);
          actor.hydration = Math.min(100, (actor.hydration ?? 80) + 6);
          actor.stamina = Math.min(100, (actor.stamina ?? 80) + 8);
          st.resources.waterLitersUsed = (st.resources.waterLitersUsed || 0) + 4;
          actor.x = 34;
          actor.z = 14;
        }
      }

      function tickAllVitals(st, tel) {
        const waterReady = tel.waterPressurePct >= 35;
        const gridReady = tel.gridStabilityPct >= 35;

        for (const u of st.users || []) {
          u.hydration = Math.max(0, (u.hydration ?? 85) - 1.0);
          u.hygiene = Math.max(0, (u.hygiene ?? 85) - 0.8);
          u.nutrition = Math.max(0, (u.nutrition ?? 85) - 0.9);
          u.stamina = Math.max(0, (u.stamina ?? 85) - 1.0);

          if (u.hydration < 32 && waterReady) applyCharacterAction(u, 'DRINK', st, waterReady, gridReady);
          else if (u.nutrition < 32 && gridReady && waterReady) applyCharacterAction(u, 'EAT', st, waterReady, gridReady);
          else if (u.hygiene < 32 && waterReady) applyCharacterAction(u, 'SHOWER', st, waterReady, gridReady);
          else if (u.stamina < 32) applyCharacterAction(u, 'SWIM', st, waterReady, gridReady);
          else if (u.hydration >= 92 && u.activity === 'DRINK') u.activity = 'ACTIVE_OPS';
          else if (u.hygiene >= 92 && u.activity === 'SHOWER') u.activity = 'ACTIVE_OPS';
          else if (u.stamina >= 92 && u.activity === 'SWIM') u.activity = 'ACTIVE_OPS';
          else if (u.nutrition >= 92 && u.activity === 'EAT') u.activity = 'ACTIVE_OPS';
        }

        for (const npc of st.npcs || []) {
          npc.hydration = Math.max(0, (npc.hydration ?? 80) - 1.3);
          npc.hygiene = Math.max(0, (npc.hygiene ?? 80) - 1.0);
          npc.nutrition = Math.max(0, (npc.nutrition ?? 80) - 1.1);
          npc.stamina = Math.max(0, (npc.stamina ?? 80) - 1.2);

          if (npc.hydration < 35 && waterReady) {
            applyCharacterAction(npc, 'DRINK', st, waterReady, gridReady);
          } else if (npc.nutrition < 35 && gridReady && waterReady) {
            applyCharacterAction(npc, 'EAT', st, waterReady, gridReady);
          } else if (npc.hygiene < 35 && waterReady) {
            applyCharacterAction(npc, 'SHOWER', st, waterReady, gridReady);
          } else if (npc.stamina < 35) {
            applyCharacterAction(npc, 'SWIM', st, waterReady, gridReady);
          } else if (
            (npc.action === 'DRINK' && npc.hydration >= 90) ||
            (npc.action === 'SHOWER' && npc.hygiene >= 90) ||
            (npc.action === 'SWIM' && npc.stamina >= 90) ||
            (npc.action === 'EAT' && npc.nutrition >= 90)
          ) {
            npc.action = `HAUL_${npc.vehicleType || 'TRK'}`;
          }
        }
      }

      function enqueueInteriorTasksIfReady(st, bp) {
        if (!bp.exteriorCompleted) return;
        for (const task of bp.interiorTasks) {
          if (!task.done && !task.queued) {
            task.queued = true;
            appendAudit(st, 'INT_QUEUE', `${bp.id} queued "${task.name}"`);
          }
        }
      }

      function syncBlueprintProgress(st, bp, dt) {
        const woodRatio = bp.woodRequired > 0 ? Math.min(1, bp.woodDelivered / bp.woodRequired) : 1;
        const stoneRatio = bp.stoneRequired > 0 ? Math.min(1, bp.stoneDelivered / bp.stoneRequired) : 1;
        const materialsReady = bp.woodDelivered >= bp.woodRequired && bp.stoneDelivered >= bp.stoneRequired;
        const materialCap = materialsReady ? 1.0 : 0.35;
        const target = Math.min(materialCap, Math.min(woodRatio, stoneRatio) + 0.25);

        if (!bp.exteriorCompleted) {
          if (bp.exteriorProgress < target) {
            bp.exteriorProgress = Math.min(target, bp.exteriorProgress + 0.05 * dt);
          }
          if (materialsReady && bp.exteriorProgress >= 0.999) {
            bp.exteriorProgress = 1.0;
            bp.exteriorCompleted = true;
            if (bp.unlocksZoneId && !st.unlockedZones.includes(bp.unlocksZoneId)) {
              st.unlockedZones.push(bp.unlocksZoneId);
            }
            enqueueInteriorTasksIfReady(st, bp);
            appendAudit(st, 'EXT_DONE', `${bp.id} exterior complete`);
          }
        } else {
          enqueueInteriorTasksIfReady(st, bp);
          const pending = bp.interiorTasks.filter((t) => !t.done).sort((a, b) => b.priority - a.priority);
          if (pending.length > 0) {
            const top = pending[0];
            top._prog = (top._prog || 0) + 0.16 * dt;
            if (top._prog >= 1) {
              top._prog = 1;
              top.done = true;
              top.queued = false;
              bp.room.laptopNote = `${top.name} online · Grid + Water + Wi-Fi linked.`;
              appendAudit(st, 'INT_DONE', `${bp.id} completed "${top.name}"`);
            }
          }
        }
      }

      function pickPriorityBlueprint(st) {
        const candidates = st.blueprints
          .filter((b) => !b.exteriorCompleted || b.interiorTasks.some((t) => !t.done))
          .sort((a, b) => b.basePriority - a.basePriority);
        return candidates[0] || st.blueprints[0];
      }

      function selectDispatchRouteForBlueprint(st, bp) {
        if (!bp) return 'DEPOT->CORE';
        if (bp.category === 'ENTERTAINMENT' || bp.x > 16) {
          const bridge = st.blueprints.find((b) => b.id === 'BR-01' || b.id === 'BR-02');
          const bridgeReady = bridge && bridge.exteriorProgress >= 0.35;
          return bridgeReady
            ? `PORT(PT-01)->${bridge.id}->BEACH(${bp.id})`
            : `AIR(AP-01)->SHORE->BEACH(${bp.id})`;
        }
        if (bp.category === 'MARITIME_AIR') return `BOAT_BAY(BB-01/02)->${bp.id}`;
        if (bp.category === 'BACKBONE') return `PORT(PT-01)->RD-01->${bp.id}`;
        return `DEPOT->RD-02/BR-04->${bp.id}`;
      }

      function runAutomatedDepotAndDispatch(st, caps) {
        if (!st.resources.autoDepotEnabled) return;
        const portActive = st.blueprints.some((b) => b.id === 'PT-01' && b.exteriorProgress >= 0.35);
        const airActive = st.blueprints.some((b) => b.id === 'AP-01' && b.exteriorProgress >= 0.35);
        st.resources.wood = Math.min(caps.woodCap, st.resources.wood + 6 + (portActive ? 3 : 0) + (airActive ? 2 : 0));
        st.resources.stone = Math.min(caps.stoneCap, st.resources.stone + 8 + (portActive ? 4 : 0) + (airActive ? 2 : 0));

        const targetBp = pickPriorityBlueprint(st);
        st.resources.lastDispatchRoute = selectDispatchRouteForBlueprint(st, targetBp);

        if (targetBp && st.tick % 2 === 0) {
          if (targetBp.woodDelivered < targetBp.woodRequired && st.resources.wood > 0) {
            const wTake = Math.min(2, targetBp.woodRequired - targetBp.woodDelivered, st.resources.wood);
            st.resources.wood -= wTake;
            targetBp.woodDelivered += wTake;
          }
          if (targetBp.stoneDelivered < targetBp.stoneRequired && st.resources.stone > 0) {
            const sTake = Math.min(3, targetBp.stoneRequired - targetBp.stoneDelivered, st.resources.stone);
            st.resources.stone -= sTake;
            targetBp.stoneDelivered += sTake;
          }
        }
      }

      function stepSimulation(steps = 1) {
        const caps = computeResourceCaps(state);
        for (let s = 0; s < steps; s++) {
          state.tick += 1;
          tickEventScheduleAndFailover(state);
          runAutomatedDepotAndDispatch(state, caps);
          if (state.tick % 3 === 0) {
            state.resources.wood = Math.min(caps.woodCap, state.resources.wood + 6);
            state.resources.stone = Math.min(caps.stoneCap, state.resources.stone + 8);
          }

          const tel = computeTelemetry(state);
          tickAllVitals(state, tel);

          for (const npc of state.npcs) {
            if (npc.action === 'DRINK' || npc.action === 'SHOWER' || npc.action === 'SWIM' || npc.action === 'EAT') {
              npc.vehicleStatus = 'PARKED_VITALS';
              continue;
            }
            npc.vehicleStatus = 'ACTIVE_TRANSIT';

            let bp = state.blueprints.find((b) => b.id === npc.targetId);
            if (!bp || (bp.exteriorCompleted && bp.interiorTasks.every((t) => t.done))) {
              bp = pickPriorityBlueprint(state);
              if (bp) npc.targetId = bp.id;
            }
            if (!bp) continue;
            if (!npc.routeCorridor || npc.routeCorridor.includes('->') === false) {
              npc.routeCorridor = buildRouteCorridor(bp, npc.transportMode);
            }

            const orbitAngle = (state.tick * 0.45) + (npc.id.charCodeAt(npc.id.length - 1) * 1.1);
            const workAnchorX = bp.x + Math.cos(orbitAngle) * Math.min(2.6, bp.w * 0.35 + 1.1);
            const workAnchorZ = bp.z + Math.sin(orbitAngle) * Math.min(2.6, bp.d * 0.35 + 1.1);
            const dx = workAnchorX - npc.x;
            const dz = workAnchorZ - npc.z;
            const dist = Math.hypot(dx, dz) || 1;
            const modeSpeed = npc.transportMode === 'AIR_CRAFT' ? 4.4 : (npc.transportMode === 'SEA_VESSEL' ? 3.8 : 3.2);
            npc.etaTicks = Math.max(0, Math.ceil(dist / Math.max(1, modeSpeed)));

            if (dist > 1.35) {
              npc.x += (dx / dist) * Math.min(modeSpeed, dist);
              npc.z += (dz / dist) * Math.min(modeSpeed, dist);
              npc.action = `${npc.vehicleId}->${bp.id}`;
            } else if (bp.woodDelivered < bp.woodRequired && state.resources.wood > 0) {
              const take = Math.min(5, bp.woodRequired - bp.woodDelivered, state.resources.wood);
              state.resources.wood -= take;
              bp.woodDelivered += take;
              npc.action = `HAUL_W ${bp.id}(+${take})`;
            } else if (bp.stoneDelivered < bp.stoneRequired && state.resources.stone > 0) {
              const take = Math.min(6, bp.stoneRequired - bp.stoneDelivered, state.resources.stone);
              state.resources.stone -= take;
              bp.stoneDelivered += take;
              npc.action = `HAUL_S ${bp.id}(+${take})`;
            } else if (!bp.exteriorCompleted) {
              const cap = (bp.woodDelivered >= bp.woodRequired && bp.stoneDelivered >= bp.stoneRequired) ? 1.0 : 0.35;
              if (bp.exteriorProgress < cap) {
                bp.exteriorProgress = Math.min(cap, bp.exteriorProgress + 0.05);
              }
              npc.action = cap < 1.0 ? `GATE35% ${bp.id}` : `BUILD ${bp.id}`;
            } else {
              const nextTask = bp.interiorTasks.find((t) => !t.done);
              if (nextTask) {
                nextTask.queued = true;
                nextTask._prog = (nextTask._prog || 0) + 0.18;
                npc.action = `FIT ${bp.id}`;
                if (nextTask._prog >= 1) {
                  nextTask._prog = 1;
                  nextTask.done = true;
                  nextTask.queued = false;
                  appendAudit(state, 'INT_DONE', `${bp.id} "${nextTask.name}" done by ${npc.id} [${npc.vehicleId}]`);
                }
              } else {
                npc.action = `READY ${bp.id}`;
              }
            }
          }

          for (const bp of state.blueprints) {
            syncBlueprintProgress(state, bp, 1.0);
          }
        }

        const postTel = computeTelemetry(state);
        state.lastTelemetryPacket = {
          source: state.gatewayStatus.includes('ONLINE') ? ':8787+LOCAL' : 'LOCAL_SYNTH',
          endpoint: '/api/v1/city/snapshot + /api/v1/world/events + /api/v1/world/stream',
          tick: state.tick,
          summary: `Grid ${postTel.totalPowerMW}/${postTel.totalLoadMW}MW (${postTel.gridStabilityPct}%) · SC ${postTel.computeTflops}TF · Water ${postTel.waterPressurePct}% · ${state.npcs.length} Crews`
        };

        saveDualStorage(state);
        renderAll();
      }

      // =========================================================================
      // 6. :8787 GATEWAY PROBE + SSE STREAM & LIVE JUPITER MAP
      // =========================================================================
      let activeEventSource = null;

      function connectGatewayStream() {
        if (typeof EventSource === 'undefined') {
          state.sseStatus = 'SSE LOCAL_FALLBACK';
          return;
        }
        try {
          if (activeEventSource) {
            activeEventSource.close();
            activeEventSource = null;
          }
          const es = new EventSource(`${GATEWAY_BASE}/api/v1/world/stream`);
          activeEventSource = es;
          state.sseStatus = 'SSE CONNECTING';

          es.onopen = () => {
            state.sseStatus = 'SSE STREAMING';
            state.gatewayStatus = ':8787 ONLINE';
            appendAudit(state, 'SSE_OPEN', 'Connected to :8787 /api/v1/world/stream');
            renderHeaderOnly();
          };

          es.onmessage = (evt) => {
            try {
              const data = JSON.parse(evt.data);
              if (data && typeof data.grantWood === 'number') {
                state.resources.wood = Math.min(computeResourceCaps(state).woodCap, state.resources.wood + data.grantWood);
              }
              if (data && typeof data.grantStone === 'number') {
                state.resources.stone = Math.min(computeResourceCaps(state).stoneCap, state.resources.stone + data.grantStone);
              }
              state.lastTelemetryPacket = {
                source: ':8787 SSE',
                endpoint: '/api/v1/world/stream',
                tick: state.tick,
                summary: JSON.stringify(data).slice(0, 90)
              };
              appendAudit(state, 'SSE_EVENT', `Received stream packet @ T+${state.tick}`);
              saveDualStorage(state);
              renderAll();
            } catch (_parseErr) {
              // Ignore non-JSON heartbeat payloads
            }
          };

          es.onerror = () => {
            state.sseStatus = 'SSE LOCAL_FALLBACK';
            es.close();
            if (activeEventSource === es) activeEventSource = null;
            renderHeaderOnly();
          };
        } catch (_err) {
          state.sseStatus = 'SSE LOCAL_FALLBACK';
        }
      }

      function simulateLocalSseTelemetryPacket() {
        const caps = computeResourceCaps(state);
        state.resources.wood = Math.min(caps.woodCap, state.resources.wood + 12);
        state.resources.stone = Math.min(caps.stoneCap, state.resources.stone + 15);
        const tel = computeTelemetry(state);
        state.lastTelemetryPacket = {
          source: 'SSE_SIM_TEST',
          endpoint: '/api/v1/world/stream (simulated)',
          tick: state.tick,
          summary: `+12W/+15S injected · Grid ${tel.gridStabilityPct}% · SC ${tel.computeTflops}TF · Water ${tel.waterPressurePct}%`
        };
        state.mapLastEvent = `SSE_TEST @ T+${state.tick}`;
        appendAudit(state, 'JUPITER_MAP', `Simulated SSE telemetry packet (+12W/+15S) @ T+${state.tick}`);
        saveDualStorage(state);
        renderAll();
      }

      function syncSynthesizedJupiterMap(logAudit = true) {
        const tel = computeTelemetry(state);
        state.mapFeedStatus = 'SYNTH_LIVE';
        state.mapLastEvent = `GRID ${tel.totalPowerMW}MW · WATER ${tel.waterPressurePct}% · SC ${tel.computeTflops}TF · ${state.npcs.length} CREWS`;
        state.lastTelemetryPacket = {
          source: 'LOCAL_SYNTH',
          endpoint: '/api/v1/city/snapshot + /api/v1/world/events',
          tick: state.tick,
          summary: state.mapLastEvent
        };
        if (logAudit) {
          appendAudit(state, 'JUPITER_MAP', `Synthesized live Jupiter map telemetry @ T+${state.tick} (${state.mapLastEvent})`);
          saveDualStorage(state);
        }
        renderLiveJupiterMapCanvas();
        renderHeaderOnly();
      }

      async function syncLiveJupiterMapFeed(logAudit = true) {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 1400);
        try {
          const [snapRes, evtRes] = await Promise.all([
            fetch(`${GATEWAY_BASE}/api/v1/city/snapshot`, { method: 'GET', signal: ctrl.signal }),
            fetch(`${GATEWAY_BASE}/api/v1/world/events`, { method: 'GET', signal: ctrl.signal })
          ]);
          clearTimeout(timer);
          if (snapRes.ok) {
            const snapJson = await snapRes.json().catch(() => null);
            const evtJson = evtRes.ok ? await evtRes.json().catch(() => null) : null;
            if (snapJson && typeof snapJson.wood === 'number') {
              state.resources.wood = Math.min(computeResourceCaps(state).woodCap, snapJson.wood);
            }
            if (snapJson && typeof snapJson.stone === 'number') {
              state.resources.stone = Math.min(computeResourceCaps(state).stoneCap, snapJson.stone);
            }
            state.mapFeedStatus = ':8787 SNAP+EVT';
            const latestEvt = evtJson && Array.isArray(evtJson.events) && evtJson.events.length > 0
              ? String(evtJson.events[0].type || evtJson.events[0].tag || 'EVENT')
              : 'SNAPSHOT_SYNC';
            state.mapLastEvent = `${latestEvt} @ T+${state.tick}`;
            state.lastTelemetryPacket = {
              source: ':8787 GATEWAY',
              endpoint: '/api/v1/city/snapshot + /api/v1/world/events',
              tick: state.tick,
              summary: `${latestEvt} · W:${state.resources.wood} S:${state.resources.stone}`
            };
            if (logAudit) {
              appendAudit(state, 'JUPITER_MAP', `Synced :8787 snapshot & events (${state.mapLastEvent})`);
              saveDualStorage(state);
            }
            renderLiveJupiterMapCanvas();
            renderHeaderOnly();
            return;
          }
        } catch (_err) {
          clearTimeout(timer);
        }
        syncSynthesizedJupiterMap(logAudit);
      }

      async function probeGateway8787() {
        state.gatewayStatus = ':8787 PROBING';
        renderHeaderOnly();
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 1400);
        try {
          const res = await fetch(`${GATEWAY_BASE}/api/v1/world/health`, { method: 'GET', signal: ctrl.signal });
          clearTimeout(timer);
          state.gatewayStatus = res.ok ? ':8787 ONLINE' : ':8787 LOCAL_FALLBACK';
          if (res.ok) {
            appendAudit(state, 'GATEWAY', 'Connected to :8787 /api/v1/world/health');
            connectGatewayStream();
            await syncLiveJupiterMapFeed(false);
          } else {
            state.sseStatus = 'SSE LOCAL_FALLBACK';
            syncSynthesizedJupiterMap(false);
          }
        } catch (_err) {
          clearTimeout(timer);
          state.gatewayStatus = ':8787 LOCAL_FALLBACK';
          state.sseStatus = 'SSE LOCAL_FALLBACK';
          syncSynthesizedJupiterMap(false);
        }
        renderHeaderOnly();
      }

      // =========================================================================
      // 7. 3D THREE.JS SCENE + MOBILE 3D PIP + LIVE MAP + 2D FALLBACK
      // =========================================================================
      const viewportEl = document.getElementById('viewport');
      const canvas2d = document.createElement('canvas');
      canvas2d.className = 'render-layer';
      viewportEl.appendChild(canvas2d);
      const ctx2d = canvas2d.getContext('2d');

      const pipViewportEl = document.getElementById('mobile-pip-viewport');
      const pipCanvas2d = document.createElement('canvas');
      pipCanvas2d.className = 'render-layer';
      pipViewportEl.appendChild(pipCanvas2d);
      const pipCtx2d = pipCanvas2d.getContext('2d');

      const liveMapCanvas = document.getElementById('jupiter-live-map-canvas');
      const liveMapCtx = liveMapCanvas.getContext('2d');

      let useThree = false;
      let threeScene = null;
      let threeCamera = null;
      let threeRenderer = null;
      let pipCamera = null;
      let pipRenderer = null;
      let cloudGroup = null;
      const bpMeshes = new Map();
      const bpSpireMeshes = new Map();
      const npcMeshes = new Map();
      const npcBeacons = new Map();
      let camAngle = 0.72;
      let camRadius = 92;
      let camHeight = 54;
      let camTarget = { x: 0, y: 3, z: 0 };

      let pipAngle = 0.55;
      let pipRadius = 64;
      let pipHeight = 44;
      let pipTarget = { x: 0, y: 2, z: 0 };

      function fallbackTo2dRenderers(reason) {
        useThree = false;
        if (threeRenderer && threeRenderer.domElement && threeRenderer.domElement.parentNode) {
          threeRenderer.domElement.remove();
        }
        if (pipRenderer && pipRenderer.domElement && pipRenderer.domElement.parentNode) {
          pipRenderer.domElement.remove();
        }
        threeRenderer = null;
        pipRenderer = null;
        canvas2d.style.display = 'block';
        pipCanvas2d.style.display = 'block';
        if (reason) {
          appendAudit(state, 'RENDER_FALLBACK', `Switched to 2D live map & crew renderer (${reason})`);
        }
      }

      function snapCameraToSelectedBlueprint() {
        const sel = state.blueprints.find((b) => b.id === state.selectedBpId) || state.blueprints[0];
        if (!sel) return;
        camTarget = { x: sel.x, y: sel.h * 0.45, z: sel.z };
        pipTarget = { x: sel.x, y: sel.h * 0.4, z: sel.z };
        camRadius = 46;
        camHeight = Math.max(24, sel.h * 2.2 + 12);
        pipRadius = 38;
        pipHeight = Math.max(20, sel.h * 1.8 + 10);
        if (state.mapView) {
          state.mapView.zoom = Math.max(1.5, state.mapView.zoom || 1.0);
          state.mapView.panX = -sel.x;
          state.mapView.panY = -sel.z;
        }
      }

      function snapCameraToOverview() {
        camTarget = { x: 0, y: 3, z: 0 };
        pipTarget = { x: 0, y: 2, z: 0 };
        camRadius = 92;
        camHeight = 54;
        pipRadius = 64;
        pipHeight = 44;
        if (state.mapView) {
          state.mapView.zoom = 1.0;
          state.mapView.panX = 0;
          state.mapView.panY = 0;
        }
      }

      function setLiveMapZoom(newZoom, logChange = false) {
        if (!state.mapView) state.mapView = { zoom: 1.0, panX: 0, panY: 0, camOrbitMode: false };
        state.mapView.zoom = Math.max(0.65, Math.min(4.0, Number(newZoom.toFixed(2))));
        if (logChange) {
          appendAudit(state, 'JUPITER_MAP_ZOOM', `Live map zoom set to ${state.mapView.zoom.toFixed(1)}x`);
          saveDualStorage(state);
        }
        renderLiveJupiterMapCanvas();
      }

      function selectBlueprintByWorldCoords(wx, wz) {
        let bestBp = null;
        let bestDist = Infinity;
        for (const bp of state.blueprints) {
          const halfW = Math.max(2.4, bp.w * 0.65);
          const halfD = Math.max(2.4, bp.d * 0.65);
          const dx = Math.abs(wx - bp.x);
          const dz = Math.abs(wz - bp.z);
          if (dx <= halfW && dz <= halfD) {
            const d = Math.hypot(wx - bp.x, wz - bp.z);
            if (d < bestDist) {
              bestDist = d;
              bestBp = bp;
            }
          } else {
            const d = Math.hypot(wx - bp.x, wz - bp.z);
            if (d < 4.5 && d < bestDist) {
              bestDist = d;
              bestBp = bp;
            }
          }
        }
        if (bestBp) {
          state.selectedBpId = bestBp.id;
          pipTarget = { x: bestBp.x, y: 2.0, z: bestBp.z };
          appendAudit(state, 'MOBILE_3D_PICK', `Tapped 3D node ${bestBp.id}`);
          saveDualStorage(state);
          renderAll();
        }
      }

      function handleViewportTapSelect(clientX, clientY, targetEl, isPip) {
        const rect = targetEl.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
        const ny = -((clientY - rect.top) / rect.height) * 2 + 1;

        if (useThree && threeScene && (isPip ? pipCamera : threeCamera)) {
          const activeCam = isPip ? pipCamera : threeCamera;
          activeCam.updateMatrixWorld();
          const raycaster = new THREE.Raycaster();
          raycaster.setFromCamera(new THREE.Vector2(nx, ny), activeCam);
          const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
          const hitPt = new THREE.Vector3();
          if (raycaster.ray.intersectPlane(groundPlane, hitPt)) {
            selectBlueprintByWorldCoords(hitPt.x, hitPt.z);
          }
          return;
        }

        const scale = isPip ? (Math.min(rect.width, rect.height) / 112) : (Math.min(rect.width, rect.height) / 128);
        const cx = rect.width * 0.5;
        const cy = rect.height * 0.54;
        const wx = ((clientX - rect.left) - cx) / scale;
        const wz = ((clientY - rect.top) - cy) / scale;
        selectBlueprintByWorldCoords(wx, wz);
      }

      function initThreeIfAvailable() {
        if (!window.THREE || !window.WebGLRenderingContext) return;
        try {
          const testCanvas = document.createElement('canvas');
          const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
          if (!gl) return;

          threeScene = new THREE.Scene();
          threeScene.background = new THREE.Color(0x060b14);

          const w = viewportEl.clientWidth || window.innerWidth;
          const h = viewportEl.clientHeight || window.innerHeight;
          threeCamera = new THREE.PerspectiveCamera(48, w / h, 0.5, 450);
          threeCamera.position.set(
            camTarget.x + Math.cos(camAngle) * camRadius,
            camHeight,
            camTarget.z + Math.sin(camAngle) * camRadius
          );
          threeCamera.lookAt(camTarget.x, camTarget.y, camTarget.z);

          threeRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
          threeRenderer.setSize(w, h);
          threeRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
          threeRenderer.domElement.className = 'render-layer';
          threeRenderer.domElement.addEventListener('webglcontextlost', (ev) => {
            ev.preventDefault();
            fallbackTo2dRenderers('webglcontextlost');
          });
          viewportEl.insertBefore(threeRenderer.domElement, canvas2d);
          canvas2d.style.display = 'none';

          const pw = pipViewportEl.clientWidth || 340;
          const ph = pipViewportEl.clientHeight || 158;
          pipCamera = new THREE.PerspectiveCamera(50, pw / ph, 0.5, 450);
          pipCamera.position.set(
            pipTarget.x + Math.cos(pipAngle) * pipRadius,
            pipHeight,
            pipTarget.z + Math.sin(pipAngle) * pipRadius
          );
          pipCamera.lookAt(pipTarget.x, pipTarget.y, pipTarget.z);

          pipRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
          pipRenderer.setSize(pw, ph);
          pipRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
          pipRenderer.domElement.className = 'render-layer';
          pipRenderer.domElement.addEventListener('webglcontextlost', (ev) => {
            ev.preventDefault();
            fallbackTo2dRenderers('pip webglcontextlost');
          });
          pipViewportEl.insertBefore(pipRenderer.domElement, pipCanvas2d);
          pipCanvas2d.style.display = 'none';

          threeScene.add(new THREE.AmbientLight(0x8bb8ff, 0.95));
          const dirLight = new THREE.DirectionalLight(0xffffff, 1.3);
          dirLight.position.set(38, 64, 30);
          threeScene.add(dirLight);

          const seaMesh = new THREE.Mesh(
            new THREE.PlaneGeometry(240, 240),
            new THREE.MeshStandardMaterial({ color: 0x0b2942, roughness: 0.35 })
          );
          seaMesh.rotation.x = -Math.PI / 2;
          seaMesh.position.y = -0.5;
          threeScene.add(seaMesh);

          const midIsland = new THREE.Mesh(
            new THREE.CylinderGeometry(7.5, 9.2, 1.4, 24),
            new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.85 })
          );
          midIsland.position.set(5, 0.15, 18);
          threeScene.add(midIsland);

          const beachMesh = new THREE.Mesh(
            new THREE.BoxGeometry(14, 0.5, 56),
            new THREE.MeshStandardMaterial({ color: 0xc2a36b, roughness: 0.9 })
          );
          beachMesh.position.set(34, -0.15, 0);
          threeScene.add(beachMesh);

          const islandMesh = new THREE.Mesh(
            new THREE.BoxGeometry(74, 1.2, 48),
            new THREE.MeshStandardMaterial({ color: 0x162438, roughness: 0.8 })
          );
          islandMesh.position.set(-10, -0.2, -2);
          threeScene.add(islandMesh);

          cloudGroup = new THREE.Group();
          for (let c = 0; c < 6; c++) {
            const puff = new THREE.Mesh(
              new THREE.BoxGeometry(8, 0.7, 4),
              new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.22 })
            );
            puff.position.set(-28 + c * 14, 24 + (c % 2) * 2.5, -18 + (c % 3) * 12);
            cloudGroup.add(puff);
          }
          threeScene.add(cloudGroup);

          for (const bp of state.blueprints) {
            let color = 0x38bdf8;
            if (bp.category === 'BACKBONE') color = 0xf59e0b;
            if (bp.category === 'ENTERTAINMENT') color = 0xec4899;
            if (bp.category === 'MARITIME_AIR') color = 0x10b981;
            if (bp.category === 'ROAD_BRIDGE') color = 0x22d3ee;

            const plinth = new THREE.Mesh(
              new THREE.BoxGeometry(bp.w + 0.5, 0.35, bp.d + 0.5),
              new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 })
            );
            plinth.position.set(bp.x, 0.175, bp.z);
            threeScene.add(plinth);

            const mat = new THREE.MeshStandardMaterial({
              color,
              emissive: new THREE.Color(color),
              emissiveIntensity: 0.25,
              roughness: 0.35,
              metalness: 0.35,
              transparent: true,
              opacity: 0.88
            });
            const mesh = new THREE.Mesh(new THREE.BoxGeometry(bp.w, 1, bp.d), mat);
            mesh.position.set(bp.x, 0.35, bp.z);
            threeScene.add(mesh);
            bpMeshes.set(bp.id, mesh);

            const spire = new THREE.Mesh(
              new THREE.ConeGeometry(Math.max(0.45, Math.min(bp.w, bp.d) * 0.22), 2.4, 8),
              new THREE.MeshStandardMaterial({ color: 0xf8fafc, emissive: color, emissiveIntensity: 0.2 })
            );
            spire.position.set(bp.x, 1.2, bp.z);
            threeScene.add(spire);
            bpSpireMeshes.set(bp.id, spire);
          }

          for (const npc of state.npcs) {
            const poolCfg = VEHICLE_POOLS[npc.vehicleType] || VEHICLE_POOLS.VAN;
            const nMesh = new THREE.Mesh(
              new THREE.BoxGeometry(1.5, 1.4, 2.2),
              new THREE.MeshStandardMaterial({ color: poolCfg.color, emissive: poolCfg.color, emissiveIntensity: 0.32 })
            );
            nMesh.position.set(npc.x, 1.0, npc.z);
            threeScene.add(nMesh);
            npcMeshes.set(npc.id, nMesh);

            const beacon = new THREE.Mesh(
              new THREE.RingGeometry(1.0, 1.55, 16),
              new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide })
            );
            beacon.rotation.x = -Math.PI / 2;
            beacon.position.set(npc.x, 0.22, npc.z);
            threeScene.add(beacon);
            npcBeacons.set(npc.id, beacon);
          }

          useThree = true;
        } catch (_err) {
          useThree = false;
        }
      }

      function render2dSceneOverlay(targetCtx, width, height, scaleDivisor, showLabels) {
        targetCtx.clearRect(0, 0, width, height);
        targetCtx.fillStyle = '#071222';
        targetCtx.fillRect(0, 0, width, height);

        const cx = width * 0.5;
        const cy = height * 0.54;
        const scale = Math.min(width, height) / scaleDivisor;

        targetCtx.fillStyle = '#0d2c48';
        targetCtx.fillRect(0, 0, width, height);
        targetCtx.fillStyle = '#142236';
        targetCtx.fillRect(cx - 48 * scale, cy - 26 * scale, 74 * scale, 50 * scale);
        targetCtx.fillStyle = '#166534';
        targetCtx.beginPath();
        targetCtx.arc(cx + 5 * scale, cy + 18 * scale, 6.5 * scale, 0, Math.PI * 2);
        targetCtx.fill();
        targetCtx.fillStyle = '#9a7d4a';
        targetCtx.fillRect(cx + 28 * scale, cy - 28 * scale, 14 * scale, 56 * scale);

        const activeTargetIds = new Set((state.npcs || []).map((n) => n.targetId));

        for (const bp of state.blueprints) {
          const px = cx + bp.x * scale;
          const py = cy + bp.z * scale;
          const bw = bp.w * scale;
          const bd = bp.d * scale;
          const fullElev = bp.exteriorProgress * bp.h * 0.85 * scale;
          const isBeingWorked = activeTargetIds.has(bp.id);

          targetCtx.save();
          targetCtx.fillStyle = 'rgba(148, 163, 184, 0.16)';
          targetCtx.fillRect(px - bw / 2, py - bd / 2, bw, bd);
          targetCtx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
          targetCtx.lineWidth = 0.8;
          targetCtx.strokeRect(px - bw / 2, py - bd / 2, bw, bd);

          targetCtx.fillStyle = bp.category === 'ENTERTAINMENT'
            ? 'rgba(236, 72, 153, 0.38)'
            : (bp.category === 'BACKBONE'
              ? 'rgba(245, 158, 11, 0.36)'
              : 'rgba(56, 189, 248, 0.30)');
          targetCtx.strokeStyle = bp.id === state.selectedBpId
            ? '#ffffff'
            : (isBeingWorked ? '#facc15' : '#38bdf8');
          targetCtx.lineWidth = (bp.id === state.selectedBpId || isBeingWorked) ? 2.2 : 1.0;
          targetCtx.fillRect(px - bw / 2, py - bd / 2 - fullElev, bw, bd + fullElev);
          targetCtx.strokeRect(px - bw / 2, py - bd / 2 - fullElev, bw, bd + fullElev);
          if (showLabels && (bp.category !== 'FACTION_30' || bp.id === state.selectedBpId)) {
            targetCtx.fillStyle = '#e2e8f0';
            targetCtx.font = '9px monospace';
            targetCtx.fillText(`${bp.id} (${bp.h.toFixed(1)}m)`, px - bw / 2, py - bd / 2 - fullElev - 2);
          }
          targetCtx.restore();
        }

        for (const npc of state.npcs || []) {
          const nx = cx + npc.x * scale;
          const ny = cy + npc.z * scale;
          const poolCfg = VEHICLE_POOLS[npc.vehicleType] || VEHICLE_POOLS.VAN;
          targetCtx.fillStyle = npc.action === 'SWIM' ? '#22d3ee' : poolCfg.hex;
          targetCtx.beginPath();
          targetCtx.arc(nx, ny, Math.max(3.2, 0.72 * scale), 0, Math.PI * 2);
          targetCtx.fill();
        }
      }

      function renderViewport() {
        const w = viewportEl.clientWidth || window.innerWidth;
        const h = viewportEl.clientHeight || window.innerHeight;
        const pw = pipViewportEl.clientWidth || 340;
        const ph = pipViewportEl.clientHeight || 158;

        if (useThree && threeRenderer && threeScene && threeCamera) {
          try {
            threeRenderer.setSize(w, h);
            threeCamera.aspect = w / h;
            threeCamera.updateProjectionMatrix();
            threeCamera.position.set(
              camTarget.x + Math.cos(camAngle) * camRadius,
              camHeight,
              camTarget.z + Math.sin(camAngle) * camRadius
            );
            threeCamera.lookAt(camTarget.x, camTarget.y, camTarget.z);

            if (cloudGroup) {
              cloudGroup.position.x = Math.sin(state.tick * 0.08) * 6;
            }

            const activeTargetIds = new Set((state.npcs || []).map((n) => n.targetId));
            const pulse = 0.65 + 0.35 * Math.sin(performance.now() * 0.008);

            for (const bp of state.blueprints) {
              const mesh = bpMeshes.get(bp.id);
              const spire = bpSpireMeshes.get(bp.id);
              const activeHeight = Math.max(0.25, bp.exteriorProgress * bp.h);
              if (mesh) {
                mesh.scale.y = activeHeight;
                mesh.position.y = 0.35 + activeHeight * 0.5;
                const isWorked = activeTargetIds.has(bp.id);
                mesh.material.emissiveIntensity = bp.lightsOn
                  ? (isWorked ? 0.32 + 0.25 * pulse : 0.32)
                  : 0.03;
                mesh.material.opacity = bp.id === state.selectedBpId ? 1.0 : 0.84;
              }
              if (spire) {
                const spireScale = Math.max(0.2, bp.exteriorProgress);
                spire.scale.set(spireScale, spireScale, spireScale);
                spire.position.y = 0.35 + activeHeight + (1.2 * spireScale);
              }
            }

            for (const npc of state.npcs) {
              const nMesh = npcMeshes.get(npc.id);
              if (nMesh) {
                nMesh.position.x = npc.x;
                nMesh.position.z = npc.z;
                const isAir = npc.transportMode === 'AIR_CRAFT';
                const baseElev = isAir ? 11.5 : 1.05;
                nMesh.position.y = baseElev + Math.abs(Math.sin(performance.now() * 0.006 + npc.x)) * 0.35;
                const poolCfg = VEHICLE_POOLS[npc.vehicleType] || VEHICLE_POOLS.VAN;
                nMesh.material.color.setHex(npc.action === 'SWIM' ? 0x22d3ee : poolCfg.color);
              }
              const beacon = npcBeacons.get(npc.id);
              if (beacon) {
                beacon.position.x = npc.x;
                beacon.position.z = npc.z;
                beacon.scale.setScalar(0.85 + 0.35 * pulse);
              }
            }

            threeRenderer.render(threeScene, threeCamera);

            if (pipRenderer && pipCamera) {
              pipRenderer.setSize(pw, ph);
              pipCamera.aspect = pw / ph;
              pipCamera.updateProjectionMatrix();
              pipCamera.position.set(
                pipTarget.x + Math.cos(pipAngle) * pipRadius,
                pipHeight,
                pipTarget.z + Math.sin(pipAngle) * pipRadius
              );
              pipCamera.lookAt(pipTarget.x, pipTarget.y, pipTarget.z);
              pipRenderer.render(threeScene, pipCamera);
            }
            return;
          } catch (_err) {
            fallbackTo2dRenderers('render exception');
          }
        }

        canvas2d.style.display = 'block';
        canvas2d.width = w;
        canvas2d.height = h;
        render2dSceneOverlay(ctx2d, w, h, 128, true);

        pipCanvas2d.style.display = 'block';
        pipCanvas2d.width = pw;
        pipCanvas2d.height = ph;
        render2dSceneOverlay(pipCtx2d, pw, ph, 112, false);
      }

      function worldToLiveMapScreen(wx, wz, cx, cy, scale, zoom, panX, panY) {
        return {
          x: cx + (wx + panX) * scale * zoom,
          y: cy + (wz + panY) * scale * zoom
        };
      }

      function liveMapScreenToWorld(sx, sy, cx, cy, scale, zoom, panX, panY) {
        return {
          x: ((sx - cx) / (scale * zoom)) - panX,
          z: ((sy - cy) / (scale * zoom)) - panY
        };
      }

      function renderLiveJupiterMapCanvas() {
        const panel = document.getElementById('live-map-panel');
        if (!panel || panel.style.display === 'none') return;
        const wrap = liveMapCanvas.parentElement;
        const w = wrap.clientWidth || 430;
        const h = wrap.clientHeight || 196;
        if (!w || !h) return;
        liveMapCanvas.width = w;
        liveMapCanvas.height = h;

        const mv = state.mapView || { zoom: 1.0, panX: 0, panY: 0, camOrbitMode: false };
        const zoom = mv.zoom || 1.0;
        const panX = mv.panX || 0;
        const panY = mv.panY || 0;

        liveMapCtx.clearRect(0, 0, w, h);
        liveMapCtx.fillStyle = '#051020';
        liveMapCtx.fillRect(0, 0, w, h);

        const cx = w * 0.5;
        const cy = h * 0.56;
        const scale = Math.min(w, h) / 116;

        liveMapCtx.fillStyle = '#09243d';
        liveMapCtx.fillRect(0, 0, w, h);

        const islandTopLeft = worldToLiveMapScreen(-48, -26, cx, cy, scale, zoom, panX, panY);
        liveMapCtx.fillStyle = '#142338';
        liveMapCtx.fillRect(islandTopLeft.x, islandTopLeft.y, 74 * scale * zoom, 50 * scale * zoom);

        const midIslPt = worldToLiveMapScreen(5, 18, cx, cy, scale, zoom, panX, panY);
        liveMapCtx.fillStyle = '#166534';
        liveMapCtx.beginPath();
        liveMapCtx.arc(midIslPt.x, midIslPt.y, 6 * scale * zoom, 0, Math.PI * 2);
        liveMapCtx.fill();

        const beachTopLeft = worldToLiveMapScreen(28, -28, cx, cy, scale, zoom, panX, panY);
        liveMapCtx.fillStyle = '#9a7d4a';
        liveMapCtx.fillRect(beachTopLeft.x, beachTopLeft.y, 14 * scale * zoom, 56 * scale * zoom);

        const layers = state.mapLayers || { sectors: true, rings: true, corridors: true, actors: true };

        if (layers.sectors) {
          liveMapCtx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
          liveMapCtx.lineWidth = 1;
          for (let gx = -50; gx <= 50; gx += 10) {
            const pA = worldToLiveMapScreen(gx, -35, cx, cy, scale, zoom, panX, panY);
            const pB = worldToLiveMapScreen(gx, 35, cx, cy, scale, zoom, panX, panY);
            liveMapCtx.beginPath();
            liveMapCtx.moveTo(pA.x, pA.y);
            liveMapCtx.lineTo(pB.x, pB.y);
            liveMapCtx.stroke();
          }
          for (let gz = -30; gz <= 30; gz += 10) {
            const pA = worldToLiveMapScreen(-55, gz, cx, cy, scale, zoom, panX, panY);
            const pB = worldToLiveMapScreen(55, gz, cx, cy, scale, zoom, panX, panY);
            liveMapCtx.beginPath();
            liveMapCtx.moveTo(pA.x, pA.y);
            liveMapCtx.lineTo(pB.x, pB.y);
            liveMapCtx.stroke();
          }
        }

        if (layers.rings) {
          const ringSources = [
            { id: 'GS-MEGA-A', color: 'rgba(245, 158, 11, 0.35)', r: 16 },
            { id: 'GS-MEGA-B', color: 'rgba(245, 158, 11, 0.28)', r: 15 },
            { id: 'SC-JUPITER-01', color: 'rgba(34, 211, 238, 0.36)', r: 18 }
          ];
          for (const src of ringSources) {
            const bp = state.blueprints.find((b) => b.id === src.id);
            if (!bp) continue;
            const rp = worldToLiveMapScreen(bp.x, bp.z, cx, cy, scale, zoom, panX, panY);
            liveMapCtx.strokeStyle = src.color;
            liveMapCtx.lineWidth = 1.2;
            liveMapCtx.beginPath();
            liveMapCtx.arc(rp.x, rp.y, src.r * scale * zoom, 0, Math.PI * 2);
            liveMapCtx.stroke();
          }
        }

        if (layers.corridors) {
          liveMapCtx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
          liveMapCtx.lineWidth = 1.5;
          const corridorIds = ['RD-01', 'RD-02', 'RD-03', 'BR-01', 'BR-02', 'BR-03', 'BR-04'];
          for (const cid of corridorIds) {
            const cb = state.blueprints.find((b) => b.id === cid);
            if (!cb) continue;
            const cp = worldToLiveMapScreen(cb.x - cb.w * 0.5, cb.z - cb.d * 0.5, cx, cy, scale, zoom, panX, panY);
            liveMapCtx.strokeRect(
              cp.x,
              cp.y,
              Math.max(2, cb.w * scale * zoom),
              Math.max(2, cb.d * scale * zoom)
            );
          }
        }

        const activeTargetIds = new Set((state.npcs || []).map((n) => n.targetId));

        // Render full ground-to-top building heights from plinth (y = 0) through shaft & roof/spire on map
        for (const bp of state.blueprints) {
          const gp = worldToLiveMapScreen(bp.x, bp.z, cx, cy, scale, zoom, panX, panY);
          const bw = Math.max(3.5, bp.w * scale * zoom * 0.65);
          const bd = Math.max(2.5, bp.d * scale * zoom * 0.65);
          const elevPx = Math.max(2.5, bp.exteriorProgress * bp.h * 0.72 * scale * Math.sqrt(zoom));
          const isSel = bp.id === state.selectedBpId;
          const isWorked = activeTargetIds.has(bp.id);

          liveMapCtx.fillStyle = 'rgba(148, 163, 184, 0.25)';
          liveMapCtx.fillRect(gp.x - bw * 0.5, gp.y - bd * 0.5, bw, bd);

          liveMapCtx.fillStyle = bp.category === 'ENTERTAINMENT'
            ? 'rgba(244, 114, 182, 0.42)'
            : (bp.category === 'BACKBONE'
              ? 'rgba(251, 146, 60, 0.42)'
              : 'rgba(56, 189, 248, 0.34)');
          liveMapCtx.strokeStyle = isSel
            ? '#ffffff'
            : (isWorked ? '#facc15' : 'rgba(226, 232, 240, 0.55)');
          liveMapCtx.lineWidth = isSel ? 1.8 : 0.9;
          liveMapCtx.fillRect(gp.x - bw * 0.5, gp.y - elevPx, bw, elevPx + bd * 0.35);
          liveMapCtx.strokeRect(gp.x - bw * 0.5, gp.y - elevPx, bw, elevPx + bd * 0.35);

          liveMapCtx.fillStyle = isSel ? '#facc15' : '#f8fafc';
          liveMapCtx.beginPath();
          liveMapCtx.arc(gp.x, gp.y - elevPx, isSel ? 4.2 : 2.3, 0, Math.PI * 2);
          liveMapCtx.fill();
        }

        if (layers.actors) {
          for (const npc of state.npcs || []) {
            const np = worldToLiveMapScreen(npc.x, npc.z, cx, cy, scale, zoom, panX, panY);
            const targetBp = state.blueprints.find((b) => b.id === npc.targetId);
            if (targetBp) {
              const tp = worldToLiveMapScreen(targetBp.x, targetBp.z, cx, cy, scale, zoom, panX, panY);
              liveMapCtx.strokeStyle = 'rgba(74, 222, 128, 0.45)';
              liveMapCtx.lineWidth = 0.85;
              liveMapCtx.beginPath();
              liveMapCtx.moveTo(np.x, np.y);
              liveMapCtx.lineTo(tp.x, tp.y);
              liveMapCtx.stroke();
            }
            const poolCfg = VEHICLE_POOLS[npc.vehicleType] || VEHICLE_POOLS.VAN;
            liveMapCtx.fillStyle = npc.action === 'SWIM' ? '#22d3ee' : poolCfg.hex;
            liveMapCtx.beginPath();
            liveMapCtx.arc(np.x, np.y, Math.max(2.6, 3.0 * Math.sqrt(zoom)), 0, Math.PI * 2);
            liveMapCtx.fill();
          }
          for (const usr of state.users || []) {
            const up = worldToLiveMapScreen(usr.x || 0, usr.z || 0, cx, cy, scale, zoom, panX, panY);
            liveMapCtx.fillStyle = usr.activity === 'SWIM' ? '#38bdf8' : '#f59e0b';
            liveMapCtx.beginPath();
            liveMapCtx.arc(up.x, up.y, 3.8, 0, Math.PI * 2);
            liveMapCtx.fill();
          }
        }

        const zoomBtn = document.getElementById('map-zoom-reset');
        if (zoomBtn) zoomBtn.textContent = `${zoom.toFixed(1)}x`;
        const modeBtn = document.getElementById('map-cam-mode');
        if (modeBtn) {
          modeBtn.textContent = mv.camOrbitMode ? 'Mode: Cam Orbit' : 'Mode: Map Pan';
          modeBtn.className = mv.camOrbitMode ? 'amber' : 'ok';
          modeBtn.style.fontSize = '10.5px';
          modeBtn.style.padding = '3px 7px';
        }

        const pkt = state.lastTelemetryPacket || {
          source: 'LOCAL_SYNTH',
          endpoint: '/api/v1/city/snapshot + /api/v1/world/events',
          tick: state.tick,
          summary: 'LIVE'
        };
        const pktEl = document.getElementById('gateway-packet-inspector');
        if (pktEl) {
          pktEl.textContent = `GW:${state.gatewayStatus} · SSE:${state.sseStatus} · ZOOM:${zoom.toFixed(1)}x · SRC:${pkt.source} @ T+${pkt.tick} | ${pkt.summary}`;
        }

        document.getElementById('map-feed-badge').textContent = state.mapFeedStatus || 'SYNTH_LIVE';
        document.getElementById('map-event-summary').textContent = `EVT: ${state.mapLastEvent || 'LIVE'}`;
      }

      // =========================================================================
      // 8. CORRIDOR TELEMETRY, LEASING, CHAIN VERIFICATION, MATRIX & PITCH REPORT
      // =========================================================================
      function renderCorridorTelemetryConsole() {
        const listEl = document.getElementById('corridor-telemetry-list');
        if (!listEl) return;
        listEl.innerHTML = '';

        const corridorSummary = [
          {
            key: 'LAND_ROADS_BRIDGES',
            title: 'RD-01..03 & BR-01..04',
            corridor: 'PT-01->RD-01/03->BR-01/02',
            matchFn: (n) => n.sector === 'GRID_COMPUTE' || n.sector === 'FACTIONS_CORRIDORS' || n.vehicleType === 'TRK' || n.vehicleType === 'CYC'
          },
          {
            key: 'MARITIME_BAY_SEA',
            title: 'PT-01 · BB-01/02 · Sea',
            corridor: 'PT-01/BB-01/02->SEA_CHANNEL',
            matchFn: (n) => n.sector === 'MARITIME_PORT' || n.vehicleType === 'SEA'
          },
          {
            key: 'AVIATION_AIRWAY',
            title: 'AP-01 Airway Corridor',
            corridor: 'AP-01(AIRWAY)->SC-JUPITER-01',
            matchFn: (n) => n.sector === 'AVIATION_HUB' || n.vehicleType === 'AIR'
          },
          {
            key: 'BEACHFRONT_CORRIDOR',
            title: 'BR-04 -> ENT-BEACH-01/02',
            corridor: 'RD-02->BR-04->ENT-BEACH-01/02',
            matchFn: (n) => n.sector === 'BEACHFRONT_ENT' || n.targetId === 'ENT-BEACH-01' || n.targetId === 'ENT-BEACH-02'
          }
        ];

        for (const c of corridorSummary) {
          const units = state.npcs.filter(c.matchFn);
          const avgEta = units.length > 0
            ? (units.reduce((acc, u) => acc + (u.etaTicks ?? 2), 0) / units.length).toFixed(1)
            : '2.0';
          const prof = CORRIDOR_PROFILES[c.key];
          const row = document.createElement('div');
          row.className = 'struct-item';
          row.innerHTML = `
            <div class="struct-head">
              <span>${c.title}</span>
              <span>${units.length} VEH · ETA ~${avgEta}t</span>
            </div>
            <div class="struct-sub">${c.corridor} · Load: ${prof.loadLabel}</div>
          `;
          row.addEventListener('click', () => {
            document.getElementById('route-corridor-select').value = c.key;
            dispatchCorridorProfile(c.key, false);
          });
          listEl.appendChild(row);
        }
      }

      function computeLeaseContractCents(tierCode, months) {
        const tier = SPONSORSHIP_TIERS[tierCode] || SPONSORSHIP_TIERS.T1_BILLBOARD;
        const safeMonths = Math.max(1, Math.min(36, Math.floor(Number(months) || 1)));
        return computeVatQuoteCents(tier.monthlyCents, safeMonths);
      }

      function verifyAuditChain(st) {
        if (!Array.isArray(st.auditLog) || st.auditLog.length === 0) {
          return { valid: true, checked: 0, message: 'Chain empty (0 entries).' };
        }
        const chronological = st.auditLog.slice().reverse();
        let expectedPrev = '00000000';
        for (let i = 0; i < chronological.length; i++) {
          const item = chronological[i];
          if (item.prevHash !== expectedPrev) {
            return {
              valid: false,
              checked: i + 1,
              message: `Chain break @ index ${i} (T+${item.tick}): expected prev ${expectedPrev}, got ${item.prevHash}`
            };
          }
          const recomputed = fnv1a32Hex(`${item.tick}|${item.tag}|${item.detail}|${item.prevHash}`, item.prevHash);
          if (recomputed !== item.hash) {
            return {
              valid: false,
              checked: i + 1,
              message: `Hash mismatch @ index ${i} (T+${item.tick}): expected ${recomputed}, got ${item.hash}`
            };
          }
          expectedPrev = item.hash;
        }
        return {
          valid: true,
          checked: chronological.length,
          message: `VERIFIED: ${chronological.length} chained FNV-1a blocks intact · head #${expectedPrev}`
        };
      }

      function renderEventScheduleAndFailover() {
        const sched = state.eventSchedule || { autoScheduleEnabled: true, activeSlotIndex: 0 };
        const drill = state.failoverDrill || { active: false, phaseIndex: 0, phaseLabel: 'STANDBY', ticksInPhase: 0, lastDrillResult: 'READY' };
        const activeSlot = ENTERTAINMENT_SCHEDULE_SLOTS[sched.activeSlotIndex % ENTERTAINMENT_SCHEDULE_SLOTS.length];

        document.getElementById('active-event-slot').textContent = `${activeSlot.id} · ${activeSlot.venue}`;
        document.getElementById('failover-drill-summary').textContent = drill.active
          ? `${drill.phaseLabel} (T+${drill.ticksInPhase})`
          : `${drill.phaseLabel} · ${drill.lastDrillResult}`;

        const badge = document.getElementById('drill-phase-badge');
        badge.textContent = drill.phaseLabel;
        badge.className = drill.active
          ? (drill.phaseLabel === 'AUTO_RESTORED' ? 'badge ok' : 'badge alert')
          : 'badge ok';

        const autoBtn = document.getElementById('btn-auto-sched');
        autoBtn.textContent = sched.autoScheduleEnabled ? 'Auto-Sched: ON' : 'Auto-Sched: OFF';
        autoBtn.className = sched.autoScheduleEnabled ? 'ok' : '';
        autoBtn.style.fontSize = '10.5px';
        autoBtn.style.padding = '4px 7px';

        const listEl = document.getElementById('event-schedule-list');
        listEl.innerHTML = '';
        ENTERTAINMENT_SCHEDULE_SLOTS.forEach((slot, idx) => {
          const isLive = idx === sched.activeSlotIndex;
          const row = document.createElement('div');
          row.className = `struct-item ${isLive ? 'live-slot' : ''}`;
          row.innerHTML = `
            <div class="struct-head">
              <span>${slot.id} · ${slot.venue} (${slot.spaceId})</span>
              <span>${isLive ? 'LIVE' : slot.windowLabel}</span>
            </div>
            <div class="struct-sub">${slot.title}</div>
          `;
          row.addEventListener('click', () => {
            applyActiveEventSlot(state, idx, true);
            saveDualStorage(state);
            renderAll();
          });
          listEl.appendChild(row);
        });
      }

      function renderLeasingEngine() {
        const tierCode = document.getElementById('lease-tier').value;
        const months = parseInt(document.getElementById('lease-months').value, 10) || 12;
        const calc = computeLeaseContractCents(tierCode, months);
        document.getElementById('l-sub').textContent = formatZarFromCents(calc.subtotalCents);
        document.getElementById('l-vat').textContent = formatZarFromCents(calc.vatCents);
        document.getElementById('l-tot').textContent = formatZarFromCents(calc.totalCents);

        const leases = state.leases || [];
        document.getElementById('lease-active-count').textContent = `${leases.length} ACTIVE`;
        const listEl = document.getElementById('lease-list');
        listEl.innerHTML = '';
        for (const lse of leases) {
          const item = document.createElement('div');
          item.className = `struct-item ${lse.targetId === state.selectedBpId ? 'active' : ''}`;
          item.innerHTML = `
            <div class="struct-head">
              <span>${lse.id} · ${lse.targetId} (${lse.tierCode.replace(/_/g, ' ')})</span>
              <span>${formatZarFromCents(lse.totalCentsInclVat)}</span>
            </div>
            <div class="struct-sub">${lse.sponsor} · ${lse.months}m incl. 15% VAT · ${lse.venueScope}</div>
          `;
          item.addEventListener('click', () => {
            state.selectedBpId = lse.targetId;
            snapCameraToSelectedBlueprint();
            saveDualStorage(state);
            renderAll();
          });
          listEl.appendChild(item);
        }
      }

      function buildPropertyAndLeaseRegister() {
        return state.blueprints.map((bp) => {
          const lease = (state.leases || []).find((l) => l.targetId === bp.id) || null;
          const quoteInclVat = computeVatQuoteCents(bp.quoteUnitCents, 1).totalCents;
          const doneTasks = bp.interiorTasks.filter((t) => t.done).length;
          return {
            entityId: ENTITY_ID,
            settlementPolicy: SETTLEMENT_POLICY,
            settlementRemoved: SETTLEMENT_REMOVED,
            nodeId: bp.id,
            nodeName: bp.name,
            category: bp.category,
            heightMeters: bp.h,
            exteriorPct: Math.round(bp.exteriorProgress * 100),
            interiorTasksDone: `${doneTasks}/${bp.interiorTasks.length}`,
            carveOnExteriorComplete: Boolean(bp.carveOnExteriorComplete),
            roomName: bp.room.roomName,
            smartTvOn: Boolean(bp.room.smartTvOn),
            smartTvChannel: bp.room.smartTvChannel,
            laptopActive: Boolean(bp.room.laptopActive),
            laptopApp: bp.room.laptopApp,
            lightsOn: Boolean(bp.lightsOn),
            billboard: BILLBOARD_CHANNELS[bp.billboardIndex % BILLBOARD_CHANNELS.length],
            quoteUnitCents: bp.quoteUnitCents,
            quoteInclVatCents: quoteInclVat,
            quoteInclVatFormatted: formatZarFromCents(quoteInclVat),
            leaseId: lease ? lease.id : 'NONE',
            leaseTier: lease ? lease.tierCode : 'UNLEASED',
            sponsor: lease ? lease.sponsor : 'AVAILABLE',
            leaseMonths: lease ? lease.months : 0,
            leaseTotalInclVatCents: lease ? lease.totalCentsInclVat : 0,
            leaseTotalInclVatFormatted: lease ? formatZarFromCents(lease.totalCentsInclVat) : 'R0.00'
          };
        });
      }

      function formatRegisterOutput(fmt) {
        const rows = buildPropertyAndLeaseRegister();
        if (fmt === 'json') {
          return JSON.stringify({
            schema: 'qbc_v6_jupiter_property_lease_register',
            version: BUNDLE_VERSION,
            entityId: ENTITY_ID,
            mode: MODE_TAG,
            settlementPolicy: SETTLEMENT_POLICY,
            settlementRemoved: SETTLEMENT_REMOVED,
            tick: state.tick,
            records: rows
          }, null, 2);
        }
        if (fmt === 'csv') {
          const headers = [
            'entityId', 'tick', 'nodeId', 'category', 'heightMeters', 'exteriorPct', 'interiorTasksDone',
            'smartTvOn', 'laptopActive', 'lightsOn', 'quoteInclVatFormatted',
            'leaseId', 'leaseTier', 'sponsor', 'leaseMonths', 'leaseTotalInclVatFormatted'
          ];
          const escapeCsv = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
          const lines = [headers.join(',')];
          for (const r of rows) {
            lines.push([
              r.entityId, state.tick, r.nodeId, r.category, r.heightMeters, r.exteriorPct, r.interiorTasksDone,
              r.smartTvOn, r.laptopActive, r.lightsOn, r.quoteInclVatFormatted,
              r.leaseId, r.leaseTier, r.sponsor, r.leaseMonths, r.leaseTotalInclVatFormatted
            ].map(escapeCsv).join(','));
          }
          return lines.join('\n');
        }
        return rows.map((r) => (
          `${r.nodeId} [${r.category}] H:${r.heightMeters}m EXT:${r.exteriorPct}% INT:${r.interiorTasksDone} | ` +
          `TV:${r.smartTvOn ? 'ON' : 'OFF'} LAP:${r.laptopActive ? 'ON' : 'OFF'} LGT:${r.lightsOn ? 'ON' : 'OFF'} | ` +
          `Quote:${r.quoteInclVatFormatted} | Lease:${r.leaseId} (${r.sponsor}) ${r.leaseTotalInclVatFormatted}`
        )).join('\n');
      }

      function triggerRegisterExport(fmt) {
        const payload = formatRegisterOutput(fmt);
        const previewEl = document.getElementById('lease-export-preview');
        previewEl.style.display = 'block';
        previewEl.textContent = payload;
        try {
          const ext = fmt === 'json' ? 'json' : (fmt === 'csv' ? 'csv' : 'txt');
          const mime = fmt === 'json' ? 'application/json' : (fmt === 'csv' ? 'text/csv' : 'text/plain');
          const blob = new Blob([payload], { type: mime });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `jupiter_property_lease_register_t${state.tick}.${ext}`;
          a.click();
          URL.revokeObjectURL(url);
        } catch (_dlErr) {
          // Preview remains visible in-UI even if download is sandboxed
        }
        appendAudit(state, 'REGISTER_EXPORT', `Exported Jupiter Property & Lease Register (${fmt.toUpperCase()}) @ T+${state.tick}`);
        saveDualStorage(state);
        renderAll();
      }

      function renderSmartApplianceMatrix(tel) {
        const matrixEl = document.getElementById('appliance-matrix');
        if (!matrixEl) return;
        matrixEl.innerHTML = '';
        for (const bp of state.blueprints) {
          const row = document.createElement('div');
          row.className = `struct-item ${bp.id === state.selectedBpId ? 'active' : ''}`;
          const tvState = bp.room.smartTvOn ? 'TV:ON' : 'TV:OFF';
          const lapState = bp.room.laptopActive ? 'LAP:ON' : 'LAP:OFF';
          const lgtState = bp.lightsOn ? 'LGT:ON' : 'LGT:OFF';
          row.innerHTML = `
            <div class="struct-head">
              <span>${bp.id} · ${bp.room.roomName}</span>
              <span>${tvState} · ${lapState} · ${lgtState}</span>
            </div>
            <div class="struct-sub">
              H:${bp.h.toFixed(1)}m · Water:${tel.waterPressurePct}% · Grid:${tel.gridStabilityPct}% · WiFi/SC:${tel.wifiMeshPct}% · BB#${(bp.billboardIndex % BILLBOARD_CHANNELS.length) + 1}
            </div>
          `;
          row.addEventListener('click', () => {
            state.selectedBpId = bp.id;
            snapCameraToSelectedBlueprint();
            saveDualStorage(state);
            renderAll();
          });
          matrixEl.appendChild(row);
        }
      }

      function computeSectorReadinessReport(st) {
        const tel = computeTelemetry(st);
        const chain = verifyAuditChain(st);
        const categories = [
          { key: 'BACKBONE', label: 'Grid Megastructures (A/B) & Supercomputer (SC-JUPITER-01)' },
          { key: 'FACTION_30', label: 'Unified 30-Faction Network (F01–F30)' },
          { key: 'ROAD_BRIDGE', label: 'Future Roads & Bridges (RD-01..RD-03, BR-01..BR-04)' },
          { key: 'ENTERTAINMENT', label: 'Beachfront Entertainment Venues (ENT-BEACH-01 & 02)' },
          { key: 'MARITIME_AIR', label: 'Boat Bays (BB-01/02), Commercial Port (PT-01) & Airport (AP-01)' }
        ];

        const sectors = categories.map((cat) => {
          const nodes = st.blueprints.filter((b) => b.category === cat.key);
          const count = nodes.length || 1;
          const avgExt = nodes.reduce((acc, b) => acc + b.exteriorProgress, 0) / count;
          const totalTasks = nodes.reduce((acc, b) => acc + b.interiorTasks.length, 0) || 1;
          const doneTasks = nodes.reduce((acc, b) => acc + b.interiorTasks.filter((t) => t.done).length, 0);
          const taskRatio = doneTasks / totalTasks;
          const readinessPct = Math.round((avgExt * 0.6 + taskRatio * 0.4) * 100);
          const extDoneCount = nodes.filter((b) => b.exteriorCompleted).length;
          return {
            key: cat.key,
            label: cat.label,
            nodeCount: nodes.length,
            extDoneCount,
            avgExtPct: Math.round(avgExt * 100),
            doneTasks,
            totalTasks,
            readinessPct
          };
        });

        const overallReadinessPct = Math.round(
          sectors.reduce((acc, s) => acc + s.readinessPct, 0) / Math.max(1, sectors.length)
        );

        const leases = st.leases || [];
        const totalLeaseCentsInclVat = leases.reduce((acc, l) => acc + (Number(l.totalCentsInclVat) || 0), 0);
        const activeSmartTvs = st.blueprints.filter((b) => b.room && b.room.smartTvOn).length;
        const activeLaptops = st.blueprints.filter((b) => b.room && b.room.laptopActive).length;
        const activeLights = st.blueprints.filter((b) => b.lightsOn).length;

        const actorVitals = [
          ...(st.users || []).map((u) => ({
            id: u.id,
            kind: 'USER',
            veh: 'PHONE',
            act: u.activity || 'ACTIVE_OPS',
            h: Math.round(u.hydration ?? 85),
            hy: Math.round(u.hygiene ?? 85),
            n: Math.round(u.nutrition ?? 85),
            s: Math.round(u.stamina ?? 85)
          })),
          ...(st.npcs || []).map((n) => ({
            id: n.id,
            kind: 'NPC',
            veh: n.vehicleId || 'TRK-01',
            act: n.action || 'HAUL',
            h: Math.round(n.hydration ?? 80),
            hy: Math.round(n.hygiene ?? 80),
            n: Math.round(n.nutrition ?? 80),
            s: Math.round(n.stamina ?? 80)
          }))
        ];

        const activeSlot = ENTERTAINMENT_SCHEDULE_SLOTS[(st.eventSchedule?.activeSlotIndex || 0) % ENTERTAINMENT_SCHEDULE_SLOTS.length];

        return {
          entityId: ENTITY_ID,
          version: SIM_VERSION,
          bundleVersion: BUNDLE_VERSION,
          mode: MODE_TAG,
          settlementPolicy: SETTLEMENT_POLICY,
          settlementRemoved: SETTLEMENT_REMOVED,
          tick: st.tick,
          overallReadinessPct,
          sectors,
          telemetry: tel,
          chain,
          activeEventSlot: activeSlot,
          failoverDrill: st.failoverDrill,
          leasesCount: leases.length,
          totalLeaseCentsInclVat,
          totalLeaseFormatted: formatZarFromCents(totalLeaseCentsInclVat),
          crewCount: (st.npcs || []).length,
          fleetUnitsTotal: st.resources.fleetUnitsTotal || 150,
          fleetRoute: st.resources.lastDispatchRoute || 'PORT(PT-01)->RD-01',
          activeSmartTvs,
          activeLaptops,
          activeLights,
          actorVitals
        };
      }

      function formatPitchReportText(rep) {
        const lines = [
          `QUEBEC WORLD V6 (${rep.version}) — JUPITER DEMO & PITCH TELEMETRY REPORT`,
          `Entity: ${rep.entityId} (South Africa) | Mode: ${rep.mode}`,
          `Governance: ${rep.settlementPolicy} | SETTLEMENT_REMOVED: ${rep.settlementRemoved} | Tick: T+${rep.tick}`,
          `Overall Readiness: ${rep.overallReadinessPct}% | Crew: ${rep.crewCount} NPCs | Event Slot: ${rep.activeEventSlot.id} (${rep.activeEventSlot.venue}) | Failover Drill: ${rep.failoverDrill.phaseLabel}`,
          `Grid: ${rep.telemetry.totalPowerMW}/${rep.telemetry.totalLoadMW} MW (${rep.telemetry.gridStabilityPct}%) | SC: ${rep.telemetry.computeTflops} TFLOPS | Water: ${rep.telemetry.waterPressurePct}% (${state.resources.waterLitersUsed || 0}L) | Swimmers: ${rep.telemetry.swimmers}`,
          `Fleet (${rep.crewCount} active / ${rep.fleetUnitsTotal} pool) Route: ${rep.fleetRoute} | Appliances: TV ${rep.activeSmartTvs}/${state.blueprints.length}, Laptop ${rep.activeLaptops}/${state.blueprints.length}, Lights ${rep.activeLights}/${state.blueprints.length}`,
          `Commercial Leases (incl. 15% VAT): ${rep.leasesCount} active contracts totaling ${rep.totalLeaseFormatted}`,
          `FNV-1a Chain Audit: ${rep.chain.message}`,
          `--- SECTOR READINESS (47 NODES) ---`
        ];
        for (const s of rep.sectors) {
          lines.push(`- ${s.label}: ${s.readinessPct}% (EXT ${s.avgExtPct}%, ${s.extDoneCount}/${s.nodeCount} complete, INT ${s.doneTasks}/${s.totalTasks} tasks)`);
        }
        lines.push(`--- CHARACTER & 49-NPC FLEET VITALS (DRINK / SHOWER / SWIM / EAT) ---`);
        for (const a of rep.actorVitals) {
          lines.push(`- [${a.kind}] ${a.id} [${a.veh}] (${a.act}): H:${a.h}% Hy:${a.hy}% N:${a.n}% S:${a.s}%`);
        }
        return lines.join('\n');
      }

      function renderPitchReportModal() {
        const modal = document.getElementById('pitch-report-modal');
        if (!modal || !modal.classList.contains('open')) return;
        const rep = computeSectorReadinessReport(state);
        const kpiGrid = document.getElementById('pitch-kpi-grid');
        kpiGrid.innerHTML = `
          <span class="kv-label">Overall Readiness</span>
          <span class="kv-val" style="color:#4ade80;">${rep.overallReadinessPct}% (47 Nodes · ${rep.crewCount} NPCs)</span>
          <span class="kv-label">Beach Event &amp; Failover Drill</span>
          <span class="kv-val">${rep.activeEventSlot.venue} · ${rep.failoverDrill.phaseLabel}</span>
          <span class="kv-label">Grid &amp; Supercomputer</span>
          <span class="kv-val">${rep.telemetry.totalPowerMW} MW · ${rep.telemetry.computeTflops} TFLOPS</span>
          <span class="kv-label">Water, Swimmers &amp; Fleet</span>
          <span class="kv-val">${rep.telemetry.waterPressurePct}% · ${rep.telemetry.swimmers} SWIM · ${rep.crewCount} Veh</span>
          <span class="kv-label">Active Leases (incl. 15% VAT)</span>
          <span class="kv-val" style="color:#38bdf8;">${rep.leasesCount} · ${rep.totalLeaseFormatted}</span>
          <span class="kv-label">FNV-1a Chain Integrity</span>
          <span class="kv-val" style="color:${rep.chain.valid ? '#86efac' : '#fca5a5'};">${rep.chain.valid ? 'VERIFIED (' + rep.chain.checked + ' blks)' : 'BROKEN'}</span>
        `;

        const breakdownEl = document.getElementById('pitch-sector-breakdown');
        breakdownEl.innerHTML = '';
        for (const s of rep.sectors) {
          const row = document.createElement('div');
          row.className = 'struct-item';
          row.innerHTML = `
            <div class="struct-head"><span>${s.label}</span><span>${s.readinessPct}%</span></div>
            <div class="struct-sub">EXT ${s.avgExtPct}% (${s.extDoneCount}/${s.nodeCount}) · Fit-Out ${s.doneTasks}/${s.totalTasks}</div>
            <div class="meter" style="margin-top:4px;height:5px;"><span style="width:${s.readinessPct}%"></span></div>
          `;
          breakdownEl.appendChild(row);
        }

        document.getElementById('pitch-report-text').value = formatPitchReportText(rep);
        document.getElementById('pitch-report-status').textContent = `Report synced @ T+${state.tick} · Entity ${ENTITY_ID} · ${SETTLEMENT_POLICY}`;
      }

      function runBatchDemoReadinessPass() {
        const caps = computeResourceCaps(state);
        state.resources.wood = caps.woodCap;
        state.resources.stone = caps.stoneCap;
        for (const bp of state.blueprints) {
          bp.woodDelivered = bp.woodRequired;
          bp.stoneDelivered = bp.stoneRequired;
          bp.exteriorProgress = 1.0;
          bp.exteriorCompleted = true;
          bp.lightsOn = true;
          bp.room.smartTvOn = true;
          bp.room.laptopActive = true;
          if (bp.unlocksZoneId && !state.unlockedZones.includes(bp.unlocksZoneId)) {
            state.unlockedZones.push(bp.unlocksZoneId);
          }
          for (const task of bp.interiorTasks) {
            task.queued = false;
            task.done = true;
            task._prog = 1.0;
          }
          bp.room.laptopNote = 'Demo-readiness pass verified: Grid + Water + Wi-Fi/SC + TV/Laptop active.';
        }
        for (const u of state.users || []) {
          u.hydration = 95;
          u.hygiene = 95;
          u.nutrition = 95;
          u.stamina = 95;
        }
        for (const n of state.npcs || []) {
          n.hydration = 92;
          n.hygiene = 92;
          n.nutrition = 92;
          n.stamina = 92;
        }
        appendAudit(state, 'DEMO_READINESS_BATCH', `Completed batch demo-readiness pass across all ${state.blueprints.length} Jupiter nodes & ${state.npcs.length} NPCs`);
        saveDualStorage(state);
        renderAll();
        renderPitchReportModal();
      }

      function exportPitchReport(ext) {
        const rep = computeSectorReadinessReport(state);
        const content = ext === 'json'
          ? JSON.stringify({
              schema: 'qbc_v6_jupiter_pitch_telemetry_report',
              version: BUNDLE_VERSION,
              report: rep
            }, null, 2)
          : formatPitchReportText(rep);
        document.getElementById('pitch-report-text').value = content;
        try {
          const mime = ext === 'json' ? 'application/json' : 'text/plain';
          const blob = new Blob([content], { type: mime });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `jupiter_pitch_telemetry_t${state.tick}.${ext}`;
          a.click();
          URL.revokeObjectURL(url);
        } catch (_dlErr) {
          // Keep text ready in textarea if download is restricted
        }
        appendAudit(state, 'PITCH_REPORT_EXPORT', `Exported Jupiter Pitch Telemetry Report (.${ext}) @ T+${state.tick}`);
        saveDualStorage(state);
        renderAll();
        renderPitchReportModal();
      }

      // =========================================================================
      // 9. UI RENDERING & EVENT HANDLERS
      // =========================================================================
      function renderHeaderOnly() {
        document.getElementById('hdr-ver').textContent = SIM_VERSION;
        const gwBadge = document.getElementById('hdr-gw');
        gwBadge.textContent = `${state.gatewayStatus} · ${state.sseStatus || 'SSE LOCAL_FALLBACK'}`;
        gwBadge.className = state.gatewayStatus.includes('ONLINE') ? 'badge ok' : 'badge';
        const drillBadge = document.getElementById('hdr-failover');
        const phase = state.failoverDrill ? state.failoverDrill.phaseLabel : 'STANDBY';
        drillBadge.textContent = `DRILL: ${phase}`;
        drillBadge.className = (state.failoverDrill && state.failoverDrill.active && phase !== 'AUTO_RESTORED')
          ? 'badge alert'
          : 'badge ok';
        document.getElementById('btn-pause').textContent = state.paused ? 'Resume' : 'Pause';
        document.getElementById('btn-speed').textContent = `Speed: ${state.speed}x`;
        const depotBtn = document.getElementById('btn-depot-mode');
        const autoOn = Boolean(state.resources && state.resources.autoDepotEnabled);
        depotBtn.textContent = autoOn ? 'Auto Depot: ON' : 'Auto Depot: OFF';
        depotBtn.className = autoOn ? 'ok' : '';
      }

      function renderVitalsBars(containerId, actor) {
        const box = document.getElementById(containerId);
        if (!box || !actor) return;
        const metrics = [
          { label: 'Hydration', val: Math.round(actor.hydration ?? 85), color: '#38bdf8' },
          { label: 'Hygiene', val: Math.round(actor.hygiene ?? 85), color: '#22d3ee' },
          { label: 'Nutrition', val: Math.round(actor.nutrition ?? 85), color: '#4ade80' },
          { label: 'Stamina', val: Math.round(actor.stamina ?? 85), color: '#f59e0b' }
        ];
        box.innerHTML = metrics.map((m) => `
          <div class="vital-row">
            <span style="color:var(--muted);">${m.label}</span>
            <span class="vital-bar"><i style="width:${m.val}%;background:${m.color};"></i></span>
            <span>${m.val}%</span>
          </div>
        `).join('');
      }

      function renderQuoteCalculator() {
        const selectEl = document.getElementById('quote-item');
        if (selectEl.options.length === 0) {
          for (const bp of state.blueprints) {
            const opt = document.createElement('option');
            opt.value = bp.id;
            opt.textContent = `${bp.id} — ${bp.name.slice(0, 26)}`;
            selectEl.appendChild(opt);
          }
        }
        const chosen = state.blueprints.find((b) => b.id === selectEl.value) || state.blueprints[0];
        const qty = parseInt(document.getElementById('quote-qty').value, 10) || 1;
        const q = computeVatQuoteCents(chosen.quoteUnitCents, qty);
        document.getElementById('q-sub').textContent = formatZarFromCents(q.subtotalCents);
        document.getElementById('q-vat').textContent = formatZarFromCents(q.vatCents);
        document.getElementById('q-tot').textContent = formatZarFromCents(q.totalCents);
      }

      function renderAll() {
        renderHeaderOnly();
        const tel = computeTelemetry(state);
        const activeUser = state.users.find((u) => u.id === state.activeUserId) || state.users[0];

        document.getElementById('sim-clock').textContent = `T+${String(state.tick).padStart(4, '0')}`;
        document.getElementById('res-stock').textContent = `${state.resources.wood}W / ${state.resources.stone}S`;
        document.getElementById('res-caps').textContent = `${tel.woodCap}W / ${tel.stoneCap}S`;
        document.getElementById('water-swimmers').textContent = `W:${tel.waterPressurePct}% (${state.resources.waterLitersUsed || 0}L) · ${tel.swimmers} SWIM`;
        document.getElementById('grid-load').textContent = `${tel.totalPowerMW} / ${tel.totalLoadMW} MW`;
        document.getElementById('sc-compute').textContent = `${tel.computeTflops} TFLOPS`;
        document.getElementById('depot-route-mode').textContent = `${state.npcs.length}/${state.resources.fleetUnitsTotal || 150} VEH · ${state.resources.lastDispatchRoute || 'PORT->RD'}`;
        document.getElementById('active-user').textContent = activeUser ? activeUser.id : 'USR-01';
        document.getElementById('grid-bar').style.width = `${tel.gridStabilityPct}%`;

        if (activeUser) {
          document.getElementById('char-activity-badge').textContent = activeUser.activity || 'ACTIVE_OPS';
          renderVitalsBars('char-vitals-box', activeUser);
        }

        const filterCat = document.getElementById('filter-cat').value;
        const bpListEl = document.getElementById('bp-list');
        bpListEl.innerHTML = '';

        for (const bp of state.blueprints) {
          if (filterCat !== 'ALL' && bp.category !== filterCat) continue;
          const div = document.createElement('div');
          div.className = `struct-item ${bp.id === state.selectedBpId ? 'active' : ''}`;
          const doneTasks = bp.interiorTasks.filter((t) => t.done).length;
          div.innerHTML = `
            <div class="struct-head">
              <span>${bp.id} (${bp.h.toFixed(1)}m)</span>
              <span>EXT ${Math.round(bp.exteriorProgress * 100)}% · INT ${doneTasks}/${bp.interiorTasks.length}</span>
            </div>
            <div class="struct-sub">${bp.name}</div>
          `;
          div.addEventListener('click', () => {
            state.selectedBpId = bp.id;
            saveDualStorage(state);
            renderAll();
          });
          bpListEl.appendChild(div);
        }

        const sel = state.blueprints.find((b) => b.id === state.selectedBpId) || state.blueprints[0];
        const selEl = document.getElementById('sel-detail');
        const roomEl = document.getElementById('room-console');
        if (sel) {
          const chips = sel.interiorTasks.map((t) => {
            const cls = t.done ? 'task-chip done' : (t.queued ? 'task-chip queued' : 'task-chip');
            return `<span class="${cls}">[P${t.priority}] ${t.name} (${t.done ? 'DONE' : 'OPEN'})</span>`;
          }).join('');
          const curHeightM = (sel.exteriorProgress * sel.h).toFixed(1);
          selEl.innerHTML = `
            <div style="font-weight:700;color:#fff;margin-bottom:4px;">${sel.name}</div>
            <div class="struct-sub" style="margin-bottom:4px;">
              ${sel.specsLabel}<br/>
              Ground-to-Top Height: ${curHeightM}m / ${sel.h.toFixed(1)}m · Lights: ${sel.lightsOn ? 'ON' : 'OFF'} ·
              Quote: ${formatZarFromCents(computeVatQuoteCents(sel.quoteUnitCents, 1).totalCents)} incl. 15% VAT
            </div>
            <div>${chips}</div>
          `;

          const activeSlot = ENTERTAINMENT_SCHEDULE_SLOTS[(state.eventSchedule?.activeSlotIndex || 0) % ENTERTAINMENT_SCHEDULE_SLOTS.length];
          const bbFeed = sel.category === 'ENTERTAINMENT'
            ? activeSlot.billboardHeadline
            : BILLBOARD_CHANNELS[sel.billboardIndex % BILLBOARD_CHANNELS.length];
          const activeLease = (state.leases || []).find((l) => l.targetId === sel.id);
          roomEl.innerHTML = `
            <div class="card-title"><span>Room: ${sel.room.roomName}</span><span>TV + Laptop</span></div>
            <div class="screen-preview">
              SMART TV (${sel.room.smartTvOn ? 'ON' : 'OFF'}): ${sel.room.smartTvChannel}<br/>
              LAPTOP (${sel.room.laptopApp}): ${sel.room.laptopNote}<br/>
              BILLBOARD: ${bbFeed}<br/>
              LEASE: ${activeLease ? activeLease.sponsor + ' (' + formatZarFromCents(activeLease.totalCentsInclVat) + ' incl. VAT)' : 'AVAILABLE FOR TIER 1–4 LEASE'}
            </div>
            <div class="row-flex">
              <button id="room-tv-btn">Toggle Smart TV</button>
              <button id="room-lap-btn">Run Laptop Diag</button>
              <button id="room-bb-btn">Cycle Billboard</button>
            </div>
          `;

          document.getElementById('room-tv-btn').addEventListener('click', () => {
            sel.room.smartTvOn = !sel.room.smartTvOn;
            appendAudit(state, 'SMART_TV', `${sel.id} Smart TV -> ${sel.room.smartTvOn ? 'ON' : 'OFF'}`);
            saveDualStorage(state);
            renderAll();
          });

          document.getElementById('room-lap-btn').addEventListener('click', () => {
            sel.room.laptopNote = `Diag @ T+${state.tick}: Grid ${tel.gridStabilityPct}%, Water ${tel.waterPressurePct}%, WiFi ${tel.wifiMeshPct}%.`;
            appendAudit(state, 'LAPTOP_CLI', `${sel.id} ${sel.room.laptopApp} diagnostic`);
            saveDualStorage(state);
            renderAll();
          });

          document.getElementById('room-bb-btn').addEventListener('click', () => {
            sel.billboardIndex = (sel.billboardIndex + 1) % BILLBOARD_CHANNELS.length;
            appendAudit(state, 'BILLBOARD', `${sel.id} billboard updated`);
            saveDualStorage(state);
            renderAll();
          });
        }

        const userSelect = document.getElementById('user-select');
        if (userSelect.options.length !== state.users.length) {
          userSelect.innerHTML = '';
          for (const u of state.users) {
            const opt = document.createElement('option');
            opt.value = u.id;
            opt.textContent = `${u.id} — ${u.name}`;
            userSelect.appendChild(opt);
          }
        }
        userSelect.value = state.activeUserId;

        const phoneScreen = document.getElementById('phone-screen');
        if (phoneScreen && activeUser) {
          document.getElementById('pip-focus-tag').textContent = `FOCUS: ${sel ? sel.id : 'NONE'}`;
          document.getElementById('pip-mode-tag').textContent = useThree ? '3D WEBGL PIP · TAP NODE' : '2D RADAR PIP · TAP NODE';
          phoneScreen.innerHTML = `
            USER: ${activeUser.name} (${activeUser.phoneModel})<br/>
            VITALS: H:${Math.round(activeUser.hydration)}% · Hy:${Math.round(activeUser.hygiene)}% · N:${Math.round(activeUser.nutrition)}% · S:${Math.round(activeUser.stamina)}%<br/>
            ACT: ${activeUser.activity || 'ACTIVE_OPS'} · CREW: ${state.npcs.length} VEH · DRILL: ${state.failoverDrill?.phaseLabel || 'STANDBY'}<br/>
            GRID: ${tel.totalPowerMW}/${tel.totalLoadMW}MW · SC: ${tel.computeTflops} TFLOPS
          `;
        }

        const npcFilter = document.getElementById('npc-sector-filter').value;
        const npcListEl = document.getElementById('npc-list');
        npcListEl.innerHTML = '';
        for (const npc of state.npcs) {
          if (npcFilter !== 'ALL' && npc.sector !== npcFilter) continue;
          const nDiv = document.createElement('div');
          nDiv.className = `struct-item ${npc.targetId === state.selectedBpId ? 'active' : ''}`;
          nDiv.innerHTML = `
            <div class="struct-head"><span>${npc.id} · ${npc.vehicleId} (${npc.vehicleType})</span><span>${npc.action}</span></div>
            <div class="struct-sub">${npc.role} · Site:${npc.targetId} · ETA:${npc.etaTicks ?? 2}t · ${npc.cargoLoad || '24t'} · ${npc.routeCorridor || ''} · H:${Math.round(npc.hydration)}% Hy:${Math.round(npc.hygiene)}% N:${Math.round(npc.nutrition)}% S:${Math.round(npc.stamina)}%</div>
          `;
          nDiv.addEventListener('click', () => {
            if (npc.targetId) {
              state.selectedBpId = npc.targetId;
              snapCameraToSelectedBlueprint();
            }
            if (npc.hydration < 55) applyCharacterAction(npc, 'DRINK', state, tel.waterPressurePct >= 35, tel.gridStabilityPct >= 35);
            else if (npc.nutrition < 55) applyCharacterAction(npc, 'EAT', state, tel.waterPressurePct >= 35, tel.gridStabilityPct >= 35);
            else if (npc.hygiene < 55) applyCharacterAction(npc, 'SHOWER', state, tel.waterPressurePct >= 35, tel.gridStabilityPct >= 35);
            else applyCharacterAction(npc, 'SWIM', state, tel.waterPressurePct >= 35, tel.gridStabilityPct >= 35);
            appendAudit(state, 'CREW_CARE', `${npc.id} [${npc.vehicleId}] focused ${npc.targetId} (${npc.action})`);
            saveDualStorage(state);
            renderAll();
          });
          npcListEl.appendChild(nDiv);
        }

        const auditEl = document.getElementById('audit-log');
        auditEl.innerHTML = '';
        if (state.auditLog.length > 0) {
          document.getElementById('chain-head').textContent = `#${state.auditLog[0].hash}`;
        }
        const filterTag = document.getElementById('audit-filter-tag').value;
        const filteredEntries = state.auditLog.filter((entry) => {
          if (filterTag === 'ALL') return true;
          if (filterTag === 'ROUTE') return entry.tag.includes('ROUTE') || entry.tag.includes('VEHICLE') || entry.tag.includes('DEPOT');
          if (filterTag === 'DRILL') return entry.tag.includes('DRILL') || entry.tag.includes('EVENT') || entry.tag.includes('CARE');
          if (filterTag === 'LEASE') return entry.tag.includes('LEASE') || entry.tag.includes('QUOTE');
          if (filterTag === 'EXT_DONE') return entry.tag.includes('EXT_') || entry.tag.includes('INT_') || entry.tag.includes('SUPPLY');
          if (filterTag === 'BILLBOARD') return entry.tag.includes('BILLBOARD') || entry.tag.includes('LIGHTS') || entry.tag.includes('SMART_TV');
          if (filterTag === 'JUPITER_MAP') return entry.tag.includes('MAP') || entry.tag.includes('GATEWAY') || entry.tag.includes('SSE');
          return true;
        });
        for (const entry of filteredEntries.slice(0, 22)) {
          const row = document.createElement('div');
          row.className = 'audit-row';
          row.textContent = `[T+${entry.tick}][${entry.tag}] ${entry.detail} · h:${entry.hash}`;
          auditEl.appendChild(row);
        }

        const smsEl = document.getElementById('sms-log');
        if (smsEl) {
          smsEl.innerHTML = '';
          for (const s of state.smsLog.slice(0, 10)) {
            const row = document.createElement('div');
            row.className = 'audit-row';
            row.textContent = `[${s.ts}] ${s.msg}`;
            smsEl.appendChild(row);
          }
        }

        renderCorridorTelemetryConsole();
        renderEventScheduleAndFailover();
        renderQuoteCalculator();
        renderLeasingEngine();
        renderSmartApplianceMatrix(tel);
        renderViewport();
        renderLiveJupiterMapCanvas();
        renderPitchReportModal();
      }

      // Bind transport, corridor dispatch, vitals, schedule, failover drill, fleet, leasing, map, phone & bundle controls
      document.getElementById('btn-pause').addEventListener('click', () => {
        state.paused = !state.paused;
        appendAudit(state, 'SIM_CTRL', state.paused ? 'Paused' : 'Resumed');
        saveDualStorage(state);
        renderAll();
      });

      document.getElementById('btn-step').addEventListener('click', () => stepSimulation(1));

      document.getElementById('btn-speed').addEventListener('click', () => {
        state.speed = state.speed === 1 ? 2 : (state.speed === 2 ? 4 : 1);
        appendAudit(state, 'SIM_SPEED', `Speed ${state.speed}x`);
        saveDualStorage(state);
        renderAll();
      });

      document.getElementById('btn-depot-mode').addEventListener('click', () => {
        state.resources.autoDepotEnabled = !state.resources.autoDepotEnabled;
        appendAudit(state, 'DEPOT_MODE', `Automated supply depot ${state.resources.autoDepotEnabled ? 'ENABLED' : 'PAUSED'}`);
        saveDualStorage(state);
        renderAll();
      });

      document.getElementById('btn-grant').addEventListener('click', () => {
        const caps = computeResourceCaps(state);
        state.resources.wood = Math.min(caps.woodCap + 400, state.resources.wood + 100);
        state.resources.stone = Math.min(caps.stoneCap + 400, state.resources.stone + 120);
        appendAudit(state, 'SUPPLY_GRANT', 'Granted +100W / +120S');
        saveDualStorage(state);
        renderAll();
      });

      document.getElementById('btn-dispatch-corridor').addEventListener('click', () => {
        const corridorKey = document.getElementById('route-corridor-select').value;
        dispatchCorridorProfile(corridorKey, false);
      });

      document.getElementById('btn-reroute-all-49').addEventListener('click', () => {
        const corridorKey = document.getElementById('route-corridor-select').value;
        dispatchCorridorProfile(corridorKey, true);
      });

      function triggerUserAction(actionType) {
        const activeUser = state.users.find((u) => u.id === state.activeUserId) || state.users[0];
        const tel = computeTelemetry(state);
        applyCharacterAction(activeUser, actionType, state, tel.waterPressurePct >= 35, tel.gridStabilityPct >= 35);
        appendAudit(state, 'USER_VITALS', `${activeUser.id} performed ${actionType} (${activeUser.activity})`);
        saveDualStorage(state);
        renderAll();
      }

      document.getElementById('act-drink').addEventListener('click', () => triggerUserAction('DRINK'));
      document.getElementById('act-shower').addEventListener('click', () => triggerUserAction('SHOWER'));
      document.getElementById('act-swim').addEventListener('click', () => triggerUserAction('SWIM'));
      document.getElementById('act-eat').addEventListener('click', () => triggerUserAction('EAT'));

      document.getElementById('p-drink').addEventListener('click', () => triggerUserAction('DRINK'));
      document.getElementById('p-shower').addEventListener('click', () => triggerUserAction('SHOWER'));
      document.getElementById('p-swim').addEventListener('click', () => triggerUserAction('SWIM'));
      document.getElementById('p-eat').addEventListener('click', () => triggerUserAction('EAT'));

      document.getElementById('npc-sector-filter').addEventListener('change', renderAll);

      document.getElementById('btn-reassign-npc-veh').addEventListener('click', () => {
        const chosenPool = document.getElementById('npc-reassign-mode').value;
        const npcFilter = document.getElementById('npc-sector-filter').value;
        const targets = state.npcs.filter((n) => (npcFilter === 'ALL' || n.sector === npcFilter) && n.targetId === state.selectedBpId);
        const listToUpdate = targets.length > 0 ? targets : state.npcs.filter((n) => npcFilter === 'ALL' || n.sector === npcFilter).slice(0, 1);
        for (const npc of listToUpdate) {
          const seqNum = parseInt(npc.id.replace(/\D+/g, ''), 10) || 1;
          const veh = buildVehicleForCrew(seqNum, chosenPool);
          const bp = state.blueprints.find((b) => b.id === npc.targetId) || state.blueprints[0];
          npc.vehicleId = veh.vehicleId;
          npc.vehicleType = veh.vehicleType;
          npc.transportMode = veh.transportMode;
          npc.transportLabel = veh.transportLabel;
          npc.callsign = veh.callsign;
          npc.routeCorridor = buildRouteCorridor(bp, veh.transportMode);
          npc.action = `HAUL_${veh.vehicleType}`;
          appendAudit(state, 'VEHICLE_ASSIGN', `${npc.id} assigned ${veh.vehicleId} (${veh.transportMode}) -> ${npc.routeCorridor}`);
        }
        saveDualStorage(state);
        renderAll();
      });

      document.getElementById('btn-dispatch-vitals').addEventListener('click', () => {
        const tel = computeTelemetry(state);
        const wOk = tel.waterPressurePct >= 35;
        const gOk = tel.gridStabilityPct >= 35;
        for (const npc of state.npcs || []) {
          if (npc.hydration < 65) applyCharacterAction(npc, 'DRINK', state, wOk, gOk);
          else if (npc.nutrition < 65) applyCharacterAction(npc, 'EAT', state, wOk, gOk);
          else if (npc.hygiene < 65) applyCharacterAction(npc, 'SHOWER', state, wOk, gOk);
          else if (npc.stamina < 65) applyCharacterAction(npc, 'SWIM', state, wOk, gOk);
        }
        appendAudit(state, 'CREW_CARE_ALL', 'Dispatched 49-NPC crew vitals wellness & hydration rotation');
        saveDualStorage(state);
        renderAll();
      });

      // Event schedule & failover drill controls
      document.getElementById('btn-cycle-event').addEventListener('click', () => {
        const cur = state.eventSchedule ? state.eventSchedule.activeSlotIndex : 0;
        applyActiveEventSlot(state, cur + 1, true);
        saveDualStorage(state);
        renderAll();
      });

      document.getElementById('btn-auto-sched').addEventListener('click', () => {
        state.eventSchedule.autoScheduleEnabled = !state.eventSchedule.autoScheduleEnabled;
        appendAudit(state, 'EVENT_SCHED', `Auto entertainment schedule -> ${state.eventSchedule.autoScheduleEnabled ? 'ON' : 'OFF'}`);
        saveDualStorage(state);
        renderAll();
      });

      document.getElementById('btn-trigger-failover').addEventListener('click', () => {
        setFailoverDrillPhase(state, 1, true);
        saveDualStorage(state);
        renderAll();
      });

      document.getElementById('btn-restore-normal').addEventListener('click', () => {
        setFailoverDrillPhase(state, 0, true);
        saveDualStorage(state);
        renderAll();
      });

      document.getElementById('filter-cat').addEventListener('change', renderAll);
      document.getElementById('quote-item').addEventListener('change', renderQuoteCalculator);
      document.getElementById('quote-qty').addEventListener('input', renderQuoteCalculator);

      document.getElementById('btn-quote-log').addEventListener('click', () => {
        const chosen = state.blueprints.find((b) => b.id === document.getElementById('quote-item').value) || state.blueprints[0];
        const qty = parseInt(document.getElementById('quote-qty').value, 10) || 1;
        const q = computeVatQuoteCents(chosen.quoteUnitCents, qty);
        appendAudit(state, 'ZAR_QUOTE', `${chosen.id} x${q.qty}: total ${formatZarFromCents(q.totalCents)} (incl. 15% VAT)`);
        saveDualStorage(state);
        renderAll();
      });

      document.getElementById('lease-tier').addEventListener('change', renderLeasingEngine);
      document.getElementById('lease-months').addEventListener('input', renderLeasingEngine);

      document.getElementById('btn-assign-lease').addEventListener('click', () => {
        const sel = state.blueprints.find((b) => b.id === state.selectedBpId) || state.blueprints[0];
        if (!sel) return;
        const tierCode = document.getElementById('lease-tier').value;
        const tier = SPONSORSHIP_TIERS[tierCode] || SPONSORSHIP_TIERS.T1_BILLBOARD;
        const months = parseInt(document.getElementById('lease-months').value, 10) || 12;
        const rawSponsor = document.getElementById('lease-sponsor-name').value.trim();
        const sponsor = rawSponsor || `Jupiter Commercial Partner (${state.activeUserId})`;
        const calc = computeLeaseContractCents(tierCode, months);

        state.leases = (state.leases || []).filter((l) => !(l.targetId === sel.id && l.tierCode === tierCode));
        const leaseId = `LSE-${String(state.leases.length + 1).padStart(2, '0')}`;
        const venueScope = sel.category === 'ENTERTAINMENT'
          ? (sel.id === 'ENT-BEACH-01' ? 'Stadium, Cinemas & Conference Centre' : 'Food Court, Bar & Conference Centre')
          : tier.venueTag;

        state.leases.unshift({
          id: leaseId,
          targetId: sel.id,
          tierCode,
          sponsor,
          venueScope,
          months: calc.qty,
          totalCentsInclVat: calc.totalCents
        });

        sel.lightsOn = true;
        if (tierCode === 'T1_BILLBOARD') {
          sel.billboardText = `${sponsor.slice(0, 18).toUpperCase()} · ${sel.id}`;
        }
        appendAudit(
          state,
          'LEASE_ASSIGN',
          `${leaseId} ${tierCode} on ${sel.id} for "${sponsor}" (${calc.qty}m, ${formatZarFromCents(calc.totalCents)} incl. 15% VAT)`
        );
        document.getElementById('lease-sponsor-name').value = '';
        saveDualStorage(state);
        renderAll();
      });

      document.getElementById('btn-clear-lease').addEventListener('click', () => {
        const before = (state.leases || []).length;
        state.leases = (state.leases || []).filter((l) => l.targetId !== state.selectedBpId);
        const removed = before - state.leases.length;
        if (removed > 0) {
          appendAudit(state, 'LEASE_RELEASE', `Released ${removed} lease(s) on ${state.selectedBpId}`);
          saveDualStorage(state);
          renderAll();
        }
      });

      document.getElementById('btn-export-lease-csv').addEventListener('click', () => triggerRegisterExport('csv'));
      document.getElementById('btn-export-lease-json').addEventListener('click', () => triggerRegisterExport('json'));
      document.getElementById('btn-export-lease-txt').addEventListener('click', () => triggerRegisterExport('txt'));

      document.getElementById('btn-matrix-all-on').addEventListener('click', () => {
        for (const bp of state.blueprints) {
          bp.lightsOn = true;
          bp.room.smartTvOn = true;
          bp.room.laptopActive = true;
        }
        appendAudit(state, 'APPLIANCE_MATRIX', `Enabled Smart TVs, Laptops & Lights across all ${state.blueprints.length} nodes`);
        saveDualStorage(state);
        renderAll();
      });

      document.getElementById('audit-filter-tag').addEventListener('change', renderAll);
      document.getElementById('btn-verify-chain').addEventListener('click', () => {
        const res = verifyAuditChain(state);
        const statusEl = document.getElementById('chain-verify-status');
        statusEl.textContent = res.message;
        statusEl.style.color = res.valid ? '#86efac' : '#fca5a5';
        appendAudit(state, 'CHAIN_VERIFY', res.message);
        saveDualStorage(state);
        renderAll();
      });

      const liveMapPanel = document.getElementById('live-map-panel');
      const liveMapBtn = document.getElementById('btn-live-map');
      liveMapBtn.addEventListener('click', () => {
        const isHidden = liveMapPanel.style.display === 'none';
        if (isHidden) {
          liveMapPanel.style.display = 'block';
          liveMapPanel.classList.remove('collapsed');
          liveMapBtn.textContent = 'Live Map: ON';
          liveMapBtn.className = 'ok';
          syncLiveJupiterMapFeed(true);
        } else {
          liveMapPanel.style.display = 'none';
          liveMapBtn.textContent = 'Live Map: OFF';
          liveMapBtn.className = '';
        }
      });
      document.getElementById('btn-collapse-map').addEventListener('click', () => {
        liveMapPanel.classList.toggle('collapsed');
        const folded = liveMapPanel.classList.contains('collapsed');
        document.getElementById('btn-collapse-map').textContent = folded ? 'Expand' : 'Fold';
        if (!folded) renderLiveJupiterMapCanvas();
      });
      document.getElementById('btn-sync-map').addEventListener('click', () => syncLiveJupiterMapFeed(true));
      document.getElementById('btn-sim-sse-packet').addEventListener('click', simulateLocalSseTelemetryPacket);

      document.getElementById('map-zoom-in').addEventListener('click', () => {
        setLiveMapZoom((state.mapView?.zoom || 1.0) + 0.35, true);
      });
      document.getElementById('map-zoom-out').addEventListener('click', () => {
        setLiveMapZoom((state.mapView?.zoom || 1.0) - 0.35, true);
      });
      document.getElementById('map-zoom-reset').addEventListener('click', () => {
        if (state.mapView) {
          state.mapView.panX = 0;
          state.mapView.panY = 0;
        }
        setLiveMapZoom(1.0, true);
      });
      document.getElementById('map-cam-mode').addEventListener('click', () => {
        if (!state.mapView) state.mapView = { zoom: 1.0, panX: 0, panY: 0, camOrbitMode: false };
        state.mapView.camOrbitMode = !state.mapView.camOrbitMode;
        appendAudit(state, 'JUPITER_MAP_MODE', `Map drag mode -> ${state.mapView.camOrbitMode ? '3D Camera Orbit' : '2D Map Pan'}`);
        saveDualStorage(state);
        renderLiveJupiterMapCanvas();
      });
      document.getElementById('map-snap-sel').addEventListener('click', () => {
        snapCameraToSelectedBlueprint();
        appendAudit(state, 'JUPITER_MAP_SNAP', `Snapped map & 3D camera to ${state.selectedBpId}`);
        saveDualStorage(state);
        renderAll();
      });
      document.getElementById('map-snap-overview').addEventListener('click', () => {
        snapCameraToOverview();
        appendAudit(state, 'JUPITER_MAP_SNAP', 'Snapped map & 3D camera to Jupiter Overview');
        saveDualStorage(state);
        renderAll();
      });

      function bindLayerToggle(btnId, layerKey, label) {
        document.getElementById(btnId).addEventListener('click', (e) => {
          state.mapLayers[layerKey] = !state.mapLayers[layerKey];
          e.currentTarget.className = state.mapLayers[layerKey] ? 'ok' : '';
          e.currentTarget.style.fontSize = '10.5px';
          e.currentTarget.style.padding = '3px 7px';
          appendAudit(state, 'JUPITER_MAP_LAYER', `${label} -> ${state.mapLayers[layerKey] ? 'ON' : 'OFF'}`);
          saveDualStorage(state);
          renderLiveJupiterMapCanvas();
        });
      }
      bindLayerToggle('map-layer-sectors', 'sectors', 'Sectors');
      bindLayerToggle('map-layer-rings', 'rings', 'Grid/Water/SC Rings');
      bindLayerToggle('map-layer-corridors', 'corridors', 'Corridors');
      bindLayerToggle('map-layer-actors', 'actors', '49 Crew & Veh');

      let mapDragging = false;
      let mapDragMoved = false;
      let mapLastX = 0;
      let mapLastY = 0;
      let mapDownX = 0;
      let mapDownY = 0;

      liveMapCanvas.addEventListener('pointerdown', (e) => {
        mapDragging = true;
        mapDragMoved = false;
        mapLastX = e.clientX;
        mapLastY = e.clientY;
        mapDownX = e.clientX;
        mapDownY = e.clientY;
      });

      window.addEventListener('pointermove', (e) => {
        if (!mapDragging) return;
        const dxPx = e.clientX - mapLastX;
        const dyPx = e.clientY - mapLastY;
        if (Math.hypot(e.clientX - mapDownX, e.clientY - mapDownY) > 4) {
          mapDragMoved = true;
        }
        mapLastX = e.clientX;
        mapLastY = e.clientY;

        if (!state.mapView) state.mapView = { zoom: 1.0, panX: 0, panY: 0, camOrbitMode: false };
        if (state.mapView.camOrbitMode) {
          camAngle -= dxPx * 0.01;
          camHeight = Math.max(12, Math.min(110, camHeight - dyPx * 0.25));
          renderViewport();
        } else {
          const rect = liveMapCanvas.getBoundingClientRect();
          const scale = Math.min(rect.width || 430, rect.height || 196) / 116;
          const zoom = state.mapView.zoom || 1.0;
          state.mapView.panX = Math.max(-45, Math.min(45, (state.mapView.panX || 0) + dxPx / (scale * zoom)));
          state.mapView.panY = Math.max(-28, Math.min(28, (state.mapView.panY || 0) + dyPx / (scale * zoom)));
          renderLiveJupiterMapCanvas();
        }
      });

      window.addEventListener('pointerup', (e) => {
        if (mapDragging && !mapDragMoved && Math.hypot(e.clientX - mapDownX, e.clientY - mapDownY) < 5) {
          const rect = liveMapCanvas.getBoundingClientRect();
          const w = rect.width || 430;
          const h = rect.height || 196;
          const scale = Math.min(w, h) / 116;
          const mv = state.mapView || { zoom: 1.0, panX: 0, panY: 0 };
          const worldPt = liveMapScreenToWorld(
            e.clientX - rect.left,
            e.clientY - rect.top,
            w * 0.5,
            h * 0.56,
            scale,
            mv.zoom || 1.0,
            mv.panX || 0,
            mv.panY || 0
          );

          let nearest = null;
          let minDist = Infinity;
          for (const bp of state.blueprints) {
            const d = Math.hypot(worldPt.x - bp.x, worldPt.z - bp.z);
            if (d < minDist) {
              minDist = d;
              nearest = bp;
            }
          }
          if (nearest && minDist <= 8.5) {
            state.selectedBpId = nearest.id;
            snapCameraToSelectedBlueprint();
            appendAudit(state, 'JUPITER_MAP_PIN', `Focused pin ${nearest.id} from Live Jupiter Map`);
            saveDualStorage(state);
            renderAll();
          }
        }
        mapDragging = false;
      });

      liveMapCanvas.addEventListener('pointermove', (e) => {
        const rect = liveMapCanvas.getBoundingClientRect();
        const w = rect.width || 430;
        const h = rect.height || 196;
        const scale = Math.min(w, h) / 116;
        const mv = state.mapView || { zoom: 1.0, panX: 0, panY: 0 };
        const worldPt = liveMapScreenToWorld(
          e.clientX - rect.left,
          e.clientY - rect.top,
          w * 0.5,
          h * 0.56,
          scale,
          mv.zoom || 1.0,
          mv.panX || 0,
          mv.panY || 0
        );
        document.getElementById('map-hover-coord').textContent = `COORD: (${worldPt.x.toFixed(1)}, ${worldPt.z.toFixed(1)}) · DRAG/WHEEL/CLICK`;
      });

      liveMapCanvas.addEventListener('wheel', (e) => {
        e.preventDefault();
        const delta = e.deltaY < 0 ? 0.25 : -0.25;
        setLiveMapZoom((state.mapView?.zoom || 1.0) + delta, false);
      }, { passive: false });

      const phoneDrawer = document.getElementById('phone-drawer');
      document.getElementById('btn-phone').addEventListener('click', () => {
        phoneDrawer.classList.toggle('open');
        if (phoneDrawer.classList.contains('open')) {
          snapCameraToSelectedBlueprint();
          renderViewport();
        }
      });
      document.getElementById('btn-close-phone').addEventListener('click', () => phoneDrawer.classList.remove('open'));
      document.getElementById('user-select').addEventListener('change', (e) => {
        state.activeUserId = e.target.value;
        appendAudit(state, 'USER_PHONE', `Switched active user to ${state.activeUserId}`);
        saveDualStorage(state);
        renderAll();
      });

      document.getElementById('dpad-left').addEventListener('click', () => {
        pipAngle -= 0.24;
        camAngle -= 0.16;
        renderViewport();
      });
      document.getElementById('dpad-right').addEventListener('click', () => {
        pipAngle += 0.24;
        camAngle += 0.16;
        renderViewport();
      });
      document.getElementById('dpad-up').addEventListener('click', () => {
        pipHeight = Math.min(92, pipHeight + 6);
        camHeight = Math.min(105, camHeight + 6);
        renderViewport();
      });
      document.getElementById('dpad-down').addEventListener('click', () => {
        pipHeight = Math.max(12, pipHeight - 6);
        camHeight = Math.max(14, camHeight - 6);
        renderViewport();
      });
      document.getElementById('dpad-center').addEventListener('click', () => {
        snapCameraToSelectedBlueprint();
        renderViewport();
      });
      document.getElementById('mob-zoom-in').addEventListener('click', () => {
        pipRadius = Math.max(18, pipRadius - 8);
        camRadius = Math.max(22, camRadius - 9);
        renderViewport();
      });
      document.getElementById('mob-zoom-out').addEventListener('click', () => {
        pipRadius = Math.min(130, pipRadius + 9);
        camRadius = Math.min(155, camRadius + 11);
        renderViewport();
      });
      document.getElementById('mob-focus-sel').addEventListener('click', () => {
        snapCameraToSelectedBlueprint();
        renderViewport();
      });
      document.getElementById('mob-overview').addEventListener('click', () => {
        snapCameraToOverview();
        renderViewport();
      });

      document.getElementById('p-toggle-lights').addEventListener('click', () => {
        const sel = state.blueprints.find((b) => b.id === state.selectedBpId) || state.blueprints[0];
        if (sel) {
          sel.lightsOn = !sel.lightsOn;
          appendAudit(state, 'LIGHTS', `${sel.id} lights -> ${sel.lightsOn ? 'ON' : 'OFF'}`);
          saveDualStorage(state);
          renderAll();
        }
      });

      document.getElementById('p-cycle-billboard').addEventListener('click', () => {
        const sel = state.blueprints.find((b) => b.id === state.selectedBpId) || state.blueprints[0];
        if (sel) {
          sel.billboardIndex = (sel.billboardIndex + 1) % BILLBOARD_CHANNELS.length;
          appendAudit(state, 'BILLBOARD', `${sel.id} billboard cycled`);
          saveDualStorage(state);
          renderAll();
        }
      });

      document.getElementById('p-energize-all').addEventListener('click', () => {
        for (const id of ['GS-MEGA-A', 'GS-MEGA-B', 'SC-JUPITER-01']) {
          const bp = state.blueprints.find((b) => b.id === id);
          if (bp) {
            bp.woodDelivered = bp.woodRequired;
            bp.stoneDelivered = bp.stoneRequired;
            bp.exteriorProgress = 1.0;
            bp.exteriorCompleted = true;
            bp.lightsOn = true;
            enqueueInteriorTasksIfReady(state, bp);
          }
        }
        appendAudit(state, 'BACKBONE_LINK', 'Energized GS-MEGA-A, GS-MEGA-B & SC-JUPITER-01');
        saveDualStorage(state);
        renderAll();
      });

      document.getElementById('p-ping-gw').addEventListener('click', probeGateway8787);

      document.getElementById('btn-send-sms').addEventListener('click', () => {
        const inp = document.getElementById('sms-input');
        const txt = inp.value.trim();
        if (!txt) return;
        state.smsLog.unshift({ ts: `T+${String(state.tick).padStart(4, '0')}`, msg: `[${state.activeUserId}] ${txt}` });
        appendAudit(state, 'PHONE_SMS', `[${state.activeUserId}] ${txt}`);
        inp.value = '';
        saveDualStorage(state);
        renderAll();
      });

      const bundleModal = document.getElementById('bundle-modal');
      const bundleText = document.getElementById('bundle-text');
      const bundleStatus = document.getElementById('bundle-status');

      function refreshBundleTextarea() {
        bundleText.value = JSON.stringify(buildPortableBundle(state), null, 2);
        bundleStatus.textContent = `Bundle ready · schema=qbc_v6_portable_state_bundle · version=${BUNDLE_VERSION}`;
      }

      document.getElementById('btn-bundle').addEventListener('click', () => {
        refreshBundleTextarea();
        bundleModal.classList.add('open');
      });
      document.getElementById('btn-close-bundle').addEventListener('click', () => bundleModal.classList.remove('open'));
      document.getElementById('btn-export-bundle').addEventListener('click', refreshBundleTextarea);

      document.getElementById('btn-copy-bundle').addEventListener('click', () => {
        refreshBundleTextarea();
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(bundleText.value).catch(() => {});
          }
          bundleText.select();
          document.execCommand('copy');
          bundleStatus.textContent = 'Copied JSON to clipboard.';
        } catch (_err) {
          bundleStatus.textContent = 'Clipboard restricted; JSON is in textarea.';
        }
      });

      document.getElementById('btn-download-bundle').addEventListener('click', () => {
        refreshBundleTextarea();
        const blob = new Blob([bundleText.value], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `quebec_world_v6_jupiter_49npc_bundle_t${state.tick}.json`;
        a.click();
        URL.revokeObjectURL(url);
        bundleStatus.textContent = `Downloaded ${a.download}`;
      });

      document.getElementById('btn-import-bundle').addEventListener('click', () => {
        try {
          const imported = applyPortableBundle(bundleText.value);
          Object.keys(state).forEach((k) => delete state[k]);
          Object.assign(state, imported);
          appendAudit(state, 'BUNDLE_IMPORT', `Imported bundle v${BUNDLE_VERSION}`);
          saveDualStorage(state);
          renderAll();
          bundleStatus.textContent = 'Imported portable bundle.';
        } catch (err) {
          bundleStatus.textContent = `Import error: ${err.message}`;
        }
      });

      document.getElementById('btn-reset').addEventListener('click', () => {
        const fresh = createInitialState();
        Object.keys(state).forEach((k) => delete state[k]);
        Object.assign(state, fresh);
        saveDualStorage(state);
        renderAll();
      });

      const pitchReportModal = document.getElementById('pitch-report-modal');
      document.getElementById('btn-pitch-report').addEventListener('click', () => {
        pitchReportModal.classList.add('open');
        renderPitchReportModal();
      });
      document.getElementById('btn-close-pitch-report').addEventListener('click', () => {
        pitchReportModal.classList.remove('open');
      });
      document.getElementById('btn-refresh-pitch-report').addEventListener('click', renderPitchReportModal);
      document.getElementById('btn-batch-readiness').addEventListener('click', runBatchDemoReadinessPass);
      document.getElementById('btn-export-pitch-txt').addEventListener('click', () => exportPitchReport('txt'));
      document.getElementById('btn-export-pitch-json').addEventListener('click', () => exportPitchReport('json'));

      let dragging = false;
      let dragMoved = false;
      let lastX = 0;
      let downX = 0;
      let downY = 0;
      viewportEl.addEventListener('pointerdown', (e) => {
        dragging = true;
        dragMoved = false;
        lastX = e.clientX;
        downX = e.clientX;
        downY = e.clientY;
      });
      window.addEventListener('pointerup', (e) => {
        if (dragging && !dragMoved && Math.hypot(e.clientX - downX, e.clientY - downY) < 6) {
          handleViewportTapSelect(e.clientX, e.clientY, viewportEl, false);
        }
        dragging = false;
      });
      window.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        if (Math.abs(e.clientX - lastX) > 2) dragMoved = true;
        camAngle -= (e.clientX - lastX) * 0.008;
        lastX = e.clientX;
        renderViewport();
      });

      let pipDragging = false;
      let pipDragMoved = false;
      let pipLastX = 0;
      let pipDownX = 0;
      let pipDownY = 0;
      pipViewportEl.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        pipDragging = true;
        pipDragMoved = false;
        pipLastX = e.clientX;
        pipDownX = e.clientX;
        pipDownY = e.clientY;
      });
      window.addEventListener('pointerup', (e) => {
        if (pipDragging && !pipDragMoved && Math.hypot(e.clientX - pipDownX, e.clientY - pipDownY) < 6) {
          handleViewportTapSelect(e.clientX, e.clientY, pipViewportEl, true);
        }
        pipDragging = false;
      });
      window.addEventListener('pointermove', (e) => {
        if (!pipDragging) return;
        if (Math.abs(e.clientX - pipLastX) > 2) pipDragMoved = true;
        pipAngle -= (e.clientX - pipLastX) * 0.012;
        pipLastX = e.clientX;
        renderViewport();
      });

      let lastTime = performance.now();
      let acc = 0;
      function loop(now) {
        const dt = Math.min(0.25, (now - lastTime) / 1000);
        lastTime = now;
        if (!state.paused) {
          acc += dt * state.speed;
          while (acc >= 1.0) {
            acc -= 1.0;
            stepSimulation(1);
          }
        }
        renderViewport();
        renderLiveJupiterMapCanvas();
        requestAnimationFrame(loop);
      }

      window.QBC_JUPITER_COMPLETE = {
        getState: () => state,
        getBundle: () => buildPortableBundle(state),
        getPitchReport: () => computeSectorReadinessReport(state),
        runBatchReadiness: () => runBatchDemoReadinessPass(),
        dispatchCorridor: (corridorKey = 'LAND_ROADS_BRIDGES', rerouteAll = false) => dispatchCorridorProfile(corridorKey, rerouteAll),
        triggerFailoverDrill: () => {
          setFailoverDrillPhase(state, 1, true);
          saveDualStorage(state);
          renderAll();
        },
        cycleEventSlot: () => {
          applyActiveEventSlot(state, (state.eventSchedule?.activeSlotIndex || 0) + 1, true);
          saveDualStorage(state);
          renderAll();
        },
        simulateSsePacket: () => simulateLocalSseTelemetryPacket(),
        step: (n = 1) => stepSimulation(n),
        getTelemetry: () => computeTelemetry(state)
      };

      window.addEventListener('load', () => {
        initThreeIfAvailable();
        applyActiveEventSlot(state, state.eventSchedule?.activeSlotIndex || 0, false);
        saveDualStorage(state);
        renderAll();
        probeGateway8787();
        requestAnimationFrame(loop);
      });
    })();
  </script>
</body>
</html>
