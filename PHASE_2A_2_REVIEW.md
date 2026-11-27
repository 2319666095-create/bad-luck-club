# Phase 2A.2 — Controller Input Fix & Movement Polish

## Root cause and evidence
The Phase 2A.1 polling code already read fresh gamepad snapshots every frame and applied a radial dead zone of 0.20. Keyboard movement took priority while held; gamepad movement was recomputed on keyboard release. No cached stick axes or input-source latch was found. Disconnected pad assignments and button history were already cleared.

The movement layer nevertheless interpolated velocity with `1 - exp(-22 * dt)`, even after input became exactly zero. This retained velocity on BOTH axes and continued moving the collision body, distance metric and walking animation. Reproduction using the published baseline movement function: after 30 frames of southward movement at 60 Hz, the first zero-input frame still had vy=142.070954 units/s and moved 2.367849 units. This establishes a code cause independently of controller hardware.

No physical controller is attached to this execution environment, so actual resting-axis values on the user's device have NOT been measured. Hardware noise can coexist with this confirmed code bug. Noise inside the configured radial threshold now produces exactly zero. A resting magnitude above 0.18 still produces intentional-looking input; use diagnostics to measure it before tuning the threshold or recalibrating the device.

## Changes (exact files)
- `src/input/InputManager.js`: configurable per-manager radial dead zone, default 0.18 (`new InputManager(host, source, {deadZone: .18})`, or `input.deadZone` in developer code). Radius at/below threshold returns exact (0,0). Outside, magnitude `(radius - deadZone)/(1 - deadZone)` is clamped to one while preserving direction. Invalid axis values fail to zero. Exposes raw/processed axes and effective source for diagnostics; existing key/button bindings, keyboard priority and controller slot assignment are retained.
- `src/systems/MovementController.js`: direct current-frame walking velocity; no acceleration or release tail. Both axes are overwritten every frame, including zero/missing input. Retains diagonal clamping, speed, collision substeps and proximity limits. Final reported velocity and walking flag reflect actual resolved body movement. No position/distance changes on release; no inherited motion on reversal or source changes.
- `src/systems/ExplorationConfig.js`: removes the unused walking acceleration setting; keeps speed 205 units/s and every camera/proximity setting.
- `src/input/InputDiagnostics.js`: optional developer overlay, absent by default. Add `?inputDebug=1` (or `&inputDebug=1` to an existing query). Shows each player's raw axes, processed axes, dead-zone state, active movement source, pad assignment and final body velocity. Noninteractive overlay; no progression effects.
- `src/runtime.js`: initializes the optional diagnostics.
- `src/scenes/WorldScene.js`: refreshes diagnostics during movement and paused/transition frames. Existing input/movement/render orchestration and interactions remain intact.
- `tests/movement-stability.test.js`: twelve focused stability regressions using synthetic Gamepad API snapshots and the actual input, movement, collision, interaction and Bird render code.
- `PHASE_2A_2_REVIEW.md`: this implementation and verification record.

## Verification
107 Node tests pass: all 95 Phase 2A.1 regression tests plus 12 new tests. New coverage:
- Radial boundary, interior noise, continuous rescaling, sixteen sampled directions, configurable threshold and invalid axes.
- Eight movement directions, twenty move/release cycles per direction at 240/60/30 Hz and a long-frame delta. Each release asserts exact zero vx/vy, unchanged position/distance and stopped animation flag on its first frame and subsequent frames.
- Fast reversal and release of one axis while retaining movement on the other.
- Cardinal/diagonal keyboard and full-stick speed equivalence; partial-stick speed remains proportional.
- Keyboard priority and handoff back to current gamepad state.
- Two pads and mixed keyboard/pad movement, with independent stops for Pip and Peb.
- Disconnect while moving, sparse snapshots, connected=false, Gamepad API exceptions, nonfinite axes and idle reconnection; no movement replay and stable surviving slots.
- Collision stops and wall sliding; release resets both axes.
- A interaction after move/stop, preserved facing, held-button edge suppression and reconnection button-history cleanup.
- Explicit stop/missing commands clear previous velocity.
- Diagnostics hidden by default and raw simulated noise distinguished from processed zero.
- Actual Bird rendering clears walk rotation and bob on release.

Existing tests retain cooperative gates, doorway dwell/proximity, independent controls, inventory/dialogue ownership, developer forest preview, locked Mushroom gate, world collision/navigation, arrivals and state persistence. No maps, solids, sprite assets, UI design, progression or save/state formats changed. Existing mouse/UI handlers are unchanged.

Production `npm run build` passes (existing Phaser chunk-size warning only). `git diff --check` passes. No dependencies or lockfile changed. Sites helper scripts are absent in this executor, so source/publication uses the existing project's documented direct-Git, Vite and tar fallback.

## Remaining physical/browser acceptance
The required `cua_repl.js` tool is absent. Under the Sites managed-preview rules, browser preview/automated browser gamepad injection cannot be run here. No alternate browser route or preview server was used. Snapshot tests establish application logic; they do not establish physical controller calibration, browser focus/mapping, perceived feel or actual browser rendering.

For physical acceptance, open the normal URL with `?inputDebug=1`, enter gameplay and connect the controller (press a button if the browser requires activation). At rest, record each pad's raw axes and radius. Verify processed axes and final velocity are exactly zero inside 0.18. Test eight directions, slight/full deflection, rapid reversals, twenty releases, keyboard/mouse UI and pad switching, two simultaneous players, disconnect/reconnect while moving, then A near an NPC or doorway after stopping. Check wall contact, walking animation stop and both-player doorway proximity. Close/reopen without the query to hide diagnostics.

Phase 2A.1 features are retained. Phase 2B, new mechanics, combat, progression unlocks and UI/art redesign have not begun.

## Follow-up 2A.2b — measured resting offset (2026-11-09)
User physically observed P1 resting raw (-0.4355,-0.1153), processed approximately (-0.3189,-0.0855), velocity (-65.3819,-17.3012). This proves nonzero browser input outside the 0.18 threshold; it does not by itself distinguish hardware wear, driver calibration or mapping. The previous inertia fix alone was insufficient for this device.

Added explicit neutral-position calibration in the hidden diagnostic page (`?inputDebug=1`): release the stick and click **P1 校准静止位置**. Calibration subtracts the measured neutral position, rescales each side to preserve full travel, then applies the existing 0.18 radial dead zone. It never automatically learns from a held stick. Reset buttons undo calibration. Button focus returns to the game. Stored separately from game state in browser localStorage, keyed by controller ID, mapping and browser index; other controllers/slots stay independent. If storage is unavailable the setting lasts for this session only. A changed browser index requires recalibration. Nonfinite or extreme readings are rejected. Significant variable drift after calibration still needs physical retesting/recalibration; no claim of physical repair is made.

Files changed in this follow-up: `src/input/StickCalibration.js` (new), `src/input/InputManager.js`, `src/input/InputDiagnostics.js`, `tests/calibration.test.js` (new), `tests/movement-stability.test.js` (diagnostic DOM fixture), and this review file. Default gameplay UI remains unchanged; calibration controls appear only on explicit diagnostic opt-in.

Validation: 111 tests pass, production build passes with the existing bundle-size warning. Added reproduction of the user's exact values, zero velocity/body displacement after calibration, resting jitter, all full-travel directions, repeated releases, persistence/reconnect, device isolation/reset and unavailable-storage handling. Browser rendering and the user's physical calibration result remain unverified in this executor.
