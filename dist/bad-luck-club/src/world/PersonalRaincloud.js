import {clampCombatMisfortune} from '../state/CombatMisfortune.js';
import {tutorialRaincloudActive} from '../systems/RaincloudTutorial.js';
import {officialRaincloudTemporary} from '../systems/OfficialRaincloudTutorial.js';

export const hasPersonalRaincloud=player=>player?.combatMisfortune>=15&&clampCombatMisfortune(player.combatMisfortune)===15;

// A scene owns its graphics; normal and tutorial activation share one view per bird.
export class PersonalRainclouds {
 constructor(scene,state,players){
  this.scene=scene;this.state=state;this.players=players;this.views=new Map();this.disposed=false;this.lastLuck=state.players.map(player=>player.combatMisfortune??0);
  this.update=this.update.bind(this);this.destroy=this.destroy.bind(this);
  scene.events.on('postupdate',this.update);
  scene.events.once('shutdown',this.destroy);scene.events.once('destroy',this.destroy);
  this.update(0);
 }
 update(time=0){
  if(this.disposed)return;
  for(const bird of this.players){
   const i=bird.index,luck=this.state.players[i]?.combatMisfortune??0;
   if(!this.scene.def?.battle&&luck>this.lastLuck[i]&&(this.views.has(i)||!this.isActive(i)))this.scene.audioCue?.('badLuckRise');
   this.lastLuck[i]=luck;
   if(!this.isActive(i)){this.remove(i);continue;}
   let g=this.views.get(i);
   if(!g){g=this.scene.add.graphics().setDepth(8050);this.views.set(i,g);if(time>0)this.scene.audioCue?.('badLuck');}
   const sprite=bird.sprite,prompt=bird.prompt;
   const head=(sprite?.y??bird.y)-((sprite?.displayHeight??70)*(sprite?.originY??1));
   const promptTop=prompt?.visible&&prompt.text?prompt.y-(prompt.height??30)/2:Infinity;
   const y=Math.min(head,promptTop)-35+Math.sin(time/420+i)*2;
   g.setPosition(bird.x,y);g.clear();
   g.fillStyle(0x504a62,.93);g.fillEllipse(0,3,43,18);g.fillEllipse(-13,-2,23,19);g.fillEllipse(0,-8,27,24);g.fillEllipse(13,-2,23,20);
   g.fillStyle(0x898398,.95);g.fillEllipse(-12,-4,20,15);g.fillEllipse(0,-10,24,19);g.fillEllipse(12,-4,20,16);
   g.lineStyle(1.5,0xafb6d9,.7);
   for(let j=0;j<5;j++){const phase=((time/42+j*5+i*3)%18);const x=-17+j*8;g.lineBetween(x,13+phase,x-2,17+phase);}
  }
 }
 isActive(i){return hasPersonalRaincloud(this.state.players[i])||(i===0&&!this.scene.def?.battle&&((this.scene.def?.id==='woodland'&&officialRaincloudTemporary(this.state,this.players))||(this.scene.ui?.sessionMode==='developer'&&this.scene.def?.id==='nib-shop'&&tutorialRaincloudActive(this.state))));}
 remove(i){const g=this.views.get(i);if(!g)return;g.destroy();this.views.delete(i);}
 destroy(){if(this.disposed)return;this.disposed=true;this.scene.events.off('postupdate',this.update);this.scene.events.off('shutdown',this.destroy);this.scene.events.off('destroy',this.destroy);for(const i of this.views.keys())this.remove(i);}
}
