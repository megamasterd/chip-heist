/* Plan the heist (toy B, brief 3): writing decides what happens.
   He builds the crew's plan as ONE sentence from word tiles. Go checks the capital letter and the full stop,
   reads the sentence back in voice E, tile by tile, then the scene plays it out exactly as written.
   - a stronger doing word goes further and hits harder (drops, tosses, throws, hurls, launches);
   - a joining word adds a second action (and then, but, so; "because" plays its part first);
   - an opener changes the scene (night, fog, a hot or freezing climate, years of erosion, the international fair);
   - a comma and "and" let him send more than one of the crew, and more crew are stronger.
   This week's school words are the places and things in the scene; each one shows in chunks, is spoken,
   and is drawn when he uses it.
   Words stay web text (Lexend). Phaser draws the world's moving parts, with Matter physics for the crashes.
   Everything it saves stays on this device: chips, and every plan in gullyLog (game "plan").
   Go goes big (board 23-21, Rory 3 Dec): on Go the job, the chips, the dots and the tiles slide away and the scene grows
   to nearly fill the screen, sharp, with his sentence as one caption under it, each part lit as it's read and acted. */
(function () {
  'use strict';
  const PW = window.PLAN_W, D = PW.D, TILE = PW.TILE, TOPIC = PW.TOPIC;
  const PA = window.PLAN_ART, GEO = PA.G;
  const ST = window.STORE, S = ST.S;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rmq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const calm = () => S.motion === 'calm' || rmq.matches;
  const TESTX = Math.max(1, +(new URLSearchParams(location.search).get('test')) || 1);   // ?test=10: ten times faster, no voice (testing only)
  // the leave card (brief 20) holds a running plan: the scene sleeps, and a wait that comes due while it's up carries on
  // only after Keep playing
  let paused = false;
  const held = [];
  const wait = ms => new Promise(r => setTimeout(() => (paused ? held.push(r) : r()), ms / TESTX));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const DW = 1180, DH = 820, SH = 420;
  const sfx = (n, o) => { try { window.AUDIO && AUDIO.play(n, o); } catch (e) { /* no sound yet */ } };

  /* ================================================================ fit the iPad-landscape layout to any screen */
  let FIT = 1;
  function fit() {
    const H = BIG.on ? BIG.H : DH;   // going big, the page takes the screen's own shape (taller, held upright)
    const s = Math.min(innerWidth / DW, innerHeight / H);
    FIT = s;
    const app = $('#app');
    app.style.height = H + 'px';
    app.style.transform = `translate(${Math.round((innerWidth - DW * s) / 2)}px, ${Math.round((innerHeight - H * s) / 2)}px) scale(${s})`;
  }
  // a turn of the iPad (brief 17A sends one resize once the size has settled): fit again, and the big stage with it
  function onResize() {
    if (!BIG.on) { fit(); return; }
    const g = bigGeom();
    Object.assign(BIG, g, { oy: Math.round((g.H - DH) / 2) });
    fit(); capFit();
    if (BIG.hi) setRes(true);
  }

  /* ================================================================ Go goes big (board 23-21)
     Rory, 3 Dec: "when we push the run button, I wonder if we could have some kind of animation that would go, and then
     the whatever happens almost goes full screen". On Go the job band, the chips, the dots and the tile tray slide away
     and the scene grows to nearly fill the screen (held upright, more so: there is room above and below). It stays sharp:
     the drawn world (#view: the sky, the town, the labels) is scaled as pictures, and the physics canvas is made again at
     the bigger size, its pictures drawn sharp enough for it from the start (TEXRES). The camera keeps the action in the
     middle; at rest, the crew. His sentence sits under the stage as one caption: each part lit as Gully reads it, then as
     the crew act it out. The result plays big, then it all shrinks back and the result card shows, as before.
     Calm mode and Reduce Motion: a plain cut to big and back, no zooming. */
  const BIG = { on: false, hi: false, p: 0, dir: 0, t0: 0, dur: 500, H: DH, Z: 1, T: 0, oy: 0, CAPH: 0, gap: 0, ox: 0, zoom: 1, rest: 2290, cur: null, stage: 0, done: null, c: 0, v: 0, lt: 0, seen: new Map() };
  const TEXRES = clamp(Math.min(2, window.devicePixelRatio || 1) * 1.7, 1, 3.4);
  function bigGeom() {
    const H = Math.max(DH, Math.round(DW * innerHeight / innerWidth));
    const tall = H >= 1000;
    const CAPH = tall ? 270 : 120, top = tall ? 120 : 0, gap = tall ? 24 : 0;
    const BH = Math.min(tall ? 1008 : DH - CAPH, H - CAPH - top - gap - (tall ? 60 : 0));
    return { H, Z: BH / SH, T: tall ? Math.max(top, Math.round((H - (BH + gap + CAPH)) / 2)) : 0, CAPH, gap };
  }
  // the canvas: the toy's own size, or (big) the stage's size on screen, so the world is drawn sharp at the big size
  function setRes(hi) {
    if (!game || !sc) return;
    const cam = sc.cameras.main;
    if (hi) {
      const r2 = clamp(Math.min(2, window.devicePixelRatio || 1) * FIT, 1, 3), w = Math.round(DW * r2), h = Math.round(SH * BIG.Z * r2);
      game.scale.resize(w, h); game.scale.setZoom(1 / (BIG.Z * r2));
      cam.setSize(w, h).setZoom(BIG.Z * r2);
      $('#fx').style.width = DW / BIG.Z + 'px';
      BIG.hi = true;
      document.body.classList.add('gobig-hi');
    } else {
      const w = Math.round(DW * R), h = Math.round(SH * R);
      game.scale.resize(w, h); game.scale.setZoom(1 / R);
      cam.setSize(w, h).setZoom(R);
      Object.assign($('#fx').style, { left: '0px', width: '' });
      BIG.hi = false;
      document.body.classList.remove('gobig-hi');
    }
  }
  function capBuild() {
    const f = forms(toks);
    $('#cap').innerHTML = toks.map((t, i) => `<span class="tok bt k-${TILE[t.id].kind}" data-t="${i}">${tileHTML(TILE[t.id], { cap: capOf(t), form: f[i] })}</span>`).join('');
  }
  function capFit() {
    const c = $('#cap');
    Object.assign(c.style, { top: BIG.T + SH * BIG.Z + BIG.gap + 'px', height: BIG.CAPH + 'px' });
    shrinkToFit(c, '--pf', BIG.CAPH > 200 ? 54 : 40, 22);
  }
  // light these parts of his sentence (their places in it), and only these
  function capLight(at) { document.querySelectorAll('#cap .tok').forEach((e, i) => e.classList.toggle('lit', at.includes(i))); }
  function enterBig(restX) {
    if (!sc) return;
    const g = bigGeom();
    Object.assign(BIG, g, { on: true, oy: Math.round((g.H - DH) / 2), rest: restX, cur: null, dir: 1, t0: performance.now(), dur: calm() ? 0 : 500 / TESTX });
    // the camera starts where the view is, and eases over to whoever goes first as the stage grows
    Object.assign(BIG, { c: SC.camX + DW / 2, v: 0, lt: 0, goal0: SC.camGoal }); BIG.seen.clear();
    capBuild();
    fit();
    // the page is the screen's shape now: hold everything where it was (letterboxed) for the first frame
    $('#scene').style.top = BIG.oy + 'px'; $('#desk').style.top = DH - 400 + BIG.oy + 'px';
    $('#cap').hidden = false; capFit();
    document.body.classList.add('gobig');
    bigTick();
  }
  function exitBig() {
    return new Promise(res => {
      if (!BIG.on) { res(); return; }
      setRes(false);
      document.querySelectorAll('#cap .tok').forEach(e => e.classList.remove('lit'));
      Object.assign(BIG, { dir: 0, t0: performance.now(), dur: calm() ? 0 : 500 / TESTX, done: res, cur: null });
      document.body.classList.remove('gobig');
      bigTick();
    });
  }
  function bigDone() {
    BIG.on = false; BIG.p = 0; BIG.zoom = 1; BIG.ox = 0;
    Object.assign($('#scene').style, { top: '', height: '' });
    $('#view').style.transform = ''; $('#desk').style.top = '';
    const c = $('#cap'); c.hidden = true; c.innerHTML = '';
    fit();
    const d = BIG.done; BIG.done = null; if (d) d();
  }
  // every frame, while big (from tick): the stage's size and the camera's crop
  function bigTick() {
    if (!BIG.on || !sc) return;
    const now = performance.now(), dt = BIG.lt ? Math.min(3, (now - BIG.lt) / 16.7) : 1;
    BIG.lt = now;
    const k = BIG.dur ? clamp((now - BIG.t0) / BIG.dur, 0, 1) : 1;
    const e = k * k * (3 - 2 * k);
    BIG.p = BIG.dir ? e : 1 - e;
    const q = BIG.p, zoom = 1 + (BIG.Z - 1) * q, cw = DW / zoom;
    // One camera while big (Rory, 4 Dec: "sometimes when we have two actions the screen doesn't pan the second action and
    // sometimes the panning is jumpy"). It was two, each easing on its own: the toy's (SC.camX) and the crop's, aimed only
    // at what the toy follows, else back at the crew. Now the middle of what shows, in the world (BIG.c), moves on a spring
    // with a top speed towards what matters now (bigAim), and the toy's camera is set from it. Calm mode: it cuts.
    let aim = bigAim();
    if (!Number.isFinite(aim)) aim = Number.isFinite(BIG.c) ? BIG.c : BIG.rest;   // (a flock has no one place)
    BIG.aim = aim;
    if (!Number.isFinite(BIG.c) || !Number.isFinite(BIG.v)) { BIG.c = SC.camX + DW / 2; BIG.v = 0; }
    if (calm()) { BIG.c = aim; BIG.v = 0; }
    else {
      BIG.v += ((aim - BIG.c) * .02 - BIG.v * .28) * dt;
      BIG.v = clamp(BIG.v, -45, 45);
      BIG.c += BIG.v * dt;
    }
    SC.camX = clamp(BIG.c - DW / 2, 0, GEO.W - DW);
    BIG.ox = clamp(BIG.c - SC.camX - cw / 2, 0, DW - cw); BIG.zoom = zoom;
    Object.assign($('#scene').style, { top: BIG.oy + (BIG.T - BIG.oy) * q + 'px', height: SH * zoom + 'px' });
    $('#view').style.transform = `scale(${zoom}) translateX(${-BIG.ox}px)`;
    if (BIG.hi) $('#fx').style.left = BIG.ox + 'px';
    const c = $('#cap'); c.style.opacity = q; c.style.transform = `translateY(${(1 - q) * 60}px)`;
    if (k >= 1 && BIG.dir && !BIG.hi) setRes(true);
    if (k >= 1 && !BIG.dir) bigDone();
  }
  // what the big stage keeps in view: what the toy follows (a thrown thing, the van, the boat), a little ahead of where it's
  // going; else the part of his sentence being acted: whatever in it is moving, or its doer waiting to go (so the second
  // part's doer is in view before it starts); else the crew at rest
  function bigAim() {
    const ok = e => e && Number.isFinite(e.x);
    const vel = new Map();   // each one's speed this frame (worked out once a frame: it's measured from the last frame)
    const speed = e => { if (vel.has(e)) return vel.get(e); const p = BIG.seen.get(e); BIG.seen.set(e, e.x); const v = p == null ? 0 : e.x - p; vel.set(e, v); return v; };
    const f = SC.follow;
    if (ok(f)) return f.x + clamp(speed(f) * 10, -160, 160);
    const c = BIG.cur;
    if (c) {
      // the doers first (a doer on the move), then a thing on the move (a thrown thing is followed above), then the doer
      const doers = (c.subj || []).map(id => SC.ents[id]).filter(ok), things = (c.obj || []).map(id => SC.ents[id]).filter(ok);
      const fastest = list => { let best = null, bs = .8; for (const e of list) { const s = Math.abs(speed(e)); if (s > bs) { bs = s; best = e; } } return best; };
      const d = fastest(doers), t = fastest(things);
      const lead = d || t || doers[0] || things[0];
      if (!lead) return BIG.rest;
      const cw = DW / (BIG.zoom || 1);
      // a doer heading for a thing too far off to share the picture: leaping for it (Gordon for the ferry), the camera waits
      // at the thing, leaning back towards him, and he comes into the picture rather than it swinging back to fetch him;
      // walking to it (Grumblor to the bin), he stays in the picture, and it leans the way he's going
      const w = doers[0], goal = things[0];
      if (d && goal && Math.sign(speed(d)) === Math.sign(goal.x - d.x) && Math.abs(goal.x - d.x) > cw * .55) {
        return Math.abs(speed(d)) > 12 ? goal.x + clamp(d.x - goal.x, -cw * .3, cw * .3) : clamp(goal.x, d.x - cw * .3, d.x + cw * .3);
      }
      // the doer and the thing together, when one picture holds both, so the camera doesn't swing from one to the other
      const mate = lead === d || doers.includes(lead) ? (t || things[0]) : w;
      if (mate && mate !== lead && Math.abs(mate.x - lead.x) < cw * .55) return (lead.x + mate.x) / 2;
      return lead.x;
    }
    // before the parts: a look the toy asks for (the cliff giving way, after years of erosion)
    if (SC.camGoal != null && SC.camGoal !== BIG.goal0) return SC.camGoal + DW / 2;
    return BIG.rest;
  }
  // the caption, as the crew act it out: the doer as a part starts, the doing word and the thing as it moves (the camera
  // follows it), the place as it gets there; and if nothing moves for a moment, the doing word anyway
  function bigClause(c) {
    BIG.cur = c; BIG.stage = 0;
    if (!BIG.on || !c || !c.at) return;
    capLight([...c.at.join, ...c.at.subj]);
    setTimeout(() => { if (BIG.cur === c && BIG.stage < 1) { BIG.stage = 1; capLight([...c.at.verb, ...c.at.how, ...c.at.obj]); } }, 900 / TESTX);
  }
  // before a part starts, the camera gets there first (Rory, 4 Dec: "the screen doesn't pan the second action"): the part
  // waits until what it's about is well inside the picture, for a second and a half at most
  async function camReady() {
    if (!BIG.on || calm()) return;
    const t0 = performance.now();
    while (performance.now() - t0 < 1500 / TESTX) {
      await new Promise(r => requestAnimationFrame(r));
      if (!BIG.on || !Number.isFinite(BIG.aim) || Math.abs(BIG.aim - BIG.c) < DW / (BIG.zoom || 1) * .3) return;
    }
  }
  function bigFollow(e) {
    const c = BIG.cur; if (!BIG.on || !c || !c.at || !e) return;
    if (c.obj.includes(e.id)) { BIG.stage = Math.max(BIG.stage, 1); capLight([...c.at.verb, ...c.at.how, ...c.at.obj]); }
    else if (c.subj.includes(e.id) && BIG.stage < 2) { BIG.stage = Math.max(BIG.stage, 1); capLight([...c.at.subj, ...c.at.verb, ...c.at.how]); }
  }
  function bigArrive(e) {
    const c = BIG.cur; if (!BIG.on || !c || !c.at || !e || !c.at.place.length) return;
    if (c.obj.includes(e.id) || c.subj.includes(e.id)) { BIG.stage = 2; capLight([...(c.at.obj.length ? c.at.obj : c.at.subj), ...c.at.place]); }
  }
  // the middle of what shows (the big stage's crop, or the whole view), in the world
  const viewMid = () => SC.camX + (BIG.on ? BIG.ox + DW / BIG.zoom / 2 : DW / 2);
  // a place across the view (0 to 1180), inside what shows: for words that pop up on the screen rather than on a thing
  const vx = x => SC.camX + (BIG.on ? BIG.ox + x / BIG.zoom : x);

  /* ================================================================ voice E (the toy's own recordings) */
  const VDIR = 'toys/voice/E/';
  const V = { ctx: null, gain: null, keys: new Set(), cache: new Map(), cur: null, gen: 0, unl: false, tv: null, ready: null, dir: new Map() };
  V.ready = fetch(VDIR + 'index.json').then(r => r.json()).then(j => j.keys.forEach(k => V.keys.add(k))).catch(() => {});
  function vctx() {
    if (!V.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      V.ctx = new AC(); V.gain = V.ctx.createGain(); V.gain.connect(V.ctx.destination);
    }
    if (V.ctx.state !== 'running') V.ctx.resume().catch(() => {});
    return V.ctx;
  }
  ['pointerdown', 'touchend', 'keydown'].forEach(ev => addEventListener(ev, () => {
    const c = vctx();
    if (c && !V.unl) { const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0); V.unl = true; }
  }, { capture: true, passive: true }));
  function clip(key) {
    if (!V.cache.has(key)) {
      V.cache.set(key, fetch((V.dir.get(key) || VDIR) + encodeURIComponent(key) + '.mp3')
        .then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
        .then(b => new Promise((res, rej) => V.ctx.decodeAudioData(b, res, rej)))
        .catch(e => { V.cache.delete(key); throw e; }));
    }
    return V.cache.get(key);
  }
  function halt() {
    if (V.cur) { try { V.cur.onended = null; V.cur.stop(); } catch (e) { /* done */ } V.cur = null; }
    if ('speechSynthesis' in window) try { speechSynthesis.cancel(); } catch (e) { /* none */ }
  }
  function pickTTS() {
    if (!('speechSynthesis' in window)) return;
    const v = speechSynthesis.getVoices();
    V.tv = v.find(x => /fiona/i.test(x.name)) || v.find(x => /en[-_]GB/i.test(x.lang)) || v.find(x => /^en/i.test(x.lang)) || null;
  }
  if ('speechSynthesis' in window) { pickTTS(); speechSynthesis.onvoiceschanged = pickTTS; }
  function tts(text) {
    return new Promise(res => {
      if (!('speechSynthesis' in window) || !text) return res(false);
      try {
        const u = new SpeechSynthesisUtterance(text);
        if (V.tv) { u.voice = V.tv; u.lang = V.tv.lang; } else u.lang = 'en-GB';
        u.rate = .95; u.onend = () => res(true); u.onerror = () => res(false);
        speechSynthesis.speak(u);
        setTimeout(() => res(false), 600 + text.length * 120);
      } catch (e) { res(false); }
    });
  }
  async function sayKey(key, text, my) {
    // the recordings list first: the job read on arrival used to beat it and come out in the browser's own voice
    await Promise.race([V.ready, new Promise(r => setTimeout(r, 3000))]);
    if (my !== V.gen) return false;
    const c = vctx();
    if (c && V.keys.has(key)) {
      let buf = null;
      try { buf = await clip(key); } catch (e) { buf = null; }
      if (my !== V.gen) return false;
      if (buf) {
        halt();
        V.gain.gain.value = S.vVol == null ? 1 : S.vVol;
        return new Promise(res => {
          const s = c.createBufferSource(); s.buffer = buf; s.connect(V.gain);
          s.onended = () => { if (V.cur === s) V.cur = null; res(true); };
          V.cur = s; s.start();
          setTimeout(() => res(true), buf.duration * 1000 + 400);
        });
      }
    }
    if (my !== V.gen) return false;
    return tts(text);
  }
  // say a list of {key, text} (or pauses in ms) in order; a new say() cancels the old one
  async function say(list, onStep) {
    V.gen++; halt();
    const my = V.gen;
    if (TESTX > 1) return true;
    for (let i = 0; i < list.length; i++) {
      if (my !== V.gen) return false;
      const it = list[i];
      if (typeof it === 'number') { await wait(it); continue; }
      if (onStep) onStep(i, it);
      await sayKey(it.key, it.text, my);
    }
    return my === V.gen;
  }
  const hush = () => { V.gen++; halt(); };
  const L = k => ({ key: 'l-' + k, text: D.lines[k] });
  const T = text => ({ key: 't-' + PW.slug(PW.say(text)), text: PW.say(text) });
  const TW = id => ({ key: 'w-' + id, text: PW.plain(TOPIC[id].chunks) });
  const TM = id => ({ key: 'm-' + id, text: TOPIC[id].means });

  /* ================================================================ how words look: topic words in syllable chunks */
  function topicHTML(id, cap) {
    const w = TOPIC[id];
    if (!w) return esc(id);
    return `<span class="word topic">${PW.chunks(w.chunks).map((c, n) => `<span class="c">${[...c.t].map((ch, k) => {
      const l = cap && n === 0 && k === 0 ? ch.toUpperCase() : ch;
      return c.silent.includes(k) ? `<span class="sil">${esc(l)}</span>` : esc(l);
    }).join('')}</span>`).join('')}</span>`;
  }
  function tileHTML(tile, { cap = false, form = null } = {}) {
    const text = form || tile.text;
    let html = '', first = true;
    text.split(/(\{[a-z]+\})/).forEach(part => {
      if (!part) return;
      const m = part.match(/^\{([a-z]+)\}$/);
      if (m) html += topicHTML(m[1], cap && first);
      else html += esc(cap && first ? part.charAt(0).toUpperCase() + part.slice(1) : part);
      first = false;
    });
    return `<span class="tx">${html}</span>`;   // one box, so the spaces either side of a school word stay put
  }
  const topicsIn = tile => (tile.text.match(/\{([a-z]+)\}/g) || []).map(s => s.slice(1, -1));
  const capOf = tok => tok.cap || TILE[tok.id].name;

  /* ================================================================ the plan being built */
  let JOB = 0, toks = [], caret = 0, busy = false, lastTopic = null;
  const tries = {}, fails = {}, won = {}, runPlans = {};
  // the jobs he's already been paid for: every finished plan is in the answer log already (game "plan", "<job id>: <the
  // plan>", right or not), so a job pays its 5 chips once, even after a reload, with nothing new saved (brief 16)
  function paidJobs() {
    for (const e of (ST.readLog ? ST.readLog() : [])) {
      if (e[1] !== 'plan' || e[3] !== 1) continue;
      const id = String(e[2]).split(':')[0];
      if (D.jobs.some(j => j.id === id) && !won[id]) won[id] = String(e[2]).slice(id.length + 2);
    }
  }
  // the week on screen (this week, or a past one he's gone back to) may bring its own plan (brief 16, 16-7:
  // weeks/<id>/plan.js), with its clips in the week's own voice folder; without one, the Geography plan as before
  async function weekPlan() {
    if (!window.WEEK) return;
    await WEEK.ready;
    const id = WEEK.cur && WEEK.cur.id;
    if (!id) return;
    await WEEK.extras(id);
    if (!PW.useWeek(((window.GCH_WEEKS || {})[id] || {}).plan)) return;
    try {
      const j = await (await fetch(`weeks/${id}/voice/E/index.json`)).json();
      j.keys.forEach(k => { V.keys.add(k); V.dir.set(k, `weeks/${id}/voice/E/`); });
    } catch (e) { /* not recorded yet */ }
  }
  const job = () => D.jobs[JOB];

  // subject and doing word agree: "Gully hurls", "the gulls hurl", "Gully and the crab hurl"
  function forms(list) {
    const out = {};
    let lastPlural = false;
    list.forEach((t, v) => {
      const tile = TILE[t.id];
      if (tile.kind !== 'verb') return;
      const run = [];
      let k = v - 1;
      while (k >= 0 && (TILE[list[k].id].kind === 'noun' || list[k].id === 'comma' || list[k].id === 'and')) { run.unshift(list[k]); k--; }
      let subj = run;
      if (k >= 0 && TILE[list[k].id].kind === 'verb') { const a = run.findIndex(x => x.id === 'and'); subj = a >= 0 ? run.slice(a + 1) : []; }
      const nouns = subj.filter(x => TILE[x.id].kind === 'noun');
      const plural = nouns.length ? (nouns.length > 1 || !!TILE[nouns[0].id].plural) : lastPlural;
      lastPlural = plural;
      out[v] = plural ? tile.base : tile.text;
    });
    return out;
  }

  /* ---------- check the plan: the sentence has to be a sentence before the crew will move ---------- */
  function parse(list) {
    const A = list.map((t, i) => ({ ...t, i, tile: TILE[t.id] }));
    const fail = (key, at) => ({ ok: false, key, at });
    const isNoun = t => !!t && t.tile.kind === 'noun';
    const isJoin = t => !!t && (t.tile.kind === 'join' || t.id === 'and');
    if (!A.length) return fail('intro', -1);
    if (A.length > 24) return fail('too-long', -1);
    const stopAt = A.findIndex(t => t.id === 'stop');
    if (stopAt < 0) return fail('no-stop', A.length);
    if (stopAt !== A.length - 1) return fail('stop-end', stopAt);
    if (A[0].tile.kind === 'mark') return fail('order', 0);
    if (!capOf(A[0])) return fail('no-capital', 0);
    for (let k = 1; k < A.length; k++) if (A[k].cap && !A[k].tile.name) return fail('bad-capital', k);
    const B = A.slice(0, -1);
    if (!B.length) return fail('no-who', 0);
    const out = { openers: [], clauses: [] };
    let k = 0;
    while (k < B.length && B[k].tile.kind === 'open') { out.openers.push(B[k].tile); k++; }   // "Suddenly, at midnight, ..."
    out.openAt = []; for (let q = 0; q < k; q++) out.openAt.push(q);   // where the openers are (Go goes big's caption)
    if (out.openers.length > 2) return fail('opener-max', 2);
    for (let j = k; j < B.length; j++) if (B[j].tile.kind === 'open') return fail('opener-start', j);
    const nounList = (j, clauseStop) => {
      const ids = [], seps = [];
      let m = j;
      if (!isNoun(B[m])) return { ids, end: m };
      ids.push(B[m].tile.e); m++;
      while (m < B.length && (B[m].id === 'comma' || B[m].id === 'and') && isNoun(B[m + 1])) {
        if (clauseStop && B[m].id === 'and') { // "... the chips and the crab hurls ..." starts a new clause
          let q = m + 1;
          while (q < B.length && (isNoun(B[q]) || B[q].id === 'comma' || B[q].id === 'and')) q++;
          if (B[q] && B[q].tile.kind === 'verb') break;
        }
        seps.push(B[m].id); ids.push(B[m + 1].tile.e); m += 2;
      }
      if (ids.length === 2 && seps[0] !== 'and') return { err: fail('list-and', j + 1) };
      if (ids.length >= 3) {
        for (let s = 0; s < seps.length - 1; s++) if (seps[s] !== 'comma') return { err: fail('list-comma', j + 1 + s * 2) };
        if (seps[seps.length - 1] !== 'and') return { err: fail('list-comma', m - 2) };
      }
      return { ids, end: m };
    };
    const verbLater = from => B.slice(from).some(t => t.tile.kind === 'verb');
    while (k < B.length) {
      const c = { join: null, subj: null, verb: null, obj: [], how: [], to: null, from: null, route: null };
      // where each part is in his sentence, so the big stage's caption can light it as it's acted (Go goes big)
      const at = c.at = { join: [], subj: [], verb: [], how: [], obj: [], place: [] };
      const span = (a, b) => { const r = []; for (let q = a; q < b; q++) r.push(q); return r; };
      if (out.clauses.length) {
        if (B[k].id === 'comma' && isJoin(B[k + 1])) { at.join.push(k); k++; }
        if (!isJoin(B[k])) return fail(B[k].id === 'comma' ? 'comma-where' : 'order', k);
        at.join.push(k);
        c.join = B[k].id === 'and' ? 'j-andthen' : B[k].id; k++;
        if (k >= B.length) return fail('no-verb', k);
      }
      const sl = nounList(k, false);
      if (sl.err) return sl.err;
      if (sl.ids.length) { c.subj = sl.ids; at.subj = span(k, sl.end); k = sl.end; }
      else if (!out.clauses.length) return fail('no-who', k);
      else if (c.join === 'j-because') return fail('because-who', k);
      else if (c.join === 'j-so') return fail('so-who', k);
      if (isNoun(B[k])) return fail('list-and', k);
      if (!B[k] || B[k].tile.kind !== 'verb') return fail(verbLater(k) ? 'order' : 'no-verb', k);
      c.verb = B[k].tile; at.verb.push(k); k++;
      c.objAt = k;
      const ol = nounList(k, true);
      if (ol.err) return ol.err;
      c.obj = ol.ids; at.obj = span(k, ol.end); k = ol.end;
      if (!c.obj.length && ['throw', 'smash', 'carry', 'push'].includes(c.verb.act)) return fail('no-thing', k);
      while (k < B.length && (B[k].tile.kind === 'place' || B[k].tile.kind === 'how')) {
        const t = B[k].tile;
        // the doing word and the place have to go together in English: "drops ... into", never "drops ... to"
        if (t.kind === 'place' && (!(c.verb.preps || []).includes(t.prep) || (c.verb.not || []).includes(t.id))) return fail(c.verb.pair, k);
        if (t.kind === 'how' && t.only && !t.only.includes(c.verb.act)) return fail(t.pair, k);
        (t.kind === 'how' ? at.how : at.place).push(k);
        if (t.kind === 'how') c.how.push(t);
        else if (t.from) { if (c.from) return fail('two-places', k); c.from = t; }
        else if (t.route) { if (c.route) return fail('two-places', k); c.route = t; }
        else { if (c.to) return fail('two-places', k); c.to = t; }
        k++;
      }
      if (k < B.length && B[k].id === 'comma' && !isJoin(B[k + 1])) return fail('comma-where', k);
      if (k < B.length && !isJoin(B[k]) && B[k].id !== 'comma') return fail('order', k);
      out.clauses.push(c);
      if (out.clauses.length > 3) return fail('too-long', k);
    }
    out.clauses.forEach((c, n) => { if (!c.subj) c.subj = out.clauses[n - 1].subj; });
    // "Gold drops Gold" doesn't read right
    for (const c of out.clauses) if (c.obj.some(o => c.subj.includes(o))) return fail('self', c.objAt);
    return { ok: true, plan: out };
  }
  function sentenceText(list) {
    const f = forms(list);
    return list.map((t, i) => {
      const tile = TILE[t.id];
      let s = PW.say(f[i] || tile.text);
      if (capOf(t)) s = s.charAt(0).toUpperCase() + s.slice(1);
      return (tile.kind === 'mark' ? '' : (i ? ' ' : '')) + s;
    }).join('');
  }

  /* ================================================================ the page */
  const I = window.ART.I;
  const ICON = {
    cap: `<svg viewBox="0 0 40 40" aria-hidden="true"><text x="3" y="31" font-family="Lexend" font-weight="700" font-size="28" fill="currentColor">A</text><path d="M30 30V12M24 18l6-7 6 7" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    go: `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M10 6L34 20L10 34Z" fill="currentColor" stroke="#0b0710" stroke-width="3" stroke-linejoin="round"/></svg>`,
  };
  function buildPage() {
    $('#app').innerHTML = `
<div id="scene">
  <div id="view">
  <div id="sky">${PA.sky()}</div>
  <div id="worldwrap"><div id="world">${PA.world()}</div></div>
  <div id="fx" aria-hidden="true"></div>
  <div id="labelwrap"><div id="labels"></div></div>
  <div id="tint" aria-hidden="true"></div>
  </div>
  <div id="topleft">
    <div id="jobbox"><div class="jobno" id="jobno"></div><div class="jobtitle" id="jobtitle"></div><button class="spk" id="jobhear" aria-label="Hear the job">${I.speaker}</button></div>
    <div id="sayline" hidden><span id="saytext"></span><button class="spk" id="sayhear" aria-label="Hear it again">${I.speaker}</button><span id="sayact"></span></div>
  </div>
  <div id="hud"><span class="pill" id="chipPill">${I.chip}<b id="chipN">${S.chips}</b></span><span id="pips"></span></div>
  <div id="card" hidden></div>
</div>
<div id="desk">
  <div id="planrow">
    <div id="plan" role="group" aria-label="The plan"></div>
    <div id="planbtns">
      <button class="btn small" id="hear">${I.speaker}<span>Hear it</span></button>
      <button class="btn hot big" id="go">${ICON.go}<span>Go</span></button>
    </div>
  </div>
  <div id="bankrow">
    <div id="tools">
      <button class="tool" id="captool" aria-pressed="false">${ICON.cap}<span>Capital</span></button>
      <button class="bt k-and" data-id="and">and</button>
      <div class="marks"><button class="bt k-mark" data-id="comma" aria-label="comma">,</button><button class="bt k-mark" data-id="stop" aria-label="full stop">.</button></div>
    </div>
    <div id="bank"></div>
  </div>
  <div id="tip" hidden aria-hidden="true"><svg viewBox="0 0 46 46"><circle cx="23" cy="23" r="20" fill="#ffd23f" stroke="#0b0710" stroke-width="3.5"/><path d="M30 23H14M21 15l-8 8 8 8" fill="none" stroke="#0b0710" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
</div>
<div id="cap" role="group" aria-label="The plan" hidden></div>
<div id="finale" hidden></div>`;
    $('#bank').addEventListener('click', e => { const b = e.target.closest('.bt'); if (b) addTile(b.dataset.id); });
    $('#tools').addEventListener('click', e => { const b = e.target.closest('.bt'); if (b) addTile(b.dataset.id); });
    $('#captool').addEventListener('click', () => {
      if (busy) return;
      seenTip('cap');
      if (!toks.length || TILE[toks[0].id].kind === 'mark') { sfx('back'); return; }
      if (TILE[toks[0].id].name) { sfx('back'); line('cap-name'); return; }
      toks[0].cap = !toks[0].cap;
      sfx(toks[0].cap ? 'place' : 'back');
      changed();
      const first = $('#plan .tok'); if (first && toks[0].cap) { first.classList.remove('pop'); void first.offsetWidth; first.classList.add('pop'); }
    });
    $('#plan').addEventListener('click', e => {
      if (busy) return;
      const g = e.target.closest('.gap'), t = e.target.closest('.tok');
      if (g) { caret = +g.dataset.g; sfx('tap', { vol: .6 }); renderPlan(); return; }
      if (!t) return;
      const i = +t.dataset.t;
      const hadCap = i === 0 && toks[0].cap;
      toks.splice(i, 1);
      if (hadCap && toks[0] && TILE[toks[0].id].kind !== 'mark') toks[0].cap = true;   // the capital stays at the start
      caret = i;
      sfx('back');
      changed();
    });
    $('#go').addEventListener('click', go);
    $('#hear').addEventListener('click', () => { if (!busy && toks.length) readBack(); });
    $('#jobhear').addEventListener('click', () => say([{ key: 'job-' + job().id, text: job().title }]));
    $('#sayhear').addEventListener('click', () => { if (SAY.list) say(SAY.list); });
  }

  function renderBank() {
    const order = { open: 0, noun: 1, verb: 2, place: 3, how: 4, join: 5 };
    const ids = job().bank.slice().sort((a, b) => order[TILE[a].kind] - order[TILE[b].kind]);
    $('#bank').innerHTML = ids.map(id => { const t = TILE[id]; return `<button class="bt k-${t.kind}" data-id="${id}">${tileHTML(t, { cap: !!t.name })}</button>`; }).join('');
    shrinkToFit($('#bank'), '--bf', 24, 20);
  }
  // text steps down a size at a time until everything fits with no scrolling (never below the floor)
  function shrinkToFit(el, prop, max, min) {
    let f = max;
    el.style.setProperty(prop, f + 'px');
    while (f > min && el.scrollHeight > el.clientHeight + 1) { f--; el.style.setProperty(prop, f + 'px'); }
    el.classList.toggle('scrolly', el.scrollHeight > el.clientHeight + 1);   // never out of reach, even if it can't fit
  }
  function renderPlan(bad = -1) {
    const f = forms(toks);
    let h = `<button class="gap${caret === 0 ? ' caret' : ''}" data-g="0" aria-label="Put words here"></button>`;
    toks.forEach((t, i) => {
      const tile = TILE[t.id];
      h += `<button class="tok bt k-${tile.kind}${i === bad ? ' bad wobble' : ''}" data-t="${i}">${tileHTML(tile, { cap: capOf(t), form: f[i] })}</button>`;
      h += `<button class="gap${caret === i + 1 ? ' caret' : ''}${TILE[(toks[i + 1] || {}).id || 'and'].kind === 'mark' ? ' tight' : ''}" data-g="${i + 1}" aria-label="Put words here"></button>`;
    });
    if (!toks.length) h += `<span class="ph">Tap the words to build the plan.</span>`;
    if (bad === toks.length) h += `<span class="want">.</span>`;
    $('#plan').innerHTML = h;
    shrinkToFit($('#plan'), '--pf', 26, 20);
    const capOn = !!toks.length && capOf(toks[0]);
    $('#captool').classList.toggle('on', capOn);
    $('#captool').setAttribute('aria-pressed', capOn ? 'true' : 'false');
    $('#go').disabled = busy || !toks.length;
  }
  // a round from his first tile in a job to its end card: the arrow, a swipe or Escape asks first (brief 20)
  function holdPlan() { paused = true; halt(); if (game) game.loop.sleep(); }
  function freePlan() { paused = false; if (game) game.loop.wake(); held.splice(0).forEach(r => r()); }
  function addTile(id) {
    if (busy) return;
    if (toks.length >= 24) { line('too-long'); return; }
    if (!NAV.inRound) NAV.round(true, { pause: holdPlan, resume: freePlan });
    const tile0 = TILE[id];
    let cap = false;
    if (caret === 0 && toks[0] && toks[0].cap && tile0.kind !== 'mark') { toks[0].cap = false; cap = true; }   // the capital moves to the new first word
    toks.splice(caret, 0, { id, cap });
    caret++;
    if (id === 'stop') seenTip('stop');
    sfx('tile', { rate: .95 + Math.random() * .1 });
    const tile = TILE[id];
    const tipK = changed(true);
    const extra = tipK ? [350, L('tip-' + tipK)] : [];
    const tp = topicsIn(tile);
    if (tile.kind !== 'mark' && tile.kind !== 'and') {
      // a week word's card only the first time this visit (CARDED); after that its tile goes in, said as any tile is
      if (tp.length && !CARDED.has(tp[tp.length - 1])) showCard(tp[tp.length - 1], tile, extra);
      else say([T(tile.text), ...extra]);
    } else if (extra.length) say(extra.slice(1));
  }
  function changed(quiet) {
    hideSay();
    renderPlan();
    preview();
    const k = tipCheck();
    if (k && !quiet) say([L('tip-' + k)]);
    return k;
  }

  /* ---------- the line under the scene: what's wrong, or how it went ---------- */
  const SAY = { list: null };
  function showSay(text, list, acts = '') {
    $('#saytext').textContent = text;
    $('#sayact').innerHTML = acts;
    $('#sayline').hidden = false;
    SAY.list = list;
  }
  function hideSay() { $('#sayline').hidden = true; SAY.list = null; }
  function line(key, extra = [], acts = '') {
    const list = [L(key), ...extra.map(L)];
    showSay([D.lines[key], ...extra.map(k => D.lines[k])].join(' '), list, acts);
    say(list);
  }
  // after three misses on a job, a Hint button: one way to do it, never the whole answer
  const hintActs = () => (fails[job().id] || 0) >= 3 ? `<button class="btn yel small" id="hintbtn">${I.flame}<span>${esc(D.lines.hint)}</span></button>` : '';
  function bindHint() {
    const b = $('#hintbtn');
    if (b) b.onclick = () => { const j = job(); const it = { key: 'hint-' + j.id, text: j.hint }; showSay(j.hint, [it]); say([it]); };
  }

  /* ---------- the first time on job 1: a pointer at the Capital key, then at the full stop. Never again after. ---------- */
  const TIPKEY = 'gullyPlanTips';
  const tipsSeen = () => { try { return JSON.parse(localStorage.getItem(TIPKEY) || '{}'); } catch (e) { return {}; } };
  let tipShown = null;
  const tipKey = k => k === 'cap' ? $('#captool') : $('#tools .bt[data-id="stop"]');
  function tipClear() { const el = $('#tip'); if (el) el.hidden = true; document.querySelectorAll('.nudge').forEach(n => n.classList.remove('nudge')); }
  function seenTip(k) {
    const t = tipsSeen(); if (!t[k]) { t[k] = 1; try { localStorage.setItem(TIPKEY, JSON.stringify(t)); } catch (e) { /* private mode */ } }
    if (tipShown === k) { tipClear(); tipShown = null; }
  }
  // the key glows, an arrow points at it, and the line at the top says what it's for
  function tipCheck() {
    if (busy || JOB !== 0) { tipClear(); return null; }
    const seen = tipsSeen();
    const hasVerb = toks.some(t => TILE[t.id].kind === 'verb');
    let k = null;
    if (!seen.cap && toks.length >= 2 && !capOf(toks[0])) k = 'cap';
    else if (!seen.stop && hasVerb && toks.length >= 3 && toks[toks.length - 1].id !== 'stop' && (seen.cap || capOf(toks[0]))) k = 'stop';
    tipClear();
    if (!k) { tipShown = null; return null; }
    const key = tipKey(k), el = $('#tip');
    key.classList.add('nudge');
    el.style.left = (key.offsetLeft + key.offsetWidth - 13) + 'px';   // in the gap between the key and the word tiles
    el.style.top = (key.offsetTop + key.offsetHeight / 2 - 17) + 'px';
    el.hidden = false;
    showSay(D.lines['tip-' + k], [L('tip-' + k)]);
    const fresh = tipShown !== k;
    tipShown = k;
    return fresh ? k : null;   // the caller says it, after anything else it is saying
  }

  /* ---------- the topic card: the word in chunks, what it means, and a picture of it ----------
     One explanation a word a visit (Rory, 5 Dec 2026: "Every time you push one of this week's words, you get an explanation
     of what it is. It's a bit too much. If you're doing the thing a couple of times, can we just maybe get one explanation
     of what it is per visit"). A week word's card shows the first time he uses it after opening Plan the heist: from the
     tiles, or as the plan plays. After that its tile just goes in, said aloud as every tile is, and the play doesn't show
     it again. A visit lasts until he leaves the page (back to the home): the list is in memory only, nothing is saved. */
  const CARDED = new Set();
  let cardT = 0;
  function showCard(id, tile, extra = [], quiet = false) {
    if (quiet && CARDED.has(id)) return;   // as the plan plays: only a card he hasn't had this visit
    CARDED.add(id);
    const w = TOPIC[id];
    const el = $('#card');
    el.innerHTML = `<div class="cpic">${PA.card(id)}</div><div class="ctext"><div class="cword">${topicHTML(id, false)}</div><div class="cmean">${esc(w.means)}</div></div><button class="spk" id="cardhear" aria-label="Hear it">${I.speaker}</button>`;
    el.hidden = false;
    el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
    $('#cardhear').onclick = () => say([TW(id), 250, TM(id)]);
    lastTopic = id;
    const list = tile ? [T(tile.text), 300, TW(id), 250, TM(id)] : [TW(id), 250, TM(id)];
    if (!quiet) say(list.concat(extra));
    clearTimeout(cardT);
    cardT = setTimeout(() => { el.hidden = true; }, quiet ? 5000 : 9000);
    if (quiet) return;
    // and look at it in the scene
    const at = tile && tile.at ? LABEL_AT[tile.at] : (tile && tile.e && LABEL_AT[tile.e]) || null;
    if (at && !busy) SC.camGoal = at.x - DW / 2;
  }

  /* ---------- the plan shows in the scene as you write it ---------- */
  const LABEL_AT = {
    island: { x: 4200, y: 190, w: 'island' }, estuary: { x: 3650, y: 236, w: 'estuary' }, desert: { x: 430, y: 214, w: 'desert' },
    abroad: { x: 4930, y: 112, w: null }, county: { x: 1000, y: 200, w: 'county' }, contour: { x: 1300, y: 290, w: 'contour' },
    hills: { x: 1450, y: 92, w: 'landscape' }, habitat: { x: 2905, y: 240, w: 'habitat' },
    atlas: { x: 2205, y: 262, w: 'atlas' }, authority: { x: 3800, y: 270, w: 'authority' }, landscape: { x: 1450, y: 92, w: 'landscape' },
  };
  function preview() {
    const set = new Set(), labels = [];
    toks.forEach(t => {
      const tile = TILE[t.id];
      if (tile.kind === 'open') set.add(tile.fx);
      const tp = topicsIn(tile);
      if (tile.kind === 'place' && LABEL_AT[tile.at]) labels.push({ ...LABEL_AT[tile.at], w: tp[0] || LABEL_AT[tile.at].w });
      if (tile.kind === 'noun' && LABEL_AT[tile.e]) labels.push(LABEL_AT[tile.e]);
    });
    if (!busy) applyFx(set);
    $('#labels').innerHTML = labels.filter(l => l.w).map(l => `<div class="tag" style="left:${l.x}px;top:${l.y}px">${topicHTML(l.w, false)}</div>`).join('');
  }

  /* ================================================================ the scene: Phaser, with Matter for the crashes */
  const Mt = () => Phaser.Physics.Matter.Matter;
  let game = null, sc = null, R = 2;
  const SC = { ents: {}, made: [], pieces: [], timers: [], camX: 2000, camGoal: null, follow: null, water: null, emit: {}, terrain: [], hill: [], head: [], ice: null, dyn: new Set(), snow: null };
  // Go goes big: when the camera starts to follow something, the caption lights the part of his sentence it acts out
  (() => { let f = null; Object.defineProperty(SC, 'follow', { get: () => f, set: v => { f = v; bigFollow(v); }, enumerable: true, configurable: true }); })();
  const PLAY = { speed: 1, ice: false, night: false, fog: false, hot: false, fair: false };
  let RUN = { eroded: false, hillsFlat: false };
  const CAT = { ground: 1, hill: 2, ice: 4, thing: 8, debris: 16 };

  // a hat from the chip shop (brief 6) makes Gully's picture taller; his feet stay on the bin
  const HAT = !!(ST.shop && ST.shop.wear && ST.shop.wear.gully);
  const SIZE = {
    gully: [110, HAT ? 98.4 : 83], gulls: [150, 50], crab: [64, 46], gold: [66, 72], grumblor: [300, 272], authority: [150, 84], ferry: [220, 115],
    van: [190, 114], bin: [64, 75], chips: [38, 42], statue: [74, 139], hat: [48, 28], atlas: [44, 35], turf: [70, 68], chip: [9, 24], debris: [18, 14],
  };
  const META = {
    gully: { actor: true, flies: true, strength: 2, weight: 1, tough: 1, hold: 'below' },
    gulls: { actor: true, flies: true, strength: 3, weight: 2, tough: 1, hold: 'below', plural: true },
    crab: { actor: true, strength: 3, weight: 1, tough: 1, hold: 'above' },
    gold: { actor: true, strength: 4, weight: 3, tough: 3, hold: 'above', climbs: true },   // a goat: headbutts, climbs, swims a bit, won't fly
    grumblor: { actor: true, strength: 12, weight: 15, tough: 30, hold: 'hand', huge: true },
    authority: { actor: true, boat: true, strength: 4, weight: 6, tough: 4, floats: true },
    chips: { weight: 1, tough: 1, floats: true },
    bin: { weight: 2, tough: 2 },
    van: { weight: 6, tough: 6 },
    ferry: { weight: 8, tough: 8, boat: true, floats: true },
    statue: { weight: 5, tough: 5 },
    atlas: { weight: 1, tough: 1, floats: true },
    landscape: { weight: 20, tough: 10 },
    turf: { weight: 3, tough: 2 },
  };
  const HOME = {
    bin: [2270, 330 - 37.5], gully: [2268, 330 - 75 - 40 - (HAT ? 7.8 : 0)], chips: [2332, 330 - 21], crab: [2385, 330 - 23], van: [2530, 330 - 57],
    atlas: [2205, 330 - 17.5], gulls: [2060, 160 - 24], gold: [2172, 160 - 36], statue: [2830, 270 - 69.5], hat: [2830, 270 - 139 - 10],
    grumblor: [3080, GEO.seabed - 136], ferry: [3420, 334], authority: [3800, 347],
  };
  const START_CAM = { town: 1980, sea: 2200, land: 1500 };

  function bootScene() {
    return new Promise(res => {
      R = clamp(Math.min(2, window.devicePixelRatio || 1) * FIT, 1, 2.5);
      game = new Phaser.Game({
        type: Phaser.AUTO, parent: 'fx', transparent: true, banner: false,
        width: Math.round(DW * R), height: Math.round(SH * R),
        scale: { mode: Phaser.Scale.NONE, zoom: 1 / R },
        audio: { noAudio: true },
        input: { keyboard: false, mouse: false, touch: false, gamepad: false },
        physics: { default: 'matter', matter: { gravity: { y: 1 }, enableSleeping: false, runner: { isFixed: true, fps: 60 } } },
        fps: { target: 60, forceSetTimeOut: /[?&]timer\b/.test(location.search) },
        scene: { key: 'plan', create() { sc = this; sc.cameras.main.setOrigin(0, 0).setZoom(R); makeTextures().then(() => { makeEmitters(); res(); }); }, update() { tick(); } },
      });
    });
  }
  function svgTex(key, svg, w, h) {
    return new Promise(res => {
      const img = new Image();
      img.onload = () => {
        if (sc.textures.exists(key)) sc.textures.remove(key);
        // drawn sharp enough for the big stage (Go goes big); each picture is placed at its own size (setDisplaySize)
        const t = sc.textures.createCanvas(key, Math.ceil(w * TEXRES), Math.ceil(h * TEXRES));
        t.context.drawImage(img, 0, 0, Math.ceil(w * TEXRES), Math.ceil(h * TEXRES));
        t.refresh(); res();
      };
      img.onerror = () => res();
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
  }
  async function makeTextures() {
    const g3 = PA.gull();
    const gulls = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 168 56" width="168" height="56"><g transform="translate(0 10)">${g3}</g><g transform="translate(56 0)">${g3}</g><g transform="translate(112 12)">${g3}</g></svg>`;
    const stache = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 16" width="40" height="16"><path d="M20 6C14 0 4 2 2 10C8 8 12 12 20 9C28 12 32 8 38 10C36 2 26 0 20 6Z" fill="#1a1014" stroke="#0b0710" stroke-width="1.5"/></svg>`;
    await Promise.all([
      svgTex('gully', PA.gullyBird(), ...SIZE.gully), svgTex('gulls', gulls, ...SIZE.gulls), svgTex('crab', PA.crab(), ...SIZE.crab), svgTex('gold', PA.goat(), ...SIZE.gold),
      svgTex('grumblor', PA.grumblor(), ...SIZE.grumblor), svgTex('authority', PA.authority(), ...SIZE.authority), svgTex('ferry', PA.ferry(), ...SIZE.ferry),
      svgTex('van', PA.van(), ...SIZE.van), svgTex('bin', PA.bin(), ...SIZE.bin), svgTex('chips', PA.chips(), ...SIZE.chips),
      svgTex('statue', PA.statue(), ...SIZE.statue), svgTex('hat', PA.hat(), ...SIZE.hat), svgTex('atlas', PA.atlas(), ...SIZE.atlas),
      svgTex('turf', PA.turf(), ...SIZE.turf), svgTex('chip', PA.chip(), ...SIZE.chip), svgTex('stache', stache, 40, 16),
    ]);
    const g = sc.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0xffffff, 1).fillCircle(8, 8, 8); g.generateTexture('spark', 16, 16); g.clear();
    for (let i = 0; i < 6; i++) g.fillStyle(0xffffff, .18).fillCircle(24, 24, 24 - i * 3.5);
    g.generateTexture('puff', 48, 48); g.clear();
    g.fillStyle(0x0b0710, 1).fillRect(0, 0, 18, 14); g.fillStyle(0xffffff, 1).fillRect(3, 3, 12, 8); g.generateTexture('debris', 18, 14); g.clear();
    g.fillStyle(0xffffff, 1).fillCircle(6, 6, 6); g.generateTexture('drop', 12, 12);
    g.destroy();
  }
  function makeEmitters() {
    const mk = (key, cfg, d = 50) => sc.add.particles(0, 0, key, Object.assign({ emitting: false }, cfg)).setDepth(d);
    SC.emit = {
      sparks: mk('spark', { speed: { min: 120, max: 460 }, angle: { min: 0, max: 360 }, scale: { start: .7, end: 0 }, lifespan: { min: 250, max: 600 }, gravityY: 500, tint: [0xffd23f, 0xff7a45, 0xfff3a6], blendMode: 'ADD' }),
      puff: mk('puff', { speed: { min: 30, max: 160 }, angle: { min: 190, max: 350 }, scale: { start: .7, end: 2.2 }, alpha: { start: .9, end: 0 }, lifespan: { min: 500, max: 1000 }, tint: [0xcbbad8, 0xe0d6ee] }),
      debris: mk('debris', { speed: { min: 180, max: 520 }, angle: { min: 200, max: 340 }, rotate: { min: 0, max: 360 }, scale: { min: .5, max: 1.2 }, lifespan: { min: 700, max: 1200 }, gravityY: 1100, tint: [0x9aa3b2, 0x8a7a5a, 0xffd23f] }),
      splash: mk('drop', { speed: { min: 120, max: 420 }, angle: { min: 230, max: 310 }, scale: { start: .9, end: .2 }, lifespan: { min: 500, max: 900 }, gravityY: 900, tint: [0x8ad8f0, 0xffffff, 0x3a86a0] }, 46),
      snow: mk('drop', { x: { min: 0, max: DW }, y: -10, speedY: { min: 30, max: 70 }, speedX: { min: -20, max: 20 }, scale: { min: .25, max: .55 }, lifespan: 7000, frequency: 90, tint: 0xffffff }, 47),
      sweat: mk('drop', { speed: { min: 60, max: 160 }, angle: { min: 220, max: 320 }, scale: { start: .5, end: .1 }, lifespan: 600, gravityY: 600, tint: 0x8ad8f0 }),
      crumbs: mk('chip', { speed: { min: 120, max: 380 }, angle: { min: 200, max: 340 }, rotate: { min: 0, max: 360 }, scale: { min: .7, max: 1.1 }, lifespan: { min: 800, max: 1300 }, gravityY: 1000 }, 44),
    };
    SC.emit.snow.setScrollFactor(0);
  }
  const many = n => calm() ? Math.max(2, Math.round(n / 3)) : n;
  const burst = (k, n, x, y) => { if (SC.emit[k]) SC.emit[k].explode(many(n), x, y); };

  // a comic one-word hit (Russo One, the game's rule: logo and one-word hits only)
  function hit(x, y, text, fill = 0xffd23f, size = 40) {
    if (!sc) return;
    const c = sc.add.container(x, y).setDepth(60);
    const g = sc.add.graphics();
    const R0 = size * 1.5, pts = [];
    for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2 - Math.PI / 2, r = (i % 2 ? R0 * .6 : R0) * (1 + ((i * 7919) % 11 - 5) / 50); pts.push(new Phaser.Geom.Point(Math.cos(a) * r * 1.25, Math.sin(a) * r)); }
    g.fillStyle(fill, 1).fillPoints(pts, true); g.lineStyle(5, 0x0b0710, 1).strokePoints(pts, true, true);
    const t = sc.add.text(0, 2, text, { fontFamily: '"Russo One", Lexend, sans-serif', fontSize: size + 'px', color: '#1d1526', resolution: TEXRES }).setOrigin(.5);
    c.add([g, t]);
    const done = () => { if (c.active) c.destroy(); };
    setTimeout(done, 1700);
    if (calm()) { sc.tweens.add({ targets: c, alpha: 0, delay: 700, duration: 250, onComplete: done }); return; }
    c.setScale(.2).setAngle(-12);
    sc.tweens.add({ targets: c, scale: 1, angle: 0, duration: 200, ease: 'Back.Out' });
    sc.tweens.add({ targets: c, scale: 1.15, alpha: 0, delay: 720, duration: 260, ease: 'Quad.In', onComplete: done });
  }
  function shake(px = 8, ms = 300) {
    if (calm()) return;
    const el = $('#scene');
    const k = [], steps = Math.max(4, Math.round(ms / 35));
    for (let i = 0; i <= steps; i++) { const f = 1 - i / steps, a = i === steps ? 0 : px * f; k.push({ transform: `translate(${((i * 37) % 7 - 3) / 3 * a}px, ${((i * 53) % 5 - 2) / 2 * a}px)` }); }
    if (el.animate) el.animate(k, { duration: ms });
  }

  /* ---------- the ground ---------- */
  const lerpPath = (P, x) => { for (let n = 0; n < P.length - 1; n++) { const [x0, y0] = P[n], [x1, y1] = P[n + 1]; if (x >= x0 && x <= x1) return y0 + (y1 - y0) * (x - x0) / (x1 - x0); } return null; };
  const cliffX = () => RUN.eroded ? 2800 : GEO.cliffX;
  function surfY(x, route = 'over') {
    if (x < 1050) return GEO.ground;
    if (x <= 1880) return (route === 'contour' || RUN.hillsFlat) ? GEO.ground : lerpPath(GEO.hill, x);
    if (x < 2660) return GEO.ground;
    if (!RUN.eroded) { if (x < 2720) return 330 - (x - 2660); if (x <= 2900) return GEO.headTop; }
    else { if (x < 2720) return 330 - (x - 2660) * .5; if (x <= 2800) return 300; }
    if (x > 4050 && x < 4350) { const y = lerpPath(GEO.island, x); if (y != null && y < GEO.sea) return y; }
    if (x < GEO.seaEnd) return PLAY.ice ? GEO.sea - 8 : GEO.sea;
    return GEO.shore2;
  }
  const isWater = x => x > cliffX() && x < GEO.seaEnd && !(x > 4070 && x < 4330) && !PLAY.ice;
  function zoneAt(x, y) {
    if (x < 1000) return 'desert';
    if (x < 1050) return 'county';
    if (x <= 1880) return 'hills';
    if (x < 2660) return 'town';
    if (x <= cliffX()) return 'headland';
    if (x > 4050 && x < 4350 && (y == null || y < 345)) return 'island';
    if (x >= GEO.seaEnd) return 'abroad';
    return 'sea';
  }
  function targetPt(at, item) {
    const hh = item ? item.h / 2 : 0;
    return ({
      van: { x: 2556, y: 262 }, statue: { x: 2830, y: 121 }, roof: { x: 2190, y: 160 - hh }, harbour: { x: 3620, y: GEO.sea },
      island: { x: 4200, y: 302 - hh }, estuary: { x: 3650, y: 334 }, desert: { x: 430, y: 330 - hh }, abroad: { x: 4930, y: GEO.shore2 - hh },
      county: { x: 960, y: 330 - hh }, contour: { x: 1030, y: 330 - hh }, hills: { x: 1450, y: 142 - hh }, habitat: { x: 2905, y: 297 - hh },
    })[at] || null;
  }
  function addTerrain() {
    const st = (x, y, w, h, cat = CAT.ground, a = 0) => {
      const b = sc.matter.add.rectangle(x, y, w, h, { isStatic: true, angle: a, friction: .9, collisionFilter: { category: cat } });
      SC.terrain.push(b); return b;
    };
    st(1330, 370, 2660, 80);                                              // desert, fields and town
    SC.hill = [];
    for (let n = 0; n < GEO.hill.length - 1; n++) {                       // the hills, segment by segment
      const [x0, y0] = GEO.hill[n], [x1, y1] = GEO.hill[n + 1], a = Math.atan2(y1 - y0, x1 - x0), len = Math.hypot(x1 - x0, y1 - y0);
      SC.hill.push(st((x0 + x1) / 2 - Math.sin(a) * -9, (y0 + y1) / 2 + Math.cos(a) * 9, len + 6, 18, CAT.hill, a));
    }
    SC.head = [st(2690, 300 + 9, 86, 18, CAT.ground, -Math.PI / 4), st(2810, 345, 180, 150)];
    st((GEO.cliffX + GEO.seaEnd) / 2, GEO.seabed + 20, GEO.seaEnd - GEO.cliffX, 40);   // the seabed
    st(4200, 357, 260, 110); st(4090, 316 + 9, 50, 18, CAT.ground, -.6); st(4310, 316 + 9, 50, 18, CAT.ground, .6); // the island
    st((GEO.seaEnd + GEO.W) / 2, 370, GEO.W - GEO.seaEnd, 100);           // another country
  }
  function setIce(on) {
    PLAY.ice = on;
    const svgIce = $('#world svg #ice');
    if (svgIce) svgIce.style.display = on ? '' : 'none';
    if (on && !SC.ice && sc) SC.ice = sc.matter.add.rectangle((GEO.cliffX + GEO.seaEnd) / 2, GEO.sea, GEO.seaEnd - GEO.cliffX, 16, { isStatic: true, friction: .05, collisionFilter: { category: CAT.ice } });
    if (!on && SC.ice) { sc.matter.world.remove(SC.ice); SC.ice = null; }
    if (SC.water) SC.water.setVisible(!on);
    if (SC.emit.snow) { if (on && !calm()) SC.emit.snow.start(); else SC.emit.snow.stop(); }
  }
  function setEroded(on) {
    RUN.eroded = on;
    const w = $('#world svg #cliffWhole'), e = $('#world svg #cliffEroded');
    if (w) w.style.display = on ? 'none' : ''; if (e) e.style.display = on ? '' : 'none';
    if (on) {
      SC.head.forEach(b => sc.matter.world.remove(b));
      SC.head = [sc.matter.add.rectangle(2690, 318, 70, 16, { isStatic: true, angle: -.46 }), sc.matter.add.rectangle(2740, 360, 120, 120, { isStatic: true })];
    }
  }
  function setFlat(on) {
    RUN.hillsFlat = on;
    const u = $('#world svg #hillsUp'), f = $('#world svg #hillsFlat');
    if (u) u.style.display = on ? 'none' : ''; if (f) f.style.display = on ? '' : 'none';
    if (on) { SC.hill.forEach(b => sc.matter.world.remove(b)); SC.hill = []; }
  }
  function applyFx(set) {
    PLAY.night = set.has('night'); PLAY.fog = set.has('fog'); PLAY.hot = set.has('hot'); PLAY.fair = set.has('fair');
    const tint = $('#tint');
    tint.className = [PLAY.night && 'night', PLAY.fog && 'fog', PLAY.hot && 'hot'].filter(Boolean).join(' ');
    const b = $('#world svg #bunting'); if (b) b.style.display = PLAY.fair ? '' : 'none';
    $('#sky').classList.toggle('night', PLAY.night);
    if (set.has('ice') !== PLAY.ice) setIce(set.has('ice'));
  }

  /* ---------- the things in the world ---------- */
  function ent(id, key, x, y, extra = {}) {
    const [w, h] = SIZE[key];
    const img = sc.add.image(x, y, key).setDisplaySize(w, h).setDepth(extra.depth || 20);
    const body = sc.matter.add.rectangle(x, y, w * .86, h * .86, { isStatic: true, isSensor: true, label: id, friction: .7, frictionAir: .01, restitution: .2, chamfer: { radius: Math.min(w, h) * .14 }, collisionFilter: { category: CAT.thing, mask: CAT.ground | CAT.hill | CAT.ice | CAT.thing } });
    body.plugin = { floats: !!(META[id] || {}).floats };
    const e = Object.assign({ id, key, img, body, w, h, x, y, a: 0, dyn: false, held: [], decor: [], gone: false }, META[id] || {}, extra);
    SC.ents[id] = e; SC.made.push(img); return e;
  }
  function place(e, x, y, a = e.a) {
    e.x = x; e.y = y; e.a = a;
    e.img.setPosition(x, y).setRotation(a);
    if (e.body && !e.dyn) { Mt().Body.setPosition(e.body, { x, y }); Mt().Body.setAngle(e.body, a); }
    e.decor.forEach(d => d.img.setPosition(x + d.dx * (e.img.flipX ? -1 : 1), y + d.dy).setRotation(a));
    holdUpdate(e);
  }
  function holdPt(e, item, n = 0) {
    if (e.boat) return { x: e.x - 50 + n * 46, y: e.y - e.h * .3 - item.h * .5 };
    if (e.hold === 'below') return { x: e.x + 8, y: e.y + e.h * .4 + item.h * .45 };
    if (e.hold === 'hand') return { x: e.x + (e.img.flipX ? -110 : 110), y: e.y - 50 };
    return { x: e.x + n * 34 - (e.held.length - 1) * 17, y: e.y - e.h * .5 - item.h * .5 + 4 };
  }
  function holdUpdate(e) { e.held.forEach((it, n) => { const p = holdPt(e, it, n); place(it, p.x, p.y, it.a); }); }
  function grab(e, item) { if (!e.held.includes(item)) e.held.push(item); still(item); item.img.setDepth(e.img.depth + 1); holdUpdate(e); }
  function drop(e, item) { e.held = e.held.filter(x => x !== item); }
  function still(e) {
    if (!e.body || !e.dyn) return;
    e.dyn = false; SC.dyn.delete(e.body);
    Mt().Body.setStatic(e.body, true); e.body.isSensor = true;
  }
  function loose(e, vx = 0, vy = 0, av = 0) {
    if (!e.body) return;
    e.dyn = true; SC.dyn.add(e.body);
    e.body.isSensor = false;
    Mt().Body.setStatic(e.body, false);
    Mt().Body.setPosition(e.body, { x: e.x, y: e.y }); Mt().Body.setAngle(e.body, e.a);
    Mt().Body.setVelocity(e.body, { x: vx, y: vy }); Mt().Body.setAngularVelocity(e.body, av);
  }
  function piece(key, x, y, vx, vy, floats = true) { // a loose bit (a chip, a chunk of statue)
    const [w, h] = SIZE[key];
    const img = sc.add.image(x, y, key).setDisplaySize(w, h).setDepth(25);
    const body = sc.matter.add.rectangle(x, y, w, h, { friction: .6, restitution: .3, collisionFilter: { category: CAT.debris, mask: CAT.ground | CAT.hill | CAT.ice | CAT.thing } });
    body.plugin = { floats };
    Mt().Body.setVelocity(body, { x: vx, y: vy }); Mt().Body.setAngularVelocity(body, (Math.random() - .5) * .4);
    const e = { id: 'piece', key, img, body, w, h, x, y, a: 0, dyn: true, held: [], decor: [] };
    SC.dyn.add(body); SC.pieces.push(e); SC.made.push(img);
    return e;
  }

  function resetWorld() {
    if (!sc) return;
    sc.tweens.killAll();
    SC.timers.forEach(clearInterval); SC.timers = [];
    SC.made.forEach(o => o.destroy()); SC.made = [];
    Object.values(SC.ents).forEach(e => e.body && sc.matter.world.remove(e.body));
    (SC.pieces || []).forEach(p => sc.matter.world.remove(p.body));
    SC.terrain.forEach(b => sc.matter.world.remove(b)); SC.terrain = []; SC.hill = []; SC.head = [];
    if (SC.ice) { sc.matter.world.remove(SC.ice); SC.ice = null; }
    SC.ents = {}; SC.pieces = []; SC.dyn.clear(); SC.follow = null;
    Object.values(SC.emit).forEach(em => em.killAll && em.killAll());
    RUN = { eroded: false, hillsFlat: false };
    setEroded(false); setFlat(false);
    $('#moon') && $('#moon').classList.remove('bonk');
    addTerrain();
    ent('bin', 'bin', ...HOME.bin, { depth: 21 });
    ent('van', 'van', ...HOME.van, { depth: 19 });
    ent('statue', 'statue', ...HOME.statue, { depth: 18 });
    ent('hat', 'hat', ...HOME.hat, { depth: 19 });
    ent('chips', 'chips', ...HOME.chips, { depth: 24 });
    ent('atlas', 'atlas', ...HOME.atlas, { depth: 23 });
    ent('ferry', 'ferry', ...HOME.ferry, { depth: 16 });
    ent('authority', 'authority', ...HOME.authority, { depth: 16 });
    ent('grumblor', 'grumblor', ...HOME.grumblor, { depth: 14 });
    ent('gulls', 'gulls', ...HOME.gulls, { depth: 22 });
    ent('gold', 'gold', ...HOME.gold, { depth: 22 });
    ent('crab', 'crab', ...HOME.crab, { depth: 26 });
    ent('gully', 'gully', ...HOME.gully, { depth: 27 });
    // the statue and the van are solid: things bounce off them
    ['statue', 'van', 'bin'].forEach(id => { SC.ents[id].body.isSensor = false; });
    // the sea's front, drawn over the boats and anything sinking
    const w = sc.add.graphics().setDepth(45);
    w.fillStyle(0x1f5f7a, .55).fillRect(GEO.cliffX, GEO.sea, GEO.seaEnd - GEO.cliffX, SH - GEO.sea);
    w.lineStyle(4, 0x8ad8f0, .9).beginPath();
    for (let x = GEO.cliffX; x < GEO.seaEnd; x += 40) { w.moveTo(x, GEO.sea + 4); w.lineTo(x + 20, GEO.sea - 2); w.lineTo(x + 40, GEO.sea + 4); }
    w.strokePath();
    SC.water = w; SC.made.push(w);
    setIce(false);
    if (!calm()) { // the boats bob, Grumblor breathes
      sc.tweens.add({ targets: SC.ents.grumblor.img, scaleY: SC.ents.grumblor.img.scaleY * 1.015, duration: 1200, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    }
  }

  // every frame: loose things follow their bodies, the sea slows them (and floats the floaty ones), the camera moves
  function tick() {
    if (!sc) return;
    const B = Mt().Body;
    const all = [...Object.values(SC.ents), ...(SC.pieces || [])];
    all.forEach(e => {
      if (!e.dyn || !e.body) return;
      const p = e.body.position;
      e.x = p.x; e.y = p.y; e.a = e.body.angle;
      e.img.setPosition(p.x, p.y).setRotation(e.body.angle);
      e.decor && e.decor.forEach(d => d.img.setPosition(p.x + d.dx, p.y + d.dy).setRotation(e.body.angle));
      if (isWater(p.x) && p.y > GEO.sea - 6) {
        if (!e.body.plugin.wet) { e.body.plugin.wet = true; burst('splash', 14, p.x, GEO.sea); if (e.w > 50) sfx('whoosh', { rate: .5, vol: .7 }); }
        const v = e.body.velocity;
        B.setVelocity(e.body, { x: v.x * .9, y: v.y * .86 + (e.body.plugin.floats ? -Math.min(1.4, (p.y - GEO.sea + 8) * .09) : 0) });
        B.setAngularVelocity(e.body, e.body.angularVelocity * .9);
      }
      if (p.y > SH + 200 || p.x < -200 || p.x > GEO.W + 200) still(e);
    });
    let goal = SC.camGoal;
    if (SC.follow) goal = SC.follow.x - DW * .5;
    if (goal != null && !BIG.on) {   // (big, bigTick moves the camera)
      goal = clamp(goal, 0, GEO.W - DW);
      SC.camX += (goal - SC.camX) * (calm() ? 1 : .07);
      if (Math.abs(goal - SC.camX) < .5) SC.camX = goal;
    }
    bigTick();
    // the canvas, made at the big stage's size, covers only the crop that shows (Go goes big)
    sc.cameras.main.scrollX = SC.camX + (BIG.hi ? BIG.ox : 0);
    const tf = `translate3d(${-SC.camX}px,0,0)`;
    if (!SC.wrap) SC.wrap = [$('#worldwrap'), $('#labelwrap')];
    SC.wrap[0].style.transform = tf; SC.wrap[1].style.transform = tf;
  }

  /* ================================================================ playing the plan */
  const tw = cfg => new Promise(res => {
    if (!sc) return res();
    const done = () => { if (cfg.onComplete) cfg.onComplete(); res(); };
    sc.tweens.add(Object.assign({}, cfg, { duration: Math.max(16, (cfg.duration || 300) / PLAY.speed / TESTX), delay: (cfg.delay || 0) / PLAY.speed / TESTX, onComplete: done }));
  });
  function path(e, dur, fn, ease = 'Sine.InOut') {
    const o = { t: 0 };
    return tw({ targets: o, t: 1, duration: dur, ease, onUpdate: () => { const p = fn(o.t); place(e, p.x, p.y, p.a == null ? e.a : p.a); } }).then(() => { const p = fn(1); place(e, p.x, p.y, p.a == null ? e.a : p.a); });
  }
  const face = (e, tx) => { if (e.img && !e.boat && e.id !== 'van') e.img.setFlipX(tx < e.x - 4); };
  function standY(e, x, route) {
    const s = surfY(x, route);
    if (isWater(x)) { if (e.huge || e.id === 'crab') return GEO.seabed - e.h / 2; if (e.boat) return e.y; if (!e.flies) return GEO.sea - e.h * .3; }   // Gold swims
    return s - e.h / 2;
  }
  function flyTo(e, x, y, dur) {
    face(e, x);
    const x0 = e.x, y0 = e.y, top = Math.min(y0, y) - 60 - Math.abs(x - x0) * .08;
    return path(e, dur || 400 + Math.abs(x - x0) * .7 + Math.abs(y - y0), t => ({ x: x0 + (x - x0) * t, y: (1 - t) * (1 - t) * y0 + 2 * t * (1 - t) * top + t * t * y, a: calm() ? 0 : Math.sin(t * 30) * .06 }));
  }
  function walkTo(e, x, dur, route) {
    face(e, x);
    const x0 = e.x;
    if (e.huge && !calm()) SC.timers.push(e._stomp = setInterval(() => { sfx('stomp', { vol: .5 }); shake(3, 120); }, 520 / PLAY.speed));
    return path(e, dur || 300 + Math.abs(x - x0) * (e.huge ? 1.5 : 1.8), t => {
      const xx = x0 + (x - x0) * t;
      return { x: xx, y: standY(e, xx, route) - (calm() ? 0 : Math.abs(Math.sin(t * Math.abs(x - x0) / 14)) * (e.huge ? 3 : 4)), a: 0 };
    }, 'Linear').then(() => clearInterval(e._stomp));
  }
  // go somewhere the way this one goes: flying, walking (the crab under the sea, Grumblor wading), or by boat
  function travel(e, x, y) {
    if (e.flies) return flyTo(e, x, y != null ? y : surfY(x) - e.h / 2 - 10);
    if (e.boat) return sailPath(e, x);
    return walkTo(e, x);
  }
  function sailPath(e, x) {
    const x0 = e.x;
    x = clamp(x, GEO.cliffX + e.w / 2 + 6, GEO.seaEnd - e.w / 2 - 6);
    return path(e, 500 + Math.abs(x - x0) * 1.4, t => ({ x: x0 + (x - x0) * t, y: e.y, a: calm() ? 0 : Math.sin(t * 20) * .03 }));
  }
  const near = (e, item) => Math.abs(e.x - item.x) < (e.huge ? 220 : 26) && Math.abs(e.y - item.y) < (e.huge ? 260 : 120);
  async function reach(e, item, n = 0) {
    if (near(e, item)) return;
    if (e.flies) return flyTo(e, item.x + n * 30, item.y - e.h * .4 - item.h * .5);
    if (e.boat) return sailPath(e, item.x);
    const side = item.x > e.x ? -1 : 1;
    return walkTo(e, item.x + side * ((e.huge ? 150 : e.w * .5 + item.w * .4) + n * 20));
  }
  const team = doers => doers.reduce((s, d) => s + (d.strength || 0), 0);
  const lead = doers => doers.slice().sort((a, b) => (b.strength || 0) - (a.strength || 0))[0];

  let RS = null;   // the result of this run
  const note = k => { if (RS && !RS.notes.includes(k)) RS.notes.push(k); };
  const setAt = (e, where) => { if (RS && e) RS.at[e.id] = where; bigArrive(e); };

  async function strain(doers, item) {
    sfx('stomp', { rate: 1.4, vol: .5 });
    for (let i = 0; i < 3; i++) {
      doers.forEach(d => burst('sweat', 4, d.x, d.y - d.h * .4));
      if (item && item.img) await path(item, 160, t => ({ x: item.x, y: item.y - Math.sin(t * Math.PI) * 5, a: Math.sin(t * Math.PI * 2) * .05 }));
      else await wait(160);
    }
    note('lift');
  }
  async function spin(e) { const a0 = e.a; await path(e, 600, t => ({ x: e.x, y: e.y, a: a0 + t * Math.PI * 2 })); place(e, e.x, e.y, a0); }

  const RANGE = [0, 300, 620, 950, 1500, 2400];   // how far each doing word throws: drops, tosses, throws, hurls, launches, and beyond
  function howPower(c) { return c.how.reduce((s, h) => s + (h.power || 0), 0) + (PLAY.fast ? 1 : 0); }

  async function doThrow(doers, item, c) {
    const L1 = lead(doers);
    let str = team(doers);
    if (c.how.some(h => h.id === 'h-catapult')) str = Math.max(str, 9);
    if (doers.includes(item)) { await spin(item); return; }
    if (item.id === 'landscape') {
      if (str < 12) { await reach(L1, { x: 1600, y: 260, w: 10, h: 10 }); await strain(doers, null); return; }
      await walkTo(L1, 1760);
      item = ent('turf', 'turf', 1700, 250); burst('debris', 12, 1700, 260); sfx('crumble');
    }
    if (item.id === 'bin' && !doers.includes(SC.ents.gully)) flyTo(SC.ents.gully, 2190, 120);
    await Promise.all(doers.map((d, n) => reach(d, item, n)));
    if ((item.weight || 1) > str) { await strain(doers, item); return; }
    grab(L1, item);
    const p = clamp((c.verb.power || 0) + howPower(c), 0, 5);
    if (c.from && c.from.at === 'roof') { await (L1.flies ? flyTo(L1, 2190, 160 - L1.h * .5 - item.h - 6) : L1.huge ? walkTo(L1, 2330) : path(L1, 700, t => ({ x: L1.x + (2190 - L1.x) * t, y: L1.y + (160 - L1.h / 2 - L1.y) * t, a: 0 }))); }
    const dest = c.to || c.route;
    if (dest && dest.at === 'moon') return moonShot(L1, item, p);
    let tp = dest ? targetPt(dest.at, item) : null;
    if (!tp) { const x = c.from ? L1.x + 60 : L1.x + (L1.x < 1900 ? -1 : 1) * Math.max(160, RANGE[p] * .7); tp = { x, y: surfY(x) - item.h / 2 }; }
    if (p === 0) return dropAt(L1, item, tp, dest);
    const range = RANGE[p] * (str >= 3 * (item.weight || 1) ? 1.35 : 1);
    const o = holdPt(L1, item);
    const dx = tp.x - o.x, dist = Math.abs(dx), dir = Math.sign(dx) || 1;
    let lx = tp.x, ly = tp.y, at = dest ? dest.at : null;
    if (dest && range < dist - 40) { lx = o.x + dir * range; ly = surfY(lx) - item.h / 2; at = null; note(p >= 4 ? (L1.huge ? 'short-big' : 'short-max') : 'short'); }
    else if (dest && p >= 4 && dist < 700) return orbit(L1, item);
    drop(L1, item);
    face(L1, lx);
    if (!calm()) await path(L1, 140, t => ({ x: L1.x - dir * 8 * Math.sin(t * Math.PI), y: L1.y, a: 0 }));
    sfx('whoosh', { rate: 1.2 - p * .08 });
    SC.follow = item;
    const x0 = item.x, y0 = item.y, apex = Math.min(y0, ly) - Math.max(60, dist * (p >= 4 ? .45 : .3)), a0 = item.a;
    const dur = 380 + dist * (p >= 3 ? .45 : .6);
    if (!calm()) { const tr = setInterval(() => { if (p >= 3) burst('sparks', 2, item.x, item.y); }, 50); setTimeout(() => clearInterval(tr), dur / PLAY.speed); }
    await path(item, dur, t => ({ x: x0 + (lx - x0) * t, y: (1 - t) * (1 - t) * y0 + 2 * t * (1 - t) * apex + t * t * ly, a: a0 + dir * t * (p >= 3 ? 10 : 4) }), 'Linear');
    SC.follow = null;
    await impact(item, lx, ly, at, p, dir);
  }
  async function dropAt(L1, item, tp, dest) {
    const at = dest ? dest.at : null;
    if (L1.flies) {
      await flyTo(L1, tp.x - 8, tp.y - 70 - L1.h * .4 - item.h * .5);
    } else {
      // walkers walk over, if they can get there; the crab can't reach high
      if (!isWater(tp.x) || L1.huge || L1.id === 'crab') await walkTo(L1, tp.x + (L1.x < tp.x ? -1 : 1) * (L1.huge ? 120 : 30));
      const hp = holdPt(L1, item);
      if (hp.y > tp.y + 30 && at) { drop(L1, item); await path(item, 300, t => ({ x: hp.x, y: hp.y + (surfY(hp.x) - item.h / 2 - hp.y) * t * t })); sfx('hit', { vol: .5 }); note('not-there'); setAt(item, zoneAt(item.x, item.y)); return; }
    }
    drop(L1, item);
    const x0 = item.x, y0 = item.y;
    await path(item, 420, t => ({ x: x0 + (tp.x - x0) * t, y: y0 + (tp.y - y0) * t * t, a: item.a }), 'Linear');
    await impact(item, tp.x, tp.y, at, 0, 1);
  }
  async function orbit(L1, item) {
    drop(L1, item);
    sfx('whoosh', { rate: .7 }); sfx('strike');
    const x0 = item.x, y0 = item.y;
    await path(item, 700, t => ({ x: x0 + 260 * t, y: y0 - (y0 + 120) * t, a: item.a + t * 12 }), 'Quad.In');
    item.img.setVisible(false);
    burst('sparks', 10, Math.min(x0 + 260, SC.camX + DW - 40), 20);
    hit(vx(300), 90, 'WHOOSH!', 0x8ff7ff, 34);
    setAt(item, 'sky'); note('far');
    await wait(500);
  }
  async function moonShot(L1, item, p) {
    drop(L1, item);
    const mx = SC.camX + 930, my = 78;
    const x0 = item.x, y0 = item.y;
    sfx('whoosh', { rate: .8 });
    if (p >= 4) {
      SC.follow = null;
      await path(item, 900, t => ({ x: x0 + (mx - x0) * t, y: y0 + (my - y0) * t - Math.sin(t * Math.PI) * 60, a: item.a + t * 9 }), 'Sine.In');
      sfx('hit'); burst('sparks', 16, mx, my); hit(mx - 120, 120, 'BONK!', 0xffd23f, 36);
      const m = $('#moon'); if (m) { m.classList.remove('bonk'); void m.getBoundingClientRect(); m.classList.add('bonk'); }
      await path(item, 300, t => ({ x: mx - 26, y: my + 10, a: .4 }));
      item.img.setScale(item.img.scaleX * .7);
      setAt(item, 'moon'); note('moon');
      await wait(700);
    } else {
      await path(item, 700, t => ({ x: x0 + 20 * t, y: y0 - 220 * Math.sin(t * Math.PI / 2), a: item.a + t * 5 }), 'Quad.Out');
      await path(item, 600, t => ({ x: x0 + 20 - 14 * t, y: y0 - 220 + (L1.y - L1.h * .5 - (y0 - 220)) * t * t, a: item.a + t * 3 }), 'Linear');
      sfx('hit'); hit(L1.x, L1.y - L1.h, 'BONK!', 0xffd23f, 30);
      if (!calm()) await path(L1, 220, t => ({ x: L1.x, y: L1.y, a: Math.sin(t * Math.PI * 4) * .2 }));
      loose(item, 2, -4, .1);
      note('short');
    }
  }

  // where a thrown thing lands, and what happens to what it lands on
  async function impact(item, x, y, at, p, dir) {
    const hard = p >= 3;
    if (at === 'van') return intoVan(item, p, dir);
    if (at === 'statue') return hitStatue(item, p, dir);
    if (at === 'estuary') {
      burst('splash', 8, x, y); sfx('whoosh', { rate: .6, vol: .6 });
      await path(item, 600, t => ({ x: x + 20 * t, y: y - 6 * t, a: 0 }));
      item.img.setScale(item.img.scaleX * .75);
      setAt(item, 'estuary'); return;
    }
    if (at === 'habitat') {
      sfx('squawk1'); sfx('squawk3', { delay: .15 });
      hit(x + 60, y - 40, 'SQUAWK!', 0xfff3a6, 26);
      loose(item, dir * .5, -1, 0);
      setAt(item, 'habitat'); return;
    }
    if (isWater(x)) {
      sfx('whoosh', { rate: .45 }); burst('splash', 22, x, GEO.sea); hit(x, GEO.sea - 70, 'SPLOSH!', 0x8ad8f0, 32);
      if (hard && item.id === 'chips') spill(item, x, GEO.sea - 10, dir);
      loose(item, dir * 1.5, 2, dir * .05);
      setAt(item, 'sea');
      if (!item.floats) { note('sank'); }
      return;
    }
    const z = zoneAt(x, y);
    sfx(hard ? 'boom' : 'hit', { vol: hard ? .9 : .6 });
    burst('puff', hard ? 10 : 4, x, y + item.h / 2);
    if (hard) { hit(x, y - 60, 'CRASH!', 0xff4f3a, 34); shake(10, 360); burst('debris', 8, x, y); }
    else hit(x, y - 50, 'THUD!', 0xffd23f, 26);
    if (hard && item.id === 'chips') { spill(item, x, y, dir); if (z === 'island' || z === 'abroad') note('bits'); }
    loose(item, dir * (hard ? 3 : 1), hard ? -5 : -2, dir * .06);
    setAt(item, z);
  }
  function spill(item, x, y, dir, n = 8) {
    for (let i = 0; i < n; i++) piece('chip', x + (Math.random() - .5) * 20, y - 10, dir * (1 + Math.random() * 4) + (Math.random() - .5) * 4, -4 - Math.random() * 6);
    burst('crumbs', 10, x, y);
  }
  async function intoVan(item, p, dir) {
    const van = SC.ents.van;
    if ((item.weight || 1) >= 5) { // too big for the hatch: the van is now shorter
      sfx('boom'); hit(2530, 200, 'CRUNCH!', 0xff4f3a, 34); shake(14, 450); burst('debris', 14, 2530, 250);
      van.img.setDisplaySize(van.w, van.h * .6); place(van, van.x, 330 - van.h * .3);
      loose(item, dir * 2, -3, .05); setAt(item, 'town'); note('spill'); return;
    }
    if (p >= 3) { // too hard: it bounces off and spills
      sfx('boom'); hit(2556, 210, 'BANG!', 0xff4f3a, 32); shake(10, 360);
      if (!calm()) path(van, 400, t => ({ x: van.x, y: van.y, a: Math.sin(t * Math.PI * 3) * .08 * (1 - t) }));
      if (item.id === 'chips') spill(item, 2556, 250, -dir, 12);
      loose(item, -dir * 3, -6, .2); setAt(item, 'town'); note('spill'); return;
    }
    sfx('place'); sfx('chip1', { delay: .1 });
    const x0 = item.x, y0 = item.y;
    await path(item, 260, t => ({ x: x0 + (2556 - x0) * t, y: y0 + (266 - y0) * t, a: item.a * (1 - t) }));
    item.img.setVisible(false); item.gone = true;
    burst('sparks', 8, 2556, 260); hit(2556, 200, 'PLONK!', 0x41e08a, 30);
    if (!calm()) path(van, 260, t => ({ x: van.x, y: van.y + Math.sin(t * Math.PI) * 4, a: 0 }));
    setAt(item, 'van');
  }
  async function hitStatue(item, p, dir) {
    const st = SC.ents.statue, hat = SC.ents.hat;
    if (p >= 2 || (item.weight || 1) >= 2) {
      sfx('hit'); sfx('strike', { delay: .05 }); hit(2830, 90, 'BONK!', 0xffd23f, 34); burst('sparks', 12, 2830, 121);
      loose(hat, dir * 5, -9, dir * .3); RS.hatOff = true;
      if (p >= 4 || (item.weight || 1) >= 5) { await wait(150); sfx('crumble'); loose(st, dir * 3, -2, dir * .06); shake(12, 450); }
      loose(item, -dir * 2, -3, .1); setAt(item, 'headland'); return;
    }
    sfx('hit', { rate: 1.6, vol: .5 }); hit(2830, 90, 'TINK!', 0xb8bcc4, 26);
    if (!calm()) path(hat, 400, t => ({ x: hat.x, y: hat.y, a: Math.sin(t * Math.PI * 4) * .15 * (1 - t) }));
    loose(item, -dir * 2, -2, .1); setAt(item, 'headland'); note('hat-stays');
  }

  async function doSmash(doers, item, c) {
    const L1 = lead(doers);
    const target = item.id === 'landscape' ? { x: 1700, y: 270, w: 20, h: 20, id: 'landscape' } : item;
    if (doers.includes(item)) { await spin(item); return; }
    await Promise.all(doers.map((d, n) => reach(d, target, n)));
    const p = clamp((c.verb.power || 0) + howPower(c), 0, 5);
    const force = team(doers) * (p >= 4 ? 1.3 : 1);
    if (L1.huge) sfx('roar', { vol: .8 });
    if (L1.id === 'gold') hit(L1.x, L1.y - 60, 'BAA!', 0xfff3b8, 26);
    if (!calm()) await path(L1, 200, t => ({ x: L1.x + (target.x > L1.x ? 1 : -1) * 18 * Math.sin(t * Math.PI), y: L1.y, a: 0 }));
    const dir = target.x >= L1.x ? 1 : -1;
    const tough = META[item.id] ? META[item.id].tough : 2;
    if (item.id === 'statue' && force >= 2 && force < tough) { // a knock: the statue stands, the hat doesn't
      sfx('hit'); hit(2830, 90, 'BONK!', 0xffd23f, 30); loose(SC.ents.hat, dir * 4, -7, dir * .3); RS.hatOff = true; return;
    }
    if (force < tough) {
      sfx('hit', { rate: 1.5, vol: .5 }); hit(target.x, target.y - 40, 'TINK!', 0xb8bcc4, 26);
      if (!calm()) await path(L1, 300, t => ({ x: L1.x - dir * 30 * Math.sin(t * Math.PI / 2), y: L1.y, a: 0 }));
      note('weak'); return;
    }
    sfx('boom'); sfx('crumble', { delay: .1 }); shake(16, 600); hit(target.x, target.y - 60, 'SMASH!', 0xff4f3a, 38);
    burst('debris', 22, target.x, target.y); burst('puff', 12, target.x, target.y);
    if (item.id === 'landscape') {
      setFlat(true); RS.hillsFlat = true;
      for (let i = 0; i < 6; i++) piece('turf', 1150 + i * 120, 200, (Math.random() - .5) * 8, -8 - Math.random() * 6, false);
      return;
    }
    if (item.id === 'statue') { loose(SC.ents.hat, dir * 6, -10, dir * .4); RS.hatOff = true; }
    if (item.id === 'chips' || item.id === 'van') spill(item, item.x, item.y, dir, 12);
    if (item.id === 'authority') { RS.authorityGone = true; await path(item, 900, t => ({ x: item.x + 600 * t, y: item.y, a: Math.sin(t * 30) * .2 })); item.img.setVisible(false); return; }
    if (item.actor) { // flattened, then fine
      item.img.setDisplaySize(item.w * 1.3, item.h * .35); await wait(700); item.img.setDisplaySize(item.w, item.h); return;
    }
    // in bits
    for (let i = 0; i < 5; i++) piece('debris', item.x + (Math.random() - .5) * item.w * .6, item.y, (Math.random() - .5) * 10, -6 - Math.random() * 6, false);
    item.img.setAlpha(.35); item.broken = true;
    if (c.to) { const tp = targetPt(c.to.at, item); if (tp) { item.img.setAlpha(1); await path(item, 700, t => ({ x: item.x + (tp.x - item.x) * t, y: (1 - t) * item.y + t * tp.y - Math.sin(t * Math.PI) * 120, a: item.a + t * 6 })); await impact(item, tp.x, tp.y, c.to.at, p, dir); } }
  }

  // carry or fly a thing somewhere (or just go there)
  async function doCarry(doers, items, c, mode) {
    let carriers = doers;
    if (mode === 'fly') {
      const nf = doers.filter(d => !d.flies);
      carriers = doers.filter(d => d.flies);
      for (const d of nf) { // a hopeful jump
        sfx('stomp'); await path(d, 500, t => ({ x: d.x, y: d.y - Math.sin(t * Math.PI) * (d.huge ? 40 : 24), a: 0 }));
        note(d.id === 'grumblor' ? 'cant-fly' : d.id === 'crab' ? 'crab-fly' : d.id === 'gold' ? 'goat-fly' : d.boat ? 'boat-fly' : 'thing-do');
      }
      if (!carriers.length) return;
    }
    if (carriers.some(d => d.boat)) return doSail(carriers, items, c);
    const L1 = lead(carriers);
    const dest = c.to || c.route;
    if (!items.length) { // just going
      if (!dest) { note('nowhere'); return; }
      const tp = targetPt(dest.at, L1) || { x: L1.x + 200 };
      await Promise.all(carriers.map((d, n) => travel(d, tp.x + n * 40, d.flies ? tp.y - 40 : null)));
      return;
    }
    for (const item of items) {
      if (carriers.includes(item)) continue;
      await Promise.all(carriers.map((d, n) => reach(d, item, n)));
      const str = team(carriers);
      if ((item.weight || 1) > str) { await strain(carriers, item); continue; }
      grab(L1, item);
      if (!dest) { await travel(L1, L1.x + 160); drop(L1, item); loose(item, 0, 0, 0); note('nowhere'); continue; }
      if (dest.at === 'moon') { // up they go, for a bit
        await flyTo(L1, L1.x + 40, 40); await wait(200); await flyTo(L1, L1.x, surfY(L1.x) - L1.h - 30); drop(L1, item); loose(item, 0, 1, 0); note('short'); continue;
      }
      const tp = targetPt(dest.at, item);
      if (L1.id === 'gulls' && item.id === 'chips') { note('eaten'); RS.eaten = true; }
      SC.follow = L1;
      if (L1.flies) await Promise.all(carriers.map((d, n) => n === 0 ? flyTo(d, tp.x - 8, tp.y - d.h * .4 - item.h * .5 - 30) : flyTo(d, tp.x + 40 * n, tp.y - d.h - 40)));
      else {
        const route = (c.route && c.route.at === 'contour') || dest.at === 'contour' ? 'contour' : 'over';
        if (!RUN.hillsFlat && route === 'over' && L1.x > 1880 && tp.x < 1880 && !L1.huge && !L1.climbs) { // small legs, big hills (a goat doesn't mind)
          await walkTo(L1, 1660, null, 'over'); await strain([L1], item); drop(L1, item); loose(item, 3, -2, .1); note('flip'); SC.follow = null; continue;
        }
        if (L1.id === 'crab' && isWater((L1.x + tp.x) / 2)) { note('soggy'); RS.soggy = true; }
        await walkTo(L1, tp.x + (tp.x > L1.x ? -1 : 1) * (L1.huge ? 120 : 10), null, route);
      }
      SC.follow = null;
      drop(L1, item);
      if (dest.at === 'van') { await intoVan(item, 1, 1); continue; }
      if (dest.at === 'statue') { await hitStatue(item, 1, 1); continue; }
      await path(item, 300, t => ({ x: item.x + (tp.x - item.x) * t, y: item.y + (tp.y - item.y) * t, a: 0 }));
      sfx('place');
      if (isWater(tp.x)) { loose(item, 0, 1, 0); setAt(item, dest.at === 'estuary' ? 'estuary' : 'sea'); if (!item.floats) note('sank'); }
      else { loose(item, 0, -1, 0); setAt(item, zoneAt(tp.x, tp.y)); }
    }
  }

  async function doDrive(doers, items, c) {
    const boatItem = items.find(i => i.boat);
    if (boatItem || doers.every(d => d.boat)) return doSail(doers, items, c);   // a boat that "drives" sails
    const van = SC.ents.van;
    if (van.broken) { note('lift'); return; }
    const cargo = items.filter(i => i !== van && !doers.includes(i));
    const drivers = doers.filter(d => !d.huge && !d.boat);
    const pusher = doers.find(d => d.huge);
    // load up: drivers hop on the roof, cargo goes in the hatch
    for (const d of drivers) { await travel(d, van.x, van.y - van.h * .5 - d.h * .5); grab(van, d); }
    for (const it of cargo) {
      if ((it.weight || 1) > 4) continue;
      const L1 = drivers[0] || pusher; if (!L1) break;
      await reach(L1, it); await path(it, 300, t => ({ x: it.x + (2556 - it.x) * t, y: it.y + (262 - it.y) * t - Math.sin(t * Math.PI) * 40, a: 0 }));
      it.img.setVisible(false); it.gone = true; setAt(it, 'van'); it.inVan = true;
    }
    if (pusher) await walkTo(pusher, van.x + 170);
    const dest = c.to || c.route;
    if (!dest) { await driveTo(van, van.x - 300, 'over', c); note('nowhere'); return; }
    const route = (c.route && c.route.at === 'contour') || dest.at === 'contour' ? 'contour' : 'over';
    let tx = ({ desert: 430, county: 960, contour: 1030, hills: 1030, habitat: 2860, statue: 2760, van: van.x, roof: 2240 })[dest.at];
    if (tx == null) { const tp = targetPt(dest.at, van); tx = tp ? tp.x : van.x + 400; }
    if (dest.at === 'van') { setAt(van, 'town'); return; }
    if (dest.at === 'moon') tx = GEO.cliffX + 300;
    await driveTo(van, tx, route, c, pusher);
    // whatever rode in the hatch gets out where the van stopped (or goes down with it)
    for (const it of cargo.filter(x => x.inVan)) {
      it.inVan = false;
      if (van.sunk) { setAt(it, 'sea'); continue; }
      const x0 = van.x + 30, y0 = van.y - 10, x1 = van.x + (tx < 2600 ? -90 : 110), y1 = surfY(x1) - it.h / 2;
      it.img.setVisible(true); it.gone = false; place(it, x0, y0, 0);
      await path(it, 450, t => ({ x: x0 + (x1 - x0) * t, y: (1 - t) * (1 - t) * y0 + 2 * t * (1 - t) * (Math.min(y0, y1) - 70) + t * t * y1, a: 0 }), 'Linear');
      sfx('place');
      setAt(it, RS.at.van === 'island' || RS.at.van === 'abroad' ? RS.at.van : zoneAt(x1, y1));
    }
    if (dest.at === 'statue' && !van.sunk) { sfx('boom'); hit(2830, 120, 'BONK!', 0xffd23f, 34); loose(SC.ents.hat, 5, -9, .3); RS.hatOff = true; loose(SC.ents.statue, 2, -2, .05); }
  }
  // the van goes along the ground: the hills, the cliff edge and the sea all have a say
  async function driveTo(van, tx, route, c, pusher) {
    const gentle = c.how.some(h => h.id === 'h-gently'), fast = c.how.some(h => h.id === 'h-fast') || PLAY.fast;
    const vY = x => surfY(x, route) - van.h / 2 + 4;
    const slope = x => { const a = surfY(x - 30, route), b = surfY(x + 30, route); return Math.atan2(b - a, 60); };
    sfx('whoosh', { rate: .6 });
    SC.follow = van;
    const go = async (x1, speed = 1) => {
      const x0 = van.x;
      const dur = Math.abs(x1 - x0) * (gentle ? 3.2 : fast ? .9 : 1.6) / speed;
      const pp = pusher ? walkTo(pusher, x1 + (x1 < x0 ? 170 : -170), dur) : null;
      await path(van, dur, t => { const x = x0 + (x1 - x0) * t; return { x, y: vY(x), a: slope(x) }; }, 'Linear');
      if (pp) await pp;
    };
    const left = tx < van.x;
    if (left && van.x > 1880 && tx < 1880 && route === 'over' && !RUN.hillsFlat && !gentle) {
      await go(1890);
      if (fast) { // up the slope and off the top: airborne
        await go(1640, 1.6);
        sfx('whoosh', { rate: .5 }); hit(1600, 160, 'WHEEE!', 0x8ff7ff, 30);
        const x0 = van.x, y0 = van.y, x1 = Math.min(980, tx + 200), y1 = vY(x1);
        await path(van, 1400, t => ({ x: x0 + (x1 - x0) * t, y: (1 - t) * (1 - t) * y0 + 2 * t * (1 - t) * 20 + t * t * y1, a: -t * Math.PI * 2 }), 'Linear');
        sfx('boom'); shake(16, 500); hit(x1, y1 - 70, 'CRASH!', 0xff4f3a, 36); burst('debris', 18, x1, y1); spill(van, x1, y1 - 20, -1, 10);
        loose(van, -2, -4, -.05); setAt(van, zoneAt(x1)); note('bits');
        SC.follow = null; return;
      }
      await go(1600);   // too steep: it tips over and rolls back down
      sfx('crumble'); hit(1600, 150, 'NOPE!', 0xff4f3a, 30);
      van.held.slice().forEach(d => { drop(van, d); flyTo(d, d.x + 60, d.y - 80); });
      loose(van, 3, -6, .12); spill(van, van.x, van.y - 30, 1, 10);
      setAt(van, 'hills'); note('flip'); await wait(1800); SC.follow = null; return;
    }
    if (!left && tx > cliffX()) { // to the sea: over the edge
      await go(cliffX() - 20);
      if (PLAY.ice) {
        const x0 = van.x, y0 = van.y, x1 = cliffX() + 160, y1 = vY(x1);
        await path(van, 600, t => ({ x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t * t - Math.sin(t * Math.PI) * 30, a: 0 }), 'Linear');
        sfx('hit'); hit(x1, y1 - 60, 'SKID!', 0x8ff7ff, 30);
        if (tx > 4050 && tx < 4350) { await go(4040); await go(tx); setAt(van, 'island'); }
        else if (tx >= GEO.seaEnd) { await go(GEO.seaEnd - 30); await go(tx); setAt(van, 'abroad'); }
        else { await go(tx); setAt(van, tx >= 3500 && tx <= 3800 ? 'estuary' : 'sea'); }
        van.held.forEach(d => setAt(d, RS.at.van));
        SC.follow = null; return;
      }
      sfx('whoosh', { rate: .5 }); hit(cliffX() + 40, 200, 'UH OH', 0xffd23f, 26);
      loose(van, 4, -3, .04); van.sunk = true;
      van.held.slice().forEach(d => { drop(van, d); if (d.flies) flyTo(d, d.x - 40, 200); });
      setAt(van, 'sea'); note('sank'); await wait(1800); SC.follow = null; return;
    }
    await go(tx);
    setAt(van, zoneAt(van.x, van.y));
    SC.follow = null;
  }

  async function doSail(doers, items, c) {
    let boat = items.find(i => i.boat) || doers.find(d => d.boat) || SC.ents.ferry;
    const cargo = items.filter(i => i !== boat && !doers.includes(i));
    const crew = doers.filter(d => d !== boat);
    if (PLAY.ice) { sfx('crumble', { rate: 1.5 }); hit(boat.x, boat.y - 80, 'CREAK!', 0x8ff7ff, 28); if (!calm()) await path(boat, 500, t => ({ x: boat.x + Math.sin(t * 40) * 3, y: boat.y, a: 0 })); note('stuck-ice'); return; }
    if (boat.broken) { note('sank'); return; }
    // come alongside the cliff; crew and cargo hop on deck
    if (boat.x > GEO.cliffX + 160) await sailPath(boat, GEO.cliffX + boat.w / 2 + 20);
    for (const it of cargo) {
      const helper = crew.find(d => !d.huge) || crew[0];
      if (helper && !helper.huge) { await reach(helper, it); }
      if ((it.weight || 1) > 9) continue;
      const n = boat.held.length, p = holdPt(boat, it, n);
      const x0 = it.x, y0 = it.y;
      await path(it, 500, t => ({ x: x0 + (p.x - x0) * t, y: (1 - t) * (1 - t) * y0 + 2 * t * (1 - t) * (Math.min(y0, p.y) - 90) + t * t * p.y, a: 0 }), 'Linear');
      grab(boat, it); sfx('place');
    }
    const riders = crew.filter(d => !d.huge);
    for (const d of riders) { const n = boat.held.length, p = holdPt(boat, d, n); await (d.flies ? flyTo(d, p.x, p.y) : path(d, 500, t => ({ x: d.x + (p.x - d.x) * t, y: d.y + (p.y - d.y) * t - Math.sin(t * Math.PI) * 80, a: 0 }))); grab(boat, d); }
    if (c.how.some(h => h.id === 'h-disguise')) {
      boat.held.concat(riders).forEach(d => { if (d.actor && !d.decor.length) { const img = sc.add.image(d.x, d.y, 'stache').setDisplaySize(30, 12).setDepth(d.img.depth + 1); SC.made.push(img); d.decor.push({ img, dx: d.w * .28, dy: -d.h * .12 }); } });
      sfx('cackle', { vol: .6 });
    }
    const wader = crew.find(d => d.huge);
    const dest = c.to || c.route;
    SC.follow = boat;
    if (!dest) { await sailPath(boat, boat.x + 380); note('nowhere'); SC.follow = null; return; }
    if (!['island', 'abroad', 'harbour', 'estuary'].includes(dest.at)) { // a boat on land? no
      await sailPath(boat, GEO.cliffX + boat.w / 2 + 2); sfx('hit'); hit(GEO.cliffX + 40, 280, 'CLONK!', 0xffd23f, 30); shake(8, 300);
      note('stuck-sand'); SC.follow = null; return;
    }
    const tx = ({ island: 3960, abroad: 4640, harbour: 3700, estuary: 3650 })[dest.at];
    const cover = PLAY.night || PLAY.fog || RS.authorityGone || boat.id === 'authority' || doers.some(d => d.id === 'authority') || c.how.some(h => h.id === 'h-disguise');
    const watch = job().patrol && !cover;
    const leg = async x => Promise.all([sailPath(boat, x), wader ? walkTo(wader, x - 160) : null]);
    if (watch && tx > 3500) {
      await leg(3480);
      const au = SC.ents.authority;
      sfx('strike', { rate: .7 }); hit(au.x, au.y - 70, 'OI!', 0x5aa0ff, 30);
      SC.follow = au;
      await sailPath(au, boat.x + boat.w / 2 + au.w / 2 + 10);
      const blink = setInterval(() => au.img.setTint(au.img.tintTopLeft === 0x9fc4ff ? 0xffffff : 0x9fc4ff), 180);
      await wait(1400); clearInterval(blink); au.img.clearTint();
      boat.held.forEach(it => setAt(it, 'sea'));
      note('caught'); SC.follow = null; return;
    }
    if (dest.at === 'estuary') {
      await leg(3560);
      const x0 = boat.x, y0 = boat.y;
      await path(boat, 1200, t => ({ x: x0 + 90 * t, y: y0 - 34 * t, a: 0 }));
      boat.img.setScale(boat.img.scaleX * .7, boat.img.scaleY * .7);
      boat.held.forEach(it => { it.img.setScale(it.img.scaleX * .7, it.img.scaleY * .7); setAt(it, 'estuary'); });
      setAt(boat, 'estuary'); SC.follow = null; return;
    }
    await leg(tx);
    setAt(boat, 'sea');
    if (dest.at === 'island' || dest.at === 'abroad') { // everything hops ashore
      const tp = targetPt(dest.at, boat.held[0] || boat);
      const off = boat.held.slice();
      for (let n = 0; n < off.length; n++) {
        const it = off[n]; drop(boat, it);
        const x1 = tp.x - 40 + n * 44, y1 = surfY(x1) - it.h / 2, x0 = it.x, y0 = it.y;
        await path(it, 450, t => ({ x: x0 + (x1 - x0) * t, y: (1 - t) * (1 - t) * y0 + 2 * t * (1 - t) * (Math.min(y0, y1) - 80) + t * t * y1, a: 0 }), 'Linear');
        sfx('place'); setAt(it, dest.at);
      }
    } else boat.held.forEach(it => setAt(it, 'sea'));
    SC.follow = null;
  }

  async function doPush(doers, items, c) {
    const dest = c.to || c.route;
    for (const item of items) {
      if (doers.includes(item)) continue;
      const str = team(doers);
      await Promise.all(doers.map((d, n) => reach(d, item, n)));
      if ((item.weight || 1) > str * 2) { await strain(doers, item); continue; }
      if (item.id === 'van') { await driveTo(item, dest ? (({ desert: 430, county: 960, contour: 1030, hills: 1030 })[dest.at] || (targetPt(dest.at, item) || {}).x || item.x - 300) : item.x - 300, (c.route && c.route.at === 'contour') || (dest && dest.at === 'contour') ? 'contour' : 'over', { how: [{ id: 'h-gently' }] }, doers[0]); if (!dest) note('nowhere'); continue; }
      const tx = dest ? (targetPt(dest.at, item) || { x: item.x + 200 }).x : item.x + 200;
      const x0 = item.x;
      const pp = doers.map(d => walkTo(d, tx + (tx > x0 ? -1 : 1) * (d.w * .5 + item.w * .5)));
      await Promise.all([path(item, Math.abs(tx - x0) * 1.8 + 200, t => { const x = x0 + (tx - x0) * t; return { x, y: surfY(x) - item.h / 2, a: 0 }; }, 'Linear'), ...pp]);
      if (isWater(tx)) { loose(item, 1, 1, 0); setAt(item, 'sea'); if (!item.floats) note('sank'); }
      else setAt(item, zoneAt(tx));
      if (!dest) note('nowhere');
    }
  }

  async function erode() {
    SC.camGoal = 2860 - DW / 2;
    await wait(700);
    for (let i = 0; i < 3; i++) { burst('splash', 20, 2910, GEO.sea); sfx('whoosh', { rate: .5 }); shake(6, 250); await wait(450); }
    sfx('crumble'); sfx('boom', { delay: .1 }); shake(14, 700); hit(2830, 210, 'CRUMBLE!', 0xb8a07a, 32);
    burst('debris', 24, 2850, 280); burst('puff', 14, 2850, 300);
    setEroded(true);
    loose(SC.ents.statue, 3, -2, .05); loose(SC.ents.hat, 4, -6, .2); RS.hatOff = true;
    await wait(1600);
  }

  async function runClause(c) {
    const doers = c.subj.map(id => SC.ents[id]).filter(Boolean);
    const items = c.obj.map(id => id === 'landscape' ? { id: 'landscape', ...META.landscape, x: 1500, y: 250, w: 40, h: 40, img: null } : SC.ents[id]).filter(Boolean);
    const actors = doers.filter(d => d.actor);
    if (!actors.length) { // things can't do jobs
      for (const d of doers) if (!calm()) await path(d, 500, t => ({ x: d.x, y: d.y, a: Math.sin(t * Math.PI * 4) * .12 }));
      note('thing-do'); return;
    }
    const tps = [c.to, c.from, c.route, ...c.how].filter(Boolean).flatMap(topicsIn)
      .concat(c.obj.concat(c.subj).flatMap(id => { const t = D.tiles.find(x => x.e === id); return t ? topicsIn(t) : []; }));
    if (tps.length) showCard(tps[0], null, [], true);
    if (actors.some(a => a.huge)) sfx('roar', { vol: .6 });
    if (actors.some(a => a.flies)) sfx('squawk2', { vol: .7 });
    const act = c.verb.act;
    if (act === 'throw') { for (const it of items) await doThrow(actors, it, c); }
    else if (act === 'smash') { for (const it of items) await doSmash(actors, it, c); }
    else if (act === 'carry') await doCarry(actors, items, c, 'carry');
    else if (act === 'fly') await doCarry(actors, items, c, 'fly');
    else if (act === 'drive') await doDrive(actors, items, c);
    else if (act === 'sail') await doSail(actors, items, c);
    else if (act === 'push') await doPush(actors, items, c);
    await wait(300);
  }

  const GOALS = {
    'chips-in-van': r => r.at.chips === 'van',
    'hat-off': r => r.hatOff,
    'chips-on-island': r => r.at.chips === 'island',
    'chips-abroad': r => r.at.chips === 'abroad',
    'van-in-desert': r => r.at.van === 'desert',
  };
  const HINTS = ['thing-do', 'cant-fly', 'crab-fly', 'goat-fly', 'boat-fly', 'caught', 'stuck-ice', 'stuck-sand', 'flip', 'sank', 'spill', 'far', 'short-big', 'short-max', 'short', 'lift', 'weak', 'hat-stays', 'not-there', 'nowhere'];

  /* ================================================================ Go */
  function readList(list) {
    const f = forms(list), out = [];
    list.forEach((t, i) => {
      const tile = TILE[t.id];
      if (t.id === 'comma') out.push(200);
      else if (t.id === 'stop') out.push(250);
      else out.push(Object.assign(T(f[i] || tile.text), { tok: i }));
      if (tile.kind === 'open') out.push(160);
    });
    return out;
  }
  function readBack() {
    // the plan row's tiles, and the big stage's caption (Go goes big): both light as Gully reads
    const els = [...document.querySelectorAll('#plan .tok'), ...document.querySelectorAll('#cap .tok')];
    const n = toks.length;
    const list = readList(toks);
    return say(list, (k, it) => { els.forEach(e => e.classList.remove('reading')); if (it.tok != null) [els[it.tok], els[n + it.tok]].forEach(e => e && e.classList.add('reading')); })
      .then(ok => { els.forEach(e => e.classList.remove('reading')); return ok; });
  }

  async function go() {
    if (busy || !toks.length) return;
    const j = job();
    const r = parse(toks);
    if (!r.ok) {
      sfx('wrong');
      renderPlan(r.at);
      fails[j.id] = (fails[j.id] || 0) + 1;
      line(r.key, [], hintActs()); bindHint();
      ST.logAnswer('plan-fix', `${j.id}: ${sentenceText(toks)} [${r.key}]`, 0, 1);
      return;
    }
    busy = true; hideSay(); $('#card').hidden = true; $('#tip').hidden = true;
    seenTip('cap'); seenTip('stop');
    renderPlan(); setBank(false);
    tries[j.id] = (tries[j.id] || 0) + 1;
    sfx('right');
    // a fresh scene, set the way the opener says; then the plan is read out; then it plays, as written
    resetWorld();
    const plan = r.plan;
    const set = new Set(plan.openers.map(o => o.fx));
    applyFx(set);
    PLAY.fast = set.has('fast'); PLAY.speed = 1;
    RS = { at: { chips: 'town', van: 'town', bin: 'town', atlas: 'town', statue: 'headland', ferry: 'sea', authority: 'sea' }, notes: [], hatOff: false, authorityGone: false, hillsFlat: false, eaten: false, soggy: false };
    SC.follow = null; SC.camGoal = START_CAM[j.scene] || 2000;
    SC.camX = SC.camGoal;
    // Go goes big: the scene grows, starting on whoever does the first part (or the bin, where the crew are)
    const first = SC.ents[(plan.clauses[0].subj || [])[0]] || SC.ents.bin;
    enterBig(first ? first.x : SC.camX + 300);
    await readBack();
    PLAY.speed = PLAY.fast ? 1.6 : 1;
    const otp = plan.openers.flatMap(topicsIn);
    if (otp.length) showCard(otp[0], null, [], true);
    if (BIG.on && plan.openAt.length) capLight(plan.openAt);   // "at midnight," lights as the night falls
    await wait(200);
    if (PLAY.fast) { sfx('whoosh'); hit(vx(200), 120, 'SUDDENLY!', 0xffd23f, 30); await wait(500); }
    if (set.has('erosion')) await erode();
    const cl = plan.clauses.slice();
    for (let n = 1; n < cl.length; n++) if (cl[n].join === 'j-because') { const [b] = cl.splice(n, 1); cl.splice(n - 1, 0, b); }
    const timeout = wait(45000).then(() => 'late'); // held while the leave card is up
    try {
      for (let n = 0; n < cl.length; n++) {
        if (n && cl[n].join === 'j-but' && !calm()) { sfx('cackle', { vol: .5 }); }
        bigClause(cl[n]);
        await camReady();
        const res = await Promise.race([runClause(cl[n]), timeout]);
        if (res === 'late') break;
      }
    } catch (err) { console.error(err); }
    await wait(900);
    PLAY.speed = 1;
    const okGoal = GOALS[j.goal](RS);
    ST.logAnswer('plan', `${j.id}: ${sentenceText(toks)}`, okGoal ? 1 : 0, tries[j.id]);
    let lineKeys;
    if (okGoal) {
      const extra = RS.notes.includes('bits') ? 'bits' : RS.notes.includes('moon') ? 'moon' : RS.notes.includes('eaten') ? 'eaten' : RS.notes.includes('soggy') ? 'soggy' : null;
      lineKeys = ['win' + (1 + Math.floor(Math.random() * 5)), ...(extra ? [extra] : [])];
      sfx('win');
      burstConfetti();
      if (!won[j.id]) { won[j.id] = sentenceText(toks); addChips(5); }
      runPlans[j.id] = sentenceText(toks);
      fails[j.id] = 0;
      renderPips();
    } else {
      let hint = HINTS.find(h => RS.notes.includes(h));
      if (!hint) {
        const thing = j.goal.startsWith('chips') ? 'chips' : j.goal.startsWith('van') ? 'van' : null;
        const touched = r.plan.clauses.some(c => c.obj.includes(thing) || c.subj.includes(thing));
        hint = thing && !touched ? (thing === 'van' ? 'wrong-van' : 'wrong-thing') : 'not-there';
      }
      if (hint === 'nowhere' && j.goal === 'van-in-desert' && RS.at.van === 'county') hint = 'not-there';
      lineKeys = [hint];
      fails[j.id] = (fails[j.id] || 0) + 1;
      sfx('lose', { vol: .6 });
    }
    // the result plays big, then the stage shrinks back and the result card shows, as before (Go goes big)
    if (BIG.on) {
      BIG.cur = null; capLight([]);
      if (okGoal) { document.querySelectorAll('#cap .tok').forEach(e => e.classList.add('done')); hit(viewMid(), 150, 'DONE!', 0xffd23f, 56); }
      await wait(okGoal ? 1500 : 700);
      await exitBig();
    }
    const last = JOB === D.jobs.length - 1;
    const acts = okGoal
      ? `<button class="btn small" id="replay">${window.ART.I.again}<span>${esc(D.lines.replay)}</span></button><button class="btn yel small" id="next">${ICON.go}<span>${esc(last ? D.lines.finish : D.lines.next)}</span></button>`
      : hintActs();
    showSay(lineKeys.map(k => D.lines[k]).join(' '), lineKeys.map(L), acts);
    bindHint();
    say(lineKeys.map(L));
    busy = false; setBank(true); renderPlan();
    NAV.round(false); // the job's end card
    const nx = $('#next'); if (nx) nx.onclick = () => { hush(); if (last) finale(); else loadJob(JOB + 1); };
    const rp = $('#replay'); if (rp) rp.onclick = () => go();
  }
  function setBank(on) { document.body.classList.toggle('playing', !on); }
  function burstConfetti() {
    if (!sc) return;
    const x = viewMid(), d = BIG.on ? 300 / BIG.zoom : 300;   // the middle of what shows, big or not
    burst('sparks', 30, x, 120); burst('sparks', 20, x - d, 160); burst('sparks', 20, x + d, 160);
  }
  function addChips(n) {
    ST.earn(n); // his pocket and his all-time total (the rank)
    let k = 0;
    const step = () => { k++; $('#chipN').textContent = S.chips - n + k; sfx(['chip1', 'chip2', 'chip3'][k % 3]); const p = $('#chipPill'); p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump'); if (k < n) setTimeout(step, 120); };
    step();
  }

  /* ================================================================ the jobs */
  function renderPips() {
    $('#pips').innerHTML = D.jobs.map((j, i) => `<button class="pip ${won[j.id] ? 'done' : ''} ${i === JOB ? 'now' : ''}" data-j="${i}" aria-label="Job ${i + 1}"></button>`).join('');
    $('#pips').onclick = e => { const b = e.target.closest('.pip'); if (b && !busy) loadJob(+b.dataset.j); };
  }
  async function loadJob(i) {
    JOB = i; toks = []; caret = 0;
    NAV.round(false); // a new job: no round until his first tile
    const j = job();
    $('#finale').hidden = true;
    $('#jobno').textContent = `Job ${i + 1} of ${D.jobs.length}`;
    $('#jobtitle').innerHTML = esc(j.title);
    renderPips(); renderBank(); renderPlan(); hideSay(); $('#card').hidden = true; $('#tip').hidden = true; $('#labels').innerHTML = '';
    resetWorld(); applyFx(new Set());
    SC.follow = null; SC.camGoal = START_CAM[j.scene]; SC.camX = SC.camGoal;
    // a look at where the job is, then back
    const look = { 'chips-in-van': null, 'hat-off': null, 'chips-on-island': 4200, 'chips-abroad': 4930, 'van-in-desert': 430 }[j.goal];
    say([{ key: 'job-' + j.id, text: j.title }, 300, L('intro')]);
    if (look != null) {
      busy = true;
      await wait(500); SC.camGoal = look - DW / 2; await wait(calm() ? 1400 : 2400);
      SC.camGoal = START_CAM[j.scene]; await wait(calm() ? 300 : 1400);
      busy = false; renderPlan();
    }
  }
  // the end of the heist: his five plans, the chips, and Play again
  function finale() {
    NAV.round(false);
    const el = $('#finale');
    const done = D.jobs.filter(j => won[j.id]).length;
    const key = done === D.jobs.length ? 'all-done' : 'some-done';
    const rows = D.jobs.map((j, i) => (runPlans[j.id] || won[j.id]) ? `<div class="fl"><span class="fn">${i + 1}</span><span class="ft">${esc(runPlans[j.id] || won[j.id])}</span></div>` : '').join('');
    el.innerHTML = `<div class="fin panel"><h2>${esc(D.lines[key])}</h2>${rows}
      <div class="fchips">${I.chip}<b>+${done * 5}</b><span>chips</span></div>
      <div class="row"><button class="btn yel big" id="restart">${I.again}<span>${esc(D.lines['play-again'])}</span></button><a class="btn big" href="./"><span>Home</span></a>${window.POWERS ? POWERS.endHTML('big') : ''}</div></div>`;
    el.hidden = false;
    sfx('rankup'); burstConfetti();
    say([L(key)]);
    $('#restart').onclick = () => { el.hidden = true; Object.keys(runPlans).forEach(k => delete runPlans[k]); loadJob(0); };
    if (window.POWERS) POWERS.wireEnd(el); // Load out, with how many are ready: home and straight on to it (brief 24, 24-5 A)
  }

  /* ================================================================ start */
  async function start() {
    await weekPlan();
    paidJobs();
    // the Grown-ups' corner settings from stage 1: extra spacing, and calm (less motion)
    document.body.classList.toggle('wide', !!S.wide);
    document.body.classList.toggle('calm', S.motion === 'calm');
    buildPage();
    fit();
    addEventListener('resize', onResize);
    if (document.fonts && document.fonts.load) { try { await Promise.all([document.fonts.load('600 24px Lexend'), document.fonts.load('40px "Russo One"')]); } catch (e) { /* fine */ } }
    await bootScene();
    loadJob(0);
    setInterval(() => { // keep the chip count honest if another tab changed it
      if (!busy) $('#chipN').textContent = S.chips;
    }, 5000);
  }
  window.PLAN = { start, parse, forms, sentenceText, get toks() { return toks; }, set toks(v) { toks = v; caret = v.length; changed(); }, loadJob, go, get RS() { return RS; }, get busy() { return busy; },
    get SC() { return SC; }, get BIG() { return BIG; } }; // the last two for tests (tools/plan_pan_audit.cjs)
})();
