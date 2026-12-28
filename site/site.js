// Only on the real website: working offline, and putting the album on a phone's Home Screen
// Safari, and every browser on an iPhone, packs pictures faster on the page itself
if (!(/AppleWebKit/.test(navigator.userAgent) && !/Chrom(e|ium)\//.test(navigator.userAgent)))
  window.ENC = '/enc.js';
window.DRAW = '/draw.js';
{
  const $ = (i) => document.getElementById(i),
    ua = navigator.userAgent,
    ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform == 'MacIntel' && navigator.maxTouchPoints > 1),
    inside = /FBAN|FBAV|FB_IAB|Instagram|Line\//.test(ua),
    home = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const d = $('phone'),
    get = $('get');
  let ask = null,
    go = null;
  const steps = inside
    ? [
        'Tap the three dots at the edge of the screen.',
        `Choose “Open in ${ios ? 'Safari' : 'browser'}”.`,
        'Make your map there.',
      ]
    : [
        'Tap Share. On newer iPhones it’s inside the three dots.',
        'Choose “Add to Home Screen”.',
        'Open it from your Home Screen and tap “Make my map”.',
      ];
  function show(cb) {
    go = cb || null;
    $('phoneTitle').textContent = inside
      ? 'Open this in your own browser first'
      : 'Put it on your Home Screen first';
    $('phoneWhy').textContent = inside
      ? 'Inside another app, your photos may not be kept.'
      : 'On iPhones and iPads, a map made in Safari doesn’t move to the Home Screen, and Safari can erase it if you stay away for a while.';
    $('phoneSteps').innerHTML = steps.map((s) => `<li>${s}</li>`).join('');
    $('phoneGo').hidden = !cb;
    d.showModal();
  }
  $('phoneOk').onclick = () => d.close();
  $('phoneGo').onclick = () => {
    d.close();
    const f = go;
    go = null;
    if (f) f();
  };
  window.beforeStart = (f) => {
    if (home || !(ios || inside)) return false;
    show(f);
    return true;
  };
  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    ask = e;
    if (!matchMedia('(pointer:coarse)').matches) get.textContent = 'Install it';
    if (!home) get.hidden = false;
  });
  if (ios && !home && !inside) get.hidden = false;
  get.onclick = async () => {
    if (!ask) return show();
    ask.prompt();
    const r = await ask.userChoice;
    ask = null;
    if (r.outcome == 'accepted') get.hidden = true;
  };
  addEventListener('appinstalled', () => (get.hidden = true));
  if ('serviceWorker' in navigator) {
    const born = Date.now();
    let done = false;
    const keep = () =>
      navigator.serviceWorker
        .register('sw.js')
        .then((r) => {
          if (r.waiting && navigator.serviceWorker.controller) r.waiting.postMessage('now');
        })
        .catch(() => {});
    // On a first visit the offline copy waits until the page is up
    if (navigator.serviceWorker.controller || document.readyState == 'complete') keep();
    else addEventListener('load', () => setTimeout(keep, 1500));
    const had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (had && !done && Date.now() - born < 4000) {
        done = true;
        location.reload();
      }
    });
  }
}
