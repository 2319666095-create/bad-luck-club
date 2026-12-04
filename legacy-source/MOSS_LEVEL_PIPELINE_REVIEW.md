# Moss level pipeline and encounter repair

## Implemented

The existing woodland scene now loads `public/levels/moss/exterior.tmj` through Phaser's JSON loader. `forest.tsj` and ten image-collection tiles make it directly editable in Tiled. Individual image files are lossless slices of the already approved forest/workshop library, plus two flat editor ground/reference tiles. No character art was changed. The original level coordinate system is 80 world pixels per grid cell.

The bounded exterior (480,1200)–(1760,2560) replaces procedural tree/fill placement with explicit ridge, west framing, east bend and foreground tree groups, broad background foliage, clearing terrain and three route polylines. The original house, tools, cart, source tree and their interaction/collision positions are retained. Other maps/interiors were not redesigned. See `public/levels/moss/README.md` for layer semantics and editing constraints. Runtime consumes the authored collision rectangles; equality with the prior bodies is tested.

## Reproduced failures and repairs

1. **Two inputs in the same production update:** first interaction starts `slip`; a second interaction in that same frame formerly received the repeat dialogue because `begin()` was already latched. The UI pauses the game, so `mossAnimation` stops advancing. Now interactions are ignored while an animation, transition or dialogue owns playback. The regression calls the real WorldScene → MushroomForestScene → MossScene update chain with both keyboard E and simulated gamepad A in the same frame.
2. **Legacy migration:** `accidentSeen` was incorrectly sufficient to migrate `firstEncounterSeen=true`, including unfinished introductions. Legacy completion now requires evidence of accepting help or receiving the rude-branch bump. Existing modern completion flags are intentionally preserved; use the developer-only reset for those saves.
3. **Controller continuation:** the automatic introduction used player 0 as its owner. The first advancing player now claims this specific introduction; their choice and follow-up dialogue/physical consequence retain the same owner. Previously the callback could reopen a follow-up for player 0 even after player 1 chose. A simulated controller rude-branch integration test exposed this and now passes.

The 2.8-second wrench slip, backward rotation, held fallen pose and recovery remain. Dialogue cannot start early during the fall. The existing help quest and one-time physical +0.5 Misfortune (no HP damage) remain; no new quest logic or save schema.

## Developer replay, without deleting saves

Open `/moss-layout/?debug=1`, press H, select **Developer: stage Moss introduction (keep quest/items)**. From outside, the reset stages both birds south of Moss; walk both north. From another scene it returns both to the existing Moss entrance, in encounter range. The tool clears only `firstEncounterSeen`/`accidentSeen` and runtime playback state. It retains help/repair state, installed parts, inventory, cards, Mushroom victory and `bumpSeen`. A replay of an already penalized save therefore does not add another +0.5. Use a separate browser profile for a genuinely fresh alternate-branch test; never delete the main save.

Advance with E / Enter / assigned gamepad A. The first confirmer owns the choices; choose with their vertical movement/D-pad, then confirm. Helping activates the existing quest. Refusing plays Moss's reaction, then the rebounding wrench, then permits a later help offer. Keep both birds within 210 pixels; one bird alone must not trigger it.

## Verification actually run

- 232 Node tests pass: entire prior suite plus Tiled structure/resources, collision equality, root placement, legacy save handling, full production scene-update-chain automatic two-bird approach, both branches with keyboard and simulated controller, later help, simultaneous interaction regression, and real keyboard/stick movement from collision-safe developer staging positions into the two-bird trigger.
- The integrated tests substitute Phaser drawing/camera/audio and a minimal DOM; they do not prove rendered animation quality. They do not test a physical controller.
- `npm run build` passes (existing Phaser bundle-size warning remains).
- `git diff --check` passes.
- Tiled executable unavailable; no Tiled GUI round-trip performed.
- No actual in-game screenshot or browser gameplay verification delivered. Selected cloud environment reports remote desktop enabled/state unknown, but no desktop JS/browser tool is exposed. `sites-preview status` fails: `preview relay unavailable: No such file or directory`. No replacement concept image is presented as evidence.

## Still required for acceptance

Actual browser walkthrough and screenshot of the authored exterior; visually assess clearing, canopy fades and animation. Verify both dialogue branches on a physical controller, item pickup and indoor lift transitions. The unchanged existing artwork still uses a rotated Moss pose for the fall rather than dedicated falling animation frames. No claim that visual acceptance is complete.

## Files

`src/world/MossLayout.js`, `public/levels/moss/*`, `src/scenes/WorldScene.js`, `src/world/GreyboxRenderer.js`, `src/world/ForestFill.js` integrate the level data. `src/scenes/MossScene.js`, `src/systems/MossIntroduction.js`, `src/systems/MossRepair.js`, `src/systems/DialogueSession.js`, `src/ui/GameUI.js`, `src/main.js`, `index.html` repair/replay the encounter and preserve its input owner. Tests: `tests/moss-layout.test.js`, `tests/moss-scene.test.js`, `tests/ui2a.test.js`. Packaging: `scripts/package-review.mjs` includes editable map formats and the `/moss-layout/` route.
