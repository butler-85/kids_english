/* Local wall time for outdoor scenes. Animation playback keeps its own monotonic clock. */
const Daylight = (() => {
  const names = { dawn: '清晨', day: '白天', dusk: '傍晚', night: '夜晚' };

  function update(scene, now = Date.now()) {
    const date = new Date(now), hour = date.getHours(), minute = date.getMinutes();
    const clock = [hour, minute].map(n => String(n).padStart(2, '0')).join(':');
    const face = scene.querySelector('.scene-clock');
    const time = face.querySelector('time');
    if (time.dateTime === clock) return;

    const phase = hour < 5 || hour >= 19 ? 'night' : hour < 8 ? 'dawn' : hour < 17 ? 'day' : 'dusk';
    scene.dataset.light = phase;
    face.querySelector('b').textContent = names[phase];
    time.dateTime = clock;
    time.textContent = clock;
    // Sunrise at 05:00 and sunset at 19:00. The moon's arc wraps at midnight.
    const h = hour + minute / 60;
    const arc = phase === 'night' ? ((h + 5) % 24) / 10 : (h - 5) / 14;
    return { arc, altitude: Math.sin(arc * Math.PI), direction: Math.cos(arc * Math.PI) };
  }

  return { update };
})();
