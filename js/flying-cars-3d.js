import * as THREE from 'three';

export class FlyingTrafficSystem {
  constructor(scene, count = 12) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.group.name = 'quebec_flying_cars';
    this.scene.add(this.group);
    this.vehicles = [];

    for (let i = 0; i < count; i++) {
      this.vehicles.push(this._createVehicle(i, count));
    }
  }

  _createVehicle(index, total) {
    const root = new THREE.Group();
    const hullMat = new THREE.MeshStandardMaterial({
      color: index % 3 === 0 ? 0xd4af37 : index % 3 === 1 ? 0x1e293b : 0xe2e8f0,
      metalness: 0.6,
      roughness: 0.3
    });
    const glowMat = new THREE.MeshStandardMaterial({
      color: 0x00e5ff,
      emissive: 0x00e5ff,
      emissiveIntensity: 1.2
    });

    const body = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.45, 2.8), hullMat);
    body.castShadow = true;
    root.add(body);

    const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.32, 1.3), glowMat);
    canopy.position.set(0, 0.32, 0.2);
    root.add(canopy);

    const thruster = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.4, 12), glowMat);
    thruster.rotation.x = Math.PI / 2;
    thruster.position.set(0, 0, -1.55);
    root.add(thruster);

    this.group.add(root);

    const laneTier = index % 3;
    return {
      mesh: root,
      radiusX: 28 + laneTier * 14 + (index % 4) * 4,
      radiusZ: 24 + laneTier * 12 + (index % 3) * 5,
      altitude: 18 + laneTier * 14,
      speed: (0.18 + (index % 5) * 0.04) * (index % 2 === 0 ? 1 : -1),
      angle: (index / total) * Math.PI * 2
    };
  }

  update(dt = 0.016) {
    for (const v of this.vehicles) {
      v.angle += v.speed * dt;
      const nextAngle = v.angle + Math.sign(v.speed || 1) * 0.05;

      const x = Math.cos(v.angle) * v.radiusX;
      const z = Math.sin(v.angle) * v.radiusZ;
      const nx = Math.cos(nextAngle) * v.radiusX;
      const nz = Math.sin(nextAngle) * v.radiusZ;

      v.mesh.position.set(x, v.altitude + Math.sin(v.angle * 3) * 0.6, z);
      v.mesh.lookAt(nx, v.altitude, nz);
      v.mesh.rotation.z = -Math.sign(v.speed || 1) * 0.18;
    }
  }import * as THREE from 'three';

export class FlyingTrafficSystem {
  constructor(scene, {
    count = 12,
    camera = null,
    controls = null,
    onTrafficEvent = null,
    pads = []
  } = {}) {
    this.scene = scene;
    this.camera = camera;
    this.controls = controls;
    this.onTrafficEvent = onTrafficEvent;

    this.group = new THREE.Group();
    this.group.name = 'quebec_flying_cars';
    this.scene.add(this.group);

    this.padsGroup = new THREE.Group();
    this.padsGroup.name = 'quebec_sky_pads';
    this.scene.add(this.padsGroup);

    this.vehicles = [];
    this.pads = [];
    this.selectedVehicle = null;
    this.followTarget = null;

    for (let i = 0; i < count; i++) {
      this.vehicles.push(this._createVehicle(i, count));
    }

    const defaultPads = pads.length
      ? pads
      : [
          { id: 'pad-cbd-01', district: 'Johannesburg CBD', position: { x: 0, y: 18, z: -17 } },
          { id: 'pad-sdt-01', district: 'Sandton', position: { x: 24, y: 22, z: -12 } },
          { id: 'pad-gld-newland-01', district: 'Glendale', position: { x: 0, y: 18, z: 10 } }
        ];

    for (const p of defaultPads) {
      this.addLandingPad(p);
    }
  }

