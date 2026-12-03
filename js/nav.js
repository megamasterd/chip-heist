/* Gully's Chip Heist: backing out (brief 20; Rory's picks 3 Dec 2026, 20-1 to 20-5, all A).
   - One arrow, top left, the same 68 px box on every screen but the home (the root) and the Boss prize card (no way out
     but a pick, so the prize can't be lost). It goes one step back, the way he came.
   - The iPad's swipe from the edge, Safari's back and Escape do exactly what the arrow does. The game keeps its own
     history, one entry per step (history.pushState), and the browser's back runs that step's way back (popstate), so
     the history never stacks up.
   - In the middle of a round, the arrow, a swipe or Escape pauses the game and asks once: "Leave the round?" /
     "Your words and chips are kept." / Keep playing / Leave. Every word and chip is saved the moment it's won, so
     leaving keeps them; the round itself starts fresh next time. Nothing new is saved.
   - Any other card that's up (the shop's "Sure?", the restore, "Keep your game safe", the Boss prize) holds on a
     swipe. Escape (and the arrow) give the card's "no"; the prize card has none, so they leave it alone.
   The three pages:
   - index.html: the home is depth 0. A screen opened one level deeper is a step: each screen says where it is as it
     draws (NAV.here(id, parent, back)), and a round's end takes its round's place (the round end, Case closed).
   - rampage.html and toys/plan.html, each its own page: index.html sets sessionStorage.gchFrom before it goes there,
     and their way home is history.back(), so a trip there leaves the history as it was. After his first tap they add
     one guard entry, so a swipe lands here first: mid-round the card asks; otherwise it carries on home.
   Loaded on all three pages before the game's own scripts; it only uses ART, AUDIO and STORE when called. */
