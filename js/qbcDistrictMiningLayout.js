import * as THREE from "three";

export const DISTRICT_MINE_SITES = [
  {
    nodeId: "MINE-JOZI-GOLD-01",
    siteName: "Jozi Central Reef Shaft",
    district: "Jozi CBD",
    hubId: "JHB",
    commodityId: "GOLD",
    landmarkType: "SHAFT_RIG",
    position3D: { x: 24, y: 0, z: -18 },
    reserveUnits: 500,
    oreGrade: 0.90,
    defaultMerchantId: "REST-JHB-01",
    defaultSku: "MEAL_PACK_01"
  },
  {
    nodeId: "MINE-JOZI-IRON-02",
    siteName: "Jozi Witwatersrand Iron Pit",
    district: "Jozi CBD",
    hubId: "JHB",
    commodityId: "IRON",
    landmarkType: "QUARRY_PIT",
    position3D: { x: 42, y: 0, z: -26 },
    reserveUnits: 950,
    oreGrade: 0.84,
    defaultMerchantId: "STORE-JHB-PARTS-01",
    defaultSku: "IRON_ALLOY_KIT"
  },
  {
    nodeId: "MINE-SAND-PLAT-01",
    siteName: "Sandton Merensky Deep Bay",
    district: "Sandton",
    hubId: "SND",
    commodityId: "PLATINUM",
    landmarkType: "SHAFT_RIG",
    position3D: { x: -36, y: 0, z: -44 },
    reserveUnits: 420,
    oreGrade: 0.88,
    defaultMerchantId: "STORE-SND-LUX-01",
    defaultSku: "PLAT_CATALYST_CELL"
  },
  {
    nodeId: "MINE-SAND-LITH-02",
    siteName: "Sandton Grid Lithium Bay",
    district: "Sandton",
    hubId: "SND",
    commodityId: "LITHIUM",
    landmarkType: "SILO_BAY",
    position3D: { x: -54, y: 0, z: -32 },
    reserveUnits: 600,
    oreGrade: 0.82,
    defaultMerchantId: "STORE-SND-CELL-01",
    defaultSku: "LITH_PACK_01"
  },
  {
    nodeId: "MINE-GLEN-CEB-01",
    siteName: "Glendale CEB Clay Quarry",
    district: "Glendale",
    hubId: "GLN",
    commodityId: "CEB_CLAY",
    landmarkType: "QUARRY_PIT",
    position3D: { x: 68, y: 0, z: 28 },
    reserveUnits: 1200,
    oreGrade: 0.91,
    defaultMerchantId: "STORE-GLN-BLD-01",
    defaultSku: "CEB_BLOCK_BUNDLE"
  },
  {
    nodeId: "MINE-GLEN-SORG-02",
    siteName: "Glendale Highland Sorghum Fields",
    district: "Glendale",
    hubId: "GLN",
    commodityId: "SORGHUM",
    landmarkType: "AGRO_SILO",
    position3D: { x: 84, y: 0, z: 44 },
    reserveUnits: 1500,
    oreGrade: 0.87,
    defaultMerchantId: "REST-GLN-GRAIN-01",
    defaultSku: "SORG_PROVISION_01"
  },
  {
    nodeId: "MINE-DBN-COPP-01",
    siteName: "Durban Harbour Ridge Copper Vein",
    district: "Durban",
    hubId: "DBN",
    commodityId: "COPPER",
    landmarkType: "SHAFT_RIG",
    position3D: { x: 18, y: 0, z: 76 },
    reserveUnits: 720,
    oreGrade: 0.85,
    defaultMerchantId: "STORE-DBN-WIRE-01",
    defaultSku: "COPPER_COIL_01"
  },
  {
    nodeId: "MINE-DBN-POLY-02",
    siteName: "Durban Marine Polymer Basin",
    district: "Durban",
    hubId: "DBN",
    commodityId: "RECOVERED_POLYMER",
    landmarkType: "SILO_BAY",
    position3D: { x: 38, y: 0, z: 88 },
    reserveUnits: 1100,
    oreGrade: 0.79,
    defaultMerchantId: "STORE-DBN-POLY-01",
    defaultSku: "POLY_RESIN_BALE"
  },
  {
    nodeId: "MINE-PTA-RARE-01",
    siteName: "Pretoria Magalies Rare Earths Bay",
    district: "Pretoria Project Bays",
    hubId: "PTA",
    commodityId: "RARE_EARTHS",
    landmarkType: "SILO_BAY",
    position3D: { x: -68, y: 0, z: 36 },
    reserveUnits: 360,
    oreGrade: 0.86,
    defaultMerchantId: "STORE-PTA-TECH-01",
    defaultSku: "RARE_MAG_CORE"
  },
  {
    nodeId: "MINE-PTA-MAIZ-02",
    siteName: "Pretoria Northern Maize Test Bay",
    district: "Pretoria Project Bays",
    hubId: "PTA",
    commodityId: "MAIZE",
    landmarkType: "AGRO_SILO",
    position3D: { x: -86, y: 0, z: 52 },
    reserveUnits: 1400,
    oreGrade: 0.89,
    defaultMerchantId: "REST-PTA-AGRO-01",
    defaultSku: "MAIZE_MEAL_CRATE"
  }
];

