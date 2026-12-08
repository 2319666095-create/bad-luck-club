import {MushroomBattle} from './MushroomBattle.js';

export const TREE_TEST='bossTest';
export const TREE_ARENA={id:'unlucky-tree',name:'Unlucky Tree',kind:'forest',chapter:'01',battle:true,boss:true,
 cols:15,rows:9,rooms:[[1,1,13,7]],paths:[],props:[],objects:[],portals:[],landmarks:[],crates:[],
 floorBounds:{left:116,right:1084,top:279,bottom:570},
 entries:{start:[{x:535,y:455},{x:665,y:455}]},objective:'Dodge the warnings, peck the roots up close, and cast Fate Cards during openings.'};
export const TREE_RULES={hp:[32,44],warning:[1.15,.9],recovery:[1.65,1.45],backfire:3.2,sporeLife:3.6};
const attacks=[['Root Sweep','Root Eruption','Falling Branches'],
 ['Curse Spores','Root Sweep','Curse Burst','Root Eruption','Falling Branches']];
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
export function hitTreeZone(zone,p){
 if(zone.width)return Math.abs(p.x-zone.x)<zone.width/2&&Math.abs(p.y-zone.y)<zone.height/2;
 const d=Math.hypot(p.x-zone.x,p.y-zone.y);
 if(zone.angle!==undefined){
  const a=Math.atan2(p.y-zone.y,p.x-zone.x)-zone.angle;
  return d<zone.radius&&Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<.96;
 }
 return d<zone.radius&&d>=(zone.inner??0);
}
export class UnluckyTree extends MushroomBattle {
 constructor(players,identities,solids,rules=TREE_RULES){
  super(players,identities,solids);
  this.rules=rules;this.phase=0;this.transition=false;this.backfired=new Set();this.zones=[];this.impact=[];
  Object.assign(this.enemy,{id:'unlucky-tree',x:600,y:297,w:192,h:70,hp:rules.hp[0],maxHP:rules.hp[0],name:'Unlucky Tree · The Cursed Guardian'});
 }
 canPeck(player,enemy){
  const x=clamp(player.x,enemy.x-enemy.w/2,enemy.x+enemy.w/2);
  const y=clamp(player.y,enemy.y-enemy.h/2,enemy.y+enemy.h/2);
  const dx=x-player.x,dy=y-player.y,distance=Math.hypot(dx,dy);
  const facing=player.facing??{x:0,y:-1};
  return distance<=60&&dx*facing.x+dy*facing.y>=-.15*distance;
 }
 damageEnemy(amount){
  if(this.outcome||this.transition||amount<=0)return;
  const e=this.enemy;
  e.hp=Math.max(0,e.hp-amount*(e.phase==='backfire'?1.5:e.phase==='warning'?.5:1));
  e.flash=.15;
  if(e.hp)return;
  this.zones=[];this.spores=[];this.impact=[];
  if(this.phase===0)this.transition=true;
  else this.outcome='won';
 }
 unleash(){
  if(!this.transition)return;
  this.phase=1;this.transition=false;this.attackIndex=0;
  Object.assign(this.enemy,{hp:this.rules.hp[1],maxHP:this.rules.hp[1],phase:'idle',remaining:1.25,name:'Unlucky Tree · Curse Unleashed'});
 }
 updateEnemy(dt){
  if(this.transition)return;
  const e=this.enemy;
  this.impact=this.impact.filter(z=>(z.life-=dt)>0);
  for(const i of this.backfired)if(this.birds[i].misfortune<15)this.backfired.delete(i);
  const full=this.birds.flatMap((b,i)=>b.hp&&b.misfortune>=15&&!this.backfired.has(i)?[i]:[]);
  if(this.phase&&full.length){
   full.forEach(i=>this.backfired.add(i));
   e.phase='backfire';e.remaining=this.rules.backfire;this.zones=[];this.spores=[];return;
  }
  e.remaining-=dt;
  if(e.remaining>0)return;
  if(e.phase==='warning'){
   const curse=e.attack.startsWith('Curse');
   this.impact=this.zones.map(zone=>({...zone,life:.28,attack:e.attack}));
   if(e.attack==='Curse Spores')this.spores=this.zones.map(zone=>({...zone,life:this.rules.sporeLife}));
   else this.players.forEach((p,i)=>{if(this.zones.some(zone=>hitTreeZone(zone,p)))this.damageBird(i,curse?'spore':'physical');});
   this.zones=[];e.phase='recovery';e.remaining=this.rules.recovery[this.phase];return;
  }
  const pattern=attacks[this.phase];
  e.attack=pattern[this.attackIndex++%pattern.length];e.phase='warning';e.remaining=this.rules.warning[this.phase];
  const points=this.players.map(({x,y})=>({x:clamp(x,156,1044),y:clamp(y,315,545)}));
  if(e.attack==='Root Sweep'){
   const p=points[(this.attackIndex-1)%2];
   this.zones=[{x:e.x,y:e.y,angle:Math.atan2(p.y-e.y,p.x-e.x),radius:430+this.phase*55}];
  }else if(e.attack==='Curse Burst'){
   this.zones=[{x:600,y:426,radius:520,inner:108}];
  }else{
   const radius=e.attack==='Curse Spores'?60:e.attack==='Falling Branches'?48:51;
   this.zones=[...points,{x:600,y:390}].map(p=>({...p,radius}));
  }
 }
}
