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
// commsHub./**
 * QUEBEC WORLD V6 — VIRTUAL COMMUNICATIONS & HARDWARE DEVICE HUB
 * File: QuebecCommsDeviceHub.js (Extended with Registered 3D Building Drive Loader)
 * Scope: v6.0.0-demo1 / v6.0.0-demo2-pilot (Demo Operating Gate)
 */

import * as THREE from 'three';
import { CSS3DRenderer, CSS3DObject } from 'three/addons/renderers/CSS3DRenderer.js';

export class QuebecCommsDeviceHub {
  constructor(options = {}) {
    this.scene = options.scene;
    this.camera = options.camera;
    this.webglRenderer = options.webglRenderer;
    this.container = options.container || document.body;

    // Google Cloud OAuth 2.0 Client ID
    this.googleClientId = options.googleClientId || 'YOUR_GOOGLE_OAUTH_CLIENT_ID.apps.googleusercontent.com';
    this.gatewayUrl = options.gatewayUrl || 'http://127.0.0.1:8787';

    // Optional explicit allowlist of standard building names (optional; auto-detection also runs)
    this.registeredBuildingNames = Array.isArray(options.registeredBuildingNames)
      ? options.registeredBuildingNames
      : [];

    // Optional callback when user selects a registered 3D building to load into the 3D world
    this.onLoadBuildingAsset = typeof options.onLoadBuildingAsset === 'function'
      ? options.onLoadBuildingAsset
      : null;

    // Cached building folders & drill-down state
    this.registeredBuildingFolders = [];
    this.activeBuildingFolderId = null;
    this.activeBuildingFolderName = null;
    this.activeBuildingSubFiles = [];
    this.buildingSearchFilter = '';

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
        laptop: 'drive://buildings',
        cellphone: 'https://open.spotify.com/embed/playlist/37i9dQZF1DXcBWIGoYBM5M',
        tablet: 'drive://buildings',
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
              await this.loadRegisteredBuildingFoldersFromDrive();
              await this._refreshDrivePortalScreens();
              this._reportSessionToGateway('DRIVE_BUILDINGS_LOADED');
            }
          }
        });
      }
    };
    document.head.appendChild(script);
  }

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
    this.registeredBuildingFolders = [];
    this.activeBuildingFolderId = null;
    this.activeBuildingFolderName = null;
    this.activeBuildingSubFiles = [];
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
   * 3. REGISTERED 3D BUILDING FOLDER DISCOVERY & STANDARD NAMING
   * Keeps standard building names (never grid labels).
   */
  formatStandardBuildingName(rawName = '') {
    return String(rawName)
      .replace(/[_-]+/g, ' ')
      .replace(/\b(grid|tile|sector|coord|x\d+|y\d+|z\d+)\b/gi, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  _isRegisteredBuildingFolder(folderName) {
    const clean = this.formatStandardBuildingName(folderName).toLowerCase();
    if (!clean) return false;

    // 1. Check explicit registered building names if supplied
    if (this.registeredBuildingNames.length > 0) {
      const matchedExplicit = this.registeredBuildingNames.some(
        (reg) => clean.includes(this.formatStandardBuildingName(reg).toLowerCase())
      );
      if (matchedExplicit) return true;
    }

    // 2. Match architectural / V6 building folder conventions
    const buildingKeywords = [
      'building', 'tower', 'hall', 'bay', 'hub', 'station', 'centre', 'center',
      'complex', 'civic', 'quebec', 'sandton', 'jozi', 'johannesburg',
      'glendale', 'durban', 'pretoria', 'architect', '3d model', '3d building',
      'residence', 'studio', 'pavilion', 'terminal', 'vault'
    ];
    return buildingKeywords.some((kw) => clean.includes(kw));
  }

  async loadRegisteredBuildingFoldersFromDrive() {
    if (!this.playerProfile.driveAccessToken) return [];

    const q = "mimeType = 'application/vnd.google-apps.folder' and trashed = false";
    const params = new URLSearchParams({
      pageSize: '100',
      orderBy: 'name',
      q,
      fields: 'files(id, name, webViewLink, modifiedTime, parents)'
    });

    const res = await fetch(`https://www.googleapis.com/drive/v3/files?${params.toString()}`, {
      headers: { Authorization: `Bearer ${this.playerProfile.driveAccessToken}` }
    });
    const data = await res.json();
    const folders = data.files || [];

    this.registeredBuildingFolders = folders
      .filter((f) => this._isRegisteredBuildingFolder(f.name))
      .map((f) => ({
        id: f.id,
        rawName: f.name,
        standardName: this.formatStandardBuildingName(f.name),
        webViewLink: f.webViewLink,
        modifiedTime: f.modifiedTime
      }));

    return this.registeredBuildingFolders;
  }

  async openBuildingFolder(folderId, standardName) {
    if (!this.playerProfile.driveAccessToken || !folderId) return [];

    this.activeBuildingFolderId = folderId;
    this.activeBuildingFolderName = this.formatStandardBuildingName(standardName);

    const q = `'${folderId}' in parents and trashed = false`;
    const params = new URLSearchParams({
      pageSize: '50',
      orderBy: 'name',
      q,
      fields: 'files(id, name, mimeType, size, webViewLink, iconLink, modifiedTime)'
    });

    const res = await fetch(`https://www.googleapis.com/drive/v3/files?${params.toString()}`, {
      headers: { Authorization: `Bearer ${this.playerProfile.driveAccessToken}` }
    });
    const data = await res.json();
    this.activeBuildingSubFiles = (data.files || []).map((file) => ({
      ...file,
      standardName: this.formatStandardBuildingName(file.name),
      is3DMesh: /\.(glb|gltf|obj|fbx|json|bin|zip)$/i.test(file.name || '')
    }));

    await this._refreshBuildingDevices();
    return this.activeBuildingSubFiles;
  }

  async backToBuildingFolders() {
    this.activeBuildingFolderId = null;
    this.activeBuildingFolderName = null;
    this.activeBuildingSubFiles = [];
    await this._refreshBuildingDevices();
  }

  async triggerLoadBuildingIntoWorld(fileOrFolder) {
    this._reportSessionToGateway('BUILDING_ASSET_SELECTED', {
      buildingName: fileOrFolder.standardName || fileOrFolder.name,
      driveFileId: fileOrFolder.id
    });

    if (this.onLoadBuildingAsset) {
      this.onLoadBuildingAsset({
        id: fileOrFolder.id,
        name: fileOrFolder.standardName || fileOrFolder.name,
        rawName: fileOrFolder.name,
        mimeType: fileOrFolder.mimeType || 'application/vnd.google-apps.folder',
        webViewLink: fileOrFolder.webViewLink,
        accessToken: this.playerProfile.driveAccessToken
      });
    }
  }

  /**
   * 4. PLAYER PROFILE & DEVICE SOURCE MANAGEMENT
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

  setDeviceSource(deviceType, appUrlOrCommand) {
    this.playerProfile.activeDevice = deviceType;
    this.playerProfile.boundAppSources[deviceType] = appUrlOrCommand;
    this._updateSingleScreen(deviceType);
  }

  /**
   * 5. SPAWN 3D HARDWARE DEVICES IN THE WORLD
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

    const holeMat = new THREE.MeshBasicMaterial({
      color: 0x000000,
      opacity: 0,
      transparent: false,
      blending: THREE.NoBlending
    });
    const holeMesh = new THREE.Mesh(new THREE.PlaneGeometry(cfg.w, cfg.h), holeMat);
    holeMesh.position.z = cfg.d / 2 + 0.002;
    group.add(holeMesh);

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
    cssObj.scale.set(cfg.w / cfg.pxW, cfg.h / cfg.pxH, 1);

    this.scene.add(group);
    this.cssScene.add(cssObj);

    this.devices.set(deviceType, { cfg, group, holeMesh, screenEl, cssObj });
    this._updateSingleScreen(deviceType);

    return group;
  }

  /**
   * Renders Registered 3D Building Folders on Laptop & Tablet (or bound app stream)
   */
  async _updateSingleScreen(deviceType) {
    const entry = this.devices.get(deviceType);
    if (!entry) return;

    const { cfg, screenEl } = entry;
    const source = this.playerProfile.boundAppSources[deviceType];

    const headerHtml = `
      <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 14px;background:#0f172a;border-bottom:1px solid #1e293b;font-size:13px;">
        <strong style="color:#38bdf8;">${cfg.label}</strong>
        <span>Player: <b>${this.playerProfile.displayName}</b></span>
        <span style="color:${this.playerProfile.driveConnected ? '#4ade80' : '#facc15'};">
          ${this.playerProfile.driveConnected ? '● Drive Buildings Synced' : '○ Drive Login Required'}
        </span>
      </div>
    `;

    // Registered 3D Building Folders View (Laptop & Tablet)
    if ((deviceType === 'laptop' || deviceType === 'tablet') && source && source.startsWith('drive://')) {
      if (!this.playerProfile.driveConnected) {
        screenEl.innerHTML = `
          ${headerHtml}
          <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;">
            <h2 style="margin:0 0 8px;color:#fff;">Registered 3D Building Folders — Drive Portal</h2>
            <p style="margin:0 0 18px;color:#94a3b8;max-width:460px;">
              Connect your Google Drive client account to automatically filter and load your registered 3D building folders onto this ${deviceType}.
            </p>
            <button id="btn-bldg-login-${deviceType}" style="padding:12px 22px;background:#2563eb;color:#fff;border:none;border-radius:6px;font-weight:600;cursor:pointer;font-size:15px;">
              Sign In & Filter 3D Buildings
            </button>
          </div>
        `;
        const btn = screenEl.querySelector(`#btn-bldg-login-${deviceType}`);
        if (btn) btn.onclick = () => this.loginDrivePortal();
        return;
      }

      if (this.registeredBuildingFolders.length === 0) {
        await this.loadRegisteredBuildingFoldersFromDrive();
      }

      // Sub-folder drill-down view when a building folder is opened
      if (this.activeBuildingFolderId) {
        const subRows = this.activeBuildingSubFiles.map((file, idx) => `
          <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;background:#1e293b;border-radius:6px;border:1px solid #334155;">
            <div style="overflow:hidden;">
              <div style="font-weight:600;color:#f8fafc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${file.standardName || file.name}</div>
              <div style="font-size:11px;color:#94a3b8;">${file.is3DMesh ? '3D Building Asset' : file.mimeType}</div>
            </div>
            <div style="display:flex;gap:8px;flex-shrink:0;">
              <button data-sub-idx="${idx}" class="qw-load-sub-btn" style="padding:5px 10px;background:#0284c7;color:#fff;border:none;border-radius:4px;font-size:12px;cursor:pointer;">Load into V6</button>
              ${file.webViewLink ? `<a href="${file.webViewLink}" target="_blank" rel="noopener" style="padding:5px 8px;background:#334155;color:#e2e8f0;border-radius:4px;font-size:12px;text-decoration:none;">Drive ↗</a>` : ''}
            </div>
          </div>
        `).join('');

        screenEl.innerHTML = `
          ${headerHtml}
          <div style="padding:12px 14px;flex:1;overflow-y:auto;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
              <button id="btn-back-buildings-${deviceType}" style="padding:6px 12px;background:#1e293b;color:#38bdf8;border:1px solid #38bdf8;border-radius:5px;cursor:pointer;font-size:12px;">← All Registered Buildings</button>
              <strong style="color:#fff;">Building: ${this.activeBuildingFolderName}</strong>
              <button id="btn-load-folder-${deviceType}" style="padding:6px 12px;background:#16a34a;color:#fff;border:none;border-radius:5px;cursor:pointer;font-size:12px;font-weight:600;">Load Folder into World</button>
            </div>
            <div style="display:flex;flex-direction:column;gap:8px;">
              ${subRows || '<p style="color:#94a3b8;">No files inside this building folder.</p>'}
            </div>
          </div>
        `;

        screenEl.querySelector(`#btn-back-buildings-${deviceType}`).onclick = () => this.backToBuildingFolders();
        screenEl.querySelector(`#btn-load-folder-${deviceType}`).onclick = () => this.triggerLoadBuildingIntoWorld({
          id: this.activeBuildingFolderId,
          standardName: this.activeBuildingFolderName,
          name: this.activeBuildingFolderName
        });
        screenEl.querySelectorAll('.qw-load-sub-btn').forEach((btn) => {
          btn.onclick = () => {
            const idx = Number(btn.getAttribute('data-sub-idx'));
            const chosen = this.activeBuildingSubFiles[idx];
            if (chosen) this.triggerLoadBuildingIntoWorld(chosen);
          };
        });
        return;
      }

      // Main filtered list of registered 3D building folders
      const filterTerm = this.buildingSearchFilter.trim().toLowerCase();
      const filteredFolders = this.registeredBuildingFolders.filter((f) =>
        !filterTerm || f.standardName.toLowerCase().includes(filterTerm)
      );

      const folderCards = filteredFolders.map((folder, idx) => `
        <div style="display:flex;flex-direction:column;justify-content:space-between;padding:12px;background:#1e293b;border-radius:8px;border:1px solid #334155;gap:10px;">
          <div>
            <div style="font-size:11px;color:#38bdf8;text-transform:uppercase;letter-spacing:0.04em;">Registered 3D Building</div>
            <div style="font-size:15px;font-weight:700;color:#f8fafc;margin-top:2px;">${folder.standardName}</div>
          </div>
          <div style="display:flex;gap:8px;">
            <button data-folder-idx="${idx}" class="qw-open-folder-btn" style="flex:1;padding:6px 10px;background:#0f172a;color:#e2e8f0;border:1px solid #475569;border-radius:5px;cursor:pointer;font-size:12px;">Inspect Folder</button>
            <button data-stage-idx="${idx}" class="qw-stage-bldg-btn" style="flex:1;padding:6px 10px;background:#2563eb;color:#fff;border:none;border-radius:5px;cursor:pointer;font-size:12px;font-weight:600;">Load in 3D</button>
          </div>
        </div>
      `).join('');

      screenEl.innerHTML = `
        ${headerHtml}
        <div style="padding:12px 14px;flex:1;overflow-y:auto;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;flex-wrap:wrap;">
            <div>
              <span style="font-size:14px;font-weight:700;color:#fff;">Registered 3D Buildings (${filteredFolders.length})</span>
              <span style="display:block;font-size:11px;color:#94a3b8;">Account: ${this.playerProfile.email}</span>
            </div>
            <div style="display:flex;gap:8px;align-items:center;">
              <input id="input-bldg-filter-${deviceType}" type="text" placeholder="Filter building name..." value="${this.buildingSearchFilter}"
                style="padding:6px 10px;background:#020617;color:#f8fafc;border:1px solid #334155;border-radius:5px;font-size:12px;" />
              <button id="btn-refresh-bldgs-${deviceType}" style="padding:6px 10px;background:#1e293b;color:#38bdf8;border:1px solid #38bdf8;border-radius:5px;cursor:pointer;font-size:12px;">Rescan Drive</button>
              <button id="btn-bldg-logout-${deviceType}" style="padding:6px 10px;background:#334155;color:#fff;border:none;border-radius:5px;cursor:pointer;font-size:12px;">Sign Out</button>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px;">
            ${folderCards || '<p style="color:#94a3b8;">No matching registered 3D building folders found in Google Drive.</p>'}
          </div>
        </div>
      `;

      const filterInput = screenEl.querySelector(`#input-bldg-filter-${deviceType}`);
      if (filterInput) {
        filterInput.oninput = async (e) => {
          this.buildingSearchFilter = e.target.value;
          await this._refreshBuildingDevices();
        };
      }
      screenEl.querySelector(`#btn-refresh-bldgs-${deviceType}`).onclick = async () => {
        await this.loadRegisteredBuildingFoldersFromDrive();
        await this._refreshBuildingDevices();
      };
      screenEl.querySelector(`#btn-bldg-logout-${deviceType}`).onclick = () => this.logoutDrivePortal();

      screenEl.querySelectorAll('.qw-open-folder-btn').forEach((btn) => {
        btn.onclick = () => {
          const folder = filteredFolders[Number(btn.getAttribute('data-folder-idx'))];
          if (folder) this.openBuildingFolder(folder.id, folder.standardName);
        };
      });
      screenEl.querySelectorAll('.qw-stage-bldg-btn').forEach((btn) => {
        btn.onclick = () => {
          const folder = filteredFolders[Number(btn.getAttribute('data-stage-idx'))];
          if (folder) this.triggerLoadBuildingIntoWorld(folder);
        };
      });
      return;
    }

    // Real-World App Live Stream / Portal View (TV, Cellphone, Console, or non-drive views)
    screenEl.innerHTML = `
      ${headerHtml}
      <div style="display:flex;gap:6px;padding:6px 12px;background:#020617;border-bottom:1px solid #1e293b;">
        <button data-src="https://www.youtube.com/embed/jfKfPfyJRdk" class="qw-app-btn">YouTube</button>
        <button data-src="https://open.spotify.com/embed/playlist/37i9dQZF1DXcBWIGoYBM5M" class="qw-app-btn">Spotify</button>
        <button data-src="https://embed.music.apple.com/za/playlist/todays-hits/pl.f4d106fed2bd41149aaacabb233eb5eb" class="qw-app-btn">Apple Music</button>
        <button data-src="drive://buildings" class="qw-app-btn">3D Buildings</button>
      </div>
      <iframe
        src="${source}"
        style="flex:1;width:100%;border:none;background:#000;"
        allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
        referrerpolicy="strict-origin-when-cross-origin">
      </iframe>
    `;

    screenEl.querySelectorAll('.qw-app-btn').forEach((btn) => {
      btn.style.cssText = 'padding:4px 10px;background:#1e293b;color:#e2e8f0;border:1px solid #334155;border-radius:4px;font-size:12px;cursor:pointer;';
      btn.onclick = () => this.setDeviceSource(deviceType, btn.getAttribute('data-src'));
    });
  }

  async _refreshBuildingDevices() {
    for (const deviceType of ['laptop', 'tablet']) {
      if (this.devices.has(deviceType)) {
        await this._updateSingleScreen(deviceType);
      }
    }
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
   * 6. SUPERCOMPUTER GATEWAY TELEMETRY (:8787)
   */
  async _reportSessionToGateway(eventType, extra = {}) {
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
          ...extra,
          timestamp: new Date().toISOString()
        })
      });
    } catch (_) {
      // Offline-capable fallback when :8787 gateway is not running
    }
  }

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
  }const commsHub = new QuebecCommsDeviceHub({
  scene,
  camera,
  webglRenderer: renderer,
  googleClientId: 'YOUR_GOOGLE_OAUTH_CLIENT_ID.apps.googleusercontent.com',
  gatewayUrl: 'http://127.0.0.1:8787',
  registeredBuildingNames: [
    'Quebec Tower',
    'Sandton Civic Hub',
    'Glendale Innovation Bay',
    'Durban Harbour Terminal',
    'Pretoria R&D Centre'
  ],
  onLoadBuildingAsset: (bldg) => {
    console.log('[V6 World] Staging registered building:', bldg.name, 'Drive ID:', bldg.id);
    // Connect to your Drive 3D building loader or WorldLayoutAndNPC placement routine here
  }
});/**
 * QUEBEC WORLD V6 — INTERNAL AI APPS SUITE FOR 3D DEVICES
 * File: QuebecInternalAIApps.js
 * Scope: v6.0.0-demo1 / v6.0.0-demo2-pilot (Demo Operating Gate)
 *
 * Provides native internal AI applications for:
 *  - Smart TV:        QW Broadcast AI
 *  - Laptop:          QW Architect & Ops AI
 *  - Cellphone:       QW PocketComms & Guard AI
 *  - Tablet:          QW Atelier & Blueprint AI (Paid AI Wardrobe + Building Notes)
 *  - Gaming Console:  QW Arcade & Sim AI
 */

