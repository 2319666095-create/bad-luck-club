import {captureLayer} from './RenderLayers.js';
// Tiled is the single layout source for this bounded part of the existing forest.
export const properties=o=>Object.fromEntries((o.properties??[]).map(p=>[p.name,p.value]));
export function inMossLayout(o){return o.x>=480&&o.x<1760&&o.y>=1200&&o.y<2560;}
export function layoutGeometry(geometry,map){
 if(!map)return geometry;
 const collision=map.layers.find(l=>l.name==='Collisions').objects;
 const keys=new Set(collision.map(o=>properties(o).sourceKey));
 const solids=geometry.solids.filter(s=>!keys.has(JSON.stringify([s.id??'',s.x,s.y,s.w,s.h])));
 solids.push(...collision.map(o=>({id:o.name,x:o.x+o.width/2,y:o.y+o.height/2,w:o.width,h:o.height})));
 const unique=[...new Map(solids.map(s=>[JSON.stringify([s.id??'',s.x,s.y,s.w,s.h]),s])).values()];
 return {...geometry,solids:unique};
}
export function drawMossLayout(scene,map){
 if(!map)return [];
 // Visible Tiled layers own local terrain, paths and placed art. Hidden metadata stays out of the display list.
 const views=[],frames={3:['forest-ink','crooked'],4:['forest-ink','tall'],5:['forest-ink','branching'],6:['forest-ink','sapling'],7:['forest-ink','burrow'],8:['forest-ink','shrub'],9:['workshop-ink','bench'],10:['workshop-ink','cart']};
 const textures=new Map();
 for(const set of map.tilesets??[])for(const tile of set.tiles??[]){
  const {texture,frame}=properties(tile);
  if(texture)textures.set(set.firstgid+tile.id,[texture,frame]);
 }
 for(const layer of map.layers){
  const layerProps=properties(layer);
  if(!layer.visible||layer.type==='tilelayer'||layerProps.runtimeRender===false)continue;
  captureLayer(scene,`Tiled / ${map.layers.some(l=>l.name==='Terrain')?'Moss':'Woodland'} / ${layer.name}`,()=>{
  if(scene.def?.id==='woodland'&&layer.name==='Western landmarks'&&scene.textures.exists('drizzle-hut-creek')){
   // Creek's upper-right pool now meets the wheel outlet while staying clear of the south door path.
   scene.add.image(4880,1695,'drizzle-hut-creek').setOrigin(.5,1).setDisplaySize(320,186.33).setDepth(1690);
  }
  if(layer.type==='imagelayer'){
   const {texture,worldWidth,worldHeight}=layerProps;
   const key=texture??(layer.image==='../pass/trail.webp'?'pass-trail.webp':null);
   if(key){const image=scene.add.image(layer.offsetx??layer.x,layer.offsety??layer.y,key).setOrigin(0).setDepth(-9997);if(worldWidth)image.setDisplaySize(worldWidth,worldHeight);
    if(layerProps.cropTop)image.setCrop(0,layerProps.cropTop,image.width,image.height-layerProps.cropTop);}
  }
  if(layer.type!=='objectgroup')return;
  for(const o of layer.objects){if(!o.visible)continue;const p=properties(o);
   if(o.gid){const hut=scene.def?.id==='woodland'&&p.sourceId==='hollow-door'&&scene.textures.exists('drizzle-hut-exterior');
    const [key,frame]=hut?['drizzle-hut-exterior']:textures.get(o.gid)??frames[o.gid-(map.tilesets?.find(t=>t.objectalignment==='bottom')?.firstgid??1)+1]??[];if(!key)continue;
    const width=hut?360:o.width,height=hut?300:o.height;
    const animated=key==='west-river'&&scene.anims;
    const visual=animated?scene.add.sprite(o.x,o.y,key,0):scene.add.image(o.x,o.y,key,frame);
    if(animated){
     if(!scene.anims.exists('western-river-flow'))scene.anims.create({key:'western-river-flow',frames:scene.anims.generateFrameNumbers(key,{start:0,end:5}),frameRate:7,repeat:-1});
     visual.play('western-river-flow');
    }
    const art=visual.setOrigin(.5,1).setDisplaySize(width,height).setDepth(p.depth??(p.background?-800:o.y)).setRotation((o.rotation??0)*Math.PI/180);
    if(p.tint)art.setTint(parseInt(p.tint.slice(1),16));
    if(!p.background&&p.depth===undefined){
     if(layerProps.contactShadow){const shadow=scene.add.graphics().setDepth(-610);shadow.fillStyle(0x172a22,.18);shadow.fillEllipse(o.x+8,o.y+3,width*.42,24);}
     views.push({g:art,o:{x:o.x,y:o.y,w:width,h:0,visualHeight:height,occlusionPadding:textures.has(o.gid)?-12:undefined}});
    }
   }
  }
  });
 }
 return views;
}
