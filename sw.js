/* Gully's Chip Heist: the offline helper (service worker).
   Once the game has been opened online, everything it needs is kept on the device, so it plays with no Wi-Fi.
   It only ever looks after the game's own files (its folder). It sends nothing anywhere.
   BUILD changes on every publish (tools/publish.py), which swaps in the new files and clears the old. A publish
   downloads only the files it changed: the rest are carried over from the last build on the device (hashes.json). */
const BUILD = '2026-12-05T10:02';
const CACHE = 'gully-' + BUILD;
const CORE = [
  './', 'index.html', 'fit.html', 'rampage.html', 'manifest.webmanifest', 'css/game.css', 'css/rampage.css',
  'js/atmos.js',
  'lib/phaser.min.js', 'js/words.js', 'js/store.js', 'js/art.js', 'js/audio.js', 'js/fx.js', 'js/app.js', 'js/games.js', 'js/grownups.js',
  'css/imposter.css', 'imposter/bank.js', 'js/imposter-art.js', 'js/imposter.js', 'imposter/voice/E/index.json',
  'css/spray.css', 'js/spray.js',
  'desk.html', 'js/desk.js',
  'js/nozoom.js', // brief 17: page zoom locked, on every page
  'js/nav.js', // brief 20: backing out, on every page
  'css/lab.css', 'js/lab-art.js',
  'css/files.css', 'villains/files.js', 'js/villain-art.js', 'js/files.js', 'villains/voice/E/index.json',
  'js/week.js', 'js/story.js', 'js/keyboard.js', 'css/typing.css', 'js/rampage.js', 'weeks/index.js',
  'css/shop.css', 'js/shop-data.js', 'js/shop-art.js', 'js/shop.js', 'css/keep.css', 'js/keep.js',
  'css/emotes.css', 'js/emotes.js', // brief 23-12: Gully's emotes
  'css/past.css', 'js/past.js', 'css/progress.css', 'js/progress.js', 'js/powers.js', 'css/loadout.css', 'js/loadout.js', 'js/loadout-lesson.js',
  'weeks/cities.js', 'css/heist-map.css', 'js/heist-map.js', // brief 23: the Heist Map
  'toys/plan.html', 'toys/plan.js', 'toys/plan-art.js', 'toys/plan-words.js', 'toys/voice/E/index.json', // brief 19: Plan the heist offline too
  'fonts/lexend-latin-400-normal.woff2', 'fonts/lexend-latin-600-normal.woff2', 'fonts/lexend-latin-700-normal.woff2', 'fonts/lexend-latin-800-normal.woff2',
  'fonts/russo-one-latin-400-normal.woff2', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
  'fonts/tilt-neon-latin-400-normal.woff2',
  'audio/voice/voices.json', 'brainrot/voice/nicola/index.json',
  ...['tap', 'tile', 'place', 'back', 'blip', 'whoosh', 'right', 'wrong', 'strike', 'hit', 'boom', 'crumble', 'roar', 'stomp', 'combo',
    'chip1', 'chip2', 'chip3', 'rankup', 'win', 'lose', 'squawk1', 'squawk2', 'squawk3', 'cackle', 'hiss', 'drip', 'wipe', 'caught',
    'load', 'inhale', 'blast', 'ignite', 'swish', 'thwack', 'leap', 'drop', 'slam'].map(n => `audio/sfx/${n}.wav`), // Rampage's moves (brief 23)
];

// Always this publish's file, from the site: never the copy the browser keeps for 10 minutes (GitHub Pages says
// max-age=600), which kept an old file under the new build when a publish came within 10 minutes of a visit (brief 19)
const fresh = url => new Request(url, { cache: 'reload' });

