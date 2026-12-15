import { QW6_DISTRICT_INDEX, getDistrictByIdOrName } from "../config/districts.js";
import {
  QW6_VEHICLES,
  QW6_ROCKETS,
  QW6_MANUFACTURING_RECEIPT
} from "../config/fleet-and-space.js";
import { initQw6HubReceiver } from "./qw6-3d-hub-receiver.js";

export function createThreeJsSessionBridge(options = {}) {
  const {
    camera = null,
    controls = null,
    onSessionApply = null,
    targetWindow = globalThis
  } = options;

  let activeCamera = camera;
  let activeControls = controls;

  function applySessionToScene(session) {
    if (!session) return null;

    const district =
      QW6_DISTRICT_INDEX[session.districtId] ||
      getDistrictByIdOrName(session.districtName);

    const vehicle =
      QW6_VEHICLES.find((v) => v.id === session.vehicleId) || QW6_VEHICLES[0];

    const rocket =
      QW6_ROCKETS.find((r) => r.id === session.rocketId) || QW6_ROCKETS[0];

    const receipt = {
      ...QW6_MANUFACTURING_RECEIPT,
      receiptId: session.receiptId || QW6_MANUFACTURING_RECEIPT.receiptId
    };

    const camPos = session.spawn || district.cameraSpawn;
    const lookTarget = {
      x: district.cameraSpawn?.lookAtX ?? district.position.x,
      y: district.cameraSpawn?.lookAtY ?? district.position.y,
      z: district.cameraSpawn?.lookAtZ ?? district.position.z
    };

    if (activeCamera?.position && typeof activeCamera.position.set === "function") {
      activeCamera.position.set(camPos.x, camPos.y, camPos.z);
      if (typeof activeCamera.lookAt === "function") {
        activeCamera.lookAt(lookTarget.x, lookTarget.y, lookTarget.z);
      }
    }

    if (activeControls?.target && typeof activeControls.target.set === "function") {
      activeControls.target.set(lookTarget.x, lookTarget.y, lookTarget.z);
      if (typeof activeControls.update === "function") {
        activeControls.update();
      }
    }

    const appliedState = Object.freeze({
      session,
      district,
      vehicle,
      rocket,
      receipt,
      lookTarget
    });

    targetWindow.QW6_ACTIVE_WORLD_FOCUS = appliedState;

    if (typeof onSessionApply === "function") {
      onSessionApply(appliedState);
    }

    return appliedState;
  }

  function setCameraAndControls(nextCamera, nextControls = activeControls) {
    activeCamera = nextCamera;
    activeControls = nextControls;
    const currentSession =
      targetWindow.QW6_HUB_SESSION || initQw6HubReceiver(targetWindow);
    return applySessionToScene(currentSession);
  }

  const handleSessionReady = (event) => {
    const incoming = event?.detail || targetWindow.QW6_HUB_SESSION;
    applySessionToScene(incoming);
  };

  if (typeof targetWindow.addEventListener === "function") {
    targetWindow.addEventListener("qw6:session-ready", handleSessionReady);
  }

  const initialSession =
    targetWindow.QW6_HUB_SESSION || initQw6HubReceiver(targetWindow);
  const initialFocus = applySessionToScene(initialSession);

  return {
    getFocus: () => targetWindow.QW6_ACTIVE_WORLD_FOCUS || initialFocus,
    applySessionToScene,
    setCameraAndControls,
    destroy: () => {
      if (typeof targetWindow.removeEventListener === "function") {
        targetWindow.removeEventListener("qw6:session-ready", handleSessionReady);
      }
    }
  };
}