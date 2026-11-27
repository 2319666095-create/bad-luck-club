# Phase 2D.4 — Art Cohesion Pass A

## Scope
Started from clean Art Benchmark 01 commit 58a35b9. No new quest, map layout, input mapping, save schema, movement rule or inventory/card rule. Focus is Crooked Forest dressing, both birds' motion, Moss yard and existing ground-floor workshop. Existing attic lift art shares the prop atlas; no new attic puzzle.

## Implemented
### Forest fill
`ForestFill.js` generates deterministic tree/shrub clusters throughout nonwalkable woodland cells, beyond the boundary ring. Roots of all added trees AND shrubs avoid walkable cells, NPC/pickup clearances (180 units) and portal approach rectangles (130/160 extra units). Existing four illustrated tree variations use variable scale, darker tint and the existing foreground fading. Batched grounding shadows and sparse broad SVG ground patches cover the old flat deep-green backdrop. Existing readable paths remain. Extra dressing adds no collision bodies or interactions.

### Player animation
A new transparent 1536×1024 atlas has eight reference-conditioned poses: Pip and Peb, front/rear-three-quarter, two phases each. It preserves the established birds' goggles, crests, scarves, colors and gear. The generated phases alone did not convincingly alternate legs, so the integrated renderer uses lightweight overlapping upper-body/left-leg/right-leg source regions. Feet independently alternate a five-unit lift and a small swing; body bounce and scarf/wing pose differences accompany the gait. Approximately 340ms per stride; phase offsets keep the birds independent. Idle uses the previous full character artwork with 1.2% breathing stretch anchored at the feet. Stopping hides leg layers and immediately returns to idle; no velocity or position integration occurs in animation. Collision remains 30×27. No skeletal engine or dependency added.

This is a first-pass cutout gait, not a finished eight-direction walk cycle. Rear poses remain partly side-facing. Joints, sprite registration, foot contact and motion feel still require real browser review; automated service doubles do not establish that it looks good.

### Moss yard and workshop
A second 1536×1024 transparent atlas was generated with the existing forest artwork as its reference: repair workbench with tools, open storage shelving, patched armchair, walk-on cargo lift, exposed winch/gears, repair cart. These replace renderings at the original functional object coordinates. Yard tool bench and cart are integrated, with a hanging wrench sign, worn stepping stones and low wood/tool scraps. Interior furniture, shelving and motor use the illustrated atlas, retaining their original hitboxes. Lift art has an open central platform and is behind the birds; existing repair installation overlays, spinning repaired gear, sound and access logic remain. A crossed hanging tag marks the unfinished motor and disappears when repaired.

Ground-floor floor/wall colors now use earthy ochre/olive/dark teal, fewer tiny grain strokes, a separate entrance mat, living rug, workshop floor stain, tool rail, hanging cloth, boots and a local amber workbench light pool. Additional dressing is shallow floor/wall art and adds no blockers. Basement hatch, everyday table, crates and barrels retain the prior structured hand-drawn helpers; this pass does not pretend every prop is newly raster-illustrated.

## Verification
- npm test: 220 tests passed (217 before this pass). Existing tutorial, battle, card/equipment, hybrid/two-pad simulations, Moss branches/repair, save migration and transition checks remain.
- Added tests verify deep fill is deterministic and clear of all walkable cells/NPCs/portals, opposite feet lift in alternating phases, idle breath changes presentation without coordinates/velocity/body changes, and functional illustrated workshop props retain anchors/depth. Existing asset tests now cover 42 frames and five cached asset loads.
- npm run build passed; existing Phaser bundle-size warning remains. git diff --check passed.
- New PNGs are original generated assets with alpha, copied unchanged. Source atlas rectangles are in bounds. No image-generation output is claimed as a gameplay screenshot.
- Actual browser playthrough, screenshot, controller hardware, FPS and visual acceptance have NOT been performed. The available screenshot tool is for Figma nodes, not the Phaser game; no supported Sites browser driver/cua_repl.js exists in this workspace. The specifically requested actual finished-interior screenshot is therefore NOT delivered and remains an unmet acceptance item.

## Preview and manual acceptance
Open /phase2d4/ on the existing public hostname, retaining localStorage. Continue a save after Mushroom victory. Reach Moss outside at (1120,2020), entrance near (960,1880). Check the wider camera for formerly bare nonwalkable green areas, walk both birds in all directions then release the stick, and observe breathing while idle. Check foreground fading and route/trigger readability.

Enter the same Burrow door. Inspect the workbench at (1010,650), storage at (1090,220), chair at (280,660), motor at (1055,340), and lift at (940,340). Collect existing parts, install them, hold separate stations at (830,445)/(1050,445), then enter attic. Check repaired visuals and reload persistence. Verify Inventory/equipment and stump casting remain independent. Test keyboard+pad and two pads if available.

Capture an ACTUAL in-game screenshot after entering `moss-ground`, with HUD and both birds visible, at normal camera scale; capture a second after repair if possible. Inspect cutout seams, readable light/dark separation, exit clearance and opaque canopy coverage. This is the exact remaining screenshot step, not a claim that a concept illustration satisfies it.

## Remaining limits
Browser visual/FPS validation and requested interior screenshot remain outstanding. More forest instances increase rendering cost; deep shadows are batched, assets are shared, but no measured FPS claim is made. Generated art remains provisional pending fidelity review. Idle uses body breathing, not a new blink animation. Attack/dodge/KO/Moss fall remain earlier transforms. Some existing interior props still use hand-drawn geometry. No new quest or full-world redesign was undertaken.

## Files
New: src/art/BirdMotion.js; src/world/ForestFill.js; src/world/MossDressing.js; tests/cohesion.test.js; public/assets/characters/walk-atlas.png; public/assets/props/workshop-atlas.png; public/phase2d4-review.html; this report.
Modified: src/art/ArtAssets.js; src/entities/Bird.js; src/world/ForestPresentation.js; src/world/GreyboxRenderer.js; src/world/InteriorScenery.js; src/scenes/MossLiftScene.js (unfinished-state tag only); tests/art-assets.test.js; public/assets/manifest.json; index.html; scripts/package-review.mjs; ART_DIRECTION.md.
