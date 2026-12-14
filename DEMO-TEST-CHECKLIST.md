# Full 3D Demo — Acceptance Checklist

**Fixed launch URL:** https://vumilegabelana-droid.github.io/Quebec-World-V6/

**Candidate status:** pending manual desktop and mobile testing. Do not call the build locked or tested until all applicable checks below pass.

## Before testing

- [ ] Confirm the GitHub Pages workflow for the candidate commit completed successfully: [Pages workflow runs](https://github.com/vumilegabelana-droid/Quebec-World-V6/actions/workflows/pages/pages-build-deployment).
- [ ] Open the fixed launch URL in a fresh browser tab after deployment; use a hard refresh if an older cached page appears.
- [ ] Confirm an internet connection and WebGL support. The Three.js modules load from a CDN.
- [ ] Record test date, candidate commit SHA, device model/OS, browser name/version, and tester.

## Desktop (Chrome and Safari where available)

- [ ] Root URL opens the full 3D world and does not show a blank page or WebGL error.
- [ ] Initial camera shows the world overview with streets and buildings visible.
- [ ] Orbit by dragging and zoom in/out; confirm controls remain responsive.
- [ ] Select several buildings from the Grid-01—24 list and by clicking visible building geometry.
- [ ] Select Landmark-01 and confirm its camera focus and label.
- [ ] Open Lobby-01, Office-01, Conference-01, and Bedroom-01; confirm each room renders.
- [ ] Exit each room and confirm the selected building/landmark and street context return.
- [ ] Use World Overview and Street controls; resize the browser window and confirm the canvas adapts.
- [ ] Check browser console for uncaught errors or failed Three.js imports.

## Mobile (at least one iOS Safari and one Android Chrome device, if available)

- [ ] Open the same fixed root URL in the full browser, not an in-app webview.
- [ ] Confirm the 3D world loads, with no overflow covering all scene controls.
- [ ] Test touch orbit, pinch zoom, building selection, Landmark-01, and room entry/exit.
- [ ] Confirm labels and buttons are legible, tappable, and do not block the central scene.
- [ ] Rotate the device between portrait and landscape; confirm the scene resizes.
- [ ] Leave the scene open for at least two minutes; check for browser reload, severe lag, or device overheating.

## Record results

- Desktop result: **pending**
- Mobile result: **pending**
- Candidate commit SHA: **pending**
- Test date / tester: **pending**
- Devices and browser versions: **pending**
- Known issues / notes: **none recorded yet**

## Lock decision

When every applicable test passes, update this import http from 'node:http';
import { randomUUID } from 'node:crypto';

const PORT = Number(process.env.PORT || 8787);
const MAX_BODY_BYTES = 1_000_000;
const clients = new Set();
const events = [];
const devices = new Map();
const ledger = [];
const complianceChecks = [
  {
    checkId: 'COMP-DEMO-001',
    domain: 'Release Scope',
    status: 'PASSED',
    scope: '6.0.0-demo1',
    notes: 'Operating demo scope active.'
  },
  {
    checkId: 'COMP-SYNC-002',
    domain: 'Telemetry & Reporting',
    status: 'PASSED',
    notes: 'Session reports and summaries synced to Google Drive.'
  },
  {
    checkId: 'COMP-LEDGER-003',
    domain: 'Financial Integrity',
    status: 'PASSED',
    notes: 'Multi-currency (QBC, ZAR, USD) ledger tracking enabled.'
  }
];

const suppliers = new Map([
  ['SUP-GLD-01', { id: 'SUP-GLD-01', name: 'Glendale Ore & Alloy Extraction', district: 'Glendale', specialties: ['raw_ore', 'iron_parts', 'alloy_plate'], status: 'Active' }],
  ['SUP-SDT-02', { id: 'SUP-SDT-02', name: 'Sandton Silicon & Relay Supply', district: 'Sandton', specialties: ['refined_silicon', 'copper_coil', 'relay_coil'], status: 'Active' }],
  ['SUP-JHB-03', { id: 'SUP-JHB-03', name: 'CBD Glass, Display & Sensor Works', district: 'Johannesburg CBD', specialties: ['glass_panel', 'smart_tv_unit', 'sensor_modules'], status: 'Active' }],
  ['SUP-PWR-04', { id: 'SUP-PWR-04', name: 'Grid Cell & Energy Logistics', district: 'Glendale / Sandton', specialties: ['energy_cell', 'fusion_relay_parts'], status: 'Active' }]
]);

const directoryClients = new Map([
  ['CLT-ENT-101', { id: 'CLT-ENT-101', type: 'Corporate Tenant & Operator', districts: ['Sandton', 'Johannesburg CBD'], tier: 'Tier 3 - Tier 4', currencies: ['ZAR', 'USD', 'QBC'] }],
  ['CLT-MNF-102', { id: 'CLT-MNF-102', type: 'Manufacturing & Fleet Partner', districts: ['Glendale'], tier: 'Tier 2 - Tier 3', currencies: ['ZAR', 'QBC'] }],
  ['CLT-RSL-103', { id: 'CLT-RSL-103', type: 'District Retail & Media Client', districts: ['Johannesburg CBD'], tier: 'Tier 1 - Tier 2', currencies: ['ZAR', 'QBC'] }],
  ['CLT-TST-104', { id: 'CLT-TST-104', type: 'Demo Tester & Sponsor Preview', districts: ['Johannesburg CBD', 'Sandton', 'Glendale'], tier: 'Demo Sandbox', currencies: ['QBC'] }]
]);

const bankAccounts = new Map([
  ['ACC-QBC-001', { accountId: 'ACC-QBC-001', holder: 'Quebec Supercomputer & Grid Treasury', balances: { QBC: 1000000, ZAR: 250000, USD: 15000 } }],
  ['ACC-SUP-GLD-01', { accountId: 'ACC-SUP-GLD-01', holder: 'Glendale Ore & Alloy Extraction', balances: { QBC: 25000, ZAR: 40000, USD: 0 } }],
  ['ACC-SUP-SDT-02', { accountId: 'ACC-SUP-SDT-02', holder: 'Sandton Silicon & Relay Supply', balances: { QBC: 25000, ZAR: 35000, USD: 0 } }],
  ['ACC-SUP-JHB-03', { accountId: 'ACC-SUP-JHB-03', holder: 'CBD Glass, Display & Sensor Works', balances: { QBC: 20000, ZAR: 30000, USD: 0 } }],
  ['ACC-CLT-ENT-101', { accountId: 'ACC-CLT-ENT-101', holder: 'Corporate Tenant & Operator', balances: { QBC: 50000, ZAR: 120000, USD: 8500 } }],
  ['ACC-CLT-MNF-102', { accountId: 'ACC-CLT-MNF-102', holder: 'Manufacturing & Fleet Partner', balances: { QBC: 40000, ZAR: 80000, USD: 0 } }],
  ['ACC-CLT-RSL-103', { accountId: 'ACC-CLT-RSL-103', holder: 'District Retail & Media Client', balances: { QBC: 15000, ZAR: 25000, USD: 0 } }],
  ['ACC-CLT-TST-104', { accountId: 'ACC-CLT-TST-104', holder: 'Demo Tester & Sponsor Preview', balances: { QBC: 5000, ZAR: 0, USD: 0 } }]
]);

let lastSync = null;

const CORS_HEADERS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET,POST,OPTIONS',
  'access-control-allow-headers': 'Content-Type'
};

