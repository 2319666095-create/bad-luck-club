import {mossState,MossRepair} from './MossRepair.js';
export const MOSS_FIRST_LINES=[['Moss',"What are you staring at, you featherbrains?"],['Pip','Uh... are you okay?'],['Moss','Do I LOOK okay?'],['Peb','We were just passing by.'],['Moss','Then keep passing! Unless you actually know how to fix anything.']].map(([speaker,text])=>({speaker,text}));
export class MossIntroduction {
 constructor(state){this.state=state;this.data=mossState(state);}
 near(players,moss){return players.length===2&&players.every(p=>Math.hypot(p.x-moss.x,p.y-moss.y)<210);}
 begin(){if(this.running||this.data.firstEncounterSeen)return false;this.running=true;return true;}
 resetForTesting(){this.running=false;this.data.firstEncounterSeen=false;this.data.accidentSeen=false;}
 finishFall(){this.data.accidentSeen=true;}
 offerHelp(){this.data.firstEncounterSeen=true;new MossRepair(this.state).accept();}
 decline(){this.data.firstEncounterSeen=true;if(!this.data.helpAccepted)this.data.repairQuest='AVAILABLE';}
 bumpPip(){if(this.data.bumpSeen)return false;this.data.bumpSeen=true;const pip=this.state.players[0];pip.combatMisfortune=Math.min(15,(pip.combatMisfortune??0)+.5);return true;}
 dialogue({help,annoy,first=false}={}){return {name:'Moss',presentation:first||!this.data.helpAccepted?'important':'bubble',blocking:first||!this.data.helpAccepted,dismissAfter:6500,sharedAdvance:true,...(first?{cancelable:false,claimOwnerOnFirstAdvance:true}:{}),lines:first?MOSS_FIRST_LINES:[{speaker:'Moss',text:this.data.repaired?'The lift runs again. Hmph. Not bad, featherbrains.':this.data.helpAccepted?'The broken lift is inside. Find a wrench, rope and a wooden peg, then fit them to the mechanism.':'Back again? Are you offering to help this time?'}],...(!first&&this.data.helpAccepted?{}:{choices:[{label:'We can help you.',onSelect:owner=>{this.offerHelp();help?.(owner);}},{label:"What's your problem, old man?",onSelect:owner=>{this.decline();annoy?.(owner);}}]})};}
}
