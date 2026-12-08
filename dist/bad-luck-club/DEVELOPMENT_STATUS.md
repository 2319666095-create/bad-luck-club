# Unified Demo — NPC dialogue portraits

Hazel, Moss, and Drizzle now sit higher behind the narrative dialogue paper, showing more of their upper bodies. Their artwork and proportions are preserved. A viewport-relative limit keeps raised portraits below the top edge on tall choice panels. The adjustment applies only to these three named NPCs.

Focused browser checks used Hazel's exterior encounter, Moss's Basement Secret story, and the Drizzle narrative preset. Side-by-side captures show each portrait above the same panel before and after the change. The fix is awaiting visual acceptance before production deployment.

# Moss's Burrow — COMPLETED

The user confirmed Moss's Burrow complete on 2026-12-07 (Asia/Shanghai). The completed W1.2D–W1.2G.2 work is on `development/moss-w12d`. The repository-root runtime is authoritative. See the [current handoff](docs/handoff/START_HERE.md#moss-完成交接) for entry points and save behavior.

| Area | Completed work |
| --- | --- |
| Elevator and Attic | Collect and install the three repair parts, hold the two repair stations together, hear Moss's repair dialogue, and take the lift to the Attic. Either the cooperative weight solution or the existing raincloud alternative completes the balance puzzle. After Moss's follow-up, return by lift and enter the unlocked ground-floor hatch together. |
| Basement art and navigation | The approved complete PNG is displayed at its original aspect ratio. The painted worktable and furniture use aligned collision and foreground layers. Both birds arrive by the left ladder, which is also the paired return route. The walkable floor ends before the painted back wall. |
| Narrative and optional investigations | The first arrival and departure have approved dialogue, with an alternate departure opening after all three documents are read. Trial Pass, Old Records, and Survival Rules can be read in any order or skipped. Their flags do not gate the exit, main progression, Boss access, or ending eligibility. Moss's identity remains unresolved. |
| Save continuity | Existing v1 saves retain Moss, Attic, and document state. Invalid old Basement positions fall back to the ladder arrival. A document is marked read only after its dialogue finishes. Completed arrival and departure scenes persist per normal save. The dedicated story and full-route tests leave both save slots untouched. |
| Final visual assets | Each Basement document portrait reuses its exact scene PNG. Moss, Pip, and Peb retain their character portraits. The approved gear, rope, and wooden peg images are used for pickups and installed parts with the existing item IDs. The installed rope rests on the lift floor clear of the post. |

Integration checkpoints: `e95eb56` (unified root route), `79ee9bb` (Basement Secret dialogue), `94bcbec` / `52c2311` (isolated review entries), `422e7f6` (document portraits), `329bcc7` (approved repair art), `8b0a14a` (final rope placement). Targeted Chromium and state checks covered the route, optional reading and save reload, portrait switching, pickup and installation, and the final rope placement. These checks do not establish recovery of an individual browser's local save.

GitHub Pages previously confirmed `bc9d6a3` for the Basement Secret narrative. The later test-entry and visual updates are recorded on the development branch. This documentation update does not deploy production or begin a new phase. Await the user's next instruction.

## Historical development records

The records below describe their own checkpoints and are preserved for reference. Their pending and deployment notes do not describe the completed Moss milestone.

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

## Hosted preview — Phase 4A.4 Hazel Reminder (2026-12-03)

- Registered Hazel's route-stage reminder only while the quest is active, mail sorting and discovery dialogue are complete, and neither route completion nor watermark discovery has occurred. No raincloud ownership requirement or new save flag.
- Reused the approved reminder art, title and styling; the Hazel context uses the full requested reassurance. Active puzzle panels temporarily suppress the reminder to avoid overlap.
- `tests/bad-luck-reminder.mjs` and `tests/hazel-watermark.mjs` pass, including eligibility, scene/load lifecycle, developer preview and reward parity. Actual browser visual verification unavailable in this session. Phase 4A.5 not started.
- Published successfully as Site v50 (commit `c45c39c84fcf3ff5900bc37fcf5c55903144ba23`).

## Hosted preview — Hazel Research Desk visual upgrade, Phase 4A.3C.3B (2026-12-03)

- Research Desk records now reuse the existing Leaf, Ring and Triangle watercolor terrain assets with a fixed warm-beige path, earthy outline, separately rendered compass letters and directional arrow. Directions are West → North, South → West, and East → West; diagrams use their selected record index rather than interactive Route Board rotations.
- No assets or puzzle mechanics were added or changed. The existing Original Route panel, clue text, cooperative controls, and watermark behavior remain in place.
- Verification passed: JavaScript syntax check, existing `tests/hazel-watermark.mjs`, and a targeted render check for all three asset/direction mappings, compass labels, and rotation independence.
- Published successfully as Site v49 (source commit `68d2381bb03527cd4697f43852a166ff0cf0774f`) at https://bad-luck-club-nib-preview.beamingcup7.chatgpt.site. In-game browser screenshot review was unavailable in this session; visual browser acceptance remains unverified. Phase 4A.4 has not started.

## Phase 4A.5.1 — Wayfinder's Compass Artwork Replacement (2026-12-03)

- Replaced the compass reward-notification illustration and added the same official artwork beside the existing compass entry in the Travel Journal's Key Items tab. Both use `dist/assets/wayfinders_compass.png`; the previous SVG is removed. Item ID, description, acquisition, and gameplay systems are unchanged.
- Prepared the supplied transparent WebP as a centered 512×512 RGBA PNG. Cropped to the painted content, preserved aspect ratio, removed low-alpha color fringe/glow pixels, and retained transparent canvas around the artwork. The compass draws at 64×64 px in the Key Items list and uses the existing reward-image sizing in its notification.
- Verification: `tests/wayfinder-art.mjs`, `tests/hazel-watermark.mjs`, and JavaScript syntax checks pass. Automated inspection confirms the PNG dimensions, RGBA transparency, and updated UI references. Browser gameplay screenshot was unavailable; the Sites publish response returned no screenshot.
- Published successfully as Site v52 (source commit `bac50cf788f79c47dee94023ef1c22c5893be096`) at https://bad-luck-club-nib-preview.beamingcup7.chatgpt.site.

## Eastern Woods E2.1 — Drizzle Character Asset Integration (2026-12-03)

