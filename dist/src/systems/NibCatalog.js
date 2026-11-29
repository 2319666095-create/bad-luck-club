import {nibCoins} from '../state/QuestSystem.js';
export const NIB_QUEST='a_merchants_favor';
export const CATALOG=[
 {id:'hazelnut_mix',name:'Hazelnut Trail Mix',category:'Recovery',effect:'Restore 1 feather.',price:3,stock:5,cap:3,hp:1,icon:'🌰'},
 {id:'berry_tonic',name:'Berry Tonic',category:'Recovery',effect:'Restore 2 feathers.',price:5,stock:3,cap:2,hp:2,icon:'🍒'},
 {id:'clover_elixir',name:'Clover Elixir',category:'Misfortune',effect:'Reduce Misfortune by 3.',price:4,stock:3,cap:2,fortune:-3,icon:'🍀'},
 {id:'crooked_brew',name:'Crooked Brew',category:'Misfortune',effect:'Increase Misfortune by 3.',price:3,stock:3,cap:2,fortune:3,icon:'🧪'},
 {id:'second_feather',name:'Second Feather',category:'Revival',effect:'Revive a fallen companion with 2 feathers.',price:10,stock:1,cap:1,locked:true,icon:'🪶'},
 {id:'pocket_shelter',name:'Pocket Shelter',category:'Cards',effect:'First environmental damage in a region reduced by 1.',price:8,stock:1,cap:1,locked:true,icon:'🃏'},
 {id:'twisted_clover',name:'Twisted Clover',category:'Cards',effect:'First Misfortune gain in battle reduced by 1.',price:9,stock:1,cap:1,locked:true,icon:'🃏'}
];
export function shopState(s){const a=s.area('nib-shop');const q=s.quests.get(NIB_QUEST);a.shop??={tutorial:q.status==='not_discovered'?'unseen':'completed',stock:{},restocked:false};for(const item of CATALOG)a.shop.stock[item.id]??=item.stock;if(q.status==='completed'&&!a.shop.restocked){for(const item of CATALOG.filter(x=>!x.locked))a.shop.stock[item.id]=item.stock;a.shop.restocked=true;}return a.shop;}
export function buyReason(s,item,owner,qty=1){const shop=shopState(s);if(item.locked)return 'Coming soon';if(![0,1].includes(owner)||!Number.isInteger(qty)||qty<1)return 'Invalid quantity';if(shop.stock[item.id]<qty)return 'Sold out';if((s.personalItems[owner][item.id]??0)+qty>item.cap)return 'Inventory limit';if(s.luckyPennies<item.price*qty)return 'Not enough Lucky Pennies';return '';}
export function buyItem(s,item,owner,qty=1){const reason=buyReason(s,item,owner,qty);if(reason)return reason;const a=shopState(s);s.luckyPennies-=item.price*qty;a.stock[item.id]-=qty;s.personalItems[owner][item.id]=(s.personalItems[owner][item.id]??0)+qty;return '';}
export function itemChange(s,item,owner){const p=s.players[owner];if(!p||p.hp<=0||item.locked)return 0;if(item.hp)return Math.min(item.hp,5-p.hp);return Math.max(0,Math.min(15,p.combatMisfortune+item.fortune))-p.combatMisfortune;}
export function useItem(s,item,owner){const change=itemChange(s,item,owner),bag=s.personalItems[owner];if(!change||!bag[item.id])return false;if(item.hp)s.players[owner].hp+=change;else s.players[owner].combatMisfortune+=change;if(--bag[item.id]===0)delete bag[item.id];return true;}
export function questInvitation(state,notify){return {name:'Nib',presentation:'important',lines:['I took a tumble on the path. Three Lucky Clover Coins rolled out. I promised them to a regular. Could you find all three?'],choices:[{label:'We’ll look for it.',onSelect(){if(state.quests.activate(NIB_QUEST))notify('Quest started: A Merchant’s Favor');}},{label:'Maybe later.'}]};}
export function createNibGreeting(state,notify,openShop=()=>{},next=()=>{}){
 const q=state.quests.get(NIB_QUEST),shop=shopState(state);
 const offer=()=>next(questInvitation(state,notify));
 if(shop.tutorial==='introduced')return {name:'Nib',presentation:'important',lines:['Take your time browsing, travellers. No pennies needed!'],choices:[{label:'Browse shop',onSelect(){openShop(true);}},{label:'Maybe later',onSelect(){shop.tutorial='completed';offer();}}]};
 if(shop.tutorial!=='completed')return {name:'Nib',presentation:'important',lines:[{speaker:'Nib',text:'Welcome, travellers! I’m Nib, the merchant of Western Woods.'},{speaker:'Pip',text:'What are all these bottles for?'},{speaker:'Nib',text:'Snacks restore feathers. Potions can lower Misfortune, or raise it if you fancy a challenge.'},{speaker:'Peb',text:'Do we pay separately?'},{speaker:'Nib',text:'One shared wallet, personal supplies, and shared cards in your Journal. Have a look, even without pennies!'}],choices:[{label:'Browse shop',onSelect(){shop.tutorial='introduced';openShop(true);}},{label:'Maybe later',onSelect(){shop.tutorial='completed';offer();}}]};
 const choices=[{label:'Browse shop',onSelect(){openShop(false);}}];
 if(q.status==='not_discovered')choices.push({label:'About the missing coins',onSelect:offer});
 if(q.status==='active'&&nibCoins(state).length<3)choices.push({label:'Quest progress',onSelect(){next({name:'Nib',lines:[`You've found ${nibCoins(state).length} of 3 coins. Keep looking in Western Woods!`]});}});
 if(q.status==='active'&&nibCoins(state).length===3)choices.push({label:'Turn in quest',onSelect(){if(state.quests.complete(NIB_QUEST)){state.luckyPennies+=6;shopState(state);notify('A Merchant’s Favor complete · +6 Lucky Pennies');}}});
 choices.push({label:'Leave'});return {name:'Nib',presentation:'important',lines:['Welcome back, travellers! What can I do for you?'],choices};
}
