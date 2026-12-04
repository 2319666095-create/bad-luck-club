import {CARDS,equipped} from './CardData.js';
import {overlaps,moveBody} from '../systems/physics.js';
const length=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function visibleSegment(a,b,solids,radius=0){
 const steps=Math.max(1,Math.ceil(length(a,b)/5));for(let i=0;i<=steps;i++){const t=i/steps,p={x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,w:Math.max(1,radius*2),h:Math.max(1,radius*2)};if(solids.some(s=>overlaps(p,s)))return false;}return true;
}
export function nearestTarget(origin,targets,solids,range){return targets.filter(t=>t.valid!==false&&(t.kind==='enemy'||t.kind==='environment')&&(t.hp===undefined||t.hp>0)&&length(origin,t)<=range&&visibleSegment(origin,t,solids.filter(s=>s.id!==t.id))).sort((a,b)=>length(origin,a)-length(origin,b))[0]??null;}
export class CardSystem {
 constructor(state,players,{targets=()=>[],solids=()=>[],now=()=>Date.now(),hit=()=>{}}={}){Object.assign(this,{state,players,targets,solids,now,hit});this.fans=[{open:false,index:0,latch:false},{open:false,index:0,latch:false}];this.projectiles=[];this.clouds=[];this.messages=[null,null];}
 close(){this.fans.forEach(f=>f.open=false);}
 cast(i,copy){const def=CARDS[copy?.cardId],time=this.now();if(!def||copy.owner!==i||copy.readyAt>time)return false;
  const p=this.players[i],target=nearestTarget(p,this.targets(),this.solids(),def.effect.range);
  if(!target){this.messages[i]={text:'No target',until:time+1000};return false;}
  if(target.kind==='environment'){this.state.cardGuide??={};this.state.cardGuide.used??=[false,false];this.state.cardGuide.used[i]=true;}
  const d=length(p,target)||1;copy.readyAt=time+def.cooldown*1000;
  this.projectiles.push({x:p.x,y:p.y,dx:(target.x-p.x)/d,dy:(target.y-p.y)/d,remaining:def.effect.range,owner:i,cardId:copy.cardId});return true;
 }
 process(commands,alive=[true,true]){return commands.map((command,i)=>{const c={...command},f=this.fans[i],cards=equipped(this.state,i);
  if(!alive[i]){f.open=false;return {x:0,y:0};}
  if(c.cardFan){f.open=!f.open;f.index=Math.min(f.index,Math.max(0,cards.length-1));f.latch=false;}
  if(!f.open)return c;
  if(Math.hypot(c.x??0,c.y??0)<.3)f.latch=false;
  else if(Math.hypot(c.x??0,c.y??0)>.6&&!f.latch){if(cards.length>1)f.index=(c.x??0)<-.3||(c.y??0)<-.3?0:1;f.latch=true;}
  if(c.cardCancel||(c.interact&&this.cast(i,cards[f.index])))f.open=false;
  return {...c,x:0,y:0,interact:false,interactHeld:false,peck:false,dodge:false,special:false,cancel:false};
 });}
 tick(dt){dt=Math.min(.04,Math.max(0,dt));const solids=this.solids(),targets=this.targets().filter(t=>t.valid!==false&&['enemy','environment'].includes(t.kind));
  this.projectiles=this.projectiles.filter(p=>{const e=CARDS[p.cardId].effect,travel=Math.min(e.speed*dt,p.remaining),steps=Math.max(1,Math.ceil(travel/4));
   for(let n=0;n<steps;n++){p.x+=p.dx*travel/steps;p.y+=p.dy*travel/steps;p.remaining-=travel/steps;
    const target=targets.find(t=>t.valid!==false&&(t.hp===undefined||t.hp>0)&&['enemy','environment'].includes(t.kind)&&overlaps({x:p.x,y:p.y,w:e.projectileRadius*2,h:e.projectileRadius*2},{...t,w:t.w??50,h:t.h??40}));
    if(target){this.clouds.push({x:p.x,y:p.y,radius:e.cloudRadius,life:e.duration,tick:0,owner:p.owner,cardId:p.cardId,mode:'poison',targetId:target.id});this.hit(target,0,'impact');return false;}
    if(solids.some(s=>overlaps({x:p.x,y:p.y,w:e.projectileRadius*2,h:e.projectileRadius*2},s)))return false;
   }return p.remaining>0;
  });
  this.clouds=this.clouds.filter(c=>{const e=CARDS[c.cardId].effect;c.life-=dt;c.tick-=dt;if(c.mode==='poison'&&c.tick<=0){c.tick=e.tick;for(const target of targets)if((target.hp===undefined||target.hp>0)&&length(c,target)<c.radius&&visibleSegment(c,target,solids.filter(s=>s.id!==target.id)))this.hit(target,e.damage,'poison');}return c.life>0;});
 }
 element(i,direction){const p=this.players[i],solids=this.solids();for(const c of this.clouds){const dist=length(p,c)||1,dot=((c.x-p.x)*direction.x+(c.y-p.y)*direction.y)/dist;if(dist>190||dot<-.2||c.mode==='fire'||!visibleSegment(p,c,solids.filter(s=>s.id!==c.targetId)))continue;
  const e=CARDS[c.cardId].effect;
  if(i===0){c.mode='fire';c.life=e.igniteDuration;for(const t of this.targets().filter(t=>t.valid!==false&&['enemy','environment'].includes(t.kind)))if(length(c,t)<c.radius&&visibleSegment(c,t,solids.filter(s=>s.id!==t.id)))this.hit(t,e.igniteDamage,'fire');}
  else {const body={x:c.x,y:c.y,w:12,h:12};moveBody(body,direction.x*e.windDistance,direction.y*e.windDistance,solids.filter(s=>s.id!==c.targetId));c.x=body.x;c.y=body.y;c.radius=Math.min(e.cloudRadius*1.8,c.radius*e.windScale);c.wind=.5;}
 }}
}
