import {RaincloudPlant} from '../systems/RaincloudPlant.js';
import {canUseDevShopControls} from '../ui/NibShopPanel.js';
export const TEST_FLOWER_POSITION=Object.freeze({x:865,y:510});
export const canShowTestFlower=(scene,mode)=>scene.def?.id==='nib-shop'&&canUseDevShopControls(mode);

export function attachRaincloudTestFlower(scene,ui){
 if(!canShowTestFlower(scene,ui.sessionMode))return null;
 return attachRaincloudFlower(scene,ui,{position:TEST_FLOWER_POSITION,allowed:()=>canShowTestFlower(scene,ui.sessionMode),wiltedLabel:'Wilted test flower',onRestored:model=>scene.events.emit('raincloud-plant-restored',model)});
}
export function attachRaincloudFlower(scene,ui,{position,allowed=()=>true,enabled=()=>true,wiltedLabel='Wilted flower',restored=false,onRestored=()=>{}}){
 const graphics=scene.add.graphics().setDepth(position.y+2),label=scene.add.text(position.x,position.y+13,wiltedLabel,{fontSize:'12px',color:'#f4ead4',backgroundColor:'#454037',padding:{x:4,y:2}}).setOrigin(.5,0).setDepth(8050);
 let restoredAt=null,disposed=false;
 const model=new RaincloudPlant({...position,onRestored:()=>{restoredAt=scene.time?.now??0;onRestored(model);}});
 if(restored){model.state='restored';model.elapsed=model.duration;restoredAt=-320;}
 function draw(time=0){
  const {x,y}=model,restored=model.state==='restored',watering=model.state==='watering',bloom=restored?Math.min(1,Math.max(0,(time-(restoredAt??time))/320)):0;
  graphics.clear();graphics.fillStyle(0x30281c,.22).fillEllipse(x,y+2,29,10);graphics.fillStyle(0x987251).fillRect(x-10,y-13,20,13);graphics.fillStyle(0xc99c66).fillRect(x-12,y-17,24,6);
  const headX=x+(restored?0:11),headY=y-17-(restored?20+8*bloom:13);
  graphics.lineStyle(3,restored?0x718949:0x847349,1).lineBetween(x,y-17,headX,headY);graphics.fillStyle(restored?0x719b55:0x9b8859).fillEllipse(x-5,y-24,12,6).fillEllipse(x+6,y-27,12,6);
  if(restored){graphics.fillStyle(0xeacb72);for(let n=0;n<5;n++){const a=n*Math.PI*2/5;graphics.fillCircle(headX+Math.cos(a)*7*bloom,headY+Math.sin(a)*7*bloom,5*bloom);}graphics.fillStyle(0xa86d39).fillCircle(headX,headY,4*bloom);}
  else{graphics.fillStyle(watering?0xad9c65:0x9b7955).fillEllipse(headX+3,headY+3,15,7);}
  if(watering){graphics.fillStyle(0x3e3942,.9).fillRect(x-23,y-66,46,6);graphics.fillStyle(0xa9cbdc).fillRect(x-22,y-65,44*model.progress,4);}
  label.setText(restored?'Restored':watering?'Watering…':wiltedLabel);
 }
 function update(time,delta){if(disposed)return;if(!allowed()){destroy();return;}model.update(!ui.paused&&!scene.transitioning&&enabled()?Math.min(.1,Math.max(0,delta/1000)):0,scene.players,i=>enabled()&&scene.personalRainclouds?.isActive(i)===true);draw(time);}
 function destroy(){if(disposed)return;disposed=true;scene.events.off('postupdate',update);scene.events.off('shutdown',destroy);scene.events.off('destroy',destroy);graphics.destroy();label.destroy();}
 scene.events.on('postupdate',update);scene.events.once('shutdown',destroy);scene.events.once('destroy',destroy);draw();
 return {model,reset(){if(disposed||!allowed())return false;model.reset();restoredAt=null;draw();return true;},destroy};
}
