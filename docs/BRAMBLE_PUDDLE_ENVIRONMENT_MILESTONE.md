# Bramble Puddle Environment Milestone

**Accepted 2026-12-05 (Asia/Shanghai).** E4.4.2D passed the user's manual acceptance for the demo. Minor visual/collision imperfections are accepted and deferred; do not reopen them in this checkpoint.

## Immutable baseline and recovery

- Accepted gameplay/source commit: `4e5f6df3180e641a95649195264ff37e7d499e06` (shared development branch `development/shared-e3.3.2c`).
- Accepted deployment commit: `e3092f93c1bb429205626ea9bbb7a247d31b2e6f` (Pages branch `recovery/pages-e3.3.2c`).
- [Playable test](https://2319666095-create.github.io/bad-luck-club/?v=e442d); [collision diagnostic](https://2319666095-create.github.io/bad-luck-club/?v=e442d&waterwayCollision=1).
- Recovery branch: `checkpoint/bramble-puddle-environment-milestone`, pointing to the documentation-only milestone commit on the shared development branch. The accepted gameplay and deployed Pages commits are unchanged.
- [Complete checkpoint source ZIP](https://github.com/2319666095-create/bad-luck-club/archive/refs/heads/checkpoint/bramble-puddle-environment-milestone.zip). This archive includes the tracked current source, assets, levels, fonts, tests, docs and legacy-source; excludes .git history, local saves and untracked credentials. The checkpoint branch is intended to remain fixed; use the resulting milestone commit SHA for an immutable archive.

## Environment assets

Authoritative production assets are the 12 registered WebP layers in `assets/environments/waterway-integrated/`; see [E4.4.2C](E4.4.2C.md) for native anchors and dimensions. Fixed integrated_initial at (3664,3092), 1438×736, 1:1; bridge_foreground_rail at (4236,3511), 156×102, depth 3590; other layers: intake_water, upstream_water, bridge_water, bridge_tail_water, basin_water, basin_inlet, basin_to_gate, gate_opening, downstream_water, wetland_restored. Preserve original terrain, pond, path, vegetation and Canopy Home. The historical modular art remains archival, not runtime rendering.

## Authoritative collision and interaction layout

`src/world/WaterwayEnvironment.js` defines ground-plane silhouettes and eight-unit horizontal strips; 117 waterway colliders verified by the actual array passed from `WorldObjects.solids()` through `WorldScene.moveFrame` to `movePlayers`. `buildRuntimeGeometry` applies Tiled layout then waterway collision identically in ordinary woodland and A/B/C. Bridge deck is open; rail NE (4376,3515), 28×21 and rail SW (4260,3560), 28×22; gate-side path shoulder correction only x4800–4860/y3520–3560. Bird bodies 30×27; do not treat sprite bounds as solids. The E4.2 historical marker-only preview remains intentionally collision-free.

| Station | Centre (x,y) | Approach (x,y) | Radius |
|---|---|---|---|
| Intake | 4040,3688 | 4100,3760 | 115 |
| Diversion | 4184,3550 | 4260,3520 | 95 |
| Basin | 4520,3474 | 4520,3560 | 115 |
| Cooperative gate | 4700,3470 | 4640,3540 and 4760,3520 | 125 |
| Wetland | 4858,3270 | eastern route | 0 |
| Puddle | 4020,3780 | 3960,3780 | existing NPC interaction |

Developer pair spawn (4380,3560), (4460,3560). These are geometry/approach reference values, not implemented E5 puzzle actions.

## Visual states and verification

A Initial: fixed art + rail, intake inactive, channel dry, basin empty, gate closed, wetland dry. B Basin Filled: A plus basin_water only. C Restored: B plus intake/upstream/bridge water, basin inlet/link, gate opening, downstream and restored wetland. Normal gameplay defaults to A; developer states are isolated, no save writes. Prior browser harness: A/B/C and ordinary continue mode 1,221 input frames each, 117 live colliders, 390 paired route steps and 11/11 regression suites passed. User manual acceptance now supersedes the earlier pending visual-approval status. The second role-swapped automation and direct obstacle probes for both birds were interrupted; not counted as automated passes. Previous before/after runtime captures were local and not recovered for online delivery.

## Deferred polish and next phase

Minor visual seams/occlusion and collision-edge imperfections accepted for demo; refine only in a later polish pass if needed. Narrow passages may require sequential movement. Water is static authored state layers, no fluid simulation or wheel/lever animation. No production puzzle, reward, Personal Raincloud integration or permanent quest progression added. Drizzle Hut and chest remain untouched. Next: **E5 — Normal Cooperative Waterway Puzzle**, explicitly not started in this checkpoint.

## E8 — Eastern Woods Complete Milestone

### Final status

E8 is a stabilization and regression milestone based on the user-accepted E7 implementation. No gameplay or artwork changes were required after the checks. The complete `drizzle_waterway` quest is present in the shared source; the recovery point retains all runtime assets including the approved Waterkeeper's Charm artwork.

### Persistent quest and save behavior

`drizzle_waterway` progresses through `investigate`, `fill_basin`, `operate_gate`, `return_to_drizzle` and `completed`. Basin filling is available via either distinct-player cooperative operation (intake + diversion, 3 continuous seconds) or a Personal Raincloud within radius 60 of the basin for 3 continuous seconds. Both methods call the same idempotent basin completion path. Completing the gate restores the environment and saves `return_to_drizzle`. Drizzle's completion transaction atomically persists the completed quest, +20 Lucky Pennies, and one unique protected `waterkeepers_charm`; repeat conversations do not regrant. The existing Drizzle chest still gives Dry Supplies ×1 and Lucky Pennies ×5 once. E8 E2E tests saved/reloaded at persistent stages and verified equal final states for normal, Pip-raincloud, and Peb-raincloud paths.

### Environment and interactions

Runtime art remains the integrated 12-layer set in `assets/environments/waterway-integrated/` with fixed initial layer at (3664,3092), 1438×736, and the separate bridge foreground rail at (4236,3511), 156×102, depth 3590. State A is Initial (dry); B adds basin water only; C restores intake/channel/gate/downstream/wetland water layers. Static scenery and collision are the same across the previews. The supplied 1254×1254 transparent WebP charm remains at `assets/waterkeepers_charm.webp`.

The same 117 localized waterway collision strips are passed through the regular `WorldScene.moveFrame` movement path in normal woodland and Developer A/B/C. Bird foot collision is 30×27; bridge deck stays traversable and its two localized rails retain their blocking/occlusion bounds. Approach positions: intake (4100,3760), diversion (4260,3520), basin/raincloud (4520,3560; radius 60), gate controls (4640,3540) and (4760,3520), investigation (4420,3560), Puddle (4020,3780) with approach (3960,3780). The reminder is eligible only in the Bramble Puddle area during `fill_basin` before completion, independent of current raincloud eligibility; it clears on area exit or completion.

### E8 verification and limits

Node v24.22.3 ran `node --test tests/*.mjs`: **17 passed, 0 failed**. The added isolated end-to-end test completes the clean-save quest through all three basin-filling paths, checks the common final state and rewards, and reloads at persistent stages. Existing chest, save migration, waterway collision/state, reminder, quest/NPC and item UI regressions also passed.

The online browser was checked on the E8 deployment: the completed Quest Log, charm artwork/count, 20 pennies and repeat Drizzle dialogue rendered without console errors/warnings. The live browser was already in a seeded completed Developer Test save; therefore the browser check did not replay a clean-start run or live movement across every route. Nib shop and mushroom combat were not separately manually replayed in this pass. These are the E8 verification limits, not reported as passes.

Previously accepted demo polish items remain deferred: small local art/occlusion seams and collision-edge imperfections, static water layers (no fluid simulation or wheel/lever animation), and a few narrow passages that may require sequential movement. No new feature phase is started.

### E8 references

- Accepted E7 baseline: `74cbc04b8c2cea5332513fb7d8272aea71a7a678`.
- E8 test/source commit before final documentation: `df73724bb8d401f65feb2c558352f73dd4ff99b1`.
- Pages deployment: `a951abe35f9593644df2d974afad03f1746e79a3`; [test URL](https://2319666095-create.github.io/bad-luck-club/?v=e8).
- Fixed E7 baseline checkpoint: `checkpoint/eastern-woods-e7-baseline`.
- Final E8 recovery checkpoint: `checkpoint/eastern-woods-complete-milestone` (points to the final documentation commit).
- Complete recovery source ZIP: generated from the immutable final commit and verified against the repository tree; excludes `.git` history and local saves/credentials. The archive name is `Eastern_Woods_Complete_Milestone.zip`.

The in-repository project handoff is `Bad Luck Club 项目交接` and the project status is `DEVELOPMENT_STATUS.md`. Use these records and the linked phase documents as the source of truth when starting a future session. E8 is complete; await final user approval before any next phase.
