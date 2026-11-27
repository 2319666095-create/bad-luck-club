# Visual Rendering Cleanup — source audit and verification

Scope: existing Woodland/Moss exterior and Moss ground floor. No new artwork, decorations, map coordinates, physics, portals, input bindings, quest rules or save schema.

## Ownership decisions

| Visible element / original source | Classification and action | Authoritative source now |
|---|---|---|
| Base green terrain and organic grassy clearings | Intentional terrain coverage, retained; these are not shrub silhouettes | ForestPresentation → ForestTerrain |
| Regular 3-cell SVG moss-patch grid plus second cell-based moss-patch pass | Superseded flat ground variation; removed both overlapping passes | Continuous terrain above |
| Masked, procedurally scattered Moss polygon masses | Obsolete benchmark experiment; removed implementation and caller. Its cell-shaped mask could expose square edges | Existing authored background foliage, unchanged |
| Tiled Moss Terrain polygons | Already suppressed; now explicitly marked runtimeRender:false with reason instead of hidden special-case | ForestPresentation |
| Global path strips and local Tiled Paths | Competing coverage/widths. Local polyline data retained for editing but runtime-disabled; global path coordinates retained, using the existing round-section brush instead of quadrilateral strips | ForestPresentation paths, one runtime pass |
| Ground leaf/pebble marks | Intentional detail, moved above the path instead of buried under it | ForestPresentation ground detail |
| Moss background shrubs (8), grounded trees (10), foreground trees/canopies (2) | Intentional spatial layering; all retained, no new placements | Each named layer in moss/exterior.tmj |
| Woodland distant shrubs (23), tree groups (47) | Intentional background vs grounded geometry; retained | woodland/forest.tmj |
| Burrow, yard bench/cart, woodland-tree-6 | Tiled sourceId already supersedes original prop record. Retained exactly once | Moss Tiled House/workshop and Trees |
| ForestFill, boundaryPlants, def.foliage, MossDressing yard | Already inactive when loaded authored Woodland/Moss maps exist. Fallback kept for other scenes / absent maps; not extra Woodland layers | Tiled in current Woodland |
| Other authored woodland props, rocks, bridges, signs/buildings | Distinct objects, not duplicate border dressing; kept | GreyboxRenderer dispatch → ForestProps / WoodlandScenery |
| Interior floor/planks, back/side walls, rugs/work mat | Intentional room structure and zone treatment, kept | InteriorScenery |
| Ground chair, tea table, workbench, shelf, motor | Atlas renderer returns early; primitive fallback is not painted underneath | InteriorScenery → ArtAssets / MossRoomArt |
| Ground crate/barrel/hatch and doorway | Existing structured, outlined procedural objects, not competing atlas copies. Retained | InteriorScenery |
| Extra boxes accent at (250,220) | Redundant storage silhouette over ground-crates at (220,220); removed accent, retained original crate and its collider | Authored ground-crates prop |
| Bookcase at (220,530) | Incorrect fixed background depth 159; now depth 530 with player proximity occlusion | MossRoomArt, registered with renderer occluders |
| Lift image | Image grounded at y385 but sorted at294; corrected to its unchanged ground pivot385; no portal/body change | InteriorScenery drawLift |
| Installed repair parts / gears / cooperation indicators | Intentional state overlays, kept; machinery overlay depth386 follows lift/motor instead of500 | MossLiftScene, independent inspector groups |
| Room scraps, boots, wall tool rail, warm local light | Intentional dressing, not replacement furniture; kept | MossDressing |
| Windows, lamps, attic boxes | Distinct fixtures, retained; wall decorations remain on back plane | MossRoomArt |
| Moss actor, held wrench/accident, pickups, mushroom gate | Stateful owners, not duplicate terrain; kept | MossScene, WorldObjects, MushroomForestScene |
| Characters, card/battle effects, HUD/dialogue | Existing owners/order retained | Bird, CardPresentation/BattlePresentation, DOM UI |

