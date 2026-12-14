import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import {
  GOVERNANCE_FLAGS,
  ZONES,
  VEHICLES_4,
  ROCKETS_4,
  getLaunchContext,
  TelemetryAuditEngine
} from "../telemetry/runtime-core.js";

const ctx = getLaunchContext();
const audit = new TelemetryAuditEngine();

const host = document.getElementById("canvas-host");
const scene = new THREE.Scene();
scene.background = new THREE.Color("#070b16");
scene.fog = new THREE.FogExp2("#070b16", 0.0038);

const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.2, 600);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
host.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI * 0.48;

scene.add(new THREE.AmbientLight("#94a3b8", 1.1));
const sun = new THREE.DirectionalLight("#ffffff", 1.6);
sun.position.set(45, 75, 40);
scene.add(sun);

// Base ocean & ground grid
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(420, 420),
  new THREE.MeshStandardMaterial({ color: "#0b172a", roughness: 0.85, metalness: 0.1 })
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.2;
scene.add(ground);

const grid = new THREE.GridHelper(360, 72, "#1e3a5f", "#112036");
scene.add(grid);

function addZoneBeacon(zone, colorHex) {
  const group = new THREE.Group();
  const zPos = zone.target;
  group.position.set(zPos[0], 0, zPos[2]);

  const pad = new THREE.Mesh(
    new THREE.CylinderGeometry(14, 15, 0.6, 24),
    new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.5, metalness: 0.3 })
  );
  pad.position.y = 0.3;
  group.add(pad);

  // Representative 3D landmarks per world hub
  if (zone.id === "jozi" || zone.id === "capetown" || zone.id === "durban") {
    for (let i = 0; i < 5; i++) {
      const h = 4 + ((i * 3) % 10);
      const bldg = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, h, 3.2),
        new THREE.MeshStandardMaterial({ color: "#1e293b", metalness: 0.4, roughness: 0.4 })
      );
      const angle = (i / 5) * Math.PI * 2;
      bldg.position.set(Math.cos(angle) * 7, h / 2 + 0.5, Math.sin(angle) * 7);
      group.add(bldg);
    }
  } else if (zone.id === "islands10") {
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const isl = new THREE.Mesh(
        new THREE.CylinderGeometry(2.4, 3.2, 1.2, 12),
        new THREE.MeshStandardMaterial({ color: "#10b981", roughness: 0.7 })
      );
      isl.position.set(Math.cos(a) * 18, 0.5, Math.sin(a) * 18);
      group.add(isl);
    }
  } else if (zone.id === "states54") {
    for (let i = 0; i < 54; i++) {
      const r = Math.floor(i / 9);
      const c = i % 9;
      const tile = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 0.8 + (i % 3) * 0.4, 2.2),
        new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? "#334155" : "#475569" })
      );
      tile.position.set((c - 4) * 3.2, 0.5, (r - 2.5) * 3.2);
      group.add(tile);
    }
  } else if (zone.id === "labhub") {
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(4.5, 1),
      new THREE.MeshStandardMaterial({ color: "#38bdf8", emissive: "#0284c7", emissiveIntensity: 0.4, wireframe: true })
    );
    core.position.y = 5.5;
    group.add(core);
  }
  scene.add(group);
}

ZONES.forEach((z) => addZoneBeacon(z, z.accent));

// 4 Vehicles in 3D
let activeVehicle = VEHICLES_4[0];
const vehicleMeshes = VEHICLES_4.map((v, idx) => {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 1.1, 4.0),
    new THREE.MeshStandardMaterial({ color: idx === 0 ? "#38bdf8" : "#e2e8f0", metalness: 0.5, roughness: 0.3 })
  );
  mesh.position.set(idx * 4 - 6, 0.9, 10);
  scene.add(mesh);
  return { data: v, mesh };
});

// 4 Rockets in 3D
let activeRocket = ROCKETS_4[0];
const rocketStates = ROCKETS_4.map((r, idx) => {
  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(1.1, 1.3, 8, 16),
    new THREE.MeshStandardMaterial({ color: "#f8fafc", metalness: 0.6, roughness: 0.25 })
  );
  body.position.y = 4;
  const nose = new THREE.Mesh(
    new THREE.ConeGeometry(1.1, 2.6, 16),
    new THREE.MeshStandardMaterial({ color: "#fb923c", metalness: 0.4, roughness: 0.3 })
  );
  nose.position.y = 9.3;
  group.add(body, nose);
  group.position.set(52 + idx * 4.5, 0.5, 14);
  scene.add(group);
  return { data: r, group, launched: false, vy: 0 };
});

// 3D Manufacturing Receipt totem in Lab Hub
const receiptTotem = new THREE.Mesh(
  new THREE.BoxGeometry(3.4, 4.8, 0.5),
  new THREE.MeshStandardMaterial({ color: "#0f172a", emissive: "#10b981", emissiveIntensity: 0.25, metalness: 0.5 })
);
receiptTotem.position.set(-85, 3, -64);
scene.add(receiptTotem);

let labCycles = 1;

function focusZone(zoneId) {
  const z = ZONES.find((item) => item.id === zoneId) || ZONES[0];
  camera.position.set(z.pos[0], z.pos[1], z.pos[2]);
  controls.target.set(z.target[0], z.target[1], z.target[2]);
  controls.update();

  document.querySelectorAll("#zone-bar button").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.zone === z.id);
  });
  audit.record("ZONE_FOCUS", `Zone=${z.id} QR=${ctx.qr}`);
  refreshHud();
}

