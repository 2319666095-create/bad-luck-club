import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {mossFloors} from '../src/world/MossBurrow.js';
import {buildRuntimeGeometry} from '../src/world/geometry.js';
import {usesAtticArt,preloadMossAttic,drawMossAttic,ATTIC_ART_KEY,APPROVED_ART,APPROVED_ATTIC_ANCHORS} from '../src/world/MossAtticArt.js';
import {GameState} from '../src/state/GameState.js';
import {WorldObjects} from '../src/systems/WorldObjects.js';
import {InputManager} from '../src/input/InputManager.js';
import {movePlayers} from '../src/systems/MovementController.js';
import {PLAYER_SIZE,TETHER,canOccupy,moveBody} from '../src/systems/physics.js';
import {TransitionSystem} from '../src/systems/TransitionSystem.js';
import {EXPLORATION} from '../src/systems/ExplorationConfig.js';
import {saveLocal,loadLocal} from '../src/state/LocalSave.js';
const [ground,attic,basement]=mossFloors(),geo=buildRuntimeGeometry(attic,null);
const baseline=JSON.parse(fs.readFileSync(new URL('./fixtures/moss-attic-w12d6-baseline.json',import.meta.url)));
assert.deepEqual(attic.entries,baseline.runtime.attic.entries,'original spawn positions retained');
assert.deepEqual(attic.portals,baseline.runtime.attic.portals,'original scene connection and entry retained');
assert.equal(geo.width,1280);assert.equal(geo.height,1040);
assert(!geo.solids.some(s=>s.id==='attic-equipment'&&s.x===460&&s.y===650),'old invisible shelf collision removed');
assert(geo.solids.some(s=>s.id==='attic-equipment'&&Math.abs(s.x-101.34)<1),'shelf follows approved art');
assert.equal(APPROVED_ART.reconstructionMaxChannelDifference,0);
assert.equal(usesAtticArt(attic),true);
for(const def of [ground,basement,{...attic,mossArtPreview:true}]){
 assert.equal(usesAtticArt(def),false);
 assert.equal(drawMossAttic({def}),false);
 preloadMossAttic({def});
}
const loads=[],scene={def:attic,textures:{exists:()=>false},load:{image:(key,url)=>loads.push({key,url})}};
preloadMossAttic(scene);
assert.equal(loads.filter(l=>l.key===ATTIC_ART_KEY).length,1);
for(const p of APPROVED_ART.pieces)assert(loads.some(l=>l.key===ATTIC_ART_KEY+'-'+p.name),'exact extracted layer loaded: '+p.name);
assert.throws(()=>drawMossAttic({def:attic,textures:{get:()=>({getSourceImage:()=>({width:1280,height:1040})})}}),/master dimensions/);
const bytes=fs.readFileSync(new URL('../assets/environments/moss-attic-final/approved-master.webp',import.meta.url));
assert.equal(createHash('sha256').update(bytes).digest('hex'),APPROVED_ART.sourceSha256);
assert.equal(bytes.length,236102);
assert.equal(APPROVED_ART.scale,1280/1402);assert.equal(APPROVED_ART.width,1402);assert.equal(APPROVED_ART.height,1122);
const keys=[['KeyA','KeyD','KeyW','KeyS'],['ArrowLeft','ArrowRight','ArrowUp','ArrowDown']],event=code=>({code,preventDefault(){}});
const reserved=[APPROVED_ATTIC_ANCHORS.left,APPROVED_ATTIC_ANCHORS.right,APPROVED_ATTIC_ANCHORS.stabilizer,...APPROVED_ATTIC_ANCHORS.weights.map(p=>({...p,y:p.y+45}))];
// Both birds stop on every side of every weight, including a long movement step.
const weightSolids=geo.solids.filter(s=>s.id?.startsWith('approved-weight-'));
assert.equal(weightSolids.length,4);
for(const index of [0,1])for(const solid of weightSolids){
 assert(!canOccupy({...solid,...PLAYER_SIZE},geo.solids));
 for(const [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0]]){
  const body={index,...PLAYER_SIZE,x:solid.x-dx*100,y:solid.y-dy*100};
  moveBody(body,dx*200,dy*200,[solid]);
  assert(canOccupy(body,[solid]));
  assert((solid.x-body.x)*dx+(solid.y-body.y)*dy>0,'cannot cross weight '+solid.id);
 }
}
let frames=0;
for(const order of [[0,1],[1,0]]){
 const state=new GameState(),world=new WorldObjects(attic,state,geo,[]),input=new InputManager(null,()=>[]);
 const players=attic.entries.lift.map((p,index)=>({...p,...PLAYER_SIZE,index}));
 const tick=dt=>{world.beginFrame(players);movePlayers(players,input.poll().players,dt,world.solids(),TETHER);frames++;};
 function walk(i,target){
  const body=players[i],other=players[1-i],solids=[...world.solids(),other],start=[Math.round(body.x),Math.round(body.y)],queue=[start],parents=new Map([[start.join(','),null]]);let end;
  for(let n=0;n<queue.length;n++){
   const [x,y]=queue[n];if(Math.hypot(x-target.x,y-target.y)<=15){end=x+','+y;break;}
   for(const [a,b]of [[x+10,y],[x-10,y],[x,y+10],[x,y-10]]){const key=a+','+b;if(parents.has(key)||!canOccupy({x:a,y:b,...PLAYER_SIZE},solids)||!canOccupy({x:(x+a)/2,y:(y+b)/2,...PLAYER_SIZE},solids))continue;parents.set(key,x+','+y);queue.push([a,b]);}
   assert(n<35000,'route search capped');
  }
  assert(end,'reachable original reserved point '+JSON.stringify(target));
  const steps=[];for(let k=end;parents.get(k)!==null;k=parents.get(k))steps.unshift(k.split(',').map(Number));
  for(const [x,y]of steps){const dx=x-body.x,dy=y-body.y,vertical=Math.abs(dy)>Math.abs(dx),dist=vertical?dy:dx,key=keys[i][vertical?(dist>0?3:2):(dist>0?1:0)];input.onDown(event(key));let seconds=Math.abs(dist)/EXPLORATION.speed;while(seconds>1e-8){const dt=Math.min(.04,seconds);tick(dt);seconds-=dt;}input.onUp(event(key));assert(Math.hypot(x-body.x,y-body.y)<.15);}
 }
 for(const i of order){for(const point of reserved)walk(i,point);walk(i,{x:560+i*70,y:640});}
 // Exact original lift trigger and original ground return destination, both role orders.
 walk(order[0],{x:945,y:365});walk(order[1],{x:1010,y:365});
 const transition=new TransitionSystem(attic.portals);
 assert(!transition.request('lift-down',[players[0]]));
 assert.deepEqual(transition.request('lift-down',players),attic.portals[0]);
 assert(players.every(p=>canOccupy(p,world.solids())));
 const storage={value:null,getItem(){return this.value},setItem(k,v){this.value=v}};
 state.checkpoint={scene:attic.id,entry:'lift',positions:players.map(({x,y})=>({x,y}))};
 assert(saveLocal(state,storage));const restored=new GameState();assert(loadLocal(restored,storage));assert.equal(restored.checkpoint.scene,'moss-attic');
 assert(restored.checkpoint.positions.every(p=>canOccupy({...p,...PLAYER_SIZE},geo.solids)));
 assert.equal(state.quests.get('moss_broken_lift').status,'not_discovered','art test creates no quest progress');
 input.destroy();
}
console.log('PASS W1.2D.7: exact approved source/hash, uniform scale, old spawn/portal/save retained, newly registered furniture, both birds/role orders reach all new anchors and original paired return; '+frames+' real input/movement frames');
