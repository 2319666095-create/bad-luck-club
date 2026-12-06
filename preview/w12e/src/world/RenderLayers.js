// Source visibility is independent of gameplay visibility, alpha and Y depth.
// No Containers: grouping display objects would flatten Phaser's depth sorting.
export class RenderLayers {
 constructor(){this.groups=new Map();this.owned=new WeakSet();}
 capture(scene,name,draw){
  const before=new Set(scene.children?.list??[]);
  try{return draw();}finally{for(const object of scene.children?.list??[])if(!before.has(object))this.track(name,object);}
 }
 track(name,object){
  if(this.owned.has(object)||typeof object.setVisible!=='function')return;
  this.owned.add(object);
  if(!this.groups.has(name))this.groups.set(name,{enabled:true,objects:[]});
  const group=this.groups.get(name),original=object.setVisible,entry={object,requested:object.visible!==false};
  object.setVisible=function(value){entry.requested=Boolean(value);return original.call(this,entry.requested&&group.enabled);};
  entry.apply=()=>original.call(object,entry.requested&&group.enabled);group.objects.push(entry);entry.apply();
 }
 set(name,enabled){const group=this.groups.get(name);if(!group)return;group.enabled=Boolean(enabled);for(const entry of group.objects)entry.apply();}
 list(){return [...this.groups].map(([name,g])=>({name,enabled:g.enabled,count:g.objects.length}));}
}
export function captureLayer(scene,name,draw){scene.renderLayers??=new RenderLayers();return scene.renderLayers.capture(scene,name,draw);}

export function trackLayer(scene,name,object){scene.renderLayers??=new RenderLayers();scene.renderLayers.track(name,object);return object;}
