// W1.2D: render-only, isolated developer destinations. No quest or save logic.
export const MOSS_PREVIEW_DESTINATIONS=[
 ['Moss W1.2D — A: Empty','moss-attic','developerMossA'],
 ['Moss W1.2D — B: Left heavy','moss-attic','developerMossB'],
 ['Moss W1.2D — C: Right heavy','moss-attic','developerMossC'],
 ['Moss W1.2D — D: Balanced 8/8','moss-attic','developerMossD'],
 ['Moss W1.2D — Attic background candidate','moss-attic','developerMossAtticBackground'],
 ['Moss W1.2D — Attic top-down alternate','moss-attic','developerMossAtticAlternate'],
 ['Moss W1.2D — Basement archive','moss-basement','developerMossArchive'],
 ['Moss W1.2D — Basement background candidate','moss-basement','developerMossBasementBackground']
];
export const isMossPreviewEntry=entry=>MOSS_PREVIEW_DESTINATIONS.some(d=>d[2]===entry);
export const WEIGHTS=[{value:2,x:530,w:30,h:32},{value:3,x:610,w:34,h:36},{value:5,x:690,w:38,h:42},{value:6,x:770,w:42,h:46}];
export const STATES={A:{left:[],right:[],angle:0},B:{left:[6],right:[2],angle:-.16},C:{left:[2],right:[6],angle:.16},D:{left:[2,6],right:[3,5],angle:0,released:true}};
export const ANCHORS={base:{x:700,y:350},beam:{x:700,y:205},stabilizer:{x:500,y:420},linkage:{x:500,y:245},maps:{x:350,y:320},left:{x:600,y:400},right:{x:800,y:400},rain:{x:700,y:400,radius:60},pass:{x:600,y:455},records:{x:440,y:250},rules:{x:700,y:245}};
const background={developerMossAtticBackground:'attic_approved_style',developerMossAtticAlternate:'attic_topdown_layout_alternate',developerMossBasementBackground:'basement_approved_style'};
export const previewState=entry=>STATES[entry?.slice(-1)]??STATES.A;
export function previewDef(def,entry){
 if(!isMossPreviewEntry(entry)||!['moss-attic','moss-basement'].includes(def.id))return def;
 const attic=def.id==='moss-attic';
 return {...def,mossArtPreview:true,mossPreviewEntry:entry,mossCandidate:background[entry],entries:{...def.entries,[entry]:def.entries[attic?'lift':'hatch']},
  props:attic?[...def.props.map(p=>p.id==='old-maps'?{...p,mossPreviewNoPaper:true}:p),{id:'moss-preview-weight-table',kind:'desk',x:650,y:535,w:306,h:40,mossPreviewNoPaper:true},{id:'moss-preview-stabilizer',kind:'gear',x:500,y:409,w:48,h:22}]:def.props.map(p=>p.id==='trial-record'?{...p,mossPreviewNoPaper:true}:p)};
}
const atticFiles=['balance_base','balance_beam','balance_pan_left','balance_pan_right','stabilizer_bar','linkage_locked','linkage_released','old_maps',...WEIGHTS.map(w=>'weight_'+w.value)];
const basementFiles=['old_trial_pass','old_records','survival_rules'];
export function preloadAtticSprites(scene){
 for(const name of atticFiles){const key='moss_'+name;if(!scene.textures.exists(key))scene.load.image(key,new URL('../../'+key+'.png',import.meta.url).href);}
}
export function preloadMossPreview(scene){
 if(!scene.def.mossArtPreview)return;
 for(const name of scene.def.id==='moss-attic'?atticFiles:basementFiles){
  const key='moss_'+name;if(!scene.textures.exists(key))scene.load.image(key,new URL('../../'+key+'.png',import.meta.url).href);
 }
 const bg=scene.def.mossCandidate;if(bg&&!scene.textures.exists(bg))scene.load.image(bg,new URL('../../'+bg+'.webp',import.meta.url).href);
}
export function beamPoint(localX,localY,angle){
 const {x,y}=ANCHORS.beam;return {x:x+localX*Math.cos(angle)-localY*Math.sin(angle),y:y+localX*Math.sin(angle)+localY*Math.cos(angle)};
}
const metrics=new Map();
function measured(scene,key){
 if(metrics.has(key))return metrics.get(key);
 if(!scene.textures.exists(key))throw Error('Missing approved art '+key);
 const image=scene.textures.get(key).getSourceImage(),w=image.width,h=image.height,canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0);const p=ctx.getImageData(0,0,w,h).data;
 let l=w,t=h,r=-1,b=-1,transparent=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=p[(y*w+x)*4+3];if(a===0)transparent++;if(a>=32){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);}}
 if(!transparent||r<l)throw Error('Invalid transparency '+key);
 const result={w,h,l,t,r,b,vw:r-l+1,vh:b-t+1};metrics.set(key,result);return result;
}
function sprite(scene,name,p,fit,anchor='center',depth=p.y,rotation=0,pivot){
 const key='moss_'+name,m=measured(scene,key),scale=Math.min(fit.w/m.vw,fit.h/m.vh);
 const origin=pivot??{x:(m.l+m.r)/2,y:anchor==='foot'?m.b:anchor==='top'?m.t:(m.t+m.b)/2};
 const art=scene.add.image(p.x,p.y,key).setOrigin(origin.x/m.w,origin.y/m.h).setScale(scale).setRotation(rotation).setDepth(depth);
 scene.renderLayers.track(scene.def.id==='moss-attic'&&!scene.def.mossArtPreview?'Moss Attic / independent mechanism':'Moss W1.2D / approved sprites',art);return {art,m,scale,origin};
}
export function drawMossPreview(scene){
 const d=scene.def;if(!d.mossArtPreview)return;
 if(d.id==='moss-basement'){
  sprite(scene,'old_trial_pass',{x:ANCHORS.pass.x,y:435},{w:76,h:64},'center',525);
  sprite(scene,'old_records',ANCHORS.records,{w:100,h:80},'center',281);
  sprite(scene,'survival_rules',ANCHORS.rules,{w:100,h:130},'center',245);
  return;
 }
 drawMossBalance(scene,previewState(d.mossPreviewEntry));
}
export function drawMossBalance(scene,s=STATES.A,{maps=true,storedDepth=556}={}){
 sprite(scene,'balance_base',ANCHORS.base,{w:260,h:145},'foot',350);
 const beam=sprite(scene,'balance_beam',ANCHORS.beam,{w:236,h:Infinity},'center',351,s.angle,{x:384,y:128});
 // The independent rings are visibly at x132 and x635, y137 in the approved 768x256 texture.
 // Rotate those local offsets, never the pan itself.
 const placed=new Set();
 for(const [side,px] of [['left',132],['right',635]]){
  const p=beamPoint((px-beam.origin.x)*beam.scale,(137-beam.origin.y)*beam.scale,s.angle);
  const pan=sprite(scene,'balance_pan_'+side,p,{w:76,h:100},'top',352,0,{x:188,y:104});
  // The actual bowl interior starts near source y350; weights rest against the inner rim.
  const bowlY=p.y+(382-pan.origin.y)*pan.scale;
  s[side].forEach((value,i)=>{
   const weight=WEIGHTS.find(w=>w.value===value);placed.add(value);
   sprite(scene,'weight_'+value,{x:p.x+(s[side].length===2?(i===0?-15:15):0),y:bowlY},{w:weight.w,h:weight.h},'foot',353+i);
  });
 }
 sprite(scene,'stabilizer_bar',ANCHORS.stabilizer,{w:68,h:90},'foot',420);
 sprite(scene,s.released?'linkage_released':'linkage_locked',ANCHORS.linkage,{w:82,h:100},'center',246);
 if(maps)sprite(scene,'old_maps',{x:ANCHORS.maps.x,y:275},{w:100,h:48},'center',360);
 for(const w of WEIGHTS)if(!placed.has(w.value))sprite(scene,'weight_'+w.value,{x:w.x,y:490},{w:w.w,h:w.h},'foot',storedDepth);
}