export class QuebecInternalAIApps {
  constructor(options = {}) {
    this.gatewayUrl = options.gatewayUrl || 'http://127.0.0.1:8787';
    this.releaseGate = options.releaseGate || 'v6.0.0-demo1';

    this.state = {
      player: {
        playerId: options.playerId || 'QW-DEMO-OP-01',
        displayName: options.displayName || 'Vumile Vincent Gabelana',
        role: options.role || 'CEO / Founder / 3D Architecture',
        walletQbc: typeof options.walletQbc === 'number' ? options.walletQbc : 2500,
        authorizedSession: true,
        duplicateAccountFlag: false
      },
      tvChannel: 'Quebec Civic & District Feed',
      districts: [
        'Jozi CBD',
        'Sandton',
        'Glendale',
        'Durban',
        'Pretoria'
      ],
      selectedDistrict: 'Sandton',
      registeredBuildings: Array.isArray(options.registeredBuildings) && options.registeredBuildings.length
        ? options.registeredBuildings.map((name) => this.normalizeBuildingName(name))
        : [
            'Quebec Tower',
            'Sandton Civic Hub',
            'Glendale Innovation Bay',
            'Durban Harbour Terminal',
            'Pretoria R&D Centre'
          ],
      selectedBuilding: 'Quebec Tower',
      rdTracks: [
        'QW-V6-RD11 Energy Grids',
        'QW-V6-RD12 Li/Na Storage',
        'QW-V6-RD13 Composites',
        'QW-V6-RD14 Radiative Cooling',
        'QW-V6-RD15 Humanoid Robotics',
        'QW-V6-RD16 Autonomous Freight',
        'QW-V6-RD17 Orbital Compute',
        'QW-V6-RD18 Precision Fermentation',
        'QW-V6-RD19 Quantum Simulation'
      ],
      // Paid AI-brand wardrobe items (players must purchase to unlock/own)
      wardrobeCatalog: [
        { id: 'AURA-01', aiBrand: 'VelaKora AI', itemName: 'VelaKora Meridian Coat', priceQbc: 450, owned: false },
        { id: 'AURA-02', aiBrand: 'KoraPulse AI', itemName: 'KoraPulse Field Jacket', priceQbc: 320, owned: true },
        { id: 'AURA-03', aiBrand: 'ZuriTech AI', itemName: 'ZuriTech Studio Trousers', priceQbc: 280, owned: false },
        { id: 'AURA-04', aiBrand: 'NalediForm AI', itemName: 'NalediForm Slate Boots', priceQbc: 240, owned: false }
      ],
      equippedWardrobeId: 'AURA-02',
      consoleScenario: 'Demo Sandbox — Multi-Modal Transit & NPC Flow',
      securityAlerts: []
    };

    this.onAction = typeof options.onAction === 'function' ? options.onAction : null;
  }

