# Phase 2B.2 — NPC interior environments

Built on d4dc72c08b9a864e205d8fd62062357a24d7ff1a (Site version 6). Three illustrated interiors reuse WorldScene, geometry/collision, InteractionSystem/WorldObjects, TransitionSystem and the Moss graphics kit. No controller, movement, transition, save-schema or camera changes; no new dependencies or external art.

## Locations
- **Drizzle’s Hut / Soggy Hollow:** the existing `hollow-door` sign is replaced with an illustrated crooked hut facade and wooden door, at the same location. Compact 8×7 tile room with blue-green timber, a rainy forest window, high-water mark, puddles, bucket, raincoat/boots, table with cup and kettle, worn chair, kitchen jars, elevated crate and whiskered otter with tail/scarf.
- **Nib’s Shop / Western Woods:** existing `nib-home` burrow doorway reused. Wide 9×6 tile shop with a clear aisle before a paneled counter, balance scales, bottles, closed coin box, stocked jar shelves, patchwork sacks, woven produce basket, crates and hanging merchant pictogram sign. Nib has a mole snout, small ears, broad clawed paws and merchant apron.
- **Hazel’s Treehouse / Western Woods:** existing treehouse facade/ladder reused. Stepped room silhouette formed by overlapping authored rooms, with plank floor, forest window, rope framing, postal desk/quill, tied envelopes, route board/red thread, mail rack, stacked parcels and ladder exit. Hazel has a bushy tail and courier satchel.

All props are drawn with outlined skewed polygons, layered faces and details; none use generic labeled placeholder blocks. Ground footprints determine depth; tall props use existing behind-player fading. Draw-only wall fixtures, rugs, rain marks and details add no blockers. No persistent object labels or visible trigger rectangles are painted across the rooms.

## Integration and controls
`connectNpcInteriors` copies the current forest definition after the existing Moss connection. It retains paths/clearings, old landmarks, all Moss data and the unfinished Mushroom gate. Exterior NPC messages point to the now-open nearby doors. Named forest return arrivals are safe, separate and outside triggers.

Both birds must be near the same doorway/ladder. Either player presses P1 E, P2 Enter, or gamepad A/Cross. Existing interaction-driven travel validates the pair, locks duplicate transitions, stops bodies, releases keyboard state and starts the named target scene. No simultaneous button timing is required. Map/current-area UI shows the correct new location name, using the existing layout. Repeated visits use existing GameState areas/visited sets.

Normal URL and access policy remain unchanged. The unfinished tutorial gate still requires the established Developer Preview flow to explore the main forest. `?dev=forest` is the convenient forest review URL. From the crossroads: west/southwest for Nib, northwest via Hazel’s clearing for Hazel, northeast toward B · HOLLOW for Drizzle. `&devBurrow=1` remains available for the existing Moss basement test; it is unrelated to the three new interiors. Existing browser-local controller calibration remains effective.

## Files
Created:
- `src/world/NpcInteriors.js`: three compact scene definitions, inspectable objects/NPCs, paired arrivals and nonmutating forest connections.
- `src/world/NpcInteriorScenery.js`: room/facade drawing, tea/rainwear, merchant/postal props, animals and physical exits.
- `tests/npc-interiors.test.js`: seven navigation/integration/state tests.
- `PHASE_2B_2_REVIEW.md`: this report.
Modified:
- `src/main.js`: registers the three scenes and forest connections.
- `src/world/GreyboxRenderer.js`: routes new illustrated interiors and hut facade to their drawing functions; suppresses their old-style labels/trigger outlines.
- `src/world/InteriorScenery.js`: exports four existing drawing primitives for reuse; existing Moss drawing behavior unchanged.
- `src/ui/GameUI.js`: adds location names to the existing area-name mapping.
- `tests/interior-rendering.test.js`: includes all three new rooms in full renderer/nonmutation/no-duplication checks.

## Verification
138 Node tests pass (prior 128 + 7 integration/navigation + 3 complete room-rendering tests). New coverage:
- Safe separated arrivals, no spawn overlap with exits, routes for both birds to exits and every furniture/NPC inspection approach.
- Reachable paired entrance positions from forest crossroads and safe return routes.
- Real interaction registry travel intents, incomplete-party rejection, no automatic trigger and repeat-transition lock.
- Keyboard E and gamepad A edges feeding existing travel handling; prior P2/mixed controls/drift/calibration suites retained.
- Actual NPC responses explicitly defer Phase 2C, without rewards or transactions.
- Existing forest landmark reachability preserved relative to baseline (including intentionally locked Mushroom Pass); unchanged Moss portal/facade, path/clearing data, unrelated state and revisit registry uniqueness.
- Full drawing paths for all new rooms, finite geometry, no scene-definition/collider mutation and no static-object duplication on repeated updates.

Vite production build, node syntax checks and git diff whitespace checks pass. The existing large Phaser bundle warning remains; no lint script is configured. Actual helper draw commands were recorded to SVG/raster images for static visual review of all three rooms. This is not a browser playthrough: there are no live birds, camera or UI in those diagnostic images.

## Limits / deferred content
The required Sites cua_repl browser tool is unavailable in this executor, so actual browser rendering, dynamic occlusion, camera feel and physical two-controller play remain unverified. Use the existing Sites direct Git/Vite/tar fallback because workflow helper scripts are absent. Production deployment success establishes publication, not full hardware acceptance.

Illustrated graphics remain a reusable blockout, not final animation assets. Rain and water marks are static visuals. Soggy Hollow integration is the hut at its existing branch entrance, not an additional valley/pump level. Brief NPC/prop responses are inspect-only. Full NPC dialogue, quests, puzzles, trading UI/transactions/economy, combat and inventory redesign are deferred to Phase 2C or later. Moss interiors and the global HUD have not been redesigned. No next phase was started.