- Replaced Drizzle's exterior and hut-interior placeholder renderings with the same official full-body artwork; replaced the dialogue initial with the official portrait. NPC IDs, positions, interaction setup, dialogue, collisions, hut layout and quests were unchanged.
- Added `dist/assets/characters/Drizzle/drizzle_fullbody.png` (1024×1024 RGBA) and `drizzle_portrait.png` (512×512 RGBA). Removed diffuse low-alpha background residue around the painted silhouette, retained anti-aliased outlines and whiskers, preserved proportions, and placed the full-body art on a transparent square canvas. The world sprite uses an 88×88 canvas display, bottom-center anchor (`0.5, 1`) and existing NPC depth convention.
- Verification passed: new `tests/drizzle-art.mjs` checks both PNG dimensions/alpha and the two shared instance render path plus portrait mapping; `tests/hazel-watermark.mjs`, `tests/wayfinder-art.mjs`, and syntax checks for the edited JavaScript modules also pass. Actual in-browser scene screenshots were unavailable from the publishing service, so gameplay appearance in the live browser remains unverified.
- Published and confirmed Site v53 at https://bad-luck-club-nib-preview.beamingcup7.chatgpt.site (deployment succeeded; source commit `b7cbcade6d461ffca1a6b16de9ca5fdebe03b910`).
- E2.1 complete; Drizzle quest and hut artwork work have not started.

## Eastern Woods E2.2C — Drizzle Hut Exterior

- Added the supplied watercolor cottage as dist/assets/environments/drizzle_hut_exterior.png (768×640 RGBA). Removed low-alpha residue and preserved aspect ratio and bottom contact.
- Replaced the actual Tiled hollow-door artwork at (5105,1720), using a 192×160 display, bottom-center origin and depth 1720. The old procedural fallback and unrelated buildings are unchanged; no map, collision, NPC, quest, or interior edits.
- Automated regression: one rendered hut, exact footprint, entrance availability for both players, solo rejection, interior exit, PNG dimensions and character/Hazel regressions passed. Live gameplay screenshot and manual controls remain unverified.
- Published successfully as Site v54 (source commit e558bf0e6e6673170f65f2e959f6d05765019ca5) at https://bad-luck-club-nib-preview.beamingcup7.chatgpt.site. E2.2C complete; interior artwork work has not started.

## Eastern Woods E2.2C.1 — Drizzle Hut Scale Adjustment (2026-12-03)

- Increased only the Drizzle exterior illustration from 192 × 160 to 288 × 240 world units. The 1.2:1 asset proportions, original PNG, bottom-center anchor (5105,1720), and depth 1720 are preserved; Drizzle's sprite and position are unchanged.
- Expanded only the hut collision footprint proportionally from 160 × 100 to 240 × 150, anchored to the same bottom edge (y=1720). The southern approach and `drizzle-entry` region (5096,1831; 190 × 90), interaction range, and two-player requirement remain unchanged. The hut art ends at y=1720, leaving the entrance approach below it; Drizzle remains below and to the right of the expanded wall collision.
- Updated the focused hut regression to assert new rendering and collision dimensions, fixed anchor/depth, unchanged Drizzle placement, and both-player entry/exit. Browser gameplay screenshot capture is unavailable in this session; the packaged site may not provide one.

## Eastern Woods E2.2C.2 — Decorative Creek Integration (2026-12-03)

- Added the supplied creek as `dist/assets/environments/drizzle_hut_creek.png` (1501 × 874 RGBA). Cropped transparent padding; cleared 27,031 low-alpha residue pixels and neutralized edge colors on 7,997 partially transparent boundary pixels while retaining the watercolor artwork and soft alpha edges.
- Loaded only in `woodland`. Rendered at 320 × 186.33 world units, bottom-center anchor (4840,1780), depth 1690, beneath the enlarged hut (depth 1720) and actors. The creek's bounds end at x=5000 and y=1780; the entrance region begins at x=5001/y=1786, leaving a small visible gap before the southern approach. Its eastern pool edge is placed beside the hut's left-side wheel outlet.
- No creek collision was added; it is decorative and does not occupy the entrance or Drizzle approach. The hut collision remains 240 × 150; the existing two-player entrance and return behavior are unchanged.
- Verification passed: focused hut/creek render, asset loading, dimensions/alpha, bounds, clear approach and collision reachability checks; Drizzle artwork and Hazel watermark regressions; syntax checks. In-game browser scene capture is unavailable; the hosted Site screenshot is the start screen, so visual gameplay placement remains to be confirmed in the browser.

## E2.2C.2 Placement Correction (2026-12-03)

- Adjusted the creek placement after reviewing the user's in-game screenshot. The previous placement left a visible gap to the waterwheel outlet; the creek now uses bottom-center anchor (4880,1695), shifted 40 units east and 85 units north. Its water-bearing edge meets the wheel outlet area while remaining below the hut and character layers.
- Display dimensions, artwork, alpha treatment and depth are unchanged. The creek's bottom remains north of the `drizzle-entry` zone; no collision or entrance logic changed.
- Targeted hut/creek, Drizzle artwork and Hazel-watermark regression checks pass. This correction is prepared for v57; screenshot-based in-game visual confirmation after publish is still needed.

## E2.2C.3 — Drizzle Developer Test Shortcut (2026-12-03)

- Added `Drizzle's Hut & Creek - exterior` to the startup Developer Test destinations. It enters Woodland with Pip and Peb at the existing two-player hut entrance so the hut, creek/wheel connection, NPC approach and enter/exit behavior can be checked immediately.
- The shortcut uses the existing Developer Test mode and its isolated save slot; it does not change normal gameplay or automatically enter the hut.
- `tests/drizzle-dev-shortcut.mjs` passes: menu destination, developer-save routing, collision-safe arrival positions, and solo rejection/two-player acceptance at the existing entrance. Hut/creek rendering regression also passes.

## Eastern Woods E2.3C — Drizzle Hut Interior Artwork (2026-12-03)

- Extracted the supplied interior sheet into six RGBA PNGs under `dist/assets/environments/`: `drizzle_hut_interior.png` (960×880), `drizzle_tea_table.png` and `drizzle_shelf.png` (512×512), plus `drizzle_chair.png`, `drizzle_coat_rack.png`, and `drizzle_storage_chest.png` (256×256 each). Furniture was isolated onto transparent square canvases and fitted proportionally; no artwork was generated.
- Replaced the Drizzle Hut's procedural room backdrop with the approved background at scene origin, 960×880, depth -10000. Hid the replaced hut-only procedural floor, wall, window, rug and water decoration. Other interiors are unchanged.
- Replaced the five hut furniture visuals with separate images while retaining the existing positions and collision footprints. Images use bottom-center anchors and depth based on their existing footprint Y; Drizzle, both player spawns, the exit, and all collision and transition data remain unchanged.
- Added `tests/drizzle-interior-art.mjs` for image dimensions/alpha format, asset loading, mapping, display dimensions, anchors, and unchanged room object/exit coordinates. This is code-level verification; browser screenshots and live visual alignment are still pending.
- Verification passed: `tests/drizzle-interior-art.mjs`, `tests/drizzle-hut-art.mjs`, and `tests/drizzle-art.mjs`; syntax checks for the two edited modules and `git diff --check` also pass. The tests confirm asset dimensions and RGBA format, independent PNG mapping and display sizes, bottom-center anchors, Drizzle's original position, hut exit coordinates, and existing exterior/entrance regressions. Browser screenshots were not available, so actual in-game layout and visual alignment remain unverified.
- Published and confirmed Site v60 at https://bad-luck-club-nib-preview.beamingcup7.chatgpt.site (source commit `9bd408c1f355ff590a9a79ae21e10e269be13b8f`). E2.3C complete; Drizzle's narrative and quest development have not started.

