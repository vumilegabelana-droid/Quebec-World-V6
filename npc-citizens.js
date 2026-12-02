/**
 * Lightweight, procedural street NPCs for the Quebec World V6 Three.js demo.
 * No external models or network requests are required.
 *
 * Integrate after `scene` and `THREE` have been initialized:
 *   const streetNPCs = createStreetNPCs(THREE, scene);
 * In the existing animation loop, call:
 *   streetNPCs.update(deltaSeconds);
 */
export function createStreetNPCs(THREE, scene, options = {}) {
  const count = Math.max(0, Math.min(24, options.count ?? 12));
  const group = new THREE.Group();
  group.name = 'ProceduralStreetNPCs';
  scene.add(group);

  const skinColors = [0x8d5524, 0xc68642, 0xe0ac69, 0xf1c27d, 0x6f3b20];
  const outfitColors = [0x2457a6, 0x28745b, 0x9b3d38, 0x4b426f, 0xd39b25, 0x343e4a];
  const people = [];
  const roads = [-126, -84, -42, 0, 42, 84, 126];

  const material = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.88 });
  const skinMaterials = skinColors.map(material);
  const outfitMaterials = outfitColors.map(material);
  const shoeMaterial = material(0x20242a);
  const hairMaterial = material(0x29221e);

  function makeLimb(parent, mat, radiusTop, radiusBottom, length, y) {
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(radiusTop, radiusBottom, length, 6),
      mat,
    );
    mesh.position.y = y;
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  }

  for (let i = 0; i < count; i += 1) {
    const person = new THREE.Group();
    const skin = skinMaterials[i % skinMaterials.length];
    const clothes = outfitMaterials[i % outfitMaterials.length];
    const height = 1.55 + ((i * 13) % 28) / 100;
    person.scale.setScalar(height / 1.75);

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.25, 0.68, 8), clothes);
    torso.position.y = 1.05;
    torso.castShadow = true;
    person.add(torso);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), skin);
    head.position.y = 1.55;
    head.castShadow = true;
    person.add(head);

    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.155, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMaterial);
    hair.position.y = 1.59;
    person.add(hair);

    const leftArm = makeLimb(person, clothes, 0.075, 0.06, 0.55, 1.05);
    const rightArm = makeLimb(person, clothes, 0.075, 0.06, 0.55, 1.05);
    leftArm.position.set(-0.25, 1.05, 0);
    rightArm.position.set(0.25, 1.05, 0);
    leftArm.rotation.z = 0.16;
    rightArm.rotation.z = -0.16;

    const leftLeg = makeLimb(person, clothes, 0.09, 0.075, 0.68, 0.37);
    const rightLeg = makeLimb(person, clothes, 0.09, 0.075, 0.68, 0.37);
    leftLeg.position.set(-0.12, 0.37, 0);
    rightLeg.position.set(0.12, 0.37, 0);
    leftLeg.material = material((i % 3 === 0) ? 0x303f58 : 0x34363b);
    rightLeg.material = leftLeg.material;

    const leftShoe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.25), shoeMaterial);
    const rightShoe = leftShoe.clone();
    leftShoe.position.set(-0.12, 0.06, 0.05);
    rightShoe.position.set(0.12, 0.06, 0.05);
    person.add(leftShoe, rightShoe);

    const roadZ = roads[i % roads.length];
    const side = i % 2 === 0 ? -1 : 1;
    const phase = i * 1.71;
    const direction = i % 3 === 0 ? -1 : 1;
    const speed = 1.15 + (i % 4) * 0.18;
    const laneZ = roadZ + side * 7;
    person.position.set(-145 + ((i * 29) % 280), 0, laneZ);
    person.rotation.y = direction > 0 ? Math.PI : 0;
    group.add(person);
    people.push({ person, leftLeg, rightLeg, leftArm, rightArm, phase, speed, direction, laneZ, x: person.position.x });
  }

  let elapsed = 0;
  return {
    group,
    update(deltaSeconds = 0) {
      if (!Number.isFinite(deltaSeconds) || deltaSeconds <= 0) return;
      elapsed += Math.min(deltaSeconds, 0.05);
      for (const npc of people) {
        npc.x += npc.direction * npc.speed * Math.min(deltaSeconds, 0.05);
        if (npc.x > 150) npc.x = -150;
        if (npc.x < -150) npc.x = 150;
        npc.person.position.x = npc.x;
        npc.person.position.z = npc.laneZ + Math.sin(elapsed * 1.2 + npc.phase) * 0.12;
        const stride = Math.sin(elapsed * npc.speed * 3 + npc.phase) * 0.42;
        npc.leftLeg.rotation.x = stride;
        npc.rightLeg.rotation.x = -stride;
        npc.leftArm.rotation.x = -stride * 0.65;
        npc.rightArm.rotation.x = stride * 0.65;
      }
    },
    dispose() {
      scene.remove(group);
      group.traverse((object) => {
        if (object.geometry) object.geometry.dispose();
      });
      // Shared materials are disposed once after all meshes are removed.
      [...skinMaterials, ...outfitMaterials, shoeMaterial, hairMaterial].forEach((mat) => mat.dispose());
      people.forEach((npc) => npc.leftLeg.material.dispose());
    },
  };
}
