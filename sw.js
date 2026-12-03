/* Gully's Chip Heist: the offline helper (service worker).
   Once the game has been opened online, everything it needs is kept on the device, so it plays with no Wi-Fi.
   It only ever looks after the game's own files (its folder). It sends nothing anywhere.
   BUILD changes on every publish (tools/publish.py), which swaps in the new files and clears the old. */
const BUILD = '2026-12-03T13:12';
const CACHE = 'gully-' + BUILD;
const CORE = [
  './', 'index.html', 'fit.html', 'rampage.html', 'manifest.webmanifest', 'css/game.css', 'css/rampage.css',
  'js/atmos.js',
  'lib/phaser.min.js', 'js/words.js', 'js/store.js', 'js/art.js', 'js/audio.js', 'js/fx.js', 'js/app.js', 'js/games.js', 'js/grownups.js',
  'css/imposter.css', 'imposter/bank.js', 'js/imposter-art.js', 'js/imposter.js', 'imposter/voice/E/index.json',
  'css/spray.css', 'js/spray.js',
  'desk.html', 'js/desk.js',
  'js/nozoom.js', // brief 17: page zoom locked, on every page
  'css/lab.css', 'js/lab-art.js',
  'css/files.css', 'villains/files.js', 'js/villain-art.js', 'js/files.js', 'villains/voice/E/index.json',
  'js/week.js', 'js/story.js', 'js/keyboard.js', 'js/rampage.js', 'weeks/index.js',
  'css/shop.css', 'js/shop-data.js', 'js/shop-art.js', 'js/shop.js', 'css/keep.css', 'js/keep.js',
  'css/past.css', 'js/past.js',
  'fonts/lexend-latin-400-normal.woff2', 'fonts/lexend-latin-600-normal.woff2', 'fonts/lexend-latin-700-normal.woff2', 'fonts/lexend-latin-800-normal.woff2',
  'fonts/russo-one-latin-400-normal.woff2', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
  'fonts/tilt-neon-latin-400-normal.woff2',
  'audio/voice/voices.json', 'brainrot/voice/nicola/index.json',
  ...['tap', 'tile', 'place', 'back', 'blip', 'whoosh', 'right', 'wrong', 'strike', 'hit', 'boom', 'crumble', 'roar', 'stomp', 'combo',
    'chip1', 'chip2', 'chip3', 'rankup', 'win', 'lose', 'squawk1', 'squawk2', 'squawk3', 'cackle', 'hiss', 'drip', 'wipe', 'caught'].map(n => `audio/sfx/${n}.wav`),
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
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
            return c.match(url).then(hit => hit || c.add(url)).catch(() => {});
          }));
        }
      };
      const voices = await (await fetch('audio/voice/voices.json')).json();
      const weekIds = ((await (await fetch('weeks/index.js')).text()).match(/GCH_WEEK_IDS\s*=\s*\[([^\]]*)\]/) || ['', ''])[1].match(/[\w-]+/g) || [];
      weekIds.splice(0, weekIds.length - 2); // only the newest two weeks up front (brief 9): an older week's files are kept the first time it's played
      for (const id of weekIds.reverse()) {
        await Promise.all([`weeks/${id}/words.js`, `weeks/${id}/story.js`, `weeks/${id}/imposter.js`, `weeks/${id}/villain.js`].map(u => c.add(u).catch(() => {})));
        for (const v of voices) {
          const idx = `weeks/${id}/voice/${v.id}/index.json`;
          try { const keys = (await (await fetch(idx)).json()).keys; await c.add(idx); await keep(`weeks/${id}/voice/${v.id}`, keys); } catch (err) { /* this week has no recordings in this voice */ }
        }
      }
      // the Imposter's lookalike bank (recorded in voice E only, like the weeks)
      try { const keys = (await (await fetch('imposter/voice/E/index.json')).json()).keys; await keep('imposter/voice/E', keys); } catch (err) { /* not recorded */ }
      // Brainrot Lab's name halves, in nicola's voice whatever the game's voice is
      try { const keys = (await (await fetch('brainrot/voice/nicola/index.json')).json()).keys; await keep('brainrot/voice/nicola', keys); } catch (err) { /* not recorded */ }
      // Villain Files' own recordings (the files not tied to a week; each week's are in its voice folder)
      try { const keys = (await (await fetch('villains/voice/E/index.json')).json()).keys; await keep('villains/voice/E', keys); } catch (err) { /* not recorded */ }
      for (const v of voices) {
        const idx = `audio/voice/${v.id}/index.json`;
        const keys = (await (await fetch(idx)).json()).keys;
        await c.add(idx);
        await keep(`audio/voice/${v.id}`, keys);
      }
    } catch (err) { /* offline right now: clips are cached as they are played instead */ }
  })());
});

// the game's files come from the device first; anything new is fetched and kept
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(req, { ignoreSearch: true });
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
