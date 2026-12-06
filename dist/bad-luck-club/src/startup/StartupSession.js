import {FATE_COMBAT_LAB,seedLabCards} from '../combat/FateCombatLab.js';
import {DIALOGUE_PREVIEW} from '../ui/DialoguePreview.js';
import {BOOK_INVENTORY_PREVIEW} from '../ui/BookInventoryPreview.js';
import {COMBAT_CARD_PREVIEW} from '../cards/CombatCardPreview.js';
import {loadLocal,saveLocal} from '../state/LocalSave.js';
import {saveRouting} from '../state/SaveRouting.js';
import {MossIntroduction} from '../systems/MossIntroduction.js';
import {WATERWAY_LAYOUT_ENTRY} from '../world/WaterwayLayoutPreview.js';
import {isWaterwayVisualEntry} from '../world/WaterwayEnvironment.js';
export const TEST_DESTINATIONS=[['Registration Clearing','registration','start'],['Forest Entrance','woodland','tutorial'],['Dialogue UI Test','woodland',DIALOGUE_PREVIEW],['Book Inventory Test','woodland',BOOK_INVENTORY_PREVIEW],['Combat Card HUD Test','mushroom-battle',COMBAT_CARD_PREVIEW],['Fate Card Combat Lab','mushroom-battle',FATE_COMBAT_LAB],['Grumpy Mushroom Clearing','woodland','developerMushroom'],['Crooked Crossroads','woodland','developerCrossroads'],['Moss exterior · replay first encounter','woodland','moss'],['Moss ground floor','moss-ground','forest'],['Moss attic','moss-attic','lift'],['Nib exterior · Route A','woodland','nib'],['Nib’s Shop · Route B','nib-shop','forest']];
TEST_DESTINATIONS.push(["Hazel exterior - quest encounter",'woodland','hazel'],["Hazel's Treehouse - interior",'hazel-treehouse','forest']);
TEST_DESTINATIONS.push(["Drizzle's Hut & Creek - exterior",'woodland','developerDrizzle']);
TEST_DESTINATIONS.push(['Drizzle Hut - chest art preview','drizzle-hut','developerChestPreview']);
TEST_DESTINATIONS.push(['Forgotten Camp - campsite','woodland','camp']);
TEST_DESTINATIONS.push(['Bramble Puddle — E4.2 layout preview','woodland',WATERWAY_LAYOUT_ENTRY]);
TEST_DESTINATIONS.push(['Bramble Puddle — A: Initial','woodland','developerWaterwayInitial'],['Bramble Puddle — B: Basin Filled','woodland','developerWaterwayFilled'],['Bramble Puddle — C: Restored','woodland','developerWaterwayRestored']);
export function canContinue(state,storage){return loadLocal(new state.constructor(),storage);}
export function startSession(state,mode,{storage=globalThis.localStorage,destination=TEST_DESTINATIONS[0]}={}){
 saveRouting.storage=()=>storage;
 if(mode==='continue'){if(!loadLocal(state,storage))return null;saveRouting.select('normal');return {scene:state.checkpoint?.scene??'registration',entry:state.checkpoint?.entry,mode};}
 state.reset();
 if(mode==='developer'){
  if([COMBAT_CARD_PREVIEW,BOOK_INVENTORY_PREVIEW,DIALOGUE_PREVIEW,FATE_COMBAT_LAB].includes(destination[2])){
   saveRouting.select('developer');
   saveRouting.enabled=false;
   if(destination[2]===FATE_COMBAT_LAB)seedLabCards(state);
   return {scene:destination[1],entry:destination[2],mode};
  }
  loadLocal(state,storage);state.checkpoint=null;state.resumePending=false;saveRouting.select('developer');
  if(destination[1]==='woodland'&&destination[2]==='moss')new MossIntroduction(state).resetForTesting();
  if(destination[2]===WATERWAY_LAYOUT_ENTRY||isWaterwayVisualEntry(destination[2]))saveRouting.enabled=false;
  else if(destination[2]!=='developerChestPreview')saveLocal(state);return {scene:destination[1],entry:destination[2],mode};
 }
 saveRouting.select('normal');saveLocal(state);return {scene:'registration',entry:'start',mode:'fresh'};
}
