# Phase 2D.2.1 — Hybrid input, Journal/card access and Moss introduction

## Actual causes
V11 had a Journal, functioning equipment buttons, active-copy fan linkage and a valid existing stump. The accessibility problems were in input routing and UI:
- First pad was assigned to Pip while WASD also controlled Pip. One keyboard + one pad could therefore steer the same bird.
- Inventory was bound to View, while Y was still native ability. The intended Y interaction was absent.
- Journal had no temporary input owner; navigation/confirmation used either player's commands. Native focused-button keyboard behavior could also bypass intended ownership.
- Journal focus was chosen before its dynamic controls were rendered, and after each edit focus jumped back to the first tab.

## Fix and reuse
Existing Journal, card copies/equipment validation, target registration, card projectiles/clouds, cooldowns, collision, save format and gamepad calibration are retained. Input now resolves Physical Device → Player Assignment → abstract actions. A source is assigned once; no implicit merge of keyboard and gamepad actions into one bird.

Default auto mode with one pad is WASD Pip + gamepad Peb. Two pads present on initial detection map separately; subsequent connections fill a keyboard slot without moving an already assigned controller to the other bird. Disconnect reserves the source and produces zero input; reconnect resumes that bird. Keyboard fallback is an explicit assignment change, not silent input duplication.

Controls (H / Controls button) includes small functional assignment presets: auto, two keyboard clusters, keyboard Pip + pad Peb, pad Pip + keyboard Peb, and two pads. The underlying assignment API supports either keyboard cluster or individual pad index on either bird and rejects duplicates. These session settings are separate from save/progression. This is not the future main menu/join/ready/cinematic flow. Existing local saves continue automatically; new input configuration does not reset them.

## Final controls
| Action | WASD cluster, whichever bird owns it | Arrow cluster, whichever bird owns it | Gamepad |
|---|---|---|---|
| Move / fan selection | WASD (A/D selects cards) | Arrows | Left stick |
| Interact / confirm | E | Enter | A / Cross |
| Dodge | Space | Delete / Numpad 0 | B / Circle |
| Cancel | Space / V / Esc | Delete / Backspace / backslash | B / Circle |
| Peck | Q (retained), J alias | Right Shift | X / Square |
| Native element | R (retained), K alias | Right Ctrl | LB / L1 |
| Own fan toggle | C | ] | RB / R1 |
| Exploration Journal | I | O | Y / Triangle; View retained as alias |
| Exploration map | M | N | D-pad Up |
| Pause | Esc (shared system shortcut) | Esc (shared system shortcut) | Start |

Q was already a verified Peck binding, so C remains the fan key. This is the smallest conflict-free change to the suggested keyboard mapping. The two keyboard gameplay clusters are otherwise disjoint. Y is ignored for Journal in combat and reserved for future quick consumables; native ability is LB. D-pad directions have separate UI axes and do not move birds. Fan selection still uses the existing calibrated stick + hysteresis; opening a fan never pauses enemies or the other bird.

## Journal ownership and instructions
The player who presses I/O/Y/View owns the shared Journal until it closes. Only that player's navigation, confirm, cancel and Journal-toggle inputs are accepted; both birds' gameplay is suspended. Focus is established after rendering and kept at the corresponding action after equipment edits. Enter/Space native button activation is suppressed while UI owns input, preventing the other keyboard cluster from triggering a focused button.

Journal identifies Pip/Peb as owner and shows assigned-source icons. Stick/D-pad or keyboard directions traverse the tabs and action buttons; A/E/Enter equips and unequips without a mouse. A disconnected owner retains ownership, with a reconnect message; mouse Close remains an explicit recovery option. Device reassignment is available in Controls after closing the Journal.

Reward follow-up says “New cards acquired! Open your Journal to equip them.” with current Journal icons. Opening Journal clears that hint. Once both birds have active cards, each receives a short “Try your new card.” prompt at the existing stump with their own fan icon; a successful cast clears that bird's saved first-use prompt. World, retry, dialogue and tutorial prompts use assigned-source confirmation icons. Card usage, fire/wind, independent cooldown and all persistent copy data are reused.

## Moss
Only the existing Moss ground floor receives a scene subclass; attic, basement, navigation and physical NPC footprint remain unchanged. The first approach (including immediate interaction) shows Moss repairing an old mechanism, a slipping wrench and a brief backward fall. That accident is saved once. The compact anchored dialogue says exactly “What are you staring at, you featherbrains?” and offers the specified help / rude choices.

Help makes `areas['moss-ground'].introduction.helpAvailable` persistent and shows a suspicious acceptance; Journal reports available help without fabricating a completed repair quest. Rudeness triggers a visible wrench bounce off the workbench and into Pip. Only the physical impact callback adds 0.5 to Pip's independent combat Misfortune; HP is unchanged. A brief impact flash and explanation accompany it. The bump is saved once. Players can leave, return and offer help; no boss dependency or permanent lock is added.

