export const ORDER_STATES = Object.freeze({
  ESCROW_HELD: "ESCROW_HELD",
  PREPARING: "PREPARING",
  IN_TRANSIT: "IN_TRANSIT",
  DELIVERED: "DELIVERED",
  CANCELLED: "CANCELLED"
});

export class QuebecBankCommerceEngine {
  constructor({ taxAndFxEngine, options = {} } = {}) {
    this.taxAndFx = taxAndFxEngine || null;
    this.nonSettlement = options.nonSettlement ?? true;
    this.settlementRemoved = options.settlementRemoved ?? true;

    this.balancesQbc = new Map(); // accountId -> QBC balance
    this.merchants = new Map();   // merchantId -> { id, name, kind: 'SUPPLIER' | 'STORE' | 'RESTAURANT', hubId, stock: Map }
    this.orders = new Map();      // orderId -> order record
    this._seq = 0;
  }

  setBalance(accountId, amountQbc) {
    this.balancesQbc.set(accountId, Number(Math.max(0, amountQbc).toFixed(4)));
  }

  getBalance(accountId) {
    return this.balancesQbc.get(accountId) || 0;
  }

  registerMerchant({ id, name, kind, hubId, initialStock = {} }) {
    const stock = new Map(Object.entries(initialStock));
    this.merchants.set(id, { id, name, kind, hubId, stock });
    return { id, name, kind, hubId };
  }

  restockMerchant(merchantId, sku, qty) {
    const merchant = this.merchants.get(merchantId);
    if (!merchant) throw new Error(`Merchant not found: ${merchantId}`);
    const next = Number(((merchant.stock.get(sku) || 0) + qty).toFixed(4));
    merchant.stock.set(sku, next);
    return next;
  }

  placeOrder({
    buyerId,
    merchantId,
    sku,
    qty = 1,
    unitPriceQbc,
    deliveryFeeQbc = 5,
    courierId = "NPC-COURIER-01",
    destination3D = { x: 0, y: 0, z: 0 },
    jurisdiction = "ZA",
    isVatApplicable = true,
    playerTaxRate = 0.15
  }) {
    const merchant = this.merchants.get(merchantId);
    if (!merchant) throw new Error(`Merchant not found: ${merchantId}`);

    const available = merchant.stock.get(sku) || 0;
    if (available < qty) {
      throw new Error(`Insufficient stock for ${sku} at ${merchantId} (${available} < ${qty})`);
    }

    const subtotalQbc = Number((qty * unitPriceQbc).toFixed(4));
    const taxAssessment = this.taxAndFx
      ? this.taxAndFx.assessPlayerTax({
          playerId: buyerId,
          jurisdiction,
          grossAmount: subtotalQbc,
          isVatApplicable,
          playerTaxRate
        })
      : {
          totalTax: 0,
          sarsShare: 0,
          playerNetAmount: subtotalQbc,
          sarsRemittanceExecuted: false
        };

    const totalChargeQbc = Number(
      (subtotalQbc + deliveryFeeQbc).toFixed(4)
    );
    const buyerBal = this.getBalance(buyerId);
    if (buyerBal < totalChargeQbc) {
      throw new Error(`Insufficient QBC balance for ${buyerId}: needs ${totalChargeQbc}, has ${buyerBal}`);
    }

    // Reserve stock and hold buyer funds in simulation escrow
    merchant.stock.set(sku, Number((available - qty).toFixed(4)));
    this.setBalance(buyerId, buyerBal - totalChargeQbc);

    this._seq += 1;
    const orderId = `QBC-ORD-${String(this._seq).padStart(6, "0")}`;

    const order = {
      orderId,
      mode: this.nonSettlement ? "NON_SETTLEMENT_SIMULATION" : "LIVE_BRIDGE",
      settlementRemoved: this.settlementRemoved,
      buyerId,
      merchantId,
      merchantKind: merchant.kind,
      hubId: merchant.hubId,
      sku,
      qty,
      subtotalQbc,
      deliveryFeeQbc,
      totalChargeQbc,
      merchantPayoutQbc: Number(Math.max(0, taxAssessment.playerNetAmount).toFixed(4)),
      taxAssessment,
      courierId,
      destination3D,
      progress: 0, // 0.0 -> 1.0
      status: ORDER_STATES.ESCROW_HELD,
      createdAtTick: Date.now(),
      sarsRemittanceExecuted: false
    };

    this.orders.set(orderId, order);
    return { ...order };
  }

  advanceDelivery(orderId, deltaProgress = 0.25) {
    const order = this.orders.get(orderId);
    if (!order) throw new Error(`Order not found: ${orderId}`);
    if (order.status === ORDER_STATES.DELIVERED || order.status === ORDER_STATES.CANCELLED) {
      return { ...order };
    }

    if (order.status === ORDER_STATES.ESCROW_HELD) {
      order.status = ORDER_STATES.PREPARING;
      return { ...order };
    }

    if (order.status === ORDER_STATES.PREPARING) {
      order.status = ORDER_STATES.IN_TRANSIT;
    }

    order.progress = Number(Math.min(1, order.progress + deltaProgress).toFixed(4));

    if (order.progress >= 1) {
      order.status = ORDER_STATES.DELIVERED;
      // Release simulated QBC to merchant and delivery courier
      this.setBalance(
        order.merchantId,
        this.getBalance(order.merchantId) + order.merchantPayoutQbc
      );
      this.setBalance(
        order.courierId,
        this.getBalance(order.courierId) + order.deliveryFeeQbc
      );
    }

    return { ...order };
  }

  cancelOrder(orderId) {
    const order = this.orders.get(orderId);
    if (!order) throw new Error(`Order not found: ${orderId}`);
    if (order.status === ORDER_STATES.DELIVERED) {
      throw new Error(`Cannot cancel already delivered order: ${orderId}`);
    }
    if (order.status !== ORDER_STATES.CANCELLED) {
      order.status = ORDER_STATES.CANCELLED;
      // Restore stock and refund buyer QBC hold
      const merchant = this.merchants.get(order.merchantId);
      if (merchant) {
        merchant.stock.set(
          order.sku,
          Number(((merchant.stock.get(order.sku) || 0) + order.qty).toFixed(4))
        );
      }
      this.setBalance(
        order.buyerId,
        this.getBalance(order.buyerId) + order.totalChargeQbc
      );
    }
    return { ...order };
  }
}