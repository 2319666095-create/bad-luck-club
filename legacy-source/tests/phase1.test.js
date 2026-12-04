import test from 'node:test';
import assert from 'node:assert/strict';
import { desiredZoom, approachZoom } from '../src/systems/CameraController.js';
import { moveBody, TETHER, PLAYER_SIZE, canOccupy } from '../src/systems/physics.js';
import { PERSPECTIVE_TEST } from '../src/world/PerspectiveTest.js';
import { buildGeometry } from '../src/world/geometry.js';
const world={width:3200,height:2720};
test('camera zooms out for horizontal, vertical and diagonal separation, then returns smoothly',()=>{
 const near=[{x:1000,y:1000},{x:1100,y:1000}],base=desiredZoom(1280,720,world,near);
 for(const [x,y] of [[1012,0],[0,920],[1012,920]]){
  const far=[near[0],{x:1000+x,y:1000+y}],target=desiredZoom(1280,720,world,far);
  assert(target<base);assert((x+120)*target<1280);assert((y+160)*target<720);
  const step=approachZoom(base,target,1/60);assert(step<base&&step>target);
  assert(approachZoom(target,base,1/60)>target);
 }
});
test('at maximum separation only outward movement is stopped; tangent and return remain free',()=>{
 const q={x:0,y:0,...PLAYER_SIZE},p={x:TETHER.x,y:0,...PLAYER_SIZE};
 moveBody(p,30,50,[],q);assert.equal(p.x,TETHER.x);assert.equal(p.y,50);
 moveBody(p,-100,0,[],q);assert.equal(p.x,TETHER.x-100);
});
test('players can navigate around an obstacle while at the horizontal limit',()=>{
 const q={x:0,y:0,...PLAYER_SIZE},p={x:TETHER.x,y:0,...PLAYER_SIZE};
 const wall={x:TETHER.x-65,y:0,w:40,h:160};
 moveBody(p,0,130,[wall],q);moveBody(p,-150,0,[wall],q);
 assert.equal(p.x,TETHER.x-150);assert.equal(p.y,130);
});
test('small interiors never expose outside the world at any zoom',()=>{
 const tiny={width:1440,height:1280};
 const z=desiredZoom(1920,1080,tiny,[{x:200,y:200},{x:1200,y:1000}]);
 assert(1920/z<=tiny.width);assert(1080/z<=tiny.height);
});
test('perspective study spawns are clear and uses solid ground footprints',()=>{
 const geometry=buildGeometry(PERSPECTIVE_TEST);
 for(const p of PERSPECTIVE_TEST.entries.start)assert(canOccupy({...p,...PLAYER_SIZE},geometry.solids));
 assert(PERSPECTIVE_TEST.props.some(p=>p.kind==='building'));
 assert(PERSPECTIVE_TEST.props.filter(p=>p.kind==='tree').length>=3);
});
