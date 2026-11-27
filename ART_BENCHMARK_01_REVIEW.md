# Art Benchmark 01 — implementation and limits

## Baseline and scope
Started from clean Visual Pass 01A commit 2e16b54. Existing Moss Phase 2E.1 quest and partial card/input work were inspected and preserved. The world used createPlaceholderBirds, circle/ellipse canopy layers in ForestPresentation, procedural WoodlandScenery Burrow and drawMoss. The UI used letter placeholders. This pass replaces those representative render paths with separate transparent illustrated assets; it does not replace scene layouts or interactive maps.

## Tools and references
- Figma connection was verified by an authenticated whoami response. Design/export capabilities exist, but no file was required or created; Figma is not claimed to have run the game or verified it.
- image_gen was available and actually used twice. The character production call received all three supplied images directly. The resulting 1536×1024 RGBA character atlas and 1536×1024 RGBA environmental atlas were visually inspected in the tool output. Pixel inspection confirmed real zero-alpha background pixels and high-alpha subjects (not a painted checkerboard).
- Approved sources found visually: official Pip/Peb sheet, official Moss sheet, forest/HUD direction image. The original image files were not mounted in attachments (only older text briefs exist there). public/assets/references/README.md records the gap. Downloadable original PNG/JPEG files are required to archive those sheets unchanged. Generated images are never passed off as original reference copies.

## Actual integration
- Six character frames: Pip front/rear-three-quarter, Peb front/rear-three-quarter, Moss repair pose and Moss expressive portrait. Bird bodies still measure 30×27; rendered image size 108×108, normalized foot anchor .96. Facing and lightweight bob/rotation reuse the existing movement state. Fallback primitive textures remain only for asset-load failure, not the intended normal render path.
- Moss uses the illustrated body at 154×154, the same portrait identity in dialogue, and the original physical event's timings/rotation. No quest outcomes, prose, triggers, item handling or persistence changed.
- Four tree variants (crooked, tall, branching, sapling), shrub/ferns/rocks and a tree-root Burrow building are separate frame assets. Environment frames have explicit rectangles to avoid neighboring artwork. All forest boundary vegetation and authored tree props use shared images; original forest geometry and collision remain.
- Moss's existing building slot is replaced at its existing coordinate. Entrance remains the existing invisible trigger. Larger trees use visual height in occlusion checks; player-relative ground depth remains the sorting rule.
- Sparse original SVG moss patches replace regular per-cell ellipse/grass strokes. Path stamps become contiguous irregular ribbons along existing paths. No terrain passability was changed.
- HUD Pip/Peb portrait crops and Moss's dialogue portrait now show the character atlas, replacing letters. Existing Visual Pass 01A panel hierarchy, fonts, HP/Misfortune values, Journal equipment and card fan remain.

## Actual tests
- npm test: 217 pass, zero fail. Original 213 regressions retained; four added asset tests cover frame bounds/idempotent registration, loader caching/local paths, actual Bird illustrated texture selection/stopped pose/body dimensions/depth, and tree/shrub asset selection/occlusion with immutable source bodies.
- npm run build passed, with the existing large Phaser bundle warning.
- git diff --check passed.
- Both generated PNGs are 1536×1024 RGBA. Character atlas: 875423 fully transparent pixels, 558974 pixels alpha >=240. Environment atlas: 730232 fully transparent pixels, 549911 pixels alpha >=240. Original PNGs are copied unchanged from generated_images.
- Atlas textures total ~12 MiB of decoded RGBA storage before GPU overhead; this is an estimate, not runtime performance validation.
- Browser screenshots, visual scene acceptance, FPS, audio and real controller tests were NOT performed. Sites-managed environment has no supported cua_repl.js or browser-control tool. No alternative browser was installed or fake screenshot produced. Generated asset sheets shown in chat are not before/after game screenshots.

## Exact playable preview / manual route
1. Open the public /art-overhaul/ path on the existing hostname. Continue a save after Mushroom victory; if needed complete Registration and the mandatory Mushroom encounter first. Use a separate browser profile for branch tests rather than deleting a desired save.
2. Follow Western Woods to Moss's yard: Moss (1120,2020), Burrow entrance around (960,1880). Check new bird silhouettes, four tree forms, shrub foliage, paths and the illustrated hollow-tree home.
3. Move keyboard and controller birds independently in four directions. Stop repeatedly, compare foot contact/shadows, walk behind trees and in front again. Test the same on two pads where available.
4. Approach Moss with both birds. Watch the repair/slip event and body rotation. Inspect the matching portrait during the unchanged conversation and both choices. On a separate fresh save verify the rude branch still causes one physical +0.5 Misfortune bump and can later accept Help.
5. Collect/install the existing parts, hold the two repair stations and enter attic. Leave/return and refresh; verify state preserved. Visit other existing interiors.
6. Open Inventory, equip both card copies, close and cast at the stump; check card fan, cooldown, elements and ownership. Check Mushroom combat on a separate fresh save.
7. Compare actual screenshots to baseline commit 2e16b54 with the same viewport, save, positions and camera. Capture one yard exploration image and one Moss dialogue image. These images are still outstanding; code tests cannot replace this review.

## Remaining assets and limitations
This is a visibly different render implementation awaiting actual browser review, not a completed whole-game final-art overhaul. Generated likeness/proportions need user/artist approval. Pip's rear frame is partly side-facing. There are no dedicated walk-cycle, attack, dodge, KO or Moss falling/recovering frames; existing transforms animate static art. Moss's painted held wrench and separate loose-tool effect need dedicated pose cleanup. Other NPCs, Mushroom, interiors, carts and some buildings remain procedural. Broader environmental rollout and FPS/occlusion tuning follow benchmark approval. Original reference-file archival and actual before/after screenshots remain blocked by the missing original file payloads/browser tool respectively.

## Files
New: ART_DIRECTION.md; this report; src/art/ArtAssets.js; tests/art-assets.test.js; public/assets/characters/canonical-atlas.png; public/assets/environments/forest-atlas.png; public/assets/environments/moss-patch.svg; public/assets/manifest.json; public/assets/{references,portraits,props,ui}/README.md; public/art-overhaul-review.html.
Modified: src/entities/Bird.js; src/scenes/WorldScene.js (asset preload/registration); src/scenes/MossScene.js (body rendering only); src/world/ForestPresentation.js; src/world/GreyboxRenderer.js; src/ui/Presentation.js; src/ui/theme.css; index.html; scripts/package-review.mjs; docs/CHARACTER_DESIGN_LOCK.md; docs/UI_ASSET_LICENSES.md.
All existing save, input, movement, combat, inventory, quest and transition modules are unchanged. Source archive includes original generated PNGs, license records and tests.
