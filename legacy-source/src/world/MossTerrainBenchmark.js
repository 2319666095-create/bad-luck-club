// Shared continuous path brush. Removed superseded masked Moss mass experiment.
export function drawContinuousTrail(g,points,geometry,width=78){
 // Round overlapping sections remove rectangular segment ends. Exact route preserved.
 for(const [radius,color,alpha] of [[width*.75,0x7c885b,.45],[width*.6,0x969368,.65],[width*.5,0xb3a079,.96]]){
  g.fillStyle(color,alpha);
  for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/9));
   for(let j=0;j<=n;j++){const t=j/n,x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t;if(geometry&&!geometry.cells.has(`${Math.floor(x/80)},${Math.floor(y/80)}`))continue;g.fillEllipse(x,y,radius*2,radius*1.7);}
  }
 }
}
