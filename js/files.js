/* Gully's Chip Heist: Villain Files (brief 12, Rory's rulings 3 Dec: every pick).
   A growing wall of case files. Each villain is a file to read, then a case to crack:
   - The wall: a folder each, with its mugshot and stamps (New, Cracked, Caught); next week's file shows as Classified.
   - A file: the mugshot and facts (the weakness blacked out until it's cracked), and the file in 3 short pages.
     Read it to me reads the page shown, with a bar on the line being read, and waits for Next (brief 10's way).
     Tap any word to hear it; the week's words are in colour and show their chunks and meaning.
   - Crack the case: 3 questions. Pick the answer from three real ones, then tap the line in the file that proves it.
     A wrong answer: "Not quite. Look at page N." with that page shown. A wrong line twice: the proof is shown.
   - Case cracked: the stamp, the weakness revealed, and the first time, 5 chips for each question he got right first
     go, answer and proof (brief 23-1: closing a case pays nothing on its own; all three right is the old 15).
   - Caught (Rory's 12-5): beating a week's Boss stamps that week's file, and Grumblor's (he is the Boss).
   Files that aren't tied to a week are game/villains/files.js; each week's own is weeks/<id>/villain.js, loaded here.
   Saved on this device only: gullyFiles { <id>: { read, cracked } }. Answers go in gullyLog as game "files".
   Drawings: js/villain-art.js (VART), kept apart so the noir study can re-light them. */
