/* Gully's Chip Heist: the week and the word ladder (brief 4).
   The weeks live in weeks/<id>/ (words.js, story.js, voice/E/), listed in weeks/index.js. Each week's words carry
   weekOf, the first day of his school week (brief 16; a Tuesday since Rory's 4 Dec note, "we run Tuesday to Monday"):
   the weeks go in that order, this week is the newest week whose start day has come, and a week made early waits for
   it. A week without weekOf keeps its place before the dated ones. The start day is one setting (startDay, below).
   Each word climbs its own ladder, saved on this iPad only (localStorage "gullyLadder"):
     1 Meet it (read in the story)   2 Build it (chunks in order, with fakes)   3 Fix it (type the missing tricky bit)
     4 Spell it whole (hear it, type every letter)   5 Use it (in a sentence: comes with Plan the heist; a slot for now)
   Two right-first-go answers on a rung move a word up; a miss moves it down one (never below Build once met).
   A word caught into the story's jar is met at once (brief 10).
   A word is GOT when he has spelled it whole right on two different days. Boss of the week wakes at 10 loaded, or every word in a week of fewer.
   Every answer goes in gullyLog: [time, game, word, right first go, tries, rung, week].
   Testing only: ?dayshift=N moves the clock on N days (kept for the session, so Rampage sees it too). */
