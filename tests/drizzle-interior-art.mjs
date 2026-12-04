import assert from 'node:assert/strict';
import fs from 'node:fs';
import {preloadChapterTerrain,drawChapterTerrain} from '../dist/src/world/ChapterTerrain.js';
import {drawNpcProp,drawNpcPortal} from '../dist/src/world/NpcInteriorScenery.js';
import {NPC_INTERIORS} from '../dist/src/world/NpcInteriors.js';
import {CameraController} from '../dist/src/systems/CameraController.js';
import {buildGeometry} from '../dist/src/world/geometry.js';
import {canOccupy,PLAYER_SIZE} from '../dist/src/systems/physics.js';
import {TransitionSystem} from '../dist/src/systems/TransitionSystem.js';
import {Bird} from '../dist/src/entities/Bird.js';
import {WorldObjects} from '../dist/src/systems/WorldObjects.js';
import {GreyboxRenderer} from '../dist/src/world/GreyboxRenderer.js';

const names=['drizzle_hut_interior_enhanced','drizzle_storage_chest','drizzle_storage_chest_open'];
const requested=[];
preloadChapterTerrain({def:{id:'drizzle-hut'},textures:{exists:key=>key==='chapter-materials'},cache:{tilemap:{exists:()=>true}},load:{image:(...args)=>requested.push(args)}});
assert.deepEqual(requested.map(([key])=>key),names);

const images=[];
const scene={def:{id:'drizzle-hut'},add:{image(x,y,key){const image={x,y,key,setOrigin(...v){this.origin=v;return this},setDisplaySize(...v){this.size=v;return this},setDepth(v){this.depth=v;return this}};images.push(image);return image}} ,renderLayers:{track(){}}};
assert.equal(drawChapterTerrain(scene),true);
scene.textures={get:()=>({getSourceImage:()=>({width:1440,height:810})})};
assert.equal(drawChapterTerrain(scene),true);
assert.equal(images.length,1);
assert.deepEqual([images[0].x,images[0].y,images[0].key],[720,405,'drizzle_hut_interior_enhanced']);
assert.deepEqual(images[0].size,[1440,810]);

const shadows=[];
const drawScene={add:{image(x,y,key){const image={x,y,key,setOrigin(...v){this.origin=v;return this},setDisplaySize(...v){this.size=v;return this},setDepth(v){this.depth=v;return this}};images.push(image);return image},graphics(){const g={setDepth(v){this.depth=v;return this},fillStyle(){return this},fillEllipse(...v){this.ellipse=v;return this}};shadows.push(g);return g}},renderLayers:{track(){}}};
const interior=NPC_INTERIORS.find(s=>s.id==='drizzle-hut');
const geometry=buildGeometry(interior);
assert.deepEqual([geometry.width,geometry.height],[1440,810]);
const bird=(x,y)=>({x,y,...PLAYER_SIZE});
for(const p of interior.props)assert(!canOccupy(bird(p.x,p.y),geometry.solids));
for(const p of interior.entries.forest)assert(canOccupy(bird(p.x,p.y),geometry.solids));
for(let y=410;y<=720;y+=20)assert(canOccupy(bird(720,y),geometry.solids));
assert(canOccupy(bird(1085,442),geometry.solids),'Drizzle remains approachable from the open floor west of his new position');
assert(canOccupy(bird(1060,545),geometry.solids),'chest is approachable from the left');
assert(canOccupy(bird(1310,545),geometry.solids),'chest is approachable from the right');
const exitPair=[bird(675,730),bird(765,730)];
assert.equal(new TransitionSystem(interior.portals).readyDoor([bird(675,630),bird(765,630)]),undefined,'players beside the lower rug do not receive an exit prompt');
assert.equal(new TransitionSystem(interior.portals).readyDoor(exitPair)?.id,'drizzle-exit','paired exit prompt is limited to the southern doorway');
assert(exitPair.every(p=>canOccupy(p,geometry.solids)));
assert.equal(new TransitionSystem(interior.portals).request('drizzle-exit',[exitPair[0]]),null);
assert.equal(new TransitionSystem(interior.portals).request('drizzle-exit',exitPair).target,'woodland');
assert.deepEqual(interior.props.map(p=>[p.id,p.x,p.y,p.w,p.h]),[
 ['drizzle-tea',390,449,150,54],['drizzle-chair',284,519,96,48],['drizzle-shelf',1155,278,150,42],
 ['drizzle-coat',238,360,68,38],['drizzle-sideboard',740,313,226,48],['drizzle-sofa',918,431,190,70],
 ['drizzle-bench',206,688,220,58],['drizzle-chest',1195,526,118,68]
]);
for(const prop of interior.props.filter(p=>p.bakedArt))assert.deepEqual(drawNpcProp(drawScene,prop),[],`${prop.id} is part of the background`);
const chest=interior.props.find(p=>p.id==='drizzle-chest'),before=images.length;
drawNpcProp(drawScene,chest);
const chestArt=images.slice(before).find(item=>item.key==='drizzle_storage_chest');
assert(chestArt,'the chest remains an independent sprite');
assert.deepEqual(chestArt.size,[189,189]);
assert.deepEqual(chestArt.origin,[.5,1]);
assert.equal(chestArt.x,chest.x);
assert.equal(chestArt.y,chest.y+chest.h/2,'chest remains bottom-center anchored');
const chestShadow=shadows.at(-1),chestAnchor=chest.y+chest.h/2;
assert.equal(chestShadow.depth,chestAnchor-1);
assert.equal(chestShadow.ellipse[1],chestAnchor-1);
const previewImages=[];
const previewScene={chestPreviewOnly:true,chestPreviewOpen:true,add:{image(x,y,key){const image={x,y,key,setOrigin(...v){this.origin=v;return this},setDisplaySize(...v){this.size=v;return this},setDepth(v){this.depth=v;return this}};previewImages.push(image);return image},graphics(){return {setDepth(v){this.depth=v;return this},fillStyle(){return this},fillEllipse(...v){this.ellipse=v;return this}}}},renderLayers:{track(){}}};
const openOccluder=drawNpcProp(previewScene,chest)[0];
assert.equal(previewScene.developerChestArt.key,'drizzle_storage_chest_open');
assert.deepEqual(previewScene.developerChestArt.size,[231,211],'open art matches the closed chest base width while keeping its native proportions');
assert.deepEqual(previewScene.developerChestArt.origin,[.48,.915],'visible bottom-center alpha anchor meets the existing ground point');
assert.equal(previewScene.developerChestArt.x,chest.x);
assert.equal(previewScene.developerChestArt.y,chestAnchor);
assert.equal(openOccluder.o.visualHeight,211,'open-state occlusion height updates without changing the foot anchor');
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

