import {poly,line,beam,box} from './InteriorScenery.js';
import {groundDepth,shadow} from './ForestPresentation.js';
// Artwork only. Collision still comes from original map footprints.
export const FOREST_ART_KINDS=new Set(['burrow','treehouse','workshop','shelter','building','ruin','cart','desk','bench','sign','notice','barrel']);
export function forestProp(scene,p){
 if(!FOREST_ART_KINDS.has(p.kind))return null;
 const x=p.x,b=p.y+p.h/2,frame={burrow:'shop',treehouse:'treehouse',workshop:'workshop',shelter:'shelter',building:'gate',ruin:'ruin'}[p.kind];
 if(frame&&scene.textures?.exists('forest-landmarks')){
  const width=Math.max(180,p.w*1.35),height=frame==='treehouse'?width*1.38:frame==='gate'?width*.95:width*.95;
  const g=scene.add.image(x,b+4,'forest-landmarks',frame).setOrigin(.5,.96).setDisplaySize(width,height).setDepth(b);
  shadow(scene,x,b,width*.65,28);
  const view={g,o:{...p,w:width,visualHeight:height}};
  if(p.id==='bramble-shop'&&scene.textures.getPixelAlpha){
   // The rectangle encloses transparent roof corners and side margins.
   // Fade only when an opaque part of the workshop is in front of a bird.
   const left=g.x-width*g.originX,top=g.y-height*g.originY;
   const frameWidth=g.frame.realWidth,frameHeight=g.frame.realHeight;
   view.alphaFor=birds=>birds.some(bird=>{
    if(groundDepth(bird)>=b||bird.x<left-12||bird.x>left+width+12||bird.y<top)return false;
    return [-10,0,10].some(dx=>[24,46,68].some(dy=>{
     const px=Math.floor((bird.x+dx-left)*frameWidth/width);
     const py=Math.floor((bird.y-dy-top)*frameHeight/height);
     return scene.textures.getPixelAlpha(px,py,'forest-landmarks',frame)>135;
    }));
   })?.48:1;
  }
  return view;
 }
 if(['desk','cart'].includes(p.kind)&&scene.textures?.exists('workshop-ink')){
  const w=p.w*1.25,h=Math.max(100,w*.85),g=scene.add.image(x,b,'workshop-ink',p.kind==='cart'?'cart':'bench').setOrigin(.5,.96).setDisplaySize(w,h).setDepth(b);shadow(scene,x,b,p.w,22);return {g,o:{...p,w,visualHeight:h}};
 }
 const g=scene.add.graphics().setDepth(b);shadow(scene,x,b,p.w+10,18);
 if(['sign','notice'].includes(p.kind)){
  beam(g,x+2,b,x-4,b-87,9);poly(g,[[x-45,b-87],[x+37,b-90],[x+49,b-69],[x+39,b-48],[x-45,b-52]],0xb19763);
  line(g,x-26,b-68,x+23,b-68,0x394c3b,4);line(g,x+13,b-77,x+23,b-68,0x394c3b,4);line(g,x+23,b-68,x+13,b-59,0x394c3b,4);
  if(p.id==='noticeboard'){poly(g,[[x-29,b-82],[x+5,b-80],[x+2,b-56],[x-31,b-57]],0xe4d4ad);line(g,x-23,b-75,x-4,b-73,0x706c51,2);}
 }else if(p.kind==='bench'){
  for(const dx of [-p.w*.35,p.w*.35]){beam(g,x+dx,b,x+dx+3,b-31,9);beam(g,x+dx,b-25,x+dx-3,b-72,7);}
  poly(g,[[x-p.w/2,b-38],[x+p.w/2-3,b-43],[x+p.w/2+9,b-26],[x-p.w/2+2,b-22]],0xb08b53);
  poly(g,[[x-p.w/2,b-74],[x+p.w/2,b-79],[x+p.w/2+1,b-60],[x-p.w/2+2,b-55]],0x907247);
 }else if(p.kind==='barrel'){
  poly(g,[[x-p.w*.4,b-48],[x+p.w*.4,b-50],[x+p.w*.52,b-24],[x+p.w*.4,b],[x-p.w*.4,b+1],[x-p.w*.52,b-22]],0x9b7b4c);
  g.fillStyle(0xb49864);g.fillEllipse(x,b-48,p.w*.8,16);g.lineStyle(2,0x34382d);g.strokeEllipse(x,b-48,p.w*.8,16);
  for(const dy of [-34,-10]){line(g,x-p.w*.46,b+dy,x+p.w*.46,b+dy-2,0x526257,5);}line(g,x,b-43,x+2,b-3,0x6f583e,2);
 }else {return null;}
 return {g,o:{...p,visualHeight:p.kind==='barrel'?60:95}};
}