const COMMODITY_COLORS = {
  GOLD: 0xfbbf24,
  PLATINUM: 0xe2e8f0,
  IRON: 0x64748b,
  COPPER: 0xd97706,
  LITHIUM: 0x38bdf8,
  RARE_EARTHS: 0xa855f7,
  CEB_CLAY: 0xb45309,
  RECOVERED_POLYMER: 0x10b981,
  SORGHUM: 0xeab308,
  MAIZE: 0xfacc15
};

export class QbcDistrictMiningSceneManager {
  constructor({ scene, camera, domElement, connector, onSelectMine, onMineExtracted }) {
    this.scene = scene;
    this.camera = camera;
    this.domElement = domElement;
    this.connector = connector;
    this.onSelectMine = onSelectMine || null;
    this.onMineExtracted = onMineExtracted || null;

    this.rootGroup = new THREE.Group();
    this.rootGroup.name = "QuebecWorldV6_DistrictMines";
    this.scene.add(this.rootGroup);

    this.nodeGroups = new Map();
    this.interactiveMeshes = [];
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.hoveredNodeId = null;
    this.selectedNodeId = null;

    this._handlePointerMove = this._handlePointerMove.bind(this);
    this._handleClick = this._handleClick.bind(this);
    this._bindInput();
  }

  _bindInput() {
    if (!this.domElement) return;
    this.domElement.addEventListener("pointermove", this._handlePointerMove);
    this.domElement.addEventListener("click", this._handleClick);
  }

  dispose() {
    if (!this.domElement) return;
    this.domElement.removeEventListener("pointermove", this._handlePointerMove);
    this.domElement.removeEventListener("click", this._handleClick);
  }

  registerAllDistrictMines(sites = DISTRICT_MINE_SITES) {
    const miningEngine = this.connector?.mining;
    for (const site of sites) {
      if (miningEngine && typeof miningEngine.registerMiningNode === "function") {
        miningEngine.registerMiningNode({
          nodeId: site.nodeId,
          hubId: site.hubId,
          commodityId: site.commodityId,
          position3D: { ...site.position3D },
          reserveUnits: site.reserveUnits,
          oreGrade: site.oreGrade
        });
      }
      this.spawnMineSiteMesh(site);
    }
    return this.nodeGroups;
  }

