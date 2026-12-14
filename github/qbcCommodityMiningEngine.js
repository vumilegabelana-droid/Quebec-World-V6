export const COMMODITIES = Object.freeze({
  GOLD: {
    id: "GOLD",
    name: "Gold",
    category: "PRECIOUS_METAL",
    unit: "oz_sim",
    baseQbcValue: 42000,
    refiningYield: 0.92,
    baseRoyaltyRate: 0.05,
    vatApplicable: false
  },
  PLATINUM: {
    id: "PLATINUM",
    name: "Platinum",
    category: "PRECIOUS_METAL",
    unit: "oz_sim",
    baseQbcValue: 18500,
    refiningYield: 0.89,
    baseRoyaltyRate: 0.05,
    vatApplicable: false
  },
  IRON: {
    id: "IRON",
    name: "Iron / Structural Ore",
    category: "INDUSTRIAL_METAL",
    unit: "t_sim",
    baseQbcValue: 2400,
    refiningYield: 0.85,
    baseRoyaltyRate: 0.03,
    vatApplicable: true
  },
  COPPER: {
    id: "COPPER",
    name: "Copper",
    category: "INDUSTRIAL_METAL",
    unit: "t_sim",
    baseQbcValue: 14800,
    refiningYield: 0.88,
    baseRoyaltyRate: 0.04,
    vatApplicable: true
  },
  LITHIUM: {
    id: "LITHIUM",
    name: "Lithium Concentrate",
    category: "STRATEGIC_MINERAL",
    unit: "t_sim",
    baseQbcValue: 21000,
    refiningYield: 0.84,
    baseRoyaltyRate: 0.045,
    vatApplicable: true
  },
  RARE_EARTHS: {
    id: "RARE_EARTHS",
    name: "Rare Earth Oxides",
    category: "STRATEGIC_MINERAL",
    unit: "kg_sim",
    baseQbcValue: 6200,
    refiningYield: 0.80,
    baseRoyaltyRate: 0.05,
    vatApplicable: true
  },
  CEB_CLAY: {
    id: "CEB_CLAY",
    name: "CEB Earth & Aggregate",
    category: "CONSTRUCTION_MATERIAL",
    unit: "t_sim",
    baseQbcValue: 650,
    refiningYield: 0.95,
    baseRoyaltyRate: 0.01,
    vatApplicable: true
  },
  RECOVERED_POLYMER: {
    id: "RECOVERED_POLYMER",
    name: "Sorted Recovery Polymer",
    category: "ENVIRONMENTAL_RECOVERY",
    unit: "t_sim",
    baseQbcValue: 1950,
    refiningYield: 0.86,
    baseRoyaltyRate: 0.01,
    vatApplicable: true
  },
  SORGHUM: {
    id: "SORGHUM",
    name: "Grain Sorghum",
    category: "AGRICULTURAL_SOFT",
    unit: "t_sim",
    baseQbcValue: 4100,
    refiningYield: 0.94,
    baseRoyaltyRate: 0.015,
    vatApplicable: false
  },
  MAIZE: {
    id: "MAIZE",
    name: "Yellow Maize",
    category: "AGRICULTURAL_SOFT",
    unit: "t_sim",
    baseQbcValue: 3850,
    refiningYield: 0.94,
    baseRoyaltyRate: 0.015,
    vatApplicable: false
  }
});

export class QbcCommodityMiningEngine {
  constructor(taxAndFxEngine, options = {}) {
    this.taxAndFx = taxAndFxEngine;
    this.nonSettlement = options.nonSettlement ?? true;
    this.settlementRemoved = options.settlementRemoved ?? true;

    // 3D mining nodes keyed by nodeId
    this.nodes = new Map();
    // Refined inventory keyed by `${commodityId}:${jurisdiction}`
    this.refinedStock = new Map();
    // Simulated royalty/commodity telemetry ledger
    this.simulatedRoyaltyPoolQbc = 0;
  }

