import {FATE_CARD_ART} from './CardArtwork.js';

export const CARD_SLOTS={active:6,exploration:1,fate:1};
export const CARDS={poison_mushroom:{id:'poison_mushroom',name:FATE_CARD_ART.poison_mushroom.name,category:'active',kind:'attack_projectile',description:FATE_CARD_ART.poison_mushroom.description,cooldown:1.5,targeting:'nearest_visible',slot:'active',effect:{range:420,speed:420,projectileRadius:7,cloudRadius:58,duration:3,tick:.5,damage:2,igniteDamage:5,igniteDuration:.35,windDistance:85,windScale:1.35}}};
export function ensureCards(state){
 state.cardCopies??=[];state.luckyPennies??=0;state.personalItems??=[{},{}];
 for(const [id,count] of Object.entries(state.sharedCards??{}))if(CARDS[id])for(let n=state.cardCopies.filter(c=>c.cardId===id).length;n<Math.min(99,count);n++)state.cardCopies.push({uid:`${id}:${n+1}`,cardId:id,level:1,owner:null,slot:null,readyAt:0});
 return state.cardCopies;
}
export function equipped(state,owner,category='active'){return ensureCards(state).filter(c=>c.owner===owner&&CARDS[c.cardId]?.category===category).sort((a,b)=>a.slot-b.slot);}
export function activeCardSlots(state,owner){
 const slots=Array(CARD_SLOTS.active).fill(null);
 for(const copy of equipped(state,owner))slots[copy.slot]=copy;
 return slots;
}
export function equipCard(state,uid,owner,slot){const c=ensureCards(state).find(c=>c.uid===uid),category=CARDS[c?.cardId]?.category;
 if(!c||![0,1].includes(owner)||!Number.isInteger(slot)||slot<0||slot>=CARD_SLOTS[category])return false;
 if(c.owner!==null&&c.owner!==owner)return false;
 if(state.cardCopies.some(v=>v!==c&&v.owner===owner&&v.slot===slot&&CARDS[v.cardId]?.category===category))return false;
 c.owner=owner;c.slot=slot;return true;
}
export function unequipCard(state,uid){const c=ensureCards(state).find(c=>c.uid===uid);if(!c)return false;c.owner=null;c.slot=null;return true;}
