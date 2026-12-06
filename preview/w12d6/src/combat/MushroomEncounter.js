// Chapter encounter state is independent of the Registration levers and quest inventory.
export const ENCOUNTER_ZONE={x:2800,y:4280,w:460,h:240};
export const MUSHROOM_ID='grumpy-mushroom';
export const INTRO_LINES=[
 ['Mushroom',"HEY! Watch where you're stepping!"],['Pip',"We didn't step on anything!"],
 ['Mushroom','You were ABOUT TO!'],['Peb','...Is that a crime?'],['Mushroom','IT IS IN MY FOREST!'],
 ['Pip','Okay. This is getting ridiculous.'],['Mushroom',"YOU'RE ridiculous!"]
].map(([speaker,text])=>({speaker,text}));
export const VICTORY_LINES=[
 ['Mushroom','Ugh... Fine! You win!'],['Pip','So... can we pass now?'],['Mushroom','YES! JUST GO!'],
 ['Mushroom','And take these stupid things with you!'],['Pip','Are these poisonous?'],['Mushroom','VERY.'],['Peb','Great. Just what we needed.']
].map(([speaker,text])=>({speaker,text}));
export function encounterState(state){return state.area('woodland').mushroom??(state.area('woodland').mushroom={completed:false,rewardGranted:false});}
export function battleSnapshot(state,players){return {positions:players.map(p=>({x:p.x,y:p.y,facing:{...p.facing}})),players:structuredClone(state.players)};}
export function commitVictory(state,battle){
 const progress=encounterState(state);if(progress.completed)return false;
 progress.completed=true;
 if(!progress.rewardGranted){state.sharedCards??={};state.sharedCards.poison_mushroom=(state.sharedCards.poison_mushroom??0)+2;progress.rewardGranted=true;}
 battle.birds.forEach((b,i)=>{state.players[i].hp=b.hp>0?b.hp:5;state.players[i].combatMisfortune=b.misfortune;});
 return true;
}
export function prepareMushroomForest(def){return {...def,mushroomEncounter:true,name:'The Crooked Forest',objective:'Follow the entrance path together. Grumpy Mushroom guards the road to the Crossroads.',
 entries:{...def.entries,start:def.developer?def.entries.start:def.entries.entrance},
 objects:def.objects.map(o=>o.id==='mushroom'?{...o,label:null}:o)};}
