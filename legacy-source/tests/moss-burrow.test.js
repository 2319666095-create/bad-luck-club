import test from 'node:test';
import assert from 'node:assert/strict';
import {mossFloors,connectMoss} from '../src/world/MossBurrow.js';
import {woodlandForReview} from '../src/world/Chapter2A.js';
import {buildGeometry} from '../src/world/geometry.js';
import {PLAYER_SIZE,canOccupy,moveBody,overlaps} from '../src/systems/physics.js';
import {TransitionSystem} from '../src/systems/TransitionSystem.js';
import {WorldObjects} from '../src/systems/WorldObjects.js';
import {GameState} from '../src/state/GameState.js';
import {DialogueSession} from '../src/systems/DialogueSession.js';
import {loadLocal,saveLocal} from '../src/state/LocalSave.js';
import {startSession,TEST_DESTINATIONS} from '../src/startup/StartupSession.js';
import {DEV_SAVE,NORMAL_SAVE,SaveRouting} from '../src/state/SaveRouting.js';
import {route} from './helpers/navigation.js';
const defs=[connectMoss(woodlandForReview(false)),...mossFloors(true)];
const body=p=>({...p,...PLAYER_SIZE});
const portalPair=portal=>{
 const offset=Math.min(45,portal.w/2-12);
 return [-offset,offset].map(dx=>body({x:portal.x+dx,y:portal.y}));
};
for(const def of defs)test(`${def.id}: safe separate arrivals and reachable paired portals`,()=>{
 const g=buildGeometry(def);
 for(const entry of Object.values(def.entries)){
  assert(!overlaps(body(entry[0]),body(entry[1])));
  for(const p of entry){assert(canOccupy(body(p),g.solids),`${def.id} spawn ${JSON.stringify(p)}`);for(const portal of def.portals)assert(!overlaps(body(p),portal));}
 }
 const start=def.id==='woodland'?def.entries.start[0]:Object.values(def.entries)[0][0];
 for(const p of def.portals.filter(p=>p.interactive))for(const player of portalPair(p)){assert(canOccupy(player,g.solids),p.id);assert(route(start,player,g.solids,g),p.id);}
 for(const p of def.portals){const target=defs.find(d=>d.id===p.target);if(target)assert(target.entries[p.entry]);}
});
test('each interior furniture item has a reachable inspection point',()=>{
 for(const def of mossFloors(true)){const g=buildGeometry(def);for(const prop of def.props){assert(route(Object.values(def.entries)[0][0],{x:prop.x,y:prop.y+prop.h/2+45},g.solids,g),prop.id);}}
});
test('cooperative interactive transitions require both birds and one deliberate interaction, lock after success',()=>{
 for(const def of defs)for(const portal of def.portals.filter(p=>p.interactive)){
  const system=new TransitionSystem(def.portals),players=portalPair(portal);
  players[1].y+=220;
  assert.equal(system.request(portal.id,players),null);assert.match(system.hint,/BOTH/);
  players[1].y=portal.y;for(let i=0;i<60;i++)assert.equal(system.update(players,1/60),null);
  assert.equal(system.request(portal.id,players),portal);assert.equal(system.request(portal.id,players),null);assert.equal(system.update(players,1),null);
 }
});
test('actual interaction registry returns travel intent for either player; inspection grants nothing',()=>{
 const state=new GameState();for(const def of defs){const g=buildGeometry(def),world=new WorldObjects(def,state,g,[]);
  for(const portal of def.portals.filter(p=>p.interactive)){const players=portalPair(portal);world.beginFrame(players);for(const p of players)assert.equal(world.act(p).travel,portal.id);}
 }
 assert.equal(state.completed,false);assert.equal(state.visited.size,0);
});
test('normal basement stays locked, explicit developer bypass is isolated and return always exists',()=>{
 const normal=mossFloors(),dev=mossFloors(true);assert(!normal[0].portals.some(p=>p.target==='moss-basement'));assert(dev[0].portals.some(p=>p.target==='moss-basement'&&p.developerOnly));assert(normal[0].props.some(p=>p.id==='basement-hatch'&&p.message.includes('Closed')));assert.equal(dev[2].portals[0].target,'moss-ground');
});
test('revisits preserve unrelated forest state and register objects once per scene instance',()=>{
 const state=new GameState();state.object('woodland','sentinel').retained=true;state.visit('woodland');const ground=mossFloors()[0];
 for(let i=0;i<3;i++){state.visit(ground.id);const world=new WorldObjects(ground,state,buildGeometry(ground),[]);assert.equal(new Set(world.registry.objects.map(o=>o.id)).size,world.registry.objects.length);state.visit('woodland');}
 assert(state.visited.has('moss-ground'));assert(state.object('woodland','sentinel').retained);assert(!state.completed);
 const original=woodlandForReview(false),connected=connectMoss(original);assert.deepEqual(original.clearings,connected.clearings);assert.deepEqual(original.trails,connected.trails);assert(original.props.find(p=>p.id==='moss-door').message.includes('reserved'));assert(connected.objects.some(o=>o.id==='mushroom-barrier'));
});

