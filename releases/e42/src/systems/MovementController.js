import { EXPLORATION as C } from './ExplorationConfig.js';
import { moveBody, TETHER } from './physics.js';
export function movePlayers(players,commands,delta,solids,limits=TETHER){
 const dt=Number.isFinite(delta)?Math.max(0,Math.min(delta,C.maxStepSeconds)):0;
 players.forEach((p,i)=>{
  const cmd=commands[i]??{};let x=Number.isFinite(cmd.x)?cmd.x:0,y=Number.isFinite(cmd.y)?cmd.y:0;
  const magnitude=Math.hypot(x,y);if(magnitude>1){x/=magnitude;y/=magnitude;}
  if(magnitude>.02)p.facing=Math.abs(x)>Math.abs(y)?{x:Math.sign(x),y:0}:{x:0,y:Math.sign(y)};
  // Walking follows this frame only: no acceleration, inertia or release tail.
  p.vx=x*C.speed;p.vy=y*C.speed;
  const old={x:p.x,y:p.y},other=players[1-i];moveBody(p,p.vx*dt,p.vy*dt,[...solids,other],other,limits);
  // Report actual body motion, including collision/tether stops, to animation and diagnostics.
  const dx=p.x-old.x,dy=p.y-old.y;
  p.vx=dt>0&&dx!==0?dx/dt:0;p.vy=dt>0&&dy!==0?dy/dt:0;
  p.distance=(p.distance??0)+Math.hypot(dx,dy);p.moving=dx!==0||dy!==0;
 });
}
export function stopPlayers(players){for(const p of players){p.vx=0;p.vy=0;p.moving=false;}}
