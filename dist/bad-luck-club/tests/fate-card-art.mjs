import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {FATE_CARD_ART,FATE_CARD_SHARED_ART} from '../src/cards/CardArtwork.js';
import {CARDS,CARD_SLOTS,ensureCards,equipCard,equipped} from '../src/cards/CardData.js';
import {commitVictory} from '../src/combat/MushroomEncounter.js';
import {CardSystem} from '../src/cards/CardSystem.js';
import {GameState} from '../src/state/GameState.js';
import {loadLocal,saveLocal} from '../src/state/LocalSave.js';

test('seven artwork records resolve to transparent card PNGs and editable compositions',()=>{
 assert.equal(Object.keys(FATE_CARD_ART).length,7);
 for(const entry of Object.values(FATE_CARD_ART)){
  for(const [field,width,height] of [['full',600,900],['compact',300,420]]){
   const png=readFileSync(new URL(entry[field]));
   assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20),png[25]],[width,height,6]);
  }
  const illustration=new URL(entry.illustration).pathname.split('/').pop();
  for(const source of [entry.editableFull,entry.editableCompact]){
   const svg=readFileSync(new URL(source),'utf8');
   assert.ok(svg.includes(illustration));
   assert.match(svg,/<text[\s>]/);
  }
 }
 for(const url of Object.values(FATE_CARD_SHARED_ART))assert.ok(readFileSync(new URL(url)).length);
});

test('the Mushroom victory grants two copies once, with independent equipment and v1 save restoration',()=>{
 const state=new GameState();
 assert.deepEqual(Object.keys(CARDS).sort(),Object.keys(FATE_CARD_ART).sort());
 assert.equal(CARD_SLOTS.active,6);
 assert.equal(ensureCards(state).length,0);
 const victory={birds:[{hp:4,misfortune:1},{hp:3,misfortune:2}]};
 assert.equal(commitVictory(state,victory),true);
 assert.equal(commitVictory(state,victory),false);
 assert.deepEqual(ensureCards(state).map(c=>c.uid),['poison_mushroom:1','poison_mushroom:2']);
 assert.ok(equipCard(state,'poison_mushroom:1',0,0));
 assert.ok(equipCard(state,'poison_mushroom:2',1,0));
 const values=new Map(),storage={setItem:(key,value)=>values.set(key,value),getItem:key=>values.get(key)};
 assert.ok(saveLocal(state,storage));
 const restored=new GameState();
 assert.ok(loadLocal(restored,storage));
 assert.deepEqual([equipped(restored,0)[0].uid,equipped(restored,1)[0].uid],['poison_mushroom:1','poison_mushroom:2']);
 const enemy={id:'test-enemy',kind:'enemy',hp:60,x:60,y:0};
 const hits=[];
 const system=new CardSystem(restored,[{x:0,y:0},{x:0,y:20}],{targets:()=>[enemy],now:()=>1000,hit:(_,amount,kind)=>hits.push([amount,kind])});
 const copy=equipped(restored,0)[0];
 assert.ok(system.cast(0,copy));
 assert.equal(copy.readyAt,2500);
 assert.equal(system.cast(0,copy),false);
 for(let i=0;i<35;i++)system.tick(.04);
 assert.deepEqual(hits.slice(0,3),[[0,'impact'],[2,'poison'],[2,'poison']]);
});

test('legacy loads keep sparse slots and each player can equip slot six independently',()=>{
 const values=new Map(),storage={setItem:(key,value)=>values.set(key,value),getItem:key=>values.get(key)};
 const original=new GameState();
 original.sharedCards.poison_mushroom=2;
 assert.ok(equipCard(original,'poison_mushroom:1',0,1));
 assert.ok(equipCard(original,'poison_mushroom:2',1,0));
 assert.ok(saveLocal(original,storage));
 const state=new GameState();
 assert.ok(loadLocal(state,storage));
 const system=new CardSystem(state,[{},{}]);
 assert.deepEqual(system.slots(0).map(c=>c?.slot??null),[null,1,null,null,null,null]);
 assert.deepEqual(system.slots(1).map(c=>c?.slot??null),[0,null,null,null,null,null]);
 assert.ok(equipCard(state,'poison_mushroom:1',0,5));
 assert.ok(equipCard(state,'poison_mushroom:2',1,5));
 assert.equal(equipCard(state,'poison_mushroom:2',1,6),false);
 assert.ok(saveLocal(state,storage));
 assert.ok(loadLocal(new GameState(),storage));
});

test('slot selection is independent, repeat-safe and survives hand and scene closure',()=>{
 const state=new GameState();
 const system=new CardSystem(state,[{},{}]);
 assert.equal(system.process([{cardFan:true,x:1},{x:-1}],undefined,[false,false])[0].x,1);
 system.process([{cardFan:true},{}]);
 system.process([{navX:1},{navX:1}]);
 system.process([{navX:1},{}]);
 assert.deepEqual(system.fans.map(f=>f.index),[1,0]);
 system.process([{}, {cardFan:true}]);
 for(let i=0;i<7;i++){
  system.process([{navX:1},{navY:i===0?1:0}]);
  system.process([{},{}]);
 }
 assert.deepEqual(system.fans.map(f=>f.index),[5,1]);
 system.process([{interact:true},{}]);
 assert.equal(system.projectiles.length,0);
 assert.equal(system.fans[0].open,true);
 system.close();
 assert.deepEqual(new CardSystem(state,[{},{}]).fans.map(f=>f.index),[5,1]);
});

test('card HUD developer entry is isolated from both save slots',async()=>{
 const {startSession,TEST_DESTINATIONS}=await import('../src/startup/StartupSession.js');
 const {saveRouting,NORMAL_SAVE,DEV_SAVE}=await import('../src/state/SaveRouting.js');
 const values=new Map([[NORMAL_SAVE,'normal fixture'],[DEV_SAVE,'developer fixture']]);
 const storage={getItem:key=>values.get(key),setItem:(key,value)=>values.set(key,value)};
 const state=new GameState();
 const destination=TEST_DESTINATIONS.find(([name])=>name==='Combat Card HUD Test');
 assert.equal(startSession(state,'developer',{storage,destination}).scene,'mushroom-battle');
 assert.equal(ensureCards(state).length,0);
 saveLocal(state,saveRouting);
 assert.deepEqual([...values.values()],['normal fixture','developer fixture']);
});
