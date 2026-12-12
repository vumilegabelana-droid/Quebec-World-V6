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

      if (typeof onPassIssued === 'function') {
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

}
