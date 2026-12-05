/* Gully's Chip Heist: page zoom locked (brief 17). Rory, 3 Dec 2026, with a photo of Rampage blown up on the iPad:
   "Found himself zoomed in, no way back". A pinch, or a quick double tap anywhere that wasn't a button (the strip of page
   round Rampage's stage on an iPad that isn't 1180 x 820, say), zoomed the whole page. Rampage's stage says
   touch-action: none (so the browser's own gestures never fight its taps), and that stopped the pinch back out.
   The game has its own text size for reading (the Grown-ups' corner), so page zoom is locked on every page:
   - The lock: every element says touch-action: pan-x pan-y. Scrolling stays; pinch zoom and double-tap zoom go. A page's
     own rule wins where it says more (Rampage's stage: none). The game's CSS says pan-x pan-y too where it used to say
     manipulation (buttons, the on-screen keys): manipulation stops a double tap but lets a pinch through.
   - The guards: Safari's gesture events (its pinch) are cancelled, and so is any move with two fingers down.
   - The safety net, if the page is ever zoomed all the same (visualViewport.scale over 1.05):
       the lock lifts (html.gch-zoomed), so a pinch back out works anywhere, Rampage's stage included;
       the viewport line changes until the page is back at 1x (initial-scale and maximum-scale 1.01, user-scalable=no:
       a browser resets its zoom when the line's initial-scale changes, as Chrome does at once), then it's put back;
       if it's still zoomed once the zoom has stood still for 1 s, the line goes back as it was and a big "Back to
       normal size" button shows, drawn at normal size in the middle of the part of the page he can see (not at its
       top, where the game's own title and chips are). It opens the page again
       at normal size (his progress is saved; a Rampage round in play starts again).
   Every page loads this in its head, straight after its viewport line: index, rampage, fit, desk and toys/plan. In the
   laptop and phone frames (desk.html, fit.html) the frame's own page holds the net; the game inside keeps the lock.
   Turning the iPad keeps the scale (brief 17A): Rory, 3 Dec 2026 18:40, "when I turned it, it kind of put the scale all
   off, and then when I turned it back, it put the scale off". iPad Safari fires resize during a turn while the page still
   reads the old size, and the new size shows later with no event of its own, so a screen that fits itself on resize
   (Plan the heist's and Rampage's stages, the story's pages, the words in Spray It and the Imposter) kept a scale for a
   size it never ended at, and a stage drawn too wide for a moment zoomed the page out. Now, after a turn or any change
   of size, the size is watched for 2 s: each time it has held still for three frames and isn't the size the screens
   last fitted to, any zoom is reset (the net catches zoomed out too) and one resize is sent, so every screen fits
   itself again. The viewport line gets minimum-scale=1, so the page can't zoom out to fit something too wide. */
