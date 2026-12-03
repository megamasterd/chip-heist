/* Gully's Chip Heist: the big on-screen keyboard (keyboard only: no Apple Pencil). Lowercase letters in Lexend,
   in the usual order (so it's keyboard practice too), with Hear it, delete and Fire!. A real keyboard, if one is
   plugged into the iPad, works the same: letters, Backspace and Enter. */
(function () {
  const ROWS = [
    ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
    ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'back'],
    ['hear', 'z', 'x', 'c', 'v', 'b', 'n', 'm', 'fire'],
  ];
  const BACK = '<svg viewBox="0 0 48 40" aria-hidden="true"><path d="M16 4H44V36H16L3 20Z" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linejoin="round"/><path d="M24 13L36 27M36 13L24 27" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/></svg>';
  function make(parent, { onKey, onBack, onFire, onHear }) {
    const el = document.createElement('div');
    el.className = 'kb';
    el.innerHTML = ROWS.map(r => `<div class="kr">${r.map(k =>
      k === 'back' ? `<button class="k kw back" data-k="back" aria-label="Delete">${BACK}</button>`
        : k === 'hear' ? `<button class="k kw hear" data-k="hear">${ART.I.speaker}<span>Hear it</span></button>`
          : k === 'fire' ? '<button class="k kw fire" data-k="fire">Fire!</button>'
            : `<button class="k" data-k="${k}">${k}</button>`).join('')}</div>`).join('');
    parent.appendChild(el);
    let off = false;
    function press(k) {
      if (off) return;
      if (k === 'back') { AUDIO.play('back', { vol: .6 }); onBack && onBack(); }
      else if (k === 'fire') onFire && onFire();
      else if (k === 'hear') onHear && onHear();
      else { AUDIO.play('tile', { rate: .95 + Math.random() * .1, vol: .7 }); onKey && onKey(k); }
    }
    el.addEventListener('pointerdown', e => {
      const b = e.target.closest('.k');
      if (!b) return;
      e.preventDefault(); e.stopPropagation();
      b.classList.add('down'); setTimeout(() => b.classList.remove('down'), 130);
      press(b.dataset.k);
    });
    const keydown = e => {
      if (!el.isConnected || el.hidden || (window.NAV && NAV.held)) return; // the leave card is up (brief 20)
      if (/^[a-z]$/i.test(e.key)) { e.preventDefault(); press(e.key.toLowerCase()); }
      else if (e.key === 'Backspace') { e.preventDefault(); press('back'); }
      else if (e.key === 'Enter') { e.preventDefault(); press('fire'); }
    };
    addEventListener('keydown', keydown);
    return {
      el,
      set off(v) { off = !!v; el.classList.toggle('off', off); },
      destroy() { removeEventListener('keydown', keydown); el.remove(); },
    };
  }
  window.KB = { make };
})();
