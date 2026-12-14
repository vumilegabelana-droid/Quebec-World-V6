export const SHARE_CLASSES = Object.freeze({
  DISTRICT_HUB: {
    id: "DISTRICT_HUB",
    label: "District & Hub Spatial Share",
    visualArchetype: "DISTRICT_TOWER",
    defaultDividendBps: 250 // 2.50% simulated yield per cycle
  },
  RD_TRACK: {
    id: "RD_TRACK",
    label: "R&D Track Milestone Share",
    visualArchetype: "LAB_CORE",
    defaultDividendBps: 400
  },
  OPERATIONAL_FLEET: {
    id: "OPERATIONAL_FLEET",
    label: "Operational Fleet & Mining Share",
    visualArchetype: "RIG_PAVILION",
    defaultDividendBps: 350
  },
  ENTERPRISE_GUILD: {
    id: "ENTERPRISE_GUILD",
    label: "Enterprise / Guild Syndicate Share",
    visualArchetype: "EXCHANGE_HALL",
    defaultDividendBps: 200
  }
});

export const BIND_CLASSES = Object.freeze({
  INFRASTRUCTURE_CIVIC: {
    id: "INFRASTRUCTURE_CIVIC",
    label: "Infrastructure & Civic Bind",
    visualArchetype: "INFRA_PILLAR",
    defaultCouponBps: 300
  },
  MILESTONE_RESEARCH: {
    id: "MILESTONE_RESEARCH",
    label: "Milestone / R&D Tranche Bind",
    visualArchetype: "STAGE_GATE_MONOLITH",
    defaultCouponBps: 375
  },
  GREEN_ENVIRONMENTAL: {
    id: "GREEN_ENVIRONMENTAL",
    label: "Green / Environmental Impact Bind",
    visualArchetype: "ECO_RESERVE_NODE",
    defaultCouponBps: 275
  },
  RESERVE_TREASURY: {
    id: "RESERVE_TREASURY",
    label: "Reserve / Treasury-Backed Bind",
    visualArchetype: "VAULT_ANCHOR",
    defaultCouponBps: 180
  }
});

export class QbcBindsAndSharesEngine {
  constructor({ taxAndFxEngine, miningEngine, options = {} } = {}) {
    this.taxAndFx = taxAndFxEngine || null;
    this.mining = miningEngine || null;
    this.nonSettlement = options.nonSettlement ?? true;
    this.settlementRemoved = options.settlementRemoved ?? true;

    this.shares = new Map();
    this.binds = new Map();
    this.shareHoldings = new Map(); // `${holderId}:${shareId}` -> units
    this.bindHoldings = new Map();  // `${holderId}:${bindId}` -> faceUnits
  }

  _holdingKey(holderId, instrumentId) {
    return `${holderId}::${instrumentId}`;
  }

  _addHolding(map, holderId, instrumentId, delta) {
    const key = this._holdingKey(holderId, instrumentId);
    const next = Number(((map.get(key) || 0) + delta).toFixed(4));
    map.set(key, Math.max(0, next));
    return map.get(key);
  }

  registerShare({
    shareId,
    name,
    shareClass,
    hubId,
    linkedNodeId = null,
    position3D = { x: 0, y: 0, z: 0 },
    totalSupply = 1000,
    unitPriceQbc = 100,
    dividendBps = null,
    jurisdiction = "ZA"
  }) {
    const spec = SHARE_CLASSES[shareClass];
    if (!spec) {
      throw new Error(`Unknown shareClass: ${shareClass}`);
    }

    const instrument = {
      shareId,
      name,
      shareClass,
      visualArchetype: spec.visualArchetype,
      hubId,
      linkedNodeId,
      position3D,
      jurisdiction,
      totalSupply,
      availableSupply: totalSupply,
      unitPriceQbc,
      dividendBps: dividendBps ?? spec.defaultDividendBps,
      healthFactor: 1.0 // scales with mining node output or milestone progress
    };

    this.shares.set(shareId, instrument);
    return { ...instrument };
  }

