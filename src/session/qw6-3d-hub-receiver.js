import { QW6_GUARDRAILS } from "../config/guardrails.js";
import { getDistrictByIdOrName } from "../config/districts.js";
import {
  QW6_VEHICLES,
  QW6_ROCKETS,
  QW6_MANUFACTURING_RECEIPT
} from "../config/fleet-and-space.js";

function safeDecodeJson(raw) {
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  try {
    return JSON.parse(trimmed);
  } catch (_) {}

  try {
    const normalized = trimmed.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
    const decoded = atob(padded);
    return JSON.parse(decoded);
  } catch (_) {
    return null;
  }
}

export function parseIncomingGatePass(locationObj = globalThis.location) {
  const href = locationObj?.href || "http://localhost/";
  const url = new URL(href);
  const params = url.searchParams;

  const rawHash = (url.hash || "").replace(/^#/, "");
  const hashParams = new URLSearchParams(
    rawHash.includes("=") ? rawHash : ""
  );

  const encodedPayload =
    params.get("qw6_qr") ||
    params.get("gate") ||
    hashParams.get("qw6") ||
    hashParams.get("qw6_qr") ||
    "";

  const parsedPayload = safeDecodeJson(encodedPayload);

  const landmarkInput =
    parsedPayload?.landmark ||
    parsedPayload?.district ||
    params.get("landmark") ||
    params.get("district") ||
    params.get("zone") ||
    hashParams.get("landmark") ||
    "LM-JOZI";

  const district = getDistrictByIdOrName(landmarkInput);

  const vehicleId =
    parsedPayload?.vehicleId ||
    parsedPayload?.vehicle ||
    params.get("vehicle") ||
    params.get("vehicleId") ||
    QW6_VEHICLES[0].id;

  const rocketId =
    parsedPayload?.rocketId ||
    parsedPayload?.rocket ||
    params.get("rocket") ||
    params.get("rocketId") ||
    QW6_ROCKETS[0].id;

  const receiptId =
    parsedPayload?.receiptId ||
    parsedPayload?.receipt ||
    params.get("receipt") ||
    params.get("receiptId") ||
    QW6_MANUFACTURING_RECEIPT.receiptId;

  const entity =
    parsedPayload?.entity ||
    params.get("entity") ||
    QW6_GUARDRAILS.entity;

  const release =
    parsedPayload?.release ||
    params.get("release") ||
    QW6_GUARDRAILS.release;

  const spawn =
    parsedPayload?.spawn &&
    typeof parsedPayload.spawn.x === "number" &&
    typeof parsedPayload.spawn.y === "number" &&
    typeof parsedPayload.spawn.z === "number"
      ? {
          x: parsedPayload.spawn.x,
          y: parsedPayload.spawn.y,
          z: parsedPayload.spawn.z
        }
      : { ...district.cameraSpawn };

  return Object.freeze({
    entity,
    release,
    operating_demo: QW6_GUARDRAILS.operating_demo,
    DISABLED_NON_SETTLEMENT: QW6_GUARDRAILS.DISABLED_NON_SETTLEMENT,
    verified:
      entity === QW6_GUARDRAILS.entity &&
      release === QW6_GUARDRAILS.release &&
      QW6_GUARDRAILS.operating_demo === true &&
      QW6_GUARDRAILS.DISABLED_NON_SETTLEMENT === true,
    districtId: district.id,
    districtName: district.name,
    districtSlug: district.slug,
    vehicleId,
    rocketId,
    receiptId,
    spawn,
    rawGate: encodedPayload || null,
    receivedAt: new Date().toISOString()
  });
}

export function initQw6HubReceiver(targetWindow = globalThis) {
  const session = parseIncomingGatePass(targetWindow.location);
  targetWindow.QW6_HUB_SESSION = session;

  if (typeof targetWindow.dispatchEvent === "function" && typeof CustomEvent === "function") {
    targetWindow.dispatchEvent(
      new CustomEvent("qw6:session-ready", { detail: session })
    );
  }

  return session;
}

if (typeof globalThis.window !== "undefined") {
  initQw6HubReceiver(globalThis.window);
}