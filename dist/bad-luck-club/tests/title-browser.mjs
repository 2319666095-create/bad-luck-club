// Optional browser regression. Requires Playwright and a Chromium executable.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { once } from 'node:events';
import { createInterface } from 'node:readline';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const server = spawn(process.execPath, ['tools/serve.mjs', '--port=0'], {
  stdio: ['ignore', 'pipe', 'inherit'],
});
const startup = createInterface({ input: server.stdout });
const [line] = await once(startup, 'line');
const url = line.replace(/^Open /, '').trim();
let browser;
const key = 'bad-luck-club-save-v1';

try {
  browser = await chromium.launch({
    executablePath: process.env.BLC_CHROMIUM || undefined,
    args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    // Synthetic standard gamepad inputs only, confined to this test document.
    const buttons = Array.from({ length: 17 }, () => ({ pressed: false, value: 0 }));
    Object.defineProperty(navigator, 'getGamepads', { value: () => window.testPad
      ? [{ connected: true, index: 0, mapping: 'standard', id: 'QA pad', axes: [0, 0], buttons }]
      : [] });
    window.testPadButton = (index, pressed) => { buttons[index] = { pressed, value: Number(pressed) }; };
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (this.tagName === 'VIDEO' && window.blockFirstVideoPlay) {
        window.blockFirstVideoPlay = false;
        return Promise.reject(new DOMException('QA autoplay restriction', 'NotAllowedError'));
      }
      return play.call(this);
    };
  });
  const frame = page.frameLocator('iframe.game-session');
  const movie = page.locator('dialog.cinematic[open]');
  const click = id => page.locator(id).click();
  const readSave = () => page.evaluate(key => localStorage.getItem(key), key);
  const loaded = async () => {
    await frame.locator('#game canvas').waitFor({ state: 'visible', timeout: 15000 });
    await frame.locator('#p1-health[aria-label]').waitFor({ state: 'visible' });
    assert.equal(await page.locator('iframe.game-session').count(), 1);
    assert.equal(await page.locator('video').count(), 0);
    assert.ok(await page.locator('#music').evaluate(audio => audio.paused));
  };
  const back = async () => {
    // Escape during dialogue can first restore the dialogue. Press again only if needed.
    for (let attempts = 0; attempts < 3; attempts++) {
      await frame.locator('#game').focus();
      await page.keyboard.press('Escape');
      try { await frame.locator('#return-to-title').waitFor({ state: 'visible', timeout: 1500 }); break; }
      catch (error) { if (attempts === 2) throw error; }
    }
    await frame.locator('#return-to-title').click();
    await page.locator('#stage').waitFor({ state: 'visible' });
    assert.equal(await page.locator('iframe, video').count(), 0);
    assert.equal(await page.locator('audio').count(), 1);
  };
  await page.goto(url);
  await page.locator('[data-panel=new]:enabled').waitFor();
  assert.ok(await page.locator('#developer-test').isHidden());
  assert.ok(await page.locator('[data-panel=continue]').isDisabled());
  await click('[data-panel=settings]');
  await page.getByRole('heading', { name: 'Settings', exact: true }).waitFor();
  await click('#close');
  await click('[data-panel=credits]');
  await page.getByText('Shuyu Liu (Abigail)', { exact: true }).first().waitFor();
  await click('#close');
  await click('[data-panel=help]');
  await page.getByText('Player movement', { exact: true }).waitFor();
  await click('#close');

  await page.route('**/BLC_Opening_Cinematic_APPROVED.mp4', route => route.abort('failed'));
  await click('[data-panel=new]');
  await movie.getByRole('button', { name: 'Continue', exact: true }).waitFor();
  assert.equal(await readSave(), null);
  await movie.getByRole('button', { name: 'Continue', exact: true }).click();
  await loaded();
  await back();
  console.log('PASS release visibility, panels, empty Continue, failed-film recovery and cleanup');

  const old = JSON.parse(await readSave());
  assert.equal(old.version, 1);
  assert.equal(old.checkpoint.scene, 'registration');
  old.players[0].hp = 3;
  old.players[1].combatMisfortune = 2.5;
  old.luckyPennies = 9;
  const fixture = JSON.stringify(old);
  await page.evaluate(([key, fixture]) => localStorage.setItem(key, fixture), [key, fixture]);
  await click('[data-panel=new]');
  await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  assert.equal(await readSave(), fixture);
  await click('[data-panel=continue]');
  await loaded();
  assert.match(await frame.locator('#p1-health').getAttribute('aria-label'), /3 of 5/);
  assert.match(await frame.locator('#p2-misfortune').getAttribute('aria-label'), /2.5 of 15/);
  await back();
  assert.equal(JSON.parse(await readSave()).luckyPennies, 9);
  console.log('PASS overwrite cancellation and actual v1 save fields restored without the film');

  const beforeFilm = await readSave();
  await page.unroute('**/BLC_Opening_Cinematic_APPROVED.mp4');
  await page.setViewportSize({ width: 760, height: 740 });
  await page.evaluate(() => { window.blockFirstVideoPlay = true; });
  await click('[data-panel=new]');
  await page.getByRole('button', { name: 'Replace save', exact: true }).click();
  await movie.getByRole('button', { name: 'Play', exact: true }).click();
  await page.waitForFunction(() => {
    const video = document.querySelector('video');
    return video?.currentTime > 0 && !video.paused;
  });
  assert.ok(await movie.locator('video').evaluate(video => video.videoWidth === 1920 &&
    video.videoHeight === 1080 && getComputedStyle(video).objectFit === 'contain' &&
    video.getBoundingClientRect().width <= innerWidth));
  assert.equal(await readSave(), beforeFilm);
  await page.evaluate(() => { window.testPad = true; });
  await page.evaluate(() => window.testPadButton(1, true));
  await loaded();
  await page.evaluate(() => window.testPadButton(1, false));
  await back();
  assert.equal(JSON.parse(await readSave()).luckyPennies, 0);
  console.log('PASS simulated autoplay refusal, manual Play, narrow layout, controller B skip and repeat New Game');

  await page.goto(url + '?dev=1');
  for (const name of ['Drizzle Hut - chest art preview', 'Bramble Puddle — E4.2 layout preview', 'Bramble Puddle — C: Restored']) {
    const before = await readSave();
    await click('#developer-test');
    await page.getByRole('button', { name, exact: true }).click();
    await loaded();
    await back();
    assert.equal(await readSave(), before);
  }
  assert.deepEqual(errors, []);
  console.log('PASS current development destinations, no normal-save writes, no uncaught page errors');
} finally {
  await browser?.close();
  server.kill();
}
