import {TILE} from './maps.js';
// Same authored clearings/trails as navigation; continuous ground instead of visible cells.
export function drawOrganicFloor(g,def){
 const colors=[0x63784f,0x6b7d54,0x61764f];
 for(const [i,[cx,cy,rx,ry]] of (def.clearings??[]).entries()){
  const points=Array.from({length:28},(_,k)=>{const a=k*Math.PI/14,r=1+.025*Math.sin(k*2.3+i);return {x:cx*TILE+Math.cos(a)*rx*TILE*r,y:cy*TILE+Math.sin(a)*ry*TILE*r};});
  g.fillStyle(colors[i%3]);g.fillPoints(points,true);
 }
 for(const trail of def.trails??[])for(let i=1;i<trail.points.length;i++){
  const a=trail.points[i-1],b=trail.points[i],steps=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*3);
  g.fillStyle(0x687b50);for(let j=0;j<=steps;j++){const t=j/steps;g.fillEllipse((a[0]+(b[0]-a[0])*t)*TILE,(a[1]+(b[1]-a[1])*t)*TILE,trail.width*TILE,trail.width*TILE);}
 }
}
