import {worldPaperLabel} from '../ui/WorldPaperLabel.js';
import {gameAudio} from '../audio/GameAudio.js';
import {drawBattleEffects} from '../combat/BattlePresentation.js';
import {drawTreeEffects} from './TreeAttackEffects.js';
import {WorldScene} from './WorldScene.js';
import {UnluckyTree,TREE_ARENA,TREE_TEST} from '../combat/UnluckyTree.js';
import {seedLabCards} from '../combat/FateCombatLab.js';
import {CardSystem} from '../cards/CardSystem.js';
import {attachCardEffects} from '../cards/CardEffects.js';
import {attachCombatCardHud} from '../cards/CombatCardHud.js';
import {preloadFateEffects} from '../cards/FateEffects.js';
import {saveLocal} from '../state/LocalSave.js';
import {stopPlayers} from '../systems/MovementController.js';
import {gameState,input,ui} from '../runtime.js';

const script={
 intro:[['Unlucky Tree','Stay back. The roots no longer answer to me.'],['Peb','Watch the ground. We can get through this together.']],
 transition:[['Unlucky Tree','It’s stronger than I am. I can’t hold it back.'],['Pip','Then let’s give it something else to hold on to.']],
 victory:[['Unlucky Tree','At last… the forest can breathe again.'],['Peb','The roots are letting go of the Northern Gate.'],['Unlucky Tree','Go safely, little travelers.']],
};
const attackCues={
 'Root Sweep':'treeSweep','Root Eruption':'treeRoots','Falling Branches':'treeBranches',
 'Curse Spores':'mushroomSpores','Curse Burst':'treeBurst',
};
const images=['guardian','curse','restored'];
export class UnluckyTreeScene extends WorldScene {
 constructor(){super(TREE_ARENA);}
 preload(){
  super.preload();preloadFateEffects(this);
  for(const key of images)if(!this.textures.exists('tree-'+key))this.load.image('tree-'+key,'/bad-luck-club/assets/boss/'+key+'.webp');
 }
 create(){
  super.create();
  const camera=this.cameras.main;
  const resize=()=>{camera.removeBounds();camera.setZoom(Math.min(this.scale.width/1200,this.scale.height/675));camera.centerOn(600,337.5);};
  resize();this.scale.on('resize',resize);this.events.once('shutdown',()=>this.scale.off('resize',resize));
  this.plate=this.add.image(600,337.5,'tree-guardian').setDisplaySize(1200,675).setDepth(-100);
  this.markers=this.add.graphics().setDepth(250);
  this.peckEffects=this.add.graphics().setDepth(8500);
  this.test=ui.sessionMode==='developer'&&this.entry===TREE_TEST;
  this.progress=gameState.area(TREE_ARENA.id);
  this.restored=!this.test&&this.progress.purified;
  if(this.test)seedLabCards(gameState);
  this.battle=new UnluckyTree(this.players,gameState.players,this.geometry.solids);
  this.cards=new CardSystem(gameState,this.players,{combat:this.battle,peckClosesHand:true,cue:this.audioCue,
   targets:()=>[this.battle.enemy],solids:()=>this.geometry.solids,hit:(_,damage)=>this.battle.damageEnemy(damage)});
  this.drawCards=attachCardEffects(this,this.cards);
  this.drawHands=attachCombatCardHud(this,this.cards);
  this.stage=this.restored?'restored':'intro';
  if(this.restored)this.restore();
  else this.speak('intro',()=>{this.stage='fight';gameAudio('music','boss');});
 }
 speak(name,onComplete){
  this.cards.clearEffects();stopPlayers(this.players);
  ui.startDialogue({name:'Unlucky Tree',presentation:'important',sharedAdvance:true,cancelable:false,
   lines:script[name].map(([speaker,text])=>({speaker,text})),onComplete},0);
 }
 restore(){
  this.plate.setTexture('tree-restored').setDisplaySize(1200,675);
  this.battle.enemy.hp=0;this.battle.outcome='won';
  this.stage='restored';
  gameAudio('music','forest');
  if(!this.gate)this.gate=worldPaperLabel(this,935,194,'Northern Gate · Open',{fontSize:23,depth:8090});
 }
 finish(){
  this.restore();
  if(this.test){ui.setStatus('Tree restored · test save unchanged.');return;}
  this.progress.purified=true;this.progress.northernGateOpen=true;
  gameState.checkpoint={scene:this.def.id,entry:'start',positions:this.def.entries.start};
  saveLocal(gameState);
  parent.postMessage({type:'blc:chapter-ending'},location.origin);
 }
 resolveDefeat(retry){
  if(this.stage!=='lost'||this.transitioning)return;
  this.transitioning=true;input.clear(true);
  if(retry)this.scene.restart({entry:this.entry});
  else this.scene.start('woodland',{entry:'treeApproach'});
 }
 update(time,delta){
  if(!this.battle)return;
  const frame=input.poll();this.inputFrame=frame;
  const active=!ui.update(frame,this,time)&&this.stage==='fight';
  if(active){
   const dt=Math.min(.04,delta/1000);
   const commands=this.cards.process(frame.players,this.battle.birds.map(b=>b.hp>0));
   const before={phase:this.battle.enemy.phase,hp:this.battle.enemy.hp,
    birds:this.battle.birds.map(bird=>({hp:bird.hp,peck:bird.peck}))};
   this.battle.tick(dt,commands);
   if(!this.battle.outcome&&!this.battle.transition)this.cards.tick(dt);
   const enemy=this.battle.enemy;
   if(enemy.hp<before.hp)this.audioCue('hit');
   if(this.battle.birds.some((bird,i)=>bird.peck>before.birds[i].peck))this.audioCue('peck');
   if(this.battle.birds.some((bird,i)=>bird.hp<before.birds[i].hp))this.audioCue('damage');
   if(enemy.phase!==before.phase){
    if(enemy.phase==='recovery'&&before.phase==='warning')this.audioCue(attackCues[enemy.attack]);
    if(enemy.phase==='backfire')this.audioCue('treeBackfire');
   }
   if(this.battle.transition){
    this.stage='transition';this.plate.setTexture('tree-curse').setDisplaySize(1200,675);
    this.speak('transition',()=>{this.battle.unleash();this.stage='fight';});
   }else if(this.battle.outcome==='won'){
    this.restore();this.speak('victory',()=>this.finish());
   }else if(this.battle.outcome==='lost'){
    this.stage='lost';gameAudio('music','forest');this.cards.clearEffects();ui.setStatus('');
   }
  }else if(this.stage==='lost'&&!ui.paused){
   if(frame.players.some(p=>p.cancel)){this.resolveDefeat(false);return;}
   if(frame.players.some(p=>p.interact)){this.resolveDefeat(true);return;}
   }else if(this.stage==='restored'&&!ui.paused){
   if(frame.players.some(p=>p.interact)){
    this.scene.start('woodland',{entry:'treeApproach'});return;
   }
   ui.setStatus('Northern Gate open · E / Enter to return to the Northern Trail.');
  }else stopPlayers(this.players);
  const e=this.battle.enemy;
  this.markers.clear();
  for(const z of this.battle.zones){
   const purple=(z.attack??e.attack).startsWith('Curse'),color=purple?0xdb7bea:0xffb456;
   this.markers.fillStyle(color,.19).lineStyle(3,color,.94);
   if(z.angle!==undefined){
    const points=[{x:z.x,y:z.y},...Array.from({length:19},(_,i)=>{const a=z.angle-.96+i*1.92/18;return{x:z.x+Math.cos(a)*z.radius,y:z.y+Math.sin(a)*z.radius};})];
    this.markers.fillPoints(points,true).strokePoints(points,true);
   }else if(z.inner){
    this.markers.lineStyle(z.radius-z.inner,color,.17).strokeCircle(z.x,z.y,(z.radius+z.inner)/2).lineStyle(3,color,.95).strokeCircle(z.x,z.y,z.inner);
   }else this.markers.fillCircle(z.x,z.y,z.radius).strokeCircle(z.x,z.y,z.radius);
  }
  if(this.stage==='fight')drawTreeEffects(this.markers,this.battle);
  drawBattleEffects(this.peckEffects,{enemy:{},spores:[],effects:this.stage==='fight'?this.battle.effects:[]});
  if(this.stage==='fight')ui.setStatus(e.phase==='warning'?e.attack+(e.attack==='Curse Burst'?' · safe inside the inner ring':' · dodge the marked area'):e.phase==='backfire'?'Misfortune Backfire · strike now!':e.phase==='recovery'?'The guardian is exposed · peck or cast':`Face the roots · Pip [${input.icon(0,'peck')}] · Peb [${input.icon(1,'peck')}]`);
  this.players.forEach(p=>{p.render(time,p.moving);p.prompt.setVisible(false);});
  this.drawCards();this.drawHands(this.stage==='fight'&&!ui.paused,frame.players);
 }
}
