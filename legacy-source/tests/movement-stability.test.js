import test from 'node:test';
import assert from 'node:assert/strict';
import { InputManager, radialStick, DEAD_ZONE } from '../src/input/InputManager.js';
import { Bird } from '../src/entities/Bird.js';
import { InputDiagnostics } from '../src/input/InputDiagnostics.js';
import { movePlayers, stopPlayers } from '../src/systems/MovementController.js';
import { EXPLORATION as C } from '../src/systems/ExplorationConfig.js';
import { PLAYER_SIZE } from '../src/systems/physics.js';
import { InteractionSystem } from '../src/systems/InteractionSystem.js';
// These regression cases explicitly assign the tested pad to Pip.
const fixedInput=(...args)=>{const input=new InputManager(...args);input.setSources(['gamepad:0','gamepad:1']);return input;};
const pad=(index,x=0,y=0,a=false)=>({index,connected:true,id:`Simulated ${index}`,axes:[x,y],buttons:[{pressed:a}]});
const birds=()=>[0,120].map(x=>({x,y:0,...PLAYER_SIZE,vx:0,vy:0,distance:0,facing:{x:0,y:-1},moving:false}));
const unlimited={x:10000,y:10000};
const step=(input,players,pads,dt=1/60,solids=[])=>{const frame=input.poll(pads);movePlayers(players,frame.players,dt,solids,unlimited);return frame;};
const near=(actual,expected)=>assert(Math.abs(actual-expected)<1e-8,`${actual} != ${expected}`);

test('0.18 radial dead zone returns exact zero in every direction and rescales continuously',()=>{
 assert.equal(DEAD_ZONE,.18);
 for(let a=0;a<Math.PI*2;a+=Math.PI/8){
  assert.deepEqual(radialStick(.179*Math.cos(a),.179*Math.sin(a)),{x:0,y:0});
  const v=radialStick(.59*Math.cos(a),.59*Math.sin(a));near(Math.hypot(v.x,v.y),.5);near(v.x,.5*Math.cos(a));near(v.y,.5*Math.sin(a));
 }
 assert.deepEqual(radialStick(.18,0),{x:0,y:0});assert(radialStick(.180001,0).x<.000002);
 const input=fixedInput(null,()=>[],{deadZone:.3});assert.equal(input.poll([pad(0,.25)]).players[0].x,0);
 input.deadZone=.1;assert(input.poll([pad(0,.25)]).players[0].x>0);
 for(const bad of [NaN,Infinity,-Infinity])assert.deepEqual(radialStick(bad,1),{x:0,y:0});
 assert.deepEqual(radialStick(.01,0,NaN),{x:0,y:0});
});

test('each stick release stops both axes, body, distance and animation on the first frame',()=>{
 for(const dt of [1/240,1/60,1/30,.15])for(const [x,y] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
  const input=fixedInput(null),players=birds();Object.assign(players[1],{x:5000,y:5000});
  for(let cycle=0;cycle<20;cycle++){
   step(input,players,[pad(0,x,y)],dt);assert(players[0].moving);
   const resting={x:players[0].x,y:players[0].y,distance:players[0].distance};
   for(let frame=0;frame<4;frame++){
    step(input,players,[pad(0,.08,-.06)],dt);
    assert.equal(players[0].vx,0);assert.equal(players[0].vy,0);assert.equal(players[0].moving,false);
    assert.deepEqual({x:players[0].x,y:players[0].y,distance:players[0].distance},resting);
   }
  }
 }
});

test('rapid reversal has no inherited velocity; single-axis release stops the released axis',()=>{
 const input=fixedInput(null),players=birds();step(input,players,[pad(0,1,1)]);
 step(input,players,[pad(0,-1,-1)]);assert(players[0].vx<0&&players[0].vy<0);
 step(input,players,[pad(0,0,1)]);assert.equal(players[0].vx,0);near(players[0].vy,C.speed);
 step(input,players,[pad(0,1,0)]);near(players[0].vx,C.speed);assert.equal(players[0].vy,0);
});

test('keyboard and full-stick speed match for cardinal and diagonal movement, partial stick remains analog',()=>{
 for(const [x,y,keys] of [[1,0,['KeyD']],[0,-1,['KeyW']],[1,-1,['KeyD','KeyW']]]){
  const a=birds(),b=birds(),input=fixedInput(null),keyboard=new InputManager(null);keys.forEach(k=>keyboard.held.add(k));
  step(input,a,[pad(0,x,y)]);step(keyboard,b,[]);near(a[0].x,b[0].x);near(a[0].y,b[0].y);near(Math.hypot(a[0].vx,a[0].vy),C.speed);
 }
 const input=fixedInput(null),players=birds();step(input,players,[pad(0,.59)]);near(players[0].vx,C.speed*.5);
});

test('explicit keyboard reassignment and return to gamepad use only current input',()=>{
 const input=fixedInput(null),players=birds();step(input,players,[pad(0,1)]);
 input.setSources(['keyboard:0','gamepad:1']);input.held.add('KeyW');step(input,players,[pad(0,1)]);assert.equal(players[0].vx,0);assert(players[0].vy<0);
 input.setSources(['gamepad:0','gamepad:1']);step(input,players,[pad(0,.04,.03)]);assert.equal(players[0].vx,0);assert.equal(players[0].vy,0);
 step(input,players,[pad(0,-1)]);assert(players[0].vx<0);assert.equal(players[0].vy,0);
});

