import { GameState } from '../../src/state/GameState.js';
import { canContinue, TEST_DESTINATIONS } from '../../src/startup/StartupSession.js?v=e44-1';

import { allowsDeveloperPreview } from '../../src/startup/DeveloperPreview.js';

export const development = allowsDeveloperPreview(location.hostname);
export const destinations = TEST_DESTINATIONS;
export const hasValidSave = () => {
  try {
    return canContinue(new GameState(), localStorage);
  } catch {
    return false;
  }
};

// Each game session owns an isolated document and all its Phaser and DOM listeners.
export function createGameHost(onReturn, onAudio = () => {}) {
  let active = null;

  function remove() {
    if (!active) return;
    active.controller.abort();
    active.frame.remove();
    active = null;
  }

  function enter(mode, destination) {
    if (active) return Promise.reject(new Error('A game session is already open'));
    if (mode === 'developer' && (!development || !destinations.includes(destination))) {
      return Promise.reject(new Error('Developer entry is unavailable'));
    }
    const frame = document.createElement('iframe');
    const controller = new AbortController();
    frame.className = 'game-session';
    frame.title = 'Bad Luck Club gameplay';
    frame.allow = 'fullscreen; gamepad';
    frame.src = new URL('../../gameplay.html', import.meta.url);
    active = { frame, controller };

    return new Promise((resolve, reject) => {
      let entered = false;
      let launchSent = false;
      const fail = () => {
        clearTimeout(timer);
        remove();
        reject(new Error('The game session did not start'));
      };
      const timer = setTimeout(fail, 30000);
      window.addEventListener('message', event => {
        if (event.origin !== location.origin || event.source !== frame.contentWindow) return;
        switch (event.data?.type) {
          case 'blc:ready':
            if (launchSent) return;
            launchSent = true;
            frame.contentWindow.postMessage({
              type: 'blc:launch', mode, destination: destination?.[0], development,
            }, location.origin);
            break;
          case 'blc:entered':
            if (entered) return;
            entered = true;
            clearTimeout(timer);
            frame.contentWindow.focus();
            resolve();
            break;
          case 'blc:audio':
            if (launchSent) onAudio(event.data);
            break;
          case 'blc:chapter-ending':
            if (!entered || mode==='developer') break;
            remove();
            onReturn(true);
            break;
          case 'blc:return':
            clearTimeout(timer);
            if (!entered) { fail(); break; }
            remove();
            onReturn();
            break;
          case 'blc:startup-failed':
            if (!entered) fail();
            break;
        }
      }, { signal: controller.signal });
      document.body.append(frame);
    });
  }

  return { enter };
}
