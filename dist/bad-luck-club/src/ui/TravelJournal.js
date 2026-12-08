import {fateRules} from '../cards/FateAbilities.js';
import {gameAudio} from '../audio/GameAudio.js';
import {mossState,MOSS_PARTS} from '../systems/MossRepair.js';
import {CAMP_JOURNAL,journalPages} from '../systems/CampInvestigation.js';
import {displayHP,PLAYER_MAX_HP} from '../state/GameState.js';
import {CATALOG,NIB_QUEST,itemChange,useItem} from '../systems/NibCatalog.js';
import {DRIZZLE_QUEST,DRIZZLE_DESCRIPTION,questEntries} from '../state/QuestSystem.js';
import {ITEMS} from '../data/items.js';
import {fortuneMeter} from './FortuneMeter.js';
import {activeCardSlots,ownedCards,equipCard,unequipCard} from '../cards/CardData.js';
import {FATE_CARD_ART} from '../cards/CardArtwork.js';
import {saveLocal} from '../state/LocalSave.js';
import {makeBookInventoryFixture} from './BookInventoryPreview.js';

const names=['Pip','Peb'];
const categories=['Attack','Defense','Healing','Misfortune'];
const pageIcons={Cards:'Cards',Items:'Inventory','Key Items':'Journal',Party:null,Quests:null};
const icons=new URL('./a2/',import.meta.url);

function element(parent,tag,text,className){
 const node=document.createElement(tag);
 if(text)node.textContent=text;
 if(className)node.className=className;
 parent.append(node);
 return node;
}

function art(parent,src,alt=''){
 const image=element(parent,'img');
 image.src=src;
 image.alt=alt;
 return image;
}

