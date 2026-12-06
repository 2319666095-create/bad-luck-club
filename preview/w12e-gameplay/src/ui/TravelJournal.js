import {mossState,MOSS_PARTS} from '../systems/MossRepair.js';
import {TRAIL_MIX,NIB_QUEST} from '../systems/NibShop.js';
import {CATALOG,itemChange,useItem} from '../systems/NibCatalog.js';
import {DRIZZLE_QUEST,DRIZZLE_DESCRIPTION,questEntries} from '../state/QuestSystem.js';
import {ITEMS} from '../data/items.js';
import {fortuneMeter} from './FortuneMeter.js';
import {CARDS,CARD_SLOTS,CARD_ART_URL,ensureCards,equipped,equipCard,unequipCard} from '../cards/CardData.js';
import {saveLocal} from '../state/LocalSave.js';
const names=['Pip','Peb'];
export class TravelJournal {
 constructor(state){this.state=state;this.tab='Cards';this.signature='';}
 render(force=false){const s=this.state,copies=ensureCards(s),signature=JSON.stringify([this.tab,copies.map(({readyAt,...c})=>c),s.personalItems,s.inventory.counts,s.quests.records,s.moss,s.players.map(p=>[p.hp,p.combatMisfortune]),s.luckyPennies]);if(!force&&signature===this.signature)return;this.signature=signature;
 const root=document.getElementById('inventory-items'),tabs=document.getElementById('journal-tabs');root.replaceChildren();tabs.replaceChildren();
 const el=(tag,text,parent=root)=>{const n=document.createElement(tag);if(text)n.textContent=text;parent.append(n);return n;};
 const button=(text,fn,parent=root)=>{const n=el('button',text,parent);n.addEventListener('click',()=>{const buttons=Array.from(document.querySelectorAll('#inventory-view button')),index=buttons.indexOf(n);fn();saveLocal(s);this.render(true);const next=Array.from(document.querySelectorAll('#inventory-view button'));next[Math.max(0,Math.min(index,next.length-1))]?.focus();});return n;};
 for(const name of ['Cards','Items','Key Items','Party','Quests']){const b=button(name,()=>this.tab=name,tabs);b.setAttribute('aria-pressed',String(this.tab===name));}
 el('p',`Lucky Pennies · ${s.luckyPennies}`);
 const equipment=(owner,parent)=>{for(const category of Object.keys(CARD_SLOTS)){const list=equipped(s,owner,category);el('p',`${category==='active'?'Active':category==='fate'?'Fate Passive':'Exploration Passive'} · ${list.length}/${CARD_SLOTS[category]}`,parent);for(const c of list)button(`${CARDS[c.cardId].name} · Unequip`,()=>unequipCard(s,c.uid),parent);}};
 if(this.tab==='Cards'){
  if(!copies.length)el('p','No cards collected yet.');
  for(const def of Object.values(CARDS)){const owned=copies.filter(c=>c.cardId===def.id);if(!owned.length)continue;const article=el('article');article.className='journal-card';const img=el('img',null,article);img.src=CARD_ART_URL;img.alt=def.name;el('h3',`${def.name} × ${owned.length}`,article);el('small',def.category==='active'?'Active · Attack Card':def.category,article);el('p',def.description,article);
   for(const c of owned){el('p',`Copy ${c.uid.split(':')[1]} · ${c.owner===null?'Available':names[c.owner]+' · Slot '+(c.slot+1)}`,article);
    if(c.owner!==null)button(`Unequip from ${names[c.owner]}`,()=>unequipCard(s,c.uid),article);
    else for(let i=0;i<2;i++){const slot=Array.from({length:CARD_SLOTS[def.category]},(_,n)=>n).find(n=>!equipped(s,i,def.category).some(v=>v.slot===n));if(slot!==undefined)button(`Equip to ${names[i]}`,()=>equipCard(s,c.uid,i,slot),article);}
   }
  }
 }else if(this.tab==='Party'){
  const party=el('div');party.className='journal-party';names.forEach((name,i)=>{const box=el('article',null,party);el('h3',name,box);el('p','🪶'.repeat(s.players[i].hp??5),box);el('p',`Misfortune ${fortuneMeter(s.players[i].combatMisfortune)}`,box);equipment(i,box);});el('p','Assign available copies from Cards.');
 }else if(this.tab==='Items'){
  names.forEach((name,i)=>{el('h3',name);const items=Object.entries(s.personalItems[i]);if(!items.length)el('p','No personal consumables.');for(const [id,n] of items){const item=CATALOG.find(x=>x.id===id);if(!item){el('p',`${id.replaceAll('_',' ')} × ${n}`);continue;}const change=itemChange(s,item,i);el('p',`${item.name} × ${n} · ${item.effect} Actual: ${change>0?'+':''}${change}`);const use=button(`Use on ${name}`,()=>{if(item.fortune>0&&!globalThis.confirm('Increase Misfortune?'))return;useItem(s,item,i);});use.disabled=!change;}});
 }else if(this.tab==='Key Items'){
  const entries=s.inventory.entries();if(!entries.length)el('p','No key items collected.');for(const item of entries){const row=el('article');if(['wayfinders_compass','waterkeepers_charm'].includes(item.id)){row.classList.add('key-item-row');const icon=document.createElement('img');icon.src=item.id==='waterkeepers_charm'?'/bad-luck-club/assets/waterkeepers_charm.webp':'/bad-luck-club/assets/wayfinders_compass.png';icon.alt=item.id==='waterkeepers_charm'?"Waterkeeper's Charm":"Wayfinder's Compass";icon.className='wayfinder-compass-icon';row.append(icon);}const details=el('div',null,row);el('h3',`${item.name} × ${item.count}`,details);el('p',item.description,details);}
 }else{
  const nib=s.quests.get(NIB_QUEST);if(nib.status==='active'){el('h3','A Merchant’s Favor');el('p','Find the missing Lucky Clover Coin around Nib’s shop.');}
  const records=Object.entries(s.quests.records).filter(([id,q])=>id!=='moss_broken_lift'&&q.status!=='not_discovered');if(!records.length)el('p','No active quests.');for(const [id,q] of records)if(id!==DRIZZLE_QUEST)el('p',`${id.replaceAll('_',' ')} · ${q.status}`);const moss=mossState(s);el('h3',"Moss’s Broken Lift");el('p','Find three replacement parts and repair Moss’s old lift.');el('p',moss.repairQuest);for(const id of MOSS_PARTS)el('p',`${moss.installed[id]?'✓ Installed':s.inventory.has(id)?'✓ Acquired':'○ Find'} · ${ITEMS[id].name}`);if(moss.repairQuest==='ACTIVE'&&MOSS_PARTS.every(id=>moss.installed[id]))el('p','Hold the two workshop handles together.');const drizzle=questEntries(s).find(q=>q.id===DRIZZLE_QUEST);if(drizzle){el('h3',drizzle.title);el('p',DRIZZLE_DESCRIPTION);el('p',drizzle.detail);}
 }
 }
}
