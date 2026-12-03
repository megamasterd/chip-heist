/* Gully's Chip Heist: the week and the word ladder (brief 4).
   The weeks live in weeks/<id>/ (words.js, story.js, voice/E/), listed in weeks/index.js; the game opens the last.
   Each word climbs its own ladder, saved on this iPad only (localStorage "gullyLadder"):
     1 Meet it (read in the story)   2 Build it (chunks in order, with fakes)   3 Fix it (type the missing tricky bit)
     4 Spell it whole (hear it, type every letter)   5 Use it (in a sentence: comes with Plan the heist; a slot for now)
   Two right-first-go answers on a rung move a word up; a miss moves it down one (never below Build once met).
   A word caught into the story's jar is met at once (brief 10).
   A word is GOT when he has spelled it whole right on two different days. Boss of the week unlocks at about 10 of 14.
   Every answer goes in gullyLog: [time, game, word, right first go, tries, rung, week].
   Testing only: ?dayshift=N moves the clock on N days (kept for the session, so Rampage sees it too). */
(function () {
  const RUNGS = ['', 'Meet it', 'Build it', 'Fix it', 'Spell it whole', 'Use it'];
  const TOP = 4; // the highest rung the game asks for now; 5 comes with Plan the heist

  /* ---------- the clock (a test can move it on) ---------- */
  let shift = 0;
  try {
    const q = new URLSearchParams(location.search).get('dayshift');
    if (q !== null) sessionStorage.setItem('gullyDayShift', q);
    shift = +(sessionStorage.getItem('gullyDayShift') || 0) || 0;
  } catch (e) { /* no storage */ }
  const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const today = () => ymd(new Date(Date.now() + shift * 864e5));

  /* ---------- words: "a.br[oa]d" -> abroad, chunks [a, broad], tricky letters {2, 3} ---------- */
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
    // the letters that go missing on Fix it: the tricky bit, or the ones the list names
    const fix = new Set(item.fix || [...tricky]);
    return { plain, syl, tricky, fix, tip: item.tip || '', fakes: (item.fakes || []).filter(d => !syl.includes(d)), mean: item.mean || '', s: item.s || [] };
  }

  /* ---------- loading the weeks ---------- */
  const load = src => new Promise(res => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = res; document.head.appendChild(s); });
  const weeks = {};
  let cur = null;
  const ready = (async () => {
    const ids = window.GCH_WEEK_IDS || [];
    for (const id of ids) await load(`weeks/${id}/words.js`);
    const last = ids[ids.length - 1];
    if (last) await load(`weeks/${last}/story.js`);
    for (const id of ids) {
      const raw = (window.GCH_WEEKS || {})[id];
      if (!raw || !raw.words) continue;
      weeks[id] = { id, title: raw.words.title || id, words: raw.words.words.map(parseW), story: raw.story || null };
    }
    cur = weeks[last] || null;
    if (window.AUDIO && AUDIO.loadBank) await Promise.all(ids.map(id => AUDIO.loadBank(`weeks/${id}/voice`)));
    return cur;
  })();

  /* ---------- the ladder ---------- */
  const read = () => { try { return JSON.parse(localStorage.getItem('gullyLadder') || '{}'); } catch (e) { return {}; } };
  const write = v => { try { localStorage.setItem('gullyLadder', JSON.stringify(v)); } catch (e) { /* private mode */ } };
  function wk(id = cur && cur.id) {
    const all = read();
    const w = all[id] || (all[id] = { words: {}, story: false, boss: '' });
    return { all, w };
  }
  function state(word, id) {
    const { w } = wk(id);
    return Object.assign({ rung: 1, streak: 0, days: [] }, w.words[word]);
  }
  function save(word, st, id) {
    const { all, w } = wk(id);
    w.words[word] = st;
    write(all);
  }
  const isGot = st => (st.days || []).length >= 2;
  function storyRead() {
    const { all, w } = wk();
    const first = !w.story;
    w.story = today();
    cur.words.forEach(x => { const st = Object.assign({ rung: 1, streak: 0, days: [] }, w.words[x.plain]); if (st.rung < 2) st.rung = 2; w.words[x.plain] = st; });
    write(all);
    return first;
  }
  // one answer on a rung: move up after two first-go answers, down one after a miss; spelled whole right = a day
  function answer(word, rung, first, tries, game = 'rampage', id = cur && cur.id) {
    STORE.logAnswer(game, word, first, tries, rung, id);
    STORE.stamp();
    const st = state(word, id);
    if (st.rung < 2) st.rung = 2; // met already (playing it at all means it's past Meet it): not a step up
    const was = { rung: st.rung, got: isGot(st) };
    if (first) {
      if (rung >= TOP && !st.days.includes(today())) st.days = [...st.days, today()];
      if (rung === st.rung) {
        st.streak++;
        if (st.streak >= 2 && st.rung < TOP) { st.rung++; st.streak = 0; }
      }
    } else {
      st.streak = 0;
      if (rung === st.rung && st.rung > 2) st.rung--;
    }
    save(word, st, id);
    return { up: st.rung > was.rung, down: st.rung < was.rung, rung: st.rung, got: isGot(st), newlyGot: isGot(st) && !was.got };
  }
  const words = () => (cur ? cur.words : []);
  const gotCount = () => words().filter(x => isGot(state(x.plain))).length;
  const need = () => Math.min(words().length, Math.ceil(words().length * 10 / 14));
  const bossOpen = () => gotCount() >= need();
  const bossBeaten = () => !!wk().w.boss;
  function beatBoss() { const { all, w } = wk(); w.boss = today(); write(all); }
  const storyDone = () => !!wk().w.story;

  // the story's jar (brief 10, Rory: "Yes, into the jar"): a week's word caught in the story is met, so it's ready for
  // Build it in Rampage. Kept with the week in gullyLadder: caught (the words, in the order caught), jar (the day the
  // jar was first full and paid).
  const caught = (id = cur && cur.id) => (wk(id).w.caught || []).slice();
  function catchWord(word) {
    const { all, w } = wk();
    const list = w.caught || (w.caught = []);
    if (list.includes(word)) return { fresh: false, n: list.length };
    list.push(word);
    const st = Object.assign({ rung: 1, streak: 0, days: [] }, w.words[word]);
    if (st.rung < 2) st.rung = 2; // met
    w.words[word] = st;
    write(all);
    return { fresh: true, n: list.length };
  }
  const jarPaid = () => !!wk().w.jar;
  function payJar() { const { all, w } = wk(); if (w.jar) return false; w.jar = today(); write(all); return true; }

  // the words for a Rampage round, each at its own rung: the lowest rungs first, a got word now and then,
  // and once the week is complete, an old week's word now and then too
  function pickRound(n = 8) {
    const list = words().map(x => ({ w: x, st: state(x.plain) }));
    const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const notGot = shuf(list.filter(o => !isGot(o.st))).sort((a, b) => a.st.rung - b.st.rung);
    const got = shuf(list.filter(o => isGot(o.st)));
    const out = notGot.slice(0, n - (got.length ? 1 : 0)).concat(got.slice(0, Math.max(1, n - notGot.length)));
    const pickOld = bossBeaten() && Object.keys(weeks).length > 1;
    if (pickOld) {
      const olds = Object.values(weeks).filter(x => x !== cur).flatMap(x => x.words.map(w => ({ w, week: x.id })));
      const o = olds[Math.random() * olds.length | 0];
      if (o) out.splice(1, 0, { w: o.w, st: state(o.w.plain, o.week), week: o.week });
    }
    return shuf(out.slice(0, n)).map(o => ({ w: o.w, rung: Math.min(TOP, Math.max(2, o.st.rung)), week: o.week || cur.id }));
  }

  window.WEEK = { ready, get cur() { return cur; }, weeks, today, RUNGS, TOP, state, answer, storyRead, storyDone, caught, catchWord, jarPaid, payJar, gotCount, need, bossOpen, bossBeaten, beatBoss, pickRound, isGot, parseW };
})();
