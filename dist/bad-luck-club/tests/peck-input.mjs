import assert from 'node:assert/strict';
import test from 'node:test';
import {CardSystem} from '../src/cards/CardSystem.js';
import {MushroomBattle} from '../src/combat/MushroomBattle.js';
import {InputManager} from '../src/input/InputManager.js';
import {GameState} from '../src/state/GameState.js';

function keyboard(host,type,code,key='',location=0){
 const event=new Event(type,{cancelable:true});
 Object.assign(event,{code,key,location});
 host.dispatchEvent(event);
}

test('Peb recognizes Right Shift and right-side Shift without code, but ignores Left Shift',()=>{
 const host=new EventTarget(),input=new InputManager(host,()=>[]);
 keyboard(host,'keydown','ShiftLeft','Shift',1);
 assert.deepEqual(input.poll().players.map(player=>player.peck),[false,false]);
 keyboard(host,'keyup','ShiftLeft','Shift',1);
 for(const code of ['ShiftRight','','Unidentified']){
  keyboard(host,'keydown',code,'Shift',2);
  assert.deepEqual(input.poll().players.map(player=>player.peck),[false,true]);
  keyboard(host,'keydown',code,'Shift',2);
  assert.deepEqual(input.poll().players.map(player=>player.peck),[false,false]);
  keyboard(host,'keyup',code,'Shift',2);
 }
 input.destroy();
});

test('Peck passes an open combat hand, with both players hitting independently in the same frame',()=>{
 const host=new EventTarget(),input=new InputManager(host,()=>[]);
 const state=new GameState(),players=[{x:495,y:330,w:20,h:20,facing:{x:1,y:0}},
  {x:625,y:330,w:20,h:20,facing:{x:-1,y:0}}];
 const battle=new MushroomBattle(players,state.players,[]);
 const cards=new CardSystem(state,players,{peckClosesHand:true});
 cards.process([{}, {cardFan:true}]);
 keyboard(host,'keydown','KeyQ');
 keyboard(host,'keydown','ShiftRight','Shift',2);
 const commands=cards.process(input.poll().players);
 battle.tick(.016,commands);
 assert.equal(battle.enemy.hp,22);
 assert.deepEqual(battle.birds.map(bird=>bird.peck),[.45,.45]);
 assert.equal(cards.fans[1].open,false);
 assert.equal(cards.projectiles.length,0);
 input.destroy();
});
