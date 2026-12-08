import {absorbDamage} from '../cards/FateAbilities.js';
import {PLAYER_MAX_HP} from '../state/GameState.js';
import {moveBody,canOccupy} from '../systems/physics.js';
import {movePlayers,stopPlayers} from '../systems/MovementController.js';
import {clampCombatMisfortune} from '../state/CombatMisfortune.js';
export const BATTLE_RULES={enemyHP:24,peckDamage:1,peckCooldown:.45,dodgeDuration:.22,dodgeCooldown:.9,knockoutSeconds:8,reviveInvulnerability:2};
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const aim=(a,b)=>{const d=distance(a,b)||1;return {x:(b.x-a.x)/d,y:(b.y-a.y)/d};};
// Pure deterministic combat. Only commitVictory writes to exploration state.
export class MushroomBattle {
 constructor(players,identities,solids){
  this.players=players;this.solids=solids;this.time=0;this.outcome=null;this.effects=[];this.spores=[];this.attackIndex=0;
  this.birds=identities.map(p=>({hp:p.hp>0?p.hp:PLAYER_MAX_HP,maxHP:PLAYER_MAX_HP,misfortune:p.combatMisfortune??0,invulnerable:1,down:0,peck:0,dodge:0,dodgeReady:0,direction:{x:0,y:1}}));
  this.enemy={id:'grumpy-mushroom',kind:'enemy',x:560,y:330,w:62,h:44,hp:BATTLE_RULES.enemyHP,maxHP:BATTLE_RULES.enemyHP,phase:'idle',remaining:1.8,attack:'hop',flash:0};
 }
 damageBird(i,source='physical'){const b=this.birds[i];if(this.outcome||b.hp===0||b.invulnerable>0)return false;b.hp=Math.max(0,b.hp-absorbDamage(b,1,this.time));if(source==='spore')b.misfortune=clampCombatMisfortune(b.misfortune+1);b.invulnerable=1;b.flash=.18;if(!b.hp){b.down=BATTLE_RULES.knockoutSeconds;b.dodge=0;}return true;}
 damageEnemy(amount,enemy=this.enemy){if(this.outcome||enemy.hp<=0)return;enemy.hp=Math.max(0,enemy.hp-amount);enemy.flash=.15;if(enemy===this.enemy&&!enemy.hp){this.outcome='won';this.enemy.phase='defeated';this.spores=[];stopPlayers(this.players);}}
 respawn(i){const p=this.players[i],other=this.players[1-i];
  const candidates=[{x:i?700:420,y:610},...Array.from({length:20},(_,n)=>({x:240+(n%5)*150,y:460+Math.floor(n/5)*45}))];
  const safe=candidates.find(c=>canOccupy({...p,...c},[...this.solids,other,this.enemy]));
  if(!safe)return false;Object.assign(p,safe);Object.assign(this.birds[i],{hp:this.birds[i].maxHP,down:0,invulnerable:2});return true;
 }
 canPeck(player,enemy){
  const facing=player.facing??{x:0,y:-1},to=aim(player,enemy);
  return distance(player,enemy)<105&&to.x*facing.x+to.y*facing.y>-.15;
 }
 tick(delta,commands=[]){
  if(this.outcome)return;const dt=Math.max(0,Math.min(delta,.04));this.time+=dt;
  // Latch total defeat before any individual resurrection.
  if(this.birds.every(b=>b.hp===0)){this.outcome='lost';stopPlayers(this.players);return;}
  for(let i=0;i<2;i++){const b=this.birds[i],p=this.players[i],c=commands[i]??{};
   if(b.guard?.until<=this.time)delete b.guard;
   for(const key of ['invulnerable','peck','dodgeReady','flash'])b[key]=Math.max(0,(b[key]??0)-dt);
   if(!b.hp){b.down=Math.max(0,b.down-dt);if(!b.down)this.respawn(i);continue;}
   if(c.dodge&&b.dodgeReady===0){const vector=Math.hypot(c.x??0,c.y??0)>.05?c:p.facing??{x:0,y:1};const length=Math.hypot(vector.x,vector.y)||1;b.direction={x:vector.x/length,y:vector.y/length};b.dodge=BATTLE_RULES.dodgeDuration;b.dodgeReady=BATTLE_RULES.dodgeCooldown;b.invulnerable=Math.max(b.invulnerable,.28);}
  }
  const enemy=this.enemy;
  movePlayers(this.players,commands.map((c,i)=>this.birds[i].hp&&this.birds[i].dodge<=0?c:{x:0,y:0}),dt,this.solids,{x:2000,y:2000});
  for(let i=0;i<2;i++){const b=this.birds[i],p=this.players[i],c=commands[i]??{};if(!b.hp)continue;
   if(b.dodge>0){const before={x:p.x,y:p.y};moveBody(p,b.direction.x*470*dt,b.direction.y*470*dt,[...this.solids,this.players[1-i]]);p.vx=(p.x-before.x)/dt||0;p.vy=(p.y-before.y)/dt||0;p.moving=Boolean(p.vx||p.vy);b.dodge=Math.max(0,b.dodge-dt);continue;}
   const direction=p.facing??{x:0,y:-1};
   if(c.peck&&b.peck===0){b.peck=BATTLE_RULES.peckCooldown;this.effects.push({kind:'peck',x:p.x,y:p.y,direction,life:.18,max:.18});if(this.canPeck(p,enemy))this.damageEnemy(BATTLE_RULES.peckDamage);}
   if(this.outcome)break;

  }
  if(this.outcome)return;
  this.effects=this.effects.filter(e=>(e.life-=dt)>0);enemy.flash=Math.max(0,enemy.flash-dt);
  this.updateEnemy(dt);
  for(const s of this.spores){s.life-=dt;this.players.forEach((p,i)=>{if(distance(p,s)<s.radius+10)this.damageBird(i,'spore');});}
  this.spores=this.spores.filter(s=>s.life>0);
  if(this.birds.every(b=>b.hp===0)){this.outcome='lost';stopPlayers(this.players);}
 }
 updateEnemy(dt){const e=this.enemy;e.remaining-=dt;
  if(e.phase==='hop'){
   const fraction=Math.min(1,1-Math.max(0,e.remaining)/.48);e.x=e.from.x+(e.target.x-e.from.x)*fraction;e.y=e.from.y+(e.target.y-e.from.y)*fraction;
  }
  if(e.remaining>0)return;
  if(e.phase==='idle'){
   const alive=this.players.filter((_,i)=>this.birds[i].hp);if(!alive.length)return;
   e.attack=['hop','spore','stomp'][this.attackIndex++%3];e.phase='warning';e.remaining=1.05;
   const target=alive[(this.attackIndex-1)%alive.length],direction=aim(e,target),length=Math.min(190,distance(e,target));
   const landing={...e};moveBody(landing,direction.x*length,direction.y*length,this.solids);
   e.target={x:landing.x,y:landing.y};e.from={x:e.x,y:e.y};
  }else if(e.phase==='warning'){
   if(e.attack==='hop'){e.phase='hop';e.remaining=.48;return;}
   if(e.attack==='spore'){for(const n of [-1,0,1])this.spores.push({x:e.x+n*65,y:e.y+65+(n===0?25:0),radius:43,life:4});}
   if(e.attack==='stomp'){this.effects.push({kind:'stomp',x:e.x,y:e.y,life:.4,max:.4});this.players.forEach((p,i)=>{if(distance(p,e)<125)this.damageBird(i);});}
   e.phase='recovery';e.remaining=1.2;
  }else if(e.phase==='hop'){
   this.players.forEach((p,i)=>{if(distance(p,e)<75)this.damageBird(i);});this.effects.push({kind:'stomp',x:e.x,y:e.y,life:.25,max:.25});e.phase='recovery';e.remaining=1.2;
  }else {e.phase='idle';e.remaining=1.3;}
 }
}
