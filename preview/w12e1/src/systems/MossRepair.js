export const MOSS_PARTS=['rusty_wrench','spare_rope','wooden_peg'];
import {REPAIR_GROUND_STATIONS} from '../world/MossGroundArt.js';
export const REPAIR_STATIONS=REPAIR_GROUND_STATIONS;
export function mossState(state){
 if(!state.moss){const old=state.area('moss-ground').introduction??{};state.moss={location:'yard',firstEncounterSeen:!!(old.helpAvailable||old.bumpSeen),accidentSeen:!!old.accidentSeen,helpAccepted:!!old.helpAvailable,helpAvailable:!!old.helpAvailable,bumpSeen:!!old.bumpSeen,repairQuest:old.helpAvailable?'ACTIVE':'AVAILABLE',installed:{},repaired:false,hold:0};}
 state.moss.installed??={};return state.moss;
}
export class MossRepair {
 constructor(state){this.state=state;this.data=mossState(state);this.active=[false,false];if(this.data.helpAccepted){state.quests.activate('moss_broken_lift');if(this.data.repaired)state.quests.complete('moss_broken_lift');}}
 missing(){return MOSS_PARTS.filter(id=>!this.data.installed[id]);}
 accept(){this.data.helpAccepted=true;this.data.helpAvailable=true;if(!this.data.repaired)this.data.repairQuest='ACTIVE';this.state.quests.activate('moss_broken_lift');}
 install(id){if(!this.data.helpAccepted||this.data.repaired||!MOSS_PARTS.includes(id)||this.data.installed[id]||!this.state.inventory.has(id))return false;this.data.installed[id]=true;return true;}
 tick(players,commands,dt){if(this.data.repaired||this.missing().length||!this.data.helpAccepted)return false;
  const occupied=REPAIR_STATIONS.map(s=>players.findIndex(p=>Math.hypot(p.x-s.x,p.y-s.y)<65));this.active=occupied.map((i,n)=>i>=0&&occupied[1-n]!==i&&!!commands[i]?.interactHeld);
  if(this.active.every(Boolean))this.data.hold=Math.min(1.5,(this.data.hold??0)+Math.min(.05,Math.max(0,dt)));
  if(this.data.hold>=1.5){this.data.repaired=true;this.data.repairQuest='COMPLETED';this.state.quests.complete('moss_broken_lift');return true;}return false;
 }
}
