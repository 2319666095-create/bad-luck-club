# Moss exterior — editable Tiled layout

Open `exterior.tmj` in Tiled 1.10+; keep `forest.tsj` and `assets/` beside it. Images are exact rectangular slices of the existing approved forest/workshop atlases; no new character or environment designs. Tiled is not installed in the build environment; this file was authored programmatically and validated with Node tests, not opened in Tiled.

## Coordinates and editing

Full existing woodland coordinate space: 72 × 68 cells, 80 pixels/cell. Authored scope: x=480–1760, y=1200–2560. This is a replacement presentation for one area of the existing scene, not a new scene. Do not translate all layers to the origin. Tile object alignment is **bottom-center**: object x/y is the ground anchor. Width/height changes artwork only. Runtime depth is anchor y; image origin is (.5, 1). Existing art is loaded from the original atlases, using the tileset's fixed GID mapping. New tiles require adding the matching frame mapping in `MossLayout.js`.

Layers:
- Ground: hidden editor tile reference. Runtime now uses the continuous forest terrain underneath instead of an opaque rectangular area.
- Walkable: hidden navigation reference; original navigation cells retained. This is NOT a new navigation generator.
- Terrain: broad irregular polygon patches, color/depth custom properties.
- Paths: explicitly drawn polylines with width property. Keep them within walkable reference cells.
- Background foliage: dark, low-contrast shrubs behind gameplay. `background` and `tint` properties.
- Trees / Foreground canopies: individual illustrated trees, not a random-density pass. New roots must stay on blocked terrain; the existing tool-side tree retains its original collision.
- House and workshop: original house, bench and cart anchors, visuals replace the old renderer output.
- Collisions: exact existing rectangles. Runtime replaces matching original solids using the immutable `sourceKey`; editing x/y/width/height edits that collision. Do not delete `sourceKey`. Do not move the long boundary rows, since these cross the area's border. Existing NPC/item/portal coordinates remain authoritative in gameplay definitions.
- Interactions (reference only): hidden Moss, pickup and doorway footprints. Editing these guides does not relocate gameplay interactions.

Canopies fade to 48% while a bird is behind their footprint. Background foliage stays behind players. Both birds retain their original collision size; decorative images do not automatically add colliders. Original procedural fill/boundary plants and replaced props are suppressed by ground-anchor scope in this region; other woodland regions remain unchanged.

## Preview and validate

Run `npm ci`, `npm test`, `npm run dev` locally. The existing woodland scene preloads `/levels/moss/exterior.tmj`; change the map, save, and reload the game. Production build copies TMJ, TSJ and all images unchanged. Do not run a layout generator over your edits.

`npm test` validates Tiled JSON/image references, unique object IDs, collision equivalence, walkable reference and tree roots, in addition to existing gameplay tests. No Tiled GUI round-trip or actual browser screenshot was available during implementation.
