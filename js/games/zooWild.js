/* Original canvas characters. All motion, including contacts, is sampled from the
   same elapsed clock used for music. A thumbnail is one still, never another loop. */
const ZooWild = (() => {
  'use strict';
  let sec, show, feed, light, arc;
  const W = 480,
    H = 286,
    pi = Math.PI,
    tau = pi * 2,
    { sin, cos, abs, sqrt, pow } = Math;
  let c;
  const ink = '#203a43',
    ivory = '#fff7d5',
    gold = '#ffc146',
    blue = '#58d6db';
  const clamp = (x, l = 0, h = 1) => Math.min(h, Math.max(l, x)),
    lerp = (a, b, t) => a + (b - a) * t;
  function s(t, a, b) {
    const x = clamp((t - a) / (b - a));
    return x * x * (3 - 2 * x);
  }
  const band = (t, a, b, d, e) => s(t, a, b) - s(t, d, e);
  function at(x, y, r, fn, sz = 1, sy = sz) {
    c.save();
    c.translate(x, y);
    if (r) c.rotate(r);
    c.scale(sz, sy);
    fn();
    c.restore();
  }
  function alpha(o, fn) {
    if (o <= 0) return;
    c.save();
    c.globalAlpha *= clamp(o);
    fn();
    c.restore();
  }
  const cache = new Map();
  function path(d) {
    if (d instanceof Path2D) return d;
    if (cache.has(d)) return cache.get(d);
    let p = new Path2D(d);
    if (cache.size < 600) cache.set(d, p);
    return p;
  }
  function shape(p, f, l, w = 2) {
    if (f) {
      c.fillStyle = f;
      c.fill(p);
    }
    if (l) {
      c.strokeStyle = l;
      c.lineWidth = w;
      c.stroke(p);
    }
  }
  function P(d, f, l, w) {
    shape(path(d), f, l, w);
  }
  function E(x, y, a, b, f, l, w, r = 0) {
    if (a <= 0 || b <= 0) return;
    const p = new Path2D();
    p.ellipse(x, y, a, b, r, 0, tau);
    shape(p, f, l, w);
  }
  function C(x, y, a, f, l, w) {
    E(x, y, a, a, f, l, w);
  }
  function line(x, y, X, Y, f, w = 2) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(X, Y);
    c.strokeStyle = f;
    c.lineWidth = w;
    c.stroke();
  }
  function box(x, y, w, h, r, f, l, z) {
    const p = new Path2D();
    p.roundRect(x, y, w, h, r);
    shape(p, f, l, z);
  }
  function txt(a, x, y, size, col, align = 'center', weight = 800) {
    c.fillStyle = col;
    c.textAlign = align;
    c.textBaseline = 'middle';
    c.font = weight + ' ' + size + 'px "Trebuchet MS","Microsoft YaHei",sans-serif';
    c.fillText(a, x, y);
  }
  function grad(y, Y, ...cols) {
    const g = c.createLinearGradient(0, y, 0, Y);
    cols.forEach((v, i) => g.addColorStop(i / (cols.length - 1), v));
    return g;
  }
  function glow(x, y, r, f) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, f);
    g.addColorStop(1, f.slice(0, 7) + '00');
    C(x, y, r, g);
  }
  function star(x, y, a, f = ivory, n = 4, r = 0) {
    if (a <= 0) return;
    const p = new Path2D();
    for (let i = 0; i < n * 2; i++) {
      const d = (i * pi) / n - pi / 2 + r,
        m = (i % 2 ? (n === 4 ? 0.28 : 0.49) : 1) * a;
      p.lineTo(x + cos(d) * m, y + sin(d) * m);
    }
    p.closePath();
    shape(p, f);
  }
  function eye(x, y, r, t, dx = 0, dy = 0, shut = false) {
    if (shut || sec % 3.6 > 3.45) {
      at(x, y, 0, () => P('M-8 2Q0 -7 8 2', null, ink, 3), r / 8);
      return;
    }
    E(x, y, r, r * 1.12, '#fff9eb', ink, 1.3);
    C(x + dx, y + dy, r * 0.75, ink);
    C(x + dx - r * 0.24, y + dy - r * 0.32, r * 0.25, 'white');
  }
  function cheek(x, y, w = 8) {
    E(x, y, w, w * 0.49, '#f5977dcc');
  }
  function spray(x, y, u, n = 12, k = 1, f = '#cafff9') {
    if (u < 0 || u > 1) return;
    alpha(1 - s(u, 0.5, 1), () => {
      for (let i = 0; i < n; i++) {
        const a = (i % 2 ? -1 : 1) * (17 + ((i * 43) % 117)),
          v = 112 + ((i * 47) % 215);
        E(
          x + a * u * k,
          y + (-v * u + 308 * u * u) * k,
          2.6 + (i % 2),
          4 + (i % 4),
          f,
          null,
          0,
          Math.atan2(a, v - 616 * u),
        );
      }
    });
  }
  function spark(x, y, u, col = gold, n = 9, R = 65) {
    if (u < 0 || u >= 1) return;
    for (let i = 0; i < n; i++) {
      let a = (i * tau) / n,
        r = (0.22 + 1.3 * u) * (R - (i % 3) * 8);
      star(x + cos(a) * r, y + sin(a) * r + 23 * u * u, (1 - u) * (7 + (i % 3)), i % 2 ? col : '#fffbd1', 4, u);
    }
  }
  function rings(x, y, u, w = 90) {
    if (u < 0 || u > 1) return;
    alpha(1 - u, () => E(x, y, w * sqrt(u), w * 0.13 * sqrt(u), null, '#e5fff7', 3));
  }
  function leaf(x, y, a, len, f, lineColor) {
    at(
      x,
      y,
      a,
      () => {
        P('M0 0Q-32-41 0-100Q40-40 0 0', f);
        if (lineColor) line(0, 0, 0, -77, lineColor, 2);
      },
      len / 100,
    );
  }
  function reeds(x, y, t, sz = 1) {
    at(
      x,
      y,
      0,
      () => {
        for (let i = 0; i < 7; i++)
          leaf(
            0,
            0,
            (i - 3) * 0.35 + 0.05 * sin(t * pi * 0.5 + i),
            [59, 82, 69, 101, 80, 67, 53][i],
            ['#2b7f74', '#5ba86b', '#59965b', '#428a61', '#347c61', '#80b95b', '#317861'][i],
            '#c4e38966',
          );
      },
      sz,
    );
  }
  function water(y, t, f = '#49bebd', b = '#20778e', o = 1) {
    t = sec;
    alpha(o, () => {
      c.fillStyle = grad(y, 286, f, b);
      c.fillRect(0, y, 480, 290 - y);
      for (let i = 0; i < 24; i++) {
        let X = ((i * 53 + 9) % 476) + sin(pi * t * 0.5 + i) * 8,
          Y = y + 6 + ((i * 23) % (283 - y));
        line(X, Y, X + 10 + (i % 4) * 9, Y, i % 3 ? '#dbfffa58' : '#e7fffc99', 2.5);
      }
    });
  }
  function hill(y, f, shift) {
    c.beginPath();
    c.moveTo(-2, H);
    for (let x = -2; x < 486; x += 6) c.lineTo(x, y + sin(x / 54 + shift) * 14 + cos(x / 29 + shift) * 5);
    c.lineTo(484, H);
    c.fillStyle = f;
    c.fill();
  }
  function sky(t, mode = 0) {
    t = sec;
    const warm = light === 'dusk',
      night = light === 'night';
    const colors = {
      day: ['#69cce8', '#cdede5', '#fff2c9'],
      dawn: ['#96bbeb', '#ffdad4', '#fff0ad'],
      dusk: ['#956cb1', '#fa8c72', '#ffe39a'],
      night: ['#16264e', '#355388', '#75a8b9'],
    };
    c.fillStyle = grad(0, 174, ...colors[light]);
    c.fillRect(0, 0, W, H);
    const x = 62 + 356 * arc,
      y = 102 - 61 * sin(pi * arc);
    glow(x, y, 79, night ? '#b5e9ff90' : '#fff6b8d0');
    C(x, y, 24, night ? '#f9fce5' : warm ? '#fff2b4' : '#ffe880');
    if (night) {
      for (let i = 0; i < 24; i++) star((i * 73) % 480, 13 + ((i * 47) % 84), 2 + sin(i + t * 2));
      C(x + 9, y - 6, 20, '#365684');
    }
    for (let i = 0; i < 3; i++)
      at(
        58 + i * 159 + 10 * sin((t * pi) / 4),
        [36, 67, 23][i],
        0,
        () => P('M-39 0Q-37-11-21-9Q-14-29 4-17Q14-23 21-11Q34-11 38 0Z', night ? '#c7dfff22' : '#fffef0b5'),
        [1, 0.66, 0.57][i],
      );
    hill(112, night ? '#285574' : warm ? '#cd9586' : '#82bcae', 0.3);
    hill(141, night ? '#285574' : warm ? '#ad8264' : '#579e89', 2.5);
  }
  function pond(t, y = 173, warm = 0) {
    sky(t, warm);
    hill(y - 15, warm ? '#abc074' : '#88bd69', 1.3);
    water(y, t, warm ? '#80caba' : '#64cec5', '#247d94');
    for (let j = 0; j < 5; j++) line(353 + j * 4, y + 10 + j * 7, 394 - j * 2, y + 10 + j * 7, '#fff7bc98', 3);
  }
  function pad(x, y, k) {
    at(
      x,
      y,
      0,
      () => {
        E(0, 2, 34, 9, '#166f72');
        P('M-34 0C-32-12 34-12 34 0Q32 6 12 8L5 2L1 9Q-32 9-34 0', '#8bca69');
        line(-21, -3, -6, -5, '#cfeaa4', 2);
      },
      k,
    );
  }
  function lagoonEdge(t) {
    reeds(5, 299, t, 1);
    reeds(482, 300, t, 0.9);
    pad(70, 259, 1);
    pad(419, 271, 0.75);
  }
  function deep(t, dark = false) {
    t = sec;
    dark = dark || light === 'night';
    c.fillStyle = grad(
      0,
      H,
      ...(dark
        ? ['#124464', '#163359', '#121e3c']
        : light === 'dawn'
          ? ['#c8deed', '#48a4b2', '#235878']
          : light === 'dusk'
            ? ['#fb9c78', '#54799a', '#253d69']
            : ['#49cfcb', '#167f9e', '#165077']),
    );
    c.fillRect(0, 0, W, H);
    for (let i = 0; i < 4; i++)
      at(40 + i * 118 + sin(t * pi * 0.25 + i) * 6, 0, 0, () =>
        P('M0 0L-113 250H-31L39 0', grad(0, 246, '#ceffff21', '#ceffff00')),
      );
    for (let i = 0; i < 23; i++) {
      const x = 9 + ((i * 127) % 468) + sin(t * pi * 0.5 + i) * 9,
        y = 271 - ((i * 97 + t * 34) % 272);
      C(x, y, 1.7 + (i % 5), '#adfff11a', '#cbffff66', 1.1);
      C(x - 1, y - 1, 1, '#ddfffaac');
    }
    hill(244, dark ? '#122d41' : '#225168', 0);
    hill(266, dark ? '#0c1e34' : '#18465d', 3);
    for (const x of [0, 34, 455, 478])
      for (let i = 0; i < 3; i++)
        leaf(
          x,
          287,
          (i - 1) * 0.37 + 0.14 * sin(i + (t * pi) / 2),
          63 + ((x + i * 31) % 59),
          dark ? ['#10465a', '#175767', '#0d414b'][i] : ['#2ca79e', '#58c8a3', '#308989'][i],
        );
  }
  function bush(t) {
    sky(t);
    hill(168, '#91c375', 5);
    hill(207, '#c0d981', 2);
    hill(233, '#e8e1a2', 1);
    for (let j = 0; j < 2; j++)
      at(
        j ? 480 : 0,
        0,
        0,
        () => {
          P('M-2 0H31Q28 91 44 132L27 220H-9Z', '#906e4e');
          for (let i = 0; i < 6; i++) {
            C(i * 17, 22 - i * 9, 37 + (i % 2) * 4, i % 2 ? '#569759' : '#3b8662');
            leaf(i * 11, 13, i * 0.19, 40, '#79b45f');
          }
        },
        j ? -1 : 1,
        1,
      );
  }

  function fish(x, y, angle, size = 1) {
    at(
      x,
      y,
      angle,
      () => {
        P('M12 0L31-13L30 14Z', '#f47f59', ink);
        E(0, 0, 20, 12, '#ffaf60', ink);
        P('M-17 4Q0 7 15 2Q0 19-17 4', '#ffe8ac');
        C(-10, -2, 3, ink);
        line(1, -7, 2, 3, ivory, 3);
        line(9, -5, 10, 1, ivory, 3);
      },
      size,
    );
  }
  function shrimp(x, y, angle, size = 1) {
    at(
      x,
      y,
      angle,
      () => {
        P('M-10-5Q-28-5-26-19M-11-3Q-32 1-34-9', null, '#ffdfaa', 1.8);
        P('M-16 3C-19-20 21-18 18 4Q18 18 3 14L8 6Q8 0-7 7Z', '#fa8b63', '#854752');
        P('M8 11L-5 6L-2 18Z', '#ffc386', '#854752');
        C(-9, -4, 3, ink);
        line(0, -10, 0, 2, ivory);
        line(9, -9, 7, 0, ivory);
      },
      size,
    );
  }
  function insect(x, y, size = 1) {
    at(
      x,
      y,
      0,
      () => {
        for (let j of [-1, 1]) E(j * 7, -7, 8, 5, '#faffed', ink, 1, j * sin(sec * 31));
        E(0, 0, 11, 7, ink);
        line(0, -4, 0, 4, gold, 3);
        C(-6, -2, 2, 'white');
      },
      size,
    );
  }
  const pecks = (times) => times.reduce((v, b) => v + band(sec, b - 0.44, b, b + 0.07, b + 0.41), 0);
  function stars(t) {
    if (t < 0) return;
    for (let i = 0; i < 21; i++) {
      let p = (t - i * 0.13) / 2.6;
      if (p >= 0 && p <= 1)
        star(
          15 + ((i * 101) % 450) + sin(p * 8 + i) * 17,
          309 * p - 15,
          8 + sin(6 * p + i) * 3,
          [gold, ivory, '#ff9b86'][i % 3],
          5,
          p * 4,
        );
    }
  }

  function croc(t) {
    pond(t, 178, 1);
    pad(93, 189, 0.86);
    const beat = t < 14 ? 11 : t < 20 ? 17 : 24,
      delta = t - beat;
    const jump = show ? Math.max(0, 1 - delta ** 2) : feed ? 0.67 * band(t, 1.35, 2.42, 2.58, 3.4) : 0;
    const ready = show ? band(delta, -2, -1, 0.9, 1.5) : 0;
    const last = show && t >= 20;
    const lift = feed ? band(t, 1, 1.5, 3.3, 4.1) : 0;
    const x = show
        ? 145 + 64 * s(t, 0, 8) - 64 * s(t, 25, 29) + 13 * sin(t * 2) * (1 - jump)
        : 192 + 10 * sin(1.4 * t),
      y =
        (show ? 225 : 191) -
        (last ? 71 : 53) * jump +
        7 * ready +
        sin(t * pi) * 3 +
        (show ? 13 * sin(t * 1.8) * (1 - jump) : 0) -
        14 * lift;
    const hit = Math.max(0, delta);
    if (show)
      at(344, last ? -17 : 0, -0.56 * sin(hit * 13) * Math.exp(-hit * 1.9), () => {
        line(0, -8, 0, 29, '#785238', 3);
        C(0, 27, 5, last ? gold : '#ff9854', '#a86227');
        C(0, 60, 6, '#bf6626');
        P('M-22 55C-9 48-21 30 0 29C21 30 9 48 22 55Q0 64-22 55Z', last ? '#ffce26' : '#fb8251', '#ae5c27', 3);
        line(-15, 52, 15, 52, '#fff0a7', 3);
        E(-7, 40, 3, 6, '#fff4ba');
      });
    if (show) {
      spark(344, last ? 41 : 58, delta / 0.94, '#fff49c', 11, 67);
      if (last) stars(t - 24);
    }
    E(214, 243, 164, 14, '#14546666');
    at(x, y, -0.49 * jump + 0.15 * ready * (1 - jump), () => {
      const rim = '#315e4b';
      at(-47, 0, 0.22 * sin(t * pi), () => {
        P('M11-28Q-55-16-91 7Q-128 21-146-7Q-117 56-40 34L19 23Z', '#629e52', rim, 3);
        for (let i = 0; i < 4; i++)
          at(-20 - i * 19, -22 + i * 9, -0.3, () => P('M-11 3L-7-9L4-1', '#46804b', rim));
      });
      P('M-65 8Q-65-44 15-41Q51-44 87-19L113 13Q47 52-39 34Q-79 31-65 8Z', '#83be5b', rim, 3);
      for (let i = 0; i < 6; i++)
        at(-55 + i * 20, -39 + abs(i - 3) * 3, 0, () => P('M-9 3L0-9L10 2', '#518c51', rim, 2));
      P('M-37 13Q30 28 89 3L98 18Q39 44-31 32Z', '#e8e993');
      for (let i = 0; i < 6; i++) E(-42 + 16 * i, -17 + (i % 2) * 9, 5, 4, '#4f9253');
      for (let a of [-34, 47])
        at(a, 9, -0.35 + sin(t * pi + a) * 0.37, () =>
          P('M-10 0Q-22 15-12 31Q-9 38 10 37Q23 33 6 25L11 5', '#69a64d', rim, 3),
        );
      at(
        77,
        -8,
        feed ? 0.54 * band(t, 1, 1.92, 2.37, 2.51) + 0.12 * pecks([3.1, 3.8]) : 0.24 * ready * (1 - jump),
        () => {
          P('M-8 1L111-1Q109 32 19 27Q1 27-8 1Z', '#f9e79d', rim, 3);
          P('M8 1L102-3Q89 17 15 13Z', '#a45348');
          for (let i = 0; i < 4; i++) at(23 + i * 20, 11 - i, 0, () => P('M-5 0L0-10L5 0', 'white', '#887553', 1));
        },
      );
      if (feed) {
        let u = s(t, 0.25, 2.48);
        fish(lerp(257, 215, u) - 70 * s(t, 2.04, 2.47), lerp(-90, 18, u) - 30 * 4 * u * (1 - u), -1 + u * 1.6, 1 - s(t, 2.33, 2.55));
      }
      at(77, -8, 0, () =>
        P(
          'M-25-7Q-15-42 7-46Q32-55 39-31Q53-20 79-25Q105-40 112-17Q115 0 70 2L11 5Q-6 6-16-9Z',
          '#91cd60',
          rim,
          3,
        ),
      );
      for (let i = 0; i < 4; i++) at(107 + i * 18, -3 - i, 0, () => P('M-5 0L0 10L6-1', 'white', rim, 1.5));
      E(168, -37, 11, 6, '#9bd468', rim, 2);
      E(170, -37, 4, 2.5, rim);
      eye(96, -43, 11, t, 3, -1);
      cheek(91, -23, 10);
    });
    water(190, t, '#43bdb7', '#21748f', 0.77);
    rings(x, 196, t % 1, 87);
    if (show) {
      spray(177, 194, (delta + 1) / 1.12, 15, 0.87);
      spray(263, 198, (delta - 0.94) / 1.08, 20);
      rings(280, 202, (delta - 1) / 1.3, 165);
    }
    if (feed) {
      spray(263, 198, (t - 2.62) / 1.08, 16);
      spark(327, 86, (t - 2.5) / 0.8);
    }
    lagoonEdge(t);
  }
  function turtle(t) {
    pond(t, 178);
    pad(395, 220, 0.82);
    P('M24 235L57 202Q234 179 424 214L450 249L80 259Z', '#8d593c', '#73432f', 3);
    P('M57 202Q225 186 424 214L402 226Q208 215 38 231Z', '#c38a52');
    line(163, 234, 234, 231, '#d6a064', 3);
    E(407, 232, 28, 20, '#e9b478', '#815036', 3);
    E(406, 232, 16, 12, null, '#b37541', 3);
    E(404, 232, 6, 4, null, '#b37541');
    let walk = show ? s(t, 0, 8) : 1,
      hide = show ? band(t, 9.05, 9.5, 11.2, 12.55) + band(t, 15.05, 15.5, 20.15, 22.12) : 0;
    const chew = feed ? pecks([1.7, 2.5, 3.3]) : 0;
    let x = 171 + 39 * walk,
      y = 172 + 2 * sin(t * pi * 3) * (1 - hide);
    at(x, y, 0, () => {
      const rim = '#305f48';
      P('M-56 10Q-94 22-112 2Q-93 36-43 30Z', '#a7bf5c', rim, 3);
      at(
        108 - 106 * hide + 10 * chew,
        -13 + 4 * hide - 8 * (show ? s(t, 21, 24) : 0) + 5 * chew,
        -0.13 + 0.17 * chew,
        () => {
          P('M-68 14Q-27 18-29-3Q-23-38 12-35Q50-33 47 1Q41 29 7 27Q-18 28-28 38L-63 22Z', '#a1d36b', rim, 3);
          P('M-54 27Q-29 25-21 14Q20 26 42 9Q29 28 4 25Q-18 28-27 37Z', '#ffe895');
          eye(13, -11, 13, t, 3, -4);
          cheek(5, 7, 10);
          P('M24 3Q34 9 44 1', null, rim, 2.6);
          C(37, -5, 2, rim);
        },
      );
      for (let i = 0; i < 2; i++)
        at(
          (i ? 58 : -56) * (1 - 0.47 * hide),
          20 - 21 * hide,
          (i ? 1 : -1) * sin(3 * pi * t) * (show && t < 8 ? 0.34 : 0),
          () => {
            P('M-14-10L-16 16Q-16 29 14 24Q25 20 14 7L12-9Z', '#94c76a', rim, 3);
            for (let j = 0; j < 3; j++) E(2 + j * 6, 20, 2, 3, '#ffeca3');
          },
        );
      P('M-90 12Q-85-76-10-79Q66-86 90 10Z', '#248572', rim, 4);
      for (let i = -1; i <= 1; i++)
        at(
          i * 49,
          -28 + (i ? 9 : 0),
          i * 0.16,
          () => {
            P('M-24-10L-6-28L16-24L26-3L13 17L-14 19Z', '#51ab67', '#19634f', 3);
            P('M-15-9L-4-20L14-17L16-10L-5-14Z', '#acda61');
          },
          i ? 0.82 : 1,
        );
      P('M-91 5Q-4 18 90 5Q102 7 92 20Q-6 46-93 19Q-103 7-91 5Z', '#ffcb60', rim, 3);
      P('M-82 11Q-13 24 78 11', null, '#fff2a4', 4);
    });
    if (feed) {
      let u = s(t, 0, 1.5),
        size = 1 - [1.7, 2.5, 3.3].reduce((v, b) => v + s(t, b, b + 0.17) / 3, 0);
      at(
        lerp(453, x + 154, u),
        y - 7 + 5 * chew,
        0.07 * sin(t * 5),
        () => {
          leaf(0, 0, 1.26, 72, '#258655', '#bcf681');
          leaf(0, 0, 1.78, 66, '#80c644', '#fdffb6');
        },
        size,
      );
      for (let b of [1.7, 2.5, 3.3]) spark(375, 166, (t - b) / 0.5, '#b6e870', 6, 26);
    }
    if (show) {
      let rest = band(t, 22, 24, 28, 29.9);
      const bx = lerp(350 + 66 * cos(pi * t * 0.75), x + 150, rest),
        by = lerp(78 + 35 * sin(pi * t * 0.75) + 46 * hide, y - 51, rest);
      at(bx, by, 0.2 * sin(t * pi * 2), () => {
        for (const side of [-1, 1])
          at(
            0,
            0,
            0,
            () => {
              P('M0 0C13-27 31-27 23-8Q21 0 11 0C31 11 12 22 0 5Z', '#ff975f', '#924663', 2);
              C(14, -10, 4, ivory);
              C(11, 7, 3, '#fc6990');
            },
            side * (0.24 + 0.76 * abs(sin(t * 13))),
            1,
          );
        E(0, 0, 3, 10, ink);
        line(0, -5, 5, -15, ink, 1.5);
        line(0, -5, -5, -15, ink, 1.5);
      });
      spark(360, 121, (t - 24) / 1.3, '#ff95a4', 7, 53);
    }
    lagoonEdge(t);
  }
  function eel(t) {
    deep(t, show);
    const pulse = [10, 14, 18],
      all = show ? s(t, 20, 22) * (0.68 + 0.32 * cos(pi * t)) : 0;
    if (show)
      for (let i = 0; i < 3; i++) {
        let X = 134 + i * 106,
          Y = 62 + sin((pi * t) / 2 + i) * 3,
          start = pulse[i],
          on = s(t, start - 0.12, start + 0.17),
          u = t - start;
        let light = on * 0.72 + 0.28 * all;
        line(X, -5, X, Y - 30, '#5b8ca5', 3);
        box(X - 10, Y - 39, 20, 10, 4, '#92b5c2');
        alpha(light, () => glow(X, Y, 77, '#6df6f6bd'));
        C(X, Y, 33, on > 0.35 ? '#ffed84' : '#224263', on > 0.35 ? '#fff9c6' : '#477898', 3.5);
        txt('EEL'[i], X, Y + 1, 40, on > 0.35 ? '#234757' : '#7492a7');
        spark(X, Y, u / 1.2, '#73edff', 8, 66);
        if (t >= 22) spark(X, Y, ((t - 22) % 2) / 1.2, ivory, 8, 51);
        alpha(band(t, start - 0.4, start - 0.08, start + 0.05, start + 0.46), () => {
          let path = 'M' + X + ' ' + (Y + 32) + 'l-15 21 24 -2 -21 27 18 -4 -14 43';
          P(path, null, '#71efff73', 10);
          P(path, null, ivory, 3);
        });
      }
    const rush = feed ? band(t, 1.52, 2.7, 2.85, 4.5) : 0;
    const x = show ? 237 + 111 * s(t, 0, 18) + 41 * sin(t * 1.25) : 302 + 33 * sin(t * 1.1) + 67 * rush,
      y = 166 + sin(pi * t) * 8 - 46 * rush + (show ? 17 * sin(t * 2) : 0);
    const body = new Path2D(),
      spine = [];

    for (let i = 0; i <= 48; i++) {
      let u = i / 48,
        xx = x - u * 215 + u * 21 * sin(t * pi * 0.5),
        yy = y + u * 25 + sin(u * 8 - 2 * pi * t * 0.75) * 32 * sqrt(u);
      spine.push([xx, yy]);
      if (i) body.lineTo(xx, yy);
      else body.moveTo(xx, yy);
    }
    for (let i = 48; i > 0; i--) {
      let [X, Y] = spine[i],
        r = 23 - 18 * (i / 48) ** 1.7;
      C(X, Y, r + 3, '#15344b');
    }
    for (let i = 48; i > 0; i--) {
      let [X, Y] = spine[i],
        r = 23 - 18 * (i / 48) ** 1.7;
      C(X, Y, r, '#397ea1');
    }
    P(body, null, '#79c2ba', 5);
    for (let i = 5; i < 47; i += 4) {
      let [X, Y] = spine[i];
      C(X, Y, 3.7, '#ffc765');
      if (all) glow(X, Y, 18, '#ffe87a9c');
    }
    at(x, y, 0, () => {
      E(0, 0, 36, 27, '#4e9dbc');
      P('M-29 9Q4 18 34 3Q25 33-8 25Z', '#ffcf75');
      eye(12, -6, 9, t, 1, -2);
      cheek(4, 8);
      P('M20 6Q24 12 33 6', null, ink, 2.4);
      P('M-21 0Q-46 20-23 22Q-10 16-13 0', '#6cc3bb', ink);
    });
    if (feed) {
      const u = s(t, 1.5, 2.7);
      shrimp(
        lerp(437 + sin(t * 7) * 14, x + 26, u),
        lerp(86 + sin(t * 5) * 19, y + 6, u),
        sin(t * 6) * 0.45,
        1 - s(t, 2.55, 2.78),
      );
      spark(x + 30, y, (t - 2.7) / 0.7);
    }
    alpha(all, () => {
      for (let i = 0; i < 5; i++) star(44 + i * 89, 120 + sin(t * pi + i) * 16, 7, '#fffa8c');
    });
  }

  function dolphin(t) {
    sky(t);
    hill(164, '#6da3ae', 1);
    water(176, t, '#3fcacb', '#186697');
    const rim = '#28567a',
      delta = t - (t < 14 ? 11 : t < 20 ? 17 : 24),
      u = clamp((delta + 1.6) / 3.2),
      lift = t >= 20 ? 23 : 0;
    function hoop(front) {
      const ring = new Path2D();
      ring.ellipse(244, 91, 30, 69, -0.13, front ? 0 : pi, front ? pi : tau);
      shape(ring, null, '#3bbccf', 10);
      shape(ring, null, t >= 20 ? gold : t >= 14 ? '#ffd2ef' : '#abffff', 6);
      for (let i = 0; i < 10; i++) {
        let a = (front ? 0 : pi) + ((i + 0.05) * pi) / 10,
          x = 244 + 30 * cos(a) + 8.9 * sin(a),
          y = 91 + 69 * sin(a) - 3.9 * cos(a);
        C(x, y, 6, '#8aedffbd', 'white', 1);
        C(x - 1.2, y - 2, 1.8, 'white');
      }
    }
    function dolphinAt(x, y, angle, size = 1) {
      at(
        x,
        y,
        angle,
        () => {
          at(-71, -2, 0.41 * sin(t * 6), () =>
            P('M3-4Q-11-23-42-22Q-39-10-26-2Q-40 4-49 20Q-17 24 4 6Z', '#448fc7', rim, 2.5),
          );
          P('M-24-18Q-40-52-10-44Q-13-32 15-22Z', '#529ad6', rim, 3);
          P('M-81-7Q-21-55 43-32Q62-25 62-8Q96-7 75 4L59 9Q42 36 1 25Q-39 9-76 7Z', '#61b5e1', rim, 3);
          P('M-68 4Q-18 11 6 4Q36 0 56 4L76 1Q71 5 56 7Q37 33 1 23Q-45 6-68 4Z', '#d4f6ef');
          P('M-38-20Q1-39 32-25', null, '#b4e8f5', 4);
          at(-8, 10, 0.18 * sin(t * 9), () => P('M7 0Q-12 34-40 28Q-27 16-21-2', '#458fc4', rim, 2.5));
          eye(35, -12, 8, t, 2, -0.5);
          cheek(24, 0, 7);
          P('M45-1Q51 6 67 2', null, rim, 2.5);
        },
        size,
      );
    }
    if (show) {
      const drawRing = (front) =>
        alpha(band(delta, -3, -1.9, 0.87, 1.68), () => at(0, -lift, 0, () => hoop(front)));
      drawRing(false);
      if (t < 9.4) {
        let l = s(t, 0, 9.4);
        dolphinAt(
          181 + 88 * sin(t * 1.4) * (1 - l) - 103 * l,
          183 + 27 * sin(t * 1.6) * (1 - l) + 48 * l,
          0.3 * cos(t * 2) - 1.04 * l,
        );
      } else if (delta <= 1.6)
        dolphinAt(
          78 + 332 * u,
          231 - (143 + lift) * 4 * u * (1 - u),
          Math.atan2((572 + 4 * lift) * (2 * u - 1), 332),
        );
      else if (delta < 2.36)
        dolphinAt(410 + (delta - 1.6) * 185, 231 + sin((delta - 1.6) * 2) * 49, 1.01 - 0.8 * s(delta, 1.6, 2.36));
      else if (delta > 0 || delta < -1.6) {
        let up = delta < 0 ? s(delta, -2.85, -1.6) : s(delta, 2.36, 3.85);
        dolphinAt(
          -115 + (t >= 26 ? 308 : 193) * up,
          252 - (t >= 26 ? 99 + 8 * sin(t * 5) : 21) * up,
          -0.17 - 0.88 * up,
        );
      }
      drawRing(true);
    } else {
      const toss = feed ? pecks([1.6, 3.2]) : 0,
        angle = -0.42 - 0.55 * toss;
      const x = 194 + 12 * sin(t * 2),
        y = 168 - 38 * toss + 6 * sin(t * 4);
      dolphinAt(x, y, angle, 1.15);
      if (feed) {
        const flight = clamp((t - 1.6) / 1.6),
          u = s(t, 0, 1.6);
        fish(
          lerp(398, x + 78 * cos(angle), u),
          lerp(22, y + 78 * sin(angle), u) - 120 * 4 * flight * (1 - flight),
          -t * 2.3,
          1 - s(t, 3.1, 3.31),
        );
        spark(244, 62, (t - 1.6) / 0.67);
        spray(190, 177, (t - 3.65) / 1.1);
      }
    }
    water(176, t, '#6ce4df', '#14659e', 0.46);
    line(0, 176, 480, 176, '#aafff2', 3);
    if (show) {
      spark(237, 91 - lift, delta / 1.2, '#ffec85', 13, 118);
      if (t > 26) {
        spray(199, 176, (t - 27.4) / 1.12);
        spark(236, 99, (t - 28) / 1.2);
      }
      for (const [X, k] of [
        [100, -1.52],
        [374, 1.1],
      ]) {
        spray(X, 176, (delta - k) / 1.16, 17);
        rings(X, 178, (delta - k) / 1.47, 97);
      }
    }
    for (let j = 0; j < 12; j++) {
      let a = (j * 77) % 480,
        y = 268 - ((t * 24 + j * 51) % 92);
      C(a, y, 2 + (j % 4), null, '#c6ffffa5', 1);
    }
  }
  function otter(t) {
    sky(t, 1);
    hill(129, '#688f8c', 1);
    water(135, t, '#63cec1', '#217e98');
    let y = 175 + sin(t * pi * 0.75) * 4,
      hit = 0;
    const taps = feed ? [1.35, 2] : show ? [10, 14, 18] : [];
    for (const a of taps) hit += band(t, a - 0.62, a - 0.2, a - 0.14, a + 0.01);
    const open = show ? s(t, 20, 20.99) : feed ? s(t, 2.03, 2.41) : 0,
      r = '#573831';
    at(236, y, 0, () => {
      E(3, 42, 144, 17, '#1e637672');
      P('M36 5Q134 17 182-13Q183 17 103 30L72 29Z', '#784735', r, 3);
      for (let j = 0; j < 2; j++)
        at(
          95 + j * 20,
          16,
          -0.36 + j * 0.22 + sin(t * 5 + j) * 0.25,
          () => {
            P('M-17 0Q-23-53 2-51Q23-52 11 4Z', '#724434', r, 3);
            E(-2, -27, 8, 11, '#d68e70');
            for (let i = -1; i <= 1; i++) C(i * 6 - 3, -41 + abs(i) * 3, 3, '#edb196');
          },
          0.95,
        );
      E(0, 11, 121, 48, '#945735', r, 3);
      E(-13, 3, 98, 35, '#de9e64');
      at(-79, -27, 0.11 * cos(t * pi), () => {
        for (let j of [-1, 1]) {
          C(j * 44, -19, 14, '#92593a', r, 3);
          C(j * 44, -18, 7, '#dfa282');
        }
        E(0, 0, 55, 49, '#a66b44', r, 3);
        E(0, 8, 50, 39, '#f4c48d');
        for (let j of [-1, 1]) {
          eye(j * 24, -6, 8.5, t, 1, -1, hit > 0.9);
          cheek(35 * j, 8);
          E(j * 12, 14, 19, 14, '#ffebbf');
          for (let k = 0; k < 3; k++) line(j * 22, 14 + k * 4, j * (47 + 4 * k), 9 + k * 10, r, 1.4);
        }
        P('M-12 4Q0-1 12 4Q9 15 0 15Q-9 15-12 4', r);
        P('M-10 20Q-5 24 0 17Q6 24 11 20', null, r, 2);
      });
      if (feed || show)
        at(33, -12, 0, () => {
          P('M-36-5Q-20 38 21 20Q35 13 39-5Z', '#e98271', '#884451', 3);
          E(1, -4, 37, 8, '#ffd9ab', '#934b51', 2);
          at(36, -5, open * 1.16, () => {
            P('M0 0Q-28-53-70-9Q-80 0-63 4L-13 4Z', '#fbb3a6', '#9b5365', 3);
            for (let j = 0; j < 4; j++) line(-30, -1, -59 + 11 * j, -15 - 6 * sin((pi * j) / 3), '#de7b81', 2.3);
            C(-9, -3, 5, ivory);
          });
        });
      let clear = open;
      for (let j of [-1, 1])
        line(28 + j * 27, 8, 25 + clear * 72 + j * 24, -45 - hit * 51 + clear * 40, '#79442f', 20);
      at(26 + clear * 72, -46 - hit * 51 + clear * 40, 0.13 + hit * 0.3, () => {
        if (feed || show) {
          P('M-20 2L-15-13L7-17L23-2L17 11L-8 14Z', '#91a4ad', '#4b5a66', 2.5);
          line(-8, -8, 3, -10, '#e5d9bb', 4);
        }
        for (let j of [-1, 1]) {
          E(j * 25, 1, 14, 15, '#a46543', r, 2);
          for (let q = -1; q <= 1; q++) line(24 * j + q * 5, -10, 23 * j + q * 5, -4, '#60392d', 1.7);
        }
      });
      for (const m of taps) spark(34, -44, (t - m) / 0.58, ivory, 6, 38);
      if (feed) {
        let v = s(t, 2.45, 3.4);
        at(
          33 - 112 * v,
          -20 + 13 * v - 44 * 4 * v * (1 - v),
          v * pi,
          () => {
            E(0, 0, 15, 9, '#ffcb83', '#9a5756', 2);
            C(-5, -3, 3, ivory);
          },
          1 - s(t, 3.3, 3.54),
        );
      }
      if (show) {
        const u = clamp((t - 21) / 3),
          bounce = t - 24;
        let px = 33 - 112 * u,
          py =
            -18 -
            15 * u -
            105 * 4 * u * (1 - u) -
            (bounce > 0 ? abs(sin(bounce * 7)) * 13 * Math.exp(-2 * bounce) : 0);
        alpha(s(t, 20.85, 21.1), () => {
          glow(px, py, 28, '#fffbbcc7');
          C(px, py, 11, '#fff3dc', '#d2a8a0', 2);
          C(px + 3, py - 4, 4, 'white');
          star(px + 10, py - 9, 7);
        });
      }
    });
    if (show) spark(158, y - 38, (t - 24) / 0.94, '#ffe2a1');
    water(207, t, '#66c8bc', '#13698c', 0.85);
    for (let j = 0; j < 3; j++) rings(221, 210, (t * 0.5 + j / 3) % 1, 168);
    reeds(0, 300, t, 0.73);
    reeds(480, 300, t, 0.66);
  }
  function peacock(t) {
    bush(t);
    E(240, 249, 94, 13, '#556d533d');
    let fan = show
        ? 0.32 * s(t, 8, 11) + 0.35 * s(t, 11.8, 15.4) + 0.33 * s(t, 16, 19.8)
        : 0.13 + 0.04 * sin(t * 2),
      bow = feed ? pecks([1.4, 2.25, 3.1]) : show ? band(t, 26, 27, 28, 29) : 0,
      shake = sin(8 * pi * t);
    if (feed)
      for (let i = 0; i < 3; i++) {
        let drop = s(t, 0, 0.8);
        E(
          308 + 4 * i,
          40 + (207 + 4 * i) * drop,
          6 * (1 - s(t, 1.4 + i * 0.85, 1.5 + i * 0.85)),
          4,
          gold,
          '#af731c',
          1.6,
        );
      }
    for (let side of [-1, 1]) {
      line(240 + side * 12, 221, 240 + side * 15, 249, '#8f6331', 5);
      line(240 + side * 15, 249, 240 + side * 27, 249, '#8f6331', 4);
    }
    for (let row = 0; row < 2; row++) {
      const n = row ? 12 : 17;
      for (let i = 0; i < n; i++) {
        let q = (i / (n - 1)) * 2 - 1,
          a = q * (0.14 + fan * 1.36) + 0.014 * sin(3 * pi * t + q * 5) * fan;
        const len = (row ? 139 : 190) * (0.84 + 0.16 * fan) * (1 - 0.06 * abs(q)) + (1 - fan) * q * 13;
        at(
          240,
          216,
          a,
          () => {
            const color = i % 2 ? '#188677' : '#159a74';
            P('M0 0Q-31-121-18-164C-13-195 13-195 18-164Q31-121 0 0', color, '#116962', 1.4);
            line(0, -3, 0, -146, '#9ad15b', 2);
            for (let k = 0; k < 6; k++)
              for (let j of [-1, 1]) line(0, -45 - k * 14, j * (12 + k * 1.5), -71 - k * 14, '#85d873', 1.7);
            E(0, -155, 16, 23, '#a4d348');
            E(0, -153, 13, 18, '#f5b342');
            E(0, -149, 10, 14, '#2166af');
            E(0, -147, 7, 9, '#19356b');
            C(-3, -151, 2.8, '#84e9ec');
            const pulse = show ? clamp(1 - abs(t - (20.25 + (4 * (q + 1)) / 2 + 0.5 * row)) / 0.42) : 0;
            if (pulse) {
              glow(0, -163, 28, '#fffc7f99');
              star(0, -163, 15 * pulse, '#fffbd0');
            }
          },
          (0.71 + 0.29 * fan) * (row ? 0.8 : 1),
          len / 185,
        );
      }
    }
    at(240, 218, 0.035 * sin(t * pi), () => {
      E(0, -26, 50, 43, '#205c8b', '#183b6a', 3);
      for (let j of [-1, 1])
        at(j * 29, -11, j * (0.25 + 0.09 * shake), () => {
          E(0, 0, 21, 33, '#159f9c', '#216782', 3);
          for (let k = 0; k < 3; k++) line(-9 + k * 8, -5, -7 + k * 7, 15, '#83d6a1', 3);
        });
      at(0, -18, (feed ? 2.03 : 0.46) * bow + 0.05 * sin(t * pi), () => {
        P('M-18-69Q-11-35-24-18Q-37 20 0 32Q38 17 23-16Q10-40 20-69Z', '#238ac0', '#1a507b', 3);
        P('M-6-52Q-21 7 3 17Q-5-8 5-52', '#56c4d1');
        at(0, -76 + (feed ? 0 : 15 * bow), feed ? -2.03 * bow : 0.13 * sin(t * pi * 1.5), () => {
          for (let j of [-1, 0, 1]) {
            line(0, -19, j * 15 + shake * 2, -41 + abs(j) * 4, '#183b6a', 2.4);
            C(j * 15 + shake * 2, -41 + abs(j) * 4, 6, '#108e96', '#104f73', 2);
          }
          E(0, 0, 32, 29, '#1d86c3', '#1a507b', 3);
          for (let j of [-1, 1]) {
            E(j * 14, 1, 13, 16, '#eef5d9');
            eye(j * 14, 0, 8, t, j, 0, bow > 0.8);
          }
          P('M-10 9Q0 1 10 9L0 21Z', gold, '#ad672d', 2);
        });
      });
    });
    if (show) stars(t - 24.7);
    reeds(9, 305, t, 0.65);
    reeds(476, 305, t, 0.69);
  }

  // Keep strike times aligned with DRUMS in tools/build_zoo_music.py.
  const beats = [
    [2, 0],
    [4, 2],
    [6, 1],
  ];
  for (let i = 0; i < 24; i++) beats.push([8 + i / 2, [0, 2, 1, 2, 0, 1, 2, 1][i % 8]]);
  for (const t of [21.5, 23, 24.5, 28.5]) for (let j = 0; j < 3; j++) beats.push([t, j]);
  for (let i = 0; i < 8; i++) beats.push([25 + i / 4, i % 3]);
  function octopus(t) {
    deep(t);
    let bob = sin(pi * t * 2) * 5,
      red = '#ae3b64',
      pink = '#f87885',
      Y = 128 + bob;
    const drumX = [105, 240, 375],
      drumY = [191, 212, 191],
      pal = ['#ffbc51', '#66dcaf', '#83cbf8'];
    function drum(k) {
      const X = drumX[k],
        y = drumY[k],
        hit = beats.some(([a, j]) => j === k && t >= a && t < a + 0.12);
      at(
        X,
        y + (hit ? 5 : 0),
        0,
        () => {
          let col = pal[k];
          P('M-47 0L-40 43Q0 62 40 43L47 0Z', col, '#314259', 3);
          for (let x = -36; x < 36; x += 24) {
            line(x, 12, x + 12, 42, '#3a435f', 2.8);
            line(x + 12, 42, x + 24, 12, '#3a435f', 2.8);
          }
          P('M-41 43Q0 58 41 43', null, ivory, 5);
          E(0, 2, 48, 15, '#835579', ink, 2);
          E(0, -3, 48, 14, hit ? '#fffac6' : '#ffeece', '#804657', 3);
          E(0, -3, 35, 9, null, '#ffc769', 2);
        },
        k === 1 ? 1.13 : 1,
      );
    }
    function arm(a, b, d, e, x, y) {
      let p = new Path2D();
      p.moveTo(240, Y);
      p.bezierCurveTo(a, b, d, e, x, y);
      shape(p, null, red, 24);
      shape(p, null, pink, 18);
      for (let j = 1; j <= 4; j++) {
        const q = j / 5,
          r = 1 - q;
        C(
          240 * r ** 3 + 3 * a * r * r * q + 3 * d * r * q * q + x * q ** 3,
          Y * r ** 3 + 3 * b * r * r * q + 3 * e * r * q * q + y * q ** 3 + 5,
          3,
          '#ffc5a0',
        );
      }
    }
    for (let j of [-1, 1]) {
      arm(240 + j * 107, 223, 240 + j * 200, 36 + sin(t * 3) * 42, 240 + j * 177, 119 + cos(t * pi) * 18);
      arm(240 + j * 100, 124, 240 + j * 40, 220, 240 + j * 110, 214 + bob);
    }
    if (show) for (const k of [0, 1, 2]) drum(k);
    let morsel;
    for (let k of [0, 1, 2]) {
      if (!show) {
        if (k !== 2) {
          arm(240, 205, 230 - 72 * (1 - k), 255, 141 + 59 * k + sin(5 * t) * 12, 185 + 23 * k);
          continue;
        }
        const grab = feed ? band(t, 0.7, 1.8, 1.96, 3.24) : 0,
          bite = feed ? band(t, 1.96, 3.26, 3.4, 4.25) : 0;
        const X = 327 + 94 * grab - 86 * bite,
          Y = 203 - 94 * grab + 10 * sin(t * 3) - 78 * bite;
        arm(315, 227, 397, 234, X, Y);
        arm(218, 194, 250, 237, 279, 207 + sin(t * 4) * 12);
        if (feed) {
          const reach = s(t, 0.1, 1.8);
          morsel = [lerp(455, X, reach), lerp(20, Y, reach), -bite * 2, 1.2 * (1 - s(t, 3.15, 3.41))];
          if (t < 2.72) shrimp(...morsel);
          if (t > 1.7 && t < 3.3) P('M' + (X - 12) + ' ' + (Y + 5) + 'q15 25 26 -5', null, pink, 8);
          spark(413, 103, (t - 1.8) / 0.7);
        }
        continue;
      }
      let v = 0;
      for (const [a, j] of beats) if (k === j) v = Math.max(v, band(t, a - 0.18, a, a + 0.03, a + 0.2));
      const x = drumX[k],
        y = drumY[k] - 56 + v * 51;
      if (k !== 1) arm(240 + (k - 1) * 48, 167, x, 88, x, y);
      else {
        arm(202, 180, 217, 174, x - 10, y);
        arm(280, 175, 267, 176, x + 10, y);
      }
    }
    at(240, 97 + bob, 0.055 * sin(t * pi * 2), () => {
      P(
        'M-72 30C-80-25-63-66 0-67C62-67 82-22 69 30C63 73-62 75-72 30Z',
        grad(-70, 55, '#ff9d7f', '#fb6381'),
        red,
        3,
      );
      E(-32, -43, 15, 7, '#ffceb1', null, 0, -0.46);
      for (let j of [-1, 1]) {
        eye(j * 29, 3, 14, t, sin(t * 7) * 3, 1);
        cheek(j * 47, 20, 10);
      }
      P('M-10 22Q0 28 11 22Q1 44-10 22', red, red, 2);
    });
    // Pass in front of the face only when the tentacle reaches the mouth.
    if (morsel && t >= 2.72 && t < 3.42) shrimp(...morsel);
    if (show)
      for (let [a, j] of beats) {
        let u = (t - a) / 1.12;
        if (u < 0 || u > 1) continue;
        let x = drumX[j],
          y = drumY[j];
        spark(x, y, (t - a) / 0.52, '#fff59f', 5, 32);
        alpha(1 - s(u, 0.44, 1), () =>
          at(x + sin(u * pi * 2) * 16, y - 26 - 112 * u, 0.2 * sin(t * 3), () => {
            E(0, 0, 7, 5, pal[j]);
            line(5, 0, 5, -20, pal[j], 3.6);
            P('M4-22L17-16L16-10L4-15Z', pal[j]);
          }),
        );
      }
  }
  function archer(t) {
    pond(t, 163);
    P('M487 10Q420 44 337 28Q288 16 229 38M379 32L414 5', null, '#77533b', 12);
    for (const x of [244, 294, 354, 411, 461]) {
      leaf(x, 29, -1.33, 42, '#509859', '#a8d577');
      leaf(x, 31, 0.93, 47, '#268063');
    }
    const shots = show
        ? [
            [10, 241, 71],
            [14, 324, 60],
            [18, 407, 78],
            [23, 307, 83],
          ]
        : feed
          ? [[1.7, 307, 83]]
          : [],
      col = ['#ff7b65', '#ffcd43', '#a583fa', gold];
    const x = show ? 132 + 39 * s(t, 11, 13) + 51 * s(t, 15, 17) - 64 * s(t, 19, 22) : 181 + 19 * sin(t * 2),
      a = show ? -0.55 + 0.24 * s(t, 11, 17) - 0.24 * s(t, 19, 22) : -0.5;
    let press = 0;
    for (let i = 0; i < shots.length; i++) {
      if (i === 3 && t < 20) continue;
      const [k, X, Y] = shots[i],
        hit = k + 0.36,
        u = t - hit;
      if (show) {
        line(X, 29, X, Y - 12, '#80583f', 2.5);
        C(X, Y - 14, 3, '#ffe3ad');
        const fall = clamp(u / 0.78),
          w = lerp(X, X - 25, fall);
        alpha(1 - s(u, 0.63, 0.91), () =>
          at(w, Y + fall * fall * 102, fall * pi * 2, () => {
            star(0, 0, i === 3 ? 31 : 24, '#ffffe1', 5);
            star(0, 0, i === 3 ? 27 : 20, col[i], 5);
            C(0, 0, 5, '#fff7cf');
          }),
        );
        spark(X, Y, u / 0.69, col[i], 8, 40);
        rings(X - 25, 166, (u - 0.72) / 0.95, 55);
        spray(X - 25, 163, (u - 0.72) / 0.76, 8, 0.48);
      } else {
        const drop = clamp(u / 0.89);
        insect(lerp(X, x + 74 * cos(a), drop), Y + drop * drop * 81, 1 - s(t, 2.86, 3.02));
      }
      press = Math.max(press, band(t, k - 0.28, k - 0.03, k + 0.11, k + 0.34));
      const p = clamp((t - k) / (hit - k)),
        tail = clamp((t - hit) / 0.15);
      if (p > 0 && tail < 1) {
        const srcX = x + 74 * cos(a),
          srcY = 163;
        const stream = new Path2D();
        for (let q = 0; q <= 18; q++) {
          let v = lerp(tail, p, q / 18);
          let xx = lerp(srcX, X, v),
            yy = lerp(srcY, Y, v) - 4 * v * (1 - v) * 17;
          stream.lineTo(xx, yy);
          if (q === 18) C(xx, yy, 4, ivory);
        }
        shape(stream, null, '#2a8eab', 7);
        shape(stream, null, '#c6ffff', 4);
      }
    }
    E(x, 239, 86, 10, '#135e7266');
    at(x, 163 - 74 * sin(a) + 4 * (1 - press) + sin(t * pi) * 2, a, () => {
      const rim = '#28516a';
      at(-58, 0, 0.26 * sin(t * 9), () => P('M9 0L-34-26Q-26 0-35 28L9 6Z', '#f4bc4b', rim, 3));
      P('M-53-11Q-55-36-39-50Q-4-42 11-25L-7-2Z', '#edb951', rim, 3);
      P('M-35 18L-36 43Q-7 45 8 25Z', gold, rim, 3);
      P('M-64 0Q-34-56 44-29L74-3Q58 25 26 30Q-32 37-64 0Z', grad(-34, 27, '#80b6bc', '#f7f3cd'), rim, 3);
      P('M-40-21L-23-29L-16-1L-26 5ZM-7-34L9-35L8-9L2 0ZM24-31L38-28L24-6L19-10Z', '#2a4c60');
      eye(44, -10, 10, t, 2, -2);
      cheek(40, 7);
      at(0, 7, 0.16 * sin(t * 10), () => P('M10-4Q-2 16-23 15L-17 1Z', gold, rim, 2));
      line(68, 3, 57, 4, rim, 2);
    });
    water(163, t, '#7ae4cd', '#166d91', 0.15);
    rings(x + 60, 165, (t * 2) % 1, 37);
    lagoonEdge(t);
    if (show) stars(t - 24);
  }
  function chameleon(t) {
    bush(t);
    const blue = show ? band(t, 8.45, 11, 14, 16) : 0,
      pink = show ? band(t, 14, 16, 26, 28) : 0,
      hue = 96 + 100 * blue - 117 * pink;
    const col = (h) => 'hsl(' + hue + ',62%,' + h + '%)';
    P('M-5 249Q143 165 354 199L493 226', null, '#69432e', 31);
    P('M-6 239Q142 161 354 190L493 215', null, '#ba8253', 12);
    for (let j = 0; j < 4; j++) {
      leaf(58 + j * 9, 212, -1.24 + 0.42 * j, 86, '#368459', '#9bcb6d');
      leaf(402 + j * 12, 199, 1.2 - 0.4 * j, 77, '#588c4c', '#b0d872');
    }
    const contact = show ? 23.24 : feed ? 2.48 : -1;
    const tongue = band(t, contact - 0.24, contact, contact + 0.04, contact + 0.22),
      chomp = band(t, contact - 0.52, contact - 0.1, contact + 0.22, contact + 0.44),
      look = sin(t * pi) * 4;
    const X = 409 + 20 * cos(pi * t),
      Y = 78 + 24 * sin(t * pi * 1.5);
    const endX = lerp(331, X, tongue),
      endY = lerp(146, Y, tongue);
    const rim = '#315743';
    let tail = new Path2D();
    tail.moveTo(169, 143);
    tail.quadraticCurveTo(85, 224, 74, 137);
    for (let j = 0; j <= 86; j++) {
      let p = j / 86,
        a = pi + p * (tau * 1.62 + 0.44 * sin(pi * t) + (show ? 4 * s(t, 25, 28) : 0)),
        rad = 42 * (1 - p) + 3;
      tail.lineTo(119 + cos(a) * rad, 137 + sin(a) * rad);
    }
    shape(tail, null, rim, 17);
    shape(tail, null, col(52), 11);
    for (const x of [167, 270]) {
      line(x, 149, x - 13, 178, rim, 20);
      line(x, 149, x - 13, 178, col(52), 14);
      E(x - 7, 182, 17, 8, col(62), rim, 2);
    }
    P('M137 163Q188 33 277 127L298 160Q250 189 137 163Z', col(55), rim, 3);
    for (let j = 0; j < 5; j++) {
      let x = 171 + j * 19,
        Y = 106 + (j - 2) ** 2 * 4;
      at(x, Y, -0.3, () => {
        P('M-5 0L1-13L7 0Z', col(42), rim, 1.5);
        P('M-6 3L6 1L10 38L1 31Z', col(38));
        C(-1, 40, 3, ivory);
      });
    }
    at(290, 130 + look, -0.06, () => {
      P('M-23 26L-39-52Q-7-53 27-24L63 9Q47 54-23 26Z', col(63), rim, 3);
      P('M0 17Q27 24 63 8Q43 36 0 27Z', '#ffed9f');
      P('M18 18L62 8L47 19Q29 22 18 18Z', '#903746');
      eye(17, -9, 23, t, 6 + (X - 410) * 0.1, (Y - 85) * 0.21);
      cheek(12, 16, 10);
      C(49, 1, 2, ink);
    });
    if (chomp) {
      line(332, 146, endX, endY, '#ad3962', 8);
      line(332, 145, endX, endY, '#ff8e98', 5);
      C(endX, endY, 7, '#ff829a');
    }
    if (show || feed)
      insect(t < contact ? X : endX, t < contact ? Y : endY, 1 - s(t, contact + 0.08, contact + 0.22));
    spark(404, 75, (t - contact) / 0.68, ivory, 6, 34);
    reeds(0, 297, t, 0.65);
    reeds(474, 305, t, 0.78);
  }
  const actors = { crocodile: croc, turtle, eel, dolphin, otter, peacock, octopus, archerfish: archer, chameleon };
  const stills = {
    crocodile: [4, 11, 24],
    turtle: [4, 10, 25],
    eel: [4, 18.18, 22.3],
    dolphin: [4, 11, 24],
    otter: [4, 13.82, 23],
    peacock: [4, 15, 21.4],
    octopus: [4, 10, 24.5],
    archerfish: [4, 14.3, 23.3],
    chameleon: [4, 11, 23.25],
  };
  function draw(canvas, id, activity, elapsed, options = {}) {
    c = canvas.getContext('2d');
    feed = activity === 'feed';
    show = activity === 'show';
    light = options.light || 'day';
    arc = options.arc ?? 0.75;
    sec = options.reduce ? (show ? stills[id][elapsed < 8 ? 0 : elapsed < 20 ? 1 : 2] : feed ? 1.64 : 0) : elapsed;
    c.save();
    c.scale(canvas.width / W, canvas.height / H);
    c.lineCap = 'round';
    c.lineJoin = 'round';
    actors[id](sec);
    const tint = { night: '#08144252', dusk: '#f7884326', dawn: '#ffded421' }[light];
    if (tint) {
      c.fillStyle = tint;
      c.fillRect(0, 0, W, H);
    }
    if (options.celebrate || (feed && elapsed >= 3.85)) {
      for (let j = 0; j < 5; j++) {
        let u = options.reduce ? 0.45 : (sec + j * 0.21) % 1;
        alpha(1 - u * 0.8, () =>
          at(
            92 + j * 73 + 9 * sin(u * 5 + j),
            143 - 96 * u,
            0.21 * sin(j * 6 + u * 6),
            () => P('M0 11C-40-13-6-23 0-9C7-23 36-13 0 11Z', '#ff7284', '#fffbda', 2),
            0.74 + u * 0.5,
          ),
        );
      }
    }
    c.restore();
  }
  function scene(id, label, interactive) {
    return (
      '<canvas class="zoo-wild" width="960" height="572" ' +
      (interactive
        ? 'role="button" tabindex="0" data-zoo-action="pet" aria-label="摸摸' + label + '"'
        : 'role="img" aria-label="' + label + '"') +
      '></canvas>'
    );
  }
  function thumbnail(id) {
    return (
      '<canvas width="180" height="108" class="zoo-portrait" aria-hidden="true" data-portrait="' +
      id +
      '"></canvas>'
    );
  }
  function mount(stage, id, activity) {
    const canvas = stage.querySelector('canvas.zoo-wild');
    const frame = stage.closest('#zoo-resident');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const started = performance.now();
    let raf,
      prev = -Infinity,
      lastLight,
      lastCheer;
    function paint(elapsed) {
      const celebrate = !!(stage.dataset.petting || stage.dataset.cheering || stage.dataset.held);
      const frozen = reduce.matches || stage.dataset.unlocked !== 'true';
      if (!activity && frozen && lastLight === frame.dataset.light && lastCheer === celebrate) return;
      lastLight = frame.dataset.light;
      lastCheer = celebrate;
      draw(canvas, id, activity, elapsed, {
        light: lastLight,
        arc: parseFloat(frame.style.getPropertyValue('--z-arc')) || 0,
        reduce: frozen,
        celebrate,
      });
    }
    function idle(now) {
      if (!canvas.isConnected) return;
      if (now - prev >= 1000 / 30) {
        paint((now - started) / 1000);
        prev = now;
      }
      raf = requestAnimationFrame(idle);
    }
    paint(0);
    if (!activity) raf = requestAnimationFrame(idle);
    return {
      paint,
      stop() {
        cancelAnimationFrame(raf);
      },
    };
  }
  return { has: (id) => Object.hasOwn(actors, id), scene, thumbnail, draw, mount };
})();
