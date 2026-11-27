import test from 'node:test';
import assert from 'node:assert/strict';
import { MAPS, MAIN_ROUTE, TILE } from '../src/world/maps.js';
import { buildGeometry } from '../src/world/geometry.js';
import { PLAYER_SIZE, moveBody, canOccupy, overlaps } from '../src/systems/physics.js';
import { CooperativeGate } from '../src/systems/CooperativeGate.js';
import { TransitionSystem } from '../src/systems/TransitionSystem.js';
import { GameState } from '../src/state/GameState.js';
const bird=p=>({...p,...PLAYER_SIZE,vx:0,vy:0,distance:0,interactions:0,facing:{x:0,y:-1}});
// Navigate using the same collision function as runtime, at half-tile intervals.
import { route } from './helpers/navigation.js';

for(const def of Object.values(MAPS)){
 test(`${def.id}: arrivals are free, separate, and outside automatic portals`,()=>{
  const world=buildGeometry(def),solids=[...world.solids,...(def.crates??[]),...(def.puzzle?[def.puzzle.gate]:[])];
  for(const [entry,spawns]of Object.entries(def.entries)){
   assert(!overlaps(bird(spawns[0]),bird(spawns[1])),`${entry}: birds overlap`);
   for(const p of spawns){assert(canOccupy(bird(p),solids),`${entry}: spawn in obstacle`);for(const z of def.portals)assert(!overlaps(bird(p),z),`${entry}: spawn in ${z.id}`);}
  }
 });
 test(`${def.id}: all exits and optional landmarks are reachable`,()=>{
  const world=buildGeometry(def),solids=[...world.solids,...(def.crates??[])],start=Object.values(def.entries)[0][0];
  for(const target of [...def.portals,...def.landmarks,...(def.final?[def.final]:[])])assert(route(start,target,solids,world),`Unreachable: ${target.id??target.title??'final'}`);
 });
 test(`${def.id}: transitions have reciprocal destinations and valid entry pairs`,()=>{
  for(const p of def.portals){const target=MAPS[p.target];assert(target,`Missing map ${p.target}`);assert(target.entries[p.entry],`Missing entry ${p.entry}`);assert(target.portals.some(t=>t.target===def.id),`${p.target} has no route back`);}
 });
}
for(const def of [MAPS.forest,MAPS.cave]){
 test(`${def.id}: seals reachable while locked; gate blocks progression until both birds solve it`,()=>{
  const world=buildGeometry(def),closed=[...world.solids,...def.crates,def.puzzle.gate],open=[...world.solids,...def.crates],start=Object.values(def.entries)[0][0],exit=def.portals.find(p=>p.target===(def.id==='forest'?'town':'hq'));
  for(const plate of def.puzzle.plates)assert(route(start,plate,closed,world),'Seal unreachable');
  assert.equal(route(start,exit,closed,world),null,'Closed gate can be bypassed');
  for(const p of def.puzzle.plates)assert(route(p,exit,open,world),'Exit unreachable after solving');
  const fixed=bird(def.puzzle.plates[0]);const second={x:fixed.x+80,y:fixed.y};assert(route(second,def.puzzle.plates[1],closed,world,fixed),'Second seal cannot be reached within the shared-view tether');
  const gate=new CooperativeGate(def.puzzle.plates);assert(gate.update(def.puzzle.plates.map(bird)));assert(gate.update([bird(start),bird({...start,x:start.x+80})]));
 });
}
test('transition needs both players and a short dwell; departure is emitted only once',()=>{
 const portal=MAPS.town.portals[1],system=new TransitionSystem([portal]),a=bird(portal),b=bird({x:0,y:0});
 assert.equal(system.update([a,b],1),null);assert.match(system.hint,/P2/);
 b.x=portal.x+65;b.y=portal.y;assert.equal(system.update([a,b],.2),null);assert.equal(system.update([a,b],.2),portal);assert.equal(system.update([a,b],1),null);
});
test('departure resets dwell if either bird leaves the zone',()=>{
 const portal=MAPS.forest.portals[0],system=new TransitionSystem([portal]),players=[bird(portal),bird({...portal,x:portal.x+65})];
 system.update(players,.3);players[1].x+=500;system.update(players,.1);players[1].x-=500;assert.equal(system.update(players,.2),null);assert.equal(system.update(players,.2),portal);
});
test('world graph connects all four main areas and both interiors in both directions',()=>{
 const visited=new Set(),queue=['forest'];while(queue.length){const id=queue.shift();if(visited.has(id))continue;visited.add(id);queue.push(...MAPS[id].portals.map(p=>p.target));}
 assert.deepEqual([...visited].sort(),Object.keys(MAPS).sort());for(let i=0;i<MAIN_ROUTE.length-1;i++)assert(MAPS[MAIN_ROUTE[i]].portals.some(p=>p.target===MAIN_ROUTE[i+1]));
});
test('player identity, metrics, puzzle and crate state persist across a complete route and backtracking',()=>{
 const state=new GameState();const ids=state.players.map(p=>p.id);
 for(const id of ['forest','town','branch','town','archives','town','cave','hq','cave','town','forest']){
  state.visit(id);const saved=state.area(id);if(MAPS[id].puzzle)saved.solved=true;
  saved.crates.test={x:120,y:240};state.savePlayers(state.players.map((p,i)=>({...p,distance:p.distance+100,interactions:p.interactions+i+1})));
 }
 assert.deepEqual(state.players.map(p=>p.id),ids);assert.equal(state.players[0].distance,1100);assert(state.area('forest').solved);assert(state.area('cave').solved);assert.equal(state.visited.size,6);assert.deepEqual(state.area('forest').crates.test,{x:120,y:240});
 state.reset();assert.equal(state.visited.size,0);assert.equal(state.players[0].distance,0);assert.equal(state.area('forest').solved,false);
});
export { route };
