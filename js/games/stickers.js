/* 贴纸墙：点击已解锁贴纸可重温发音，集齐后开放单词探险、农场和动物园。 */
const Stickers = (() => {
  const unlockedMessage = '单词探险、农场和动物园已解锁！';
  function announce(it, delay) {
    const complete = Store.albumComplete();
    App.after(() => {
      App.toast('⭐ ＋ ' + it.emoji + ' ' + it.L +
        (complete ? '<strong class="album-celebration" role="status">🎉 ' + unlockedMessage + '</strong>' : ''), complete ? 3800 : 2600);
      Sound.sfx('star');
    }, delay);
  }

  function enter() {
    render();
    if (Store.albumComplete()) Sound.speak('Wow! Look at your stickers!');
    else Sound.guide('集齐字母贴纸，就能玩单词探险，去农场和动物园啦！点气球，去找字母吧。');
  }

  function render() {
    const missing = ABC.letters.filter(it => !Store.mastered(it.L)).map(it => it.L);
    const n = ABC.letters.length - missing.length;
    document.getElementById('sticker-summary').innerHTML =
      '⭐ ' + Store.stars + ' &nbsp;·&nbsp; 🧸 ' + n + ' / ' + ABC.letters.length;
    const goal = document.getElementById('sticker-goal');
    if (Store.albumComplete()) {
      goal.textContent = '🎉 贴纸集齐啦！' + unlockedMessage;
    } else {
      const hint = missing.length <= 6 ? `<strong>还差 ${missing.join(' · ')}</strong>` : '';
      goal.innerHTML = `<span>🔒 再集 ${missing.length} 张贴纸，解锁单词探险、农场和动物园${hint}</span><button>🎈 去找字母</button>`;
      goal.querySelector('button').onclick = () => App.show('find');
    }

    const grid = document.getElementById('sticker-grid');
    grid.innerHTML = '';
    ABC.letters.forEach((it, i) => {
      const on = Store.mastered(it.L);
      const color = ABC.palette[i % ABC.palette.length];
      const card = document.createElement('button');
      card.className = 'st-card ' + (on ? 'on' : 'off');
      if (on) card.style.borderColor = color;
      card.innerHTML =
        '<div class="st-emoji">' + (on ? it.emoji : '❓') + '</div>' +
        '<div class="st-pair" style="color:' + (on ? color : '') + '">' + it.L + ' ' + it.L.toLowerCase() + '</div>';
      if (on) {
        card.addEventListener('click', () => {
          Sound.sfx('tap');
          Sound.letterIntro(it);
        });
      }
      grid.appendChild(card);
    });
  }

  return { enter, announce, unlockedMessage };
})();
