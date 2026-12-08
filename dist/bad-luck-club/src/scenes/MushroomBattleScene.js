import {gameAudio} from '../audio/GameAudio.js';
import {preloadFateEffects} from '../cards/FateEffects.js';
import {attachFateCombatLab,FATE_COMBAT_LAB} from '../combat/FateCombatLab.js';
import {CardSystem} from '../cards/CardSystem.js';
import {attachCardEffects} from '../cards/CardEffects.js';
import {attachCombatCardHud} from '../cards/CombatCardHud.js';
import {attachCombatCardPreview,COMBAT_CARD_PREVIEW} from '../cards/CombatCardPreview.js';
import {saveLocal} from '../state/LocalSave.js';
import {WorldScene} from './WorldScene.js';
import {MUSHROOM_ARENA} from '../combat/BattleArena.js';
import {MushroomBattle} from '../combat/MushroomBattle.js';
import {battleVortex} from '../combat/BattleVortex.js';
import {commitVictory,VICTORY_LINES} from '../combat/MushroomEncounter.js';
import {mushroomShadows,renderMushroomArt,drawBattleEffects,drawStars} from '../combat/BattlePresentation.js';
import {stopPlayers} from '../systems/MovementController.js';
import {gameState,input,ui,inputDiagnostics} from '../runtime.js';
export class MushroomBattleScene extends WorldScene {
 constructor(){super(MUSHROOM_ARENA);}
 init(data={}){super.init(data);this.snapshot=data.snapshot;}
 preload(){super.preload();preloadFateEffects(this);}
 createBattle(){return new MushroomBattle(this.players,this.snapshot?.players??gameState.players,this.geometry.solids);}
 create(){
  super.create();this.outcomeElapsed=0;this.battle=this.createBattle();
  this.lab=ui.sessionMode==='developer'&&this.entry===FATE_COMBAT_LAB?attachFateCombatLab(this,gameState):null;
  this.enemyView=this.add.image(0,0,'pass-grumpy.webp').setOrigin(.5,1);this.shadows=mushroomShadows(this,0,0);this.effectsView=this.add.graphics().setDepth(-400);this.feedbackView=this.add.graphics().setDepth(8500);
  this.cardPreview=ui.sessionMode==='developer'&&this.entry===COMBAT_CARD_PREVIEW
   ?attachCombatCardPreview(this,()=>Date.now(),gameState.selectedCardSlots):null;
  const cardOptions={
   peckClosesHand:!this.cardPreview,cue:this.audioCue,
   combat:this.battle,
   targets:()=>this.lab?[this.battle.enemy,this.lab.dummy]:[this.battle.enemy],
   solids:()=>this.geometry.solids,
   hit:(target,damage)=>{if(damage>0)this.battle.damageEnemy(damage,target);},
  };
  if(this.cardPreview){
   cardOptions.visualOnly=true;
   cardOptions.slots=owner=>this.cardPreview.hands[owner];
  }
  this.cardSystem=new CardSystem(gameState,this.players,cardOptions);
  this.renderCards=attachCardEffects(this,this.cardSystem);
  this.renderCardHud=attachCombatCardHud(this,this.cardSystem);
  this.handledOutcome=false;this.dialogueActors={Mushroom:{...this.battle.enemy,sprite:this.enemyView}};
  this.resizeArena=()=>{const c=this.cameras.main,w=this.scale.width,h=this.scale.height;
   // Leave room for the existing HUD; keep the entire arena on one screen.
   const zoom=Math.min(w/1120,h/880);c.removeBounds();c.setViewport(0,0,w,h);c.setBackgroundColor(0x233932);c.setZoom(zoom);c.centerOn(560,440);
  };this.resizeArena();this.scale.on('resize',this.resizeArena);this.events.once('shutdown',()=>this.scale.off('resize',this.resizeArena));
  input.clear(true);this.cameras.main.fadeIn(180,0,0,0);
 }
 travel(){/* Arena exits only through a resolved battle. */}
 returnToForest(outcome){
  if(this.transitioning)return;this.transitioning=true;stopPlayers(this.players);input.clear(true);
  if(outcome==='won'){commitVictory(gameState,this.battle);saveLocal(gameState);}
  else if(this.snapshot)gameState.players=structuredClone(this.snapshot.players);
  const finish=()=>this.scene.start('woodland',{entry:'tutorial',forestPreview:this.previewSession,battleReturn:{outcome,snapshot:this.snapshot}});
  if(outcome==='won')battleVortex(this,{duration:450,onComplete:finish});
  else {this.cameras.main.once('camerafadeoutcomplete',finish);this.cameras.main.fadeOut(250,0,0,0);}
 }
 update(time,delta){
  if(!this.battle)return;
  const frame=input.poll();this.inputFrame=frame;const consumed=ui.update(frame,this,time),dt=Math.min(delta/1000,.04);
  if(consumed||this.transitioning)stopPlayers(this.players);
  else if(!this.battle.outcome){
   const active=this.cardPreview?.active??true;
   const commands=active?this.cardSystem.process(frame.players,this.battle.birds.map(bird=>bird.hp>0)):frame.players;
   if(!active)this.cardSystem.close();
   if(!this.cardPreview){
    const oldPeck=this.battle.birds.map(b=>b.peck);
    const oldHp=this.battle.birds.map(b=>b.hp);
    const oldLuck=this.battle.birds.map(b=>b.misfortune);
    const oldEnemyHp=this.battle.enemy.hp,oldPhase=this.battle.enemy.phase;
    this.battle.tick(dt,commands);
    if(!this.battle.outcome)this.cardSystem.tick(dt);
    if(this.battle.enemy.hp<oldEnemyHp)this.audioCue('hit');
    else if(this.battle.birds.some((b,i)=>b.peck>oldPeck[i]))this.audioCue('peck');
    if(this.battle.birds.some((b,i)=>b.hp<oldHp[i]))this.audioCue('damage');
    if(this.battle.birds.some((b,i)=>b.misfortune>oldLuck[i]))this.audioCue('badLuckRise');
    if(oldPhase!==this.battle.enemy.phase&&this.battle.enemy.phase==='recovery')this.audioCue(this.battle.enemy.attack==='spore'?'mushroomSpores':'mushroomImpact');
   }
  }
  if(consumed||this.transitioning||this.battle.outcome)this.cardSystem.close();
  if(this.battle.outcome||this.transitioning){this.cardSystem.clearEffects();this.battle.birds.forEach(bird=>delete bird.guard);}
  this.renderCards();
  this.lab?.render(dt);
  this.renderCardHud(!this.battle.outcome&&!this.transitioning&&(this.cardPreview?.active??true),frame.players);
  inputDiagnostics.update(input,this.players);
  this.players.forEach((p,i)=>{const b=this.battle.birds[i];p.render(time,p.moving);
   const lunge=b.hp&&b.dodge===0&&b.peck>.27?Math.sin(Math.PI*(.45-b.peck)/.18)*8:0;
   if(lunge){for(const part of [p.sprite,...p.feet]){part.x+=p.facing.x*lunge;part.y+=p.facing.y*lunge;}p.sprite.rotation+=p.facing.x*lunge*.012;}
   p.prompt.setVisible(false);p.sprite.setRotation(!b.hp?Math.PI/2:b.dodge>0?(i?-.3:.3):p.sprite.rotation);p.sprite.setAlpha(b.hp&&b.invulnerable>0?.55+.4*Math.abs(Math.sin(time/65)):1);});
  const e=this.battle.enemy;const hop=renderMushroomArt(this.enemyView,e,time);
  this.shadows.cast.setPosition(e.x+3,e.y+2).setScale(1+.12*hop).setAlpha(1-.32*hop);
  this.shadows.contact.setPosition(e.x,e.y).setAlpha(Math.max(0,1-hop*4));
  const g=this.feedbackView;g.clear();drawBattleEffects(this.effectsView,this.battle,g);
  this.players.forEach((p,i)=>{if(!this.battle.birds[i].hp)drawStars(g,p.x,p.y-50,time/1000);});
  if(this.lab){if(!consumed)ui.setStatus(this.battle.outcome?'Reset the arena to test again.':'Fate Card Combat Lab · isolated test state');return;}
  if(!this.cardPreview&&!consumed&&!this.transitioning)ui.setStatus(e.phase==='warning'?{hop:'Angry Hop · move away from the ring!',spore:'Spore Puff · keep clear of the clouds.',stomp:'Tantrum Stomp · step outside the ring!'}[e.attack]:e.phase==='recovery'?'Mushroom is recovering · a safe opening to attack.':`Dodge, then peck · Pip [${input.icon(0,'peck')}] · Peb [${input.icon(1,'peck')}]`);
  if(this.battle.outcome&&!this.handledOutcome&&!consumed&&!this.transitioning){
   this.outcomeElapsed=(this.outcomeElapsed??0)+dt;stopPlayers(this.players);
   if(this.outcomeElapsed>=(this.battle.outcome==='won'?.7:1.2)){
    this.handledOutcome=true;
    gameAudio('music','forest');
    this.audioCue(this.battle.outcome==='won'?'victory':'defeat');
    if(this.battle.outcome==='won')ui.startDialogue({presentation:'bubble',cancelable:false,lines:VICTORY_LINES,onComplete:()=>this.returnToForest('won')},0);
    else this.returnToForest('lost');
   }else if(this.battle.outcome==='lost')ui.setStatus('Both birds are down. Returning to the clearing…');
  }
 }
}
