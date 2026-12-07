import {CARDS,CARD_SLOTS} from './CardData.js';
import {FATE_CARD_ART,FATE_CARD_SHARED_ART} from './CardArtwork.js';

const slotCount=CARD_SLOTS.active;
const playerNames=['Pip','Peb'];

function makeSlot(index){
 const root=document.createElement('div');
 root.className='combat-card';
 const face=new Image();
 face.alt='';
 face.className='combat-card-face';
 const selected=new Image();
 selected.alt='';
 selected.className='combat-card-selection';
 selected.src=FATE_CARD_SHARED_ART.selected;
 const cooldown=new Image();
 cooldown.alt='';
 cooldown.className='combat-card-cooldown';
 cooldown.src=FATE_CARD_SHARED_ART.cooldown;
 const number=document.createElement('span');
 number.className='combat-slot-number';
 number.textContent=index+1;
 const timer=document.createElement('span');
 timer.className='combat-card-timer';
 root.append(face,selected,cooldown,number,timer);
 return {root,face,cooldown,timer,cardId:undefined};
}

export function attachCombatCardHud(scene,system){
 const layer=document.createElement('div');
 layer.className='combat-card-hud';
 layer.setAttribute('aria-hidden','true');
 const hands=playerNames.map(name=>{
  const hand=document.createElement('section');
  hand.className='combat-hand';
  hand.setAttribute('aria-label',name+' combat cards');
  const caption=document.createElement('span');
  caption.className='combat-hand-caption';
  const slots=Array.from({length:slotCount},(_,index)=>makeSlot(index));
  hand.append(...slots.map(slot=>slot.root),caption);
  layer.append(hand);
  return {hand,caption,slots};
 });
 document.body.append(layer);
 scene.events.once('shutdown',()=>layer.remove());

 return (active,commands)=>{
  if(layer.dataset.active!==String(active)){
   layer.dataset.active=String(active);
   layer.setAttribute('aria-hidden',String(!active));
  }
  if(!active)return;
  const now=system.now();
  hands.forEach(({hand,caption,slots},i)=>{
   const fan=system.fans[i],copies=system.slots(i),command=commands[i];
   hand.classList.toggle('selecting',fan.open);
   slots.forEach((view,index)=>{
    const copy=copies[index],cardId=copy?.cardId??null;
    const offset=(index-fan.index+slotCount+2)%slotCount-2;
    const distance=Math.abs(offset);
    const selected=distance===0;
    if(cardId!==view.cardId){
     const art=FATE_CARD_ART[cardId];
     if(art)view.face.src=art.compact;
     else view.face.removeAttribute('src');
     view.root.dataset.empty=String(!art);
     view.root.setAttribute('aria-label',`Slot ${index+1}: ${art?.name??'Empty'}`);
     view.cardId=cardId;
    }
    if(view.offset!==offset){
     view.root.style.setProperty('--offset',offset);
     view.root.style.setProperty('--distance',distance);
     view.root.style.zIndex=slotCount-distance;
     view.root.classList.toggle('selected',selected);
     view.root.setAttribute('aria-current',String(selected));
     view.offset=offset;
    }
    const remaining=Math.max(0,((copy?.readyAt??0)-now)/1000);
    const duration=copy?.previewCooldown??CARDS[cardId]?.cooldown??0;
    view.root.classList.toggle('cooling',remaining>0);
    const progress=duration>0?Math.min(1,remaining/duration):0;
    if(progress!==view.progress){
     view.cooldown.style.clipPath=`inset(0 0 ${(1-progress)*100}% 0)`;
     view.progress=progress;
    }
    const timer=remaining>0?remaining.toFixed(1)+'s':'';
    if(view.timer.textContent!==timer)view.timer.textContent=timer;
   });
   const isAlly=CARDS[copies[fan.index]?.cardId]?.targeting==='ally';
   const targetHint=isAlly?` · Target: ${playerNames[fan.partner?1-i:i]} [${command.icons?.special}]`:'';
   const browse=command.keyboardCluster===0?'A / D':command.keyboardCluster===1?'← / →':'Stick / D-pad';
   const hint=command.connected===false?'Reconnect controller':fan.open?`${system.visualOnly?'Visual only':`[${command.icons?.confirm}] Cast${targetHint}`} · ${browse} Browse · [${command.icons?.fan}] Close`:`[${command.icons?.fan}] Select`;
   const selectedName=FATE_CARD_ART[copies[fan.index]?.cardId]?.name??'Empty';
   const message=system.messages[i];
   const text=`${playerNames[i]} · ${fan.index+1}/${slotCount} · ${selectedName} · ${message?.until>now?message.text:hint}`;
   if(caption.textContent!==text)caption.textContent=text;
  });
 };
}
