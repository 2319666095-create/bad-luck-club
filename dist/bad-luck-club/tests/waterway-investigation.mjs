import assert from 'node:assert/strict';
import fs from 'node:fs';
import {GameState} from '../src/state/GameState.js';
import {DRIZZLE_QUEST,DRIZZLE_STAGES,drizzleQuestStage,questEntries} from '../src/state/QuestSystem.js';
import {saveLocal,loadLocal} from '../src/state/LocalSave.js';
import {drizzleDialogue,acceptDrizzleInvitation} from '../src/systems/DrizzleEncounter.js';
import {DialogueSession} from '../src/systems/DialogueSession.js';
import {WorldObjects} from '../src/systems/WorldObjects.js';
import {createWoodland} from '../src/world/PlayableWorld.js';
import {buildRuntimeGeometry} from '../src/world/geometry.js';
import {PLAYER_SIZE,canOccupy,overlaps} from '../src/systems/physics.js';
import {WATERWAY_PREVIEW_START,WATERWAY_PREVIEW_ENTRIES,waterwayVisualState} from '../src/world/WaterwayEnvironment.js';
import {WATERWAY_INVESTIGATION,investigationReady} from '../src/systems/WaterwayInvestigation.js';
import {promptLabel} from '../src/ui/Presentation.js';
const wood=createWoodland(),map=JSON.parse(fs.readFileSync(new URL('../levels/chapter/woodland.tmj',import.meta.url)));
const geometry=buildRuntimeGeometry(wood,map),id=WATERWAY_INVESTIGATION.id;
const players=WATERWAY_PREVIEW_START.map((p,index)=>({...p,...PLAYER_SIZE,index}));
const stage=state=>drizzleQuestStage(state);
const store={value:null,setItem(k,v){this.value=v},getItem(){return this.value}};
const accept=state=>{acceptDrizzleInvitation(state);const d=drizzleDialogue(state,'inside'),session=new DialogueSession();assert(session.open(d,0));while(session.active)assert(session.advance(0));};
for(const owner of [0,1]){
 const state=new GameState(),world=new WorldObjects(wood,state,geometry,[]),dialogue=new DialogueSession();
 world.beginFrame(players);assert(!overlaps(players[0],players[1]));
 for(const p of players){assert(canOccupy(p,world.solids()));assert.notEqual(world.target(p)?.id,id);}
 const beforeSolids=world.solids();accept(state);assert.equal(stage(state),DRIZZLE_STAGES.INVESTIGATE);
 assert.deepEqual(world.solids(),beforeSolids.filter(s=>s.id!=='drizzle'));
 assert(investigationReady(players,world.solids()));
 for(const p of players){assert.equal(world.target(p)?.id,id);assert.equal(promptLabel(world.target(p)),WATERWAY_INVESTIGATION.prompt);}
 world.beginFrame([players[owner],{...players[1-owner],x:5000}]);assert.equal(world.act(players[owner]).success,false);assert.equal(stage(state),DRIZZLE_STAGES.INVESTIGATE);
 world.beginFrame(players);let result=world.act(players[owner]);assert.equal(result.targetId,id);assert(result.success);assert.equal(world.act(players[1-owner]).success,false);assert(dialogue.open(result.dialogue,owner));assert(!dialogue.open(result.dialogue,1-owner));assert(dialogue.advance(owner));assert(dialogue.cancel(owner));assert.equal(stage(state),DRIZZLE_STAGES.INVESTIGATE);
 assert(saveLocal(state,store));const interrupted=new GameState();assert(loadLocal(interrupted,store));assert.equal(stage(interrupted),DRIZZLE_STAGES.INVESTIGATE);
 world.beginFrame(players);result=world.act(players[owner]);assert(dialogue.open(result.dialogue,owner));assert.equal(result.dialogue.lines.length,6);
 const actual=[];while(dialogue.active){actual.push(dialogue.line.text);assert.equal(stage(state),DRIZZLE_STAGES.INVESTIGATE);assert(!dialogue.advance(1-owner));assert(dialogue.advance(owner));}
 assert.deepEqual(actual,["That's a lot of water going absolutely nowhere.",'Look. The channel on the other side is completely dry.','Maybe the water forgot where it was going.','Or the mechanism stopped working.','My explanation was more interesting.',"Let's fill that stone basin first."]);
 assert.equal(stage(state),DRIZZLE_STAGES.FILL);assert.equal(questEntries(state).find(q=>q.id===DRIZZLE_QUEST).detail,'Fill the stone basin.');
 assert(!dialogue.advance(owner));world.beginFrame(players);for(const p of players)assert.notEqual(world.target(p)?.id,id);
 assert(saveLocal(state,store));const loaded=new GameState();assert(loadLocal(loaded,store));assert.equal(stage(loaded),DRIZZLE_STAGES.FILL);
 const revisited=new WorldObjects(wood,loaded,geometry,[]);revisited.beginFrame(players);assert.notEqual(revisited.target(players[owner])?.id,id);
 assert.equal(waterwayVisualState('continue','forest'),'initial');
 const previewState=new GameState();accept(previewState);
 for(const entry of Object.keys(WATERWAY_PREVIEW_ENTRIES)){const preview=new WorldObjects(wood,previewState,geometry,[],{waterwayInvestigation:false});preview.beginFrame(players);assert(!preview.registry.objects.some(o=>o.id===id));assert.equal(stage(previewState),DRIZZLE_STAGES.INVESTIGATE);}
}
console.log('PASS E5.1 investigation stage, paired interaction, cancellation, save/reload and isolated previews');
