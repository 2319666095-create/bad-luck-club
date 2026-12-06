import { overlaps } from './physics.js';
export class CooperativeGate {
 constructor(plates){this.plates=plates;this.active=[false,false];this.solved=false;}
 update(players){
  const occupants=this.plates.map(p=>players.findIndex(b=>overlaps(b,{...p,w:44,h:38})));
  this.active=occupants.map(i=>i!==-1);
  if(occupants[0]!==-1 && occupants[1]!==-1 && occupants[0]!==occupants[1]) this.solved=true;
  return this.solved;
 }
}
