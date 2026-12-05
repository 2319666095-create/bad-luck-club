import assert from 'node:assert/strict';
import fs from 'node:fs';
import {GameState} from '../src/state/GameState.js';
import {saveLocal,loadLocal} from '../src/state/LocalSave.js';
import {DRIZZLE_QUEST,DRIZZLE_STAGES,drizzleQuestStage,completeWaterwayBasin,completeWaterwayGate} from '../src/state/QuestSystem.js';
import {acceptDrizzleInvitation,completeDrizzleQuest,drizzleDialogue,WATERKEEPERS_CHARM} from '../src/systems/DrizzleEncounter.js';
import {DialogueSession} from '../src/systems/DialogueSession.js';
import {WorldObjects} from '../src/systems/WorldObjects.js';
import {createWoodland} from '../src/world/PlayableWorld.js';
import {buildRuntimeGeometry} from '../src/world/geometry.js';
import {PLAYER_SIZE} from '../src/systems/physics.js';
import {WATERWAY_PREVIEW_START,waterwayVisualState} from '../src/world/WaterwayEnvironment.js';
import {WaterwayRaincloud} from '../src/systems/WaterwayRaincloud.js';

const woodland=createWoodland();
const map=JSON.parse(fs.readFileSync(new URL('../levels/chapter/woodland.tmj',import.meta.url)));
const geometry=buildRuntimeGeometry(woodland,map);
const routes=[['normal cooperative',null],['Pip raincloud',0],['Peb raincloud',1]];
const finalStates=[];

for(const [name,owner] of routes){
  const state=new GameState();
  const storage={value:null,setItem(_key,value){this.value=value},getItem(){return this.value}};
  const saveStage=expected=>{
    assert(saveLocal(state,storage),name+' save failed');
    const restored=new GameState();
    assert(loadLocal(restored,storage),name+' reload failed');
    assert.equal(drizzleQuestStage(restored),expected,name+' stage after reload');
    return restored;
  };

  acceptDrizzleInvitation(state);
  assert(state.quests.activate(DRIZZLE_QUEST));
  state.quests.flag(DRIZZLE_QUEST,'stage',DRIZZLE_STAGES.INVESTIGATE);
  saveStage(DRIZZLE_STAGES.INVESTIGATE);

  const players=WATERWAY_PREVIEW_START.map((p,index)=>({...p,...PLAYER_SIZE,index}));
  const world=new WorldObjects(woodland,state,geometry,[]);
  const investigation=new DialogueSession();
  world.beginFrame(players);
  const result=world.act(players[owner??0]);
  assert.equal(result.success,true,name+' investigation interaction');
  assert(investigation.open(result.dialogue,owner??0));
  while(investigation.active) assert(investigation.advance(owner??0));
  assert.equal(drizzleQuestStage(state),DRIZZLE_STAGES.FILL);
  saveStage(DRIZZLE_STAGES.FILL);

  if(owner===null){
    assert(completeWaterwayBasin(state));
  }else{
    state.players[owner].combatMisfortune=15;
    const rainPlayers=players.map((p,index)=>index===owner?{...p,x:4520,y:3560}:p);
    const rain=new WaterwayRaincloud(state);
    for(let frame=0;frame<75;frame++) rain.update(rainPlayers,i=>state.players[i].combatMisfortune===15,.04);
    assert.equal(drizzleQuestStage(state),DRIZZLE_STAGES.GATE,name+' basin completion');
  }
  assert.equal(drizzleQuestStage(state),DRIZZLE_STAGES.GATE);
  assert.equal(waterwayVisualState('continue','forest',state),'filled');
  saveStage(DRIZZLE_STAGES.GATE);

  assert(completeWaterwayGate(state));
  assert.equal(drizzleQuestStage(state),DRIZZLE_STAGES.RETURN);
  assert.equal(waterwayVisualState('continue','forest',state),'restored');
  saveStage(DRIZZLE_STAGES.RETURN);

  const completion=new DialogueSession();
  const notices=[];
  const persist=()=>saveLocal(state,storage);
  const definition=drizzleDialogue(state,'inside',notice=>notices.push(notice),persist,d=>completion.open(d,owner??0));
  assert(completion.open(definition,owner??0));
  for(let line=0;line<6;line++) assert(completion.advance(owner??0));
  assert.equal(drizzleQuestStage(state),DRIZZLE_STAGES.COMPLETED);
  assert.equal(state.luckyPennies,20);
  assert.equal(state.inventory.counts[WATERKEEPERS_CHARM],1);
  assert.equal(notices.length,1);
  assert.equal(waterwayVisualState('continue','forest',state),'restored');
  assert(completion.advance(owner??0));
  const restored=new GameState();
  assert(loadLocal(restored,storage));
  assert.equal(drizzleQuestStage(restored),DRIZZLE_STAGES.COMPLETED);
  assert.equal(restored.luckyPennies,20);
  assert.equal(restored.inventory.counts[WATERKEEPERS_CHARM],1);
  assert.equal(waterwayVisualState('continue','forest',restored),'restored');
  finalStates.push({route:name,stage:drizzleQuestStage(restored),pennies:restored.luckyPennies,charm:restored.inventory.counts[WATERKEEPERS_CHARM],water:waterwayVisualState('continue','forest',restored)});
}

assert.deepEqual(finalStates.map(({stage,pennies,charm,water})=>({stage,pennies,charm,water})),[
  {stage:'completed',pennies:20,charm:1,water:'restored'},
  {stage:'completed',pennies:20,charm:1,water:'restored'},
  {stage:'completed',pennies:20,charm:1,water:'restored'}
]);
console.log('PASS E8 clean isolated quest pipeline, stage reloads, three basin paths, shared gate/completion/rewards and restored state');

