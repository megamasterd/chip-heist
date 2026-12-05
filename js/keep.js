/* Gully's Chip Heist: keeping progress (brief 8, Rory's rulings, 2 Dec 2026).
   - A backup is one small file he keeps (Files, and so iCloud Drive): every saved key whose name starts with "gully",
     copied whole as its raw string, chosen by the prefix, never from a list, so a key or field a later build adds
     comes along. Left out: sessionStorage (the test clock and the like) and gullyKeep, which belongs to this iPad.
     {"game": "chip-heist", "v": 1, "saved": "<ISO time>", "keys": {"gully": "<raw string>", ...}}
   - Save goes through the iPad's share sheet ("Save to Files"), or a download where there is no share sheet.
   - Restore reads a file back, checks it strictly, shows what's in it, and asks first. Nothing is written before
     "Bring it back"; then every gully key (but gullyKeep) is replaced and the game reloads.
   - A one-time card, in Safari on an iPad or iPhone only (never in the Home Screen copy), after his first round:
     how to put the game on the Home Screen, where Safari won't clear it. Done it, or Later (asks once more, a week on).
   - Rory's corner (This week) has it all: the Home Screen line, the last backup (amber after a week), Save, Restore.
   Nothing here is ever sent anywhere. There is no server, no code and no account. */
