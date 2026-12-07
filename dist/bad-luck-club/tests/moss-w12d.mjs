import assert from 'node:assert/strict';
import fs from 'node:fs';
import {MOSS_PREVIEW_DESTINATIONS,STATES,WEIGHTS,ANCHORS,previewDef,beamPoint} from '../src/world/MossArtPreview.js';
import {mossFloors} from '../src/world/MossBurrow.js';
import {buildRuntimeGeometry} from '../src/world/geometry.js';
import {WorldObjects} from '../src/systems/WorldObjects.js';
import {GameState} from '../src/state/GameState.js';
import {startSession} from '../src/startup/StartupSession.js';
import {saveRouting,NORMAL_SAVE,DEV_SAVE} from '../src/state/SaveRouting.js';
import {saveLocal} from '../src/state/LocalSave.js';
import {TransitionSystem} from '../src/systems/TransitionSystem.js';
import {InputManager} from '../src/input/InputManager.js';
import {movePlayers} from '../src/systems/MovementController.js';
import {PLAYER_SIZE,TETHER,canOccupy} from '../src/systems/physics.js';
import {EXPLORATION} from '../src/systems/ExplorationConfig.js';
const [ground,,basement]=mossFloors();
// Historical A-D prototypes retain their baseline fixture. Official approved
// attic geometry is exercised independently by moss-attic-final.mjs.
const attic=JSON.parse(fs.readFileSync(new URL('./fixtures/moss-attic-w12d6-baseline.json',import.meta.url))).runtime.attic;
assert(!ground.portals.some(p=>p.target==='moss-basement'));
assert.equal(previewDef(ground,'developerMossA'),ground);
assert.equal(STATES.D.left.reduce((a,b)=>a+b,0),8);assert.equal(STATES.D.right.reduce((a,b)=>a+b,0),8);
assert(STATES.D.released);assert(beamPoint(-100,0,STATES.B.angle).y>beamPoint(100,0,STATES.B.angle).y);assert(beamPoint(-100,0,STATES.C.angle).y<beamPoint(100,0,STATES.C.angle).y);
const values=new Map(),storage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)};
let frames=0;
for(const destination of MOSS_PREVIEW_DESTINATIONS){
 const state=new GameState();values.clear();startSession(state,'developer',{storage,destination});assert.equal(saveRouting.enabled,false);assert(state.moss.repaired);saveLocal(state);assert(!values.has(NORMAL_SAVE)&&!values.has(DEV_SAVE));
 const existing=destination[1]===attic.id?attic:basement,def=previewDef(existing,destination[2]);assert.deepEqual(def.portals,existing.portals);const geometry=buildRuntimeGeometry(def,null),world=new WorldObjects(def,state,geometry,[]);
 const players=def.entries[destination[2]].map((p,index)=>({...p,...PLAYER_SIZE,index}));
 const input=new InputManager(null,()=>[]),event=code=>({code,preventDefault(){}}),keys=[['KeyA','KeyD','KeyW','KeyS'],['ArrowLeft','ArrowRight','ArrowUp','ArrowDown']];
 function walk(i,goal,radius=18){
  const body=players[i],other=players[1-i],solids=world.solids(),start=[Math.round(body.x),Math.round(body.y)],queue=[start],parents=new Map([[start.join(','),null]]);
  const fit=(x,y)=>canOccupy({x,y,...PLAYER_SIZE},[...solids,other])&&Math.abs(x-other.x)<=TETHER.x&&Math.abs(y-other.y)<=TETHER.y;
  let end=null;
  for(let n=0;n<queue.length;n++){const [x,y]=queue[n];if(Math.hypot(x-goal.x,y-goal.y)<=radius){end=x+','+y;break;}for(const [a,b] of [[x+10,y],[x-10,y],[x,y+10],[x,y-10]]){const key=a+','+b;if(parents.has(key)||!fit(a,b)||!fit((x+a)/2,(y+b)/2))continue;parents.set(key,x+','+y);queue.push([a,b]);}}
  assert(end,'unreachable '+i+' '+JSON.stringify(goal));const steps=[];for(let k=end;parents.get(k)!==null;k=parents.get(k))steps.unshift(k.split(',').map(Number));
  for(const [x,y]of steps){const dx=x-body.x,dy=y-body.y,dist=Math.abs(dx)>Math.abs(dy)?dx:dy,key=keys[i][Math.abs(dx)>Math.abs(dy)?dist>0?1:0:dist>0?3:2];input.onDown(event(key));let remaining=Math.abs(dist)/EXPLORATION.speed;while(remaining>1e-8){const dt=Math.min(.04,remaining);world.beginFrame(players);movePlayers(players,input.poll().players,dt,world.solids(),TETHER);remaining-=dt;frames++;}input.onUp(event(key));assert(Math.hypot(x-body.x,y-body.y)<.1,'movement blocked before path step');}
 }
 if(existing===attic){
  for(const i of [0,1]){
   walk(i,{x:500,y:445},18);assert(Math.hypot(players[i].x-500,players[i].y-420)<45);
   for(const w of WEIGHTS){walk(i,{x:w.x,y:475},18);assert(Math.hypot(players[i].x-w.x,players[i].y-490)<45);}
   walk(i,ANCHORS.left);walk(i,ANCHORS.right);walk(i,ANCHORS.rain);
   walk(i,{x:i?1000:900,y:460});
  }
  walk(0,ANCHORS.left);walk(1,ANCHORS.right);walk(0,{x:600,y:445});walk(1,ANCHORS.left);walk(0,ANCHORS.right);
 }
 const exit=def.portals[0],offset=Math.min(45,exit.w/2-12);
 walk(0,{x:exit.x-offset,y:exit.y});walk(1,{x:exit.x+offset,y:exit.y});
 const transitions=new TransitionSystem(def.portals);
 assert(!transitions.request(exit.id,[players[0]]));
 assert.equal(transitions.request(exit.id,players).target,'moss-ground');
 input.destroy();assert(players.every(p=>canOccupy(p,world.solids())));
}
console.log('PASS W1.2D: eight isolated destinations, static states, paired keyboard paths and return portal · '+frames+' movement frames');
