import {CARDS,ownedCards} from '../cards/CardData.js';
import {fateRules} from '../cards/FateAbilities.js';
import {nibCoins,HAZEL_LEAD,hazelMet} from '../state/QuestSystem.js';
import {displayHP} from '../state/GameState.js';
export const NIB_QUEST='a_merchants_favor';
export const FATE_CARD_PRICES=Object.freeze({
 feather_shot:5,thorn_burst:8,falling_acorn:12,feather_guard:8,forest_remedy:10,curse_reversal:15,
});
export const CATALOG=[
 {id:'hazelnut_mix',name:'Hazelnut Trail Mix',category:'Recovery',price:3,stock:5,cap:3,hp:1,effect:`Restore ${displayHP(1)} HP.`,icon:'🌰'},
 {id:'berry_tonic',name:'Berry Tonic',category:'Recovery',price:5,stock:3,cap:2,hp:2,effect:`Restore ${displayHP(2)} HP.`,icon:'🍒'},
 {id:'clover_elixir',name:'Clover Elixir',category:'Misfortune',effect:'Reduce Misfortune by 3.',price:4,stock:3,cap:2,fortune:-3,icon:'🍀'},
 {id:'crooked_brew',name:'Crooked Brew',category:'Misfortune',effect:'Increase Misfortune by 3.',price:3,stock:3,cap:2,fortune:3,icon:'🧪'},
 {id:'second_feather',name:'Second Feather',category:'Revival',effect:'Revive a fallen companion with 6 HP.',price:10,stock:1,cap:1,locked:true,icon:'🪶'},
 ...Object.entries(FATE_CARD_PRICES).map(([id,price])=>({
  id,name:CARDS[id].name,category:'Cards',effect:CARDS[id].description+' '+fateRules(id),
  price,card:true,icon:'🃏',
 }))
];
const UNLIMITED_STOCK=new Set(['hazelnut_mix','berry_tonic','clover_elixir','crooked_brew']);
export const isUnlimitedStock=item=>item.card===true||UNLIMITED_STOCK.has(item.id);
export function shopState(s){const a=s.area('nib-shop');const q=s.quests.get(NIB_QUEST);a.shop??={tutorial:q.status==='not_discovered'?'unseen':'completed',stock:{},restocked:false};const v=a.shop;v.stock??={};v.route??=(v.tutorial!=='unseen'||q.status!=='not_discovered')?'inside':null;if(q.status==='completed'){v.unlocked=true;v.tutorial='completed';}for(const item of CATALOG)if(!isUnlimitedStock(item))v.stock[item.id]??=item.stock;if(q.status==='completed'&&!v.restocked){for(const item of CATALOG.filter(x=>!x.locked&&!isUnlimitedStock(x)))v.stock[item.id]=item.stock;v.restocked=true;}return v;}
export function ownedShopCard(state,id,owner){
 return ownedCards(state,owner).some(copy=>copy.cardId===id);
}

export function buyFateCard(state,id,owner,persist){
 const item=CATALOG.find(entry=>entry.card&&entry.id===id);
 if(!item||![0,1].includes(owner))return 'Invalid card or recipient';
 const reason=buyReason(state,item,owner);
 if(reason)return reason;

 const copies=state.cardCopies;
 const count=copies.filter(copy=>copy.cardId===id).length+1;
 const wallet=state.luckyPennies, sharedCards=state.sharedCards;
 state.sharedCards={...sharedCards,[id]:count};
 state.cardCopies=[...copies,{uid:`${id}:${count}`,cardId:id,level:1,ownedBy:owner,owner:null,slot:null,readyAt:0}];
 state.luckyPennies-=item.price;
 try{if(persist(state))return '';}catch{}
 state.luckyPennies=wallet;
 state.sharedCards=sharedCards;
 state.cardCopies=copies;
 return 'Save failed. Purchase reversed.';
}

