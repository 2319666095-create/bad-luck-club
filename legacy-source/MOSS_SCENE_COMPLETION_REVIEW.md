# Moss Scene Completion and Forest Composition Fix

## Encounter priority
The existing code wrote accidentSeen when animation began, then used that saved flag to skip subsequent automatic introductions. A reload/interruption could therefore leave the event uncompleted but permanently suppressed. Older migrated seen flags can also intentionally suppress the scene. The original motion lasted only 1.4 seconds, without a visible down/recovery hold.

Now begin is a runtime latch, firstEncounterSeen is the completed-choice gate, and accidentSeen is written after the 2.8-second fall. The first conversation cannot be canceled before its choice. An interrupted unfinished event retries after reload. Trigger radius is 210 world units for BOTH birds. The visible timeline includes wrench slip, backward tilt, down hold and recovery before dialogue. The original approved body artwork, exact lines, two choices and physical once-only +0.5 Misfortune bump are retained.

Developer replay: open ?debug=1, H → Developer: replay Moss introduction. It resets only encounter-seen flags/runtime latch. Items, installations, repaired state, card data and bumpSeen/Misfortune stay intact. The first replay still presents both choices even if help was accepted; a rude response cannot revoke existing repair progress or repeat an already-recorded bump. For a genuinely first-time penalty test use a separate fresh profile. No whole-save reset is needed to replay the introduction.

## Ground floor
New reference-consistent transparent atlas: living bookcase/keepsakes, tea table/kettle/cup/books, balance scale, old storage boxes, round forest window, hanging lantern. Important existing furniture keeps its original ground coordinates and collision footprints. The tea-table render replaces its previous geometric helper. Living bookcase and lamps are wall dressing, leaving circulation unchanged. Existing chair/rug/workbench/tool shelves/storage/lift and motor remain. Continuous 40-unit rows of long staggered wood planks replace repetitive 80px floor squares. Wall/door boundaries, pickup locations and all lift controls remain.

## Attic
Balance scale art replaces the appearance of the existing attic-mechanism at (700,300), with a mat identifying its main area. It is a visual preview of the reference, not a newly implemented balance puzzle. Existing inspection response still indicates pending functionality. Clue desk, roof beams, old-map papers, notes board, window, lantern, illustrated boxes and equipment shelving complete the room's visual grouping. No new weights, answers or basement unlock were added. Existing attic arrivals/return remain.

## Forest composition
Full trees in added fill reduced 910 → 115; boundary trees 127 → 48 on current woodland data. Existing authored landmark trees unchanged. Clusters use a coarse deterministic mask with different sizes, rather than a uniform two-cell tree grid. Most deep fill is darker low shrub/fern layers behind players. Portal clearances and walkable-root exclusions remain. Foreground trees retain height-aware fading. This is tree-count reduction and layered recomposition, not another density increase.

## Verification
Final npm test: 222 passed; build passed; git diff --check passed. Tests cover the longer actual scene timeline, once-only bump and later help, interrupted pre-dialogue retry, reset preserving items/repair/bump, exact choice labels and keyboard/simulated-controller navigation of both options, plus previous collision-aware pickup/repair/lift, save, card and tutorial regressions. No physical controller or rendered browser walkthrough was performed.

Actual three in-game screenshots are NOT delivered. No browser/computer tool or supported Sites browser driver exists here. The Figma screenshot capability captures Figma nodes, not this game. A developer-only 'download actual scene screenshot' button now calls Phaser renderer.snapshot on the current real scene. Open ?debug=1, H → that button to download the exterior, ground and attic individually while playing; these capture canvas art, not DOM HUD. This helper itself is not a substitute for the requested three supplied images and has not been exercised in a real browser here.

## Manual route
1. Open /moss-completion/?debug=1, Continue after Mushroom, approach yard. H → replay Moss introduction. Bring both birds within 210; observe 2.8-second fall/get-up, then exact dialogue/choices.
2. Test Help with keyboard and rude option with controller on a separate fresh save. Check first-choice ownership, bump only on physical impact, no duplicate penalty, and later Help. Reset replay should preserve quest/items.
3. At Moss outside (1120,2020), download actual scene screenshot through H. Enter unchanged door near (960,1880); inspect all four zones and capture ground floor.
4. Collect original wrench/rope/peg, install in any order, hold separate handles and enter attic. Inspect scale/notes/window and capture attic. No new puzzle is expected.
5. Return/reload, verify repair, cards and tutorial flags. Check forest camera at former tree-wall locations, canopy fading, path clearances and independent controls.

## Changed files
src/systems/MossIntroduction.js; src/scenes/MossScene.js; src/main.js; index.html; src/world/InteriorScenery.js; src/world/ForestFill.js; src/world/ForestPresentation.js; src/art/ArtAssets.js; new src/world/MossRoomArt.js; new public/assets/props/moss-room-atlas.png; public/assets/manifest.json; scripts/package-review.mjs; tests/moss-introduction.test.js; tests/moss-scene.test.js; tests/ui2a.test.js; tests/art-assets.test.js; public/moss-completion-review.html; this report.

Remaining: requested screenshot delivery, actual visual/FPS review, physical-controller verification, and full attic balance mechanics (explicitly not implemented here). Generated supplementary art is provisional. Approved Pip/Peb/Moss art and movement code are unchanged in this pass.
