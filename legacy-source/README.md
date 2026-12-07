# Bad Luck Club — Whitebox 2A

Existing Phaser 3 / JavaScript / Vite cooperative browser adventure, extended incrementally with narrative context and core interaction systems. Package 0.2.0. No final artwork or opening screen.

## Run locally

Use Node.js 22 LTS or newer:

```sh
npm ci
npm run dev
```

Open Vite's printed URL in a desktop browser. `npm test` runs the automated suite; `npm run build` emits the static HTML5 game into `dist/`; `npm run preview` previews that build locally. HTTPS is recommended for browser Gamepad API access.

## Controls

| Action | P1 | P2 | Standard gamepad |
| --- | --- | --- | --- |
| Move | WASD | Arrow keys | Left stick |
| Interact / push / collect / talk | E | Enter | A / Cross |
| Directional Peck | Q | Slash (/) | X / Square |
| Shared inventory | I | I | View / Back, or pause-menu inventory |
| Pause | Esc | Esc | Start / Menu |

M: map. H: controls/devices. F: native fullscreen (requires a user gesture). The canvas already fills the browser viewport. B/Circle and Y/Triangle remain reserved in gameplay; Flutter is not implemented.

Both birds pause during a conversation. Only its initiating player's E/Enter/A advances. That player's Q/Slash/X/B can leave without applying the final response. Dialogue buttons display these bindings and are not mouse-advance controls. This avoids assigning a shared mouse to the wrong player. Inventory, pause and controls retain the conversation. The initial held key must be released before another line advances.

With one controller it controls P1 while P2 uses arrows. With two, each controls a separate bird. Keyboard fallback remains available; controller stick dead zone is 20%. Browser security/focus may require pressing a controller button once. Standard mapping is expected; physical hardware has not been verified in this environment.

## Playable routes and walkthrough

The main route remains **Crooked Forest → Forgotten Town → Echoing Cave → Headquarters**. Both birds must overlap the same marked travel zone briefly to change scenes. Backtracking and the two existing forest/cave seal puzzles remain. One bird per seal; crates do not count. The final marker still displays **End of Greybox Prototype**, with no boss or story-ending choice.

### Optional receipt quest

1. From the forest starting area, follow the western loop into **Old Grove**. Collect the marked **Damaged Receipt** with either bird.
2. Reach town through the original two-bird gate. Enter **Old Archives**, northeast of the square, together.
3. Interact with the **Reading Table** and finish the short owned conversation. Receive one **Archive Note**.
4. Return to **Town Square** and speak to the **Records Keeper**, southeast of the fountain. Finish the conversation to complete the optional quest.

Early visits give conditional hints. Cancelling before the last line does not submit a completion. Receipt/note remain readable in the shared inventory. The whole quest can be skipped without blocking the main route.

### Other core-system fixtures

- A marked **Breakable Crate** in the forest eastern lookout can be Pecked from the front; its token can then be collected. Broken/drop state survives revisiting.
- Movable forest/cave crates require an adjacent bird facing into the crate; the interaction nudges up to 40 px without crossing blockers.
- At town's southwest market, collect the nearby **Store Key**, unlock **Market Cache**, and raise its latch with **Cache Lever**. The optional cache token has no progression effect. The latch will not shut on a bird or movable crate.
- The **Exchange Clerk** and **Manager** offer short conditional English conversations. No full NPC questlines are implemented.

## Data and limits

Inventory, quests, object states, gate flags and crate positions persist in the current session across scene changes. Refresh/restart clears them. Independent player **Misfortune** is shown on the HUD (provisional default 25; bounded 0–100), with no random events/effects yet.

71 automated tests pass: 44 retained checks plus 27 new core/UI tests. Production compilation passes, with the expected large Phaser bundle warning. UI tests use a minimal DOM substitute. Actual browser rendering, full Phaser scene lifecycle/fullscreen behavior and physical controller acceptance remain unverified because the managed environment exposes no required browser-control tool or attached gamepads. This is a whitebox, not a measured 25–30 minute finished narrative demo.

## Source and documentation

- `src/world/maps.js`, `geometry.js`, `GreyboxRenderer.js`: six existing layouts, new fixture data and whitebox presentation.
- `src/systems/WorldObjects.js`, `InteractionSystem.js`: reusable behaviors and target/action contracts.
- `src/state/`: central session, shared inventory and quest states.
- `src/systems/DialogueSession.js`, `src/data/`: owned dialogue progression and conditional English dialogue/item definitions.
- Existing `Bird`, movement, camera, collision, cooperative gate and transition modules remain.
- `src/ui/GameUI.js`: replaceable HUD, inventory/dialogue overlays and menus.
- `GAME_DESIGN.md`, `NARRATIVE_DESIGN.md`, `DEVELOPMENT_STATUS.md`, `MILESTONES.md`: current confirmed/provisional design, evidence and boundaries.

No new dependencies, final art, village cinematic, Flutter, combat, random luck events, final boss, ending resolver or Milestone 2B have been added.
