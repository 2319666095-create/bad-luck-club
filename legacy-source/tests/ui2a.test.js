import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { GameUI } from '../src/ui/GameUI.js';
import { GameState } from '../src/state/GameState.js';
import { InputManager } from '../src/input/InputManager.js';
import { movePlayers } from '../src/systems/MovementController.js';
// Minimal DOM substitute for UI logic; this is not browser/rendering verification.
function mount(t){
 const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8'),elements=new Map(),doc={activeElement:null};
 class Element {
  constructor(id='',tag='DIV'){this.id=id;this.tagName=tag;this.textContent='';this.children=[];this.events={};this.classes=new Set();this.classList={toggle:(name,value)=>value?this.classes.add(name):this.classes.delete(name),add:name=>this.classes.add(name),remove:name=>this.classes.delete(name)};}
  addEventListener(name,fn){this.events[name]=fn;}focus(){doc.activeElement=this;}matches(selector){return selector.split(',').some(s=>s.trim().toUpperCase()===this.tagName);}replaceChildren(...nodes){this.children=nodes;}append(...nodes){this.children.push(...nodes);}setAttribute(name,value){this[name]=value;}click(){this.events.click?.();}
 }
 for(const match of html.matchAll(/<([a-z]+)[^>]*\bid="([^"]+)"/g)){assert(!elements.has(match[2]),`duplicate DOM ID ${match[2]}`);elements.set(match[2],new Element(match[2],match[1].toUpperCase()));}
 const viewButtons={preview:['preview-enter','preview-cancel'],pause:['resume','menu-inventory','menu-controls','menu-map','restart'],controls:['close-controls'],inventory:['close-inventory'],dialogue:['dialogue-next','dialogue-close'],end:['keep-exploring','restart-end']};
 doc.getElementById=id=>{assert(elements.has(id),`Missing actual HTML element: ${id}`);return elements.get(id);};doc.createElement=tag=>new Element('',tag.toUpperCase());doc.querySelectorAll=selector=>{const view=selector.match(/^#(.*)-view button$/)?.[1];if(view==='inventory'){const buttons=node=>node.children.flatMap(c=>[...(c.tagName==='BUTTON'?[c]:[]),...buttons(c)]);return [...buttons(elements.get('journal-tabs')),...buttons(elements.get('inventory-items')),elements.get('close-inventory')];}return (viewButtons[view]??[]).map(id=>doc.getElementById(id));};doc.querySelector=selector=>doc.querySelectorAll(selector)[0]??null;
 const prior=globalThis.document;globalThis.document=doc;t.after(()=>{globalThis.document=prior;});const state=new GameState(),input=new InputManager(null),ui=new GameUI(state,input);return {doc,elements,state,input,ui};
}
const frame=(owner=-1)=>({players:[0,1].map(i=>({x:1,y:0,interact:i===owner,flutter:false,peck:false,gamepad:null})),pause:false,inventory:false,controls:false,map:false,fullscreen:false});
test('actual dialogue UI blocks both movement commands and ignores the other player',t=>{const {ui}=mount(t),birds=[{x:0,y:0,w:30,h:27,vx:0,vy:0},{x:100,y:0,w:30,h:27,vx:0,vy:0}];ui.startDialogue({name:'Keeper',lines:['one','two']},0);assert(ui.paused);let consumed=ui.update(frame(1),{},100);if(!consumed)movePlayers(birds,frame().players,1/60,[]);assert.equal(birds[0].x,0);assert.equal(birds[1].x,100);assert.equal(ui.dialogue.index,0);ui.update(frame(0),{},120);assert.equal(ui.dialogue.index,1);ui.update(frame(0),{},140);assert(!ui.paused);});
test('non-owner Enter on the focused dialogue button is captured rather than a native advance',t=>{const {ui,input,elements}=mount(t);ui.startDialogue({name:'NPC',lines:['one','two']},0);elements.get('dialogue-next').focus();let prevented=false;input.onDown({code:'Enter',target:elements.get('dialogue-next'),preventDefault:()=>prevented=true});assert(prevented);ui.update(input.poll([]),{},100);assert.equal(ui.dialogue.index,0);});
test('holding the opening interaction does not skip the first dialogue line',t=>{const {ui,input,elements}=mount(t),event={code:'KeyE',target:elements.get('game'),preventDefault(){}};input.onDown(event);input.poll([]);ui.startDialogue({name:'NPC',lines:['one','two']},0);input.onDown(event);ui.update(input.poll([]),{},100);assert.equal(ui.dialogue.index,0);input.onUp(event);input.onDown(event);ui.update(input.poll([]),{},120);assert.equal(ui.dialogue.index,1);});
test('inventory, pause and controls preserve the owned conversation and line',t=>{const {ui}=mount(t);ui.startDialogue({name:'NPC',lines:['one','two','three']},1);ui.advanceDialogue(1);assert.equal(ui.dialogue.index,1);ui.openPanel('inventory');assert.equal(ui.mode,'inventory');ui.backFromPanel();assert.equal(ui.mode,'dialogue');ui.togglePause();assert.equal(ui.mode,'pause');ui.openPanel('controls');ui.backFromPanel();assert.equal(ui.mode,'pause');ui.togglePause();assert.equal(ui.mode,'dialogue');assert.equal(ui.dialogue.owner,1);assert.equal(ui.dialogue.index,1);});
test('temporary inventory shows retained item names/descriptions and independent Misfortune',t=>{const {state,ui,elements}=mount(t);state.inventory.add('damaged_receipt');state.players[0].combatMisfortune=6;ui.journal.tab='Key Items';ui.openPanel('inventory');ui.update(frame(),{},100);const rows=elements.get('inventory-items').children.filter(n=>n.tagName==='ARTICLE');assert.equal(rows.length,1);assert.match(rows[0].children[0].textContent,/Damaged Receipt/);assert.match(rows[0].children[1].textContent,/Old Archives/);assert.equal(elements.get('p1-misfortune')['aria-label'],'Misfortune: 6 of 15');assert.equal(elements.get('p1-misfortune').children.filter(x=>x.className.endsWith(' full')).length,6);assert.equal(elements.get('p2-misfortune')['aria-label'],'Misfortune: 0 of 15');assert.equal(elements.get('p2-misfortune').children.length,15);});
test('only the initiating player can leave with owned cancel bindings; no quest commit on cancel',t=>{const {ui}=mount(t);let calls=0;ui.startDialogue({name:'NPC',lines:['one','two'],onComplete:()=>calls++},1);let f=frame();f.players[0].cancel=true;ui.update(f,{},100);assert(ui.dialogue.active);f=frame();f.players[1].cancel=true;assert(ui.update(f,{},120));assert(!ui.dialogue.active);assert(!ui.paused);assert.equal(calls,0);});
test('native Enter closing an overlay must be released before it can advance owned dialogue',t=>{const {ui,input,elements}=mount(t);ui.startDialogue({name:'NPC',lines:['one','two']},1);ui.openPanel('controls');const event={code:'Enter',target:elements.get('close-controls'),preventDefault(){}};input.onDown(event);elements.get('close-controls').click();assert.equal(ui.mode,'dialogue');input.onDown({...event,target:elements.get('game')});ui.update(input.poll([]),{},100);assert.equal(ui.dialogue.index,0);input.onUp(event);input.onDown({...event,target:elements.get('game')});ui.update(input.poll([]),{},120);assert.equal(ui.dialogue.index,1);});

test('preview offers deliberate entry, cancels safely, and Peck no longer cancels dialogue',t=>{const {ui,elements}=mount(t);let entered=0;ui.scene={enterDeveloperPreview(){entered++;ui.show(null);}};ui.handleResult({preview:true},{index:0});assert.equal(ui.mode,'preview');assert.equal(entered,0);elements.get('preview-cancel').click();assert.equal(entered,0);ui.handleResult({preview:true},{index:1});elements.get('preview-enter').click();assert.equal(entered,1);ui.startDialogue({name:'NPC',lines:['one','two']},0);const f=frame();f.players[0].peck=true;ui.update(f,{},100);assert(ui.dialogue.active);});
test('Travel Journal equips two separate copies through actual buttons and returns unequipped copies',t=>{const {ui,state,elements}=mount(t);state.sharedCards.poison_mushroom=2;ui.openPanel('inventory');ui.update(frame(),{},100);const getButtons=node=>node.children.flatMap(c=>[...(c.tagName==='BUTTON'?[c]:[]),...getButtons(c)]);const click=text=>{const button=getButtons(elements.get('inventory-items')).find(b=>b.textContent===text);assert(button,text);button.click();};click('Equip to Pip');click('Equip to Peb');assert.equal(state.cardCopies.filter(c=>c.owner===0).length,1);assert.equal(state.cardCopies.filter(c=>c.owner===1).length,1);click('Unequip from Pip');assert.equal(state.cardCopies.filter(c=>c.owner===null).length,1);assert.equal(state.cardCopies.filter(c=>c.owner===1).length,1);});
test('hybrid gamepad Y opens owned Journal; Dpad+A equip both copies without mouse; keyboard cannot interfere',t=>{
 const {ui,state,input,doc}=mount(t);state.sharedCards.poison_mushroom=2;const pad=pressed=>({index:0,id:'hybrid',axes:[0,0],buttons:Array.from({length:16},(_,i)=>({pressed:pressed.includes(i)}))});let time=0;
 const step=(pressed=[])=>ui.update(input.poll([pad(pressed)]),{def:{id:'woodland'}},time+=300);
 step([3]);assert.equal(ui.mode,'inventory');assert.equal(ui.journalOwner,1);assert.equal(doc.activeElement.textContent,'Cards');input.pressed.add('KeyE');input.held.add('KeyS');step();assert.equal(doc.activeElement.textContent,'Cards');input.held.clear();
 const seek=label=>{for(let i=0;i<25&&doc.activeElement.textContent!==label;i++){step([13]);step();}assert.equal(doc.activeElement.textContent,label);step([0]);step();};
 seek('Equip to Pip');seek('Equip to Peb');assert.deepEqual(state.cardCopies.map(c=>c.owner),[0,1]);seek('Unequip from Pip');assert.equal(state.cardCopies[0].owner,null);
 input.pressed.add('KeyI');step();assert.equal(ui.mode,'inventory');step([3]);assert.equal(ui.mode,null);
});
test('keyboard Journal owner can navigate/equip with WASD+E while gamepad actions are ignored',t=>{
 const {ui,state,input,doc,elements}=mount(t);state.sharedCards.poison_mushroom=2;let time=0;const pad=pressed=>({index:0,id:'pad',axes:[0,0],buttons:Array.from({length:16},(_,i)=>({pressed:pressed.includes(i)}))});const step=buttons=>ui.update(input.poll([pad(buttons??[])]),{},time+=300);
 input.pressed.add('KeyI');step();assert.equal(ui.journalOwner,0);const start=doc.activeElement;step([0,13]);assert.equal(doc.activeElement,start);
 for(let i=0;i<25&&doc.activeElement.textContent!=='Equip to Pip';i++){input.held.add('KeyS');step();input.held.clear();step();}assert.equal(doc.activeElement.textContent,'Equip to Pip');input.pressed.add('KeyE');step();assert.equal(state.cardCopies[0].owner,0);
 let prevented=false;input.onDown({code:'Enter',target:elements.get('close-inventory'),preventDefault(){prevented=true;}});assert(prevented);step();assert.equal(ui.mode,'inventory');input.pressed.add('Space');step();assert.equal(ui.mode,null);
});
test('shared Moss dialogue takes one confirm per frame with debounce, choice remains owned',t=>{const {ui}=mount(t);ui.startDialogue({sharedAdvance:true,lines:['one','two','three'],choices:[{label:'Help'},{label:'Leave'}]},1);const both=frame();both.players.forEach(p=>p.interact=true);ui.update(both,{},100);assert.equal(ui.dialogue.index,1);ui.update(both,{},120);assert.equal(ui.dialogue.index,1);ui.update(frame(0),{},300);assert.equal(ui.dialogue.index,2);ui.update(frame(0),{},500);assert(ui.dialogue.active);ui.update(frame(1),{},700);assert(!ui.dialogue.active);});

test('presentation keeps Moss branching owned and casual remarks anchored',t=>{const {ui,elements}=mount(t);let helped=0;ui.startDialogue({name:'Moss',presentation:'bubble',sharedAdvance:true,lines:[{speaker:'Moss',text:'First'},{speaker:'Pip',text:'Second'}],choices:[{label:'Help',onSelect:()=>helped++},{label:'Leave'}]},1);assert(elements.get('dialogue-view').classes.has('important-dialogue'));assert.equal(elements.get('dialogue-choices').children.length,0);ui.update(frame(0),{},100);assert.equal(elements.get('dialogue-choices').children.length,2);ui.update(frame(0),{},400);assert.equal(helped,0);ui.update(frame(1),{},700);assert.equal(helped,1);ui.startDialogue({name:'Pip',presentation:'bubble',lines:['Hello']},0);assert(elements.get('dialogue-view').classes.has('speech-bubble'));assert(!elements.get('dialogue-view').classes.has('important-dialogue'));});
test('HUD uses live battle HP and fractional Misfortune; minimap stays present when closed',t=>{const {ui,state,elements}=mount(t);state.players[0].combatMisfortune=.5;ui.scene={battle:{birds:[{hp:2,misfortune:3.5},{hp:0,misfortune:9}]}};ui.renderState();assert.equal(elements.get('p1-health').children.filter(x=>x.className.endsWith(' full')).length,2);assert.equal(elements.get('p1-misfortune').children.length,15);assert.equal(elements.get('p1-misfortune').children.filter(x=>x.className.endsWith(' half')).length,1);assert.match(elements.get('p2-health')['aria-label'],/recovering/);ui.toggleMap(true);assert(!elements.get('map-panel').classes.has('compact-map'));ui.toggleMap(false);assert(elements.get('map-panel').classes.has('compact-map'));assert(!elements.get('map-panel').classes.has('hidden'));assert.equal(state.players[0].combatMisfortune,.5);});

test('existing Drizzle placeholder line uses important panel without inventing content',t=>{const {ui,elements}=mount(t);const text='Drizzle: existing placeholder';ui.handleResult({feedback:text,target:{source:{type:'npc',label:'Drizzle'}}},{index:1});assert.equal(ui.dialogue.line.text,text);assert.equal(ui.dialogue.owner,1);assert(elements.get('dialogue-view').classes.has('important-dialogue'));});

test('Moss exact choices work through actual keyboard and simulated controller confirm/navigation',t=>{
 const {ui,input,state}=mount(t);const pad=buttons=>({index:0,id:'test controller',axes:[0,0],buttons:Array.from({length:16},(_,i)=>({pressed:buttons.includes(i)}))});let clock=0;
 for(const owner of [0,1])for(const rude of [false,true]){let chosen='';ui.startDialogue({name:'Moss',sharedAdvance:true,cancelable:false,lines:['one','two','three','four','five'],choices:[{label:'We can help you.',onSelect:()=>chosen='help'},{label:"What's your problem, old man?",onSelect:()=>chosen='rude'}]},owner);
 const step=(buttons=[])=>ui.update(input.poll([pad(buttons)]),{},clock+=300);
 const confirm=()=>{if(owner===0)input.pressed.add('KeyE');step(owner===1?[0]:[]);step();};
 for(let n=0;n<4;n++)confirm();if(rude){if(owner===0)input.held.add('KeyS');step(owner===1?[13]:[]);input.held.clear();step();}confirm();assert.equal(chosen,rude?'rude':'help');assert(!ui.dialogue.active);
 }
});

// Run the production WorldScene -> MushroomForestScene -> MossScene update chain.
// Only Phaser drawing/camera/audio are substituted; input, registry, UI and state are real.
import {MossIntroduction} from '../src/systems/MossIntroduction.js';
import {WorldObjects} from '../src/systems/WorldObjects.js';
import {stopPlayers} from '../src/systems/MovementController.js';
import {buildGeometry} from '../src/world/geometry.js';
import {connectMoss} from '../src/world/MossBurrow.js';
import {woodlandForReview} from '../src/world/Chapter2A.js';
import {EXPLORATION} from '../src/systems/ExplorationConfig.js';
import {canOccupy} from '../src/systems/physics.js';
function actualMossScene(t){
 const context=mount(t),{ui,input,state}=context;
 const compile=(name,deps)=>{const source=fs.readFileSync(new URL(`../src/scenes/${name}.js`,import.meta.url),'utf8').replace(/^import .*;\n/gm,'').replace(`export class ${name}`,`class ${name}`);return Function(...Object.keys(deps),source+`;return ${name};`)(...Object.values(deps));};
 const base={gameState:state,input,ui,stopPlayers,movePlayers,inputDiagnostics:{update(){}},C:EXPLORATION,promptLabel:()=> 'Talk',playersInZone:()=>[false,false]};
 const World=compile('WorldScene',{...base,Phaser:{Scene:class{}}});
 const Mushroom=compile('MushroomForestScene',{...base,WorldScene:World});
 const Scene=compile('MossScene',{...base,MushroomForestScene:Mushroom,MossIntroduction,toolClatter(){},drawMoss(){}});
 const def=connectMoss(woodlandForReview(false)),scene=new Scene(def),g=buildGeometry(def);
 const graphic=new Proxy({},{get:()=>()=>graphic});
 const players=[{x:1070,y:2040},{x:1170,y:2050}].map((p,i)=>({...p,index:i,w:30,h:27,facing:{x:0,y:-1},prompt:graphic,render(){}}));
 Object.assign(scene,{def,geometry:g,players,crates:[],moss:def.objects.find(o=>o.id==='moss'),mossIntro:new MossIntroduction(state),mossActor:graphic,mossTools:graphic,time:{now:0},renderer:{objectViews:new Map(),update(){},updateObjects(){}},peckMarker:graphic,cameraController:{limits:{x:650,y:390},update(){}},transitions:{update(){},hint:''}});
 scene.worldObjects=new WorldObjects(def,state,g,[]);scene.worldObjects.registry.objects.find(o=>o.id==='moss').actions.interact=p=>scene.talkToMoss(p.index);scene.saveSession=()=>{};ui.drawMap=()=>{};t.after(()=>{clearTimeout(ui.toastTimer);clearTimeout(ui.itemTimer);});
 const pad=buttons=>({index:0,id:'integration pad',axes,buttons:Array.from({length:16},(_,i)=>({pressed:buttons.includes(i)}))});let buttons=[],axes=[0,0];input.source=()=>[pad(buttons)];
 const step=(pressed=[],dt=40,stick=[0,0])=>{buttons=pressed;axes=stick;scene.time.now+=dt;scene.update(scene.time.now,dt);};
 return {...context,scene,step};
}
for(const owner of [0,1])for(const rude of [false,true])test(`full scene dual approach and ${rude?'rude / later help':'help'} via ${owner?'simulated gamepad':'keyboard'}`,t=>{
 const {scene,ui,input,state,step}=actualMossScene(t);
 // One bird alone must not trigger. Then BOTH enter, without pressing confirm.
 scene.players[1].x=1500;step();assert(!scene.mossAnimation);scene.players[1].x=1170;step();assert.equal(scene.mossAnimation.kind,'slip');assert(!ui.paused);
 for(let n=0;n<75;n++)step();assert.equal(scene.mossAnimation,null);assert.equal(ui.dialogue.definition.lines.length,5);assert.equal(ui.dialogue.index,0);
 const confirm=()=>{if(owner===0)input.pressed.add('KeyE');step(owner?[0]:[],200);step([],200);};
 for(let n=0;n<4;n++)confirm();assert.equal(ui.dialogue.owner,owner);assert.deepEqual(ui.dialogue.definition.choices.map(c=>c.label),['We can help you.',"What's your problem, old man?"]);
 if(rude){if(!owner)input.held.add('KeyS');step(owner?[13]:[],300);input.held.clear();step([],300);}confirm();
 if(rude){assert.equal(state.moss.repairQuest,'AVAILABLE');assert.equal(state.players[0].combatMisfortune,0);confirm();assert.equal(scene.mossAnimation.kind,'bump');for(let n=0;n<32;n++)step();assert.equal(state.players[0].combatMisfortune,.5);confirm();assert(!ui.paused);step();assert(!scene.mossAnimation);ui.startDialogue(scene.mossDialogue(owner),owner);confirm();assert(state.moss.helpAccepted);assert.equal(state.players[0].combatMisfortune,.5);}
 else assert(state.moss.helpAccepted);
 assert.equal(state.moss.repairQuest,'ACTIVE');assert.equal(state.quests.get('moss_broken_lift').status,'active');assert(state.moss.firstEncounterSeen);
});
test('same-frame keyboard + controller interaction cannot open dialogue during fall',t=>{
 const {scene,ui,input,step}=actualMossScene(t);input.pressed.add('KeyE');step([0]);assert.equal(scene.mossAnimation.kind,'slip');assert.equal(ui.mode,null);for(let n=0;n<75;n++)step();assert.equal(ui.dialogue.index,0);assert.equal(ui.dialogue.definition.lines.length,5);assert.equal(ui.dialogue.definition.choices.length,2);
});
test('developer replay stages collision-safe birds; keyboard + stick movement enters trigger and preserves unrelated state',t=>{
 const {scene,state,input,step,ui}=actualMossScene(t);state.inventory.add('rusty_wrench');state.sharedCards.poison_mushroom=2;state.moss.firstEncounterSeen=true;state.moss.bumpSeen=true;state.moss.installed={rusty_wrench:true};scene.resetMossEncounter();assert(scene.players.every(p=>canOccupy(p,scene.geometry.solids)));assert(!scene.mossIntro.near(scene.players,scene.moss));assert(state.inventory.has('rusty_wrench'));assert.equal(state.sharedCards.poison_mushroom,2);assert(state.moss.bumpSeen);assert(state.moss.installed.rusty_wrench);
 input.held.add('KeyW');for(let n=0;n<15&&!scene.mossAnimation;n++)step([],40,[0,-1]);assert.equal(scene.mossAnimation?.kind,'slip',JSON.stringify({p:scene.players.map(p=>[p.x,p.y]),frame:scene.inputFrame,mode:ui.mode}));assert(scene.players.every(p=>p.y<2250));assert(!ui.paused);for(let n=0;n<75;n++)step();assert.equal(ui.dialogue.index,0);assert.equal(ui.dialogue.definition.choices.length,2);
});
test('completed public-save encounter does not replay, still offers repeat dialogue and keeps fortune/items',t=>{
 const {scene,state,ui,step}=actualMossScene(t);scene.mossIntro.offerHelp();scene.mossIntro.bumpPip();state.inventory.add('rusty_wrench');for(let n=0;n<80;n++)step();assert(!scene.mossAnimation);assert(!ui.dialogue.active);assert.equal(scene.talkToMoss(1).dialogue.lines.length,1);assert.equal(state.players[0].combatMisfortune,.5);assert(state.inventory.has('rusty_wrench'));
});
