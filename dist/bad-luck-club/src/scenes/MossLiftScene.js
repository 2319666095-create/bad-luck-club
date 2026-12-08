import {WorldScene} from './WorldScene.js?v=w12d3-bg';
import {createInstalledRepairArt,drawGroundMotor,drawGroundMechanismState} from '../world/MossGroundArt.js';
import {MossRepair,MOSS_PARTS,REPAIR_STATIONS} from '../systems/MossRepair.js';
import {ITEMS} from '../data/items.js';
import {gameState,input,ui} from '../runtime.js';
import {gateChime} from '../world/RegistrationScenery.js';
export class MossLiftScene extends WorldScene {
 create(){super.create();this.repair=new MossRepair(gameState);if(this.def.mossGroundArt)drawGroundMotor(this);this.installedRepairArt=createInstalledRepairArt(this);this.repairView=this.add.graphics().setDepth(410);this.repairFloor=this.add.graphics().setDepth(-500);this.renderLayers?.track('MossLiftScene / installed parts',this.repairView);this.renderLayers?.track('MossLiftScene / cooperation indicators',this.repairFloor);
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
  drawGroundMechanismState(this.repairView,this.repair.data);
  for(const {item,view} of this.installedRepairArt)view.setVisible(Boolean(this.repair.data.installed[item])&&(item==='rusty_wrench'||!this.repair.data.repaired));
  const f=this.repairFloor;f.clear();if(!this.repair.data.repaired&&this.repair.missing().length===0&&this.repair.data.helpAccepted)REPAIR_STATIONS.forEach((s,i)=>{f.lineStyle(3,this.repair.active[i]?0xc5e4ae:0xd3bd87);f.strokeEllipse(s.x,s.y,75,45);f.fillStyle(0xaccb96,.4);f.fillRect(s.x-28,s.y+26,56*(this.repair.data.hold??0)/1.5,5);});
 }
}
