import * as THREE from "three";

export const DISTRICT_MICROGRID_NODES = [
  {
    gridId: "GRID-JOZI-BUS-01",
    name: "Jozi CBD Industrial & Reef Bus",
    district: "Jozi CBD",
    hubId: "JHB",
    role: "INDUSTRIAL_MINE_LOAD",
    position3D: { x: 32, y: 0, z: -22 },
    baseKw: -420,
    capacityKwh: 800,
    storedKwh: 320,
    v2gEnabled: false,
    passiveCoolingBonusKw: 25
  },
  {
    gridId: "GRID-SAND-V2G-01",
    name: "Sandton V2G & Lithium Hub",
    district: "Sandton",
    hubId: "SND",
    role: "V2G_EV_FLEET",
    position3D: { x: -45, y: 0, z: -38 },
    baseKw: 180,
    capacityKwh: 1200,
    storedKwh: 840,
    v2gEnabled: true,
    passiveCoolingBonusKw: 35
  },
  {
    gridId: "GRID-GLEN-SOL-01",
    name: "Glendale Renewable & Passive Cool Array",
    district: "Glendale",
    hubId: "GLN",
    role: "SOLAR_WIND_HUB",
    position3D: { x: 76, y: 0, z: 36 },
    baseKw: 540,
    capacityKwh: 1000,
    storedKwh: 700,
    v2gEnabled: false,
    passiveCoolingBonusKw: 65
  },
  {
    gridId: "GRID-DBN-X2G-01",
    name: "Durban Courier & Harbour X2G Node",
    district: "Durban",
    hubId: "DBN",
    role: "COURIER_RIG",
    position3D: { x: 28, y: 0, z: 82 },
    baseKw: 140,
    capacityKwh: 750,
    storedKwh: 460,
    v2gEnabled: true,
    passiveCoolingBonusKw: 30
  },
  {
    gridId: "GRID-PTA-SKY-01",
    name: "Pretoria Sky Tech Microgrid Bank",
    district: "Pretoria Project Bays",
    hubId: "PTA",
    role: "LITH_SODIUM_BANK",
    position3D: { x: -60, y: 0, z: 28 },
    baseKw: 360,
    capacityKwh: 1600,
    storedKwh: 1120,
    v2gEnabled: true,
    passiveCoolingBonusKw: 45
  }
];

function fallbackFnv1a32(str, seed = 0x811c9dc5) {
  let hash = seed >>> 0;
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, "0");
}

export class SkyMicrogridBalancingEngine {
  constructor({ scene, camera, domElement, connector, onSelectGridNode, onBalanceStep } = {}) {
    this.scene = scene || null;
    this.camera = camera || null;
    this.domElement = domElement || null;
    this.connector = connector || null;
    this.onSelectGridNode = onSelectGridNode || null;
    this.onBalanceStep = onBalanceStep || null;

    this.disabledNonSettlement = true;
    this.settlementRemoved = true;
    this.operatingDemo = true;

    this.nodes = new Map();
    for (const def of DISTRICT_MICROGRID_NODES) {
      this.nodes.set(def.gridId, {
        ...def,
        currentKw: def.baseKw,
        lastNetFlowKw: 0,
        loadShedKw: 0,
        socPct: Math.round((def.storedKwh / Math.max(1, def.capacityKwh)) * 100)
      });
    }

    this.tickCount = 0;
    this.frequencyHz = 50.0;
    this.totalGenerationKw = 0;
    this.totalLoadKw = 0;
    this.totalX2gExportKw = 0;
    this.totalLoadShedKw = 0;

    this.rootGroup = null;
    this.nodeMeshes = new Map();
    this.pulsePackets = [];
    this.interactiveMeshes = [];
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.selectedGridId = null;

    if (this.scene) {
      this._initThreeScene();
    }
  }

