import assert from 'node:assert/strict';
import fs from 'node:fs';
import {GameState} from '../src/state/GameState.js';
import {DRIZZLE_QUEST,drizzleQuestStage,completeWaterwayBasin} from '../src/state/QuestSystem.js';
import {saveLocal,loadLocal} from '../src/state/LocalSave.js';
import {WaterwayRaincloud,RAIN_BASIN_POINT,rainBasinDialogue,inWaterwayArea} from '../src/systems/WaterwayRaincloud.js';
import {reminderRegistry,REMINDER_DEFAULT} from '../src/ui/BadLuckReminder.js';
import {createWoodland} from '../src/world/PlayableWorld.js';
import {buildRuntimeGeometry} from '../src/world/geometry.js';
import {PLAYER_SIZE,canOccupy} from '../src/systems/physics.js';
import {InputManager} from '../src/input/InputManager.js';
import {movePlayers} from '../src/systems/MovementController.js';
import {waterwayVisualState} from '../src/world/WaterwayEnvironment.js';
const geometry=buildRuntimeGeometry(createWoodland(),JSON.parse(fs.readFileSync(new URL('../levels/chapter/woodland.tmj',import.meta.url))));
const storage={value:null,setItem(k,v){this.value=v},getItem(){return this.value}};
for(const owner of [0,1]){
 const state=new GameState(),players=[0,1].map(index=>({x:index===owner?4520:4380,y:3560,index,...PLAYER_SIZE}));
 assert(players.every(p=>canOccupy(p,geometry.solids)));
 const input=new InputManager(null,()=>[]),event=code=>({code,preventDefault(){}});let calls=[];
 const model=new WaterwayRaincloud(state,{complete:i=>{calls.push(i);saveLocal(state,storage);}});
 const active=i=>state.players[i].combatMisfortune===15;
 const step=(n=1)=>{for(let i=0;i<n;i++){movePlayers(players,input.poll().players,.04,geometry.solids);model.update(players,active,.04);}};
 state.players[owner].combatMisfortune=15;step(100);assert.equal(calls.length,0);
 state.quests.activate(DRIZZLE_QUEST);state.quests.flag(DRIZZLE_QUEST,'stage','fill_basin');
 assert(inWaterwayArea(players));assert.equal(reminderRegistry.resolve(state,'woodland',{players}),REMINDER_DEFAULT);state.players[owner].combatMisfortune=0;step(100);assert.equal(model.model.elapsed,0);assert.equal(reminderRegistry.resolve(state,'woodland',{players}),REMINDER_DEFAULT);
 state.players[owner].combatMisfortune=15;step(40);assert(model.model.elapsed>1.5);state.players[owner].combatMisfortune=0;step();assert.equal(model.model.elapsed,0);
 state.players[owner].combatMisfortune=15;step(20);input.onDown(event(owner?'ArrowRight':'KeyD'));step(10);input.onUp(event(owner?'ArrowRight':'KeyD'));assert.equal(model.model.elapsed,0);
 // Return to the valid station using the actual movement controller.
 input.onDown(event(owner?'ArrowLeft':'KeyA'));step(10);input.onUp(event(owner?'ArrowLeft':'KeyA'));model.reset();
 step(74);assert.equal(drizzleQuestStage(state),'fill_basin');step();assert.deepEqual(calls,[owner]);assert.equal(drizzleQuestStage(state),'operate_gate');assert.equal(state.players[owner].combatMisfortune,15);
 assert.equal(waterwayVisualState('continue','forest',state),'filled');assert.equal(reminderRegistry.resolve(state,'woodland',{players}),null);assert.equal(rainBasinDialogue(owner).lines[0].speaker,owner?'Peb':'Pip');assert.equal(rainBasinDialogue(owner).lines[1].speaker,owner?'Pip':'Peb');
 assert(!completeWaterwayBasin(state));step(100);assert.equal(calls.length,1);const loaded=new GameState();assert(loadLocal(loaded,storage));assert.equal(drizzleQuestStage(loaded),'operate_gate');assert.equal(loaded.players[owner].combatMisfortune,15);input.destroy();
}
const state=new GameState();state.quests.activate(DRIZZLE_QUEST);state.quests.flag(DRIZZLE_QUEST,'stage','fill_basin');state.players.forEach(p=>p.combatMisfortune=15);
const pair=[{x:4480,y:3560,index:0},{x:4520,y:3560,index:1}],calls=[],model=new WaterwayRaincloud(state,{complete:i=>calls.push(i)});
for(let i=0;i<74;i++)model.update(pair,()=>true,.04);assert.equal(drizzleQuestStage(state),'fill_basin');assert.equal(model.owner,0);assert(completeWaterwayBasin(state));assert(!model.update(pair,()=>true,.04));assert.deepEqual(calls,[]);
assert.equal(reminderRegistry.resolve(state,'woodland',{players:pair}),null);
const double=new GameState();double.quests.activate(DRIZZLE_QUEST);double.quests.flag(DRIZZLE_QUEST,'stage','fill_basin');double.players.forEach(p=>p.combatMisfortune=15);let chosen=[];const both=new WaterwayRaincloud(double,{complete:i=>chosen.push(i)});assert.equal(reminderRegistry.resolve(double,'woodland',{players:pair,waterwayLayoutOnly:true}),null);assert.equal(reminderRegistry.resolve(double,'woodland',{players:[pair[0],{x:100,y:100}]}),null);for(let i=0;i<74;i++)both.update(pair,()=>true,.04);assert.equal(drizzleQuestStage(double),'fill_basin');both.update(pair,()=>true,.04);assert.deepEqual(chosen,[0]);
console.log('PASS E6 raincloud eligibility, input movement, interruption, deterministic owner, arbitration and persistence');
