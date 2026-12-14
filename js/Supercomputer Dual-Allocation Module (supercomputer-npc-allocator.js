import * as THREE from 'three';
import { NpcInfrastructureBuilder } from './npc-infra-builder.js';

export class SupercomputerNpcAllocator extends NpcInfrastructureBuilder {
  constructor({
    scene,
    npcs = [],
    onTaskEvent = null,
    buildRadius = 2.0,
    minExistingRatio = 0.5 // Keep at least 50% of NPCs available for existing buildings
  }) {
    super({ scene, npcs, onTaskEvent, buildRadius });
    this.minExistingRatio = Math.max(0, Math.min(0.9, minExistingRatio));
    this.existingBuildingTaskIds = new Set();
  }

  enqueueExistingBuildingTask(config) {
    const task = this.enqueueTask({
      ...config,
      zoneKind: 'existing_building',
      priority: config.priority ?? 10
    });
    this.existingBuildingTaskIds.add(task.taskId);
    return task;
  }

  enqueueNewLandTask(config) {
    return this.enqueueTask({
      ...config,
      zoneKind: 'new_land',
      priority: config.priority ?? 5
    });
  }

  _getReservedExistingQuota() {
    const neededForExisting = this.tasks
      .filter((t) => t.status !== 'completed' && t.zoneKind === 'existing_building')
      .reduce((sum, t) => sum + Math.max(0, t.requiredNpcs - t.assignedNpcIds.length), 0);
    const maxCap = Math.floor(this.npcs.length * this.minExistingRatio);
    return Math.min(neededForExisting, maxCap);
  }

  autoAllocate() {
    const reservedForExisting = this._getReservedExistingQuota();
    let existingAssignedThisPass = 0;

    // 1. Existing building tasks first (up to reserved quota)
    const existingTasks = this.tasks
      .filter((t) => t.status !== 'completed' && t.zoneKind === 'existing_building')
      .sort((a, b) => (b.priority || 0) - (a.priority || 0));

    for (const task of existingTasks) {
      while (task.assignedNpcIds.length < task.requiredNpcs && existingAssignedThisPass < reservedForExisting) {
        const npc = this._findBestIdleNpc(task);
        if (!npc) break;
        this._assignNpcToTask(npc, task);
        existingAssignedThisPass += 1;
      }
    }

    // 2. New land & other tasks using remaining idle NPCs
    const newLandTasks = this.tasks
      .filter((t) => t.status !== 'completed' && t.zoneKind !== 'existing_building')
      .sort((a, b) => (b.priority || 0) - (a.priority || 0));

    for (const task of newLandTasks) {
      while (task.assignedNpcIds.length < task.requiredNpcs) {
        const npc = this._findBestIdleNpc(task);
        if (!npc) break;
        this._assignNpcToTask(npc, task);
      }
    }

    // 3. If excess idle NPCs remain and existing tasks still need crew, fill remaining existing slots
    for (const task of existingTasks) {
      while (task.assignedNpcIds.length < task.requiredNpcs) {
        const npc = this._findBestIdleNpc(task);
        if (!npc) break;
        this._assignNpcToTask(npc, task);
      }
    }
  }

  _assignNpcToTask(npc, task) {
    npc.status = 'en_route';
    npc.currentTaskId = task.taskId;
    task.assignedNpcIds.push(npc.id);
    if (task.status === 'queued') task.status = 'in_progress';
    this._emit('NPC_AUTO_ALLOCATED', {
      taskId: task.taskId,
      taskType: task.taskType,
      zoneKind: task.zoneKind || 'new_land',
      npcId: npc.id,
      district: task.district
    });
  }
}