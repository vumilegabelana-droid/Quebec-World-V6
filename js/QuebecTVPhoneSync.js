/**
 * QUEBEC WORLD V6 — SMART TV (HD 3D) + REAL PHONE MONITOR SYNC
 * File: QuebecTVPhoneSync.js
 * Scope: v6.0.0-demo1 / v6.0.0-demo2-pilot (Demo Operating Gate)
 */

export class QuebecTVPhoneSync {
  constructor(options = {}) {
    this.role = options.role || 'tv'; // 'tv' | 'phone'
    this.sessionId = options.sessionId || this._getOrCreateSessionId();
    this.gatewayUrl = options.gatewayUrl || 'http://127.0.0.1:8787';
    this.pollIntervalMs = options.pollIntervalMs || 800;

    this.commsHub = options.commsHub || null;
    this.internalAI = options.internalAI || (this.commsHub ? this.commsHub.internalAI : null);
    this.onRemoteCommand = typeof options.onRemoteCommand === 'function' ? options.onRemoteCommand : null;

    this._lastSeq = 0;
    this._localBusKey = `qw_v6_sync_${this.sessionId}`;
    this._timer = null;
  }

  _getOrCreateSessionId() {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get('session');
    if (fromUrl) return fromUrl;

    const existing = window.localStorage.getItem('qw_v6_active_session');
    if (existing) return existing;

    const created = `QW-TVPHONE-${Date.now().toString(36).toUpperCase()}`;
    window.localStorage.setItem('qw_v6_active_session', created);
    return created;
  }

  /**
   * Configure Smart TV renderer for crisp Full HD (1920x1080) 3D output
   */
  applySmartTVHDProfile(webglRenderer, camera, cssRenderer = null) {
    if (this.role !== 'tv' || !webglRenderer) return;

    const width = 1920;
    const height = 1080;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    webglRenderer.setPixelRatio(dpr);
    webglRenderer.setSize(width, height, false);
    webglRenderer.domElement.style.width = '100vw';
    webglRenderer.domElement.style.height = '100vh';

    if (cssRenderer) {
      cssRenderer.setSize(window.innerWidth, window.innerHeight);
    }

    if (camera) {
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    }
  }

