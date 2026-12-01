import {HAZEL_QUEST} from '../state/QuestSystem.js';
export const letters=[{id:'a',name:'Letter A',symbol:'Leaf',seal:'❧'},{id:'b',name:'Letter B',symbol:'Ring',seal:'◯'},{id:'c',name:'Letter C',symbol:'Triangle',seal:'△'}];
export const destinations=[{id:'tree',name:'Old Tree',symbol:'Ring',seal:'◯',art:'🌳'},{id:'camp',name:'Old Camp',symbol:'Triangle',seal:'△',art:'⛺'},{id:'crossing',name:'Forest Crossing',symbol:'Leaf',seal:'❧',art:'🌿'}];
const answers={a:'crossing',b:'tree',c:'camp'};
export const mailFlags=s=>s.quests.get(HAZEL_QUEST).flags;
export const mailAvailable=s=>s.quests.get(HAZEL_QUEST).status==='active'&&mailFlags(s).indoorIntroSeen&&!mailFlags(s).mailCompleted;
export class HazelMail {
 constructor(state){this.state=state;this.reset();}
 reset(){this.stations=[null,null];this.feedback='';}
 get flags(){return mailFlags(this.state);}
 get pairs(){return this.flags.mailPairs??{};}
 get count(){return Object.keys(this.pairs).length;}
 get active(){return this.stations.some(Boolean);}
 get both(){return this.stations.every(Boolean);}
 join(role,owner){if(!mailAvailable(this.state)||this.stations[role]||this.stations.some(s=>s?.owner===owner))return false;this.stations[role]={owner,selected:null,ready:false,repeat:0,axis:0};return true;}
 role(owner){return this.stations.findIndex(s=>s?.owner===owner);}
 leave(owner){const role=this.role(owner);if(role<0)return;this.stations[role]=null;for(const s of this.stations)if(s){s.selected=null;s.ready=false;}this.feedback='';}
 available(role){return (role===0?letters:destinations).filter(v=>role===0?!this.pairs[v.id]:!Object.values(this.pairs).includes(v.id));}
 select(role,dir){const s=this.stations[role];if(!s||s.ready)return;const list=this.available(role);if(!list.length)return;const i=list.findIndex(v=>v.id===s.selected);s.selected=list[(i<0?(dir<0?list.length-1:0):(i+dir+list.length)%list.length)].id;this.feedback='';}
 confirm(owner){const role=this.role(owner),s=this.stations[role];if(!s||!s.selected||!this.flags.mailIntroSeen||!this.available(role).some(v=>v.id===s.selected))return null;s.ready=true;if(!this.both||!this.stations.every(v=>v.ready))return null;const [a,b]=this.stations;for(const v of this.stations)v.ready=false;if(answers[a.selected]!==b.selected){this.feedback='The postal markings do not match. Compare the symbols and try again.';return 'wrong';}this.flags.mailPairs={...this.pairs,[a.selected]:b.selected};a.selected=b.selected=null;this.feedback='Letter Sorted!';if(this.count===3){this.flags.mailCompleted=true;return 'complete';}return 'correct';}
}
const line=(speaker,text)=>({speaker,text});
const dialogue=(lines,onComplete)=>({name:'Hazel',presentation:'important',lines,onComplete,sharedAdvance:true});
export function mailIntro(state,owners){const names=['Pip','Peb'];return {...dialogue([line(names[owners[0]],'These letters all have different markings.'),line(names[owners[1]],'And this board shows where those markings belong.'),line('Hazel','Precisely.'),line('Hazel','One of you selects a letter. The other selects its destination.'),line('Hazel',"Confirm your choices together, and we'll see whether the markings agree."),line('Pip','Teamwork and postal service!'),line('Hazel','An unexpectedly useful combination.')],()=>{mailFlags(state).mailIntroSeen=true;}),cancelable:false};}
export function mailDiscovery(state){return dialogue([line('Hazel','Good. The markings are consistent.'),line('Hazel','Except for this last letter.'),line('Peb','The one with the triangle?'),line('Hazel','Precisely. It refers to an old camp.'),line('Hazel',"But that camp doesn't appear on any of my recent maps."),line('Pip',"Maybe it's a secret camp!"),line('Hazel','Or simply a forgotten one.'),line('Peb','Can we work out how to get there?'),line('Hazel','Possibly. Bring that letter to my research desk.'),line('Hazel',"Let's see what else it can tell us.")],()=>{mailFlags(state).mailDiscoverySeen=true;});}
