// E4.2 layout-only data. Never insert these footprints into production solids.
export const WATERWAY_LAYOUT_ENTRY='developerWaterwayLayout';
export const WATERWAY_LAYOUT_START=Object.freeze([{x:4280,y:3500},{x:4360,y:3500}]);
export const WATERWAY_LAYOUT=Object.freeze([
 Object.freeze({id:'water-intake',label:'1 · WATER INTAKE',x:4020,y:3690,w:72,h:40,radius:85,approaches:[{x:4020,y:3740}],labelX:3920,labelY:3650}),
 Object.freeze({id:'diversion-control',label:'2 · DIVERSION CONTROL',x:4150,y:3600,w:64,h:40,radius:90,approaches:[{x:4220,y:3600}],labelX:4150,labelY:3530}),
 Object.freeze({id:'stone-basin',label:'3 · STONE BASIN',x:4520,y:3450,w:96,h:64,radius:90,approaches:[{x:4520,y:3520}],labelX:4480,labelY:3350}),
 Object.freeze({id:'water-gate',label:'4 · COOPERATIVE GATE',x:4660,y:3460,w:104,h:44,radius:110,approaches:[{x:4600,y:3540},{x:4720,y:3540}],labelX:4770,labelY:3395})
]);
export function isWaterwayLayoutPreview(mode,sceneId,entry){return mode==='developer'&&sceneId==='woodland'&&entry===WATERWAY_LAYOUT_ENTRY;}
export function drawWaterwayLayoutPreview(scene){
 if(!scene.waterwayLayoutOnly)return [];
 const views=[],g=scene.add.graphics().setDepth(9700);
 for(const m of WATERWAY_LAYOUT){
  g.fillStyle(0xf5a64b,.22);g.fillRect(m.x-m.w/2,m.y-m.h/2,m.w,m.h);
  g.lineStyle(3,0xf5a64b,.95);g.strokeRect(m.x-m.w/2,m.y-m.h/2,m.w,m.h);
  g.lineStyle(2,0x60e4f1,.9);g.strokeCircle(m.x,m.y,m.radius);
  g.lineStyle(1,0xffe5aa,.8);g.lineBetween(m.x,m.y,m.labelX,m.labelY);
  for(const p of m.approaches){g.fillStyle(0xaff49b,.95);g.fillCircle(p.x,p.y,8);g.lineStyle(2,0x25452c);g.strokeCircle(p.x,p.y,8);}
  const label=scene.add.text(m.labelX,m.labelY,m.label+'\n'+m.x+', '+m.y+'  ·  '+m.w+' × '+m.h+'  ·  R '+m.radius,{fontFamily:'Arial, sans-serif',fontSize:'16px',color:'#fff5cf',backgroundColor:'#25392d',padding:{x:5,y:4},align:'center'}).setOrigin(.5).setDepth(9800);
  views.push(label);
 }
 views.push(g);
 for(const view of views)scene.renderLayers?.track('E4.2 / Waterway layout (developer only)',view);
 return views;
}
