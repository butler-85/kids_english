/* Word learning follows letter learning; its daily bonus shares the farm wallet. */
const WordPractice = (() => {
  const MODES = {
    listen: { title: '听词找图', cue: '🔊 → 🖼️', icon: '👂', guide: '听一个单词，找到它的图片。', friend: 'bear' },
    picture: { title: '看图拼词', cue: '🖼️ → 🔤', icon: '🧩', guide: '看看图片，听一听。点字母拼单词，拼好了就点绿色的小勾。小灯泡可以帮忙。', friend: 'rabbit' },
    spell: { title: '听词拼写', cue: '🔊 → 🔤', icon: '✏️', guide: '这次没有图片。仔细听，点字母拼单词，拼好了就点绿色的小勾。', friend: 'cat' },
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
    const rounds = saved?.day >= day ? saved.rounds : [];
    const completed = Math.min(REWARDS.length, rounds?.length || 0);
    return { day, completed, earned: (rounds || []).reduce((sum, r) => sum + r.coins, 0), next: saved?.day > day ? 0 : REWARDS[completed] || 0 };
  }
  function claimRound(f, round, now = Date.now()) {
    const status = rewardStatus(f, now);
    if (!round?.id || !MODES[round.mode] || round.solved !== ROUND_LENGTH || !status.next) return { ...status, coins: 0 };
    if (f.wordPractice?.daily?.rounds?.some(r => r.id === round.id)) return { ...status, coins: 0 };
    const learning = f.wordPractice ||= { words: {} };
    if (learning.daily?.day !== status.day) learning.daily = { day: status.day, rounds: [] };
    learning.daily.rounds.push({ id: round.id, mode: round.mode, coins: status.next });
    f.coins += status.next;
    return { ...rewardStatus(f, now), coins: status.next };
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
  const current = token => !!token && round === token && token.profile === Store.profileId && document.body.dataset.screen === 'words';
  function renderHome() {
    const box = document.getElementById('word-practice-home'); if (!box) return;
    const status = rewardStatus(Store.farm());
    box.innerHTML = `<button class="word-home-entry" aria-label="单词探险，听词找图、看图拼词、听词拼写，今天还有 ${3 - status.completed} 个奖励宝箱">${chest(status.completed === 3)}<span><strong>单词探险</strong><small>🔊 → 🧩 → 🦒</small></span><span class="word-home-reward">${status.next ? coin(status.next) : '✓ ✓ ✓'}<small>${status.next ? '下一箱' : '今日已领'}</small></span><span aria-hidden="true">›</span></button>`;
    box.querySelector('button').onclick = () => App.show('words');
  }
  function renderMenu() {
    round = null;
    const status = rewardStatus(Store.farm()); displayDay = status.day;
    root().innerHTML = `<header class="word-heading"><h1>单词探险</h1><button class="icon-button" data-word-action="guide" aria-label="听单词探险的玩法">🔊</button></header><section class="word-treasure"><div class="word-treasure-heading"><h2>${status.next ? '玩一轮，开一箱' : '今天的宝箱都打开啦'}</h2><span class="word-wallet" aria-label="现有 ${Store.farm().coins} 金币">${coin(Store.farm().coins)}</span></div>${rewardStrip(status)}<p class="word-treasure-note">${status.next ? '每轮 6 题 · 三种玩法任选 · 最多 400 金币 / 天' : '还想玩可以继续练习，金币宝箱明天再来。'}</p></section><div class="word-mode-grid">${Object.entries(MODES).map(([id, mode]) => `<button class="word-mode-card" data-word-mode="${id}"><span class="word-mode-art">${GameUI.character(mode.friend)}<i aria-hidden="true">${mode.icon}</i></span><strong>${mode.title}</strong><span class="word-mode-cue" aria-hidden="true">${mode.cue}</span></button>`).join('')}</div><p class="word-parent-note">拼词先从 3–4 个字母开始，独立答对 8 题后加入 5–6 字母词。遇到困难可以看提示，收起后再自己拼。</p><button class="word-zoo-link" data-word-action="zoo">🦒 去动物园</button>`;
    root().querySelectorAll('[data-word-mode]').forEach(button => button.onclick = () => start(button.dataset.wordMode));
    root().querySelector('[data-word-action="guide"]').onclick = guide;
    root().querySelector('[data-word-action="zoo"]').onclick = () => App.show('zoo');
  }
  function guide() { Sound.guide('玩单词游戏，完成一轮就能打开一个金币宝箱。每天有三个宝箱。答错没关系，也可以请小伙伴帮忙。选一个游戏试试吧！'); }
  function enter() {
    renderMenu(); guide();
    clearInterval(ticker);
    ticker = setInterval(() => {
      if (!document.hidden && !round && displayDay !== dayKey(Date.now())) renderMenu();
    }, 1000);
  }
  function leave() { round = null; clearInterval(ticker); ticker = null; }
  function start(mode) {
    if (!MODES[mode]) return;
    Sound.stop(); document.getElementById('overlay-root').innerHTML = '';
    lastMode = mode;
    round = { id: Date.now().toString(36) + '-' + (++sequence) + '-' + Math.random().toString(36).slice(2), profile: Store.profileId, mode, words: chooseWords(Store.farm(), mode), index: 0, solved: 0, busy: true };
    question();
  }
  function speakWord(token = round, explicit = false) {
    if (!current(token) || token.hint || token.done) return;
    if (explicit && Sound.muted) document.getElementById('btn-mute').click();
    Sound.speak(token.target.word, { once: true });
  }
  function question() {
    const token = round;
    if (!current(token)) return;
    if (token.index === ROUND_LENGTH) { finish(token); return; }
    token.target = token.words[token.index]; token.answer = ''; token.mistakes = 0; token.mistakesSinceHint = 0; token.helped = false; token.hint = false; token.busy = false;
    const w = token.target, mode = MODES[token.mode], status = rewardStatus(Store.farm());
    root().innerHTML = `<header class="word-heading"><button class="icon-button" data-word-action="menu" aria-label="返回单词玩法，放弃本轮未完成的宝箱进度">←</button><h1>${mode.title}</h1><span class="word-round-bonus" aria-label="完成本轮${status.next ? '额外获得 ' + status.next + ' 金币' : '继续练习，今天的额外金币已领完'}">${status.next ? '🎁 ' + coin(status.next) : '⭐'}</span></header><div class="word-progress" aria-label="已完成 ${token.index} / ${ROUND_LENGTH} 题">${Array.from({ length: ROUND_LENGTH }, (_, i) => `<span class="${i < token.index ? 'done' : i === token.index ? 'current' : ''}" aria-hidden="true">${i < token.index ? '★' : i + 1}</span>`).join('')}<span aria-hidden="true">🎁</span></div><section class="word-board" data-word-kind="${token.mode}"><div id="word-task"></div><div id="word-feedback" class="word-feedback" role="status" aria-label="${mode.guide}">${mode.cue}</div></section>`;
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
      task.innerHTML = `<div class="word-prompt">${token.mode === 'picture' ? picture(w) : '<div class="word-mystery" aria-hidden="true">👂<span>♪ ♪ ♪</span></div>'}<button class="icon-button" data-word-action="listen" aria-label="再听一次单词">🔊</button></div><div class="word-answer" aria-label="单词拼写区域">${[...w.word].map((_, i) => `<span class="word-slot" aria-label="第 ${i + 1} 个字母，空白"></span>`).join('')}</div><div class="word-study" hidden><div class="word-study-picture">${picture(w)}</div><strong lang="en"></strong><button data-word-action="try" aria-label="收起单词，从头再拼">↻ 试一试</button></div><div class="word-letter-keys ${token.mode === 'spell' ? 'full-alphabet' : ''}">${letters.map(ch => `<button data-word-letter="${ch}" aria-label="字母 ${ch}">${ch}</button>`).join('')}</div><div class="word-spell-tools"><button data-word-action="help" aria-label="看整词提示，提示期间不能拼写">💡<small>帮帮我</small></button><button data-word-action="erase" aria-label="删除最后一个字母">⌫<small>改一改</small></button><button class="word-check" data-word-action="check" aria-label="检查单词拼写" disabled>✓<small>拼好啦</small></button></div>`;
      task.querySelectorAll('[data-word-letter]').forEach(button => button.onclick = () => {
        if (!current(token) || token.busy || token.hint || token.answer.length >= w.word.length) return;
        token.answer += button.dataset.wordLetter; updateAnswer(token);
        Sound.speak(button.dataset.wordLetter, { now: false });
      });
      task.querySelector('[data-word-action="erase"]').onclick = () => { if (!token.busy && !token.hint) { token.answer = token.answer.slice(0, -1); updateAnswer(token); } };
      task.querySelector('[data-word-action="check"]').onclick = () => {
        if (!current(token) || token.busy || token.hint || token.answer.length !== w.word.length) return;
        if (token.answer.toLowerCase() === w.word) correct(token); else wrong(token);
      };
      task.querySelector('[data-word-action="help"]').onclick = () => showHint(token);
      task.querySelector('[data-word-action="try"]').onclick = () => hideHint(token);
      updateAnswer(token);
    }
    task.querySelector('[data-word-action="listen"]').onclick = () => speakWord(token, true);
    if (token.index === 0) {
      Sound.guide(mode.guide);
      Sound.speak(w.word, { once: true, now: false });
    } else speakWord(token);
    window.scrollTo(0, 0);
  }
  function feedback(pictureText, label) {
    const el = document.getElementById('word-feedback');
    if (el) { el.textContent = pictureText; el.setAttribute('aria-label', label); }
  }
  function updateAnswer(token) {
    root().querySelectorAll('.word-slot').forEach((slot, i) => {
      slot.textContent = token.answer[i] || '';
      slot.classList.toggle('filled', i < token.answer.length); slot.classList.toggle('current', i === token.answer.length);
      slot.setAttribute('aria-label', `第 ${i + 1} 个字母，${token.answer[i] || '空白'}`);
    });
    root().querySelector('[data-word-action="check"]').disabled = token.answer.length !== token.target.word.length || token.hint || token.busy;
    root().querySelector('[data-word-action="erase"]').disabled = !token.answer.length || token.hint || token.busy;
    root().querySelector('.word-answer').classList.remove('incorrect');
  }
  function showHint(token) {
    if (!current(token) || token.busy || token.hint) return;
    token.helped = token.hint = true;
    root().querySelectorAll('[data-word-letter], .word-spell-tools button, [data-word-action="listen"]').forEach(button => button.disabled = true);
    root().querySelector('.word-answer').hidden = true;
    const card = root().querySelector('.word-study');
    card.querySelector('strong').textContent = token.target.word.toUpperCase(); card.hidden = false;
    card.querySelector('button').focus({ preventScroll: true });
    feedback('👀 → 🧠 → ↻', '记住整个单词，点试一试后收起提示，再自己拼');
    Sound.speak(token.target.word, { once: true });
  }
  function hideHint(token) {
    if (!current(token) || !token.hint) return;
    token.hint = false; token.answer = ''; token.mistakesSinceHint = 0;
    const card = root().querySelector('.word-study'); card.hidden = true; card.querySelector('strong').textContent = '';
    root().querySelector('.word-answer').hidden = false;
    root().querySelectorAll('[data-word-letter], .word-spell-tools button, [data-word-action="listen"]').forEach(button => button.disabled = false);
    updateAnswer(token); root().querySelector('[data-word-action="listen"]').focus({ preventScroll: true });
    feedback('🧠 → 🔤 → ✓', '提示已收起，从头自己拼'); speakWord(token);
  }
  function wrong(token, button) {
    token.mistakes++; token.mistakesSinceHint = (token.mistakesSinceHint || 0) + 1;
    feedback('💛 🔊 ↻', '再听一听，改一改，答错不扣金币'); Sound.sfx('wrong');
    if (button) {
      button.classList.add('word-retry'); App.after(() => button.classList.remove('word-retry'), 500);
      if (token.mistakes >= 2) { token.helped = true; root().querySelector(`[data-word-choice="${token.target.word}"]`).classList.add('word-gentle-hint'); }
      Sound.speak(token.target.word, { now: false, dedupe: true });
    } else {
      root().querySelector('.word-answer').classList.add('incorrect');
      if (token.mistakesSinceHint >= 3) showHint(token);
      else Sound.guide('再听一听，改一改。', { now: false, dedupe: true });
    }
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
    const overlay = document.getElementById('overlay-root');
    overlay.innerHTML = `<div class="play-win-backdrop"><section class="play-win word-win" role="dialog" aria-modal="true" aria-labelledby="play-win-title">${chest(true, true)}<h2 id="play-win-title">这一轮完成啦！</h2><div class="word-win-coins" role="status">${reward.coins ? '+ ' + coin(reward.coins) : '✨ 又学会了一轮'}</div><div class="word-learned-list">${token.words.map(w => `<span lang="en">${w.word}</span>`).join('')}</div><p>${reward.coins ? '金币已放进你的钱包' : '今天的金币宝箱已领完，明天还有新宝箱'}</p><div class="word-win-actions"><button data-word-action="again">↻ 再玩一轮</button><button data-word-action="zoo">🦒 去动物园</button><button data-word-action="menu">🎁 换个玩法</button></div></section></div>`;
    overlay.querySelector('[data-word-action="again"]').onclick = () => start(lastMode);
    overlay.querySelector('[data-word-action="zoo"]').onclick = () => App.show('zoo');
    overlay.querySelector('[data-word-action="menu"]').onclick = () => { Sound.stop(); overlay.innerHTML = ''; renderMenu(); };
    overlay.querySelector('[data-word-action="zoo"]').focus();
    Confetti.celebrate(); Sound.sfx('win');
    Sound.guide(reward.coins ? `真棒！完成了单词练习，宝箱里的 ${reward.coins} 个金币已经放进钱包啦！` : '真棒！又完成了一轮单词练习。今天的金币宝箱已经领完了。');
  }
  return { enter, leave, renderHome, start, WORDS, MODES, REWARDS, ROUND_LENGTH, rewardStatus, claimRound, recordWord, chooseWords,
    state: () => round ? { id: round.id, mode: round.mode, target: round.target?.word, index: round.index, solved: round.solved, busy: round.busy, hint: round.hint, done: !!round.done, answer: round.answer } : null };
})();
