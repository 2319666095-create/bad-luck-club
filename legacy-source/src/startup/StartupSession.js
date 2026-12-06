import {loadLocal,saveLocal} from '../state/LocalSave.js';
import {DEV_SAVE,saveRouting} from '../state/SaveRouting.js';
import {MossIntroduction} from '../systems/MossIntroduction.js';
export const TEST_DESTINATIONS=[['Registration Clearing','registration','start'],['Forest Entrance','woodland','tutorial'],['Grumpy Mushroom Clearing','woodland','developerMushroom'],['Crooked Crossroads','woodland','developerCrossroads'],['Moss exterior · replay first encounter','woodland','moss'],['Moss ground floor','moss-ground','forest'],['Moss attic','moss-attic','lift'],['Moss basement','moss-basement','hatch']];
export function canContinue(state,storage){return loadLocal(new state.constructor(),storage);}
export function startSession(state,mode,{storage=globalThis.localStorage,destination=TEST_DESTINATIONS[0]}={}){
 saveRouting.storage=()=>storage;
 if(mode==='continue'){if(!loadLocal(state,storage))return null;saveRouting.select('normal');return {scene:state.checkpoint?.scene??'registration',entry:state.checkpoint?.entry,mode};}
 state.reset();
 if(mode==='developer'){
  const basementReview=destination[1]==='moss-basement';
  if(!basementReview||!loadLocal(state,{getItem:()=>storage?.getItem(DEV_SAVE)}))loadLocal(state,storage);
  state.checkpoint=null;state.resumePending=false;saveRouting.select('developer');
  if(destination[1]==='woodland'&&destination[2]==='moss')new MossIntroduction(state).resetForTesting();
  saveLocal(state);return {scene:destination[1],entry:destination[2],mode};
 }
 saveRouting.select('normal');saveLocal(state);return {scene:'registration',entry:'start',mode:'fresh'};
}
