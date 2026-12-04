import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createWoodland} from '../src/world/PlayableWorld.js';
import {buildGeometry} from '../src/world/geometry.js';
import {layoutGeometry} from '../src/world/MossLayout.js';
import {canOccupy,moveBody,PLAYER_SIZE,TETHER} from '../src/systems/physics.js';
import {segmentIntersectsBox} from '../src/systems/InteractionSystem.js';
import {GameState} from '../src/state/GameState.js';
import {startSession,TEST_DESTINATIONS} from '../src/startup/StartupSession.js';
import {saveLocal} from '../src/state/LocalSave.js';
import {DEV_SAVE,saveRouting} from '../src/state/SaveRouting.js';
import {WATERWAY_PREVIEW_ENTRIES,WATERWAY_PREVIEW_START,WATERWAY_MECHANISMS,WATERWAY_CHANNELS,WATERWAY_BRIDGE,WATERWAY_ASSETS,waterwaySolids,addWaterwayGeometry,waterwayVisualState,waterwayAssetFor,preloadWaterway,drawWaterway} from '../src/world/WaterwayEnvironment.js';

const d=createWoodland(),map=JSON.parse(fs.readFileSync(new URL('../levels/chapter/woodland.tmj',import.meta.url))),base=layoutGeometry(buildGeometry(d),map),geometry=addWaterwayGeometry(base),solids=geometry.solids;
assert.equal(d.id,'woodland');assert.equal(base.solids.some(s=>s.id?.startsWith('e44-')),false);
assert.equal(d.props.some(s=>s.id?.startsWith('e44-')),false,'no functional props registered');
assert.deepEqual(waterwaySolids(),waterwaySolids(),'same collision all visual states');
for(const [entry,state] of Object.entries(WATERWAY_PREVIEW_ENTRIES)){
 assert.deepEqual(d.entries[entry],WATERWAY_PREVIEW_START);
 assert.equal(waterwayVisualState('developer',entry),state);assert.equal(waterwayVisualState('continue',entry),'initial');
}
for(const m of WATERWAY_MECHANISMS)for(const p of m.approaches){
 assert(canOccupy({...p,...PLAYER_SIZE},solids),m.id+' approach blocked');
 assert(Math.hypot(p.x-m.x,p.y-m.y)<=m.radius);
 const point={x:Math.max(m.x-m.w/2,Math.min(p.x,m.x+m.w/2)),y:Math.max(m.y-m.h/2,Math.min(p.y,m.y+m.h/2))};
 assert(!solids.some(s=>s.id!==m.id&&segmentIntersectsBox(p,point,s)),m.id+' sightline obstructed');
}
for(const p of WATERWAY_PREVIEW_START)assert(canOccupy({...p,...PLAYER_SIZE},solids));
const puddle=d.objects.find(o=>o.id==='puddle'),puddleApproach={x:4160,y:3660};
assert(canOccupy({...puddleApproach,...PLAYER_SIZE},solids));
assert(!solids.some(s=>s.id!==puddle.id&&segmentIntersectsBox(puddleApproach,{x:puddle.x+puddle.w/2,y:puddleApproach.y},s)));
assert(canOccupy({x:4300,y:3500,...PLAYER_SIZE},solids),'bridge walkable');
assert(!canOccupy({x:4140,y:3615,...PLAYER_SIZE},solids),'channel water is solid outside bridge');
assert(!canOccupy({x:3800,y:3580,...PLAYER_SIZE},solids),'pond is still solid');
const players=WATERWAY_PREVIEW_START.map(p=>({...p,...PLAYER_SIZE}));
const stats={maxDX:0,maxDY:0,steps:0};
function moveOne(i,goal){
 const body=players[i],other=players[1-i],start=[body.x,body.y],target=goal.join(','),queue=[start],parents=new Map([[start.join(','),null]]);
 const obstacles=[...solids,other];
 const allowed=(x,y)=>x>=3480&&x<=5580&&y>=1720&&y<=3900&&Math.abs(x-other.x)<=TETHER.x&&Math.abs(y-other.y)<=TETHER.y&&canOccupy({x,y,...PLAYER_SIZE},obstacles);
 for(let n=0;n<queue.length&&!parents.has(target);n++){
  const [x,y]=queue[n];for(const [a,b] of [[x+20,y],[x-20,y],[x,y+20],[x,y-20]]){
   const k=a+','+b;if(parents.has(k)||!allowed(a,b)||!allowed((a+x)/2,(b+y)/2))continue;parents.set(k,x+','+y);queue.push([a,b]);
  }
 }
 assert(parents.has(target),'no route for player '+i+' to '+target+' with partner at '+other.x+','+other.y);
 const path=[];for(let k=target;parents.get(k)!==null;k=parents.get(k))path.unshift(k.split(',').map(Number));
 for(const [x,y] of path){moveBody(body,x-body.x,y-body.y,obstacles,other,TETHER);assert.equal(body.x,x);assert.equal(body.y,y);stats.steps++;stats.maxDX=Math.max(stats.maxDX,Math.abs(body.x-other.x));stats.maxDY=Math.max(stats.maxDY,Math.abs(body.y-other.y));}
}
moveOne(0,[4020,3760]);moveOne(1,[4280,3520]); // simultaneous intake and diversion
moveOne(0,[4160,3660]); // Puddle
moveOne(1,[4460,3540]);moveOne(0,[4300,3500]); // bridge
moveOne(0,[4500,3520]); // basin / raincloud approach
moveOne(1,[4720,3520]);moveOne(0,[4600,3520]); // both gate stations
for(const [a,b] of [
 [[4780,3460],[4740,3500]],
 [[4960,3300],[4920,3320]],
 [[5060,3240],[5020,3260]],
 [[5140,3060],[5120,3100]],
 [[5160,2900],[5140,2940]],
 [[5280,2760],[5240,2800]],
 [[5360,2600],[5340,2640]],
 [[5360,2460],[5340,2500]],
 [[5280,2260],[5300,2300]],
 [[5180,2080],[5200,2120]],
 [[5120,1960],[5160,2000]],
 [[5060,1920],[5140,1920]]
]){moveOne(0,a);moveOne(1,b);}
assert(stats.maxDX<=TETHER.x&&stats.maxDY<=TETHER.y);
console.log('E4.4 paired route:',JSON.stringify(stats));

