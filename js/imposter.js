/* The Imposter (brief 7): the refresh of Spot the Imposter, ruled by Rory on 2 Dec 2026.
   The pigeon from the Harbour Authority (this week's story) sneaks into the crew and swaps REAL words into the
   wrong places. No made-up misspelling ever appears: every word on screen is a real word, spelled right.
   V2 (brief 23, 23-4, Rory 3 Dec: "Yes, in the first batch"): the swaps also come from the two sentences each of the
   week's words already has, so a new week needs no hand-built cases; he always types the right word back; and only a
   word typed right first go pays a chip (a pick can be guessed, so it pays nothing).
   A round is 6 cases, about 2 minutes, in three kinds:
     look    lookalikes in a sentence: the sentence decides. A wrong pick plays out (drawn where there's a scene).
     swap    a line of this week's story with one real word swapped in: find it, then put the right word back,
             picked from the two early in the week, typed on the big keyboard once he can.
     labels  the pigeon swapped two labels on the week's picture: tap the two to swap them back (meaning).
   Two tries, then the answer is shown with a short reason and spelled out. Missed cases come back next round.
   The ladder: typing one of the week's words back counts like Fix it (rung 3). Nothing here ever makes a word got.
   Saved on this device only: gullyImposter (missed cases, lookalike pairs right first go by day). */
