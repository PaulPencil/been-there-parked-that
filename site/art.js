// Keepsakes printed from the person's own photos: large-letter postcards and engraved stamps. Drawn here, on their device.
const INK = ['#9c3527', '#1f4e73', '#2f5f3b', '#a06a12', '#5c3a63', '#17605e', '#7c3f1d'],
  inkOf = (k) => {
    const i = Object.keys(STATES).indexOf(k);
    return INK[(i * 1 + ((i / 7) | 0) * 1) % 7];
  };
const Art = (() => {
  // The same drawing runs on the page or in a helper beside it (draw.js), which has no document
  const aside = typeof document == 'undefined',
    type = aside ? self.fonts : document.fonts;
  const canvas = (w, h) => {
    const c = aside ? new OffscreenCanvas(w, h) : document.createElement('canvas');
    c.width = w;
    c.height = h;
    return [c, c.getContext('2d', { willReadFrequently: true })];
  };
  const load = (u) =>
    typeof u != 'string'
      ? u instanceof Blob
        ? createImageBitmap(u)
        : Promise.resolve(u)
      : new Promise((r) => {
          const i = new Image();
          i.onload = () => r(i);
          i.onerror = () => r(null);
          i.src = u;
        });
  const cover = (g, im, x, y, w, h, f = 0.45) => {
    const s = Math.max(w / im.width, h / im.height),
      W = w / s,
      H = h / s;
    g.drawImage(im, (im.width - W) / 2, (im.height - H) * f, W, H, x, y, w, h);
  };
  const rnd = (s) => () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  const seed = (t) => [...t].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 2147483646, 7) + 1;
  const out = (c, type, quality) =>
    aside ? c.convertToBlob({ type, quality }) : new Promise((r) => c.toBlob(r, type, quality));
  const TINTS = [
    ['#1d5d7e', '#f3d488', '#d9572f'],
    ['#a33b22', '#f5dfa6', '#1f5f6b'],
    ['#2c6a4d', '#f4d98f', '#b93f22'],
    ['#3b4d86', '#f7d9a0', '#c9642a'],
    ['#b5611b', '#f8e3b1', '#23566f'],
    ['#5b3a69', '#f3cf98', '#2b6a66'],
  ];
  // z draws it larger, for saving: 2 is sharp enough to print at postcard size
  async function postcard(k, urls, z = 1) {
    const W = 960,
      H = 612,
      sized = () => {
        const [c, g] = canvas(W * z, H * z);
        g.scale(z, z);
        return [c, g];
      },
      [c, g] = sized(),
      name = STATES[k].n.toUpperCase(),
      r = rnd(seed(k)),
      [a, b, d] = TINTS[(Object.keys(STATES).indexOf(k) * 5 + 1) % TINTS.length];
    await Promise.all([type.load('100px Bowlby', name), type.load('100px Yellowtail', 'Greetings from')]);
    const ims = (await Promise.all(urls.map(load))).filter(Boolean);
    g.fillStyle = '#f3ecd9';
    g.fillRect(0, 0, W, H);
    const m = 26;
    g.save();
    g.beginPath();
    g.rect(m, m, W - 2 * m, H - 2 * m);
    g.clip();
    let q = g.createLinearGradient(0, m, 0, H);
    q.addColorStop(0, a);
    q.addColorStop(0.62, b);
    q.addColorStop(1, b);
    g.fillStyle = q;
    g.fillRect(0, 0, W, H);
    g.fillStyle = b;
    g.globalAlpha = 0.34;
    for (let i = 0; i < 22; i += 2) {
      const t = Math.PI + (i * Math.PI) / 21,
        u = t + Math.PI / 21;
      g.beginPath();
      g.moveTo(W / 2, H * 0.8);
      g.lineTo(W / 2 + 1200 * Math.cos(t), H * 0.8 + 1200 * Math.sin(t));
      g.lineTo(W / 2 + 1200 * Math.cos(u), H * 0.8 + 1200 * Math.sin(u));
      g.fill();
    }
    g.globalAlpha = 1;
    for (const [y, amp, col, al] of [
      [H * 0.8, 34, a, 0.55],
      [H * 0.88, 24, d, 0.8],
      [H * 0.95, 14, a, 0.95],
    ]) {
      g.fillStyle = col;
      g.globalAlpha = al;
      g.beginPath();
      g.moveTo(0, H);
      const p = r() * 6;
      for (let x = 0; x <= W; x += 12)
        g.lineTo(x, y - amp * Math.sin(x / 130 + p) - amp * 0.6 * Math.sin(x / 57 + p * 2));
      g.lineTo(W, H);
      g.fill();
    }
    g.globalAlpha = 1;
    const w = name.split(' '),
      lines = w.length > 1 && name.length > 8 ? w : [name],
      n = lines.length,
      top = n > 1 ? 150 : 176,
      bot = H - 62,
      lh = (bot - top) / n;
    let count = 0;
    lines.forEach((t, li) => {
      const L = [...t];
      g.font = '100px Bowlby';
      const ws = L.map((ch) => g.measureText(ch).width),
        sum = ws.reduce((x, y) => x + y, 0),
        sx = Math.min((W - 120) / sum, (lh / 52) * (L.length < 5 ? 1.05 : 1.5)),
        wide = sum * sx;
      let x = (W - wide) / 2;
      const base = top + lh * (li + 1) - (n > 1 ? 16 : 10),
        cells = [];
      L.forEach((ch, i) => {
        const u = (x + (ws[i] * sx) / 2 - W / 2) / (W / 2),
          h = ((lh - (n > 1 ? 34 : 26)) / 74) * (0.8 + 0.2 * Math.abs(u) ** 1.4);
        cells.push([ch, x, base + 10 * u * u, sx, h, ws[i] * sx]);
        x += ws[i] * sx;
      });
      const each = (G, f) => {
        for (const [ch, x, y, sx, sy] of cells) {
          G.save();
          G.transform(1, 0, 0, 1, x, y);
          G.scale(sx, sy);
          f(G, ch);
          G.restore();
        }
      };
      g.lineJoin = 'round';
      g.fillStyle = '#2a1a12';
      for (let i = 16; i > 0; i--) {
        g.save();
        g.translate(i * 1.05, i * 0.95);
        each(g, (G, ch) => {
          G.fillText(ch, 0, 0);
          G.lineWidth = 7;
          G.strokeStyle = '#2a1a12';
          G.strokeText(ch, 0, 0);
        });
        g.restore();
      }
      each(g, (G, ch) => {
        G.lineWidth = 8;
        G.strokeStyle = '#fbf3df';
        G.strokeText(ch, 0, 0);
      });
      const [mc, mg] = sized();
      mg.font = '100px Bowlby';
      mg.fillStyle = '#fff';
      each(mg, (G, ch) => G.fillText(ch, 0, 0));
      mg.globalCompositeOperation = 'source-in';
      if (!ims.length) {
        mg.fillStyle = d;
        mg.fillRect(0, 0, W, H);
      } else {
        const [pc, pg] = sized(),
          y0 = base - lh + 8;
        if (ims.length < 3) cover(pg, ims[li % ims.length], cells[0][1] - 6, y0, wide + 12, lh + 14);
        else
          cells.forEach((q, i) => cover(pg, ims[(count + i) % ims.length], q[1] - 1, y0, q[5] + 2, lh + 14));
        mg.filter = 'saturate(1.35) contrast(1.08)';
        mg.drawImage(pc, 0, 0, W, H);
      }
      g.drawImage(mc, 0, 0, W, H);
      each(g, (G, ch) => {
        G.lineWidth = 1.8;
        G.strokeStyle = '#2a1a12';
        G.strokeText(ch, 0, 0);
      });
      count += L.length;
    });
    g.save();
    g.translate(64, n > 1 ? 128 : 144);
    g.rotate(-0.055);
    g.font = `${n > 1 ? 92 : 104}px Yellowtail`;
    g.lineJoin = 'round';
    g.lineWidth = 15;
    g.strokeStyle = '#2a1a12';
    g.strokeText('Greetings from', 4, 5);
    g.lineWidth = 9;
    g.strokeText('Greetings from', 0, 0);
    g.fillStyle = '#fdf4dc';
    g.fillText('Greetings from', 0, 0);
    g.restore();
    g.restore();
    // linen weave, ink dots and age
    const D = g.getImageData(0, 0, W * z, H * z),
      p = D.data;
    for (let y = 0, i = 0; y < H * z; y++)
      for (let x = 0; x < W * z; x++, i += 4) {
        const t = ((x / z) % 4 < 2 != (y / z) % 4 < 2 ? -7 : 5) + (r() - 0.5) * 13;
        p[i] = p[i] * 0.96 + 9 + t;
        p[i + 1] = p[i + 1] * 0.94 + 9 + t;
        p[i + 2] = p[i + 2] * 0.87 + 11 + t;
      }
    g.putImageData(D, 0, 0);
    return out(c, 'image/jpeg', z > 1 ? 0.92 : 0.84);
  }
  async function stamp(k, url, year, m = 1) {
    const W = 320,
      H = 384,
      [c, g] = canvas(W * m, H * m),
      ink = inkOf(k),
      I = [1, 3, 5].map((i) => parseInt(ink.slice(i, i + 2), 16)),
      P = [250, 244, 226],
      X = 30,
      Y = 30,
      w = W - 60,
      h = 236;
    await Promise.all([type.load('40px Bowlby', k), type.load('700 20px "National Park"', STATES[k].n)]);
    const im = url && (await load(url)),
      [pc, pg] = canvas(w * m, h * m);
    g.scale(m, m);
    pg.scale(m, m);
    if (im) cover(pg, im, 0, 0, w, h);
    else {
      pg.fillStyle = '#8a8a8a';
      pg.fillRect(0, 0, w, h);
      const [x0, y0, x1, y1] = STATES[k].b,
        z = Math.min((w * 0.78) / (x1 - x0), (h * 0.74) / (y1 - y0));
      pg.translate((w - (x1 - x0) * z) / 2 - x0 * z, (h - (y1 - y0) * z) / 2 - y0 * z);
      pg.scale(z, z);
      pg.fillStyle = '#fff';
      pg.fill(new Path2D(STATES[k].d));
    }
    const D = pg.getImageData(0, 0, w * m, h * m),
      p = D.data,
      L = new Float32Array(w * m * h * m),
      hist = new Uint32Array(256);
    for (let i = 0; i < L.length; i++) {
      const v = p[i * 4] * 0.3 + p[i * 4 + 1] * 0.59 + p[i * 4 + 2] * 0.11;
      L[i] = v;
      hist[v | 0]++;
    }
    let lo = 0,
      hi = 255,
      s = 0;
    while (lo < 254 && (s += hist[lo]) < L.length * 0.02) lo++;
    s = 0;
    while (hi > lo + 1 && (s += hist[hi]) < L.length * 0.03) hi--;
    for (let q = 0, i = 0; q < h * m; q++)
      for (let u = 0; u < w * m; u++, i++) {
        const x = u / m,
          y = q / m,
          v = Math.max(0, Math.min(1, (L[i] - lo) / (hi - lo))),
          e = Math.cos((y + 1.6 * Math.sin(x / 21)) * 1.57),
          t = v < 0.35 ? Math.cos((x - y) * 1.2) * 0.12 : 0,
          a = Math.max(0, Math.min(1, (1 - v) * 1.12 - 0.04 + e * 0.24 * (1 - Math.abs(v - 0.5)) + t));
        for (let j = 0; j < 3; j++) p[i * 4 + j] = P[j] + (I[j] - P[j]) * a;
        p[i * 4 + 3] = 255;
      }
    pg.setTransform(1, 0, 0, 1, 0, 0);
    pg.putImageData(D, 0, 0);
    g.fillStyle = '#faf4e2';
    g.fillRect(0, 0, W, H);
    g.fillStyle = ink;
    g.fillRect(20, 20, W - 40, H - 40);
    g.fillStyle = '#faf4e2';
    g.fillRect(25, 25, W - 50, H - 50);
    g.drawImage(pc, X, Y, w, h);
    g.fillStyle = ink;
    g.fillRect(X, Y + h + 4, w, H - Y * 2 - h - 4);
    g.fillStyle = '#faf4e2';
    g.font = '44px Bowlby';
    g.fillText(k, X + 11, H - X - 31);
    const yw = year ? ((g.font = '30px Bowlby'), g.measureText(year).width) : 0;
    if (year) g.fillText(year, W - X - 12 - yw, H - X - 36);
    const nm = STATES[k].n.toUpperCase();
    let z = 19;
    do g.font = `700 ${z}px "National Park"`;
    while (g.measureText(nm).width > w - 24 && --z > 9);
    g.fillText(nm, X + 12, H - X - 11);
    g.globalCompositeOperation = 'destination-out';
    g.beginPath();
    for (let i = 0; i <= 15; i++)
      for (const y of [0, H]) {
        const x = 10 + i * 20;
        g.moveTo(x + 6.4, y);
        g.arc(x, y, 6.4, 0, 7);
      }
    for (let i = 0; i < 19; i++)
      for (const x of [0, W]) {
        const y = 12 + i * 20;
        g.moveTo(x + 6.4, y);
        g.arc(x, y, 6.4, 0, 7);
      }
    g.fill();
    return out(c, 'image/png');
  }
  const draw = (kind, k, pics, year, z) =>
    kind == 'card' ? postcard(k, pics, z) : stamp(k, pics[0], year, z);
  if (aside) return { draw };

  // Finished pictures are kept on the device too, so each is drawn only once ever. Change the name when the drawing changes
  const BOX = 'made-1',
    box = self.caches ? caches.open(BOX).catch(() => null) : Promise.resolve(null),
    name = (id) => '/' + BOX + '/' + encodeURIComponent(id);
  const kept = async (id) => {
    try {
      const r = await (await box).match(name(id));
      return r && (await r.blob());
    } catch {}
  };
  const keep = async (id, b) => {
    try {
      await (await box).put(name(id), new Response(b, { headers: { 'Content-Type': b.type } }));
    } catch {}
  };
  // Throws out every picture that isn't on this list
  const tidy = async (use) => {
    for (const l of [later])
      for (const j of l.splice(0))
        if (use.has(j.id)) l.push(j);
        else {
          busy.delete(j.id);
          j.go('');
        }
    for (const [id, u] of [...done])
      if (!use.has(id) && !id.endsWith('~')) {
        done.delete(id);
        URL.revokeObjectURL(u);
      }
    try {
      const b = await box,
        ok = new Set([...use].map((id) => new URL(name(id), location.origin).pathname));
      for (const q of await b.keys()) if (!ok.has(new URL(q.url).pathname)) await b.delete(q);
    } catch {}
  };

  // One helper does the drawing. Without it the page draws by itself, and waits while someone is swiping
  let hand,
    n = 0;
  const asked = new Map(),
    quit = () => {
      if (hand) hand.terminate();
      hand = null;
      for (const f of asked.values()) f(null);
      asked.clear();
    };
  const helper = () => {
    if (hand === undefined) {
      hand = null;
      if (self.DRAW && self.OffscreenCanvas && self.createImageBitmap)
        try {
          hand = new Worker(self.DRAW);
          hand.onmessage = (e) => {
            const f = asked.get(e.data[0]);
            asked.delete(e.data[0]);
            if (f) f(e.data[1]);
          };
          hand.onerror = quit;
        } catch {}
    }
    return hand;
  };
  async function make1(j) {
    const pics = (await j.pics()).filter(Boolean);
    if (helper()) {
      const send = await Promise.all(
          pics.map(async (p) => {
            if (typeof p != 'string') return p;
            const im = await load(p);
            return im && createImageBitmap(im);
          }),
        ),
        m = ++n,
        b = await new Promise((ok) => {
          const t = setTimeout(quit, 20000);
          asked.set(m, (v) => {
            clearTimeout(t);
            ok(v);
          });
          try {
            hand.postMessage([m, j.kind, j.k, send.filter(Boolean), j.year]);
          } catch {
            asked.delete(m);
            clearTimeout(t);
            ok(null);
          }
        });
      if (b) return b;
    }
    for (let i = 0; i < 20 && !j.now && api.busy(); i++) await new Promise((r) => setTimeout(r, 80));
    return draw(j.kind, j.k, pics, j.year);
  }

  // What's on screen goes first; the rest is drawn ahead, one after another
  const done = new Map(),
    busy = new Map(),
    now = [],
    later = [];
  let going = false;
  async function work() {
    if (going) return;
    going = true;
    let j;
    while ((j = now.shift() || later.shift())) {
      let b = await kept(j.id);
      if (!b) {
        b = await make1(j).catch(() => null);
        if (b) keep(j.id, b);
      }
      const u = b ? URL.createObjectURL(b) : '';
      if (u) done.set(j.id, u);
      busy.delete(j.id);
      j.go(u);
      if (done.size > 220) {
        const [k, v] = done.entries().next().value;
        done.delete(k);
        URL.revokeObjectURL(v);
      }
    }
    going = false;
  }
  function make(id, kind, k, pics, year, ahead) {
    if (done.has(id)) return Promise.resolve(done.get(id));
    let j = busy.get(id);
    if (j) {
      const i = ahead ? -1 : later.indexOf(j);
      if (i >= 0) {
        later.splice(i, 1);
        j.now = true;
        now.push(j);
      }
      return j.p;
    }
    j = { id, kind, k, pics, year, now: !ahead };
    j.p = new Promise((r) => (j.go = r));
    busy.set(id, j);
    (ahead ? later : now).push(j);
    work();
    return j.p;
  }
  const api = {
    peek: (id) => done.get(id) || '',
    make,
    draw,
    tidy,
    aside: () => !!helper(),
    busy: () => false,
  };
  return api;
})();
