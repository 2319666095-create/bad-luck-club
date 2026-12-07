> Phase 2A spatial review: see PHASE_2A_REVIEW.md. Main forest and registration are implemented; Phase 2B and visual approval are pending. Earlier records below are historical.

> Phase 1.5 refinement implemented; see PHASE_1_5_REVIEW.md. Visual review pending; Phase 2 remains on hold.

> Chapter 1 Phase 1 review candidate: see FOREST_LEVEL_DESIGN.md. Camera, movement and perspective changes are implemented locally; visual acceptance is pending. Phase 2 has not started. The Milestone 2A record below is retained as historical baseline.

# Bad Luck Club — Development Status

Updated: 2026-11-08 (Asia/Shanghai). Package 0.2.0: narrative foundation and Milestone 2A. The prior runtime baseline was `8e3ca668ed5c9d3214ce3074baee0217b3ccfb1f`. Historical audit findings are retained in `docs/archive/GREYBOX_1_5_AUDIT.md` (marked as historical).

## Scope and validation status

2A is implemented in the existing Phaser/JavaScript/Vite project. The story documentation was updated before core-system implementation. No engine/project rebuild, new main map, final artwork, opening cinematic, final boss or Milestone 2B was added. The existing public Site and its audience are retained.

**Automated checks: 71 passing tests, 0 failures.** These retain the 44-test baseline and add 27 tests for interaction/state, the receipt quest, real input-handler edge/release rules, optional blockers and UI logic. The production build passes; Vite's expected large-Phaser-chunk warning remains.

**Browser and physical hardware acceptance remain pending.** The managed environment exposes no `cua_repl.js` browser-control tool, so its Sites workflow requires skipping browser preview rather than installing an alternate browser-control route or starting a preview server. UI tests use a minimal DOM substitute; they do not prove browser focus/painting or the actual Phaser lifecycle. No physical gamepad is attached. Synthetic snapshots establish logic behavior only. Deployment success establishes hosting publication, not a measured full browser playthrough.

## Implemented systems

| System | Current implementation | Evidence / limit |
| --- | --- | --- |
| Movement / camera / collision | Existing two independently controlled bodies, shared camera, separation limits and substep AABB ground collision retained | Original unit/navigation checks pass; actual rendered composition, low-FPS behavior and live resize remain to verify |
| Keyboard / gamepad | Existing bindings retained; P1 Q / P2 Slash now dispatch Peck, controller X does the same; I / View opens inventory; unassigned extra pads cannot pause | Tests cover two pads, mixed input, disconnect/reconnect, real keyboard handlers and held-opening-key suppression; hardware pending |
| Interaction selection | Stable area-scoped object IDs, obstruction/range checks, deterministic target ordering, action-specific selection and structured results | Tests reject wall-blocked targets and duplicate one-use claims; existing registry callback compatibility retained |
| Inspection | Existing signs, notices, buildings, machine, plates and gates remain inspectable | Manager/table/clerk now use actual dialogue rather than just inspection toasts |
| Directional Peck | Facing cone, short range, 0.3-second cooldown and minimal direction-line feedback; one-hit marked crate breaking | Non-combat only; no damage/HP system, Flutter or advanced physics |
| Movable / breakable crates | Adjacent, inward-facing movable nudges; no pull-while-facing-away exploit. Broken crate removes its collider and reveals a single-use drop | Positions, broken flag and drop collection persist through scene-object recreation |
| Levers / locked doors | Optional market enclosure, referenced lever latch, consumed Store Key and retained unlock state | Closing checks both bird and movable-crate occupancy; optional token inaccessible while the door is closed |
| Pressure plates | Existing forest/cave distinct-player latching solvers unchanged | Both original locked/open route checks pass; crates remain excluded |
| Shared quest inventory | `SharedInventory`: named/described items, validated counts, single-use pickup flags, safe consumption, temporary I/menu UI | Retained in the central session state across world recreation; no equipment, crafting, trade or disk save |
| Dialogue | `DialogueSession`: speaker, lines, initiating-player ownership, conditional definitions and on-finish responses. Both birds pause. Cancel does not commit quest completion | UI tests cover other-player rejection, native Enter capture, held-key suppression, overlay return and blocked movement commands. Actual browser/modal focus remains unverified |
| Quest states | `QuestSystem`: `not_discovered`, `active`, `completed`, plus flags. Dialogue/table responses read state; completion is idempotent | Actual WorldObjects/dialogue callbacks run in the integrated receipt test, not manually invented quest states |
| Misfortune | Independent per-player fields, clamped finite 0–100 values, provisional default 25, HUD and reset/travel behavior | No random events, automatic changes, luck rewards or game modifiers |
| Scene travel / map | Same four main areas and two interiors, same arrivals and reversible portals; map includes new visible objects | New dynamic blockers are included in main-route/arrival tests. Actual Phaser stop/start acceptance remains pending |
| Temporary UI | Inventory, named multi-line dialogue, item notifications, quest hint, player Misfortune, pause/controls/map/fullscreen/end interfaces | No decorative font/art pass; dialogue binding buttons are display-only to prevent anonymous mouse progression |

