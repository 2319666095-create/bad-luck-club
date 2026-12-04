> Historical document, superseded by the 2026-11-08 story/Milestone 2A brief. Current implementation is described in the project-root documents.

# Bad Luck Club — Milestones and Next Development Plan

Prepared: 2026-11-07 (Asia/Shanghai). Planning baseline: Greybox 1.5, runtime commit `8e3ca668ed5c9d3214ce3074baee0217b3ccfb1f`.

**Milestone 2A is proposed and has not started.** This file is a reviewable plan, not an instruction to execute it. The audit leaves runtime behavior, artwork, maps and the current public deployment unchanged. See [DEVELOPMENT_STATUS.md](../../DEVELOPMENT_STATUS.md) for evidence/findings and [GAME_DESIGN.md](../../GAME_DESIGN.md) for the spatial/content review.

## 1. Milestone record

| Milestone | Status | Result or intended scope | Remaining qualification |
| --- | --- | --- | --- |
| 1 — First playable | Historical implementation baseline | Two birds, forest, interaction, cooperative gate, shared camera and restart | Superseded by 1.5; no independent browser/hardware acceptance record |
| 1.5 — Full-game greybox | Implemented structural baseline, with audited limitations | Four main areas, two interiors, reversible travel, gamepad input paths, full-viewport gameplay, greybox endpoint | Runtime/browser and physical-controller verification remain open; this is not a completed narrative demo |
| Project audit | Documentation completed | Implementation matrix, six-area review, confirmed limitations, minimum architecture recommendations and this plan | Runtime findings are documented, not fixed |
| 2A — Core Interaction | Awaiting scope/design approval; not implemented | Reliable object interaction plus one small optional cross-scene sample loop | Decisions D1–D4 below; baseline acceptance first |
| 2B — Bird abilities | Provisional future work | Define and implement bounded non-combat Peck and Flutter examples | Exact mechanics, collision rules and keyboard bindings require review; not part of 2A |
| 2C — Connected objectives and varied cooperation | Provisional future work | One approved objective chain; meaningful optional spaces; a cave rule distinct from the tutorial | Requires an authored demo flow and 2A/2B review; no full quest framework promised |
| Later fate/narrative phase | Undesigned future work | Fate Cards, Clumsy Luck, choices and possible endings | Rules, scope and schedule require separate decisions; no implementation commitment |
| Final demo validation | Future acceptance phase | Playtime, accessibility/readability, browser/hardware reliability and submission packaging | A measured 25–30 minute demo has not been established; art follows explicit review |

## 2. Proposed Milestone 2A outcome

Make existing proximity interactions dependable enough to support one-use items, a toggle and a short conversation. Demonstrate these through one optional loop inside the existing town/archives/branch footprint. Preserve the four-area main route and both original cooperative gates throughout.

### Included, only after approval

- Explicit IDs and types for interactive objects, with small per-object session state.
- Consistent target selection, obstruction checks, contextual eligibility and prompt feedback.
- Deterministic action results and protection against duplicate one-use operations.
- Correct adjacent, directional crate nudges using existing collision code.
- One reusable lever/door relationship.
- One shared key item, atomic pickup and a keyed optional container.
- One short, linear NPC conversation and minimal item feedback.
- One optional integrated example and focused regressions/browser acceptance.

### Excluded from 2A

Peck and Flutter gameplay; combat; final character or environment art; map expansion; new main areas; full questlines; trading; a full inventory grid; crafting/dropping/weight; persistent disk saves; Fate Cards; Clumsy Luck events; boss mechanics; endings; cinematics; general-purpose ECS/event-bus/quest-editor frameworks; engine replacement.

The sample introduces interaction vocabulary, not a new meaningful two-player puzzle sequence. The existing forest and cave gates continue to demonstrate cooperation until later puzzle design is approved.

## 3. Task list with dependencies and acceptance criteria

All tasks below are **not started**. Keep the project playable after every task. Each change should be reviewable and testable on its own once its listed prerequisites are met. Logic tests do not replace the browser/hardware acceptance gate.

### 2A-00 — Record the actual baseline

**Dependencies:** None. **Finding:** A01.

