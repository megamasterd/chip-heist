/* Gully's Chip Heist: screens, the home screen, rounds and the round end.
   The games themselves are in games.js; the Grown-ups' corner is in grownups.js. */
(function () {
  const { S, save } = window.STORE;
  const W = window.GCH_W;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pickOne = a => a[Math.random() * a.length | 0];
  const I = ART.I;

  /* ---------- settings that change the page ---------- */
  const rmQuery = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const calm = () => S.motion === 'calm' || rmQuery.matches;
  function applySettings() {
    document.body.classList.toggle('wide', !!S.wide);
    document.body.classList.toggle('calm', S.motion === 'calm');
    document.documentElement.style.setProperty('--ts', S.size || 1);
    document.body.classList.toggle('bigtext', (S.size || 1) > 1.2);
    AUDIO.applyVolumes();
  }

  /* ---------- little builders ---------- */
  // a word in sound chunks; tricky chunks get a box (never an underline)
  function wordHTML(w, cls = '') {
    const parts = w.parts || [w.word || w];
    const tricky = w.tricky || [];
    return `<span class="word ${cls}">${parts.map((p, i) => `<span class="c${tricky.includes(i) ? ' tricky' : ''}">${esc(p)}</span>`).join('')}</span>`;
  }
  const chipIcon = () => I.chip;
  function pill() { return `<span class="pill" id="chipPill">${chipIcon()}<b id="chipN">${S.chips}</b></span>`; }
  function pips(n, res, now) {
    return `<span class="pips" aria-label="Question ${Math.min(now + 1, n)} of ${n}">${Array.from({ length: n }, (_, i) => `<span class="pip ${res[i] === true ? 'done' : res[i] === false ? 'miss' : i === now ? 'now' : ''}"></span>`).join('')}</span>`;
  }
  const backBtn = () => `<button class="btn sq" id="back" aria-label="Home">${I.back}</button>`;
  function toast(t) {
    const el = $('#toast'); el.textContent = t; el.classList.add('on');
    clearTimeout(toast.h); toast.h = setTimeout(() => el.classList.remove('on'), 2400);
  }
  const centre = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
  // chips are saved the moment they are won; the counter on screen catches up as each chip lands
  function addChips(by = 1) { S.chips += by; save(); }
  function bumpChips(by = 1) {
    const n = $('#chipN'); if (n) n.textContent = Math.min(S.chips, (parseInt(n.textContent, 10) || 0) + by);
    const p = $('#chipPill'); if (p) { p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump'); }
  }

  /* ---------- levels ---------- */
  function mySpellings() {
    const words = (S.mine || '').toLowerCase().split(/[\s,;]+/).map(x => x.replace(/[^a-z.'!]/g, '')).filter(x => x.replace(/[^a-z]/g, '').length);
    const seen = new Set(), out = [];
    words.forEach(x => { const w = W.chunk(x); if (!seen.has(w.word)) { seen.add(w.word); out.push(w); } });
    return out;
  }
  function levels() {
    const L = W.levels.filter(l => !l.hidden || S.showBlends);
    const m = mySpellings();
    return m.length ? [...L, { id: 'mine', name: 'My spellings', words: m, mine: true }] : L;
  }
  function curLevel() {
    const L = levels();
    return L.find(l => l.id === S.level) || L.find(l => l.id === 'sh') || L[0];
  }

  /* ---------- screens ---------- */
  let current = '', tok = 0;
  function show(name, html, top = '') {
    AUDIO.stop();
    FX.arena && FX.arena.unmount();
    FX.clear && FX.clear();
    current = name; tok++;
    $('#screen').innerHTML = html;
    $('#top').innerHTML = top;
    const back = $('#back');
    if (back) back.onclick = () => { AUDIO.play('tap'); home(); };
  }

  /* ---------- home ---------- */
  const GULLY_HOME = [
    "Oi. Chips won't nick themselves.",
    'Spell it right, I get the chips. Deal?',
    "The gulls are watching. Don't mess this up.",
    'Big monster in the harbour. Your problem, not mine.',
    'Every word you nail is a chip in my pocket.',
    'Back again? Good. The chip shop shuts at ten.',
  ];
  const CARDS = [
    ['spell', 'Spell Strike', 'Hear it. Build it from sound tiles.', ''],
    ['boss', 'Monster Attack', 'Smash the city, or save it.', 'c-boss'],
    ['read', 'Snipe the Pic', 'Read it. Hit the right picture.', ''],
    ['flip', 'Spot the Imposter', 'b or d? Find the fake.', ''],
    ['story', 'Villain Files', 'Stories about baddies.', ''],
    ['lab', 'Brainrot Lab', 'Read cursed creature names.', 'c-lab'],
  ];
  function rankChip() {
    const r = STORE.rank();
    const shieldCol = ['#6f5f9a', '#3f7a35', '#7b4fa6', '#ffd23f', '#ff4f3a'][r.i];
    return `<span class="rank">${ART.shield(40, shieldCol, r.i >= 3 ? '#ff4f3a' : '#ffd23f')}<span><b>${esc(r.name)}</b><span class="bar"><i style="width:${Math.round(r.pct * 100)}%"></i></span><small>${r.next ? `${r.need} to ${esc(r.next)}` : 'Top rank'}</small></span></span>`;
  }
  function home(line) {
    const st = STORE.liveStreak();
    const L = levels(), lv = curLevel();
    const bubble = line || pickOne(GULLY_HOME);
    show('home', `<div class="home">
  <div class="bgnight"></div>
  <div class="sky">${ART.homeSky()}</div>
  <div class="city">${ART.nightCity()}</div>
  <div class="left">
    <div class="logo">${ART.logo()}</div>
    <div class="bubble" id="bubble">${esc(bubble)}<svg class="tail" width="44" height="40" viewBox="0 0 44 40" aria-hidden="true"><path d="M2 0L40 0L30 38Z" fill="#efe6d2" stroke="#0b0710" stroke-width="4" stroke-linejoin="round"/><path d="M0 0H44" stroke="#efe6d2" stroke-width="8"/></svg></div>
    <div class="gully" id="homeGully"><div class="sprite">${ART.gully(430)}</div></div>
  </div>
  <div class="right">
    <div class="hud">
      ${pill()}
      ${rankChip()}
      <span class="pill" aria-label="${st} day${st === 1 ? '' : 's'} in a row">${I.flame}<b>${st}</b></span>
      <button class="btn small hold" id="grown" aria-label="Grown-ups: press and hold">${I.lock}<span class="txt">Grown-ups</span><span class="fill"></span></button>
    </div>
    <div class="levels" role="group" aria-label="Level"><span class="lbl">Level</span>${L.map(l => `<button class="lv" data-l="${esc(l.id)}" aria-pressed="${l.id === lv.id}">${esc(l.name)}</button>`).join('')}</div>
    <div class="cards">${CARDS.map(c => `<button class="card ${c[3]}" data-g="${c[0]}"><span class="ic">${ART.CARD[c[0]]}</span><b>${esc(c[1])}</b><span class="tag">${esc(c[2])}</span>${c[3] === 'c-boss' ? '<span class="flag">Boss</span>' : ''}</button>`).join('')}</div>
  </div>
</div>`);
    $$('.lv').forEach(b => b.onclick = () => {
      S.level = b.dataset.l; save(); AUDIO.play('tap');
      $$('.lv').forEach(x => x.setAttribute('aria-pressed', x === b));
      $('#bubble').firstChild.textContent = `Level: ${curLevel().name}. Show me what you've got.`;
    });
    $$('.card').forEach(b => b.onclick = () => { AUDIO.play('whoosh'); GAMES.start(b.dataset.g); });
    $('#homeGully').onclick = () => AUDIO.squawk();
    holdToOpen($('#grown'), () => GROWN.open());
  }

  // the Grown-ups' corner opens with a press-and-hold, so a quick tap from a child does nothing
  function holdToOpen(btn, open) {
    let t0 = 0, raf = 0;
    const fill = btn.querySelector('.fill');
    const stop = () => { cancelAnimationFrame(raf); t0 = 0; fill.style.width = '0'; };
    const step = () => {
      const k = Math.min(1, (performance.now() - t0) / 1100);
      fill.style.width = (k * 100) + '%';
      if (k >= 1) { stop(); AUDIO.play('tap'); open(); } else raf = requestAnimationFrame(step);
    };
    btn.addEventListener('pointerdown', e => { e.preventDefault(); t0 = performance.now(); raf = requestAnimationFrame(step); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => btn.addEventListener(ev, () => {
      if (t0 && performance.now() - t0 < 1000) toast('Grown-ups: press and hold to open.');
      stop();
    }));
    btn.addEventListener('contextmenu', e => e.preventDefault());
  }

  /* ---------- rounds ---------- */
  // every answer is saved on the device (invisible for now)
  function answer(R, word, firstGo, tries) {
    R.res[R.i] = !!firstGo;
    R.log.push({ w: word, first: !!firstGo, tries, shown: tries >= 2 && !firstGo && R.shown });
    STORE.logAnswer(R.side === 'monster' ? 'rampage' : R.g, word.word || word, firstGo, tries);
    STORE.stamp();
  }

  const END_LINES = n => n >= 5 ? ['5 out of 5.', 'Flawless.'] : n === 4 ? ['4 out of 5.', 'Solid round.'] : n === 3 ? ['3 out of 5.', 'Not bad.'] : [`${n} out of 5.`, 'That round was an L. Run it back.'];
  async function roundEnd(R, opts = {}) {
    const n = R.res.filter(Boolean).length;
    const total = R.qs.length;
    let won, lines;
    const bld = k => `${k} building${k === 1 ? '' : 's'}`;
    if (R.g === 'boss' && R.side === 'monster') {
      // you were the monster: flatten 4 or more and the city is yours
      won = R.hp > 0 && R.smashed >= 4;
      const name = R.boss.plain;
      lines = won ? (R.smashed >= 6 ? ['Total destruction!', 'Aberdeen is yours.'] : [`${bld(R.smashed)} flattened.`, 'Aberdeen is yours.'])
        : R.hp <= 0 ? [`${name} got chased back into the harbour.`, `${bld(R.smashed)} flattened.`]
          : [`Only ${bld(R.smashed)} flattened.`, 'Run it back.'];
    } else if (R.g === 'boss') {
      won = R.hp <= 0;
      const name = R.boss.plain;
      lines = won ? [`${name} is beaten!`, 'Aberdeen is saved.'] : [`${name} stomped off to sulk.`, `${bld(R.city)} still standing.`];
    } else {
      won = n >= 3;
      lines = total === 5 ? END_LINES(n) : [`${n} out of ${total}.`, won ? 'Solid round.' : 'Run it back.'];
    }
    const bonus = R.g === 'boss' && won ? 5 : 0;
    const startRank = R.rank0;
    const rows = R.log.map(l => `<div class="lr"><span class="li">${l.first ? I.tick : I.again}</span>${wordHTML(l.w)}<span class="ls">${l.first ? 'First go' : l.tries >= 2 ? 'Shown' : 'Second go'}</span></div>`).join('');
    show('end', `<div class="bgnight"></div><div class="end">
  <div class="lhs">
    <div class="hitrow"><span class="burst">${won ? ART.bigW() : ART.bigL()}</span><span><p class="score">${esc(lines[0])}</p><p class="sub">${esc(lines[1])}</p></span></div>
    <div class="gain" id="gain">+${R.gained} ${I.stick}</div>
    <div id="rankSlot"></div>
    <div class="row btns"><button class="btn hot big" id="again">${R.side === 'monster' ? (won ? 'Smash another' : 'Run it back') : R.g === 'boss' ? (won ? 'Fight another' : 'Rematch') : 'Run it back'}</button><button class="btn big" id="home2">Home</button><span style="margin-left:auto">${pill()}</span></div>
  </div>
  <div class="list"><p class="lh">This round</p>${rows}</div>
</div>`);
    $('#again').onclick = () => { AUDIO.play('whoosh'); GAMES.start(R.g); };
    $('#home2').onclick = () => { AUDIO.play('tap'); home(); };
    AUDIO.play(won ? 'win' : 'lose');
    const here = tok; // the player may leave this screen at any moment: stop animating if they do
    setTimeout(() => { if (tok === here) AUDIO.play(won ? 'cackle' : 'squawk3'); }, 650);
    if (bonus) { // saved straight away, before any animation
      R.gained += bonus;
      addChips(bonus);
      const shown = $('#chipN'); if (shown) shown.textContent = S.chips - bonus;
    }
    await FX.init();
    if (bonus) {
      await AUDIO.wait(500);
      if (tok !== here) return;
      const from = centre($('#gain')), to = centre($('#chipPill'));
      await FX.flyChips(from, to, bonus, () => { if (tok === here) { bumpChips(1); AUDIO.chip(); } });
      if (tok !== here) return;
      $('#gain').innerHTML = `+${R.gained} ${I.stick}`;
    }
    const r1 = STORE.rank();
    if (r1.i > startRank) {
      await AUDIO.wait(400);
      if (tok !== here) return;
      $('#rankSlot').innerHTML = `<div class="rankup pop">${ART.shield(100, '#ffd23f', '#ff4f3a')}<span><b>Rank up!</b><span class="rl">You're ${/^[AEIOU]/.test(r1.name) ? 'an' : 'a'} ${esc(r1.name)} now.</span><span class="bar"><i style="width:${Math.round(r1.pct * 100)}%"></i></span><small>${S.chips} chips</small></span></div>`;
      AUDIO.play('rankup');
      const sh = $('#rankSlot svg').getBoundingClientRect();
      FX.confetti(sh.left + sh.width / 2, sh.top, 80); // from the shield, clear of the words
      FX.shake(6, 300);
    }
  }

  /* ---------- start ---------- */
  async function start() {
    applySettings();
    try { await Promise.race([document.fonts.load('600 24px Lexend'), AUDIO.wait(1500)]); document.fonts.load('40px "Russo One"'); } catch (e) { /* fonts load anyway */ }
    home();
    AUDIO.loadVoices().then(() => { if (!S.voice && AUDIO.voiceId) { S.voice = AUDIO.voiceId; save(); } });
    FX.init();
    // the offline helper runs on the real site (https); ?sw tries it on the laptop
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || /[?&]sw\b/.test(location.search))) navigator.serviceWorker.register('sw.js').catch(() => {});
    if (rmQuery.addEventListener) rmQuery.addEventListener('change', applySettings);
  }

  window.G = { $, $$, esc, shuf, pickOne, calm, applySettings, wordHTML, pill, pips, backBtn, toast, centre, addChips, bumpChips, levels, curLevel, mySpellings, show, home, answer, roundEnd, start, get screen() { return current; }, get tok() { return tok; } };
})();
