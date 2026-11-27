# Forest presentation and entry consistency

## Why the two links behaved differently

`?debug=1` and the public route use the same scenes, automatic encounter condition and localStorage key. The developer staging button explicitly clears `firstEncounterSeen` and `accidentSeen`, while preserving items/repair/rewards. The public route deliberately does not reset progress. Thus a completed encounter does not replay there. We cannot inspect the user's browser's actual save; this is the verified code path, not a claim to have read their flags. In debug Controls, an added status line now reports the actual first-meeting, fall, repair and bump flags.

Do not reset completed meetings automatically: this would repeat the story or threaten one-time consequences. Moss now has a subtle work/body/wrench loop after the meeting, and a calmer idle after repair, rather than remaining a static sprite. His collision/trigger positions are not animated.

`debug=1` previously disabled the `.production` body class, restoring legacy HUD layout. All modes now retain the same production HUD at upper left and minimap at upper right. Debug tools are additive. World labels require the explicit `labels=1` flag and no longer appear simply because debug is enabled. No input bindings, HP, Misfortune or save format changes.

## Forest art implementation

- Six new reference-conditioned illustrated landmark sprites: treehouse, merchant burrow, workshop, shelter, wooden gate and mossy ruin; integrated into existing woodland props. Canonical Pip/Peb/Moss art unchanged.
- Workbench/cart use existing approved workshop art. Signs, bench and barrel use inked structural drawings rather than fallback boxes. Pond shoreline and bridges have irregular bank/plank/rail structures. Exterior Nib/Hazel/Drizzle use their existing illustrated interior representation.
- Forest transition trigger rectangles and persistent placeholder labels are hidden; existing physical entrances, routes and prompt interactions remain.
- Ground renders continuous clearings and trail corridors from the existing navigation definitions instead of visible rectangular cells. Moss's old opaque rectangular ground tile layer is hidden.
- `public/levels/woodland/forest.tmj` defines 47 trees in named groups plus 23 distant foliage masses, replacing woodland procedural fill/border decorations. The existing local Moss `.tmj` remains in use. This is not an increased random tree count. Other non-woodland scenes retain their existing environment renderers.
- Flat 2.5D orthographic presentation: sprites anchored at the same ground plane, visible roof/top/side surfaces, contact shadows, y-based overlap, foliage fading behind birds. Art dimensions never change physical dimensions.

## Tests actually run

237 Node tests pass, including the production three-class scene update chain, automatic dual-bird approach using keyboard and simulated gamepad, both dialogue branches, once-only accident, later help, completed-save non-replay, post-meeting visual motion, original collision/item/lift/save regression coverage, atlas bounds, ground drawing and authored tree-root clearance. Build passes with existing Phaser chunk size warning; diff check passes.

Renderer/DOM tests use test doubles; they do not establish final visual acceptance. Physical controllers were not tested. Browser tools are not exposed; the managed preview relay remains unavailable. No actual in-game screenshot or measured FPS is supplied, and this pass does not claim a fully visually accepted finished forest. Tiled data is validated programmatically; Tiled GUI is unavailable. New art remains provisional until reviewed in the actual game. No 3D modeling software was needed or claimed to have been used.

## Preview

Public `/forest-cohesion/`. Developer `/forest-cohesion/?debug=1` uses identical HUD. Press H to see current Moss save flags, or stage the first meeting without deleting unrelated progress. Walk both birds toward Moss; 210px radius, 2.8s fall, then dialogue. On a completed save he continues his work; interact for repeat dialogue. The first player to advance the new meeting owns its choices. The one-time bump flag is preserved during debug replay, so previously penalized saves are not penalized again.

Use the same browser profile when comparing links because game progress is per browser and shared across paths. For a true fresh-save comparison use a separate browser profile; do not delete the main save.

Editable bundle `/levels/forest-editable.zip` includes both maps, tileset, images and READMEs. Sources `/source/bad-luck-club-art-overhaul.zip`.

## Files

Rendering: ArtAssets.js, ForestProps.js (new), ForestTerrain.js (new), ForestPresentation.js, GreyboxRenderer.js, WoodlandScenery.js, WorldScene.js, public/levels/woodland/forest.tmj and existing Moss map. Character idle: MossScene.js. UI: main.js, GameUI.js, Bird.js, index.html. New forest-landmarks.png and provenance manifest. Tests: art-assets, forest-finish (new), moss-scene, ui2a. Packaging: package-review.mjs. All are within the current project.
