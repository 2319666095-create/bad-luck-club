import assert from 'node:assert/strict';
import test from 'node:test';
import {activeCardSlots,ensureCards,equipCard,ownedCards,unequipCard} from '../src/cards/CardData.js';
import {CardSystem} from '../src/cards/CardSystem.js';
import {GameState} from '../src/state/GameState.js';
import {loadLocal,saveLocal} from '../src/state/LocalSave.js';
import {DEV_SAVE,NORMAL_SAVE,saveRouting} from '../src/state/SaveRouting.js';
import {startSession,TEST_DESTINATIONS} from '../src/startup/StartupSession.js';
import {makeBookInventoryFixture} from '../src/ui/BookInventoryPreview.js';

const storageWith=values=>({getItem:key=>values.get(key),setItem:(key,value)=>values.set(key,value)});

test('legacy ownership follows existing equipment and survives unequipping and Continue',()=>{
 const values=new Map(),storage=storageWith(values),original=new GameState();
 original.sharedCards.poison_mushroom=2;
 assert.deepEqual(ensureCards(original).map(card=>card.ownedBy),[0,1]);
 assert.ok(saveLocal(original,storage));
 const old=JSON.parse(values.get(NORMAL_SAVE));
 for(const card of old.cardCopies)delete card.ownedBy;
 Object.assign(old.cardCopies[0],{owner:1,slot:1});
 values.set(NORMAL_SAVE,JSON.stringify(old));
 const state=new GameState();
 assert.ok(loadLocal(state,storage));
 assert.equal(ownedCards(state,1)[0].uid,'poison_mushroom:1');
 assert.equal(ownedCards(state,0)[0].uid,'poison_mushroom:2');
 assert.equal(activeCardSlots(state,1)[1].uid,'poison_mushroom:1');
 assert.ok(unequipCard(state,'poison_mushroom:1'));
 assert.equal(equipCard(state,'poison_mushroom:1',0,0),false);
 assert.ok(equipCard(state,'poison_mushroom:2',0,5));
 assert.ok(saveLocal(state,storage));
 const restored=new GameState();
 assert.ok(loadLocal(restored,storage));
 assert.equal(ownedCards(restored,1)[0].owner,null);
 assert.equal(new CardSystem(restored,[{},{}]).slots(0)[5].uid,'poison_mushroom:2');
});

test('replacement frees the old slot card and swapping keeps both cards equipped',()=>{
 const state=makeBookInventoryFixture('Six equipped');
 const [incoming]=ownedCards(state,0).filter(card=>card.slot===null);
 const [first,second]=activeCardSlots(state,0);
 assert.equal(ownedCards(state,0).length,7);
 assert.ok(equipCard(state,incoming.uid,0,0,{replace:true}));
 assert.equal(first.slot,null);
 assert.ok(equipCard(state,incoming.uid,0,1,{replace:true}));
 assert.equal(activeCardSlots(state,0)[0],second);
 assert.equal(activeCardSlots(state,0)[1],incoming);
 assert.equal(activeCardSlots(state,1).filter(Boolean).length,6);
});

test('book test fixtures are separate from normal and developer saves',()=>{
 const values=new Map([[NORMAL_SAVE,'normal'],[DEV_SAVE,'developer']]),storage=storageWith(values);
 const state=new GameState();
 const destination=TEST_DESTINATIONS.find(([label])=>label==='Book Inventory Test');
 assert.equal(startSession(state,'developer',{storage,destination}).entry,'developerBookInventory');
 assert.equal(ensureCards(state).length,0);
 assert.equal(makeBookInventoryFixture('Six equipped').cardCopies.length,14);
 assert.ok(saveLocal(state,saveRouting));
 assert.deepEqual([...values.values()],['normal','developer']);
});
