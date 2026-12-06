import {CARDS,ensureCards,equipCard} from '../cards/CardData.js';
import {BATTLE_RULES} from './MushroomBattle.js';
import {clampCombatMisfortune} from '../state/CombatMisfortune.js';

export const FATE_COMBAT_LAB='fateCombatLab';
const labEnemyHP=120;
function placeTestBirds(players){
 players.forEach((bird,i)=>Object.assign(bird,{
  x:i?632:560,y:515,facing:{x:0,y:-1},
 }));
}
const playerNames=['Pip','Peb'];

export function seedLabCards(state){
 state.sharedCards=Object.fromEntries(Object.keys(CARDS).map(id=>[id,2]));
 state.cardCopies=[];
 ensureCards(state);
 const ids=Object.keys(CARDS);
 for(let player=0;player<2;player++){
  ids.slice(player?1:0,player?7:6).forEach((id,slot)=>{
   equipCard(state,state.cardCopies.find(copy=>copy.cardId===id&&copy.ownedBy===player).uid,player,slot);
  });
 }
}

export function attachFateCombatLab(scene,state){
 const battle=scene.battle;
 placeTestBirds(scene.players);
 // Keep a second Mushroom close enough to verify overlapping area hits.
 const dummy={...battle.enemy,id:'lab-mushroom',x:632,hp:labEnemyHP,maxHP:labEnemyHP};
 battle.enemy.hp=battle.enemy.maxHP=labEnemyHP;
 const enemyView=scene.add.image(dummy.x,dummy.y,'pass-grumpy.webp').setOrigin(.5,1);
 const resetEnemy=()=>Object.assign(dummy,{hp:labEnemyHP,flash:0});
 const panel=document.createElement('details');
 panel.className='fate-combat-lab';
 panel.open=true;
 const heading=document.createElement('summary');
 heading.textContent='Fate Card Combat Lab · Test only';
 panel.append(heading);
 const controls=document.createElement('div');
 panel.append(controls);
 const stats=document.createElement('output');
 controls.append(stats);
 function number(parent,label,value,max,step){
  const row=document.createElement('label');
  row.append(label+' ');
  const field=document.createElement('input');
  Object.assign(field,{type:'number',min:0,max,step,value});
  row.append(field);
  parent.append(row);
  return field;
 }
 const inputs=playerNames.map((name,i)=>{
  const row=document.createElement('div');
  controls.append(row);
  const bird=battle.birds[i];
  const hp=number(row,name+' HP',2,bird.maxHP,.25);
  const luck=number(row,'Bad Luck',0,15,.5);
  const card=document.createElement('select');
  card.setAttribute('aria-label',name+' selected-slot card');
  card.append(new Option('Swap selected slot…',''));
  for(const def of Object.values(CARDS))card.append(new Option(def.name,def.id));
  card.onchange=()=>{
   const copy=state.cardCopies.find(entry=>entry.cardId===card.value&&entry.ownedBy===i);
   if(copy)equipCard(state,copy.uid,i,scene.cardSystem.fans[i].index,{replace:true});
   card.value='';
   document.querySelector('#game').focus();
  };
  row.append(card);
  return {hp,luck};
 });
 const apply=document.createElement('button');
 apply.textContent='Reset arena / apply values';
 apply.onclick=()=>{
  scene.cardSystem.clearEffects();
  const next=scene.createBattle();
  next.enemy.hp=next.enemy.maxHP=labEnemyHP;
  placeTestBirds(scene.players);
  next.birds.forEach((bird,i)=>{
   const {hp,luck}=inputs[i];
   bird.hp=Math.min(bird.maxHP,Math.max(0,hp.valueAsNumber||0));
   bird.misfortune=clampCombatMisfortune(luck.valueAsNumber);
   if(!bird.hp)bird.down=BATTLE_RULES.knockoutSeconds;
  });
  Object.assign(battle,next);
  for(const copy of state.cardCopies)copy.readyAt=0;
  resetEnemy();
  document.querySelector('#game').focus();
 };
 const back=document.createElement('button');
 back.textContent='Return to Main Menu';
 back.onclick=()=>document.querySelector('#return-to-title').click();
 controls.append(apply,back);
 document.body.append(panel);
 scene.events.once('shutdown',()=>panel.remove());
 return {
  dummy,
  render(dt){
   dummy.flash=Math.max(0,dummy.flash-dt);
   enemyView.setDepth(dummy.y).setScale(.78).setVisible(dummy.hp>0);
   if(dummy.flash)enemyView.setTint(0xfad0a0);else enemyView.clearTint();
   const birds=battle.birds.map((bird,i)=>`${playerNames[i]} ${Number(bird.hp.toFixed(2))}/${bird.maxHP} · BL ${bird.misfortune} · Guard ${bird.guard?.capacity??0}`);
   const text=`Mushrooms ${battle.enemy.hp} / ${dummy.hp} HP · ${birds.join(' | ')}`;
   if(stats.textContent!==text)stats.textContent=text;
  },
 };
}
