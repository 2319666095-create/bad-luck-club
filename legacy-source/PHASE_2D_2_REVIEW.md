# Phase 2D.2 — Cards and Travel Journal

## Delivered scope
The revised Part 5 replaces the optional training encounter. A natural old stump at (2700, 3680), on the original northern path after the Mushroom Gate, is the only new environmental target. It is not an enemy, never loses HP or dies, grants nothing and starts no battle, vortex, arena or quest. Purple impact rings/clouds react repeatedly to cards, Fire and Wind. Existing forest/interiors and the first mandatory battle remain in place.

## Data and ownership
`src/cards/CardData.js` defines category, effect kind, description, artwork reference, cooldown, targeting and slot requirement. Poison Mushroom uses a 1.5-second cooldown, range 420, speed 420, cloud radius 58, three-second duration, two internal damage per half-second tick; ignition is a five-damage burst with 0.35-second cloud lifetime. All are configurable data. Future effects/categories have explicit kind/targeting/slot fields; placement and upgrades are not implemented.

The existing `sharedCards` quantities migrate into stable physical copies (`uid`, `cardId`, `level`, `owner`, `slot`, `readyAt`). Copies keep their identity and cooldown when unequipped. A single copy cannot belong to two birds, and the equipment API enforces configurable capacities: two active, one exploration passive, one fate passive. Only active copies appear in fans. First victory still grants exactly two copies once. Reward presentation shows original mushroom artwork, description and a short continue prompt.

Shared state: cards, Lucky Pennies, key/quest items and quest progress. Individual state: HP, 15-segment combat Misfortune, assigned copies, personal item bags and cooldowns. Existing legacy `misfortune` values remain isolated from the displayed/combat `combatMisfortune`; no damage increases either automatically. Personal bags are empty initially; proximity-validated transfer logic is prepared, without adding invented consumables or transfer UI.

## Journal and live casting
Travel Journal has Cards, Items, Key Items, Party and Quests tabs. Cards show artwork, quantity, ownership, available equip buttons and unequip buttons; Party shows both birds and all slot categories. Key items have no consume/sell action. Only existing quest records and a simple future-story note are displayed. Journal is available during exploration; it does not interrupt live combat with an equipment menu.

Each bird owns an independent fan. Opening/selecting does not set UI pause or slow time; it consumes that bird's movement/actions while the other remains controllable. Selection has a 0.6 threshold / 0.3 release hysteresis, on top of existing stick processing/calibration. Cast confirmation cannot also interact with the world. Card overlays show remaining cooldown; `readyAt` is absolute time and survives fan toggles, reassignment, scene travel and save/reload. Cooldowns also elapse while the journal/pause menu is open; world simulation pauses only for the existing pause/journal/dialogue modes.

`CardSystem` is shared by exploration and the Mushroom arena. It chooses a living/valid target in range with a clear line of sight, fires a non-homing projectile along its original trajectory, checks collision in short steps and creates a poison cloud on impact. Moving targets can evade. No target means a small message and no cooldown. Environmental registration includes only the stump; peaceful NPCs are never targets. Fire ignites a cloud; Wind moves/enlarges it while respecting separate obstacles. No floating damage numbers or stump health bar.

## Actual bindings
- Gamepad: RB toggles fan; left stick selects; A/Cross casts; B/Circle cancels. Existing movement, Peck X/Square, element Y/Triangle and closed-fan B dodge remain.
- P1 keyboard: C toggles; WASD selects; E casts; V cancels.
- P2 keyboard: ] toggles; arrow keys select; Enter casts; backslash cancels.
- I / controller View opens Journal during exploration; either player's up/down and confirm navigate its buttons. Equip buttons explicitly name Pip/Peb. Mouse buttons also work in the Journal.
- H opens the updated Controls screen. Existing movement, interactions, dodge, calibration and other shortcuts are preserved.

## Local persistence
`LocalSave.js` uses `bad-luck-club-save-v1`. Exploration saves at roughly three-second intervals, on travel, journal changes, completed conversations and pagehide; victory is saved immediately. It saves card counts/copies/equipment/cooldowns, individual HP/Misfortune and items, shared keys/currency/quests, area/tutorial/Mushroom completion and an exploration checkpoint. Loading validates/clamps equipment/counts, repairs duplicate slot assignments, tolerates absent fields and rejects corrupt/unsupported saves without partially mutating the game. Checkpoints restore both birds only when collision-safe. Incomplete battles resume from the exploration checkpoint and never become victories. Existing failed-battle snapshot behavior remains.