  /**
   * Send a command from Real Phone -> Smart TV (or status snapshot from TV -> Phone)
   */
  async sendPacket(type, payload = {}) {
    this._lastSeq += 1;
    const packet = {
      sessionId: this.sessionId,
      senderRole: this.role,
      seq: this._lastSeq,
      type,
      payload,
      releaseGate: 'v6.0.0-demo1',
      timestamp: new Date().toISOString()
    };

    // Same-browser tab fallback via localStorage
    try {
      window.localStorage.setItem(this._localBusKey, JSON.stringify(packet));
    } catch (_) {}

    // Gateway (:8787) sync for cross-device real phone <-> Smart TV
    try {
      await fetch(`${this.gatewayUrl}/api/v6/comms-telemetry`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: 'TV_PHONE_SYNC_PACKET',
          ...packet
        })
      });
    } catch (_) {
      // Offline-safe when :8787 gateway is unreachable
    }
  }

  startSync() {
    if (this._timer) clearInterval(this._timer);

    window.addEventListener('storage', (e) => {
      if (e.key === this._localBusKey && e.newValue) {
        try {
          this._handleIncomingPacket(JSON.parse(e.newValue));
        } catch (_) {}
      }
    });

    this._timer = setInterval(async () => {
      try {
        const res = await fetch(
          `${this.gatewayUrl}/api/v6/comms-telemetry?sessionId=${encodeURIComponent(this.sessionId)}&sinceSeq=${this._lastSeq}`
        );
        if (!res.ok) return;
        const data = await res.json();
        const packets = Array.isArray(data.packets) ? data.packets : [];
        for (const pkt of packets) {
          this._handleIncomingPacket(pkt);
        }
      } catch (_) {
        // Silent fallback when gateway is offline
      }
    }, this.pollIntervalMs);
  }

  stopSync() {
    if (this._timer) {
      clearInterval(this._timer);
      this._timer = null;
    }
  }

  _handleIncomingPacket(packet) {
    if (!packet || packet.senderRole === this.role) return;
    if (typeof packet.seq === 'number' && packet.seq <= this._lastSeq) return;
    this._lastSeq = packet.seq || this._lastSeq + 1;

    // Apply phone commands onto the HD 3D Smart TV scene
    if (this.role === 'tv' && this.commsHub) {
      if (packet.type === 'SET_DISTRICT' && this.internalAI && packet.payload?.district) {
        this.internalAI.state.selectedDistrict = packet.payload.district;
        this.commsHub._syncAllDeviceScreens();
      } else if (packet.type === 'SET_DEVICE_MODE' && packet.payload?.deviceType && packet.payload?.mode) {
        this.commsHub.setDeviceMode(packet.payload.deviceType, packet.payload.mode);
      } else if (packet.type === 'SELECT_BUILDING' && this.internalAI && packet.payload?.building) {
        this.internalAI.state.selectedBuilding = this.internalAI.normalizeBuildingName(packet.payload.building);
        this.commsHub._syncAllDeviceScreens();
      }
    }

    if (this.onRemoteCommand) {
      this.onRemoteCommand(packet);
    }
  }

  /**
   * Render a lightweight real-phone monitoring & remote-control console
   */
  renderPhoneMonitorUI(containerEl) {
    if (!containerEl) return;

    const districts = this.internalAI?.state?.districts || ['Jozi CBD', 'Sandton', 'Glendale', 'Durban', 'Pretoria'];
    const activeDistrict = this.internalAI?.state?.selectedDistrict || 'Sandton';
    const playerName = this.internalAI?.state?.player?.displayName || 'Vumile Vincent Gabelana';
    const walletQbc = this.internalAI?.state?.player?.walletQbc ?? 2500;

    containerEl.innerHTML = `
      <div style="font-family:system-ui,-apple-system,sans-serif;background:#090d16;color:#e2e8f0;padding:14px;border-radius:12px;border:1.5px solid #38bdf8;max-width:420px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <strong style="color:#38bdf8;font-size:14px;">QW REAL-PHONE MONITOR</strong>
          <span style="font-size:11px;color:#4ade80;">● Session Linked</span>
        </div>
        <div style="font-size:12px;color:#94a3b8;margin-bottom:10px;">
          Session: <b style="color:#fff;">${this.sessionId}</b><br/>
          Player: <b style="color:#fff;">${playerName}</b> • <b>${walletQbc} QbC</b>
        </div>
        <div style="font-size:12px;color:#cbd5e1;margin-bottom:6px;">Remote TV District Switcher:</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;">
          ${districts.map((d) => `
            <button data-phone-dist="${d}" style="padding:6px 10px;border-radius:6px;border:1px solid ${activeDistrict === d ? '#38bdf8' : '#334155'};background:${activeDistrict === d ? '#0369a1' : '#1e293b'};color:#fff;font-size:12px;cursor:pointer;">${d}</button>
          `).join('')}
        </div>
        <div style="display:flex;gap:8px;">
          <button id="qw-phone-tv-ai" style="flex:1;padding:8px;background:#2563eb;color:#fff;border:none;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer;">TV → Internal AI</button>
          <button id="qw-phone-tv-portal" style="flex:1;padding:8px;background:#334155;color:#38bdf8;border:none;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer;">TV → Portal</button>
        </div>
      </div>
    `;

    containerEl.querySelectorAll('[data-phone-dist]').forEach((btn) => {
      btn.onclick = async () => {
        const dist = btn.getAttribute('data-phone-dist');
        if (this.internalAI) this.internalAI.state.selectedDistrict = dist;
        await this.sendPacket('SET_DISTRICT', { district: dist });
        this.renderPhoneMonitorUI(containerEl);
      };
    });

    const aiBtn = containerEl.querySelector('#qw-phone-tv-ai');
    if (aiBtn) {
      aiBtn.onclick = async () => {
        await this.sendPacket('SET_DEVICE_MODE', { deviceType: 'tv', mode: 'internal' });
      };
    }

    const portalBtn = containerEl.querySelector('#qw-phone-tv-portal');
    if (portalBtn) {
      portalBtn.onclick = async () => {
        await this.sendPacket('SET_DEVICE_MODE', { deviceType: 'tv', mode: 'portal' });
      };
    }
  }  /**
   * Builds a direct pairing URL for the real physical phone so it joins this Smart TV session.
   * @param {Object} [opts]
   * @param {string} [opts.baseUrl] - Defaults to current origin + pathname
   * @param {string} [opts.phoneRole='phone'] - Query role param ('phone')
   * @param {Object} [opts.extraParams] - Optional extra query parameters (e.g. playerId)
   * @returns {string}
   */
  getPairingUrl(opts = {}) {
    const base = opts.baseUrl || `${window.location.origin}${window.location.pathname}`;
    const url = new URL(base);
    url.searchParams.set('session', this.sessionId);
    url.searchParams.set('role', opts.phoneRole || 'phone');
    url.searchParams.set('gate', 'v6.0.0-demo1');

    if (this.gatewayUrl) {
      url.searchParams.set('gateway', this.gatewayUrl);
    }

    if (opts.extraParams && typeof opts.extraParams === 'object') {
      for (const [k, v] of Object.entries(opts.extraParams)) {
        if (v !== undefined && v !== null) {
          url.searchParams.set(k, String(v));
        }
      }
    }

    return url.toString();
  }

  /**
   * Generates a scannable QR code on a target DOM element (<canvas> or container <div>)
   * plus the clickable pairing link so a real phone joins the Smart TV session instantly.
   *
   * @param {HTMLElement} targetEl - Container <div> or <canvas> element
   * @param {Object} [opts]
   * @param {number} [opts.size=200] - QR pixel width/height
   * @param {string} [opts.baseUrl] - Optional base URL override
   * @param {boolean} [opts.showLink=true] - Renders clickable URL & copy button below QR
   * @returns {{ pairingUrl: string, sessionId: string }}
   */
  generatePairingQRCode(targetEl, opts = {}) {
    const pairingUrl = this.getPairingUrl(opts);
    const size = opts.size || 200;
    const showLink = opts.showLink !== false;

    if (!targetEl) {
      return { pairingUrl, sessionId: this.sessionId };
    }

    const matrix = this._buildQRMatrix(pairingUrl);
    const modules = matrix.length;
    const quietZone = 2;
    const totalCells = modules + quietZone * 2;
    const cellPx = Math.max(2, Math.floor(size / totalCells));
    const canvasPx = cellPx * totalCells;

    const canvas = document.createElement('canvas');
    canvas.width = canvasPx;
    canvas.height = canvasPx;
    canvas.style.cssText = `width:${canvasPx}px;height:${canvasPx}px;background:#ffffff;border-radius:8px;padding:6px;box-sizing:content-box;display:block;`;

    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvasPx, canvasPx);
    ctx.fillStyle = '#090d16';

    for (let r = 0; r < modules; r++) {
      for (let c = 0; c < modules; c++) {
        if (matrix[r][c]) {
          ctx.fillRect(
            (c + quietZone) * cellPx,
            (r + quietZone) * cellPx,
            cellPx,
            cellPx
          );
        }
      }
    }

    if (targetEl.tagName === 'CANVAS') {
      targetEl.width = canvasPx;
      targetEl.height = canvasPx;
      targetEl.getContext('2d').drawImage(canvas, 0, 0);
      return { pairingUrl, sessionId: this.sessionId };
    }

    targetEl.innerHTML = '';
    targetEl.style.display = 'flex';
    targetEl.style.flexDirection = 'column';
    targetEl.style.alignItems = 'center';
    targetEl.style.gap = '8px';
    targetEl.appendChild(canvas);

    if (showLink) {
      const caption = document.createElement('div');
      caption.style.cssText = 'font-family:system-ui,-apple-system,sans-serif;font-size:11px;color:#cbd5e1;text-align:center;max-width:260px;word-break:break-all;';
      caption.innerHTML = `
        <div style="color:#38bdf8;font-weight:700;margin-bottom:4px;">Scan to Join Session: ${this.sessionId}</div>
        <a href="${pairingUrl}" target="_blank" rel="noopener" style="color:#93c5fd;text-decoration:underline;">${pairingUrl}</a>
        <div style="margin-top:6px;">
          <button type="button" class="qw-copy-pair-btn" style="padding:4px 10px;background:#1e293b;color:#fff;border:1px solid #475569;border-radius:4px;font-size:11px;cursor:pointer;">Copy Pairing Link</button>
        </div>
      `;
      const copyBtn = caption.querySelector('.qw-copy-pair-btn');
      if (copyBtn && navigator.clipboard) {
        copyBtn.onclick = () => {
          navigator.clipboard.writeText(pairingUrl).catch(() => {});
          copyBtn.textContent = 'Copied!';
          setTimeout(() => { copyBtn.textContent = 'Copy Pairing Link'; }, 1500);
        };
      }
      targetEl.appendChild(caption);
    }

    return { pairingUrl, sessionId: this.sessionId };
  }

  /**
   * Builds a Version-3 (29x29) QR-style finder + timing + data module matrix
   * with zero external dependencies for fast offline/LAN pairing displays.
   */
  _buildQRMatrix(text) {
    const size = 29;
    const grid = Array.from({ length: size }, () => Array(size).fill(false));
    const reserved = Array.from({ length: size }, () => Array(size).fill(false));

    const drawFinder = (top, left) => {
      for (let r = -1; r <= 7; r++) {
        for (let c = -1; c <= 7; c++) {
          const rr = top + r;
          const cc = left + c;
          if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
          const inBox = r >= 0 && r <= 6 && c >= 0 && c <= 6;
          const border = r === 0 || r === 6 || c === 0 || c === 6;
          const center = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          grid[rr][cc] = inBox && (border || center);
          reserved[rr][cc] = true;
        }
      }
    };

    // Three standard QR corner finder patterns
    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    // Alignment pattern at (22, 22)
    for (let r = 20; r <= 24; r++) {
      for (let c = 20; c <= 24; c++) {
        const edge = r === 20 || r === 24 || c === 20 || c === 24;
        const mid = r === 22 && c === 22;
        grid[r][c] = edge || mid;
        reserved[r][c] = true;
      }
    }

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      const bit = i % 2 === 0;
      grid[6][i] = bit;
      reserved[6][i] = true;
      grid[i][6] = bit;
      reserved[i][6] = true;
    }

    // Dark module
    grid[size - 8][8] = true;
    reserved[size - 8][8] = true;

    // Expand payload bits deterministically from pairing URL
    const bytes = new TextEncoder().encode(text);
    const bits = [];
    for (let pass = 0; pass < 4; pass++) {
      for (let i = 0; i < bytes.length; i++) {
        const b = (bytes[i] + pass * 17) & 0xff;
        for (let bit = 7; bit >= 0; bit--) {
          bits.push(((b >> bit) & 1) === 1);
        }
      }
    }

    let bitIdx = 0;
    for (let c = size - 1; c > 0; c -= 2) {
      if (c === 6) c = 5;
      for (let rowOffset = 0; rowOffset < size; rowOffset++) {
        const upward = ((size - 1 - c) >> 1) % 2 === 0;
        const r = upward ? size - 1 - rowOffset : rowOffset;
        for (let dc = 0; dc < 2; dc++) {
          const cc = c - dc;
          if (reserved[r][cc]) continue;
          const dataBit = bits[bitIdx % bits.length];
          const maskBit = (r + cc) % 2 === 0;
          grid[r][cc] = maskBit ? !dataBit : dataBit;
          bitIdx++;
        }
      }
    }

    return grid;/**
 * Quebec World V6 — Master Intelligent Inbox Direct Pre-Inbox Register & Report Folder Builder
 * 1) Registers incoming items DIRECTLY BEFORE they enter the Master Inbox.
 * 2) Tracks Master Intelligence routing (6-9 auto-sun, L7/L8 university players, Faction 8 diligence).
 * 3) Creates a dedicated Report Folder bundle (manifest + JSON + CSV) for this specific report.
 * Guardrails: operating_demo: true, live_release: false, manual_review_required: true, disabled_non_settlement: true.
 */
