const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { createServer } = require('./preview.cjs');

(async () => {
  const server = createServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 320, height: 640 }, serviceWorkers: 'block', reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    const screen = () => page.evaluate(() => document.body.dataset.screen);
    const tile = name => page.locator('.tile[data-target="' + name + '"]');
    const notice = page.locator('.album-lock-notice');
    const words = page.locator('.word-home-entry');
    const home = () => page.locator('#btn-home').click();
    const checkHome = async n => {
      assert.equal(await screen(), 'home');
      assert.equal(await words.isVisible(), true);
      assert.equal(await words.locator('.word-home-reward').isVisible(), n === 26);
      assert.equal(await words.locator('.word-home-lock').isVisible(), n !== 26);
      if (n !== 26) assert.equal(await words.locator('.word-home-lock').textContent(), '🔒 贴纸 ' + n + '/26');
      assert.equal(await page.locator('.tile.locked').count(), n === 26 ? 0 : 2);
      for (const target of ['farm', 'zoo']) {
        assert.equal(await tile(target).isVisible(), true);
        const badge = tile(target).locator('.tile-lock');
        assert.equal(await badge.isVisible(), n !== 26);
        if (n !== 26) assert.equal(await badge.textContent(), '🔒 贴纸 ' + n + '/26');
      }
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    };
    const edit = async (index, selector) => {
      await page.locator('#btn-parent').click();
      await page.locator('.pm-st').nth(index).click();
      const button = page.locator('.pm-stickers').nth(index).locator(selector);
      await button.click();
      await page.waitForFunction(() => !document.querySelector('.pm-chip:disabled'));
      await page.locator('#btn-close-parent').click();
    };
    fs.mkdirSync('test-results', { recursive: true });
    await page.goto('http://127.0.0.1:' + server.address().port);
    await page.waitForFunction(() => window.__abc?.Profiles.mode === 'local');
    await page.evaluate(() => document.fonts.ready);
    await checkHome(0);
    await page.screenshot({ path: 'test-results/unlock-home-mobile.png', fullPage: true });
    await words.click();
    await checkHome(0);
    assert.match(await notice.innerText(), /还差 26 张.*单词探险/);
    await page.evaluate(() => {
      __abc.App.show('words');
      __abc.WordPractice.start('spell');
    });
    assert.equal(await page.evaluate(() => __abc.WordPractice.state()), null);
    assert.equal(await page.locator('[data-word-mode]').count(), 0);
    for (const name of ['farm', 'zoo']) {
      await tile(name).scrollIntoViewIfNeeded();
      const scroll = await page.evaluate(() => scrollY);
      await tile(name).click();
      await checkHome(0);
      assert.equal(await page.evaluate(() => scrollY), scroll);
      assert.equal(await notice.count(), 1);
      assert.match(await notice.innerText(), /集齐全部 26 张字母贴纸后解锁/);
      assert.match(await notice.innerText(), /还差 26 张/);
      const box = await notice.boundingBox();
      assert.ok(box.x >= 0 && box.x + box.width <= 320);
      assert.equal(await page.evaluate(() => __abc.Store.farm().business), undefined);
    }
    await page.evaluate(() => __abc.Pets.openShop());
    await checkHome(0);
    assert.equal(await notice.count(), 1);
    await tile('stickers').click();
    assert.equal(await screen(), 'stickers');
    assert.equal(await notice.count(), 0);
    assert.equal(await page.locator('.st-card.off').count(), 26);
    await page.locator('#sticker-goal button').click();
    assert.equal(await screen(), 'find');
    await home();
    await edit(0, '[data-act="all"]');
    await checkHome(26);
    await words.click();
    assert.equal(await screen(), 'words');
    assert.equal(await page.locator('[data-word-mode]').count(), 3);
    await home();
    await tile('farm').click();
    assert.equal(await screen(), 'farm');
    await page.locator('#care-shop').click();
    assert.equal(await screen(), 'shop');
    await home();
    await page.evaluate(() => __abc.Store.farm(f => { f.coins = 811; f.zoo = { elephant: true }; }));
    const farm = () => page.evaluate(() => __abc.Store.farm());
    const before = await farm();
    await edit(0, '[data-l="Z"]');
    await checkHome(25);
    await words.press('Enter');
    await checkHome(25);
    assert.match(await notice.innerText(), /还差 1 张.*单词探险/);
    assert.ok(await words.locator('strong, small').evaluateAll(labels => labels.every(label => {
      const range = document.createRange();
      range.selectNodeContents(label);
      return range.getClientRects().length === 1;
    })), 'keep the locked title and subtitle on one line each at 320px');
    await page.screenshot({ path: 'test-results/unlock-words-mobile.png', animations: 'disabled' });
    await page.reload();
    await page.waitForFunction(() => window.__abc?.Profiles.mode === 'local');
    await checkHome(25);
    await tile('zoo').click();
    await checkHome(25);
    assert.match(await notice.innerText(), /还差 1 张/);
    await page.screenshot({ path: 'test-results/unlock-notice-mobile.png', animations: 'disabled' });
    await tile('stickers').click();
    assert.equal(await screen(), 'stickers');
    assert.equal(await page.locator('.st-card.off .st-pair').innerText(), 'Z z');
    assert.match(await page.locator('#sticker-goal').textContent(), /再集 1 张/);
    assert.equal(await page.locator('#sticker-goal strong').innerText(), '还差 Z');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await page.screenshot({ path: 'test-results/unlock-album-mobile.png', fullPage: true });
    await home();
    await edit(0, '[data-l="Z"]');
    await checkHome(26);
    assert.deepEqual(await farm(), before);
    await page.evaluate(() => __abc.Store.markWrong('Z'));
    await tile('zoo').click();
    assert.equal(await screen(), 'zoo', 'a wrong answer never revokes an earned sticker');

    // Two in-memory API profiles, including a pre-upgrade save with an extra non-letter key.
    const children = [{ id: 'aaaaaa', name: 'A', avatar: '🐻' }, { id: 'bbbbbb', name: 'B', avatar: '🐱' }];
    const letters = Object.fromEntries([...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(L => [L, { correct: 6, wrong: 0 }]));
    const docs = {
      aaaaaa: { stars: 999, letters: { ...letters, Z: { correct: 4 }, extra: { correct: 50 } }, farm: before },
      bbbbbb: { stars: 0, letters },
    };
    await page.route('**/api/profiles**', route => {
      const request = route.request();
      const id = new URL(request.url()).pathname.split('/')[3];
      if (request.method() === 'PUT') docs[id] = request.postDataJSON();
      return route.fulfill({ json: id ? docs[id] : children });
    });
    await page.setViewportSize({ width: 1080, height: 900 });
    await page.reload();
    const select = i => page.locator('.gp-card:not(.gp-add)').nth(i).click();
    await select(0);
    await page.locator('.word-home-entry').waitFor();
    await checkHome(25);
    assert.equal(await page.evaluate(() => __abc.Store.unlockedCount()), 26);
    await page.screenshot({ path: 'test-results/unlock-home.png', fullPage: true });
    await words.click();
    assert.equal(await screen(), 'home');
    await page.screenshot({ path: 'test-results/unlock-words.png', animations: 'disabled' });
    await tile('farm').press('Enter');
    await checkHome(25);
    assert.match(await notice.innerText(), /还差 1 张/);
    await page.screenshot({ path: 'test-results/unlock-notice.png', animations: 'disabled' });
    await notice.waitFor({ state: 'detached', timeout: 6000 });
    await checkHome(25);
    await page.locator('#btn-switch').click();
    await select(1);
    await page.locator('.word-home-entry').waitFor();
    await checkHome(26);
    await edit(0, '[data-l="Z"]');
    await checkHome(26);
    assert.equal(docs.aaaaaa.letters.Z.correct, 5);
    await page.locator('#btn-switch').click();
    await select(0);
    await page.locator('.word-home-entry').waitFor();
    await checkHome(26);
    assert.deepEqual(await farm(), before);
    await edit(0, '[data-l="A"]');
    await checkHome(25);
    assert.deepEqual(docs.aaaaaa.farm, before);
    assert.deepEqual(errors, []);
    console.log('PASS: locked taps and keyboard keep home visible, progress notice, farm/shop/zoo access, guest and cloud saves, parent edits, switching children, small screens and existing holdings.');
  } finally { await browser.close(); server.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
