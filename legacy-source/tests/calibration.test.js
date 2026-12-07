import test from 'node:test';
import assert from 'node:assert/strict';
import {InputManager} from '../src/input/InputManager.js';
import {movePlayers} from '../src/systems/MovementController.js';
// These regression cases explicitly assign the tested pad to Pip.
const fixedInput=(...args)=>{const input=new InputManager(...args);input.setSources(['gamepad:0','gamepad:1']);return input;};
const pad=(index,x=-.4355,y=-.1153,id='User controller')=>({index,id,connected:true,axes:[x,y],buttons:[]});
const memory=()=>{const data=new Map();return {getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};};
test('reported resting offset reproduces drift; explicit calibration stops body on both axes',()=>{
 const input=fixedInput(null,()=>[],{storage:memory()});let frame=input.poll([pad(0)]);assert(frame.players[0].x<-.3);
 input.calibrate(0);frame=input.poll([pad(0)]);assert.equal(frame.players[0].x,0);assert.equal(frame.players[0].y,0);
 const players=[{x:0,y:0,w:30,h:27,vx:-65,vy:-17},{x:100,y:100,w:30,h:27,vx:0,vy:0}];
 movePlayers(players,frame.players,1/60,[]);assert.deepEqual([players[0].x,players[0].y,players[0].vx,players[0].vy],[0,0,0,0]);assert(!players[0].moving);
 for(let i=0;i<100;i++){frame=input.poll([pad(0,-.4355+Math.sin(i)*.02,-.1153+Math.cos(i)*.02)]);assert.equal(frame.players[0].x,0);assert.equal(frame.players[0].y,0);}
});
test('calibrated stick keeps full travel, diagonal speed and repeated release',()=>{
 const input=fixedInput(null,()=>[],{storage:memory()});input.poll([pad(0)]);input.calibrate(0);
 for(const [x,y] of [[-1,-.1153],[1,-.1153],[-.4355,-1],[-.4355,1],[-1,-1],[1,1]]){
  const frame=input.poll([pad(0,x,y)]);assert(Math.abs(Math.hypot(frame.players[0].x,frame.players[0].y)-1)<1e-9);
  const released=input.poll([pad(0)]);assert.equal(released.players[0].x,0);assert.equal(released.players[0].y,0);
 }
});
test('calibration persists across reload/reconnect, isolates pads and can be reset',()=>{
 const storage=memory(),input=fixedInput(null,()=>[],{storage});input.poll([pad(0),pad(1,0,0)]);input.calibrate(0);
 input.poll([]);let frame=input.poll([pad(0),pad(1,1,0)]);assert.equal(frame.players[0].x,0);assert.equal(frame.players[1].x,1);
 const reloaded=fixedInput(null,()=>[],{storage});frame=reloaded.poll([pad(0)]);assert.equal(frame.players[0].x,0);
 frame=reloaded.poll([pad(0,-.4355,-.1153,'Different controller')]);assert(frame.players[0].x<0);
 reloaded.poll([pad(0)]);reloaded.calibrate(0,true);assert(reloaded.poll([pad(0)]).players[0].x<0);
});
test('unavailable storage and disconnected/invalid calibration are safe',()=>{
 const input=fixedInput(null,()=>[],{storage:{getItem(){throw Error();},setItem(){throw Error();}}});
 assert.match(input.calibrate(0),/无法/);input.poll([pad(0)]);assert.match(input.calibrate(0),/仅本次/);assert.equal(input.poll([pad(0)]).players[0].x,0);
 input.poll([pad(0,1,1)]);assert.match(input.calibrate(0),/无法/);
});
