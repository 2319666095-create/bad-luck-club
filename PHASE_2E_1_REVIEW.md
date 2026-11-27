# Phase 2E.1 — Outdoor Moss and Broken Lift

## Audit and root cause
The checkout was clean at start; existing Phase 2D.2.1 input routing, owned Journal, cards and local save code were inspected and retained. The first-event subclass was registered only for `moss-ground`, and targeted `moss-workshop-npc` inside. It accepted one nearby bird or manual interaction. A separate outdoor `moss` had only a placeholder line. This created two identities with the actual event attached to the wrong location.

The forest now runs the Moss event subclass on top of the existing Mushroom forest scene; all Mushroom behavior is inherited. The ground floor uses a small lift-repair subclass and contains no Moss NPC. Only one outdoor Moss remains, at (1120, 2020), near the existing doorway (960, 1880), with a recognizable repair cart at (1240, 1970), yard tools and animated wrench. No forest terrain or interior blockout was rebuilt. His state location is `yard`; future relocation can use that field.

## Encounter and dialogue
Both birds must be within 145 world units of Moss. No input is required to begin. An interaction before both arrive only asks the pair to approach. The first wrench slip, backward fall, clatter and recovery run once, suspending movement temporarily. The exact five specified lines follow using anchored bubbles.

Either player's existing confirm advances ordinary shared lines; each frame advances at most once, with a 160ms guard against near-simultaneous confirmations. Only the initiating owner navigates/confirms choices, shown on the last line. The compact UI shows current assigned device icons. Help activates the optional quest and explains the three components. The rude response plays its specified line, then a wrench bounces from the cart into Pip; only physical impact adds +0.5 Misfortune, once, with no HP damage. Return conversations are shorter; help remains available.

Persistent `moss` fields include `firstEncounterSeen`, `accidentSeen`, `helpAccepted`, `repairQuest` (AVAILABLE / ACTIVE / COMPLETED), `installed`, `repaired`, `hold`, `bumpSeen` and `location`. Legacy ground-floor introduction flags migrate: already-seen falls/bumps do not replay, and previously accepted help becomes ACTIVE. Testing the new full first dialogue on an already-seen save requires a separate fresh browser save, not a destructive reset of the wanted save.

## Components and Journal
All are shared protected Key Items, with stable IDs, original pickup interactions, one-time object flags, duplicate protection and no purchase/dependency:

| ID | Name | Location |
|---|---|---|
| rusty_wrench | Rusty Wrench | Yard tool table approach, (810, 1970) |
| spare_rope | Spare Rope | Ground-floor storage, (1030, 230) |
| wooden_peg | Wooden Peg | Beside ground-floor crates, (240, 300) |

Original procedural pickup drawings now recognize a wrench, rope coil and wooden peg. No required part is in the attic/basement. Parts may be found before accepting help and remain acquired. Installation records fitted status without removing the protected key-item record. Journal shows “Moss’s Broken Lift,” the requested goal and acquired/installed checklist states, then the two-handle objective.

## Lift
Inspect the motor or broken lift platform with either bird. Missing parts are listed; owned uninstalled parts appear as selectable installation choices. Any order works and repeated installation is ignored. Machinery gains a secured gear, continuous rope and timber brace as parts are fitted.

After all parts are installed, one bird steadies the mechanism at (830, 445) and the other pulls at (1050, 445). Each station has a 65-unit interaction radius. Both hold confirm for a cumulative 1.5 seconds; releasing retains progress, and one bird cannot occupy both stations. Activation animates the gear, plays sound/shake feedback and permanently sets the repair completed state. The original shared lift portal then enters the original attic, using the established both-near/either-interacts rule. Inspecting the repaired machine does not reinstall/replay repair.

Unrepaired normal attic travel is blocked. Old saves already in the attic can still leave safely; a historical visit does not fabricate a repaired lift. Attic geometry and locked basement/developer blockout access remain intact. There was no completed attic balance puzzle or archive investigation to preserve; those remain Phase 2E.2 work. Moss is not a boss-unlock dependency.

## Saves and public delivery
Existing `bad-luck-club-save-v1` remains; `moss` is an additive, validated field. Existing areas, tutorial, Mushroom completion/reward, shared cards, equipped copies, item counts and player Misfortune remain. Migration supports the old interior encounter flags. Collected parts, installations, cooperative progress and completed repair survive normal autosave/travel/reload.

