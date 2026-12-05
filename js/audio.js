/* Gully's Chip Heist: sound.
   - Effects and the recorded voice both play through Web Audio, which keeps them in time and lets each have its own volume.
   - The voice is real recordings shipped with the game (audio/voice/<id>/). Sound effects duck while a word plays.
   - "Voice speed" stretches the recording without changing its pitch (WSOLA), so a slower word is not a deeper word.
   - Brainrot Lab's names have a voice of their own, nicola (brainrot/voice/nicola/): each half recorded, played back to back.
   - Words nobody recorded (school spellings) use the iPad's own voice, choosing Fiona (Scottish) if installed. */
(function () {
  const S = () => window.STORE.S;
  let ctx = null, master, fxBus, voiceBus, musicBus, unlocked = false;
  const sfx = {};
  const SFX = ['tap', 'tile', 'place', 'back', 'blip', 'whoosh', 'right', 'wrong', 'strike', 'hit', 'boom', 'crumble', 'roar', 'stomp', 'combo',
    'chip1', 'chip2', 'chip3', 'rankup', 'win', 'lose', 'squawk1', 'squawk2', 'squawk3', 'cackle', 'hiss', 'drip', 'wipe', 'caught',
    // Rampage's moves (brief 23, 23-41 A): each on the hit itself
    'load', 'inhale', 'blast', 'ignite', 'swish', 'thwack', 'leap', 'drop', 'slam'];
  let voices = [], voiceKeys = new Set(), voiceId = '';
  const clipCache = new Map();   // key -> Promise<AudioBuffer> (as recorded)
  const fastCache = new Map();   // key|speed -> AudioBuffer (stretched)
  let current = null;            // the voice clip playing now
  let ttsVoice = null;
  const hasTTS = 'speechSynthesis' in window;

  /* ---------- start-up ---------- */
  function makeCtx() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* older Safari */ }
    ctx = new AC();
    master = ctx.createGain(); master.connect(ctx.destination);
    fxBus = ctx.createGain(); fxBus.connect(master);
    voiceBus = ctx.createGain(); voiceBus.connect(master);
    musicBus = ctx.createGain(); musicBus.connect(master);
    applyVolumes();
    SFX.forEach(n => { sfx[n] = fetch(`audio/sfx/${n}.wav`).then(r => r.arrayBuffer()).then(b => decode(b)).catch(() => null); });
  }
  const decode = buf => new Promise((res, rej) => ctx.decodeAudioData(buf, res, rej));

  // iPad Safari only lets sound start from a tap: the first tap anywhere wakes it up
  function unlock() {
    makeCtx();
    if (!ctx) return;
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    if (!unlocked) {
      const b = ctx.createBuffer(1, 1, 22050), s = ctx.createBufferSource();
      s.buffer = b; s.connect(ctx.destination); s.start(0);
      unlocked = true;
    }
  }
  ['pointerdown', 'touchend', 'keydown'].forEach(ev => window.addEventListener(ev, unlock, { capture: true, passive: true }));
  document.addEventListener('visibilitychange', () => { if (!document.hidden && ctx && ctx.state !== 'running') ctx.resume().catch(() => {}); });

  async function loadVoices() {
    try { voices = await (await fetch('audio/voice/voices.json')).json(); } catch (e) { voices = []; }
    await useVoice(S().voice);
  }
  async function useVoice(id) {
    const v = voices.find(x => x.id === id) || voices[0];
    voiceId = v ? v.id : '';
    voiceKeys = new Set();
    clipCache.clear(); fastCache.clear();
    if (!voiceId) return;
    try { (await (await fetch(`audio/voice/${voiceId}/index.json`)).json()).keys.forEach(k => voiceKeys.add(k)); } catch (e) { /* none */ }
  }

  function applyVolumes() {
    if (!ctx) return;
    fxBus.gain.value = S().fxVol;
    voiceBus.gain.value = S().vVol * 1.0;
    musicBus.gain.value = S().mVol == null ? .35 : S().mVol;
  }

  /* ---------- effects ---------- */
  async function play(name, { rate = 1, vol = 1, delay = 0 } = {}) {
    if (!ctx || !sfx[name]) return;
    const buf = await sfx[name];
    if (!buf) return;
    const s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = buf; s.playbackRate.value = rate; g.gain.value = vol;
    s.connect(g); g.connect(fxBus);
    s.start(ctx.currentTime + delay);
  }
  const squawk = () => play(['squawk1', 'squawk2', 'squawk3'][Math.random() * 3 | 0], { rate: .92 + Math.random() * .16 });
  const chip = () => play(['chip1', 'chip2', 'chip3'][Math.random() * 3 | 0], { rate: .95 + Math.random() * .1 });

  function duck(on) {
    if (!ctx) return;
    const t = ctx.currentTime, g = fxBus.gain;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(on ? S().fxVol * .3 : S().fxVol, t + (on ? .06 : .35));
  }

  /* ---------- voice ---------- */
  const slug = t => window.GCH_W.slug(t);
  // a week's own recordings (weeks/<id>/voice/<voice>/) sit beside the main ones: key -> folder.
  // `fixed` names a voice that bank always uses, whatever the game's voice (Brainrot Lab's 'nicola').
  const bank = new Map(), bankDirs = new Set();
  const has = key => voiceKeys.has(key) || bank.has(key);
  async function loadBank(dir, fixed) {
    const at = `${dir}/${fixed || voiceId || 'E'}`;
    if (bankDirs.has(at)) return;
    bankDirs.add(at);
    try { (await (await fetch(`${at}/index.json`)).json()).keys.forEach(k => { if (!bank.has(k)) bank.set(k, at); }); } catch (e) { bankDirs.delete(at); }
  }

  function clip(key) {
    if (!clipCache.has(key)) {
      const base = bank.has(key) ? bank.get(key) : `audio/voice/${voiceId}`;
      clipCache.set(key, fetch(`${base}/${encodeURIComponent(key)}.mp3`)
        .then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
        .then(b => decode(b))
        .catch(e => { clipCache.delete(key); throw e; }));
    }
    return clipCache.get(key);
  }
  // warm the cache for the words of the next round
  function preload(keys) { if (!ctx) makeCtx(); if (!ctx) return; keys.filter(has).forEach(k => clip(k).catch(() => {})); }

  // WSOLA: change speed, keep pitch. rate > 1 is faster.
  function stretch(buf, rate) {
    if (Math.abs(rate - 1) < .02) return buf;
    const sr = buf.sampleRate, x = buf.getChannelData(0);
    const N = Math.round(sr * .03) & ~1, H = N / 2, tol = Math.round(sr * .009);
    const outLen = Math.ceil(x.length / rate) + N;
    const y = new Float32Array(outLen), norm = new Float32Array(outLen);
    const win = new Float32Array(N);
    for (let i = 0; i < N; i++) win[i] = .5 - .5 * Math.cos(2 * Math.PI * i / N);
    let prev = 0;
    for (let k = 0, o = 0; ; k++, o += H) {
      const target = Math.round(o * rate);
      if (target + N + tol >= x.length || o + N >= outLen) break;
      let best = target;
      if (k > 0) {
        const nat = prev + H;
        if (nat + N <= x.length) {
          let bc = -Infinity;
          for (let d = -tol; d <= tol; d++) {
            const s = target + d;
            if (s < 0 || s + N > x.length) continue;
            let c = 0;
            for (let i = 0; i < N; i += 3) c += x[nat + i] * x[s + i];
            if (c > bc) { bc = c; best = s; }
          }
        }
      }
      for (let i = 0; i < N; i++) { y[o + i] += x[best + i] * win[i]; norm[o + i] += win[i]; }
      prev = best;
    }
    let end = outLen;
    while (end > 0 && norm[end - 1] < 1e-3) end--;
    const out = ctx.createBuffer(1, Math.max(1, end), sr), d = out.getChannelData(0);
    for (let i = 0; i < end; i++) d[i] = norm[i] > 1e-3 ? y[i] / Math.max(norm[i], .5) : 0;
    return out;
  }

  function halt() {
    if (current) { try { current.src.onended = null; current.src.stop(); } catch (e) { /* already stopped */ } current.done(); current = null; }
    if (hasTTS) try { speechSynthesis.cancel(); } catch (e) { /* none */ }
    duck(false);
  }
  // stop() also cancels any sequence in progress (word, sentence, word)
  let gen = 0;
  function stop() { gen++; halt(); }
  async function seq(steps) {
    const my = ++gen;
    for (const step of steps) {
      if (gen !== my) return false;
      if (typeof step === 'number') await new Promise(r => setTimeout(r, step));
      else await step();
    }
    return gen === my;
  }

  // play one recorded line; resolves when it ends (or straight away if it can't play)
  async function sayKey(key, { slow = false } = {}) {
    if (!ctx) makeCtx();
    const k = slow && has(key + '~slow') ? key + '~slow' : key;
    if (!ctx || !has(k)) return false;
    halt();
    let buf;
    try { buf = await clip(k); } catch (e) { return false; }
    const speed = S().speed || 1;
    const fk = k + '|' + speed;
    if (speed !== 1) {
      if (!fastCache.has(fk)) fastCache.set(fk, stretch(buf, speed));
      buf = fastCache.get(fk);
    }
    if (ctx.state !== 'running') { try { await ctx.resume(); } catch (e) { /* ignore */ } }
    return new Promise(res => {
      const src = ctx.createBufferSource();
      src.buffer = buf; src.connect(voiceBus);
      const me = { src, done: () => res(true) };
      src.onended = () => { if (current === me) { current = null; duck(false); } res(true); };
      current = me;
      duck(true);
      src.start();
    });
  }

  /* the iPad's own voice, for words nobody recorded */
  function pickTTS() {
    if (!hasTTS) return;
    const v = speechSynthesis.getVoices();
    ttsVoice = v.find(x => /fiona/i.test(x.name)) || v.find(x => /gbsct|scotland|en-sc/i.test(x.lang + ' ' + x.name))
      || v.find(x => /en[-_]GB/i.test(x.lang)) || v.find(x => /^en/i.test(x.lang)) || null;
  }
  if (hasTTS) { pickTTS(); speechSynthesis.onvoiceschanged = pickTTS; }
  function tts(text, { slow = false } = {}) {
    return new Promise(res => {
      if (!hasTTS) return res(false);
      try {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        if (ttsVoice) u.voice = ttsVoice;
        u.lang = ttsVoice ? ttsVoice.lang : 'en-GB';
        u.rate = (slow ? .55 : .9) * (S().speed || 1);
        u.volume = Math.min(1, S().vVol);
        u.onend = () => { duck(false); res(true); };
        u.onerror = () => { duck(false); res(false); };
        duck(true);
        speechSynthesis.speak(u);
      } catch (e) { res(false); }
    });
  }

  /* what the games call */
  async function word(w, opts = {}) {
    const key = 'w-' + slug(w);
    // a recording that can't be fetched (an older week's, offline: brief 9) falls back to the iPad's voice
    if (has(key) && await sayKey(key, opts)) return true;
    return tts(w, opts);
  }
  async function line(key, text, opts) { if (has(key)) return sayKey(key, opts); return text ? tts(text, opts) : false; }
  // recorded pieces played back to back (Brainrot Lab's two name halves), fetched first so no gap opens between them;
  // the iPad's voice reads `text` whole if any piece is missing
  async function halves(keys, text, { slow = false } = {}) {
    const ks = keys.map(k => slow && has(k + '~slow') ? k + '~slow' : k);
    if (!ks.every(has)) return tts(text, { slow });
    try { await Promise.all(ks.map(clip)); } catch (e) { return tts(text, { slow }); }
    return seq(ks.flatMap((k, i) => [...(i ? [slow ? 260 : 60] : []), () => sayKey(k)]));
  }
  const sentence = w => { const t = window.GCH_W.D.sentences[w]; return t ? line('s-' + slug(w), t) : Promise.resolve(false); };
  const letter = l => line('l-' + l, window.GCH_W.D.letters[l]);
  const wait = ms => new Promise(r => setTimeout(r, ms));


  /* ---------- the home's music (brief 11, ruled 2 Dec 2026): Night heist, our own, made in code ----------
     Slow sneaky jazz in D minor: upright bass, brushes, vibes and soft keys, 8 bars at 92 bpm (about 20.9 s). Lifted from
     mocks/atmos-music.js on main (tuneA and its instruments). Nothing is downloaded and no outside service is touched.
     It is rendered ONCE into a buffer with an OfflineAudioContext (3 s past the end, folded back onto the start so the
     loop has no seam), then looped by one AudioBufferSource: no scheduler runs while it plays (light on the battery).
     It plays on the home only, starting from a tap on the home (Safari's rule, and never by itself); G.show() fades it
     out for every other screen, so it never plays under the story's voice or a game; coming back to the home brings it
     back if it was playing; a hidden page stops it. S.music (the ♪ pill) and S.mVol (Settings, Sound) hold. */
  let tuneBuf = null, tuneMaking = null, tuneSrc = null, tuneGain = null, tuneArmed = false;
  function renderTune() {
    if (tuneBuf) return Promise.resolve(tuneBuf);
    if (tuneMaking) return tuneMaking;
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!OAC || !ctx) return Promise.resolve(null);
    const sr = ctx.sampleRate, bpm = 92, spb = 60 / bpm, loopLen = 32 * spb, tail = 3, n = Math.ceil((loopLen + tail) * sr);
    const c = new OAC(2, n, sr);
    const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
    const out0 = c.createGain(); out0.gain.value = .7;
    const comp = c.createDynamicsCompressor(); out0.connect(comp); comp.connect(c.destination);
    // a small room (a decaying noise impulse) and a soft echo for the vibes
    const ilen = Math.floor(sr * 2.2), ir = c.createBuffer(2, ilen, sr), r = (() => { let s = 7; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; })();
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < ilen; i++) d[i] = (r() * 2 - 1) * Math.pow(1 - i / ilen, 3); }
    const verb = c.createConvolver(); verb.buffer = ir; const vg = c.createGain(); vg.gain.value = .3; verb.connect(vg); vg.connect(out0);
    const echo = c.createDelay(1); echo.delayTime.value = .34; const fb = c.createGain(); fb.gain.value = .3; const lp0 = c.createBiquadFilter(); lp0.type = 'lowpass'; lp0.frequency.value = 2000;
    echo.connect(lp0); lp0.connect(fb); fb.connect(echo); const eg = c.createGain(); eg.gain.value = .4; lp0.connect(eg); eg.connect(out0);
    const noise = c.createBuffer(1, sr * 2, sr), nd = noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = r() * 2 - 1;
    const out = (node, dry = 1, wet = .3, ech = 0) => {
      const a = c.createGain(); a.gain.value = dry; node.connect(a); a.connect(out0);
      if (wet) { const w = c.createGain(); w.gain.value = wet; node.connect(w); w.connect(verb); }
      if (ech) { const e = c.createGain(); e.gain.value = ech; node.connect(e); e.connect(echo); }
    };
    const osc = (type, f, t, end) => { const o = c.createOscillator(); o.type = type; o.frequency.value = f; o.start(t); o.stop(end); return o; };
    const filt = (type, f, q = .7) => { const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };
    const noiseSrc = (t, end) => { const s = c.createBufferSource(); s.buffer = noise; s.loop = true; s.start(t, r() * 1.5); s.stop(end); return s; };
    const I = {
      bass(t, m, d, v) { const f = mtof(m), g = c.createGain(), lp = filt('lowpass', 650); osc('triangle', f, t, t + d + .1).connect(g); const s = osc('sine', f, t, t + d + .1), sg = c.createGain(); sg.gain.value = .6; s.connect(sg); sg.connect(g);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(v * .3, t + .28); g.gain.linearRampToValueAtTime(0, t + d); g.connect(lp); out(lp, 1, .1); },
      vibes(t, m, d, v) { const f = mtof(m), g = c.createGain(), end = t + 1.8; osc('sine', f, t, end).connect(g); const o4 = osc('sine', f * 4, t, end), g4 = c.createGain(); g4.gain.value = .1; o4.connect(g4); g4.connect(g);
        const trem = osc('sine', 5.2, t, end), tg = c.createGain(); tg.gain.value = v * .25; trem.connect(tg); tg.connect(g.gain);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(.0008, end); out(g, .8, .35, .5); },
      keys(t, m, d, v) { const f = mtof(m), g = c.createGain(), lp = filt('lowpass', 1600), end = t + d + .4; osc('sine', f, t, end).connect(g); const o2 = osc('triangle', f * 2, t, end), g2 = c.createGain(); g2.gain.value = .15; o2.connect(g2); g2.connect(g);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(v * .35, t + .7); g.gain.setValueAtTime(v * .35, t + d); g.gain.exponentialRampToValueAtTime(.0008, end); g.connect(lp); out(lp, .8, .3); },
      brush(t, v) { const g = c.createGain(), bp = filt('bandpass', 4200, .6); noiseSrc(t, t + .2).connect(bp); bp.connect(g); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.001, t + .17); out(g, .8, .2); },
      hat(t, v) { const g = c.createGain(), hp = filt('highpass', 8000); noiseSrc(t, t + .08).connect(hp); hp.connect(g); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .05); out(g, .7, .1); },
    };
    // Night heist (tuneA in the mock): [bar, beat, play]
    const CH = [[53, 57, 60, 64], [53, 57, 60, 64], [53, 57, 58, 62], [55, 58, 61, 64], [53, 57, 60, 64], [53, 57, 60, 64], [53, 57, 58, 62], [55, 61, 64, 67]];
    const BASS = [[38, 40, 41, 45], [50, 48, 45, 46], [46, 50, 41, 44], [45, 49, 52, 49], [38, 41, 45, 48], [50, 45, 41, 42], [43, 46, 50, 44], [45, 40, 43, 49]];
    const VIB = [[[.5, 69, .25], [1, 72, .25], [1.5, 74, .5], [2.5, 72, .25], [3, 69, .75]], [[1.5, 65, .25], [2, 67, .25], [2.5, 69, 1]],
      [[.5, 70, .25], [1, 74, .25], [1.5, 77, .5], [2.5, 76, .25], [3, 74, .75]], [[.5, 73, .25], [1, 76, .25], [1.5, 79, .5], [2, 76, .25], [2.5, 73, .5], [3.5, 70, .25]],
      [[.5, 69, .25], [1, 72, .25], [1.5, 74, .5], [2.5, 77, .25], [3, 74, .75]], [[1, 72, .25], [1.5, 74, .25], [2, 72, .25], [2.5, 69, 1]],
      [[.5, 70, .25], [1, 74, .25], [1.5, 77, .25], [2, 81, .5], [3, 79, .5]], [[0, 76, .5], [1, 73, .25], [1.5, 76, .25], [2, 69, 1.5]]];
    const ev = [];
    CH.forEach((ch, b) => ch.forEach(m => { ev.push([b, 0, t => I.keys(t, m, 1.4 * spb, .07)]); ev.push([b, 2.5, t => I.keys(t, m, .45 * spb, .05)]); }));
    BASS.forEach((bar, b) => bar.forEach((m, q) => ev.push([b, q, t => I.bass(t, m, .9 * spb, .5)])));
    VIB.forEach((bar, b) => bar.forEach(([q, m, d]) => ev.push([b, q, t => I.vibes(t, m, d * spb, .16)])));
    for (let b = 0; b < 8; b++) for (let q = 0; q < 4; q++) { if (q % 2) ev.push([b, q, t => I.brush(t, .22)]); ev.push([b, q + .5, t => I.hat(t, .05)]); }
    const swing = .64;
    ev.forEach(([bar, beat, fn]) => { const f = beat % 1, sw = Math.abs(f - .5) < 1e-6 ? swing : f; fn(.05 + (bar * 4 + Math.floor(beat) + sw) * spb); });
    tuneMaking = c.startRendering().then(full => {
      // fold the 3 s tail back onto the start, and keep exactly one loop
      const L = Math.round(loopLen * sr), T = full.length - L, buf = ctx.createBuffer(2, L, sr);
      for (let ch = 0; ch < 2; ch++) { const src = full.getChannelData(ch), d = buf.getChannelData(ch); d.set(src.subarray(0, L)); for (let i = 0; i < T && i < L; i++) d[i] += src[L + i]; }
      tuneBuf = buf; return buf;
    }).catch(() => null);
    return tuneMaking;
  }
  function musicStart() {
    if (!S().music) return;
    makeCtx(); if (!ctx || tuneSrc) return;
    tuneArmed = true;
    const want = () => tuneArmed && !tuneSrc && S().music && window.G && G.screen === 'home' && !document.hidden;
    renderTune().then(buf => {
      if (!buf || !want()) return;
      if (ctx.state !== 'running') ctx.resume().catch(() => {});
      const src = ctx.createBufferSource(), g = ctx.createGain(), now = ctx.currentTime;
      src.buffer = buf; src.loop = true; src.__music = true;   // __music: so the checks can tell the tune from a stray sound
      g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(1, now + 1.5);
      src.connect(g); g.connect(musicBus); src.start(now);
      tuneSrc = src; tuneGain = g;
    });
  }
  // fade it out (0.6 s for another screen); off: true forgets it was playing, so the home won't bring it back
  function musicStop(fade = .6, off = false) {
    if (off) tuneArmed = false;
    if (!tuneSrc) return;
    const src = tuneSrc, g = tuneGain, now = ctx.currentTime;
    g.gain.cancelScheduledValues(now); g.gain.setValueAtTime(g.gain.value, now); g.gain.linearRampToValueAtTime(0, now + fade);
    try { src.stop(now + fade + .05); } catch (e) { /* stopped */ }
    tuneSrc = tuneGain = null;
  }
  // the home calls this when it shows: the tune comes back only if it was playing (he tapped the home this visit)
  function musicHome() { if (tuneArmed) musicStart(); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) musicStop(.2); else musicHome(); });

  window.AUDIO = {
    makeCtx, unlock, loadVoices, useVoice, loadBank, applyVolumes, play, squawk, chip, stop, seq, word, line, halves, sentence, letter, preload, has, wait,
    get voices() { return voices; }, get voiceId() { return voiceId; }, get ttsName() { return ttsVoice ? ttsVoice.name : ''; }, pickTTS,
    hasRecording: w => has('w-' + slug(w)), slug,
  };
  // the home's music (brief 11), on its own line so it never collides with other branches' additions to the list above
  window.AUDIO.music = { start: musicStart, stop: musicStop, home: musicHome, render: renderTune, get playing() { return !!tuneSrc; }, get armed() { return tuneArmed; } };
})();
