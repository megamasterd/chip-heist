/* Spray It (brief 5, working name until Rory names it): the spray-paint game, featured on the home in place of
   Spell Strike (Rory's ruling, 2 Dec 2026, form answers/spray). The crew sprays the week's words on their own wall.
   - Each word is sprayed at its rung on the word ladder:
       2 Build it   syllable stencils, picked in order (the spares are real syllables of the week's other words:
                    no made-up misspellings anywhere, Rory's ruling on the Imposter)
       3 Fix it     the word is sprayed but for its tricky bit, which he types
       4 Spell it   he hears the word and types it whole (big keyboard, or a real one: letters, Backspace, Enter)
   - A wrong letter drips, in its own colour. He wipes it with the rag (or Backspace) and sprays again. After two
     tries the word is shown, sprayed right, and spelled out.
   - The guard's torch is a real timer (his ruling): caught, and the word starts again. It never costs chips.
   - Readable letters: Lexend with a spray look, syllables in two colours, the tricky bit in a third, on a solid
     painted patch (never on anything see-through).
   - The wall keeps every word sprayed right this week (gullyWall, this device only), with a star on each word got.
   The ladder: WEEK.answer(word, rung, first, tries, 'tag'). Spelled whole right (rung 4) counts towards got.
   V2 (brief 23, 23-3 "Yes, in the first batch", ruled 3 Dec 2026), with nothing new saved:
   - The week's mural: every word of the week has its place on the wall, longest first. A word sprayed right this week
     stays there in his tag; the rest wait as empty outlines (a dashed box for each chunk, never a letter). Once every
     word is up, the week's villain is painted on the wall with them: the week's own Boss (brief 16's boss.js) or
     Grumblor. Each week's words and Boss make it by themselves.
   - Pay matched to Rampage exactly (the coordinator's ruling): a word right pays its rung plus one, 3 (Build it), 4 (Fix
     it) or 5 (Spell it whole), and right first go pays double, 6, 8 or 10. A word shown pays nothing.
   - Style is earned, never bought: first goes in a row unlock, for that round, new paint (2), an outline (3) and
     drips (4) on the patch. The letters keep their reading colours; only the paint round them changes. */
