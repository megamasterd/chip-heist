/* Gully's Chip Heist: the progress page, for Rory (brief 21; Rory picked A on all five, 3 Dec 2026, 12:45).
   The first tab of the grown-ups' corner (21-1). As the mock, mocks/progress.html on main (21-2):
   - four tiles: got, stuck, wobbling, and the days he played with roughly how long (21-3: from his answer times);
   - the week's words in three groups, Stuck, Wobbling and Not yet, each in its chunks with the tricky bit boxed;
   - below: this week's days, every week (a tap shows that week above), Keeps tripping him with Bring it back more
     (moved here from All weeks, brief 9), his chips, and the backup (moved here from This week, brief 8).
   - "Print or save for school" (21-4): one page in paper colours, with no name and no school on it. On the iPad it's drawn
     as an A4 picture and handed to the share sheet (Print, Save to Files), as the backup hands over its file: printing
     straight from a Home Screen web app isn't reliable on iOS. On a laptop, the print dialog (which also saves a PDF).
   Everything is worked out from what's saved, each time the tab opens. It writes nothing, and nothing is sent anywhere. */
(function () {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const I = ART.I;
  const RUNG = n => (n <= 1 ? 'Meet it' : WEEK.RUNGS[Math.min(n, WEEK.TOP)]);
  let shown = null; // the week in the tiles and the groups: this week, or a week tapped in Every week

  /* ---------- dates and amounts ---------- */
  const dateOf = ymd => new Date(+ymd.slice(0, 4), +ymd.slice(5, 7) - 1, +ymd.slice(8, 10));
  const day = ymd => dateOf(ymd).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); // Thu 3 Dec
  const dayYear = ymd => `${day(ymd)} ${ymd.slice(0, 4)}`;                                                           // Thu 3 Dec 2026
  const n = x => Number(x || 0).toLocaleString('en-GB');
  // roughly how long: "about 50 min", to the nearest 5; under 5, "a few minutes"; nothing logged, nothing said
  const about = (m, long = false) => (!m ? '' : m < 5 ? 'a few minutes' : `about ${Math.round(m / 5) * 5} ${long ? 'minutes' : 'min'}`);
  const daysN = d => `${d} day${d === 1 ? '' : 's'}`;
  const sum = o => Object.values(o).reduce((a, b) => a + b, 0);

  /* ---------- what's saved, read once per drawing ---------- */
  // a week's seven days from its start day: its school week (brief 16), or the week of its first day
  function rangeOf(s) {
    const m = s.weekOf ? WEEK.opensOn(s.weekOf) : s.start ? WEEK.weekStartOf(s.start) : '';
    return m ? [m, WEEK.addDays(m, 6)] : null;
  }
  function weekPlay(s) {
    const r = rangeOf(s);
    if (!r) return { days: 0, minutes: 0, now: false };
    const p = WEEK.played(r[0], r[1]), t = WEEK.today();
    return { days: p.days.length, minutes: sum(p.minutes), now: t >= r[0] && t <= r[1] };
  }
  // each of a week's words: got, wobbling (got, then slipped), or not yet at its rung
  function wordsOf(id) {
    return WEEK.weeks[id].words.map(w => {
      const st = WEEK.state(w.plain, id), got = WEEK.isGot(st), b = WEEK.backOf(st);
      return { w, st, got, wob: got && !!(b && b.wob), rung: st.rung };
    });
  }
  const groupsOf = ws => ({ stuck: ws.filter(o => o.got && !o.wob), wob: ws.filter(o => o.wob), yet: ws.filter(o => !o.got) });
  // his last first goes at a word (right first go or not), from the log, oldest first
  function goesOf(id) {
    const g = {};
    for (const e of STORE.readLog()) if (e && e[6] === id) (g[e[2]] = g[e[2]] || []).push(e[3] ? 1 : 0);
    return g;
  }

  /* ---------- the page ---------- */
  const tile = (big, small, label, cls = '') => `<span class="ptile${cls}"><b>${big}${small ? ` <small>${small}</small>` : ''}</b> <span>${label}</span></span>`;
  const row = (o, mark) => `<span class="pw">${mark || ''}${PAST.wordHTML(o.w)}${mark ? '' : `<span class="rung">${esc(RUNG(o.rung))}</span>`}</span>`;
  const goes = g => g.length ? g.map(v => `<span class="pgo ${v ? 'ok' : 'no'}" role="img" aria-label="${v ? 'Right first go' : 'Missed'}">${v ? I.tick : I.again}</span>`).join('') : '<span class="soft">None yet</span>';

  function panel(gp, redraw) {
    const L = WEEK.weekList();
    if (!L.length) { gp.innerHTML = '<h2>Progress</h2><p>No week loaded.</p>'; return; }
    const latest = L.find(s => s.latest) || L[L.length - 1];
    const s = L.find(x => x.id === shown) || latest;
    shown = s.id;
    const ws = wordsOf(s.id), G3 = groupsOf(ws), play = weekPlay(s);
    const thisOne = s === latest;
    // this week's days, from its start day (Tuesday to Monday since Rory's 4 Dec note)
    const mon = WEEK.weekStartOf(WEEK.today()), wkDays = Array.from({ length: 7 }, (_, i) => WEEK.addDays(mon, i));
    const now = WEEK.played(wkDays[0], wkDays[6]), top = Math.max(10, ...Object.values(now.minutes));
    // every week together
    const every = L.map(x => groupsOf(wordsOf(x.id))).reduce((a, g) => ({ stuck: a.stuck + g.stuck.length, wob: a.wob + g.wob.length, yet: a.yet + g.yet.length }), { stuck: 0, wob: 0, yet: 0 });
    const T = WEEK.trippers();
    const r = STORE.rank();
    gp.innerHTML = `<div class="prog">
  ${thisOne ? '' : `<div class="pwhich"><span>Showing <b>${esc(s.title)}</b></span><button class="btn" id="pgNow">Back to this week</button></div>`}
  <div class="ptiles">
    ${tile(s.got, `of ${s.total}`, thisOne ? 'got this week' : `got in ${esc(s.title)}`)}
    ${tile(G3.stuck.length, '', 'stuck', ' ok')}
    ${tile(G3.wob.length, '', 'wobbling', ' wb')}
    ${tile(play.days, play.days === 1 ? 'day' : 'days', `played ${play.now ? 'this' : 'that'} week${play.minutes ? ', ' + about(play.minutes) : ''}`)}
  </div>
  <div class="pgroups">
    <section class="pgrp ok"><h3>Stuck</h3><p class="gs">Got: spelled whole on two days, and holding</p>${G3.stuck.map(o => row(o, I.tick)).join('') || '<p class="none">None yet</p>'}</section>
    <section class="pgrp wb"><h3>Wobbling</h3><p class="gs">Got, then slipped. Back the next day he plays</p>${G3.wob.map(o => row(o, I.again)).join('') || '<p class="none">None</p>'}</section>
    <section class="pgrp no"><h3>Not yet</h3><p class="gs">Where it's up to</p><div class="pyet">${G3.yet.map(o => row(o)).join('') || '<p class="none">Every word got</p>'}</div></section>
  </div>
  <section class="ppanel pdays"><h3>This week's days</h3><div class="dbar">${wkDays.map(d => {
    const m = now.minutes[d] || 0, on = now.days.includes(d);
    return `<span class="dc${on ? ' on' : ''}${d === WEEK.today() ? ' today' : ''}"><i style="height:${on ? 14 + Math.round(66 * m / top) : 6}px"></i><b>${esc(day(d).slice(0, 3))}</b><span>${on ? (m ? `${m} min` : 'played') : ''}</span></span>`;
  }).join('')}</div><p class="note">Worked out from the times of his answers, so roughly.</p></section>
  <section class="ppanel pweeks"><h3>Every week</h3>
  <table><thead><tr><th>Week</th><th>Got</th><th>Boss</th><th>Days</th><th>Time</th></tr></thead><tbody>
  ${L.map(x => { const p = weekPlay(x); return `<tr data-w="${esc(x.id)}"${x.id === s.id ? ' class="on"' : ''}><td><button class="pwk" data-w="${esc(x.id)}">${esc(x.title)}</button>${x.latest ? ' <span class="soft">this week</span>' : ''}</td><td><span class="pbar" aria-hidden="true"><i style="width:${Math.round(x.got / Math.max(1, x.total) * 100)}%"></i></span>${x.got} of ${x.total}</td><td>${x.boss ? `Beaten ${esc(day(x.boss))}` : `<span class="soft">Opens at ${x.need} loaded</span>`}</td><td>${p.days}</td><td>${esc(about(p.minutes)) || '<span class="soft">None</span>'}</td></tr>`; }).join('')}
  </tbody></table>
  <p class="note">${L.length > 1 ? 'Tap a week to see it at the top. ' : ''}Every week together: ${every.stuck} stuck, ${every.wob} wobbling, ${every.yet} not yet.</p></section>
  <section class="ppanel ptrip"><h3>Keeps tripping him</h3>
  ${T.length ? `<table class="trip"><thead><tr><th>Word</th><th>Week</th><th>Last 5 goes</th><th>Now</th><th>Bring it back more</th></tr></thead><tbody>
  ${T.map((o, i) => `<tr><td>${PAST.wordHTML(o.w)}</td><td>${esc(o.title)}</td><td class="goes">${goes(o.goes)}</td><td class="${o.wob ? 'wobt' : 'soft'}">${o.wob ? 'Wobbly' : o.got ? 'Got' : 'Not got yet'}</td><td><button class="psw" role="switch" aria-checked="${o.pin}" data-i="${i}" aria-label="Bring ${esc(o.w.plain)} back more"><i></i></button></td></tr>`).join('')}
  </tbody></table>` : '<p>Nothing keeps tripping him right now.</p>'}
  <p class="note">A got word comes back after 1 week, then 2, 4 and 8, while he keeps spelling it right. A miss makes it wobble: it comes back the next day he plays, until he spells it right first go on another day. Got stays got. Bring it back more puts a word in his rounds every 2 days.</p></section>
  <section class="ppanel pchips"><h3>Chips</h3><p class="pcl">${I.chip}<span><b>${n(STORE.S.chips)}</b> now, <b>${n(STORE.S.earned)}</b> earned in all. Rank: <b>${esc(r.name)}</b>.</span></p></section>
  ${window.KEEP ? KEEP.panelHTML() : ''}
  <p class="note">The rungs: Meet it (in the story), Build it (chunks), Fix it (type the tricky bit), Spell it whole (type the word). Two right-first-go answers on a rung move a word up; a miss moves it down one. A word is got when he spells it whole right on two different days. Nothing here leaves the iPad.</p>
</div>`;
    const pick = id => { if (!id || id === shown) return; shown = id; AUDIO.play('tap'); redraw(); gp.scrollTop = 0; };
    gp.querySelectorAll('.pweeks tr[data-w]').forEach(tr => tr.onclick = () => pick(tr.dataset.w));
    const back = gp.querySelector('#pgNow'); if (back) back.onclick = () => pick(latest.id);
    gp.querySelectorAll('.psw').forEach(b => b.onclick = () => { const o = T[+b.dataset.i]; WEEK.pin(o.w.plain, o.week, !o.pin); AUDIO.play('tap'); const y = gp.scrollTop; redraw(); gp.scrollTop = y; });
    if (window.KEEP) KEEP.wirePanel(redraw);
    fontsReady(); // the school page's picture is drawn in Lexend: have every weight ready before the button is pressed
  }

  /* ---------- for his teacher (21-4) ---------- */
  // what goes on the page: the same for the picture and for the print dialog
  function school(id = shown) {
    const L = WEEK.weekList(), s = L.find(x => x.id === id) || L.find(x => x.latest) || L[L.length - 1];
    const play = weekPlay(s), G = goesOf(s.id);
    const rows = wordsOf(s.id).map(o => {
      const whole = o.st.days.slice().sort().map(day);
      return {
        w: o.w,
        now: o.wob ? 'Got, wobbling' : o.got ? 'Got' : `Not yet: ${RUNG(o.rung)}`,
        whole, // the days he spelled it whole: the first two (when it was got), and how many since
        wholeText: whole.length > 2 ? `${whole.slice(0, 2).join(', ')} and ${whole.length - 2} more` : whole.join(', '),
        goes: (G[o.w.plain] || []).slice(-3),
      };
    });
    const time = about(play.minutes, true);
    return {
      date: dayYear(WEEK.today()),
      line: `${s.title}${s.latest ? ' (this week)' : ''}: ${s.got} of ${s.total} got.`,
      played: play.days ? `Played on ${daysN(play.days)}${time ? `, ${time}` : ''}.` : 'Not played that week.',
      rows,
      others: L.filter(x => x.id !== s.id).map(x => `${x.title}: ${x.got} of ${x.total} got`),
      foot: `Got: spelled whole, right, on two different days. Made on ${window.GCH_DESK ? 'this computer' : 'the iPad'}; nothing was sent anywhere.`,
    };
  }
  // Lexend at the weights the picture uses (the game's own font files)
  const FONTS = ['400 24px Lexend', '600 24px Lexend', '700 24px Lexend'];
  let fontsP = null;
  const fontsReady = () => (fontsP = fontsP || (document.fonts && document.fonts.load ? Promise.all(FONTS.map(f => document.fonts.load(f))).catch(() => null) : Promise.resolve()));

  // the picture: A4 shaped, 1240 x 1754 (about 150 dots to the inch), paper colours, Lexend, spaced as the game spaces words.
  // One page holds 14 words and 8 other weeks; more go on to another page, never in a smaller font.
  const W = 1240, H = 1754, M = 90;
  const INK = '#1d1526', GOLD = '#8f5a00', SOFT = '#4a4058', RULE = '#d3c6aa', BOX = '#b0306e', PAPER = '#efe6d2', OK = '#1f7a45', NO = '#a02a1a';
  const TH = 334, TOP = 350, RH = 72, PER_PAGE = 14, O_STEP = 36, O_MAX = 1572, FOOT = H - M - 46;
  const othersFit = first => 2 * Math.max(0, Math.floor((O_MAX - first) / O_STEP) + 1); // two columns of other weeks
  function plan(m) {
    const pages = [];
    for (let i = 0; i < Math.max(1, m.rows.length); i += PER_PAGE) pages.push({ rows: m.rows.slice(i, i + PER_PAGE), others: [] });
    const rest = m.others.slice(), last = pages[pages.length - 1];
    last.others = rest.splice(0, othersFit(TOP + last.rows.length * RH + 56 + 38));
    while (rest.length) pages.push({ rows: [], others: rest.splice(0, othersFit(TH + 38)) });
    return pages;
  }
  function drawPage(m, pg, p, pages) {
    const rows = pg.rows;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d');
    const font = (wt, px) => { x.font = `${wt} ${px}px Lexend`; if ('letterSpacing' in x) x.letterSpacing = `${(px * 0.05).toFixed(1)}px`; if ('wordSpacing' in x) x.wordSpacing = `${(px * 0.16).toFixed(1)}px`; };
    const text = (t, X, Y, wt, px, col = INK) => { font(wt, px); x.fillStyle = col; x.fillText(t, X, Y); return x.measureText(t).width; };
    // words wrapped to a width; returns the y under the last line
    const wrap = (t, X, Y, w, wt, px, col = INK, lh = px * 1.35) => {
      font(wt, px); const out = []; let ln = '';
      for (const word of String(t).split(' ')) { const tryLn = ln ? ln + ' ' + word : word; if (ln && x.measureText(tryLn).width > w) { out.push(ln); ln = word; } else ln = tryLn; }
      if (ln) out.push(ln);
      out.forEach((l, i) => text(l, X, Y + i * lh, wt, px, col));
      return Y + (out.length - 1) * lh;
    };
    // a table cell: one line sits on the word's line; two lines share the row
    const cell = (t, X, top, w, wt, px) => {
      font(wt, px);
      const one = x.measureText(t).width <= w;
      wrap(t, X, one ? top + 46 : top + 32, w, wt, px, INK, 28);
    };
    x.fillStyle = PAPER; x.fillRect(0, 0, W, H);
    x.textBaseline = 'alphabetic';
    text('Spelling progress', M, M + 44, 700, 52);
    font(600, 24); const right = `Chip Heist, ${m.date}`; text(right, W - M - x.measureText(right).width, M + 44, 600, 24, SOFT);
    x.fillStyle = INK; x.fillRect(M, M + 70, W - 2 * M, 5);
    wrap(m.line + ' ' + m.played, M, 222, W - 2 * M, 600, 28, INK, 38); // two lines at most
    if (pages > 1) text(`Page ${p + 1} of ${pages}`, M, 290, 600, 22, SOFT);
    // the table
    const COL = [M, M + 380, M + 650, W - M - 120], HEAD = ['Word', 'Now', 'Spelled whole on', 'First goes'];
    let y = TOP;
    if (rows.length) { HEAD.forEach((h, i) => text(h, COL[i], TH, 600, 20, SOFT)); x.fillStyle = INK; x.fillRect(M, TOP - 3, W - 2 * M, 3); }
    for (const r of rows) {
      const base = y + 46;
      // the word in its chunks, a dot between them, the tricky letters boxed (as the game shows them)
      let cx = COL[0], i = 0;
      r.w.syl.forEach((syl, k) => {
        if (k) { cx += text('·', cx + 4, base, 400, 30, SOFT) + 12; }
        const runs = []; // the chunk in runs of tricky and not, so a tricky bit gets one box
        for (const ch of syl) { const tr = r.w.tricky.has(i++), last = runs[runs.length - 1]; if (last && last.tr === tr) last.t += ch; else runs.push({ t: ch, tr }); }
        for (const run of runs) {
          // every other chunk in gold, as on paper in the game; a tricky bit boxed with room either side
          if (!run.tr) { cx += text(run.t, cx, base, 600, 30, k % 2 ? GOLD : INK); continue; }
          const wd = text(run.t, cx + 7, base, 600, 30, k % 2 ? GOLD : INK);
          x.strokeStyle = BOX; x.lineWidth = 3; x.strokeRect(cx + 3, base - 31, wd + 8, 42);
          cx += wd + 16;
        }
      });
      cell(r.now, COL[1], y, COL[2] - COL[1] - 20, 600, 21);
      if (r.wholeText) cell(r.wholeText, COL[2], y, COL[3] - COL[2] - 20, 400, 20);
      // his last 3 first goes: a tick or a cross, drawn
      r.goes.forEach((v, j) => {
        const gx = COL[3] + j * 38, gy = y + 36;
        x.lineWidth = 5; x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = v ? OK : NO; x.beginPath();
        if (v) { x.moveTo(gx, gy); x.lineTo(gx + 9, gy + 10); x.lineTo(gx + 26, gy - 10); } else { x.moveTo(gx + 2, gy - 9); x.lineTo(gx + 22, gy + 11); x.moveTo(gx + 22, gy - 9); x.lineTo(gx + 2, gy + 11); }
        x.stroke();
      });
      if (!r.goes.length) text('None yet', COL[3], y + 46, 400, 20, SOFT);
      y += RH; x.fillStyle = RULE; x.fillRect(M, y - 2, W - 2 * M, 2);
    }
    // the other weeks, in two columns; then the foot, on the last page
    if (pg.others.length) {
      const top = rows.length ? y + 56 : TH;
      text('Other weeks', M, top, 700, 24);
      const per = Math.ceil(pg.others.length / 2);
      pg.others.forEach((o, i) => text(o, i < per ? M : W / 2 + 10, top + 38 + (i % per) * O_STEP, 400, 22));
    }
    if (p === pages - 1) wrap(m.foot, M, FOOT, W - 2 * M, 400, 22, SOFT, 30);
    return c;
  }
  // a canvas as a PNG file, made straight away (no waiting), so the share sheet is opened inside his tap
  function pngFile(c, name) {
    const b64 = c.toDataURL('image/png').split(',')[1], bin = atob(b64), u = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return new File([u], name, { type: 'image/png' });
  }
  const MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  function pictures(m = school()) {
    const t = dateOf(WEEK.today()), pages = plan(m);
    const base = `spelling-progress-${t.getDate()}-${MON[t.getMonth()]}`;
    return pages.map((pg, p) => pngFile(drawPage(m, pg, p, pages.length), `${base}${pages.length > 1 ? `-${p + 1}` : ''}.png`));
  }
  // on the iPad: the share sheet (Print, Save to Files, AirDrop, Mail), or a download where there's none. A dismissed
  // share sheet does nothing and says nothing, as the backup.
  async function share() {
    const files = pictures();
    if (navigator.canShare && navigator.share) {
      let can = false;
      try { can = navigator.canShare({ files }); } catch (e) { can = false; }
      if (can) {
        try { await navigator.share({ files }); return { done: true, how: 'share', files: files.map(f => f.name) }; }
        catch (e) { if (e && e.name === 'AbortError') return { done: false, how: 'cancelled' }; /* anything else: download it */ }
      }
    }
    for (const f of files) {
      const url = URL.createObjectURL(f), a = document.createElement('a');
      a.href = url; a.download = f.name; a.style.display = 'none';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    }
    return { done: true, how: 'download', files: files.map(f => f.name) };
  }
  // on a laptop: the same page as HTML, shown only to the printer (css/progress.css, @media print), then the print dialog
  const mark = v => `<span class="sgo ${v ? 'ok' : 'no'}" role="img" aria-label="${v ? 'Right first go' : 'Missed'}">${v ? '<svg viewBox="0 0 30 24" aria-hidden="true"><path d="M3 12l8 8L27 4" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4L20 20M20 4L4 20" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/></svg>'}</span>`;
  // (the printer turns the page itself, and repeats the table's heading on the next page)
  function printHTML(m = school()) {
    return `<section class="spage">
  <div class="shead"><b>Spelling progress</b><span>Chip Heist, ${esc(m.date)}</span></div>
  <p class="sline">${esc(m.line)} ${esc(m.played)}</p>
  <table><thead><tr><th>Word</th><th>Now</th><th>Spelled whole on</th><th>First goes</th></tr></thead><tbody>
  ${m.rows.map(r => `<tr><td>${PAST.wordHTML(r.w)}</td><td>${esc(r.now)}</td><td>${esc(r.wholeText)}</td><td>${r.goes.map(mark).join('') || 'None yet'}</td></tr>`).join('')}
  </tbody></table>
  ${m.others.length ? `<h3>Other weeks</h3>${m.others.map(o => `<p>${esc(o)}</p>`).join('')}` : ''}<p class="sfoot">${esc(m.foot)}</p>
</section>`;
  }
  function print() {
    let box = document.getElementById('schoolPrint');
    if (!box) { box = document.createElement('div'); box.id = 'schoolPrint'; box.className = 'on-paper'; document.body.appendChild(box); }
    box.innerHTML = printHTML();
    const done = () => { box.remove(); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    window.print();
  }
  // the button: on a laptop the print dialog; on the iPad (and anything else) the picture
  async function forSchool() {
    if (window.GCH_DESK) { print(); return { done: true, how: 'print' }; }
    // the fonts were asked for when the tab opened, so this is already done and the share sheet opens inside his tap
    if (document.fonts && !FONTS.every(f => document.fonts.check(f))) await fontsReady();
    return share();
  }

  window.PROGRESS = { panel, school, pictures, share, print, printHTML, forSchool, reset: () => { shown = null; }, get shown() { return shown; } };
})();
