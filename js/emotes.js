/* Gully's Chip Heist: Gully's emotes (brief 23-12, Rory 3 Dec 13:28: "Yes, straight after the Lab").
   His victory moves, bought only with chips in the Chip Shop (never real money), each a short drawn loop on a light rig
   (art.js gully(..., { rig: true }): his body, wing, head and lower beak in groups of their own). The moves themselves are
   CSS (css/emotes.css). Three of our own: The Flex, Chip Toss, The Big Squawk.
   Where he sets one off: a tap on Gully on the home; Rampage's end card after an INFERNO, and Week complete; Villain
   Files' case cracked. Never during play, never behind words.
   Calm mode and Reduce Motion: the emote's key pose, held still for a moment, then back. No new sound.
   Nothing new is saved: what he owns is in gullyShop.owned (as everything bought is); which one plays next is just the
   next of his, in the order he bought them, counted while the page is open. */
(function () {
  const LIST = [{ id: 'flex', ms: 1800 }, { id: 'toss', ms: 2000 }, { id: 'squawk', ms: 1700 }];
  const CLS = LIST.map(e => 'e-' + e.id);
  const calm = () => {
    try { if (window.G && G.calm) return G.calm(); } catch (e) { /* the Rampage page has no G */ }
    return (window.STORE && STORE.S.motion === 'calm') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  };
  // play an emote on el (an element holding a rigged Gully): loops times through, or in calm, its pose held still
  function play(el, id, { loops = 2 } = {}) {
    const e = LIST.find(x => x.id === id);
    if (!el || !e) return 0;
    clearTimeout(el._emo);
    el.classList.remove('emoting', 'still', ...CLS);
    void el.offsetWidth; // start again from the top
    const still = calm(), ms = still ? 1500 : e.ms * loops;
    el.classList.add(still ? 'still' : 'emoting', 'e-' + id);
    el._emo = setTimeout(() => el.classList.remove('emoting', 'still', 'e-' + id), ms);
    return ms;
  }
  // his emotes, in the order he bought them
  const mine = () => ((window.STORE && STORE.shop.owned) || []).filter(i => /^e-/.test(i)).map(i => i.slice(2)).filter(id => LIST.some(x => x.id === id));
  let turn = 0;
  // the next of his to play: the newest first, then round the rest; null if he has none
  function next() { const m = mine(); if (!m.length) return null; const id = m[m.length - 1 - (turn % m.length)]; turn++; return id; }
  // a small Gully on a card (Rampage's, Villain Files'), doing his next emote; '' if he has none
  function stageHTML(w = 130) {
    if (!mine().length) return '';
    const hat = window.STORE ? STORE.shop.wear.gully || '' : '';
    return `<span class="emostage" aria-hidden="true">${ART.gully(w, '20 -60 400 330', { part: 'bird', hat, rig: true })}</span>`;
  }
  function playStage(root, loops = 3) { const s = root && root.querySelector('.emostage'); if (s) play(s, next(), { loops }); }
  window.EMOTE = { LIST, play, next, mine, stageHTML, playStage, calm };
})();
