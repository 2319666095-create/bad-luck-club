# Phase 2D.1 — Forest entry and Grumpy Mushroom

## Root cause and progression
The tutorial connector assigned the woodland `tutorial` entry to (2640 ± 45, 3820), north of the closed Mushroom Gate at (2800, 4080). This was an earlier exploration-side shortcut. Normal tutorial arrival is now (2800 ± 45, 4800), on the existing entrance path. The existing southern return portal is consolidated into one interactive return at (2800, 5040), outside the arrival pair. Existing forest terrain is unchanged.

The Registration gate retains `areas.registration.tutorial`. Mushroom victory/reward use independent `areas.woodland.mushroom.completed` and `rewardGranted`. The real 600-unit road barrier remains collidable until victory. Normal Mushroom interactions no longer offer the old Developer Preview bypass; explicit developer URL behavior remains a separate review mode.

## Encounter and battle
Both birds approach the clearing; the specified seven-line conversation uses anchored bubbles, including the Mushroom actor. Completion emits purple spores and a reusable approximately one-second Graphics vortex, then starts a separate compact arena. Ordinary travel keeps its previous behavior.

Combat uses the original walking/collision/input architecture and calibrated radial dead zone. Peck does 1 internal damage with a 0.45-second cooldown; elemental abilities do 2 with a 4-second cooldown. The introductory enemy has 24 internal HP. No HP or damage numbers are rendered. Fire/Wind clear nearby clouds in their facing cone. Dodge lasts 0.22 seconds, has a 0.9-second cooldown and brief immunity; it respects walls and props. No normal walking inertia was added.

Mushroom cycles Angry Hop, Spore Puff and Tantrum Stomp, with 1.05-second warnings, recovery and idle intervals. Defeat is a seated, dizzy pose. Each bird has five feathers. Ordinary hits do not modify Misfortune. One downed bird cannot act and revives after 8 seconds with five feathers and 2 seconds immunity. Both down simultaneously latches defeat before resurrection.

Battle state is private until victory. Failure returns the original exploration positions and identity/health snapshot without changing inventory or world progress; both birds can press interact together near the encounter to retry. Victory dialogue awards exactly two `sharedCards.poison_mushroom` copies, returns with a reverse vortex, animates the existing gate open and removes collision. A downed partner is restored before the victorious return. The completed encounter cannot repeat.

## Controls
- P1: WASD, Q Peck, Space Dodge, R Fire; E dialogue/interact.
- P2: arrows, Right Shift Peck, Numpad 0 or Delete Dodge, Right Ctrl Wind; Enter dialogue/interact.
- Each standard pad: stick movement, X/Square Peck, B/Circle Dodge, Y/Triangle element, A/Cross dialogue/interact.
- B remains cancel in ordinary menus. Mandatory encounter/victory conversations finish with the owner's confirm input; pause and controls still work.

## Verification actually performed
`npm test`: 165 passed, 0 failed. Tests include collision-aware route searches proving no pre-victory route to the Crossroads, safe entrance/return and post-victory access to Moss/Nib/Hazel/Drizzle; independent gate flags; arena navigation; movement release and diagonal speed; attacks/cooldowns/cloud clearing; dodge collision/immunity; one-bird recovery; simultaneous loss; basic-attack victory; reward idempotence; dialogue ownership and keyboard/gamepad edges. Scene callbacks execute against service doubles to check the actual arena/forest transitions and snapshot commit/restore. Graphics helpers and forward/reverse vortex are exercised with finite-coordinate recording doubles. Previous tutorial, input calibration, indoor and UI tests pass.

`npm run build`: passed. Existing large Phaser bundle warning remains. `git diff --check`: passed.

Browser rendering/playthrough and physical controllers were NOT tested. The managed environment has no Sites-supported `cua_repl.js` tool; no substitute browser automation was used. Graphics doubles validate calls, not rendered appearance.

## Manual acceptance route
1. Open the normal URL without developer parameters; restart tutorial if needed. Finish Pip/Peb's introduction, move both, read the booth and hold separate levers.
2. Move both north. Verify arrival on the southern entrance path, before Mushroom; try passing either edge of the closed gate and verify it blocks passage.
3. Bring both birds up the path. Confirm seven dialogue lines, anchored Mushroom/Pip/Peb bubbles, purple spores and vortex into the arena.
4. Test both birds with keyboard and standard pads: all directions, release, switching, Peck, Dodge, Fire/Wind. Observe warning rings and clear spores. Check no drifting after a dodge finishes.
5. Let one bird lose all feathers: it falls, shows stars, cannot act, then returns after about eight seconds with full feathers and temporary immunity. Let both fall together: return to the clearing, no reward/unlock, interact to retry.
6. Win; finish the seven victory lines. Open Inventory and check Poison Mushroom Card ×2. Verify reverse vortex, safe paired return and gate opening. Walk north along the existing winding path to Crossroads.
7. Visit and exit Moss's floors, Nib's Shop, Hazel's Treehouse and Drizzle's Hut. Return south and revisit Registration: tutorial remains completed; Mushroom does not fight or reward again.
8. Resize the window and check battle framing, health bar, feather indicators and edge-clamped dialogue bubbles. Confirm pause stops combat timers.

## Limitations / deferred work
- Existing game progress is session-memory state: scene changes retain it; page reload/Restart resets it. No new disk/cloud save system was introduced. Controller calibration retains its existing localStorage behavior.
- Battle/forest show independent 15-segment Misfortune from `combatMisfortune`; legacy scenes/interiors retain the old display and `misfortune` field. Combat never reads or changes that legacy 25/100 placeholder. Full HUD/data migration is deferred.
- The shared card collection is a defined temporary state, shown in Inventory. Card-fan selection, auto-targeting, Poison Mushroom gameplay and further card systems are deferred to Phase 2D.2.
- Physical-controller mapping, browser shortcuts (especially Right Ctrl), visual layering/timing and gameplay balance require real-browser acceptance testing.
- No boss, levels, new side quests or new forest map were added.

## Files changed
New: `src/combat/BattleArena.js`, `BattlePresentation.js`, `BattleVortex.js`, `MushroomBattle.js`, `MushroomEncounter.js`; `src/scenes/MushroomBattleScene.js`, `MushroomForestScene.js`; `tests/mushroom-battle.test.js`, `mushroom-scenes.test.js`; this report.
Modified: `index.html`, `src/main.js`, `src/input/InputManager.js`, `src/scenes/WorldScene.js`, `src/state/GameState.js`, `src/style.css`, `src/systems/DialogueSession.js`, `WorldObjects.js`, `src/ui/DialogueLayout.js`, `GameUI.js`, `src/world/GreyboxRenderer.js`, `RegistrationClearing.js`, `tests/registration-tutorial.test.js`.