test('forest → ground → attic → ground → developer basement → ground → forest preserves session state',()=>{
 const maps=Object.fromEntries(defs.map(d=>[d.id,d])),state=new GameState();state.object('woodland','existing-progress').value=42;
 let current=maps.woodland;
 for(const id of ['moss-entry','lift-up','lift-down','basement-preview','basement-return','moss-exit']){
  const portal=current.portals.find(p=>p.id===id),players=portalPair(portal);
  const world=new WorldObjects(current,state,buildGeometry(current),[]);world.beginFrame(players);
  const intent=world.act(players[0]).travel,transition=new TransitionSystem(current.portals).request(intent,players);assert(transition);
  state.savePlayers(players);current=maps[transition.target];state.visit(current.id);
  const arrivals=current.entries[transition.entry];assert.equal(arrivals.length,2);for(const arrival of arrivals)assert(canOccupy(body(arrival),buildGeometry(current).solids));
 }
 assert.equal(current.id,'woodland');assert.equal(state.object('woodland','existing-progress').value,42);assert(state.visited.has('moss-ground'));assert(!state.completed);
});
test('an incomplete party never satisfies interactive entry',()=>{
 const def=mossFloors()[0],system=new TransitionSystem(def.portals);assert.equal(system.request('lift-up',[]),null);assert.equal(system.request('lift-up',[body({x:940,y:340})]),null);
});

test('Basement documents are optional, cancellable, and independently saved after completion',()=>{
 const basement=mossFloors()[2],geometry=buildGeometry(basement);
 const documents=basement.props.filter(prop=>prop.dialogue);
 assert.deepEqual(documents.map(p=>p.label),['Trial Pass','Old Records','Survival Rules']);
 const state=new GameState();
 state.area('moss-attic').balance={completed:true};
 state.area('moss-ground').basementUnlocked=true;
 const progression=structuredClone({attic:state.areas['moss-attic'],ground:state.areas['moss-ground'],quests:state.quests.records,items:state.inventory.counts});
 const storage=new Map();
 const adapter={getItem:key=>storage.get(key),setItem:(key,value)=>storage.set(key,value)};
 assert(saveLocal(state,adapter)); // Existing v1 saves have no investigation fields.
 const normalSave=storage.get(NORMAL_SAVE);
 const destination=TEST_DESTINATIONS.find(row=>row[1]===basement.id);
 const session=new DialogueSession();
 const inspect=(current,prop)=>{
  const player=body({x:prop.x,y:prop.y+50});
  assert(canOccupy(player,geometry.solids));
  const world=new WorldObjects(basement,current,geometry,[]);
  assert.equal(world.registry.objects.filter(object=>object.id===prop.id).length,1);
  world.beginFrame([player]);
  const result=world.act(player);
  assert.equal(result.targetId,prop.id);
  return result;
 };
 const finish=(result,owner)=>{
  assert(session.open(result.dialogue,owner));
  while(session.active)assert(session.advance(1-owner));
 };
 const devRouting=new SaveRouting(()=>adapter);
 devRouting.select('developer');
 for(const count of [0,1,3]){
  const current=new GameState();
  assert(loadLocal(current,adapter));
  const first=inspect(current,documents[0]);
  assert(session.open(first.dialogue,0));
  assert(session.cancel(0));
  assert(inspect(current,documents[0]).dialogue);
  for(const [i,prop] of documents.slice(0,count).entries())finish(inspect(current,prop),i%2);
  assert(saveLocal(current,devRouting));
  assert(storage.has(DEV_SAVE));
  const reloaded=new GameState();
  startSession(reloaded,'developer',{storage:adapter,destination});
  for(const [i,prop] of documents.entries()){
   const result=inspect(reloaded,prop);
   if(i<count){assert.equal(result.feedback,`${prop.label}: ${prop.message}`);assert.equal(result.dialogue,undefined);}
   else assert.equal(result.dialogue.name,prop.label);
  }
  const exit=basement.portals[0],players=portalPair(exit);
  const world=new WorldObjects(basement,reloaded,geometry,[]);
  world.beginFrame(players);
  assert.equal(new TransitionSystem(basement.portals).request(world.act(players[0]).travel,players),exit);
  assert.deepEqual({attic:reloaded.areas['moss-attic'],ground:reloaded.areas['moss-ground'],quests:reloaded.quests.records,items:reloaded.inventory.counts},progression);
  assert.equal(reloaded.completed,false);
  assert.equal(storage.get(NORMAL_SAVE),normalSave);
 }
});

test('Basement side paths stop at the painted floor edge',()=>{
 const basement=mossFloors()[2],geometry=buildGeometry(basement);
 assert(!canOccupy(body({x:650,y:550}),geometry.solids));
 for(const x of [204,1090]){
  const bird=body({x,y:715});
  assert(canOccupy(bird,geometry.solids));
  for(let step=0;step<40;step++)moveBody(bird,0,-5,geometry.solids);
  assert(bird.y<715,'The side aisle is walkable');
  assert(bird.y-bird.h/2>=640,'The bird cannot enter the painted backdrop');
 }
});
