// Browser verification utility for Québec World V6 v6.0.0-demo1.
// Call await window.runBrowserCheck() from the browser console after the page loads.
export async function runBrowserCheck({
  buildId = 'v6.0.0-demo1',
  canvasSelector = 'canvas',
  expectedEntity = 'K2026244798'
} = {}) {
  const canvas = document.querySelector(canvasSelector);

  const activeGl2 = canvas?.getContext('webgl2', { preserveDrawingBuffer: true }) ?? null;
  const activeGl1 = !activeGl2 && canvas
    ? (canvas.getContext('webgl', { preserveDrawingBuffer: true }) ?? canvas.getContext('experimental-webgl'))
    : null;
  const gl = activeGl2 || activeGl1;

  let debugRenderer = 'N/A';
  let debugVendor = 'N/A';
  if (gl) {
    debugRenderer = String(gl.getParameter(gl.RENDERER) || 'N/A');
    debugVendor = String(gl.getParameter(gl.VENDOR) || 'N/A');
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    if (debugInfo) {
      debugRenderer = String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || debugRenderer);
      debugVendor = String(gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL) || debugVendor);
    }
  }

  const bodyText = document.body?.innerText || '';
  const guardrails = {
    entityPresent: bodyText.includes(expectedEntity),
    operatingDemoPresent: bodyText.includes('operating_demo: true'),
    nonSettlementGuardPresent: bodyText.includes('DISABLED_NON_SETTLEMENT: true')
  };

  const failedResources = performance
    .getEntriesByType('resource')
    .filter((entry) => typeof entry.responseStatus === 'number' && entry.responseStatus >= 400)
    .map((entry) => ({ name: entry.name, status: entry.responseStatus }));

  const swControlled = Boolean(navigator.serviceWorker?.controller);
  const cacheNames = 'caches' in window ? await caches.keys().catch(() => []) : [];

  const report = {
    buildId,
    entity: expectedEntity,
    timestampSAST: `${new Date().toLocaleString('en-ZA', { timeZone: 'Africa/Johannesburg' })} SAST`,
    url: window.location.href,
    userAgent: navigator.userAgent,
    viewport: {
      width: window.innerWidth,
      height: window.innerHeight,
      devicePixelRatio: window.devicePixelRatio || 1,
      orientation: screen.orientation?.type || (window.innerWidth > window.innerHeight ? 'landscape' : 'portrait')
    },
    webgl: {
      canvasFound: Boolean(canvas),
      canvasSize: canvas ? `${canvas.width}x${canvas.height}` : '0x0',
      contextType: activeGl2 ? 'webgl2' : activeGl1 ? 'webgl1' : 'none',
      renderer: debugRenderer,
      vendor: debugVendor
    },
    runtime: {
      serviceWorkerControlled: swControlled,
      cacheStorageKeys: cacheNames,
      ...guardrails
    },
    failedResourceCount: failedResources.length,
    failedResources
  };

  console.table(report.viewport);
  console.table(report.webgl);
  console.table(report.runtime);

  if (failedResources.length > 0) {
    console.warn(`[${buildId}] Failed network resources:`, failedResources);
  }
  if (!guardrails.entityPresent || !guardrails.operatingDemoPresent || !guardrails.nonSettlementGuardPresent) {
    console.warn(`[${buildId}] Missing expected V6 entity or non-settlement demo markers on page.`);
  }

  return report;
}

window.runBrowserCheck = runBrowserCheck;/**
 * Returns available cloud server / hosting targets during client registration.
 * Tailored for web/GitHub access flows and mobile/iOS (iPhone) clients.
 */
export function getCloudServerOptions() {
  return [
    {
      id: "za-jhb-demo-01",
      label: "Africa South (Johannesburg) — Demo & Gateway Node",
      region: "ZA-JNB",
      transport: "HTTPS + WebSocket",
      deviceHint: "Recommended for South Africa • Low latency on iPhone & mobile data",
      recommendedForIos: true
    },
    {
      id: "eu-west-relay-01",
      label: "Europe West — Global Relay & GitHub Sync Node",
      region: "EU-WEST",
      transport: "HTTPS + WebSocket",
      deviceHint: "Good fallback for international GitHub / OAuth & iOS Safari sessions",
      recommendedForIos: true
    },
    {
      id: "us-east-edge-01",
      label: "US East — Edge Sandbox & Test Node",
      region: "US-EAST",
      transport: "HTTPS + WebSocket",
      deviceHint: "General global edge node for cross-region testing",
      recommendedForIos: false
    },
    {
      id: "local-lan-gateway",
      label: "Local Gateway (127.0.0.1:8787 / LAN) — Offline or Lab Test",
      region: "LOCAL-LAB",
      transport: "Local HTTP / WS",
      deviceHint: "For local workstation or lab testing only (not for remote iPhones)",
      recommendedForIos: false
    }
  ];
}

