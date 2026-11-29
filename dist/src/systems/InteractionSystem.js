export function segmentIntersectsBox(a,b,box){
 let low=0,high=1;for(const axis of ['x','y']){const half=(axis==='x'?box.w:box.h)/2,min=box[axis]-half,max=box[axis]+half,d=b[axis]-a[axis];if(Math.abs(d)<1e-8){if(a[axis]<min||a[axis]>max)return false;continue;}let u=(min-a[axis])/d,v=(max-a[axis])/d;if(u>v)[u,v]=[v,u];low=Math.max(low,u);high=Math.min(high,v);if(low>high)return false;}return high>.001&&low<.999;
}
const sameBox=(a,b)=>a===b||a.source===b||(a.id&&a.id===b.id)||(a.x===b.x&&a.y===b.y&&a.w===b.w&&a.h===b.h);
export class InteractionSystem {
 constructor(){this.objects=[];this.claimed=new Set();}
 register(object){object.id??=`interaction-${this.objects.length}`;if(this.objects.some(o=>o.id===object.id))throw new Error(`Duplicate interaction ID: ${object.id}`);this.objects.push(object);return object;}
 beginFrame(){this.claimed.clear();}
 nearest(player,action='interact',context={}){
  return this.objects.filter(o=>o.available?.(player,context)!==false&&(o.actions?.[action]||(action==='interact'&&o.onInteract))).map(object=>{
   const point={x:Math.max(object.x-(object.w??0)/2,Math.min(player.x,object.x+(object.w??0)/2)),y:Math.max(object.y-(object.h??0)/2,Math.min(player.y,object.y+(object.h??0)/2))};
   const d=Math.hypot(player.x-point.x,player.y-point.y);const direction={x:object.x-player.x,y:object.y-player.y};const length=Math.hypot(direction.x,direction.y)||1;
   const facing=action!=='peck'||((direction.x*(player.facing?.x??0)+direction.y*(player.facing?.y??-1))/length>.65);
   const visible=!(context.blockers??[]).some(s=>!sameBox(object,s)&&segmentIntersectsBox(player,point,s));return {object,d,valid:facing&&visible};
  }).filter(v=>v.valid&&v.d<(action==='peck'?70:v.object.range??85)).sort((a,b)=>a.d-b.d||(b.object.priority??0)-(a.object.priority??0)||a.object.id.localeCompare(b.object.id))[0]?.object??null;
 }
 execute(player,action='interact',context={},target=this.nearest(player,action,context)){
  if(!target||target.available?.(player,context)===false)return {success:false,feedback:action==='peck'?'Face a marked breakable crate and move closer.':'Nothing in reach. Move closer to a labeled object or NPC; look for your interaction prompt.'};
  if(target.exclusive&&this.claimed.has(target.id))return {success:false,feedback:'Your friend is already using that object.'};
  if(target.exclusive)this.claimed.add(target.id);
  const handler=target.actions?.[action]??target.onInteract;const result=handler(player,context)??{success:true};if(result.success===false)this.claimed.delete(target.id);return {...result,target,targetId:target.id};
 }
 interact(player,context={}){const result=this.execute(player,'interact',context);return result.target??null;}
}
