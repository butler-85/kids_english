const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const context = vm.createContext({ ABC: { helpers: { shuffle: a => a.reverse() } }, Store: { albumComplete: () => true } });
vm.runInContext(fs.readFileSync(require.resolve('../js/games/wordPractice.js'), 'utf8'), context);
const W = vm.runInContext('WordPractice', context);
const now = new Date(2026, 10, 30, 23, 59).getTime();
const round = (id, mode = 'listen', solved = 6) => ({ id, mode, solved });

test('locking an album blocks new rewards without clearing the wallet or the daily claims', () => {
  const f = { coins: 50 };
  W.claimRound(f, round('first'), now);
  const saved = JSON.stringify(f);
  context.Store.albumComplete = () => false;
  try {
    assert.equal(W.rewardStatus(f, now).next, 0);
    for (const mode of Object.keys(W.MODES)) assert.equal(W.claimRound(f, round(mode, mode), now).coins, 0);
    assert.equal(JSON.stringify(f), saved);
  } finally { context.Store.albumComplete = () => true; }
  assert.equal(W.claimRound(f, round('repeat'), now).coins, 0);
  assert.equal(W.claimRound(f, round('second', 'spell'), now).coins, 100);
  assert.equal(f.coins, 250);
});

test('six completed questions unlock a shared 100/100/200 daily reward, exactly once', () => {
  const f = { coins: 20, animals: ['existing'], care: { existing: { growth: 2 } } };
  const snapshot = JSON.stringify(f);
  assert.equal(W.rewardStatus(f, now).next, 100);
  assert.equal(JSON.stringify(f), snapshot, 'reading rewards does not create progress');
  assert.equal(W.claimRound(f, round('partial', 'listen', 5), now).coins, 0);
  assert.equal(W.claimRound(f, round('unknown', 'unknown'), now).coins, 0);
  assert.equal(W.claimRound(f, round('first'), now).coins, 100);
  assert.equal(W.claimRound(f, round('first'), now).coins, 0);
  assert.equal(W.claimRound(f, round('repeat'), now).coins, 0);
  assert.equal(W.rewardStatus(f, now).completed, 1);
  assert.equal(W.claimRound(f, round('second', 'picture'), now).coins, 100);
  assert.equal(W.claimRound(f, round('third', 'spell'), now).coins, 200);
  assert.equal(W.claimRound(f, round('fourth'), now).coins, 0);
  assert.equal(f.coins, 420);
  assert.equal(W.rewardStatus(f, now).earned, 400);
  assert.deepEqual(f.animals, ['existing']);
  assert.equal(f.care.existing.growth, 2);
});

test('rewards survive reload, reset on the local next day and remain isolated per child', () => {
  let f = { coins: 20 };
  for (const [id, mode] of [['a', 'listen'], ['b', 'picture'], ['c', 'spell']]) W.claimRound(f, round(id, mode), now);
  f = JSON.parse(JSON.stringify(f));
  assert.equal(W.claimRound(f, round('reload'), now).coins, 0);
  assert.equal(W.claimRound(f, round('rollback'), now - 86400000).coins, 0);
  const tomorrow = now + 120000;
  assert.equal(W.rewardStatus(f, tomorrow).next, 100);
  assert.equal(W.claimRound(f, round('c'), tomorrow).coins, 0, 'yesterday’s last round cannot be replayed');
  assert.equal(W.claimRound(f, round('new'), tomorrow).coins, 100);
  assert.equal(f.coins, 520);
  assert.equal(W.rewardStatus(f, tomorrow).completed, 1);
  const other = { coins: 20 };
  assert.equal(W.rewardStatus(other, tomorrow).completed, 0);
  assert.equal(W.claimRound(other, round('new'), tomorrow).coins, 100);
  assert.equal(other.coins, 120);
});

test('penalties only reduce the current chest, and zero still uses the mode for today', () => {
  const f = { coins: 70 };
  const empty = W.claimRound(f, { ...round('a', 'spell'), deductions: 101 }, now);
  assert.equal(empty.coins, 0);
  assert.equal(empty.opened, true);
  assert.equal(f.coins, 70);
  assert.equal(W.claimRound(f, round('b', 'spell'), now).coins, 0);
  assert.equal(W.claimRound(f, { ...round('c'), deductions: 7 }, now).coins, 93);
  assert.equal(W.claimRound(f, { ...round('d', 'picture'), deductions: 1 }, now).coins, 199);
  assert.equal(f.coins, 362);
  assert.equal(W.rewardStatus(f, now).earned, 292);
});

test('hints and mistakes still teach words but do not count as independent mastery', () => {
  const f = { coins: 20 };
  W.recordWord(f, 'egg', 'picture', 0, true);
  W.recordWord(f, 'egg', 'picture', 2, false);
  W.recordWord(f, 'egg', 'picture', 0, false);
  const stats = f.wordPractice.words.egg.picture;
  assert.equal(stats.solved, 3);
  assert.equal(stats.independent, 1);
  assert.equal(stats.wrong, 2);
  assert.equal(f.wordPractice.words.egg.spell, undefined);
  assert.equal(f.coins, 20, 'individual questions do not pay out a full round');
});

test('each mode uses unique words, spelling grows from short words after eight independent answers', () => {
  const f = { coins: 20 };
  for (const mode of ['listen', 'picture', 'spell']) {
    const selected = W.chooseWords(f, mode);
    assert.equal(selected.length, 6);
    assert.equal(new Set(selected.map(w => w.word)).size, 6);
    if (mode !== 'listen') assert.ok(selected.every(w => w.word.length <= 4));
  }
  for (let i = 0; i < 8; i++) W.recordWord(f, 'cat', 'picture', 0, false);
  for (const w of W.WORDS) if (w.word.length <= 4) W.recordWord(f, w.word, 'picture', 0, true);
  assert.ok(W.chooseWords(f, 'picture').some(w => w.word.length > 4));
  assert.ok(W.chooseWords(f, 'spell').every(w => w.word.length <= 4), 'listening and picture success do not unlock harder dictation');
  for (const w of W.WORDS) {
    assert.match(w.word, /^[a-z]{3,6}$/);
    assert.ok(W.WORDS.filter(other => other.group === w.group).length >= 4, 'four unambiguous options in each category');
  }
});
