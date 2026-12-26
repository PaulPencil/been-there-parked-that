<p align="center">
  <a href="https://been-there-parked-that.paulio.workers.dev"><img src="https://been-there-parked-that.paulio.workers.dev/readme/hero-2.jpg" width="100%" alt="Been there, parked that. Every state you’ve been to, in your own photos. A handmade photo album lies open on a 1920 road map, with a postcard from Oregon and old stamps."></a>
</p>

<p align="center">
  <a href="https://been-there-parked-that.paulio.workers.dev"><img src="https://been-there-parked-that.paulio.workers.dev/readme/b-open.webp" height="58" alt="Open the site"></a>
</p>
<p align="center"><b><a href="https://been-there-parked-that.paulio.workers.dev">been-there-parked-that.paulio.workers.dev</a></b><br><a href="#pocket">Put it on your phone</a> &nbsp;|&nbsp; <a href="#hood">Look under the hood</a></p>

Name a map after your RV, your car or your family, add photos from your trips, and every state you've been to fills with your own picture. All of those photos also go into an album that looks like somebody made it at the kitchen table.

<p align="center"><img src="https://been-there-parked-that.paulio.workers.dev/readme/plates.webp" width="100%" alt="Four license plates. Free: always, no account needed. 50 states: Alaska and Hawaii too. Zero cloud: photos are saved on your device. Offline: works at any campsite."></p>

<p><img src="https://been-there-parked-that.paulio.workers.dev/readme/road-desert.svg" width="100%" alt=""></p>

<p><img src="https://been-there-parked-that.paulio.workers.dev/readme/steps-2.webp" width="100%" alt="How it works. An album page with three taped-in pictures of the site. Name your map. Add photos and slide each one into its state. Watch the map fill up."></p>

Add a whole trip at once if you like. Photos that remember where they were taken go to the right state by themselves, and the site asks about the ones that don't.

<p><img src="https://been-there-parked-that.paulio.workers.dev/readme/road-forest.svg" width="100%" alt=""></p>

<p align="center"><img src="https://been-there-parked-that.paulio.workers.dev/readme/album.webp" width="100%" alt="The album. The album opening and turning its pages: a cloth cover tied with cord, a 1920 road map inside the cover, then pages for New York, Maine, Virginia and Tennessee."></p>

The pages lay themselves out around the shape of each photo. If you want to fuss with them, you can: drag photos around, crop or flip them, add road-sign stickers and tape, and pick one of five papers.

<p><img src="https://been-there-parked-that.paulio.workers.dev/readme/cards.webp" width="100%" alt="Greetings from New York, Arizona and Utah postcards, above a row of engraved state stamps."></p>

The postcards and stamps are printed from your own pictures. Every state you visit gets a stamp.

<p><img src="https://been-there-parked-that.paulio.workers.dev/readme/road-mountains.svg" width="100%" alt=""></p>

<a id="pocket"></a>
<p><img src="https://been-there-parked-that.paulio.workers.dev/readme/phones.webp" width="100%" alt="In your pocket. Three phones showing the map, a photo cut to the shape of Utah, and an album page."></p>

Open [the site](https://been-there-parked-that.paulio.workers.dev) on your phone, then:

| iPhone | Android |
| --- | --- |
| 1. Tap **Share** in Safari | 1. Tap the menu in Chrome |
| 2. Tap **Add to Home Screen** | 2. Tap **Add to Home screen** or **Install** |
| 3. Open it from the new icon, *then* make your map | 3. Open it from the new icon |

After that it opens without a signal.

<p><img src="https://been-there-parked-that.paulio.workers.dev/readme/share.webp" width="100%" alt="Pass it around. Album pages fanned out behind the cover, with a label that says 8 by 10 PDF."></p>

Save the whole album as a PDF with 8 x 10 inch pages, ready to email or print. Or save the pages as pictures for Facebook and family texts.

<p><img src="https://been-there-parked-that.paulio.workers.dev/readme/road-coast.svg" width="100%" alt=""></p>

<p><img src="https://been-there-parked-that.paulio.workers.dev/readme/privacy.webp" width="100%" alt="House rules. A park sign. Take only pictures. Upload nothing. No account to make. Photos never leave the device. No ads, no cookies, no tracking. Works with no signal."></p>

Photos are stored on your own phone or computer. The site has nowhere to send them, and its [security rules](site/_headers) stop the page from sending anything to anyone else.

That also means nobody else has a copy. Use **Save a backup** after a trip and keep the file somewhere safe. It brings everything back, even on a new phone.

<a id="hood"></a>
<p><img src="https://been-there-parked-that.paulio.workers.dev/readme/route.webp" width="100%" alt="Under the hood. A route drawn on an old road map. Your photos go to store.js, which shrinks, dates and files them. Then app.js makes the map, the album and the stickers, art.js prints postcards and stamps, press.js binds the PDF, and it ends on the fridge door, or Facebook."></p>

Plain HTML, CSS and JavaScript. No framework, no server code, nothing to install.

| File | What it does |
| --- | --- |
| [`index.html`](site/index.html) | The page and its styles |
| [`app.js`](site/app.js) | The map, the album, the stickers and the photo adjuster |
| [`store.js`](site/store.js) | Shrinks photos, reads their date and place, saves them in IndexedDB, makes backups |
| [`enc.js`](site/enc.js) | A worker that packs photos beside the page, so it stays smooth |
| [`art.js`](site/art.js) | Draws the large-letter postcards and engraved stamps on a canvas |
| [`press.js`](site/press.js) | Turns album pages into pictures and writes the PDF, with no library |
| [`site.js`](site/site.js), [`sw.js`](site/sw.js) | Home Screen help and working offline |
| [`_headers`](site/_headers) | Security rules, including the one that keeps photos home |

**Run it on your computer**

```sh
git clone https://github.com/PaulPencil/been-there-parked-that.git
cd been-there-parked-that
npx wrangler dev
```

<details>
<summary><b>Put your own copy online</b></summary>

1. In the Cloudflare dashboard, open **Workers & Pages**, choose **Create application**, and import the repository.
2. Leave the build command empty and keep the deploy command as it is.
3. Deploy. After that, every push to `main` updates the site.

The free plan is enough. If your address is different, change the `og:image` line at the top of `site/index.html`, or shared links lose their picture.

</details>

<details>
<summary><b>Before you push a change</b></summary>

Change the version name (`parked-...`) in `site/sw.js`. Phones keep a copy of the site so it works offline, and the new name tells them to fetch the new one. If you add a file, add it to the list on the same line.

</details>

**Something broken, or an idea?** [Open an issue](https://github.com/PaulPencil/been-there-parked-that/issues/new/choose).

### Thanks to

The U.S. National Archives and the National Park Service for the sample photos and road signs, Rand McNally for the 1920 road map, the U.S. Census Bureau for the state lines, and the people who made the fonts and icons. The full list is in [`licenses.txt`](site/licenses.txt).

<p><img src="https://been-there-parked-that.paulio.workers.dev/readme/camp.svg" width="100%" alt="An RV parked by a campfire under the stars. Safe travels."></p>
