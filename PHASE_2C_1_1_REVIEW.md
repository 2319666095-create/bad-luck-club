# Phase 2C.1.1 — Exit transition and dialogue layout

## Root cause
The north trigger was a 200×80 rectangle at (560,190). At walking speed 205, a bird overlaps its vertical band for only about 0.52 s. Both birds must overlap continuously for 0.4 s. A small arrival stagger therefore makes them walk through without completing the dwell; they then stop at the north collision cap outside the trigger, with no further transition possible. Its width also omitted the sides of the walkable corridor. A physics/input-driven regression reproduces the old failure with birds 90 units apart and verifies the replacement succeeds.

The exit now spans the whole terminal corridor: 320×180 at (560,170), from its north wall to y260. Birds cannot overshoot it at the north cap, so the first bird safely waits for the second. The gate collider, lever rules, target scene key `woodland`, named tutorial arrival, identities and shared tutorial state are unchanged.

WorldScene now stops input/motion and guards duplicate travel, fades out for 250 ms, starts the existing destination on camera fade completion, and fades in for 250 ms. The fade is used for Registration departures and returns; existing indoor travel remains unchanged. Paired destination spawns remain outside return triggers. Completed tutorial progress stays in the existing shared session.

## Reusable dialogue presentation
- `presentation: 'bubble'` uses the existing dialogue contents/owner controls in a small screen-clamped bubble near the current speaking bird. Pip/Peb use distinct accents/corners; the anchor is recalculated from camera scroll/zoom and speaker each frame. Tutorial arrival and gate exchanges opt into it.
- Ordinary dialogue defaults to a compact lower-screen panel. The surrounding menu/card/backdrop is removed only while in dialogue mode; pause/inventory/controls keep their existing panels.
- Optional `choices: [{label,onSelect}]` provides owned up/down or stick navigation, existing interaction confirmation and cancellation. Existing scripted dialogues remain unchanged and continue using owned advance/cancel. Selection callbacks run only on confirmation of the final line, never cancellation. No NPC quest scripts were rewritten.

## Files
Modified: `src/world/RegistrationClearing.js`, `src/scenes/WorldScene.js`, `src/systems/RegistrationTutorial.js`, `src/systems/DialogueSession.js`, `src/ui/GameUI.js`, `src/style.css`, `index.html`.
Created: `src/ui/DialogueLayout.js`, `tests/exit-layout.test.js`, `PHASE_2C_1_1_REVIEW.md`.

## Verification
149 Node tests pass (145 prior plus 4 new). New tests reproduce old staggered exit failure using actual movement/collision and TransitionSystem, prove terminal-area success and duplicate lock, test small/large screen edge clamps, camera/speaker projection and owned choice navigation/confirmation/cancellation. Existing tutorial state, gate, safe forest arrival, forest/interior navigation, input/calibration and UI ownership regressions pass. Production Vite build and git diff checks pass; existing Phaser bundle warning remains. No lint script exists.

No browser playthrough or physical-controller test was performed: the required Sites cua_repl tool remains unavailable. Camera fade runtime events, rendered bubble placement, responsive panel sizing and physical two-pad arrival are pending browser acceptance. Unit tests verify mathematical layout and transition behavior, not actual browser painting or Phaser lifecycle. Existing Sites direct Git/Vite/tar fallback is used for publishing.

## Manual verification
1. Open the normal Phase 2C URL with no query. Confirm the first exchange appears above the speaking Pip/Peb instead of a centered backdrop. P1 E/A advances; Backspace/B cancels. Test window resize/edge positions.
2. Move both birds, approach the booth, read the notice in the lower panel and finish it.
3. Bring both birds to different levers, hold E/Enter or each pad A, finish opening and the short exchange.
4. Walk one bird north first and let it wait at the end of the path; follow with the other. Both should trigger the short fade and appear separately at the existing forest tutorial entrance. Repeat with nearly simultaneous arrival.
5. Move/release both birds in the forest; visit an NPC interior and return.
6. Bring both birds to the southern Registration return trail and interact. Confirm the return fade, open gate and retained tutorial completion with no arrival replay.
7. Exercise existing pause/controls/inventory during dialogue and restore it. Optional choices are supported by the reusable definition API; existing NPC scripts do not yet expose new branching story content.

No new maps, art, mechanics or tutorial steps were introduced. The in-memory session still resets on reload as previously documented.
