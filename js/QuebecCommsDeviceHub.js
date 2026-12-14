/**
 * QUEBEC WORLD V6 — VIRTUAL COMMUNICATIONS & HARDWARE DEVICE HUB
 * File: QuebecCommsDeviceHub.js
 * Scope: v6.0.0-demo1 / v6.0.0-demo2-pilot (Demo Operating Gate)
 *
 * Connects 5 3D Hardware Devices (Smart TV, Laptop, Cellphone, Tablet, Gaming Console)
 * to a Player Profile, Real-World App Sources, and a Google Drive OAuth Client Portal.
 */

import * as THREE from 'three';
import { CSS3DRenderer, CSS3DObject } from 'three/addons/renderers/CSS3DRenderer.js';

export class QuebecCommsDeviceHub {
  constructor(options = {}) {
    this.scene = options.scene;
    this.camera = options.camera;
    this.webglRenderer = options.webglRenderer;
    this.container = options.container || document.body;

    // Google Cloud OAuth 2.0 Client ID (Configure in Google Cloud Console -> Authorized JS Origins)
    this.googleClientId = options.googleClientId || 'YOUR_GOOGLE_OAUTH_CLIENT_ID.apps.googleusercontent.com';
    this.gatewayUrl = options.gatewayUrl || 'http://127.0.0.1:8787';

    // Active Player Profile & Fraud/Session Guard
    this.playerProfile = {
      playerId: null,
      displayName: 'Guest Operator',
      email: null,
      sessionToken: null,
      activeDevice: 'cellphone',
      driveAccessToken: null,
      driveConnected: false,
      boundAppSources: {
        tv: 'https://www.youtube.com/embed/jfKfPfyJRdk?autoplay=0&rel=0',
        laptop: 'drive://portal',
        cellphone: 'https://open.spotify.com/embed/playlist/37i9dQZF1DXcBWIGoYBM5M',
        tablet: 'drive://blueprints',
        console: 'https://vumilegabelana-droid.github.io/Quebec-World-V6/'
      }
    };

    // Device Registry (3D Mesh + CSS3D Screen + Hole-Punch Plane)
    this.devices = new Map();
    this.cssScene = new THREE.Scene();
    this.cssRenderer = null;
    this.tokenClient = null;

    this._initCSS3DLayer();
    this._initGoogleDriveOAuth();
  }