function refreshHud() {
  document.getElementById("hud-entity").textContent = `${GOVERNANCE_FLAGS.ENTITY_NAME} (${GOVERNANCE_FLAGS.VERSION})`;
  document.getElementById("hud-telemetry").textContent =
    `QR: ${ctx.qr} · Transport: ${audit.transport} · WiFi: ${audit.wifiSignal} · ChainHead: ${audit.entries[audit.entries.length - 1]?.hash || "811c9dc5"}`;
  document.getElementById("governance-info").innerHTML =
    `Entity: ${GOVERNANCE_FLAGS.ENTITY_NAME} (Reg ${GOVERNANCE_FLAGS.REG_NUMBER} · CSD ${GOVERNANCE_FLAGS.CSD_NUMBER})<br/>` +
    `Flags: nonSettlement=${GOVERNANCE_FLAGS.DISABLED_NON_SETTLEMENT}, liveRelease=${GOVERNANCE_FLAGS.live_release}<br/>` +
    `BizDev: ${GOVERNANCE_FLAGS.BIZDEV_EMAIL}`;
}

// Build Zone Buttons
const zoneBar = document.getElementById("zone-bar");
ZONES.forEach((z) => {
  const b = document.createElement("button");
  b.type = "button";
  b.dataset.zone = z.id;
  b.textContent = z.label;
  b.addEventListener("click", () => focusZone(z.id));
  zoneBar.appendChild(b);
});

// Build Vehicle Buttons
const vehList = document.getElementById("vehicle-list");
VEHICLES_4.forEach((v) => {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = `${v.name} (${v.speed}u/s)`;
  if (v.id === activeVehicle.id) b.classList.add("selected");
  b.addEventListener("click", () => {
    activeVehicle = v;
    vehList.querySelectorAll("button").forEach((el) => el.classList.remove("selected"));
    b.classList.add("selected");
    audit.record("VEHICLE_SELECT", `${v.id}:${v.name}`);
    refreshHud();
  });
  vehList.appendChild(b);
});

// Build Rocket Buttons
const rktList = document.getElementById("rocket-list");
ROCKETS_4.forEach((r, i) => {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = `Launch ${r.name}`;
  if (r.id === activeRocket.id) b.classList.add("selected");
  b.addEventListener("click", () => {
    activeRocket = r;
    rktList.querySelectorAll("button").forEach((el) => el.classList.remove("selected"));
    b.classList.add("selected");
    rocketStates[i].launched = true;
    rocketStates[i].vy = 0.22;
    audit.record("ROCKET_LAUNCH_SIM", `${r.id}:${r.name} (Non-Settlement Sim)`);
    refreshHud();
  });
  rktList.appendChild(b);
});

document.getElementById("btn-lab-cycle").addEventListener("click", async () => {
  labCycles += 1;
  const entry = await audit.record("LAB_RESEARCH_CYCLE", `Cycle #${labCycles} completed`);
  document.getElementById("receipt-output").textContent =
    `Lab Cycle #${labCycles} logged · Hash ${entry.hash} · Mode: NON-SETTLEMENT`;
  refreshHud();
});

document.getElementById("btn-mint-receipt").addEventListener("click", async () => {
  const entry = await audit.record(
    "MFG_3D_RECEIPT_MINTED",
    `Vehicle=${activeVehicle.id}, Rocket=${activeRocket.id}, LabCycle=${labCycles}`
  );
  receiptTotem.rotation.y += Math.PI / 4;
  document.getElementById("receipt-output").innerHTML =
    `<strong>3D MFG RECEIPT (SIMULATION)</strong><br/>` +
    `Unit: ${activeVehicle.name} + ${activeRocket.name}<br/>` +
    `Lab Run: #${labCycles} · Audit Hash: ${entry.hash}<br/>` +
    `Settlement: NONE (operating_demo=true)`;
  refreshHud();
});

document.getElementById("btn-toggle-drawer").addEventListener("click", () => {
  const drawer = document.getElementById("drawer");
  drawer.style.display = drawer.style.display === "none" ? "block" : "none";
});

// Keyboard movement for active vehicle
const keys = new Set();
window.addEventListener("keydown", (e) => keys.add(e.key.toLowerCase()));
window.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

function animate() {
  requestAnimationFrame(animate);

  const vObj = vehicleMeshes.find((m) => m.data.id === activeVehicle.id);
  if (vObj) {
    const step = (activeVehicle.speed * 0.016);
    if (keys.has("w") || keys.has("arrowup")) vObj.mesh.position.z -= step;
    if (keys.has("s") || keys.has("arrowdown")) vObj.mesh.position.z += step;
    if (keys.has("a") || keys.has("arrowleft")) vObj.mesh.position.x -= step;
    if (keys.has("d") || keys.has("arrowright")) vObj.mesh.position.x += step;
  }

  rocketStates.forEach((rs) => {
    if (rs.launched) {
      rs.group.position.y += rs.vy;
      rs.vy = Math.min(rs.vy * 1.015, 1.4);
      if (rs.group.position.y > 140) {
        rs.launched = false;
        rs.group.position.y = 0.5;
        rs.vy = 0;
      }
    }
  });

  controls.update();
  renderer.render(scene, camera);
}

focusZone(ctx.zone);
animate();