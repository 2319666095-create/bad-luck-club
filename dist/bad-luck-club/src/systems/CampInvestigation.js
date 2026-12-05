import {CAMP_LEAD,CAMP_ECHOES,campClueCount} from '../state/QuestSystem.js';
import {saveLocal} from '../state/LocalSave.js';
const P=text=>({speaker:'Pip',text}), B=text=>({speaker:'Peb',text}), N=text=>({speaker:'Recovered Note',text});
const dialogue=(lines,onComplete)=>({name:'Forgotten Camp',presentation:'important',sharedAdvance:true,lines,onComplete});
const clues={
 'camp-door':{flag:'camp_tent_investigated',title:'The Repeating Trail',lines:[N('We followed the northern trail again today. Somehow, it brought us straight back to camp.'),P('Maybe they just got lost?'),B('According to this, they tried the same trail three times.'),P("That's a lot of getting lost.")]},
 'camp-supply-crates':{flag:'camp_crates_investigated',title:'Supplies for Two',lines:[B('Two cups. Two bedrolls. Two sets of supplies.'),P('There were two of them?'),B('Most likely.'),P('Just like us!'),B('Hopefully with a better sense of direction.')]},
 'camp-extinguished-campfire':{flag:'camp_campfire_investigated',title:'Trust the Markings',lines:[N('The maps are no longer reliable. Follow the old markings instead.'),P("What's wrong with their maps?"),B("Perhaps the maps weren't the problem."),P('Then what was?'),B("That's what worries me.")]}
};
const logIntro=[P("There it is! Something's stuck underneath!"),P("I'll move it!"),B('That log is bigger than you.'),P("Then it's a good thing there are two of us!"),B('Fine. Take the other end.')];
const boxDiscovery=[P('We did it!'),B('And without breaking anything. Remarkable.'),P('Look! The box!')];
const boxNote=[N('If the trail brings us back again, look for the stone bearing the old emblem. The answer may be there.'),N('The remaining pages are faded and difficult to read.'),P('An old emblem?'),B('There was a carving on that stone nearby.'),P("Maybe that's what they meant!"),B("Let's find out.")];
export const CAMP_MARKER='camp-ancient-trail-marker';
export const CAMP_MARKER_BASE='camp-marker-base';
export const CAMP_JOURNAL='recovered_expedition_journal';
export const CAMP_REWARD=20;
export const finalBoxAvailable=f=>Boolean(f.camp_record_box_opened&&f.camp_marker_inscription_revealed&&f.camp_marker_completion_dialogue_seen);
const J=text=>({speaker:'Recovered Expedition Journal',text});
export const journalPages=[J('Author: Unknown\nDate: Unknown'),J('Entry I\nWe have passed the same tree three times today. Each time, we were certain we had taken a different path.'),J('Something about this forest is not right.'),J('Entry II\nMy companion insists that we stop relying on our maps. The old stone markings seem to remain unchanged, even when the paths do not.'),J('For now, we will follow them.'),J('Final Entry\nWe have decided to leave the camp behind.'),J('If anyone finds these records, remember this: the forest may change, but you do not have to face it alone.'),J('The remaining pages are blank.')];
const finalIntro=[P("Let's see those records again!"),B('Wait. These words match the inscription on the stone.'),B('I think I can make sense of the rest now.'),P('What does it say?')];
const finalStory=[P('They were just like us.'),P('Two travelers trying to find their way.'),B('And dealing with a forest that refused to make sense.'),P('Do you think they made it out?'),B("I don't know."),B('But they left us something useful.'),P('The journal?'),B('A reminder.'),B('Whatever happens, we should stick together.'),P('Even when I get us lost?'),B('Especially then.'),P('Good! Because I have absolutely no idea where we\'re going next.'),P('Oh! They left some pennies in here, too!'),B('Those might come in handy.'),P('More supplies!')];
export function completeCamp(state,notify,persist){const q=state.quests.get(CAMP_ECHOES),f=q.flags;if(q.status!=='active'||!finalBoxAvailable(f)||!f.camp_journal_discovered||f.camp_reward_granted)return false;state.inventory.addUnique(CAMP_JOURNAL);state.luckyPennies+=CAMP_REWARD;f.camp_final_dialogue_seen=true;f.camp_reward_granted=true;state.quests.complete(CAMP_ECHOES);persist();notify('Exploration Completed: Echoes of the Forgotten');return true;}
const finalDialogue=(state,notify,persist)=>dialogue([...finalIntro,...journalPages,...finalStory],()=>completeCamp(state,notify,persist));
export const markerAvailable=f=>Boolean(f.camp_log_moved&&f.camp_record_box_opened&&f.camp_record_box_dialogue_seen);
const markerIntro=[P('This must be the stone mentioned in the note!'),B('The emblem matches. But the carving is badly worn.'),P("Maybe there's something else on it?"),B("Let's examine the base.")];
const markerBase=[P("There's something under all this moss!"),B("Careful. We don't want to damage whatever's underneath.")];
const compassHint=[P("Hey! Hazel's compass is moving!"),B('The needle is pointing toward the base of the stone.'),P("So it's not just a broken compass!"),B("I don't think Hazel would have given us a broken compass."),P('You never know.')];
const inscription=N('When the paths forget their way, trust the marks that remain. What is lost may yet be found.');
const markerEnd=[inscription,P("Can paths really forget where they're going?"),B("After everything we've seen, I'm not ruling it out."),P('Do you think the travelers found what they were looking for?'),B('Maybe they wrote something about it in those records.'),P("Let's go back to the box!")];
const inscriptionDialogue=(f,persist)=>dialogue(markerEnd,()=>{if(!f.camp_marker_completion_dialogue_seen){f.camp_marker_completion_dialogue_seen=true;persist();}});
export function markerStage(state){const f=state.quests.get(CAMP_ECHOES).flags;if(!markerAvailable(f))return 'locked';if(f.camp_marker_inscription_revealed)return 'revealed';if(f.camp_marker_base_discovered)return 'clear';if(state.inventory.has('wayfinders_compass')&&!f.camp_marker_compass_hint_seen)return 'compass';return f.camp_marker_inspected?'base':'inspect';}
export const campObjectIds=[...Object.keys(clues),'camp-fallen-log','camp-ancient-trail-marker','camp-record-box'];
export function campNarrative(state,players,notify=()=>{},persist=()=>saveLocal(state)){
 if(players.length!==2)return null;
 const near=p=>Math.hypot(p.x-1168,p.y-4015)<300;
 if(!players.some(near))return null;
 const q=state.quests.get(CAMP_ECHOES),f=q.flags;
 if(!f.camp_intro_seen){
  if(!players.every(p=>Math.hypot(p.x-1168,p.y-4015)<240))return null;
  const guided=['active','completed'].includes(state.quests.records[CAMP_LEAD]?.status);
  return dialogue(guided?[P('Look! An old campsite!'),P('This must be the place Hazel was talking about!'),B('It certainly looks forgotten.'),B("Let's see if anyone left something behind.")]:[P("Hey! Someone's been camping here!"),B('A long time ago, judging by the state of that tent.'),P('Maybe they left something interesting!'),B('Only one way to find out.')],()=>{if(f.camp_intro_seen)return;f.camp_intro_seen=true;state.quests.activate(CAMP_ECHOES);persist();notify('Exploration started: Echoes of the Forgotten');});
 }
 if(campClueCount(q)===3&&!f.camp_investigation_dialogue_seen)return dialogue([P("Wait! There's something underneath that log!"),B('It looks like an old wooden box.'),P("Maybe there's more inside!"),B("Let's take a closer look.")],()=>{f.camp_investigation_completed=true;f.camp_investigation_dialogue_seen=true;persist();});
 if(f.camp_log_moved&&!f.camp_record_box_discovery_dialogue_seen)return dialogue(boxDiscovery,()=>{if(f.camp_record_box_discovery_dialogue_seen)return;f.camp_record_box_discovery_dialogue_seen=true;persist();});
 if(f.camp_record_box_opened&&!f.camp_record_box_dialogue_seen)return dialogue(boxNote,()=>{if(f.camp_record_box_dialogue_seen)return;f.camp_record_box_dialogue_seen=true;persist();});
 if(f.camp_marker_inscription_revealed&&!f.camp_marker_completion_dialogue_seen)return inscriptionDialogue(f,persist);
 if(q.status==='active'&&f.camp_journal_discovered&&!f.camp_final_dialogue_seen&&finalBoxAvailable(f))return finalDialogue(state,notify,persist);
 return null;
}
export function inspectCamp(state,id,notify=()=>{},persist=()=>saveLocal(state)){
 const q=state.quests.get(CAMP_ECHOES),f=q.flags,c=clues[id];
 if(id==='camp-fallen-log'){
  if(campClueCount(q)!==3||!f.camp_investigation_dialogue_seen)return {success:true,feedback:campClueCount(q)===3?'Something appears to be trapped underneath the log.':'A fallen tree trunk covered in moss.'};
  if(!f.camp_log_intro_seen)return {success:true,dialogue:dialogue(logIntro,()=>{if(f.camp_log_intro_seen)return;f.camp_log_intro_seen=true;persist();})};
  if(!f.camp_log_moved)return {success:true,feedback:'Stand at either marked end of the log and interact. Both travellers are needed.'};
  return {success:true,feedback:'The old log has been moved.'};
 }
 if(id==='camp-record-box'){
  if(finalBoxAvailable(f)){if(q.status==='completed'||f.camp_reward_granted)return {success:true,dialogue:dialogue(journalPages)};if(q.status==='active'){if(!f.camp_journal_discovered){f.camp_journal_discovered=true;persist();}return {success:true,dialogue:finalDialogue(state,notify,persist)};}}
  if(!f.camp_record_box_discovered&&!f.camp_log_moved)return {success:true,feedback:'There is nothing here yet.'};
  if(f.camp_log_moved)f.camp_record_box_discovered=true;
  if(!f.camp_record_box_opened){f.camp_record_box_opened=true;persist();notify('Record box opened');}
  if(!f.camp_record_box_dialogue_seen)return {success:true,dialogue:dialogue(boxNote,()=>{if(f.camp_record_box_dialogue_seen)return;f.camp_record_box_dialogue_seen=true;persist();})};
  if(f.camp_record_box_dialogue_seen)return {success:true,dialogue:dialogue(boxNote.slice(0,2))};
  return {success:true};
 }
 if(id===CAMP_MARKER||id===CAMP_MARKER_BASE){
  const stage=markerStage(state);
  if(stage==='locked')return {success:true,feedback:'An old stone marker with a weathered carving.'};
  if(stage==='revealed')return {success:true,dialogue:f.camp_marker_completion_dialogue_seen?dialogue([inscription]):inscriptionDialogue(f,persist)};
  if(stage==='compass')return {success:true,dialogue:dialogue(compassHint,()=>{if(f.camp_marker_base_discovered)return;f.camp_marker_compass_hint_seen=true;f.camp_marker_inspected=true;f.camp_marker_base_discovered=true;persist();})};
  if(stage==='inspect')return {success:true,dialogue:dialogue(markerIntro,()=>{f.camp_marker_inspected=true;persist();})};
  if(stage==='base')return {success:true,dialogue:dialogue(markerBase,()=>{f.camp_marker_base_discovered=true;persist();})};
  if(stage==='clear'){f.camp_marker_inscription_revealed=true;persist();notify('Hidden Inscription Discovered!');return {success:true,markerRevealEffect:true,dialogue:inscriptionDialogue(f,persist)};}
 }
 if(!c)return {success:false};
 if(f[c.flag])return {success:true,dialogue:dialogue(c.lines)};
 if(q.status!=='active'||!f.camp_intro_seen)return {success:true,feedback:'Gather both travellers at the campsite first.'};
 return {success:true,dialogue:dialogue(c.lines,()=>{if(f[c.flag])return;f[c.flag]=true;if(campClueCount(q)===3)f.camp_investigation_completed=true;persist();notify('Clue Discovered: '+c.title);})};
}

