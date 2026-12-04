> Historical document, superseded by the 2026-11-08 story/Milestone 2A brief. Current implementation is described in the project-root documents.

# Bad Luck Club — Implementation and Technical Audit

Audit date: 2026-11-07 (Asia/Shanghai). Audited runtime commit: `8e3ca668ed5c9d3214ce3074baee0217b3ccfb1f`. Stack: Phaser 3.90.0, JavaScript ES modules, Vite 6.4.1; package version 0.1.5.

This audit changes documentation only. Runtime source, level data, controls, dependencies, artwork and the published game are unchanged. [GAME_DESIGN.md](../../GAME_DESIGN.md) records the level review; [MILESTONES.md](../../MILESTONES.md) contains the proposed work, dependencies, acceptance criteria and approval decisions. None of that proposed work is implemented by this audit.

## 1. Evidence and completion language

The audit inspected every runtime module, the six map definitions, `index.html`, the README and all three test files. The working tree was clean at the start. `npm test` was rerun: **44 tests passed, 0 failed**. `npm run build` succeeded. The emitted single JavaScript bundle is approximately 1.52 MB, 353 kB gzipped; Vite emits a chunk-size warning, not a build error.

Implementation status and validation status are separate:

- **Implemented for Greybox 1.5:** a complete code path exists for the bounded behavior described, with its limitations stated. This does not mean browser or hardware acceptance has passed.
- **Partial:** working behavior exists, but an important capability or correctness rule is missing for its stated use.
- **Placeholder / absent:** a label, input flag or text response does not provide the advertised future mechanic.
- **Verified in logic tests:** pure JavaScript behavior or map data was exercised. It does not establish rendered output, DOM focus, real key delivery or Phaser scene lifecycle behavior.

No physical controller is attached. Synthetic Gamepad API snapshots were used by the existing tests and read-only audit probes. The managed environment reports a desktop capability, but this turn exposes no `cua_repl.js` browser-control tool. No new browser playthrough was performed. The missing verification is retained as an open release gate, rather than interpreting build/test success as end-to-end approval.

## 2. Current implementation matrix

| System | Implementation status | What actually exists | Evidence and verification limits |
| --- | --- | --- | --- |
| Two-player movement | Implemented for 1.5 | Two independent bodies; smoothed velocity; normalized diagonals; cardinal facing; 205 px/s target speed; mutual collision and separation limits | `MovementController.movePlayers`, `physics.moveBody`, `Bird`; unit tests exercise independent movement and blocking. Physical simultaneous-input feel is unverified. |
| Keyboard controls | Implemented for fixed bindings | Window key listeners, held/pressed sets, WASD/E and arrows/Enter, Esc/H/M/F, input clearing on blur | `InputManager`, `main.js`. Tests mostly manipulate held/pressed sets directly; they do not send real DOM key events or test keyboard ghosting, focus and fullscreen. No remapping. |
| Gamepad controls | Implemented for standard-mapped 1.5 inputs; broader compatibility partial | Polling, two player slots, left stick, 20% radial dead zone, analog speed, A interaction, Start pause, keyboard fallback, remembered index/slot reconnection, stick/A menu navigation | `InputManager.poll`, `GameUI.navigateMenu`; synthetic tests cover sticks, slots, edges, disconnect and reconnect. No physical hardware, browser permission, non-standard mapping or menu navigation validation. Peck/Flutter/Special flags are unused by gameplay. |
| Camera | Implemented shared-camera behavior; edge cases remain | Smoothed midpoint, upward offset, world bounds, resize-aware zoom and separation limits; no continuous zooming while walking | `CameraController`. Five logical viewport checks use one forest-sized world. Actual rendered composition, all interiors, live resizing and occlusion are unverified. Smaller interiors can force zoom above 1.5. |
| Collisions | Implemented AABB ground movement | 30 × 27 px bird bodies; axis-separated movement in ≤5 px substeps; terrain rows, prop footprints, crates, birds and closed gates block movement | `physics.js`, `geometry.js`; collision and route tests pass. This is 2D collision, not height/flight physics, precise sprite silhouettes or physical mass simulation. |
| Interactions | Partial | Nearest object by distance to its footprint; range, prompt, per-object callback and live crate coordinates | `InteractionSystem`, `WorldScene.registerInteractions`. No obstruction/facing filter, stable prop IDs, explicit target priority, state preconditions or atomic one-use resolution. Most callbacks show a toast. |
| Movable objects | Partial | Two crates, each nudged up to 40 px along the interacting bird's stored facing; collision checked over the displacement; positions retained per scene | `pushCrate`, `WorldScene`. Pushing is not validated against the bird's position relative to the crate. No drag, continuous body-push, local reset or puzzle role. |
| Cooperative puzzles | Implemented two-seal puzzle; other puzzle types absent | One forest instance and one cave instance; different birds overlap separate seals; opened gate latches permanently; crates do not activate seals | `CooperativeGate`, map puzzle data, navigation tests. Both instances use the same rule. Runtime storage offers one `solved` flag per area, not multiple independent puzzle states. |
| Scene transitions | Implemented 1.5 travel rules | Six Phaser scenes from one reusable `WorldScene`; both birds overlap a portal for 0.4 simulated seconds; reciprocal arrival pairs; state saved on departure | `TransitionSystem`, `WorldScene.travel/create`. Overlap is enough; full containment is not checked. Logic tests cover dwell, graph, arrivals and routes; actual Phaser scene changes and repeated restarts are unverified. |
| Map system | Implemented geometry and local-map code; authored content remains greybox | Six declarative layouts, carved walkable cells, merged wall collisions, static prop footprints, landmarks, portal legend, player/camera/gate markers | `maps.js`, `geometry.js`, `GreyboxRenderer`, `GameUI.drawMap`. Map data/reachability checked; rendered minimap and visual hierarchy unverified. No quest markers, fog or route guidance. |
| Player state persistence | Partial: session-only | IDs, names, colors; facing and distance/interaction counters copied on travel/final completion; visited scenes; per-area gate flags and crate coordinates | `GameState`, `Bird`, `saveSession`. No browser storage or save/load. Return positions use entry pairs, not old coordinates. Counters live on birds between save points. State tests manually write/read data; they do not execute the real scene lifecycle. |
| UI and menus | Implemented current menu code; future interaction UI absent | In-game HUD, map toggle, controls/device list, pause/resume, fullscreen request, restart and structural completion menu; controller navigation code | `GameUI`, `index.html`, `main.js`. These paths lack DOM/browser integration tests. No dialogue panel, inventory, quest log, choice screen, settings/remapping or story ending. |

