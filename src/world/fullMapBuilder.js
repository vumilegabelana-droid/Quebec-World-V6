import * as THREE from 'three';
import { WORLD_SCALE, RESEARCH_MANUFACTURING_SECTORS, FACTION_DEPARTMENTS_20 } from './worldConfig.js';

export class FullWorldMapSystem {
  constructor({ scene, camera, controls, loader, onStatusChange }) {
    this.scene = scene;
    this.camera = camera;
    this.controls = controls;
    this.loader = loader;
    this.onStatusChange = onStatusChange;

    this.mapGroup = new THREE.Group();
    this.npcGroup = new THREE.Group();
    this.scene.add(this.mapGroup, this.npcGroup);

    this.spawnedNpcs = new Map(); // deptId -> { dept, root, placeholder, model, mixer, disposed }
    this.useFullWorldScale = true; // true: full 5120x5120 world scale | false: compact 50x50 demo scale
    this.maxActiveNpcs = 6;
    this.activeZone = 'plaza';
    this.includePrivateNpcs = false;

    this._initLightsAndGrid();
    this._buildSectorZones();
  }

  _initLightsAndGrid() {
    this.scene.add(new THREE.AmbientLight(0xffffff, 0.7));
    const dir = new THREE.DirectionalLight(0xffffff, 1.25);
    dir.position.set(120, 240, 160);
    this.scene.add(dir);

    this.rebuildGrid();
  }

  rebuildGrid() {
    const existing = this.mapGroup.getObjectByName('world-grid');
    if (existing) {
      this.mapGroup.remove(existing);
      existing.geometry.dispose();
      existing.material.dispose();
    }

    const size = this.useFullWorldScale ? WORLD_SCALE.totalSize : WORLD_SCALE.demoGridSize;
    const divisions = this.useFullWorldScale ? WORLD_SCALE.regionCountX * 4 : 50;
    const grid = new THREE.GridHelper(size, divisions, 0x00ff88, 0x263547);
    grid.name = 'world-grid';
    grid.position.y = 0;
    this.mapGroup.add(grid);
  }

  getSectorCoords(sectorKey) {
    const sec = RESEARCH_MANUFACTURING_SECTORS[sectorKey];
    if (!sec) return [0, 0, 0];
    return this.useFullWorldScale ? sec.worldPos : sec.demoPos;
  }

  getDepartmentCoords(dept) {
    if (!this.useFullWorldScale) return dept.position;
    const scaleFactor = WORLD_SCALE.totalSize / WORLD_SCALE.demoGridSize; // 102.4x across 5120 units
    return [
      dept.position[0] * scaleFactor,
      0,
      dept.position[2] * scaleFactor
    ];
  }

  _buildSectorZones() {
    const existing = this.mapGroup.getObjectByName('sector-zones');
    if (existing) this.mapGroup.remove(existing);

    const group = new THREE.Group();
    group.name = 'sector-zones';

    Object.keys(RESEARCH_MANUFACTURING_SECTORS).forEach((key) => {
      const sec = RESEARCH_MANUFACTURING_SECTORS[key];
      const [x, , z] = this.getSectorCoords(key);
      const padSize = this.useFullWorldScale ? 220 : 7;

      const pad = new THREE.Mesh(
        new THREE.BoxGeometry(padSize, 0.2, padSize),
        new THREE.MeshStandardMaterial({
          color: sec.color,
          transparent: true,
          opacity: 0.22
        })
      );
      pad.position.set(x, 0.1, z);
      pad.userData = { sectorId: sec.id, sectorName: sec.name };
      group.add(pad);
    });

    this.mapGroup.add(group);
  }

  setFullWorldScale(enabled) {
    this.useFullWorldScale = Boolean(enabled);
    this.rebuildGrid();
    this._buildSectorZones();

    for (const entry of this.spawnedNpcs.values()) {
      const [x, y, z] = this.getDepartmentCoords(entry.dept);
      entry.root.position.set(x, y, z);
    }

    const span = this.useFullWorldScale ? WORLD_SCALE.totalSize : WORLD_SCALE.demoGridSize;
    const camDist = this.useFullWorldScale ? 320 : 12;
    this.camera.position.set(camDist * 0.6, camDist * 0.55, camDist);
    this.controls.target.set(0, 1, 0);
    this.controls.update();

    this._emitStatus(`Map Scale: ${span} × ${span} units`);
  }

