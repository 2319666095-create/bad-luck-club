import {gameAudio} from '../audio/GameAudio.js';
import {CHAPTER_REGIONS,chapterRegionAt} from '../world/ChapterRegions.js';
import {UI_THEME,dialogueMode,renderPortrait} from './Presentation.js';
import {renderPlayerLuck} from './PlayerLuck.js';
import {renderPlayerHealth} from './PlayerHealth.js';
import {TravelJournal} from './TravelJournal.js';
import {CARDS,equipped} from '../cards/CardData.js';
import {createNibGreeting} from '../systems/NibCatalog.js';
import {hazelDialogue} from '../systems/HazelEncounter.js';
import {saveRouting} from '../state/SaveRouting.js';
import {drizzleDialogue} from '../systems/DrizzleEncounter.js';
import {NibShopPanel} from './NibShopPanel.js';
import {BadLuckReminder} from './BadLuckReminder.js?v=e6-1';
import {HazelMailPanel} from './HazelMailPanel.js';
import {HazelRoutePanel} from './HazelRoutePanel.js';
import {inspectCamp} from '../systems/CampInvestigation.js';
import {saveLocal} from '../state/LocalSave.js';
import {bubblePosition,dialogueAnchor} from './DialogueLayout.js';
import { MAIN_ROUTE, TILE } from '../world/maps.js';
import { DialogueSession } from '../systems/DialogueSession.js';
import { receiptObjective, RECEIPT_QUEST, questEntries, HAZEL_QUEST, DRIZZLE_QUEST, CAMP_ECHOES, MOSS_ATTIC_QUEST } from '../state/QuestSystem.js';
const setText=(id,text)=>{const el=document.getElementById(id);if(el&&el.textContent!==text)el.textContent=text;};
export class GameUI {
 constructor(state,input){
  this.journalOwner=0;this.state=state;this.journal=new TravelJournal(state);this.input=input;this.dialogue=new DialogueSession();this.mode=null;this.panelReturn=null;this.mapVisible=false;this.lastDevices='';this.toastTimer=null;this.itemTimer=null;this.mapTime=0;
  const click=(id,fn)=>document.getElementById(id).addEventListener('click',fn);
  this.shop=new NibShopPanel(this);
  this.mail=new HazelMailPanel(this);
  this.route=new HazelRoutePanel(this);
  const tracker=document.createElement('aside');tracker.id='quest-tracker';tracker.innerHTML='<details open><summary>Quest Log <span id="quest-count">0</span></summary><div id="quest-list"></div></details>';document.getElementById('hud').append(tracker);tracker.querySelector('details').addEventListener('toggle',()=>{if(!this.paused)document.getElementById('game').focus({preventScroll:true});});
  click('pause-button',()=>this.togglePause());click('map-button',()=>this.toggleMap());click('close-map',()=>this.toggleMap(false));
  document.querySelector('.inputs').append(tracker);
  this.badLuckReminder=new BadLuckReminder(tracker.parentElement);
  click('controls-button',()=>this.openPanel('controls'));click('inventory-button',()=>this.openPanel('inventory'));click('resume',()=>this.show(this.dialogue.active?'dialogue':null));
  click('close-controls',()=>this.backFromPanel());click('close-inventory',()=>this.backFromPanel());
  click('menu-controls',()=>this.openPanel('controls'));click('menu-inventory',()=>this.openPanel('inventory'));click('menu-map',()=>{this.toggleMap(true);this.show(this.dialogue.active?'dialogue':null);});
  click('boss-retry',()=>this.scene?.resolveDefeat?.(true));click('boss-exit',()=>this.scene?.resolveDefeat?.(false));
  click('preview-enter',()=>this.scene?.enterDeveloperPreview());click('preview-cancel',()=>this.show(null));
  for(const mode of ['auto','keyboards','hybrid-pip','hybrid-peb','pads'])click('setup-'+mode,()=>{this.input.setMode(mode);setText('setup-status','Assignment updated. Resume to use the selected devices.');});
  click('fullscreen-button',()=>this.fullscreen());click('menu-fullscreen',()=>this.fullscreen());click('keep-exploring',()=>this.show(null));
  document.getElementById('map-panel').classList.remove('hidden');
  document.getElementById('map-panel').classList.add('compact-map');
  // Mouse input has no player identity. Dialogue advances only via the owner's bound inputs.
  for(const id of ['restart','restart-end'])click(id,()=>{this.dialogue.reset();this.panelReturn=null;this.show(null);this.onRestart?.();});
 }
 get paused(){return this.mode!==null&&(this.mode!=='dialogue'||this.dialogue.blocking);}
 show(mode){
  const wasPaused=this.paused,previous=this.mode;
  if(!mode&&this.dialogue.active)mode='dialogue';
  this.mode=mode;
  if(mode!==previous){
   if(mode==='inventory')gameAudio('cue','bookOpen');
   else if(previous==='inventory')gameAudio('cue','bookClose');
  }
  this.menuDirection=0;this.menuRepeatAt=0;
  if(wasPaused||this.paused)this.input.clear(true);
  this.input.captureDialogue=mode==='dialogue';this.input.captureUI=Boolean(mode);
  this.badLuckReminder.render(this);
  const menu=document.getElementById('menu');
  menu.classList.toggle('hidden',!mode);
  menu.classList.toggle('dialogue-mode',mode==='dialogue');
  menu.setAttribute('aria-modal',String(this.paused));
  document.body.classList.toggle('narrative-active',mode==='dialogue'&&dialogueMode(this.dialogue.definition)==='important');
 document.getElementById('menu').classList.toggle('inventory-mode',mode==='inventory');
  for(const name of ['pause','controls','end','inventory','dialogue','preview','shop'])document.getElementById(`${name}-view`).classList.toggle('hidden',name!==mode);
  if(mode==='inventory'){this.journal.render(true);this.renderJournalOwner();}
  if(mode==='dialogue'){this.renderDialogue();document.getElementById('game').focus({preventScroll:true});}
  else if(mode)document.querySelector(`#${mode}-view button`)?.focus({preventScroll:true});else document.getElementById('game').focus({preventScroll:true});
 }
 openPanel(mode,owner=0){if(mode==='inventory'&&this.scene?.battle){this.say('The journal is available while exploring.');return;}if(this.mode===mode){if(mode!=='inventory'||owner===this.journalOwner)this.backFromPanel();return;}if(this.mode==='inventory'&&owner!==this.journalOwner)return;if(mode==='inventory'){this.journalOwner=owner;this.journal.setOwner(owner);this.state.cardGuide??={};this.state.cardGuide.journalSeen=true;clearTimeout(this.toastTimer);document.getElementById('toast').classList.add('hidden');saveLocal(this.state);}this.panelReturn=this.mode==='pause'?'pause':this.dialogue.active?'dialogue':null;this.show(mode);}
 backFromPanel(){const target=this.panelReturn;this.panelReturn=null;this.show(target);}
 togglePause(){this.show(this.mode==='pause'?(this.dialogue.active?'dialogue':null):'pause');}
 startDialogue(definition,owner){
  if(!definition?.lines?.length)return false;
  if(this.dialogue.active&&!this.dialogue.blocking)this.dialogue.reset();
  if(!this.dialogue.open(definition,owner))return false;
  this.choiceRepeatAt=0;
  this.dialogueClosesAt=definition.dismissAfter&&this.scene?this.scene.time.now+definition.dismissAfter:0;
  this.show('dialogue');
  return true;
 }
 dialogueHint(){const d=this.dialogue;if(d.definition?.sharedAdvance&&(!d.definition.choices?.length||d.index<d.definition.lines.length-1))return `[${this.input.icon(0,'confirm')}] / [${this.input.icon(1,'confirm')}]`;return `[${this.input.icon(d.owner,'confirm')}]`;}
 renderDialogue(){const choices=document.getElementById('dialogue-choices');choices.replaceChildren(...(this.dialogue.index===this.dialogue.definition?.lines.length-1?this.dialogue.definition?.choices??[]:[]).map((c,i)=>{const row=document.createElement('div');row.textContent=(i===this.dialogue.selection?'▶ ':'   ')+c.label;row.setAttribute('role','option');row.setAttribute('aria-selected',String(i===this.dialogue.selection));return row;}));const line=this.dialogue.line;if(!line)return;
  const view=document.getElementById('dialogue-view'),mode=dialogueMode(this.dialogue.definition);
  view.dataset.presentation=mode;
  renderPortrait(document.getElementById('dialogue-portrait'),mode==='important'?line.speaker:undefined);
  view.dataset.speaker=line.speaker??'';
  setText('dialogue-speaker',line.speaker);setText('dialogue-text',line.text);setText('dialogue-owner',this.dialogueHint());setText('dialogue-progress',`${this.dialogue.index+1} / ${this.dialogue.definition.lines.length}`);setText('dialogue-next',`${this.dialogue.index===this.dialogue.definition.lines.length-1?'Finish':'Continue'} · P${this.dialogue.owner+1}: [${this.input.icon(this.dialogue.owner,'confirm')}]`);setText('dialogue-close',this.dialogue.definition.cancelable===false?'Continue to finish this encounter':`Leave · P${this.dialogue.owner+1}: [${this.input.icon(this.dialogue.owner,'cancel')}]`);this.layoutDialogue();}
 layoutDialogue(){
  if(this.mode!=='dialogue'||dialogueMode(this.dialogue.definition)!=='bubble')return;
  const view=document.getElementById('dialogue-view');
  const viewport={width:globalThis.innerWidth,height:globalThis.innerHeight};
  const speaker=this.dialogue.line?.speaker;
  const anchor=dialogueAnchor(this.scene,speaker)??dialogueAnchor(this.scene,this.dialogue.owner===1?'Peb':'Pip')??{x:viewport.width/2,y:viewport.height/2};
  const others=['Pip','Peb'].filter(name=>name!==speaker).map(name=>dialogueAnchor(this.scene,name)).filter(Boolean);
  const box=bubblePosition(anchor,viewport,{width:view.offsetWidth,height:view.offsetHeight},others);
  view.dataset.tail=(box.below?'above':'below')+(box.flip?'-left':'-right');
  view.style.setProperty('--bubble-x',Math.round(box.left)+'px');
  view.style.setProperty('--bubble-y',Math.round(box.top)+'px');
 }
 advanceDialogue(owner){
  const hadCampJournal=this.state.inventory.has('recovered_expedition_journal');
  const hadNote=this.state.inventory.has('archive_note'),wasCompleted=this.state.quests.get(RECEIPT_QUEST).status==='completed';
  const definition=this.dialogue.definition;
  if(!this.dialogue.advance(owner))return;
  if(definition!==this.dialogue.definition&&['Nib','Hazel'].includes(definition?.name))saveLocal(this.state);
  if(this.dialogue.active)this.renderDialogue();else {if(this.mode!=='shop')this.show(null);saveLocal(this.state);if(!hadCampJournal&&this.state.inventory.has('recovered_expedition_journal'))this.say('Quest Rewards: Recovered Expedition Journal ×1 | Lucky Pennies +20',6500);if(!hadNote&&this.state.inventory.has('archive_note'))this.notify('Collected: Archive Note');if(!wasCompleted&&this.state.quests.get(RECEIPT_QUEST).status==='completed')this.notify('Quest complete: A Damaged Receipt');}
 }
 cancelDialogue(owner){if(this.dialogue.cancel(owner))this.show(null);}
 handleResult(result,player){
  if(result.drizzleGreeting){
   if(this.dialogue.blocking)return;
   const d=drizzleDialogue(this.state,result.drizzleGreeting,message=>this.notify(message),()=>saveRouting.enabled&&Boolean(saveRouting.storage())&&saveLocal(this.state),definition=>this.startDialogue(definition,player.index));
   if(d)this.startDialogue(d,player.index);
   return;
  }
  if(result.campRecordBox){if(this.dialogue.blocking)return;result=inspectCamp(this.state,'camp-record-box',message=>this.notify(message));}
  if(result.campInspect){if(this.dialogue.blocking)return;result=inspectCamp(this.state,result.campInspect,message=>this.notify(message));}
  if(result.markerRevealEffect){const p=this.def?.props.find(v=>v.id==='camp-ancient-trail-marker');if(p&&this.scene?.add){const light=this.scene.add.ellipse(p.x,p.y,58,26,0xcbd69a,.28).setDepth(p.y+1);this.scene.tweens.add({targets:light,alpha:0,scaleX:1.35,scaleY:1.35,duration:750,onComplete:()=>light.destroy()});}}
  if(result.hazelRoute!==undefined){this.route.join(result.hazelRoute,player.index);return;}
  if(result.hazelMail!==undefined){this.mail.join(result.hazelMail,player.index);return;}
  const notify=message=>this.notify(message);
  if(result.hazelDoorAttempt){
   if(this.dialogue.blocking)return;
   const area=this.state.area('hazel-treehouse');
   if(area.lockedLadderDialogueSeen){this.say('Speak to Hazel before entering.');return;}
   area.lockedLadderDialogueSeen=true;saveLocal(this.state);
   this.startDialogue({name:'Hazel',presentation:'important',lines:[{speaker:'Hazel',text:'Excuse me. That happens to be my home.'},{speaker:'Pip',text:'Oh! Sorry!'},{speaker:'Hazel',text:'A conversation before climbing would be appreciated.'}],onComplete:()=>this.say('Speak to Hazel before entering.')},player.index);
   return;
  }
  if(result.hazelGreeting){
   if(this.dialogue.blocking)return;
   const d=hazelDialogue(this.state,result.hazelGreeting,notify,definition=>this.startDialogue(definition,player.index),()=>{saveLocal(this.state);this.notify("Hazel's Treehouse unlocked.");});
   if(d)this.startDialogue(d,player.index);
   return;
  }
  if(result.nibGreeting||result.nibCounter){
   const location=this.def?.id==='nib-shop'?'inside':'outside';
   if(location==='outside'&&!this.state.area('nib-shop').shop?.route){const nib=this.def?.objects.find(o=>o.id==='nib');if(nib&&this.scene?.players&&!this.scene.players.every(p=>Math.hypot(p.x-nib.x,p.y-nib.y)<145)){this.say('Bring both travellers over to Nib.');return;}}
   result={dialogue:createNibGreeting(this.state,notify,t=>this.shop.open(t),d=>this.startDialogue(d,player.index),location)};saveLocal(this.state);
  }
  if(result.preview){this.show('preview');return;}
  if(result.notification){
   this.notify(result.notification);
   if(result.chestAction!=='claim'&&result.target?.source?.type!=='breakable')gameAudio('cue','pickup');
  }
  if(result.feedback){
   const actor=result.target?.source;
   const name=actor?.id==='mushroom'?'Mushroom':actor?.label?.split(' · ')[0];
   if(name&&(actor.type==='npc'||actor.id==='mushroom'))this.startDialogue({name,presentation:'bubble',blocking:false,dismissAfter:6000,lines:[result.feedback]},player.index);
   else this.say(result.feedback);
  }
  if(result.dialogue)this.startDialogue(result.dialogue,player.index);
 } toggleMap(value=!this.mapVisible){if(this.def?.battle)return;this.mapVisible=value;document.getElementById('map-panel').classList.remove('hidden');document.getElementById('map-panel').classList.toggle('compact-map',!value);document.getElementById('map-button').setAttribute('aria-pressed',String(value));if(!this.paused)document.getElementById('game').focus({preventScroll:true});}
 async fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else this.say('Fullscreen is not available here. The game already fills the browser window.');}catch{this.say('Fullscreen was blocked by the browser. Open the game in a separate tab and try F again.');}document.getElementById('game').focus({preventScroll:true});}
 setArea(def){
  if(this.dialogue.active&&!this.dialogue.blocking){this.dialogue.reset();if(this.mode==='dialogue')this.show(null);}
  this.badLuckReminder.clear();
  this.mail.reset();
  this.route.reset();
  this.def=def;document.getElementById('map-region').hidden=true;document.body.classList.toggle('mushroom-battle',Boolean(def.battle));setText('area-name',def.name);setText('objective',def.objective);setText('map-title',def.name);
  document.getElementById('route').replaceChildren(...(def.review?[def.id,...(def.id==='woodland'&&this.state.visited.has('moss-ground')?['moss-ground']:[])]:MAIN_ROUTE).map(id=>{const e=document.createElement('span');e.className=`route-node ${this.state.visited.has(id)?'visited':''} ${id===def.id||(['branch','archives'].includes(def.id)&&id==='town')?'current':''}`;e.textContent={forest:'Forest',town:'Town',cave:'Cave',hq:'Headquarters',woodland:'Main Forest · Spatial Review',registration:'Registration · Spatial Review','moss-ground':'Moss’s Burrow · Ground Floor','moss-attic':'Moss’s Burrow · Attic','moss-basement':'Moss’s Burrow · Basement','drizzle-hut':'Drizzle’s Hut','nib-shop':'Nib’s Shop','hazel-treehouse':'Hazel’s Treehouse'}[id]??def.name;return e;}));
  document.getElementById('map-legend').replaceChildren(...def.portals.map((p,i)=>{const e=document.createElement('span');e.textContent=`${i+1}. ${p.label.replace(/[↑↓←→]/g,'').trim()}`;return e;}));
  clearTimeout(this.toastTimer);document.getElementById('toast').classList.add('hidden');this.mapTime=0;
 }
 say(text,duration=6000){setText('toast',text);document.getElementById('toast').classList.remove('hidden');clearTimeout(this.toastTimer);this.toastTimer=setTimeout(()=>document.getElementById('toast').classList.add('hidden'),duration);}
 notify(text){const el=document.getElementById('item-notification');el.classList.remove('hazel-reward');if(text.startsWith('Quest Rewards:')){el.classList.add('hazel-reward');el.replaceChildren();const icon=document.createElement('img');const charm=text.includes("Waterkeeper's Charm");icon.src=charm?'/bad-luck-club/assets/waterkeepers_charm.webp':'/bad-luck-club/assets/wayfinders_compass.png';icon.alt=charm?"Waterkeeper's Charm":"Wayfinder's Compass";const body=document.createElement('div');body.textContent=charm?"Quest Complete | Waterkeeper's Charm ×1 | Lucky Pennies +20":"Quest Rewards | Wayfinder's Compass ×1 | Lucky Pennies +20";const desc=document.createElement('small');desc.textContent=charm?'A small charm from Drizzle, honoring those who helped restore the balance of the Eastern Woods.':'An old compass that responds to forgotten trail markings.';body.append(desc);el.append(icon,body);}else setText('item-notification',text);el.classList.remove('hidden');clearTimeout(this.itemTimer);this.itemTimer=setTimeout(()=>el.classList.add('hidden'),text.startsWith('Quest Rewards:')?6500:4000);}
 renderState(){
  setText('hud-lucky-pennies',String(this.state.luckyPennies));
  this.badLuckReminder.render(this);
  const entries=questEntries(this.state),key=JSON.stringify(entries);
  if(key!==this.questTrackerKey){this.questTrackerKey=key;setText('quest-count',String(entries.filter(q=>q.status==='active').length));const list=document.getElementById('quest-list');list.replaceChildren();if(!entries.length){const empty=document.createElement('p');empty.textContent='No accepted quests yet.';list.append(empty);}for(const q of entries){const item=document.createElement('article');item.className=q.status;const title=document.createElement('strong');title.textContent=(q.status==='completed'?'✓ ':'◆ ')+q.title;const detail=document.createElement('p');detail.textContent=q.detail;item.append(title,detail);list.append(item);}}
  setText('session-save-mode',this.sessionMode==='developer'?'Developer Test — saves are isolated from Continue.':'Normal game — Continue uses this save.');
  if(this.mode==='controls'){const m=this.state.moss;setText('moss-encounter-state',m?`Moss save: first meeting ${m.firstEncounterSeen?'completed':'pending'} · fall ${m.accidentSeen?'seen':'pending'} · repair ${m.repairQuest} · accident ${m.bumpSeen?'already applied':'not applied'}. Both entrances use this same save.`:'Moss: first meeting pending. Both entrances use this same save.');}
  setText('quest-objective',this.scene?.tutorial?this.scene.tutorial.hint(this.scene.inputFrame?.players):this.scene?.battle?'Dodge the warnings and peck during openings':this.def?.mushroomEncounter?'Follow the northern trail together · Mushroom Gate opens after victory.':this.def?.review?(this.def.id==='registration'?'Learn: move → inspect terminal → approach exit together. Trial Pass and cooperative gate tutorial pending.':'Peck / Fire / Wind locked · tutorial pending. M: map · H: controls.'):receiptObjective(this.state));this.state.players.forEach((p,i)=>{const b=this.scene?.battle?.birds[i];setText(`p${i+1}-passives`,[...equipped(this.state,i,'exploration'),...equipped(this.state,i,'fate')].map(c=>CARDS[c.cardId].name).join(' · '));renderPlayerHealth(document.getElementById(`p${i+1}-health`),p,b);renderPlayerLuck(document.getElementById(`p${i+1}-misfortune`),p,b);const raincloud=document.getElementById(`p${i+1}-raincloud`);raincloud.hidden=this.scene?.personalRainclouds?.isActive(i)!==true;});
  if(['woodland','nib-shop'].includes(this.def?.id)){const q=entries.find(q=>q.id==='a_merchants_favor');if(q)setText('quest-objective',q.title+': '+q.detail);}
  const enemy=this.scene?.battle?.enemy,enemyHud=document.getElementById('battle-enemy');
  enemyHud.hidden=!enemy||(this.def?.boss&&enemy.hp<=0);
  const defeat=document.getElementById('battle-defeat');
  const lost=this.scene?.battle?.outcome==='lost'&&!this.scene.lab&&!this.scene.transitioning&&!this.mode;
  defeat.hidden=!lost;
  document.getElementById('boss-defeat-actions').hidden=!lost||!this.def?.boss;
  if(lost)setText('battle-defeat-hint',this.def?.boss
   ? `[${this.input.icon(0,'confirm')}] / [${this.input.icon(1,'confirm')}] Retry · [${this.input.icon(0,'cancel')}] / [${this.input.icon(1,'cancel')}] Exit`
   : 'Returning to the clearing…');
  if(enemy){
   const meter=document.getElementById('battle-enemy-health');
   const name=enemy.name??'Grumpy Mushroom';
   if(enemyHud.firstElementChild.textContent!==name)enemyHud.firstElementChild.textContent=name;
   meter.setAttribute('aria-label',name+' health');
   meter.max=enemy.maxHP;meter.value=enemy.hp;
  }
  if(this.mode==='inventory')this.journal.render();
 }
 update(frame,scene,time){
  this.scene=scene;
  if(this.mail.active){const was=this.paused;this.mail.update(frame,time);if(!was&&this.paused)return true;}
  if(this.route.active){const was=this.paused;this.route.update(frame,time);if(!was&&this.paused)return true;}
  if(this.mode==='shop'){if(frame.pause||frame.players[0]?.cancel)this.shop.close();else this.navigateMenu({...frame,players:[frame.players[0]]},time);this.renderState();return true;}
  const wasPaused=this.paused,previousMode=this.mode,devices=JSON.stringify(this.input.devices);
  if(devices!==this.lastDevices){const initialized=Boolean(this.lastDevices);this.lastDevices=devices;document.getElementById('device-list').replaceChildren(...this.input.devices.map(d=>{const e=document.createElement('div');e.textContent=`P${d.player} — ${d.label}`;return e;}));frame.players.forEach((p,i)=>setText(`p${i+1}-input`,p.gamepad===null?(i?'Arrows · Enter interact':'WASD · E interact'):`Pad ${p.gamepad+1} · Stick / A / X`));if(initialized)this.say('Input devices updated. Press H to check assignments.',3500);}
  scene.dialoguePreview?.render();
  if(frame.pause){if(this.mode==='inventory'){if(frame.players[this.journalOwner]?.pause)this.backFromPanel();}else if(this.mode==='dialogue'){if(frame.players[this.dialogue.owner]?.cancel)this.cancelDialogue(this.dialogue.owner);else this.togglePause();}else this.togglePause();}
  if(frame.controls&&this.mode!=='inventory')this.openPanel('controls');
  if(frame.inventory){const owner=frame.inventoryOwner??0;if(this.mode!=='inventory'||frame.players[this.journalOwner]?.inventory)this.openPanel('inventory',this.mode==='inventory'?this.journalOwner:owner);}
  if(frame.map&&!this.paused&&!scene.battle)this.toggleMap();if(frame.fullscreen)this.fullscreen();
  if(this.mode==='dialogue'&&previousMode==='dialogue'&&!frame.pause&&!frame.controls&&!frame.inventory){const owner=this.dialogue.owner;const axis=frame.players[owner]?.navY??frame.players[owner]?.y;const direction=axis>.55?1:axis<-.55?-1:0;if(direction&&time>=(this.choiceRepeatAt??0)&&this.dialogue.select(owner,direction)){this.choiceRepeatAt=time+250;this.renderDialogue();}if(!direction)this.choiceRepeatAt=0;const actor=this.dialogue.definition.sharedAdvance&&(!this.dialogue.definition.choices?.length||this.dialogue.index<this.dialogue.definition.lines.length-1)?frame.players.findIndex(p=>p.interact):frame.players[owner]?.interact?owner:-1;if(actor>=0&&(!this.dialogue.definition.sharedAdvance||time>=(this.confirmAfter??0))){this.confirmAfter=time+160;if(this.dialogue.definition.claimOwnerOnFirstAdvance&&this.dialogue.index===0)this.dialogue.owner=actor;frame.players[actor].interact=false;this.advanceDialogue(actor);}else if(frame.players[owner]?.cancel){frame.players[owner].cancel=false;this.cancelDialogue(owner);}}
  else if(wasPaused&&this.mode&&this.mode!=='dialogue'){if((this.mode==='inventory'?[frame.players[this.journalOwner]]:frame.players).some(p=>p?.cancel)){if(['controls','inventory'].includes(this.mode))this.backFromPanel();else this.show(null);}else this.navigateMenu(frame,time);}
  if(this.mode==='dialogue'){
   if(!this.dialogue.blocking&&this.dialogueClosesAt&&time>=this.dialogueClosesAt){this.dialogue.reset();this.show(null);}
   else setText('dialogue-owner',this.dialogueHint());
  }if(this.mode==='inventory')this.renderJournalOwner();
  this.renderState();if(scene.geometry&&scene.def&&!scene.def.battle&&time-this.mapTime>UI_THEME.mapInterval){this.drawMap(scene);this.mapTime=time;}return wasPaused||this.paused;
 }
 renderJournalOwner(){const owner=this.journalOwner;setText('journal-owner',`${owner?'Peb':'Pip'} controls the Journal · [${this.input.icon(owner,'confirm')}] Confirm · [${this.input.icon(owner,'cancel')}] Back · [${this.input.icon(owner,'inventory')}] Close${this.input.devices[owner]?.connected===false?' · Device disconnected: reconnect it or close with the mouse.':''}`);}
 navigateMenu(frame,time){const commands=this.mode==='inventory'?[frame.players[this.journalOwner]]:frame.players,buttons=Array.from(document.querySelectorAll(`#${this.mode}-view button:enabled`));if(!buttons.length)return;const direction=commands.some(p=>(p.navY??p.y)>.55||(p.navX??0)>.55)?1:commands.some(p=>(p.navY??p.y)<-.55||(p.navX??0)<-.55)?-1:0;if(direction&&(direction!==this.menuDirection||time>=this.menuRepeatAt)){let index=buttons.indexOf(document.activeElement);index=(Math.max(0,index)+direction+buttons.length)%buttons.length;buttons[index].focus({preventScroll:this.mode!=='inventory'});this.menuRepeatAt=time+(direction!==this.menuDirection?350:180);}this.menuDirection=direction;if(commands.some(p=>p.interact)){const selected=buttons.includes(document.activeElement)?document.activeElement:buttons[0];selected.click();}}
 setStatus(text){setText('status',/stay together|far apart|DEVELOPER PREVIEW|P1 E \/ P2/i.test(text??'')?'':text);}
 drawQuestPins(c,scene,ox,oy,scale){
  const {def}=scene,portal=id=>def.portals.find(p=>p.id===id);
  const npc=id=>def.objects.find(o=>o.id===id&&scene.worldObjects?.visible(o));
  const pins=[
   ["Nib's Coins",'a_merchants_favor',npc('nib')],
   ["Hazel's Letter",HAZEL_QUEST,npc('hazel')??portal('hazel-entry')],
   ["Moss's Burrow",MOSS_ATTIC_QUEST,npc('moss')??portal('moss-entry')],
   ["Drizzle's Waterway",DRIZZLE_QUEST,npc('drizzle')??portal('drizzle-entry')],
   ['Forgotten Camp',CAMP_ECHOES,def.props.find(p=>p.id==='camp-door')],
  ];
  c.save();
  c.font='bold 16px "Patrick Hand"';
  c.textAlign='center';
  c.textBaseline='bottom';
  c.lineJoin='round';
  for(const [label,id,point] of pins){
   if(!point)continue;
   const x=ox+point.x*scale,y=oy+point.y*scale,r=this.mapVisible?6:9;
   const completed=this.state.quests.records[id]?.status==='completed';
   c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r,y);c.lineTo(x,y+r);c.lineTo(x-r,y);c.closePath();
   c.fillStyle=completed?'#9fbc8c':'#f6cf62';c.fill();c.lineWidth=2;c.strokeStyle='#513c29';c.stroke();
   if(this.mapVisible){
    const inset=c.measureText(label).width/2+5;
    const labelX=Math.max(inset,Math.min(x,c.canvas.width-inset));
    c.lineWidth=4;c.strokeStyle='#eee2be';c.strokeText(label,labelX,y-7);
    c.fillStyle='#403024';c.fillText(label,labelX,y-7);
   }
  }
  c.restore();
 }
 drawMap(scene){
  const canvas=document.getElementById('minimap'),c=canvas.getContext('2d');if(!c)return;
  const {def,geometry}=scene,pad=22;
  const isChapter=def.id==='woodland';
  const count=scene.players.length||1;
  const x=scene.players.reduce((total,bird)=>total+bird.x,0)/count;
  const y=scene.players.reduce((total,bird)=>total+bird.y,0)/count;
  const region=isChapter?chapterRegionAt(x,y):null;
  const marker=document.getElementById('map-region');
  marker.hidden=!region;
  if(region)marker.textContent=region.label;
  const local=isChapter&&!this.mapVisible;
  const scale=Math.min((canvas.width-pad*2)/(local?2200:geometry.width),(canvas.height-pad*2)/(local?1940:geometry.height));
  const ox=canvas.width/2-(local?x:geometry.width/2)*scale;
  const oy=canvas.height/2-(local?y:geometry.height/2)*scale;
  c.clearRect(0,0,canvas.width,canvas.height);
  if(this.mapVisible){c.fillStyle='#e5dec5';c.fillRect(0,0,canvas.width,canvas.height);}
  for(const cell of geometry.cells){
   const [col,row]=cell.split(',').map(Number),x=col*TILE,y=row*TILE;
   const area=region&&chapterRegionAt(x+TILE/2,y+TILE/2);
   c.fillStyle=area===region&&area?'#b2a469':area?.color??'#a5af83';
   c.fillRect(ox+x*scale,oy+y*scale,TILE*scale+.3,TILE*scale+.3);
  }
  const rect=(p,color)=>{c.fillStyle=color;c.fillRect(ox+(p.x-p.w/2)*scale,oy+(p.y-p.h/2)*scale,Math.max(3,p.w*scale),Math.max(3,p.h*scale));};
  def.props.forEach(p=>rect(p,'#536b50'));for(const o of def.objects??[]){if(!scene.worldObjects?.visible(o))continue;if(o.type==='door')rect(o,scene.worldObjects.doorOpen(o)?'#b8d5bf':'#cda781');else if(o.type!=='wall')rect(o,o.type==='pickup'?'#e6d6a5':o.type==='npc'?'#c7d8ed':'#536b50');}
  if(def.puzzle){rect(def.puzzle.gate,scene.puzzle.solved?'#b9d8b0':'#e8a879');for(const p of def.puzzle.plates){c.fillStyle='#e9cf83';c.fillRect(ox+p.x*scale-3,oy+p.y*scale-3,6,6);}}
  if(def.final)rect(def.final,'#b8d5bf');
  def.portals.forEach((p,i)=>{
   if(p.id==='tree-arena'){
    const x=ox+p.x*scale,y=oy+p.y*scale,r=this.mapVisible?11:14;
    c.save();c.translate(x,y);c.scale(r/10,r/10);
    c.beginPath();c.moveTo(-8,-1);c.lineTo(-10,-10);c.lineTo(-3,-6);c.quadraticCurveTo(0,-8,3,-6);c.lineTo(10,-10);c.lineTo(8,-1);c.quadraticCurveTo(11,7,0,11);c.quadraticCurveTo(-11,7,-8,-1);c.closePath();
    c.fillStyle='#753952';c.fill();c.strokeStyle='#f5d8a0';c.lineWidth=1.5;c.stroke();
    c.fillStyle='#ffe6ad';c.fillRect(-5,0,3,2);c.fillRect(2,0,3,2);
    c.restore();return;
   }
   rect(p,'#c5e6d7');if(this.mapVisible){c.fillStyle=UI_THEME.ink;c.font='20px \"Patrick Hand\"';c.fillText(String(i+1),ox+p.x*scale+8,oy+p.y*scale-7);}});
  if(isChapter&&this.mapVisible){
   c.textAlign='center';
   for(const label of CHAPTER_REGIONS){
    c.fillStyle=UI_THEME.ink;
    c.font=label===region?'bold 17px "Patrick Hand"':'15px "Patrick Hand"';
    c.fillText(label.label,ox+label.x*scale,oy+label.y*scale);
   }
   c.textAlign='start';
  }else if(def.review&&this.mapVisible){c.font='18px "Patrick Hand"';c.textAlign='center';for(const m of def.landmarks){c.fillStyle=UI_THEME.ink;c.fillText(m.title,ox+m.x*scale,oy+m.y*scale);}c.textAlign='start';}
  if(scene.cameraController&&this.mapVisible){const v=scene.cameraController.layout,center=scene.cameraController.center;c.strokeStyle='#302d2970';c.lineWidth=1;c.strokeRect(ox+(center.x-v.width/2)*scale,oy+(center.y-v.height/2)*scale,v.width*scale,v.height*scale);}
  if(isChapter)this.drawQuestPins(c,scene,ox,oy,scale);
  scene.players.forEach((player,index)=>{
   const px=ox+player.x*scale,py=oy+player.y*scale,radius=this.mapVisible?7:(index===0?15:12);
   c.beginPath();
   if(index===0){c.moveTo(px,py-radius);c.lineTo(px+radius,py);c.lineTo(px,py+radius);c.lineTo(px-radius,py);c.closePath();}
   else c.arc(px,py,radius,0,Math.PI*2);
   c.fillStyle=index?'#aad7f0':'#f4b871';
   c.strokeStyle='#201b18';c.lineWidth=this.mapVisible?2:5;
   c.fill();c.stroke();
  });
 }
}
