# Procedural NPC integration — Québec World V6

This branch adds `npc-citizens.js`, a small Three.js helper that creates a configurable set of low-poly pedestrians using built-in geometry. It has no model or asset downloads and is intended for the demo only.

## Hook into `world-3d.html`

1. Import the helper alongside the existing Three.js module imports:

   ```js
   import { createStreetNPCs } from './npc-citizens.js';
   ```

2. After the world scene and its roads/sidewalks have been created, add the NPC group:

   ```js
   const streetNPCs = createStreetNPCs(THREE, scene, { count: 12 });
   ```

3. In the existing render loop, update the pedestrians before rendering. If the loop uses a Three.js clock, pass its delta in seconds:

   ```js
   streetNPCs.update(clock.getDelta());
   renderer.render(scene, camera);
   ```

   If a delta is already calculated, pass that existing value instead of calling `getDelta()` a second time.

4. Call `streetNPCs.dispose()` if the scene is torn down or rebuilt.

## Demo/test notes

- NPCs are procedural visual pedestrians; there is no pathfinding, dialogue, collision avoidance, identity, or multiplayer behavior.
- They walk along the prototype's street-edge lanes and wrap around at the ends of the block.
- Verify their placement against the actual sidewalk geometry before enabling them on the public Pages deployment. The lane coordinates are prototype assumptions based on the current street grid.
- Test desktop and portrait mobile performance, scene clipping, and accessibility before calling the change deployed or release-ready.
- Do not connect the NPCs to accounts, purchases, QBC, or player data.
