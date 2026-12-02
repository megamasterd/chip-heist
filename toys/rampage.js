/* Rampage (brief 3, toy A): spelling is power.
   He IS the monster in a side-on comic-book town. The buildings are stacks of blocks with real physics (Matter, inside
   Phaser): they crack, topple and scatter. Drag to walk, tap to smash (tap far away and the monster leaps), flick to
   swipe, tap the monster to roar. Smashed blocks drop syllable chunks; the word to power up shows at the top as empty
   slots, with Hear it. Catching its chunks in order finishes the word: it flashes in chunks with its tricky bit in its
   own colour, the voice says it, and a power move goes off, bigger for longer words. Two minutes, then a final rampage
   with every power he earned. Words come from toys/rampage-words.js (one list, changed weekly).
   Every finished word goes in gullyLog as game "rampage-toy" (right first go = no wrong chunk caught; tries).
   Reduce Motion (the iPad's, or the Grown-ups' "Always calm"): no shaking, no bobbing, fewer bits flying. */
(function () {
  const S = STORE.S, W = window.GCH_W, I = ART.I, OUT = 0x0b0710;
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rmq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const calm = () => S.motion === 'calm' || rmq.matches;
  document.body.classList.toggle('calm', S.motion === 'calm');
  document.documentElement.style.setProperty('--ts', 1);
  document.body.classList.toggle('wide', !!S.wide);
  const DW = 1180, DH = 820, GROUND = 742;
  const ROUND_MS = 120000;
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.random() * a.length | 0];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const now = () => performance.now();

  /* ---------- the words: "a.br[oa]d" -> plain "abroad", syllables [a, broad], tricky letters {2, 3} ---------- */
  function parseW(item) {
    let plain = '', cur = '', inT = false;
    const syl = [], tricky = new Set();
    for (const ch of item.w) {
      if (ch === '[') { inT = true; continue; }
      if (ch === ']') { inT = false; continue; }
      if (ch === '.') { syl.push(cur); cur = ''; continue; }
      if (inT) tricky.add(plain.length);
      plain += ch; cur += ch;
    }
    syl.push(cur);
    return { plain, syl, tricky, tip: item.tip || '', decoys: (item.decoys || []).filter(d => !syl.includes(d)) };
  }
  const WORDS = window.RAMPAGE_WORDS.words.map(parseW);
  // the word in sound chunks, the tricky bit boxed in its own colour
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

  /* ---------- the stage: 1180 x 820, scaled to fit the screen ---------- */
  const rp = $('#rp');
  let scale = 1;
  function fitStage() {
    scale = Math.min(innerWidth / DW, innerHeight / DH);
    rp.style.transform = `translate(${(innerWidth - DW * scale) / 2}px, ${(innerHeight - DH * scale) / 2}px) scale(${scale})`;
  }
  addEventListener('resize', fitStage);
  fitStage();
  const toDesign = e => { const r = rp.getBoundingClientRect(); return { x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale }; };
  const elAt = el => { const r = el.getBoundingClientRect(), b = rp.getBoundingClientRect(); return { x: (r.left - b.left) / scale, y: (r.top - b.top) / scale, w: r.width / scale, h: r.height / scale }; };

  // the sky: dusk, a low sun and the far-off town (drawn here; the near town is all physics)
  (function sky() {
    const r = ART.rng(7);
    let far = '';
    for (let x = -20; x < DW + 40;) { const w = 50 + r() * 70, h = 120 + r() * 230; far += `<rect x="${x.toFixed(0)}" y="${(GROUND - h).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" fill="#4a2350"/>`; for (let k = 0; k < 4; k++) if (r() < .5) far += `<rect x="${(x + 10 + r() * (w - 24)).toFixed(0)}" y="${(GROUND - h + 16 + r() * (h - 40)).toFixed(0)}" width="8" height="10" fill="#ffb36b" opacity=".5"/>`; x += w + 6; }
    $('#sky').innerHTML = `<svg viewBox="0 0 ${DW} ${DH}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="rpsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1440"/><stop offset=".55" stop-color="#9e3150"/><stop offset=".9" stop-color="#f07a45"/></linearGradient></defs>
      <rect width="${DW}" height="${DH}" fill="url(#rpsky)"/><circle cx="930" cy="470" r="120" fill="#ffcf7a" opacity=".5"/><g opacity=".75">${far}</g></svg>`;
  })();

  /* ---------- the round ---------- */
  const R = { on: false, word: null, filled: 0, wrong: 0, queue: [], done: [], powers: [], smashed: 0, chips: 0, end: 0, busy: false, needAt: 0, sinceNeed: 0, monster: null };
  // the toy keeps its own chip score (a round can smash 200 blocks, which would swamp the game's ranks),
  // with a best score on this device to beat
  function addChips(n) { R.chips += n; const c = $('#rchips'); if (c) c.textContent = R.chips; }
  const toyRead = () => { try { return JSON.parse(localStorage.getItem('gullyToys') || '{}'); } catch (e) { return {}; } };
  const toyWrite = v => { try { localStorage.setItem('gullyToys', JSON.stringify(v)); } catch (e) { /* private mode */ } };

  /* ---------- Phaser and Matter ---------- */
  let game = null, sc = null, M = null, q = 1, mon = null, ground = null;
  const blocks = new Set(), tiles = new Set();
  const CAT = { world: 1, block: 2, mon: 4, tile: 8 };
  const BW = 58, BH = 46, MW = 130, MH = 220;
  const PAL = [
    { fill: 0x9aa3b2, side: 0x5f6878, win: 0xffe9a3 }, { fill: 0xc9734a, side: 0x8f4a2e, win: 0xffe9a3 },
    { fill: 0x6fa3a0, side: 0x3f6f6c, win: 0xfff3c4 }, { fill: 0xd8b25a, side: 0x9c7a2c, win: 0xfff3c4 },
  ];
  const SLOTS = [{ x: 120 }, { x: 290 }, { x: 700 }, { x: 890 }, { x: 1070 }].map(s => Object.assign(s, { emptyAt: 0 }));
  let emit = {};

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
    sc.cameras.main.setZoom(q).centerOn(DW / 2, DH / 2);
    PAL.forEach((p, i) => { blockTex('b' + i, p, false); blockTex('b' + i + 'c', p, true); });
    dotTex('dot', 8, 0xffffff); dotTex('spark', 5, 0xfff3b0); shardTex();
    // the street
    const g = sc.add.graphics().setDepth(5);
    g.fillStyle(0x2b2238, 1).fillRect(-50, GROUND, DW + 100, DH - GROUND + 50);
    g.fillStyle(0x5f6878, 1).fillRect(-50, GROUND, DW + 100, 10);
    g.lineStyle(4, OUT, 1).lineBetween(-50, GROUND, DW + 50, GROUND);
    g.fillStyle(0xffd23f, .8); for (let x = 20; x < DW; x += 120) g.fillRect(x, GROUND + 40, 60, 8);
    ground = sc.matter.add.rectangle(DW / 2, GROUND + 100, DW + 600, 200, { isStatic: true, label: 'ground', friction: 1, collisionFilter: { category: CAT.world } });
    sc.matter.add.rectangle(-30, DH / 2 - 400, 60, DH + 1200, { isStatic: true, label: 'wall', collisionFilter: { category: CAT.world } });
    sc.matter.add.rectangle(DW + 30, DH / 2 - 400, 60, DH + 1200, { isStatic: true, label: 'wall', collisionFilter: { category: CAT.world } });
    // bits that fly: dust, debris in each building colour, sparks
    const bits = (tex, cfg) => sc.add.particles(0, 0, tex, Object.assign({ emitting: false, gravityY: 900, lifespan: { min: 500, max: 1100 }, speed: { min: 120, max: 420 }, angle: { min: 200, max: 340 }, rotate: { min: 0, max: 360 } }, cfg)).setDepth(30);
    emit.dust = bits('dot', { tint: [0xcfc6dc, 0xa89cbf, 0x8a7da6], gravityY: -40, speed: { min: 30, max: 140 }, angle: { min: 180, max: 360 }, scale: { start: 1.4, end: 0 }, alpha: { start: .8, end: 0 }, lifespan: { min: 400, max: 800 } });
    emit.debris = PAL.map(p => bits('shard', { tint: [p.fill, p.side], scale: { min: .6, max: 1.3 } }));
    emit.sparks = bits('spark', { tint: [0xffd23f, 0xffffff, 0xff9a3a], speed: { min: 200, max: 520 }, angle: { min: 0, max: 360 }, gravityY: 300, scale: { start: 1, end: 0 }, lifespan: { min: 250, max: 550 } });
    // when things hit hard, blocks crack and break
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

  /* ---------- the town ---------- */
  function addBlock(x, y, pal, slot, safeMs = 0) {
    const body = sc.matter.add.rectangle(x, y, BW, BH, { friction: .9, frictionStatic: 1.2, restitution: .02, density: .0012, slop: .02,
      collisionFilter: { category: CAT.block, mask: CAT.world | CAT.block | CAT.mon }, label: 'blk' });
    const img = sc.add.image(x, y, 'b' + pal).setDisplaySize(BW, BH).setDepth(10);
    const o = { kind: 'blk', body, img, pal, slot, hp: 2, safe: now() + safeMs, hurtAt: 0 };
    body.gch = o;
    blocks.add(o);
    return o;
  }
  function addBuilding(i, fromSky) {
    const s = SLOTS[i], cols = 2 + (Math.random() < .45 ? 1 : 0), rows = 4 + (Math.random() * 5 | 0), pal = Math.random() * PAL.length | 0;
    const lift = fromSky ? 520 + rows * BH : 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      addBlock(s.x + (c - (cols - 1) / 2) * BW, GROUND - BH / 2 - r * BH - lift, pal, i, fromSky ? 2600 : 900);
    }
    if (fromSky) setTimeout(() => { AUDIO.play('stomp', { vol: .6 }); if (!calm()) sc.cameras.main.shake(220, .006); }, 900);
  }
  function removeBlock(o) {
    if (!blocks.has(o)) return;
    blocks.delete(o);
    sc.matter.world.remove(o.body);
    o.img.destroy();
  }
  function hurt(o, n) {
    const t = now();
    if (!blocks.has(o) || t < o.safe || t - o.hurtAt < 120) return;
    o.hurtAt = t;
    o.hp -= n;
    if (o.hp <= 0) return breakBlock(o);
    o.img.setTexture('b' + o.pal + 'c');
  }
  let crumbleAt = 0;
  function breakBlock(o) {
    const p = { x: o.body.position.x, y: o.body.position.y };
    removeBlock(o);
    const many = calm() ? 3 : 9;
    emit.debris[o.pal].explode(many, p.x, p.y);
    emit.dust.explode(calm() ? 2 : 6, p.x, p.y);
    if (now() - crumbleAt > 70) { crumbleAt = now(); AUDIO.play('crumble', { rate: rand(.9, 1.3), vol: .55 }); }
    R.smashed++;
    if (R.on) addChips(1);
    maybeDrop(p);
  }

  /* ---------- the monster ---------- */
  async function makeMonster(m) {
    await svgTex('kj', ART.kaijuSVG(m, 'all', ART.KJ.w), 270 * q, 270 * q * ART.KJ.h / ART.KJ.w);
    const body = sc.matter.add.rectangle(470, GROUND - MH / 2 - 2, MW, MH, { inertia: Infinity, friction: .05, frictionAir: .02, density: .02,
      collisionFilter: { category: CAT.mon, mask: CAT.world | CAT.block }, label: 'mon' });
    const img = sc.add.image(470, GROUND, 'kj').setDisplaySize(270, 270 * ART.KJ.h / ART.KJ.w).setOrigin(.5, .96).setDepth(20);
    mon = { kind: 'mon', body, img, face: 1, tx: null, air: false, airAt: 0, land: null, walkT: 0, m };
    body.gch = mon;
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
      shockwave(mx(), GROUND - 20, l.r || 470, 17, 2);
      emit.dust.explode(calm() ? 6 : 26, mx(), GROUND - 6);
      if (!calm()) sc.cameras.main.shake(380, .014);
      if (l.then) l.then();
      return;
    }
    shockwave(mx(), GROUND - 20, 200, 10, 1);
    emit.dust.explode(calm() ? 3 : 12, mx(), GROUND - 6);
    if (!calm()) sc.cameras.main.shake(200, .006);
    if (l && l.at && Math.abs(l.at.x - mx()) < 280) smashAt(l.at, true);
  }
  function hop(vy, land) {
    if (mon.air) return;
    mon.air = true; mon.airAt = now(); mon.land = land;
    M.Body.setVelocity(mon.body, { x: mon.body.velocity.x * .3, y: vy });
    setTimeout(() => { if (mon && mon.air && now() - mon.airAt > 1900) land && land.big ? landSafe() : landSafe(); }, 2000);
  }
  const landSafe = () => { if (mon.air) land(); };
  function leapTo(p) {
    if (mon.air) return;
    face(p.x);
    mon.tx = null;
    const tx = clamp(p.x, 80, DW - 80);
    mon.air = true; mon.airAt = now(); mon.land = { at: p };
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
  function shockwave(x, y, r, pow, dmg) {
    for (const o of [...blocks]) {
      const dx = o.body.position.x - x, dy = o.body.position.y - y, d = Math.hypot(dx, dy);
      if (d > r) continue;
      const k = 1 - d / r, n = d || 1;
      push(o, dx / n * pow * k * 1.1, dy / n * pow * k * .5 - pow * k * .7, .25);
      if (dmg && k > .25) hurt(o, k > .6 ? dmg : Math.max(1, dmg - 1));
    }
    for (const t of tiles) if (t.body && Math.hypot(t.body.position.x - x, t.body.position.y - y) < r) M.Body.setVelocity(t.body, { x: t.body.velocity.x, y: -7 });
  }
  function smashAt(p, quiet) {
    face(p.x); lunge(p.x);
    let hit = 0;
    for (const o of [...blocks]) {
      const dx = o.body.position.x - mx(), d = Math.hypot(o.body.position.x - p.x, o.body.position.y - p.y);
      if (d > 125) continue;
      hit++;
      const k = 1 - d / 150;
      push(o, Math.sign(dx || mon.face) * 17 * (.6 + k), -9 * k, .4);
      hurt(o, d < 70 ? 3 : 1);
    }
    claw(p);
    emit.sparks.explode(calm() ? 4 : 12, p.x, p.y);
    if (!quiet) AUDIO.play(hit ? 'hit' : 'whoosh', { vol: hit ? .9 : .5, rate: rand(.95, 1.1) });
    if (hit && !calm()) sc.cameras.main.shake(120, .004);
  }
  function swipe(dx, dy) {
    face(mx() + dx * 100); lunge(mx() + dx * 100);
    const cx = mx() + mon.face * 150, cy = my() - 30;
    let hit = 0;
    for (const o of [...blocks]) {
      const ox = o.body.position.x - cx, oy = o.body.position.y - cy;
      if (Math.hypot(ox, oy) > 175) continue;
      hit++;
      push(o, dx * 17 + mon.face * 4, dy * 12 - 5, .35);
      hurt(o, 1);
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
  // the marks claws leave in the air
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
  // a one-word hit, in a burst
  function hitWord(text, x, y) {
    const el = document.createElement('div');
    el.className = 'hitw' + (calm() ? ' still' : '');
    el.textContent = text;
    el.style.left = clamp(x, 160, DW - 160) + 'px'; el.style.top = clamp(y, 210, DH - 120) + 'px';
    $('#pows').appendChild(el);
    setTimeout(() => el.remove(), 1000);
  }

  /* ---------- power moves: bigger for longer words ---------- */
  const POWER = n => n <= 2 ? 'stomp' : n === 3 ? 'sweep' : n === 4 ? 'beam' : 'mega';
  const POWER_NAME = { stomp: 'Stomp', sweep: 'Tail sweep', beam: 'Roar beam', mega: 'Mega' };
  function unleash(kind) {
    if (!mon) return;
    if (kind === 'stomp') { hitWord('STOMP!', mx(), my() - 200); AUDIO.play('roar', { rate: 1.1, vol: .7 }); return hop(-12, { big: true, r: 480 }); }
    if (kind === 'sweep') return sweep();
    if (kind === 'beam') return beam(sideWithMore());
    // mega: a beam both ways, then a stomp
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
      hurt(o, ad < 430 ? 2 : 1);
    }
    if (!calm()) {
      const g = sc.add.graphics().setDepth(31);
      g.lineStyle(26, OUT, 1).beginPath().arc(mx(), GROUND - 40, 330, Math.PI, 2 * Math.PI).strokePath();
      g.lineStyle(14, 0xffd23f, 1).beginPath().arc(mx(), GROUND - 40, 330, Math.PI, 2 * Math.PI).strokePath();
      sc.tweens.add({ targets: g, alpha: 0, scaleX: 1.2, duration: 420, onComplete: () => g.destroy() });
      sc.cameras.main.shake(350, .012);
    }
  }
  function beam(dir, quiet) {
    face(mx() + dir * 100);
    if (!quiet) hitWord('BEAM!', mx() + dir * 200, my() - 200);
    AUDIO.play('strike', { rate: .8 }); setTimeout(() => AUDIO.play('boom'), 120);
    const y0 = my() - 70, x0 = mx() + dir * 90, x1 = dir > 0 ? DW + 40 : -40;
    for (const o of [...blocks]) {
      const ox = o.body.position.x, oy = o.body.position.y;
      if (Math.abs(oy - y0) > 120 || (ox - x0) * dir < -20) continue;
      push(o, dir * rand(14, 20), -rand(3, 8), .5);
      hurt(o, 4);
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

  /* ---------- chunk tiles ---------- */
  const TILE_LIFE = 15000;
  function dropTile(text, x, y, need) {
    // never more than 7 at once: the oldest one that isn't needed goes first
    const live = [...tiles].filter(t => !t.caught);
    // never more than 6 at once, and never more than 2 the same: the oldest that isn't needed goes first
    const needNow = R.word && R.word.syl[R.filled];
    const same = live.filter(t => t.text === text);
    if (same.length >= 2 && text !== needNow) fadeTile(same.sort((a, b) => a.born - b.born)[0]);
    else if (live.length >= 6) { const old = live.filter(t => t.text !== needNow).sort((a, b) => a.born - b.born)[0] || live[0]; fadeTile(old); }
    const el = document.createElement('button');
    el.className = 'ck new';
    el.textContent = text;
    $('#tiles').appendChild(el);
    const w = el.offsetWidth || 90, h = 70;
    const body = sc.matter.add.rectangle(clamp(x, 60, DW - 60), Math.min(y, GROUND - 60), w, h, { inertia: Infinity, restitution: .3, friction: .5, frictionAir: .015, density: .002,
      collisionFilter: { category: CAT.tile, mask: CAT.world | CAT.tile }, label: 'tile' });
    M.Body.setVelocity(body, { x: rand(-3.5, 3.5), y: rand(-11, -7) });
    const o = { kind: 'tile', body, el, text, w, h, born: now(), caught: false };
    body.gch = o;
    tiles.add(o);
    el.style.transform = `translate(${body.position.x - w / 2}px, ${body.position.y - h / 2}px)`;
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
  // a broken block may drop a chunk: the next one he needs comes often, the rest are fakes and other chunks
  function maybeDrop(p) {
    if (!R.on || !R.word || R.busy) return;
    const w = R.word, need = w.syl[R.filled];
    const haveNeed = [...tiles].some(t => !t.caught && t.text === need);
    R.sinceNeed++;
    if (!haveNeed && (R.sinceNeed >= 3 || now() - R.needAt > 6000)) return dropTile(need, p.x, p.y, true);
    if (Math.random() > .6) return;
    const r = Math.random();
    if (!haveNeed && r < .35) return dropTile(need, p.x, p.y, true);
    const others = w.syl.filter((s, i) => i !== R.filled);
    if (haveNeed && Math.random() < .4) return; // the field stays readable once the next chunk is out there
    dropTile(r < .75 || !others.length ? pick(w.decoys.length ? w.decoys : others) : pick(others), p.x, p.y, false);
  }
  // a chunk pops out of a window: at the start of a word, and when he hasn't found the next one for a while
  function popFromTown(text, need) {
    const bs = [...blocks].filter(o => o.body.position.y > 200);
    const o = bs.length ? pick(bs) : null;
    dropTile(text, o ? o.body.position.x : rand(200, DW - 200), o ? o.body.position.y - 30 : 300, need);
  }
  function catchTile(o) {
    if (o.caught || !R.on || !R.word || R.busy) return;
    const need = R.word.syl[R.filled];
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
    const slot = $$('#slots .sl2')[R.filled], s = elAt(slot);
    o.el.classList.remove('new', 'nope'); o.el.classList.add('fly');
    o.el.style.transform = `translate(${s.x + (s.w - o.w) / 2}px, ${s.y + (s.h - o.h) / 2}px)`;
    setTimeout(() => o.el.remove(), 400);
    AUDIO.play('place');
    const at = o.body ? o.body.position : { x: s.x, y: s.y };
    emit.sparks.explode(calm() ? 3 : 10, at.x || s.x, at.y || s.y);
    R.filled++;
    drawSlots();
    say('');
    if (R.filled >= R.word.syl.length) setTimeout(completeWord, 380);
  }

  /* ---------- words ---------- */
  function nextWord() {
    if (!R.queue.length) R.queue = shuf(WORDS.filter(w => w !== R.word));
    R.word = R.queue.shift();
    R.filled = 0; R.wrong = 0; R.busy = false; R.sinceNeed = 2; R.needAt = now();
    clearTiles();
    drawSlots();
    setTimeout(() => { if (R.on) { popFromTown(R.word.syl[0], true); popFromTown(pick(R.word.decoys.length ? R.word.decoys : R.word.syl), false); } }, 500);
    setTimeout(() => { if (R.on) AUDIO.word(R.word.plain); }, 350);
  }
  function drawSlots() {
    const w = R.word;
    $('#slots').innerHTML = w ? w.syl.map((s, i) => `<span class="sl2${i < R.filled ? ' f' : i === R.filled ? ' next' : ''}">${i < R.filled ? esc(s) : ''}</span>`).join('') : '';
  }
  function completeWord() {
    const w = R.word, first = R.wrong === 0;
    R.busy = true;
    STORE.logAnswer('rampage-toy', w.plain, first, R.wrong + 1);
    STORE.stamp();
    R.done.push({ w, first });
    if (!first) R.queue.splice(Math.min(3, R.queue.length), 0, w); // a word he slipped on comes back this round
    addChips(5 * w.syl.length);
    const kind = POWER(w.syl.length);
    R.powers.push(kind);
    drawTray();
    $('#flash').innerHTML = `<div class="wflash"><div class="big">${wordHTML(w)}</div>${w.tip ? `<div class="tip">${esc(w.tip)}</div>` : ''}</div>`;
    AUDIO.play('combo', { vol: .8 });
    setTimeout(() => AUDIO.word(w.plain), 250);
    setTimeout(() => { if (R.on) unleash(kind); }, 900);
    setTimeout(() => { $('#flash').innerHTML = ''; if (R.on) nextWord(); }, 3000);
  }
  function drawTray() {
    $('#tray').innerHTML = R.powers.length ? `<span class="lbl">Powers</span>${R.powers.slice(-8).map(k => `<span class="pw">${POWER_NAME[k]}</span>`).join('')}` : '';
  }
  function say(t) { const s = $('#rsay'); if (!s) return; s.textContent = t; s.hidden = !t; }

  /* ---------- taps, drags and flicks on the town ---------- */
  let down = null;
  rp.addEventListener('pointerdown', e => {
    if (!R.on || !mon || e.target.closest('button, a, .ck')) return;
    const p = toDesign(e);
    down = { p, t: now(), id: e.pointerId, moved: 0, drag: false };
  });
  rp.addEventListener('pointermove', e => {
    if (!down || e.pointerId !== down.id || !R.on) return;
    const p = toDesign(e);
    down.moved = Math.max(down.moved, Math.hypot(p.x - down.p.x, p.y - down.p.y));
    if (down.moved > 26 && now() - down.t > 140) { down.drag = true; mon.tx = clamp(p.x, 70, DW - 70); }
  });
  rp.addEventListener('pointerup', e => {
    if (!down || e.pointerId !== down.id || !R.on) { down = null; return; }
    const p = toDesign(e), dt = now() - down.t, dx = p.x - down.p.x, dy = p.y - down.p.y, d = Math.hypot(dx, dy);
    if (!down.drag && d < 26) tap(p);
    else if (dt < 340 && d > 60) swipe(dx / d, dy / d);
    down = null;
  });
  rp.addEventListener('pointercancel', () => { down = null; });
  function tap(p) {
    const b = mon.body.bounds;
    if (p.x > b.min.x - 10 && p.x < b.max.x + 10 && p.y > b.min.y - 40 && p.y < b.max.y) return roar();
    if (mon.air) return;
    if (Math.abs(p.x - mx()) < 270 && p.y > GROUND - 560) return smashAt(p);
    leapTo(p);
  }

  /* ---------- every frame ---------- */
  let lastCheck = 0;
  function step(t, d) {
    if (!mon) return;
    const b = mon.body;
    if (!mon.air) {
      if (mon.tx != null) {
        const dx = mon.tx - b.position.x;
        const vx = Math.abs(dx) < 8 ? 0 : clamp(dx * .1, -7.5, 7.5);
        M.Body.setVelocity(b, { x: vx, y: b.velocity.y });
        if (Math.abs(dx) > 8) mon.face = Math.sign(dx); else mon.tx = null;
      } else M.Body.setVelocity(b, { x: b.velocity.x * .8, y: b.velocity.y });
    }
    const moving = Math.abs(b.velocity.x) > .6 && !mon.air && !calm();
    if (moving) mon.walkT += d;
    const bob = moving ? -Math.abs(Math.sin(mon.walkT / 95)) * 9 : 0;
    if (!sc.tweens.isTweening(mon.img)) {
      mon.img.setPosition(b.position.x, b.position.y + MH / 2 + 4 + bob);
      mon.img.angle = moving ? Math.sin(mon.walkT / 95) * 3 : 0;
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
      o.el.style.transform = `translate(${p.x - o.w / 2}px, ${p.y - o.h / 2}px)`;
      if (now() - o.born > TILE_LIFE) fadeTile(o);
    }
    if (t - lastCheck > 1000) { lastCheck = t; townCheck(); }
  }
  // flattened buildings come back: a new one drops in from the sky (never on top of the monster)
  function townCheck() {
    if (!R.on && !R.finale) return;
    SLOTS.forEach((s, i) => {
      const alive = [...blocks].filter(o => o.slot === i).length;
      if (alive > 2) { s.emptyAt = 0; return; }
      if (!s.emptyAt) { s.emptyAt = now(); return; }
      if (now() - s.emptyAt > 3500 && Math.abs(mx() - s.x) > 180) { s.emptyAt = 0; addBuilding(i, true); }
    });
    if (R.on && R.word && !R.busy) {
      const need = R.word.syl[R.filled];
      if (![...tiles].some(o => !o.caught && o.text === need) && now() - R.needAt > 9000) popFromTown(need, true);
    }
  }

  /* ---------- start, the timer, the final rampage, the end ---------- */
  function hud() {
    $('#hud').innerHTML = `<div class="rhud">
  <a class="btn sq" href="./" aria-label="Back to the game">${I.back}</a>
  <div class="wordbar"><button class="btn yel" id="rhear">${I.speaker} Hear it</button><div class="slots2" id="slots"></div></div>
  <div class="rright"><span class="pill">${I.chip}<b id="rchips">${R.chips}</b></span><div class="timer" aria-hidden="true"><i id="rtime"></i></div></div>
</div>
<div class="rsay" id="rsay" hidden></div>
<div class="tray" id="tray"></div>`;
    $('#rhear').onclick = () => { if (R.word) AUDIO.word(R.word.plain); };
  }
  function monsterPick() {
    const ms = W.monsters;
    const cur = R.monster || ms[0];
    $('#over').innerHTML = `<div class="card2">
  <h1>Rampage</h1>
  <p>You are the monster. Smash the town. Catch the chunks of the word, in order, for a power move.</p>
  <div class="how"><span>Drag: walk</span><span>Tap: smash</span><span>Flick: swipe</span><span>Tap a chunk: catch it</span></div>
  <div class="mons">${ms.map(m => `<button class="mon" data-m="${m.id}" aria-pressed="${m.id === cur.id}">${ART.kaijuSVG(m, 'all', 200)}<b>${m.parts.map(p => `<span class="word">${p.map(c => `<span class="c">${esc(c)}</span>`).join('')}</span>`).join(' ')}</b></button>`).join('')}</div>
  <div class="row"><button class="btn hot big" id="go">Rampage</button><a class="btn big" href="./">Back to the game</a></div>
</div>`;
    R.monster = cur;
    $('#hud').hidden = true;
    $$('.mon').forEach(b => b.onclick = () => { R.monster = ms.find(m => m.id === b.dataset.m); AUDIO.play('tap'); $$('.mon').forEach(x => x.setAttribute('aria-pressed', x === b)); });
    $('#go').onclick = () => { AUDIO.play('whoosh'); startRound(); };
  }
  async function startRound() {
    $('#over').innerHTML = '';
    await startPhaser();
    // a fresh town
    [...blocks].forEach(removeBlock); clearTiles();
    if (mon) { sc.matter.world.remove(mon.body); mon.img.destroy(); mon = null; }
    SLOTS.forEach((s, i) => { s.emptyAt = 0; addBuilding(i, false); });
    await makeMonster(R.monster);
    Object.assign(R, { on: true, finale: false, queue: [], done: [], powers: [], smashed: 0, chips: 0, end: now() + ROUND_MS, word: null });
    hud(); drawTray(); $('#hud').hidden = false;
    say('Drag to walk. Tap to smash.');
    setTimeout(() => { if (R.on && R.filled === 0) say(''); }, 5000);
    AUDIO.play('roar');
    nextWord();
    clearInterval(R.timer);
    R.timer = setInterval(tick, 200);
  }
  function tick() {
    const left = Math.max(0, R.end - now());
    const bar = $('#rtime'); if (bar) bar.style.transform = `scaleX(${left / ROUND_MS})`;
    if (left <= 0 && R.on) finale();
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
  function endCard() {
    AUDIO.play('win');
    $('#hud').hidden = true;
    const t = toyRead(), best = t.rampageBest || 0, isBest = R.chips > best;
    if (isBest) { t.rampageBest = R.chips; toyWrite(t); }
    $('#over').innerHTML = `<div class="card2">
  <h1>Rampage over.</h1>
  <div class="stats"><div><b>${R.smashed}</b><span>blocks smashed</span></div><div><b>${R.done.length}</b><span>word${R.done.length === 1 ? '' : 's'} powered up</span></div><div><b>${R.chips}</b><span>${isBest ? 'chips. New best!' : `chips (best ${best})`}</span></div></div>
  ${R.done.length ? `<div class="wlist">${R.done.map(d => wordHTML(d.w)).join('')}</div>` : '<p>No words this time. The town got off lightly.</p>'}
  <div class="row"><button class="btn hot big" id="again">Again</button><button class="btn big" id="pickm">Pick a monster</button><a class="btn big" href="./">Back to the game</a></div>
</div>`;
    $('#again').onclick = () => { AUDIO.play('whoosh'); startRound(); };
    $('#pickm').onclick = () => { AUDIO.play('tap'); monsterPick(); };
  }
  const wait = ms => new Promise(r => setTimeout(r, ms));

  // for testing: the round, and quick ways in
  window.RP = { R, WORDS, blocks, tiles, get mon() { return mon; }, startRound, finale, catchNeeded() { const need = R.word && R.word.syl[R.filled]; const t = [...tiles].find(o => !o.caught && o.text === need); if (t) catchTile(t); return !!t; }, dropNeed() { popFromTown(R.word.syl[R.filled], true); }, setLeft(ms) { R.end = now() + ms; }, unleash, tap, swipe };

  AUDIO.loadVoices();
  hud();
  monsterPick();
  if (rmq.addEventListener) rmq.addEventListener('change', () => document.body.classList.toggle('calm', calm()));
})();
