import {DEV_SAVE,saveRouting} from '../state/SaveRouting.js';
import {HAZEL_QUEST,DRIZZLE_QUEST} from '../state/QuestSystem.js';
import {inWaterwayArea,rainBasinAvailable} from '../systems/WaterwayRaincloud.js?v=e6-1';
import {bothNearRaincloud,RAINCLOUD_EXIT_RADIUS,officialRaincloudData} from '../systems/OfficialRaincloudTutorial.js';

export const REMINDER_TITLE='A Little Bad Luck...';
export const REMINDER_DEFAULT='Sometimes a little bad luck can lead to unexpected discoveries!';
export const REMINDER_REASSURANCE='【optional】Same rewards either way.';
export const REMINDER_PREVIEW_HINT='Not everything is revealed under perfect conditions. A little rain might tell a different story.';
export const REMINDER_ART='/bad-luck-club/assets/portraits/raincloud-reminder.png';

// Production reminders are registered only for implemented optional interactions.
export class ReminderRegistry {
 constructor(){this.stages=new Map();}
 register({id,questId,sceneId,implemented=false,isStageActive,hint=REMINDER_DEFAULT}){
  if(!implemented||!id||!questId||!sceneId||typeof isStageActive!=='function'||this.stages.has(id))return false;
  this.stages.set(id,Object.freeze({id,questId,sceneId,isStageActive,hint:typeof hint==='string'&&hint.trim()?hint:REMINDER_DEFAULT}));return true;
 }
 resolve(state,sceneId,scene){for(const stage of this.stages.values()){const q=state.quests?.records?.[stage.questId];if(stage.sceneId===sceneId&&q?.status==='active'&&stage.isStageActive(q.flags??{},state,scene))return stage.hint;}return null;}
}
export const reminderRegistry=new ReminderRegistry();
reminderRegistry.register({id:'hazel-route-watermark',questId:HAZEL_QUEST,sceneId:'hazel-treehouse',implemented:true,isStageActive:f=>f.mailCompleted===true&&f.mailDiscoverySeen===true&&!f.routeCompleted&&f.watermarkRevealed!==true,hint:REMINDER_PREVIEW_HINT});
reminderRegistry.register({id:'drizzle-rain-basin',questId:DRIZZLE_QUEST,sceneId:'woodland',implemented:true,isStageActive:(f,state,scene)=>!scene?.waterwayLayoutOnly&&rainBasinAvailable(state)&&inWaterwayArea(scene?.players),hint:REMINDER_DEFAULT});
export const canPreviewReminder=({mode,sceneId,routing=saveRouting})=>mode==='developer'&&sceneId==='nib-shop'&&routing.enabled&&routing.key===DEV_SAVE;

export function reminderBlocked(ui){
 if(ui.route?.active||ui.mail?.active)return true;
 const scene=ui.scene;if(ui.paused||ui.dialogue?.active||ui.def?.battle||scene?.battle||scene?.transitioning||scene?.tutorial||scene?.encounterStarted||scene?.cardSystem?.fans?.some(f=>f.open)||scene?.campCoop?.moving)return true;
 if(ui.def?.id==='woodland'&&officialRaincloudData(ui.state).status==='active'&&bothNearRaincloud(scene?.players??[],RAINCLOUD_EXIT_RADIUS))return true;
 return false;
}

export class BadLuckReminder {
 constructor(tracker,registry=reminderRegistry){
  this.registry=registry;this.preview=null;this.previewHint='default';
  const el=(tag,cls,text)=>{const e=document.createElement(tag);e.className=cls;if(text)e.textContent=text;return e;};
  this.root=el('section','bad-luck-reminder');this.root.hidden=true;this.root.setAttribute('aria-label','Bad Luck Reminder');
  const title=el('strong','reminder-title',REMINDER_TITLE),image=el('img','reminder-art');image.src=REMINDER_ART;image.alt='Raincloud watering a yellow flower';image.draggable=false;
  this.hint=el('p','reminder-hint');const reassurance=el('p','reminder-reassurance',REMINDER_REASSURANCE);this.reassurance=reassurance;
  const copy=el('div','reminder-copy');copy.append(title,this.hint,reassurance);this.root.append(image,copy);tracker.append(this.root);
 }
 clear(){this.preview=null;this.previewHint='default';this.root.hidden=true;}
 setPreview(action,context){
  if(!canPreviewReminder(context))return false;
  if(action==='hide')this.preview=null;
  else if(action==='show')this.preview=this.previewHint;
  else if(action==='default'||action==='contextual'){this.previewHint=action;this.preview=action;}
  else return false;
  return true;
 }
 render(ui){
  const context={mode:ui.sessionMode,sceneId:ui.def?.id};
  const dev=canPreviewReminder(context);if(!dev)this.preview=null;
  const hint=dev&&this.preview?(this.preview==='contextual'?REMINDER_PREVIEW_HINT:REMINDER_DEFAULT):this.registry.resolve(ui.state,context.sceneId,ui.scene);
  this.root.hidden=!hint||reminderBlocked(ui);if(!this.root.hidden&&this.hint.textContent!==hint)this.hint.textContent=hint;
  return !this.root.hidden;
 }
}
