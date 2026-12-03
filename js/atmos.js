/* Gully's Chip Heist: the home's atmosphere and rain (brief 11, ruled 2 Dec 2026; brief 15's noir home and rain, ruled
   3 Dec 2026: "C the home in the main menu, at most d anywhere he reading spelling and in games none").
   The drawings come from ART.homeAtmos() (art.js); this file only runs them, while the home is showing:
   - something turns up about every 20 s (the first after about 7 s): the gull crossing the moon, then the crew peeking
     round the bin, one at a time (Gold, Quill, Granite), turn about;
   - a window in the town lights up or goes out every 2.5 to 6 s;
   - Grumblor's eyes open in the dark while the week's Boss is awake (WEEK.bossOpen() and not beaten);
   - the rain: the most a screen may have is RAIN[kind] below. The home has C, rain caught in the light: it falls only in
     the moon's glow and under our sign, in windows placed over those lights and cut clear of the logo, the bubble and
     the right-hand column, so nothing moves behind words. The windows are worked out when the home is drawn and when
     its size changes, never per frame; the rain itself is a picture drawn once, slid along by the graphics chip.
   Calm mode and Reduce Motion: nothing travels (no gull, no peeks, no rain falling, no flicker, the rays still); the
   twinkle and the moon's glow go at half speed, and the windows still change (css/game.css, "the home in the noir look").
   Timers run only while the home is showing and the page is visible; G.show() stops them for every other screen. */
