import * as THREE from "three";
import { QW6_DISTRICTS } from "../config/districts.js";

export function sampleTerrainHeight(x, z) {
  const ridge = Math.sin(x * 0.045) * Math.cos(z * 0.045) * 2.2;
  const swell = Math.sin((x + z) * 0.025) * 1.4;
  const riverDip = Math.exp(-Math.pow((z - Math.sin(x * 0.08) * 10) / 7, 2)) * -4.5;
  return Number((2.5 + ridge + swell + riverDip).toFixed(3));
}

export function createTerrainAndLandmarks(scene, extraBuildings = []) {
  const group = new THREE.Group();
  group.name = "qw6-terrain-landmarks";

  const terrainGeo = new THREE.PlaneGeometry(180, 140, 90, 70);
  terrainGeo.rotateX(-Math.PI / 2);

  const posAttr = terrainGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vz = posAttr.getZ(i);
    posAttr.setY(i, sampleTerrainHeight(vx, vz));
  }
  terrainGeo.computeVertexNormals();

  const terrainMat = new THREE.MeshStandardMaterial({
    color: 0x2d4a3e,
    roughness: 0.88,
    metalness: 0.08
  });
  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.receiveShadow = true;
  group.add(terrainMesh);

  const waterGeo = new THREE.PlaneGeometry(240, 200);
  waterGeo.rotateX(-Math.PI / 2);
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x0e4f6e,
    roughness: 0.25,
    metalness: 0.35,
    transparent: true,
    opacity: 0.86
  });
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.y = 0.5;
  waterMesh.receiveShadow = true;
  group.add(waterMesh);

  const colliders = [];
  const landmarkMeshes = new Map();

  for (const district of QW6_DISTRICTS) {
    const baseY = Math.max(0.6, sampleTerrainHeight(district.position.x, district.position.z));
    const accent = new THREE.Color(district.accentHex || "#38bdf8");

    const marker = new THREE.Mesh(
      new THREE.CylinderGeometry(1.4, 2.2, 4.5, 8),
      new THREE.MeshStandardMaterial({
        color: accent,
        roughness: 0.4,
        metalness: 0.2
      })
    );
    marker.position.set(district.position.x, baseY + 2.25, district.position.z);
    marker.castShadow = true;
    marker.receiveShadow = true;
    marker.userData = {
      districtId: district.id,
      slug: district.slug,
      name: district.name
    };
    group.add(marker);
    landmarkMeshes.set(district.id, marker);

    colliders.push({
      id: district.id,
      name: district.name,
      x: district.position.x,
      z: district.position.z,
      radius: district.collisionRadius
    });
  }

  for (const b of extraBuildings) {
    const y = typeof b.y === "number" ? b.y : sampleTerrainHeight(b.x, b.z);
    if (b.mesh && b.mesh.position) {
      b.mesh.position.set(b.x, y, b.z);
      group.add(b.mesh);
    }
    colliders.push({
      id: b.id,
      name: b.name || b.id,
      x: b.x,
      z: b.z,
      radius: b.radius ?? 3
    });
  }

  scene.add(group);

  function resolveHorizontalCollision(nextX, nextZ, entityRadius = 1.2, ignoreId = null) {
    let x = nextX;
    let z = nextZ;
    let collidedWith = null;

    for (const c of colliders) {
      if (ignoreId && c.id === ignoreId) continue;
      const dx = x - c.x;
      const dz = z - c.z;
      const minDist = (c.radius || 2) + entityRadius;
      const distSq = dx * dx + dz * dz;

      if (distSq < minDist * minDist) {
        const dist = Math.sqrt(distSq) || 0.001;
        const push = (minDist - dist) / dist;
        x += dx * push;
        z += dz * push;
        collidedWith = c;
      }
    }

    return { x, z, collidedWith };
  }

  return {
    group,
    terrainMesh,
    waterMesh,
    landmarkMeshes,
    colliders,
    sampleTerrainHeight,
    resolveHorizontalCollision
  };
}