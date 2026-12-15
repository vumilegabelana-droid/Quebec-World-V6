import * as THREE from "three";
import { createThreeJsSessionBridge } from "../session/qw6-threejs-session-bridge.js";
import { createTerrainAndLandmarks } from "./terrain-islands.js";
import { createVehiclesRig } from "./vehicles-rig.js";
import { createRocketsRig } from "./rockets-rig.js";

export function initQw6WorldScene(container, options = {}) {
  if (!container) {
    throw new Error("initQw6WorldScene requires a DOM container element.");
  }

  const width = Math.max(1, container.clientWidth || window.innerWidth || 800);
  const height = Math.max(1, container.clientHeight || window.innerHeight || 600);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b1020);
  scene.fog = new THREE.FogExp2(0x0b1020, 0.0085);

  const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 400);
  camera.position.set(-46, 20, -4);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: "default"
  });
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  container.innerHTML = "";
  container.appendChild(renderer.domElement);

  const ambientLight = new THREE.AmbientLight(0xcbd5e1, 0.75);
  scene.add(ambientLight);

  const dirLight = new THREE.DirectionalLight(0xfffbeb, 1.35);
  dirLight.position.set(35, 55, 28);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.width = 1024;
  dirLight.shadow.mapSize.height = 1024;
  scene.add(dirLight);

  const terrainRig = createTerrainAndLandmarks(scene, options.extraBuildings || []);
  const vehiclesRig = createVehiclesRig(scene, {
    resolveHorizontalCollision: terrainRig.resolveHorizontalCollision
  });
  const rocketsRig = createRocketsRig(scene);

  let isPaused = false;
  let rafId = null;
  let lastTimeMs = performance.now();

  const bridge = createThreeJsSessionBridge({
    camera,
    onSessionApply: (focusState) => {
      if (focusState?.district?.fogHex) {
        const fogColor = new THREE.Color(focusState.district.fogHex);
        scene.background = fogColor;
        if (scene.fog && scene.fog.color) {
          scene.fog.color.copy(fogColor);
        }
      }
      vehiclesRig.setFocusedVehicle(focusState?.vehicle?.id || null);
      rocketsRig.setFocusedRocket(focusState?.rocket?.id || null);

      if (typeof options.onFocusChange === "function") {
        options.onFocusChange(focusState);
      }
    }
  });

  function setPaused(nextPaused) {
    isPaused = Boolean(nextPaused);
    vehiclesRig.setPaused(isPaused);
    rocketsRig.setPaused(isPaused);
    if (!isPaused) {
      lastTimeMs = performance.now();
    }
  }

  function handleVisibilityChange() {
    setPaused(document.hidden);
  }

  function handleResize() {
    const nextW = Math.max(1, container.clientWidth || window.innerWidth || 800);
    const nextH = Math.max(1, container.clientHeight || window.innerHeight || 600);
    camera.aspect = nextW / nextH;
    camera.updateProjectionMatrix();
    renderer.setSize(nextW, nextH);
  }

  document.addEventListener("visibilitychange", handleVisibilityChange);
  window.addEventListener("resize", handleResize);

  function animate(nowMs = performance.now()) {
    rafId = window.requestAnimationFrame(animate);
    const dtSeconds = Math.min((nowMs - lastTimeMs) / 1000, 0.1);
    lastTimeMs = nowMs;

    if (!isPaused) {
      vehiclesRig.update(dtSeconds);
      rocketsRig.update(dtSeconds);
    }

    renderer.render(scene, camera);
  }

  animate(lastTimeMs);

  return {
    scene,
    camera,
    renderer,
    bridge,
    terrainRig,
    vehiclesRig,
    rocketsRig,
    setPaused,
    destroy: () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("resize", handleResize);
      bridge.destroy();
      renderer.dispose();
    }
  };
}