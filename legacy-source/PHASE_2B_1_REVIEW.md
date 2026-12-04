# Phase 2B.1 — Moss’s Burrow: interiors and spatial connections

Implemented only this milestone, based on the uploaded brief. Baseline: f815c0100ba54273b9dd617ee4c81d12d09da6de (published Site version 4, including explicit controller calibration).

## Scene structure
The existing western `moss-door` at (960,1760) is reused. The marked entrance is immediately south at (960,1880); both birds return separately at (915,1990)/(1005,1990). Existing forest paths, clearings, gate blockers and location definitions are retained. The authored connection is a copied map definition, not a mutation of the Phase 2A source. The yard adds rough tools and a barrel; the existing earth-covered burrow gains crooked timber supports.

Three definitions reuse WorldScene, Bird, buildGeometry, WorldObjects, InteractionSystem, TransitionSystem, GreyboxRenderer and CameraController:
- `moss-ground`: living corner, chair/table, workbench, storage, temporary cargo lift, solid locked basement hatch, forest door and non-hostile Moss workshop marker.
- `moss-attic`: maps/papers table, crates, equipment, pending mechanical linkage and return lift.
- `moss-basement`: shelves/boxes, Fate Exchange old trial-document placeholder and return route. Normal ground-floor definition contains NO portal into it.

## Controls and cooperative travel
Both players stand in the same outlined travel area, then either presses P1 E, P2 Enter, or gamepad A/Cross. One player's press is sufficient once both are present; no simultaneous timing requirement. An incomplete party receives feedback and cannot trigger travel. Entering the area alone never auto-triggers these new portals. Existing automatic doorway transitions remain supported.

WorldObjects returns a travel intent using its existing action-result interface. TransitionSystem validates the two-player zone and locks against repeat requests. WorldScene saves the current area/player session, stops both bodies, clears held keyboard input with release gating, then starts the target scene with its named paired arrival. Gamepad button-edge state remains in the shared InputManager. Arrival pairs are separate, unobstructed and outside travel zones. Re-entering creates one registry per scene; unrelated forest state and discovery remain in GameState. The existing forest Developer Preview marker state is carried through the interior round trip.

Discovering the ground floor uses the existing visited set. The existing area/map title identifies the floor; returning to the forest shows the visited Moss’s Burrow route label. No new save schema or global HUD design.

## Developer test access
Normal game: use the existing Mushroom Developer Preview flow to reach the forest while the tutorial gate remains locked, then follow the west trail via Hazel toward A · MOSS. The original Mushroom tutorial remains unfinished and no victory is fabricated.

Convenient review URL: `?dev=forest&devBurrow=1`. This uses the existing forest review start and explicitly opts into the new ground-floor `DEV ONLY · BASEMENT BYPASS` travel area near the closed hatch. Bring both birds there and interact; return through the basement's marked route. Without `devBurrow=1` the bypass is not registered or drawn. This URL switch is a developer testing aid, not an authorization mechanism or saved puzzle unlock. No inventory, quest, ability or victory flag is changed by it. The normal hatch remains closed.

Controller calibration is unchanged and continues loading from this browser's settings. `&inputDebug=1` may be added for input diagnostics.

## Exact files
Created:
- `src/world/MossBurrow.js`: authored interior definitions and nonmutating forest connection.
- `tests/moss-burrow.test.js`: eleven spatial/interaction/state regressions.
- `PHASE_2B_1_REVIEW.md`: this handoff.
Modified:
- `src/main.js`: registers the three reused WorldScenes and explicit developer bypass flag.
- `src/scenes/WorldScene.js`: consumes travel intents, releases keyboard state, carries forest-preview state.
- `src/systems/TransitionSystem.js`: opt-in interaction-driven cooperative portal request and duplicate lock.
- `src/systems/WorldObjects.js`: registers interactive portals in the existing interaction registry.
- `src/ui/GameUI.js`: floor names and discovered burrow label in the existing map/route UI.
- `src/world/GreyboxRenderer.js`: simple chair, barrel, crate, hatch and mechanism shapes, interior furniture labels and interactive-portal captions.
- `src/world/WoodlandScenery.js`: rough crooked timber around the existing Moss doorway.

## Validation
122 Node tests pass: all 111 prior tests (including drift/calibration, keyboard/gamepad, cooperative gates and navigation) and 11 new tests. New checks cover safe paired arrivals in all four connected maps, paths to both sides of each portal using actual collision movement, furniture inspection access, one-player/incomplete-party rejection, no automatic trigger, single-request lock, actual interaction registry travel intents for either player, normal basement lock/developer route, no duplicate registry objects, forest-state retention and a complete multi-floor round trip.

Production Vite build passes; existing large Phaser chunk warning remains. `git diff --check` and relevant `node --check` commands pass. No lint script/configuration exists in this project, so no lint task was available. No dependencies or controller code changed.

Browser/physical acceptance remains pending: the managed Sites workflow's required cua_repl tool is unavailable. No browser preview or alternative browser-control route was started. Tests validate logic and geometry, not rendered readability, physical controller operation or actual Phaser lifecycle. Sites helper scripts are also absent, so the established direct Git/Vite/tar publication fallback is used.

## Scope and next review
Review the placeholder spaces, labels, camera framing and simultaneous physical movement; verify lift and forest return with both keyboards and controllers. Decorations are procedural placeholder geometry, with no imported/generated final assets. Maps and historical records are inspect-only placeholders; no full dialogue tree, Moss quest, repair/balance puzzle, cards, rewards, combat, other interiors or Chapter 2 changes. Phase 2B.2 has not begun.
