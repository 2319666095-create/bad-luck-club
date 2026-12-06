import assert from 'node:assert/strict';
import fs from 'node:fs';
import {GameState} from '../src/state/GameState.js';
import {MossRepair,MOSS_PARTS,REPAIR_STATIONS} from '../src/systems/MossRepair.js';
import {MossIntroduction} from '../src/systems/MossIntroduction.js';
import {mossFloors} from '../src/world/MossBurrow.js';
import {createWoodland} from '../src/world/PlayableWorld.js';
import {buildRuntimeGeometry} from '../src/world/geometry.js';
import {WorldObjects} from '../src/systems/WorldObjects.js';
import {TransitionSystem} from '../src/systems/TransitionSystem.js';
import {InputManager} from '../src/input/InputManager.js';
import {movePlayers} from '../src/systems/MovementController.js';
import {PLAYER_SIZE,TETHER,canOccupy} from '../src/systems/physics.js';
import {EXPLORATION} from '../src/systems/ExplorationConfig.js';
import {saveLocal,loadLocal} from '../src/state/LocalSave.js';
const [ground,attic,basement]=mossFloors(),geo=buildRuntimeGeometry(ground,null);
assert.equal(geo.width,1280);assert.equal(geo.height,1040);assert(ground.mossGroundArt);
assert(!ground.portals.some(p=>p.target==='moss-basement'));assert.equal(attic.portals[0].target,'moss-ground');assert.equal(basement.portals[0].target,'moss-ground');
assert.deepEqual(ground.floorBounds,{left:70,right:1210,top:295,bottom:920});
for(const pair of Object.values(ground.entries)){assert(pair.every(p=>canOccupy({...p,...PLAYER_SIZE},geo.solids)));}
const woodland=createWoodland(),outGeo=buildRuntimeGeometry(woodland,JSON.parse(fs.readFileSync(new URL('../levels/chapter/woodland.tmj',import.meta.url))));
const keys=[['KeyA','KeyD','KeyW','KeyS'],['ArrowLeft','ArrowRight','ArrowUp','ArrowDown']],event=code=>({code,preventDefault(){}});
let frames=0;
// The painted rear tabletop used to be walkable above the narrow desk collider.
// Drive each real input binding into the desk from its three exposed edges.
for(const index of [0,1])for(const probe of [
 {x:810,y:580,key:1,axis:'x',limit:845,sign:1},
 {x:810,y:620,key:1,axis:'x',limit:845,sign:1},
 {x:810,y:690,key:1,axis:'x',limit:845,sign:1},
 {x:920,y:510,key:3,axis:'y',limit:536.5,sign:1},
 {x:1030,y:510,key:3,axis:'y',limit:536.5,sign:1},
 {x:1160,y:510,key:3,axis:'y',limit:536.5,sign:1},
 {x:920,y:800,key:2,axis:'y',limit:743.5,sign:-1}
]){
 const state=new GameState(),world=new WorldObjects(ground,state,geo,[]),input=new InputManager(null,()=>[]);
 const players=[0,1].map(i=>({index:i,...PLAYER_SIZE,...(i===index?{x:probe.x,y:probe.y}:{x:700,y:800})}));
 assert(canOccupy(players[index],world.solids()));
 const key=keys[index][probe.key];input.onDown(event(key));
 for(let n=0;n<100;n++){world.beginFrame(players);movePlayers(players,input.poll().players,.04,world.solids(),TETHER);frames++;}
 input.onUp(event(key));input.destroy();
 assert(probe.sign*(players[index][probe.axis]-probe.limit)<=.01,'bird '+index+' entered painted desk from '+key);
 assert(canOccupy(players[index],world.solids()));
}
for(const y of [550,580,620,660,710])assert(!canOccupy({x:1030,y,...PLAYER_SIZE},geo.solids),'painted tabletop is solid');
for(const y of [520,580,640,700,780,815])assert(canOccupy({x:810,y,...PLAYER_SIZE},geo.solids),'west desk aisle remains open');
function session(def,state,geometry,entry){
 const world=new WorldObjects(def,state,geometry,[]),players=def.entries[entry].map((p,index)=>({...p,...PLAYER_SIZE,index})),input=new InputManager(null,()=>[]);
 const tick=dt=>{const frame=input.poll();world.beginFrame(players);movePlayers(players,frame.players,dt,world.solids(),TETHER);frames++;return frame.players;};
 const walk=(i,predicate)=>{
  const body=players[i],other=players[1-i],solids=world.solids(),start=[Math.round(body.x),Math.round(body.y)],queue=[start],parents=new Map([[start.join(','),null]]);
  const fit=(x,y)=>canOccupy({x,y,...PLAYER_SIZE},[...solids,other])&&Math.abs(x-other.x)<=TETHER.x&&Math.abs(y-other.y)<=TETHER.y;let end=null;
  for(let n=0;n<queue.length;n++){const [x,y]=queue[n];if(predicate({...body,x,y})){end=x+','+y;break;}for(const [a,b] of [[x+10,y],[x-10,y],[x,y+10],[x,y-10]]){const k=a+','+b;if(parents.has(k)||!fit(a,b)||!fit((x+a)/2,(y+b)/2))continue;parents.set(k,x+','+y);queue.push([a,b]);}assert(n<35000,'route search capped');}
  assert(end,'required point unreachable: '+i);const steps=[];for(let k=end;parents.get(k)!==null;k=parents.get(k))steps.unshift(k.split(',').map(Number));
  for(const [x,y]of steps){const dx=x-body.x,dy=y-body.y,dist=Math.abs(dx)>Math.abs(dy)?dx:dy,key=keys[i][Math.abs(dx)>Math.abs(dy)?dist>0?1:0:dist>0?3:2];input.onDown(event(key));let rem=Math.abs(dist)/EXPLORATION.speed;while(rem>1e-8){const dt=Math.min(.04,rem);tick(dt);rem-=dt;}input.onUp(event(key));assert(Math.hypot(x-body.x,y-body.y)<.15);}
 };
 const point=(i,x,y,r=15)=>walk(i,p=>Math.hypot(p.x-x,p.y-y)<=r);
 const target=(i,id)=>walk(i,p=>world.target(p)?.id===id);
 return {world,players,input,tick,point,target};
}
for(const reverse of [false,true]){
 const state=new GameState(),a=reverse?1:0,b=1-a;
 new MossIntroduction(state).offerHelp();
 const outside=session(woodland,state,outGeo,'moss');outside.target(a,'moss-wrench-pickup');outside.world.beginFrame(outside.players);assert(outside.world.act(outside.players[a],'interact').success);assert(state.inventory.has('rusty_wrench'));outside.input.destroy();
 const g=session(ground,state,geo,'forest'),r=new MossRepair(state);
 assert(!r.data.repaired);assert.equal(r.missing().length,3);assert(!r.tick(g.players,[{interactHeld:true},{interactHeld:true}],.04));
 // Both birds independently reach both pickup points before any collection.
 for(const i of [a,b])for(const id of ['moss-rope-pickup','moss-peg-pickup'])g.target(i,id);
 for(const [i,id] of [[a,'moss-rope-pickup'],[b,'moss-peg-pickup']]){g.target(i,id);g.world.beginFrame(g.players);assert(g.world.act(g.players[i],'interact').success);}
 // Motor and locked hatch are reachable from both sides using the real registry and collision array.
 for(const i of [a,b]){g.target(i,'lift-motor');g.target(i,'basement-hatch');}
 for(const id of MOSS_PARTS){assert(r.install(id));assert(!r.install(id));}assert.equal(r.missing().length,0);
 g.point(a,REPAIR_STATIONS[0].x,REPAIR_STATIONS[0].y);g.point(b,REPAIR_STATIONS[1].x,REPAIR_STATIONS[1].y);
 g.input.onDown(event(a?'Enter':'KeyE'));for(let n=0;n<50;n++)assert(!r.tick(g.players,g.tick(.04),.04));assert.equal(r.data.hold,0);
 g.input.onDown(event(b?'Enter':'KeyE'));let successes=0;for(let n=0;n<40;n++)if(r.tick(g.players,g.tick(.04),.04))successes++;assert.equal(successes,1);assert(r.data.repaired);g.input.onUp(event('KeyE'));g.input.onUp(event('Enter'));
 assert.equal(state.quests.get('moss_broken_lift').status,'completed');
 g.point(a,945,365);g.point(b,1035,365);const transition=new TransitionSystem(ground.portals);
 assert(!transition.request('lift-up',[g.players[a]]));assert.equal(transition.request('lift-up',g.players).target,'moss-attic');
 g.point(a,595,885);g.point(b,685,885);assert.equal(new TransitionSystem(ground.portals).request('moss-exit',g.players).target,'woodland');
 assert(g.players.every(p=>canOccupy(p,g.world.solids())));g.input.destroy();
 const memory={value:null,getItem(){return this.value},setItem(k,v){this.value=v}};assert(saveLocal(state,memory));const restored=new GameState();assert(loadLocal(restored,memory));assert(restored.moss.repaired);assert.deepEqual(restored.moss.installed,r.data.installed);
}
console.log('PASS W1.2D.3: original Moss help/three pickups, both role orders, motor/hatch, 1.5s dual hold, paired entrances, saved repair; '+frames+' actual input/movement frames');
