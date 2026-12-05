import {DRIZZLE_STAGES,drizzleQuestStage,completeWaterwayBasin} from '../state/QuestSystem.js';
import {WATERWAY_MECHANISMS} from '../world/WaterwayEnvironment.js?v=e52-1';

export const BASIN_HOLD_SECONDS=3;
export const BASIN_STATIONS=Object.freeze(['e44-intake','e44-diversion'].map((id,i)=>Object.freeze({
 id:i?'waterway-diversion-hold':'waterway-intake-hold',
 ...WATERWAY_MECHANISMS.find(m=>m.id===id).approaches[0],
 range:55,
 prompt:i?'Operate the diversion control.':'Operate the water intake.'
})));
export const basinFillingAvailable=state=>drizzleQuestStage(state)===DRIZZLE_STAGES.FILL;
export const isBasinStation=target=>BASIN_STATIONS.some(s=>s.id===target?.id);
export function registerBasinStations(registry,state){
 for(const s of BASIN_STATIONS)registry.register({...s,available:()=>basinFillingAvailable(state),actions:{interact:()=>({success:true})}});
}
// Progress and line guards are scene-local; only the completed quest stage is saved.
export class BasinCooperation{
 constructor(state,{say=()=>{},complete=()=>{}}={}){this.state=state;this.say=say;this.complete=complete;this.spoken=new Set();this.reset();}
 reset(){this.elapsed=0;this.roles=[null,null];this.pairKey=null;}
 line(key,text){if(!this.spoken.has(key)){this.spoken.add(key);this.say(text);}}
 update(players,commands,targetFor,dt){
  if(!basinFillingAvailable(this.state)||players.length!==2||!Number.isFinite(dt)||dt<0){this.reset();return false;}
  const roles=players.map((p,i)=>commands[i]?.connected&&commands[i].interactHeld?BASIN_STATIONS.findIndex(s=>s.id===targetFor(p)?.id):-1);
  const distinctSources=commands[0]?.sourceId&&commands[1]?.sourceId&&commands[0].sourceId!==commands[1].sourceId;
  const paired=distinctSources&&roles.every(r=>r>=0)&&roles[0]!==roles[1];
  if(!paired){this.reset();this.roles=roles.map(r=>r<0?null:r);return false;}
  const key=roles.join(':')+'|'+commands.map(c=>c.sourceId).join(':');
  if(this.pairKey!==key){this.reset();this.pairKey=key;}
  this.roles=roles;
  this.line('start','Pip: Ready when you are!');
  this.elapsed=Math.min(BASIN_HOLD_SECONDS,this.elapsed+Math.min(dt,.04));
  if(this.elapsed>=2.25)this.line('near',"Peb: Keep the water coming. It's almost full.");
  if(this.elapsed+1e-9<BASIN_HOLD_SECONDS)return false;
  if(!completeWaterwayBasin(this.state)){this.reset();return false;}
  this.reset();this.complete();this.line('done','Pip: Teamwork makes the stream work!');return true;
 }
 get active(){return this.pairKey!==null;}
 status(){return this.active?'Filling the stone basin... '+Math.min(99,Math.floor(this.elapsed/BASIN_HOLD_SECONDS*100))+'%':this.roles.some(r=>r!==null)?'Waiting for your partner...':'';}
}
