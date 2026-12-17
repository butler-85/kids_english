const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { createServer, completeAlbum } = require('./preview.cjs');

(async () => {
  const server = createServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 900 }, serviceWorkers: 'block', timezoneId: 'Asia/Shanghai' });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    const at = time => page.clock.setFixedTime('2026-12-17T' + time + ':00+08:00');
    const scene = page.locator('#zoo-resident');
    const stage = scene.locator('.zoo-stage');
    const action = name => page.locator('[data-zoo-action="' + name + '"]');
    const balance = () => page.evaluate(() => __abc.Store.farm().coins);
    const current = async (time, phase) => {
      await page.waitForFunction(t => document.querySelector('.zoo-time time')?.dateTime === t, time, { timeout: 3500 });
      assert.equal(await scene.getAttribute('data-light'), phase);
    };
    await at('04:59');
    await page.goto('http://127.0.0.1:' + server.address().port);
    await completeAlbum(page);
    await page.evaluate(() => { __abc.Sound.setMuted(true); __abc.App.show('zoo'); });
    await current('04:59', 'night');
    assert.equal(await stage.evaluate(el => el.getAnimations({subtree:true}).length), 0, 'locked previews stay still at night');
    const zones = new Map(), tones = new Map();
    for (const zone of ['grassland', 'forest', 'wetland', 'ocean']) {
      await page.locator('[data-zoo-zone="' + zone + '"]').click();
      for (const id of await page.locator('[data-zoo-animal]').evaluateAll(buttons => buttons.map(b => b.dataset.zooAnimal))) {
        zones.set(id, zone);
      }
    }
    const animals = [...zones.keys()];
    assert.equal(animals.length, 18);
    await at('05:00');
    await current('05:00', 'dawn');
    await action('farm').click();
    assert.equal(await page.locator('#farm-scene').getAttribute('data-light'), 'dawn');
    await at('08:00');
    await page.waitForFunction(() => document.querySelector('#farm-scene').dataset.light === 'day');
    assert.equal(await scene.getAttribute('data-light'), 'dawn', 'the zoo timer is stopped off screen');
    await page.evaluate(ids => {
      __abc.Store.farm(f => { f.coins = 800; f.zoo = Object.fromEntries(ids.map(id => [id,true])); });
      __abc.App.show('zoo');
    }, animals);
    await current('08:00','day');

    // A change in wall time must not restart a paid action or advance its animation timer.
    for (const [name, start, end, light, wallet] of [
      ['feed', '16:59', '17:00', 'dusk', 788], ['show', '18:59', '19:00', 'night', 764],
    ]) {
      await at(start);
      await action(name).click();
      await stage.evaluate(el => { window.__activeStage = el; });
      await at(end);
      await current(end, light);
      assert.ok(await stage.evaluate(el => el === window.__activeStage));
      assert.equal(await stage.getAttribute('data-activity'), name);
      assert.equal(await balance(), wallet);
      if (name === 'feed') await page.waitForFunction(() => !document.querySelector('.zoo-stage').dataset.activity);
    }
    const progress = () => page.locator('#zoo-show-progress').evaluate(el => el.value);
    const before = await progress();
    await page.clock.setFixedTime('2026-12-18T00:00:00+08:00');
    await current('00:00', 'night');
    assert.ok((await progress()) > before);
    assert.equal(await balance(), 764);
    await page.locator('#btn-home').click();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 320, height: 850 });
    await page.locator('[data-target="zoo"]').click();
    await at('06:30');
    assert.equal(await page.evaluate(() => {
      document.dispatchEvent(new Event('visibilitychange'));
      return document.querySelector('.zoo-time time').dateTime;
    }), '06:30', 'resume immediately resyncs local time');
    for (const [time, phase] of [['06:15','dawn'], ['12:00','day'], ['17:45','dusk'], ['21:30','night']]) {
      await at(time);
      for (const animal of animals) {
        if (await page.locator('.zoo-zones [aria-pressed=true]').getAttribute('data-zoo-zone') !== zones.get(animal)) {
          await page.locator('[data-zoo-zone="' + zones.get(animal) + '"]').click();
        }
        await page.locator('[data-zoo-animal="' + animal + '"]').click();
        await current(time, phase);
        assert.ok(await scene.evaluate(el => el.scrollWidth <= el.clientWidth && document.documentElement.scrollWidth <= innerWidth));
        if (await stage.locator('canvas').count()) {
          const tone = await stage.locator('canvas').evaluate(el => el.toDataURL());
          if (!tones.has(animal)) tones.set(animal, new Set());
          tones.get(animal).add(tone);
          continue;
        }
        assert.equal(await stage.locator('.zoo-moon').isVisible(), phase === 'night');
        assert.equal(await stage.locator('.zoo-sun').isVisible(), phase !== 'night');
        const tone = await stage.locator('.zoo-land').evaluate(el => getComputedStyle(el).filter);
        if (phase === 'day') assert.equal(tone, 'none');
        else assert.ok(tone.includes('#zoo-' + phase));
        assert.ok(await scene.evaluate(el => el.scrollWidth <= el.clientWidth && document.documentElement.scrollWidth <= innerWidth));
      }
    }
    assert.equal(await balance(), 764);
    assert.equal(tones.size, 9);
    for (const [id, images] of tones) assert.equal(images.size, 4, id);
    assert.deepEqual(errors, []);
    console.log('PASS: four zoo light phases across eighteen habitats, farm sync, locked previews, feeding and show continuity, wallet, midnight, resume, cleanup and 320px.');
  } finally { await browser.close(); server.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
