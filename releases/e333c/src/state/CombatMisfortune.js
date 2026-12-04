// Canonical 15-segment meter; values are stored in half-point increments.
export function clampCombatMisfortune(value){
 return Number.isFinite(value)?Math.max(0,Math.min(15,Math.round(value*2)/2)):0;
}
