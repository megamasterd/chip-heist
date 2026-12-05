/* Gully's Chip Heist: Load out for the Boss (brief 24, 24-5 A; Rory, 3 Dec 2026, "Yes, as the mock", the mock at
   mocks/loadout.html on main). A game of its own, the step before the Boss, open from the first day with no climbing:
   - Gully's gear (the crew's kit case since 24-8) has a slot for each of the week's words. A slot shows the power it holds (js/powers.js) and how
     many chunks its word has, never the spelling.
   - He picks a slot (the next ready one is picked for him), hears the word, and types it whole on the game's keyboard.
     The voice only says the word. No timer.
   - Right first go loads the power with a clunk (a still frame in calm mode) and counts as that day's whole spelling
     (js/week.js loadoutGo): the word goes up to Spell it whole and is on its way to got. Ten chips, as Spell it whole.
   - A miss costs nothing: the word is shown in its chunks, and it goes back to Rampage and Spray It to build. Its slot
     opens again once the word reaches Fix it there, and never twice in a day.
   - On a later day a loaded slot says "Power up": spelled whole again, it turns gold, got (two days).
   - Ten loaded wakes the Boss (24-3 A). In the fight, the loaded words are his moves (js/rampage.js).
   - It's on the home, and at the end of every game (Home, or Load out with how many are ready). From Rampage and Plan the
     heist, which are their own pages, the way here is home and straight on (sessionStorage gchOpen, read once).
   - The room (24-8 B, Rory 3 Dec 22:08, "The crew's back room"): the crew's back room before the job. A lamp hangs over
     the kit case, and each word's tool drops into its slot as he loads it. On the wall above Gully is the blueprint of
     this week's heist place, drawn from the Heist Map's own data (js/heist-map.js: the week's "heist" in its words.js,
     its city, and its district's shape, roads and river), so it changes every week with nothing drawn a week. The Boss's
     mugshot hangs by the lamp: grey while he sleeps, stamped Awake at ten, Caught once he's beaten. A week with no heist
     (a catch-up week, or before the Heist Map is in) shows the mugshot only.
   Everything is read from what's saved (the ladder and the log). Nothing new is saved. */
