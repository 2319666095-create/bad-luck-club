# R.4A illustrated ground

Source: `public/levels/crossroads-r4a/ground-source.png`, generated with OpenAI ImageGen on 2026-11-27 from `layout-guide.png` and the project's approved `public/levels/04b/clearing.webp`. No third-party stock imagery. The user authorized reuse of the BLC art references. Generated original retained at `/workspace/generated_images/exec-56864688-b46d-42d1-a7fa-7a2e63c34374.png`.

The layout guide is an offline production reference, never loaded by the game. The ImageGen brief requested ground only, four connected routes at the existing coordinates, an asymmetric junction, quiet olive/moss grass, organic ochre trail edges, restrained texture, and earth around the existing independent tree base. Trees, roots, props, characters and UI were excluded.

Original raster: 1194 × 1317. Runtime export: 1550 × 1710 WebP, quality 94, Lanczos resize only; no procedural painting, overlays or recoloring.

## Runtime ownership

- `public/levels/chapter/woodland.tmj`: image layer **Crossroads illustrated ground**, bounds x 2080–3630 / y 2050–3760, texture `crossroads-r4a-ground`.
- `ChapterTerrain.preloadChapterTerrain` loads the raster. `ChapterTerrain.drawChapterTerrain` passes the explicitly tagged layer to existing `IllustratedScenery.drawIllustratedMap`.
- `drawIllustratedMap` accepts optional texture and world-size properties; Registration keeps the original filename keys and intrinsic sizing.
- `runtimeRender=false` prevents `MossLayout.drawMossLayout` from drawing this same layer again.
- Removed the active import/call to `drawCrossroadsBlockout`; its old file remains available for rollback.
- Cleared 58 nonempty legacy Path tiles intersecting the image footprint at source. Surrounding Path tiles remain.

## Scope and limits

Only ground was authored. Buildings, giant tree, bench, signpost, NPCs, collision, navigation, world dimensions, regions and gameplay data remain unchanged. Woodland boundaries are still the cleaned/sparse neighboring content; this is not a finished forest. Ground art itself does not define collision. The four painted route centers follow the established walkable connections. Later vegetation must communicate the existing non-walkable grass boundaries without changing those routes.

Rollback: `checkpoint/before-crossroads-illustrated-063f7cf` retains the complete previous blockout. Stable public demo is not targeted by this preview deployment.

## Verification

- Vite production build passed; existing bundle-size warning remains.
- Five targeted render ownership / bridge / camp checks passed.
- Runtime Chromium capture at 1366 × 768 and original gameplay camera: exactly one `crossroads-r4a-ground` image, no provisional ground/road render groups, no page errors or failed level requests.
- Both birds traversed all four regional routes and returned using simulated movement input through normal physics; bench, signpost and Trialer interaction dispatch passed. No gameplay file changes.
- Registration fresh-start regression: original `04b-clearing.webp` present exactly once, tutorial gate still closed.
- All pre-existing Tiled layers except Path match checkpoint 063f7cf exactly; map dimensions/tilesets/collisions unchanged.