  /**
   * 1. DUAL-RENDERER SETUP (WebGL + CSS3D Live Interactive Screens)
   */
  _initCSS3DLayer() {
    this.cssRenderer = new CSS3DRenderer();
    this.cssRenderer.setSize(window.innerWidth, window.innerHeight);
    this.cssRenderer.domElement.style.position = 'absolute';
    this.cssRenderer.domElement.style.top = '0';
    this.cssRenderer.domElement.style.left = '0';
    this.cssRenderer.domElement.style.pointerEvents = 'none';
    this.cssRenderer.domElement.style.zIndex = '5';
    this.container.appendChild(this.cssRenderer.domElement);

    window.addEventListener('resize', () => {
      this.cssRenderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  /**
   * 2. GOOGLE DRIVE CLOUD PORTAL (OAuth 2.0 Client Login)
   * Loads Google Identity Services dynamically so players log in with their own Google account.
   */
  _initGoogleDriveOAuth() {
    if (document.getElementById('gis-client-script')) return;

    const script = document.createElement('script');
    script.id = 'gis-client-script';
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (window.google && window.google.accounts) {
        this.tokenClient = window.google.accounts.oauth2.initTokenClient({
          client_id: this.googleClientId,
          scope: 'https://www.googleapis.com/auth/drive.readonly https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email',
          callback: async (tokenResponse) => {
            if (tokenResponse && tokenResponse.access_token) {
              this.playerProfile.driveAccessToken = tokenResponse.access_token;
              this.playerProfile.driveConnected = true;
              await this._syncGoogleUserProfile();
              await this._refreshDrivePortalScreens();
              this._reportSessionToGateway('DRIVE_PORTAL_CONNECTED');
            }
          }
        });
      }
    };
    document.head.appendChild(script);
  }

  /**
   * Triggered when a player clicks "Login with Google Drive" on the 3D Laptop, Tablet, or HUD
   */
  loginDrivePortal() {
    if (!this.tokenClient) {
      console.warn('[QuebecCommsDeviceHub] Google Identity Services still loading...');
      return;
    }
    this.tokenClient.requestAccessToken({ prompt: 'consent' });
  }

  logoutDrivePortal() {
    if (this.playerProfile.driveAccessToken && window.google) {
      window.google.accounts.oauth2.revoke(this.playerProfile.driveAccessToken, () => {});
    }
    this.playerProfile.driveAccessToken = null;
    this.playerProfile.driveConnected = false;
    this.playerProfile.email = null;
    this._refreshDrivePortalScreens();
  }

  async _syncGoogleUserProfile() {
    try {
      const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${this.playerProfile.driveAccessToken}` }
      });
      const profile = await res.json();
      this.playerProfile.playerId = profile.sub;
      this.playerProfile.displayName = profile.name || 'Verified Player';
      this.playerProfile.email = profile.email;
    } catch (err) {
      console.error('[QuebecCommsDeviceHub] Profile fetch failed:', err);
    }
  }

  /**
   * Queries the logged-in player's Google Drive files to render inside the 3D Laptop & Tablet
   */
  async fetchPlayerDriveFiles(query = "trashed = false") {
    if (!this.playerProfile.driveAccessToken) return [];
    const params = new URLSearchParams({
      pageSize: '12',
      q: query,
      fields: 'files(id, name, mimeType, webViewLink, iconLink, modifiedTime)'
    });
    const res = await fetch(`https://www.googleapis.com/drive/v3/files?${params.toString()}`, {
      headers: { Authorization: `Bearer ${this.playerProfile.driveAccessToken}` }
    });
    const data = await res.json();
    return data.files || [];
  }

  /**
   * 3. BIND PLAYER PROFILE & REAL-WORLD APP SOURCES
   */
  bindPlayerProfile(profileData) {
    this.playerProfile = {
      ...this.playerProfile,
      ...profileData,
      sessionToken: profileData.sessionToken || `QW-SESS-${Date.now()}`
    };
    this._reportSessionToGateway('PLAYER_PROFILE_BOUND');
    this._syncAllDeviceScreens();
  }

  /**
   * Switch active real-world app or stream on any of the 5 3D devices
   * @param {'tv'|'laptop'|'cellphone'|'tablet'|'console'} deviceType
   * @param {string} appUrlOrCommand
   */
  setDeviceSource(deviceType, appUrlOrCommand) {
    this.playerProfile.activeDevice = deviceType;
    this.playerProfile.boundAppSources[deviceType] = appUrlOrCommand;
    this._updateSingleScreen(deviceType);
  }

  /**
   * 4. SPAWN 3D HARDWARE DEVICES IN THE WORLD
   * Creates both the WebGL chassis + hole-punch mesh AND the interactive CSS3D screen.
   */
  spawnHardwareDevice(deviceType, transform = {}) {
    const specs = {
      tv:        { w: 3.2,  h: 1.8,  d: 0.12, pxW: 1280, pxH: 720,  label: 'QW SMART TV 8K' },
      laptop:    { w: 0.42, h: 0.27, d: 0.02, pxW: 1024, pxH: 660,  label: 'QW STUDIO LAPTOP' },
      cellphone: { w: 0.11, h: 0.22, d: 0.01, pxW: 390,  pxH: 780,  label: 'QW MOBILE OS' },
      tablet:    { w: 0.30, h: 0.21, d: 0.015,pxW: 820,  pxH: 580,  label: 'QW ARCHITECT SLATE' },
      console:   { w: 0.45, h: 0.14, d: 0.32, pxW: 960,  pxH: 540,  label: 'QW NEXUS CONSOLE' }
    };

    const cfg = specs[deviceType];
    if (!cfg) throw new Error(`Unknown deviceType: ${deviceType}`);

    const group = new THREE.Group();
    group.name = `QW_Device_${deviceType}`;
    group.position.set(...(transform.position || [0, 1.5, 0]));
    group.rotation.set(...(transform.rotation || [0, 0, 0]));

    // Hardware Frame / Bezel (WebGL)
    const bezelMat = new THREE.MeshStandardMaterial({
      color: 0x111622,
      metalness: 0.75,
      roughness: 0.25
    });
    const bezelMesh = new THREE.Mesh(
      new THREE.BoxGeometry(cfg.w + 0.04, cfg.h + 0.04, cfg.d),
      bezelMat
    );
    group.add(bezelMesh);

    // WebGL Hole-Punch Plane (Allows CSS3D screen behind/aligned with WebGL to show cleanly)
    const holeMat = new THREE.MeshBasicMaterial({
      color: 0x000000,
      opacity: 0,
      transparent: false,
      blending: THREE.NoBlending
    });
    const holeMesh = new THREE.Mesh(new THREE.PlaneGeometry(cfg.w, cfg.h), holeMat);
    holeMesh.position.z = cfg.d / 2 + 0.002;
    group.add(holeMesh);

    // Interactive DOM Screen Container (CSS3D)
    const screenEl = document.createElement('div');
    screenEl.style.width = `${cfg.pxW}px`;
    screenEl.style.height = `${cfg.pxH}px`;
    screenEl.style.background = '#090d16';
    screenEl.style.color = '#e2e8f0';
    screenEl.style.fontFamily = 'system-ui, -apple-system, sans-serif';
    screenEl.style.border = '2px solid #38bdf8';
    screenEl.style.borderRadius = '10px';
    screenEl.style.overflow = 'hidden';
    screenEl.style.display = 'flex';
    screenEl.style.flexDirection = 'column';
    screenEl.style.pointerEvents = 'auto';

    const cssObj = new CSS3DObject(screenEl);
    const scaleX = cfg.w / cfg.pxW;
    const scaleY = cfg.h / cfg.pxH;
    cssObj.scale.set(scaleX, scaleY, 1);

    this.scene.add(group);
    this.cssScene.add(cssObj);

    this.devices.set(deviceType, { cfg, group, holeMesh, screenEl, cssObj });
    this._updateSingleScreen(deviceType);

    return group;
  }

  /**
   * Renders either the Drive Cloud Client Portal OR the bound Real-World App iframe
   */
  async _updateSingleScreen(deviceType) {
    const entry = this.devices.get(deviceType);
    if (!entry) return;

    const { cfg, screenEl } = entry;
    const source = this.playerProfile.boundAppSources[deviceType];

    // Top Status Bar showing Active Player Profile & Device Link
    const headerHtml = `
      <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 14px;background:#0f172a;border-bottom:1px solid #1e293b;font-size:13px;">
        <strong style="color:#38bdf8;">${cfg.label}</strong>
        <span>Player: <b>${this.playerProfile.displayName}</b></span>
        <span style="color:${this.playerProfile.driveConnected ? '#4ade80' : '#facc15'};">
          ${this.playerProfile.driveConnected ? '● Drive Cloud Active' : '○ Drive Guest Mode'}
        </span>
      </div>
    `;

    // Drive Cloud Portal View (for Laptop / Tablet or any device switched to drive://)
    if (source && source.startsWith('drive://')) {
      if (!this.playerProfile.driveConnected) {
        screenEl.innerHTML = `
          ${headerHtml}
          <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;">
            <h2 style="margin:0 0 8px;color:#fff;">Quebec World V6 — Drive Cloud Portal</h2>
            <p style="margin:0 0 18px;color:#94a3b8;max-width:440px;">
              Sign in with your Google Client Login to mount your personal Drive folders, 3D building specs, and active workspace onto this ${deviceType}.
            </p>
            <button id="btn-drive-login-${deviceType}" style="padding:12px 22px;background:#2563eb;color:#fff;border:none;border-radius:6px;font-weight:600;cursor:pointer;font-size:15px;">
              Connect Google Drive Client
            </button>
          </div>
        `;
        const btn = screenEl.querySelector(`#btn-drive-login-${deviceType}`);
        if (btn) btn.onclick = () => this.loginDrivePortal();
      } else {
        const files = await this.fetchPlayerDriveFiles();
        const fileCards = files.map(f => `
          <a href="${f.webViewLink}" target="_blank" rel="noopener"
             style="display:flex;align-items:center;gap:10px;padding:10px;background:#1e293b;border-radius:6px;color:#f8fafc;text-decoration:none;border:1px solid #334155;">
            <img src="${f.iconLink}" alt="" width="18" height="18" />
            <span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${f.name}</span>
            <span style="font-size:11px;color:#38bdf8;">OPEN ↗</span>
          </a>
        `).join('');

        screenEl.innerHTML = `
          ${headerHtml}
          <div style="padding:14px;flex:1;overflow-y:auto;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
              <span style="font-size:13px;color:#94a3b8;">Signed in as <b>${this.playerProfile.email}</b></span>
              <button id="btn-drive-logout-${deviceType}" style="padding:5px 10px;background:#334155;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:12px;">Disconnect</button>
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px;">
              ${fileCards || '<p style="color:#94a3b8;">No Drive files found in root scope.</p>'}
            </div>
          </div>
        `;
        const outBtn = screenEl.querySelector(`#btn-drive-logout-${deviceType}`);
        if (outBtn) outBtn.onclick = () => this.logoutDrivePortal();
      }
      return;
    }

    // Real-World App Live Stream / Portal View (YouTube, Spotify, Apple Music, SABC/DStv/Netflix, Console)
    screenEl.innerHTML = `
      ${headerHtml}
      <div style="display:flex;gap:6px;padding:6px 12px;background:#020617;border-bottom:1px solid #1e293b;">
        <button data-src="https://www.youtube.com/embed/jfKfPfyJRdk" class="qw-app-btn">YouTube</button>
        <button data-src="https://open.spotify.com/embed/playlist/37i9dQZF1DXcBWIGoYBM5M" class="qw-app-btn">Spotify</button>
        <button data-src="https://embed.music.apple.com/za/playlist/todays-hits/pl.f4d106fed2bd41149aaacabb233eb5eb" class="qw-app-btn">Apple Music</button>
        <button data-src="drive://portal" class="qw-app-btn">Drive Portal</button>
      </div>
      <iframe
        src="${source}"
        style="flex:1;width:100%;border:none;background:#000;"
        allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
        referrerpolicy="strict-origin-when-cross-origin">
      </iframe>
    `;

    screenEl.querySelectorAll('.qw-app-btn').forEach(btn => {
      btn.style.cssText = 'padding:4px 10px;background:#1e293b;color:#e2e8f0;border:1px solid #334155;border-radius:4px;font-size:12px;cursor:pointer;';
      btn.onclick = () => this.setDeviceSource(deviceType, btn.getAttribute('data-src'));
    });
  }

  async _refreshDrivePortalScreens() {
    for (const [deviceType] of this.devices) {
      await this._updateSingleScreen(deviceType);
    }
  }

  _syncAllDeviceScreens() {
    for (const [deviceType] of this.devices) {
      this._updateSingleScreen(deviceType);
    }
  }

  /**
   * 5. SUPERCOMPUTER GATEWAY SESSION & DUPLICATE-ACCOUNT GUARD (:8787)
   */
  async _reportSessionToGateway(eventType) {
    try {
      await fetch(`${this.gatewayUrl}/api/v6/comms-telemetry`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: eventType,
          releaseGate: 'v6.0.0-demo1',
          playerId: this.playerProfile.playerId,
          email: this.playerProfile.email,
          sessionToken: this.playerProfile.sessionToken,
          activeDevice: this.playerProfile.activeDevice,
          timestamp: new Date().toISOString()
        })
      });
    } catch (_) {
      // Offline-capable fallback: continues operating cleanly if local gateway :8787 is offline
    }
  }

  /**
   * Call inside your main requestAnimationFrame() loop to keep CSS3D screens locked to 3D meshes
   */
  update() {
    const worldPos = new THREE.Vector3();
    const worldQuat = new THREE.Quaternion();

    for (const [, entry] of this.devices) {
      entry.holeMesh.getWorldPosition(worldPos);
      entry.holeMesh.getWorldQuaternion(worldQuat);
      entry.cssObj.position.copy(worldPos);
      entry.cssObj.quaternion.copy(worldQuat);
    }

    this.cssRenderer.render(this.cssScene, this.camera);
  }
}import { QuebecCommsDeviceHub } from './src/QuebecCommsDeviceHub.js';

