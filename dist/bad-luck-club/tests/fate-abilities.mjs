import {InputManager} from '../src/input/InputManager.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import {CardSystem} from '../src/cards/CardSystem.js';
import {CARDS,activeCardSlots,equipCard,ensureCards} from '../src/cards/CardData.js';
import {GameState} from '../src/state/GameState.js';
import {MushroomBattle} from '../src/combat/MushroomBattle.js';
import {absorbDamage} from '../src/cards/FateAbilities.js';
import {startSession,TEST_DESTINATIONS} from '../src/startup/StartupSession.js';
import {saveLocal,loadLocal} from '../src/state/LocalSave.js';
import {saveRouting,NORMAL_SAVE,DEV_SAVE} from '../src/state/SaveRouting.js';

function fixture(ids,targets=[],solids=[]){
 const state=new GameState();
 state.sharedCards=Object.fromEntries(ids.map(id=>[id,2]));
 const players=[0,1].map(()=>({x:0,y:0,w:20,h:20,facing:{x:1,y:0}}));
 const combat=new MushroomBattle(players,state.players,solids);
 const hits=[];
 const system=new CardSystem(state,players,{combat,targets:()=>targets,solids:()=>solids,now:()=>1000,hit:(target,damage,kind)=>hits.push([target.id,damage,kind])});
 ids.forEach((id,i)=>assert.ok(equipCard(state,id+':'+(i+1),i,0)));
 const copies=[0,1].map(i=>activeCardSlots(state,i)[0]);
 return {system,copies,combat,hits,state};
}

const enemy=(id,x,y=0)=>({id,x,y,hp:50,w:8,h:8,kind:'enemy'});
function tick(system,n){for(let i=0;i<n;i++)system.tick(.04);}

test('Feather Shot uses independent cooldowns and hits only the first enemy per projectile',()=>{
 const {system,copies,hits}=fixture(['feather_shot','feather_shot'],[enemy('first',70),enemy('behind',95)]);
 system.process([{cardFan:true,interact:true},{cardFan:true,interact:true}]);
 assert.deepEqual(copies.map(copy=>copy.readyAt),[2200,2200]);
 assert.equal(system.cast(0,copies[0]),false);
 assert.equal(system.cast(1,copies[0]),false);
 tick(system,25);
 assert.deepEqual(hits,[['first',5,'feather_shot'],['first',5,'feather_shot']]);
 const wall={x:50,y:0,w:3,h:30};
 const blocked=fixture(['feather_shot'],[enemy('blocked',70)],[wall]);
 assert.ok(blocked.system.cast(0,blocked.copies[0]));
 tick(blocked.system,22);
 assert.deepEqual(blocked.hits,[]);
});

test('Thorn Burst hits each enemy once and Falling Acorn hits only on landing',()=>{
 const a=enemy('a',130),b=enemy('b',171,35),out=enemy('out',275);
 const {system,copies,hits}=fixture(['thorn_burst','falling_acorn'],[a,b,a,out]);
 assert.ok(system.cast(0,copies[0]));
 assert.deepEqual(hits.map(row=>row.slice(0,2)),[['a',7],['b',7]]);
 assert.ok(system.cast(1,copies[1]));
 assert.deepEqual(copies.map(copy=>copy.readyAt),[3000,5000]);
 tick(system,14);
 assert.equal(hits.length,2);
 assert.equal(system.areas.length,1);
 tick(system,1);
 assert.deepEqual(hits.slice(2).map(row=>row.slice(0,2)),[['a',12],['b',12]]);
 tick(system,12);
 assert.equal(hits.length,4);
 assert.equal(system.effects.length,0);
});

