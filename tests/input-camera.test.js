import test from 'node:test';
import assert from 'node:assert/strict';
import { InputManager, radialStick } from '../src/input/InputManager.js';
import { movePlayers } from '../src/systems/MovementController.js';
import { moveBody, PLAYER_SIZE } from '../src/systems/physics.js';
import { cameraLayout, followCenter } from '../src/systems/CameraController.js';
const pad=(index,x=0,y=0,pressed=[])=>({index,connected:true,id:`Test pad ${index}`,axes:[x,y],buttons:Array.from({length:16},(_,i)=>({pressed:pressed.includes(i),value:pressed.includes(i)?1:0}))});
const bird=(x,y)=>({x,y,...PLAYER_SIZE,vx:0,vy:0,distance:0,facing:{x:0,y:-1}});
test('independent keyboard movement and edge-triggered E / Enter interactions',()=>{
 const input=new InputManager(null);input.held.add('KeyW');input.held.add('ArrowRight');input.pressed.add('KeyE');let f=input.poll([]);
 assert.deepEqual([f.players[0].x,f.players[0].y],[0,-1]);assert.deepEqual([f.players[1].x,f.players[1].y],[1,0]);assert(f.players[0].interact);assert(!f.players[1].interact);assert(!input.poll([]).players[0].interact);
 input.pressed.add('Enter');assert(input.poll([]).players[1].interact);
});
test('radial dead zone removes drift, preserves partial speed, and clamps diagonals',()=>{
 assert.deepEqual(radialStick(.1,.1),{x:0,y:0});assert(radialStick(.5,0).x>0&&radialStick(.5,0).x<1);assert(Math.abs(Math.hypot(...Object.values(radialStick(1,1)))-1)<1e-8);
});
test('two controllers independently map sticks, A, reserved buttons and Start',()=>{
 const input=new InputManager(null),f=input.poll([pad(0,1,0,[0,2,1,4]),pad(2,0,-1,[9])]);
 assert.equal(f.players[0].x,1);assert.equal(f.players[1].y,-1);assert(f.players[0].interact);assert(f.players[0].peck&&f.players[0].flutter&&f.players[0].special);assert(f.pause);
 const held=input.poll([pad(0,1,0,[0,2,1,4]),pad(2,0,-1,[9])]);assert(!held.pause);assert(!held.players[0].interact);
});
test('one controller defaults to Peb while WASD independently controls Pip',()=>{
 const input=new InputManager(null);input.held.add('KeyS');const f=input.poll([pad(4,1,0)]);
 assert.equal(f.players[0].gamepad,null);assert.equal(f.players[0].y,1);assert.equal(f.players[1].gamepad,4);assert.equal(f.players[1].x,1);
});
test('disconnect reserves its source, stops safely and reconnect restores the same bird',()=>{
 const input=new InputManager(null);input.poll([pad(0),pad(1)]);input.poll([pad(1)]);assert.deepEqual(input.assignments,[0,1]);input.held.add('KeyA');assert.equal(input.poll([pad(1)]).players[0].x,0);input.poll([pad(0),pad(1)]);assert.deepEqual(input.assignments,[0,1]);
});
test('unsupported Gamepad API falls back to keyboard without crashing',()=>{
 const input=new InputManager(null,()=>{throw new Error('Unsupported');});input.held.add('KeyD');assert.equal(input.poll().players[0].x,1);
});
test('movement controller moves birds independently and collisions stop each body',()=>{
 const players=[bird(0,0),bird(120,0)];const start=players.map(p=>({...p}));for(let i=0;i<20;i++)movePlayers(players,[{x:0,y:1},{x:1,y:0}],1/60,[]);
 assert.equal(players[0].x,start[0].x);assert(players[0].y>30);assert(players[1].x>150);assert.equal(players[1].y,0);
 const blocked=[bird(0,0),bird(120,0)];for(let i=0;i<100;i++)movePlayers(blocked,[{x:1,y:0},{x:0,y:0}],1/60,[{x:65,y:0,w:20,h:100}]);assert(blocked[0].x<=40);
});
test('tether allows recovery after a viewport resize reduces the movement limits',()=>{
 const a=bird(0,0),b=bird(650,390),limits={x:400,y:250};moveBody(a,100,100,[],b,limits);assert.equal(a.x,100);assert.equal(a.y,100);moveBody(a,-100,-100,[],b,limits);assert.equal(a.x,100);assert.equal(a.y,100);
});
for(const [w,h]of [[1280,720],[1920,1080],[2560,1440],[3440,1440],[900,650]])test(`camera at ${w}×${h}: both birds visible, no view outside world, bounded zoom`,()=>{
 const world={width:3200,height:2720},layout=cameraLayout(w,h,world.width,world.height),players=[bird(1500,1400),bird(1500+layout.limits.x,1400+layout.limits.y)];
 const center=followCenter({x:500,y:500},players,layout,world,1/60);for(const p of players){assert(p.x>center.x-layout.width/2+30);assert(p.x<center.x+layout.width/2-30);assert(p.y>center.y-layout.height/2+70);assert(p.y<center.y+layout.height/2-30);}
 assert(center.x>=layout.width/2&&center.x<=world.width-layout.width/2);assert(center.y>=layout.height/2&&center.y<=world.height-layout.height/2);assert(layout.zoom>=.6&&layout.zoom<=1.5);
});
