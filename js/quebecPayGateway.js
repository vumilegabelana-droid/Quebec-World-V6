// Add this method inside class QuebecPayGateway in quebecPayGateway.js
placeSimulatedOrderWithGateway(orderParams = {}) {
  if (!this.connector || typeof this.connector.placeOrder !== "function") {
    throw new Error("Connector with placeOrder() is required.");
  }

  if (this.liveSettlementEnabled || !this.disabledNonSettlement || !this.settlementRemoved) {
    throw new Error("Live settlement is prohibited in Quebec World V6 demo.");
  }

  const orderResult = this.connector.placeOrder(orderParams);
  const totalAmountQbc =
    Number(orderParams.qty || 1) * Number(orderParams.unitPriceQbc || 0) +
    Number(orderParams.deliveryFeeQbc || 0);

  const gatewayRoute = this.routeSimulatedPayment({
    orderId: orderResult?.orderId || orderResult?.id || "SIM-ORDER",
    buyerId: orderParams.buyerId,
    merchantId: orderParams.merchantId,
    amountQbc: totalAmountQbc,
    currency: "QBC",
    channel: "IN_GAME_COMMERCE_TEST_ORDER"
  });

  return {
    orderResult,
    gatewayRoute
  };
}