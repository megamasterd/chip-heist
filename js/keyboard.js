/* Gully's Chip Heist: the big on-screen keyboard (keyboard only: no Apple Pencil). Lowercase letters in Lexend,
   in the usual order (so it's keyboard practice too), with Hear it, delete and Fire!. A real keyboard, if one is
   plugged into the iPad, works the same: letters, Backspace and Enter, and the arrow keys move the cursor.

   The typing box (brief 27, Rory 4 Dec 2026, 14:08, all A): every place he types a word uses KB.box, so it types the
   same way everywhere (Rampage, Spray It, the Load out and its lesson, the Imposter; the Villain Creator gets it free).
     27-1 A typing focus: the moment he types, the rest of the screen dims and the word sits big above the keys (78 px at
       text 1, up to 109 at 1.4, shrinking only to fit). Hear it and Fire! stay bright (Spray It's torch too: it's a real
       timer). Fire!, or a tap on the dim part, brings it all back.
     27-2 A plain letters while he types; the chunks light up when he fires (a right word, in the chunks' colours).
     27-3 A delete: a tap takes one letter; held, one more every third of a second after half a second, and it stops at
       the start of each chunk, so one hold can never empty the word. The key is bigger, and only deletes.
     27-4 A the cursor: a tap between two letters puts a thick teal bar there (still, never blinking); the next letter goes
       in at the bar and delete takes the one before it. With nothing tapped, letters go on the end, as before. In Fix it
       (the gaps), a tap on a gap picks the gap he fills. On a real keyboard the arrows move it.
   No timer (the hold's pace hurries nothing), the voice says only the word, and no red: the games' checks are unchanged.
   The look is css/typing.css; each game sizes its own line. */
