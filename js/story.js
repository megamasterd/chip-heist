/* Gully's Chip Heist: the week's story (rung 1, Meet it). Brief 4.
   The story comes from weeks/<id>/story.js: chapters of lines (paragraphs) and pictures. It is laid out in pages that
   fit the screen, landscape or portrait (a picture beside the text, or above it), with no scrolling.
   - Read it to me: voice E reads line by line, with a yellow bar on the line being read, turning the pages itself.
   - Tap any word to hear it. The week's words are in colour; tapping one also shows its chunks, its tricky bit and
     what it means.
   - In landscape a small note says it may be easier with the iPad turned round (a tall page of text).
   - Finishing it meets every word (they move on to Build it), opens the week's play, and pays chips. */
(function () {
  const { $, $$, esc, toast } = G;
  const S = STORE.S, I = ART.I;
  let pages = [], at = 0, tok = 0, reading = false, story = null, week = null;

  // a week's word in the story: the word itself, or its plural (country -> countries)
  function weekWord(token) {
    const t = token.toLowerCase().replace(/[^a-z]/g, '');
    return week.words.find(w => t === w.plain || t === w.plain + 's' || t === w.plain + 'es' || t === w.plain.replace(/y$/, 'ies'));
  }
  function lineHTML(it) {
    return `<p class="ln" data-line="${it.line}">${it.text.split(' ').map(tk => {
      const ww = weekWord(tk);
      return `<span class="w${ww ? ' ww' : ''}"${ww ? ` data-ww="${esc(ww.plain)}"` : ''}>${esc(tk)}</span>`;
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
    G.show('story', `<div class="rd">
  <div class="rdtop"><button class="btn sq" id="rdHome" aria-label="Home">${I.back}</button><span class="title">${esc(story.title)}</span>
    <span class="rdbtns"><button class="btn yel" id="rdRead">${I.speaker} Read it to me</button><button class="btn" id="rdStop" hidden>Stop</button></span></div>
  <div class="rdturn" id="rdTurn" hidden><span>Easier to read? Turn the iPad round.</span><button class="btn small" id="rdTurnX">OK</button></div>
  <div class="rdpage" id="rdPage"></div>
  <div class="rdnav"><button class="btn big" id="rdPrev">${I.back} Back</button><span class="rdpn" id="rdPn"></span><button class="btn hot big" id="rdNext">Next</button></div>
  <div class="rdpop" id="rdPop" hidden></div>
</div>`);
    tok = G.tok;
    $('#rdHome').onclick = () => { AUDIO.stop(); AUDIO.play('tap'); G.home(); };
    $('#rdRead').onclick = () => readFrom(firstLine());
    $('#rdStop').onclick = stopReading;
    $('#rdPrev').onclick = () => { stopReading(); AUDIO.play('tap'); go(at - 1); };
    $('#rdNext').onclick = () => { stopReading(); AUDIO.play('tap'); if (at >= pages.length - 1) finish(); else go(at + 1); };
    let turnSeen = false;
    try { turnSeen = !!sessionStorage.getItem('gullyTurnSeen'); } catch (e) { /* none */ }
    const turn = () => { $('#rdTurn').hidden = turnSeen || innerHeight >= innerWidth; };
    $('#rdTurnX').onclick = () => { turnSeen = true; try { sessionStorage.setItem('gullyTurnSeen', '1'); } catch (e) { /* none */ } turn(); paginate(); go(at); };
    turn();
    $('#rdPage').addEventListener('pointerdown', e => {
      const w = e.target.closest('.w');
      $('#rdPop').hidden = true;
      if (!w) return;
      stopReading();
      w.classList.add('tap'); setTimeout(() => w.classList.remove('tap'), 600);
      const ww = w.dataset.ww && week.words.find(x => x.plain === w.dataset.ww);
      if (ww) { showPop(ww, w); AUDIO.word(ww.plain); }
      else AUDIO.word(W2(w.textContent));
    });
    paginate();
    go(0);
    // re-lay the pages when the iPad turns (the same line stays on screen)
    onResize = () => { if (G.screen !== 'story' || G.tok !== tok) return removeEventListener('resize', onResize); const line = firstLine(); turn(); paginate(); go(Math.max(0, pages.findIndex(p => p.lines.some(l => l.line === line)))); };
    addEventListener('resize', onResize);
  }
  let onResize = null;
  const W2 = t => window.GCH_W.storyWord(t);

  /* ---------- pages that fit the screen ---------- */
  function pageHTML(p) {
    return `${p.pic !== null ? `<figure class="rdpic">${story.pics[p.pic]}</figure>` : ''}<div class="rdtext">${p.head ? `<h2 class="rdh">Chapter ${p.chap + 1}: ${esc(p.head)}</h2>` : ''}${p.lines.map(lineHTML).join('')}</div>`;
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
    $('#rdNext').textContent = at === pages.length - 1 ? 'The end' : 'Next';
    $('#rdNext').classList.toggle('done', at === pages.length - 1);
  }
  const firstLine = () => { const p = pages[at]; return p && p.lines.length ? p.lines[0].line : 0; };
  function hl(line) { $$('#rdPage .ln').forEach(l => l.classList.toggle('hl', +l.dataset.line === line)); }

  /* ---------- Read it to me ---------- */
  async function readFrom(line) {
    stopReading();
    reading = true;
    const mine = ++readGen;
    $('#rdRead').hidden = true; $('#rdStop').hidden = false;
    for (let pi = at; pi < pages.length; pi++) {
      if (pi !== at) { go(pi); await AUDIO.wait(500); }
      for (const l of pages[pi].lines) {
        if (pi === at && l.line < line) continue;
        if (!reading || mine !== readGen || G.tok !== tok) return;
        hl(l.line);
        await AUDIO.line(`st-${week.id}-${l.line}`, l.text);
        if (!reading || mine !== readGen) return;
        await AUDIO.wait(350);
      }
    }
    stopReading();
  }
  let readGen = 0;
  function stopReading() {
    reading = false; readGen++;
    AUDIO.stop();
    if ($('#rdRead')) { $('#rdRead').hidden = false; $('#rdStop').hidden = true; }
    hl(-1);
  }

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

  window.STORY = { open, get pages() { return pages; } };
})();
