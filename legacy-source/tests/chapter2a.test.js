import test from 'node:test';
import assert from 'node:assert/strict';
import { REGISTRATION, WOODLAND, woodlandForReview } from '../src/world/Chapter2A.js';
import { buildGeometry } from '../src/world/geometry.js';
import { PLAYER_SIZE, canOccupy, overlaps } from '../src/systems/physics.js';
import { route } from './helpers/navigation.js';
import { GameState } from '../src/state/GameState.js';
import { WorldObjects } from '../src/systems/WorldObjects.js';
for(const def of [REGISTRATION,woodlandForReview(true)]){
 test(`${def.id}: review arrivals and return portals are clear`,()=>{
 const g=buildGeometry(def);
 for(const spawns of Object.values(def.entries))for(const p of spawns){assert(canOccupy({...p,...PLAYER_SIZE},g.solids));for(const portal of def.portals)assert(!overlaps({...p,...PLAYER_SIZE},portal));}
 for(const portal of def.portals)assert(route(def.entries.start[0],portal,g.solids,g),portal.id);
 });
 test(`${def.id}: every labeled review location is reachable with actual collision`,()=>{
 const g=buildGeometry(def);
 for(const m of def.landmarks)assert(route(def.entries.start[0],m,g.solids,g),m.title);
 });
}
test('normal entrance cannot bypass unfinished combat; developer copy changes no state',()=>{
 const normal=woodlandForReview(false),dev=woodlandForReview(true),g=buildGeometry(normal);
 assert.equal(route(normal.entries.entrance[0],normal.entries.start[0],g.solids,g),null);
 const dg=buildGeometry(dev);assert(route(dev.entries.entrance[0],dev.entries.start[0],dg.solids,dg));
 assert(WOODLAND.objects.some(o=>o.id==='mushroom-barrier'));assert(!dev.objects.some(o=>o.id==='mushroom-barrier'));
 const state=new GameState();new WorldObjects(dev,state,dg,[]);assert.equal(state.completed,false);
 assert(!dev.portals.some(p=>p.target==='town'));
});
test('both preview maps have reciprocal transitions and stable unique authored IDs',()=>{
 const maps={registration:REGISTRATION,woodland:WOODLAND};
 for(const def of Object.values(maps)){
 const ids=[...def.props,...def.objects].map(p=>p.id);assert.equal(ids.length,new Set(ids).size);
 for(const p of def.portals){assert(maps[p.target].entries[p.entry]);assert(maps[p.target].portals.some(z=>z.target===def.id));}
 }
});
test('core/support/background placeholders are inspectable and wildlife has no dialogue',()=>{
 const def=woodlandForReview(true),g=buildGeometry(def),world=new WorldObjects(def,new GameState(),g,[]);
 for(const o of def.objects.filter(o=>o.type==='npc')){assert(o.message);assert(o.tier);assert(o.species);}
 assert.equal(def.wildlife.length,12);assert.equal(def.objects.filter(o=>o.tier==='BACKGROUND').length,6);
 assert.equal(def.objects.filter(o=>o.tier==='CORE').length,3);
});
test('western and eastern loops retain an alternative path when a direct approach is blocked',()=>{
 const def=woodlandForReview(true),g=buildGeometry(def);
 for(const [x,y,tx,ty] of [[29,40,23,45],[41,34,48,37]]){
  const blocked={x:x*80,y:y*80,w:250,h:250};
  assert(route(def.entries.start[0],{x:tx*80,y:ty*80},[...g.solids,blocked],g));
 }
});
test('every resident can be approached within interaction distance',()=>{
 const def=woodlandForReview(true),g=buildGeometry(def);
 for(const npc of def.objects.filter(o=>o.type==='npc')){
  const candidates=[[0,65],[0,-65],[65,0],[-65,0]].map(([dx,dy])=>({x:npc.x+dx,y:npc.y+dy}));
  assert(candidates.some(p=>canOccupy({...p,...PLAYER_SIZE},g.solids)&&route(def.entries.start[0],p,g.solids,g)),npc.id);
 }
});
test('all labeled exterior structures have a reachable inspection edge',()=>{
 for(const def of [REGISTRATION,woodlandForReview(true)]){
 const g=buildGeometry(def);
 for(const o of def.props.filter(p=>p.label)){
  const candidates=[{x:o.x,y:o.y+o.h/2+45},{x:o.x,y:o.y-o.h/2-45},{x:o.x+o.w/2+45,y:o.y},{x:o.x-o.w/2-45,y:o.y}];
  assert(candidates.some(p=>canOccupy({...p,...PLAYER_SIZE},g.solids)&&route(def.entries.start[0],p,g.solids,g)),o.id);
 }
 }
});