(function () {
  if (window.GCH_NOZOOM) return;
  const top = window.self === window.top;
  const vv = window.visualViewport;
  const zoomed = () => !!vv && top && (vv.scale > 1.05 || vv.scale < .95); // in, or out (a turn, brief 17A)

  // the lock, first in the head (so any page rule that says more, like none, still wins), and lifted while zoomed. Each
  // page has it inline in its head (4 Dec 2026), so it's there from the first moment; a page without it gets it here
  if (!document.getElementById('gch-nozoom')) {
    const st = document.createElement('style');
    st.id = 'gch-nozoom';
    st.textContent = 'html, body, body * { touch-action: pan-x pan-y; }\n'
      + 'html.gch-zoomed, html.gch-zoomed body, html.gch-zoomed body * { touch-action: manipulation !important; }';
    const head = document.head || document.documentElement;
    head.insertBefore(st, head.firstChild);
  }

  // the guards: Safari's pinch (its gesture events), and any move with two fingers down; never while zoomed, so the
  // pinch back out works
  const no = e => { if (e.cancelable && !zoomed()) e.preventDefault(); };
  for (const ev of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(ev, no, { passive: false, capture: true });
  // and the second finger's touchstart (4 Dec 2026): blocked from its first moment, a pinch never starts, even while the
  // page is busy in its first seconds and a move would come too late to stop it (zoom_check's guards-alone pinch got
  // through about 1 time in 4 right after a reload)
  document.addEventListener('touchstart', e => { if (e.touches && e.touches.length > 1) no(e); }, { passive: false, capture: true });
  document.addEventListener('touchmove', e => { if (e.touches && e.touches.length > 1) no(e); }, { passive: false, capture: true });

  let btn = null;
  const api = { zoomed, show() {}, hide() {}, get button() { return btn; } };
  window.GCH_NOZOOM = api; // for the checks (tools/zoom_check.cjs, tools/rotate_check.cjs)

  /* ---------- a turn (brief 17A): every page, frames too ---------- */
  // the page can't zoom out to fit a stage drawn too wide for a moment (the lock already stops him zooming at all)
  const vm = document.querySelector('meta[name="viewport"]');
  if (vm && !/minimum-scale/i.test(vm.content)) vm.setAttribute('content', vm.content + ', minimum-scale=1');
  // after a turn or any change of size, watch the size (every 50 ms, on a timer, so a busy page or a paused animation
  // frame can't stop it): each time it has held still for 150 ms and isn't the size the screens last fitted to, reset
  // any zoom and send one resize, so every screen's own fit runs again. The watch lasts 2 s after the last event and
  // 1.5 s after the last change of size it saw, so a size that arrives late is still caught.
  const sizeNow = () => [innerWidth, innerHeight, vv ? Math.round(vv.width) : 0, vv ? Math.round(vv.height) : 0].join('x');
  let fitted = sizeNow(), seen = '', since = 0, until = 0, timer = 0, own = false;
  function watch() {
    const now = performance.now();
    until = Math.max(until, now + 2000);
    if (timer) return;
    seen = sizeNow(); since = now;
    timer = setTimeout(step, 50);
  }
  function step() {
    timer = 0;
    const now = performance.now(), s = sizeNow();
    try {
      if (s !== seen) { seen = s; since = now; until = Math.max(until, now + 1500); }
      else if (now - since >= 150 && s !== fitted) refit(s);
    } finally {
      if (now < until) timer = setTimeout(step, 50);
    }
  }
  function refit(s) {
    fitted = s;
    if (api.check) api.check(); // the snap, if the turn left the page zoomed in or out
    own = true;
    try { dispatchEvent(new Event('resize')); } finally { own = false; }
  }
  // a real resize: the screens fit themselves now to the size the page reads, which may not be the size it ends at
  addEventListener('resize', () => { if (own) return; fitted = sizeNow(); watch(); }, true);
  addEventListener('orientationchange', watch);
  if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener('change', watch);
  if (vv) vv.addEventListener('resize', watch);
  api.refits = () => fitted; // for the checks

  if (!top || !vv) return;

  /* ---------- the safety net (the top page only: a frame's viewport isn't the one that zooms) ---------- */
  // the snap: from the first sign of zoom the viewport line changes, until the page is back at 1x, then it's put back as
  // it was. Its initial-scale changes (to 1.01): Chrome resets the zoom when it does (a maximum-scale of 1 alone did
  // nothing there, tools/zoom_check.cjs). Safari may let him zoom past any line (its "always allow zoom"); then the
  // button below is the way back.
  const meta = () => document.querySelector('meta[name="viewport"]');
  let held = null; // the viewport line as it was, while the snap holds it
  function hold() {
    const m = meta();
    if (held !== null || !m) return;
    held = m.getAttribute('content') || '';
    const keep = held.split(',').map(s => s.trim()).filter(s => s && !/^(initial-scale|minimum-scale|maximum-scale|user-scalable)\s*=/i.test(s));
    m.setAttribute('content', keep.concat(['initial-scale=1.01', 'maximum-scale=1.01', 'user-scalable=no']).join(', '));
  }
  function release() { const m = meta(); if (held !== null && m) m.setAttribute('content', held); held = null; }
  // the button: normal size, in the middle of what he can see, whatever the zoom. (It sat at the top, where every
  // screen keeps its title and chips: Rory, 4 Dec, a photo of it over Plan the heist's job, "we need to sort the text
  // up here".)
  function place() {
    if (!btn) return;
    const s = vv.scale;
    btn.style.transform = `translate(${vv.offsetLeft + vv.width / 2}px, ${vv.offsetTop + vv.height * .45}px) scale(${1 / s}) translate(-50%, -50%)`;
  }
  function show() {
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'gch-unzoom';
      btn.textContent = 'Back to normal size';
      btn.style.cssText = 'position: fixed; left: 0; top: 0; z-index: 2147483647; transform-origin: 0 0; margin: 0; box-sizing: border-box;'
        + ' min-height: 84px; padding: 14px 34px; border: 5px solid #0b0710; border-radius: 14px; background: #ffd23f; color: #0b0710;'
        + ' font: 700 30px/1.2 Lexend, system-ui, sans-serif; letter-spacing: .05em; word-spacing: .16em; text-align: left;'
        + ' white-space: nowrap; box-shadow: 6px 8px 0 #0b0710; cursor: pointer;';
      btn.addEventListener('click', again);
      document.documentElement.appendChild(btn);
    }
    place();
  }
  function hide() { if (btn) { btn.remove(); btn = null; } }
  // the page again, at normal size: a fresh address, so the browser doesn't bring the old zoom back with it
  function again() {
    const q = location.search.replace(/[?&]unzoom=\d*/g, '').replace(/^&/, '?');
    location.replace(location.pathname + (q && q !== '?' ? q + '&' : '?') + 'unzoom=' + (Date.now() % 1e6) + location.hash);
  }
  // zoomed: the lock lifts at once (so a pinch back out works) and the snap holds; if the page is still zoomed once the
  // zoom has stood still for 1 s, the viewport line goes back as it was and the button shows
  let settle = 0;
  function check() {
    const z = zoomed();
    document.documentElement.classList.toggle('gch-zoomed', z);
    clearTimeout(settle);
    if (!z) { release(); hide(); return; }
    if (btn) { place(); return; }
    hold();
    settle = setTimeout(() => { if (zoomed()) { release(); show(); } }, 1000);
  }
  vv.addEventListener('resize', check);
  vv.addEventListener('scroll', () => { if (btn) place(); });
  addEventListener('pageshow', check);
  check();
  Object.assign(api, { show, hide, check });
})();
