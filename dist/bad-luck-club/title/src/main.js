import {MUSIC_NAMES,AMBIENCE_NAMES} from '../../src/audio/Catalog.js';
import {AUDIO_CREDITS} from '../../src/audio/Attribution.js';
import { AudioDirector } from './audio.js';
import { createGameHost, development, destinations, hasValidSave } from './host.js';
import { panel, closePanel, element, button } from './panels.js';
import { playCinematic, withGameFade } from './cinematic.js';
import { instructions, credits } from './content.js';

const defaults = Object.freeze({ master: 1, music: .38, enabled: false, subtitles: false, motion: true });
const storageKey = 'blc.menu.preferences.v1';
const stage = document.querySelector('#stage');
const music = document.querySelector('#music');
const sound = document.querySelector('#sound');
const resume = document.querySelector('[data-panel=continue]');
let preferences = { ...defaults };
let viewing = false;
let actionPending = false;
let menuAvailable = true;
const audio = new AudioDirector(music, preferences);
const host = createGameHost(completed => { showMenu(); if(completed)void playEndingCinematic(); }, message => {
  if (viewing) return;
  if (message.action === 'music' && ['forest','interior','mystery','combat','boss'].includes(message.value)) audio.setState(message.value);
  else if(message.action==='scene'&&Object.hasOwn(MUSIC_NAMES,message.value?.music))audio.enterScene(message.value.music,message.value.environment);
  else if (message.action === 'environment' && (message.value===null||Object.hasOwn(AMBIENCE_NAMES,message.value))) audio.setEnvironment(message.value);
  else if (message.action === 'cue') audio.cue(message.value);
  else if (message.action === 'unlock') audio.unlock();
});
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
  audio.configure(preferences);
  document.body.classList.toggle('still', !preferences.motion);
}

function savePreferences() {
  try { localStorage.setItem(storageKey, JSON.stringify(preferences)); } catch {}
  applyPreferences();
}

function syncMusic() {
  audio.configure(preferences);
  audioState();
}

document.addEventListener('pointerdown', event => { if (event.isTrusted) audio.unlock(); }, {capture:true});
document.addEventListener('keydown', event => { if (event.isTrusted) audio.unlock(); }, {capture:true});
document.addEventListener('click', event => {
  if (!menuAvailable || viewing || !event.target.closest('button') || event.target.closest('.audio-test')) return;
  audio.cue('uiConfirm');
}, {capture:true});

