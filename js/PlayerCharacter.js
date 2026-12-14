import * as THREE from 'three';
import { BaseCharacterRig } from './BaseCharacterRig.js';

export const NPC_ARCHETYPES = {
  // MALE NPCs
  FOUNDER_MALE: {
    characterId: 'qw-v6-char-founder-01',
    displayName: 'Vumile — Founder / CEO & Landlord',
    gender: 'male',
    role: 'FOUNDER',
    hairStyle: 'cropped',
    outfitStyle: 'executive',
    primaryColor: 0x16202a,
    secondaryColor: 0x2b3a4a,
    skinColor: 0x5c3a28,
    accentColor: 0x22c55e,
    hasTablet: true,
    defaultIdleState: 'inspect_console',
  },
  SECURITY_MALE: {
    characterId: 'qw-v6-npc-sec-m01',
    displayName: 'Estate Compliance Officer (Male)',
    gender: 'male',
    role: 'SECURITY',
    hairStyle: 'cropped',
    outfitStyle: 'tactical',
    primaryColor: 0x111827,
    secondaryColor: 0x1f2937,
    skinColor: 0x4a3123,
    accentColor: 0xef4444,
    hasVisor: true,
    defaultIdleState: 'idle',
  },
  ARCHITECT_MALE: {
    characterId: 'qw-v6-npc-arch-m01',
    displayName: 'Infrastructure Lead (Male)',
    gender: 'male',
    role: 'ARCHITECT',
    hairStyle: 'cropped',
    outfitStyle: 'executive',
    primaryColor: 0x334155,
    secondaryColor: 0xd97706,
    skinColor: 0x8d5524,
    accentColor: 0xf59e0b,
    hasTablet: true,
    defaultIdleState: 'inspect_console',
  },

  // FEMALE NPCs
  OPERATIONS_DIRECTOR_FEMALE: {
    characterId: 'qw-v6-npc-ops-f01',
    displayName: 'Director of Operations (Female)',
    gender: 'female',
    role: 'EXECUTIVE',
    hairStyle: 'updo',
    outfitStyle: 'executive',
    primaryColor: 0x1e293b,
    secondaryColor: 0x475569,
    skinColor: 0x6d4730,
    accentColor: 0x22c55e,
    hasTablet: true,
    defaultIdleState: 'inspect_console',
  },
  CONCIERGE_FEMALE: {
    characterId: 'qw-v6-npc-concierge-f01',
    displayName: 'Tenant Concierge (Female)',
    gender: 'female',
    role: 'CONCIERGE',
    hairStyle: 'bob',
    outfitStyle: 'executive',
    primaryColor: 0x1e3a8a,
    secondaryColor: 0x3b82f6,
    skinColor: 0xc68642,
    accentColor: 0x38bdf8,
    defaultIdleState: 'idle',
  },
  SECURITY_FEMALE: {
    characterId: 'qw-v6-npc-sec-f01',
    displayName: 'District Patrol Officer (Female)',
    gender: 'female',
    role: 'SECURITY',
    hairStyle: 'ponytail',
    outfitStyle: 'tactical',
    primaryColor: 0x111827,
    secondaryColor: 0x374151,
    skinColor: 0x8d5524,
    accentColor: 0xef4444,
    hasVisor: true,
    defaultIdleState: 'idle',
  },
};

export class NPCCharacter extends BaseCharacterRig {
  constructor(archetypeKey = 'CONCIERGE_FEMALE', options = {}) {
    const preset = NPC_ARCHETYPES[archetypeKey] || NPC_ARCHETYPES.CONCIERGE_FEMALE;
    super({
      ...preset,
      ...options,
    });

    this.waypoints = options.waypoints || [];
    this.currentWaypointIndex = 0;
    this.patrolSpeed = options.patrolSpeed || 1.75;
    this.interactRadius = options.interactRadius || 2.6;
    this.waitTimer = 0;
    this.isPlayerNearby = false;
    this.dialogueLines = options.dialogueLines || [
      `Welcome to Quebec World V6. I am ${this.config.displayName}.`,
    ];
  }

