import test from 'node:test';
import assert from 'node:assert/strict';
import {PLAYABLE_REGISTRATION as def} from '../src/world/RegistrationClearing.js';
import {buildGeometry} from '../src/world/geometry.js';
import {movePlayers} from '../src/systems/MovementController.js';
import {TransitionSystem} from '../src/systems/TransitionSystem.js';
import {bubblePosition,dialogueAnchor} from '../src/ui/DialogueLayout.js';
import {DialogueSession} from '../src/systems/DialogueSession.js';
const simulate=portal=>{const players=[{x:515,y:270},{x:605,y:360}].map(p=>({...p,w:30,h:27,vx:0,vy:0})),system=new TransitionSystem([portal]),g=buildGeometry(def);for(let i=0;i<300;i++){movePlayers(players,[{x:0,y:-1},{x:0,y:-1}],1/60,g.solids);const result=system.update(players,1/60);if(result)return result;}return null;};
test('staggered birds used to overshoot exit; terminal exit captures both and transitions once',()=>{
 const current=def.portals[0],old={...current,x:560,y:190,w:200,h:80};assert.equal(simulate(old),null);assert.equal(simulate(current).target,'woodland');
 const system=new TransitionSystem([current]),birds=[{x:515,y:100,w:30,h:27},{x:605,y:105,w:30,h:27}];assert(system.update(birds,.5));assert.equal(system.update(birds,1),null);
});
test('bubbles clamp inside small and large screens at every edge',()=>{for(const viewport of [{width:360,height:640},{width:1280,height:720}])for(const anchor of [{x:0,y:0},{x:viewport.width,y:viewport.height},{x:0,y:viewport.height}]){const p=bubblePosition(anchor,viewport,{width:320,height:190});assert(p.left>=12&&p.top>=12);assert(p.left+320<=viewport.width-12);assert(p.top+190<=viewport.height-12);}});
test('bubble anchors follow speaking bird, camera scroll and zoom',()=>{const scene={players:[{x:300,y:250},{x:500,y:450}],cameras:{main:{scrollX:100,scrollY:150,zoom:2}}};assert.deepEqual(dialogueAnchor(scene,'Pip'),{x:400,y:70});assert.deepEqual(dialogueAnchor(scene,'Peb'),{x:800,y:470});});
test('choices preserve owner navigation, confirmation and cancellation',()=>{const d=new DialogueSession();let picked='';const definition={name:'NPC',lines:['Choose'],choices:[{label:'Stay',onSelect:()=>picked='stay'},{label:'Leave',onSelect:()=>picked='leave'}]};d.open(definition,1);assert(!d.select(0,1));d.select(1,1);assert(!d.advance(0));d.advance(1);assert.equal(picked,'leave');d.open(definition,0);d.cancel(0);assert.equal(picked,'leave');});
