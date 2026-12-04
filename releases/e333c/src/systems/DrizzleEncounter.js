import {DRIZZLE_QUEST,DRIZZLE_STAGES} from '../state/QuestSystem.js';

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
export function drizzleDialogue(state,location,notify=()=>{}){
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
 if(['active','completed'].includes(state.quests.records[DRIZZLE_QUEST]?.status))return dialogue([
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
