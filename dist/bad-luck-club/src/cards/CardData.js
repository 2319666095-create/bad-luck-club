import {FATE_ABILITIES} from './FateAbilities.js';
import {FATE_CARD_ART} from './CardArtwork.js';

export const CARD_SLOTS={active:6,exploration:1,fate:1};
export const CARDS={poison_mushroom:{id:'poison_mushroom',name:FATE_CARD_ART.poison_mushroom.name,category:'active',kind:'attack_projectile',description:FATE_CARD_ART.poison_mushroom.description,cooldown:1.5,targeting:'nearest_visible',slot:'active',effect:{range:420,speed:420,projectileRadius:7,cloudRadius:58,duration:3,tick:.5,damage:2,igniteDamage:5,igniteDuration:.35,windDistance:85,windScale:1.35}}};
for(const [id, ability] of Object.entries(FATE_ABILITIES)){
 const {name,description}=FATE_CARD_ART[id];
 CARDS[id]={id,name,description,category:'active',slot:'active',...ability};
}
const isPlayer=value=>value===0||value===1;
const categoryFor=(state,id)=>CARDS[id]?.category??(state.cardInventoryPreview&&Object.hasOwn(FATE_CARD_ART,id)?'active':undefined);

export function ensureCards(state,legacyCopies=[]){
 state.cardCopies??=[];state.luckyPennies??=0;state.personalItems??=[{},{}];
 for(const [id,count] of Object.entries(state.sharedCards??{})){
  if(!Object.hasOwn(CARDS,id))continue;
  for(let n=state.cardCopies.filter(c=>c.cardId===id).length;n<Math.min(99,count);n++){
   state.cardCopies.push({uid:`${id}:${n+1}`,cardId:id,level:1,owner:null,slot:null,readyAt:0});
  }
 }
 const totals=[0,0];
 const legacy=legacyCopies.length?new Map(legacyCopies.map(copy=>[copy?.uid,copy])):null;
 for(const copy of state.cardCopies){
  const old=legacy?.get(copy.uid);
  if(old?.cardId===copy.cardId){
   if(isPlayer(old.owner))copy.ownedBy=old.owner;
   else if(isPlayer(old.ownedBy))copy.ownedBy=old.ownedBy;
  }
  if(!isPlayer(copy.ownedBy)&&isPlayer(copy.owner))copy.ownedBy=copy.owner;
  if(isPlayer(copy.ownedBy))totals[copy.ownedBy]++;
 }
 for(const copy of state.cardCopies){
  if(isPlayer(copy.ownedBy))continue;
  copy.ownedBy=totals[0]<=totals[1]?0:1;
  totals[copy.ownedBy]++;
 }
 return state.cardCopies;
}

export function ownedCards(state,owner){
 return ensureCards(state).filter(copy=>copy.ownedBy===owner);
}

export function equipped(state,owner,category='active'){
 return ownedCards(state,owner).filter(copy=>copy.owner===owner&&categoryFor(state,copy.cardId)===category).sort((a,b)=>a.slot-b.slot);
}

export function activeCardSlots(state,owner){
 const slots=Array(CARD_SLOTS.active).fill(null);
 for(const copy of equipped(state,owner))slots[copy.slot]=copy;
 return slots;
}

export function equipCard(state,uid,owner,slot,{replace=false}={}){
 const owned=ownedCards(state,owner),copy=owned.find(entry=>entry.uid===uid);
 const category=categoryFor(state,copy?.cardId);
 if(!copy||!isPlayer(owner)||!Number.isInteger(slot)||slot<0||slot>=CARD_SLOTS[category]||!category)return false;
 if(copy.owner===owner&&copy.slot===slot)return false;
 const occupied=owned.find(entry=>entry.owner===owner&&entry.slot===slot&&categoryFor(state,entry.cardId)===category);
 if(occupied&&!replace)return false;
 if(occupied){
  occupied.owner=copy.owner;
  occupied.slot=copy.slot;
 }
 copy.owner=owner;
 copy.slot=slot;
 return true;
}

export function unequipCard(state,uid){
 const copy=ensureCards(state).find(entry=>entry.uid===uid);
 if(!copy||copy.owner===null)return false;
 copy.owner=null;
 copy.slot=null;
 return true;
}
