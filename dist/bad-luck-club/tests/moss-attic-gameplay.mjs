import assert from 'node:assert/strict';
import {GameState} from '../src/state/GameState.js';
import {MossAtticPuzzle,ATTIC_WEIGHTS,ATTIC_RAIN,ATTIC_QUEST,atticComplete,atticBasementPortal,registerAtticInteractions} from '../src/systems/MossAtticPuzzle.js';
import {TransitionSystem} from '../src/systems/TransitionSystem.js';
import {InputManager} from '../src/input/InputManager.js';
import {APPROVED_ATTIC_ANCHORS as A} from '../src/world/MossAtticArt.js';
import {mossFloors} from '../src/world/MossBurrow.js';
import {buildRuntimeGeometry} from '../src/world/geometry.js';
import {WorldObjects} from '../src/systems/WorldObjects.js';
import {saveLocal,loadLocal} from '../src/state/LocalSave.js';
import {PLAYER_SIZE,canOccupy} from '../src/systems/physics.js';
let checks=0;const check=(value,message)=>{assert(value,message);checks++;};
{
 const input=new InputManager(null,()=>[]),event=code=>({code,preventDefault(){}});
 input.onDown(event('KeyE'));check(input.poll().players[0].interactHeld,'existing P1 held input');
 check(input.poll().players[0].interactHeld,'hold survives pulse consumption');
 input.onUp(event('KeyE'));check(!input.poll().players[0].interactHeld,'release clears hold');
 input.onDown(event('Enter'));check(input.poll().players[1].interactHeld,'existing P2 held input');input.destroy();
}
function setup(){
 const state=new GameState(),model=new MossAtticPuzzle(state),def=mossFloors()[1],geometry=buildRuntimeGeometry(def,null),world=new WorldObjects(def,state,geometry,[]);
 const players=[{index:0,...PLAYER_SIZE,...A.stabilizer},{index:1,...PLAYER_SIZE,x:900,y:640}],commands=[{},{}];
 const target=p=>world.target(p)?.id==='attic-stabilizer';
 registerAtticInteractions(model,world.registry,{players:()=>players,commands:()=>commands,target,onChange:()=>model.syncSolids(geometry)});
 const act=(i,id)=>{world.beginFrame(players);const object=world.target(players[i]);check(object?.id===id,'real nearest/LOS target '+id+' got '+object?.id);return world.act(players[i],'interact');};
 const tick=(active=()=>false,dt=.04)=>model.tick(players,commands,dt,active,target);
 const at=(i,p)=>Object.assign(players[i],p);
 const pickup=(i,n)=>{at(i,{x:A.weights[ATTIC_WEIGHTS.indexOf(n)].x,y:A.weights[ATTIC_WEIGHTS.indexOf(n)].y+38});check(act(i,'approved-weight-'+n).success,'pickup '+n);};
 const place=(i,side)=>{at(i,A[side]);return act(i,'attic-pan-'+side);};
 return {state,model,players,commands,geometry,world,target,tick,at,act,pickup,place};
}
{
 const s=setup(),n=2;s.at(0,{...A.weights[0],y:A.weights[0].y+38});s.at(1,{...A.weights[0],y:A.weights[0].y-45});
 const target=s.world.registry.objects.find(o=>o.id==='approved-weight-'+n);s.world.beginFrame(s.players);
 check(s.world.registry.execute(s.players[0],'interact',{},target).success,'first same-frame pickup');
 check(!s.world.registry.execute(s.players[1],'interact',{},target).success&&s.model.carrying(0)===n&&!s.model.carrying(1),'same-frame pickup cannot duplicate');
}
for(const reverse of [false,true]){
 const s=setup();s.commands[0]={interactHeld:true};
 s.pickup(1,6);check(!s.model.carrying(0)&&s.model.carrying(1)===6,'one authoritative carrier');
 s.at(0,{x:A.weights[3].x,y:A.weights[3].y+38});check(!s.model.act(0,'approved-weight-6',s.players,s.commands).success,'cannot duplicate claimed weight');
 s.at(0,A.stabilizer);
 // A touch without continuously held input never authorizes a placement.
 s.commands[0]={interact:true,interactHeld:false};check(!s.place(1,reverse?'right':'left').success,'touch is not a hold');
 s.commands[0]={interactHeld:true};check(s.place(1,reverse?'right':'left').success,'continuous other-player hold');
 check(!s.tick(),'one loaded weight is not balanced');
 // Releasing or moving away invalidates the stabilizer immediately.
 s.pickup(1,2);s.commands[0]={interactHeld:false};check(!s.place(1,reverse?'right':'left').success,'release blocks next placement');
 s.commands[0]={interactHeld:true};s.at(0,{x:900,y:700});check(!s.place(1,reverse?'right':'left').success,'distance blocks stale hold');
 s.at(0,A.stabilizer);check(s.place(1,reverse?'right':'left').success,'resume holding');
 // Exchange roles; no owner identity or fixed order is baked into the solution.
 s.at(1,A.stabilizer);s.commands[0]={};s.commands[1]={interactHeld:true};
 s.pickup(0,5);check(s.place(0,reverse?'left':'right').success,'swapped player places 5');
 s.pickup(0,3);check(s.place(0,reverse?'left':'right').success,'swapped player places 3');
 assert.deepEqual(s.model.totals(),[8,8]);
 s.commands[1]={};check(!s.tick(),'balanced but released does not complete');
 s.commands[1]={interactHeld:true};check(!s.tick(()=>false,.5),'stale frame does not complete');
 check(s.tick(),'normal completion');check(atticComplete(s.state)&&s.state.area('moss-ground').basementUnlocked,'same basement unlock');
 check(!s.tick()&&!s.model.complete('beautiful-disaster'),'completion is idempotent');
 check(s.state.quests.get(ATTIC_QUEST).status==='completed','quest completed once');
 const ground=mossFloors()[0],portal=atticBasementPortal(ground,s.state),transition=new TransitionSystem([portal]);
 const arriving=ground.entries.basement.map(p=>({...p,...PLAYER_SIZE}));
 check(!transition.request(portal.id,[arriving[0]]),'basement needs both birds');
 check(transition.request(portal.id,arriving)?.target==='moss-basement','both routes open the actual paired basement link');
 check(atticBasementPortal(ground,new GameState())===null,'old saves have no unlocked basement');
 check(s.state.luckyPennies===20&&s.state.cardCopies.length===0,'Moss grants 20 shared pennies and no cards');
 const storage={v:null,setItem(k,v){this.v=v;},getItem(){return this.v;}};check(saveLocal(s.state,storage),'save existing schema');const restored=new GameState();check(loadLocal(restored,storage),'load existing schema');
 assert.equal(restored.luckyPennies,20,'Continue cannot grant the reward twice');
 const legacy=JSON.parse(storage.v);legacy.luckyPennies=7;
 delete legacy.quests[ATTIC_QUEST].flags.penniesGranted;
 storage.v=JSON.stringify(legacy);
 const migrated=new GameState();check(loadLocal(migrated,storage),'load completed pre-reward save');
 assert.equal(migrated.luckyPennies,27,'previously completed Moss quest receives the missing reward');
 check(saveLocal(migrated,storage)&&loadLocal(migrated,storage),'reload migrated save');
 assert.equal(migrated.luckyPennies,27);
 const loaded=new MossAtticPuzzle(restored);check(loaded.data.completed&&loaded.balanced()&&!loaded.complete('normal'),'save/load no duplicate completion');
}
{
 const s=setup();check(!s.model.balanced(),'empty pans are not a solution');
 s.commands[0]={interactHeld:true};s.pickup(1,2);s.place(1,'left');s.pickup(1,3);s.place(1,'right');check(!s.tick(),'unequal actual sums rejected');
 // Retrieve and return a weight; collision follows actual location.
 s.at(1,A.left);check(s.act(1,'attic-pan-left').success&&s.model.carrying(1)===2,'pan retrieval');
 check(!s.geometry.solids.some(o=>o.id==='approved-weight-2'),'carried collider removed');
 s.at(1,{...A.weights[0],y:A.weights[0].y+38});check(s.act(1,'approved-weight-2').success,'return to original stand');
 check(s.geometry.solids.some(o=>o.id==='approved-weight-2'),'stand collision restored');
 check(!canOccupy({...A.weights[0],...PLAYER_SIZE},s.geometry.solids),'returned weight blocks player');
 const storage={v:null,setItem(k,v){this.v=v;},getItem(){return this.v;}};s.pickup(1,6);saveLocal(s.state,storage);const restored=new GameState();loadLocal(restored,storage);const model=new MossAtticPuzzle(restored);check(model.carrying(1)===6&&model.holder===null,'carried state persists; hold never persists');
}
for(const owner of [0,1]){
 const s=setup();s.at(owner,ATTIC_RAIN);
 for(let k=0;k<100;k++)s.tick(()=>true);check(!atticComplete(s.state),'active callback without actual status rejected');
 s.state.players[owner].combatMisfortune=15;for(let k=0;k<100;k++)s.tick(()=>false);check(!atticComplete(s.state),'status without active effect rejected');
 s.at(owner,{x:900,y:700});for(let k=0;k<100;k++)s.tick(()=>true);check(!atticComplete(s.state),'cloud outside local mechanism rejected');
 s.at(owner,ATTIC_RAIN);for(let k=0;k<30;k++)s.tick(()=>true);check(s.model.wet.progress>0,'deterministic local wetting');
 s.at(owner,{x:900,y:700});s.tick(()=>true);check(s.model.wet.progress===0,'leave resets incomplete wetting');
 s.at(owner,ATTIC_RAIN);let commits=0;for(let k=0;k<100;k++)commits+=Number(s.tick(()=>true));check(commits===1&&s.model.data.route==='beautiful-disaster','rain completes exactly once for either bird');
 check(s.state.players[owner].combatMisfortune===15,'existing cloud status untouched');
 const normal=setup();normal.model.data.locations={2:'left',6:'left',3:'right',5:'right'};normal.commands[0]={interactHeld:true};normal.tick();
 assert.deepEqual(s.state.quests.get(ATTIC_QUEST),normal.state.quests.get(ATTIC_QUEST));assert.deepEqual(s.state.inventory.counts,normal.state.inventory.counts);check(s.state.area('moss-ground').basementUnlocked===normal.state.area('moss-ground').basementUnlocked,'identical unlock and rewards');
}
console.log(`PASS W1.2E: ${checks} targeted checks �� real interaction/LOS, pickup/place/return, sums, continuous hold/release, role swap, both existing rain owners/local wetting, shared idempotent reward, save and shared-state synchronization.`);
