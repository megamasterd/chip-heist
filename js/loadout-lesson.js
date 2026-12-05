/* Gully's Chip Heist: Load out teaches a word he misses (brief 24, 24-10 A "The full lesson, four steps" and 24-11 A
   "Chunk sounds and sound buttons"; Rory 4 Dec 2026, 12:50). From his note: "if you get the word wrong, it doesn't
   really tell you what you get wrong ... Here's the sounds, put the sounds together. Look how the letters are going
   together". The mock he ruled on: mocks/loadout-teach.html on main.
   A miss opens the lock full screen, above the keyboard, in four steps (about 30 to 45 seconds):
     1 The dials: a dial a chunk. The chunks he got right click green; the rest spin blank with an orange ring. His go
       sits under each dial, lined up by the fewest changes: right letters on paper, a wrong one orange, a missing one an
       empty orange box, an extra one grey. No red cross.
     2 Crack the rest: each dial that didn't click, in order: the voice says that chunk's sound and he types just that
       chunk. A slip shows the chunk (the tricky bit boxed, its tip on a tag) and says it again, slowly then at speed,
       and he types it over the letters: it can't go wrong twice.
     3 Look and hear: the whole word in its dials, sound buttons under the letters (a dot under a one-letter sound, a line
       where letters make one sound), the tricky bit boxed with its tip. The voice says it chunk by chunk as each dial
       lights, then whole. A tap on a dial says that chunk.
     4 Cover it: the dials go blank; he types it whole, each dial clicking as its chunk goes in. Right, the shackle
       swings open. One slip: fix the bit that didn't click. Two: it's shown, and said chunk by chunk.
   Then it's back at the end of the round, from memory (js/loadout.js; what a right go then does is WEEK.COMEBACK).
   The voice says each chunk's sound (ck-<week>-<word>-<n>, recorded from the week's "say"), never letter names; a week
   without chunk clips has the whole word said slowly instead. No timer. Calm mode: no spin, shake or swing. Any number
   of chunks: the lock shrinks to fit the screen. Nothing is saved: the lesson's own typing is practice. */
