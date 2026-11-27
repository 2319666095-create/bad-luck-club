# R.2 Woodland environment strip-down

## Removed map layers

- `public/levels/chapter/woodland.tmj` ground and images — `Ground`, `Western terrain`, `Regional deep woodland`, `Crossroads style ground`, `Crossroads style canopy`, `Crossroads landmark floor`, `Regional connector surfaces`.
- Woodland object groups — `Distant forest masses` (8), `Background foliage` (20), `Trees` (10), `Foreground canopies` (2), `Regional woodland structure` (53), `Regional secondary understory` (27).
- Woodland `Authored tree groups` — removed IDs 38 and 49–67. Preserved the seven authored Forest Entrance and Mushroom Pass trees (24–27 and 29–31), all 50 `Mushroom Pass planting` objects, and the original `Mushroom Pass trail` image.
- `public/levels/chapter/forgotten-camp.tmj` — removed `Camp terrain` and placements 2–25 from `Camp trail and shelter`. Tent placement 1 remains.
- Retired Woodland tilesets `Crossroads understory`, `Crossroads local paper-cut trees`, and `Eastern Woods sprite alpha repairs`. Removed unused tile entries from the other object libraries, including the six `Regional woodland groves` entries surrounding the retained Spore Stump.

## Runtime changes

- `src/world/ChapterTerrain.js` — retired `preloadWoodlandGround` and the rejected Western, Crossroads and Camp loads. Woodland draws its existing `Path` tile layer. The approved Pass image retains its own source. Forgotten Camp loads the tent.
- `src/world/MossLayout.js` — retired `drawWoodlandGround`, `isWoodlandGroundSource`, and the old tile-block, polygon, and procedural polyline drawing branches. Contact ellipses now require the authored layer flag, set only on the retained Pass and entrance tree groups. Occlusion remains independent. The renderer honors the existing named Moss burrow, tool-bench and cart frames.
- `src/world/GreyboxRenderer.js` — removed the Moss yard fallback call, kept the legacy boundary and forest-fill branches out of Woodland and Camp, and stopped rendering the decorative `woodland-tree-*` props outside the Pass. The R.0 rollback had already removed the Crossroads pilot.
- `src/world/ForestProps.js` — kept the building and interactive-prop visuals, appropriate contact shadows and Bramble's pixel-alpha occlusion as shared functionality.

## Archive

The following original paths were moved unchanged under `design/archive/r2/`:

- `public/levels/chapter/woodland-surfaces/woodland-surface-0-0-0.webp`
- `public/levels/chapter/woodland-surfaces/woodland-surface-0-0-2048.webp`
- `public/levels/chapter/woodland-surfaces/woodland-surface-0-0-4096.webp`
- `public/levels/chapter/woodland-surfaces/woodland-surface-0-2048-0.webp`
- `public/levels/chapter/woodland-surfaces/woodland-surface-0-2048-2048.webp`
- `public/levels/chapter/woodland-surfaces/woodland-surface-0-2048-4096.webp`
- `public/levels/chapter/woodland-surfaces/woodland-surface-0-4096-0.webp`
- `public/levels/chapter/woodland-surfaces/woodland-surface-0-4096-2048.webp`
- `public/levels/chapter/woodland-surfaces/woodland-surface-0-4096-4096.webp`
- `public/levels/chapter/woodland-surfaces/woodland-surface-1-0-2048.webp`
- `public/levels/chapter/woodland-surfaces/woodland-surface-1-2048-2048.webp`
- `public/levels/chapter/woodland-surfaces/woodland-surface-2-0-2048.webp`
- `public/levels/chapter/woodland-surfaces/woodland-surface-2-2048-0.webp`
- `public/levels/chapter/woodland-surfaces/woodland-surface-2-2048-2048.webp`
- `public/levels/west/camp-ground.webp`
- `public/levels/west/connector-surfaces.webp`
- `public/levels/west/crossroads/east-birch.webp`
- `public/levels/west/crossroads/east-oak.webp`
- `public/levels/west/crossroads/east-wind.webp`
- `public/levels/west/crossroads/landmark-floor.webp`
- `public/levels/west/crossroads/root-undergrowth.webp`
- `public/levels/west/crossroads/style-birch.webp`
- `public/levels/west/crossroads/style-canopy.webp`
- `public/levels/west/crossroads/style-ground.webp`
- `public/levels/west/crossroads/style-oak.webp`
- `public/levels/west/crossroads/style-wind.webp`
- `public/levels/west/integration/birch.webp`
- `public/levels/west/integration/bracken.webp`
- `public/levels/west/integration/canopy.webp`
- `public/levels/west/integration/hazel.webp`
- `public/levels/west/integration/oak.webp`
- `public/levels/west/integration/pine.webp`
- `public/levels/west/integration/regional-ground.webp`
- `public/levels/west/integration/wind.webp`

The archived R.2A implementation also includes:

- `scripts/compose-woodland-ground.py`
- `src/world/WoodlandGround.js`
- `src/world/woodland-surfaces.json`

Shared atlases remain available to the game and legacy design sources. The original Tiled arrangements are recoverable at `checkpoint/r2-before-environment-strip` (`d8c36f9`).

## Retained gameplay and known gaps

World sizes, the retained Path tile data, hidden walkability and collision layers, portal metadata, and essential object placements are unchanged. Removed tree visuals still leave their original blocking footprints. The Unlucky Tree retains its existing legacy sprite because it marks an inspectable gameplay destination and this pass has no replacement art. The bridge, animated western river, pond, buildings, and workshop props remain in place.

Crossroads, Western Woods, Moss exterior, and Forgotten Camp contain areas without ground artwork. Remaining dirt tiles are provisional and can end abruptly. The chapter map and movement data still describe those routes.
