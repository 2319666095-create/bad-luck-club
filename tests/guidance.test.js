import test from 'node:test';
import assert from 'node:assert/strict';
import { InputManager } from '../src/input/InputManager.js';
import { GameState } from '../src/state/GameState.js';
import { WorldObjects } from '../src/systems/WorldObjects.js';
import { woodlandForReview, REGISTRATION } from '../src/world/Chapter2A.js';
import { buildGeometry } from '../src/world/geometry.js';
import { previewArrival, ONBOARDING } from '../src/systems/Onboarding.js';
const player=(index,x=2800,y=4300)=>({index,x,y,w:30,h:27,facing:{x:0,y:-1}});
test('new keyboard actions are independent, edge-triggered and modifier shortcuts suppressed in game',()=>{
 const input=new InputManager(null);let prevented=0;
 for(const code of ['KeyQ','KeyR','ShiftRight','ControlRight'])input.onDown({code,target:{id:'game'},preventDefault(){prevented++;}});
 const f=input.poll([]);assert(f.players.every(p=>p.peck&&p.special));assert.equal(prevented,2);assert(input.poll([]).players.every(p=>!p.peck&&!p.special));
 input.onDown({code:'KeyW',ctrlKey:true,target:{id:'game'},preventDefault(){prevented++;}});assert.equal(prevented,3);assert.equal(input.poll([]).players[0].y,-1);
});
test('mushroom and gate offer explicit preview without changing inventory, quests or gate state',()=>{
 const def=woodlandForReview(),state=new GameState(),world=new WorldObjects(def,state,buildGeometry(def),[]),birds=[player(0),player(1,2840,4300)];world.beginFrame(birds);
 const before=JSON.stringify(state);const result=world.act(birds[0]);assert.equal(result.targetId,'mushroom');assert(result.preview);assert.match(result.feedback,/actual.*victory/);
 birds[0].y=4130;const gate=world.act(birds[0]);assert.equal(gate.targetId,'mushroom-barrier');assert(gate.preview);assert.equal(JSON.stringify(state),before);
 const arrivals=previewArrival(def,birds);assert.deepEqual(arrivals,def.entries.start);assert.equal(JSON.stringify(state),before);assert(def.objects.some(o=>o.id==='mushroom-barrier'&&o.solid));
});
test('review ability attempts never alter state or award victory, including preview arrivals',()=>{
 for(const def of [REGISTRATION,woodlandForReview(),woodlandForReview(true)]){
 const state=new GameState(),world=new WorldObjects(def,state,buildGeometry(def),[]);const before=JSON.stringify(state);
 for(const i of [0,1])for(const action of ['peck','special']){const result=world.act(player(i),action);assert(!result.success);assert.match(result.feedback,/locked/);if(action==='special')assert.match(result.feedback,i?/Wind/:/Fire/);}
 assert.equal(JSON.stringify(state),before);
 }
 assert(ONBOARDING.some(s=>s.id==='tutorial-victory'&&s.status==='pending'));
});
test('empty interaction explains how to find an action',()=>{const def=REGISTRATION,world=new WorldObjects(def,new GameState(),buildGeometry(def),[]);assert.match(world.act(player(0,960,1440)).feedback,/Nothing in reach/);});

import { route } from './helpers/navigation.js';
test('both preview arrivals reach main loop and return marker while normal gate remains blocked',()=>{
 const def=woodlandForReview(),geometry=buildGeometry(def),world=new WorldObjects(def,new GameState(),geometry,[]),solids=world.solids();
 for(const start of def.entries.start){assert(route(start,{x:2800,y:3960},solids,geometry));assert(route(start,{x:1920,y:2320},solids,geometry));}
 assert.equal(route(def.entries.entrance[0],def.entries.start[0],solids,geometry),null);
});
