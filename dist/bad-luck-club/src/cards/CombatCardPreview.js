import {CARD_SLOTS} from './CardData.js';

export const COMBAT_CARD_PREVIEW='developerCardHud';

export function attachCombatCardPreview(scene,now,selectedSlots){
 const p1=['poison_mushroom','feather_shot','thorn_burst','falling_acorn','feather_guard','forest_remedy'];
 const p2=['curse_reversal','feather_guard','forest_remedy','falling_acorn','thorn_burst','poison_mushroom'];
 const preview={active:true,hands:[]};
 const set=count=>{
  preview.hands=[p1,p2].map((ids,owner)=>Array.from({length:CARD_SLOTS.active},(_,slot)=>
   slot<count?{owner,slot,cardId:ids[slot],readyAt:0}:null));
 };
 set(0);

 const panel=document.createElement('aside');
 panel.className='combat-card-preview';
 panel.setAttribute('aria-label','Combat Card HUD Test');
 const label=document.createElement('p');
 label.textContent='Combat Card HUD Test · Visual samples only. Saves and abilities are disabled.';
 panel.append(label);
 const addButton=(label,action)=>{
  const button=document.createElement('button');
  button.type='button';
  button.textContent=label;
  button.addEventListener('click',()=>{
   action(button);
   document.getElementById('game')?.focus({preventScroll:true});
  });
  panel.append(button);
 };
 for(const [label,count] of [['Empty',0],['One card',1],['Partial',3],['Full hands',6]])addButton(label,()=>set(count));
 addButton('Preview cooldown',()=>{
  for(const [owner,hand] of preview.hands.entries()){
   const copy=hand[selectedSlots[owner]]??hand.find(Boolean);
   if(copy){copy.readyAt=now()+10000;copy.previewCooldown=10;}
  }
 });
 addButton('End combat',button=>{
  preview.active=!preview.active;
  button.textContent=preview.active?'End combat':'Begin combat';
 });
 addButton('Return to Main Menu',()=>document.getElementById('return-to-title').click());
 document.body.append(panel);
 scene.events.once('shutdown',()=>panel.remove());
 return preview;
}