### Explicit placeholders

`Talk to Manager` calls the same toast mechanism used for inspection. The Fate Machine is inspectable scenery plus a separate completion zone. The trading shop has no trading logic. Archive shelves are solid props, not readable records or pickups. Gamepad X/B/Y produce flags, but `WorldScene.update()` never dispatches them. None of these labels constitutes a partially working dialogue, inventory, ability, economy, card or ending system.

## 3. Confirmed findings and priorities

Priority describes proposed work order. It is not evidence of a production crash or authorization to fix runtime code during this audit.

### P0 — Complete a real baseline verification before adding complexity

**Finding A01 — Validation gap.** The suite runs pure modules and map-navigation checks. It does not instantiate `WorldScene`, render Phaser, exercise DOM menus, send real keyboard input, or run native fullscreen / hardware controllers. The persistence test manually updates `GameState` rather than changing actual scenes.

**Impact.** The current build has a strong logic baseline but no independently recorded full browser acceptance pass. The user's prototype review supplies useful feedback; it is not a substitute for a reproducible technical checklist.

**Recommended acceptance.** Record a keyboard playthrough through all six scenes, both gates, backtracking, final marker and repeated restart; repeat with mixed input and two physical standard controllers where available. Test pause/resume, blur, controls, map, resizing and fullscreen. Record browser, viewport and controller model. Mark hardware results pending if equipment is unavailable.

### P1 — Correct interaction and navigation promises before adding content

**Finding A02 — Target selection ignores obstructions and orientation.** `InteractionSystem.nearest()` considers only distance to an object's AABB. It is not given walls or a visibility predicate. A read-only probe selected an object at x=60 from a bird at x=0 with an intervening wall described at x=30; the selection system has no way to consult that wall. This establishes a missing rule, not a claim that every current layout exposes an interaction exploit.

**Impact.** A new pickup, lever or NPC placed near a thin wall could be operated from the wrong room. Ties depend on registration order. Objects have no availability predicate for consumed items or locked actions.

**Recommendation.** Add stable object IDs and a small target-eligibility contract. Resolve obstruction, range, target priority and state before showing a prompt and executing the same action. Apply orientation selectively: inspection may remain forgiving, while peck and push need directional rules.

**Finding A03 — A crate can be moved toward the actor while the actor faces away.** `pushCrate()` checks the proposed displacement and blockers, but does not verify the actor-to-crate direction. With a 48 × 48 crate at (0,0), a 30 × 27 bird at (-65,0), and facing (-1,0), the current function moves the crate to x=-25 before the bird blocks it. That actor is within the registered interaction range. No runtime code was changed to produce this result.