  registerBind({
    bindId,
    name,
    bindClass,
    hubId,
    linkedNodeId = null,
    position3D = { x: 0, y: 0, z: 0 },
    faceValueQbc = 500,
    totalCapacityUnits = 500,
    couponBps = null,
    maturityTicks = 24,
    milestoneUnlocked = true,
    jurisdiction = "ZA"
  }) {
    const spec = BIND_CLASSES[bindClass];
    if (!spec) {
      throw new Error(`Unknown bindClass: ${bindClass}`);
    }

    const bind = {
      bindId,
      name,
      bindClass,
      visualArchetype: spec.visualArchetype,
      hubId,
      linkedNodeId,
      position3D,
      jurisdiction,
      faceValueQbc,
      totalCapacityUnits,
      remainingCapacityUnits: totalCapacityUnits,
      couponBps: couponBps ?? spec.defaultCouponBps,
      maturityTicks,
      ticksElapsed: 0,
      milestoneUnlocked,
      matured: false
    };

    this.binds.set(bindId, bind);
    return { ...bind };
  }

  buyShare({
    buyerId,
    shareId,
    units,
    quoteCurrency = "QBC",
    playerTaxRate = 0.15
  }) {
    const share = this.shares.get(shareId);
    if (!share) throw new Error(`Share not found: ${shareId}`);
    if (units <= 0 || units > share.availableSupply) {
      throw new Error(`Invalid share unit amount requested: ${units}`);
    }

    share.availableSupply = Number((share.availableSupply - units).toFixed(4));
    const newBalance = this._addHolding(this.shareHoldings, buyerId, shareId, units);

    const grossQbc = units * share.unitPriceQbc;
    const taxResult = this.taxAndFx
      ? this.taxAndFx.assessPlayerTax({
          playerId: buyerId,
          jurisdiction: share.jurisdiction,
          grossAmount: grossQbc,
          isVatApplicable: false,
          playerTaxRate
        })
      : { totalTax: 0, sarsShare: 0, playerNetAmount: grossQbc, sarsRemittanceExecuted: false };

    const fxConversion =
      this.taxAndFx && quoteCurrency !== "QBC"
        ? this.taxAndFx.convertFx({
            amount: grossQbc,
            fromCurr: "QBC",
            toCurr: quoteCurrency,
            netFlowBase: units
          })
        : null;

    // Slight upward price pressure on purchase
    share.unitPriceQbc = Number((share.unitPriceQbc * (1 + 0.002 * units)).toFixed(4));

    return {
      mode: this.nonSettlement ? "NON_SETTLEMENT_SIMULATION" : "LIVE_BRIDGE",
      settlementRemoved: this.settlementRemoved,
      instrumentType: "SHARE",
      shareId,
      buyerId,
      unitsPurchased: units,
      holderTotalUnits: newBalance,
      updatedUnitPriceQbc: share.unitPriceQbc,
      grossQbc: Number(grossQbc.toFixed(4)),
      taxAssessment: taxResult,
      fxConversion,
      sarsRemittanceExecuted: false
    };
  }

  subscribeBind({
    holderId,
    bindId,
    units,
    quoteCurrency = "QBC",
    playerTaxRate = 0.15
  }) {
    const bind = this.binds.get(bindId);
    if (!bind) throw new Error(`Bind not found: ${bindId}`);
    if (units <= 0 || units > bind.remainingCapacityUnits) {
      throw new Error(`Invalid bind unit amount requested: ${units}`);
    }

    bind.remainingCapacityUnits = Number(
      (bind.remainingCapacityUnits - units).toFixed(4)
    );
    const newBalance = this._addHolding(this.bindHoldings, holderId, bindId, units);

    const grossQbc = units * bind.faceValueQbc;
    const taxResult = this.taxAndFx
      ? this.taxAndFx.assessPlayerTax({
          playerId: holderId,
          jurisdiction: bind.jurisdiction,
          grossAmount: grossQbc,
          isVatApplicable: false,
          playerTaxRate
        })
      : { totalTax: 0, sarsShare: 0, playerNetAmount: grossQbc, sarsRemittanceExecuted: false };

    const fxConversion =
      this.taxAndFx && quoteCurrency !== "QBC"
        ? this.taxAndFx.convertFx({
            amount: grossQbc,
            fromCurr: "QBC",
            toCurr: quoteCurrency,
            netFlowBase: units
          })
        : null;

    return {
      mode: this.nonSettlement ? "NON_SETTLEMENT_SIMULATION" : "LIVE_BRIDGE",
      settlementRemoved: this.settlementRemoved,
      instrumentType: "BIND",
      bindId,
      holderId,
      unitsSubscribed: units,
      holderTotalUnits: newBalance,
      grossQbc: Number(grossQbc.toFixed(4)),
      taxAssessment: taxResult,
      fxConversion,
      sarsRemittanceExecuted: false
    };
  }

