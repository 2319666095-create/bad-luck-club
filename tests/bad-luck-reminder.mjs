import assert from 'node:assert/strict';
import {BadLuckReminder,ReminderRegistry,reminderRegistry,REMINDER_DEFAULT,REMINDER_PREVIEW_HINT,REMINDER_REASSURANCE,REMINDER_ART,canPreviewReminder} from '../dist/src/ui/BadLuckReminder.js';
import {saveRouting,DEV_SAVE,NORMAL_SAVE} from '../dist/src/state/SaveRouting.js';
const node=tag=>({tag,children:[],hidden:false,textContent:'',append(...items){this.children.push(...items)},setAttribute(k,v){this[k]=v}});
globalThis.document={createElement:node};
const tracker=node('aside'),registry=new ReminderRegistry(),reminder=new BadLuckReminder(tracker,registry);
const state={quests:{records:{test:{status:'active',flags:{stage:true}}}},areas:{},players:[{combatMisfortune:0},{combatMisfortune:0}]};
const ui={state,sessionMode:'normal',def:{id:'test-room'},scene:{players:[]},paused:false,dialogue:{active:false}};
assert.equal(reminderRegistry.stages.size,1);
{
 const hazel={status:'active',flags:{mailCompleted:true,mailDiscoverySeen:true}};
 const productionState={quests:{records:{hazel_undelivered_letter:hazel}},players:[{combatMisfortune:0},{combatMisfortune:0}]};
 const productionUI={...ui,state:productionState,def:{id:'hazel-treehouse'}};
 const production=new BadLuckReminder(node('aside'));
 assert.equal(production.render(productionUI),true);assert.equal(production.hint.textContent,REMINDER_PREVIEW_HINT);assert.equal(production.reassurance.textContent,'Of course, solving things the usual way is just as valid, with no penalties or reduced rewards.');
 for(const values of [[15,0],[0,15],[15,15]]){productionState.players.forEach((p,i)=>p.combatMisfortune=values[i]);assert.equal(production.render(productionUI),true);}
 for(const [flag,blocked] of [['mailCompleted',false],['mailDiscoverySeen',false],['routeCompleted',true],['watermarkRevealed',true]]){const old=hazel.flags[flag];hazel.flags[flag]=blocked;assert.equal(production.render(productionUI),false);hazel.flags[flag]=old;assert.equal(production.render(productionUI),true);}
 hazel.status='completed';assert.equal(production.render(productionUI),false);hazel.status='active';
 for(const scene of ['woodland','nib-shop','forgotten-camp']){productionUI.def.id=scene;assert.equal(production.render(productionUI),false);}productionUI.def.id='hazel-treehouse';assert.equal(production.render(productionUI),true);
 for(const panel of ['route','mail']){productionUI[panel]={active:true};assert.equal(production.render(productionUI),false);productionUI[panel].active=false;assert.equal(production.render(productionUI),true);}
 const restored=new BadLuckReminder(node('aside'));assert.equal(restored.render({...productionUI,state:JSON.parse(JSON.stringify(productionState))}),true);
 hazel.flags.watermarkRevealed=true;assert.equal(restored.render({...productionUI,state:JSON.parse(JSON.stringify(productionState))}),false);
 assert.equal(production.render({...productionUI,state:{quests:{records:{other:{status:'active',flags:{mailCompleted:true,mailDiscoverySeen:true}}}}}}),false);
}
const spec={id:'test-stage',questId:'test',sceneId:'test-room',isStageActive:f=>f.stage};
assert.equal(registry.register(spec),false);assert.equal(registry.register({...spec,implemented:true}),true);assert.equal(registry.register({...spec,implemented:true}),false);
const before=JSON.stringify(state);assert.equal(reminder.render(ui),true);assert.equal(reminder.hint.textContent,REMINDER_DEFAULT);assert.equal(JSON.stringify(state),before);
assert.equal(tracker.children.length,1);assert.equal(reminder.root.children[0].src,REMINDER_ART);assert.equal(reminder.root.children[1].children[2].textContent,REMINDER_REASSURANCE);assert.equal(REMINDER_DEFAULT,'Sometimes a little bad luck can lead to unexpected discoveries!');assert.equal(REMINDER_REASSURANCE,'【optional】Same rewards either way.');
for(const n of [0,14.5,15]){state.players[0].combatMisfortune=n;assert.equal(reminder.render(ui),true)}
ui.paused=true;assert.equal(reminder.render(ui),false);ui.paused=false;ui.dialogue.active=true;assert.equal(reminder.render(ui),false);ui.dialogue.active=false;ui.scene.battle={};assert.equal(reminder.render(ui),false);delete ui.scene.battle;ui.scene.tutorial={};assert.equal(reminder.render(ui),false);delete ui.scene.tutorial;ui.scene.transitioning=true;assert.equal(reminder.render(ui),false);ui.scene.transitioning=false;
state.quests.records.test.flags.stage=false;assert.equal(reminder.render(ui),false);state.quests.records.test.flags.stage=true;state.quests.records.test.status='completed';assert.equal(reminder.render(ui),false);state.quests.records.test.status='active';ui.def.id='other';assert.equal(reminder.render(ui),false);ui.def.id='test-room';assert.equal(reminder.render(ui),true);
const fresh=new BadLuckReminder(node('aside'),registry);assert.equal(fresh.render({...ui,state:JSON.parse(JSON.stringify(state))}),true);
const context={mode:'developer',sceneId:'nib-shop'};assert.equal(canPreviewReminder({...context,routing:{enabled:true,key:NORMAL_SAVE}}),false);
saveRouting.enabled=true;saveRouting.key=DEV_SAVE;ui.sessionMode='developer';ui.def.id='nib-shop';assert.equal(reminder.setPreview('default',context),true);assert.equal(reminder.render(ui),true);assert.equal(reminder.hint.textContent,REMINDER_DEFAULT);assert.equal(reminder.setPreview('contextual',context),true);assert.equal(reminder.render(ui),true);assert.equal(reminder.hint.textContent,REMINDER_PREVIEW_HINT);assert.equal(reminder.root.children[1].children[2].textContent,REMINDER_REASSURANCE);
assert.equal(reminder.setPreview('hide',context),true);assert.equal(reminder.render(ui),false);reminder.setPreview('show',context);assert.equal(reminder.render(ui),true);reminder.clear();assert.equal(reminder.render(ui),false);reminder.setPreview('show',context);ui.sessionMode='normal';assert.equal(reminder.render(ui),false);assert.equal(reminder.preview,null);assert.equal(reminder.setPreview('show',{...context,mode:'normal'}),false);
saveRouting.key=NORMAL_SAVE;assert.equal(reminder.setPreview('show',context),false);assert.equal(tracker.children.length,1);console.log('PASS reminder registry, all text/art, no luck dependency, blocking guards, scene/save lifecycle, preview isolation, single instance');