**Impact.** The action behaves as a remote nudge and can resemble pulling. It is unsuitable as a reliable physical puzzle rule without directional checks and a recovery policy.

**Recommendation.** Validate an adjacent pushing side and inward direction, keep the existing swept substeps and player blockers, and provide deterministic blocked feedback. Avoid making crates essential until their puzzle-reset/recovery design is agreed.

**Finding A04 — Closed buildings can be drawn with an open entrance.** `GreyboxRenderer.drawProps()` sets `isOpen` from horizontal alignment with any eligible town portal, without checking vertical position or a building-door association. Evaluating the current data marks Trading Shop and Residence 03 as open, although neither has an interior portal. Exchange Branch and Old Archives are the only accessible town interiors.

**Impact.** Visual affordances can promise inaccessible content and make exploration feel broken.

**Recommendation.** Link buildings to a portal ID or an explicit accessible-door field. Use the same metadata for rendering and travel validation. This is a metadata/affordance correction, not an artwork redesign or a request for extra interiors.

**Finding A05 — One-use actions have no arbitration contract.** Each bird's interaction executes sequentially in `WorldScene.update()`. Existing inspect callbacks and crate pushes tolerate this, but there is no consumed/claimed guard or action result indicating a state transition.

**Impact.** Adding a pickup or reward directly as another callback risks double application when both players interact during one frame or when a scene is revisited. No duplicate-item defect exists today because there are no items.

**Recommendation.** Introduce a small synchronous action result and authoritative object state, with one accepted operation per one-use object. Keep existing callbacks through an adapter. No general event framework is required.

### P2 — Improve content density and targeted robustness

**Finding A06 — Optional exploration has no retained result.** Grove, lookout, cave side rooms, residences and interiors have little or no mechanical consequence. The cave repeats the forest rule. Manager inspection and both town interiors can be skipped without affecting the main route or completion.

**Recommendation.** Give one existing optional loop a clear purpose in 2A; review broader content after that loop works. Do not enlarge every map or make optional visits mandatory without a design decision.

**Finding A07 — Time clamping slows simulation under sustained low frame rates.** `WorldScene` and movement cap delta at 40 ms, discarding excess time. At a sustained 10 FPS, each 100 ms frame advances about 40 ms of movement/dwell time. Normal 60 FPS tests do not cover that condition.

**Recommendation.** Record performance on target browsers first. If necessary, introduce bounded fixed-step catch-up for simulation while keeping pause behavior and collision substeps. Do not replace the physics library pre-emptively.

**Finding A08 — Device assignment and displayed hints have limits.** Reconnection is remembered by browser index, not stable hardware identity. Every connected pad's Start edge participates in pause detection, including an unassigned third pad: a three-pad synthetic probe confirmed this while only slots 0 and 1 were assigned. HUD/prompt labels prefer A when a pad is connected even if keyboard fallback was used.

**Recommendation.** Limit gameplay menu commands to assigned devices; validate reconnect behavior on hardware. Track active input source for prompts only if it proves confusing. Do not add a large remapping UI before the supported controller set is known.

**Finding A09 — Interior zoom policy is not covered by current camera tests.** `cameraLayout(3440,1440,1440,1280)` produces zoom ≈2.39 to avoid showing outside the branch map, exceeding the normal 1.5 cap. Existing tests use a 3200 × 2720 world only. During a major window shrink, the movement limiter permits recovery toward the partner but does not automatically relocate a widely separated pair.

**Recommendation.** Check all six scene sizes and live resize cases in the browser; agree whether enlarged interior characters are acceptable. Keep the working shared camera and make only a demonstrated policy correction.

**Finding A10 — Authoring and performance constraints.** Nominal odd-width grid paths expand because of floor/ceil rasterization; level designers must measure produced cells. Collision checks scan the row-merged walls/props, scenery creates many graphics objects, and puzzle visuals redraw each frame. The bundle-size warning is present. No performance measurements establish these as active bottlenecks.

**Recommendation.** Add lightweight data validation and measure before optimizing. Defer a spatial index, graphics batching or bundle strategy until there is an observed cost.

## 4. Existing architecture and minimal extensions

The present modules are a suitable base for incremental work. Input produces per-player commands; movement/collision are pure functions; world geometry and rendering are separate; `WorldScene` instantiates reusable behavior; state exists outside a scene. A wholesale rewrite, engine change, new ECS, dependency injection framework or generic scripting language is unnecessary.