  _initThreeScene() {
    this.rootGroup = new THREE.Group();
    this.rootGroup.name = "SkyTech_EverythingToGrid_Microgrid";
    this.scene.add(this.rootGroup);

    for (const node of this.nodes.values()) {
      const group = new THREE.Group();
      group.name = node.gridId;
      group.position.set(node.position3D.x, node.position3D.y, node.position3D.z);

      const isProducerOrX2g = node.baseKw >= 0;
      const colorHex = isProducerOrX2g ? 0x22d3ee : 0xf97316;

      const pylon = new THREE.Mesh(
        new THREE.CylinderGeometry(0.9, 1.35, 6.2, 10),
        new THREE.MeshStandardMaterial({
          color: 0x1e293b,
          roughness: 0.4,
          metalness: 0.7
        })
      );
      pylon.position.y = 3.1;
      pylon.userData = { gridId: node.gridId };
      group.add(pylon);
      this.interactiveMeshes.push(pylon);

      const cap = new THREE.Mesh(
        new THREE.SphereGeometry(1.35, 16, 12),
        new THREE.MeshStandardMaterial({
          color: colorHex,
          emissive: colorHex,
          emissiveIntensity: 0.45,
          roughness: 0.25,
          metalness: 0.6
        })
      );
      cap.position.y = 6.8;
      cap.name = "GRID_CAP";
      cap.userData = { gridId: node.gridId };
      group.add(cap);
      this.interactiveMeshes.push(cap);

      this.rootGroup.add(group);
      this.nodeMeshes.set(node.gridId, group);
    }

    if (this.domElement && this.camera) {
      this._onClick = (ev) => {
        const rect = this.domElement.getBoundingClientRect();
        this.pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
        this.pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
        this.raycaster.setFromCamera(this.pointer, this.camera);
        const hits = this.raycaster.intersectObjects(this.interactiveMeshes, false);
        if (hits.length > 0) {
          const id = hits[0].object.userData?.gridId;
          if (id && this.nodes.has(id)) {
            this.selectedGridId = id;
            if (this.onSelectGridNode) {
              this.onSelectGridNode(this.nodes.get(id));
            }
          }
        }
      };
      this.domElement.addEventListener("click", this._onClick);
    }
  }

  dispose() {
    if (this.domElement && this._onClick) {
      this.domElement.removeEventListener("click", this._onClick);
    }
  }