(function () {
  // the most rain each kind of screen may have (Rory, 3 Dec 2026). A screen can ask for less, never more.
  const RAIN = { home: 'C', read: 'D', spell: 'D', game: '' };
  let home = null, timer = 0, winTimer = 0, crewI = 0, last = '', ro = null, forced = false;

  /* ---------- the events ---------- */
  function restart(el) { el.classList.remove('go'); void el.getBoundingClientRect(); el.classList.add('go'); }
  function run(k) {
    if (!home) return;
    if (k === 'gull') { const g = home.querySelector('.gull'); if (g) restart(g); return; }
    // the crew in turn: Gold round the back of the bin, Quill, Gold in front of it, Granite (Rory, 3 Dec: Gold "can pop his
    // head round the bin Same as quill ever now and then alternate behind/ front")
    const order = ['.p-gold', '.p-quill', '.p-gold-front', '.p-granite'].map(s => home.querySelector(s)).filter(Boolean); if (!order.length) return;
    const p = order[crewI++ % order.length]; p.classList.add('on'); setTimeout(() => p.classList.remove('on'), 3600);
  }
  // the gull and the crew in turn; with no crew on the home (Rory, 3 Dec: "keep gully only for now") it's the gull each time
  function event() { if (!home || G.calm()) return; const k = last === 'gull' && home.querySelector('.peek') ? 'crew' : 'gull'; last = k; run(k); }
  function schedule(first) { timer = setTimeout(() => { if (!document.hidden) event(); schedule(false); }, 20000 * (first ? .35 : .75 + Math.random() * .5)); }
  function winTick() {
    if (!home) return;
    if (!document.hidden) { const ws = home.querySelectorAll('.win'); if (ws.length) ws[Math.random() * ws.length | 0].classList.toggle('on'); }
    winTimer = setTimeout(winTick, 2500 + Math.random() * 3500);
  }

  /* ---------- the rain ---------- */
  function rng(seed) { let s = seed; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
  // a tile of straight-down streaks; the layer holding it is turned 16 degrees so the rain slants, and the tile falls by
  // its own height, so the loop has no seam (the same tiles as mocks/noir-rain.js on main)
  function tile(w, h, n, len, wd, col, op, seed) {
    const r = rng(seed); let p = '';
    for (let i = 0; i < n; i++) {
      const x = (r() * (w - 4) + 2).toFixed(1), y = (r() * h).toFixed(1), l = (len * (.7 + r() * .5)).toFixed(1), o = (op * (.6 + r() * .4)).toFixed(2);
      p += `<path d="M${x} ${y}v${l}" stroke="${col}" stroke-width="${wd}" stroke-linecap="round" opacity="${o}"/>`;
      if (+y + +l > h) p += `<path d="M${x} ${(+y - h).toFixed(1)}v${l}" stroke="${col}" stroke-width="${wd}" stroke-linecap="round" opacity="${o}"/>`;
    }
    // single quotes: it sits inside a double-quoted style attribute (encodeURIComponent leaves no quote of either kind)
    return { img: `url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${p}</svg>`)}')`, w, h };
  }
  const layer = (t, dur, op) => `<div class="rain-l" style="opacity:${op}"><div class="rain-t" style="--h:${t.h}px;--d:${dur}s;background-image:${t.img};background-size:${t.w}px ${t.h}px"></div></div>`;
  const TILES = {};
  const lit = c => TILES[c] || (TILES[c] = tile(150, 320, 18, 30, 2.2, c, 1, 13));
  // cut a window clear of a box of words, keeping as much of the window as it can
  function cut(w, b) {
    if (b.right <= w.left || b.left >= w.right || b.bottom <= w.top || b.top >= w.bottom) return w;
    const opts = [Object.assign({}, w, { top: b.bottom }), Object.assign({}, w, { bottom: b.top }), Object.assign({}, w, { left: b.right }), Object.assign({}, w, { right: b.left })];
    const area = r => Math.max(0, r.right - r.left) * Math.max(0, r.bottom - r.top);
    return opts.sort((a, c) => area(c) - area(a))[0];
  }
  // the moving sky (the twinkles, the moon's halo and rays, the gull) keeps clear of the logo and the bubble: holes in its
  // clip, over their boxes (in the sky picture's own units, which are pixels: it is never scaled)
  function keepClear() {
    const sky = home && home.querySelector('.sky.atmos > svg'), keep = sky && sky.querySelector('.keep');
    if (!keep) return;
    const S = sky.getBoundingClientRect(), pad = 8;
    const holes = [home.querySelector('.logo svg'), home.querySelector('.bubble')].filter(Boolean).map(e => e.getBoundingClientRect()).filter(r => r.width)
      .map(r => `M${Math.round(r.left - S.left - pad)} ${Math.round(r.top - S.top - pad)}h${Math.round(r.width + 2 * pad)}v${Math.round(r.height + 2 * pad)}h${-Math.round(r.width + 2 * pad)}Z`);
    keep.setAttribute('d', 'M-4000 -4000H6000V6000H-4000Z' + holes.join(''));
  }
  function rain() {
    keepClear();
    const box = home && home.querySelector('.rain');
    if (!box) return;
    if (RAIN.home !== 'C') { box.innerHTML = ''; return; }
    const B = box.getBoundingClientRect(), R = e => e && e.getBoundingClientRect();
    const words = [R(home.querySelector('.logo svg')), R(home.querySelector('.bubble')), R(home.querySelector('.right'))].filter(r => r && r.width);
    const wins = [];
    const halo = R(home.querySelector('.sky.atmos .halo'));
    if (halo && halo.width) { const k = .16 * halo.width; wins.push({ left: halo.left + k, right: halo.right - k, top: halo.top + k, bottom: halo.bottom - k, cls: 'round', tint: '#f1edff' }); }
    const sign = R(home.querySelector('.props .light-sign'));
    if (sign && sign.width) wins.push({ left: sign.left - sign.width * .35, right: sign.right + sign.width * .35, top: sign.top - sign.height * .5, bottom: sign.bottom + sign.height * 1.2, cls: 'round', tint: '#ffd6ec' });
    box.innerHTML = wins.map(w => words.reduce(cut, w)).filter(w => w.right - w.left > 30 && w.bottom - w.top > 30)
      .map(w => `<div class="rain-w ${w.cls}" style="left:${Math.round(w.left - B.left)}px;top:${Math.round(w.top - B.top)}px;width:${Math.round(w.right - w.left)}px;height:${Math.round(w.bottom - w.top)}px">${layer(lit(w.tint), .6, .95)}</div>`).join('');
  }

  /* ---------- start and stop ---------- */
  function start(el) {
    stop();
    home = el; if (!home) return;
    if (window.WEEK && WEEK.cur) home.classList.toggle('boss', !!(WEEK.bossOpen() && !WEEK.bossBeaten()));
    schedule(true); winTimer = setTimeout(winTick, 2500 + Math.random() * 3500);
    // the windows of rain wait for the fonts and the layout, then follow the home's size
    requestAnimationFrame(() => requestAnimationFrame(rain));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (home === el) rain(); });
    if (window.ResizeObserver) { ro = new ResizeObserver(() => { if (home === el) rain(); }); ro.observe(home); }
    if (forced) force(true);
  }
  function stop() {
    clearTimeout(timer); clearTimeout(winTimer); timer = winTimer = 0;
    if (ro) { ro.disconnect(); ro = null; }
    home = null;
  }
  // for the checks: every layer at once (the gull mid-flight, the crew out, the eyes open), so each can be measured
  function force(on) {
    forced = !!on;
    if (!home) return;
    home.classList.toggle('atmos-force', forced);
    if (forced) { home.classList.add('boss'); home.querySelectorAll('.peek').forEach(p => p.classList.add('on')); home.querySelectorAll('.win').forEach((w, i) => w.classList.toggle('on', i % 3 === 0)); }
    rain();
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && home) rain(); });
  // poke(): the next event now (the watch-it-move page uses it)
  window.ATMOS = { start, stop, force, rain, RAIN, poke: () => event(), get running() { return !!home && (!!timer || !!winTimer); } };
})();
