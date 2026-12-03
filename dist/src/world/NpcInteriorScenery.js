import {poly,line,oval,paper,beam,box,crate,furniture,shelf,ladder,drawDoor,drawInteriorProp} from './InteriorScenery.js';
const INK=0x303b40;
function jar(g,x,y,c=0x89aca2,scale=1){
 poly(g,[[x-9*scale,y],[x-11*scale,y-24*scale],[x-6*scale,y-29*scale],[x+7*scale,y-28*scale],[x+11*scale,y-23*scale],[x+9*scale,y]],c,1.5);
 beam(g,x-8*scale,y-28*scale,x+8*scale,y-27*scale,5,0xac805d);paper(g,x-6*scale,y-18*scale,12*scale,10*scale);
}
function envelope(g,x,y,w=35){paper(g,x,y,w,w*.58);line(g,x+2,y+2,x+w/2,y+w*.3,0xa27965,1.3);line(g,x+w/2,y+w*.3,x+w-3,y,0xa27965,1.3);}
function parcel(g,x,y,w,d,h){box(g,x,y,w,d,h,0xc58f6a);line(g,x,y-d/2-h,x,y+d/2,0xeee0b2,3);line(g,x-w/2,y+d/2-h*.5,x+w/2-8,y+d/2-h*.5,0xeee0b2,3);paper(g,x-w/3,y-h,20,12);}
function windowView(g,x,y,w=120,h=80,rain=false){
 poly(g,[[x-w/2,y],[x+w/2,y+2],[x+w/2-3,y-h],[x-w/2+5,y-h-3]],rain?0x96c5cc:0xb0d6c1);
 for(const [dx,dy] of [[-30,-20],[20,-30],[40,-10]]){
  beam(g,x+dx,y-2,x+dx-6,y-h+15,6,0x567c74);poly(g,[[x+dx-23,y+dy-25],[x+dx,y+dy-56],[x+dx+23,y+dy-20]],0x7fac90,1);
 }
 if(rain)for(let i=0;i<6;i++)line(g,x-w/2+12+i*18,y-h+9,x-w/2+8+i*18,y-h+27,0xe2f0df,2);
 beam(g,x-w/2,y,x-w/2+5,y-h,9);beam(g,x+w/2,y+2,x+w/2-3,y-h,9);beam(g,x-w/2+3,y-h,x+w/2-3,y-h,10);beam(g,x-w/2-6,y+2,x+w/2+8,y+3,12);beam(g,x,y,x-2,y-h,5);
}
export function drawNpcRoom(scene,def,geometry){
 const hut=def.id==='drizzle-hut',shop=def.id==='nib-shop',floor=scene.add.graphics().setDepth(-10000);
 if(hut){
  // Layout guide: floor edges coincide with the walkable rectangle.
  floor.fillStyle(0x34423e).fillRect(0,0,1440,810);
  floor.fillStyle(0x8f5d38).fillRect(100,20,1240,140);
  floor.fillStyle(0xac794e).fillRect(160,160,1120,560);
  for(let y=160;y<720;y+=40){
   floor.fillStyle(y%80===0?0xb98758:0xb17c50).fillRect(160,y,1120,39);
   line(floor,160,y,1280,y,0x805330,1,.55);
   for(let x=160+(y%80===0?140:0);x<1280;x+=280)line(floor,x,y,x,y+39,0x805330,1,.4);
  }
  floor.fillStyle(0x68472f).fillRect(100,160,60,560).fillRect(1280,160,60,560);
  floor.fillStyle(0x68472f).fillRect(100,720,520,60).fillRect(820,720,520,60);
  floor.fillStyle(0xc49a63).fillRect(620,720,200,55);
  floor.fillStyle(0xc9b78b).fillRoundedRect(505,400,430,210,24);
  floor.fillStyle(0x659698).fillRoundedRect(515,410,410,190,20);
  floor.fillStyle(0x4c7778).fillRoundedRect(660,680,120,40,6);
  windowView(floor,720,140,170,105);
  scene.renderLayers.track('Drizzle / temporary widescreen shell',floor);
  return;
 }
 if(!scene.chapterTerrain){floor.fillStyle(hut?0x4e7377:shop?0x5e6860:0x4e7164);floor.fillRect(0,0,geometry.width,geometry.height);}
 const colors=hut?[0xbac8bb,0xc7cfc0,0xb2c5bb]:shop?[0xd5bb94,0xdcc8a6,0xcdbb9d]:[0xc7bd9c,0xd3c9a8,0xb9c4a6];
 for(const cell of geometry.cells){const [cx,cy]=cell.split(',').map(Number),x=cx*80,y=cy*80;
  if(!scene.chapterTerrain)for(let i=0;i<4;i++){floor.fillStyle(colors[(cx+cy+i)%3]);floor.fillRect(x,y+i*20,80,20);line(floor,x,y+i*20,x+80,y+i*20+1,0x7c8a7a,1,.3);line(floor,x+12,y+i*20+8,x+53,y+i*20+7,0x7b8c7c,1,.16);}
  for(const [dx,dy] of [[0,-1],[-1,0],[1,0],[0,1]])if(!geometry.cells.has(`${cx+dx},${cy+dy}`)){
   if(dy===-1){const wall=scene.add.graphics().setDepth(y-1);poly(wall,[[x,y],[x+80,y],[x+79,y-84],[x+2,y-88]],hut?0x8eb2ae:shop?0xb1b58b:0x8fa88b);beam(wall,x,y,x+2,y-86,8);beam(wall,x,y,x+80,y,9);line(wall,x+28,y-77,x+30,y-8,0x6b8a7c,1.5,.7);if(hut)line(wall,x+2,y-23,x+78,y-26,0x577f7b,3,.6);}
   else {const wall=scene.add.graphics().setDepth(-700);if(dx)beam(wall,x+(dx===1?80:0),y,x+(dx===1?80:0),y+80,12,0x80988b);else if(Math.abs(x+40-def.portals[0].x)>100)beam(wall,x,y+80,x+80,y+80,12);}
  }
 }
 const decoration=scene.add.graphics().setDepth(159);
 if(hut){windowView(decoration,435,150,138,78,true);
  const stains=scene.add.graphics().setDepth(-940);for(const [x,y,w,h] of [[690,555,95,28],[210,590,65,23],[665,420,60,20]]){stains.fillStyle(0x79a8af,.38);stains.fillEllipse(x,y,w,h);line(stains,x-w*.3,y-3,x+w*.22,y-5,0xdeede2,2,.8);}
  // Drip bucket beside the wall, entirely visual and outside the walking center.
  oval(decoration,760,155,38,15,0x648e96);poly(decoration,[[742,155],[778,155],[773,183],[747,183]],0x7fabb0);oval(decoration,760,155,35,13,0xa0ced1);
 }else if(shop){
  beam(decoration,460,79,460,95,3,INK);beam(decoration,580,80,578,98,3,INK);
  poly(decoration,[[442,95],[598,98],[590,141],[448,138]],0x597f7b);oval(decoration,489,117,23,23,0xd3bb77);line(decoration,488,110,490,123,INK,2);poly(decoration,[[539,107],[560,104],[575,122],[550,131],[534,121]],0xdbb595);
 }else{windowView(decoration,410,150,145,80,false);
  // Tree-trunk edge and rope loops frame the irregular upper room.
  beam(decoration,711,150,707,81,19,0x827458);line(decoration,700,87,696,149,0xe0ce9e,3);for(let i=0;i<5;i++)line(decoration,693,95+i*10,703,98+i*10,0xc5a674,2);
 }
 const rug=scene.add.graphics().setDepth(-950);
 if(hut){poly(rug,[[255,305],[412,309],[410,434],[252,430]],0x689a99);line(rug,266,418,397,420,0xc1d7b1,3);}
 else if(shop){poly(rug,[[350,410],[590,413],[584,470],[355,465]],0x789f93);for(let i=0;i<10;i++)line(rug,356+i*24,466,356+i*24,473,0xdec8a1,2);}
 else{poly(rug,[[300,290],[463,294],[459,408],[304,403]],0xba8d78);line(rug,312,390,449,394,0xe1cbae,3);}
}
export function drawNpcProp(scene,p){
 const artByKind={tea:'drizzle_tea_table',chair:'drizzle_chair',pantry:'drizzle_shelf',rainwear:'drizzle_coat_rack',crate:'drizzle_storage_chest'};
 if(p.id?.startsWith('drizzle-')&&artByKind[p.kind]){
  // Square PNG canvases: uniform scale avoids distorting the painted furniture.
  const sizes={tea:[166,166],chair:[112,112],pantry:[160,160],rainwear:[152,152],crate:[145,145]};
  const [w,h]=sizes[p.kind],anchorY=p.y+p.h/2;
  const art=scene.add.image(p.x,anchorY,artByKind[p.kind]).setOrigin(.5,1).setDisplaySize(w,h).setDepth(anchorY);
  const contacts={tea:[[-34,-14,24],[2,-2,24],[31,-13,22]],chair:[[-26,-10,12],[-7,-2,14],[29,-13,12]],pantry:[[-58,-2,19],[54,-2,19]],rainwear:[[-28,-2,22],[22,-2,20]],crate:[[-36,-2,18],[42,-2,20]]};
  const sh=scene.add.graphics().setDepth(anchorY-1);
  for(const [dx,dy,width] of contacts[p.kind])sh.fillStyle(0x49301e,.28).fillEllipse(p.x+dx,anchorY+dy,width,7);
  scene.renderLayers.track('Drizzle furniture',art);scene.renderLayers.track('Drizzle furniture shadows',sh);
  return [{g:art,o:{...p,visualHeight:h}}];
 }
 if(['chair','crate'].includes(p.kind))return drawInteriorProp(scene,p);
 const g=scene.add.graphics().setDepth(p.y+p.h/2),x=p.x,y=p.y,l=x-p.w/2,b=y+p.h/2;
 const shadow=scene.add.graphics().setDepth(-600);shadow.fillStyle(0x294b4c,.17);shadow.fillEllipse(x+5,y+5,p.w+12,p.h*.8);
 if(p.kind==='tea'){
  furniture(g,{...p,id:'tea-table'});const yy=b-66;
  oval(g,x+22,yy,31,26,0x719b9a);poly(g,[[x+35,yy-3],[x+48,yy-13],[x+46,yy-3],[x+35,yy+6]],0x719b9a);
  g.lineStyle(4,INK);g.strokeEllipse(x+10,yy-5,20,21);beam(g,x+13,yy-14,x+30,yy-14,4,0xd0bf93);oval(g,x+22,yy-18,6,6,INK);
 }else if(p.kind==='pantry'||p.kind==='merchandise'||p.kind==='mailrack'){
  if(p.kind==='mailrack')shelf(g,p);
  else{
   box(g,x,y,p.w,p.h,112,0x74968c);
   for(let row=0;row<3;row++){
    const yy=b-86+row*30;poly(g,[[l+7,yy-25],[l+p.w-15,yy-24],[l+p.w-15,yy],[l+7,yy]],0x405f60,1);
    for(let k=0;k<Math.floor((p.w-20)/27);k++)jar(g,l+19+k*27,yy-2,[0xb7c49d,0x99bac3,0xcaa387][(k+row)%3],.65);
    beam(g,l+5,yy+1,l+p.w-12,yy+2,5);
   }
  }
  if(p.kind==='mailrack')for(let i=0;i<3;i++)envelope(g,l+12,b-90+i*29,p.w-30);
  else for(let i=0;i<Math.floor(p.w/35);i++)jar(g,l+19+i*33,b-117,[0x90b9a5,0xc7997e,0xb6bd8b][i%3],.8);
 }else if(p.kind==='rainwear'){
  beam(g,l+8,b,l+11,b-113,8);beam(g,l-2,b-109,l+62,b-105,8);
  poly(g,[[x-10,b-101],[x+9,b-101],[x+27,b-83],[x+16,b-72],[x+12,b-85],[x+15,b-38],[x-17,b-40],[x-15,b-85],[x-25,b-73],[x-34,b-85]],0xd4b76a);
  oval(g,x,b-103,23,19,0xbba468);line(g,x,b-91,x-1,b-42,0x77694c,2);for(let i=0;i<3;i++){g.fillStyle(INK);g.fillCircle(x+5,b-80+i*13,1.8);}
  for(const dx of [-16,10]){poly(g,[[x+dx,b-29],[x+dx+13,b-30],[x+dx+13,b-7],[x+dx+22,b-4],[x+dx+21,b+3],[x+dx,b+2]],0x638b85);line(g,x+dx+2,b-26,x+dx+11,b-26,0xadc1a2,2);}
 }else if(p.kind==='counter'){
  box(g,x,y,p.w,p.h,58,0x79998a);for(let i=1;i<5;i++)line(g,l+i*p.w/5,b-51,l+i*p.w/5-2,b-4,0x4f746e,2);
  jar(g,l+27,b-64,0x9cbac1);jar(g,l+55,b-65,0xc79c73,.8);
  box(g,x+52,y-58,48,28,21,0x806755);line(g,x+36,y-74,x+65,y-73,INK,3);oval(g,x+54,y-51,8,8,0xd7be77);
  beam(g,x-5,b-61,x-5,b-111,5,INK);beam(g,x-32,b-102,x+24,b-108,4,0xb2b997);
  for(const dx of [-29,22]){line(g,x+dx,b-105,x+dx-10,b-84,INK,1.5);line(g,x+dx,b-105,x+dx+10,b-84,INK,1.5);oval(g,x+dx,b-82,27,9,0xc7b17d);}
 }else if(p.kind==='sacks'){
  for(const [dx,dy,h] of [[-25,0,58],[24,-12,67]]){poly(g,[[x+dx-21,b+dy],[x+dx-25,b+dy-h*.6],[x+dx-12,b+dy-h],[x+dx+13,b+dy-h+1],[x+dx+26,b+dy-h*.5],[x+dx+20,b+dy]],0xc2b487);beam(g,x+dx-13,b+dy-h+8,x+dx+14,b+dy-h+9,4,0x8c795b);paper(g,x+dx-10,b+dy-34,19,17);}
 }else if(p.kind==='basket'){
  oval(g,x,y-18,p.w,p.h*.65,0x6b7255);poly(g,[[l,y-18],[l+p.w,y-18],[l+p.w-9,b],[l+8,b]],0xb99568);
  for(let i=1;i<5;i++){line(g,l+7,y-18+i*9,l+p.w-7,y-18+i*9,0x76684e,1.5);line(g,l+i*p.w/5,y-18,l+i*p.w/5,b,0xdec39a,1.5);}
  g.lineStyle(4,0x685f49);g.strokeEllipse(x,y-22,p.w*.65,45);
  for(const dx of [-18,0,18]){oval(g,x+dx,y-18,19,20,0xd6c7a4);line(g,x+dx,y-24,x+dx-6,y-39,0x6b966b,4);}
 }else if(p.kind==='postal'){
  furniture(g,p);for(let i=0;i<3;i++)envelope(g,l+15+i*3,b-72-i*3,44);beam(g,l+39,b-80,l+39,b-44,3,0xc89277);
  jar(g,x+45,b-65,0x749a9b,.6);line(g,x+45,b-86,x+54,b-110,INK,2);poly(g,[[x+49,b-103],[x+61,b-116],[x+61,b-107],[x+53,b-97]],0xe5dfbf,1);
 }else if(p.kind==='noticeboard'){
  for(const dx of [-p.w*.4,p.w*.4])beam(g,x+dx,b,x+dx,b-100,7);
  poly(g,[[l,b-109],[l+p.w,b-106],[l+p.w-3,b-33],[l+2,b-35]],0xb49471);beam(g,l,b-109,l+p.w,b-106,7);
  paper(g,l+10,b-96,50,45);envelope(g,l+63,b-93,27);paper(g,l+65,b-64,24,19);
  line(g,l+20,b-82,l+43,b-69,0xb05f57,2);line(g,l+43,b-69,l+73,b-80,0xb05f57,2);for(const [xx,yy] of [[20,-82],[43,-69],[73,-80]]){g.fillStyle(0xa74f4d);g.fillCircle(l+xx,b+yy,3);}
 }else if(p.kind==='parcels'){
  parcel(g,x,y,p.w,p.h,40);parcel(g,x-12,y-40,p.w*.66,p.h*.66,35);parcel(g,x+15,y-74,p.w*.42,p.h*.45,26);
 }
 return [{g,o:{...p}}];
}
export function drawNpcPortal(scene,p){
 if(p.id==='drizzle-exit')return [];
 if(p.id!=='hazel-exit')return [drawDoor(scene,{...p,y:p.y-10})];
 const floor=scene.add.graphics().setDepth(-650);poly(floor,[[p.x-63,p.y+24],[p.x+63,p.y+24],[p.x+60,p.y-37],[p.x-57,p.y-40]],0x3f6258);
 const g=scene.add.graphics().setDepth(p.y+43);ladder(g,p.x,p.y+30,98,80);for(const dx of [-66,66]){line(g,p.x+dx,p.y+24,p.x+dx,p.y-93,0xd8c89c,3);oval(g,p.x+dx,p.y-90,13,13,0x9c8e65);}
 return [{g,o:{...p}}];
}
export function drawInteriorResident(g,o){
 const x=o.x,y=o.y,otter=o.species==='otter',mole=o.species==='mole';
 g.fillStyle(0x294446,.2);g.fillEllipse(x,y+4,50,17);
 if(!otter&&!mole){oval(g,x-20,y-28,34,61,0xb17753);oval(g,x-22,y-34,20,37,0xd4a575);}
 if(otter)poly(g,[[x-13,y-5],[x-34,y+3],[x-42,y-7],[x-28,y-19],[x-13,y-21]],0x8d7661);
 oval(g,x,y-21,otter?31:40,41,mole?0x82796c:otter?0x9f8870:0xb7845c);
 for(const dx of [-13,13])oval(g,x+dx,y,15,10,mole?0xb6a48a:0x8b7156);
 const headY=y-46;for(const dx of [-12,12])oval(g,x+dx,headY-10,mole?6:otter?10:12,mole?6:otter?10:20,mole?0x7d7264:0xa47959);
 oval(g,x,headY,35,31,mole?0x8c8171:otter?0xb29b7d:0xc08e61);
 oval(g,x+4,headY+7,mole?29:24,15,0xd9c3a0);oval(g,x+10,headY+3,mole?13:8,7,0x494540);
 g.fillStyle(INK);g.fillCircle(x-6,headY-2,2);g.fillCircle(x+9,headY-3,2);
 if(otter)for(const dx of [-1,1])for(let i=0;i<2;i++)line(g,x+dx*10,headY+7,x+dx*23,headY+4+i*6,INK,1);
 if(mole){for(const dx of [-17,17]){oval(g,x+dx,y-7,17,12,0xc4b397);for(let i=0;i<3;i++)line(g,x+dx-5+i*5,y-6,x+dx-6+i*5,y+1,0xe9d9b5,2);}poly(g,[[x-16,y-31],[x+17,y-31],[x+16,y-8],[x-15,y-8]],0x5d8d86);line(g,x-4,y-23,x+9,y-23,0xd2bd87,2);}
 else{beam(g,x-15,y-32,x+16,y-33,6,otter?0x7fa5a6:0xb56e5f);if(!otter){poly(g,[[x+9,y-27],[x+23,y-21],[x+19,y-4],[x+5,y-9]],0x826b52);envelope(g,x+8,y-21,12);}}
}
export function drawHutExterior(scene,p){
 const g=scene.add.graphics().setDepth(p.y+p.h/2),x=p.x,b=p.y+p.h/2,l=x-p.w/2;
 box(g,x,p.y,p.w,p.h,95,0x7eaaa5);
 for(let i=1;i<6;i++)line(g,l+i*p.w/6,b-86,l+i*p.w/6+3,b-3,0x507f7e,2);
 poly(g,[[l-13,b-95],[x-10,b-152],[l+p.w+16,b-91],[l+p.w+10,b-75],[l-14,b-80]],0x697f83);
 for(let i=0;i<5;i++)line(g,l+i*35,b-96,x-10+i*15,b-133,0x9baea4,2);
 poly(g,[[x-27,b],[x+29,b],[x+25,b-75],[x-31,b-78]],0x304e4a);beam(g,x-32,b,x-35,b-81,8);beam(g,x+32,b,x+28,b-79,8);beam(g,x-35,b-81,x+28,b-79,9);
 windowView(g,l+27,b-39,34,31,true);beam(g,x-39,b+3,x+42,b+4,9,0xb4b99b);
 return true;
}