test('guard defaults to self, can target partner, absorbs damage, replaces and expires',()=>{
 const {system,copies,combat}=fixture(['feather_guard','feather_guard']);
 assert.ok(system.cast(0,copies[0]));
 assert.deepEqual(combat.birds[0].guard,{capacity:10,until:4});
 combat.birds[0].invulnerable=0;
 assert.ok(combat.damageBird(0));
 assert.equal(combat.birds[0].hp,5);
 assert.equal(combat.birds[0].guard.capacity,9);
 system.process([{}, {cardFan:true,special:true,interact:true}]);
 assert.equal(combat.birds[0].guard.capacity,10);
 assert.equal(combat.birds[1].guard,undefined);
 assert.deepEqual(copies.map(copy=>copy.readyAt),[7000,7000]);
 assert.equal(absorbDamage(combat.birds[0],12,3.99),2);
 assert.equal(combat.birds[0].guard,undefined);
 copies[0].readyAt=0;
 assert.ok(system.cast(0,copies[0]));
 assert.equal(absorbDamage(combat.birds[0],1,4),1);
 assert.equal(combat.birds[0].guard,undefined);
});

test('remedy restores 15% maximum HP, caps healing and cannot revive',()=>{
 const {system,copies,combat}=fixture(['forest_remedy','forest_remedy']);
 combat.birds[1].hp=3;
 system.process([{cardFan:true,special:true,interact:true},{}]);
 assert.equal(combat.birds[0].hp,5);
 assert.equal(combat.birds[1].hp,3.75);
 assert.equal(copies[0].readyAt,9000);
 combat.birds[1].hp=4.75;
 assert.ok(system.cast(1,copies[1]));
 assert.equal(combat.birds[1].hp,5);
 copies[1].readyAt=0;
 combat.birds[1].hp=0;
 assert.equal(system.cast(1,copies[1]),false);
 assert.equal(combat.birds[1].hp,0);
});

for(const luck of [0,5,10,15]){
 test('Curse Reversal snapshots Bad Luck '+luck,()=>{
  const {system,copies,combat,hits}=fixture(['curse_reversal'],[enemy('target',70)]);
  combat.birds[0].misfortune=luck;
  assert.ok(system.cast(0,copies[0]));
  assert.equal(combat.birds[0].misfortune,luck);
  assert.equal(copies[0].readyAt,6000);
  combat.birds[0].misfortune=15-luck;
  tick(system,15);
  assert.deepEqual(hits,[['target',4+luck,'curse_reversal']]);
 });
}

test('lab cards stay isolated and normal saves retain legitimate cards and fractional HP',()=>{
 const values=new Map([[NORMAL_SAVE,'normal'],[DEV_SAVE,'developer']]);
 const storage={getItem:key=>values.get(key),setItem:(key,value)=>values.set(key,value)};
 const state=new GameState();
 const destination=TEST_DESTINATIONS.find(([name])=>name==='Fate Card Combat Lab');
 assert.equal(startSession(state,'developer',{storage,destination}).scene,'mushroom-battle');
 assert.equal(ensureCards(state).length,2*Object.keys(CARDS).length);
 saveLocal(state,saveRouting);
 assert.deepEqual([...values.values()],['normal','developer']);
 const normal=new GameState();
 assert.equal(ensureCards(normal).length,0);
 normal.sharedCards.forest_remedy=1;
 assert.ok(equipCard(normal,'forest_remedy:1',0,5));
 normal.players[0].hp=3.75;
 saveLocal(normal,storage);
 const restored=new GameState();
 assert.ok(loadLocal(restored,storage));
 assert.equal(restored.players[0].hp,3.75);
 assert.equal(activeCardSlots(restored,0)[5].cardId,'forest_remedy');
});

test('simulated RB, LB and A route separate gamepad casts',()=>{
 const input=new InputManager(new EventTarget(),()=>[]);
 const {system,copies,combat}=fixture(['feather_guard','forest_remedy']);
 combat.birds[1].hp=2;
 const pad=(index,pressed)=>({index,id:`Simulated ${index}`,connected:true,axes:[0,0],buttons:Array.from({length:17},(_,key)=>Number(pressed.includes(key)))});
 system.process(input.poll([pad(0,[5,4,0]),pad(1,[5,0])]).players);
 assert.equal(combat.birds[0].guard,undefined);
 assert.equal(combat.birds[1].guard.capacity,10);
 assert.equal(combat.birds[1].hp,2.75);
 assert.deepEqual(copies.map(copy=>copy.readyAt),[7000,9000]);
 input.destroy();
});
