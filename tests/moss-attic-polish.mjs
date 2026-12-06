import assert from 'node:assert/strict';
import fs from 'node:fs';
import {restoreAtticTray,showAtticRainFeedback,TRAY_RESTORE} from '../src/world/MossAtticPolish.js';
import {raincloudSummary} from '../src/systems/OfficialRaincloudTutorial.js';
import {APPROVED_ART,ATTIC_ART_KEY} from '../src/world/MossAtticArt.js';
let calls=[],refreshed=0,created=0;
const view={setOrigin(){return this;},setScale(){return this;},setDepth(){return this;}};
const scene={textures:{get:()=>({getSourceImage:()=>({approved:true})}),exists:()=>created>0,createCanvas:(key,w,h)=>{assert.equal(w,313);assert.equal(h,98);created++;return {getContext:()=>({drawImage:(...args)=>calls.push(args)}),refresh:()=>refreshed++};}},add:{image:()=>view},renderLayers:{track(){}}};
assert.equal(restoreAtticTray(scene),view);assert.equal(calls.length,TRAY_RESTORE.length);assert.equal(refreshed,1);
restoreAtticTray(scene);assert.equal(created,1,'reuse the existing patch texture across room visits');
for(const p of APPROVED_ART.pieces.filter(p=>p.name.startsWith('weight_'))){
 for(let y=p.bbox[1];y<p.bbox[3];y++)for(let x=p.bbox[0];x<p.bbox[2];x++)assert(TRAY_RESTORE.some(({dest:[dx,dy,w,h]})=>x>=dx&&x<dx+w&&y>=dy&&y<dy+h),'every extracted weight hole is covered by clean existing pixels');
}
for(const {source:[x,y,w,h],dest}of TRAY_RESTORE){assert(x>=0&&y>=0&&x+w<=1402&&y+h<=1122);assert.deepEqual([w,h],dest.slice(2),'no distorted texture patches');}
let opened=null,persisted=0;
const room={atticPuzzle:{data:{completed:true,route:'beautiful-disaster'}}},ui={paused:false,startDialogue:d=>(opened=d,true)};
assert(showAtticRainFeedback(room,ui,()=>persisted++));assert.strictEqual(opened.lines,raincloudSummary.lines,'reuse exact original A Little Bad Luck feedback');
assert.equal(opened.name,raincloudSummary.name);assert(!showAtticRainFeedback(room,ui,()=>persisted++),'no duplicate opening in another frame');
opened.onComplete();assert.equal(persisted,1);assert(!showAtticRainFeedback(room,ui,()=>persisted++),'completed feedback remains once-only');
const loaded={atticPuzzle:{data:JSON.parse(JSON.stringify(room.atticPuzzle.data))}};assert(!showAtticRainFeedback(loaded,ui,()=>persisted++),'reload preserves once-only flag');
for(const candidate of [{completed:true,route:'normal'},{completed:false,route:'beautiful-disaster'}])assert(!showAtticRainFeedback({atticPuzzle:{data:candidate}},ui,()=>persisted++));
const blocked={atticPuzzle:{data:{completed:true,route:'beautiful-disaster'}}};ui.paused=true;assert(!showAtticRainFeedback(blocked,ui,()=>persisted++));ui.paused=false;assert(showAtticRainFeedback(blocked,ui,()=>persisted++),'defer until existing dialogue has ended');
const code=fs.readFileSync(new URL('../src/scenes/MossAtticScene.js',import.meta.url),'utf8');assert(!code.includes('weightLabels'));assert(!code.includes('String(n)'));
assert(code.includes('showAtticRainFeedback'));
console.log('PASS W1.2E.1 visual/feedback checks: all four tray holes fully covered; original pixels reused without stretching; sprite labels removed; exact established feedback, pause deferral and once-only save flag.');
