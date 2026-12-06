import { EXPLORATION as C } from './ExplorationConfig.js';
export const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
export function cameraLayout(viewWidth,viewHeight,worldWidth,worldHeight){
 const zoom=Math.max(clamp(Math.min(viewWidth/1120,viewHeight/760),.6,1.5),viewWidth/worldWidth,viewHeight/worldHeight);
 const width=viewWidth/zoom,height=viewHeight/zoom;
 return {zoom,width,height,limits:{x:Math.max(120,Math.min(650,width-220)),y:Math.max(100,Math.min(390,height-270))}};
}
export function followCenter(current,players,layout,world,dt,instant=false){
 const target={x:(players[0].x+players[1].x)/2,y:(players[0].y+players[1].y)/2-20};
 const blend=instant?1:1-Math.exp(-C.followResponse*Math.min(dt,.05));let x=current.x+(target.x-current.x)*blend,y=current.y+(target.y-current.y)*blend;
 const minX=Math.max(...players.map(p=>p.x))+75-layout.width/2,maxX=Math.min(...players.map(p=>p.x))-75+layout.width/2;
 const minY=Math.max(...players.map(p=>p.y))+100-layout.height/2,maxY=Math.min(...players.map(p=>p.y))-100+layout.height/2;
 if(minX<=maxX)x=clamp(x,minX,maxX);if(minY<=maxY)y=clamp(y,minY,maxY);
 return {x:clamp(x,layout.width/2,world.width-layout.width/2),y:clamp(y,layout.height/2,world.height-layout.height/2)};
}
export function desiredZoom(w,h,world,players){
 const base=cameraLayout(w,h,world.width,world.height).zoom;
 const fit=Math.min(w/(Math.abs(players[0].x-players[1].x)+C.cameraPaddingX*2),h/(Math.abs(players[0].y-players[1].y)+C.cameraPaddingY*2));
 const distance=Math.hypot(players[0].x-players[1].x,players[0].y-players[1].y);
 const exploration=base/(1+Math.max(0,distance-C.comfortableDistance)/C.zoomDistance*.6);
 return Math.max(w/world.width,h/world.height,Math.min(base,Math.max(C.minZoom,Math.min(fit,exploration))));
}
export function approachZoom(current,target,dt){return current+(target-current)*(1-Math.exp(-C.zoomResponse*Math.min(dt,.05)));}
export class CameraController {
 constructor(scene,world,players){this.scene=scene;this.world=world;this.camera=scene.cameras.main;this.center={x:players[0].x,y:players[0].y};this.resize();this.update(players,0,true);this.onResize=()=>this.resize();scene.scale.on('resize',this.onResize);scene.events.once('shutdown',()=>scene.scale.off('resize',this.onResize));}
 resize(){if(this.scene.roomArtBounds){this.fitBasementRoom();return;}if((this.scene.def?.id==='drizzle-hut'||this.scene.def?.mossArtPreview||this.scene.def?.mossGroundArt||(this.scene.def?.id==='moss-attic'&&!this.scene.def?.mossArtPreview))){this.fitDrizzleRoom();return;}this.layout=cameraLayout(this.scene.scale.width,this.scene.scale.height,this.world.width,this.world.height);const margin=this.scene.def?.tutorial?480:0;this.camera.setBounds(-margin,0,this.world.width+2*margin,this.world.height);this.zoom??=this.layout.zoom;}
 fitDrizzleRoom(){const w=this.scene.scale.width,h=this.scene.scale.height;this.zoom=Math.min(w/this.world.width,h/this.world.height);this.layout={zoom:this.zoom,width:w/this.zoom,height:h/this.zoom};this.camera.setZoom(this.zoom);this.camera.setBounds((this.world.width-this.layout.width)/2,(this.world.height-this.layout.height)/2,this.layout.width,this.layout.height);this.camera.centerOn(this.world.width/2,this.world.height/2);}
 fitBasementRoom(){
  const art=this.scene.roomArtBounds;
  const {width,height}=this.scene.scale;
  this.zoom=Math.min(width/art.width,height/art.height);
  this.layout={zoom:this.zoom,width:width/this.zoom,height:height/this.zoom};
  this.camera.removeBounds();
  this.camera.setZoom(this.zoom);
  this.camera.centerOn(art.centerX,art.centerY);
 }
 update(players,dt,instant=false){
 if(this.scene.roomArtBounds)return;
 if((this.scene.def?.id==='drizzle-hut'||this.scene.def?.mossArtPreview||this.scene.def?.mossGroundArt||(this.scene.def?.id==='moss-attic'&&!this.scene.def?.mossArtPreview))){this.fitDrizzleRoom();return;}
 if(['nib-shop','hazel-treehouse','drizzle-hut'].includes(this.scene.def?.id)){const w=this.scene.scale.width,h=this.scene.scale.height;this.zoom=Math.min(w/this.world.width,h/this.world.height);this.layout={zoom:this.zoom,width:w/this.zoom,height:h/this.zoom};this.camera.setZoom(this.zoom);const x=(this.world.width-this.layout.width)/2,y=(this.world.height-this.layout.height)/2;this.camera.setBounds(x,y,this.layout.width,this.layout.height);this.camera.centerOn(this.world.width/2,this.world.height/2);return;}
 const w=this.scene.scale.width,h=this.scene.scale.height,target=desiredZoom(w,h,this.world,players);
 this.zoom=instant?target:approachZoom(this.zoom,target,dt);
 if(this.scene.def?.tutorial){
   const lowest=Math.max(...players.map(p=>p.y));
   this.zoom=Math.max(w/(this.world.width+960),h/this.world.height,Math.min(this.zoom,h/(lowest+80)));
  }else this.zoom=Math.max(this.zoom,w/this.world.width,h/this.world.height);
 this.layout={zoom:this.zoom,width:w/this.zoom,height:h/this.zoom};this.camera.setZoom(this.zoom);
 this.center=followCenter(this.center,players,this.layout,this.world,dt,instant);if(this.scene.def?.tutorial){
  // Look up the approach, keeping the southern bird inside the viewing area.
  const safeBottom=Math.max(...players.map(p=>p.y))+70-this.layout.height/2;
  const focusY=clamp(Math.max(safeBottom,this.layout.height/2+4),this.layout.height/2,this.world.height-this.layout.height/2);
  this.camera.centerOn(this.layout.width>=this.world.width?this.world.width/2:this.center.x,focusY);
  return;
 }
 this.camera.setScroll(this.center.x-this.scene.scale.width/(2*this.layout.zoom),this.center.y-this.scene.scale.height/(2*this.layout.zoom));}
 get limits(){return {x:C.separationX,y:C.separationY};}
}