const files=new Map();for(const name of WATERWAY_ASSETS){const p=new URL('../assets/environments/waterway/'+name+'.png',import.meta.url),bytes=fs.readFileSync(p);assert.equal(bytes.subarray(1,4).toString(),'PNG');assert.equal(bytes[25],6,name+' must be RGBA');files.set(name,[bytes.readUInt32BE(16),bytes.readUInt32BE(20)]);}
for(const m of WATERWAY_MECHANISMS)if(m.keys.length===2)assert.deepEqual(files.get(m.keys[0]),files.get(m.keys[1]));
for(const type of ['straight','corner','outlet'])assert.deepEqual(files.get('channel_'+type+'_dry'),files.get('channel_'+type+'_wet'));
assert.deepEqual(files.get('waterway_bridge_deck'),files.get('waterway_bridge_rail'));
const loads=[];preloadWaterway({def:{id:'woodland'},textures:{exists:()=>false},load:{image:(key,url)=>loads.push([key,url])}});assert.equal(loads.length,WATERWAY_ASSETS.length);
assert(loads.every(([key,url])=>key.startsWith('e44-')&&url.startsWith('/bad-luck-club/assets/environments/waterway/')));
assert.equal(waterwayAssetFor('e44-intake','initial'),'water_intake_idle');assert.equal(waterwayAssetFor('e44-intake','filled'),'water_intake_idle');assert.equal(waterwayAssetFor('e44-intake','restored'),'water_intake_active');
assert.equal(waterwayAssetFor('e44-basin','filled'),'stone_basin_full');assert.equal(waterwayAssetFor('e44-gate','filled'),'water_gate_closed');assert.equal(waterwayAssetFor('e44-wetland','restored'),'wetland_restored');
function render(state){const images=[];const scene={add:{image(x,y,key){const view={x,y,key,setOrigin(a,b){this.origin=[a,b];return this},setDisplaySize(w,h){this.size=[w,h];return this},setDepth(depth){this.depth=depth;return this},setFlipX(f){this.flip=f;return this},setAlpha(a){this.alpha=a;return this}};images.push(view);return view}},renderLayers:{track(layer,v){v.layer=layer}},tweens:{add(){}}};drawWaterway(scene,state);return images;}
const A=render('initial'),B=render('filled'),C=render('restored');
assert(A.some(v=>v.key==='e44-stone_basin_empty'));assert(B.some(v=>v.key==='e44-stone_basin_full_surface'));assert(B.some(v=>v.key==='e44-wetland_dry'));assert(C.some(v=>v.key==='e44-water_gate_open'));assert(C.some(v=>v.key==='e44-wetland_restored_surface'));
assert(A.some(v=>v.layer.includes('bridge deck')&&v.depth<0));assert(A.some(v=>v.layer.includes('foreground bridge rail')&&v.depth>WATERWAY_BRIDGE.y));
assert(C.filter(v=>v.key==='e44-channel_straight_wet_surface').length===WATERWAY_CHANNELS.length);
const mapStorage=new Map(),storage={getItem:k=>mapStorage.get(k)??null,setItem:(k,v)=>mapStorage.set(k,v)};
const state=new GameState();saveLocal(state,storage);mapStorage.set(DEV_SAVE,'existing developer save');const before=JSON.stringify([...mapStorage]);
for(const entry of Object.keys(WATERWAY_PREVIEW_ENTRIES)){const dest=TEST_DESTINATIONS.find(v=>v[2]===entry);assert(dest);assert.equal(startSession(state,'developer',{storage,destination:dest}).entry,entry);assert.equal(saveRouting.enabled,false);saveLocal(state);assert.equal(JSON.stringify([...mapStorage]),before);}
console.log('PASS E4.4: registered state art, RGBA PNGs, bridge layering, identical collisions, paired routes and isolated visual previews.');