  spawnMineSiteMesh(site) {
    if (this.nodeGroups.has(site.nodeId)) {
      return this.nodeGroups.get(site.nodeId);
    }

    const group = new THREE.Group();
    group.name = site.nodeId;
    group.position.set(site.position3D.x, site.position3D.y, site.position3D.z);

    const accentHex = COMMODITY_COLORS[site.commodityId] || 0x38bdf8;

    // Base pad / quarry rim
    const padGeo = new THREE.CylinderGeometry(4.2, 4.8, 0.4, 16);
    const padMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.75,
      metalness: 0.25
    });
    const padMesh = new THREE.Mesh(padGeo, padMat);
    padMesh.position.y = 0.2;
    padMesh.userData = { nodeId: site.nodeId };
    group.add(padMesh);
    this.interactiveMeshes.push(padMesh);

    // Landmark structure by mine type
    let rigMesh;
    if (site.landmarkType === "QUARRY_PIT") {
      rigMesh = new THREE.Mesh(
        new THREE.ConeGeometry(2.6, 3.2, 6),
        new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.5, metalness: 0.3 })
      );
      rigMesh.rotation.x = Math.PI;
      rigMesh.position.y = 1.8;
    } else if (site.landmarkType === "AGRO_SILO") {
      rigMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(1.7, 1.9, 5.2, 16),
        new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.45, metalness: 0.2 })
      );
      rigMesh.position.y = 2.8;
    } else {
      // SHAFT_RIG or SILO_BAY extraction tower + ore core
      rigMesh = new THREE.Mesh(
        new THREE.BoxGeometry(2.4, 5.6, 2.4),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.65 })
      );
      rigMesh.position.y = 3.0;

      const coreMesh = new THREE.Mesh(
        new THREE.OctahedronGeometry(1.15, 0),
        new THREE.MeshStandardMaterial({
          color: accentHex,
          emissive: accentHex,
          emissiveIntensity: 0.35,
          roughness: 0.25,
          metalness: 0.8
        })
      );
      coreMesh.position.y = 6.6;
      coreMesh.name = "ORE_CORE";
      coreMesh.userData = { nodeId: site.nodeId };
      group.add(coreMesh);
      this.interactiveMeshes.push(coreMesh);
    }

    rigMesh.userData = { nodeId: site.nodeId };
    group.add(rigMesh);
    this.interactiveMeshes.push(rigMesh);

    // Reserve gauge ring above node
    const ringGeo = new THREE.RingGeometry(2.2, 2.6, 24);
    const ringMat = new THREE.MeshBasicMaterial({
      color: accentHex,
      side: THREE.DoubleSide
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.y = 0.45;
    ringMesh.name = "RESERVE_RING";
    group.add(ringMesh);

    group.userData = {
      site,
      baseScaleY: 1
    };

    this.rootGroup.add(group);
    this.nodeGroups.set(site.nodeId, group);
    this.syncNodeVisualState(site.nodeId);
    return group;
  }

  syncNodeVisualState(nodeId) {
    const group = this.nodeGroups.get(nodeId);
    if (!group) return;

    const site = group.userData.site;
    const engineNode = this.connector?.mining?.nodes?.get(nodeId);
    const remaining = engineNode ? engineNode.reserveUnits : site.reserveUnits;
    const ratio = Math.max(0.05, Math.min(1, remaining / Math.max(1, site.reserveUnits)));

    const core = group.getObjectByName("ORE_CORE");
    if (core) {
      const s = 0.55 + ratio * 0.65;
      core.scale.set(s, s, s);
      core.material.emissiveIntensity =
        this.selectedNodeId === nodeId ? 0.85 : this.hoveredNodeId === nodeId ? 0.6 : 0.35;
    }

    const ring = group.getObjectByName("RESERVE_RING");
    if (ring) {
      ring.scale.set(ratio, ratio, 1);
    }
  }

  syncAllNodes() {
    for (const nodeId of this.nodeGroups.keys()) {
      this.syncNodeVisualState(nodeId);
    }
  }

  updateAnimation(deltaSeconds = 0.016) {
    for (const group of this.nodeGroups.values()) {
      const core = group.getObjectByName("ORE_CORE");
      if (core) {
        core.rotation.y += deltaSeconds * 0.9;
      }
    }
  }

  _updatePointer(event) {
    const rect = this.domElement.getBoundingClientRect();
    this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  }

  _pickMineNode(event) {
    if (!this.camera || !this.domElement) return null;
    this._updatePointer(event);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.interactiveMeshes, false);
    if (!hits.length) return null;
    return hits[0].object.userData?.nodeId || null;
  }

  _handlePointerMove(event) {
    const hitId = this._pickMineNode(event);
    if (hitId !== this.hoveredNodeId) {
      this.hoveredNodeId = hitId;
      this.domElement.style.cursor = hitId ? "pointer" : "default";
      this.syncAllNodes();
    }
  }

  _handleClick(event) {
    const hitId = this._pickMineNode(event);
    if (!hitId) return;
    this.selectedNodeId = hitId;
    this.syncAllNodes();
    const group = this.nodeGroups.get(hitId);
    if (this.onSelectMine && group) {
      this.onSelectMine(group.userData.site, this.connector?.mining?.nodes?.get(hitId));
    }
  }

  // Trigger player/supplier extraction on a 3D mine node (non-settlement QBC sim)
  triggerPlayerMineAction(nodeId, {
    actorId = "PLAYER-01",
    merchantId = null,
    sku = null,
    requestedUnits = 15,
    equipmentEfficiency = 1.0,
    jurisdiction = "ZA",
    quoteCurrency = "ZAR",
    playerTaxRate = 0.15
  } = {}) {
    const group = this.nodeGroups.get(nodeId);
    if (!group) {
      throw new Error(`Unknown 3D mine node: ${nodeId}`);
    }
    const site = group.userData.site;
    const targetMerchant = merchantId || site.defaultMerchantId;
    const targetSku = sku || site.defaultSku;

    let result;
    if (this.connector && typeof this.connector.mineAndSupplyMerchant === "function") {
      // Ensure target merchant exists for quick 3D interaction
      if (!this.connector.commerce.merchants.has(targetMerchant)) {
        this.connector.commerce.registerMerchant({
          id: targetMerchant,
          name: `${site.district} Supply Bay`,
          kind: "STORE",
          hubId: site.hubId,
          initialStock: { [targetSku]: 0 }
        });
      }
      result = this.connector.mineAndSupplyMerchant({
        nodeId,
        supplierId: actorId,
        merchantId: targetMerchant,
        sku: targetSku,
        jurisdiction,
        requestedUnits,
        equipmentEfficiency,
        quoteCurrency,
        playerTaxRate
      });
    } else if (this.connector?.mining) {
      result = {
        mineResult: this.connector.mining.mineAndRefine({
          nodeId,
          actorId,
          jurisdiction,
          requestedUnits,
          equipmentEfficiency,
          quoteCurrency,
          playerTaxRate
        })
      };
    } else {
      throw new Error("Connector or mining engine not attached");
    }

    this.syncNodeVisualState(nodeId);
    if (this.onMineExtracted) {
      this.onMineExtracted(site, result);
    }
    return result;
  }
}