  registerMiningNode({
    nodeId,
    hubId,
    commodityId,
    position3D = { x: 0, y: 0, z: 0 },
    reserveUnits,
    oreGrade = 0.85,
    extractionSpeed = 10
  }) {
    if (!COMMODITIES[commodityId]) {
      throw new Error(`Unknown commodityId: ${commodityId}`);
    }

    const node = {
      nodeId,
      hubId,
      commodityId,
      position3D,
      remainingReserve: reserveUnits,
      oreGrade: Math.max(0.1, Math.min(1.0, oreGrade)),
      extractionSpeed,
      totalExtractedRaw: 0
    };

    this.nodes.set(nodeId, node);
    return { ...node };
  }

  mineAndRefine({
    nodeId,
    actorId,
    jurisdiction = "ZA",
    requestedUnits,
    equipmentEfficiency = 1.0,
    quoteCurrency = "ZAR",
    playerTaxRate = 0.15
  }) {
    const node = this.nodes.get(nodeId);
    if (!node) {
      throw new Error(`Mining node not found: ${nodeId}`);
    }

    const spec = COMMODITIES[node.commodityId];
    const maxAllowed = Math.min(
      node.remainingReserve,
      Math.max(0, requestedUnits)
    );
    const rawExtracted = Number(
      (maxAllowed * Math.max(0.2, Math.min(1.5, equipmentEfficiency))).toFixed(4)
    );

    node.remainingReserve = Number(
      Math.max(0, node.remainingReserve - maxAllowed).toFixed(4)
    );
    node.totalExtractedRaw = Number(
      (node.totalExtractedRaw + rawExtracted).toFixed(4)
    );

    // Grade + refining yield convert raw extracted volume into refined output
    const effectiveYield = node.oreGrade * spec.refiningYield;
    const refinedUnits = Number((rawExtracted * effectiveYield).toFixed(4));

    const stockKey = `${node.commodityId}:${jurisdiction}`;
    const currentStock = this.refinedStock.get(stockKey) || 0;
    this.refinedStock.set(stockKey, Number((currentStock + refinedUnits).toFixed(4)));

    // Gross simulated value in QBC
    const grossQbcValue = refinedUnits * spec.baseQbcValue;

    // Simulated royalty share before player/local/global tax assessment
    const simulatedRoyaltyQbc = Number(
      (grossQbcValue * spec.baseRoyaltyRate).toFixed(4)
    );
    this.simulatedRoyaltyPoolQbc = Number(
      (this.simulatedRoyaltyPoolQbc + simulatedRoyaltyQbc).toFixed(4)
    );

    const taxableGrossQbc = Math.max(0, grossQbcValue - simulatedRoyaltyQbc);

    // Run through local/global tax engine (never triggers live bank/SARS remittance)
    const taxResult = this.taxAndFx
      ? this.taxAndFx.assessPlayerTax({
          playerId: actorId,
          jurisdiction,
          grossAmount: taxableGrossQbc,
          isVatApplicable: spec.vatApplicable,
          playerTaxRate
        })
      : {
          totalTax: 0,
          sarsShare: 0,
          playerNetAmount: taxableGrossQbc,
          sarsRemittanceExecuted: false
        };

    // Optional FX valuation readout in target quote currency
    const fxValuation =
      this.taxAndFx && quoteCurrency !== "QBC"
        ? this.taxAndFx.convertFx({
            amount: taxResult.playerNetAmount,
            fromCurr: "QBC",
            toCurr: quoteCurrency,
            netFlowBase: rawExtracted
          })
        : null;

    return {
      mode: this.nonSettlement ? "NON_SETTLEMENT_SIMULATION" : "LIVE_BRIDGE",
      settlementRemoved: this.settlementRemoved,
      nodeId: node.nodeId,
      hubId: node.hubId,
      commodityId: spec.id,
      commodityName: spec.name,
      rawExtracted,
      remainingReserve: node.remainingReserve,
      refinedUnits,
      totalRefinedStock: this.refinedStock.get(stockKey),
      grossQbcValue: Number(grossQbcValue.toFixed(4)),
      simulatedRoyaltyQbc,
      taxAssessment: taxResult,
      fxValuation,
      sarsRemittanceExecuted: false
    };
  }
}