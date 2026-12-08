import assert from 'node:assert/strict';
import test from 'node:test';
import {GameState} from '../src/state/GameState.js';
import {saveLocal,loadLocal} from '../src/state/LocalSave.js';
import {CATALOG,buyFateCard,createNibGreeting} from '../src/systems/NibCatalog.js';
import {activeCardSlots,equipCard,ownedCards} from '../src/cards/CardData.js';

const memory=()=>{
 const cells=new Map();
 return {setItem:(key,value)=>cells.set(key,value),getItem:key=>cells.get(key)};
};

test('all six cards cost 58 LP, and Mushroom Spray stays off sale',()=>{
 const cards=CATALOG.filter(item=>item.card);
 assert.deepEqual(Object.fromEntries(cards.map(({id,price})=>[id,price])),{
  feather_shot:5,thorn_burst:8,falling_acorn:12,feather_guard:8,forest_remedy:10,curse_reversal:15,
 });
 assert.ok(cards.every(item=>item.id!=='poison_mushroom'));
 assert.equal(cards.reduce((total,item)=>total+item.price,0),58);
});

test('either bird can purchase, equip, and reload its own copy',()=>{
 const state=new GameState(),storage=memory();
 const persist=state=>saveLocal(state,storage);
 state.luckyPennies=12;
 state.sharedCards.poison_mushroom=2;
 assert.equal(buyFateCard(state,'feather_shot',1,persist),'');
 assert.equal(buyFateCard(state,'feather_shot',1,persist),'Already owned');
 assert.equal(buyFateCard(state,'feather_shot',0,persist),'');
 assert.equal(buyFateCard(state,'falling_acorn',0,persist),'Not enough Lucky Pennies');
 const purchased=ownedCards(state,1).find(copy=>copy.cardId==='feather_shot');
 assert.ok(equipCard(state,purchased.uid,1,5));
 assert.ok(persist(state));
 const restored=new GameState();
 assert.ok(loadLocal(restored,storage));
 assert.equal(restored.luckyPennies,2);
 assert.equal(activeCardSlots(restored,1)[5]?.uid,purchased.uid);
 for(const owner of [0,1])assert.deepEqual(ownedCards(restored,owner).map(c=>c.cardId).sort(),['feather_shot','poison_mushroom']);
});

test('storage write failure reverses payment and card grant',()=>{
 const state=new GameState();
 state.luckyPennies=15;
 const persist=state=>saveLocal(state,{setItem(){throw new Error('Storage full');}});
 assert.match(buyFateCard(state,'curse_reversal',0,persist),/Save failed/);
 assert.equal(state.luckyPennies,15);
 assert.equal(state.sharedCards.curse_reversal,undefined);
 assert.equal(ownedCards(state,0).length,0);
});

test('Nib offers browsing indoors after an outside greeting without completing the quest',()=>{
 const state=new GameState();
 createNibGreeting(state,()=>{},undefined,undefined,'outside');
 let opened=false;
 const greeting=createNibGreeting(state,()=>{},()=>{opened=true;});
 greeting.choices.find(choice=>choice.label==='Browse shop').onSelect();
 assert.ok(opened);
});
