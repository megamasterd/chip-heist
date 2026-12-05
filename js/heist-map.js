/* Gully's Chip Heist: the Heist Map, V1 (brief 23; Rory's rulings 3 Dec 2026, 21:52: 23-31 A, 23-33 A, 23-34 A, 23-36 A;
   23-37 still open). It replaces Your weeks (brief 9): a real map of one made-up city a school term, pinned to the crew's
   board, its six districts colour coded. Each week is ONE heist at ONE place, from that week's story (weeks/<id>/words.js:
   "heist": {"place", "district"}); its pin takes the next free spot in its district (three a district, 10 to 12 heists a
   term). A district stays dark until its first heist.
   - While the week's on: the target circled (23-38 A; no flashing lights, his 23-37 note), and a lamp for each word got
     (spelled whole on two days).
   - Once its Boss is beaten: a front page pinned over it (23-37 A), with a picture of the aftermath (his 23-38 note) and
     the crew's gull feather; once a newer heist is on, it folds small under its pin.
   - An older week not yet done: its pin and its tag; its note says how many words are got.
   Every name on the map sits above every pin and paper, and none is ever half covered: if names would overlap, this
   week's job keeps its name first, then the districts, then the older heists, newest first; a name with no room is left
   off whole (its pin stays, and its note on the board names it).
   Tap a pin or its note on the board to play that week again (brief 9's visit). Mix it up stays, as on the list.
   Nothing new is saved: pins and cities come from the weeks' own data (weeks/cities.js), the lamps and the done mark from
   the ladder. Calm mode: nothing moves. Every word sits on its own solid tag, never over the drawing's lines. */
