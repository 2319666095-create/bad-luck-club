import { startSession, TEST_DESTINATIONS } from './StartupSession.js?v=e44-1';
import { allowsDeveloperPreview } from './DeveloperPreview.js';
import { saveRouting } from '../state/SaveRouting.js';

const send = type => parent.postMessage({ type }, location.origin);

export async function receiveLaunch(state) {
  if (parent === window) {
    location.replace(new URL('./', location.href));
    return null;
  }
  const launch = await new Promise(resolve => {
    const controller = new AbortController();
    window.addEventListener('message', event => {
      if (event.origin !== location.origin || event.source !== parent || event.data?.type !== 'blc:launch') return;
      controller.abort();
      resolve(event.data);
    }, { signal: controller.signal });
    send('blc:ready');
  });
  const { mode, destination: label, development } = launch;
  const destination = TEST_DESTINATIONS.find(row => row[0] === label);
  if (!['fresh', 'continue', 'developer'].includes(mode) ||
      (mode === 'developer' && (!allowsDeveloperPreview(location.hostname) || !development || !destination))) {
    throw new Error('Invalid title session request');
  }
  const startup = startSession(state, mode, { destination });
  if (!startup) throw new Error('No valid game save');
  return startup;
}

export function installTitleReturn(game, input) {
  const button = document.getElementById('return-to-title');
  button.addEventListener('click', () => {
    const scene = game.scene.getScenes(true)[0];
    if (saveRouting.enabled) scene?.saveSession?.();
    saveRouting.enabled = false;
    input.clear();
    input.destroy();
    game.destroy(true);
    send('blc:return');
  }, { once: true });
  game.events.once('poststep', () => {
    document.getElementById('game').focus({ preventScroll: true });
    send('blc:entered');
  });
}
