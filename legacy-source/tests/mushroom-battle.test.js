import test from 'node:test';
import assert from 'node:assert/strict';
import {GameState} from '../src/state/GameState.js';
import {MushroomBattle,BATTLE_RULES} from '../src/combat/MushroomBattle.js';
import {MUSHROOM_ARENA} from '../src/combat/BattleArena.js';
import {encounterState,prepareMushroomForest,commitVictory,battleSnapshot,INTRO_LINES,VICTORY_LINES} from '../src/combat/MushroomEncounter.js';
import {woodlandForReview} from '../src/world/Chapter2A.js';
import {connectTutorial} from '../src/world/RegistrationClearing.js';
import {connectMoss} from '../src/world/MossBurrow.js';
import {connectNpcInteriors} from '../src/world/NpcInteriors.js';
import {buildGeometry} from '../src/world/geometry.js';
import {WorldObjects} from '../src/systems/WorldObjects.js';
import {PLAYER_SIZE,canOccupy,overlaps} from '../src/systems/physics.js';
import {DialogueSession} from '../src/systems/DialogueSession.js';
import {InputManager} from '../src/input/InputManager.js';
import {route} from './helpers/navigation.js';
const forest=()=>prepareMushroomForest(connectTutorial(connectNpcInteriors(connectMoss(woodlandForReview()))));
const setup=()=>{const state=new GameState(),geometry=buildGeometry(MUSHROOM_ARENA),players=MUSHROOM_ARENA.entries.start.map((p,index)=>({...p,...PLAYER_SIZE,index,facing:{x:0,y:-1}}));return {state,geometry,players,battle:new MushroomBattle(players,state.players,geometry.solids)};};
const tick=(b,seconds,cmd=[{},{}])=>{for(let i=0;i<Math.ceil(seconds/.02);i++)b.tick(.02,cmd);};
test('normal entrance is before Mushroom; Registration unlock cannot open Mushroom Gate; no route bypass',()=>{
 const def=forest(),s=new GameState(),g=buildGeometry(def),w=new WorldObjects(def,s,g,[]);
 s.area('registration').tutorial={status:'COMPLETED'};assert(!encounterState(s).completed);
 assert.deepEqual(def.entries.tutorial,[{x:2755,y:4800},{x:2845,y:4800}]);
 for(const p of def.entries.tutorial){assert(canOccupy({...p,...PLAYER_SIZE},w.solids()));assert(route(p,{x:2800,y:4400},w.solids(),g));assert.equal(route(p,{x:2640,y:3840},w.solids(),g),null);assert(route(p,def.portals.find(p=>p.target==='registration'),w.solids(),g));}
 const gate=def.objects.find(o=>o.id==='mushroom-barrier');assert(w.solids().some(o=>o.id===gate.id));
 w.beginFrame([{x:2800,y:4310,...PLAYER_SIZE,index:0},{x:2850,y:4390,...PLAYER_SIZE,index:1}]);assert(!w.act(w.players[0]).preview);
});
test('victory clears real gate collision, preserves routes/interiors, does not duplicate reward',()=>{
 const def=forest(),s=new GameState(),g=buildGeometry(def),w=new WorldObjects(def,s,g,[]),{battle}=setup();
 s.area('registration').tutorial={status:'COMPLETED'};battle.birds[0].hp=3;battle.birds[1].hp=0;battle.birds[0].misfortune=4;
 assert(commitVictory(s,battle));assert.equal(commitVictory(s,battle),false);assert.equal(s.sharedCards.poison_mushroom,2);assert.equal(s.players[0].hp,3);assert.equal(s.players[1].hp,5);assert.equal(s.players[0].combatMisfortune,4);
 assert(!w.solids().some(o=>o.id==='mushroom-barrier'));assert(route(def.entries.tutorial[0],{x:2640,y:3840},w.solids(),g));
 for(const p of def.portals.filter(p=>['moss-ground','drizzle-hut','nib-shop','hazel-treehouse'].includes(p.target)))assert(route({x:2640,y:3840},p,w.solids(),g),p.id);
 assert.equal(s.area('registration').tutorial.status,'COMPLETED');assert(encounterState(s).completed);
});
test('arena is compact, safe and connected around physical props',()=>{const {players,geometry}=setup();for(const p of players){assert(canOccupy(p,geometry.solids));assert(route(p,{x:560,y:380},geometry.solids,geometry));}assert(!overlaps(...players));for(const target of [{x:320,y:300},{x:800,y:700},{x:560,y:650}])assert(route(players[0],target,geometry.solids,geometry));});
test('battle walking stops on both axes, normalizes diagonals and responds to reversals',()=>{
 const {battle:b,players}=setup();b.tick(.02,[{x:1,y:1},{}]);assert(Math.abs(Math.hypot(players[0].vx,players[0].vy)-205)<1e-8);const x=players[0].x;b.tick(.02,[{x:-1,y:0},{}]);assert(players[0].x<x);
 for(let i=0;i<20;i++){b.tick(.02,[{x:1,y:0},{x:-1,y:0}]);b.tick(.02,[{},{}]);assert(players.every(p=>p.vx===0&&p.vy===0));}
});
test('Peck retains its cooldown and elemental input cannot attack or clear spores',()=>{
 const {battle:b,players}=setup();Object.assign(players[0],{x:560,y:410,facing:{x:0,y:-1}});b.enemy.remaining=100;
 b.tick(.02,[{peck:true},{}]);assert.equal(b.enemy.hp,23);b.tick(.02,[{peck:true},{}]);assert.equal(b.enemy.hp,23);
 b.spores=[{x:560,y:360,radius:43,life:4},{x:900,y:360,radius:43,life:4}];
 b.tick(.02,[{special:true},{special:true}]);assert.equal(b.enemy.hp,23);assert.equal(b.spores.length,2);
});
test('dodge grants brief immunity, collides with arena walls and has no residual walking inertia',()=>{
 const {battle:b,players}=setup();Object.assign(players[0],{x:105,y:500});b.birds[0].invulnerable=0;b.tick(.02,[{x:-1,y:0,dodge:true},{}]);assert(!b.damageBird(0));tick(b,.3,[{},{}]);assert(players[0].x>=95);assert(canOccupy(players[0],b.solids));b.tick(.02,[{},{}]);assert.equal(players[0].vx,0);assert.equal(players[0].vy,0);assert(b.birds[0].dodgeReady>0);
});
test('one bird falls, cannot act, revives after eight seconds full with immunity; Misfortune unchanged',()=>{
 const {battle:b,players}=setup();b.enemy.remaining=100;b.birds[0].hp=1;b.birds[0].misfortune=7;b.birds[0].invulnerable=0;assert(b.damageBird(0));const start={x:players[0].x,y:players[0].y};tick(b,7.8,[{x:1,peck:true,special:true,dodge:true},{}]);assert.equal(b.birds[0].hp,0);assert.equal(players[0].x,start.x);assert.equal(b.enemy.hp,24);tick(b,.3);assert.equal(b.birds[0].hp,5);assert(b.birds[0].invulnerable>1.8);assert.equal(b.birds[0].misfortune,7);assert(canOccupy(players[0],[...b.solids,players[1],b.enemy]));
});
test('simultaneous knockout latches loss before resurrection and leaves snapshot/inventory/progress intact',()=>{
 const {battle:b,state:s,players}=setup();s.inventory.add('damaged_receipt');const snapshot=battleSnapshot(s,players),before=JSON.stringify(s);b.birds.forEach(v=>Object.assign(v,{hp:1,invulnerable:0}));b.damageBird(0);b.damageBird(1);b.tick(.04,[{},{}]);assert.equal(b.outcome,'lost');tick(b,9);assert(b.birds.every(v=>v.hp===0));assert.equal(JSON.stringify(s),before);assert.deepEqual(snapshot.players,s.players);assert.equal(s.sharedCards.poison_mushroom,undefined);
});
test('enemy cycles readable hop, spore, stomp warnings with recovery; damage leaves Misfortune separate',()=>{
 const {battle:b,players}=setup();players.forEach(p=>{p.x=300;p.y=700;});players[1].x=800;const warnings=new Set(),phases=new Set();for(let i=0;i<800;i++){b.tick(.02,[{},{}]);phases.add(b.enemy.phase);if(b.enemy.phase==='warning')warnings.add(b.enemy.attack);}assert.deepEqual([...warnings],['hop','spore','stomp']);assert(phases.has('hop')&&phases.has('recovery'));b.birds[0].invulnerable=0;const fortune=b.birds[0].misfortune;b.damageBird(0);assert.equal(b.birds[0].misfortune,fortune);
});
test('both players can win with only basic attacks; enemy stops non-lethally',()=>{
 const {battle:b,players}=setup();b.enemy.remaining=100;Object.assign(players[0],{x:510,y:390,facing:{x:1,y:0}});Object.assign(players[1],{x:610,y:390,facing:{x:-1,y:0}});
 for(let i=0;i<600&&!b.outcome;i++)b.tick(.02,[{peck:true,special:true},{peck:true,special:true}]);assert.equal(b.outcome,'won');assert.equal(b.enemy.phase,'defeated');assert.equal(b.enemy.hp,0);assert.equal(b.spores.length,0);const hp=b.birds.map(p=>p.hp);tick(b,20);assert.deepEqual(b.birds.map(p=>p.hp),hp);
});
test('dialogues use exact script, owner continuation, mandatory completion and no skip via cancel',()=>{assert.equal(INTRO_LINES.length,7);assert.equal(VICTORY_LINES.length,7);const d=new DialogueSession();let starts=0;d.open({presentation:'bubble',lines:INTRO_LINES,cancelable:false,onComplete:()=>starts++},1);assert(!d.cancel(1));assert(!d.advance(0));for(let i=0;i<7;i++)d.advance(1);assert.equal(starts,1);assert(!d.advance(1));});
test('keyboard/gamepad dodge bindings coexist with action edges and calibrated release',()=>{
 const input=new InputManager(null),pad=pressed=>({index:0,id:'test',connected:true,axes:[.08,-.05],buttons:Array.from({length:5},(_,i)=>({pressed:pressed.includes(i)}))});input.pressed.add('Space');input.pressed.add('Delete');let f=input.poll([pad([1,2,4])]);assert(f.players.every(p=>p.dodge));assert(f.players[1].peck&&f.players[1].special);assert.equal(f.players[0].x,0);assert.equal(f.players[0].y,0);f=input.poll([pad([1,2,4])]);assert(!f.players[0].dodge&&!f.players[0].peck);f=input.poll([]);assert.equal(f.players[0].x,0);assert.equal(f.players[0].gamepad,null);
});
test('old stump is on the post-gate route, approachable, and does not block Crossroads or Moss',()=>{const def=forest(),s=new GameState(),g=buildGeometry(def),w=new WorldObjects(def,s,g,[]),stump=def.props.find(p=>p.id==='old-spore-stump');assert(stump);assert(stump.y<4080);encounterState(s).completed=true;assert(route(def.entries.tutorial[0],{x:stump.x,y:stump.y+120},w.solids(),g));assert(route({x:stump.x,y:stump.y+120},def.portals.find(p=>p.target==='moss-ground'),w.solids(),g));});