(function () {
  const INK = '#0b0710';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // 23-37 RULED A (Rory 3 Dec 22:01): a done heist shows a front page pinned over it. 'photo', 'card' and 'blueprint'
  // (the target's photo crossed out, the crew's calling card, the blueprint stamped Done) stay, unused.
  const DONE = 'news';
  // 23-38 RULED A (Rory 3 Dec 22:08): this week's job is the target circled in red marker, its plan sketched beside it.
  // 'torch' (a torch beam sweeping the spot) and 'string' (every string on the board running to it) stay, unused.
  // No flashing lights (his 23-37 note).
  const LIVE = 'circle';

  /* ---------- each city's map, drawn once (in a 760 x 560 box) ----------
     The names and pin spots were placed by a small solver against the tag sizes measured at iPad landscape (0.89 px a
     unit): each district's name and its first two spots never overlap any other name, so a term of 12 heists shows every
     name; a third heist in one district may clash, and then its name is left off (declutter, below). */
  const CITY_ART = {
    gullhaven: {
      coast: 'M40 40H660L720 120L700 420L640 520L110 530L40 460Z',
      river: 'M60 300C150 280 250 330 360 320S560 260 700 300',
      roads: ['M90 200L640 170', 'M300 60L330 500', 'M520 50L600 480', 'M100 420L650 380'],
      districts: {
        monster: { pts: '60,70 330,50 360,200 250,250 80,230', label: [150, 80], spots: [[280, 210], [330, 140], [130, 160]] },
        castle: { pts: '330,50 620,40 640,190 360,200', label: [460, 180], spots: [[610, 140], [440, 100], [520, 140]] },
        ground: { pts: '80,230 250,250 280,400 100,410', label: [160, 340], spots: [[130, 250], [240, 290], [180, 290]] },
        granite: { pts: '250,250 360,200 640,190 600,350 280,400', label: [390, 340], spots: [[580, 260], [540, 340], [430, 300]] },
        prom: { pts: '100,410 280,400 330,500 120,505', label: [250, 470], spots: [[210, 420], [130, 460], [270, 420]] },
        harbour: { pts: '280,400 600,350 700,420 640,500 330,500', label: [550, 460], spots: [[380, 460], [600, 420], [490, 420]] },
      },
    },
  };
  const pct = ([x, y]) => `left:${(x / 760 * 100).toFixed(2)}%;top:${(y / 560 * 100).toFixed(2)}%`;

  /* ---------- the weeks on the map ---------- */
  const cities = () => (window.GCH_CITIES || []).slice().sort((a, b) => (a.from < b.from ? -1 : 1));
  // a week's city: the last whose from is on or before its weekOf (a week without weekOf: the first city)
  function cityOf(weekOf) { const cs = cities(); let c = cs[0] || null; for (const x of cs) if (weekOf && x.from <= weekOf) c = x; return c; }
  const heistOf = id => { const h = ((((window.GCH_WEEKS || {})[id] || {}).words || {}).heist) || null; return h && h.place && h.district ? h : null; };
  // every week, oldest first, with its heist and where its pin goes (the next free spot in its district)
  function plan(city) {
    const list = WEEK.weekList(), used = {}, out = [];
    for (const s of list) {
      const h = s.light ? null : heistOf(s.id);
      let spot = null;
      if (h && city && cityOf(s.weekOf) === city && CITY_ART[city.id] && CITY_ART[city.id].districts[h.district]) {
        const n = used[h.district] = (used[h.district] || 0) + 1;
        spot = CITY_ART[city.id].districts[h.district].spots[n - 1] || null; // a fourth heist in one district waits for V2
      }
      out.push({ s, h: spot ? h : (h && cityOf(s.weekOf) === city ? h : null), spot, state: s.boss ? 'done' : s.latest ? 'live' : 'cold' });
    }
    // the newest done heist shows its whole front page while no newer heist is on; every other done heist folds to a small
    // pinned paper under its tag, so a term's map stays clear and this week's job is never under a front page
    const done = out.filter(p => p.spot && p.state === 'done');
    if (done.length && !out.some(p => p.spot && p.state === 'live')) done[done.length - 1].full = true;
    return out;
  }
  const districtName = (city, id) => ((city.districts || []).find(d => d.id === id) || {}).name || id;
  // "The Harbour" in a sentence: "the Harbour"
  const inLine = n => n.replace(/^The /, 'the ');

  /* ---------- the drawing ---------- */
  function mapSVG(city, lit) {
    const art = CITY_ART[city.id];
    const dist = (city.districts || []).map(d => {
      const g = art.districts[d.id]; if (!g) return '';
      const on = lit.has(d.id);
      return `<polygon points="${g.pts}" fill="${on ? d.colour : '#2a2638'}" fill-opacity="${on ? .55 : 1}" stroke="${on ? d.colour : '#4a4560'}" stroke-width="4"/>${on ? '' : `<polygon points="${g.pts}" fill="url(#hmHatch)"/>`}`;
    }).join('');
    return `<svg class="hmsvg" viewBox="0 0 760 560" aria-hidden="true" preserveAspectRatio="xMidYMid meet"><defs><pattern id="hmHatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="#2a2638"/><path d="M0 0V10" stroke="#3a3550" stroke-width="4"/></pattern></defs>
  <rect width="760" height="560" fill="#0f2a44"/>${[60, 120, 520].map(y => `<path d="M640 ${y}q20 -8 40 0t40 0" fill="none" stroke="#1f4a70" stroke-width="3"/>`).join('')}
  <path d="${art.coast}" fill="#1d1a2e" stroke="${INK}" stroke-width="6"/>${dist}
  <path d="${art.river}" fill="none" stroke="#2f6aa0" stroke-width="10" stroke-linecap="round"/><path d="${art.river}" fill="none" stroke="#6fb0e6" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 12"/>
  ${art.roads.map(d => `<path d="${d}" stroke="#8d86a8" stroke-width="4" stroke-dasharray="14 10"/>`).join('')}</svg>`;
  }
  // the job's plan, sketched on a scrap pinned beside a live circle: a route, a cross, a box (no words)
  const SKETCH = `<svg class="hmsketch" viewBox="0 0 90 80" aria-hidden="true"><rect x="3" y="3" width="84" height="74" fill="#f4ead2" stroke="${INK}" stroke-width="3" transform="rotate(4 45 40)"/><path d="M14 58Q30 30 52 40T76 18" fill="none" stroke="#2f5fb0" stroke-width="3" stroke-dasharray="5 5"/><path d="M70 14L78 18L72 25" fill="none" stroke="#2f5fb0" stroke-width="3"/><path d="M16 62L24 54M16 54L24 62" stroke="#e8402a" stroke-width="3"/><rect x="40" y="46" width="16" height="10" fill="none" stroke="${INK}" stroke-width="2.5"/></svg>`;
  // the torch and the string sit at the map's own level, under the names and the pins, so they never cross a word
  function liveLayer(live) {
    if (!live || LIVE === 'circle') return '';
    const [x, y] = live.spot;
    if (LIVE === 'torch') return `<span class="hmbeam" style="${pct([x, y])}" aria-hidden="true"></span>`;
    return `<svg class="hmstrings" viewBox="0 0 760 560" preserveAspectRatio="none" aria-hidden="true">${[[14, 14], [746, 14], [14, 546]].map(([a, b]) => `<path d="M${a} ${b}L${x} ${y}"/><circle cx="${a}" cy="${b}" r="9"/>`).join('')}</svg>`;
  }
  /* ---------- the aftermath, for the front page (his 23-38 note: "Picture of the aftermath of the heist") ----------
     Built by the game, so a new week needs nothing drawn: the district's own town drawing (the shop's, SHOPART.town),
     chips scattered, gulls everywhere, and the van when the place is a van. css re-lights it as newsprint: grey ink and
     halftone dots. A week can bring its own drawn picture instead ("heist": {..., "pic": "<svg ...>"}), but none has to. */
  const seeded = str => { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0) / 4294967296); };
  const gullStand = (x, y, k = 1, flip = false) => `<g transform="translate(${x} ${y}) scale(${flip ? -k : k} ${k})"><path d="M-9 0Q-10 -9 0 -10Q8 -10 10 -4L4 2Z" fill="#f4f4f4" stroke="${INK}" stroke-width="2"/><path d="M-9 -2Q-2 -8 6 -4L1 1Z" fill="#9aa0b4" stroke="${INK}" stroke-width="1.6"/><circle cx="7" cy="-12" r="4.5" fill="#f4f4f4" stroke="${INK}" stroke-width="2"/><path d="M11 -12L16 -11L11 -10Z" fill="#f2c230" stroke="${INK}" stroke-width="1"/><path d="M-2 2V6M3 2V6" stroke="${INK}" stroke-width="1.6"/></g>`;
  const gullFly = (x, y, k = 1) => `<path d="M${x} ${y}q${5 * k} ${-6 * k} ${10 * k} 0q${5 * k} ${-6 * k} ${10 * k} 0" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`;
  const chipBit = (x, y, r) => `<rect x="${x}" y="${y}" width="3.5" height="11" rx="1" fill="#ffd23f" stroke="${INK}" stroke-width="1.2" transform="rotate(${r} ${x} ${y})"/>`;
  const VAN = `<g class="van" transform="translate(118 74)"><path d="M0 36V12Q0 6 6 6H54L70 18H82Q86 18 86 22V36Z" fill="#ffd23f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M57 9L68 18H57Z" fill="#cfe7f0" stroke="${INK}" stroke-width="2"/><path d="M10 12H40V26H10Z" fill="#1c1626"/><circle cx="20" cy="38" r="6" fill="#1c1626" stroke="${INK}" stroke-width="2"/><circle cx="68" cy="38" r="6" fill="#1c1626" stroke="${INK}" stroke-width="2"/></g>`;
  function aftermath(h, d) {
    if (h.pic) return `<span class="hmafter own">${h.pic}</span>`;
    const r = seeded(h.place + '|' + h.district), town = window.SHOPART && SHOPART.town ? SHOPART.town(d.art || d.id, 220) : '';
    const chips = Array.from({ length: 18 }, () => chipBit(20 + r() * 180, 96 + r() * 36, r() * 180 - 90)).join('');
    const gulls = Array.from({ length: 5 }, (_, i) => gullStand(28 + i * 40 + r() * 14, 126 + r() * 6, .9 + r() * .3, r() < .5)).join('');
    const fly = Array.from({ length: 4 }, () => gullFly(20 + r() * 170, 14 + r() * 40, .8 + r() * .5)).join('');
    return `<span class="hmafter">${town}<svg class="hmafterx" viewBox="0 0 220 140" aria-hidden="true">${/\bvan\b/i.test(h.place) ? VAN : ''}<g class="chips">${chips}</g><g class="gulls">${gulls}${fly}</g></svg></span>`;
  }
  const feather = (w = 34) => `<svg class="hmfeather" viewBox="0 0 60 120" width="${w}" aria-hidden="true"><path d="M30 112C28 80 22 50 30 8C44 30 48 62 36 96Z" fill="#e9ebf2" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M30 112C31 80 32 50 31 14" fill="none" stroke="#8c91ad" stroke-width="3"/><path d="M31 40L42 34M31 56L44 50M31 72L42 68M30 50L22 44M30 66L20 62" stroke="#8c91ad" stroke-width="2.5"/></svg>`;
  // a pin: its tag, the push pin, and its state
  function pinHTML(p, city) {
    const { s, h, spot } = p;
    // a lamp a word, in two rows whatever the week's count (8 to 20, Rory on 24-9): half the words across, at least 4
    const lamps = p.state !== 'live' ? '' : `<span class="hmlamps" aria-hidden="true" style="grid-template-columns: repeat(${Math.max(4, Math.ceil(s.total / 2))}, 9px)">${Array.from({ length: s.total }, (_, i) => `<i class="${i < s.got ? 'on' : ''}"></i>`).join('')}</span>`;
    let mark = '';
    if (p.state === 'done') {
      const dn = districtName(city, h.district);
      const dd = (city.districts || []).find(x => x.id === h.district) || { id: h.district };
      mark = DONE === 'news' ? (p.full ? `<span class="hmnews"><span class="npin" aria-hidden="true"></span><b class="mast">The ${esc(city.name)} Gazette</b><b class="head">Chips vanish from ${esc(inLine(dn))}</b>${aftermath(h, dd)}${feather()}</span>`
        : `<span class="hmfold" aria-hidden="true"></span>`)
        : DONE === 'photo' ? `<span class="hmphoto"><b>${esc(h.place)}</b><i class="x" aria-hidden="true"></i></span>`
        : DONE === 'card' ? `<span class="hmcard">${feather(40)}</span>`
        : `<span class="hmblue"><b>${esc(h.place)}</b><b class="done">Done</b></span>`;
    }
    const ring = p.state === 'live' && LIVE === 'circle' ? `<svg class="hmring" viewBox="0 0 200 140" aria-hidden="true"><ellipse cx="100" cy="70" rx="90" ry="58" fill="none" pathLength="100"/></svg>${SKETCH}` : '';
    // a front page hangs above a pin in the map's lower half, below one in its upper half, so it's never cut off
    const hang = spot[1] > 280 ? 'hang-up' : 'hang-down';
    return `<button class="hmpin s-${p.state} d-${DONE} l-${LIVE} ${hang}${p.full ? ' full' : ''}" data-hang="${hang}" data-w="${esc(s.id)}" style="${pct(spot)}" aria-label="${esc(h.place)}, ${esc(s.title)}">
  ${ring}<span class="tag">${esc(h.place)}</span><span class="push" aria-hidden="true"></span>${lamps}${mark}</button>`;
  }
  // the dates of a week, as "Week of 1 Dec": the day it opens, on the week's start day (js/week.js)
  const startOf = s => { const m = s.weekOf ? WEEK.opensOn(s.weekOf) : WEEK.weekStartOf(s.start); return new Date(+m.slice(0, 4), +m.slice(5, 7) - 1, +m.slice(8, 10)).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); };
  // a note on the board for each week: when, its title, the heist, and how it stands
  function noteHTML(p, city) {
    const { s, h } = p;
    const when = s.weekOf || s.start ? `Week of ${startOf(s)}` : 'Not started yet';
    const where = h ? `${h.place}, ${inLine(districtName(city, h.district))}` : s.light ? 'Catch-up week' : '';
    const how = s.boss ? 'Case closed' : `${s.got} of ${s.total} words got`;
    return `<button class="hmnote${s.latest ? ' now' : ''}" data-w="${esc(s.id)}"><span class="when">${esc(when)}${s.latest ? ' · this week' : ''}</span><b>${esc(s.title)}</b>${where ? `<span class="where">${esc(where)}</span>` : ''}<span class="how${s.boss ? ' closed' : ''}">${esc(how)}</span></button>`;
  }

  /* ---------- the screen ---------- */
  function open() {
    const latest = WEEK.latest, city = cityOf(latest && latest.weekOf);
    if (!city || !CITY_ART[city.id]) return PAST_LIST(); // no city drawn for this term yet: the list, as before
    const ps = plan(city), pins = ps.filter(p => p.spot);
    const lit = new Set(pins.map(p => p.h.district));
    const labels = (city.districts || []).map(d => { const g = CITY_ART[city.id].districts[d.id]; return g ? `<span class="hmlabel${lit.has(d.id) ? '' : ' dark'}" style="${pct(g.label)}">${lit.has(d.id) ? esc(d.name) : '?'}</span>` : ''; }).join('');
    const lord = STORE.chipLord && STORE.chipLord();
    G.show('weeks', `<div class="play heistmap"><div class="bgnight"></div>
  <div class="topbar">${G.backBtn()}<span class="title">The Heist Map</span><span class="tright" style="margin-left:auto"><span class="hmcity">${esc(city.name)}</span>${G.pill()}</span></div>
  <div class="body"><div class="hmwrap">
   <div class="hmboard"><span class="tape t1" aria-hidden="true"></span><span class="tape t2" aria-hidden="true"></span><div class="hmmap">${mapSVG(city, lit)}${liveLayer(pins.find(p => p.state === 'live'))}${labels}${pins.map(p => pinHTML(p, city)).join('')}</div></div>
   <div class="hmside">
    <button class="hmnote hmmix" id="mixGo"><b>Mix it up</b><span>8 words from every week. The ones you need most.</span></button>
    <div class="hmnotes">${ps.slice().reverse().map(p => noteHTML(p, city)).join('')}</div>
    <p class="hmhint">Tap a pin to play that week again. A dark district is still to come.</p>
    ${lord ? `<span class="hmlord">${ART.shield(34, '#ff4f3a', '#ffd23f')}<span><b>Chip Lord</b><small>Kept from the old ranks</small></span></span>` : ''}
   </div></div></div></div>`);
    NAV.here('weeks', null, () => G.home()); // a step from the home (brief 20), as Your weeks was
    const mix = G.$('#mixGo'); if (mix) mix.onclick = () => { AUDIO.play('whoosh'); NAV.away('rampage.html?mix', 'weeks'); };
    G.$$('.heistmap [data-w]').forEach(b => b.onclick = async () => { AUDIO.play('whoosh'); await WEEK.go(b.dataset.w); G.home(); });
    arrange(); requestAnimationFrame(arrange); if (document.fonts) document.fonts.ready.then(arrange);
  }
  // The whole front page sits over the map. Hang it the way (up or down from its spot, and a little to either side, the
  // spot always under it) that stays on the map and covers least, then hide whole whatever is still under it (a dark district's "?", a name, an older heist), so no word is ever
  // half covered. Run when the map opens, when the fonts arrive, and when the iPad turns.
  const meets = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
  const rects = e => (e.classList.contains('hmpin') ? [...e.children] : [e]).map(c => c.getBoundingClientRect()).filter(r => r.width && r.height);
  function settle() {
    const map = document.querySelector('.heistmap .hmmap'), pin = map && map.querySelector('.hmpin.full'), paper = pin && pin.querySelector('.hmnews');
    if (!paper) return;
    const others = [...map.querySelectorAll('.hmlabel, .hmpin:not(.full)')], m = map.getBoundingClientRect();
    others.forEach(e => e.classList.remove('hmunder'));
    const area = () => [paper, paper.querySelector('.hmfeather')].filter(Boolean).map(e => e.getBoundingClientRect())
      .reduce((a, r) => ({ left: Math.min(a.left, r.left), top: Math.min(a.top, r.top), right: Math.max(a.right, r.right), bottom: Math.max(a.bottom, r.bottom) }));
    const hangs = [pin.dataset.hang, pin.dataset.hang === 'hang-up' ? 'hang-down' : 'hang-up'], put = (c, x) => {
      pin.classList.remove('hang-up', 'hang-down'); pin.classList.add(c); pin.style.setProperty('--hx', x + 'px'); };
    const tries = [];
    for (const c of hangs) for (const x of [0, 45, -45, 70, -70]) {
      put(c, x);
      const r = paper.getBoundingClientRect(), a = area();
      tries.push({ c, x, fits: r.top >= m.top - 2 && r.bottom <= m.bottom + 2 && r.left >= m.left - 2 && r.right <= m.right + 2, under: others.filter(e => rects(e).some(b => meets(b, a))) });
    }
    // hide least: a district's name counts most, then a heist's tag, then a dark district's "?"; on a tie, the way it was
    // drawn to hang, nearest its spot (the order tried)
    const cost = t => t.under.reduce((s, e) => s + (e.classList.contains('hmlabel') ? (e.classList.contains('dark') ? 1 : 3) : 2), 0);
    const best = tries.filter(t => t.fits).sort((a, b) => cost(a) - cost(b))[0] || tries[0];
    put(best.c, best.x);
    best.under.forEach(e => e.classList.add('hmunder'));
  }
  // names never overlap: this week's job first, then the district names, then each older heist's tag, newest first; a name
  // that would overlap one already placed is left off whole. (The lamps are dots, not words: they sit with the pins, under
  // the names, and the week's note gives the count.)
  function declutter() {
    const map = document.querySelector('.heistmap .hmmap'); if (!map) return;
    map.querySelectorAll('.hmhide').forEach(e => e.classList.remove('hmhide'));
    const taken = [], box = e => (e && !e.closest('.hmunder') ? e.getBoundingClientRect() : null);
    const place = (e, must) => { const r = box(e); if (!r || !r.width) return; if (must || !taken.some(b => meets(b, r))) taken.push(r); else e.classList.add('hmhide'); };
    const live = map.querySelector('.hmpin.s-live');
    if (live) place(live.querySelector('.tag'), true);
    map.querySelectorAll('.hmlabel').forEach(l => place(l));
    [...map.querySelectorAll('.hmpin:not(.s-live):not(.full)')].reverse().forEach(p => place(p.querySelector('.tag')));
  }
  function arrange() { settle(); declutter(); }
  addEventListener('resize', () => { if (document.querySelector('.heistmap .hmmap')) requestAnimationFrame(arrange); });
  let PAST_LIST = () => {};

  window.HEIST = { open, cityOf, plan, arrange, CITY_ART, DONE, LIVE, set listFallback(f) { PAST_LIST = f; } };
})();
