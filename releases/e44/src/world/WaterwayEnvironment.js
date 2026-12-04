// E4.4: scenery and collision only. These states are not quest state.
export const WATERWAY_PREVIEW_ENTRIES=Object.freeze({developerWaterwayInitial:'initial',developerWaterwayFilled:'filled',developerWaterwayRestored:'restored'});
export const WATERWAY_PREVIEW_START=Object.freeze([{x:4380,y:3540},{x:4460,y:3540}]);
export const isWaterwayVisualEntry=entry=>Object.hasOwn(WATERWAY_PREVIEW_ENTRIES,entry);
export const waterwayVisualState=(mode,entry)=>mode==='developer'&&isWaterwayVisualEntry(entry)?WATERWAY_PREVIEW_ENTRIES[entry]:'initial';

// Fixed ground/contact anchors; visual paired canvases share identical dimensions.
export const WATERWAY_MECHANISMS=Object.freeze([
 {id:'e44-intake',x:4020,y:3690,w:105,h:49,displayW:152,displayH:95,keys:['water_intake_idle','water_intake_active'],approaches:[{x:4020,y:3760}],radius:90},
 {id:'e44-diversion',x:4200,y:3500,w:50,h:30,displayW:62,displayH:62,keys:['diversion_control_base'],approaches:[{x:4280,y:3520}],radius:90},
 {id:'e44-basin',x:4500,y:3430,w:112,h:62,displayW:128,displayH:87.25,keys:['stone_basin_empty','stone_basin_full'],approaches:[{x:4500,y:3520}],radius:100},
 {id:'e44-gate',x:4670,y:3430,w:118,h:44,displayW:146,displayH:94.67,keys:['water_gate_closed','water_gate_open'],approaches:[{x:4600,y:3520},{x:4720,y:3520}],radius:120},
 {id:'e44-wetland',x:4905,y:3235,w:165,h:86,displayW:195,displayH:125.36,keys:['wetland_dry','wetland_restored'],approaches:[],radius:0}
]);

// The diagonal artwork is registered to the stone bank, not rotated in screen space.
// Tile end overlaps deliberately conceal joins; the basin/gate occupy the ends.
export const WATERWAY_CHANNELS=Object.freeze([
 {x:4059,y:3661,type:'straight',w:118,h:85.22},
 {x:4141,y:3612,type:'straight',w:118,h:85.22},
 {x:4223,y:3563,type:'straight',w:118,h:85.22},
 {x:4305,y:3514,type:'straight',w:118,h:85.22},
 {x:4387,y:3465,type:'straight',w:118,h:85.22},
 {x:4457,y:3430,type:'straight',w:114,h:82.33},
 {x:4584,y:3432,type:'straight',w:122,h:88.11},
 {x:4670,y:3435,type:'straight',w:108,h:78},
 {x:4733,y:3410,type:'straight',w:118,h:85.22},
 {x:4812,y:3362,type:'straight',w:118,h:85.22},
 // Use the matching straight end here: the supplied waterfall outlet faces
 // downhill to the southwest (back toward the gate), not into this wetland.
 {x:4880,y:3310,type:'straight',w:118,h:85.22},
 {x:4905,y:3276,type:'straight',w:96,h:69.33},
]);
export const WATERWAY_BRIDGE=Object.freeze({x:4305,y:3514,w:164,h:119.54,flip:true,opening:{left:4240,right:4360,top:3455,bottom:3560}});

const CHANNEL_LINE=[[4055,3670],[4140,3615],[4225,3560],[4310,3505],[4395,3450],[4460,3430],[4560,3430],[4615,3430],[4725,3415],[4800,3370],[4875,3325],[4905,3270]];
export function waterwaySolids(){
 const solids=WATERWAY_MECHANISMS.map(({id,x,y,w,h})=>({id,x,y,w,h}));
 const {opening}=WATERWAY_BRIDGE;
 for(let i=1;i<CHANNEL_LINE.length;i++){
  const a=CHANNEL_LINE[i-1],b=CHANNEL_LINE[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/18);
  for(let j=0;j<=n;j++){const x=a[0]+(b[0]-a[0])*j/n,y=a[1]+(b[1]-a[1])*j/n;
   if(x>=opening.left&&x<=opening.right&&y>=opening.top&&y<=opening.bottom)continue;
   solids.push({id:'e44-channel-'+i+'-'+j,x,y,w:30,h:30});
  }
 }
 // A pair of short side rail blockers leave the bridge corridor open.
 solids.push({id:'e44-bridge-rail-nw',x:4264,y:3478,w:28,h:20},{id:'e44-bridge-rail-se',x:4346,y:3554,w:28,h:20});
 return solids;
}
export function addWaterwayGeometry(geometry){return {...geometry,solids:[...geometry.solids,...waterwaySolids()]};}

