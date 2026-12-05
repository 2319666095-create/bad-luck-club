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
