/* Laptop and PC (Rory, 2 Dec 2026: "we need the website and games laptop/pc proofed"). Every page loads this.
   - On a computer with a mouse or trackpad (not the iPad, not a touch screen), the page is marked html.desk: buttons
     light up under the mouse, the pointer shows what can be clicked, and the story's iPad-only "turn it round" tip
     is hidden (you can't turn a laptop round).
   - With a real keyboard, anywhere: Escape goes back, as the corner arrow does (js/nav.js), the arrow
     keys turn the story's pages, and Enter presses the screen's main button (Go, Rampage, Next case) when nothing
     else has it. Typing (Rampage, the Boss, the Imposter) belongs to keyboard.js, which already takes letters,
     Backspace and Enter; the on-screen keyboard stays, but it's never the only way.
   On the iPad nothing changes unless a keyboard is plugged in, and then only these keys. */
(function () {
  const iPad = /iPad|Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1;
  const desk = !iPad && matchMedia('(pointer: fine)').matches && matchMedia('(hover: hover)').matches;
  window.GCH_DESK = desk;
  if (desk) {
    document.documentElement.classList.add('desk');
    const st = document.createElement('style');
    st.textContent = `
html.desk button:not([disabled]):not(.locked), html.desk a[href], html.desk .ck { cursor: pointer; }
html.desk button:not([disabled]):not(.locked):hover, html.desk a.toycard:hover, html.desk a.btn:hover { filter: brightness(1.14); }
html.desk .rdturn { display: none !important; }`;
    document.head.appendChild(st);
  }

  const shown = el => el && el.isConnected && !el.disabled && !el.hidden && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
  const first = sels => { for (const s of sels) for (const el of document.querySelectorAll(s)) if (shown(el)) return el; return null; };
  // focus he moved there with Tab counts; focus a mouse click left behind doesn't (so after clicking a word tile, Enter
  // is Go, not that tile again). Kept by hand: a browser calls any focus "keyboard" once a key is pressed.
  let viaTab = false;
  addEventListener('pointerdown', () => { viaTab = false; }, true);
  addEventListener('keydown', e => { if (e.key === 'Tab') viaTab = true; }, true);
  const keyFocus = () => { const a = document.activeElement; return viaTab && a && a !== document.body ? a : null; };

  addEventListener('keydown', e => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    // Escape does what the arrow does (brief 20, js/nav.js): with a card up, the card's "no"; mid-round, the leave card;
    // otherwise one step back. While he's typing too.
    if (e.key === 'Escape') {
      if (window.NAV) { e.preventDefault(); NAV.escape(); return; }
      const b = first(['#rdHome', '#back', '#homebtn', '[aria-label="Home"]']);
      if (b) { e.preventDefault(); b.click(); }
      return;
    }
    if (window.NAV && NAV.held) return; // the leave card is up: Tab and Enter press its own buttons
    const kb = document.querySelector('.kb');
    if (kb && kb.getClientRects().length) return; // typing: keyboard.js has it
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      const b = first([e.key === 'ArrowRight' ? '#rdNext' : '#rdPrev']);
      if (b) { e.preventDefault(); b.click(); }
      return;
    }
    if (e.key === 'Enter') {
      const f = keyFocus();
      if (f && /^(BUTTON|A|INPUT|TEXTAREA|SELECT)$/.test(f.tagName)) return; // he chose that one with Tab: Enter presses it
      const b = first(['#nextBtn', '#go']);
      if (b) { e.preventDefault(); b.click(); }
    }
  });
})();
