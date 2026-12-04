import {WorldScene} from './WorldScene.js';
import {MossRepair,MOSS_PARTS,REPAIR_STATIONS} from '../systems/MossRepair.js';
import {ITEMS} from '../data/items.js';
import {gameState,input,ui} from '../runtime.js';
import {gateChime} from '../world/RegistrationScenery.js';
export class MossLiftScene extends WorldScene {
 create(){super.create();this.repair=new MossRepair(gameState);this.repairView=this.add.graphics().setDepth(386);this.repairFloor=this.add.graphics().setDepth(-500);this.renderLayers?.track('MossLiftScene / installed parts',this.repairView);this.renderLayers?.track('MossLiftScene / cooperation indicators',this.repairFloor);
  const lift=this.worldObjects.registry.objects.find(o=>o.id==='lift-up');lift.actions.interact=p=>this.repair.data.repaired?{success:true,travel:'lift-up'}:{success:true,dialogue:this.inspect(p.index)};
  const motor=this.worldObjects.registry.objects.find(o=>o.id==='lift-motor');motor.prompt='Inspect / install lift parts';motor.range=100;motor.actions.interact=p=>({success:true,dialogue:this.inspect(p.index)});
  for(const [i,s] of REPAIR_STATIONS.entries())this.worldObjects.registry.register({id:`repair-station-${i}`,...s,w:28,h:22,range:65,prompt:i?'Hold · pull rope':'Hold · steady mechanism',actions:{interact:()=>({success:true,feedback:this.repair.missing().length?'Inspect the lift motor and install the missing parts.':this.repair.data.helpAccepted?'Hold one position each. Progress is kept when you release.':'Talk to Moss outside about helping.'})}});
 }
 inspect(owner){const r=this.repair;if(r.data.repaired)return {name:'Old Lift',lines:['The lift runs smoothly. Both birds can use its platform.']};
  const missing=r.missing(),choices=r.data.helpAccepted?missing.filter(id=>gameState.inventory.has(id)).map(id=>({label:`Install ${ITEMS[id].name}`,onSelect:()=>{r.install(id);this.saveSession();gateChime(this);ui.say(`${ITEMS[id].name} fitted. ${r.missing().length?'Inspect to fit another part.':'Steady the mechanism and pull the rope together.'}`);}})):[];
  return {name:'Old Lift',lines:[!r.data.helpAccepted?'Moss can explain the repair outside. You can collect the parts first.':missing.length?'Missing: '+missing.map(id=>ITEMS[id].name).join(', '):'All parts fitted. Stand at the two handles and hold your interaction buttons.'],...(choices.length?{choices}:{}),onComplete:()=>{}};
 }
 travel(portal){if(portal.target==='moss-attic'&&!this.repair.data.repaired){ui.say('The lift is broken. Inspect the motor beside the platform.');return;}super.travel(portal);}
 update(time,delta){super.update(time,delta);if(!this.repair||this.transitioning)return;
  // A rejected request must not permanently lock the shared transition controller.
  if(!this.repair.data.repaired)this.transitions.locked=false;
  if(!ui.paused&&!this.transitioning&&this.repair.tick(this.players,this.inputFrame.players,delta/1000)){this.saveSession();gateChime(this);ui.say('The lift catches! The attic is now accessible.');this.cameras.main.shake(180,.002);}
  const g=this.repairView;g.clear();const installed=this.repair.data.installed;
  g.lineStyle(5,installed.spare_rope?0xdfc28b:0x675c4b);g.lineBetween(910,260,910,380);if(installed.spare_rope){g.lineBetween(910,260,1010,260);g.lineBetween(1010,260,1010,390);}
  if(!this.repair.data.repaired){g.lineStyle(2,0x6a543b);g.lineBetween(1030,285,1032,305);g.fillStyle(0xa9553e);g.fillPoints([{x:1022,y:302},{x:1040,y:305},{x:1038,y:326},{x:1020,y:324}],true);g.lineStyle(2,0xe8d6a4);g.lineBetween(1026,309,1034,319);g.lineBetween(1034,310,1025,318);}
  if(installed.rusty_wrench){g.lineStyle(4,0xc8cabb);g.strokeCircle(1055,320,18);g.lineBetween(1040,320,1070,320);}
  if(this.repair.data.repaired){const a=time/350;g.lineStyle(4,0xc6ddac);g.strokeCircle(1055,320,25);g.lineBetween(1055-Math.cos(a)*23,320-Math.sin(a)*23,1055+Math.cos(a)*23,320+Math.sin(a)*23);}
  if(installed.wooden_peg){g.lineStyle(8,0xc39a61);g.lineBetween(920,380,975,350);}
  const f=this.repairFloor;f.clear();if(!this.repair.data.repaired&&this.repair.missing().length===0&&this.repair.data.helpAccepted)REPAIR_STATIONS.forEach((s,i)=>{f.lineStyle(3,this.repair.active[i]?0xc5e4ae:0xd3bd87);f.strokeEllipse(s.x,s.y,75,45);f.fillStyle(0xaccb96,.4);f.fillRect(s.x-28,s.y+26,56*(this.repair.data.hold??0)/1.5,5);});
 }
}