  _createPlaceholder(colorHex) {
    const group = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: colorHex, wireframe: true });

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.42, 1.2, 16), mat);
    torso.position.y = 0.6;
    group.add(torso);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 16), mat);
    head.position.y = 1.5;
    group.add(head);

    return group;
  }

  _normalizeModel(gltfModel, targetHeight = 1.8) {
    gltfModel.position.set(0, 0, 0);
    gltfModel.rotation.set(0, 0, 0);
    gltfModel.scale.set(1, 1, 1);
    gltfModel.updateMatrixWorld(true);

    let box = new THREE.Box3().setFromObject(gltfModel);
    if (!box.isEmpty()) {
      const h = box.max.y - box.min.y;
      if (h > 0 && Number.isFinite(h)) {
        gltfModel.scale.setScalar(targetHeight / h);
        gltfModel.updateMatrixWorld(true);
      }
      box = new THREE.Box3().setFromObject(gltfModel);
      const center = new THREE.Vector3();
      box.getCenter(center);
      gltfModel.position.x -= center.x;
      gltfModel.position.z -= center.z;
      gltfModel.position.y += -box.min.y;
    }
  }

  spawnNpc(dept) {
    if (this.spawnedNpcs.has(dept.id)) return this.spawnedNpcs.get(dept.id);

    if (this.spawnedNpcs.size >= this.maxActiveNpcs) {
      const oldestKey = this.spawnedNpcs.keys().next().value;
      if (oldestKey && oldestKey !== dept.id) {
        this.despawnNpc(oldestKey);
      }
    }

    const root = new THREE.Group();
    root.position.set(...this.getDepartmentCoords(dept));
    root.userData.deptId = dept.id;

    const placeholder = this._createPlaceholder(dept.fallbackColor);
    root.add(placeholder);
    this.npcGroup.add(root);

    const entry = {
      dept,
      root,
      placeholder,
      model: null,
      mixer: null,
      disposed: false
    };

    if (this.loader && dept.glbPath) {
      this.loader.load(
        dept.glbPath,
        (gltf) => {
          if (entry.disposed) return;
          if (entry.placeholder) {
            root.remove(entry.placeholder);
            entry.placeholder.traverse((o) => {
              if (o.isMesh) {
                o.geometry.dispose();
                o.material.dispose();
              }
            });
            entry.placeholder = null;
          }
          this._normalizeModel(gltf.scene, 1.8);
          entry.model = gltf.scene;
          root.add(gltf.scene);

          if (gltf.animations && gltf.animations.length > 0) {
            entry.mixer = new THREE.AnimationMixer(gltf.scene);
            entry.mixer.clipAction(gltf.animations[0]).play();
          }
        },
        undefined,
        () => {}
      );
    }

    this.spawnedNpcs.set(dept.id, entry);
    return entry;
  }

  despawnNpc(deptId) {
    const entry = this.spawnedNpcs.get(deptId);
    if (!entry) return;
    entry.disposed = true;
    this.npcGroup.remove(entry.root);
    entry.root.traverse((obj) => {
      if (obj.isMesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else if (obj.material) obj.material.dispose();
      }
    });
    this.spawnedNpcs.delete(deptId);
  }

  syncZoneAndProximity({ zone = 'plaza', includePrivate = false, focusDeptId = null }) {
    this.activeZone = zone;
    this.includePrivateNpcs = includePrivate;

    const eligible = FACTION_DEPARTMENTS_20.filter((d) => {
      if (d.id === focusDeptId || d.id === 'member-banking') return true;
      if (!includePrivate && d.scope === 'private') return false;
      return d.zone === zone;
    });

    const target = this.controls ? this.controls.target : new THREE.Vector3();
    eligible.sort((a, b) => {
      const [ax, , az] = this.getDepartmentCoords(a);
      const [bx, , bz] = this.getDepartmentCoords(b);
      const da = (ax - target.x) ** 2 + (az - target.z) ** 2;
      const db = (bx - target.x) ** 2 + (bz - target.z) ** 2;
      return da - db;
    });

    const desiredIds = new Set(eligible.slice(0, this.maxActiveNpcs).map((d) => d.id));
    desiredIds.add('member-banking');

    for (const id of Array.from(this.spawnedNpcs.keys())) {
      if (!desiredIds.has(id)) this.despawnNpc(id);
    }
    for (const id of desiredIds) {
      const dept = FACTION_DEPARTMENTS_20.find((d) => d.id === id);
      if (dept) this.spawnNpc(dept);
    }
  }

  focusOnDepartment(deptId) {
    const dept = FACTION_DEPARTMENTS_20.find((d) => d.id === deptId);
    if (!dept) return null;
    const isPrivateAllowed = this.includePrivateNpcs || dept.scope === 'public';
    if (!isPrivateAllowed) return null;

    this.syncZoneAndProximity({
      zone: dept.zone,
      includePrivate: this.includePrivateNpcs,
      focusDeptId: dept.id
    });

    const [x, , z] = this.getDepartmentCoords(dept);
    const offset = this.useFullWorldScale ? 14 : 3.5;
    this.controls.target.set(x, 1.0, z);
    this.camera.position.set(x, 2.2, z + offset);
    this.controls.update();
    return dept;
  }

  update(delta) {
    for (const entry of this.spawnedNpcs.values()) {
      if (entry.placeholder) {
        entry.placeholder.rotation.y += delta * 0.8;
      }
      if (this.camera) {
        const dx = this.camera.position.x - entry.root.position.x;
        const dz = this.camera.position.z - entry.root.position.z;
        entry.root.rotation.y = Math.atan2(dx, dz);
      }
      if (entry.mixer) {
        entry.mixer.update(delta);
      }
    }
  }

  _emitStatus(msg) {
    if (typeof this.onStatusChange === 'function') this.onStatusChange(msg);
  }
}
