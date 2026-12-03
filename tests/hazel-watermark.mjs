import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {EventEmitter} from 'node:events';
import {GameState} from '../dist/src/state/GameState.js';
import {HAZEL_QUEST} from '../dist/src/state/QuestSystem.js';
import {saveLocal,loadLocal} from '../dist/src/state/LocalSave.js';
import {attachHazelWatermark,watermarkAvailable,WATERMARK_POINT} from '../dist/src/world/HazelWatermark.js';
import {hasPersonalRaincloud} from '../dist/src/world/PersonalRaincloud.js';
import {HazelRoute,validRoute} from '../dist/src/systems/HazelRoute.js';
import {HazelMail} from '../dist/src/systems/HazelMail.js';
import {HazelRoutePanel} from '../dist/src/ui/HazelRoutePanel.js';
import {grantHazelRewards,finishHazelDelivery} from '../dist/src/systems/HazelDelivery.js';

function setup(flags={mailCompleted:true,mailDiscoverySeen:true}){
 const state=new GameState();state.quests.activate(HAZEL_QUEST);Object.assign(state.quests.get(HAZEL_QUEST).flags,flags);
 const data=new Map(),storage={setItem:(k,v)=>data.set(k,v),getItem:k=>data.get(k)};
 const graphics={fills:0,circles:0,segments:0,alpha:1,setDepth(){return this},clear(){this.fills=0;this.circles=0;this.segments=0;return this},fillStyle(){return this},lineStyle(){return this},fillCircle(){this.fills++;return this},strokeCircle(){this.circles++;return this},lineBetween(){this.segments++;return this},setAlpha(v){this.alpha=v;return this},destroy(){this.dead=true}};
 const scene={def:{id:'hazel-treehouse'},events:new EventEmitter(),add:{graphics:()=>graphics},players:[0,1].map(index=>({index,x:720,y:296})),personalRainclouds:{isActive:i=>hasPersonalRaincloud(state.players[i])}};
 let saves=0,renders=0;const ui={paused:false,dialogue:{active:false},route:{active:true,revealWatermark(){renders++}}};
 const attach=()=>attachHazelWatermark(scene,ui,state,()=>{saves++;return saveLocal(state,storage)});
 const session=attach(),tick=n=>{for(let i=0;i<n;i++)scene.events.emit('postupdate',i*100,100)};
 return {state,storage,scene,graphics,ui,session,tick,attach,counts:()=>[saves,renders]};
}
assert.deepEqual(WATERMARK_POINT,{x:695,y:296,radius:60,duration:3});
for(const owners of [[0],[1],[0,1]]){
 const t=setup();const f=t.state.quests.get(HAZEL_QUEST).flags;
 t.tick(40);assert.equal(t.session.model.elapsed,0);assert.equal(t.graphics.circles,0);
 owners.forEach(i=>t.state.players[i].combatMisfortune=15);
 t.tick(20);assert.equal(t.graphics.circles,1);assert.ok(t.graphics.fills>0);assert.ok(t.graphics.segments>0);assert.ok(!f.watermarkRevealed);
 t.scene.players.forEach(p=>p.x=756);t.tick(1);assert.equal(t.session.model.elapsed,0);assert.equal(t.graphics.circles,1);assert.equal(t.graphics.segments,0);
 t.scene.players.forEach(p=>p.x=720);
 for(const blocker of ['paused','dialogue','transitioning']){t.tick(10);if(blocker==='dialogue')t.ui.dialogue.active=true;else if(blocker==='paused')t.ui.paused=true;else t.scene.transitioning=true;t.tick(40);assert.equal(t.session.model.elapsed,0);assert.equal(t.graphics.circles,0);t.ui.paused=false;t.ui.dialogue.active=false;t.scene.transitioning=false;}
 t.tick(29);assert.ok(!f.watermarkRevealed);t.tick(1);assert.equal(f.watermarkRevealed,true);assert.equal(t.graphics.segments,0);assert.deepEqual(t.counts(),[1,1]);t.tick(50);assert.deepEqual(t.counts(),[1,1]);assert.equal(t.graphics.circles,0);
 assert.deepEqual(t.state.players.map(p=>p.combatMisfortune),[0,1].map(i=>owners.includes(i)?15:0));
 const loaded=new GameState();assert.equal(loadLocal(loaded,t.storage),true);assert.equal(loaded.quests.get(HAZEL_QUEST).flags.watermarkRevealed,true);assert.equal(watermarkAvailable(loaded,'hazel-treehouse'),false);
 t.scene.events.emit('shutdown');assert.equal(t.graphics.dead,true);assert.equal(t.scene.events.listenerCount('postupdate'),0);t.attach();t.tick(40);assert.deepEqual(t.counts(),[1,1]);
}
for(const flags of [{},{mailCompleted:true},{mailDiscoverySeen:true},{mailCompleted:true,mailDiscoverySeen:true,routeCompleted:true},{mailCompleted:true,mailDiscoverySeen:true,watermarkRevealed:true}]){const t=setup(flags);t.state.players[0].combatMisfortune=15;t.tick(40);assert.equal(t.counts()[0],0);}
const dom=()=>({innerHTML:'',classList:{add(){},toggle(){} }});globalThis.document={createElement:dom,body:{append(){}}};
{
 const s=new GameState();s.quests.activate(HAZEL_QUEST);const f=s.quests.get(HAZEL_QUEST).flags;
 Object.assign(f,{mailCompleted:true,mailDiscoverySeen:true,routeIntroSeen:true});
 const ui={state:s,paused:false,input:{icon:()=> 'E',routing:{sources:[]}},say(){},startDialogue(){}};
 const panel=new HazelRoutePanel(ui);let animations=0;
 const img={animate(frames,options){animations++;assert.equal(options.duration,800);assert.deepEqual(frames,[{opacity:0},{opacity:1}]);},replaceWith(){}};
 panel.root.querySelector=()=>panel.root.innerHTML.includes('hazel-hidden-route-map')?img:null;
 panel.join(0,0);f.watermarkRevealed=true;panel.revealWatermark();assert.equal(animations,1);
 panel.join(1,1);panel.render();panel.reset();panel.join(0,0);assert.equal(animations,1);
 const loaded=new HazelRoutePanel(ui);loaded.root.querySelector=()=>img;loaded.join(0,1);assert.equal(animations,1);
 const png=readFileSync(new URL('../dist/assets/ui/hazel_hidden_route_map.png',import.meta.url));assert.equal(png.readUInt32BE(16),1463);assert.equal(png.readUInt32BE(20),1075);assert.equal(png[25],6);
}
for(const assisted of [false,true]){
 const s=new GameState();s.quests.activate(HAZEL_QUEST);const f=s.quests.get(HAZEL_QUEST).flags;f.indoorIntroSeen=true;f.mailIntroSeen=true;
 const m=new HazelMail(s);assert.ok(m.join(0,0));assert.ok(m.join(1,1));for(const [a,b] of [['a','crossing'],['b','tree'],['c','camp']]){m.stations[0].selected=a;m.stations[1].selected=b;assert.equal(m.confirm(0),null);assert.equal(m.confirm(1),a==='c'?'complete':'correct');}
 f.mailDiscoverySeen=true;f.routeIntroSeen=true;if(assisted)f.watermarkRevealed=true;
const ui={state:s,paused:false,input:{icon:()=> 'E',routing:{sources:[]}},say(){},startDialogue(){}};const panel=new HazelRoutePanel(ui);const checkActive=(withBoard)=>{const markup=panel.root.innerHTML;assert.equal(markup.includes('route-reference'),assisted);if(!assisted){assert.ok(markup.includes('<div class="mail-columns">'));assert.ok(!markup.includes('route-layout'));return;}assert.ok(markup.includes('<div class="route-layout"><div class="route-player-panel"><div class="mail-columns route-player-columns">'));assert.ok(markup.includes('The Original Route'));assert.ok(markup.includes('<p>Hidden Watermark</p>'));assert.ok(!markup.includes('Letter C &#183; Hidden Watermark'));assert.ok(!markup.includes('Read-only reference'));assert.ok(!markup.includes('hazel-watermark'));assert.ok(markup.indexOf('route-player-panel')<markup.indexOf('route-reference'));if(withBoard)assert.ok(markup.includes('route-map'));const a=markup.indexOf('<aside class="route-reference"'),b=markup.indexOf('</aside>',a)+8,staticMap=markup.slice(a,b);assert.ok(staticMap.includes('assets/ui/hazel_hidden_route_map.png'));f.routeRotations=[0,0,0];panel.render();const next=panel.root.innerHTML,a2=next.indexOf('<aside class="route-reference"'),b2=next.indexOf('</aside>',a2)+8;assert.equal(next.slice(a2,b2),staticMap);};panel.join(0,0);panel.join(1,1);checkActive(true);panel.reset();panel.join(0,1);checkActive(false);
 assert.ok(validRoute([3,2,1]));assert.ok(validRoute([3,2,3]));const r=new HazelRoute(s);assert.ok(r.join(0,1));assert.ok(r.join(1,0));f.routeRotations=assisted?[3,2,3]:[3,2,1];assert.equal(r.confirm(1),null);assert.equal(r.confirm(0),'complete');f.routeDiscoverySeen=true;
 panel.reset();panel.join(0,0);assert.equal(panel.root.innerHTML.includes('route-reference'),assisted);if(assisted){assert.ok(panel.root.innerHTML.includes('route-layout review-layout'));assert.ok(panel.root.innerHTML.includes('Read-only record'));assert.ok(panel.root.innerHTML.includes('<p>Hidden Watermark</p>'));assert.ok(!panel.root.innerHTML.includes('Letter C &#183; Hidden Watermark'));assert.ok(!panel.root.innerHTML.includes('Read-only reference'));}else{assert.ok(!panel.root.innerHTML.includes('route-layout'));assert.ok(panel.root.innerHTML.includes('route-map'));}assert.ok(grantHazelRewards(s));assert.equal(grantHazelRewards(s),false);assert.ok(finishHazelDelivery(s));assert.equal(s.luckyPennies,20);assert.ok(s.inventory.has('wayfinders_compass'));
}
const css=readFileSync(new URL('../dist/src/ui/hazel-mail.css',import.meta.url),'utf8');assert.ok(css.includes('.hazel-route.has-watermark{width:min(1180px,96vw)'));assert.ok(css.includes('@media(max-width:1050px)'));assert.ok(css.includes('@media(max-width:650px)'));console.log('PASS Hazel watermark: eligibility, timing, persistence, route layouts, static-map invariance, responsive breakpoints, lifecycle, puzzle/reward parity');
