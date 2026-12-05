# INT.04 card presentation decisions

INT.04A changes the artwork and display text only. The existing Mushroom encounter grants two free copies into the existing shared collection on victory. Display name Mushroom Spray uses the existing poison_mushroom save ID. The roster in CardArtwork.js contains presentation assets only.

- Exploration: keep both lower gameplay corners clear of combat hands. Players inspect and manage owned cards in inventory.
- Combat: show Pip's six-slot fan at lower left and Peb's at lower right. Show equipped and empty slots only. Animate entrance and exit from actual combat state. Retain independent loadouts when combat ends.
- Inventory: group each player's owned cards in the approved book, using a regular layout. Attack: Mushroom Spray, Feather Shot, Thorn Burst, Falling Acorn. Defense: Feather Guard. Healing: Forest Remedy. Misfortune: Curse Reversal.
- Outside combat: support inspection, equip, unequip and reorder. Distinguish equipped from unequipped. Ownership can exceed six while each player equips at most six. Never auto-grant unearned cards.

Implementation of combat visibility, loadout capacity and the book UI belongs to INT.04B, INT.04C and INT.05.

## Production assets

The six existing PNG exports and SVG assemblies are byte-for-byte copies of CARD.04. Mushroom Spray uses the same CARD.04 frames, Caveat SemiBold, and layout. The supplied mushroom and spores were extracted from the approved reference, with dark edge bleed outside that crop. Both Mushroom Spray variants link to the same core art. Open the linked SVGs in Inkscape with the included font installed. Export full size at 600×900, compact at 300×420. Shared back, selection and cooldown overlays are in the same library for future reuse. The cooldown-time graphic is a demonstration layer.