/**
 * Detects whether the client is on an iPhone / iOS device and picks a sensible default cloud server.
 *
 * @param {string} [userAgent]
 * @returns {{ isIos: boolean, devicePlatform: string, defaultServerId: string }}
 */
export function detectClientDeviceAndDefaultServer(userAgent) {
  const ua = String(
    userAgent || (typeof navigator !== "undefined" ? navigator.userAgent : "")
  );
  const isIos = /iPhone|iPad|iPod/i.test(ua);
  const isAndroid = /Android/i.test(ua);

  const devicePlatform = isIos
    ? "iOS (iPhone/iPad)"
    : isAndroid
    ? "Android"
    : "Desktop / Web";

  return {
    isIos,
    devicePlatform,
    defaultServerId: isIos ? "za-jhb-demo-01" : "za-jhb-demo-01"
  };
}

/**
 * Resolves the selected cloud server object and builds a clean registration record.
 *
 * @param {Object} input
 * @param {string} [input.githubHandle]
 * @param {string} [input.cloudServerId]
 * @param {string} [input.userAgent]
 * @param {boolean} [input.zeroPiiOnly=true]
 */
export function buildClientRegistrationServerSelection(input = {}) {
  const options = getCloudServerOptions();
  const detected = detectClientDeviceAndDefaultServer(input.userAgent);
  const chosenId = input.cloudServerId || detected.defaultServerId;
  const server = options.find((opt) => opt.id === chosenId) || options[0];

  const cleanHandle = String(input.githubHandle || "")
    .trim()
    .replace(/^@+/, "");

  return {
    githubHandle: cleanHandle || null,
    devicePlatform: detected.devicePlatform,
    isIos: detected.isIos,
    cloudServer: {
      id: server.id,
      label: server.label,
      region: server.region,
      transport: server.transport
    },
    sandboxAlias: input.zeroPiiOnly !== false ? "Learner-01" : null,
    operatingDemo: true,
    liveRelease: false,
    registeredAt: new Date().toISOString()
  };/**
 * Builds an organization's direct storage and report routing configuration
 * from a chosen cloud server or custom organization endpoint.
 *
 * @param {Object} input
 * @param {string} [input.organizationName="Quebec World V6 Organization"]
 * @param {string} [input.serverId="za-jhb-demo-01"]
 * @param {string} [input.customEndpointUrl] - Optional organization-hosted server base/report URL
 * @param {string} [input.storageMode="org_server_and_drive"] - "org_server_only" | "org_server_and_drive"
 * @param {boolean} [input.zeroPiiOnly=true]
 */
export function buildOrgServerRoutingConfig(input = {}) {
  const endpointMap = {
    "za-jhb-demo-01": {
      region: "ZA-JNB",
      defaultReportsUrl: "https://za-jhb-demo-01.quebecworld.org/api/v1/reports/generate",
      defaultRecordsUrl: "https://za-jhb-demo-01.quebecworld.org/api/v1/records/store"
    },
    "eu-west-relay-01": {
      region: "EU-WEST",
      defaultReportsUrl: "https://eu-west-relay-01.quebecworld.org/api/v1/reports/generate",
      defaultRecordsUrl: "https://eu-west-relay-01.quebecworld.org/api/v1/records/store"
    },
    "us-east-edge-01": {
      region: "US-EAST",
      defaultReportsUrl: "https://us-east-edge-01.quebecworld.org/api/v1/reports/generate",
      defaultRecordsUrl: "https://us-east-edge-01.quebecworld.org/api/v1/records/store"
    },
    "local-lan-gateway": {
      region: "LOCAL-LAB",
      defaultReportsUrl: "http://127.0.0.1:8787/api/v1/reports/generate",
      defaultRecordsUrl: "http://127.0.0.1:8787/api/v1/records/store"
    }
  };

  const serverId = input.serverId || "za-jhb-demo-01";
  const preset = endpointMap[serverId] || endpointMap["za-jhb-demo-01"];
  const customBase = String(input.customEndpointUrl || "").trim().replace(/\/+$/, "");

  const reportsEndpoint = customBase
    ? `${customBase}/api/v1/reports/generate`
    : preset.defaultReportsUrl;

  const recordsEndpoint = customBase
    ? `${customBase}/api/v1/records/store`
    : preset.defaultRecordsUrl;

  return {
    organizationName: String(input.organizationName || "Quebec World V6 Organization").trim(),
    serverId,
    region: preset.region,
    storageMode: input.storageMode || "org_server_and_drive",
    reportsEndpoint,
    recordsEndpoint,
    zeroPiiOnly: input.zeroPiiOnly !== false,
    operatingDemo: true,
    liveRelease: false,
    manualReviewRequired: true
  };
}

/**
 * Stores or syncs organization information, learner documents, player records,
 * or reports directly to the organization's configured server.
 *
 * @param {Object} routingConfig - Output from buildOrgServerRoutingConfig()
 * @param {Object} dataPacket - { kind: "report" | "records", title?: string, markdown?: string, records?: Array<Object>, orgInfo?: Object }
 * @param {Object} [options={}] - { authToken?: string, fetcher?: Function }
 */
export async function storeOnOrganizationServer(routingConfig, dataPacket = {}, options = {}) {
  const kind = dataPacket.kind === "records" ? "records" : "report";
  const targetUrl =
    kind === "records"
      ? routingConfig?.recordsEndpoint
      : routingConfig?.reportsEndpoint;

  const zeroPii = routingConfig?.zeroPiiOnly !== false;

  const sanitizeItem = (item) => {
    if (!item || typeof item !== "object") return item;
    const copy = { ...item };
    if (zeroPii) {
      delete copy.email;
      delete copy.realName;
      delete copy.phone;
      copy.sandboxAlias = copy.sandboxAlias || "Learner-01";
    }
    return copy;
  };

  const recordsList = Array.isArray(dataPacket.records)
    ? dataPacket.records.map(sanitizeItem)
    : [];

  const sanitizedOrgInfo = sanitizeItem(dataPacket.orgInfo || {});
  const timestamp = new Date().toISOString();

  const bodyPayload =
    kind === "records"
      ? {
          organization: routingConfig?.organizationName || "Quebec World V6 Organization",
          serverId: routingConfig?.serverId || null,
          region: routingConfig?.region || null,
          storageMode: routingConfig?.storageMode || "org_server_and_drive",
          zeroPiiOnly: zeroPii,
          operatingDemo: true,
          liveRelease: false,
          manualReviewRequired: true,
          storedAt: timestamp,
          organizationInfo: sanitizedOrgInfo,
          count: recordsList.length,
          learnerDocuments: recordsList.filter((r) => r.category === "learner"),
          playerRecords: recordsList.filter((r) => r.category === "player"),
          items: recordsList
        }
      : {
          title:
            dataPacket.title ||
            `${routingConfig?.organizationName || "Organization"} Report (${timestamp.slice(0, 10)})`,
          markdown:
            dataPacket.markdown ||
            [
              `# ${routingConfig?.organizationName || "Organization"} — Server Report`,
              `- Server: ${routingConfig?.serverId || "default"} (${routingConfig?.region || "N/A"})`,
              `- Storage Mode: ${routingConfig?.storageMode || "org_server_and_drive"}`,
              `- Recorded At: ${timestamp}`,
              `- Zero-PII Guardrail: ${zeroPii ? "Active (Learner-01)" : "Off"}`
            ].join("\n"),
          organization: routingConfig?.organizationName || "Quebec World V6 Organization",
          serverId: routingConfig?.serverId || null,
          region: routingConfig?.region || null,
          zeroPiiOnly: zeroPii,
          storedAt: timestamp,
          organizationInfo: sanitizedOrgInfo,
          recordsCount: recordsList.length
        };

  const httpFetch = options.fetcher || (typeof fetch === "function" ? fetch.bind(globalThis) : null);

  if (!targetUrl || !httpFetch) {
    return {
      ok: false,
      kind,
      serverId: routingConfig?.serverId || null,
      endpoint: targetUrl || null,
      storedAt: timestamp,
      error: "Organization server endpoint or fetch client unavailable"
    };
  }

  try {
    const headers = {
      "Content-Type": "application/json",
      Accept: "application/json"
    };
    if (options.authToken) {
      headers.Authorization = `Bearer ${options.authToken}`;
    }

    const response = await httpFetch(targetUrl, {
      method: "POST",
      headers,
      body: JSON.stringify(bodyPayload)
    });

    if (!response.ok) {
      throw new Error(`Server storage failed (${response.status}): ${response.statusText}`);
    }

    let responseData = null;
    try {
      responseData = await response.json();
    } catch (_) {
      responseData = null;
    }

    return {
      ok: true,
      kind,
      serverId: routingConfig?.serverId || null,
      region: routingConfig?.region || null,
      endpoint: targetUrl,
      storedAt: timestamp,
      count: recordsList.length,
      response: responseData
    };
  } catch (err) {
    return {
      ok: false,
      kind,
      serverId: routingConfig?.serverId || null,
      region: routingConfig?.region || null,
      endpoint: targetUrl,
      storedAt: timestamp,
      count: recordsList.length,
      error: err?.message || "Failed to store data on organization server"
    };
  }
}/**
 * Normalizes and validates a custom organization server URL (or base URL).
 * Returns a clean https/http origin + base path without trailing slashes, or null if empty/invalid.
 *
 * @param {string} rawUrl
 * @returns {{ url: string | null, valid: boolean, error: string | null }}
 */
export function normalizeCustomOrgServerUrl(rawUrl) {
  const trimmed = String(rawUrl || "").trim();
  if (!trimmed) {
    return { url: null, valid: true, error: null };
  }

  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withScheme);
    if (!["http:", "https:"].includes(parsed.protocol)) {
      return { url: null, valid: false, error: "Server URL must use http:// or https://" };
    }
    const cleanPath = parsed.pathname.replace(/\/+$/, "");
    return {
      url: `${parsed.origin}${cleanPath}`,
      valid: true,
      error: null
    };
  } catch (_) {
    return { url: null, valid: false, error: "Enter a valid server URL (e.g. https://org-server.example.org)" };
  }
}

