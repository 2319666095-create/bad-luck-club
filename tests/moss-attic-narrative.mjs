import assert from 'node:assert/strict';
import fs from 'node:fs';
import {GameState} from '../src/state/GameState.js';
import {MossAtticNarrative,MOSS_LIFT_LINES,MOSS_ARRIVAL_LINES,MOSS_GUIDANCE_LINES,MOSS_DISASTER_LINES,MOSS_BASEMENT_LINES} from '../src/systems/MossAtticNarrative.js';
import {MossRepair,MOSS_PARTS,REPAIR_STATIONS} from '../src/systems/MossRepair.js';
import {MossAtticPuzzle,ATTIC_RAIN} from '../src/systems/MossAtticPuzzle.js';
import {showAtticRainFeedback,attachStationaryMoss} from '../src/world/MossAtticPolish.js';
import {raincloudSummary} from '../src/systems/OfficialRaincloudTutorial.js';
import {APPROVED_ATTIC_ANCHORS as A,sourcePoint} from '../src/world/MossAtticArt.js';
import {mossFloors} from '../src/world/MossBurrow.js';
import {buildRuntimeGeometry} from '../src/world/geometry.js';
import {WorldObjects} from '../src/systems/WorldObjects.js';
import {DialogueSession} from '../src/systems/DialogueSession.js';
import {saveLocal,loadLocal} from '../src/state/LocalSave.js';
let checks=0;const check=(v,m)=>{assert(v,m);checks++;};
const text=d=>d.lines.map(l=>typeof l==='string'?l:l.text);
function session(){const dialogue=new DialogueSession();return {dialogue,get paused(){return dialogue.active;},startDialogue:(d,owner)=>dialogue.open(d,owner)};}
function finish(ui){let i=0;while(ui.dialogue.active){check(ui.dialogue.advance(i++%2),'both birds can advance shared dialogue');assert(i<30);}}
{
 const state=new GameState(),repair=new MossRepair(state),ui=session();let persisted=0;
 const n=new MossAtticNarrative(state,()=>persisted++);
 check(n.lift(false)===null,'no acknowledgement before actual repair');repair.accept();repair.data.installed=Object.fromEntries(MOSS_PARTS.map(id=>[id,true]));
 for(let i=0;i<60;i++)repair.tick(REPAIR_STATIONS,[{interactHeld:true},{interactHeld:true}],.04);
 check(repair.data.repaired,'existing lift mechanics complete');
 const d=n.lift(true);assert.deepEqual(text(d),MOSS_LIFT_LINES);check(n.open(ui,d),'approved lift acknowledgement opens');
 check(n.lift(true)===null,'no duplicate acknowledgement while open');check(!ui.dialogue.cancel(0),'required transition cannot be canceled');
 finish(ui);check(persisted===1&&n.lift(true)===null,'lift invitation once only');d.onComplete();check(persisted===1,'callback idempotent');
 const storage={v:null,setItem(k,v){this.v=v;},getItem(){return this.v;}};saveLocal(state,storage);const restored=new GameState();loadLocal(restored,storage);
 check(new MossAtticNarrative(restored).lift(true)===null,'acknowledgement saved in existing area architecture');
 check(!state.completed,'optional Moss story does not complete or gate main story');
}
for(const route of ['normal','beautiful-disaster']){
 const state=new GameState(),m=new MossAtticPuzzle(state),n=new MossAtticNarrative(state),ui=session();
 const unrelated=JSON.stringify(state.quests.records),d=n.next(m.data);assert.deepEqual(text(d),[...MOSS_ARRIVAL_LINES,...MOSS_GUIDANCE_LINES]);
 check(!text(d).some(l=>/2\s*\+|3\s*\+|Fate Exchange|identity/i.test(l)),'guidance reveals neither combination nor identity');
 n.open(ui,d);finish(ui);check(n.next(m.data)===null,'arrival and guidance not repeated');
 let hint=n.next(m.data,{idle:true});assert.deepEqual(text(hint),MOSS_GUIDANCE_LINES.slice(3));n.open(ui,hint);finish(ui);check(n.next(m.data,{idle:true})===null,'idle hint once');
 hint=n.next(m.data,{incorrect:true});check(text(hint)[0]==='Have another look at both sides.','incorrect balance context');n.open(ui,hint);finish(ui);check(n.next(m.data,{incorrect:true})===null,'incorrect hint once');
 if(route==='normal'){
  m.data.locations={2:'left',6:'left',3:'right',5:'right'};
  check(m.tick([{index:0,...A.stabilizer},{index:1,...A.right}],[{interactHeld:true},{}],.04),'normal 8/8 completion with held stabilizer');
 }else{
  state.players[1].combatMisfortune=15;
  for(let i=0;i<80;i++)m.tick([{index:0,x:900,y:700},{index:1,...ATTIC_RAIN}],[{},{}],.04,i=>i===1);
  check(m.data.completed,'existing cloud route completes');check(n.next(m.data)===null,'established bad luck feedback precedes Moss reaction');
  const room={atticPuzzle:m};check(showAtticRainFeedback(room,ui,()=>{}),'original A Little Bad Luck opens');assert.strictEqual(ui.dialogue.definition.lines,raincloudSummary.lines);finish(ui);
  check(m.data.rainSummarySeen,'canonical feedback marked once');
 }
 const completion=n.next(m.data);assert.deepEqual(text(completion),[...(route==='normal'?['Hmph. You two make a good team.']:MOSS_DISASTER_LINES),...MOSS_BASEMENT_LINES]);
 n.open(ui,completion);finish(ui);check(n.next(m.data)===null,'no repeated praise/reaction or basement entrance speech');
 check(state.area('moss-ground').basementUnlocked,'same basement entrance unlocked');
 check(!m.complete(route)&&!state.completed,'no duplicate completion or main-story changes');
 const storage={v:null,setItem(k,v){this.v=v;},getItem(){return this.v;}};saveLocal(state,storage);const restored=new GameState();loadLocal(restored,storage);
 check(new MossAtticNarrative(restored).next(new MossAtticPuzzle(restored).data)===null,'reload does not repeat completed narrative');
 check(Object.keys(state.quests.records).every(id=>id==='moss_attic_balance'),'no dependency on other side quests');
}
{
 const state=new GameState(),m=new MossAtticPuzzle(state),n=new MossAtticNarrative(state),def=mossFloors()[1],geometry=buildRuntimeGeometry(def,null),before=JSON.stringify(geometry);
 const world=new WorldObjects(def,state,geometry,[]),calls=[],art={setOrigin(){return this;},setDisplaySize(){return this;},setDepth(){return this;}};
 const scene={worldObjects:world,add:{image:(...args)=>(calls.push(args),art)},renderLayers:{track(){}}};
 check(attachStationaryMoss(scene,n,m)===art,'reuse Moss sprite');assert.deepEqual(calls[0],[...Object.values(sourcePoint(350,540)),'characters-ink','moss']);
 check(JSON.stringify(geometry)===before,'NPC adds no invisible collision or layout change');
 const point=sourcePoint(350,540),bird={index:0,...point};world.beginFrame([bird]);check(world.target(bird)?.id==='old-maps','existing desk interaction reaches Moss');
 const result=world.act(bird);check(result.dialogue?.name==='Moss','existing interaction system returns Moss dialogue');
 const code=fs.readFileSync(new URL('../src/scenes/MossAtticScene.js',import.meta.url),'utf8');
 check(code.includes('this.mossNarrative.lift(this.repair?.data.repaired)'),'actual lift scene observes completion');
 check(code.includes("portal.target==='moss-attic'")&&code.includes('liftAcknowledged'),'invitation precedes upstairs travel');
 check(!code.includes('Fate Exchange')&&!code.includes('Old Trial Pass'),'no out-of-scope Basement investigation or revelation');
}
console.log(`PASS W1.2E.1: ${checks} narrative checks - real lift completion, exact approved transitions, shared dialogue inputs, stationary existing Moss sprite/desk interaction, both solution reactions, original rain feedback order, optional quest, save/reload and once-only callbacks. Basement investigation deferred.`);
