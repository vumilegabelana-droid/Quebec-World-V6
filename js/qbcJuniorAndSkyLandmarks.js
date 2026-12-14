import * as THREE from "three";

export const JUNIOR_AND_SKY_LANDMARKS = [
  {
    landmarkId: "LANDMARK-JUNIOR-BIZDEV-01",
    pillar: "JUNIOR_BUSINESS_DEVELOPMENT",
    displayName: "Junior Business Development & Licensing Suite",
    district: "Sandton",
    hubId: "SND",
    position3D: { x: -22, y: 0, z: -24 },
    leadDelegate: "junior.gcaba@gmail.com",
    architectOwner: "Vumile Vincent Gabelana",
    scopeSummary:
      "Commercial coordination, licensing workflows, partner onboarding & statutory/ZAR separation",
    guardrails: {
      disabledNonSettlement: true,
      settlementRemoved: true,
      operatingDemo: true,
      zarCommercialSeparated: true
    },
    metrics: {
      activePartnerPipelines: 4,
      licensingDossiersTracked: 3,
      complianceChecklistPct: 92,
      demoLedgerTag: "QBC_INTERNAL_DEMO"
    },
    accentHex: 0xf59e0b
  },
  {
    landmarkId: "LANDMARK-SKY-TECH-CENTRE-01",
    pillar: "SKY_TECHNOLOGY_CENTRE",
    displayName: "Sky Technology Centre",
    district: "Pretoria Project Bays",
    hubId: "PTA",
    position3D: { x: -52, y: 0, z: 22 },
    leadDelegate: "Vumile Vincent Gabelana",
    architectOwner: "Vumile Vincent Gabelana",
    scopeSummary:
      "3D world/HUD architecture, local gateway (:8787) & R&D tracks (QW-V6-RD11..RD19), learner sandbox",
    guardrails: {
      disabledNonSettlement: true,
      settlementRemoved: true,
      operatingDemo: true,
      zarCommercialSeparated: true
    },
    metrics: {
      activeRdTracks: 9,
      gatewayPort: 8787,
      learnerSandboxReadOnly: true,
      auditGenesis: "811c9dc5"
    },
    accentHex: 0x38bdf8
  }
];

export class QbcJuniorAndSkySceneController {
  constructor({ scene, camera, domElement, connector, onSelectLandmark, onActionTriggered }) {
    this.scene = scene;
    this.camera = camera;
    this.domElement = domElement;
    this.connector = connector;
    this.onSelectLandmark = onSelectLandmark || null;
    this.onActionTriggered = onActionTriggered || null;

    this.rootGroup = new THREE.Group();
    this.rootGroup.name = "QuebecWorldV6_JuniorAndSkyLandmarks";
    this.scene.add(this.rootGroup);

    this.landmarkGroups = new Map();
    this.interactiveMeshes = [];
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.hoveredLandmarkId = null;
    this.selectedLandmarkId = null;

    this.stateById = new Map();
    for (const item of JUNIOR_AND_SKY_LANDMARKS) {
      this.stateById.set(item.landmarkId, {
        ...item,
        metrics: { ...item.metrics },
        pulseCount: 0,
        lastSyncIso: null
      });
    }

    this._onPointerMove = this._onPointerMove.bind(this);
    this._onClick = this._onClick.bind(this);
    this._bindEvents();
  }

  _bindEvents() {
    if (!this.domElement) return;
    this.domElement.addEventListener("pointermove", this._onPointerMove);
    this.domElement.addEventListener("click", this._onClick);
  }

  dispose() {
    if (!this.domElement) return;
    this.domElement.removeEventListener("pointermove", this._onPointerMove);
    this.domElement.removeEventListener("click", this._onClick);
  }

  spawnAllLandmarks() {
    for (const entry of this.stateById.values()) {
      this.spawnLandmarkMesh(entry);
    }
    return this.landmarkGroups;
  }

