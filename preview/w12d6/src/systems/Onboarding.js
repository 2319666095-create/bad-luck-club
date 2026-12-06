// Progression interfaces only: no tutorial victory or ability unlock is fabricated.
export const ONBOARDING = Object.freeze([
 {id:'movement',place:'Registration Clearing',status:'available'},
 {id:'interaction',place:'Registration Clearing',status:'available'},
 {id:'trial-pass',place:'Registration Clearing',status:'pending'},
 {id:'cooperative-gate',place:'Registration Clearing',status:'pending'},
 {id:'peck',place:'Grumpy Mushroom',status:'locked'},
 {id:'fire',place:'Grumpy Mushroom',status:'locked',player:0},
 {id:'wind',place:'Grumpy Mushroom',status:'locked',player:1},
 {id:'cooperative-abilities',place:'Grumpy Mushroom',status:'pending'},
 {id:'tutorial-victory',place:'Grumpy Mushroom',status:'pending'},
]);
export const MUSHROOM_GATE_REASON='Gate locked: an actual Grumpy Mushroom tutorial victory is required. Combat, Peck training, Pip’s Fire and Peb’s Wind are pending. No victory has been awarded.';
export function abilityFeedback(player,action){return `${player.index===0?'P1 Pip':'P2 Peb'}: ${action==='peck'?'Peck':player.index===0?'Fire':'Wind'} is locked until the Grumpy Mushroom tutorial. Tutorial combat and elemental effects are not implemented in this review.`;}
export function previewArrival(def,players){return players.map((_,i)=>({...def.entries.start[i]}));}
export function interactionPrompt(target,index,pad){
 const key=pad?'A / Cross':index?'Enter':'E';
 return `P${index+1} · ${key} · ${target.prompt}`;
}
