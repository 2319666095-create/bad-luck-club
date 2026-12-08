import {gameAudio} from '../audio/GameAudio.js';
import {musicForScene} from '../audio/Catalog.js';
import {attachDialoguePreview} from '../ui/DialoguePreview.js';
import {basementStory} from '../data/dialogues.js';
import {atticComplete} from '../systems/MossAtticPuzzle.js';
import {preloadBasementArt} from '../world/BasementArt.js';
import {preloadChapterTerrain} from '../world/ChapterTerrain.js?v=w12d3-bg';
import {shopState,NIB_QUEST} from '../systems/NibCatalog.js';
import {preloadArt,registerArt} from '../art/ArtAssets.js';
import {promptLabel} from '../ui/Presentation.js?v=e333b-1';
import {CARDS,activeCardSlots} from '../cards/CardData.js';
import {CardSystem} from '../cards/CardSystem.js';
import {attachCardEffects} from '../cards/CardEffects.js';
import {saveLocal} from '../state/LocalSave.js';
import {canOccupy} from '../systems/physics.js';
import { interactionPrompt, previewArrival } from '../systems/Onboarding.js';
import { EXPLORATION as C } from '../systems/ExplorationConfig.js';
import Phaser from 'phaser';
import { Bird } from '../entities/Bird.js';
import { CooperativeGate } from '../systems/CooperativeGate.js';
import { CameraController } from '../systems/CameraController.js?v=w12d3';
import { TransitionSystem, playersInZone } from '../systems/TransitionSystem.js';
import { movePlayers, stopPlayers } from '../systems/MovementController.js';
import { WorldObjects } from '../systems/WorldObjects.js?v=e53-1';
import { buildRuntimeGeometry } from '../world/geometry.js?v=e442d-1';
import { createPlaceholderBirds, GreyboxRenderer } from '../world/GreyboxRenderer.js?v=w12d3-bg';
import { gameState, input, ui, inputDiagnostics } from '../runtime.js';
import { hazelAccepted,waterwayBasinFilled,waterwayGateOpened } from '../state/QuestSystem.js?v=e53-1';
import {BasinCooperation,BASIN_STATIONS,basinFillingAvailable,isBasinStation} from '../systems/WaterwayBasinCooperation.js?v=e53-1';
import {WaterwayGateCooperation,GATE_STATIONS,gateOperationAvailable,isGateStation,waterwayGateDialogue} from '../systems/WaterwayGateCooperation.js?v=e53-1';
import {drizzleInvited,acceptDrizzleInvitation} from '../systems/DrizzleEncounter.js';
import {compassReaction} from '../systems/HazelDelivery.js';
import {discoverOverworldCamp} from '../world/ForgottenCamp.js';
import {campNarrative,CampLogCooperation} from '../systems/CampInvestigation.js';
import {WaterwayRaincloud,drawRainBasinRing,rainBasinDialogue} from '../systems/WaterwayRaincloud.js?v=e6-1';
import {PersonalRainclouds} from '../world/PersonalRaincloud.js';
import {attachRaincloudTestFlower} from '../world/RaincloudTestFlower.js';
import {attachOfficialRaincloud} from '../world/OfficialRaincloudScene.js';
import {attachHazelWatermark} from '../world/HazelWatermark.js';
import {attachChestArtPreview,setChestArtOpen,animateChestAction} from '../systems/ChestArtPreview.js?v=e333c-1';
import {isWaterwayLayoutPreview,drawWaterwayLayoutPreview} from '../world/WaterwayLayoutPreview.js';
import {isWaterwayVisualEntry,waterwayVisualState,verifyWaterwayMovement,drawWaterwayCollisionDiagnostic,preloadWaterway,drawWaterway,createBasinFillingVisuals,WATERWAY_PUDDLE,WATERWAY_BRIDGE} from '../world/WaterwayEnvironment.js?v=e53-1';
import {preloadMossPreview,drawMossPreview} from '../world/MossArtPreview.js';
export class WorldScene extends Phaser.Scene {
 constructor(def){super(def.id);this.def=def;this.audioCue=id=>gameAudio('cue',id);}
 init(data={}){this.previewSession=Boolean(data.forestPreview);this.fadeArrival=Boolean(data.fadeArrival);this.entry=data.entry??this.bootEntry??Object.keys(this.def.entries)[0];this.waterwayMarkerPreview=isWaterwayLayoutPreview(ui.sessionMode,this.def.id,this.entry);this.waterwayEnvironmentPreview=ui.sessionMode==='developer'&&this.def.id==='woodland'&&isWaterwayVisualEntry(this.entry);this.waterwayLayoutOnly=this.waterwayMarkerPreview||this.waterwayEnvironmentPreview;this.waterwayState=waterwayVisualState(ui.sessionMode,this.entry,gameState);this.chestPreviewOnly=this.def.id==='drizzle-hut'&&this.entry==='developerChestPreview';this.chestPreviewOpen=false;this.drizzleChestView=null;}
 preload(){preloadChapterTerrain(this);preloadArt(this);if(!this.waterwayMarkerPreview)preloadWaterway(this);preloadMossPreview(this);preloadBasementArt(this);}
 create(){
  if(this.def.id==='drizzle-hut'&&!this.chestPreviewOnly)acceptDrizzleInvitation(gameState);
  registerArt(this);
  const def=this.def;this.dialogueActors=def.id==='nib-shop'?{Nib:def.objects.find(o=>o.id==='nib-inside')}:{};this.mossLayout=['woodland','forgotten-camp'].includes(def.id)?this.cache.tilemap.get('ground-map-'+def.id)?.data:null;this.geometry=buildRuntimeGeometry(def,this.mossLayout,this.waterwayMarkerPreview);this.areaState=gameState.area(def.id);if(!this.chestPreviewOnly&&!this.waterwayLayoutOnly&&!def.mossArtPreview)gameState.visit(def.id);
  createPlaceholderBirds(this);this.renderer=new GreyboxRenderer(this,def,this.geometry);if(def.id==='woodland'&&!this.waterwayMarkerPreview)drawWaterway(this,this.waterwayLayoutOnly?this.waterwayState:'initial');
  const spawns=def.entries[this.entry]??Object.values(def.entries)[0];this.players=spawns.map((p,i)=>new Bird(this,p,i,gameState.players[i]));
  this.ambienceKey=this.audioEnvironment();
  gameAudio('scene',{music:musicForScene(def),environment:this.ambienceKey});
  this.events.on('postupdate',this.updateAmbience,this);
  this.events.once('shutdown',()=>this.events.off('postupdate',this.updateAmbience,this));
  if(gameState.resumePending&&gameState.checkpoint?.scene===def.id){const positions=gameState.checkpoint.positions;if(Array.isArray(positions)&&positions.length===2&&positions.every((p,i)=>Number.isFinite(p.x)&&Number.isFinite(p.y)&&canOccupy({...this.players[i],...p},this.geometry.solids)))this.players.forEach((p,i)=>Object.assign(p,positions[i]));gameState.resumePending=false;}
  this.puzzle=def.puzzle?new CooperativeGate(def.puzzle.plates):null;if(this.puzzle)this.puzzle.solved=this.areaState.solved;
  this.crates=(def.crates??[]).map(c=>({...c,...(this.areaState.crates[c.id]??{})}));
  this.worldObjects=new WorldObjects(def,gameState,this.geometry,this.crates,{waterwayInvestigation:!this.waterwayLayoutOnly});this.worldObjects.beginFrame(this.players);this.interactions=this.worldObjects.registry;
  this.basinCoop=null;this.gateCoop=null;this.rainBasin=null;this.rainBasinRing=null;this.basinVisuals=null;this.basinMarker=null;
  if(def.id==='woodland'&&!this.waterwayLayoutOnly){this.basinVisuals=createBasinFillingVisuals(this,'initial');this.basinVisuals.update(false,waterwayBasinFilled(gameState),waterwayGateOpened(gameState));this.basinMarker=this.add.graphics().setDepth(8090);this.basinCoop=new BasinCooperation(gameState,{say:line=>ui.say(line,3500),complete:()=>{this.waterwayState='filled';this.saveSession();}});this.gateCoop=new WaterwayGateCooperation(gameState,{complete:()=>{this.waterwayState='restored';this.basinVisuals.update(false,true,true);this.saveSession();stopPlayers(this.players);this.players.forEach(p=>p.prompt.setVisible(false));ui.startDialogue(waterwayGateDialogue(),0);}});}
  this.waterwayCollisionActive=def.id==='woodland'&&!this.waterwayMarkerPreview;
  if(this.waterwayCollisionActive)this.waterwayCollisionReport={count:verifyWaterwayMovement(this.worldObjects.solids()),movementFrames:0};
  if(def.id==='drizzle-hut'&&!this.chestPreviewOnly)setChestArtOpen(this,this.worldObjects.chestOpen);
  this.ui=ui;this.campCoop=def.id==='woodland'?new CampLogCooperation(this,gameState):null;if(this.campCoop)this.worldObjects.campCoop=this.campCoop;
  this.transitions=new TransitionSystem(def.portals);this.transitioning=false;this.finalTime=0;
  this.cameraController=new CameraController(this,this.geometry,this.players);this.peckMarker=this.add.graphics().setDepth(8500);this.campMarker=this.add.graphics().setDepth(8100);ui.setArea(def);ui.setStatus('');
  if(!def.battle){const stump=this.sporeStump=def.props.find(p=>p.id==='old-spore-stump');this.cardSystem=new CardSystem(gameState,this.players,{slots:i=>activeCardSlots(gameState,i).map(copy=>copy?.cardId==='poison_mushroom'?copy:null),cue:this.audioCue,targets:()=>stump?[{...stump,kind:'environment'}]:[],solids:()=>this.worldObjects.solids(),hit:()=>{this.stumpHitUntil=this.time.now+350;}});this.renderCards=attachCardEffects(this,this.cardSystem);this.elementReady=[0,0];this.stumpReaction=this.add.graphics().setDepth(7800);}
  this.players.forEach(p=>p.render(0,false));this.renderer.update(this.puzzle,this.crates);this.renderer.updateObjects(this.worldObjects);
  if(this.chestPreviewOnly)attachChestArtPreview(this,ui);
  if(this.waterwayMarkerPreview){drawWaterwayLayoutPreview(this);ui.say('E4.2 layout only · ORANGE footprint · CYAN radius · GREEN approach · no interaction or save changes',10000);}
  if(this.waterwayEnvironmentPreview)ui.say('E4.4 visual preview: '+this.waterwayState.toUpperCase()+' · walk only · no puzzle or save changes',10000);
  if(def.mossArtPreview){drawMossPreview(this);ui.say('W1.2D static art preview · walk and use the existing paired return · no save writes',9000);document.getElementById('game').focus({preventScroll:true});return;}
  if(this.waterwayLayoutOnly){document.getElementById('game').focus({preventScroll:true});return;}
  this.personalRainclouds=new PersonalRainclouds(this,gameState,this.players);
  if(this.basinCoop){this.rainBasinRing=this.add.graphics().setDepth(8089);this.rainBasin=new WaterwayRaincloud(gameState,{say:line=>ui.say(line,3500),complete:owner=>{this.basinCoop.reset();this.waterwayState='filled';this.basinVisuals.update(false,true,false);this.rainBasinRing.clear();this.saveSession();stopPlayers(this.players);this.players.forEach(p=>p.prompt.setVisible(false));ui.startDialogue(rainBasinDialogue(owner),owner);}});}
  this.raincloudTestFlower=attachRaincloudTestFlower(this,ui);
  this.officialRaincloudTutorial=attachOfficialRaincloud(this,ui,gameState);
  this.hazelWatermark=attachHazelWatermark(this,ui,gameState);
  if(def.id==='woodland'){this.add.text(2800,3980,'DEVELOPER PREVIEW RETURN · BOTH BIRDS',{fontSize:'17px',color:'#f3df9b',backgroundColor:'#263529'}).setOrigin(.5).setDepth(8000).setVisible(Boolean(this.previewSession));}
  if(this.fadeArrival)this.cameras.main.fadeIn(250,0,0,0);
  document.getElementById('game').focus({preventScroll:true});
  const tutorial=gameState.area('registration').tutorial;
  if(def.id==='woodland'&&tutorial?.showChapterTitle){tutorial.showChapterTitle=false;tutorial.titleSeen=true;ui.say('CHAPTER 1 — THE CROOKED FOREST',6500);}
  if(this.dialoguePreviewOnly)this.dialoguePreview=attachDialoguePreview(this,ui);
  if(def.developer&&!ui.onboarded){ui.onboarded=true;ui.openPanel('controls');}
  if(this.canPlayBasementStory()){
   const arrival=basementStory(gameState,'arrival',()=>this.saveSession());
   if(arrival)ui.startDialogue(arrival,0);
  }
 }
 canPlayBasementStory(){
  return this.def.id==='moss-basement'&&this.entry==='hatch'&&(ui.sessionMode!=='developer'||ui.basementStoryTest)&&atticComplete(gameState);
 }
 enterDeveloperPreview(){
  if(this.def.id!=='woodland')return;
  const arrivals=previewArrival(this.def,this.players);
  this.players.forEach((p,i)=>{p.x=arrivals[i].x;p.y=arrivals[i].y;});stopPlayers(this.players);
  this.previewSession=true;this.add.text(2800,3980,'DEVELOPER PREVIEW RETURN · BOTH BIRDS',{fontSize:'17px',color:'#f3df9b',backgroundColor:'#263529'}).setOrigin(.5).setDepth(8000);ui.show(null);ui.say('DEVELOPER PREVIEW: both birds moved to Crooked Crossroads. Normal gate stays locked; no quest, victory or ability unlocks. M: map. Return south to leave.',12000);
 }
 saveSession(){if(this.chestPreviewOnly||this.waterwayLayoutOnly||this.def.mossArtPreview)return;gameState.savePlayers(this.players);for(const c of this.crates)this.areaState.crates[c.id]={x:c.x,y:c.y};if(this.puzzle)this.areaState.solved=this.puzzle.solved;if(!this.def.battle){gameState.checkpoint={scene:this.def.id,entry:this.entry,positions:this.players.map(p=>({x:p.x,y:p.y}))};saveLocal(gameState);}}
 resetBasinCooperation(){if(!this.basinCoop)return;const wasActive=Boolean(this.basinCoop.status()||this.gateCoop?.status()||this.rainBasin?.status());this.basinCoop.reset();this.gateCoop?.reset();this.rainBasin?.reset();this.rainBasinRing?.clear();this.basinMarker.clear();this.basinVisuals.update(false,waterwayBasinFilled(gameState),waterwayGateOpened(gameState));if(wasActive)ui.setStatus('');}
 updateBasinCooperation(commands,dt){if(!this.basinCoop)return;
  const basin=this.basinCoop,gate=this.gateCoop,gateAvailable=gateOperationAvailable(gameState),coop=gateAvailable?gate:basin,stations=gateAvailable?GATE_STATIONS:BASIN_STATIONS;
  (gateAvailable?basin:gate).reset();coop.update(this.players,commands,p=>this.worldObjects.target(p),dt);
  // Normal cooperation wins a same-frame tie: its idempotent commit runs first.
  const active=i=>this.personalRainclouds?.isActive(i)===true;
  this.rainBasin?.update(this.players,active,dt);if(this.rainBasinRing)drawRainBasinRing(this.rainBasinRing,this.rainBasin,gameState,this.players,active);ui.badLuckReminder?.render(ui);
  this.basinVisuals.update(basin.active,waterwayBasinFilled(gameState),waterwayGateOpened(gameState));const g=this.basinMarker;g.clear();
  if(!basinFillingAvailable(gameState)&&!gateOperationAvailable(gameState))return;
  for(const [i,s] of stations.entries()){if(!this.players.some(p=>Math.hypot(p.x-s.x,p.y-s.y)<160))continue;const held=coop.roles.includes(i),color=held?0x86dcce:0xe6d7a4;g.lineStyle(2,color,.85).strokeEllipse(s.x,s.y,44,24);if(held)g.fillStyle(color,.22).fillEllipse(s.x,s.y,44,24);}
 }
 travel(portal,bossConfirmed=false){
  if(portal.id==='drizzle-entry'&&!drizzleInvited(gameState))return;
  if(this.transitioning)return;
  if(portal.id==='tree-arena'&&!bossConfirmed&&!gameState.areas['unlucky-tree']?.purified){
   const owner=Math.max(0,this.inputFrame.players.findIndex(p=>p.interact));
   stopPlayers(this.players);
   const opened=ui.startDialogue({name:'Before You Enter',presentation:'important',cancelable:false,
    lines:['The Unlucky Tree is up ahead. If you want more options in battle, visit Nib’s Shop to buy Fate Cards and equip them in your Travel Journal.'],
    choices:[{label:'Keep preparing',onSelect:()=>{this.transitions.locked=false;}},{label:'Enter the arena',onSelect:()=>this.travel(portal,true)}]},owner);
   if(!opened)this.transitions.locked=false;
   return;
  }
  if(portal.id==='basement-return'&&this.canPlayBasementStory()){
   const departure=basementStory(gameState,'departure',()=>this.travel(portal));
   if(departure){
    if(!ui.startDialogue(departure,0))this.transitions.locked=false;
    return;
   }
  }
  this.resetBasinCooperation();this.transitioning=true;if(portal.interactive)this.audioCue('door');this.saveSession();stopPlayers(this.players);input.clear(true);
  this.cardSystem?.close();const fade=this.def.tutorial||portal.target==='registration',start=()=>this.scene.start(portal.target,{entry:portal.entry,forestPreview:this.previewSession,fadeArrival:fade});
  if(fade){this.cameras.main.once('camerafadeoutcomplete',start);this.cameras.main.fadeOut(250,0,0,0);}else start();
 }
 audioEnvironment(){
  const def=this.def;
  if(def.battle)return null;
  if(this.players.some((_,i)=>this.personalRainclouds?.isActive(i)))return 'rain';
  if(def.id==='woodland'){
   const creek=def.objects.find(object=>object.id==='drizzle');
   const near=[WATERWAY_PUDDLE,WATERWAY_BRIDGE,creek].filter(Boolean);
   const radius=this.ambienceKey==='water'?470:385;
   if(this.players.some(bird=>near.some(point=>Math.hypot(bird.x-point.x,bird.y-point.y)<radius)))return 'water';
  }
  return musicForScene(def)==='interior'||['cave','archives'].includes(def.id)?'interior':'forest';
 }
 updateAmbience(){
  const next=this.audioEnvironment();
  if(next===this.ambienceKey)return;
  this.ambienceKey=next;
  gameAudio('environment',next);
 }
 renderActionMarkers(time){this.peckMarker.clear();for(const p of this.players)if((p.peckFlashUntil??0)>time){this.peckMarker.lineStyle(3,p.index?0x94d4f2:0xf2dd87);this.peckMarker.lineBetween(p.x,p.y-12,p.x+p.facing.x*60,p.y-12+p.facing.y*60);}}
 moveFrame(commands,dt){
  this.worldObjects.beginFrame(this.players);const solids=this.worldObjects.solids();
  if(this.waterwayCollisionActive){this.waterwayCollisionReport.count=verifyWaterwayMovement(solids);this.waterwayCollisionReport.movementFrames++;}
  movePlayers(this.players,commands,dt,solids,this.cameraController.limits);
  if(this.waterwayCollisionActive)drawWaterwayCollisionDiagnostic(this,solids);
 }
 update(time,delta){
  const dt=Math.min(delta/1000,.04),frame=input.poll();this.inputFrame=frame;const uiConsumed=ui.update(frame,this,time);
  if(uiConsumed||this.transitioning){this.resetBasinCooperation();this.cardSystem?.close();this.renderCards?.();stopPlayers(this.players);inputDiagnostics.update(input,this.players);this.players.forEach(p=>{p.prompt.setVisible(false);p.render(time,false);});this.peckMarker.clear();this.cameraController.update(this.players,dt);return;}
  if(this.dialoguePreviewOnly){
   this.worldObjects.beginFrame(this.players);
   movePlayers(this.players,frame.players,dt,this.worldObjects.solids(),this.cameraController.limits);
   this.players.forEach(p=>{p.render(time,p.moving);p.prompt.setVisible(false);});
   this.cameraController.update(this.players,dt);
   return;
  }
  if(this.def.mossArtPreview){this.moveFrame(frame.players,dt);this.players.forEach(p=>{p.render(time,p.moving);p.prompt.setVisible(false);});const door=this.transitions.readyDoor(this.players);if(door){this.players.forEach(p=>p.prompt.setText('Return · '+input.icon(p.index,'confirm')).setVisible(true));if(frame.players.some(c=>c.interact)){const portal=this.transitions.request(door.id,this.players);if(portal){this.travel(portal);return;}}}this.renderer.update(this.puzzle,this.crates);this.cameraController.update(this.players,dt);return;}
  if(this.waterwayLayoutOnly){this.moveFrame(frame.players,dt);this.players.forEach(p=>{p.render(time,p.moving);const target=this.waterwayEnvironmentPreview?this.worldObjects.target(p):null;p.prompt.setText(target?.id==='puddle'?'['+input.icon(p.index,'confirm')+'] Talk':'').setVisible(target?.id==='puddle');});if(this.waterwayEnvironmentPreview)for(const p of this.players)if(frame.players[p.index]?.interact&&this.worldObjects.target(p)?.id==='puddle')ui.handleResult(this.worldObjects.act(p,'interact',time/1000),p);this.renderer.update(this.puzzle,this.crates);this.renderer.updateObjects(this.worldObjects);this.cameraController.update(this.players,dt);ui.setStatus(this.waterwayEnvironmentPreview?'E4.4.2D WATERWAY · '+this.waterwayState.toUpperCase()+' · collision verified · no save changes':'E4.2 LAYOUT PREVIEW · walk only · no collisions added · no save changes');return;}
  if(this.campCoop?.moving){this.resetBasinCooperation();this.campCoop.update(dt);stopPlayers(this.players);this.players.forEach(p=>p.render(time,false));this.renderer.updateObjects(this.worldObjects);this.cameraController.update(this.players,dt);ui.setStatus(this.campCoop.status());return;}
  if(this.cardSystem){
   const canPractice=this.players.map((p,i)=>this.sporeStump&&this.cardSystem.slots(i).some(Boolean)&&Math.hypot(p.x-this.sporeStump.x,p.y-this.sporeStump.y)<=CARDS.poison_mushroom.effect.range);
   frame.players=this.cardSystem.process(frame.players,undefined,canPractice);
  }
  this.moveFrame(frame.players,dt);
  if(this.chestPreviewOnly){this.players.forEach(p=>{p.render(time,p.moving);p.prompt.setVisible(false);});this.renderer.update(this.puzzle,this.crates);this.renderer.updateObjects(this.worldObjects);this.cameraController.update(this.players,dt);return;}
  if(this.def.id==='woodland'&&discoverOverworldCamp(gameState,this.players)){ui.notify('Discovered: Forgotten Camp');saveLocal(gameState);}
  if(this.def.id==='woodland'){const story=campNarrative(gameState,this.players,message=>ui.notify(message));if(story&&ui.startDialogue(story,0)){stopPlayers(this.players);return;}}
  const candidateDoor=this.transitions.readyDoor(this.players);
  const hazelAccess=gameState.area('hazel-treehouse').accessGranted===true||hazelAccepted(gameState);
  const readyDoor=(candidateDoor?.id==='hazel-entry'&&!hazelAccess)||(candidateDoor?.id==='drizzle-entry'&&!drizzleInvited(gameState))?null:candidateDoor;
  if(readyDoor&&frame.players.some(cmd=>cmd.interact)){const portal=this.transitions.request(readyDoor.id,this.players);if(portal){this.travel(portal);return;}}
  if(['woodland','nib-shop'].includes(this.def.id)){
   const shop=shopState(gameState),quest=gameState.quests.get(NIB_QUEST),nib=this.def.objects.find(o=>o.id==='nib');
   const first=!shop.route&&quest.status==='not_discovered';
   const outside=first&&this.def.id==='woodland'&&!readyDoor&&nib&&this.players.every(p=>Math.hypot(p.x-nib.x,p.y-nib.y)<145);
   const inside=first&&this.def.id==='nib-shop';
   if(outside||inside){ui.handleResult({nibGreeting:true},this.players[0]);stopPlayers(this.players);return;}
  }
  this.players.forEach((p,i)=>{p.render(time,p.moving);const target=this.worldObjects.target(p);p.prompt.setText(readyDoor?`[${input.icon(i,'confirm')}] ${readyDoor.id==='drizzle-exit'?'Exit':'Enter together'}`:target?`[${input.icon(i,'confirm')}] ${(isBasinStation(target)||isGateStation(target))?'Hold · ':''}${promptLabel(target)}`:'').setVisible(Boolean(readyDoor||target));});
  for(let i=0;i<this.players.length;i++){
   const p=this.players[i],cmd=frame.players[i];if(cmd.special&&this.cardSystem){if(time>=this.elementReady[i]){this.elementReady[i]=time+4000;this.cardSystem.element(i,p.facing);}continue;}if(cmd.peck||cmd.interact||cmd.special){if(cmd.peck&&!this.def.review){p.peckFlashUntil=time+140;this.audioCue('peck');}const result=this.worldObjects.act(p,cmd.special?'special':cmd.peck?'peck':'interact',time/1000);if(result.target)p.interactions++;if(cmd.peck&&result.success)this.audioCue('hit');if(result.success&&result.chestOpen!==undefined){animateChestAction(this,result);this.saveSession();}if(result.travel){const portal=this.transitions.request(result.travel,this.players);if(portal){this.travel(portal);return;}ui.say(`Bring BOTH birds into the entrance, then [${input.icon(i,'confirm')}].`);}else ui.handleResult(result,p);if(ui.paused){stopPlayers(this.players);this.players.forEach(v=>v.prompt.setVisible(false));break;}}
  }
  if(ui.paused)this.resetBasinCooperation();else {if(delta>150)this.resetBasinCooperation();this.updateBasinCooperation(frame.players,delta>150?0:dt);}
  if(this.cardSystem){this.cardSystem.tick(dt);this.renderCards();const stumpGuide=this.sporeStump;
   if(stumpGuide)this.players.forEach((p,i)=>{
    if(Math.hypot(p.x-stumpGuide.x,p.y-stumpGuide.y)>CARDS.poison_mushroom.effect.range)return;
    const fan=this.cardSystem.fans[i],copy=this.cardSystem.slots(i)[fan.index],message=this.cardSystem.messages[i];
    if(fan.open){
     const slot=copy?CARDS[copy.cardId].name:'Empty slot';
     p.prompt.setText(`Slot ${fan.index+1} · ${slot} · [${input.icon(i,'confirm')}]`).setVisible(true);
    }else if(message?.until>this.cardSystem.now())p.prompt.setText(message.text).setVisible(true);
    else if(Math.hypot(p.x-stumpGuide.x,p.y-stumpGuide.y)<250&&!gameState.cardGuide?.used?.[i]&&this.cardSystem.slots(i).some(Boolean))p.prompt.setText(`Try your new card. [${input.icon(i,'fan')}]`).setVisible(true);
   });
   this.stumpReaction.clear();if(this.stumpHitUntil>time){const stump=this.def.props.find(p=>p.id==='old-spore-stump');this.stumpReaction.lineStyle(3,0xd7b7e5,(this.stumpHitUntil-time)/350);this.stumpReaction.strokeEllipse(stump.x,stump.y-30,90,48);}if(time>(this.saveAt??0)){this.saveAt=time+3000;this.saveSession();}}
  if(this.campCoop?.update(dt)){stopPlayers(this.players);this.players.forEach(p=>p.render(time,false));this.renderer.updateObjects(this.worldObjects);this.cameraController.update(this.players,dt);ui.setStatus(this.campCoop.status());return;}
  inputDiagnostics.update(input,this.players);
  this.renderer.update(this.puzzle,this.crates);this.renderer.updateObjects(this.worldObjects);this.renderActionMarkers(time);
  const marker=compassReaction(gameState,this.def,this.players);
  if(marker){this.peckMarker.lineStyle(3,0xacd092,.55+.25*Math.sin(time/180));this.peckMarker.strokeEllipse(marker.x,marker.y,Math.max(70,marker.w??70),45);const area=gameState.area('hazel-treehouse'),f=gameState.quests.get('forgotten_camp_echoes').flags;if(marker.id==='camp-ancient-trail-marker'){if(!f.camp_marker_compass_reacted&&!f.camp_marker_inscription_revealed){f.camp_marker_compass_reacted=true;ui.say('The compass is reacting to the ancient trail marker.');saveLocal(gameState);}}else if(!area.compassReacted){area.compassReacted=true;ui.say('The compass is reacting to an old trail marking.');saveLocal(gameState);}}
  this.cameraController.update(this.players,dt);
  if(ui.paused)return;
  if(this.puzzle){const was=this.puzzle.solved;this.puzzle.update(this.players);if(!was&&this.puzzle.solved){this.areaState.solved=true;ui.say('Both seals activated. The passage is now permanently open.');}}
  if(this.previewSession&&this.players.every(p=>p.y>3930&&p.y<4070&&Math.abs(p.x-2800)<220)){this.previewSession=false;ui.say('Developer Preview ended. Returning to Registration; normal progression unchanged.');this.travel({target:'registration',entry:'forest'});return;}
  const portal=this.transitions.update(this.players,dt);let status=this.transitions.hint;
  const [a,b]=this.players,limits=this.cameraController.limits;
  if(!status&&(Math.abs(a.x-b.x)>=limits.x*C.warningRatio||Math.abs(a.y-b.y)>=limits.y*C.warningRatio))status='You are far apart. Move closer to explore the next area together.';
  if(!status&&this.puzzle&&!this.puzzle.solved&&this.puzzle.active.some(Boolean))status=`${this.puzzle.active.filter(Boolean).length} / 2 seals active · Each bird needs a different seal`;
  if(!status&&!this.def.mushroomEncounter&&this.def.id==='woodland'&&this.players.some(p=>Math.abs(p.x-2800)<340&&p.y>4000&&p.y<4430))status='Mushroom gate locked · approach Mushroom or gate: P1 E / P2 Enter / A or Cross → Developer Preview';
  if(!status&&this.previewSession)status='DEVELOPER PREVIEW · no progression unlocks · M: forest map';
  if(!status&&this.campCoop?.status())status=this.campCoop.status();
  if(this.basinCoop?.status())status=this.basinCoop.status();if(this.gateCoop?.status())status=this.gateCoop.status();if(this.rainBasin?.status()&&!this.basinCoop?.active)status=this.rainBasin.status();
  ui.setStatus(status);this.campMarker.clear();if(this.campCoop?.enabled())this.campCoop.stations.forEach((p,i)=>{const ready=this.campCoop.ready.includes(i);this.campMarker.lineStyle(3,ready?0xcbe3a0:0xe4d7a3,.8).strokeEllipse(p.x,p.y,32,18);this.campMarker.fillStyle(ready?0xcbe3a0:0xe4d7a3,.14).fillEllipse(p.x,p.y,32,18);});if(portal){this.travel(portal);return;}
  if(this.def.final&&!gameState.completed){this.finalTime=playersInZone(this.players,this.def.final).every(Boolean)?this.finalTime+dt:0;if(this.finalTime>.5){this.saveSession();gameState.completed=true;stopPlayers(this.players);ui.show('end');}}
 }
}
