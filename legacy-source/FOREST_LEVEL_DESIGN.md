> Phase 2A spatial review: see PHASE_2A_REVIEW.md. Main forest and registration are implemented; Phase 2B and visual approval are pending. Earlier records below are historical.

> Phase 1.5 refinement implemented; see PHASE_1_5_REVIEW.md. Visual review pending; Phase 2 remains on hold.

# Chapter 1 Phase 1 — review candidate

Baseline: recovered 0.2.0 commit bb9911f797893d5ce8681a5240d8269753c75518.
Branch: chapter1/phase1. Original recovery tag and bundle retained.

Only Phase 1 is implemented. Phase 2 requires user approval.

## Implementation
- Phaser procedural front/side bird placeholders, trunks and elevated canopies, roof and building side planes; ground-footprint sorting. No rotated movement plane.
- Existing scene, collision, interaction, quest and inventory systems retained.
- Opt-in representative clearing: append `?study=perspective` to the local game URL. Remove the query to play the original six-area route. The study contains two birds, three trees, a closed hut facade, table and movable crate. It intentionally has no progression portals.
- Configuration: src/systems/ExplorationConfig.js. Speed 205 units/s; visible character width approximately 46. Comfortable separation 552, zoom distance scale 736, maximum axis separations 1012 horizontal and 920 vertical. These are rectangular axis limits, not a radial cap.
- Zoom smoothly follows separation and viewport fit, with world bounds and 0.42 preferred minimum. Return zoom is smoothed too. Very small screens or interiors can require a bounds-enforced zoom larger than the fit target.
- Outward movement at the limit is blocked per axis; tangential and inward movement remain possible. Existing collision substeps remain. Arbitrary maze detours still require cooperative repositioning; no teleportation is added.

## Validation and limits
76 automated tests pass; build succeeds with the existing Phaser chunk-size warning.
Browser visual acceptance, actual scene lifecycle and physical gamepads remain unverified. Managed preview relay unavailable and required cua_repl tool absent; no alternate browser route used.
No claim of final 3/4 visual acceptance. Placeholders need user review for scale, overlap and readability. Existing global dialogue pause remains, session progress still resets on reload, and final art remains deferred.
No forest expansion, NPC quests, combat or Phase 2/3 features implemented.

## Review
Run npm run dev in this checkout and visit the printed address with ?study=perspective. Inspect characters behind/in front of trees, building and crates; separate horizontally/vertically/diagonally; reunite; test viewport resize and return to the original route. Review before approving Phase 2.