(function () {
  const { $, $$, esc } = G;
  const I = ART.I;
  const pick = a => a[Math.random() * a.length | 0];
  const bossName = () => (WEEK.bossName ? WEEK.bossName() : 'Grumblor');
  // "The Harbour" in a sentence: "the Harbour" (as the Heist Map has it)
  const inLine = n => n.replace(/^The /, 'the ');
  // Gully's lines (he squawks; the words are on screen). On the line lists for brief 24 and 24-8.
  const SAY = {
    start: ['Gear up. Every word you spell is a tool for the job.'],
    job: place => [`Gear up. Tonight’s job is ${inLine(place)}.`],
    loaded: ['In the case. That one’s coming with us.', 'Loaded. The Boss won’t like that.'],
    gold: ['Gold. That one’s yours for good.'],
    miss: ['Not yet. That one needs building first.'],
    missUp: ['Not today. Power it up tomorrow.'],
    awake: n => [`${n} in the case. ${bossName()}’s awake.`],
    full: ['Every slot gold. Go and flatten him.'],
    none: ['Nothing to load right now. Rampage builds the rest.'],
  };
  let at = -1, heard = 0, after = false, kb = null, slots = [], backing = false, visit = 0;
  // a line that sends him to Rampage carries the button that goes there (brief 25-1)
  const RP = '<button class="btn hot small lo-rp" id="loRp" type="button">Rampage</button>';
  const wireRp = () => { const b = $('#loRp'); if (b) b.onclick = () => { AUDIO.play('whoosh'); NAV.away('rampage.html'); }; };
  // Rampage can still build something here: a slot waiting for it (not one waiting for tomorrow)
  const rpCan = () => slots.some(s => s.kind === 'wait' && !s.today);

  /* ---------- a lesson's comeback (24-10 A; what a right go does is WEEK.COMEBACK, 24-12) ----------
     A word he misses gets the lesson (js/loadout-lesson.js), then comes back at the end of the round, from memory, once at
     least one other go has come in between (or when he next opens Load out today). Kept for today in this tab only
     (sessionStorage), so nothing new is saved. */
  const BACK_KEY = 'gchBack';
  function backList() { try { const b = JSON.parse(sessionStorage.getItem(BACK_KEY) || 'null'); return b && b.day === WEEK.today() && b.week === WEEK.cur.id ? b.words : []; } catch (e) { return []; } }
  function setBack(words) { try { sessionStorage.setItem(BACK_KEY, JSON.stringify({ day: WEEK.today(), week: WEEK.cur.id, words })); } catch (e) { /* private mode: no comeback */ } }
  const isBack = plain => backList().some(b => b.p === plain);
  const gapAll = () => setBack(backList().map(b => Object.assign(b, { gap: (b.gap || 0) + 1 }))); // another go came in between

  /* ---------- the room (24-8 B) ---------- */
  const OUT = '#0b0710';
  const LAMP = `<svg viewBox="0 0 120 56" aria-hidden="true"><path d="M44 4h32l40 44H4Z" fill="#2f4a3c" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/><path d="M8 46h104" stroke="#ffd23f" stroke-width="5"/></svg>`;
  // this week's heist on the Heist Map: { place, where, svg }, or null (no heist, no city drawn, or no Heist Map yet)
  function heist() {
    try {
      const cur = WEEK.cur, H = window.HEIST;
      const h = ((((window.GCH_WEEKS || {})[cur.id] || {}).words || {}).heist) || null;
      if (!H || !h || !h.place || !h.district) return null;
      const city = H.cityOf(cur.weekOf), art = city && H.CITY_ART[city.id], d = art && art.districts[h.district];
      if (!d) return null;
      const mine = (H.plan(city) || []).find(p => p.s && p.s.id === cur.id);
      const spot = (mine && mine.spot) || d.spots[0];
      const name = ((city.districts || []).find(x => x.id === h.district) || {}).name || '';
      return { place: h.place, where: name, svg: blueprint(art, h.district, spot) };
    } catch (e) { return null; }
  }
  // the district on blueprint paper: its outline over the city's coast, river and roads (the Heist Map's own drawing, in
  // white lines), the other districts faint, and an X on the heist's spot. No words in it: the place is on a tag below.
  function blueprint(art, id, spot) {
    const pts = art.districts[id].pts.split(' ').map(p => p.split(',').map(Number));
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    let x0 = Math.min(...xs) - 30, x1 = Math.max(...xs) + 30, y0 = Math.min(...ys) - 30, y1 = Math.max(...ys) + 30;
    let w = x1 - x0, h = y1 - y0;
    const R = 2.5; // the sheet's shape: wide, as a plan is
    if (w / h < R) { const nw = h * R; x0 -= (nw - w) / 2; w = nw; } else { const nh = w / R; y0 -= (nh - h) / 2; h = nh; }
    const ln = (d, c, wd, dash) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${wd}"${dash ? ` stroke-dasharray="${dash}"` : ''} stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;
    const others = Object.entries(art.districts).filter(([k]) => k !== id).map(([, g]) => `<polygon points="${g.pts}" fill="none" stroke="#7fa6dd" stroke-width="2" vector-effect="non-scaling-stroke"/>`).join('');
    const [sx, sy] = spot, k = w / 12;
    // one picture (an image of the drawing), so nothing in it reaches past the sheet's edge
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="500" height="200" viewBox="${x0.toFixed(1)} ${y0.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}"><defs><pattern id="loBpGrid" width="${(w / 14).toFixed(1)}" height="${(w / 14).toFixed(1)}" patternUnits="userSpaceOnUse"><path d="M${(w / 14).toFixed(1)} 0H0V${(w / 14).toFixed(1)}" fill="none" stroke="#3d73b8" stroke-width="1" vector-effect="non-scaling-stroke"/></pattern></defs>
      <rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="#1f4f8f"/><rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="url(#loBpGrid)"/>
      ${ln(art.coast, '#cfe0ff', 3)}${others}<polygon points="${art.districts[id].pts}" fill="#2a62a8" stroke="#f2f7ff" stroke-width="5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
      ${ln(art.river, '#f2f7ff', 3)}${(art.roads || []).map(r => ln(r, '#cfe0ff', 3, '8 7')).join('')}
      <circle cx="${sx}" cy="${sy}" r="${(k * .8).toFixed(1)}" fill="none" stroke="#ff8a8a" stroke-width="4" vector-effect="non-scaling-stroke"/>
      ${ln(`M${sx - k / 2} ${sy - k / 2}L${sx + k / 2} ${sy + k / 2}M${sx + k / 2} ${sy - k / 2}L${sx - k / 2} ${sy + k / 2}`, '#ff8a8a', 6)}</svg>`;
    return `<img class="lo-bpsvg" alt="" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}">`;
  }
  // the Boss's mugshot: the week's own Boss (brief 16), or Grumblor; grey asleep, Awake at ten, Caught once beaten
  function mugHTML() {
    const b = WEEK.boss && WEEK.boss();
    const art = (b && b.svg) || ART.CARD.boss;
    return `<span class="lo-mug" id="loMug" aria-hidden="true"><span class="art">${art}</span><span class="tag">${esc(bossName())}</span><span class="stamp" id="loStamp"></span></span>`;
  }
  function mugState() {
    const m = $('#loMug'), st = $('#loStamp'); if (!m || !st) return;
    const caught = WEEK.bossBeaten && WEEK.bossBeaten(), awake = caught || WEEK.loadedCount() >= WEEK.need();
    m.classList.toggle('awake', !!awake); m.classList.toggle('caught', !!caught);
    st.textContent = caught ? 'Caught' : awake ? 'Awake' : '';
  }

  function open() {
    if (!WEEK.cur) return;
    const gully = ART.withLook('noir', () => ART.gully(230, '20 -20 380 440'));
    const job = heist();
    G.show('loadout', `<div class="play lo room"><div class="bgnight"></div>
  <div class="topbar">${G.backBtn()}<span class="title">Load out</span><span class="lo-lamp" id="loLamp" aria-hidden="true"><i class="cord"></i>${LAMP}<i class="bulb"></i></span>${mugHTML()}<span class="tright" style="margin-left:auto">${G.pill()}</span></div>
  <div class="lo-body">
    <div class="lo-side${job ? ' withbp' : ''}">${job ? `<div class="lo-bp"><i class="pin l" aria-hidden="true"></i><i class="pin r" aria-hidden="true"></i>${job.svg}<span class="lo-bpt">${esc(job.place)}${job.where ? `<br>at ${esc(inLine(job.where))}` : ''}</span></div>` : ''}<div class="bubble" id="loSay"></div><div class="lo-g">${gully}</div></div>
    <div class="lo-main">
      <div class="lo-rack"><div class="lo-rh"><b class="lo-tag">Gully’s gear</b><span class="lo-count lo-tag" id="loCount"></span></div><div class="lo-slots" id="loSlots"></div></div>
      <div class="lo-line kb-band"><div class="lo-trow"><span class="lo-mini" id="loMini" aria-hidden="true"></span><div class="lo-typed" id="loTyped"></div></div><p class="lo-msg" id="loMsg" role="status"></p></div>
    </div>
  </div>
  <div class="lo-kb" id="loKb"></div></div>`);
    NAV.here('loadout', null, () => G.home()); // a step from the home, wherever he came from: its arrow goes home (brief 20)
    // the keyboard is the lesson's while it's open (24-10)
    if (window.LESSON) LESSON.close(false);
    // the typing box (brief 27, js/keyboard.js): the room dims while he types and the line sits big above the keys,
    // the bar goes between letters, a held delete stops at each chunk. The lesson borrows it for Cover it.
    const lesson = () => window.LESSON && LESSON.on;
    kb = KB.box({
      keys: $('#loKb'), line: $('#loTyped'), screen: $('.play.lo'), lift: [$('.lo-line')],
      key: k => { if (lesson()) return LESSON.key(k); if (after) { next(); return true; } return at < 0; }, // after a go: a key for the next one
      back: held => (lesson() ? LESSON.back(held) : after || at < 0 ? '' : undefined),
      onFire: () => (lesson() ? LESSON.fire() : fire()),
      onHear: () => (lesson() ? LESSON.hear() : hear()),
      onChange: () => drawDials(),
    });
    at = -1; after = false; backing = false; visit = Date.now();
    draw();
    const s = WEEK.loadout();
    say(s.slots.every(x => x.kind === 'gold') ? SAY.full : s.ready ? (job ? SAY.job(job.place) : SAY.start) : SAY.none);
    next(false);
  }
  const say = lines => { const b = $('#loSay'); if (b) b.textContent = pick(lines); };
  const msg = h => { const m = $('#loMsg'); if (m) m.innerHTML = h; };

  function draw(fresh = -1) {
    const s = WEEK.loadout();
    slots = s.slots;
    $('#loCount').textContent = `${s.loaded} of ${slots.length} loaded`;
    $('#loSlots').innerHTML = slots.map((x, i) => {
      const k = x.kind, power = POWERS.name(x.w);
      const lab = k === 'gold' ? 'Got' : k === 'power' ? '<span class="lo-up">Power up</span>' : k === 'wait' ? `<span class="lo-wait">${isBack(x.w.plain) ? 'Back later' : 'After Rampage'}</span>` : esc(power);
      const shown = k === 'gold' || k === 'power' || k === 'loaded';
      return `<button class="lo-slot ${k}${i === at ? ' pick' : ''}${i === fresh && !G.calm() ? ' clunk' : ''}" data-i="${i}" aria-label="${esc(shown ? x.w.plain : `Slot ${i + 1}, ${power}`)}">
        ${shown ? `<span class="ic">${POWERS.ICON[power]}</span>${PAST.wordHTML(x.w)}` : lockHTML(x.w, i)}<span class="pw">${lab}</span></button>`;
    }).join('');
    $$('.lo-slot').forEach(b => b.onclick = () => tap(+b.dataset.i));
    // a week's count varies, 8 to 20 (Rory, on 24-9): held sideways, as many across as two rows need (4 for 8 words), and
    // never more than 7, so a bigger week takes a third row; if the case can't show it all, only the case scrolls, and
    // the picked slot is kept in view
    $('#loSlots').style.setProperty('--lo-cols', Math.max(4, Math.min(7, Math.ceil(slots.length / 2))));
    const pk = $('.lo-slot.pick'); if (pk) pk.scrollIntoView({ block: 'nearest' });
    mugState();
    if (kb) { kb.draw(); kb.off = at < 0 && !after && !(window.LESSON && LESSON.on); }
  }
  /* the padlocks (24-13 A, Rory 4 Dec 13:02, "Padlocks, clicking as he types"): a slot not loaded yet has a padlock with
     one dial a chunk (how many chunks, never the letters). As he types the word whole, each dial clicks green the moment
     its chunk goes in right, in order: on the small lock beside his typing and on the slot's own padlock. Only Fire
     counts, so a word he fixes before Fire is still right first go. */
  let clicked = 0;
  const inNow = () => (at >= 0 && slots[at] && window.LESSON && kb ? LESSON.countIn(slots[at].w, kb.text) : 0);
  function lockHTML(w, i) {
    const n = i === at ? inNow() : 0;
    return `<span class="lo-lock" aria-hidden="true"><i class="sh"></i><span class="bd">${w.syl.map((c, k) => `<i class="${k < n ? 'in' : ''}"></i>`).join('')}</span></span>`;
  }
  function drawDials() {
    const n = inNow(), w = at >= 0 && slots[at] ? slots[at].w : null, mini = $('#loMini');
    if (mini) mini.innerHTML = w ? w.syl.map((c, k) => `<i class="${k < n ? 'in' : ''}"></i>`).join('') : '';
    if (mini) mini.hidden = !w;
    const b = at >= 0 ? $(`.lo-slot[data-i="${at}"] .lo-lock .bd`) : null;
    if (b) [...b.children].forEach((d, k) => d.classList.toggle('in', k < n));
    if (n > clicked && !after) AUDIO.play('tile', { vol: .8 }); // the click as a chunk goes in
    clicked = n;
  }
  // the word he's typing is the box's (it starts empty on each slot)
  const setWord = () => { if (kb) kb.word(at >= 0 && slots[at] ? slots[at].w : null, { max: 18 }); };

  // the next slot that's ready (open, or one to power up), after the one he's on
  function next(speak = true) {
    after = false;
    const n = slots.length;
    let i = -1;
    for (let k = 1; k <= n; k++) { const j = (Math.max(at, -1) + k + n) % n; if (slots[j].kind === 'open' || slots[j].kind === 'power') { i = j; break; } }
    backing = false;
    // nothing else ready: a lesson's word comes back, once another go has come in between (or from an earlier visit)
    if (i < 0) {
      const b = backList().find(x => (x.gap || 0) >= 1 || x.v !== visit), j = b ? slots.findIndex(s => s.w.plain === b.p) : -1;
      if (j >= 0) {
        at = j; backing = true; setWord(); draw();
        msg('<b>Back again:</b> hear it, type it whole.'); say(['This lock again. From memory this time.']);
        if (speak) setTimeout(hear, 250);
        return;
      }
    }
    at = i;
    setWord();
    draw();
    if (i < 0) { msg(backList().length ? 'Back later: it comes back after another go.' : rpCan() ? RP : ''); wireRp(); return; }
    msg(slots[i].kind === 'power' ? 'Power up: spell it whole again.' : 'Hear it. Type it whole.');
    if (speak) setTimeout(hear, 250);
  }
  function tap(i) {
    const x = slots[i];
    AUDIO.play('tap');
    if (x.kind === 'open' || x.kind === 'power') { at = i; after = false; setWord(); draw(); msg(x.kind === 'power' ? 'Power up: spell it whole again.' : 'Hear it. Type it whole.'); heard = 0; hear(); return; }
    msg(x.kind === 'gold' ? 'Got. That one’s yours.' : x.kind === 'loaded' ? 'Loaded today. Power it up tomorrow.' : isBack(x.w.plain) ? 'Back later: it comes back at the end of the round.' : x.today ? 'Back here tomorrow.' : `Not yet. Build it in Rampage first. ${RP}`);
    wireRp();
  }
  function hear() { if (at < 0) return; heard++; AUDIO.word(slots[at].w.plain, { slow: heard % 2 === 0 }); }
  function fire() {
    if (after) { next(); return; }
    if (at < 0 || !kb || !kb.text) return;
    if (backing) return comeback();
    const typed = kb.text, x = slots[at], right = typed === x.w.plain.toLowerCase(), was = WEEK.loadedCount(), up = x.kind === 'power';
    WEEK.loadoutGo(x.w.plain, right);
    gapAll();
    after = true;
    if (right) {
      AUDIO.play('right');
      kb.light(); // its chunks light up (27-2 A)
      G.addChips(10); G.bumpChips(10);
      draw(at);
      const lamp = $('#loLamp'); if (lamp && !G.calm()) { lamp.classList.remove('swing'); void lamp.offsetWidth; lamp.classList.add('swing'); }
      msg(up ? `<b>Powered up: got!</b> Spelled whole on two days.` : `<b>Loaded: ${esc(POWERS.name(x.w))}.</b> Spelled whole today.`);
      const now = WEEK.loadedCount(), need = WEEK.need();
      say(was < need && now >= need ? SAY.awake(now) : slots.every(s => s.kind === 'gold') ? SAY.full : up ? SAY.gold : SAY.loaded);
      setTimeout(() => { if (after && $('#loSlots')) next(); }, 1600);
    } else {
      // a miss: the lesson (24-10 A), then the word is back at the end of the round
      AUDIO.play('wrong', { vol: .6 });
      draw();
      const go = typed;
      LESSON.open({ w: x.w, go, box: kb, done: () => { setBack(backList().filter(b => b.p !== x.w.plain).concat([{ p: x.w.plain, gap: 0, v: visit }])); after = false; if ($('#loSlots')) next(); } });
    }
  }
  // the lesson's word, back from memory (24-12 by WEEK.COMEBACK): right with 'today', it loads as today's spelling whole
  function comeback() {
    const typed = kb.text, x = slots[at], right = typed === x.w.plain.toLowerCase(), was = WEEK.loadedCount(), up = WEEK.isLoaded(WEEK.state(x.w.plain)); // loaded on an earlier day: this was its power-up
    WEEK.comebackGo(x.w.plain, right);
    setBack(backList().filter(b => b.p !== x.w.plain)); gapAll();
    backing = false; after = true;
    if (right) {
      AUDIO.play('right');
      kb.light();
      if (WEEK.COMEBACK === 'today') {
        G.addChips(10); G.bumpChips(10);
        draw(at);
        const lamp = $('#loLamp'); if (lamp && !G.calm()) { lamp.classList.remove('swing'); void lamp.offsetWidth; lamp.classList.add('swing'); }
        const got = (WEEK.state(x.w.plain).days || []).length >= 2, now = WEEK.loadedCount(), need = WEEK.need();
        msg(got ? '<b>Powered up from memory: got!</b> Spelled whole on two days.' : '<b>Loaded from memory!</b> Spelled whole today. Power it up tomorrow and it’s got.');
        say(was < need && now >= need ? SAY.awake(now) : ['Cracked it from memory. In the case.']);
      } else {
        draw();
        msg(up ? '<b>From memory!</b> Power it up tomorrow.' : WEEK.COMEBACK === 'tomorrow' ? '<b>From memory!</b> Its lock opens again tomorrow: load it then.' : '<b>From memory!</b> Rampage will build it with you, then it’s back here.');
        say(['Cracked it from memory.']);
      }
      setTimeout(() => { if (after && $('#loSlots')) next(); }, 1600);
    } else {
      AUDIO.play('wrong', { vol: .6 });
      draw();
      // a loaded word stays loaded after a miss (week.js), so it's powered up tomorrow; one not loaded goes to Rampage
      msg(`Not yet. Here it is: ${PAST.wordHTML(x.w)}. ${up ? 'Power it up tomorrow.' : `Rampage will build it with you. ${RP}`} <span class="lo-go">Tap a key for the next one.</span>`);
      wireRp();
      say(up ? SAY.missUp : SAY.miss);
    }
  }

  // (each game's end card offers Load out through js/powers.js: POWERS.endHTML and POWERS.wireEnd)
  // back from Rampage or Plan the heist with "Load out" pressed there: straight on to it
  function fromAway() {
    let v = null;
    try { v = sessionStorage.getItem('gchOpen'); sessionStorage.removeItem('gchOpen'); } catch (e) { /* none */ }
    if (v === 'loadout') open();
  }
  window.LOADOUT = { open, fromAway };
})();
