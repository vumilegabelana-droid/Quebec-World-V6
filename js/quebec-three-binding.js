import * as THREE from 'three';
import { QuebecWorldClient } from './quebec-world-client.js';

export function bindQuebecWorldScene(scene, gatewayUrl = 'http://localhost:8787') {
  const client = new QuebecWorldClient(gatewayUrl);
  const entitiesById = new Map();
  const animatedMachines = [];

  // Register any mesh tagged in userData: { deviceId, role: 'tv' | 'appliance' | 'machine' }
  scene.traverse((obj) => {
    const { deviceId, role } = obj.userData || {};
    if (!deviceId) return;
    entitiesById.set(deviceId, { mesh: obj, role: role || 'appliance' });
    if (role === 'machine') animatedMachines.push(obj);
  });

  function applyEntityUpdate(payload) {
    const entry = entitiesById.get(payload.deviceId);
    if (!entry) return;
    const state = payload.state || {};
    const mesh = entry.mesh;

    if (entry.role === 'tv') {
      const isOn = state.power !== 'off';
      mesh.traverse((child) => {
        if (child.isMesh && child.material && child.material.emissive) {
          child.material.emissive.setHex(isOn ? 0x2266ff : 0x000000);
          child.material.emissiveIntensity = isOn ? 0.85 : 0.0;
        }
      });
    }

    if (entry.role === 'appliance') {
      const isOn = state.power !== 'off';
      mesh.traverse((child) => {
        if (child.isLight) child.intensity = isOn ? 1.5 : 0.0;
        if (child.isMesh && child.material && child.material.emissive) {
          const hex = state.mode === 'eco_auto' ? 0x22aa66 : 0xffaa22;
          child.material.emissive.setHex(isOn ? hex : 0x000000);
          child.material.emissiveIntensity = isOn ? 0.5 : 0.0;
        }
      });
    }

    if (entry.role === 'machine') {
      mesh.userData.running = state.status === 'running';
      mesh.userData.progressPct = Number(state.progressPct || 0);
    }
  }

  client.on('*', (payload) => {
    if (payload.type === 'DEVICES_SNAPSHOT' && Array.isArray(payload.devices)) {
      for (const dev of payload.devices) {
        applyEntityUpdate({ deviceId: dev.id, state: dev.state });
      }
      return;
    }
    if (payload.deviceId) {
      applyEntityUpdate(payload);
    }
  });

  client.connect();

  // Call this inside your Three.js animation loop with delta seconds
  function updateScene(dt) {
    for (const machine of animatedMachines) {
      if (!machine.userData.running) continue;
      const rotor = machine.getObjectByName('rotor') || machine;
      rotor.rotation.y += dt * 2.5;
    }
  }

  return { client, updateScene };
}