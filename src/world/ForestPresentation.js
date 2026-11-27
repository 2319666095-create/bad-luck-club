import {outsideMossFloor} from './MossGroundPass.js';
import {captureLayer} from './RenderLayers.js';
import {drawContinuousTrail} from './MossTerrainBenchmark.js';
import {drawOrganicFloor} from './ForestTerrain.js';
import {forestAsset} from '../art/ArtAssets.js';
import { TILE } from './maps.js';
// Render-only decoration. Navigation and collision remain authored by buildGeometry.
export const groundDepth=o=>o.y+(o.h??0)/2;
export const noise=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n);};
export function boundaryPlants(def,geometry){
 const plants=[];
 for(let y=0;y<def.rows;y++)for(let x=0;x<def.cols;x++){
  if(geometry.cells.has(`${x},${y}`))continue;
  if(![[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>geometry.cells.has(`${x+dx},${y+dy}`)))continue;
  plants.push({x:(x+.3+noise(x,y)*.4)*TILE,y:(y+.3+noise(y,x)*.4)*TILE,w:55,h:30,tree:noise(x+7,y)>(def.id==='woodland'?.87:.68)&&!(def.portals??[]).some(p=>Math.hypot((x+.5)*TILE-p.x,(y+.5)*TILE-p.y)<250)});
 }
 return plants;
}
export function occlusionAlpha(o,players){
 return players.some(p=>groundDepth(p)<groundDepth(o)&&p.y>o.y-(o.visualHeight??175)&&Math.abs(p.x-o.x)<(o.w??80)/2+(o.occlusionPadding??55))?.48:1;
}
export function shadow(scene,x,y,w,h){const g=scene.add.graphics().setDepth(-600);g.fillStyle(0x172a22,.19);g.fillEllipse(x+12,y+5,w,h);return g;}
export function tree(scene,o){
 const {x,y}=o,scale=Math.max(.8,Math.min(1.35,(o.w??48)/48));
 if(!o.noShadow)shadow(scene,x,y,110*scale,36*scale);
 const frame=['crooked','tall','branching','sapling'][Math.floor(noise(x,y)*4)],height=(frame==='sapling'?225:310)*scale,width=(frame==='tall'?210:290)*scale;
 const art=forestAsset(scene,frame,x,groundDepth(o),width,height,groundDepth(o));if(art)return {g:art,o:{...o,w:width,visualHeight:height}};
 const g=scene.add.graphics().setDepth(groundDepth(o));
 // The trunk meets the same ground plane as the birds. Crown grows upward.
 g.fillStyle(0x5f4833);g.fillPoints([{x:x-14,y},{x:x-9,y:y-110*scale},{x:x+10,y:y-110*scale},{x:x+17,y}],true);
 g.lineStyle(6,0x8b6946);g.lineBetween(x-3,y-8,x-4,y-108*scale);
 g.lineStyle(5,0x584331);g.lineBetween(x,y-3,x-27,y+6);g.lineBetween(x+6,y-4,x+30,y+8);
 for(const [dx,dy,w,h,c] of [[0,-116,150,94,0x294c3b],[-35,-145,105,78,0x3e6547],[36,-144,108,76,0x365d43],[0,-173,105,69,0x547951],[-24,-184,58,30,0x78925c]]){
  g.fillStyle(c);g.fillEllipse(x+dx*scale,y+dy*scale,w*scale,h*scale);
 }
 return {g,o:{...o,w:120*scale}};
}
export function bush(scene,o){
 const art=forestAsset(scene,'shrub',o.x,groundDepth(o),115,72,groundDepth(o));if(art)return {g:art,o:{...o,w:115,visualHeight:72}};
 const g=scene.add.graphics().setDepth(groundDepth(o));
 for(const [dx,dy,w,h,c] of [[0,0,74,24,0x253f32],[-19,-13,42,35,0x3c5d3c],[17,-16,52,40,0x4d6e43],[0,-26,40,27,0x6b8651]]){g.fillStyle(c);g.fillEllipse(o.x+dx,o.y+dy,w,h);}
 return {g,o:{...o,w:70}};
}
export function drawForestGround(scene,def,geometry){
 const outside=outsideMossFloor(scene,geometry);
 const g=outside(scene.add.graphics().setDepth(-10000));
 g.fillStyle(0x425b40);g.fillRect(0,0,geometry.width,geometry.height);
 // Continuous grass underlay; no cell strokes. Variations overlap cell seams.
 if(def.clearings?.length)drawOrganicFloor(g,def);else g.fillStyle(0x687b50);for(const cell of def.clearings?.length?[]:geometry.cells){const [x,y]=cell.split(',').map(Number);g.fillRect(x*TILE,y*TILE,TILE,TILE);}
 // The shared exterior mask reserves the Moss benchmark for its authored Tiled paths.
 const paths=def.visualPaths??def.paths.map(([x1,y1,x2,y2])=>[[x1*TILE,y1*TILE],[x2*TILE,y2*TILE]]);
 captureLayer(scene,'ForestPresentation / paths',()=>{
  const pathInk=outside(scene.add.graphics().setDepth(-9998));
  for(const points of paths)drawContinuousTrail(pathInk,points.map(([x,y])=>({x,y})),geometry,78);
 });
 // Pebbles and leaf litter are ground-level and never add collision.
 captureLayer(scene,'ForestPresentation / ground detail',()=>{const g=outside(scene.add.graphics().setDepth(-9997));
 for(const cell of geometry.cells){const [x,y]=cell.split(',').map(Number);if(noise(x+40,y)>.7){g.fillStyle(0xc5b38b,.65);g.fillEllipse((x+.3)*TILE,(y+.7)*TILE,8,4);g.fillStyle(0x455c3b,.6);g.fillEllipse((x+.65)*TILE,(y+.25)*TILE,11,5);}}
 });
}
