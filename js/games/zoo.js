/* Zoo admissions and activities share the current child's farm wallet. */
const Zoo = (() => {
  const ANIMALS = {
    elephant: { name: '大象', english: 'Elephant', food: '干草', feedIcon: '🌾', performance: '大象喷泉', acts: ['长鼻吸水', '双层喷泉', '彩虹水幕'], prices: { admit: 360, feed: 12, show: 24 } },
    giraffe: { name: '长颈鹿', english: 'Giraffe', food: '树叶', feedIcon: '🍃', performance: '草原追蝶', acts: ['蝴蝶来啦', '花丛追逐赛', '蝴蝶落鼻尖'], prices: { admit: 520, feed: 16, show: 32 } },
    monkey: { name: '猴子', english: 'Monkey', food: '香蕉', feedIcon: '🍌', performance: '林间荡秋千', acts: ['跳上树藤', '荡秋千摘香蕉', '翻身挥手'], prices: { admit: 360, feed: 20, show: 40 } },
    panda: { name: '熊猫', english: 'Panda', food: '竹叶', feedIcon: '🎋', performance: '竹林翻滚', acts: ['挥舞竹竿', '左右翻滚', '踢腿挥爪'], prices: { admit: 840, feed: 22, show: 46 } },
    penguin: { name: '企鹅', english: 'Penguin', food: '小鱼', feedIcon: '🐟', performance: '冰坡滑行', acts: ['摇摆热身', '冰面漂移', '雪花空翻'], prices: { admit: 480, feed: 24, show: 52 } },
    parrot: { name: '鹦鹉', english: 'Parrot', food: '果仁', feedIcon: '🌰', performance: '彩环飞行', acts: ['展翅热身', '穿越双环', '盘旋落枝'], prices: { admit: 540, feed: 26, show: 58 } },
    kangaroo: { name: '袋鼠', english: 'Kangaroo', food: '嫩草', feedIcon: '🌿', performance: '草地三连跳', acts: ['宝宝探头', '飞越三朵花', '母子摇摆舞'], prices: { admit: 1200, feed: 28, show: 64 } },
    snake: { name: '蛇', english: 'Snake', food: '鸟蛋', feedIcon: '🥚', performance: '萤火虫之夜', acts: ['萤火虫亮了', '蜿蜒追光', '盘起跳舞'], prices: { admit: 680, feed: 32, show: 72 } },
    lion: { name: '狮子', english: 'Lion', performance: '狮王登台', acts: ['跃上岩台', '扑打星星球', '狮王大吼'], prices: { admit: 1520, feed: 36, show: 80 } },
    crocodile: { name: '鳄鱼', english: 'Crocodile', food: '小鱼', feedIcon: '🐟', performance: '河湾响铃', acts: ['贴着水面潜行', '甩尾跃起碰铃', '金铃挑战，水中探头'], prices: { admit: 980, feed: 26, show: 52 } },
    turtle: { name: '乌龟', english: 'Turtle', food: '菜叶', feedIcon: '🥬', performance: '鼻尖上的蝴蝶', acts: ['慢慢爬上木头', '蝴蝶来了，缩头', '再探头，停在鼻尖'], prices: { admit: 420, feed: 14, show: 28 } },
    eel: { name: '电鳗', english: 'Electric eel', food: '小虾', feedIcon: '🦐', performance: '河底灯光秀', acts: ['波浪游进夜河', '电光点亮 E、E、L', '三盏灯一起亮'], prices: { admit: 1080, feed: 30, show: 60 } },
    dolphin: { name: '海豚', english: 'Dolphin', food: '小鱼', feedIcon: '🐟', performance: '穿越泡泡环', acts: ['甩尾加速', '跃出水面穿环', '飞越金环，出水问好'], prices: { admit: 1280, feed: 32, show: 64 } },
    otter: { name: '海獭', english: 'Sea otter', food: '贝壳', feedIcon: '🐚', performance: '贝壳藏了什么', acts: ['仰躺着抱住贝壳', '用石头敲三下', '珍珠落在鼻尖'], prices: { admit: 760, feed: 22, show: 44 } },
    peacock: { name: '孔雀', english: 'Peacock', food: '谷粒', feedIcon: '🌾', performance: '羽毛烟花', acts: ['抖抖冠羽', '一层层展开尾屏', '眼斑依次闪亮'], prices: { admit: 880, feed: 24, show: 48 } },
    octopus: { name: '章鱼', english: 'Octopus', food: '小虾', feedIcon: '🦐', performance: '八爪鼓手', acts: ['伸出腕足试音', '左右轮流敲鼓', '三面鼓一起响'], prices: { admit: 1160, feed: 28, show: 56 } },
    archerfish: { name: '射水鱼', english: 'Archerfish', food: '小虫', feedIcon: '🐛', performance: '水滴神射手', acts: ['瞄准树上的靶子', '连发水柱', '金星落下，星星雨'], prices: { admit: 620, feed: 18, show: 36 } },
    chameleon: { name: '变色龙', english: 'Chameleon', food: '小虫', feedIcon: '🐛', performance: '树枝上的魔术师', acts: ['眼睛追踪小飞虫', '换上彩色条纹', '弹舌捕虫，卷起尾巴'], prices: { admit: 720, feed: 20, show: 40 } },
  };
  const ZONES = {
    grassland: { name: '草原馆', icon: '🌾', ids: ['elephant', 'giraffe', 'lion', 'kangaroo'] },
    forest: { name: '森林馆', icon: '🌳', ids: ['monkey', 'panda', 'parrot', 'snake', 'peacock', 'chameleon'] },
    wetland: { name: '湿地馆', icon: '🐊', ids: ['crocodile', 'turtle', 'eel', 'archerfish'] },
    ocean: { name: '海洋馆', icon: '🌊', ids: ['penguin', 'dolphin', 'otter', 'octopus'] },
  };
  const LION_PREY = [
    { id: 'rabbit', name: '兔子', icon: '🐇' },
    { id: 'chicken', name: '小鸡', icon: '🐤' },
  ];
  const PHASES = [{ id: 'intro', at: 0 }, { id: 'middle', at: 8 }, { id: 'finale', at: 20 }];
  const FEED_DURATION = 4000;
  const HUNT_DURATION = 5500;
  const SHOW_DURATION = 30;
  // Feed cues are in seconds from the start of the corresponding food animation.
  const MEALS = {
    elephant: [[0, 'leaves'], [1.45, 'leaves'], [2.65, 'chew', 'bite']],
    giraffe: [[0, 'leaves'], [1.75, 'leaves', 'bite'], [2.55, 'chew']],
    monkey: [[0, 'leaves'], [2.12, 'snap'], [2.7, 'chew', 'bite']],
    panda: [[0, 'leaves'], [1.93, 'snap', 'bite'], [2.75, 'chew']],
    penguin: [[0, 'water'], [1.42, 'snap'], [2.53, 'gulp', 'bite']],
    parrot: [[0, 'wings'], [2.46, 'snap', 'bite'], [2.96, 'chew']],
    kangaroo: [[0, 'leaves'], [1.55, 'chew', 'bite'], [2.48, 'chew']],
    snake: [[0, 'leaves'], [1.13, 'hiss'], [2.14, 'gulp', 'bite']],
    lion: [[0, 'leaves'], [1.05, 'steps'], [2.05, 'steps'], [3.12, 'swoosh'], [4.02, 'roll', 'bite']],
  };
  // [sound, repeat interval in seconds], matched to the motion in each act.
  const SHOW_CUES = {
    elephant: [['gulp', 2.7], ['water', 2.2], ['water', 2.2]],
    giraffe: [['leaves', 3], ['steps', 1.33], ['leaves', 3.2]],
    monkey: [['steps', 2.2], ['swoosh', 1.5], ['chatter', 2]],
    panda: [['leaves', 2.7], ['roll', 2], ['chatter', 2.8]],
    penguin: [['steps', 1.4], ['ice', 2], ['wings', 2.5]],
    parrot: [['wings', 2.6], ['wings', 2], ['chirp', 2.7]],
    kangaroo: [['leaves', 2.8], ['bounds', 4], ['steps', 2]],
    snake: [['hiss', 3], ['leaves', 1.6], ['hiss', 3]],
    lion: [['steps', 1.65], ['bounce', 2], ['roar', 2.5]],
  };
  const animalIds = Object.keys(ANIMALS);
  const coins = amount => `<span class="zoo-coins"><span class="coin-icon" aria-hidden="true">●</span> ${amount}<small>金币</small></span>`;
  const owns = (farm, id) => farm.zoo?.[id] === true;
  const root = () => document.getElementById('zoo-body');
  let selected, confirming, activity, message, playback, lightTimer, wild;
  let preyIndex = 0;
  const currentPrey = () => selected === 'lion' ? LION_PREY[preyIndex] : null;
  const feedDuration = prey => prey ? HUNT_DURATION : ZooWild.has(selected) ? 5000 : FEED_DURATION;

  function enter() {
    const farm = Store.farm();
    selected = animalIds.find(id => owns(farm, id)) || animalIds[0];
    confirming = false;
    activity = '';
    message = '';
    const page = root();
    page.innerHTML = `<header class="zoo-header"><h1>动物园</h1><div id="zoo-wallet" aria-live="polite"></div></header>
      <nav class="zoo-zones" aria-label="选择展区"></nav>
      <div class="zoo-layout">
        <div id="zoo-animals" class="zoo-animals" role="group" aria-label="选择动物"></div>
        <div class="zoo-exhibit">
          <section id="zoo-resident" class="zoo-resident" aria-labelledby="zoo-resident-name"></section>
          <p id="zoo-feedback" class="zoo-feedback" role="status"></p>
        </div>
      </div>
      <button class="zoo-farm-link" data-zoo-action="farm"><span aria-hidden="true">← 🏡</span> 回农场</button>
      <button class="word-practice-link" data-zoo-action="words">🎁 单词赚金币</button>`;
    page.onclick = onClick;
    page.onkeydown = event => {
      if (['Enter', ' '].includes(event.key) && event.target.closest('[data-zoo-action="pet"]')) {
        event.preventDefault(); greet();
      }
    };
    page.onpointermove = lookAround;
    page.onpointerleave = resetLook;
    page.onpointerdown = event => {
      if (event.target.closest('[data-zoo-action="pet"]')) root().querySelector('.zoo-stage').dataset.held = 'true';
    };
    page.onpointerup = page.onpointercancel = releaseHold;
    document.addEventListener('visibilitychange', visibilityChanged);
    window.addEventListener('focus', updateLight);
    window.addEventListener('pageshow', updateLight);
    lightTimer = setInterval(updateLight, 1000);
    render();
  }
  function leave() {
    stopPlayback();
    activity = '';
    confirming = false;
    root().onclick = null;
    root().onkeydown = root().onpointermove = root().onpointerleave = null;
    root().onpointerdown = root().onpointerup = root().onpointercancel = null;
    document.removeEventListener('visibilitychange', visibilityChanged);
    window.removeEventListener('focus', updateLight);
    window.removeEventListener('pageshow', updateLight);
    clearInterval(lightTimer);
    wild?.stop();
    wild = null;
  }

  function actionButton(action, icon, label, cost, balance, detail = '') {
    const short = cost - balance;
    return `<button class="zoo-paid" data-zoo-action="${action}" ${short > 0 || activity ? 'disabled' : ''}>
      <span aria-hidden="true" class="zoo-action-icon">${icon}</span><span>${label}</span>
      ${coins(cost)}${short > 0 ? '<small>还差 ' + short + ' 金币</small>' : detail ? '<small>' + detail + '</small>' : ''}
    </button>`;
  }
  function controls(animal, resident, balance, prey) {
    if (resident) {
      const feedLabel = prey ? '看狮子追' + prey.name : '喂' + animal.food;
      return actionButton('feed', prey?.icon || animal.feedIcon, feedLabel, animal.prices.feed, balance) +
        actionButton('show', '🎟️', '看表演', animal.prices.show, balance, animal.performance + ' · ' + SHOW_DURATION + ' 秒');
    }
    if (confirming) {
      return `<button class="zoo-cancel" data-zoo-action="cancel">取消</button>
        ${actionButton('confirm', '🏡', '确认引入', animal.prices.admit, balance)}`;
    }
    return actionButton('admit', '🏡', '引入' + animal.name, animal.prices.admit, balance);
  }
  function render(settle = false) {
    const page = root(), farm = Store.farm(), animal = ANIMALS[selected], resident = owns(farm, selected);
    const previous = page.querySelector('.zoo-roam');
    const previousPose = settle && previous ? getComputedStyle(previous).transform : 'none';
    const prey = currentPrey();
    const feeding = activity === 'feed';
    page.querySelector('#zoo-wallet').innerHTML = coins(farm.coins);
    const area = Object.keys(ZONES).find(key => ZONES[key].ids.includes(selected));
    page.querySelector('.zoo-zones').innerHTML = Object.entries(ZONES).map(([key, zone]) => {
      const count = zone.ids.filter(id => owns(farm, id)).length;
      return `<button data-zoo-zone="${key}" aria-pressed="${key === area}" ${activity ? 'disabled' : ''}>
        <span aria-hidden="true">${zone.icon}</span>${zone.name}<small aria-label="已入住 ${count} 只，共 ${zone.ids.length} 只">${count}/${zone.ids.length}</small>
      </button>`;
    }).join('');
    page.querySelector('#zoo-animals').innerHTML = ZONES[area].ids.map(id => {
      const item = ANIMALS[id];
      const admitted = owns(farm, id);
      return `<button data-zoo-animal="${id}" aria-pressed="${id === selected}" ${activity ? 'disabled' : ''}
        aria-label="${item.name}，${admitted ? '已入住' : '待引入'}">${ZooWild.has(id) ? ZooWild.thumbnail(id) : ZooArt.thumbnail(id)}<b>${item.name}</b>
        <small>${admitted ? '已入住' : coins(item.prices.admit)}</small></button>`;
    }).join('');
    page.querySelector('#zoo-resident').innerHTML = `<div class="zoo-resident-header">
      <h2 id="zoo-resident-name">${animal.name} <span lang="en">${animal.english}</span></h2>
      <div class="zoo-time scene-clock"><b></b><time></time></div>
      <button class="zoo-listen" data-zoo-action="listen" ${activity ? 'disabled' : ''} aria-label="听${animal.name}的英文名称">🔊</button>
    </div>
    <div class="zoo-stage" data-animal="${selected}" data-unlocked="${resident}" data-activity="${activity}" ${feeding ? `style="--zoo-feed-time: ${feedDuration(prey)}ms"` : ''}>
      ${ZooWild.has(selected) ? ZooWild.scene(selected, animal.name, resident && !activity) : ZooArt.scene(selected, feeding ? prey?.id : undefined, { unlocked: resident, feeding, showing: activity === 'show', interactive: resident && !activity, label: animal.name })}
      ${resident && !activity ? '<span class="zoo-touch-cue" aria-hidden="true">👆</span>' : ''}
      ${activity === 'show' ? '<button class="zoo-cheer" data-zoo-action="cheer" aria-label="给' + animal.name + '鼓掌，免费加油">👏 加油</button>' : ''}
    </div>
    ${activity === 'show' ? `<div class="zoo-timeline">
      <div class="zoo-timeline-label"><b id="zoo-show-act" role="status"></b><span id="zoo-show-time" aria-hidden="true">0 / ${SHOW_DURATION} 秒</span></div>
      <progress id="zoo-show-progress" aria-label="表演进度（秒）" max="${SHOW_DURATION}" value="0"></progress>
      <div class="zoo-show-acts" aria-hidden="true">${animal.acts.map((act, i) => `<span data-act="${i}">${act}</span>`).join('')}</div>
    </div>` : ''}
    <div class="zoo-actions">${controls(animal, resident, farm.coins, prey)}</div>`;
    page.querySelector('#zoo-feedback').textContent = message;
    wild?.stop();
    visibilityChanged();
    page.querySelectorAll('[data-portrait]').forEach(canvas => ZooWild.draw(canvas, canvas.dataset.portrait, '', 0));
    wild = ZooWild.has(selected) ? ZooWild.mount(page.querySelector('.zoo-stage'), selected, activity) : null;
    if (previousPose !== 'none' && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      page.querySelector('.zoo-roam').animate([{ transform: previousPose }, { transform: 'none' }], { duration: 600, easing: 'ease-out' });
    }
  }
  function updateLight() {
    if (document.hidden) return;
    const scene = document.getElementById('zoo-resident');
    const light = Daylight.update(scene);
    if (!light) return;
    scene.style.setProperty('--z-arc', light.arc);
    scene.style.setProperty('--z-altitude', light.altitude);
    scene.style.setProperty('--z-direction', light.direction);
  }
  function visibilityChanged() {
    updateLight();
    root()?.querySelector('.zoo-stage')?.classList.toggle('zoo-paused', document.hidden);
    if (playback) tick();
  }
  function releaseHold() {
    const stage = root().querySelector('.zoo-stage');
    if (stage) delete stage.dataset.held;
  }
  function resetLook() {
    const stage = root().querySelector('.zoo-stage');
    stage?.style.setProperty('--look-x', '0px'); stage?.style.setProperty('--look-y', '0px');
    releaseHold();
  }
  function lookAround(event) {
    if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const stage = event.target.closest('.zoo-stage');
    if (!stage || stage.dataset.unlocked !== 'true') { resetLook(); return; }
    const bounds = stage.getBoundingClientRect();
    stage.style.setProperty('--look-x', ((event.clientX - bounds.left) / bounds.width * 2 - 1) * 5 + 'px');
    stage.style.setProperty('--look-y', ((event.clientY - bounds.top) / bounds.height * 2 - 1) * 3 + 'px');
  }
  function greet() {
    const stage = root().querySelector('.zoo-stage');
    if (!stage || activity || !owns(Store.farm(), selected) || stage.dataset.petting) return;
    stage.dataset.petting = 'true';
    Sound.sfx('tap');
    App.after(() => { if (stage.isConnected) delete stage.dataset.petting; }, 2200);
  }
  function focusAction(action) {
    root().querySelector(`[data-zoo-action="${action}"]:not(:disabled)`)?.focus({ preventScroll: true });
  }
  function charge(farm, id, action) {
    const price = ANIMALS[id].prices[action];
    const resident = owns(farm, id);
    if (!price || farm.coins < price || (action === 'admit' ? resident : !resident)) return false;
    farm.coins -= price;
    if (action === 'admit') (farm.zoo ||= {})[id] = true;
    return true;
  }
  function pay(action) {
    let accepted;
    Store.farm(farm => { accepted = charge(farm, selected, action); });
    if (!accepted) return;
    const animal = ANIMALS[selected];
    confirming = false;
    if (action === 'admit') {
      message = animal.name + '入住啦！';
      render();
      focusAction('feed');
      Sound.speak(animal.english);
      return;
    }
    activity = action;
    const prey = currentPrey();
    message = action === 'feed' ? (prey ? '狮子在追' + prey.name : animal.name + '在吃' + animal.food) : '';
    render(true);
    Sound.stop();
    Sound.init();
    startPlayback(animal, prey);
  }
  function finishActivity(action, text) {
    const button = root().querySelector(`[data-zoo-action="${action}"]`);
    const restoreFocus = document.activeElement === document.body || document.activeElement === button;
    activity = '';
    message = text;
    render();
    if (restoreFocus) focusAction(action);
  }
  function stopPlayback() {
    if (playback) {
      cancelAnimationFrame(playback.frame);
      playback.score?.stop();
    }
    playback = null;
    Sound.stopZoo();
  }
  function startPlayback(animal, prey) {
    const page = root();
    playback = {
      animal, prey, elapsed: 0, lastTick: performance.now(), active: !document.hidden, phase: -1, cycle: -1, nextCue: 0,
      stage: page.querySelector('.zoo-stage'), progress: page.querySelector('#zoo-show-progress'),
      timeLabel: page.querySelector('#zoo-show-time'), actLabel: page.querySelector('#zoo-show-act'),
      labels: [...page.querySelectorAll('[data-act]')],
      score: activity === 'show' || wild ? Sound.playZooScore(selected + (activity === 'feed' ? '-feed' : '')) : null,
    };
    tick();
  }
  function tick() {
    const track = playback;
    if (!track) return;
    const now = performance.now();
    if (track.active) track.elapsed += now - track.lastTick;
    track.lastTick = now;
    track.active = !document.hidden;
    cancelAnimationFrame(track.frame);
    const seconds = track.elapsed / 1000;
    track.hasScore = track.score?.sync(seconds, !track.active);
    if (!track.active) return;
    track.frame = requestAnimationFrame(tick);
    wild?.paint(seconds);
    if (activity === 'feed') updateMeal(track, seconds);
    else updateShow(track, seconds);
  }
  function updateMeal(track, seconds) {
    const duration = feedDuration(track.prey) / 1000;
    if (seconds >= duration) {
      if (track.prey) preyIndex = (preyIndex + 1) % LION_PREY.length;
      stopPlayback();
      finishActivity('feed', track.prey ? '狮子抓住' + track.prey.name + '啦！' : track.animal.name + '吃完啦！');
      return;
    }
    if (wild && track.hasScore) return;
    const cues = MEALS[selected] || [[0, 'swoosh'], [2.5, 'chew', 'bite']];
    let sound;
    while (track.nextCue < cues.length && seconds >= cues[track.nextCue][0]) {
      const [, cue, beat] = cues[track.nextCue++];
      sound = cue;
      if (beat) track.stage.dataset.mealBeat = beat;
    }
    if (seconds >= duration - .68 && track.stage.dataset.mealBeat !== 'happy') {
      track.stage.dataset.mealBeat = 'happy';
      sound = 'chime';
    }
    if (sound) Sound.zooCue(sound);
  }
  function updateShow(show, seconds) {
    if (show.cheerUntil && seconds >= show.cheerUntil) {
      delete show.stage.dataset.cheering;
      show.cheerUntil = 0;
    }
    if (seconds >= SHOW_DURATION) {
      stopPlayback();
      finishActivity('show', '表演结束');
      Sound.zooCue('chime');
      return;
    }
    show.progress.value = seconds;
    const second = Math.floor(seconds);
    if (show.second !== second) {
      show.second = second;
      show.timeLabel.textContent = second + ' / ' + SHOW_DURATION + ' 秒';
    }
    let phase = show.phase;
    while (phase + 1 < PHASES.length && seconds >= PHASES[phase + 1].at) phase++;
    if (phase !== show.phase) {
      Sound.stopZoo();
      show.phase = phase;
      show.cycle = -1;
      show.stage.dataset.phase = PHASES[phase].id;
      show.actLabel.textContent = show.animal.acts[phase];
      show.labels.forEach((label, index) => label.classList.toggle('current', phase === index));
    }
    if (wild && show.hasScore) return;
    const [cue, period] = SHOW_CUES[selected]?.[phase] || ['chime', 4];
    const cycle = Math.floor((seconds - PHASES[phase].at) / period);
    if (cycle !== show.cycle) {
      show.cycle = cycle;
      Sound.zooCue(cue);
    }
  }
  function onClick(event) {
    const button = event.target.closest('button, [data-zoo-action="pet"]');
    if (!button || button.disabled) return;
    const id = button.dataset.zooAnimal, action = button.dataset.zooAction;
    if (action === 'farm') { App.show('farm'); return; }
    if (action === 'words') { App.show('words'); return; }
    if (action === 'listen') { Sound.speak(ANIMALS[selected].english); return; }
    if (action === 'cheer' && playback && activity === 'show' && !playback.stage.dataset.cheering) {
      playback.cheerUntil = playback.elapsed / 1000 + 1.1;
      playback.stage.dataset.cheering = 'true';
      Sound.zooCue('cheer');
      return;
    }
    if (activity) return;
    const zone = ZONES[button.dataset.zooZone];
    if (zone) {
      if (zone.ids.includes(selected)) return;
      const farm = Store.farm();
      selected = zone.ids.find(key => owns(farm, key)) || zone.ids[0];
      confirming = false;
      message = '';
      render();
      root().querySelector('.zoo-zones [aria-pressed="true"]').focus({ preventScroll: true });
      return;
    }
    if (action === 'pet') { greet(); return; }
    if (id) {
      selected = id; confirming = false; message = '';
      render();
      root().querySelector(`[data-zoo-animal="${id}"]`).focus({ preventScroll: true });
    } else if (action === 'admit' || action === 'cancel') {
      confirming = action === 'admit';
      message = confirming ? '把' + ANIMALS[selected].name + '带回动物园？' : '';
      render();
      focusAction(confirming ? 'cancel' : 'admit');
    } else if (action === 'confirm' && confirming) pay('admit');
    else if (action === 'feed' || action === 'show') pay(action);
  }
  return { enter, leave };
})();
