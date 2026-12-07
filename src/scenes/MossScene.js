import {grantMossReward,mossRewardReady,MOSS_REWARD,MOSS_REWARD_LINE} from '../systems/MossReward.js';
import {MushroomForestScene} from './MushroomForestScene.js?v=e6-1';
import {toolClatter} from '../world/MossAudio.js';
import {MossIntroduction} from '../systems/MossIntroduction.js';
import {drawMoss} from '../world/InteriorScenery.js';
import {stopPlayers} from '../systems/MovementController.js';
import {gameState,ui,input} from '../runtime.js';
export class MossScene extends MushroomForestScene {
 create(){
  super.create();this.mossIntro=new MossIntroduction(gameState);this.moss=this.def.objects.find(o=>o.id==='moss');this.dialogueActors={...this.dialogueActors,Moss:this.moss};this.mossAnimation=null;this.mossOwner=0;this.bumpFlashUntil=0;
  this.mossActor=this.add.graphics();this.mossArt=this.textures.exists('characters-ink')?this.add.image(this.moss.x,this.moss.y,'characters-ink','moss').setOrigin(.5,.96).setDisplaySize(154,154):null;this.mossTools=this.add.graphics().setDepth(7800);this.renderLayers?.track('MossScene / actor',this.mossActor);if(this.mossArt)this.renderLayers?.track('MossScene / actor',this.mossArt);this.renderLayers?.track('MossScene / wrench and accident effects',this.mossTools);
  const registered=this.worldObjects.registry.objects.find(o=>o.id===this.moss.id);registered.prompt='Talk to Moss';registered.actions.interact=p=>this.talkToMoss(p.index);
  this.drawMossFrame();
 }
 talkToMoss(owner){if(this.mossAnimation||this.transitioning||ui.paused)return {success:true};this.mossOwner=owner;if(ui.sessionMode!=='developer'&&mossRewardReady(gameState))return {success:true,dialogue:{name:'Moss',presentation:'important',lines:[MOSS_REWARD_LINE],onComplete:()=>{
   if(grantMossReward(gameState)){this.saveSession();ui.notify(`Moss’s Burrow completed · +${MOSS_REWARD} Lucky Pennies`);}
  }}};if(!this.mossIntro.data.firstEncounterSeen&&!this.mossIntro.near(this.players,this.moss))return {success:true,feedback:'Bring both birds closer to Moss.'};if(this.mossIntro.begin()){this.saveSession();this.startMossAnimation('slip',owner);return {success:true};}return {success:true,dialogue:this.mossDialogue(owner)};}
 mossDialogue(owner,first=false){return this.mossIntro.dialogue({first,help:(owner=this.mossOwner)=>{this.saveSession();ui.startDialogue({name:'Moss',presentation:'bubble',sharedAdvance:true,lines:["Hmph. You two? Well... I suppose you couldn't make it much worse.",'My old lift has stopped working. Find a rusty wrench, spare rope and a wooden peg. Fit them inside, then steady the mechanism and pull together.']},owner);},annoy:(owner=this.mossOwner)=>{
   if(this.mossIntro.data.bumpSeen){ui.startDialogue({name:'Moss',presentation:'bubble',lines:['Mind the loose tools, featherbrains. Still want to offer a hand?']},owner);return;}
   this.saveSession();ui.startDialogue({name:'Moss',presentation:'bubble',sharedAdvance:true,cancelable:false,lines:['Kids these days. All feathers, no manners!'],onComplete:()=>this.startMossAnimation('bump',owner)},owner);
  }});}
 resetMossEncounter(){this.mossIntro.resetForTesting();input.clear(true);this.mossAnimation=null;this.transitioning=false;ui.dialogue.reset();ui.show(null);this.players.forEach((p,i)=>{const spawn=this.def.entries.moss[i];p.x=spawn.x;p.y=spawn.y;});stopPlayers(this.players);this.cameraController.update(this.players,0,true);this.saveSession();}
 startMossAnimation(kind,owner){this.transitioning=true;stopPlayers(this.players);input.clear(true);this.mossOwner=owner;this.mossAnimation={kind,elapsed:0,target:{x:this.players[0].x,y:this.players[0].y-25}};}
 drawMossFrame(){
  const animation=this.mossAnimation,t=animation?.elapsed??0,clock=(this.time?.now??0)/1000;let angle=animation?0:Math.sin(clock*(this.mossIntro?.data.repaired?1.4:3.2))*(this.mossIntro?.data.repaired ? .008 : .028);
  if(animation?.kind==='slip')angle=t<.4?Math.sin(t*18)*.08:t<1?-((t-.4)/.6)*1.12:t<1.65?-1.12:t<2.45?-1.12*(1-(t-1.65)/.8):0;
  const g=this.mossActor;g.clear().setPosition(this.moss.x,this.moss.y+(this.moss.h??26)/2).setRotation(angle).setDepth(this.moss.y+13);if(this.mossArt){this.mossArt.setPosition(this.moss.x,this.moss.y+(this.moss.h??26)/2).setRotation(angle).setDepth(this.moss.y+13);}else drawMoss(g,{x:0,y:0});
  const tool=this.mossTools;tool.clear();let x=this.moss.x+31,y=this.moss.y-32;if(!animation&&!this.mossIntro?.data.repaired){x+=Math.sin(clock*3.2)*6;y+=Math.cos(clock*3.2)*7;}
  if(animation?.kind==='slip'){const u=Math.min(1,t/1.2);x+=u*75;y-=Math.sin(u*Math.PI)*65;y+=u*45;}
  if(animation?.kind==='bump'){
   const u=Math.min(1,t/1.1),start={x:this.moss.x+100,y:this.moss.y-70},bounce={x:this.moss.x+150,y:this.moss.y-30},end=animation.target;
   const a=u<.35?start:bounce,b=u<.35?bounce:end,f=u<.35?u/.35:(u-.35)/.65;x=a.x+(b.x-a.x)*f;y=a.y+(b.y-a.y)*f-Math.sin(f*Math.PI)*35;
   if(u>=.35){tool.lineStyle(2,0xe7cd8a,1-u);tool.strokeCircle(bounce.x,bounce.y,14+(u-.35)*25);}
  }
  if((this.time?.now??0)<this.bumpFlashUntil){const p=this.players[0];tool.lineStyle(3,0xf6d485);for(let i=0;i<6;i++){const a=i*Math.PI/3;tool.lineBetween(p.x+Math.cos(a)*12,p.y-30+Math.sin(a)*12,p.x+Math.cos(a)*23,p.y-30+Math.sin(a)*23);}}
  const spin=animation?t*9:-.5+Math.sin(clock*3.2)*.22,dx=Math.cos(spin)*13,dy=Math.sin(spin)*13;tool.lineStyle(5,0xb5c1ba);tool.lineBetween(x-dx,y-dy,x+dx,y+dy);tool.lineStyle(3,0x40574d);tool.strokeCircle(x+dx,y+dy,7);tool.fillStyle(0xabc0b4);tool.fillCircle(x-dx,y-dy,4);
 }
 update(time,delta){
  super.update(time,delta);if(this.waterwayLayoutOnly||!this.mossIntro||(this.transitioning&&!this.mossAnimation))return;
  if(this.mossAnimation&&!ui.paused){const a=this.mossAnimation;a.elapsed+=Math.min(.04,delta/1000);if(!a.clattered&&a.elapsed>.45){a.clattered=true;toolClatter(this);}
   if(a.elapsed>=(a.kind==='slip'?2.8:1.1)){
    const kind=a.kind;this.mossAnimation=null;this.transitioning=false;
    if(kind==='slip'){this.mossIntro.finishFall();this.saveSession();ui.startDialogue(this.mossDialogue(this.mossOwner,true),this.mossOwner);}
    else {const before=gameState.players[0].combatMisfortune??0;this.mossIntro.bumpPip();this.bumpFlashUntil=time+350;this.saveSession();ui.say(`The rebounding wrench bumped Pip: +${gameState.players[0].combatMisfortune-before} Misfortune. HP unchanged.`,4500);ui.startDialogue({name:'Moss',presentation:'bubble',lines:['Watch it! That wrench has a mind of its own. Come back when you want to help.']},this.mossOwner);}
   }
  }
  this.drawMossFrame();
  if(!this.mossIntro.data.firstEncounterSeen&&!ui.paused&&!this.transitioning&&this.mossIntro.near(this.players,this.moss)&&this.mossIntro.begin()){this.saveSession();this.startMossAnimation('slip',0);}
 }
}
