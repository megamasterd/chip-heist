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
  let at = -1, typed = '', heard = 0, after = false, kb = null, slots = [];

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
      <div class="lo-line"><div class="lo-typed" id="loTyped"></div><p class="lo-msg" id="loMsg" role="status"></p></div>
    </div>
  </div>
  <div class="lo-kb" id="loKb"></div></div>`);
    NAV.here('loadout', null, () => G.home()); // a step from the home, wherever he came from: its arrow goes home (brief 20)
    kb = KB.make($('#loKb'), { onKey, onBack, onFire: fire, onHear: hear });
    at = -1; typed = ''; after = false;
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
      const lab = k === 'gold' ? 'Got' : k === 'power' ? '<span class="lo-up">Power up</span>' : k === 'wait' ? '<span class="lo-wait">After Rampage</span>' : esc(power);
      const shown = k === 'gold' || k === 'power' || k === 'loaded';
      return `<button class="lo-slot ${k}${i === at ? ' pick' : ''}${i === fresh && !G.calm() ? ' clunk' : ''}" data-i="${i}" aria-label="${esc(shown ? x.w.plain : `Slot ${i + 1}, ${power}`)}">
        <span class="ic">${POWERS.ICON[power]}</span>${shown ? PAST.wordHTML(x.w) : `<span class="dots" aria-hidden="true">${x.w.syl.map(() => '<i></i>').join('')}</span>`}<span class="pw">${lab}</span></button>`;
    }).join('');
    $$('.lo-slot').forEach(b => b.onclick = () => tap(+b.dataset.i));
    mugState();
    drawTyped();
    if (kb) kb.off = at < 0 && !after;
  }
  const drawTyped = () => { $('#loTyped').innerHTML = [...typed].map(ch => `<span>${esc(ch)}</span>`).join('') || '<span class="lo-hint">Type it here</span>'; };

  // the next slot that's ready (open, or one to power up), after the one he's on
  function next(speak = true) {
    after = false; typed = '';
    const n = slots.length;
    let i = -1;
    for (let k = 1; k <= n; k++) { const j = (Math.max(at, -1) + k + n) % n; if (slots[j].kind === 'open' || slots[j].kind === 'power') { i = j; break; } }
    at = i;
    draw();
    if (i < 0) { msg(''); return; }
    msg(slots[i].kind === 'power' ? 'Power up: spell it whole again.' : 'Hear it. Type it whole.');
    if (speak) setTimeout(hear, 250);
  }
  function tap(i) {
    const x = slots[i];
    AUDIO.play('tap');
    if (x.kind === 'open' || x.kind === 'power') { at = i; after = false; typed = ''; draw(); msg(x.kind === 'power' ? 'Power up: spell it whole again.' : 'Hear it. Type it whole.'); heard = 0; hear(); return; }
    msg(x.kind === 'gold' ? 'Got. That one’s yours.' : x.kind === 'loaded' ? 'Loaded today. Power it up tomorrow.' : x.today ? 'Back here tomorrow.' : 'Not yet. Build it in Rampage first.');
  }
  function hear() { if (at < 0) return; heard++; AUDIO.word(slots[at].w.plain, { slow: heard % 2 === 0 }); }
  function onKey(k) { if (after) { next(); return; } if (at < 0 || typed.length >= 18) return; typed += k; drawTyped(); }
  function onBack() { if (after || at < 0) return; typed = typed.slice(0, -1); drawTyped(); }
  function fire() {
    if (after) { next(); return; }
    if (at < 0 || !typed) return;
    const x = slots[at], right = typed === x.w.plain.toLowerCase(), was = WEEK.loadedCount(), up = x.kind === 'power';
    WEEK.loadoutGo(x.w.plain, right);
    after = true;
    if (right) {
      AUDIO.play('right');
      G.addChips(10); G.bumpChips(10);
      draw(at);
      const lamp = $('#loLamp'); if (lamp && !G.calm()) { lamp.classList.remove('swing'); void lamp.offsetWidth; lamp.classList.add('swing'); }
      msg(up ? `<b>Powered up: got!</b> Spelled whole on two days.` : `<b>Loaded: ${esc(POWERS.name(x.w))}.</b> Spelled whole today.`);
      const now = WEEK.loadedCount(), need = WEEK.need();
      say(was < need && now >= need ? SAY.awake(now) : slots.every(s => s.kind === 'gold') ? SAY.full : up ? SAY.gold : SAY.loaded);
      setTimeout(() => { if (after && $('#loSlots')) next(); }, 1600);
    } else {
      AUDIO.play('wrong', { vol: .6 });
      draw();
      msg(`Not yet. Here it is: ${PAST.wordHTML(x.w)}. ${up ? 'Power it up tomorrow.' : 'Rampage will build it with you.'} <span class="lo-go">Tap a key for the next one.</span>`);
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
