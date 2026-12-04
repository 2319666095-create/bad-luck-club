# Visual Pass 01A — production UI foundation

## Scope and preserved work
Started from clean Phase 2E.1 commit 49ae228. Baseline: 208 passing tests. Existing Moss exterior placement, fall, both response branches, physical wrench bump, optional quest, protected key items, lift installation/hold sequence and saves retained. No dialogue script, movement, bindings, cooldown, inventory ownership, combat, world geometry, transition or save-schema changes. No new game content. This is a UI foundation, not final art.

## Presentation
- Self-hosted Patrick Hand Regular for dialogue/body/controls; Kalam Bold for short titles/names. Both SIL OFL 1.1, licenses distributed alongside original fonts. Source and provenance in docs/UI_ASSET_LICENSES.md. Local fonts load before Phaser text objects are constructed; fallback remains available on loading error.
- src/ui/theme.css centralizes palette, typography, spacing, outlines, HUD sizes and dialogue measurements. Warm cream #f2ead7, ink #302d29, forest #536b50, olive #92945a, rust #a85639, mist #6a808b. Body 19–23px, dialogue 23–32px, titles 25–34px. src/ui/Presentation.js supplies equivalent canvas/prompt colors and font names, semantic presentation mode, portrait registry and live status rendering.
- Important Moss conversations select a bottom panel based on the existing definition; no narrative code was edited. A ~25vh base panel has a reserved portrait column, large text and contextual confirm glyph. Choices expand height as needed, scroll on constrained screens, and preserve owned selection/confirmation. Existing Drizzle placeholder feedback is shown in the same panel without changing its text or adding a story.
- Ordinary bubble definitions retain camera/world anchoring and viewport clamping, with matching typography and speaker colors. Existing dialogue ownership, shared advance and 160ms Moss confirmation protection remain.
- Choice rows use separate ink-edged strips, olive selection and pointer, with existing keyboard/gamepad control and accessible selection attributes.
- Both live player statuses are upper left: five CSS feather marks and 15 Misfortune segments, including half segments. Active battle values take priority; no fake HP or Misfortune values. Equipment-derived passive names remain. Portrait slots currently contain neutral initials, not redesigned characters.
- Minimap is always present at upper right with warm paper/forest colors and live positions. Map shortcut/pause menu expands the same map with labels and exits. It is schematic, not a final illustrated map asset. Fullscreen is added to the existing pause menu; original shortcuts remain. No permanent tool row in production mode.
- Player P1/P2 labels hide unless ?debug is present. Phase/route/instruction HUD stays hidden in normal mode. Nearby interaction prompts become concise device-specific Talk / Inspect / Pick Up / Repair / Hold / Enter strings, with no hitbox or action changes.
- Inventory hierarchy, font sizes, focus/selection treatment and card-fan text improve without changing data, ownership, card artwork or equipment handlers. Journal layout is retained.

## Character lock and remaining assets
The user's Pip/Peb and Moss reference sheets are canonical. They have labels, paper backgrounds and multiple poses; no unsuitable cropping or replacement character generation was performed. Gameplay sprites remain unchanged. docs/CHARACTER_DESIGN_LOCK.md records design constraints and needed approved transparent portraits (512–768px tall) plus separate HUD crops (128–256px). PORTRAITS slots are ready for URLs; final artwork integration is outstanding. Initials deliberately do not claim to depict the approved characters. No screenshots of a rendered game are supplied.

## Verification
- Final npm test: 213 passing, zero failed (baseline 208).
- npm run build passed; existing Phaser bundle size warning remains.
- git diff --check passed.
- UI service-double tests exercise original keyboard/gamepad Journal ownership, equipment, dialogue ownership and simultaneous-confirm handling. Added checks cover Moss important mode through Pip's reply and owned choices; ordinary bubble mode; live battle feathers/fractional Misfortune; minimap compact/expanded visibility; Drizzle's unchanged line in the important panel.
- Canvas service-double test runs compact/expanded map drawing with actual Registration, forest, Mushroom arena, Moss floors and all three NPC interiors. It validates finite drawing coordinates, not rendered appearance. Prompt semantic tests cover relevant actions.
- Existing tutorial, mushroom combat/rewards, cards/stump, hybrid/two-controller simulation, Moss repair and persistence regressions pass.
- No browser playthrough, screenshot, physical gamepad, audio, performance or visual-size review was possible: this managed environment has no Sites-supported cua_repl.js/browser-control tool. These remain manual acceptance, not passed tests. HTTP publication checks are not gameplay verification.

## Manual acceptance route
1. Open /visual-pass-01a/ in a desktop browser. Continue an existing save; use a separate browser profile to test first-time tutorial/Moss, without deleting a wanted save. Check fonts and HUD at 1280×720, 1920×1080 and a shorter window.
2. Play Registration, confirm anchored Pip/Peb bubbles remain visible at edges, operate levers and enter forest. Verify movement and transition unchanged.
3. Fight Mushroom; observe both five-feather displays decrease/recover independently, Misfortune remains separate, and equipment/card fans retain working controls.
4. Toggle map by the assigned key or D-pad Up. Check compact map returns on close and live player positions move. Pause → Inventory / Controls / Map / Fullscreen must remain reachable.
5. Reach Moss outside with both birds. Watch existing fall. Alternate keyboard confirm and A through his unchanged lines. Verify bottom panel, readable lines, correct speaker/letter slot, one advance for simultaneous confirmations.
6. Navigate both choices with the owning device. On Help, check Journal, collect/install parts, hold both lift positions and enter attic. Reload and verify quest/repair and prior card data retained.
7. Separate fresh save: choose the rude response, check the visible wrench impact precedes the single +0.5 Misfortune increment (half-segment), then leave/return and accept help without replaying the fall.
8. Open shared inventory separately using keyboard and pad; equip/unequip copies, close and cast on stump. Confirm independent controls and cooldowns. Check existing NPC entrances; Drizzle retains his current placeholder text in the new important panel.
9. Assess panel overlap, focus indication, portrait-space balance, lower-screen visibility and font legibility with real gameplay. These visual acceptance items remain unverified.

## Files changed
Modified: index.html; scripts/package-review.mjs; src/main.js; src/entities/Bird.js; src/scenes/WorldScene.js (prompt display only); src/ui/GameUI.js; tests/ui2a.test.js.
New: src/ui/Presentation.js; src/ui/theme.css; tests/presentation-map.test.js; public/fonts/PatrickHand-Regular.ttf; public/fonts/PatrickHand-OFL.txt; public/fonts/Kalam-Bold.ttf; public/fonts/Kalam-OFL.txt; docs/CHARACTER_DESIGN_LOCK.md; docs/UI_ASSET_LICENSES.md; public/visual-pass-01a-review.html; this report.

Public source archive includes font binaries and licenses. Existing /phase2e1/ stays available; /visual-pass-01a/ uses the same origin and localStorage to avoid losing access to existing saves. Previous source-download alias is retained but contains the latest source.
