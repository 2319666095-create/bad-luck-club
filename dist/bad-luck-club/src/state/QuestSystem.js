export const RECEIPT_QUEST='damaged_receipt';
export const HAZEL_LEAD='a_word_from_the_woods';
export const HAZEL_QUEST='hazel_undelivered_letter';
export const DRIZZLE_QUEST='drizzle_waterway';
export const DRIZZLE_STAGES=Object.freeze({NOT_ACCEPTED:'not_accepted',INVESTIGATE:'investigate',FILL:'fill_basin',GATE:'operate_gate',RETURN:'return_to_drizzle',COMPLETED:'completed'});
export const DRIZZLE_DESCRIPTION='Help Drizzle restore the natural water flow at Bramble Puddle.';
export function drizzleQuestStage(state){const q=state.quests.records[DRIZZLE_QUEST];return q?.status==='completed'?DRIZZLE_STAGES.COMPLETED:q?.status==='active'?(q.flags.stage??DRIZZLE_STAGES.INVESTIGATE):DRIZZLE_STAGES.NOT_ACCEPTED;}
// Shared by normal and future alternative solutions. Only an active fill stage may complete.
export function waterwayBasinFilled(state){return [DRIZZLE_STAGES.GATE,DRIZZLE_STAGES.RETURN,DRIZZLE_STAGES.COMPLETED].includes(drizzleQuestStage(state));}
export function completeWaterwayBasin(state){if(drizzleQuestStage(state)!==DRIZZLE_STAGES.FILL)return false;state.quests.flag(DRIZZLE_QUEST,'basinFilled',true);state.quests.flag(DRIZZLE_QUEST,'stage',DRIZZLE_STAGES.GATE);return true;}
export function waterwayGateOpened(state){return [DRIZZLE_STAGES.RETURN,DRIZZLE_STAGES.COMPLETED].includes(drizzleQuestStage(state));}
export function completeWaterwayGate(state){if(drizzleQuestStage(state)!==DRIZZLE_STAGES.GATE||!waterwayBasinFilled(state))return false;state.quests.flag(DRIZZLE_QUEST,'gateOpened',true);state.quests.flag(DRIZZLE_QUEST,'stage',DRIZZLE_STAGES.RETURN);return true;}
export const MOSS_ATTIC_QUEST='moss_attic_balance';
export const MOSS_PENNIES=20;
export function grantMossPennies(state){
 if(state.areas['moss-attic']?.balance?.completed!==true)return false;
 const quest=state.quests.get(MOSS_ATTIC_QUEST);
 if(quest.flags.penniesGranted)return false;
 state.luckyPennies+=MOSS_PENNIES;
 quest.flags.penniesGranted=true;
 return true;
}
export const CAMP_LEAD='hazel_forgotten_camp_lead';
export const CAMP_ECHOES='forgotten_camp_echoes';
export const campClueCount=q=>['camp_tent_investigated','camp_crates_investigated','camp_campfire_investigated'].filter(k=>q.flags[k]).length;
export function hazelAccepted(state){return ['active','completed'].includes(state.quests.records[HAZEL_QUEST]?.status);}
export function hazelMet(state){return state.areas['hazel-treehouse']?.metHazel===true||hazelAccepted(state);}
export function meetHazel(state){state.area('hazel-treehouse').metHazel=true;return state.quests.complete(HAZEL_LEAD);}
export const NIB_COIN_IDS=['nib-lost-coin-1','nib-lost-coin-2','nib-lost-coin-3'];
export function nibCoins(state){
 const q=state.quests.get('a_merchants_favor');
 return NIB_COIN_IDS.filter((id,i)=>q.flags[id]===true||(i===0&&q.flags.foundCoin===true));
}
export function questEntries(state){
 return Object.entries(state.quests.records).filter(([,q])=>q.status==='active'||q.status==='completed').map(([id,q])=>{
  let title=id.replaceAll('_',' '),detail='';
  if(id===DRIZZLE_QUEST){title='A Little Water Goes a Long Way';detail=({investigate:'Investigate the old waterway.',fill_basin:'Fill the stone basin.',operate_gate:'Operate the water gate together.',return_to_drizzle:'Return to Drizzle.'})[drizzleQuestStage(state)]??'Investigate the old waterway.';}
  if(id===HAZEL_LEAD){title='A Word from the Woods';detail='Visit Hazel at her treehouse.';}
  if(id===CAMP_LEAD){title='Where the Trail Ends';detail='Investigate the old camp in the western woods.';}
  if(id===CAMP_ECHOES){title='Echoes of the Forgotten';const f=q.flags;detail=!f.camp_investigation_dialogue_seen?`Investigate the abandoned campsite. (${campClueCount(q)}/3)`:!f.camp_log_intro_seen?'Investigate the fallen log.':!f.camp_log_moved?'Work together to move the fallen log.':!f.camp_record_box_opened||!f.camp_record_box_dialogue_seen?'Examine the old record box.':f.camp_marker_completion_dialogue_seen?'Return to the expedition record box.':f.camp_marker_base_discovered?'Clear the moss from the ancient trail marker.':f.camp_marker_inspected?'Examine the base of the ancient trail marker.':'Investigate the ancient trail marker.';}
  if(id===HAZEL_QUEST){title='The Undelivered Letter';detail=q.flags.routeDiscoverySeen?'Report your findings to Hazel.':q.flags.routeCompleted?'Speak to Hazel about the reconstructed route.':q.flags.mailDiscoverySeen?'Reconstruct the old route.':q.flags.mailCompleted?'Speak to Hazel about the triangle-marked letter.':q.flags.mailIntroSeen?'Match the letters with their destinations.':q.flags.indoorIntroSeen?'Investigate the Mail Shelf and Route Board.':"Enter Hazel's Treehouse.";}
  if(id==='a_merchants_favor'){title="A Merchant's Favor";const n=nibCoins(state).length;detail=n===3?'Return all three coins to Nib (3/3).':`Find Lucky Clover Coins in Western Woods (${n}/3).`;}
  if(id===RECEIPT_QUEST){title='A Damaged Receipt';detail=q.flags.verified?'Deliver the Archive Note to the records keeper.':'Take the Damaged Receipt to the Old Archives.';}
  if(id==='moss_attic_balance'){title="Moss's Attic Balance";detail='Hold the stabilizer while your friend balances the four weights. Unlock the basement hatch and earn 20 Lucky Pennies.';}
  if(id==='moss_broken_lift'){title="Moss's Broken Lift";const n=['rusty_wrench','spare_rope','wooden_peg'].filter(part=>state.moss?.installed?.[part]).length;detail=n===3?'Hold both workshop handles together.':`Find and install the lift parts (${n}/3 installed).`;}
  return {id,title,detail:q.status==='completed'?'Completed':detail||'Continue the quest.',status:q.status};
 }).sort((a,b)=>Number(a.status==='completed')-Number(b.status==='completed'));
}
export class QuestSystem {
 constructor(){this.records={};}
 get(id){return this.records[id]??(this.records[id]={status:'not_discovered',flags:{}});}
 activate(id){const q=this.get(id);if(q.status!=='not_discovered')return false;q.status='active';return true;}
 flag(id,key,value=true){const q=this.get(id);q.flags[key]=value;}
 complete(id){const q=this.get(id);if(q.status!=='active')return false;q.status='completed';return true;}
}
export function receiptObjective(state){const q=state.quests.get(RECEIPT_QUEST);if(q.status==='completed')return 'Optional quest complete · A Damaged Receipt';if(q.flags.verified)return 'Optional · Bring the Archive Note to the records keeper in Town Square';if(q.status==='active')return 'Optional · Take the Damaged Receipt to the Old Archives reading table';return 'Optional · A damaged receipt may be hidden in the forest grove';}
