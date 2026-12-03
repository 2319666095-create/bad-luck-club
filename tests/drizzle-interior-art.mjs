import assert from 'node:assert/strict';
import fs from 'node:fs';
import {preloadChapterTerrain,drawChapterTerrain} from '../dist/src/world/ChapterTerrain.js';
import {drawNpcProp} from '../dist/src/world/NpcInteriorScenery.js';
import {NPC_INTERIORS} from '../dist/src/world/NpcInteriors.js';

const names=['drizzle_hut_interior','drizzle_tea_table','drizzle_chair','drizzle_shelf','drizzle_coat_rack','drizzle_storage_chest'];
const requested=[];
preloadChapterTerrain({def:{id:'drizzle-hut'},textures:{exists:key=>key==='chapter-materials'},cache:{tilemap:{exists:()=>true}},load:{image:(...args)=>requested.push(args)}});
assert.deepEqual(requested.map(([key])=>key),names);

const images=[];
const scene={def:{id:'drizzle-hut'},add:{image(x,y,key){const image={x,y,key,setOrigin(...v){this.origin=v;return this},setDisplaySize(...v){this.size=v;return this},setDepth(v){this.depth=v;return this}};images.push(image);return image}} ,renderLayers:{track(){}}};
assert.equal(drawChapterTerrain(scene),true);
assert.deepEqual([images[0].x,images[0].y,images[0].key,images[0].origin,images[0].size,images[0].depth],[0,0,'drizzle_hut_interior',[0],[960,880],-10000]);

const drawScene={add:{image(x,y,key){const image={x,y,key,setOrigin(...v){this.origin=v;return this},setDisplaySize(...v){this.size=v;return this},setDepth(v){this.depth=v;return this}};images.push(image);return image},graphics(){return {setDepth(){return this},fillStyle(){return this},fillEllipse(){return this}}}},renderLayers:{track(){}}};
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
}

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
