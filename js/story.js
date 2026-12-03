/* Gully's Chip Heist: the week's story (rung 1, Meet it). Brief 4.
   The story comes from weeks/<id>/story.js: chapters of lines (paragraphs) and pictures. It is laid out in pages that
   fit the screen, landscape or portrait (a picture beside the text, or above it), with no scrolling.
   - Read it to me (Rory, 2 Dec 2026: "paragraph to paragraph ... I want it interactive"): voice E reads ONE paragraph,
     with a yellow bar on it, then waits; Next (or Enter, or the right arrow on a keyboard) reads the next, turning the
     page when it needs to. Hear it again re-reads that paragraph; Stop goes back to turning pages.
   - Tap any word to hear it. The week's words are in colour; tapping one also shows its chunks, its tricky bit and
     what it means.
   - The jar (brief 10, Rory: "Yes, into the jar"): a tap on one of the week's words also catches it. It flies into the
     jar in the top bar and is met on the word ladder (WEEK.catchWord). After Gully reads a paragraph, its words not yet
     caught glow, with a hint under the page number. A full jar (every week's word in the story) pays ten chips, once a
     week.
   - In landscape a small note says it may be easier with the iPad turned round (a tall page of text).
   - Finishing it meets every word (they move on to Build it), opens the week's play, and pays chips. */