The audit covers current dispatch branches, including inactive fallback renderers. It does not classify every intentional overlap as a duplicate. No tree/shrub clusters were removed or relocated.

## Depth and anchors

Terrain -10000; trails -9998; ground litter -9997. Existing ground mats, lighting and shadows remain below grounded objects. Distant Tiled shrubs remain at -800, intentionally behind the playable plane. Tiled tree/building images use bottom-center anchor and their authored ground Y; world props and birds use body Y + half height. Foreground trees keep Y depth and existing player-behind transparency, not a fixed overlay that covers every character. Effects and UI retain their separate presentation planes.

The lift is still one atlas image, not split front/back art. Its corrected anchor depth and existing fade improve consistency but do not provide per-rail occlusion. This is a remaining asset/rendering limitation, not a claim of final visual quality.

## Developer layer inspector

Open /render-cleanup/ → Developer Test → Moss exterior or Moss ground floor. Expand **Render sources (developer)** at the top right. Toggle terrain, paths, named Tiled layers, furniture, room shell, room accents/dressing, Moss, interactables and repair overlays independently. **Show all sources** restores enabled sources while respecting gameplay-hidden objects. Disabled/obsolete sources are listed in this report, not recreated by a toggle.

Groups own display objects without Phaser Containers, preserving per-object Y-depth. Visibility state is separate from requested gameplay visibility and opacity. Scene recreation resets groups. No checkbox value enters normal or developer saves. Fresh Start/Continue do not install this panel. The inspector itself is a mouse/keyboard developer utility, not a new gamepad menu.

Existing developer Capture Scene exports the canvas; it excludes DOM HUD/panel. Capture Moss before entering, then the ground floor. For a genuine before/after comparison, use previous commit f72ae4009d25f4854e18d6d9b667e1a2f2ac9d0b at the same camera position and save state.

## Actual verification

- Automated suite: 246 tests passed. Includes nested/single source ownership, hidden-state restoration, no re-created assets when toggling, all retained Tiled image anchors rendered once, unchanged navigation/collision/portal definitions, bookcase occlusion, lift anchor/depth, scene registry reset; existing encounter, repair, save, input, card and transition tests also ran.
- Build: npm run build passed (map export, Vite, review/source packaging). The existing large Phaser chunk warning remains.
- Browser/manual/controller verification: **NOT performed**. No browser/cua capture tool is exposed; sites-preview reports the relay unavailable. No before/after game screenshots were produced. Visual acceptance is **unverified**.
- Required manual checks: compare exterior with each group isolated; walk both birds behind/in front of trees and bookcase; trigger Moss introduction and choices; enter, collect parts, install/repair, use lift and return. Test hybrid keyboard/gamepad and a normal Continue save separately. Verify HUD remains unchanged and no debug inspector appears in normal play.

## Exact changed files

Runtime:
- src/main.js
- src/ui/RenderInspector.js (new)
- src/world/RenderLayers.js (new)
- src/world/RenderOwnership.js
- src/world/GreyboxRenderer.js
- src/world/ForestPresentation.js
- src/world/MossLayout.js
- src/world/MossTerrainBenchmark.js
- src/world/InteriorScenery.js
- src/world/MossRoomArt.js
- src/scenes/MossScene.js
- src/scenes/MossLiftScene.js

Data, packaging, report, tests:
- public/levels/moss/exterior.tmj
- scripts/export-map.mjs
- scripts/package-review.mjs
- design/maps/crooked_forest_current_layout.json (regenerated rendering metadata)
- public/design/maps/crooked_forest_current_layout.json (public mirror)
- public/render-cleanup-review.md
- tests/render-cleanup.test.js (new)
- tests/cohesion.test.js
- tests/moss-terrain.test.js

No new assets. Existing source ZIP and editable map ZIP are rebuilt by the packaging script. Historical reports describe historical builds; this report supersedes the experimental Moss terrain benchmark report.
