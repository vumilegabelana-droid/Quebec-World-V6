/**
 * Quebec World V6 — World & Building Collision Engine
 * Entity: K2026244798 | Release: v6.0.0-demo1 | operating_demo: true | DISABLED_NON_SETTLEMENT: true
 * Drop-in ES module for world-3d.html, terrain-islands.js, vehicles-rig.js, and NPC rigs.
 */

export const QW6_WORLD_HALF = 1275; // 2,550u span (-1275 .. +1275)

export function createCollisionWorld(options = {}) {
  const halfExtent = options.halfExtent ?? QW6_WORLD_HALF;
  const edgePadding = options.edgePadding ?? 24;
  const minX = -halfExtent + edgePadding;
  const maxX = halfExtent - edgePadding;
  const minZ = -halfExtent + edgePadding;
  const maxZ = halfExtent - edgePadding;

  const circleColliders = []; // { id, name, kind, x, z, radius, yMin, yMax }
  const boxColliders = [];    // { id, name, kind, x, z, halfW, halfD, yMin, yMax }

  function addCircle({ id, name = id, kind = "BUILDING", x, z, radius = 12, yMin = -Infinity, yMax = Infinity }) {
    const entry = { id, name, kind, x, z, radius, yMin, yMax };
    circleColliders.push(entry);
    return entry;
  }

  function addBox({ id, name = id, kind = "WALL", x, z, width, depth, yMin = -Infinity, yMax = Infinity }) {
    const entry = {
      id,
      name,
      kind,
      x,
      z,
      halfW: Math.max(0.5, width * 0.5),
      halfD: Math.max(0.5, depth * 0.5),
      yMin,
      yMax
    };
    boxColliders.push(entry);
    return entry;
  }

  function clearByKind(kind) {
    for (let i = circleColliders.length - 1; i >= 0; i--) {
      if (circleColliders[i].kind === kind) circleColliders.splice(i, 1);
    }
    for (let i = boxColliders.length - 1; i >= 0; i--) {
      if (boxColliders[i].kind === kind) boxColliders.splice(i, 1);
    }
  }

  function clampToWorld(x, z, entityRadius = 1.5) {
    return {
      x: Math.max(minX + entityRadius, Math.min(maxX - entityRadius, x)),
      z: Math.max(minZ + entityRadius, Math.min(maxZ - entityRadius, z))
    };
  }

  /**
   * Resolves horizontal (X/Z) collisions against circles, AABBs, and world bounds.
   * Safe for players, ground vehicles (VEH-01), and patrolling NPCs.
   */
  function resolve(nextX, nextZ, entityRadius = 1.5, opts = {}) {
    const { ignoreId = null, y = 0, allowFlyThrough = false } = opts;
    if (allowFlyThrough) {
      return { ...clampToWorld(nextX, nextZ, entityRadius), collidedWith: null };
    }

    let x = nextX;
    let z = nextZ;
    let collidedWith = null;

    // 1. Circle / Cylinder Colliders (Buildings, Landmark Spires, Bridge Piers, Trees)
    for (const c of circleColliders) {
      if (ignoreId && c.id === ignoreId) continue;
      if (y < c.yMin || y > c.yMax) continue;

      const dx = x - c.x;
      const dz = z - c.z;
      const minDist = c.radius + entityRadius;
      const distSq = dx * dx + dz * dz;

      if (distSq < minDist * minDist) {
        const dist = Math.sqrt(distSq) || 0.0001;
        const push = (minDist - dist) / dist;
        x += dx * push;
        z += dz * push;
        collidedWith = c;
      }
    }

    // 2. Box / AABB Colliders (4-Wall Building Envelopes, Interior Partitions, Hangars)
    for (const b of boxColliders) {
      if (ignoreId && b.id === ignoreId) continue;
      if (y < b.yMin || y > b.yMax) continue;

      const clampedX = Math.max(b.x - b.halfW, Math.min(x, b.x + b.halfW));
      const clampedZ = Math.max(b.z - b.halfD, Math.min(z, b.z + b.halfD));
      const dx = x - clampedX;
      const dz = z - clampedZ;
      const distSq = dx * dx + dz * dz;

      if (distSq < entityRadius * entityRadius) {
        if (distSq > 0.00001) {
          const dist = Math.sqrt(distSq);
          const push = (entityRadius - dist) / dist;
          x += dx * push;
          z += dz * push;
        } else {
          // Inside the box: push out along the shallowest axis
          const penX = b.halfW - Math.abs(x - b.x) + entityRadius;
          const penZ = b.halfD - Math.abs(z - b.z) + entityRadius;
          if (penX < penZ) {
            x += (x >= b.x ? 1 : -1) * penX;
          } else {
            z += (z >= b.z ? 1 : -1) * penZ;
          }
        }
        collidedWith = b;
      }
    }

    // 3. World Bounds
    const clamped = clampToWorld(x, z, entityRadius);
    return {
      x: clamped.x,
      z: clamped.z,
      collidedWith
    };
  }

  /**
   * Registers the 4 perimeter walls of a building with an optional doorway gap on the front (+Z) face.
   */
  function addFourWallBuilding({ id, name = id, x, z, width, depth, wallThickness = 2.5, doorWidth = 10, yMin = -Infinity, yMax = Infinity }) {
    const hw = width * 0.5;
    const hd = depth * 0.5;

    // Back (-Z), Left (-X), Right (+X)
    addBox({ id: `${id}-BACK`, name, kind: "WALL", x, z: z - hd, width, depth: wallThickness, yMin, yMax });
    addBox({ id: `${id}-LEFT`, name, kind: "WALL", x: x - hw, z, width: wallThickness, depth, yMin, yMax });
    addBox({ id: `${id}-RIGHT`, name, kind: "WALL", x: x + hw, z, width: wallThickness, depth, yMin, yMax });

    // Front (+Z) split into two segments if doorway is open
    const sideWidth = Math.max(0, (width - doorWidth) * 0.5);
    if (doorWidth > 0 && sideWidth > 1) {
      addBox({ id: `${id}-FRONT-L`, name, kind: "WALL", x: x - hw + sideWidth * 0.5, z: z + hd, width: sideWidth, depth: wallThickness, yMin, yMax });
      addBox({ id: `${id}-FRONT-R`, name, kind: "WALL", x: x + hw - sideWidth * 0.5, z: z + hd, width: sideWidth, depth: wallThickness, yMin, yMax });
    } else {
      addBox({ id: `${id}-FRONT`, name, kind: "WALL", x, z: z + hd, width, depth: wallThickness, yMin, yMax });
    }
  }

  return {
    circleColliders,
    boxColliders,
    addCircle,
    addBox,
    addFourWallBuilding,
    clearByKind,
    clampToWorld,
    resolve
  };
}