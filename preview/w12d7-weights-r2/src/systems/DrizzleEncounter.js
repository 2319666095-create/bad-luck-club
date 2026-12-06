import {DRIZZLE_QUEST,DRIZZLE_STAGES,drizzleQuestStage} from '../state/QuestSystem.js';

export function drizzleInvited(state){
 return state.areas['drizzle-hut']?.invitationAccepted===true;
}
export function acceptDrizzleInvitation(state){
 state.area('drizzle-hut').invitationAccepted=true;
}
// Legacy saves that have already visited the formerly open hut retain access.
export function migrateDrizzleInvitation(state){
 if(state.visited.has('drizzle-hut')||state.checkpoint?.scene==='drizzle-hut'||
    ['active','completed'].includes(state.quests.records[DRIZZLE_QUEST]?.status))acceptDrizzleInvitation(state);
}
const line=(speaker,text)=>({speaker,text});
const D=text=>line('Drizzle',text),P=text=>line('Pip',text),B=text=>line('Peb',text);
const dialogue=(lines,choices)=>({name:'Drizzle',presentation:'important',lines,...(choices?{choices}:{})});
export const WATERKEEPERS_CHARM='waterkeepers_charm';
export const DRIZZLE_REWARD_NOTICE="Quest Rewards: Waterkeeper's Charm ×1 | Lucky Pennies +20";
export function completeDrizzleQuest(state,persist){
 if(drizzleQuestStage(state)!==DRIZZLE_STAGES.RETURN||typeof persist!=='function')return false;
 const q=state.quests.records[DRIZZLE_QUEST];if(q.flags.rewardGranted)return false;
 const old={status:q.status,flags:{...q.flags},pennies:state.luckyPennies,items:{...state.inventory.counts}};
 if(!Number.isSafeInteger(old.pennies+20))return false;
 const rollback=()=>{q.status=old.status;q.flags=old.flags;state.luckyPennies=old.pennies;state.inventory.counts=old.items;};
 try{
  if(!state.inventory.has(WATERKEEPERS_CHARM)&&!state.inventory.addUnique(WATERKEEPERS_CHARM)){rollback();return false;}
  state.luckyPennies+=20;q.flags.rewardGranted=true;q.flags.stage=DRIZZLE_STAGES.COMPLETED;
  if(!state.quests.complete(DRIZZLE_QUEST)||persist()!==true){rollback();return false;}
  return true;
 }catch{rollback();return false;}
}
export function drizzleDialogue(state,location,notify=()=>{},persist=()=>false,next=()=>{}){
 if(location==='outside'){
  if(drizzleInvited(state))return null;
  return dialogue([
   D("Well, hello there! Mind the puddles. They're deeper than they look."),
   P("Finally! Someone who looks like they know where they're going."),
   B("He's standing next to his own house, Pip."),
   D("And even then, I occasionally take the wrong turn."),
   D("Come inside, if you like. I've got something you two might be able to help with.")
  ],[
   {label:'Sure, lead the way!',onSelect(){acceptDrizzleInvitation(state);notify("Drizzle's Hut unlocked.");}},
   {label:'Maybe later.'}
  ]);
 }
 if(!drizzleInvited(state))return null;
 if(drizzleQuestStage(state)===DRIZZLE_STAGES.COMPLETED)return dialogue([
  D("The water's flowing nicely again. You two did good work."),
  D("Come by anytime. There's always room for another cup of tea.")
 ]);
 if(drizzleQuestStage(state)===DRIZZLE_STAGES.RETURN)return {...dialogue([
  D('Ah, I can hear the water moving again.'),
  D("A little less here, a little more there. That's balance."),
  P("So we're professional waterkeepers now?"),
  D("Let's call you honorary ones."),
  B('Glad we could help.'),
  D('Here. Something to remember the Eastern Woods by.')
 ]),onComplete(){
  if(!completeDrizzleQuest(state,persist)){if(drizzleQuestStage(state)===DRIZZLE_STAGES.RETURN)notify('Unable to save quest rewards. Speak to Drizzle again.');return;}
  notify(DRIZZLE_REWARD_NOTICE);
  next(dialogue([D('Remember, not everything needs to go according to plan. Sometimes, it just needs a different direction.')]));
 }};
 if(state.quests.records[DRIZZLE_QUEST]?.status==='active')return dialogue([
  D('The old waterway is at Bramble Puddle. Fill the stone basin first, then work the gate together.'),
  D('No rush. Even rivers take the long way sometimes.')
 ]);
 return dialogue([
  D("Make yourselves comfortable. I'd offer you some tea, but I've got a rather soggy problem."),
  P('Soggy problems are our specialty!'),B('Since when?'),
  D('The old waterway at Bramble Puddle has stopped working.'),
  D('Too much water on one side, not enough on the other.'),
  P('So we need to get rid of the puddle?'),
  D("Not quite. Water isn't the problem. It's just in the wrong place."),
  D("The old gate needs two pairs of hands. Unfortunately, I've only got one."),
  B('What do you need us to do?'),
  D('Fill the stone basin, then operate the gate together. That should get things flowing again.')
 ],[
  {label:"We'll get the water flowing!",onSelect(){
   if(state.quests.activate(DRIZZLE_QUEST)){
    state.quests.flag(DRIZZLE_QUEST,'stage',DRIZZLE_STAGES.INVESTIGATE);
    notify('New Quest: A Little Water Goes a Long Way');
   }
  }},
  {label:"We'll think about it."}
 ]);
}