## E2.3C Visual Follow-up — Interior Scale, Exit Overlay, Furniture Shadows (2026-12-03)

- Matched Drizzle Hut camera behavior to Nib's Shop and Hazel's Treehouse: fixed full-room framing fitted to the viewport instead of player-follow zoom. World dimensions and room coordinates are unchanged.
- Suppressed the old procedural door graphic over the approved southern doorway artwork. The `drizzle-exit` transition remains at (480,665) with its existing two-player rule.
- Reworked furniture ground shadows to be shorter and wider under the visual feet, with Y depth immediately below each image. Furniture scale and collision footprints are unchanged.
- `tests/drizzle-interior-art.mjs`, `tests/drizzle-hut-art.mjs`, and `tests/drizzle-art.mjs` pass; syntax checks and `git diff --check` pass. A new in-browser screenshot was not available, so visual confirmation remains pending.
- Published and confirmed Site v61 at https://bad-luck-club-nib-preview.beamingcup7.chatgpt.site (source commit `1f21156dcc5186ab3cbbc998f3cdb54f5e0afe15`). The site reports active; browser screenshot review remains unavailable.

## E3.3 — Drizzle introduction and quest foundation

- Exterior invitation and interior quest acceptance are separate owned dialogue sessions. Declines remain retryable; no choice changes bad luck. Invitation unlocks the existing cooperative entrance and derives exclusive NPC presence and collision from `areas['drizzle-hut'].invitationAccepted`.
- Quest `drizzle_waterway`: A Little Water Goes a Long Way. Acceptance activates stage `investigate`; future stages are defined but have no progression hooks. Quest Log and Travel Journal show the initial objective/description. Repeat dialogue does not advance or duplicate the quest.
- Existing saves with a hut visit or checkpoint retain access on load. No unrelated progress reset; room geometry/art unchanged.
- All eight hosted-checkout automated test scripts pass, including the new dialogue, persistence and entrance regression. Browser playthrough pending.
- Published Site v65 successfully (commit `cc818deb1ef4634cdc7a0d24f248c932559227fa`). E3.3 stops here pending approval for E3.4.

## E2.3D.3 — Final interior integration preparation (2026-12-03)

- Original P2 downloaded by user and installed byte-for-byte as `dist/assets/environments/drizzle_hut_interior.png`, 1672×941 PNG. Source and installed SHA-256 match. Drawn proportionally at (720,405) in the 1440×810 world, centered origin; old procedural shell and independent shelf rendering removed.
- The original shelf asset remains present; the shelf object remains solid and decorative, without duplicate art.
- P2-based floor bounds x145–1295, y265–750; shelf footprint (1157,267) 174×44; tea (300,410), chair (220,490), coat rack (210,294), chest (1195,530), Drizzle (925,355), spawn (675,670)/(765,670), exit (720,720). Furniture interaction prompts suppressed; exit prompt corrected. Fixed camera retained.
- Local automated geometry, transition, furniture mapping, camera and character/exterior regressions pass. Developer shortcut regression passes. Isolated local browser capture attempt did not produce a screenshot; actual gameplay visual alignment remains pending approval.
- Published Site v64 successfully, source commit `bc807a22bfb281a0637726f7811c354b0c5795a0`. Awaiting visual approval before Drizzle quest development.

## E2.3D.1 — Drizzle widescreen layout (2026-12-03)

- Runtime room 1440×810; walkable rectangle x=160–1280, y=160–720. Old portrait background retired from runtime; temporary procedural wood floor, walls, rug and threshold use the new coordinates. Standalone artwork remains pending.
- Tea (380,365), chair (245,470), shelf (1160,195), coat rack (235,205), chest (1170,495), Drizzle (930,330), spawn (675,590)/(765,590), exit (720,680). Furniture uses proportional square canvases and bottom-center ground anchors at collision front edges; localized contact shadows instead of a broad oval.
- Drizzle-only fixed full-room camera with immediate resize fit; viewport checks at 1920×1080, 1366×768, 1280×800 and 1024×768. Automated furniture solidity, central walking area, NPC approach, spawn and paired exit checks pass. Exterior, character and developer shortcut regressions pass. Actual browser visual checks pending.
- Published Site v63 successfully (commit `9c3d640d26a61e8b9eef677083777665e642bad0`). Awaiting standalone widescreen background and manual gameplay visual approval.

## E2.3C Visual Follow-up 2 — Responsive Centering and Furniture Ground Anchors (2026-12-03)

- Adjusted fixed interior camera bounds to include balanced horizontal margins when a wide viewport is wider than the Drizzle room. The full 960×880 room remains proportional and is centered; responsive fit is tested at 1440×900. No scene coordinates or item sizes changed.
- Corrected transparent bottom padding in the chair, coat rack, shelf and storage chest PNGs by aligning their painted alpha bounds to the canvas bottom. This removes the 6–27 world-unit visual gap caused by transparent padding while preserving each painted pixel's scale. Table art was already bottom-aligned.
- Furniture shadow ovals now sit directly below the artwork roots with a thinner profile. The prior follow-up's camera centering and old door overlay removal remain.
- `tests/drizzle-interior-art.mjs`, `tests/drizzle-hut-art.mjs`, and `tests/drizzle-art.mjs` pass; edited module syntax and `git diff --check` pass. In-browser capture is not available, so the refreshed live appearance still needs visual review.
- Deployment status: pending verification.

## E3.3.1 - Drizzle Hut Spatial Refinement (2026-12-04)

- Preserved the original P2 background, 1440 x 810 room, fixed responsive camera, E3.3 dialogue/quest state, and all other scenes' character sizes.
- Inside `drizzle-hut` only, Pip and Peb now render at 1.28x (about +28%); Drizzle is 112 x 112 instead of 88 x 88 (about +27%). Drizzle's physical footprint is 48 x 38 instead of 38 x 30, and his talk range is 112 instead of 90. Player movement collision footprints remain unchanged; all character foot anchors stay at their world positions.
- Reorganized seating: tea table at (365,445), 208 x 208 display with 128 x 76 collision; chair at (255,515), 140 x 140 with 82 x 62 collision; Drizzle at (505,435), near the table's upper-right. Coat rack at (205,330), 164 x 164 display with 78 x 52 collision. Chest at (1210,470), 189 x 189 display with 136 x 78 collision, below and near the baked-in shelf. The independent shelf sprite remains disabled. The central rug and southern approach are unchanged.
- Furniture keeps bottom-center rendering and Y depth from its collision-footprint base. Contact-shadow centers now align with the visible PNG bases; the former per-leg shadow offsets placed them above ground contact. Collision rectangles moved and resized with each prop.
- Moved and narrowed the paired exit trigger from (720,720), 190 x 90 to (720,770), 170 x 60. Players beside the rug no longer qualify; both players can still overlap the southern doorway zone from the walkable floor.
- All eight hosted regression scripts passed, including scale isolation, interaction reach, furniture placement/shadow alignment, exit prompt threshold, paired exit, Drizzle quest/save behavior, exterior, Reminder, Hazel watermark and Compass. Syntax and whitespace checks passed. No gameplay screenshot capture was available, so final in-browser visual confirmation remains pending.
- Published and verified as Site v66 at https://bad-luck-club-nib-preview.beamingcup7.chatgpt.site (source commit `37bc2bf9cc9244edfb3b538ae7b0788da0cf099d`). E3.4 has not started.

