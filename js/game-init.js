import * as THREE from "three";

const ZONE_SPAWNS = {
  default: {
    district: "Johannesburg CBD",
    fogColor: 0x0b1324,
    positions: {
      plaza: new THREE.Vector3(0, 1.7, 0),
      helipad: new THREE.Vector3(24, 14, -18),
      station: new THREE.Vector3(-16, 1.7, 12)
    },
    fallback: new THREE.Vector3(0, 1.7, 0)
  },
  sandton: {
    district: "Sandton",
    fogColor: 0x0c192e,
    positions: {
      concierge: new THREE.Vector3(10, 1.7, 5),
      skybridge: new THREE.Vector3(0, 18, -22),
      avenue: new THREE.Vector3(-12, 1.7, 18)
    },
    fallback: new THREE.Vector3(10, 1.7, 5)
  },
  durban: {
    district: "Durban",
    fogColor: 0x092233,
    positions: {
      promenade: new THREE.Vector3(0, 1.7, 25),
      pier: new THREE.Vector3(30, 2.2, 0),
      marina: new THREE.Vector3(-18, 1.7, -10)
    },
    fallback: new THREE.Vector3(0, 1.7, 25)
  }
};

export function parseLaunchSession(searchString = window.location.search) {
  const params = new URLSearchParams(searchString);
  const rawZone = (params.get("zone") || "default").trim().toLowerCase();
  const rawSpawn = (params.get("spawn") || "").trim().toLowerCase();
  const rawDevice = (params.get("device") || "").trim().toLowerCase();
  const rawCallsign = (params.get("callsign") || "").trim().slice(0, 24);

  const detectedDevice =
    ["mobile", "tablet", "tv", "desktop"].includes(rawDevice)
      ? rawDevice
      : navigator.maxTouchPoints > 0
      ? "mobile"
      : "desktop";

  return {
    sid: (params.get("sid") || "guest_session").trim(),
    src: (params.get("src") || "direct").trim(),
    zone: ZONE_SPAWNS[rawZone] ? rawZone : "default",
    spawn: rawSpawn || null,
    device: detectedDevice,
    callsign: rawCallsign || "Explorer"
  };
}

export function resolveSpawnPoint(session) {
  const zoneConfig = ZONE_SPAWNS[session.zone] || ZONE_SPAWNS.default;
  const spawnVec =
    (session.spawn && zoneConfig.positions[session.spawn]) || zoneConfig.fallback;

  return {
    district: zoneConfig.district,
    fogColor: zoneConfig.fogColor,
    position: spawnVec.clone()
  };
}

function createPlayerRig(session) {
  const rig = new THREE.Group();
  rig.name = `player_${session.sid}`;

  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.42, 1.0, 6, 12),
    new THREE.MeshStandardMaterial({
      color: session.device === "mobile" ? 0x38bdf8 : 0x22c55e,
      roughness: 0.4,
      metalness: 0.2
    })
  );
  body.position.y = 0.92;
  body.castShadow = true;
  rig.add(body);

  return rig;
}

export function initThreeGame(container = document.body) {
  const session = parseLaunchSession();
  const spawnInfo = resolveSpawnPoint(session);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(spawnInfo.fogColor);
  scene.fog = new THREE.FogExp2(spawnInfo.fogColor, 0.012);

  const camera = new THREE.PerspectiveCamera(
    session.device === "mobile" ? 72 : 65,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  );

  const renderer = new THREE.WebGLRenderer({
    antialias: session.device !== "mobile",
    powerPreference: session.device === "mobile" ? "low-power" : "high-performance"
  });
  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio || 1, session.device === "mobile" ? 1.5 : 2)
  );
  renderer.setSize(window.innerWidth, window.innerHeight);
  container.appendChild(renderer.domElement);

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.75);
  const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
  dirLight.position.set(15, 30, 20);
  scene.add(ambientLight, dirLight);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(400, 400),
    new THREE.MeshStandardMaterial({ color: 0x182438, roughness: 0.9 })
  );
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);

  const player = createPlayerRig(session);
  player.position.copy(spawnInfo.position);
  scene.add(player);

  // Place camera behind and slightly above the spawned player
  camera.position.copy(player.position).add(new THREE.Vector3(0, 2.2, 6));
  camera.lookAt(player.position.x, player.position.y + 1.2, player.position.z);

  function onResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }
  window.addEventListener("resize", onResize);

  let rafId = 0;
  function animate() {
    rafId = requestAnimationFrame(animate);
    renderer.render(scene, camera);
  }
  animate();

  return {
    session,
    spawnInfo,
    scene,
    camera,
    renderer,
    player,
    dispose() {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      renderer.domElement.remove();
    }
  };
}