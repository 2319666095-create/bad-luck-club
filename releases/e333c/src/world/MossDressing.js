// Small hand-inked details are floor/wall dressing only; no registry or collision changes.
const ink=0x302d29;
function shape(g,pts,c){g.fillStyle(c);g.fillPoints(pts.map(([x,y])=>({x,y})),true);g.lineStyle(2,ink,.8);g.strokePoints(pts.map(([x,y])=>({x,y})),true);}
function scraps(g,x,y){for(const [dx,dy,a] of [[0,0,0],[16,13,6],[-18,18,-5]])shape(g,[[x+dx-25,y+dy],[x+dx+20,y+dy+a-4],[x+dx+23,y+dy+a+5],[x+dx-23,y+dy+8]],0x9c7b4c);g.lineStyle(3,0x66746b);g.lineBetween(x+26,y+17,x+48,y+7);g.strokeEllipse(x+48,y+7,10,10);}
export function drawMossYard(scene){
 const floor=scene.add.graphics().setDepth(-640);scraps(floor,780,2030);scraps(floor,1260,2070);
 // Worn irregular stepping stones lead to the unchanged front-door trigger.
 for(const [x,y,w] of [[938,1873,29],[982,1915,36],[946,1950,28]])shape(floor,[[x-w,y],[x-13,y-10],[x+w,y-6],[x+w+3,y+7],[x-8,y+11]],0x939178);
 const sign=scene.add.graphics().setDepth(1825);shape(sign,[[850,1673],[927,1669],[932,1707],[848,1712]],0xb99a61);sign.lineStyle(3,ink);sign.lineBetween(864,1670,864,1656);sign.lineBetween(916,1669,916,1653);sign.lineStyle(5,0x52695a);sign.lineBetween(874,1697,904,1684);sign.strokeEllipse(906,1682,16,16);
 return [{g:sign,o:{x:890,y:1775,w:80,h:20,visualHeight:130}}];
}
export function drawMossRoomDressing(scene){
 const floor=scene.add.graphics().setDepth(-640);scraps(floor,920,716);scraps(floor,250,242);
 // Entrance mat is separate from living rug and workshop stain, leaving the path open.
 shape(floor,[[550,767],[724,772],[716,805],[545,802]],0x6e7c58);floor.lineStyle(2,0xc1ae7a);for(let x=559;x<710;x+=18)floor.lineBetween(x,777,x-3,794);
 const wall=scene.add.graphics().setDepth(160);
 // A practical hanging tool rail and oilcloth: recognizable silhouettes, sparse detail.
 shape(wall,[[548,108],[710,105],[712,118],[549,122]],0x947247);
 for(const [x,h] of [[569,34],[611,26],[653,37],[690,28]]){wall.lineStyle(5,0xb2b3a0);wall.lineBetween(x,119,x-3,119+h);wall.lineStyle(4,ink);wall.strokeEllipse(x,121,10,10);}
 shape(wall,[[778,99],[817,102],[814,149],[801,144],[786,150]],0x8e955d);
 // Warm local pool around the workbench, not a whole-room sepia filter.
 const light=scene.add.graphics().setDepth(-820);for(let i=4;i>0;i--){light.fillStyle(0xffcf75,.025);light.fillEllipse(988,651,110+i*35,65+i*22);}
 // Paired boots by the entrance, outside the interaction footprint.
 const boots=scene.add.graphics().setDepth(804);for(const x of [784,805])shape(boots,[[x,771],[x+12,772],[x+10,790],[x+22,796],[x+19,804],[x-3,802]],0x5c6652);
}