  _createVehicle(index, total) {
    const id = `flyer-${String(index + 1).padStart(2, '0')}`;
    const root = new THREE.Group();
    root.name = id;

    const hullMat = new THREE.MeshStandardMaterial({
      color: index % 3 === 0 ? 0xd4af37 : index % 3 === 1 ? 0x1e293b : 0xe2e8f0,
      metalness: 0.6,
      roughness: 0.3
    });
    const glowMat = new THREE.MeshStandardMaterial({
      color: 0x00e5ff,
      emissive: 0x00e5ff,
      emissiveIntensity: 1.2
    });

    const body = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.45, 2.8), hullMat);
    body.castShadow = true;
    body.userData.flyerId = id;
    root.add(body);

    const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.32, 1.3), glowMat);
    canopy.position.set(0, 0.32, 0.2);
    canopy.userData.flyerId = id;
    root.add(canopy);

    const thruster = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.4, 12), glowMat);
    thruster.rotation.x = Math.PI / 2;
    thruster.position.set(0, 0, -1.55);
    thruster.userData.flyerId = id;
    root.add(thruster);

    this.group.add(root);

    const laneTier = index % 3;
    return {
      id,
      mesh: root,
      glowMat,
      district: laneTier === 0 ? 'Johannesburg CBD' : laneTier === 1 ? 'Sandton' : 'Glendale',
      radiusX: 28 + laneTier * 14 + (index % 4) * 4,
      radiusZ: 24 + laneTier * 12 + (index % 3) * 5,
      altitude: 18 + laneTier * 14,
      speed: (0.18 + (index % 5) * 0.04) * (index % 2 === 0 ? 1 : -1),
      angle: (index / total) * Math.PI * 2,
      dockedPadId: null
    };
  }

  addLandingPad({ id, district = 'Glendale', position = { x: 0, y: 18, z: 10 }, radius = 3.2 }) {
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0x00e5ff,
      emissive: 0x00e5ff,
      emissiveIntensity: 0.9
    });
    const deckMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.5,
      roughness: 0.4
    });

    const padGroup = new THREE.Group();
    padGroup.name = id;
    padGroup.position.set(position.x, position.y, position.z);

    const deck = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 1.05, 0.35, 24), deckMat);
    padGroup.add(deck);

    const ring = new THREE.Mesh(new THREE.RingGeometry(radius * 0.72, radius * 0.85, 24), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.2;
    padGroup.add(ring);

    this.padsGroup.add(padGroup);
    const padRecord = { id, district, position: padGroup.position.clone(), radius, mesh: padGroup };
    this.pads.push(padRecord);
    return padRecord;
  }

  selectVehicleById(flyerId, follow = true) {
    const found = this.vehicles.find((v) => v.id === flyerId) || null;
    if (this.selectedVehicle) {
      this.selectedVehicle.glowMat.emissive.setHex(0x00e5ff);
    }
    this.selectedVehicle = found;
    this.followTarget = follow ? found : null;

    if (found) {
      found.glowMat.emissive.setHex(0xffd166);
      this._emit('FLYING_CAR_SELECTED', {
        flyerId: found.id,
        district: found.district,
        altitude: found.altitude,
        following: follow
      });
    }
    return found;
  }

  handlePointerClick(ndcX, ndcY) {
    if (!this.camera) return null;
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), this.camera);
    const hits = raycaster.intersectObjects(this.group.children, true);
    for (const hit of hits) {
      let obj = hit.object;
      while (obj && !obj.userData?.flyerId && obj.parent) {
        obj = obj.parent;
      }
      const flyerId = obj?.userData?.flyerId || obj?.name;
      if (flyerId) {
        return this.selectVehicleById(flyerId, true);
      }
    }
    return null;
  }

  update(dt = 0.016) {
    for (const v of this.vehicles) {
      v.angle += v.speed * dt;
      const nextAngle = v.angle + Math.sign(v.speed || 1) * 0.05;

      const x = Math.cos(v.angle) * v.radiusX;
      const z = Math.sin(v.angle) * v.radiusZ;
      const nx = Math.cos(nextAngle) * v.radiusX;
      const nz = Math.sin(nextAngle) * v.radiusZ;

      v.mesh.position.set(x, v.altitude + Math.sin(v.angle * 3) * 0.6, z);
      v.mesh.lookAt(nx, v.altitude, nz);
      v.mesh.rotation.z = -Math.sign(v.speed || 1) * 0.18;
    }

    if (this.followTarget && this.camera) {
      const pos = this.followTarget.mesh.position;
      const desiredCamPos = new THREE.Vector3(pos.x + 6, pos.y + 4, pos.z + 8);
      this.camera.position.lerp(desiredCamPos, Math.min(1, dt * 4));
      if (this.controls?.target) {
        this.controls.target.lerp(pos, Math.min(1, dt * 6));
        this.controls.update();
      } else {
        this.camera.lookAt(pos);
      }
    }
  }

  _emit(type, detail) {
    if (typeof this.onTrafficEvent === 'function') {
      this.onTrafficEvent({ type, ...detail, at: new Date().toISOString() });
    }
  }
}
}