const send = (res, status, obj) => {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', ...CORS_HEADERS });
  res.end(JSON.stringify(obj));
};

function applyBankTransfer(entry) {
  const amt = Number(entry.amount || 0);
  const curr = entry.currency || 'QBC';
  if (!Number.isFinite(amt) || amt <= 0) return;

  const fromAcc = entry.accountFrom ? bankAccounts.get(entry.accountFrom) : null;
  const toAcc = entry.accountTo ? bankAccounts.get(entry.accountTo) : null;

  if (fromAcc) {
    fromAcc.balances[curr] = (fromAcc.balances[curr] ?? 0) - amt;
  }
  if (toAcc) {
    toAcc.balances[curr] = (toAcc.balances[curr] ?? 0) + amt;
  }

  ledger.push({
    ledgerId: entry.ledgerId || `LED-${randomUUID().slice(0, 8)}`,
    category: entry.category || 'TRANSFER',
    accountFrom: entry.accountFrom || null,
    accountTo: entry.accountTo || null,
    amount: amt,
    currency: curr,
    district: entry.district || 'All Demo Districts',
    ref: entry.ref || null,
    recordedAt: new Date().toISOString()
  });
  if (ledger.length > 500) ledger.shift();
}

function buildMarkdownReport(title = 'Quebec World V6 - Session & Ops Report') {
  const now = new Date().toISOString();
  const lines = [
    `# ${title}`,
    '',
    `**Generated At:** ${now}`,
    `**Release Scope:** 6.0.0-demo1 (Operating Demo)`,
    `**Service:** QUEBEC SUPERCOMPUTER GATEWAY (v034.3)`,
    `**Last City Sync:** ${lastSync || 'None yet'}`,
    '',
    '## Active Devices & Machines',
    `- Total tracked entities: ${devices.size}`,
    ...[...devices.values()].map((d) => `- \`${d.id}\` (${d.category || 'device'}): ${JSON.stringify(d.state || {})}`),
    '',
    '## Suppliers & Clients',
    `- Suppliers: ${suppliers.size} | Clients: ${directoryClients.size}`,
    ...[...suppliers.values()].map((s) => `- Supplier \`${s.id}\` (${s.name}) — ${s.district} [${s.status}]`),
    ...[...directoryClients.values()].map((c) => `- Client \`${c.id}\` (${c.type}) — ${c.tier}`),
    '',
    '## Quebec Bank Accounts & Recent Ledger',
    ...[...bankAccounts.values()].map((a) => `- \`${a.accountId}\` (${a.holder}): QBC=${a.balances.QBC}, ZAR=${a.balances.ZAR}, USD=${a.balances.USD}`),
    ...ledger.slice(-10).map((l) => `- ${l.ledgerId}: ${l.category} ${l.amount} ${l.currency} (${l.accountFrom || 'SYS'} -> ${l.accountTo || 'SYS'})`),
    '',
    '## Compliance Checks',
    ...complianceChecks.map((c) => `- \`${c.checkId}\` [${c.domain}]: **${c.status}** — ${c.notes}`),
    '',
    '## Recent World Events (Last 15)',
    ...events.slice(-15).map((e) => `- [${e.receivedAt}] \`${e.type || 'EVENT'}\` (${e.deviceId || e.district || 'world'}): ${JSON.stringify(e)}`)
  ];
  return lines.join('\n');
}

