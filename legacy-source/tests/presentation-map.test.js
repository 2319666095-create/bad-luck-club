import test from 'node:test';
import assert from 'node:assert/strict';
import {GameUI} from '../src/ui/GameUI.js';
import {buildGeometry} from '../src/world/geometry.js';
import {PLAYABLE_REGISTRATION} from '../src/world/RegistrationClearing.js';
import {MUSHROOM_ARENA} from '../src/combat/BattleArena.js';
import {mossFloors,connectMoss} from '../src/world/MossBurrow.js';
import {woodlandForReview} from '../src/world/Chapter2A.js';
import {NPC_INTERIORS} from '../src/world/NpcInteriors.js';
import {promptLabel} from '../src/ui/Presentation.js';
// Canvas service double: validates drawing data, not the visual result.
test('compact and expanded minimaps accept current tutorial, forest, battle and interior geometry',t=>{
 const old=globalThis.document;t.after(()=>globalThis.document=old);
 let marks=0;const draw=(...args)=>{for(const x of args)if(typeof x==='number')assert(Number.isFinite(x));marks++;};
 const context=new Proxy({},{get:(_o,k)=>draw,set:()=>true});
 globalThis.document={getElementById:()=>({width:520,height:460,getContext:()=>context})};
 for(const def of [PLAYABLE_REGISTRATION,connectMoss(woodlandForReview()),MUSHROOM_ARENA,...mossFloors(),...NPC_INTERIORS]){
  const scene={def,geometry:buildGeometry(def),players:Object.values(def.entries)[0],worldObjects:{visible:()=>true,doorOpen:()=>false},puzzle:{solved:false}};
  for(const mapVisible of [false,true])GameUI.prototype.drawMap.call({mapVisible},scene);
 }
 assert(marks>100);
});
test('context prompt labels preserve actions while removing technical instruction strings',()=>{
 assert.equal(promptLabel({prompt:'Talk to Moss'}),'Talk');assert.equal(promptLabel({source:{type:'pickup'}}),'Pick Up');assert.equal(promptLabel({prompt:'Inspect / install lift parts'}),'Repair');assert.equal(promptLabel({prompt:'Hold · steady mechanism'}),'Hold');assert.equal(promptLabel({source:{interactive:true}}),'Enter');
});
