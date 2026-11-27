import {NPC_INTERIORS} from '../src/world/NpcInteriors.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {mossFloors} from '../src/world/MossBurrow.js';
import {buildGeometry} from '../src/world/geometry.js';
import {GreyboxRenderer} from '../src/world/GreyboxRenderer.js';
import {drawInteriorProp,drawLift} from '../src/world/InteriorScenery.js';
import {occlusionAlpha} from '../src/world/ForestPresentation.js';
import {WorldObjects} from '../src/systems/WorldObjects.js';
import {GameState} from '../src/state/GameState.js';
function sceneStub(){
 const graphics=[],texts=[];
 return {players:[],graphics,texts,add:{graphics(){
  const g={depth:0,alpha:1,calls:[],setDepth(d){this.depth=d;return this;},setAlpha(a){this.alpha=a;return this;}};
  for(const m of ['fillStyle','lineStyle','fillPoints','strokePoints','lineBetween','fillRect','fillEllipse','strokeEllipse','fillCircle','clear','setVisible'])g[m]=(...args)=>{for(const a of args)if(typeof a==='number')assert(Number.isFinite(a),m);g.calls.push([m,...args]);return g;};
  graphics.push(g);return g;
 },text(x,y,text){texts.push(text);return {setOrigin(){return this;},setDepth(){return this;}};}}};
}
for(const def of [...mossFloors(true),...NPC_INTERIORS])test(`${def.id}: complete renderer works without mutating collision/portal data or persistent room labels`,()=>{
 const geometry=buildGeometry(def),before=JSON.stringify({def,geometry:{...geometry,cells:[...geometry.cells]}}),scene=sceneStub();
 const renderer=new GreyboxRenderer(scene,def,geometry),world=new WorldObjects(def,new GameState(),geometry,[]);
 renderer.update(null,[]);renderer.updateObjects(world);
 assert.equal(JSON.stringify({def,geometry:{...geometry,cells:[...geometry.cells]}}),before);
 assert(scene.texts.every(s=>s==='DEV'));assert(scene.graphics.some(g=>g.calls.some(c=>c[0]==='strokePoints')));
 // Rendering in the same scene repeatedly must not recreate static props or labels.
 const count=scene.graphics.length;renderer.update(null,[]);renderer.updateObjects(world);assert.equal(scene.graphics.length,count);
});
test('furniture follows bird ground depth and fades only when a bird is behind',()=>{
 const scene=sceneStub(),p=mossFloors()[0].props.find(p=>p.id==='moss-workbench'),[view]=drawInteriorProp(scene,p);
 assert.equal(view.g.depth,p.y+p.h/2);
 const behind={x:p.x,y:p.y-70,h:27},front={x:p.x,y:p.y+80,h:27};
 assert(behind.y+behind.h/2<view.g.depth);assert(front.y+front.h/2>view.g.depth);
 assert.equal(occlusionAlpha(view.o,[behind]),.48);assert.equal(occlusionAlpha(view.o,[front]),1);
});
test('lift uses separate back/front structures and below-player platform instead of a portal overlay',()=>{
 const scene=sceneStub(),portal=mossFloors()[0].portals.find(p=>p.id==='lift-up'),before=JSON.stringify(portal);
 const views=drawLift(scene,portal);assert(views[0].g.depth<portal.y);assert(views[1].g.depth>portal.y);assert(scene.graphics.some(g=>g.depth===-650));assert.equal(scene.texts.length,0);assert.equal(JSON.stringify(portal),before);
});
test('long archive shelves are depth-sorted sections, not one occluding wall',()=>{
 const p=mossFloors()[2].props.find(p=>p.id==='archive-shelf-a'),views=drawInteriorProp(sceneStub(),p);
 assert(views.length>1);for(let i=1;i<views.length;i++)assert(views[i].g.depth>views[i-1].g.depth);
});
