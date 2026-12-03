/* Gully's Chip Heist: the week's story (rung 1, Meet it). Brief 4.
   The story comes from weeks/<id>/story.js: chapters of lines (paragraphs) and pictures. It is laid out in pages that
   fit the screen, landscape or portrait (a picture beside the text, or above it), with no scrolling.
   - He reads it himself (Rory, 3 Dec 2026, on 10-1: "Only when he asks"; "gully only ever reads one paragraph at most
     when selected or asked"). Every paragraph has Gully's face beside it: "Struggling? I'll do this bit." A tap and
     voice E reads that ONE paragraph, with a yellow bar on it while he reads, then stops. Tap him again (or any word,
     or turn the page) and he stops. There's no read-aloud of the whole story. Next and Back (Enter and the arrows on a
     keyboard) turn the pages. Discreet (Rory, 3 Dec): the face is small and grey at rest and lights up only while
     Gully reads; the hint under the page number is small, soft, and shown on his first visit only.
   - Tap any word to hear it. The week's words are in colour; tapping one also shows its chunks, its tricky bit and
     what it means.
   - The jar (brief 10, Rory: "Yes, into the jar"): a tap on one of the week's words also catches it. It flies into the
     jar in the top bar and is met on the word ladder (WEEK.catchWord). After Gully reads a paragraph, its words not yet
     caught glow, with a hint under the page number. A full jar (every week's word in the story) is cheered, once a
     week, but pays no chips: tapping a glowing word isn't reading it (brief 23-1). On each page, Next glows once that page's yellow words are all in the jar (a nudge, not a lock).
   - A question at the end of each chapter (Rory, 3 Dec: "yes questions", and no timer): pick the answer, then tap the
     line that proves it, Villain Files' way. Next opens into the next chapter once it's done. See "the chapter
     questions" below.
   - In landscape a small note says it may be easier with the iPad turned round (a tall page of text).
   - Finishing it meets every word (they move on to Build it) and opens the week's play. It pays no chips on its own
     (brief 23-1): the chapter answers are the story's chips. */