The important seams are `WorldScene.registerInteractions()` (callbacks directly call global UI), `runtime.js` (constructs DOM-bound singletons on import), and `GameState.area()` (only `solved` and `crates`). For 2A, add plain-data IDs/state and a small action-result interface, and allow state/UI services to be supplied to the interaction/controller integration during tests. Retain runtime defaults and adapt existing behavior rather than replacing all scenes.

| Future capability | Reusable base today | Necessary change when that work is approved | Do not build yet |
| --- | --- | --- | --- |
| Peck | Input action edge, saved facing, collision footprints, interaction registry | Small ability dispatcher; non-combat directional target query, cooldown/action timing; approved keyboard binding; visual feedback | Damage/combat system, ability tree or custom animation framework |
| Flutter | Movement, facing, ground collision, camera/tether | Define the mechanic first. If a short ground burst: timed movement modifier using existing collision. If gap traversal: explicit traversable gap/landing rules and safe recovery | Turning off collisions globally, height simulation before a design exists |
| Item pickup / inventory | Proximity callbacks, state object, per-area data and travel persistence | Stable pickup IDs, atomic pickup, shared or individual item ownership, one-use/consumption flags, simple read-only item UI | Full inventory grid, commerce, crafting, dropping, weight or disk save system |
| NPC dialogue | Interactable message data, global UI mode and pause handling, input edges | Small line-based dialogue data, one active session, initiating-player ownership, shared-screen pause/focus rules, advance/close edge handling | Large branching narrative framework or full NPC questlines |
| Quest progression | Session state and visited scenes | A few explicit objective states/flags and condition checks after an approved progression design; update objective text from state | Graph editor or broad quest framework based only on room names |
| Environmental puzzles | Pure latching gate solver, reusable scene, mutable blockers, persistent crate IDs | Stable object/puzzle IDs; per-object states for a lever/door; keyed puzzle states if an area needs multiple independent solvers | Replacing the existing two gates or general-purpose puzzle DSL |
| Fate Cards | Input's reserved special flag and session state are potential seams only | Approved card definitions; shared/per-player ownership; explicit effect lifecycle, duration and stacking; reproducible random selection if needed | Deck, draw logic, card UI or effect system during Core Interaction |
| Clumsy Luck events | Scene update loop and collision checks can host future events | Approved trigger rules; seeded/injectable randomness; cooldowns, recovery and rules protecting critical puzzles/landing zones | Unrestricted random displacement, global scheduler or particles before design |
| Multiple endings | Final-zone condition, completion UI and central state | Approved choice/progression flags plus a pure ending selector and outcome-specific presentation | Invented ending conditions or treating `completed` as a branching-ending system |

### Proposed state boundary

Keep runtime bodies and rendering in `Bird`. Keep retained object/item/dialogue flags in `GameState`, addressed by area/object ID. Existing facing/counters remain copied through the current travel mechanism. Do not store future inventory only on disposable bird instances. Read current gate flags compatibly; migrate from a single area `solved` flag only when multiple independent puzzles actually require it.

A 2A interaction can return a small result such as success/failure, feedback text and a changed object ID. UI renders that result; the scene/controller applies explicit state changes. A synchronous callback is sufficient for the current local game. Test consumers directly with state/UI adapters instead of importing the DOM-constructing `runtime.js` in every logic test.

## 5. Verification required before declaring the next milestone complete

- Real-browser two-player movement, collisions and focus behavior, including menu buttons and held keys after resuming.
- All four main maps, both interiors, both gates, every travel link in both directions and three consecutive full restarts.
- Actual state retention across Phaser stop/start, not only manual state writes.
- Simultaneous interactions, failed interactions and revisits of consumed/changed objects.
- Native fullscreen, minimap rendering, camera readability, 1280 × 720 and 1920 × 1080 at minimum; add an ultrawide interior and live resize case.
- One controller + keyboard, two standard controllers, disconnection/reconnection and controller menu navigation. Record unavailable hardware as pending.
- Maintain the existing 44-test baseline and production build. New tests should cover the new behavior or reproduced defects rather than duplicating implementation details.

## 6. Audit change record

Created `GAME_DESIGN.md`, `DEVELOPMENT_STATUS.md` and `MILESTONES.md`. Read-only measurement/reproduction scripts and their data were kept under `/workspace/work/project-audit/`, outside the application source. No Milestone 2A code, runtime fixes, map edits, art changes, dependency changes, new deployment or game-access changes were made.
