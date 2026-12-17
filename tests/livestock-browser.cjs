const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { createServer, completeAlbum } = require('./preview.cjs');

(async () => {
  const server = createServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  try {
    const context = await browser.newContext({
      viewport: { width: 1200, height: 960 }, reducedMotion: 'reduce', serviceWorkers: 'block',
    });
    await context.addInitScript(() => {
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function () {
        return play.call(this).then(() => { window.lastClip = this.src; });
      };
      Object.defineProperty(window, 'speechSynthesis', { value: {
        speaking: false, paused: false, pending: false, getVoices: () => [], resume() {}, addEventListener() {},
        cancel() { clearTimeout(this.timer); this.speaking = false; },
        speak(line) {
          this.speaking = true; line.onstart?.();
          this.timer = setTimeout(() => { this.speaking = false; line.onend?.(); }, 25);
        },
      } });
    });
    const page = await context.newPage(), errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const day = n => new Date(2026, 10, n, 12);
    await page.clock.setFixedTime(day(1));
    await page.goto('http://127.0.0.1:' + server.address().port);
    await page.waitForFunction(() => window.__abc?.Profiles.mode === 'local');
    await completeAlbum(page);
    await page.locator('[data-target="farm"]').click();
    await page.evaluate(() => __abc.Store.farm(f => { f.food = f.water = 30; }));

    async function select(type) {
      const animal = page.locator('[data-species="' + type + '"]');
      const uid = await animal.getAttribute('data-animal');
      await page.evaluate(uid => __abc.FarmMap.focusAnimal(uid), uid);
      await animal.locator('[data-map-greet]').click();
      assert.equal(await animal.locator('[data-map-greet]').getAttribute('aria-pressed'), 'true');
      return animal;
    }
    for (const type of ['cow', 'sheep']) {
      await page.locator('#care-shop').click();
      await page.locator('[data-item="' + type + '"]').click();
      for (const letter of type.toUpperCase()) await page.locator('[data-ch="' + letter + '"]').click();
      await page.locator('#purchase-home').click();
      const animal = await select(type);
      assert.equal(await animal.locator('.farm-creature').getAttribute('data-age'), 'young');
      assert.equal(await page.locator('.care-growth .need-pip').count(), 5);
      assert.equal(await page.locator('#care-sell').count(), 0);
      await page.waitForFunction(clip => window.lastClip?.endsWith('/' + clip + '.mp3'), type === 'cow' ? 'calf' : 'lamb');
    }
    assert.equal(await page.evaluate(() => __abc.Store.farm().coins), 24);

    for (let date = 1; date <= 5; date++) {
      await page.clock.setFixedTime(day(date));
      await page.evaluate(() => __abc.Pets.renderFarmScene());
      for (const type of ['cow', 'sheep']) {
        const animal = await select(type);
        await page.locator('[data-scene-care="food"]').click();
        await page.locator('[data-scene-care="water"]').click();
        assert.equal(await page.locator('.care-growth .full').count(), Math.min(date, 5));
        assert.equal(await animal.locator('.farm-creature').getAttribute('data-age'), date < 5 ? 'young' : 'adult');
        if (date >= 5) {
          const ready = type === 'cow' ? '可以挤牛奶啦' : '可以剪羊毛啦';
          assert.ok((await page.locator('#care-note').innerText()).includes(ready));
          assert.ok((await page.locator('.toast .product-notice').last().innerText()).includes(ready));
          assert.equal(await page.locator('.toast [data-grade], .toast [data-quality]').count(), 0);
          const action = page.locator('#production-slot [data-collect]');
          assert.equal(await action.isEnabled(), true);
          assert.equal(await page.locator('#production-slot b').innerText(), type === 'cow' ? '牛奶' : '羊毛');
          assert.match(await page.locator('#production-slot').innerText(), /可收获 1 份/);
        }
      }
      if (date === 5) {
        await page.reload();
        await page.waitForFunction(() => window.__abc?.Profiles.mode === 'local');
        await page.locator('[data-target="farm"]').click();
      }
    }
    const sheep = page.locator('[data-species="sheep"]');
    assert.equal(await sheep.locator('.farm-creature').getAttribute('data-fleece'), 'full');
    assert.equal(await sheep.locator('.sheep-fleece').isVisible(), true);
    // Keep both sale paths deterministic while exercising the actual harvest and pickup.
    await page.evaluate(() => __abc.Store.farm(f => {
      for (const a of f.animals) {
        if (a.type === 'cow' || a.type === 'sheep') {
          f.business.production[a.uid].qualities[0] = a.type === 'cow' ? 'rare' : 'top';
        }
      }
    }));
    await page.setViewportSize({ width: 320, height: 640 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);

    fs.mkdirSync('test-results', { recursive: true });
    for (const [type, action, item, prop, animation] of [
      ['sheep', 'shear', 'wool', '.shears', 'shears-sweep'],
      ['cow', 'milk', 'milk', '.milk-stream', 'milk-stream'],
    ]) {
      const animal = await select(type);
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      const collect = page.locator('#farm-quick-care [data-collect]');
      for (const el of [collect, animal.locator('.livestock-ready'), page.locator('#production-slot')]) {
        assert.equal(await el.locator('.farm-product').count(), 1);
        assert.doesNotMatch(await el.innerHTML(), /普通|稀有|顶级|data-grade|data-quality/);
      }
      const uid = await animal.getAttribute('data-animal');
      const grade = await page.evaluate(uid => __abc.Store.farm().business.production[uid].qualities[0], uid);
      const gradeName = await page.evaluate(q => __abc.FarmEconomy.QUALITY[q], grade);
      assert.ok(gradeName);
      await page.locator('#production-slot').screenshot({ path: 'test-results/livestock-ready-' + action + '.png' });
      await collect.click();
      const scene = page.locator('[data-collect-action="' + action + '"]');
      await scene.waitFor();
      assert.ok((await scene.locator('.livestock-result').textContent()).includes(gradeName));
      assert.equal(await scene.locator('.farm-product').getAttribute('data-quality'), grade);
      assert.equal(await page.locator('[data-pickup="' + item + '"]').getAttribute('data-grade'), grade);
      assert.equal(await scene.locator(prop).evaluate(el => getComputedStyle(el).animationName), animation);
      assert.equal(await page.evaluate(item => __abc.FarmEconomy.stock(__abc.Store.farm(), item), item), 0);
      assert.equal(await page.evaluate(item => __abc.FarmEconomy.groundStock(__abc.Store.farm())[item], item), 1);
      // Show the exact pose mid-action for visual verification.
      await scene.evaluate(el => el.getAnimations({ subtree: true }).forEach(a => { a.pause(); a.currentTime = 700; }));
      await scene.screenshot({ path: 'test-results/livestock-' + action + '.png' });
      await page.locator('#livestock-done').click();
      await page.emulateMedia({ reducedMotion: 'reduce' });
      assert.equal(await page.locator('#production-slot [data-collect]').isDisabled(), true);
      assert.match(await page.locator('#production-slot').innerText(), /当天喂食、喂水/);
      assert.equal(await collect.count(), 0, 'ready quick action disappears after taking one item');
      await page.locator('#farm-map-world [data-pickup="' + item + '"]').click();
      assert.equal(await page.locator('.toast .product-notice').last().getAttribute('data-grade'), grade);
      assert.equal(await page.evaluate(item => __abc.FarmEconomy.stock(__abc.Store.farm(), item), item), 1);
    }
    assert.equal(await sheep.locator('.farm-creature').getAttribute('data-fleece'), 'short');
    assert.equal(await sheep.locator('.sheep-fleece').isVisible(), false);
    await page.evaluate(() => __abc.Store.farm(f => {
      f.business.products.egg = 4;
      f.business.grades.egg = { rare: 2, top: 1 };
      f.business.products.honey = 1;
      f.business.grades.honey = { rare: 1, top: 0 };
    }));
    await page.locator('[data-panel="inventory"]').click();
    const milk = page.locator('[data-sell-stock="milk"]');
    assert.equal(await milk.isEnabled(), true);
    assert.equal(await page.locator('[data-sell-stock="wool"]').isEnabled(), true);
    assert.match(await milk.locator('xpath=..').innerText(), /12 金币／份/);
    const egg = page.locator('[data-sell-stock="egg"]');
    assert.match(await egg.getAttribute('aria-label'), /获得 18 金币/);
    assert.match(await egg.locator('xpath=..').innerText(), /4.5 金币／份/);
    assert.equal(await page.locator('.inventory-grid').evaluate(el => el.scrollWidth > el.clientWidth), false);
    const balance = () => page.evaluate(() => __abc.Store.farm().coins);
    const beforeEggs = await balance();
    await egg.click();
    assert.equal(await balance(), beforeEggs + 18);
    assert.match(await page.locator('.toast').last().innerText(), /18/);
    const beforeSales = await balance();
    await milk.click();
    assert.equal(await balance(), beforeSales + 12);
    assert.equal(await milk.isDisabled(), true);
    await page.locator('#business-close').click();
    await select('cow');
    const sell = page.locator('#care-sell');
    assert.match(await sell.getAttribute('aria-label'), /45 金币/);
    page.once('dialog', d => d.dismiss());
    await sell.click();
    assert.equal(await page.locator('[data-species="cow"]').count(), 1);
    assert.equal(await balance(), beforeSales + 12);
    page.once('dialog', d => d.accept());
    await sell.click();
    await page.locator('[data-species="cow"]').waitFor({ state: 'detached' });
    assert.equal(await balance(), beforeSales + 12 + 45);
    await page.locator('#care-shop').click();
    await page.locator('#shop-sell summary').click();
    assert.match(await page.locator('[data-sell="honey"]').innerText(), /7.5 金币／份/);
    assert.match(await page.locator('[data-sell="honey"]').getAttribute('aria-label'), /获得 8 金币/);
    assert.match(await page.locator('[data-sell="wool"]').getAttribute('aria-label'), /获得 16 金币/);
    await page.locator('[data-sell="wool"]').click();
    assert.equal(await balance(), beforeSales + 12 + 45 + 16);
    assert.match(await page.locator('.toast').last().innerText(), /16/);
    assert.equal(await page.evaluate(() => __abc.Store.farm().business.products.wool), 0);
    assert.deepEqual(errors, []);
    console.log('PASS: five-day growth, daily production, milking and shearing at 320px, direct sale and cancellation, and product sales in warehouse and shop.');
  } finally {
    await browser.close();
    server.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
