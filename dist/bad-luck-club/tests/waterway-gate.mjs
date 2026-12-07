import assert from 'node:assert/strict';
import fs from 'node:fs';
import {GameState} from '../src/state/GameState.js';
import {DRIZZLE_QUEST,DRIZZLE_STAGES,drizzleQuestStage,questEntries,completeWaterwayBasin,completeWaterwayGate} from '../src/state/QuestSystem.js';
import {saveLocal,loadLocal} from '../src/state/LocalSave.js';
import {DialogueSession} from '../src/systems/DialogueSession.js';
import {WorldObjects} from '../src/systems/WorldObjects.js';
import {createWoodland} from '../src/world/PlayableWorld.js';
import {buildRuntimeGeometry} from '../src/world/geometry.js';
import {PLAYER_SIZE,canOccupy,TETHER} from '../src/systems/physics.js';
import {movePlayers} from '../src/systems/MovementController.js';
import {EXPLORATION} from '../src/systems/ExplorationConfig.js';
import {InputManager} from '../src/input/InputManager.js';
import {GATE_STATIONS,WaterwayGateCooperation,waterwayGateDialogue,isGateStation} from '../src/systems/WaterwayGateCooperation.js';
import {waterwayVisualState,waterwayLayers,createBasinFillingVisuals,WATERWAY_PREVIEW_START} from '../src/world/WaterwayEnvironment.js';
import {promptLabel} from '../src/ui/Presentation.js';
const wood=createWoodland(),map=JSON.parse(fs.readFileSync(new URL('../levels/chapter/woodland.tmj',import.meta.url))),geometry=buildRuntimeGeometry(wood,map);
const storage={value:null,setItem(k,v){this.value=v},getItem(){return this.value}};
for(const reverse of [false,true]){
 const state=new GameState(),world=new WorldObjects(wood,state,geometry,[]),players=(reverse?[...WATERWAY_PREVIEW_START].reverse():WATERWAY_PREVIEW_START).map((s,index)=>({...s,...PLAYER_SIZE,index}));
 const input=new InputManager(null,()=>[]),event=code=>({code,preventDefault(){}}),hold=i=>input.onDown(event(i?'Enter':'KeyE')),release=i=>input.onUp(event(i?'Enter':'KeyE'));
 const session=new DialogueSession();let completions=0;
 const coop=new WaterwayGateCooperation(state,{complete:()=>{completions++;assert.equal(drizzleQuestStage(state),DRIZZLE_STAGES.RETURN);assert(saveLocal(state,storage));assert(session.open(waterwayGateDialogue(),0));}});
 const tick=(n=1)=>{for(let i=0;i<n;i++){const f=input.poll();world.beginFrame(players);movePlayers(players,f.players,.04,world.solids(),TETHER);coop.update(players,f.players,p=>world.target(p),.04);}};
 // Use real keydown/keyup events and the exact movement controller along the approved geometry.
 const keys=[{left:'KeyA',right:'KeyD',up:'KeyW',down:'KeyS'},{left:'ArrowLeft',right:'ArrowRight',up:'ArrowUp',down:'ArrowDown'}];
 const walk=(i,goal)=>{
  const body=players[i],other=players[1-i],solids=world.solids(),start=[Math.round(body.x),Math.round(body.y)],end=[goal.x,goal.y].join(','),queue=[start],parents=new Map([[start.join(','),null]]);
  const allowed=(x,y)=>x>=3480&&x<=5580&&y>=3000&&y<=3900&&Math.abs(x-other.x)<=TETHER.x&&Math.abs(y-other.y)<=TETHER.y&&canOccupy({x,y,...PLAYER_SIZE},[...solids,other]);
  for(let n=0;n<queue.length&&!parents.has(end);n++){const [x,y]=queue[n];for(const [a,b]of [[x+20,y],[x-20,y],[x,y+20],[x,y-20]]){const k=a+','+b;if(parents.has(k)||!allowed(a,b)||!allowed((a+x)/2,(b+y)/2))continue;parents.set(k,x+','+y);queue.push([a,b]);}}
  assert(parents.has(end),'route unavailable '+i+' '+end);const steps=[];for(let k=end;parents.get(k)!==null;k=parents.get(k))steps.unshift(k.split(',').map(Number));
  for(const [x,y]of steps){const dx=x-body.x,dy=y-body.y,axis=Math.abs(dx)>Math.abs(dy)?'x':'y',dist=axis==='x'?dx:dy,code=keys[i][axis==='x'?(dist>0?'right':'left'):(dist>0?'down':'up')];input.onDown(event(code));let rem=Math.abs(dist)/EXPLORATION.speed;
   while(rem>1e-8){const dt=Math.min(.04,rem);const f=input.poll();world.beginFrame(players);movePlayers(players,f.players,dt,world.solids(),TETHER);rem-=dt;}input.onUp(event(code));assert(Math.hypot(x-body.x,y-body.y)<.1,'live movement did not reach station path');}
 };
 const left=reverse?1:0;walk(1-left,GATE_STATIONS[1]);walk(left,GATE_STATIONS[0]);
 world.beginFrame(players);for(const p of players){assert(canOccupy(p,world.solids()));assert(!isGateStation(world.target(p)));}
 assert(!completeWaterwayGate(state));state.quests.activate(DRIZZLE_QUEST);state.quests.flag(DRIZZLE_QUEST,'stage',DRIZZLE_STAGES.FILL);
 assert(!completeWaterwayGate(state));for(const p of players)assert(!isGateStation(world.target(p)));
 assert(completeWaterwayBasin(state));assert.equal(waterwayVisualState('continue','forest',state),'filled');for(const p of players){assert(isGateStation(world.target(p)));assert.equal(promptLabel(world.target(p)),'Operate the water gate.');}
 assert(Math.abs(players[0].x-players[1].x)<TETHER.x&&Math.abs(players[0].y-players[1].y)<TETHER.y);
 const original=JSON.stringify(world.solids()),pennies=state.luckyPennies,items=JSON.stringify(state.inventory.counts??{});
 hold(0);tick(100);assert.equal(coop.elapsed,0);assert.equal(coop.status(),'Waiting for your partner...');
 hold(1);tick(50);assert(coop.elapsed>1.9);release(1);tick();assert.equal(coop.elapsed,0);
 hold(1);tick(10);coop.update(players,[{connected:false},input.poll().players[1]],p=>world.target(p),.04);assert.equal(coop.elapsed,0);
 tick(10);coop.reset();tick(74);assert.equal(drizzleQuestStage(state),DRIZZLE_STAGES.GATE);tick();assert.equal(completions,1);assert.equal(drizzleQuestStage(state),DRIZZLE_STAGES.RETURN);
 assert.equal(state.quests.get(DRIZZLE_QUEST).status,'active');assert.equal(questEntries(state).find(q=>q.id===DRIZZLE_QUEST).detail,'Return to Drizzle.');
 assert.equal(waterwayVisualState('continue','forest',state),'restored');assert.equal(JSON.stringify(world.solids()),original);assert.equal(state.luckyPennies,pennies);assert.equal(JSON.stringify(state.inventory.counts??{}),items);
 assert.deepEqual(session.definition.lines.map(l=>l.text),["Look! It's flowing again!",'And the water level is finally settling.','We fixed a whole river!','A small waterway.','A very important small waterway.']);
 assert(session.advance(0));assert(session.cancel(0));const loaded=new GameState();assert(loadLocal(loaded,storage));assert.equal(drizzleQuestStage(loaded),DRIZZLE_STAGES.RETURN);
 assert.equal(waterwayVisualState('continue','forest',loaded),'restored');assert(!completeWaterwayGate(loaded));tick(100);assert.equal(completions,1);assert(!session.active);
 const revisited=new WorldObjects(wood,loaded,geometry,[]);revisited.beginFrame(players);for(const p of players)assert(!isGateStation(revisited.target(p)));
 loaded.quests.complete(DRIZZLE_QUEST);assert.equal(waterwayVisualState('continue','forest',loaded),'restored');
 const preview=new WorldObjects(wood,state,geometry,[],{waterwayInvestigation:false});assert(!preview.registry.objects.some(isGateStation));for(const [entry,expected] of [['developerWaterwayInitial','initial'],['developerWaterwayFilled','filled'],['developerWaterwayRestored','restored']])assert.equal(waterwayVisualState('developer',entry,state),expected);
 const images=[];const visuals=createBasinFillingVisuals({add:{image(x,y,key){const v={key,visible:true,setOrigin(){return this},setDisplaySize(){return this},setDepth(){return this},setVisible(value){this.visible=value;return this}};images.push(v);return v}},renderLayers:{track(){}}},'initial');
 visuals.update(false,true,false);assert.deepEqual(images.filter(v=>v.visible).map(v=>v.key),['e442-basin_water']);visuals.update(false,true,true);assert.deepEqual(images.filter(v=>v.visible).map(v=>v.key),waterwayLayers('restored').slice(1,-1).map(n=>'e442-'+n));input.destroy();
}
console.log('PASS E5.3 gate holds, restoration, two role orders, once-only dialogue, interruption and persistence');