**Work:** Run the current build in a desktop browser before adding code. Record keyboard, mixed-input and two-controller results, travel/state retention, menu behavior and any failures.

**Acceptance:** Complete forest → town → both interiors → cave → Headquarters; open both gates, backtrack and complete three restarts. Verify simultaneous controls, mutual collisions, blur/resume, map, controls and fullscreen. Record browser/version, viewport and controller models. Keep the current 44 tests and build green. If hardware is unavailable, mark that acceptance pending; do not claim controller acceptance from synthetic tests. Resolve a confirmed route-blocking defect before feature work, documenting the fix separately.

### 2A-01 — Make doorway affordances match real entrances

**Dependencies:** 2A-00. **Finding:** A04.

**Work:** Give accessible building doors an explicit association with their existing portal; use it when drawing the door. Do not add shop/residence interiors or redesign facades.

**Acceptance:** Only Exchange Branch and Old Archives advertise accessible town doors. Trading Shop and Residence 03 no longer infer openness from a distant horizontally aligned portal. Existing four town transitions and all return arrivals still work. A data/renderer-rule regression reproduces the former false positives and passes after the correction.

### 2A-02 — Add stable object IDs and validate interactive definitions

**Dependencies:** 2A-00. **Findings:** A02, A05, A10.

**Work:** Extend existing map definitions with area-scoped IDs and explicit kinds for registered interactive objects. Preserve current crate, portal and puzzle IDs. Validate uniqueness, required fields and referenced target IDs when loading/test-validating a map.

**Acceptance:** All current registered objects have deterministic IDs across scene recreation. Duplicate IDs and a lever referencing a missing door fail with a useful authoring message in a data test. Every existing scene still loads without changing walkable geometry, collisions or gameplay rules. Decorative props need no new behavior or IDs unless referenced by another object.

### 2A-03 — Establish retained per-object session state

**Dependencies:** 2A-02.

**Work:** Add only the object-state fields needed for toggled, consumed and opened objects. Keep state authoritative outside scene instances. Retain compatibility with existing `solved` and crate fields; do not migrate all puzzle storage or add browser saves pre-emptively. Make the interaction integration accept a supplied state/result consumer for tests while preserving runtime defaults.

**Acceptance:** A changed test object retains its value through actual leave/return scene recreation; reset restores defaults. Existing gate flags, crate positions, player identity, facing and counters still behave as before. State tests use two independent object IDs to show no cross-object leakage. No inventory or quest state is stored only on a disposable `Bird` instance.

### 2A-04 — Resolve usable targets and prompts consistently

**Dependencies:** 2A-02. **Finding:** A02.

**Work:** Extend the current registry with availability/eligibility checks, deterministic priority/tie rules and line-of-sight or an equivalent solid-obstruction query. Use the same resolved target for that action's prompt and execution. Keep ordinary inspection forgiving; use directional rules only where a behavior needs them.

**Acceptance:** Out-of-range, obstructed and consumed objects cannot be activated. A reachable nearby target wins over an invalid one. Equal-distance selection is deterministic by documented priority/ID. An object behind a wall does not receive an actionable prompt. Existing signs and the Manager inspection remain reachable under the new checks. Focused tests cover each condition and moving crate coordinates.

### 2A-05 — Return action results and prevent duplicate one-use operations

**Dependencies:** 2A-03, 2A-04. **Finding:** A05.

**Work:** Let accepted interactions return a small result containing success/failure, feedback and changed object/state information. Validate before applying state, and guard consumed/claimed objects synchronously. Adapt old inspect/push callbacks; do not build a generic asynchronous event framework.

**Acceptance:** Both birds interacting with the same one-use fixture in one frame produce exactly one accepted state change. The second action receives an explicit no-op/unavailable result. Held buttons do not retrigger an edge action. An inspection may be repeated without mutating progress. A failed action leaves state intact and provides useful feedback. Tests exercise both player orderings.

### 2A-06 — Correct crate pushing semantics

**Dependencies:** 2A-04, 2A-05. **Finding:** A03.