export function buyReason(s,item,owner,qty=1){const shop=shopState(s);if(item.locked)return 'Coming soon';if(![0,1].includes(owner)||!Number.isInteger(qty)||qty<1)return 'Invalid quantity';if(item.card){if(qty!==1)return 'Choose one card';if(ownedShopCard(s,item.id,owner))return 'Already owned';return s.luckyPennies<item.price?'Not enough Lucky Pennies':'';}if(!isUnlimitedStock(item)&&shop.stock[item.id]<qty)return 'Sold out';if((s.personalItems[owner][item.id]??0)+qty>item.cap)return 'Inventory limit';if(s.luckyPennies<item.price*qty)return 'Not enough Lucky Pennies';return '';}
export function buyItem(s,item,owner,qty=1){if(item.card)return 'Confirm the card purchase first';const reason=buyReason(s,item,owner,qty);if(reason)return reason;const a=shopState(s);s.luckyPennies-=item.price*qty;if(!isUnlimitedStock(item))a.stock[item.id]-=qty;s.personalItems[owner][item.id]=(s.personalItems[owner][item.id]??0)+qty;return '';}
export function itemChange(s,item,owner){const p=s.players[owner];if(!p||p.hp<=0||item.locked)return 0;if(item.hp)return Math.min(item.hp,5-p.hp);return Math.max(0,Math.min(15,p.combatMisfortune+item.fortune))-p.combatMisfortune;}
export function useItem(s,item,owner){const change=itemChange(s,item,owner),bag=s.personalItems[owner];if(!change||!bag[item.id])return false;if(item.hp)s.players[owner].hp+=change;else s.players[owner].combatMisfortune+=change;if(--bag[item.id]===0)delete bag[item.id];return true;}
const line=(speaker,text)=>({speaker,text});
const dialogue=(lines,extra={})=>({name:'Nib',presentation:'important',lines,...extra});
export function questInvitation(state,notify,next=()=>{}){
 const outside=shopState(state).route==='outside';
 return dialogue([outside?'So, here’s the situation...':'Business has been a little... troublesome lately.','I took a tumble on the path. Three Lucky Clover Coins rolled out. I promised them to a regular. Could you find all three?','Think you two can help me out?'],{choices:[{label:outside?'Sure! We’ll help.':'Sure, what do you need?',onSelect(){if(state.quests.activate(NIB_QUEST)){notify('Quest started: A Merchant’s Favor');next(dialogue(['Fantastic! I knew I could count on you!','Come find me when you’re done. I’ll be right here!']));}}},{label:outside?'We’ll think about it.':'Maybe later.',onSelect(){next(dialogue(['No worries! I’ll be around if you change your mind.']));}}]});
}
function hazelTransition(state,notify,definition){
 const shop=shopState(state);
 if(shop.hazelTransitionSeen)return definition;
 const lines=hazelMet(state)?[line('Nib',"Oh, you've already met Hazel? Excellent! Between her maps and my supplies, you're practically ready for anything!")]:[
  line('Nib',"Oh! Before you two go, there's something you should know."),
  line('Nib',"If you're planning to explore the forest, you should pay Hazel a visit."),
  line('Pip',"Hazel? Who's that?"),
  line('Nib',"An owl who lives in a treehouse nearby. She knows these woods better than anyone."),
  line('Nib',"Although lately, even she's been having trouble making sense of the trails."),
  line('Peb',"What's wrong with the trails?"),
  line('Nib',"Beats me! I'm a merchant, not a cartographer."),
  line('Nib',"I sell supplies. Hazel tells people where to take them. It's a wonderful arrangement!"),
  line('Pip',"Let's go meet her!"),
  line('Peb',"Getting a reliable map would be useful."),
  line('Nib',"I'll mark her treehouse on your map. And don't forget to stop by again if you need supplies!")
 ];
 return {...definition,lines:[...definition.lines,...lines],cancelable:false,onComplete(choice){
  shop.hazelTransitionSeen=true;
  if(!hazelMet(state)&&state.quests.activate(HAZEL_LEAD))notify('Exploration lead: A Word from the Woods');
  definition.onComplete?.(choice);
 }};
}
export function createNibGreeting(state,notify,openShop=()=>{},next=()=>{},location='inside'){
 const q=state.quests.get(NIB_QUEST),shop=shopState(state);
 const follow=d=>next(state.quests.get(NIB_QUEST).status==='completed'?hazelTransition(state,notify,d):d);
 const greeting=nibGreeting(state,notify,openShop,follow,location);
 return q.status==='completed'&&!shop.hazelTransitionSeen?hazelTransition(state,notify,greeting):greeting;
}
function nibGreeting(state,notify,openShop=()=>{},next=()=>{},location='inside'){
 const q=state.quests.get(NIB_QUEST),shop=shopState(state);
 const offer=()=>next(questInvitation(state,notify,next));
 if(!shop.route)shop.route=location;
 if(location==='outside'&&shop.route==='inside'&&shop.tutorial!=='completed'&&q.status==='not_discovered')return dialogue(['Welcome back! Come inside whenever you’re ready to finish browsing.']);
 if(shop.route==='outside'&&!shop.outsideIntroSeen&&q.status==='not_discovered'){
  shop.outsideIntroSeen=true;shop.tutorial='completed';
  return dialogue([line('Nib','Oh! Hello there! Visitors! Just what I needed!'),line('Nib','You two look like you’ve been traveling around the forest. Say, would you mind helping me with a little problem?'),line('Pip','A problem? We can help!'),line('Peb','Hold on. We haven’t even heard what it is yet.'),line('Nib','Ha! I like your enthusiasm! I’ve got a little trouble with my shop supplies, and I could really use an extra pair of hands. Well... two pairs, actually!'),line('Pip','Sounds easy enough!'),line('Peb','Let’s hear the details first.'),line('Nib','Wonderful! Come on, let me explain.')],{onComplete:offer});
 }
 if(shop.tutorial==='introduced')return {name:'Nib',presentation:'important',lines:['Take your time browsing, travellers. No pennies needed!'],choices:[{label:'Browse shop',onSelect(){openShop(true);}},{label:'Maybe later',onSelect(){shop.tutorial='completed';offer();}}]};
 if(shop.tutorial!=='completed'){shop.shopIntroSeen=true;return dialogue([line('Nib','Well, well! Look who’s wandered into my little shop! Welcome, travelers! You’ve come to the right place!'),line('Nib','Take your time. I’ve got potions, supplies, lucky charms, and some rather special cards!'),line('Pip','Whoa! You have so many things!'),line('Peb','Let’s not get carried away. We should see what we actually need.'),line('Nib','Ha! Sensible one, are you? Snacks restore feathers, and potions adjust Misfortune. One shared wallet. Supplies and cards go to the bird you choose. Have a look, even without pennies!')],{choices:[{label:'Browse shop',onSelect(){shop.tutorial='introduced';openShop(true);}},{label:'Maybe later',onSelect(){shop.tutorial='completed';offer();}}]});}
 const choices=[];
 if(location==='inside'||shop.route==='inside'||shop.unlocked||q.status==='completed')choices.push({label:'Browse shop',onSelect(){openShop(false);}});
 if(q.status==='not_discovered')choices.push({label:'About the missing coins',onSelect:offer});
 if(q.status==='active'&&nibCoins(state).length<3)choices.push({label:'Quest progress',onSelect(){next({name:'Nib',lines:[`You've found ${nibCoins(state).length} of 3 coins. Keep looking in Western Woods!`]});}});
 if(q.status==='active'&&nibCoins(state).length===3)choices.push({label:'Turn in quest',onSelect(){const outside=shop.route==='outside';next(dialogue([line('Nib',outside?'You’re back! And... wait, did you actually manage to do it?':'You’re back! Let me guess... you’ve sorted everything out?'),line('Pip',outside?'Of course! We said we’d help!':'All done!'),line('Peb',outside?'Everything should be taken care of now.':'And without too much trouble, thankfully.'),line('Nib','Well, I’ll be! Thank you so much. You have no idea how much trouble you’ve saved me!'),line('Nib','Here, this is for you. You’ve certainly earned it!')],{cancelable:false,onComplete(){if(state.quests.complete(NIB_QUEST)){state.luckyPennies+=6;shop.unlocked=true;shopState(state);notify('A Merchant’s Favor complete · +6 Lucky Pennies');}next(dialogue(outside?[line('Nib','And hey, why don’t you come inside and have a look around my shop?'),line('Nib','Potions, supplies, lucky charms... even a few special cards!'),line('Pip','Special cards? Now that sounds interesting!'),line('Peb','Let’s see what he has.'),line('Nib','Ha! That’s the spirit! Come on in!')]:[line('Nib','Now, where were we? Oh, right! Go ahead and browse!'),line('Pip','Let’s see what we can find!'),line('Peb','Just remember, we still have a budget.'),line('Nib','Ha! Don’t worry. I’ve got something for every kind of adventurer!')],{choices:[{label:outside&&location==='outside'?'Thanks, we’ll come inside!':'Browse shop',onSelect(){if(!(outside&&location==='outside'))openShop(false);}},{label:'Leave'}]}));}}));}});
 choices.push({label:'Leave'});return {name:'Nib',presentation:'important',lines:['Welcome back, travellers! What can I do for you?'],choices};
}
