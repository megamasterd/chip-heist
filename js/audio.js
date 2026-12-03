/* Gully's Chip Heist: sound.
   - Effects and the recorded voice both play through Web Audio, which keeps them in time and lets each have its own volume.
   - The voice is real recordings shipped with the game (audio/voice/<id>/). Sound effects duck while a word plays.
   - "Voice speed" stretches the recording without changing its pitch (WSOLA), so a slower word is not a deeper word.
   - Brainrot Lab's names have a voice of their own, nicola (brainrot/voice/nicola/): each half recorded, played back to back.
   - Words nobody recorded (school spellings) use the iPad's own voice, choosing Fiona (Scottish) if installed. */
(function () {
  const S = () => window.STORE.S;
  let ctx = null, master, fxBus, voiceBus, unlocked = false;
  const sfx = {};
  const SFX = ['tap', 'tile', 'place', 'back', 'blip', 'whoosh', 'right', 'wrong', 'strike', 'hit', 'boom', 'crumble', 'roar', 'stomp', 'combo',
    'chip1', 'chip2', 'chip3', 'rankup', 'win', 'lose', 'squawk1', 'squawk2', 'squawk3', 'cackle', 'hiss', 'drip', 'wipe', 'caught'];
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

  window.AUDIO = {
    makeCtx, unlock, loadVoices, useVoice, loadBank, applyVolumes, play, squawk, chip, stop, seq, word, line, halves, sentence, letter, preload, has, wait,
    get voices() { return voices; }, get voiceId() { return voiceId; }, get ttsName() { return ttsVoice ? ttsVoice.name : ''; }, pickTTS,
    hasRecording: w => has('w-' + slug(w)), slug,
  };
})();
