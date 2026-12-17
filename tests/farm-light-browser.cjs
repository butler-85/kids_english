const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { createServer, completeAlbum } = require('./preview.cjs');

(async () => {
  const server = createServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const errors = [];
  const instant = time => '2026-12-17T' + time + ':00+08:00';
  async function openFarm(timezoneId, width) {
    const page = await browser.newPage({
      viewport: { width, height: 980 }, serviceWorkers: 'block', reducedMotion: 'reduce', timezoneId,
    });
    page.on('pageerror', e => errors.push(e.message));
    await page.clock.setFixedTime(instant('04:59'));
    await page.goto('http://127.0.0.1:' + server.address().port);
    await completeAlbum(page);
    await page.evaluate(() => __abc.Sound.setMuted(true));
    await page.locator('[data-target="farm"]').click();
    return page;
  }
  try {
    const page = await openFarm('Asia/Shanghai', 1440);
    await page.locator('[data-zone="pond"]').click();
    const before = await page.evaluate(() => {
      window.__world = document.getElementById('farm-map-world');
      return { camera: __abc.FarmMap.state().camera, farm: __abc.Store.farm() };
    });
    const phases = {
      night: ['夜晚', true, true], dawn: ['清晨', false, false],
      day: ['白天', false, false], dusk: ['傍晚', false, true],
    };
    const terrain = new Map();
    async function check(time, phase) {
      const [name, moon, lamps] = phases[phase];
      // Wait for the running farm's ordinary refresh, without calling render or the light routine.
      await page.waitForFunction(time => document.querySelector('.farm-time time').textContent === time, time, { timeout: 4000 });
      assert.equal(await page.locator('#farm-scene').getAttribute('data-light'), phase);
      assert.equal(await page.locator('.farm-time b').textContent(), name);
      assert.equal(await page.locator('.farm-sun').isVisible(), !moon);
      assert.equal(await page.locator('.farm-moon').isVisible(), moon);
      assert.equal(await page.locator('.map-lamp').first().isVisible(), lamps);
      const grass = await page.locator('[data-terrain="meadow"]').evaluate(el => getComputedStyle(el).fill);
      if (terrain.has(phase)) assert.equal(grass, terrain.get(phase));
      terrain.set(phase, grass);
      return page.locator('.map-shadow').first().evaluate(el => getComputedStyle(el).transform);
    }
    await check('04:59', 'night');
    const shadows = {};
    for (const [time, phase] of [
      ['05:00', 'dawn'], ['07:59', 'dawn'], ['08:00', 'day'], ['12:00', 'day'], ['16:59', 'day'],
      ['17:00', 'dusk'], ['18:59', 'dusk'], ['19:00', 'night'],
    ]) {
      await page.clock.setFixedTime(instant(time));
      shadows[time] = await check(time, phase);
    }
    assert.equal(new Set(terrain.values()).size, 4, 'all four periods change the field itself');
    assert.notEqual(shadows['08:00'], shadows['16:59'], 'shadows move during the day');
    assert.equal(await page.evaluate(() => __world === document.getElementById('farm-map-world')), true);
    assert.deepEqual(await page.evaluate(() => ({ camera: __abc.FarmMap.state().camera, farm: __abc.Store.farm() })), before);

    await page.clock.setFixedTime('2026-12-18T00:00:00+08:00');
    await check('00:00', 'night');
    await page.clock.setFixedTime('2026-12-18T06:45:00+08:00');
    assert.equal(await page.evaluate(() => {
      document.dispatchEvent(new Event('visibilitychange'));
      return document.querySelector('.farm-time time').textContent;
    }), '06:45');
    await check('06:45', 'dawn');
    await page.locator('#btn-home').click();
    await page.clock.setFixedTime('2026-12-18T20:15:00+08:00');
    await page.locator('[data-target="farm"]').click();
    await check('20:15', 'night');
    assert.equal(await page.locator('.farm-sails').evaluate(el => getComputedStyle(el).animationName), 'none');

    // Same instant as the first page on entry, but it is still the previous afternoon here.
    const west = await openFarm('America/Los_Angeles', 320);
    assert.equal(await west.locator('.farm-time time').textContent(), '12:59');
    assert.equal(await west.locator('#farm-scene').getAttribute('data-light'), 'day');
    assert.ok(await west.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await west.emulateMedia({ reducedMotion: 'no-preference' });
    assert.equal(await west.locator('.farm-sails').evaluate(el => getComputedStyle(el).animationName), 'farm-wind');
    assert.deepEqual(errors, []);
    console.log('PASS: local clock in two time zones, all phase boundaries, moving shadows, unchanged camera and save, midnight, resume, re-entry, 320px and reduced motion.');
  } finally { await browser.close(); server.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
