import assert from 'node:assert/strict';
import test from 'node:test';
import { GameState } from '../src/state/GameState.js';
import { renderPlayerLuck } from '../src/ui/PlayerLuck.js';
import { PersonalRainclouds } from '../src/world/PersonalRaincloud.js';

function meter() {
  const attributes = new Map();
  return {
    children: [],
    ownerDocument: { createElement: () => ({
      setAttribute() {},
      style: new Map(),
    }) },
    replaceChildren(...segments) {
      for (const segment of segments) segment.style.setProperty = segment.style.set;
      this.children = segments;
    },
    getAttribute: name => attributes.get(name),
    setAttribute: (name, value) => attributes.set(name, value),
  };
}

test('each HUD meter preserves fifteen segments and reflects live or saved half-points', () => {
  const { players } = new GameState();
  players[0].combatMisfortune = 14.5;
  players[1].combatMisfortune = 3;
  const pip = meter(), peb = meter();
  renderPlayerLuck(pip, players[0]);
  renderPlayerLuck(peb, players[1], { misfortune: 1.5 });
  for (const el of [pip, peb]) assert.equal(el.children.length, 15);
  assert.equal(pip.children[14].style.get('--segment-fill'), '50%');
  assert.equal(peb.children[1].style.get('--segment-fill'), '50%');
  assert.equal(peb.children[2].style.get('--segment-fill'), '0%');
  renderPlayerLuck(peb, players[1]);
  assert.equal(peb.getAttribute('aria-valuenow'), '3');
  assert.equal(peb.children[2].style.get('--segment-fill'), '100%');
});

test('existing raincloud behavior follows the existing threshold for each player', () => {
  const state = new GameState();
  state.players[1].combatMisfortune = 15;
  const cloud = { state, scene: { def: { id: 'nib-shop' }, ui: { sessionMode: 'developer' } }, players: [] };
  const isActive = i => PersonalRainclouds.prototype.isActive.call(cloud, i);
  assert.equal(isActive(0), false);
  assert.equal(isActive(1), true);
  state.players[1].combatMisfortune = 14.5;
  assert.equal(isActive(1), false);
});