## E3.3.2A - Drizzle High-Resolution Rendering Fix (2026-12-04)

- Audited the approved source and render path. The only available full-body source is `dist/assets/characters/Drizzle/drizzle_fullbody.png`, a 1024 x 1024 RGBA PNG (1,007,946 bytes; painted alpha bounds x=156..867, y=12..1009). No higher-resolution original was present in the project or Library search, so no upscaling or replacement artwork was used. The approved dialogue portrait remains a separate 512 x 512 PNG.
- Both exterior and interior instances already shared `drizzle-world`. It was previously copied from 1024 x 1024 to an equally sized Canvas texture, then minified directly to 88 or 112 world units. That asks the sampler to reduce about 9 source pixels per rendered pixel, while Pip/Peb's source frames are 512 x 512. PNG loading is lossless, the canvas preserves alpha, and filter 0 is linear; the quality gap came from excessive minification of detailed watercolor ink into a small sprite.
- `ArtAssets.js` now makes one high-quality Canvas reduction to a maximum 512 px texture, preserving source aspect ratio and transparency. The original approved PNG and visible character scales are unchanged; exterior 88 x 88, interior 112 x 112. Anchors, shadows, collision, interaction, and portrait paths are unchanged.
- Verification passed: all eight hosted regression scripts, fullbody/portrait RGBA metadata, source alpha bounds, both instance paths, unchanged sizes, one-pass 1024-to-512 filtering settings, and syntax/whitespace checks. The quality correction was verified at code and asset level; no before/after gameplay screenshot capture is available in this session, so live visual sharpness should still be checked in the preview.
- Published and verified as Site v67 at https://bad-luck-club-nib-preview.beamingcup7.chatgpt.site (source commit `56866a93d403d1f5f812df5d4e91dcbad1b8bb66`). E3.3.2A complete; no background work started.

## E3.3.2C - P2 Enhanced Drizzle Hut Interior Integration (2026-12-04)

- Added the supplied chest-free interior artwork as `dist/assets/environments/drizzle_hut_interior_enhanced.png`, normalized to 1440 x 810 with high-quality proportional scaling. Retained the original 1670 x 941 image as `drizzle_hut_interior_enhanced_source.png` and the previous 1672 x 941 P2 image as `drizzle_hut_interior_p2_original.png`.
- Drizzle Hut alone now loads and draws the enhanced image. Existing 1440 x 810 room and responsive fixed full-room camera are retained. Other scenes are unchanged.
- Disabled independent render and shadows for painted-in table, chair, coat rack, shelf, sideboard, sofa, and bench. Invisible collision footprints: table (390,449) 150 x 54; chair (284,519) 96 x 48; shelf (1155,278) 150 x 42; coat rack (238,360) 68 x 38; sideboard (740,313) 226 x 48; sofa (918,431) 190 x 70; bench (206,688) 220 x 58. Decorative items remain non-blocking.
- Kept the independent storage chest at (1195,526), collision 118 x 68, 189 x 189 sprite with bottom-center anchor and contact shadow. Drizzle's final position after E3.3.2C.1 is (1148,442), with the approved 112 x 112 sprite, 48 x 38 physical footprint and 112-unit talk range. Southern paired exit remains centered at (720,770), 170 x 60; southern spawns remain (675,670) and (765,670).
- Quest/save logic, dialogue, and Drizzle's 512px prefiltered rendering are unchanged. Original P2 remains byte-for-byte available as a separate asset.
- Verification: all eight existing regression scripts pass, including the updated interior-art checks for asset dimensions, furniture suppression/solids, chest access, Drizzle approach, responsive camera, southern doorway prompt, quest/save migration, and unrelated Hazel/forest systems. `git diff --check` passes.
- Published runtime is GitHub Pages at `https://2319666095-create.github.io/bad-luck-club/`, built from source commit `cf15bd1e7779fa8c2423a09803fb8f3a52c00e71` (deployment run `47296229065` succeeded). The original ChatGPT Site remains v67 and unchanged; its Site deployment pipeline was unavailable, so no new Site version is claimed. E3.4 has not started.

## E3.3.2C.1 - Drizzle Interior Position Correction (2026-12-04)

- Moved the interior Drizzle anchor from (1055,414) to (1148,442), +93 world units right and +28 down, onto the open floor between the sofa and storage chest.
- The existing object anchor drives the fullbody sprite, 48 x 38 collision footprint, talk origin/range and contact shadow together. Sprite scale (112 x 112), approved artwork/filtering, ground anchor, furniture, chest, camera, dialogue, quest/save state, exterior placement and all other scenes are unchanged.
- Position is separated from the sofa solid (918,431,190 x 70) and storage chest solid (1195,526,118 x 68). Both open-floor sides remain reachable; the 112-unit talk range permits comfortable conversation approach.
- Verification: all eight existing regression scripts pass, including the Drizzle interior assertion for the new anchor and walkable approach lanes. Hosted gameplay confirmed the full room fits the viewport, no duplicated static furniture is visible, and both players can reach Drizzle's Talk prompt. Published to GitHub Pages from source commit `cf15bd1e7779fa8c2423a09803fb8f3a52c00e71`; deployment run `47296229065` succeeded. E3.4 has not started.

## E3.4A - Drizzle Hut Open Chest Asset Integration (2026-12-04)