  /**
   * Standard building names only — strips grid/sector labels.
   */
  normalizeBuildingName(rawName = '') {
    return String(rawName)
      .replace(/[_-]+/g, ' ')
      .replace(/\b(grid|tile|sector|coord|x\d+|y\d+|z\d+)\b/gi, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  updatePlayer(patch = {}) {
    this.state.player = { ...this.state.player, ...patch };
    this._emit('PLAYER_UPDATED', this.state.player);
  }

  setRegisteredBuildings(list = []) {
    this.state.registeredBuildings = list.map((n) => this.normalizeBuildingName(n)).filter(Boolean);
    if (!this.state.registeredBuildings.includes(this.state.selectedBuilding)) {
      this.state.selectedBuilding = this.state.registeredBuildings[0] || 'Quebec Tower';
    }
    this._emit('BUILDINGS_UPDATED', this.state.registeredBuildings);
  }

  /**
   * Fraud & unauthorized / duplicated account check across connected games
   */
  runAccountFraudScan(candidateAccount = {}) {
    const { playerId, email, activeSessionsCount = 1, isAuthorized = true } = candidateAccount;
    const isDuplicate = activeSessionsCount > 1;
    const unauthorized = !isAuthorized || !playerId;

    this.state.player.duplicateAccountFlag = isDuplicate;
    this.state.player.authorizedSession = !unauthorized;

    const status = unauthorized
      ? 'ALERT: Unauthorized user/account detected'
      : isDuplicate
        ? `ALERT: Duplicated active account (${activeSessionsCount} sessions)`
        : 'VERIFIED: Single authorized player account';

    const logEntry = {
      time: new Date().toLocaleTimeString(),
      playerId: playerId || this.state.player.playerId,
      email: email || 'unassigned',
      status
    };
    this.state.securityAlerts.unshift(logEntry);
    this._sendTelemetry('FRAUD_ACCOUNT_SCAN', logEntry);
    this._emit('FRAUD_SCAN_COMPLETE', logEntry);
    return logEntry;
  }

  /**
   * Paid wardrobe purchase & equip logic (items require QbC purchase first)
   */
  buyWardrobeItem(itemId) {
    const item = this.state.wardrobeCatalog.find((w) => w.id === itemId);
    if (!item) return { ok: false, message: 'Item not found' };
    if (item.owned) return { ok: true, message: `${item.itemName} already purchased` };
    if (this.state.player.walletQbc < item.priceQbc) {
      return { ok: false, message: `Insufficient QbC (${item.priceQbc} QbC required)` };
    }

    this.state.player.walletQbc -= item.priceQbc;
    item.owned = true;
    this._sendTelemetry('WARDROBE_PURCHASE', { itemId: item.id, priceQbc: item.priceQbc });
    this._emit('WARDROBE_PURCHASED', item);
    return { ok: true, message: `Purchased ${item.itemName} (${item.aiBrand}) for ${item.priceQbc} QbC` };
  }

  equipWardrobeItem(itemId) {
    const item = this.state.wardrobeCatalog.find((w) => w.id === itemId);
    if (!item) return { ok: false, message: 'Item not found' };
    if (!item.owned) {
      return { ok: false, message: `Purchase required: ${item.itemName} costs ${item.priceQbc} QbC` };
    }
    this.state.equippedWardrobeId = item.id;
    this._sendTelemetry('WARDROBE_EQUIPPED', { itemId: item.id, aiBrand: item.aiBrand });
    this._emit('WARDROBE_EQUIPPED', item);
    return { ok: true, message: `Equipped ${item.itemName}` };
  }

  /**
   * Render internal AI app HTML for a target device ('tv' | 'laptop' | 'cellphone' | 'tablet' | 'console')
   */
  renderDeviceInternalApp(deviceType, containerEl, onSwitchToExternal = null) {
    if (!containerEl) return;

    const p = this.state.player;
    const topBar = `
      <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 12px;background:#0f172a;border-bottom:1px solid #1e293b;font-size:12px;">
        <span style="color:#38bdf8;font-weight:700;">QUEBEC INTERNAL AI • ${this.releaseGate}</span>
        <span>${p.displayName} • <b>${p.walletQbc} QbC</b></span>
        ${onSwitchToExternal ? `<button id="qw-ext-toggle-${deviceType}" style="padding:3px 8px;background:#1e293b;color:#f8fafc;border:1px solid #475569;border-radius:4px;cursor:pointer;font-size:11px;">External Portal ↗</button>` : ''}
      </div>
    `;

    let bodyHtml = '';

    if (deviceType === 'tv') {
      const districtButtons = this.state.districts.map((d) => `
        <button data-dist="${d}" class="qw-tv-dist" style="padding:5px 10px;border-radius:4px;border:1px solid ${this.state.selectedDistrict === d ? '#38bdf8' : '#334155'};background:${this.state.selectedDistrict === d ? '#0369a1' : '#1e293b'};color:#fff;font-size:12px;cursor:pointer;">${d}</button>
      `).join('');

      bodyHtml = `
        <div style="padding:16px;flex:1;overflow-y:auto;">
          <div style="font-size:11px;color:#38bdf8;text-transform:uppercase;">QW Broadcast AI</div>
          <h2 style="margin:4px 0 10px;color:#fff;">District Live Briefing — ${this.state.selectedDistrict}</h2>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;">${districtButtons}</div>
          <div style="padding:14px;background:#1e293b;border-radius:8px;border-left:4px solid #38bdf8;">
            <div style="font-size:13px;font-weight:600;color:#f8fafc;">Active Feed: ${this.state.tvChannel}</div>
            <p style="margin:6px 0 0;color:#cbd5e1;font-size:13px;">
              District ${this.state.selectedDistrict} operating in Demo Mode (${this.releaseGate}). Focus building: <b>${this.state.selectedBuilding}</b>.
            </p>
          </div>
        </div>
      `;
    } else if (deviceType === 'laptop') {
      const bldgOptions = this.state.registeredBuildings.map((b) => `
        <option value="${b}" ${this.state.selectedBuilding === b ? 'selected' : ''}>${b}</option>
      `).join('');

      const rdItems = this.state.rdTracks.map((track) => `
        <div style="padding:6px 10px;background:#0f172a;border:1px solid #1e293b;border-radius:5px;font-size:12px;color:#cbd5e1;">${track}</div>
      `).join('');

      bodyHtml = `
        <div style="padding:14px;flex:1;overflow-y:auto;">
          <div style="font-size:11px;color:#38bdf8;text-transform:uppercase;">QW Architect & Ops AI</div>
          <h3 style="margin:4px 0 12px;color:#fff;">3D Building Registry & R&D Blueprints</h3>
          <div style="display:flex;gap:10px;align-items:center;margin-bottom:14px;">
            <label style="font-size:12px;color:#94a3b8;">Registered Building:</label>
            <select id="qw-lap-bldg" style="padding:6px 10px;background:#020617;color:#fff;border:1px solid #334155;border-radius:5px;font-size:12px;">${bldgOptions}</select>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:6px;">${rdItems}</div>
        </div>
      `;
    } else if (deviceType === 'cellphone') {
      const latestAlert = this.state.securityAlerts[0]?.status || 'VERIFIED: Single authorized player account';
      bodyHtml = `
        <div style="padding:14px;flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:10px;">
          <div style="font-size:11px;color:#38bdf8;text-transform:uppercase;">QW PocketComms & Guard AI</div>
          <div style="padding:10px;background:#1e293b;border-radius:8px;font-size:12px;">
            <div><b>Player ID:</b> ${p.playerId}</div>
            <div><b>Role:</b> ${p.role}</div>
            <div style="margin-top:6px;color:${p.duplicateAccountFlag || !p.authorizedSession ? '#f87171' : '#4ade80'};"><b>Guard Status:</b> ${latestAlert}</div>
          </div>
          <button id="qw-phone-scan" style="padding:8px 12px;background:#2563eb;color:#fff;border:none;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer;">
            Run Duplicate / Unauthorized Account Check
          </button>
        </div>
      `;
    } else if (deviceType === 'tablet') {
      const wardrobeRows = this.state.wardrobeCatalog.map((w) => {
        const isEquipped = this.state.equippedWardrobeId === w.id;
        return `
          <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;background:#1e293b;border-radius:6px;border:1px solid ${isEquipped ? '#38bdf8' : '#334155'};font-size:12px;">
            <div>
              <div style="font-weight:700;color:#fff;">${w.itemName}</div>
              <div style="font-size:11px;color:#94a3b8;">AI Brand: ${w.aiBrand} • ${w.priceQbc} QbC</div>
            </div>
            <div>
              ${!w.owned
                ? `<button data-buy="${w.id}" class="qw-wardrobe-buy" style="padding:5px 10px;background:#16a34a;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:11px;font-weight:600;">Buy (${w.priceQbc} QbC)</button>`
                : `<button data-eq="${w.id}" class="qw-wardrobe-eq" style="padding:5px 10px;background:${isEquipped ? '#0284c7' : '#334155'};color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:11px;">${isEquipped ? 'Equipped' : 'Equip'}</button>`
              }
            </div>
          </div>
        `;
      }).join('');

      bodyHtml = `
        <div style="padding:12px;flex:1;overflow-y:auto;">
          <div style="font-size:11px;color:#38bdf8;text-transform:uppercase;">QW Atelier & Blueprint AI</div>
          <h3 style="margin:4px 0 10px;color:#fff;">AI Wardrobe Store (Purchase Required)</h3>
          <div id="qw-wardrobe-msg" style="font-size:11px;color:#facc15;margin-bottom:8px;min-height:14px;"></div>
          <div style="display:flex;flex-direction:column;gap:8px;">${wardrobeRows}</div>
        </div>
      `;
    } else if (deviceType === 'console') {
      bodyHtml = `
        <div style="padding:14px;flex:1;overflow-y:auto;">
          <div style="font-size:11px;color:#38bdf8;text-transform:uppercase;">QW Arcade & Sim AI</div>
          <h3 style="margin:4px 0 8px;color:#fff;">Demo Simulation & Controller Hub</h3>
          <p style="font-size:12px;color:#cbd5e1;margin:0 0 12px;">Active Scenario: <b>${this.state.consoleScenario}</b></p>
          <button id="qw-con-ping" style="padding:8px 14px;background:#7c3aed;color:#fff;border:none;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer;">
            Send Demo Telemetry Ping (:8787)
          </button>
          <span id="qw-con-status" style="margin-left:10px;font-size:12px;color:#4ade80;"></span>
        </div>
      `;
    }

    containerEl.innerHTML = `${topBar}${bodyHtml}`;

    // Bind events
    if (onSwitchToExternal) {
      const extBtn = containerEl.querySelector(`#qw-ext-toggle-${deviceType}`);
      if (extBtn) extBtn.onclick = onSwitchToExternal;
    }

    containerEl.querySelectorAll('.qw-tv-dist').forEach((btn) => {
      btn.onclick = () => {
        this.state.selectedDistrict = btn.getAttribute('data-dist');
        this.renderDeviceInternalApp(deviceType, containerEl, onSwitchToExternal);
      };
    });

    const bldgSel = containerEl.querySelector('#qw-lap-bldg');
    if (bldgSel) {
      bldgSel.onchange = (e) => {
        this.state.selectedBuilding = e.target.value;
        this.renderDeviceInternalApp(deviceType, containerEl, onSwitchToExternal);
      };
    }

    const scanBtn = containerEl.querySelector('#qw-phone-scan');
    if (scanBtn) {
      scanBtn.onclick = () => {
        this.runAccountFraudScan({
          playerId: p.playerId,
          email: p.email,
          activeSessionsCount: 1,
          isAuthorized: true
        });
        this.renderDeviceInternalApp(deviceType, containerEl, onSwitchToExternal);
      };
    }

    const msgEl = containerEl.querySelector('#qw-wardrobe-msg');
    containerEl.querySelectorAll('.qw-wardrobe-buy').forEach((btn) => {
      btn.onclick = () => {
        const res = this.buyWardrobeItem(btn.getAttribute('data-buy'));
        this.renderDeviceInternalApp(deviceType, containerEl, onSwitchToExternal);
        const updatedMsg = containerEl.querySelector('#qw-wardrobe-msg');
        if (updatedMsg) updatedMsg.textContent = res.message;
      };
    });

    containerEl.querySelectorAll('.qw-wardrobe-eq').forEach((btn) => {
      btn.onclick = () => {
        const res = this.equipWardrobeItem(btn.getAttribute('data-eq'));
        this.renderDeviceInternalApp(deviceType, containerEl, onSwitchToExternal);
        const updatedMsg = containerEl.querySelector('#qw-wardrobe-msg');
        if (updatedMsg) updatedMsg.textContent = res.message;
      };
    });

    const pingBtn = containerEl.querySelector('#qw-con-ping');
    if (pingBtn) {
      pingBtn.onclick = async () => {
        await this._sendTelemetry('CONSOLE_SIM_PING', { scenario: this.state.consoleScenario });
        const st = containerEl.querySelector('#qw-con-status');
        if (st) st.textContent = 'Telemetry dispatched';
      };
    }
  }

  _emit(eventName, payload) {
    if (this.onAction) {
      this.onAction(eventName, payload, this.state);
    }
  }

  async _sendTelemetry(eventType, details = {}) {
    try {
      await fetch(`${this.gatewayUrl}/api/v6/comms-telemetry`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: eventType,
          releaseGate: this.releaseGate,
          playerId: this.state.player.playerId,
          details,
          timestamp: new Date().toISOString()
        })
      });
    } catch (_) {
      // Offline-safe when gateway :8787 is not running
    }
  }/**
 * QUEBEC WORLD V6 — VIRTUAL COMMUNICATIONS & HARDWARE DEVICE HUB
 * File: QuebecCommsDeviceHub.js
 * Scope: v6.0.0-demo1 / v6.0.0-demo2-pilot (Demo Operating Gate)
 *
 * Boots QuebecInternalAIApps as the default startup screen on all 5 3D devices
 * (Smart TV, Laptop, Cellphone, Tablet, Gaming Console) before opening the
 * Google Drive Client Portal or external real-world app streams.
 */

