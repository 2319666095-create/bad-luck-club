import { createGameHost, development, destinations, hasValidSave } from './host.js';
import { panel, closePanel, element, button } from './panels.js';
import { playCinematic, withGameFade } from './cinematic.js';
import { instructions, credits } from './content.js';

const defaults = Object.freeze({ master: 1, music: .38, enabled: false, subtitles: false, motion: true });
const storageKey = 'blc.menu.preferences.v1';
const host = createGameHost(showMenu);
const stage = document.querySelector('#stage');
const music = document.querySelector('#music');
const sound = document.querySelector('#sound');
const resume = document.querySelector('[data-panel=continue]');
let preferences = { ...defaults };
let viewing = false;
let actionPending = false;
let menuAvailable = true;
let musicAttempt = 0;
const newButton = document.querySelector('[data-panel=new]');
const opening = {
  title: 'Opening Cinematic',
  src: new URL('../assets/BLC_Opening_Cinematic_WEB.mp4', import.meta.url).href,
};

const ending = {
  title: 'Ending Cinematic',
  src: new URL('../assets/BLC_Ending_Cinematic_WEB.mp4', import.meta.url).href,
  failureMessage: 'The ending could not play. Please retry.',
  recoveryLabel: 'Return to Main Menu',
};

// The hosted integration preview exposes only the read-only film test.
// Keep the existing local gate for all developer gameplay destinations.
const hostedFilmTest = location.hostname === 'bad-luck-club-integration-preview.independentpanel.chatgpt.site'
  && new URLSearchParams(location.search).get('dev') === '1';


try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || '{}');
  for (const [key, value] of Object.entries(defaults)) {
    if (typeof saved?.[key] !== typeof value) continue;
    preferences[key] = typeof value === 'number' ? Math.min(1, Math.max(0, saved[key])) : saved[key];
  }
} catch {
  // Storage can be unavailable without disabling this session's settings.
}

function audioState() {
  const playing = !music.paused && !music.ended;
  sound.textContent = playing ? '♫   Music on' : '♫   Music off';
  sound.setAttribute('aria-pressed', String(playing));
}

function applyPreferences() {
  music.volume = preferences.master * preferences.music;
  document.body.classList.toggle('still', !preferences.motion);
}

function savePreferences() {
  try { localStorage.setItem(storageKey, JSON.stringify(preferences)); } catch {}
  applyPreferences();
}

async function syncMusic() {
  const attempt = ++musicAttempt;
  if (!preferences.enabled || viewing || !menuAvailable) music.pause();
  else {
    try {
      if (music.ended) music.currentTime = 0;
      await music.play();
    } catch {
      // The browser may require a click following a reload.
    }
  }
  if (attempt === musicAttempt) audioState();
}

for (const event of ['play', 'pause', 'ended']) music.addEventListener(event, audioState);
music.addEventListener('error', () => {
  sound.textContent = '♫  Music unavailable';
  sound.setAttribute('aria-pressed', 'false');
});
sound.onclick = () => {
  preferences.enabled = music.paused || music.ended;
  savePreferences();
  void syncMusic();
};
applyPreferences();
void syncMusic();

function availableSave() {
  const valid = hasValidSave();
  resume.disabled = !valid;
  resume.title = valid ? 'Resume saved game' : 'No valid saved game';
}

function showMenu() {
  menuAvailable = true;
  stage.hidden = false;
  stage.classList.remove('menu-departing');
  availableSave();
  newButton.focus();
  void syncMusic();
}

async function start(mode, { overwrite = false, destination } = {}) {
  if (actionPending || !menuAvailable) return;
  if (mode === 'fresh' && hasValidSave() && !overwrite) {
    const body = panel('Start a new game?');
    element('p', 'Starting a new game will replace your current save.', body);
    button(body, 'Cancel', closePanel).focus();
    button(body, 'Replace save', () => start('fresh', { overwrite: true }));
    return;
  }
  if (mode === 'continue' && !hasValidSave()) { availableSave(); return; }

  actionPending = true;
  closePanel();
  menuAvailable = false;
  if (mode !== 'fresh') { stage.hidden = true; void syncMusic(); }
  else {
    stage.classList.add('menu-departing');
    const originalVolume = music.volume, fadeStart = performance.now();
    const fadeMusic = now => {
      music.volume = originalVolume * Math.max(0, 1 - (now - fadeStart) / 1000);
      if (now - fadeStart < 1000) requestAnimationFrame(fadeMusic);
      else { music.pause(); applyPreferences(); audioState(); }
    };
    requestAnimationFrame(fadeMusic);
  }
  try {
    if (mode === 'fresh') {
      viewing = true;
      try {
        await playCinematic(opening, preferences);
      } finally {
        viewing = false;
      }
    }
    stage.hidden = true;
    stage.classList.remove('menu-departing');
    await withGameFade(() => host.enter(mode, destination));
  } catch {
    showMenu();
    const body = panel('Unable to start the game');
    element('p', 'The game could not open this session. You can return to the main menu and try again.', body);
    button(body, 'Back', closePanel);
  } finally {
    actionPending = false;
  }
}

// Future chapter completion may call this after the gameplay session ends.
// Playback itself never creates a session or writes progress.
export async function playEndingCinematic() {
  if (actionPending || !menuAvailable) return;
  actionPending = true;
  viewing = true;
  menuAvailable = false;
  closePanel();
  stage.classList.add('menu-departing');
  void syncMusic();
  try {
    return await playCinematic(ending, preferences);
  } finally {
    viewing = false;
    actionPending = false;
    showMenu();
  }
}

