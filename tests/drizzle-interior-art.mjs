import assert from 'node:assert/strict';
import fs from 'node:fs';
import {preloadChapterTerrain,drawChapterTerrain} from '../dist/src/world/ChapterTerrain.js';
import {drawNpcProp,drawNpcPortal} from '../dist/src/world/NpcInteriorScenery.js';
import {NPC_INTERIORS} from '../dist/src/world/NpcInteriors.js';
import {CameraController} from '../dist/src/systems/CameraController.js';
import {buildGeometry} from '../dist/src/world/geometry.js';
import {canOccupy,PLAYER_SIZE} from '../dist/src/systems/physics.js';
import {TransitionSystem} from '../dist/src/systems/TransitionSystem.js';

const names=['drizzle_hut_interior','drizzle_tea_table','drizzle_chair','drizzle_coat_rack','drizzle_storage_chest'];
const requested=[];
preloadChapterTerrain({def:{id:'drizzle-hut'},textures:{exists:key=>key==='chapter-materials'},cache:{tilemap:{exists:()=>true}},load:{image:(...args)=>requested.push(args)}});
assert.deepEqual(requested.map(([key])=>key),names);

const images=[];
const scene={def:{id:'drizzle-hut'},add:{image(x,y,key){const image={x,y,key,setOrigin(...v){this.origin=v;return this},setDisplaySize(...v){this.size=v;return this},setDepth(v){this.depth=v;return this}};images.push(image);return image}} ,renderLayers:{track(){}}};
assert.equal(drawChapterTerrain(scene),true);
scene.textures={get:()=>({getSourceImage:()=>({width:1672,height:941})})};
assert.equal(drawChapterTerrain(scene),true);
assert.equal(images.length,1);
assert.deepEqual([images[0].x,images[0].y,images[0].key],[720,405,'drizzle_hut_interior']);
assert.equal(images[0].size[1],810);
assert(Math.abs(images[0].size[0]/images[0].size[1]-1672/941)<1e-9);

const shadows=[];
const drawScene={add:{image(x,y,key){const image={x,y,key,setOrigin(...v){this.origin=v;return this},setDisplaySize(...v){this.size=v;return this},setDepth(v){this.depth=v;return this}};images.push(image);return image},graphics(){const g={setDepth(v){this.depth=v;return this},fillStyle(){return this},fillEllipse(...v){this.ellipse=v;return this}};shadows.push(g);return g}},renderLayers:{track(){}}};
const interior=NPC_INTERIORS.find(s=>s.id==='drizzle-hut');
const geometry=buildGeometry(interior);
assert.deepEqual([geometry.width,geometry.height],[1440,810]);
const bird=(x,y)=>({x,y,...PLAYER_SIZE});
for(const p of interior.props)assert(!canOccupy(bird(p.x,p.y),geometry.solids));
for(const p of interior.entries.forest)assert(canOccupy(bird(p.x,p.y),geometry.solids));
for(let y=300;y<=720;y+=20)assert(canOccupy(bird(720,y),geometry.solids));
assert(canOccupy(bird(925,410),geometry.solids));
const exitPair=[bird(675,720),bird(765,720)];
assert(exitPair.every(p=>canOccupy(p,geometry.solids)));
assert.equal(new TransitionSystem(interior.portals).request('drizzle-exit',[exitPair[0]]),null);
assert.equal(new TransitionSystem(interior.portals).request('drizzle-exit',exitPair).target,'woodland');
assert.deepEqual(interior.props.map(p=>[p.id,p.x,p.y,p.w,p.h]),[
 ['drizzle-tea',300,410,125,60],['drizzle-chair',220,490,72,48],['drizzle-shelf',1157,267,174,44],
 ['drizzle-coat',210,294,75,48],['drizzle-chest',1195,530,104,48]
]);
const expected=[
 ['drizzle-tea','drizzle_tea_table',[166,166]],['drizzle-chair','drizzle_chair',[112,112]],
 ['drizzle-coat','drizzle_coat_rack',[152,152]],
 ['drizzle-chest','drizzle_storage_chest',[145,145]]
];
for(const [id,key,size] of expected){
 const prop=interior.props.find(p=>p.id===id),before=images.length;
 drawNpcProp(drawScene,prop);
 const image=images.slice(before).find(item=>item.key===key);
 assert(image,`${id} uses its independent watercolor asset`);
 assert.deepEqual(image.size,size);
 assert.deepEqual(image.origin,[.5,1]);
 assert.equal(image.x,prop.x);
 assert.equal(image.y,prop.y+prop.h/2,'art is bottom-center anchored at the existing collision footprint');
 const shadow=shadows.at(-1),anchorY=prop.y+prop.h/2;
 assert.equal(shadow.depth,anchorY-1);
 assert(shadow.ellipse[1]<=anchorY);
 assert.equal(shadow.ellipse[3],7);
}
assert.deepEqual(drawNpcPortal(drawScene,interior.portals[0]),[],'the approved background supplies the doorway; no old procedural door is drawn over it');

const camera={setBounds(...v){this.bounds=v},setZoom(v){this.zoom=v},centerOn(x,y){this.center=[x,y]},setScroll(){}};
const cameraScene={def:{id:'drizzle-hut'},world:{width:1440,height:810},scale:{width:1440,height:810,on(){}},cameras:{main:camera},events:{once(){}}};
const controller=new CameraController(cameraScene,cameraScene.world,interior.entries.forest);
for(const [w,h] of [[1920,1080],[1366,768],[1280,800],[1024,768]]){
 Object.assign(cameraScene.scale,{width:w,height:h});controller.resize();
 assert.equal(camera.zoom,Math.min(w/1440,h/810));
 assert.deepEqual(camera.center,[720,405]);
 controller.update([{x:170,y:200},{x:1250,y:700}],.016);
 assert.equal(camera.zoom,Math.min(w/1440,h/810));
}

const dimensions={drizzle_hut_interior:[1672,941],drizzle_tea_table:[512,512],drizzle_chair:[256,256],drizzle_shelf:[512,512],drizzle_coat_rack:[256,256],drizzle_storage_chest:[256,256]};
for(const [name,[width,height]] of Object.entries(dimensions)){
 const png=fs.readFileSync(new URL(`../dist/assets/environments/${name}.png`,import.meta.url));
 assert.deepEqual([...png.subarray(0,8)],[137,80,78,71,13,10,26,10]);
 assert.equal(png.readUInt32BE(16),width,`${name} width`);
 assert.equal(png.readUInt32BE(20),height,`${name} height`);
 assert.equal(png[25],6,`${name} is RGBA`);
}
assert.equal(interior.objects.find(o=>o.id==='drizzle-inside').x,925);
assert.equal(interior.objects.find(o=>o.id==='drizzle-inside').y,355);
assert.deepEqual(interior.portals.map(p=>[p.id,p.x,p.y]),[['drizzle-exit',720,720]]);
assert.deepEqual(drawNpcProp({...drawScene,drizzleFinalBackground:true},interior.props.find(p=>p.bakedArt)),[]);
console.log('PASS Drizzle Hut interior: six RGBA assets, loader, background render, furniture image mapping/sizes/anchors, original object and exit coordinates.');