  update(delta, elapsedTime, playerPosition = null) {
    let animState = this.config.defaultIdleState || 'idle';
    let speedRatio = 0;

    if (playerPosition) {
      const dist = this.root.position.distanceTo(playerPosition);
      this.isPlayerNearby = dist <= this.interactRadius;

      if (this.isPlayerNearby) {
        const dx = playerPosition.x - this.root.position.x;
        const dz = playerPosition.z - this.root.position.z;
        const targetAngle = Math.atan2(dx, dz);
        this.root.rotation.y += (targetAngle - this.root.rotation.y) * Math.min(1, delta * 8);

        animState = this.config.role === 'FOUNDER' ? 'mark_sign_off' : 'talk';
        this.updatePose(animState, elapsedTime, 0);
        return;
      }
    }

    if (this.waypoints.length > 0) {
      if (this.waitTimer > 0) {
        this.waitTimer -= delta;
      } else {
        const target = this.waypoints[this.currentWaypointIndex];
        const toTarget = new THREE.Vector3().subVectors(target, this.root.position);
        toTarget.y = 0;
        const dist = toTarget.length();

        if (dist < 0.15) {
          this.waitTimer = 2.5;
          this.currentWaypointIndex = (this.currentWaypointIndex + 1) % this.waypoints.length;
        } else {
          toTarget.normalize();
          this.root.position.addScaledVector(toTarget, this.patrolSpeed * delta);

          const targetAngle = Math.atan2(toTarget.x, toTarget.z);
          this.root.rotation.y += (targetAngle - this.root.rotation.y) * Math.min(1, delta * 8);

          animState = 'walk';
          speedRatio = this.patrolSpeed / 4.2;
        }
      }
    }

    this.updatePose(animState, elapsedTime, speedRatio);
  }import * as THREE from 'three';
import { BaseCharacterRig } from './BaseCharacterRig.js';

export const NPC_ARCHETYPES = {
  // MALE NPCs
  FOUNDER_MALE: {
    characterId: 'qw-v6-char-founder-01',
    displayName: 'Vumile — Founder / CEO & Landlord',
    gender: 'male',
    role: 'FOUNDER',
    hairStyle: 'cropped',
    outfitStyle: 'executive',
    primaryColor: 0x16202a,
    secondaryColor: 0x2b3a4a,
    skinColor: 0x5c3a28,
    accentColor: 0x22c55e,
    hasTablet: true,
    defaultIdleState: 'inspect_console',
  },
  SECURITY_MALE: {
    characterId: 'qw-v6-npc-sec-m01',
    displayName: 'Estate Compliance Officer (Male)',
    gender: 'male',
    role: 'SECURITY',
    hairStyle: 'cropped',
    outfitStyle: 'tactical',
    primaryColor: 0x111827,
    secondaryColor: 0x1f2937,
    skinColor: 0x4a3123,
    accentColor: 0xef4444,
    hasVisor: true,
    defaultIdleState: 'idle',
  },
  ARCHITECT_MALE: {
    characterId: 'qw-v6-npc-arch-m01',
    displayName: 'Infrastructure Lead (Male)',
    gender: 'male',
    role: 'ARCHITECT',
    hairStyle: 'cropped',
    outfitStyle: 'executive',
    primaryColor: 0x334155,
    secondaryColor: 0xd97706,
    skinColor: 0x8d5524,
    accentColor: 0xf59e0b,
    hasTablet: true,
    defaultIdleState: 'inspect_console',
  },

  // FEMALE NPCs
  OPERATIONS_DIRECTOR_FEMALE: {
    characterId: 'qw-v6-npc-ops-f01',
    displayName: 'Director of Operations (Female)',
    gender: 'female',
    role: 'EXECUTIVE',
    hairStyle: 'updo',
    outfitStyle: 'executive',
    primaryColor: 0x1e293b,
    secondaryColor: 0x475569,
    skinColor: 0x6d4730,
    accentColor: 0x22c55e,
    hasTablet: true,
    defaultIdleState: 'inspect_console',
  },
  CONCIERGE_FEMALE: {
    characterId: 'qw-v6-npc-concierge-f01',
    displayName: 'Tenant Concierge (Female)',
    gender: 'female',
    role: 'CONCIERGE',
    hairStyle: 'bob',
    outfitStyle: 'executive',
    primaryColor: 0x1e3a8a,
    secondaryColor: 0x3b82f6,
    skinColor: 0xc68642,
    accentColor: 0x38bdf8,
    defaultIdleState: 'idle',
  },
  SECURITY_FEMALE: {
    characterId: 'qw-v6-npc-sec-f01',
    displayName: 'District Patrol Officer (Female)',
    gender: 'female',
    role: 'SECURITY',
    hairStyle: 'ponytail',
    outfitStyle: 'tactical',
    primaryColor: 0x111827,
    secondaryColor: 0x374151,
    skinColor: 0x8d5524,
    accentColor: 0xef4444,
    hasVisor: true,
    defaultIdleState: 'idle',
  },
};

export class NPCCharacter extends BaseCharacterRig {
  constructor(archetypeKey = 'CONCIERGE_FEMALE', options = {}) {
    const preset = NPC_ARCHETYPES[archetypeKey] || NPC_ARCHETYPES.CONCIERGE_FEMALE;
    super({
      ...preset,
      ...options,
    });

    this.waypoints = options.waypoints || [];
    this.currentWaypointIndex = 0;
    this.patrolSpeed = options.patrolSpeed || 1.75;
    this.interactRadius = options.interactRadius || 2.6;
    this.waitTimer = 0;
    this.isPlayerNearby = false;
    this.dialogueLines = options.dialogueLines || [
      `Welcome to Quebec World V6. I am ${this.config.displayName}.`,
    ];
  }