export const WATERWAY_ASSETS=Object.freeze([
 'water_intake_idle','water_intake_active','water_intake_wheel','water_splash','diversion_control_base','diversion_control_lever',
 'stone_basin_empty','stone_basin_full','stone_basin_water','water_gate_closed','water_gate_open','water_gate_panel','water_gate_lever',
 'waterway_bridge','waterway_bridge_deck','waterway_bridge_rail','channel_straight_dry','channel_straight_wet','channel_corner_dry','channel_corner_wet','channel_outlet_dry','channel_outlet_wet','wetland_dry','wetland_restored',
 'channel_straight_wet_structure','channel_straight_wet_surface','stone_basin_full_structure','stone_basin_full_surface','wetland_restored_structure','wetland_restored_surface'
]);
const key=name=>'e44-'+name;
export function preloadWaterway(scene){if(scene.def?.id!=='woodland')return;for(const name of WATERWAY_ASSETS)if(!scene.textures.exists(key(name)))scene.load.image(key(name),'/bad-luck-club/assets/environments/waterway/'+name+'.png');}
export function waterwayAssetFor(id,state){const m=WATERWAY_MECHANISMS.find(v=>v.id===id);if(!m)return null;if(id==='e44-basin')return m.keys[state==='initial'?0:1];if(id==='e44-diversion')return m.keys[0];return m.keys[state==='restored'?1:0];}
export function drawWaterway(scene,state='initial'){
 const views=[];
 const art=(name,x,y,w,h,depth,layer,originY=.5,flip=false)=>{
  const v=scene.add.image(x,y,key(name)).setOrigin(.5,originY).setDisplaySize(w,h).setDepth(depth);if(flip)v.setFlipX(true);scene.renderLayers.track(layer,v);views.push(v);return v;
 };
 for(const [i,c] of WATERWAY_CHANNELS.entries()){
  const depth=-540+i*.02;
  if(state==='restored'&&c.type==='straight'){
   art('channel_straight_wet_structure',c.x,c.y,c.w,c.h,depth,'E4.4 / stone channel');
   art('channel_straight_wet_surface',c.x,c.y,c.w,c.h,depth+.01,'E4.4 / water surfaces');
  }else art('channel_'+c.type+'_'+(state==='restored'?'wet':'dry'),c.x,c.y,c.w,c.h,depth,'E4.4 / stone channel');
 }
 const b=WATERWAY_BRIDGE;
 art('waterway_bridge_deck',b.x,b.y,b.w,b.h,-430,'E4.4 / bridge deck',.5,b.flip);
 art('waterway_bridge_rail',b.x,b.y,b.w,b.h,b.y+43,'E4.4 / foreground bridge rail',.5,b.flip);
 for(const m of WATERWAY_MECHANISMS){const bottom=m.y+m.h/2,frame=waterwayAssetFor(m.id,state);
  if(frame==='stone_basin_full'||frame==='wetland_restored'){
   art(frame+'_structure',m.x,bottom,m.displayW,m.displayH,bottom,'E4.4 / waterway mechanisms',1);
   art(frame+'_surface',m.x,bottom,m.displayW,m.displayH,bottom+.01,'E4.4 / water surfaces',1);
  }else art(frame,m.x,bottom,m.displayW,m.displayH,bottom,'E4.4 / waterway mechanisms',1);
 }
 if(state==='restored'){
  const v=art('water_splash',4029,3697,42,20,3716,'E4.4 / water flow effects',.5);v.setAlpha(.70);
  // State-based water imagery with restrained pulse, never rotate the painted wheel.
  scene.tweens?.add({targets:v,alpha:.95,duration:650,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});
 }
 return views;
}
