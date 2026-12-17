const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { createServer, completeAlbum } = require('./preview.cjs');

(async () => {
  const server = createServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  try {
    const context = await browser.newContext({ viewport: { width: 1200, height: 900 }, serviceWorkers: 'block' });
    await context.addInitScript(() => {
      let active;
      window.__spoken = [];
      Object.defineProperty(window, 'speechSynthesis', { value: {
        speaking: false, pending: false, paused: false, getVoices: () => [], addEventListener() {}, resume() {},
        cancel() { clearTimeout(active); this.speaking = false; },
        speak(u) { __spoken.push(u.text); this.speaking = true; u.onstart?.(); active = setTimeout(() => { this.speaking = false; u.onend?.(); }, 35); },
      } });
    });
    const page = await context.newPage(), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.clock.setFixedTime(new Date(2026, 10, 30, 12));
    await page.goto('http://127.0.0.1:' + server.address().port);
    await page.waitForFunction(() => window.__abc?.Profiles.mode === 'local');
    fs.mkdirSync('test-results', { recursive: true });
    const state = () => page.evaluate(() => __abc.WordPractice.state());
    const coins = () => page.evaluate(() => __abc.Store.farm().coins);
    const action = name => page.locator('#word-practice-body [data-word-action="' + name + '"]');
    const menu = () => page.evaluate(() => __abc.App.show('words'));
    async function start(mode) { await menu(); await page.locator('[data-word-mode="' + mode + '"]').click(); }
    async function fill(word) {
      for (const letter of word.toUpperCase()) await page.locator('[data-word-letter="' + letter + '"]').click();
    }
    async function answer() {
      const s = await state();
      if (s.mode === 'listen') await page.locator('[data-word-choice="' + s.target + '"]').click();
      else await fill(s.target);
      if (s.index < 5) await page.waitForFunction(index => __abc.WordPractice.state()?.index === index && !__abc.WordPractice.state().busy, s.index + 1);
      else await page.locator('.word-win').waitFor();
    }
    async function finishRound() { for (let i = (await state()).index; i < 6; i++) await answer(); }

    await completeAlbum(page);
    await page.locator('.word-home-entry').click();
    assert.equal(await page.locator('[data-word-mode]').count(), 3);
    assert.equal(await coins(), 20);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: 'test-results/word-menu.png', fullPage: true, animations: 'disabled' });
    await page.locator('[data-word-mode="listen"]').click();
    assert.equal(await page.locator('[data-word-choice]').count(), 4);
    const target = (await state()).target;
    const wrong = page.locator('[data-word-choice]:not([data-word-choice="' + target + '"])').first();
    const bonus = () => page.locator('.word-round-bonus').getAttribute('aria-label');
    await wrong.click();
    assert.match(await bonus(), /100/);
    await wrong.click();
    assert.match(await bonus(), /99/);
    assert.equal(await coins(), 20);
    assert.equal(await page.locator('.word-gentle-hint').count(), 1);
    await page.screenshot({ path: 'test-results/word-listen.png', fullPage: true });
    await finishRound();
    assert.equal(await coins(), 119, 'the automatic picture hint costs one reward coin');
    await page.screenshot({ path: 'test-results/word-reward.png', fullPage: true });
    await page.reload(); await page.waitForFunction(() => window.__abc?.Profiles.mode === 'local');
    assert.equal(await coins(), 119);
    await menu(); assert.equal(await page.locator('.word-chest-stop.done').count(), 1);

    await start('listen');
    assert.equal(await page.locator('.word-round-bonus').innerText(), '仅练习');
    await finishRound();
    assert.equal(await coins(), 119);
    await page.locator('.word-win [data-word-action="menu"]').click();
    assert.equal(await page.locator('.word-chest-stop.done').count(), 1);

    // Prefer EGG to cover repeat letters; this remains an ordinary unanswered short word.
    await page.evaluate(() => __abc.Store.farm(f => {
      for (const w of __abc.WordPractice.WORDS) if (w.word !== 'egg') __abc.WordPractice.recordWord(f, w.word, 'picture', 0, true);
    }));
    await start('picture');
    assert.equal((await state()).target, 'egg');
    assert.equal(await page.locator('.word-answer').innerText(), '');
    assert.equal(await page.locator('.word-study').isVisible(), false);
    await action('help').click();
    assert.match(await bonus(), /99/);
    assert.equal(await page.locator('.word-study strong').innerText(), 'EGG');
    assert.equal(await page.locator('[data-word-letter]:enabled').count(), 0);
    await action('try').click();
    assert.equal(await page.locator('.word-study').isVisible(), false);
    assert.equal((await state()).answer, '');
    assert.equal(await action('check').count(), 0);
    await fill('gg');
    assert.equal((await state()).answer, 'GG');
    assert.equal(await page.locator('.word-answer.incorrect').count(), 0, 'even an incorrect prefix is ungraded');
    await fill('g');
    assert.match(await bonus(), /98/);
    assert.equal(await coins(), 119);
    assert.equal(await page.locator('.word-answer.incorrect').count(), 1);
    assert.equal((await state()).hint, true, 'the first complete incorrect spelling opens the answer card');
    assert.equal(await page.locator('.word-study strong').innerText(), 'EGG');
    assert.match(await page.locator('#word-feedback').innerText(), /拼错/);
    assert.equal(await page.locator('[data-word-letter]:enabled').count(), 0);
    await page.locator('.word-study').waitFor({ state: 'hidden' });
    assert.equal((await state()).answer, '');
    assert.equal(await page.locator('.word-slot:empty').count(), 3);
    await fill('eg'); await action('erase').click();
    assert.equal((await state()).answer, 'E');
    await action('erase').click();
    await page.screenshot({ path: 'test-results/word-picture.png', fullPage: true });
    await finishRound();
    assert.equal(await coins(), 217);
    assert.equal(await page.evaluate(() => __abc.Store.farm().wordPractice.words.egg.picture.independent), 0);
    assert.equal(await page.evaluate(() => __abc.Store.farm().wordPractice.words.egg.picture.wrong), 1);

    await page.evaluate(() => {
      window.__dictations = [];
      const speak = __abc.Sound.speakSeq;
      __abc.Sound.speakSeq = (lines, gap, opts, done) => {
        if (opts?.once) __dictations.push({ lines, gap });
        return speak(lines, gap, opts, done);
      };
    });
    await start('spell');
    assert.equal(await page.locator('[data-word-letter]').count(), 26);
    assert.equal(await page.locator('.word-prompt .word-picture').count(), 0, 'dictation has no picture clue');
    const dictation = (await state()).target;
    const other = dictation.endsWith('z') ? 'x' : 'z';
    await fill(dictation.slice(0,-1) + other);
    assert.equal(await page.locator('.word-answer.incorrect').count(), 1);
    assert.equal(await page.locator('.word-study strong').innerText(), dictation.toUpperCase());
    await page.locator('.word-study').waitFor({ state: 'hidden' });
    assert.equal((await state()).answer, '');
    await fill(dictation);
    await page.waitForFunction(() => __abc.WordPractice.state()?.index === 1);
    assert.equal(await page.evaluate(w => __abc.Store.farm().wordPractice.words[w].spell.wrong, dictation), 1);
    await page.screenshot({ path: 'test-results/word-spell.png', fullPage: true });
    await finishRound();
    assert.equal(await coins(), 416);
    assert.equal(await page.evaluate(() => __abc.Store.stars), 0, 'word learning does not change letter progression');
    assert.equal(await page.evaluate(() => __abc.Store.masteredCount()), 26);
    const words = await page.locator('.word-win .word-learned-list span').allTextContents();
    assert.equal(words.length, 6);
    assert.deepEqual(await page.evaluate(() => __dictations), words.map(word => ({ lines: [word, word], gap: 450 })));
    await page.locator('.word-win [data-word-action="zoo"]').click();
    await page.locator('[data-zoo-action="admit"]').click();
    await page.locator('[data-zoo-action="confirm"]').click();
    assert.equal(await coins(), 56, 'daily practice can fund the first elephant admission');
    assert.equal(await page.evaluate(() => __abc.Store.farm().zoo.elephant), true);
    await page.locator('[data-zoo-action="words"]').click();
    assert.equal(await page.locator('.word-chest-stop.done').count(), 3);
    await page.locator('[data-word-mode="listen"]').click(); await finishRound();
    assert.equal(await coins(), 56, 'fourth complete round remains playable but does not overpay');
    await page.locator('.word-win [data-word-action="zoo"]').click();
    assert.equal(await page.locator('.zoo-stage').isVisible(), true);
    await page.reload(); await page.waitForFunction(() => window.__abc?.Profiles.mode === 'local');
    assert.equal(await coins(), 56);

    // New day, interrupted rounds and mute/route changes must not complete or pay stale work.
    await menu();
    await page.clock.setFixedTime(new Date(2026, 11, 1, 12));
    await page.waitForFunction(() => document.querySelectorAll('.word-chest-stop.done').length === 0);
    await start('listen'); await answer();
    await page.evaluate(() => { __abc.App.show('home'); __spoken.length = 0; });
    await page.waitForTimeout(1100);
    assert.deepEqual(await page.evaluate(() => __spoken), []);
    assert.equal(await coins(), 56);
    await page.locator('.word-home-entry').click();
    await page.locator('[data-word-mode="listen"]').click();
    assert.equal((await state()).index, 0);
    const nextTarget = (await state()).target;
    await page.locator('[data-word-choice="' + nextTarget + '"]').click();
    await page.locator('#btn-mute').click();
    await page.waitForFunction(() => __abc.WordPractice.state()?.index === 1 && !__abc.WordPractice.state().busy);
    assert.equal(await page.evaluate(() => __abc.Sound.muted), true, 'automatic questions preserve mute');
    await action('listen').click();
    assert.equal(await page.evaluate(() => __abc.Sound.muted), false, 'explicit listening recovers audio');
    await page.locator('[data-word-choice="' + (await state()).target + '"]').click();
    await page.evaluate(() => {
      __abc.Store.bind('word-second', { letters: {} }, false);
      __abc.App.show('home');
      __abc.App.show('words');
    });
    await page.waitForTimeout(1100);
    assert.equal(await coins(), 20);
    assert.equal(await state(), null, 'an old profile’s pending answer cannot advance the new child’s game');
    assert.equal(await page.evaluate(() => document.body.dataset.screen), 'home');
    assert.equal(await page.locator('.word-home-lock').isVisible(), true);
    assert.equal(await page.evaluate(() => __abc.Store.farm().wordPractice), undefined);
    await page.evaluate(() => __abc.App.show('farm'));
    assert.equal(await page.evaluate(() => document.body.dataset.screen), 'home');
    assert.match(await page.locator('.album-lock-notice').innerText(), /还差 26 张/);
    await completeAlbum(page);
    await page.evaluate(() => __abc.App.show('farm'));
    await page.locator('#farm-learn').click();
    assert.equal(await page.locator('[data-word-mode]').count(), 3);
    assert.equal(await page.locator('.word-chest-stop.done').count(), 0);

    // Prefer a six-letter word after independent practice, and check narrow touch geometry.
    await page.evaluate(() => __abc.Store.farm(f => {
      for (const mode of ['picture', 'spell']) for (const w of __abc.WordPractice.WORDS) {
        if (w.word !== 'banana') __abc.WordPractice.recordWord(f, w.word, mode, 0, false);
      }
    }));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const [width, height] of [[320, 568], [390, 844], [820, 1180]]) {
      await page.setViewportSize({ width, height });
      for (const mode of ['menu', 'listen', 'picture', 'spell']) {
        if (mode === 'menu') await menu(); else await start(mode);
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: 'test-results/word-' + mode + '-' + width + '.png', fullPage: true, animations: 'disabled' });
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, mode + ' overflow at ' + width);
        const boxes = await page.locator('[data-word-letter], [data-word-choice], [data-word-mode]').evaluateAll(els => els.filter(el => el.getClientRects().length).map(el => { const r = el.getBoundingClientRect(); return { x: r.x, right: r.right, width: r.width, height: r.height }; }));
        assert.ok(boxes.every(r => r.x >= 0 && r.right <= width && r.width >= 44 && r.height >= 44), mode + ' tap targets at ' + width);
        if (mode === 'picture' || mode === 'spell') assert.equal((await state()).target, 'banana');
      }
    }
    assert.deepEqual(errors, []);
    console.log('PASS: three complete word modes, hints, repeat letters, 100/100/200 rewards, daily cap, reload/day/profile isolation, elephant admission, audio lifecycle and 320/390/820 layouts.');
  } finally { await browser.close(); server.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
