import { EXPLORATION as C } from './ExplorationConfig.js';
export const PLAYER_SIZE = { w: 30, h: 27 };
export const TETHER = { x: C.separationX, y: C.separationY };
export function overlaps(a,b) { return Math.abs(a.x-b.x)<(a.w+b.w)/2 && Math.abs(a.y-b.y)<(a.h+b.h)/2; }
export function canOccupy(body,solids) { return !solids.some(s=>overlaps(body,s)); }
export function moveBody(body,dx,dy,solids,other=null,limits=TETHER) {
 const steps=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/5));
 for(let i=0;i<steps;i++) for(const [axis,amount] of [['x',dx/steps],['y',dy/steps]]) {
  const next={...body,[axis]:body[axis]+amount};
  const tetherOK=!other || ['x','y'].every(key=>Math.abs(next[key]-other[key])<=limits[key] || Math.abs(next[key]-other[key])<=Math.abs(body[key]-other[key]));
  if(tetherOK && canOccupy(next,solids)) body[axis]=next[axis];
 }
}
export function canPushCrate(crate,player){
 const f=player.facing??{x:0,y:-1},dx=crate.x-player.x,dy=crate.y-player.y;
 const distance=Math.hypot(Math.max(0,Math.abs(dx)-crate.w/2),Math.max(0,Math.abs(dy)-crate.h/2));
 return distance<=55 && (f.x!==0?dx*f.x>0&&Math.abs(dy)<(crate.h+(player.h??27))/2+8:dy*f.y>0&&Math.abs(dx)<(crate.w+(player.w??30))/2+8);
}
export function pushCrate(crate,player,solids,players) {
 if(!canPushCrate(crate,player))return false;
 const next={...crate,x:crate.x+player.facing.x*40,y:crate.y+player.facing.y*40};
 // Check the entire movement so a push cannot jump through a narrow obstacle.
 const test={...crate}; moveBody(test,next.x-crate.x,next.y-crate.y,[...solids,...players]);
 const moved=Math.hypot(test.x-crate.x,test.y-crate.y);
 crate.x=test.x;crate.y=test.y;return moved>1;
}
