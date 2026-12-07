import assert from 'node:assert/strict';
import test from 'node:test';
import {GameState} from '../src/state/GameState.js';
import {saveLocal,loadLocal} from '../src/state/LocalSave.js';
import {activeCardSlots,equipCard} from '../src/cards/CardData.js';
import {basementStory,dialogueFor} from '../src/data/dialogues.js';
import {basementInvestigations} from '../src/world/BasementArt.js';
import {DialogueSession} from '../src/systems/DialogueSession.js';
import {DRIZZLE_QUEST} from '../src/state/QuestSystem.js';
import {WATERKEEPERS_CHARM} from '../src/systems/DrizzleEncounter.js';
import {startSession,TEST_DESTINATIONS} from '../src/startup/StartupSession.js';
import {saveRouting,NORMAL_SAVE,DEV_SAVE} from '../src/state/SaveRouting.js';

function finish(session,definition){
 assert.ok(session.open(definition,0));
 for(let n=0;session.active;n++)assert.ok(session.advance(n%2));
}

test('Moss arrival, optional documents and alternate departure survive Continue with a Drizzle reward and equipped card',()=>{
 const values=new Map(),storage={getItem:key=>values.get(key),setItem:(key,value)=>values.set(key,value)};
 const state=new GameState(),session=new DialogueSession();
 let commits=0;
 const record=()=>commits++;
 const origin=basementStory(state,'departure',record).lines[0].text;
 finish(session,basementStory(state,'arrival',record));
 assert.equal(commits,1);
 assert.equal(basementStory(state,'arrival',record),null);
 const [first,...rest]=basementInvestigations;
 assert.ok(session.open(dialogueFor(first.id,state),0));
 assert.ok(session.cancel(0));
 assert.ok(dialogueFor(first.id,state));
 for(const item of [...rest,first])finish(session,dialogueFor(item.id,state));
 const departure=basementStory(state,'departure',record);
 assert.notEqual(departure.lines[0].text,origin);
 finish(session,departure);
 assert.equal(commits,2);
 state.inventory.addUnique(WATERKEEPERS_CHARM);
 state.quests.activate(DRIZZLE_QUEST);
 state.quests.complete(DRIZZLE_QUEST);
 state.sharedCards.feather_guard=2;
 assert.ok(equipCard(state,'feather_guard:2',1,5));
 state.checkpoint={scene:'moss-basement',entry:'hatch',positions:[{x:184,y:786},{x:224,y:786}]};
 assert.ok(saveLocal(state,storage));
 const restored=new GameState();
 assert.ok(loadLocal(restored,storage));
 assert.equal(restored.checkpoint.scene,'moss-basement');
 assert.equal(restored.inventory.counts[WATERKEEPERS_CHARM],1);
 assert.equal(restored.quests.get(DRIZZLE_QUEST).status,'completed');
 assert.equal(activeCardSlots(restored,1)[5].cardId,'feather_guard');
 assert.ok(basementInvestigations.every(item=>!dialogueFor(item.id,restored)));
 assert.equal(basementStory(restored,'departure',record),null);
});

test('Moss review destinations write to neither save slot',()=>{
 const values=new Map([[NORMAL_SAVE,'normal'],[DEV_SAVE,'developer']]);
 const storage={getItem:key=>values.get(key),setItem:(key,value)=>values.set(key,value)};
 for(const label of ['Moss · Full Route Test','Basement Secret · Story Test']){
  const destination=TEST_DESTINATIONS.find(([name])=>name===label),state=new GameState();
  assert.ok(startSession(state,'developer',{storage,destination}).basementStoryTest);
  saveLocal(state);
  assert.deepEqual([...values.values()],['normal','developer']);
 }
});