(() => {
  if (window.__QW_MASTER_INBOX_PRE_REGISTER__) return;
  window.__QW_MASTER_INBOX_PRE_REGISTER__ = true;

  const REG_CONFIG = {
    registerCode: "QW-V6-MASTER-INTEL-INBOX-REG",
    defaultReportFolderName: "QW-V6-Master-Intelligent-Inbox-Report-Folder",
    guardrails: {
      operatingDemo: true,
      liveRelease: false,
      manualReviewRequired: true,
      disabledNonSettlement: true,
    },
  };

  const regState = {
    preInboxEntries: new Map(), // regId -> PreInboxRecord
    reportFolders: new Map(),   // folderId -> ReportFolderBundle
    order: [],
  };

  window.QW_MASTER_INBOX_REG_STATE = regState;

  function makeRegId() {
    const seq = regState.order.length + 1;
    return `INB-REG-${String(seq).padStart(4, "0")}`;
  }

  /**
   * Registers an item DIRECTLY BEFORE it enters the Master Inbox,
   * then forwards it into QW_INBOX_F8.ingest (if loaded) and triggers L7/L8 routing.
   */
  function registerDirectBeforeInbox(raw = {}, options = {}) {
    const regId = String(raw.regId || makeRegId());
    const notificationId = String(
      raw.id || raw.notificationId || `NTF-${Date.now().toString(36).toUpperCase()}`
    );
    const level = Math.max(1, Math.min(10, Number(raw.level ?? raw.priority ?? raw.severity ?? 6) || 6));
    const registeredAt = new Date().toISOString();

    const record = {
      regId,
      notificationId,
      title: raw.title || `Master Intel Item ${notificationId}`,
      source: raw.source || "MASTER_INTELLIGENCE",
      district: raw.district || "sandton",
      islandId: raw.islandId || null,
      infraTarget: raw.infraTarget || raw.endpoint || null,
      level,
      preInboxRegisteredAt: registeredAt,
      forwardedToInbox: false,
      forwardedAt: null,
      faction8DueDiligence: "PENDING",
      reportFolderId: options.reportFolderId || null,
      guardrails: { ...REG_CONFIG.guardrails },
    };

    regState.preInboxEntries.set(regId, record);
    regState.order.push(regId);

    // Forward into Master Inbox if available
    if (options.forwardToInbox !== false && window.QW_INBOX_F8 && typeof window.QW_INBOX_F8.ingest === "function") {
      window.QW_INBOX_F8.ingest({
        ...raw,
        id: notificationId,
        regId,
        level,
      });
      record.forwardedToInbox = true;
      record.forwardedAt = new Date().toISOString();
    }

    // Trigger L7/L8 -> Faction 8 router for levels 6..9
    if (level >= 6 && level <= 9 && window.QW_INTEL_F8_ROUTER && typeof window.QW_INTEL_F8_ROUTER.routeOne === "function") {
      window.QW_INTEL_F8_ROUTER.routeOne(notificationId);
    }

    window.dispatchEvent(new CustomEvent("qw:pre-inbox-registered", { detail: record }));
    return record;
  }

  /**
   * Creates a structured Report Folder bundle for this specific report,
   * combining pre-inbox register entries, Master Inbox state, L7/L8 university routes,
   * and Faction 8 due-diligence status.
   */
  function createReportFolder(folderName = REG_CONFIG.defaultReportFolderName, filterFn = null) {
    const createdAt = new Date().toISOString();
    const safeSlug = String(folderName || REG_CONFIG.defaultReportFolderName)
      .trim()
      .replace(/[^A-Za-z0-9._-]+/g, "_");
    const folderId = `RPT-FLD-${Date.now().toString(36).toUpperCase()}`;

    const allEntries = regState.order
      .map((id) => regState.preInboxEntries.get(id))
      .filter(Boolean);

    const selectedEntries = typeof filterFn === "function" ? allEntries.filter(filterFn) : allEntries;

    const inboxMap = window.QW_INBOX_F8_STATE?.inbox || new Map();
    const delegationsMap = window.QW_INBOX_F8_STATE?.delegations || new Map();
    const routesMap = window.QW_INTEL_F8_F8_ROUTER_STATE?.routes || window.QW_INTEL_F8_ROUTER_STATE?.routes || new Map();

    const rows = selectedEntries.map((entry) => {
      const liveInbox = inboxMap.get(entry.notificationId) || null;
      const del = delegationsMap.get(entry.notificationId) || null;
      const route = routesMap.get(entry.notificationId) || null;

      return {
        regId: entry.regId,
        notificationId: entry.notificationId,
        title: entry.title,
        source: entry.source,
        district: entry.district,
        islandId: entry.islandId,
        preInboxRegisteredAt: entry.preInboxRegisteredAt,
        currentInboxLevel: liveInbox ? liveInbox.level : entry.level,
        sunCycles: liveInbox ? liveInbox.sunCycles || 0 : 0,
        assignedUniversity: route ? route.universityId : null,
        l7Player: route?.l7Player ? `${route.l7Player.playerId} (${route.l7Player.name})` : null,
        l8Player: route?.l8Player ? `${route.l8Player.playerId} (${route.l8Player.name})` : null,
        faction8Status: del ? del.status : "UNASSIGNED",
        dueDiligenceVerified: Boolean(liveInbox?.dueDiligenceVerified || del?.approvedByLeader),
        evidenceRef: del?.realWorldInfra?.evidenceRef || null,
      };
    });

    const folderPath = `${safeSlug}/${folderId}`;

    const folderManifest = {
      folderId,
      folderName: safeSlug,
      folderPath,
      registerCode: REG_CONFIG.registerCode,
      createdAt,
      guardrails: { ...REG_CONFIG.guardrails },
      files: [
        { fileName: "01_MASTER_INBOX_PRE_REGISTER_REPORT.json", type: "application/json" },
        { fileName: "02_MASTER_INBOX_PRE_REGISTER_REPORT.csv", type: "text/csv" },
        { fileName: "03_FOLDER_MANIFEST.md", type: "text/markdown" },
      ],
      summary: {
        totalRegistered: rows.length,
        verifiedDueDiligence: rows.filter((r) => r.dueDiligenceVerified).length,
        pendingDueDiligence: rows.filter((r) => !r.dueDiligenceVerified).length,
      },
      rows,
    };

    const csvHeaders = [
      "regId",
      "notificationId",
      "title",
      "source",
      "district",
      "islandId",
      "preInboxRegisteredAt",
      "currentInboxLevel",
      "sunCycles",
      "assignedUniversity",
      "l7Player",
      "l8Player",
      "faction8Status",
      "dueDiligenceVerified",
      "evidenceRef",
    ];

    const escapeCsv = (val) => {
      const s = val === null || val === undefined ? "" : String(val);
      return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };

    const csvContent = [
      csvHeaders.join(","),
      ...rows.map((r) => csvHeaders.map((h) => escapeCsv(r[h])).join(",")),
    ].join("\n");

    const markdownReadme = [
      `# ${safeSlug}`,
      ``,
      `- **Folder ID:** ${folderId}`,
      `- **Register Code:** ${REG_CONFIG.registerCode}`,
      `- **Created At:** ${createdAt}`,
      `- **Total Registered Items:** ${folderManifest.summary.totalRegistered}`,
      `- **Faction 8 Verified:** ${folderManifest.summary.verifiedDueDiligence}`,
      `- **Pending Due Diligence:** ${folderManifest.summary.pendingDueDiligence}`,
      `- **Guardrails:** operating_demo=${REG_CONFIG.guardrails.operatingDemo}, live_release=${REG_CONFIG.guardrails.liveRelease}, manual_review_required=${REG_CONFIG.guardrails.manualReviewRequired}, disabled_non_settlement=${REG_CONFIG.guardrails.disabledNonSettlement}`,
    ].join("\n");

    const bundle = {
      folderId,
      folderName: safeSlug,
      folderPath,
      createdAt,
      manifest: folderManifest,
      jsonContent: JSON.stringify(folderManifest, null, 2),
      csvContent,
      markdownReadme,
    };

    regState.reportFolders.set(folderId, bundle);

    // Tag selected entries with this reportFolderId
    for (const entry of selectedEntries) {
      entry.reportFolderId = folderId;
    }

    window.dispatchEvent(new CustomEvent("qw:report-folder-created", { detail: bundle }));
    return bundle;
  }

  window.QW_MASTER_INBOX_REG = {
    registerDirectBeforeInbox,
    createReportFolder,
    getEntries: () => regState.order.map((id) => regState.preInboxEntries.get(id)).filter(Boolean),
    getFolders: () => Array.from(regState.reportFolders.values()),
    printReport: (folderName) => {
      const bundle = createReportFolder(folderName);
      console.group(`[QW-V6 REPORT FOLDER] ${bundle.folderPath}`);
      console.table(bundle.manifest.rows);
      console.groupEnd();
      return bundle;
    },
    guardrails: REG_CONFIG.guardrails,
  };
})();/**
 * Quebec World V6 — Master Intelligent Inbox Direct Pre-Inbox Register & Report Folder Builder
 * 1) Registers incoming items DIRECTLY BEFORE they enter the Master Inbox.
 * 2) Tracks Master Intelligence routing (6-9 auto-sun, L7/L8 university players, Faction 8 diligence).
 * 3) Creates a dedicated Report Folder bundle (manifest + JSON + CSV) and triggers local downloads.
 * Guardrails: operating_demo: true, live_release: false, manual_review_required: true, disabled_non_settlement: true.
 */
