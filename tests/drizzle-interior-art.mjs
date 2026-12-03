import assert from 'node:assert/strict';
import fs from 'node:fs';
import {preloadChapterTerrain,drawChapterTerrain} from '../dist/src/world/ChapterTerrain.js';
import {drawNpcProp,drawNpcPortal} from '../dist/src/world/NpcInteriorScenery.js';
import {NPC_INTERIORS} from '../dist/src/world/NpcInteriors.js';
import {CameraController} from '../dist/src/systems/CameraController.js';

const names=['drizzle_hut_interior','drizzle_tea_table','drizzle_chair','drizzle_shelf','drizzle_coat_rack','drizzle_storage_chest'];
const requested=[];
preloadChapterTerrain({def:{id:'drizzle-hut'},textures:{exists:key=>key==='chapter-materials'},cache:{tilemap:{exists:()=>true}},load:{image:(...args)=>requested.push(args)}});
assert.deepEqual(requested.map(([key])=>key),names);

const images=[];
const scene={def:{id:'drizzle-hut'},add:{image(x,y,key){const image={x,y,key,setOrigin(...v){this.origin=v;return this},setDisplaySize(...v){this.size=v;return this},setDepth(v){this.depth=v;return this}};images.push(image);return image}} ,renderLayers:{track(){}}};
assert.equal(drawChapterTerrain(scene),true);
assert.deepEqual([images[0].x,images[0].y,images[0].key,images[0].origin,images[0].size,images[0].depth],[0,0,'drizzle_hut_interior',[0],[960,880],-10000]);

const shadows=[];
const drawScene={add:{image(x,y,key){const image={x,y,key,setOrigin(...v){this.origin=v;return this},setDisplaySize(...v){this.size=v;return this},setDepth(v){this.depth=v;return this}};images.push(image);return image},graphics(){const g={setDepth(v){this.depth=v;return this},fillStyle(){return this},fillEllipse(...v){this.ellipse=v;return this}};shadows.push(g);return g}},renderLayers:{track(){}}};
const interior=NPC_INTERIORS.find(s=>s.id==='drizzle-hut');
assert.deepEqual(interior.props.map(p=>[p.id,p.x,p.y,p.w,p.h]),[
 ['drizzle-tea',340,360,100,65],['drizzle-chair',250,440,55,60],['drizzle-shelf',680,240,120,60],
 ['drizzle-coat',235,245,65,48],['drizzle-chest',700,480,85,60]
]);
const expected=[
 ['drizzle-tea','drizzle_tea_table',[150,132]],['drizzle-chair','drizzle_chair',[100,118]],
 ['drizzle-shelf','drizzle_shelf',[155,170]],['drizzle-coat','drizzle_coat_rack',[92,145]],
 ['drizzle-chest','drizzle_storage_chest',[118,112]]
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
 assert.equal(shadow.ellipse[1],anchorY-1);
 assert.equal(shadow.ellipse[3],id==='drizzle-chair'?10:id==='drizzle-chest'?12:14);
}
assert.deepEqual(drawNpcPortal(drawScene,interior.portals[0]),[],'the approved background supplies the doorway; no old procedural door is drawn over it');

const camera={setBounds(...v){this.bounds=v},setZoom(v){this.zoom=v},centerOn(x,y){this.center=[x,y]},setScroll(){}};
const cameraScene={def:{id:'drizzle-hut'},world:{width:960,height:880},scale:{width:1440,height:900,on(){}},cameras:{main:camera},events:{once(){}}};
new CameraController(cameraScene,cameraScene.world,[{x:435,y:550},{x:525,y:550}]);
assert.equal(camera.zoom,Math.min(1440/960,900/880),'the room camera fits the full interior like Nib and Hazel');
assert.deepEqual(camera.center,[480,440]);
assert.deepEqual(camera.bounds,[-224,0,1408,880],'wide viewports get balanced side margins instead of pinning the room left');

const dimensions={drizzle_hut_interior:[960,880],drizzle_tea_table:[512,512],drizzle_chair:[256,256],drizzle_shelf:[512,512],drizzle_coat_rack:[256,256],drizzle_storage_chest:[256,256]};
for(const [name,[width,height]] of Object.entries(dimensions)){
 const png=fs.readFileSync(new URL(`../dist/assets/environments/${name}.png`,import.meta.url));
 assert.deepEqual([...png.subarray(0,8)],[137,80,78,71,13,10,26,10]);
 assert.equal(png.readUInt32BE(16),width,`${name} width`);
 assert.equal(png.readUInt32BE(20),height,`${name} height`);
 assert.equal(png[25],6,`${name} is RGBA`);
}
assert.equal(interior.objects.find(o=>o.id==='drizzle-inside').x,565);
assert.equal(interior.objects.find(o=>o.id==='drizzle-inside').y,375);
assert.deepEqual(interior.portals.map(p=>[p.id,p.x,p.y]),[['drizzle-exit',480,665]]);
console.log('PASS Drizzle Hut interior: six RGBA assets, loader, background render, furniture image mapping/sizes/anchors, original object and exit coordinates.');
