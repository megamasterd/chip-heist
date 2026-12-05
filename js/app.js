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
  // the way out is one arrow, top left, drawn by js/nav.js (brief 20); a screen keeps an empty slot where it sits
  const backBtn = () => '<span class="outslot" aria-hidden="true"></span>';
  function ruleCard(id, rule) {
    const boxed = w => esc(w).replace(/\[([^\]]+)\]/g, '<i>$1</i>');
    const el = document.createElement('div');
    el.className = 'rulescrim';
    el.innerHTML = `<div class="rulecard" role="dialog" aria-label="Rule of the week"><span class="tag">Rule of the week</span><b>${esc(rule.text)}</b>
  <div class="ex">${(rule.words || []).map(w => `<span>${boxed(w)}</span>`).join('')}</div>
  <div class="row"><button class="btn yel big" id="ruleHear">${I.speaker}<span>Hear it</span></button><button class="btn big" id="ruleOk" data-no>Got it</button></div></div>`;
    document.body.appendChild(el);
    const close = () => { AUDIO.stop && AUDIO.stop(); el.remove(); };
    el.querySelector('#ruleHear').onclick = () => AUDIO.line(`rule-${id}`, rule.say || rule.text);
    el.querySelector('#ruleOk').onclick = () => { AUDIO.play('back'); close(); };
    el.addEventListener('click', e => { if (e.target === el) close(); });
  }
  // the note at the bottom. With somewhere to go (brief 25-1, Rory 4 Dec: "where do I go?"), it carries that button,
  // stays up longer, and the thing it means glows: go = { label, go(), glow: a selector }
  const unNudge = () => $$('.nudge').forEach(n => n.classList.remove('nudge'));
  function nudge(sel, ms = 4500) { unNudge(); const n = sel && $(sel); if (!n) return; n.classList.add('nudge'); clearTimeout(nudge.h); nudge.h = setTimeout(unNudge, ms); }
  function toast(t, go) {
    const el = $('#toast');
    clearTimeout(toast.h); unNudge();
    el.classList.toggle('go2', !!go);
    if (go) {
      el.innerHTML = `<span>${esc(t)}</span><button class="btn hot small" id="toastGo" type="button">${esc(go.label)}</button>`;
      el.querySelector('#toastGo').onclick = () => { clearTimeout(toast.h); hide(); unNudge(); AUDIO.play('whoosh'); go.go(); };
      if (go.glow) nudge(go.glow);
    } else el.textContent = t;
    el.classList.add('on');
    toast.h = setTimeout(hide, go ? 4500 : 2400);
  }
  // a note with a button leaves nothing behind once it has faded (no words or button at opacity 0 for the audit, or Tab)
  function hide() {
    const el = $('#toast'); el.classList.remove('on');
    if (el.classList.contains('go2')) setTimeout(() => { if (!el.classList.contains('on')) { el.textContent = ''; el.classList.remove('go2'); } }, 260);
  }
  const centre = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
  // chips are saved the moment they are won; the counter on screen catches up as each chip lands
  function addChips(by = 1) { STORE.earn(by); } // pocket and all-time total (the rank)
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
    // the home's moving layers and its music belong to the home only (brief 11): another screen stops the timers and fades
    // the tune (0.6 s), so it never plays under the story's voice or a game
    if (window.ATMOS) ATMOS.stop();
    if (name !== 'home' && AUDIO.music) AUDIO.music.stop(.6);
    FX.arena && FX.arena.unmount();
    FX.clear && FX.clear();
    // the games' effects (Phaser) are fetched and started the first time a screen that uses them opens (brief 19): never
    // on the home, so it shows sooner and its animation never stalls for them (starting them takes 0.1 to 0.2 s, once),
    // and not for reading (the story, Villain Files and the Grown-ups' corner use no effects)
    if (!/^(home|story|grown|loadout)$/.test(name)) FX.init();
    current = name; tok++;
    $('#screen').innerHTML = html;
    $('#top').innerHTML = top;
  }

  /* ---------- home: This week (brief 4) ----------
     One clear path: the week's story first, then Rampage at his words' rungs, then Boss of the week when it unlocks.
     Gully's line says what's next. The stage 1 games stay reachable below, quietly. A session is 5 to 10 minutes. */
  const GULLY_NEXT = {
    story: ['New week. New words. Story first, then we smash things.', 'Read the story. It has a goat in it. Trust me.', 'Story first. Five minutes. Then chaos.'],
    play: ['Rampage time. The town won’t flatten itself.', 'Get the words. Get the chips. In that order.', 'Smash, catch, spell. You know the drill.'],
    close: n => [`${n} more word${n === 1 ? '' : 's'} and Grumblor wakes up.`, `Nearly there. ${n} more and the Boss shows up.`],
    boss: ['The Boss is awake. Grumblor wants a rematch.', 'Boss of the week is open. Warm up your typing fingers.'],
    done: ['Week done. Free play. Smash responsibly.', 'You beat the week. Statues are being built. Small ones.'],
  };
  // Spot the Imposter (flip) is retired: the Imposter (brief 7) took its place as step 3 of the week. That step is off the
  // home too now (Rory, 26-3 B, 5 Dec 2026: "Take it off now"): the Imposter becomes the mole in Plan the heist (26-1 B).
  // Its code stays (js/imposter.js, IMPOSTER.start, ?imposter for testing), since the mole reuses parts; nothing links to it.
  // Rory, 2 Dec 2026 ("tidy it"): the old games come off the home: Spell Strike (Spray It replaces it), Snipe the Pic,
  // Monster Attack (Rampage and the Boss replace it) and Villain Files (being rescoped, back later with more villains).
  // Their code stays in games.js, unlinked. Brainrot Lab stays, as a card beside the others.
  // Plan the heist (toy B, the slot for rung 5, Use it), kept on the home as Rory asked for the toys: its own page
  const PLAN_ICON = `<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#0b0710" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"><path d="M8 10L40 6L56 12V56L24 60L8 54Z" fill="#efe6d2"/><path d="M40 6V50L56 56V12Z" fill="#d9ccb0"/><path d="M8 10L40 6L56 12V56L24 60L8 54Z" fill="none"/><path d="M14 46Q20 30 30 34T46 20" fill="none" stroke="#e0392a" stroke-width="3.5" stroke-dasharray="5 5"/><path d="M42 14l8 8M50 14l-8 8" stroke="#e0392a" stroke-width="5"/><circle cx="14" cy="46" r="4" fill="#ffd23f"/></g></svg>`;
  // (toy-rampage's stage 1 home had both toys at the top; here Rampage is step 2 of the week and Plan the heist sits below)
  // Spray It (brief 5): featured in place of Spell Strike, which it replaces (Rory's rulings; the build tab's tidy-up takes Spell Strike's tile off)
  const SPRAY_ICON = '<svg viewBox="0 0 40 80" width="30" height="60" aria-hidden="true"><g stroke="#0b0710" stroke-width="3.5" stroke-linejoin="round"><rect x="8" y="22" width="24" height="54" rx="5" fill="#ff8ab0"/><rect x="8" y="34" width="24" height="16" fill="#f1ead8"/><path d="M12 22Q20 12 28 22Z" fill="#b8b0a0"/><rect x="16" y="8" width="8" height="8" rx="2" fill="#1a1424"/><path d="M24 11H32" stroke-width="3"/></g></svg>';
  function rankChip() {
    const r = STORE.rank();
    const shieldCol = ['#6f5f9a', '#3f7a35', '#2fb3a3', '#7b4fa6', '#ffd23f', '#ff4f3a'][r.i]; // the city ranks (brief 23-35): six
    return `<span class="rank">${ART.shield(40, shieldCol, r.i >= 4 ? '#ff4f3a' : '#ffd23f')}<span><b>${esc(r.name)}</b><span class="bar"><i style="width:${Math.round(r.pct * 100)}%"></i></span><small>${r.next ? `${r.need} word${r.need === 1 ? '' : 's'} to ${esc(r.next)}` : 'Top rank'}</small></span></span>`;
  }
  // the home's look (brief 15): noir, as Rory ruled for the whole game; ?look=comic shows today's comic look to compare
  const HOME_LOOK = () => (/[?&]look=comic\b/.test(location.search) ? 'comic' : 'noir');
  const NOTE = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M15 30V9L33 5V26" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><ellipse cx="10.5" cy="30" rx="6" ry="4.6" fill="currentColor" stroke="#0b0710" stroke-width="2"/><ellipse cx="28.5" cy="26" rx="6" ry="4.6" fill="currentColor" stroke="#0b0710" stroke-width="2"/></svg>`;
  function home(line) {
    NAV.root(); // any week's home is the root: every step above it comes off (brief 20)
    const st = STORE.liveStreak();
    const wk = WEEK.cur;
    const story = wk ? WEEK.storyDone() : true, got = wk ? WEEK.gotCount() : 0, need = wk ? WEEK.need() : 0;
    const loaded = wk ? WEEK.loadedCount() : 0; // the Boss wakes at `need` loaded: spelled whole at least once (brief 24, 24-3 A)
    const open = wk && WEEK.bossOpen(), beaten = wk && WEEK.bossBeaten(), resting = !!(wk && WEEK.bossResting && WEEK.bossResting()), past = !!(wk && WEEK.visiting); // past: he's gone back to an old week (brief 9)
    const next = !wk ? 'play' : !story ? 'story' : beaten ? 'done' : open ? 'boss' : 'play';
    const bossed = s => WEEK.bossName ? s.replace(/Grumblor/g, WEEK.bossName()) : s; // the week's own Boss by name (brief 16)
    // the week's own handful of Gully's lines join his usual ones for that moment (brief 16, 16-8: weeks/<id>/lines.js,
    // keyed story, play, boss, done; written with the week's words, on the week's one line list)
    const weekLines = k => ((wk && ((window.GCH_WEEKS || {})[wk.id] || {}).lines) || {})[k] || [];
    const bubble = line || (past ? PAST.line(next) : bossed(pickOne(next === 'play' && need - loaded <= 3 && need > loaded ? GULLY_NEXT.close(need - loaded) : GULLY_NEXT[next].concat(weekLines(next)))));
    let num = 0; const nx = () => ++num; // the steps' numbers, in order (a week without the Imposter or a story has fewer)
    const tick = I.tick;
    // the rule of the week (brief 16, 16-10 and 16-15): once his teacher says the section, a week's words carry it; its chip
    // sits on the progress line in place of the dots (the board has no spare height) and opens it big
    const rule = wk && ((((window.GCH_WEEKS || {})[wk.id] || {}).words || {}).rule || null);
    // the noir home is the shop window (brief 15): its board is narrower, so a done step's button says "Again" (as the mock
    // Rory picked, 15-2 B); the comic look keeps "Read again" and "Fight again"
    const lookName = HOME_LOOK(), shop = lookName === 'noir', again = what => shop ? 'Again' : `${what} again`;
    const wkGo = wk && window.PAST ? PAST.headGo() : ''; // Past weeks, or This week › on a past week
    const steps = wk ? `<div class="wkhead${past ? ' past' : ''}${wkGo ? ' hasgo' : ''}"><span class="caption">${past ? 'Past week' : 'This week'}</span><b>${esc(wk.title)}</b>
      <span class="gotrow">${rule ? '' : `<span class="gotpips" aria-hidden="true">${wk.words.map(w => `<i class="${WEEK.isGot(WEEK.state(w.plain)) ? 'on' : ''}"></i>`).join('')}</span>`}<span class="gotn">${got} of ${wk.words.length} got</span>${rule ? `<button class="rulechip" id="ruleChip">${I.speaker}<span>Rule of the week</span></button>` : ''}</span>${wkGo}</div>
    <div class="path">
      ${wk.light ? '' : `<button class="step${!story ? ' next' : ' done'}" id="stStory"><span class="num">${nx()}</span><span class="st"><b>Read the story</b><small>${esc(wk.story ? wk.story.title : '')}</small></span><span class="go">${story ? `${tick}<span>${again('Read')}</span>` : 'Read'}</span></button>`}
      <button class="step${story && next === 'play' ? ' next' : ''}${!story ? ' locked' : ''}" id="stPlay"><span class="num">${nx()}</span><span class="st"><b>Rampage</b><small>${!story ? 'Read the story first.' : !past ? 'Smash the town. Catch the words.' : got < wk.words.length ? `Still ${wk.words.length - got} word${wk.words.length - got === 1 ? '' : 's'} to get.` : 'Every word got. Play for chips.'}</small></span><span class="go">${story ? 'Play' : I.lock}</span></button>
      ${(() => {
        // Load out for the Boss (brief 24, 24-5 A) sits in the Boss's own row, above Fight: a fifth step didn't fit the
        // shop window held sideways. It's open from the first day (after the story), with how many slots are ready.
        const ready = story && window.POWERS ? POWERS.ready() : 0;
        return `<div class="step boss-step${open && !beaten && !resting ? ' next' : ''}${!open || resting ? ' locked' : ''}${beaten ? ' done' : ''}" id="stBoss" role="group" aria-label="Boss of the week"><span class="num">${nx()}</span><span class="st"><b>Boss of the week</b><small>${beaten ? 'Beaten. Week complete.' : open ? `${esc(WEEK.bossName())} is awake. Every loaded word, spelled whole.` : `Load ${need} to wake ${esc(WEEK.bossName())}.<span class="lo-n"> ${loaded} loaded.</span>`}</small></span>
        <span class="gos"><button class="go lo${story ? '' : ' off'}" id="stLoad">${story ? `Load out${ready ? ` <i>${ready}</i>` : ''}` : `${I.lock}<span>Load out</span>`}</button><button class="go" id="stFight">${beaten ? `${tick}<span>${again('Fight')}</span>` : open ? 'Fight' : I.lock}</button></span></div>`;
      })()}
    </div>` : '';
    // every drawing on the home is lit by the home's look (ART.LOOK), and the atmosphere (brief 11) comes with them.
    // Gully's bin is drawn on its own and stays still; only Gully, on top of it, idles (Rory, 3 Dec 2026)
    const D = ART.withLook(lookName, () => {
      const hat = STORE.shop.wear.gully;
      const gs = ART.gully(430, undefined, { hat, part: 'bird', rig: true }), vb = (gs.match(/viewBox="([^"]+)"/) || [])[1]; // rigged for his emotes (brief 23-12)
      return { sky: ART.homeSky(), city: ART.nightCity(), gully: gs, bin: ART.gully(430, undefined, { hat, part: 'bin' }), at: ART.homeAtmos(vb, { shop }), sh: shop ? ART.shopHome() : null };
    });
    const bubbleHTML = `<div class="bubble" id="bubble">${esc(bubble)}<svg class="tail" width="44" height="40" viewBox="0 0 44 40" aria-hidden="true"><path d="M2 0L40 0L30 38Z" fill="#efe6d2" stroke="#0b0710" stroke-width="4" stroke-linejoin="round"/><path d="M0 0H44" stroke="#efe6d2" stroke-width="8"/></svg></div>`;
    const gullyHTML = `<div class="gully" id="homeGully">${D.at.props}<div class="still">${D.at.peeks}${D.bin}${D.at.front}</div><div class="sprite">${D.gully}</div></div>`;
    const hud = `<div class="hud">
      ${pill()}
      ${rankChip()}
      <span class="pill" aria-label="${st} day${st === 1 ? '' : 's'} in a row">${I.flame}<b>${st}</b></span>
      <button class="pill music${S.music !== false ? ' on' : ''}" id="musicBtn" aria-label="Music" aria-pressed="${S.music !== false}">${NOTE}</button>
      <button class="btn small hold" id="grown" aria-label="Settings: press and hold">${I.lock}<span class="txt">Settings</span><span class="fill"></span></button>
    </div>`;
    const cards = `<button class="toycard t-spray wkplan" id="sprayCard"><span class="ic">${SPRAY_ICON}</span><b>Spray It</b><span class="tag">${story ? 'Spray the week’s words.' : 'Read the story first.'}</span><span class="flag">New</span></button>
    <a class="toycard t-plan wkplan" href="./toys/plan.html"><span class="ic">${PLAN_ICON}</span><b>Plan the heist</b><span class="tag">Use the words in a plan.</span></a>
    <button class="toycard t-lab wkplan" id="labCard"><span class="ic">${ART.CARD.lab}</span><b>Brainrot Lab</b><span class="tag">Read cursed creature names.</span></button>
    <button class="toycard t-files wkplan" id="filesCard"><span class="ic">${ART.CARD.story}</span><b>Villain Files</b><span class="tag">Stories about baddies.</span><span class="flag">New</span></button>
    <button class="toycard t-shop wkplan" id="shopCard"><span class="ic">${I.chip}</span><b>Chip Shop</b><span class="tag">Spend your chips.</span>${STORE.shop.seen ? '' : '<span class="flag">New</span>'}</button>`;
    // the noir home is the shop window (brief 15; Rory's picks 3 Dec 2026, 15-2 B and 15-3 A): the alley on the left with
    // the crew, and the chip shop on the right, its neon sign (the title) over the lit window that holds This week and the
    // games ("Also tonight"). Every word sits on a solid board, card or bubble. The comic look (?look=comic) is as it was.
    const layout = shop ? `
  <div class="left">
    <div class="alley">
      <div class="crew c-gold" aria-hidden="true">${D.sh.gold}</div>
      <div class="lamp" aria-hidden="true">${D.sh.lamp}</div>
      <div class="sign" aria-hidden="true">${D.sh.sign}</div>
      ${bubbleHTML}
      <div class="crew c-granite" aria-hidden="true">${D.sh.granite}</div>
      ${gullyHTML}
    </div>
  </div>
  <div class="right">
    ${hud}
    <div class="front">
      <div class="crew c-quill" aria-hidden="true">${D.sh.quill}</div>
      <div class="logo">${ART.title(430)}</div>
      <div class="window">
        ${steps ? `<div class="board">${steps}</div>` : ''}
        <div class="wkcards"><span class="also">Also tonight</span>${cards}</div>
      </div>
    </div>
  </div>
  <div class="rain" aria-hidden="true"></div>` : `
  <div class="rain" aria-hidden="true"></div>
  <div class="left">
    <div class="logo">${ART.logo()}</div>
    ${bubbleHTML}
    ${gullyHTML}
  </div>
  <div class="right">
    ${hud}
    ${steps}
    <div class="wkcards four five">${cards}</div>
  </div>`;
    show('home', `<div class="home wkhome${past ? ' past' : ''}${shop ? ' noir shopfront' : ''}">
  <div class="bgnight"></div>
  <div class="sky">${D.sky}</div>
  <div class="city">${D.city}</div>
  <div class="sky atmos">${D.at.sky}</div>
  <div class="city atmos">${D.at.city}</div>${layout}
</div>`);
    if (wk) {
      if ($('#stStory')) $('#stStory').onclick = () => { AUDIO.play('whoosh'); STORY.open(); };
      if ($('#ruleChip')) $('#ruleChip').onclick = () => { AUDIO.play('tap'); ruleCard(wk.id, rule); };
      // a locked step says where to go, with the button (brief 25-1): the story first, or Load out for the Boss
      const readFirst = () => { AUDIO.play('back'); toast('Read the story first. It’s short.', { label: 'Read', glow: '#stStory', go: () => STORY.open() }); };
      $('#stPlay').onclick = () => { if (!story) return readFirst(); AUDIO.play('whoosh'); NAV.away('rampage.html'); };
      $('#stBoss').onclick = () => { if (resting) { AUDIO.play('back'); toast(`${WEEK.bossName()} is resting. Rematch tomorrow.`); return; } if (!open) { if (!story) return readFirst(); AUDIO.play('back'); toast(`Load ${need} words to wake ${WEEK.bossName()}. You have ${loaded}.`, { label: 'Load out', glow: '#stLoad', go: () => LOADOUT.open() }); return; } AUDIO.play('whoosh'); NAV.away('rampage.html?boss'); };
      // Load out for the Boss (brief 24, 24-5 A): after the story, open from the first day (its button sits in the Boss's
      // row, so a tap on it is its own, not the Boss's)
      $('#stLoad').onclick = e => { e.stopPropagation(); if (!story) return readFirst(); AUDIO.play('whoosh'); LOADOUT.open(); };
      $('#sprayCard').onclick = () => { if (!story) return readFirst(); AUDIO.play('whoosh'); SPRAY.open(); };
    }
    $('#labCard').onclick = () => { AUDIO.play('whoosh'); GAMES.start('lab'); };
    // Plan the heist is its own page: going there leaves the history as it is, and its way home is a step back
    $('.toycard.t-plan').onclick = e => { e.preventDefault(); AUDIO.play('whoosh'); NAV.away('./toys/plan.html'); };
    // Villain Files, rescoped (brief 12): back on the home as a card (the old games row is gone)
    $('#filesCard').onclick = () => { AUDIO.play('whoosh'); GAMES.start('story'); };
    $('#shopCard').onclick = () => { AUDIO.play('whoosh'); SHOP.open(); };
    if (window.PAST) PAST.wireHome();
    // keeping progress (brief 8): once, in Safari on an iPad, after his first round, how to put it on the Home Screen
    if (window.KEEP) setTimeout(() => { if (current === 'home') KEEP.maybeCard(); }, 900);
    // a tap on Gully: his squawk, and, if he's bought any, his next emote (brief 23-12)
    $('#homeGully').onclick = () => { AUDIO.squawk(); const id = window.EMOTE && EMOTE.next(); if (id) EMOTE.play($('#homeGully .sprite'), id, { loops: 1 }); };
    // the atmosphere runs while the home shows; the music starts from a tap on the home (never by itself), and comes back
    // when he returns to the home if it was playing; the ♪ pill turns it off and on (S.music, saved)
    const hm = $('.home');
    ATMOS.start(hm);
    hm.addEventListener('pointerdown', () => AUDIO.music.start());
    AUDIO.music.home();
    $('#musicBtn').onclick = () => {
      S.music = S.music === false; STORE.save();
      $('#musicBtn').classList.toggle('on', S.music); $('#musicBtn').setAttribute('aria-pressed', String(S.music));
      if (S.music) AUDIO.music.start(); else AUDIO.music.stop(.4, true);
    };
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
      if (t0 && performance.now() - t0 < 1000) toast('Settings: press and hold to open.');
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

  // round-end lines (the tone pass, from stage 2): a low score is never mocked, it was a warm-up
  const END_LINES = n => n >= 5 ? ['5 out of 5.', 'Flawless. Suspiciously flawless.'] : n === 4 ? ['4 out of 5.', 'Basically a legend.'] : n === 3 ? ['3 out of 5.', 'Chips were had.'] : [`${n} out of 5.`, 'That was a warm-up. Obviously.'];
  async function roundEnd(R, opts = {}) {
    // each word's line: Shown only when the answer was given after his two tries (brief 26), not a word he got on a later go
    const n = R.res.filter(Boolean).length;
    const total = R.qs.length;
    let won, lines;
    const bld = k => `${k} building${k === 1 ? '' : 's'}`;
    if (R.g === 'boss' && R.side === 'monster') {
      // you were the monster: flatten 4 or more and the city is yours
      won = R.hp > 0 && R.smashed >= 4;
      const name = R.boss.plain;
      lines = won ? (R.smashed >= 6 ? ['Total destruction.', 'The city is yours. Nobody is thrilled.'] : [`${bld(R.smashed)} flattened.`, 'The city is yours. Paperwork to follow.'])
        : R.hp <= 0 ? [`${name} got chased back into the harbour.`, `${bld(R.smashed)} flattened first, though.`]
          : [`Only ${bld(R.smashed)} flattened.`, 'The city is mildly annoyed.'];
    } else if (R.g === 'boss') {
      won = R.hp <= 0;
      const name = R.boss.plain;
      lines = won ? [`${name} is beaten.`, 'The town will build you a statue. A small one.'] : [`${name} stomped off to sulk.`, `${bld(R.city)} still standing.`];
    } else {
      won = n >= 3;
      lines = total === 5 ? END_LINES(n) : [`${n} out of ${total}.`, won ? 'Chips were had.' : 'That was a warm-up. Obviously.'];
    }
    const bonus = R.g === 'boss' && won ? 5 : 0;
    const startRank = R.rank0;
    const rows = R.log.map(l => `<div class="lr"><span class="li">${l.first ? I.tick : I.again}</span>${wordHTML(l.w)}<span class="ls">${l.first ? 'First go' : l.shown ? 'Shown' : 'Second go'}</span></div>`).join('');
    show('end', `<div class="bgnight"></div><div class="end">
  <div class="lhs">
    <div class="hitrow"><span class="burst">${won ? ART.bigW() : ART.bigL()}</span><span><p class="score">${esc(lines[0])}</p><p class="sub">${esc(lines[1])}</p></span></div>
    <div class="gain" id="gain">+${R.gained} ${I.stick}</div>
    <div id="rankSlot"></div>
    <div class="row btns"><button class="btn hot big" id="again">${R.side === 'monster' ? (won ? 'Smash another' : 'Run it back') : R.g === 'boss' ? (won ? 'Fight another' : 'Rematch') : 'Run it back'}</button><button class="btn big" id="home2">Home</button>${window.POWERS ? POWERS.endHTML('big') : ''}<span style="margin-left:auto">${pill()}</span></div>
  </div>
  <div class="list"><p class="lh">This round</p>${rows}</div>
</div>`);
    $('#again').onclick = () => { AUDIO.play('whoosh'); GAMES.start(R.g); };
    $('#home2').onclick = () => { AUDIO.play('tap'); home(); };
    if (window.POWERS) POWERS.wireEnd($('#screen')); // Load out, with how many are ready (brief 24, 24-5 A)
    // the round end takes its round's place: its way back is where the round was opened from (brief 20)
    const parent = R.g === 'tag' ? 'sprwall' : R.g === 'brain' ? 'lab' : null;
    NAV.here('end', parent, parent === 'sprwall' ? () => SPRAY.open() : parent === 'lab' ? () => GAMES.start('lab') : () => home());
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
      $('#rankSlot').innerHTML = `<div class="rankup pop">${ART.shield(100, '#ffd23f', '#ff4f3a')}<span><b>Rank up!</b><span class="rl">You're ${/^[AEIOU]/.test(r1.name) ? 'an' : 'a'} ${esc(r1.name)} now. Stay humble.</span><span class="bar"><i style="width:${Math.round(r1.pct * 100)}%"></i></span><small>${S.chips} chips</small></span></div>`;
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
    await Promise.race([WEEK.ready, AUDIO.wait(4000)]); // this week's words and story
    // the home, or (Safari reloaded the page on the way back from Mix it up) Your weeks again (brief 20)
    NAV.boot({ home: () => home(), weeks: () => PAST.open() });
    if (window.LOADOUT) LOADOUT.fromAway(); // "Load out" pressed at the end of Rampage or Plan the heist (brief 24)
    if (window.GCH_BOOT) GCH_BOOT.done(); // the loading screen fades away (brief 19, index.html)
    // back from Rampage or Plan the heist through the browser's cache: what they saved shows at once
    NAV.onRestore(() => { STORE.reload(); applySettings(); if (current === 'home') home(); else if (current === 'weeks') PAST.open(); if (window.LOADOUT) LOADOUT.fromAway(); });
    AUDIO.loadVoices().then(() => { if (!S.voice && AUDIO.voiceId) { S.voice = AUDIO.voiceId; save(); } });
    // the offline helper runs on the real site (https); ?sw tries it on the laptop
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || /[?&]sw\b/.test(location.search))) navigator.serviceWorker.register('sw.js').catch(() => {});
    if (rmQuery.addEventListener) rmQuery.addEventListener('change', applySettings);
  }

  window.G = { $, $$, esc, shuf, pickOne, calm, applySettings, wordHTML, pill, pips, backBtn, toast, nudge, centre, addChips, bumpChips, levels, curLevel, mySpellings, show, home, answer, roundEnd, start, get screen() { return current; }, get tok() { return tok; } };
})();