  spawnLandmarkMesh(entry) {
    if (this.landmarkGroups.has(entry.landmarkId)) {
      return this.landmarkGroups.get(entry.landmarkId);
    }

    const group = new THREE.Group();
    group.name = entry.landmarkId;
    group.position.set(entry.position3D.x, entry.position3D.y, entry.position3D.z);

    // Plaza base
    const baseMesh = new THREE.Mesh(
      new THREE.BoxGeometry(8.5, 0.5, 8.5),
      new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        roughness: 0.65,
        metalness: 0.35
      })
    );
    baseMesh.position.y = 0.25;
    baseMesh.userData = { landmarkId: entry.landmarkId };
    group.add(baseMesh);
    this.interactiveMeshes.push(baseMesh);

    if (entry.pillar === "JUNIOR_BUSINESS_DEVELOPMENT") {
      // Stepped commercial & licensing pavilion
      const podium = new THREE.Mesh(
        new THREE.BoxGeometry(6.0, 4.2, 5.2),
        new THREE.MeshStandardMaterial({
          color: 0x1e293b,
          roughness: 0.45,
          metalness: 0.55
        })
      );
      podium.position.y = 2.6;
      podium.userData = { landmarkId: entry.landmarkId };
      group.add(podium);
      this.interactiveMeshes.push(podium);

      const crown = new THREE.Mesh(
        new THREE.BoxGeometry(6.6, 0.7, 5.8),
        new THREE.MeshStandardMaterial({
          color: entry.accentHex,
          emissive: entry.accentHex,
          emissiveIntensity: 0.25,
          roughness: 0.3,
          metalness: 0.75
        })
      );
      crown.position.y = 5.05;
      crown.name = "LANDMARK_BEACON";
      crown.userData = { landmarkId: entry.landmarkId };
      group.add(crown);
      this.interactiveMeshes.push(crown);
    } else {
      // Sky Technology Centre spire & telemetry ring
      const coreTower = new THREE.Mesh(
        new THREE.CylinderGeometry(2.1, 2.7, 7.5, 12),
        new THREE.MeshStandardMaterial({
          color: 0x1e293b,
          roughness: 0.35,
          metalness: 0.7
        })
      );
      coreTower.position.y = 4.2;
      coreTower.userData = { landmarkId: entry.landmarkId };
      group.add(coreTower);
      this.interactiveMeshes.push(coreTower);

      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(3.2, 0.24, 12, 32),
        new THREE.MeshStandardMaterial({
          color: entry.accentHex,
          emissive: entry.accentHex,
          emissiveIntensity: 0.4,
          roughness: 0.2,
          metalness: 0.85
        })
      );
      halo.position.y = 8.3;
      halo.name = "LANDMARK_BEACON";
      halo.userData = { landmarkId: entry.landmarkId };
      group.add(halo);
      this.interactiveMeshes.push(halo);
    }

    this.rootGroup.add(group);
    this.landmarkGroups.set(entry.landmarkId, group);
    this.syncVisuals(entry.landmarkId);
    return group;
  }

  syncVisuals(landmarkId) {
    const group = this.landmarkGroups.get(landmarkId);
    if (!group) return;
    const beacon = group.getObjectByName("LANDMARK_BEACON");
    if (beacon && beacon.material) {
      beacon.material.emissiveIntensity =
        this.selectedLandmarkId === landmarkId
          ? 0.9
          : this.hoveredLandmarkId === landmarkId
          ? 0.65
          : 0.3;
    }
  }

  updateAnimation(deltaSeconds = 0.016) {
    for (const [id, group] of this.landmarkGroups.entries()) {
      const entry = this.stateById.get(id);
      const beacon = group.getObjectByName("LANDMARK_BEACON");
      if (beacon && entry?.pillar === "SKY_TECHNOLOGY_CENTRE") {
        beacon.rotation.z += deltaSeconds * 0.65;
      }
    }
  }

  _updatePointer(event) {
    const rect = this.domElement.getBoundingClientRect();
    this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  }

  _pick(event) {
    if (!this.camera || !this.domElement) return null;
    this._updatePointer(event);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.interactiveMeshes, false);
    if (!hits.length) return null;
    return hits[0].object.userData?.landmarkId || null;
  }

  _onPointerMove(event) {
    const hitId = this._pick(event);
    if (hitId !== this.hoveredLandmarkId) {
      this.hoveredLandmarkId = hitId;
      this.domElement.style.cursor = hitId ? "pointer" : "default";
      for (const id of this.landmarkGroups.keys()) {
        this.syncVisuals(id);
      }
    }
  }

  _onClick(event) {
    const hitId = this._pick(event);
    if (!hitId) return;
    this.selectLandmark(hitId);
  }

  selectLandmark(landmarkId) {
    if (!this.stateById.has(landmarkId)) return null;
    this.selectedLandmarkId = landmarkId;
    for (const id of this.landmarkGroups.keys()) {
      this.syncVisuals(id);
    }
    const entry = this.stateById.get(landmarkId);
    if (this.onSelectLandmark) {
      this.onSelectLandmark(entry);
    }
    return entry;
  }

  triggerPillarAction(landmarkId, actionType = "SYNC_CHECKLIST") {
    const entry = this.stateById.get(landmarkId);
    if (!entry) {
      throw new Error(`Unknown landmark: ${landmarkId}`);
    }

    entry.pulseCount += 1;
    entry.lastSyncIso = new Date().toISOString();

    if (entry.pillar === "JUNIOR_BUSINESS_DEVELOPMENT") {
      if (actionType === "LOG_PARTNER_STAGE") {
        entry.metrics.activePartnerPipelines += 1;
      } else {
        entry.metrics.complianceChecklistPct = Math.min(100, entry.metrics.complianceChecklistPct + 2);
      }
    } else if (entry.pillar === "SKY_TECHNOLOGY_CENTRE") {
      if (actionType === "STEP_RD_TELEMETRY") {
        entry.metrics.activeRdTracks = ((entry.metrics.activeRdTracks) % 9) + 1;
      }
    }

    const summary = {
      landmarkId: entry.landmarkId,
      pillar: entry.pillar,
      displayName: entry.displayName,
      actionType,
      pulseCount: entry.pulseCount,
      lastSyncIso: entry.lastSyncIso,
      guardrails: { ...entry.guardrails },
      metrics: { ...entry.metrics }
    };

    if (this.onActionTriggered) {
      this.onActionTriggered(summary, entry);
    }
    return summary;
  }
}