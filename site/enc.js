// Shrinks and packs photos off to the side, so the page stays smooth. Nothing leaves the device.
const jpeg = async (c, q) => {
  const b = await c.convertToBlob({ type: 'image/jpeg', quality: q });
  if (b.type != 'image/jpeg') throw 0;
  return b.arrayBuffer();
};
const draw = (im, max) => {
  const z = Math.min(1, max / Math.max(im.width, im.height)),
    c = new OffscreenCanvas(Math.max(1, Math.round(im.width * z)), Math.max(1, Math.round(im.height * z))),
    g = c.getContext('2d');
  g.imageSmoothingQuality = 'high';
  g.fillStyle = '#fff';
  g.fillRect(0, 0, c.width, c.height);
  g.drawImage(im, 0, 0, c.width, c.height);
  return c;
};
// Some browsers lose which way up a photo goes when it is opened here. This tiny sideways picture, red over blue, finds out.
const upright = (async () => {
  try {
    const u = Uint8Array.from(
        atob(
          '/9j/4AAQSkZJRgABAQAAAQABAAD/4QAiRXhpZgAATU0AKgAAAAgAAQESAAMAAAABAAYAAAAAAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAIABADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDzquAoor7Dwn/5i/8AuH/7efe+Jv8AzC/9v/8Ath//2Q==',
        ),
        (c) => c.charCodeAt(0),
      ),
      b = await createImageBitmap(new Blob([u], { type: 'image/jpeg' }));
    if (b.width != 8 || b.height != 16) return false;
    const g = draw(b, 16).getContext('2d'),
      p = (y) => g.getImageData(4, y, 1, 1).data;
    return p(2)[0] > 150 && p(2)[2] < 100 && p(13)[2] > 150 && p(13)[0] < 100;
  } catch {
    return false;
  }
})();
onmessage = async (e) => {
  const { n, bm, q, file, small } = e.data;
  try {
    if (bm) {
      const b = await jpeg(draw(bm, 1e5), q);
      bm.close();
      return postMessage([n, b], [b]);
    }
    if (!(await upright)) throw 0;
    const im = await createImageBitmap(file),
      a = im.width / im.height,
      big = small ? null : draw(im, 1600),
      s = await jpeg(draw(big || im, 560), 0.76);
    im.close();
    postMessage([n, s, a], [s]);
    if (big) {
      const b = await jpeg(big, 0.8);
      postMessage([n, b], [b]);
    }
  } catch {
    postMessage([n, null]);
  }
};
