// Everything here runs on the person's own device. Photos are never sent anywhere.
const Store = (() => {
  const T = new Map(),
    B = new Map(); // small and large picture addresses, by photo id
  let broken = false;
  const DB = new Promise((r) => {
    try {
      const q = indexedDB.open('rvmap', 2);
      q.onupgradeneeded = () => {
        for (const n of ['m', 'p']) if (!q.result.objectStoreNames.contains(n)) q.result.createObjectStore(n);
      };
      q.onsuccess = () => {
        q.result.onversionchange = () => q.result.close();
        r(q.result);
      };
      q.onerror = () => r(null);
    } catch {
      r(null);
    }
  });
  const tx = async (s, mode, f) => {
    const d = await DB;
    if (!d) throw new Error('no storage');
    return new Promise((ok, no) => {
      const t = d.transaction(s, mode),
        q = f(t.objectStore(s));
      t.oncomplete = () => ok(q.result);
      t.onerror = t.onabort = () => no(t.error || new Error('storage'));
    });
  };
  const mem = new Map(); // used only when the browser refuses to store
  const saveMap = (m) =>
    tx('m', 'readwrite', (s) => s.put(m, 'v1')).catch(() => {
      broken = true;
    });
  const loadMap = () => tx('m', 'readonly', (s) => s.get('v1')).catch(() => undefined);
  const get = async (id) => {
    await (coming.get(id) || Promise.resolve()).catch(() => {});
    return mem.get(id) || tx('p', 'readonly', (s) => s.get(id)).catch(() => undefined);
  };
  const jpg = (b) => URL.createObjectURL(new Blob([b], { type: 'image/jpeg' }));

  // c is the part of the picture to keep: left, top, width and height, each as a share of the whole.
  // o is how it was turned (0 to 3 quarter turns to the right), plus 4 if it was then flipped.
  const canvas = (im, max, c4, o = 0) => {
    const iw = im.naturalWidth || im.width,
      ih = im.naturalHeight || im.height,
      W = o % 2 ? ih : iw,
      H = o % 2 ? iw : ih,
      [cx, cy, cw, ch] = c4 || [0, 0, 1, 1],
      w = cw * W,
      h = ch * H,
      z = Math.min(1, max / Math.max(w, h)),
      c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w * z));
    c.height = Math.max(1, Math.round(h * z));
    const g = c.getContext('2d');
    g.imageSmoothingQuality = 'medium';
    g.fillStyle = '#fff';
    g.fillRect(0, 0, c.width, c.height);
    g.scale(c.width / w, c.height / h);
    g.translate(-cx * W, -cy * H);
    if (o > 3) {
      g.translate(W, 0);
      g.scale(-1, 1);
    }
    g.translate(W / 2, H / 2);
    g.rotate(((o % 4) * Math.PI) / 2);
    g.drawImage(im, -iw / 2, -ih / 2, iw, ih);
    return c;
  };
  // Shrinking and packing pictures is the slow part, so helpers do it beside the page where the browser allows it
  const HANDS = Math.max(2, Math.min(3, (navigator.hardwareConcurrency || 2) >> 1));
  let crew = null,
    job = 0;
  const jobs = new Map();
  const quit = () => {
    for (const w of crew || []) w.terminate();
    crew = [];
    const l = [...jobs.values()];
    jobs.clear();
    for (const f of l) f([0, null]);
  };
  function helpers() {
    if (crew) return crew;
    crew = [];
    if (window.ENC && typeof OffscreenCanvas != 'undefined' && window.createImageBitmap)
      try {
        for (let i = 0; i < HANDS; i++) {
          const w = new Worker(window.ENC);
          w.onmessage = (e) => {
            const f = jobs.get(e.data[0]);
            if (f) f(e.data);
          };
          w.onerror = quit;
          crew.push(w);
        }
      } catch {
        quit();
      }
    return crew;
  }
  // Asks a helper for one or two pictures. Each promise gives [id, picture, shape], or no picture if it can't
  function ask(msg, parts, move = []) {
    const w = helpers()[job % Math.max(1, crew.length)],
      n = ++job,
      go = [],
      out = Array.from({ length: parts }, (_, i) => new Promise((ok) => (go[i] = ok)));
    if (!w) {
      for (const f of go) f([n, null]);
      return out;
    }
    let i = 0;
    const t = setTimeout(quit, 30000);
    jobs.set(n, (v) => {
      go[i++](v);
      if (!v[1]) while (i < parts) go[i++](v);
      if (i >= parts) {
        clearTimeout(t);
        jobs.delete(n);
      }
    });
    try {
      w.postMessage({ n, ...msg }, move);
    } catch {
      jobs.get(n)([n, null]);
    }
    return out;
  }
  async function pack(c, q) {
    let out = null;
    if (helpers().length)
      try {
        const bm = await createImageBitmap(c);
        out = (await ask({ bm, q }, 1, [bm])[0])[1];
      } catch {}
    out =
      out ||
      (await new Promise((ok, no) =>
        c.toBlob((b) => (b ? b.arrayBuffer().then(ok, no) : no(new Error('picture'))), 'image/jpeg', q),
      ));
    c.width = c.height = 1;
    return out;
  }
  const canvasJpeg = (im, max, q, c4, o) => pack(canvas(im, max, c4, o), q);
  async function opened(blob) {
    const u = URL.createObjectURL(blob),
      im = new Image();
    im.src = u;
    try {
      await im.decode();
    } catch (e) {
      URL.revokeObjectURL(u);
      throw e;
    }
    return [im, () => URL.revokeObjectURL(u)];
  }
  // Shrinks a photo, which also drops hidden data such as where it was taken. The small copy comes back first,
  // ready to show; the large one is packed and stored right after, and "saved" says when that is done.
  const coming = new Map();
  async function quick(file, ready) {
    let a, s, later;
    const parts = helpers().length ? ask({ file, small: !!ready }, ready ? 1 : 2) : [],
      first = parts.length && (await parts[0]);
    if (first && first[1]) {
      s = first[1];
      a = +first[2].toFixed(3);
      later = async () => ready || (await parts[1])[1] || canvasJpeg((await opened(file))[0], 1600, 0.8);
    } else {
      const [im, done] = await opened(file);
      let big, few;
      try {
        a = +(im.naturalWidth / im.naturalHeight).toFixed(3);
        big = ready ? null : canvas(im, 1600);
        few = canvas(big || im, 560);
      } finally {
        done();
      }
      s = await pack(few, 0.76);
      later = async () => ready || pack(big, 0.8);
    }
    const id = crypto.randomUUID
      ? crypto.randomUUID()
      : Date.now().toString(36) + Math.random().toString(36).slice(2);
    T.set(id, jpg(s));
    const saved = (async () => {
      const rec = { b: await later(), s };
      try {
        await tx('p', 'readwrite', (o) => o.put(rec, id));
      } catch (e) {
        if (e && e.name == 'QuotaExceededError') {
          e.full = true;
          tidy(id);
          throw e;
        }
        broken = true;
        mem.set(id, rec);
      }
    })();
    coming.set(id, saved);
    saved.catch(() => {}).then(() => coming.delete(id));
    return { p: { id, a }, saved };
  }
  const put = async (file, ready) => {
    const { p, saved } = await quick(file, ready);
    await saved;
    return p;
  };
  const ids = () => tx('p', 'readonly', (s) => s.getAllKeys()).catch(() => null);
  // The cover photo is kept inside the map itself
  async function dataUrl(file) {
    const [im, done] = await opened(file);
    let b;
    try {
      b = await canvasJpeg(im, 1600, 0.8);
    } finally {
      done();
    }
    return new Promise((ok, no) => {
      const f = new FileReader();
      f.onload = () => ok(f.result);
      f.onerror = no;
      f.readAsDataURL(new Blob([b], { type: 'image/jpeg' }));
    });
  }
  const vid = (p) => (p.c || p.o ? `${p.id}|${(p.c || []).join()}|${p.o || 0}` : p.id);
  const cut = async (rec, p, max, q) => {
    const [im, done] = await opened(new Blob([rec.b], { type: 'image/jpeg' }));
    try {
      return await canvasJpeg(im, max, q, p.c, p.o);
    } finally {
      done();
    }
  };
  // Forgets the made-up pictures of a photo, except the ones still in use
  const tidy = (id, use = []) => {
    for (const m of [T, B])
      for (const [k, u] of [...m])
        if ((k == id || k.startsWith(id + '|')) && !use.includes(k)) {
          URL.revokeObjectURL(u);
          m.delete(k);
        }
  };
  const drop = (id) => {
    mem.delete(id);
    tidy(id);
    return tx('p', 'readwrite', (s) => s.delete(id)).catch(() => {});
  };
  const small = (p) => (p ? p.sm || p.src || T.get(vid(p)) || '' : '');
  async function thumb(p) {
    if (!p || p.src || T.has(vid(p))) return small(p);
    const r = await get(p.id);
    if (r && !T.has(vid(p))) {
      const u = jpg(p.c || p.o ? await cut(r, p, 640, 0.82) : r.s);
      if (T.has(vid(p))) URL.revokeObjectURL(u);
      else T.set(vid(p), u);
    }
    return small(p);
  }
  async function large(p) {
    if (p.src) return p.src;
    const v = vid(p);
    if (B.has(v)) {
      const u = B.get(v);
      B.delete(v);
      B.set(v, u);
      return u;
    }
    const r = await get(p.id);
    if (!r) return '';
    const d = p.c || p.o ? await cut(r, p, 1600, 0.86) : r.b;
    if (B.has(v)) return B.get(v);
    const u = jpg(d);
    B.set(v, u);
    if (B.size > 30) {
      const [k, o] = B.entries().next().value;
      B.delete(k);
      URL.revokeObjectURL(o);
    }
    return u;
  }

  // Reads the date and place a camera wrote into the photo
  async function facts(file) {
    try {
      const v = new DataView(await file.slice(0, 393216).arrayBuffer()),
        n = v.byteLength;
      let o = -1;
      for (let i = 0; i < n - 14; i++)
        if (
          v.getUint32(i) == 0x45786966 &&
          v.getUint16(i + 4) == 0 &&
          (v.getUint16(i + 6) == 0x4949 || v.getUint16(i + 6) == 0x4d4d)
        ) {
          o = i + 6;
          break;
        }
      if (o < 0) return {};
      const le = v.getUint16(o) == 0x4949,
        u2 = (p) => v.getUint16(o + p, le),
        u4 = (p) => v.getUint32(o + p, le);
      const dir = (p) => {
          const m = {},
            c = Math.min(u2(p), 200);
          for (let i = 0; i < c; i++) {
            const e = p + 2 + i * 12;
            m[u2(e)] = e;
          }
          return m;
        },
        text = (e, l) => {
          const c = u4(e + 4),
            p = c > 4 ? u4(e + 8) : e + 8;
          let s = '';
          for (let i = 0; i < Math.min(c, l); i++) s += String.fromCharCode(v.getUint8(o + p + i));
          return s;
        };
      const d0 = dir(u4(4)),
        r = {};
      if (d0[0x8769]) {
        const x = dir(u4(d0[0x8769] + 8)),
          e = x[0x9003] || d0[0x0132];
        if (e) {
          const m = text(e, 19).match(/^((?:19|20)\d\d):(\d\d):(\d\d)/);
          if (m && +m[2] > 0 && +m[2] < 13) r.d = `${m[1]}-${m[2]}-${m[3]}`;
        }
      }
      if (d0[0x8825])
        try {
          const g = dir(u4(d0[0x8825] + 8));
          if (g[1] && g[2] && g[3] && g[4]) {
            const deg = (e) => {
                const p = u4(e + 8);
                let s = 0;
                for (let i = 0; i < 3; i++) {
                  const b = u4(p + i * 8 + 4);
                  s += b ? u4(p + i * 8) / b / 60 ** i : 0;
                }
                return s;
              },
              la = deg(g[2]) * (text(g[1], 1) == 'S' ? -1 : 1),
              lo = deg(g[4]) * (text(g[3], 1) == 'W' ? -1 : 1);
            if (la || lo) r.at = [lo, la];
          }
        } catch {}
      return r;
    } catch {
      return {};
    }
  }
  // Longitude and latitude to a state: the same Albers projection the map is drawn in
  const R = Math.PI / 180,
    conic = (rot, c, p1, p2, k, tx, ty) => {
      const s1 = Math.sin(p1 * R),
        n = (s1 + Math.sin(p2 * R)) / 2,
        C = 1 + s1 * (2 * n - s1),
        r0 = Math.sqrt(C) / n,
        raw = (l, f) => {
          const r = Math.sqrt(Math.max(0, C - 2 * n * Math.sin(f))) / n;
          return [r * Math.sin(l * n), r0 - r * Math.cos(l * n)];
        },
        o = raw(c[0] * R, c[1] * R);
      return (lo, la) => {
        let l = lo + rot;
        l = ((((l + 540) % 360) + 360) % 360) - 180;
        const q = raw(l * R, la * R);
        return [tx + k * (q[0] - o[0]), ty - k * (q[1] - o[1])];
      };
    };
  const K = 1300,
    CX = 487.5,
    CY = 305,
    main = conic(96, [-0.6, 38.7], 29.5, 45.5, K, CX, CY),
    ak = conic(154, [-2, 58.5], 55, 65, K * 0.35, CX - 0.307 * K, CY + 0.201 * K),
    hi = conic(157, [-3, 19.9], 8, 18, K, CX - 0.205 * K, CY + 0.212 * K);
  const project = (lo, la) =>
    (la > 51 && lo < -129) || (la > 51 && lo > 170)
      ? ak(lo, la)
      : la < 24 && lo < -150
        ? hi(lo, la)
        : main(lo, la);
  let g2, shapes;
  function stateAt([lo, la]) {
    if (!(la > 18 && la < 72 && (lo < -66 || lo > 170))) return null;
    g2 = g2 || document.createElement('canvas').getContext('2d');
    shapes = shapes || Object.entries(STATES).map(([k, m]) => [k, new Path2D(m.d)]);
    const only = la > 51 ? 'AK' : la < 24 && lo < -150 ? 'HI' : '',
      [x, y] = project(lo, la);
    for (const r of [0, 1.5, 3])
      for (let i = 0; i < (r ? 8 : 1); i++) {
        const X = x + r * Math.cos((i * Math.PI) / 4),
          Y = y + r * Math.sin((i * Math.PI) / 4);
        for (const [k, p] of shapes)
          if ((only ? k == only : k != 'AK' && k != 'HI') && g2.isPointInPath(p, X, Y)) return k;
      }
    return null;
  }

  // One backup file: an ordinary zip with the photos and the map inside
  const CT = new Uint32Array(256).map((_, n) => {
      for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
      return n;
    }),
    crc = (b) => {
      let c = -1;
      for (let i = 0; i < b.length; i++) c = CT[(c ^ b[i]) & 255] ^ (c >>> 8);
      return ~c >>> 0;
    };
  async function zip(files) {
    const parts = [],
      end = [];
    let at = 0,
      n = 0;
    for await (const [name, buf] of files) {
      const nm = new TextEncoder().encode(name),
        b = new Uint8Array(buf),
        c = crc(b),
        h = new DataView(new ArrayBuffer(46));
      const f = (o) => {
        h.setUint16(o, 20, true);
        h.setUint16(o + 2, 0x800, true);
        h.setUint16(o + 4, 0, true);
        h.setUint16(o + 6, 0, true);
        h.setUint16(o + 8, 0x5c21, true);
        h.setUint32(o + 10, c, true);
        h.setUint32(o + 14, b.length, true);
        h.setUint32(o + 18, b.length, true);
        h.setUint16(o + 22, nm.length, true);
      };
      h.setUint32(0, 0x504b0304);
      f(4);
      parts.push(h.buffer.slice(0, 30), nm, new Blob([b]));
      h.setUint32(0, 0x504b0102);
      h.setUint16(4, 20, true);
      f(6);
      h.setUint16(30, 0, true);
      h.setUint32(42, at, true);
      end.push(h.buffer.slice(0), nm);
      at += 30 + nm.length + b.length;
      n++;
    }
    let sz = 0;
    for (const e of end) sz += e.byteLength;
    const e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x504b0506);
    e.setUint16(8, n, true);
    e.setUint16(10, n, true);
    e.setUint32(12, sz, true);
    e.setUint32(16, at, true);
    return new Blob([...parts, ...end, e.buffer], { type: 'application/zip' });
  }
  async function unzip(file) {
    const tail = new DataView(await file.slice(Math.max(0, file.size - 66000)).arrayBuffer());
    let i = tail.byteLength - 22;
    while (i >= 0 && tail.getUint32(i) != 0x504b0506) i--;
    if (i < 0) throw new Error('zip');
    const n = tail.getUint16(i + 10, true),
      sz = tail.getUint32(i + 12, true),
      off = tail.getUint32(i + 16, true),
      v = new DataView(await file.slice(off, off + sz).arrayBuffer()),
      m = new Map();
    let p = 0;
    for (let j = 0; j < n && p + 46 <= v.byteLength; j++) {
      if (v.getUint32(p) != 0x504b0102) throw new Error('zip');
      const L = v.getUint16(p + 28, true),
        nm = new TextDecoder().decode(new Uint8Array(v.buffer, p + 46, L)),
        o = v.getUint32(p + 42, true);
      if (v.getUint16(p + 10, true) == 0) m.set(nm, [o, v.getUint32(p + 24, true)]);
      p += 46 + L + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
    }
    return async (nm) => {
      const e = m.get(nm);
      if (!e) return null;
      const h = new DataView(await file.slice(e[0], e[0] + 30).arrayBuffer()),
        s = e[0] + 30 + h.getUint16(26, true) + h.getUint16(28, true);
      return file.slice(s, s + e[1]);
    };
  }
  // The photo as it is stored, for the helper that draws postcards. Cropped or turned ones come as an address instead
  const raw = async (p, big) => {
    if (p.src || p.c || p.o) return big || p.src ? large(p) : thumb(p);
    const r = await get(p.id);
    return r && new Blob([big ? r.b : r.s], { type: 'image/jpeg' });
  };
  const peek = (p) => p.src || B.get(vid(p)) || '';
  return {
    HANDS,
    vid,
    tidy,
    canvas,
    quick,
    ids,
    dataUrl,
    saveMap,
    loadMap,
    put,
    peek,
    drop,
    get,
    raw,
    thumb,
    small,
    large,
    facts,
    stateAt,
    project,
    zip,
    unzip,
    get broken() {
      return broken;
    },
  };
})();
