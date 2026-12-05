import {DRIZZLE_QUEST,DRIZZLE_STAGES,drizzleQuestStage} from '../state/QuestSystem.js';
import {segmentIntersectsBox} from './InteractionSystem.js';

// Existing verified A/B/C spawn pair straddles this point on the basin-side path.
// This registry-only station adds neither artwork nor a solid.
export const WATERWAY_INVESTIGATION=Object.freeze({id:'drizzle-waterway-investigation',x:4420,y:3560,range:85,prompt:'Investigate the old waterway.'});
const lines=[
 {speaker:'Pip',text:"That's a lot of water going absolutely nowhere."},
 {speaker:'Peb',text:'Look. The channel on the other side is completely dry.'},
 {speaker:'Pip',text:'Maybe the water forgot where it was going.'},
 {speaker:'Peb',text:'Or the mechanism stopped working.'},
 {speaker:'Pip',text:'My explanation was more interesting.'},
 {speaker:'Peb',text:"Let's fill that stone basin first."}
];
export const investigationAvailable=state=>drizzleQuestStage(state)===DRIZZLE_STAGES.INVESTIGATE;
export function investigationReady(players,blockers=[]){
 return players?.length===2&&players.every(p=>Math.hypot(p.x-WATERWAY_INVESTIGATION.x,p.y-WATERWAY_INVESTIGATION.y)<WATERWAY_INVESTIGATION.range&&!blockers.some(s=>segmentIntersectsBox(p,WATERWAY_INVESTIGATION,s)));
}
export function registerWaterwayInvestigation(registry,state){
 return registry.register({...WATERWAY_INVESTIGATION,exclusive:true,available:()=>investigationAvailable(state),actions:{interact:(player,context)=>{
  if(!investigationAvailable(state))return {success:false};
  if(!investigationReady(context.players,context.blockers))return {success:false,feedback:'Bring both birds closer to investigate the old waterway.'};
  return {success:true,dialogue:{name:'Old Waterway',presentation:'important',lines:lines.map(l=>({...l})),onComplete:()=>{
   if(investigationAvailable(state))state.quests.flag(DRIZZLE_QUEST,'stage',DRIZZLE_STAGES.FILL);
  }}};
 }}});
}
