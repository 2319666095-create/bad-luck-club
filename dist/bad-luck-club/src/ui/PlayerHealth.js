import { PLAYER_MAX_HP, displayHP } from '../state/GameState.js';

export function renderPlayerHealth(meter, player, battleBird) {
  const max = battleBird?.maxHP ?? player.maxHP ?? PLAYER_MAX_HP;
  const current = Math.max(0, Math.min(max, battleBird?.hp ?? player.hp ?? max));
  const recovering = Boolean(battleBird && current === 0);
  const text = `${displayHP(current)} of ${displayHP(max)} HP${recovering ? ', recovering' : ''}`;
  const label = `${player.name}: ${text}`;
  if (meter.getAttribute('aria-label') === label) return;
  meter.setAttribute('aria-label', label);
  meter.setAttribute('aria-valuemin', '0');
  meter.setAttribute('aria-valuemax', String(displayHP(max)));
  meter.setAttribute('aria-valuenow', String(displayHP(current)));
  meter.setAttribute('aria-valuetext', text);
  meter.firstElementChild.style.width = `${100 * current / max}%`;
}
