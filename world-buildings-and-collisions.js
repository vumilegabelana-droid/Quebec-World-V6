import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';

export class WorldBuildingsManager {
  constructor(scene, getGroundY = () => 0, cityObjects = []) {
    this.scene = scene;
    this.getGroundY = getGroundY;
    this.cityObjects = cityObjects;
    this.gltfLoader = new GLTFLoader();
    this.solidColliders = [];
    this.walkthroughBuildings = [];
  }

  registerSolidBox(minX, maxX, minZ, maxZ, minY = 0, maxY = 20, label = 'Solid Wall') {
    this.solidColliders.push({ minX, maxX, minZ, maxZ, minY, maxY, label });
  }

  addSolidBuildingCollider(centerX, centerZ, width, depth, height = 18, baseY = 0, label = 'Solid Block') {
    this.registerSolidBox(
      centerX - width / 2,
      centerX + width / 2,
      centerZ - depth / 2,
      centerZ + depth / 2,
      baseY,
      baseY + height,
      label
    );
  }

  groundObjectAt(obj, x, z, groundY = null) {
    const targetY = groundY !== null ? groundY : this.getGroundY(x, z);
    obj.position.set(x, targetY, z);
    obj.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(obj);
    if (!box.isEmpty()) {
      obj.position.y += targetY - box.min.y;
      obj.updateMatrixWorld(true);
    }
    obj.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    return obj;
  }

