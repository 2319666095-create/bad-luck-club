import {WorldScene} from './WorldScene.js';
import {PLAYABLE_REGISTRATION} from '../world/RegistrationClearing.js';
import {RegistrationTutorial,bindRegistration} from '../systems/RegistrationTutorial.js';
import {bindGateArt} from '../world/IllustratedScenery.js';
import {gateChime} from '../world/RegistrationScenery.js';
import {gameState,ui} from '../runtime.js';
export class RegistrationScene extends WorldScene {
 constructor(){super(PLAYABLE_REGISTRATION);}
 create(){
  super.create();this.tutorial=new RegistrationTutorial(gameState,this.players);ui.onboarded=true;
  bindRegistration(this.worldObjects,this.tutorial);
  this.updateGateArt=bindGateArt(this.illustratedMap.sprites);
  this.updateGateArt(this.tutorial.opening,this.tutorial.active);
  const intro=this.tutorial.intro();if(intro)ui.startDialogue(intro,0);
 }
 update(time,delta){
  super.update(time,delta);if(!this.tutorial||this.transitioning)return;
  if(!ui.paused){
   if(this.tutorial.tick(this.players,this.inputFrame.players,delta/1000))gateChime(this);
   const speech=this.tutorial.gateSpeech();if(speech)ui.startDialogue(speech,0);
  }
  this.updateGateArt(this.tutorial.opening,this.tutorial.active);
  if(!ui.paused)ui.setStatus(this.tutorial.hint(this.inputFrame.players));
 }
 travel(portal){
  if(portal.target==='woodland'){
   if(!this.tutorial.complete())return;
   // The short title is shown in the destination scene, after setArea clears old toasts.
   this.tutorial.data.showChapterTitle=!this.tutorial.data.titleSeen;
  }
  super.travel(portal);
 }
}