  stepCycle({ holderId, playerTaxRate = 0.15 } = {}) {
    const shareEvents = [];
    const bindEvents = [];

    for (const share of this.shares.values()) {
      const heldUnits = holderId
        ? this.shareHoldings.get(this._holdingKey(holderId, share.shareId)) || 0
        : 0;

      // Sync with linked 3D mining node if present
      if (this.mining && share.linkedNodeId && this.mining.nodes.has(share.linkedNodeId)) {
        const node = this.mining.nodes.get(share.linkedNodeId);
        const gradeFactor = 0.75 + node.oreGrade * 0.5;
        share.healthFactor = Number(gradeFactor.toFixed(4));
        share.unitPriceQbc = Number(
          (share.unitPriceQbc * (0.98 + 0.04 * node.oreGrade)).toFixed(4)
        );
      }

      if (heldUnits > 0) {
        const grossDividendQbc =
          heldUnits *
          share.unitPriceQbc *
          (share.dividendBps / 10000) *
          share.healthFactor;

        const taxResult = this.taxAndFx
          ? this.taxAndFx.assessPlayerTax({
              playerId: holderId,
              jurisdiction: share.jurisdiction,
              grossAmount: grossDividendQbc,
              isVatApplicable: false,
              playerTaxRate
            })
          : { totalTax: 0, sarsShare: 0, playerNetAmount: grossDividendQbc, sarsRemittanceExecuted: false };

        shareEvents.push({
          shareId: share.shareId,
          heldUnits,
          grossDividendQbc: Number(grossDividendQbc.toFixed(4)),
          taxAssessment: taxResult
        });
      }
    }

    for (const bind of this.binds.values()) {
      if (!bind.matured) {
        bind.ticksElapsed += 1;
        if (bind.ticksElapsed >= bind.maturityTicks) {
          bind.matured = true;
        }
      }

      const heldUnits = holderId
        ? this.bindHoldings.get(this._holdingKey(holderId, bind.bindId)) || 0
        : 0;

      if (heldUnits > 0 && bind.milestoneUnlocked) {
        const couponQbc =
          heldUnits * bind.faceValueQbc * (bind.couponBps / 10000);
        const principalReturnQbc = bind.matured ? heldUnits * bind.faceValueQbc : 0;
        const grossPayoutQbc = couponQbc + principalReturnQbc;

        const taxResult = this.taxAndFx
          ? this.taxAndFx.assessPlayerTax({
              playerId: holderId,
              jurisdiction: bind.jurisdiction,
              grossAmount: grossPayoutQbc,
              isVatApplicable: false,
              playerTaxRate
            })
          : { totalTax: 0, sarsShare: 0, playerNetAmount: grossPayoutQbc, sarsRemittanceExecuted: false };

        if (bind.matured) {
          this.bindHoldings.set(this._holdingKey(holderId, bind.bindId), 0);
        }

        bindEvents.push({
          bindId: bind.bindId,
          heldUnits,
          matured: bind.matured,
          couponQbc: Number(couponQbc.toFixed(4)),
          principalReturnQbc: Number(principalReturnQbc.toFixed(4)),
          taxAssessment: taxResult
        });
      }
    }

    return {
      mode: this.nonSettlement ? "NON_SETTLEMENT_SIMULATION" : "LIVE_BRIDGE",
      settlementRemoved: this.settlementRemoved,
      shareEvents,
      bindEvents,
      sarsRemittanceExecuted: false
    };
  }
}