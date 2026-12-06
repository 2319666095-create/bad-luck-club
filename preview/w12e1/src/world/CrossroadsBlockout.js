// Provisional local ground only. Navigation and object placement stay in V1 data.
export const CROSSROADS_BOUNDS = {x:2080,y:2050,right:3630,bottom:3760};
export function drawCrossroadsBlockout(scene) {
 const b=CROSSROADS_BOUNDS;
 const grass=scene.add.graphics().setDepth(-10000);
 const roads=scene.add.graphics().setDepth(-9999);
 const footprint=scene.make.graphics({add:false});
 grass.fillStyle(0x78835a);
 footprint.fillStyle(0xffffff);
 for(let cy=Math.floor(b.y/80);cy<Math.ceil(b.bottom/80);cy++){
  let start=null;
  for(let cx=Math.floor(b.x/80);cx<=Math.ceil(b.right/80);cx++){
   const included=cx<Math.ceil(b.right/80)&&scene.geometry.cells.has(cx+','+cy);
   if(included&&start===null)start=cx;
   if(!included&&start!==null){
    const x=Math.max(b.x,start*80),y=Math.max(b.y,cy*80);
    const right=Math.min(b.right,cx*80),bottom=Math.min(b.bottom,(cy+1)*80);
    grass.fillRect(x,y,right-x,Math.min(bottom+1,b.bottom)-y);
    footprint.fillRect(x,y,right-x,bottom-y);
    start=null;
   }
  }
 }
 roads.setMask(footprint.createGeometryMask());
 roads.fillStyle(0xb49364);
 roads.fillEllipse(2840,3035,650,430);
 const routes=[
  [[2840,3035],[2600,3200],[2400,3440],[2080,3500]],
  [[2840,3035],[3200,2850],[3360,2520],[3630,2560]],
  [[2840,3035],[3000,2900],[3000,2680],[3000,2050]],
  [[2840,3035],[2800,3240],[2800,3520],[2800,3760]]
 ];
 roads.lineStyle(132,0xb49364,1);
 for(const points of routes){
  roads.beginPath();roads.moveTo(...points[0]);
  for(const point of points.slice(1))roads.lineTo(...point);
  roads.strokePath();
  for(const [x,y] of points)roads.fillCircle(x,y,66);
 }
 scene.renderLayers.track('Crossroads / provisional grass',grass);
 scene.renderLayers.track('Crossroads / connected roads',roads);
 scene.events.once('shutdown',()=>{roads.clearMask(true);footprint.destroy();});
}