Half-segment HUD/Journal display and fractional-value save loading preserve the 0.5 change. No full Moss puzzle, basement investigation, new enemy, card, map or boss is implemented.

## Validation actually performed
- `npm test`: 200 passing tests, 0 failures.
- `npm run build`: passed; existing large Phaser bundle warning only.
- `git diff --check`: passed.
- Simulated physical input tests cover all three configurations, swapped hybrid roles, duplicate-source rejection, source reservation on disconnect, reconnect, Y/LB/D-pad behavior, keyboard separation and current icons.
- Actual UI controller code against a DOM substitute verifies Y opening, owner locking, D-pad/A equip-one-to-each and unequip, keyboard-only focus/confirmation, and rejection of non-owner keyboard/pad input. No mouse is used for those navigation tests.
- A full simulated keyboard-Pip + pad-Peb flow opens both fans, casts two projectiles at one stump, checks independent cooldown/release and Fire/Wind synergy.
- Existing card/save/inventory, drift/calibration, tutorial, battle, routes and interior regressions pass. Previous tests expecting merged keyboard+pad control now use explicit assignments while retaining their original dead-zone and movement assertions.
- Moss tests cover exact choices, owned selection, one-time initial animation, pause behavior, timed physical impact, no HP loss, no repeat penalty, later help, fractional save/reload and finite drawing commands.
- Browser rendering and physical keyboard/controller interaction were NOT tested: no Sites-supported `cua_repl.js` is available. Tests use synthetic pad snapshots and DOM/Phaser service doubles. All three configurations are implemented and simulated, but full hardware support has not been certified.

## Manual acceptance
1. Open the published URL using an existing save. Confirm cards/equipment and Mushroom completion remain. Connect one standard controller and press a button. Open Controls: verify Pip = WASD and Peb = pad, or explicitly choose that preset.
2. Move WASD and the stick simultaneously; confirm different birds. Release both and check no drift. Use the reverse hybrid preset and verify WASD now controls Peb, pad Pip, with matching prompts.
3. In exploration press Y. Verify Peb owns Journal, both birds stop, WASD/E/I cannot alter/close it. Navigate with stick/D-pad to Equip to Pip / Equip to Peb, confirm with A, unequip and reassign. Close with B/Y. Repeat with keyboard I, WASD/E and Space; the pad must not interfere.
4. At the existing stump, equip one Poison Mushroom per bird. Press C and RB; select with keyboard A/D and stick. Press E and A independently and simultaneously. Check travel, impact, spores, visual cooldown and no extra reward. Pip R/K ignites; Peb LB pushes; reversed roles should use the same native ability for the assigned bird.
5. Test no target and peaceful NPC exclusion, enter/exit an interior and reload. Cards remain ×2, equipment retained, and Mushroom never repeats. Verify first-use prompts disappear after their actions.
6. Test two-controller preset with two physical pads, and keyboard+keyboard with the two clusters. Check each action, menus and simultaneous input; keyboard rollover/ghosting needs real-device verification. Disconnect/reconnect one pad and verify the other never changes birds.
7. Visit Moss's ground floor. Approach once, see repair/fall, then select Help with the initiating source. Confirm available help and saved re-entry without replay.
8. To test the alternate branch, use a separate browser profile/fresh save (do not erase a wanted save). Choose the rude reply: watch the wrench rebound and bump Pip, verify half a Misfortune segment and unchanged feathers. Leave/re-enter, offer help, and verify no second accident/penalty. Check attic/lift and previous interiors still work.

## Publishing / limits
The user explicitly requested public access; publication retains the existing URL and changes audience to public (anyone with the URL). Saves remain local to each visitor/browser/origin and are not shared publicly.
No polished main menu, both-player join/ready screen, input-configuration persistence or cinematic was added. Continue remains automatic via the existing save checkpoint. Native pad layouts beyond standard mappings, browser shortcuts, keyboard ghosting, visual clarity and real-hardware play remain manual checks. Source-index reservation assumes the browser reconnects a pad at its original index; Controls can explicitly reassign changed indices.

## Changed files
New: `src/input/PlayerAssignments.js`, `src/scenes/MossScene.js`, `src/systems/MossIntroduction.js`, `src/ui/FortuneMeter.js`, `tests/hybrid-input.test.js`, `tests/moss-introduction.test.js`, `tests/moss-scene.test.js`, this report.
Modified: `index.html`, `src/cards/CardSystem.js`, `src/input/InputManager.js`, `src/main.js`, `src/scenes/MushroomBattleScene.js`, `MushroomForestScene.js`, `WorldScene.js`, `src/state/GameState.js`, `LocalSave.js`, `src/systems/RegistrationTutorial.js`, `src/ui/GameUI.js`, `TravelJournal.js`; `tests/calibration.test.js`, `cards.test.js`, `input-camera.test.js`, `movement-stability.test.js`, `mushroom-battle.test.js`, `npc-interiors.test.js`, `registration-tutorial.test.js`, `ui2a.test.js`.
