const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { createServer, completeAlbum } = require('./preview.cjs');

const residents = {
  wetland: { crocodile: [980, 26], turtle: [420, 14], eel: [1080, 30], archerfish: [620, 18] },
  forest: { peacock: [880, 24], chameleon: [720, 20] },
  ocean: { dolphin: [1280, 32], otter: [760, 22], octopus: [1160, 28] },
};

(async () => {
  const server = createServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, serviceWorkers: 'block' });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => {
      const now = performance.now.bind(performance);
      window.offset = 0;
      Object.defineProperty(performance, 'now', { value: () => now() + window.offset });
      window.Audio = class extends Audio {
        constructor(url) {
          super(url);
          if (url?.includes('zoo-v1')) window.score = this;
        }
      };
    });
    await page.goto('http://127.0.0.1:' + server.address().port);
    await completeAlbum(page);
    let wallet = 20000;
    await page.evaluate(coins => {
      __abc.Store.farm(f => { f.coins = coins; });
      __abc.Sound.setMuted(false);
      __abc.App.show('zoo');
    }, wallet);
    const action = name => page.locator('[data-zoo-action="' + name + '"]');
    const stage = page.locator('.zoo-stage');
    const coins = () => page.evaluate(() => __abc.Store.farm().coins);
    const advance = ms => page.evaluate(ms => { window.offset += ms; }, ms);
    const wait = (fn, arg) => page.waitForFunction(fn, arg, { timeout: 5000 });
    const signature = () => stage.locator('canvas').evaluate(el => el.toDataURL());
    const idle = async () => {
      await wait(() => !document.querySelector('.zoo-stage').dataset.activity);
      assert.ok(await page.evaluate(() => score.paused && !score.getAttribute('src')));
      assert.equal(await coins(), wallet);
    };
    const track = async (clip, duration) => {
      await wait(clip => score.src.endsWith('/' + clip + '.mp3') && score.currentTime > .02 && !score.paused, clip);
      assert.ok(Math.abs(await page.evaluate(() => score.duration) - duration) < .12, clip);
      assert.ok(await page.locator('[data-zoo-zone]').evaluateAll(zones => zones.every(el => el.disabled)));
      assert.equal(await coins(), wallet);
    };
    for (const [zone, animals] of Object.entries(residents)) {
      await page.locator('[data-zoo-zone="' + zone + '"]').tap();
      for (const [id, [admission, fee]] of Object.entries(animals)) {
        await page.locator('[data-zoo-animal="' + id + '"]').tap();
        assert.equal(await action('pet').count(), 0);
        const locked = await signature();
        await page.waitForTimeout(100);
        assert.ok(locked === await signature());
        await action('admit').tap();
        await action('confirm').tap();
        wallet -= admission;
        assert.equal(await coins(), wallet);
        await action('pet').tap();
        assert.equal(await stage.getAttribute('data-petting'), 'true');
        await action('feed').tap();
        wallet -= fee;
        await track(id + '-feed', 5);
        const initial = await signature();
        await advance(1800);
        await page.waitForTimeout(95);
        assert.ok(initial !== await signature(), id + ' feed');
        await advance(3200);
        await idle();
        await action('show').tap();
        wallet -= fee * 2;
        await track(id, 30);
        const names = new Set(), frames = new Set();
        for (const [phase, skip] of [['intro', 0], ['middle', 8200], ['finale', 12000]]) {
          if (skip) await advance(skip);
          await wait(phase => document.querySelector('.zoo-stage').dataset.phase === phase, phase);
          names.add(await page.locator('#zoo-show-act').textContent());
          frames.add(await signature());
        }
        assert.equal(frames.size, 3);
        assert.equal(names.size, 3);
        await action('cheer').tap();
        assert.equal(await stage.getAttribute('data-cheering'), 'true');
        await advance(10000);
        await idle();
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      }
    }

    // Run the full drum show at normal speed and compare the decoded score
    // against the actual animation clock at intermediate beats and after resume.
    await action('show').tap();
    wallet -= 56;
    await track('octopus', 30);
    const syncErrors = [];
    for (const at of [1.5, 4, 8, 12, 16, 20, 23, 26, 28.5]) {
      await wait(t => document.querySelector('#zoo-show-progress').value >= t, at);
      syncErrors.push(await page.evaluate(() => Math.abs(score.currentTime - document.querySelector('#zoo-show-progress').value)));
      if (at === 4) {
        await page.evaluate(() => __abc.Sound.setMuted(true));
        assert.equal(await page.evaluate(() => score.muted), true);
        await page.evaluate(() => __abc.Sound.setMuted(false));
        assert.equal(await page.evaluate(() => score.muted), false);
        const hide = hidden => page.evaluate(hidden => {
          Object.defineProperty(document, 'hidden', { configurable: true, value: hidden });
          document.dispatchEvent(new Event('visibilitychange'));
          return score.currentTime;
        }, hidden);
        const pausedAt = await hide(true);
        assert.ok(await page.evaluate(() => score.paused));
        await advance(9000);
        await page.waitForTimeout(300);
        assert.ok(Math.abs(pausedAt - await hide(false)) < .1);
      }
    }
    await idle();
    const max = Math.max(...syncErrors);
    assert.ok(max < .19, JSON.stringify(syncErrors));
    await action('feed').tap();
    wallet -= 28;
    await track('octopus-feed', 5);
    await page.locator('#btn-home').click();
    assert.ok(await page.evaluate(() => score.paused && !score.getAttribute('src')));
    assert.deepEqual(errors, []);
    console.log('PASS nine admissions, feeds and shows, audio, pause, mute, navigation, wallet. Drum show max sampled clock difference', Math.round(1000*max), 'ms');
  } finally {
    await browser.close();
    server.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
