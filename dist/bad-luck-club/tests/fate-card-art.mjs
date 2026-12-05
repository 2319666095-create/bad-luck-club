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
 assert.deepEqual(Object.keys(CARDS),['poison_mushroom']);
 assert.equal(CARD_SLOTS.active,2);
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
