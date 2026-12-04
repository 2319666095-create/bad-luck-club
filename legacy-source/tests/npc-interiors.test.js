import test from 'node:test';
import assert from 'node:assert/strict';
import {NPC_INTERIORS,connectNpcInteriors} from '../src/world/NpcInteriors.js';
import {connectMoss,mossFloors} from '../src/world/MossBurrow.js';
import {woodlandForReview} from '../src/world/Chapter2A.js';
import {buildGeometry} from '../src/world/geometry.js';
import {PLAYER_SIZE,canOccupy,overlaps} from '../src/systems/physics.js';
import {TransitionSystem} from '../src/systems/TransitionSystem.js';
import {WorldObjects} from '../src/systems/WorldObjects.js';
import {GameState} from '../src/state/GameState.js';
import {InputManager} from '../src/input/InputManager.js';
import {route} from './helpers/navigation.js';
const bird=p=>({...p,...PLAYER_SIZE});
const baseline=connectMoss(woodlandForReview(false)),forest=connectNpcInteriors(baseline);
for(const def of NPC_INTERIORS){
 test(`${def.id}: both arrivals, exit and every inspectable object are navigable`,()=>{
  const g=buildGeometry(def),entry=def.entries.forest,portal=def.portals[0];
  assert(!overlaps(bird(entry[0]),bird(entry[1])));
  for(const p of entry){assert(canOccupy(bird(p),g.solids));assert(!overlaps(bird(p),portal));}
  for(const p of entry)for(const dx of [-45,45])assert(route(p,{x:portal.x+dx,y:portal.y},g.solids,g),`${def.id} exit`);
  for(const o of [...def.props,...def.objects]){const target={x:o.x,y:o.y+o.h/2+45};assert(route(entry[0],target,g.solids,g),o.id);}
  const world=new WorldObjects(def,new GameState(),g,[]),npc=def.objects[0],player=bird({x:npc.x,y:npc.y+55});world.beginFrame([player,bird(entry[1])]);assert.match(world.act(player).feedback,/Phase 2C/);
 });
 test(`${def.id}: forest entry and return use safe paired positions and actual interaction controls`,()=>{
  const portal=forest.portals.find(p=>p.target===def.id),g=buildGeometry(forest);
  for(const dx of [-45,45]){assert(canOccupy(bird({x:portal.x+dx,y:portal.y}),g.solids));assert(route(forest.entries.start[0],{x:portal.x+dx,y:portal.y},g.solids,g),portal.id);}
  const returning=forest.entries[def.portals[0].entry];for(const p of returning){assert(canOccupy(bird(p),g.solids));assert(!overlaps(bird(p),portal));assert(route(p,forest.entries.start[0],g.solids,g));}
  for(const location of [forest,def]){
   const p=location===forest?portal:def.portals[0],players=[bird({x:p.x-45,y:p.y}),bird({x:p.x+45,y:p.y})],state=new GameState(),world=new WorldObjects(location,state,buildGeometry(location),[]);
   world.beginFrame(players);const system=new TransitionSystem(location.portals);
   assert.equal(system.request(p.id,[players[0],bird({x:0,y:0})]),null);
   assert.equal(system.update(players,1),null);
   const input=new InputManager(null);input.pressed.add('KeyE');assert(input.poll([]).players[0].interact);
   const intent=world.act(players[0]).travel;assert.equal(system.request(intent,players),p);assert.equal(system.request(intent,players),null);
   const gamepad={index:0,id:'test',axes:[0,0],buttons:[{pressed:true}]};assert(input.poll([gamepad]).players[1].interact);assert(!input.poll([gamepad]).players[1].interact);
  }
 });
}
test('new forest connections preserve paths, Moss, existing discoveries and all landmark access',()=>{
 assert.deepEqual(forest.clearings,baseline.clearings);assert.deepEqual(forest.trails,baseline.trails);assert.deepEqual(forest.props.find(p=>p.id==='moss-door'),baseline.props.find(p=>p.id==='moss-door'));assert.deepEqual(forest.portals.find(p=>p.id==='moss-entry'),baseline.portals.find(p=>p.id==='moss-entry'));
 const g=buildGeometry(forest),oldGeometry=buildGeometry(baseline);for(const m of forest.landmarks)assert.equal(Boolean(route(forest.entries.start[0],m,g.solids,g)),Boolean(route(baseline.entries.start[0],m,oldGeometry.solids,oldGeometry)),m.title);
 const state=new GameState();state.visit('moss-ground');state.object('woodland','retained').value=42;
 for(const def of NPC_INTERIORS)for(let i=0;i<3;i++){state.visit(def.id);const world=new WorldObjects(def,state,buildGeometry(def),[]);assert.equal(new Set(world.registry.objects.map(o=>o.id)).size,world.registry.objects.length);state.visit('woodland');}
 assert(state.visited.has('moss-ground'));assert.equal(state.object('woodland','retained').value,42);assert(!state.completed);assert.equal(mossFloors().length,3);
});
