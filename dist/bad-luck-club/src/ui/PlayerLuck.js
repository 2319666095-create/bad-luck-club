import { clampCombatMisfortune } from '../state/CombatMisfortune.js';

const SEGMENTS = 15;

export function renderPlayerLuck(meter, player, battleBird) {
  const value = clampCombatMisfortune(battleBird?.misfortune ?? player.combatMisfortune);
  const label = `${player.name} Bad Luck: ${value} of ${SEGMENTS}`;
  if (meter.getAttribute('aria-label') === label) return;

  if (meter.children.length !== SEGMENTS) {
    const segments = Array.from({ length: SEGMENTS }, () => {
      const segment = meter.ownerDocument.createElement('i');
      segment.setAttribute('aria-hidden', 'true');
      return segment;
    });
    meter.replaceChildren(...segments);
  }

  meter.setAttribute('aria-label', label);
  meter.setAttribute('aria-valuemin', '0');
  meter.setAttribute('aria-valuemax', String(SEGMENTS));
  meter.setAttribute('aria-valuenow', String(value));
  const readout = meter.parentElement?.querySelector('output');
  if (readout) readout.value = `${value}/${SEGMENTS}`;
  Array.from(meter.children).forEach((segment, index) => {
    const fill = Math.min(1, Math.max(0, value - index));
    segment.style.setProperty('--segment-fill', `${fill * 100}%`);
  });
}
