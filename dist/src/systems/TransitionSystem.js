import { overlaps } from './physics.js';
export function playersInZone(players,zone){return players.map(p=>overlaps(p,zone));}
export class TransitionSystem {
 constructor(portals){this.portals=portals;this.candidate=null;this.elapsed=0;this.locked=false;this.hint='';}
 readyDoor(players){return this.portals.find(p=>p.interactive&&players.length===2&&playersInZone(players,p).every(Boolean));}
 request(portalId,players){
  const portal=this.portals.find(p=>p.id===portalId&&p.interactive);
  if(this.locked||!portal)return null;
  if(players.length!==2||!playersInZone(players,portal).every(Boolean)){this.hint='Bring BOTH birds into the same marked entrance, then press E / Enter / A.';return null;}
  this.locked=true;return portal;
 }
 update(players,delta){
  if(this.locked)return null;
  this.hint='';let ready=null;
  for(const portal of this.portals){if(portal.interactive)continue;const inside=playersInZone(players,portal);if(inside.every(Boolean)){ready=portal;break;}if(inside.some(Boolean))this.hint=`${portal.label} · Waiting for ${inside[0]?'P2':'P1'}`;}
  if(!ready){this.candidate=null;this.elapsed=0;return null;}
  if(this.candidate!==ready.id){this.candidate=ready.id;this.elapsed=0;}
  this.elapsed+=delta;this.hint=`Travelling together · ${ready.label}`;
  if(this.elapsed>=.4){this.locked=true;return ready;}return null;
 }
}
