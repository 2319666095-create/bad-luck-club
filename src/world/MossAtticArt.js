// W1.2D.6-R2: official Attic presentation; no collision, quest or save changes.
import {preloadAtticSprites,drawMossBalance,STATES} from './MossArtPreview.js';
export const ATTIC_ART_KEY='moss-attic-registered';
export const usesAtticArt=def=>def?.id==='moss-attic'&&!def.mossArtPreview;
export function preloadMossAttic(scene){
 if(!usesAtticArt(scene.def))return;
 if(!scene.textures.exists(ATTIC_ART_KEY))scene.load.image(ATTIC_ART_KEY,new URL('../../assets/environments/moss_attic_background.jpg',import.meta.url).href);
 preloadAtticSprites(scene);
}
export function drawMossAttic(scene){
 if(!usesAtticArt(scene.def))return false;
 const image=scene.textures.get(ATTIC_ART_KEY).getSourceImage();
 if(image.width!==2560||image.height!==2080)throw Error('Moss Attic background must be 2560 x 2080');
 const art=scene.add.image(0,0,ATTIC_ART_KEY).setOrigin(0,0).setDisplaySize(1280,1040).setDepth(-10000);
 scene.renderLayers.track('Moss Attic / registered static background',art);
 // Reuse the approved independent parts, neutral visual state only.
 // Existing gameplay remains inspection-only; no puzzle state or rewards are added.
 drawWeightDisplay(scene);
 drawMossBalance(scene,STATES.A,{maps:false,storedDepth:490});
 return true;
}

export function drawWeightDisplay(scene){
 // A shallow floor-mounted display tray, not a new blocking table.
 // Its four slots keep the existing weight foot anchors and puzzle approach clear.
 const g=scene.add.graphics().setDepth(489);
 g.fillStyle(0x24180f,.22).fillEllipse(650,499,320,16);
 g.fillStyle(0x65492b).fillPoints([{x:499,y:482},{x:794,y:482},{x:807,y:497},{x:493,y:497}],true);
 g.lineStyle(2,0xa7844d).strokePoints([{x:499,y:482},{x:794,y:482},{x:807,y:497},{x:493,y:497}],true);
 g.fillStyle(0x47311d).fillRect(493,497,314,6);
 for(const x of [530,610,690,770]){g.lineStyle(1,0xc2a16b,.8).strokeEllipse(x,490,42,9);}
 scene.renderLayers.track('Moss Attic / weight display tray',g);
}
// Texture alpha is retained; only the universal whole-prop fade is bypassed.
// Full-frame coordinates are unchanged across all three pieces.
export function atticLiftLayer(x,y){
 return y>=340&&x>=122&&x<=390?'deck':y>=305&&(x<122||x>390)?'front':'back';
}
export function splitAtticLiftPixels(data,width,height){
 if(data.length!==width*height*4)throw Error('Invalid lift RGBA dimensions');
 const layers=Object.fromEntries(['deck','back','front'].map(name=>[name,new Uint8ClampedArray(data.length)]));
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){const i=(y*width+x)*4;layers[atticLiftLayer(x,y)].set(data.subarray(i,i+4),i);}
 return layers;
}
export function drawAtticLift(scene,p){
 const atlas=scene.textures.get('workshop-ink'),frame=atlas.get('lift'),source=atlas.getSourceImage();
 const canvas=document.createElement('canvas');canvas.width=frame.cutWidth;canvas.height=frame.cutHeight;
 const ctx=canvas.getContext('2d',{willReadFrequently:true});
 ctx.drawImage(source,frame.cutX,frame.cutY,frame.cutWidth,frame.cutHeight,0,0,frame.cutWidth,frame.cutHeight);
 const pixels=ctx.getImageData(0,0,canvas.width,canvas.height),bounds={left:canvas.width,right:-1,top:canvas.height,bottom:-1};
 for(let y=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++)if(pixels.data[(y*canvas.width+x)*4+3]>=32){
  bounds.left=Math.min(bounds.left,x);bounds.right=Math.max(bounds.right,x);bounds.top=Math.min(bounds.top,y);bounds.bottom=Math.max(bounds.bottom,y);
 }
 if(bounds.right<bounds.left)throw Error('Empty existing lift frame');
 const foot={x:p.x,y:p.y+45},scale=215/(bounds.right-bounds.left+1),origin={x:(bounds.left+bounds.right)/2/canvas.width,y:bounds.bottom/canvas.height};
 const layers=splitAtticLiftPixels(pixels.data,canvas.width,canvas.height),views=[];
 for(const layer of ['deck','back','front']){
  const key='moss-attic-lift-'+layer;
  if(!scene.textures.exists(key)){
   const texture=scene.textures.createCanvas(key,canvas.width,canvas.height),out=texture.getContext().createImageData(canvas.width,canvas.height);
   out.data.set(layers[layer]);
   texture.getContext().putImageData(out,0,0);texture.refresh();
  }
  const depth=layer==='deck'?-650:layer==='back'?p.y-45:foot.y;
  const g=scene.add.image(foot.x,foot.y,key).setOrigin(origin.x,origin.y).setScale(scale).setDepth(depth).setAlpha(1);
  scene.renderLayers.track('Moss Attic / lift '+layer+' (opaque)',g);
  views.push({g,o:{x:p.x,y:foot.y,w:215,h:0},alphaFor:()=>1});
 }
 return views;
}