const dimensions={drizzle_hut_interior_enhanced:[1440,810],drizzle_hut_interior_p2_original:[1672,941],drizzle_hut_interior_enhanced_source:[1670,941],drizzle_storage_chest:[256,256],drizzle_storage_chest_open:[512,468]};
for(const [name,[width,height]] of Object.entries(dimensions)){
 const png=fs.readFileSync(new URL(`../dist/assets/environments/${name}.png`,import.meta.url));
 assert.deepEqual([...png.subarray(0,8)],[137,80,78,71,13,10,26,10]);
 assert.equal(png.readUInt32BE(16),width,`${name} width`);
 assert.equal(png.readUInt32BE(20),height,`${name} height`);
 assert.equal(png[25],6,`${name} is RGBA`);
}
const drizzle=interior.objects.find(o=>o.id==='drizzle-inside');
assert.deepEqual([drizzle.x,drizzle.y,drizzle.w,drizzle.h],[1148,442,48,38]);
assert(canOccupy(bird(1085,442),geometry.solids),'Drizzle is approachable from the open floor west of his new position');
assert(canOccupy(bird(1085,485),geometry.solids),'Drizzle remains approachable between the sofa and chest');
assert.deepEqual(interior.portals.map(p=>[p.id,p.x,p.y,p.w,p.h]),[['drizzle-exit',720,770,170,60]]);
const interactionWorld=new WorldObjects(interior,{area(){return {}},object(){return {}},quests:{get(){return {flags:{}}}},inventory:new Set()},geometry,[]);
assert.equal(interactionWorld.registry.objects.find(o=>o.id==='drizzle-inside').range,112,'scaled Drizzle keeps a proportionate interaction range');
function renderBird(sceneId){
 const image={setTexture(){return this},setDisplaySize(w,h){this.size=[w,h];return this},setOrigin(){return this},setPosition(){return this},setFlipX(){return this},setDepth(){return this},setRotation(){return this}};
 const node={setScale(){return this},setPosition(){return this},setDepth(){return this}};
 const p=Object.create(Bird.prototype);Object.assign(p,{x:30,y:40,index:0,facing:{x:0,y:-1},moving:false,illustrated:true,artScene:{def:{id:sceneId},textures:{exists:key=>key==='characters-ink'}},sprite:image,feet:[],shadow:node,label:node,prompt:node});
 p.render(0,false);return image.size;
}
assert.deepEqual(renderBird('drizzle-hut'),[108*1.28,108*1.28],'Pip and Peb render 28% larger only inside Drizzle Hut');
assert.deepEqual(renderBird('nib-shop'),[108,108],'other rooms keep the established character scale');
const npcView={g:{clear(){return this},setVisible(){return this},setDepth(){return this}},label:null,art:null,shadow:null};
const drizzleRenderer=Object.create(GreyboxRenderer.prototype);drizzleRenderer.scene=drawScene;drizzleRenderer.def=interior;drizzleRenderer.objectViews=new Map([[drizzle.id,npcView]]);
drizzleRenderer.updateObjects({visible:()=>true});
assert.deepEqual(npcView.art.size,[112,112],'Drizzle is enlarged proportionally in the hut');
assert.deepEqual(drawNpcProp({...drawScene,drizzleFinalBackground:true},interior.props.find(p=>p.bakedArt)),[]);
console.log('PASS Drizzle Hut interior: enhanced background, P2 backup, static furniture suppression/collisions, independent chest, camera, and cooperative exit.');