- Preserved the supplied original as `backups/E3.4A/drizzle_storage_chest_open_original.png` (1312 x 1199 RGBA). Prepared `dist/assets/environments/drizzle_storage_chest_open.png` as a proportional 512 x 468 RGBA runtime texture; low-alpha residue below 32 was cleared. Visible alpha bounds are x=83..435, y=27..428. The existing closed asset `dist/assets/environments/drizzle_storage_chest.png` remains unchanged (256 x 256 RGBA).
- Prepared dimensions using the visible lower base: closed remains 189 x 189 with origin (0.5, 1); open preview is 231 x 211 with origin (0.48, 0.915). Both bottom-center painted bases meet the same existing ground anchor (1195,560), and their visible base widths are approximately 147 world units. The original chest collider (118 x 68), depth root, contact shadow and position (1195,526) are unchanged. The open lantern/lid retain full canvas space.
- Added the open texture to Drizzle Hut preload and added a Developer Test destination that toggles the chest with O. Normal gameplay defaults to the closed image. The preview bypasses interactions and save writes; existing normal save state and gameplay are unchanged. No chest rewards, permanent state, dialogue or gameplay interaction were added.
- Verification: all eight regression scripts pass, including checks for the new RGBA asset/dimensions, closed default, open preview sizing and anchor, and no preview save writes. Four edited JavaScript modules pass `node --check`. Responsive camera, collision, Drizzle/quest/save, paired exit and unrelated forest/Hazel/Compass regressions pass.
- Publication: pending GitHub Pages deployment verification. ChatGPT Site v67 remains unchanged.

## E4.4 — Bramble Puddle environment integration

- Implemented: approved waterway sprites, 30 RGBA production files, stable ground anchors, bridge deck/rail and separate wet surfaces, local collisions and three isolated visual states.
- Validation: 11/11 automated regression files pass; 362 paired movement steps with max separation x440/y240. Asset hashes verified. Browser visual acceptance pending.
- No quest progression, functional puzzles, rewards, Raincloud quest logic, map expansion, or Drizzle Hut changes. Await visual approval before E5.
- Full manifest, coordinates, rendering and limitations: [E4.4 report](docs/E4.4.md).

## E4.4.2C — Integrated Bramble Puddle waterway visual preview

- Replaces the rejected modular runtime drawing with the registered approved initial artwork and twelve tightly-cropped WebP layers. Local inlet and basin-to-gate/outlet joins sample the original channel texture continuously; no modular channel drawing or full-map regeneration. State A dry, state B basin only, state C connected waterway/restored wetland; fixed terrain and bridge are unchanged.
- Puddle moved from (4106,3653) to (4020,3780), ID/dialogue/behavior unchanged. Independent intake/diversion/basin/two gate stations, bridge landing and wetland eastern route tested using actual collision and movement functions.
- Validation: 11/11 existing regression suites (including updated E4.2/E4.4 route regressions) pass; paired movement 382 steps, max x500/y240. Real Phaser 1920 x 1080 captures in all three states; A/B changed outside basin mask = 0 pixels; A/C changed outside state masks = 0 pixels. No quest logic, rewards, normal save state, Drizzle Hut changes or E5 implementation.
- Await final visual approval before E5. See [E4.4.2C report](docs/E4.4.2C.md) and preview images in `preview/e442/`.


## E4.4.2D — Runtime collision correction (test release, awaiting manual approval)

- Confirmed E4.4.2C did pass augmented geometry to movement. The reproduced fault was incomplete geometry: narrow channel-centre strips and a rectangular bridge exemption left painted bank gaps. Replaced the old approximation with local ground-plane silhouette strips, localized rail blockers and a small gate-side legacy wall adjustment. No art changes.
- `buildRuntimeGeometry` is the single scene collision construction path after Tiled layout; `WorldScene.moveFrame` uses the exact `WorldObjects.solids()` array in normal and A/B/C preview modes. The active movement assertion rejects missing, duplicate or stale waterway colliders. Historical E4.2 marker-only preview intentionally remains separate.
- Browser test harness instantiated actual MossScene and drove scene.update with isolated in-memory state. Same eight movement frames from x4320/y3580: old C ends x4254.4 (bank gap), fixed ends x4291.3 (blocked). 62 old versus 117 new active waterway colliders. A/B/C and ordinary continue-mode woodland each completed 1,221 input frames, including intake/diversion approaches, Puddle target and interact frame, bridge crossing, basin/gate stations and paired approach to Drizzle's Hut. 11/11 existing regression suites passed; geometry route 390 steps. Runtime screenshot evidence was captured locally; second role-swapped run was interrupted by session disconnection and is not counted as passed. No normal save data was written by the test harness.
- Optional `?v=e442d&waterwayCollision=1` shows live waterway solid outlines and player body rectangles. Preview interaction is restricted to Puddle's existing response; no functional puzzle or E5 implementation. Test release only, not final E4.4 acceptance. See [E4.4.2D report](docs/E4.4.2D.md).

## Bramble Puddle Environment Milestone — accepted 2026-12-05

