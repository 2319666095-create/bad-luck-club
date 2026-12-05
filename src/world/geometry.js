import { TILE } from './maps.js';
import {layoutGeometry} from './MossLayout.js';
import {addWaterwayGeometry} from './WaterwayEnvironment.js?v=e442d-1';
// All live scenes use this constructor after the Tiled collision layer is loaded.
export function buildRuntimeGeometry(def,map,markerPreview=false){
 const base=layoutGeometry(buildGeometry(def),map);
 return def.id==='woodland'&&!markerPreview?addWaterwayGeometry(base):base;
}
export function buildGeometry(def) {
 const cells = new Set();
 const addRect = (x,y,w,h) => {for(let row=Math.floor(y);row<Math.ceil(y+h);row++)for(let col=Math.floor(x);col<Math.ceil(x+w);col++)if(col>0&&row>0&&col<def.cols-1&&row<def.rows-1)cells.add(`${col},${row}`);};
 for(const room of def.rooms)addRect(...room);
 for(const [x1,y1,x2,y2,width] of def.paths){
  const half=width/2;
  addRect(Math.min(x1,x2)-half,Math.min(y1,y2)-half,Math.abs(x2-x1)+width,Math.abs(y2-y1)+width);
 }
 // Organic maps opt into ellipse clearings and sampled curved trail corridors.
 const ellipse=(cx,cy,rx,ry)=>{for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++)if(x>0&&y>0&&x<def.cols-1&&y<def.rows-1&&((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2<=1)cells.add(`${x},${y}`);};
 for(const [x,y,rx,ry] of def.clearings??[])ellipse(x,y,rx,ry);
 for(const trail of def.trails??[])for(let i=1;i<trail.points.length;i++){
  const a=trail.points[i-1],b=trail.points[i],steps=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*4);
  for(let j=0;j<=steps;j++){const t=j/steps;ellipse(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,trail.width/2,trail.width/2);}
 }
 const walls=[];
 for(let y=0;y<def.rows;y++){
  let start=-1;
  for(let x=0;x<=def.cols;x++){
   const blocked=x<def.cols&&!cells.has(`${x},${y}`);
   if(blocked&&start<0)start=x;
   if(!blocked&&start>=0){walls.push({x:(start+x)*TILE/2,y:(y+.5)*TILE,w:(x-start)*TILE,h:TILE});start=-1;}
  }
 }
 if(def.floorBounds){
  const {left,right,top,bottom}=def.floorBounds,w=def.cols*TILE,h=def.worldHeight??def.rows*TILE;
  walls.splice(0,walls.length,{x:w/2,y:top/2,w,h:top},{x:w/2,y:(bottom+h)/2,w,h:h-bottom},{x:left/2,y:(top+bottom)/2,w:left,h:bottom-top},{x:(right+w)/2,y:(top+bottom)/2,w:w-right,h:bottom-top});
 }
 return {cells,walls,width:def.cols*TILE,height:def.worldHeight??def.rows*TILE,solids:[...walls,...def.props.filter(p=>p.solid!==false).map(p=>({id:p.id,x:p.x,y:p.y,w:p.w,h:p.h})),...(def.objects??[]).filter(o=>o.solid).map(o=>({id:o.id,x:o.x,y:o.y,w:o.w,h:o.h}))]};
}
