// Draws postcards and stamps off to the side, so swiping stays smooth. Nothing leaves the device.
importScripts('/map.js', '/art.js');
const faces = [
  ['Bowlby', 'bowlby', {}],
  ['Yellowtail', 'yellowtail', {}],
  ['National Park', 'nationalpark', { weight: '200 800' }],
].map(([name, file, how]) => new FontFace(name, `url(/fonts/${file}.woff2)`, how));
const lettered = Promise.all(faces.map((f) => (self.fonts.add(f), f.load())));
onmessage = async (e) => {
  const [n, kind, k, pics, year] = e.data;
  try {
    await lettered;
    postMessage([n, await Art.draw(kind, k, pics, year)]);
  } catch {
    postMessage([n, null]);
  }
};