test('Pip and Peb move and stop independently with two pads and mixed keyboard input',()=>{
 const input=fixedInput(null),players=birds();input.setSources(['gamepad:0','gamepad:2']);step(input,players,[pad(0,-1,0),pad(2,0,1)]);
 const p2y=players[1].y;step(input,players,[pad(0,.05,.04),pad(2,0,1)]);
 assert.equal(players[0].vx,0);assert.equal(players[0].vy,0);assert(players[1].y>p2y);
 input.setSources(['keyboard:0','gamepad:2']);input.held.add('KeyW');step(input,players,[pad(0),pad(2)]);assert(players[0].vy<0);assert.equal(players[1].vx,0);assert.equal(players[1].vy,0);
});

test('disconnect, missing snapshot, API failure and reconnect cannot replay movement',()=>{
 let snapshot=[pad(0,1,1),pad(1,0,-1)];const input=fixedInput(null,()=>{if(snapshot==='error')throw Error('API');return snapshot;}),players=birds();
 step(input,players,snapshot);step(input,players,[null,pad(1,0,-1)]);assert.equal(players[0].vx,0);assert.equal(players[0].vy,0);assert(players[1].vy<0);
 step(input,players,[pad(0,.02,-.03),pad(1)]);assert.deepEqual(input.assignments,[0,1]);assert.equal(players[0].vx,0);assert.equal(players[1].vy,0);
 step(input,players,[{...pad(0,1),connected:false}]);assert.equal(players[0].vx,0);
 snapshot='error';step(input,players,undefined);assert(players.every(p=>p.vx===0&&p.vy===0));
 step(input,players,[{index:0,connected:true,axes:[NaN,Infinity]}]);assert(players.every(p=>p.vx===0&&p.vy===0));
});

test('blocked bodies report stopped velocity and animation, without changing collision boundaries',()=>{
 const input=fixedInput(null),players=birds(),wall={x:50,y:0,w:10,h:200};
 for(let i=0;i<50;i++)step(input,players,[pad(0,1)],1/60,[wall]);
 assert(players[0].x<=30);assert.equal(players[0].vx,0);assert.equal(players[0].vy,0);assert.equal(players[0].moving,false);
 step(input,players,[pad(0,1,1)],1/60,[wall]);assert(players[0].vy>0);
 step(input,players,[pad(0)]);assert.equal(players[0].vx,0);assert.equal(players[0].vy,0);assert(!players[0].moving);
});

test('A interaction after moving and stopping retains facing and fires once per press',()=>{
 const input=fixedInput(null),players=birds(),interactions=new InteractionSystem();let count=0;
 interactions.register({x:35,y:0,onInteract:()=>count++});step(input,players,[pad(0,1)]);
 let f=step(input,players,[pad(0,.03,-.02,true)]);if(f.players[0].interact)interactions.interact(players[0]);
 assert.equal(count,1);assert.deepEqual(players[0].facing,{x:1,y:0});assert.equal(players[0].vx,0);assert.equal(players[0].vy,0);
 f=step(input,players,[pad(0,0,0,true)]);assert(!f.players[0].interact);
 step(input,players,[]);f=step(input,players,[pad(0,0,0,true)]);assert(f.players[0].interact);
});

test('explicit stop and missing command erase accumulated velocity',()=>{
 const players=birds();Object.assign(players[0],{vx:200,vy:-100,moving:true});
 movePlayers(players,[],1/60,[]);assert.equal(players[0].vx,0);assert.equal(players[0].vy,0);assert.equal(players[0].x,0);assert.equal(players[0].y,0);
 Object.assign(players[1],{vx:100,vy:100,moving:true});stopPlayers(players);assert(players.every(p=>p.vx===0&&p.vy===0&&!p.moving));
});

test('developer diagnostics are absent by default and expose raw noise vs processed zero when opted in',()=>{
 let count=0;const doc={createElement:()=>{count++;return {style:{},setAttribute(){},appendChild(){}};},body:{appendChild(){}}};
 const off=new InputDiagnostics(doc,'');off.update({},[]);assert.equal(count,0);
 const on=new InputDiagnostics(doc,'?inputDebug=1'),input=fixedInput(null),players=birds();step(input,players,[pad(0,.05,-.04)]);on.update(input,players);
 assert.match(on.panel.textContent,/raw \(0.0500, -0.0400\).*processed \(0.0000, 0.0000\)/);assert.match(on.panel.textContent,/inside · velocity \(0.0000, 0.0000\)/);
});


test('actual Bird rendering removes walk bob and rotation when the stick is released',()=>{
 const view=()=>new Proxy({calls:{}},{get(o,k){if(k==='calls')return o.calls;return (...args)=>{o.calls[k]=args;return new Proxy(o,this);};}});
 const scene={add:{image:view,ellipse:view,text:view}},input=fixedInput(null);
 const players=[new Bird(scene,{x:0,y:0},0),new Bird(scene,{x:120,y:0},1)];
 step(input,players,[pad(0,0,1)]);players[0].render(100,players[0].moving);assert.notEqual(players[0].sprite.calls.setRotation[0],0);
 step(input,players,[pad(0,.02,.01)]);players[0].render(116,players[0].moving);
 assert.equal(players[0].sprite.calls.setRotation[0],0);assert.deepEqual(players[0].sprite.calls.setPosition,[players[0].x,players[0].y+3]);
 assert.equal(players[0].vx,0);assert.equal(players[0].vy,0);
});