window.SPRAY = {};
(function () {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const I = () => window.ART.I;
  const OUT = '#0b0710';

  /* ---------- the wall, remembered on this device: { weekId: { word: times sprayed right } } ---------- */
  const KEY = 'gullyWall';
  const wallAll = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } };
  const weekWall = () => (WEEK.cur ? wallAll()[WEEK.cur.id] || {} : {});
  function onWall(plain) {
    const all = wallAll(), id = WEEK.cur.id;
    all[id] = all[id] || {}; all[id][plain] = (all[id][plain] || 0) + 1;
    try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) { /* private mode */ }
  }

  /* ---------- drawings ---------- */
  const can = (w = 44, col = '#ff8ab0') => `<svg viewBox="0 0 40 80" width="${w}" height="${w * 2}" aria-hidden="true"><g stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"><rect x="8" y="22" width="24" height="54" rx="5" fill="${col}"/><rect x="8" y="34" width="24" height="16" fill="#f1ead8"/><path d="M12 22Q20 12 28 22Z" fill="#b8b0a0"/><rect x="16" y="8" width="8" height="8" rx="2" fill="#1a1424"/><path d="M24 11H32" stroke-width="3"/></g></svg>`;
  const rag = () => `<svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true"><path d="M6 14Q14 6 22 12T36 10L32 30Q24 36 16 30T4 30Z" fill="#e8dbff" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/><path d="M10 20q8-4 18 0M12 26q6-3 14 0" fill="none" stroke="#9c8bc0" stroke-width="2.5" stroke-linecap="round"/></svg>`;
  // the wall: bricks in an SVG pattern (solid, no see-through anywhere), a lamp, the floor
  function bricks(id) {
    return `<svg class="spr-bricks" aria-hidden="true" width="100%" height="100%"><defs>
<pattern id="${id}" width="92" height="68" patternUnits="userSpaceOnUse"><rect width="92" height="68" fill="#2a1f3a"/>
<rect x="2" y="2" width="88" height="30" rx="3" fill="#3a2c4f"/><rect x="-44" y="36" width="88" height="30" rx="3" fill="#35284a"/><rect x="48" y="36" width="88" height="30" rx="3" fill="#3f3056"/></pattern>
<filter id="sprRough" x="-5%" y="-10%" width="110%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.2"/></filter></defs>
<rect width="100%" height="100%" fill="url(#${id})"/></svg>`;
  }
  const crew = (cls = '') => `<div class="spr-crew ${cls}"><span class="spr-gully">${ART.gully(200, '40 10 340 256')}</span><span class="spr-gold">${ART.gold(170)}</span></div>`;

  /* ---------- a word, letter by letter: its syllable and whether it's in the tricky bit ---------- */
  function lettersOf(w) {
    const out = []; let i = 0;
    w.syl.forEach((s, k) => { for (const ch of s) { out.push({ ch, k, tricky: w.tricky.has(i), first: ch === s[0] && out.filter(x => x.k === k).length === 0 }); i++; } });
    return out;
  }
  const colourOf = L => L.tricky ? 'tr' : 's' + (L.k % 2);
  // a finished tag (the wall, the answer): every letter sprayed in its colour
  const tagHTML = (w, cls = '') => `<span class="spr-word ${cls}">${lettersOf(w).map(L => `<span class="sl ${colourOf(L)}${L.first && L.k ? ' sb' : ''}">${esc(L.ch)}</span>`).join('')}</span>`;

  /* ---------- the week's mural (V2): every word in its place, longest first; empty outlines wait for the rest ---------- */
  const mural = wk => [...wk.words].sort((a, b) => b.plain.length - a.plain.length || a.plain.localeCompare(b.plain));
  // a word not sprayed yet: its shape only, a dashed box for each chunk, never a letter
  const emptySlot = w => `<span class="spr-patch small spr-empty" role="img" aria-label="A word still to spray"><span class="spr-word">${w.syl.map((c, k) => `<span class="sl gap${k ? ' sb' : ''}" style="width:${(c.length * .62).toFixed(2)}em"></span>`).join('')}</span></span>`;
  const tagged = w => { const got = WEEK.isGot(WEEK.state(w.plain)); return `<span class="spr-patch small${got ? ' got' : ''}">${tagHTML(w)}${got ? `<span class="spr-star" aria-label="Got">${star()}</span>` : ''}</span>`; };
  // the week's villain, painted once the mural is full: the week's own Boss (brief 16) or Grumblor
  const villain = () => {
    const b = window.GCH_WEEK_DROP && GCH_WEEK_DROP.boss ? GCH_WEEK_DROP.boss() : null;
    const g = (window.GCH_W && GCH_W.monsters || []).find(m => m.id === 'grumblor');
    return { name: (b && b.name) || 'Grumblor', svg: (b && b.svg) || (g ? ART.kaijuSVG(g, 'all', 300) : '') };
  };
  let revealed = ''; // the week whose finished mural has been shown this visit: the paint goes on once, then it's still
  function villainPanel(id) {
    const v = villain(), first = revealed !== id;
    revealed = id;
    return `<div class="spr-villain${first ? ' reveal' : ''}" role="img" aria-label="${esc(v.name)}, painted on the wall"><span class="pic">${v.svg}</span><span class="spr-vname">${esc(v.name)}</span></div>`;
  }

  /* ---------- the crew wall (the game's own home) ---------- */
  let screenTok = 0;
  async function open() {
    await WEEK.ready;
    const wk = WEEK.cur;
    if (!wk) return G.home();
    const wall = weekWall();
    const all = mural(wk), up = all.filter(w => wall[w.plain]).length, full = up === all.length;
    G.show('sprwall', `<div class="spr spr-home">
  <div class="spr-wall">${bricks('sprB' + (++screenTok))}</div>
  <div class="topbar">${G.backBtn()}<span class="title">Spray It</span><span class="tright" style="margin-left:auto">${G.pill()}</span></div>
  <div class="spr-wallwords${full ? ' full' : ''}" id="sprWallWords">${full ? villainPanel(wk.id) : ''}${all.map(w => (wall[w.plain] ? tagged(w) : emptySlot(w))).join('')}</div>
  <div class="spr-panel">
    <p class="spr-h">The week’s mural</p>
    <p>${full ? `The mural’s finished, and ${esc(villain().name)} is up there. A star means got.` : up ? `${up} of ${all.length} words on the mural. A star means got.` : 'Nothing on the mural yet. Spray your first word.'}</p>
    <p class="spr-soft">Hear a word, spray it. Watch out for the guard’s torch.</p>
    <button class="btn hot big" id="go">${can(26)}<span>Spray</span></button>
  </div>
  ${crew('home')}
</div>`);
    NAV.here('sprwall', null, () => G.home()); // a step from the home (brief 20)
    fitWall();
    $('#go').onclick = () => { AUDIO.play('whoosh'); startRound(); };
  }
  const star = () => `<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><path d="M20 3l5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2z" fill="#ffd23f" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/></svg>`;
  // the wall's words shrink together until they all fit above the panel
  function fitWall() {
    const box = $('#sprWallWords'); if (!box) return;
    // the words end above the panel, wherever its text puts its top (V2: a full mural fills the wall)
    const panel = $('.spr-panel');
    if (panel) box.style.bottom = Math.round(box.parentElement.getBoundingClientRect().bottom - panel.getBoundingClientRect().top + 16) + 'px';
    let f = 1; box.style.setProperty('--wf', '1');
    // down to where a tag is 17.6 px, above the reading size, at the text size he's chosen (.4 at text 1, lower at the
    // biggest text): a week's count varies, 8 to 20 (Rory, on 24-9). A mural too big even then scrolls, never cut off.
    const tt = parseFloat(getComputedStyle(box).getPropertyValue('--tt')) || 1, floor = 17.6 / (44 * tt);
    while (f > floor + .02 && box.scrollHeight > box.clientHeight + 2) { f = Math.max(floor, f - .05); box.style.setProperty('--wf', f.toFixed(3)); }
    box.classList.toggle('scrolls', box.scrollHeight > box.clientHeight + 2);
  }

  /* ---------- a round: five of the week's words, each at its rung ---------- */
  let R = null, rounds = 0;
  // style, earned by first goes in a row and kept for the round (V2): new paint, then an outline, then drips. Each
  // round brings its own paint and neon; the letters keep their colours (the reading rules), on solid paint
  const KITS = [{ paint: '#0f2a22', neon: '#2fe3d3' }, { paint: '#2a0f1c', neon: '#ff3d9a' }, { paint: '#101a3c', neon: '#ffd23f' }];
  const STYLES = [{ at: 2, id: 'paint', line: 'Two in a row: new paint.' }, { at: 3, id: 'outline', line: 'Three in a row: an outline.' }, { at: 4, id: 'drips', line: 'Four in a row: drips.' }];
  function stylePatch() {
    const p = $('#patch'); if (!p || !R) return;
    p.style.setProperty('--paint', R.kit.paint); p.style.setProperty('--neon', R.kit.neon);
    STYLES.forEach(x => p.classList.toggle('st-' + x.id, !!R.style[x.id]));
    placeDrips();
  }
  // the drips hang under the patch (outside it: the patch keeps its edge for the rag's wipe)
  function placeDrips() {
    const p = $('#patch'), st = $('#sprStage'); if (!p || !st || !R) return;
    let d = $('#sprDrips');
    if (!R.style.drips) { if (d) d.remove(); return; }
    if (!d) { st.insertAdjacentHTML('beforeend', `<div class="spr-drips" id="sprDrips" aria-hidden="true">${[8, 21, 37, 55, 68, 84].map((x, k) => `<i style="left:${x}%;--h:${[34, 52, 26, 60, 38, 46][k]}px;--d:${k * .12}s"></i>`).join('')}</div>`); d = $('#sprDrips'); }
    const a = p.getBoundingClientRect(), b = st.getBoundingClientRect();
    Object.assign(d.style, { left: (a.left - b.left) + 'px', top: (a.bottom - b.top - 4) + 'px', width: a.width + 'px' });
    d.style.setProperty('--neon', R.kit.neon);
  }
  const alive = r => r && r === R && r.tok === G.tok;
  async function startRound() {
    await WEEK.ready;
    if (!WEEK.cur) return G.home();
    const qs = WEEK.pickRound(5).map(q => ({ w: q.w, rung: q.rung, week: q.week }));
    R = { g: 'tag', qs, i: 0, res: [], log: [], tries: 0, combo: 0, gained: 0, rank0: STORE.rank().i, shown: false, caught: 0,
      style: {}, kit: KITS[(++rounds) % KITS.length] };
    SPRAY.R = R;
    G.show('spray', `<div class="spr spr-play">
  <div class="topbar">${G.backBtn()}<span class="title">Spray It</span><span id="pips"></span><span class="tright"><span class="pill" id="sprFire" aria-label="First goes in a row">${I().flame}<b>0</b></span>${G.pill()}</span></div>
  <div class="spr-stage" id="sprStage">
    <div class="spr-wall">${bricks('sprB' + (++screenTok))}</div>
    <div class="spr-torch" id="torch" aria-hidden="true"><svg viewBox="0 0 600 400" width="600" height="400"><defs><linearGradient id="sprCone" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#fff3c4" stop-opacity=".55"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></linearGradient></defs><path d="M600 200L0 40V360Z" fill="url(#sprCone)"/></svg></div>
    <div class="spr-timer" id="timer"><span class="lbl">${I().flame}<span>Torch</span></span><span class="bar"><i id="timerBar"></i></span></div>
    <div class="spr-patch big" id="patch"><span class="spr-word" id="word"></span></div>
    ${crew('play')}
    <div class="spr-sayrow"><p class="say" id="say"></p><button class="btn small" id="ragBtn" disabled>${rag()}<span>Rag</span></button></div>
  </div>
  <div class="spr-bottom" id="sprBottom"></div>
</div>`);
    R.tok = G.tok;
    // a step up from the wall, and a round from its first word: the arrow, a swipe or Escape asks first, and the
    // guard's torch holds while the card is up (brief 20)
    NAV.here('spray', 'sprwall', () => open());
    NAV.round(true, { pause: holdTorch, resume: freeTorch });
    STORE.stamp();
    next();
  }
  function pips() { const p = $('#pips'); if (p) p.innerHTML = G.pips(R.qs.length, R.res, R.i); }
  function say(t, cls = '') { const s = $('#say'); if (s) { s.className = 'say ' + cls; s.textContent = t; } }
  const setFire = () => { const f = $('#sprFire b'); if (f) f.textContent = R.combo; };

  /* ---------- one word ---------- */
  let W = null; // the word in play
  function next() {
    stopTorch();
    if (SPRAY.kb) { SPRAY.kb.destroy(); SPRAY.kb = null; }
    if (!alive(R)) return;
    if (R.i >= R.qs.length) return finish();
    pips();
    const q = R.qs[R.i];
    W = { q, w: q.w, L: lettersOf(q.w), mode: q.rung <= 2 ? 'stencil' : q.rung === 3 ? 'fix' : 'whole', tries: 0, fails: 0, caught: 0, done: false };
    setupWord();
  }
  // (re)start a word: the first time, and after the torch catches him
  function setupWord() {
    const L = W.L;
    W.cur = L.map(() => null);            // what's on the wall at each letter: null, or { ch, ok }
    // the letters typed but not sprayed yet are the typing box's (brief 27, SPRAY.kb): the whole word on its first
    // spray, else a letter a gap (a gap is a letter not on the wall yet)
    W.wet = false; W.stage = 0;            // stencils: the syllable he's on
    W.slots = W.mode === 'whole' ? 0 : L.length;
    if (W.mode === 'fix') {
      const fix = W.w.fix && W.w.fix.size ? W.w.fix : W.w.tricky;
      L.forEach((x, i) => { if (!fix.has(i)) W.cur[i] = { ch: x.ch, ok: true }; });
    }
    drawWord();
    drawBottom();
    stylePatch();
    say(W.mode === 'stencil' ? 'Pick the stencils in order and spray the word.' : W.mode === 'fix' ? 'Spray the missing letters.' : 'Hear it. Type it. Spray it.');
    $('#ragBtn').disabled = true;
    $('#ragBtn').onclick = wipe;
    const here = R;
    AUDIO.word(W.w.plain);
    setTimeout(() => { if (alive(here) && W && !W.done) { if (NAV.held) W.torchWaits = true; else startTorch(); } }, 900);
  }
  // the word on the patch: sprayed letters in their colours, wet ones dripping, gaps dashed, typed letters on them.
  // The typing box's letters (brief 27) carry data-i (the whole word) or data-g (a gap), for a tap to put the bar or pick
  // the gap; the bar is the box's still teal cursor.
  const kbNow = () => (SPRAY.kb && W && SPRAY.kb.w === W.w ? SPRAY.kb : null);
  function boxWord() {
    const kb = SPRAY.kb; if (!kb || !W) return;
    if (W.mode === 'whole' && !W.slots) kb.word(W.w, { max: 18 });
    else kb.word(W.w, { gaps: W.cur.map((c, i) => (c ? -1 : i)).filter(i => i >= 0) });
  }
  function drawWord() {
    const el = $('#word'); if (!el) return;
    const L = W.L, kb = kbNow();
    let html = '';
    if (W.mode === 'whole' && !W.slots) {
      const t = kb ? kb.text : '', c = kb ? kb.caret : -1, bar = '<i class="kc" aria-label="cursor"></i>';
      [...t].forEach((ch, i) => { if (i === c) html += bar; html += `<span class="sl typed" data-i="${i}">${esc(ch)}</span>`; });
      if (c >= 0 && c === t.length) html += bar;
      if (!W.done && c < 0) html += '<span class="sl gap cur"></span>';
    } else {
      const gaps = kb && kb.gaps ? kb.gaps : [], fills = kb ? kb.fills : [];
      const wetAt = W.mode === 'stencil' && W.extra && W.extra.length ? W.w.syl.slice(0, W.stage).join('').length : -1;
      L.forEach((x, i) => {
        if (i === wetAt) W.extra.forEach(ch => { html += `<span class="sl wet">${esc(ch)}<i class="drip"></i></span>`; });
        const c = W.cur[i], g = gaps.indexOf(i), t = g >= 0 ? fills[g] : '', cur = g >= 0 && kb && g === kb.gap && !W.done ? ' cur' : '';
        const sb = x.first && x.k ? ' sb' : '';
        if (c && c.ok) html += `<span class="sl ${colourOf(x)}${sb}">${esc(c.ch)}</span>`;
        else if (c) html += `<span class="sl wet${sb}">${esc(c.ch)}<i class="drip"></i></span>`;
        else if (t) html += `<span class="sl gap typed${sb}${cur}" data-g="${g}">${esc(t)}</span>`;
        else html += `<span class="sl gap${sb}${cur}"${g >= 0 ? ` data-g="${g}"` : ''}></span>`;
      });
      if (wetAt < 0) (W.extra || []).forEach(ch => { html += `<span class="sl wet">${esc(ch)}<i class="drip"></i></span>`; });
    }
    el.innerHTML = html;
    fitWord();
    placeDrips();
  }
  function fitWord() {
    const box = $('#patch'), el = $('#word'); if (!box || !el) return;
    let f = 1; el.style.setProperty('--fs', '1');
    while (f > .45 && el.scrollWidth > box.clientWidth - 40) { f -= .05; el.style.setProperty('--fs', f.toFixed(2)); }
  }

  /* ---------- the bottom: stencils, or the big keyboard ---------- */
  function drawBottom() {
    const b = $('#sprBottom'); if (!b) return;
    if (SPRAY.kb) { SPRAY.kb.destroy(); SPRAY.kb = null; }
    b.innerHTML = '';
    if (W.mode === 'stencil') {
      const own = W.w.syl;
      const others = shuf([...new Set(WEEK.cur.words.filter(x => x.plain !== W.w.plain).flatMap(x => x.syl))].filter(s => !own.includes(s) && s.length > 1)).slice(0, own.length >= 4 ? 2 : 3);
      W.plates = shuf([...own.map((s, k) => ({ s, k })), ...others.map(s => ({ s, k: -1 }))]);
      b.innerHTML = `<div class="spr-stencils">${W.plates.map((p, n) => `<button class="spr-plate" data-n="${n}">${esc(p.s)}</button>`).join('')}<button class="btn yel" id="sprHear">${I().speaker}<span>Hear it</span></button></div>`;
      $$('.spr-plate').forEach(btn => btn.onclick = () => plate(+btn.dataset.n, btn));
      $('#sprHear').onclick = () => hear();
      return;
    }
    // the typing box (brief 27): the wall dims while he types; the patch and the torch's timer stay bright (it's a real
    // timer, so he can always see it). Backspace is the rag while it drips.
    SPRAY.kb = KB.box({
      keys: b, line: $('#patch'), draw: drawWord, screen: $('.spr'), lift: [$('#patch'), $('#timer')], fireLabel: 'Spray!',
      key: () => { if (!W || W.done) return true; if (W.wet) { nudgeRag(); return true; } return false; },
      back: () => { if (!W || W.done) return ''; if (W.wet) { wipe(); return ''; } return undefined; },
      onFire: sprayIt, onHear: hear,
    });
    boxWord();
  }
  let heard = 0;
  function hear() { heard++; AUDIO.word(W.w.plain, { slow: heard % 2 === 0 }); }

  /* ---------- stencils (Build it) ---------- */
  function plate(n, btn) {
    if (!W || W.done || W.wet) { if (W && W.wet) nudgeRag(); return; }
    const p = W.plates[n], need = W.w.syl[W.stage];
    const start = W.w.syl.slice(0, W.stage).join('').length;
    hiss(btn);
    if (p.s === need && p.k === W.stage) {
      btn.disabled = true; btn.classList.add('used');
      for (let j = 0; j < need.length; j++) W.cur[start + j] = { ch: need[j], ok: true };
      W.stage++;
      drawWord();
      if (W.stage >= W.w.syl.length) return wordRight();
      say('Next stencil.', 'ok');
      return;
    }
    // the wrong syllable sprays where the next one should go, and drips
    W.wetStencil = p.s;
    W.extra = [...p.s];
    W.wet = true;
    drawWord();
    dripped();
  }

  /* ---------- typing (Fix it, Spell it whole): the typing box's (brief 27) ---------- */
  function sprayIt() {
    if (!W || W.done) return;
    if (W.wet) return nudgeRag();
    const L = W.L, kb = kbNow();
    if (!kb) return;
    if (W.mode === 'whole' && !W.slots) {
      const free = [...kb.text];
      if (!free.length) return say('Type the word first.', '');
      // the first spray of a whole word: line his letters up with the word's
      W.slots = L.length;
      free.forEach((ch, i) => { if (i < L.length) W.cur[i] = { ch, ok: ch === L[i].ch }; });
      W.extra = free.slice(L.length);
    } else {
      const gaps = kb.gaps || [], fills = kb.fills, left = fills.filter(x => !x).length;
      if (left === fills.length) return say('Type the missing letters first.', '');
      if (left > 0) return say(`${left} more letter${left === 1 ? '' : 's'} to go, then spray.`, '');
      gaps.forEach((at, k) => { W.cur[at] = { ch: fills[k], ok: fills[k] === L[at].ch }; });
    }
    hiss($('#patch'));
    const wrong = W.cur.some(c => c && !c.ok) || (W.extra && W.extra.length) || W.cur.some(c => !c);
    boxWord(); // the box starts again on what's left to spray
    if (!wrong) return wordRight();
    // letters he missed off the end leave gaps; wrong ones drip
    if (W.cur.some(c => c && !c.ok) || (W.extra && W.extra.length)) { W.wet = true; dripped(); }
    else { W.tries++; W.fails++; afterMiss(); }
  }

  /* ---------- a drip, the rag, and two tries ---------- */
  function dripped() {
    W.tries++; W.fails++;
    AUDIO.play('drip');
    setTimeout(() => AUDIO.play('drip', { rate: .85, vol: .7 }), 180);
    $('#ragBtn').disabled = false;
    if (W.tries >= 2) { say('Dripping again. Here’s the word, sprayed right.', 'no'); return setTimeout(() => { if (W && !W.done) showIt(); }, 900); }
    say(W.mode === 'stencil' ? 'That stencil’s wrong, and it’s dripping. Wipe it with the rag.' : 'It’s dripping. Wipe it with the rag, then spray the right letters.', 'no');
  }
  function nudgeRag() { const b = $('#ragBtn'); if (b) { b.classList.remove('wobble'); void b.offsetWidth; b.classList.add('wobble'); } say('Wipe the drips first: the rag, or Backspace.', 'no'); }
  function wipe() {
    if (!W || !W.wet || W.done) return;
    AUDIO.play('wipe');
    const p = $('#patch'); if (p && !G.calm()) { p.classList.remove('wiping'); void p.offsetWidth; p.classList.add('wiping'); }
    W.cur = W.cur.map(c => (c && !c.ok ? null : c));
    W.extra = []; W.wet = false; W.wetStencil = null;
    $('#ragBtn').disabled = true;
    if (W.mode !== 'stencil') boxWord(); // the wiped letters are gaps again
    drawWord();
    say(W.mode === 'stencil' ? 'Clean. Pick the right stencil.' : 'Clean. Type the missing letters and spray.', '');
  }
  function afterMiss() {
    if (W.tries >= 2) return showIt();
    say('Not all there yet. Type the missing letters and spray again.', 'no');
  }

  /* ---------- the torch: a real timer. Caught, and the word starts again ---------- */
  let torchT = 0;
  function torchSecs() {
    const n = W.L.length;
    return W.mode === 'stencil' ? 14 + 4 * W.w.syl.length : W.mode === 'fix' ? 14 + 3 * W.cur.filter(c => !c).length : 18 + 2.5 * n;
  }
  function startTorch() {
    stopTorch();
    W.t0 = performance.now(); W.dur = torchSecs() * 1000 / (STORE.S.torchSpeed || 1) * (SPRAY.torchScale || 1);
    runTorch();
  }
  // the leave card holds the torch where it is, and lets it carry on from there (brief 20)
  let heldAt = 0;
  function holdTorch() { heldAt = performance.now(); if (W && torchT) { stopTorch(); W.torchHeld = true; } }
  function freeTorch() {
    if (!W || W.done || !alive(R)) return;
    if (W.torchHeld) { W.torchHeld = false; W.t0 += performance.now() - heldAt; runTorch(); }
    else if (W.torchWaits) { W.torchWaits = false; startTorch(); }
  }
  function runTorch() {
    const here = R;
    torchT = setInterval(() => {
      if (!alive(here) || !W || W.done) return stopTorch();
      const p = Math.min(1, (performance.now() - W.t0) / W.dur);
      const bar = $('#timerBar'); if (bar) bar.style.transform = `scaleX(${(1 - p).toFixed(3)})`;
      const t = $('#torch'); if (t) { t.style.setProperty('--p', p.toFixed(3)); t.classList.toggle('near', p > .8); }
      if (p >= 1) caught();
    }, 100);
  }
  function stopTorch() { clearInterval(torchT); torchT = 0; }
  async function caught() {
    stopTorch();
    if (!W || W.done) return;
    W.caught++; R.caught++;
    AUDIO.play('caught');
    const st = $('#sprStage'); if (st) { st.classList.add('caught'); setTimeout(() => st && st.classList.remove('caught'), 1400); }
    if (!G.calm()) FX.shake(5, 250);
    const here = R;
    if (W.caught >= 2) { // twice on one word: it's shown, so he's never stuck (Rory, 2 Dec 2026)
      say('Caught again. Here’s the word, sprayed right.', 'no');
      await sleep(1400);
      if (alive(here) && W && !W.done) showIt();
      return;
    }
    say('Caught by the torch! Start the word again.', 'no');
    const keepTries = W.tries, keepFails = W.fails;
    await sleep(1600);
    if (!alive(here) || !W || W.done) return;
    setupWord();
    W.tries = keepTries; W.fails = keepFails; // the two tries carry on: the torch is a timer, not a try
  }

  /* ---------- the word done: right, or shown after two tries ---------- */
  function wordRight() {
    stopTorch();
    W.done = true;
    if (SPRAY.kb) SPRAY.kb.off = true;
    const first = W.fails === 0;
    const plain = W.w.plain;
    AUDIO.play('right');
    const p = $('#patch'); if (p) { const r = p.getBoundingClientRect(); FX.right(r.left + r.width / 2, r.top + r.height / 2, 26); }
    say(first ? 'Tagged, first go.' : 'Tagged.', 'ok');
    const was = R.muralFull === undefined ? muralFull() : R.muralFull;
    finishWord(plain, first, W.tries + 1, true);
    onWall(plain);
    if (R.styled) { say(R.styled, 'ok'); R.styled = ''; stylePatch(); }
    R.muralFull = muralFull();
    if (R.muralFull && !was) R.finished = true;
    const here = R;
    setTimeout(() => AUDIO.word(plain), 250);
    setTimeout(() => { if (alive(here)) { R.i++; next(); } }, 1900);
  }
  async function showIt() {
    stopTorch();
    W.done = true; R.shown = true;
    W.cur = W.L.map(x => ({ ch: x.ch, ok: true })); W.extra = []; W.wet = false;
    W.slots = W.L.length;
    drawWord();
    if (SPRAY.kb) SPRAY.kb.off = true;
    $('#ragBtn').disabled = true;
    $$('.spr-plate').forEach(b => b.disabled = true);
    AUDIO.play('wipe', { vol: .7 });
    say(`Here it is, sprayed right: ${W.w.plain}.${W.w.tip ? ' ' + W.w.tip.charAt(0).toUpperCase() + W.w.tip.slice(1) + '.' : ''}`, 'no');
    finishWord(W.w.plain, false, W.tries, false);
    const b = $('#sprBottom');
    if (b && SPRAY.kb) { SPRAY.kb.destroy(); SPRAY.kb = null; }
    if (b) b.innerHTML = `<div class="spr-next"><div class="spr-spell" id="spell">${W.w.plain.split('').map(l => `<span>${esc(l)}</span>`).join('')}</div><button class="btn hot big" id="nextBtn">${R.i >= R.qs.length - 1 ? 'Finish' : 'Next word'}</button></div>`;
    $('#nextBtn').onclick = () => { AUDIO.stop(); AUDIO.play('tap'); R.i++; next(); };
    const here = R;
    const steps = [() => AUDIO.word(W.w.plain), 250];
    W.w.plain.split('').forEach((l, i) => steps.push(() => { $$('#spell span').forEach((s, k) => s.classList.toggle('on', k === i)); return AUDIO.letter(l); }, 120));
    steps.push(() => $$('#spell span').forEach(s => s.classList.remove('on')));
    await AUDIO.seq(steps);
    if (!alive(here)) return;
  }
  // the ladder, the log, chips for a first go, the streak
  // the pay is Rampage's (V2, the coordinator's ruling 3 Dec: "match Rampage exactly"): a word right pays its rung plus
  // one (3 Build it, 4 Fix it, 5 Spell it whole), and right first go pays double (6, 8 or 10); a word shown pays nothing
  function pay(n) {
    R.gained += n; G.addChips(n);
    const pill = $('#chipPill'), from = $('#patch');
    if (pill && from) FX.flyChips(G.centre(from), G.centre(pill), n, () => { G.bumpChips(1); AUDIO.chip(); }); else G.bumpChips(n);
  }
  function finishWord(plain, first, tries, right) {
    R.res[R.i] = !!first;
    R.log.push({ w: { word: plain, parts: W.w.syl, tricky: W.w.syl.map((s, k) => k).filter(k => { const s = W.w.syl[k], st = W.w.syl.slice(0, k).join('').length; return [...s].some((_, j) => W.w.tricky.has(st + j)); }) }, first: !!first, tries, shown: !right }); // Shown only when the word was shown (brief 26)
    const res = WEEK.answer(plain, W.q.rung, first, tries, 'tag');
    const rungPay = Math.min(4, Math.max(2, W.q.rung)) + 1;
    if (right) pay(first ? rungPay * 2 : rungPay);
    if (first) {
      R.combo++; setFire();
      const earned = STYLES.find(x => x.at === R.combo && !R.style[x.id]);
      if (earned) { R.style[earned.id] = true; R.styled = earned.line; }
      if (R.combo >= 3) { const f = G.centre($('#sprFire')); FX.word(f.x - 120, f.y + 90, R.combo >= 5 ? 'INFERNO' : 'FIRE', { size: 54, fill: 0xff7a45 }); }
    } else { R.combo = 0; setFire(); }
    if (res && res.newlyGot) setTimeout(() => toast(`${plain}: got! A star on the wall.`), 600);
    pips();
  }
  const toast = t => { if (G.toast) G.toast(t); };
  function hiss(el) {
    AUDIO.play('hiss', { rate: .95 + Math.random() * .1 });
    if (el && el.getBoundingClientRect) { const r = el.getBoundingClientRect(); FX.puff(r.left + r.width / 2, r.top + r.height / 2, 4); }
  }

  /* ---------- the round end: the game's own, then Run it back sprays again ---------- */
  const muralFull = () => { const wall = weekWall(); return !!WEEK.cur && WEEK.cur.words.every(w => wall[w.plain]); };
  function finish() {
    stopTorch();
    if (SPRAY.kb) { SPRAY.kb.destroy(); SPRAY.kb = null; }
    const dr = $('#sprDrips'); if (dr) dr.remove();
    G.roundEnd(R);
    if (R.finished) setTimeout(() => toast('The mural’s finished! Go and see it on the wall.'), 900);
    const again = $('#again'); if (again) again.onclick = () => { AUDIO.play('whoosh'); startRound(); };
  }

  // a real keyboard, even where the big one isn't showing: Enter for the main button (Escape is desk.js's, the same as
  // the arrow: brief 20)
  let viaTab = false;
  addEventListener('pointerdown', () => { viaTab = false; }, true);
  addEventListener('keydown', e => { if (e.key === 'Tab') viaTab = true; }, true);
  addEventListener('keydown', e => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    if (G.screen !== 'spray' && G.screen !== 'sprwall') return;
    if (NAV.held) return; // the leave card is up: its own buttons
    if (e.key === 'Enter' && !(SPRAY.kb && SPRAY.kb.el.isConnected)) {
      const a = document.activeElement;
      if (viaTab && a && a !== document.body && /^(BUTTON|A)$/.test(a.tagName)) return; // he chose that one with Tab
      const b = $('#nextBtn') || $('#go'); if (b && !b.disabled) { e.preventDefault(); b.click(); }
    }
  });
  addEventListener('resize', () => { if (G.screen === 'spray') { fitWord(); placeDrips(); } if (G.screen === 'sprwall') fitWall(); });

  /* ---------- test hooks ---------- */
  function solve() {
    if (!W || W.done) return 'none';
    if (W.wet) wipe();
    if (W.mode === 'stencil') { while (!W.done && W.stage < W.w.syl.length) { const n = W.plates.findIndex((p, i) => p.k === W.stage && !$$('.spr-plate')[i].disabled); plate(n, $$('.spr-plate')[n]); } return 'stencil'; }
    if (W.mode === 'whole' && !W.slots) { SPRAY.kb.set(W.w.plain); sprayIt(); return 'whole'; }
    SPRAY.kb.set(SPRAY.kb.gaps.map(i => W.L[i].ch).join('')); sprayIt(); return W.mode;
  }
  function miss() {
    if (!W || W.done) return 'none';
    if (W.wet) wipe();
    if (W.mode === 'stencil') { const n = W.plates.findIndex((p, i) => p.k !== W.stage && !$$('.spr-plate')[i].disabled); plate(n, $$('.spr-plate')[n]); return 'stencil-miss'; }
    if (W.mode === 'whole' && !W.slots) { SPRAY.kb.set(W.w.plain.split('').map((c, i) => (i === 1 ? (c === 'z' ? 'q' : 'z') : c)).join('')); sprayIt(); return 'whole-miss'; }
    SPRAY.kb.set(SPRAY.kb.gaps.map(i => (W.L[i].ch === 'z' ? 'q' : 'z')).join('')); sprayIt(); return W.mode + '-miss';
  }
  const LINES = ['Spray It', 'The crew wall', 'A star means got.', 'Nothing on the wall yet. Spray your first word.', 'Hear a word, spray it. Watch out for the guard’s torch.', 'Spray', 'Torch', 'Rag', 'Hear it', 'Spray!',
    'Pick the stencils in order and spray the word.', 'Spray the missing letters.', 'Hear it. Type it. Spray it.', 'Next stencil.', 'Type the word first.', 'Type the missing letters first.', 'more letters to go, then spray.',
    'That stencil’s wrong, and it’s dripping. Wipe it with the rag.', 'It’s dripping. Wipe it with the rag, then spray the right letters.', 'Wipe the drips first: the rag, or Backspace.', 'Clean. Pick the right stencil.', 'Clean. Type the missing letters and spray.',
    'Not all there yet. Type the missing letters and spray again.', 'Caught by the torch! Start the word again.', 'Caught again. Here’s the word, sprayed right.', 'Torch speed', 'Slower: more time for each word', 'As built', 'Quicker: less time', 'Spray It: the guard’s torch', 'The torch is a timer. Slower gives him longer to spray each word. Caught twice, and the word is shown.', 'Dripping again. Here’s the word, sprayed right.', 'Tagged, first go.', 'Tagged.', 'Here it is, sprayed right:', 'Next word', 'Finish', 'got! A star on the wall.', 'First goes in a row',
    'Spray It: Spray the week’s words.', 'FIRE', 'INFERNO',
    // V2 (brief 23): the mural, the style
    'The week’s mural', 'words on the mural. A star means got.', 'Nothing on the mural yet. Spray your first word.', 'The mural’s finished, and', 'is up there. A star means got.',
    'A word still to spray', 'painted on the wall', 'Two in a row: new paint.', 'Three in a row: an outline.', 'Four in a row: drips.', 'The mural’s finished! Go and see it on the wall.'];
  Object.assign(SPRAY, { open, startRound, solve, miss, wipe, caught, LINES, mural, muralFull });
  Object.defineProperty(SPRAY, 'W', { get: () => W });

  // ?spray opens it from the home, for testing (?spray=play goes straight into a round)
  const q = location.search.match(/[?&]spray(?:=(play))?/);
  if (q) { const go = () => (G.screen === 'home' ? (q[1] ? startRound() : open()) : setTimeout(go, 200)); setTimeout(go, 300); }
})();
