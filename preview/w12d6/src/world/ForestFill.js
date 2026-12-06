import {inMossLayout} from './MossLayout.js';
import {noise,tree,bush} from './ForestPresentation.js';
import {TILE} from './maps.js';
// Deterministic visual-only dressing, outside the route/interaction footprint.
export function forestFill(def,geometry){
 if(def.id!=='woodland')return [];
 const result=[],clear=(x,y)=>!(def.portals??[]).some(p=>Math.abs(x-p.x)<p.w/2+130&&Math.abs(y-p.y)<p.h/2+160)&&!(def.objects??[]).some(p=>Math.hypot(x-p.x,y-p.y)<180);
 for(let cy=0;cy<def.rows;cy+=3)for(let cx=0;cx<def.cols;cx+=3){
  const x=(cx+.45+noise(cx+3,cy)*.8)*TILE,y=(cy+.5+noise(cy,cx+9)*.8)*TILE;
  if(geometry.cells.has(`${Math.floor(x/TILE)},${Math.floor(y/TILE)}`)||!clear(x,y))continue;
  const cluster=noise(Math.floor(cx/7),Math.floor(cy/7));
  result.push({x,y,w:26+noise(cx,cy)*16,h:26,tree:cluster>.52&&noise(cx+19,cy)>.52,noShadow:true});
  if(noise(cx+8,cy)>.4&&!geometry.cells.has(`${Math.floor((x+55)/TILE)},${Math.floor((y+48)/TILE)}`)&&clear(x+55,y+48))result.push({x:x+55,y:y+48,w:50,h:18,tree:false});
 }
 return result;
}
export function drawForestFill(scene,def,geometry){const shadow=scene.add.graphics().setDepth(-610);shadow.fillStyle(0x172a22,.13);return forestFill(def,geometry).filter(p=>!scene.mossLayout||!inMossLayout(p)).map(p=>{shadow.fillEllipse(p.x+8,p.y+5,p.tree?100:70,p.tree?30:20);const v=p.tree?tree(scene,p):bush(scene,p);if(!p.tree){const w=110+noise(p.x,p.y)*75;v.g.setDisplaySize?.(w,w*.53);v.g.setDepth(-700);v.o.w=w;}v.g.setTint?.(p.tree?0xc6cfb7:0x849b8c);return v;});}
