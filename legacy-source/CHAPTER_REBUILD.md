# Chapter One rebuild · terrain integration checkpoint

Branch `rebuild/chapter-one-visual` starts at original V1 `607d2ef79851502f54849d362c715e261eb9e8e1`. To compare or run the original side by side, use `git worktree add --detach ../v1-original 607d2ef`. This checkpoint does not complete the spatial, furniture or UI redesign.

## Editing

Open `public/levels/chapter/<scene>.tmj` in Tiled. Coordinates are pixels from the top left. Ground and Path use 40 px orthogonal tiles. The hidden Walkable reference layer records the V1 layout. Physical movement still follows the 80 px V1 navigation cells, static footprints and dynamic gates. Moving a route visually alone does not move the gameplay route.

The terrain atlas derives from four newly illustrated materials in `material-master.png` (generated for this rebuild). The embedded atlas tileset in each map points to `terrain.png`. Tiles combine a material variation and four corner masks. Dirt edge tiles use transparency. Both layers draw below actor shadows. Grounded images in Woodland use their bottom centre for placement and Y depth. Background masses use explicit background depth. Foreground objects participate in the existing bird occlusion test. The embedded collection links individual editor sprites under `../moss/assets/`. Runtime uses the approved forest and workshop atlases.

## Migration and ownership

| Registered scene IDs | Runtime owners at this checkpoint | Remaining migration |
|---|---|---|
| registration, mushroom-battle | ChapterTerrain for ground/path. RegistrationScenery, BattlePresentation and forest placement helpers for structures, boundaries and encounters. | Recompose both clearings, replace border vegetation placement and separate moving gate art from scenery. |
| woodland | ChapterTerrain draws Ground and Path. Woodland's chapter TMJ supplies 105 placed trees, forest masses, exterior and workshop pieces to the object renderer. Gameplay actors, props and gates still own their respective dynamic views. | Author distinct spatial layouts across the hub, east/west woods, northern route and ending area. Move remaining world props, navigation, triggers and spawns together. |
| moss-ground, moss-attic, moss-basement | ChapterTerrain for floor. InteriorScenery, MossRoomArt and MossDressing for walls, furniture and mechanical props. | Rebuild architectural shells, furniture, lift parts and room circulation. |
| nib-shop, hazel-treehouse, drizzle-hut | ChapterTerrain for floor. NpcInteriorScenery for fixtures, props and doors. | Rebuild individual rooms, entrances and walkability. |
| forest, town, branch, archives, cave, hq | Six additional registered V1 map definitions. Prepared map data only. Original runtime remains. | Check access from current story/developer routes and migrate scene-specific visuals and mechanics before retiring legacy owners. |
| All UI | Existing GameUI, dialogue, inventory, card fan, minimap and input handlers. RenderInspector adds developer-only static collision and portal outlines. | Illustrated chapter UI and viewport/controller regression. |

The active nine scenes bypass legacy forest base/paths and old interior floor painting. Woodland no longer fetches separate Moss and regional forest TMJs. Those historical files remain for the baseline export, tests and rollback. The old Phase 2F exporter describes the baseline, not a new chapter design. No complete legacy module was deleted. Combat telegraphs, pickups and gate graphics retain their original gameplay owners.

## Gameplay regression scope

Preserve independent input, shared camera, registration levers, mushroom battle/retry/reward, cards and cooldowns, inventory, HP/Misfortune, NPC choices, Moss lift, transitions and save-slot isolation. Locations, saves and narrative state IDs have not been remapped at this checkpoint. The northern landmark and attic scale should not be interpreted as verified playable boss or balance-puzzle implementations.

Run `npm ci`, `npm test`, then `npm run dev`. Use Developer Test → Moss exterior for the encounter and Developer Test → Crooked Crossroads for the hub. For the production build run `npm run build` and serve `dist` at the HTTP origin root. In the distributed ZIP serve the included preview directory instead.

Browser evidence includes 21 paired scene/location views in Chromium at 1120 × 720. These use a developer save, controlled camera and direct scene starts. A separate two-player keyboard test approached Moss, accepted the repair dialogue and traversed the house door both ways. Full chronological chapter traversal, physical gamepads, full-screen/resizing and spatial save migration remain open. Scene screenshots alone do not verify accessibility or completion.