## Optional quest: A Damaged Receipt

1. Forest Old Grove: either bird collects **Damaged Receipt**; shared quest becomes active.
2. Old Archives reading table: without the receipt, only a hint. With it, finish the short owned reading interaction to obtain exactly one **Archive Note** and set `verified`.
3. Town Square records keeper: an early visit gives a state-appropriate hint; after verification, finishing the conversation completes the quest. Leaving early does not complete it.
4. Receipt/note remain readable in inventory. Repeated visits do not duplicate items or reverse progress. No key, peck, cache, ability or Misfortune reward is part of this quest.

The full main route remains open independently of this quest, with the two original cooperative gates as its existing requirements. Manager dialogue acknowledges evidence conditionally but does not choose an ending or unlock a boss. The final screen still says **End of Greybox Prototype**.

## Architecture

- `src/world/maps.js`: original scene definitions plus explicit IDs, portal associations and optional whitebox objects; validates authored IDs/references.
- `src/world/geometry.js`: original carved terrain and row-merged wall collision plus permanent fixture footprints.
- `src/systems/WorldObjects.js`: reusable pickup, breakable, lever, locked-door, NPC, inspect and movable-crate behaviors; derives dynamic blockers from retained state. Usable in headless tests without `runtime.js` or Phaser.
- `src/systems/InteractionSystem.js`: nearest valid target, obstruction segment test, action dispatch and per-frame exclusive claims. Old callbacks still work.
- `src/state/GameState.js`, `SharedInventory.js`, `QuestSystem.js`: authoritative session identity, Misfortune, item/quest/object state; old gate/crate fields remain compatible.
- `src/systems/DialogueSession.js`: pure owner/line/finish/cancel model. `src/data/dialogues.js` supplies conditional English content and idempotent quest responses; `items.js` defines item names/descriptions.
- `src/ui/GameUI.js`: presentation and existing menus; owns a dialogue session and returns an input-consumed result while an overlay is active. Inventory/pause/controls retain the conversation state.
- `src/scenes/WorldScene.js`: preserves scene orchestration and connects the reusable behaviors to the existing movement/camera/puzzle/transition systems.

No external dependencies were added. Object presentation is replaceable whitebox rendering; later character references can be integrated without replacing inventory, quests or dialogue.

## Audit fixes and limits

Addressed A02/A03/A04/A05/A08 from the prior audit: obstructed/directional targeting; no remote pulling nudge; explicit accessible-door metadata; one-use claims and authoritative object state; assigned-device pause handling. The Trading Shop and Residence 03 no longer infer an accessible entrance from a distant horizontally aligned portal. An initial market-fence overlap with the town arrival pair was caught by regression tests and corrected by repositioning the fixture, not the existing arrival.

Partially addressed A06 through one purposeful optional discovery loop. Large empty spaces, cave puzzle repetition, broader narrative pacing and unfilled side rooms still need review. A01 browser/hardware validation remains open. A07 40 ms simulation clamping, A09 ultrawide/small-interior camera policy, and A10 performance/authoring refinements remain as documented limits, not newly claimed fixes.

Other limits: session state resets on reload; gamepad reconnection uses browser indices; non-standard mappings and keyboard ghosting are hardware dependent. No 25–30 minute timing claim has been established. Placeholder character names, NPC names, item wording and Misfortune starting values are provisional. Ending outcomes are confirmed design, but evidence thresholds and all ending gameplay are deferred.

## Verification record

- 44 retained baseline tests: movement, collision, two-seal gates, original map connectivity/arrivals, input snapshots, camera math and state primitives.
- 20 new core tests: item validation, independent Misfortune, owner dialogue, cancellation, wall targeting, simultaneous actions, push direction, receipt collection, out-of-order visits, the full optional quest, peck/drop persistence, keyed/lever cache and occupied-door protection, cache access, main routes without optional progress, all arrivals with new blockers, resets, keyboard bindings/release gating and extra-pad filtering.
- 7 new UI tests against real `GameUI` logic with a minimal DOM substitute: movement consumption, owner-only Enter, held opening input, inventory/pause/controls return, item descriptions/Misfortune and owner cancellation.
- Production compilation: successful. No preview server/browser route or physical-controller test was available; these remain required acceptance work rather than assumed results.

## Next review

Play the receipt loop and all six maps in a real desktop browser, test two controllers and mixed input, then review placement/readability. Obtain the user's visual references before visual production. Define Flutter, broader cave cooperation and finale conditions separately; do not silently begin Milestone 2B.
