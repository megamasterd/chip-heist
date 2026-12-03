/* Gully's Chip Heist: game feel, drawn by Phaser on a see-through canvas laid over the page.
   Words and tiles stay ordinary web text underneath (Lexend stays sharp); Phaser draws the fight, the hits,
   the sparks and the chips flying to the counter. The canvas never takes a tap.
   When Reduce Motion is on (the iPad's setting, or the Grown-ups' corner): no screen shake, no hit-stop,
   no idle bobbing, fewer particles, and nothing flies across the screen. */
(function () {
  const OUT = 0x0b0710;
  let game = null, sc = null, dpr = 1, ready = null, quietSince = 0;
  const calm = () => window.G && window.G.calm();
  const emitters = [];
  const FX = {};

  /* ---------- start ---------- */
  // Phaser (1.2 MB) isn't needed for the home, so the home doesn't wait for it (brief 19): it's fetched and started the
  // first time a game's screen opens (G.show). Until it's ready, every effect below does nothing, as before. If it can't
  // be fetched, it's tried again (it's kept on the device for offline play, so it can only fail mid-download).
  let phaser = null;
  FX.load = () => phaser || (phaser = window.Phaser ? Promise.resolve() : new Promise(res => {
    const go = n => {
      const s = document.createElement('script');
      s.src = 'lib/phaser.min.js'; s.async = true; s.onload = res;
      s.onerror = () => { s.remove(); setTimeout(() => go(n + 1), Math.min(10000, 1000 * 2 ** n)); };
      document.head.appendChild(s);
    };
    go(0);
  }));
  FX.init = function () {
    if (ready) return ready;
    ready = new Promise(async res => {
      await FX.load();
      // a page opened in the background can have no size yet; WebGL can't start at zero
      for (let i = 0; i < 50 && (innerWidth < 2 || innerHeight < 2); i++) await new Promise(r => setTimeout(r, 100));
      dpr = Math.min(2, window.devicePixelRatio || 1);
      game = new Phaser.Game({
        type: Phaser.AUTO, parent: 'fx', transparent: true, banner: false,
        width: Math.max(320, Math.round(innerWidth * dpr)), height: Math.max(320, Math.round(innerHeight * dpr)),
        scale: { mode: Phaser.Scale.NONE, zoom: 1 / dpr },
        audio: { noAudio: true },
        input: { keyboard: false, mouse: false, touch: false, gamepad: false },
        // ?timer (testing only): drive frames from a timer, which keeps running in a hidden browser pane
        fps: { target: 60, forceSetTimeOut: /[?&]timer\b/.test(location.search) },
        scene: { key: 'fx', create() { sc = this; setup(); res(); }, update(t, d) { tick(t, d); } },
      });
    });
    addEventListener('resize', () => { clearTimeout(FX._rz); FX._rz = setTimeout(resize, 60); });
    return ready;
  };
  function resize() {
    if (!game || !sc || innerWidth < 2 || innerHeight < 2) return;
    game.scale.resize(Math.round(innerWidth * dpr), Math.round(innerHeight * dpr));
    sc.cameras.main.setSize(Math.round(innerWidth * dpr), Math.round(innerHeight * dpr)).setOrigin(0, 0).setZoom(dpr);
    if (AR.on) layoutArena();
  }

  function setup() {
    sc.cameras.main.setOrigin(0, 0).setZoom(dpr);
    const g = sc.make.graphics({ x: 0, y: 0, add: false });
    // particle textures
    g.fillStyle(0xffffff, 1).fillCircle(8, 8, 8); g.generateTexture('spark', 16, 16); g.clear();
    for (let i = 0; i < 6; i++) { g.fillStyle(0xffffff, .18).fillCircle(24, 24, 24 - i * 3.5); } g.generateTexture('puff', 48, 48); g.clear();
    g.fillStyle(OUT, 1).fillRect(0, 0, 14, 34); g.fillStyle(0xffd23f, 1).fillRect(3, 3, 8, 28); g.fillStyle(0xe0a800, 1).fillRect(8, 3, 3, 28);
    g.generateTexture('chip', 14, 34); g.clear();
    g.fillStyle(OUT, 1).fillRect(0, 0, 18, 14); g.fillStyle(0xffffff, 1).fillRect(3, 3, 12, 8); g.generateTexture('debris', 18, 14); g.clear();
    g.fillStyle(OUT, 1).fillTriangle(0, 26, 13, 0, 26, 26); g.fillStyle(0xffffff, 1).fillTriangle(5, 23, 13, 7, 21, 23); g.generateTexture('shard', 26, 26); g.clear();
    g.fillStyle(OUT, 1).fillRect(0, 0, 12, 30); g.fillStyle(0xffffff, 1).fillRect(3, 3, 6, 24); g.generateTexture('confetti', 12, 30);
    g.destroy();

    const mk = (key, cfg) => { const e = sc.add.particles(0, 0, key, Object.assign({ emitting: false }, cfg)); emitters.push(e); return e; };
    FX.e = {
      sparks: mk('spark', { speed: { min: 140, max: 520 }, angle: { min: 0, max: 360 }, scale: { start: .9, end: 0 }, lifespan: { min: 260, max: 620 }, gravityY: 500, tint: [0xffd23f, 0xff7a45, 0xfff3a6, 0xffffff], blendMode: 'ADD' }).setDepth(40),
      green: mk('spark', { speed: { min: 120, max: 380 }, angle: { min: 0, max: 360 }, scale: { start: .8, end: 0 }, lifespan: { min: 300, max: 560 }, gravityY: 300, tint: [0x41e08a, 0xffd23f, 0xffffff], blendMode: 'ADD' }).setDepth(40),
      puff: mk('puff', { speed: { min: 20, max: 120 }, angle: { min: 180, max: 360 }, scale: { start: .5, end: 1.6 }, alpha: { start: .9, end: 0 }, lifespan: { min: 380, max: 700 }, tint: [0xcbbad8, 0xb3a9c6] }).setDepth(38),
      dust: mk('puff', { speed: { min: 40, max: 220 }, angle: { min: 190, max: 350 }, scale: { start: 1.2, end: 3.6 }, alpha: { start: .95, end: 0 }, lifespan: { min: 700, max: 1300 }, tint: [0xcbbad8, 0xa99bc4, 0xe0d6ee] }).setDepth(36),
      debris: mk('debris', { speed: { min: 200, max: 560 }, angle: { min: 200, max: 340 }, rotate: { min: 0, max: 360 }, scale: { min: .6, max: 1.4 }, lifespan: { min: 700, max: 1200 }, gravityY: 1100, tint: [0x9aa3b2, 0x8a93a3, 0xffd23f, 0xff7a45] }).setDepth(41),
      shards: mk('shard', { speed: { min: 260, max: 620 }, angle: { min: 0, max: 360 }, rotate: { min: 0, max: 360 }, scale: { start: 1.2, end: .2 }, lifespan: { min: 380, max: 700 }, gravityY: 700, tint: [0xffd23f, 0xff4f3a, 0xffffff] }).setDepth(42),
      embers: mk('spark', { speed: { min: 40, max: 160 }, angle: { min: 240, max: 300 }, scale: { start: .7, end: 0 }, lifespan: { min: 500, max: 900 }, gravityY: -260, tint: [0xff5a2e, 0xffd23f, 0xff7a45], blendMode: 'ADD' }).setDepth(40),
      // chips spilling from a smashed building fly outwards, away from the monster and the SMASH! word
      lootL: mk('chip', { speed: { min: 200, max: 480 }, angle: { min: 195, max: 250 }, rotate: { min: 0, max: 360 }, scale: { min: .9, max: 1.5 }, lifespan: { min: 900, max: 1400 }, gravityY: 1000 }).setDepth(43),
      lootR: mk('chip', { speed: { min: 200, max: 480 }, angle: { min: 290, max: 345 }, rotate: { min: 0, max: 360 }, scale: { min: .9, max: 1.5 }, lifespan: { min: 900, max: 1400 }, gravityY: 1000 }).setDepth(43),
      zapsparks: mk('spark', { speed: { min: 80, max: 260 }, angle: { min: 0, max: 360 }, scale: { start: .8, end: 0 }, lifespan: { min: 200, max: 420 }, tint: [0x8ff7ff, 0xffffff, 0x5ff0e0], blendMode: 'ADD' }).setDepth(44),
      confetti: mk('confetti', { speed: { min: 200, max: 700 }, angle: { min: 200, max: 340 }, rotate: { min: 0, max: 360 }, scale: { min: .6, max: 1.1 }, lifespan: { min: 1400, max: 2400 }, gravityY: 650, tint: [0xffd23f, 0xff4f3a, 0x41e08a, 0x7b4fa6, 0xffc21a] }).setDepth(45),
    };
  }

  function wake() {
    if (!game) return;
    quietSince = 0;
    if (!game.loop.running) game.loop.wake();
  }
  // sleep the canvas when nothing is moving, to save the iPad's battery
  function tick(t) {
    const busy = AR.on || sc.tweens.getTweens().length || emitters.some(e => e.getAliveParticleCount() > 0) || FX._words > 0;
    if (busy) { quietSince = 0; return; }
    if (!quietSince) quietSince = t;
    else if (t - quietSince > 1200) game.loop.sleep();
  }

  // a new screen starts clean: no sparks or confetti left over from the last one
  FX.clear = () => {
    if (!sc) return;
    emitters.forEach(e => e.killAll());
    sc.tweens.killAll();
    sc.children.list.filter(o => o.type === 'Container' && o !== AR.kj).forEach(o => o.destroy());
    sc.children.list.filter(o => o.type === 'Image' && o.texture && (o.texture.key === 'chip' || o.texture.key === 'spark')).forEach(o => o.destroy());
    FX._words = 0;
  };

  /* ---------- small effects ---------- */
  const many = n => calm() ? Math.max(2, Math.round(n / 3)) : n;
  FX.sparks = (x, y, n = 18) => { if (!sc) return; wake(); FX.e.sparks.explode(many(n), x, y); };
  FX.right = (x, y, n = 22) => { if (!sc) return; wake(); FX.e.green.explode(many(n), x, y); };
  FX.puff = (x, y, n = 5) => { if (!sc) return; wake(); FX.e.puff.explode(many(n), x, y); };
  FX.embers = (x, y, n = 14) => { if (!sc) return; wake(); FX.e.embers.explode(many(n), x, y); };
  FX.confetti = (x, y, n = 70) => { if (!sc) return; wake(); FX.e.confetti.explode(many(n), x, y); };
  FX.burst = (x, y, power = 1) => {
    if (!sc) return; wake();
    FX.e.sparks.explode(many(Math.round(26 * power)), x, y);
    FX.e.shards.explode(many(Math.round(12 * power)), x, y);
  };

  // a comic one-word hit (HIT!, K.O., W) in Russo One, on a starburst
  FX._words = 0;
  FX.word = (x, y, text, { size = 60, fill = 0xffd23f, ink = '#1d1526', hold = 520 } = {}) => {
    if (!sc) return; wake();
    FX._words++;
    const c = sc.add.container(x, y).setDepth(50);
    const g = sc.add.graphics();
    const star = (ro, ri, n, col, stroke) => {
      const pts = [];
      for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2 - Math.PI / 2, r = (i % 2 ? ri : ro) * (1 + ((i * 7919) % 13 - 6) / 60); pts.push(new Phaser.Geom.Point(Math.cos(a) * r, Math.sin(a) * r)); }
      g.fillStyle(col, 1).fillPoints(pts, true);
      if (stroke) g.lineStyle(6, OUT, 1).strokePoints(pts, true, true);
    };
    const R = size * 1.45;
    star(R, R * .58, 12, fill, true);
    star(R * .74, R * .44, 12, 0xfff3a6, false);
    const t = sc.add.text(0, 2, text, { fontFamily: '"Russo One", Lexend, sans-serif', fontSize: size + 'px', color: ink, stroke: '#0b0710', strokeThickness: 0 }).setOrigin(.5);
    c.add([g, t]);
    let gone = false;
    const done = () => { if (gone) return; gone = true; c.destroy(); FX._words--; };
    setTimeout(done, hold + 1200); // never linger, even if the iPad drops frames
    if (calm()) { c.setAlpha(1); sc.tweens.add({ targets: c, alpha: 0, delay: hold + 200, duration: 250, onComplete: done }); return; }
    c.setScale(.2).setAngle(-12);
    sc.tweens.add({ targets: c, scale: 1, angle: 0, duration: 220, ease: 'Back.Out' });
    sc.tweens.add({ targets: c, scale: 1.15, alpha: 0, delay: hold + 220, duration: 260, ease: 'Quad.In', onComplete: done });
  };

  // chips fly from one point to another (the chip counter), each landing calls onEach
  FX.flyChips = (from, to, n, onEach) => {
    if (!sc || n <= 0) { for (let i = 0; i < n; i++) onEach && onEach(i); return Promise.resolve(); }
    wake();
    if (calm()) { // no flying across the screen: the count just ticks up
      return new Promise(res => { let i = 0; const step = () => { onEach && onEach(i); if (++i < n) setTimeout(step, 110); else res(); }; step(); });
    }
    return new Promise(res => {
      let landed = 0;
      for (let i = 0; i < n; i++) {
        const img = sc.add.image(from.x, from.y, 'chip').setDepth(60).setScale(1.3).setAngle(Math.random() * 360);
        const cx = (from.x + to.x) / 2 + (Math.random() - .5) * 160, cy = Math.min(from.y, to.y) - 120 - Math.random() * 100;
        const curve = new Phaser.Curves.QuadraticBezier(new Phaser.Math.Vector2(from.x + (Math.random() - .5) * 40, from.y), new Phaser.Math.Vector2(cx, cy), new Phaser.Math.Vector2(to.x, to.y));
        const p = { t: 0 };
        sc.tweens.add({
          targets: p, t: 1, delay: i * 85, duration: 560 + Math.random() * 120, ease: 'Sine.In',
          onUpdate: () => { const v = curve.getPoint(p.t); img.setPosition(v.x, v.y).setAngle(img.angle + 14); img.setScale(1.3 - p.t * .5); },
          onComplete: () => { img.destroy(); FX.e.sparks.explode(4, to.x, to.y); onEach && onEach(i); if (++landed === n) res(); },
        });
      }
    });
  };

  // shake the whole screen (page and canvas together)
  FX.shake = (px = 8, ms = 260) => {
    if (calm()) return;
    const el = document.getElementById('stage');
    if (!el || !el.animate) return;
    const k = [];
    const steps = Math.max(4, Math.round(ms / 35));
    for (let i = 0; i <= steps; i++) {
      const f = 1 - i / steps, a = i === steps ? 0 : px * f;
      k.push({ transform: `translate(${((i * 37) % 7 - 3) / 3 * a}px, ${((i * 53) % 5 - 2) / 2 * a}px)` });
    }
    el.animate(k, { duration: ms, easing: 'linear' });
  };
  // freeze the action for a beat on a big hit
  FX.hitStop = (ms = 70) => {
    if (calm() || !game) return Promise.resolve();
    game.loop.sleep();
    return new Promise(r => setTimeout(() => { game.loop.wake(); r(); }, ms));
  };

  /* ---------- textures from the SVG art ---------- */
  function svgTexture(key, svg, w, h) {
    return new Promise(res => {
      if (sc.textures.exists(key)) sc.textures.remove(key);
      const img = new Image();
      img.onload = () => {
        const t = sc.textures.createCanvas(key, Math.round(w), Math.round(h));
        t.context.drawImage(img, 0, 0, Math.round(w), Math.round(h));
        t.refresh();
        res(key);
      };
      img.onerror = () => res(null);
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
  }

  /* ---------- the monster fight ---------- */
  const AR = { on: false };
  const X = dx => AR.r.left + AR.r.width / 2 + (dx - 590) * AR.s;
  const Y = dy => AR.r.bottom - (410 - dy) * AR.s;
  const KSCALE = .78; // kaiju size in design space, as on the mock

  FX.arena = {
    async mount(el, monster) {
      await FX.init();
      FX.arena.unmount();
      wake();
      AR.on = true; AR.el = el; AR.m = monster; AR.down = [false, false, false, false, false, false];
      AR.r = el.getBoundingClientRect();
      AR.s = Math.max(AR.r.width / 1180, AR.r.height / 410);
      const kw = ART.KJ.w * KSCALE * AR.s * dpr;            // kaiju texture size in device pixels
      const kh = kw * ART.KJ.h / ART.KJ.w;
      await Promise.all([
        svgTexture('kj-body', ART.kaijuSVG(monster, 'body', ART.KJ.w), kw, kh),
        svgTexture('kj-head', ART.kaijuSVG(monster, 'head', ART.KJ.w), kw, kh),
        ...ART.TOWN.map((b, i) => svgTexture('bld' + i, ART.building(b.w, b.h, b.s), (b.w + 8) * AR.s * dpr, (b.h + 8) * AR.s * dpr)),
      ]);
      if (!AR.on || AR.m !== monster) return;
      // kaiju: a container pivoting at its feet, the head on its own so it can roar and recoil
      const k = 1 / dpr;
      AR.body = sc.add.image(0, 0, 'kj-body').setOrigin(270 / 540, 470 / 490).setScale(k);
      AR.head = sc.add.image((260 - 270) / 540 * kw * k, (352 - 470) / 490 * kh * k, 'kj-head').setOrigin(260 / 540, 352 / 490).setScale(k);
      AR.kj = sc.add.container(0, 0, [AR.body, AR.head]).setDepth(10);
      AR.blds = ART.TOWN.map((b, i) => sc.add.image(0, 0, 'bld' + i).setOrigin(.5, 1 - 4 / (b.h + 8)).setScale(k).setDepth(20));
      AR.water = sc.add.graphics().setDepth(30);
      AR.up = false; // starts under the water
      AR.idle = [];
      layoutArena();
    },
    unmount() {
      if (!AR.on) return;
      AR.on = false;
      (AR.idle || []).forEach(t => t.remove());
      [AR.kj, ...(AR.blds || []), AR.water].forEach(o => o && o.destroy());
      AR.kj = AR.body = AR.head = AR.water = null; AR.blds = [];
    },
    relayout() { if (AR.on && AR.el) { AR.r = AR.el.getBoundingClientRect(); layoutArena(); } },
    // the monster rises out of the harbour
    intro() {
      if (!AR.kj) return Promise.resolve();
      wake();
      const home = Y(346);
      AR.up = true;
      AUDIO.play('roar');
      if (calm()) { AR.kj.y = home; startIdle(); return wait(300); }
      return new Promise(res => {
        sc.tweens.add({ targets: AR.kj, y: home, duration: 1100, ease: 'Back.Out', onComplete: () => { startIdle(); res(); } });
        setTimeout(() => { FX.shake(10, 500); FX.e.dust.explode(many(16), X(600), Y(350)); AUDIO.play('stomp'); }, 650);
        sc.tweens.add({ targets: AR.head, angle: { from: -14, to: 0 }, duration: 900, delay: 300, ease: 'Sine.Out' });
      });
    },
    // where the shot lands (the monster's chest), in page pixels
    target() { return AR.kj ? { x: AR.kj.x, y: AR.kj.y - 190 * KSCALE * AR.s } : { x: innerWidth / 2, y: 200 }; },
    // a chip missile flies from `from` to the monster, then the hit lands
    // (the city's zap, when you are the monster, is the same strike with a blue bolt and ZAP!)
    async shoot(from, last = false, { word = 'HIT!', tint = 0xffd23f, bolt = 'chip' } = {}) {
      if (!AR.kj) return;
      wake();
      AUDIO.play('strike', { rate: bolt === 'chip' ? 1 : 1.25 });
      const to = FX.arena.target();
      if (!calm()) {
        const shot = sc.add.image(from.x, from.y, bolt).setDepth(55).setScale(bolt === 'chip' ? 2.2 : 2.6).setTint(bolt === 'chip' ? 0xffffff : tint);
        const glow = sc.add.image(from.x, from.y, 'spark').setDepth(54).setScale(3).setTint(tint).setBlendMode('ADD');
        await new Promise(r => sc.tweens.add({ targets: [shot, glow], x: to.x, y: to.y, duration: 300, ease: 'Quad.In',
          onUpdate: () => { shot.angle += 30; if (Math.random() < .7) (bolt === 'chip' ? FX.e.embers : FX.e.zapsparks).explode(2, shot.x, shot.y); }, onComplete: () => { shot.destroy(); glow.destroy(); r(); } }));
      }
      AUDIO.play('hit');
      FX.burst(to.x, to.y, last ? 1.6 : 1);
      FX.e.debris.explode(many(10), to.x, to.y);
      if (!last || word !== 'HIT!') FX.word(to.x + 60 * AR.s, to.y - 70 * AR.s, word, { size: Math.round(54 * Math.max(.8, AR.s)), fill: bolt === 'chip' ? 0xffd23f : 0x8ff7ff }); // the last HIT! gets K.O. instead
      FX.shake(last ? 14 : 9, last ? 420 : 280);
      AR.body.setTintFill(0xffffff); AR.head.setTintFill(0xffffff);
      setTimeout(() => { if (AR.body) { AR.body.clearTint(); AR.head.clearTint(); } }, 90);
      await FX.hitStop(70);
      if (!AR.kj || calm()) return;
      sc.tweens.add({ targets: AR.kj, x: AR.kj.x + 16 * AR.s, angle: 4, duration: 110, yoyo: true, ease: 'Quad.Out' });
      sc.tweens.add({ targets: AR.head, angle: 14, duration: 120, yoyo: true, ease: 'Quad.Out' });
    },
    // the monster flattens building i (a miss when you defend; a right answer when you are the monster).
    // loot: chips spill out and SMASH! goes up. Resolves with where the building stood, for the chip to fly from.
    smash(i, { loot = false } = {}) {
      if (!AR.kj || !AR.blds[i] || AR.down[i]) return Promise.resolve(null);
      wake();
      AR.down[i] = true;
      const b = AR.blds[i], left = b.x < AR.kj.x;
      const spot = { x: b.x, y: b.y - b.displayHeight * .55 };
      AUDIO.play('roar', { rate: 1.15, vol: .8 });
      const fall = () => {
        AUDIO.play('crumble');
        FX.e.dust.explode(many(18), b.x, b.y - 10);
        FX.e.debris.explode(many(16), b.x, b.y - b.displayHeight * .6);
        if (loot) {
          // the word sits over the gap the monster made (towards the middle), clear of the name plate; the chips fly the other way
          FX.word(b.x + (left ? 40 : -40) * AR.s, Math.max(AR.r.top + 170, b.y - b.displayHeight - 30 * AR.s), 'SMASH!', { size: Math.round(40 * Math.max(.8, AR.s)), fill: 0xff4f3a });
          setTimeout(() => (left ? FX.e.lootL : FX.e.lootR).explode(many(16), spot.x, spot.y), 120);
          setTimeout(() => AUDIO.play('cackle', { vol: .6 }), 350);
        }
        FX.shake(12, 450);
        if (calm()) return new Promise(r => sc.tweens.add({ targets: b, alpha: 0, y: b.y + 30 * AR.s, duration: 600, onComplete: r }));
        return new Promise(r => sc.tweens.add({ targets: b, angle: left ? -78 : 78, y: b.y + 26 * AR.s, alpha: { from: 1, to: .0 }, duration: 900, ease: 'Quad.In', onComplete: r }));
      };
      if (calm()) return wait(200).then(fall).then(() => spot);
      return new Promise(res => {
        const home = AR.kj.x, dx = (b.x - home) * .35;
        sc.tweens.add({ targets: AR.head, angle: left ? -18 : 18, duration: 220, yoyo: true, hold: 260 });
        sc.tweens.add({ targets: AR.kj, x: home + dx, angle: left ? -9 : 9, duration: 300, ease: 'Quad.Out', hold: 120, yoyo: true,
          onYoyo: () => { AUDIO.play('stomp'); fall().then(() => res(spot)); } });
      });
    },
    // when you are the monster: the city hits back with a bolt from the nearest building still standing
    zap(last = false) {
      if (!AR.kj) return Promise.resolve();
      const up = AR.blds.map((b, i) => ({ b, i })).filter(o => !AR.down[o.i]);
      const src = up.sort((p, q) => Math.abs(p.b.x - AR.kj.x) - Math.abs(q.b.x - AR.kj.x))[0];
      const from = src ? { x: src.b.x, y: src.b.y - src.b.displayHeight } : { x: AR.r.left + AR.r.width * .85, y: Y(352) };
      if (src && !calm()) FX.e.zapsparks.explode(10, from.x, from.y);
      return FX.arena.shoot(from, last, { word: 'ZAP!', tint: 0x8ff7ff, bolt: 'spark' });
    },
    // when you are the monster and the city is yours: a victory roar
    victory() {
      if (!AR.kj) return Promise.resolve();
      wake();
      AUDIO.play('roar', { rate: .95 });
      setTimeout(() => AUDIO.play('cackle', { vol: .8 }), 700);
      if (calm()) return wait(900);
      FX.e.dust.explode(many(20), AR.kj.x, Y(346));
      return new Promise(r => {
        sc.tweens.add({ targets: AR.head, angle: -22, duration: 380, yoyo: true, hold: 500, ease: 'Quad.Out' });
        sc.tweens.add({ targets: AR.kj, y: AR.kj.y - 26 * AR.s, duration: 260, yoyo: true, repeat: 1, ease: 'Quad.Out',
          onYoyo: () => { AUDIO.play('stomp'); FX.shake(10, 350); FX.e.dust.explode(many(12), AR.kj.x, Y(346)); }, onComplete: () => wait(300).then(r) });
      });
    },
    // the monster goes down
    ko() {
      if (!AR.kj) return Promise.resolve();
      wake();
      (AR.idle || []).forEach(t => t.remove()); AR.idle = []; AR.up = false;
      AUDIO.play('boom');
      const t = FX.arena.target();
      FX.word(t.x, t.y - 40 * AR.s, 'K.O.', { size: Math.round(70 * Math.max(.8, AR.s)), fill: 0xff4f3a, ink: '#1d1526', hold: 900 });
      FX.burst(t.x, t.y, 2.2);
      FX.e.dust.explode(many(24), AR.kj.x, Y(346));
      FX.shake(16, 700);
      if (calm()) return new Promise(r => sc.tweens.add({ targets: AR.kj, alpha: 0, duration: 900, onComplete: r }));
      return new Promise(r => {
        let n = 0;
        const flash = () => { if (!AR.body) return; AR.body.setTintFill(0xffffff); AR.head.setTintFill(0xffffff); setTimeout(() => { if (AR.body) { AR.body.clearTint(); AR.head.clearTint(); } if (++n < 3) setTimeout(flash, 90); }, 70); };
        flash();
        sc.tweens.add({ targets: AR.kj, angle: -24, y: AR.kj.y + 440 * AR.s, duration: 1700, delay: 300, ease: 'Quad.In', onComplete: r });
        sc.tweens.add({ targets: AR.head, angle: -30, duration: 600, delay: 200 });
        setTimeout(() => FX.e.dust.explode(many(20), AR.kj ? AR.kj.x : 0, Y(350)), 900);
      });
    },
    // the monster sulks off back into the harbour
    retreat() {
      if (!AR.kj) return Promise.resolve();
      wake();
      (AR.idle || []).forEach(t => t.remove()); AR.idle = []; AR.up = false;
      AUDIO.play('roar', { rate: .85, vol: .7 });
      if (calm()) return new Promise(r => sc.tweens.add({ targets: AR.kj, alpha: 0, duration: 900, onComplete: r }));
      setTimeout(() => AUDIO.play('stomp', { vol: .7 }), 500);
      return new Promise(r => sc.tweens.add({ targets: AR.kj, y: AR.kj.y + 420 * AR.s, angle: 6, duration: 1500, delay: 300, ease: 'Sine.In', onComplete: r }));
    },
  };
  function startIdle() {
    if (calm() || !AR.kj) return;
    AR.idle = [
      sc.tweens.add({ targets: AR.head, angle: { from: -2.5, to: 2.5 }, duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.InOut' }),
      sc.tweens.add({ targets: AR.body, scaleY: AR.body.scaleY * 1.018, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.InOut' }),
    ];
  }
  function layoutArena() {
    if (!AR.kj) return;
    AR.kj.x = X(398 + 270 * KSCALE);
    AR.kj.y = AR.up ? Y(346) : Y(346) + 420 * AR.s;
    const k = (AR.s * KSCALE * ART.KJ.w) / (AR.body.texture.getSourceImage().width);
    AR.kj.setScale(k * dpr); // the images inside already carry 1/dpr
    ART.TOWN.forEach((b, i) => { const im = AR.blds[i]; if (!AR.down[i]) im.setPosition(X(b.x + b.w / 2), Y(352)); });
    const g = AR.water;
    g.clear();
    const top = Y(346), bot = AR.r.bottom + 2;
    g.fillStyle(0x173f50, 1).fillRect(AR.r.left - 4, top, AR.r.width + 8, bot - top);
    g.lineStyle(Math.max(2, 4 * AR.s), 0x3b8aa3, 1);
    for (let row = 0; row < 2; row++) {
      const yy = top + (row ? 44 : 18) * AR.s, step = (row ? 60 : 40) * AR.s;
      g.beginPath();
      for (let x = AR.r.left - step; x < AR.r.right + step; x += step) { g.moveTo(x, yy); g.lineTo(x + step / 2, yy - 6 * AR.s); g.lineTo(x + step, yy); }
      g.strokePath();
      g.lineStyle(Math.max(2, 4 * AR.s), 0x2c6f86, 1);
    }
    g.fillStyle(0xcfe9f0, 1);
  }
  const wait = ms => new Promise(r => setTimeout(r, ms));

  window.FX = FX;
})();