import * as THREE from 'three';
import { CSS3DRenderer, CSS3DObject } from 'three/addons/renderers/CSS3DRenderer.js';
import { QuebecInternalAIApps } from './QuebecInternalAIApps.js';

export class QuebecCommsDeviceHub {
  constructor(options = {}) {
    this.scene = options.scene;
    this.camera = options.camera;
    this.webglRenderer = options.webglRenderer;
    this.container = options.container || document.body;

    // Google Cloud OAuth 2.0 Client ID & Local Gateway URL
    this.googleClientId = options.googleClientId || 'YOUR_GOOGLE_OAUTH_CLIENT_ID.apps.googleusercontent.com';
    this.gatewayUrl = options.gatewayUrl || 'http://127.0.0.1:8787';
    this.releaseGate = options.releaseGate || 'v6.0.0-demo1';

    // Optional explicit registered building names (standard building names only)
    this.registeredBuildingNames = Array.isArray(options.registeredBuildingNames)
      ? options.registeredBuildingNames
      : [];

    this.onLoadBuildingAsset = typeof options.onLoadBuildingAsset === 'function'
      ? options.onLoadBuildingAsset
      : null;

    // Internal AI Apps Suite (Default Startup Screen across all 5 devices)
    this.internalAI = options.internalAI instanceof QuebecInternalAIApps
      ? options.internalAI
      : new QuebecInternalAIApps({
          gatewayUrl: this.gatewayUrl,
          releaseGate: this.releaseGate,
          playerId: options.playerId || 'QW-DEMO-OP-01',
          displayName: options.displayName || 'Vumile Vincent Gabelana',
          registeredBuildings: this.registeredBuildingNames,
          onAction: (eventName, payload, state) => {
            this.playerProfile.displayName = state.player.displayName;
            if (state.player.playerId) this.playerProfile.playerId = state.player.playerId;
            if (eventName === 'BUILDINGS_UPDATED' && Array.isArray(payload)) {
              this.registeredBuildingNames = payload;
            }
          }
        });

    // Cached Drive building folders & drill-down state
    this.registeredBuildingFolders = [];
    this.activeBuildingFolderId = null;
    this.activeBuildingFolderName = null;
    this.activeBuildingSubFiles = [];
    this.buildingSearchFilter = '';

    // Active Player Profile & Device Routing State
    this.playerProfile = {
      playerId: this.internalAI.state.player.playerId,
      displayName: this.internalAI.state.player.displayName,
      email: null,
      sessionToken: null,
      activeDevice: 'cellphone',
      driveAccessToken: null,
      driveConnected: false,
      // Each device starts in 'internal' mode (Internal AI App) before 'portal' (Drive / External App)
      deviceModes: {
        tv: 'internal',
        laptop: 'internal',
        cellphone: 'internal',
        tablet: 'internal',
        console: 'internal'
      },
      boundAppSources: {
        tv: 'https://www.youtube.com/embed/jfKfPfyJRdk?autoplay=0&rel=0',
        laptop: 'drive://buildings',
        cellphone: 'https://open.spotify.com/embed/playlist/37i9dQZF1DXcBWIGoYBM5M',
        tablet: 'drive://buildings',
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
              await this.loadRegisteredBuildingFoldersFromDrive();
              await this._refreshPortalScreens();
              this._reportSessionToGateway('DRIVE_PORTAL_CONNECTED');
            }
          }
        });
      }
    };
    document.head.appendChild(script);
  }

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
    this.registeredBuildingFolders = [];
    this.activeBuildingFolderId = null;
    this.activeBuildingFolderName = null;
    this.activeBuildingSubFiles = [];
    this._refreshPortalScreens();
  }

  async _syncGoogleUserProfile() {
    try {
      const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${this.playerProfile.driveAccessToken}` }
      });
      const profile = await res.json();
      this.playerProfile.playerId = profile.sub || this.playerProfile.playerId;
      this.playerProfile.displayName = profile.name || this.playerProfile.displayName;
      this.playerProfile.email = profile.email;

      this.internalAI.updatePlayer({
        playerId: this.playerProfile.playerId,
        displayName: this.playerProfile.displayName
      });
    } catch (err) {
      console.error('[QuebecCommsDeviceHub] Profile fetch failed:', err);
    }
  }

  /**
   * 3. REGISTERED 3D BUILDING FOLDER DISCOVERY & STANDARD NAMING
   */
  formatStandardBuildingName(rawName = '') {
    return String(rawName)
      .replace(/[_-]+/g, ' ')
      .replace(/\b(grid|tile|sector|coord|x\d+|y\d+|z\d+)\b/gi, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  _isRegisteredBuildingFolder(folderName) {
    const clean = this.formatStandardBuildingName(folderName).toLowerCase();
    if (!clean) return false;

    if (this.registeredBuildingNames.length > 0) {
      const matchedExplicit = this.registeredBuildingNames.some(
        (reg) => clean.includes(this.formatStandardBuildingName(reg).toLowerCase())
      );
      if (matchedExplicit) return true;
    }

    const buildingKeywords = [
      'building', 'tower', 'hall', 'bay', 'hub', 'station', 'centre', 'center',
      'complex', 'civic', 'quebec', 'sandton', 'jozi', 'johannesburg',
      'glendale', 'durban', 'pretoria', 'architect', '3d model', '3d building',
      'residence', 'studio', 'pavilion', 'terminal', 'vault'
    ];
    return buildingKeywords.some((kw) => clean.includes(kw));
  }

  async loadRegisteredBuildingFoldersFromDrive() {
    if (!this.playerProfile.driveAccessToken) return [];

    const q = "mimeType = 'application/vnd.google-apps.folder' and trashed = false";
    const params = new URLSearchParams({
      pageSize: '100',
      orderBy: 'name',
      q,
      fields: 'files(id, name, webViewLink, modifiedTime, parents)'
    });

    const res = await fetch(`https://www.googleapis.com/drive/v3/files?${params.toString()}`, {
      headers: { Authorization: `Bearer ${this.playerProfile.driveAccessToken}` }
    });
    const data = await res.json();
    const folders = data.files || [];

    this.registeredBuildingFolders = folders
      .filter((f) => this._isRegisteredBuildingFolder(f.name))
      .map((f) => ({
        id: f.id,
        rawName: f.name,
        standardName: this.formatStandardBuildingName(f.name),
        webViewLink: f.webViewLink,
        modifiedTime: f.modifiedTime
      }));

    if (this.registeredBuildingFolders.length > 0) {
      this.internalAI.setRegisteredBuildings(
        this.registeredBuildingFolders.map((f) => f.standardName)
      );
    }

    return this.registeredBuildingFolders;
  }

  async openBuildingFolder(folderId, standardName) {
    if (!this.playerProfile.driveAccessToken || !folderId) return [];

    this.activeBuildingFolderId = folderId;
    this.activeBuildingFolderName = this.formatStandardBuildingName(standardName);

    const q = `'${folderId}' in parents and trashed = false`;
    const params = new URLSearchParams({
      pageSize: '50',
      orderBy: 'name',
      q,
      fields: 'files(id, name, mimeType, size, webViewLink, iconLink, modifiedTime)'
    });

    const res = await fetch(`https://www.googleapis.com/drive/v3/files?${params.toString()}`, {
      headers: { Authorization: `Bearer ${this.playerProfile.driveAccessToken}` }
    });
    const data = await res.json();
    this.activeBuildingSubFiles = (data.files || []).map((file) => ({
      ...file,
      standardName: this.formatStandardBuildingName(file.name),
      is3DMesh: /\.(glb|gltf|obj|fbx|json|bin|zip)$/i.test(file.name || '')
    }));

    await this._refreshBuildingDevices();
    return this.activeBuildingSubFiles;
  }

  async backToBuildingFolders() {
    this.activeBuildingFolderId = null;
    this.activeBuildingFolderName = null;
    this.activeBuildingSubFiles = [];
    await this._refreshBuildingDevices();
  }

  async triggerLoadBuildingIntoWorld(fileOrFolder) {
    const cleanName = this.formatStandardBuildingName(fileOrFolder.standardName || fileOrFolder.name);
    this.internalAI.state.selectedBuilding = cleanName;
    this._reportSessionToGateway('BUILDING_ASSET_SELECTED', {
      buildingName: cleanName,
      driveFileId: fileOrFolder.id
    });

    if (this.onLoadBuildingAsset) {
      this.onLoadBuildingAsset({
        id: fileOrFolder.id,
        name: cleanName,
        rawName: fileOrFolder.name,
        mimeType: fileOrFolder.mimeType || 'application/vnd.google-apps.folder',
        webViewLink: fileOrFolder.webViewLink,
        accessToken: this.playerProfile.driveAccessToken
      });
    }
  }

  /**
   * 4. PLAYER PROFILE & DEVICE MODE ('internal' default startup vs 'portal')
   */
  bindPlayerProfile(profileData) {
    this.playerProfile = {
      ...this.playerProfile,
      ...profileData,
      sessionToken: profileData.sessionToken || `QW-SESS-${Date.now()}`
    };
    this.internalAI.updatePlayer({
      playerId: this.playerProfile.playerId,
      displayName: this.playerProfile.displayName
    });
    this._reportSessionToGateway('PLAYER_PROFILE_BOUND');
    this._syncAllDeviceScreens();
  }

  setDeviceMode(deviceType, mode = 'internal') {
    this.playerProfile.activeDevice = deviceType;
    this.playerProfile.deviceModes[deviceType] = mode;
    this._updateSingleScreen(deviceType);
  }

  openPortalOnDevice(deviceType, targetSource = null) {
    if (targetSource) {
      this.playerProfile.boundAppSources[deviceType] = targetSource;
    }
    this.setDeviceMode(deviceType, 'portal');
  }

  returnToInternalAI(deviceType) {
    this.setDeviceMode(deviceType, 'internal');
  }

  setDeviceSource(deviceType, appUrlOrCommand) {
    this.playerProfile.activeDevice = deviceType;
    this.playerProfile.boundAppSources[deviceType] = appUrlOrCommand;
    this.playerProfile.deviceModes[deviceType] = 'portal';
    this._updateSingleScreen(deviceType);
  }

  /**
   * 5. SPAWN 3D HARDWARE DEVICES IN THE WORLD
   * Defaults to 'internal' mode so QuebecInternalAIApps renders at startup.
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

    const holeMat = new THREE.MeshBasicMaterial({
      color: 0x000000,
      opacity: 0,
      transparent: false,
      blending: THREE.NoBlending
    });
    const holeMesh = new THREE.Mesh(new THREE.PlaneGeometry(cfg.w, cfg.h), holeMat);
    holeMesh.position.z = cfg.d / 2 + 0.002;
    group.add(holeMesh);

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
    cssObj.scale.set(cfg.w / cfg.pxW, cfg.h / cfg.pxH, 1);

    this.scene.add(group);
    this.cssScene.add(cssObj);

    this.playerProfile.deviceModes[deviceType] = transform.initialMode || 'internal';
    this.devices.set(deviceType, { cfg, group, holeMesh, screenEl, cssObj });
    this._updateSingleScreen(deviceType);

    return group;
  }

  /**
   * Renders Internal AI App by default; switches to Drive Portal / External App on demand.
   */
  async _updateSingleScreen(deviceType) {
    const entry = this.devices.get(deviceType);
    if (!entry) return;

    const { cfg, screenEl } = entry;
    const mode = this.playerProfile.deviceModes[deviceType] || 'internal';

    // DEFAULT STARTUP SCREEN: Internal AI Apps
    if (mode === 'internal') {
      this.internalAI.renderDeviceInternalApp(deviceType, screenEl, () => {
        this.openPortalOnDevice(deviceType);
      });
      return;
    }

    // PORTAL / EXTERNAL APP VIEW
    const source = this.playerProfile.boundAppSources[deviceType];

    const headerHtml = `
      <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 14px;background:#0f172a;border-bottom:1px solid #1e293b;font-size:13px;">
        <div style="display:flex;align-items:center;gap:8px;">
          <button id="btn-back-ai-${deviceType}" style="padding:3px 8px;background:#1e293b;color:#38bdf8;border:1px solid #38bdf8;border-radius:4px;cursor:pointer;font-size:11px;">← Internal AI</button>
          <strong style="color:#38bdf8;">${cfg.label}</strong>
        </div>
        <span>Player: <b>${this.playerProfile.displayName}</b></span>
        <span style="color:${this.playerProfile.driveConnected ? '#4ade80' : '#facc15'};">
          ${this.playerProfile.driveConnected ? '● Drive Cloud Active' : '○ Drive Login Required'}
        </span>
      </div>
    `;

    // Registered 3D Building Folders View (Laptop & Tablet)
    if ((deviceType === 'laptop' || deviceType === 'tablet') && source && source.startsWith('drive://')) {
      if (!this.playerProfile.driveConnected) {
        screenEl.innerHTML = `
          ${headerHtml}
          <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;">
            <h2 style="margin:0 0 8px;color:#fff;">Registered 3D Building Folders — Drive Portal</h2>
            <p style="margin:0 0 18px;color:#94a3b8;max-width:460px;">
              Sign in with your Google Client Login to filter and load your registered 3D building folders onto this ${deviceType}.
            </p>
            <button id="btn-bldg-login-${deviceType}" style="padding:12px 22px;background:#2563eb;color:#fff;border:none;border-radius:6px;font-weight:600;cursor:pointer;font-size:15px;">
              Sign In & Filter 3D Buildings
            </button>
          </div>
        `;
        screenEl.querySelector(`#btn-back-ai-${deviceType}`).onclick = () => this.returnToInternalAI(deviceType);
        const btn = screenEl.querySelector(`#btn-bldg-login-${deviceType}`);
        if (btn) btn.onclick = () => this.loginDrivePortal();
        return;
      }

      if (this.registeredBuildingFolders.length === 0) {
        await this.loadRegisteredBuildingFoldersFromDrive();
      }

      if (this.activeBuildingFolderId) {
        const subRows = this.activeBuildingSubFiles.map((file, idx) => `
          <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;background:#1e293b;border-radius:6px;border:1px solid #334155;">
            <div style="overflow:hidden;">
              <div style="font-weight:600;color:#f8fafc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${file.standardName || file.name}</div>
              <div style="font-size:11px;color:#94a3b8;">${file.is3DMesh ? '3D Building Asset' : file.mimeType}</div>
            </div>
            <div style="display:flex;gap:8px;flex-shrink:0;">
              <button data-sub-idx="${idx}" class="qw-load-sub-btn" style="padding:5px 10px;background:#0284c7;color:#fff;border:none;border-radius:4px;font-size:12px;cursor:pointer;">Load into V6</button>
              ${file.webViewLink ? `<a href="${file.webViewLink}" target="_blank" rel="noopener" style="padding:5px 8px;background:#334155;color:#e2e8f0;border-radius:4px;font-size:12px;text-decoration:none;">Drive ↗</a>` : ''}
            </div>
          </div>
        `).join('');

        screenEl.innerHTML = `
          ${headerHtml}
          <div style="padding:12px 14px;flex:1;overflow-y:auto;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
              <button id="btn-back-buildings-${deviceType}" style="padding:6px 12px;background:#1e293b;color:#38bdf8;border:1px solid #38bdf8;border-radius:5px;cursor:pointer;font-size:12px;">← All Registered Buildings</button>
              <strong style="color:#fff;">Building: ${this.activeBuildingFolderName}</strong>
              <button id="btn-load-folder-${deviceType}" style="padding:6px 12px;background:#16a34a;color:#fff;border:none;border-radius:5px;cursor:pointer;font-size:12px;font-weight:600;">Load Folder into World</button>
            </div>
            <div style="display:flex;flex-direction:column;gap:8px;">
              ${subRows || '<p style="color:#94a3b8;">No files inside this building folder.</p>'}
            </div>
          </div>
        `;

        screenEl.querySelector(`#btn-back-ai-${deviceType}`).onclick = () => this.returnToInternalAI(deviceType);
        screenEl.querySelector(`#btn-back-buildings-${deviceType}`).onclick = () => this.backToBuildingFolders();
        screenEl.querySelector(`#btn-load-folder-${deviceType}`).onclick = () => this.triggerLoadBuildingIntoWorld({
          id: this.activeBuildingFolderId,
          standardName: this.activeBuildingFolderName,
          name: this.activeBuildingFolderName
        });
        screenEl.querySelectorAll('.qw-load-sub-btn').forEach((btn) => {
          btn.onclick = () => {
            const idx = Number(btn.getAttribute('data-sub-idx'));
            const chosen = this.activeBuildingSubFiles[idx];
            if (chosen) this.triggerLoadBuildingIntoWorld(chosen);
          };
        });
        return;
      }

      const filterTerm = this.buildingSearchFilter.trim().toLowerCase();
      const filteredFolders = this.registeredBuildingFolders.filter((f) =>
        !filterTerm || f.standardName.toLowerCase().includes(filterTerm)
      );

      const folderCards = filteredFolders.map((folder, idx) => `
        <div style="display:flex;flex-direction:column;justify-content:space-between;padding:12px;background:#1e293b;border-radius:8px;border:1px solid #334155;gap:10px;">
          <div>
            <div style="font-size:11px;color:#38bdf8;text-transform:uppercase;letter-spacing:0.04em;">Registered 3D Building</div>
            <div style="font-size:15px;font-weight:700;color:#f8fafc;margin-top:2px;">${folder.standardName}</div>
          </div>
          <div style="display:flex;gap:8px;">
            <button data-folder-idx="${idx}" class="qw-open-folder-btn" style="flex:1;padding:6px 10px;background:#0f172a;color:#e2e8f0;border:1px solid #475569;border-radius:5px;cursor:pointer;font-size:12px;">Inspect Folder</button>
            <button data-stage-idx="${idx}" class="qw-stage-bldg-btn" style="flex:1;padding:6px 10px;background:#2563eb;color:#fff;border:none;border-radius:5px;cursor:pointer;font-size:12px;font-weight:600;">Load in 3D</button>
          </div>
        </div>
      `).join('');

      screenEl.innerHTML = `
        ${headerHtml}
        <div style="padding:12px 14px;flex:1;overflow-y:auto;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;flex-wrap:wrap;">
            <div>
              <span style="font-size:14px;font-weight:700;color:#fff;">Registered 3D Buildings (${filteredFolders.length})</span>
              <span style="display:block;font-size:11px;color:#94a3b8;">Account: ${this.playerProfile.email}</span>
            </div>
            <div style="display:flex;gap:8px;align-items:center;">
              <input id="input-bldg-filter-${deviceType}" type="text" placeholder="Filter building name..." value="${this.buildingSearchFilter}"
                style="padding:6px 10px;background:#020617;color:#f8fafc;border:1px solid #334155;border-radius:5px;font-size:12px;" />
              <button id="btn-refresh-bldgs-${deviceType}" style="padding:6px 10px;background:#1e293b;color:#38bdf8;border:1px solid #38bdf8;border-radius:5px;cursor:pointer;font-size:12px;">Rescan Drive</button>
              <button id="btn-bldg-logout-${deviceType}" style="padding:6px 10px;background:#334155;color:#fff;border:none;border-radius:5px;cursor:pointer;font-size:12px;">Sign Out</button>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px;">
            ${folderCards || '<p style="color:#94a3b8;">No matching registered 3D building folders found in Google Drive.</p>'}
          </div>
        </div>
      `;

      screenEl.querySelector(`#btn-back-ai-${deviceType}`).onclick = () => this.returnToInternalAI(deviceType);
      const filterInput = screenEl.querySelector(`#input-bldg-filter-${deviceType}`);
      if (filterInput) {
        filterInput.oninput = async (e) => {
          this.buildingSearchFilter = e.target.value;
          await this._refreshBuildingDevices();
        };
      }
      screenEl.querySelector(`#btn-refresh-bldgs-${deviceType}`).onclick = async () => {
        await this.loadRegisteredBuildingFoldersFromDrive();
        await this._refreshBuildingDevices();
      };
      screenEl.querySelector(`#btn-bldg-logout-${deviceType}`).onclick = () => this.logoutDrivePortal();

      screenEl.querySelectorAll('.qw-open-folder-btn').forEach((btn) => {
        btn.onclick = () => {
          const folder = filteredFolders[Number(btn.getAttribute('data-folder-idx'))];
          if (folder) this.openBuildingFolder(folder.id, folder.standardName);
        };
      });
      screenEl.querySelectorAll('.qw-stage-bldg-btn').forEach((btn) => {
        btn.onclick = () => {
          const folder = filteredFolders[Number(btn.getAttribute('data-stage-idx'))];
          if (folder) this.triggerLoadBuildingIntoWorld(folder);
        };
      });
      return;
    }

    // External App Stream View (TV, Cellphone, Console)
    screenEl.innerHTML = `
      ${headerHtml}
      <div style="display:flex;gap:6px;padding:6px 12px;background:#020617;border-bottom:1px solid #1e293b;">
        <button data-src="https://www.youtube.com/embed/jfKfPfyJRdk" class="qw-app-btn">YouTube</button>
        <button data-src="https://open.spotify.com/embed/playlist/37i9dQZF1DXcBWIGoYBM5M" class="qw-app-btn">Spotify</button>
        <button data-src="https://embed.music.apple.com/za/playlist/todays-hits/pl.f4d106fed2bd41149aaacabb233eb5eb" class="qw-app-btn">Apple Music</button>
        <button data-src="drive://buildings" class="qw-app-btn">3D Buildings</button>
      </div>
      <iframe
        src="${source}"
        style="flex:1;width:100%;border:none;background:#000;"
        allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
        referrerpolicy="strict-origin-when-cross-origin">
      </iframe>
    `;

    screenEl.querySelector(`#btn-back-ai-${deviceType}`).onclick = () => this.returnToInternalAI(deviceType);
    screenEl.querySelectorAll('.qw-app-btn').forEach((btn) => {
      btn.style.cssText = 'padding:4px 10px;background:#1e293b;color:#e2e8f0;border:1px solid #334155;border-radius:4px;font-size:12px;cursor:pointer;';
      btn.onclick = () => this.setDeviceSource(deviceType, btn.getAttribute('data-src'));
    });
  }

  async _refreshBuildingDevices() {
    for (const deviceType of ['laptop', 'tablet']) {
      if (this.devices.has(deviceType) && this.playerProfile.deviceModes[deviceType] === 'portal') {
        await this._updateSingleScreen(deviceType);
      }
    }
  }

  async _refreshPortalScreens() {
    for (const [deviceType] of this.devices) {
      if (this.playerProfile.deviceModes[deviceType] === 'portal') {
        await this._updateSingleScreen(deviceType);
      }
    }
  }

  _syncAllDeviceScreens() {
    for (const [deviceType] of this.devices) {
      this._updateSingleScreen(deviceType);
    }
  }

  /**
   * 6. SUPERCOMPUTER GATEWAY TELEMETRY (:8787)
   */
  async _reportSessionToGateway(eventType, extra = {}) {
    try {
      await fetch(`${this.gatewayUrl}/api/v6/comms-telemetry`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: eventType,
          releaseGate: this.releaseGate,
          playerId: this.playerProfile.playerId,
          email: this.playerProfile.email,
          sessionToken: this.playerProfile.sessionToken,
          activeDevice: this.playerProfile.activeDevice,
          ...extra,
          timestamp: new Date().toISOString()
        })
      });
    } catch (_) {
      // Offline-safe fallback when :8787 gateway is not running
    }
  }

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
  /**
 * QUEBEC WORLD V6 — POCKET CELLPHONE HUD TOGGLE
 * File: QuebecPocketCellphoneHUD.js
 * Scope: v6.0.0-demo1 / v6.0.0-demo2-pilot (Demo Operating Gate)
 *
 * Provides a screen toggle button and slide-up pocket cellphone overlay that:
 *  - Opens the internal AI app ('cellphone' -> QW PocketComms & Guard AI)
 *  - Switches active devices ('tv' | 'laptop' | 'cellphone' | 'tablet' | 'console')
 *  - Toggles a chosen device between 'internal' AI mode and 'portal' mode
 */

