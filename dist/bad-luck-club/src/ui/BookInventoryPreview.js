import {CARD_SLOTS,ensureCards,equipCard} from '../cards/CardData.js';
import {FATE_CARD_ART} from '../cards/CardArtwork.js';
import {GameState} from '../state/GameState.js';

export const BOOK_INVENTORY_PREVIEW='developerBookInventory';

export function makeBookInventoryFixture(preset){
 const state=new GameState();
 state.cardInventoryPreview=true;
 if(preset==='Mushroom reward'){
  state.sharedCards.poison_mushroom=2;
  ensureCards(state);
 }else if(preset==='Mixed collection'||preset==='Six equipped'){
  const ids=preset==='Six equipped'?Object.keys(FATE_CARD_ART):['poison_mushroom','feather_guard','forest_remedy','curse_reversal'];
  state.cardCopies=[0,1].flatMap(ownedBy=>ids.map(cardId=>({
   uid:`preview:${ownedBy}:${cardId}`,cardId,level:1,ownedBy,owner:null,slot:null,readyAt:0,
  })));
  if(preset==='Six equipped')for(const owner of [0,1]){
   const loadout=state.cardCopies.filter(card=>card.ownedBy===owner).slice(0,CARD_SLOTS.active);
   loadout.forEach((card,index)=>equipCard(state,card.uid,owner,index));
  }
  state.personalItems=[{hazelnut_mix:2},{berry_tonic:1}];
 }
 if(preset==='Shared documents'||preset==='Mixed collection'||preset==='Six equipped'){
  state.inventory.addUnique('recovered_expedition_journal');
  state.inventory.addUnique('damaged_receipt');
  state.inventory.addUnique('wayfinders_compass');
  state.luckyPennies=42;
 }
 return state;
}
