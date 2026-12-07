import {encounterState} from '../combat/MushroomEncounter.js';
import {drizzleInvited} from './DrizzleEncounter.js';
import {registerWaterwayInvestigation} from './WaterwayInvestigation.js';
import {registerBasinStations} from './WaterwayBasinCooperation.js?v=e53-1';
import {registerGateStations} from './WaterwayGateCooperation.js?v=e53-1';
import { MUSHROOM_GATE_REASON, abilityFeedback } from './Onboarding.js';
import { InteractionSystem } from './InteractionSystem.js';
import { pushCrate, overlaps } from './physics.js';
import { RECEIPT_QUEST, nibCoins, hazelAccepted, HAZEL_QUEST } from '../state/QuestSystem.js';
import { MOSS_PARTS } from './MossRepair.js';
import { ITEMS } from '../data/items.js';
import { dialogueFor } from '../data/dialogues.js';
import {mailAvailable,mailFlags} from './HazelMail.js';
import {routeAvailable} from './HazelRoute.js';
import {campObjectIds,CAMP_MARKER,CAMP_MARKER_BASE,markerStage,finalBoxAvailable} from './CampInvestigation.js';
export class WorldObjects {
 constructor(def,state,geometry,crates,{waterwayInvestigation=true}={}){this.waterwayInvestigation=waterwayInvestigation;this.def=def;this.state=state;this.geometry=geometry;this.crates=crates;this.registry=new InteractionSystem();this.peckReady=[0,0];this.register();}
 status(id){return this.state.object(this.def.id,id);}
 get chestData(){return this.def.id==='drizzle-hut'?this.state.areas?.['drizzle-hut']?.objects?.['drizzle-chest']:undefined;}
 get chestOpen(){return this.chestData?.open===true;}
 get chestClaimed(){return this.chestData?.claimed===true;}
 interactDrizzleChest(){
  const chest=this.status('drizzle-chest');
  if(!this.chestOpen){chest.open=true;return {success:true,chestOpen:true,chestAction:'open',feedback:this.chestClaimed?'Storage chest opened. Supplies already collected.':'Storage chest opened. Interact again to collect the supplies.'};}
  if(!this.chestClaimed){if(!this.state.inventory.has('drizzle_dry_supplies')&&!this.state.inventory.addUnique('drizzle_dry_supplies'))return {success:false,feedback:'Unable to collect supplies. Refresh the game and try again.'};const pennies=Math.min(5,Math.max(0,999-this.state.luckyPennies));this.state.luckyPennies+=pennies;chest.claimed=true;return {success:true,chestOpen:true,chestAction:'claim',notification:`Collected: Dry Supplies ×1 | Lucky Pennies +${pennies}`,feedback:'Supplies collected. You can close the chest.'};}
  chest.open=false;return {success:true,chestOpen:false,chestAction:'close',feedback:'Storage chest closed.'};
 }
 doorOpen(o){return (!o.key||this.status(o.id).unlocked)&&(!o.lever||this.status(o.lever).on);}
 visible(o){if(o.id==='drizzle')return !drizzleInvited(this.state);if(o.id==='drizzle-inside')return drizzleInvited(this.state);if(o.id==='camp-record-box'){const f=this.state.quests.get('forgotten_camp_echoes').flags;return f.camp_record_box_discovered===true||f.camp_log_moved===true;}if(o.id==='hazel')return !hazelAccepted(this.state);if(o.id==='hazel-inside')return hazelAccepted(this.state);if(o.type==='quest-coin'){const q=this.state.quests.get('a_merchants_favor');return q.status==='active'&&!nibCoins(this.state).includes(o.id);}if(o.type==='pickup')return !(MOSS_PARTS.includes(o.item)&&(this.state.moss?.repaired||this.state.moss?.installed?.[o.item]||this.state.inventory.has(o.item)))&&!this.status(o.id).collected&&(!o.requiresBroken||this.status(o.requiresBroken).broken);if(o.type==='breakable')return !this.status(o.id).broken;return true;}
 solids(){const campLog=this.def.id==='woodland'?this.def.props.find(p=>p.id==='camp-fallen-log'):null;return [...this.geometry.solids.filter(s=>!(campLog&&s.id==='camp-fallen-log')&&!(this.def.id==='woodland'&&s.id==='camp-record-box')&&!((s.id==='hazel'||s.id==='hazel-inside'||s.id==='drizzle'||s.id==='drizzle-inside')&&!this.visible(s))&&!(this.def.mushroomEncounter&&s.id==='mushroom-barrier'&&encounterState(this.state).completed)),...(campLog?[{id:campLog.id,x:campLog.x,y:campLog.y,w:campLog.w,h:campLog.h}]:[]),...this.crates,...this.def.objects.filter(o=>(o.type==='breakable'&&!this.status(o.id).broken)||(o.type==='door'&&!this.doorOpen(o))),...(this.def.puzzle&&!this.state.area(this.def.id).solved?[this.def.puzzle.gate]:[])];}
 register(){
  const shop=()=>({success:true,nibCounter:true});
  const add=(o,actions,extra={})=>this.registry.register({...o,source:o,range:85,available:()=>this.visible(o),actions,...extra});
  for(const p of this.def.props){
   if(this.def.id==='drizzle-hut'&&p.decorative)continue;
   if(this.def.id==='drizzle-hut'&&p.id==='drizzle-chest'){
    const target=add(p,{interact:()=>this.interactDrizzleChest()},{exclusive:true,range:90});
    Object.defineProperty(target,'prompt',{get:()=>!this.chestOpen?'Open Chest':this.chestClaimed?'Close Chest':'Collect Supplies'});continue;
   }
   if(this.def.id==='woodland'&&p.id===CAMP_MARKER){
    const stage=()=>markerStage(this.state),base=()=>['base','clear'].includes(stage());
    add(p,{interact:()=>({success:true,campInspect:CAMP_MARKER})},{prompt:'Inspect',exclusive:true,range:95,available:()=>!base()});
    const point=p.inspect??{x:p.x,y:p.y+p.h/2+24};
    this.registry.register({id:CAMP_MARKER_BASE,...point,w:24,h:20,source:p,range:70,exclusive:true,available:base,get prompt(){return stage()==='clear'?'Clear Moss':'Examine Base';},actions:{interact:()=>({success:true,campInspect:CAMP_MARKER_BASE})}});
    continue;
   }
   if(this.def.id==='woodland'&&p.id==='camp-record-box'){const state=this.state;const target=add(p,{interact:()=>({success:true,campRecordBox:true})},{exclusive:true,priority:100,range:125});Object.defineProperty(target,'prompt',{get:()=>finalBoxAvailable(state.quests.get('forgotten_camp_echoes').flags)?'Read Expedition Journal':'Open Record Box'});continue;}
   if(this.def.id==='woodland'&&p.id==='camp-fallen-log'){add(p,{interact:()=>({success:true,campInspect:p.id})},{prompt:'Inspect',exclusive:true,range:95,available:()=>!this.state.quests.get('forgotten_camp_echoes').flags.camp_log_moved});continue;}
   if(this.def.id==='woodland'&&campObjectIds.includes(p.id)){add(p,{interact:()=>({success:true,campInspect:p.id})},{prompt:'Inspect',exclusive:true,range:95});continue;}
   if(p.id==='nib-counter'){add(p,{interact:shop},{prompt:'Shop'});continue;}
   if(p.id==='hazel-mail'||p.id==='hazel-board'){add(p,{interact:()=>p.id==='hazel-board'&&(routeAvailable(this.state)||mailFlags(this.state).routeCompleted)?{success:true,hazelRoute:1}:mailAvailable(this.state)?{success:true,hazelMail:p.id==='hazel-mail'?0:1}:{success:true,feedback:mailFlags(this.state).mailCompleted?'All three letters are sorted.':'Speak to Hazel first.'}},{prompt:'Inspect',exclusive:true});continue;}
   if(p.id==='hazel-desk'){add(p,{interact:()=>routeAvailable(this.state)||mailFlags(this.state).routeCompleted?{success:true,hazelRoute:0}:{success:true,feedback:'The old letter contains a sequence of unusual route markings.'}},{prompt:'Inspect',available:()=>Boolean(mailFlags(this.state).mailCompleted),exclusive:true});continue;}
   const message=p.message??(p.kind==='building'?'This building has no public entrance. The Exchange Branch and Old Archives welcome visitors.':null);
   if(p.dialogue)add(p,{interact:()=>{
    const dialogue=dialogueFor(p.dialogue,this.state);
    return dialogue?{success:true,dialogue}:{success:true,feedback:`${p.label}: ${message}`};
   }},{prompt:p.kind==='document'?`Inspect ${p.label}`:p.kind==='manager'?'Talk to Manager':'Read records'});
   else if(message)add(p,{interact:()=>({success:true,feedback:p.doorPortal?'Enter building: bring BOTH birds to the marked doorway.':`${p.label??'Object'}: ${message}${this.def.review&&['building','burrow','treehouse','shelter','workshop'].includes(p.kind)?' Entry unavailable: interiors are pending.':''}`})},{prompt:p.doorPortal?'Enter · both birds':p.id?.endsWith('-door')?'Branch entrance · pending':p.id?.includes('gate')?'Inspect gate · cooperate':this.def.review&&['building','burrow','treehouse','shelter'].includes(p.kind)?'Inspect building · entry pending':'Inspect'});
  }
  if(this.def.id==='woodland'){
   if(this.waterwayInvestigation){registerWaterwayInvestigation(this.registry,this.state);registerBasinStations(this.registry,this.state);registerGateStations(this.registry,this.state);}
   const log=this.def.props.find(p=>p.id==='camp-fallen-log');
   for(const [station,point] of (log?.stations??[]).entries()){const target={id:`camp-log-station-${station}`,x:point.x,y:point.y,w:44,h:38,range:75,priority:20,source:{id:`camp-log-station-${station}`},prompt:'Help move log',available:()=>Boolean(this.campCoop?.enabled()),actions:{interact:player=>this.campCoop?.confirm(player,station)??{success:false}}};this.registry.register(target);}
  }
  for(const portal of this.def.portals??[])if(portal.interactive)add(portal,{interact:()=>{
   if(portal.id==='drizzle-entry'&&!drizzleInvited(this.state))return {success:true,feedback:'Speak to Drizzle before entering.'};
   if(portal.id==='hazel-entry'&&!hazelAccepted(this.state)&&this.state.area('hazel-treehouse').accessGranted!==true)return {success:true,hazelDoorAttempt:true};
   return {success:true,travel:portal.id};
  }},{prompt:portal.id==='hazel-entry'&&!hazelAccepted(this.state)&&this.state.area('hazel-treehouse').accessGranted!==true?'Inspect ladder':portal.label+' / both birds + interact',range:portal.id==='hazel-entry'?95:35});
  for(const o of this.def.objects){
   if(o.type==='quest-coin'){add(o,{interact:()=>{this.state.quests.flag('a_merchants_favor',o.id);const n=nibCoins(this.state).length;return {success:true,notification:n===3?'All 3 Lucky Clover Coins found! Return to Nib.':`Lucky Clover Coin found! (${n}/3)`};}},{exclusive:true,prompt:'Collect coin',range:100});continue;}
   if(o.type==='pickup')add(o,{interact:()=>{
    const data=this.status(o.id);if(data.collected||(ITEMS[o.item]?.protected&&this.state.inventory.has(o.item))){data.collected=true;return {success:false,feedback:'Already collected.'};}
    data.collected=true;this.state.inventory.add(o.item);if(o.item==='damaged_receipt')this.state.quests.activate(RECEIPT_QUEST);
    return {success:true,notification:`Collected: ${ITEMS[o.item].name}`,feedback:o.item==='damaged_receipt'?'A transaction number survived the rain. The Old Archives may have its matching record.':''};
   }},{exclusive:true,prompt:'Collect',range:65});
   if(o.type==='breakable')add(o,{interact:()=>({success:true,feedback:'A marked fragile crate. Face it and Peck: P1 Q / P2 Right Shift, or controller X / Square.'}),peck:()=>{this.status(o.id).broken=true;return {success:true,notification:'Crate broken',feedback:'Something was left beneath it.'};}},{exclusive:true,prompt:'Inspect fragile crate'});
   if(this.def.mushroomEncounter&&['mushroom','mushroom-barrier'].includes(o.id)){add(o,{interact:()=>({success:true,feedback:encounterState(this.state).completed?'YES! JUST GO!':o.id==='mushroom'?'Bring both birds closer. This mushroom is looking for an argument.':'Grumpy Mushroom guards this gate. Win the battle to pass.'})},{prompt:o.id==='mushroom'?'Talk to Grumpy Mushroom':'Mushroom Gate',range:110});continue;}
   if(o.id==='mushroom-barrier')add(o,{interact:()=>({success:false,feedback:MUSHROOM_GATE_REASON,preview:true})},{prompt:'Locked gate · Developer Preview'});
   if(o.id==='mushroom'){add(o,{interact:()=>({success:true,feedback:MUSHROOM_GATE_REASON,preview:true})},{prompt:'Talk · Developer Preview',range:110});continue;}
   if(o.id==='drizzle'||o.id==='drizzle-inside'){add(o,{interact:()=>({success:true,drizzleGreeting:o.id==='drizzle'?'outside':'inside'})},{prompt:'Talk to Drizzle',range:this.def.id==='drizzle-hut'?112:90});continue;}
   if(o.id==='nib-inside'||o.id==='nib'){add(o,{interact:()=>({success:true,nibGreeting:true})},{prompt:'Talk to Nib',range:145});continue;}
   if(o.id==='hazel-inside'||o.id==='hazel'){add(o,{interact:()=>({success:true,hazelGreeting:o.id==='hazel'?'outside':'inside'})},{exclusive:true,prompt:'Talk to Hazel',range:90});continue;}
   if(o.type==='npc')add(o,{interact:()=>({success:true,...(o.message?{feedback:o.message}:{dialogue:dialogueFor(o.dialogue,this.state)})})},{prompt:'Talk',range:90});
   if(o.type==='lever')add(o,{interact:(p,context)=>{
    const next=!this.status(o.id).on;
    if(!next&&(o.doors??[]).some(id=>{const d=this.def.objects.find(v=>v.id===id);return this.doorOpen(d)&&[...(context.players??[]),...this.crates].some(body=>overlaps(body,d));}))return {success:false,feedback:'The doorway is occupied. Let both birds and any crate clear it first.'};
    this.status(o.id).on=next;return {success:true,feedback:next?'Latch raised. A locked cache also needs its Store Key.':'Latch lowered.'};
   }},{exclusive:true,prompt:'Toggle lever'});
   if(o.type==='door')add(o,{interact:()=>{
    if(this.doorOpen(o))return {success:true,feedback:'The cache is open.'};
    if(o.key&&!this.status(o.id).unlocked){if(!this.state.inventory.consume(o.key))return {success:false,feedback:`Locked. Find the ${ITEMS[o.key].name} near the market.`};this.status(o.id).unlocked=true;return {success:true,notification:'Store Key used',feedback:this.doorOpen(o)?'Cache unlocked. The passage is open.':'Unlocked. Raise the nearby lever to open the latch.'};}
    return {success:true,feedback:'The key lock is open. The nearby lever controls the latch.'};
   }},{exclusive:true,prompt:'Use / inspect lock'});
  }
  for(const c of this.crates){const owner=this;this.registry.register({id:c.id,source:c,get x(){return c.x;},get y(){return c.y;},get w(){return c.w;},get h(){return c.h;},range:55,prompt:'Push crate',exclusive:true,actions:{interact:p=>{
   const moved=pushCrate(c,p,owner.solids().filter(s=>s!==c),owner.players??[]);owner.state.area(owner.def.id).crates[c.id]={x:c.x,y:c.y};return {success:moved,feedback:moved?'Crate moved.':'Stand beside the crate, face into it, and leave room to push.'};
  }}});}
  if(this.def.puzzle){this.def.puzzle.plates.forEach((p,i)=>add({...p,id:`${this.def.puzzle.id}-plate-${i}`},{interact:()=>({success:true,feedback:'One bird per seal, both at the same time. The gate stays open.'})},{prompt:'Inspect seal',range:70}));add({...this.def.puzzle.gate,id:this.def.puzzle.id},{interact:()=>({success:true,feedback:this.state.area(this.def.id).solved?'The passage is open.':'Two seals hold this gate. Find a place for each bird.'})},{prompt:'Inspect gate'});}
 }
 beginFrame(players){this.players=players;this.registry.beginFrame();}
 target(player,action='interact'){return this.registry.nearest(player,action,{blockers:this.solids()});}
 act(player,action='interact',time=0){if(action==='special'||(this.def.review&&action==='peck'))return {success:false,feedback:abilityFeedback(player,action)};if(action==='peck'){if(time<this.peckReady[player.index??0])return {success:false};this.peckReady[player.index??0]=time+.3;}return this.registry.execute(player,action,{blockers:this.solids(),players:this.players});}
}