  update(delta, elapsedTime, playerPosition = null) {
    let animState = this.config.defaultIdleState || 'idle';
    let speedRatio = 0;

    if (playerPosition) {
      const dist = this.root.position.distanceTo(playerPosition);
      this.isPlayerNearby = dist <= this.interactRadius;

      if (this.isPlayerNearby) {
        const dx = playerPosition.x - this.root.position.x;
        const dz = playerPosition.z - this.root.position.z;
        const targetAngle = Math.atan2(dx, dz);
        this.root.rotation.y += (targetAngle - this.root.rotation.y) * Math.min(1, delta * 8);

        animState = this.config.role === 'FOUNDER' ? 'mark_sign_off' : 'talk';
        this.updatePose(animState, elapsedTime, 0);
        return;
      }
    }

    if (this.waypoints.length > 0) {
      if (this.waitTimer > 0) {
        this.waitTimer -= delta;
      } else {
        const target = this.waypoints[this.currentWaypointIndex];
        const toTarget = new THREE.Vector3().subVectors(target, this.root.position);
        toTarget.y = 0;
        const dist = toTarget.length();

        if (dist < 0.15) {
          this.waitTimer = 2.5;
          this.currentWaypointIndex = (this.currentWaypointIndex + 1) % this.waypoints.length;
        } else {
          toTarget.normalize();
          this.root.position.addScaledVector(toTarget, this.patrolSpeed * delta);

          const targetAngle = Math.atan2(toTarget.x, toTarget.z);
          this.root.rotation.y += (targetAngle - this.root.rotation.y) * Math.min(1, delta * 8);

          animState = 'walk';
          speedRatio = this.patrolSpeed / 4.2;
        }
      }
    }

    this.updatePose(animState, elapsedTime, speedRatio);
  }
import * as THREE from 'three';
import { PlayerCharacter } from './PlayerCharacter.js';
import { NPCCharacter } from './NPCCharacter.js';

export function initQuebecWorldCharacters(scene, selectedGender = 'female') {
  // 1. Spawn Selected User Player ('MALE_EXPLORER' or 'FEMALE_EXPLORER')
  const presetKey = selectedGender === 'female' ? 'FEMALE_EXPLORER' : 'MALE_EXPLORER';
  const player = new PlayerCharacter(presetKey);
  player.root.position.set(0, 0, 5);
  scene.add(player.root);

  // 2. Spawn Founder (Male) & Operations Director (Female) at Central Plaza
  const founder = new NPCCharacter('FOUNDER_MALE', {
    entity: 'K2026244798 (South Africa) (Pty) Ltd',
    dialogueLines: ['Quebec World V6 OPERATING_DEMO active.'],
  });
  founder.root.position.set(-1.2, 0, -2);
  scene.add(founder.root);

  const opsDirector = new NPCCharacter('OPERATIONS_DIRECTOR_FEMALE', {
    dialogueLines: ['All district lease registries and telemetry nodes are green.'],
  });
  opsDirector.root.position.set(1.2, 0, -2);
  scene.add(opsDirector.root);

  // 3. Spawn Tenant Concierge (Female) & Patrolling Security (Male + Female)
  const concierge = new NPCCharacter('CONCIERGE_FEMALE');
  concierge.root.position.set(3.5, 0, 1.5);
  scene.add(concierge.root);

  const femalePatrol = new NPCCharacter('SECURITY_FEMALE', {
    waypoints: [
      new THREE.Vector3(-5, 0, -4),
      new THREE.Vector3(5, 0, -4),
      new THREE.Vector3(5, 0, 4),
      new THREE.Vector3(-5, 0, 4),
    ],
  });
  femalePatrol.root.position.set(-5, 0, -4);
  scene.add(femalePatrol.root);

  const npcs = [founder, opsDirector, concierge, femalePatrol];

  return { player, npcs };  /**
   * Parses a scanned QR string (URL, JSON string, or object) into { playerId, qrCodeId, token, sessionId }.
   */
  parseScannedPayload(scannedInput) {
    if (!scannedInput) return null;

    if (typeof scannedInput === 'object') {
      return {
        playerId: String(scannedInput.playerId || '').trim(),
        qrCodeId: String(scannedInput.qrCodeId || '').trim(),
        token: String(scannedInput.token || '').trim(),
        sessionId: String(scannedInput.sessionId || '').trim()
      };
    }

    const raw = String(scannedInput).trim();
    if (!raw) return null;

    // 1. Try URL query parameters (?playerId=...&qrCodeId=...&token=...)
    try {
      const url = new URL(raw);
      return {
        playerId: String(url.searchParams.get('playerId') || '').trim(),
        qrCodeId: String(url.searchParams.get('qrCodeId') || '').trim(),
        token: String(url.searchParams.get('token') || '').trim(),
        sessionId: String(url.searchParams.get('session') || '').trim()
      };
    } catch (_) {}

    // 2. Try JSON string payload
    try {
      const obj = JSON.parse(raw);
      if (obj && typeof obj === 'object') {
        return {
          playerId: String(obj.playerId || '').trim(),
          qrCodeId: String(obj.qrCodeId || '').trim(),
          token: String(obj.token || '').trim(),
          sessionId: String(obj.sessionId || '').trim()
        };
      }
    } catch (_) {}

    return null;
  }

  /**
   * Verifies a scanned QR code's playerId, qrCodeId, and token for:
   *  - Missing / malformed / unknown / revoked / mismatched credentials (UNAUTHORIZED)
   *  - Concurrent or repeated active sessions for the same playerId (DUPLICATED_SESSION)
   *
   * @param {string|Object} scannedInput
   * @param {Object} [opts]
   * @param {string} [opts.deviceId] - Optional physical/virtual device identifier
   * @param {boolean} [opts.allowDuplicateAlert=true] - Keep record flagged while returning DUPLICATED_SESSION
   * @returns {{ valid: boolean, status: string, reason: string, record: Object|null, parsed: Object|null }}
   */
  verifyScannedQR(scannedInput, opts = {}) {
    const parsed = this.parseScannedPayload(scannedInput);
    const deviceId = opts.deviceId || 'default-device';
    const checkedAt = new Date().toISOString();

    if (!parsed || !parsed.playerId || !parsed.qrCodeId || !parsed.token) {
      return this._recordScanResult({
        valid: false,
        status: 'UNAUTHORIZED',
        reason: 'Missing or malformed playerId, qrCodeId, or token',
        record: null,
        parsed,
        deviceId,
        checkedAt
      });
    }

    const issued = this.batchMap.get(parsed.playerId);
    if (!issued) {
      return this._recordScanResult({
        valid: false,
        status: 'UNAUTHORIZED',
        reason: `Unregistered or unknown playerId: ${parsed.playerId}`,
        record: null,
        parsed,
        deviceId,
        checkedAt
      });
    }

    if (issued.active === false) {
      return this._recordScanResult({
        valid: false,
        status: 'UNAUTHORIZED',
        reason: `QR code ${parsed.qrCodeId} has been deactivated`,
        record: issued,
        parsed,
        deviceId,
        checkedAt
      });
    }

    if (issued.qrCodeId !== parsed.qrCodeId || issued.token !== parsed.token) {
      return this._recordScanResult({
        valid: false,
        status: 'UNAUTHORIZED',
        reason: `Token or qrCodeId mismatch for player ${parsed.playerId}`,
        record: issued,
        parsed,
        deviceId,
        checkedAt
      });
    }

    // Check for duplicated player session across active sessions
    const existingSession = this.activePlayerSessions.get(parsed.playerId);
    if (existingSession) {
      const isSameDevice = existingSession.deviceId === deviceId;
      const reason = isSameDevice
        ? `Duplicate scan on already active session for player ${parsed.playerId}`
        : `Duplicated player session detected: ${parsed.playerId} already active on ${existingSession.deviceId}`;

      return this._recordScanResult({
        valid: false,
        status: 'DUPLICATED_SESSION',
        reason,
        record: issued,
        parsed,
        deviceId,
        checkedAt,
        existingSession
      });
    }

    // Register first authorized active session for this playerId
    const sessionEntry = {
      playerId: parsed.playerId,
      qrCodeId: parsed.qrCodeId,
      sessionId: parsed.sessionId || issued.sessionId,
      deviceId,
      startedAt: checkedAt
    };
    this.activePlayerSessions.set(parsed.playerId, sessionEntry);

    return this._recordScanResult({
      valid: true,
      status: 'AUTHORIZED',
      reason: 'Player QR verified and session activated',
      record: issued,
      parsed,
      deviceId,
      checkedAt,
      session: sessionEntry
    });
  }

  releasePlayerSession(playerId) {
    return this.activePlayerSessions.delete(playerId);
  }

  revokePlayerQR(playerId) {
    const rec = this.batchMap.get(playerId);
    if (!rec) return false;
    rec.active = false;
    this.activePlayerSessions.delete(playerId);
    return true;
  }

  _recordScanResult(result) {
    this.scanAuditLog.unshift(result);

    if (!result.valid && this.gatewayUrl) {
      fetch(`${this.gatewayUrl}/api/v6/comms-telemetry`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: 'QR_SCAN_FRAUD_FLAG',
          releaseGate: this.releaseGate,
          status: result.status,
          reason: result.reason,
          playerId: result.parsed?.playerId || null,
          qrCodeId: result.parsed?.qrCodeId || null,
          deviceId: result.deviceId,
          timestamp: result.checkedAt
        })
      }).catch(() => {});
    }

