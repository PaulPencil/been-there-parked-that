{
  const $ = (i) => document.getElementById(i),
    esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';'),
    many = (n, w) => `${n} ${w}${n == 1 ? '' : 's'}`;
  const MON = 'January February March April May June July August September October November December'.split(
    ' ',
  );
  const icon = (k) => `<svg class="i" viewBox="0 0 256 256" aria-hidden="true">${ICON[k]}</svg>`;

  // The sample trip
  const T = [
    ['NY', 'June 2019', 'Niagara Falls. We got soaked and loved it.'],
    ['ME', 'September 2019', 'It rained all week and nobody cared.'],
    ['VT', 'October 2019', 'We held our breath all the way across.'],
    ['KY', 'June 2020', 'Even the barns are fancy here.'],
    ['VA', 'August 2020', 'Stony Man. Worth every step.'],
    ['NC', 'October 2020', 'Cape Hatteras. The stripes go on forever.'],
    ['TN', 'May 2021', 'Cades Cove, before anyone else was up.'],
    ['IL', 'July 2021', 'Route 66. No gas, but great photos.'],
    ['MO', 'July 2021', 'Yes, we rode to the top.'],
    ['WI', 'September 2021', 'Cheese curds for lunch. Again.'],
    ['MN', 'October 2021', 'So loud we had to shout.'],
    ['SD', 'May 2022', 'Horsethief Lake. Site 14 is the one you want.', ['SD', 'SD2']],
    ['WY', 'July 2022', 'Smells like eggs. Worth it.'],
    ['UT', 'September 2022', 'Bryce Canyon at first light. Carol said I told you so.', ['UT2', 'UT3']],
    ['AZ', 'October 2022', 'North Rim. Half the people, twice the quiet.', ['AZ', 'AZ2']],
    ['MT', 'August 2022', 'The quietest lake I ever heard.'],
    ['CO', 'October 2022', 'Mesa Verde. We stayed until they closed the gate.'],
    ['NV', 'November 2022', 'Not one tree for an hour.'],
    ['TX', 'March 2023', 'Big Bend. That cloud followed us all day.'],
    ['OK', 'May 2023', 'A round barn. No corners to sweep.'],
    ['KS', 'June 2023', 'Wheat all the way to the sky.'],
    ['NE', 'August 2023', 'They all faced the same way. So did we.'],
    ['NM', 'October 2023', 'Two days on the Gila. More horses than cars.'],
    ['ID', 'May 2024', 'Every hill greener than the last.'],
    ['CA', 'June 2024', 'Tioga Road, the week it opened.'],
    ['OR', 'July 2024', 'Followed these three all the way around Crater Lake.', ['OR', 'OR2']],
    ['FL', 'February 2025', 'Nobody checked the time.'],
    ['AK', 'July 2025', 'A river made of ice.'],
    ['WA', 'August 2025', 'Up above the fog in the Olympics.'],
    ['HI', 'December 2025', 'Hold on to your hat.'],
  ];
  const SAMPLE = {
    name: 'My memories',
    photo: PHOTOS.VA[0],
    paper: 'black',
    states: {},
    loose: [],
    lay: {},
    mix: {},
    deco: {
      title: [
        ['pets-on-leash', 84, 108, 8, 17],
        ['pencil:tree', 17, 62, -6, 22],
        ['pencil:tree', 27, 72, 5, 15],
      ],
      'ME:0': [['lighthouse', 11, 80, -8, 16]],
      'VA:0': [['trailhead', 14, 112, -9, 17]],
      'TN:0': [
        ['pencil:heart', 88, 12, 9, 16],
        ['coffee', 90, 93, 8, 15],
      ],
      'MN:0': [['fishing', 89, 35, 8, 17]],
      'SD:0': [['canoe-access', 87, 41, 7, 17]],
      'WY:0': [['photography', 14, 112, -8, 16]],
      'UT:0': [['falling-rocks', 84, 17, 8, 20]],
      'AZ:0': [['rattlesnakes', 17, 82, -6, 22]],
      'CO:0': [['star-gazing', 10, 93, -8, 17]],
      'NM:0': [
        ['horseback-riding', 14, 47, -8, 19],
        ['star', 88, 19, 10, 15],
      ],
      'CA:0': [['bear-viewing', 11, 95, -7, 21]],
      'OR:0': [
        ['ice-cream', 24, 55, -8, 16],
        ['pencil:sun', 84, 88, 0, 22],
      ],
      'WA:0': [['deer-viewing', 90, 49, 7, 20]],
      back: [['campground', 80, 104, 6, 20]],
    },
  };
  for (const k in SAMPLE.deco) SAMPLE.deco[k] = SAMPLE.deco[k].map(([s, x, y, r, z]) => ({ s, x, y, r, z }));
  T.forEach(
    ([k, w, n, p], t) =>
      (SAMPLE.states[k] = {
        when: w || '',
        what: n || '',
        pics: (p || (PHOTOS[k] ? [k] : [])).map((q, i) => ({
          src: PHOTOS[q][0],
          a: PHOTOS[q][1],
          ...(i ? {} : { sm: `small/${q}.webp` }),
        })),
        t,
      }),
  );

  let mine = null,
    S = SAMPLE,
    cur = null,
    mode = '',
    rigPhoto = '',
    rigRaw = null,
    saver = null;
  // p.c is the part of a photo kept in the album, p.m the part shown on the map, p.a the kept part's shape, p.o how it was turned or flipped
  const onMap = (p) => (p && p.m ? { id: p.id, c: p.m, o: p.o } : p),
    whole = [0, 0, 1, 1],
    wholeA = (p) => (p.c ? (p.a * p.c[3]) / p.c[2] : p.a || 1.5),
    stateA = (k) => {
      const [a, b, c, d] = STATES[k].b;
      return (c - a) / (d - b);
    };
  const within = (r, ar, o) => {
    const w = Math.min(r[2] * o, r[3] * ar) / o,
      h = (w * o) / ar;
    return [r[0] + (r[2] - w) / 2, r[1] + (r[3] - h) / 2, w, h];
  };
  const sized = (r, w, h) => [
    Math.max(0, Math.min(1 - w, r[0] + r[2] / 2 - w / 2)),
    Math.max(0, Math.min(1 - h, r[1] + r[3] / 2 - h / 2)),
    w,
    h,
  ];
  const around = (r, ar, o) => {
    const w = Math.min(Math.max(r[2] * o, r[3] * ar), o, ar);
    return sized(r, w / o, w / ar);
  };
  const onStamp = (p) => (p && p.m ? { id: p.id, c: around(p.m, 260 / 236, wholeA(p)), o: p.o } : p);
  // The photo that fills the state: the one they chose, or else the first they added. The album keeps its own order.
  const first = (v) => (v.pics.length > 1 && v.top && v.pics.find((p) => p.id == v.top)) || v.pics[0];
  const own = () => S !== SAMPLE,
    small = () => matchMedia('(max-width:860px)').matches,
    keep = () => mine && Store.saveMap(mine);
  const year = (w) => (String(w).match(/\b(19|20)\d\d\b/) || [''])[0];
  const when = (w) => {
    const y = year(w);
    if (!y) return 1e9;
    const m = MON.findIndex((n) => String(w).toLowerCase().includes(n.slice(0, 3).toLowerCase()));
    return y * 12 + (m < 0 ? 0 : m);
  };
  const sorted = () =>
    Object.entries(S.states).sort((a, b) => when(a[1].when) - when(b[1].when) || a[1].t - b[1].t);
  const total = () => Object.values(S.states).reduce((n, v) => n + v.pics.length, 0);
  const span = () => {
    const y = Object.values(S.states)
      .map((v) => year(v.when))
      .filter(Boolean)
      .sort();
    return y.length ? (y[0] == y.at(-1) ? y[0] : `${y[0]} to ${y.at(-1)}`) : '';
  };
  const tally = () => {
    const n = Object.keys(S.states).length;
    return n
      ? `${n} of 50 states${span() ? ', ' + span() : ''}`
      : 'No states yet. Add photos, or tap a state you’ve been to.';
  };

  let intro = false;
  function draw(fresh) {
    const n = Object.keys(S.states).length,
      o = own();
    const d = mode == 'setup' ? D : S,
      glass = d.look == 'glass',
      held = $('map').contains(document.activeElement) && document.activeElement.dataset.k;
    dress(d);
    // Choosing a state only marks it. The map itself is drawn again when something on it has changed
    const line = sorted(),
      same = (o ? 'm' : 's') + glass + line.map(([k, v]) => k + Store.small(onMap(first(v)))).join();
    if (same != draw.last || fresh) {
      draw.last = same;
      $('map').innerHTML =
        '<g id="mapg">' +
        Object.entries(STATES)
          .filter(([k]) => !S.states[k])
          .map(
            ([k, m]) =>
              `<path class="base" data-k="${k}" d="${m.d}" tabindex="0" role="button" aria-label="Add ${m.n}"/>`,
          )
          .join('') +
        line
          .map(([k, v], i) => {
            const m = STATES[k],
              [x, y, X, Y] = m.b,
              u = Store.small(onMap(first(v)));
            return `<g data-k="${k}" class="${k == fresh ? 'new ' : ''}" style="--n:${intro ? i : 0}" tabindex="0" role="button" aria-label="${m.n}">${intro || k == fresh ? `<path class="base" d="${m.d}"/>` : ''}<g class="pic">${u ? `<clipPath id="c${k}"><path d="${m.d}"/></clipPath><image href="${esc(u)}" x="${x}" y="${y}" width="${X - x}" height="${Y - y}" preserveAspectRatio="xMidYMid slice" clip-path="url(#c${k})"/>` : `<path class="flat" d="${m.d}"/>${m.a > 2500 ? `<text x="${m.c[0]}" y="${m.c[1] + 7}">${k}</text>` : ''}`}${glass && u ? `<path class="gloss" d="${m.d}"/>` : ''}<path class="edge" d="${m.d}"/></g></g>`;
          })
          .join('') +
        '</g>';
      if (held) {
        const b = $('map').querySelector(`[data-k=${held}]`);
        if (b) b.focus({ preventScroll: true });
      }
    }
    for (const g of $('map').querySelectorAll('g[data-k]')) {
      g.classList.toggle('cur', g.dataset.k == cur);
      if (g.dataset.k != fresh) g.classList.remove('new');
    }
    // The outline of the picked state lies on top of the whole map, so its neighbors can't cover it
    let ring = $('ring');
    if (!ring) {
      ring = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      ring.id = 'ring';
      $('mapg').append(ring);
    }
    const on = cur && S.states[cur] ? STATES[cur].d : '';
    if (ring.getAttribute('d') != on) {
      ring.setAttribute('d', on);
      ring.classList.remove('go');
      if (on) {
        ring.getBoundingClientRect();
        ring.classList.add('go');
      }
    }
    peek();
    $('title').textContent = o ? S.name : 'Been there, parked that';
    $('head').classList.toggle('site', !o);
    $('count').textContent = (o ? '' : 'Sample map: ') + tally();
    if (mode != 'setup') road();
    $('states').hidden = $('mineNote').hidden = !o;
    $('sampleNote').hidden = $('intro').hidden = o;
    $('make').hidden = o;
    $('make').textContent = mine ? 'Back to my map' : 'Make my map';
    $('many').hidden = $('more').hidden = !o;
    $('pic').hidden = !n;
    if (o) {
      $('list').innerHTML = Object.entries(STATES)
        .map(([k, m]) => `<button data-k="${k}" aria-pressed="${!!S.states[k]}">${m.n}</button>`)
        .join('');
      $('where').textContent = Store.broken
        ? 'This browser won’t keep your photos after you close the page. Save a backup before you go.'
        : 'Everything is saved on this device as you go. Nothing is posted.';
      const f = mine.fresh || 0;
      $('safe').hidden = !f;
      $('safeText').textContent =
        f == 1 ? '1 new photo is only on this device.' : `${f} new photos are only on this device.`;
    } else $('safe').hidden = true;
  }
  /* The road under the map. The car stays put and the country goes by; the stop beside it is the one marked on the map */
  let here = '',
    driven = 0,
    rolled = 0;
  const farAway = () =>
    ($('far').style.transform =
      `translate3d(${(-lane.scrollLeft * 0.5 - wide() * 0.25 - rolled * 0.55).toFixed(1)}px,0,0)`);
  const lane = $('lane'),
    drive = $('drive');
  $('car').firstElementChild.innerHTML = Road.car;
  {
    const [a, b] = drive.querySelectorAll('.go');
    a.innerHTML = icon('back');
    b.innerHTML = icon('next');
    a.onclick = () => pull(-1);
    b.onclick = () => pull(1);
  }
  function road() {
    const o = own(),
      l = sorted(),
      key =
        (o ? 'm' : 's') +
        l
          .map(
            ([k, v]) =>
              k +
              v.when +
              (first(v)
                ? Store.small(onMap(first(v))).length +
                  ':' +
                  (first(v).id || '') +
                  (first(v).o || '') +
                  (first(v).m || '')
                : ''),
          )
          .join() +
        S.photo.length +
        won;
    if (road.key == key) return;
    const fresh = !road.key || road.key[0] != key[0];
    road.key = key;
    const stop = (k, h) => `<li class="stop" data-at="${k}">${Road.near(k)}${h}</li>`,
      x = lane.scrollLeft;
    lane.innerHTML =
      stop(
        'start',
        `<button class="board ask" data-go="1">${o && !l.length ? 'Your road starts here' : 'Swipe to drive'}</button>`,
      ) +
      l
        .map(([k, v]) => {
          const p = first(v),
            u = p && Store.small(onMap(p));
          return stop(
            k,
            `${won == k ? `<span class="prize thump">${artImg('stamp', k)}</span>` : ''}<button class="board" data-k="${k}" aria-label="${esc(STATES[k].n)}${v.when ? ', ' + esc(v.when) : ''}">${u ? `<img src="${esc(u)}" alt="" loading="lazy" draggable="false">` : `<b class="blank">${k}</b>`}<span>${STATES[k].n}<i>${esc(short(v.when) || '')}</i></span></button>`,
          );
        })
        .join('') +
      stop(
        'end',
        `<button class="board ask" data-new="1">${o ? 'Where to next?<br>Add photos' : 'Your trip here.<br>Make my map'}</button>`,
      );
    hydrate(lane);
    $('far').innerHTML = ['start', ...l.map((q) => q[0]), 'end']
      .map((k) => `<div>${Road.far(k)}</div>`)
      .join('');
    lane.scrollLeft = fresh ? 0 : x;
    seen();
    keeps(l, fresh);
    requestAnimationFrame(follow);
  }
  const stops = () => lane.children,
    wide = () => stops()[0].offsetWidth;
  let still = 0;
  function seen() {
    if (!stops().length) return;
    const w = wide(),
      x = lane.scrollLeft,
      i = Motion.clamp(Math.round(x / w), 0, stops().length - 1),
      d = x - driven;
    let k = stops()[i].dataset.at;
    driven = x;
    farAway();
    for (const q of $('car').querySelectorAll('.wheel'))
      q.style.transform = `rotate(${((x + rolled) * 2.2).toFixed(0)}deg)`;
    if (Math.abs(d) > 0.5) {
      drive.classList.add('moving');
      if (Math.abs(d) > 2) drive.classList.toggle('back', d < 0);
      clearTimeout(still);
      still = setTimeout(() => drive.classList.remove('moving', 'back'), 260);
    }
    if (bound) {
      if (k != bound || Math.abs(x - i * w) > 3) k = bound;
      else free();
    }
    if (here != k) reach(k, !bound);
    const [a, b] = drive.querySelectorAll('.go');
    a.disabled = x < w * 0.5;
    b.disabled = x > w * (stops().length - 1.5);
  }
  // Where the car is headed when it was sent somewhere. The pin and the sign go there at once and ignore the stops it passes
  let bound = '',
    lost = 0;
  const free = () => {
    bound = '';
    clearTimeout(lost);
  };
  for (const t of ['pointerdown', 'wheel', 'touchstart']) lane.addEventListener(t, free, { passive: true });
  let settle = 0;
  function reach(k, wait) {
    here = k;
    for (const s of stops()) s.classList.toggle('here', s.dataset.at == k);
    clearTimeout(settle);
    const go = () => hop(STATES[k] ? k : '');
    if (wait && $('hop').dataset.k !== undefined) settle = setTimeout(go, 170);
    else go();
  }
  // The pin on the map is set down on the stop you're at: lifted off one state, put down on the next, never dragged across the map
  function hop(k) {
    const h = $('hop'),
      was = h.dataset.k;
    h.dataset.k = k;
    h.hidden = !k;
    if (!k || was == k) return;
    const [x, y] = STATES[k].c;
    h.style.left = x / 9.75 + '%';
    h.style.top = y / 6.1 + '%';
    if (Motion.calm()) return;
    h.getAnimations().forEach((a) => a.cancel());
    h.animate(
      [
        { transform: 'translateY(-12px)', opacity: 0 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 240, easing: 'cubic-bezier(.2,.8,.3,1)' },
    );
  }
  // Postcards and stamps from the trip. They are put in well before anyone gets there: the whole row, not only the ones in view.
  // Pictures of the person's own trip are drawn ahead too, and whatever is swiped into view jumps the line
  let moved = 0,
    nigh = null,
    edge = null,
    soonKeep = 0;
  Art.busy = () => performance.now() - moved < 160;
  const pour = (b, ahead) => {
    for (const im of b.querySelectorAll('img[data-art]:not([src])')) {
      const [a, k] = im.dataset.art.split(':');
      art(a, k, ahead).then((u) => {
        if (u) im.src = u;
      });
    }
  };
  function keeps(l, fresh) {
    const got = l.filter(([k, v]) => v.pics.length),
      K = $('keeps');
    K.hidden = !got.length;
    for (const o of [nigh, edge]) if (o) o.disconnect();
    clearTimeout(soonKeep);
    const all = () => {
      for (const b of K.querySelectorAll('.it')) pour(b, true);
    };
    if (own())
      soonKeep = setTimeout(() => {
        Art.tidy(new Set(Object.keys(S.states).flatMap((k) => [artId('card', k), artId('stamp', k)])));
        if (Art.aside()) all();
      }, 2500);
    if (!got.length) return;
    for (const [id, kind, amt] of [
      ['cardRail', 'card', 2.2],
      ['stampRail', 'stamp', 5],
    ]) {
      const r = $(id),
        list = kind == 'card' ? got : [...got].reverse(),
        x = r.scrollLeft,
        pic = (kind, k, alt) =>
          `<img class="${kind}" data-art="${kind}:${k}" alt="" decoding="sync" fetchpriority="low" draggable="false">`;
      r.classList.toggle('few', list.length < 4);
      r.firstElementChild.innerHTML = list
        .map(([k, v]) => {
          const tilt = `--r:${rnd(k + kind, amt).toFixed(1)}deg`,
            n = STATES[k].n;
          return kind == 'stamp'
            ? `<button class="it" data-k="${k}" style="${tilt}" aria-label="${esc(n)}, see it in the album">${pic(kind, k)}</button>`
            : `<div class="it pc" data-k="${k}" style="${tilt}"><button class="flip" aria-pressed="false" aria-label="Postcard from ${esc(n)}. Turn it over"><span class="faces"><span class="front">${pic('card', k)}</span><span class="rear"><span class="said">${esc(v.what || 'Wish you were here.')}</span><span class="to"><i></i><i></i></span><b>${esc(n)}</b><em>${esc(v.when || '')}</em>${pic('stamp', k)}</span></span></button><button class="link open" hidden>See it in the album</button></div>`;
        })
        .join('');
      r.scrollLeft = fresh ? 0 : x;
    }
    poured = () => {
      poured = null;
      nigh = new IntersectionObserver(
        (es) => {
          if (es.some((e) => e.isIntersecting)) {
            nigh.disconnect();
            all();
          }
        },
        { rootMargin: '1600px 0px' },
      );
      nigh.observe(K);
    };
    if (landed) poured();
    edge = new IntersectionObserver(
      (es) => {
        for (const e of es)
          if (e.isIntersecting) {
            edge.unobserve(e.target);
            pour(e.target);
          }
      },
      { rootMargin: '200px 0px' },
    );
    for (const b of K.querySelectorAll('.it')) edge.observe(b);
  }
  for (const r of [$('cardRail'), $('stampRail')]) {
    r.addEventListener('click', (e) => {
      const b = e.target.closest('[data-k]');
      if (!b) return;
      const f = e.target.closest('.flip');
      if (!f) return goTo(b.dataset.k + ':0');
      const on = b.classList.toggle('over');
      f.setAttribute('aria-pressed', on);
      b.lastElementChild.hidden = !on;
      for (const o of r.querySelectorAll('.pc.over'))
        if (o != b) {
          o.classList.remove('over');
          o.firstElementChild.setAttribute('aria-pressed', false);
          o.lastElementChild.hidden = true;
        }
    });
    let x0 = 0,
      run = null;
    r.addEventListener('scroll', () => (moved = performance.now()), { passive: true });
    Motion.drag(r, {
      can: (d, e) => e.pointerType == 'mouse',
      start() {
        if (run) run.stop();
        x0 = r.scrollLeft;
        r.classList.add('held');
      },
      move(d) {
        r.scrollLeft = x0 - d;
      },
      end(d, v) {
        const to = Motion.clamp(r.scrollLeft - v * 0.4, 0, r.scrollWidth - r.clientWidth);
        run = Motion.spring({
          x: r.scrollLeft,
          v: -v,
          to,
          quick: 0.9,
          rest: 0.5,
          step: (x) => (r.scrollLeft = x),
          done() {
            r.classList.remove('held');
          },
        });
      },
    });
  }
  /* Scrolling the page moves things too. Nothing waits for it or takes it over: the page scrolls as always, and these follow.
   The car rolls on, the album is lifted off the table, the keepsakes slide past each other, the moon comes up over the camp */
  let eased = scrollY,
    slack = 0,
    easing = 0;
  const seenBy = (el, h) => {
    const r = el.getBoundingClientRect(),
      top = r.top + slack;
    return top + r.height < -80 || top > h + 80 || !r.height
      ? null
      : [(h - top) / (h + r.height), { top, height: r.height }];
  };
  const q0 = (top, h) => top < h + 200 && top > -$('book').offsetHeight * 1.5;
  function follow() {
    if (!stops().length) return;
    const h = innerHeight,
      calm = Motion.calm(),
      B = $('book');
    let q = seenBy(drive, h);
    if (q && !calm) {
      const was = rolled;
      rolled = (Motion.clamp(q[0], 0, 1) - 0.5) * (small() ? 150 : 260);
      if (Math.abs(rolled - was) > 0.2) {
        $('car').style.translate = `${rolled.toFixed(1)}px 0`;
        farAway();
        for (const w of $('car').querySelectorAll('.wheel'))
          w.style.transform = `rotate(${((lane.scrollLeft + rolled) * 2.2).toFixed(0)}deg)`;
        drive.classList.add('moving');
        drive.classList.toggle('back', rolled < was - 0.6);
        clearTimeout(still);
        still = setTimeout(() => drive.classList.remove('moving', 'back'), 220);
      }
    }
    const r = $('album').getBoundingClientRect(),
      top = r.top + slack + B.offsetTop - (B.offsetParent == $('album') ? 0 : $('album').offsetTop),
      t = calm ? 1 : Motion.clamp((h - top) / Math.min(B.offsetHeight * 0.95, h * 0.82), 0, 1),
      e = (1 - t) ** 1.6;
    B.style.rotate = t < 1 ? `x ${(e * 56).toFixed(2)}deg` : '';
    B.style.scale = t < 1 ? (1 - e * 0.1).toFixed(4) : '';
    if (q0(top, h)) scrollOpen(top, h);
    for (const [id, way] of [
      ['cardRail', -1],
      ['stampRail', 1],
    ]) {
      q = seenBy($(id), h);
      if (q)
        $(id).firstElementChild.style.transform = calm
          ? ''
          : `translate3d(${((Motion.clamp(q[0], 0, 1) - 0.5) * way * (small() ? 170 : 320)).toFixed(1)}px,0,0)`;
    }
    q = seenBy($('night'), h);
    if (q) {
      const u = calm ? 0 : 1 - Motion.clamp((h - q[1].top) / (q[1].height + 60), 0, 1);
      for (const im of $('night').querySelectorAll('img')) {
        const y = { sky: 0, moon: 0.5, hills: 0.16, front: 0.07 }[im.dataset.layer] * u * q[1].height;
        im.style.transform = y ? `translate3d(0,${y.toFixed(1)}px,0)` : '';
      }
    }
  }
  const ease = (t) => {
    const y = scrollY,
      dt = Math.min(50, t - (ease.t || t - 16));
    ease.t = t;
    eased += (y - eased) * (1 - Math.exp(-dt / 85));
    if (Math.abs(y - eased) > innerHeight * 0.7) eased = y - Math.sign(y - eased) * innerHeight * 0.7;
    if (Math.abs(y - eased) < 0.4 || Motion.calm()) {
      eased = y;
      easing = 0;
      ease.t = 0;
    } else easing = requestAnimationFrame(ease);
    slack = y - eased;
    follow();
  };
  addEventListener(
    'scroll',
    () => {
      moved = performance.now();
      if (!easing) easing = requestAnimationFrame(ease);
    },
    { passive: true },
  );
  addEventListener('resize', () => follow());
  const driveTo = (i, smooth = true) => {
      i = Motion.clamp(i, 0, stops().length - 1);
      const k = stops()[i].dataset.at;
      free();
      if (smooth && Math.abs(lane.scrollLeft - i * wide()) > 3) {
        bound = k;
        lost = setTimeout(() => {
          free();
          seen();
        }, 2500);
        if (here != k) reach(k);
      }
      lane.scrollTo({ left: i * wide(), behavior: smooth && !Motion.calm() ? 'smooth' : 'auto' });
    },
    pull = (d) => {
      const i = bound ? [...stops()].findIndex((s) => s.dataset.at == bound) : -1;
      driveTo((i < 0 ? Math.round(lane.scrollLeft / wide()) : i) + d);
    };
  const parkAt = (k) => {
    const i = [...stops()].findIndex((s) => s.dataset.at == k);
    if (i >= 0) driveTo(i);
  };
  lane.addEventListener(
    'scroll',
    () => {
      if (!seen.q)
        seen.q = requestAnimationFrame(() => {
          seen.q = 0;
          seen();
        });
    },
    { passive: true },
  );
  lane.addEventListener('click', (e) => {
    const b = e.target.closest('.board');
    if (!b) return;
    if (b.dataset.new)
      return own()
        ? ($('many').firstElementChild.nextElementSibling?.click() ??
            $('many').querySelector('input').click())
        : begin();
    if (b.dataset.go) return pull(1);
    const s = b.closest('.stop');
    if (!s.classList.contains('here')) return parkAt(s.dataset.at);
    open(b.dataset.k);
  });
  lane.addEventListener('keydown', (e) => {
    if (e.target == lane && (e.key == 'ArrowLeft' || e.key == 'ArrowRight')) {
      e.preventDefault();
      pull(e.key == 'ArrowRight' ? 1 : -1);
    }
  });
  // A mouse can take hold of the road too, and give it a push
  {
    let x0 = 0,
      run = null;
    Motion.drag(lane, {
      can: (d, e) => e.pointerType == 'mouse',
      start() {
        if (run) run.stop();
        x0 = lane.scrollLeft;
        lane.classList.add('held');
      },
      move(d) {
        lane.scrollLeft = x0 - d;
      },
      end(d, v) {
        const w = wide(),
          to = Motion.clamp(Math.round((lane.scrollLeft - v * 0.32) / w), 0, stops().length - 1) * w;
        run = Motion.spring({
          x: lane.scrollLeft,
          v: -v,
          to,
          quick: 0.6,
          rest: 0.4,
          step: (x) => (lane.scrollLeft = x),
          done() {
            lane.classList.remove('held');
            lane.scrollLeft = to;
          },
        });
      },
    });
  }
  addEventListener('resize', () => {
    const i = [...stops()].findIndex((s) => s.dataset.at == here);
    if (i >= 0) driveTo(i, false);
    seen();
  });
  const refresh = async (k) => {
    await Promise.all(Object.values(S.states).map((v) => Store.thumb(onMap(first(v)))));
    draw(k);
    side();
    book();
  };

  // Beside the map: the cover photo, or the state you picked
  function side() {
    const o = own(),
      el = $('side'),
      was = el.querySelector('#tops')?.scrollLeft || 0;
    $('head').lastElementChild.hidden = mode == 'setup';
    if (!!(cur || mode) != el.classList.contains('sheet')) el.className = cur || mode ? 'sheet' : '';
    if (mode == 'setup')
      el.innerHTML = `<div id="card"><h2>${mine ? 'Your album' : 'Name your album'}</h2><label>What is it called?<input type="text" id="rvName" maxlength="28" autocomplete="off" value="${esc(mine ? mine.name : '')}" placeholder="My memories"></label><svg id="peek" viewBox="0 0 975 610" aria-hidden="true"></svg><div class="opt"><b>Map color</b>${swatches('dtint', Look.MAPS, D.tint, 'Map color')}</div><div class="opt"><b>Map style</b><div class="seg" data-seg="dlook" role="group" aria-label="Map style">${[
        ['', 'Solid'],
        ['glass', 'Glass'],
      ]
        .map(([v, n]) => `<button data-v="${v}" aria-pressed="${(D.look || '') == v}">${n}</button>`)
        .join(
          '',
        )}</div></div><div class="opt"><b>Album cover color</b>${swatches('dskin', Look.SKINS, D.skin, 'Album cover color')}</div>${rigPhoto ? `<img id="photo" src="${esc(rigPhoto)}" alt=""><button class="step" id="adjRig">${icon('crop')}Adjust photo</button>` : ''}${pick(rigPhoto, rigPhoto ? 'Change the cover photo' : 'Add a photo for the cover')}<div class="row"><button class="sign" id="ok">${mine ? 'Done' : 'Start the map'}</button><button class="link" id="no">Not now</button></div></div>`;
    else if (mode == 'loose') {
      const L = S.loose.slice(0, 24);
      el.innerHTML = `<div id="card"><h2>${S.loose.length == 1 ? 'Where was this?' : 'Where were these?'}</h2><p>${S.loose.length == 1 ? 'This photo doesn’t say which state.' : 'These photos don’t say which state. Tap any from a different state to leave them out for now.'}</p><div id="pickers">${L.map((p) => `<button data-p="${esc(p.id)}" aria-pressed="true" aria-label="Photo"><img src="${esc(Store.small(p))}" alt=""></button>`).join('')}</div><label>State<select id="toState"><option value="">Choose a state</option>${Object.entries(
        STATES,
      )
        .map(([k, m]) => `<option value="${k}">${m.n}</option>`)
        .join(
          '',
        )}</select></label><div class="row"><button class="sign" id="file1">Add them</button><button class="link" id="no">Later</button></div></div>`;
    } else if (cur) {
      const v = S.states[cur],
        m = STATES[cur],
        line = sorted().map((q) => q[0]),
        pos = line.indexOf(cur),
        u = o ? Store.small(onMap(first(v))) : first(v)?.src || '',
        n = v.pics.length,
        hopTo = (k, t, no, ic) =>
          `<button class="round" data-hop="${k || ''}"${k ? '' : ' disabled'} aria-label="${k ? t + STATES[k].n : no}">${icon(ic)}</button>`;
      const media =
        (o && u
          ? `<div class="proud"><div id="shape">${inShape(cur, u)}</div><div id="won"${won == cur ? ' class="thump"' : ''}>${artImg('stamp', cur, `Your ${m.n} stamp`)}</div></div><button class="step" id="adj">${icon('crop')}Adjust photo</button>` +
            (n > 1
              ? `<div><p id="topTip"><b>Which photo goes on the map?</b> ${n == 2 ? 'Both' : 'All ' + n} are in the album.</p><div id="tops" role="group" aria-labelledby="topTip">${v.pics.map((p, i) => `<button data-top="${esc(p.id)}" aria-pressed="${p == first(v)}" aria-label="Photo ${i + 1}"><img data-id="${esc(p.id)}" alt=""></button>`).join('')}</div></div>`
              : '')
          : u
            ? `<img id="photo" src="${esc(u)}" alt="" draggable="false" style="aspect-ratio:${first(v).a || 1.5};background:url(${esc(first(v).sm || '')}) center/cover">`
            : '') + (o ? pick(n, n ? 'Add more photos' : 'Add photos', 1) : '');
      // While someone is typing, only the photos are redrawn
      if (
        el.dataset.k == cur &&
        el.querySelector('#media') &&
        el.contains(document.activeElement) &&
        document.activeElement.matches('input[type=text]')
      )
        el.querySelector('#media').innerHTML = media;
      else
        el.innerHTML =
          `<div id="card" class="notice"><div class="along">${hopTo(line[pos - 1], 'Back to ', 'This is the first stop', 'back')}<div><h2>${m.n}</h2>${o || !v.when ? `<p class="when">Stop ${pos + 1} of ${line.length}</p>` : `<p class="when">${esc(v.when)}</p>`}</div>${hopTo(line[pos + 1], 'On to ', 'This is the last stop', 'next')}</div><div id="media">${media}</div>` +
          (o
            ? `<label>When<input type="text" id="when" maxlength="30" autocomplete="off" value="${esc(v.when)}" placeholder="July 2024"></label><label>What happened<input type="text" id="what" maxlength="110" autocomplete="off" value="${esc(v.what)}" placeholder="We forgot the can opener"></label><div class="row"><button class="sign" id="ok">Done</button>${n ? '<button class="link" id="see">See it in the album</button>' : ''}<button class="link" id="off">Remove ${m.n}</button></div>`
            : `${v.what ? `<p class="what">${esc(v.what)}</p>` : ''}<div class="row"><button class="sign" id="ok">Close</button>${n ? '<button class="link" id="see">See it in the album</button>' : ''}</div>`) +
          '</div>';
    } else
      el.innerHTML =
        (S.photo
          ? `<figure class="notice"><img src="${esc(S.photo)}" alt=""><figcaption><b>${esc(S.name)}</b>${span() ? `<span>${esc(span())}</span>` : ''}</figcaption></figure>`
          : '') +
        (o
          ? `<div class="row">${S.loose.length ? `<button class="link" id="sort">${S.loose.length == 1 ? '1 photo needs a state' : S.loose.length + ' photos need a state'}</button>` : ''}<button class="link" id="edit">Change name, colors or cover</button></div>`
          : '');
    if (cur) {
      hydrate(el);
      if (!mode) parkAt(cur);
    }
    fits();
    if (!$('big').open) layer(!!(cur || mode));
    if (small() && el.className.includes('sheet')) {
      if (!el.querySelector('.grab'))
        el.insertAdjacentHTML('afterbegin', '<div class="grab" aria-hidden="true"></div>');
    }
    el.dataset.k = cur || '';
    if (mode == 'setup') peek();
    const t = el.querySelector('#tops');
    if (t) {
      t.scrollLeft = was;
      const v = S.states[cur];
      for (const im of t.querySelectorAll('img')) {
        const p = v.pics.find((p) => p.id == im.dataset.id);
        Store.thumb(p).then((u) => {
          if (u) im.src = u;
        });
      }
    }
  }
  // A photo cut to a state's outline, just as the map shows it
  const inShape = (k, u) => {
    const m = STATES[k],
      [x, y, X, Y] = m.b,
      g = (X - x) * 0.03;
    return `<svg viewBox="${x - g} ${y - g} ${X - x + 2 * g} ${Y - y + 2 * g}" role="img" aria-label="Your photo in the shape of ${m.n}"><clipPath id="inShape"><path d="${m.d}"/></clipPath><image href="${esc(u)}" x="${x}" y="${y}" width="${X - x}" height="${Y - y}" preserveAspectRatio="xMidYMid slice" clip-path="url(#inShape)"/></svg>`;
  };
  const pick = (has, t, multi) =>
    `<label class="file${has ? '' : ' big'}"><span id="ft">${t}</span><input type="file" id="file" accept="image/*"${multi ? ' multiple' : ''}></label><p id="err" role="alert" hidden></p>`;
  let won = '';
  function open(k) {
    cur = k;
    mode = '';
    draw();
    side();
    $('side').scrollTop = 0;
    if (small()) $('ok').focus({ preventScroll: true });
    else if ($('side').getBoundingClientRect().top < 0) scrollTo({ top: 0, behavior: 'smooth' });
  }
  // The phone's own Back button closes whatever is open on top, and only then leaves the site
  let deep = false;
  const layer = (up) => {
    if (up && !deep && small()) {
      try {
        history.scrollRestoration = 'manual';
        history.pushState({ up: 1 }, '');
        deep = true;
      } catch {}
    } else if (!up && deep) {
      deep = false;
      try {
        history.back();
      } catch {}
    }
  };
  addEventListener('popstate', () => {
    if (!deep) return;
    deep = false;
    const d = [...document.querySelectorAll('dialog[open]')].pop();
    if (d) d.close();
    else if (cur || mode) shut();
    else if (deco) decorate(false);
  });
  function shut() {
    tuck();
    cur = null;
    mode = '';
    draw();
    side();
    rebook();
  }
  /* On a phone the panel is a sheet of paper you can pull down to put away, or push sideways to go to the next stop */
  const fits = () => {
    const el = $('side');
    el.classList.toggle('fits', el.scrollHeight <= el.clientHeight + 2);
  };
  function tuck(from = 0) {
    const el = $('side');
    if (!small() || !el.classList.contains('sheet') || Motion.calm()) return;
    const g = el.cloneNode(true);
    g.id = '';
    g.className = 'sheet ghost';
    g.removeAttribute('aria-live');
    g.setAttribute('aria-hidden', 'true');
    g.inert = true;
    for (const x of g.querySelectorAll('[id]')) if (x.tagName != 'clipPath') x.dataset.was = x.id;
    document.body.append(g);
    g.scrollTop = el.scrollTop;
    el.style.transform = '';
    g.animate([{ transform: `translateY(${from}px)` }, { transform: 'translateY(105%)' }], {
      duration: 240,
      easing: 'cubic-bezier(.4,0,.9,.6)',
    })
      .finished.catch(() => {})
      .then(() => g.remove());
  }
  function along(d, v = 0) {
    const l = sorted().map((q) => q[0]),
      k = l[l.indexOf(cur) + d],
      c = $('card');
    if (!k) return false;
    if (!small() || Motion.calm()) {
      open(k);
      return true;
    }
    const w = innerWidth,
      x0 = +c.dataset.x || 0;
    c.animate(
      [
        { transform: `translateX(${x0}px)`, opacity: 1 },
        { transform: `translateX(${-d * w * 0.7}px)`, opacity: 0 },
      ],
      { duration: 130, easing: 'ease-in' },
    )
      .finished.catch(() => {})
      .then(() => {
        open(k);
        $('card').animate(
          [
            { transform: `translateX(${d * w * 0.5}px)`, opacity: 0 },
            { transform: 'none', opacity: 1 },
          ],
          { duration: 300, easing: 'cubic-bezier(.16,1,.3,1)' },
        );
      });
    return true;
  }
  {
    const el = $('side'),
      busyBit = 'input,select,textarea,#tops,#pickers,.sw,.seg,label.file';
    Motion.drag(el, {
      axis: 'y',
      can: (d, e) =>
        small() &&
        el.classList.contains('sheet') &&
        d > 0 &&
        (e.target.closest('.grab') || (el.classList.contains('fits') && !e.target.closest(busyBit))),
      start() {
        el.style.transition = 'none';
      },
      move(d) {
        el.style.transform = `translateY(${(d > 0 ? d : Motion.rubber(d, 90)).toFixed(1)}px)`;
      },
      end(d, v, off) {
        el.style.transition = '';
        if (!off && d > 0 && (d + v * 0.18 > el.offsetHeight * 0.38 || v > 650)) {
          tuck(d);
          cur = null;
          mode = '';
          draw();
          side();
          rebook();
          return;
        }
        Motion.spring({
          x: d > 0 ? d : Motion.rubber(d, 90),
          v,
          to: 0,
          quick: 0.36,
          soft: 0.9,
          rest: 0.3,
          step: (y) => (el.style.transform = `translateY(${y.toFixed(1)}px)`),
          done: () => (el.style.transform = ''),
        });
      },
    });
    Motion.drag(el, {
      can: (d, e) => small() && !!cur && !e.target.closest(busyBit),
      start() {},
      move(d) {
        const c = $('card'),
          l = sorted().map((q) => q[0]),
          there = l[l.indexOf(cur) - Math.sign(d)],
          x = there ? d : Motion.rubber(d, 120);
        c.dataset.x = x;
        c.style.transform = `translateX(${x.toFixed(1)}px)`;
      },
      end(d, v, off) {
        const c = $('card'),
          dir = d < 0 ? 1 : -1;
        if (
          !off &&
          (Math.abs(d + v * 0.16) > innerWidth * 0.3 || Math.abs(v) > 450) &&
          Math.sign(v || d) == Math.sign(d) &&
          along(dir)
        )
          return;
        const x = +c.dataset.x || 0;
        Motion.spring({
          x,
          to: 0,
          quick: 0.36,
          soft: 0.85,
          rest: 0.3,
          step: (q) => (c.style.transform = `translateX(${q.toFixed(1)}px)`),
          done: () => (c.style.transform = ''),
        });
      },
    });
  }
  // Little squares of color to pick from, with one that opens the device's own color picker
  const swatches = (n, list, val, what) =>
    `<div class="sw" data-sw="${n}" role="group" aria-label="${what}">${list.map(([v, t, c]) => `<button data-c="${v}" style="--c:${c}" title="${t}" aria-label="${t}" aria-pressed="${(val || '') == v}"></button>`).join('')}${((own) => `<label class="any" title="Any color" data-on="${own}" style="--c:${own ? val : '#fff'}"><input type="color" value="${own ? val : '#4a7fb5'}" aria-label="Any color"></label>`)(!!val && !list.some(([v]) => v == val))}</div>`;
  const mark = (w, v) => {
    for (const b of w.querySelectorAll('[data-c]')) b.setAttribute('aria-pressed', b.dataset.c == v);
    const a = w.querySelector('.any'),
      own = !!v && ![...w.querySelectorAll('[data-c]')].some((b) => b.dataset.c == v);
    a.dataset.on = own;
    a.style.setProperty('--c', own ? v : '#fff');
  };
  let D = {};
  // On a phone the form covers the map, so the form carries a small copy
  function peek() {
    const p = $('peek');
    if (p)
      p.innerHTML = Object.entries(STATES)
        .map(([k, m]) => `<path class="${S.states[k] ? 'flat' : 'base'}" d="${m.d}"/>`)
        .join('');
  }
  const PICK = {
    dtint: (v) => {
      D.tint = v;
      draw();
    },
    dskin: (v) => {
      D.skin = v;
      dress(D);
    },
    skin: (v) => {
      S.skin = v;
      keep();
      book();
      dress(S);
    },
    tint: (v) => {
      P.tint = v;
      shoot();
    },
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-sw] [data-c]'),
      g = e.target.closest('[data-seg] [data-v]');
    if (b) {
      const w = b.closest('[data-sw]');
      PICK[w.dataset.sw](b.dataset.c);
      mark(w, b.dataset.c);
    }
    if (g) {
      const w = g.closest('[data-seg]');
      for (const x of w.children) x.setAttribute('aria-pressed', x == g);
      ({
        dlook: (v) => {
          D.look = v;
          draw();
        },
        style: (v) => {
          P.style = v;
          shoot();
        },
        back: (v) => {
          P.clear = !!v;
          shoot();
        },
        what: (v) => {
          P.what = v;
          P.which = '';
          sayWhich();
          shoot();
        },
      })[w.dataset.seg](g.dataset.v);
    }
  });
  document.addEventListener('input', (e) => {
    const w = e.target.type == 'color' && e.target.closest('[data-sw]');
    if (!w) return;
    const v = Look.hex(e.target.value);
    mark(w, v);
    clearTimeout(mark.t);
    mark.t = setTimeout(() => PICK[w.dataset.sw](v), 60);
  });
  // Puts the chosen colors on the page. With none chosen, the page keeps the colors it always had
  function dress(d) {
    const r = document.documentElement.style,
      set = (k, v) => (v ? r.setProperty(k, v) : r.removeProperty(k)),
      t = Look.hex(d.tint),
      k = Look.hex(d.skin),
      m = Look.mix;
    set('--mland', t && `light-dark(${m(t, '#ffffff', 0.78)},${m(t, '#20251f', 0.66)})`);
    set('--mland2', t && `light-dark(${m(t, '#ffffff', 0.6)},${m(t, '#20251f', 0.45)})`);
    const n = t && Look.lum(t) < 0.09 ? m(t, '#ffffff', 0.3) : t;
    set('--mflat', t && `light-dark(${t},${n})`);
    set('--mon', t && `light-dark(${Look.on(t)},${Look.on(n)})`);
    document.documentElement.classList.toggle('glass', d.look == 'glass');
    set('--wash', d.look == 'glass' && Look.css(Look.tint(t)));
    $('book').classList.toggle('dyed', !!k);
    set('--skin', k);
  }
  function begin(sure) {
    if (!sure && !mine && window.beforeStart && window.beforeStart(() => begin(true))) return;
    mode = 'setup';
    cur = null;
    D = { tint: (mine || {}).tint || '', look: (mine || {}).look || '', skin: (mine || {}).skin || '' };
    rigPhoto = mine ? mine.photo : '';
    rigRaw = mine ? mine.rig || (mine.photo ? { src: mine.photo } : null) : null;
    draw();
    side();
    $('rvName').focus({ preventScroll: small() });
  }
  const blank = () => ({
    when: '',
    what: '',
    pics: [],
    t: Math.max(-1, ...Object.values(S.states).map((v) => v.t)) + 1,
  });
  function add(k, quiet) {
    S.states[k] = blank();
    keep();
    if (quiet) {
      draw(k);
      book();
      say(STATES[k].n + ' added.', () => {
        delete S.states[k];
        keep();
        shut();
      });
    } else {
      cur = k;
      mode = '';
      draw(k);
      side();
      book();
    }
  }
  function say(t, back, word) {
    $('undoText').textContent = t;
    $('undoGo').hidden = !back;
    $('undoGo').textContent = word || 'Undo';
    $('undo').hidden = false;
    $('undoGo').onclick = () => {
      $('undo').hidden = true;
      back();
    };
    $('undo')
      .getAnimations()
      .forEach((a) => {
        a.cancel();
        a.play();
      });
    clearTimeout(say.t);
    say.t = setTimeout(() => ($('undo').hidden = true), back ? 9000 : 6000);
  }
  function remove(k) {
    const v = S.states[k];
    delete S.states[k];
    keep();
    shut();
    say(STATES[k].n + ' removed.', () => {
      S.states[k] = v;
      keep();
      shut();
    });
  }
  const choose = (k) => (S.states[k] ? open(k) : own() ? add(k) : begin());
  const on = (id, f) =>
    $(id).addEventListener('click', (e) => {
      const t = e.target.closest('[data-k]');
      if (t) f(t.dataset.k);
    });
  // Rhode Island is 5 pixels wide on a phone, so a tap close to a small state counts
  $('map').addEventListener('click', (e) => {
    const t = e.target.closest('[data-k]'),
      r = $('map').getBoundingClientRect(),
      z = r.width / 975,
      side = (k) => {
        const [a, b, c, d] = STATES[k].b;
        return Math.min(c - a, d - b) * z;
      };
    let k = t && t.dataset.k;
    if (!k || side(k) < 26) {
      const x = (e.clientX - r.left) / z,
        y = (e.clientY - r.top) / z;
      let best = 24 / z;
      for (const q in STATES) {
        if (side(q) >= 26) continue;
        const [a, b] = STATES[q].c,
          d = Math.hypot(a - x, b - y);
        if (d < best) {
          best = d;
          k = q;
        }
      }
    }
    if (k) choose(k);
  });
  // Tapping away from the panel on a phone puts it away
  document.addEventListener('click', (e) => {
    if (
      small() &&
      (cur || mode) &&
      !e
        .composedPath()
        .some((x) => x.matches && x.matches('#side,#map,#lane,dialog,#undo,.ghost,button,label,a'))
    )
      shut();
  });
  on('list', (k) => {
    S.states[k] ? open(k) : add(k, true);
    const b = $('list').querySelector(`[data-k=${k}]`);
    if (b && !cur) b.focus({ preventScroll: true });
  });
  $('map').addEventListener('keydown', (e) => {
    const t = e.target.closest('[data-k]');
    if (t && (e.key == 'Enter' || e.key == ' ')) {
      e.preventDefault();
      choose(t.dataset.k);
    }
  });
  addEventListener('keydown', (e) => {
    if (e.key == 'Escape' && !document.querySelector('dialog[open]')) {
      if (cur || mode) shut();
      else if (deco) decorate(false);
    }
  });

  // Adding photos, one or a hundred. A few are worked on at once, each shows as soon as its small copy is ready
  let busy = false;
  const buzz = () => {
    try {
      navigator.vibrate && navigator.vibrate(14);
    } catch {}
  };
  async function addPhotos(files, k) {
    let showOff = '';
    files = [...files];
    const n = files.length,
      m = mine;
    if (!n || busy) return;
    busy = true;
    const v0 = k ? m.states[k].pics.length : -1;
    const to = new Set(),
      fresh = new Set(),
      ready = Array(n);
    let ok = 0,
      bad = 0,
      full = false,
      lost = 0,
      next = 0,
      shown = 0,
      timer = 0,
      last = '';
    clearTimeout(say.t);
    $('undoGo').hidden = true;
    $('undo').hidden = false;
    const word = () =>
      ($('undoText').textContent =
        n > 1 ? `Adding photo ${Math.min(n, shown + 1)} of ${n}` : 'Adding the photo');
    word();
    const paint = () => {
      timer = 0;
      if (S != m) return;
      if (cur && cur == k && m.states[k].pics.length == 1) side();
      draw(last);
      last = '';
    };
    // Photos can finish out of turn, but they go in the order they were picked
    const place = () => {
      while (shown < n && ready[shown] !== undefined) {
        const r = ready[shown++];
        if (!r) continue;
        const { x, p } = r,
          s = (r.s = k || (x.at && Store.stateAt(x.at)));
        if (s) {
          if (!m.states[s]) {
            m.states[s] = {
              when: '',
              what: '',
              pics: [],
              t: Math.max(-1, ...Object.values(m.states).map((v) => v.t)) + 1,
            };
            fresh.add(s);
          }
          const v = m.states[s];
          if (x.d && !v.when) v.when = `${MON[x.d.slice(5, 7) - 1]} ${x.d.slice(0, 4)}`;
          v.pics.push(p);
          to.add(s);
          if (v.pics.length == 1) last = s;
          timer = timer || setTimeout(paint, shown < 2 ? 0 : 700);
        } else {
          m.loose.push(x.d ? { ...p, d: x.d } : p);
          lost++;
        }
      }
      word();
    };
    const undo = (r) => {
      const s = r.s;
      if (!s) {
        m.loose = m.loose.filter((p) => p.id != r.p.id);
        lost--;
        return;
      }
      const v = m.states[s];
      v.pics = v.pics.filter((p) => p.id != r.p.id);
      if (!v.pics.length) {
        to.delete(s);
        if (fresh.has(s)) delete m.states[s];
      }
    };
    const lane = async () => {
      while (!full && next < n) {
        const i = next++;
        try {
          const x = await Store.facts(files[i]),
            q = await Store.quick(files[i]);
          ready[i] = { x, p: q.p };
          place();
          await q.saved;
          ok++;
          m.fresh = (m.fresh || 0) + 1;
          if (ok < 4 || ok % 5 == 0) await Store.saveMap(m);
        } catch (e) {
          if (e && e.full) full = true;
          else bad++;
          const r = ready[i];
          if (r) {
            ready[i] = null;
            if (shown > i) undo(r);
          } else {
            ready[i] = null;
            place();
          }
        }
      }
    };
    m.left = 1;
    const lanes = files.some((f) => f.size > 12e6) ? 1 : window.ENC ? Store.HANDS : 2;
    await Promise.all(Array.from({ length: Math.min(n, lanes) }, lane));
    clearTimeout(timer);
    busy = false;
    delete m.left;
    await Store.saveMap(m);
    try {
      navigator.storage && navigator.storage.persist && navigator.storage.persist();
    } catch {}
    if (S == m) {
      if (v0 == 0 && to.size) {
        won = k;
        buzz();
        if (
          small() &&
          cur == k &&
          !$('side').contains(document.activeElement?.closest?.('input[type=text]'))
        ) {
          showOff = k;
          tuck();
          cur = null;
          last = k;
        } else setTimeout(() => (won = ''), 1200);
      }
      if (lost && !k && !cur) mode = 'loose';
      if (mode == 'loose') await Promise.all(m.loose.slice(0, 24).map(Store.thumb));
      await refresh(last);
    }
    if (showOff) {
      side();
      scrollTo({
        top: Math.max(0, $('mapbox').getBoundingClientRect().top + scrollY - 70),
        behavior: 'smooth',
      });
      parkAt(showOff);
      setTimeout(() => (won = ''), 1500);
      if (!full && !bad)
        return say(
          `${STATES[showOff].n} is on your map.`,
          () => {
            open(showOff);
            $('when').focus();
          },
          'Add a note',
        );
    }
    say(
      full
        ? `This device is out of space. ${ok} of ${many(n, 'photo')} fit.`
        : !ok
          ? 'Those files won’t open here. JPG photos work, and so do screenshots.'
          : `${many(ok, 'photo')} added${to.size > 1 ? ` to ${to.size} states` : to.size ? ` to ${STATES[[...to][0]].n}` : ''}.${bad ? ` ${bad} wouldn’t open.` : ''}`,
    );
  }
  // On an iPhone the picker just sits there while photos come down from iCloud, and one that fails cancels them all
  const apple =
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform == 'MacIntel' && navigator.maxTouchPoints > 1);
  let tipped = false,
    pickedAt = 0;
  try {
    tipped = localStorage.getItem('tipped') == '1';
  } catch {}
  const tip = (again) => {
    $('tipTitle').textContent = again ? 'No photos came through' : 'Before you pick your photos';
    $('tipWhy').textContent = again
      ? 'If you tapped Done, one of them probably couldn’t be downloaded from iCloud. When that happens, your iPhone cancels all of them.'
      : 'Some may be stored in iCloud. Your iPhone has to download those first, and it doesn’t show that it’s working.';
    $('tip').showModal();
  };
  document.addEventListener(
    'click',
    (e) => {
      const i = e.target;
      if (!apple || !(i instanceof HTMLInputElement) || i.type != 'file' || !i.multiple) return;
      if (!tipped && i.id != 'tipFile') {
        e.preventDefault();
        return tip(false);
      }
      pickedAt = Date.now();
    },
    true,
  );
  document.addEventListener(
    'cancel',
    (e) => {
      if (apple && e.target instanceof HTMLInputElement && e.target.multiple && Date.now() - pickedAt > 12000)
        setTimeout(() => {
          if ($('tip').open) $('tip').close();
          tip(true);
        });
    },
    true,
  );
  $('tipFile').onchange = (e) => {
    tipped = true;
    try {
      localStorage.setItem('tipped', '1');
    } catch {}
    $('tip').close();
    addPhotos(e.target.files, cur || undefined);
    e.target.value = '';
  };
  $('tipNo').onclick = () => $('tip').close();
  $('many').onchange = (e) => {
    addPhotos(e.target.files);
    e.target.value = '';
  };
  $('side').addEventListener('change', async (e) => {
    if (e.target.id != 'file' || !e.target.files.length) return;
    if (mode != 'setup') return addPhotos(e.target.files, cur);
    $('ft').textContent = 'Opening the photo';
    const n = $('rvName').value;
    try {
      rigPhoto = await Store.dataUrl(e.target.files[0]);
      rigRaw = { src: rigPhoto };
      side();
      $('rvName').value = n;
    } catch {
      $('ft').textContent = 'Try another photo';
      $('err').textContent = 'That file won’t open here. A JPG works, or a screenshot of the photo.';
      $('err').hidden = false;
    }
  });
  $('side').addEventListener('click', (e) => {
    const hp = e.target.closest('[data-hop]');
    if (hp) return void along(hp.getAttribute('aria-label').startsWith('On') ? 1 : -1);
    const id = e.target.id,
      p = e.target.closest('#pickers button');
    if (p) return p.setAttribute('aria-pressed', p.getAttribute('aria-pressed') != 'true');
    const tp = e.target.closest('[data-top]');
    if (tp) {
      const id = tp.dataset.top;
      return putOnMap(cur, id).then(() => {
        const b = $('side').querySelector(`[data-top="${id}"]`);
        if (b) b.focus({ preventScroll: true });
      });
    }
    if (e.target.closest('#shape,#adj'))
      return adjust(cur, S.states[cur].pics.indexOf(first(S.states[cur])), 'map');
    if (id == 'adjRig') return adjustRig();
    if (id == 'no') shut();
    else if (id == 'off') remove(cur);
    else if (id == 'edit') begin();
    else if (id == 'sort') {
      mode = 'loose';
      Promise.all(S.loose.slice(0, 24).map(Store.thumb)).then(side);
    } else if (id == 'see') {
      const k = cur;
      shut();
      goTo(k + ':0');
    } else if (id == 'file1') {
      const k = $('toState').value,
        on = new Set([...$('pickers').querySelectorAll('[aria-pressed=true]')].map((b) => b.dataset.p));
      if (!k) return $('toState').focus();
      if (!on.size) return;
      const v = (S.states[k] = S.states[k] || blank()),
        go = S.loose.filter((p) => on.has(p.id)),
        d = go
          .map((p) => p.d)
          .filter(Boolean)
          .sort()[0];
      if (d && !v.when) v.when = `${MON[d.slice(5, 7) - 1]} ${d.slice(0, 4)}`;
      v.pics.push(...go.map(({ id, a }) => ({ id, a })));
      S.loose = S.loose.filter((p) => !on.has(p.id));
      keep();
      if (!S.loose.length) mode = '';
      Promise.all(S.loose.slice(0, 24).map(Store.thumb)).then(() => refresh(k));
      say(`${many(go.length, 'photo')} added to ${STATES[k].n}.`);
    } else if (id == 'ok') {
      if (mode == 'setup') {
        const first = !mine;
        mine = mine || {
          states: {},
          deco: {},
          lay: {},
          mix: {},
          loose: [],
          paper: S.paper || 'black',
          fresh: 0,
        };
        mine.name = $('rvName').value.trim() || 'Our travels';
        mine.photo = rigPhoto || '';
        mine.tint = D.tint;
        mine.look = D.look;
        mine.skin = D.skin;
        if (rigRaw && (rigRaw.c || rigRaw.o)) mine.rig = rigRaw;
        else delete mine.rig;
        S = mine;
        keep();
        at = 0;
        shut();
        scrollTo({ top: 0 });
      } else shut();
    }
  });
  $('side').addEventListener('keydown', (e) => {
    if (e.key == 'Enter' && e.target.matches('input[type=text]')) $('ok').click();
  });
  $('side').addEventListener('input', (e) => {
    const id = e.target.id;
    if (cur && (id == 'when' || id == 'what')) {
      S.states[cur][id] = e.target.value;
      clearTimeout(keep.t);
      keep.t = setTimeout(keep, 250);
    }
  });
  // Whatever is on screen is stored the moment the app is closed or put away
  const stow = () => {
    if (mine) {
      clearTimeout(keep.t);
      keep();
    }
  };
  addEventListener('pagehide', stow);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stow();
  });
  $('make').onclick = () => {
    if (mine) {
      S = mine;
      at = 0;
      shut();
    } else begin();
  };
  $('more').onclick = () => {
    if (cur || mode) shut();
    $('states').scrollIntoView({ behavior: 'smooth' });
    $('list').querySelector('button').focus({ preventScroll: true });
  };
  $('sample').onclick = () => {
    S = SAMPLE;
    at = 0;
    shut();
    scrollTo({ top: 0 });
  };
  let sure = 0;
  $('wipe').onclick = async () => {
    const b = $('wipe');
    if (!sure) {
      sure = 1;
      b.textContent = 'Tap again to erase every photo';
      setTimeout(() => {
        sure = 0;
        b.textContent = 'Start over';
      }, 4000);
      return;
    }
    sure = 0;
    b.textContent = 'Start over';
    for (const p of [...Object.values(mine.states).flatMap((v) => v.pics), ...mine.loose]) Store.drop(p.id);
    Object.assign(mine, { states: {}, deco: {}, lay: {}, mix: {}, loose: [], fresh: 0 });
    at = 0;
    keep();
    shut();
    scrollTo({ top: 0 });
  };

  // ---------- The album ----------
  const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7),
    rnd = (s, m) => (((hash(s) % 1000) / 1000) * 2 - 1) * m;
  const shape = (k, W, H, x, y, extra = '') => {
    const [a, b, c, d] = STATES[k].b,
      z = Math.min(W / (c - a), H / (d - b));
    return `<path d="${STATES[k].d}" transform="translate(${x + (W - (c - a) * z) / 2} ${y + (H - (d - b) * z) / 2}) scale(${z}) translate(${-a} ${-b})" ${extra} vector-effect="non-scaling-stroke"/>`;
  };
  const short = (w) => {
    const y = year(w),
      m = MON.find((n) => String(w).toLowerCase().includes(n.slice(0, 3).toLowerCase()));
    return y ? (m ? m.slice(0, 3).toUpperCase() + ' ' : '') + y : '';
  };
  const postmark = (k, w) =>
    `<svg viewBox="0 0 190 100" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><circle cx="50" cy="50" r="46"/><circle cx="50" cy="50" r="29"/><path id="arc${k}" d="M16 50a34 34 0 0 1 68 0" stroke="none"/><g fill="currentColor" stroke="none" font-family="National Park,sans-serif" font-weight="800"><text font-size="12.5" text-anchor="middle"><textPath href="#arc${k}" startOffset="50%">${STATES[k].n.toUpperCase()}</textPath></text><text x="50" y="54" font-size="11.5" text-anchor="middle">${esc(short(w))}</text></g>${[26, 38, 50, 62, 74].map((y) => `<path d="M${50 + Math.sqrt(46 * 46 - (y - 50) ** 2)} ${y}q12 -7 24 0t24 0t24 0t24 0"/>`).join('')}</svg>`;
  const doodle = (k) =>
    `<svg class="pencil" viewBox="${k == 'line' ? '0 0 200 22' : '0 0 100 100'}" fill="none" stroke="currentColor" stroke-width="${k == 'line' ? 2.6 : 3.4}" stroke-linecap="round"><path d="${DOODLES[k][1]}"/></svg>`;
  function sticker(s) {
    if (s.startsWith('tape')) return `<img src="tex/tape${+s[4]}.webp" alt="" draggable="false">`;
    if (s.startsWith('pencil:')) return DOODLES[s.slice(7)] ? doodle(s.slice(7)) : '';
    if (s.startsWith('shape:')) {
      const k = s.slice(6);
      return STATES[k]
        ? `<svg viewBox="0 0 60 60">${shape(k, 50, 50, 5, 5, `fill="${inkOf(k)}" stroke="#fbf6e6" stroke-width="7" stroke-linejoin="round" paint-order="stroke"`)}</svg>`
        : '';
    }
    const d = STICKERS[s];
    if (!d) return '';
    const [t, , p] = d;
    if (t == 'cut')
      return `<svg viewBox="8 8 240 240"><g fill="url(#${s == 'heart' ? 'foilr' : 'foil'})" stroke="${s == 'heart' ? '#7a1d14' : '#a87514'}" stroke-width="5" stroke-linejoin="round">${p}</g></svg>`;
    if (t == 'yellow')
      return `<svg class="worn" viewBox="0 0 60 60"><g transform="rotate(45 30 30)"><rect x="8" y="8" width="44" height="44" rx="5" fill="#fbf6e6"/><rect x="10" y="10" width="40" height="40" rx="4" fill="#eab22a"/><rect x="12" y="12" width="36" height="36" rx="3" fill="none" stroke="#1d1a12" stroke-width="1.6"/></g><g transform="translate(17.5 17.5) scale(.83)" fill="#1d1a12">${p}</g></svg>`;
    return `<svg class="worn" viewBox="0 0 60 60"><rect x="2" y="2" width="56" height="56" rx="9" fill="#fbf6e6"/><rect x="5" y="5" width="50" height="50" rx="6.5" fill="${t == 'blue' ? '#1f527f' : '#5f3b1c'}"/><g transform="translate(12 12) scale(1.2)" fill="#fbf6e6">${p}</g></svg>`;
  }

  let at = 0,
    leaves = [],
    deco = false,
    sel = null,
    target = null;
  const keyOf = (p, i) => p.id || 's' + i;
  // Finds the rows that show a page's photos as large as they can be, in their own shapes
  const RIM = { deckle: [2.1, 2.1], seventies: [2, 4.4], instant: [2.6, 8.6] };
  const framed = (a, f) =>
    a ? (Math.min(a, 1) * 44 + 2 * f[0]) / ((Math.min(a, 1) * 44) / a + f[0] + f[1]) : 1.5;
  function fit(as, W, H, g, v = [0, 0, -12, -6][as.length] || 0) {
    let best = null;
    const go = (i, rows) => {
      if (i == as.length) {
        const hs = rows.map((r) => (W - g * (r.length - 1)) / r.reduce((x, y) => x + y, 0)),
          room = H - v * (rows.length - 1),
          z = Math.min(1, room / hs.reduce((x, y) => x + y, 0)),
          area = rows.reduce((s, r, j) => s + (hs[j] * z) ** 2 * r.reduce((x, y) => x + y, 0), 0),
          least = Math.min(...rows.map((r, j) => (hs[j] * z) ** 2 * Math.min(...r))),
          score = area + least * as.length * 0.8;
        if (!best || score > best.score) best = { score, area, least, rows, hs: hs.map((h) => h * z) };
        return;
      }
      for (let n = 1; n <= as.length - i; n++) go(i + n, [...rows, as.slice(i, i + n)]);
    };
    go(0, []);
    return best;
  }
  function lay(as, W, H, g, flip) {
    const v = [0, 0, -12, -6][as.length] || 0,
      { rows, hs } = fit(as, W, H, g, v),
      left = H - hs.reduce((x, y) => x + y, 0) - v * (rows.length - 1),
      out = [];
    let y = left / 2;
    rows.forEach((r, j) => {
      const w = r.reduce((x, a) => x + a * hs[j], 0) + g * (r.length - 1),
        free = W - w;
      let x = rows.length == 1 ? free / 2 : j % 2 != flip ? free : 0;
      for (const a of r) {
        out.push([x, y, a * hs[j], hs[j]]);
        x += a * hs[j] + g;
      }
      y += hs[j] + v;
    });
    return out;
  }
  // Shares a state's photos out over pages so each page's shapes sit well together, keeping their order
  function split(as) {
    const n = as.length;
    if (!n) return [0];
    const cost = (i, c) => {
        const [W, H] = i ? [86, 106] : [86, 64],
          f = fit(as.slice(i, i + c), W, H, 3.5);
        return 1 + (1 - f.area / (W * H)) * 1.5 + Math.max(0, 0.12 - f.least / (W * H)) * 11;
      },
      best = [[0, []]];
    for (let e = 1; e <= n; e++) {
      best[e] = [1e9, []];
      for (let c = 1; c <= Math.min(4, e); c++) {
        const i = e - c;
        if ((!i && c > 2) || !best[i] || best[i][0] > 1e8) continue;
        const t = best[i][0] + cost(i, c);
        if (t < best[e][0]) best[e] = [t, [...best[i][1], c]];
      }
    }
    return best[n][1];
  }
  function plan(s = small()) {
    leaves = s ? [{ k: 'cover' }] : [{ k: 'gap', gap: 1 }, { k: 'cover' }, { k: 'map' }];
    leaves.push({ k: 'title' });
    let o = 0;
    for (const [k, v] of sorted()) {
      if (!v.pics.length && !(own() && (v.when || v.what))) continue;
      let i = 0;
      split(v.pics.map((p) => p.a || 1.5)).forEach((c, j) => {
        leaves.push({ k: `${k}:${j}`, s: k, j, pics: v.pics.slice(i, i + c), i, o: o + j });
        i += c;
      });
      o++;
    }
    leaves.push({ k: 'stamps' });
    if (!s && leaves.length % 2) leaves.push({ k: 'back' });
  }
  const box = (x, y, w, h) =>
    `left:${x.toFixed(2)}cqw;top:${y.toFixed(2)}cqw;width:${w.toFixed(2)}cqw;height:${h.toFixed(2)}cqw`;
  // The wavy cut edge of an old print
  const edges = new Map(),
    deckle = (w, h) => {
      const id = `${Math.round(w / 4)}x${Math.round(h / 4)}`;
      if (edges.has(id)) return edges.get(id);
      const p = [],
        st = 1.25,
        a = 0.42,
        f = (n, g) => {
          for (let i = 0; i < n; i++) g(i / n, i % 2 ? a : 0);
        };
      f(Math.round(w / st / 2) * 2, (t, d) => p.push([t * 100, (d / h) * 100]));
      f(Math.round(h / st / 2) * 2, (t, d) => p.push([100 - (d / w) * 100, t * 100]));
      f(Math.round(w / st / 2) * 2, (t, d) => p.push([100 - t * 100, 100 - (d / h) * 100]));
      f(Math.round(h / st / 2) * 2, (t, d) => p.push([(d / w) * 100, 100 - t * 100]));
      const c = `clip-path:polygon(${p.map((q) => q[0].toFixed(2) + '% ' + q[1].toFixed(2) + '%').join(',')})`;
      edges.set(id, c);
      return c;
    };
  const kindOf = (a, s) => (a > 0.86 && a < 1.25 && s % 3 ? 'instant' : s % 2 ? 'seventies' : 'deckle');
  function print(L, p, n, slot, date) {
    const key = keyOf(p, L.i + n),
      s = hash(L.k + n + (S.mix[L.k] || 0)),
      a = p.a || 1.5,
      kind = kindOf(a, s),
      [m, mb] = RIM[kind];
    let [x, y, w, h] = slot,
      iw = Math.max(4, Math.min(w - 2 * m, (h - m - mb) * a)),
      ih = iw / a,
      W = iw + 2 * m,
      H = ih + m + mb;
    x += (w - W) / 2;
    y += (h - H) / 2;
    let r = rnd(L.k + n + 'r' + (S.mix[L.k] || 0), 2.4);
    const e = (S.lay[L.k] || {})[key];
    let z = 1;
    if (e) {
      z = +e.z || 1;
      r = +e.r || 0;
      x = e.x - (W * z) / 2;
      y = e.y - (H * z) / 2;
    }
    const on = sel && sel.k == L.k && sel.p == key,
      u = Store.peek(p),
      q = (v) => (v * z).toFixed(2) + 'cqw',
      t = (s % 7) % 3,
      off = L.j || ((L.o || 0) + (S.mix[L.k] || 0)) % 4 > 1 ? ' off' : '';
    const fast =
      kind == 'deckle' && s % 5
        ? '<i class="c1"></i><i class="c2"></i><i class="c3"></i><i class="c4"></i>'
        : s % 4 == 1
          ? `<img class="tp a${off}" src="tex/tape${t}.webp" alt=""><img class="tp b${off}" src="tex/tape${t}.webp" alt="">`
          : `<img class="tp" src="tex/tape${t}.webp" alt="">`;
    return `<button class="print" data-pic="${L.i + n}" data-key="${esc(key)}"${deco ? ` aria-pressed="${!!on}"` : ''} style="${box(x, y, W * z, H * z)};--r:${r.toFixed(2)}deg;--q:${rnd('q' + L.k + n, 7).toFixed(1)}deg" aria-label="${esc(STATES[L.s].n)}, photo ${L.i + n + 1}"><span class="face ${kind}"${kind == 'deckle' ? ` style="${deckle(W, H)}"` : ''}><img ${u ? `src="${esc(u)}"` : `data-id="${esc(p.id)}"${p.c ? ` data-c="${p.c.join()}"` : ''}${p.o ? ` data-o="${p.o}"` : ''}`} alt="" decoding="sync" draggable="false" style="left:${q(m)};top:${q(m)};width:${q(iw)};height:${q(ih)}">${kind == 'seventies' && date ? `<em style="font-size:${q(2.3)};bottom:${q(1)};${off || s % 4 != 1 ? 'right' : 'left'}:${q(m)}">${esc(date)}</em>` : ''}</span>${fast}</button>`;
  }
  const artId = (kind, k) => {
    const v = S.states[k];
    return kind == 'card'
      ? `card:${k}:${v.pics
          .slice(0, 5)
          .map((p, i) => (p.id ? Store.vid(p) : 's' + i))
          .join()}${own() ? '' : '~'}`
      : `stamp:${k}:${first(v) ? (first(v).id ? Store.vid(onStamp(first(v))) : 's') : ''}:${year(v.when)}${own() ? '' : '~'}`;
  };
  // The sample's come ready-made (make_art.py). A person's own are drawn from their photos, straight from storage where nothing was cropped
  const madeUp = (kind, k) => (own() ? '' : `art/${k}-${kind}.webp`);
  const art = (kind, k, ahead) => {
    const v = S.states[k];
    if (!v) return Promise.resolve('');
    if (!own()) return Promise.resolve(madeUp(kind, k));
    return Art.make(
      artId(kind, k),
      kind,
      k,
      () =>
        Promise.all(
          kind == 'card'
            ? v.pics.slice(0, 5).map((p) => Store.raw(p, true))
            : [first(v)].filter(Boolean).map((p) => Store.raw(onStamp(p))),
        ),
      year(v.when),
      ahead,
    );
  };
  const artImg = (kind, k, alt = '') => {
    const u = madeUp(kind, k) || Art.peek(artId(kind, k));
    return `<img class="${kind}" ${u ? `src="${u}"` : `data-art="${kind}:${k}"`} alt="${esc(alt)}" decoding="sync" draggable="false">`;
  };
  const penSize = (n) => Math.min(18.5, 176 / n.length);
  // Four ways to letter a state's name
  function lettering(kind, k, x, y, w, flip) {
    const n = STATES[k].n,
      W = n.split(' ');
    if (kind == 'card')
      return `<h3 class="cardbox" style="${box(x, y, w, w * 0.6375)};--r:${flip ? 2.6 : -3.2}deg">${artImg('card', k, n)}<img class="tp" src="tex/tape1.webp" alt="" style="--q:${flip ? -6 : 8}deg"></h3>`;
    if (kind == 'pencil')
      return `<h3 class="hand" style="left:${x}cqw;top:${y - 2}cqw;width:${w}cqw;font-size:${penSize(n).toFixed(1)}cqw;rotate:-2.5deg">${esc(n)}</h3><div class="ul" style="left:${x}cqw;top:${(y - 1.5 + penSize(n) * 0.94).toFixed(1)}cqw;width:44cqw">${doodle('line')}</div>`;
    if (kind == 'label') {
      const f = Math.min(W.length > 1 ? 6.9 : 9.4, (w - 6 * W.length) / n.length / 0.83);
      return `<h3 class="labels" style="left:${x}cqw;top:${y + 1}cqw;font-size:${f.toFixed(2)}cqw">${W.map((t, i) => `<span style="--c:${['#8f1f1a', '#1d3d63', '#1c4a33', '#191919'][hash(k) % 4]};rotate:${rnd(k + i, 1.6).toFixed(1)}deg">${esc(t)}</span>`).join(' ')}</h3>`;
    }
    const L = n.length > 9 && W.length > 1 ? W : [n],
      f = Math.min(L.length > 1 ? 8.7 : 13.5, ((w - 2) / Math.max(...L.map((t) => t.length))) * 0.93);
    return `<h3 class="cut" style="left:${x}cqw;top:${y}cqw;font-size:${f.toFixed(2)}cqw" aria-label="${esc(n)}">${letters(L, k)}</h3>`;
  }
  // Letters cut from old postcards, maps and signs
  function letters(L, k) {
    let i = 0;
    return L.map(
      (t) =>
        `<span aria-hidden="true">${[...t].map((c) => (c == ' ' ? '<b class="sp"></b>' : ((s) => `<b class="k${s % 7}" style="--n:${i};rotate:${rnd(k + i + 'c', 5).toFixed(1)}deg;translate:0 ${rnd(k + i++ + 'd', 0.06).toFixed(3)}em;background-position:${s % 90}% ${s % 70}%">${s % 4 == 1 && s % 7 != 2 && !/[A-Z]/.test(c) ? c.toLowerCase() : c}</b>`)(((h) => (/[A-Z]/.test(c) && h % 7 == 6 ? h + 4 : h))(hash(k + c + i))))).join('')}</span>`,
    ).join('');
  }
  function note(t, x, y, w, h, typed, r = 0) {
    if (!t) return '';
    const px = typed ? 11 : 0,
      py = typed ? 5.4 : 0,
      cw = typed ? 0.61 : 0.43,
      lh = typed ? 1.24 : 1.06;
    let f = typed ? 5.2 : 7.8;
    for (; f > (typed ? 3.3 : 4.4); f -= 0.1) {
      const c = (w - px) / (f * cw);
      let n = 1,
        q = 0;
      for (const word of t.split(/\s+/)) {
        if (q && q + 1 + word.length > c) {
          n++;
          q = 0;
        }
        q += (q ? 1 : 0) + word.length;
        while (q > c) {
          n++;
          q -= c;
        }
      }
      if (n * f * lh <= h - py) break;
    }
    return `<p class="note${typed ? ' typed' : ''}" style="${box(x, y, w, h)};font-size:${f.toFixed(2)}cqw;rotate:${r}deg${typed ? `;background-image:url(tex/torn${h > w * 0.45 ? 2 : hash(t) % 2}.webp)` : ''}">${esc(t)}</p>`;
  }
  function statePage(L) {
    const v = S.states[L.s],
      m = (L.o || 0) + (S.mix[L.k] || 0),
      d = v.when,
      sd = short(d),
      as = L.pics.map((p, n) =>
        framed(p.a || 1.5, RIM[kindOf(p.a || 1.5, hash(L.k + n + (S.mix[L.k] || 0)))]),
      ),
      pics = (x, y, w, h, flip) => {
        const g = lay(as, w, h, 2.6, flip);
        return L.pics
          .map((p, n) => print(L, p, n, [g[n][0] + x, g[n][1] + y, g[n][2], g[n][3]], sd))
          .join('');
      };
    if (L.j)
      return (
        pics(6, 6, 88, 108, m % 2) +
        `<div class="foot" style="${m % 2 ? 'left:7cqw' : 'right:7cqw'}">${esc(STATES[L.s].n)}</div>`
      );
    const kind = ['card', 'pencil', 'cut', 'label'][m % 4],
      flip = ((m >> 2) % 2) ^ (m % 4 == 3 ? 1 : 0),
      n = L.pics.length,
      first = n ? as[0] : 1.5,
      stampAt = (x, y, w, r) =>
        `<div class="mark" style="left:${(x - w * 0.52).toFixed(1)}cqw;top:${(y + w * 0.3).toFixed(1)}cqw;width:${(w * 1.25).toFixed(1)}cqw;rotate:-8deg">${d && x >= 50 ? postmark(L.s, d) : ''}</div><div class="stampbox" style="left:${x}cqw;top:${y}cqw;width:${w}cqw;rotate:${r}deg">${artImg('stamp', L.s)}</div>`,
      date = (x, y, r = 0, ink) =>
        d
          ? `<div class="date${ink ? ' ink' : ''}" style="left:${x}cqw;top:${y}cqw;rotate:${r}deg">${esc(ink ? sd || d : d)}</div>`
          : '',
      empty = n
        ? ''
        : `<button class="empty" data-fill="${L.s}" style="${box(14, 46, 72, 46)}">Add photos</button>`;
    let h = '';
    if (kind == 'card') {
      if (n == 1 && first < 1)
        h =
          lettering(kind, L.s, 5, 5, 56, 0) +
          pics(3, 38, 60, 84, 0) +
          stampAt(70, 9, 22, 4) +
          date(68, 42, -3) +
          note(v.what, 65, 52, 32, 46, false, -2);
      else if (n == 1 && m % 8 > 3)
        h =
          pics(5, 5, 90, 67, 0) +
          lettering(kind, L.s, flip ? 5 : 39, 64, 56, flip) +
          date(flip ? 66 : 7, 71, -3) +
          note(v.what, flip ? 64 : 5, 79, 32, 18, false, -2) +
          stampAt(flip ? 74 : 9, 99, 18, -5);
      else
        h =
          lettering(kind, L.s, flip ? 39 : 5, 5, 56, flip) +
          stampAt(flip ? 9 : 72, 8, 20, flip ? -5 : 5) +
          date(flip ? 6 : 67, flip ? 34 : 35, -3) +
          (n ? pics(6, 42, 88, 63, flip) : empty) +
          note(v.what, 8, 106, 84, 15, false);
    } else {
      const typed = kind != 'cut',
        N = STATES[L.s].n,
        two = N.includes(' ') && (kind == 'label' || (kind == 'cut' && N.length > 9));
      h =
        lettering(kind, L.s, 6, 6, kind == 'pencil' ? 80 : 86, flip) +
        (kind == 'pencil' ? date(53, 5 + penSize(N) * 0.94, -2.5) : date(7, two ? 28.2 : 23.5, -1.5)) +
        (n ? pics(5, two ? 33.5 : 30.5, 90, two ? 66 : 69, flip) : empty) +
        stampAt(flip ? 6 : 75, 97.5, 19, flip ? -6 : 5) +
        note(
          v.what,
          flip ? 35 : 4,
          typed ? 102 : 103,
          typed ? 61 : 59,
          typed ? 20 : 18,
          typed,
          flip ? 1.2 : -1.4,
        );
    }
    return h;
  }
  const halves = (n) => {
    const w = n.split(' ');
    if (n.length < 11 || w.length < 2) return [n];
    let b = null;
    for (let i = 1; i < w.length; i++) {
      const p = [w.slice(0, i).join(' '), w.slice(i).join(' ')],
        m = Math.max(p[0].length, p[1].length);
      if (!b || m < b[0]) b = [m, p];
    }
    return b[1];
  };
  function page(i, left, L = leaves[i]) {
    if (!L || L.gap) return `<article class="page none${left ? ' l' : ''}"></article>`;
    let h = '',
      c = '';
    const n = Object.keys(S.states).length;
    if (L.k == 'cover') {
      c = ' cover';
      const nm = halves(S.name),
        f = Math.min(nm[1] ? 13.6 : 27, (104 / Math.max(3, ...nm.map((t) => t.length))) * 1.28);
      h =
        `<div class="gilt" style="top:${S.photo ? (nm[1] ? 11.5 : 14) : nm[1] ? 28 : 34}cqw"><h3 style="font-size:${f.toFixed(1)}cqw">${nm.map(esc).join('<br>')}</h3></div>` +
        (S.photo ? `<div class="inset"><img src="${esc(S.photo)}" alt="" decoding="sync"></div>` : '') +
        `<p class="gilt" style="top:${S.photo ? 101 : 72}cqw">${esc(span() || (own() ? 'Our travels' : ''))}</p>`;
    } else if (L.k == 'map') c = ' road';
    else if (L.k == 'title') {
      const nm = halves(S.name),
        z = Math.min(nm[1] ? 15.5 : 26, 150 / Math.max(5, ...nm.map((t) => t.length)));
      h =
        `<p class="hand" style="left:8cqw;top:${nm[1] ? 6 : 9}cqw;font-size:${nm[1] ? 7.6 : 9}cqw;rotate:-2deg">Photo album</p>${nm.map((t, i) => `<h3 class="hand" style="left:8cqw;top:${((nm[1] ? 13.5 : 17) + i * z * 0.98).toFixed(1)}cqw;width:86cqw;font-size:${z.toFixed(1)}cqw;rotate:-2.5deg">${esc(t)}</h3>`).join('')}<div class="ul" style="left:9cqw;top:${((nm[1] ? 14 : 18) + nm.length * z).toFixed(1)}cqw;width:62cqw">${doodle('line')}</div>${n ? note(`${n} ${n == 1 ? 'state' : 'states'} so far.${50 - n ? ` ${50 - n} to go.` : ' That’s all of them.'}`, S.photo ? 5 : 16, S.photo ? 104 : 58, S.photo ? 60 : 68, S.photo ? 18 : 20, true, -2) : ''}` +
        (S.photo
          ? `<div class="print" style="${box(32, 50, 58, 53)};--r:3deg;--q:-5deg;cursor:auto"><span class="face instant"><img src="${esc(S.photo)}" alt="" style="left:2.6cqw;top:2.6cqw;width:52.8cqw;height:41.8cqw"></span><img class="tp" src="tex/tape0.webp" alt=""></div>`
          : '');
    } else if (L.k == 'stamps') {
      const l = sorted(),
        q = n <= 9 ? 3 : n <= 16 ? 4 : n <= 25 ? 5 : n <= 36 ? 6 : 7,
        w = (86 - 2 * (q - 1)) / q - 0.05;
      h = `<h3 class="hand" style="left:7cqw;top:3cqw;width:90cqw;font-size:11.2cqw;rotate:-1.5deg">${n ? 'Every state so far' : 'No states yet'}</h3><div class="all" style="--w:${Math.min(w, 24).toFixed(2)}cqw">${l.map(([k]) => `<div style="rotate:${rnd(k, 3.4).toFixed(1)}deg">${artImg('stamp', k, STATES[k].n)}</div>`).join('')}</div>`;
    } else if (L.k == 'back')
      h = `<h3 class="hand" style="left:7cqw;top:12cqw;width:86cqw;font-size:12cqw;rotate:-1.5deg">${n < 50 ? `${50 - n} to go` : 'All fifty'}</h3><svg class="usa pencil" viewBox="0 0 975 610" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" aria-hidden="true"><pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><path d="M0 4h9" stroke="currentColor" stroke-width="4.4"/></pattern>${Object.entries(
        STATES,
      )
        .map(([k, m]) => `<path d="${m.d}"${S.states[k] ? ' fill="url(#hatch)"' : ''}/>`)
        .join('')}</svg>`;
    else h = statePage(L);
    h += (S.deco[L.k] || [])
      .map(
        (d, n) =>
          `<${deco ? 'button' : 'span'} class="stk${d.s.startsWith('tape') ? ' ta' : ''}" data-n="${n}" ${deco ? `aria-pressed="${!!(sel && sel.k == L.k && sel.n === n)}" aria-label="${esc(nameOf(d.s))}"` : 'aria-hidden="true"'} style="left:${+d.x}cqw;top:${+d.y}cqw;width:${+d.z}cqw;--r:${+d.r}deg">${sticker(d.s)}</${deco ? 'button' : 'span'}>`,
      )
      .join('');
    return `<article class="page${left ? ' l' : ''}${c}" data-i="${i}">${h}</article>`;
  }
  const nameOf = (s) =>
    STICKERS[s]
      ? STICKERS[s][1]
      : s.startsWith('tape')
        ? 'Tape'
        : s.startsWith('pencil:')
          ? DOODLES[s.slice(7)][0] + ' in pencil'
          : 'State';
  function hydrate(el) {
    for (const im of el.querySelectorAll('img[data-id]'))
      Store.large({
        id: im.dataset.id,
        c: im.dataset.c && im.dataset.c.split(',').map(Number),
        o: +im.dataset.o || 0,
      }).then((u) => {
        if (u) im.src = u;
      });
    for (const im of el.querySelectorAll('img[data-art]')) {
      const [a, k] = im.dataset.art.split(':');
      art(a, k).then((u) => {
        if (u) im.src = u;
      });
    }
  }
  const pair = (i) => (small() ? page(i) : page(i, true) + page(i + 1));
  const closed = (i = at) => leaves[small() ? i : i + 1] && leaves[small() ? i : i + 1].k == 'cover';
  function bars(at_ = at) {
    const at = at_,
      w = small() ? 1 : 2,
      n = leaves.length,
      c = closed(at),
      b = $('next');
    $('prev').disabled = at <= 0;
    b.disabled = at + w >= n;
    b.innerHTML = c ? 'Open the album' : 'Next' + icon('next');
    b.className = c ? 'sign' : 'step';
    $('prev').hidden = c;
    $('at').hidden = c;
    $('takeRow').hidden = deco || !Object.keys(S.states).length;
    $('riff').hidden = leaves.length < 5;
    const f = small() ? 1 : 2;
    $('at').textContent = w == 1 ? `Page ${at} of ${n - 1}` : `Pages ${at - 1} and ${at} of ${n - 2}`;
    $('deco').textContent = deco ? 'Done decorating' : 'Decorate';
    $('deco').setAttribute('aria-pressed', deco);
    $('book').classList.toggle('shut', c);
  }
  /* Every page is drawn once and then only moved. The pages before and after the open ones already lie underneath, drawn and waiting,
   so turning one is nothing more than sliding a finished picture about. Each lies in its own .spot, with its two shadows on top */
  const built = new Map();
  let soon = 0;
  function need(i) {
    if (i < 0 || i >= leaves.length) return null;
    let el = built.get(i);
    if (el) return el;
    const left = !small() && i % 2 == 0;
    el = document.createElement('div');
    el.className = 'spot' + (left ? ' l' : '') + (leaves[i].k == 'cover' ? ' cover' : '');
    el.innerHTML = page(i, left) + (leaves[i].gap ? '' : '<u class="cast"></u><u class="bend"></u>');
    hydrate(el);
    el.inert = true;
    built.set(i, el);
    $('under').append(el);
    return el;
  }
  // Says which pages lie open, and puts the others out of sight under them
  function arrange() {
    const w = small() ? 1 : 2;
    for (const [i, el] of built) {
      const on = i >= at && i < at + w,
        over = leaves[at + (w == 2 && i % 2 ? 1 : 0)];
      if (i < at - w || i >= at + w * 3) {
        el.remove();
        built.delete(i);
        continue;
      }
      el.inert = !on;
      el.classList.toggle('on', on);
      el.classList.toggle('faint', !on && (leaves[i].k == 'cover' || !over || !!over.gap));
    }
  }
  const idle = (f) =>
      window.requestIdleCallback ? requestIdleCallback(f, { timeout: 400 }) : setTimeout(f, 40),
    unidle = (n) => (window.cancelIdleCallback ? cancelIdleCallback(n) : clearTimeout(n));
  // Draws the neighbors one at a time, whenever there's nothing better to do
  // The map comes first: nothing here starts until the page itself has loaded
  let landed = false,
    poured = null;
  {
    const go = () =>
      setTimeout(() => {
        landed = true;
        ahead();
        if (poured) poured();
      }, 300);
    if (document.readyState == 'complete') go();
    else addEventListener('load', go, { once: true });
  }
  function ahead() {
    unidle(soon);
    if (!landed) return;
    const w = small() ? 1 : 2,
      mid = leaf ? (leaf.go ? leaf.to : leaf.old) : at,
      next = () => {
        if (leaf && !leaf.run) {
          soon = idle(next);
          return;
        }
        for (const i of [...Array(w * 2).keys()]
          .map((n) => mid + w + n)
          .concat(w == 2 ? [mid - 1, mid - 2] : [mid - 1]))
          if (leaves[i] && !built.has(i)) {
            need(i);
            arrange();
            if (leaf) leaf.dress();
            soon = idle(next);
            return;
          }
      };
    soon = idle(next);
  }
  // Closing a state leaves the album alone unless something in it changed
  const inBook = () =>
      own() +
      JSON.stringify([S.states, S.deco, S.lay, S.mix, S.paper, S.fade, S.name, S.photo.length, small()]),
    rebook = () => {
      if (inBook() != book.has) book();
    };
  function book() {
    book.has = inBook();
    if (leaf) leaf.drop();
    plan();
    const w = small() ? 1 : 2,
      n = leaves.length;
    at = Math.max(0, Math.min(at - (at % w), n - 1));
    at -= at % w;
    const B = $('book');
    B.dataset.paper = S.paper || 'black';
    B.classList.toggle('deco', deco);
    B.classList.toggle('fade', S.fade !== false);
    for (const l of B.querySelectorAll('#leaf')) l.remove();
    built.clear();
    $('under').innerHTML = '';
    for (let i = at; i < at + w; i++) need(i);
    arrange();
    bars();
    fetchArt();
    ahead();
    if (deco) tray();
  }
  function fetchArt() {
    const w = small() ? 1 : 2;
    for (const L of leaves.slice(at + w, at + w * 3)) {
      (L.pics || []).forEach(Store.large);
      if (L.s && !L.j) {
        art('stamp', L.s);
        if (((L.o || 0) + (S.mix[L.k] || 0)) % 4 == 0) art('card', L.s);
      }
    }
  }
  /* Turning a page. The same sheet of paper answers to a button, a key, or a finger.
   Two pages side by side: it swings half a circle about the spine. One page (phones): it lifts off to the left. */
  let leaf = null;
  function lift(d) {
    const w = small() ? 1 : 2,
      to = at + d * w;
    if (to < 0 || to >= leaves.length) return null;
    if (sel) {
      sel = null;
      book();
    }
    target = null;
    const old = at,
      low = Math.min(old, to),
      hard = leaves[low + w - 1].k == 'cover',
      far = w == 1 ? (hard ? 118 : 98) : 180,
      B = $('book');
    let L = null;
    // R lies on the right and swings over, K is its back; uL and uR are what it uncovers
    const R = need(low + w - 1),
      K = w == 2 ? need(low + 2) : null,
      uL = w == 2 ? need(low) : null,
      uR = need(low + w * 2 - 1),
      parts = [],
      all = [R, K, uL, uR].filter(Boolean);
    const dress = () => {
      for (const e of all) e.classList.remove('on', 'faint', 'fly', 'lie');
      for (const e of [uL, uR]) if (e) e.classList.add('lie');
      for (const e of [R, K]) if (e) e.classList.add(hard ? 'faint' : 'fly');
      // Beside a closed cover there's nothing for the pages in waiting to hide under
      if (hard)
        for (const e of built.values())
          if (!all.includes(e) && (w == 1 || e.classList.contains('l'))) e.classList.add('faint');
    };
    dress();
    const round = (t) => Math.sin(Math.min(1, (t * far) / 180) * Math.PI);
    for (const e of [uL, uR])
      if (e && e.children[1])
        parts.push([e.querySelector('.cast'), (t) => ({ opacity: (round(t) * 0.25).toFixed(3) })]);
    if (hard) {
      L = Motion.board(
        page(low + w - 1),
        w == 1 ? page(0, true, { k: 'map' }) : page(low + 2, true),
        far,
        w == 1,
      );
      B.append(L.el);
      hydrate(L.el);
      parts.push(...L.parts);
    }
    // The page tips a little as it comes over, so one corner leads, and it darkens as it turns from the light
    else {
      const tip = (t) => (Math.sin(t * Math.PI) * 2.4).toFixed(3),
        dim = (t) => (round(t) ** 2 * 0.3).toFixed(3),
        roll = (t) => round(t).toFixed(3);
      parts.push([R, (t) => ({ transform: `rotateY(${(-far * t).toFixed(3)}deg) skewY(${tip(t)}deg)` })]);
      if (K)
        parts.push([
          K,
          (t) => ({ transform: `rotateY(${(180 - 180 * t).toFixed(3)}deg) skewY(-${tip(t)}deg)` }),
        ]);
      for (const e of [R, K])
        if (e)
          parts.push(
            [e.querySelector('.cast'), (t) => ({ opacity: dim(t) })],
            [e.querySelector('.bend'), (t) => ({ opacity: roll(t) })],
          );
    }
    const shutNow = w == 2 && leaves[low + 1].k == 'cover';
    if (shutNow) parts.push([B, (t) => ({ translate: `${(-25 * (1 - t)).toFixed(2)}% 0` })]);
    B.classList.add('turning');
    B.classList.toggle('hard', hard);
    // t is how far the page is from lying on the right: 0 flat right, 1 fully turned
    const o = {
      d,
      w,
      far,
      to,
      old,
      hard,
      dress,
      t: d > 0 ? 0 : 1,
      go: true,
      set(t) {
        if (o.gone) return;
        o.t = t = Motion.clamp(t, 0, 1);
        for (const [e, f] of parts) Object.assign(e.style, f(t));
      },
      // The whole turn is worked out beforehand and handed to the browser, which plays it even while the page is busy with something else
      land(go, v = 0, quick = 0) {
        if (leaf != o) return;
        const end = d > 0 == go ? 1 : 0,
          rest = !v && (o.t == 0 || o.t == 1);
        bars(go ? to : old);
        o.go = go;
        const [ts, ms] =
          rest && o.t != end
            ? Motion.eased(o.t, end, quick ? quick * 1000 : hard ? 1250 : 820)
            : Motion.sprung({ x: o.t, v, to: end, quick: quick || (hard ? 0.95 : 0.62) });
        o.run = parts.map(([e, f]) =>
          e.animate(
            ts.map((t) => f(Motion.clamp(t, 0, 1))),
            { duration: ms, fill: 'forwards' },
          ),
        );
        o.run[0].onfinish = () => {
          if (leaf != o) return;
          o.now();
          press();
          if (o.after) o.after();
        };
        ahead();
      },
      drop() {
        leaf = null;
        o.gone = true;
        for (const a of o.run || []) {
          a.onfinish = null;
          a.cancel();
        }
        o.run = null;
        if (L) L.el.remove();
        for (const [e] of parts) for (const k of ['transform', 'opacity', 'translate']) e.style[k] = '';
        for (const e of all) e.classList.remove('fly', 'lie');
        at = o.go ? to : old;
        B.classList.remove('turning', 'hard');
      },
      now() {
        if (leaf != o) return;
        o.drop();
        arrange();
        bars();
        fetchArt();
        ahead();
        if (deco) tray();
      },
    };
    o.set(o.t);
    return o;
  }
  let handled = false,
    flipping = 0;
  function turn(d) {
    handled = true;
    if (leaf && leaf.scrub) {
      const o = leaf;
      o.scrub = false;
      return o.land(d > 0 == o.d > 0);
    }
    if (leaf) leaf.now();
    if (Motion.calm()) {
      const w = small() ? 1 : 2,
        to = at + d * w;
      if (to < 0 || to >= leaves.length) return;
      sel = null;
      target = null;
      at = to;
      for (let i = at; i < at + w; i++) need(i);
      arrange();
      bars();
      fetchArt();
      ahead();
      for (const e of $('under').querySelectorAll('.on'))
        e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180 });
      return;
    }
    const o = lift(d);
    if (!o) return nudge(d);
    leaf = o;
    o.land(true);
  }
  /* Until someone takes hold of the album, scrolling opens it: the cover swings over as the book comes up the screen, and closes on the way back */
  let aim = 0,
    chasing = 0;
  function scrollOpen(top, h) {
    if (handled || deco || flipping || Motion.calm() || !leaves.length) return;
    const w = small() ? 1 : 2,
      from = Math.min(h * 0.5, h - $('book').offsetHeight * 0.55);
    aim = Motion.clamp((from - top) / (h * 0.34), 0, 1);
    if (at > w || (leaf && !leaf.scrub)) return;
    if (!leaf) {
      if (aim == (at ? 1 : 0)) return;
      const o = lift(at ? -1 : 1);
      if (!o) return;
      o.scrub = true;
      o.go = false;
      leaf = o;
    }
    if (!chasing) chasing = requestAnimationFrame(chase);
  }
  function chase(n) {
    const o = leaf;
    chasing = 0;
    if (!o || !o.scrub) {
      chase.t = 0;
      return;
    }
    const dt = Math.min(40, n - (chase.t || n - 16));
    chase.t = n;
    const gap = aim - o.t,
      most = (dt / 1000) * 1.5;
    let t = o.t + Motion.clamp(gap * (1 - Math.exp(-dt / 110)), -most, most);
    const there = Math.abs(aim - t) < 0.003;
    if (there) t = aim;
    o.set(t);
    o.go = t > 0.5 == o.d > 0;
    if (there && (aim == 0 || aim == 1)) {
      chase.t = 0;
      o.now();
      return;
    }
    if (!there) chasing = requestAnimationFrame(chase);
    else chase.t = 0;
  }
  // Runs through the whole album like a flip book. Any touch stops it
  function flipThrough() {
    if (flipping) return flipStop();
    handled = true;
    if (leaf) leaf.now();
    const w = small() ? 1 : 2;
    if (at + w >= leaves.length) {
      at = 0;
      book();
    }
    flipping = performance.now();
    $('riff').textContent = 'Stop';
    const step = async () => {
      const run = flipping;
      await Promise.race([
        Promise.all(
          leaves
            .slice(at + w, at + w * 2)
            .filter((L) => L.s && !L.j)
            .flatMap((L) => [art('stamp', L.s), ((L.o || 0) + (S.mix[L.k] || 0)) % 4 ? 0 : art('card', L.s)]),
        ),
        new Promise((r) => setTimeout(r, 700)),
      ]);
      if (!flipping || run != flipping || leaf) return;
      const o = lift(1);
      if (!o) return flipStop();
      leaf = o;
      o.after = () => {
        o.after = null;
        if (flipping) setTimeout(step, at <= w ? 260 : 30);
      };
      o.land(true, 0, at > w ? 0.36 : 0.9);
    };
    step();
  }
  function flipStop() {
    if (!flipping) return;
    flipping = 0;
    $('riff').textContent = 'Flip through';
  }
  $('riff').onclick = (e) => {
    e.stopPropagation();
    flipThrough();
  };
  for (const t of ['pointerdown', 'keydown'])
    addEventListener(
      t,
      (e) => {
        if (flipping && !(e.target.closest && e.target.closest('#riff'))) flipStop();
      },
      true,
    );
  // The first time a page is reached, its stamp is pressed down
  // It is a copy that moves, so the page itself never has to be drawn again
  const pressed = new Set();
  function press() {
    if (flipping || Motion.calm()) return;
    for (const p of $('under').querySelectorAll('.on>.page')) {
      const L = leaves[+p.dataset.i],
        st = p.querySelector('.stampbox');
      if (!L || !st || pressed.has(L.k)) continue;
      pressed.add(L.k);
      const c = st.cloneNode(true);
      c.style.zIndex = 21;
      c.setAttribute('aria-hidden', 'true');
      st.style.visibility = 'hidden';
      p.append(c);
      c.animate(
        [
          { transform: 'none' },
          { transform: 'scale(1.55) rotate(-7deg)', offset: 0.45, easing: 'cubic-bezier(.6,0,.9,.4)' },
          { transform: 'scale(.9)', offset: 0.68 },
          { transform: 'scale(1.04)', offset: 0.82 },
          { transform: 'none' },
        ],
        { duration: 460, delay: 60, easing: 'cubic-bezier(.2,.7,.4,1)' },
      ).onfinish = () => {
        st.style.visibility = '';
        c.remove();
      };
    }
  }
  // At either end the book gives a little, and comes back
  function nudge(d) {
    const B = $('book');
    if (!Motion.calm())
      Motion.spring({
        x: 0,
        v: -d * 260,
        to: 0,
        quick: 0.4,
        soft: 0.7,
        rest: 0.2,
        step: (x) => (B.style.transform = `translateX(${x.toFixed(1)}px)`),
        done: () => (B.style.transform = ''),
      });
  }
  function goTo(k) {
    handled = true;
    if (leaf) leaf.now();
    plan();
    const i = leaves.findIndex((l) => l.k == k);
    if (i >= 0) at = i;
    book();
    $('album').scrollIntoView({ behavior: 'smooth' });
  }
  $('prev').innerHTML = icon('back') + 'Back';
  $('prev').onclick = () => turn(-1);
  $('next').onclick = () => turn(1);
  const item = () => sel && (sel.p ? (S.lay[sel.k] || {})[sel.p] : (S.deco[sel.k] || [])[sel.n]);
  $('book').addEventListener('keydown', (e) => {
    if (e.key != 'ArrowLeft' && e.key != 'ArrowRight' && !(sel && /^Arrow|^Delete|^Backspace/.test(e.key)))
      return;
    e.preventDefault();
    if (sel) {
      if (e.key[0] != 'A') return tool('trash');
      const d = grab();
      d.x = clamp(d.x + (e.key == 'ArrowRight') * 2 - (e.key == 'ArrowLeft') * 2, 2, 98);
      d.y = clamp(d.y + (e.key == 'ArrowDown') * 2 - (e.key == 'ArrowUp') * 2, 2, 123);
      keep();
      book();
      refocus();
    } else turn(e.key == 'ArrowRight' ? 1 : -1);
  });
  const refocus = () => {
    const b = $('book').querySelector('[aria-pressed=true]');
    if (b) b.focus({ preventScroll: true });
  };
  {
    let g = null;
    Motion.drag($('book'), {
      can: () => !deco,
      start(dir, e) {
        handled = true;
        if (Motion.calm()) {
          g = { calm: true };
          return;
        }
        const R = $('book').getBoundingClientRect();
        if (leaf) leaf.now();
        const d = dir < 0 ? 1 : -1,
          o = lift(d);
        if (!o) {
          g = { end: true };
          return;
        }
        leaf = o;
        const W = R.width / o.w,
          spine = o.w == 1 ? R.left : R.left + W;
        // How far from the spine the finger took hold of the paper. That spot stays under the finger.
        const hold = Motion.clamp(Math.abs(e.clientX - spine), W * 0.4, W);
        g = { o, W, hold };
      },
      move(dx) {
        if (g.calm) return;
        if (g.end) {
          $('book').style.transform = `translateX(${Motion.rubber(dx, 260).toFixed(1)}px)`;
          return;
        }
        const { o, W, hold } = g,
          far = o.far;
        let deg;
        if (o.d > 0) deg = (Math.acos(Motion.clamp((hold + dx) / hold, -1, 1)) * 180) / Math.PI;
        else if (o.w == 2) deg = 180 - (Math.acos(Motion.clamp((hold - dx) / hold, -1, 1)) * 180) / Math.PI;
        else {
          const e = Motion.clamp((dx * 1.25) / W, 0, 1);
          deg = far - (far - 90) * Math.min(1, dx / 26) - (dx > 26 ? 90 - (Math.acos(e) * 180) / Math.PI : 0);
          if (dx < 0) deg = far;
        }
        const t = Motion.clamp(deg / far, 0, 1);
        o.set(t);
        g.dx = dx;
      },
      end(dx, v, off) {
        const q = g;
        g = null;
        if (q.calm) {
          if (!off && Math.abs(dx) > 30) turn(dx < 0 ? 1 : -1);
          return;
        }
        if (q.end) {
          const x = Motion.rubber(dx, 260);
          Motion.spring({
            x,
            v: v * 0.3,
            to: 0,
            quick: 0.4,
            soft: 0.85,
            rest: 0.2,
            step: (x) => ($('book').style.transform = `translateX(${x.toFixed(1)}px)`),
            done: () => ($('book').style.transform = ''),
          });
          return;
        }
        // Where the page would end up if let go at this speed
        const { o, W } = q,
          way = -o.d,
          far = (dx * way + v * way * 0.16) / W,
          go = !off && v * way > -120 && (far > 0.32 || v * way > 420);
        o.land(go, Motion.clamp(-v / (W * o.w * 0.9), -7, 7));
      },
    });
  }
  $('book').addEventListener('dragstart', (e) => e.preventDefault());
  $('book').addEventListener('click', (e) => {
    const f = e.target.closest('[data-fill]');
    if (f) return open(f.dataset.fill);
    if (e.target.closest('.cover') && !deco) return turn(1);
    const b = e.target.closest('[data-pic]');
    if (b && !deco) look(leaves[+b.closest('.page').dataset.i].s, +b.dataset.pic);
  });
  let was = small();
  addEventListener('resize', () => {
    if (was != small()) {
      const k = (leaves[was ? at : at + 1] || leaves[at]).k;
      was = small();
      sel = null;
      plan();
      at = Math.max(
        0,
        leaves.findIndex((l) => l.k == k),
      );
      book();
    }
  });

  // Chooses which photo fills the state
  async function putOnMap(k, id) {
    S.states[k].top = id;
    keep();
    await refresh(k);
  }
  // A photo up close
  // Every photo in the album, in order, so a swipe goes from one to the next and on to the next state
  let V = null;
  async function look(k, n) {
    V = { list: leaves.flatMap((L) => (L.pics || []).map((p, q) => ({ k: L.s, n: L.i + q, p }))) };
    V.i = Math.max(
      0,
      V.list.findIndex((x) => x.k == k && x.n == n),
    );
    V.run = null;
    $('reel').innerHTML = '<div class="slide"></div><div class="slide"></div><div class="slide"></div>';
    $('big').style.cssText = '';
    $('big').showModal();
    layer(true);
    $('reel').focus({ preventScroll: true });
    await show();
  }
  const slides = () => [...$('reel').children],
    slideTo = (x) => {
      V.x = x;
      slides().forEach(
        (el, j) => (el.style.transform = `translate3d(${(x + (j - 1) * (V.w + 24)).toFixed(1)}px,0,0)`),
      );
    };
  async function show() {
    const run = (V.show = {}),
      { list, i } = V,
      at = list[i];
    if (!at) return $('big').close();
    V.w = $('reel').clientWidth;
    slideTo(0);
    const { k, n, p } = at,
      v = S.states[k];
    slides().forEach((el, j) => {
      const x = list[i + j - 1];
      if (!x) {
        el.replaceChildren();
        return;
      }
      const id = x.k + x.n;
      if (el.dataset.id == id && el.firstChild) return;
      el.dataset.id = id;
      const im = new Image();
      im.alt = `${STATES[x.k].n}, photo ${x.n + 1}`;
      im.draggable = false;
      im.src = x.p.src || Store.peek(x.p) || '';
      el.replaceChildren(im);
      Store.large(x.p).then((u) => {
        if (u && el.dataset.id == id) im.src = u;
      });
    });
    $('bigWhere').innerHTML = `<b>${esc(STATES[k].n)}</b>${v.when ? ` <span>${esc(v.when)}</span>` : ''}`;
    $('bigPrev').disabled = !i;
    $('bigNext').disabled = i >= list.length - 1;
    $('bigRow').innerHTML =
      `<button class="sign" id="bigShut">Close</button>${own() ? `<button class="link" id="bigAdj">Adjust photo</button>${p != first(v) ? '<button class="link" id="bigMap">Use it on the map</button>' : ''}<button class="link" id="bigOff">Remove photo</button>` : ''}`;
    $('bigShut').onclick = () => $('big').close();
    if (!own()) return;
    $('bigAdj').onclick = () => {
      $('big').close();
      adjust(k, n, 'album');
    };
    if ($('bigMap'))
      $('bigMap').onclick = async () => {
        $('big').close();
        await putOnMap(k, p.id);
        say(`That photo now fills ${STATES[k].n}.`, () => adjust(k, n, 'map'), 'Adjust it');
      };
    $('bigOff').onclick = () => {
      v.pics.splice(n, 1);
      keep();
      $('big').close();
      refresh();
      let gone = setTimeout(() => Store.drop(p.id), 12000);
      say('Photo removed.', () => {
        clearTimeout(gone);
        v.pics.splice(n, 0, p);
        keep();
        refresh();
      });
    };
  }
  // Going on by one: the row of three slides along, then becomes the next three
  function flick(d, v = 0) {
    if (V.run) {
      V.run.stop();
      V.run = null;
      arrive(V.to);
    }
    const there = V.list[V.i + d];
    if (!there) {
      Motion.spring({ x: V.x || 0, v: v * 0.2, to: 0, quick: 0.36, soft: 0.8, rest: 0.3, step: slideTo });
      return;
    }
    if (Motion.calm()) {
      V.i += d;
      slides().forEach((e) => (e.dataset.id = ''));
      return void show();
    }
    V.to = d;
    V.run = Motion.spring({
      x: V.x || 0,
      v,
      to: -d * (V.w + 24),
      quick: 0.4,
      rest: 0.5,
      step: slideTo,
      done() {
        V.run = null;
        arrive(d);
      },
    });
  }
  function arrive(d) {
    V.i += d;
    const r = $('reel');
    if (d > 0) r.append(r.firstElementChild);
    else r.prepend(r.lastElementChild);
    show();
  }
  $('bigPrev').onclick = () => flick(-1);
  $('bigNext').onclick = () => flick(1);
  $('bigPrev').innerHTML = icon('back');
  $('bigNext').innerHTML = icon('next');
  $('big').addEventListener('keydown', (e) => {
    if (e.key == 'ArrowLeft' || e.key == 'ArrowRight') {
      e.preventDefault();
      flick(e.key == 'ArrowRight' ? 1 : -1);
    }
  });
  Motion.drag($('reel'), {
    start() {
      if (V.run) {
        V.run.stop();
        V.run = null;
        arrive(V.to);
      }
    },
    move(d) {
      slideTo(V.list[V.i - Math.sign(d)] ? d : Motion.rubber(d, 160));
    },
    end(d, v, off) {
      const go =
        !off &&
        (Math.abs(d + v * 0.16) > Math.min(V.w * 0.33, 190) || Math.abs(v) > 380) &&
        Math.sign(v || d) == Math.sign(d);
      if (go) flick(d < 0 ? 1 : -1, v);
      else Motion.spring({ x: V.x, v: v * 0.3, to: 0, quick: 0.36, rest: 0.3, step: slideTo });
    },
  });
  Motion.drag($('reel'), {
    axis: 'y',
    can: (d) => d > 0,
    start() {},
    move(d) {
      const y = Math.max(0, d);
      $('big').style.transform =
        `translateY(${y.toFixed(1)}px) scale(${(1 - Math.min(0.14, y / 2400)).toFixed(4)})`;
      $('big').style.setProperty('--dim', (1 - Math.min(0.75, y / 420)).toFixed(3));
    },
    end(d, v, off) {
      const b = $('big'),
        back = () => {
          b.style.transform = '';
          b.style.removeProperty('--dim');
        };
      if (!off && (d + v * 0.18 > 150 || v > 700)) {
        b.animate(
          [
            { transform: b.style.transform, opacity: 1 },
            { transform: `translateY(${innerHeight * 0.7}px) scale(.8)`, opacity: 0 },
          ],
          { duration: 200, easing: 'ease-in' },
        )
          .finished.catch(() => {})
          .then(() => {
            b.close();
            back();
          });
      } else
        Motion.spring({
          x: Math.max(0, d),
          v,
          to: 0,
          quick: 0.36,
          rest: 0.3,
          step(y) {
            b.style.transform = `translateY(${y.toFixed(1)}px)`;
          },
          done: back,
        });
    },
  });
  $('big').addEventListener('click', (e) => {
    if (e.target == $('big')) $('big').close();
  });
  $('big').addEventListener('close', () => {
    if (!cur && !mode) layer(false);
  });

  // Adjusting: the photo moves behind a window, which is the state's outline or the photo's own frame
  let E = null;
  const SHAPES = [
      ['Whole', 0],
      ['Square', 1],
      ['Wide', 1.5],
      ['Tall', 0.8],
    ],
    near = (a, b) => Math.abs(a / b - 1) < 0.012;
  const M = () => E.modes[E.mode],
    rectOf = (m) =>
      m.c ||
      (m.k ? within(E.modes.album ? rectOf(E.modes.album) : whole, m.ar, E.o) : within(whole, m.ar, E.o));
  const zoomOf = (m) => within(whole, m.ar, E.o)[2] / rectOf(m)[2],
    TOP = 5;
  function setZoom(z) {
    const m = M(),
      f = within(whole, m.ar, E.o);
    z = clamp(z, 1, TOP);
    m.c = sized(rectOf(m), f[2] / z, f[3] / z);
    place();
  }
  function slide(dx, dy) {
    const m = M(),
      r = rectOf(m);
    m.c = [clamp(r[0] + dx, 0, 1 - r[2]), clamp(r[1] + dy, 0, 1 - r[3]), r[2], r[3]];
    place();
  }
  // Turning or flipping carries both windows along, so they stay on the same part of the photo
  const refit = (m, c, ar) => {
    if (!m.c) {
      m.ar = ar;
      return;
    }
    const z = zoomOf(m);
    m.ar = ar;
    E.next.push(() => {
      const f = within(whole, ar, E.o);
      m.c = sized(c, f[2] / z, f[3] / z);
    });
  };
  function flipIt() {
    E.turned ^= 4;
    for (const m of Object.values(E.modes)) if (m.c) m.c = [1 - m.c[0] - m.c[2], ...m.c.slice(1)];
  }
  function turnIt() {
    E.turned = E.turned > 3 ? 4 + ((E.turned + 3) % 4) : (E.turned + 1) % 4;
    E.next = [];
    for (const m of Object.values(E.modes)) {
      const c = m.c && [1 - m.c[1] - m.c[3], m.c[0], m.c[3], m.c[2]];
      refit(m, c, !m.k && !E.rig && near(m.ar, E.o) ? 1 / E.o : m.ar);
    }
    E.o = 1 / E.o;
    for (const f of E.next) f();
  }
  let turningPhoto = false;
  async function orient(f) {
    if (turningPhoto) return;
    turningPhoto = true;
    const e = E;
    try {
      f();
      const u = await e.picture(e.turned);
      if (E == e && u) {
        e.url = u;
        stage();
      }
    } finally {
      turningPhoto = false;
    }
  }
  const boxOf = (m) => (m.k ? STATES[m.k].b : [0, 0, 100 * m.ar, 100]);
  function place() {
    const m = M(),
      r = rectOf(m),
      [x, y, X, Y] = boxOf(m),
      w = (X - x) / r[2],
      h = (Y - y) / r[3];
    for (const i of document.querySelectorAll('#adjust [data-live]')) {
      i.setAttribute('x', x - r[0] * w);
      i.setAttribute('y', y - r[1] * h);
      i.setAttribute('width', w);
      i.setAttribute('height', h);
    }
    $('zoom').value = (Math.log(zoomOf(m)) / Math.log(TOP)) * 100;
  }
  function stage() {
    const m = M(),
      [x, y, X, Y] = boxOf(m),
      W = X - x,
      H = Y - y,
      g = Math.max(W, H) * (m.k ? 0.2 : 0.09),
      d = m.k ? STATES[m.k].d : `M0 0H${W}V${H}H0Z`,
      live = (e) => `<image data-live href="${esc(E.url)}" preserveAspectRatio="none" ${e}/>`;
    $('stage').setAttribute('viewBox', `${x - g} ${y - g} ${W + 2 * g} ${H + 2 * g}`);
    $('stage').innerHTML = `<clipPath id="win"><path d="${d}"/></clipPath>${
      m.k
        ? Object.entries(STATES)
            .filter(([k]) => k != m.k)
            .map(([, s]) => `<path class="o" d="${s.d}"/>`)
            .join('')
        : ''
    }${live('opacity=".28"')}${live('clip-path="url(#win)"')}<path class="edge" d="${d}"/>`;
    $('adjTip').textContent = 'Drag the photo to move it.';
    $('mini').innerHTML = m.k
      ? Object.entries(STATES)
          .map(([k, s]) => {
            const v = S.states[k],
              [a, b, c, e] = s.b,
              u = v && Store.small(onMap(first(v)));
            return k == m.k
              ? ''
              : u
                ? `<image href="${esc(u)}" x="${a}" y="${b}" width="${c - a}" height="${e - b}" preserveAspectRatio="xMidYMid slice" clip-path="url(#c${k})"/>`
                : `<path class="${v ? 'f' : 'o'}" d="${s.d}"/>`;
          })
          .join('') +
        live('clip-path="url(#win)"') +
        `<path class="edge" d="${d}"/>`
      : '';
    $('adjMap').hidden = !m.k;
    $('adjust').classList.toggle('two', !!m.k);
    $('adjShape').hidden = !!m.k || !!E.rig;
    $('adjShape').innerHTML = SHAPES.map(
      ([n, a]) =>
        `<button data-a="${a}" aria-pressed="${near(m.ar, a || E.o) && (!a || !near(a, E.o))}">${n}</button>`,
    ).join('');
    for (const b of $('adjTabs').children) b.setAttribute('aria-pressed', b.dataset.m == E.mode);
    place();
  }
  function showAdjust(e) {
    E = e;
    $('adjTabs').hidden = Object.keys(e.modes).length < 2;
    $('adjust').classList.toggle('tabs', !$('adjTabs').hidden);
    $('adjTabs').innerHTML = Object.entries(e.modes)
      .map(([k, m]) => `<button data-m="${k}">${m.name}</button>`)
      .join('');
    $('adjust').showModal();
    stage();
  }
  const tidyPart = (c) => c && c.map((v) => +v.toFixed(5));
  async function adjust(k, n, mode) {
    const v = S.states[k],
      p = v && v.pics[n];
    if (!p || !own()) return;
    const o = wholeA(p),
      picture = (o) => Store.large({ id: p.id, o }),
      url = await picture(p.o);
    if (!url) return;
    const modes = {};
    const main = p == first(v);
    if (main) modes.map = { name: 'On the map', k, ar: stateA(k), c: p.m };
    modes.album = { name: 'In the album', ar: p.a || 1.5, c: p.c };
    showAdjust({
      url,
      o,
      picture,
      turned: p.o || 0,
      modes,
      mode: modes[mode] ? mode : 'album',
      done: async () => {
        const was = { a: p.a, c: p.c, m: p.m, o: p.o },
          put = async (q) => {
            for (const i of ['a', 'c', 'm', 'o'])
              if (q[i]) p[i] = q[i];
              else delete p[i];
            keep();
            await refresh('');
            Store.tidy(p.id, [p.id, Store.vid(p), Store.vid(onMap(p)), Store.vid(onStamp(p))]);
            if (mode == 'album') {
              const i = leaves.findIndex((l) => l.s == k && l.pics.includes(p));
              if (i >= 0) {
                at = i;
                book();
              }
            }
          };
        const c = modes.album.c,
          all = !c || (c[2] > 0.997 && c[3] > 0.997),
          q = {
            o: E.turned,
            a: all ? +E.o.toFixed(4) : +((E.o * c[2]) / c[3]).toFixed(4),
            c: all ? undefined : tidyPart(c),
            m: main ? tidyPart(modes.map.c) : p.m,
          };
        await put(q);
        say('Photo adjusted.', () => put(was));
      },
    });
  }
  async function adjustRig() {
    if (!rigRaw) return;
    const im = await img(rigRaw.src);
    if (!im) return;
    const t = rigRaw.o || 0,
      o = t % 2 ? im.height / im.width : im.width / im.height,
      picture = async (o) => (o ? Store.canvas(im, 1600, null, o).toDataURL('image/jpeg', 0.9) : rigRaw.src);
    showAdjust({
      url: await picture(t),
      o,
      picture,
      turned: t,
      rig: true,
      modes: { cover: { name: 'On the cover', ar: 4 / 3, c: rigRaw.c } },
      mode: 'cover',
      done: () => {
        const r = tidyPart(rectOf(E.modes.cover)),
          n = $('rvName').value;
        rigPhoto = Store.canvas(im, 1600, r, E.turned).toDataURL('image/jpeg', 0.86);
        rigRaw = { src: rigRaw.src, c: r, o: E.turned };
        side();
        $('rvName').value = n;
      },
    });
  }
  $('zoomIn').innerHTML = icon('plus');
  $('zoomOut').innerHTML = icon('minus');
  $('adjTabs').onclick = (e) => {
    const m = e.target.dataset.m;
    if (m) {
      E.mode = m;
      stage();
    }
  };
  $('adjShape').onclick = (e) => {
    if (!e.target.dataset.a) return;
    const m = M(),
      r = rectOf(m);
    m.ar = +e.target.dataset.a || E.o;
    const f = within(whole, m.ar, E.o);
    m.c = sized(r, f[2], f[3]);
    stage();
    const b = $('adjShape').querySelector('[aria-pressed=true]');
    if (b) b.focus();
  };
  $('zoom').oninput = (e) => setZoom(TOP ** (e.target.value / 100));
  $('zoomIn').onclick = () => setZoom(zoomOf(M()) * 1.2);
  $('zoomOut').onclick = () => setZoom(zoomOf(M()) / 1.2);
  $('flip').innerHTML = icon('flip') + 'Flip';
  $('turnR').innerHTML = icon('turn') + 'Turn';
  $('flip').onclick = () => orient(flipIt);
  $('turnR').onclick = () => orient(turnIt);
  $('adjReset').onclick = () =>
    orient(() => {
      if (E.turned > 3) flipIt();
      while (E.turned) turnIt();
      const m = M();
      if (!m.k && !E.rig) m.ar = E.o;
      m.c = undefined;
    });
  $('adjNo').onclick = () => $('adjust').close();
  $('adjDone').onclick = async () => {
    const f = E.done;
    $('adjust').close();
    await f();
  };
  {
    const st = $('stage'),
      fs = new Map();
    let gap = 0;
    const units = () => {
        const m = M(),
          r = rectOf(m),
          [x, y, X, Y] = boxOf(m),
          s = st.getScreenCTM().a;
        return [r[2] / ((X - x) * s), r[3] / ((Y - y) * s)];
      },
      span = () => {
        const [a, b] = [...fs.values()];
        return Math.hypot(a[0] - b[0], a[1] - b[1]);
      };
    st.addEventListener('pointerdown', (e) => {
      if (fs.size > 1) return;
      e.preventDefault();
      fs.set(e.pointerId, [e.clientX, e.clientY]);
      st.setPointerCapture(e.pointerId);
      if (fs.size == 2) gap = span();
    });
    st.addEventListener('pointermove', (e) => {
      const f = fs.get(e.pointerId);
      if (!f) return;
      const dx = e.clientX - f[0],
        dy = e.clientY - f[1],
        [u, v] = units();
      fs.set(e.pointerId, [e.clientX, e.clientY]);
      slide((-dx * u) / fs.size, (-dy * v) / fs.size);
      if (fs.size == 2) {
        const s = span();
        if (gap > 10) setZoom((zoomOf(M()) * s) / gap);
        gap = s;
      }
    });
    for (const t of ['pointerup', 'pointercancel']) st.addEventListener(t, (e) => fs.delete(e.pointerId));
    $('adjust').addEventListener('close', () => fs.clear());
    st.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        setZoom(zoomOf(M()) * Math.exp(-clamp(e.deltaY, -60, 60) * 0.004));
      },
      { passive: false },
    );
    st.addEventListener('keydown', (e) => {
      const s = rectOf(M())[2] * 0.04,
        d = { ArrowLeft: [s, 0], ArrowRight: [-s, 0], ArrowUp: [0, s], ArrowDown: [0, -s] }[e.key];
      if (d) {
        e.preventDefault();
        slide(...d);
      } else if (e.key == '+' || e.key == '=') setZoom(zoomOf(M()) * 1.2);
      else if (e.key == '-') setZoom(zoomOf(M()) / 1.2);
    });
  }

  // Stickers
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const PAPERS = {
    black: ['Black', '#23241f'],
    pine: ['Pine', '#1f3d31'],
    denim: ['Denim', '#2a3f58'],
    kraft: ['Kraft', '#c3a075'],
    white: ['White', '#f4f4f1'],
  };
  $('covers').innerHTML = '<span>Cover</span>' + swatches('skin', Look.SKINS, '', 'Cover color');
  $('papers').insertAdjacentHTML(
    'afterbegin',
    '<span>Paper</span>' +
      Object.entries(PAPERS)
        .map(([k, [n, c]]) => `<button data-paper="${k}" style="--c:${c}" aria-label="${n} paper"></button>`)
        .join(''),
  );
  $('papers').onclick = (e) => {
    const p = e.target.dataset.paper;
    if (p) {
      S.paper = p;
      keep();
      book();
    }
  };
  function decorate(v) {
    deco = v;
    $('undo').hidden = true;
    $('album').classList.toggle('decorating', v);
    sel = null;
    target = null;
    $('tray').hidden = !v;
    if (v && closed()) {
      const i = leaves.findIndex((l) => l.s);
      if (i > 0) at = i;
    }
    book();
  }
  $('deco').onclick = () => decorate(!deco);
  const KIT = [
    'campfire',
    'campground',
    'trailhead',
    'fishing',
    'canoe-access',
    'lighthouse',
    'waterfall',
    'star-gazing',
    'photography',
    'pets-on-leash',
    'coffee',
    'gas-station',
    'ice-cream',
    'bear-viewing',
    'deer-viewing',
    'falling-rocks',
    'rattlesnakes',
    'star',
    'heart',
  ];
  function tray() {
    const w = small() ? 1 : 2;
    if (target == null || target < at || target >= at + w || !leaves[target])
      target = at + w - 1 < leaves.length ? at + w - 1 : at;
    const s = [
      ...new Set(
        leaves
          .slice(at, at + w)
          .map((l) => l.s)
          .filter(Boolean),
      ),
    ];
    $('kit').innerHTML = [
      ...s.map((k) => 'shape:' + k),
      'tape0',
      'tape1',
      'tape2',
      ...Object.keys(DOODLES)
        .filter((k) => DOODLES[k][0])
        .map((k) => 'pencil:' + k),
      ...KIT,
    ]
      .map(
        (k) =>
          `<button data-s="${k}"${k.startsWith('pencil') ? ' class="pc"' : ''} aria-label="${k.startsWith('shape') ? STATES[k.slice(6)].n : nameOf(k)}">${sticker(k)}</button>`,
      )
      .join('');
    $('tools').innerHTML = sel
      ? [
          ...(sel.p && own() ? [['crop', 'Crop']] : []),
          ['turn', 'Turn'],
          ['plus', 'Bigger'],
          ['minus', 'Smaller'],
          ['trash', sel.p ? 'Put back' : 'Remove'],
        ]
          .map(
            ([k, n]) =>
              `<button class="step" data-t="${k}">${icon(k == 'trash' && sel.p ? 'turn' : k)}${n}</button>`,
          )
          .join('')
      : `<p>Drag any photo or sticker. Tap one to turn it or change its size.${own() ? '' : ' This is the sample, so nothing here is saved.'}</p>`;
    const v = leaves.slice(at, at + w).filter((l) => l.s);
    $('mixes').innerHTML = v
      .map(
        (l) =>
          `<button class="link" data-mix="${l.k}">Rearrange ${w == 1 ? 'this page' : leaves.indexOf(l) % 2 ? 'the right page' : 'the left page'}</button>`,
      )
      .join('');
    $('mixes').hidden = !v.length;
    for (const b of $('papers').querySelectorAll('[data-paper]'))
      b.setAttribute('aria-pressed', b.dataset.paper == (S.paper || 'black'));
    $('faded').checked = S.fade !== false;
    mark($('covers').querySelector('[data-sw]'), S.skin || '');
  }
  $('mixes').onclick = (e) => {
    const k = e.target.dataset.mix;
    if (!k) return;
    S.mix[k] = (S.mix[k] || 0) + 1;
    delete S.lay[k];
    sel = null;
    keep();
    book();
    const b = $('mixes').querySelector(`[data-mix="${k}"]`);
    if (b) b.focus({ preventScroll: true });
  };
  $('faded').onchange = (e) => {
    S.fade = e.target.checked;
    keep();
    book();
  };
  $('kit').onclick = (e) => {
    const b = e.target.closest('[data-s]');
    if (!b) return;
    const k = leaves[target].k,
      l = (S.deco[k] = S.deco[k] || []);
    if (l.length >= 40) return say('This page is full.');
    const s = b.dataset.s;
    l.push({
      s,
      x: 50 + ((l.length * 17) % 40) - 20,
      y: 62 + ((l.length * 11) % 30) - 15,
      r: Math.round(rnd(s + l.length, 10)),
      z: s.startsWith('tape') ? 28 : STICKERS[s] && STICKERS[s][0] == 'yellow' ? 22 : 18,
    });
    sel = { k, n: l.length - 1 };
    keep();
    book();
    const g = $('book').querySelector('.stk[aria-pressed=true]');
    if (g) {
      g.animate(
        [
          { scale: 1.5, opacity: 0 },
          { scale: 1, opacity: 1 },
        ],
        { duration: 200, easing: 'cubic-bezier(.2,.8,.3,1)' },
      );
      const r = $('book').getBoundingClientRect();
      if (r.bottom < 200) $('book').scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };
  // The first time a photo is moved, its place on the page is written down
  function grab() {
    const d = item();
    if (d || !sel || !sel.p) return d;
    const b = $('book').querySelector(`.print[data-key="${CSS.escape(sel.p)}"]`);
    if (!b) return null;
    const v = (q) => parseFloat(b.style.getPropertyValue(q)),
      e = { x: v('left') + v('width') / 2, y: v('top') + v('height') / 2, z: 1, r: v('--r') };
    (S.lay[sel.k] = S.lay[sel.k] || {})[sel.p] = e;
    return e;
  }
  function tool(t) {
    const d = grab();
    if (!d) return;
    if (t == 'turn') d.r = (d.r + (sel.p ? 5 : 15)) % 360;
    if (sel.p) {
      if (t == 'plus') d.z = Math.min(2.4, d.z * 1.12);
      if (t == 'minus') d.z = Math.max(0.35, d.z / 1.12);
      if (t == 'trash') {
        delete S.lay[sel.k][sel.p];
        sel = null;
      }
    } else {
      if (t == 'plus') d.z = Math.min(60, d.z * 1.18);
      if (t == 'minus') d.z = Math.max(8, d.z / 1.18);
      if (t == 'trash') {
        S.deco[sel.k].splice(sel.n, 1);
        sel = null;
      }
    }
    keep();
    book();
  }
  $('tools').onclick = (e) => {
    const b = e.target.closest('[data-t]');
    if (b && sel) {
      const t = b.dataset.t;
      if (t == 'crop') {
        const L = leaves.find((l) => l.k == sel.k);
        return adjust(
          L.s,
          S.states[L.s].pics.findIndex((p) => p.id == sel.p),
          'album',
        );
      }
      tool(t);
      const n = $('tools').querySelector(`[data-t=${t}]`);
      if (n) n.focus({ preventScroll: true });
    }
  };
  let drag = null;
  $('book').addEventListener('pointerdown', (e) => {
    if (!deco) return;
    const pg = e.target.closest('.page'),
      b = e.target.closest('.stk,.print[data-key]');
    if (pg && pg.dataset.i) target = +pg.dataset.i;
    if (!b) {
      if (sel) {
        sel = null;
        book();
      }
      return;
    }
    const r = pg.getBoundingClientRect(),
      k = leaves[target].k;
    sel = b.dataset.key ? { k, p: b.dataset.key } : { k, n: +b.dataset.n };
    const had = !!item(),
      d = grab();
    for (const o of $('book').querySelectorAll('[aria-pressed]')) o.setAttribute('aria-pressed', o == b);
    drag = {
      b,
      d,
      k,
      had,
      u: r.width / 100,
      x: e.clientX,
      y: e.clientY,
      ox: d.x,
      oy: d.y,
      pic: !!sel.p,
      w: parseFloat(b.style.width) / 2,
      h: parseFloat(b.style.height) / 2,
    };
    b.setPointerCapture(e.pointerId);
    pg.style.overflow = 'visible';
    pg.parentNode.style.zIndex = 9;
    tray();
  });
  $('book').addEventListener('pointermove', (e) => {
    if (!drag) return;
    const g = drag;
    g.d.x = g.ox + (e.clientX - g.x) / g.u;
    g.d.y = g.oy + (e.clientY - g.y) / g.u;
    g.moved = g.moved || Math.hypot(e.clientX - g.x, e.clientY - g.y) > 4;
    g.b.style.left = g.d.x - (g.pic ? g.w : 0) + 'cqw';
    g.b.style.top = g.d.y - (g.pic ? g.h : 0) + 'cqw';
  });
  const drop = () => {
    if (!drag) return;
    const { d, k, pic, moved, had } = drag;
    drag = null;
    if (pic && !moved && !had) {
      delete S.lay[k][sel.p];
      return;
    }
    if (!small() && !pic) {
      const n = sel.n,
        i = leaves.findIndex((l) => l.k == k),
        j = d.x > 100 && i % 2 == 0 ? i + 1 : d.x < 0 && i % 2 ? i - 1 : i;
      if (j != i && leaves[j] && !leaves[j].gap) {
        S.deco[k].splice(n, 1);
        d.x += j > i ? -100 : 100;
        const l = (S.deco[leaves[j].k] = S.deco[leaves[j].k] || []);
        l.push(d);
        sel = { k: leaves[j].k, n: l.length - 1 };
        target = j;
      }
    }
    d.x = +clamp(d.x, 2, 98).toFixed(1);
    d.y = +clamp(d.y, 2, 123).toFixed(1);
    keep();
    book();
    refocus();
  };
  $('book').addEventListener('pointerup', drop);
  $('book').addEventListener('pointercancel', drop);

  // The album as something to send, print or post
  function sheets() {
    const keepL = leaves,
      wasSel = sel;
    sel = null;
    plan(true);
    const l = [...leaves, { k: 'back' }];
    leaves = keepL;
    sel = wasSel;
    return l;
  }
  const findPic = async (im) => {
    const d = im.dataset;
    if (d.id) return Store.large({ id: d.id, c: d.c && d.c.split(',').map(Number), o: +d.o || 0 });
    if (d.art) {
      const [a, k] = d.art.split(':');
      return art(a, k);
    }
    const u = im.getAttribute('src');
    return u && new URL(u, document.baseURI).href;
  };
  const defsOf = () => new XMLSerializer().serializeToString($('foil').closest('svg'));
  const sheet = (L, w, left) => {
    const was = deco;
    deco = false;
    const html = page(0, left, L);
    deco = was;
    return Press.page(
      html,
      {
        paper: S.paper || 'black',
        fade: S.fade !== false,
        color: getComputedStyle($('book')).getPropertyValue('--paper').trim() || '#24241f',
        find: findPic,
        dye: L.k == 'cover' && Look.hex(S.skin),
        slow: !window.ENC,
      },
      defsOf(),
      w,
    );
  };
  const stem = () => S.name.replace(/[^\p{L}\p{N} ._-]/gu, '').trim() || 'Our travels',
    today = () => {
      const d = new Date();
      return `${MON[d.getMonth()].slice(0, 3)} ${d.getDate()} ${d.getFullYear()}`;
    };
  const touch = () => matchMedia('(pointer:coarse)').matches,
    canSend = (l) => {
      try {
        return touch() && !!navigator.canShare && navigator.canShare({ files: l });
      } catch {
        return false;
      }
    };
  let making = 0;
  const zipped = async (files, n) =>
    new File(
      [
        await Store.zip(
          (async function* () {
            for (const f of files) yield [f.name, await f.arrayBuffer()];
          })(),
        ),
      ],
      `${n} ${today()}.zip`,
      { type: 'application/zip' },
    );
  const takeView = (v) => {
    for (const x of ['takePick', 'takeWait', 'takeDone']) $(x).hidden = x != v;
  };
  $('take').onclick = () => {
    if (busy) return;
    const two = !small() && !closed();
    $('takeOne').firstElementChild.textContent = two ? 'These two pages' : 'This page';
    $('takeLook').innerHTML =
      `<div class="opt"><b>Cover</b>${swatches('skin', Look.SKINS, S.skin, 'Cover color')}</div><div class="opt"><b>Pages</b><div class="sw" id="takePaper" role="group" aria-label="Page color">${Object.entries(
        PAPERS,
      )
        .map(
          ([k, [n, c]]) =>
            `<button data-p="${k}" style="--c:${c}" title="${n}" aria-label="${n}" aria-pressed="${k == (S.paper || 'black')}"></button>`,
        )
        .join('')}</div></div>`;
    takeView('takePick');
    $('takeBox').showModal();
  };
  $('takeLook').addEventListener('click', (e) => {
    const b = e.target.closest('[data-p]');
    if (!b) return;
    S.paper = b.dataset.p;
    keep();
    book();
    for (const x of $('takePaper').children) x.setAttribute('aria-pressed', x == b);
  });
  $('takeBox').addEventListener('close', () => making++);
  for (const b of document.querySelectorAll('[data-shut]')) b.onclick = () => $('takeBox').close();
  async function make(kind) {
    const run = ++making,
      name = stem(),
      W = 1600;
    takeView('takeWait');
    $('takeText').textContent = 'Getting ready';
    try {
      await document.fonts.ready;
      let files, what;
      const done = () => run != making,
        shot = async (L, left) => {
          const c = await sheet(L, W, left),
            b = await Press.jpeg(c);
          const o = { blob: b, w: c.width, h: c.height };
          c.width = c.height = 1;
          return o;
        };
      if (kind == 'one') {
        const l = (
            small() || closed() ? [leaves[small() ? at : at + 1]] : [leaves[at], leaves[at + 1]]
          ).filter((L) => L && !L.gap),
          w = l.length > 1 ? 1200 : W,
          c = document.createElement('canvas');
        c.width = w * l.length;
        c.height = w * 1.25;
        for (const [i, L] of l.entries()) {
          const p = await sheet(L, w, l.length > 1 && !i);
          c.getContext('2d').drawImage(p, i * w, 0);
          p.width = p.height = 1;
        }
        if (done()) return;
        const st = l.find((L) => L.s);
        files = [
          new File([await Press.jpeg(c, 0.9)], `${name} ${st ? STATES[st.s].n : 'album'}.jpg`, {
            type: 'image/jpeg',
          }),
        ];
        c.width = c.height = 1;
        what = 'Your picture is ready.';
      } else if (kind == 'card' || kind == 'stamp') {
        const w = kind == 'card' ? 'postcard' : 'stamp',
          l = kept();
        files = [];
        for (const [i, [k]] of l.entries()) {
          $('takeText').textContent = `Making ${w} ${i + 1} of ${l.length}`;
          $('takeBar').value = i / l.length;
          const b = await fresh1(kind, k);
          if (done()) return;
          files.push(
            new File([b], `${name} ${STATES[k].n} ${w}.${kind == 'card' ? 'jpg' : 'png'}`, { type: b.type }),
          );
          await new Promise((r) => setTimeout(r));
        }
        what = `${files.length} ${w}s are ready.`;
        if (!canSend(files)) files = [await zipped(files, `${name} ${w}s`)];
      } else {
        const l = sheets(),
          out = [];
        for (const [i, L] of l.entries()) {
          $('takeText').textContent = `Making page ${i + 1} of ${l.length}`;
          $('takeBar').value = i / l.length;
          out.push(await shot(L));
          if (done()) return;
          await new Promise((r) => setTimeout(r));
        }
        if (kind == 'pdf')
          ((files = [
            new File([await Press.pdf(out, `${S.name} album`)], `${name} album ${today()}.pdf`, {
              type: 'application/pdf',
            }),
          ]),
            (what = `Your album is ready: ${out.length} pages, ${Math.max(1, Math.round(files[0].size / 1e6))} MB.`));
        else {
          files = out.map(
            (o, i) =>
              new File([o.blob], `${name} page ${String(i + 1).padStart(2, '0')}.jpg`, {
                type: 'image/jpeg',
              }),
          );
          what = `${files.length} pictures are ready.`;
          if (!canSend(files) && files.length > 1) files = [await zipped(files, `${name} album pages`)];
        }
      }
      if (done()) return;
      const send = canSend(files);
      $('takeWhat').textContent = what;
      $('takeHow').textContent = send
        ? apple && kind != 'pdf'
          ? `To keep ${files.length > 1 ? 'them' : 'it'} in Photos, choose “Save ${files.length > 1 ? files.length + ' Images' : 'Image'}”. Or pick Facebook, Messages or Mail.`
          : apple
            ? 'To print it, choose Print. To keep it, choose “Save to Files”.'
            : 'Pick where to send it.'
        : files[0].name.endsWith('.zip')
          ? 'It goes to your Downloads folder as one zip file. Open it to see the pictures.'
          : 'It goes to your Downloads folder.';
      const go = $('takeGo');
      go.textContent = send ? 'Save or send' : 'Save the file';
      go.onclick = async () => {
        go.disabled = true;
        try {
          if (send) await navigator.share({ files });
          else await saver(files[0].name, files[0]);
          $('takeBox').close();
          say(send ? 'All set.' : 'Saved.');
        } catch (e) {
          if (!e || (e.name != 'AbortError' && e.code != 'declined'))
            $('takeHow').textContent = 'That didn’t work here. Try one picture instead, or use a computer.';
        } finally {
          go.disabled = false;
        }
      };
      takeView('takeDone');
      go.focus();
    } catch (e) {
      if (run != making) return;
      $('takeBox').close();
      say('That couldn’t be made here. Try again, or use a computer.');
    }
  }
  $('takePdf').onclick = () => make('pdf');
  $('takeOne').onclick = () => make('one');
  $('takeAll').onclick = () => make('all');
  // The picture: their map as a park entrance sign, 1500 x 1200
  const img = (s) =>
    new Promise((r) => {
      const i = new Image();
      i.onload = () => r(i);
      i.onerror = () => r(null);
      i.src = s;
    });
  let blob,
    url = '',
    pics = null,
    shot = 0;
  const P = { what: 'map', which: '', paper: '', style: '', tint: '', clear: false, words: true };
  // A postcard or stamp drawn afresh for saving, larger than the ones on the page
  const kept = () => sorted().filter(([k, v]) => v.pics.length),
    fresh1 = async (kind, k) => {
      const v = S.states[k],
        l = kind == 'card' ? v.pics.slice(0, 5) : [onStamp(first(v))];
      return Art.draw(
        kind,
        k,
        (await Promise.all(l.map((p) => Store.raw(p, true)))).filter(Boolean),
        year(v.when),
        kind == 'card' ? 2 : 3,
      );
    };
  // All of them laid out on one sheet of album paper
  async function spread(kind) {
    const l = kept(),
      n = l.length,
      a = kind == 'card' ? 960 / 612 : 320 / 384,
      ims = await Promise.all(l.map(([k]) => art(kind, k).then((u) => u && img(u)))),
      W = 2000,
      pad = 90,
      gap = kind == 'card' ? 0.07 : 0.16;
    let cols = 1,
      best = 9;
    for (let c = 1; c <= n; c++) {
      const o = Math.abs(Math.log((c * a) / Math.ceil(n / c)));
      if (o < best) {
        best = o;
        cols = c;
      }
    }
    const cell = (W - 2 * pad) / (cols + (cols - 1) * gap),
      w = Math.min(cell, kind == 'card' ? 1100 : 520),
      h = w / a,
      step = w * (1 + gap),
      down = h + w * gap * (kind == 'card' ? 1.15 : 1),
      rows = Math.ceil(n / cols),
      top = P.words ? 330 : pad,
      H = Math.round(top + rows * down - (down - h) + pad),
      c = document.createElement('canvas'),
      g = c.getContext('2d');
    c.width = W;
    c.height = H;
    const [, paper] = PAPERS[P.paper],
      light = Look.lum(paper) > 0.2,
      ink = P.clear ? '#23241f' : light ? '#2f2317' : '#f3eee0';
    if (!P.clear) {
      g.fillStyle = paper;
      g.fillRect(0, 0, W, H);
      const tx = await img('tex/page.webp');
      if (tx) {
        g.globalCompositeOperation = 'soft-light';
        g.drawImage(tx, 0, 0, W, H);
        g.globalCompositeOperation = 'source-over';
      }
    }
    if (P.words) {
      const say = `${n} ${kind == 'card' ? (n == 1 ? 'postcard' : 'postcards') : n == 1 ? 'stamp' : 'stamps'}${span() ? ', ' + span() : ''}`;
      try {
        await document.fonts.load('150px Grace', S.name + say);
      } catch {}
      g.textAlign = 'center';
      g.lineJoin = 'round';
      let z = 170;
      do g.font = `${z}px Grace`;
      while (g.measureText(S.name).width > W - 2 * pad && (z -= 6) > 60);
      for (const [s, y, f] of [
        [S.name, 170, z],
        [say, 268, 72],
      ]) {
        g.font = `${f}px Grace`;
        if (P.clear) {
          g.strokeStyle = '#fff';
          g.lineWidth = 16;
          g.strokeText(s, W / 2, y);
        }
        g.fillStyle = ink;
        g.fillText(s, W / 2, y);
      }
    }
    ims.forEach((im, i) => {
      if (!im) return;
      const r = (i / cols) | 0,
        inRow = r == rows - 1 ? n - r * cols : cols,
        x = W / 2 + ((i % cols) - (inRow - 1) / 2) * step,
        y = top + r * down + h / 2;
      g.save();
      g.translate(x, y);
      g.rotate((rnd(l[i][0] + kind, kind == 'card' ? 1.6 : 3.4) * Math.PI) / 180);
      g.shadowColor = '#0008';
      g.shadowBlur = w * 0.03;
      g.shadowOffsetY = w * 0.012;
      g.drawImage(im, -w / 2, -h / 2, w, h);
      g.restore();
    });
    return c;
  }
  function sayWhich() {
    const map = P.what == 'map',
      all = !map && !P.which,
      sees = map ? P.style != 'sign' : all,
      l = kept(),
      w = P.what == 'card' ? 'postcard' : 'stamp';
    if (!map && $('which').dataset.of != P.what + l.map(([k]) => artId(P.what, k)).join()) {
      $('which').dataset.of = P.what + l.map(([k]) => artId(P.what, k)).join();
      $('which').style.setProperty('--a', P.what == 'card' ? '960/612' : '320/384');
      $('which').innerHTML =
        (l.length > 1 ? `<button class="every" data-one="">All together</button>` : '') +
        l
          .map(
            ([k]) => `<button data-one="${k}" aria-label="${esc(STATES[k].n)}">${artImg(P.what, k)}</button>`,
          )
          .join('');
      hydrate($('which'));
      $('which').scrollTo(0, 0);
      if (l.length == 1) P.which = l[0][0];
    }
    for (const b of $('which').children) b.setAttribute('aria-pressed', b.dataset.one == P.which);
    for (const b of $('sharePaper').children) b.setAttribute('aria-pressed', b.dataset.p == P.paper);
    $('whichOpt').hidden = map;
    $('styleOpt').hidden = $('colorOpt').hidden = !map;
    $('paperOpt').hidden = map || !all || P.clear;
    $('backOpt').hidden = $('wordsOpt').hidden = !sees;
    $('clearTip').hidden = !P.clear || !sees;
    $('frame').classList.toggle('see', P.clear && sees);
    $('frame').classList.toggle('solo', !map && !(P.clear && sees));
    $('saveEach').hidden = map || l.length < 2 || !saver;
    $('saveEach').textContent = `Save all ${l.length} ${w}s one by one`;
  }
  $('which').onclick = (e) => {
    const b = e.target.closest('[data-one]');
    if (b) {
      P.which = b.dataset.one;
      shoot();
    }
  };
  $('sharePaper').onclick = (e) => {
    const b = e.target.closest('[data-p]');
    if (b) {
      P.paper = b.dataset.p;
      shoot();
    }
  };
  async function shoot() {
    const n = ++shot,
      o = $('out');
    sayWhich();
    $('save').disabled = true;
    const map = P.what == 'map';
    let b;
    if (!map && P.which) b = await fresh1(P.what, P.which);
    else {
      let c,
        png = P.clear && (!map || P.style != 'sign');
      if (map) {
        pics =
          pics ||
          Promise.all(
            sorted().map(async ([k, v]) => {
              const u = Store.small(onMap(first(v)));
              return [k, u ? await img(u) : null];
            }),
          );
        const states = await pics;
        if (n != shot) return;
        c = await Look.picture({
          name: S.name,
          tally: tally(),
          states,
          tint: Look.tint(P.tint),
          style: P.style,
          clear: P.clear,
          words: P.words,
        });
      } else c = await spread(P.what);
      if (n != shot) return;
      b = await new Promise((r) => c.toBlob(r, png ? 'image/png' : 'image/jpeg', 0.93));
      c.width = 1;
    }
    if (n != shot) return;
    blob = b;
    if (url) URL.revokeObjectURL(url);
    url = URL.createObjectURL(b);
    o.src = url;
    $('save').disabled = false;
  }
  async function sharing(b, what) {
    const t = b.textContent;
    b.textContent = 'Making it';
    pics = null;
    P.what = what;
    P.which = '';
    P.style = S.look == 'glass' ? 'glass' : 'sign';
    P.tint = S.tint || '';
    P.clear = false;
    P.paper = S.paper || 'black';
    for (const x of document.querySelector('[data-seg=what]').children)
      x.hidden = x.dataset.v != 'map' && !kept().length;
    for (const [w, v] of [
      ['what', what],
      ['style', P.style],
      ['back', ''],
    ])
      for (const x of document.querySelector(`[data-seg=${w}]`).children)
        x.setAttribute('aria-pressed', x.dataset.v == v);
    $('sharePaper').innerHTML = Object.entries(PAPERS)
      .map(([k, [n, c]]) => `<button data-p="${k}" style="--c:${c}" title="${n}" aria-label="${n}"></button>`)
      .join('');
    $('tintOpt').innerHTML = swatches('tint', Look.MAPS, P.tint, 'Picture color');
    $('words').checked = P.words;
    await shoot();
    b.textContent = t;
    $('share').showModal();
  }
  $('pic').onclick = () => sharing($('pic'), 'map');
  $('saveKeeps').onclick = () => sharing($('saveKeeps'), 'card');
  $('saveEach').onclick = () => {
    const w = P.what;
    $('share').close();
    takeView('takeWait');
    $('takeBox').showModal();
    make(w);
  };
  $('words').onchange = (e) => {
    P.words = e.target.checked;
    shoot();
  };
  $('shutPic').onclick = () => $('share').close();
  $('save').onclick = async () => {
    try {
      await saver(
        `${stem()} ${P.what == 'map' ? 'map' : (P.which ? STATES[P.which].n + ' ' : '') + (P.what == 'card' ? 'postcard' : 'stamp') + (P.which ? '' : 's')}.${blob.type == 'image/png' ? 'png' : 'jpg'}`,
        blob,
      );
      $('save').textContent = 'Saved';
    } catch {
      $('hint').hidden = false;
    }
    setTimeout(() => ($('save').textContent = 'Save the picture'), 2500);
  };
  const backs = (v) => {
    for (const b of document.querySelectorAll('[data-backup]')) b.hidden = !v;
  };
  backs(false);
  const canSave = (f) => {
    saver = f;
    $('save').hidden = false;
    $('hint').hidden = true;
    backs(true);
  };
  canSave(async (n, b) => {
    const f = new File([b], n, { type: b.type });
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [f] }))
      return navigator.share({ files: [f] }).catch((e) => {
        throw e.name == 'AbortError' ? { code: 'declined' } : e;
      });
    const l = document.createElement('a');
    l.href = URL.createObjectURL(b);
    l.download = n;
    l.click();
    setTimeout(() => URL.revokeObjectURL(l.href), 60000);
  });

  // Backup: every photo, sticker and note in one file, with steps for the device they're on
  const canShare = () => {
    try {
      return (
        matchMedia('(pointer:coarse)').matches &&
        !!navigator.canShare &&
        navigator.canShare({ files: [new File(['x'], 'a.zip', { type: 'application/zip' })] })
      );
    } catch {
      return false;
    }
  };
  const backupName = () => {
    const d = new Date();
    return `${mine.name.replace(/[^\p{L}\p{N} ._-]/gu, '').trim() || 'Our travels'} album backup ${MON[d.getMonth()].slice(0, 3)} ${d.getDate()} ${d.getFullYear()}.zip`;
  };
  const backupSteps = () =>
    canShare()
      ? apple
        ? [
            'Tap “Save the file”, then “Save to Files”.',
            'Choose iCloud Drive and tap Save. That way there’s a copy off your phone.',
          ]
        : ['Tap “Save the file”, then choose Drive.', 'Tap Save. That way there’s a copy off your phone.']
      : matchMedia('(pointer:coarse)').matches
        ? [
            'Tap “Save the file”. It goes to Downloads, in your phone’s Files app.',
            'Share it from there to Google Drive, or email it to yourself. That way there’s a copy off your phone.',
          ]
        : [
            'Click “Save the file”. It goes to your Downloads folder.',
            'Copy it to a USB stick or a cloud folder. That way there’s a copy off this computer.',
          ];
  let packing = 0;
  async function backup() {
    if (busy || !mine) return;
    const run = ++packing,
      n = backupName(),
      go = $('bkGo');
    $('bkName').textContent = n;
    $('bkSteps').innerHTML = [
      ...backupSteps(),
      'Keep the name it comes with. You don’t need to open the file.',
    ]
      .map((s) => `<li>${s}</li>`)
      .join('');
    go.disabled = true;
    go.textContent = 'Getting it ready';
    $('bkSize').textContent = '';
    $('bk').showModal();
    try {
      const names = {},
        list = [];
      for (const [k, v] of Object.entries(mine.states))
        v.pics.forEach((p, i) => list.push([p.id, `${STATES[k].n} ${i + 1}.jpg`]));
      mine.loose.forEach((p, i) => list.push([p.id, `No state yet ${i + 1}.jpg`]));
      const z = await Store.zip(
        (async function* () {
          let i = 0;
          for (const [id, n] of list) {
            if (run != packing) throw { stop: true };
            if (++i % 5 == 1) go.textContent = `Getting it ready, ${i} of ${list.length}`;
            const r = await Store.get(id);
            if (r) {
              names[id] = n;
              yield ['photos/' + n, r.b];
            }
          }
          yield [
            'trip.json',
            new TextEncoder().encode(JSON.stringify({ kind: 'rv-map', v: 1, files: names, map: mine }))
              .buffer,
          ];
        })(),
      );
      if (run != packing) return;
      const mb = z.size / 1e6;
      $('bkSize').textContent = ` (${mb < 1 ? 'under 1' : Math.round(mb)} MB)`;
      go.disabled = false;
      go.textContent = 'Save the file';
      go.onclick = async () => {
        go.disabled = true;
        try {
          await saver(n, z);
          mine.fresh = 0;
          await keep();
          draw();
          $('bk').close();
          say('Backup saved. Save a new one after your next trip.');
        } catch (e) {
          go.disabled = false;
          $('bkSize').textContent =
            e && e.code == 'declined' ? ' (not saved yet)' : ' (that didn’t work, try again)';
        }
      };
    } catch (e) {
      if (e && e.stop) return;
      $('bk').close();
      say('The backup couldn’t be made here. Try again, or use a computer.');
    }
  }
  $('bkNo').onclick = () => $('bk').close();
  $('bk').addEventListener('close', () => packing++);
  for (const b of document.querySelectorAll('[data-backup]')) b.onclick = backup;
  const str = (v, n) => (typeof v == 'string' ? v.slice(0, n) : ''),
    num = (v, a, b, d) => (Number.isFinite(+v) ? clamp(+v, a, b) : d);
  const part = (c) =>
      Array.isArray(c) &&
      c.length == 4 &&
      c.every((v) => typeof v == 'number' && v >= 0 && v <= 1) &&
      c[2] >= 0.02 &&
      c[3] >= 0.02 &&
      c[0] + c[2] < 1.001 &&
      c[1] + c[3] < 1.001
        ? c
        : null,
    jpegUrl = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/;
  async function restore(file) {
    if (busy) return;
    busy = true;
    try {
      const get = await Store.unzip(file),
        j = JSON.parse(await (await get('trip.json')).text());
      if (j.kind != 'rv-map' || !j.map) throw 0;
      const m = j.map,
        n = {
          name: str(m.name, 28) || 'Our travels',
          tint: Look.hex(m.tint),
          skin: Look.hex(m.skin),
          look: m.look == 'glass' ? 'glass' : '',
          photo: jpegUrl.test(m.photo) ? m.photo : '',
          paper: PAPERS[m.paper] ? m.paper : 'black',
          states: {},
          loose: [],
          deco: {},
          lay: {},
          mix: {},
          fade: m.fade !== false,
          fresh: 0,
        },
        was = {};
      if (n.photo && m.rig && jpegUrl.test(m.rig.src) && part(m.rig.c))
        n.rig = { src: m.rig.src, c: m.rig.c, o: num(m.rig.o, 0, 7, 0) | 0 };
      const all =
        Object.values(m.states || {}).reduce((s, v) => s + (v.pics || []).length, 0) + (m.loose || []).length;
      let c = 0;
      const bring = async (p) => {
        say(`Opening photo ${++c} of ${all}`);
        const f = j.files && j.files[p.id],
          b = f && (await get('photos/' + f));
        if (!b) return null;
        const q = new Blob([b], { type: 'image/jpeg' });
        const w = await Store.put(q, await q.arrayBuffer());
        was[p.id] = w.id;
        const keepC = part(p.c),
          keepM = part(p.m);
        const o = [1, 2, 3, 4, 5, 6, 7].includes(p.o) ? p.o : 0;
        if (o) {
          w.o = o;
          if (o % 2) w.a = +(1 / w.a).toFixed(4);
        }
        if (keepC) {
          w.a = +((w.a * keepC[2]) / keepC[3]).toFixed(4);
          w.c = keepC;
        }
        if (keepM) w.m = keepM;
        return w;
      };
      for (const k in STATES) {
        const v = (m.states || {})[k];
        if (!v) continue;
        const pics = [];
        for (const p of v.pics || []) {
          const q = await bring(p);
          if (q) pics.push(q);
        }
        n.states[k] = { when: str(v.when, 30), what: str(v.what, 110), t: num(v.t, 0, 1e9, 0), pics };
        if (was[v.top]) n.states[k].top = was[v.top];
      }
      for (const p of m.loose || []) {
        const q = await bring(p);
        if (q) n.loose.push(/^\d{4}-\d\d-\d\d$/.test(p.d) ? { ...q, d: p.d } : q);
      }
      for (const [k, l] of Object.entries(m.deco || {}))
        if (/^(title|stamps|back|[A-Z]{2}:\d{1,3})$/.test(k) && Array.isArray(l))
          n.deco[k] = l
            .slice(0, 40)
            .filter(
              (d) =>
                d &&
                (Object.hasOwn(STICKERS, d.s) ||
                  /^tape[0-2]$/.test(d.s) ||
                  (typeof d.s == 'string' &&
                    d.s.startsWith('pencil:') &&
                    Object.hasOwn(DOODLES, d.s.slice(7))) ||
                  /^shape:[A-Z]{2}$/.test(d.s)),
            )
            .map((d) => ({
              s: d.s,
              x: num(d.x, 2, 98, 50),
              y: num(d.y, 2, 123, 60),
              r: num(d.r, -360, 360, 0),
              z: num(d.z, 8, 60, 18),
            }));
      for (const [k, l] of Object.entries(m.lay || {}))
        if (/^[A-Z]{2}:\d{1,3}$/.test(k) && l)
          for (const [p, d] of Object.entries(l))
            if (was[p] && d)
              (n.lay[k] = n.lay[k] || {})[was[p]] = {
                x: num(d.x, 2, 98, 50),
                y: num(d.y, 2, 123, 60),
                r: num(d.r, -360, 360, 0),
                z: num(d.z, 0.35, 2.4, 1),
              };
      for (const [k, x] of Object.entries(m.mix || {}))
        if (/^[A-Z]{2}:\d{1,3}$/.test(k)) n.mix[k] = num(x, 0, 1e6, 0) | 0;
      const old = mine;
      mine = n;
      S = n;
      at = 0;
      cur = null;
      mode = '';
      await Store.saveMap(mine);
      if (old)
        for (const p of [...Object.values(old.states).flatMap((v) => v.pics), ...old.loose]) Store.drop(p.id);
      await refresh();
      scrollTo({ top: 0 });
      say(`${n.name} is back, with ${many(total(), 'photo')}.`);
    } catch (e) {
      say(
        e && e.full
          ? 'This device is out of space, so the backup didn’t fit.'
          : 'That file isn’t a backup from this page.',
      );
    } finally {
      busy = false;
    }
  }
  $('restore').onchange = (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    if (mine && Object.keys(mine.states).length)
      say('This replaces the map on this device.', () => restore(f), 'Replace it');
    else restore(f);
  };

  // Open what they made last time, converting maps saved by the first versions of this page
  async function start() {
    const m = await Store.loadMap(),
      calm = Motion.calm();
    if (!m || !m.states) {
      intro = !calm;
      draw();
      side();
      book();
      if (calm) return;
      document.documentElement.classList.add('arrive');
      const l = sorted(),
        t0 = performance.now();
      let shown = -1;
      const n = l.length,
        count = (t) => {
          if (own()) return;
          const c = Math.min(n, Math.floor((t - t0 - 250) / 42));
          if (c != shown && c >= 0) {
            shown = c;
            $('count').textContent = `Sample map: ${c} of 50 states, ${span()}`;
          }
          if (c < n) requestAnimationFrame(count);
          else $('count').textContent = 'Sample map: ' + tally();
        };
      requestAnimationFrame(count);
      setTimeout(() => {
        intro = false;
        document.documentElement.classList.remove('arrive');
      }, 2600);
      let touched = false;
      lane.addEventListener('pointerdown', () => (touched = true), { once: true });
      once(drive, 0.5, () =>
        setTimeout(() => {
          if (!touched && lane.scrollLeft < 4) driveTo(1);
        }, 1200),
      );
      return;
    }
    draw();
    side();
    book();
    for (const v of Object.values(m.states)) {
      if (!v.pics) {
        v.pics = [];
        if (v.photo)
          try {
            const [h, b] = v.photo.split(','),
              u = Uint8Array.from(atob(b), (c) => c.charCodeAt(0));
            v.pics.push(await Store.put(new Blob([u], { type: h.slice(5, h.indexOf(';')) })));
          } catch {}
      }
      delete v.photo;
      delete v.a;
      delete v.c;
    }
    m.deco = m.deco || {};
    m.lay = m.lay || {};
    m.mix = m.mix || {};
    m.loose = m.loose || [];
    m.paper = PAPERS[m.paper] ? m.paper : 'black';
    m.fresh = m.fresh || 0;
    // If the page was closed while a photo was still being stored, let go of its empty place
    const have = await Store.ids();
    if (have) {
      const h = new Set(have),
        is = (p) => h.has(p.id);
      for (const v of Object.values(m.states)) v.pics = v.pics.filter(is);
      m.loose = m.loose.filter(is);
    }
    const cutOff = m.left;
    delete m.left;
    mine = m;
    S = m;
    keep();
    await refresh();
    if (cutOff) say('Some photos didn’t finish adding last time. Please add those again.');
  }
  /* Once per visit: the sample map fills in the order it was driven, and the car pulls up to the first stop */
  for (const h of document.querySelectorAll('[data-cut]')) {
    h.setAttribute('aria-label', h.textContent);
    h.classList.add('cut');
    h.innerHTML = letters(h.textContent.split(' '), h.textContent);
  }
  const once = (el, part, f) => {
    const o = new IntersectionObserver(
      (l) => {
        if (l.some((e) => e.isIntersecting)) {
          o.disconnect();
          f();
        }
      },
      { threshold: part },
    );
    o.observe(el);
  };
  if (!Motion.calm()) {
    for (const h of document.querySelectorAll('[data-cut]')) {
      h.classList.add('wait');
      once(h, 0.6, () => {
        h.classList.remove('wait');
        h.classList.add('paste');
      });
    }
  }
  {
    const b = $('less');
    const show = () => {
      const on = Motion.still;
      b.setAttribute('aria-pressed', !!on);
      b.textContent = on ? 'Turn movement back on' : 'Less movement';
      document.documentElement.classList.toggle('calm', !!on);
      if (on) {
        rolled = 0;
        $('car').style.translate = '';
      }
      follow();
    };
    b.onclick = () => {
      Motion.still = !Motion.still;
      try {
        localStorage.setItem('still', Motion.still ? '1' : '');
      } catch {}
      show();
    };
    show();
  }
  $('fire').onclick = () => {
    const out = $('fire').dataset.out == '1';
    $('fire').dataset.out = out ? '' : '1';
    $('fire').textContent = out ? 'Put out the fire' : 'Light the fire';
    for (const x of $('camp').querySelectorAll('img,source')) {
      const a = x.tagName == 'IMG' ? 'src' : 'srcset';
      x.setAttribute(a, x.getAttribute(a).split('#')[0] + (out ? '' : '#out'));
    }
  };
  start();
}