V10 had no progress save: prior unsaved play cannot be recovered after reloading that version. Persistence starts with this release. Restart starts a fresh game and replaces this local save; controller calibration uses its separate unchanged storage. If browser storage is blocked/full, play continues but persistence is unavailable. No cloud or slot system.

## Production presentation
Default mode hides review phase panels and permanent bottom instructions. Pip/Peb feathers and independent 15-segment meters are upper-left; compact tools remain upper-right. Passive names show when equipped. Story bubbles keep prominent text and a short player/confirm indicator. `?debug=1` retains review panels; `?inputDebug=1` keeps the existing input diagnostics. Handmade SVG card art and light journal/card styling are replaceable, not final art.

## Verification
- `npm test`: 184 tests passed, zero failures.
- `npm run build`: passed; pre-existing large Phaser bundle warning remains.
- `git diff --check`: passed.
- New automated coverage: physical ownership/capacity, actual journal equip/unequip buttons, simultaneous independent fans, hysteresis, dedicated keyboard cancel, RB edges, no-target/cooldown preservation, walls and peaceful NPC exclusion, moving-target misses, both contexts' projectile/DOT, Fire/Wind, collision-aware cloud movement, actual MushroomBattle effect hooks, repeated harmless stump use, save/load/corruption/older-field migration/reward idempotence, and personal-item transfer boundaries.
- Existing tutorial, battle/KO/retry, input drift/calibration, scene return, navigation and all NPC/Moss interior regressions pass. Route search verifies stump approach and continued access to Moss.
- No actual browser playthrough, screenshot or physical-controller test was performed. The managed environment does not expose the Sites-supported `cua_repl.js`; browser QA remains unverified. Node DOM/Phaser-service doubles test behavior, not rendered pixels or device feel.

## Exact manual route
1. Open the usual URL. Use Pause → Restart for a fresh run; complete Registration and win Mushroom. Read victory dialogue, see the illustrated reward, confirm with A/E.
2. Open Journal (I/View or Inventory button). Cards must show Poison Mushroom ×2. Equip one available copy to Pip and the other to Peb. Try assigning an already equipped copy to the other bird: it must require unequipping first. Check Party slots and Key Items separation.
3. Close Journal. Pass the open Mushroom Gate and follow the north-bending path to the old stump. No encounter transition should occur.
4. P1 RB/C and P2 RB/] open their own fans. Select with each stick/keyboard; verify only that bird stops moving. A/E/Enter casts; B/V/backslash or RB/C/] cancels. Confirm visible purple projectile and cloud, cooldown overlay and no floating damage numbers.
5. Open/close the fan repeatedly during cooldown; it must not reset or allow another early cast. Walk out of range or behind an obstacle and cast: show No target with no cooldown. Try peaceful residents: they must never be targeted.
6. Face a nearby cloud: Pip R/Y ignites it; Peb Right Ctrl/Y pushes/spreads it. Repeat at the same stump: no death, HP bar, reward or quest.
7. Enter/exit Moss and the other existing interiors. Reopen Journal and reload the page: collection remains ×2, equipment stays assigned, completed gates remain open, Mushroom does not replay or grant more cards.
8. Check two physical pads independently, keyboard/gamepad switching and release drift. Resize to inspect HUD, card-fan clamping and journal scrolling. For the battle context, automated tests cover shared card effects; no additional post-victory battle was added solely for manual testing.

## Remaining limits
No new cards, passive effects, stacking/upgrades, placement reticle, bosses, shops, side quests or cinematics. Personal consumable transfer UI awaits actual consumables. The first battle is intentionally cardless and non-repeatable after victory, so normal post-victory manual card testing uses only the stump. Visual layout, actual browser storage behavior and physical input still require browser acceptance. Save is local to this browser and origin.

## Files
New: `src/cards/CardData.js`, `CardSystem.js`, `CardPresentation.js`; `src/state/LocalSave.js`, `PersonalItems.js`; `src/ui/TravelJournal.js`; `tests/cards.test.js`; this review.
Modified: `index.html`; `src/combat/MushroomBattle.js`; `src/input/InputManager.js`; `src/main.js`; `src/runtime.js`; `src/scenes/MushroomBattleScene.js`, `MushroomForestScene.js`, `WorldScene.js`; `src/state/GameState.js`; `src/style.css`; `src/ui/GameUI.js`; `src/world/RegistrationClearing.js`; `tests/mushroom-battle.test.js`, `mushroom-scenes.test.js`, `ui2a.test.js`.
