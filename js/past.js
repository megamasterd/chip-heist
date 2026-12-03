/* Gully's Chip Heist: past weeks (brief 9; Rory took every pick on the question board, 3 Dec 2026).
   - Your weeks: Mix it up first, then every week as a card, opening on this week, with ◀ ▶ to go back and forward.
   - The home on a past week: its caption, This week › to come forward, and Gully's lines for an old week.
   - Settings, All weeks: Keeps tripping him (with Bring it back more) and Every week.
   The rules (the visit, comebacks, wobbles, the mix, the switch) are in week.js. It all stays on this iPad, in
   gullyLadder, so the backup file (brief 8) holds every week. Nothing here is sent anywhere. */
(function () {
  const OUT = '#0b0710';
  // our own icons, drawn for the brief 9 mocks (mocks/past.js): a calendar with a back arrow, and two crossing arrows
  const CAL = `<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="5" y="8" width="30" height="27" rx="3" fill="#efe6d2" stroke="${OUT}" stroke-width="3"/><path d="M5 16H35" stroke="${OUT}" stroke-width="3"/><path d="M13 4V11M27 4V11" stroke="${OUT}" stroke-width="3.5" stroke-linecap="round"/><path d="M24 22L18 27.5L24 33" fill="none" stroke="#e0392a" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const MIX = `<svg viewBox="0 0 40 40" aria-hidden="true"><g fill="none" stroke="${OUT}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12H11Q17 12 21 20T31 28H36M4 28H11Q17 28 21 20T31 12H36"/><path d="M31 7L36 12L31 17M31 23L36 28L31 33"/></g></svg>`;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pick = a => a[Math.random() * a.length | 0];

  // Gully on an old week (the older tone, as the rest of the home since stage 2)
  const LINES = {
    pick: ['Old weeks. Old words. Let’s see what stuck.', 'Every word back here still counts. Even the ones that bit back.'],
    story: t => [`Back to ${t}. Story first. Every word here still counts.`],
    play: t => [`Back to ${t}. Every word here still counts.`, `Back to ${t}. Let’s see what stuck.`, 'Old words. Same chips.'],
    boss: ['Grumblor’s awake back here too. Rematch?'],
    done: ['That week’s done. Grumblor’s up for a rematch, for chips.', 'Old week, beaten. Fight again if you fancy the chips.'],
  };

  // dates: "Thu 3 Dec"; the Monday of a day's week as "30 Nov"; "Today", "Yesterday", "4 days ago"
  const dateOf = ymd => new Date(+ymd.slice(0, 4), +ymd.slice(5, 7) - 1, +ymd.slice(8, 10));
  const day = ymd => dateOf(ymd).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  const monday = ymd => { const d = dateOf(ymd); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); };
  const ago = ymd => {
    if (!ymd) return 'Not played yet';
    const n = Math.round((Date.parse(WEEK.today()) - Date.parse(ymd)) / 864e5);
    return n <= 0 ? 'Today' : n === 1 ? 'Yesterday' : `${n} days ago`;
  };
  // a week's word in its chunks, its tricky letters boxed (as Rampage draws it)
  function wordHTML(w) {
    let i = 0;
    return `<span class="word">${w.syl.map(s => {
      let h = '', open = false;
      for (const ch of s) {
        const t = w.tricky.has(i++);
        if (t && !open) { h += '<span class="tr">'; open = true; }
        if (!t && open) { h += '</span>'; open = false; }
        h += esc(ch);
      }
      return `<span class="c">${h}${open ? '</span>' : ''}</span>`;
    }).join('')}</span>`;
  }

  /* ---------- the home ---------- */
  // on this week, the way back (once there's an older week); on a past week, the way forward
  function headGo() {
    if (WEEK.visiting) return `<button class="btn yel small wkgo" id="thisWeek">This week<span class="arr" aria-hidden="true">›</span></button>`;
    return WEEK.ids.length > 1 ? `<button class="btn small wkgo" id="pastBtn">${CAL}<span>Past weeks</span></button>` : '';
  }
  const line = next => pick(next === 'story' ? LINES.story(WEEK.cur.title) : next === 'boss' ? LINES.boss : next === 'done' ? LINES.done : LINES.play(WEEK.cur.title)).replace(/Grumblor/g, WEEK.bossName()); // that week's own Boss (brief 16)
  function wireHome() {
    const p = G.$('#pastBtn'); if (p) p.onclick = () => { AUDIO.play('whoosh'); open(); };
    const t = G.$('#thisWeek'); if (t) t.onclick = async () => { AUDIO.play('whoosh'); await WEEK.go(); G.home(); };
  }

  /* ---------- Your weeks ---------- */
  function open() {
    const list = WEEK.weekList();
    const card = s => `<button class="wkc${s.latest ? ' now' : ''}" data-w="${esc(s.id)}">
  <span class="when">${s.weekOf || s.start ? `Week of ${esc(monday(s.weekOf || s.start))}` : 'Not started yet'}</span><b>${esc(s.title)}</b>${s.light ? '<span class="ctag">Catch-up</span>' : ''}
  <span class="bar" aria-hidden="true"><i style="width:${Math.round(s.got / Math.max(1, s.total) * 100)}%"></i></span><span class="wn">${s.got} of ${s.total} got</span>
  <span class="boss${s.boss ? ' won' : ''}">${ART.CARD.boss}<span>${s.boss ? 'Boss beaten' : `Boss at ${s.need} got`}</span></span>
  <span class="btn small${s.latest ? ' yel' : ''} go">${s.latest ? 'This week' : 'Go back'}</span></button>`;
    G.show('weeks', `<div class="play pastpick"><div class="bgnight"></div><div class="city" aria-hidden="true">${ART.nightCity()}</div>
  <div class="topbar">${G.backBtn()}<span class="title">Your weeks</span><span class="tright" style="margin-left:auto"><span class="hint">Swipe for more weeks</span>${G.pill()}</span></div>
  <div class="body"><div class="wkpick">
    <button class="btn sq arr" id="wkPrev" aria-label="Back a week">${ART.I.prev}</button>
    <div class="wkrow" id="wkRow">
      <button class="wkc mixc" id="mixGo"><span class="mixic">${MIX}</span><b>Mix it up</b><span class="mixt">8 words from every week. The ones you need most.</span><span class="btn small go">Play</span></button>
      ${list.map(card).join('')}
    </div>
    <button class="btn sq arr" id="wkNext" aria-label="Forward a week">${ART.I.next}</button>
  </div>
  <div class="pgl"><div class="pg">${ART.gully(150, '40 10 340 256')}</div><div class="bubble">${esc(pick(LINES.pick))}</div></div></div></div>`);
    NAV.here('weeks', null, () => G.home()); // a step from the home (brief 20)
    const row = G.$('#wkRow');
    row.scrollLeft = row.scrollWidth; // opens on this week
    const step = dir => {
      const c = row.querySelector('[data-w]');
      row.scrollBy({ left: dir * (c ? c.getBoundingClientRect().width + 18 : 300), behavior: G.calm() ? 'auto' : 'smooth' });
      AUDIO.play('tap');
    };
    G.$('#wkPrev').onclick = () => step(-1);
    G.$('#wkNext').onclick = () => step(1);
    G.$('#mixGo').onclick = () => { AUDIO.play('whoosh'); NAV.away('rampage.html?mix', 'weeks'); };
    G.$$('.wkc[data-w]').forEach(b => b.onclick = async () => { AUDIO.play('whoosh'); await WEEK.go(b.dataset.w); G.home(); });
  }

  /* ---------- Settings: All weeks ---------- */
  function allWeeks(gp, redraw) {
    const T = WEEK.trippers(), L = WEEK.weekList();
    const goes = g => g.length ? g.map(v => `<span class="pgo ${v ? 'ok' : 'no'}" role="img" aria-label="${v ? 'Right first go' : 'Missed'}">${v ? ART.I.tick : ART.I.again}</span>`).join('') : '<span class="soft">None yet</span>';
    gp.innerHTML = `<h2>All weeks</h2>
  <h3>Keeps tripping him</h3>
  ${T.length ? `<table class="meter trip"><thead><tr><th>Word</th><th>Week</th><th>Last 5 goes</th><th>Now</th><th>Bring it back more</th></tr></thead><tbody>
  ${T.map((o, i) => `<tr><td>${wordHTML(o.w)}</td><td>${esc(o.title)}</td><td class="goes">${goes(o.goes)}</td><td class="${o.wob ? 'wobt' : 'soft'}">${o.wob ? 'Wobbly' : o.got ? 'Got' : 'Not got yet'}</td><td><button class="psw" role="switch" aria-checked="${o.pin}" data-i="${i}" aria-label="Bring ${esc(o.w.plain)} back more"><i></i></button></td></tr>`).join('')}
  </tbody></table>` : '<p>Nothing keeps tripping him right now.</p>'}
  <p class="hint">A got word comes back after 1 week, then 2, 4 and 8, while he keeps spelling it right. A miss makes it wobble: it comes back the next day he plays, until he spells it right first go on another day. Got stays got. <b>Bring it back more</b> puts a word in his rounds every 2 days.</p>
  <h3>Every week</h3>
  <table class="meter"><thead><tr><th>Week</th><th>Got</th><th>Boss</th><th>Last played</th></tr></thead><tbody>
  ${L.map(s => `<tr><td><b>${esc(s.title)}</b>${s.latest ? ' <span class="soft">(this week)</span>' : ''}</td><td>${s.got} of ${s.total}</td><td>${s.boss ? `Beaten ${esc(day(s.boss))}` : `<span class="soft">Opens at ${s.need}</span>`}</td><td class="soft">${esc(ago(s.last))}</td></tr>`).join('')}
  </tbody></table>
  <p class="hint">Nothing here leaves the iPad.</p>`;
    gp.querySelectorAll('.psw').forEach(b => b.onclick = () => { const o = T[+b.dataset.i]; WEEK.pin(o.w.plain, o.week, !o.pin); AUDIO.play('tap'); redraw(); });
  }

  // the comeback tag in Rampage ("Comeback · from Geography words"), and in Mix it up the word's week
  function tagHTML(item) {
    const wk = WEEK.weeks[item.week], from = wk && WEEK.latest && wk !== WEEK.latest ? `<span>from ${esc(wk.title)}</span>` : '';
    if (item.back) return `<b>Comeback</b>${from ? ' ' + from : ''}`;
    if (item.mix && wk) return `<span>from ${esc(wk.title)}</span>`;
    return '';
  }

  window.PAST = { open, headGo, line, wireHome, allWeeks, tagHTML, wordHTML, LINES };
})();