// An update downloads only what the publish changed (brief 19). tools/publish.py writes hashes.json, a fingerprint of
// every file on the site; each build keeps its own copy, and a file whose fingerprint is the same as in the last build
// on the device is copied across from there instead of downloaded again. Without hashes.json (the laptop, or the
// first update from a build before this one), every file is downloaded, as before.
async function carry(c) {
  let now;
  try { const r = await fetch(fresh('hashes.json')); if (!r.ok) return; now = await r.clone().json(); await c.put('hashes.json', r); } catch (err) { return; }
  const base = new URL('./', location).href;
  for (const k of await caches.keys()) {
    if (!k.startsWith('gully-') || k === CACHE) continue;
    const old = await caches.open(k);
    let was;
    try { was = await (await old.match('hashes.json')).json(); } catch (err) { continue; }
    for (const req of await old.keys()) {
      if (!req.url.startsWith(base)) continue;
      let rel = decodeURIComponent(req.url.slice(base.length).split('?')[0]);
      if (rel === '' || rel.endsWith('/')) rel += 'index.html';
      if (rel === 'hashes.json' || !now[rel] || now[rel] !== was[rel] || await c.match(req)) continue;
      const res = await old.match(req);
      if (res) await c.put(req, res);
    }
  }
}

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await carry(c);
    const have = new Set((await c.keys()).map(r => r.url));
    await c.addAll(CORE.filter(u => !have.has(new URL(u, location).href)).map(fresh));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('gully-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
    // then fetch every recorded voice clip in the background, so the whole game works offline:
    // the main voice, then each week (its words, story and recordings; the newest week first)
    try {
      const c = await caches.open(CACHE);
      const keep = async (dir, keys) => {
        for (let i = 0; i < keys.length; i += 20) {
          await Promise.all(keys.slice(i, i + 20).map(k => {
            const url = `${dir}/${encodeURIComponent(k)}.mp3`;
            return c.match(url).then(hit => hit || c.add(fresh(url))).catch(() => {});
          }));
        }
      };
      const voices = await (await fetch(fresh('audio/voice/voices.json'))).json();
      const weekIds = ((await (await fetch(fresh('weeks/index.js'))).text()).match(/GCH_WEEK_IDS\s*=\s*\[([^\]]*)\]/) || ['', ''])[1].match(/[\w-]+/g) || [];
      weekIds.splice(0, weekIds.length - 2); // only the newest two weeks up front (brief 9): an older week's files are kept the first time it's played
      for (const id of weekIds.reverse()) {
        await Promise.all([`weeks/${id}/words.js`, `weeks/${id}/story.js`, `weeks/${id}/imposter.js`, `weeks/${id}/villain.js`].map(u => c.match(u).then(hit => hit || c.add(fresh(u))).catch(() => {})));
        for (const v of voices) {
          const idx = `weeks/${id}/voice/${v.id}/index.json`;
          try { const keys = (await (await fetch(fresh(idx))).json()).keys; await c.add(fresh(idx)); await keep(`weeks/${id}/voice/${v.id}`, keys); } catch (err) { /* this week has no recordings in this voice */ }
        }
      }
      // the Imposter's lookalike bank (recorded in voice E only, like the weeks)
      try { const keys = (await (await fetch(fresh('imposter/voice/E/index.json'))).json()).keys; await keep('imposter/voice/E', keys); } catch (err) { /* not recorded */ }
      // Brainrot Lab's name halves, in nicola's voice whatever the game's voice is
      try { const keys = (await (await fetch(fresh('brainrot/voice/nicola/index.json'))).json()).keys; await keep('brainrot/voice/nicola', keys); } catch (err) { /* not recorded */ }
      // Villain Files' own recordings (the files not tied to a week; each week's are in its voice folder)
      try { const keys = (await (await fetch(fresh('villains/voice/E/index.json'))).json()).keys; await keep('villains/voice/E', keys); } catch (err) { /* not recorded */ }
      // Plan the heist's own recordings (brief 19: it wasn't kept for offline play before)
      try { const keys = (await (await fetch(fresh('toys/voice/E/index.json'))).json()).keys; await keep('toys/voice/E', keys); } catch (err) { /* not recorded */ }
      for (const v of voices) {
        const idx = `audio/voice/${v.id}/index.json`;
        const keys = (await (await fetch(fresh(idx))).json()).keys;
        await c.add(fresh(idx));
        await keep(`audio/voice/${v.id}`, keys);
      }
    } catch (err) { /* offline right now: clips are cached as they are played instead */ }
  })());
});

// the game's files come from the device first; anything new is fetched and kept
let store = null; // the build's store, opened once
self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await (store || (store = caches.open(CACHE)));
    // by its exact address: a lookup that ignores the query (ignoreSearch) reads through every clip on the device,
    // about 1,600, and held each file back by a quarter of a second on a warm start (brief 19). An address with a
    // query (./?sw, rampage.html?boss) is looked up without it.
    const hit = (await c.match(req)) || (url.search ? await c.match(url.origin + url.pathname) : undefined);
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res.ok && res.type === 'basic') c.put(req, res.clone());
      return res;
    } catch (err) {
      if (req.mode === 'navigate') return (await c.match('index.html')) || Response.error();
      return Response.error();
    }
  })());
});