(function () {
  const { $, $$, esc } = G;
  const pick = a => a[Math.random() * a.length | 0];
  const STEPS = ['The dials', 'Crack the rest', 'Look and hear', 'Cover it'];
  let L = null; // the lesson in hand: { w, go, box, was, right[], ops[], step, todo[], at, chunk, copy, tries, tok, done }

  /* ---------- his go against the word: the fewest changes, sorted into the word's chunks ---------- */
  function align(t, p) {
    const n = t.length, m = p.length, D = [];
    for (let i = 0; i <= n; i++) { D.push(new Array(m + 1).fill(0)); D[i][0] = i; }
    for (let j = 0; j <= m; j++) D[0][j] = j;
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) D[i][j] = Math.min(D[i - 1][j - 1] + (t[i - 1] === p[j - 1] ? 0 : 1), D[i - 1][j] + 1, D[i][j - 1] + 1);
    const ops = []; let i = n, j = m;
    while (i > 0 || j > 0) {
      if (i > 0 && j > 0 && D[i][j] === D[i - 1][j - 1] + (t[i - 1] === p[j - 1] ? 0 : 1)) { ops.unshift({ op: t[i - 1] === p[j - 1] ? 'm' : 's', t: t[i - 1], pi: j - 1 }); i--; j--; }
      else if (j > 0 && D[i][j] === D[i][j - 1] + 1) { ops.unshift({ op: 'd', t: '', pi: j - 1 }); j--; }
      else { ops.unshift({ op: 'i', t: t[i - 1], pi: null }); i--; }
    }
    return ops;
  }
  const endsOf = w => { let n = 0; return w.syl.map(s => (n += s.length)); };
  function byChunk(w, typed) {
    const ends = endsOf(w), ops = align(typed, w.plain), out = w.syl.map(() => ({ ops: [], right: true }));
    const chunkOf = pi => ends.findIndex(e => pi < e);
    let last = 0;
    ops.forEach((o, k) => {
      let c;
      if (o.pi != null) { c = chunkOf(o.pi); last = c; }
      else { const nx = ops.slice(k + 1).find(x => x.pi != null); c = nx ? chunkOf(nx.pi) : last; }
      out[c].ops.push(o); if (o.op !== 'm') out[c].right = false;
    });
    return out;
  }
  // how many chunks of the word are typed right, in order, from the start
  const countIn = (w, t) => { const ends = endsOf(w); let n = 0; for (let i = 0; i < ends.length; i++) { if (t.length >= ends[i] && t.slice(0, ends[i]) === w.plain.slice(0, ends[i])) n = i + 1; else break; } return n; };

  /* ---------- the sounds (24-11): a chunk's own clip, else the whole word slowly; never letter names ---------- */
  const ckey = (w, i) => `ck-${WEEK.cur.id}-${AUDIO.slug(w.plain)}-${i}`;
  const hasChunks = w => AUDIO.has(ckey(w, 0));
  async function sayChunk(w, i, slow = false) { if (await AUDIO.line(ckey(w, i), '', { slow })) return; await AUDIO.word(w.plain, { slow: true }); }
  const sayWord = (w, slow = false) => AUDIO.word(w.plain, { slow });
  async function sayInChunks(w) {
    const tok = L && L.tok;
    if (hasChunks(w)) for (let i = 0; i < w.syl.length; i++) { if (!L || L.tok !== tok) return; lit(i, true); await sayChunk(w, i); lit(i, false); await wait(150); }
    if (!L || L.tok !== tok) return; await wait(200); await sayWord(w);
  }
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const lit = (i, on) => { const d = $$('#lsDials .ls-dial')[i]; if (d) d.classList.toggle('lit', on); };

  /* ---------- drawing ---------- */
  // a chunk's letters, in its sounds (for the sound buttons) and with the tricky bit boxed
  function chunkHTML(w, i) {
    const ends = endsOf(w), start = ends[i] - w.syl[i].length;
    const sounds = w.snd ? w.snd[i] : [...w.syl[i]];
    let at = start;
    return sounds.map(g => {
      const h = `<span class="snd${g.length > 1 ? ' many' : ''}">${[...g].map((ch, k) => `<span class="g${w.tricky.has(at + k) ? ' tr' : ''}">${esc(ch)}</span>`).join('')}</span>`;
      at += g.length; return h;
    }).join('');
  }
  function dialHTML(i, mode, cls = '') {
    const w = L.w, even = i % 2 === 1 ? ' even' : '';
    let inner = '';
    if (mode === 'letters') inner = chunkHTML(w, i);
    else if (mode === 'slots' || mode === 'ghost') {
      const t = L.chunk || '';
      inner = [...w.syl[i]].map((ch, k) => `<span class="slot2${k === t.length ? ' next' : ''}${mode === 'ghost' ? ' ghost' + (k < t.length ? ' done' : '') : ''}">${k < t.length ? esc(t[k]) : mode === 'ghost' ? esc(ch) : ''}</span>`).join('');
    }
    return `<button class="ls-dial${even}${cls ? ' ' + cls : ''}" data-i="${i}" style="width:${Math.max(120, w.syl[i].length * 52 + 36)}px" aria-label="${mode === 'letters' ? esc(w.syl[i]) : `Chunk ${i + 1}`}">${inner}</button>`;
  }
  function drawDials(modes, cls = []) {
    const box = $('#lsDials'); if (!box) return;
    box.innerHTML = L.w.syl.map((c, i) => dialHTML(i, modes[i], cls[i])).join('');
    $$('#lsDials .ls-dial').forEach(d => d.onclick = () => { if (L && L.step === 3) { AUDIO.stop(); hearOne(+d.dataset.i); } });
    fit();
  }
  // any number of chunks: the lock shrinks to fit the screen (its letters stay far above the reading size)
  function fit() {
    const lock = $('#lsLock'), dials = $('#lsDials'), room = $('#loLesson');
    if (!lock || !dials || !room) return;
    const kbEl = $('#loKb'); room.style.bottom = (kbEl ? kbEl.offsetHeight : 0) + 'px'; // full screen above the keyboard
    lock.style.setProperty('--lz', '1');
    const k = Math.min(1, (room.clientWidth - 40) / Math.max(1, lock.scrollWidth), (room.clientHeight - 200) / Math.max(1, lock.scrollHeight));
    lock.style.setProperty('--lz', Math.max(.5, k).toFixed(3));
  }
  function drawSteps() { const s = $('#lsSteps'); if (s) s.innerHTML = STEPS.map((x, i) => `<span class="${i + 1 === L.step ? 'now' : i + 1 < L.step ? 'done' : ''}"><b>${i + 1 < L.step ? '✓' : i + 1}</b>${esc(x)}</span>`).join(''); }
  const sayLine = h => { const b = $('#lsSay'); if (b) b.innerHTML = h; };
  function acts(list) {
    const box = $('#lsActs'); if (!box) return;
    box.innerHTML = list.map((a, i) => `<button class="btn${a.alt ? '' : ' yel'} ls-act" data-i="${i}">${a.icon || ''}<span>${esc(a.label)}</span></button>`).join('');
    $$('#lsActs .ls-act').forEach(b => b.onclick = () => { AUDIO.play('tap'); list[+b.dataset.i].go(); });
    L.acts = list;
  }

  /* ---------- the lesson ---------- */
  // box: the Load out's typing box (brief 27, js/keyboard.js); Cover it borrows it, and it goes back on close
  function open({ w, go, done, box }) {
    close(false);
    const res = byChunk(w, go.toLowerCase());
    L = { w, go, box: box || null, was: null, right: res.map(c => c.right), ops: res, step: 1, todo: [], at: -1, chunk: '', copy: false, tries: 0, tok: 0, done, clicked: 0 };
    const host = $('.play.lo'); if (!host) return;
    const gully = ART.withLook('noir', () => ART.gully(150, '20 -20 380 440'));
    host.insertAdjacentHTML('beforeend', `<div class="lo-lesson" id="loLesson" role="dialog" aria-label="The lock">
  <div class="ls-steps" id="lsSteps"></div>
  <div class="ls-lock" id="lsLock"><div class="ls-shackle" aria-hidden="true"></div><div class="ls-body"><div class="ls-dials" id="lsDials"></div><div class="ls-mine" id="lsMine"></div><div class="ls-tip" id="lsTip"></div><div class="ls-typed kb-band" id="lsTyped"></div></div></div>
  <div class="ls-g">${gully}</div><div class="bubble ls-say" id="lsSay"></div>
  <div class="ls-acts" id="lsActs"></div></div>`);
    host.classList.add('lesson-on'); // the room underneath is out of sight while the lock is open
    if (!G.calm()) requestAnimationFrame(() => { const e = $('#loLesson'); if (e) e.classList.add('in'); });
    addEventListener('resize', fit);
    stepDials();
  }
  function close(callDone = true) {
    if (L && L.box && L.was) { L.box.attach(L.was); L.was = null; } // the typing box goes back to the Load out's line
    removeEventListener('resize', fit);
    const e = $('#loLesson'); if (e) e.remove();
    const host = $('.play.lo'); if (host) host.classList.remove('lesson-on');
    const d = L && L.done; L = null;
    if (callDone && d) d();
  }
  // 1 The dials: what went in right clicks; what didn't spins blank. His go sits under, chunk by chunk.
  async function stepDials() {
    const w = L.w, tok = ++L.tok;
    L.step = 1; drawSteps(); acts([]); $('#lsTip').classList.remove('on'); $('#lsTyped').classList.remove('on');
    drawDials(w.syl.map(() => 'blank'), w.syl.map(() => 'spin'));
    $('#lsMine').innerHTML = ''; sayLine('Let’s see what went in.');
    sayWord(w);
    await wait(G.calm() ? 200 : 900); if (!L || L.tok !== tok) return;
    const modes = w.syl.map(() => 'blank'), cls = w.syl.map(() => 'spin');
    for (let i = 0; i < w.syl.length; i++) {
      if (L.right[i]) { modes[i] = 'letters'; cls[i] = 'in'; AUDIO.play('tile', { vol: .7 }); } else cls[i] = 'bad';
      drawDials(modes, cls); await wait(G.calm() ? 60 : 480); if (!L || L.tok !== tok) return;
    }
    $('#lsMine').innerHTML = L.ops.map((c, i) => {
      const d = $$('#lsDials .ls-dial')[i], wd = d ? d.offsetWidth : 120;
      return `<div class="ch" style="width:${wd}px">${c.ops.map(o => o.op === 'm' ? `<span class="l${L.right[i] ? ' ok' : ''}">${esc(o.t)}</span>` : o.op === 's' ? `<span class="l x">${esc(o.t)}</span>` : o.op === 'd' ? '<span class="l gap" aria-label="a letter missing"></span>' : `<span class="l ex">${esc(o.t)}</span>`).join('')}</div>`;
    }).join('');
    fit();
    const n = w.syl.length, k = L.right.filter(Boolean).length, inB = w.syl.filter((c, i) => L.right[i]).map(c => `<b>${esc(c)}</b>`);
    const bits = inB.length > 1 ? `${inB.slice(0, -1).join(', ')} and ${inB[inB.length - 1]}` : inB.join(''); // in, ter, na and al
    sayLine(k === 0 ? 'Locked tight. One dial at a time, then.' : `${bits} ${k > 1 ? 'are' : 'is'} in. ${n - k === 1 ? 'One dial' : `${n - k} dials`} to crack.`);
    acts([{ label: 'Crack it', go: stepCrack }]);
  }
  // 2 Crack the rest: each dial that didn't click, in order: hear its chunk, type it
  function stepCrack() {
    L.tok++; L.step = 2; drawSteps(); acts([]); $('#lsMine').innerHTML = ''; $('#lsTip').classList.remove('on');
    L.todo = L.w.syl.map((c, i) => i).filter(i => !L.right[i]);
    nextDial();
  }
  const crackModes = () => L.w.syl.map((c, i) => L.right[i] ? 'letters' : i === L.at ? (L.copy ? 'ghost' : 'slots') : 'blank');
  const crackCls = () => L.w.syl.map((c, i) => L.right[i] ? 'in' : i === L.at ? 'now' : '');
  function nextDial() {
    if (!L.todo.length) { L.at = -1; drawDials(crackModes(), crackCls()); sayLine('Every dial in. Now have a proper look.'); AUDIO.play('right', { vol: .6 }); const tok = L.tok; setTimeout(() => { if (L && L.tok === tok && L.step === 2) stepLook(); }, 1200); return; }
    L.at = L.todo.shift(); L.chunk = ''; L.copy = false;
    drawDials(crackModes(), crackCls());
    sayLine(`Hear it: <b>${esc(L.w.syl[L.at])}</b>. Type that bit.`);
    sayChunk(L.w, L.at);
  }
  async function chunkDone() {
    const w = L.w, i = L.at, want = w.syl[i], tok = L.tok;
    if (L.chunk === want) { L.right[i] = true; AUDIO.play('tile', { vol: .8 }); L.at = -1; drawDials(crackModes(), crackCls()); await wait(600); if (L && L.tok === tok) nextDial(); return; }
    AUDIO.play('wrong', { vol: .5 });
    const d = $$('#lsDials .ls-dial')[i]; if (d) d.classList.add('bad'); await wait(450); if (!L || L.tok !== tok) return;
    // shown, and said in its sound (never letter names), with its tip; then he types it over the letters
    L.copy = true; L.chunk = '';
    $('#lsDials').innerHTML = w.syl.map((c, k) => k === i ? dialHTML(k, 'letters', 'now') : dialHTML(k, crackModes()[k], crackCls()[k])).join('');
    fit();
    const ends = endsOf(w), start = ends[i] - want.length, tipHere = w.tip && [...w.tricky].some(x => x >= start && x < ends[i]);
    if (tipHere) { $('#lsTip').innerHTML = tipHTML(w); $('#lsTip').classList.add('on'); }
    sayLine(`Here it is: <b>${esc(want)}</b>. Type it over the letters.`);
    await sayChunk(w, i, true); await wait(150); if (!L || L.tok !== tok) return; await sayChunk(w, i);
    if (L && L.tok === tok && L.at === i) drawDials(crackModes(), crackCls());
  }
  const tipHTML = w => `<span>${esc(w.tip)}</span>`;
  // 3 Look and hear: the whole word in its chunks, sound buttons, the tricky bit boxed, its tip. Tap a dial to hear it.
  function stepLook() {
    L.tok++; L.step = 3; drawSteps(); L.at = -1;
    $('#lsDials').classList.toggle('buttons', !!L.w.snd);
    drawDials(L.w.syl.map(() => 'letters'));
    if (L.w.tip) { $('#lsTip').innerHTML = tipHTML(L.w); $('#lsTip').classList.add('on'); } else $('#lsTip').classList.remove('on');
    fit();
    sayLine(L.w.tricky.size ? 'Tap a dial to hear it. The <span class="tr">pink box</span> is the sneaky bit.' : L.w.snd ? 'Tap a dial to hear it. Dots and lines are its sounds.' : 'Tap a dial to hear it.');
    acts([{ label: 'Hear it in chunks', alt: true, icon: ART.I.speaker || '', go: () => { AUDIO.stop(); sayInChunks(L.w); } }, { label: 'Cover it', go: stepCover }]);
    sayInChunks(L.w);
  }
  async function hearOne(i) { lit(i, true); await sayChunk(L.w, i); lit(i, false); }
  // 4 Cover it: the dials go blank; he types it whole; they click in order as each chunk goes in
  function stepCover() {
    AUDIO.stop();
    L.tok++; L.step = 4; drawSteps(); L.tries = 0; L.clicked = 0;
    $('#lsDials').classList.remove('buttons'); $('#lsTip').classList.remove('on');
    drawDials(L.w.syl.map(() => 'blank'));
    sayLine('Covered. Now crack it whole, then Fire.');
    acts([]); $('#lsTyped').classList.add('on');
    // he types it in the typing box (brief 27): the lock stays bright in the focus, the rest of the lesson dims
    if (L.box) {
      L.box.word(null);
      if (!L.was) L.was = L.box.attach({ line: $('#lsTyped'), screen: $('#loLesson'), lift: [$('#lsLock')], onChange: drawCover, onFocus: () => requestAnimationFrame(fit) });
      L.box.word(L.w, { max: 18 });
    }
    sayWord(L.w);
  }
  const typed = () => (L && L.box ? L.box.text : '');
  function drawCover() {
    if (!L || L.step !== 4) return;
    const n = countIn(L.w, typed());
    if (n > L.clicked) AUDIO.play('tile', { vol: .8 }); L.clicked = n;
    drawDials(L.w.syl.map((c, i) => i < n ? 'letters' : 'blank'), L.w.syl.map((c, i) => i < n ? 'in' : ''));
  }
  async function coverFire() {
    if (!typed()) return;
    L.tries++;
    const tok = L.tok;
    if (typed() === L.w.plain.toLowerCase()) {
      L.box.light(); // its chunks light up (27-2 A)
      drawDials(L.w.syl.map(() => 'letters'), L.w.syl.map(() => 'in'));
      $('#lsLock').classList.add('open'); $('#loLesson').classList.add('cracked'); AUDIO.play('right');
      sayLine('Cracked it. It’s back at the end of the round, cold.');
      sayWord(L.w);
      L.step = 5; acts([{ label: 'Next word', go: () => close() }]);
      return;
    }
    AUDIO.play('wrong', { vol: .5 });
    if (L.tries < 2) {
      sayLine('Nearly. Fix the bit that didn’t click, then Fire.');
      const n = countIn(L.w, typed()); $$('#lsDials .ls-dial').forEach((d, i) => { if (i >= n) d.classList.add('bad'); });
      return;
    }
    // two slips: shown, and said chunk by chunk (never letter names)
    drawDials(L.w.syl.map(() => 'letters'));
    sayLine(`Here it is: <b>${esc(L.w.plain)}</b>. It’s back at the end of the round.`);
    L.step = 5; acts([{ label: 'Next word', go: () => close() }]);
    await sayInChunks(L.w);
  }

  /* ---------- the keyboard (Load out's own, passed on while the lesson is open) ----------
     key(k) answers true when the lesson has dealt with it; at Cover it the typing box types (brief 27). back(held)
     answers for a held delete ('more': it may take another letter): a chunk's dial empties at most; at Cover it, the box. */
  function key(k) {
    if (!L) return true;
    if (L.step === 2 && L.at >= 0) {
      if (L.chunk.length >= L.w.syl[L.at].length) return true;
      L.chunk += k; drawDials(crackModes(), crackCls());
      if (L.chunk.length === L.w.syl[L.at].length) setTimeout(() => { if (L && L.step === 2) chunkDone(); }, 250);
      return true;
    }
    return !(L.step === 4 && L.box);
  }
  function back() {
    if (!L) return '';
    if (L.step === 2 && L.at >= 0) { L.chunk = L.chunk.slice(0, -1); drawDials(crackModes(), crackCls()); return L.chunk ? 'more' : ''; }
    if (L.step === 4 && L.box) return undefined;
    return '';
  }
  function fire() {
    if (!L) return;
    if (L.step === 4) return coverFire();
    if (L.acts && L.acts.length) L.acts[L.acts.length - 1].go(); // Fire does the step's main button (Crack it, Cover it, Next word)
  }
  function hear() {
    if (!L) return;
    if (L.step === 2 && L.at >= 0) return sayChunk(L.w, L.at);
    if (L.step === 3) { AUDIO.stop(); return sayInChunks(L.w); }
    return sayWord(L.w);
  }

  window.LESSON = { open, close, key, back, fire, hear, byChunk, countIn, get on() { return !!L; }, get L() { return L; } };
})();
