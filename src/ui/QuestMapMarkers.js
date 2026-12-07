import {CHAPTER_REGIONS} from '../world/ChapterRegions.js';
import {CAMP_ECHOES,CAMP_LEAD,DRIZZLE_STAGES,HAZEL_LEAD,HAZEL_QUEST,RECEIPT_QUEST,drizzleQuestStage,nibCoins} from '../state/QuestSystem.js';
import {ENCOUNTER_ZONE} from '../combat/MushroomEncounter.js';
import {BASIN_STATIONS} from '../systems/WaterwayBasinCooperation.js';
import {GATE_STATIONS} from '../systems/WaterwayGateCooperation.js?v=e53-1';
import {atticComplete} from '../systems/MossAtticPuzzle.js';
import {MOSS_PARTS,REPAIR_STATIONS} from '../systems/MossRepair.js';
import {mossRewardReady} from '../systems/MossReward.js';
import {drizzleInvited} from '../systems/DrizzleEncounter.js';

export function questMapMarkers(scene,state){
 const {def}=scene;
 if(def.mossArtPreview||scene.waterwayLayoutOnly||scene.chestPreviewOnly)return [];
 const markers=[];
 const quest=id=>state.quests.records[id];
 const active=id=>quest(id)?.status==='active';
 const unaccepted=id=>!quest(id)||quest(id).status==='not_discovered';
 const target=id=>def.objects?.find(o=>o.id===id)??def.props?.find(p=>p.id===id)??def.portals?.find(p=>p.id===id);
 const add=(point,label,kind='side')=>{
  if(typeof point==='string')point=target(point);
  if(point&&Number.isFinite(point.x)&&Number.isFinite(point.y)&&!markers.some(m=>m.x===point.x&&m.y===point.y&&m.kind===kind)){
   markers.push({x:point.x,y:point.y,label,kind});
  }
 };

 if(def.id==='registration'){
  const status=state.areas.registration?.tutorial?.status;
  if(status==='MOVEMENT_COMPLETE')add('registration-booth','Read the arrival notice','main');
  if(status==='NOTICE_INSPECTED'){
   add('tutorial-lever-0','Hold a gate lever','main');
   add('tutorial-lever-1','Hold the other gate lever','main');
  }
  if(status==='GATE_UNLOCKED')add('tutorial-to-forest','Enter the forest','main');
 }
 if(def.mushroomEncounter&&!state.areas.woodland?.mushroom?.completed)add(ENCOUNTER_ZONE,'Face the Grumpy Mushroom','main');
 if(def.puzzle&&!scene.puzzle?.solved&&!state.areas[def.id]?.solved){
  def.puzzle.plates.forEach(p=>add(p,'Stand on a seal','main'));
 }else if(def.id==='forest'&&!state.visited.has('town'))add('to-town','Continue to town','main');
 else if(def.id==='town'&&!state.visited.has('cave'))add('to-cave','Continue to Echoing Cave','main');
 else if(def.id==='cave'&&!state.visited.has('hq'))add('to-hq','Continue to Headquarters','main');
 else if(def.id==='hq'&&!state.completed)add(def.final,'Reach the Fate Machine together','main');

 if(active('a_merchants_favor')){
  const ready=nibCoins(state).length===3;
  if(def.id==='woodland'){
   if(ready)add('nib','Return the coins to Nib');
   else add(CHAPTER_REGIONS.find(region=>region.id==='west'),'Search Western Woods for coins');
  }
  if(def.id==='nib-shop'&&ready)add('nib-inside','Return the coins to Nib');
 }
 if(active(HAZEL_LEAD)&&def.id==='woodland')add('hazel-entry',"Visit Hazel’s treehouse");
 if(active(HAZEL_QUEST)){
  const f=quest(HAZEL_QUEST).flags;
  if(def.id==='woodland')add('hazel-entry', "Visit Hazel’s treehouse");
  if(def.id==='hazel-treehouse'){
   if(!f.indoorIntroSeen||f.routeCompleted||(f.mailCompleted&&!f.mailDiscoverySeen))add('hazel-inside','Speak to Hazel');
   else{
    add(f.mailDiscoverySeen?'hazel-desk':'hazel-mail',f.mailDiscoverySeen?'Research Desk':'Mail Shelf');
    add('hazel-board','Route Board');
   }
  }
 }
 if(active(RECEIPT_QUEST)){
  const verified=quest(RECEIPT_QUEST).flags.verified;
  if(def.id==='town')add(verified?'town-keeper':'to-archives',verified?'Bring the note to the records keeper':'Enter the Old Archives');
  if(def.id==='archives')add(verified?'to-town':def.props.find(p=>p.dialogue==='archives-table'),verified?'Return to Town Square':'Read the archive ledger');
 }
 const waterway=drizzleQuestStage(state);
 if(def.id==='woodland'){
  if(waterway===DRIZZLE_STAGES.INVESTIGATE)add('puddle','Drizzle · Investigate the old waterway');
  if(waterway===DRIZZLE_STAGES.FILL){
   BASIN_STATIONS.forEach(station=>add(station,`Drizzle · ${station.prompt}`));
  }
  if(waterway===DRIZZLE_STAGES.GATE)GATE_STATIONS.forEach(station=>add(station,'Drizzle · Operate the water gate together'));
  if(waterway===DRIZZLE_STAGES.RETURN)add('drizzle-entry','Return to Drizzle');
  if(active(CAMP_LEAD)&&!state.visited.has('forgotten-camp'))add('camp-door','Camp · Investigate the old camp');
  if(active(CAMP_ECHOES)){
   const f=quest(CAMP_ECHOES).flags;
   if(!f.camp_investigation_dialogue_seen)add('camp-door','Camp · Investigate the campsite');
   else if(!f.camp_log_moved)add('camp-fallen-log','Camp · Investigate the fallen log');
   else if(!f.camp_record_box_dialogue_seen||f.camp_marker_completion_dialogue_seen)add('camp-record-box','Camp · Examine the record box');
   else add('camp-ancient-trail-marker','Camp · Investigate the trail marker');
  }
 }
 if(def.id==='drizzle-hut'){
  if(waterway===DRIZZLE_STAGES.RETURN)add('drizzle-inside','Report to Drizzle');
  if([DRIZZLE_STAGES.INVESTIGATE,DRIZZLE_STAGES.FILL,DRIZZLE_STAGES.GATE].includes(waterway))add('drizzle-exit','Return to the waterway');
 }

 const moss=state.moss;
 const mossStoryFinished=state.areas['moss-basement']?.mossNarrative?.departureSeen;
 const mossRoute=(active('moss_broken_lift')||moss?.helpAccepted)&&!mossStoryFinished;
 if(def.id==='woodland'){
  if(unaccepted('a_merchants_favor'))add('nib','Visit Nib','available');
  if(unaccepted(HAZEL_QUEST)&&!active(HAZEL_LEAD))add('hazel','Visit Hazel','available');
  if(unaccepted(CAMP_ECHOES)&&(!active(CAMP_LEAD)||state.visited.has('forgotten-camp')))add('camp-door','Explore the old camp','available');
  if(!mossStoryFinished&&!mossRoute&&!moss?.repaired&&unaccepted('moss_broken_lift'))add('moss','Visit Moss','available');
  if(waterway===DRIZZLE_STAGES.NOT_ACCEPTED)add(drizzleInvited(state)?'drizzle-entry':'drizzle','Visit Drizzle','available');
 }
 if(mossRoute){
  if(def.id==='woodland'){
   const gearFound=moss?.repaired||moss?.installed?.rusty_wrench||state.inventory.has('rusty_wrench')||
    state.areas.woodland?.objects?.['moss-wrench-pickup']?.collected;
   add('moss-entry',gearFound?'Moss · Go to the burrow':'Moss · Search the burrow grounds for the gear');
  }
  if(def.id==='moss-ground'){
   if(atticComplete(state))add('basement-hatch','Enter the basement');
   else if(moss?.repaired)add('lift-up','Take the lift to the attic');
   else if(MOSS_PARTS.every(part=>moss?.installed?.[part]))REPAIR_STATIONS.forEach(point=>add(point,'Hold a repair station'));
   else add('lift-motor','Inspect the lift motor');
  }
  if(def.id==='moss-attic'){
   if(atticComplete(state))add('lift-down','Return to the ground floor');
   else add(scene.worldObjects?.registry.objects.find(o=>o.id==='attic-stabilizer'),'Balance the attic mechanism');
  }
  if(def.id==='moss-basement')add('basement-return','Return together via the ladder');
 }else if(def.id==='woodland'&&mossRewardReady(state))add('moss','Speak to Moss');
 return markers;
}
