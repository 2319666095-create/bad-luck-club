import {clampCombatMisfortune} from '../state/CombatMisfortune.js';
import {saveLocal} from '../state/LocalSave.js';

// Opt in only for an explicitly approved choice. One event is shared by the pair,
// but the penalty is applied to the player who actually selects it.
export function penalizedChoice(state,choice,{eventId,amount,notify=()=>{},persist=()=>saveLocal(state)}={}){
 if(typeof eventId!=='string'||!/^[-a-z0-9_]+$/.test(eventId)||![.5,1].includes(amount))throw new TypeError('An explicit dialogue event ID and penalty of 0.5 or 1 are required.');
 return {...choice,onSelect(owner){
  if(owner!==0&&owner!==1)return;
  const player=state.players[owner],event=state.object('dialogue-misfortune',eventId);
  if(!player||event.applied===true){if(player)choice.onSelect?.(owner);return;}
  const before=clampCombatMisfortune(player.combatMisfortune);
  player.combatMisfortune=clampCombatMisfortune(before+amount);
  event.applied=true;event.owner=owner;
  try{choice.onSelect?.(owner);}finally{persist();}
  const gained=player.combatMisfortune-before;
  if(gained>0)notify(`${owner===0?'Pip':'Peb'}: +${gained} Misfortune`);
 }};
}