window.IMPOSTER = {};
(function () {
  const OUT = '#0b0710';
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pickOne = a => a[Math.random() * a.length | 0];
  const slug = t => window.GCH_W.slug(t);
  const I = () => window.ART.I;
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  /* ---------- what it remembers (this device only) ---------- */
  const KEY = 'gullyImposter';
  const today = () => (window.WEEK ? WEEK.today() : new Date().toISOString().slice(0, 10));
  function mem() { try { return Object.assign({ missed: [], look: {} }, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return { missed: [], look: {} }; } }
  function saveMem(m) { try { localStorage.setItem(KEY, JSON.stringify(m)); } catch (e) { /* private mode */ } }
  const pairGot = (m, id) => ((m.look[id] || {}).days || []).length >= 2;
  const pairSeen = (m, id) => ((m.look[id] || {}).days || []).length >= 1;
  function notePair(id, first) {
    if (!id || !first) return;
    const m = mem(), t = today();
    const p = m.look[id] || { days: [] };
    if (!p.days.includes(t)) p.days.push(t);
    m.look[id] = p; saveMem(m);
  }
  function noteCase(id, first) {
    const m = mem();
    m.missed = m.missed.filter(x => x !== id);
    if (!first) m.missed.unshift(id);
    m.missed = m.missed.slice(0, 12);
    saveMem(m);
  }

  /* ---------- the data: the bank (every week) and this week's own cases ---------- */
  const BANK = () => (window.GCH_IMP_BANK || { pairs: [] });
  let WK = null, DATA = { looks: [], swaps: [], labels: null };
  const loadScript = src => new Promise(res => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = res; document.head.appendChild(s); });
  async function ready() {
    if (window.WEEK) await WEEK.ready;
    WK = window.WEEK ? WEEK.cur : null;
    if (WK) {
      const raw = (window.GCH_WEEKS || {})[WK.id] || {};
      if (!raw.imposter) await loadScript(`weeks/${WK.id}/imposter.js`);
      DATA = Object.assign({ looks: [], swaps: [], labels: null }, ((window.GCH_WEEKS || {})[WK.id] || {}).imposter || {});
    }
    if (window.AUDIO && AUDIO.loadBank) await AUDIO.loadBank('imposter/voice');
  }
  const weekWord = plain => WK && WK.words.find(w => w.plain === plain);
  // a word as the game shows it: in syllable chunks (the week's, or a pair's `chunks`), the tricky bit boxed only
  // where the word is being taught (the answer, the round end), never on a choice, so both choices look alike
  function wordObj(plain, { tricky: showTricky = true } = {}) {
    const w = weekWord(plain);
    if (!w) {
      const pp = pairOf(plain), spec = pp && pp.p.chunks && pp.p.chunks[plain];
      return { word: plain, parts: spec ? spec.split('.') : [plain], tricky: [] };
    }
    if (!showTricky) return { word: plain, parts: w.syl, tricky: [] };
    const tricky = []; let at = 0;
    w.syl.forEach((s, i) => { for (let k = 0; k < s.length; k++) if (w.tricky.has(at + k)) { tricky.push(i); break; } at += s.length; });
    return { word: plain, parts: w.syl, tricky };
  }
  const wordHTML = (plain, o) => G.wordHTML(wordObj(plain, o));
  const choiceHTML = plain => wordHTML(plain, { tricky: false });
  function storyLine(n) {
    const st = WK && WK.story;
    if (!st) return '';
    for (const ch of st.chapters) for (const it of ch.items) if (it.line === n) return it.text;
    return '';
  }
  // the pair a word belongs to (the week's lookalikes first, then the bank), for its reason line and its voice
  function pairOf(word) {
    const wl = DATA.looks.find(p => p.words.includes(word));
    if (wl) return { src: 'week', p: wl };
    const bp = BANK().pairs.find(p => p.words.includes(word));
    return bp ? { src: 'bank', p: bp } : null;
  }
  function why(word) {
    const pp = pairOf(word);
    if (pp && pp.p.why && pp.p.why[word]) return { text: pp.p.why[word], key: pp.src === 'week' ? `im-${WK.id}-why-${slug(word)}` : `im-b-${pp.p.id}-why-${slug(word)}` };
    const w = weekWord(word);
    if (w && w.mean) return { text: `${cap(word)}: ${w.mean}`, key: `im-${WK.id}-mean-${slug(word)}` };
    return { text: '', key: '' };
  }
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  /* ---------- building a round ---------- */
  function lookCases() {
    const m = mem();
    const week = [];
    DATA.looks.forEach(p => p.items.forEach((it, n) => week.push({ kind: 'look', id: `look:${WK ? WK.id : ''}:${p.id}:${n}`, src: 'week', pair: p, item: it, n })));
    // the bank, tier by tier: the lowest tier with a pair not yet got, and now and then one already got, to keep it
    const pairs = BANK().pairs;
    const open = [1, 2, 3].find(t => pairs.some(p => p.tier === t && !pairGot(m, p.id))) || 3;
    const bank = [];
    pairs.filter(p => p.tier === open && !pairGot(m, p.id)).forEach(p => p.items.forEach((it, n) => bank.push({ kind: 'look', id: `look:b:${p.id}:${n}`, src: 'bank', pair: p, item: it, n })));
    const review = [];
    pairs.filter(p => p.tier <= open && pairGot(m, p.id)).forEach(p => p.items.forEach((it, n) => review.push({ kind: 'look', id: `look:b:${p.id}:${n}`, src: 'bank', pair: p, item: it, n })));
    return { week: shuf(week), bank: shuf(bank), review: shuf(review) };
  }
  function swapCases() {
    return shuf((DATA.swaps || []).map(s => ({ kind: 'swap', id: `swap:${WK ? WK.id : ''}:${s.line}`, swap: s, text: storyLine(s.line) })).filter(c => c.text && findToken(c.text, c.swap.right) >= 0));
  }
  // V2: a case from each of the week's sentences (words.js, two a word). Where a sentence has a word from the bank of
  // lookalikes (a tier he's on or below, one he can type), the pigeon puts its lookalike in; everywhere else it swaps the
  // sentence's own week word for another (the week's own lookalike first, else another of the week's words). The choice
  // is fixed for a sentence, so a missed case comes back the same. Real words only.
  const hashOf = s => [...s].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
  function sentenceCases() {
    if (!WK) return [];
    const m = mem(), pairs = BANK().pairs;
    const open = [1, 2, 3].find(t => pairs.some(p => p.tier === t && !pairGot(m, p.id))) || 3;
    const bankWord = {};
    pairs.filter(p => p.tier <= open).forEach(p => p.words.forEach(w => { bankWord[w] = p; }));
    const plains = WK.words.map(w => w.plain), out = [];
    // struck (brief 26): a sentence that still makes sense, or nearly, with the pigeon's word in it has no fair word to
    // find. A person reads every line as the pigeon leaves it (tools/new-week.py swaps) and strikes those in the week's
    // imposter.js (noswap: "<word>:<n>", n = 0 or 1, the word's first or second sentence)
    const struck = new Set(DATA.noswap || []);
    WK.words.forEach(w => (w.s || []).forEach((text, n) => {
      if (struck.has(`${w.plain}:${n}`)) return;
      let right = '', wrong = '';
      const toks = tokens(text), seen = new Set(toks.map(x => core(x).toLowerCase()));
      // the word swapped in is never one already in the sentence (he couldn't tell which is the pigeon's), and it
      // suits the "a" or "an" before it (a mismatch would give it away)
      const fits = (x, at) => { const before = at > 0 ? core(toks[at - 1]).toLowerCase() : ''; return !seen.has(x) && (before === 'a' ? !/^[aeiou]/.test(x) : before === 'an' ? /^[aeiou]/.test(x) : true); };
      for (let i = 0; i < toks.length && !right; i++) {
        const lc = core(toks[i]).toLowerCase(), p = bankWord[lc];
        if (!p || !/^[a-z]+$/.test(lc)) continue;
        const mates = p.words.filter(x => x !== lc && fits(x, i));
        if (mates.length) { right = lc; wrong = mates[hashOf(w.plain + n) % mates.length]; }
      }
      const at = findToken(text, w.plain);
      if (!right && at >= 0) {
        const look = (DATA.looks || []).find(p => p.words.includes(w.plain));
        const mate = look && look.words.find(x => x !== w.plain && fits(x, at));
        const others = plains.filter(x => x !== w.plain && fits(x, at));
        right = w.plain;
        wrong = mate || others[hashOf(w.plain + n) % Math.max(1, others.length)] || '';
      }
      // its keys: the real sentence (ws-, the week's own recording) and the line as the pigeon leaves it (recorded for
      // every swap the week can make, tools/imposter_voice.py: it must work the cases out the same way)
      if (right && wrong) out.push({ kind: 'swap', src: 'sent', id: `sent:${WK.id}:${slug(w.plain)}:${n}`, swap: { right, wrong }, text, word: w.plain,
        key: `ws-${WK.id}-${slug(w.plain)}-${n}`, lineKey: `im-${WK.id}-sent-${slug(w.plain)}-${n}-${slug(right)}-${slug(wrong)}` });
    }));
    return out;
  }
  function labelCase() { return DATA.labels ? { kind: 'labels', id: `labels:${WK ? WK.id : ''}`, lab: DATA.labels } : null; }

  function pickRound(only) {
    const m = mem();
    const notGot = c => (c.src === 'sent' && weekWord(c.word) && !WEEK.isGot(WEEK.state(c.word))) ? 0 : 1;
    const L = lookCases(), S = shuf([...swapCases(), ...sentenceCases()]).sort((a, b) => notGot(a) - notGot(b)), lab = labelCase();
    const all = [...L.week, ...L.bank, ...L.review, ...S, ...(lab ? [lab] : [])];
    const byId = id => all.find(c => c.id === id);
    const taken = new Set();
    const take = list => { const c = list.find(x => !taken.has(x.id)); if (c) taken.add(c.id); return c || null; };
    // missed cases come back first, in their own slots
    const missed = m.missed.map(byId).filter(Boolean);
    const nextLook = () => take(missed.filter(c => c.kind === 'look')) || take(L.week) || take(L.bank) || take(L.review);
    const nextSwap = () => take(missed.filter(c => c.kind === 'swap')) || take(S);
    let plan = ['look', 'swap', 'swap', 'look', 'swap', lab ? 'labels' : 'swap'];
    if (only) plan = Array(only === 'labels' ? 1 : 6).fill(only);
    const out = [];
    plan.forEach(k => {
      const c = k === 'look' ? nextLook() : k === 'swap' ? (nextSwap() || nextLook()) : (lab && !taken.has(lab.id) ? (taken.add(lab.id), lab) : nextSwap() || nextLook());
      if (c) out.push(c);
    });
    return out;
  }

  /* ---------- the screen ---------- */
  let R = null;
  const alive = r => r && r === R && r.tok === G.tok;
  async function start(opts = {}) {
    await ready();
    const qs = pickRound(opts.only);
    if (IMPOSTER.kb) { IMPOSTER.kb.destroy(); IMPOSTER.kb = null; }
    R = { g: 'imposter', qs, i: 0, res: [], log: [], tries: 0, combo: 0, gained: 0, rank0: STORE.rank().i, shown: false, only: opts.only || '' };
    IMPOSTER.R = R;
    G.show('imposter', `<div class="play imp">
  <div class="bgnight"></div>
  <div class="topbar">${G.backBtn()}<span class="title">The Imposter</span><span id="pips"></span><span class="tright"><span class="pill" id="impFire" aria-label="First goes in a row">${I().flame}<b>0</b></span>${G.pill()}</span></div>
  <div class="body" id="ib"></div>
</div>`);
    R.tok = G.tok;
    // a step from the home, and a round from the first case to its round end (brief 20)
    NAV.here('imposter', null, () => G.home());
    NAV.round(true, { pause: () => AUDIO.stop() });
    STORE.stamp();
    next();
  }
  function pips() { $('#pips').innerHTML = G.pips(R.qs.length, R.res, R.i); }
  function setFire() { const f = $('#impFire b'); if (f) f.textContent = R.combo; }
  function say(text, cls = '') { const s = $('#say'); if (!s) return; s.className = 'say ' + cls; s.textContent = text; }
  const centreOf = el => G.centre(el);

  function next() {
    if (IMPOSTER.kb) { IMPOSTER.kb.destroy(); IMPOSTER.kb = null; }
    if (!alive(R)) return;
    $('#ib').classList.remove('typing');
    if (R.i >= R.qs.length) return finish();
    pips();
    R.tries = 0; R.shown = false;
    const c = R.qs[R.i];
    ({ look: caseLook, swap: caseSwap, labels: caseLabels })[c.kind](c);
  }

  // one case done: chips for a first go, the log, the ladder, then the next case
  function done(c, word, first, tries, { rung = 0, typed = false } = {}) {
    if (!alive(R)) return;
    R.res[R.i] = !!first;
    R.log.push({ w: wordObj(word), first: !!first, tries, shown: !!R.shown }); // Shown only when the answer was given after his two tries (brief 26), not a find after a wrong tap
    if (rung && weekWord(word)) WEEK.answer(word, rung, first, tries, 'imposter');
    else STORE.logAnswer('imposter', word, first, tries, 0, WK ? WK.id : '');
    noteCase(c.id, first);
    if (first) { R.combo++; setFire(); }
    if (first && typed) {
      R.gained++; G.addChips(1); // V2: only a word typed right first go pays (a pick can be guessed)
      const pillEl = $('#chipPill'), from = $('#ib');
      if (pillEl && from) FX.flyChips(centreOf(from), centreOf(pillEl), 1, () => { G.bumpChips(1); AUDIO.chip(); });
      else G.bumpChips(1);
    }
    if (first && R.combo >= 3) { const p = centreOf($('#impFire')); FX.word(p.x - 120, p.y + 90, R.combo >= 5 ? 'INFERNO' : 'FIRE', { size: 54, fill: 0xff7a45 }); }
    if (!first) { R.combo = 0; setFire(); }
    pips();
  }
  function nextButton(label = 'Next case') {
    const row = $('#nextRow'); if (!row) return;
    row.innerHTML = `<button class="btn hot big" id="nextBtn">${esc(label)}</button>`;
    $('#nextBtn').onclick = () => { AUDIO.stop(); AUDIO.play('tap'); R.i++; next(); };
  }
  async function thenNext(ms = 900) {
    const here = R;
    await sleep(ms);
    if (!alive(here)) return;
    R.i++; next();
  }
  // the answer after two tries, spelled out letter by letter (the reading rule)
  async function spellOut(word) {
    const box = $('#spell'); if (!box) return;
    box.innerHTML = word.split('').map(l => `<span class="${/[a-z]/.test(l) ? '' : 'ap'}">${esc(l)}</span>`).join('');
    box.hidden = false;
    const steps = [() => AUDIO.word(word), 250];
    word.split('').forEach((l, i) => { if (/[a-z]/.test(l)) steps.push(() => { $$('#spell span').forEach((s, k) => s.classList.toggle('on', k === i)); return AUDIO.letter(l); }, 120); });
    steps.push(() => $$('#spell span').forEach(s => s.classList.remove('on')));
    await AUDIO.seq(steps);
  }

  // a scene is drawn 1100 wide; on a narrower screen (portrait) it scales down to fit its box
  function setScene(name) {
    const box = $('#scene'); if (!box) return;
    box.innerHTML = IMP_ART.scene(name);
    const k = Math.min(1.03, box.clientWidth / 1100);
    box.firstElementChild.style.transform = `scale(${k.toFixed(3)})`;
    box.style.height = Math.round(250 * k) + 'px';
  }

  /* ================= look: lookalikes in a sentence ================= */
  function sentenceHTML(s, fill, cls) {
    const [a, b] = s.split('_');
    return `${esc(a)}<span class="ip-gap ${fill ? 'f ' + cls : ''}" id="gap">${fill ? choiceHTML(fill) : ''}</span>${esc(b || '')}`;
  }
  const lookKey = c => c.src === 'week' ? `im-${WK.id}-look-${c.pair.id}-${c.n}` : `im-b-${c.pair.id}-${c.n}`;
  const fullSentence = c => c.item.s.replace('_', c.item.a);
  function caseLook(c) {
    const it = c.item, a = it.a, scene = it.scene;
    const opts = shuf(c.pair.words);
    $('#ib').innerHTML = `<div class="ip-case ip-look">
  ${scene ? '<div class="ip-scenebox" id="scene"></div>' : `<div class="ip-head"><span class="caption">Which word fits? The sentence decides.</span><span class="ip-peek">${IMP_ART.pigeon(118)}</span></div>`}
  <div class="ip-sent" id="sent">${sentenceHTML(it.s)}</div>
  <div class="ip-tiles${opts.length > 2 ? ' three' : ''}" id="tiles">${opts.map(w => `<button class="ip-tile" data-w="${esc(w)}">${choiceHTML(w)}</button>`).join('')}
    <button class="btn yel" id="hear">${I().speaker}<span>Hear it</span></button></div>
  <p class="say" id="say">${scene ? 'Which word fits? The sentence decides.' : ''}</p>
  <div class="ip-spell" id="spell" hidden></div>
  <div class="ip-next" id="nextRow"></div>
</div>`;
    if (scene) setScene('hidden');
    $('#hear').onclick = () => AUDIO.line(lookKey(c), fullSentence(c));
    AUDIO.preload([lookKey(c)]);
    const tiles = $$('.ip-tile');
    tiles.forEach(b => b.onclick = async () => {
      if (b.disabled || R.shown) return;
      const w = b.dataset.w;
      if (w === a) {
        tiles.forEach(x => x.disabled = true);
        b.classList.add('right', 'pop');
        AUDIO.play('right'); const p = centreOf(b); FX.right(p.x, p.y);
        $('#sent').innerHTML = sentenceHTML(it.s, a, 'ok');
        if (scene && scene[a]) setScene(scene[a]);
        const first = R.tries === 0;
        say(first ? 'Spot on. The pigeon is raging.' : 'That’s the one.', 'ok');
        done(c, a, first, R.tries + 1);
        notePair(c.pair.id, first);
        const here = R;
        await Promise.race([AUDIO.line(lookKey(c), fullSentence(c)), sleep(5000)]);
        if (alive(here)) thenNext(700);
        return;
      }
      // a wrong pick plays out: the word goes in, the scene (if there is one) shows what that would mean
      R.tries++;
      b.disabled = true; b.classList.add('wrong');
      AUDIO.play('wrong');
      $('#sent').innerHTML = sentenceHTML(it.s, w, 'no');
      if (scene && scene[w]) setScene(scene[w]);
      else { const pk = $('.ip-peek'); if (pk) { pk.classList.remove('pop'); void pk.offsetWidth; pk.classList.add('pop', 'up'); } }
      setTimeout(() => AUDIO.play('cackle', { vol: .6 }), 250);
      const oops = it.oops && it.oops[w] ? it.oops[w] + ' ' : '';
      const y = why(w);
      if (R.tries >= 2) {
        // shown: the answer, its reason, spelled out
        R.shown = true;
        tiles.forEach(x => x.disabled = true);
        const right = tiles.find(x => x.dataset.w === a); right.classList.add('right');
        $('#sent').innerHTML = sentenceHTML(it.s, a, 'ok');
        if (scene && scene[a]) setScene(scene[a]);
        const ya = why(a);
        say(`It’s ${a}. ${ya.text}`, 'no');
        done(c, a, false, R.tries);
        nextButton();
        const here = R;
        await AUDIO.seq([400, () => ya.key ? AUDIO.line(ya.key, ya.text) : true, 300]);
        if (alive(here)) spellOut(a);
        return;
      }
      say(`${oops}${y.text} Try ${tiles.filter(x => !x.disabled).length > 1 ? 'another' : 'the other one'}.`, 'no');
      const oopsKey = it.oops && it.oops[w] ? `im-${WK.id}-oops-${c.pair.id}-${c.n}` : '';
      AUDIO.seq([500, () => oopsKey ? AUDIO.line(oopsKey, it.oops[w]) : true, 150, () => y.key ? AUDIO.line(y.key, y.text) : true]);
    });
  }

  /* ================= swap: the pigeon's swap in a line of the story ================= */
  // the token in a line whose word is `w` (punctuation and a capital allowed around it)
  function tokens(text) { return text.split(' '); }
  function core(tok) { const m = tok.match(/[A-Za-z][A-Za-z']*[A-Za-z]|[A-Za-z]/); return m ? m[0] : ''; }
  function findToken(text, w) { return tokens(text).findIndex(t => core(t).toLowerCase() === w.toLowerCase()); }
  function swapInto(tok, w) {
    const c = core(tok);
    const out = /^[A-Z]/.test(c) ? cap(w) : w;
    return tok.replace(c, out);
  }
  function caseSwap(c, opts = {}) {
    const s = c.swap, toks = tokens(c.text), at = findToken(c.text, s.right);
    const shownToks = toks.map((t, i) => i === at ? swapInto(t, s.wrong) : t);
    const sent = c.src === 'sent';
    const mode = opts.mode || (/^[a-z]+$/.test(s.right) ? 'type' : 'pick'); // V2: always typed (no apostrophe key on the keyboard)
    let finds = 0, found = false, typed = '', fixTries = 0;
    $('#ib').innerHTML = `<div class="ip-case ip-swap">
  <div class="ip-head"><span class="caption" id="swapCap">The pigeon swapped one word. Find it.</span></div>
  <div class="ip-file"><span class="ip-tab">${sent ? 'From this week’s words' : 'From the story'}</span><span class="ip-peek file">${IMP_ART.pigeon(110)}</span>
    <p class="ip-line" id="line">${shownToks.map((t, i) => `<button class="ip-tw" data-i="${i}">${esc(t)}</button>`).join(' ')}</p></div>
  <div class="ip-row"><button class="btn yel" id="read">${I().speaker}<span>Read it to me</span></button><p class="say" id="say"></p></div>
  <div class="ip-fix" id="fix"></div>
  <div class="ip-spell" id="spell" hidden></div>
  <div class="ip-next" id="nextRow"></div>
</div>`;
    // Read it to me reads the line as it stands, the pigeon's version, so he hears that it doesn't make sense (brief 7's
    // ruling); the line as it should be only once he's found the swap. Nothing plays on its own.
    const lineKey = sent ? c.lineKey : `im-${WK.id}-swap-${s.line}`, rightKey = sent ? c.key : `st-${WK.id}-${s.line}`;
    $('#read').onclick = () => AUDIO.line(found ? rightKey : lineKey, found ? c.text : shownToks.join(' '));
    AUDIO.preload([lineKey, rightKey]);
    const tw = () => $$('.ip-tw');
    tw().forEach(b => b.onclick = () => {
      if (found) return;
      const i = +b.dataset.i;
      if (i === at) return foundIt(true);
      finds++;
      b.classList.remove('wobble'); void b.offsetWidth; b.classList.add('wobble', 'fits');
      AUDIO.play('wrong', { vol: .6 });
      if (finds >= 2) return foundIt(false);
      say('That one fits. Read it again: one word doesn’t make sense.', 'no');
    });
    function foundIt(byHim) {
      found = true;
      const b = tw()[at];
      b.classList.add('swapped');
      tw().forEach(x => x.classList.remove('fits'));
      AUDIO.play(byHim ? 'right' : 'back');
      const p = centreOf(b); if (byHim) FX.sparks(p.x, p.y, 14);
      const pk = $('.ip-peek.file'); if (pk) { pk.innerHTML = IMP_ART.pigeon(110, { flap: true }); pk.classList.add('flee'); }
      setTimeout(() => AUDIO.play('squawk2', { vol: .7 }), 200);
      const y = why(s.wrong);
      // typing: a short line, so the keyboard never covers it (the reason is read aloud, and shown again once it's fixed)
      say(`${byHim ? 'Found it. ' : 'Here’s the swap. '}${mode === 'type' ? 'Now type the word that fits.' : y.text}`, byHim ? 'ok' : 'no');
      $('#swapCap').textContent = mode === 'type' ? 'Now type the word that fits.' : 'Now put the right word back.';
      const yk = y.key;
      AUDIO.seq([300, () => yk ? AUDIO.line(yk, y.text) : true]);
      if (mode === 'type') startTyping(b); else startPicking();
    }
    function startPicking() {
      const opts2 = shuf([s.right, s.wrong]);
      $('#fix').innerHTML = `<div class="ip-tiles small">${opts2.map(w => `<button class="ip-tile" data-w="${esc(w)}">${choiceHTML(w)}</button>`).join('')}</div>`;
      $$('#fix .ip-tile').forEach(b => b.onclick = () => {
        if (b.disabled) return;
        if (b.dataset.w === s.right) return putBack(b);
        // with two words, a wrong pick leaves the right one: his second try
        fixTries++;
        b.disabled = true; b.classList.add('wrong');
        AUDIO.play('wrong');
        say(`That’s the pigeon’s word. ${why(s.wrong).text} Try the other one.`, 'no');
      });
    }
    // typing the word that fits: the typing box (brief 27). He types into the line; while he types, the case dims and
    // the word sits big on the keyboard's own strip. The bar in the line is the box's still cursor (it never blinks).
    function startTyping(b) {
      b.classList.add('typing'); b.innerHTML = '<span class="ip-typed"></span>';
      const ww = (WEEK.cur && WEEK.cur.words || []).find(x => x.plain === s.right) || { plain: s.right, syl: [s.right] };
      const kb = KB.box({
        keys: $('#fix'), strip: true, screen: $('.play.imp'), fireLabel: 'Fix!',
        onHear: () => AUDIO.word(s.right),
        onFire: () => check(),
        onChange: draw,
      });
      IMPOSTER.kb = kb;
      kb.word(ww, { max: 16 });
      // a tap on the word in the line: back to typing it, big
      b.addEventListener('pointerdown', e => { if (b.classList.contains('typing') && !kb.off) { e.preventDefault(); kb.focus(true); } });
      $('#ib').classList.add('typing');
      fitTyping(); // measuring forces the layout, so this needs no animation frame
      function draw() {
        const t = $('.ip-typed'); if (!t) return;
        const c = kb.caret < 0 ? kb.text.length : kb.caret;
        t.innerHTML = [...kb.text].map((ch, i) => (i === c ? '<i class="ip-cur"></i>' : '') + esc(ch)).join('') + (c >= kb.text.length ? '<i class="ip-cur"></i>' : '');
      }
      function check() {
        typed = kb.text;
        if (!typed) return;
        if (typed === s.right) { kb.destroy(); $('#ib').classList.remove('typing'); return putBack(null); }
        // a wrong try is cleared straight away: no wrong spelling stays on the screen
        fixTries++;
        AUDIO.play('wrong');
        b.classList.remove('wobble'); void b.offsetWidth; b.classList.add('wobble');
        kb.clear();
        if (fixTries >= 2) { kb.destroy(); $('#ib').classList.remove('typing'); return showIt(); }
        say('Not quite. Hear it, and try again.', 'no');
        AUDIO.word(s.right);
      }
    }
    async function putBack(tile) {
      const first = finds === 0 && fixTries === 0;
      const b = tw()[at];
      b.classList.remove('typing', 'swapped'); b.classList.add('fixed'); b.textContent = toks[at];
      if (tile) { tile.classList.add('right', 'pop'); $$('#fix .ip-tile').forEach(x => x.disabled = true); }
      AUDIO.play('right'); const p = centreOf(b); FX.right(p.x, p.y);
      say(`${first ? 'Fixed. The pigeon is fuming.' : 'Fixed.'}${mode === 'type' ? ' ' + why(s.wrong).text : ''}`, 'ok');
      $('#swapCap').textContent = 'Fixed. Here’s the line as it should be.';
      done(c, s.right, first, finds + fixTries + 1, { rung: mode === 'type' ? 3 : 0, typed: mode === 'type' });
      notePair(pairOf(s.right) && pairOf(s.right).p.id, first);
      const here = R;
      await Promise.race([AUDIO.line(rightKey, c.text), sleep(9000)]);
      if (alive(here)) thenNext(600);
    }
    async function showIt() {
      R.shown = true;
      const b = tw()[at];
      b.classList.remove('typing', 'swapped'); b.classList.add('fixed'); b.textContent = toks[at];
      $$('#fix .ip-tile').forEach(x => { x.disabled = true; if (x.dataset.w === s.right) x.classList.add('right'); });
      const y = why(s.right);
      say(`It’s ${s.right}. ${y.text}`, 'no');
      $('#swapCap').textContent = 'Here’s the line as it should be.';
      done(c, s.right, false, finds + fixTries, { rung: mode === 'type' ? 3 : 0 });
      nextButton();
      const here = R;
      await AUDIO.seq([300, () => y.key ? AUDIO.line(y.key, y.text) : true, 300]);
      if (alive(here)) spellOut(s.right);
    }
  }

  // while he types, the story line shrinks (never below 70%) until nothing sits under the keyboard (any text size)
  function fitTyping() {
    const line = $('#line'), row = $('.ip-row'), kb = $('.imp .kb');
    if (!line || !row || !kb) return;
    let f = 1;
    line.style.setProperty('--fit', '1');
    while (f > .7 && row.getBoundingClientRect().bottom > kb.getBoundingClientRect().top - 8) { f -= .05; line.style.setProperty('--fit', f.toFixed(2)); }
  }
  addEventListener('resize', () => { if (G.screen === 'imposter') fitTyping(); });

  /* ================= labels: the pigeon swapped two labels on the picture ================= */
  function caseLabels(c) {
    const lab = c.lab;
    const pair = shuf(lab.swap).slice(0, 2);
    const text = lab.spots.map(sp => sp.w === pair[0] ? pair[1] : sp.w === pair[1] ? pair[0] : sp.w);
    let sel = -1, tries = 0;
    $('#ib').innerHTML = `<div class="ip-case ip-labels">
  <div class="ip-head"><span class="caption">The pigeon swapped two labels on the map. Swap them back.</span></div>
  <div class="ip-mapwrap"><div class="ip-map" id="map">${IMP_ART.atlas()}${lab.spots.map((sp, i) => `<button class="ip-label" data-i="${i}" style="left:${(sp.x / 400 * 100).toFixed(2)}%;top:${(sp.y / 250 * 100).toFixed(2)}%"><i></i>${choiceHTML(text[i])}</button>`).join('')}</div>
    <span class="ip-peek map">${IMP_ART.pigeon(120)}</span></div>
  <p class="say" id="say">Tap a label to hear it. Tap two to swap them.</p>
  <div class="ip-reasons" id="reasons"></div>
  <div class="ip-next" id="nextRow"></div>
</div>`;
    const btns = $$('.ip-label');
    const idx = w => lab.spots.findIndex(sp => sp.w === w);
    btns.forEach(b => b.onclick = () => {
      if (R.shown || b.disabled) return;
      const i = +b.dataset.i;
      AUDIO.word(text[i]);
      if (sel < 0) { sel = i; b.classList.add('on'); return; }
      if (sel === i) { sel = -1; b.classList.remove('on'); return; }
      const a2 = sel; sel = -1;
      btns.forEach(x => x.classList.remove('on'));
      const want = new Set([idx(pair[0]), idx(pair[1])]);
      if (want.has(a2) && want.has(i)) return swapBack(tries === 0);
      tries++;
      [a2, i].forEach(k => { btns[k].classList.remove('wobble'); void btns[k].offsetWidth; btns[k].classList.add('wobble'); });
      AUDIO.play('wrong');
      if (tries >= 2) return swapBack(false, true);
      say('Not those two. Read each label and look where it sits.', 'no');
    });
    async function swapBack(first, shown) {
      R.shown = !!shown;
      const [p0, p1] = [idx(pair[0]), idx(pair[1])];
      text[p0] = pair[0]; text[p1] = pair[1];
      [p0, p1].forEach(k => { btns[k].innerHTML = `<i></i>${choiceHTML(text[k])}`; btns[k].classList.add('fixed', 'pop'); });
      btns.forEach(x => x.disabled = true);
      AUDIO.play(shown ? 'back' : 'right');
      if (!shown) { const p = centreOf(btns[p0]); FX.right(p.x, p.y); }
      const pk = $('.ip-peek.map'); if (pk) { pk.innerHTML = IMP_ART.pigeon(120, { flap: true }); pk.classList.add('flee'); }
      say(first ? 'Swapped back. The map is right again.' : shown ? 'Here they are, back where they belong.' : 'Swapped back.', first ? 'ok' : shown ? 'no' : 'ok');
      const lines = pair.map(w => ({ w, y: why(w) }));
      $('#reasons').innerHTML = lines.map(l => `<p>${wordHTML(l.w)}<span>${esc((weekWord(l.w) || {}).mean || l.y.text)}</span></p>`).join('');
      done(c, pair[0], first, shown ? tries : tries + 1);
      if (shown) nextButton(R.i >= R.qs.length - 1 ? 'Finish' : 'Next case');
      const here = R;
      await Promise.race([AUDIO.seq([300, ...lines.flatMap(l => [() => l.y.key ? AUDIO.line(l.y.key, (weekWord(l.w) || {}).mean || l.y.text) : true, 200])]), sleep(9000)]);
      if (alive(here) && !shown) thenNext(900);
    }
  }

  /* ---------- the round end: the game's own, with Run it back starting the Imposter again ---------- */
  function finish() {
    const here = R;
    G.roundEnd(R);
    const again = $('#again');
    if (again) again.onclick = () => { AUDIO.play('whoosh'); start(here.only ? { only: here.only } : {}); };
  }

  /* ---------- test hooks: solve or miss whatever is on screen ---------- */
  function cur() { return R && R.qs[R.i]; }
  function solve() {
    const c = cur(); if (!c) return 'none';
    if (c.kind === 'look') { $(`.ip-tile[data-w="${CSS.escape(c.item.a)}"]`).click(); return 'look'; }
    if (c.kind === 'swap') {
      const at = findToken(c.text, c.swap.right);
      const b = $$('.ip-tw')[at];
      if (!b.classList.contains('swapped') && !b.classList.contains('typing')) b.click();
      const t = $(`#fix .ip-tile[data-w="${CSS.escape(c.swap.right)}"]`);
      if (t) { t.click(); return 'swap-pick'; }
      c.swap.right.split('').forEach(k => document.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })));
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      return 'swap-type';
    }
    if (c.kind === 'labels') {
      const words = $$('.ip-label').map(b => b.textContent);
      const wrong = c.lab.spots.map((sp, i) => i).filter(i => words[i] !== c.lab.spots[i].w);
      wrong.forEach(i => $$('.ip-label')[i].click());
      return 'labels';
    }
  }
  function miss() {
    const c = cur(); if (!c) return 'none';
    if (c.kind === 'look') { const b = $$('.ip-tile').find(x => !x.disabled && x.dataset.w !== c.item.a); if (b) b.click(); return 'look-miss'; }
    if (c.kind === 'swap') {
      const at = findToken(c.text, c.swap.right);
      const b = $$('.ip-tw').find((x, i) => i !== at && !x.classList.contains('fits'));
      if (b && !$('.ip-tw.swapped') && !$('.ip-tw.typing')) { b.click(); return 'swap-find-miss'; }
      const t = $(`#fix .ip-tile[data-w="${CSS.escape(c.swap.wrong)}"]`);
      if (t) { t.click(); return 'swap-pick-miss'; }
      'zzz'.split('').forEach(k => document.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })));
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      return 'swap-type-miss';
    }
    if (c.kind === 'labels') {
      const right = new Set(c.lab.spots.map((sp, i) => i).filter(i => $$('.ip-label')[i].textContent !== c.lab.spots[i].w));
      const others = $$('.ip-label').map((b, i) => i).filter(i => !right.has(i));
      $$('.ip-label')[others[0]].click(); $$('.ip-label')[others[1]].click();
      return 'labels-miss';
    }
  }
  // every string the Imposter can show, for the spelling audit (tools/imposter_texts.cjs runs the same in Node)
  function texts() {
    const out = [];
    BANK().pairs.forEach(p => { p.items.forEach(it => { out.push(it.s.replace('_', '')); out.push(it.s.replace('_', it.a)); }); Object.values(p.why).forEach(t => out.push(t)); out.push(...p.words); });
    (DATA.looks || []).forEach(p => { p.items.forEach(it => { out.push(it.s.replace('_', ''), it.s.replace('_', it.a)); Object.values(it.oops || {}).forEach(t => out.push(t)); }); Object.values(p.why).forEach(t => out.push(t)); out.push(...p.words); });
    (DATA.swaps || []).forEach(s => { const t = storyLine(s.line); const toks = tokens(t), at = findToken(t, s.right); out.push(t, toks.map((x, i) => i === at ? swapInto(x, s.wrong) : x).join(' ')); });
    sentenceCases().forEach(c => { const toks = tokens(c.text), at = findToken(c.text, c.swap.right); out.push(c.text, toks.map((x, i) => i === at ? swapInto(x, c.swap.wrong) : x).join(' ')); });
    if (DATA.labels) DATA.labels.spots.forEach(sp => out.push(sp.w));
    if (WK) WK.words.forEach(w => out.push(w.mean));
    out.push(...LINES);
    return out;
  }
  // the game's own lines (kept here so the audit can read them)
  const LINES = ['The Imposter', 'Which word fits? The sentence decides.', 'Spot on. The pigeon is raging.', 'That’s the one.', 'Try another.', 'Try the other one.', 'It’s', 'Next case', 'Finish',
    'The pigeon swapped one word. Find it.', 'From the story', 'From this week’s words', 'Read it to me', 'That one fits. Read it again: one word doesn’t make sense.', 'Found it.', 'Here’s the swap.', 'Now type the word that fits.', 'Now put the right word back.',
    'That’s the pigeon’s word.', 'Not quite. Hear it, and try again.', 'Fixed. The pigeon is fuming.', 'Fixed.', 'Fixed. Here’s the line as it should be.', 'Here’s the line as it should be.', 'Fix!', 'Hear it',
    'The pigeon swapped two labels on the map. Swap them back.', 'Tap a label to hear it. Tap two to swap them.', 'Not those two. Read each label and look where it sits.', 'Swapped back. The map is right again.', 'Here they are, back where they belong.', 'Swapped back.',
    'Find the pigeon’s swaps. 6 cases.', 'Read the story first.', 'First goes in a row', 'FIRE', 'INFERNO'];

  Object.assign(IMPOSTER, { start, ready, solve, miss, texts, pickRound, sentenceCases, LINES });
  Object.defineProperty(IMPOSTER, 'cur', { get: cur }); // live, not copied once

  // ?imposter (or ?imposter=look|swap|labels) opens it straight from the home, for testing
  const q = location.search.match(/[?&]imposter(?:=(look|swap|labels))?/);
  if (q) {
    const go = () => (G.screen === 'home' ? start(q[1] ? { only: q[1] } : {}) : setTimeout(go, 200));
    setTimeout(go, 300);
  }
})();