The playable stage path is `/phase2e1/` on the existing public origin. This deliberately preserves browser localStorage: renaming the hostname would isolate existing saves. The root URL remains usable. `/phase2e1-review.html` is a public, plain-HTML acceptance guide; `/source/bad-luck-club-phase2e1.zip` contains project source, tests and reports, excluding Git data, credentials and workspace attachments. Packaging uses an explicit allowlist of project paths. External tools can read the guide/download source without running Phaser. Interactive game acceptance still needs a browser/tool capable of controlling the canvas.

## Verified results
- `npm test`: 208 tests passed, zero failed.
- `npm run build`: passed, including phase-path and source ZIP packaging; existing Phaser chunk-size warning remains.
- `git diff --check`: passed.
- Collision-aware routes verify both yard approach points, the original Burrow entrance, all three pickup approaches, the motor and both cooperative stations. A failed test caught the peg's initial approach near the hatch; it was moved to the safe crate-side location.
- Actual pickup handlers verify once-only protected items. Pure repair tests cover pre-acceptance acquisition, any-order installation, distinct held stations, retained progress, single completion, save/reload and legacy migration.
- Actual lift-scene inspection/travel callbacks run against service doubles, verifying platform inspection, selected installations, locked attic before repair and original attic travel after repair.
- Scene/model tests cover first outdoor proximity, exact lines, both-player advancement with owned choices, timed physical bump, once-only penalties and no indoor duplicate. UI test verifies simultaneous shared confirmation advances one line and choice ownership remains protected.
- Existing hybrid/two-pad/keyboard simulations, card equipment/casting, stump, tutorials, first battle/retry and interior regressions pass.
- No actual browser playthrough, screenshot inspection, sound audition or physical-controller test was performed. Sites-supported `cua_repl.js` is unavailable. Graphics/DOM/Phaser doubles validate code paths, not rendered appearance. Public HTTP accessibility is checked separately after publication and is not gameplay verification.

## Exact manual route
1. Open `/phase2e1/`. Continue the existing save, or use a separate fresh browser profile for the full first encounter. Complete Registration and Mushroom as needed; verify two card rewards and open gate.
2. Reach Moss's yard via western forest paths, before entering his house. Check visible single turtle/cart. Bring one bird close: no event; bring the second within roughly three character widths: automatic fall/clatter.
3. Advance the five lines, alternating keyboard confirm and pad A. Try pressing both together: one line should advance. Only the named owner controls the choices. Select Help; verify exact acceptance and ACTIVE Journal checklist.
4. Collect the yard wrench, enter the Burrow and collect rope/peg at the listed coordinates. Each appears once under Key Items. Revisit collection points: no additional copies. Confirm there is no indoor Moss.
5. Approach the lift motor/platform (around 1055, 400) and inspect. Install all three in a chosen order. Check checklist and machinery changes. Early platform attempts must not enter attic.
6. Stand at the two indicated handles (830, 445 / 1050, 445), hold each player's confirm. Release briefly then continue: progress remains. Activation should run once. Move both birds onto the existing platform and interact to enter the attic.
7. Return to ground, leave/re-enter, then refresh. Verify repaired lift, items, card equipment, Mushroom and Registration state persist. Check Moss's shorter outside response and all prior interiors/stump.
8. On a separate fresh test save choose the rude option: watch cart bounce and actual impact before the half-segment increase. Check HP unchanged, no repeat fall/penalty after returning, and later Help remains possible.
9. Test with keyboard Pip + controller Peb, reversed hybrid and two pads. Confirm input icons, menu ownership, lift holds and release drift. Check sound and camera readability at normal and smaller window sizes.

## Files
New: `src/systems/MossRepair.js`, `src/scenes/MossLiftScene.js`, `src/world/MossAudio.js`, `tests/moss-repair.test.js`, `tests/moss-lift-scene.test.js`, `scripts/package-review.mjs`, `public/phase2e1-review.html`, this report.
Modified: `index.html`, `package.json`, `src/main.js`, `src/scenes/MossScene.js`, `src/data/items.js`, `src/state/GameState.js`, `LocalSave.js`, `SharedInventory.js`, `src/systems/MossIntroduction.js`, `DialogueSession.js`, `WorldObjects.js`, `src/ui/GameUI.js`, `TravelJournal.js`, `src/world/GreyboxRenderer.js`, `MossBurrow.js`, `tests/moss-introduction.test.js`, `moss-scene.test.js`, `ui2a.test.js`.

## Phase 2E.2 remaining
Attic balance puzzle, basement archive investigation, further Fate Exchange narrative and final art/audio polish are not implemented. Browser/controller acceptance remains outstanding; this report does not claim those tests passed.
