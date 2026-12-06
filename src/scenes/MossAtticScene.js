import {WorldScene} from './WorldScene.js?v=w12d3-bg';
import {MossLiftScene} from './MossLiftScene.js?v=w12d3-bg';
import {MossAtticPuzzle,ATTIC_WEIGHTS,atticComplete,atticBasementPortal,registerAtticInteractions} from '../systems/MossAtticPuzzle.js';
import {APPROVED_ART,APPROVED_ATTIC_ANCHORS as A,sourcePoint} from '../world/MossAtticArt.js';
import {gameState,ui} from '../runtime.js';
import {gateChime} from '../world/RegistrationScenery.js';
import {restoreAtticTray,showAtticRainFeedback,attachStationaryMoss} from '../world/MossAtticPolish.js';
import {MossAtticNarrative} from '../systems/MossAtticNarrative.js';

export class MossAtticScene extends WorldScene{
 create(){
  super.create();if(this.def.mossArtPreview)return;
  this.atticPuzzle=new MossAtticPuzzle(gameState);this.atticPuzzle.syncSolids(this.geometry);
  this.mossNarrative=new MossAtticNarrative(gameState,()=>this.saveSession());this.mossIdleFor=0;this.mossIncorrectPending=false;
  const registry=this.worldObjects.registry;
  registerAtticInteractions(this.atticPuzzle,registry,{players:()=>this.players,commands:()=>this.inputFrame?.players??[],target:b=>this.worldObjects.target(b)?.id==='attic-stabilizer',onChange:result=>{this.atticPuzzle.syncSolids(this.geometry);if(result.success){const [l,r]=this.atticPuzzle.totals();if(l>0&&r>0&&l!==r)this.mossIncorrectPending=true;this.saveSession();}}});
  // Stand behind the existing desk footprint, without adding a new solid.
  this.mossArt=attachStationaryMoss(this,this.mossNarrative,this.atticPuzzle);
  restoreAtticTray(this);
  this.balanceHint=this.add.text(700,440,'',{fontFamily:'Patrick Hand',fontSize:'18px',color:'#fff1c8',backgroundColor:'#49321ed9',padding:{x:8,y:3}}).setOrigin(.5).setDepth(8090);
  this.paintPuzzle();
 }
 paintPuzzle(){
  const m=this.atticPuzzle,v=this.approvedAtticViews;if(!m||!v)return;
  const [l,r]=m.totals(),angle=m.data.completed?0:l+r===0?-.055:Math.max(-.13,Math.min(.13,(l-r)*-.018)),beam=A.beam;
  v.get('balance_beam').setRotation(angle);
  for(const [side,name] of [['left','pan_left'],['right','pan_right']]){
   const p=APPROVED_ART.pieces.find(p=>p.name===name),home=sourcePoint(...p.pivot),dx=home.x-beam.x,dy=home.y-beam.y;
   const x=beam.x+dx*Math.cos(angle)-dy*Math.sin(angle),y=beam.y+dx*Math.sin(angle)+dy*Math.cos(angle);
   v.get(name).setPosition(x,y);
   const placed=ATTIC_WEIGHTS.filter(n=>m.data.locations[n]===side);
   for(const [i,n]of placed.entries()){
    const view=v.get('weight_'+n),foot=y+(386-p.pivot[1])*APPROVED_ART.scale;
    view.setPosition(x+(i-(placed.length-1)/2)*30,foot).setScale(APPROVED_ART.scale*.55).setDepth(foot+1);
   }
  }
  ATTIC_WEIGHTS.forEach((n,i)=>{
   const view=v.get('weight_'+n),loc=m.data.locations[n];
   if(loc==='home')view.setPosition(A.weights[i].x,A.weights[i].y).setScale(APPROVED_ART.scale).setDepth(A.weights[i].y);
   else if(loc.startsWith('carry:')){const bird=this.players[Number(loc.slice(-1))];view.setPosition(bird.x,bird.y-95).setScale(APPROVED_ART.scale*.7).setDepth(8060);}
  });
  v.get('stabilizer').setRotation(m.holder===null?0:-.04);
  const [a,b]=m.totals();this.balanceHint.setText(m.data.completed?'Basement released':`${a} / ${b}${m.holder===null?' - Hold stabilizer':' - Stable'}`);
 }
 update(time,delta){
  super.update(time,delta);if(!this.atticPuzzle||this.transitioning)return;
  const m=this.atticPuzzle;
  if(ui.paused){m.holder=null;m.wet.reset();}
  else if(m.tick(this.players,this.inputFrame.players,delta/1000,i=>this.personalRainclouds?.isActive(i)===true,p=>this.worldObjects.target(p)?.id==='attic-stabilizer')){
   this.saveSession();gateChime(this);if(m.data.route==='normal')ui.say('Balanced! The basement hatch releases.');
  }
  m.syncSolids(this.geometry);this.paintPuzzle();
  if(!ui.paused){
   const busy=this.players.some(p=>p.moving)||this.inputFrame.players.some(c=>c.interact||c.interactHeld);
   this.mossIdleFor=busy?0:this.mossIdleFor+Math.min(.04,Math.max(0,delta/1000));
   this.mossNarrative.open(ui,this.mossNarrative.next(m.data,{idle:this.mossIdleFor>=25,incorrect:this.mossIncorrectPending}));
  }
  if(this.mossNarrative.attic.arrivalSeen)showAtticRainFeedback(this,ui,()=>this.saveSession());
  if(!ui.paused)ui.setStatus(m.status());
 }
 travel(portal){
  if(this.atticPuzzle?.data.completed&&!this.mossNarrative.attic.completionSeen){this.transitions.locked=false;return;}
  if(this.atticPuzzle){if(!this.atticPuzzle.data.completed&&this.players.some(p=>this.atticPuzzle.carrying(p.index))){ui.say('Return carried weights to their stands or a pan before taking the lift.');this.transitions.locked=false;return;}
   if(this.atticPuzzle.data.completed)for(const n of ATTIC_WEIGHTS)if(this.atticPuzzle.data.locations[n].startsWith('carry:'))this.atticPuzzle.data.locations[n]='home';}
  super.travel(portal);
 }
}

// The approved ground scene stays intact. Only its already-authored hatch gains
// the completion-gated scene link, at the existing paired basement entry.
export class MossGroundPuzzleScene extends MossLiftScene{
 create(){
  super.create();this.mossNarrative=new MossAtticNarrative(gameState,()=>this.saveSession());const hatch=this.worldObjects.registry.objects.find(o=>o.id==='basement-hatch');if(!hatch)return;
  const unlocked=()=>atticComplete(gameState);
  const portal=atticBasementPortal(this.def,gameState);if(portal)this.transitions.portals=[...this.transitions.portals,portal];
  hatch.prompt=unlocked()?'Enter basement together':'Basement hatch - locked';hatch.range=115;
  hatch.actions.interact=()=>unlocked()?{success:true,travel:'attic-basement-entry'}:{success:true,feedback:'The attic balance controls this hatch.'};
 }
 update(time,delta){super.update(time,delta);if(this.mossNarrative&&!this.transitioning&&!ui.paused)this.mossNarrative.open(ui,this.mossNarrative.lift(this.repair?.data.repaired));}
 travel(portal){
  if(portal.target==='moss-attic'&&this.repair?.data.repaired&&!this.mossNarrative.ground.liftAcknowledged){this.transitions.locked=false;if(!ui.paused)this.mossNarrative.open(ui,this.mossNarrative.lift(true));return;}
  super.travel(portal);
 }
}
