# NPC & Drone Command Centre — prototype integration

The approved `feature/3d-layout-redesign` branch now includes `npc-command.html`, a responsive companion page using the submitted QBC command-centre structure and visual direction. It contains a local Three.js street preview with procedural pedestrian and bird-drone placeholders, three-city selector labels, layer visibility toggles, local start/pause/reset controls, and a bounded demo log.

## Scope and limitations

- This is a separate static demo page; it does not replace or rewrite `world-3d.html`.
- The command buttons only start, pause, or reset local visual animation. They do not operate real drones, moderate players, dispatch emergency services, or connect to a game server.
- NPCs are low-poly placeholders without AI, dialogue, pathfinding, collision avoidance, identities, or multiplayer behavior.
- Wildlife names are planning labels only and do not create animals or model real habitats.
- The page loads Three.js from a public CDN and requires internet access and WebGL.

## Preview and deployment

After this branch is merged to the deployment branch and GitHub Pages finishes publishing, open `npc-command.html` under the repository Pages URL. The new page has not been browser-tested or deployed by this commit; verify desktop and portrait mobile rendering, WebGL loading, controls, and console output before describing it as live.

To add a navigation button in `world-3d.html`, link to `npc-command.html` in the existing HUD. This commit deliberately leaves the current full-world page unchanged to avoid replacing its existing renderer or demo flows without a source-level patch and browser test.
