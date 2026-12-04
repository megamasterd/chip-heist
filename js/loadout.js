/* Gully's Chip Heist: Load out for the Boss (brief 24, 24-5 A; Rory, 3 Dec 2026, "Yes, as the mock", the mock at
   mocks/loadout.html on main). A game of its own, the step before the Boss, open from the first day with no climbing:
   - Gully's gear rack has a slot for each of the week's words. A slot shows the power it holds (js/powers.js) and how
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
   Everything is read from what's saved (the ladder and the log). Nothing new is saved. */
(function () {
  const { $, $$, esc } = G;
  const I = ART.I;
  const pick = a => a[Math.random() * a.length | 0];
  const bossName = () => (WEEK.bossName ? WEEK.bossName() : 'Grumblor');
  // Gully's lines (he squawks; the words are on screen). On the line list for brief 24.
  const SAY = {
    start: ['Load the rack. Every word you spell is a power for the fight.'],
    loaded: ['Clunk. That one’s staying.', 'Loaded. The Boss won’t like that.'],
    gold: ['Gold. That one’s yours for good.'],
    miss: ['Not yet. That one needs building first.'],
    missUp: ['Not today. Power it up tomorrow.'],
    awake: n => [`${n} loaded. ${bossName()}’s awake.`],
    full: ['Every slot gold. Go and flatten him.'],
    none: ['Nothing to load right now. Rampage builds the rest.'],
  };
  let at = -1, typed = '', heard = 0, after = false, kb = null, slots = [];

  function open() {
    if (!WEEK.cur) return;
    const gully = ART.withLook('noir', () => ART.gully(230, '20 -20 380 440'));
    G.show('loadout', `<div class="play lo"><div class="bgnight"></div>
  <div class="topbar">${G.backBtn()}<span class="title">Load out</span><span class="tright" style="margin-left:auto">${G.pill()}</span></div>
  <div class="lo-body">
    <div class="lo-side"><div class="bubble" id="loSay"></div><div class="lo-g">${gully}</div></div>
    <div class="lo-main">
      <div class="lo-rack"><div class="lo-rh"><b>Gully’s gear rack</b><span class="lo-count" id="loCount"></span></div><div class="lo-slots" id="loSlots"></div></div>
      <div class="lo-line"><div class="lo-typed" id="loTyped"></div><p class="lo-msg" id="loMsg" role="status"></p></div>
    </div>
  </div>
  <div class="lo-kb" id="loKb"></div></div>`);
    NAV.here('loadout', null, () => G.home()); // a step from the home, wherever he came from: its arrow goes home (brief 20)
    kb = KB.make($('#loKb'), { onKey, onBack, onFire: fire, onHear: hear });
    at = -1; typed = ''; after = false;
    draw();
    const s = WEEK.loadout();
    say(s.slots.every(x => x.kind === 'gold') ? SAY.full : s.ready ? SAY.start : SAY.none);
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
