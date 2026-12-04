> Phase 2A spatial review: see PHASE_2A_REVIEW.md. Main forest and registration are implemented; Phase 2B and visual approval are pending. Earlier records below are historical.

> Phase 1.5 refinement implemented; see PHASE_1_5_REVIEW.md. Visual review pending; Phase 2 remains on hold.

> Chapter 1 Phase 1 review candidate: see FOREST_LEVEL_DESIGN.md. Camera, movement and perspective changes are implemented locally; visual acceptance is pending. Phase 2 has not started. The Milestone 2A record below is retained as historical baseline.

# Bad Luck Club — Milestones

Updated: 2026-11-08 (Asia/Shanghai). The user's Story Integration & Milestone 2A brief supersedes the former proposal in `docs/archive/ORIGINAL_2A_PLAN.md`.

## Current scope decisions

The current instruction authorizes core interactions including **directional Peck**, breakable/movable crates, levers, pressure plates, locked doors and pickups; shared quest inventory; owner-controlled dialogue that pauses both players; three-state quests; independent provisional Misfortune fields; functional placeholder UI; and **forest receipt → Old Archives → town NPC**. These replace the old proposed clerk/key/cabinet story example. The market key/lever/cache now exists only as an optional core-behavior fixture.

No additional approval request is required to implement these explicit requirements. Artwork, full opening cinematics, final boss, random misfortune events, endings and Milestone 2B remain outside scope.

## Milestone record

| Milestone | Status | Notes |
| --- | --- | --- |
| 1 — First playable | Historical baseline | Foundation retained in the current project |
| 1.5 — Full-game greybox | Implemented structural baseline | Four main areas, two interiors, reversible travel, camera, keyboard/gamepad paths |
| Technical/gameplay audit | Completed; historical report retained | Runtime issues and test limitations recorded |
| Narrative foundation | Documented | Confirmed story versus provisional names/conditions; no full cutscene scripts |
| 2A — Core systems and receipt quest | Implemented; automated verification passed | Real-browser and physical-controller acceptance still pending |
| 2B | Not started | Flutter and other approved follow-up gameplay require a new reviewed scope |
| Final art / cinematics / boss / endings | Not started | Await visual references and further design review |

## Milestone 2A task/acceptance record

| Task | Result | Evidence / acceptance limitation |
| --- | --- | --- |
| Document narrative context | Updated GAME_DESIGN and new NARRATIVE_DESIGN | Featherfall opening, characters, world, future outcomes and tone documented; confirmed/provisional labels explicit |
| Preserve existing project/routes | Retained six scenes, arrivals, room/path bounds, camera and control foundations | Original 44 tests remain passing; new blockers checked against all arrivals and all portal/final routes |
| Reliable interactions | IDs, obstruction/range selection, per-action results and one-use claims | Wall and same-frame duplicate tests pass |
| Directional Peck | Q / Slash / gamepad X; forward targeting, cooldown and whitebox direction feedback | Facing-away misses; a valid peck breaks a marked crate without combat/HP |
| Crates | Adjacent directional pushes; retained broken flags and revealed token | Pull exploit regression, collision tests and break/drop/revisit checks pass |
| Levers / locked doors | Optional market cache requires Store Key + lever latch | Unlock consumes once; state retains; doorway cannot close on a bird or crate; closed cache blocks its pickup |
| Shared quest inventory | Item names, descriptions, shared counts and inventory overlay | Both birds can collect; duplicate pickup/failed consumption/reset/state tests pass |
| Reusable dialogue | Named lines, conditional definitions, initiating-player control, pause and finish/cancel responses | Other actor cannot advance/cancel; held opening input and anonymous mouse/native Enter cannot skip; overlay and UI-consumption tests pass |
| Quest states | Not discovered / active / completed plus flags | Out-of-order hints, idempotent verification, cancel versus commit and full receipt sequence tested |
| Misfortune foundation | Independent 0–100 values, provisional initial 25, temporary HUD | Clamp, independence, travel and reset tested; no events or modifiers |
| Temporary UI | Inventory, dialogue, item notifications, Misfortune, pause/map/controls | Seven UI-logic tests use a minimal DOM substitute; actual rendering/focus/fullscreen unverified |
| Optional story loop | Old Grove receipt → Archives reading table → Town Square records keeper | Actual behavior factories and dialogue responses run in tests; both documents retained; skip-quest main route passes |
| Build/regressions | 71 tests pass; production build succeeds | Hosting publication is separate from browser/gamepad acceptance |

## Required manual acceptance still open

1. Open the deployed game in a real desktop browser; verify direct-to-play full viewport, keyboard input, both birds, object prompts, collisions and camera composition.
2. Play the receipt loop with each player initiating at least one conversation; confirm the non-owner cannot advance or leave it. Try held E/Enter, pause, inventory and controls during dialogue; resume without stuck keys or leaked Peck.
3. Break the lookout crate, collect/revisit its token; unlock and operate the market cache. Confirm occupied-door closure is refused.
4. Traverse the original main route while deliberately ignoring the receipt and cache. Test both interiors, backtracking, final whitebox completion and three full restarts.
5. Test one controller + keyboard and two standard physical controllers, including menu navigation and reconnect. Record controller/browser models. Do not replace unavailable hardware results with synthetic-input claims.
6. Test native fullscreen, map, HUD, small/large desktop viewports and an ultrawide interior. Record low-FPS or resize issues for a separate correction.

The environment lacks the required browser-control tool and attached physical gamepads. These items are explicit pending acceptance, not reported as completed. No alternate browser route or preview server was started under the managed Sites workflow.

## After the user's review

- First resolve observed browser/hardware issues and review whitebox placement, travel flow and quest clarity.
- Wait for visual references before any character/environment/style production.
- Define Flutter's precise rule, keyboard binding, collision/landing behavior and recovery before implementation.
- Review a varied cave puzzle and complete demo pacing before adding more map area.
- Later decide Fate Cards, Clumsy Luck fairness, evidence thresholds, final confrontation and ending selection. Confirmed ending outcomes alone do not define executable mechanics.

No Milestone 2B implementation or final visual production has begun.
