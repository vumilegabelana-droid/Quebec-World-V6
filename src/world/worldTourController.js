import * as THREE from 'three';

const PUBLIC_STOPS = [
  { title: 'Welcome Plaza', summary: 'Public welcome area and visitor services.', zone: 'plaza', position: [0, 90, 150], target: [0, 0, 0] },
  { title: 'Sector Alpha', summary: 'Heavy fabrication and forging overview.', zone: 'alpha', position: [-1500, 700, -1250], target: [-1600, 0, -1600] },
  { title: 'Sector Beta', summary: 'Scaled pilot assembly and production overview.', zone: 'beta', position: [1500, 700, -1250], target: [1600, 0, -1600] },
  { title: 'Sector Gamma', summary: 'Prototyping and outdoor testing overview.', zone: 'gamma', position: [-1500, 700, 1250], target: [-1600, 0, 1600] },
  { title: 'Sector Delta', summary: 'Logistics, materials, and courier overview.', zone: 'delta', position: [1500, 700, 1250], target: [1600, 0, 1600] }
];

const PRIVATE_STOPS = [
  ...PUBLIC_STOPS,
  { title: 'Governance Operations', summary: 'Simulated private governance overview. No authentication or live operations are connected.', zone: 'plaza', position: [0, 80, 110], target: [0, 0, 5] }
];

export class WorldTourController {
  constructor({ camera, controls, onStopChange, transitionSeconds = 2.2 }) {
    this.camera = camera;
    this.controls = controls;
    this.onStopChange = onStopChange;
    this.transitionSeconds = transitionSeconds;
    this.scope = 'public';
    this.fullWorldScale = true;
    this.active = false;
    this.autoPlay = false;
    this.index = 0;
    this.elapsed = 0;
    this.fromPosition = new THREE.Vector3();
    this.fromTarget = new THREE.Vector3();
    this.toPosition = new THREE.Vector3();
    this.toTarget = new THREE.Vector3();
    this._stops = this._getStops();
  }

  _getStops() {
    return this.scope === 'private' ? PRIVATE_STOPS : PUBLIC_STOPS;
  }

  _scalePosition(values) {
    const scale = this.fullWorldScale ? 1 : 50 / 5120;
    return new THREE.Vector3(values[0] * scale, values[1] * scale, values[2] * scale);
  }

  _notify() {
    if (!this.onStopChange) return;
    this.onStopChange({
      active: this.active,
      autoPlay: this.autoPlay,
      scope: this.scope,
      index: this.index,
      total: this._stops.length,
      stop: this._stops[this.index] || null
    });
  }

  _moveToCurrentStop() {
    const stop = this._stops[this.index];
    if (!stop) return;
    this.fromPosition.copy(this.camera.position);
    this.fromTarget.copy(this.controls.target);
    this.toPosition.copy(this._scalePosition(stop.position));
    this.toTarget.copy(this._scalePosition(stop.target));
    this.elapsed = 0;
    this.active = true;
    this._notify();
  }

  setScope(scope) {
    this.scope = scope === 'private' ? 'private' : 'public';
    this._stops = this._getStops();
    this.index = Math.min(this.index, this._stops.length - 1);
    if (this.active) this._moveToCurrentStop();
    else this._notify();
  }

  setFullWorldScale(enabled) {
    this.fullWorldScale = Boolean(enabled);
    if (this.active) this._moveToCurrentStop();
  }

  startTour(index = 0, autoPlay = false) {
    this.index = Math.max(0, Math.min(Number(index) || 0, this._stops.length - 1));
    this.autoPlay = Boolean(autoPlay);
    this._moveToCurrentStop();
  }

  prevStop() {
    this.index = (this.index - 1 + this._stops.length) % this._stops.length;
    this._moveToCurrentStop();
  }

  nextStop() {
    this.index = (this.index + 1) % this._stops.length;
    this._moveToCurrentStop();
  }

  toggleAutoPlay() {
    if (!this.active) this.startTour(this.index, true);
    else {
      this.autoPlay = !this.autoPlay;
      this._notify();
    }
  }

  stopTour() {
    this.active = false;
    this.autoPlay = false;
    this._notify();
  }

  update(delta) {
    if (!this.active) return;
    this.elapsed += Math.max(0, delta);
    const t = Math.min(this.elapsed / this.transitionSeconds, 1);
    const eased = t * t * (3 - 2 * t);
    this.camera.position.lerpVectors(this.fromPosition, this.toPosition, eased);
    this.controls.target.lerpVectors(this.fromTarget, this.toTarget, eased);
    this.controls.update();
    if (t >= 1 && this.autoPlay) this.nextStop();
  }
}
