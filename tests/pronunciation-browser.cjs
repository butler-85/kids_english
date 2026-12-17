const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { createServer, completeAlbum } = require('./preview.cjs');

(async () => {
  const dataURL = vm.runInNewContext(fs.readFileSync('js/word-recordings.js', 'utf8') + '\nWORD_RECORDINGS.cat');
  const wav = fs.readFileSync('sounds/words-en-us/cat.wav');
  assert.deepEqual(Buffer.from(dataURL.split(',')[1], 'base64'), wav, 'offline copy matches the attributed source asset');
  assert.equal(wav.toString('ascii', 0, 4), 'RIFF');
  const server = createServer(); await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  try {
    const context = await browser.newContext({ serviceWorkers: 'block' });
    await context.addInitScript(() => {
      let timer;
      window.__spoken = []; window.__clips = [];
      const originalStart = AudioBufferSourceNode.prototype.start;
      const originalStop = AudioBufferSourceNode.prototype.stop;
      const entries = new WeakMap();
      AudioBufferSourceNode.prototype.start = function(...args) {
        const clip = { duration: this.buffer.duration, rate: this.playbackRate.value, detune: this.detune.value, ended: false, stopped: false, start: performance.now() };
        entries.set(this, clip); __clips.push(clip);
        this.addEventListener('ended', () => { clip.ended = true; clip.end = performance.now(); });
        return originalStart.apply(this, args);
      };
      AudioBufferSourceNode.prototype.stop = function(...args) { if (entries.has(this)) entries.get(this).stopped = true; return originalStop.apply(this, args); };
      Object.defineProperty(window, 'speechSynthesis', { value: {
        speaking: false, pending: false, paused: false, getVoices: () => [], addEventListener() {}, resume() {},
        cancel() { clearTimeout(timer); this.speaking = false; },
        speak(u) { __spoken.push(u.text); this.speaking = true; u.onstart?.(); timer = setTimeout(() => { this.speaking = false; u.onend?.(); }, 35); },
      } });
    });
    const page = await context.newPage(), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto('http://127.0.0.1:' + server.address().port);
    await page.waitForFunction(() => window.__abc?.Profiles.mode === 'local');
    await completeAlbum(page);
    await page.locator('.word-home-entry').click();
    await page.evaluate(() => __abc.Store.farm(f => {
      for (const w of __abc.WordPractice.WORDS) if (w.word !== 'cat') __abc.WordPractice.recordWord(f, w.word, 'spell', 0, true);
    }));
    await page.locator('[data-word-mode="spell"]').click();
    const waitForClips = n => page.waitForFunction(n => __clips.length === n && __clips[n-1].ended, n);
    await waitForClips(2);
    assert.equal(await page.evaluate(() => __abc.WordPractice.state().target), 'cat');
    const first = await page.evaluate(() => __clips[0]);
    assert.ok(first.duration > .5 && first.duration < .55);
    assert.equal(first.rate, 1); assert.equal(first.detune, 0);
    assert.ok(await page.evaluate(() => __clips[1].start - __clips[0].end >= 400), 'leave a short gap between the two readings');
    const replay = page.locator('#word-practice-body [data-word-action="listen"]');
    await replay.click(); await waitForClips(4);
    await replay.click(); await page.waitForFunction(() => __clips.length === 5);
    await replay.click(); await page.waitForFunction(() => __clips.length === 6);
    assert.equal(await page.evaluate(() => __clips[4].stopped), true);
    await page.locator('[data-word-action="help"]').click();
    await waitForClips(7);
    assert.equal(await page.locator('[data-word-letter]:enabled').count(), 0);
    await page.locator('[data-word-action="try"]').click();
    await waitForClips(9);
    for (const letter of 'CAT') await page.locator('[data-word-letter="' + letter + '"]').click();
    await page.waitForFunction(() => __abc.WordPractice.state().index === 1);
    assert.equal(await page.evaluate(() => __clips.length), 10, 'the prompt and replay read twice, while the hint and success feedback read once');
    await page.waitForFunction(() => __spoken.filter(t => t === __abc.WordPractice.state().target).length >= 2);
    const spoken = await page.evaluate(() => __spoken);
    const target = await page.evaluate(() => __abc.WordPractice.state().target);
    assert.deepEqual(spoken.slice(-2), [target, target], 'the next TTS prompt also reads twice');
    assert.equal(spoken.some(t => /^cat[.!?]*$/i.test(t)), false, 'system TTS never pronounces the recorded word');
    assert.deepEqual(spoken.filter(t => /^[CAT]$/.test(t)), ['C', 'A', 'T']);

    // Leave in the gap after the first reading. The second must not leak into the menu.
    const menu = page.locator('#word-practice-body [data-word-action="menu"]');
    await replay.click();
    await page.waitForFunction(word => __spoken.filter(t => t === word).length === 3, target);
    await menu.click();
    await page.waitForTimeout(650);
    assert.equal(await page.evaluate(word => __spoken.filter(t => t === word).length, target), 3);
    for (const mode of ['listen', 'picture']) {
      await page.evaluate(mode => {
        __spoken.length = 0;
        __abc.Store.farm(f => {
          for (const w of __abc.WordPractice.WORDS) if (w.word !== 'dog') __abc.WordPractice.recordWord(f, w.word, mode, 0, true);
        });
      }, mode);
      await page.locator('[data-word-mode="' + mode + '"]').click();
      await page.waitForFunction(() => __spoken.includes('dog'));
      await page.waitForTimeout(650);
      assert.equal(await page.evaluate(() => __spoken.filter(t => t === 'dog').length), 1, mode + ' only reads once');
      await menu.click();
    }

    // The queue uses the recording offline and follows the usual mute and route lifecycle.
    await context.setOffline(true);
    await page.evaluate(() => { window.clipDone = 0; __clips.length = 0; __abc.Sound.speak('CAT!', { onDone: () => clipDone++ }); });
    await page.waitForFunction(() => clipDone === 1);
    assert.equal(await page.evaluate(() => __clips.length), 1);
    await page.evaluate(() => __abc.Sound.speak('cat', { onDone: () => clipDone++ }));
    await page.waitForFunction(() => __clips.length === 2);
    await page.locator('#btn-mute').click();
    await page.waitForFunction(() => clipDone === 2);
    assert.equal(await page.evaluate(() => __clips[1].stopped), true);
    await page.locator('#btn-mute').click();
    await page.evaluate(() => __abc.Sound.speak('cat', { onDone: () => clipDone++ }));
    await page.waitForFunction(() => __clips.length === 3);
    await page.locator('#btn-home').click();
    await page.waitForTimeout(700);
    assert.equal(await page.evaluate(() => __clips[2].stopped), true);
    assert.equal(await page.evaluate(() => clipDone), 2);
    await context.setOffline(false);

    // Direct HTML access cannot fetch a JSON sound manifest, so the embedded asset must suffice.
    const file = await context.newPage(); file.on('pageerror', e => errors.push(e.message));
    await file.goto(pathToFileURL(path.resolve('index.html')).href);
    await file.waitForFunction(() => window.__abc?.Profiles.mode === 'local');
    await completeAlbum(file);
    await file.locator('.word-home-entry').click();
    await file.evaluate(() => __abc.Sound.speak('cat'));
    await file.waitForFunction(() => __clips.length === 1 && __clips[0].ended);
    assert.equal(await file.evaluate(() => __spoken.includes('cat')), false);
    assert.deepEqual(errors, []);
    console.log('PASS: dictation and replay read twice (WAV & TTS), other modes read once, hints/feedback, ordered letters, offline/file playback, cancellation and mute.');
  } finally { await browser.close(); server.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
