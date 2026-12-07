# Phase 2C.1 — Registration Clearing playable two-player tutorial

Implemented on ece55eff82ee80ca494a11ce71d37ec126f7488a. Site identity and access policy are retained; URL renamed at the user's request to https://bad-luck-club-phase2c.independentpanel.chatgpt.site and display title updated to Phase 2C.1 Registration Tutorial.

## Playable flow
Default startup now uses RegistrationScene, a focused subclass of the existing WorldScene. The clearing has a raised arrival platform, crooked Fate Exchange booth with paper notice/stamp, signpost, short visible dirt path, wooden gate with two retracting leaves, two mechanical levers, fence wings, scattered papers and roots. It reuses existing forest grass/tree/ground presentation and illustrated Graphics primitives. Props have real silhouettes; travel/ground labels are not used as object substitutes.

1. Arrival exchange uses the exact three supplied Pip/Peb lines through the existing owned DialogueSession (P1 advances with E/A; Backspace/B can leave). It is shown once per shared session.
2. Both players must actually move 100 world units. Paths are unrestricted, progress is independent, and HUD instructions reflect assigned gamepads or P1 WASD / P2 arrows.
3. Either player inspects the booth using existing range/obstruction targeting. The complete specified registration notice and Pip/Peb exchange are shown. Finishing commits shared inspection; canceling does not. Early reading is remembered but movement still must be completed by both.
4. Both birds approach the gate zone. They then hold their own interaction input near DIFFERENT levers (either bird may use either side). Holding E / Enter / gamepad A is read separately from the existing pressed edge. About 1.2 seconds of joint hold unlocks the mechanism. No frame-perfect press timing; releasing retains progress and provides feedback. A single bird or both on one lever cannot unlock it.
5. The wooden leaves retract over one second, indicator lights change, and a short synthesized three-note chime is requested through the existing Phaser audio context. Collision stays until the opening is finished. The supplied gate-opening exchange is shown once. No damage, Misfortune, rewards, items or unrelated progression flags change.
6. Both birds reach the north exit, using the existing 0.4-second shared dwell transition. The tutorial becomes COMPLETED. A new safe forest-side arrival and matching return trail connect directly to existing freely explorable woodland paths and all four NPC interiors. The existing Mushroom wall stays intact and no combat victory is fabricated. This separate connection avoids stranding the new tutorial exit behind unfinished combat. The chapter title appears once at forest arrival.
7. Returning to Registration retains the open gate, movement/notice progress and dialogue-seen flags. Restart explicitly starts a fresh session; browser reload also resets in-memory game progress, as before.

## State and reused systems
The five required statuses NOT_STARTED, MOVEMENT_COMPLETE, NOTICE_INSPECTED, GATE_UNLOCKED and COMPLETED live under `GameState.area('registration').tutorial`, alongside small progress/seen fields. No large save system or reward system was added. RegistrationTutorial is independent of Phaser for testability. WorldScene, Bird, movement/collision, CameraController, WorldObjects/InteractionSystem, TransitionSystem, GameUI/DialogueSession and shared session storage are reused.

InputManager adds only `interactHeld`; stick processing, calibration, assignments and original interaction edges remain unchanged. Existing controller disconnect, keyboard fallback and drift suites pass. Developer routes `?dev=forest`, `&devBurrow=1`, `?legacy`, `?study=perspective` remain available. No NPC or Moss interior definitions were changed.

