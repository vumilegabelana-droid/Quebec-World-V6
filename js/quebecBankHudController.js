// Inside QuebecBankHudController constructor(connector, options = {})
this.quebecPay = options.quebecPay || null;

// Inside _bindEvents() -> #qbc-btn-place-order listener
const placeOrderBtn = document.getElementById("qbc-btn-place-order");
if (placeOrderBtn) {
  placeOrderBtn.addEventListener("click", () => {
    try {
      const cfg = this.testOrderConfig;
      if (this.quebecPay && typeof this.quebecPay.placeSimulatedOrderWithGateway === "function") {
        const { orderResult, gatewayRoute } = this.quebecPay.placeSimulatedOrderWithGateway(cfg);
        const oid = orderResult?.orderId || orderResult?.id || "ORDER";
        this._setStatus(
          `Order ${oid} placed & routed via ${gatewayRoute.txRef} (${gatewayRoute.amountQbc.toFixed(2)} QBC • Non-Settlement)`
        );
      } else {
        const order = this.connector.placeOrder(cfg);
        const oid = order?.orderId || order?.id || "ORDER";
        this._setStatus(`Placed test order ${oid} for ${cfg.buyerId} (${cfg.sku} x${cfg.qty}).`);
      }
      this.render();
    } catch (err) {
      this._setStatus(`Order error: ${err.message}`);
    }
  });
}