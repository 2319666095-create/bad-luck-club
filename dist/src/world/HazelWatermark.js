import {HAZEL_QUEST} from '../state/QuestSystem.js';
import {saveLocal} from '../state/LocalSave.js';
import {RaincloudPlant} from '../systems/RaincloudPlant.js';

export const WATERMARK_POINT=Object.freeze({x:695,y:296,radius:60,duration:3});
export const WATERMARK_TEXT='Every trail continues where the last one ends.';
export function watermarkAvailable(state,sceneId){
 const q=state.quests.records[HAZEL_QUEST],f=q?.flags;
 return sceneId==='hazel-treehouse'&&q?.status==='active'&&f?.mailCompleted===true&&f.mailDiscoverySeen===true&&!f.routeCompleted&&f.watermarkRevealed!==true;
}
export function attachHazelWatermark(scene,ui,state,persist=()=>saveLocal(state)){
 if(scene.def.id!=='hazel-treehouse')return null;
 const graphics=scene.add.graphics().setDepth(WATERMARK_POINT.y-2);
 let disposed=false,fadeStartedAt=null;
 const model=new RaincloudPlant({...WATERMARK_POINT,onRestored(){
  if(!watermarkAvailable(state,scene.def.id)){model.reset();return;}
  const f=state.quests.records[HAZEL_QUEST].flags;f.watermarkRevealed=true;
  if(persist()===false){delete f.watermarkRevealed;model.reset();return;}
  fadeStartedAt=scene.time?.now??0;
  ui.notify?.('Hidden watermark discovered! Check the research desk.');
  if(ui.route?.revealWatermark)ui.route.revealWatermark();
  else ui.route?.render();
 }});
 function update(time,delta){
  if(disposed)return;
  const stage=watermarkAvailable(state,scene.def.id),blocked=ui.paused||ui.dialogue?.active||scene.transitioning;
  const hasCloud=scene.players.some(p=>scene.personalRainclouds?.isActive(p.index)===true);
  const enabled=stage&&!blocked;
  if(!enabled)model.reset();
  else model.update(Math.min(.1,Math.max(0,delta/1000)),scene.players,i=>scene.personalRainclouds?.isActive(i)===true);
  graphics.clear();
  let alpha=stage&&hasCloud&&!blocked?1:0;
  if(fadeStartedAt!==null){alpha=Math.max(0,1-(time-fadeStartedAt)/250);if(alpha<=0)fadeStartedAt=null;}
  if(alpha>0){
   const {x,y,radius}=WATERMARK_POINT;graphics.setAlpha(alpha);
   graphics.fillStyle(0x987ab4,.08).fillCircle(x,y,radius);
   graphics.lineStyle(2,0xc5acd9,.58).strokeCircle(x,y,radius);
   if(enabled&&model.state==='watering'){
    const segments=48,count=Math.ceil(segments*model.progress),start=-Math.PI/2;
    graphics.lineStyle(3,0xd8c4eb,.9);
    for(let n=0;n<count;n++){const a=start+n*2*Math.PI/segments,b=start+(n+1)*2*Math.PI/segments;graphics.lineBetween(x+Math.cos(a)*radius,y+Math.sin(a)*radius,x+Math.cos(b)*radius,y+Math.sin(b)*radius);}
   }
   graphics.setAlpha(1);
  }
 }
 function destroy(){if(disposed)return;disposed=true;scene.events.off('postupdate',update);scene.events.off('shutdown',destroy);scene.events.off('destroy',destroy);graphics.destroy();}
 scene.events.on('postupdate',update);scene.events.once('shutdown',destroy);scene.events.once('destroy',destroy);
 return {model,destroy};
}
