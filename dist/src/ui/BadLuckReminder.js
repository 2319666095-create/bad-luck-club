import {DEV_SAVE,saveRouting} from '../state/SaveRouting.js';
import {bothNearRaincloud,RAINCLOUD_EXIT_RADIUS,officialRaincloudData} from '../systems/OfficialRaincloudTutorial.js';

export const REMINDER_TITLE='A Little Bad Luck...';
export const REMINDER_DEFAULT='Avoiding trouble is always a good thing, but sometimes a little bad luck can lead to unexpected discoveries!';
export const REMINDER_REASSURANCE='Of course, solving things the usual way is just as valid, with no penalties or reduced rewards.';
export const REMINDER_PREVIEW_HINT='Not everything is revealed under perfect conditions. A little rain might tell a different story.';
export const REMINDER_ART='/assets/portraits/raincloud-reminder.png';

// Phase 3C intentionally registers no production stages. A future implemented
// optional interaction registers one scene and a read-only quest-stage predicate.
export class ReminderRegistry {
 constructor(){this.stages=new Map();}
 register({id,questId,sceneId,implemented=false,isStageActive,hint=REMINDER_DEFAULT}){
  if(!implemented||!id||!questId||!sceneId||typeof isStageActive!=='function'||this.stages.has(id))return false;
  this.stages.set(id,Object.freeze({id,questId,sceneId,isStageActive,hint:typeof hint==='string'&&hint.trim()?hint:REMINDER_DEFAULT}));return true;
 }
 resolve(state,sceneId){for(const stage of this.stages.values()){const q=state.quests?.records?.[stage.questId];if(stage.sceneId===sceneId&&q?.status==='active'&&stage.isStageActive(q.flags??{},state))return stage.hint;}return null;}
}
export const reminderRegistry=new ReminderRegistry();
export const canPreviewReminder=({mode,sceneId,routing=saveRouting})=>mode==='developer'&&sceneId==='nib-shop'&&routing.enabled&&routing.key===DEV_SAVE;

export function reminderBlocked(ui){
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
  this.hint=el('p','reminder-hint');const reassurance=el('p','reminder-reassurance',REMINDER_REASSURANCE);
  const head=el('div','reminder-head');head.append(image,title);this.root.append(head,this.hint,reassurance);tracker.append(this.root);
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
  const hint=dev&&this.preview?(this.preview==='contextual'?REMINDER_PREVIEW_HINT:REMINDER_DEFAULT):this.registry.resolve(ui.state,context.sceneId);
  this.root.hidden=!hint||reminderBlocked(ui);if(!this.root.hidden&&this.hint.textContent!==hint)this.hint.textContent=hint;
  return !this.root.hidden;
 }
}
