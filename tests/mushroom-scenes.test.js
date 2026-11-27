// Execute the actual scene orchestration against small Phaser-service doubles.
// This verifies callbacks and state flow, not WebGL/browser painting.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {GameState} from '../src/state/GameState.js';
import {MushroomBattle} from '../src/combat/MushroomBattle.js';
import {commitVictory,battleSnapshot,INTRO_LINES,VICTORY_LINES,encounterState,ENCOUNTER_ZONE} from '../src/combat/MushroomEncounter.js';
import {MUSHROOM_ARENA} from '../src/combat/BattleArena.js';
import {stopPlayers} from '../src/systems/MovementController.js';
import {overlaps} from '../src/systems/physics.js';
import {battleVortex} from '../src/combat/BattleVortex.js';
import {drawMushroom,drawBattleEffects,drawMushroomGate,drawBattleStump,drawStars} from '../src/combat/BattlePresentation.js';
function load(name,dependencies){const source=fs.readFileSync(new URL(`../src/scenes/${name}.js`,import.meta.url),'utf8').replace(/^import .*;\n/gm,'').replace(`export class ${name}`,`class ${name}`);return Function(...Object.keys(dependencies),source+`;return ${name};`)(...Object.values(dependencies));}
function fixtures(){const state=new GameState(),calls=[],players=[{x:2755,y:4400,index:0,facing:{x:0,y:-1}},{x:2845,y:4400,index:1,facing:{x:0,y:-1}}];
 const ui={startDialogue(d,owner){this.definition=d;this.owner=owner;return true;},notify(){},say(){}};
 const input={clear(){calls.push('clear');}};const vortex=(_scene,options)=>{calls.push(options.reverse?'reverse':'vortex');options.onComplete();};
 class WorldScene{constructor(def){this.def=def;}saveSession(){}init(){}create(){}update(){}}
 return {state,calls,players,ui,input,vortex,WorldScene};}
test('actual intro completion launches one arena with identity/position snapshot; completed encounter never launches',()=>{
 const f=fixtures(),Scene=load('MushroomForestScene',{WorldScene:f.WorldScene,gameState:f.state,input:f.input,ui:f.ui,stopPlayers,overlaps,battleVortex:f.vortex,encounterState,battleSnapshot,INTRO_LINES,ENCOUNTER_ZONE,drawMushroomGate,gateChime(){}});
 const scene=new Scene({});Object.assign(scene,{players:f.players,encounter:encounterState(f.state),time:{now:100,delayedCall(_ms,fn){fn();}},scene:{start(...args){f.calls.push(args);}}});
 scene.beginEncounter(1);scene.beginEncounter(0);assert.equal(f.ui.owner,1);assert.equal(f.ui.definition.presentation,'bubble');assert.equal(f.ui.definition.cancelable,false);f.ui.definition.onComplete();const starts=f.calls.filter(Array.isArray);assert.equal(starts.length,1);assert.equal(starts[0][0],'mushroom-battle');assert.deepEqual(starts[0][1].snapshot.positions,f.players.map(({x,y,facing})=>({x,y,facing})));assert(scene.transitioning);
 scene.encounterStarted=false;scene.encounter.completed=true;f.ui.definition=null;scene.beginEncounter();assert.equal(f.ui.definition,null);
});
test('actual battle return commits once on victory and restores pre-battle identities on loss',()=>{
 for(const outcome of ['won','lost']){const f=fixtures(),Scene=load('MushroomBattleScene',{saveLocal(){},WorldScene:f.WorldScene,MUSHROOM_ARENA,MushroomBattle,battleVortex:f.vortex,commitVictory,VICTORY_LINES,drawMushroom,drawBattleEffects,drawStars,stopPlayers,gameState:f.state,input:f.input,ui:f.ui,inputDiagnostics:{}}),scene=new Scene();
 const snapshot=battleSnapshot(f.state,f.players);Object.assign(scene,{players:f.players,snapshot,battle:{birds:[{hp:3,misfortune:2},{hp:4,misfortune:5}]},scene:{start(...args){f.calls.push(args);}},cameras:{main:{once(_event,fn){this.fn=fn;},fadeOut(){this.fn();}}}});
 scene.returnToForest(outcome);scene.returnToForest(outcome);const starts=f.calls.filter(Array.isArray);assert.equal(starts.length,1);assert.equal(starts[0][0],'woodland');assert.equal(starts[0][1].battleReturn.outcome,outcome);assert.deepEqual(starts[0][1].battleReturn.snapshot,snapshot);
 if(outcome==='won'){assert.equal(f.state.sharedCards.poison_mushroom,2);assert(encounterState(f.state).completed);assert.equal(f.state.players[0].hp,3);}else{assert.deepEqual(f.state.players,snapshot.players);assert.deepEqual(f.state.sharedCards,{});assert(!encounterState(f.state).completed);}
 }
});
function graphic(){const calls=[];const g=new Proxy({calls},{get(target,key){if(key in target)return target[key];return (...args)=>{const check=v=>{if(typeof v==='number')assert(Number.isFinite(v),String(key));if(v&&typeof v==='object')Object.values(v).forEach(check);};args.forEach(check);calls.push([key,...args]);return g;};}});return g;}
test('arena props, enemy poses, warnings, clouds and effects draw finite Graphics commands',()=>{const g=graphic(),enemy={x:560,y:330,hp:24,remaining:.24};for(const phase of ['idle','warning','hop','defeated'])drawMushroom(g,{...enemy,phase},1);for(const open of [0,.5,1])drawMushroomGate(g,{x:2800,y:4080,w:600},open);drawBattleStump({add:{graphics:()=>g}},{x:210,y:330,h:45});drawStars(g,300,500,1);drawBattleEffects(g,{time:1,enemy:{...enemy,phase:'warning',attack:'hop',target:{x:500,y:400}},spores:[{x:500,y:500,radius:43}],effects:['peck','wind','fire','stomp'].map(kind=>({kind,x:400,y:500,direction:{x:0,y:-1},life:.1,max:.5}))});assert(g.calls.length>100);});
test('reusable vortex completes once forward and reverse with bounded geometry and cleanup',()=>{for(const reverse of [false,true]){let completed=0,config;const g=graphic(),scene={add:{graphics:()=>g},scale:{width:1280,height:720},cameras:{main:{width:1280,height:720,zoom:.9}},tweens:{add(c){config=c;return c;}}};battleVortex(scene,{reverse,onComplete:()=>completed++});assert.equal(config.duration,1000);for(const value of [.25,.5,.75,1]){config.targets.value=value;config.onUpdate();}config.onComplete();assert.equal(completed,1);assert.equal(g.calls.filter(c=>c[0]==='destroy').length,1);}});
