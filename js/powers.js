/* Gully's Chip Heist: the powers a word loads (brief 24, Load out for the Boss). They are Rampage's own powers
   (rampage.js POWER), bigger for longer words: Stomp (one or two chunks), Tail sweep (three), Roar beam (four),
   Mega (five or more). Our own small icons, drawn for the brief 24 mock (mocks/loadout.html). Used by Load out (js/loadout.js)
   and by the Boss fight (js/rampage.js), so a slot and its move show the same thing. */
(function () {
  const OUT = '#0b0710';
  const ICON = {
    Stomp: `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M12 6h12l4 12-2 14H10L8 18Z" fill="currentColor" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/><path d="M4 36h32" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>`,
    'Tail sweep': `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M6 30C14 34 30 30 34 14" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><path d="M30 8l6 6-8 2Z" fill="currentColor" stroke="${OUT}" stroke-width="2"/></svg>`,
    'Roar beam': `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="10" cy="20" r="7" fill="currentColor" stroke="${OUT}" stroke-width="3"/><path d="M18 14h18M18 20h20M18 26h18" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>`,
    Mega: `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2l5 11 12-2-8 9 8 9-12-2-5 11-5-11-12 2 8-9-8-9 12 2Z" fill="currentColor" stroke="${OUT}" stroke-width="2.5" stroke-linejoin="round"/></svg>`,
  };
  const name = w => { const n = (w.syl || []).length; return n <= 2 ? 'Stomp' : n === 3 ? 'Tail sweep' : n === 4 ? 'Roar beam' : 'Mega'; };
  // the end of every game offers Load out (24-5 A), with how many slots are ready; none ready, no button. On index.html it
  // opens Load out (js/loadout.js); on Rampage's and Plan the heist's own pages it goes home and straight on to it
  // (sessionStorage gchOpen, read once there).
  const ready = () => { try { return window.WEEK && WEEK.cur ? WEEK.loadout().ready : 0; } catch (e) { return 0; } };
  const endHTML = (cls = '') => { const n = ready(); return n ? `<button class="btn yel lo-end ${cls}" id="loEnd">Load out <small>${n} ready</small></button>` : ''; };
  function wireEnd(root = document) {
    const b = root.querySelector('#loEnd');
    if (!b) return;
    b.onclick = () => {
      if (window.AUDIO) AUDIO.play('whoosh');
      if (window.LOADOUT) return LOADOUT.open();
      try { sessionStorage.setItem('gchOpen', 'loadout'); } catch (e) { /* none: the home, and he taps Load out there */ }
      NAV.goHome();
    };
  }
  window.POWERS = { ICON, name, icon: w => ICON[name(w)], ready, endHTML, wireEnd };
})();
