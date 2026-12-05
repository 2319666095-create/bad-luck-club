import {captureLayer,trackLayer} from './RenderLayers.js';
import {roomAsset,roomAccents} from './MossRoomArt.js';
import {workshopAsset} from '../art/ArtAssets.js';
import {drawMossRoomDressing} from './MossDressing.js';
// Draw-only interior kit. World coordinates remain the existing ground-plane hitboxes.
// All variation is deterministic; no renderer operation changes navigation or state.
const INK=0x302d29,WOOD=0x947247,LIGHT=0xc2a16b,TEAL=0x536c62;
export const isBurrow=def=>def.id.startsWith('moss-');
const points=a=>a.map(([x,y])=>({x,y}));
export function poly(g,a,color,width=2){g.fillStyle(color);g.fillPoints(points(a),true);if(width){g.lineStyle(width,INK,.9);g.strokePoints(points(a),true);}}
export function line(g,x,y,xx,yy,color=INK,width=2,alpha=1){g.lineStyle(width,color,alpha);g.lineBetween(x,y,xx,yy);}
export function oval(g,x,y,w,h,color){g.fillStyle(color);g.fillEllipse(x,y,w,h);g.lineStyle(2,INK);g.strokeEllipse(x,y,w,h);}
export function beam(g,x,y,xx,yy,width=12,color=WOOD){
 const len=Math.hypot(xx-x,yy-y)||1,nx=(yy-y)/len*width/2,ny=(x-xx)/len*width/2;
 poly(g,[[x-nx,y-ny],[xx-nx+2,yy-ny],[xx+nx,yy+ny],[x+nx-1,y+ny]],color);
 line(g,x,y,xx,yy,LIGHT,1,.65);
}
function shade(scene,p){const g=scene.add.graphics().setDepth(-600);g.fillStyle(0x273f45,.17);g.fillEllipse(p.x+6,p.y+5,p.w+15,p.h*.8);}
// Ground-footprint prism with separate front, side, and slightly skewed top planes.
export function box(g,x,y,w,d,h,color=WOOD){
 const l=x-w/2,r=x+w/2,b=y+d/2,t=y-d/2;
 poly(g,[[l,b-h],[r-8,b-h+2],[r,b],[l+2,b-1]],color);
 poly(g,[[r-8,b-h+2],[r,t-h+3],[r+1,t+3],[r,b]],0x695b52);
 poly(g,[[l,b-h],[l+5,t-h],[r,t-h+3],[r-8,b-h+2]],LIGHT);
 return {l,r,b,t,top:b-h};
}
export function crate(g,x,y,w=65,d=40,h=52){
 const b=box(g,x,y,w,d,h);beam(g,b.l+6,b.top+5,b.r-13,b.b-7,7);beam(g,b.r-15,b.top+7,b.l+8,b.b-8,7);
 for(const xx of [b.l+5,b.r-17]){g.fillStyle(INK);g.fillCircle(xx,b.top+5,2);g.fillCircle(xx,b.b-7,2);}
 line(g,b.l+13,b.t-h+8,b.r-20,b.t-h+10,0x9c7955,1);
}
export function paper(g,x,y,w=45,h=27,seal=false){
 poly(g,[[x,y],[x+w-4,y-3],[x+w,y+h],[x+3,y+h+2]],0xf2e9c8,1);
 line(g,x+8,y+8,x+w-10,y+6,0x819595,1);line(g,x+9,y+15,x+w-15,y+14,0x819595,1);
 if(seal){g.fillStyle(0xb85f59);g.fillCircle(x+w-11,y+h-7,6);line(g,x+w-14,y+h-9,x+w-8,y+h-5,0xf1d7a1,1);}
}
export function furniture(g,p,work=false){
 const l=p.x-p.w/2,b=p.y+p.h/2,top=b-48;
 for(const [xx,yy] of [[l+7,b],[l+p.w-15,b-2],[l+13,b-p.h+8],[l+p.w-10,b-p.h+8]])beam(g,xx,yy-49,xx+2,yy,9,0x725b4d);
 box(g,p.x,p.y-45,p.w,p.h,9,0xad7756);
 line(g,l+15,top-15,l+p.w-20,top-12,0x9c7958,1);
 if(work){
  box(g,p.x,p.y+4,p.w-20,20,8,0x747e75);crate(g,l+28,b-4,30,16,19);
  beam(g,l+8,top-28,l+6,top-92,8);beam(g,l+p.w-10,top-26,l+p.w-7,top-88,8);
  poly(g,[[l,top-91],[l+p.w,top-87],[l+p.w-3,top-45],[l+3,top-48]],TEAL);
  for(let i=0;i<4;i++){const x=l+22+i*30;line(g,x,top-77,x-3,top-54,LIGHT,4);line(g,x-9,top-77,x+7,top-77,0xb6c6c0,6);}
  line(g,p.x-25,top-7,p.x+4,top-15,0xd3d7bf,6);line(g,p.x,top-15,p.x+14,top-18,INK,9);
  oval(g,l+p.w-22,top-18,18,12,0xbb6f51);
 }else if(p.id==='tea-table'){
  oval(g,p.x-5,top-12,20,12,0xe0e9d6);oval(g,p.x-5,top-17,13,9,TEAL);line(g,p.x+2,top-17,p.x+7,top-14,INK,2);
 }else if(!p.mossPreviewNoPaper){
  paper(g,l+12,top-32,p.w*.42,24,p.id==='trial-record');
  if(p.id==='old-maps'){const x=l+20,y=top-22;line(g,x,y,x+12,y-5,0x668e85,2);line(g,x+12,y-5,x+24,y+2,0x668e85,2);line(g,x+24,y+2,x+38,y-3,0x668e85,2);for(const dx of [0,24,38]){g.fillStyle(0xb66659);g.fillCircle(x+dx,y+(dx===24?2:0),2);}}
  paper(g,p.x+5,top-16,p.w*.35,21);
  if(p.id==='trial-record'){poly(g,[[p.x-12,top-30],[p.x+6,top-35],[p.x+21,top-22],[p.x+3,top-17]],0x4b8189);line(g,p.x-4,top-27,p.x+13,top-24,0xf1dfb2,3);}
 }
}
export function shelf(g,p){
 const height=112,l=p.x-p.w/2,r=p.x+p.w/2,b=p.y+p.h/2;
 box(g,p.x,p.y,p.w,p.h,height,0x65857d);
 // Front shelves: varied books, scrolls and labeled boxes, not an opaque flat block.
 for(let row=0;row<3;row++){
  const y=b-height+12+row*31;
  poly(g,[[l+6,y],[r-15,y+2],[r-15,y+26],[l+6,y+25]],0x3c555a,1);
  for(let k=0;k<Math.floor((p.w-22)/16);k++){
   const x=l+10+k*16,c=[0xc27c65,0xe3d4af,0x88a9b6,0x9ba76e][(k+row)%4];
   poly(g,[[x,y+7],[x+10,y+5],[x+12,y+24],[x+1,y+24]],c,1);line(g,x+3,y+18,x+9,y+18,0xe8e4c8,1);
  }
  beam(g,l+4,y+27,r-11,y+28,5,WOOD);
 }
 for(let i=0;i<2;i++)paper(g,l+12+i*20,b-height-p.h+18,15,25);
}
export function ladder(g,x,y,height=120,width=55){
 beam(g,x-width/2,y,x-width/2+9,y-height,8);beam(g,x+width/2,y,x+width/2+9,y-height+3,8);
 for(let i=1;i<7;i++){const yy=y-i*height/7,dx=i*9/7;beam(g,x-width/2+dx,yy,x+width/2+dx,yy+2,5,LIGHT);}
}
function gear(g,x,y,r,color=0x9baea5){
 for(let i=0;i<10;i++){const a=i*Math.PI/5;beam(g,x+Math.cos(a)*r*.8,y+Math.sin(a)*r*.8,x+Math.cos(a)*(r+4),y+Math.sin(a)*(r+4),6,color);}
 oval(g,x,y,r*1.7,r*1.7,color);oval(g,x,y,10,10,INK);
 for(let i=0;i<4;i++){const a=i*Math.PI/2+.3;line(g,x+Math.cos(a)*6,y+Math.sin(a)*6,x+Math.cos(a)*r*.65,y+Math.sin(a)*r*.65,INK,3);}
}
export function drawInteriorProp(scene,p){
 const roomProp={'tea-table':['tea',110,100],'attic-mechanism':['scale',245,235],'attic-crates':['boxes',135,135]}[p.id];if(roomProp){const g=roomAsset(scene,roomProp[0],p.x,p.y+p.h/2,roomProp[1],roomProp[2],p.y+p.h/2);if(g){shade(scene,p);return [{g,o:{...p,w:roomProp[1],visualHeight:roomProp[2]}}];}}
 const illustrated={'moss-workbench':['bench',205,175],shelves:['shelf',112,152],'attic-equipment':['shelf',112,152],chair:['chair',90,108],'lift-motor':['motor',106,107]}[p.id];
 if(illustrated){const g=workshopAsset(scene,illustrated[0],p,illustrated[1],illustrated[2]);if(g){shade(scene,p);return [{g,o:{...p,w:illustrated[1],visualHeight:illustrated[2]}}];}}

 if(p.kind==='shelf'&&p.h>p.w){
  const count=Math.ceil(p.h/65),segment=p.h/count;
  return Array.from({length:count},(_,i)=>drawInteriorProp(scene,{...p,y:p.y-p.h/2+segment*(i+.5),h:segment-6})).flat();
 }
 shade(scene,p);const g=scene.add.graphics().setDepth(p.y+p.h/2),l=p.x-p.w/2,b=p.y+p.h/2;
 if(p.kind==='desk')furniture(g,p,p.id==='moss-workbench');
 else if(p.kind==='shelf')shelf(g,p);
 else if(p.kind==='crate'){
  crate(g,p.x,p.y,p.w,p.h,48);
  if(p.id==='attic-crates'){crate(g,p.x-12,p.y-48,p.w*.68,p.h*.7,48);paper(g,p.x-20,p.y-115,25,18);}
 }else if(p.kind==='chair'){
  for(const x of [l+8,l+p.w-10])beam(g,x,b-34,x+2,b,7,0x785749);
  box(g,p.x,p.y-27,p.w,p.h*.65,8,0xb58364);
  beam(g,l+6,b-28,l+2,b-105,8);beam(g,l+p.w-8,b-28,l+p.w-13,b-108,8);
  poly(g,[[l+4,b-102],[l+p.w-12,b-105],[l+p.w-10,b-70],[l+5,b-66]],0x9bb39b);line(g,l+16,b-99,l+17,b-70,0x527d77,2);
  poly(g,[[l+10,b-54],[l+p.w-15,b-57],[l+p.w-11,b-34],[l+8,b-35]],0xc57e6c);line(g,l+14,b-50,l+25,b-41,0xe8c6a2,2);
 }else if(p.kind==='barrel'){
  const top=p.y-p.h/2-38;
  poly(g,[[l+6,top],[l+p.w-7,top],[l+p.w,b-13],[l+p.w-8,b],[l+7,b],[l,b-13]],0xae8259);
  for(let i=1;i<5;i++)line(g,l+i*p.w/5,top+6,l+i*p.w/5+Math.sin(i)*3,b-4,0x715e4c,1.5);
  oval(g,p.x,top,p.w-12,22,LIGHT);for(const y of [top+17,b-12]){g.lineStyle(6,0x607e7d);g.strokeEllipse(p.x,y,p.w-3,16);}line(g,l+15,top,p.x+12,top+2,0x896b4e,2);
 }else if(p.kind==='hatch'){
  box(g,p.x,p.y,p.w,p.h,7,0x80664e);
  for(let i=1;i<5;i++)line(g,l+i*p.w/5,p.y-p.h/2-5,l+i*p.w/5-3,b-7,0x6c5345,2);
  for(const xx of [l+17,l+p.w-24])beam(g,xx,p.y-p.h/2,xx-2,b-13,9,0x63878a);
  oval(g,p.x,b-20,18,10,INK);poly(g,[[p.x-9,b-29],[p.x+10,b-29],[p.x+9,b-13],[p.x-9,b-13]],0xc2a563);line(g,p.x,b-25,p.x,b-19,INK,3);
 }else if(p.kind==='gear'){
  box(g,p.x,p.y,p.w,p.h,25,TEAL);gear(g,p.x-15,p.y-45,24);gear(g,p.x+21,p.y-27,16,0xc89768);
  beam(g,l+7,b-12,l-2,b-72,6,0xa9bbb7);oval(g,l-2,b-74,14,14,0xba6958);
  line(g,p.x+22,p.y-27,p.x+35,p.y-p.h/2-80,0xc2a670,3);
 }
 return [{g,o:{...p}}];
}
function glow(scene,x,y){
 const floor=scene.add.graphics().setDepth(-850);
 for(let i=5;i>0;i--){floor.fillStyle(0xffd789,.018);floor.fillEllipse(x,y+25,i*47,i*29);}
 const g=scene.add.graphics().setDepth(y+10);beam(g,x,y-42,x+1,y-20,4,INK);poly(g,[[x-9,y-23],[x+9,y-22],[x+11,y],[x-10,y]],0xead28d);line(g,x-9,y-20,x+9,y-20,INK,3);line(g,x,y-18,x,y-3,0xfff2bc,5);beam(g,x-12,y+1,x+12,y+2,4,INK);
}
export function drawInteriorRoom(scene,def,geometry){
 const basement=def.id==='moss-basement',attic=def.id==='moss-attic';
 if(!scene.chapterTerrain){
 const g=trackLayer(scene,'InteriorScenery / floor',scene.add.graphics().setDepth(-10000));g.fillStyle(basement?0x31494f:attic?0x4a555e:0x46594d);g.fillRect(0,0,geometry.width,geometry.height);
 const tones=basement?[0x879c9c,0x8fa5a1,0x7e969b]:attic?[0xbca387,0xcbb292,0xb9a691]:[0xb6a17c,0xb09a75,0xbda780];
 // Continuous room material; long staggered planks replace repetitive 80px tile patches.
 for(const cell of geometry.cells){const [cx,cy]=cell.split(',').map(Number);g.fillStyle(tones[0]);g.fillRect(cx*80,cy*80,80,80);}
 if(!basement)for(let y=160,row=0;y<880;y+=40,row++){g.fillStyle(tones[row%3]);g.fillRect(160,y,960,40);line(g,160,y,1120,y+1,0x73664f,1,.22);for(let x=160+(row%3)*100;x<1120;x+=300)line(g,x,y,x+2,y+40,0x73664f,1,.18);}
 }
 // Edge treatment uses the same authored room boundary, without adding blockers.
 const wall=trackLayer(scene,'InteriorScenery / walls',scene.add.graphics().setDepth(159));
 poly(wall,[[160,160],[1120,160],[1120,79],[165,75]],basement?0x58757c:attic?0x79878d:0x7c8969);
 if(basement)for(let row=0;row<3;row++)for(let i=0;i<12;i++){const x=165+i*79+(row%2)*12,y=82+row*25;poly(wall,[[x,y],[x+67,y-2],[x+70,y+20],[x+2,y+21]],(i+row)%2?0x65838a:0x759196,1);}
 else for(let x=190;x<1100;x+=110)line(wall,x,83,x+3,155,attic?0x4d6267:0x7d9987,2,.5);
 beam(wall,160,158,1120,158,14,0x837564);
 for(const x of [165,470,790,1110]){beam(wall,x,156,x-4,76,14);beam(wall,x,83,x+40,120,8);}
 // Low cutaway side/front walls keep both birds readable at the near edge.
 const edge=trackLayer(scene,'InteriorScenery / cutaway edges',scene.add.graphics().setDepth(-700));
 for(const x of [153,1127])beam(edge,x,165,x,873,14,basement?0x5d7980:0x758e85);
 if(def.id==='moss-ground'){beam(edge,160,885,540,885,15);beam(edge,740,885,1120,885,15);}else beam(edge,160,885,1120,885,15);
 if(attic){
  // Roof is deliberately cut away; rafter ends hug walls and never span the playable center.
  for(const x of [180,400,680,960,1100]){beam(wall,x,82,x+45,15,16,0x6c625c);beam(wall,x+45,15,x+95,83,16,0x6c625c);}
  for(let i=0;i<3;i++)paper(wall,530+i*52,98+i%2*5,42,37);
 }else if(!basement){
  const rug=trackLayer(scene,'InteriorScenery / zone mats',scene.add.graphics().setDepth(-950));poly(rug,[[205,565],[486,573],[475,737],[211,729]],0x526e60);poly(rug,[[220,582],[468,588],[461,720],[225,712]],0x89946b,2);
  for(let i=0;i<12;i++)line(rug,216+i*22,730,215+i*22,740,0xe7d5aa,2);
  const work=trackLayer(scene,'InteriorScenery / zone mats',scene.add.graphics().setDepth(-950));poly(work,[[790,560],[1100,568],[1095,750],[783,740]],0x8c866b,1);for(let i=0;i<5;i++)line(work,804,586+i*30,1080,590+i*30,0x6a7157,1,.4);
 }
 const accents=basement?[]:captureLayer(scene,'MossRoomArt / accents',()=>roomAccents(scene,attic));
 if(attic){const mat=trackLayer(scene,'InteriorScenery / zone mats',scene.add.graphics().setDepth(-950));poly(mat,[[542,275],[833,281],[844,425],[538,420]],0x6f7960,2);const board=scene.add.graphics().setDepth(159);poly(board,[[275,185],[423,182],[426,240],[280,245]],0x7e7357);paper(board,290,196,48,30);paper(board,352,194,52,36);}
 if(def.id==='moss-ground')captureLayer(scene,'MossDressing / intentional room details',()=>drawMossRoomDressing(scene));
 for(const [x,y] of basement?[[190,410],[680,195],[1085,610]]:attic?[[190,420],[1090,610]]:[[200,500],[1100,520]])captureLayer(scene,'InteriorScenery / lanterns',()=>glow(scene,x,y));
 return accents;
}
export function drawDoor(scene,p){
 const ground=scene.add.graphics().setDepth(-650),x=p.x,y=p.y;
 poly(ground,[[x-75,y+36],[x+73,y+36],[x+72,y+66],[x-77,y+64]],0x7a9488);
 const g=scene.add.graphics().setDepth(y+67);
 // Open dark doorway sits on the back plane; frame has no filled face across the opening.
 poly(ground,[[x-69,y+47],[x+66,y+47],[x+64,y-65],[x-65,y-68]],0x334b49);
 beam(g,x-77,y+58,x-82,y-72,16);beam(g,x+76,y+58,x+69,y-76,16);beam(g,x-82,y-72,x+69,y-76,19);
 poly(g,[[x+78,y+51],[x+109,y+27],[x+104,y-65],[x+72,y-71]],0x729a91);line(g,x+85,y-53,x+90,y+32,0xadc7ad,2);oval(g,x+91,y+4,7,7,0xe0bb71);
 // Small leaf emblem instead of a persistent text label.
 poly(g,[[x-5,y-88],[x+10,y-99],[x+22,y-86],[x+8,y-80]],0x9cbd7c);
 return {g,o:{x,y:y+55,w:170,h:24}};
}
export function drawLift(scene,p){
 const art=workshopAsset(scene,'lift',{...p,h:90},215,225);if(art){return [{g:art,o:{x:p.x,y:p.y+45,w:215,h:0,visualHeight:225}}];}

 const floor=scene.add.graphics().setDepth(-650),x=p.x,y=p.y;
 box(floor,x,y,180,90,8,0x799590);for(let i=0;i<7;i++)line(floor,x-82+i*24,y-46,x-85+i*24,y+37,0x6d6d59,2);
 const back=scene.add.graphics().setDepth(y-45);
 for(const side of [-1,1]){beam(back,x+side*91,y-40,x+side*86,y-175,13);line(back,x+side*70,y-39,x+side*70,y-163,0xdec99c,3);gear(back,x+side*70,y-155,12,0x8ca5a5);}
 beam(back,x-90,y-173,x+86,y-176,17);beam(back,x-86,y-130,x-45,y-172,8);beam(back,x+86,y-128,x+45,y-174,8);
 const front=scene.add.graphics().setDepth(y+46);for(const side of [-1,1]){beam(front,x+side*89,y+40,x+side*89,y-8,10);line(front,x+side*69,y+35,x+side*69,y-130,0xc6ad7a,3);}
 return [{g:back,o:{x,y:y-45,w:190,h:10}},{g:front,o:{x,y:y+40,w:180,h:10}}];
}
export function drawInteriorPortal(scene,p){
 if(p.id==='moss-exit')return [drawDoor(scene,p)];
 if(p.id.startsWith('lift-'))return drawLift(scene,p);
 const g=scene.add.graphics().setDepth(p.y+45);
 if(p.developerOnly){
  // Debug access remains explicitly marked, but uses a small standing sign instead of floor paint.
  beam(g,p.x+90,p.y+28,p.x+90,p.y-12,5);
  poly(g,[[p.x+62,p.y-43],[p.x+116,p.y-40],[p.x+116,p.y-12],[p.x+62,p.y-14]],0x587e8f);
  scene.add.text(p.x+89,p.y-29,'DEV',{fontFamily:'Arial',fontSize:'12px',color:'#fff2bf'}).setOrigin(.5).setDepth(p.y+46);
 }else{
  const floor=scene.add.graphics().setDepth(-650);poly(floor,[[p.x-58,p.y+25],[p.x+62,p.y+25],[p.x+55,p.y-45],[p.x-52,p.y-45]],0x40575b);
  ladder(g,p.x,p.y+32,155,90);beam(g,p.x-65,p.y-123,p.x+65,p.y-121,13);
 }
 return [{g,o:{...p}}];
}
export function drawMoss(g,o){
 const x=o.x,y=o.y;
 g.fillStyle(0x283d3f,.2);g.fillEllipse(x+3,y+4,46,17);
 for(const dx of [-16,15])oval(g,x+dx,y-3,12,15,0x8caa79);
 oval(g,x,y-27,46,49,0x547c70);poly(g,[[x-13,y-42],[x+2,y-48],[x+17,y-35],[x+12,y-15],[x-8,y-9],[x-20,y-24]],0x88a375);
 line(g,x-13,y-42,x+12,y-15,0x48695e,2);line(g,x-20,y-24,x+17,y-35,0x48695e,2);
 oval(g,x+20,y-42,25,25,0xb7c490);g.fillStyle(INK);g.fillCircle(x+25,y-45,2);line(g,x+25,y-35,x+31,y-37,INK,1.5);
 poly(g,[[x+7,y-29],[x+25,y-25],[x+20,y-17],[x+5,y-22]],0xc77d65);
}