export class QuebecPocketCellphoneHUD {
  constructor(options = {}) {
    this.commsHub = options.commsHub;
    this.internalAI = options.internalAI || (this.commsHub ? this.commsHub.internalAI : null);
    this.container = options.container || document.body;
    this.releaseGate = options.releaseGate || 'v6.0.0-demo1';

    this.isOpen = false;
    this.tab = 'ai'; // 'ai' | 'devices'
    this.selectedTargetDevice = this.commsHub?.playerProfile?.activeDevice || 'cellphone';

    this.deviceLabels = {
      tv: 'Smart TV',
      laptop: 'Laptop',
      cellphone: 'Cellphone',
      tablet: 'Tablet',
      console: 'Gaming Console'
    };

    this.toggleBtn = null;
    this.hudPanel = null;

    this._buildDOM();
    this.render();
  }

  _buildDOM() {
    if (document.getElementById('qw-pocket-phone-root')) return;

    const root = document.createElement('div');
    root.id = 'qw-pocket-phone-root';
    root.style.cssText = 'position:fixed;right:18px;bottom:18px;z-index:25;font-family:system-ui,-apple-system,sans-serif;pointer-events:none;';

    this.toggleBtn = document.createElement('button');
    this.toggleBtn.type = 'button';
    this.toggleBtn.style.cssText = [
      'pointer-events:auto;',
      'padding:10px 16px;',
      'background:#0f172a;',
      'color:#38bdf8;',
      'border:1.5px solid #38bdf8;',
      'border-radius:999px;',
      'font-size:13px;',
      'font-weight:700;',
      'cursor:pointer;',
      'box-shadow:0 8px 24px rgba(0,0,0,0.45);'
    ].join('');
    this.toggleBtn.onclick = () => this.toggle();

    this.hudPanel = document.createElement('div');
    this.hudPanel.style.cssText = [
      'pointer-events:auto;',
      'display:none;',
      'width:340px;',
      'max-height:540px;',
      'margin-bottom:10px;',
      'background:#090d16;',
      'color:#e2e8f0;',
      'border:2px solid #38bdf8;',
      'border-radius:16px;',
      'overflow:hidden;',
      'box-shadow:0 16px 40px rgba(0,0,0,0.65);',
      'flex-direction:column;'
    ].join('');

    root.appendChild(this.hudPanel);
    root.appendChild(this.toggleBtn);
    this.container.appendChild(root);
  }

