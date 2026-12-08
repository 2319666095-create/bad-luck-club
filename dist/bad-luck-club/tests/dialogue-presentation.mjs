import assert from 'node:assert/strict';
import test from 'node:test';
import {DialogueSession} from '../src/systems/DialogueSession.js';
import {MossIntroduction} from '../src/systems/MossIntroduction.js';
import {dialogueAnchor,bubblePosition} from '../src/ui/DialogueLayout.js';
import {dialogueMode} from '../src/ui/Presentation.js';
import {GameState} from '../src/state/GameState.js';
import {drizzleDialogue,drizzleInvited} from '../src/systems/DrizzleEncounter.js';
import {startSession,TEST_DESTINATIONS} from '../src/startup/StartupSession.js';
import {saveRouting} from '../src/state/SaveRouting.js';

test('presentation is independent of input blocking and the existing reward card',()=>{
 const session=new DialogueSession();
 const ambient={name:'Moss',presentation:'bubble',blocking:false,lines:['Hello']};
 assert.equal(dialogueMode(ambient),'bubble');
 assert(session.open(ambient,0));
 assert.equal(session.blocking,false);
 assert(!session.advance(1));
 assert(session.advance(0));
 assert(!session.active);
 for(const extra of [{choices:[{label:'Yes'}]},{onComplete(){}},{presentation:'important'},{reward:'poison_mushroom'}]){
  session.open({...ambient,...extra},0);
  assert(session.blocking);
  session.reset();
 }
 assert.equal(dialogueMode({reward:'poison_mushroom'}),'reward');
 assert.equal(dialogueMode({lines:['Legacy NPC line']}),'important');
 assert.equal(dialogueMode({blocking:false,lines:['Ambient line']}),'bubble');
 assert.equal(dialogueMode({blocking:false,choices:[{label:'Continue'}]}),'important');
 const moss=new MossIntroduction(new GameState());
 assert.equal(dialogueMode(moss.dialogue({first:true})),'important');
 moss.offerHelp();
 assert.equal(dialogueMode(moss.dialogue()),'bubble');
});

test('speaker anchor follows rendered art and camera and bubble stays inside the viewport',()=>{
 const camera={zoom:2,x:0,y:0,scrollX:30,scrollY:50};
 const actor={x:100,y:210,sprite:{x:100,y:210,displayHeight:60,originY:1}};
 const scene={cameras:{main:camera},players:[actor],def:{objects:[{id:'drizzle',type:'npc',x:120,y:150}]}};
 assert.deepEqual(dialogueAnchor(scene,'Pip'),{x:140,y:200});
 actor.sprite.x+=20;
 camera.scrollY+=15;
 assert.deepEqual(dialogueAnchor(scene,'Pip'),{x:180,y:170});
 assert.deepEqual(dialogueAnchor(scene,'Drizzle'),{x:180,y:-10});
 for(const x of [-50,0,480,540])for(const y of [-50,0,270,320]){
  const {left,top}=bubblePosition({x,y},{width:480,height:270},{width:150,height:64});
  assert(left>=12&&left+150<=468);
  assert(top>=12&&top+64<=258);
 }
});

test('existing Drizzle choices retain owner and progression, while dialogue preview disables saves',()=>{
 const state=new GameState(), session=new DialogueSession();
 session.open(drizzleDialogue(state,'outside'),1);
 assert(session.blocking);
 for(let i=0;i<4;i++)assert(session.advance(1));
 assert(!session.select(0,1));
 assert(session.select(1,1));
 assert(session.advance(1));
 assert(!drizzleInvited(state));
 session.open(drizzleDialogue(state,'outside'),1);
 for(let i=0;i<5;i++)assert(session.advance(1));
 assert(drizzleInvited(state));
 const storage={getItem(){throw Error('Reading real saves in preview');},setItem(){throw Error('Writing saves in preview');}};
 const destination=TEST_DESTINATIONS.find(([label])=>label==='Dialogue UI Test');
 assert.equal(startSession(state,'developer',{storage,destination}).entry,'developerDialogue');
 assert(!saveRouting.enabled);
 assert(!drizzleInvited(state));
});