export class TravelJournal {
 constructor(state){
  this.state=state;
  this.tab='Cards';
  this.owner=0;
  this.cardId=null;
  this.targetSlot=null;
  this.selectedItem=null;
  this.documentPage=0;
  this.signature='';
 }
 setOwner(owner){
  this.owner=owner;
  this.cardId=null;
  this.targetSlot=null;
 }
 enablePreview(){
  this.setPreview('Empty');
 }
 setPreview(preset){
  this.preview=makeBookInventoryFixture(preset);
  this.tab=preset==='Shared documents'?'Key Items':'Cards';
  this.setOwner(this.owner);
  this.selectedItem=null;
  this.documentPage=0;
 }
 button(parent,label,key,action,{selected,disabled=false,persist=false}={}){
  const button=element(parent,'button',label);
  button.type='button';
  button.dataset.journalFocus=key;
  button.disabled=disabled;
  if(selected!==undefined)button.setAttribute('aria-pressed',String(selected));
  button.addEventListener('click',()=>{
   action();
   gameAudio('cue',persist&&!key.startsWith('use:')?'equip':key.startsWith('tab:')||key.startsWith('document:')?'page':'uiMove');
   if(persist&&!this.preview)saveLocal(this.state);
   this.render(true);
   const next=Array.from(document.querySelectorAll('#inventory-view button:enabled'));
   (next.find(control=>control.dataset.journalFocus===key)??next.find(control=>control.dataset.journalFocus==='slot:'+this.targetSlot)??next[0])?.focus({preventScroll:true});
  });
  return button;
 }
 render(force=false){
  const s=this.preview??this.state,copies=ownedCards(s,this.owner);
  const signature=JSON.stringify([this.tab,this.owner,copies.map(({readyAt,...copy})=>copy),s.personalItems,s.inventory.counts,s.quests.records,s.moss,s.players.map(p=>[p.hp,p.combatMisfortune]),s.luckyPennies]);
  if(!force&&this.signature===signature)return;
  this.signature=signature;
  const nav=document.getElementById('journal-tabs'),root=document.getElementById('inventory-items'),scrolls=Array.from(root.children,x=>x.scrollTop);
  root.replaceChildren();
  nav.replaceChildren();
  document.getElementById('journal-pennies').textContent=s.luckyPennies;
  for(const [label,icon] of Object.entries(pageIcons)){
   const button=this.button(nav,label,'tab:'+label,()=>{
    if(this.tab!==label)Array.from(root.children,x=>x.scrollTop=0);
    this.tab=label;
   },{selected:this.tab===label});
   if(icon){const image=art(button,new URL('Icon_'+icon+'.svg',icons));button.prepend(image);}
  }
  const picker=document.getElementById('journal-players');
  picker.replaceChildren();
  names.forEach((name,index)=>this.button(picker,name,'owner:'+index,()=>this.setOwner(index),{selected:this.owner===index}));
  const test=document.getElementById('journal-test');
  test.replaceChildren();
  test.hidden=!this.preview;
  if(this.preview){
   element(test,'span','Book Inventory Test · Sample data only');
   for(const choice of ['Empty','Mushroom reward','Mixed collection','Six equipped','Shared documents']){
    this.button(test,choice,'preset:'+choice,()=>this.setPreview(choice));
   }
  }
  const left=element(root,'section',null,'journal-page');
  const right=element(root,'section',null,'journal-page');
  if(this.tab==='Cards')this.cards(s,copies,left,right);
  else if(this.tab==='Items')this.items(s,left,right);
  else if(this.tab==='Key Items')this.shared(s,left,right);
  else if(this.tab==='Party')this.party(s,left,right);
  else this.quests(s,left,right);
  left.scrollTop=scrolls[0]??0;
  right.scrollTop=scrolls[1]??0;
 }
 cards(s,copies,left,right){
  element(left,'h3',names[this.owner]+'’s card collection');
  if(!copies.length)element(left,'p','No cards collected yet.');
  for(const category of categories){
   const entries=copies.filter(copy=>FATE_CARD_ART[copy.cardId]?.category===category.toUpperCase());
   if(!entries.length)continue;
   element(left,'h4',category,'journal-category');
   const grid=element(left,'div',null,'journal-card-grid');
   for(const copy of entries){
    const card=FATE_CARD_ART[copy.cardId];
    const button=this.button(grid,card.name,'card:'+copy.uid,()=>{
     this.cardId=copy.uid;
     this.targetSlot=copy.slot;
    },{selected:this.cardId===copy.uid});
    button.className='journal-card-tile';
    button.prepend(art(button,card.compact));
    element(button,'small',copy.slot===null?'Unequipped':`Equipped · Slot ${copy.slot+1}`);
   }
  }
  const selected=copies.find(copy=>copy.uid===this.cardId);
  if(selected){
   const card=FATE_CARD_ART[selected.cardId];
   const detail=element(right,'div',null,'journal-card-detail');
   art(detail,card.full,`${card.name} full card artwork`);
   const text=element(detail,'div');
   element(text,'h3',card.name);
   element(text,'p',[card.description,fateRules(selected.cardId)].filter(Boolean).join(' '));
   element(text,'small',selected.slot===null?'Unequipped':`Equipped · Slot ${selected.slot+1}`);
   if(selected.slot!==null)this.button(text,'Unequip','unequip',()=>{
    unequipCard(s,selected.uid);
   },{persist:true});
  }else element(right,'p',copies.length?'Select a card to inspect it.':'Your cards will appear here.');
  element(right,'h3','Equipment');
  const slots=activeCardSlots(s,this.owner),grid=element(right,'div',null,'journal-equipment');
  slots.forEach((copy,index)=>{
   const card=FATE_CARD_ART[copy?.cardId];
   const button=this.button(grid,`Slot ${index+1}`,'slot:'+index,()=>{
    this.targetSlot=index;
    if(!selected&&copy)this.cardId=copy.uid;
   },{selected:this.targetSlot===index});
   if(card)art(button,card.compact);
   element(button,'small',card?.name??'Empty');
  });
  if(!selected||this.targetSlot===null||selected.slot===this.targetSlot)return;
  const occupied=slots[this.targetSlot];
  const verb=occupied?(selected.slot===null?'Replace':'Swap'):(selected.slot===null?'Equip to':'Move to');
  this.button(right,`${verb} slot ${this.targetSlot+1}`,'assign',()=>{
   equipCard(s,selected.uid,this.owner,this.targetSlot,{replace:true});
  },{persist:true});
 }
 items(s,left,right){
  names.forEach((name,index)=>{
   const page=index?right:left;
   element(page,'h3',name+'’s items');
   const items=Object.entries(s.personalItems[index]);
   if(!items.length)element(page,'p','No personal consumables.');
   for(const [id,n] of items){
    const item=CATALOG.find(entry=>entry.id===id);
    const row=element(page,'article');
    element(row,'h4',`${item?.name??id.replaceAll('_',' ')} × ${n}`);
    if(!item)continue;
    element(row,'p',item.effect);
    const change=itemChange(s,item,index);
    element(row,'small',`Actual: ${change>0?'+':''}${item.hp?displayHP(change)+' HP':change}`);
    this.button(row,`Use on ${name}`,`use:${index}:${id}`,()=>{
     if(item.fortune>0&&!globalThis.confirm('Increase Misfortune?'))return;
     useItem(s,item,index);
    },{persist:true,disabled:!change});
   }
  });
 }
 shared(s,left,right){
  element(left,'h3','Shared quest items');
  const entries=s.inventory.entries();
  if(!entries.length)element(left,'p','No key items collected.');
  for(const item of entries){
   this.button(left,`${item.name} × ${item.count}`,'item:'+item.id,()=>{if(this.selectedItem!==item.id)this.documentPage=0;this.selectedItem=item.id;},{selected:this.selectedItem===item.id});
  }
  const item=entries.find(entry=>entry.id===this.selectedItem);
  if(!item)return;
  element(right,'h3',item.name);
  const icon={wayfinders_compass:'/bad-luck-club/assets/wayfinders_compass.png',waterkeepers_charm:'/bad-luck-club/assets/waterkeepers_charm.webp'}[item.id];
  if(icon)art(right,icon,item.name).className='wayfinder-compass-icon';
  element(right,'p',item.description);
  if(item.id===CAMP_JOURNAL){
   element(right,'p',journalPages[this.documentPage].text,'journal-document');
   element(right,'small',`Page ${this.documentPage+1} / ${journalPages.length}`);
   this.button(right,'Previous page','document:prev',()=>this.documentPage--,{disabled:this.documentPage===0});
   this.button(right,'Next page','document:next',()=>this.documentPage++,{disabled:this.documentPage===journalPages.length-1});
  }
 }
 party(s,left,right){
  names.forEach((name,index)=>{
   const page=index?right:left;
   element(page,'h3',name);
   element(page,'p',`HP · ${displayHP(s.players[index].hp??PLAYER_MAX_HP)}/${displayHP(PLAYER_MAX_HP)}`);
   element(page,'p',`Misfortune ${fortuneMeter(s.players[index].combatMisfortune)}`);
   const set=activeCardSlots(s,index);
   element(page,'p',`Equipped · ${set.filter(Boolean).length}/${set.length}`);
  });
 }
 quests(s,left,right){
  element(left,'h3','Travel notes');
  const nib=s.quests.get(NIB_QUEST);
  if(nib.status==='active'){
   element(left,'h4','A Merchant’s Favor');
   element(left,'p','Find the missing Lucky Clover Coin around Nib’s shop.');
  }
  const records=Object.entries(s.quests.records).filter(([id,q])=>id!=='moss_broken_lift'&&q.status!=='not_discovered');
  if(!records.length)element(left,'p','No active quests.');
  for(const [id,q] of records)if(id!==DRIZZLE_QUEST)element(left,'p',`${id.replaceAll('_',' ')} · ${q.status}`);
  const moss=mossState(s);
  element(right,'h3','Moss’s Broken Lift');
  element(right,'p','Find three replacement parts and repair Moss’s old lift.');
  element(right,'p',moss.repairQuest);
  for(const id of MOSS_PARTS)element(right,'p',`${moss.installed[id]?'✓ Installed':s.inventory.has(id)?'✓ Acquired':'○ Find'} · ${ITEMS[id].name}`);
  if(moss.repairQuest==='ACTIVE'&&MOSS_PARTS.every(id=>moss.installed[id]))element(right,'p','Hold the two workshop handles together.');
  const drizzle=questEntries(s).find(q=>q.id===DRIZZLE_QUEST);
  if(drizzle){
   element(right,'h3',drizzle.title);
   element(right,'p',DRIZZLE_DESCRIPTION);
   element(right,'p',drizzle.detail);
  }
 }
}
