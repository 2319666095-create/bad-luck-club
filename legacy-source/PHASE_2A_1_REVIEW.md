# Phase 2A.1 — Player Guidance and Navigation

## Exact blocker
`mushroom` was a message-only NPC. `mushroom-barrier` is a permanent static solid in map geometry. There is no tutorial combat or victory-to-gate handler. Enter did not and could not open it. Previously `?dev=forest` existed but was not discoverable in normal play.

## Implemented
- First-entry onboarding/Controls panel; separately labeled keyboards and controllers, Pip Fire / Peb Wind, available interaction and pending lessons.
- P1 WASD / E / Q / R; P2 arrows / Enter / Right Shift / Right Ctrl. Standard pads retain left stick / south / west / north buttons. B/Circle and Backspace cancel; Peck no longer cancels dialogue. Menu selection works from either keyboard or pad.
- Game-focused modifier shortcut suppression. Right Ctrl plus P1 letter keys can collide with browser/OS commands; OS-reserved keys and hardware ghosting cannot be guaranteed. Nonstandard controller maps may differ; disclosed in Controls.
- Per-player nearby prompts for talk, inspect, buildings, branch reservations, gates and travel/cooperation. Failed empty interaction provides feedback. Locked abilities explain the pending tutorial without fake effects.
- Mushroom and gate open a clearly labeled Developer Preview choice. Explicit confirmation moves BOTH birds to existing main-forest spawns, retaining the solid normal gate and every quest/inventory/victory flag. A transient return marker north of the gate returns both birds to Registration. Restart clears preview mode. Existing URL-based spatial review is retained.
- Onboarding descriptors reserve Trial Pass, cooperative gate, Peck, Fire, Wind, cooperative abilities and actual tutorial victory. No unlock/quest commits implemented.
- Unchanged forest geometry, collision, movement, camera, residents and legacy crate/quest systems.

## Validation
95 Node tests pass, including existing gameplay/navigation/camera regressions, explicit preview choice, unchanged progression on preview/ability attempts, both keyboard bindings, modifier handling, gate blockage and routes from both preview spawns to main forest and return marker. Production Vite build passes; existing Phaser bundle-size warning remains.
Browser rendering and physical controllers are UNVERIFIED: this executor has no cua_repl browser tool. Sites workflow helper scripts also absent; used direct Git plus npm build and deployment tar fallback. No alternate browser route used.

## Deferred
Actual Mushroom combat, tutorial victory, real gate unlocking, ability effects, Trial Pass lesson, registration gate lesson, interiors and all Phase 2B work. Stop here for user review.

## Recovery
Baseline tag: recovery/phase2a-before-guidance (9bb2368888cd615b92a50e46649fa3f167f2cda4).
Task/session summary: docs/recovery/SESSION_2026-11-09.md. This is an explicit durable project record, not a restored full chat transcript or a guarantee of ChatGPT chat retention.
