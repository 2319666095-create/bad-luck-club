// E4.4.2C: registered local terrain overlay and independent visual-only states.
import {waterwayBasinFilled,waterwayGateOpened} from '../state/QuestSystem.js?v=e53-1';
export const WATERWAY_PREVIEW_ENTRIES=Object.freeze({developerWaterwayInitial:'initial',developerWaterwayFilled:'filled',developerWaterwayRestored:'restored'});
export const WATERWAY_PREVIEW_START=Object.freeze([{x:4380,y:3560},{x:4460,y:3560}]);
export const isWaterwayVisualEntry=entry=>Object.hasOwn(WATERWAY_PREVIEW_ENTRIES,entry);
export const waterwayVisualState=(mode,entry,state)=>mode==='developer'&&isWaterwayVisualEntry(entry)?WATERWAY_PREVIEW_ENTRIES[entry]:state&&waterwayGateOpened(state)?'restored':state&&waterwayBasinFilled(state)?'filled':'initial';
export const WATERWAY_PUDDLE=Object.freeze({x:4020,y:3780});
export const WATERWAY_MECHANISMS=Object.freeze([
 {id:'e44-intake',x:4040,y:3688,w:154,h:70,approaches:[{x:4100,y:3760}],radius:115},
 {id:'e44-diversion',x:4184,y:3550,w:46,h:30,approaches:[{x:4260,y:3520}],radius:95},
 {id:'e44-basin',x:4520,y:3474,w:168,h:86,approaches:[{x:4520,y:3560}],radius:115},
 {id:'e44-gate',x:4700,y:3470,w:128,h:60,approaches:[{x:4640,y:3540},{x:4760,y:3520}],radius:125},
 {id:'e44-wetland',x:4858,y:3270,w:236,h:130,approaches:[],radius:0}
]);
export const WATERWAY_BRIDGE=Object.freeze({x:4340,y:3550,opening:{left:4235,right:4450,top:3475,bottom:3630}});
// Ground-plane silhouettes traced against integrated_initial, world origin (3664,3092).
// The bridge crossing interrupts ONLY the covered channel segment, not a rectangular clearing.
const WATERWAY_FOOTPRINTS={
 'intake':[[3935,3670],[3950,3634],[4030,3628],[4104,3618],[4120,3650],[4111,3706],[4060,3730],[3970,3732]],
 'diversion':[[4155,3528],[4202,3526],[4221,3548],[4210,3565],[4156,3565]],
 'basin':[[4424,3456],[4440,3426],[4480,3414],[4556,3412],[4603,3428],[4623,3454],[4616,3490],[4588,3510],[4520,3521],[4465,3509],[4424,3487]],
 'gate':[[4622,3445],[4648,3438],[4766,3438],[4780,3450],[4775,3493],[4620,3497]],
 'channel-west':[[4095,3650],[4125,3618],[4160,3594],[4204,3578],[4241,3568],[4265,3576],[4268,3600],[4222,3616],[4189,3638],[4148,3663],[4112,3690]],
 'channel-east':[[4412,3521],[4435,3490],[4451,3470],[4475,3478],[4481,3500],[4454,3518],[4432,3543]],
 'basin-gate':[[4595,3464],[4628,3481],[4660,3486],[4728,3484],[4760,3465],[4780,3450],[4790,3464],[4775,3492],[4735,3504],[4650,3504],[4610,3489]],
 'channel-north':[[4760,3452],[4780,3415],[4812,3387],[4840,3360],[4865,3324],[4887,3327],[4890,3347],[4862,3381],[4835,3407],[4805,3435],[4780,3473]],
 'wetland':[[4750,3235],[4768,3206],[4810,3188],[4875,3200],[4927,3198],[4965,3235],[4950,3272],[4919,3300],[4882,3335],[4830,3335],[4790,3305],[4760,3280]]
};
// Rasterize each local silhouette into short horizontal strips. Collision is a
// 30x27 bird body, not the much larger painted sprite. Keep the original path
// and terrain walls, and do not block the open bridge deck.
function footprintStrips(id,points){
 const min=Math.floor(Math.min(...points.map(p=>p[1]))),max=Math.ceil(Math.max(...points.map(p=>p[1]))),out=[];
 for(let top=min;top<max;top+=8){const h=Math.min(8,max-top),y=top+h/2,edges=[];
  for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length];if((a[1]<=y&&b[1]>y)||(b[1]<=y&&a[1]>y))edges.push(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]));}
  edges.sort((a,b)=>a-b);for(let i=0;i+1<edges.length;i+=2){const l=edges[i],r=edges[i+1];if(r>l)out.push({id:`e44-${id}-${top}-${i}`,x:(l+r)/2,y,w:r-l,h});}}
 return out;
}
export function waterwaySolids(){
 const out=Object.entries(WATERWAY_FOOTPRINTS).flatMap(([id,points])=>footprintStrips(id,points));
 out.push({id:'e44-bridge-rail-ne',x:4376,y:3515,w:28,h:21},{id:'e44-bridge-rail-sw',x:4260,y:3560,w:28,h:22});
 return out;
}
// One small corner of the legacy coarse forest wall crosses the newly painted
// gate-side path. Cut just the visible path shoulder, never objects or other walls.
const GATE_PATH={left:4800,right:4860,top:3520,bottom:3560};
function openGatePath(s){
 if(s.id||s.h!==80)return [s];const l=s.x-s.w/2,r=s.x+s.w/2,t=s.y-s.h/2,b=s.y+s.h/2;
 const x=Math.max(l,GATE_PATH.left),X=Math.min(r,GATE_PATH.right),y=Math.max(t,GATE_PATH.top),Y=Math.min(b,GATE_PATH.bottom);
 if(x>=X||y>=Y)return [s];const rect=(a,c,d,e)=>({x:(a+d)/2,y:(c+e)/2,w:d-a,h:e-c});
 return [[l,t,r,y],[l,Y,r,b],[l,y,x,Y],[X,y,r,Y]].filter(([a,c,d,e])=>a<d&&c<e).map(v=>rect(...v));
}
export function addWaterwayGeometry(geometry){return {...geometry,solids:[...geometry.solids.filter(s=>!s.id?.startsWith('e44-')).flatMap(openGatePath),...waterwaySolids()]};}
// Verify the exact array supplied to movePlayers, not a reconstructed test map.
const signature=s=>`${s.id}:${s.x}:${s.y}:${s.w}:${s.h}`;
const expectedWaterway=new Set(waterwaySolids().map(signature));
export function verifyWaterwayMovement(solids){
 const actual=solids.filter(s=>s.id?.startsWith('e44-')).map(signature);
 if(actual.length!==expectedWaterway.size||new Set(actual).size!==expectedWaterway.size||actual.some(s=>!expectedWaterway.has(s)))throw new Error('E4.4.2D: active movement collision layout missing, duplicated or stale');
 return actual.length;
}
export function drawWaterwayCollisionDiagnostic(scene,solids){
 if(!new URLSearchParams(globalThis.location?.search??'').has('waterwayCollision'))return;
 const g=scene.waterwayCollisionGraphics??=scene.add.graphics().setDepth(8900);g.clear();
 for(const s of solids.filter(v=>v.id?.startsWith('e44-'))){g.fillStyle(0xf04848,.22).fillRect(s.x-s.w/2,s.y-s.h/2,s.w,s.h);g.lineStyle(1,0xf04848,.65).strokeRect(s.x-s.w/2,s.y-s.h/2,s.w,s.h);}
 for(const p of scene.players)g.lineStyle(2,0x48e4ef,1).strokeRect(p.x-p.w/2,p.y-p.h/2,p.w,p.h);
}
export const WATERWAY_ASSETS=Object.freeze({
 integrated_initial:{x:3664,y:3092,w:1438,h:736},intake_water:{x:3885,y:3649,w:250,h:105},upstream_water:{x:4096,y:3563,w:152,h:125},bridge_water:{x:4239,y:3560,w:69,h:47},bridge_tail_water:{x:4411,y:3512,w:42,h:37},basin_water:{x:4445,y:3423,w:163,h:67},downstream_water:{x:4764,y:3334,w:129,h:108},wetland_restored:{x:4681,y:3122,w:381,h:255},basin_inlet:{x:4420,y:3464,w:48,h:70},basin_to_gate:{x:4594,y:3412,w:208,h:87},gate_opening:{x:4654,y:3469,w:97,h:24},bridge_foreground_rail:{x:4236,y:3511,w:156,h:102}
});
const key=name=>'e442-'+name;
export function preloadWaterway(scene){if(scene.def?.id!=='woodland')return;for(const name of Object.keys(WATERWAY_ASSETS))if(!scene.textures.exists(key(name)))scene.load.image(key(name),'/bad-luck-club/assets/environments/waterway-integrated/'+name+'.webp');}
export function waterwayLayers(state){return ['integrated_initial',...(state==='initial'?[]:['basin_water']),...(state==='restored'?['intake_water','upstream_water','bridge_water','bridge_tail_water','basin_inlet','basin_to_gate','gate_opening','downstream_water','wetland_restored']:[]),'bridge_foreground_rail'];}
export function drawWaterway(scene,state='initial'){
 return waterwayLayers(state).map((name,i)=>{const a=WATERWAY_ASSETS[name],rail=name==='bridge_foreground_rail';const v=scene.add.image(a.x,a.y,key(name)).setOrigin(0,0).setDisplaySize(a.w,a.h).setDepth(rail?3590:-850+i*.01);scene.renderLayers.track(rail?'E4.4.2C / foreground bridge rail':name==='integrated_initial'?'E4.4.2C / fixed environment':'E4.4.2C / local state',v);return v;});
}

export function createBasinFillingVisuals(scene,initialState){
 const layer=(name,depth)=>{const a=WATERWAY_ASSETS[name],v=scene.add.image(a.x,a.y,key(name)).setOrigin(0,0).setDisplaySize(a.w,a.h).setDepth(depth).setVisible(false);scene.renderLayers.track('E5.2 / basin cooperation',v);return v;};
 const basin=initialState==='initial'?layer('basin_water',-849.99):null;
 const upstream=['intake_water','upstream_water','bridge_water','bridge_tail_water','basin_inlet'].map((n,i)=>layer(n,-849.98+i*.01));
 const downstream=['basin_to_gate','gate_opening','downstream_water','wetland_restored'].map((n,i)=>layer(n,-849.93+i*.01));
 return {update(active,filled,restored=false){for(const v of upstream)v.setVisible(restored||(active&&!filled));for(const v of downstream)v.setVisible(restored);basin?.setVisible(filled);}};
}
