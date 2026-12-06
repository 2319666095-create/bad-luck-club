import {mossState} from '../systems/MossRepair.js';
import {TEST_DESTINATIONS,canContinue,startSession} from './StartupSession.js?v=w12d';
export function chooseStartup(state,input){return new Promise(resolve=>{
 const panel=document.createElement('section');panel.id='startup-menu';panel.setAttribute('aria-label','Development startup');document.body.append(panel);let done=false,repeat=0;
 const finish=(mode,destination,rain=false)=>{const groundTest=true;const memory=new Map();const result=startSession(state,mode,{destination,...(groundTest?{storage:{getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)}}:{})});if(!result)return;mossState(state).repaired=true;if(rain)state.players[0].combatMisfortune=15;done=true;panel.remove();input.clear(true);resolve(result);};
 function render(developer=false){panel.replaceChildren();const card=document.createElement('div');card.className='menu-card';const heading=document.createElement('h2');heading.textContent=developer?'Developer Test':'Bad Luck Club';card.append(heading);const note=document.createElement('p');note.textContent=developer?'Separate test save. Normal progress is preserved.':'Development startup';card.append(note);
 const d=TEST_DESTINATIONS.find(d=>d[1]==='moss-attic'&&d[2]==='lift'),g=TEST_DESTINATIONS.find(d=>d[1]==='moss-ground');const rows=[['Attic — Normal solution',()=>finish('developer',d)],['Attic — Existing Rain Cloud',()=>finish('developer',d,true)],['Lift repaired - Moss invitation',()=>finish('developer',g)]];
 for(const [text,action,disabled] of rows){const b=document.createElement('button');b.textContent=text;b.disabled=!!disabled;b.addEventListener('click',action);card.append(b);}panel.append(card);card.querySelector('button:not(:disabled)')?.focus();}
 render(true);
 const key=e=>{if(done)return;const keys=['ArrowDown','ArrowUp','KeyS','KeyW'];if(!keys.includes(e.code))return;e.preventDefault();navigate(['ArrowDown','KeyS'].includes(e.code)?1:-1);};
 function navigate(direction){const list=[...panel.querySelectorAll('button:not(:disabled)')],index=list.indexOf(document.activeElement);list[(Math.max(0,index)+direction+list.length)%list.length]?.focus();}
 window.addEventListener('keydown',key);
 function tick(time){if(done){window.removeEventListener('keydown',key);return;}const f=input.poll();const pads=f.players.filter(p=>p.gamepad!==null);const dir=pads.some(p=>p.navY>.55)?1:pads.some(p=>p.navY<-.55)?-1:0;if(dir&&time>repeat){navigate(dir);repeat=time+240;}if(!dir)repeat=0;if(f.players.some(p=>p.interact))document.activeElement?.click();requestAnimationFrame(tick);}requestAnimationFrame(tick);
});}
