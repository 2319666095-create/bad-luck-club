import { element, button } from './panels.js';

// Each invocation owns one player. The result is resolved exactly once.
export function playCinematic(asset, preferences) {
  if (!asset?.src) return Promise.resolve('unavailable');
  const dialog = element('dialog', undefined, document.body);
  dialog.className = 'cinematic';
  dialog.setAttribute('aria-label', asset.title);
  const video = element('video', undefined, dialog);
  video.setAttribute('aria-label', asset.title);
  video.controls = true;
  video.playsInline = true;
  video.volume = preferences.master;
  if (asset.subtitles) {
    const track = element('track', undefined, video);
    track.kind = 'subtitles';
    track.label = asset.subtitles.label;
    track.srclang = asset.subtitles.language;
    track.src = asset.subtitles.src;
    track.default = preferences.subtitles;
  }
  const controls = element('div', undefined, dialog);
  controls.className = 'cinematic-controls';
  const status = element('span', asset.title, controls);
  status.setAttribute('role', 'status');
  return new Promise((resolve) => {
    const loading = new AbortController();
    let objectUrl;
    let finished = false;
    let failed = false;
    const finish = (result) => {
      if (finished) return;
      finished = true;
      clearTimeout(loadTimer);
      video.pause();
      video.removeAttribute('src');
      video.load();
      loading.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      dialog.close();
      dialog.remove();
      resolve(result);
    };
    const fullscreen = button(controls, 'Fullscreen', async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      } catch {
        status.textContent = 'Fullscreen unavailable in this browser.';
      }
    });
    fullscreen.disabled = !document.fullscreenEnabled;
    const skip = button(controls, 'Skip', () => finish(failed ? 'error' : 'skipped'));
    skip.dataset.skipFilm = '';
    const start = button(controls, 'Play', () => {
      video.play().catch(() => { if (!finished && !failed) {
        start.hidden = false;
        status.textContent = 'Press Play to start the opening.';
      } });
    });
    start.hidden = true;
    video.onplaying = () => { start.hidden = true; status.textContent = asset.title; clearTimeout(loadTimer); };
    video.onended = () => finish('ended');
    function fail() {
      if (finished || failed) return;
      clearTimeout(loadTimer);
      video.pause();
      failed = true;
      status.textContent = 'Video unavailable. Check the approved MP4 or continue.';
      skip.textContent = 'Continue';
      start.hidden = true;
    }
    const loadTimer = setTimeout(() => { if (video.readyState < 2) fail(); }, 60000);
    video.onerror = fail;
    dialog.oncancel = (event) => { event.preventDefault(); skip.click(); };
    dialog.showModal();
    skip.focus();
    status.textContent = 'Loading the opening cinematic…';
    Promise.all(Array.from({ length: 4 }, async (_, index) => {
      const part = asset.src.replace(/\.mp4$/, '.part' + index + '.bin');
      const response = await fetch(part, { signal: loading.signal });
      if (!response.ok) throw new Error('Opening media unavailable');
      return response.arrayBuffer();
    })).then(parts => {
      if (finished || failed) return;
      objectUrl = URL.createObjectURL(new Blob(parts, { type: 'video/mp4' }));
      video.src = objectUrl;
      start.click();
    }).catch(fail);
  });
}
