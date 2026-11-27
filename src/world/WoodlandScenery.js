import {poly,line,beam} from './InteriorScenery.js';
import { shadow, groundDepth } from './ForestPresentation.js';
export const TIER_COLORS={CORE:0xe2b55c,SUPPORT:0x8ac4b3,BACKGROUND:0xaaa9a0,ENCOUNTER:0xc97b6a};
export function woodlandProp(scene,p){
 if(!['burrow','treehouse','workshop','shelter','pond','bridge','cart','ruin'].includes(p.kind))return false;
 const x=p.x,y=p.y,w=p.w,h=p.h,l=x-w/2,b=y+h/2;
 const g=scene.add.graphics().setDepth(groundDepth(p));
 if(p.kind==='pond'){
  g.setDepth(-850);const shore=Array.from({length:24},(_,i)=>{const a=i*Math.PI/12,r=1+.07*Math.sin(i*2.1);return [x+Math.cos(a)*(w/2+12)*r,y+Math.sin(a)*(h/2+8)*r];});
  poly(g,shore,0x65794e,2);poly(g,shore.map(([xx,yy])=>[x+(xx-x)*.9,y+(yy-y)*.82]),0x426e72,2);
  for(const [dx,dy,ww] of [[-35,-22,55],[45,8,70],[-20,43,45]]){line(g,x+dx-ww/2,y+dy,x+dx+ww/2,y+dy-3,0x91aaa0,2);}
  for(const [dx,dy] of [[-w*.42,7],[w*.38,28],[-w*.2,-h*.38]]){for(let n=0;n<3;n++)line(g,x+dx+n*7,y+dy,x+dx+n*8-5,y+dy-25-n*5,0x8d9c5c,3);}
  return true;
 }
 if(p.kind==='bridge'){
  g.setDepth(-750);const vertical=h>w;
  g.fillStyle(0x365b5e);g.fillEllipse(x,y,vertical?w+150:w*.6,vertical?h*.6:h+120);
  poly(g,[[l-4,y-h/2],[l+w,y-h/2-4],[l+w+4,b],[l,b+3]],0x614c36);
  if(vertical){for(let yy=y-h/2+8,n=0;yy<b;yy+=18,n++)poly(g,[[l+2,yy],[l+w-3,yy-2],[l+w+(n%2?1:-2),yy+13],[l+3,yy+16]],n%2?0xa88a57:0x94794d,1);}
  else{for(let xx=l+8,n=0;xx<l+w;xx+=18,n++)poly(g,[[xx,y-h/2+2],[xx+13,y-h/2-1],[xx+16,b-2],[xx,b-1]],n%2?0xa88a57:0x94794d,1);}
  const posts=vertical?[[l,y-h/2],[l+w,y-h/2],[l,b],[l+w,b]]:[[l,y-h/2],[l+w,y-h/2],[l,b],[l+w,b]];
  for(const [xx,yy] of posts)beam(g,xx,yy,xx-2,yy-39,7,0x776044);
  if(vertical){for(const xx of [l,l+w]){line(g,xx,y-h/2-33,xx+3,y-24,0xbfa577,3);line(g,xx+3,y-24,xx,b-33,0xbfa577,3);}}
  else for(const yy of [y-h/2,b]){line(g,l,yy-33,x,yy-24,0xbfa577,3);line(g,x,yy-24,l+w,yy-33,0xbfa577,3);}
  if(p.broken){line(g,x-10,y-20,x+13,y+15,0x302d29,7);}
  return true;
 }
 shadow(scene,x,y,w+20,h*.7);
 if(p.kind==='burrow'){
  g.fillStyle(0x3c583b);g.fillEllipse(x,y-30,w+36,h+120);g.fillStyle(0x74834e);g.fillEllipse(x-15,y-53,w,h+80);
  g.fillStyle(0x98734d);g.fillRoundedRect(x-45,b-94,90,94,35);g.fillStyle(0x2e382c);g.fillRoundedRect(x-32,b-80,64,80,27);
  g.lineStyle(4,0xc2a16b);g.strokeRoundedRect(x-36,b-84,72,84,29);
  if(p.id==='moss-door'){g.lineStyle(7,0x6d5036);g.lineBetween(x-52,b,x-61,b-100);g.lineBetween(x+50,b,x+42,b-103);g.lineBetween(x-61,b-100,x+42,b-103);g.lineStyle(3,0xb99a64);g.lineBetween(x-90,b-5,x-100,b-50);g.lineBetween(x-110,b-46,x-90,b-50);}
 }else if(p.kind==='treehouse'){
  g.fillStyle(0x6b5036);g.fillRect(x-23,b-185,46,185);g.fillStyle(0x3c6243);g.fillEllipse(x,y-185,w+90,115);
  g.fillStyle(0x99794e);g.fillRect(l,y-117,w,86);g.fillStyle(0x5f5036);g.fillRect(l+w-25,y-117,25,86);
  g.fillStyle(0x70543a);g.fillTriangle(l-16,y-117,x,y-183,l+w+16,y-117);
  g.fillStyle(0x354239);g.fillRect(x-20,y-97,40,66);
  g.lineStyle(5,0xbca477);g.lineBetween(x-23,y-31,x-23,b);g.lineBetween(x+23,y-31,x+23,b);
  for(let yy=y-24;yy<b;yy+=14)g.lineBetween(x-23,yy,x+23,yy);
 }else if(p.kind==='ruin'){
  g.fillStyle(0x6c7667);g.fillRect(l,b-90,35,90);g.fillRect(l+w-35,b-115,35,115);g.fillStyle(0x8a8e73);g.fillRect(l,b-90,w*.55,22);
 }else if(p.kind==='cart'){
  g.fillStyle(0x5c4935);g.fillEllipse(l+18,b,28,36);g.fillEllipse(l+w-18,b,28,36);g.fillStyle(0xa18453);g.fillRect(l,y-37,w,h);g.lineStyle(3,0xceb17a);g.strokeRect(l,y-37,w,h);
 }else{
  g.fillStyle(0x6e563a);g.fillRect(l+7,b-95,10,95);g.fillRect(l+w-17,b-95,10,95);
  g.fillStyle(p.kind==='workshop'?0x877149:0x7b8052);g.fillPoints([{x:l-12,y:b-95},{x:x,y:b-142},{x:l+w+12,y:b-95},{x:l+w,y:b-72},{x:l,y:b-72}],true);
  g.fillStyle(0x9c8052);g.fillRect(l+18,b-38,w-36,12);
 }
 return true;
}
export function drawResident(g,o){
 const x=o.x,y=o.y;g.fillStyle(TIER_COLORS[o.tier]??0xaaa9a0,.3);g.fillEllipse(x,y,45,21);
 const colors={mole:0x9c8264,squirrel:0xb17a45,hedgehog:0x806d55,frog:0x7d9d5e,owl:0xaa9c7e,tortoise:0x7a8755,otter:0x9b8061,mouse:0x9a9890,badger:0x6d746f,bird:0x8b9992,mushroom:0xc27a56};
 g.fillStyle(colors[o.species]??0x9a9987);g.fillEllipse(x,y-24,32,40);
 if(o.species==='mushroom'){g.fillStyle(0xb86547);g.fillEllipse(x,y-45,55,26);g.fillStyle(0xe2cfa1);g.fillCircle(x-12,y-47,5);g.fillCircle(x+13,y-43,4);}
 else if(o.species==='tortoise'||o.species==='hedgehog'){g.fillStyle(o.species==='tortoise'?0x526b43:0x5f5144);g.fillEllipse(x-4,y-18,41,30);}
 else{g.fillCircle(x,y-43,16);if(['mouse','mole','squirrel'].includes(o.species)){g.fillCircle(x-12,y-55,8);g.fillCircle(x+12,y-55,8);}}
 g.fillStyle(0x24332c);g.fillCircle(x-5,y-43,2);g.fillCircle(x+5,y-43,2);
 g.lineStyle(3,TIER_COLORS[o.tier]??0xffffff);g.lineBetween(x-15,y-31,x+15,y-31);
}
