# Phase 2F — Architecture stabilization and current-layout export

## Root causes and fixes

- The generic renderer allocated and drew Moss as an ordinary tiered NPC every frame, then MossScene hid it and drew a separate animated actor. RenderOwnership now assigns Moss exclusively to MossScene and the Mushroom barrier exclusively to MushroomForestScene. No hidden duplicate actor graphics are allocated.
- Tiled replacements were excluded by a hard-coded list of four prop IDs. Exclusions now derive from the active Tiled objects' sourceId properties. Other props retain one fallback chain; illustrated assets and geometric fallbacks are mutually exclusive, not layered. Standalone legacy map renderers remain supported rather than being rewritten.
- Tree/shrub texture bases used +8/+10 pixel offsets while depth used the body bottom; Moss similarly used a center-based image base and bottom-based depth. These now share the same ground anchor. Original physics and map coordinates are unchanged. Collision replacements retain their sourceKey; exact duplicate bodies are filtered.
- runtime.js loaded the normal save on module import, and all developer actions/pagehide/battle saves shared that normal destination. Startup is now explicit. A disabled-until-selected SaveRouting adapter covers every implicit save caller. Fresh Start resets the existing normal key only when selected. Continue restores it. Developer Test clones its state into a separate `bad-luck-club-dev-save-v1` slot; all subsequent autosaves, inventory changes, battle rewards, resets and pagehide saves go to that slot. The normal schema and key remain intact.
- The south return portal required a manual interaction despite being a connecting trail. It now uses the same both-birds / 0.4-second automatic transition condition as the outward trail. Return spawns at Registration's existing `forest` entry below its opened gate; outward spawns at woodland's `tutorial` entry before Mushroom. Neither spawn overlaps its destination exit trigger. Registration and Mushroom persistent gates remain independent.
- Runtime and map export now compose woodland using the same `createWoodland()` function, preventing export/runtime data drift.

## Startup menu

Every entry URL presents Fresh Start / Continue / Developer Test before Phaser launches. No deployment reset or pending-menu pagehide write occurs. Continue is disabled when no valid normal save exists. Keyboard arrows/W/S navigate, Enter/E confirm; assigned gamepad direction/A navigation is wired, not physically tested.

Developer Test provides Registration, forest entrance, Mushroom clearing, Crossroads, Moss exterior, ground floor and attic. Moss exterior resets only introductory playback flags in the TEST state, preserving items/repair and once-only bump flags. Attic testing does not grant a normal-save repair unlock. Pause identifies the current save mode. Existing input assignment/calibration settings are separate from progression.

## Export

- `design/maps/crooked_forest_current_layout.json`
- `design/maps/crooked_forest_current_layout.svg`
- Public copies at `/design/maps/`.

The JSON includes 15 scene definitions/dimensions, 80px coordinate conventions, actual generated navigation cells and boundary runs, static and conditional gate collisions, props/NPCs/quest pickups, entrances/portals/target entries, source render ownership, full authored forest and Moss TMJ layers, legacy inactive foliage, wildlife anchors, ground-patch generation rules and exact underlay positions. Procedural rendering helper paths are documented; time-dependent animation is not invented as fixed geometry. SVG is a labeled top-down planning diagram using actual coordinates and collision footprints, not an in-game screenshot or proposed redesign. No new artwork or decoration was created.

## Actual verification

242 Node tests pass. New tests check pending-save protection, Fresh/Continue, developer test write isolation, Moss reset isolation, export scene uniqueness and portal destinations/spawn safety, exact collision uniqueness, render ownership, and repeated outward/return travel with save/reload preserving both gate flags, inventory and exactly two Mushroom rewards. Existing movement/controller simulation, Moss quest/items/lift, inventory/cards, battle and scene suites also pass.

Build passes; existing large Phaser chunk warning remains. `git diff --check` passes. Browser tools are not exposed; `sites-preview status` reports `preview relay unavailable`. No manual browser walkthrough or physical-controller test is claimed. Startup-menu focus/appearance, complete traversal and render appearance still require browser verification.

## Changed files

Startup/save: `src/startup/StartupMenu.js`, `src/startup/StartupSession.js`, `src/state/SaveRouting.js`, `src/state/LocalSave.js`, `src/runtime.js`, `src/main.js`, `src/scenes/WorldScene.js`, `src/ui/GameUI.js`, `src/ui/theme.css`, `index.html`.
Rendering/navigation: `src/world/RenderOwnership.js`, `src/world/GreyboxRenderer.js`, `src/world/MossLayout.js`, `src/world/ForestPresentation.js`, `src/scenes/MossScene.js`, `src/world/RegistrationClearing.js`, `src/world/PlayableWorld.js`.
Export/checks: `scripts/export-map.mjs`, `design/maps/*`, `public/design/maps/*`, `tests/phase2f.test.js`, `package.json`, `scripts/package-review.mjs`, this report and its public copy.

## Manual acceptance route

Open `/phase2f/`. Choose Continue first to confirm existing items/progression. Reload and choose Developer Test → Moss exterior to replay the fall/choices; reload and Continue to confirm normal progress is unchanged. On a disposable normal save choose Fresh Start, complete Registration, enter forest, fight Mushroom, continue to Crossroads, walk both birds south through the opened Mushroom gate to y=5040, return automatically to Registration, then walk both north through the still-open tutorial gate. Confirm the battle does not replay and cards/items remain. Test Moss pickups, part installation, two-player repair hold and attic travel in the isolated test session. No further phase work is included.
