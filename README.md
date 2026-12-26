# Been there, parked that

A map of every state you've taken your RV to, filled with your own photos, and a handmade-looking album that builds itself.

Photos stay on the visitor's own device. There is no server, no account and no tracking.

## Put it online with Cloudflare

1. In the Cloudflare dashboard, open **Workers & Pages**, choose **Create application**, and import this repository.
2. Keep the name `been-there-parked-that` and leave the build command empty. The deploy command stays as it is.
3. Deploy.

`wrangler.jsonc` holds the rest of the settings. Every push to `main` then updates the site.

When the address is known, put it in front of `/icons/share.jpg` in the `og:image` line at the top of `site/index.html`, so links show a picture on Facebook.

## Before pushing a change

Change the version name (`parked-...`) at the top of `site/sw.js`. Phones keep a copy of the site so it works without a signal, and a new name tells them to fetch the new one.

## What's where

| File | What it does |
| --- | --- |
| `site/index.html` | The page and its styles |
| `site/app.js` | The map, the album and the stickers |
| `site/store.js` | Saving photos on the device, reading where a photo was taken, backups |
| `site/art.js` | The postcards and stamps made from photos |
| `site/site.js` | Home Screen help and working offline |
| `site/_headers` | Security rules that stop the page sending anything anywhere |

Credits and licenses are in `site/licenses.txt`.
