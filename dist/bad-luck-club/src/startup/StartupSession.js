import {FATE_COMBAT_LAB,seedLabCards} from '../combat/FateCombatLab.js';
import {DIALOGUE_PREVIEW} from '../ui/DialoguePreview.js';
import {BOOK_INVENTORY_PREVIEW} from '../ui/BookInventoryPreview.js';
import {COMBAT_CARD_PREVIEW} from '../cards/CombatCardPreview.js';
import {loadLocal,saveLocal} from '../state/LocalSave.js';
import {saveRouting} from '../state/SaveRouting.js';
import {MossIntroduction} from '../systems/MossIntroduction.js';
import {WATERWAY_LAYOUT_ENTRY} from '../world/WaterwayLayoutPreview.js';
import {isWaterwayVisualEntry} from '../world/WaterwayEnvironment.js';
import {MOSS_PREVIEW_DESTINATIONS,isMossPreviewEntry} from '../world/MossArtPreview.js';
import {mossState,MossRepair,MOSS_PARTS} from '../systems/MossRepair.js';
const MOSS_FULL_ROUTE_TEST=['Moss · Full Route Test','moss-ground','developerMossFullRoute'];
const BASEMENT_STORY_TEST=['Basement Secret · Story Test','moss-basement','hatch'];
export const TEST_DESTINATIONS=[['Registration Clearing','registration','start'],['Forest Entrance','woodland','tutorial'],['Dialogue UI Test','woodland',DIALOGUE_PREVIEW],['Book Inventory Test','woodland',BOOK_INVENTORY_PREVIEW],['Combat Card HUD Test','mushroom-battle',COMBAT_CARD_PREVIEW],['Fate Card Combat Lab','mushroom-battle',FATE_COMBAT_LAB],['Grumpy Mushroom Clearing','woodland','developerMushroom'],['Crooked Crossroads','woodland','developerCrossroads'],['Moss exterior · replay first encounter','woodland','moss'],['Moss ground floor','moss-ground','forest'],['Moss attic','moss-attic','lift'],['Nib exterior · Route A','woodland','nib'],['Nib’s Shop · Route B','nib-shop','forest']];
TEST_DESTINATIONS.push(["Hazel exterior - quest encounter",'woodland','hazel'],["Hazel's Treehouse - interior",'hazel-treehouse','forest']);
TEST_DESTINATIONS.push(["Drizzle's Hut & Creek - exterior",'woodland','developerDrizzle']);
TEST_DESTINATIONS.push(['Drizzle Hut - chest art preview','drizzle-hut','developerChestPreview']);
TEST_DESTINATIONS.push(['Forgotten Camp - campsite','woodland','camp']);
TEST_DESTINATIONS.push(['Bramble Puddle — E4.2 layout preview','woodland',WATERWAY_LAYOUT_ENTRY]);
TEST_DESTINATIONS.push(['Bramble Puddle — A: Initial','woodland','developerWaterwayInitial'],['Bramble Puddle — B: Basin Filled','woodland','developerWaterwayFilled'],['Bramble Puddle — C: Restored','woodland','developerWaterwayRestored']);
TEST_DESTINATIONS.push(['Boss Test · Unlucky Tree','unlucky-tree','bossTest']);
TEST_DESTINATIONS.push(MOSS_FULL_ROUTE_TEST,BASEMENT_STORY_TEST,...MOSS_PREVIEW_DESTINATIONS);
export function canContinue(state,storage){return loadLocal(new state.constructor(),storage);}
export function startSession(state,mode,{storage=globalThis.localStorage,destination=TEST_DESTINATIONS[0]}={}){
 saveRouting.storage=()=>storage;
 if(mode==='continue'){if(!loadLocal(state,storage))return null;saveRouting.select('normal');return {scene:state.checkpoint?.scene??'registration',entry:state.checkpoint?.entry,mode};}
 state.reset();
 if(mode==='developer'){
  if([COMBAT_CARD_PREVIEW,BOOK_INVENTORY_PREVIEW,DIALOGUE_PREVIEW,FATE_COMBAT_LAB,'bossTest'].includes(destination[2])){
   saveRouting.select('developer');
   saveRouting.enabled=false;
   if(destination[2]===FATE_COMBAT_LAB)seedLabCards(state);
   return {scene:destination[1],entry:destination[2],mode};
  }
  const fullMossRoute=destination[1]===MOSS_FULL_ROUTE_TEST[1]&&destination[2]===MOSS_FULL_ROUTE_TEST[2];
  const basementReview=destination[1]===BASEMENT_STORY_TEST[1]&&destination[2]===BASEMENT_STORY_TEST[2];
  if(fullMossRoute||basementReview){
   saveRouting.select('developer');
   saveRouting.enabled=false;
   if(fullMossRoute){
    const repair=new MossRepair(state);
    repair.accept();
    for(const part of MOSS_PARTS)state.inventory.add(part);
    // Give Peb the existing personal raincloud for the alternate Attic solution.
    state.players[1].combatMisfortune=15;
    return {scene:destination[1],entry:'forest',mode,basementStoryTest:true};
   }
   const moss=mossState(state);
   moss.repaired=true;
   moss.installed=Object.fromEntries(MOSS_PARTS.map(id=>[id,true]));
   const ground=state.area('moss-ground');
   ground.basementUnlocked=true;
   ground.mossNarrative={liftAcknowledged:true};
   const attic=state.area('moss-attic');
   attic.balance={completed:true,route:'normal',locations:{2:'left',3:'right',5:'right',6:'left'}};
   attic.mossNarrative={arrivalSeen:true,completionSeen:true};
   return {scene:destination[1],entry:destination[2],mode,basementStoryTest:true};
  }
  loadLocal(state,storage);state.checkpoint=null;state.resumePending=false;saveRouting.select('developer');
  if(destination[1]==='woodland'&&destination[2]==='moss')new MossIntroduction(state).resetForTesting();
  if(isMossPreviewEntry(destination[2])){saveRouting.enabled=false;const m=mossState(state);m.repaired=true;m.installed=Object.fromEntries(MOSS_PARTS.map(id=>[id,true]));}
  else if(destination[2]===WATERWAY_LAYOUT_ENTRY||isWaterwayVisualEntry(destination[2]))saveRouting.enabled=false;
  else if(destination[2]!=='developerChestPreview')saveLocal(state);return {scene:destination[1],entry:destination[2],mode};
 }
 saveRouting.select('normal');saveLocal(state);return {scene:'registration',entry:'start',mode:'fresh'};
}
