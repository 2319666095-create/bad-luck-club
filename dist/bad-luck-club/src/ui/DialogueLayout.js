const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));

export function bubblePosition(anchor,viewport,size,players=[]){
 const margin=12,gap=10;
 const w=Math.min(size.width,viewport.width-margin*2),h=Math.min(size.height,viewport.height-margin*2);
 const spaceAbove=anchor.y-h-gap>=margin;
 const spaceBelow=anchor.y+gap+h<=viewport.height-margin;
 const score=box=>players.filter(p=>p.x+18>box.left&&p.x-18<box.left+w&&p.y+60>box.top&&p.y<box.top+h).length;
 const boxes=[];
 for(const below of (spaceAbove&&spaceBelow?[false,true]:[!spaceAbove&&spaceBelow])){
  const top=clamp(below?anchor.y+gap:anchor.y-h-gap,margin,viewport.height-h-margin);
  for(const flip of [anchor.x<viewport.width/2,anchor.x>=viewport.width/2]){
   const tail=flip ? .15 : .85;
   const left=clamp(anchor.x-w*tail,margin,viewport.width-w-margin);
   boxes.push({left,top,below,flip,tether:Math.abs(left+w*tail-anchor.x)});
  }
 }
 return boxes.sort((a,b)=>score(a)-score(b)||Number(a.below)-Number(b.below)||a.tether-b.tether)[0];
}

export function dialogueAnchor(scene,speaker){
 const camera=scene?.cameras?.main;
 const name=String(speaker??'').toLowerCase();
 const index=name==='peb'?1:name==='pip'?0:null;
 const tracked=scene?.dialogueActors?.[speaker];
 const resident=()=>scene?.def?.objects?.find(o=>o.type==='npc'&&(o.id===name||o.id===name+'-inside'||o.label?.split(' · ')[0].toLowerCase()===name)&&scene.worldObjects?.visible(o)!==false);
 const actor=index===null?(tracked??resident()):scene?.players?.[index];
 if(!actor||!camera)return null;
 const art=actor.sprite??(name==='moss'?scene.mossArt:scene.renderer?.objectViews?.get(actor.id)?.art);
 const x=art?.x??actor.x;
 const y=art?art.y-art.displayHeight*art.originY:actor.y-(name==='mushroom'?80:90);
 if(camera.matrix?.transformPoint)return camera.matrix.transformPoint(x-camera.scrollX,y-camera.scrollY);
 return {x:(camera.x??0)+(x-camera.scrollX)*camera.zoom,y:(camera.y??0)+(y-camera.scrollY)*camera.zoom};
}
