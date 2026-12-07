# Phase 2B.1.5 — Moss’s Burrow visual blockout

## Scope
Draw-only upgrade on Phase 2B.1 (baseline 841cbd20db01cb9e35f90d1f7ff5fb4bda8337a1). No changes to input/calibration, movement, map definitions, collision bodies, interaction registry, camera, transitions, progression or save state. The forest's Moss entrance loses its flat debug portal rectangle; the existing physical burrow facade remains. Other forest rendering is unchanged.

## Visual implementation
`src/world/InteriorScenery.js` is a small set of Phaser Graphics drawing helpers, used by the existing GreyboxRenderer. Coordinates remain the established ground plane. Slightly skewed polygons, dark outlined front/top/side planes and deterministic contour variation provide an illustrated 2.5D appearance without external artwork or a new engine.

- Ground floor: pale floor boards and green plaster/timber wall; teal fringed living rug; repaired chair with backrest, seat and legs; table/cup; workshop floor treatment; workbench legs, lower shelf, tool board and loose tools; banded barrel, braced crates and stocked shelving. Moss is a small tortoise silhouette with shell, head, feet and scarf.
- Attic: aged wood boards, visible cutaway slanted rafters, pinned and table-top maps, stacked braced crates, equipment storage, geared mechanism with lever and rope. Lift has its own visible structure.
- Basement: blue-grey stone tiles and masonry, timber wall supports, segmented archive shelving with papers and colored files, records table, red-sealed Fate Exchange document/teal archive marker, storage crate and ladder. Lanterns add local warm translucent pools; the room remains readable without a global dark overlay.
- Doors: open frame, skewed timber lintel, side door leaf, handle and threshold. The large filled entrance trigger rectangle is not drawn.
- Lifts: planked platform, back posts, brace, beam, pulleys, side ropes and front posts. Back and front structures have separate ground depths; the platform remains below birds and their shadows.
- Basement: locked hatch retains timber planks, metal straps and lock. Developer-only bypass has a small standing DEV sign near the hatch. Basement return has a visible ladder. Invisible travel areas and cooperative requirements are identical to Phase 2B.1.

Reusable helpers include beam, box/crate, furniture, shelf, ladder, door, lift, interior prop, floor/wall treatment and portal rendering. The room treatment is authored for these rectangular burrow rooms; it is not a generic room-generation framework.

## Visibility and collision
Furniture is sorted at its ground footprint's front edge, matching Bird's y + h/2 convention. Long shelves render in individually sorted sections. Existing occlusion fading keeps a bird behind tall furniture readable. Grounding shadows are on a separate floor layer. Roofs and near walls are cut away to keep walkable space visible. Decorative ropes, lanterns and roof details create no collision bodies. Every original obstacle and safe arrival remains in the original map data.

Persistent room titles, prop labels and flat portal outlines are removed from the interior world view. Existing map/HUD floor names remain. Nearby interaction prompts are still controlled by the existing range/obstruction system. The small DEV sign is the only new persistent text in the interior renderer, and only exists when the explicit developer bypass is enabled.

## Files
- Created `src/world/InteriorScenery.js`.
- Modified `src/world/GreyboxRenderer.js` to route only Moss interiors to the kit, hide their old labels, render the Moss silhouette, and omit the exterior Moss debug rectangle.
- Created `tests/interior-rendering.test.js`.
- Created `PHASE_2B_1_5_REVIEW.md`.

## Validation
128 tests pass: the prior 122 tests (navigation, collisions, cooperative transitions, state retention, keyboard/gamepad, drift and calibration) plus six renderer tests. New tests exercise the full renderer for each floor, prove definitions/geometry are not mutated, check that static props do not duplicate on updates, check absence of old permanent labels, verify front/behind depth and occlusion, lift layer separation and segmented shelf depth ordering. Vite production build, JavaScript syntax check and git diff whitespace check pass. The existing Phaser bundle-size warning remains. No lint script exists.

Additionally, actual helper drawing commands were recorded into SVG and rasterized locally to inspect all three static room compositions. These images are renderer-derived static previews, not browser screenshots: they omit live players, camera, UI and interaction prompts. Inspection led to segmenting the long archive shelf, removing erroneous lower-wall openings on upper/basement floors, and adjusting plank treatment.

The Sites-required cua_repl browser tool is unavailable in this executor; no alternate browser-control route or preview server was used. Actual browser occlusion during movement, camera framing on devices and physical-controller behavior remain acceptance checks. Lighting is layered translucent geometry, not dynamic light/shadow simulation. Roofs are intentionally cut away; lift travel remains a scene transition without an animated lift ride. Art is procedural blockout, not final assets.

## Review controls
Normal URL is unchanged. For all floors use `?dev=forest&devBurrow=1`, follow the western trail to Moss's doorway, bring both birds near the entrance and press E / Enter / A. Ground/attic lifts and basement return use the same existing controls. The hatch remains locked in the normal route; the DEV sign identifies the optional developer bypass. Add `&inputDebug=1` only if input diagnostics are needed.

No puzzles, quests, dialogue trees, rewards, cards, combat, other NPC interiors or Phase 2B.2 work were added.
