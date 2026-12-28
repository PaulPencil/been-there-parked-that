// The road under the map: every stop of the trip, in order, on a billboard. Swiping it is driving.
const Road = (() => {
  const LAND = {};
  for (const [t, l] of Object.entries({
    desert: 'AZ NM NV UT TX',
    peaks: 'CO WY MT ID AK',
    woods: 'WA OR ME VT NH MN WI MI NY PA AR TN KY VA WV AL MS GA',
    shore: 'CA NC SC MA RI CT NJ DE MD',
    palms: 'FL HI LA',
    plains: 'KS NE IA ND SD OK IL IN OH MO',
  }))
    for (const k of l.split(' ')) LAND[k] = t;
  const G = 200,
    W = 300; // the ground line, and how wide one stop is drawn
  const roll = (s) => {
    let h = 2166136261;
    for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return () => {
      h = Math.imul(h ^ (h >>> 15), 2246822507);
      h = Math.imul(h ^ (h >>> 13), 3266489909);
      h ^= h >>> 16;
      return (h >>> 0) / 4294967296;
    };
  };
  const f = (n) => +n.toFixed(1),
    P = (c, d, x = '') => `<path class="${c}" d="${d}"${x}/>`;
  const pine = (x, s, c) =>
    P(
      c,
      `M${f(x)} ${G}v${f(-8 * s)}h${f(-10 * s)}l${f(7 * s)} ${f(-12 * s)}h${f(-4 * s)}l${f(6 * s)} ${f(-11 * s)}h${f(-3 * s)}l${f(7 * s)} ${f(-13 * s)}l${f(7 * s)} ${f(13 * s)}h${f(-3 * s)}l${f(6 * s)} ${f(11 * s)}h${f(-4 * s)}l${f(7 * s)} ${f(12 * s)}h${f(-10 * s)}v${f(8 * s)}z`,
    );
  const cactus = (x, s) =>
    P(
      'ca',
      `M${f(x)} ${G - 1}v${f(-40 * s)}M${f(x)} ${f(G - 16 * s)}h${f(-12 * s)}v${f(-12 * s)}M${f(x)} ${f(G - 11 * s)}h${f(12 * s)}v${f(-16 * s)}`,
      ` stroke-width="${f(7 * s)}"`,
    );
  const mesa = (x, w, h, c) =>
    P(
      c,
      `M${f(x)} ${G}l${f(w * 0.13)} ${f(-h * 0.45)}h${f(w * 0.07)}l${f(w * 0.04)} ${f(-h * 0.55)}h${f(w * 0.5)}l${f(w * 0.05)} ${f(h * 0.55)}h${f(w * 0.08)}l${f(w * 0.13)} ${f(h * 0.45)}z`,
    );
  const peak = (x, w, h, c) =>
    P(c, `M${f(x)} ${G}l${f(w / 2)} ${f(-h)}l${f(w / 2)} ${f(h)}z`) +
    P(
      'sn',
      `M${f(x + w / 2)} ${f(G - h)}l${f(w * 0.12)} ${f(h * 0.24)}l${f(-w * 0.05)} ${f(-h * 0.05)}l${f(-w * 0.06)} ${f(h * 0.09)}l${f(-w * 0.06)} ${f(-h * 0.08)}l${f(-w * 0.07)} ${f(h * 0.04)}z`,
    );
  const hill = (x, w, h, c) =>
    P(c, `M${f(x)} ${G}q${f(w * 0.25)} ${f(-h * 1.1)} ${f(w * 0.5)} ${f(-h)}t${f(w * 0.5)} ${f(h)}z`);
  const tree = (x, s, c) =>
    P('tk', `M${f(x - 2 * s)} ${G}h${f(4 * s)}v${f(-20 * s)}h${f(-4 * s)}z`) +
    `<circle class="${c}" cx="${f(x)}" cy="${f(G - 32 * s)}" r="${f(16 * s)}"/><circle class="${c}" cx="${f(x - 10 * s)}" cy="${f(G - 24 * s)}" r="${f(10 * s)}"/><circle class="${c}" cx="${f(x + 11 * s)}" cy="${f(G - 25 * s)}" r="${f(11 * s)}"/>`;
  const palm = (x, s) =>
    `<path class="pt" d="M${f(x)} ${G}q${f(5 * s)} ${f(-30 * s)} ${f(-2 * s)} ${f(-62 * s)}" stroke-width="${f(5 * s)}"/><path class="pl" stroke-width="${f(5 * s)}" d="${[
      [-24, 4],
      [-20, -10],
      [-4, -18],
      [14, -13],
      [22, 2],
    ]
      .map(
        ([a, b]) =>
          `M${f(x - 2 * s)} ${f(G - 62 * s)}q${f(a * 0.6 * s)} ${f((b - 10) * s * 0.7)} ${f(a * s)} ${f((b + 6) * s)}`,
      )
      .join('')}"/>`;
  const house = (x) =>
    P('ba', `M${x} ${G}v-26l8-10h22l8 10v26z`) +
    P('wh', `M${x + 12} ${G}v-17h14v17zM${x + 16} ${G - 30}h6v6h-6z`) +
    P('si', `M${x + 42} ${G}v-40a8 8 0 0 1 16 0v40z`);
  const wheat = (x, n) =>
    P(
      'wt',
      Array.from(
        { length: n },
        (_, i) => `M${x + i * 7} ${G}q2-8 ${i % 2 ? 3 : -1}-${13 + (i % 3) * 2}`,
      ).join(''),
    );
  const light = (x) =>
    `<g transform="translate(${x} ${G - 76})">${P('wh', 'M14 76l4-54h16l4 54z')}${P('ba', 'M17.300 36h17.500l1 13H16.200zM15.200 61h21.600l.9 15H14z')}${P('dk', 'M16 22h20v-4H16zM20 18h12V8H20zM18 8h16l-8-7z')}<circle class="lamp" cx="26" cy="13" r="4"/></g>`;
  const sea = () =>
    [0, 1]
      .map((i) =>
        P('se', `M-20 ${G - 9 - i * 11}` + 'q12-8 24 0t24 0'.repeat(8), ` opacity="${0.9 - i * 0.3}"`),
      )
      .join('');
  const cloud = (x, y, s) =>
    P(
      'cl',
      `M${f(x)} ${f(y)}h${f(70 * s)}a${f(11 * s)} ${f(11 * s)} 0 0 0 ${f(-4 * s)} ${f(-21 * s)}a${f(17 * s)} ${f(17 * s)} 0 0 0 ${f(-33 * s)} ${f(-5 * s)}a${f(14 * s)} ${f(14 * s)} 0 0 0 ${f(-29 * s)} ${f(8 * s)}a${f(9 * s)} ${f(9 * s)} 0 0 0 ${f(-4 * s)} ${f(18 * s)}z`,
    );
  // What stands beside the road at one stop, kept to the gaps between billboards
  const near = {
    desert: (r) => cactus(22 + r() * 14, 0.75 + r() * 0.35) + cactus(268 + r() * 18, 0.6 + r() * 0.4),
    peaks: (r) =>
      pine(14 + r() * 8, 0.9, 'p1') +
      pine(34, 0.65, 'p2') +
      pine(270 + r() * 8, 1, 'p2') +
      pine(290, 0.7, 'p1'),
    woods: (r) =>
      [6, 24, 44, 258, 276, 296]
        .map((x, i) =>
          i % 3 == 2 && r() > 0.5
            ? tree(x, 0.9, 'p2')
            : pine(x + r() * 6, 0.8 + r() * 0.6, 'p' + (1 + (i % 3))),
        )
        .join(''),
    shore: (r) => sea() + (r() > 0.4 ? light(248) : tree(276, 0.8, 'p2')),
    palms: (r) => sea() + palm(24, 0.95 + r() * 0.2) + palm(282, 0.8 + r() * 0.3),
    plains: (r) => wheat(2, 7) + (r() > 0.45 ? house(238) : tree(272, 0.9, 'p2') + wheat(246, 7)),
    start: () => pine(20, 1.1, 'p1') + pine(44, 0.8, 'p2') + tree(280, 0.9, 'p2'),
  };
  const far = {
    desert: (r) => mesa(10 + r() * 20, 190, 60 + r() * 22, 'f1') + mesa(180, 130, 42, 'f2'),
    peaks: (r) => peak(-20, 220, 92 + r() * 22, 'f3') + peak(130, 190, 70, 'f4'),
    woods: (r) => hill(-30, 240, 46 + r() * 16, 'f5') + hill(130, 220, 34, 'f6'),
    shore: (r) => hill(-20, 200, 16 + r() * 8, 'f6') + cloud(150, 70, 0.9),
    palms: (r) => cloud(20, 64 + r() * 20, 1) + cloud(170, 96, 0.7),
    plains: (r) => hill(-40, 380, 14 + r() * 8, 'f6') + cloud(90, 60 + r() * 20, 1),
    start: () => hill(-30, 240, 40, 'f5') + hill(140, 220, 28, 'f6'),
  };
  const svg = (t, k) => `<svg class="scene" viewBox="0 0 ${W} ${G}" aria-hidden="true">${t(roll(k))}</svg>`;
  const CAR =
    '<path fill="#e8b45a" d="M7 1.600h5.200v3.600H7z"/><path fill="#5d8a8f" d="M13.200 2.600h5v2.600h-5z"/><path class="paint" d="M1 14.500c0-1.600 1-2.600 2.600-2.800l2.600-5c.5-1 1.300-1.500 2.400-1.500h10.200c1 0 1.900.4 2.500 1.200l4 5 4 .9c1.300.3 2 1.200 2 2.500v4.200c0 .8-.5 1.300-1.300 1.300H2.300c-.8 0-1.300-.5-1.300-1.300z"/><path fill="#fff6e0" d="M8.200 7.100h4.300v4.400H5.900zM14.200 7.100h4.300c.5 0 .9.2 1.200.6l3 3.800h-8.500z"/><path fill="#ffe9a8" d="M29.200 13h2.200v2.600h-2.200z"/>';
  const wheel = (x) =>
    `<g class="wheel" style="transform-origin:${x}px 20.300px"><circle cx="${x}" cy="20.300" r="3.200" fill="#23221f"/><circle cx="${x}" cy="20.300" r="1.500" fill="#fff6e0"/><path stroke="#23221f" stroke-width=".7" d="M${x - 1.5} 20.300h3M${x} 18.800v3"/></g>`;
  const car = `<svg viewBox="-6 -1 40 25" aria-hidden="true"><path class="beam" d="M31 13.500L60 8v16L31 16z"/><g class="puffs"><circle cx="-1" cy="20" r="1.700"/><circle cx="-1" cy="20" r="1.700"/></g><g class="body">${CAR}</g>${wheel(8)}${wheel(24.3)}</svg>`;
  return {
    LAND,
    near: (k) => svg(near[LAND[k] || 'start'], k),
    far: (k) => svg(far[LAND[k] || 'start'], k + 'far'),
    car,
  };
})();
