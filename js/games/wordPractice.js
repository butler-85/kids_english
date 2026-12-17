/* Word learning follows letter learning; its daily bonus shares the farm wallet. */
const WordPractice = (() => {
  const MODES = {
    listen: { title: '听词找图', cue: '🔊 → 🖼️', icon: '👂', guide: '听一个单词，找到它的图片。', friend: 'bear' },
    picture: { title: '看图拼词', cue: '🖼️ → 🔤', icon: '🧩', guide: '看看图片，听一听。点字母拼单词，填满就知道拼对了没有。小灯泡可以帮忙。', friend: 'rabbit' },
    spell: { title: '听词拼写', cue: '🔊 × 2 → 🔤', icon: '✏️', guide: '每个单词会读两遍。仔细听，点字母拼出单词。', friend: 'cat' },
  };
  const WORDS = [
    ['cat','猫','🐱','animal','farm'], ['dog','狗','🐶','animal','farm'], ['hen','母鸡','🐔','animal','farm'],
    ['bee','蜜蜂','🐝','animal','farm'], ['cow','奶牛','🐄','animal','farm'], ['fish','鱼','🐟','animal','farm'],
    ['sheep','绵羊','🐑','animal','farm'], ['duck','鸭子','🦆','animal'], ['lion','狮子','🦁','animal','zoo'],
    ['panda','熊猫','🐼','animal','zoo'], ['zebra','斑马','🦓','animal'], ['monkey','猴子','🐵','animal','zoo'],
    ['egg','鸡蛋','🥚','food'], ['nut','坚果','🌰','food'], ['corn','玉米','🌽','food'],
    ['apple','苹果','🍎','food'], ['pear','梨','🍐','food'], ['banana','香蕉','🍌','food'],
    ['sun','太阳','☀️','world'], ['moon','月亮','🌙','world'], ['hat','帽子','🎩','world'],
    ['kite','风筝','🪁','world'], ['star','星星','⭐','world'], ['tree','树','🌳','world'],
  ].map(([word, name, icon, group, art]) => Object.freeze({ word, name, icon, group, art }));
  const REWARDS = Object.freeze([100, 100, 200]), ROUND_LENGTH = 6;
  const dayKey = now => {
    const d = new Date(now);
    return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n, i) => i ? String(n).padStart(2, '0') : n).join('-');
  };
  function rewardStatus(f, now = Date.now()) {
    const day = dayKey(now), saved = f.wordPractice?.daily;
    const rounds = saved?.day >= day && Array.isArray(saved.rounds) ? saved.rounds : [];
    const completed = Math.min(REWARDS.length, rounds.length);
    const next = !Store.albumComplete() || saved?.day > day ? 0 : REWARDS[completed] || 0;
    return { day, completed, claimed: rounds.map(r => r.mode), earned: rounds.reduce((sum, r) => sum + r.coins, 0), next };
  }
  function available(status, mode) {
    return status.next > 0 && !status.claimed.includes(mode);
  }
  function rewardAmount(status, round) {
    const deductions = Number.isSafeInteger(round.deductions) ? Math.max(0, round.deductions) : 0;
    return Math.max(0, status.next - deductions);
  }
  function claimRound(f, round, now = Date.now()) {
    const status = rewardStatus(f, now);
    if (!round?.id || !Object.hasOwn(MODES, round.mode) || round.solved !== ROUND_LENGTH || !available(status, round.mode)) return { ...status, coins: 0 };
    if (f.wordPractice?.daily?.rounds?.some(r => r.id === round.id)) return { ...status, coins: 0 };
    const learning = f.wordPractice ||= { words: {} };
    if (learning.daily?.day !== status.day || !Array.isArray(learning.daily.rounds)) learning.daily = { day: status.day, rounds: [] };
    // Even an empty chest counts. Older saves may already have spent multiple slots on one mode.
    const coins = rewardAmount(status, round);
    learning.daily.rounds.push({ id: round.id, mode: round.mode, coins });
    f.coins += coins;
    return { ...rewardStatus(f, now), coins, opened: true };
  }
  function wordStats(f, word, mode) { return f.wordPractice?.words?.[word]?.[mode] || { solved: 0, independent: 0, wrong: 0 }; }
  function recordWord(f, word, mode, mistakes, helped) {
    const learning = f.wordPractice ||= { words: {} };
    const words = learning.words ||= {}, modes = words[word] ||= {};
    const old = wordStats(f, word, mode);
    modes[mode] = { solved: old.solved + 1, independent: old.independent + Number(!mistakes && !helped), wrong: old.wrong + mistakes };
  }
  const shuffle = values => ABC.helpers.shuffle([...values]);
  function chooseWords(f, mode) {
    const independent = WORDS.reduce((n, w) => n + wordStats(f, w.word, mode).independent, 0);
    const pool = WORDS.filter(w => mode === 'listen' || independent >= 8 || w.word.length <= 4);
    return shuffle(pool).sort((a, b) => {
      const score = w => { const s = wordStats(f, w.word, mode); return s.independent * 3 + s.solved - Math.min(s.wrong, 3); };
      return score(a) - score(b);
    }).slice(0, ROUND_LENGTH);
  }
  function picture(w) {
    const content = w.art === 'farm' ? FarmArt.animal(w.word === 'hen' ? 'chick' : w.word, true)
      : w.art === 'zoo' ? ZooArt.thumbnail(w.word) : `<span class="word-emoji">${w.icon}</span>`;
    return `<span class="word-picture" aria-hidden="true">${content}</span>`;
  }
  function chest(open, large = false) {
    return `<svg class="word-chest ${open ? 'opened' : ''} ${large ? 'large' : ''}" viewBox="0 0 140 120" aria-hidden="true"><ellipse cx="70" cy="108" rx="54" ry="8" fill="#c3b78b44"/><g fill="#edbc62" stroke="#a77c48" stroke-width="4" stroke-linejoin="round"><path d="M21 61h98v38q0 8-8 8H29q-8 0-8-8Z"/><path class="chest-lid" d="M18 61V48q0-27 27-27h50q27 0 27 27v13Z"/></g><path d="M42 28v76m56-76v76" fill="none" stroke="#fff0b5" stroke-width="9"/><rect x="59" y="54" width="22" height="23" rx="5" fill="#fff0b5" stroke="#ad884d" stroke-width="3"/><circle cx="70" cy="63" r="3" fill="#ad884d"/>${open ? '<circle cx="103" cy="25" r="20" fill="#d7e6bc" stroke="#809d62" stroke-width="3"/><path d="m94 25 6 6 12-13" fill="none" stroke="#637f4f" stroke-width="5" stroke-linecap="round"/>' : ''}</svg>`;
  }
  const coin = amount => `<span class="word-coin" aria-hidden="true">●</span> ${amount}`;
  function rewardStrip(status) {
    return `<div class="word-chests" aria-label="今天已打开 ${status.completed} 个宝箱，额外获得 ${status.earned} 金币">${REWARDS.map((amount, i) => `<div class="word-chest-stop ${i < status.completed ? 'done' : i === status.completed ? 'next' : ''}">${chest(i < status.completed)}<b>${i < status.completed ? '✓' : coin(amount)}</b></div>`).join('')}</div>`;
  }
  let round = null, ticker = null, sequence = 0, displayDay = '', lastMode = 'listen';
  const root = () => document.getElementById('word-practice-body');
  const current = token => !!token && round === token && token.profile === Store.profileId && document.body.dataset.screen === 'words' && Store.albumComplete();
  function renderHome() {
    const box = document.getElementById('word-practice-home'); if (!box) return;
    if (!Store.albumComplete()) {
      const progress = Store.masteredCount() + '/' + ABC.letters.length;
      box.innerHTML = `<button class="word-home-entry locked" aria-label="单词探险未解锁，字母贴纸 ${progress}，集齐后解锁">${chest(false)}<span><strong>单词探险</strong><small>背单词领金币</small></span><span class="word-home-lock">🔒 贴纸 ${progress}</span></button>`;
    } else {
      const status = rewardStatus(Store.farm());
      box.innerHTML = `<button class="word-home-entry" aria-label="单词探险，听词找图、看图拼词、听词拼写，今天还有 ${3 - status.completed} 个奖励宝箱">${chest(status.completed === 3)}<span><strong>单词探险</strong><small>🔊 → 🧩 → 🦒</small></span><span class="word-home-reward">${status.next ? coin(status.next) : '✓ ✓ ✓'}<small>${status.next ? '下一箱' : '今日已领'}</small></span><span aria-hidden="true">›</span></button>`;
    }
    box.querySelector('button').onclick = () => App.show('words');
  }
  function bindDestination(container) {
    const button = container.querySelector('[data-word-destination]');
    const unlocked = Store.albumComplete();
    button.dataset.wordAction = unlocked ? 'zoo' : 'stickers';
    button.textContent = unlocked ? '🦒 去动物园' : '⭐ 我的贴纸';
    button.onclick = () => App.show(button.dataset.wordAction);
    return button;
  }
  function renderMenu() {
    round = null;
    const status = rewardStatus(Store.farm()); displayDay = status.day;
    root().innerHTML = `<header class="word-heading"><h1>单词探险</h1><button class="icon-button" data-word-action="guide" aria-label="听单词探险的玩法">🔊</button></header><section class="word-treasure"><div class="word-treasure-heading"><h2>${status.next ? '三种玩法，三个宝箱' : '今天的宝箱都打开啦'}</h2><span class="word-wallet" aria-label="现有 ${Store.farm().coins} 金币">${coin(Store.farm().coins)}</span></div>${rewardStrip(status)}<p class="word-treasure-note">${status.next ? '每轮 6 题 · 每种每天一箱 · 最多 400 金币/天' : '还想玩可以继续练习，金币宝箱明天再来。'}</p></section><div class="word-mode-grid">${Object.entries(MODES).map(([id, mode]) => `<button class="word-mode-card" data-word-mode="${id}"><span class="word-mode-art">${GameUI.character(mode.friend)}<i aria-hidden="true">${mode.icon}</i></span><strong>${mode.title}</strong><span class="word-mode-cue" aria-hidden="true">${mode.cue}</span><small class="word-mode-status">${available(status, id) ? '🎁 可开宝箱' : '✓ 仅练习'}</small></button>`).join('')}</div><p class="word-parent-note">拼词先从 3–4 个字母开始，独立答对 8 题后加入 5–6 字母词。每次提示或拼错，本轮奖励减 1 金币，最低为 0。拼错后的提示只算一次。</p><button class="word-zoo-link" data-word-destination></button>`;
    root().querySelectorAll('[data-word-mode]').forEach(button => button.onclick = () => start(button.dataset.wordMode));
    root().querySelector('[data-word-action="guide"]').onclick = guide;
    bindDestination(root());
  }
  function guide() { Sound.guide('每种游戏每天可以开一个宝箱，玩完六题就能打开。看提示或拼错一次，宝箱少一个金币。钱包里的金币不会少哦！'); }
  function enter() {
    if (!Store.albumComplete()) return;
    renderMenu(); guide();
    clearInterval(ticker);
    ticker = setInterval(() => {
      if (document.hidden || displayDay === dayKey(Date.now())) return;
      if (!round) renderMenu();
      else if (current(round) && !round.done) updateBonus(round);
    }, 1000);
  }
  function leave() { round = null; clearInterval(ticker); ticker = null; }
  function start(mode) {
    if (!MODES[mode] || !Store.albumComplete() || document.body.dataset.screen !== 'words') return;
    Sound.stop(); document.getElementById('overlay-root').innerHTML = '';
    lastMode = mode;
    round = { id: Date.now().toString(36) + '-' + (++sequence) + '-' + Math.random().toString(36).slice(2), profile: Store.profileId, mode, words: chooseWords(Store.farm(), mode), index: 0, solved: 0, deductions: 0, busy: true };
    question();
  }
  function speakWord(token, { explicit = false, now = true } = {}) {
    if (!current(token) || token.hint || token.done) return;
    if (explicit && Sound.muted) document.getElementById('btn-mute').click();
    const word = token.target.word;
    if (token.mode === 'spell') Sound.speakSeq([word, word], 450, { once: true, now });
    else Sound.speak(word, { once: true, now });
  }
  function updateBonus(token, deduct = false) {
    const status = rewardStatus(Store.farm());
    const el = root().querySelector('.word-round-bonus');
    displayDay = status.day;
    if (deduct) token.deductions++;
    if (!available(status, token.mode)) {
      el.removeAttribute('aria-label');
      el.textContent = '仅练习';
      return;
    }
    const amount = rewardAmount(status, token);
    el.innerHTML = '🎁 ' + coin(amount);
    el.setAttribute('aria-label', '本轮剩余奖励 ' + amount + ' 金币');
    if (deduct && token.deductions <= status.next) el.insertAdjacentHTML('beforeend', '<i aria-hidden="true">−1</i>');
  }
  function question() {
    const token = round;
    if (!current(token)) return;
    if (token.index === ROUND_LENGTH) { finish(token); return; }
    token.target = token.words[token.index]; token.mistakes = 0; token.helped = false; token.hint = false; token.busy = false;
    const w = token.target, mode = MODES[token.mode];
    root().innerHTML = `<header class="word-heading"><button class="icon-button" data-word-action="menu" aria-label="返回单词玩法，放弃本轮未完成的宝箱进度">←</button><h1>${mode.title}</h1><span class="word-round-bonus" role="status" aria-live="polite"></span></header><div class="word-progress" aria-label="已完成 ${token.index} / ${ROUND_LENGTH} 题">${Array.from({ length: ROUND_LENGTH }, (_, i) => `<span class="${i < token.index ? 'done' : i === token.index ? 'current' : ''}" aria-hidden="true">${i < token.index ? '★' : i + 1}</span>`).join('')}<span aria-hidden="true">🎁</span></div><section class="word-board" data-word-kind="${token.mode}"><div id="word-task"></div><div id="word-feedback" class="word-feedback" role="status" aria-label="${mode.guide}">${mode.cue}</div></section>`;
    updateBonus(token);
    root().querySelector('[data-word-action="menu"]').onclick = () => { Sound.stop(); renderMenu(); };
    const task = document.getElementById('word-task');
    if (token.mode === 'listen') {
      const others = shuffle(WORDS.filter(other => other.word !== w.word));
      const sameGroup = others.filter(other => other.group === w.group);
      token.options = shuffle([w, ...sameGroup.slice(0, 3)]);
      task.innerHTML = `<button class="word-listen" data-word-action="listen" aria-label="再听一次单词">🔊<span aria-hidden="true">♪ ♪</span></button><div class="word-picture-options">${token.options.map(option => `<button class="word-picture-choice" data-word-choice="${option.word}" aria-label="选择${option.name}的图片">${picture(option)}</button>`).join('')}</div>`;
      task.querySelectorAll('[data-word-choice]').forEach(button => button.onclick = () => {
        if (!current(token) || token.busy) return;
        if (button.dataset.wordChoice === w.word) correct(token);
        else wrong(token, button);
      });
    } else {
      const needed = [...new Set(w.word.toUpperCase())];
      const letters = token.mode === 'spell' ? [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'] : shuffle([...needed, ...shuffle([...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].filter(ch => !needed.includes(ch))).slice(0, 3)]);
      task.innerHTML = `<div class="word-prompt">${token.mode === 'picture' ? picture(w) : '<div class="word-mystery" aria-hidden="true">👂<span>♪ ♪ ♪</span></div>'}<button class="icon-button" data-word-action="listen" aria-label="再听一次单词">🔊</button></div><div class="word-answer" aria-label="单词拼写区域">${[...w.word].map((_, i) => `<span class="word-slot" aria-label="第 ${i + 1} 个字母，空白"></span>`).join('')}</div><div class="word-study" hidden><div class="word-study-picture">${picture(w)}</div><small>正确拼写</small><strong lang="en"></strong><button data-word-action="try" aria-label="收起单词，从头再拼">↻ 试一试</button></div><div class="word-letter-keys ${token.mode === 'spell' ? 'full-alphabet' : ''}">${letters.map(ch => `<button data-word-letter="${ch}" aria-label="字母 ${ch}">${ch}</button>`).join('')}</div><div class="word-spell-tools"><button data-word-action="help" aria-label="看整词提示，提示期间不能拼写">💡<small>帮帮我</small></button><button data-word-action="erase" aria-label="删除最后一个字母">⌫<small>改一改</small></button></div>`;
      const erase = task.querySelector('[data-word-action="erase"]');
      const spelling = token.spelling = GameUI.spellingInput(w.word, task.querySelector('.word-answer'), erase);
      task.querySelectorAll('[data-word-letter]').forEach(button => button.onclick = () => {
        if (!current(token) || token.busy || token.hint) return;
        const result = spelling.add(button.dataset.wordLetter);
        if (result === 'incorrect') { wrong(token); return; }
        Sound.speak(button.dataset.wordLetter, { now: false });
        if (result === 'correct') correct(token);
        else feedback(mode.cue, '继续拼写，填满后自动检查');
      });
      erase.onclick = () => {
        if (!current(token) || token.busy || token.hint) return;
        spelling.erase(); feedback(mode.cue, '已删除最后一个字母，继续拼写');
      };
      task.querySelector('[data-word-action="help"]').onclick = () => showHint(token);
      task.querySelector('[data-word-action="try"]').onclick = () => hideHint(token);
    }
    const replay = task.querySelector('[data-word-action="listen"]');
    if (token.mode === 'spell') replay.setAttribute('aria-label', '再听两遍单词');
    replay.onclick = () => speakWord(token, { explicit: true });
    if (token.index === 0) Sound.guide(mode.guide);
    speakWord(token, { now: token.index !== 0 });
    window.scrollTo(0, 0);
  }
  function feedback(pictureText, label) {
    const el = document.getElementById('word-feedback');
    if (el) { el.textContent = pictureText; el.setAttribute('aria-label', label); }
  }
  function showHint(token, incorrect = false) {
    if (!current(token) || token.busy || token.hint) return;
    // Both a requested hint and the correction after a miss enter here exactly once.
    updateBonus(token, true);
    token.helped = token.hint = true;
    root().querySelectorAll('[data-word-letter], .word-spell-tools button, [data-word-action="listen"]').forEach(button => button.disabled = true);
    root().querySelector('.word-answer').hidden = !incorrect;
    const card = root().querySelector('.word-study');
    card.querySelector('strong').textContent = token.target.word.toUpperCase(); card.hidden = false;
    const retry = card.querySelector('button');
    retry.hidden = incorrect;
    if (incorrect) {
      card.tabIndex = -1; card.focus();
      feedback('拼错啦，看看正确拼写', '拼错了，正确拼写是 ' + token.target.word.toUpperCase());
      token.spelling.readHint(() => current(token) && card.isConnected && !card.hidden, () => hideHint(token, false));
    } else {
      retry.focus({ preventScroll: true });
      feedback('👀 → 🧠 → ↻', '记住整个单词，点试一试后收起提示，再自己拼');
      Sound.speak(token.target.word, { once: true });
    }
  }
  function hideHint(token, replay = true) {
    if (!current(token) || !token.hint) return;
    token.hint = false;
    const card = root().querySelector('.word-study'); card.hidden = true; card.querySelector('strong').textContent = '';
    root().querySelector('.word-answer').hidden = false;
    root().querySelectorAll('[data-word-letter], .word-spell-tools button, [data-word-action="listen"]').forEach(button => button.disabled = false);
    token.spelling.reset(); root().querySelector('[data-word-action="listen"]').focus({ preventScroll: true });
    feedback('↻ 从头再拼', '提示已收起，从头自己拼');
    if (replay) speakWord(token);
  }
  function wrong(token, button) {
    token.mistakes++;
    Sound.sfx('wrong');
    if (button) {
      feedback('💛 🔊 ↻', '再听一听，改一改');
      button.classList.add('word-retry'); App.after(() => button.classList.remove('word-retry'), 500);
      if (token.mistakes === 2) { updateBonus(token, true); token.helped = true; root().querySelector(`[data-word-choice="${token.target.word}"]`).classList.add('word-gentle-hint'); }
      Sound.speak(token.target.word, { now: false, dedupe: true });
    } else showHint(token, true);
  }
  function correct(token) {
    if (!current(token) || token.busy) return;
    token.busy = true; token.solved++;
    Store.farm(f => recordWord(f, token.target.word, token.mode, token.mistakes, token.helped));
    root().querySelectorAll('#word-task button').forEach(button => button.disabled = true);
    feedback('✨ ' + token.target.word.toUpperCase() + ' ✨', '答对了：' + token.target.word);
    if (token.mode === 'spell') root().querySelector('.word-mystery').innerHTML = picture(token.target);
    if (token.mode === 'listen') root().querySelector(`[data-word-choice="${token.target.word}"]`).classList.add('word-correct');
    Sound.sfx('star');
    Sound.speakSeq(['Yes!', token.target.word], 180, { now: false }, () => {
      if (!current(token)) return;
      App.after(() => { if (current(token)) { token.index++; question(); } }, 700);
    });
  }
  function finish(token) {
    if (!current(token) || token.done) return;
    token.done = true;
    let reward;
    Store.farm(f => reward = claimRound(f, token));
    const summary = reward.opened
      ? (reward.coins ? '金币已放进你的钱包' : '本轮奖励已减到 0，钱包里的金币没有减少')
      : reward.next ? '这个玩法今天已开过宝箱，换个玩法再开一箱吧' : '今天的宝箱已开完，明天还有新宝箱';
    const overlay = document.getElementById('overlay-root');
    overlay.innerHTML = `<div class="play-win-backdrop"><section class="play-win word-win" role="dialog" aria-modal="true" aria-labelledby="play-win-title">${reward.opened ? chest(true, true) : '⭐'}<h2 id="play-win-title">这一轮完成啦！</h2><div class="word-win-coins" role="status">${reward.opened ? '+ ' + coin(reward.coins) : '✨ 又学会了一轮'}</div><div class="word-learned-list">${token.words.map(w => `<span lang="en">${w.word}</span>`).join('')}</div><p>${summary}</p><div class="word-win-actions"><button data-word-action="again">↻ 再练一轮</button><button data-word-destination></button><button data-word-action="menu">🎁 换个玩法</button></div></section></div>`;
    overlay.querySelector('[data-word-action="again"]').onclick = () => start(lastMode);
    overlay.querySelector('[data-word-action="menu"]').onclick = () => { Sound.stop(); overlay.innerHTML = ''; renderMenu(); };
    bindDestination(overlay).focus();
    Confetti.celebrate(); Sound.sfx('win');
    Sound.guide(reward.coins ? `真棒！完成了单词练习，宝箱里的 ${reward.coins} 个金币已经放进钱包啦！` : '真棒！又完成了一轮单词练习。' + summary);
  }
  return { enter, leave, renderHome, start, WORDS, MODES, REWARDS, ROUND_LENGTH, rewardStatus, claimRound, recordWord, chooseWords,
    state: () => round ? { id: round.id, mode: round.mode, target: round.target?.word, index: round.index, solved: round.solved, busy: round.busy, hint: round.hint, done: !!round.done, answer: round.spelling?.answer || '' } : null };
})();