function newGame() { return start('fresh'); }

function howToPlay() {
  const body = panel('How to Play');
  for (const [title, copy] of instructions) {
    const section = element('details', undefined, body);
    element('summary', title, section);
    element('p', copy, section);
  }
  button(body, 'Back', closePanel);
}

function creditsPanel() {
  const body = panel('BAD LUCK CLUB');
  for (const [role, ...names] of credits) {
    element('h2', role, body);
    const line = element('p', undefined, body);
    names.forEach((name, index) => {
      if (index) element('br', undefined, line);
      element('span', name, line);
    });
  }
  element('h2', 'Attribution', body);
  const musicCredit = element('p', '“Windswept” — Kevin MacLeod (incompetech.com). Edited excerpt. Creative Commons Attribution 4.0. ', body);
  const license = element('a', 'License', musicCredit);
  license.href = 'https://creativecommons.org/licenses/by/4.0/';
  element('p', 'DejaVu Serif — Bitstream Vera / DejaVu license. Approved Bad Luck Club cover artwork, logo and films are project assets.', body);
  button(body, 'Back', closePanel);
}

function showSettings() {
  const body = panel('Settings');
  function slider(name, key) {
    const row = element('label', name, body);
    const input = element('input', undefined, row);
    input.type = 'range';
    input.max = '100';
    input.value = String(Math.round(preferences[key] * 100));
    input.oninput = () => { preferences[key] = Number(input.value) / 100; savePreferences(); };
  }
  function toggle(name, key) {
    const row = element('label', name, body);
    const input = element('input', undefined, row);
    input.type = 'checkbox';
    input.checked = preferences[key];
    input.onchange = () => { preferences[key] = input.checked; savePreferences(); };
  }
  slider('Master Volume', 'master');
  slider('Music Volume', 'music');
  element('p', 'These volume controls apply to the menu and opening film. Gameplay volume and separate narration and effects channels are pending.', body);
  toggle('Prefer subtitles when available', 'subtitles');
  element('small', 'The approved films have no separate subtitle tracks in this build.', body);
  toggle('Gentle atmosphere', 'motion');
  const screen = button(body, document.fullscreenElement ? 'Exit Fullscreen' : 'Fullscreen', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
      screen.textContent = document.fullscreenElement ? 'Exit Fullscreen' : 'Fullscreen';
    } catch {
      screen.textContent = 'Fullscreen unavailable';
    }
  });
  screen.disabled = !document.fullscreenEnabled;
  button(body, 'Restore Defaults', () => {
    preferences = { ...defaults };
    savePreferences();
    void syncMusic();
    showSettings();
  });
  button(body, 'Back', closePanel);
}

const actions = { new: newGame, continue: () => start('continue'), help: howToPlay, settings: showSettings, credits: creditsPanel };
stage.querySelectorAll('nav button').forEach(control => {
  control.onclick = () => actions[control.dataset.panel]();
});
availableSave();
newButton.disabled = false;

function navigate(direction) {
  const active = document.querySelector('dialog[open]:last-of-type') || document.querySelector('dialog[open]');
  const controls = active
    ? [...active.querySelectorAll('button:not([disabled]):not([hidden]), input:not([disabled]), summary, select, a[href]')]
    : [...document.querySelectorAll('nav button:not([disabled]), #developer-test:not([hidden]), #sound')];
  if (!controls.length) return;
  const current = controls.indexOf(document.activeElement);
  const target = current < 0 ? (direction < 0 ? controls.length - 1 : 0)
    : (current + direction + controls.length) % controls.length;
  controls[target].focus();
}

document.addEventListener('keydown', (event) => {
  if (!menuAvailable || document.querySelector('dialog[open]')) return;
  if (['ArrowDown', 'ArrowUp'].includes(event.key)) {
    event.preventDefault();
    navigate(event.key === 'ArrowDown' ? 1 : -1);
  }
});

let previousButtons = [];
setInterval(() => {
  const gamepad = Array.from(navigator.getGamepads?.() ?? []).find(pad => pad?.connected);
  if (!gamepad) { previousButtons = []; return; }
  const pressed = gamepad.buttons.map(control => control.pressed);
  if (!menuAvailable && !viewing) { previousButtons = pressed; return; }
  if (!viewing && pressed[12] && !previousButtons[12]) navigate(-1);
  if (!viewing && pressed[13] && !previousButtons[13]) navigate(1);
  if (!viewing && pressed[0] && !previousButtons[0]) document.activeElement?.click();
  if (!viewing && pressed[1] && !previousButtons[1]) {
    const filmSkip = document.querySelector('dialog.cinematic[open] [data-skip-film]');
    if (filmSkip) filmSkip.click();
    else closePanel();
  }
  previousButtons = pressed;
}, 85);

if (development || hostedFilmTest) {
  const developer = document.getElementById('developer-test');
  developer.hidden = false;
  developer.onclick = () => {
    const body = panel('Developer Test', 'wide');
    if (development) element('p', 'Launch the current game scenes using development save routing.', body);
    const list = element('div', undefined, body);
    list.id = 'developer-list';
    button(list, 'Ending Cinematic Test', playEndingCinematic);
    for (const destination of development ? destinations : []) {
      button(list, destination[0], () => start('developer', { destination }));
    }
    button(body, 'Back', closePanel);
  };
}