  _spawnEnergyPulse(fromPos, toPos, colorHex = 0x38bdf8) {
    if (!this.scene) return;
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.45, 10, 10),
      new THREE.MeshBasicMaterial({ color: colorHex })
    );
    mesh.position.set(fromPos.x, 4.5, fromPos.z);
    this.scene.add(mesh);
    this.pulsePackets.push({
      mesh,
      start: new THREE.Vector3(fromPos.x, 4.5, fromPos.z),
      end: new THREE.Vector3(toPos.x, 4.5, toPos.z),
      progress: 0
    });
  }

  _appendAudit(summary) {
    const hashFn =
      this.connector && typeof this.connector.constructor?.fnv1a32 === "function"
        ? this.connector.constructor.fnv1a32
        : fallbackFnv1a32;

    if (this.connector && Array.isArray(this.connector.auditChain)) {
      const prevHash =
        this.connector.auditChain.length > 0
          ? this.connector.auditChain[this.connector.auditChain.length - 1].hash
          : "811c9dc5";
      const seq = this.connector.auditChain.length + 1;
      const payload = {
        ...summary,
        disabledNonSettlement: true,
        settlementRemoved: true
      };
      const hash = hashFn(JSON.stringify({ seq, prevHash, payload }), parseInt(prevHash, 16));
      this.connector.auditChain.push({
        seq,
        entityRef: "K2026244798",
        eventType: "SKY_MICROGRID_BALANCE_TICK",
        prevHash,
        hash,
        payload
      });
    }
  }

  // Everything-to-grid balancing tick: generation + V2G/X2G + storage vs. district loads
  stepBalancingTick({ solarFactor = 1.0, v2gExportEnabled = true, dtHours = 0.25 } = {}) {
    if (!this.disabledNonSettlement || !this.settlementRemoved) {
      throw new Error("Non-settlement guardrails must remain active.");
    }

    this.tickCount += 1;
    let genKw = 0;
    let loadKw = 0;
    let x2gKw = 0;
    let shedKw = 0;

    const sources = [];
    const sinks = [];

    for (const node of this.nodes.values()) {
      node.loadShedKw = 0;
      if (node.role === "SOLAR_WIND_HUB") {
        const wave = 0.75 + 0.35 * Math.sin(this.tickCount * 0.65);
        node.currentKw = Math.round(node.baseKw * solarFactor * wave);
        genKw += node.currentKw;
        sources.push(node);
      } else if (node.role === "LITH_SODIUM_BANK") {
        // Charges when surplus, discharges when deficit
        node.currentKw = 0;
      } else if (node.v2gEnabled && v2gExportEnabled && node.storedKwh > node.capacityKwh * 0.35) {
        const exportKw = Math.round(node.baseKw * 0.65);
        node.currentKw = exportKw;
        x2gKw += exportKw;
        genKw += exportKw;
        sources.push(node);
      } else {
        const rawDemand = Math.abs(node.baseKw) || 120;
        const cooledDemand = Math.max(40, rawDemand - (node.passiveCoolingBonusKw || 0));
        node.currentKw = -cooledDemand;
        loadKw += cooledDemand;
        sinks.push(node);
      }
    }

    let netBalanceKw = genKw - loadKw;

    // Balance with LITH_SODIUM_BANK & V2G storage
    const storageNodes = Array.from(this.nodes.values()).filter(
      (n) => n.role === "LITH_SODIUM_BANK" || n.v2gEnabled
    );

    if (netBalanceKw >= 0) {
      // Surplus charges storage
      let surplusKwh = netBalanceKw * dtHours;
      for (const st of storageNodes) {
        const headroom = st.capacityKwh - st.storedKwh;
        const added = Math.min(headroom, surplusKwh);
        st.storedKwh += added;
        surplusKwh -= added;
      }
      this.frequencyHz = Number((50.0 + Math.min(0.18, netBalanceKw / 5000)).toFixed(2));
    } else {
      // Deficit draws from storage first
      let deficitKwh = Math.abs(netBalanceKw) * dtHours;
      for (const st of storageNodes) {
        const available = Math.max(0, st.storedKwh - st.capacityKwh * 0.15);
        const drawn = Math.min(available, deficitKwh);
        st.storedKwh -= drawn;
        deficitKwh -= drawn;
      }

      if (deficitKwh > 0.01) {
        // Controlled non-critical load shedding if storage still short
        shedKw = Math.round(deficitKwh / Math.max(0.05, dtHours));
        netBalanceKw += shedKw;
      }
      this.frequencyHz = Number((50.0 - Math.min(0.35, Math.abs(netBalanceKw) / 3500)).toFixed(2));
    }

    for (const node of this.nodes.values()) {
      node.socPct = Math.max(
        0,
        Math.min(100, Math.round((node.storedKwh / Math.max(1, node.capacityKwh)) * 100))
      );
      node.lastNetFlowKw = node.currentKw;
    }

    if (sources.length > 0 && sinks.length > 0) {
      this._spawnEnergyPulse(
        sources[this.tickCount % sources.length].position3D,
        sinks[this.tickCount % sinks.length].position3D,
        netBalanceKw >= 0 ? 0x34d399 : 0xfbbf24
      );
    }

    this.totalGenerationKw = genKw;
    this.totalLoadKw = loadKw;
    this.totalX2gExportKw = x2gKw;
    this.totalLoadShedKw = shedKw;

    const snapshot = {
      tickCount: this.tickCount,
      frequencyHz: this.frequencyHz,
      totalGenerationKw: genKw,
      totalLoadKw: loadKw,
      totalX2gExportKw: x2gKw,
      totalLoadShedKw: shedKw,
      netBalanceKw: Math.round(netBalanceKw),
      disabledNonSettlement: true,
      settlementRemoved: true
    };

    this._appendAudit(snapshot);
    if (this.onBalanceStep) {
      this.onBalanceStep(snapshot, Array.from(this.nodes.values()));
    }
    return snapshot;
  }

  updateAnimation(deltaSeconds = 0.016) {
    for (let i = this.pulsePackets.length - 1; i >= 0; i -= 1) {
      const p = this.pulsePackets[i];
      p.progress += deltaSeconds * 0.85;
      if (p.progress >= 1) {
        if (this.scene) this.scene.remove(p.mesh);
        this.pulsePackets.splice(i, 1);
      } else {
        p.mesh.position.lerpVectors(p.start, p.end, p.progress);
      }
    }

    for (const [id, group] of this.nodeMeshes.entries()) {
      const cap = group.getObjectByName("GRID_CAP");
      if (cap && cap.material) {
        cap.material.emissiveIntensity =
          this.selectedGridId === id ? 0.9 : 0.45 + 0.15 * Math.sin(performance.now() * 0.004);
      }
    }
  }
}