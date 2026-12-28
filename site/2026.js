// My 2026: tap the states you saw, then save the map as a picture. It all happens on this page
{
  const $ = (i) => document.getElementById(i),
    ua = navigator.userAgent,
    ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform == 'MacIntel' && navigator.maxTouchPoints > 1),
    touch = matchMedia('(pointer:coarse)').matches,
    // Browsers built into other apps often can't save a file
    inside =
      /Instagram|FBAN|FBAV|FB_IAB|TikTok|musical_ly|Bytedance|Barcelona|Snapchat|Pinterest|Line\/|; wv\)/i.test(
        ua,
      ) ||
      (ios && !/Safari\//.test(ua) && !navigator.standalone),
    KEY = 'my-2026',
    SITE = 'been-there-parked-that.paulio.workers.dev/2026',
    NAMES = Object.keys(STATES).sort((a, b) => (STATES[a].n < STATES[b].n ? -1 : 1));

  // ---- the look: marker colors, shared by the page and the saved picture
  const PENS = {
    '#c8412c': 'AZ ID IL MD NE NH NY TN',
    '#2a72ad': 'MA MI MO MS NJ OR TX UT',
    '#2c7a4c': 'AL CO DE IA KY LA NC VT',
    '#e39a1c': 'AR GA HI MN MT NM OH RI WA',
    '#17908f': 'AK CA FL KS ND SC WV WY',
    '#8a4f9e': 'CT IN ME NV OK PA SD VA WI',
  };
  // No two neighbors share a pen
  const PEN = {};
  for (const c in PENS) for (const k of PENS[c].split(' ')) PEN[k] = c;
  const BROWN = '#5a3819',
    PAPER = '#fffdf5',
    TAN = '#d8c39a',
    SMALL = ['MA', 'RI', 'CT', 'NJ', 'DE', 'MD'],
    AROUND = ['NY', 'PA', 'VT', 'NH', 'WV', 'VA', 'ME'],
    // Alaska moves in a little: [x, y, scale]
    SHIFT = { AK: [48.5, 108, 0.82] },
    // Where the letters sit when the middle of the state isn't the best place
    NUDGE = {
      LA: [-9, 2],
      FL: [7, 4],
      MI: [8, 22],
      ID: [0, 16],
      KY: [6, 3],
      WV: [-5, 4],
      VA: [8, 6],
      OK: [12, 0],
      CA: [-6, 4],
      NY: [2, -2],
      NH: [0, 8],
      VT: [0, -6],
      MN: [-4, 0],
      NV: [0, -6],
      WA: [8, 2],
      HI: [21, -40],
    },
    PULL = ['M889 251C948 337 904 470 872 598', 'M852 579L870 604L895 585'],
    // Letters outside the shape, with a line to it: [x, y, line]
    TAGS = { VT: [828, 92, 'M842 98L868 122'], NH: [868, 60, 'M874 67L892 112'] },
    BOX = {
      MA: [887, 176.5],
      CT: [885, 195],
      NJ: [866, 232],
      MD: [823, 257.5],
      RI: [915, 212, 'M908 192L914 204'],
      DE: [881, 268, 'M862 263L874 265.5'],
    };
  const where = (k) => {
    const [x, y] = STATES[k].c,
      [a, b] = NUDGE[k] || [0, 0],
      [p, q, z] = SHIFT[k] || [0, 0, 1];
    return [p + z * (x + a), q + z * (y + b)];
  };
  const bounds = (k) => {
    const [p, q, z] = SHIFT[k] || [0, 0, 1];
    return STATES[k].b.map((v, i) => (i % 2 ? q : p) + z * v);
  };
  // Marker strokes across a state, w wide. Every second stroke is in its own line, so they darken where they overlap
  function scribble(k, w) {
    const [x, y, X, Y] = STATES[k].b,
      R = Math.hypot(X - x, Y - y) / 2 + w / 2,
      cx = (x + X) / 2,
      cy = (y + Y) / 2,
      d = ['', ''];
    let s = k.charCodeAt(0) * 971 + k.charCodeAt(1) * 31;
    const jog = (v) => (((s = (s * 16807) % 2147483647) / 2147483647) * 2 - 1) * v;
    for (let i = 0; i <= (2 * R) / (w * 0.84); i++) {
      const v = -R + i * w * 0.84 + jog(w * 0.05),
        a = -0.35 + jog(0.035),
        e = jog(w * 0.4),
        [c, n] = [Math.cos(a), Math.sin(a)],
        at = (r) => `${(cx + r * c - v * n + e).toFixed(1)} ${(cy + r * n + v * c).toFixed(1)}`;
      d[i % 2] += `M${at(-R)}L${at(R)}`;
    }
    return { d, l: Math.ceil(2 * R) };
  }

  // ---- what they picked
  let picked = [],
    fav = '';
  try {
    const o = JSON.parse(localStorage.getItem(KEY)) || {};
    if (Array.isArray(o.states)) picked = NAMES.filter((k) => o.states.includes(k));
    if (picked.includes(o.fav)) fav = o.fav;
    if (localStorage.getItem('still') == '1') document.documentElement.classList.add('calm');
  } catch {}
  const keep = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ states: picked, fav }));
    } catch {}
  };

  // ---- the page
  const move = (k) =>
      SHIFT[k] ? ` transform="translate(${SHIFT[k][0]} ${SHIFT[k][1]}) scale(${SHIFT[k][2]})"` : '',
    shape = (k, c, more = '') => `<path class="${c}" d="${STATES[k].d}"${move(k)}${more}/>`,
    tag = (k, [x, y, line], up) =>
      `<g class="tag" data-k="${k}"><path d="${line}"/><text data-t="${k}" x="${x}" y="${y + up}">${k}</text></g>`,
    ALL = Object.keys(STATES),
    BIG = ALL.filter((k) => !SMALL.includes(k));
  $('usa').innerHTML =
    ALL.map((k) => shape(k, SMALL.includes(k) ? 'land far' : 'land', ` data-k="${k}"`)).join('') +
    ALL.map((k) => `<g data-ink="${k}"${move(k)}></g>`).join('') +
    BIG.map((k) => shape(k, 'line')).join('') +
    BIG.filter((k) => !TAGS[k])
      .map((k) => {
        const [x, y] = where(k);
        return `<text data-t="${k}" x="${x}" y="${y + 7}">${k}</text>`;
      })
      .join('') +
    Object.keys(TAGS)
      .map((k) => tag(k, TAGS[k], 0))
      .join('') +
    `<path class="pull" d="${PULL[0]}" stroke-dasharray="2 15"/><path class="pull" d="${PULL[1]}"/>`;
  $('small').innerHTML =
    '<clipPath id="frame"><rect x="772" y="150" width="166" height="140" rx="7"/></clipPath><g clip-path="url(#frame)"><rect x="772" y="150" width="166" height="140" fill="#cfdcd6"/>' +
    AROUND.map((k) => `<path d="${STATES[k].d}" fill="#e6d6b2" stroke="#fff8e6"/>`).join('') +
    SMALL.map((k) => shape(k, 'land', ` data-k="${k}"`)).join('') +
    SMALL.map((k) => `<g data-ink="${k}"></g>`).join('') +
    SMALL.map((k) => shape(k, 'line')).join('') +
    SMALL.map((k) =>
      BOX[k][2] ? tag(k, BOX[k], 0) : `<text data-t="${k}" x="${BOX[k][0]}" y="${BOX[k][1]}">${k}</text>`,
    ).join('') +
    '<text class="say" x="779" y="166">Small states,</text><text class="say" x="779" y="180">made bigger</text>' +
    `</g><rect x="772" y="150" width="166" height="140" rx="7" fill="none" stroke="${BROWN}" stroke-width="1.6"/>`;
  $('list').innerHTML = NAMES.map(
    (k) => `<button data-k="${k}" aria-pressed="false" style="--c:${PEN[k]}">${STATES[k].n}</button>`,
  ).join('');

  const all = (q) => document.querySelectorAll(q),
    count = (n) => `${n} state${n == 1 ? '' : 's'}`;
  function ink(k, fresh) {
    const on = picked.includes(k);
    for (const g of all(`[data-ink=${k}]`)) {
      const id = g.closest('svg').id + k;
      if (!on) {
        g.innerHTML = '';
        continue;
      }
      const w = SMALL.includes(k) ? 5 : 11,
        { d, l } = scribble(k, w);
      g.innerHTML = `<clipPath id="${id}"><path d="${STATES[k].d}"/></clipPath><g clip-path="url(#${id})"><g class="ink${fresh ? ' fresh' : ''}" style="--l:${l}" stroke="${PEN[k]}" stroke-width="${w}"><path d="${d[0]}"/><path d="${d[1]}"/></g></g>`;
    }
    for (const t of all(`[data-t=${k}]`)) t.classList.toggle('on', on && k != 'HI' && !t.closest('.tag'));
    $('list').querySelector(`[data-k=${k}]`).setAttribute('aria-pressed', on);
  }
  function tally() {
    $('n').textContent = picked.length;
    $('fav').disabled = !picked.length;
    $('fav').innerHTML =
      `<option value="">${picked.length ? 'Pick one' : 'None yet'}</option>` +
      picked.map((k) => `<option value="${k}">${STATES[k].n}</option>`).join('');
    $('fav').value = fav;
    $('over').hidden = !picked.length && !before;
    $('over').textContent = before ? 'Put my states back' : 'Start over';
    $('how').textContent = '';
    $('keep').hidden = true;
  }
  let before = null; // what "Start over" cleared, until the next tap
  function tap(k) {
    const on = !picked.includes(k),
      n = STATES[k].n;
    before = null;
    picked = NAMES.filter((q) => (q == k ? on : picked.includes(q)));
    if (!on && fav == k) fav = '';
    ink(k, on);
    tally();
    keep();
    $('said').textContent =
      on && picked.length == 50 ? 'That’s all 50 states!' : `${n} is ${on ? 'in' : 'cleared'}. ${count(picked.length)}.`;
  }
  // On a phone the six small states are tiny on the big map, so a tap there points to the box
  function press(svg, k) {
    const b = STATES[k].b,
      px = svg.clientWidth / 960;
    if (svg.id == 'small' || !SMALL.includes(k) || Math.min(b[2] - b[0], b[3] - b[1]) * px > 20) return tap(k);
    $('said').textContent = 'Small states: use the box below.';
    $('box').classList.remove('look');
    $('box').getBoundingClientRect();
    $('box').classList.add('look');
    $('box').scrollIntoView({ block: 'nearest' });
  }
  // A finger is wider than Rhode Island: a tap just off a state still counts
  for (const [id, keys] of [
    ['usa', ALL],
    ['small', SMALL],
  ])
    $(id).onclick = (e) => {
      const svg = $(id),
        hit = e.target.closest('[data-k]');
      if (hit) return press(svg, hit.dataset.k);
      const m = svg.getScreenCTM().inverse(),
        x = m.a * e.clientX + m.e,
        y = m.d * e.clientY + m.f,
        far = (k) => {
          const [a, b, c, d] = bounds(k),
            to = Math.hypot(Math.max(a - x, 0, x - c), Math.max(b - y, 0, y - d)),
            t = id == 'usa' ? TAGS[k] : BOX[k];
          return t ? Math.min(to, Math.hypot(x - t[0], y - t[1])) : to;
        },
        [d, k] = keys.map((k) => [far(k), k]).sort((a, b) => a[0] - b[0] || STATES[a[1]].a - STATES[b[1]].a)[0];
      if (d < 24 * m.a) press(svg, k);
    };
  $('list').onclick = (e) => {
    const b = e.target.closest('button');
    if (b) tap(b.dataset.k);
  };
  $('fav').onchange = () => {
    fav = $('fav').value;
    keep();
  };
  $('over').onclick = () => {
    const was = picked;
    if (before) {
      [picked, fav] = before;
      before = null;
    } else {
      before = [picked, fav];
      picked = [];
      fav = '';
    }
    for (const k of new Set([...was, ...picked])) ink(k);
    tally();
    keep();
    $('said').textContent = picked.length ? `Your ${count(picked.length)} are back.` : 'All clear. Tap the states you saw.';
  };
  for (const k of picked) ink(k);
  tally();
  if (picked.length) $('said').textContent = `${count(picked.length)} so far. Tap to add more.`;

  // ---- the picture: 1080 x 1920, the size of a story. Words stay clear of the places where apps put their buttons
  const load = (src) =>
    new Promise((ok, no) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = no;
      i.src = src;
    });
  async function picture() {
    const FONT = '"National Park", "Trebuchet MS", sans-serif',
      HAND = 'Grace, cursive',
      [road, title] = await Promise.all([load('/tex/roadmap.webp'), load('/tex/my-2026.svg')]);
    try {
      await Promise.all(['700 36px "National Park"', '400 90px Grace'].map((f) => document.fonts.load(f)));
    } catch {}
    const c = document.createElement('canvas'),
      g = c.getContext('2d'),
      path = (k) => {
        const p = new Path2D(),
          [x, y, z] = SHIFT[k] || [0, 0, 1];
        p.addPath(new Path2D(STATES[k].d), new DOMMatrix([z, 0, 0, z, x, y]));
        return p;
      },
      shade = (color, blur, y) => {
        g.shadowColor = color;
        g.shadowBlur = blur;
        g.shadowOffsetY = y;
      },
      say = (s, x, y, font, color, align = 'left') => {
        g.font = font;
        g.fillStyle = color;
        g.textAlign = align;
        g.fillText(s, x, y);
      },
      color = (k, w) => {
        if (!picked.includes(k)) return;
        const [x, y, z] = SHIFT[k] || [0, 0, 1];
        g.save();
        g.clip(path(k));
        g.translate(x, y);
        g.scale(z, z);
        g.lineCap = 'round';
        g.lineWidth = w;
        g.strokeStyle = PEN[k];
        g.globalAlpha = 0.78;
        for (const d of scribble(k, w).d) g.stroke(new Path2D(d));
        g.restore();
      },
      // State letters: brown on paper, white with a dark edge on marker
      letters = (k, x, y, px) => {
        const on = picked.includes(k) && k != 'HI'; // Hawaii's letters are in the sea
        g.font = `700 ${px}px ${FONT}`;
        g.textAlign = 'center';
        if (on) {
          g.lineWidth = px * 0.16;
          g.strokeStyle = '#3a2511';
          g.strokeText(k, x, y);
        }
        g.fillStyle = on ? '#fff' : '#8b6a45';
        g.fillText(k, x, y);
      };
    c.width = 1080;
    c.height = 1920;
    g.lineJoin = 'round';

    // The road map, washed out, a little darker at the edges
    g.drawImage(road, -120, -190, 1700, 2125);
    g.fillStyle = '#faf0d6bd';
    g.fillRect(0, 0, 1080, 1920);
    g.save();
    shade('#6e4619', 120, 0);
    g.globalAlpha = 0.4;
    g.lineWidth = 60;
    g.strokeRect(-32, -32, 1144, 1984);
    g.restore();
    g.drawImage(title, 184, 232, 646, 269);

    // The big map
    g.save();
    g.translate(26, 512);
    g.scale(1000 / 960, 1000 / 960);
    g.translate(0, -13);
    const land = new Path2D();
    for (const k of BIG) land.addPath(path(k));
    g.save();
    shade('#3c230a73', 7, 4);
    g.fillStyle = PAPER;
    g.fill(land);
    g.restore();
    g.fillStyle = TAN;
    for (const k of SMALL) g.fill(path(k));
    for (const k of ALL) color(k, SMALL.includes(k) ? 5 : 11);
    g.strokeStyle = BROWN;
    g.lineWidth = 1.7;
    g.stroke(land);
    for (const k of BIG) {
      const [x, y] = where(k),
        px = TAGS[k] ? 13.7 : 19;
      letters(k, x, y + px * 0.35, px);
    }
    g.strokeStyle = '#b5402a';
    g.lineWidth = 6.5;
    g.lineCap = 'round';
    g.setLineDash([2, 15]);
    g.stroke(new Path2D(PULL[0]));
    g.setLineDash([]);
    g.stroke(new Path2D(PULL[1]));
    g.restore();

    // The box with the small states
    const box = new Path2D();
    box.roundRect(772, 150, 166, 140, 7);
    g.save();
    g.translate(478, 1140);
    g.scale(476 / 166, 476 / 166);
    g.translate(-772, -150);
    g.save();
    shade('#3c230a59', 14, 7);
    g.fillStyle = '#cfdcd6';
    g.fill(box);
    g.restore();
    g.save();
    g.clip(box);
    g.lineWidth = 1;
    for (const k of AROUND) {
      g.fillStyle = '#e6d6b2';
      g.fill(path(k));
      g.strokeStyle = '#fff8e6';
      g.stroke(path(k));
    }
    g.fillStyle = PAPER;
    for (const k of SMALL) g.fill(path(k));
    for (const k of SMALL) color(k, 5);
    for (const k of SMALL) {
      g.strokeStyle = BROWN;
      g.lineWidth = 1.1;
      g.stroke(path(k));
      const [x, y, line] = BOX[k];
      if (line) {
        g.strokeStyle = '#8b6a45';
        g.lineWidth = 0.9;
        g.stroke(new Path2D(line));
        say(k, x, y, `700 7.5px ${FONT}`, '#6d5031', 'center');
      } else letters(k, x, y, 7.5);
    }
    say('Small states,', 779, 167, `700 12.5px ${FONT}`, BROWN);
    say('made bigger', 779, 180.5, `700 12.5px ${FONT}`, BROWN);
    g.restore();
    g.strokeStyle = BROWN;
    g.lineWidth = 1.4;
    g.stroke(box);
    g.restore();

    // The two cards. Without a favorite, the number gets all the room. An empty map keeps both to write in
    const n = picked.length,
      card = (y, h, label) => {
        const p = new Path2D();
        p.roundRect(62.5, y + 2.5, 385, h - 5, 20);
        g.save();
        shade('#3c230a4d', 9, 6);
        g.fillStyle = PAPER;
        g.fill(p);
        g.restore();
        g.strokeStyle = BROWN;
        g.lineWidth = 5;
        g.stroke(p);
        say(label, 88, y + 50, `700 36px ${FONT}`, BROWN);
      },
      write = (s, y, px, pen) => {
        g.save();
        do g.font = `400 ${px}px ${HAND}`;
        while (g.measureText(s).width > 335 && (px -= 2) > 40);
        g.translate(255, y);
        g.rotate(-0.06);
        say(s, 0, px * 0.33, g.font, pen, 'center');
        g.restore();
      };
    if (fav || !n) {
      card(1140, 190, 'States I saw');
      card(1354, 187, 'My favorite');
      if (n) write(String(n), 1258, 150, '#c8412c');
      if (fav) write(STATES[fav].n, 1472, 92, '#2a72ad');
    } else {
      card(1140, 401, 'States I saw');
      write(String(n), 1366, 330, '#c8412c');
    }
    say(SITE, 507, 1578, `700 28px ${FONT}`, '#6d5031', 'center');
    return c;
  }

  // ---- saving it
  let busy = false,
    file = null;
  function download(f) {
    const u = URL.createObjectURL(f),
      a = document.createElement('a');
    a.href = u;
    a.download = f.name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 60000);
    $('keep').hidden = true;
    $('how').textContent = 'Saved. Look in your downloads.';
  }
  $('save').onclick = async () => {
    if (busy) return;
    busy = true;
    $('how').textContent = '';
    $('keep').hidden = true;
    try {
      const c = await picture();
      if (inside) {
        // A data: picture can be pressed and held in every browser, also inside other apps
        $('shot').src = c.toDataURL('image/png');
        $('shot').alt = `Your map of 2026, with ${count(picked.length)} colored in${fav ? `. My favorite: ${STATES[fav].n}` : ''}.`;
        $('hold').showModal();
        return;
      }
      const b = await new Promise((ok) => c.toBlob(ok, 'image/png'));
      c.width = 1;
      if (!b) throw new Error('picture');
      file = new File([b], 'my-2026-in-states.png', { type: 'image/png' });
      if (!(touch && navigator.share && navigator.canShare && navigator.canShare({ files: [file] })))
        return download(file);
      try {
        // Sharing on an iPhone includes "Save Image". On Android it doesn't, so a download is offered too
        await navigator.share({ files: [file] });
        $('keep').hidden = ios;
      } catch (e) {
        if (!e || e.name != 'AbortError') download(file);
        else $('keep').hidden = ios;
      }
    } catch {
      $('how').textContent = 'The picture didn’t work. Please try again.';
    } finally {
      busy = false;
    }
  };
  $('keep').onclick = () => file && download(file);
  $('holdWhy').textContent = `Then choose ${ios ? '“Save to Photos”' : '“Save” or “Download”'}. Nothing happens? Take a screenshot, or tap the three dots and open this page in ${ios ? 'Safari' : 'your browser'}.`;
  $('holdOk').onclick = () => $('hold').close();

  // Keep the site on the device, so this page opens without a signal too
  if ('serviceWorker' in navigator)
    addEventListener('load', () =>
      navigator.serviceWorker
        .register('/sw.js')
        .then((r) => {
          if (r.waiting && navigator.serviceWorker.controller) r.waiting.postMessage('now');
        })
        .catch(() => {}),
    );
}
