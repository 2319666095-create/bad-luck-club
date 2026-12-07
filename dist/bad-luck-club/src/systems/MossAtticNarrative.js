// User-approved W1.2E.1 Moss V1.0 transitions only. Basement investigation and
// identity revelation are deliberately outside this module and milestone.
export const MOSS_LIFT_LINES=[
 "Well, I'll be... You two actually fixed it!",
 'Been a long time since that thing last worked.',
 "There's something upstairs I'd like to show you. If you don't mind a little dust."
];
export const MOSS_ARRIVAL_LINES=[
 'Welcome to my little corner of the world.',
 "There's something I'd like you two to help me with."
];
export const MOSS_GUIDANCE_LINES=[
 'See this old balance?',
 "It hasn't been working properly for quite some time.",
 'I wonder if you two could get it working again.',
 'One of you will need to keep the mechanism steady...',
 'And the other can work with the weights.',
 'Of course, you can always switch places.'
];
export const MOSS_DISASTER_LINES=[
 "Well... that wasn't quite what I expected.",
 'But I suppose it worked!'
];
export const MOSS_BASEMENT_LINES=[
 "...I haven't seen that place in a very long time.",
 "Perhaps it's time someone else saw what's down there."
];
export class MossAtticNarrative{
 constructor(state,persist=()=>{}){this.state=state;this.persist=persist;this.active=false;}
 get ground(){return this.state.area('moss-ground').mossNarrative??={};}
 get attic(){return this.state.area('moss-attic').mossNarrative??={};}
 speech(flags,key,lines){
  if(this.active||flags[key])return null;
  this.active=true;
  return {name:'Moss',presentation:'bubble',sharedAdvance:true,cancelable:false,lines:lines.map(text=>({speaker:'Moss',text})),onComplete:()=>{
   this.active=false;if(flags[key])return;flags[key]=true;this.persist();
  }};
 }
 lift(repaired){return repaired?this.speech(this.ground,'liftAcknowledged',MOSS_LIFT_LINES):null;}
 next(balance,{idle=false,incorrect=false}={}){
  if(this.active)return null;
  if(!this.attic.arrivalSeen)return this.speech(this.attic,'arrivalSeen',[...MOSS_ARRIVAL_LINES,...(!balance.completed?MOSS_GUIDANCE_LINES:[])]);
  if(balance.completed){
   if(balance.route==='beautiful-disaster'&&!balance.rainSummarySeen)return null;
   return this.speech(this.attic,'completionSeen',[...(balance.route==='beautiful-disaster'?MOSS_DISASTER_LINES:['Hmph. You two make a good team.']),...MOSS_BASEMENT_LINES]);
  }
  if(incorrect&&!this.attic.incorrectSeen)return this.speech(this.attic,'incorrectSeen',['Have another look at both sides.']);
  if(idle&&!this.attic.idleSeen)return this.speech(this.attic,'idleSeen',MOSS_GUIDANCE_LINES.slice(3));
  return null;
 }
 // Explicit player interaction may request a concise contextual reminder;
 // automatic reminders remain once-only, including across save/reload.
 talk(balance){return this.next(balance,{idle:!balance.completed})??null;}
 open(ui,definition,owner=0){if(!definition)return false;if(ui.startDialogue(definition,owner))return true;this.active=false;return false;}
}
