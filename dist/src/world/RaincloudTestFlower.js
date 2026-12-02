import {RaincloudPlant} from '../systems/RaincloudPlant.js';
import {canUseDevShopControls} from '../ui/NibShopPanel.js';
export const TEST_FLOWER_POSITION=Object.freeze({x:865,y:510});
export const canShowTestFlower=(scene,mode)=>scene.def?.id==='nib-shop'&&canUseDevShopControls(mode);
export const FLOWER_ART_SIZE=76;
export const FLOWER_ART_ROOT=496/512;
export const FLOWER_TRANSITION_MS=250;
export const flowerVisualState=model=>model.state==='restored'?'restored':model.elapsed>=1?'watering':'wilted';

export function attachRaincloudTestFlower(scene,ui){
 if(!canShowTestFlower(scene,ui.sessionMode))return null;
 return attachRaincloudFlower(scene,ui,{position:TEST_FLOWER_POSITION,allowed:()=>canShowTestFlower(scene,ui.sessionMode),wiltedLabel:'Wilted test flower',onRestored:model=>scene.events.emit('raincloud-plant-restored',model)});
}
export function attachRaincloudFlower(scene,ui,{position,allowed=()=>true,enabled=()=>true,wiltedLabel='Wilted flower',restored=false,onRestored=()=>{}}){
 const graphics=scene.add.graphics().setDepth(position.y+2),label=scene.add.text(position.x,position.y+13,wiltedLabel,{fontSize:'12px',color:'#f4ead4',backgroundColor:'#454037',padding:{x:4,y:2}}).setOrigin(.5,0).setDepth(8050);
 let disposed=false;
 const model=new RaincloudPlant({...position,onRestored:()=>onRestored(model)});
 if(restored){model.state='restored';model.elapsed=model.duration;}
 const makeSprite=()=>scene.add.image(position.x,position.y,`flower-${flowerVisualState(model)}`).setOrigin(.5,FLOWER_ART_ROOT).setDisplaySize(FLOWER_ART_SIZE,FLOWER_ART_SIZE).setDepth(position.y+2);
 let front=makeSprite(),back=makeSprite().setAlpha(0),visual=flowerVisualState(model),changedAt=null;
 function drawArt(time,immediate=false){
  const next=flowerVisualState(model);
  if(next!==visual){
   [front,back]=[back,front];front.setTexture(`flower-${next}`).setAlpha(0);back.setAlpha(1);visual=next;changedAt=time;
  }
  const t=immediate||changedAt===null?1:Math.min(1,Math.max(0,(time-changedAt)/FLOWER_TRANSITION_MS));
  front.setAlpha(t);back.setAlpha(1-t);
 }
 function draw(time=0){
  const {x,y}=model,restored=model.state==='restored',watering=model.state==='watering';
  drawArt(time);
  graphics.clear();graphics.fillStyle(0x30281c,.22).fillEllipse(x,y+2,29,10);
  if(watering){graphics.fillStyle(0x3e3942,.9).fillRect(x-23,y-84,46,6);graphics.fillStyle(0xa9cbdc).fillRect(x-22,y-83,44*model.progress,4);}
  label.setText(restored?'Restored':watering?'Watering…':wiltedLabel);
 }
 function update(time,delta){if(disposed)return;if(!allowed()){destroy();return;}model.update(!ui.paused&&!scene.transitioning&&enabled()?Math.min(.1,Math.max(0,delta/1000)):0,scene.players,i=>enabled()&&scene.personalRainclouds?.isActive(i)===true);draw(time);}
 function destroy(){if(disposed)return;disposed=true;scene.events.off('postupdate',update);scene.events.off('shutdown',destroy);scene.events.off('destroy',destroy);graphics.destroy();label.destroy();front.destroy();back.destroy();}
 scene.events.on('postupdate',update);scene.events.once('shutdown',destroy);scene.events.once('destroy',destroy);draw();
 return {model,reset(){if(disposed||!allowed())return false;model.reset();drawArt(scene.time?.now??0,true);changedAt=null;draw(scene.time?.now??0);return true;},destroy};
}
