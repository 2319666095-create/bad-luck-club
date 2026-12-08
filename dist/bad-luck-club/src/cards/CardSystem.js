import {CARDS,activeCardSlots,CARD_SLOTS} from './CardData.js';
import {overlaps,moveBody} from '../systems/physics.js';
import {allyEffect,fateDamage} from './FateAbilities.js';
const castCue={
 feather_shot:'featherCast',thorn_burst:'thornCast',falling_acorn:'acornCast',
 feather_guard:'guardCast',forest_remedy:'remedyCast',curse_reversal:'curseCast',
};
const length=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function visibleSegment(a,b,solids,radius=0){
 const steps=Math.max(1,Math.ceil(length(a,b)/5));for(let i=0;i<=steps;i++){const t=i/steps,p={x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,w:Math.max(1,radius*2),h:Math.max(1,radius*2)};if(solids.some(s=>overlaps(p,s)))return false;}return true;
}
export function nearestTarget(origin,targets,solids,range){return targets.filter(t=>t.valid!==false&&(t.kind==='enemy'||t.kind==='environment')&&(t.hp===undefined||t.hp>0)&&length(origin,t)<=range&&visibleSegment(origin,t,solids.filter(s=>s.id!==t.id))).sort((a,b)=>length(origin,a)-length(origin,b))[0]??null;}
export class CardSystem {
 constructor(state,players,{targets=()=>[],solids=()=>[],now=()=>Date.now(),hit=()=>{},cue=()=>{},slots=i=>activeCardSlots(state,i),visualOnly=false,peckClosesHand=false,combat=null}={}){Object.assign(this,{state,players,targets,solids,now,hit,cue,slots,visualOnly,peckClosesHand,combat});this.fans=(state.selectedCardSlots??=[0,0]).map(index=>({open:false,index,latch:false,partner:false}));this.projectiles=[];this.clouds=[];this.areas=[];this.effects=[];this.effectEpoch=0;this.messages=[null,null];}
 clearEffects(){this.projectiles=[];this.clouds=[];this.areas=[];this.effects=[];this.effectEpoch++;this.close();}
 close(){this.fans.forEach(f=>{f.open=false;f.latch=false;f.partner=false;});}
 cast(i,copy){
  const def=CARDS[copy?.cardId],time=this.now();
  if(this.visualOnly||!def||copy.owner!==i||!this.slots(i).includes(copy)||copy.readyAt>time)return false;
  if(def.id==='poison_mushroom')return this.castMushroom(i,copy,def,time);
  const battle=this.combat;
  if(!battle||battle.outcome||battle.birds[i]?.hp<=0)return false;
  const p=this.players[i],effect=def.effect;
  const direction=p.facing??{x:0,y:-1};
  if(def.targeting==='ally'){
   const target=this.fans[i].partner?1-i:i;
   if(!allyEffect(def.id,effect,battle.birds[target],battle.time)){
    this.messages[i]={text:battle.birds[target].hp<=0?'Target is down':'Target is at full HP',until:time+1000};
    return false;
   }
   if(def.id==='forest_remedy')this.flash(def.id,this.players[target],.65,{target});
  }else if(def.targeting==='direction'){
   this.projectiles.push({x:p.x,y:p.y,dx:direction.x,dy:direction.y,remaining:effect.range,owner:i,cardId:def.id,damage:fateDamage(def.id,effect,battle.birds[i])});
  }else{
   const origin={x:p.x,y:p.y,w:2,h:2};
   const center={...origin};
   moveBody(center,direction.x*effect.distance,direction.y*effect.distance,this.solids());
   const area={x:center.x,y:center.y,radius:effect.radius,delay:effect.delay,remaining:effect.delay,origin,cardId:def.id,damage:effect.damage};
   if(effect.delay)this.areas.push(area);
   else this.impactArea(area);
  }
  copy.readyAt=time+def.cooldown*1000;
  this.cue(castCue[def.id]);
  return true;
 }
 castMushroom(i,copy,def,time){
  const p=this.players[i],target=nearestTarget(p,this.targets(),this.solids(),def.effect.range);
  if(!target){this.messages[i]={text:'No target',until:time+1000};return false;}
  if(target.kind==='environment'){this.state.cardGuide??={};this.state.cardGuide.used??=[false,false];this.state.cardGuide.used[i]=true;}
  const d=length(p,target)||1;copy.readyAt=time+def.cooldown*1000;
  this.projectiles.push({x:p.x,y:p.y,dx:(target.x-p.x)/d,dy:(target.y-p.y)/d,remaining:def.effect.range,owner:i,cardId:copy.cardId});this.cue('spray');return true;
 }
 flash(cardId, point, duration, extra={}){
  this.effects.push({cardId,x:point.x,y:point.y,remaining:duration,duration,...extra});
 }
 impactArea(area){
  const [ax,ay]=[area.x,area.y],solids=this.solids();
  for(const enemy of new Map(this.targets().filter(t=>t.kind==='enemy'&&t.valid!==false&&t.hp>0).map(t=>[t.id??t,t])).values()){
   if(Math.hypot(ax-enemy.x,ay-enemy.y)<=area.radius&&visibleSegment(area.origin,enemy,solids)&&visibleSegment(area,enemy,solids))this.hit(enemy,area.damage,area.cardId);
  }
  if(area.delay)this.cue('acornImpact');
  this.flash(area.cardId,area,.45,{radius:area.radius});
 }
 process(commands,alive=[true,true],allowFocus=[true,true]){return commands.map((command,i)=>{
  const c={...command},f=this.fans[i];
  if(!alive[i]){f.open=false;return {x:0,y:0};}
  if(!allowFocus[i]||c.connected===false){f.open=false;return c;}
  if(c.cardFan){f.open=!f.open;f.partner=false;f.latch=f.open&&Math.hypot(c.navX??c.x??0,c.navY??c.y??0)>=.3;}
  if(!f.open)return c;
  if(this.peckClosesHand&&c.peck){
   f.open=false;
   f.latch=false;
   return {...c,interact:false,interactHeld:false};
  }
  const x=c.navX??c.x??0,y=c.navY??c.y??0,axis=Math.abs(x)>=Math.abs(y)?x:y;
  if(Math.hypot(x,y)<.3)f.latch=false;
  else if(Math.abs(axis)>.6&&!f.latch){
   const previous=f.index;
   f.index=Math.max(0,Math.min(CARD_SLOTS.active-1,f.index+Math.sign(axis)));
   this.state.selectedCardSlots[i]=f.index;
   if(f.index!==previous){f.partner=false;this.cue('uiMove');}
   f.latch=true;
  }
  const selected=this.slots(i)[f.index];
  if(c.special&&CARDS[selected?.cardId]?.targeting==='ally'){f.partner=!f.partner;this.cue('uiMove');}
  if(c.cardCancel||(c.interact&&this.cast(i,selected))){f.open=false;f.partner=false;}
  return {...c,x:0,y:0,interact:false,interactHeld:false,peck:false,dodge:false,special:false,cancel:false};
 });}
 tick(dt){dt=Math.min(.04,Math.max(0,dt));const solids=this.solids(),targets=this.targets().filter(t=>t.valid!==false&&['enemy','environment'].includes(t.kind));
  this.effects=this.effects.filter(e=>(e.remaining-=dt)>0);
  this.areas=this.areas.filter(area=>{
   area.remaining-=dt;
   if(area.remaining>1e-9)return true;
   this.impactArea(area);
   return false;
  });
  this.projectiles=this.projectiles.filter(p=>{const e=CARDS[p.cardId].effect,travel=Math.min(e.speed*dt,p.remaining),steps=Math.max(1,Math.ceil(travel/4));
   for(let n=0;n<steps;n++){p.x+=p.dx*travel/steps;p.y+=p.dy*travel/steps;p.remaining-=travel/steps;
    const target=targets.find(t=>t.valid!==false&&(t.hp===undefined||t.hp>0)&&['enemy','environment'].includes(t.kind)&&overlaps({x:p.x,y:p.y,w:e.projectileRadius*2,h:e.projectileRadius*2},{...t,w:t.w??50,h:t.h??40}));
    if(p.cardId!=='poison_mushroom'){
     const blocked=solids.some(s=>overlaps({x:p.x,y:p.y,w:e.projectileRadius*2,h:e.projectileRadius*2},s));
     if(!blocked&&target?.kind!=='enemy')continue;
     if(!blocked)this.hit(target,p.damage,p.cardId);
     this.flash(p.cardId,p,.24);
     return false;
    }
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
