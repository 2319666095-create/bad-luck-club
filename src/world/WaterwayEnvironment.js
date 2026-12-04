// E4.4.2C: registered local terrain overlay and independent visual-only states.
export const WATERWAY_PREVIEW_ENTRIES=Object.freeze({developerWaterwayInitial:'initial',developerWaterwayFilled:'filled',developerWaterwayRestored:'restored'});
export const WATERWAY_PREVIEW_START=Object.freeze([{x:4380,y:3560},{x:4460,y:3560}]);
export const isWaterwayVisualEntry=entry=>Object.hasOwn(WATERWAY_PREVIEW_ENTRIES,entry);
export const waterwayVisualState=(mode,entry)=>mode==='developer'&&isWaterwayVisualEntry(entry)?WATERWAY_PREVIEW_ENTRIES[entry]:'initial';
export const WATERWAY_PUDDLE=Object.freeze({x:4020,y:3780});
export const WATERWAY_MECHANISMS=Object.freeze([
 {id:'e44-intake',x:4040,y:3688,w:154,h:70,approaches:[{x:4100,y:3760}],radius:115},
 {id:'e44-diversion',x:4184,y:3550,w:46,h:30,approaches:[{x:4260,y:3540}],radius:95},
 {id:'e44-basin',x:4520,y:3474,w:168,h:86,approaches:[{x:4520,y:3560}],radius:115},
 {id:'e44-gate',x:4700,y:3470,w:128,h:60,approaches:[{x:4640,y:3540},{x:4760,y:3520}],radius:125},
 {id:'e44-wetland',x:4858,y:3270,w:236,h:130,approaches:[],radius:0}
]);
export const WATERWAY_BRIDGE=Object.freeze({x:4340,y:3550,opening:{left:4235,right:4450,top:3475,bottom:3630}});
const CHANNEL_LINE=[[4110,3668],[4170,3632],[4225,3590],[4270,3570],[4430,3518],[4470,3490],[4600,3468],[4700,3475],[4760,3455],[4810,3400],[4850,3360],[4870,3320]];
export function waterwaySolids(){
 const out=WATERWAY_MECHANISMS.filter(m=>m.id!=='e44-wetland').map(({id,x,y,w,h})=>({id,x,y,w,h}));
 // The wetland is an irregular oval, not its full rectangular art bounds.
 out.push({id:'e44-wetland',x:4850,y:3260,w:210,h:80},{id:'e44-wetland-north',x:4840,y:3205,w:178,h:35},{id:'e44-wetland-south',x:4840,y:3315,w:124,h:40});
 const {opening:b}=WATERWAY_BRIDGE;
 for(let i=1;i<CHANNEL_LINE.length;i++){const a=CHANNEL_LINE[i-1],c=CHANNEL_LINE[i],n=Math.ceil(Math.hypot(c[0]-a[0],c[1]-a[1])/16);
  for(let j=0;j<=n;j++){const x=a[0]+(c[0]-a[0])*j/n,y=a[1]+(c[1]-a[1])*j/n;if(x>=b.left&&x<=b.right&&y>=b.top&&y<=b.bottom)continue;out.push({id:'e44-channel-'+i+'-'+j,x,y,w:28,h:28});}}
 out.push({id:'e44-bridge-rail-ne',x:4376,y:3515,w:28,h:21},{id:'e44-bridge-rail-sw',x:4300,y:3520,w:28,h:22});
 return out;
}
export function addWaterwayGeometry(geometry){return {...geometry,solids:[...geometry.solids,...waterwaySolids()]};}
export const WATERWAY_ASSETS=Object.freeze({
 integrated_initial:{x:3664,y:3092,w:1438,h:736},intake_water:{x:3885,y:3649,w:250,h:105},upstream_water:{x:4096,y:3563,w:152,h:125},bridge_water:{x:4239,y:3560,w:69,h:47},bridge_tail_water:{x:4411,y:3512,w:42,h:37},basin_water:{x:4445,y:3423,w:163,h:67},downstream_water:{x:4764,y:3334,w:129,h:108},wetland_restored:{x:4681,y:3122,w:381,h:255},basin_inlet:{x:4420,y:3464,w:48,h:70},basin_to_gate:{x:4594,y:3412,w:208,h:87},gate_opening:{x:4654,y:3469,w:97,h:24},bridge_foreground_rail:{x:4236,y:3511,w:156,h:102}
});
const key=name=>'e442-'+name;
export function preloadWaterway(scene){if(scene.def?.id!=='woodland')return;for(const name of Object.keys(WATERWAY_ASSETS))if(!scene.textures.exists(key(name)))scene.load.image(key(name),'/bad-luck-club/assets/environments/waterway-integrated/'+name+'.webp');}
export function waterwayLayers(state){return ['integrated_initial',...(state==='initial'?[]:['basin_water']),...(state==='restored'?['intake_water','upstream_water','bridge_water','bridge_tail_water','basin_inlet','basin_to_gate','gate_opening','downstream_water','wetland_restored']:[]),'bridge_foreground_rail'];}
export function drawWaterway(scene,state='initial'){
 return waterwayLayers(state).map((name,i)=>{const a=WATERWAY_ASSETS[name],rail=name==='bridge_foreground_rail';const v=scene.add.image(a.x,a.y,key(name)).setOrigin(0,0).setDisplaySize(a.w,a.h).setDepth(rail?3590:-850+i*.01);scene.renderLayers.track(rail?'E4.4.2C / foreground bridge rail':name==='integrated_initial'?'E4.4.2C / fixed environment':'E4.4.2C / local state',v);return v;});
}
