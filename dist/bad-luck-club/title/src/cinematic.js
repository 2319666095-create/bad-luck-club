import { element, button } from './panels.js';
import { HoldSkip } from './hold-skip.js';

export function playCinematic(asset, preferences, onAudible = () => {}) {
  const dialog = element('dialog', undefined, document.body);
  dialog.className = 'cinematic cinematic-enter';
  dialog.setAttribute('aria-label', asset.title);
  const video = element('video', undefined, dialog);
  video.setAttribute('aria-label', asset.title);
  video.playsInline = true;
  video.setAttribute('playsinline', '');
  video.setAttribute('webkit-playsinline', '');
  video.disablePictureInPicture = true;
  video.disableRemotePlayback = true;
  video.controls = false;
  video.setAttribute('controlslist', 'nodownload nofullscreen noremoteplayback');
  video.preload = 'auto';
  video.volume = preferences.master;
  video.muted = true;
  video.oncontextmenu = e => e.preventDefault();
  const hint = element('div', undefined, dialog);
  hint.className = 'film-skip';
  const ring = element('span', undefined, hint);
  ring.className = 'skip-ring';
  const label = element('span', 'Hold E / Enter to Skip', hint);
  const recovery = element('div', undefined, dialog);
  recovery.className = 'film-recovery'; recovery.hidden = true;
  const message = element('p', asset.failureMessage ?? 'The opening could not play. Please retry.', recovery);
  const inputs = new AbortController();
  const held = new Set();
  const skip = new HoldSkip();
  let closed = false, failed = false, raf, watchdog, attempt = 0;
  let lastAdvance = performance.now(), lastTime = 0;
  let transitionDone = false, primed = false;
  let padConnected = '';
  const listen = (target, event, fn) => target.addEventListener(event, fn, { signal: inputs.signal });
  return new Promise(resolve => {
    function finish(result) {
      if (closed) return;
      closed = true; attempt++;
      clearInterval(watchdog); cancelAnimationFrame(raf); inputs.abort();
      dialog.classList.add('cinematic-exit');
      const volume = video.volume, start = performance.now();
      function fade(now) {
        video.volume = volume * Math.max(0, 1 - (now - start) / 400);
        if (now - start < 400) requestAnimationFrame(fade);
        else {
          video.pause(); video.removeAttribute('src'); video.load();
          dialog.close(); dialog.remove(); resolve(result);
        }
      }
      requestAnimationFrame(fade);
    }
    function fail(error) {
      if (closed || failed) return;
      failed = true; video.pause(); held.clear(); skip.reset();
      console.error('[BLC cinematic]', { error: String(error), code: video.error?.code, media: asset.src, time: video.currentTime, readyState: video.readyState });
      recovery.hidden = false; hint.hidden = true;
      message.textContent = asset.failureMessage ?? 'The opening could not play. Please retry.';
      retry.focus();
    }
    async function start() {
      const current = ++attempt;
      failed = false; recovery.hidden = true; hint.hidden = false;
      video.muted = !transitionDone;
      held.clear(); skip.reset(); lastAdvance = performance.now(); lastTime = 0;
      video.src = asset.src; video.load();
      try { await video.play(); } catch(error) { if (current === attempt) fail(error); }
    }
    const retry = button(recovery, 'Retry Cinematic', start);
    button(recovery, asset.recoveryLabel ?? 'Continue to Game', () => finish('error'));
    video.onplaying = () => {
      if (closed || failed) return;
      lastAdvance = performance.now();
      if (!transitionDone && !primed) { primed = true; video.pause(); video.currentTime = 0; }
      else dialog.classList.add('film-playing');
    };
    video.onended = () => finish('ended');
    video.onerror = () => fail(video.error?.message || 'Media load or decode failure');
    dialog.oncancel = e => e.preventDefault();
    listen(window, 'keydown', e => {
      if (!['KeyE','Enter','NumpadEnter','Escape'].includes(e.code)) return;
      // Recovery buttons retain normal keyboard activation.
      if (failed) return;
      e.preventDefault(); e.stopImmediatePropagation();
      if (e.code !== 'Escape' && !e.repeat) held.add(e.code);
      label.textContent = 'Hold E / Enter to Skip';
    });
    listen(window, 'keyup', e => held.delete(e.code));
    const reset = () => { held.clear(); skip.reset(); };
    listen(window, 'blur', reset);
    listen(document, 'visibilitychange', reset);
    listen(window, 'gamepaddisconnected', reset);
    function tick(now) {
      if (closed) return;
      const pads = Array.from(navigator.getGamepads?.() || []).filter(p => p?.connected);
      const ids = pads.map(p=>p.index + ':' + p.id).join('|');
      if (ids !== padConnected) { skip.reset(); padConnected = ids; }
      const b = pads.some(p => p.mapping === 'standard' && p.buttons[1]?.pressed);
      if (b) label.textContent = 'Hold B to Skip';
      const p = skip.update(held.size > 0 || b, now, !failed && transitionDone && !document.hidden && document.hasFocus());
      ring.style.setProperty('--progress', `${p * 360}deg`);
      ring.classList.toggle('holding', p > 0);
      if (p === 1) finish('skipped');
      else raf = requestAnimationFrame(tick);
    }
    watchdog = setInterval(() => {
      if (closed || failed || document.hidden) { lastAdvance = performance.now(); return; }
      if (video.currentTime !== lastTime) { lastTime = video.currentTime; lastAdvance = performance.now(); }
      if (performance.now() - lastAdvance > 45000) fail('No playback progress for 45 seconds');
    }, 1000);
    dialog.showModal(); dialog.tabIndex = -1; dialog.focus();
    void start(); // The New Game gesture starts the media element directly.
    setTimeout(() => {
      if (closed) return;
      transitionDone = true;
      onAudible();
      video.muted = false;
      dialog.classList.remove('cinematic-enter');
      if (!failed) video.play().catch(fail);
    }, 1200);
    raf = requestAnimationFrame(tick);
  });
}

export async function withGameFade(enter) {
  const veil = element('div', undefined, document.body);
  veil.className = 'game-entry-veil';
  try { await enter(); await veil.animate([{opacity:1},{opacity:0}], {duration:500,fill:'forwards'}).finished; }
  finally { veil.remove(); }
}
