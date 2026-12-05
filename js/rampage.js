/* Rampage and Boss of the week (brief 4): the week's words, each at its own rung of the ladder (js/week.js).
   He IS the monster in a side-on comic-book town. The buildings are stacks of blocks with real physics (Matter, inside
   Phaser): they crack, topple and scatter. Drag to walk, tap to smash (tap far away and the monster leaps), flick to
   swipe, tap the monster to roar.
   - Build it (rung 2): smashed blocks drop the word's syllable chunks and look-alike fakes; catch them in order.
   - Fix it (rung 3): the chunks drop with the tricky bit missing; catch them in order, then type the missing letters.
   - Spell it whole (rung 4): find the ? crate in the rubble, then hear the word and type every letter.
   A finished word flashes in chunks with its tricky bit boxed in its own colour, is spoken, and sets off a power:
   bigger for longer words, and the biggest for a word typed whole. A round lasts two minutes and ends in a final
   rampage with every power earned.
   Boss of the week (?boss): his monster against Grumblor. Every word of the week, heard and typed whole; each one
   right is a beam at Grumblor. Beat him and the week is complete.
   Reduce Motion (the iPad's, or the Grown-ups' "Always calm"): no shaking, no swaying (his crab legs still step, slower), fewer bits flying.
   The feel (brief 23, 23-40 to 23-46): a word's size picks its move and right first go sets it on fire; the move waits
   for the word (the card, then its chunks fly into the monster), winds up, and hits each thing as it gets there with a
   short freeze, a white flash and a sharp shake; HEAT fills with first goes and full HEAT is INFERNO. He moves the
   moment the finger does, a tap on a building smashes it on the touch, and a tap further away is an aimed leap. Held
   upright, the street stays full size and the camera follows him. Calm keeps the freezes and drops the shake and flashes.
   The chip shop (brief 6): the monsters, towns and moves he has bought come in here. A picker before the round
   chooses the monster, the town and the move a word sets off after a slip (right first time is always FIRE). Each
   new town has its own sky, colours and one landmark built from blocks; each new monster smashes its own way.
   Beating the Boss wins a prize: his pick of a monster or a town. */