(function () {
  const { $, $$, esc, toast } = G;
  const S = STORE.S, I = ART.I;
  let pages = [], at = 0, tok = 0, reading = false, story = null, week = null;
  let follow = false, cur = -1; // read-along: on, and the paragraph read last (it waits on that one for Next)
  let got = new Set(), inStory = []; // the jar: the week's words caught, and the week's words the story has in it

  // a week's word in the story: the word itself, or its plural (country -> countries)
  function weekWord(token) {
    const t = token.toLowerCase().replace(/[^a-z]/g, '');
    return week.words.find(w => t === w.plain || t === w.plain + 's' || t === w.plain + 'es' || t === w.plain.replace(/y$/, 'ies'));
  }
  function lineHTML(it) {
    return `<p class="ln" data-line="${it.line}">${it.text.split(' ').map(tk => {
      const ww = weekWord(tk);
      return `<span class="w${ww ? ' ww' + (got.has(ww.plain) ? ' got' : '') : ''}"${ww ? ` data-ww="${esc(ww.plain)}"` : ''}>${esc(tk)}</span>`;
    }).join(' ')}</p>`;
  }
  function chunksHTML(w) {
    let i = 0;
    return `<span class="word">${w.syl.map(s => { let h = '', open = false; for (const ch of s) { const t = w.tricky.has(i++); if (t && !open) { h += '<span class="tr">'; open = true; } if (!t && open) { h += '</span>'; open = false; } h += esc(ch); } return `<span class="c">${h}${open ? '</span>' : ''}</span>`; }).join('')}</span>`;
  }

  function open() {
    week = WEEK.cur;
    story = week && week.story;
    if (!story) { toast('No story this week.'); return G.home(); }
    got = new Set(WEEK.caught());
    inStory = week.words.filter(w => story.chapters.some(ch => ch.items.some(it => it.text && it.text.split(' ').some(tk => weekWord(tk) === w))));
    G.show('story', `<div class="rd">
  <div class="rdtop"><button class="btn sq" id="rdHome" aria-label="Home">${I.back}</button><span class="title">${esc(story.title)}</span>
    <span class="rdbtns"><span class="rdjar" id="rdJar" role="status"><span class="jarpic" id="rdJarPic"></span><span class="jartxt"><b id="rdJarN"></b><small>words caught</small></span></span><button class="btn yel" id="rdRead">${I.speaker} Read it to me</button><button class="btn" id="rdStop" hidden>Stop</button></span></div>
  <div class="rdturn" id="rdTurn" hidden><span>Easier to read? Turn the iPad round.</span><button class="btn small" id="rdTurnX">OK</button></div>
  <div class="rdpage" id="rdPage"></div>
  <div class="rdnav"><button class="btn big" id="rdPrev">${I.back} Back</button><span class="rdmid"><span class="rdpn" id="rdPn"></span><span class="rdtip" id="rdTip">Tap the glowing words to catch them.</span></span><button class="btn hot big" id="rdNext">Next</button></div>
  <div class="rdpop" id="rdPop" hidden></div>
</div>`);
    tok = G.tok;
    $('#rdHome').onclick = () => { AUDIO.stop(); AUDIO.play('tap'); G.home(); };
    $('#rdRead').onclick = () => readPara(follow ? cur : firstLine());
    $('#rdStop').onclick = stopReading;
    $('#rdPrev').onclick = () => { stopReading(); AUDIO.play('tap'); go(at - 1); };
    $('#rdNext').onclick = () => {
      AUDIO.play('tap');
      if (follow) { // read-along: the next paragraph (over the page if need be), or the end after the last
        const n = nextAfter(cur);
        if (n) return readPara(n.line);
        stopReading(); return finish();
      }
      stopReading(); if (at >= pages.length - 1) finish(); else go(at + 1);
    };
    let turnSeen = false;
    try { turnSeen = !!sessionStorage.getItem('gullyTurnSeen'); } catch (e) { /* none */ }
    const turn = () => { $('#rdTurn').hidden = turnSeen || innerHeight >= innerWidth; };
    $('#rdTurnX').onclick = () => { turnSeen = true; try { sessionStorage.setItem('gullyTurnSeen', '1'); } catch (e) { /* none */ } turn(); paginate(); go(at); };
    turn();
    // a tap on a word's pop-up goes to the word under it (the next glowing word is often just below the last one)
    $('#rdPop').addEventListener('pointerdown', e => {
      $('#rdPop').hidden = true;
      const under = document.elementFromPoint(e.clientX, e.clientY);
      if (under && $('#rdPage').contains(under)) tapAt(under);
    });
    $('#rdPage').addEventListener('pointerdown', e => tapAt(e.target));
    function tapAt(target) {
      const w = target.closest('.w');
      $('#rdPop').hidden = true;
      if (!w) return;
      hush(); // a tapped word is said; read-along stays on, waiting on its paragraph
      w.classList.add('tap'); setTimeout(() => w.classList.remove('tap'), 600);
      const ww = w.dataset.ww && week.words.find(x => x.plain === w.dataset.ww);
      if (ww) { showPop(ww, w); AUDIO.word(ww.plain); catchIt(ww, w); }
      else AUDIO.word(W2(w.textContent));
    }
    jar();
    paginate();
    go(0);
    // re-lay the pages when the iPad turns (the same line stays on screen)
    onResize = () => { if (G.screen !== 'story' || G.tok !== tok) return removeEventListener('resize', onResize); const line = follow ? cur : firstLine(); turn(); paginate(); go(Math.max(0, pages.findIndex(p => p.lines.some(l => l.line === line)))); if (follow) { hl(cur); if (!reading) glow(cur); } };
    addEventListener('resize', onResize);
  }
  let onResize = null;
  const W2 = t => window.GCH_W.storyWord(t);

  /* ---------- the crew in their outfits (the chip shop, brief 6) ----------
     The story's pictures mark Gully and Gold (stories/<week>-make.cjs, crew()); if he has bought them something to
     wear, they're drawn again here in it, in the same place and size. */
  const TOOTHPICK = /<path d="M306 84L288 108L294 112L312 88Z"[^>]*\/>/;
  function placeArt(svg, x, y, w, flip) {
    const vb = svg.match(/viewBox="([^"]+)"/)[1].trim().split(/\s+/).map(Number);
    const h = w * vb[3] / vb[2], open = svg.match(/^<svg[^>]*>/)[0], inner = svg.slice(open.length, svg.lastIndexOf('</svg>'));
    const s = `<svg x="0" y="0" width="${w}" height="${h.toFixed(1)}" viewBox="${vb.join(' ')}" overflow="visible">${inner}</svg>`;
    return flip ? `<g transform="translate(${x + w} ${y}) scale(-1 1)">${s}</g>` : `<g transform="translate(${x} ${y})">${s}</g>`;
  }
  function dressed(svg) {
    const wear = window.STORE && STORE.shop ? STORE.shop.wear : null;
    if (!wear || (!wear.gully && !(wear.gold || []).length)) return svg;
    return svg.replace(/<!--crew (\w+) ([\d.,-]+)-->[\s\S]*?<!--\/crew-->/g, (m, who, a) => {
      const [x, y, k, gy, flip] = a.split(',').map(Number);
      if (who === 'gully' && !wear.gully) return m;
      if (who === 'gold' && !(wear.gold || []).length) return m;
      try {
        const art = who === 'gully' ? ART.gully(400, undefined, { hat: wear.gully }).replace(TOOTHPICK, '') : ART.gold(420, undefined, { lit: false, wear: wear.gold });
        const vb = art.match(/viewBox="([^"]+)"/)[1].trim().split(/\s+/).map(Number);
        return placeArt(art, x, y - (gy - vb[1]) * k, vb[2] * k, !!flip);
      } catch (e) { return m; }
    });
  }

  /* ---------- pages that fit the screen ---------- */
  function pageHTML(p) {
    return `${p.pic !== null ? `<figure class="rdpic">${dressed(story.pics[p.pic])}</figure>` : ''}<div class="rdtext">${p.head ? `<h2 class="rdh">Chapter ${p.chap + 1}: ${esc(p.head)}</h2>` : ''}${p.lines.map(lineHTML).join('')}</div>`;
  }
  function paginate() {
    const box = $('#rdPage');
    if (!box) return;
    box.style.visibility = 'hidden';
    pages = [];
    story.chapters.forEach((ch, ci) => {
      let p = { chap: ci, head: ch.title, pic: null, lines: [] };
      const fits = () => { box.className = 'rdpage' + (p.pic !== null ? ' withpic' : ''); box.innerHTML = pageHTML(p); const t = box.querySelector('.rdtext'); return t.scrollHeight <= t.clientHeight + 1; };
      ch.items.forEach(it => {
        if (it.pic !== undefined) {
          if (p.lines.length) { pages.push(p); p = { chap: ci, head: '', pic: null, lines: [] }; }
          p.pic = it.pic;
          return;
        }
        p.lines.push(it);
        if (!fits() && p.lines.length > 1) { p.lines.pop(); pages.push(p); p = { chap: ci, head: '', pic: null, lines: [it] }; }
      });
      if (p.lines.length || p.pic !== null) pages.push(p);
    });
    box.style.visibility = '';
  }
  function go(i) {
    at = Math.max(0, Math.min(pages.length - 1, i));
    const p = pages[at], box = $('#rdPage');
    box.className = 'rdpage' + (p.pic !== null ? ' withpic' : '');
    box.innerHTML = pageHTML(p);
    $('#rdPop').hidden = true;
    $('#rdPn').textContent = `Page ${at + 1} of ${pages.length}`;
    $('#rdPrev').disabled = at === 0;
    $('#rdNext').textContent = at === pages.length - 1 && (!follow || !nextAfter(cur)) ? 'The end' : 'Next';
    $('#rdNext').classList.toggle('done', at === pages.length - 1);
    glow(-1);
    buttons();
  }
  const firstLine = () => { const p = pages[at]; return p && p.lines.length ? p.lines[0].line : 0; };
  function hl(line) { $$('#rdPage .ln').forEach(l => l.classList.toggle('hl', +l.dataset.line === line)); }

  /* ---------- Read it to me: a paragraph at a time ---------- */
  // every paragraph in reading order, with the page it's on
  const order = () => pages.flatMap((p, pi) => p.lines.map(l => ({ pi, line: l.line, text: l.text })));
  const nextAfter = line => { const a = order(), i = a.findIndex(x => x.line === line); return i >= 0 ? a[i + 1] || null : null; };
  // read one paragraph with the bar on it, then wait for Next
  async function readPara(line) {
    const p = order().find(x => x.line === line);
    if (!p) return;
    hush();
    const mine = readGen;
    follow = true; cur = line; reading = true;
    if (p.pi !== at) { go(p.pi); await AUDIO.wait(400); if (mine !== readGen || G.tok !== tok) return; }
    glow(-1); hl(line); buttons();
    await AUDIO.line(`st-${week.id}-${line}`, p.text);
    if (mine !== readGen || G.tok !== tok) return;
    reading = false; buttons();
    if (at === pages.length - 1 && !nextAfter(cur)) $('#rdNext').textContent = 'The end';
    glow(line);
  }
  let readGen = 0;
  // stop the voice, but stay in read-along (a tapped word, or another paragraph starting)
  function hush() { readGen++; reading = false; AUDIO.stop(); buttons(); }
  // leave read-along: Next turns pages again
  function stopReading() {
    follow = false; cur = -1; hush();
    hl(-1); glow(-1);
    if ($('#rdNext')) $('#rdNext').textContent = at === pages.length - 1 ? 'The end' : 'Next';
  }
  // the buttons for where it's up to: Read it to me, or (waiting) Hear it again and Stop; Next glows while it waits
  function buttons() {
    const rd = $('#rdRead'); if (!rd) return;
    rd.hidden = reading;
    rd.innerHTML = `${I.speaker} ${follow ? 'Hear it again' : 'Read it to me'}`;
    $('#rdStop').hidden = !follow;
    $('#rdNext').classList.toggle('wait', follow && !reading);
  }
  // a keyboard: Enter or the right arrow is Next, the left arrow is Back (unless something else already took the key)
  addEventListener('keydown', e => {
    if (G.screen !== 'story' || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    const b = e.key === 'Enter' || e.key === 'ArrowRight' ? $('#rdNext') : e.key === 'ArrowLeft' ? $('#rdPrev') : null;
    if (!b || b.disabled) return;
    e.preventDefault(); b.click();
  });

  /* ---------- the jar ---------- */
  // after Gully reads a paragraph, its week's words not yet caught glow, and the hint shows under the page number
  function glow(line) {
    $$('#rdPage .ww.glow').forEach(e => e.classList.remove('glow'));
    let n = 0;
    if (line >= 0) $$(`#rdPage .ln[data-line="${line}"] .ww:not(.got)`).forEach(e => { e.classList.add('glow'); n++; });
    const tip = $('#rdTip'); if (tip) tip.classList.toggle('on', n > 0);
  }
  // a tap on a week's word catches it (once): it flies into the jar and is met on the ladder; a full jar pays
  function catchIt(w, el) {
    if (got.has(w.plain)) return;
    WEEK.catchWord(w.plain);
    got.add(w.plain);
    $$('#rdPage .ww').forEach(e => { if (e.dataset.ww === w.plain) { e.classList.remove('glow'); e.classList.add('got'); } });
    if (!$$('#rdPage .ww.glow').length) $('#rdTip').classList.remove('on');
    fly(el, () => jar(true));
    if (inStory.every(x => got.has(x.plain)) && WEEK.payJar()) {
      G.addChips(10);
      setTimeout(() => { AUDIO.play('win'); toast(`All ${inStory.length} words caught. Ten chips.`); }, 1000);
    }
  }
  // the caught word flies from the page into the jar (straight in when motion is calmed)
  function fly(el, done) {
    const to = $('#rdJarPic'), box = $('.rd');
    const still = document.body.classList.contains('calm') || matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!to || !box || still || !el.animate) return setTimeout(done, 650);
    const a = el.getBoundingClientRect(), b = to.getBoundingClientRect(), o = box.getBoundingClientRect();
    const f = document.createElement('span');
    f.className = 'rdfly'; f.textContent = el.textContent.replace(/[^A-Za-z'’-]/g, '');
    f.style.left = (a.left - o.left) + 'px'; f.style.top = (a.top - o.top) + 'px'; f.style.fontSize = getComputedStyle(el).fontSize;
    box.appendChild(f);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    // it always goes: when the flight finishes, or is cancelled, or (a browser that never says so) after 0.9 s
    let gone = false;
    const end = () => { if (gone) return; gone = true; f.remove(); done(); };
    const an = f.animate([{ transform: 'translate(0, 0) scale(1)' }, { transform: `translate(${dx}px, ${dy}px) scale(.4)` }], { duration: 650, easing: 'cubic-bezier(.45, -0.25, .7, 1)' });
    an.onfinish = end; an.oncancel = end;
    setTimeout(end, 900);
  }
  // the jar in the top bar: how many of the story's week's words are caught, and a jar that fills
  function jar(bump) {
    const t = $('#rdJarN'); if (!t) return;
    const all = inStory.length, n = inStory.filter(w => got.has(w.plain)).length;
    t.textContent = `${n} of ${all}`;
    $('#rdJarPic').innerHTML = jarSVG(all ? n / all : 0);
    const j = $('#rdJar'); j.classList.toggle('full', all > 0 && n >= all);
    if (bump) { AUDIO.play('blip', { vol: .4 }); j.classList.remove('bump'); void j.offsetWidth; j.classList.add('bump'); }
  }
  const JAR = 'M9 11h22q5 0 5 5v26q0 6-6 6H10q-6 0-6-6V16q0-5 5-5z';
  const jarSVG = f => `<svg viewBox="0 0 40 50" aria-hidden="true"><defs><clipPath id="rdJarIn"><path d="${JAR}"/></clipPath></defs>
<path d="${JAR}" fill="#cfe6f2"/>${f > 0 ? `<rect x="0" y="${(48 - 36 * f).toFixed(1)}" width="40" height="${(36 * f).toFixed(1)}" fill="#ffd23f" clip-path="url(#rdJarIn)"/>` : ''}
<path d="M10 18v16" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="${JAR}" fill="none" stroke="#100c16" stroke-width="2.5"/>
<rect x="8" y="2" width="24" height="8" rx="2" fill="#ffd23f" stroke="#100c16" stroke-width="2.5"/></svg>`;

  // a week's word: its chunks (the tricky bit boxed) and what it means
  function showPop(w, el) {
    const pop = $('#rdPop'), r = el.getBoundingClientRect(), box = $('.rd').getBoundingClientRect();
    pop.innerHTML = `<div class="pw">${chunksHTML(w)}</div>${w.tip ? `<p class="ptip">${esc(w.tip)}</p>` : ''}<p class="pmean">${esc(w.mean)}</p>`;
    pop.hidden = false;
    const pw = pop.offsetWidth, ph = pop.offsetHeight;
    let x = r.left - box.left, y = r.bottom - box.top + 10;
    if (x + pw > box.width - 16) x = box.width - 16 - pw;
    if (y + ph > box.height - 16) y = r.top - box.top - ph - 10;
    pop.style.left = Math.max(16, x) + 'px'; pop.style.top = Math.max(16, y) + 'px';
  }

  /* ---------- the end ---------- */
  function finish() {
    const first = WEEK.storyRead();
    AUDIO.play('win');
    if (first) { G.addChips(10); toast('Story read. Ten chips. Rampage is open.'); }
    else toast('Read it again. Nice.');
    G.home();
  }

  window.STORY = { open, get pages() { return pages; }, get follow() { return follow; }, get cur() { return cur; }, get reading() { return reading; }, get caught() { return [...got]; }, get total() { return inStory.length; } };
})();