    return result;
  }
}/**
 * QUEBEC WORLD V6 — GITHUB LOGIN/REGISTRATION + 4-QR ACCESS SUITE + DRIVE GATE
 * File: QuebecGitHubAccessQRSuite.js
 * Scope: v6.0.0-demo1 / v6.0.0-demo2-pilot (Demo Operating Gate)
 *
 * Generates 4 unique QR codes per player upon GitHub login/registration:
 *  1. Main 3D Gaming QR
 *  2. Smart TV Connector QR
 *  3. Gaming Console Connector QR
 *  4. Mobile Connector QR
 *
 * Enforces Google Drive connection so players can store/access player info
 * and learner documents anywhere.
 */

export class QuebecGitHubAccessQRSuite {
  constructor(options = {}) {
    this.releaseGate = options.releaseGate || 'v6.0.0-demo1';
    this.githubSiteUrl = options.githubSiteUrl || 'https://vumilegabelana-droid.github.io/Quebec-World-V6/';
    this.gatewayUrl = options.gatewayUrl || 'http://127.0.0.1:8787';
    this.requireGoogleDrive = options.requireGoogleDrive !== false;
    this.driveFolderName = options.driveFolderName || 'Quebec World V6 - Learner & Player Records';

    // Optional hook to trigger your Google Drive OAuth login (e.g. () => commsHub.loginDrivePortal())
    this.onRequestDriveLogin = typeof options.onRequestDriveLogin === 'function'
      ? options.onRequestDriveLogin
      : null;

    this.playerAccount = {
      playerId: null,
      githubUsername: null,
      githubRegistered: false,
      githubLoggedIn: false,
      sessionId: null,
      accessToken: null,
      driveConnected: false,
      driveAccessToken: null,
      driveEmail: null,
      learnerRecordsFolderReady: false,
      qrBundle: null
    };
  }