for (const event of ['play', 'pause', 'ended']) music.addEventListener(event, audioState);
music.addEventListener('error', () => {
  sound.textContent = '♫  Music unavailable';
  sound.setAttribute('aria-pressed', 'false');
});
sound.onclick = () => {
  preferences.enabled = !preferences.enabled || music.paused || music.ended;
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
  audio.stopEffects();
  audio.setState('menu');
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
  audio.stopEffects();
  audio.setState(mode === 'fresh' ? 'cinematic' : 'loading', 480);
  if (mode !== 'fresh') stage.hidden = true;
  else stage.classList.add('menu-departing');
  try {
    if (mode === 'fresh') {
      viewing = true;
      try {
        await playCinematic(opening, preferences, () => audio.setState('cinematic',0));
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
export function playEndingCinematic() {
  return playMenuCinematic(ending);
}

async function playMenuCinematic(asset) {
  if (actionPending || !menuAvailable) return;
  actionPending = true;
  viewing = true;
  menuAvailable = false;
  closePanel();
  stage.classList.add('menu-departing');
  audio.stopEffects();
  audio.setState('cinematic',480);
  try {
    return await playCinematic(asset, preferences, () => audio.setState('cinematic',0));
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
  for(const {title,creator,url,license,licenseUrl,changes} of AUDIO_CREDITS){
    const row=element('p',undefined,body);
    element('a',title,row).href=url;
    row.append(' — '+creator+'. '+changes+' ');
    if(licenseUrl)element('a',license,row).href=licenseUrl;
    else row.append(license);
  }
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
  element('p', 'Peck: Pip Q / J · Peb Numpad . · Controller X / Square', body);
  element('p', 'Master Volume also controls gameplay effects and the films. Music Volume adjusts the menu and game soundtrack.', body);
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

const actions = { new: newGame, continue: () => start('continue'), help: howToPlay, settings: showSettings, credits: creditsPanel, developer: showDeveloperHub };
stage.querySelectorAll('nav button').forEach(control => {
  control.onclick = () => actions[control.dataset.panel]();
});
availableSave();
newButton.disabled = false;

function navigate(direction) {
  const active = document.querySelector('dialog[open]:last-of-type') || document.querySelector('dialog[open]');
  const controls = active
    ? [...active.querySelectorAll('button:not([disabled]):not([hidden]), input:not([disabled]), summary, select, a[href]')]
    : [...document.querySelectorAll('nav button:not([disabled]):not([hidden]), #sound')];
  if (!controls.length) return;
  const current = controls.indexOf(document.activeElement);
  const target = current < 0 ? (direction < 0 ? controls.length - 1 : 0)
    : (current + direction + controls.length) % controls.length;
  if (controls[target] !== document.activeElement) audio.cue('uiMove');
  controls[target].focus();
}

document.addEventListener('keydown', (event) => {
  const dialog = document.querySelector('dialog[open]');
  if (!menuAvailable || (dialog && !dialog.querySelector('#developer-list, .audio-test'))) return;
  if (event.target instanceof HTMLSelectElement) return;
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

document.getElementById('developer-test').hidden = !development;

function showAudioTest(){
  const body=panel('Audio Test');
  const controls=element('section',undefined,body);
  controls.className='audio-test';
  const select=element('select',undefined,controls);
  select.setAttribute('aria-label','Audio to preview');
  const samples=[
    ...Object.entries(MUSIC_NAMES).map(([key,name])=>['Music · '+name,'music:'+key]),
    ...Object.entries(AMBIENCE_NAMES).map(([key,name])=>['Ambience · '+name,'ambience:'+key]),
    ['Gameplay · Gate chime','gate'],['Gameplay · Moss tool clatter','clatter'],
    ['Gameplay · Chest opening','chestOpen'],['Gameplay · Chest closing','chestClose'],['Gameplay · Chest supplies','chestClaim'],['Gameplay · Item pickup','pickup'],
    ['Gameplay · Peck','peck'],['Gameplay · Hit','hit'],['Gameplay · Player damage','damage'],['Gameplay · Mushroom landing','mushroomImpact'],['Gameplay · Mushroom spores','mushroomSpores'],
    ['Gameplay · Mushroom Spray','spray'],['Gameplay · Victory','victory'],['Gameplay · Defeat','defeat'],
    ['Gameplay · Bad Luck increases','badLuckRise'],['Gameplay · Raincloud appears','badLuck'],['Gameplay · Door','door'],['UI · Navigation','uiMove'],['UI · Confirm','uiConfirm'],
    ['UI · Open journal','bookOpen'],['UI · Close journal','bookClose'],['UI · Journal page','page'],['UI · Equip card','equip']
  ];
  for(const [label,id] of samples)element('option',label,select).value=id;
  const status=element('p','Select a sound to audition.',controls);
  status.setAttribute('role','status');
  let attempt=0;
  const stop=()=>{attempt++;audio.setState('audition',0);audio.stopEffects();};
  const close=()=>{
    stop();
    if(menuAvailable&&!viewing)audio.setState('menu');
  };
  audio.setState('audition',0);audio.stopEffects();
  const dialog=body.closest('dialog');
  const back=()=>{dialog.removeEventListener('close',close);close();showDeveloperHub();};
  dialog.addEventListener('close',close,{once:true});
  button(controls,'Play',async()=>{
    stop();audio.unlock();
    const current=attempt,id=select.value,label=select.selectedOptions[0].textContent;
    const [kind,name]=id.split(':');
    if(!preferences.master){status.textContent='Raise Master Volume to preview.';return;}
    if(kind==='music'){
      if(!preferences.enabled||!preferences.music){status.textContent='Enable Music and raise Music Volume to preview.';return;}
      audio.setState(name,0);
    }else if(kind==='ambience')audio.setEnvironment(name);
    else{
      const playing=await audio.cue(id);
      if(current!==attempt)return;
      if(!playing){status.textContent='Audio could not start. Press Play to retry.';return;}
    }
    status.textContent='Playing '+label+'.';
  });
  button(controls,'Stop',()=>{stop();status.textContent='Preview stopped.';});
  button(controls,'Back to Developer Test',back);
}
function showDeveloperHub() {
  if (!development) return;
  const body = panel('Developer Test', 'wide');
  element('p', 'Gameplay previews use a separate test save.', body);
  const list = element('div', undefined, body);
  list.id = 'developer-list';
  button(list, 'Opening Cinematic Test', () => playMenuCinematic({
    ...opening,
    recoveryLabel: 'Return to Main Menu',
  }));
  button(list, 'Ending Cinematic Test', playEndingCinematic);
  button(list, 'Audio Test', showAudioTest);
  for (const destination of destinations) {
    button(list, destination[0], () => start('developer', { destination }));
  }
  button(body, 'Return to Main Menu', closePanel);
}