  buildWallWithDoorway({
    axis = 'z',
    pos = 0,
    spanStart = -5,
    spanEnd = 5,
    thickness = 0.5,
    height = 4.5,
    doorCenter = 0,
    doorWidth = 3.2,
    material,
    parentGroup,
    label = 'Wall'
  }) {
    const halfDoor = doorWidth / 2;
    const gapStart = Math.max(spanStart, doorCenter - halfDoor);
    const gapEnd = Math.min(spanEnd, doorCenter + halfDoor);

    const segments = [];
    if (gapStart > spanStart + 0.05) segments.push([spanStart, gapStart]);
    if (spanEnd > gapEnd + 0.05) segments.push([gapEnd, spanEnd]);

    const gx = parentGroup ? parentGroup.position.x : 0;
    const gy = parentGroup ? parentGroup.position.y : 0;
    const gz = parentGroup ? parentGroup.position.z : 0;

    for (const [a, b] of segments) {
      const len = b - a;
      const mid = (a + b) / 2;
      if (axis === 'z') {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(len, height, thickness), material);
        mesh.position.set(mid, height / 2, pos);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        if (parentGroup) parentGroup.add(mesh);
        else this.scene.add(mesh);
        this.addSolidBuildingCollider(gx + mid, gz + pos, len, thickness, height, gy, label);
      } else {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(thickness, height, len), material);
        mesh.position.set(pos, height / 2, mid);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        if (parentGroup) parentGroup.add(mesh);
        else this.scene.add(mesh);
        this.addSolidBuildingCollider(gx + pos, gz + mid, thickness, len, height, gy, label);
      }
    }
  }

  createWalkthroughBay({
    name = 'Research Bay',
    x = 24,
    z = 16,
    width = 10,
    depth = 10,
    wallHeight = 4.2,
    cutawayRadius = 8.5,
    track = 'QW-V6-RD13',
    wearAmount = 0.1,
    rustMaskStrength = 0.05
  }) {
    const baseY = this.getGroundY(x, z);
    const group = new THREE.Group();
    group.position.set(x, baseY, z);

    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(width, 0.25, depth),
      new THREE.MeshStandardMaterial({ color: 0x4ea885, roughness: 0.7 })
    );
    floor.position.y = 0.125;
    floor.receiveShadow = true;
    group.add(floor);

    const wallMat = new THREE.MeshStandardMaterial({ color: 0x2c475e, roughness: 0.75 });
    const halfW = width / 2;
    const halfD = depth / 2;

    this.buildWallWithDoorway({ axis: 'z', pos: -halfD + 0.25, spanStart: -halfW, spanEnd: halfW, doorWidth: 0, material: wallMat, parentGroup: group, label: `${name} Back` });
    this.buildWallWithDoorway({ axis: 'x', pos: -halfW + 0.25, spanStart: -halfD, spanEnd: halfD, doorWidth: 0, material: wallMat, parentGroup: group, label: `${name} Left` });
    this.buildWallWithDoorway({ axis: 'x', pos: halfW - 0.25, spanStart: -halfD, spanEnd: halfD, doorWidth: 0, material: wallMat, parentGroup: group, label: `${name} Right` });
    this.buildWallWithDoorway({ axis: 'z', pos: halfD - 0.25, spanStart: -halfW, spanEnd: halfW, doorCenter: 0, doorWidth: 3.4, material: wallMat, parentGroup: group, label: `${name} Front` });

    const roofMesh = new THREE.Mesh(
      new THREE.BoxGeometry(width, 0.22, depth),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6, transparent: true, opacity: 0.85 })
    );
    roofMesh.position.y = wallHeight + 0.11;
    group.add(roofMesh);

    group.userData = {
      name,
      walkable: true,
      roofMesh,
      cutawayRadius,
      track,
      wearAmount,
      rustMaskStrength
    };

    this.scene.add(group);
    this.cityObjects.push(group);
    this.walkthroughBuildings.push(group);
    return group;
  }

  async loadGlbBuilding(file, { x, z, walkable = false, track = 'QW-V6-RD13', wearAmount = 0, rustMaskStrength = 0 } = {}) {
    const url = URL.createObjectURL(file);
    try {
      const gltf = await new Promise((resolve, reject) => {
        this.gltfLoader.load(url, resolve, undefined, reject);
      });
      const model = gltf.scene;
      this.groundObjectAt(model, x, z);

      let roofCandidate = null;
      let maxY = -Infinity;
      model.traverse((child) => {
        if (child.isMesh) {
          const cBox = new THREE.Box3().setFromObject(child);
          if (!cBox.isEmpty() && cBox.max.y > maxY) {
            maxY = cBox.max.y;
            roofCandidate = child;
          }
        }
      });

      model.userData = {
        name: file.name,
        walkable,
        roofMesh: walkable ? roofCandidate : null,
        cutawayRadius: 8.5,
        track,
        wearAmount,
        rustMaskStrength
      };

      this.scene.add(model);
      this.cityObjects.push(model);
      if (walkable) this.walkthroughBuildings.push(model);

      const box = new THREE.Box3().setFromObject(model);
      if (!box.isEmpty() && !walkable) {
        this.registerSolidBox(box.min.x, box.max.x, box.min.z, box.max.z, box.min.y, box.max.y, file.name);
      }
      return model;
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  updateWalkthroughCutaways(playerPos) {
    if (!playerPos) return;
    for (const b of this.walkthroughBuildings) {
      const { roofMesh, cutawayRadius = 8.5 } = b.userData || {};
      if (!roofMesh) continue;
      roofMesh.visible = playerPos.distanceTo(b.position) > cutawayRadius;
    }
  }

  resolveWallCollision(pos, radius = 0.65) {
    if (!pos) return;
    for (let pass = 0; pass < 2; pass++) {
      for (const c of this.solidColliders) {
        if (pos.y > c.maxY || pos.y + 1.8 < c.minY) continue;
        const closestX = THREE.MathUtils.clamp(pos.x, c.minX, c.maxX);
        const closestZ = THREE.MathUtils.clamp(pos.z, c.minZ, c.maxZ);
        const dx = pos.x - closestX;
        const dz = pos.z - closestZ;
        const distSq = dx * dx + dz * dz;

        if (distSq < radius * radius) {
          const dist = Math.sqrt(distSq);
          if (dist > 0.0001) {
            const overlap = radius - dist;
            pos.x += (dx / dist) * overlap;
            pos.z += (dz / dist) * overlap;
          } else {
            const penLeft = Math.abs(pos.x - c.minX);
            const penRight = Math.abs(c.maxX - pos.x);
            const penTop = Math.abs(pos.z - c.minZ);
            const penBottom = Math.abs(c.maxZ - pos.z);
            const minPen = Math.min(penLeft, penRight, penTop, penBottom);
            if (minPen === penLeft) pos.x = c.minX - radius;
            else if (minPen === penRight) pos.x = c.maxX + radius;
            else if (minPen === penTop) pos.z = c.minZ - radius;
            else pos.z = c.maxZ + radius;
          }
        }
      }
    }
  }
}