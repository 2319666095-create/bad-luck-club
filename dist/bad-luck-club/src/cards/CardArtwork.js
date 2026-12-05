// Artwork metadata only. Owning or equipping cards is handled by CardData and the save system.
const root = new URL('../../assets/fate-cards/', import.meta.url);
const asset = path => new URL(path, root).href;

function card(stem, name, category, description) {
  return Object.freeze({
    name, category, description,
    illustration: asset(`assets/${stem}_Art.png`),
    full: asset(`exports/${stem}_Full.png`),
    compact: asset(`exports/${stem}_Compact.png`),
    editableFull: asset(`layers/${stem}_Full.svg`),
    editableCompact: asset(`layers/${stem}_Compact.svg`),
  });
}

export const FATE_CARD_ART = Object.freeze({
  feather_shot: card('Feather_Shot', 'Feather Shot', 'ATTACK', 'Launch a feather at an enemy.'),
  thorn_burst: card('Thorn_Burst', 'Thorn Burst', 'ATTACK', 'Summon sharp thorns to damage nearby enemies.'),
  falling_acorn: card('Falling_Acorn', 'Falling Acorn', 'ATTACK', 'Drop a giant acorn to damage enemies in an area.'),
  feather_guard: card('Feather_Guard', 'Feather Guard', 'DEFENSE', 'Shield yourself or your partner from damage.'),
  forest_remedy: card('Forest_Remedy', 'Forest Remedy', 'HEALING', 'Restore health to yourself or your partner.'),
  curse_reversal: card('Curse_Reversal', 'Curse Reversal', 'MISFORTUNE', 'Turn accumulated bad luck into offensive power.'),
  poison_mushroom: card('Mushroom_Spray', 'Mushroom Spray', 'ATTACK', 'Throw spores that form a damaging cloud, harming enemies over time.'),
});

export const FATE_CARD_SHARED_ART = Object.freeze({
  fullFrame: asset('assets/Full_Frame.png'),
  compactFrame: asset('assets/Compact_Frame.png'),
  back: asset('exports/Card_Back.png'),
  selected: asset('exports/Overlay_Selected.png'),
  cooldown: asset('exports/Overlay_Cooldown.png'),
});