(function () {
  const PAGE = /rampage\.html$/.test(location.pathname) ? 'rampage' : /plan\.html$/.test(location.pathname) ? 'plan' : 'index';
  const INDEX = PAGE === 'index';

  /* ---------- the steps (index.html) ---------- */
  let steps = [];                    // [{ id, back }], the home not counted
  let pend = 0, pendT = 0;           // our own history moves still on their way (popstate ignores them)
  const queue = [];                  // pushState / replaceState waiting for those moves to land
  const st = (k, id) => ({ gch: k, s: id || '' });
  function settle() { pend = 0; clearTimeout(pendT); while (queue.length && !pend) queue.shift()(); }
  function quietGo(n) {
    if (!n) return;
    pend++;
    clearTimeout(pendT); pendT = setTimeout(settle, 1500); // a move with nowhere to go never says so
    history.go(n);
  }
  const later = fn => (pend ? queue.push(fn) : fn());
  function cut(n) { if (steps.length > n) { const k = steps.length - n; steps.length = n; quietGo(-k); } }

  // a screen says where it is as it draws: on the stack already (a way back landed here: drop what's above it), or one
  // step above its parent (taking the place of a sibling that's there: a round's end replaces the round)
  function here(id, parent, back) {
    if (!INDEX) return;
    if (inRound && id !== roundStep) round(false);
    const i = steps.findIndex(s => s.id === id);
    if (i >= 0) { steps[i].back = back; cut(i + 1); return arrow(); }
    const p = parent ? steps.findIndex(s => s.id === parent) : -1;
    const at = !parent ? 0 : p >= 0 ? p + 1 : steps.length;
    if (steps.length > at) {
      cut(at + 1);
      steps[at] = { id, back };
      const s = st(at + 1, id); later(() => history.replaceState(s, ''));
    } else {
      steps.push({ id, back });
      const s = st(steps.length, id); later(() => history.pushState(s, ''));
    }
    arrow();
  }
  // the home (any week's): the root
  function root() { if (!INDEX) return; round(false); cut(0); arrow(); }

  // index.html at load: a reload deeper in goes back to the home's entry, except Your weeks (the way back from Mix it
  // up, if Safari reloaded the page), which opens again at its depth
  function boot(open) {
    const s = history.state;
    if (s && typeof s.gch === 'number' && s.gch > 0) {
      if (s.gch === 1 && open[s.s]) { steps = [{ id: s.s, back: open.home }]; arrow(); return open[s.s](); }
      quietGo(-s.gch);
    } else history.replaceState(st(0), '');
    open.home();
  }

  /* ---------- rounds and the leave card ---------- */
  let inRound = false, hooks = {}, roundStep = '', leaveUp = false, box = null, behind = [];
  function round(on, h) {
    if (on) { inRound = true; hooks = h || {}; roundStep = steps.length ? steps[steps.length - 1].id : ''; return; }
    if (leaveUp) { closeLeave(); try { hooks.resume && hooks.resume(); } catch (e) { console.error(e); } } // it ended under the card
    inRound = false; hooks = {}; roundStep = '';
  }
  const shown = el => el && el.isConnected && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
  function cardUp() {
    for (const el of document.querySelectorAll('[role="dialog"], [data-card]')) if (el !== box && !(box && box.contains(el)) && shown(el)) return el;
    return null;
  }
  let voices = null;
  async function sayLines() {
    if (!window.AUDIO) return;
    try {
      if (!AUDIO.voiceId && AUDIO.loadVoices) await (voices = voices || AUDIO.loadVoices());
      const mine = box;
      await AUDIO.line('nav-leave', 'Leave the round?');
      if (box === mine && leaveUp) await AUDIO.line('nav-kept', 'Your words and chips are kept.');
    } catch (e) { /* no voice: the card still says it */ }
  }
  function openLeave() {
    if (leaveUp) return;
    leaveUp = true;
    try { hooks.pause && hooks.pause(); } catch (e) { console.error(e); }
    if (window.AUDIO) AUDIO.stop();
    const I = window.ART ? ART.I : { back: '' };
    const face = window.ART ? ART.gully(150, '172 16 180 116') : '';
    box = document.createElement('div');
    box.className = 'navdim';
    box.id = 'navLeaveBox';
    box.innerHTML = `<div class="navcard" role="dialog" aria-label="Leave the round?"><span class="cf" aria-hidden="true">${face}</span><span class="ct"><b>Leave the round?</b><span>Your words and chips are kept.</span></span>
  <span class="cb"><button class="btn hot big" id="navStay" data-no>Keep playing</button><button class="btn big" id="navLeave">${I.back}<span>Leave</span></button></span></div>`;
    document.body.appendChild(box);
    // the paused game behind it is out of reach while it's up: no taps, no Tab, not read out, not on show
    behind = [...document.body.children].filter(el => el !== box && el !== btn && !/^(SCRIPT|STYLE|NOSCRIPT)$/.test(el.tagName) && !el.inert);
    behind.forEach(el => { el.inert = true; el.setAttribute('aria-hidden', 'true'); });
    box.querySelector('#navStay').onclick = () => { if (window.AUDIO) AUDIO.play('tap'); stay(); };
    box.querySelector('#navLeave').onclick = () => { if (window.AUDIO) AUDIO.play('tap'); leave(); };
    arrow();
    sayLines();
  }
  function closeLeave() {
    if (box) box.remove();
    behind.forEach(el => { el.inert = false; el.removeAttribute('aria-hidden'); });
    box = null; behind = []; leaveUp = false;
    if (window.AUDIO) AUDIO.stop();
    arrow();
  }
  function stay() { if (!leaveUp) return; closeLeave(); try { hooks.resume && hooks.resume(); } catch (e) { console.error(e); } }
  function leave() {
    if (!leaveUp) return;
    const h = hooks;
    closeLeave();
    inRound = false; hooks = {}; roundStep = '';
    try { h.leave && h.leave(); } catch (e) { console.error(e); }
    if (INDEX) { if (steps.length) history.back(); } else goHome();
  }

  /* ---------- the arrow, the swipe and Escape: one path ---------- */
  function out() {
    if (leaveUp) return;
    const c = cardUp();
    if (c) { const no = c.querySelector('[data-no]'); if (no) no.click(); return; }
    if (inRound) return openLeave();
    if (INDEX) { if (steps.length) history.back(); return; }
    goHome();
  }
  function escape() {
    if (leaveUp) return stay();
    const c = cardUp();
    if (c) { const no = c.querySelector('[data-no]'); if (no) no.click(); return; }
    if (arrowOn()) out();
  }

  addEventListener('popstate', e => {
    const s = e.state || {};
    if (!INDEX) return pagePop(s);
    if (pend) { pend--; if (!pend) settle(); return; }
    const d = typeof s.gch === 'number' ? s.gch : 0;
    if (d > steps.length) return quietGo(steps.length - d);   // forward: not a step he can take from here
    if (d === steps.length) return;
    if (inRound || leaveUp || cardUp()) {                       // put the step back first; then ask, or keep the card
      for (let k = d + 1; k <= steps.length; k++) history.pushState(st(k, steps[k - 1].id), '');
      if (inRound) openLeave();
      return;
    }
    const to = steps[d];
    steps.length = d;
    arrow();
    try { to.back(); } catch (err) { console.error(err); if (window.G) G.home(); }
  });

  /* ---------- Rampage and Plan the heist: their own page ---------- */
  const from = () => { try { return sessionStorage.getItem('gchFrom'); } catch (e) { return null; } };
  let guarded = !INDEX && !!(history.state && history.state.gchGuard), leaving = false;
  // the guard: one entry of this page's own, added after his first tap (an entry added before any tap can be skipped
  // by the browser's back)
  function guard() { if (INDEX || guarded || leaving) return; history.pushState({ gchGuard: 1 }, ''); guarded = true; }
  if (!INDEX) ['pointerup', 'click', 'keydown'].forEach(ev => addEventListener(ev, guard, true));
  function pagePop(s) {
    if (s.gchGuard) { guarded = true; return; }                // forward onto the guard
    guarded = false;
    if (leaving) return;
    if (inRound || leaveUp || cardUp()) { guard(); if (inRound) openLeave(); return; }
    goHome();                                                   // a swipe with no round on: on to the home
  }
  // home: back the way he came (the history as it was before), or, opened straight, the home in this entry's place
  function goHome() {
    if (INDEX) return;
    leaving = true;
    if (from()) history.go(guarded ? -2 : -1);
    else location.replace('./');
    setTimeout(() => { leaving = false; }, 3000); // still here (a frame that couldn't go back): the arrow works again
  }
  // index.html, on its way there
  function away(url, why = 'home') { try { sessionStorage.setItem('gchFrom', why); } catch (e) { /* none */ } location.href = url; }
  // their Home buttons (links to ./) go home the same way
  if (!INDEX) addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href="./"]');
    if (!a) return;
    e.preventDefault();
    if (window.AUDIO) AUDIO.play('tap');
    goHome();
  });

  /* ---------- coming back from the browser's back-forward cache ---------- */
  let restore = null;
  addEventListener('pageshow', e => {
    if (!e.persisted) return;
    leaving = false;
    if (!INDEX) return location.reload();                       // Rampage and Plan the heist start at their start card
    if (restore) restore();                                     // the home: chips and words won over there, at once
  });

  /* ---------- the arrow ---------- */
  let btn = null, hide = false;
  function arrowOn() { return !!btn && !btn.hidden; }
  function arrow() {
    if (!btn) return;
    btn.hidden = hide || leaveUp || (INDEX && !steps.length);
  }
  function makeArrow() {
    btn = document.createElement('button');
    btn.className = 'btn sq out';
    btn.id = 'back';
    btn.type = 'button';
    btn.setAttribute('data-out', '');
    btn.setAttribute('aria-label', 'Back');
    btn.innerHTML = window.ART ? ART.I.back : '';
    btn.addEventListener('click', () => { if (window.AUDIO) AUDIO.play('tap'); out(); });
    document.body.appendChild(btn);
    arrow();
  }
  if (document.body) makeArrow(); else addEventListener('DOMContentLoaded', makeArrow);

  // a row of a card tall enough to reach the top corner moves right until it's clear of the arrow (Rampage's monster
  // picker with every monster bought, in landscape, reached up under it): words never sit under the arrow
  function clearOf(el) {
    if (!el) return;
    el.style.marginLeft = '';
    if (!btn || btn.hidden) return;
    const a = btn.getBoundingClientRect(), r = el.getBoundingClientRect(), gap = 12;
    if (r.top < a.bottom + gap && r.bottom > a.top && r.left < a.right + gap && r.right > a.left) el.style.marginLeft = `${Math.ceil(a.right + gap - r.left)}px`;
  }

  window.NAV = {
    PAGE, here, root, boot, round, out, escape, away, goHome, clearOf,
    hide(v) { hide = !!v; arrow(); },
    onRestore(fn) { restore = fn; },
    get held() { return leaveUp; }, get inRound() { return inRound; }, get leaveUp() { return leaveUp; },
    get depth() { return steps.length; }, get steps() { return steps.map(s => s.id); }, cardUp,
  };
})();