(function () {
  const { S } = STORE;
  const V = 1, MAX = 5 * 1024 * 1024, DAY = 864e5, KEEP = 'gullyKeep';
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const I = ART.I;
  // the test clock (?dayshift=N, kept for the session by js/week.js) moves the card's week and the backup's age too
  const shift = () => { try { return +(sessionStorage.getItem('gullyDayShift') || 0) || 0; } catch (e) { return 0; } };
  const now = () => Date.now() + shift() * DAY;

  /* ---------- the backup file ---------- */
  function gullyKeys() {
    const out = [];
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('gully') && k !== KEEP) out.push(k); }
    return out.sort();
  }
  function snapshot() { const keys = {}; for (const k of gullyKeys()) keys[k] = localStorage.getItem(k); return keys; }
  const MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  const fileName = d => `chip-heist-backup-${d.getDate()}-${MON[d.getMonth()]}.json`;
  function build() {
    const d = new Date(now());
    const data = { game: 'chip-heist', v: V, saved: d.toISOString(), keys: snapshot() };
    return { data, text: JSON.stringify(data), name: fileName(d) };
  }

  // Save: the share sheet if the iPad has one for files, a download if not. The date is stamped only when it's done
  // (a dismissed share sheet stamps nothing and says nothing).
  async function save() {
    const b = build();
    const file = new File([b.text], b.name, { type: 'application/json' });
    if (navigator.canShare && navigator.share) {
      let can = false;
      try { can = navigator.canShare({ files: [file] }); } catch (e) { can = false; }
      if (can) {
        try { await navigator.share({ files: [file] }); STORE.keepSet({ backupAt: b.data.saved }); return { done: true, how: 'share', name: b.name, size: b.text.length }; }
        catch (e) { if (e && e.name === 'AbortError') return { done: false, how: 'cancelled' }; /* anything else: download it */ }
      }
    }
    const url = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.href = url; a.download = b.name; a.style.display = 'none';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    STORE.keepSet({ backupAt: b.data.saved });
    return { done: true, how: 'download', name: b.name, size: b.text.length };
  }

  // Restore, step 1: the strict checks. Returns the backup, or why not (one plain line for Rory).
  const NOT_OURS = "This isn't a Chip Heist backup.";
  function check(text, size) {
    if (size > MAX || text.length > MAX) return { err: 'This file is too big to be a Chip Heist backup.' };
    let d;
    try { d = JSON.parse(text); } catch (e) { return { err: NOT_OURS }; }
    if (!d || typeof d !== 'object' || d.game !== 'chip-heist') return { err: NOT_OURS };
    if (!Number.isInteger(d.v) || d.v < 1) return { err: NOT_OURS };
    if (d.v > V) return { err: 'This backup is from a newer version of the game. Open the game online once, then try again.' };
    if (!d.keys || typeof d.keys !== 'object' || Array.isArray(d.keys) || !Object.keys(d.keys).length) return { err: NOT_OURS };
    for (const [k, v] of Object.entries(d.keys)) {
      if (!k.startsWith('gully') || typeof v !== 'string') return { err: NOT_OURS };
      try { JSON.parse(v); } catch (e) { return { err: NOT_OURS }; }
    }
    if (typeof d.saved !== 'string' || isNaN(Date.parse(d.saved))) return { err: NOT_OURS };
    return { data: d };
  }
  // Restore, step 2: what's in it, for the confirm card
  function summary(d) {
    const p = k => { try { return JSON.parse(d.keys[k] || 'null'); } catch (e) { return null; } };
    const g = p('gully') || {}, lad = p('gullyLadder') || {}, shop = p('gullyShop') || {};
    const chips = +g.chips || 0, earned = Math.max(+g.earned || 0, chips);
    let got = 0, weeks = 0;
    for (const wk of Object.values(lad)) {
      if (!wk || typeof wk !== 'object') continue;
      weeks++;
      for (const st of Object.values(wk.words || {})) if (st && WEEK.isGot(st)) got++;
    }
    const when = new Date(d.saved);
    // the city ranks run on words got (brief 23-35)
    return { chips, rank: STORE.rank(got).name, got, weeks, things: Array.isArray(shop.owned) ? shop.owned.length : 0,
      when: `${when.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}, ${String(when.getHours()).padStart(2, '0')}:${String(when.getMinutes()).padStart(2, '0')}` };
  }
  // Restore, step 3 (only after "Bring it back"): out with the old keys, in with the file's, and reload. If a write
  // fails (storage full), the old game goes back exactly as it was.
  function apply(d) {
    const old = snapshot();
    STORE.freeze(); // nothing in this page saves over the backup before the reload
    try {
      for (const k of gullyKeys()) localStorage.removeItem(k);
      for (const [k, v] of Object.entries(d.keys)) if (k !== KEEP) localStorage.setItem(k, v);
    } catch (e) {
      try { for (const k of gullyKeys()) localStorage.removeItem(k); for (const [k, v] of Object.entries(old)) localStorage.setItem(k, v); } catch (e2) { /* as much as fits */ }
      STORE.unfreeze();
      return false;
    }
    STORE.keepSet({ backupAt: d.saved });
    setTimeout(() => location.reload(), 60);
    return true;
  }

  /* ---------- the one-time Home Screen card (for him) ---------- */
  const apple = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = () => navigator.standalone === true || !!(window.matchMedia && matchMedia('(display-mode: standalone)').matches);
  const played = () => { try { return STORE.readLog().length > 0; } catch (e) { return false; } };
  // Done it: never again. Later: once more, a week on. At most twice in all.
  function cardDue() {
    if (!apple() || standalone() || !played()) return false;
    const c = STORE.keep().card || {};
    if (c.done || (c.n || 0) >= 2) return false;
    return !c.n || now() - (c.at || 0) >= 7 * DAY;
  }
  const SHARE = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M13 16H9V35H31V16H27" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/><path d="M20 24V5M13 11L20 4L27 11" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const PLUS = `<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="5" y="5" width="30" height="30" rx="7" fill="none" stroke="currentColor" stroke-width="3.5"/><path d="M20 12V28M12 20H28" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg>`;
  const FILE = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M9 4H25L32 11V36H9Z" fill="#efe6d2" stroke="#0b0710" stroke-width="3" stroke-linejoin="round"/><path d="M25 4V11H32" fill="none" stroke="#0b0710" stroke-width="3" stroke-linejoin="round"/><path d="M14 19H27M14 25H27M14 31H22" stroke="#7a6a8a" stroke-width="3"/></svg>`;
  const FOLDER = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M3 10Q3 7 6 7H16L20 11H34Q37 11 37 14V31Q37 34 34 34H6Q3 34 3 31Z" fill="#41a0e0" stroke="#0b0710" stroke-width="3" stroke-linejoin="round"/><path d="M3 15H37" stroke="#2c7fb8" stroke-width="3"/></svg>`;
  const STEPS = `<ol class="ksteps"><li><span class="kic">${SHARE}</span><span>Tap <b>Share</b>, at the top of the screen</span></li>
  <li><span class="kic">${PLUS}</span><span>Tap <b>Add to Home Screen</b></span></li>
  <li><span class="kic kapp">${I.chip}</span><span>Tap <b>Add</b>, then play from the new icon</span></li></ol>`;
  function maybeCard() {
    if (!cardDue() || $('.kcardwrap')) return false;
    const c = STORE.keep().card || {};
    STORE.keepSet({ card: { n: (c.n || 0) + 1, at: now(), done: false } });
    const box = document.createElement('div');
    box.className = 'kcardwrap';
    box.innerHTML = `<div class="kcard" role="dialog" aria-label="Keep your game safe"><div class="kch"><b>Keep your game safe</b><span>Put Chip Heist on the Home Screen. Safari can clear a game that isn't played for a week; on the Home Screen it stays.</span></div>
  ${STEPS}
  <div class="krow"><button class="btn yel" id="kDone">Done it</button><button class="btn" id="kLater" data-no>Later</button></div>
  <p class="ksmall">Got a game going in Safari already? Save a backup first, and bring it back in the new icon (in Settings).</p></div>
  <div class="karrow" aria-hidden="true">↑</div>`;
    $('#screen').appendChild(box); $('#screen').classList.add('kasking');
    const close = () => { box.remove(); $('#screen').classList.remove('kasking'); };
    $('#kDone').onclick = () => { AUDIO.play('tap'); STORE.keepSet({ card: Object.assign({}, STORE.keep().card, { done: true }) }); close(); };
    $('#kLater').onclick = () => { AUDIO.play('tap'); close(); };
    return true;
  }

  /* ---------- Rory's corner: Keeping progress, at the top of This week ---------- */
  function ago(iso) {
    if (!iso) return null;
    const d = Math.floor((now() - Date.parse(iso)) / DAY);
    return d <= 0 ? 'today' : d === 1 ? '1 day ago' : `${d} days ago`;
  }
  function panelHTML() {
    const k = STORE.keep();
    const days = k.backupAt ? Math.floor((now() - Date.parse(k.backupAt)) / DAY) : null;
    const old = days === null || days > 7;
    const home = standalone()
      ? `<div class="kline ok">${I.tick}<span><b>On the Home Screen.</b> Safari won't clear it.</span></div>`
      : `<div class="kline">${I.lock}<span><b>Not on the Home Screen yet.</b> In Safari: tap Share, then Add to Home Screen, then Add. Safari can clear a game that isn't played for a week; on the Home Screen it stays.</span></div>`;
    return `<section class="keep"><h2>Keeping progress</h2>${home}
  <div class="kline${old ? ' warn' : ' ok'}" id="kAge">${old ? I.flame : I.tick}<span><b>${k.backupAt ? `Last backup: ${ago(k.backupAt)}.` : 'No backup yet.'}</b> A backup holds his chips, his words and rungs for every week, the shop, and his answers.</span></div>
  <div class="krow"><button class="btn yel" id="kSave">${FILE}<span>Save a backup</span></button><button class="btn" id="kRestore">${FOLDER}<span>Restore a backup</span></button><input type="file" id="kFile" accept=".json,application/json" hidden></div>
  <p class="kmsg" id="kMsg" role="status"></p>
  <p class="hint">The backup is a small file. Save it to Files, and iCloud Drive keeps a copy. To move to another iPad, or into the Home Screen icon, save a backup here, then restore it there. Nothing is sent anywhere.</p></section>`;
  }
  function wirePanel(redraw) {
    const msg = t => { const m = $('#kMsg'); if (m) m.textContent = t; };
    $('#kSave').onclick = async () => {
      AUDIO.play('tap');
      try {
        const r = await save();
        if (r.done) { msg(r.how === 'share' ? 'Backup saved.' : `Backup saved as ${r.name}.`); redraw(); msg(r.how === 'share' ? 'Backup saved.' : `Backup saved as ${r.name}.`); }
      } catch (e) { msg('The backup could not be saved. Try again.'); }
    };
    $('#kRestore').onclick = () => { AUDIO.play('tap'); const f = $('#kFile'); f.value = ''; f.click(); };
    $('#kFile').onchange = async e => {
      const f = e.target.files && e.target.files[0];
      e.target.value = ''; // so picking the same file again (after a fix, say) still counts
      if (!f) return;
      if (f.size > MAX) { msg('This file is too big to be a Chip Heist backup.'); return; }
      let text = '';
      try { text = await f.text(); } catch (err) { msg(NOT_OURS); return; }
      const r = check(text, f.size);
      if (r.err) { msg(r.err); AUDIO.play('back'); return; }
      confirmCard(r.data, msg);
    };
  }
  // Restore, step 2: "Bring this game back?" Nothing changes unless he says so.
  function confirmCard(d, msg) {
    const s = summary(d);
    const box = document.createElement('div');
    box.className = 'kcardwrap';
    box.innerHTML = `<div class="kcard ksure" role="dialog" aria-label="Bring this game back?"><div class="kch"><b>Bring this game back?</b><span>From the backup saved on ${esc(s.when)}.</span></div>
  <div class="kfacts"><span>${I.chip}<span><b>${s.chips} chips</b> · ${esc(s.rank)}</span></span><span>${I.tick}<span><b>${s.got} word${s.got === 1 ? '' : 's'} got</b>, ${s.weeks} week${s.weeks === 1 ? '' : 's'}</span></span><span>${FILE}<span><b>${s.things} thing${s.things === 1 ? '' : 's'}</b> from the Chip Shop</span></span></div>
  <p class="kwarn">The game on this iPad now is replaced.</p>
  <div class="krow"><button class="btn yel" id="kYes">Bring it back</button><button class="btn" id="kNo" data-no>Not this one</button></div></div>`;
    $('#screen').appendChild(box); $('#screen').classList.add('kasking');
    const close = () => { box.remove(); $('#screen').classList.remove('kasking'); };
    $('#kNo').onclick = () => { AUDIO.play('back'); close(); msg('Nothing changed.'); };
    $('#kYes').onclick = () => {
      AUDIO.play('tap');
      if (!apply(d)) { close(); msg('There was no room to bring it back. The game here is as it was.'); return; }
      box.querySelector('.kcard').innerHTML = '<div class="kch"><b>Bringing it back…</b></div>';
    };
  }

  window.KEEP = { build, save, check, summary, apply, gullyKeys, maybeCard, cardDue, panelHTML, wirePanel, standalone, apple, V, MAX };
})();
