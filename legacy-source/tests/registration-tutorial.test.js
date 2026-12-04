import test from 'node:test';
import assert from 'node:assert/strict';
import {RegistrationTutorial,TUTORIAL_GATE,TUTORIAL_LEVERS,ARRIVAL_LINES,GATE_LINES,bindRegistration} from '../src/systems/RegistrationTutorial.js';
import {PLAYABLE_REGISTRATION as def,connectTutorial} from '../src/world/RegistrationClearing.js';
import {connectMoss} from '../src/world/MossBurrow.js';
import {connectNpcInteriors} from '../src/world/NpcInteriors.js';
import {woodlandForReview} from '../src/world/Chapter2A.js';
import {buildGeometry} from '../src/world/geometry.js';
import {PLAYER_SIZE,canOccupy,overlaps} from '../src/systems/physics.js';
import {GameState} from '../src/state/GameState.js';
import {WorldObjects} from '../src/systems/WorldObjects.js';
import {DialogueSession} from '../src/systems/DialogueSession.js';
import {InputManager} from '../src/input/InputManager.js';
import {TransitionSystem} from '../src/systems/TransitionSystem.js';
import {gateChime,drawRegistrationGate} from '../src/world/RegistrationScenery.js';
import {route} from './helpers/navigation.js';
const birds=()=>def.entries.start.map((p,index)=>({...p,...PLAYER_SIZE,index}));
const hold=[{interactHeld:true},{interactHeld:true}];
function ready(){const state=new GameState(),players=birds(),tutorial=new RegistrationTutorial(state,players);players.forEach(p=>p.y-=110);tutorial.tick(players,[],.02);tutorial.inspect().onComplete();players.forEach((p,i)=>Object.assign(p,{x:TUTORIAL_LEVERS[i].x,y:TUTORIAL_LEVERS[i].y+55}));return {state,players,tutorial};}
test('independent actual displacement is required for BOTH movement completions',()=>{
 const p=birds(),t=new RegistrationTutorial(new GameState(),p);p[0].x+=110;t.tick(p,[],.02);assert.equal(t.data.status,'NOT_STARTED');assert.deepEqual(t.data.moved,[100,0]);
 p[1].y-=110;t.tick(p,[],.02);assert.equal(t.data.status,'MOVEMENT_COMPLETE');assert.match(t.hint(),/Inspect/);
});
test('real booth dialogue is shared and finishes only after reading, with exact arrival/gate lines',()=>{
 const state=new GameState(),p=birds(),t=new RegistrationTutorial(state,p),w=new WorldObjects(def,state,buildGeometry(def),[]);bindRegistration(w,t);
 Object.assign(p[0],{x:390,y:780});t.tick(p,[],.02);w.beginFrame(p);const result=w.act(p[0]);assert(result.dialogue);const dialogue=new DialogueSession();dialogue.open(result.dialogue,0);dialogue.cancel(0);assert(!t.data.noticeRead);
 dialogue.open(result.dialogue,1);for(let i=0;i<5;i++)dialogue.advance(1);assert(t.data.noticeRead);assert.equal(t.data.status,'NOT_STARTED');
 p[0].x+=110;p[1].x+=110;t.tick(p,[],.02);assert.equal(t.data.status,'NOTICE_INSPECTED');
 assert.deepEqual(ARRIVAL_LINES.map(l=>l.text),['Where are we?',"I don't think we're home anymore.",'Great. Just great.']);assert.equal(GATE_LINES[2].text,"But I didn't!");
});
test('hold inputs preserve existing press edges, keyboard/gamepad mappings and release',()=>{
 const input=new InputManager(null),pad=(a)=>({id:'pad',index:0,connected:true,axes:[0,0],buttons:[{pressed:a}]});
 input.held.add('KeyE');let f=input.poll([pad(true)]);assert(f.players.every(p=>p.interactHeld));assert(f.players[1].interact);
 f=input.poll([pad(true)]);assert(f.players[1].interactHeld&&!f.players[1].interact);input.held.clear();f=input.poll([pad(false)]);assert(f.players.every(p=>!p.interactHeld));
 input.held.add('KeyE');assert(input.poll([]).players[0].interactHeld);input.clear(true);assert(!input.poll([]).players[0].interactHeld);
});
test('distinct levers, forgiving release, animation and permanent gate state',()=>{
 const {players,tutorial:t,state}=ready();for(let i=0;i<90;i++)t.tick(players,[hold[0],{}],1/60);assert.equal(t.data.hold,0);assert(t.data.together);
 const old={...players[1]};players[1].x=players[0].x;for(let i=0;i<90;i++)t.tick(players,hold,1/60);assert.equal(t.data.hold,0);Object.assign(players[1],old);
 for(let i=0;i<30;i++)t.tick(players,hold,1/60);const progress=t.data.hold;t.tick(players,[],1/60);assert.equal(t.data.hold,progress);assert.match(t.hint(),/Progress kept/);
 for(let i=0;i<50;i++)t.tick(players,hold,1/60);assert.equal(t.data.status,'GATE_UNLOCKED');assert(!t.open);assert(!t.complete());
 for(let i=0;i<65;i++)t.tick(players,[],1/60);assert(t.open);assert(t.complete());assert.equal(t.data.status,'COMPLETED');
 assert(t.intro());assert.equal(t.intro(),null);assert(t.gateSpeech());assert.equal(t.gateSpeech(),null);const revisit=new RegistrationTutorial(state,birds());assert(revisit.open);assert(revisit.data.introSeen&&revisit.data.gateSpeechSeen);assert.equal(revisit.intro(),null);assert.equal(revisit.gateSpeech(),null);assert.equal(revisit.data.status,'COMPLETED');assert(!state.completed);
 state.reset();assert.equal(new RegistrationTutorial(state,birds()).data.status,'NOT_STARTED');
});
test('closed gate blocks the north exit; booth and both lever approaches remain reachable; opening clears route',()=>{
 const g=buildGeometry(def),p=birds(),t=new RegistrationTutorial(new GameState(),p),portal=def.portals[0];
 for(const pair of Object.values(def.entries)){assert(!overlaps({...pair[0],...PLAYER_SIZE},{...pair[1],...PLAYER_SIZE}));for(const a of pair)assert(canOccupy({...a,...PLAYER_SIZE},t.solids(g.solids)));}
 for(const l of TUTORIAL_LEVERS)assert(route(p[0],{x:l.x,y:l.y+55},t.solids(g.solids),g));assert(route(p[0],{x:390,y:780},t.solids(g.solids),g));
 assert.equal(route(p[0],portal,t.solids(g.solids),g),null);t.data.status='GATE_UNLOCKED';t.opening=1;assert(route(p[0],portal,t.solids(g.solids),g));
});
test('tutorial forest arrival/return is safe, before the encounter, and does not erase the Mushroom blocker',()=>{
 const before=connectNpcInteriors(connectMoss(woodlandForReview(false))),forest=connectTutorial(before),g=buildGeometry(forest),portal=forest.portals.find(p=>p.id==='return-tutorial-clearing');
 assert(forest.objects.some(o=>o.id==='mushroom-barrier'));assert.deepEqual(forest.trails,before.trails);
 for(const p of forest.entries.tutorial){assert(canOccupy({...p,...PLAYER_SIZE},g.solids));assert(!overlaps({...p,...PLAYER_SIZE},portal));assert.equal(route(p,forest.entries.start[0],g.solids,g),null);assert(route(p,portal,g.solids,g));}
 for(const p of forest.portals.filter(p=>['moss-ground','nib-shop','drizzle-hut','hazel-treehouse'].includes(p.target)))assert.equal(route(forest.entries.tutorial[0],p,g.solids,g),null,p.id);
 const transition=new TransitionSystem(def.portals),exit=def.portals[0],pair=[{x:exit.x-45,y:exit.y,...PLAYER_SIZE},{x:exit.x+45,y:exit.y,...PLAYER_SIZE}];assert.equal(transition.update([pair[0],birds()[1]],1),null);assert.equal(transition.update(pair,.5).target,'woodland');assert.equal(transition.update(pair,1),null);
});
test('gate audio schedules three bounded notes; unavailable audio fails safely',()=>{
 let started=0,stopped=0;const param={setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}};
 gateChime({sound:{context:{state:'running',currentTime:0,destination:{},createOscillator(){return {frequency:{},connect(){},start(){started++;},stop(){stopped++;},disconnect(){}};},createGain(){return {gain:param,connect(){},disconnect(){}};}}}});
 assert.equal(started,3);assert.equal(stopped,3);assert.doesNotThrow(()=>gateChime({}));
});
