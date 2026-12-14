import * as THREE from 'three';

export class NpcInfrastructureBuilder {
  constructor({ scene, npcs = [], onTaskEvent = null, buildRadius = 2.0 }) {
    this.scene = scene;
    this.npcs = npcs; // [{ id, mesh, status: 'idle'|'en_route'|'building', district, currentTaskId }]
    this.onTaskEvent = onTaskEvent;
    this.buildRadius = buildRadius;
    this.tasks = [];
    this.builtObjects = new Map();
  }

  enqueueTask({
    taskId,
    taskType = 'infrastructure', // 'road' | 'infrastructure'
    name = 'District Node',
    district = 'Johannesburg CBD',
    position = { x: 0, y: 0, z: 0 },
    size = { w: 4, h: 0.3, d: 4 },
    requiredNpcs = 2,
    buildRatePctPerSec = 15
  }) {
    const task = {
      taskId,
      taskType,
      name,
      district,
      position: new THREE.Vector3(position.x, position.y, position.z),
      size,
      requiredNpcs,
      buildRatePctPerSec,
      assignedNpcIds: [],
      progressPct: 0,
      status: 'queued'
    };
    this.tasks.push(task);
    this._emit('BUILD_TASK_QUEUED', task);
    return task;
  }

  autoAllocate() {
    for (const task of this.tasks) {
      if (task.status === 'completed') continue;
      while (task.assignedNpcIds.length < task.requiredNpcs) {
        const npc = this._findBestIdleNpc(task);
        if (!npc) break;
        npc.status = 'en_route';
        npc.currentTaskId = task.taskId;
        task.assignedNpcIds.push(npc.id);
        if (task.status === 'queued') task.status = 'in_progress';
        this._emit('NPC_ASSIGNED_TO_BUILD', {
          taskId: task.taskId,
          taskType: task.taskType,
          npcId: npc.id,
          district: task.district
        });
      }
    }
  }

  _findBestIdleNpc(task) {
    const idle = this.npcs.filter((n) => n.status === 'idle');
    if (!idle.length) return null;
    idle.sort((a, b) => {
      const aMatch = a.district === task.district ? 0 : 1;
      const bMatch = b.district === task.district ? 0 : 1;
      if (aMatch !== bMatch) return aMatch - bMatch;
      const da = a.mesh ? a.mesh.position.distanceTo(task.position) : Infinity;
      const db = b.mesh ? b.mesh.position.distanceTo(task.position) : Infinity;
      return da - db;
    });
    return idle[0];
  }

  update(dt = 0.016, moveSpeed = 5.0) {
    this.autoAllocate();

    for (const task of this.tasks) {
      if (task.status === 'completed') continue;

      let activeBuilders = 0;
      for (const npcId of task.assignedNpcIds) {
        const npc = this.npcs.find((n) => n.id === npcId);
        if (!npc || !npc.mesh) continue;

        const toTarget = new THREE.Vector3().subVectors(task.position, npc.mesh.position);
        toTarget.y = 0;
        const dist = toTarget.length();

        if (dist > this.buildRadius) {
          npc.status = 'en_route';
          toTarget.normalize();
          npc.mesh.position.addScaledVector(toTarget, moveSpeed * dt);
          npc.mesh.lookAt(task.position.x, npc.mesh.position.y, task.position.z);
        } else {
          npc.status = 'building';
          activeBuilders += 1;
        }
      }

      if (activeBuilders > 0) {
        const crewFactor = 1 + (activeBuilders - 1) * 0.4;
        task.progressPct = Math.min(100, task.progressPct + task.buildRatePctPerSec * crewFactor * dt);
        if (task.progressPct >= 100) {
          this._completeTask(task);
        }
      }
    }
  }

  _completeTask(task) {
    task.status = 'completed';
    for (const npcId of task.assignedNpcIds) {
      const npc = this.npcs.find((n) => n.id === npcId);
      if (npc) {
        npc.status = 'idle';
        npc.currentTaskId = null;
      }
    }

    const mesh = this._spawnBuiltMesh(task);
    this.builtObjects.set(task.taskId, mesh);

    this._emit(task.taskType === 'road' ? 'ROAD_SEGMENT_COMPLETED' : 'INFRASTRUCTURE_BUILT', {
      taskId: task.taskId,
      taskType: task.taskType,
      name: task.name,
      district: task.district,
      position: { x: task.position.x, y: task.position.y, z: task.position.z },
      progressPct: 100
    });
  }

  _spawnBuiltMesh(task) {
    const { w, h, d } = task.size;
    const geom = new THREE.BoxGeometry(w, h, d);
    const color = task.taskType === 'road' ? 0x2b303a : 0x4a6fa5;
    const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0.15 });
    const mesh = new THREE.Mesh(geom, mat);
    mesh.position.copy(task.position);
    mesh.name = `built_${task.taskId}`;
    this.scene.add(mesh);
    return mesh;
  }

  _emit(type, detail) {
    if (typeof this.onTaskEvent === 'function') {
      this.onTaskEvent({ type, ...detail, at: new Date().toISOString() });
    }
  }
}