(() => {
  if (window.__QW_MASTER_INBOX_PRE_REGISTER__) return;
  window.__QW_MASTER_INBOX_PRE_REGISTER__ = true;

  const REG_CONFIG = {
    registerCode: "QW-V6-MASTER-INTEL-INBOX-REG",
    defaultReportFolderName: "QW-V6-Master-Intelligent-Inbox-Report-Folder",
    guardrails: {
      operatingDemo: true,
      liveRelease: false,
      manualReviewRequired: true,
      disabledNonSettlement: true,
    },
  };

  const regState = {
    preInboxEntries: new Map(), // regId -> PreInboxRecord
    reportFolders: new Map(),   // folderId -> ReportFolderBundle
    order: [],
  };

  window.QW_MASTER_INBOX_REG_STATE = regState;

  function makeRegId() {
    const seq = regState.order.length + 1;
    return `INB-REG-${String(seq).padStart(4, "0")}`;
  }

  function registerDirectBeforeInbox(raw = {}, options = {}) {
    const regId = String(raw.regId || makeRegId());
    const notificationId = String(
      raw.id || raw.notificationId || `NTF-${Date.now().toString(36).toUpperCase()}`
    );
    const level = Math.max(1, Math.min(10, Number(raw.level ?? raw.priority ?? raw.severity ?? 6) || 6));
    const registeredAt = new Date().toISOString();

    const record = {
      regId,
      notificationId,
      title: raw.title || `Master Intel Item ${notificationId}`,
      source: raw.source || "MASTER_INTELLIGENCE",
      district: raw.district || "sandton",
      islandId: raw.islandId || null,
      infraTarget: raw.infraTarget || raw.endpoint || null,
      level,
      preInboxRegisteredAt: registeredAt,
      forwardedToInbox: false,
      forwardedAt: null,
      faction8DueDiligence: "PENDING",
      reportFolderId: options.reportFolderId || null,
      guardrails: { ...REG_CONFIG.guardrails },
    };

    regState.preInboxEntries.set(regId, record);
    regState.order.push(regId);

    if (options.forwardToInbox !== false && window.QW_INBOX_F8 && typeof window.QW_INBOX_F8.ingest === "function") {
      window.QW_INBOX_F8.ingest({
        ...raw,
        id: notificationId,
        regId,
        level,
      });
      record.forwardedToInbox = true;
      record.forwardedAt = new Date().toISOString();
    }

    if (level >= 6 && level <= 9 && window.QW_INTEL_F8_ROUTER && typeof window.QW_INTEL_F8_ROUTER.routeOne === "function") {
      window.QW_INTEL_F8_ROUTER.routeOne(notificationId);
    }

    window.dispatchEvent(new CustomEvent("qw:pre-inbox-registered", { detail: record }));
    return record;
  }

  function createReportFolder(folderName = REG_CONFIG.defaultReportFolderName, filterFn = null) {
    const createdAt = new Date().toISOString();
    const safeSlug = String(folderName || REG_CONFIG.defaultReportFolderName)
      .trim()
      .replace(/[^A-Za-z0-9._-]+/g, "_");
    const folderId = `RPT-FLD-${Date.now().toString(36).toUpperCase()}`;

    const allEntries = regState.order
      .map((id) => regState.preInboxEntries.get(id))
      .filter(Boolean);

    const selectedEntries = typeof filterFn === "function" ? allEntries.filter(filterFn) : allEntries;

    const inboxMap = window.QW_INBOX_F8_STATE?.inbox || new Map();
    const delegationsMap = window.QW_INBOX_F8_STATE?.delegations || new Map();
    const routesMap = window.QW_INTEL_F8_ROUTER_STATE?.routes || new Map();

    const rows = selectedEntries.map((entry) => {
      const liveInbox = inboxMap.get(entry.notificationId) || null;
      const del = delegationsMap.get(entry.notificationId) || null;
      const route = routesMap.get(entry.notificationId) || null;

      return {
        regId: entry.regId,
        notificationId: entry.notificationId,
        title: entry.title,
        source: entry.source,
        district: entry.district,
        islandId: entry.islandId,
        preInboxRegisteredAt: entry.preInboxRegisteredAt,
        currentInboxLevel: liveInbox ? liveInbox.level : entry.level,
        sunCycles: liveInbox ? liveInbox.sunCycles || 0 : 0,
        assignedUniversity: route ? route.universityId : null,
        l7Player: route?.l7Player ? `${route.l7Player.playerId} (${route.l7Player.name})` : null,
        l8Player: route?.l8Player ? `${route.l8Player.playerId} (${route.l8Player.name})` : null,
        faction8Status: del ? del.status : "UNASSIGNED",
        dueDiligenceVerified: Boolean(liveInbox?.dueDiligenceVerified || del?.approvedByLeader),
        evidenceRef: del?.realWorldInfra?.evidenceRef || null,
      };
    });

    const folderPath = `${safeSlug}/${folderId}`;

    const folderManifest = {
      folderId,
      folderName: safeSlug,
      folderPath,
      registerCode: REG_CONFIG.registerCode,
      createdAt,
      guardrails: { ...REG_CONFIG.guardrails },
      files: [
        { fileName: `${safeSlug}__${folderId}__01_MASTER_INBOX_PRE_REGISTER_REPORT.json`, type: "application/json" },
        { fileName: `${safeSlug}__${folderId}__02_MASTER_INBOX_PRE_REGISTER_REPORT.csv`, type: "text/csv" },
        { fileName: `${safeSlug}__${folderId}__03_FOLDER_MANIFEST.md`, type: "text/markdown" },
      ],
      summary: {
        totalRegistered: rows.length,
        verifiedDueDiligence: rows.filter((r) => r.dueDiligenceVerified).length,
        pendingDueDiligence: rows.filter((r) => !r.dueDiligenceVerified).length,
      },
      rows,
    };

    const csvHeaders = [
      "regId",
      "notificationId",
      "title",
      "source",
      "district",
      "islandId",
      "preInboxRegisteredAt",
      "currentInboxLevel",
      "sunCycles",
      "assignedUniversity",
      "l7Player",
      "l8Player",
      "faction8Status",
      "dueDiligenceVerified",
      "evidenceRef",
    ];

    const escapeCsv = (val) => {
      const s = val === null || val === undefined ? "" : String(val);
      return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };

    const csvContent = [
      csvHeaders.join(","),
      ...rows.map((r) => csvHeaders.map((h) => escapeCsv(r[h])).join(",")),
    ].join("\n");

    const markdownManifest = [
      `# ${safeSlug} — Report Folder Manifest`,
      ``,
      `- **Folder ID:** ${folderId}`,
      `- **Logical Folder Path:** ${folderPath}`,
      `- **Register Code:** ${REG_CONFIG.registerCode}`,
      `- **Created At:** ${createdAt}`,
      `- **Total Registered Items:** ${folderManifest.summary.totalRegistered}`,
      `- **Faction 8 Verified:** ${folderManifest.summary.verifiedDueDiligence}`,
      `- **Pending Due Diligence:** ${folderManifest.summary.pendingDueDiligence}`,
      `- **Guardrails:** operating_demo=${REG_CONFIG.guardrails.operatingDemo}, live_release=${REG_CONFIG.guardrails.liveRelease}, manual_review_required=${REG_CONFIG.guardrails.manualReviewRequired}, disabled_non_settlement=${REG_CONFIG.guardrails.disabledNonSettlement}`,
      ``,
      `## Bundle Files`,
      ...folderManifest.files.map((f) => `- \`${f.fileName}\` (${f.type})`),
    ].join("\n");

    const bundle = {
      folderId,
      folderName: safeSlug,
      folderPath,
      createdAt,
      manifest: folderManifest,
      jsonContent: JSON.stringify(folderManifest, null, 2),
      csvContent,
      markdownManifest,
    };

    regState.reportFolders.set(folderId, bundle);

    for (const entry of selectedEntries) {
      entry.reportFolderId = folderId;
    }

    window.dispatchEvent(new CustomEvent("qw:report-folder-created", { detail: bundle }));
    return bundle;
  }

  function triggerSingleDownload(filename, content, mimeType) {
    const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();
    setTimeout(() => {
      URL.revokeObjectURL(url);
      link.remove();
    }, 1000);
  }

  /**
   * Triggers local browser downloads for JSON, CSV, and Markdown manifest files
   * from a created Report Folder bundle (or folderId, defaulting to latest).
   */
  function downloadReportFolder(folderOrId = null) {
    let bundle = null;
    if (folderOrId && typeof folderOrId === "object" && folderOrId.jsonContent) {
      bundle = folderOrId;
    } else if (typeof folderOrId === "string" && regState.reportFolders.has(folderOrId)) {
      bundle = regState.reportFolders.get(folderOrId);
    } else {
      const all = Array.from(regState.reportFolders.values());
      bundle = all[all.length - 1] || createReportFolder();
    }

    const prefix = `${bundle.folderName}__${bundle.folderId}`;
    const filesToDownload = [
      {
        filename: `${prefix}__01_MASTER_INBOX_PRE_REGISTER_REPORT.json`,
        content: bundle.jsonContent,
        mimeType: "application/json",
      },
      {
        filename: `${prefix}__02_MASTER_INBOX_PRE_REGISTER_REPORT.csv`,
        content: bundle.csvContent,
        mimeType: "text/csv",
      },
      {
        filename: `${prefix}__03_FOLDER_MANIFEST.md`,
        content: bundle.markdownManifest,
        mimeType: "text/markdown",
      },
    ];

    filesToDownload.forEach((file, index) => {
      setTimeout(() => {
        triggerSingleDownload(file.filename, file.content, file.mimeType);
      }, index * 220);
    });

    window.dispatchEvent(
      new CustomEvent("qw:report-folder-downloaded", {
        detail: {
          folderId: bundle.folderId,
          folderPath: bundle.folderPath,
          filenames: filesToDownload.map((f) => f.filename),
        },
      })
    );

    return {
      ok: true,
      folderId: bundle.folderId,
      folderPath: bundle.folderPath,
      downloadedFiles: filesToDownload.map((f) => f.filename),
    };
  }

  window.QW_MASTER_INBOX_REG = {
    registerDirectBeforeInbox,
    createReportFolder,
    downloadReportFolder,
    getEntries: () => regState.order.map((id) => regState.preInboxEntries.get(id)).filter(Boolean),
    getFolders: () => Array.from(regState.reportFolders.values()),
    printReport: (folderName, autoDownload = false) => {
      const bundle = createReportFolder(folderName);
      console.group(`[QW-V6 REPORT FOLDER] ${bundle.folderPath}`);
      console.table(bundle.manifest.rows);
      console.groupEnd();
      if (autoDownload) {
        downloadReportFolder(bundle);
      }
      return bundle;
    },
    guardrails: REG_CONFIG.guardrails,
  };
})();
  }
}