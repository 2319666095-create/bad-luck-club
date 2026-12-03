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
 const graphics=scene.add.graphics().setDepth(8051);
 let disposed=false;
 const model=new RaincloudPlant({...WATERMARK_POINT,onRestored(){
  if(!watermarkAvailable(state,scene.def.id)){model.reset();return;}
  const f=state.quests.records[HAZEL_QUEST].flags;f.watermarkRevealed=true;
  if(persist()===false){delete f.watermarkRevealed;model.reset();return;}
  ui.notify?.('Hidden watermark discovered! Check the research desk.');
  ui.route?.render();
 }});
 function update(time,delta){
  if(disposed)return;
  const enabled=watermarkAvailable(state,scene.def.id)&&!ui.paused&&!ui.dialogue?.active&&!scene.transitioning;
  if(!enabled)model.reset();
  else model.update(Math.min(.1,Math.max(0,delta/1000)),scene.players,i=>scene.personalRainclouds?.isActive(i)===true);
  graphics.clear();
  if(enabled&&model.state==='watering'){
   const {x,y}=WATERMARK_POINT;
   graphics.fillStyle(0x3e3942,.9).fillRect(x-22,y-38,44,6);
   graphics.fillStyle(0xa9cbdc).fillRect(x-21,y-37,42*model.progress,4);
  }
 }
 function destroy(){if(disposed)return;disposed=true;scene.events.off('postupdate',update);scene.events.off('shutdown',destroy);scene.events.off('destroy',destroy);graphics.destroy();}
 scene.events.on('postupdate',update);scene.events.once('shutdown',destroy);scene.events.once('destroy',destroy);
 return {model,destroy};
}