// 1. Initialize the Virtual Comms Hub
const commsHub = new QuebecCommsDeviceHub({
  scene,
  camera,
  webglRenderer: renderer,
  googleClientId: 'YOUR_GOOGLE_OAUTH_CLIENT_ID.apps.googleusercontent.com',
  gatewayUrl: 'http://127.0.0.1:8787'
});

// 2. Bind the active Player Profile
commsHub.bindPlayerProfile({
  playerId: 'QW-CEO-001',
  displayName: 'Vumile Vincent Gabelana'
});

// 3. Spawn the 5 Hardware Devices inside the 3D World
commsHub.spawnHardwareDevice('tv',        { position: [0, 2.2, -5.0],  rotation: [0, 0, 0] });
commsHub.spawnHardwareDevice('laptop',    { position: [-1.4, 1.1, -2.2], rotation: [0, 0.35, 0] });
commsHub.spawnHardwareDevice('tablet',    { position: [1.3, 1.05, -2.1], rotation: [0, -0.35, 0] });
commsHub.spawnHardwareDevice('cellphone', { position: [0.65, 0.98, -1.6],rotation: [-0.4, 0, 0] });
commsHub.spawnHardwareDevice('console',   { position: [0, 0.55, -4.6],   rotation: [0, 0, 0] });

// 4. Inside your animation loop:
// commsHub.update();