/**
 * Renders a mobile-friendly cloud server selector (with iPhone/iOS guidance)
 * and a custom organization server URL field connected to buildOrgServerRoutingConfig().
 *
 * @param {HTMLElement} container
 * @param {Object} [options={}]
 * @param {Function} [options.onChange] - Called with { registration, orgRouting, customServerUrlValid }
 */
export function renderRegistrationCloudServerSelector(container, options = {}) {
  if (!container) return;

  const servers = getCloudServerOptions();
  const detected = detectClientDeviceAndDefaultServer(options.userAgent);

  const state = {
    serverId: options.initialServerId || detected.defaultServerId,
    organizationName: options.organizationName || "Quebec World V6 Organization",
    customEndpointUrl: options.initialCustomEndpointUrl || "",
    storageMode: options.storageMode || "org_server_and_drive"
  };

  container.innerHTML = `
    <div class="qw-cloud-server-box" style="font-family: system-ui, sans-serif; display: flex; flex-direction: column; gap: 10px; padding: 12px; border: 1px solid #cbd5e1; border-radius: 8px; background: #f8fafc;">
      <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;">
        <label for="qw-cloud-server-select" style="font-size: 13px; font-weight: 700; color: #0f172a;">
          Choose Cloud Server
        </label>
        <span class="qw-device-badge" style="font-size: 11px; padding: 2px 8px; border-radius: 999px; background: #e0f2fe; color: #0369a1; font-weight: 600;">
          ${escapeHtml(detected.devicePlatform)}
        </span>
      </div>

      <select
        id="qw-cloud-server-select"
        class="qw-cloud-server-select"
        style="width: 100%; padding: 10px; border: 1px solid #94a3b8; border-radius: 6px; background: #ffffff; font-size: 14px; color: #0f172a;"
      >
        ${servers
          .map(
            (srv) => `
          <option value="${escapeAttr(srv.id)}" ${srv.id === state.serverId ? "selected" : ""}>
            ${escapeHtml(srv.label)}
          </option>
        `
          )
          .join("")}
      </select>

      <div class="qw-server-hint" style="font-size: 12px; color: #475569; line-height: 1.4;"></div>

      <div style="display: flex; flex-direction: column; gap: 6px; padding-top: 4px; border-top: 1px solid #e2e8f0;">
        <label for="qw-custom-org-url" style="font-size: 12px; font-weight: 600; color: #0f172a;">
          Custom Organization Server URL (Optional)
        </label>
        <input
          id="qw-custom-org-url"
          type="url"
          inputmode="url"
          class="qw-custom-org-url"
          placeholder="https://your-org-server.example.org"
          value="${escapeAttr(state.customEndpointUrl)}"
          style="width: 100%; padding: 9px 10px; border: 1px solid #94a3b8; border-radius: 6px; background: #ffffff; font-size: 13px; color: #0f172a; box-sizing: border-box;"
        />
        <div class="qw-custom-url-feedback" style="font-size: 11px; color: #475569; line-height: 1.35;"></div>
      </div>

      ${
        detected.isIos
          ? `<div style="font-size: 11px; color: #0369a1; background: #eff6ff; padding: 8px 10px; border-radius: 6px;">
               iPhone tip: Use a hosted cloud server or an HTTPS organization server URL rather than localhost/LAN so Safari and QR login work on cellular or external networks.
             </div>`
          : ""
      }
    </div>
  `;

  const selectEl = container.querySelector(".qw-cloud-server-select");
  const customUrlInput = container.querySelector(".qw-custom-org-url");
  const hintEl = container.querySelector(".qw-server-hint");
  const feedbackEl = container.querySelector(".qw-custom-url-feedback");

  const syncSelection = () => {
    state.serverId = selectEl?.value || state.serverId;
    state.customEndpointUrl = customUrlInput?.value || "";

    const srv = servers.find((s) => s.id === state.serverId) || servers[0];
    const normalizedCustom = normalizeCustomOrgServerUrl(state.customEndpointUrl);

    if (hintEl) {
      hintEl.textContent = `Region: ${srv.region} • ${srv.transport} — ${srv.deviceHint}`;
    }

    const orgRouting = buildOrgServerRoutingConfig({
      organizationName: state.organizationName,
      serverId: state.serverId,
      customEndpointUrl: normalizedCustom.valid ? normalizedCustom.url : "",
      storageMode: state.storageMode,
      zeroPiiOnly: options.zeroPiiOnly !== false
    });

    const registration = buildClientRegistrationServerSelection({
      githubHandle: options.githubHandle,
      cloudServerId: state.serverId,
      userAgent: options.userAgent,
      zeroPiiOnly: options.zeroPiiOnly !== false
    });

    registration.customOrganizationServerUrl = normalizedCustom.valid ? normalizedCustom.url : null;
    registration.organizationRouting = orgRouting;

    if (feedbackEl) {
      if (!normalizedCustom.valid) {
        feedbackEl.style.color = "#b91c1c";
        feedbackEl.textContent = normalizedCustom.error;
      } else if (normalizedCustom.url) {
        feedbackEl.style.color = "#15803d";
        feedbackEl.textContent = `Direct org storage active: ${orgRouting.reportsEndpoint}`;
      } else {
        feedbackEl.style.color = "#475569";
        feedbackEl.textContent = `Using selected cloud node reports endpoint: ${orgRouting.reportsEndpoint}`;
      }
    }

    const payload = {
      registration,
      orgRouting,
      customServerUrlValid: normalizedCustom.valid
    };

    if (typeof options.onChange === "function") {
      options.onChange(payload);
    }

    return payload;
  };

  selectEl?.addEventListener("change", syncSelection);
  customUrlInput?.addEventListener("input", syncSelection);

  return syncSelection();// QUEBEC WORLD V6 — Manual Copy-and-Paste Multi-Device Hub (Smart TV, Cellphone, Laptop, Tablet, Gaming Console)
// Guardrails: operating_demo: true | live_release: false | manual_review_required: true
// Note: Non-settlement 5-star interior device provisioning across 54 Mars islands & 10-island network; zero PII.

export const SUPPORTED_INTERIOR_DEVICES = Object.freeze([
  Object.freeze({
    deviceType: "SMART_TV",
    label: "5-Star Smart TV Hub",
    inputProfile: "REMOTE_DPAD_HUB",
    streamingAppsSim: Object.freeze(["YouTube", "Spotify", "Apple Music", "SABC TV", "Netflix", "DStv"]),
    powerDrawKwSim: 0.18
  }),
  Object.freeze({
    deviceType: "CELLPHONE",
    label: "Founder Mobile OS Cellphone",
    inputProfile: "TOUCH_DUAL_THUMBSTICK",
    streamingAppsSim: Object.freeze(["YouTube", "Spotify", "Apple Music"]),
    powerDrawKwSim: 0.02
  }),
  Object.freeze({
    deviceType: "LAPTOP",
    label: "5-Star Workstation Laptop",
    inputProfile: "KEYBOARD_TRACKPAD",
    streamingAppsSim: Object.freeze(["YouTube", "Spotify", "Apple Music"]),
    powerDrawKwSim: 0.09
  }),
  Object.freeze({
    deviceType: "TABLET",
    label: "Learner & Architect Tablet",
    inputProfile: "MULTI_TOUCH_READONLY",
    streamingAppsSim: Object.freeze(["YouTube", "Spotify", "Apple Music", "SABC TV"]),
    powerDrawKwSim: 0.04
  }),
  Object.freeze({
    deviceType: "GAMING_CONSOLE",
    label: "3D Simulation Gaming Console",
    inputProfile: "GAMEPAD_DUAL_TOUCHPAD",
    streamingAppsSim: Object.freeze(["YouTube", "Spotify", "Netflix", "DStv"]),
    powerDrawKwSim: 0.22
  })
]);

export function createMultiDeviceConsoleHub({
  marsSeaArchipelago = null,
  af54Nicknames = null,
  fiveStarInteriors = null,
  THREE = null
} = {}) {
  const simMeta = {
    operating_demo: true,
    live_release: false,
    manual_review_required: true,
    readOnlyVault: true,
    readOnlyBaseScene: true,
    fin_res_v6_read_only: true,
    reserve_buffer_rule: "minReserveM3 + foundationReserveBufferM3",
    canGeneratePropulsionEnergy: false,
    piiIncluded: false
  };

  let activeDeviceType = "SMART_TV";
  let activeChannelSim = "YouTube";
  let activeIslandId = "AF-ISL-01";
  let deviceGroup = null;

  function resolveTargetIslands() {
    const seaSnap =
      marsSeaArchipelago && typeof marsSeaArchipelago.getSnapshot === "function"
        ? marsSeaArchipelago.getSnapshot()
        : null;
    const nickSnap =
      af54Nicknames && typeof af54Nicknames.getSnapshot === "function"
        ? af54Nicknames.getSnapshot()
        : null;

    const baseIslands = Array.isArray(seaSnap?.islands) ? seaSnap.islands : [];
    const nickMap = new Map(
      (Array.isArray(nickSnap?.nicknames) ? nickSnap.nicknames : []).map((n) => [
        n.islandId,
        n.originalNickname
      ])
    );

    if (baseIslands.length > 0) {
      return baseIslands.map((isl, idx) => {
        const code = String(idx + 1).padStart(2, "0");
        const id = isl.islandId || `AF-ISL-${code}`;
        return {
          islandId: id,
          originalNickname: nickMap.get(id) || `Sector Island ${code}`,
          x: Number(isl.x) || 0,
          y: Number(isl.y) || 0,
          z: Number(isl.z) || 0
        };
      });
    }

    return Array.from({ length: 54 }, (_, idx) => {
      const code = String(idx + 1).padStart(2, "0");
      const id = `AF-ISL-${code}`;
      return {
        islandId: id,
        originalNickname: nickMap.get(id) || `Sector Island ${code}`,
        x: 0,
        y: 0,
        z: 0
      };
    });
  }

  function buildIslandDeviceSuites() {
    const islands = resolveTargetIslands();
    const fSnap =
      fiveStarInteriors && typeof fiveStarInteriors.getSnapshot === "function"
        ? fiveStarInteriors.getSnapshot()
        : null;
    const totalFiveStarSuites = Number(fSnap?.interiorSuiteCount) || islands.length;

    const suites = islands.map((isl) => {
      const devices = SUPPORTED_INTERIOR_DEVICES.map((dev) => ({
        deviceId: `${dev.deviceType}-${isl.islandId}`,
        deviceType: dev.deviceType,
        label: dev.label,
        islandId: isl.islandId,
        originalNickname: isl.originalNickname,
        inputProfile: dev.inputProfile,
        poweredSim: true,
        readOnlyInventory: true,
        starRating: 5,
        activeMediaChannelSim:
          isl.islandId === activeIslandId && dev.deviceType === activeDeviceType
            ? activeChannelSim
            : dev.streamingAppsSim[0],
        powerDrawKwSim: dev.powerDrawKwSim,
        canGeneratePropulsionEnergy: false,
        piiIncluded: false
      }));

      return {
        islandId: isl.islandId,
        originalNickname: isl.originalNickname,
        starRating: 5,
        marsDesignIdentical: true,
        usesRealCountryNames: false,
        deviceCount: devices.length,
        devices,
        pos: { x: isl.x, y: isl.y, z: isl.z },
        canGeneratePropulsionEnergy: false,
        piiIncluded: false
      };
    });

    return { suites, linkedFiveStarSuiteCount: totalFiveStarSuites };
  }

  function selectActiveDevice({
    islandId = "AF-ISL-01",
    deviceType = "SMART_TV",
    mediaChannelSim = "YouTube"
  } = {}) {
    const cleanDevice = String(deviceType || "SMART_TV").toUpperCase();
    const matchedDev = SUPPORTED_INTERIOR_DEVICES.find((d) => d.deviceType === cleanDevice);
    if (!matchedDev) {
      return { ...simMeta, ok: false, reason: "UNSUPPORTED_DEVICE_TYPE", deviceType: cleanDevice };
    }

    activeIslandId = String(islandId || "AF-ISL-01").toUpperCase();
    activeDeviceType = matchedDev.deviceType;
    activeChannelSim = matchedDev.streamingAppsSim.includes(mediaChannelSim)
      ? mediaChannelSim
      : matchedDev.streamingAppsSim[0];

    return {
      ...simMeta,
      ok: true,
      activeIslandId,
      activeDeviceType,
      activeChannelSim,
      inputProfile: matchedDev.inputProfile
    };
  }

  function syncDevicesToScene(scene) {
    if (!scene || !THREE) return;
    if (deviceGroup) {
      scene.remove(deviceGroup);
    }

    deviceGroup = new THREE.Group();
    deviceGroup.name = "QW_MULTI_DEVICE_5STAR_HUB";

    const screenMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.55,
      roughness: 0.2
    });
    const consoleMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.35,
      metalness: 0.6
    });

    const islands = resolveTargetIslands();
    for (const isl of islands) {
      // Compact 5-star Smart TV + Gaming Console beacon inside each island dome
      const tvPanel = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.65, 0.08), screenMat);
      tvPanel.position.set(isl.x, isl.y + 1.35, isl.z - 0.6);
      tvPanel.name = `SMART_TV_${isl.islandId}`;
      deviceGroup.add(tvPanel);

      const consoleUnit = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.14, 0.35), consoleMat);
      consoleUnit.position.set(isl.x + 0.4, isl.y + 0.95, isl.z - 0.45);
      consoleUnit.name = `GAMING_CONSOLE_${isl.islandId}`;
      deviceGroup.add(consoleUnit);
    }

    scene.add(deviceGroup);
  }

  function getSnapshot() {
    const { suites, linkedFiveStarSuiteCount } = buildIslandDeviceSuites();
    const totalDevicesProvisioned = suites.reduce((sum, s) => sum + s.deviceCount, 0);
    const totalPowerDrawKwSim = Number(
      suites
        .reduce(
          (sum, s) => sum + s.devices.reduce((dSum, d) => dSum + d.powerDrawKwSim, 0),
          0
        )
        .toFixed(2)
    );

    return {
      ...simMeta,
      hubId: "QW-V6-MULTI-DEVICE-HUB-01",
      deviceCategories: SUPPORTED_INTERIOR_DEVICES.map((d) => d.deviceType),
      devicesPerIsland: SUPPORTED_INTERIOR_DEVICES.length,
      islandSuiteCount: suites.length,
      linkedFiveStarSuiteCount,
      totalDevicesProvisioned,
      totalPowerDrawKwSim,
      activeIslandId,
      activeDeviceType,
      activeChannelSim,
      jupiterLearnerFreeAccess: true,
      jupiterLearnerAccessFee: 0,
      usesRealCountryNames: false,
      readOnlyInventory: true,
      islandDeviceSuites: suites,
      canGeneratePropulsionEnergy: false,
      piiIncluded: false
    };
  }

  return {
    selectActiveDevice,
    syncDevicesToScene,
    getSnapshot
  };
}
}
}