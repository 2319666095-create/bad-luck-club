# V1 Moss exterior benchmark

Base: original release 22, commit 3bebe70. Working branch: visual/moss-v1.
Open Developer Test → Moss exterior to reproduce the comparison. Fresh Start and
Continue use the same renderer. The old main branch remains available for rollback.

| Element | Owner in this benchmark | Isolation / depth |
|---|---|---|
| Ground and clearing | exterior.tmj Terrain polygons via MossLayout | World-pixel scope; terrain under paths. Clearing follows the western hollow and northeast opening of the spatial blueprint. |
| Dirt trails | exterior.tmj Paths via the existing continuous trail brush | Authored branches meet at the yard; door spur extends to the house base. |
| Outside terrain, trails and litter | ForestPresentation / ForestTerrain | MossGroundPass clips the three legacy Graphics draws to four rectangles outside the scope using one geometry mask. No concealed second floor inside. |
| Distant forest and understory | Tiled Background foliage | Existing illustrated shrub atlas, individually placed, background depth. |
| Trees, foreground, house and workshop | Named Tiled object layers and atlas frames | Grounded at bottom-center Y. Trees/props fade when birds walk behind them. Existing source IDs suppress duplicate generic prop views. |
| Additional physical yard objects | GreyboxRenderer / ForestProps | Existing barrel and other distinct props still use their own world record. |
| Procedural tree fill and fallback yard dressing | ForestFill, boundaryPlants, MossDressing yard | Existing dispatch bypasses these with authored maps loaded. |
| Interior floor, furniture, lit accents | InteriorScenery, MossRoomArt, MossDressing, MossLiftScene | Separate interior scenes retain existing owners; repair overlay reads gameplay state. |
| Birds, Moss, pickups, combat and cards | Bird, MossScene, WorldObjects, combat/card presentation | Existing dynamic views and effects. The mask only applies to legacy ground graphics. |
| HUD, minimap, dialogue, debug | GameUI, Presentation, DialogueLayout, RenderInspector | Existing DOM UI and developer controls. |

Edit public/levels/moss/exterior.tmj with the adjacent forest.tsj and assets.
The hidden Ground/Walkable layers and Collisions/Interactions metadata remain separate
from illustration. Keep sourceId and sourceKey stable. Character body dimensions,
solid objects, quest flags, scene destinations and device assignments use the
original gameplay code. World export: npm run build.

Install with npm ci (Node 22+, Python 3 for build packaging); run npm run dev.
Tests: npm test. Production: npm run build then npm run preview.

## Verification
246 Node tests passed. Production build passed with the existing Vite chunk-size
warning. Chromium Canvas, 1280×800: captured both branches from the same developer
Moss spawn and camera. Pip and Peb started the introduction, keyboard confirmation
accepted the repair quest, WASD and arrows moved both birds through the entrance,
and the ground-floor exit returned both to Woodland. The test observed scene IDs and
quest state. No physical controller or WebGL pass was performed. See docs/moss-v1/
for original game screenshots; Moss's animation phase differs between captures.