(function () {
  const ROWS = [
    ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
    ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'back'],
    ['hear', 'z', 'x', 'c', 'v', 'b', 'n', 'm', 'fire'],
  ];
  const BACK = '<svg viewBox="0 0 48 40" aria-hidden="true"><path d="M16 4H44V36H16L3 20Z" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linejoin="round"/><path d="M24 13L36 27M36 13L24 27" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/></svg>';
  const HOLD_WAIT = 500, HOLD_EVERY = 330; // 27-3 A: after half a second, a letter every third of a second

  // onBack(held) answers 'more' when a hold may take another letter; anything else ends the hold
  function make(parent, { onKey, onBack, onFire, onHear, onArrow }) {
    const el = document.createElement('div');
    el.className = 'kb';
    el.innerHTML = ROWS.map(r => `<div class="kr">${r.map(k =>
      k === 'back' ? `<button class="k kw back" data-k="back" aria-label="Delete">${BACK}</button>`
        : k === 'hear' ? `<button class="k kw hear" data-k="hear">${ART.I.speaker}<span>Hear it</span></button>`
          : k === 'fire' ? '<button class="k kw fire" data-k="fire">Fire!</button>'
            : `<button class="k" data-k="${k}">${k}</button>`).join('')}</div>`).join('');
    parent.appendChild(el);
    const backKey = el.querySelector('.k.back');
    let off = false, holdT = 0;
    function stopHold() { clearTimeout(holdT); holdT = 0; backKey.classList.remove('held'); }
    function back(held) { AUDIO.play('back', { vol: held ? .45 : .6 }); return onBack ? onBack(held) : ''; }
    function hold() {
      stopHold();
      holdT = setTimeout(function tick() {
        if (off || !el.isConnected) return stopHold();
        backKey.classList.add('held');
        if (back(true) !== 'more') return stopHold();
        holdT = setTimeout(tick, HOLD_EVERY);
      }, HOLD_WAIT);
    }
    function press(k) {
      if (off) return;
      if (k === 'back') { if (back(false) === 'more') hold(); }
      else if (k === 'fire') { stopHold(); onFire && onFire(); }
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
    // the hold ends when the finger lifts (or slides off the key), or the real key comes up
    const up = () => stopHold();
    addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('blur', up);
    backKey.addEventListener('pointerleave', up);
    const keydown = e => {
      if (!el.isConnected || el.hidden || (window.NAV && NAV.held)) return; // the leave card is up (brief 20)
      if (/^[a-z]$/i.test(e.key)) { e.preventDefault(); press(e.key.toLowerCase()); }
      else if (e.key === 'Backspace') { e.preventDefault(); if (!e.repeat) press('back'); } // held: the hold's own pace, not the keyboard's
      else if (e.key === 'Enter') { e.preventDefault(); press('fire'); }
      else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && onArrow) { e.preventDefault(); if (!off) onArrow(e.key === 'ArrowLeft' ? -1 : 1); }
    };
    const keyup = e => { if (e.key === 'Backspace') stopHold(); };
    addEventListener('keydown', keydown); addEventListener('keyup', keyup);
    return {
      el,
      set off(v) { off = !!v; el.classList.toggle('off', off); if (off) stopHold(); },
      get off() { return off; },
      destroy() { stopHold(); removeEventListener('keydown', keydown); removeEventListener('keyup', keyup); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); removeEventListener('blur', up); el.remove(); },
    };
  }

  /* ---------- the typing box (brief 27) ----------
     KB.box({ keys, line, screen, lift, strip, draw, endSlot, fireLabel, key, back, onFire, onHear, onChange, onFocus })
       keys:   where the keyboard goes
       line:   where the word is drawn (the box fills it; or draw(box) does, with data-i on letters and data-g on gaps)
       strip:  true: the box makes its own line at the top of the keyboard, seen only in the focus (the Imposter)
       endSlot: true: a dashed box where the next letter goes, while there's no bar (Rampage's, as before)
       screen: what the focus's veil covers; lift: what stays bright over it (the keys and the line always do)
       key(k): the game's say first (true: it has dealt with the letter); back(held): the same, answering for the hold
     .word(w, { gaps, max }) a new word (.w: the one in hand) ({ plain, syl }, or null: no word, keys do nothing); gaps = the letters to
       fill (Fix it), else he types it whole. .text (whole: the letters; gaps: the fills in order), .fills, .full,
       .set(s), .type(s), .clear(), .mark(m) (a class a letter or gap, after a Fire), .light() (the chunks, when it's
       right), .focus(on), .off, .attach({...}) (re-points it; answers what it had), .destroy() */
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const startsOf = w => { const out = []; let i = 0; ((w && w.syl && w.syl.length) ? w.syl : [w ? w.plain : '']).forEach(c => { out.push(i); i += c.length; }); return out; };
  function box(o) {
    let cfg = { line: o.line || null, screen: o.screen || null, lift: o.lift || [], draw: o.draw || null, onChange: o.onChange || null, key: o.key || null, back: o.back || null, onFire: o.onFire || null, onHear: o.onHear || null, onFocus: o.onFocus || null };
    let word = null, gaps = null, max = 18;
    let text = '', caret = -1, fresh = -1;  // whole: the letters, the bar (-1: no bar, letters go on the end), the letter just put in at the bar
    let fills = [], gi = 0;                 // gaps: a letter (or '') a gap, and the gap the next letter goes in
    let marks = null, lit = false, focused = false, dead = false;
    const kb = make(o.keys, {
      onKey: k => { if (cfg.key && cfg.key(k)) return; put(k); },
      onBack: held => { if (cfg.back) { const r = cfg.back(held); if (r !== undefined) return r; } return del(); },
      onFire: () => { setFocus(false); fresh = -1; if (cfg.onFire) cfg.onFire(); },
      onHear: () => cfg.onHear && cfg.onHear(),
      onArrow: d => arrow(d),
    });
    if (o.fireLabel) kb.el.querySelector('.fire').textContent = o.fireLabel;
    let strip = null;
    if (o.strip) { strip = document.createElement('div'); strip.className = 'kb-strip'; kb.el.prepend(strip); cfg.line = strip; }
    const veil = document.createElement('div');
    veil.className = 'kb-veil'; veil.setAttribute('aria-hidden', 'true');
    // a tap on the dim part brings it all back (and does nothing else)
    veil.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); setFocus(false); });
    veil.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); });

    /* the word: plain letters while he types (27-2 A), the bar, the gaps; the chunks lit when it's right */
    function html() {
      if (!word) return '<span class="kt-hint">Type it here</span>';
      const st = lit ? startsOf(word) : null;
      const chunk = i => (st ? ` c${(st.filter(s => s <= i).length - 1) % 2}${i && st.includes(i) ? ' cs' : ''}` : '');
      if (gaps) {
        let g = 0;
        return [...word.plain].map((ch, i) => {
          if (!gaps.includes(i)) return `<span class="kt given${chunk(i)}">${esc(ch)}</span>`;
          const k = g++, f = fills[k] || '', m = marks && marks[k] ? ' ' + marks[k] : '';
          return `<span class="kt kg${f ? ' full' : ''}${k === gi && !marks && !lit ? ' next' : ''}${m}${chunk(i)}" data-g="${k}">${esc(f)}</span>`;
        }).join('');
      }
      const end = o.endSlot && caret < 0 && !marks && !lit ? '<span class="kt kg next"></span>' : ''; // where the next letter goes (Rampage's, as before)
      if (!text) return caret >= 0 ? '<i class="kc" aria-label="cursor"></i>' : end || '<span class="kt-hint">Type it here</span>';
      let h = '';
      [...text].forEach((ch, i) => {
        if (i === caret) h += '<i class="kc" aria-label="cursor"></i>';
        const m = marks && marks[i] ? ' ' + marks[i] : '';
        h += `<span class="kt typed${i === fresh ? ' new' : ''}${m}${chunk(i)}" data-i="${i}">${esc(ch)}</span>`;
      });
      if (caret === text.length) h += '<i class="kc" aria-label="cursor"></i>';
      return h + end;
    }
    function draw() {
      if (dead) return;
      if (cfg.draw) cfg.draw(api);
      else if (cfg.line) cfg.line.innerHTML = html();
      if (strip && cfg.line !== strip) strip.innerHTML = html();
      fit();
      if (cfg.onChange) cfg.onChange(api);
    }
    // a long word shrinks its letters to fit the line (only ever down from its own size); a game that draws its own fits its own
    function fit() {
      if (cfg.draw && !strip) return;
      const ln = strip || cfg.line;
      if (!ln || !ln.isConnected) return;
      ln.style.setProperty('--kz', '1');
      const room = ln.clientWidth, need = ln.scrollWidth; // (never under its own width: more only when the word overflows)
      if (room > 0 && need > room + 1) ln.style.setProperty('--kz', Math.max(.4, (room - 8) / need).toFixed(3));
    }

    /* typing, deleting, the cursor */
    function edited() { marks = null; lit = false; draw(); }
    function put(k) {
      if (!word) return;
      if (gaps) {
        if (gi < 0 || gi >= gaps.length) return; // every gap full: a tap on one picks it again
        fills[gi] = k;
        const after = [...Array(gaps.length).keys()].map(j => (gi + 1 + j) % gaps.length).find(j => !fills[j]);
        gi = after === undefined ? gaps.length : after;
      } else {
        if (text.length >= max) return;
        if (caret >= 0) { text = text.slice(0, caret) + k + text.slice(caret); fresh = caret; caret++; }
        else { text += k; fresh = -1; }
      }
      setFocus(true); edited();
    }
    // delete takes the letter before the bar (a picked gap with a letter in: that one); held, it goes on until the
    // start of a chunk (27-3 A)
    function del() {
      if (!word) return '';
      const st = startsOf(word);
      let r = '';
      if (gaps) {
        let j = gi >= 0 && gi < gaps.length && fills[gi] ? gi : -1;
        if (j < 0) for (let x = Math.min(gi, gaps.length) - 1; x >= 0; x--) if (fills[x]) { j = x; break; }
        if (j < 0) return '';
        fills[j] = ''; gi = j;
        r = fills.slice(0, j).some(Boolean) && !st.includes(gaps[j]) ? 'more' : '';
      } else {
        const at = caret >= 0 ? caret : text.length;
        if (at <= 0) return '';
        text = text.slice(0, at - 1) + text.slice(at);
        if (caret >= 0) caret--;
        fresh = -1;
        r = at - 1 > 0 && !st.includes(at - 1) ? 'more' : '';
      }
      setFocus(true); edited();
      return r;
    }
    function arrow(d) {
      if (!word || kb.off) return;
      if (gaps) gi = Math.max(0, Math.min(gaps.length - 1, Math.min(gi, gaps.length) + d));
      else { caret = Math.max(0, Math.min(text.length, (caret >= 0 ? caret : text.length) + d)); fresh = -1; }
      marks = null; lit = false;
      setFocus(true); draw();
    }
    // a tap on the line: between two letters puts the bar there; on a gap, picks it (27-4 A)
    function tapLine(e) {
      if (!word || kb.off || dead) return;
      const ln = e.currentTarget, els = [...ln.querySelectorAll(gaps ? '[data-g]' : '[data-i]')];
      e.preventDefault(); e.stopPropagation();
      if (!els.length) { setFocus(true); return; }
      let best = null, bd = 1e9;
      els.forEach(x => {
        const r = x.getBoundingClientRect(), dx = Math.abs(e.clientX - (r.left + r.width / 2)), dy = Math.max(0, Math.abs(e.clientY - (r.top + r.height / 2)) - r.height / 2);
        if (dx + 3 * dy < bd) { bd = dx + 3 * dy; best = { x, r }; }
      });
      if (gaps) gi = +best.x.dataset.g;
      else { const i = +best.x.dataset.i; caret = e.clientX < best.r.left + best.r.width / 2 ? i : i + 1; fresh = -1; }
      AUDIO.play('tap', { vol: .5 });
      marks = null; lit = false;
      setFocus(true); draw();
    }
    let tapped = [];
    function wireTaps() {
      tapped.forEach(x => { x.removeEventListener('pointerdown', tapLine); x.classList.remove('kb-line'); });
      tapped = [cfg.line, strip].filter((x, k, a) => x && a.indexOf(x) === k);
      tapped.forEach(x => { x.addEventListener('pointerdown', tapLine); if (!cfg.draw || x === strip) x.classList.add('kb-line'); }); // a game that draws its own keeps its own look
    }

    /* the focus (27-1 A): the veil over the screen; the keys, the line and what must stay bright over it */
    let lifted = [];
    function setFocus(on) {
      on = !!on && !dead && !!cfg.screen && !!cfg.screen.isConnected;
      if (on === focused) return;
      focused = on;
      lifted.forEach(x => x.classList.remove('kb-lift', 'kb-pos'));
      lifted = [];
      if (cfg.screen) cfg.screen.classList.toggle('kb-focus', on); // first: a game's focus look may move its line
      if (on) {
        if (veil.parentNode !== cfg.screen) cfg.screen.appendChild(veil);
        lifted = [kb.el.parentNode, cfg.line, ...(cfg.lift || [])].filter(Boolean);
        lifted.forEach(x => { x.classList.add('kb-lift'); if (getComputedStyle(x).position === 'static') x.classList.add('kb-pos'); });
      }
      veil.classList.toggle('on', on);
      if (strip) strip.classList.toggle('on', on);
      fit(); requestAnimationFrame(fit);
      if (cfg.onFocus) cfg.onFocus(on);
    }

    wireTaps();
    const api = {
      kb, el: kb.el, html,
      get w() { return word; }, // the word in hand (.word() sets one)
      get gaps() { return gaps; },
      get text() { return gaps ? fills.join('') : text; },
      get fills() { return fills.slice(); },
      get full() { return gaps ? fills.every(Boolean) : text.length > 0; },
      get caret() { return caret; },
      get gap() { return gi; },
      get focused() { return focused; },
      get starts() { return startsOf(word); },
      // a new word (or the same word again): it starts empty, with no bar, out of the focus
      word(w, opts = {}) {
        word = w || null; gaps = w && opts.gaps ? [...opts.gaps].sort((a, b) => a - b) : null; max = opts.max || 18;
        text = ''; caret = -1; fresh = -1; fills = gaps ? gaps.map(() => '') : []; gi = 0; marks = null; lit = false;
        setFocus(false); draw();
      },
      set(s) { s = String(s || ''); if (gaps) { fills = gaps.map((g, k) => s[k] || ''); const e = fills.findIndex(f => !f); gi = e < 0 ? gaps.length : e; } else { text = s.slice(0, max); caret = -1; } fresh = -1; edited(); },
      type(s) { for (const ch of String(s)) put(ch); },
      clear() { text = ''; caret = -1; fresh = -1; fills = fills.map(() => ''); gi = 0; edited(); },
      mark(m) { marks = m; lit = false; draw(); },
      light() { lit = true; marks = null; draw(); },
      draw, fit,
      focus(on) { setFocus(on); },
      set off(v) { kb.off = v; if (v) setFocus(false); },
      get off() { return kb.off; },
      attach(c) { const was = cfg; setFocus(false); cfg = Object.assign({}, cfg, c); wireTaps(); draw(); return was; },
      destroy() { setFocus(false); dead = true; tapped.forEach(x => { x.removeEventListener('pointerdown', tapLine); x.classList.remove('kb-line'); }); veil.remove(); kb.destroy(); },
    };
    return api;
  }
  window.KB = { make, box, startsOf };
})();