## Changed files
Created:
- `src/scenes/RegistrationScene.js`: tutorial scene orchestration, UI binding, gate rendering/audio and completion travel guard.
- `src/systems/RegistrationTutorial.js`: persisted status/progress, exact dialogue definitions, distinct-player hold logic and collision gate binding.
- `src/world/RegistrationClearing.js`: compact authored tutorial map, safe spawn pairs and forest connection.
- `src/world/RegistrationScenery.js`: illustrated props, gate-opening frames and audio scheduling.
- `tests/registration-tutorial.test.js`: seven focused behavior/navigation/audio tests.
- `PHASE_2C_1_REVIEW.md`: this handoff.
Modified:
- `src/main.js`: new default RegistrationScene and forest connector, preserving developer/legacy startup.
- `src/scenes/WorldScene.js`: exposes the current input frame, skips first-entry Controls overlay for this tutorial and displays the one-time chapter title in the destination.
- `src/input/InputManager.js`: held interaction state from keyboard or assigned pad.
- `src/ui/GameUI.js`: existing objective area displays tutorial progress and device-aware instructions.
- `src/world/GreyboxRenderer.js`: tutorial-specific illustrated props and hidden exit trigger artwork.
- `index.html`: Phase 2C.1 title, restart label and corrected Controls text/dead-zone description.

## Verification performed
145 Node tests pass (138 existing + 7 new). New tests verify both-player actual displacement; shared notice completion and cancellation through real registry/DialogueSession; exact dialogue lines; held input vs original pressed edges for keyboard/gamepad and release; one-lever rejection; forgiving accumulated hold; opening delay and permanent state on recreation; one-time arrival/gate exchanges; closed-gate path blockade and open route with real collision navigation; safe paired arrivals/return and access to Moss/Nib/Hazel/Drizzle; unchanged Mushroom wall and forest trails; existing shared exit/deduplication; and three bounded audio notes using a mock audio context.

Vite production build, node syntax checks and git diff whitespace checks pass. The existing large Phaser bundle warning remains. No lint task is configured. Actual Graphics calls for registration ground/props and the closed gate were recorded and inspected as a static SVG/raster preview; boundary vegetation, live players, UI/camera and interaction timing are not represented by that preview.

The required Sites cua_repl tool is unavailable, so browser playthrough, Phaser scene lifecycle, audible output on actual hardware and physical two-controller holding have NOT been verified. Audio scheduling is tested with a mock; browsers may defer audio until their audio context is unlocked. Source publication uses the previously established direct Git/Vite/tar fallback because Sites helper scripts are absent.

## Manual acceptance instructions
1. Open the new normal URL without a query. P1 presses E (or assigned pad A) to finish the three arrival lines. P2 remains independently controlled by arrows or a second pad.
2. Move each bird roughly a couple of body lengths. Confirm each movement percentage advances independently and the booth instruction appears after both finish.
3. Approach the registration booth. Either player presses their interaction button, then that same player advances all five notice/exchange pages. Cancel once and verify that unfinished reading does not complete the step; reopen and finish.
4. Bring both birds up the path toward the gate. Put one near each lever. Hold E for P1 and Enter for P2, or each pad's A. Start at different times. Release one midway: progress should remain and a hint should explain how to resume.
5. Hold both again. Confirm the two leaves open, indicators change and chime sounds if audio is available. Advance the gate exchange with P1 E/A. Confirm the collision has cleared.
6. Walk both birds through the north exit. Confirm the chapter title, separate safe forest spawns and access to all existing NPC entrances.
7. At the southern return trail near the small notice, bring both birds together and interact. Verify Registration's gate stays open and arrival/gate dialogues do not replay. Revisit forest and an interior; existing state should remain.
8. Repeat the lever interaction with one pad plus P2 keyboard and two pads. Test disconnect/reconnect, stick release and pause/resume during holding. Existing calibration UI remains at `?inputDebug=1`.

IMPORTANT URL migration detail: browser localStorage belongs to an origin. The user's neutral-stick calibration stored under the old phase2a URL cannot automatically transfer to the new phase2c hostname. If necessary, on the new origin release the sticks and use the existing P1/P2 neutral-calibration buttons once; the calibration implementation and 0.18 radial dead zone are preserved. This migration does not imply a new inertia bug.

## Deferred
No village cinematic, Mushroom combat, battle vortex, card inventory, adventure levels, NPC quests/puzzles, boss or ending implementation. The December 9 full-Chapter-1 target remains broader project context, not a claim of completion or a new scheduled task. This delivery stops at Phase 2C.1.
