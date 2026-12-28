// Colors: the map's, the album cover's, and the pictures made from them
const Look = (() => {
  const MAPS = [
    ['', 'Park brown', '#5a3819'],
    ['#2f6b45', 'Forest green', '#2f6b45'],
    ['#1f5f8b', 'Lake blue', '#1f5f8b'],
    ['#178a8a', 'Lagoon teal', '#178a8a'],
    ['#b8452b', 'Canyon red', '#b8452b'],
    ['#d98a1f', 'Desert gold', '#d98a1f'],
    ['#7a4a8c', 'Dusk purple', '#7a4a8c'],
    ['#c25577', 'Wild rose', '#c25577'],
    ['#2b2e33', 'Night black', '#2b2e33'],
  ];
  const SKINS = [
    ['', 'Red', '#6f302a'],
    ['#2f5f3b', 'Green', '#2f5f3b'],
    ['#1f3a5f', 'Blue', '#1f3a5f'],
    ['#1d5f63', 'Teal', '#1d5f63'],
    ['#6b4423', 'Brown', '#6b4423'],
    ['#6a4277', 'Purple', '#6a4277'],
    ['#a34a63', 'Rose', '#a34a63'],
    ['#23241f', 'Black', '#23241f'],
  ];
  const hex = (c) => (/^#[0-9a-f]{6}$/i.test(c || '') ? c.toLowerCase() : '');
  const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)),
    str = (a) =>
      '#' +
      a
        .map((v) =>
          Math.round(Math.max(0, Math.min(255, v)))
            .toString(16)
            .padStart(2, '0'),
        )
        .join('');
  const mix = (a, b, t) => {
    const x = rgb(a),
      y = rgb(b);
    return str(x.map((v, i) => v + (y[i] - v) * t));
  };
  const lum = (c) => {
    const [r, g, b] = rgb(c).map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const on = (c) => (lum(c) > 0.34 ? '#23241f' : '#ffffff');
  // The same color with its hue moved round and its lightness set, for the soft light behind the glass
  const turn = (c, dh, l, s) => {
    let [r, g, b] = rgb(c).map((v) => v / 255),
      M = Math.max(r, g, b),
      m = Math.min(r, g, b),
      d = M - m,
      h = d ? (M == r ? (g - b) / d + 6 : M == g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 : 210,
      q = d ? d / (1 - Math.abs(M + m - 1)) : 0;
    h = (((h + dh) % 360) + 360) % 360;
    s = Math.min(0.86, Math.max(q < 0.12 ? q : 0.42, q) * (s || 1));
    const k = (n) => (n + h / 30) % 12,
      a = s * Math.min(l, 1 - l),
      f = (n) => 255 * (l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)));
    return str([f(0), f(8), f(4)]);
  };
  // x, y and size are shares of the picture's width and height
  const wash = (c) => {
    const n = lum(c) < 0.03 && rgb(c).every((v, _, a) => Math.abs(v - a[0]) < 14);
    return {
      a: n ? '#4a5160' : turn(c, -8, 0.42),
      b: n ? '#14161b' : turn(c, 10, 0.22),
      dots: n
        ? [
            ['#8c97ad', 0.12, 0.1, 0.55],
            ['#5b5f86', 0.9, 0.2, 0.5],
            ['#2d3342', 0.55, 0.55, 0.5],
            ['#7b8a96', 0.2, 0.95, 0.5],
            ['#6a5f7d', 0.95, 0.95, 0.45],
          ]
        : [
            [turn(c, -20, 0.72), 0.1, 0.06, 0.58],
            [turn(c, 16, 0.5), 0.94, 0.12, 0.52],
            [turn(c, 2, 0.5), 0.52, 0.5, 0.45],
            [turn(c, 26, 0.4), 0.14, 1, 0.5],
            [turn(c, -28, 0.66), 0.98, 0.94, 0.48],
          ],
    };
  };
  const css = (c) => {
    const w = wash(c);
    return (
      w.dots
        .map(
          ([k, x, y, r]) => `radial-gradient(${r * 92}% ${r * 120}% at ${x * 100}% ${y * 100}%,${k},${k}00)`,
        )
        .join(',') + `,linear-gradient(135deg,${w.a},${w.b})`
    );
  };
  function paint(g, W, H, c) {
    const w = wash(c),
      q = g.createLinearGradient(0, 0, W, H);
    q.addColorStop(0, w.a);
    q.addColorStop(1, w.b);
    g.fillStyle = q;
    g.fillRect(0, 0, W, H);
    for (const [k, x, y, r] of w.dots) {
      g.save();
      g.translate(x * W, y * H);
      g.scale(W, H * 1.3);
      const d = g.createRadialGradient(0, 0, 0, 0, 0, r);
      d.addColorStop(0, k);
      d.addColorStop(0.5, k + '8c');
      d.addColorStop(1, k + '00');
      g.fillStyle = d;
      g.fillRect(-2, -2, 4, 4);
      g.restore();
    }
  }

  const F = '"National Park", sans-serif',
    sheet = (w, h) => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      return [c, c.getContext('2d')];
    };
  const PIN =
    'M12 1.6C7.5 1.6 4 5.1 4 9.5c0 5.6 6.6 11.7 7.4 12.5a.9.9 0 0 0 1.2 0C13.4 21.2 20 15.1 20 9.5 20 5.1 16.5 1.6 12 1.6Zm0 11a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4Z';
  // o: {name,tally,states:[[code,picture or null]],tint,style:'sign'|'glass'|'map',clear,words}
  async function picture(o) {
    try {
      await document.fonts.load('800 120px "National Park"');
    } catch {}
    const sign = o.style == 'sign',
      glass = o.style == 'glass',
      clear = o.clear && !sign,
      words = sign || o.words,
      t = o.tint,
      K = 1.5,
      U = 1500,
      V = words ? 1200 : 984,
      top = words ? 236 : 80,
      [c, g] = sheet(U * K, V * K),
      has = new Map(o.states),
      ink = sign
        ? on(t)
        : glass && !clear
          ? '#ffffff'
          : clear
            ? t
            : mix(t, '#1d1f1a', lum(t) > 0.2 ? 0.62 : 0.25),
      empty = sign ? mix(t, on(t), 0.2) : mix(t, '#ffffff', 0.76),
      line = sign ? t : '#ffffff';
    g.scale(K, K);
    g.lineJoin = 'round';
    if (sign) {
      g.fillStyle = t;
      g.fillRect(0, 0, U, V);
      g.strokeStyle = on(t);
      g.lineWidth = 7;
      g.beginPath();
      g.roundRect(30, 30, U - 60, V - 60, 46);
      g.stroke();
    } else if (!clear) {
      if (glass) paint(g, U, V, t);
      else {
        g.fillStyle = mix(t, '#ffffff', 0.93);
        g.fillRect(0, 0, U, V);
      }
    }
    // See-through pictures can land on any background, so their words carry an outline
    const say = (s, x, y, f) => {
      g.font = f;
      if (clear) {
        g.strokeStyle = on(t) == '#ffffff' ? '#ffffff' : '#23241f';
        g.lineWidth = 11;
        g.strokeText(s, x, y);
      } else if (glass) {
        g.shadowColor = '#0005';
        g.shadowBlur = 18 * K;
        g.shadowOffsetY = 3 * K;
      }
      g.fillStyle = ink;
      g.fillText(s, x, y);
      g.shadowColor = '#0000';
      g.shadowBlur = g.shadowOffsetY = 0;
    };
    if (words) {
      let z = 150;
      do g.font = `800 ${z}px ${F}`;
      while (g.measureText(o.name).width > 1310 && (z -= 4) > 50);
      say(o.name, 92, 196, `800 ${z}px ${F}`);
      say(o.tally, 92, 1112, `700 42px ${F}`);
      g.save();
      g.translate(1318, 1034);
      g.scale(4, 4);
      const p = new Path2D(PIN);
      if (clear) {
        g.strokeStyle = on(t);
        g.lineWidth = 2.6;
        g.stroke(p);
      }
      g.fillStyle = ink;
      g.fill(p, 'evenodd');
      g.restore();
    }
    // The states are drawn on their own sheet, so the gaps between glass pieces can be cut right through
    const Z = 1.35,
      [l, m] = sheet(U * K, V * K),
      place = (q) => {
        q.setTransform(Z * K, 0, 0, Z * K, 92 * K, top * K);
        q.lineJoin = 'round';
      };
    place(m);
    const all = Object.entries(STATES).map(([k, s]) => [k, s, new Path2D(s.d)]);
    for (const [k, s, p] of all) {
      const [x, y, X, Y] = s.b,
        w = X - x,
        h = Y - y,
        im = has.get(k);
      m.save();
      m.clip(p);
      if (im) {
        const z = Math.max(w / im.width, h / im.height);
        m.drawImage(
          im,
          x + w / 2 - (im.width * z) / 2,
          y + h / 2 - (im.height * z) / 2,
          im.width * z,
          im.height * z,
        );
      } else if (glass) {
        m.fillStyle = clear ? mix(t, '#ffffff', 0.38) + '8c' : '#ffffff24';
        m.fill(p);
        const q = m.createLinearGradient(0, 0, 700, 640);
        if (has.has(k)) {
          m.fillStyle = clear ? t + 'd0' : '#ffffff8c';
          m.fill(p);
        }
        q.addColorStop(0, '#ffffff80');
        q.addColorStop(0.5, '#ffffff1c');
        q.addColorStop(1, '#ffffff4d');
        m.fillStyle = q;
        m.fill(p);
      } else {
        m.fillStyle = has.has(k) ? (sign ? on(t) : t) : empty;
        m.fill(p);
      }
      if (glass) {
        const q = m.createLinearGradient(x, y, x + w * 0.75, y + h);
        q.addColorStop(0, '#ffffff70');
        q.addColorStop(0.34, '#ffffff14');
        q.addColorStop(0.36, '#ffffff00');
        q.addColorStop(1, '#ffffff1a');
        m.fillStyle = q;
        m.fill(p);
        m.lineWidth = 7;
        m.strokeStyle = (clear ? mix(t, '#101418', 0.5) : '#0b1016') + '4d';
        m.translate(-1.5, -1.9);
        m.stroke(p);
        m.translate(3, 3.8);
        m.strokeStyle = '#ffffff8c';
        m.stroke(p);
        m.translate(-1.5, -1.9);
        m.lineWidth = 4.6;
        m.strokeStyle = '#ffffffb0';
        m.stroke(p);
      }
      m.restore();
      if (!im && has.has(k) && s.a > 2500) {
        m.fillStyle = glass && !clear ? '#1d1f1a' : on(sign ? on(t) : t);
        m.font = `700 20px ${F}`;
        m.textAlign = 'center';
        m.fillText(k, s.c[0], s.c[1] + 7);
      }
    }
    if (glass) {
      m.globalCompositeOperation = 'destination-out';
      m.lineWidth = 2.4;
      m.strokeStyle = '#000';
      for (const [, , p] of all) m.stroke(p);
      m.globalCompositeOperation = 'source-over';
      const [d, e] = sheet(U * K, V * K);
      place(e);
      e.fillStyle = '#000';
      for (const [, , p] of all) e.fill(p);
      const [f, h] = sheet(U * K, V * K);
      h.shadowColor = clear ? '#0000004d' : '#00000073';
      h.shadowBlur = 26 * K;
      h.shadowOffsetY = 12 * K;
      h.drawImage(d, 0, 0);
      h.shadowColor = '#0000';
      h.shadowBlur = h.shadowOffsetY = 0;
      h.globalCompositeOperation = 'destination-out';
      h.drawImage(d, 0, 0);
      g.drawImage(f, 0, 0, U, V);
      d.width = f.width = 1;
    } else {
      m.lineWidth = 1.6;
      m.strokeStyle = line;
      for (const [, , p] of all) m.stroke(p);
    }
    g.drawImage(l, 0, 0, U, V);
    l.width = 1;
    return c;
  }
  return {
    MAPS,
    SKINS,
    hex,
    mix,
    lum,
    on,
    css,
    picture,
    PIN,
    tint: (c) => hex(c) || MAPS[0][2],
    skin: (c) => hex(c) || SKINS[0][2],
  };
})();
