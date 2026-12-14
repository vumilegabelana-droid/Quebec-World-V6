/**
 * Quebec World V6 — Multi-Domain Air, Water & Sea Vehicle Prototype Builder
 * Extends the 4 V6 Forbes convertible iron prototypes (IronV6-Apex, IronV6-Cryo, IronV6-Solar, IronV6-Pulse)
 * into AIR, WATER, and SEA variants with unified V6 RPM, thermal hold (85%), and batch receipts.
 * Guardrails: operating_demo: true, live_release: false, manual_review_required: true, disabled_non_settlement: true.
 */
(() => {
  if (window.__QW_V6_MULTI_DOMAIN_VEHICLES__) return;
  window.__QW_V6_MULTI_DOMAIN_VEHICLES__ = true;

  const GUARDRAILS = {
    operatingDemo: true,
    liveRelease: false,
    manualReviewRequired: true,
    disabledNonSettlement: true,
  };

  const BASE_MODELS = {
    "IronV6-Apex": { receiptBase: "QW-V6-MFGR-R1-20261212-001", sku: "V6F-AIRFRAME-R1" },
    "IronV6-Cryo": { receiptBase: "QW-V6-MFGR-R2-20261212-002", sku: "V6F-AVIONICS-6DOF" },
    "IronV6-Solar": { receiptBase: "QW-V6-MFGR-R3-20261212-003", sku: "V6F-CEB-8MPA" },
    "IronV6-Pulse": { receiptBase: "QW-V6-MFGR-R4-20261212-004", sku: "V6F-AVIONICS-6DOF" },
  };

  const DOMAIN_SPECS = {
    AIR: {
      suffix: "AIR",
      label: "Air (STOL / Lift)",
      bayRef: "TST-HNG-03",
      canopyDefault: "SEALED_SIM_CANOPY",
      subsystem: "Folding STOL wing/lift pods + attitude/altitude telemetry",
    },
    WATER: {
      suffix: "WTR",
      label: "Water (Inland / River)",
      bayRef: "WATERFRONT-CHANNEL",
      canopyDefault: "OPEN_SIM_DECK",
      subsystem: "Shallow-draft hydro-skids + debris deflection & flow telemetry",
    },
    SEA: {
      suffix: "SEA",
      label: "Sea (Coastal / Marine)",
      bayRef: "TST-DOCK-04",
      canopyDefault: "WEATHER_SHIELD_SIM",
      subsystem: "Wave-damped marine hull + salinity/corrosion & dock power telemetry",
    },
  };

  const fleet = new Map();

  function createDomainVariant(baseModel = "IronV6-Apex", domain = "AIR", overrides = {}) {
    const baseKey = BASE_MODELS[baseModel] ? baseModel : "IronV6-Apex";
    const domKey = DOMAIN_SPECS[String(domain || "AIR").toUpperCase()]
      ? String(domain).toUpperCase()
      : "AIR";

    const base = BASE_MODELS[baseKey];
    const dom = DOMAIN_SPECS[domKey];
    const modelId = `${baseKey}-${dom.suffix}`;
    const thermalPct = Math.max(20, Math.min(100, Number(overrides.thermalPct ?? 68) || 68));
    const rpm = Math.max(800, Math.min(7500, Number(overrides.rpm ?? 3400) || 3400));

    const rig = {
      rigId: `${modelId}-${Date.now().toString(36).slice(-4).toUpperCase()}`,
      baseModel: baseKey,
      modelId,
      domain: domKey,
      domainLabel: dom.label,
      bayRef: overrides.bayRef || dom.bayRef,
      subsystem: dom.subsystem,
      seats: 2,
      roofState: overrides.roofState || dom.canopyDefault,
      rpm,
      thermalPct,
      thermalHoldCheck85Pct: thermalPct <= 85 ? "PASS_UNDER_85_PCT" : "HOLD_OVER_85_PCT",
      sku: base.sku,
      batchReceipt: base.receiptBase,
      createdAt: new Date().toISOString(),
      guardrails: { ...GUARDRAILS },
    };

    fleet.set(rig.rigId, rig);
    window.dispatchEvent(new CustomEvent("qw:multidomain-rig-created", { detail: rig }));
    return rig;
  }

  window.QW_V6_MULTI_DOMAIN_FLEET = {
    createVariant: createDomainVariant,
    getAll: () => Array.from(fleet.values()),
    domains: DOMAIN_SPECS,
    baseModels: BASE_MODELS,
    guardrails: GUARDRAILS,
  };
})();