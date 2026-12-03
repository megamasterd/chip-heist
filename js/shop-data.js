/* Gully's Chip Heist: the chip shop's stock (brief 6, Rory's rulings on the form, 2 Dec 2026).
   One list: each thing's id, kind, name, one line, price and picture. Prices can be changed here without touching code.
   Rory's pacing: something small every session or two, something big about once a week. Everything is on the shelves
   from day one; the prices do the pacing. Towns have made-up names only: nothing says which city.
   Bought with chips won in the game, never real money. Nothing here leaves the iPad. */
(function () {
  const PRICE = { outfit: 120, emote: 200, move: 250, monster: 400, town: 450 };
  // art: the key for the picture (SHOPART in js/shop-art.js, or the crew's own drawings in art.js)
  const ITEMS = [
    // new monsters for Rampage (Big Nipper wasn't ticked, so it isn't made)
    { id: 'gold', kind: 'monster', name: 'Gordon', line: 'Headbutts buildings flat.' },
    { id: 'haar', kind: 'monster', name: 'The Haar', line: 'A sea fog with teeth.' },
    { id: 'granite', kind: 'monster', name: 'Granite', line: 'A wall that walks.' },
    { id: 'gull', kind: 'monster', name: 'Colossal Gull', line: 'Gully’s big cousin.' },
    // new towns to wreck (made-up names)
    { id: 'harbour', kind: 'town', name: 'The Harbour', line: 'Boats, a lighthouse, a granite quay.', art: 'harbour', landmark: 'the lighthouse' },
    { id: 'prom', kind: 'town', name: 'The Prom', line: 'The beach, the funfair, the big wheel.', art: 'prom', landmark: 'the big wheel' },
    { id: 'street', kind: 'town', name: 'Granite Street', line: 'Grey towers and one very spiky one.', art: 'granite', landmark: 'the spiky tower' },
    { id: 'ground', kind: 'town', name: 'The Ground', line: 'Floodlights. Big stands. No fans, luckily.', art: 'ground', landmark: 'the floodlights' },
    { id: 'castle', kind: 'town', name: 'The Castle', line: 'On a hill. For now.', art: 'castle', landmark: 'the keep' },
    // new power moves: a word right after a slip sets off his chosen one (right first time is always FIRE)
    { id: 'belly', kind: 'move', name: 'Belly flop', line: 'Everything near him goes flat.' },
    { id: 'dive', kind: 'move', name: 'Gull dive-bomb', line: 'Gully calls in the gulls.' },
    { id: 'storm', kind: 'move', name: 'Chip storm', line: 'It rains chips. Hard.' },
    { id: 'charge', kind: 'move', name: 'Goat charge', line: 'Gordon runs the length of the street.' },
    // outfits: hats for Gully, and Gold's bits
    { id: 'h-crown', kind: 'outfit', who: 'gully', piece: 'crown', name: 'Crown', line: 'King of the bins.' },
    { id: 'h-cap', kind: 'outfit', who: 'gully', piece: 'cap', name: 'Flat cap', line: 'Very serious. Very local.' },
    { id: 'h-pirate', kind: 'outfit', who: 'gully', piece: 'pirate', name: 'Pirate hat', line: 'Arr. Chips ahoy.' },
    { id: 'h-bobble', kind: 'outfit', who: 'gully', piece: 'bobble', name: 'Bobble hat', line: 'Warm head. Cool gull.' },
    { id: 'h-hard', kind: 'outfit', who: 'gully', piece: 'hard', name: 'Hard hat', line: 'Safety first. Smashing second.' },
    { id: 'g-crown', kind: 'outfit', who: 'gold', piece: 'crown', name: 'Crown', line: 'He crowned himself.' },
    { id: 'g-cape', kind: 'outfit', who: 'gold', piece: 'cape', name: 'Cape', line: 'He thinks it helps him fly.' },
    { id: 'g-shades', kind: 'outfit', who: 'gold', piece: 'shades', name: 'Shades', line: 'Too cool to headbutt. Nearly.' },
    { id: 'g-scarf', kind: 'outfit', who: 'gold', piece: 'scarf', name: 'Scarf', line: 'For a goat on a rocket.' },
    { id: 'g-bow', kind: 'outfit', who: 'gold', piece: 'bow', name: 'Bow tie', line: 'Smart. Suspiciously smart.' },
    // emotes (brief 23-12, Rory 3 Dec 13:28): Gully's victory moves, drawn on his rig (js/emotes.js, css/emotes.css)
    { id: 'e-flex', kind: 'emote', emote: 'flex', name: 'The Flex', line: 'He’s been working on that wing.' },
    { id: 'e-toss', kind: 'emote', emote: 'toss', name: 'Chip Toss', line: 'Up, over, gone.' },
    { id: 'e-squawk', kind: 'emote', emote: 'squawk', name: 'The Big Squawk', line: 'Heard in three towns.' },
  ].map(it => Object.assign({ price: PRICE[it.kind] }, it));

  // what he has from the start (free, always his): the three monsters he plays now, Monster Town, and the four moves
  const START = {
    town: { id: 'monster', kind: 'town', name: 'Monster Town', line: 'Where it all started.', art: 'monster', landmark: 'the town hall' },
    moves: ['Stomp', 'Tail sweep', 'Roar beam', 'Mega'],
  };
  const TABS = [['monster', 'Monsters'], ['town', 'Towns'], ['move', 'Moves'], ['outfit', 'Outfits'], ['emote', 'Emotes']];
  // the Boss prize: if he owns everything, chips instead
  const PRIZE_CHIPS = 200;

  /* ---------- every price up a little each week he plays (brief 16, 16-13 B, Rory 3 Dec) ----------
     5% of a thing's starting price for every week he has played, rounded to 5 chips, never more than double (reached
     after 21 played weeks). A played week is a Monday-to-Sunday week with progress in it, read from what's already
     saved: the answer log (not the shop's own entries), the ladder (his first day of a week, the story, the Boss, the
     days he spelled a word whole) and Villain Files (read, cracked). Nothing new is saved: a restored backup gives the
     same prices. A thing that arrives with a week (weekOf) counts its weeks from its own arrival.
     The days he played are read by WEEK.played (js/week.js, brief 21), the one copy of that rule; every page that loads
     this file loads week.js first. */
  const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const mondayOf = s => { const d = new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return ymd(d); };
  const saved = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } };
  const today = () => (window.WEEK && WEEK.today ? WEEK.today() : ymd(new Date()));
  function playedWeeks() {
    const now = today();
    return [...new Set(WEEK.played().days.map(mondayOf))].filter(m => m <= now).sort();
  }
  const priceAt = (start, n) => (n < 1 ? start : Math.min(start * 2, Math.round(start * (1 + 0.05 * (n - 1)) / 5) * 5));
  // a week's own things (brief 16, 16-12: weeks/<id>/shop.js): the week's Boss as a monster, in the shop once he's beaten
  // that Boss, and one small thing. Each arrives with its week (weekOf: its price counts from there) and is new that week.
  function weekItems() {
    if (!window.WEEK || !WEEK.ids) return;
    const ladder = saved('gullyLadder', {});
    for (const id of WEEK.ids) {
      const wk = (window.GCH_WEEKS || {})[id] || {}, w = WEEK.weeks[id] || {};
      for (const x of ((wk.shop || {}).items || [])) {
        let it = ITEMS.find(i => i.id === x.id);
        if (!it) { it = Object.assign({ price: PRICE[x.kind] }, x, { week: id, weekOf: w.weekOf || '' }); ITEMS.push(it); }
        it.hidden = !!it.boss && !(ladder[id] || {}).boss;
        it.isNew = !!(WEEK.latest && id === WEEK.latest.id);
      }
    }
  }
  // each thing's price now, and how much it went up this week (0 unless this week is a played week and it rose)
  function reprice() {
    weekItems();
    const played = playedWeeks(), thisWeek = mondayOf(today());
    for (const it of ITEMS) {
      if (it.start == null) it.start = it.price;
      const ms = played.filter(m => !it.weekOf || m >= it.weekOf), n = ms.length;
      it.price = priceAt(it.start, n);
      it.rise = ms.includes(thisWeek) ? it.price - priceAt(it.start, n - 1) : 0;
    }
    return played.length;
  }

  window.SHOPDATA = { PRICE, ITEMS, START, TABS, PRIZE_CHIPS, byId: id => ITEMS.find(i => i.id === id), reprice, playedWeeks, priceAt, weekItems };
})();