(function () {
  const { $, $$, esc, toast } = G;
  const I = ART.I;
  const D = window.GCH_FILES || { lines: {}, files: [] };
  const CHIPS = 5; // a question right first go: the answer and its proof line, no slips
  let files = [], tok = 0, readGen = 0, reading = false;

  const load = src => new Promise(res => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = res; document.head.appendChild(s); });
  const today = () => (window.WEEK && WEEK.today ? WEEK.today() : new Date().toISOString().slice(0, 10));
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } };
  const saved = () => read('gullyFiles', {});
  const save = v => { try { localStorage.setItem('gullyFiles', JSON.stringify(v)); } catch (e) { /* private mode */ } };
  const pad = n => String(n).padStart(2, '0');
  const say = (key, text) => AUDIO.line(key, text);
  const L = k => say('vf-l-' + k, D.lines[k]);

  /* ---------- the files: the newest week's first, then the rest by case number, Gold's old record last ---------- */
  async function allFiles() {
    // the weeks in school-week order, this week last, none still waiting for its start day (brief 16: WEEK's own order)
    const ids = window.WEEK && WEEK.ready ? (await WEEK.ready, WEEK.ids) : (window.GCH_WEEK_IDS || []);
    const W = window.GCH_WEEKS || (window.GCH_WEEKS = {});
    for (const id of ids) {
      if (W[id] && 'villain' in W[id]) continue;
      if (window.WEEK && WEEK.weeks[id] && WEEK.weeks[id].light) { W[id] = W[id] || {}; W[id].villain = null; continue; } // a catch-up week has no file
      await load(`weeks/${id}/villain.js`);
      W[id] = W[id] || {};
      if (!('villain' in W[id])) W[id].villain = null;
    }
    // a villain drawn from its week's Boss (art "boss:<id>", brief 16) needs that week's Boss file
    for (const id of ids) if (W[id] && W[id].villain && /^boss:/.test(W[id].villain.art || '') && window.WEEK && WEEK.extras) await WEEK.extras(id);
    const weekly = ids.slice().reverse().map(id => W[id] && W[id].villain ? Object.assign({}, W[id].villain, { week: id }) : null).filter(Boolean);
    const newest = ids.length && W[ids[ids.length - 1]] && W[ids[ids.length - 1]].villain ? weekly[0] : null;
    const rest = D.files.filter(f => !f.bonus).concat(weekly.filter(f => f !== newest)).sort((a, b) => a.case - b.case);
    return (newest ? [Object.assign(newest, { newest: true })] : []).concat(rest, D.files.filter(f => f.bonus));
  }
  const byId = id => files.find(f => f.id === id);
  const lines = f => f.pages.flat();
  const pageOf = (f, n) => { let c = 0; for (let p = 0; p < f.pages.length; p++) { c += f.pages[p].length; if (n < c) return p; } return 0; };
  const firstLine = (f, p) => f.pages.slice(0, p).reduce((s, pg) => s + pg.length, 0);
  const title = f => f.bonus ? f.name : `Case ${pad(f.case)}: ${f.name}`;

  // Caught: the week's Boss beaten (that week's file), or any Boss beaten (Grumblor's, since he is the Boss)
  const ownBoss = id => ((((window.GCH_WEEKS || {})[id] || {}).words || {}).files || []).includes('boss');
  function caught(f) {
    const ladder = read('gullyLadder', {});
    if (f.week) return !!(ladder[f.week] || {}).boss;
    // Grumblor's own file: a week he stood in for as the Boss (a week without its own Boss, brief 16) beaten
    if (f.id === 'grumblor') return Object.entries(ladder).some(([id, w]) => w && w.boss && !ownBoss(id));
    return false;
  }

  /* ---------- the week's words in a line: coloured, and a tap shows their chunks ---------- */
  const weekWords = () => Object.values((window.WEEK && WEEK.weeks) || {}).flatMap(w => w.words);
  function weekWord(token) {
    const t = token.toLowerCase().replace(/[^a-z]/g, '');
    return weekWords().find(w => t === w.plain || t === w.plain + 's' || t === w.plain + 'es' || t === w.plain.replace(/y$/, 'ies'));
  }
  const lineHTML = (text, n) => `<p class="vf-ln" data-n="${n}">${text.split(' ').map(tk => {
    const ww = weekWord(tk);
    return `<span class="w${ww ? ' ww' : ''}"${ww ? ` data-ww="${esc(ww.plain)}"` : ''}>${esc(tk)}</span>`;
  }).join(' ')}</p>`;
  function chunksHTML(w) {
    let i = 0;
    return `<span class="word">${w.syl.map(s => { let h = '', open = false; for (const ch of s) { const t = w.tricky.has(i++); if (t && !open) { h += '<span class="tr">'; open = true; } if (!t && open) { h += '</span>'; open = false; } h += esc(ch); } return `<span class="c">${h}${open ? '</span>' : ''}</span>`; }).join('')}</span>`;
  }
  // tapping a word: hear it; a week's word also shows its chunks, its tip and what it means
  function wordTaps(box, pop) {
    box.addEventListener('pointerdown', e => {
      const w = e.target.closest('.w');
      if (pop) pop.hidden = true;
      if (!w) return;
      stopReading();
      w.classList.add('tap'); setTimeout(() => w.classList.remove('tap'), 600);
      const ww = w.dataset.ww && weekWords().find(x => x.plain === w.dataset.ww);
      if (ww && pop) {
        pop.innerHTML = `<span class="pw">${chunksHTML(ww)}</span>${ww.tip ? `<span class="ptip">${esc(ww.tip)}</span>` : ''}${ww.mean ? `<span class="pmean">${esc(ww.mean)}</span>` : ''}`;
        const r = w.getBoundingClientRect(), b = pop.parentElement.getBoundingClientRect();
        pop.hidden = false;
        pop.style.left = Math.max(8, Math.min(b.width - pop.offsetWidth - 8, r.left - b.left - 20)) + 'px';
        pop.style.top = (r.bottom - b.top + 10 + pop.offsetHeight > b.height ? r.top - b.top - pop.offsetHeight - 10 : r.bottom - b.top + 10) + 'px';
      }
      AUDIO.word(ww ? ww.plain : window.GCH_W.storyWord(w.textContent));
    });
  }

  /* ---------- the facts card ---------- */
  const facts = (f, open) => `<div class="vf-facts"><div><span>Known for</span><b>${esc(f.facts.known)}</b></div><div><span>Seen</span><b>${esc(f.facts.seen)}</b></div><div><span>Weakness</span>${open ? `<b class="vf-reveal">${esc(f.facts.weakness)}</b>` : '<b class="vf-redact" aria-label="Not cracked yet"><i></i></b>'}</div></div>`;
  const stamp = (t, cls = '') => `<span class="vf-stamp ${cls}">${esc(t)}</span>`;

  /* ================================================================ the wall */
  async function open() {
    if (AUDIO.loadBank) AUDIO.loadBank('villains/voice');
    files = await allFiles();
    wall();
  }
  const WALL_LINES = ['Every villain has a weakness. Find it.', 'Read the file. Crack the case. Then gloat.', 'One goat on probation. Keep an eye on him.'];
  function wall() {
    stopReading();
    const st = saved();
    const card = f => {
      const s = st[f.id] || {};
      const note = f.bonus ? 'Old record · on probation' : s.cracked ? `Weakness: ${f.facts.weakness}` : f.newest && !s.read ? 'New this week' : 'Not cracked yet';
      const stamps = (f.newest && !s.read ? stamp('New', 'new') : '') + (s.cracked ? stamp('Cracked') : '') + (caught(f) ? stamp('Caught', 'caught') : '');
      return `<button class="vf-card${f.bonus ? ' bonus' : ''}" data-f="${esc(f.id)}"><span class="vf-mug">${VART.mug(f.art, f.bonus ? null : f.case, 170)}${stamps}</span><span class="vf-ci"><b>${esc(f.name)}</b><span>${esc(note)}</span></span></button>`;
    };
    G.show('story', `<div class="play vf"><div class="bgnight"></div>
  <div class="topbar">${G.backBtn()}<span class="title">Villain Files</span><span class="tright" style="margin-left:auto">${G.pill()}</span></div>
  <div class="body vf-wall"><p class="vf-sub">Read a file. Crack the case. Find their weakness.</p>
   <div class="vf-grid">${files.map(card).join('')}<div class="vf-card lock"><span class="vf-mug">${VART.mug('lock', null, 170)}</span><span class="vf-ci"><b>Classified</b><span>Opens next week</span></span></div></div>
   <div class="vf-gb"><span class="vf-gg">${ART.gully(140, '40 10 340 256')}</span><span class="vf-bub">${esc(G.pickOne(WALL_LINES))}</span></div></div></div>`);
    NAV.here('files', null, () => G.home()); // a step from the home (brief 20)
    $$('.vf-card[data-f]').forEach(b => b.onclick = () => { AUDIO.play('whoosh'); file(b.dataset.f, 0); });
  }

  /* ================================================================ a file */
  function file(id, page) {
    const f = byId(id);
    if (!f) return wall();
    const st = saved(), s = st[id] || (st[id] = {});
    if (!s.read) { s.read = today(); save(st); }
    stopReading();
    const last = page >= f.pages.length - 1, n0 = firstLine(f, page);
    G.show('story', `<div class="play vf"><div class="bgnight"></div>
  <div class="topbar">${G.backBtn()}<span class="title">${esc(title(f))}</span><span class="tright" style="margin-left:auto">${G.pill()}</span></div>
  <div class="body vf-file">
   <div class="vf-left"><span class="vf-mug big">${VART.mug(f.art, f.bonus ? null : f.case, 300)}</span>${facts(f, !!s.cracked)}</div>
   <div class="vf-paper">
    <div class="vf-ph"><span class="vf-pn">Page ${page + 1} of ${f.pages.length}</span><span class="vf-rb"><button class="btn yel small" id="vfRead">${I.speaker}<span>Read it to me</span></button><button class="btn small" id="vfStop" hidden>Stop</button></span></div>
    <div class="vf-text" id="vfText">${f.pages[page].map((t, i) => lineHTML(t, n0 + i)).join('')}</div>
    <div class="vf-nav"><button class="btn big" id="vfPrev"${page === 0 ? ' disabled' : ''}>${I.prev}<span>Back</span></button><button class="btn ${last ? 'hot' : 'yel'} big" id="vfNext">${last ? (s.cracked ? 'Crack it again' : 'Crack the case') : 'Next page'}</button></div>
    <p class="vf-hint">${weekWords().length ? 'Coloured words are this week’s. ' : ''}Tap any word to hear it.</p>
    <div class="rdpop vf-pop" id="vfPop" hidden></div>
   </div></div></div>`);
    tok = G.tok;
    NAV.here('file', 'files', () => wall()); // a step up from the wall; turning its pages isn't a step
    $('#vfRead').onclick = () => readPage(f, page);
    $('#vfStop').onclick = stopReading;
    $('#vfPrev').onclick = () => { AUDIO.play('tap'); file(id, page - 1); };
    $('#vfNext').onclick = () => { AUDIO.play(last ? 'whoosh' : 'tap'); if (last) crack(id, 0); else file(id, page + 1); };
    wordTaps($('#vfText'), $('#vfPop'));
  }
  async function readPage(f, page) {
    stopReading();
    reading = true;
    const mine = ++readGen, n0 = firstLine(f, page);
    $('#vfRead').hidden = true; $('#vfStop').hidden = false;
    for (let i = 0; i < f.pages[page].length; i++) {
      if (!reading || mine !== readGen || G.tok !== tok) return;
      $$('#vfText .vf-ln').forEach(l => l.classList.toggle('hl', +l.dataset.n === n0 + i));
      await say(`vf-${f.id}-${n0 + i}`, f.pages[page][i]);
      if (!reading || mine !== readGen || G.tok !== tok) return;
      await AUDIO.wait(300);
    }
    stopReading();   // the page is read: it waits for Next
  }
  function stopReading() {
    reading = false; readGen++;
    AUDIO.stop();
    if ($('#vfRead')) { $('#vfRead').hidden = false; $('#vfStop').hidden = true; }
    $$('#vfText .vf-ln.hl').forEach(l => l.classList.remove('hl'));
  }

  /* ================================================================ crack the case */
  function crack(id, k, run = { first: 0 }) {
    const f = byId(id), q = f.questions[k];
    const R = { aTries: 0, pTries: 0, step: 'answer' };
    const order = G.shuf([0, 1, 2]);
    const all = lines(f);
    G.show('story', `<div class="play vf"><div class="bgnight"></div>
  <div class="topbar">${G.backBtn()}<span class="title">Crack the case</span><span class="tright" style="margin-left:auto">${G.pill()}</span></div>
  <div class="body vf-crack">
   <div class="vf-q"><span class="vf-qn">${esc(title(f))} · Question ${k + 1} of ${f.questions.length}</span><b id="vfQ">${esc(q.q)}</b></div>
   <div class="vf-qrow"><button class="btn yel small" id="vfHear">${I.speaker}<span>Hear it</span></button><span class="vf-say" id="vfSay"></span></div>
   <div class="vf-opts" id="vfOpts">${order.map(j => `<button class="vf-opt" data-j="${j}">${esc(q.a[j])}</button>`).join('')}</div>
   <div class="vf-peek" id="vfPeek" hidden></div>
   <div class="vf-lines" id="vfLines" hidden>${all.map((l, n) => `<button class="vf-pl" data-n="${n}"><span class="vf-pg">Page ${pageOf(f, n) + 1}</span><span class="vf-lt">${esc(l)}</span></button>`).join('')}</div>
   <div class="vf-act" id="vfAct"></div>
  </div></div>`);
    const tell = (text, cls) => { const s = $('#vfSay'); s.textContent = text; s.className = 'vf-say ' + (cls || ''); };
    // a step up from the file, back to its last page; and a round from the first question to Case closed (brief 20)
    NAV.here('crack', 'file', () => file(id, f.pages.length - 1));
    if (k === 0) NAV.round(true, { pause: () => AUDIO.stop() });
    $('#vfHear').onclick = () => AUDIO.seq([() => say(`vf-${f.id}-q${k + 1}`, q.q), ...(R.step === 'answer' ? order.flatMap(j => [250, () => say(`vf-${f.id}-q${k + 1}-a${j}`, q.a[j])]) : [250, () => L('prove')])]);
    $$('#vfOpts .vf-opt').forEach(b => b.onclick = () => {
      if (R.step !== 'answer' || b.disabled) return;
      const j = +b.dataset.j;
      if (j === 0) {
        R.step = 'proof';
        b.classList.add('on'); AUDIO.play('right');
        $$('#vfOpts .vf-opt').forEach(x => { if (x !== b) x.disabled = true; });
        $('#vfPeek').hidden = true;
        tell(D.lines.prove, 'go');
        $('#vfLines').hidden = false;
        L('prove');
      } else {
        R.aTries++;
        b.disabled = true; b.classList.add('no'); AUDIO.play('wrong');
        const p = pageOf(f, q.proof[0]);
        tell(D.lines['page' + (p + 1)], 'no');
        const peek = $('#vfPeek'), n0 = firstLine(f, p);
        peek.innerHTML = `<span class="vf-pg">Page ${p + 1}</span>${f.pages[p].map((t, i) => lineHTML(t, n0 + i)).join('')}`;
        peek.hidden = false;
        L('page' + (p + 1));
      }
    });
    wordTaps($('#vfPeek'), null);
    $$('#vfLines .vf-pl').forEach(b => b.onclick = () => {
      if (R.step !== 'proof' || b.disabled) return;
      const n = +b.dataset.n;
      if (q.proof.includes(n)) { b.classList.add('right'); AUDIO.play('right'); tell(D.lines.proof, 'ok'); L('proof'); done(true); return; }
      R.pTries++;
      b.disabled = true; b.classList.add('no', 'wobble'); AUDIO.play('wrong');
      if (R.pTries >= 2) {
        const right = $(`#vfLines .vf-pl[data-n="${q.proof[0]}"]`);
        right.classList.add('right', 'shown');
        tell(D.lines.shown, 'ok'); L('shown'); done(false);
      } else { tell(D.lines.nope, 'no'); L('nope'); }
    });
    function done() {
      R.step = 'done';
      $$('#vfLines .vf-pl').forEach(x => { x.disabled = true; });
      const first = R.aTries === 0 && R.pTries === 0;
      if (first) run.first++;
      STORE.logAnswer('files', `${f.id} q${k + 1}`, first, R.aTries + R.pTries + 1, 0, f.week || '');
      STORE.stamp();
      const lastQ = k >= f.questions.length - 1;
      $('#vfAct').innerHTML = `<button class="btn hot big" id="vfGo">${lastQ ? 'Close the case' : 'Next question'}</button>`;
      $('#vfGo').onclick = () => { AUDIO.stop(); AUDIO.play('whoosh'); if (lastQ) closed(id, run); else crack(id, k + 1, run); };
    }
  }

  /* ================================================================ case cracked */
  function closed(id, run) {
    const f = byId(id), st = saved(), s = st[id] || (st[id] = {});
    const firstTime = !s.cracked, pay = firstTime ? CHIPS * run.first : 0;
    if (firstTime) { s.cracked = today(); save(st); if (pay) G.addChips(pay); }
    const n = f.questions.length, c = caught(f);
    G.show('story', `<div class="play vf"><div class="bgnight"></div>
  <div class="topbar">${G.backBtn()}<span class="title">${esc(title(f))}</span><span class="tright" style="margin-left:auto">${G.pill()}</span></div>
  <div class="body vf-file">
   <div class="vf-left"><span class="vf-mug big">${VART.mug(f.art, f.bonus ? null : f.case, 300)}${c ? stamp('Caught', 'caught') : ''}</span>${facts(f, true)}</div>
   <div class="vf-paper vf-done">${window.EMOTE && EMOTE.mine().length ? `<div class="emohead"><span class="vf-bigstamp">Cracked</span>${EMOTE.stageHTML()}</div>` : '<span class="vf-bigstamp">Cracked</span>'}
    <p class="vf-dl"><b>${n} of ${n}</b> questions cracked, <b>${run.first}</b> right first go.</p>
    <p class="vf-dl">The weakness: <b class="vf-reveal">${esc(f.facts.weakness)}</b>.</p>
    <p class="vf-chips">${I.chip}<span>${!firstTime ? 'Cracked before, so no chips this time.' : pay ? `<b>+${pay}</b> chips: ${CHIPS} for each one right first go` : 'No chips this time. They’re for answers right first go.'}</span></p>
    ${f.week || f.id === 'grumblor' ? `<p class="vf-note">${c ? 'Caught too: the Boss is beaten.' : `Beat ${f.week ? 'this week’s' : 'a week’s'} Boss and the file gets a second stamp: Caught.`}</p>` : ''}
    <div class="vf-nav"><button class="btn yel big" id="vfWall">Back to the files</button>${window.POWERS ? POWERS.endHTML('big') : ''}</div>
   </div></div></div>`);
    // Case closed takes the crack's place, and its way back is the wall (brief 20)
    NAV.here('closed', 'file', () => wall());
    $('#vfWall').onclick = () => { AUDIO.stop(); AUDIO.play('tap'); wall(); };
    if (window.POWERS) POWERS.wireEnd($('#screen')); // Load out, with how many are ready (brief 24, 24-5 A)
    AUDIO.play('win');
    if (window.EMOTE) EMOTE.playStage($('.vf-done')); // Gully's emote beside the stamp, if he's bought any (brief 23-12)
    if (pay) G.bumpChips(pay);
    const here = G.tok;
    setTimeout(() => { if (G.tok === here) L('cracked'); }, 500);   // only if he's still on this screen
  }

  window.FILES = { open, wall, file, crack, closed, get files() { return files; }, caught };
})();