  toggle(forceState = null) {
    this.isOpen = typeof forceState === 'boolean' ? forceState : !this.isOpen;
    this.hudPanel.style.display = this.isOpen ? 'flex' : 'none';
    if (this.isOpen) {
      this.render();
    }
  }

  openInternalAIApp() {
    this.tab = 'ai';
    this.selectedTargetDevice = 'cellphone';
    if (this.commsHub) {
      this.commsHub.setDeviceMode('cellphone', 'internal');
    }
    this.toggle(true);
  }

  switchToDevice(deviceType, mode = null) {
    this.selectedTargetDevice = deviceType;
    if (this.commsHub) {
      if (mode) {
        this.commsHub.setDeviceMode(deviceType, mode);
      } else {
        this.commsHub.playerProfile.activeDevice = deviceType;
        this.commsHub._syncAllDeviceScreens();
      }
    }
    this.render();
  }

  toggleDeviceMode(deviceType) {
    if (!this.commsHub) return;
    const currentMode = this.commsHub.playerProfile.deviceModes[deviceType] || 'internal';
    const nextMode = currentMode === 'internal' ? 'portal' : 'internal';
    this.commsHub.setDeviceMode(deviceType, nextMode);
    this.render();
  }

  render() {
    if (!this.toggleBtn || !this.hudPanel) return;

    this.toggleBtn.textContent = this.isOpen
      ? '✕ Hide Pocket Phone'
      : `📱 Pocket Phone (${this.releaseGate})`;

    if (!this.isOpen) return;

    const navBar = `
      <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 12px;background:#0f172a;border-bottom:1px solid #1e293b;font-size:12px;">
        <strong style="color:#38bdf8;">QW POCKET HUD</strong>
        <div style="display:flex;gap:6px;">
          <button id="qw-hud-tab-ai" style="padding:4px 9px;border-radius:5px;border:1px solid ${this.tab === 'ai' ? '#38bdf8' : '#334155'};background:${this.tab === 'ai' ? '#0369a1' : '#1e293b'};color:#fff;font-size:11px;cursor:pointer;">Internal AI</button>
          <button id="qw-hud-tab-dev" style="padding:4px 9px;border-radius:5px;border:1px solid ${this.tab === 'devices' ? '#38bdf8' : '#334155'};background:${this.tab === 'devices' ? '#0369a1' : '#1e293b'};color:#fff;font-size:11px;cursor:pointer;">Devices</button>
        </div>
      </div>
    `;

    if (this.tab === 'ai') {
      const bodyMount = document.createElement('div');
      bodyMount.style.cssText = 'flex:1;overflow-y:auto;display:flex;flex-direction:column;';

      this.hudPanel.innerHTML = navBar;
      this.hudPanel.appendChild(bodyMount);

      if (this.internalAI) {
        this.internalAI.renderDeviceInternalApp('cellphone', bodyMount, () => {
          this.switchToDevice('cellphone', 'portal');
        });
      } else {
        bodyMount.innerHTML = '<div style="padding:14px;font-size:12px;color:#94a3b8;">Internal AI module not attached.</div>';
      }
    } else {
      const activeDev = this.commsHub?.playerProfile?.activeDevice || this.selectedTargetDevice;
      const rows = Object.keys(this.deviceLabels).map((devKey) => {
        const label = this.deviceLabels[devKey];
        const mode = this.commsHub?.playerProfile?.deviceModes?.[devKey] || 'internal';
        const isSelected = activeDev === devKey;

        return `
          <div style="display:flex;justify-content:space-between;align-items:center;padding:9px 10px;background:#1e293b;border-radius:8px;border:1px solid ${isSelected ? '#38bdf8' : '#334155'};font-size:12px;">
            <div>
              <div style="font-weight:700;color:#fff;">${label}</div>
              <div style="font-size:11px;color:#94a3b8;">Mode: <b>${mode === 'internal' ? 'Internal AI' : 'Portal / Drive'}</b></div>
            </div>
            <div style="display:flex;gap:6px;">
              <button data-focus="${devKey}" class="qw-hud-focus" style="padding:5px 8px;background:${isSelected ? '#2563eb' : '#0f172a'};color:#fff;border:1px solid #475569;border-radius:5px;font-size:11px;cursor:pointer;">Focus</button>
              <button data-mode="${devKey}" class="qw-hud-mode" style="padding:5px 8px;background:#334155;color:#38bdf8;border:none;border-radius:5px;font-size:11px;cursor:pointer;">${mode === 'internal' ? 'Portal' : 'AI App'}</button>
            </div>
          </div>
        `;
      }).join('');

      this.hudPanel.innerHTML = `
        ${navBar}
        <div style="padding:12px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;">
          <div style="font-size:11px;color:#94a3b8;">Active Device: <b style="color:#fff;">${this.deviceLabels[activeDev] || activeDev}</b></div>
          ${rows}
        </div>
      `;

      this.hudPanel.querySelectorAll('.qw-hud-focus').forEach((btn) => {
        btn.onclick = () => this.switchToDevice(btn.getAttribute('data-focus'));
      });
      this.hudPanel.querySelectorAll('.qw-hud-mode').forEach((btn) => {
        btn.onclick = () => this.toggleDeviceMode(btn.getAttribute('data-mode'));
      });
    }

    const aiTabBtn = this.hudPanel.querySelector('#qw-hud-tab-ai');
    const devTabBtn = this.hudPanel.querySelector('#qw-hud-tab-dev');
    if (aiTabBtn) {
      aiTabBtn.onclick = () => {
        this.tab = 'ai';
        this.render();
      };
    }
    if (devTabBtn) {
      devTabBtn.onclick = () => {
        this.tab = 'devices';
        this.render();
      };
    }
  }
}/**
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
})();// QUEBEC WORLD V6 — Manual Copy-and-Paste World Communications Gateway Server (Node.js built-ins only)
// Guardrails: operating_demo: true | live_release: false | manual_review_required: true
// Note: Non-settlement LAN + localhost HTTP/WebSocket relay on 0.0.0.0:8787; zero PII enforced.

import http from "node:http";
import crypto from "node:crypto";

const PORT = Number(process.env.QW_GATEWAY_PORT || 8787);
const HOST = process.env.QW_GATEWAY_HOST || "0.0.0.0";
const DEFAULT_ROOM_ID = "QW-V6-MRQA-QUANTUM-SYNC-ROOM";

const SIM_META = Object.freeze({
  operating_demo: true,
  live_release: false,
  manual_review_required: true,
  readOnlyVault: true,
  readOnlyBaseScene: true,
  fin_res_v6_read_only: true,
  reserve_buffer_rule: "minReserveM3 + foundationReserveBufferM3",
  canGeneratePropulsionEnergy: false,
  piiIncluded: false
});

let latestGatewaySnapshot = {
  ...SIM_META,
  syncedAtIso: null,
  status: "AWAITING_FIRST_SNAPSHOT"
};

const activeSockets = new Map();
const commsHistory = [];
const MAX_COMMS_HISTORY = 50;

function stripPotentialPii(obj) {
  if (!obj || typeof obj !== "object") return obj;
  if (Array.isArray(obj)) return obj.map(stripPotentialPii);
  const blockedKeys = new Set([
    "email",
    "phone",
    "phoneNumber",
    "fullName",
    "realName",
    "address",
    "street",
    "password",
    "token",
    "ipAddress"
  ]);
  const clean = {};
  for (const [k, v] of Object.entries(obj)) {
    if (blockedKeys.has(k)) continue;
    clean[k] = stripPotentialPii(v);
  }
  clean.piiIncluded = false;
  clean.canGeneratePropulsionEnergy = false;
  return clean;
}

function encodeWsTextFrame(text) {
  const payload = Buffer.from(String(text), "utf8");
  const len = payload.length;
  if (len < 126) {
    return Buffer.concat([Buffer.from([0x81, len]), payload]);
  }
  if (len < 65536) {
    const header = Buffer.alloc(4);
    header[0] = 0x81;
    header[1] = 126;
    header.writeUInt16BE(len, 2);
    return Buffer.concat([header, payload]);
  }
  const header = Buffer.alloc(10);
  header[0] = 0x81;
  header[1] = 127;
  header.writeBigUInt64BE(BigInt(len), 2);
  return Buffer.concat([header, payload]);
}

function decodeWsFrames(buffer) {
  const messages = [];
  let offset = 0;

  while (offset + 2 <= buffer.length) {
    const firstByte = buffer[offset];
    const secondByte = buffer[offset + 1];
    const opcode = firstByte & 0x0f;
    const isMasked = (secondByte & 0x80) !== 0;
    let payloadLen = secondByte & 0x7f;
    let cursor = offset + 2;

    if (payloadLen === 126) {
      if (cursor + 2 > buffer.length) break;
      payloadLen = buffer.readUInt16BE(cursor);
      cursor += 2;
    } else if (payloadLen === 127) {
      if (cursor + 8 > buffer.length) break;
      payloadLen = Number(buffer.readBigUInt64BE(cursor));
      cursor += 8;
    }

    const maskBytes = isMasked ? 4 : 0;
    if (cursor + maskBytes + payloadLen > buffer.length) break;

    let payload = buffer.subarray(cursor + maskBytes, cursor + maskBytes + payloadLen);
    if (isMasked) {
      const mask = buffer.subarray(cursor, cursor + 4);
      const unmasked = Buffer.alloc(payloadLen);
      for (let i = 0; i < payloadLen; i += 1) {
        unmasked[i] = payload[i] ^ mask[i % 4];
      }
      payload = unmasked;
    }

    messages.push({ opcode, payload });
    offset = cursor + maskBytes + payloadLen;
  }

  return { messages, remaining: buffer.subarray(offset) };
}

function broadcastJson(envelope, excludeClientId = null) {
  const safeEnvelope = stripPotentialPii({
    ...SIM_META,
    ...envelope,
    serverTimestampIso: new Date().toISOString()
  });
  const frame = encodeWsTextFrame(JSON.stringify(safeEnvelope));

  for (const [clientId, client] of activeSockets.entries()) {
    if (excludeClientId && clientId === excludeClientId) continue;
    if (!client.socket.destroyed && client.socket.writable) {
      client.socket.write(frame);
    }
  }
}

function setCorsHeaders(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-Quebec-Role");
}

const server = http.createServer((req, res) => {
  setCorsHeaders(res);

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = new URL(req.url || "/", `http://${req.headers.host || "127.0.0.1"}`);

  if (url.pathname === "/health" || url.pathname === "/api/quebec/comms-status") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(
      JSON.stringify({
        ...SIM_META,
        ok: true,
        service: "QUEBEC_SUPERCOMPUTER_GATEWAY_COMMS_V6",
        roomId: DEFAULT_ROOM_ID,
        connectedClients: activeSockets.size,
        commsHistoryCount: commsHistory.length,
        hasSnapshot: Boolean(latestGatewaySnapshot.syncedAtIso)
      })
    );
    return;
  }

  if (url.pathname === "/api/quebec/mars-ai-sync" && req.method === "GET") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify(latestGatewaySnapshot));
    return;
  }

  if (url.pathname === "/api/quebec/mars-ai-sync" && req.method === "POST") {
    let rawBody = "";
    req.on("data", (chunk) => {
      rawBody += chunk;
      if (rawBody.length > 5_000_000) req.destroy();
    });
    req.on("end", () => {
      try {
        const parsed = rawBody ? JSON.parse(rawBody) : {};
        latestGatewaySnapshot = stripPotentialPii({
          ...parsed,
          ...SIM_META,
          gatewayReceivedAtIso: new Date().toISOString()
        });

        broadcastJson({
          type: "SNAPSHOT_BROADCAST",
          roomId: DEFAULT_ROOM_ID,
          syncedAtIso: latestGatewaySnapshot.syncedAtIso || latestGatewaySnapshot.gatewayReceivedAtIso
        });

        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(
          JSON.stringify({
            ...SIM_META,
            ok: true,
            connectedClients: activeSockets.size,
            receivedAtIso: latestGatewaySnapshot.gatewayReceivedAtIso
          })
        );
      } catch (err) {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ ...SIM_META, ok: false, error: "INVALID_JSON_PAYLOAD" }));
      }
    });
    return;
  }

  res.writeHead(404, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ ...SIM_META, ok: false, error: "ROUTE_NOT_FOUND" }));
});

server.on("upgrade", (req, socket) => {
  const wsKey = req.headers["sec-websocket-key"];
  if (!wsKey) {
    socket.destroy();
    return;
  }

  const acceptKey = crypto
    .createHash("sha1")
    .update(`${wsKey}258EAFA5-E914-47DA-95CA-C5AB0DC85B11`)
    .digest("base64");

  socket.write(
    [
      "HTTP/1.1 101 Switching Protocols",
      "Upgrade: websocket",
      "Connection: Upgrade",
      `Sec-WebSocket-Accept: ${acceptKey}`,
      "\r\n"
    ].join("\r\n")
  );

  const clientId = `QW-NODE-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
  const clientRecord = {
    clientId,
    roomId: DEFAULT_ROOM_ID,
    deviceType: "UNKNOWN_TERMINAL",
    islandId: "AF-ISL-01",
    socket,
    rxBuffer: Buffer.alloc(0)
  };
  activeSockets.set(clientId, clientRecord);

  socket.write(
    encodeWsTextFrame(
      JSON.stringify({
        ...SIM_META,
        type: "WELCOME_ACK",
        clientId,
        roomId: DEFAULT_ROOM_ID,
        connectedClients: activeSockets.size,
        recentComms: commsHistory.slice(-15)
      })
    )
  );

  broadcastJson(
    {
      type: "NODE_JOINED",
      roomId: DEFAULT_ROOM_ID,
      clientId,
      connectedClients: activeSockets.size
    },
    clientId
  );

  socket.on("data", (chunk) => {
    clientRecord.rxBuffer = Buffer.concat([clientRecord.rxBuffer, chunk]);
    const { messages, remaining } = decodeWsFrames(clientRecord.rxBuffer);
    clientRecord.rxBuffer = remaining;

    for (const msg of messages) {
      if (msg.opcode === 0x8) {
        socket.end();
        return;
      }
      if (msg.opcode === 0x9) {
        socket.write(Buffer.from([0x8a, 0x00]));
        continue;
      }
      if (msg.opcode !== 0x1) continue;

      try {
        const incoming = stripPotentialPii(JSON.parse(msg.payload.toString("utf8")));
        const msgType = String(incoming.type || "DISPATCH_COMMS").toUpperCase();

        if (incoming.deviceType) clientRecord.deviceType = String(incoming.deviceType);
        if (incoming.islandId) clientRecord.islandId = String(incoming.islandId);

        if (msgType === "HEARTBEAT") {
          socket.write(
            encodeWsTextFrame(
              JSON.stringify({
                ...SIM_META,
                type: "HEARTBEAT_ACK",
                clientId,
                connectedClients: activeSockets.size
              })
            )
          );
          continue;
        }

        const relayPacket = {
          ...incoming,
          ...SIM_META,
          type: msgType,
          senderClientId: clientId,
          roomId: incoming.roomId || DEFAULT_ROOM_ID,
          deviceType: clientRecord.deviceType,
          islandId: clientRecord.islandId,
          relayedAtIso: new Date().toISOString()
        };

        if (msgType === "DISPATCH_COMMS") {
          commsHistory.push(relayPacket);
          if (commsHistory.length > MAX_COMMS_HISTORY) commsHistory.shift();
        }

        broadcastJson(relayPacket, clientId);
      } catch {
        socket.write(
          encodeWsTextFrame(
            JSON.stringify({ ...SIM_META, type: "COMMS_ERROR", reason: "INVALID_JSON_FRAME" })
          )
        );
      }
    }
  });

  const cleanup = () => {
    if (!activeSockets.has(clientId)) return;
    activeSockets.delete(clientId);
    broadcastJson({
      type: "NODE_LEFT",
      roomId: DEFAULT_ROOM_ID,
      clientId,
      connectedClients: activeSockets.size
    });
  };

  socket.on("close", cleanup);
  socket.on("error", cleanup);
});

server.listen(PORT, HOST, () => {
  console.log(
    `[QUEBEC WORLD V6 COMMS] Listening on http://${HOST}:${PORT} (WS: ws://${HOST}:${PORT}/ws/quebec-v6)`
  );
});// QUEBEC WORLD V6 — Manual Copy-and-Paste World Communications Client (Browser & Three.js)
// Guardrails: operating_demo: true | live_release: false | manual_review_required: true
// Note: Non-settlement real-time WebSocket + HTTP gateway communications client; zero PII.

export function createQuebecV6WorldCommsClient({
  gatewayHost = typeof window !== "undefined" && window.location?.hostname
    ? window.location.hostname
    : "127.0.0.1",
  gatewayPort = 8787,
  useTls = typeof window !== "undefined" && window.location?.protocol === "https:",
  roomId = "QW-V6-MRQA-QUANTUM-SYNC-ROOM",
  deviceType = "LAPTOP",
  islandId = "AF-ISL-01",
  roleCode = "FOUNDER_ARCHITECT_SIM",
  onMessage = null,
  onStatusChange = null
} = {}) {
  const simMeta = {
    operating_demo: true,
    live_release: false,
    manual_review_required: true,
    readOnlyVault: true,
    readOnlyBaseScene: true,
    fin_res_v6_read_only: true,
    reserve_buffer_rule: "minReserveM3 + foundationReserveBufferM3",
    canGeneratePropulsionEnergy: false,
    piiIncluded: false
  };

  const httpProto = useTls ? "https" : "http";
  const wsProto = useTls ? "wss" : "ws";
  const baseHttpUrl = `${httpProto}://${gatewayHost}:${gatewayPort}`;
  const wsUrl = `${wsProto}://${gatewayHost}:${gatewayPort}/ws/quebec-v6`;

  let socket = null;
  let connectionState = "DISCONNECTED";
  let clientId = null;
  let connectedClients = 0;
  let reconnectAttempts = 0;
  let reconnectTimer = null;
  let heartbeatTimer = null;
  let manuallyClosed = false;
  const recentMessages = [];

  function setStatus(nextState) {
    connectionState = nextState;
    if (typeof onStatusChange === "function") {
      onStatusChange(getSnapshot());
    }
  }

  function sanitizeOutbound(payload) {
    if (!payload || typeof payload !== "object") return { ...simMeta };
    const forbidden = new Set([
      "email",
      "phone",
      "phoneNumber",
      "fullName",
      "realName",
      "address",
      "password",
      "token"
    ]);
    const clean = {};
    for (const [key, val] of Object.entries(payload)) {
      if (forbidden.has(key)) continue;
      clean[key] = val;
    }
    return {
      ...clean,
      ...simMeta,
      roomId,
      deviceType,
      islandId,
      roleCode,
      canGeneratePropulsionEnergy: false,
      piiIncluded: false
    };
  }

  function startHeartbeat() {
    stopHeartbeat();
    heartbeatTimer = setInterval(() => {
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify(sanitizeOutbound({ type: "HEARTBEAT" })));
      }
    }, 20000);
  }

  function stopHeartbeat() {
    if (heartbeatTimer) {
      clearInterval(heartbeatTimer);
      heartbeatTimer = null;
    }
  }

  function scheduleReconnect() {
    if (manuallyClosed || reconnectTimer) return;
    const delayMs = Math.min(15000, 1000 * Math.pow(2, reconnectAttempts));
    reconnectAttempts += 1;
    reconnectTimer = setTimeout(() => {
      reconnectTimer = null;
      connect();
    }, delayMs);
  }

  function connect() {
    if (typeof WebSocket === "undefined") {
      setStatus("WS_UNAVAILABLE");
      return getSnapshot();
    }
    if (socket && (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING)) {
      return getSnapshot();
    }

    manuallyClosed = false;
    setStatus("CONNECTING");

    try {
      socket = new WebSocket(wsUrl);
    } catch {
      setStatus("ERROR");
      scheduleReconnect();
      return getSnapshot();
    }

    socket.onopen = () => {
      reconnectAttempts = 0;
      setStatus("CONNECTED");
      startHeartbeat();
      sendPacket({
        type: "SYNC_PLAYER_PRESENCE",
        status: "ONLINE_SIM"
      });
    };

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(String(event.data || "{}"));
        if (data.clientId) clientId = data.clientId;
        if (typeof data.connectedClients === "number") {
          connectedClients = data.connectedClients;
        }
        if (Array.isArray(data.recentComms)) {
          recentMessages.splice(0, recentMessages.length, ...data.recentComms.slice(-25));
        } else if (data.type && data.type !== "HEARTBEAT_ACK") {
          recentMessages.push(data);
          if (recentMessages.length > 25) recentMessages.shift();
        }
        if (typeof onMessage === "function") {
          onMessage(data, getSnapshot());
        }
      } catch {
        // Ignore malformed non-JSON frame
      }
    };

    socket.onclose = () => {
      stopHeartbeat();
      setStatus("DISCONNECTED");
      scheduleReconnect();
    };

    socket.onerror = () => {
      setStatus("ERROR");
    };

    return getSnapshot();
  }

  function sendPacket(payload = {}) {
    const packet = sanitizeOutbound(payload);
    if (!socket || socket.readyState !== WebSocket.OPEN) {
      return { ...simMeta, ok: false, reason: "SOCKET_NOT_OPEN", connectionState };
    }
    socket.send(JSON.stringify(packet));
    return { ...simMeta, ok: true, packet };
  }

  function sendChannelRadioMessage({
    channel = "QUANTUM_AIRPORT_OPS",
    messageCode = "STATUS_NOMINAL",
    note = ""
  } = {}) {
    return sendPacket({
      type: "DISPATCH_COMMS",
      channel: String(channel || "QUANTUM_AIRPORT_OPS"),
      messageCode: String(messageCode || "STATUS_NOMINAL"),
      note: String(note || "").slice(0, 240)
    });
  }

  function syncDeviceState({ targetDeviceType = deviceType, activeChannel = "YouTube" } = {}) {
    return sendPacket({
      type: "DEVICE_CHANNEL_SYNC",
      targetDeviceType: String(targetDeviceType || deviceType),
      activeChannel: String(activeChannel || "YouTube")
    });
  }

  function disconnect() {
    manuallyClosed = true;
    stopHeartbeat();
    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
    if (socket) {
      socket.close();
      socket = null;
    }
    setStatus("DISCONNECTED");
  }

  function getSnapshot() {
    return {
      ...simMeta,
      commsId: "QW-V6-WORLD-COMMS-01",
      baseHttpUrl,
      wsUrl,
      roomId,
      clientId,
      deviceType,
      islandId,
      roleCode,
      connectionState,
      connectedClients,
      recentMessageCount: recentMessages.length,
      recentMessages: recentMessages.map((m) => ({ ...m })),
      canGeneratePropulsionEnergy: false,
      piiIncluded: false
    };
  }

  return {
    connect,
    disconnect,
    sendPacket,
    sendChannelRadioMessage,
    syncDeviceState,
    getSnapshot
  };
}
}
}
}