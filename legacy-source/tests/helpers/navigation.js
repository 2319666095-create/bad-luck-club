import { PLAYER_SIZE, moveBody, canOccupy } from '../../src/systems/physics.js';
const bird=p=>({...p,...PLAYER_SIZE});
function route(start,end,solids,world,other=null){
 const step=40,origin=[Math.round(start.x/step)*step,Math.round(start.y/step)*step],queue=[origin],seen=new Set([origin.join(',')]);
 if(!canOccupy(bird({x:origin[0],y:origin[1]}),solids))return null;
 const parents=new Map();
 for(let head=0;head<queue.length;head++){
  const [x,y]=queue[head];if(Math.hypot(x-end.x,y-end.y)<34){const path=[{x,y}];let key=`${x},${y}`;while(parents.has(key)){const prior=parents.get(key);path.push({x:prior[0],y:prior[1]});key=prior.join(',');}return path.reverse();}
  for(const [dx,dy] of [[step,0],[-step,0],[0,step],[0,-step]]){
   const nx=x+dx,ny=y+dy,key=`${nx},${ny}`;if(nx<20||ny<20||nx>world.width-20||ny>world.height-20||seen.has(key))continue;seen.add(key);
   const near=solids.filter(s=>Math.abs(s.x-x)<s.w/2+step+30&&Math.abs(s.y-y)<s.h/2+step+30);const p=bird({x,y});moveBody(p,dx,dy,other?[...near,other]:near,other);
   if(p.x===nx&&p.y===ny){parents.set(key,[x,y]);queue.push([nx,ny]);}
  }
 }
 return null;
}
export {route};
