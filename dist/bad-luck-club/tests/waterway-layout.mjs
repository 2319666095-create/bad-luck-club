import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createWoodland} from '../src/world/PlayableWorld.js';
import {buildGeometry} from '../src/world/geometry.js';
import {layoutGeometry} from '../src/world/MossLayout.js';
import {WATERWAY_LAYOUT,WATERWAY_LAYOUT_ENTRY,WATERWAY_LAYOUT_START,isWaterwayLayoutPreview,drawWaterwayLayoutPreview} from '../src/world/WaterwayLayoutPreview.js';
import {canOccupy,moveBody,PLAYER_SIZE,TETHER} from '../src/systems/physics.js';
import {segmentIntersectsBox} from '../src/systems/InteractionSystem.js';
import {GameState} from '../src/state/GameState.js';
import {startSession,TEST_DESTINATIONS} from '../src/startup/StartupSession.js';
import {saveLocal} from '../src/state/LocalSave.js';
import {NORMAL_SAVE,DEV_SAVE,saveRouting} from '../src/state/SaveRouting.js';

assert(!createWoodland().objects.some(o=>o.id==='puddle'||o.tier==='BACKGROUND'));
const d=createWoodland({waterwayPreview:true}),map=JSON.parse(fs.readFileSync(new URL('../levels/chapter/woodland.tmj',import.meta.url))),geometry=layoutGeometry(buildGeometry(d),map);
const footprints=WATERWAY_LAYOUT.map(({id,x,y,w,h})=>({id,x,y,w,h}));
const hypothetical=[...geometry.solids,...footprints];
assert.equal(d.id,'woodland');assert.deepEqual(d.entries[WATERWAY_LAYOUT_ENTRY],WATERWAY_LAYOUT_START);
assert.equal(geometry.solids.some(s=>footprints.some(p=>p.id===s.id)),false);
assert.equal(d.props.some(p=>footprints.some(f=>f.id===p.id)),false);
assert.equal(d.objects.some(p=>footprints.some(f=>f.id===p.id)),false);
assert.equal(isWaterwayLayoutPreview('developer','woodland',WATERWAY_LAYOUT_ENTRY),true);
for(const mode of ['continue','fresh',undefined])assert.equal(isWaterwayLayoutPreview(mode,'woodland',WATERWAY_LAYOUT_ENTRY),false);
assert.equal(isWaterwayLayoutPreview('developer','woodland','camp'),false);
assert.deepEqual(drawWaterwayLayoutPreview({waterwayLayoutOnly:false}),[]);
for(const m of WATERWAY_LAYOUT)for(const p of m.approaches){
 assert(canOccupy({...p,...PLAYER_SIZE},hypothetical),m.id+' approach blocked');
 assert(Math.hypot(p.x-m.x,p.y-m.y)<=m.radius);
 const point={x:Math.max(m.x-m.w/2,Math.min(p.x,m.x+m.w/2)),y:Math.max(m.y-m.h/2,Math.min(p.y,m.y+m.h/2))};
 // The intake is intentionally seated on the pond edge; the other proposals must have clear ground-side access.
 assert(!hypothetical.some(s=>s.id!==m.id&&segmentIntersectsBox(p,point,s)),m.id+' sightline obstructed');
}
const puddle=d.objects.find(o=>o.id==='puddle'),puddleApproach={x:3960,y:3780};
assert(canOccupy({...puddleApproach,...PLAYER_SIZE},hypothetical));
assert(Math.hypot(puddle.x-puddleApproach.x,puddle.y-puddleApproach.y)<90);
const point={x:puddle.x+puddle.w/2,y:puddleApproach.y};
assert(!hypothetical.some(s=>s.id!==puddle.id&&segmentIntersectsBox(puddleApproach,point,s)));

// Search each bird's independent cardinal path with its partner present, then
// replay through the actual sub-stepped movement/tether implementation.
const players=WATERWAY_LAYOUT_START.map(p=>({...p,...PLAYER_SIZE}));
const stats={maxDX:0,maxDY:0,steps:0};
function moveOne(i,goal,solids=hypothetical){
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
moveOne(0,[4020,3740]);moveOne(1,[4220,3600]); // simultaneous intake + diversion positions
moveOne(1,[4400,3520]);moveOne(0,[4520,3520]); // basin
moveOne(1,[4720,3540]);moveOne(0,[4600,3540]); // distinct gate positions
moveOne(0,[3960,3780]);moveOne(0,[4600,3540]); // preserve Puddle access
// Paired return via eastern loop, using nearby valid approach points.
for(const [a,b] of [
 [[4780,3460],[4740,3500]],
 [[4880,3320],[4840,3360]],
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
console.log('Route replay:',JSON.stringify(stats));

// Preview saves must not write either slot, including implicit pagehide writes.
const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
const state=new GameState();saveLocal(state,storage);data.set(DEV_SAVE,'existing developer save');
const before=JSON.stringify([...data]);const dest=TEST_DESTINATIONS.find(v=>v[2]===WATERWAY_LAYOUT_ENTRY);
assert(dest);const session=startSession(state,'developer',{storage,destination:dest});
assert.equal(session.scene,'woodland');assert.equal(session.entry,WATERWAY_LAYOUT_ENTRY);assert.equal(saveRouting.enabled,false);
saveLocal(state);assert.equal(JSON.stringify([...data]),before);
console.log('PASS E4.2: hypothetical footprints, separate stations, Puddle sightline, paired hut route, preview-only registration and write isolation.');