- E4.4.2D passed manual user acceptance. Minor visual/collision imperfections are accepted for the demo and deferred as polish; no gameplay/art changes in this milestone.
- Accepted gameplay source `4e5f6df3180e641a95649195264ff37e7d499e06`; deployment `e3092f93c1bb429205626ea9bbb7a247d31b2e6f`; [test URL](https://2319666095-create.github.io/bad-luck-club/?v=e442d).
- Recovery branch `checkpoint/bramble-puddle-environment-milestone` preserves the documentation-only milestone on shared development. Full source archive: [ZIP](https://github.com/2319666095-create/bad-luck-club/archive/refs/heads/checkpoint/bramble-puddle-environment-milestone.zip).
- [Milestone handover](docs/BRAMBLE_PUDDLE_ENVIRONMENT_MILESTONE.md) records 12 integrated assets, 117 colliders, updated station coordinates and A/B/C. Earlier E4.4.2D manual approval pending is superseded; interrupted role-swapped automation and local before/after screenshot delivery remain unverified. Next: E5 — Normal Cooperative Waterway Puzzle (not started).


## E5.1 — Investigate the Old Waterway (implementation candidate; verification pending)

- Reuses `drizzle_waterway`, `investigate → fill_basin`, existing interaction registry, dialogue ownership and save-on-dialogue-completion. Invisible investigation point (4420,3560), radius 85, between accepted walkable preview positions (4380,3560) and (4460,3560). Both birds must be in range with clear sightlines. Either may initiate; owner advances/cancels. No stage change on cancellation; successful final confirmation changes only the existing quest stage.
- E4.4.2D geometry, art, dry normal state and mechanism approach metadata preserved. A/B/C and E4.2 marker previews exclude investigation registration. No filling, raincloud, gate, rewards or Hut/chest changes. New regression suite tests acceptance, both owners, cancellation, completion, save/reload and preview exclusion.
- Execution environment disconnected before regression/runtime verification; candidate must pass tests before shared branch promotion and deployment. E5.2 not started.
- Partial validation after disconnect: evaluated the new regression assertions using the actual candidate source modules and accepted woodland Tiled map in an in-memory JavaScript runner (with assertion and filesystem adapters). Passed both owners, station collision/access, stage-only prompt, simultaneous claim, canceled dialogue, completion, save/reload and preview registry exclusion. This is not a Node test-runner or live Phaser test; full regression and deployment remain pending.

- 2026-12-05: Node v24.22.3 execution restored. Six suites passed (investigation, Drizzle quest, chest, developer shortcut, Bad Luck reminder and E4.2 layout). Remaining six asset-dependent suites and live browser acceptance pending. User requested online manual testing; published candidate runtime 7f53fc15953dd0df6fc3399d68f1cc19ebda14f6 on `recovery/pages-e3.3.2c`, [test URL](https://2319666095-create.github.io/bad-luck-club/?v=e51). E4.4.2D milestone remains recoverable. E5.2 not started.


## E5.2 — Cooperative Basin Filling (online manual-test candidate)

- Accepted E5.1 baseline a96406b5fda51961b5193b3b901a81d21618bbbb. The existing `drizzle_waterway` transitions from `fill_basin` to `operate_gate` after 3 seconds of concurrent distinct-player confirmation holds at intake (4100,3760) and diversion (4260,3520), each using 55-world-unit interaction range with registry sightline validation. Either role order works. Keyboard E and Enter or assigned controller confirm; no input remap.
- Transient progress, waiting/progress status, station rings and nonblocking approved lines. Release, target loss, disconnection, pause, long frame gap or changed role/input assignment resets the attempt. No penalty or new reward. Shared idempotent `completeWaterwayBasin` marks completion and advances stage once; normal save persists quest progress, live/return/reload visual state is filled only. Temporary upstream art is hidden on interruption/completion; dry downstream, closed gate and wetland remain unchanged. No artwork or collider changes, no E5.3 or raincloud work. A/B/C remain visual-only.
- New regression tests actual InputManager keyboard events, real WorldObjects target resolution, existing movement and runtime geometry, both roles, release/disconnect/reset, phase and persistence, state-layer visibility and preview registry exclusion. Passed in-memory execution using actual modules and Tiled map; full Node and live Phaser verification pending due to local environment response. Manual acceptance required. 

- Verification completed: Node v24.22.3 executed all 13 regression files, 13 passed, 0 failed. The real Phaser MossScene was instantiated in an isolated headless browser and driven through actual keyboard keydown/keyup events and live scene.update at movement timestep (no injected movement commands). Both role orders completed 315 runtime frames each: walk from approved spawn to both stations (117 active colliders), one-player hold no progress, two-player hold progress, release reset, not complete after 74 × 40ms, complete on 75th, filled environment and removal of prompt, save/reload verified using isolated in-memory storage. Manual visual/controller hardware checks still pending.
- Gameplay development commit `b6fc76535d6a2c1adf920bb24b20087a8513f6db`; Pages deployment commit `3e3809bd0d47ed689cb97b1860b9f4e0032aeb7d`; [E5.2 test URL](https://2319666095-create.github.io/bad-luck-club/?v=e52). Shared development and Pages refs synchronized. E5.1 remains in git history. Await user acceptance; E5.3 not started.


## E5.3 — Cooperative Water Gate (online acceptance candidate)

- Accepted E5.2 baseline d448c9553f3abe19660d9c0e9624f514941a22ea. Shared cooperative hold controller now handles basin and gate without altering basin behavior. Gate stations use accepted world coordinates (4640,3540), (4760,3520), each range 55; two distinct input sources/roles hold confirm for 3 continuous seconds, progress resets upon release, target loss, disconnection, pause or long frame gap. No penalties.
- `completeWaterwayGate` changes only the existing active quest from `operate_gate` to `return_to_drizzle`, records gateOpened once and saves the restored state before the approved five-line dialogue. Cancellation/reload cannot replay the gate completion. No quest reward or completed quest status.
- Normal visual state derives from persistent stage: initial → filled → restored (including future completed quest); exactly one static terrain layer and a stable set of local overlay views, no art or collider changes; A/B/C preview registry isolation preserved.
- Eight functional Node regression files passed, including the new gate test exercising real InputManager key events, WorldObjects target resolution, movement, same geometry, both roles, hold duration, release/disconnect/reset, save/reload and cancelled completion dialogue. Full asset-suite and live Phaser verification in progress. E6 not started.

- Verification completed: Node v24.22.3 ran all 14 regression files with 14 passed, 0 failed. Verified 25 downloaded binary asset blobs against Git SHA. Extended E5.3 regression walked both birds from approved spawn via actual InputManager keydown/keyup and movePlayers through the accepted runtime geometry to gate stations in both role orders, then tested 75 × 40ms sustained holds, release/disconnect reset, restoration layers, stage saved before dialogue, cancellation and no rewards. Existing asset/collision/preview regressions pass. Live Phaser automation could not launch locally: Chromium executable missing (/usr/lib/chromium/chromium). Full rendered gameplay/controller hardware manual verification remains pending; do not count it as passed.
- Gameplay development commit `ea7b76aa49346706da1b620d260deb235736c9d0`; Pages deployment commit `10b81bf1f106abff58838c6cd826dc530e242152`; [E5.3 test URL](https://2319666095-create.github.io/bad-luck-club/?v=e53). Shared branch and Pages ref synchronized. E6 not started; await manual acceptance.


## E6 — Personal Raincloud alternative (online test candidate)

- Accepted E5.3 baseline a210b32240bee80b1bf597c545fec48d3f3cde0b. Canonical Personal Raincloud at 15/15 only; no changes to bad luck, tutorial temporary raincloud, items or persistence. Anchor (4520,3560), radius 60, three continuous seconds with no button. One deterministic contributing owner (lowest index on initial tie, retained until ineligible; new owner begins a new attempt). Purple ring and nonblocking percentage, no upstream activation by raincloud alone. No changes to artwork or collision.
- Both methods use completeWaterwayBasin. Normal cooperation commits first in same-frame tie, and the second method cannot commit or play dialogue. Save before raincloud completion dialogue with actual contributing bird speaker. No rewards or gate bypass. A/B/C preview scenes exclude gameplay and reminder.
- Existing ReminderRegistry extended with a local woodland stage; both players within integrated environment bounds (3664,3092)-(5102,3828), fill_basin only, independent of luck. Uses exact REMINDER_DEFAULT and REMINDER_REASSURANCE strings; disappears on area exit or completion.
- Initial test execution passed E6, existing reminder, basin and gate assertions using actual source modules and Tiled map with in-memory JS runner. Includes real InputManager movement events. Local Windows execution transport disconnected; full Node and Phaser regression pending. Manual acceptance required. E7 not started.

- Gameplay development commit `4ac3e6541cebafdf675bb30c48b750468a6fd8b7`; Pages deployment commit `79c2b3e46b1f7cd7054c9413e837e18c28e634ee`; [E6 test URL](https://2319666095-create.github.io/bad-luck-club/?v=e6). Shared and Pages refs successfully updated. Online runtime not yet independently verified; full Node suite and live scene/manual verification remain pending because execution environment disconnected.


## E7 — Quest Completion & Rewards (online manual acceptance candidate)

- Accepted E6 baseline efcd7501990e448508cd45118b5803ef365c51b9. Indoor Drizzle return dialogue only during return_to_drizzle; both routes converge. Six approved lines lead to an atomic reward transaction (+20 Lucky Pennies, unique protected waterkeepers_charm ×1, quest completed, rewardGranted flag), saved as one snapshot; on write failure revert all quest/currency/inventory changes and retry. Final approved closing line follows reward notification; interruption before commit can retry and interruption after commit cannot replay the reward.
- Approved supplied 1254×1254 transparent WebP preserved byte-for-byte at assets/waterkeepers_charm.webp, Git blob 99444a86f89923e8cfc541a013f6e24999ce43c6. Key Items and quest reward notification use the supplied icon; no shop listing or passive effect. Permanent unique inventory entry and save normalization; currency load accepts safe nonnegative integers so exact +20 survives even above old 999 ceiling. Existing chest untouched.
- Repeat dialogue only after completion; restored waterway and disabled prompts/reminder follow existing persistent stage. A/B/C and developer save routing unchanged. Node v24.22.3: all 16 regression files passed (including E6 previously pending full tests). New test uses actual indoor interaction registry and InputManager keyboard confirmation on both basin paths, save failure rollback, cancel before/after commit, duplicate stale callbacks, protected unique item and reload. Full rendered gameplay manual acceptance still pending; E8 not started.

- Gameplay commit `2e4865a0dd0912cc2d64545ca7af8c7b89fc7fe0`; deployment commit `ee8173c28318808277229d84123dca2034e9a719`; [E7 test URL](https://2319666095-create.github.io/bad-luck-club/?v=e7). Shared branch and Pages synchronized; await manual acceptance before E8.

## E8 — Eastern Woods final regression (2026-12-05)

- Stabilization only. Starting development baseline: `74cbc04b8c2cea5332513fb7d8272aea71a7a678`; existing Pages baseline: `ee8173c28318808277229d84123dca2034e9a719`. E8 added automated coverage and cache-busted the deployed page; no gameplay mechanics or artwork were changed. The supplied Waterkeeper's Charm image remains `assets/waterkeepers_charm.webp` and is referenced by the shared inventory and reward presentation.
- Quest: `drizzle_waterway`. Persistent route is `investigate → fill_basin → operate_gate → return_to_drizzle → completed`. Basin filling supports either two distinct players at intake/diversion simultaneously for 3 seconds, or one eligible Personal Raincloud owner within 60 units of basin for 3 continuous seconds. The raincloud reminder is limited to the waterway `fill_basin` stage and is removed when the stage completes or the party leaves the area. Basin-filled and gate-restored states derive from persisted progress. Developer A/B/C previews remain isolated from normal save progression.
- Shared interaction anchors: intake approach (4100,3760); diversion approach (4260,3520); basin/raincloud anchor (4520,3560), rain radius 60; gate controls (4640,3540) and (4760,3520); investigation (4420,3560). Waterway runtime geometry uses 117 localized colliders, 8-unit strips and 30×27 bird foot collision. The bridge deck remains walkable; localized rails occlude/block at NE (4376,3515), 28×21 and SW (4260,3560), 28×22. Puddle is at (4020,3780), approach (3960,3780). See the E4.4.2C/2D records for full art/layer and collision details.
- Rewards: completion grants +20 Lucky Pennies and one permanent, unique, non-consumable `waterkeepers_charm` in a single idempotent transaction. The pre-existing Drizzle chest still grants Dry Supplies ×1 and Lucky Pennies ×5 once. Save tests cover quest persistence at each persistent stage and completion reward reload; legacy-save migration is covered by existing save tests.
- Automated verification: Node v24.22.3, `node --test tests/*.mjs`: **17 passed, 0 failed**. Includes the full isolated clean-save E2E journey and three completion routes (normal cooperation, Pip raincloud, Peb raincloud), stage save/reload, identical final quest state and reward totals, supplied icon validation, reminder, chest, save/migration, Drizzle hut, waterway state/collision, gate/investigation, Hazel watermark, Developer Test isolation and Wayfinder regressions. No gameplay regression was confirmed; this pass did not add a functional code fix.
- Live browser check: deployed E8 page rendered the completed Quest Log, `Waterkeeper's Charm ×1` with the supplied icon, +20 pennies and repeat Drizzle dialogue; browser console had no errors or warnings. The available browser session used a seeded completed Developer Test save, so this is UI/presentation verification, not a clean-start manual playthrough of all three routes or a live movement test. Nib shop and mushroom combat were not separately replayed in the browser during E8; their source was unchanged and no regression was identified by the available suite.
- Deferred limitations accepted for the demo remain: minor local visual seams/occlusion and collision-edge imperfections; static authored water-state layers with no fluid simulation or wheel/lever animation; narrow passages can require players to take turns. No new E8 limitation was introduced.
- E8 test/source commit: `df73724bb8d401f65feb2c558352f73dd4ff99b1`. Pages deployment commit: `a951abe35f9593644df2d974afad03f1746e79a3`. [E8 test URL](https://2319666095-create.github.io/bad-luck-club/?v=e8). The final documentation commit and frozen milestone ref are recorded in the repository's final commit metadata and `checkpoint/eastern-woods-complete-milestone`.
- E8 stops at final regression. No further phase is started; await user approval.


## W1.2D — Moss art integration (developer visual-review candidate)

- Approved W1.2C sprites reused as uploaded. Four isolated static balance scenes, archive and three unregistered background candidates; exact placement and limitations in [W1.2D report](docs/W1.2D_MOSS_ART_PREVIEW.md). Existing gameplay and normal save routing untouched. No puzzle logic or quest changes.
- Node v24.22.3: 5,520 actual keyboard/movement-controller frames, both birds can access all stations and exchange roles, paired return portal and disabled writes verified. Ten existing regression suites pass; seven asset-dependent checks blocked by unavailable binary checkout, not counted as passes. Live Phaser screenshots, alpha validation, visual and transition acceptance pending. W1.2E/gameplay not started.

- Live browser: all eight separate review scenes rendered without console warnings/errors; A/B/C/D visible, independent upright pans, correct 8/8 state; paired attic lift round trip and basement return confirmed. Adopted preview-only room-fit camera. Perspective backgrounds rejected as unregistered; E8 root assets/source unchanged. [Online review](https://2319666095-create.github.io/bad-luck-club/preview/w12d/) · deployment `96f784e559efa455c76bd5bae7452110ff1d002f` (Pages run 47538918763 succeeded). Await visual approval. Seven binary-dependent regressions remain blocked and standalone screenshots not exported.


## W1.2D.3 — Moss Ground Floor static art integration (2026-12-06; review build)

- Reuse approved `assets/environments/moss_ground_floor_background.png` unchanged. Existing `moss-ground` only; suppress Tiled/legacy room shell, all fixed furniture and duplicate portal graphics; reuse original workshop motor atlas frame with visible-bottom registration and existing repair item/state strokes. Baked lift frame, locked hatch substrate and furniture retained; hardware overlay is static. No new scene or new animation. Attic, Basement, woodland storyline, combat/cards and other quests unchanged.
- World 1280×1040; background uniformly contained and centered. Registered floor plane (70,295)–(1210,920), furniture footprints and lift posts match painted placement; paired south forest trigger (640,885), lift trigger (990,365), locked hatch (325,363), motor (710,366), stations (710,445)/(990,445), rope (1105,500), peg (223,472). Outdoor wrench remains unchanged. Existing saved IDs, repair stages, timed cooperative hold and entry/return links unchanged; invalid saved positions fall back to existing arrival logic.
- Node v24.22.3: W1.2D.3 focused test 3,308 actual input/movement frames, both role orders, outdoors wrench, two indoors pickups, all targets, original 1.5s hold, paired lift/forest portals and save/reload; previous W1.2D test passed. Full text snapshot 12 pass, 7 binary-dependent ENOENT blocked (not full regression). Live browser verification and deployment record follow.

- Final W1.2D.3 deploy: source code `217cd75189afd51448dcc0d6daf079d7f5fae6db`, isolated Pages `5b4200ea2a4950b020bd3b191d12aed7694843be`, run 47543629785 success. Live visual: approved background rendered, old tiled/portal duplicate graphics absent, motor and repair components visible, no browser errors/warnings. Full actual live two-player interaction replay and visual acceptance remain pending; module-level movement tests verified. E8 root unchanged. Owner-account handoff in `docs/handoff/START_HERE.md`. No attic/basement or gameplay phase started.


## W1.2D.3 — Ground Floor workbench collision correction (2026-12-06)

- User manual acceptance: original flow and all other reviewed areas reported normal; right-hand writing/workbench could be walked through. Only this collision is being corrected; final desk recheck remains pending.
- `moss-workbench` retains its ID and x=1030, width=340; its collider changes from y=690, height=78 (651–729) to y=640, height=180 (550–730), covering the painted rear tabletop and desk body. West aisle stays open. Artwork, pickups, repair logic, saves, portals and other rooms unchanged.
- Node v24.22.3: `node --test tests/moss-ground-w12d3.mjs tests/moss-w12d.mjs`: 2 passed, 0 failed; 4,684 + 5,520 real input/movement frames. Added two-player directional tabletop probes and west-aisle checks. The new probe fails against the old collider (bird 0 enters from KeyD), passes with the correction. No full binary-asset regression claim; Git clone remains unavailable due to local DNS.
- Publish only preview/w12d; keep E8 root unchanged. Cache version w12d3-desk. Do not start Attic/Basement/W1.2E; await user desk recheck.

- Final correction source `af41aff2244916ac7a042e8f81ebdaafca4a28db`; isolated Pages `40f5146e2aea78bd1bab198973dc4ec281f463f4`. Final diff preserves original UTF-8 labels. Pages run 47613602037: success. Actual online browser displayed the enlarged desk collider aligned to the tabletop/body. Pip (W then sustained D) and Peb (Up then sustained Right) independently stopped at the west desk edge above the former narrow collider; neither entered the painted tabletop. No browser errors/warnings. Collision diagnostics restored off. E8 root untouched (all three deployment file changes under preview/w12d). User final desk recheck remains pending.


## W1.2D.3 Ground Floor — user acceptance passed (2026-12-06)

- User confirmed the original flow and all other reviewed areas normal, reported the workbench collision issue, then explicitly confirmed the deployed correction passed inspection. Ground Floor manual acceptance is now **PASSED**; this supersedes the earlier pending Ground Floor/desk acceptance notes.
- Accepted runtime source: `af41aff2244916ac7a042e8f81ebdaafca4a28db`. Accepted isolated Pages deployment: `40f5146e2aea78bd1bab198973dc4ec281f463f4`; successful Pages run `47613602037`. Review URL: https://2319666095-create.github.io/bad-luck-club/preview/w12d/?v=w12d3-desk . Automated and browser verification limits remain as documented; user approval is not a claim of additional automated or hardware tests.
- Existing art, story, repair progression, saves and development history retained. E8 root remains unchanged. Documentation-only acceptance record; no new gameplay or deployment. Stop here and await the user's next instruction. Attic, Basement, balance puzzle and W1.2E have not been started.


## W1.2D.6 — Official Attic art integration (2026-12-06; NOT DEPLOYED)

- User authorized this attic-only stage after Ground Floor acceptance. New registered 2560×2080 warm wooden shell at assets/environments/moss_attic_background.jpg, origin0,0 → world1280×1040. Formal moss-attic only. Existing map desk, crates, shelf and lift remain independently rendered; approved separate balance/pans/weights/stabilizer/locked-linkage sprites are reused in neutral visual state. No baked duplicate mechanisms, Candidate scene, collision/camera/entry/portal changes, quest progression, unlocks, rewards or animation.
- Three focused regressions passed: new official attic 1,844 frames; Ground Floor4,684; old previews5,520. Full local source-snapshot run:13 pass,7 binary ENOENT blocked. JavaScript syntax and actual background dimensions passed.
- **Rendered-game verification and actual screenshots remain blocked, not passed.** Local HTTP browser connection failed; local file URLs were rejected by browser policy, which was respected. Background asset is not a runtime screenshot. No deployment or Pages ref update. Await permitted runtime verification and user visual acceptance; do not proceed to another stage. Full adaptation, reuse plan, exact changes, evidence and limits: docs/W1.2D.6_ATTIC_ART_INTEGRATION.md.


## W1.2D.6 — User-authorized isolated acceptance deployment (2026-12-06)

- User explicitly authorized immediate preview publication of runtime source `3ddc508484bcefb6d9d7cf33898edc84c2c62c97`, superseding the prior no-deploy instruction for this acceptance preview only.
- URL: https://2319666095-create.github.io/bad-luck-club/preview/w12d6/ . Select **Moss attic**. Actual Pages commit `191a050707a5bc7817dc5eef86ba2bedb7b4b0a0`, run `47618677843`, completed **success**. Original 833 published files have zero blob changes; E8 root and existing preview/w12d Ground Floor remain intact. No main merge or production-runtime update.
- Entire source subtree matches pinned runtime except deployment-only StartupMenu: filters existing normal attic destination and reuses the existing preview memory-storage adapter. No save-schema, gameplay, collision, Basement or task changes. All referenced independent sprites and registered JPG are present in the new path.
- Real browser successfully opened the new menu, entered the official attic and rendered the registered wooden background, independent balance/pans/weights/stabilizer/linkage, original furniture/lift and both birds. Console errors/warnings: none. Initial large-asset loading took time. This supersedes the earlier inability to obtain any rendered view; it is a resource/render smoke check, not user visual approval or full movement regression. Await user acceptance; no further stage started.
