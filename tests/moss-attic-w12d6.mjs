import assert from 'node:assert/strict';
import fs from 'node:fs';
import {mossFloors} from '../src/world/MossBurrow.js';
import {buildRuntimeGeometry} from '../src/world/geometry.js';
import {usesAtticArt,preloadMossAttic,drawMossAttic,ATTIC_ART_KEY} from '../src/world/MossAtticArt.js';
import {GameState} from '../src/state/GameState.js';
import {WorldObjects} from '../src/systems/WorldObjects.js';
import {InputManager} from '../src/input/InputManager.js';
import {movePlayers} from '../src/systems/MovementController.js';
import {PLAYER_SIZE,TETHER,canOccupy} from '../src/systems/physics.js';
import {TransitionSystem} from '../src/systems/TransitionSystem.js';
import {EXPLORATION} from '../src/systems/ExplorationConfig.js';
import {saveLocal,loadLocal} from '../src/state/LocalSave.js';
const [ground,attic,basement]=mossFloors(),geo=buildRuntimeGeometry(attic,null);
const baseline=JSON.parse(fs.readFileSync(new URL('./fixtures/moss-attic-w12d6-baseline.json',import.meta.url)));
assert.deepEqual({attic,solids:geo.solids,width:geo.width,height:geo.height},baseline.runtime,'all original attic geometry, props, entries and portals unchanged');
assert.equal(usesAtticArt(attic),true);
for(const def of [ground,basement,{...attic,mossArtPreview:true}]){
 assert.equal(usesAtticArt(def),false);
 assert.equal(drawMossAttic({def}),false);
 preloadMossAttic({def});
}
const loads=[],scene={def:attic,textures:{exists:()=>false},load:{image:(key,url)=>loads.push({key,url})}};
preloadMossAttic(scene);
assert.equal(loads.filter(l=>l.key===ATTIC_ART_KEY).length,1);
for(const key of ['moss_balance_base','moss_balance_beam','moss_balance_pan_left','moss_balance_pan_right','moss_weight_2','moss_weight_3','moss_weight_5','moss_weight_6','moss_stabilizer_bar','moss_linkage_locked','moss_linkage_released'])assert(loads.some(l=>l.key===key),'independent part preloaded: '+key);
assert.throws(()=>drawMossAttic({def:attic,textures:{get:()=>({getSourceImage:()=>({width:1280,height:1040})})}}),/2560 x 2080/);
const bytes=fs.readFileSync(new URL('../assets/environments/moss_attic_background.jpg',import.meta.url));
let dimensions;
for(let offset=2;offset<bytes.length;){assert.equal(bytes[offset],255);const marker=bytes[offset+1],size=bytes.readUInt16BE(offset+2);if([0xc0,0xc1,0xc2].includes(marker)){dimensions={width:bytes.readUInt16BE(offset+7),height:bytes.readUInt16BE(offset+5)};break;}offset+=2+size;}
assert.deepEqual(dimensions,{width:2560,height:2080});
const keys=[['KeyA','KeyD','KeyW','KeyS'],['ArrowLeft','ArrowRight','ArrowUp','ArrowDown']],event=code=>({code,preventDefault(){}});
const reserved=[{x:500,y:420},{x:600,y:400},{x:800,y:400},{x:700,y:400},{x:530,y:490},{x:610,y:490},{x:690,y:490},{x:770,y:490}];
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
 for(const i of order){for(const point of reserved)walk(i,point);walk(i,{x:400+i*60,y:450});}
 // Exact original lift trigger and original ground return destination, both role orders.
 walk(order[0],{x:895,y:340});walk(order[1],{x:985,y:340});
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
console.log('PASS W1.2D.6: original official attic geometry and save preserved; independent assets; 2560x2080 shell; both birds/role orders access all reserved stations and paired return; '+frames+' real input/movement frames');