// Camp-only co-op state. Readiness is deliberately transient; durable state lives in quest flags.
export class CampLogCooperation{
 constructor(scene,state,persist=()=>saveLocal(state)){
  this.scene=scene;this.state=state;this.persist=persist;scene.ui??={notify:()=>{}};this.ready=[null,null];this.moving=false;this.elapsed=0;
  this.log=scene.def.props.find(p=>p.id==='camp-fallen-log');this.stations=this.log?.stations??[];this.destination=this.log?.destination;
  if(this.state.quests.get(CAMP_ECHOES).flags.camp_log_moved&&this.log&&this.destination){this.log.x=this.destination.x;this.log.y=this.destination.y;}
 }
 enabled(){const f=this.state.quests.get(CAMP_ECHOES).flags;return campClueCount(this.state.quests.get(CAMP_ECHOES))===3&&f.camp_investigation_dialogue_seen&&f.camp_log_intro_seen&&!f.camp_log_moved;}
 confirm(player,station){
  if(!this.enabled()||this.moving)return {success:false};
  const index=player.index??0,point=this.stations[station];if(!point||Math.hypot(player.x-point.x,player.y-point.y)>65)return {success:false,feedback:'Stand at the marked end of the log first.'};
  if(this.ready[index]===station)this.ready[index]=null;else this.ready[index]=station;
  return {success:true};
 }
 status(){if(this.moving)return 'Working together to move the log...';const n=this.ready.filter(v=>v!==null).length;return n?'Waiting for your partner...':'';}
 update(dt){
  if(!this.log||!this.enabled()&&!this.moving)return false;
  if(this.moving){
   this.elapsed=Math.min(1.2,this.elapsed+dt);const t=this.elapsed/1.2;
   this.log.x=this.startLog.x+(this.destination.x-this.startLog.x)*t;this.log.y=this.startLog.y+(this.destination.y-this.startLog.y)*t;
   this.startPlayers.forEach((p,i)=>{this.scene.players[i].x=p.x+(this.destination.x-this.startLog.x)*t;this.scene.players[i].y=p.y+(this.destination.y-this.startLog.y)*t;});
   if(t>=1){const f=this.state.quests.get(CAMP_ECHOES).flags;this.log.x=this.destination.x;this.log.y=this.destination.y;f.camp_log_moved=true;f.camp_record_box_discovered=true;this.moving=false;this.ready=[null,null];this.persist();this.scene.ui.notify('Record Box Discovered!');}
   return true;
  }
  for(let i=0;i<2;i++)if(this.ready[i]!==null){const point=this.stations[this.ready[i]];if(!point||Math.hypot(this.scene.players[i].x-point.x,this.scene.players[i].y-point.y)>75)this.ready[i]=null;}
  if(this.ready[0]!==null&&this.ready[1]!==null&&this.ready[0]!==this.ready[1]){
   this.moving=true;this.elapsed=0;this.startLog={x:this.log.x,y:this.log.y};this.startPlayers=this.scene.players.map(p=>({x:p.x,y:p.y}));return true;
  }
  return false;
 }
}
