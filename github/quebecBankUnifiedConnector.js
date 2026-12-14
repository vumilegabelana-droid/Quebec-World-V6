import { QbcTaxAndFxEngine } from "./qbcTaxAndFxEngine.js";
import { QbcCommodityMiningEngine, COMMODITIES } from "./qbcCommodityMiningEngine.js";
import { QbcBindsAndSharesEngine } from "./qbcBindsAndSharesEngine.js";
import { QuebecBankCommerceEngine } from "./quebecBankCommerceEngine.js";

// Deterministic FNV-1a (32-bit) starting from genesis 811c9dc5
export function fnv1a32(input, seed = 0x811c9dc5) {
  let hash = seed >>> 0;
  const str = String(input);
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, "0");
}

export class QuebecBankUnifiedConnector {
  constructor(options = {}) {
    this.entityRef = options.entityRef || "K2026244798";
    this.buildTag = options.buildTag || "v6.0.0-demo1";
    this.nonSettlement = options.nonSettlement ?? true;
    this.settlementRemoved = options.settlementRemoved ?? true;

    this.taxAndFx = new QbcTaxAndFxEngine({
      nonSettlement: this.nonSettlement,
      settlementRemoved: this.settlementRemoved,
      ...options.taxAndFx
    });

    this.mining = new QbcCommodityMiningEngine(this.taxAndFx, {
      nonSettlement: this.nonSettlement,
      settlementRemoved: this.settlementRemoved
    });

    this.bindsAndShares = new QbcBindsAndSharesEngine({
      taxAndFxEngine: this.taxAndFx,
      miningEngine: this.mining,
      options: {
        nonSettlement: this.nonSettlement,
        settlementRemoved: this.settlementRemoved
      }
    });

    this.commerce = new QuebecBankCommerceEngine({
      taxAndFxEngine: this.taxAndFx,
      options: {
        nonSettlement: this.nonSettlement,
        settlementRemoved: this.settlementRemoved
      }
    });

    this.spatialSpawner = options.spatialSpawner || null;
    this.auditChain = [];
    this.lastHash = "811c9dc5";
    this._eventSeq = 0;
  }

  recordAuditEvent(eventType, payload) {
    this._eventSeq += 1;
    const entry = {
      seq: this._eventSeq,
      entityRef: this.entityRef,
      buildTag: this.buildTag,
      mode: this.nonSettlement ? "NON_SETTLEMENT_SIMULATION" : "LIVE_BRIDGE",
      settlementRemoved: this.settlementRemoved,
      eventType,
      prevHash: this.lastHash,
      payload,
      timestamp: new Date().toISOString()
    };
    const digestInput = JSON.stringify({
      seq: entry.seq,
      entityRef: entry.entityRef,
      eventType: entry.eventType,
      prevHash: entry.prevHash,
      payload: entry.payload
    });
    entry.hash = fnv1a32(digestInput, parseInt(this.lastHash, 16));
    this.lastHash = entry.hash;
    this.auditChain.push(entry);
    return entry;
  }

  // 1. Mine & refine 3D commodity -> credit supplier stock in QBC -> log audit
  mineAndSupplyMerchant({
    nodeId,
    supplierId,
    merchantId,
    sku,
    jurisdiction = "ZA",
    requestedUnits,
    equipmentEfficiency = 1.0,
    quoteCurrency = "ZAR",
    playerTaxRate = 0.15
  }) {
    const mineResult = this.mining.mineAndRefine({
      nodeId,
      actorId: supplierId,
      jurisdiction,
      requestedUnits,
      equipmentEfficiency,
      quoteCurrency,
      playerTaxRate
    });

    // Credit net QBC value to supplier and restock target store/restaurant/hub
    const currentSupplierBal = this.commerce.getBalance(supplierId);
    this.commerce.setBalance(
      supplierId,
      currentSupplierBal + mineResult.taxAssessment.playerNetAmount
    );

    const restockQty = Number(mineResult.refinedUnits.toFixed(4));
    const newStockLevel = this.commerce.restockMerchant(merchantId, sku, restockQty);

    this.syncSpatialScene();
    const audit = this.recordAuditEvent("MINE_AND_RESTOCK", {
      mineResult,
      supplierId,
      merchantId,
      sku,
      restockedUnits: restockQty,
      newStockLevel
    });

    return { mineResult, newStockLevel, audit };
  }

  // 2. Place live store or restaurant order with QBC escrow + local/global tax
  orderMerchandiseOrMeal(params) {
    const order = this.commerce.placeOrder(params);
    const audit = this.recordAuditEvent("ORDER_PLACED_ESCROW", order);
    return { order, audit };
  }

  // 3. Advance live 3D delivery progress -> settle on arrival -> log audit
  tickDelivery(orderId, deltaProgress = 0.25) {
    const order = this.commerce.advanceDelivery(orderId, deltaProgress);
    const audit = this.recordAuditEvent("DELIVERY_TICK", {
      orderId: order.orderId,
      status: order.status,
      progress: order.progress,
      courierId: order.courierId,
      merchantPayoutQbc: order.merchantPayoutQbc,
      deliveryFeeQbc: order.deliveryFeeQbc
    });
    return { order, audit };
  }

  // 4. Advance Binds & Shares cycle + sync 3D scene
  stepMarketCycle({ holderId, playerTaxRate = 0.15 } = {}) {
    const marketResult = this.bindsAndShares.stepCycle({ holderId, playerTaxRate });
    this.syncSpatialScene();
    const audit = this.recordAuditEvent("BINDS_SHARES_CYCLE", marketResult);
    return { marketResult, audit };
  }

  syncSpatialScene() {
    if (this.spatialSpawner && typeof this.spatialSpawner.syncFromEngines === "function") {
      this.spatialSpawner.syncFromEngines({
        miningEngine: this.mining,
        bindsAndSharesEngine: this.bindsAndShares
      });
    }
  }

  getQuebecBankSnapshot(accountIds = []) {
    const balances = {};
    for (const id of accountIds) {
      balances[id] = this.commerce.getBalance(id);
    }
    return {
      entityRef: this.entityRef,
      buildTag: this.buildTag,
      mode: this.nonSettlement ? "NON_SETTLEMENT_SIMULATION" : "LIVE_BRIDGE",
      settlementRemoved: this.settlementRemoved,
      sarsRemittanceExecuted: false,
      balances,
      taxAndFxBuckets: { ...this.taxAndFx.buckets },
      simulatedRoyaltyPoolQbc: this.mining.simulatedRoyaltyPoolQbc,
      auditHeadHash: this.lastHash,
      auditEventCount: this.auditChain.length,
      supportedCommodities: Object.keys(COMMODITIES)
    };
  }
}