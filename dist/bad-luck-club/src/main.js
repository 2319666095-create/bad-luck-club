import { gameAudio } from './audio/GameAudio.js';
import {DIALOGUE_PREVIEW} from './ui/DialoguePreview.js';
import {BOOK_INVENTORY_PREVIEW} from './ui/BookInventoryPreview.js';
import {isWaterwayVisualEntry} from './world/WaterwayEnvironment.js?v=e53-1';
import {FORGOTTEN_CAMP} from './world/ForgottenCamp.js';
import {installRenderInspector} from './ui/RenderInspector.js';
import {createWoodland} from './world/PlayableWorld.js?v=e442-1';
import {receiveLaunch, installTitleReturn} from './startup/TitleSession.js';
import {previewDef,isMossPreviewEntry} from './world/MossArtPreview.js';
import {MossIntroduction} from './systems/MossIntroduction.js';
import {MossAtticScene,MossGroundPuzzleScene} from './scenes/MossAtticScene.js';
import {MossScene} from './scenes/MossScene.js?v=e6-1';
import {saveLocal} from './state/LocalSave.js';
import {MushroomForestScene} from './scenes/MushroomForestScene.js';
import {UnluckyTreeScene} from './scenes/UnluckyTreeScene.js';
import {MushroomBattleScene} from './scenes/MushroomBattleScene.js';
import {prepareMushroomForest} from './combat/MushroomEncounter.js';
import {RegistrationScene} from './scenes/RegistrationScene.js';
import {connectTutorial} from './world/RegistrationClearing.js';
import { NPC_INTERIORS, connectNpcInteriors } from './world/NpcInteriors.js';
import { connectMoss, mossFloors } from './world/MossBurrow.js?v=w12d3-desk';
import { woodlandForReview } from './world/Chapter2A.js';
import Phaser from 'phaser';


import { ForestScene } from './scenes/ForestScene.js';
import { WorldScene } from './scenes/WorldScene.js?v=w12d3-bg';
import { MAPS, validateMaps } from './world/maps.js';
import { gameState, input, ui } from './runtime.js';
async function boot(){
validateMaps();
const startup=await receiveLaunch(gameState);
if(!startup)return;
ui.sessionMode=startup.mode;
const unlockAudio=event=>{if(event.isTrusted)gameAudio('unlock');};
window.addEventListener('pointerdown',unlockAudio,{capture:true});
window.addEventListener('keydown',unlockAudio,{capture:true});
ui.basementStoryTest=startup.basementStoryTest===true;
const query=new URLSearchParams(window.location.search),developer=false;
const legacy=false; // Startup selection owns entry; URL flags never override normal progress.
const woodland=createWoodland({waterwayPreview:startup.mode==='developer'&&isWaterwayVisualEntry(startup.entry)});
const mossPreview=startup.mode==='developer'&&isMossPreviewEntry(startup.entry);
const burrowScenes=mossFloors(startup.mode==='developer'&&query.get('devBurrow')==='1'&&!mossPreview).map(def=>def.id==='moss-ground'?new MossGroundPuzzleScene(def):def.id==='moss-attic'&&!mossPreview?new MossAtticScene(def):new WorldScene(mossPreview&&def.id===startup.scene?previewDef(def,startup.entry):def));
const opening=startup.scene;
const dialoguePreview=startup.mode==='developer'&&startup.entry===DIALOGUE_PREVIEW;
const bookPreview=startup.mode==='developer'&&startup.entry===BOOK_INVENTORY_PREVIEW;
document.body.classList.add('production');
document.body.classList.toggle('debug-tools',query.has('debug'));
const chapterScenes=developer?[new MossScene(woodland),new RegistrationScene()]:[new RegistrationScene(),new MossScene(woodland)];
const scenes=[...(!legacy?[...chapterScenes,new WorldScene(FORGOTTEN_CAMP),new MushroomBattleScene(),new UnluckyTreeScene(),...burrowScenes,...NPC_INTERIORS.map(def=>new WorldScene(def))]:[]),new ForestScene(),...Object.values(MAPS).filter(d=>d.id!=='forest').map(d=>new WorldScene(d))];
for(const scene of scenes)if(scene.sys.settings.key===opening)scene.bootEntry=bookPreview?'developerCrossroads':dialoguePreview?'developerDrizzle':startup.entry;
if(dialoguePreview)scenes.find(scene=>scene.sys.settings.key===opening).dialoguePreviewOnly=true;
const initial=scenes.findIndex(s=>s.sys.settings.key===opening);if(initial>0)scenes.unshift(...scenes.splice(initial,1));
// Load local font faces before Phaser creates cached text textures.
await Promise.all([document.fonts.load('19px "Patrick Hand"'),document.fonts.load('700 24px Kalam')]).catch(()=>{}).then(()=>{
input.poll(); // Prime held controller edges before the first gameplay frame.
const game=new Phaser.Game({type:Phaser.AUTO,parent:'game',width:window.innerWidth,height:window.innerHeight,backgroundColor:'#46514a',antialias:true,scale:{mode:Phaser.Scale.RESIZE,autoCenter:Phaser.Scale.NO_CENTER},scene:scenes,input:{keyboard:false},render:{roundPixels:false}});
if(startup.mode==='developer'){installRenderInspector(game);document.getElementById('moss-encounter-state').classList.remove('hidden');const reset=document.getElementById('reset-moss');if(!mossPreview&&!startup.entry?.startsWith('developerWaterway'))reset.classList.remove('hidden');const capture=document.getElementById('capture-scene');capture.classList.remove('hidden');capture.addEventListener('click',()=>{ui.show(null);game.renderer.snapshot(image=>{const a=document.createElement('a');a.download=`bad-luck-club-${game.scene.getScenes(true)[0]?.def?.id??'scene'}.png`;a.href=image.src;a.click();});});reset.addEventListener('click',()=>{const active=game.scene.getScenes(true)[0];if(active?.resetMossEncounter)active.resetMossEncounter();else{new MossIntroduction(gameState).resetForTesting();saveLocal(gameState);ui.show(null);active?.scene.start('woodland',{entry:'moss'});}});}
ui.onRestart=()=>{const active=game.scene.getScenes(true)[0];ui.dialogue.reset();ui.inventorySignature=null;gameState.reset();saveLocal(gameState);input.clear();active?.scene.start(legacy?'forest':'registration',{entry:'start'});};
installTitleReturn(game,input);
game.events.on('postrender',()=>ui.layoutDialogue());
if(bookPreview)game.events.once('poststep',()=>{
 ui.journal.enablePreview();
 ui.openPanel('inventory');
});
window.addEventListener('blur',()=>{input.clear();if(!ui.paused&&game.scene.getScenes(true).length)ui.show('pause');});
document.addEventListener('visibilitychange',()=>{if(document.hidden){input.clear();if(!ui.paused)ui.show('pause');}});
window.addEventListener('pagehide',()=>{input.clear();});

});

}
boot().catch(error=>{
 console.error('Game startup failed',error);
 if(parent!==window)parent.postMessage({type:'blc:startup-failed'},location.origin);
});
