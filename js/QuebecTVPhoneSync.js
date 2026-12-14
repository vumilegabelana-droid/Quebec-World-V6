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
  }
}