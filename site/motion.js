// How things move here. Everything a finger can drag answers to the same few rules:
// it follows the finger, it can be caught mid-way, and it lands with a spring that knows how fast it was going.
const Motion = (() => {
  let still = false;
  try {
    still = localStorage.getItem('still') == '1';
  } catch {}
  const calm = () => API.still || matchMedia('(prefers-reduced-motion:reduce)').matches,
    clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // A spring you can stop. x and v are in the caller's own units, v per second. quick = roughly how long it takes, in seconds
  function spring({ x, v = 0, to, quick = 0.42, soft = 1, rest = 0.001, step, done }) {
    const w = (2 * Math.PI) / quick,
      c = 2 * soft * w,
      k = w * w;
    let last = performance.now(),
      id = 0,
      live = true;
    const tick = (t) => {
      if (!live) return;
      let dt = Math.min(0.034, Math.max(0, (t - last) / 1000));
      last = t;
      for (let n = 4, h = dt / 4; n--;) {
        v += (-k * (x - to) - c * v) * h;
        x += v * h;
      }
      if (Math.abs(x - to) < rest && Math.abs(v) < rest * 30) {
        live = false;
        step(to);
        if (done) done();
        return;
      }
      step(x);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return {
      stop() {
        live = false;
        cancelAnimationFrame(id);
        return { x, v };
      },
    };
  }
  // From rest to rest: starts gently, lands softer still. Can be stopped half way like the spring
  const soft = (p) => 1 - (1 - p * p * (3 - 2 * p)) ** 1.45;
  // The same two motions worked out beforehand, as a list of places evenly spaced in time and how long it all takes
  const eased = (x, to, ms) => [Array.from({ length: 49 }, (_, i) => x + (to - x) * soft(i / 48)), ms];
  function sprung({ x, v = 0, to, quick = 0.42, rest = 0.0015 }) {
    const w = (2 * Math.PI) / quick,
      c = 2 * w,
      k = w * w,
      l = [x],
      h = 1 / 480;
    for (let n = 0; n < 240 && !(Math.abs(x - to) < rest && Math.abs(v) < rest * 30); n++) {
      for (let q = 8; q--;) {
        v += (-k * (x - to) - c * v) * h;
        x += v * h;
      }
      l.push(x);
    }
    l.push(to);
    return [l, ((l.length - 1) * 1000) / 60];
  }
  // Speed of the last tenth of a second, in px per second
  const pace = () => {
    const l = [];
    return {
      add(x, t) {
        l.push([x, t]);
        while (l.length > 2 && t - l[0][1] > 90) l.shift();
      },
      get(t) {
        const a = l[0],
          b = l.at(-1);
        return !a || b[1] - a[1] < 8 || t - b[1] > 70 ? 0 : ((b[0] - a[0]) / (b[1] - a[1])) * 1000;
      },
    };
  };
  // Pulling past an end gets harder the further you go
  const rubber = (d, size) => Math.sign(d) * (1 - 1 / ((Math.abs(d) * 0.55) / size + 1)) * size;
  /* Watches one element for a drag along one axis. It waits until the direction is clear, so the page can still scroll.
   can(dir,e) says whether a drag may start; start, move, end get the distance and the speed. */
  function drag(el, { axis = 'x', slop = 8, can = () => true, start, move, end }) {
    let g = null;
    const at = (e) => (axis == 'x' ? [e.clientX, e.clientY] : [e.clientY, e.clientX]);
    el.addEventListener('pointerdown', (e) => {
      if (g || !e.isPrimary || e.button) return;
      // The screen's own edges belong to the phone's swipe back
      if (axis == 'x' && e.pointerType == 'touch' && (e.clientX < 20 || e.clientX > innerWidth - 20)) return;
      const [m, c] = at(e);
      g = { id: e.pointerId, m, c, on: false, p: pace(), e };
      g.p.add(m, e.timeStamp);
    });
    el.addEventListener('pointermove', (e) => {
      if (!g || e.pointerId != g.id) return;
      const [m, c] = at(e),
        d = m - g.m;
      g.p.add(m, e.timeStamp);
      if (!g.on) {
        if (Math.abs(c - g.c) > slop && Math.abs(c - g.c) > Math.abs(d)) {
          g = null;
          return;
        }
        if (Math.abs(d) < slop || Math.abs(d) < Math.abs(c - g.c) * 1.2) return;
        if (!can(Math.sign(d), g.e)) {
          g = null;
          return;
        }
        g.on = true;
        g.m += Math.sign(d) * slop;
        try {
          el.setPointerCapture(g.id);
        } catch {}
        start(Math.sign(d), g.e);
      }
      if (g) move(m - g.m, e);
    });
    // Safari would otherwise take the finger back for scrolling half way through
    el.addEventListener(
      'touchmove',
      (e) => {
        if (g && g.on && e.cancelable) e.preventDefault();
      },
      { passive: false },
    );
    const stop = (e) => {
      if (!g || e.pointerId != g.id) return;
      const o = g;
      g = null;
      if (!o.on) return;
      drag.last = performance.now();
      end(at(e)[0] - o.m, e.type == 'pointercancel' ? 0 : o.p.get(e.timeStamp), e.type == 'pointercancel');
    };
    el.addEventListener('pointerup', stop);
    el.addEventListener('pointercancel', stop);
    // The tap that ends a drag isn't a tap
    el.addEventListener(
      'click',
      (e) => {
        if (performance.now() - (drag.last || -1e3) < 120) {
          e.preventDefault();
          e.stopPropagation();
        }
      },
      true,
    );
  }

  /* The cover is not paper: one stiff board with a front, an inside, and edges you can see as it swings over.
   It lies on the pages at the start and under them at the end, so it is moved down by its own thickness on the way */
  function board(front, inside, far, fade) {
    const el = document.createElement('div');
    el.id = 'leaf';
    el.innerHTML = `<div class="board3"><div class="bf">${front}<b></b></div><div class="bi">${inside}<b></b></div><i class="fore"></i><i class="head"></i><i class="foot3"></i></div>`;
    const [box] = el.children,
      T = fade ? 12 : 15,
      dark = (n) => (t) => ({
        opacity: (Math.sin(Math.min(1, (t * far) / 180) * Math.PI) ** 2 * n).toFixed(3),
      });
    return {
      el,
      parts: [
        [
          box,
          (t) => ({
            transform: `translateZ(${((-T * t * far) / 180).toFixed(2)}px) rotateY(${(-far * t).toFixed(3)}deg)`,
          }),
        ],
        [box.children[0].lastChild, dark(0.55)],
        [box.children[1].lastChild, dark(0.5)],
        ...(fade
          ? [...box.children].map((x) => [
              x,
              (t) => ({ opacity: clamp((118 - far * t) / 24, 0, 1).toFixed(3) }),
            ])
          : []),
      ],
    };
  }
  const API = { still, calm, clamp, spring, pace, rubber, drag, board, eased, sprung };
  return API;
})();
