import * as THREE from 'three';
import { QuebecWorldClient } from './quebec-world-client.js';

export class QuebecSupercomputer3D {
  constructor({
    scene,
    camera,
    controls = null,
    coreObject,
    coreId = 'tech-quantum-core-01',
    gatewayUrl = 'http://localhost:8787',
    district = 'Sandton'
  }) {
    this.scene = scene;
    this.camera = camera;
    this.controls = controls;
    this.coreObject = coreObject;
    this.coreId = coreId;
    this.district = district;
    this.client = new QuebecWorldClient(gatewayUrl);

    this.state = {
      power: 'on',
      overclock: false,
      computeLoadPct: 45,
      thermalTempC: 38,
      powerDrawKw: 420,
      unlocksTier: 'Tier 4'
    };

    this._cameraGoal = null;
    this._bindGateway();
  }

  _bindGateway() {
    this.client.on(this.coreId, (payload) => {
      if (payload.state) {
        this.state = { ...this.state, ...payload.state };
        this.updateVisuals(0);
      }
    });
    this.client.connect();
  }

  async syncState(extra = {}) {
    this.state = { ...this.state, ...extra };
    this.updateVisuals(0);
    return this.client.sendEvent({
      type: 'SUPERCOMPUTER_STATE_UPDATED',
      deviceId: this.coreId,
      category: 'future_tech',
      subCategory: 'supercomputer_grid',
      districts: [this.district],
      state: { ...this.state },
      metrics: {
        powerDrawKw: this.state.powerDrawKw,
        thermalTempC: this.state.thermalTempC,
        computeLoadPct: this.state.computeLoadPct
      }
    });
  }

  async setOverclock(enabled) {
    const isOn = Boolean(enabled);
    const load = isOn ? Math.min(100, this.state.computeLoadPct + 30) : Math.max(25, this.state.computeLoadPct - 25);
    const temp = isOn ? Math.min(88, this.state.thermalTempC + 18) : Math.max(32, this.state.thermalTempC - 14);
    const kw = isOn ? 640 : 420;
    return this.syncState({ overclock: isOn, computeLoadPct: load, thermalTempC: temp, powerDrawKw: kw });
  }

  async allocateCompute(targetDistrict, loadPct = 75) {
    const clampedLoad = Math.max(10, Math.min(100, Number(loadPct) || 50));
    this.district = targetDistrict || this.district;
    await this.syncState({ computeLoadPct: clampedLoad });
    return this.client.sendEvent({
      type: 'COMPUTE_ALLOCATED',
      deviceId: this.coreId,
      district: this.district,
      computeLoadPct: clampedLoad,
      state: { allocatedDistrict: this.district, computeLoadPct: clampedLoad }
    });
  }

  async dispatchToDevice(deviceId, statePatch = {}, district = this.district) {
    return this.client.sendEvent({
      type: 'APPLIANCE_COMMAND',
      deviceId,
      district,
      state: statePatch
    });
  }

  async broadcastSmartTv(channel = 'QUEBEC_NEWS', power = 'on', volume = 40, deviceId = 'dev-smart-tv-01') {
    return this.dispatchToDevice(deviceId, { power, channel, volume, source: 'supercomputer_feed' });
  }

  async triggerMachineCycle(machineId, recipeId, progressPct = 100, district = 'Glendale') {
    return this.client.sendEvent({
      type: 'MACHINE_CYCLE_UPDATED',
      deviceId: machineId,
      category: 'machine',
      district,
      state: {
        status: progressPct >= 100 ? 'completed' : 'running',
        recipeId,
        progressPct
      }
    });
  }

  focusCameraOnCore(offset = new THREE.Vector3(6, 4, 8)) {
    if (!this.coreObject || !this.camera) return;
    const target = new THREE.Vector3();
    this.coreObject.getWorldPosition(target);
    this._cameraGoal = {
      position: target.clone().add(offset),
      target
    };
  }

  updateVisuals(dt = 0.016) {
    if (this.coreObject) {
      const fan = this.coreObject.getObjectByName('cooling_fan') || this.coreObject;
      const speedMult = this.state.power === 'off' ? 0 : this.state.overclock ? 6.5 : 2.2;
      fan.rotation.y += dt * speedMult;

      const hot = this.state.overclock || this.state.thermalTempC >= 65;
      this.coreObject.traverse((child) => {
        if (child.isMesh && child.material && child.material.emissive) {
          if (this.state.power === 'off') {
            child.material.emissive.setHex(0x000000);
            child.material.emissiveIntensity = 0;
          } else {
            child.material.emissive.setHex(hot ? 0xff5522 : 0x00ddff);
            child.material.emissiveIntensity = this.state.overclock ? 1.1 : 0.65;
          }
        }
      });
    }

    if (this._cameraGoal && this.camera) {
      const alpha = Math.min(1, dt * 5);
      this.camera.position.lerp(this._cameraGoal.position, alpha);
      if (this.controls?.target) {
        this.controls.target.lerp(this._cameraGoal.target, alpha);
        this.controls.update();
      } else {
        this.camera.lookAt(this._cameraGoal.target);
      }
      if (this.camera.position.distanceTo(this._cameraGoal.position) < 0.05) {
        this._cameraGoal = null;
      }
    }
  }

  async exportSessionReport(title) {
    return this.client.generateReport(
      title || `Quebec World V6 - Supercomputer Report (${new Date().toISOString().slice(0, 10)})`
    );
  }
}