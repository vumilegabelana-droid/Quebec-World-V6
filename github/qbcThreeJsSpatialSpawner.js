import * as THREE from "three";

export class QbcThreeJsSpatialSpawner {
  constructor(scene, options = {}) {
    this.scene = scene;
    this.nonSettlement = options.nonSettlement ?? true;
    this.settlementRemoved = options.settlementRemoved ?? true;

    this.rootGroup = new THREE.Group();
    this.rootGroup.name = "QBC_SIMULATION_MARKET_AND_MINING_LAYER";
    this.rootGroup.userData = {
      simulationMode: this.nonSettlement ? "NON_SETTLEMENT_SIMULATION" : "LIVE_BRIDGE",
      settlementRemoved: this.settlementRemoved
    };
    this.scene.add(this.rootGroup);

    // Track spawned 3D objects by id
    this.nodeObjects = new Map();
    this.shareObjects = new Map();
    this.bindObjects = new Map();
  }

  _createLabelBadge(text, bgHex = "#101827", borderHex = "#38bdf8") {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 28px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, canvas.width / 2, canvas.height / 2 - 14);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "600 18px sans-serif";
    ctx.fillText("SIMULATED • NON-SETTLEMENT", canvas.width / 2, canvas.height / 2 + 24);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;

    const material = new THREE.SpriteMaterial({ map: texture, transparent: true });
    const sprite = new THREE.Sprite(material);
    sprite.scale.set(8, 2, 1);
    return sprite;
  }

  spawnMiningNode(node) {
    const { nodeId, commodityId, position3D, oreGrade = 0.85, remainingReserve = 100 } = node;
    const group = new THREE.Group();
    group.name = `MINING_NODE_${nodeId}`;
    group.position.set(position3D.x ?? 0, position3D.y ?? 0, position3D.z ?? 0);

    // Base extraction pad
    const baseGeo = new THREE.CylinderGeometry(2.6, 3.1, 0.5, 24);
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.7,
      metalness: 0.3
    });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.position.y = 0.25;
    group.add(baseMesh);

    // Ore crystal / deposit core
    const oreGeo = new THREE.OctahedronGeometry(1.4, 0);
    const colorMap = {
      GOLD: 0xfacc15,
      PLATINUM: 0xe2e8f0,
      IRON: 0x9a3412,
      COPPER: 0xea580c,
      LITHIUM: 0x38bdf8,
      RARE_EARTHS: 0xa855f7,
      CEB_CLAY: 0xb45309,
      RECOVERED_POLYMER: 0x22c55e,
      SORGHUM: 0xeab308,
      MAIZE: 0xfde047
    };
    const oreMat = new THREE.MeshStandardMaterial({
      color: colorMap[commodityId] ?? 0x60a5fa,
      roughness: 0.35,
      metalness: 0.65
    });
    const oreMesh = new THREE.Mesh(oreGeo, oreMat);
    oreMesh.position.y = 1.9;
    oreMesh.name = "oreCore";
    group.add(oreMesh);

    // Reserve gauge bar
    const gaugeGeo = new THREE.BoxGeometry(0.45, 3.0, 0.45);
    const gaugeMat = new THREE.MeshStandardMaterial({ color: 0x22c55e });
    const gaugeMesh = new THREE.Mesh(gaugeGeo, gaugeMat);
    gaugeMesh.position.set(2.2, 1.5, 0);
    gaugeMesh.name = "reserveGauge";
    group.add(gaugeMesh);

    const badge = this._createLabelBadge(
      `${commodityId} (${nodeId}) • G:${Math.round(oreGrade * 100)}%`,
      "#0f172a",
      "#facc15"
    );
    badge.position.set(0, 4.4, 0);
    group.add(badge);

    group.userData = {
      type: "MINING_NODE",
      nodeId,
      commodityId,
      remainingReserve,
      oreGrade,
      simulationMode: this.nonSettlement ? "NON_SETTLEMENT_SIMULATION" : "LIVE_BRIDGE",
      settlementRemoved: this.settlementRemoved
    };

    this.rootGroup.add(group);
    this.nodeObjects.set(nodeId, group);
    return group;
  }

  spawnShareMarker(share) {
    const { shareId, name, shareClass, position3D, unitPriceQbc } = share;
    const group = new THREE.Group();
    group.name = `SHARE_${shareId}`;
    group.position.set(position3D.x ?? 0, position3D.y ?? 0, position3D.z ?? 0);

    // Exchange tower / equity pavilion
    const towerGeo = new THREE.BoxGeometry(2.2, 6.0, 2.2);
    const towerMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      roughness: 0.3,
      metalness: 0.6
    });
    const towerMesh = new THREE.Mesh(towerGeo, towerMat);
    towerMesh.position.y = 3.0;
    group.add(towerMesh);

    // Top indicator ring
    const ringGeo = new THREE.TorusGeometry(1.5, 0.18, 12, 32);
    const ringMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8 });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.position.y = 6.6;
    ringMesh.rotation.x = Math.PI / 2;
    ringMesh.name = "healthRing";
    group.add(ringMesh);

    const badge = this._createLabelBadge(
      `SHARE: ${name || shareId} (${shareClass}) • ${unitPriceQbc} QBC`,
      "#082f49",
      "#38bdf8"
    );
    badge.position.set(0, 8.2, 0);
    group.add(badge);

    group.userData = {
      type: "SHARE",
      shareId,
      shareClass,
      simulationMode: this.nonSettlement ? "NON_SETTLEMENT_SIMULATION" : "LIVE_BRIDGE",
      settlementRemoved: this.settlementRemoved
    };

    this.rootGroup.add(group);
    this.shareObjects.set(shareId, group);
    return group;
  }

  spawnBindMarker(bind) {
    const { bindId, name, bindClass, position3D, faceValueQbc, maturityTicks = 24 } = bind;
    const group = new THREE.Group();
    group.name = `BIND_${bindId}`;
    group.position.set(position3D.x ?? 0, position3D.y ?? 0, position3D.z ?? 0);

    // Bond / "Bind" pillar
    const pillarGeo = new THREE.CylinderGeometry(1.1, 1.35, 5.2, 6);
    const pillarMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      roughness: 0.4,
      metalness: 0.5
    });
    const pillarMesh = new THREE.Mesh(pillarGeo, pillarMat);
    pillarMesh.position.y = 2.6;
    pillarMesh.name = "bindPillar";
    group.add(pillarMesh);

    const badge = this._createLabelBadge(
      `BIND: ${name || bindId} (${bindClass}) • ${faceValueQbc} QBC (0/${maturityTicks})`,
      "#064e3b",
      "#34d399"
    );
    badge.position.set(0, 6.8, 0);
    group.add(badge);

    group.userData = {
      type: "BIND",
      bindId,
      bindClass,
      simulationMode: this.nonSettlement ? "NON_SETTLEMENT_SIMULATION" : "LIVE_BRIDGE",
      settlementRemoved: this.settlementRemoved
    };

    this.rootGroup.add(group);
    this.bindObjects.set(bindId, group);
    return group;
  }

  syncFromEngines({ miningEngine, bindsAndSharesEngine }) {
    if (miningEngine && miningEngine.nodes) {
      for (const node of miningEngine.nodes.values()) {
        const obj = this.nodeObjects.get(node.nodeId);
        if (!obj) continue;
        const gauge = obj.getObjectByName("reserveGauge");
        const oreCore = obj.getObjectByName("oreCore");
        if (gauge) {
          const ratio = Math.max(0.05, Math.min(1, node.remainingReserve / 1000));
          gauge.scale.y = ratio;
          gauge.position.y = 1.5 * ratio;
        }
        if (oreCore) {
          oreCore.rotation.y += 0.015;
        }
      }
    }

    if (bindsAndSharesEngine) {
      for (const share of bindsAndSharesEngine.shares.values()) {
        const obj = this.shareObjects.get(share.shareId);
        if (!obj) continue;
        const ring = obj.getObjectByName("healthRing");
        if (ring) {
          ring.rotation.z += 0.02 * (share.healthFactor ?? 1);
        }
      }

      for (const bind of bindsAndSharesEngine.binds.values()) {
        const obj = this.bindObjects.get(bind.bindId);
        if (!obj) continue;
        const pillar = obj.getObjectByName("bindPillar");
        if (pillar && pillar.material) {
          pillar.material.color.setHex(bind.matured ? 0xf59e0b : 0x10b981);
        }
      }
    }
  }
}