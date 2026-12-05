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

test('Peb recognizes the physical Numpad Decimal with either Num Lock state',()=>{
 const host=new EventTarget(),input=new InputManager(host,()=>[]);
 for(const [code,key,location] of [['ShiftRight','Shift',2],['Period','.',0],['Delete','Delete',0]]){
  keyboard(host,'keydown',code,key,location);
  assert.deepEqual(input.poll().players.map(player=>player.peck),[false,false]);
  keyboard(host,'keyup',code,key,location);
 }
 for(const key of ['.','Delete']){
  keyboard(host,'keydown','NumpadDecimal',key,3);
  const {players}=input.poll();
  assert.deepEqual(players.map(player=>player.peck),[false,true]);
  assert.equal(players[1].dodge,false);
  keyboard(host,'keydown','NumpadDecimal',key,3);
  assert.equal(input.poll().players[1].peck,false);
  keyboard(host,'keyup','NumpadDecimal',key,3);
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
 keyboard(host,'keydown','NumpadDecimal','.',3);
 keyboard(host,'keydown','KeyD');
 keyboard(host,'keydown','ArrowLeft');
 const before=players.map(player=>player.x);
 const commands=cards.process(input.poll().players);
 battle.tick(.016,commands);
 assert.equal(battle.enemy.hp,22);
 assert.ok(players[0].x>before[0]&&players[1].x<before[1]);
 assert.deepEqual(battle.birds.map(bird=>bird.peck),[.45,.45]);
 assert.equal(cards.fans[1].open,false);
 assert.equal(cards.projectiles.length,0);
 input.destroy();
});