  /**
   * Simulates or completes GitHub login & registration on your GitHub Pages site,
   * then generates the 4 unique QR codes for this player.
   *
   * @param {Object} ghInput
   * @param {string} ghInput.githubUsername - e.g. 'player-handle'
   * @param {boolean} [ghInput.registerOnGitHub=true] - Marks player registered as part of GitHub flow
   * @param {string} [ghInput.displayName]
   * @param {string} [ghInput.sessionId]
   */
  loginAndRegisterWithGitHub(ghInput = {}) {
    const cleanHandle = String(ghInput.githubUsername || '')
      .trim()
      .replace(/^@+/, '');

    if (!cleanHandle) {
      return { ok: false, error: 'GitHub username is required to login and register.' };
    }

    const seqSeed = this._hashString(cleanHandle.toLowerCase());
    const playerId = ghInput.playerId || `QW-GH-${seqSeed.slice(0, 6).toUpperCase()}`;
    const sessionId = ghInput.sessionId || `QW-SESS-${cleanHandle.toUpperCase()}-${Date.now().toString(36).slice(-4).toUpperCase()}`;
    const accessToken = `GHTOK-${this._hashString(`${cleanHandle}|${sessionId}|${Math.random()}`)}`;

    this.playerAccount = {
      ...this.playerAccount,
      playerId,
      displayName: ghInput.displayName || cleanHandle,
      githubUsername: cleanHandle,
      githubRegistered: ghInput.registerOnGitHub !== false,
      githubLoggedIn: true,
      sessionId,
      accessToken
    };

    const qrBundle = this._buildFourChannelQRs(this.playerAccount);
    this.playerAccount.qrBundle = qrBundle;

    this._reportTelemetry('GITHUB_PLAYER_REGISTERED_AND_QRS_ISSUED', {
      playerId,
      githubUsername: cleanHandle,
      sessionId,
      driveConnected: this.playerAccount.driveConnected
    });

    return {
      ok: true,
      account: this.playerAccount,
      qrBundle
    };
  }

