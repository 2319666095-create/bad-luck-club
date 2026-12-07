import assert from 'node:assert/strict';
import test from 'node:test';
import {GameState} from '../src/state/GameState.js';
import {loadLocal,saveLocal} from '../src/state/LocalSave.js';
import {questMapMarkers} from '../src/ui/QuestMapMarkers.js';
import {createWoodland} from '../src/world/PlayableWorld.js';
import {mossFloors} from '../src/world/MossBurrow.js';
import {showInstalledRepairPart} from '../src/world/MossGroundArt.js';
import {basementStory} from '../src/data/dialogues.js';
import {grantMossReward,mossRewardReady,MOSS_REWARD} from '../src/systems/MossReward.js';

const loadAgain=state=>{
 const storage={getItem:()=>storage.value,setItem:(_key,value)=>{storage.value=value;}};
 assert(saveLocal(state,storage));
 const restored=new GameState();
 assert(loadLocal(restored,storage));
 return restored;
};

test('map follows active quest stages using authored coordinates without exposing coin pickups',()=>{
 const state=new GameState();
 const def=createWoodland();
 const markers=()=>questMapMarkers({def},state);
 const at=(id,kind='side')=>{
  const {x,y}=[...def.objects,...def.props,...def.portals].find(object=>object.id===id);
  return markers().some(point=>point.x===x&&point.y===y&&point.kind===kind);
 };
 assert(markers().some(marker=>marker.kind==='main'));
 assert(!at('hazel-entry'));
 state.quests.activate('a_word_from_the_woods');
 assert(at('hazel-entry'));
 state.quests.complete('a_word_from_the_woods');
 assert(!at('hazel-entry'));
 state.quests.activate('a_merchants_favor');
 assert(markers().some(marker=>marker.label==='Search Western Woods for coins'));
 for(let i=1;i<=3;i++){
  const id='nib-lost-coin-'+i;
  assert(!at(id));
  state.quests.flag('a_merchants_favor',id);
 }
 assert(at('nib'));
 state.quests.complete('a_merchants_favor');
 assert(!at('nib'));
 state.quests.activate('drizzle_waterway');
 assert(at('puddle'));
 state.quests.flag('drizzle_waterway','stage','return_to_drizzle');
 assert(!at('puddle'));
 assert(at('drizzle-entry'));
 state.quests.complete('drizzle_waterway');
 assert(!at('drizzle-entry'));
 state.area('woodland').mushroom={completed:true};
 assert(!markers().some(marker=>marker.kind==='main'));
});

test('Moss map advances from lift to basement and clears after the conversation',()=>{
 const state=new GameState();
 const [ground]=mossFloors(false);
 const markers=()=>questMapMarkers({def:ground},state).map(marker=>marker.label);
 assert.deepEqual(markers(),[]);
 state.moss={helpAccepted:true,repaired:true,installed:{}};
 assert.deepEqual(markers(),['Take the lift to the attic']);
 state.area('moss-attic').balance={completed:true};
 assert.deepEqual(markers(),['Enter the basement']);
 state.area('moss-basement').mossNarrative={arrivalSeen:true,departureSeen:true};
 assert.deepEqual(markers(),[]);
});

test('repaired lift keeps installed gear and hides loose repair sprites after a v1 reload',()=>{
 const state=new GameState();
 state.moss={helpAccepted:true,repaired:false,installed:{rusty_wrench:true,spare_rope:true,wooden_peg:true}};
 assert(showInstalledRepairPart(state.moss,'spare_rope'));
 state.moss.repaired=true;
 const restored=loadAgain(state);
 assert(showInstalledRepairPart(restored.moss,'rusty_wrench'));
 assert(!showInstalledRepairPart(restored.moss,'spare_rope'));
 assert(!showInstalledRepairPart(restored.moss,'wooden_peg'));
});

