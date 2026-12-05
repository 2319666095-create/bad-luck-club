export const TUTORIAL_STATES=Object.freeze(['NOT_STARTED','MOVEMENT_COMPLETE','NOTICE_INSPECTED','GATE_UNLOCKED','COMPLETED']);
export const TUTORIAL_GATE={x:560,y:320,w:350,h:35};
export const TUTORIAL_LEVERS=[{x:350,y:420},{x:770,y:420}];
export const ARRIVAL_LINES=[{speaker:'Pip',text:'Where are we?'},{speaker:'Peb',text:"I don't think we're home anymore."},{speaker:'Pip',text:'Great. Just great.'}];
export const GATE_LINES=[{speaker:'Pip',text:'See? Easy!'},{speaker:'Peb',text:'You nearly pulled the wrong lever.'},{speaker:'Pip',text:"But I didn't!"}];
export function tutorialData(state){return state.area('registration').tutorial??=( {status:'NOT_STARTED',introSeen:false,moved:[0,0],noticeRead:false,together:false,hold:0,gateSpeechSeen:false,titleSeen:false});}
export class RegistrationTutorial {
 constructor(state,players){this.data=tutorialData(state);this.previous=players.map(p=>({x:p.x,y:p.y}));this.opening=this.unlocked?1:0;this.active=[false,false];this.released=false;}
 intro(){if(this.data.introSeen)return null;this.data.introSeen=true;return {name:'Arrival',presentation:'bubble',lines:ARRIVAL_LINES};}
 gateSpeech(){if(!this.open||this.data.gateSpeechSeen)return null;this.data.gateSpeechSeen=true;return {name:'Gate open',presentation:'bubble',lines:GATE_LINES};}
 get unlocked(){return ['GATE_UNLOCKED','COMPLETED'].includes(this.data.status);}
 get open(){return this.unlocked&&this.opening>=1;}
 solids(base){return this.open?base:[...base,TUTORIAL_GATE];}
 inspect(){return {name:'Fate Exchange',lines:[{speaker:'FATE EXCHANGE — ARRIVAL REGISTRATION',text:'Welcome to the Island of Misfortune.'},'Please enjoy your stay.','Complaints will not be accepted.',{speaker:'Pip',text:'They really put that in writing?'},{speaker:'Peb',text:'Apparently.'}],onComplete:()=>{this.data.noticeRead=true;if(this.data.status==='MOVEMENT_COMPLETE')this.data.status='NOTICE_INSPECTED';}};}
 tick(players,commands,dt){
  const d=this.data,step=Number.isFinite(dt)?Math.max(0,Math.min(dt,.04)):0;
  players.forEach((p,i)=>{d.moved[i]=Math.min(100,d.moved[i]+Math.hypot(p.x-this.previous[i].x,p.y-this.previous[i].y));this.previous[i]={x:p.x,y:p.y};});
  if(d.status==='NOT_STARTED'&&d.moved.every(v=>v>=100))d.status='MOVEMENT_COMPLETE';
  if(d.status==='MOVEMENT_COMPLETE'&&d.noticeRead)d.status='NOTICE_INSPECTED';
  if(this.unlocked){this.opening=Math.min(1,this.opening+step);return false;}
  this.active=[false,false];if(d.status!=='NOTICE_INSPECTED')return false;
  if(players.length===2&&players.every(p=>Math.abs(p.x-560)<300&&p.y>310&&p.y<600))d.together=true;
  const assigned=players.map((p,i)=>commands[i]?.interactHeld?TUTORIAL_LEVERS.findIndex(l=>Math.hypot(p.x-l.x,p.y-l.y)<=100):-1);
  assigned.forEach(i=>{if(i>=0)this.active[i]=true;});
  if(d.together&&assigned.length===2&&assigned[0]>=0&&assigned[1]>=0&&assigned[0]!==assigned[1]){d.hold=Math.min(1,d.hold+step/1.2);this.released=false;if(d.hold>=1){d.status='GATE_UNLOCKED';this.opening=0;return true;}}
  else this.released=d.hold>0;
  return false;
 }
 complete(){if(!this.open)return false;this.data.status='COMPLETED';return true;}
 hint(commands=[]){
  const d=this.data,controls=commands.map((p,i)=>`P${i+1} [${p.icons?.confirm??(i?'Enter':'E')}]`).join(' / ');
  if(d.status==='NOT_STARTED')return `1/4 · Move a little: ${commands.map((p,i)=>`P${i+1} ${p.moveLabel??(p.gamepad!=null?'left stick':i?'arrow keys':'WASD')} ${Math.round(d.moved[i])}%`).join(' · ')}`;
  if(d.status==='MOVEMENT_COMPLETE')return `2/4 · Inspect the registration booth · ${controls}. Either bird can read for both.`;
  if(d.status==='NOTICE_INSPECTED'&&!d.together)return '3/4 · Stay together: bring BOTH birds to the wooden gate.';
  if(d.status==='NOTICE_INSPECTED')return `4/4 · Each bird at a different lever. HOLD ${controls} · ${Math.round(d.hold*100)}%${this.released?' · Released? Progress kept; hold again.':''}`;
  if(!this.open)return 'Gate unlocked · opening…';
  return d.status==='COMPLETED'?'Registration complete · gate stays open. Explore together.':'Gate open · both birds follow the path north into the Crooked Forest.';
 }
}

export function bindRegistration(world,tutorial){
 const baseSolids=world.solids.bind(world);world.solids=()=>tutorial.solids(baseSolids());
 const registry=world.registry.objects;
 const booth=registry.find(o=>o.id==='registration-booth');booth.prompt='Read arrival registration';booth.range=105;booth.actions.interact=()=>({success:true,dialogue:tutorial.inspect()});
 for(let i=0;i<2;i++){const lever=registry.find(o=>o.id===`tutorial-lever-${i}`);lever.prompt='HOLD · one bird per lever';lever.range=100;lever.actions.interact=()=>({success:true,feedback:tutorial.hint()});}
}