  /**
   * Connects Google Drive OAuth session so the player can store/access
   * player information and learner documents anywhere.
   */
  async bindGoogleDriveSession({ accessToken, email = null } = {}) {
    if (!accessToken) {
      return { ok: false, error: 'Google Drive access token is required.' };
    }

    this.playerAccount.driveAccessToken = accessToken;
    this.playerAccount.driveConnected = true;
    this.playerAccount.driveEmail = email;

    // Ensure a dedicated Drive folder exists for player info & learner documents
    const folderReady = await this._ensureLearnerDriveFolder(accessToken);
    this.playerAccount.learnerRecordsFolderReady = folderReady;

    if (this.playerAccount.githubLoggedIn) {
      this.playerAccount.qrBundle = this._buildFourChannelQRs(this.playerAccount);
    }

    this._reportTelemetry('PLAYER_DRIVE_GATE_UNLOCKED', {
      playerId: this.playerAccount.playerId,
      githubUsername: this.playerAccount.githubUsername,
      learnerRecordsFolderReady: folderReady
    });

    return {
      ok: true,
      driveConnected: true,
      learnerRecordsFolderReady: folderReady
    };
  }

  /**
   * Saves a player profile or learner document JSON/text record into the player's Google Drive.
   */
  async saveLearnerOrPlayerRecordToDrive(record = {}) {
    if (!this.playerAccount.driveConnected || !this.playerAccount.driveAccessToken) {
      return {
        ok: false,
        requiresDriveLogin: true,
        error: 'Google Drive must be connected before saving player info or learner documents.'
      };
    }

    const folderReady = await this._ensureLearnerDriveFolder(this.playerAccount.driveAccessToken);
    this.playerAccount.learnerRecordsFolderReady = folderReady;

    const fileTitle = String(record.title || `learner-record-${Date.now()}.json`).trim();
    const contentPayload = typeof record.content === 'string'
      ? record.content
      : JSON.stringify(
          {
            releaseGate: this.releaseGate,
            playerId: this.playerAccount.playerId,
            githubUsername: this.playerAccount.githubUsername,
            savedAt: new Date().toISOString(),
            data: record.data || record
          },
          null,
          2
        );

    const metadata = {
      name: fileTitle,
      mimeType: 'application/json'
    };

    const boundary = '-------qw_drive_boundary_' + Date.now();
    const multipartBody =
      `--${boundary}\r\n` +
      'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
      `${JSON.stringify(metadata)}\r\n` +
      `--${boundary}\r\n` +
      'Content-Type: application/json\r\n\r\n' +
      `${contentPayload}\r\n` +
      `--${boundary}--`;

    const res = await fetch(
      'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.playerAccount.driveAccessToken}`,
          'Content-Type': `multipart/related; boundary=${boundary}`
        },
        body: multipartBody
      }
    );

    if (!res.ok) {
      return { ok: false, error: 'Failed to store record in Google Drive.' };
    }

    const created = await res.json();
    return {
      ok: true,
      fileName: created.name,
      webViewLink: created.webViewLink || null
    };
  }

  async _ensureLearnerDriveFolder(token) {
    try {
      const q = encodeURIComponent(
        `name = '${this.driveFolderName.replace(/'/g, "\\'")}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`
      );
      const searchRes = await fetch(
        `https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name)`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (!searchRes.ok) return false;
      const searchData = await searchRes.json();
      if (Array.isArray(searchData.files) && searchData.files.length > 0) {
        return true;
      }

      const createRes = await fetch('https://www.googleapis.com/drive/v3/files', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: this.driveFolderName,
          mimeType: 'application/vnd.google-apps.folder'
        })
      });
      return createRes.ok;
    } catch (_) {
      return false;
    }
  }

  _buildFourChannelQRs(account) {
    const makeUrl = (channel, extra = {}) => {
      const url = new URL(this.githubSiteUrl);
      url.searchParams.set('gate', this.releaseGate);
      url.searchParams.set('channel', channel);
      url.searchParams.set('playerId', account.playerId);
      url.searchParams.set('gh', account.githubUsername);
      url.searchParams.set('session', account.sessionId);
      url.searchParams.set('token', account.accessToken);
      url.searchParams.set('driveRequired', this.requireGoogleDrive ? '1' : '0');

      for (const [k, v] of Object.entries(extra)) {
        url.searchParams.set(k, String(v));
      }
      return url.toString();
    };

    return [
      {
        key: 'main3d',
        title: 'Main 3D Gaming QR',
        subtitle: 'Enter 3D World Anywhere',
        url: makeUrl('3d-gaming', { view: 'world-3d' })
      },
      {
        key: 'tv',
        title: 'Smart TV Connector QR',
        subtitle: 'Pair HD Smart TV Display',
        url: makeUrl('smart-tv', { role: 'tv', hd: '1080p' })
      },
      {
        key: 'console',
        title: 'Gaming Console Connector QR',
        subtitle: 'Link Console & Controls',
        url: makeUrl('console', { role: 'console' })
      },
      {
        key: 'mobile',
        title: 'Mobile Connector QR',
        subtitle: 'Pair Real Phone Monitor',
        url: makeUrl('mobile', { role: 'phone' })
      }
    ];
  }

  /**
   * Renders the GitHub login/registration card, Google Drive gate status,
   * and all 4 QR codes into a target container element.
   */
  renderAccessSuiteUI(containerEl) {
    if (!containerEl) return;

    const acc = this.playerAccount;
    const driveLocked = this.requireGoogleDrive && !acc.driveConnected;

    containerEl.innerHTML = `
      <div style="font-family:system-ui,-apple-system,sans-serif;background:#090d16;color:#e2e8f0;padding:16px;border-radius:12px;border:1.5px solid #38bdf8;max-width:860px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
          <div>
            <div style="font-size:11px;color:#38bdf8;font-weight:700;text-transform:uppercase;">Quebec World V6 • ${this.releaseGate}</div>
            <h3 style="margin:2px 0 0;color:#fff;">GitHub Player Access & 4-Channel QR Suite</h3>
          </div>
          <div style="font-size:12px;">
            Drive Storage: <b style="color:${acc.driveConnected ? '#4ade80' : '#facc15'};">${acc.driveConnected ? 'Connected' : 'Required'}</b>
          </div>
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;">
          <input id="qw-gh-handle-input" type="text" placeholder="GitHub username (e.g. player-one)" value="${acc.githubUsername || ''}"
            style="flex:1;min-width:200px;padding:8px 10px;background:#020617;color:#fff;border:1px solid #334155;border-radius:6px;font-size:13px;" />
          <button id="qw-gh-register-btn" type="button" style="padding:8px 14px;background:#2563eb;color:#fff;border:none;border-radius:6px;font-size:13px;font-weight:600;cursor:pointer;">
            GitHub Login & Register
          </button>
          <button id="qw-drive-gate-btn" type="button" style="padding:8px 14px;background:${acc.driveConnected ? '#15803d' : '#d97706'};color:#fff;border:none;border-radius:6px;font-size:13px;font-weight:600;cursor:pointer;">
            ${acc.driveConnected ? 'Google Drive Linked ✓' : 'Connect Google Drive (Required)'}
          </button>
        </div>

        <div id="qw-drive-notice" style="padding:10px 12px;border-radius:8px;margin-bottom:14px;font-size:12px;background:${driveLocked ? 'rgba(217,119,6,0.16)' : 'rgba(21,128,61,0.16)'};border:1px solid ${driveLocked ? '#d97706' : '#16a34a'};color:#f8fafc;">
          ${driveLocked
            ? 'Google Drive connection is required to store and access player information and learner documents anywhere.'
            : `Google Drive active for learner & player records (${acc.driveEmail || 'verified client'}).`}
        </div>

        <div id="qw-four-qr-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(188px,1fr));gap:12px;"></div>
      </div>
    `;

    const handleInput = containerEl.querySelector('#qw-gh-handle-input');
    const regBtn = containerEl.querySelector('#qw-gh-register-btn');
    const driveBtn = containerEl.querySelector('#qw-drive-gate-btn');
    const gridEl = containerEl.querySelector('#qw-four-qr-grid');

    regBtn.onclick = () => {
      const res = this.loginAndRegisterWithGitHub({
        githubUsername: handleInput.value,
        registerOnGitHub: true
      });
      if (res.ok) {
        this.renderAccessSuiteUI(containerEl);
      }
    };

    driveBtn.onclick = () => {
      if (this.onRequestDriveLogin) {
        this.onRequestDriveLogin();
      }
    };

    if (acc.qrBundle && Array.isArray(acc.qrBundle)) {
      acc.qrBundle.forEach((item) => {
        const card = document.createElement('div');
        card.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px;background:#0f172a;border:1px solid #334155;border-radius:10px;text-align:center;';

        const canvas = this._renderQRCanvas(item.url, 132);
        const titleEl = document.createElement('div');
        titleEl.style.cssText = 'font-size:12px;font-weight:700;color:#38bdf8;';
        titleEl.textContent = item.title;

        const subEl = document.createElement('div');
        subEl.style.cssText = 'font-size:11px;color:#94a3b8;';
        subEl.textContent = item.subtitle;

        const linkEl = document.createElement('a');
        linkEl.href = item.url;
        linkEl.target = '_blank';
        linkEl.rel = 'noopener';
        linkEl.style.cssText = 'font-size:10px;color:#93c5fd;text-decoration:underline;word-break:break-all;';
        linkEl.textContent = 'Open Link ↗';

        card.appendChild(canvas);
        card.appendChild(titleEl);
        card.appendChild(subEl);
        card.appendChild(linkEl);
        gridEl.appendChild(card);
      });
    } else {
      gridEl.innerHTML = '<div style="font-size:12px;color:#94a3b8;">Enter a GitHub username and click "GitHub Login & Register" to generate your 4 QR codes.</div>';
    }
  }

  _renderQRCanvas(text, size = 132) {
    const matrix = this._buildQRMatrix(text);
    const modules = matrix.length;
    const quietZone = 2;
    const totalCells = modules + quietZone * 2;
    const cellPx = Math.max(2, Math.floor(size / totalCells));
    const canvasPx = cellPx * totalCells;

    const canvas = document.createElement('canvas');
    canvas.width = canvasPx;
    canvas.height = canvasPx;
    canvas.style.cssText = `width:${canvasPx}px;height:${canvasPx}px;background:#ffffff;border-radius:6px;padding:4px;box-sizing:content-box;display:block;`;

    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvasPx, canvasPx);
    ctx.fillStyle = '#090d16';

    for (let r = 0; r < modules; r++) {
      for (let c = 0; c < modules; c++) {
        if (matrix[r][c]) {
          ctx.fillRect((c + quietZone) * cellPx, (r + quietZone) * cellPx, cellPx, cellPx);
        }
      }
    }
    return canvas;
  }

  _hashString(str) {
    let hash = 2166136261;
    for (let i = 0; i < str.length; i++) {
      hash ^= str.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0).toString(16).padStart(8, '0');
  }

  _reportTelemetry(event, payload = {}) {
    if (!this.gatewayUrl) return;
    fetch(`${this.gatewayUrl}/api/v6/comms-telemetry`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event,
        releaseGate: this.releaseGate,
        ...payload,
        timestamp: new Date().toISOString()
      })
    }).catch(() => {});
  }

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

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    for (let r = 20; r <= 24; r++) {
      for (let c = 20; c <= 24; c++) {
        const edge = r === 20 || r === 24 || c === 20 || c === 24;
        const mid = r === 22 && c === 22;
        grid[r][c] = edge || mid;
        reserved[r][c] = true;
      }
    }

    for (let i = 8; i < size - 8; i++) {
      const bit = i % 2 === 0;
      grid[6][i] = bit;
      reserved[6][i] = true;
      grid[i][6] = bit;
      reserved[i][6] = true;
    }

    grid[size - 8][8] = true;
    reserved[size - 8][8] = true;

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

    return grid;
  }
}
}