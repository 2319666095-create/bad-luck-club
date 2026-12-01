import {CAMP_LEAD,CAMP_ECHOES,campClueCount} from '../state/QuestSystem.js';
import {saveLocal} from '../state/LocalSave.js';
const P=text=>({speaker:'Pip',text}), B=text=>({speaker:'Peb',text}), N=text=>({speaker:'Recovered Note',text});
const dialogue=(lines,onComplete)=>({name:'Forgotten Camp',presentation:'important',sharedAdvance:true,lines,onComplete});
const clues={
 'camp-door':{flag:'camp_tent_investigated',title:'The Repeating Trail',lines:[N('We followed the northern trail again today. Somehow, it brought us straight back to camp.'),P('Maybe they just got lost?'),B('According to this, they tried the same trail three times.'),P("That's a lot of getting lost.")]},
 'camp-supply-crates':{flag:'camp_crates_investigated',title:'Supplies for Two',lines:[B('Two cups. Two bedrolls. Two sets of supplies.'),P('There were two of them?'),B('Most likely.'),P('Just like us!'),B('Hopefully with a better sense of direction.')]},
 'camp-extinguished-campfire':{flag:'camp_campfire_investigated',title:'Trust the Markings',lines:[N('The maps are no longer reliable. Follow the old markings instead.'),P("What's wrong with their maps?"),B("Perhaps the maps weren't the problem."),P('Then what was?'),B("That's what worries me.")]}
};
export const campObjectIds=[...Object.keys(clues),'camp-fallen-log','camp-ancient-trail-marker'];
export function campNarrative(state,players,notify=()=>{},persist=()=>saveLocal(state)){
 if(players.length!==2)return null;
 const near=p=>Math.hypot(p.x-1168,p.y-4015)<300;
 if(!players.some(near))return null;
 const q=state.quests.get(CAMP_ECHOES),f=q.flags;
 if(!f.camp_intro_seen){
  if(!players.every(p=>Math.hypot(p.x-1168,p.y-4015)<240))return null;
  const guided=['active','completed'].includes(state.quests.records[CAMP_LEAD]?.status);
  return dialogue(guided?[P('Look! An old campsite!'),P('This must be the place Hazel was talking about!'),B('It certainly looks forgotten.'),B("Let's see if anyone left something behind.")]:[P("Hey! Someone's been camping here!"),B("A long time ago, judging by the state of that tent."),P('Maybe they left something interesting!'),B('Only one way to find out.')],()=>{if(f.camp_intro_seen)return;f.camp_intro_seen=true;state.quests.activate(CAMP_ECHOES);persist();notify('Exploration started: Echoes of the Forgotten');});
 }
 if(campClueCount(q)===3&&!f.camp_investigation_dialogue_seen)return dialogue([P("Wait! There's something underneath that log!"),B('It looks like an old wooden box.'),P("Maybe there's more inside!"),B("Let's take a closer look.")],()=>{f.camp_investigation_completed=true;f.camp_investigation_dialogue_seen=true;persist();});
 return null;
}
export function inspectCamp(state,id,notify=()=>{},persist=()=>saveLocal(state)){
 const q=state.quests.get(CAMP_ECHOES),f=q.flags,c=clues[id];
 if(id==='camp-fallen-log')return {success:true,feedback:campClueCount(q)===3?'Something appears to be trapped underneath the log.':'A fallen tree trunk covered in moss.'};
 if(id==='camp-ancient-trail-marker')return {success:true,feedback:'An old stone marker with a weathered carving.'};
 if(!c)return {success:false};
 if(q.status!=='active'||!f.camp_intro_seen)return {success:true,feedback:'Gather both travellers at the campsite first.'};
 if(f[c.flag])return {success:true,feedback:'Clue already recorded: '+c.title};
 return {success:true,dialogue:dialogue(c.lines,()=>{if(f[c.flag])return;f[c.flag]=true;if(campClueCount(q)===3)f.camp_investigation_completed=true;persist();notify('Clue Discovered: '+c.title);})};
}