**Work:** Require an adjacent pushing side and movement into the crate from that side. Retain displacement collision checks, world boundaries and bird blockers. Document a deterministic result for conflicting same-frame pushes. No drag/continuous-push system is needed.

**Acceptance:** The audited facing-away probe cannot pull the crate toward the actor. A valid nudge moves at most 40 px and cannot cross a wall, gate, prop or bird; a blocked push gives consistent feedback. Both players can push from every valid side. Positions survive scene return. Original gates remain solvable even if a crate is abandoned. Do not place a progression-critical crate without a reviewed recovery/reset mechanism.

### 2A-07 — Add one reusable lever and door state relationship

**Dependencies:** 2A-02 through 2A-05.

**Work:** Introduce a simple toggle callback and a referenced optional door/blocker. Let rendering and collision read the same retained flag. Preserve both existing pressure-plate gate instances.

**Acceptance:** One interaction changes the lever exactly once, updates the door's visual and collision state together, and survives scene return. Two distinct levers do not share state accidentally. If toggling shut would overlap a bird or crate, reject/defer it with clear feedback rather than trapping or embedding the body. Synthetic state/collision tests and one browser check cover both open and close conditions.

### 2A-08 — Add one shared key item and atomic pickup

**Dependencies:** 2A-03 through 2A-05. **Decision:** D2.

**Work:** Add a minimal session item store and one uniquely identified pickup. Under the recommended policy, either bird adds the item to one shared count/flag; the pickup then becomes unavailable and remains consumed on return.

**Acceptance:** Either player can collect it; simultaneous collection gives exactly one item. A picked-up object stops prompting and cannot respawn on scene re-entry. A restart restores the pickup and clears the item. Moving between all six scenes does not lose it. The UI/result identifies collection, without an inventory grid, trading or disk-save feature.

### 2A-09 — Add an optional keyed container

**Dependencies:** 2A-05, 2A-08. **Decision:** D2.

**Work:** Add one container that tests for the sample key, consumes it once on the first successful opening, retains its opened flag and permits repeat inspection of its record. It does not gate the current main route or grant a new ability.

**Acceptance:** Without the key, state and item count stay unchanged and the failure explains the requirement. With the key, consumption and opening occur as one accepted operation. Simultaneous use cannot consume twice. Returning to the scene keeps it open; repeat inspection never demands another key or duplicates a reward. Current travel and final completion remain reachable without opening it.

### 2A-10 — Add one short NPC dialogue interaction

**Dependencies:** 2A-04, 2A-05. **Decision:** D3.

**Work:** Introduce a small line-based dialogue definition and one active conversation session. The proposed policy pauses both birds and lets the initiating player advance/close it. Use a placeholder NPC and two or three lines; no branches, rewards, quest chain or artwork pass. Extend the existing UI mode handling only enough to preserve dialogue when opening controls/pause.

**Acceptance:** Either player can initiate. The opening press does not also skip the first line. Each subsequent initiating-player E/Enter/A press advances at most one line. The other player's interaction cannot race the session or move birds while it is paused. Closing restores control with no stuck keys or accidental crate action. Pause/controls return to the same conversation line. Owner-controller disconnection permits that player's keyboard fallback. Browser tests cover both initiators and mixed input; unit tests cover line/state progression independently of the DOM.

### 2A-11 — Add minimal interaction and item feedback

**Dependencies:** 2A-05, 2A-08, 2A-10.

**Work:** Show only the sample item's retained presence/count and the interaction result needed by the sample loop. Keep existing HUD/map/menus and all text English. Do not add decorative screens or a full inventory menu.

**Acceptance:** Successful pickup/use and blocked actions give distinguishable feedback. The displayed item matches authoritative state after travel and restart. Keyboard and controller prompts remain readable, including fallback. Dialogue/menu input does not leak into gameplay on resume. The game still opens directly into a viewport-filling forest; native fullscreen remains an explicit user gesture.

### 2A-12 — Place and play one optional interaction loop

**Dependencies:** 2A-01 through 2A-11. **Decision:** D4.

