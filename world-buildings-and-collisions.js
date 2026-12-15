2. assets/qw-v6.js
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
  }<script>
(() => {
  const ENTER_DURATION = 0.25;
  const EXIT_DURATION = 0.25;
  const WATER_Y = 0;

  const CATEGORY_TO_MODE = {
    car: 'DRIVING',
    heavy: 'HEAVY_OP',
    motorbike: 'RIDING_BIKE',
    bicycle: 'PEDALING',
    plane: 'PILOTING',
    boat: 'BOATING'
  };

  const vehicles = [];
  window.__jhbVehicles = vehicles;
  window.__jhbControlMode = window.__jhbControlMode || 'ON_FOOT';

  function attachRigSockets(vehicle, category) {
    const isHeavy = category === 'heavy';
    const isPlane = category === 'plane';
    const isBoat = category === 'boat';

    vehicle.userData.rig = {
      skeleton: 'SK_Player_Rig',
      sockets: {
        Socket_Pelvis_Seat: new THREE.Vector3(0, isHeavy ? 2.4 : isPlane ? 2.1 : 1.35, 0),
        Socket_Entry_Point: new THREE.Vector3(-3.0, 0, isBoat ? 1.5 : 0),
        Socket_Hand_L: new THREE.Vector3(-0.35, isHeavy ? 2.8 : 1.75, -0.55),
        Socket_Hand_R: new THREE.Vector3(0.35, isHeavy ? 2.8 : 1.75, -0.55),
        Socket_Foot_L: new THREE.Vector3(-0.25, isHeavy ? 2.0 : 0.75, -0.75),
        Socket_Foot_R: new THREE.Vector3(0.25, isHeavy ? 2.0 : 0.75, -0.75),
        Socket_Head_Camera: new THREE.Vector3(0, isHeavy ? 3.2 : isPlane ? 2.6 : 1.95, -0.15)
      },
      animState: 'IDLE',
      animTimer: 0,
      ikWeight: 0,
      entryStartPos: new THREE.Vector3(),
      exitTargetPos: new THREE.Vector3(),
      ikTargets: {
        handL: new THREE.Vector3(),
        handR: new THREE.Vector3(),
        footL: new THREE.Vector3(),
        footR: new THREE.Vector3(),
        headCam: new THREE.Vector3()
      }
    };
  }

  function registerVehicle(mesh, opts = {}) {
    const category = opts.category || 'car';
    if (!mesh.userData.rig) {
      attachRigSockets(mesh, category);
    }

    mesh.userData = {
      ...mesh.userData,
      vehicleId: opts.vehicleId || mesh.name || `VEH-${vehicles.length + 1}`,
      label: opts.label || mesh.name || 'Prototype Vehicle',
      category,
      controlMode: opts.controlMode || CATEGORY_TO_MODE[category] || 'DRIVING',
      baseSpeed: opts.baseSpeed ?? (category === 'heavy' ? 14 : category === 'plane' ? 36 : 22),
      turnSpeed: opts.turnSpeed ?? (category === 'heavy' ? 1.3 : category === 'motorbike' ? 2.6 : 2.0),
      collisionRadius: opts.collisionRadius ?? (category === 'heavy' ? 2.2 : category === 'plane' ? 2.4 : 1.35),
      speed: 0,
      verticalSpeed: 0,
      baseMassKg: opts.baseMassKg ?? 1480,
      ironUpgradeTier: opts.ironUpgradeTier ?? 1,
      addedIronMassKg: opts.addedIronMassKg ?? 25,
      wearAmount: opts.wearAmount ?? 0.12,
      rustMaskStrength: opts.rustMaskStrength ?? 0.05,
      ironParts: opts.ironParts || ['EngineBlock', 'ExhaustSystem', 'BrakeRotors']
    };

    vehicles.push(mesh);
    return mesh;
  }

  function getWorldSocket(vehicle, socketName, out = new THREE.Vector3()) {
    const localOffset = vehicle.userData.rig.sockets[socketName] || new THREE.Vector3();
    return out.copy(localOffset).applyMatrix4(vehicle.matrixWorld);
  }

  function getGroundHeightAt(x, z, category) {
    if (category === 'boat') return WATER_Y;
    if (typeof window.getTerrainHeight === 'function') {
      return window.getTerrainHeight(x, z);
    }
    return 0;
  }

  function isPositionBlocked(pos, radius, maxY = 4) {
    if (typeof window.resolveWallCollision === 'function') {
      const test = pos.clone();
      window.resolveWallCollision(test, radius);
      return test.distanceToSquared(pos) > 0.0004;
    }

    const blockers = window.__jhbSolidBoxes || [];
    for (const b of blockers) {
      if (pos.y > (b.maxY ?? maxY)) continue;
      const closestX = THREE.MathUtils.clamp(pos.x, b.minX, b.maxX);
      const closestZ = THREE.MathUtils.clamp(pos.z, b.minZ, b.maxZ);
      const dx = pos.x - closestX;
      const dz = pos.z - closestZ;
      if (dx * dx + dz * dz < radius * radius) {
        return true;
      }
    }
    return false;
  }

  function applyCollisionAndGround(vehicle) {
    const d = vehicle.userData;
    const isPlane = d.category === 'plane';
    const isBoat = d.category === 'boat';

    if (!isPlane || vehicle.position.y <= 3.5) {
      if (typeof window.resolveWallCollision === 'function') {
        window.resolveWallCollision(vehicle.position, d.collisionRadius);
      } else {
        const blockers = window.__jhbSolidBoxes || [];
        for (const b of blockers) {
          if (vehicle.position.y > (b.maxY ?? 5)) continue;
          const closestX = THREE.MathUtils.clamp(vehicle.position.x, b.minX, b.maxX);
          const closestZ = THREE.MathUtils.clamp(vehicle.position.z, b.minZ, b.maxZ);
          const dx = vehicle.position.x - closestX;
          const dz = vehicle.position.z - closestZ;
          const distSq = dx * dx + dz * dz;
          const minDist = d.collisionRadius;
          if (distSq < minDist * minDist) {
            const dist = Math.sqrt(distSq) || 0.001;
            const push = minDist - dist;
            vehicle.position.x += (dx / dist) * push;
            vehicle.position.z += (dz / dist) * push;
          }
        }
      }
    }

    const groundY = getGroundHeightAt(vehicle.position.x, vehicle.position.z, d.category);
    if (isPlane) {
      vehicle.position.y = Math.max(groundY + 0.5, vehicle.position.y);
    } else if (isBoat) {
      const bob = Math.sin(performance.now() * 0.002) * 0.08;
      vehicle.position.y = Math.max(WATER_Y - 0.15, groundY + bob);
    } else {
      vehicle.position.y = groundY;
    }
  }

  function findSafeExitPosition(vehicle) {
    const d = vehicle.userData;
    const candidates = [
      getWorldSocket(vehicle, 'Socket_Entry_Point', new THREE.Vector3()),
      new THREE.Vector3(3.0, 0, 0).applyMatrix4(vehicle.matrixWorld),
      new THREE.Vector3(0, 0, -3.5).applyMatrix4(vehicle.matrixWorld),
      new THREE.Vector3(0, 0, 3.5).applyMatrix4(vehicle.matrixWorld)
    ];

    for (const pt of candidates) {
      const gy = getGroundHeightAt(pt.x, pt.z, d.category);
      pt.y = gy;
      const inWater = d.category !== 'boat' && gy < WATER_Y - 0.25;
      if (!inWater && !isPositionBlocked(pt, 0.65, 2.5)) {
        return pt;
      }
    }

    const fallback = getWorldSocket(vehicle, 'Socket_Entry_Point', new THREE.Vector3());
    fallback.y = Math.max(WATER_Y, getGroundHeightAt(fallback.x, fallback.z, d.category));
    return fallback;
  }

  function findNearestVehicle(playerObj, maxDist = 5.5) {
    if (!playerObj) return null;
    let best = null;
    let bestDistSq = maxDist * maxDist;
    const entryPos = new THREE.Vector3();

    for (const v of vehicles) {
      if (v.userData.rig.animState !== 'IDLE') continue;
      getWorldSocket(v, 'Socket_Entry_Point', entryPos);
      const dEntry = playerObj.position.distanceToSquared(entryPos);
      const dBody = playerObj.position.distanceToSquared(v.position);
      const dMin = Math.min(dEntry, dBody);
      if (dMin <= bestDistSq) {
        bestDistSq = dMin;
        best = v;
      }
    }
    return best;
  }

  function beginEnterVehicle(vehicle, playerObj) {
    const rig = vehicle.userData.rig;
    rig.animState = 'ENTERING';
    rig.animTimer = 0;
    rig.ikWeight = THREE.MathUtils.clamp(rig.ikWeight, 0, 1);
    if (playerObj) {
      rig.entryStartPos.copy(playerObj.position);
    }
    vehicle.userData.activeOccupant = playerObj || null;
    window.__jhbActiveVehicle = vehicle;
  }

  function beginExitVehicle(vehicle, playerObj) {
    const rig = vehicle.userData.rig;
    rig.animState = 'EXITING';
    rig.animTimer = 0;
    rig.exitTargetPos.copy(findSafeExitPosition(vehicle));
    if (playerObj && rig.ikWeight <= 0) {
      rig.ikWeight = 1;
    }
  }

  function toggleVehiclePossession() {
    const playerObj = window.__jhbPlayer;
    const active = window.__jhbActiveVehicle;

    if (active && ['ENTERING', 'SEATED'].includes(active.userData.rig.animState)) {
      beginExitVehicle(active, playerObj);
      return;
    }

    const candidate = findNearestVehicle(playerObj, 5.5);
    if (candidate) {
      beginEnterVehicle(candidate, playerObj);
    }
  }

  function updateIKTargets(vehicle) {
    const rig = vehicle.userData.rig;
    getWorldSocket(vehicle, 'Socket_Hand_L', rig.ikTargets.handL);
    getWorldSocket(vehicle, 'Socket_Hand_R', rig.ikTargets.handR);
    getWorldSocket(vehicle, 'Socket_Foot_L', rig.ikTargets.footL);
    getWorldSocket(vehicle, 'Socket_Foot_R', rig.ikTargets.footR);
    getWorldSocket(vehicle, 'Socket_Head_Camera', rig.ikTargets.headCam);
  }

  function applyVehicleMotion(vehicle, dt, keys = {}) {
    const d = vehicle.userData;
    const massFactor = THREE.MathUtils.clamp(
      1 - Math.max(0, d.addedIronMassKg) / 4000,
      0.65,
      1.05
    );
    const wearFactor = THREE.MathUtils.clamp(
      1 - d.wearAmount * 0.15 - d.rustMaskStrength * 0.1,
      0.75,
      1.0
    );
    const effectiveSpeedCap = d.baseSpeed * massFactor * wearFactor;

    const forward = (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) -
                    (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0);
    const turn = (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0) -
                 (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0);

    if (d.category === 'plane') {
      const climb = (keys['Space'] ? 1 : 0) - (keys['ShiftLeft'] || keys['ShiftRight'] ? 1 : 0);
      d.speed = THREE.MathUtils.lerp(d.speed, forward * effectiveSpeedCap, dt * 2.2);
      d.verticalSpeed = THREE.MathUtils.lerp(d.verticalSpeed, climb * 14, dt * 3.0);

      vehicle.rotation.y += turn * d.turnSpeed * dt;
      vehicle.rotation.z = THREE.MathUtils.lerp(vehicle.rotation.z, turn * 0.45, dt * 5.0);
      vehicle.rotation.x = THREE.MathUtils.lerp(vehicle.rotation.x, -climb * 0.25, dt * 5.0);

      vehicle.position.x += Math.sin(vehicle.rotation.y) * d.speed * dt;
      vehicle.position.z += Math.cos(vehicle.rotation.y) * d.speed * dt;
      vehicle.position.y += d.verticalSpeed * dt;

      const prop = vehicle.getObjectByName('Propeller');
      if (prop) prop.rotation.z += (18 + Math.abs(d.speed) * 1.4) * dt;
    } else if (d.category === 'boat') {
      const targetSpeed = forward * effectiveSpeedCap * 0.85;
      d.speed = THREE.MathUtils.lerp(d.speed, targetSpeed, dt * 1.8);
      if (Math.abs(d.speed) > 0.15 || forward !== 0) {
        const dirSign = d.speed >= -0.05 ? 1 : -1;
        vehicle.rotation.y += turn * d.turnSpeed * 0.85 * dirSign * dt;
      }
      vehicle.position.x += Math.sin(vehicle.rotation.y) * d.speed * dt;
      vehicle.position.z += Math.cos(vehicle.rotation.y) * d.speed * dt;
    } else {
      const targetSpeed = forward * effectiveSpeedCap;
      const accelRate = d.category === 'heavy' ? 1.8 : 3.2;
      d.speed = THREE.MathUtils.lerp(d.speed, targetSpeed, dt * accelRate);

      if (Math.abs(d.speed) > 0.1 || forward !== 0) {
        const reverseSign = d.speed >= -0.05 ? 1 : -1;
        vehicle.rotation.y += turn * d.turnSpeed * reverseSign * dt;
      }

      if (d.category === 'motorbike' || d.category === 'bicycle') {
        const targetLean = -turn * (d.speed / Math.max(1, effectiveSpeedCap)) * 0.35;
        vehicle.rotation.z = THREE.MathUtils.lerp(vehicle.rotation.z, targetLean, dt * 7.0);
      }

      vehicle.position.x += Math.sin(vehicle.rotation.y) * d.speed * dt;
      vehicle.position.z += Math.cos(vehicle.rotation.y) * d.speed * dt;
    }

    applyCollisionAndGround(vehicle);
    vehicle.updateMatrixWorld(true);
  }

  function stepVehicles(dt = 0.016) {
    const safeDt = Math.min(Math.max(dt, 0.001), 0.1);
    const keys = window.__jhbKeys || {};
    const playerObj = window.__jhbPlayer;
    const seatWorldPos = new THREE.Vector3();

    let anyActiveMode = null;

    for (const vehicle of vehicles) {
      const rig = vehicle.userData.rig;
      const d = vehicle.userData;

      if (rig.animState === 'ENTERING') {
        rig.animTimer += safeDt;
        const rawT = Math.min(1, rig.animTimer / ENTER_DURATION);
        const smoothT = rawT * rawT * (3 - 2 * rawT);

        rig.ikWeight = smoothT;
        vehicle.updateMatrixWorld(true);
        getWorldSocket(vehicle, 'Socket_Pelvis_Seat', seatWorldPos);

        if (playerObj) {
          playerObj.position.lerpVectors(rig.entryStartPos, seatWorldPos, smoothT);
          playerObj.rotation.y = THREE.MathUtils.lerp(
            playerObj.rotation.y,
            vehicle.rotation.y,
            smoothT
          );
        }

        updateIKTargets(vehicle);
        anyActiveMode = d.controlMode;

        if (rawT >= 1) {
          rig.animState = 'SEATED';
          rig.animTimer = 0;
          rig.ikWeight = 1;
          if (playerObj) {
            playerObj.position.copy(seatWorldPos);
            playerObj.rotation.y = vehicle.rotation.y;
          }
        }
      } else if (rig.animState === 'SEATED') {
        rig.ikWeight = 1;
        applyVehicleMotion(vehicle, safeDt, keys);
        getWorldSocket(vehicle, 'Socket_Pelvis_Seat', seatWorldPos);

        if (playerObj) {
          playerObj.position.copy(seatWorldPos);
          playerObj.rotation.y = vehicle.rotation.y;
        }

        updateIKTargets(vehicle);
        anyActiveMode = d.controlMode;
      } else if (rig.animState === 'EXITING') {
        rig.animTimer += safeDt;
        const rawT = Math.min(1, rig.animTimer / EXIT_DURATION);
        const smoothT = rawT * rawT * (3 - 2 * rawT);

        rig.ikWeight = 1 - smoothT;
        vehicle.updateMatrixWorld(true);
        getWorldSocket(vehicle, 'Socket_Pelvis_Seat', seatWorldPos);

        if (playerObj) {
          playerObj.position.lerpVectors(seatWorldPos, rig.exitTargetPos, smoothT);
          playerObj.rotation.y = THREE.MathUtils.lerp(
            playerObj.rotation.y,
            vehicle.rotation.y,
            smoothT
          );
        }

        updateIKTargets(vehicle);

        if (rawT >= 1) {
          rig.animState = 'IDLE';
          rig.animTimer = 0;
          rig.ikWeight = 0;
          if (playerObj) {
            playerObj.position.copy(rig.exitTargetPos);
          }
          d.activeOccupant = null;
          if (window.__jhbActiveVehicle === vehicle) {
            window.__jhbActiveVehicle = null;
          }
        } else {
          anyActiveMode = d.controlMode;
        }
      } else {
        rig.ikWeight = THREE.MathUtils.lerp(rig.ikWeight, 0, safeDt * 10);
      }
    }

    window.__jhbControlMode = anyActiveMode || 'ON_FOOT';
    updateLiveHud();
  }

  function spawnPilotTestVehicle(category) {
    const scene = window.__jhbScene;
    const playerObj = window.__jhbPlayer;
    if (!scene || typeof THREE === 'undefined') return;

    const presets = {
      car: { id: 'VEH-101', label: 'Strada V10', color: 0xd93829, w: 2.0, h: 1.15, l: 4.3, mass: 1480, ironAdd: 30, wear: 0.12, rust: 0.05 },
      heavy: { id: 'VEH-601', label: 'Titan Hauler', color: 0x4b5563, w: 2.5, h: 2.8, l: 6.8, mass: 7800, ironAdd: 420, wear: 0.28, rust: 0.18 },
      motorbike: { id: 'VEH-201', label: 'Viper 900RR', color: 0xe11d48, w: 0.85, h: 1.1, l: 2.1, mass: 205, ironAdd: 12, wear: 0.08, rust: 0.02 },
      bicycle: { id: 'VEH-301', label: 'Ridge X1', color: 0x16a34a, w: 0.65, h: 1.05, l: 1.75, mass: 14, ironAdd: 3, wear: 0.15, rust: 0.08 },
      plane: { id: 'VEH-401', label: 'Falcon STOL', color: 0x2563eb, w: 7.5, h: 1.8, l: 6.2, mass: 920, ironAdd: 45, wear: 0.10, rust: 0.04 },
      boat: { id: 'VEH-501', label: 'Corsair 38', color: 0x0891b2, w: 2.8, h: 1.4, l: 8.5, mass: 5400, ironAdd: 85, wear: 0.20, rust: 0.22 }
    };

    const p = presets[category] || presets.car;
    const group = new THREE.Group();
    group.name = `${category.toUpperCase()}_${p.label.replace(/\s+/g, '_')}_${vehicles.length + 1}`;

    const bodyMesh = new THREE.Mesh(
      new THREE.BoxGeometry(p.w, p.h, p.l),
      new THREE.MeshStandardMaterial({ color: p.color, roughness: 0.4, metalness: 0.5 })
    );
    bodyMesh.position.y = category === 'boat' ? 0.3 : p.h * 0.5 + 0.35;
    group.add(bodyMesh);

    if (category === 'plane') {
      const prop = new THREE.Mesh(
        new THREE.BoxGeometry(1.8, 0.18, 0.12),
        new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.8, roughness: 0.3 })
      );
      prop.name = 'Propeller';
      prop.position.set(0, bodyMesh.position.y, p.l * 0.5 + 0.2);
      group.add(prop);
    }

    const baseX = (playerObj ? playerObj.position.x : 0) + 4.0;
    const baseZ = (playerObj ? playerObj.position.z : 0) + (vehicles.length % 3) * 4.5 - 4.5;
    group.position.set(baseX, getGroundHeightAt(baseX, baseZ, category), baseZ);

    registerVehicle(group, {
      vehicleId: p.id,
      label: p.label,
      category,
      baseMassKg: p.mass,
      addedIronMassKg: p.ironAdd,
      ironUpgradeTier: 2,
      wearAmount: p.wear,
      rustMaskStrength: p.rust
    });

    scene.add(group);
    updateLiveHud();
  }

  function createLiveHud() {
    if (document.getElementById('jhb-live-test-hud')) return;
    const hud = document.createElement('div');
    hud.id = 'jhb-live-test-hud';
    hud.style.cssText = [
      'position:fixed', 'right:12px', 'bottom:12px', 'z-index:9999',
      'background:rgba(15,23,42,0.88)', 'color:#e2e8f0', 'padding:10px 12px',
      'border:1px solid rgba(148,163,184,0.35)', 'border-radius:8px',
      'font:12px/1.4 ui-monospace,SFMono-Regular,Menlo,monospace', 'min-width:250px'
    ].join(';');

    hud.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
        <strong>VEHICLE TEST HUD</strong>
        <button id="jhb-hud-e-btn" type="button" style="cursor:pointer;background:#2563eb;color:#fff;border:none;border-radius:4px;padding:2px 8px;font-weight:700;">E · ENTER/EXIT</button>
      </div>
      <div id="jhb-hud-stats">Mode: ON_FOOT | Rig: None</div>
      <div id="jhb-hud-iron" style="color:#94a3b8;margin-top:2px;">Wear: 0.00 | Rust: 0.00 | Iron: T0 (+0kg)</div>
      <div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:8px;">
        <button data-spawn="car" type="button" style="cursor:pointer;background:#334155;color:#f8fafc;border:1px solid #475569;border-radius:4px;padding:2px 6px;">+Car</button>
        <button data-spawn="heavy" type="button" style="cursor:pointer;background:#334155;color:#f8fafc;border:1px solid #475569;border-radius:4px;padding:2px 6px;">+Heavy</button>
        <button data-spawn="motorbike" type="button" style="cursor:pointer;background:#334155;color:#f8fafc;border:1px solid #475569;border-radius:4px;padding:2px 6px;">+Bike</button>
        <button data-spawn="bicycle" type="button" style="cursor:pointer;background:#334155;color:#f8fafc;border:1px solid #475569;border-radius:4px;padding:2px 6px;">+Cycle</button>
        <button data-spawn="plane" type="button" style="cursor:pointer;background:#334155;color:#f8fafc;border:1px solid #475569;border-radius:4px;padding:2px 6px;">+Plane</button>
        <button data-spawn="boat" type="button" style="cursor:pointer;background:#334155;color:#f8fafc;border:1px solid #475569;border-radius:4px;padding:2px 6px;">+Boat</button>
      </div>
    `;

    document.body.appendChild(hud);
    document.getElementById('jhb-hud-e-btn').addEventListener('click', toggleVehiclePossession);
    hud.querySelectorAll('[data-spawn]').forEach((btn) => {
      btn.addEventListener('click', () => spawnPilotTestVehicle(btn.getAttribute('data-spawn')));
    });
  }

  function updateLiveHud() {
    const statsEl = document.getElementById('jhb-hud-stats');
    const ironEl = document.getElementById('jhb-hud-iron');
    if (!statsEl || !ironEl) return;

    const active = window.__jhbActiveVehicle || findNearestVehicle(window.__jhbPlayer, 5.5);
    const mode = window.__jhbControlMode || 'ON_FOOT';

    if (!active) {
      statsEl.textContent = `Mode: ${mode} | Vehicles: ${vehicles.length}`;
      ironEl.textContent = 'Walk within 5.5m of a vehicle & press E';
      return;
    }

    const d = active.userData;
    const rig = d.rig;
    const spd = Math.abs(d.speed || 0).toFixed(1);
    statsEl.textContent = `Mode: ${mode} | ${rig.animState} | IK:${rig.ikWeight.toFixed(2)} | ${spd}m/s`;
    ironEl.textContent = `${d.label} · Wear:${d.wearAmount.toFixed(2)} · Rust:${d.rustMaskStrength.toFixed(2)} · Iron:T${d.ironUpgradeTier}(+${d.addedIronMassKg}kg)`;
  }

  window.attachRigSockets = attachRigSockets;
  window.registerVehicle = registerVehicle;
  window.stepVehicles = stepVehicles;
  window.toggleVehiclePossession = toggleVehiclePossession;
  window.spawnPilotTestVehicle = spawnPilotTestVehicle;

  window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyE' && !e.repeat) {
      toggleVehiclePossession();
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', createLiveHud);
  } else {
    createLiveHud();
  }
})();
</script>// QUEBEC WORLD V6 — Manual Copy-and-Paste 3D Renderer for RKT-01..04 & VEH-01..04
// Guardrails: operating_demo: true | live_release: false | manual_review_required: true
// Note: Non-settlement Three.js visualization of 4 simulated rockets and 4 vehicles; zero PII.

import * as THREE from "https://unpkg.com/three@0.170.0/build/three.module.js";

export function createFleet3DRenderer({ scene, islands54 = [] } = {}) {
  const simMeta = {
    operating_demo: true,
    live_release: false,
    manual_review_required: true,
    readOnlyVault: true,
    readOnlyBaseScene: true,
    fin_res_v6_read_only: true,
    reserve_buffer_rule: "minReserveM3 + foundationReserveBufferM3",
    canGeneratePropulsionEnergy: false,
    piiIncluded: false
  };

  const rootGroup = new THREE.Group();
  rootGroup.name = "QW_V6_FLEET_R4_V4";
  if (scene) scene.add(rootGroup);

  const rocketIds = ["RKT-01", "RKT-02", "RKT-03", "RKT-04"];
  const vehicleIds = ["VEH-01", "VEH-02", "VEH-03", "VEH-04"];

  const padOffsets = [
    { x: -12, z: -10 },
    { x: 12, z: -10 },
    { x: -12, z: 12 },
    { x: 12, z: 12 }
  ];

  const rocketEntries = rocketIds.map((rocketId, idx) => {
    const pad = padOffsets[idx];
    const group = new THREE.Group();
    group.name = rocketId;

    const padMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(2.2, 2.5, 0.4, 18),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6, metalness: 0.4 })
    );
    padMesh.position.y = 0.2;

    const hullMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.65, 3.6, 14),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.3 })
    );
    hullMesh.position.y = 2.2;

    const noseMesh = new THREE.Mesh(
      new THREE.ConeGeometry(0.58, 1.35, 14),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3, metalness: 0.4 })
    );
    noseMesh.position.y = 4.65;

    group.add(padMesh, hullMesh, noseMesh);
    group.position.set(pad.x, 0, pad.z);
    rootGroup.add(group);

    return {
      id: rocketId,
      rocketId,
      padCode: `PAD-0${idx + 1}`,
      state: "PREFLIGHT_SIM_READY",
      flightProgress: Number((idx * 0.15).toFixed(3)),
      altitudeKmSim: 0,
      targetSector: "MRQA-QUANTUM-PORTAL-01",
      basePos: { x: pad.x, y: 0, z: pad.z },
      group,
      hullMesh
    };
  });

  const fallbackWaypoints = [
    { x: -18, z: 4 },
    { x: 18, z: 4 },
    { x: 0, z: -18 },
    { x: 0, z: 18 }
  ];

  const vehicleEntries = vehicleIds.map((vehicleId, idx) => {
    const islA = islands54[idx] || fallbackWaypoints[idx];
    const islB = islands54[idx + 1] || fallbackWaypoints[(idx + 1) % fallbackWaypoints.length];

    const group = new THREE.Group();
    group.name = vehicleId;

    const chassis = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.55, 2.4),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.45, metalness: 0.35 })
    );
    chassis.position.y = 0.55;

    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.45, 1.2),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25, metalness: 0.6 })
    );
    cabin.position.set(0, 1.0, -0.15);

    group.add(chassis, cabin);
    group.position.set(islA.x, 0.2, islA.z);
    rootGroup.add(group);

    return {
      id: vehicleId,
      vehicleId,
      corridorId: `CORRIDOR-0${idx + 1}`,
      previousCorridorId: null,
      targetMachineId: `SUBSEA-TBM-0${idx + 1}`,
      state: "PATROL_SIM",
      waypointIndex: idx,
      reassignmentCount: 0,
      phase: idx * 0.25,
      fromPos: { x: islA.x, z: islA.z },
      toPos: { x: islB.x, z: islB.z },
      group
    };
  });

  function updateFleet3D(dtSec = 0.016) {
    const dt = Math.min(0.05, Math.max(0, Number(dtSec) || 0));

    for (const r of rocketEntries) {
      r.flightProgress = Number(((r.flightProgress + dt * 0.04) % 1).toFixed(3));
      const liftY = Math.sin(r.flightProgress * Math.PI) * 8;
      r.altitudeKmSim = Number((Math.sin(r.flightProgress * Math.PI) * 120).toFixed(1));
      r.hullMesh.position.y = 2.2 + liftY;
      r.group.children[2].position.y = 4.65 + liftY;
      r.state = liftY > 0.2 ? "ASCENT_SIM" : "PREFLIGHT_SIM_READY";
    }

    for (const v of vehicleEntries) {
      v.phase = (v.phase + dt * 0.09) % 1;
      const x = v.fromPos.x + (v.toPos.x - v.fromPos.x) * v.phase;
      const z = v.fromPos.z + (v.toPos.z - v.fromPos.z) * v.phase;
      v.group.position.set(x, 0.2, z);
      v.group.rotation.y = Math.atan2(v.toPos.x - v.fromPos.x, v.toPos.z - v.fromPos.z);
      v.waypointIndex = Math.floor(v.phase * 10);
    }
  }

  function getRocketsSnapshot() {
    return {
      ...simMeta,
      rocketCount: rocketEntries.length,
      rockets: rocketEntries.map((r) => ({
        id: r.rocketId,
        rocketId: r.rocketId,
        padCode: r.padCode,
        state: r.state,
        flightProgress: r.flightProgress,
        altitudeKmSim: r.altitudeKmSim,
        targetSector: r.targetSector,
        canGeneratePropulsionEnergy: false,
        piiIncluded: false
      }))
    };
  }

  function getVehiclesSnapshot() {
    return {
      ...simMeta,
      vehicleCount: vehicleEntries.length,
      rovers: vehicleEntries.map((v) => ({
        id: v.vehicleId,
        vehicleId: v.vehicleId,
        corridorId: v.corridorId,
        previousCorridorId: v.previousCorridorId,
        targetMachineId: v.targetMachineId,
        state: v.state,
        waypointIndex: v.waypointIndex,
        reassignmentCount: v.reassignmentCount,
        canGeneratePropulsionEnergy: false,
        piiIncluded: false
      }))
    };
  }

  return {
    updateFleet3D,
    getRocketsSnapshot,
    getVehiclesSnapshot
  };
}import * as THREE from "three";
import { QW6_GUARDRAILS } from "../config/guardrails.js";

export const INTERNAL_HARDWARE_DEVICES = Object.freeze([
  Object.freeze({
    deviceId: "INTERNAL-SMART-TV-01",
    deviceType: "SMART_TV",
    title: "Quebec 5-Star Smart TV Hub",
    channels: Object.freeze(["YouTube", "Spotify", "Apple Music", "SABC TV", "Netflix", "DStv"]),
    powerDrawKwSim: 0.18
  }),
  Object.freeze({
    deviceId: "INTERNAL-LAPTOP-01",
    deviceType: "LAPTOP",
    title: "Architect & Telemetry Workstation Laptop",
    channels: Object.freeze(["MW-54 Blueprint", "Subsea TBM Grid", "Gateway 8787 Monitor", "YouTube"]),
    powerDrawKwSim: 0.09
  }),
  Object.freeze({
    deviceId: "INTERNAL-SMARTPHONE-01",
    deviceType: "SMARTPHONE",
    title: "Jupiter Founder Mobile OS Smartphone",
    channels: Object.freeze(["Founder Mobile OS", "Quantum Airport Pass", "Spotify", "Apple Music"]),
    powerDrawKwSim: 0.02
  }),
  Object.freeze({
    deviceId: "INTERNAL-CONSOLE-01",
    deviceType: "GAMING_CONSOLE",
    title: "Quebec V6 3D Simulation Gaming Console",
    channels: Object.freeze(["Mars 54-Island Sim", "10-Island Flight", "Subsea Bore Cam", "DStv"]),
    powerDrawKwSim: 0.22
  })
]);

function drawScreenCanvas(canvas, device, tickIndex) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const activeChannel = device.channels[tickIndex % device.channels.length] || "V6";
  ctx.fillStyle = "#0b1326";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);

  ctx.fillStyle = "#38bdf8";
  ctx.font = "bold 20px sans-serif";
  ctx.fillText(device.deviceType, 20, 38);

  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 17px sans-serif";
  ctx.fillText(activeChannel, 20, 72);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "14px monospace";
  ctx.fillText(`${device.deviceId} | ${device.powerDrawKwSim.toFixed(2)}kW`, 20, 102);
  ctx.fillText(`${QW6_GUARDRAILS.entity} DEMO`, 20, 124);
}

export function createInternalDeviceHardwareSuite(scene, options = {}) {
  const group = new THREE.Group();
  group.name = "qw6-internal-hardware-suite";

  const baseAnchor = options.anchor || { x: -30, y: 11, z: -15 };
  let paused = false;
  let elapsed = 0;
  let lastStep = -1;

  const units = INTERNAL_HARDWARE_DEVICES.map((device, idx) => {
    const unitGroup = new THREE.Group();
    unitGroup.name = `qw6-hw-${device.deviceId}`;

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 1.5, 0.22),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.5 })
    );
    unitGroup.add(body);

    const screenCanvas = document.createElement("canvas");
    screenCanvas.width = 320;
    screenCanvas.height = 148;
    drawScreenCanvas(screenCanvas, device, 0);

    const texture = new THREE.CanvasTexture(screenCanvas);
    const screenMat = new THREE.MeshBasicMaterial({ map: texture });
    const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.36, 1.26), screenMat);
    screenMesh.position.z = 0.12;
    unitGroup.add(screenMesh);

    unitGroup.position.set(
      baseAnchor.x + (idx % 2) * 3.4,
      baseAnchor.y + Math.floor(idx / 2) * 2.1,
      baseAnchor.z
    );
    group.add(unitGroup);

    return { device, screenCanvas, texture, unitGroup };
  });

  if (scene && typeof scene.add === "function") {
    scene.add(group);
  }

  function update(deltaSeconds) {
    if (paused || !Number.isFinite(deltaSeconds) || deltaSeconds <= 0) return;
    elapsed += deltaSeconds;
    const step = Math.floor(elapsed / 3);
    if (step !== lastStep) {
      lastStep = step;
      for (const item of units) {
        drawScreenCanvas(item.screenCanvas, item.device, step);
        item.texture.needsUpdate = true;
      }
    }
  }

  function setPaused(nextPaused) {
    paused = Boolean(nextPaused);
  }

  function dispose() {
    for (const item of units) {
      item.texture.dispose();
    }
  }

  return {
    group,
    devices: INTERNAL_HARDWARE_DEVICES,
    update,
    setPaused,
    dispose
  };
}
}