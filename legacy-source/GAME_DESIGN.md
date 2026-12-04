# Bad Luck Club — Game Design

Updated: 2026-11-08 (Asia/Shanghai). Current work: narrative foundation and Milestone 2A. The original Greybox 1.5 area review below is a historical layout audit; the new interaction/state implementation is recorded in DEVELOPMENT_STATUS.md.

## Confirmed narrative and gameplay direction

Two clumsy, capable childhood bird friends from Featherfall want to change their bad luck. The village saying is “The clumsy bird must fly earlier.” At the First Flight Festival they train hard and arrive two hours early, but one backpack catches a branch, the other bird helps, and both tumble down a hill. They arrive after the finish. A Fate Exchange salesman offers better luck; they sign unread fine print and are transported to the island.

The tone is a mysterious, whimsical fairy tale with gentle humor and emotional warmth. The birds learn and help each other. Their clumsiness is not stupidity. Misfortune is not always secretly beneficial: friendship, creativity and resilience help them face uncertainty.

The confirmed world order is Crooked Forest → Forgotten Town → Echoing Cave → Fate Exchange Headquarters. The town contains the square, branch, trading shop, homes and archives. The Exchange redistributes existing luck rather than creating it; the Machine can transfer luck without consent. The polite, bureaucratic Manager is morally ambiguous.

Core pillars are local two-player cooperation, compact hub exploration, reusable environmental interactions, light non-combat abilities, optional discoveries and choices. Target final demo length remains 25–30 minutes; no measured duration is promised by the current whitebox.

## Narrative foundation versus executable content

The Featherfall opening and return are confirmed story context, not new playable scenes or cinematics in this milestone. The six existing island scenes remain. Gameplay opens directly in the forest and fills the browser viewport. Art, fonts and character references will be supplied/reviewed later.

Milestone 2A implements the optional Damaged Receipt quest: either bird collects the forest receipt, the archives reading table identifies a matching transaction, and a town records keeper acknowledges the evidence. The quest is optional and never gates the cave, Headquarters or whitebox completion. Dialogue and a shared quest inventory carry this context; no full questline or ending is implemented.

## Abilities and misfortune

Directional Peck is approved for 2A as a non-combat interaction with marked breakable crates. Movable crates retain adjacent directional nudges. Flutter is a future ability with a reserved gamepad B/Circle action; its exact traversal rule and keyboard binding are undecided. Y/Triangle remains reserved for a future special action. Neither Flutter nor combat is part of 2A.

Each bird receives a separate Misfortune value in the provisional inclusive range 0–100. The provisional starting value is 25 for each bird; this is an implementation default, not narrative canon or a reward/punishment rule. Values survive island travel and reset with the session. The temporary HUD displays them. Random events, Clumsy Luck scheduling, Fate Cards, probability, effect thresholds and gameplay modifiers are future design, not hidden active mechanics.

## Confirmed ending outcomes; unapproved mechanical thresholds

1. **Lucky Enough:** accept a modest improvement and return home without fully understanding the Exchange.
2. **The Fine Print:** discover the truth, then leave without changing the Exchange.
3. **A Little Chaos:** successfully challenge the Manager/Machine and stop involuntary transfers.

All three return the birds to Featherfall. The exact evidence thresholds, final challenge, choice prompts and outcome-selection rules are provisional. The optional 2A receipt alone does not select or unlock an ending. See NARRATIVE_DESIGN.md for the timeline, character concepts and dialogue rules. No ending resolver or boss is implemented in 2A.


## Current whitebox structure

| Area | Dimensions | Current purpose |
| --- | --- | --- |
| Crooked Forest | 3200 × 2720 | Two-bird seal tutorial, old-grove receipt, optional lookout breakable crate, movable crate |
| Forgotten Town | 3680 × 3040 | Exploration square, records keeper, market lever/key/cache, four reversible travel links |
| Exchange Branch interior | 1440 × 1280 | Counter, shelves and short clerk conversation |
| Old Archives interior | 1600 × 1440 | Shelf aisles and conditional reading-table verification |
| Echoing Cave | 3520 × 2880 | Existing branching passages, side chambers, movable crate and two-bird gate |
| Headquarters | 2880 × 2560 | Manager conversation, machine chamber and whitebox completion marker |

No opening village map or homecoming scene was added. Existing room/path data, entry pairs, main portals, camera and movement remain. Added fixtures use existing floor space. The market enclosure is optional and clear of the original arrival pair. Only the Exchange Branch and Old Archives have accessible town interiors; shop/homes remain exterior landmarks.

## Current interaction and exploration rules

Object IDs and state are independent of rendering. Target queries use range and solid obstruction; Peck additionally requires the target in front. Both birds can inspect, collect and operate objects. One-use items and same-frame object claims prevent duplicates. Movable crates require a pushing side and inward facing, moving at most 40 px per accepted nudge. A marked breakable crate breaks with one Peck; its optional token remains available until collected, including after revisiting.

The market cache demonstrates a reusable lever and key-locked door. A nearby shared Store Key unlocks the key lock once; the lever raises/lowers the latch. A bird or crate occupying the doorway prevents it from closing. The cache token has no reward/progression effect. This is a temporary interaction fixture, not a new story quest.

Both original two-bird pressure-plate puzzles remain. Crates do not substitute for a bird. Open gates latch and remain open. A shared camera and separation limits preserve two-player navigation; both birds overlapping a travel marker for a short dwell changes scenes. No optional quest or cache state is required by a main portal or the final marker.

## Controls and temporary UI

P1: WASD, E interact, Q Peck. P2: arrows, Enter interact, Slash Peck. Standard controller: left stick, A/Cross interact, X/Square Peck. I or View/Back opens shared inventory; Start/Menu opens pause. M map, H controls, F native fullscreen request. Game opens directly into viewport-filling gameplay.

All conversations pause both birds. Only the initiating player's E/Enter/A advances text. That player's Q/Slash/X/B can leave without committing a final-line response. Mouse controls cannot supply a player identity, so dialogue buttons display the required bindings rather than allowing anonymous advancement. Pause, controls and inventory preserve the active conversation and its owner. Item notifications and independent player Misfortune values use replaceable placeholder interfaces.

## Current limitations and next review

All retained state is in memory; refresh or full restart clears it. No equipment, crafting, trading, random misfortune effects, Flutter, combat, final boss, ending resolver, cinematics or final art. Existing cave side rooms and several town spaces still await authored content; no further map enlargement is proposed before a real playthrough.

The 2A automated suite exercises world/state behaviors, UI logic with a minimal DOM substitute, original routes and the optional quest. Browser rendering, actual Phaser scene lifecycle/fullscreen and physical gamepad acceptance are still pending. See DEVELOPMENT_STATUS.md for the exact evidence, unresolved limits and regression record.