**Proposed sample, subject to approval:** One placeholder clerk in the existing Exchange Branch gives a short optional hint. In the existing Archives, a lever opens a small optional gate/alcove containing an `Archive Key`. Back in town, the key opens one optional records cabinet and reveals a short placeholder record. The cabinet records its opened state; no quest system or story branch is required.

**Acceptance:** A pair can visit the clerk, operate the lever, collect exactly one key, return to town and open the cabinet without a reload. Skipping the hint still permits the loop; skipping the entire loop still permits cave/Headquarters travel. The sample uses existing scene bounds and does not block interior return markers, shelves' usable aisles, the two original gates or the finale marker. Both players can perform each actor-owned interaction. Existing greybox visual language is retained.

### 2A-13 — Complete regression and acceptance evidence

**Dependencies:** All preceding tasks. **Finding:** A01.

**Work:** Run tests and production build, then repeat the browser and hardware checklist with the new loop. Record results by environment and update development status with actual evidence.

**Acceptance:** Original 44 baseline tests remain passing, with focused new regressions for changed behaviors. Browser results cover the sample loop, all six scenes, backtracking, consumed-object persistence, both original gates, final completion, simultaneous actions, pause/blur/reconnect and three full resets. Two-controller/mixed-input hardware results are recorded or explicitly remain pending. No statement of full completion substitutes synthetic snapshots for unavailable hardware tests. Submit the playable result for review before 2B, detailed gameplay expansion or final art.

## 4. Recommended order and release boundaries

| Batch | Tasks | Independently reviewable result |
| --- | --- | --- |
| Baseline | 2A-00 | A reproducible real-browser baseline and explicit unresolved hardware results |
| Correctness foundation | 2A-01 through 2A-06 | Honest door affordances and dependable current inspect/push interactions; original game still playable |
| Object behaviors | 2A-07 through 2A-09 | Toggle, one-use pickup and keyed use tested as small separate behaviors |
| Conversation and feedback | 2A-10, 2A-11 | One short shared-screen conversation and accurate minimal item feedback |
| Integrated review | 2A-12, 2A-13 | One optional cross-scene loop plus regression/acceptance evidence |

Do not expand the task list to fill unused spaces during implementation. If baseline acceptance finds a severe defect, revise the plan around that defect before adding the sample. A narrower foundation-only 2A can stop after 2A-06 if the owner prefers a smaller review boundary.

## 5. Decisions requiring approval before implementation

No approval is needed to finish the audit documents. The following choices are required before starting their dependent implementation tasks; the recommendations are not recorded as accepted decisions.

| ID | Decision | Recommended choice | Effect of another choice |
| --- | --- | --- | --- |
| D1 | How broad should Milestone 2A be? | Approve the bounded 2A-00 through 2A-13 loop, with no abilities/final art/full quest system | Foundation-only through 2A-06 is a valid smaller milestone; item/dialogue tasks would move to a later review |
| D2 | Item ownership and consumption | One shared session key-item store; the sample key is consumed once to open a retained optional cabinet; no reload save yet | Individual ownership requires transfer/ownership feedback and additional two-player cases; non-consuming keys change use rules |
| D3 | Shared-screen conversation control | Pause both birds; the initiating player advances/closes; preserve the conversation through pause/controls | Letting the other player roam or letting either advance requires extra camera, focus and race-handling rules |
| D4 | Approve the proposed optional sample and its location | Clerk in Exchange Branch → Archives lever/key → town records cabinet, using existing bounds; main route remains optional-content-independent | Another example is fine but must specify the objects, state changes, ownership and whether it changes main progression before placement work |

Peck/Flutter behavior and keyboard bindings, a real quest flow, Fate Card rules, Clumsy Luck fairness and ending conditions also require future design decisions. They do not block the documentation or a foundation-only 2A and should not be invented as part of this audit.

## 6. Definition of done for this audit

- Current systems are classified from code paths and tests, with validation limits separate from implementation claims.
- All four main maps and two interiors are reviewed, including dimensions, navigation, interactions, puzzles, transitions and underdeveloped content.
- Minimal extension seams are identified for every requested future system.
- All three requested documents exist and cross-reference one another.
- Runtime fixes, Milestone 2A, artwork and the live deployment are unchanged.
