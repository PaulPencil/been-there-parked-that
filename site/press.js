// Turns album pages into pictures and a PDF, on the person's own device
const Press = (() => {
  const seen = new Map();
  const asData = (b) =>
    new Promise((ok, no) => {
      const f = new FileReader();
      f.onload = () => ok(f.result);
      f.onerror = no;
      f.readAsDataURL(b);
    });
  const redraw = async (u, see) => {
    const i = new Image();
    i.src = u;
    await i.decode();
    const c = document.createElement('canvas');
    c.width = i.naturalWidth;
    c.height = i.naturalHeight;
    c.getContext('2d').drawImage(i, 0, 0);
    const d = see ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.9);
    c.width = c.height = 1;
    return d;
  };
  const data = async (u, keep, see) => {
    if (!u || u.startsWith('data:')) return u;
    if (u.startsWith('blob:')) return redraw(u, see);
    if (seen.has(u)) return seen.get(u);
    const p = fetch(u)
      .then((r) => {
        if (!r.ok) throw 0;
        return r.blob();
      })
      .then(asData);
    if (keep) seen.set(u, p);
    return p;
  };
  // The page's own styles with every font and paper texture packed in, because a picture can't load anything by itself
  let styles = null;
  const css = () =>
    (styles =
      styles ||
      (async () => {
        let out = '';
        for (const s of document.styleSheets) {
          let t = '';
          try {
            t = [...s.cssRules].map((r) => r.cssText).join('\n');
          } catch {
            continue;
          }
          const base = s.href || document.baseURI,
            at = [...new Set([...t.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)].map((m) => m[1]))].filter(
              (u) => !u.startsWith('data:') && !u.startsWith('#'),
            );
          for (const u of at) {
            const d = await data(new URL(u, base).href, true).catch(() => '');
            t = t.split(u).join(d);
          }
          out += t + '\n';
        }
        return (
          out +
          ':root{color-scheme:light!important}#book{display:block!important;margin:0!important;perspective:none!important;transition:none!important;translate:none!important}#book::before,.page::after{display:none!important}.page{border-radius:0!important;box-shadow:none!important}#book,#book .page{max-width:none!important;width:100%!important}.page:not(.cover,.road){background:none!important}.labels span{text-shadow:none!important}'
        );
      })().catch((e) => {
        styles = null;
        throw e;
      }));
  const load = async (u) => {
    const i = new Image();
    i.decoding = 'sync';
    i.src = u;
    await i.decode();
    return i;
  };
  // One album page, w pixels wide and a quarter taller
  async function page(html, look, defs, w) {
    const h = w * 1.25,
      box = document.implementation.createHTMLDocument('').createElement('div');
    box.innerHTML = `<div id="book" class="${look.fade ? 'fade' : ''}${look.dye ? ' dyed dry' : ''}" data-paper="${look.paper}" style="${look.dye ? `--skin:${look.dye};` : ''}width:${w}px;font:500 18px/1.5 'National Park',sans-serif">${html}</div>`;
    // Some road-sign drawings carry leftover notes from drawing programs, which a strict picture file won't accept
    for (const e of box.querySelectorAll('svg *'))
      for (const a of [...e.attributes])
        if (a.name.includes(':') && !/^(xlink|xml):/.test(a.name)) e.removeAttribute(a.name);
    for (const im of box.querySelectorAll('img')) {
      const u = await look.find(im);
      if (u) im.setAttribute('src', await data(u, /\/tex\//.test(u), im.className == 'stamp'));
      else im.remove();
    }
    for (const e of box.querySelectorAll('[style*="url("]')) {
      const t = e.getAttribute('style'),
        u = t.match(/url\(([^)]+)\)/)[1];
      e.setAttribute('style', t.replace(u, await data(new URL(u, document.baseURI).href, true)));
    }
    const st = document.createElement('style');
    st.textContent = await css();
    const x = new XMLSerializer(),
      body = x.serializeToString(st) + defs + x.serializeToString(box.firstChild);
    const im = await load(
      'data:image/svg+xml;charset=utf-8,' +
        encodeURIComponent(
          `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><foreignObject x="0" y="0" width="${w}" height="${h}">${body}</foreignObject></svg>`,
        ),
    );
    const grain = await load(
        await data(new URL(look.dye ? 'tex/leather.webp' : 'tex/page.webp', document.baseURI).href, true),
      ).catch(() => null),
      c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    // Safari can draw before the photos inside are ready, so it gets a moment and a second go
    for (let i = 0; i < (look.slow ? 3 : 1); i++) {
      if (i) await new Promise((r) => setTimeout(r, 60 * i));
      g.globalCompositeOperation = 'source-over';
      g.fillStyle = look.dye || look.color;
      g.fillRect(0, 0, w, h);
      if (grain) {
        g.globalCompositeOperation = look.dye ? 'hard-light' : 'soft-light';
        g.drawImage(grain, 0, 0, w, h);
        g.globalCompositeOperation = 'source-over';
      }
      g.drawImage(im, 0, 0);
    }
    return c;
  }
  const jpeg = (c, q = 0.88) =>
    new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('picture'))), 'image/jpeg', q));
  // A plain PDF: one 8 x 10 inch sheet for each picture
  async function pdf(pages, title) {
    const enc = new TextEncoder(),
      parts = [],
      at = [];
    let n = 0;
    const put = (b) => {
        parts.push(b);
        n += b.size ?? b.length;
      },
      text = (s) => put(enc.encode(s)),
      obj = (i, s) => {
        at[i] = n;
        text(`${i} 0 obj\n${s}\nendobj\n`);
      };
    text('%PDF-1.4\n%\u00e2\u00e3\n');
    const hex =
        'FEFF' +
        [...title]
          .flatMap((ch) =>
            [...Array(ch.length)].map((_, i) => ch.charCodeAt(i).toString(16).padStart(4, '0')),
          )
          .join('')
          .toUpperCase(),
      kid = (i) => 4 + i * 3;
    obj(1, '<</Type/Catalog/Pages 2 0 R>>');
    obj(2, `<</Type/Pages/Count ${pages.length}/Kids[${pages.map((_, i) => kid(i) + ' 0 R').join(' ')}]>>`);
    obj(3, `<</Title<${hex}>>>`);
    pages.forEach(({ blob, w, h }, i) => {
      const k = kid(i),
        s = 'q 576 0 0 720 0 0 cm /P Do Q';
      obj(
        k,
        `<</Type/Page/Parent 2 0 R/MediaBox[0 0 576 720]/Resources<</XObject<</P ${k + 2} 0 R>>>>/Contents ${k + 1} 0 R>>`,
      );
      obj(k + 1, `<</Length ${s.length}>>\nstream\n${s}\nendstream`);
      at[k + 2] = n;
      text(
        `${k + 2} 0 obj\n<</Type/XObject/Subtype/Image/Width ${w}/Height ${h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${blob.size}>>\nstream\n`,
      );
      put(blob);
      text('\nendstream\nendobj\n');
    });
    const x = n,
      c = 4 + pages.length * 3;
    text(
      `xref\n0 ${c}\n0000000000 65535 f \n${Array.from({ length: c - 1 }, (_, i) => String(at[i + 1]).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size ${c}/Root 1 0 R/Info 3 0 R>>\nstartxref\n${x}\n%%EOF`,
    );
    return new Blob(parts, { type: 'application/pdf' });
  }
  return { page, jpeg, pdf };
})();
