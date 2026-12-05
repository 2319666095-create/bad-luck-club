import {anchorMushroom,mushroomShadows} from '../combat/BattlePresentation.js';
import {WorldScene} from './WorldScene.js?v=e442-1';
import {gameState,input,ui} from '../runtime.js';
import {stopPlayers} from '../systems/MovementController.js';
import {overlaps} from '../systems/physics.js';
import {FATE_CARD_ART} from '../cards/CardArtwork.js';
import {battleVortex} from '../combat/BattleVortex.js';
import {encounterState,battleSnapshot,INTRO_LINES,ENCOUNTER_ZONE} from '../combat/MushroomEncounter.js';
import {gateChime} from '../world/RegistrationScenery.js';
export class MushroomForestScene extends WorldScene {
 init(data={}){super.init(data);this.battleReturn=data.battleReturn??null;}
 create(){
  super.create();this.sporeStart=0;this.entrySporeView=null;this.encounter=encounterState(gameState);this.encounterStarted=false;this.retryRequired=this.battleReturn?.outcome==='lost';
  if(this.battleReturn){this.players.forEach((p,i)=>Object.assign(p,this.battleReturn.snapshot.positions[i]));stopPlayers(this.players);this.cameraController.update(this.players,0,true);}

  const resident=this.def.objects.find(o=>o.id==='mushroom');
  this.dialogueActors={Mushroom:{...resident,y:resident.y-80}};
  const mushroom=resident;
  const height=this.encounter.completed?122:150;
  const {cast,contact}=mushroomShadows(this,mushroom.x,mushroom.y,height/150);
  for(const shadow of [cast,contact])this.renderLayers.track('Grumpy Mushroom',shadow);
  const actor=this.add.image(mushroom.x,mushroom.y,'pass-grumpy.webp').setOrigin(.5,1).setDepth(mushroom.y+13);
  anchorMushroom(actor).setScale(height/actor.height);
  this.dialogueActors.Mushroom.sprite=actor;
  this.renderLayers.track('Grumpy Mushroom',actor);
  if(this.battleReturn?.outcome==='won'){
   this.transitioning=true;
   battleVortex(this,{reverse:true,onComplete:()=>{this.transitioning=false;gateChime(this);ui.startDialogue({name:'NEW CARD ACQUIRED',reward:'poison_mushroom',cancelable:false,lines:[`${FATE_CARD_ART.poison_mushroom.name} ×2 — ${FATE_CARD_ART.poison_mushroom.description}`],onComplete:()=>ui.say(`New cards acquired! Open your Journal to equip them. [${input.icon(0,'inventory')}] / [${input.icon(1,'inventory')}]`,8000)},0);}});
  }else if(this.retryRequired)ui.say('Both birds fell. Pre-battle state restored. Approach together and press E / Enter / A to retry.',10000);
 }
 enterDeveloperPreview(){if(this.def.developer)super.enterDeveloperPreview();}
 beginEncounter(owner=0){
  if(this.encounterStarted||this.encounter.completed||this.transitioning)return;
  this.encounterStarted=true;stopPlayers(this.players);
  ui.startDialogue({name:'Mushroom encounter',presentation:'bubble',cancelable:false,lines:INTRO_LINES,onComplete:()=>{
   this.saveSession();const snapshot=battleSnapshot(gameState,this.players);this.transitioning=true;input.clear(true);this.sporeStart=this.time.now;
   this.time.delayedCall(350,()=>battleVortex(this,{onComplete:()=>this.scene.start('mushroom-battle',{snapshot,forestPreview:this.previewSession})}));
  }},owner);
 }
 update(time,delta){
  super.update(time,delta);if(this.dialoguePreviewOnly||this.waterwayLayoutOnly||!this.encounter)return;
  if(this.encounterStarted && ui.dialogue.active){
   const mushroom=this.dialogueActors.Mushroom;
   const partyY=(this.players[0].y+this.players[1].y)/2;
   this.cameras.main.centerOn((this.players[0].x+this.players[1].x+mushroom.x)/3,(partyY+mushroom.y-165)/2);
  }
  if(this.sporeStart){this.entrySporeView??=this.add.graphics().setDepth(5000);const g=this.entrySporeView;g.clear();for(let i=0;i<8;i++){const t=(time-this.sporeStart)/1000;g.fillStyle(0xad83c8,Math.max(0,.7-t*.4));g.fillCircle(2800+Math.sin(i*5)*t*100,4185-t*55+Math.cos(i)*15,6+t*3);}}
  if(ui.paused||this.transitioning||this.encounter.completed||this.encounterStarted)return;
  const near=this.players.map(p=>overlaps(p,ENCOUNTER_ZONE));
  if(near.every(Boolean)){
   const actor=this.inputFrame.players.findIndex(p=>p.interact);
   if(!this.retryRequired||actor!==-1)this.beginEncounter(Math.max(0,actor));
   else ui.setStatus(`Try again · Both birds ready · [${input.icon(0,'confirm')}] / [${input.icon(1,'confirm')}]`);
  }else if(near.some(Boolean))ui.setStatus('Grumpy Mushroom guards the road. Bring both birds closer.');
 }
}
