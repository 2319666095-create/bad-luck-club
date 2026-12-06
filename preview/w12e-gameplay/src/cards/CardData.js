export const CARD_SLOTS={active:2,exploration:1,fate:1};
export const CARDS={poison_mushroom:{id:'poison_mushroom',name:'Poison Mushroom',category:'active',kind:'attack_projectile',description:'Throw poisonous spores that damage enemies over time.',artwork:'poison-mushroom',cooldown:1.5,targeting:'nearest_visible',slot:'active',effect:{range:420,speed:420,projectileRadius:7,cloudRadius:58,duration:3,tick:.5,damage:2,igniteDamage:5,igniteDuration:.35,windDistance:85,windScale:1.35}}};
export const CARD_ART='<svg viewBox="0 0 120 90" xmlns="http://www.w3.org/2000/svg"><ellipse cx="60" cy="78" rx="38" ry="8" fill="#71835c"/><path d="M46 45L43 76Q61 85 76 73L70 43" fill="#e3cfaa" stroke="#3d4c40" stroke-width="3"/><path d="M17 48Q19 14 57 10Q91 9 106 46Q65 65 17 48Z" fill="#92629d" stroke="#3d4c40" stroke-width="3"/><ellipse cx="43" cy="31" rx="10" ry="6" fill="#e0b7d8"/><ellipse cx="76" cy="27" rx="8" ry="5" fill="#e0b7d8"/><circle cx="24" cy="69" r="4" fill="#bb8dc8"/><circle cx="96" cy="65" r="5" fill="#bb8dc8"/></svg>';
export const CARD_ART_URL='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(CARD_ART);
export function ensureCards(state){
 state.cardCopies??=[];state.luckyPennies??=0;state.personalItems??=[{},{}];
 for(const [id,count] of Object.entries(state.sharedCards??{}))if(CARDS[id])for(let n=state.cardCopies.filter(c=>c.cardId===id).length;n<Math.min(99,count);n++)state.cardCopies.push({uid:`${id}:${n+1}`,cardId:id,level:1,owner:null,slot:null,readyAt:0});
 return state.cardCopies;
}
export function equipped(state,owner,category='active'){return ensureCards(state).filter(c=>c.owner===owner&&CARDS[c.cardId]?.category===category).sort((a,b)=>a.slot-b.slot);}
export function equipCard(state,uid,owner,slot){const c=ensureCards(state).find(c=>c.uid===uid),category=CARDS[c?.cardId]?.category;
 if(!c||![0,1].includes(owner)||!Number.isInteger(slot)||slot<0||slot>=CARD_SLOTS[category])return false;
 if(c.owner!==null&&c.owner!==owner)return false;
 if(state.cardCopies.some(v=>v!==c&&v.owner===owner&&v.slot===slot&&CARDS[v.cardId]?.category===category))return false;
 c.owner=owner;c.slot=slot;return true;
}
export function unequipCard(state,uid){const c=ensureCards(state).find(c=>c.uid===uid);if(!c)return false;c.owner=null;c.slot=null;return true;}
