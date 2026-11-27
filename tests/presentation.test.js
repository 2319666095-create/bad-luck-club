import test from 'node:test';
import assert from 'node:assert/strict';
import { boundaryPlants, groundDepth, occlusionAlpha } from '../src/world/ForestPresentation.js';
import { MAPS } from '../src/world/maps.js';
import { buildGeometry } from '../src/world/geometry.js';
import { Bird } from '../src/entities/Bird.js';
test('forest decoration is deterministic, remains outside walkable cells and cannot mutate navigation',()=>{
 const geometry=buildGeometry(MAPS.forest),before=JSON.stringify([...geometry.cells]);
 const plants=boundaryPlants(MAPS.forest,geometry);assert(plants.length>20);
 assert.deepEqual(plants,boundaryPlants(MAPS.forest,geometry));
 for(const p of plants)assert(!geometry.cells.has(`${Math.floor(p.x/80)},${Math.floor(p.y/80)}`));
 assert.equal(JSON.stringify([...geometry.cells]),before);
});
test('ground contact ordering and occlusion distinguish behind, in front and beside',()=>{
 const tree={x:100,y:200,w:100,h:32};
 const behind={x:100,y:150,h:27},front={x:100,y:240,h:27};
 assert(groundDepth(behind)<groundDepth(tree));assert(groundDepth(front)>groundDepth(tree));
 assert.equal(occlusionAlpha(tree,[behind]),.48);assert.equal(occlusionAlpha(tree,[front]),1);
 assert.equal(occlusionAlpha(tree,[{x:400,y:150}]),1);
});
test('both birds retain identity and grounded shadows for all four facing directions',()=>{
 const view=()=>new Proxy({calls:{}},{get(o,k){if(k==='calls')return o.calls;return (...args)=>{o.calls[k]=args;return new Proxy(o,this);};}});
 const scene={add:{image:view,ellipse:view,text:view}};
 for(let i=0;i<2;i++){const bird=new Bird(scene,{x:100,y:200},i);
  for(const [x,y] of [[0,-1],[0,1],[-1,0],[1,0]]){bird.facing={x,y};bird.render(100,true);
   assert.equal(bird.sprite.calls.setTexture[0],(i?'birdBlue':'birdYellow')+(y<0?'Back':''));
   assert.equal(bird.sprite.calls.setFlipX[0],x<0);assert.equal(bird.shadow.calls.setDepth[0],-550);
   assert.equal(bird.sprite.calls.setDepth[0],groundDepth(bird));
  }
 }
});
