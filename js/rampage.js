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
   Reduce Motion (the iPad's, or the Grown-ups' "Always calm"): no shaking, no swaying (his crab legs still step, slower), fewer bits flying. */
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
  const DW = 1180, DH = 820, GROUND = 742, TYPE_VIEW = 300;
  const ROUND_MS = 120000;
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.random() * a.length | 0];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const now = () => performance.now();
  const wait = ms => new Promise(r => setTimeout(r, ms));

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

  /* ---------- the stage: 1180 x 820, scaled to fit the screen ---------- */
  const rp = $('#rp');
  let scale = 1, VIEW = 0; // VIEW: how far the camera has moved down the world (to make room for the keyboard)
  function fitStage() {
    scale = Math.min(innerWidth / DW, innerHeight / DH);
    rp.style.transform = `translate(${(innerWidth - DW * scale) / 2}px, ${(innerHeight - DH * scale) / 2}px) scale(${scale})`;
  }
  addEventListener('resize', fitStage);
  fitStage();
  const toWorld = e => { const r = rp.getBoundingClientRect(); return { x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale + VIEW }; };
  const elAt = el => { const r = el.getBoundingClientRect(), b = rp.getBoundingClientRect(); return { x: (r.left - b.left) / scale, y: (r.top - b.top) / scale, w: r.width / scale, h: r.height / scale }; };

  // the sky: dusk, a low sun and the far-off town (the near town is all physics)
  (function sky() {
    const r = ART.rng(7);
    let far = '';
    for (let x = -20; x < DW + 40;) { const w = 50 + r() * 70, h = 120 + r() * 230; far += `<rect x="${x.toFixed(0)}" y="${(GROUND - h).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" fill="#4a2350"/>`; for (let k = 0; k < 4; k++) if (r() < .5) far += `<rect x="${(x + 10 + r() * (w - 24)).toFixed(0)}" y="${(GROUND - h + 16 + r() * (h - 40)).toFixed(0)}" width="8" height="10" fill="#ffb36b" opacity=".5"/>`; x += w + 6; }
    $('#sky').innerHTML = `<svg viewBox="0 0 ${DW} ${DH}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="rpsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1440"/><stop offset=".55" stop-color="#9e3150"/><stop offset=".9" stop-color="#f07a45"/></linearGradient></defs>
      <rect width="${DW}" height="${DH}" fill="url(#rpsky)"/><circle cx="930" cy="470" r="120" fill="#ffcf7a" opacity=".5"/><g opacity=".75">${far}</g></svg>`;
  })();

  /* ---------- the round ---------- */
  const R = { burn: new Map(), on: false, item: null, word: null, rung: 2, filled: 0, wrong: 0, queue: [], done: [], powers: [], smashed: 0, chips: 0, end: 0, busy: false, typing: false, needAt: 0, sinceNeed: 0, monster: null };
  function addChips(n) { if (n <= 0) return; S.chips += n; R.chips += n; STORE.save(); const c = $('#rchips'); if (c) c.textContent = S.chips; }

  /* ---------- Phaser and Matter ---------- */
  let game = null, sc = null, M = null, q = 1, mon = null, foe = null;
  const blocks = new Set(), tiles = new Set();
  const CAT = { world: 1, block: 2, mon: 4, tile: 8 };
  const BW = 58, BH = 46, MW = 130, MH = 220;
  const PAL = [
    { fill: 0x9aa3b2, side: 0x5f6878, win: 0xffe9a3 }, { fill: 0xc9734a, side: 0x8f4a2e, win: 0xffe9a3 },
    { fill: 0x6fa3a0, side: 0x3f6f6c, win: 0xfff3c4 }, { fill: 0xd8b25a, side: 0x9c7a2c, win: 0xfff3c4 },
  ];
  const SLOTS = (BOSS ? [{ x: 110 }, { x: 560 }, { x: 735 }] : [{ x: 120 }, { x: 290 }, { x: 700 }, { x: 890 }, { x: 1070 }]).map(s => Object.assign(s, { emptyAt: 0 }));
  const START_X = BOSS ? 320 : 470;
  const emit = {};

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
    PAL.forEach((p, i) => { blockTex('b' + i, p, false); blockTex('b' + i + 'c', p, true); });
    ARM.forEach((p, i) => { armourTex('a' + i, p, false); armourTex('a' + i + 'c', p, true); });
    dotTex('dot', 8, 0xffffff); dotTex('spark', 5, 0xfff3b0); shardTex(); flameTex();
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
    emit.debris = PAL.map(p => bits('shard', { tint: [p.fill, p.side], scale: { min: .6, max: 1.3 } }));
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
        if (mon && mon.air && (a === mon || b === mon) && mon.body.velocity.y >= -1 && now() - mon.airAt > 150) land();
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
     - ordinary blocks break to paws, but paw-smashing pays only a trickle of chips;
     - ARMOURED buildings (a steel tower, the town hall) shrug off paws: only a word's power move breaks them, and they
       hold most of the chips;
     - anything a power move breaks pays, and a flattened town stays flat until a word calls in the next street. */
  const ARM = [ // armoured: a steel tower, and the town hall (stone with gold windows)
    { fill: 0x7d8a9c, side: 0x4f5a6a, win: 0x9fd3e6, band: 0xc9d3e0 }, { fill: 0xe0d4b4, side: 0xa89870, win: 0xffd23f, band: 0xffd23f },
  ];
  // per armoured block; one per 8 blocks a power move breaks; one per 25 his paws break (so ranks don't race away)
  const CHIPS = { armour: 1, powerEvery: 8, pawEvery: 25 };
  function addBlock(x, y, pal, slot, safeMs = 0, armour = false) {
    const body = sc.matter.add.rectangle(x, y, BW, BH, { friction: .9, frictionStatic: 1.2, restitution: .02, density: armour ? .006 : .0012, slop: .02,
      collisionFilter: { category: CAT.block, mask: CAT.world | CAT.block | CAT.mon }, label: 'blk' });
    const img = sc.add.image(x, y, (armour ? 'a' : 'b') + pal).setDisplaySize(BW, BH).setDepth(10);
    const o = { kind: 'blk', body, img, pal, slot, hp: armour ? 3 : 2, armour, safe: now() + safeMs, hurtAt: 0 };
    body.gch = o;
    blocks.add(o);
    return o;
  }
  // armour: 0 = no, 1 = the steel tower (tall and thin), 2 = the town hall (wide and low)
  function addBuilding(i, fromSky, armour = 0) {
    const s = SLOTS[i];
    const cols = armour === 1 ? 2 : armour === 2 ? 3 : 2 + (Math.random() < .45 ? 1 : 0);
    const rows = armour === 1 ? 7 : armour === 2 ? 4 : 4 + (Math.random() * 5 | 0);
    const pal = armour ? armour - 1 : Math.random() * PAL.length | 0;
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
    const p = { x: o.body.position.x, y: o.body.position.y };
    removeBlock(o);
    (o.armour ? emit.steel : emit.debris[o.pal]).explode(calm() ? 3 : 9, p.x, p.y);
    emit.dust.explode(calm() ? 2 : 6, p.x, p.y);
    if (now() - crumbleAt > 70) { crumbleAt = now(); AUDIO.play('crumble', { rate: rand(.9, 1.3), vol: .55 }); }
    R.smashed++;
    if (R.on || R.finale) {
      // the chips are in the words: armour pays most, a power move's rubble pays some, paws a trickle
      // (while FIRE or INFERNO is burning, everything it breaks pays double)
      const mult = now() < (R.fireUntil || 0) ? 2 : 1;
      if (o.armour) { R.armourBroken++; addChips(CHIPS.armour * mult); emit.sparks.explode(calm() ? 3 : 10, p.x, p.y); }
      else if (now() < R.powerUntil) { const was = R.powerBroken; R.powerBroken += mult; if (Math.floor(R.powerBroken / CHIPS.powerEvery) > Math.floor(was / CHIPS.powerEvery)) addChips(1); }
      else { R.pawBroken++; if (R.pawBroken % CHIPS.pawEvery === 0) addChips(1); }
    }
    maybeDrop(p);
  }

  /* ---------- the monsters ---------- */
  async function makeMonster(m) {
    // on crab legs (Rory, 2 Dec 2026): standing, each half of the scuttle, and tucked up for a leap
    const kw = 270 * q, kh = 270 * q * ART.KJ.h / ART.KJ.w;
    await Promise.all([['kj', 'stand'], ['kjA', 'a'], ['kjB', 'b'], ['kjT', 'tuck']].map(([key, pose]) => svgTex(key, ART.kaijuSVG(m, 'all', ART.KJ.w, pose), kw, kh)));
    const body = sc.matter.add.rectangle(START_X, GROUND - MH / 2 - 2, MW, MH, { inertia: Infinity, friction: .05, frictionAir: .02, density: .02,
      collisionFilter: { category: CAT.mon, mask: CAT.world | CAT.block }, label: 'mon' });
    const img = sc.add.image(START_X, GROUND, 'kj').setDisplaySize(270, 270 * ART.KJ.h / ART.KJ.w).setOrigin(.5, .96).setDepth(20);
    mon = { kind: 'mon', body, img, face: 1, tx: null, air: false, airAt: 0, land: null, walkT: 0, m };
    body.gch = mon;
  }
  // the Boss: Grumblor (the week's villain), standing on the street, facing the player
  async function makeFoe() {
    const g = W.monsters.find(x => x.id === 'grumblor') || W.monsters[0];
    await svgTex('foe', ART.kaijuSVG(g, 'all', ART.KJ.w, 'stand'), 330 * q, 330 * q * ART.KJ.h / ART.KJ.w);
    const img = sc.add.image(985, GROUND + 4, 'foe').setDisplaySize(330, 330 * ART.KJ.h / ART.KJ.w).setOrigin(.5, .96).setDepth(18).setFlipX(true);
    foe = { img, m: g, hp: 0, x: 985 };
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
      shockwave(mx(), GROUND - 20, l.r || 470, 17, 2, 'power');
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
  function leapTo(p, k = 1) {
    if (mon.air) return;
    face(p.x);
    mon.tx = null;
    const tx = clamp(p.x, 80, DW - 80);
    mon.air = true; mon.airAt = now(); mon.land = { at: p, k };
    M.Body.setVelocity(mon.body, { x: clamp((tx - mx()) / 58, -13, 13), y: -10 });
    AUDIO.play('whoosh', { vol: .7 });
    setTimeout(landSafe, 2200);
  }

  /* ---------- hitting things ---------- */
  function push(o, vx, vy, spin = .15) {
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
    face(p.x); lunge(p.x);
    let hit = 0;
    for (const o of [...blocks]) {
      const dx = o.body.position.x - mx(), d = Math.hypot(o.body.position.x - p.x, o.body.position.y - p.y);
      if (d > 125) continue;
      hit++;
      const k = 1 - d / 150;
      push(o, Math.sign(dx || mon.face) * 17 * (.6 + k) * s, -9 * k * s, .4);
      hurt(o, d < 70 ? (s >= 1 ? 3 : 2) : 1, 'paw');
    }
    claw(p);
    emit.sparks.explode(calm() ? 4 : 12, p.x, p.y);
    if (!quiet) AUDIO.play(hit ? 'hit' : 'whoosh', { vol: hit ? .9 : .5, rate: rand(.95, 1.1) });
    if (hit && !calm()) sc.cameras.main.shake(120, .004);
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
    AUDIO.play(hit ? 'hit' : 'whoosh', { rate: 1.15, vol: .8 });
  }
  function roar() {
    AUDIO.play('roar');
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
    g.lineStyle(14, OUT, 1).beginPath().arc(cx, cy, 120, a - .9, a + .9).strokePath();
    g.lineStyle(7, 0xfff3c4, 1).beginPath().arc(cx, cy, 120, a - .9, a + .9).strokePath();
    sc.tweens.add({ targets: g, alpha: 0, duration: 300, onComplete: () => g.destroy() });
  }
  // a one-word hit, in a burst (world coordinates, shown where the camera is)
  function hitWord(text, x, y) {
    const el = document.createElement('div');
    el.className = 'hitw' + (calm() ? ' still' : '');
    el.textContent = text;
    el.style.left = clamp(x, 160, DW - 160) + 'px'; el.style.top = clamp(y - VIEW, 190, (R.typing ? 400 : DH - 120)) + 'px';
    $('#pows').appendChild(el);
    setTimeout(() => el.remove(), 1000);
  }

  /* ---------- power moves: bigger for longer words, and the biggest for a word typed whole ---------- */
  const POWER = n => n <= 2 ? 'stomp' : n === 3 ? 'sweep' : n === 4 ? 'beam' : 'mega';
  const POWER_NAME = { stomp: 'Stomp', sweep: 'Tail sweep', beam: 'Roar beam', mega: 'Mega', fire: 'FIRE', inferno: 'INFERNO' };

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
  function fire(dir, { toX, quiet } = {}) {
    if (!mon) return;
    dir = dir || sideWithMore();
    face(mx() + dir * 100);
    R.powerUntil = Math.max(R.powerUntil || 0, now() + 3800);
    R.fireUntil = Math.max(R.fireUntil || 0, now() + 3800);
    if (!quiet) hitWord('FIRE!', mx() + dir * 170, my() - 210);
    AUDIO.play('roar', { rate: .85 }); AUDIO.play('whoosh', { rate: .6, vol: .9 });
    setTimeout(() => AUDIO.play('boom', { vol: .7 }), 260);
    const x0 = mx() + dir * 105, y0 = my() - 78;
    const reach = toX !== undefined ? Math.max(120, (toX - x0) * dir) : 1100;
    // everything in the cone of flame catches, nearest first
    for (const o of blocks) {
      const dx = (o.body.position.x - x0) * dir, dy = Math.abs(o.body.position.y - y0);
      if (dx < -40 || dx > reach || dy > 80 + Math.max(0, dx) * .42) continue;
      ignite(o, now() + Math.max(0, dx) / 1.7, rand(450, 850));
      push(o, dir * rand(2, 5), -rand(1, 4), .15);
    }
    for (const t of tiles) if (t.body && (t.body.position.x - x0) * dir > 0 && (t.body.position.x - x0) * dir < reach) M.Body.setVelocity(t.body, { x: t.body.velocity.x, y: -6 });
    // the flame itself: a steady glowing cone, and bursts of fire from the mouth for about a second and a half
    const g = sc.add.graphics().setDepth(31);
    const len = Math.min(reach, 1100), x1 = x0 + dir * len;
    g.fillStyle(0xff5a2a, .28).fillTriangle(x0, y0 - 18, x0, y0 + 18, x1, y0 - 80 - len * .42).fillTriangle(x0, y0 + 18, x1, y0 + 80 + len * .42, x1, y0 - 80 - len * .42);
    g.fillStyle(0xffd23f, .35).fillTriangle(x0, y0 - 10, x0, y0 + 10, x1, y0 - 30 - len * .2).fillTriangle(x0, y0 + 10, x1, y0 + 30 + len * .2, x1, y0 - 30 - len * .2);
    sc.tweens.add({ targets: g, alpha: 0, delay: 1100, duration: 600, onComplete: () => g.destroy() });
    const em = dir > 0 ? emit.fireR : emit.fireL, t0 = now();
    const iv = setInterval(() => {
      if (!sc || now() - t0 > 1500) return clearInterval(iv);
      em.explode(calm() ? 4 : 11, x0, y0 + rand(-8, 8));
      if (!calm() && Math.random() < .5) emit.embers.explode(3, x0 + dir * rand(80, len), y0 + rand(-60, 60));
    }, 45);
    if (!calm()) {
      sc.cameras.main.shake(700, .01);
      sc.tweens.add({ targets: mon.img, scaleX: mon.img.scaleX * 1.06, scaleY: mon.img.scaleY * 1.06, duration: 260, yoyo: true, hold: 900 });
    }
  }
  async function inferno() {
    if (!mon || !R.on) return;
    R.infernos = (R.infernos || 0) + 1;
    hitWord('INFERNO!', DW / 2, 330);
    const glow = $('#glow'); if (glow) { glow.classList.remove('on'); void glow.offsetWidth; glow.classList.add('on'); }
    AUDIO.play('roar', { rate: .75 });
    for (let i = 0; i < 3 && (R.on || R.finale); i++) {
      fire(1, { quiet: true }); fire(-1, { quiet: true });
      await wait(1250);
    }
    if (mon && (R.on || R.finale)) hop(-13, { big: true, r: 640 });
    setTimeout(() => { const gl = $('#glow'); if (gl) gl.classList.remove('on'); }, 1500);
  }
  function drawCombo(lit) {
    const el = $('#rcombo'); if (!el) return;
    el.querySelectorAll('i').forEach((p, k) => p.classList.toggle('on', k < (lit !== undefined ? lit : R.combo)));
  }
  function unleash(kind) {
    if (!mon) return;
    if (kind === 'fire') return fire();
    if (kind === 'inferno') return inferno();
    // whatever breaks in the next few seconds was broken by the word: it pays
    R.powerUntil = Math.max(R.powerUntil || 0, now() + (kind === 'mega' ? 3400 : 2800));
    if (kind === 'stomp') { hitWord('STOMP!', mx(), my() - 200); AUDIO.play('roar', { rate: 1.1, vol: .7 }); return hop(-12, { big: true, r: 480 }); }
    if (kind === 'sweep') return sweep();
    if (kind === 'beam') return beam(sideWithMore());
    hitWord('MEGA!', mx(), my() - 210);
    beam(-1, true); beam(1, true);
    setTimeout(() => hop(-13, { big: true, r: 600 }), 700);
  }
  function sideWithMore() { let l = 0, r = 0; for (const o of blocks) (o.body.position.x < mx() ? l++ : r++); return r >= l ? 1 : -1; }
  function sweep() {
    hitWord('SWEEP!', mx(), my() - 200);
    AUDIO.play('whoosh'); setTimeout(() => AUDIO.play('boom', { vol: .8 }), 160);
    if (!calm()) sc.tweens.add({ targets: mon.img, scaleX: { from: mon.img.scaleX, to: -mon.img.scaleX }, duration: 120, yoyo: true, repeat: 2 });
    for (const o of [...blocks]) {
      const dx = o.body.position.x - mx(), ad = Math.abs(dx);
      if (ad > 760) continue;
      const k = 1 - ad / 900;
      push(o, Math.sign(dx || 1) * rand(15, 21) * k, -rand(5, 11) * k, .4);
      hurt(o, ad < 430 ? 3 : 2, 'power');
    }
    if (!calm()) {
      const g = sc.add.graphics().setDepth(31);
      g.lineStyle(26, OUT, 1).beginPath().arc(mx(), GROUND - 40, 330, Math.PI, 2 * Math.PI).strokePath();
      g.lineStyle(14, 0xffd23f, 1).beginPath().arc(mx(), GROUND - 40, 330, Math.PI, 2 * Math.PI).strokePath();
      sc.tweens.add({ targets: g, alpha: 0, scaleX: 1.2, duration: 420, onComplete: () => g.destroy() });
      sc.cameras.main.shake(350, .012);
    }
  }
  function beam(dir, quiet, toX) {
    face(mx() + dir * 100);
    if (!quiet) hitWord('BEAM!', mx() + dir * 200, my() - 200);
    AUDIO.play('strike', { rate: .8 }); setTimeout(() => AUDIO.play('boom'), 120);
    const y0 = my() - 70, x0 = mx() + dir * 90, x1 = toX !== undefined ? toX : dir > 0 ? DW + 40 : -40;
    for (const o of [...blocks]) {
      const ox = o.body.position.x, oy = o.body.position.y;
      if (Math.abs(oy - y0) > 120 || (ox - x0) * dir < -20 || (toX !== undefined && (ox - x1) * dir > 0)) continue;
      push(o, dir * rand(14, 20), -rand(3, 8), .5);
      hurt(o, 4, 'power');
    }
    const glow = Phaser.Display.Color.HexStringToColor(mon.m.glow || '#d8ff6b').color;
    const g = sc.add.graphics().setDepth(31);
    const draw = w => { g.clear(); g.fillStyle(OUT, 1).fillRect(Math.min(x0, x1), y0 - w / 2 - 6, Math.abs(x1 - x0), w + 12); g.fillStyle(glow, 1).fillRect(Math.min(x0, x1), y0 - w / 2, Math.abs(x1 - x0), w); g.fillStyle(0xffffff, 1).fillRect(Math.min(x0, x1), y0 - w / 6, Math.abs(x1 - x0), w / 3); };
    draw(90);
    if (calm()) { setTimeout(() => g.destroy(), 500); return; }
    sc.cameras.main.shake(420, .012);
    const st = { w: 90 };
    sc.tweens.add({ targets: st, w: 0, duration: 620, ease: 'Quad.In', onUpdate: () => draw(st.w), onComplete: () => g.destroy() });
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
      say(R.filled ? 'Not that one. It bounced off.' : 'Not the first chunk. It bounced off.');
      return;
    }
    o.caught = true;
    tiles.delete(o); dropTileBody(o);
    const slot = $$('#slots .sl2')[R.rung >= 4 ? 0 : R.filled], s = elAt(slot);
    o.el.classList.remove('new', 'nope'); o.el.classList.add('fly');
    o.el.style.transform = `translate(${s.x + (s.w - o.w) / 2}px, ${s.y + (s.h - o.h) / 2}px)`;
    setTimeout(() => o.el.remove(), 400);
    AUDIO.play('place');
    say('');
    if (R.rung >= 4) { R.filled = 1; drawSlots(); setTimeout(() => openTyper('whole'), 300); return; }
    R.filled++;
    drawSlots();
    if (R.filled >= R.word.syl.length) setTimeout(() => R.rung === 3 ? openTyper('fix') : finishWord(true), 380);
  }

  /* ---------- typing: Fix it (the missing letters) and Spell it whole ---------- */
  let kb = null;
  const T = { mode: '', typed: '', tries: 0 };
  function openTyper(mode) {
    R.typing = true;
    clearTiles();
    Object.assign(T, { mode, typed: '', tries: 0 });
    if (!BOSS) view(TYPE_VIEW);
    $('#typer').innerHTML = `<div class="tybar"><div class="tyline" id="tyline"></div><button class="btn small" id="tysent">In a sentence</button></div><div id="kbwrap"></div>`;
    $('#tysent').onclick = () => { const s = R.word.s.length ? R.word.s[Math.random() * R.word.s.length | 0] : ''; if (s) AUDIO.seq([() => AUDIO.word(R.word.plain), 250, () => AUDIO.line(`ws-${R.item.week}-${W.slug(R.word.plain)}-${R.word.s.indexOf(s)}`, s), 300, () => AUDIO.word(R.word.plain)]); };
    if (kb) kb.destroy();
    kb = KB.make($('#kbwrap'), {
      onKey: k => { const max = mode === 'fix' ? R.word.fix.size : 18; if (T.typed.length < max) { T.typed += k; drawTyper(); } },
      onBack: () => { T.typed = T.typed.slice(0, -1); drawTyper(); },
      onFire: checkTyped,
      onHear: () => AUDIO.word(R.word.plain),
    });
    drawTyper();
    say(mode === 'fix' ? 'Type the missing letters, then Fire!' : 'Hear it. Type it. Fire!');
    setTimeout(() => { if (R.typing) AUDIO.word(R.word.plain); }, 300);
  }
  function drawTyper(mark) {
    const w = R.word, line = $('#tyline');
    if (!line) return;
    if (T.mode === 'fix') {
      let k = 0;
      line.innerHTML = `<span class="tyw">${[...w.plain].map((ch, i) => {
        if (!w.fix.has(i)) return `<span class="tl">${esc(ch)}</span>`;
        const t = T.typed[k], cls = mark ? (t === ch ? ' ok' : ' bad') : '';
        const next = k === T.typed.length && !mark ? ' next' : '';
        k++;
        return `<span class="tl tg${cls}${next}">${t ? esc(t) : ''}</span>`;
      }).join('')}</span>`;
    } else {
      const shown = T.typed.split('');
      line.innerHTML = `<span class="tyw">${shown.map((ch, i) => `<span class="tl tt${mark ? (ch === w.plain[i] ? ' ok' : ' bad') : ''}">${esc(ch)}</span>`).join('')}${mark ? '' : '<span class="tl tg next"></span>'}</span>`;
    }
  }
  function checkTyped() {
    if (!R.typing || R.busy) return;
    const w = R.word;
    if (T.mode === 'fix' && T.typed.length < w.fix.size) { say('Fill every gap first.'); AUDIO.play('wrong', { vol: .4 }); return; }
    if (T.mode === 'whole' && !T.typed.length) { say('Type the word first.'); return; }
    const want = T.mode === 'fix' ? [...w.fix].sort((a, b) => a - b).map(i => w.plain[i]).join('') : w.plain;
    T.tries++;
    if (T.typed === want) { drawTyper(true); AUDIO.play('right'); return closeTyper(true); }
    drawTyper(true);
    AUDIO.play('wrong');
    if (BOSS) foeHits();
    if (T.tries < 2) {
      say(T.mode === 'fix' ? 'Not quite. The orange ones are wrong. Try again.' : 'Not quite. The orange letters are wrong. Try again.');
      // the gaps empty again; a whole word stays typed, so he can delete back to the first wrong letter
      setTimeout(() => { if (R.typing && T.tries === 1) { if (T.mode === 'fix') T.typed = ''; drawTyper(); } }, 900);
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
    } else await wait(500);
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
      R.queue = WEEK.pickRound(8);
      // never the same word twice in a row
      if (R.word && R.queue.length > 1 && R.queue[0].w.plain === R.word.plain) R.queue.push(R.queue.shift());
    }
    R.item = R.queue.shift();
    R.word = R.item.w; R.rung = R.item.rung;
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
    $('#rung').textContent = WEEK.RUNGS[R.rung];
    if (R.rung >= 4) { $('#slots').innerHTML = `<span class="sl2 wide${R.filled ? ' f' : ' next'}">${R.filled ? I.speaker.replace('<svg', '<svg class="kbi"') : '<span class="q">?</span>'}</span>`; return; }
    $('#slots').innerHTML = w.syl.map((s, i) => {
      const t = R.rung === 3 ? gapped(w, i) : s;
      return `<span class="sl2${i < R.filled ? ' f' : i === R.filled ? ' next' : ''}">${i < R.filled ? gapHTML(t) : ''}</span>`;
    }).join('');
  }
  function finishWord(right) {
    const w = R.word, rung = R.rung;
    R.busy = true;
    const first = right && (rung === 2 ? R.wrong === 0 : T.tries <= 1);
    const tries = rung === 2 ? R.wrong + 1 : T.tries;
    const res = WEEK.answer(w.plain, rung, first, tries, 'rampage', R.item.week);
    R.done.push({ w, rung, right, first, res });
    // a word is the haul: chips for the word, energy refilled, its power move, and the next street.
    // Right first time is FIRE and double chips, and builds the combo; after a slip it's the ordinary (smaller) move,
    // and the combo starts again. Nothing is taken away.
    if (right) { addChips(first ? (rung + 1) * 2 : rung + 1); refuel(); }
    let kind = null, combo = false;
    if (right) {
      if (first) { kind = 'fire'; R.combo++; R.firsts++; if (R.combo >= 3) { combo = true; R.combo = 0; } }
      else { kind = rung >= 3 ? 'beam' : POWER(Math.min(4, w.syl.length)); R.combo = 0; }
      R.powers.push(kind); drawTray();
    } else R.combo = 0;
    drawCombo(combo ? 3 : undefined);
    if (right) setTimeout(nextStreet, combo ? 5600 : 2600);
    const lad = !right ? "It'll be back." : res.newlyGot ? 'Got it! Spelled whole on two days.' : res.up ? `Up a rung: ${WEEK.RUNGS[res.rung]} next.` : rung >= 4 && first ? 'Spelled whole. Again on another day and it’s got.' : '';
    const note = first ? `Right first time: FIRE!${lad ? ' ' + lad : ''}` : lad;
    $('#flash').innerHTML = `<div class="wflash${first ? ' hot' : ''}"><div class="big">${wordHTML(w)}</div>${w.tip ? `<div class="tip">${esc(w.tip)}</div>` : ''}${note ? `<div class="ladder">${esc(note)}</div>` : ''}</div>`;
    if (right) { AUDIO.play(first ? 'rankup' : 'combo', { vol: .8 }); setTimeout(() => AUDIO.word(w.plain), 250); }
    if (kind) setTimeout(() => { if (R.on) unleash(kind); }, 900);
    if (combo) setTimeout(() => { if (R.on) { drawCombo(0); inferno(); } }, 2700);
    // (an INFERNO gets a few seconds to itself before the next word)
    setTimeout(() => { $('#flash').innerHTML = ''; if (R.on) nextWord(); }, !right ? 2000 : combo ? 6400 : 3000);
  }
  function drawTray() {
    $('#tray').innerHTML = R.powers.length ? `<span class="lbl">Powers</span>${R.powers.slice(-8).map(k => `<span class="pw">${POWER_NAME[k]}</span>`).join('')}` : '';
  }
  function say(t) { const s = $('#rsay'); if (!s) return; s.textContent = t; s.hidden = !t; }

  /* ---------- taps, drags and flicks on the town ---------- */
  let down = null;
  rp.addEventListener('pointerdown', e => {
    if (!R.on || !mon || R.typing || e.target.closest('button, a, .ck, .kb')) return;
    const p = toWorld(e);
    down = { p, t: now(), id: e.pointerId, moved: 0, drag: false };
  });
  rp.addEventListener('pointermove', e => {
    if (!down || e.pointerId !== down.id || !R.on) return;
    const p = toWorld(e);
    down.moved = Math.max(down.moved, Math.hypot(p.x - down.p.x, p.y - down.p.y));
    if (down.moved > 26 && now() - down.t > 140) { down.drag = true; mon.tx = clamp(p.x, 70, DW - 70); }
  });
  rp.addEventListener('pointerup', e => {
    if (!down || e.pointerId !== down.id || !R.on || R.typing) { down = null; return; }
    const p = toWorld(e), dt = now() - down.t, dx = p.x - down.p.x, dy = p.y - down.p.y, d = Math.hypot(dx, dy);
    if (!down.drag && d < 26) tap(p);
    else if (dt < 340 && d > 60) { const s = spend(EN.swipe); if (s) swipe(dx / d, dy / d, s); }
    down = null;
  });
  rp.addEventListener('pointercancel', () => { down = null; });
  function tap(p) {
    const b = mon.body.bounds;
    if (p.x > b.min.x - 10 && p.x < b.max.x + 10 && p.y > b.min.y - 40 && p.y < b.max.y) return roar();
    if (mon.air) return;
    if (Math.abs(p.x - mx()) < 270 && p.y > GROUND - 560) { const s = spend(EN.smash); if (s) smashAt(p, false, s); return; }
    const s = spend(EN.leap); if (s) leapTo(p, s);
  }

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
  function step(t, d) {
    if (!mon) return;
    const b = mon.body;
    if (!mon.air) {
      if (mon.tx != null) {
        const dx = mon.tx - b.position.x;
        const top = BOSS || R.energy >= EN.tired ? 7.5 : R.energy > 0 ? 4.5 : 3; // tired legs
        const vx = Math.abs(dx) < 8 ? 0 : clamp(dx * .1, -top, top);
        M.Body.setVelocity(b, { x: vx, y: b.velocity.y });
        if (Math.abs(dx) > 8) mon.face = Math.sign(dx); else mon.tx = null;
      } else M.Body.setVelocity(b, { x: b.velocity.x * .8, y: b.velocity.y });
    }
    // he scuttles on his crab legs: every other leg in turn and a small sway, no hop; legs tucked up in a leap.
    // Calm still steps the legs (slower) so he doesn't glide, with no sway.
    const walking = Math.abs(b.velocity.x) > .6 && !mon.air;
    if (walking) mon.walkT += d;
    const legs = mon.air ? 'kjT' : walking ? ['kjA', 'kj', 'kjB', 'kj'][Math.floor(mon.walkT / (calm() ? 150 : 75)) % 4] : 'kj';
    if (mon.img.texture.key !== legs) mon.img.setTexture(legs);
    const sway = walking && !calm() ? Math.sin(mon.walkT / 150) * 2 : 0;
    if (!sc.tweens.isTweening(mon.img)) {
      mon.img.setPosition(b.position.x, b.position.y + MH / 2 + 4);
      mon.img.angle = sway;
      mon.img.setFlipX(mon.face < 0);
    } else mon.img.y = b.position.y + MH / 2 + 4;
    for (const o of blocks) {
      o.img.setPosition(o.body.position.x, o.body.position.y);
      o.img.rotation = o.body.angle;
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
  <a class="btn sq" href="./" aria-label="Home">${I.back}</a>
  ${BOSS ? `<div class="bossplate"><b>${(foe ? foe.m : W.monsters[0]).parts.map(p => `<span class="word">${p.map(c => `<span class="c">${esc(c)}</span>`).join('')}</span>`).join(' ')}</b><span class="hp" id="bhp"></span></div>`
    : `<div class="wordbar"><button class="btn yel" id="rhear">${I.speaker} Hear it</button><div class="rungcol"><span class="rung" id="rung"></span><div class="slots2" id="slots"></div></div></div>`}
  <div class="rright"><span class="pill">${I.chip}<b id="rchips">${S.chips}</b></span>${BOSS ? '' : '<div class="ebox" id="renbox"><span class="elbl">Energy</span><div class="emeter"><i id="ren"></i></div></div><div class="ebox cbox" id="rcombo"><span class="elbl">Combo</span><span class="cpips"><i></i><i></i><i></i></span></div><div class="timer" aria-hidden="true"><i id="rtime"></i></div>'}</div>
</div>
<div class="rsay" id="rsay" hidden></div>
<div class="tray" id="tray"></div>`;
    const h = $('#rhear'); if (h) h.onclick = () => { if (R.word) AUDIO.word(R.word.plain); };
  }
  const toyRead = () => { try { return JSON.parse(localStorage.getItem('gullyToys') || '{}'); } catch (e) { return {}; } };
  const toyWrite = v => { try { localStorage.setItem('gullyToys', JSON.stringify(v)); } catch (e) { /* private mode */ } };
  function monsterCard() {
    const ms = BOSS ? W.monsters.filter(m => m.id !== 'grumblor') : W.monsters;
    const saved = ms.find(m => m.id === toyRead().monster);
    const cur = R.monster && ms.includes(R.monster) ? R.monster : saved || ms[0];
    $('#hud').hidden = true;
    const head = BOSS
      ? `<h1>Boss of the week</h1><p>Grumblor wants a rematch. Every word of the week, spelled whole. Hear it, type it, Fire!</p>`
      : `<h1>Rampage</h1><p>You are the monster. Smashing burns energy. Catch a word's chunks, in order, to refuel and fire a power move. Right first time, you breathe FIRE. Only power moves break armour.</p>
  <div class="how"><span>Drag: walk</span><span>Tap: smash</span><span>Flick: swipe</span><span>Tap a chunk: catch it</span></div>`;
    // Rampage is a sideways game: held upright, it asks for the iPad to be turned (the story asks the other way)
    const turn = innerHeight > innerWidth ? '<p class="turnme">Best sideways. Turn the iPad round.</p>' : '';
    $('#over').innerHTML = `<div class="card2">${head}${turn}
  <div class="mons">${ms.map(m => `<button class="mon" data-m="${m.id}" aria-pressed="${m.id === cur.id}">${ART.kaijuSVG(m, 'all', 200, 'stand')}<b>${m.parts.map(p => `<span class="word">${p.map(c => `<span class="c">${esc(c)}</span>`).join('')}</span>`).join(' ')}</b></button>`).join('')}</div>
  <div class="row"><button class="btn hot big" id="go">${BOSS ? 'Fight' : 'Rampage'}</button><a class="btn big" href="./">Home</a></div>
</div>`;
    R.monster = cur;
    $$('.mon').forEach(b => b.onclick = () => { R.monster = ms.find(m => m.id === b.dataset.m); AUDIO.play('tap'); $$('.mon').forEach(x => x.setAttribute('aria-pressed', x === b)); const t = toyRead(); t.monster = R.monster.id; toyWrite(t); });
    $('#go').onclick = () => { AUDIO.play('whoosh'); startRound(); };
  }
  function lockedCard() {
    $('#hud').hidden = true;
    const got = WEEK.gotCount(), need = WEEK.need();
    $('#over').innerHTML = `<div class="card2"><h1>Boss of the week</h1>
  <p>Grumblor is still asleep. Get ${need} words and he wakes up. You've got ${got}.</p>
  <p>A word is got when you spell it whole on two different days.</p>
  <div class="row"><a class="btn hot big" href="rampage.html">Rampage</a><a class="btn big" href="./">Home</a></div></div>`;
  }
  async function startRound() {
    $('#over').innerHTML = '';
    await startPhaser();
    [...blocks].forEach(removeBlock); clearTiles();
    if (mon) { sc.matter.world.remove(mon.body); mon.img.destroy(); mon = null; }
    if (foe) { foe.img.destroy(); foe = null; }
    // the first street: in Rampage, the steel tower and the town hall stand among the ordinary buildings
    SLOTS.forEach((s, i) => { s.emptyAt = 0; addBuilding(i, false, BOSS ? 0 : i === 1 ? 1 : i === 4 ? 2 : 0); });
    await makeMonster(R.monster);
    if (BOSS) await makeFoe();
    Object.assign(R, { on: true, finale: false, queue: [], done: [], powers: [], smashed: 0, chips: 0, end: now() + ROUND_MS, word: null, item: null, typing: false,
      energy: EN.max, powerUntil: 0, armourBroken: 0, powerBroken: 0, pawBroken: 0, armourSwap: 0, toldArmour: false,
      burn: new Map(), combo: 0, firsts: 0, fireUntil: 0, infernos: 0 });
    hud(); drawTray(); drawEnergy(); $('#hud').hidden = false;
    AUDIO.play('roar');
    if (BOSS) return bossStart();
    say('Drag to walk. Tap to smash.');
    setTimeout(() => { if (R.on && R.filled === 0 && !R.typing) say(''); }, 5000);
    nextWord();
    clearInterval(R.timer);
    R.timer = setInterval(tick, 200);
  }
  function tick() {
    const left = Math.max(0, R.end - now());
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
    const list = (R.powers.length ? R.powers : ['stomp']).slice(-8);
    for (const k of list) { unleash(k); await wait(k === 'mega' ? 1900 : 1300); }
    await wait(1200);
    R.finale = false;
    endCard();
  }
  const DONE_LABEL = d => !d.right ? 'Shown' : d.first ? 'First time: FIRE' : d.rung >= 4 ? 'Spelled whole' : d.rung === 3 ? 'Fixed' : 'Built';
  function endCard() {
    AUDIO.play('win');
    $('#hud').hidden = true;
    $('#over').innerHTML = `<div class="card2">
  <h1>Rampage over.</h1>
  ${R.done.length ? `<div class="dlist">${R.done.slice(0, 8).map(d => `<div class="dl">${wordHTML(d.w)}<span class="dr">${DONE_LABEL(d)}${d.res.newlyGot ? '. Got it!' : d.res.up ? '. Up a rung' : ''}</span></div>`).join('')}${R.done.length > 8 ? `<p class="dmore">and ${R.done.length - 8} more</p>` : ''}</div>` : '<p>No words this time. The town got off lightly. So did the chips.</p>'}
  <div class="stats"><div class="hot"><b>${R.firsts}</b><span>right first time</span></div><div><b>${R.done.filter(d => d.right).length}</b><span>words</span></div><div><b>+${R.chips}</b><span>chips</span></div><div><b>${R.armourBroken}</b><span>armour</span></div><div><b>${R.smashed}</b><span>blocks</span></div></div>
  <div class="row"><button class="btn hot big" id="again">Again</button><a class="btn big" href="./">Home</a></div>
</div>`;
    $('#again').onclick = () => { AUDIO.play('whoosh'); startRound(); };
  }

  /* ---------- Boss of the week ---------- */
  function bossHP() {
    const el = $('#bhp'); if (!el) return;
    el.innerHTML = R.bossWords.map((w, i) => `<i class="${R.bossDone.has(w.plain) ? '' : 'on'}"></i>`).join('');
  }
  function bossStart() {
    R.bossWords = shuf(WEEK.cur.words);
    R.bossDone = new Set();
    R.queue = R.bossWords.map(w => ({ w, rung: 4, week: WEEK.cur.id }));
    bossHP();
    mon.face = 1;
    view(TYPE_VIEW, 600);
    say('Hear it. Type it. Fire!');
    setTimeout(bossNext, 900);
  }
  function bossNext() {
    if (!R.queue.length) return bossWin();
    R.item = R.queue.shift();
    R.word = R.item.w; R.rung = 4; R.wrong = 0; R.busy = false;
    openTyper('whole');
  }
  // a wrong word: Grumblor hits back (it costs nothing but a building or two)
  function foeHits() {
    if (!foe) return;
    AUDIO.play('roar', { rate: .9, vol: .7 });
    if (!calm()) sc.tweens.add({ targets: foe.img, x: foe.x - 40, duration: 160, yoyo: true, ease: 'Quad.Out' });
    shockwave(mx() + 160, GROUND - 40, 260, 12, 1);
    if (!calm()) sc.cameras.main.shake(250, .008);
  }
  async function bossAnswered(right) {
    const w = R.word, first = right && T.tries <= 1;
    const res = WEEK.answer(w.plain, 4, first, T.tries, 'boss', R.item.week);
    R.done.push({ w, rung: 4, right, first, res });
    if (right) {
      R.bossDone.add(w.plain);
      addChips(first ? 2 : 1);
      $('#flash').innerHTML = `<div class="wflash"><div class="big">${wordHTML(w)}</div>${w.tip ? `<div class="tip">${esc(w.tip)}</div>` : ''}</div>`;
      AUDIO.play(first ? 'rankup' : 'combo', { vol: .8 });
      // right first time: FIRE at Grumblor; after a slip, the ordinary beam
      if (first) fire(1, { toX: foe.x - 70 }); else beam(1, false, foe.x - 60);
      await wait(260);
      foe.img.setTintFill(0xffffff); setTimeout(() => foe && foe.img.clearTint(), 90);
      if (!calm()) sc.tweens.add({ targets: foe.img, x: foe.x + 34, angle: 5, duration: 120, yoyo: true, ease: 'Quad.Out' });
      hitWord('HIT!', foe.x - 40, GROUND - 330);
      bossHP();
      await wait(1500);
      $('#flash').innerHTML = '';
    } else {
      R.queue.push(R.item); // it comes back before the fight ends
      await wait(300);
    }
    if (R.on) bossNext();
  }
  async function bossWin() {
    R.on = false;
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
    $('#over').innerHTML = `<div class="card2">
  <h1>Week complete.</h1>
  <p>Grumblor is beaten. The puffins are thrilled. Every word of the week, spelled whole.</p>
  <div class="stats"><div><b>${WEEK.cur.words.length}</b><span>words spelled whole</span></div><div><b>${firsts}</b><span>right first go</span></div><div><b>+${R.chips}</b><span>chips</span></div></div>
  <p>The rest of the week is free play.</p>
  <div class="row"><a class="btn hot big" href="./">Home</a></div>
</div>`;
  }

  // for testing: the round, and quick ways in
  window.RP = { R, blocks, tiles, EN, spend, next() { clearTiles(); $('#flash').innerHTML = ''; nextWord(); }, word: n => WEEK.cur.words.find(w => w.plain === n), get mon() { return mon; }, get foe() { return foe; }, startRound, finale, catchNeeded() { const need = needText(); const t = [...tiles].find(o => !o.caught && o.text === need); if (t) catchTile(t); return !!t; }, dropNeed() { popFromTown(needText(), true); }, setLeft(ms) { R.end = now() + ms; }, unleash, tap, swipe, type(s) { for (const ch of s) { T.typed += ch; } drawTyper(); }, fire: checkTyped, get T() { return T; } };

  WEEK.ready.then(() => {
    AUDIO.loadVoices();
    hud();
    if (BOSS && !WEEK.bossOpen() && !/[?&]force\b/.test(location.search)) return lockedCard();
    monsterCard();
  });
  if (rmq.addEventListener) rmq.addEventListener('change', () => document.body.classList.toggle('calm', calm()));
})();