const server = http.createServer((req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, CORS_HEADERS);
    return res.end();
  }

  const url = new URL(req.url, `http://localhost:${PORT}`);

  if (url.pathname === '/api/v1/world/health' && req.method === 'GET') {
    return send(res, 200, {
      ok: true,
      service: 'QUEBEC SUPERCOMPUTER GATEWAY',
      version: '034.3',
      status: 'online',
      lastSync,
      deviceCount: devices.size,
      supplierCount: suppliers.size,
      clientCount: directoryClients.size,
      ledgerCount: ledger.length,
      lastEventCount: events.length,
      serverTime: new Date().toISOString()
    });
  }

  if (url.pathname === '/api/v1/devices' && req.method === 'GET') {
    const category = url.searchParams.get('category');
    const district = url.searchParams.get('district');
    const list = [...devices.values()].filter((d) => {
      if (category && d.category !== category) return false;
      if (district && Array.isArray(d.districts) && !d.districts.includes(district)) return false;
      return true;
    });
    return send(res, 200, { ok: true, count: list.length, devices: list });
  }

  if (url.pathname === '/api/v1/suppliers' && req.method === 'GET') {
    return send(res, 200, { ok: true, count: suppliers.size, suppliers: [...suppliers.values()] });
  }

  if (url.pathname === '/api/v1/clients' && req.method === 'GET') {
    return send(res, 200, { ok: true, count: directoryClients.size, clients: [...directoryClients.values()] });
  }

  if (url.pathname === '/api/v1/bank/accounts' && req.method === 'GET') {
    return send(res, 200, { ok: true, count: bankAccounts.size, accounts: [...bankAccounts.values()] });
  }

  if (url.pathname === '/api/v1/bank/ledger' && req.method === 'GET') {
    return send(res, 200, { ok: true, count: ledger.length, ledger: ledger.slice(-100) });
  }

  if (url.pathname === '/api/v1/compliance' && req.method === 'GET') {
    return send(res, 200, { ok: true, checks: complianceChecks });
  }

  if (url.pathname === '/api/v1/reports/generate' && req.method === 'POST') {
    return readBody(req, res, (data) => {
      const title = data.title || `Quebec World V6 - Report (${new Date().toISOString().slice(0, 10)})`;
      const markdown = buildMarkdownReport(title);
      send(res, 200, { ok: true, title, markdown });
    });
  }

  if (url.pathname === '/api/v1/world/stream' && req.method === 'GET') {
    res.writeHead(200, {
      'content-type': 'text/event-stream',
      'cache-control': 'no-cache',
      'connection': 'keep-alive',
      ...CORS_HEADERS
    });
    res.write('retry: 5000\n\n');
    res.write(`data: ${JSON.stringify({ type: 'DEVICES_SNAPSHOT', devices: [...devices.values()] })}\n\n`);
    clients.add(res);
    req.on('close', () => clients.delete(res));
    return;
  }

  if (url.pathname === '/api/v1/city/snapshot' && req.method === 'POST') {
    return readBody(req, res, (data) => {
      lastSync = new Date().toISOString();
      const syncId = randomUUID();
      broadcast({ type: 'CITY_SNAPSHOT_ACK', syncId, city: data.city, module: data.module, at: lastSync });
      send(res, 200, { ok: true, syncId, received: true, at: lastSync });
    });
  }

  if (url.pathname === '/api/v1/world/events' && req.method === 'POST') {
    return readBody(req, res, (data) => {
      const now = new Date().toISOString();
      const event = { eventId: randomUUID(), ...data, receivedAt: now };

      if (data.deviceId) {
        const prev = devices.get(data.deviceId) || { id: data.deviceId, state: {}, metrics: {} };
        devices.set(data.deviceId, {
          ...prev,
          id: data.deviceId,
          name: data.name ?? prev.name,
          category: data.category ?? prev.category,
          subCategory: data.subCategory ?? prev.subCategory,
          districts: data.districts ?? prev.districts,
          state: { ...prev.state, ...(data.state || {}) },
          metrics: { ...prev.metrics, ...(data.metrics || {}) },
          updatedAt: now
        });
      }

      if (data.type === 'BANK_LEDGER_ENTRY') {
        applyBankTransfer(data);
      }

      if (data.type === 'SUPPLIER_UPDATE' && data.supplier?.id) {
        suppliers.set(data.supplier.id, { ...(suppliers.get(data.supplier.id) || {}), ...data.supplier });
      }

      if (data.type === 'CLIENT_UPDATE' && data.client?.id) {
        directoryClients.set(data.client.id, { ...(directoryClients.get(data.client.id) || {}), ...data.client });
      }

      if (data.type === 'COMPLIANCE_CHECKPOINT' && data.checkId) {
        complianceChecks.push({
          checkId: data.checkId,
          domain: data.domain || 'Compliance',
          status: data.status || 'RECORDED',
          notes: data.notes || '',
          recordedAt: now
        });
      }

      events.push(event);
      if (events.length > 500) events.shift();
      broadcast(event);
      send(res, 202, { ok: true, eventId: event.eventId, accepted: true });
    });
  }

  if (url.pathname === '/api/v1/world/events' && req.method === 'GET') {
    return send(res, 200, { ok: true, events: events.slice(-50) });
  }

  send(res, 404, { ok: false, error: 'Not found' });
});

function readBody(req, res, cb) {
  let raw = '';
  let aborted = false;
  req.on('data', (c) => {
    if (aborted) return;
    raw += c;
    if (Buffer.byteLength(raw, 'utf8') > MAX_BODY_BYTES) {
      aborted = true;
      send(res, 413, { ok: false, error: 'Payload too large' });
      req.destroy();
    }
  });
  req.on('end', () => {
    if (aborted) return;
    try {
      cb(raw ? JSON.parse(raw) : {});
    } catch {
      send(res, 400, { ok: false, error: 'Invalid JSON' });
    }
  });
}

function broadcast(data) {
  const msg = `data: ${JSON.stringify(data)}\n\n`;
  for (const c of clients) {
    if (c.writableEnded || c.destroyed) {
      clients.delete(c);
      continue;
    }
    try {
      c.write(msg);
    } catch {
      clients.delete(c);
    }
  }
}

server.listen(PORT, '0.0.0.0', () => {
  console.log(`QUEBEC SUPERCOMPUTER GATEWAY listening on http://localhost:${PORT}`);
}); with the tested commit SHA and actual device/browser results. Freeze that candidate for sponsor demos. Keep further code changes on a development branch until the checklist is rerun and a new demo candidate is accepted.
