/* Gully's Chip Heist: the offline helper (service worker).
   Once the game has been opened online, everything it needs is kept on the device, so it plays with no Wi-Fi.
   It only ever looks after the game's own files (its folder). It sends nothing anywhere.
   BUILD changes on every publish (tools/publish.py), which swaps in the new files and clears the old. */
const BUILD = '2026-12-02T19:56';
const CACHE = 'gully-' + BUILD;
const CORE = [
  './', 'index.html', 'fit.html', 'manifest.webmanifest', 'css/game.css',
  'lib/phaser.min.js', 'js/words.js', 'js/store.js', 'js/art.js', 'js/audio.js', 'js/fx.js', 'js/app.js', 'js/games.js', 'js/grownups.js',
  'fonts/lexend-latin-400-normal.woff2', 'fonts/lexend-latin-600-normal.woff2', 'fonts/lexend-latin-700-normal.woff2', 'fonts/lexend-latin-800-normal.woff2',
  'fonts/russo-one-latin-400-normal.woff2', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
  'audio/voice/voices.json',
  ...['tap', 'tile', 'place', 'back', 'blip', 'whoosh', 'right', 'wrong', 'strike', 'hit', 'boom', 'crumble', 'roar', 'stomp', 'combo',
    'chip1', 'chip2', 'chip3', 'rankup', 'win', 'lose', 'squawk1', 'squawk2', 'squawk3', 'cackle'].map(n => `audio/sfx/${n}.wav`),
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('gully-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
    // then fetch every recorded voice clip in the background, so the whole game works offline
    try {
      const c = await caches.open(CACHE);
      const voices = await (await fetch('audio/voice/voices.json')).json();
      for (const v of voices) {
        const idx = `audio/voice/${v.id}/index.json`;
        const keys = (await (await fetch(idx)).json()).keys;
        await c.add(idx);
        for (let i = 0; i < keys.length; i += 20) {
          await Promise.all(keys.slice(i, i + 20).map(k => {
            const url = `audio/voice/${v.id}/${encodeURIComponent(k)}.mp3`;
            return c.match(url).then(hit => hit || c.add(url)).catch(() => {});
          }));
        }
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