(function () {
  const RUNGS = ['', 'Meet it', 'Build it', 'Fix it', 'Spell it whole', 'Use it'];
  const TOP = 4; // the highest rung the game asks for now; 5 comes with Plan the heist
  /* How a word climbs (brief 24, question 24-1; his answer is this one line).
       'two'    two right-first-go answers on a rung move it up, a rung a turn: the ladder as it was (24-1 C)
       'one'    one right first go moves it up, a rung a turn (24-1 B)
       'climb'  one right first go moves it up, and in Rampage the word keeps climbing in the same turn: built right, it
                goes straight on to Fix it, then Spell it whole; a miss ends the climb (24-1 A) */
  const CLIMB = 'climb'; // 24-1 A, "It keeps climbing in the same turn" (Rory, 3 Dec 2026, 19:52)
  const NEED = CLIMB === 'two' ? 2 : 1;
  /* A word he misses in Load out gets the lesson (brief 24, 24-10 A), then comes back at the end of the round, from
     memory, with other words in between. What a right go then does is ONE setting (24-12, open on the board, rewritten
     4 Dec from Rory's worry about the days), so his answer is a one-line change:
       'today'     it loads today, as that day's spelling whole; got still needs another day (24-12 A, my pick)
       'tomorrow'  it doesn't count today, but its slot opens tomorrow without waiting for Rampage (24-12 B)
       'rampage'   it waits until Rampage has it at Fix it, as before the lesson (24-12 C)
     A word never counts twice in one day (24-4), whichever. */
  const COMEBACK = 'today';
  // 23-52 RULED A, "Knocked down, straight back up" (Rory, 5 Dec 00:56): can the Boss fight be lost? One setting, read by
  // rampage.js and the home (WEEK.LOSE). 'none' and 'wait' stay, unused.
  // 'none' (as now): a missed word is stolen and comes back later in its phase; the fight can't be lost.
  // 'rematch': three words stolen in one phase knock his monster down; he's straight back up and that phase starts
  //   again, the stolen words first. Nothing is saved.
  // 'wait': three words stolen in one fight and the Boss wins tonight; he's back tomorrow (the day is saved in the
  //   week's ladder as bossRest). Brief 25's 25-7 (if the week ends and he isn't beaten) is unchanged by any of them.
  const LOSE = 'rematch';
  /* Brief 9 (past weeks): every week keeps its own ladder, for good. WEEK.cur is the week on screen: this week, or a
     past week while he visits one (WEEK.go(id); WEEK.go() comes back). WEEK.latest is always this week. A got word
     comes back for a whole-word go after 1, 2, 4 and 8 weeks (then every 8); a slip makes it wobble, back the next day
     he plays until he spells it right first go on a later day. Got stays got. Comebacks fill one slot in each of this
     week's Rampage rounds (two once its Boss is beaten); Mix it up is 8 words from every week, weighted to need. */

  /* ---------- the clock (a test can move it on) ---------- */
  let shift = 0;
  try {
    const q = new URLSearchParams(location.search).get('dayshift');
    if (q !== null) sessionStorage.setItem('gullyDayShift', q);
    shift = +(sessionStorage.getItem('gullyDayShift') || 0) || 0;
  } catch (e) { /* no storage */ }
  const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const today = () => ymd(new Date(Date.now() + shift * 864e5));
  const addDays = (d, n) => { const t = new Date(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)); t.setDate(t.getDate() + n); return ymd(t); };
  /* the day his school week starts (Rory, 4 Dec 2026: "we run Tuesday to Monday"): ONE setting, STORE.S.weekStart, a
     getDay() number (1 Monday ... 5 Friday), changed in the Grown-ups' corner (Spellings); until it's set, weeks/index.js's
     GCH_WEEK_START (2, Tuesday), which tools/new-week.py reads too. Everything that asks when a week starts asks here:
     this week, Past weeks and the Heist Map's "Week of", Progress's week, the shop's played weeks, heist night. */
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const okDay = n => Number.isInteger(n) && n >= 0 && n <= 6;
  const startDay = () => { const s = window.STORE && STORE.S ? STORE.S.weekStart : null; return okDay(s) ? s : okDay(window.GCH_WEEK_START) ? GCH_WEEK_START : 2; };
  const dayName = (n = startDay()) => DAYS[n];
  const dateOf = s => new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
  // the first day of the school week a day falls in: the last start day on or before it
  const weekStartOf = s => { const d = dateOf(s); d.setDate(d.getDate() - ((d.getDay() - startDay() + 7) % 7)); return ymd(d); };
  // the day a week opens: its weekOf when that's the start day, else the start day nearest it (so a new setting moves
  // every week's opening with it, the weeks' data unchanged)
  const opensOn = s => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s || '')) return '';
    const d = dateOf(s), k = (startDay() - d.getDay() + 7) % 7;
    d.setDate(d.getDate() + (k > 3 ? k - 7 : k));
    return ymd(d);
  };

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
    // brief 24-11 A: how each chunk sounds on its own ("say": ["uh", "broad"], recorded as ck-<week>-<word>-<n>; never
    // letter names) and its sound buttons ("snd": "a|b.r.oa.d": a chunk's sounds, a dot or a line under each), when the
    // week's list has them and they match the chunks. A week without them still teaches, with the word said slowly.
    const say = Array.isArray(item.say) && item.say.length === syl.length ? item.say.map(String) : null;
    let snd = null;
    if (typeof item.snd === 'string') { const parts = item.snd.split('|').map(c => c.split('.')); if (parts.length === syl.length && parts.every((p, i) => p.join('') === syl[i])) snd = parts; }
    return { plain, syl, tricky, fix, tip: item.tip || '', fakes: (item.fakes || []).filter(d => !syl.includes(d)), mean: item.mean || '', s: item.s || [], say, snd };
  }

  /* ---------- loading the weeks ---------- */
  const load = src => new Promise(res => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = res; document.head.appendChild(s); });
  const weeks = {};
  let cur = null, latest = null; // cur: the week on screen (a past week while he visits one); latest: this week, always
  const order = [];               // the weeks' ids, oldest first
  // a week's story and Imposter cases, loaded when the week is opened (an old week's only if he goes back to it)
  async function files(id) {
    const raw = () => (window.GCH_WEEKS || {})[id] || {};
    await extras(id);
    if (weeks[id] && weeks[id].light) return; // a catch-up week is words only (brief 16, 16-9): no story or Imposter to fetch
    if (!raw().story) await load(`weeks/${id}/story.js`);
    if (!raw().imposter) await load(`weeks/${id}/imposter.js`);
    if (weeks[id]) Object.assign(weeks[id], { story: raw().story || null, imposter: !!raw().imposter });
  }
  // a week's own extra files, named in its words ("files": ["boss", ...], brief 16): its Boss, and more as they come.
  // Only the files a week names are fetched, so a week without them asks for nothing.
  async function extras(id) {
    const raw = (window.GCH_WEEKS || {})[id] || {};
    const want = ((raw.words || {}).files || []).filter(f => /^[a-z]+$/.test(f) && !(f in raw));
    for (const f of want) await load(`weeks/${id}/${f}.js`);
  }
  // the week's Boss (brief 16, 16-4 and 16-11: the week's villain, drawn whole): its own, or Grumblor's for a week without one
  const boss = (id = cur && cur.id) => ((window.GCH_WEEKS || {})[id] || {}).boss || null;
  const bossName = id => (boss(id) || {}).name || 'Grumblor';
  window.GCH_WEEK_DROP = { boss, bossName, extras };
  // a visit to a past week lasts while the game is open in this tab (sessionStorage, so rampage.html opens the same
  // week). It isn't progress, so it's never backed up, and after three hours without a page change it lapses: the game
  // always opens on this week.
  const VISIT = 'gullyWeekVisit', VISIT_MS = 3 * 36e5;
  const visit = () => { try { const v = JSON.parse(sessionStorage.getItem(VISIT) || 'null'); return v && Date.now() - v.at < VISIT_MS ? v.id : null; } catch (e) { return null; } };
  const keepVisit = id => { try { if (id) sessionStorage.setItem(VISIT, JSON.stringify({ id, at: Date.now() })); else sessionStorage.removeItem(VISIT); } catch (e) { /* no storage */ } };
  const ready = (async () => {
    const ids = window.GCH_WEEK_IDS || [];
    // everything the home needs from the weeks is asked for at once (brief 19): every week's words, this week's story
    // and Imposter cases (and a visited past week's), and the recordings lists. One after another they were four round
    // trips, the last wait before the home. files() and loadBank() below then find them already here.
    const last = ids[ids.length - 1], v0 = visit();
    const banks = window.AUDIO && AUDIO.loadBank ? Promise.all(ids.map(id => AUDIO.loadBank(`weeks/${id}/voice`))) : null;
    // the story and Imposter cases wait for their own week's words (a few hundred bytes), never for the others': a
    // catch-up week has neither (brief 16, 16-9), and one sent late can be the last id, so it mustn't ask for them
    const early = new Set([last, v0].filter(id => id && ids.includes(id)));
    await Promise.all(ids.map(id => load(`weeks/${id}/words.js`).then(() => {
      if (!early.has(id) || (((window.GCH_WEEKS || {})[id] || {}).words || {}).light) return null;
      return Promise.all([load(`weeks/${id}/story.js`), load(`weeks/${id}/imposter.js`)]);
    })));
    for (const id of ids) {
      const raw = (window.GCH_WEEKS || {})[id];
      if (!raw || !raw.words) continue;
      const weekOf = /^\d{4}-\d{2}-\d{2}$/.test(raw.words.weekOf || '') ? raw.words.weekOf : '';
      if (weekOf && opensOn(weekOf) > today()) continue; // made early: it waits for its own start day (brief 16)
      weeks[id] = { id, title: raw.words.title || id, words: raw.words.words.map(parseW), story: null, imposter: false, weekOf, light: !!raw.words.light };
      order.push(id);
    }
    // oldest first by school week, so a week sent late to catch up never takes over the home (brief 16)
    order.sort((a, b) => (weeks[a].weekOf ? 1 : 0) - (weeks[b].weekOf ? 1 : 0) || (weeks[a].weekOf < weeks[b].weekOf ? -1 : weeks[a].weekOf > weeks[b].weekOf ? 1 : 0));
    latest = cur = weeks[order[order.length - 1]] || null;
    if (latest) await files(latest.id);
    for (const id of order) await extras(id); // every week's own files: its Boss, lines, plan and shop things (brief 16)
    const v = visit();
    if (v && weeks[v] && latest && v !== latest.id) { await files(v); cur = weeks[v]; keepVisit(v); } else keepVisit(null);
    if (banks) await banks;
    return cur;
  })();
  // back to a past week, or forward to this one (no id, or this week's)
  async function go(id) {
    await ready;
    if (!id || !weeks[id] || !latest || id === latest.id) { keepVisit(null); cur = latest; return cur; }
    await files(id);
    cur = weeks[id]; keepVisit(id);
    return cur;
  }

  /* ---------- brief 9: comebacks, Mix it up, and Rory's All weeks meter ----------
     A got word's next comeback is on its ladder entry, back: {due, gap, wob} (wob: the day it last slipped). pin and
     pdue are Rory's Bring it back more. A word got before brief 9 has no back yet: it's due a week after it was got. */
  const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function backOf(st) {
    if (st.back) return Object.assign({ due: '', gap: 7, wob: '' }, st.back);
    if (!isGot(st)) return null;
    return { due: addDays(st.days.slice().sort()[1], 7), gap: 7, wob: '' };
  }
  // every word of every week with its ladder state (the ladder read once)
  function everyWord() {
    const all = read();
    return order.flatMap(id => weeks[id].words.map(w => ({ w, week: id, st: Object.assign({ rung: 1, streak: 0, days: [] }, ((all[id] || {}).words || {})[w.plain]) })));
  }
  const keyOf = o => o.week + '|' + o.w.plain;
  // what fills a comeback slot, in order: a wobbly word due again; a pinned word that's due; a got word due its
  // comeback (the longest overdue first); an old week's word not got yet (the lowest rung first)
  function comebackPicks(k, exclude) {
    const t = today();
    const all = everyWord().filter(o => !exclude.has(keyOf(o))).map(o => Object.assign(o, { b: backOf(o.st) }));
    const byDue = (p, q) => (p.b.due < q.b.due ? -1 : p.b.due > q.b.due ? 1 : 0);
    const ranked = [
      ...shuf(all.filter(o => o.b && o.b.wob && o.b.due <= t)).sort(byDue),
      ...shuf(all.filter(o => o.st.pin && (o.st.pdue || '') <= t)),
      ...shuf(all.filter(o => o.b && !o.b.wob && o.b.due <= t)).sort(byDue),
      ...shuf(all.filter(o => latest && o.week !== latest.id && !isGot(o.st))).sort((p, q) => p.st.rung - q.st.rung),
    ];
    const out = [];
    for (const o of ranked) if (out.length < k && !out.some(p => keyOf(p) === keyOf(o))) out.push(Object.assign(o, { back: true }));
    return out;
  }
  // Mix it up: n words from every week, weighted to need (not got 4, wobbly 4, due 3, pinned +3, got and not due 1),
  // no more than 3 from one week; each at its own rung, a got word spelled whole
  function pickMix(n = 8) {
    const t = today();
    let pool = everyWord().map(o => {
      const g = isGot(o.st), b = backOf(o.st);
      return Object.assign(o, { wt: (!g || (b && b.wob) ? 4 : b && b.due <= t ? 3 : 1) + (o.st.pin ? 3 : 0) });
    });
    const out = [], per = {};
    while (out.length < n && pool.length) {
      let r = Math.random() * pool.reduce((s, o) => s + o.wt, 0), i = 0;
      while (i < pool.length - 1 && r >= pool[i].wt) r -= pool[i++].wt;
      const o = pool.splice(i, 1)[0];
      out.push(o);
      if ((per[o.week] = (per[o.week] || 0) + 1) >= 3) pool = pool.filter(p => p.week !== o.week);
    }
    return out.map(o => ({ w: o.w, rung: isGot(o.st) ? TOP : Math.min(TOP, Math.max(2, o.st.rung)), week: o.week, mix: true }));
  }
  // Rory's "Keeps tripping him": wobbly words, words missed 2 or more of their last 5 goes (the log's entries that carry
  // a week: Rampage, the Boss, Mix it up, Spray It, the Imposter), most misses first; and every pinned word
  function trippers(max = 8) {
    const goes = {};
    for (const e of (STORE.readLog ? STORE.readLog() : [])) if (e[6] && weeks[e[6]]) (goes[e[6] + '|' + e[2]] = goes[e[6] + '|' + e[2]] || []).push(e[3] ? 1 : 0);
    const list = everyWord().map(o => {
      const last = (goes[keyOf(o)] || []).slice(-5), b = backOf(o.st);
      return Object.assign(o, { goes: last, misses: last.filter(x => !x).length, wob: !!(b && b.wob), got: isGot(o.st), pin: !!o.st.pin, title: weeks[o.week].title });
    });
    const out = list.filter(o => o.wob || o.misses >= 2).sort((p, q) => q.misses - p.misses || q.wob - p.wob).slice(0, max);
    return out.concat(list.filter(o => o.pin && !out.includes(o)));
  }
  // Bring it back more: a pinned word is due 2 days after each go, until he's switched off
  function pin(word, id, on) {
    const all = read(), w = all[id] || (all[id] = { words: {}, story: false, boss: '' });
    const st = Object.assign({ rung: 1, streak: 0, days: [] }, w.words[word]);
    if (on) { st.pin = today(); st.pdue = today(); } else { delete st.pin; delete st.pdue; }
    w.words[word] = st; write(all);
  }
  const gotOf = id => (weeks[id] ? weeks[id].words : []).filter(x => isGot(state(x.plain, id))).length;
  // the Boss wakes at 10 loaded (24-3 A, "At 10 spelled whole once"), or every word in a week of fewer: a week's count
  // varies, 8 to 20 (Rory, on 24-9)
  const needOf = id => Math.min(10, weeks[id] ? weeks[id].words.length : 0);
  // each week for its card and the meter: got, the Boss, its first day and when it was last played
  function weekList() {
    const all = read(), seen = {};
    for (const e of (STORE.readLog ? STORE.readLog() : [])) {
      const id = e[6], d = String(e[0]).slice(0, 10);
      if (!id) continue;
      const s = seen[id] || (seen[id] = { first: d, last: d });
      if (d < s.first) s.first = d;
      if (d > s.last) s.last = d;
    }
    return order.map(id => {
      const w = all[id] || {}, s = seen[id] || {};
      return { id, title: weeks[id].title, weekOf: weeks[id].weekOf, light: weeks[id].light, total: weeks[id].words.length, got: gotOf(id), need: needOf(id), boss: w.boss || '', story: w.story || '',
        loaded: weeks[id].words.filter(x => isLoaded(state(x.plain, id))).length, // the Boss wakes at `need` loaded (brief 24)
        start: w.start || s.first || w.story || '', last: [s.last || '', w.story || '', w.boss || ''].sort().pop(), latest: weeks[id] === latest };
    });
  }
  /* ---------- brief 21: the days he played, and roughly how long ----------
     A day counts if anything was saved that day: an answer in the log (not the shop's own entries), a ladder date (a
     week's first day, its story, its Boss, a word spelled whole) or a Villain File read or cracked. That's brief 16's rule
     for a played week, which the shop's prices read from here (js/shop-data.js), so there is one rule, not two.
     Minutes come from the log's times alone: a sitting is a run of answers no more than 10 minutes apart, and lasts from
     its first answer to its last plus 2 minutes; a day's minutes are its sittings added up. The story, the shop and the
     Zoo log little or nothing, so it undercounts: the page says "about", and that's all it claims. Nothing is saved. */
  const SIT_GAP = 10, SIT_START = 2;
  const saved = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } };
  // played(from, to): { days: ['2026-12-01', ...] (oldest first), minutes: { '2026-12-01': 14, ... } }, both ends kept
  function played(from = '0000-00-00', to = '9999-99-99') {
    const days = new Set(), times = {};
    const add = s => {
      const d = /^\d{4}-\d{2}-\d{2}/.test(String(s || '')) ? String(s).slice(0, 10) : '';
      if (!d || d < from || d > to) return '';
      days.add(d); return d;
    };
    for (const e of saved('gullyLog', [])) {
      if (!e || e[1] === 'shop') continue;
      const d = add(e[0]), m = /T(\d{2}):(\d{2})/.exec(String(e[0]));
      if (d && m) (times[d] = times[d] || []).push(+m[1] * 60 + +m[2]);
    }
    for (const w of Object.values(saved('gullyLadder', {}))) {
      if (!w) continue;
      [w.start, w.story, w.boss].forEach(add);
      for (const st of Object.values(w.words || {})) (st && st.days || []).forEach(add);
    }
    for (const f of Object.values(saved('gullyFiles', {}))) if (f) [f.read, f.cracked].forEach(add);
    const minutes = {};
    for (const [d, ts] of Object.entries(times)) {
      ts.sort((a, b) => a - b);
      let n = 0, first = ts[0], last = ts[0];
      for (const x of ts.slice(1)) { if (x - last > SIT_GAP) { n += last - first + SIT_START; first = x; } last = x; }
      minutes[d] = n + last - first + SIT_START;
    }
    return { days: [...days].sort(), minutes };
  }

  window.GCH_WEEK_MORE = { go, get latest() { return latest; }, get ids() { return order.slice(); }, get visiting() { return !!cur && cur !== latest; },
    backOf, pickMix, trippers, pin, gotOf, needOf, weekList, addDays, played, startDay, dayName, weekStartOf, opensOn,
    mondayOf: weekStartOf }; // mondayOf: its old name, kept for code that still calls it (it follows the start day now)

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
    if (!w.start) w.start = today(); // the week's first day, for its card in Your weeks
    write(all);
  }
  const isGot = st => (st.days || []).length >= 2;
  function storyRead() {
    const { all, w } = wk();
    const first = !w.story;
    w.story = today();
    if (!w.start) w.start = today();
    cur.words.forEach(x => { const st = Object.assign({ rung: 1, streak: 0, days: [] }, w.words[x.plain]); if (st.rung < 2) st.rung = 2; w.words[x.plain] = st; });
    write(all);
    return first;
  }
  // one answer on a rung: move up after two first-go answers (NEED: one, if 24-1 says so), down one after a miss;
  // spelled whole right = a day
  function answer(word, rung, first, tries, game = 'rampage', id = cur && cur.id, { keep = false } = {}) {
    STORE.logAnswer(game, word, first, tries, rung, id);
    STORE.stamp();
    const st = state(word, id);
    if (st.rung < 2) st.rung = 2; // met already (playing it at all means it's past Meet it): not a step up
    const was = { rung: st.rung, got: isGot(st) };
    if (first) {
      if (rung >= TOP && !st.days.includes(today())) st.days = [...st.days, today()];
      if (rung === st.rung) {
        st.streak++;
        if (st.streak >= NEED && st.rung < TOP) { st.rung++; st.streak = 0; }
      }
      // spelled whole right, first go, wherever he was asked it whole (Load out, the Boss, a comeback): the word goes up
      // to Spell it whole, so no game asks him to build a word he has just spelled whole (brief 24)
      if (rung >= TOP && st.rung < TOP) { st.rung = TOP; st.streak = 0; }
    } else {
      st.streak = 0;
      if (rung === st.rung && st.rung > 2 && !keep) st.rung--; // keep: a miss partway through a climb (24-1 A) keeps the rung reached
    }
    // the comeback schedule (brief 9): got stays got; a whole-word go on a got word sets its next comeback
    if (rung >= TOP && game !== 'imposter' && isGot(st)) {
      const t = today();
      if (!was.got) st.back = { due: addDays(t, 7), gap: 7, wob: '' };
      else {
        const b = backOf(st);
        if (!first) { b.wob = t; b.due = addDays(t, 1); }                                        // a slip: it wobbles, back the next day he plays
        else if (b.wob) { if (t > b.wob) { b.wob = ''; b.gap = 7; b.due = addDays(t, 7); } }     // right first go on a later day: steady again
        else if (b.due <= t) { b.gap = Math.min(56, b.gap * 2); b.due = addDays(t, b.gap); }     // right, on time: the gap doubles
        st.back = b;
      }
    }
    if (st.pin) st.pdue = addDays(today(), 2); // Rory's Bring it back more: due 2 days after each go
    save(word, st, id);
    return { up: st.rung > was.rung, down: st.rung < was.rung, rung: st.rung, got: isGot(st), newlyGot: isGot(st) && !was.got };
  }
  const words = () => (cur ? cur.words : []);
  const gotCount = () => words().filter(x => isGot(state(x.plain))).length;
  // loaded (brief 24, 24-3 A and 24-5): spelled whole right at least once, on any day, in any game. The Boss wakes at
  // 10 loaded, or every word in a week of fewer (it was 10 got, which takes two days a word)
  const isLoaded = st => (st.days || []).length >= 1;
  const loadedCount = () => words().filter(x => isLoaded(state(x.plain))).length;
  const need = () => Math.min(10, words().length);
  const bossOpen = () => loadedCount() >= need();
  const bossBeaten = () => !!wk().w.boss;
  function beatBoss() { const { all, w } = wk(); if (!w.boss) w.boss = today(); write(all); } // the first win's day stays (a replay can't move it)
  // 23-52 'wait': the Boss won tonight, so he rests until tomorrow (only ever written with WEEK.LOSE = 'wait')
  function bossRest() { const { all, w } = wk(); w.bossRest = today(); write(all); }
  const bossResting = () => { const w = wk().w; return window.WEEK.LOSE === 'wait' && !w.boss && w.bossRest === today(); };
  const storyDone = () => !!wk().w.story || !!(cur && cur.light); // a catch-up week has no story to wait on (brief 16, 16-9)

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
  // the story's chapter questions (brief 10): five chips for a right answer, the first time each week
  // (quiz: { <chapter>: the day })
  function payQuiz(c) { const { all, w } = wk(); const qz = w.quiz || (w.quiz = {}); if (qz[c]) return false; qz[c] = today(); write(all); return true; }

  // the words for a Rampage round, each at its own rung: the lowest rungs first, a got word now and then,
  // and, in this week's Rampage, comeback slots for old words (brief 9: comebackPicks below)
  function pickRound(n = 8, { comebacks = false } = {}) {
    const list = words().map(x => ({ w: x, st: state(x.plain), week: cur.id }));
    // a word spelled whole today waits for tomorrow (brief 24, 24-4 A): a second whole spelling the same day can't make
    // it got, so the round asks his other words first; if nothing else is left, it's asked anyway
    const t = today(), waits = o => !isGot(o.st) && (o.st.days || []).includes(t);
    const notGot = shuf(list.filter(o => !isGot(o.st) && !waits(o))).sort((a, b) => a.st.rung - b.st.rung);
    const got = shuf(list.filter(o => isGot(o.st)));
    const later = shuf(list.filter(waits));
    const base = m => {
      const a = notGot.slice(0, m - (got.length ? 1 : 0)).concat(got.slice(0, Math.max(1, m - notGot.length))).slice(0, m);
      for (const o of later) if (a.length < m) a.push(o);
      return a;
    };
    // comeback slots: Rampage on this week only, once there's an older week; one slot, two once the Boss is beaten
    const k = comebacks && cur === latest && order.length > 1 ? (bossBeaten() ? 2 : 1) : 0;
    let out = base(n);
    if (k) {
      out = base(n - k);
      out = out.concat(comebackPicks(k, new Set(out.map(keyOf))));
      for (const o of base(n)) if (out.length < n && !out.some(p => keyOf(p) === keyOf(o))) out.push(o); // no comeback due: this week's words fill in
    }
    return shuf(out).map(o => ({ w: o.w, rung: o.back && isGot(o.st) ? TOP : Math.min(TOP, Math.max(2, o.st.rung)), week: o.week, back: !!o.back }));
  }

  /* ---------- Load out for the Boss (brief 24, 24-5 A, Rory 3 Dec 2026, "Yes, as the mock") ----------
     Gully's gear rack: a slot for each of the week's words. A slot is read from what's already saved, nothing new:
       gold    got (spelled whole right on two days)
       power   loaded on an earlier day: spell it whole again today and it's got ("Power up")
       loaded  spelled whole today: power it up on another day
       open    not loaded yet: hear it, type it whole
       wait    missed in Load out: it waits until Rampage (or Spray It) has it at Fix it, and never twice in a day
     "Tried today" and "missed" come from the log's Load out entries (game 'loadout'), stamped on the device's clock. */
  const realDay = () => ymd(new Date());
  function loadout(id = cur && cur.id) {
    const wkx = weeks[id]; if (!wkx) return { slots: [], ready: 0, loaded: 0, need: 0 };
    const t = today(), d0 = realDay(), tried = new Set(), missed = new Set(), cameBack = new Set();
    for (const e of (STORE.readLog ? STORE.readLog() : [])) {
      if (!e || e[6] !== id) continue;
      // a lesson's comeback right from memory on an earlier day (24-12 'tomorrow'): its slot opens without waiting for Rampage
      if (e[1] === 'comeback' && e[3] && String(e[0]).slice(0, 10) < d0) cameBack.add(e[2]);
      if (e[1] !== 'loadout') continue;
      if (String(e[0]).slice(0, 10) === d0) tried.add(e[2]);
      if (!e[3]) missed.add(e[2]);
    }
    const slots = wkx.words.map(w => {
      const st = state(w.plain, id);
      const kind = isGot(st) ? 'gold'
        : isLoaded(st) ? (st.days.includes(t) || tried.has(w.plain) ? 'loaded' : 'power')
          : tried.has(w.plain) || (missed.has(w.plain) && st.rung < 3 && !cameBack.has(w.plain)) ? 'wait' : 'open';
      return { w, st, kind, today: tried.has(w.plain) };
    });
    return { slots, ready: slots.filter(s => s.kind === 'open' || s.kind === 'power').length, loaded: slots.filter(s => s.kind !== 'open' && s.kind !== 'wait').length, need: needOf(id) };
  }
  // one go at a slot: right first go loads it (or powers it up) as any whole spelling does; a miss is logged and
  // changes nothing on the ladder (a miss costs nothing)
  function loadoutGo(word, right, id = cur && cur.id) {
    if (right) return answer(word, TOP, true, 1, 'loadout', id);
    STORE.logAnswer('loadout', word, false, 1, TOP, id);
    STORE.stamp();
    return null;
  }
  // a lesson's comeback, from memory at the end of the round (24-10 A, 24-12 by COMEBACK above): right with 'today', it
  // loads today as that day's spelling whole (it was a miss before, so it counts once); otherwise it's logged, and a right
  // go with 'tomorrow' opens the slot tomorrow (loadout() reads the log). Logged as 'comeback', so the slot's own tries
  // today stay as they were.
  function comebackGo(word, right, id = cur && cur.id) {
    if (right && COMEBACK === 'today') return answer(word, TOP, true, 1, 'comeback', id);
    STORE.logAnswer('comeback', word, !!right, 1, TOP, id);
    STORE.stamp();
    return null;
  }

  window.WEEK = { ready, get cur() { return cur; }, weeks, today, RUNGS, TOP, CLIMB, NEED, COMEBACK, comebackGo, LOSE, bossRest, bossResting, state, answer, storyRead, storyDone, caught, catchWord, jarPaid, payJar, payQuiz, gotCount, loadedCount, isLoaded, need, bossOpen, bossBeaten, beatBoss, pickRound, isGot, parseW, loadout, loadoutGo };
})();
// brief 9's part of WEEK, added here so the export line above stays as other briefs extend it
Object.defineProperties(window.WEEK, Object.getOwnPropertyDescriptors(window.GCH_WEEK_MORE));
delete window.GCH_WEEK_MORE;
// brief 16's part (the weekly drop): the week's Boss, and a week's own extra files
Object.assign(window.WEEK, window.GCH_WEEK_DROP);
delete window.GCH_WEEK_DROP;
