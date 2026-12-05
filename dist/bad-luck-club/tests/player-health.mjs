import assert from 'node:assert/strict';
import test from 'node:test';
import { GameState, PLAYER_MAX_HP } from '../src/state/GameState.js';
import { MushroomBattle } from '../src/combat/MushroomBattle.js';
import { renderPlayerHealth } from '../src/ui/PlayerHealth.js';

function meter() {
  const attributes = new Map();
  return {
    firstElementChild: { style: {} },
    getAttribute: name => attributes.get(name),
    setAttribute: (name, value) => attributes.set(name, value),
  };
}

test('both HUD meters follow independent battle damage and recovery', () => {
  const { players } = new GameState();
  const bodies = [{ x: 420, y: 610, w: 20, h: 20 }, { x: 700, y: 610, w: 20, h: 20 }];
  const battle = new MushroomBattle(bodies, players, []);
  const meters = players.map(meter);
  const paint = () => players.forEach((player, index) => renderPlayerHealth(meters[index], player, battle.birds[index]));
  const values = () => meters.map(m => m.getAttribute('aria-valuenow'));
  paint();
  assert.deepEqual(values(), ['5', '5']);
  for (const [index, other] of [[0, 1], [1, 0]]) {
    for (let hit = 0; hit < PLAYER_MAX_HP; hit++) {
      battle.birds[index].invulnerable = 0;
      assert.equal(battle.damageBird(index), true);
    }
    paint();
    assert.equal(values()[index], '0');
    assert.equal(values()[other], '5');
    assert.equal(meters[index].firstElementChild.style.width, '0%');
    assert.equal(battle.respawn(index), true);
    paint();
    assert.equal(meters[index].firstElementChild.style.width, '100%');
  }
  players[1].hp = 3;
  renderPlayerHealth(meters[1], players[1]);
  assert.equal(meters[1].getAttribute('aria-valuetext'), '3 of 5 feathers');
  assert.equal(meters[1].firstElementChild.style.width, '60%');
});
