import * as THREE from 'three';
import { SupercomputerNpcAllocator } from './supercomputer-npc-allocator.js';

export function createFounderNpcBridge({
  scene,
  npcs = [],
  onEvent,
  getGatewayUrl = () => 'http://127.0.0.1:8787',
  getToken = () => ''
}) {
  const allocator = new SupercomputerNpcAllocator({
    scene,
    npcs,
    buildRadius: 2.0,
    minExistingRatio: 0.5,
    onTaskEvent: async (type, data) => {
      const payload = {
        type,
        role: 'CEO',
        scope: 'operating-demo',
        at: new Date().toISOString(),
        ...data
      };

      if (typeof onEvent === 'function') {
        onEvent(payload);
      }

      const baseUrl = getGatewayUrl().trim().replace(/\/+$/, '');
      if (!baseUrl) return;

      const headers = { 'Content-Type': 'application/json' };
      const token = getToken().trim();
      if (token) headers.Authorization = `Bearer ${token}`;

      try {
        await fetch(`${baseUrl}/api/v1/world/events`, {
          method: 'POST',
          headers,
          body: JSON.stringify(payload)
        });
      } catch (_) {}
    }
  });

  allocator.enqueueExistingBuildingTask({
    taskId: 'existing-hq-fitout-01',
    taskType: 'fitout',
    district: 'Sandton',
    position: new THREE.Vector3(120, 0, -80),
    requiredNpcs: 6
  });

  allocator.enqueueNewLandTask({
    taskId: 'new-land-road-01',
    taskType: 'road',
    district: 'Johannesburg CBD',
    position: new THREE.Vector3(240, 0, 140),
    requiredNpcs: 8
  });

  allocator.enqueueNewLandTask({
    taskId: 'new-land-pad-01',
    taskType: 'infrastructure',
    district: 'Johannesburg CBD',
    position: new THREE.Vector3(280, 0, 170),
    requiredNpcs: 6
  });

  allocator.autoAllocate();

  return {
    allocator,
    step(dt) {
      if (typeof allocator.update === 'function') {
        allocator.update(dt);
      }
    },
    rebalance() {
      allocator.autoAllocate();
    }
  };
}