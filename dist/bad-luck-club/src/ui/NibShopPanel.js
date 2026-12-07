import {FATE_CARD_ART} from '../cards/CardArtwork.js';
import {CATALOG,shopState,buyReason,buyItem,buyFateCard,ownedShopCard,questInvitation,isUnlimitedStock} from '../systems/NibCatalog.js';
import {saveLocal} from '../state/LocalSave.js';
import {saveRouting,DEV_SAVE} from '../state/SaveRouting.js';
import {clampCombatMisfortune} from '../state/CombatMisfortune.js';
import {raincloudTutorialStatus,changeRaincloudTutorial} from '../systems/RaincloudTutorial.js';
export const canUseDevShopControls=mode=>mode==='developer'&&saveRouting.enabled&&saveRouting.key===DEV_SAVE;
export function testRaincloudTutorial(state,mode,action){return canUseDevShopControls(mode)&&changeRaincloudTutorial(state,action);}
export function setDevShopMisfortune(state,mode,owner,action){
 if(!canUseDevShopControls(mode)||![0,1].includes(owner)||!['zero','half','near','max'].includes(action))return false;
 const player=state.players[owner],before=player.combatMisfortune;
 player.combatMisfortune=clampCombatMisfortune(action==='half'?before+.5:action==='zero'?0:action==='near'?14.5:15);
 if(!saveLocal(state)){player.combatMisfortune=before;return false;}return true;
}
export class NibShopPanel{
 constructor(ui){this.ui=ui;this.state=ui.state;this.category='All';this.owner=0;this.qty=1;this.selected=CATALOG[0];this.root=document.createElement('section');this.root.id='shop-view';this.root.className='hidden';document.querySelector('#menu .menu-card').append(this.root);}
 open(tutorial){this.pendingCard=false;this.tutorial=tutorial;this.feedback='';saveLocal(this.state);this.ui.show('shop');this.render();}
 close(){if(this.tutorial){shopState(this.state).tutorial='completed';saveLocal(this.state);this.ui.show(null);this.ui.startDialogue(questInvitation(this.state,m=>this.ui.notify(m),d=>this.ui.startDialogue(d,0)),0);}else this.ui.show(null);}
 render(){const root=this.root,s=this.state,shop=shopState(s),old=document.activeElement?.dataset?.key;root.replaceChildren();
 const el=(tag,text,parent=root)=>{const n=document.createElement(tag);n.textContent=text||'';parent.append(n);return n;};
 const btn=(text,key,fn,parent=root,disabled=false)=>{const b=el('button',text,parent);b.dataset.key=key;b.disabled=disabled;b.addEventListener('click',()=>{if(key!=='buy')this.pendingCard=false;fn();});return b;};
 el('h2','Nib’s Shop');el('p',`Shared wallet: ${s.luckyPennies} Lucky Pennies · Pip controls · E Confirm · Space Back`);
 const categories=el('nav','');categories.className='shop-categories';for(const cat of ['All','Recovery','Misfortune','Revival','Cards']){const b=btn(cat,cat,()=>{this.category=cat;this.selected=CATALOG.find(x=>cat==='All'||x.category===cat);this.qty=1;this.feedback='';this.render();},categories);b.setAttribute('aria-pressed',String(cat===this.category));}
 const columns=el('div','');columns.className='shop-columns';const shelf=el('div','',columns);shelf.className='shop-shelf';for(const item of CATALOG.filter(x=>this.category==='All'||x.category===this.category)){const b=btn(`${item.icon} ${item.name} · ${item.price} LP`,item.id,()=>{this.selected=item;this.qty=1;this.feedback='';this.render();},shelf);b.setAttribute('aria-pressed',String(item===this.selected));}
 const detail=el('div','',columns),item=this.selected;
 el('h3',item.icon+' '+item.name,detail);
 if(item.card){
  const art=FATE_CARD_ART[item.id],image=el('img','',detail);
  image.className='shop-card-art';image.src=art.full;image.alt=item.name;
 }
 el('p',item.effect,detail);
 el('p',item.card?`Price: ${item.price} LP`:`Stock: ${isUnlimitedStock(item)?'Unlimited':shop.stock[item.id]} · Price: ${item.price} LP`,detail);
 if(!item.locked){
  const owners=el('nav','',detail);
  for(const i of [0,1]){
   const name=i?'Peb':'Pip';
   const label=item.card&&ownedShopCard(s,item.id,i)?name+' · Owned':name;
   const button=btn(label,'owner'+i,()=>{this.owner=i;this.qty=1;this.feedback='';this.render();},owners);
   button.setAttribute('aria-pressed',String(i===this.owner));
  }
  if(!item.card){
   el('p',`Owned: ${s.personalItems[this.owner][item.id]??0}/${item.cap}`,detail);
   const quantity=el('nav','',detail);
   btn('−','minus',()=>{this.qty=Math.max(1,this.qty-1);this.render();},quantity,this.qty===1);
   el('span',String(this.qty),quantity);
   btn('+','plus',()=>{this.qty=Math.min(item.cap,this.qty+1);this.render();},quantity,this.qty>=item.cap);
  }
 }
 const reason=buyReason(s,item,this.owner,this.qty),recipient=this.owner?'Peb':'Pip';
 const total=item.price*this.qty;
 el('p',reason||`Total: ${total} LP · After purchase: ${s.luckyPennies-total} LP`,detail);
 const label=this.pendingCard?`Confirm · ${recipient} · ${total} LP`:item.card?`Buy for ${recipient}`:'Buy';
 btn(label,'buy',()=>{
  if(this.busy)return;
  if(item.card&&!this.pendingCard){this.pendingCard=true;this.feedback='';this.render();return;}
  this.busy=true;
  this.pendingCard=false;
  let error;
  if(item.card)error=buyFateCard(s,item.id,this.owner,saveLocal);
  else{
   const before={wallet:s.luckyPennies,stock:shop.stock[item.id],bag:{...s.personalItems[this.owner]}};
   error=buyItem(s,item,this.owner,this.qty);
   if(!error&&!saveLocal(s)){
    s.luckyPennies=before.wallet;shop.stock[item.id]=before.stock;s.personalItems[this.owner]=before.bag;
    error='Save failed. Purchase reversed.';
   }
  }
  this.feedback=error||`Purchased for ${recipient}!`;
  this.busy=false;this.render();
 },detail,Boolean(reason));
 if(this.pendingCard)btn('Cancel purchase','cancel-purchase',()=>this.render(),detail);
 el('p',this.feedback).setAttribute('role','status');btn('Back','back',()=>this.close());
 if(canUseDevShopControls(this.ui.sessionMode)){
  el('h3','Developer Test — Bad Luck');const test=el('nav','');btn('Test: +20 LP','test-money',()=>{if(!canUseDevShopControls(this.ui.sessionMode))return;s.luckyPennies=Math.min(999,s.luckyPennies+20);saveLocal(s);this.render();},test);btn('Test: Pip 4/5, 14/15','test-pip',()=>{if(!canUseDevShopControls(this.ui.sessionMode))return;s.players[0].hp=4;s.players[0].combatMisfortune=clampCombatMisfortune(14);saveLocal(s);this.render();},test);
  for(const i of [0,1]){const name=i?'Peb':'Pip',row=el('nav','');el('b',`${name}: ${s.players[i].combatMisfortune}/15`,row);for(const [action,label] of [['zero','Set 0'],['half','+0.5'],['near','Set 14.5'],['max','Set 15']])btn(label,`test-${i}-${action}`,()=>{if(!setDevShopMisfortune(s,this.ui.sessionMode,i,action))return;this.ui.renderState();this.ui.scene?.personalRainclouds?.update(this.ui.scene.time?.now??0);this.render();},row);}
  const tutorial=raincloudTutorialStatus(s),row=el('nav','');el('b',`Pip tutorial cloud: ${tutorial}`,row);
  for(const [action,label,enabled] of [['start','Start tutorial cloud',tutorial==='available'],['complete','End tutorial cloud',tutorial==='active'],['skip','Skip tutorial',tutorial==='available'||tutorial==='active']])btn(label,`test-raincloud-${action}`,()=>{if(!testRaincloudTutorial(s,this.ui.sessionMode,action))return;this.ui.renderState();this.ui.scene?.personalRainclouds?.update(this.ui.scene.time?.now??0);this.render();},row,!enabled);
  if(this.ui.scene?.raincloudTestFlower){const plant=el('nav','');el('b','Raincloud test flower',plant);btn('Reset Flower','test-flower-reset',()=>{if(!canUseDevShopControls(this.ui.sessionMode))return;this.ui.scene?.raincloudTestFlower?.reset();this.render();},plant);}
  if(this.ui.def?.id==='nib-shop'&&this.ui.badLuckReminder){const reminder=el('nav','');el('b','Bad Luck Reminder preview',reminder);const controls=this.ui.badLuckReminder;for(const [action,label] of [['show','Show Reminder'],['hide','Hide Reminder'],['default','Preview Default Hint'],['contextual','Preview Contextual Hint']])btn(label,`reminder-${action}`,()=>{if(!controls.setPreview(action,{mode:this.ui.sessionMode,sceneId:this.ui.def?.id}))return;this.ui.renderState();this.render();},reminder);el('small',`Preview: ${controls.preview??'hidden'}. Return to exploration to see the reminder.`,reminder);}
 }
 ([...root.querySelectorAll('button')].find(b=>b.dataset.key===old&&!b.disabled)||root.querySelector('button:not(:disabled)'))?.focus({preventScroll:true});
 }
}
