import {DRIZZLE_STAGES,drizzleQuestStage,waterwayBasinFilled,completeWaterwayGate} from '../state/QuestSystem.js?v=e53-1';
import {WATERWAY_MECHANISMS} from '../world/WaterwayEnvironment.js?v=e53-1';
import {CooperativeWaterwayHold} from './WaterwayBasinCooperation.js?v=e53-1';

export const GATE_STATIONS=Object.freeze(WATERWAY_MECHANISMS.find(m=>m.id==='e44-gate').approaches.map((p,i)=>Object.freeze({id:'waterway-gate-hold-'+i,...p,range:55,prompt:'Operate the water gate.'})));
export const gateOperationAvailable=state=>drizzleQuestStage(state)===DRIZZLE_STAGES.GATE&&waterwayBasinFilled(state);
export const isGateStation=target=>GATE_STATIONS.some(s=>s.id===target?.id);
export function registerGateStations(registry,state){for(const s of GATE_STATIONS)registry.register({...s,available:()=>gateOperationAvailable(state),actions:{interact:()=>({success:true})}});}
export class WaterwayGateCooperation extends CooperativeWaterwayHold{
 constructor(state,options={}){super(state,{stations:GATE_STATIONS,available:gateOperationAvailable,finish:completeWaterwayGate,progressText:'Opening the water gate...',...options});}
}
export function waterwayGateDialogue(){return {name:'Old Waterway',presentation:'important',sharedAdvance:true,lines:[
 {speaker:'Pip',text:"Look! It's flowing again!"},
 {speaker:'Peb',text:'And the water level is finally settling.'},
 {speaker:'Pip',text:'We fixed a whole river!'},
 {speaker:'Peb',text:'A small waterway.'},
 {speaker:'Pip',text:'A very important small waterway.'}
]};}