test('Moss pays once after departure, including older completed saves with no reward flag',()=>{
 let state=new GameState();
 state.luckyPennies=7;
 state.moss={helpAccepted:true,repaired:true,installed:{}};
 state.area('moss-attic').balance={completed:true};
 assert(!grantMossReward(state));
 basementStory(state,'arrival',()=>{}).onComplete();
 assert(!grantMossReward(state));
 assert(mossRewardReady(state,true));
 assert.equal(state.luckyPennies,7);
 basementStory(state,'departure',()=>{}).onComplete();
 state=loadAgain(state);
 assert(mossRewardReady(state));
 assert(grantMossReward(state));
 assert.equal(state.luckyPennies,7+MOSS_REWARD);
 state=loadAgain(state);
 assert(!grantMossReward(state));
 assert.equal(state.luckyPennies,7+MOSS_REWARD);
});

test('Camp, Moss and Drizzle share the woodland map and clear independently',()=>{
 const state=new GameState(),def=createWoodland();
 const markers=()=>questMapMarkers({def},state);
 state.moss={helpAccepted:true,repaired:false,installed:{}};
 state.quests.activate('moss_broken_lift');
 state.quests.activate('forgotten_camp_echoes');
 state.quests.activate('drizzle_waterway');
 const matches=(id,prefix)=>{
  const {x,y}=[...def.props,...def.objects,...def.portals].find(object=>object.id===id);
  return markers().some(point=>point.x===x&&point.y===y&&point.label.startsWith(prefix));
 };
 assert(matches('moss-entry','Moss'));
 assert(matches('camp-door','Camp'));
 assert(matches('puddle','Drizzle'));
 assert(!matches('camp-record-box','Camp'));
 state.quests.flag('forgotten_camp_echoes','camp_investigation_dialogue_seen');
 assert(matches('camp-fallen-log','Camp'));
 assert(!matches('camp-door','Camp'));
 state.quests.flag('forgotten_camp_echoes','camp_log_moved');
 assert(matches('camp-record-box','Camp'));
 state.quests.complete('forgotten_camp_echoes');
 assert(!markers().some(marker=>marker.label.startsWith('Camp')));
 state.quests.flag('drizzle_waterway','stage','fill_basin');
 assert.equal(markers().filter(marker=>marker.label.startsWith('Drizzle')).length,2);
 state.quests.flag('drizzle_waterway','stage','operate_gate');
 assert.equal(markers().filter(marker=>marker.label.startsWith('Drizzle')).length,2);
 state.quests.complete('drizzle_waterway');
 assert(!markers().some(marker=>marker.label.startsWith('Drizzle')));
 assert(matches('moss-entry','Moss'));
});

test('a fresh woodland map lists all five starting points, then follows acceptance and completion',()=>{
 const state=new GameState(),def=createWoodland();
 const available=()=>questMapMarkers({def},state).filter(marker=>marker.kind==='available');
 const starts=[
  ['nib',"Visit Nib",'a_merchants_favor'],
  ['hazel','Visit Hazel','hazel_undelivered_letter'],
  ['camp-door','Explore the old camp','forgotten_camp_echoes'],
  ['moss','Visit Moss','moss_broken_lift'],
  ['drizzle','Visit Drizzle','drizzle_waterway']
 ];
 assert.equal(available().length,5);
 for(const [id,label] of starts){
  const point=[...def.objects,...def.props].find(object=>object.id===id);
  assert(available().some(marker=>marker.label===label&&marker.x===point.x&&marker.y===point.y));
 }
 for(const [,label,quest] of starts){
  const before=available().length;
  state.quests.activate(quest);
  assert.equal(available().length,before-1);
  assert(!available().some(marker=>marker.label===label));
 }
 assert.equal(questMapMarkers({def},state).filter(marker=>marker.kind==='side').length,5);
 for(const [,label,quest] of starts){
  state.quests.complete(quest);
  assert(!available().some(marker=>marker.label===label));
 }
 state.area('moss-basement').mossNarrative={departureSeen:true};
 assert(!questMapMarkers({def},state).some(marker=>marker.kind!=='main'));
});