(function () {
  const { $, $$, esc, toast } = G;
  const S = STORE.S, I = ART.I;
  let pages = [], at = 0, tok = 0, reading = false, story = null, week = null;
  let quiz = {}, looking = -1, textOf = {}; // each chapter's question as it goes; the chapter he's looking back in; line texts
  let helping = -1, face = '', hintOn = false; // the paragraph Gully is reading because he asked (-1: none); Gully's face, drawn once; the first-visit hint
  const HELP = "Struggling? I'll do this bit.", HINT = "Struggling? Tap me beside a bit, and I'll do it.";
  let got = new Set(), inStory = []; // the jar: the week's words caught, and the week's words the story has in it

  // a week's word in the story: the word itself, or its plural (country -> countries)
  function weekWord(token) {
    const t = token.toLowerCase().replace(/[^a-z]/g, '');
    return week.words.find(w => t === w.plain || t === w.plain + 's' || t === w.plain + 'es' || t === w.plain.replace(/y$/, 'ies'));
  }
  function lineHTML(it) {
    return `<p class="ln" data-line="${it.line}"><span class="lt">${it.text.split(' ').map(tk => {
      const ww = weekWord(tk);
      return `<span class="w${ww ? ' ww' + (got.has(ww.plain) ? ' got' : '') : ''}"${ww ? ` data-ww="${esc(ww.plain)}"` : ''}>${esc(tk)}</span>`;
    }).join(' ')}</span><button class="help" type="button" data-help="${it.line}" aria-label="${esc(HELP)}" title="${esc(HELP)}">${face}</button></p>`;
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
    face = ART.gully(46, '172 16 180 116'); // his head, shades and beak
    helping = -1;
    quiz = {}; looking = -1; textOf = {};
    story.chapters.forEach(ch => ch.items.forEach(it => { if (it.text !== undefined) textOf[it.line] = it.text; }));
    // the hint is for his first visit only (Rory: keep the help discreet); kept on this iPad, like the rest
    try { hintOn = !localStorage.getItem('gullyHelpHint'); if (hintOn) localStorage.setItem('gullyHelpHint', '1'); } catch (e) { hintOn = false; }
    G.show('story', `<div class="rd">
  <div class="rdtop">${G.backBtn()}<span class="title">${esc(story.title)}</span>
    <span class="rdbtns"><span class="rdjar" id="rdJar" role="status"><span class="jarpic" id="rdJarPic"></span><span class="jartxt"><b id="rdJarN"></b><small>words caught</small></span></span></span></div>
  <div class="rdturn" id="rdTurn" hidden><span>Easier to read? Turn the iPad round.</span><button class="btn small" id="rdTurnX">OK</button></div>
  <div class="rdpage" id="rdPage"></div>
  <div class="rdnav"><button class="btn big" id="rdPrev">${I.prev} Back</button><span class="rdmid"><span class="rdpn" id="rdPn"></span><span class="rdtips"><span class="rdtip soft" id="rdHint"><span class="tipface" aria-hidden="true">${face}</span><span>${esc(HINT)}</span></span><span class="rdtip" id="rdTip">Tap the glowing words to catch them.</span><span class="rdtip soft" id="rdLook">${esc(QL('look'))}</span></span></span><button class="btn hot big" id="rdNext">Next</button></div>
  <div class="rdpop" id="rdPop" hidden></div>
</div>`);
    tok = G.tok;
    NAV.here('story', null, () => G.home()); // a step from the home: the arrow, a swipe or Escape (brief 20)
    $('#rdPrev').onclick = () => { hush(); AUDIO.play('tap'); go(at - 1); };
    $('#rdNext').onclick = () => {
      hush(); AUDIO.play('tap');
      if (looking >= 0) return go(quizPage(looking)); // he looked again: back to the question
      const p = pages[at];
      if (p && p.quiz && !(quiz[p.chap] && quiz[p.chap].step === 'done')) return; // the question first
      if (at >= pages.length - 1) finish(); else go(at + 1);
    };
    // Gully's face beside a paragraph: he reads that one bit (a tap while he's reading it stops him); and the
    // question's answers, lines and Hear it
    $('#rdPage').addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (e.detail > 0) b.blur(); // tapped, not keyed: Enter stays Next
      if (b.classList.contains('help')) help(+b.dataset.help);
      else if (b.classList.contains('rq-opt')) answer(+b.dataset.j);
      else if (b.classList.contains('rq-line')) prove(+b.dataset.n);
      else if (b.id === 'rqHear') hearQ();
    });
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
      hush(); // a tapped word is said (and stops Gully, if he was reading a bit)
      w.classList.add('tap'); setTimeout(() => w.classList.remove('tap'), 600);
      const ww = w.dataset.ww && week.words.find(x => x.plain === w.dataset.ww);
      if (ww) { showPop(ww, w); AUDIO.word(ww.plain); catchIt(ww, w); }
      else AUDIO.word(W2(w.textContent));
    }
    jar();
    paginate();
    go(startPage());
    // re-lay the pages when the iPad turns (the same line stays on screen)
    onResize = () => { if (G.screen !== 'story' || G.tok !== tok) return removeEventListener('resize', onResize); const h = helping, qz = pages[at] && pages[at].quiz ? pages[at].chap : -1, line = h >= 0 ? h : firstLine(); turn(); paginate(); go(qz >= 0 ? quizPage(qz) : Math.max(0, pages.findIndex(p => p.lines.some(l => l.line === line)))); if (h >= 0) { helping = h; hl(h); mark(); } };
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

  /* ---------- where it opens (brief 20, Rory's 20-5: "Open at the chapter he was on") ----------
     Not read yet: the first page of the chapter after the last one he's finished. A chapter is finished when its
     question is (right or shown), and every finished question is already in his log (gullyLog: story, "<week> chapter
     N"), so this saves nothing new. A chapter without a question counts with the next one that has one. All of them
     finished, but he left before the last Next: the last page, so one Next finishes it. Read already: page 1. The
     questions before it open as done, so a look back never shuts Next. */
  function startPage() {
    if (WEEK.storyDone()) return 0;
    const pre = `${week.id} chapter `;
    const done = new Set(STORE.readLog().filter(r => r[1] === 'story' && typeof r[2] === 'string' && r[2].startsWith(pre)).map(r => +r[2].slice(pre.length) - 1));
    let last = -1;
    story.chapters.forEach((ch, c) => { if (ch.question && done.has(c)) last = c; });
    if (last < 0) return 0;
    let right = {};
    try { right = ((JSON.parse(localStorage.getItem('gullyLadder') || '{}')[week.id]) || {}).quiz || {}; } catch (e) { /* none */ }
    story.chapters.forEach((ch, c) => { if (ch.question && c <= last) Object.assign(qState(c), { step: 'done', right: !!right[c], shown: !right[c] }); });
    const next = pages.findIndex(p => p.chap > last);
    return next >= 0 ? next : pages.length - 1;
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
      if (ch.question) pages.push({ chap: ci, quiz: true, head: '', pic: null, lines: [] }); // its question, after it
    });
    box.style.visibility = '';
  }
  function go(i) {
    at = Math.max(0, Math.min(pages.length - 1, i));
    const p = pages[at], box = $('#rdPage');
    box.className = 'rdpage' + (p.pic !== null ? ' withpic' : '');
    box.innerHTML = p.quiz ? quizHTML(p.chap) : pageHTML(p);
    $('#rdPop').hidden = true;
    $('#rdPn').textContent = p.quiz ? `Chapter ${p.chap + 1} question` : `Page ${pageNo(at)} of ${pageNo(pages.length - 1)}`;
    $('#rdPrev').disabled = at === 0;
    if (looking >= 0 && (p.quiz || p.chap !== looking)) looking = -1; // back at the question, or gone elsewhere
    nextBtn();
    glow(-1);
  }
  // the story's own page numbers (question pages don't count)
  const pageNo = i => pages.slice(0, i + 1).filter(p => !p.quiz).length;
  // Next: shut on a question until it's done; "Back to the question" while he looks again; a nudge (it glows) once
  // the page's yellow words are all in the jar
  function nextBtn() {
    const b = $('#rdNext'), p = pages[at]; if (!b || !p) return;
    const last = at === pages.length - 1, q = p.quiz ? quiz[p.chap] : null;
    b.textContent = looking >= 0 ? 'Back to the question' : last ? 'The end' : p.quiz ? 'Next chapter' : 'Next';
    b.disabled = !!p.quiz && !(q && q.step === 'done');
    b.classList.toggle('done', last && !b.disabled);
    const ww = $$('#rdPage .ww');
    b.classList.toggle('ready', looking < 0 && (p.quiz ? !b.disabled : ww.length > 0 && ww.every(e => e.classList.contains('got'))));
  }
  const firstLine = () => { const p = pages[at]; return p && p.lines.length ? p.lines[0].line : 0; };
  function hl(line) { $$('#rdPage .ln').forEach(l => l.classList.toggle('hl', +l.dataset.line === line)); }

  /* ---------- Gully helps: one paragraph, only when he asks ---------- */
  // read that one paragraph with the bar on it, then stop (the bar goes; its week's words still to catch glow)
  async function help(line) {
    if (helping === line) return hush(); // a second tap on him while he reads stops him
    const p = (pages[at] || { lines: [] }).lines.find(l => l.line === line);
    if (!p) return;
    hush();
    const mine = readGen;
    helping = line; reading = true;
    glow(-1); hl(line); mark();
    await AUDIO.line(`st-${week.id}-${line}`, p.text);
    if (mine !== readGen || G.tok !== tok) return;
    helping = -1; reading = false;
    hl(-1); mark(); glow(line);
  }
  let readGen = 0;
  // stop the voice (a tapped word, a page turned, or a second tap on Gully): the bar goes with him
  function hush() {
    readGen++; reading = false; AUDIO.stop();
    if (helping >= 0) { helping = -1; hl(-1); mark(); }
  }
  // the face Gully is reading beside is lit, and says Stop
  function mark() {
    $$('#rdPage .help').forEach(b => {
      const on = +b.dataset.help === helping;
      b.classList.toggle('on', on);
      b.setAttribute('aria-label', on ? 'Stop' : HELP);
      b.title = on ? 'Stop' : HELP;
    });
  }
  /* ---------- the chapter questions (Rory, 3 Dec: "yes questions"; no timer) ----------
     At the end of each chapter, done the way Villain Files cracks a case: pick the answer from three, then tap the line
     in the story that proves it. A wrong answer takes him back to the page with the proof to look again (no penalty,
     no lives); two wrong answers, and the answer and its line are shown. A wrong line: try again; two, and the line is
     shown. A right answer pays five chips (the first time each week), and only then does Next open into the next
     chapter. The questions are the week's own (weeks/<id>/story.js, chapter.question: q, a [the right one first],
     proof, lines); what they say back is the week's quizLines, recorded as sq-<week>-l-<key>. */
  const QL = k => (story && story.quizLines && story.quizLines[k]) || '';
  const sayQ = k => AUDIO.line(`sq-${week.id}-l-${k}`, QL(k));
  const quizPage = c => pages.findIndex(p => p.quiz && p.chap === c);
  const pageOfLine = n => pages.findIndex(p => p.lines.some(l => l.line === n));
  function qState(c) {
    return quiz[c] || (quiz[c] = { step: 'answer', aTries: 0, pTries: 0, right: false, no: [], noLines: [], say: '', sayCls: '', order: G.shuf([0, 1, 2]) });
  }
  function quizHTML(c) {
    const q = story.chapters[c].question, s = qState(c), proofStep = s.step !== 'answer';
    const opt = j => {
      const cls = s.no.includes(j) ? ' no' : proofStep && j === 0 ? ' on' : '';
      return `<button class="rq-opt${cls}" data-j="${j}"${s.no.includes(j) || proofStep ? ' disabled' : ''}>${esc(q.a[j])}</button>`;
    };
    const line = n => {
      const cls = s.noLines.includes(n) ? ' no' : s.step === 'done' && n === q.proof ? (s.shown ? ' right shown' : ' right') : '';
      return `<button class="rq-line${cls}" data-n="${n}"${s.step !== 'proof' || s.noLines.includes(n) ? ' disabled' : ''}><span class="rq-pg">Page ${pageNo(pageOfLine(n))}</span><span class="rq-lt">${esc(textOf[n])}</span></button>`;
    };
    // once the answer is found (or shown), it sits by the question, and the four lines open under it
    return `<div class="rq" data-chap="${c}">
  <span class="rq-cap">End of chapter ${c + 1}</span>
  <p class="rq-q">${esc(q.q)}${proofStep ? ` <span class="rq-ans">${esc(q.a[0])}</span>` : ''}</p>
  <div class="rq-row"><button class="rq-hear" id="rqHear">${I.speaker}<span>Hear it</span></button><span class="rq-say ${s.sayCls}" id="rqSay">${esc(s.say)}</span></div>
  ${proofStep ? `<div class="rq-lines">${q.lines.map(line).join('')}</div>` : `<div class="rq-opts">${s.order.map(opt).join('')}</div>`}
</div>`;
  }
  const redraw = c => { if (pages[at] && pages[at].quiz && pages[at].chap === c) { $('#rdPage').innerHTML = quizHTML(c); nextBtn(); } };
  function tell(c, k, cls) { const s = qState(c); s.say = QL(k); s.sayCls = cls; redraw(c); sayQ(k); }
  // an answer: the right one opens the lines; a wrong one sends him back to look (twice: the answer is shown)
  function answer(j) {
    const c = pages[at].chap, s = qState(c);
    if (s.step !== 'answer' || s.no.includes(j)) return;
    hush();
    if (j === 0) { s.step = 'proof'; s.right = true; AUDIO.play('right'); return tell(c, 'prove', 'go'); }
    s.aTries++; s.no.push(j); AUDIO.play('wrong');
    if (s.aTries >= 2) { s.step = 'done'; s.shown = true; s.right = false; tell(c, 'answer', 'ok'); return settle(c); }
    s.say = QL('look'); s.sayCls = 'no';
    looking = c;
    const pg = pageOfLine(story.chapters[c].question.proof);
    sayQ('look');
    go(pg);
  }
  // a line: the proof ends it; a wrong one, try again (twice: the line is shown)
  function prove(n) {
    const c = pages[at].chap, s = qState(c), q = story.chapters[c].question;
    if (s.step !== 'proof' || s.noLines.includes(n)) return;
    hush();
    if (n === q.proof) { s.step = 'done'; AUDIO.play('right'); tell(c, 'proof', 'ok'); return settle(c); }
    s.pTries++; s.noLines.push(n); AUDIO.play('wrong');
    if (s.pTries >= 2) { s.step = 'done'; s.shown = true; tell(c, 'shown', 'ok'); return settle(c); }
    tell(c, 'nope', 'no');
  }
  // done: chips for a right answer (once a week), the answer in his log, and Next opens
  function settle(c) {
    const s = qState(c), first = s.right && s.aTries === 0 && s.pTries === 0;
    STORE.logAnswer('story', `${week.id} chapter ${c + 1}`, first, s.aTries + s.pTries + 1, 0, week.id);
    STORE.stamp();
    if (s.right && WEEK.payQuiz(c)) { G.addChips(5); AUDIO.chip(); setTimeout(() => toast('Five chips.'), 600); }
    redraw(c);
  }
  // Hear it: the question and its answers, or (finding the proof) what to do and the four lines
  function hearQ() {
    const c = pages[at].chap, s = qState(c), q = story.chapters[c].question;
    hush();
    const mine = readGen;
    const parts = s.step === 'answer' ? [() => AUDIO.line(`sq-${week.id}-${c}`, q.q), ...s.order.filter(j => !s.no.includes(j)).flatMap(j => [250, () => AUDIO.line(`sq-${week.id}-${c}-a${j}`, q.a[j])])]
      : [() => sayQ('prove'), ...q.lines.flatMap(n => [250, () => AUDIO.line(`st-${week.id}-${n}`, textOf[n])])];
    (async () => { for (const p of parts) { if (mine !== readGen || G.tok !== tok) return; if (typeof p === 'number') await AUDIO.wait(p); else await p(); } })();
  }

  // a keyboard: Enter or the right arrow is Next, the left arrow is Back (unless something else already took the key;
  // Enter on a button in the page, reached with Tab, presses that button: Gully's face, an answer, a line)
  addEventListener('keydown', e => {
    if (G.screen !== 'story' || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('#rdPage button')) return;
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
    tips(n > 0);
  }
  // under the page number: how to ask Gully (his first visit only), or (while words glow) how to catch them; both keep
  // their room
  function tips(catching) {
    const t = $('#rdTip'), h = $('#rdHint'), l = $('#rdLook'); if (!t || !h || !l) return;
    l.classList.toggle('on', looking >= 0); // a wrong answer sent him here to look again
    t.classList.toggle('on', catching && looking < 0); h.classList.toggle('on', !catching && looking < 0 && hintOn);
  }
  // a tap on a week's word catches it (once): it flies into the jar and is met on the ladder; a full jar is cheered
  function catchIt(w, el) {
    if (got.has(w.plain)) return;
    WEEK.catchWord(w.plain);
    got.add(w.plain);
    $$('#rdPage .ww').forEach(e => { if (e.dataset.ww === w.plain) { e.classList.remove('glow'); e.classList.add('got'); } });
    if (!$$('#rdPage .ww.glow').length) tips(false);
    nextBtn(); // every yellow word on the page caught: Next glows
    fly(el, () => jar(true));
    if (inStory.every(x => got.has(x.plain)) && WEEK.payJar()) { // (still marks the week's jar full; no chips: brief 23-1)
      setTimeout(() => { AUDIO.play('win'); toast(`All ${inStory.length} words caught.`); }, 1000);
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
    if (first) toast('Story read. Rampage is open.'); // no chips for finishing (brief 23-1)
    else toast('Read it again. Nice.');
    G.home();
  }

  window.STORY = { open, get pages() { return pages; }, get at() { return at; }, get helping() { return helping; }, get reading() { return reading; }, get caught() { return [...got]; }, get total() { return inStory.length; } };
})();
