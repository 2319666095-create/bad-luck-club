export function bubblePosition(anchor,viewport,size){
 const margin=12,w=Math.min(size.width,viewport.width-margin*2),h=Math.min(size.height,viewport.height-margin*2);
 return {left:Math.max(margin,Math.min(viewport.width-w-margin,anchor.x-w*.7)),top:Math.max(margin,Math.min(viewport.height-h-margin,anchor.y-h-20))};
}
export function dialogueAnchor(scene,speaker){
 const index=String(speaker).toLowerCase()==='peb'?1:String(speaker).toLowerCase()==='pip'?0:null;
 const p=index===null?scene?.dialogueActors?.[speaker]:scene?.players?.[index],camera=scene?.cameras?.main;
 if(!p||!camera)return null;
 if(camera.matrix?.transformPoint)return camera.matrix.transformPoint(p.x-camera.scrollX,p.y-65-camera.scrollY);
 return {x:(camera.x??0)+(p.x-camera.scrollX)*camera.zoom,y:(camera.y??0)+(p.y-65-camera.scrollY)*camera.zoom};
}