(function () {
  const S = STORE.S, W = window.GCH_W, I = ART.I, OUT = 0x0b0710;
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rmq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const calm = () => S.motion === 'calm' || rmq.matches;
  document.body.classList.toggle('calm', S.motion === 'calm');
  document.body.classList.toggle('wide', !!S.wide);
  const BOSS = /[?&]boss\b/.test(location.search);
  const MIX = !BOSS && /[?&]mix\b/.test(location.search); // Mix it up (brief 9): words from every week, weighted to need
  const DW = 1180, DH = 820, GROUND = 742, TYPE_VIEW = 300;
  const ROUND_MS = 120000;
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.random() * a.length | 0];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const now = () => performance.now();
  // the leave card (brief 20) holds the round: the scene sleeps, the clock and the power-ups' timers hold, and a wait
  // that comes due while it's up carries on only after Keep playing
  let paused = false, pausedAt = 0;
  const held = [];
  const wait = ms => new Promise(r => setTimeout(() => (paused ? held.push(r) : r()), ms));

  /* ---------- a word in sound chunks, the tricky bit boxed in its own colour ---------- */
  function wordHTML(w, tricky = true) {
    let i = 0;
    return `<span class="word">${w.syl.map(s => {
      let h = '', open = false;
      for (const ch of s) {
        const t = tricky && w.tricky.has(i++);
        if (t && !open) { h += '<span class="tr">'; open = true; }
        if (!t && open) { h += '</span>'; open = false; }
        h += esc(ch);
      }
      return `<span class="c">${h}${open ? '</span>' : ''}</span>`;
    }).join('')}</span>`;
  }
  // a chunk with its Fix-it letters missing: "is" -> "i_"
  function gapped(w, si) {
    let off = 0; for (let k = 0; k < si; k++) off += w.syl[k].length;
    return [...w.syl[si]].map((ch, j) => w.fix.has(off + j) ? '_' : ch).join('');
  }
  // (in one span, so a grid-centred tile or slot keeps the letters and the gap on one line)
  const gapHTML = t => `<span class="chk">${esc(t).replace(/_/g, '<i class="gap"></i>')}</span>`;

  /* ---------- the stage: 1180 x 820, scaled to fit the screen ----------
     Held upright during a round (brief 23, 23-46 A), the street stays full size and the camera follows him: the stage
     box takes the screen's own shape at the scale the iPad has sideways, and the world (#view: the sky, the physics,
     the pop-ups and the chunk tiles) slides inside it. The HUD, the word card and the keyboard stay where they are.
     Between rounds (the cards) it is the whole street, as before. */
  const rp = $('#rp'), vw = $('#view');
  let scale = 1, VIEW = 0; // VIEW: how far the camera has moved down the world (to make room for the keyboard)
  let inRound = false;
  const CAM = { follow: false, x: 0, oy: 0, w: DW, h: DH, chasing: false };
  function fitStage() {
    CAM.follow = inRound && !BOSS && innerHeight > innerWidth;
    if (CAM.follow) {
      scale = Math.min(innerHeight / DW, innerWidth / DH);
      CAM.w = innerWidth / scale; CAM.h = innerHeight / scale;
      CAM.oy = Math.max(0, CAM.h - DH - 100);
      CAM.x = clamp(CAM.x, 0, Math.max(0, DW - CAM.w));
      rp.style.width = CAM.w + 'px'; rp.style.height = CAM.h + 'px';
      rp.style.transform = `scale(${scale})`;
    } else {
      scale = Math.min(innerWidth / DW, innerHeight / DH);
      Object.assign(CAM, { x: 0, oy: 0, w: DW, h: DH });
      rp.style.width = ''; rp.style.height = '';
      rp.style.transform = `translate(${(innerWidth - DW * scale) / 2}px, ${(innerHeight - DH * scale) / 2}px) scale(${scale})`;
    }
    document.body.classList.toggle('follow', CAM.follow);
    // the typing focus's letters are 78 px on the screen itself (brief 27): bigger on the stage by as much as it's scaled down
    document.getElementById('typer').style.setProperty('--kt-k', Math.max(1, 1 / scale).toFixed(3));
    placeView();
  }
  const placeView = () => { vw.style.transform = CAM.follow ? `translate(${-CAM.x}px, ${CAM.oy}px)` : ''; };
  addEventListener('resize', fitStage);
  fitStage();
  // a touch, in the world's own coordinates (the world slides inside the stage while the camera follows him)
  const toWorld = e => { const r = rp.getBoundingClientRect(); return { x: (e.clientX - r.left) / scale + CAM.x, y: (e.clientY - r.top) / scale - CAM.oy + VIEW }; };
  // where an element sits on the stage (the HUD's coordinates)
  const elAt = el => { const r = el.getBoundingClientRect(), b = rp.getBoundingClientRect(); return { x: (r.left - b.left) / scale, y: (r.top - b.top) / scale, w: r.width / scale, h: r.height / scale }; };

  // the sky: dusk, a low sun and the far-off town (the near town is all physics). A bought town brings its own.
  function setSky(art) {
    if (art && art !== 'monster' && window.SHOPART && SHOPART.townSky) {
      try {
        $('#sky').innerHTML = SHOPART.townSky(art).replace(/^<svg[^>]*>/, m => m.replace(/\s(width|height|preserveAspectRatio)="[^"]*"/g, '').replace('<svg', '<svg preserveAspectRatio="none" aria-hidden="true"'));
        return;
      } catch (e) { /* fall back to Monster Town's sky */ }
    }
    const r = ART.rng(7);
    let far = '';
    for (let x = -20; x < DW + 40;) { const w = 50 + r() * 70, h = 120 + r() * 230; far += `<rect x="${x.toFixed(0)}" y="${(GROUND - h).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" fill="#4a2350"/>`; for (let k = 0; k < 4; k++) if (r() < .5) far += `<rect x="${(x + 10 + r() * (w - 24)).toFixed(0)}" y="${(GROUND - h + 16 + r() * (h - 40)).toFixed(0)}" width="8" height="10" fill="#ffb36b" opacity=".5"/>`; x += w + 6; }
    $('#sky').innerHTML = `<svg viewBox="0 0 ${DW} ${DH}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="rpsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1440"/><stop offset=".55" stop-color="#9e3150"/><stop offset=".9" stop-color="#f07a45"/></linearGradient></defs>
      <rect width="${DW}" height="${DH}" fill="url(#rpsky)"/><circle cx="930" cy="470" r="120" fill="#ffcf7a" opacity=".5"/><g opacity=".75">${far}</g></svg>`;
  }
  setSky('monster');
  // the town's colours, block pictures, rubble and sky (Monster Town unless he picked a bought one)
  const SKY_ART = { street: 'granite' };
  function useTown(id) {
    id = TOWNS[id] ? id : 'monster';
    if (id === townNow && sc.textures.exists('b0')) return;
    townNow = id;
    const t = TOWNS[id];
    PAL = t.pal.concat(t.lm || []);
    PAL.forEach((p, i) => { ['b' + i, 'b' + i + 'c'].forEach(k => { if (sc.textures.exists(k)) sc.textures.remove(k); }); blockTex('b' + i, p, false); blockTex('b' + i + 'c', p, true); });
    (emit.debris || []).forEach(e => e.destroy());
    emit.debris = PAL.map(p => emit.bits('shard', { tint: [p.fill, p.side], scale: { min: .6, max: 1.3 } }));
    setSky(SKY_ART[id] || id);
  }

  /* ---------- the round ---------- */
  const R = { burn: new Map(), on: false, item: null, word: null, rung: 2, filled: 0, wrong: 0, queue: [], done: [], powers: [], smashed: 0, chips: 0, end: 0, busy: false, typing: false, needAt: 0, sinceNeed: 0, monster: null };
  function addChips(n) { if (n <= 0) return; STORE.earn(n); R.chips += n; const c = $('#rchips'); if (c) c.textContent = S.chips; }

  /* ---------- Phaser and Matter ---------- */
  let game = null, sc = null, M = null, q = 1, mon = null, foe = null;
  const blocks = new Set(), tiles = new Set();
  const CAT = { world: 1, block: 2, mon: 4, tile: 8 };
  const BW = 58, BH = 46, MW = 130, MH = 220;
  /* ---------- the towns (brief 6): Monster Town, and the towns from the chip shop ----------
     Each has four building colours (pal) and extra colours for its landmark (lm). A landmark is built from blocks that
     hold their shape (pinned) until something hits it; then the whole thing comes loose and falls, and smashes like
     the rest. Made-up towns, with made-up names. */
  const P = (fill, side, win = 0xffe9a3) => ({ fill, side, win });
  const TOWNS = {
    monster: { pal: [P(0x9aa3b2, 0x5f6878), P(0xc9734a, 0x8f4a2e), P(0x6fa3a0, 0x3f6f6c, 0xfff3c4), P(0xd8b25a, 0x9c7a2c, 0xfff3c4)] },
    harbour: { pal: [P(0x9aa0a8, 0x6b7280), P(0x4f7fa0, 0x2f5570, 0xfff3c4), P(0xc0503a, 0x8a3424), P(0xd8c49a, 0xa8946a, 0xfff3c4)],
      lm: [P(0xd8362a, 0xa22216, 0xfff3c4), P(0xf1ead8, 0xc4bca8, 0x8fd3e6), P(0xffd23f, 0xd9a21a, 0xfff8e0), P(0x4a5066, 0x2c3245, 0xffd23f)], landmark: 'lighthouse' },
    prom: { pal: [P(0xf29bb5, 0xc06a86, 0xfff3c4), P(0x8fd6b8, 0x5aa88a, 0xfff3c4), P(0x8fc6f0, 0x5a94c0, 0xfff3c4), P(0xf1e3b0, 0xc4b07a)],
      lm: [P(0xff6e8a, 0xc23a5a, 0xfff3c4), P(0x41a0e0, 0x2a6fa8, 0xfff3c4), P(0xf1ead8, 0xc4bca8, 0xffd23f), P(0xffd23f, 0xd9a21a, 0xfff8e0)], landmark: 'wheel' },
    street: { pal: [P(0xa8aeb8, 0x737a86), P(0x8d939c, 0x5c626c), P(0xb8bcc4, 0x868c96), P(0x6b7280, 0x474c58)],
      lm: [P(0xc9ced8, 0x9aa1ad, 0xffe9a3), P(0x9aa1ad, 0x6b7280, 0xffd23f)], landmark: 'spire' },
    ground: { pal: [P(0x7b5ea6, 0x52407a, 0xfff3c4), P(0x3f8f8a, 0x2a6460, 0xfff3c4), P(0x9aa3b2, 0x5f6878), P(0xd88a3a, 0x9c5e22)],
      lm: [P(0x5f6878, 0x3d4452, 0x9aa3b2), P(0xfff3c4, 0xffd23f, 0xfff8e0), P(0x41a04a, 0x2a6a30, 0xf1ead8), P(0x6a5a7a, 0x4a3e58, 0xb3a9c6)], landmark: 'floodlights' },
    castle: { pal: [P(0xc9b898, 0x988a6a), P(0xb8a888, 0x857858), P(0x9e4a3a, 0x6e2e22, 0xfff3c4), P(0x6f8f5a, 0x4a6a3a, 0xfff3c4)],
      lm: [P(0xd9c9a8, 0xa89878, 0x2a1a12), P(0xc9b898, 0x988a6a, 0x2a1a12), P(0xe0392a, 0xa22216, 0xffd23f)], landmark: 'keep' },
  };
  const NPAL = 4; // ordinary buildings use the first four colours; the rest are the landmark's
  let PAL = TOWNS.monster.pal.slice(), townNow = '';
  const SLOTS = (BOSS ? [{ x: 110 }, { x: 560 }, { x: 735 }] : [{ x: 120 }, { x: 290 }, { x: 700 }, { x: 890 }, { x: 1070 }]).map(s => Object.assign(s, { emptyAt: 0 }));
  const START_X = BOSS ? 320 : 470;
  const emit = {};

  /* ---------- the hit (brief 23, 23-41 A) ----------
     A short freeze on contact (the physics, the tweens and the bits all hold), a white flash on what's hit, a short
     sharp shake that dies away, a star where it lands, and chunks of the block flying. Calm mode and Reduce Motion keep
     the freeze, which is still, and drop the shake, the flashes and the stars. The moves run on their own clock (MC),
     which stops while the picture is frozen. */
  const MC = { t: 0, ev: [] };
  const mcAt = (ms, fn) => { MC.ev.push({ at: MC.t + ms, fn }); };
  const FX = [], BITS = [], FLIES = [];
  let stopUntil = 0, stopped = false, dimRect = null;
  const emitters = () => Object.values(emit).flat().filter(e => e && typeof e.pause === 'function');
  function freeze(ms) {
    if (!sc) return;
    const until = now() + ms;
    if (until <= stopUntil) return;
    stopUntil = until;
    if (stopped) return;
    stopped = true;
    sc.matter.world.pause(); sc.tweens.pauseAll(); emitters().forEach(e => e.pause());
  }
  function unfreeze() { stopped = false; sc.matter.world.resume(); sc.tweens.resumeAll(); emitters().forEach(e => e.resume()); }
  const SHK = { t: 0, dur: 0, amp: 0, ax: 1, ay: 1 };
  function shake(ms, amp, ax = 1, ay = 1) { if (calm()) return; Object.assign(SHK, { t: 0, dur: ms, amp, ax, ay }); }
  // the camera: the keyboard's view, the shake, and (held upright) following him
  function camApply(d) {
    let ox = 0, oy = 0;
    if (SHK.dur) {
      SHK.t += d;
      if (SHK.t >= SHK.dur) SHK.dur = 0;
      else { const k = Math.pow(1 - SHK.t / SHK.dur, 2); ox = (Math.random() * 2 - 1) * SHK.amp * SHK.ax * k; oy = (Math.random() * 2 - 1) * SHK.amp * SHK.ay * k; }
    }
    sc.cameras.main.centerOn(DW / 2 + ox, DH / 2 + VIEW + oy);
  }
  function camFollow(d) {
    if (!CAM.follow || !mon) return;
    // a little ahead of where he faces; it waits until he leaves the middle, so it never swims; a leap looks where he'll land
    const aim = mon.leap ? mon.leap.x1 : mx(), want = clamp(aim - CAM.w / 2 + mon.face * 70, 0, Math.max(0, DW - CAM.w)), dd = want - CAM.x;
    if (Math.abs(dd) > 50 || mon.leap || mon.crouch || CAM.chasing) {
      CAM.chasing = Math.abs(dd) > 4;
      CAM.x += dd * Math.min(1, (calm() ? .07 : .14) * d / 16.7);
      placeView();
    }
  }
  // upright, a chunk he needs that's off the screen gets an arrow at that edge
  let arrowAt = 0;
  function edgeArrow() {
    if (now() - arrowAt < 150) return;
    arrowAt = now();
    const el = $('#edge'); if (!el) return;
    const need = CAM.follow && R.on && !R.typing ? needText() : null;
    const t = need && [...tiles].find(o => !o.caught && o.text === need && o.body);
    // only once it's wholly off the screen, so the arrow never covers it
    const sx = t ? t.body.position.x - CAM.x : 0, half = t ? t.w / 2 + 8 : 0;
    if (!t || (sx > -half && sx < CAM.w + half)) { el.hidden = true; return; }
    el.hidden = false;
    el.classList.toggle('r', sx >= CAM.w);
    el.style.top = clamp(t.body.position.y - VIEW + CAM.oy - 32, 150, CAM.h - 220) + 'px';
  }
  function flashBlock(o, n = 3) { if (calm() || !o.img || !o.img.active) return; o.img.setTintFill(0xffffff); o.flashN = n; }
  function unflash(o) {
    o.flashN = 0; o.img.clearTint();
    const b = R.burn.get(o); if (b && b.lit) o.img.setTint(0xff9a4a, 0xff9a4a, 0xff5a2a, 0xff5a2a);
  }
  const starPts = r => Array.from({ length: 16 }, (_, i) => { const rr = i % 2 ? r * .42 : r; return { x: Math.cos(i * Math.PI / 8) * rr, y: Math.sin(i * Math.PI / 8) * rr }; });
  function star(x, y, r = 40) {
    if (calm() || !sc) return;
    const g = sc.add.graphics().setDepth(33).setPosition(x, y).setRotation(Math.random());
    g.fillStyle(0xffffff, 1).fillPoints(starPts(r), true).lineStyle(5, OUT, 1).strokePoints(starPts(r), true);
    g.fillStyle(0xffd23f, 1).fillPoints(starPts(r * .55), true);
    sc.tweens.add({ targets: g, alpha: 0, scale: 1.3, duration: 200, onComplete: () => g.destroy() });
  }
  function dimTo(v, ms) { if (dimRect) sc.tweens.add({ targets: dimRect, alpha: calm() ? v * .5 : v, duration: ms, ease: 'Sine.InOut' }); }
  // chunks of the block itself (its texture in quarters), flying and bouncing
  function quarters(key, w, h) { const t = sc.textures.get(key); [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([i, j], n) => { if (!t.has('q' + n)) t.add('q' + n, 0, i * w / 2, j * h / 2, w / 2, h / 2); }); }
  function pieces(key, p, v) {
    if (!sc.textures.exists(key) || BITS.length > 80) return;
    for (let i = 0; i < (calm() ? 1 : 3); i++) {
      const im = sc.add.image(p.x + rand(-12, 12), p.y + rand(-10, 10), key, 'q' + (Math.random() * 4 | 0)).setDisplaySize(BW / 2, BH / 2).setDepth(29);
      BITS.push({ im, vx: v.x * .6 + rand(-4, 4), vy: Math.min(v.y, 0) * .6 - rand(3, 8), va: rand(-.3, .3), life: 0, max: rand(1200, 1800) });
    }
  }
  function stepBits(d) {
    const f = d / 16.7;
    for (let i = BITS.length - 1; i >= 0; i--) {
      const b = BITS[i];
      b.life += d; b.vy += .45 * f; b.im.x += b.vx * f; b.im.y += b.vy * f; b.im.rotation += b.va * f;
      if (b.im.y > GROUND - 8) { b.im.y = GROUND - 8; b.vy *= -.35; b.vx *= .7; b.va *= .6; }
      const k = b.life / b.max;
      if (k > .85) b.im.setAlpha((1 - k) / .15);
      if (k >= 1) { b.im.destroy(); BITS.splice(i, 1); }
    }
  }
  const gapAt = {};
  function playGap(name, opts, gap) { const t = now(); if (t - (gapAt[name] || 0) < gap) return; gapAt[name] = t; AUDIO.play(name, opts); }

  function startPhaser() {
    if (game) return Promise.resolve();
    q = Math.min(2, Math.max(1, (window.devicePixelRatio || 1) * scale));
    return new Promise(res => {
      game = new Phaser.Game({
        type: Phaser.AUTO, parent: 'world', transparent: true, banner: false,
        width: Math.round(DW * q), height: Math.round(DH * q),
        scale: { mode: Phaser.Scale.NONE, zoom: 1 / q },
        audio: { noAudio: true },
        input: { keyboard: false, mouse: false, touch: false, gamepad: false },
        physics: { default: 'matter', matter: { gravity: { y: 1.1 }, positionIterations: 10, velocityIterations: 8, debug: false } },
        fps: { target: 60, forceSetTimeOut: /[?&]timer\b/.test(location.search) },
        scene: { key: 'rp', create() { sc = this; build().then(res); }, update(t, d) { step(t, d); } },
      });
    });
  }
  // the camera moves down the world to make room for the keyboard, and back up after
  function view(v, ms = 450) {
    if (!sc) { VIEW = v; return; }
    const st = { v: VIEW };
    if (calm() || !ms) { VIEW = v; sc.cameras.main.centerOn(DW / 2, DH / 2 + v); return; }
    sc.tweens.add({ targets: st, v, duration: ms, ease: 'Quad.InOut', onUpdate: () => { VIEW = st.v; sc.cameras.main.centerOn(DW / 2, DH / 2 + VIEW); } });
  }

  // textures are drawn q times bigger and shown at design size, so they stay sharp on a Retina iPad
  function blockTex(key, pal, cracked) {
    const g = sc.add.graphics(), w = BW * q, h = BH * q, k = q;
    g.fillStyle(pal.fill, 1).fillRect(0, 0, w, h);
    g.fillStyle(pal.side, 1).fillRect(w * .74, 0, w * .26, h);
    g.fillStyle(pal.win, 1).fillRect(9 * k, 11 * k, 12 * k, 14 * k).fillRect(27 * k, 11 * k, 12 * k, 14 * k);
    g.fillStyle(OUT, .25).fillRect(9 * k, 31 * k, 30 * k, 4 * k);
    g.lineStyle(4 * k, OUT, 1).strokeRect(2 * k, 2 * k, w - 4 * k, h - 4 * k);
    if (cracked) {
      g.lineStyle(3 * k, OUT, 1).beginPath();
      g.moveTo(w * .3, 2 * k); g.lineTo(w * .42, h * .35); g.lineTo(w * .3, h * .55); g.lineTo(w * .48, h - 2 * k);
      g.moveTo(w * .42, h * .35); g.lineTo(w * .7, h * .42);
      g.strokePath();
    }
    g.generateTexture(key, w, h); g.destroy();
    quarters(key, w, h);
  }
  // an armoured block: steel plate with rivets (the tower) or stone with a gold band (the town hall)
  function armourTex(key, pal, cracked) {
    const g = sc.add.graphics(), w = BW * q, h = BH * q, k = q;
    g.fillStyle(pal.fill, 1).fillRect(0, 0, w, h);
    g.fillStyle(pal.side, 1).fillRect(w * .78, 0, w * .22, h);
    g.fillStyle(pal.band, 1).fillRect(0, 4 * k, w, 6 * k).fillRect(0, h - 10 * k, w, 6 * k);
    g.fillStyle(pal.win, 1).fillRect(12 * k, 16 * k, 10 * k, 12 * k).fillRect(30 * k, 16 * k, 10 * k, 12 * k);
    g.fillStyle(OUT, 1);
    [[6, 8], [w / k - 8, 8], [6, h / k - 8], [w / k - 8, h / k - 8]].forEach(([x, y]) => g.fillCircle(x * k, y * k, 2.4 * k));
    g.lineStyle(5 * k, OUT, 1).strokeRect(2.5 * k, 2.5 * k, w - 5 * k, h - 5 * k);
    if (cracked) {
      g.lineStyle(3 * k, OUT, 1).beginPath();
      g.moveTo(w * .55, 2 * k); g.lineTo(w * .45, h * .45); g.lineTo(w * .6, h - 2 * k);
      g.strokePath();
    }
    g.generateTexture(key, w, h); g.destroy();
    quarters(key, w, h);
  }
  // a soft blob of flame (white, tinted in the emitter): rings of rising opacity towards the middle
  function flameTex() {
    const g = sc.add.graphics(), r = 18 * q;
    for (let i = 6; i >= 1; i--) g.fillStyle(0xffffff, .16).fillCircle(r, r, r * i / 6);
    g.generateTexture('flame', 2 * r, 2 * r); g.destroy();
  }
  function dotTex(key, r, color) { const g = sc.add.graphics(); g.fillStyle(color, 1).fillCircle(r * q, r * q, r * q); g.generateTexture(key, 2 * r * q, 2 * r * q); g.destroy(); }
  function shardTex() { const g = sc.add.graphics(), k = q; g.fillStyle(0xffffff, 1).lineStyle(2 * k, OUT, 1); g.beginPath(); g.moveTo(0, 0); g.lineTo(16 * k, 4 * k); g.lineTo(6 * k, 14 * k); g.closePath(); g.fillPath(); g.strokePath(); g.generateTexture('shard', 18 * k, 16 * k); g.destroy(); }
  function svgTex(key, svg, w, h) {
    return new Promise(res => {
      const img = new Image();
      img.onload = () => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); if (sc.textures.exists(key)) sc.textures.remove(key); sc.textures.addCanvas(key, c); res(); };
      img.onerror = () => res();
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
  }

  async function build() {
    M = Phaser.Physics.Matter.Matter;
    sc.cameras.main.setZoom(q).centerOn(DW / 2, DH / 2 + VIEW);
    // the street dims a little while a move winds up (under the monster and the move, over the town)
    dimRect = sc.add.rectangle(DW / 2, DH / 2, DW + 800, DH + 1600, 0x0e0618, 1).setAlpha(0).setDepth(15);
    ARM.forEach((p, i) => { armourTex('a' + i, p, false); armourTex('a' + i + 'c', p, true); });
    dotTex('dot', 8, 0xffffff); dotTex('spark', 5, 0xfff3b0); shardTex(); flameTex();
    // the chip shop's moves: a diving gull and a chip (our own little drawings)
    await Promise.all([svgTex('gullbird', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 80"><g stroke="#0b0710" stroke-width="5" stroke-linejoin="round"><path d="M10 40Q40 20 70 34L104 30L76 48Q50 58 18 50Z" fill="#e9ebf2"/><path d="M34 38Q54 4 86 8Q68 24 62 42Z" fill="#8a91ad"/><path d="M98 26L118 33L98 40Z" fill="#f2c230"/><circle cx="90" cy="31" r="3.5" fill="#0b0710" stroke="none"/></g></svg>', 120 * q, 80 * q), svgTex('chipbit', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 50"><rect x="3" y="3" width="14" height="44" rx="3" fill="#ffd23f" stroke="#0b0710" stroke-width="3"/><path d="M8 9V41" stroke="#fff3b8" stroke-width="3"/></svg>', 20 * q, 50 * q)]);
    // the street (deep, so it still fills the screen when the camera moves down for the keyboard)
    const g = sc.add.graphics().setDepth(5);
    g.fillStyle(0x2b2238, 1).fillRect(-50, GROUND, DW + 100, DH - GROUND + TYPE_VIEW + 100);
    g.fillStyle(0x5f6878, 1).fillRect(-50, GROUND, DW + 100, 10);
    g.lineStyle(4, OUT, 1).lineBetween(-50, GROUND, DW + 50, GROUND);
    g.fillStyle(0xffd23f, .8); for (let x = 20; x < DW; x += 120) g.fillRect(x, GROUND + 40, 60, 8);
    sc.matter.add.rectangle(DW / 2, GROUND + 100, DW + 600, 200, { isStatic: true, label: 'ground', friction: 1, collisionFilter: { category: CAT.world } });
    sc.matter.add.rectangle(-30, DH / 2 - 400, 60, DH + 1200, { isStatic: true, label: 'wall', collisionFilter: { category: CAT.world } });
    sc.matter.add.rectangle(DW + 30, DH / 2 - 400, 60, DH + 1200, { isStatic: true, label: 'wall', collisionFilter: { category: CAT.world } });
    const bits = (tex, cfg) => sc.add.particles(0, 0, tex, Object.assign({ emitting: false, gravityY: 900, lifespan: { min: 500, max: 1100 }, speed: { min: 120, max: 420 }, angle: { min: 200, max: 340 }, rotate: { min: 0, max: 360 } }, cfg)).setDepth(30);
    emit.dust = bits('dot', { tint: [0xcfc6dc, 0xa89cbf, 0x8a7da6], gravityY: -40, speed: { min: 30, max: 140 }, angle: { min: 180, max: 360 }, scale: { start: 1.4, end: 0 }, alpha: { start: .8, end: 0 }, lifespan: { min: 400, max: 800 } });
    emit.bits = bits;
    useTown(R.town || 'monster');
    // each new monster's own smash: fog puffs for the Haar, grit for Granite, feathers for the Gull
    emit.fog = bits('dot', { tint: [0xeef3f8, 0xcfd8e2, 0xb8c4d0], gravityY: -30, speed: { min: 40, max: 200 }, angle: { min: 0, max: 360 }, scale: { start: 2.6, end: 0 }, alpha: { start: .85, end: 0 }, lifespan: { min: 500, max: 1000 } });
    emit.grit = bits('shard', { tint: [0x6b7280, 0x9aa1ad, 0xc9ced8, 0x474c58], scale: { min: .4, max: .9 }, speed: { min: 160, max: 480 } });
    emit.feather = bits('dot', { tint: [0xe9ebf2, 0xa3a8c4, 0xffffff], gravityY: 120, speed: { min: 60, max: 260 }, angle: { min: 200, max: 340 }, scale: { start: .9, end: .2 }, lifespan: { min: 600, max: 1200 } });
    emit.steel = bits('shard', { tint: [0x7d8a9c, 0xc9d3e0, 0xffd23f], scale: { min: .7, max: 1.5 }, speed: { min: 200, max: 560 } });
    // FIRE: the breath (one emitter each way), things burning, and the embers that drift up
    const flame = (a0, a1) => sc.add.particles(0, 0, 'flame', { emitting: false, speed: { min: 480, max: 900 }, angle: { min: a0, max: a1 }, lifespan: { min: 380, max: 720 },
      scale: { start: 1.9, end: .5 }, alpha: { start: .95, end: 0 }, tint: [0xfff1a0, 0xffc93a, 0xff8a2a, 0xff4f3a], blendMode: 'ADD', gravityY: -280, rotate: { min: 0, max: 360 } }).setDepth(32);
    emit.fireR = flame(-13, 13); emit.fireL = flame(167, 193);
    emit.burn = sc.add.particles(0, 0, 'flame', { emitting: false, speed: { min: 30, max: 110 }, angle: { min: 245, max: 295 }, lifespan: { min: 420, max: 760 },
      scale: { start: 1.3, end: .2 }, alpha: { start: .9, end: 0 }, tint: [0xffe36e, 0xff9a3a, 0xff4f3a], blendMode: 'ADD', gravityY: -340 }).setDepth(26);
    emit.embers = bits('spark', { tint: [0xffd23f, 0xff9a3a, 0xff5a2a], gravityY: -160, speed: { min: 60, max: 240 }, angle: { min: 230, max: 310 }, scale: { start: 1, end: 0 }, lifespan: { min: 700, max: 1400 } });
    emit.sparks = bits('spark', { tint: [0xffd23f, 0xffffff, 0xff9a3a], speed: { min: 200, max: 520 }, angle: { min: 0, max: 360 }, gravityY: 300, scale: { start: 1, end: 0 }, lifespan: { min: 250, max: 550 } });
    sc.matter.world.on('collisionstart', ev => {
      for (const pr of ev.pairs) {
        const a = pr.bodyA.gch, b = pr.bodyB.gch;
        if (mon && mon.air && !mon.leap && (a === mon || b === mon) && mon.body.velocity.y >= -1 && now() - mon.airAt > 150) land();
        if (a && a.lm && !a.lm.loose && b === mon) loosen(a.lm); else if (b && b.lm && !b.lm.loose && a === mon) loosen(b.lm);
        if (!(a && a.kind === 'blk') && !(b && b.kind === 'blk')) continue;
        const va = pr.bodyA.velocity, vb = pr.bodyB.velocity;
        const imp = Math.hypot(va.x - vb.x, va.y - vb.y);
        if (imp < 6.5) continue;
        const n = imp > 12 ? 2 : 1;
        if (a && a.kind === 'blk') hurt(a, n);
        if (b && b.kind === 'blk') hurt(b, n);
      }
    });
  }

  /* ---------- the town ----------
     Words are the fuel (Rory, after playing: smashing paid better than spelling). So:
     - ordinary blocks break to paws, but paw-smashing pays no chips (brief 23-1: every chip comes from a word);
     - ARMOURED buildings (a steel tower, the town hall) shrug off paws: only a word's power move breaks them, and they
       hold most of the chips;
     - anything a power move breaks pays, and a flattened town stays flat until a word calls in the next street. */
  const ARM = [ // armoured: a steel tower, and the town hall (stone with gold windows)
    { fill: 0x7d8a9c, side: 0x4f5a6a, win: 0x9fd3e6, band: 0xc9d3e0 }, { fill: 0xe0d4b4, side: 0xa89870, win: 0xffd23f, band: 0xffd23f },
  ];
  // per armoured block; one per 8 blocks a power move breaks (a power move is a word's); his paws break blocks for none
  const CHIPS = { armour: 1, powerEvery: 8 };
  function addBlock(x, y, pal, slot, safeMs = 0, armour = false, lm = null, angle = 0) {
    const body = sc.matter.add.rectangle(x, y, BW, BH, { friction: .9, frictionStatic: 1.2, restitution: .02, density: armour ? .006 : .0012, slop: .02,
      collisionFilter: { category: CAT.block, mask: CAT.world | CAT.block | CAT.mon }, label: 'blk' });
    if (angle) M.Body.setAngle(body, angle);
    const img = sc.add.image(x, y, (armour ? 'a' : 'b') + pal).setDisplaySize(BW, BH).setDepth(10).setRotation(angle);
    const o = { kind: 'blk', body, img, pal, slot, hp: armour ? 3 : 2, armour, safe: now() + safeMs, hurtAt: 0, lm };
    body.gch = o;
    blocks.add(o);
    if (lm) { lm.blocks.push(o); M.Body.setStatic(body, true); }
    return o;
  }
  // a landmark holds its shape until anything touches it, then all of it comes loose at once
  function loosen(lm) {
    if (!lm || lm.loose) return;
    lm.loose = true;
    for (const o of lm.blocks) if (blocks.has(o)) M.Body.setStatic(o.body, false);
    if (R.on && !R.toldLandmark) { R.toldLandmark = true; setTimeout(() => { if (R.on && !R.typing) say(`Down comes ${lm.name}.`); }, 300); }
  }
  /* each town's landmark, built from blocks round x (a plot about 260 wide), standing on the street.
     c: column offset in blocks, r: row from the street, pal: colour (4 and up are the town's landmark colours) */
  const LANDMARKS = {
    lighthouse(add) { // the Harbour: a striped tower on a quay, the lamp and a cap on top
      for (let c = -1; c <= 1; c++) add(c, 0, 4 + 3);
      for (let r = 1; r <= 8; r++) for (const c of [-.5, .5]) add(c, r, 4 + (r % 2 ? 0 : 1));
      add(-.5, 9, 4 + 2); add(.5, 9, 4 + 2); add(0, 10, 4 + 3);
    },
    wheel(add) { // the Prom: the big wheel on its stand, with its hub (nine cars round, none overlapping)
      [-1, 0, 1].forEach(c => add(c, 0, 4 + 2)); add(0, 1, 4 + 2);
      const cy = 4.85, rad = 106, n = 9;
      for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2 + Math.PI / 18; add(Math.cos(a) * rad / BW, cy + Math.sin(a) * rad / BH, 4 + (k % 2), a + Math.PI / 2); }
      add(0, cy, 4 + 3);
    },
    spire(add) { // Granite Street: a grey tower and its very spiky spire (the spikes clear of each other)
      for (let r = 0; r <= 6; r++) for (const c of [-.5, .5]) add(c, r, r % 3 === 2 ? 4 + 1 : r % 2 ? 1 : 0);
      for (let r = 7; r <= 9; r++) add(0, r, 4);
      add(-1.35, 7.8, 4 + 1, -.8); add(1.35, 7.8, 4 + 1, .8); add(-1.4, 9.6, 4, -.8); add(1.4, 9.6, 4, .8);
      add(0, 10.35, 4 + 1, Math.PI / 4);
    },
    floodlights(add) { // the Ground: two floodlight pylons with a stand between them
      for (const c of [-1.5, 1.5]) { for (let r = 0; r <= 8; r++) add(c, r, 4); add(c - .5, 9, 4 + 1); add(c + .5, 9, 4 + 1); add(c, 10, 4 + 1); }
      [[-.5, 0], [.5, 0], [0, 1]].forEach(([c, r]) => add(c, r, 4 + (r ? 2 : 3)));
    },
    keep(add) { // the Castle: a square stone keep, battlements, and its flag
      for (let r = 0; r <= 4; r++) for (let c = -1.5; c <= 1.5; c++) add(c, r, 4 + ((r + Math.floor(c + 2)) % 2));
      for (const c of [-1.5, 0, 1.5]) add(c, 5, 4 + 1);
      add(-1.5, 6, 4 + 1); add(-1.5, 7, 4 + 2);
    },
  };
  function addLandmark(i, fromSky) {
    const t = TOWNS[townNow], kind = t && t.landmark;
    if (!kind) return false;
    const s = SLOTS[i], lift = fromSky ? 700 : 0;
    const lm = { blocks: [], loose: false, name: (SHOPDATA.ITEMS.find(x => x.id === townNow) || {}).landmark || 'the landmark' };
    LANDMARKS[kind]((c, r, pal, angle = 0) => addBlock(s.x + c * BW, GROUND - BH / 2 - r * BH - lift, pal, i, fromSky ? 2600 : 900, false, lm, angle));
    if (fromSky) { lm.loose = true; lm.blocks.forEach(o => M.Body.setStatic(o.body, false)); }
    return true;
  }
  // armour: 0 = no, 1 = the steel tower (tall and thin), 2 = the town hall (wide and low)
  function addBuilding(i, fromSky, armour = 0) {
    const s = SLOTS[i];
    const cols = armour === 1 ? 2 : armour === 2 ? 3 : 2 + (Math.random() < .45 ? 1 : 0);
    const rows = armour === 1 ? 7 : armour === 2 ? 4 : 4 + (Math.random() * 5 | 0);
    const pal = armour ? armour - 1 : Math.random() * NPAL | 0;
    const lift = fromSky ? 520 + rows * BH : 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      addBlock(s.x + (c - (cols - 1) / 2) * BW, GROUND - BH / 2 - r * BH - lift, pal, i, fromSky ? 2600 : 900, !!armour);
    }
    if (fromSky) setTimeout(() => { AUDIO.play('stomp', { vol: .6 }); if (!calm()) sc.cameras.main.shake(220, .006); }, 900);
  }
  function removeBlock(o) {
    if (!blocks.has(o)) return;
    blocks.delete(o);
    sc.matter.world.remove(o.body);
    o.img.destroy();
  }
  // src: 'paw' (his own claws and feet), 'impact' (things crashing into each other) or 'power' (a word's power move)
  let clangAt = 0;
  function hurt(o, n, src = 'impact') {
    const t = now();
    if (o.lm && !o.lm.loose && blocks.has(o)) loosen(o.lm);
    if (!blocks.has(o) || t < o.safe || t - o.hurtAt < 120) return;
    if (o.armour && src !== 'power') {
      if (src === 'paw' && t - clangAt > 250) {
        clangAt = t;
        AUDIO.play('hit', { rate: 1.6, vol: .5 });
        emit.sparks.explode(calm() ? 3 : 8, o.body.position.x, o.body.position.y);
        if (!R.toldArmour && R.on && !BOSS) { R.toldArmour = true; say('Armoured. Paws can’t break it. A word’s power can.'); }
      }
      return;
    }
    o.hurtAt = t;
    o.hp -= n;
    if (o.hp <= 0) return breakBlock(o);
    o.img.setTexture((o.armour ? 'a' : 'b') + o.pal + 'c');
  }
  let crumbleAt = 0;
  function breakBlock(o) {
    const p = { x: o.body.position.x, y: o.body.position.y }, v = { x: o.body.velocity.x, y: o.body.velocity.y }, key = o.img.texture.key;
    removeBlock(o);
    pieces(key, p, v);
    (o.armour ? emit.steel : emit.debris[o.pal]).explode(calm() ? 3 : 9, p.x, p.y);
    emit.dust.explode(calm() ? 2 : 6, p.x, p.y);
    if (now() - crumbleAt > 70) { crumbleAt = now(); AUDIO.play('crumble', { rate: rand(.9, 1.3), vol: .55 }); }
    R.smashed++;
    if (R.on || R.finale) {
      // brief 23 (23-44 A): a move breaks far more than it used to, so breaking pays nothing; the chips are the word's
      if (o.armour) { R.armourBroken++; emit.sparks.explode(calm() ? 3 : 10, p.x, p.y); }
      else if (now() < R.powerUntil) R.powerBroken++;
      else R.pawBroken++;
    }
    maybeDrop(p);
  }

  /* ---------- the monsters ----------
     The three he started with are the kaiju, on crab legs. The chip shop's four (brief 6) each play the same, with
     their own look, smash and sound: Gold headbutts, the Haar swipes with fog, Granite slams stone, the Gull pecks. */
  const NEW_MON = {
    gold: { parts: [['Gor', 'don']], glow: '#ffd23f', w: 262, style: 'gold', bob: 6 },
    haar: { parts: [['The'], ['Haar']], glow: '#8ff7ff', w: 290, style: 'haar', float: true, poses: true },
    granite: { parts: [['Gran', 'ite']], glow: '#ffd23f', w: 206, style: 'granite', bob: 3 },
    gull: { parts: [['Co', 'los', 'sal'], ['Gull']], glow: '#ffd23f', w: 268, style: 'gull', poses: true },
  };
  // every monster he can pick (the Boss takes Grumblor out: he's the one you fight)
  function monsterList() {
    const kaiju = BOSS && !weekBoss() ? W.monsters.filter(m => m.id !== 'grumblor') : W.monsters.slice();
    if (window.SHOPDATA && SHOPDATA.weekItems) SHOPDATA.weekItems();
    const bought = window.SHOPDATA ? SHOPDATA.ITEMS.filter(i => i.kind === 'monster' && STORE.shop.owned.includes(i.id) && (NEW_MON[i.id] || i.boss)) : [];
    return kaiju.concat(bought.map(i => Object.assign({ id: i.id, shop: true, name: i.name }, NEW_MON[i.id] || bossMon(i))));
  }
  // a monster's picture in a pose, with its viewBox size and where its feet are (in its own units, from the top)
  // a week's Boss bought as a monster (brief 16, 16-12): its own drawing, in the kaiju frame, with a bob as it walks
  function bossMon(i) {
    const b = WEEK.boss(i.week) || {};
    return { parts: b.parts || [[i.name]], glow: b.glow || '#ffd23f', w: 270, style: 'kaiju', bob: 5, svg: b.svg, walk: b.walk, poses: !!(b.walk && b.walk.length === 2) };
  }
  function monArt(m, pose = 'stand') {
    if (m.svg) return { svg: pose === 'a' && m.walk ? m.walk[0] : pose === 'b' && m.walk ? m.walk[1] : m.svg, w: 540, h: 490, foot: 470 };
    if (!m.shop) return { svg: ART.kaijuSVG(m, 'all', ART.KJ.w, pose), w: ART.KJ.w, h: ART.KJ.h, foot: .96 * ART.KJ.h };
    if (m.id === 'gold') return { svg: ART.gold(420, '0 -26 420 386', { lit: true, wear: STORE.shop.wear.gold }), w: 420, h: 386, foot: 346 + 26 };
    if (m.id === 'granite') return { svg: ART.granite(360), w: 360, h: 480, foot: 470 };
    const sp = SHOPART.MON[m.id], vb = sp.vb.trim().split(/\s+/).map(Number);
    return { svg: SHOPART[m.id](vb[2], pose), w: vb[2], h: vb[3], foot: sp.ground - vb[1] };
  }
  const monPic = (m, w) => { try { if (m.svg) return m.svg.replace(/<svg/, `<svg width="${w}" height="${Math.round(w * 490 / 540)}"`); if (!m.shop) return ART.kaijuSVG(m, 'all', w, 'stand'); return window.SHOPART && SHOPART.monIcon ? SHOPART.monIcon(m.id, w) : monArt(m).svg; } catch (e) { return ''; } };
  async function makeMonster(m) {
    // the kaiju on crab legs (Rory, 2 Dec 2026): standing, each half of the scuttle, and tucked up for a leap.
    // A bought monster has its own walk: frames for the Haar and the Gull, a trot or a heavy plod for Gold and Granite.
    const a0 = monArt(m), dw = m.w || 270, dh = dw * a0.h / a0.w;
    const poses = !m.shop ? [['kj', 'stand'], ['kjA', 'a'], ['kjB', 'b'], ['kjT', 'tuck']] : m.poses ? [['kj', 'stand'], ['kjA', 'a'], ['kjB', 'b']] : [['kj', 'stand']];
    await Promise.all(poses.map(([key, pose]) => svgTex(key, pose === 'stand' ? a0.svg : monArt(m, pose).svg, dw * q, dh * q)));
    const has = k => poses.some(p => p[0] === k);
    const keys = { S: 'kj', A: has('kjA') ? 'kjA' : 'kj', B: has('kjB') ? 'kjB' : 'kj', T: has('kjT') ? 'kjT' : 'kj' };
    const body = sc.matter.add.rectangle(START_X, GROUND - MH / 2 - 2, MW, MH, { inertia: Infinity, friction: .05, frictionAir: .02, density: .02,
      collisionFilter: { category: CAT.mon, mask: CAT.world | CAT.block }, label: 'mon' });
    const img = sc.add.image(START_X, GROUND, 'kj').setDisplaySize(dw, dh).setOrigin(.5, a0.foot / a0.h).setDepth(20);
    mon = { kind: 'mon', body, img, face: 1, tx: null, air: false, airAt: 0, land: null, walkT: 0, m, keys, style: m.style || 'kaiju',
      // the feel (brief 23): his size (HEAT), a squash, a spin, a lift off the street, a tilt, and the glow his word's chunks charge
      bsx: img.scaleX, bsy: img.scaleY, hk: 1, sq: { x: 1, y: 1 }, spin: 1, idy: 0, tilt: 0, glow: 0, aura: 0, hotLoad: false,
      crouch: false, tuck: false, hold: false, leap: null,
      glowImg: sc.add.image(START_X, GROUND - 120, 'flame').setDepth(21).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0) };
    body.gch = mon;
  }
  // the Boss: the week's own (brief 16: its villain, drawn whole in the kaiju frame, weeks/<id>/boss.js), or Grumblor for
  // a week without one; standing on the street, facing the player
  function weekBoss() { return window.WEEK && WEEK.boss ? WEEK.boss() : null; }
  function bossM() {
    const b = weekBoss();
    return b ? { id: 'boss', parts: b.parts, glow: b.glow || '#ffd23f', svg: b.svg } : (W.monsters.find(x => x.id === 'grumblor') || W.monsters[0]);
  }
  // what the cards say about the Boss: Grumblor's own lines, or the week's (its boss.js may give its own, by the same keys)
  function bossSays(k, grumblor, other) { const b = weekBoss(); return b ? ((b.lines || {})[k] || other(b.name)) : grumblor; }
  async function makeFoe() {
    const g = bossM();
    await svgTex('foe', g.svg || ART.kaijuSVG(g, 'all', ART.KJ.w, 'stand'), 330 * q, 330 * q * ART.KJ.h / ART.KJ.w);
    const img = sc.add.image(985, GROUND + 4, 'foe').setDisplaySize(330, 330 * ART.KJ.h / ART.KJ.w).setOrigin(.5, .96).setDepth(18).setFlipX(true);
    foe = { img, m: g, hp: 0, x: 985, sy: img.scaleY };
    if (!calm()) foe.idle = sc.tweens.add({ targets: img, scaleY: img.scaleY * 1.02, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  }
  const mx = () => mon.body.position.x, my = () => mon.body.position.y;
  function face(x) { if (Math.abs(x - mx()) > 6) mon.face = Math.sign(x - mx()); }
  function lunge(x) {
    if (calm()) return;
    const dx = clamp((x - mx()) * .15, -36, 36);
    sc.tweens.add({ targets: mon.img, x: mon.img.x + dx, angle: Math.sign(dx) * 7, duration: 90, yoyo: true, ease: 'Quad.Out' });
  }
  function land() {
    if (!mon.air) return;
    mon.air = false;
    const l = mon.land; mon.land = null;
    AUDIO.play('stomp');
    if (l && l.big) {
      shockwave(mx(), GROUND - 20, l.r || 470, l.belly ? 21 : 17, l.belly ? 3 : 2, 'power');
      if (l.belly) { AUDIO.play('boom'); if (!calm()) sc.tweens.add({ targets: mon.img, scaleY: mon.img.scaleY * .7, scaleX: mon.img.scaleX * 1.2, duration: 160, yoyo: true, hold: 220, ease: 'Quad.Out' }); }
      emit.dust.explode(calm() ? 6 : 26, mx(), GROUND - 6);
      if (!calm()) sc.cameras.main.shake(380, .014);
      return;
    }
    const k = (l && l.k) || 1;
    shockwave(mx(), GROUND - 20, 200, 10 * k, 1, 'paw');
    emit.dust.explode(calm() ? 3 : 12, mx(), GROUND - 6);
    if (!calm()) sc.cameras.main.shake(200, .006);
    if (l && l.at && Math.abs(l.at.x - mx()) < 280) smashAt(l.at, true, k);
  }
  const landSafe = () => { if (mon && mon.air) land(); };
  function hop(vy, landing) {
    if (mon.air) return;
    mon.air = true; mon.airAt = now(); mon.land = landing;
    M.Body.setVelocity(mon.body, { x: mon.body.velocity.x * .3, y: vy });
    setTimeout(landSafe, 2000);
  }
  // the aimed leap (23-45 A): a crouch, the landing marked, about half a second over the buildings (not through them),
  // and he lands where he meant: right beside a building he tapped (then smashes it), or where he tapped the road
  function leapTo(p, k = 1, o = null) {
    if (mon.air || mon.crouch || mon.leap) return;
    const tx = o ? o.body.position.x : p.x, dir = Math.sign(tx - mx()) || mon.face;
    const x1 = clamp(o ? tx - dir * (MW / 2 + BW / 2 + 6) : tx, 70, DW - 70);
    face(tx); mon.tx = null; mon.crouch = true;
    if (!calm()) sc.tweens.add({ targets: mon.sq, y: .8, x: 1.12, duration: 100, ease: 'Quad.Out' });
    AUDIO.play('leap', { vol: .8 });
    const mark = sc.add.graphics().setDepth(9);
    for (let i = 0; i < 14; i += 2) { const a0 = i / 14 * Math.PI * 2, a1 = (i + 1) / 14 * Math.PI * 2; mark.lineStyle(5, 0xffd23f, 1).lineBetween(x1 + Math.cos(a0) * 74, GROUND + 3 + Math.sin(a0) * 15, x1 + Math.cos(a1) * 74, GROUND + 3 + Math.sin(a1) * 15); }
    if (!calm()) sc.tweens.add({ targets: mark, alpha: .45, duration: 180, yoyo: true, repeat: -1 });
    mcAt(110, () => {
      if (!mon) return mark.destroy();
      mon.crouch = false; mon.air = true; mon.airAt = now();
      const d = Math.abs(x1 - mx());
      mon.leap = { x0: mx(), y0: mon.body.position.y, x1, F: clamp(20 + d / 30, 22, 34) * 16.7, t: 0, h: 80 + d * .2, o, k, mark };
      mon.body.collisionFilter.mask = CAT.world;
      if (!calm()) sc.tweens.add({ targets: mon.sq, y: 1.06, x: .95, duration: 120, ease: 'Quad.Out' });
    });
  }
  function stepLeap(d) {
    const L = mon.leap;
    L.t += d;
    const k = Math.min(1, L.t / L.F);
    M.Body.setPosition(mon.body, { x: L.x0 + (L.x1 - L.x0) * k, y: L.y0 - 4 * L.h * k * (1 - k) });
    M.Body.setVelocity(mon.body, { x: 0, y: 0 });
    if (k >= 1) landLeap();
  }
  function landLeap() {
    const L = mon.leap;
    mon.leap = null; mon.air = false;
    mon.body.collisionFilter.mask = CAT.world | CAT.block;
    M.Body.setPosition(mon.body, { x: L.x1, y: L.y0 });
    L.mark.destroy();
    if (!calm()) { mon.sq.y = .72; mon.sq.x = 1.22; sc.tweens.add({ targets: mon.sq, y: 1, x: 1, duration: 260, ease: 'Back.Out' }); }
    freeze(60); shake(130, 9, .4, 1); AUDIO.play('stomp');
    emit.dust.explode(calm() ? 6 : 20, mx(), GROUND - 6);
    shockwave(mx(), GROUND - 20, 170, 9 * L.k, 1, 'paw');
    if (L.o && blocks.has(L.o)) mcAt(80, () => { if (mon && blocks.has(L.o) && !mon.air) pawSmash(L.o, L.k); });
  }
  const REACH = 300;
  const onMon = p => { const b = mon.body.bounds; return p.x > b.min.x - 10 && p.x < b.max.x + 10 && p.y > b.min.y - 40 && p.y < b.max.y; };
  // the building under his thumb: the nearest block within r of the touch (a thumb near one counts as on it)
  function nearBlock(p, r = 60) { let best = null, bd = r; for (const o of blocks) { const d = Math.hypot(o.body.position.x - p.x, o.body.position.y - p.y); if (d < bd) { bd = d; best = o; } } return best; }
  // a paw smash on a building (on the touch: 23-45 A): his lunge, then the contact, frozen a moment, in his own look
  function pawSmash(o, s = 1) {
    if (!mon) return;
    const ox = o.body.position.x, oy = o.body.position.y, dir = Math.sign(ox - mx()) || mon.face;
    mon.tx = null; face(ox); lunge(ox);
    mcAt(60, () => {
      if (!mon) return;
      const p = blocks.has(o) ? { x: o.body.position.x, y: o.body.position.y } : { x: ox, y: oy };
      let hit = 0;
      for (const b of [...blocks]) {
        const d = Math.hypot(b.body.position.x - p.x, b.body.position.y - p.y);
        if (d > 100) continue;
        hit++; flashBlock(b);
        const k = 1 - d / 130;
        push(b, dir * 15 * (.6 + k) * s, -8 * k * s, .4);
        hurt(b, d < 60 ? (s >= 1 ? 3 : 2) : 1, 'paw');
      }
      freeze(55); shake(100, hit ? 7 : 3, 1, .5); star(p.x - dir * BW / 2, p.y, 38);
      styleHit(p, hit, false);
    });
  }
  // the tail whack (23-47 A, behind FLICK): he swings round, the tail sweeps low the way he flicked, and each building it
  // reaches gets a freeze, a thwack and a star and is knocked flying away from him. Paws and tail can't break armour.
  function tailWhack(dir, s = 1) {
    if (!mon) return;
    mon.tx = null; face(mx() + dir * 100);
    if (!calm()) { sc.tweens.add({ targets: mon, spin: .35, duration: 80, ease: 'Quad.Out' }); sc.tweens.add({ targets: mon.sq, y: .92, duration: 80 }); }
    tilt(-dir * 5, 80);
    AUDIO.play('swish', { rate: 1.15, vol: .85 });
    mcAt(90, () => {
      if (!mon) return;
      const cx = mx(), r = 250, ry = 56, dur = calm() ? 220 : 170;
      const gB = sc.add.graphics().setDepth(19), gF = sc.add.graphics().setDepth(31);
      const sw = { t: 0, trail: [], hit: new Set(), first: true, end: 0 };
      const ph = q => dir > 0 ? Math.PI * (1 - EZ.qin(q)) : Math.PI * EZ.qin(q);
      sw.step = d => {
        const k0 = clamp(sw.t / dur, 0, 1);
        sw.t += d;
        const k1 = clamp(sw.t / dur, 0, 1);
        if (!sw.end) for (let u = 1; u <= 4; u++) { const a = ph(k0 + (k1 - k0) * u / 4); sw.trail.push({ x: cx + r * Math.cos(a), y: GROUND - 58 + ry * Math.sin(a), ph: a }); }
        while (sw.trail.length > 26) sw.trail.shift();
        const tx = cx + r * Math.cos(ph(k1));
        if (!sw.end) for (const b of [...blocks]) {
          const bx = b.body.position.x, by = b.body.position.y;
          if (sw.hit.has(b) || (bx - cx) * dir <= 0 || Math.abs(bx - cx) > r + 34 || by < GROUND - 3 * BH - 10 || Math.abs(bx - tx) > 44) continue;
          const col = [...blocks].filter(o => !sw.hit.has(o) && Math.abs(o.body.position.x - bx) < 10 && o.body.position.y >= GROUND - 3 * BH - 10);
          col.forEach(o => sw.hit.add(o));
          if (sw.first) { sw.first = false; freeze(65); shake(110, 9, 1, .4); } else freeze(35);
          playGap('thwack', { rate: rand(.95, 1.1) }, 50);
          star(bx - dir * BW / 2, by, 40);
          for (const o of col) { flashBlock(o); push(o, dir * rand(15, 21) * s, -rand(5, 9) * s, .5); hurt(o, 1, 'paw'); }
          emit.dust.explode(calm() ? 2 : 5, bx, GROUND - 8);
        }
        if (k1 >= 1 && !sw.end) {
          sw.end = sw.t;
          if (!calm()) { sc.tweens.add({ targets: mon, spin: 1, duration: 140 }); sc.tweens.add({ targets: mon.sq, y: 1, duration: 140 }); }
          tilt(0, 140);
        }
        drawSmear(gB, gF, sw.trail, false, sw.end ? clamp(1 - (sw.t - sw.end) / 300, 0, 1) : 1, !sw.end);
        if (sw.end && sw.t - sw.end > 300) { gB.destroy(); gF.destroy(); sw.done = true; }
      };
      FX.push(sw);
    });
  }
  // walking into a building stops him with a bump (he used to shove it slowly along)
  function blockedAhead(dir) {
    const x = mx() + dir * (MW / 2 + BW / 2 + 2);
    for (const o of blocks) { const q2 = o.body.position; if (Math.abs(q2.x - x) < BW / 2 && q2.y > GROUND - MH && Math.hypot(o.body.velocity.x, o.body.velocity.y) < 2) return o; }
    return null;
  }
  let bumpAt = 0;
  function bump(o, dir) {
    if (now() - bumpAt < 600) return;
    bumpAt = now();
    shake(80, 5, 1, .3); AUDIO.play('thwack', { rate: .8, vol: .35 }); push(o, dir * 1.2, 0, .02);
    if (!calm()) { mon.sq.x = .94; sc.tweens.add({ targets: mon.sq, x: 1, duration: 160 }); }
  }

  /* ---------- hitting things ---------- */
  function push(o, vx, vy, spin = .15) {
    if (o.lm && !o.lm.loose) loosen(o.lm);
    const v = o.body.velocity;
    M.Body.setVelocity(o.body, { x: v.x + vx, y: v.y + vy });
    M.Body.setAngularVelocity(o.body, o.body.angularVelocity + rand(-spin, spin));
  }
  function shockwave(x, y, r, pow, dmg, src = 'paw') {
    for (const o of [...blocks]) {
      const dx = o.body.position.x - x, dy = o.body.position.y - y, d = Math.hypot(dx, dy);
      if (d > r) continue;
      const k = 1 - d / r, n = d || 1;
      push(o, dx / n * pow * k * 1.1, dy / n * pow * k * .5 - pow * k * .7, .25);
      if (dmg && k > .25) hurt(o, k > .6 ? dmg : Math.max(1, dmg - 1), src);
    }
    for (const t of tiles) if (t.body && Math.hypot(t.body.position.x - x, t.body.position.y - y) < r) M.Body.setVelocity(t.body, { x: t.body.velocity.x, y: -7 });
  }
  // a paw smash; s is his strength (1 fresh, less when he's tired)
  function smashAt(p, quiet, s = 1) {
    const o = nearBlock(p, 125);
    if (o) return pawSmash(o, s);
    face(p.x); lunge(p.x); styleHit(p, 0, quiet);
  }
  // each monster's own smash: the look and the sound (the kaiju's claws, Gold's horns, the Haar's fog, Granite's stone, the Gull's beak)
  function styleHit(p, hit, quiet) {
    const st = mon.style, few = calm();
    if (st === 'gold') {
      horns(p);
      emit.sparks.explode(few ? 4 : 12, p.x, p.y);
      if (!quiet) { AUDIO.play(hit ? 'hit' : 'whoosh', { vol: hit ? 1 : .5, rate: hit ? .8 : 1 }); if (hit) AUDIO.play('boom', { vol: .35, rate: 1.4 }); }
      if (!few) sc.tweens.add({ targets: mon.img, x: mon.img.x + mon.face * 34, angle: mon.face * 12, duration: 110, yoyo: true, ease: 'Quad.Out' });
    } else if (st === 'haar') {
      emit.fog.explode(few ? 5 : 16, p.x, p.y);
      if (!quiet) AUDIO.play('whoosh', { vol: .9, rate: .65 });
      if (hit && !quiet) AUDIO.play('hit', { vol: .5, rate: .7 });
    } else if (st === 'granite') {
      emit.grit.explode(few ? 5 : 16, p.x, p.y);
      emit.dust.explode(few ? 2 : 8, p.x, p.y);
      if (!quiet) { AUDIO.play('stomp', { vol: .9, rate: 1.25 }); if (hit) AUDIO.play('crumble', { vol: .6, rate: .8 }); }
    } else if (st === 'gull') {
      beak(p);
      emit.feather.explode(few ? 3 : 9, p.x, p.y);
      if (!quiet) { AUDIO.play(hit ? 'hit' : 'whoosh', { vol: hit ? .9 : .5, rate: 1.3 }); AUDIO.play(pick(['squawk1', 'squawk2']), { vol: .5, rate: .8 }); }
    } else {
      claw(p);
      emit.sparks.explode(few ? 4 : 12, p.x, p.y);
      if (!quiet) AUDIO.play(hit ? 'hit' : 'whoosh', { vol: hit ? .9 : .5, rate: rand(.95, 1.1) });
    }
  }
  // Gold's horns: two curved strokes where his head hit; the Gull's peck: a beak-shaped jab
  function horns(p) {
    if (calm()) return;
    const g = sc.add.graphics().setDepth(31);
    for (const k of [-1, 1]) { g.lineStyle(10, OUT, 1).beginPath().arc(p.x - mon.face * 20, p.y + k * 18, 40, -1.2, 1.2, false).strokePath(); g.lineStyle(5, 0xffd23f, 1).beginPath().arc(p.x - mon.face * 20, p.y + k * 18, 40, -1.2, 1.2, false).strokePath(); }
    if (mon.face < 0) g.setScale(-1, 1).setX(2 * p.x);
    sc.tweens.add({ targets: g, alpha: 0, duration: 280, onComplete: () => g.destroy() });
  }
  function beak(p) {
    if (calm()) return;
    const g = sc.add.graphics().setDepth(31), d = mon.face;
    g.fillStyle(OUT, 1).fillTriangle(p.x - d * 70, p.y - 18, p.x - d * 70, p.y + 18, p.x + d * 22, p.y + 2);
    g.fillStyle(0xf2c230, 1).fillTriangle(p.x - d * 62, p.y - 11, p.x - d * 62, p.y + 11, p.x + d * 10, p.y + 2);
    g.fillStyle(0xd8342a, 1).fillCircle(p.x - d * 20, p.y + 6, 5);
    sc.tweens.add({ targets: g, alpha: 0, x: d * 16, duration: 220, onComplete: () => g.destroy() });
  }
  function swipe(dx, dy, s = 1) {
    face(mx() + dx * 100); lunge(mx() + dx * 100);
    const cx = mx() + mon.face * 150, cy = my() - 30;
    let hit = 0;
    for (const o of [...blocks]) {
      if (Math.hypot(o.body.position.x - cx, o.body.position.y - cy) > 175) continue;
      hit++;
      push(o, (dx * 17 + mon.face * 4) * s, (dy * 12 - 5) * s, .35);
      hurt(o, 1, 'paw');
    }
    clawArc(cx, cy, dx, dy);
    if (mon.style === 'haar') emit.fog.explode(calm() ? 6 : 20, cx, cy);
    if (mon.style === 'granite') emit.grit.explode(calm() ? 4 : 12, cx, cy);
    if (mon.style === 'gull') emit.feather.explode(calm() ? 3 : 10, cx, cy);
    AUDIO.play(hit ? 'hit' : 'whoosh', { rate: mon.style === 'haar' ? .7 : mon.style === 'granite' ? .85 : 1.15, vol: .8 });
  }
  function roar() {
    if (mon.style === 'gull') AUDIO.play('squawk3', { rate: .7 }); else if (mon.style === 'haar') AUDIO.play('roar', { rate: .6, vol: .8 }); else AUDIO.play('roar', { rate: mon.style === 'granite' ? .8 : mon.style === 'gold' ? 1.2 : 1 });
    shockwave(mx(), my() - 60, 260, 8, 0);
    hitWord('ROAR!', mx(), my() - 190);
    if (!calm()) { sc.cameras.main.shake(300, .008); sc.tweens.add({ targets: mon.img, scaleX: mon.img.scaleX * 1.08, scaleY: mon.img.scaleY * 1.08, duration: 140, yoyo: true, repeat: 1 }); }
  }
  function claw(p) {
    if (calm()) return;
    const g = sc.add.graphics().setDepth(31);
    for (let i = -1; i <= 1; i++) { g.lineStyle(7, OUT, 1).beginPath().arc(p.x + i * 16, p.y - 20, 44, 1.9, 3.3).strokePath(); g.lineStyle(3.5, 0xffffff, 1).beginPath().arc(p.x + i * 16, p.y - 20, 44, 1.9, 3.3).strokePath(); }
    sc.tweens.add({ targets: g, alpha: 0, duration: 260, onComplete: () => g.destroy() });
  }
  function clawArc(cx, cy, dx, dy) {
    if (calm()) return;
    const g = sc.add.graphics().setDepth(31), a = Math.atan2(dy, dx);
    const col = { haar: 0xdfe6ee, granite: 0xb8bcc4, gold: 0xffd23f, gull: 0xf2c230 }[mon.style] || 0xfff3c4;
    g.lineStyle(14, OUT, 1).beginPath().arc(cx, cy, 120, a - .9, a + .9).strokePath();
    g.lineStyle(7, col, 1).beginPath().arc(cx, cy, 120, a - .9, a + .9).strokePath();
    sc.tweens.add({ targets: g, alpha: 0, duration: 300, onComplete: () => g.destroy() });
  }
  // a one-word hit, in a burst (world coordinates, shown where the camera is)
  function hitWord(text, x, y, ms = 1000) {
    const el = document.createElement('div');
    el.className = 'hitw' + (calm() ? ' still' : '') + (ms > 1000 ? ' long' : '');
    el.textContent = text;
    const lo = CAM.follow ? CAM.x + 160 : 160, hi = CAM.follow ? CAM.x + CAM.w - 160 : DW - 160;
    el.style.left = clamp(x, lo, hi) + 'px'; el.style.top = clamp(y - VIEW, 190 - CAM.oy, (R.typing ? 400 : DH - 120)) + 'px';
    $('#pows').appendChild(el);
    el._t = setTimeout(() => el.remove(), ms);
    return el;
  }
  // the move's name as it lands, with a count of what it hits under it (x12)
  function movePop(text, x, y) { return { el: hitWord(text, x, y, 1600), n: 0, cnt: null }; }
  function countHit() {
    const mv = R.mv && R.mv.pop;
    if (!mv || !mv.el) return;
    mv.n++;
    if (mv.n < 2) return;
    if (!mv.cnt) { mv.cnt = document.createElement('span'); mv.cnt.className = 'hitn'; mv.el.appendChild(mv.cnt); }
    mv.cnt.textContent = '×' + mv.n;
    if (!calm()) { mv.cnt.classList.remove('bump'); void mv.cnt.offsetWidth; mv.cnt.classList.add('bump'); }
    clearTimeout(mv.el._t); mv.el._t = setTimeout(() => mv.el.remove(), 1200);
  }

  /* ---------- power moves: bigger for longer words, and the biggest for a word typed whole ---------- */
  const POWER = n => n <= 2 ? 'stomp' : n === 3 ? 'sweep' : n === 4 ? 'beam' : 'mega';
  const POWER_NAME = { stomp: 'Stomp', sweep: 'Tail sweep', beam: 'Roar beam', mega: 'Mega', fire: 'FIRE', inferno: 'INFERNO', belly: 'Belly flop', dive: 'Gull dive-bomb', storm: 'Chip storm', charge: 'Goat charge' };
  // the moves bought in the chip shop; his pick is what a word sets off after a slip ('' = the usual, by word size)
  const BOUGHT_MOVES = ['belly', 'dive', 'storm', 'charge'];
  const ownMoves = () => BOUGHT_MOVES.filter(k => STORE.shop.owned.includes(k));

  /* ---------- FIRE: right first time (Rory: "fire would be awesome, or something definitely noticeable") ----------
     The monster breathes flame across the street. Everything in the flame catches, burns for a moment and breaks,
     armour too, and whatever it breaks pays double. Three first-go words in a row: INFERNO, fire every way for a few
     seconds. In calm mode there is no shaking and no flashing: the flame stays big and steady instead. */
  function ignite(o, at, dur) {
    if (!blocks.has(o)) return;
    const b = R.burn.get(o);
    if (b && b.at <= at) return;
    R.burn.set(o, { at, until: at + dur, lit: false, puff: 0 });
  }
  function burnStep(t) {
    for (const [o, b] of R.burn) {
      if (!blocks.has(o)) { R.burn.delete(o); continue; }
      const n = now();
      if (n < b.at) continue;
      if (!b.lit) { b.lit = true; o.img.setTint(0xff9a4a, 0xff9a4a, 0xff5a2a, 0xff5a2a); }
      if (n - b.puff > (calm() ? 160 : 70)) { b.puff = n; emit.burn.explode(calm() ? 1 : 2, o.body.position.x + rand(-18, 18), o.body.position.y - 14); }
      if (n >= b.until) { R.burn.delete(o); o.safe = 0; o.hurtAt = 0; hurt(o, 4, 'power'); }
    }
  }
  // the old calls (the Boss, saved powers): FIRE is now the Roar beam on fire
  function fire(dir, { toX, quiet } = {}) { mvBeam(true, 1, () => {}, { dir: dir || sideWithMore(), toX, quiet }); }
  // full HEAT's finisher (23-2; 23-43 A): INFERNO, in the monster's own look, both ways at once and then a ground pound;
  // it takes the town's landmark with everything else
  function inferno(done = () => {}, at = {}) {
    if (!mon || !(R.on || R.finale)) return done();
    R.infernos = (R.infernos || 0) + 1;
    const look = LOOKS[mon.style] || LOOKS.kaiju;
    // at the Boss, over his head as his moves' names are, clear of Gully's line in the middle
    R.mv = { pop: movePop('INFERNO!', at.popX !== undefined ? at.popX : (CAM.follow ? CAM.x + CAM.w / 2 : DW / 2), at.popY || 330) };
    const glow = $('#glow'); if (glow) { glow.classList.remove('on'); void glow.offsetWidth; glow.classList.add('on'); }
    AUDIO.play('roar', { rate: .75 }); AUDIO.play('inhale');
    mon.hold = true; mon.tx = null; mon.aura = 1; mon.hotLoad = true;
    dimTo(.25, 300);
    mcAt(480, () => {
      if (!mon) return;
      AUDIO.play('blast');
      for (const dir of [-1, 1]) {
        const x0 = mx() + dir * 50, y0 = my() - 30;
        jet({ x0, y0, dir, reach: dir > 0 ? DW + 40 - x0 : x0 + 40, speed: 44, w0: 40, w1: 200, lit: true, cols: look.jet, bits: look.bits, burn: look.burn, hold: 700, name: null,
          onFoe: at.onFoe && (at.foeX - x0) * dir > 0 ? at.onFoe : undefined, foeX: at.foeX });
      }
    });
    mcAt(1700, () => { if (mon) mvStomp(true, 1.2, () => {}, true, at.onFoe2 ? { onFoe: at.onFoe2, foeX: at.foeX } : {}); });
    mcAt(3800, () => { const gl = $('#glow'); if (gl) gl.classList.remove('on'); });
    mcAt(4300, () => { if (mon) { mon.hold = false; mon.aura = 0; mon.hotLoad = false; } dimTo(0, 300); done(); });
  }
  // HEAT (23-2; 23-43 A): three steps, a step for each first go; a slip or a miss cools it a step
  const HEAT_MAX = 3;
  function drawHeat() {
    const el = $('#rcombo'); if (!el) return;
    el.querySelectorAll('i').forEach((p, k) => p.classList.toggle('on', k < (R.heat || 0)));
    el.classList.toggle('full', (R.heat || 0) >= HEAT_MAX);
  }
  // a word's move: its size picks it (POWER), right first go lights it (23-40 A); done() once it has settled
  function unleash(kind, { lit = false, done = () => {} } = {}) {
    if (!mon) return done();
    if (kind && typeof kind === 'object') { lit = !!kind.lit; kind = kind.k; }
    if (kind === 'fire') { kind = 'beam'; lit = true; }
    if (kind === 'inferno') return inferno(done);
    R.mv = { pop: null };
    // whatever breaks in the next few seconds was broken by the word (counted on the end card; it pays nothing now)
    R.powerUntil = Math.max(R.powerUntil || 0, now() + 4000);
    if (lit) R.fireUntil = Math.max(R.fireUntil || 0, now() + 4000);
    const k = 1 + .12 * (R.heat || 0);
    if (kind === 'stomp') return mvStomp(lit, k, done);
    if (kind === 'sweep') return mvSweep(lit, k, done);
    if (kind === 'beam') return mvBeam(lit, k, done);
    if (kind === 'mega') return mvBeam(lit, k, () => mvStomp(lit, k, done));
    // the chip shop's moves, after a slip, as they were (their rebuild comes with the Boss V2); then the next word
    const T = { belly: 1700, dive: 2000, storm: 2200, charge: 1900 }[kind] || 1500;
    const f = { belly: bellyFlop, dive: diveBomb, storm: chipStorm, charge: goatCharge }[kind];
    if (f) f(); else hop(-12, { big: true, r: 480 });
    mcAt(T, done);
  }
  /* ---------- the chip shop's moves (brief 6) ---------- */
  // Belly flop: up, and down flat on his belly: a big ground slam
  function bellyFlop() {
    hitWord('FLOP!', mx(), my() - 210);
    AUDIO.play('roar', { rate: .9, vol: .7 });
    hop(-14, { big: true, r: 640, belly: true });
  }
  // Gull dive-bomb: Gully calls in the gulls, and they strike one side of the street
  function diveBomb() {
    const dir = sideWithMore();
    hitWord('DIVE!', mx() + dir * 200, my() - 210);
    AUDIO.play('squawk3'); setTimeout(() => AUDIO.play('squawk1', { rate: 1.2 }), 180);
    const targets = [...blocks].filter(o => (o.body.position.x - mx()) * dir > 40).sort(() => Math.random() - .5).slice(0, calm() ? 4 : 7);
    if (!targets.length) for (let k = 0; k < 4; k++) targets.push({ body: { position: { x: mx() + dir * rand(200, 600), y: GROUND - 20 } } });
    targets.forEach((o, k) => setTimeout(() => {
      if (!sc) return;
      const tx = o.body.position.x, ty = o.body.position.y;
      const gl = sc.add.image(tx - dir * 260, ty - 520, 'gullbird').setDisplaySize(84, 56).setDepth(33).setFlipX(dir < 0).setAngle(dir * 35);
      sc.tweens.add({ targets: gl, x: tx, y: ty, duration: calm() ? 520 : 360, ease: 'Quad.In', onComplete: () => {
        shockwave(tx, ty, 120, 13, 3, 'power');
        emit.feather.explode(calm() ? 3 : 10, tx, ty);
        AUDIO.play('hit', { rate: 1.3, vol: .7 });
        sc.tweens.add({ targets: gl, x: tx + dir * 300, y: ty - 420, angle: -dir * 30, duration: 500, ease: 'Quad.Out', onComplete: () => gl.destroy() });
      } });
    }, k * (calm() ? 260 : 160)));
  }
  // Chip storm: it rains chips across the whole street, hard
  function chipStorm() {
    hitWord('CHIPS!', DW / 2, 300);
    AUDIO.play('whoosh', { rate: .7 });
    const n = calm() ? 16 : 34;
    for (let k = 0; k < n; k++) setTimeout(() => {
      if (!sc) return;
      const x = rand(60, DW - 60);
      let top = GROUND - 12;
      for (const o of blocks) if (Math.abs(o.body.position.x - x) < 34) top = Math.min(top, o.body.position.y - BH / 2);
      const c = sc.add.image(x, -40 + VIEW, 'chipbit').setDisplaySize(20, 50).setDepth(33).setAngle(rand(-40, 40));
      sc.tweens.add({ targets: c, y: top, duration: calm() ? 700 : 480, ease: 'Quad.In', onComplete: () => {
        shockwave(x, top + 10, 78, 8, 2, 'power');
        emit.sparks.explode(calm() ? 1 : 4, x, top);
        if (k % 3 === 0) AUDIO.chip();
        c.destroy();
      } });
    }, k * (1700 / n));
  }
  // Goat charge: Gold runs the length of the street, through everything in his way
  function goatCharge() {
    const dir = sideWithMore(), x0 = dir > 0 ? -160 : DW + 160, x1 = dir > 0 ? DW + 160 : -160;
    hitWord('CHARGE!', DW / 2, 300);
    AUDIO.play('whoosh', { rate: .8 }); AUDIO.play('stomp', { vol: .6 });
    const g = sc.add.image(x0, GROUND + 4, 'goatrun').setDisplaySize(200, 184).setOrigin(.5, .96).setDepth(21).setFlipX(dir < 0);
    const st = { x: x0 }, hitSet = new Set();
    sc.tweens.add({ targets: st, x: x1, duration: calm() ? 1700 : 1150, ease: 'Linear', onUpdate: () => {
      g.x = st.x; if (!calm()) g.y = GROUND + 4 - Math.abs(Math.sin(st.x / 40)) * 10;
      for (const o of [...blocks]) {
        // he hits the bottom of everything (about five storeys); what's above comes down on its own
        if (hitSet.has(o) || Math.abs(o.body.position.x - st.x) > 70 || o.body.position.y < GROUND - 240) continue;
        hitSet.add(o);
        push(o, dir * rand(12, 17), -rand(5, 10), .5);
        hurt(o, 2, 'power');
      }
    }, onComplete: () => g.destroy() });
    if (!calm()) sc.cameras.main.shake(1000, .008);
  }
  function sideWithMore() { let l = 0, r = 0; for (const o of blocks) (o.body.position.x < mx() ? l++ : r++); return r >= l ? 1 : -1; }
  /* ---------- the word moves (brief 23, 23-40 to 23-42) ----------
     Each winds up, then hits each thing as it gets there. Lit (right first go) is FIRE: the same move on fire, bigger. */
  const FIRE_COLS = [OUT, 0xff4f3a, 0xff9a3a, 0xffd23f, 0xfff6c8];
  const LOOKS = { // INFERNO in each monster's own look (23-43 A)
    kaiju: { jet: FIRE_COLS, bits: null, burn: true },
    gold: { jet: [OUT, 0xb8860b, 0xffd23f, 0xfff3b0, 0xffffff], bits: 'sparks', burn: false },
    haar: { jet: [OUT, 0x8fa3b8, 0xcfd8e2, 0xeef3f8, 0xffffff], bits: 'fog', burn: false },
    granite: { jet: [OUT, 0x474c58, 0x6b7280, 0x9aa1ad, 0xc9ced8], bits: 'grit', burn: false },
    gull: { jet: [OUT, 0xa3a8c4, 0xe9ebf2, 0xffffff, 0xf2c230], bits: 'feather', burn: false },
  };
  const EZ = { qin: k => k * k, qout: k => 1 - (1 - k) * (1 - k), qio: k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2 };
  const tilt = (deg, ms) => { if (!calm()) sc.tweens.add({ targets: mon, tilt: deg, duration: ms, ease: 'Quad.Out' }); };
  function mouthGlow(p, ms, lit) {
    const im = sc.add.image(p.x, p.y, 'flame').setDepth(32).setBlendMode(Phaser.BlendModes.ADD).setTint(lit ? 0xffaa3c : 0xd8ff6b).setScale(.3);
    sc.tweens.add({ targets: im, scale: 2.6, duration: ms, ease: 'Quad.In' });
    mcAt(ms + 60, () => im.destroy());
  }
  function inhaleBits(p, lit) {
    if (calm()) return;
    for (let i = 0; i < 18; i++) {
      const a = Math.random() * Math.PI * 2, r = rand(150, 260);
      const im = sc.add.image(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, 'spark').setDepth(32).setBlendMode(Phaser.BlendModes.ADD).setTint(lit ? 0xffd23f : 0xd8ff6b).setDisplaySize(10, 10);
      sc.tweens.add({ targets: im, x: p.x, y: p.y, duration: rand(320, 460), ease: 'Quad.In', onComplete: () => im.destroy() });
    }
  }
  // the travelling jet: FIRE (lit) or the plain Roar beam, hitting each thing as its front gets there
  function jet(o) {
    const j = Object.assign({ front: o.x0, tail: o.x0, st: 'out', hit: new Set(), first: true, g: sc.add.graphics().setDepth(31), foeHit: false, holdT: 0 }, o);
    j.cols = j.cols || (j.lit ? FIRE_COLS : [OUT, Phaser.Display.Color.HexStringToColor(mon.m.glow || '#d8ff6b').color, 0xffffff]);
    if (j.burn === undefined) j.burn = j.lit;
    j.hw = x => (j.w0 + (j.w1 - j.w0) * clamp((x - j.x0) * j.dir / j.reach, 0, 1)) / 2;
    const bitsAt = (x, y, n) => {
      if (calm()) return;
      if (j.bits && emit[j.bits]) emit[j.bits].explode(n, x, y);
      else if (j.lit) (j.dir > 0 ? emit.fireR : emit.fireL).explode(n, x, y);
    };
    j.step = d => {
      const f = d / 16.7;
      if (j.st === 'out') {
        j.front += j.dir * j.speed * f;
        if ((j.front - j.x0) * j.dir >= j.reach) { j.front = j.x0 + j.dir * j.reach; j.st = 'hold'; }
        for (const b of [...blocks]) {
          if (j.hit.has(b)) continue;
          const bx = b.body.position.x, by = b.body.position.y, dd = (bx - j.x0) * j.dir;
          if (dd < 0 || dd > j.reach || (bx - BW / 2 * j.dir - j.front) * j.dir > 0 || Math.abs(by - j.y0) > j.hw(bx) + BH * .45) continue;
          j.hit.add(b); jetHit(j, b);
        }
        if (j.onFoe && !j.foeHit && (j.front - j.foeX) * j.dir >= 0) { j.foeHit = true; j.onFoe(j); }
        bitsAt(rand(Math.min(j.tail, j.front), Math.max(j.tail, j.front)), j.y0 + rand(-20, 20), 2);
      } else if (j.st === 'hold') {
        j.holdT += d;
        if (Math.random() < .6) bitsAt(rand(Math.min(j.tail, j.front), Math.max(j.tail, j.front)), j.y0 + rand(-20, 20), 1);
        if (j.holdT >= j.hold) j.st = 'off';
      } else {
        j.tail += j.dir * j.speed * 1.5 * f;
        if ((j.tail - j.front) * j.dir >= 0) { j.g.destroy(); j.done = true; return; }
      }
      drawJet(j);
    };
    FX.push(j);
    return j;
  }
  function drawJet(j) {
    const g = j.g, a = Math.min(j.tail, j.front), b = Math.max(j.tail, j.front), t = now();
    g.clear();
    if (b - a < 2) return;
    const N = 22, wob = (x, k) => j.lit && !calm() ? Math.sin(x / 23 + t / 40 + k) * 7 + Math.sin(x / 9 - t / 25 + k) * 3 : 0;
    const band = (sc2, col, extra = 0) => {
      const pts = [];
      for (let i = 0; i <= N; i++) { const x = a + (b - a) * i / N; pts.push({ x, y: j.y0 - j.hw(x) * sc2 - extra + wob(x, 0) * sc2 }); }
      for (let i = N; i >= 0; i--) { const x = a + (b - a) * i / N; pts.push({ x, y: j.y0 + j.hw(x) * sc2 + extra + wob(x, 2) * sc2 }); }
      g.fillStyle(col, 1).fillPoints(pts, true);
      const xf = j.dir > 0 ? b : a;
      g.fillCircle(xf, j.y0, (j.hw(xf) * sc2 + extra) * 1.08);
    };
    const C = j.cols;
    band(1, C[0], 6); band(1, C[1]);
    if (C.length > 3) { band(.74, C[2]); band(.48, C[3]); band(.2, C[4]); } else band(.35, C[2]);
  }
  function jetHit(j, b) {
    if (j.first) { j.first = false; freeze(95); shake(170, 15, 1, .6); if (j.name) R.mv.pop = movePop(j.name, mx() + j.dir * 230, my() - 220); }
    else freeze(32);
    countHit();
    playGap(j.lit ? 'boom' : 'hit', { vol: .6, rate: rand(.95, 1.15) }, 90);
    flashBlock(b);
    star(b.body.position.x - j.dir * BW / 2, b.body.position.y, 34);
    push(b, j.dir * rand(10, 18) * (j.lit ? 1 : .7), -rand(4, 9), .4);
    // on contact it cracks, flashes and flies; lit, it's on fire and bursts a moment later (the old FIRE's breaks came
    // up to 1.5 s late with no contact at all); INFERNO in a look without fire breaks it there and then
    hurt(b, j.lit && !j.burn ? 3 : 1, 'power');
    if (j.lit && j.burn && blocks.has(b)) ignite(b, now(), rand(220, 480));
  }
  // Roar beam (4 chunks); lit, it's FIRE: a breath in, then a jet down the street
  function mvBeam(lit, k, done, { dir = sideWithMore(), toX, onFoe, quiet } = {}) {
    face(mx() + dir * 100); mon.tx = null; mon.hold = true;
    const mouth = () => ({ x: mx() + dir * 50, y: my() - 30 });
    AUDIO.play(lit ? 'inhale' : 'roar', lit ? { vol: 1 } : { rate: 1.15, vol: .7 });
    tilt(-dir * 7, 460);
    if (!calm()) sc.tweens.add({ targets: mon.sq, x: 1.06, y: 1.04, duration: 460, ease: 'Quad.Out' });
    mouthGlow(mouth(), 480, lit); inhaleBits(mouth(), lit); dimTo(.22, 300);
    mcAt(480, () => {
      if (!mon) return;
      tilt(dir * 4, 90);
      if (!calm()) sc.tweens.add({ targets: mon.sq, x: 1, y: 1, duration: 120 });
      AUDIO.play(lit ? 'blast' : 'strike', lit ? {} : { rate: .8 });
      const o = mouth();
      const reach = toX !== undefined ? Math.max(120, (toX - o.x) * dir) : lit ? (dir > 0 ? DW + 40 - o.x : o.x + 40) : 520 * k;
      jet({ x0: o.x, y0: o.y, dir, reach, speed: lit ? 44 : 36, w0: (lit ? 34 : 26) * k, w1: (lit ? 170 : 70) * k, lit, hold: lit ? 600 : 340, name: quiet ? null : lit ? 'FIRE!' : 'BEAM!', onFoe, foeX: toX });
    });
    mcAt(1350, () => { dimTo(0, 350); tilt(0, 300); });
    mcAt(1900, () => { if (mon) { mon.hold = false; mon.aura = 0; mon.glow = 0; } done(); });
  }
  // the beam on its own (the Boss's slip)
  function beam(dir, quiet, toX) { mvBeam(false, 1, () => {}, { dir, toX, quiet }); }
  // Tail sweep's gust in the Boss fight: a low, fast rush of air (on fire, after a first go) along the street to him
  function gust(x0, lit, at) {
    AUDIO.play('swish', { rate: .8 });
    jet({ x0, y0: GROUND - 58, dir: 1, reach: Math.max(120, at.foeX - x0), speed: 46, w0: 18, w1: lit ? 90 : 60, lit, hold: 160, name: null,
      cols: lit ? null : [OUT, 0xcfd8e2, 0xffffff], onFoe: at.onFoe, foeX: at.foeX });
  }
  // Tail sweep (3 chunks): a crouch and a turn, then the tail whips all the way round, low; lit, it's on fire and reaches further
  function mvSweep(lit, k, done, opt = {}) {
    const cx = mx(), rx = (lit ? 400 : 290) * k, ry = 70, dur = calm() ? 600 : 520, floors = lit ? 3 : 2;
    mon.tx = null; mon.hold = true;
    if (!calm()) sc.tweens.add({ targets: mon.sq, y: .86, x: 1.08, duration: 220, ease: 'Quad.Out' });
    tilt(-6, 220); dimTo(.16, 260); AUDIO.play('swish', { rate: .7, vol: .35 });
    if (lit) emit.burn.explode(calm() ? 3 : 10, cx - 90, GROUND - 40);
    mcAt(300, () => {
      if (!mon) return;
      AUDIO.play('swish');
      const gB = sc.add.graphics().setDepth(19), gF = sc.add.graphics().setDepth(31);
      const sw = { t: 0, trail: [], hit: new Set(), first: true, end: 0 };
      const at = q => -Math.PI / 2 - EZ.qio(q) * Math.PI * 2;
      sw.step = d => {
        const k0 = clamp(sw.t / dur, 0, 1);
        sw.t += d;
        const k1 = clamp(sw.t / dur, 0, 1);
        if (!sw.end) for (let u = 1; u <= 4; u++) { const ph = at(k0 + (k1 - k0) * u / 4); sw.trail.push({ x: cx + rx * Math.cos(ph), y: GROUND - 58 + ry * Math.sin(ph), ph }); }
        while (sw.trail.length > 30) sw.trail.shift();
        const ph = at(k1), tx = cx + rx * Math.cos(ph), ty = GROUND - 58 + ry * Math.sin(ph);
        if (!calm() && !sw.end) { const c = Math.cos(EZ.qio(k1) * Math.PI * 2); mon.spin = (Math.sign(c) || 1) * Math.max(.2, Math.abs(c)); }
        if (lit && !calm() && !sw.end) emit.burn.explode(1, tx, ty);
        if (!sw.end) for (const b of [...blocks]) {
          const bx = b.body.position.x, by = b.body.position.y;
          if (sw.hit.has(b) || Math.abs(bx - cx) > rx + 34 || by < GROUND - floors * BH - 10 || Math.abs(bx - tx) > 44) continue;
          const col = [...blocks].filter(o => !sw.hit.has(o) && Math.abs(o.body.position.x - bx) < 10 && o.body.position.y >= GROUND - floors * BH - 10);
          col.forEach(o => sw.hit.add(o));
          const out = Math.sign(bx - cx) || 1;
          if (sw.first) { sw.first = false; freeze(85); shake(150, 13, 1, .4); if (!opt.quiet) R.mv.pop = movePop('SWEEP!', mx(), my() - 200); } else freeze(40);
          playGap('thwack', { rate: rand(.9, 1.1) }, 50);
          star(bx - out * BW / 2, by, 40);
          for (const o of col) { countHit(); flashBlock(o); push(o, out * rand(13, 19) * (lit ? 1.15 : .85) * k, -rand(6, 11), .5); hurt(o, 1, 'power'); if (lit && blocks.has(o)) ignite(o, now(), rand(250, 500)); }
          emit.dust.explode(calm() ? 2 : 6, bx, GROUND - 8);
        }
        // the Boss V2: as the tail comes round to the front, it throws a low gust along the street to him
        if (opt.onFoe && !sw.gust && k1 >= .62) { sw.gust = true; gust(cx + rx, lit, opt); }
        if (k1 >= 1 && !sw.end) { sw.end = sw.t; mon.spin = 1; }
        drawSmear(gB, gF, sw.trail, lit, sw.end ? clamp(1 - (sw.t - sw.end) / 300, 0, 1) : 1, !sw.end);
        if (sw.end && sw.t - sw.end > 300) { gB.destroy(); gF.destroy(); sw.done = true; }
      };
      FX.push(sw);
      if (!calm()) sc.tweens.add({ targets: mon.sq, y: 1, x: 1, duration: 160 });
      tilt(0, 160);
      if (lit) fireRing(cx, rx);
    });
    mcAt(900, () => { dimTo(0, 400); if (mon) { mon.hold = false; emit.dust.explode(calm() ? 4 : 12, mx(), GROUND - 6); } });
    mcAt(1700, () => { if (mon) { mon.aura = 0; mon.glow = 0; } done(); });
  }
  function drawSmear(gB, gF, tr, lit, fade, tip) {
    gB.clear(); gF.clear();
    if (tr.length < 2 || fade <= 0) return;
    for (let i = 1; i < tr.length; i++) {
      const p0 = tr[i - 1], p1 = tr[i], front = Math.sin(p1.ph) >= 0, g = front ? gF : gB;
      const w = 8 + 46 * Math.pow(i / tr.length, .8), a = fade * (front ? 1 : .55);
      [[w + 10, OUT], [w, lit ? 0xff9a3a : 0xfff3c4], [w * .4, lit ? 0xffe36e : 0xffffff]].forEach(([lw, col]) => {
        g.lineStyle(lw, col, a).lineBetween(p0.x, p0.y, p1.x, p1.y);
        g.fillStyle(col, a).fillCircle(p1.x, p1.y, lw / 2);
      });
    }
    if (!tip) return;
    const t = tr[tr.length - 1], pr = tr[tr.length - 2], g = Math.sin(t.ph) >= 0 ? gF : gB, an = Math.atan2(t.y - pr.y, t.x - pr.x);
    const P = (x, y) => ({ x: t.x + Math.cos(an) * x - Math.sin(an) * y, y: t.y + Math.sin(an) * x + Math.cos(an) * y });
    const pts = [P(30, 0), P(-12, -20), P(-4, 0), P(-12, 20)];
    g.fillStyle(lit ? 0xff7a2a : Phaser.Display.Color.HexStringToColor(mon.m.glow || '#7fc24a').color, 1).fillPoints(pts, true).lineStyle(4, OUT, 1).strokePoints(pts, true);
  }
  function fireRing(cx, rx) {
    const g = sc.add.graphics().setDepth(9), f = { t: 0 };
    f.step = d => {
      f.t += d;
      const k = clamp(f.t / 700, 0, 1);
      if (!calm() && Math.random() < .9) { const a = Math.random() * Math.PI * 2; emit.burn.explode(1, cx + Math.cos(a) * rx * rand(.5, 1), GROUND - 6 + Math.sin(a) * 30); }
      g.clear().fillStyle(0xff7a2a, .35 * (1 - k)).fillEllipse(cx, GROUND - 6, rx * 2, 52);
      if (k >= 1) { g.destroy(); f.done = true; }
    };
    FX.push(f);
  }
  // Stomp (2 chunks): a crouch, a leap right off the top of the screen (only his shadow shows), the slam, cracks in the
  // road, and a shock wave along the street that bounces each building as it gets there; lit, the wave is fire
  function mvStomp(lit, k, done, quiet, at = {}) {
    const H = lit ? 900 : 820, x = mx();
    mon.tx = null; mon.hold = true;
    if (!calm()) sc.tweens.add({ targets: mon.sq, y: .76, x: 1.16, duration: 190, ease: 'Quad.Out' });
    dimTo(.14, 200);
    const shadow = sc.add.ellipse(x, GROUND + 3, 240, 28, OUT, .45).setDepth(9).setVisible(false);
    const sh = { step: () => { if (!shadow.active) { sh.done = true; return; } shadow.scaleX = 1 - Math.min(1, -mon.idy / 700) * .65; } };
    FX.push(sh);
    mcAt(200, () => {
      if (!mon) return;
      mon.tuck = true; AUDIO.play('leap'); shadow.setVisible(true);
      sc.tweens.add({ targets: mon, idy: -H, duration: 300, ease: 'Quad.Out' });
      if (!calm()) sc.tweens.add({ targets: mon.sq, y: 1.08, x: .93, duration: 120 });
    });
    mcAt(520, () => AUDIO.play('drop'));
    mcAt(640, () => {
      if (!mon) return;
      sc.tweens.add({ targets: mon, idy: 0, duration: 150, ease: 'Quad.In' });
      if (!calm()) sc.tweens.add({ targets: mon.sq, y: 1.18, x: .88, duration: 150 });
    });
    mcAt(790, () => {
      shadow.destroy();
      if (!mon) return;
      mon.tuck = false; mon.idy = 0;
      if (!calm()) { mon.sq.y = .64; mon.sq.x = 1.32; sc.tweens.add({ targets: mon.sq, y: 1, x: 1, duration: 320, ease: 'Back.Out' }); }
      freeze(120); shake(240, 19, .45, 1); AUDIO.play('slam');
      if (!quiet) R.mv.pop = movePop('STOMP!', x, my() - 210);
      countHit();
      if (!calm()) { const e = sc.add.ellipse(x, GROUND - 4, 120, 36).setStrokeStyle(14, 0xffffff, 1).setDepth(32); sc.tweens.add({ targets: e, scaleX: 3.6, scaleY: 2.2, alpha: 0, duration: 230, onComplete: () => e.destroy() }); }
      cracks(x, (lit ? 470 : 300) * k, lit);
      emit.dust.explode(calm() ? 10 : 44, x, GROUND - 6);
      if (lit) emit.burn.explode(calm() ? 6 : 24, x, GROUND - 10);
      const reach = (lit ? 680 : 440) * k;
      wave(x, at.onFoe ? Math.max(reach, Math.abs(at.foeX - x) + 60) : reach, lit, at);
    });
    mcAt(1300, () => { dimTo(0, 400); if (mon) mon.hold = false; });
    mcAt(2100, () => { if (mon) { mon.aura = 0; mon.glow = 0; } done(); });
  }
  function cracks(x, len, lit) {
    const g = sc.add.graphics().setDepth(6);
    for (const s2 of [-1, 1]) {
      const pts = [{ x, y: GROUND + 10 }];
      let cx = x;
      while (Math.abs(cx - x) < len) { cx += s2 * rand(28, 52); pts.push({ x: cx, y: GROUND + 10 + rand(-6, 6) }); }
      g.lineStyle(9, OUT, 1).strokePoints(pts, false).lineStyle(3.5, lit ? 0xff9a3a : 0x6b5a7a, 1).strokePoints(pts, false);
    }
    mcAt(1200, () => sc.tweens.add({ targets: g, alpha: 0, duration: 500, onComplete: () => g.destroy() }));
  }
  function wave(x, reach, lit, at = {}) {
    const g = sc.add.graphics().setDepth(9), w = { r: 50, hit: new Set() };
    w.step = d => {
      w.r += 24 * d / 16.7;
      // the Boss V2: the wave reaches his feet
      if (at.onFoe && !w.foeHit && w.r >= Math.abs(at.foeX - x) - 110) { w.foeHit = true; at.onFoe(); }
      if (!calm()) for (const s2 of [-1, 1]) { emit.dust.explode(1, x + s2 * w.r, GROUND - 6); if (lit) emit.burn.explode(1, x + s2 * w.r, GROUND - 12); }
      const cols = new Map();
      for (const b of blocks) {
        if (w.hit.has(b)) continue;
        const bx = b.body.position.x, dd = Math.abs(bx - x);
        if (dd > w.r || dd > reach) continue;
        const key = Math.round(bx / 12);
        if (!cols.has(key)) cols.set(key, []);
        cols.get(key).push(b);
      }
      for (const col of cols.values()) {
        const bx = col[0].body.position.x, kk = 1 - Math.abs(bx - x) / reach * .55, out = Math.sign(bx - x) || 1;
        col.sort((a, b) => b.body.position.y - a.body.position.y);
        col.forEach((b, i) => {
          w.hit.add(b); countHit(); flashBlock(b, 2);
          push(b, out * rand(1.5, 4) * kk, -(lit ? 13 : 8.5) * kk * rand(.85, 1.15) - i * .4, .35);
          if (i === 0) hurt(b, lit ? 2 : 1, 'power');
          if (lit && i < 2 && blocks.has(b)) ignite(b, now(), rand(300, 600));
        });
        freeze(22); playGap('crumble', { rate: rand(.9, 1.2), vol: .55 }, 60);
      }
      g.clear();
      for (const s2 of [-1, 1]) {
        const cx = x + s2 * w.r, pts = [];
        for (let i = 0; i <= 10; i++) { const a = Math.PI + i / 10 * Math.PI; pts.push({ x: cx + Math.cos(a) * 46, y: GROUND + 2 + Math.sin(a) * 16 }); }
        g.fillStyle(lit ? 0x5a2e2a : 0x3b3150, 1).fillPoints(pts, true).lineStyle(4, OUT, 1).strokePoints(pts, false);
      }
      if (w.r >= reach) { g.destroy(); w.done = true; }
    };
    FX.push(w);
  }

  /* ---------- his word loads the move (23-42 A) ----------
     After the card has had the screen to itself, its chunks lift off it one by one and drop into the monster: a step
     of glow and a rising note for each, so a bigger word charges more. Right first go they're on fire, and he catches. */
  function loadChunks(hot) {
    return new Promise(res => {
      const card = $('#flash .wflash'), cs = card ? [...card.querySelectorAll('.big .c')] : [];
      if (!cs.length || !mon) return res();
      const GAP = 140, FLY = calm() ? 420 : 320;
      mon.hotLoad = hot;
      cs.forEach((c, i) => mcAt(i * GAP, () => {
        const r = c.getBoundingClientRect(), b = rp.getBoundingClientRect();
        const x0 = (r.left - b.left + r.width / 2) / scale, y0 = (r.top - b.top + r.height / 2) / scale;
        c.classList.add('gone');
        const el = document.createElement('div');
        el.className = 'ckfly' + (hot ? ' hot' : '');
        el.textContent = c.textContent;
        $('#flash').appendChild(el);
        FLIES.push({ el, x0, y0, t: 0, dur: FLY, hot, land: () => {
          if (!mon) return;
          mon.glow = i + 1;
          if (!calm()) { mon.sq.x = 1.06; mon.sq.y = 1.06; sc.tweens.add({ targets: mon.sq, x: 1, y: 1, duration: 120 }); }
          AUDIO.play('load', { rate: Math.pow(1.122, i), vol: .9 });
          emit.sparks.explode(calm() ? 2 : 8, mx(), my() - 20);
        } });
      }));
      mcAt((cs.length - 1) * GAP + 120, () => card.classList.add('out'));
      mcAt((cs.length - 1) * GAP + FLY + 40, () => {
        if (hot && mon) { mon.aura = 1; AUDIO.play('ignite'); emit.burn.explode(calm() ? 5 : 18, mx(), my() - 20); }
        mcAt(hot ? 200 : 100, res);
      });
    });
  }
  function stepFlies(d) {
    for (let i = FLIES.length - 1; i >= 0; i--) {
      const f = FLIES[i];
      f.t += d;
      const k = Math.min(1, f.t / f.dur), cl = calm();
      const x1 = mx() - CAM.x, y1 = my() - 20 - VIEW + CAM.oy;
      const x = f.x0 + (x1 - f.x0) * (cl ? EZ.qio(k) : EZ.qout(k)), y = f.y0 + (y1 - f.y0) * (cl ? EZ.qio(k) : EZ.qin(k));
      f.el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${1.6 - 1.1 * EZ.qin(k)})`;
      if (f.hot && !cl && Math.random() < .5) emit.burn.explode(1, x + CAM.x, y + VIEW - CAM.oy);
      if (k >= 1) { f.el.remove(); FLIES.splice(i, 1); f.land(); }
    }
  }

  /* ---------- chunk tiles (and the ? crate) ---------- */
  const TILE_LIFE = 15000;
  // the tile he needs next (none once every chunk is caught and the keyboard is about to open)
  const needText = () => { const w = R.word; if (!w) return null; if (R.rung >= 4) return R.filled ? null : '?'; if (R.filled >= w.syl.length) return null; return R.rung === 3 ? gapped(w, R.filled) : w.syl[R.filled]; };
  function dropTile(text, x, y, need) {
    if (!text) return null;
    const live = [...tiles].filter(t => !t.caught);
    const needNow = needText();
    const same = live.filter(t => t.text === text);
    if (same.length >= 2 && text !== needNow) fadeTile(same.sort((a, b) => a.born - b.born)[0]);
    else if (live.length >= 6) { const old = live.filter(t => t.text !== needNow).sort((a, b) => a.born - b.born)[0] || live[0]; fadeTile(old); }
    const el = document.createElement('button');
    el.className = 'ck new' + (text === '?' ? ' crate' : '');
    el.innerHTML = text === '?' ? '<span class="q">?</span>' : gapHTML(text);
    el.setAttribute('aria-label', text === '?' ? 'Crate' : text.replace(/_/g, ' blank '));
    $('#tiles').appendChild(el);
    const w = el.offsetWidth || 90, h = 70;
    const body = sc.matter.add.rectangle(clamp(x, 60, DW - 60), Math.min(y, GROUND - 60), w, h, { inertia: Infinity, restitution: .3, friction: .5, frictionAir: .015, density: .002,
      collisionFilter: { category: CAT.tile, mask: CAT.world | CAT.tile }, label: 'tile' });
    M.Body.setVelocity(body, { x: rand(-3.5, 3.5), y: rand(-11, -7) });
    const o = { kind: 'tile', body, el, text, w, h, born: now(), caught: false };
    body.gch = o;
    tiles.add(o);
    el.style.transform = `translate(${body.position.x - w / 2}px, ${body.position.y - h / 2 - VIEW}px)`;
    el.addEventListener('pointerdown', e => { e.stopPropagation(); catchTile(o); });
    if (need) { R.needAt = now(); R.sinceNeed = 0; }
    return o;
  }
  function dropTileBody(o) { if (o.body) { sc.matter.world.remove(o.body); o.body = null; } }
  function fadeTile(o) {
    if (!tiles.has(o)) return;
    tiles.delete(o); dropTileBody(o);
    o.el.classList.add('gone');
    setTimeout(() => o.el.remove(), 520);
  }
  function clearTiles() { [...tiles].forEach(fadeTile); }
  // the fakes for this word at this rung: look-alikes, and the word's other chunks (out of order)
  function fakeText() {
    const w = R.word;
    if (R.rung >= 4) return null;
    const others = w.syl.map((s, i) => i).filter(i => i !== R.filled).map(i => R.rung === 3 ? gapped(w, i) : w.syl[i]);
    return Math.random() < .75 || !others.length ? pick(w.fakes.length ? w.fakes : others) : pick(others);
  }
  function maybeDrop(p) {
    if (!R.on || !R.word || R.busy || R.typing) return;
    const need = needText();
    if (!need) return;
    const haveNeed = [...tiles].some(t => !t.caught && t.text === need);
    R.sinceNeed++;
    if (!haveNeed && (R.sinceNeed >= 3 || now() - R.needAt > 6000)) return dropTile(need, p.x, p.y, true);
    if (Math.random() > .6) return;
    if (!haveNeed && Math.random() < .35) return dropTile(need, p.x, p.y, true);
    if (haveNeed && Math.random() < .4) return;
    const f = fakeText();
    if (f) dropTile(f, p.x, p.y, false);
  }
  function popFromTown(text, need) {
    const bs = [...blocks].filter(o => o.body.position.y > 200);
    const o = bs.length ? pick(bs) : null;
    dropTile(text, o ? o.body.position.x : rand(200, DW - 200), o ? o.body.position.y - 30 : 300, need);
  }
  function catchTile(o) {
    if (o.caught || !R.on || !R.word || R.busy || R.typing) return;
    const need = needText();
    if (!need) return; // every chunk is in: the keyboard is about to open
    if (o.text !== need) {
      R.wrong++;
      o.el.classList.remove('nope', 'new'); void o.el.offsetWidth; o.el.classList.add('nope');
      if (o.body) M.Body.setVelocity(o.body, { x: rand(-5, 5), y: -11 });
      AUDIO.play('back');
      // Build it (brief 23-1): catching the chunks IS the answer, so a wrong one is a slip, and a third slip on one
      // word ends it as two wrong goes at typing do: shown in chunks, said, "It'll be back", no chips. Tapping every
      // tile no longer finishes a word. (Fix it's typing is its answer, so its tiles only bounce, as before.)
      if (R.rung === 2 && R.wrong >= 3) return missChunks();
      say(R.rung === 2 && R.wrong === 2 ? 'Not that one. One more slip and it’ll be back.' : R.filled ? 'Not that one. It bounced off.' : 'Not the first chunk. It bounced off.');
      return;
    }
    o.caught = true;
    tiles.delete(o); dropTileBody(o);
    const slot = $$('#slots .sl2')[R.rung >= 4 ? 0 : R.filled], s = elAt(slot);
    o.el.classList.remove('new', 'nope'); o.el.classList.add('fly');
    o.el.style.transform = `translate(${s.x + CAM.x + (s.w - o.w) / 2}px, ${s.y - CAM.oy + (s.h - o.h) / 2}px)`;
    setTimeout(() => o.el.remove(), 400);
    AUDIO.play('place');
    say('');
    if (R.rung >= 4) { R.filled = 1; drawSlots(); setTimeout(() => openTyper('whole'), 300); return; }
    R.filled++;
    drawSlots();
    if (R.filled >= R.word.syl.length) setTimeout(() => R.rung === 3 ? openTyper('fix') : finishWord(true), 380);
  }
  // three slips on one Build it word: it's missed, and it comes back (finishWord shows it in chunks, the ladder logs it)
  function missChunks() {
    R.busy = true;
    clearTiles();
    say('');
    AUDIO.seq([200, () => AUDIO.word(R.word.plain), 350, () => AUDIO.word(R.word.plain, { slow: true })]);
    finishWord(false, 1600); // held a little longer, so the slow saying ends before the next word is said
  }

  /* ---------- typing: Fix it (the missing letters) and Spell it whole ---------- */
  // the typing box (brief 27, js/keyboard.js): the focus dims the town while he types, the bar goes between letters, a
  // held delete stops at each chunk. T.typed is the box's letters (Fix it: the gaps' letters, in order).
  let kb = null;
  addEventListener('resize', () => { if (kb) requestAnimationFrame(() => kb && kb.fit()); });
  const T = { mode: '', tries: 0, get typed() { return kb ? kb.text : ''; }, set typed(v) { if (kb) kb.set(v); } };
  function openTyper(mode) {
    R.typing = true;
    clearTiles();
    Object.assign(T, { mode, tries: 0 });
    if (!BOSS) view(TYPE_VIEW);
    $('#typer').innerHTML = `<div class="tybar kb-band"><div class="tyline" id="tyline"></div><button class="btn small" id="tysent">In a sentence</button></div><div id="kbwrap"></div>`;
    // the stage is one size, scaled to the screen: the typing takes the Grown-ups' text size (--ts), here only
    $('#typer').style.setProperty('--ts', (window.STORE && STORE.S && STORE.S.size) || 1);
    $('#tysent').onclick = () => { const s = R.word.s.length ? R.word.s[Math.random() * R.word.s.length | 0] : ''; if (s) AUDIO.seq([() => AUDIO.word(R.word.plain), 250, () => AUDIO.line(`ws-${R.item.week}-${W.slug(R.word.plain)}-${R.word.s.indexOf(s)}`, s), 300, () => AUDIO.word(R.word.plain)]); };
    if (kb) kb.destroy();
    kb = KB.box({
      keys: $('#kbwrap'), line: $('#tyline'), screen: $('#rp'), lift: [$('#typer')], endSlot: true,
      onFire: checkTyped,
      onHear: () => AUDIO.word(R.word.plain),
    });
    kb.word(R.word, { gaps: mode === 'fix' ? [...R.word.fix] : null, max: 18 });
    say(mode === 'fix' ? 'Type the missing letters, then Fire!' : 'Hear it. Type it. Fire!');
    setTimeout(() => { if (R.typing) AUDIO.word(R.word.plain); }, 300);
  }
  function checkTyped() {
    if (!R.typing || R.busy || !kb) return;
    const w = R.word;
    if (T.mode === 'fix' && !kb.full) { say('Fill every gap first.'); AUDIO.play('wrong', { vol: .4 }); return; }
    if (T.mode === 'whole' && !kb.text.length) { say('Type the word first.'); return; }
    const want = T.mode === 'fix' ? [...w.fix].sort((a, b) => a - b).map(i => w.plain[i]).join('') : w.plain;
    T.tries++;
    if (kb.text === want) { kb.light(); AUDIO.play('right'); return closeTyper(true); } // its chunks light up (27-2 A)
    // the check after Fire!, as it was: each letter right or wrong (orange, never red)
    kb.mark([...kb.text].map((ch, i) => (ch === want[i] ? 'ok' : 'bad')));
    AUDIO.play('wrong');
    if (BOSS) foeHits();
    if (T.tries < 2) {
      say(T.mode === 'fix' ? 'Not quite. The orange ones are wrong. Try again.' : 'Not quite. The orange letters are wrong. Try again.');
      // the gaps empty again; a whole word stays typed, so he can delete back to the first wrong letter
      setTimeout(() => { if (R.typing && T.tries === 1 && kb) { if (T.mode === 'fix') kb.clear(); else kb.mark(null); } }, 900);
      return;
    }
    closeTyper(false);
  }
  async function closeTyper(right) {
    R.busy = true;
    if (kb) kb.off = true;
    if (!right) {
      // shown and named: the word in chunks with its tricky bit, said aloud
      $('#tyline').innerHTML = `<span class="tyshow">${wordHTML(R.word)}</span>`;
      say("Here it is. It'll be back.");
      AUDIO.seq([200, () => AUDIO.word(R.word.plain), 350, () => AUDIO.word(R.word.plain, { slow: true })]);
      await wait(2600);
    } else await wait(800); // long enough to see its chunks lit
    R.typing = false;
    if (kb) { kb.destroy(); kb = null; }
    $('#typer').innerHTML = '';
    if (!BOSS) view(0);
    await wait(BOSS ? 0 : 300);
    if (BOSS) return bossAnswered(right);
    finishWord(right);
  }

  /* ---------- words ---------- */
  function nextWord() {
    if (!R.queue.length) {
      // this week's round has comeback slots for old words (brief 9); Mix it up draws from every week
      R.queue = MIX ? (R.mixFirst || WEEK.pickMix(8)) : WEEK.pickRound(8, { comebacks: true });
      R.mixFirst = null;
      // never the same word twice in a row
      if (R.word && R.queue.length > 1 && R.queue[0].w.plain === R.word.plain) R.queue.push(R.queue.shift());
    }
    R.item = R.queue.shift();
    R.word = R.item.w; R.rung = R.item.rung; R.climbed = false;
    R.filled = 0; R.wrong = 0; R.busy = false; R.sinceNeed = 2; R.needAt = now();
    clearTiles();
    drawSlots();
    if (R.rung >= 4) say('Smash the town to find the ? crate.');
    setTimeout(() => { if (R.on && !R.typing) { popFromTown(needText(), true); const f = fakeText(); if (f) popFromTown(f, false); } }, 500);
    setTimeout(() => { if (R.on) AUDIO.word(R.word.plain); }, 350);
  }
  function drawSlots() {
    const w = R.word;
    if (!w) { $('#slots').innerHTML = ''; return; }
    const tag = R.item && window.PAST ? PAST.tagHTML(R.item) : ''; // Comeback · from <week>, or a mixed word's week
    $('#rung').innerHTML = `${tag ? `<span class="cback${R.item.back ? '' : ' mixt'}">${tag}</span> ` : ''}${esc(WEEK.RUNGS[R.rung])}`;
    if (R.rung >= 4) { $('#slots').innerHTML = `<span class="sl2 wide${R.filled ? ' f' : ' next'}">${R.filled ? I.speaker.replace('<svg', '<svg class="kbi"') : '<span class="q">?</span>'}</span>`; return; }
    $('#slots').innerHTML = w.syl.map((s, i) => {
      const t = R.rung === 3 ? gapped(w, i) : s;
      return `<span class="sl2${i < R.filled ? ' f' : i === R.filled ? ' next' : ''}">${i < R.filled ? gapHTML(t) : ''}</span>`;
    }).join('');
  }
  function finishWord(right, hold = 0) {
    const w = R.word, rung = R.rung;
    R.busy = true;
    const first = right && (rung === 2 ? R.wrong === 0 : T.tries <= 1);
    const tries = rung === 2 ? R.wrong + 1 : T.tries;
    const res = WEEK.answer(w.plain, rung, first, tries, MIX ? 'mix' : 'rampage', R.item.week, { keep: !!R.climbed }); // a miss mid-climb keeps the rung
    R.done.push({ w, rung, right, first, res });
    // brief 24, 24-1 A (WEEK.CLIMB 'climb'; off until he answers): built or fixed right first go, the word goes straight on
    // to its next rung in the same turn, with no more smashing: the chunks he caught stay with the tricky bit blank (Fix
    // it), then the word hides and he types it whole (Spell it whole). The step's chips come now; the power comes at the
    // end of the climb. A miss ends the climb as any miss ends a word.
    if (WEEK.CLIMB === 'climb' && first && res.up && !BOSS && res.rung > rung && res.rung <= WEEK.TOP) {
      addChips((rung + 1) * 2); refuel(); R.firsts++; R.heat = Math.min(HEAT_MAX, (R.heat || 0) + 1);
      AUDIO.play('combo', { vol: .7 });
      R.rung = res.rung; R.item.rung = res.rung; R.climbed = true;
      R.filled = res.rung >= WEEK.TOP ? 1 : w.syl.length; R.wrong = 0;
      drawSlots(); drawHeat();
      say(`Up a rung: ${WEEK.RUNGS[res.rung]}. Keep going!`);
      setTimeout(() => { if (R.on) { R.busy = false; openTyper(res.rung >= WEEK.TOP ? 'whole' : 'fix'); } }, 700);
      return;
    }
    // a word is the haul: chips for the word, energy refilled, and its move. Brief 23 (the feel): the word's size picks
    // the move (POWER) and right first go sets it on fire (23-40 A); after a slip a bought move he picked swaps in. The
    // card has the screen to itself while Gully says the word, then its chunks fly into the monster (23-42 A); the
    // round's clock stops until the move has settled, and only then comes the next word. Its breaks pay nothing (23-44 A).
    // HEAT (23-2; 23-43 A): a first go adds a step, a slip or a miss cools it a step; full HEAT is INFERNO.
    if (right) { addChips(first ? (rung + 1) * 2 : rung + 1); refuel(); }
    mon.tx = null;
    let kind = null;
    if (right) {
      kind = !first && R.move && STORE.shop.owned.includes(R.move) ? R.move : POWER(w.syl.length);
      R.powers.push({ k: kind, lit: first }); drawTray();
      if (first) R.firsts++;
    }
    R.heat = right && first ? Math.min(HEAT_MAX, (R.heat || 0) + 1) : Math.max(0, (R.heat || 0) - 1);
    const finisher = right && R.heat >= HEAT_MAX;
    drawHeat();
    const lad = !right ? "It'll be back." : res.newlyGot ? 'Got it! Spelled whole on two days.' : res.up ? `Up a rung: ${WEEK.RUNGS[res.rung]} next.` : rung >= 4 && first ? 'Spelled whole. Again on another day and it’s got.' : '';
    const note = first ? `Right first time: FIRE!${lad ? ' ' + lad : ''}` : lad;
    $('#flash').innerHTML = `<div class="wflash${first ? ' hot' : ''}"><div class="big">${wordHTML(w)}</div>${w.tip ? `<div class="tip">${esc(w.tip)}</div>` : ''}${note ? `<div class="ladder">${esc(note)}</div>` : ''}</div>`;
    if (right) { AUDIO.play(first ? 'rankup' : 'combo', { vol: .8 }); setTimeout(() => AUDIO.word(w.plain), 250); }
    if (!right) { wait(2000 + hold).then(() => { $('#flash').innerHTML = ''; if (R.on) nextWord(); }); return; }
    holdClock();
    const settle = () => { releaseClock(); nextStreet(); wait(300).then(() => { $('#flash').innerHTML = ''; if (R.on) nextWord(); }); };
    wait(w.syl.length >= 5 ? 1450 : 1200).then(async () => {
      if (!R.on || !mon) return settle();
      await loadChunks(first);
      if (!R.on || !mon) return settle();
      unleash(kind, { lit: first, done: () => {
        if (finisher && R.on) { R.heat = 0; drawHeat(); return inferno(settle); }
        settle();
      } });
    });
  }
  // the round's clock stops while a word's move plays (23-42: a bigger move never costs him smashing time)
  function holdClock() { R.holdFrom = now(); }
  function releaseClock() { if (R.holdFrom) { R.end += now() - R.holdFrom; R.holdFrom = 0; } }
  // his bought moves, during the round: tap one and the next word after a slip sets it off
  function drawMoves() {
    const el = $('#mvtray'); if (!el) return;
    const mv = ownMoves();
    if (BOSS || !mv.length) { el.innerHTML = ''; return; }
    el.innerHTML = `<span class="lbl">Move</span>${['', ...mv].map(k => `<button class="mvb" data-mv="${k}" aria-pressed="${(R.move || '') === k}">${k ? POWER_NAME[k] : 'Usual'}</button>`).join('')}`;
    $$('#mvtray .mvb').forEach(b => b.onclick = e => { e.stopPropagation(); AUDIO.play('tap'); R.move = b.dataset.mv; STORE.shop.move = R.move; STORE.saveShop(); drawMoves(); });
  }
  function drawTray() {
    $('#tray').innerHTML = R.powers.length ? `<span class="lbl">Powers</span>${R.powers.slice(-8).map(p => `<span class="pw${p.lit ? ' lit' : ''}">${POWER_NAME[p.k || p]}</span>`).join('')}` : '';
  }
  function say(t) { const s = $('#rsay'); if (!s) return; s.textContent = t; s.hidden = !t; }

  /* ---------- taps, drags and flicks on the town (23-45 A) ----------
     He moves the moment the finger does (a drag counts after 12 px, with no wait) and stops under it. A tap on a building
     in reach smashes it on the touch; a thumb within 60 px of one counts. A tap on one further away is an aimed leap
     that lands beside it and smashes it; a tap on open road walks him there, or leaps if it's far. A flick swipes. While
     a word's card and move play, his paws wait (nothing moves over the word). */
  // a flick (brief 23, 23-47 RULED A, Rory 4 Dec 06:25): 'whack', the tail whack; 'swipe' would bring back the claw swipe (B)
  const FLICK = 'whack';
  const flick = (dx, dy, s) => FLICK === 'whack' && Math.abs(dx) >= Math.abs(dy) ? tailWhack(Math.sign(dx) || mon.face, s) : swipe(dx, dy, s);
  let down = null;
  rp.addEventListener('pointerdown', e => {
    if (!R.on || !mon || R.typing || e.target.closest('button, a, .ck, .kb')) return;
    const p = toWorld(e);
    down = { p, t: now(), id: e.pointerId, moved: 0, drag: false, acted: false };
    if (R.busy || mon.air || mon.crouch || mon.leap || onMon(p)) return;
    const o = nearBlock(p, 60);
    if (o && Math.abs(o.body.position.x - mx()) <= REACH) { down.acted = true; const s = spend(EN.smash); if (s) pawSmash(o, s); }
  });
  rp.addEventListener('pointermove', e => {
    if (!down || e.pointerId !== down.id || !R.on) return;
    const p = toWorld(e);
    down.moved = Math.max(down.moved, Math.hypot(p.x - down.p.x, p.y - down.p.y));
    if (down.moved > 12 && !R.busy && !mon.air && !mon.crouch && !mon.leap) { down.drag = true; mon.tx = clamp(p.x, 70, DW - 70); }
  });
  rp.addEventListener('pointerup', e => {
    if (!down || e.pointerId !== down.id || !R.on || R.typing) { down = null; return; }
    const p = toWorld(e), dt = now() - down.t, dx = p.x - down.p.x, dy = p.y - down.p.y, d = Math.hypot(dx, dy), was = down;
    down = null;
    if (R.busy || mon.air || mon.crouch || mon.leap) return;
    if (dt < 300 && d > 60) { mon.tx = null; const s = spend(EN.swipe); if (s) flick(dx / d, dy / d, s); return; }
    if (was.drag || was.acted || d >= 14) return;
    tap(p);
  });
  rp.addEventListener('pointercancel', () => { down = null; });
  function tap(p) {
    if (onMon(p)) return roar();
    if (mon.air || mon.crouch || mon.leap) return;
    const o = nearBlock(p, 60);
    if (o) {
      if (Math.abs(o.body.position.x - mx()) <= REACH) { const s = spend(EN.smash); if (s) pawSmash(o, s); return; }
      const s = spend(EN.leap); if (s) leapTo(p, s, o); return;
    }
    if (Math.abs(p.x - mx()) > REACH) { const s = spend(EN.leap); if (s) leapTo(p, s); return; }
    mon.tx = clamp(p.x, 70, DW - 70);
  }
  // on a laptop: the arrows (or A and D) walk, Up (or W) leaps forward, Space smashes in front, Shift is the flick
  const KEYS = { left: false, right: false };
  addEventListener('keydown', e => {
    if (!R.on || R.typing || paused || !mon || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    if (k === 'ArrowLeft' || k === 'a' || k === 'A') { KEYS.left = true; e.preventDefault(); return; }
    if (k === 'ArrowRight' || k === 'd' || k === 'D') { KEYS.right = true; e.preventDefault(); return; }
    if (k !== 'ArrowUp' && k !== 'w' && k !== 'W' && k !== ' ' && k !== 'Shift') return;
    e.preventDefault();
    if (e.repeat || R.busy || mon.air || mon.crouch || mon.leap) return;
    if (k === 'Shift') { const s = spend(EN.swipe); if (s) flick(mon.face, 0, s); return; }
    // the building in front of him, if any
    let ahead = null, best = 1e9;
    for (const o of blocks) { const dx = (o.body.position.x - mx()) * mon.face; if (dx > 0 && o.body.position.y > GROUND - 3 * BH && dx < best) { best = dx; ahead = o; } }
    if (k === ' ') {
      if (ahead && best <= REACH) { const s = spend(EN.smash); if (s) pawSmash(ahead, s); }
      else { face(mx() + mon.face * 100); lunge(mx() + mon.face * 100); styleHit({ x: mx() + mon.face * 150, y: my() }, 0, false); }
      return;
    }
    const s = spend(EN.leap);
    if (s) leapTo({ x: clamp(mx() + mon.face * 320, 70, DW - 70), y: GROUND - 60 }, s, ahead && best <= 380 ? ahead : null);
  });
  addEventListener('keyup', e => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') KEYS.left = false;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') KEYS.right = false;
  });
  addEventListener('blur', () => { KEYS.left = KEYS.right = false; });

  /* ---------- energy: the words are the fuel ----------
     Paws cost energy; a finished word fills it right up (and fires its power move). Tired, he is slower and weaker;
     empty, his paws do nothing, so the next chunk he needs falls out of a window and he goes and gets it. */
  const EN = { max: 100, smash: 17, swipe: 13, leap: 22, tired: 30 };
  function drawEnergy(full) {
    const bar = $('#ren'); if (!bar) return;
    bar.style.transform = `scaleX(${R.energy / EN.max})`;
    const box = $('#renbox');
    box.classList.toggle('low', R.energy < EN.tired);
    box.classList.toggle('empty', R.energy <= 0);
    if (full) { box.classList.remove('full'); void box.offsetWidth; box.classList.add('full'); }
  }
  // spend energy on a paw move: returns his strength for it (1 fresh, .6 tired), or 0 when he is out of steam
  function spend(n) {
    if (BOSS) return 1;
    if (R.energy <= 0) { outOfSteam(); return 0; }
    const s = R.energy >= EN.tired ? 1 : .6;
    R.energy = Math.max(0, R.energy - n);
    drawEnergy();
    if (R.energy <= 0) setTimeout(outOfSteam, 400);
    return s;
  }
  let steamAt = 0;
  function outOfSteam() {
    if (!R.on || R.typing) return;
    AUDIO.play('back', { rate: .7 });
    if (!calm() && mon) sc.tweens.add({ targets: mon.img, scaleY: mon.img.scaleY * .92, duration: 220, yoyo: true, ease: 'Sine.InOut' });
    say('Out of steam. Spell a word to power up.');
    // never stuck: the chunk (or crate) he needs drops out of a window
    const need = needText();
    if (need && now() - steamAt > 2500 && ![...tiles].some(o => !o.caught && o.text === need)) { steamAt = now(); popFromTown(need, true); }
  }
  function refuel() {
    R.energy = EN.max;
    drawEnergy(true);
  }

  /* ---------- every frame ---------- */
  let lastCheck = 0;
  let wasWalking = false, footAt = 0;
  function step(t, d) {
    if (!mon) return;
    d = Math.min(d, 50);
    // a freeze holds everything but the shake
    if (stopped) { if (now() >= stopUntil) unfreeze(); else { camApply(d); return; } }
    MC.t += d;
    if (MC.ev.length) { MC.ev.sort((a, b) => a.at - b.at); while (MC.ev.length && MC.ev[0].at <= MC.t) MC.ev.shift().fn(); }
    if (!mon) return;
    for (const f of FX) if (!f.done) f.step(d);
    for (let i = FX.length - 1; i >= 0; i--) if (FX[i].done) FX.splice(i, 1);
    stepBits(d); stepFlies(d);
    const b = mon.body;
    if (KEYS.left !== KEYS.right && R.on && !R.busy && !R.typing) mon.tx = clamp(mx() + (KEYS.right ? 1 : -1) * 160, 70, DW - 70);
    if (mon.leap) stepLeap(d);
    else if (mon.hold || mon.crouch) M.Body.setVelocity(b, { x: 0, y: b.velocity.y });
    else if (!mon.air) {
      // he gets up to speed in a few frames and stops dead under the finger (23-45 A); tired legs are slower
      const top = BOSS || R.energy >= EN.tired ? 9.5 : R.energy > 0 ? 5.5 : 3.6, f = d / 16.7;
      let vx = b.velocity.x;
      if (mon.tx != null) {
        const dx = mon.tx - b.position.x, want = Math.abs(dx) < 6 ? 0 : Math.sign(dx) * Math.min(top, Math.abs(dx) * .22 + 1.5);
        vx += clamp(want - vx, -2.4 * f, 2.4 * f);
        if (Math.abs(dx) > 6) mon.face = Math.sign(dx);
        const o = vx ? blockedAhead(Math.sign(vx)) : null;
        if (Math.abs(dx) < 6 && Math.abs(vx) < 2.5) {
          vx = 0; mon.tx = null;
          if (!calm()) { mon.sq.y = .94; sc.tweens.add({ targets: mon.sq, y: 1, duration: 160 }); emit.dust.explode(4, mx() + mon.face * 40, GROUND - 6); }
        } else if (o) { bump(o, Math.sign(vx)); vx = 0; mon.tx = null; }
      } else vx *= Math.pow(.5, f);
      M.Body.setVelocity(b, { x: vx, y: b.velocity.y });
    }
    // he scuttles on his crab legs, faster as he goes faster; legs tucked up in a leap or a stomp. Calm still steps them
    // (slower) so he doesn't glide.
    const walking = Math.abs(b.velocity.x) > .6 && !mon.air && !mon.leap;
    if (walking) mon.walkT += d * clamp(Math.abs(b.velocity.x) / 7.5, .8, 1.4);
    const K = mon.keys;
    const legs = mon.air || mon.leap || mon.crouch || mon.tuck ? K.T : walking ? [K.A, K.S, K.B, K.S][Math.floor(mon.walkT / (calm() ? 150 : mon.m.shop ? 110 : 75)) % 4] : K.S;
    if (mon.img.texture.key !== legs) mon.img.setTexture(legs);
    // he leans the way he walks, kicks up dust as he sets off, and his feet sound (23-45 A); calm stands him straight
    const lean = walking && !calm() ? clamp(b.velocity.x * .8, -8, 8) : 0;
    if (walking && !wasWalking && !calm()) emit.dust.explode(6, mx() - mon.face * 50, GROUND - 6);
    if (walking && now() - footAt > 150) { footAt = now(); AUDIO.play('stomp', { rate: 1.9, vol: .16 }); }
    wasWalking = walking;
    // Gold trots, Granite plods, the Haar drifts up and down (still in calm mode: a slower drift)
    const lift = mon.m.float ? 6 + Math.sin(t / (calm() ? 900 : 420)) * (calm() ? 3 : 6) : walking && mon.m.bob && !calm() ? Math.abs(Math.sin(mon.walkT / 90)) * mon.m.bob : 0;
    // HEAT makes him bigger (23-2)
    mon.hk += (1 + .06 * (R.heat || 0) - mon.hk) * .08;
    if (!sc.tweens.isTweening(mon.img)) {
      mon.img.setPosition(b.position.x, b.position.y + MH / 2 + 4 - lift + mon.idy);
      mon.img.angle = lean + mon.tilt;
      mon.img.setFlipX(mon.face < 0);
      mon.img.setScale(mon.bsx * mon.hk * mon.sq.x * mon.spin, mon.bsy * mon.hk * mon.sq.y);
    } else mon.img.y = b.position.y + MH / 2 + 4 + mon.idy;
    // the glow his word's chunks charge, and the fire when a first go lights it
    const gi = mon.glowImg;
    if (gi) {
      const ga = Math.max(mon.aura ? .55 : 0, mon.glow ? Math.min(.75, .2 + mon.glow * .1) : 0);
      gi.setPosition(mon.img.x, mon.img.y - 120 * mon.hk).setAlpha(ga).setScale(2.2 + mon.glow * .5 + (mon.aura ? 1.5 : 0)).setTint(mon.aura || mon.hotLoad ? 0xffa03c : 0xd8ff6b);
    }
    if (mon.aura && !calm() && Math.random() < .8) emit.burn.explode(1, mon.img.x + rand(-70, 70), mon.img.y - rand(40, 200));
    camFollow(d); camApply(d); edgeArrow();
    for (const o of blocks) {
      o.img.setPosition(o.body.position.x, o.body.position.y);
      o.img.rotation = o.body.angle;
      if (o.flashN && --o.flashN <= 0) unflash(o);
      if (o.body.position.y > DH + 300) removeBlock(o);
    }
    for (const o of tiles) {
      if (!o.body) continue;
      const p = o.body.position;
      o.el.style.transform = `translate(${p.x - o.w / 2}px, ${p.y - o.h / 2 - VIEW}px)`;
      if (now() - o.born > TILE_LIFE) fadeTile(o);
    }
    if (R.burn && R.burn.size) burnStep(t);
    if (t - lastCheck > 1000) { lastCheck = t; townCheck(); }
  }
  // the town does NOT refill by itself any more: a flattened street stays flat until a word calls in the next one
  function townCheck() {
    if (!R.on || BOSS) return;
    if (R.word && !R.busy && !R.typing) {
      const need = needText();
      const wait = R.energy <= 0 ? 3000 : 9000;
      if (need && ![...tiles].some(o => !o.caught && o.text === need) && now() - R.needAt > wait) popFromTown(need, true);
    }
  }
  // spelling a word calls in the next street: new buildings drop into the flattened plots, with an armoured one
  // (the steel tower or the town hall) whenever none is left standing
  function nextStreet() {
    if (!R.on || BOSS) return;
    const armourLeft = [...blocks].some(o => o.armour);
    let needArmour = !armourLeft, n = 0;
    SLOTS.forEach((s, i) => {
      const alive = [...blocks].filter(o => o.slot === i).length;
      if (alive > 3 || Math.abs(mx() - s.x) < 160) return;
      addBuilding(i, true, needArmour ? 1 + (R.armourSwap = (R.armourSwap + 1) % 2) : 0);
      needArmour = false; n++;
    });
    if (n) setTimeout(() => { if (R.on && !R.typing) say('Next street.'); }, 600);
  }

  /* ---------- the HUD, the start, the timer, the final rampage, the end ---------- */
  function hud() {
    $('#hud').innerHTML = `<div class="rhud">
  <span class="outslot" aria-hidden="true"></span>
  ${BOSS ? `<div class="bossplate"><b>${(foe ? foe.m : bossM()).parts.map(p => `<span class="word">${p.map(c => `<span class="c">${esc(c)}</span>`).join('')}</span>`).join(' ')}</b><span class="hp" id="bhp"></span></div>`
    : `<div class="wordbar"><button class="btn yel" id="rhear">${I.speaker} Hear it</button><div class="rungcol"><span class="rung" id="rung"></span><div class="slots2" id="slots"></div></div></div>`}
  <div class="rright"><span class="pill">${I.chip}<b id="rchips">${S.chips}</b></span>${BOSS ? '<div class="ebox cbox" id="rcombo"><span class="elbl">Heat</span><span class="cpips"><i></i><i></i><i></i></span></div>' : '<div class="ebox" id="renbox"><span class="elbl">Energy</span><div class="emeter"><i id="ren"></i></div></div><div class="ebox cbox" id="rcombo"><span class="elbl">Heat</span><span class="cpips"><i></i><i></i><i></i></span></div><div class="timer" aria-hidden="true"><i id="rtime"></i></div>'}</div>
</div>
<div class="rsay" id="rsay" hidden></div>
<div class="mvtray" id="mvtray"></div>
<div class="tray" id="tray"></div>`;
    const h = $('#rhear'); if (h) h.onclick = () => { if (R.word) AUDIO.word(R.word.plain); };
  }
  const toyRead = () => { try { return JSON.parse(localStorage.getItem('gullyToys') || '{}'); } catch (e) { return {}; } };
  const toyWrite = v => { try { localStorage.setItem('gullyToys', JSON.stringify(v)); } catch (e) { /* private mode */ } };
  function monsterCard() {
    const sh = STORE.shop;
    const ms = monsterList();
    const saved = ms.find(m => m.id === (sh.monster || toyRead().monster));
    const cur = (R.monster && ms.find(m => m.id === R.monster.id)) || saved || ms[0];
    // the towns and moves he owns (from the chip shop); the Boss keeps his town's look but has no picker for it
    const towns = ['monster', ...(window.SHOPDATA ? SHOPDATA.ITEMS.filter(i => i.kind === 'town' && sh.owned.includes(i.id)).map(i => i.id) : [])];
    if (!towns.includes(R.town)) R.town = towns.includes(sh.town) ? sh.town : 'monster';
    const moves = ownMoves();
    if (R.move === undefined || (R.move && !moves.includes(R.move))) R.move = moves.includes(sh.move) ? sh.move : '';
    const townName = id => id === 'monster' ? 'Monster Town' : (SHOPDATA.byId(id) || {}).name;
    const townPic = id => { try { return window.SHOPART && SHOPART.town ? SHOPART.town(id === 'street' ? 'granite' : id, 96) : ''; } catch (e) { return ''; } };
    const picks = BOSS ? '' : `${towns.length > 1 ? `<div class="picks"><span class="plbl">Town</span>${towns.map(id => `<button class="pk tw" data-t="${id}" aria-pressed="${id === R.town}">${townPic(id)}<b>${esc(townName(id))}</b></button>`).join('')}</div>` : ''}
  ${moves.length ? `<div class="picks"><span class="plbl">Move</span>${['', ...moves].map(k => `<button class="pk mv" data-mv="${k}" aria-pressed="${R.move === k}"><b>${k ? POWER_NAME[k] : 'Usual moves'}</b></button>`).join('')}</div>` : ''}`;
    $('#hud').hidden = true;
    // Mix it up shows its first words (each with its week); a past week says so (brief 9)
    if (MIX && !R.mixFirst) R.mixFirst = WEEK.pickMix(8);
    const mixWeeks = MIX ? new Set(R.mixFirst.map(q => q.week)).size : 0;
    const pastNote = !BOSS && !MIX && WEEK.visiting ? `<span class="pastnote">Past week: ${esc(WEEK.cur.title)}</span>` : '';
    const head = BOSS
      ? `<h1>Boss of the week</h1><p>${esc(bossSays('start', 'Grumblor wants a rematch.', n => `${n} is waiting.`))} Every word of the week, spelled whole. Hear it, type it, Fire!</p>`
      : MIX ? `<h1>Mix it up</h1><p>${R.mixFirst.length} words from ${mixWeeks} week${mixWeeks === 1 ? '' : 's'}. The ones you need most.</p>
  <div class="mixlist">${R.mixFirst.map(q => `<span class="mi">${PAST.wordHTML(q.w)}<span class="wt">${esc(WEEK.weeks[q.week].title)}</span></span>`).join('')}</div>`
      : `${pastNote ? `<div class="pasthead"><h1>Rampage</h1>${pastNote}</div>` : '<h1>Rampage</h1>'}<p>You are the monster. Smashing burns energy. Catch a word's chunks, in order, to refuel and fire a power move. Right first time, your move catches FIRE. Only power moves break armour.</p>
  <div class="how"><span>Drag: walk</span><span>Tap: smash</span><span>Flick: ${FLICK === 'whack' ? 'tail whack' : 'swipe'}</span><span>Tap a chunk: catch it</span></div>`;
    // Rampage is a sideways game: held upright, it asks for the iPad to be turned (the story asks the other way)
    // held upright, the round plays full size with the camera following him (23-46 A), so it no longer asks to be turned
    const turn = '';
    const many = ms.length > 3 || picks.trim();
    $('#over').innerHTML = `<div class="card2${many ? ' many' : ''}${ms.length > 4 ? ' lots' : ''}">${head}${turn}
  <div class="mons">${ms.map(m => `<button class="mon" data-m="${m.id}" aria-pressed="${m.id === cur.id}">${monPic(m, 200)}<b>${m.parts.map(p => `<span class="word">${p.map(c => `<span class="c">${esc(c)}</span>`).join('')}</span>`).join(' ')}</b></button>`).join('')}</div>
  ${picks}
  <div class="row"><button class="btn hot big" id="go">${BOSS ? 'Fight' : 'Rampage'}</button><a class="btn big" href="./">Home</a></div>
</div>`;
    R.monster = cur;
    $$('.mon').forEach(b => b.onclick = () => { R.monster = ms.find(m => m.id === b.dataset.m); AUDIO.play('tap'); $$('.mon').forEach(x => x.setAttribute('aria-pressed', x === b)); const t = toyRead(); t.monster = R.monster.id; toyWrite(t); sh.monster = R.monster.id; STORE.saveShop(); });
    $$('.pk.tw').forEach(b => b.onclick = () => { R.town = b.dataset.t; AUDIO.play('tap'); $$('.pk.tw').forEach(x => x.setAttribute('aria-pressed', x === b)); sh.town = R.town; STORE.saveShop(); });
    $$('.pk.mv').forEach(b => b.onclick = () => { R.move = b.dataset.mv; AUDIO.play('tap'); $$('.pk.mv').forEach(x => x.setAttribute('aria-pressed', x === b)); sh.move = R.move; STORE.saveShop(); });
    $('#go').onclick = () => { AUDIO.play('whoosh'); startRound(); };
  }
  function lockedCard() {
    $('#hud').hidden = true;
    // the Boss wakes at 10 loaded (brief 24, 24-3 A): a word is loaded once he has spelled it whole right
    const loaded = WEEK.loadedCount(), need = WEEK.need();
    $('#over').innerHTML = `<div class="card2"><h1>Boss of the week</h1>
  <p>${esc(bossSays('asleep', `Grumblor is still asleep. Load ${need} words and he wakes up.`, n => `${n} is still asleep. Load ${need} words to wake the Boss.`))} You've loaded ${loaded}.</p>
  <p>A word is loaded when you spell it whole, in Load out or anywhere else.</p>
  <div class="row"><button class="btn hot big" id="toRp">Rampage</button><a class="btn big" href="./">Home</a>${window.POWERS ? POWERS.endHTML('big') : ''}</div></div>`;
    if (window.POWERS) POWERS.wireEnd($('#over')); // Load out, with how many are ready (brief 25-1)
    // Rampage in this page's place, so the history doesn't stack (brief 20)
    $('#toRp').onclick = () => { AUDIO.play('whoosh'); location.replace('rampage.html'); };
  }
  async function startRound() {
    $('#over').innerHTML = '';
    inRound = true; fitStage();
    await startPhaser();
    FX.splice(0).forEach(f => { if (f.g) f.g.destroy(); }); BITS.splice(0).forEach(b => b.im.destroy()); FLIES.splice(0).forEach(f => f.el.remove());
    MC.ev.length = 0; if (stopped) unfreeze(); stopUntil = 0; SHK.dur = 0; if (dimRect) dimRect.setAlpha(0);
    [...blocks].forEach(removeBlock); clearTiles();
    if (mon) { sc.matter.world.remove(mon.body); mon.img.destroy(); if (mon.glowImg) mon.glowImg.destroy(); mon = null; }
    if (foe) { if (foe.box) foe.box.destroy(); foe.img.destroy(); foe = null; }
    if (BOSS && R.town === undefined) R.town = STORE.shop.town || 'monster';
    if (R.town && R.town !== 'monster' && !STORE.shop.owned.includes(R.town)) R.town = 'monster';
    useTown(R.town || 'monster');
    if (ownMoves().includes('charge')) await svgTex('goatrun', ART.gold(420, '0 -26 420 386', { lit: true, wear: STORE.shop.wear.gold }), 200 * q, 184 * q);
    // the first street: in Rampage, the steel tower and the town hall stand among the ordinary buildings, and a bought
    // town's landmark stands in the middle plot
    SLOTS.forEach((s, i) => { s.emptyAt = 0; if (!BOSS && i === 2 && addLandmark(i, false)) return; addBuilding(i, false, BOSS ? 0 : i === 1 ? 1 : i === 4 ? 2 : 0); });
    await makeMonster(R.monster);
    if (BOSS) { R.won = false; await makeFoe(); }
    Object.assign(R, { on: true, finale: false, queue: [], done: [], powers: [], smashed: 0, chips: 0, end: now() + ROUND_MS, word: null, item: null, typing: false,
      energy: EN.max, powerUntil: 0, armourBroken: 0, powerBroken: 0, pawBroken: 0, armourSwap: 0, toldArmour: false,
      burn: new Map(), combo: 0, heat: 0, holdFrom: 0, mv: { pop: null }, firsts: 0, fireUntil: 0, infernos: 0, toldLandmark: false });
    hud(); drawTray(); drawMoves(); drawEnergy(); $('#hud').hidden = false;
    // a round from here to the end card or Week complete: the arrow, a swipe or Escape asks first (brief 20)
    NAV.round(true, { pause: holdRound, resume: freeRound });
    AUDIO.play('roar');
    if (BOSS) return bossStart();
    say('Drag to walk. Tap to smash.');
    setTimeout(() => { if (R.on && R.filled === 0 && !R.typing) say(''); }, 5000);
    nextWord();
    clearInterval(R.timer);
    R.timer = setInterval(tick, 200);
  }
  function holdRound() {
    if (paused) return;
    paused = true; pausedAt = now();
    clearInterval(R.timer);
    if (game) game.loop.sleep();
  }
  function freeRound() {
    if (!paused) return;
    const d = now() - pausedAt;
    paused = false;
    ['end', 'powerUntil', 'fireUntil', 'holdFrom'].forEach(k => { if (R[k]) R[k] += d; });
    blocks.forEach(o => { if (o.safe) o.safe += d; });
    if (game) game.loop.wake();
    if (!BOSS && R.on) { clearInterval(R.timer); R.timer = setInterval(tick, 200); }
    held.splice(0).forEach(r => r());
  }
  function tick() {
    const left = Math.max(0, R.end - (R.holdFrom || now()));
    const bar = $('#rtime'); if (bar) bar.style.transform = `scaleX(${left / ROUND_MS})`;
    // the round ends when the clock runs out, but never in the middle of typing a word
    if (left <= 0 && R.on && !R.typing && !R.busy) finale();
  }
  async function finale() {
    R.on = false; R.finale = true; clearInterval(R.timer);
    clearTiles(); $('#flash').innerHTML = ''; say('');
    down = null; mon.tx = DW / 2 - 60;
    const ban = document.createElement('div');
    ban.className = 'banner'; ban.textContent = 'Final rampage!';
    $('#pows').appendChild(ban);
    AUDIO.play('roar', { rate: .9 });
    await wait(1100);
    ban.remove();
    const list = (R.powers.length ? R.powers : [{ k: 'stomp', lit: false }]).slice(-8);
    // every power he earned, one after another at the old pace (each may still be finishing as the next starts)
    for (const pw of list) await Promise.race([new Promise(res => unleash(pw, { done: res })), wait((pw.k || pw) === 'mega' ? 1900 : 1300)]);
    await wait(1200);
    R.finale = false;
    endCard();
  }
  const DONE_LABEL = d => !d.right ? 'Shown' : d.first ? 'First time: FIRE' : d.rung >= 4 ? 'Spelled whole' : d.rung === 3 ? 'Fixed' : 'Built';
  function endCard() {
    inRound = false; fitStage();
    NAV.round(false);
    AUDIO.play('win');
    $('#hud').hidden = true;
    // after an INFERNO, and if he's bought any, Gully does an emote beside the heading (brief 23-12)
    const emo = R.infernos && window.EMOTE ? EMOTE.stageHTML() : '';
    $('#over').innerHTML = `<div class="card2">
  ${emo ? `<div class="emohead"><h1>Rampage over.</h1>${emo}</div>` : '<h1>Rampage over.</h1>'}
  ${R.done.length ? `<div class="dlist">${R.done.slice(0, 8).map(d => `<div class="dl">${wordHTML(d.w)}<span class="dr">${DONE_LABEL(d)}${d.res.newlyGot ? '. Got it!' : d.res.up ? '. Up a rung' : ''}</span></div>`).join('')}${R.done.length > 8 ? `<p class="dmore">and ${R.done.length - 8} more</p>` : ''}</div>` : '<p>No words this time. The town got off lightly. So did the chips.</p>'}
  <div class="stats"><div class="hot"><b>${R.firsts}</b><span>right first time</span></div><div><b>${R.done.filter(d => d.right).length}</b><span>words</span></div><div><b>+${R.chips}</b><span>chips</span></div><div><b>${R.armourBroken}</b><span>armour</span></div><div><b>${R.smashed}</b><span>blocks</span></div></div>
  <div class="row"><button class="btn hot big" id="again">Again</button><a class="btn big" href="./">Home</a>${POWERS.endHTML('big')}</div>
</div>`;
    $('#again').onclick = () => { AUDIO.play('whoosh'); startRound(); };
    if (emo) EMOTE.playStage($('#over'));
    POWERS.wireEnd($('#over')); // Load out, with how many are ready (brief 24, 24-5 A)
  }

  /* ---------- Boss of the week: V2 (brief 23, 23-2 A; the second of 23-44 A's two builds, on the feel) ----------
     Brief 24 (24-5 A): the fight is his loaded words (spelled whole at least once, in Load out or anywhere), each one a
     move with the power it loaded (js/powers.js), shown in a row; he fires a move by spelling its word whole again. That
     is the word's second day, so right first go makes it got. (A week with none loaded, opened with ?force: every word.)
     V2: the week's Boss (its own, weeks/<id>/boss.js, or Grumblor) wears armour plates, one for each word in the fight,
     each made of that word's chunks, its tricky bit glowing as the weak spot. The plates carry no letters, so nothing on
     the street gives a spelling away (the card shows the word once it's spelled). Three phases, a third of the plates
     each: his belly, then his jaw, then a visor round his head.
     - His word fires the move it loaded at the Boss (Stomp's wave, Tail sweep's gust, the Roar beam, Mega: the beam and
       the wave). Right first go it's on fire and knocks the plate clean off; a weak spot bursts. After a slip it's plain:
       the plate cracks and drops.
     - A miss: the Boss hits back and steals the word; its plate flashes red, and it comes back later in the same phase.
     - HEAT: a first go adds a step, a slip or a miss cools it a step; full HEAT is INFERNO at the Boss (23-43 A).
     - A phase's plates all off: he reels back, roars, and comes on angrier (a redder look, a quicker bob, harder hits).
     Every move is set off only by a word spelled right; nothing is timed while he spells; nothing new is saved. */
  const PHASES = 3;
  const PLATE = { seg: 17, h: 28, pad: 4, gap: 6 };
  // each phase's band on the Boss (the kaiju frame, 330 wide; 0 is his feet): belly, jaw, then a visor round his head.
  // All three sit above the keyboard while he types (it covers the Boss's last 49 px).
  const BANDS = [-80, -152, -232], BAND_X = 18;
  const PHASE_TINT = [null, 0xffcdbd, 0xffa08a];
  // a word's chunks, and which of them hold its tricky bit
  function chunkTricky(w) { let i = 0; return w.syl.map(c => { let t = false; for (let k = 0; k < c.length; k++) if (w.tricky.has(i + k)) t = true; i += c.length; return t; }); }
  const plateW = w => w.syl.length * PLATE.seg + PLATE.pad * 2;
  function drawPlate(p) {
    const g = p.g, w = plateW(p.w), h = PLATE.h, x0 = -w / 2, y0 = -h / 2;
    g.clear();
    if (p.mark) g.lineStyle(5, 0xffd23f, 1).strokeRoundedRect(x0 - 5, y0 - 5, w + 10, h + 10, 8);
    g.fillStyle(p.red ? 0xd8402f : 0x8a93a6, 1).fillRoundedRect(x0, y0, w, h, 5);
    g.fillStyle(p.red ? 0xff8a6a : 0xbcc3d2, 1).fillRect(x0 + 3, y0 + 3, w - 6, 4);
    g.fillStyle(p.red ? 0x9a2a1e : 0x5b6273, 1).fillRect(x0 + 3, y0 + h - 6, w - 6, 3);
    p.tr.forEach((t, i) => {
      const sx = x0 + PLATE.pad + i * PLATE.seg;
      // the tricky bit: the glowing weak spot
      if (t) g.fillStyle(0xff8a2a, 1).fillRect(sx + 2, y0 + 5, PLATE.seg - 4, h - 9).fillStyle(0xfff1a8, 1).fillRect(sx + 5, y0 + 8, PLATE.seg - 10, h - 15);
      if (i) g.lineStyle(2, OUT, 1).lineBetween(sx, y0 + 3, sx, y0 + h - 3);
    });
    g.fillStyle(0x4a5163, 1).fillCircle(x0 + 4, y0 + h - 5, 2).fillCircle(x0 + w - 4, y0 + h - 5, 2);
    if (p.crack) g.lineStyle(3, OUT, 1)
      .strokePoints([{ x: x0 + w * .22, y: y0 }, { x: x0 + w * .4, y: y0 + h * .45 }, { x: x0 + w * .3, y: y0 + h * .62 }, { x: x0 + w * .52, y: y0 + h }], false)
      .strokePoints([{ x: x0 + w * .4, y: y0 + h * .45 }, { x: x0 + w * .72, y: y0 + h * .3 }, { x: x0 + w * .86, y: y0 }], false);
    g.lineStyle(3, OUT, 1).strokeRoundedRect(x0, y0, w, h, 5);
  }
  function makePlates() {
    if (foe.box) foe.box.destroy();
    const box = foe.box = sc.add.container(foe.img.x, foe.img.y).setDepth(19);
    R.plates = [];
    R.phaseWords.forEach((ws, ph) => {
      if (!ws.length) return;
      const half = Math.ceil(ws.length / 2), rows = ws.length <= 3 ? [ws] : [ws.slice(0, half), ws.slice(half)];
      rows.forEach((row, ri) => {
        const y = BANDS[ph] + (rows.length > 1 ? (ri ? 1 : -1) * (PLATE.h + PLATE.gap) / 2 : 0);
        let x = BAND_X - (row.reduce((s, w) => s + plateW(w), 0) + PLATE.gap * (row.length - 1)) / 2;
        row.forEach(w => {
          const pw = plateW(w), p = { w, phase: ph, x0: x + pw / 2, y0: y, tr: chunkTricky(w), st: 'on', mark: false, crack: false, red: false };
          buildPlate(p); R.plates.push(p);
          x += pw + PLATE.gap;
        });
      });
    });
    // the plates go where he goes: his stagger, his lean, his fall
    FX.push({ step: () => { if (!foe || !box.active) return; box.x = foe.img.x; box.y = foe.img.y; box.angle = foe.img.angle; box.alpha = foe.img.alpha; } });
  }
  function buildPlate(p) {
    const pw = plateW(p.w), pc = p.pc = sc.add.container(p.x0, p.y0), g = p.g = sc.add.graphics();
    // the weak spot's glow (steady in calm mode)
    const glow = p.tr.some(Boolean) ? sc.add.graphics().setBlendMode(Phaser.BlendModes.ADD) : null;
    if (glow) {
      p.tr.forEach((t, i) => { if (t) glow.fillStyle(0xffaa3c, .7).fillCircle(-pw / 2 + PLATE.pad + (i + .5) * PLATE.seg, 0, 16); });
      pc.add(glow);
      if (!calm()) sc.tweens.add({ targets: glow, alpha: .3, duration: 650, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    }
    pc.add(g); foe.box.add(pc);
    drawPlate(p);
  }
  // a knockdown (23-52 'rematch'): a plate he'd knocked off clanks back on
  function replate(p) {
    if (p.pc && p.pc.active) p.pc.destroy();
    Object.assign(p, { st: 'on', crack: false, red: false, mark: false });
    buildPlate(p);
    p.pc.y = p.y0 - 140; p.pc.alpha = 0;
    sc.tweens.add({ targets: p.pc, y: p.y0, alpha: 1, duration: calm() ? 260 : 340, ease: 'Bounce.Out' });
    AUDIO.play('strike', { rate: 1.25, vol: .55 });
  }
  const plateOf = w => (R.plates || []).find(p => p.w === w && p.st !== 'off');
  function markPlate(w) { (R.plates || []).forEach(p => { const m = p.w === w && p.st !== 'off'; if (p.mark !== m) { p.mark = m; drawPlate(p); } }); }
  const plateAt = p => ({ x: foe.img.x + p.pc.x, y: foe.img.y + p.pc.y });
  // right first go: knocked clean off (a weak spot bursts); after a slip: cracked, then it drops
  function plateOff(p, lit) {
    if (!p || p.st === 'off') return;
    p.st = 'off'; p.mark = false; drawPlate(p);
    const at = plateAt(p), weak = p.tr.some(Boolean);
    if (lit) {
      AUDIO.play('strike', { rate: 1.5, vol: .8 }); playGap('thwack', { rate: 1.2 }, 60);
      star(at.x, at.y, weak ? 60 : 40);
      if (weak) { freeze(90); emit.sparks.explode(calm() ? 6 : 20, at.x, at.y); }
      sc.tweens.add({ targets: p.pc, x: p.pc.x + rand(90, 170), y: p.pc.y - rand(90, 170), angle: rand(200, 420), alpha: 0, duration: calm() ? 450 : 650, ease: 'Quad.Out', onComplete: () => p.pc.destroy() });
    } else {
      p.crack = true; drawPlate(p);
      AUDIO.play('strike', { rate: .85, vol: .7 });
      mcAt(380, () => { AUDIO.play('thwack', { rate: .7, vol: .6 }); sc.tweens.add({ targets: p.pc, y: p.pc.y + 260, angle: rand(-40, 40), alpha: 0, duration: 700, ease: 'Quad.In', onComplete: () => p.pc.destroy() }); });
    }
  }
  // a miss: the Boss steals the word (its plate flashes red); it comes back later in the same phase
  function plateStolen(p) {
    if (!p) return;
    p.red = true; p.mark = false; drawPlate(p);
    setTimeout(() => { if (p.st !== 'off') { p.red = false; drawPlate(p); } }, 800);
  }
  // INFERNO scorches the plates still on in this phase: they crack (each still needs its own word to come off)
  function scorch() { (R.plates || []).forEach(p => { if (p.st !== 'off' && p.phase === R.phase && !p.crack) { p.crack = true; drawPlate(p); } }); }
  const foeTint = () => { if (!foe) return; const t = PHASE_TINT[R.phase || 0]; if (t) foe.img.setTint(t); else foe.img.clearTint(); };
  // a hit lands: a flash on him (not in calm mode), a freeze, a shake and a stagger
  function foeStagger(big) {
    if (!foe) return;
    if (!calm()) { foe.img.setTintFill(0xffffff); setTimeout(foeTint, 90); }
    freeze(big ? 150 : 110); shake(big ? 260 : 200, big ? 18 : 14, 1, .6);
    AUDIO.play('hit', { rate: big ? .7 : .85, vol: .8 });
    if (!calm()) sc.tweens.add({ targets: foe.img, x: foe.x + (big ? 48 : 30), angle: big ? 8 : 5, duration: 130, yoyo: true, ease: 'Quad.Out' });
  }
  function bossHP() {
    const el = $('#bhp'); if (!el) return;
    const ph = R.phaseWords || [R.bossWords];
    el.innerHTML = ph.map((ws, p) => ws.length ? `<span class="bph${p === R.phase ? ' now' : p > R.phase ? ' later' : ''}">${ws.map(w => `<i class="bmv${R.bossDone.has(w.plain) ? '' : ' on'}" role="img" aria-label="${esc(POWERS.name(w))}">${POWERS.icon(w)}</i>`).join('')}</span>` : '').join('');
  }
  function bossStart() {
    const loadedW = WEEK.cur.words.filter(w => WEEK.isLoaded(WEEK.state(w.plain)));
    R.bossWords = shuf(loadedW.length ? loadedW : WEEK.cur.words);
    R.bossDone = new Set();
    // three phases, a third of the words each (10: 4, 3, 3; 14: 5, 5, 4)
    const n = R.bossWords.length, base = Math.floor(n / PHASES), extra = n % PHASES;
    R.phaseWords = []; let at = 0;
    for (let p = 0; p < PHASES; p++) { const c = base + (p < extra ? 1 : 0); R.phaseWords.push(R.bossWords.slice(at, at + c)); at += c; }
    R.phase = 0; R.stolenFight = 0; R.stolenPhase = 0; R.stolenSet = new Set();
    R.queue = R.bossWords.map(w => ({ w, rung: 4, week: WEEK.cur.id, phase: R.phaseWords.findIndex(ws => ws.includes(w)) }));
    makePlates();
    bossHP(); drawHeat();
    mon.face = 1;
    view(TYPE_VIEW, 600);
    say(`${R.bossWords.length} moves loaded. Hear it. Type it. Fire!`);
    setTimeout(bossNext, 900);
  }
  function bossNext() {
    if (!R.queue.length) return bossWin();
    R.item = R.queue.shift();
    R.word = R.item.w; R.rung = 4; R.wrong = 0; R.busy = false;
    markPlate(R.word);
    openTyper('whole');
  }
  // a wrong try: the Boss hits back (it costs nothing but a building or two), harder in each phase
  function foeHits() {
    if (!foe) return;
    const k = 1 + .25 * (R.phase || 0);
    AUDIO.play('roar', { rate: .9 - .05 * (R.phase || 0), vol: .7 });
    if (!calm()) sc.tweens.add({ targets: foe.img, x: foe.x - 40 * k, duration: 160, yoyo: true, ease: 'Quad.Out' });
    shockwave(mx() + 160, GROUND - 40, 260 * k, 12 * k, 1);
    if (!calm()) sc.cameras.main.shake(250, .008 * k);
  }
  // the word's own move (24-5: the one it loaded), fired at the Boss; it lands on the word's plate
  const BOSS_POP = { stomp: 'STOMP!', sweep: 'SWEEP!', beam: 'BEAM!', mega: 'MEGA!' };
  // the names pop over the Boss's chest: as they rise and fade (with a count under them) they stay clear of his plate
  // and Gully's line at the top of the screen
  const BOSS_POP_Y = GROUND - 160;
  function bossMove(w, lit, p) {
    return new Promise(done => {
      if (!mon || !foe) return done();
      const kind = POWER(w.syl.length), k = 1 + .12 * (R.heat || 0), foeX = foe.x - 70;
      R.mv = { pop: null };
      R.powerUntil = Math.max(R.powerUntil || 0, now() + 4000);
      if (lit) R.fireUntil = Math.max(R.fireUntil || 0, now() + 4000);
      let hits = kind === 'mega' ? 2 : 1;
      const onFoe = () => {
        if (!foe || hits <= 0) return;
        hits--;
        if (hits > 0) { foeStagger(false); if (p && !p.crack) { p.crack = true; drawPlate(p); } return; } // Mega's beam: the first of its two hits
        foeStagger(lit);
        // the move his word loaded, by name, as Rampage's own (STOMP!, SWEEP!, BEAM!, MEGA!); after a slip, HIT!
        hitWord(lit ? BOSS_POP[kind] : 'HIT!', foe.x - 40, BOSS_POP_Y);
        plateOff(p, lit);
        bossHP();
      };
      const at = { onFoe, foeX, quiet: true };
      if (kind === 'stomp') return mvStomp(lit, k, done, true, at);
      if (kind === 'sweep') return mvSweep(lit, k, done, at);
      if (kind === 'beam') return mvBeam(lit, k, done, { dir: 1, toX: foeX, onFoe, quiet: true });
      mvBeam(lit, k, () => mvStomp(lit, k, done, true, at), { dir: 1, toX: foeX, onFoe, quiet: true });
    });
  }
  // full HEAT at the Boss: INFERNO in his monster's own look; the jet and the ground pound both land on him
  function bossInferno() {
    return new Promise(done => inferno(done, { foeX: foe.x - 70, popX: foe.x - 40, popY: BOSS_POP_Y, onFoe: () => { foeStagger(true); scorch(); }, onFoe2: () => foeStagger(true) }));
  }
  // a phase's plates all off: he reels back, roars, and comes on angrier
  async function phaseUp() {
    R.phase++; R.stolenPhase = 0; R.stolenSet.clear();
    bossHP(); foeTint();
    AUDIO.play('roar', { rate: .75 });
    shake(420, 16, 1, .7);
    emit.dust.explode(calm() ? 6 : 22, foe.x, GROUND - 6);
    if (foe.idle) { foe.idle.remove(); foe.idle = null; }
    foe.img.scaleY = foe.sy;
    if (!calm()) {
      sc.tweens.add({ targets: foe.img, x: foe.x + 60, angle: 10, duration: 260, yoyo: true, hold: 220, ease: 'Quad.Out' });
      foe.idle = sc.tweens.add({ targets: foe.img, scaleY: foe.sy * (1.02 + .01 * R.phase), duration: 900 - 220 * R.phase, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    }
    await wait(950);
  }
  /* ---------- 23-52 RULED A (5 Dec): can the fight be lost? WEEK.LOSE, in js/week.js: 'rematch' ---------- */
  const STOLEN_MAX = 3;
  // 'rematch': three words stolen in one phase knock his monster down. He's straight back up and that phase starts
  // again: its plates clank back on, the stolen words first. The phases already won stay won; HEAT starts again.
  async function knockdown() {
    const ph = R.phase;
    R.heat = 0; drawHeat();
    AUDIO.play('slam'); freeze(120); shake(380, 18, 1, .8);
    if (!calm()) sc.tweens.add({ targets: mon.sq, y: .8, x: 1.15, duration: 220 });
    tilt(-75, 220);
    emit.dust.explode(calm() ? 6 : 24, mx(), GROUND - 6);
    await wait(900);
    tilt(0, 380);
    if (!calm()) sc.tweens.add({ targets: mon.sq, y: 1, x: 1, duration: 380, ease: 'Back.Out' });
    const mine = R.queue.filter(it => it.phase === ph), rest = R.queue.filter(it => it.phase !== ph);
    const again = R.plates.filter(p => p.phase === ph && p.st === 'off');
    again.forEach((p, i) => { R.bossDone.delete(p.w.plain); mcAt(i * 120, () => replate(p)); });
    R.queue = [...mine.filter(it => R.stolenSet.has(it.w.plain)), ...mine.filter(it => !R.stolenSet.has(it.w.plain)),
      ...again.map(p => ({ w: p.w, rung: 4, week: WEEK.cur.id, phase: ph })), ...rest];
    R.stolenPhase = 0; R.stolenSet.clear();
    bossHP();
    await wait(450 + again.length * 120);
  }
  // 'wait': three words stolen in one fight and the Boss wins tonight. He walks off, and he's back tomorrow (WEEK.bossRest)
  // with every word; the home's step says he's resting until then.
  async function bossWinsTonight() {
    R.on = false; R.typing = false; if (kb) { kb.destroy(); kb = null; } $('#typer').innerHTML = '';
    WEEK.bossRest();
    AUDIO.play('roar', { rate: .8 });
    if (foe.idle) { foe.idle.remove(); foe.idle = null; }
    sc.tweens.add({ targets: foe.img, x: DW + 280, duration: calm() ? 900 : 1600, ease: 'Quad.In' });
    await wait(1700);
    view(0, 600); say(''); $('#hud').hidden = true;
    NAV.round(false);
    $('#over').innerHTML = `<div class="card2"><h1>Rematch tomorrow.</h1>
  <p>${esc(bossSays('wins', 'Grumblor won this one.', n => `${n} won this one.`))} Every word he took comes back tomorrow.</p>
  <div class="row"><a class="btn hot big" href="./">Home</a></div></div>`;
  }
  // 'wait', the same day: he's resting
  function restingCard() {
    $('#hud').hidden = true;
    $('#over').innerHTML = `<div class="card2"><h1>Boss of the week</h1>
  <p>${esc(bossSays('resting', 'Grumblor is resting. Rematch tomorrow.', n => `${n} is resting. Rematch tomorrow.`))}</p>
  <div class="row"><button class="btn hot big" id="toRp">Rampage</button><a class="btn big" href="./">Home</a></div></div>`;
    $('#toRp').onclick = () => { AUDIO.play('whoosh'); location.replace('rampage.html'); };
  }
  async function bossAnswered(right) {
    const w = R.word, first = right && T.tries <= 1, p = plateOf(w);
    const res = WEEK.answer(w.plain, 4, first, T.tries, 'boss', R.item.week);
    R.done.push({ w, rung: 4, right, first, res });
    R.heat = first ? Math.min(HEAT_MAX, (R.heat || 0) + 1) : Math.max(0, (R.heat || 0) - 1);
    drawHeat();
    if (!right) {
      plateStolen(p);
      R.stolenFight++; R.stolenPhase++; R.stolenSet.add(w.plain);
      const later = R.queue.findIndex(it => it.phase > R.item.phase);
      R.queue.splice(later < 0 ? R.queue.length : later, 0, R.item); // back later in the same phase
      await wait(800);
      if (!R.on) return;
      // 23-52 (WEEK.LOSE): as now, a knockdown and straight back up, or the Boss wins tonight
      if (WEEK.LOSE === 'wait' && R.stolenFight >= STOLEN_MAX) return bossWinsTonight();
      if (WEEK.LOSE === 'rematch' && R.stolenPhase >= STOLEN_MAX) await knockdown();
      if (R.on) bossNext();
      return;
    }
    R.bossDone.add(w.plain);
    addChips(first ? 2 : 1);
    if (p) { p.mark = false; drawPlate(p); }
    const finisher = first && R.heat >= HEAT_MAX;
    $('#flash').innerHTML = `<div class="wflash${first ? ' hot' : ''}"><div class="big">${wordHTML(w)}</div>${w.tip ? `<div class="tip">${esc(w.tip)}</div>` : ''}</div>`;
    AUDIO.play(first ? 'rankup' : 'combo', { vol: .8 });
    // the card has the screen to itself, then his word's chunks fly into the monster (23-42 A), then its move
    await wait(700);
    if (R.on && mon) await loadChunks(first);
    if (R.on && mon) await bossMove(w, first, p);
    if (p && p.st !== 'off') { plateOff(p, first); bossHP(); } // the word is in: its plate comes off whatever the move did
    $('#flash').innerHTML = '';
    if (finisher && R.on && foe) { R.heat = 0; drawHeat(); await bossInferno(); }
    await wait(250);
    if (!R.on) return;
    for (let i = 0; i < PHASES && R.queue.length && R.queue[0].phase > R.phase; i++) await phaseUp();
    if (R.on) bossNext();
  }
  async function bossWin() {
    if (R.won) return; // a fight is won once (week complete gives its crate once: brief 16)
    R.won = true;
    R.on = false;
    // a word's keyboard never stays open under Week complete (a real win closes it first; a quick win, as the checks
    // make, could come while the next word's was open, and the card sat over its keys)
    R.typing = false; if (kb) { kb.destroy(); kb = null; } $('#typer').innerHTML = '';
    WEEK.beatBoss();
    addChips(15);
    hitWord('K.O.', foe.x, GROUND - 360);
    AUDIO.play('boom');
    if (foe.idle) foe.idle.remove();
    if (!calm()) sc.cameras.main.shake(700, .016);
    sc.tweens.add({ targets: foe.img, y: foe.img.y + 420, angle: 22, alpha: calm() ? 0 : 1, duration: 1700, ease: 'Quad.In' });
    await wait(900);
    unleash('stomp');
    await wait(1800);
    view(0, 600);
    say('');
    AUDIO.play('win');
    $('#hud').hidden = true;
    // right first go: each word's first try in this fight (a word that came back doesn't count twice)
    const firstTry = new Map();
    R.done.forEach(d => { if (!firstTry.has(d.w.plain)) firstTry.set(d.w.plain, d.first); });
    const firsts = [...firstTry.values()].filter(Boolean).length;
    // Week complete: Gully does an emote beside the heading, if he's bought any (brief 23-12)
    const emo = window.EMOTE ? EMOTE.stageHTML() : '';
    const winCard = prizeLine => `<div class="card2">
  ${emo ? `<div class="emohead"><h1>Week complete.</h1>${emo}</div>` : '<h1>Week complete.</h1>'}
  <p>${esc(bossSays('beaten', 'Grumblor is beaten. The puffins are thrilled.', n => `${n} is beaten.`))} Every word of the week, spelled whole.</p>
  <div class="stats"><div><b>${WEEK.cur.words.length}</b><span>words spelled whole</span></div><div><b>${firsts}</b><span>right first go</span></div><div><b>+${R.chips}</b><span>chips</span></div></div>
  ${prizeLine ? `<p class="prized">${esc(prizeLine)}</p>` : ''}<p>The rest of the week is free play.</p>
  <div class="row"><a class="btn hot big" href="./">Home</a></div>
</div>`;
    // week complete (brief 16, 16-5 and 16-16), once a week: the week's villain, case closed; the mystery crate (a Chip
    // Shop thing he doesn't own yet, any kind, or chips if he owns the lot), in place of picking one of two prizes; and
    // next week's villain as a shadow. Then the score, as before.
    const sh = STORE.shop, wk = WEEK.cur.id;
    sh.prizes = Array.isArray(sh.prizes) ? sh.prizes : [];
    NAV.round(false); // Week complete: the round is over (brief 20)
    if (!window.SHOP || sh.prizes.includes(wk)) { $('#over').innerHTML = winCard(''); if (emo) EMOTE.playStage($('#over')); return; }
    const left = SHOPDATA.ITEMS.filter(i => !SHOP.owns(i.id));
    const it = left.length ? left[Math.floor(Math.random() * left.length)] : null;
    if (it) SHOP.givePrize(it.id); else addChips(SHOPDATA.PRIZE_CHIPS);
    sh.prizes.push(wk); STORE.saveShop();
    AUDIO.play('rankup');
    const KIND = { monster: 'A new monster for Rampage.', town: 'A new town for Rampage.', move: 'A new power move.', outfit: `For ${it && it.who === 'gully' ? 'Gully' : 'Gordon'}.`, emote: 'A new emote for Gully.' };
    const crate = it ? `${it.name}. ${KIND[it.kind] || ''} Yours now.` : `${SHOPDATA.PRIZE_CHIPS} chips. You own the whole shop already.`;
    const v = await weekVillain(wk), name = WEEK.bossName();
    const line = bossSays('liedown', 'Grumblor is having a lie-down.', n => `${n} is having a lie-down.`) + (v && v.name !== name ? ` ${v.name} is off the streets.` : '');
    $('#over').innerHTML = `<div class="card2 wkdone"><h1>Week complete.</h1><p>${esc(line)}</p>
  <div class="wkboxes">
   <div class="box"><div class="art">${v ? await villainPic(v) : ''}</div><span class="stamp">CASE CLOSED</span><b>${esc(v ? v.name : name)}</b><span>The file is stamped Caught.</span></div>
   <div class="box"><div class="art">${it ? SHOP.pic(it, it.kind === 'town' ? 220 : 170) : ART.I.chip}</div><b>From the mystery crate</b><span>${esc(crate)}</span></div>
   <div class="box"><div class="art sil">${await nextShadow()}</div><span class="q" aria-hidden="true">?</span><b>Next week’s villain</b><span>Classified. Opens ${WEEK.dayName()}.</span></div>
  </div><div class="row"><button class="btn yel big" id="doneOk">Back to the street</button></div></div>`;
    $('#doneOk').onclick = () => { AUDIO.play('tap'); $('#over').innerHTML = winCard(`From the mystery crate: ${it ? it.name : `${SHOPDATA.PRIZE_CHIPS} chips`}.`); if (emo) EMOTE.playStage($('#over')); };
  }
  // the week's villain file, its mugshot and the next week's shadow: loaded only for week complete (Rampage doesn't
  // carry Villain Files' drawings otherwise)
  const loadJS = src => new Promise(res => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = res; document.head.appendChild(s); });
  const loadCSS = href => new Promise(res => { if (document.querySelector(`link[href="${href}"]`)) return res(); const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; l.onload = res; l.onerror = res; document.head.appendChild(l); });
  async function weekVillain(id) {
    const W = window.GCH_WEEKS || {};
    if (!(W[id] && 'villain' in W[id]) && !(WEEK.weeks[id] && WEEK.weeks[id].light)) await loadJS(`weeks/${id}/villain.js`);
    return (W[id] || {}).villain || null;
  }
  async function villainPic(v) {
    await loadCSS('css/files.css');
    if (!window.IMP_ART) await loadJS('js/imposter-art.js');
    if (!window.VART) await loadJS('js/villain-art.js');
    return window.VART ? `<span class="vf">${VART.mug(v.art, null, 200)}</span>` : ''; // .vf: Villain Files' own noir tokens
  }
  // next week's villain: its own shape if next week is made already (its Boss, drawn whole), or a plain shadow
  async function nextShadow() {
    const cur = WEEK.cur, ids = window.GCH_WEEK_IDS || [];
    const later = ids.map(id => ({ id, w: ((window.GCH_WEEKS || {})[id] || {}).words || {} })).filter(x => x.w.weekOf && cur.weekOf && x.w.weekOf > cur.weekOf).sort((a, b) => (a.w.weekOf < b.w.weekOf ? -1 : 1))[0];
    if (later && (later.w.files || []).includes('boss')) {
      await WEEK.extras(later.id);
      const b = WEEK.boss(later.id);
      if (b && b.svg) return b.svg.replace(/<svg\b/, '<svg class="shadow" width="190" height="172"');
    }
    return '<svg viewBox="0 0 200 200" width="172" height="172" aria-hidden="true"><path d="M44 192Q30 104 66 70Q70 34 92 52Q102 22 124 46Q150 34 146 72Q176 104 160 192Z" fill="#07050c" stroke="#3b3152" stroke-width="5" stroke-linejoin="round"/><ellipse cx="102" cy="194" rx="66" ry="6" fill="#07050c" opacity=".6"/></svg>';
  }

  // for testing: the round, and quick ways in
  window.RP = { R, blocks, tiles, EN, spend, next() { if (R.typing) { R.typing = false; if (kb) { kb.destroy(); kb = null; } $('#typer').innerHTML = ''; view(0); } clearTiles(); $('#flash').innerHTML = ''; nextWord(); }, word: n => WEEK.cur.words.find(w => w.plain === n), get mon() { return mon; }, get foe() { return foe; }, startRound, finale, catchNeeded() { const need = needText(); const t = [...tiles].find(o => !o.caught && o.text === need); if (t) catchTile(t); return !!t; }, dropNeed() { popFromTown(needText(), true); }, setLeft(ms) { R.end = now() + ms; }, unleash, tap, swipe, type(s) { if (kb) kb.type(s); }, fire: checkTyped, get T() { return T; }, useTown, loosen, get townNow() { return townNow; }, monsterList, bossWin, monsterCard,
    // the feel (brief 23)
    get CAM() { return CAM; }, get MC() { return MC; }, get FX() { return FX; }, get FLIES() { return FLIES; }, get stopped() { return stopped; }, get SHK() { return SHK; }, get dim() { return dimRect ? dimRect.alpha : 0; }, get scale() { return scale; }, get VIEW() { return VIEW; }, finishWord, leapTo, pawSmash, nearBlock, inferno, fitStage, drawHeat, addBuilding, removeBlock, nextStreet,
    // the Boss V2 (brief 23, 23-2)
    get boss() { return { plates: R.plates || [], phase: R.phase, phaseWords: R.phaseWords || [], queue: R.queue, stolen: [R.stolenFight, R.stolenPhase] }; }, bossMove, phaseUp, chunkTricky, knockdown };

  // a card tall enough to reach the top corner keeps its first row clear of the back arrow (brief 20)
  const clearCard = () => NAV.clearOf($('#over .card2 > :first-child'));
  new MutationObserver(clearCard).observe($('#over'), { childList: true });
  addEventListener('resize', clearCard);
  WEEK.ready.then(() => {
    AUDIO.loadVoices();
    hud();
    if (BOSS && !WEEK.bossOpen() && !/[?&]force\b/.test(location.search)) return lockedCard();
    if (BOSS && WEEK.bossResting() && !/[?&]force\b/.test(location.search)) return restingCard();
    monsterCard();
  });
  if (rmq.addEventListener) rmq.addEventListener('change', () => document.body.classList.toggle('calm', calm()));
})();
