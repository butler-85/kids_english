/* One connected farm. World coordinates stay independent of the camera and the saved farm. */
const FarmMap = (() => {
  const DROP_AREAS = {
    egg: { x: 380, y: 220, width: 380, height: 276, cols: 6, rows: 5 },
    honey: { x: 980, y: 150, width: 630, height: 140, cols: 10, rows: 3 },
    pearl: { x: 1035, y: 875, width: 560, height: 260, cols: 9, rows: 5, pond: true },
    milk: { x: 420, y: 740, width: 350, height: 140, cols: 6, rows: 3 },
    wool: { x: 120, y: 975, width: 600, height: 140, cols: 9, rows: 3 },
  };
  function dropSpots(item, needed) {
    const area = DROP_AREAS[item];
    let factor = 0, points, spacing;
    do {
      factor++; points = [];
      const cols = area.cols * factor, rows = area.rows * factor;
      spacing = Math.min(area.width / (cols - 1) - 4 / factor, area.height / (rows - 1) - 2 / factor);
      for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
        const x = area.x + col * area.width / (cols - 1), y = area.y + row * area.height / (rows - 1);
        if (area.pond && ((x - 1315) / 330) ** 2 + ((y - 1005) / 150) ** 2 > 1) continue;
        // Mix the cell index so the first few drops spread out instead of forming rows.
        let seed = Math.imul(row * cols + col + 1, 0x45d9f3b);
        seed = Math.imul(seed ^ (seed >>> 16), 0x45d9f3b);
        seed = (seed ^ (seed >>> 16)) >>> 0;
        points.push({ x: x + ((seed % 5) - 2) / factor, y: y + ((seed % 3) - 1) / factor, order: seed });
      }
    } while (points.length < needed);
    return { unit: Math.max(1, 62 / spacing), points: points.sort((a, b) => a.order - b.order) };
  }
  function layout(animals, drops = []) {
    const counts = { land: 0, bee: 0, fish: 0 };
    animals.forEach(a => counts[FarmMotion.habitatFor(a.type)]++);
    const scatter = Object.fromEntries(Object.keys(DROP_AREAS).map(item => [item, dropSpots(item, Math.max(0, ...drops.filter(d => d.item === item).map(d => d.slot + 1)))]));
    const unit = Math.max(1, Math.sqrt(counts.land / 30), Math.sqrt(counts.bee / 12), Math.sqrt(counts.fish / 6), ...Object.values(scatter).map(s => s.unit));
    const box = (x, y, width, height) => ({ x: x * unit, y: y * unit, width: width * unit, height: height * unit });
    const land = box(65, 195, 760, 950), flowers = box(950, 115, 660, 220), pond = box(995, 855, 640, 300);
    const barn = box(80, 180, 250, 235);
    return { width: 1760 * unit, height: 1240 * unit, unit,
      habitats: { land: { ...land, obstacles: [barn] }, bee: flowers, fish: { ...pond, pond: true } },
      homes: { chick: box(390, 240, 330, 220), hen: box(390, 240, 330, 220), cat: box(120, 755, 320, 220), dog: box(405, 815, 320, 220),
        cow: box(310, 725, 415, 240), sheep: box(140, 920, 470, 220), shell: box(1110, 1040, 410, 90) },
      zones: { yard: box(90, 160, 700, 430), field: box(1000, 360, 500, 350), pets: box(85, 685, 740, 460), pond },
      dropSpots: Object.fromEntries(Object.entries(scatter).map(([item, s]) => [item, s.points.map(p => ({ x: p.x * unit, y: p.y * unit }))])),
      plots: Array.from({ length: 12 }, (_, i) => ({ x: (1025 + (i % 3) * 145) * unit, y: (350 + Math.floor(i / 3) * 90) * unit, width: 124, height: 82 })) };
  }
  // Keep the sky on the camera frame. The shadows below move in world coordinates.
  const phaseNames = { dawn: '清晨', day: '白天', dusk: '傍晚', night: '夜晚' };
  function sky() {
    const cloud = `<path d="M10 28C-3 28-3 13 12 13C15-2 38-4 43 11C51 5 64 11 64 19C78 17 82 28 69 28Z"/>`;
    return `<div class="farm-sky">
      <svg aria-hidden="true" viewBox="0 0 1000 100" preserveAspectRatio="none" class="farm-hills">
        <g class="farm-clouds">
          <g transform="translate(87 12) scale(1.65 1.05)">${cloud}</g><g transform="translate(630 14) scale(1.05 .66)">${cloud}</g>
          <g transform="translate(816 4) scale(1.72 1.08)">${cloud}</g>
          <path d="M234 41h112q9 3 0 6H234q-11-3 0-6M458 25h65q8 2 0 5h-65q-8-3 0-5"/>
        </g>
      </svg>
      <div class="farm-stars" aria-hidden="true">${Array.from({length:32}, (_, i) =>
        `<i style="left:${(i*37+3)%100}%;top:${(i*17+5)%63}%;animation-delay:-${i%7*.4}s"></i>`).join('')}</div>
      <div class="farm-orbit" aria-hidden="true">
        <svg class="farm-sun" viewBox="-40 -40 80 80">
          <path d="M0-29V-36M0 29V36M29 0H36M-29 0H-36M21 21l5 5m-47-5-5 5m5-47-5-5m47 5 5-5" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
          <circle r="23" fill="currentColor"/>
        </svg>
        <svg class="farm-moon" viewBox="-32 -32 64 64">
          <path d="M7-24A25 25 0 1 0 25 10A22 22 0 0 1 7-24" fill="#fff5c8"/>
          <path d="M20-19l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" fill="#fffbe8"/>
        </svg>
      </div>
      <svg aria-hidden="true" viewBox="0 0 1000 100" preserveAspectRatio="none" class="farm-hills">
        <path fill="var(--ridge)" d="M0 56Q73 27 167 62T352 65Q403 44 486 66Q530 74 612 53Q646 44 694 62T806 61Q917 34 1000 59V100H0Z"/>
        <path fill="var(--hill)" d="M0 75Q107 44 220 75Q270 87 334 81Q485 52 545 70T730 76Q830 70 910 68T1000 76V100H0Z"/>
        <path fill="var(--verge)" d="M0 84Q68 61 186 78T479 87Q615 62 748 87Q794 93 850 83Q945 58 1000 83V100H0Z"/>
      </svg>
      <svg aria-hidden="true" class="farm-windmill" viewBox="0 0 132 70">
        <path fill="currentColor" d="M0 66L9 47H5L14 29L24 47H20L30 66M22 67L36 42L50 67M97 66L105 48H101L112 27L123 48H119L130 66"/>
        <path d="M49 66L56 31H76L83 66" fill="var(--mill)"/>
        <path fill="currentColor" d="M48 33L66 16L84 33ZM62 66V54a4 4 0 0 1 8 0v12"/>
        <g class="farm-sails" fill="currentColor">
          <path d="M65 31V4h6v18h-4v9ZM66 30h27v6H75v-4h-9ZM67 31v27h-6V40h4v-9ZM66 32H39v-6h18v4h9Z"/>
          <circle cx="66" cy="31" r="4" stroke="var(--mill)" stroke-width="2"/>
        </g>
      </svg>
      <div class="farm-time"><b></b><time></time></div>
    </div>`;
  }
  function updateLight(now = Date.now()) {
    if (!viewport) return;
    const scene = viewport.parentElement;
    const date = new Date(now), hour = date.getHours(), minute = date.getMinutes();
    const clock = [hour, minute].map(n => String(n).padStart(2, '0')).join(':');
    const time = scene.querySelector('time');
    if (time.dateTime === clock) return;
    const phase = hour < 5 || hour >= 19 ? 'night' : hour < 8 ? 'dawn' : hour < 17 ? 'day' : 'dusk';
    if (scene.dataset.light !== phase) {
      scene.dataset.light = phase;
      scene.querySelector('.farm-time b').textContent = phaseNames[phase];
    }
    time.dateTime = clock;
    time.textContent = clock;
    // The sun crosses the field from 05:00 to 19:00. The moon's arc wraps at midnight.
    const h = hour + minute / 60;
    const arc = phase === 'night' ? ((h + 5) % 24) / 10 : (h - 5) / 14;
    const altitude = Math.sin(arc * Math.PI), direction = Math.cos(arc * Math.PI);
    scene.style.setProperty('--orbit-x', (10 + 78 * arc) + '%');
    scene.style.setProperty('--orbit-y', (58 - 22 * altitude) + '%');
    scene.style.setProperty('--shadow-skew', (direction * 48) + 'deg');
    scene.style.setProperty('--shadow-height', (.76 - .54 * altitude).toFixed(3));
    scene.style.setProperty('--shadow-offset', (direction * 17) + 'px');
  }
  function art(map) {
    const trees = [[85,90],[330,70],[710,95],[1650,110],[1690,530],[80,1170],[720,1175],[1680,1190]];
    // Separate west/east junctions leave room for all four crop rows above the east road.
    // The barn approach joins from below, without cutting through the chick lawn.
    const roads = 'M870-20C850 200 890 420 870 640S850 1040 885 1260M-20 620Q380 560 870 620M865 780H1780M205 405V600';
    const tree = (x,y,i) => `<g transform="translate(${x} ${y})"><path d="M0 0v65" stroke="var(--bark)" stroke-width="16"/><circle cx="-24" cy="-8" r="40" fill="var(--leaf-dark)"/><circle cx="25" cy="-18" r="45" fill="var(--leaf)"/><circle cy="-40" r="42" fill="var(--leaf-light)" opacity="${i % 2 ? 1 : .87}"/>
      <path d="M-28-55Q-21-69-3-68" stroke="#fff8cd" stroke-width="7" stroke-linecap="round" fill="none" opacity=".3"/></g>`;
    const lights = [[350,540],[810,695],[970,705],[1540,700],[979,995],[1615,1110],[150,755]];
    return `<svg class="connected-landscape" viewBox="0 0 1760 1240" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <pattern id="map-grass" width="94" height="78" patternUnits="userSpaceOnUse"><path d="m17 40 5-7 4 9m43 20 4-8 6 7" stroke="var(--verge)" stroke-width="3" fill="none" opacity=".7"/></pattern>
        <linearGradient id="map-sunbeams" x2="100%" y2="52%">
          <stop stop-color="#fff8cb" stop-opacity=".78"/><stop offset=".32" stop-color="#ffedb1" stop-opacity=".07"/>
          <stop offset=".36" stop-color="#fffbd7" stop-opacity=".27"/><stop offset=".42" stop-color="#fff8bb" stop-opacity=".07"/>
          <stop offset=".66" stop-color="#ffddac" stop-opacity="0"/><stop offset="1" stop-color="#524281" stop-opacity=".32"/>
        </linearGradient>
        <linearGradient id="map-water" x2="0%" y2="100%"><stop stop-color="var(--water)"/><stop offset="1" stop-color="var(--water-deep)"/></linearGradient>
        <radialGradient id="map-glow"><stop stop-color="#fffac0"/><stop offset=".28" stop-color="#ffd26f" stop-opacity=".58"/><stop offset="1" stop-color="#ffb841" stop-opacity="0"/></radialGradient>
        <radialGradient id="map-glint"><stop stop-color="var(--glint)" stop-opacity=".65"/><stop offset="1" stop-color="var(--glint)" stop-opacity="0"/></radialGradient>
      </defs>
      <rect width="1760" height="1240" rx="65" fill="var(--grass)"/><rect width="1760" height="1240" fill="url(#map-grass)"/>
      <path data-terrain="yard" d="M365 215Q555 185 755 230L755 490Q565 520 365 490Z" fill="var(--lawn)"/><ellipse data-terrain="meadow" cx="415" cy="935" rx="370" ry="225" fill="var(--lawn)"/>
      <rect data-terrain="garden" x="985" y="325" width="495" height="390" rx="28" fill="var(--verge)"/><path data-terrain="flowers" d="M972 130Q1250 85 1630 150L1620 340Q1270 315 970 300Z" fill="var(--flowers)"/>
      <path data-map-road d="${roads}" stroke="var(--verge)" stroke-width="92" fill="none" stroke-linejoin="round"/>
      <path d="${roads}" stroke="var(--road)" stroke-width="76" fill="none" stroke-linejoin="round"/>
      <g fill="var(--shadow)">
        <g transform="translate(80 415)"><path class="map-shadow" d="M0 0H250V125L125 210 0 125Z"/></g>
        ${trees.map(([x,y])=>`<g transform="translate(${x} ${y+65})"><g class="map-shadow"><path d="M-8 0H8V75H-8Z"/><ellipse cy="99" rx="64" ry="47"/></g></g>`).join('')}
      </g>
      <g transform="translate(80 180)">
        <path d="M0 70h250v165H0" fill="var(--barn)"/><path d="m-20 75 145-105L270 75Z" fill="var(--roof)" stroke="var(--fence)" stroke-width="9" stroke-linejoin="round"/><rect x="83" y="125" width="85" height="110" rx="5" fill="var(--bark)"/><path d="m90 133 69 92m0-92-69 92" stroke="var(--fence)" stroke-width="6"/>
        <circle class="map-lamp" cx="125" cy="67" r="100" fill="url(#map-glow)"/>
        <rect x="101" y="46" width="48" height="43" rx="6" fill="var(--window)"/><path d="M125 48v40m-22-20h44" stroke="var(--bark)" stroke-width="5"/></g>
      <ellipse data-terrain="pond" cx="1315" cy="1005" rx="348" ry="165" fill="var(--verge)"/><ellipse cx="1315" cy="1005" rx="320" ry="150" fill="var(--water-deep)"/><ellipse cx="1315" cy="1001" rx="304" ry="138" fill="url(#map-water)"/>
      <g class="pond-reflection">
        <ellipse rx="132" ry="117" fill="url(#map-glint)"/>
        <path d="M-27-74H21M-48-56H50M-8-37H30M-54-16H8M26-16H48M-17 9H61M-34 32H3M-4 57H23" stroke="var(--glint)" stroke-width="6" stroke-linecap="round" opacity=".82"/>
      </g>
      <g stroke="var(--glint)" stroke-width="5" stroke-linecap="round"><path d="M1110 925h80m185 180h85m-220-100h55m200-95h55"/></g><g fill="var(--leaf-dark)"><ellipse cx="1530" cy="1115" rx="35" ry="18"/><ellipse cx="1120" cy="1095" rx="29" ry="15"/></g><path d="m1520 1108 10-25 14 25" fill="#edc8ba"/>
      <g stroke="var(--fence)" stroke-width="9" stroke-linecap="round"><path d="M380 175h370M100 690h220m220 0h255M960 110h180m220 0h260"/>${[380,450,520,590,660,730].map(x=>`<path d="M${x} 155v42"/>`).join('')}${[100,170,240,540,610,680,750].map(x=>`<path d="M${x} 670v45"/>`).join('')}</g>
      ${trees.map(([x,y],i)=>tree(x,y,i)).join('')}
      ${Array.from({length:30},(_,i)=>{const x=970+(i*137)%650,y=145+(i*47)%145;return `<g transform="translate(${x} ${y})"><path d="M0 0v16" stroke="#7f9a64" stroke-width="4"/><circle r="8" fill="${i%2?'#fff4d5':'#e4b99c'}"/><circle r="3" fill="#d8b763"/></g>`;}).join('')}
      <g fill="#fff4d2">${Array.from({length:22},(_,i)=>`<circle cx="${115+(i*151)%610}" cy="${755+(i*63)%335}" r="4"/>`).join('')}</g>
      <rect class="map-sunbeams" width="1760" height="1240" rx="65" fill="url(#map-sunbeams)"/>
      <g class="map-lamp">
        ${lights.map(([x,y])=>`<g transform="translate(${x} ${y})">
          <circle r="104" fill="url(#map-glow)"/><path d="M0 0V29" stroke="var(--bark)" stroke-width="8"/>
          <rect x="-10" y="-13" width="20" height="25" rx="6" fill="#fff5af" stroke="#98553b" stroke-width="3"/>
          <path d="M-16-11L0-24L16-11Z" fill="var(--roof)"/>
        </g>`).join('')}
      </g>
      <g class="map-fireflies">
        ${Array.from({length:26}, (_,i) => `<g transform="translate(${77+i*179%1590} ${148+i*307%966})">
          <g style="animation-delay:-${i%9*.7}s"><circle r="19" fill="url(#map-glow)"/><circle r="4" fill="#fffec4"/></g>
        </g>`).join('')}
      </g>
      </svg>`;
  }
  let viewport = null, world = null, map = null, cleanup = [], camera = null, profile = null;
  let gesture = null, suppressClick = false, dragging = false;
  const pointers = new Map();
  const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
  function limits() { return { min: Math.min(viewport.clientWidth / map.width, viewport.clientHeight / map.height) * .97, max: 1.5 }; }
  function apply() {
    if (!viewport || !camera) return;
    const w = viewport.clientWidth, h = viewport.clientHeight;
    camera.scale = clamp(camera.scale, limits().min, limits().max);
    camera.x = map.width * camera.scale <= w ? (w - map.width * camera.scale) / 2 : clamp(camera.x, w - map.width * camera.scale, 0);
    camera.y = map.height * camera.scale <= h ? (h - map.height * camera.scale) / 2 : clamp(camera.y, h - map.height * camera.scale, 0);
    world.style.transform = `translate3d(${camera.x}px,${camera.y}px,0) scale(${camera.scale})`;
    const box = viewport.querySelector('.mini-camera');
    if (box) { box.style.cssText = `left:${Math.max(0,-camera.x/camera.scale/map.width)*100}%;top:${Math.max(0,-camera.y/camera.scale/map.height)*100}%;width:${Math.min(1,w/camera.scale/map.width)*100}%;height:${Math.min(1,h/camera.scale/map.height)*100}%`; }
  }
  function center(x,y,scale=camera?.scale || .9) {
    if (!viewport) return;
    camera = { x: viewport.clientWidth/2-x*scale, y: viewport.clientHeight/2-y*scale, scale }; apply();
  }
  function zoom(factor, x, y) {
    if (!viewport) return;
    x ??= viewport.clientWidth/2; y ??= viewport.clientHeight/2;
    const scale = clamp(camera.scale*factor, limits().min, limits().max);
    const wx=(x-camera.x)/camera.scale, wy=(y-camera.y)/camera.scale;
    camera = { x:x-wx*scale, y:y-wy*scale, scale }; apply();
  }
  function overview() { if (viewport) center(map.width/2,map.height/2,limits().min); }
  function focusZone(zone) {
    if (!viewport || !map.zones[zone]) return;
    const z=map.zones[zone];
    const scale = zone === 'field' ? Math.min(1,viewport.clientWidth/(z.width+24),viewport.clientHeight/(z.height+30)) : .9;
    center(z.x+z.width/2,z.y+z.height/2,scale);
  }
  function focusAnimal(uid) {
    const a=FarmLife.state().actors.find(a=>a.uid===uid);
    if (a) center(a.x+a.width/2,a.y+a.height/2,.95);
  }
  function focusProduct(item, id) {
    const drop = [...(world?.querySelectorAll('[data-pickup]') || [])].find(el => el.dataset.pickup === item && (id == null || el.dataset.dropId === String(id)));
    if (drop) center(parseFloat(drop.style.left), parseFloat(drop.style.top), .95);
    return drop;
  }
  function setDragging(on) { if (dragging===on) return; dragging=on; viewport?.classList.toggle('is-dragging',on); document.dispatchEvent(new CustomEvent('farm-camera-drag',{detail:on})); }
  function detach() {
    cleanup.forEach(fn=>fn()); cleanup=[]; pointers.clear(); gesture=null; suppressClick=false;
    setDragging(false); viewport=null; world=null; map=null;
  }
  function stop() { detach(); camera=null; profile=null; }
  function mount(nextMap, profileId, initialUid) {
    detach(); if (profile!==profileId) { camera=null; profile=profileId; }
    map=nextMap; viewport=document.getElementById('farm-map-viewport'); world=document.getElementById('farm-map-world');
    updateLight();
    if (!camera) { camera={x:0,y:0,scale:.9}; if (viewport.clientWidth>=700) overview(); else { focusZone('yard'); focusAnimal(initialUid); } }
    apply();
    function down(e) {
      if (e.button !== 0) return;
      suppressClick=false;
      const control=e.target.closest('.map-controls button, .farm-minimap, .map-guide');
      if (control && e.pointerType !== 'touch') return;
      pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if (pointers.size===1) gesture={x:e.clientX,y:e.clientY,cx:camera.x,cy:camera.y,control:!!control,target:control || e.target.closest('.farm-animal button, [data-plot], [data-pickup]')};
      else {
        const [a,b]=[...pointers.values()], r=viewport.getBoundingClientRect(), x=(a.x+b.x)/2-r.x,y=(a.y+b.y)/2-r.y;
        gesture={pinch:true,distance:Math.hypot(a.x-b.x,a.y-b.y),scale:camera.scale,wx:(x-camera.x)/camera.scale,wy:(y-camera.y)/camera.scale}; setDragging(true);
      }
    }
    function move(e) {
      if (!pointers.has(e.pointerId) || !gesture) return;
      pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if (gesture.control) return;
      if (gesture.pinch && pointers.size>=2) {
        const [a,b]=[...pointers.values()],r=viewport.getBoundingClientRect(),x=(a.x+b.x)/2-r.x,y=(a.y+b.y)/2-r.y;
        const scale=clamp(gesture.scale*Math.hypot(a.x-b.x,a.y-b.y)/Math.max(1,gesture.distance),limits().min,limits().max);
        camera={x:x-gesture.wx*scale,y:y-gesture.wy*scale,scale}; apply(); e.preventDefault(); return;
      }
      if (gesture.pinch) return;
      const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
      if (!dragging && Math.hypot(dx,dy)<8) return;
      setDragging(true); camera.x=gesture.cx+dx; camera.y=gesture.cy+dy; apply(); e.preventDefault();
      try { viewport.setPointerCapture(e.pointerId); } catch (_) {}
    }
    function up(e) {
      if (!pointers.has(e.pointerId)) return;
      const tap = e.type==='pointerup' && e.pointerType==='touch' && !dragging && !gesture?.pinch && gesture?.target
        && Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)<8 ? gesture.target : null;
      pointers.delete(e.pointerId); suppressClick=dragging || gesture?.pinch || gesture?.control || !!tap;
      try { if(viewport.hasPointerCapture(e.pointerId)) viewport.releasePointerCapture(e.pointerId); } catch (_) {}
      if (!pointers.size) { gesture=null; setDragging(false); }
      // Touch activation is tied to this completed tap, independent of delayed compatibility clicks.
      if(tap?.isConnected) { e.preventDefault(); tap.click(); }
    }
    function click(e) { if (suppressClick && e.detail!==0) { suppressClick=false; e.preventDefault(); e.stopImmediatePropagation(); } }
    function wheel(e) { if(e.ctrlKey) { const r=viewport.getBoundingClientRect(); zoom(e.deltaY<0?1.12:1/1.12,e.clientX-r.x,e.clientY-r.y); e.preventDefault(); } }
    function key(e) {
      const shift={ArrowLeft:[85,0],ArrowRight:[-85,0],ArrowUp:[0,85],ArrowDown:[0,-85]}[e.key];
      if(shift) { camera.x+=shift[0]; camera.y+=shift[1]; apply(); e.preventDefault(); }
      else if(['+','=','-','0'].includes(e.key)) { e.key==='0'?overview():zoom(e.key==='-'?1/1.2:1.2); e.preventDefault(); }
    }
    function cancelGesture() {
      for (const id of pointers.keys()) { try { if(viewport.hasPointerCapture(id)) viewport.releasePointerCapture(id); } catch (_) {} }
      pointers.clear(); gesture=null; suppressClick=true; setDragging(false);
    }
    function visibility() {
      if (document.hidden) cancelGesture();
      else updateLight();
    }
    const listen=(el,event,fn,opts)=>{el.addEventListener(event,fn,opts);cleanup.push(()=>el.removeEventListener(event,fn,opts));};
    listen(viewport,'pointerdown',down);listen(window,'pointermove',move,{passive:false});listen(window,'pointerup',up);listen(window,'pointercancel',up);
    listen(viewport,'click',click,true);listen(viewport,'wheel',wheel,{passive:false});listen(viewport,'keydown',key);
    listen(window,'blur',cancelGesture);listen(document,'visibilitychange',visibility);
    listen(window,'pageshow',visibility);listen(window,'focus',visibility);
    viewport.querySelector('[data-map="in"]').onclick=()=>zoom(1.25);
    viewport.querySelector('[data-map="out"]').onclick=()=>zoom(.8);
    viewport.querySelector('[data-map="all"]').onclick=overview;
    viewport.querySelector('.farm-minimap').onclick=overview;
    const resize=new ResizeObserver(apply);resize.observe(viewport);cleanup.push(()=>resize.disconnect());
  }
  return { layout, art, sky, updateLight, mount, detach, stop, focusZone, focusAnimal, focusProduct, overview, zoom,
    state:()=>({mounted:!!viewport,dragging,camera:camera?{...camera}:null,width:map?.width||0,height:map?.height||0}) };
})();
