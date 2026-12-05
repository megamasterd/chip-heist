/* Gully's Chip Heist: the six games.
   Spell Strike and Monster Attack share one spelling panel. The other four keep Rory's mechanics in the new look.
   Every round: 5 questions (6 for a boss fight). Two tries, then the answer is shown and spelled out. */
window.GAMES = {};
(function () {
  const { $, $$, esc, shuf, pickOne, wordHTML, pill, pips, backBtn, toast, centre, addChips, bumpChips } = G;
  const W = window.GCH_W;
  const I = ART.I;
  const S = STORE.S;
  const alive = R => R && R.tok === G.tok;

  function newRound(g, qs, extra = {}) {
    const R = Object.assign({ g, qs, i: 0, res: [], log: [], tries: 0, combo: 0, gained: 0, rank0: STORE.rank().i, shown: false }, extra);
    GAMES.cur = R; // the round in play (handy for testing)
    return R;
  }
  function preloadRound(qs) {
    const keys = [];
    qs.forEach(q => { const w = q.word || q; keys.push('w-' + W.slug(w)); });
    AUDIO.preload(keys);
  }
  // shrink the tiles and slots until the whole panel fits the screen (any iPad, any text size)
  function fitPanel() {
    const box = $('#board') || $('#bpanel');
    if (!box) return;
    let f = 1;
    box.style.setProperty('--fit', '1');
    while (f > .62 && box.scrollHeight > box.clientHeight + 1) { f -= .05; box.style.setProperty('--fit', f.toFixed(2)); }
  }
  addEventListener('resize', () => { if (G.screen === 'spell' || G.screen === 'boss') fitPanel(); });

  // chips for a first-go answer fly to the counter
  function payChip(R, fromEl) {
    R.gained++;
    addChips(1);
    const pillEl = $('#chipPill');
    if (!pillEl || !fromEl) { bumpChips(1); return; }
    FX.flyChips(centre(fromEl), centre(pillEl), 1, () => { bumpChips(1); AUDIO.chip(); });
  }

  /* ================= the spelling panel ================= */
  // builds the slots and tiles for one word; calls back on a right answer or once the answer is shown
  function spellPanel(R, q, ui) {
    // spare tiles: 3, or 2 for long words; at the biggest text sizes at most 6 tiles in all, so they stay on one row
    const baseN = q.parts.length >= 5 || q.parts.some(p => p.length >= 3) ? 2 : 3;
    const maxTiles = document.body.classList.contains('bigtext') ? 6 : 8;
    const extraN = Math.max(1, Math.min(baseN, maxTiles - q.parts.length));
    const tiles = shuf([...q.parts, ...W.decoys(q.parts, extraN)]).map(g => ({ g, used: false }));
    const built = q.parts.map(() => null);
    let locked = false;
    R.tries = 0; R.shown = false;

    function drawSlots(mark) {
      ui.slots.innerHTML = q.parts.map((_, i) => {
        const b = built[i];
        let cls = 'slot' + (b !== null ? ' f' : '') + (i % 2 ? ' even' : '');
        if (mark) cls += mark[i] ? ' right' : ' wrong';
        return `<button class="${cls}" data-s="${i}" aria-label="Box ${i + 1}${b !== null ? ': ' + esc(tiles[b].g) : ''}">${b !== null ? esc(tiles[b].g) : ''}</button>`;
      }).join('');
    }
    function drawTiles() {
      ui.tiles.innerHTML = tiles.map((t, i) => `<button class="tile" data-t="${i}" ${t.used || locked ? 'disabled' : ''}>${esc(t.g)}</button>`).join('');
    }
    drawSlots(); drawTiles();
    requestAnimationFrame(fitPanel);

    ui.tiles.onclick = e => {
      const b = e.target.closest('.tile'); if (!b || locked) return;
      const t = +b.dataset.t, at = built.indexOf(null);
      if (at < 0 || tiles[t].used) return;
      tiles[t].used = true; built[at] = t;
      AUDIO.play('tile', { rate: .95 + Math.random() * .1 });
      const c = centre(b); FX.puff(c.x, c.y, 4);
      drawSlots(); drawTiles();
      const s = ui.slots.children[at]; s.classList.add('land');
      setTimeout(() => AUDIO.play('place', { vol: .8 }), 40);
      if (built.indexOf(null) < 0) ui.check.classList.add('pop');
    };
    ui.slots.onclick = e => {
      const b = e.target.closest('.slot'); if (!b || locked) return;
      const i = +b.dataset.s; if (built[i] === null) return;
      tiles[built[i]].used = false; built[i] = null;
      AUDIO.play('back');
      drawSlots(); drawTiles();
      ui.check.classList.remove('pop');
    };
    ui.hear.onclick = () => AUDIO.word(q.word);
    ui.slow.onclick = () => AUDIO.word(q.word, { slow: true });
    const hasSentence = !!W.D.sentences[q.word];
    ui.sent.hidden = true;
    ui.sent.onclick = () => AUDIO.seq([() => AUDIO.word(q.word), 250, () => AUDIO.sentence(q.word), 300, () => AUDIO.word(q.word)]);

    ui.check.onclick = async () => {
      if (locked) return;
      if (built.includes(null)) { toast('Fill every box first.'); ui.slots.classList.remove('wobble'); void ui.slots.offsetWidth; ui.slots.classList.add('wobble'); AUDIO.play('wrong', { vol: .5 }); return; }
      const got = q.parts.map((p, i) => tiles[built[i]].g === p);
      if (got.every(Boolean)) {
        locked = true; drawSlots(got); drawTiles();
        AUDIO.play('right');
        ui.right(R.tries === 0);
        return;
      }
      R.tries++;
      drawSlots(got);
      ui.slots.classList.remove('wobble'); void ui.slots.offsetWidth; ui.slots.classList.add('wobble');
      AUDIO.play('wrong');
      if (R.tries >= 2) {
        locked = true; R.shown = true; drawTiles();
        ui.revealing && ui.revealing();
        await spellOut(q, ui);
        if (alive(R)) ui.shown();
      } else {
        if (hasSentence) { ui.sent.hidden = false; fitPanel(); }
        ui.wrong1 && ui.wrong1();
      }
    };
  }
  // the answer, shown chunk by chunk with each letter named, then the whole word
  function spellOut(q, ui) {
    const steps = [600];
    q.parts.forEach((p, i) => {
      steps.push(() => {
        const s = ui.slots.children[i];
        if (!s) return;
        s.textContent = p;
        s.className = 'slot f reveal land' + (i % 2 ? ' even' : '') + (q.tricky.includes(i) ? ' tricky' : '');
        AUDIO.play('blip');
      });
      [...p].forEach(ch => { if (/[a-z]/.test(ch)) steps.push(() => AUDIO.letter(ch)); });
      steps.push(150);
    });
    steps.push(250, () => AUDIO.word(q.word));
    return AUDIO.seq(steps);
  }
  function flamesHTML(n) {
    return Array.from({ length: 5 }, (_, i) => i < n ? `<span class="lit">${I.flame}</span>` : `<i class="dim">${I.flame}</i>`).join('');
  }

  /* ================= Spell Strike ================= */
  // the tone pass (from stage 2): older, drier, never a dig at a miss
  const GULLY = {
    start: ['Right. Heist time.', 'Quiet. Words have ears.', 'Chips are on the line.'],
    first: ['Click.', 'Smooth.', 'Like a pro.', 'Nobody saw that.'],
    later: ['Got there.', 'Sorted.'],
    wrong: ['Stay cool. Swap the orange ones.'],
    shown: ["Here's the word. Next."],
    hot: ["We're a menace.", 'Unstoppable. Slightly worrying.'],
  };
  function spellStrike() {
    const L = G.curLevel();
    const R = newRound('spell', shuf(L.words).slice(0, 5));
    G.show('spell', `<div class="play"><div class="bgnight"></div>
  <div class="topbar">${backBtn()}<span class="title">Spell Strike</span><span id="pips"></span><span class="tright">${pill()}</span></div>
  <div class="body">
    <div class="board panel" id="board">
      <div><span class="caption">Hear it, then build it.</span></div>
      <div class="row"><button class="btn yel" id="hear">${I.speaker} Hear it</button><button class="btn" id="slow">${I.slow} Slowly</button><button class="btn" id="sent" hidden>In a sentence</button></div>
      <div class="slots" id="slots"></div>
      <div class="tiles" id="tiles"></div>
      <div class="row"><button class="btn hot big" id="check">Strike!</button><span class="hint" id="hint">Tap a box to take a tile back.</span><button class="btn yel big" id="next" hidden>Next</button></div>
    </div>
    <div class="side">
      <div class="combo"><span class="lbl">Combo</span><span class="flames" id="flames">${flamesHTML(0)}</span></div>
      <div class="bubble" id="gbub">${esc(pickOne(GULLY.start))}<svg class="tail" width="44" height="40" viewBox="0 0 44 40" aria-hidden="true"><path d="M2 0L40 0L30 38Z" fill="#efe6d2" stroke="#0b0710" stroke-width="4" stroke-linejoin="round"/><path d="M0 0H44" stroke="#efe6d2" stroke-width="8"/></svg></div>
      <div class="gullyart" id="sideGully">${ART.gully(300)}</div>
    </div>
  </div></div>`);
    R.tok = G.tok;
    preloadRound(R.qs);
    $('#sideGully').onclick = () => AUDIO.squawk();
    const say = t => { const b = $('#gbub'); if (b) b.firstChild.textContent = t; };
    const ask = () => {
      if (!alive(R)) return;
      if (R.i >= R.qs.length) return G.roundEnd(R);
      $('#pips').innerHTML = pips(R.qs.length, R.res, R.i);
      const q = R.qs[R.i];
      $('#next').hidden = true; $('#check').hidden = false; $('#hint').hidden = false; $('#check').classList.remove('pop');
      spellPanel(R, q, {
        slots: $('#slots'), tiles: $('#tiles'), check: $('#check'), hear: $('#hear'), slow: $('#slow'), sent: $('#sent'),
        right: first => {
          // aim at the slots themselves (the row is as wide as the board), and keep the burst inside the board
          const sl = $('#slots'), boxes = sl.children, a = boxes[0].getBoundingClientRect(), z = boxes[boxes.length - 1].getBoundingClientRect();
          const board = $('#board').getBoundingClientRect();
          const c = { x: (a.left + z.right) / 2, y: (a.top + z.bottom) / 2 };
          FX.right(c.x, c.y, 26);
          FX.word(Math.min(z.right + 90, board.right - 90), Math.max(a.top - 10, board.top + 80), first && R.combo >= 2 ? 'W' : 'HIT!', { size: 50 });
          FX.shake(5, 200);
          R.combo = first ? R.combo + 1 : 0;
          $('#flames').innerHTML = flamesHTML(Math.min(5, R.combo));
          if (first && R.combo >= 2) { const f = $('#flames'), fc = centre(f); FX.embers(fc.x, fc.y, 16); AUDIO.play('combo', { vol: .8 }); }
          say(R.combo >= 3 ? pickOne(GULLY.hot) : first ? pickOne(GULLY.first) : pickOne(GULLY.later));
          if (first) { payChip(R, boxes[boxes.length - 1]); if (Math.random() < .35) setTimeout(() => AUDIO.play('cackle', { vol: .7 }), 500); }
          setTimeout(() => { if (alive(R)) AUDIO.word(q.word); }, 350);
          G.answer(R, q, first, R.tries + 1);
          R.i++;
          setTimeout(ask, 1700);
        },
        wrong1: () => { say(pickOne(GULLY.wrong)); AUDIO.play('squawk2', { delay: .2 }); },
        revealing: () => { say(pickOne(GULLY.shown)); R.combo = 0; $('#flames').innerHTML = flamesHTML(0); $('#check').hidden = true; $('#hint').hidden = true; },
        shown: () => {
          G.answer(R, q, false, 2);
          $('#pips').innerHTML = pips(R.qs.length, R.res, R.i);
          $('#next').hidden = false;
          $('#next').onclick = () => { AUDIO.stop(); AUDIO.play('tap'); R.i++; ask(); };
        },
      });
      setTimeout(() => { if (alive(R)) AUDIO.word(q.word); }, 450);
    };
    ask();
  }

  /* ================= Monster Attack ================= */
  // Two sides. "Be the monster": each right spelling smashes a building; after two misses the city zaps you.
  // "Stop the monster": each right spelling fires at it; after two misses it flattens a building.
  const SMASH_ORDER = [2, 3, 1, 4, 0, 5];
  async function monsterAttack() {
    const L = G.curLevel();
    const boss = pickOne(W.monsters);
    const R = newRound('boss', shuf(L.words).slice(0, 6), { hp: 4, city: 6, smashed: 0, boss, side: '' });
    const nameHTML = `<span class="names">${boss.parts.map(p => wordHTML({ parts: p })).join('')}</span>`;
    const sides = [['monster', 'Be the monster', 'Spell to smash the city.'], ['hero', 'Stop the monster', 'Spell to fire at it.']];
    if (S.side === 'hero') sides.reverse();
    G.show('boss', `<div class="fight"><div class="arena" id="arena">${ART.arenaBack()}</div></div>`,
      `<div class="bosshud">${backBtn()}
  <span class="plate" id="plate"><span class="you" id="you" hidden>You are</span><span class="bn">${nameHTML}</span><span class="hp" id="hp">${'<i class="on"></i>'.repeat(4)}</span></span>
  <span class="cityc" id="city" aria-label="Buildings standing">${Array.from({ length: 6 }, () => I.bldg(1)).join('')}</span>
  ${pill()}
</div>
<div class="bpanel" id="bpanel"><div class="hazard"></div>
  <div class="sidepick" id="sidepick"><span class="caption">Whose side are you on?</span>
    <div class="row">${sides.map((s, i) => `<button class="btn ${i ? '' : 'hot'} huge side" data-side="${s[0]}"><span>${s[1]}<small>${s[2]}</small></span></button>`).join('')}</div>
  </div>
</div>`);
    R.tok = G.tok;
    preloadRound(R.qs);
    AUDIO.preload(['m-' + boss.id]);
    $('#plate').classList.add('pop');

    // the monster rises while the side is picked
    const risen = (async () => {
      await FX.arena.mount($('#arena'), boss);
      if (!alive(R)) return;
      AUDIO.line('m-' + boss.id, boss.plain);
      await FX.arena.intro();
    })();
    const side = await new Promise(res => $$('#sidepick .side').forEach(b => b.onclick = () => { AUDIO.play('tap'); res(b.dataset.side); }));
    if (!alive(R)) return;
    R.side = side; S.side = side; STORE.save();
    const monster = side === 'monster';
    $('#you').hidden = !monster;
    $('#bpanel').innerHTML = `<div class="hazard"></div>
  <div class="col"><span class="caption">${monster ? 'Spell it to smash.' : 'Spell it to fire.'}</span><button class="btn yel" id="hear">${I.speaker} Hear it</button><button class="btn" id="slow">${I.slow} Slowly</button></div>
  <div class="mid"><div class="row" style="flex-wrap:nowrap;align-items:center"><div class="slots" id="slots"></div><button class="btn hot huge fire" id="check" style="margin-left:auto">${monster ? 'Smash!' : 'Fire!'}</button><button class="btn yel huge" id="next" hidden style="margin-left:auto">Next</button></div><div class="tiles" id="tiles"></div></div>
  <div class="foot"><span id="pips"></span><span class="say" id="say"></span><button class="btn small" id="sent" hidden style="margin-left:auto">In a sentence</button></div>`;
    const setHP = () => { $('#hp').innerHTML = Array.from({ length: 4 }, (_, i) => `<i class="${i < R.hp ? 'on' : ''}"></i>`).join(''); };
    const setCity = () => { $('#city').innerHTML = Array.from({ length: 6 }, (_, i) => I.bldg(i < R.city)).join(''); };
    const sayLine = t => { $('#say').textContent = t; };
    $('#pips').innerHTML = pips(6, R.res, 0);
    $$('#bpanel button').forEach(b => b.disabled = true);
    await risen;
    if (!alive(R)) return;
    $$('#bpanel button').forEach(b => b.disabled = false);

    const fireFrom = () => { const b = $('#check').getBoundingClientRect(), p = $('#bpanel').getBoundingClientRect(); return { x: b.left + b.width / 2, y: p.top - 8 }; };
    const finish = async () => {
      if (monster) {
        if (R.hp > 0 && R.smashed >= 4) await FX.arena.victory(); else await FX.arena.retreat();
      } else if (R.hp <= 0) await FX.arena.ko(); else await FX.arena.retreat();
      if (alive(R)) G.roundEnd(R);
    };
    const ask = () => {
      if (!alive(R)) return;
      if (R.i >= R.qs.length || R.hp <= 0 || (monster && R.city <= 0)) return finish();
      $('#pips').innerHTML = pips(R.qs.length, R.res, R.i);
      sayLine('Tap a box to take a tile back.');
      const q = R.qs[R.i];
      $('#next').hidden = true; $('#check').hidden = false; $('#check').disabled = false;
      spellPanel(R, q, {
        slots: $('#slots'), tiles: $('#tiles'), check: $('#check'), hear: $('#hear'), slow: $('#slow'), sent: $('#sent'),
        right: async first => {
          $('#check').disabled = true;
          R.combo = first ? R.combo + 1 : 0;
          G.answer(R, q, first, R.tries + 1);
          if (monster) {
            sayLine(first ? 'Flattened.' : 'Smashed.');
            const which = SMASH_ORDER[6 - R.city];
            R.city--; R.smashed++;
            if (first) { R.gained++; addChips(1); } // saved now; the chip flies once the building is down
            const at = await FX.arena.smash(which, { loot: true });
            if (!alive(R)) return;
            setCity();
            if (first) FX.flyChips(at || fireFrom(), centre($('#chipPill')), 1, () => { bumpChips(1); AUDIO.chip(); });
            R.i++;
            setTimeout(ask, 900);
            return;
          }
          R.hp--;
          sayLine(first ? 'Direct hit.' : 'Hit.');
          const from = fireFrom();
          await FX.arena.shoot(from, R.hp <= 0);
          if (!alive(R)) return;
          setHP();
          if (first) { R.gained++; addChips(1); const p = $('#chipPill'); FX.flyChips(from, centre(p), 1, () => { bumpChips(1); AUDIO.chip(); }); }
          R.i++;
          setTimeout(ask, R.hp <= 0 ? 300 : 1200);
        },
        wrong1: () => { sayLine('Missed. Swap the orange ones.'); AUDIO.play('roar', { rate: 1.3, vol: .35 }); },
        revealing: () => { $('#check').hidden = true; sayLine(monster ? 'The city hits back.' : 'It got through.'); },
        shown: async () => {
          G.answer(R, q, false, 2);
          R.combo = 0;
          $('#pips').innerHTML = pips(R.qs.length, R.res, R.i);
          if (monster) {
            R.hp--;
            await FX.arena.zap(R.hp <= 0);
            if (!alive(R)) return;
            setHP();
            if (R.hp <= 0) { R.i++; return ask(); }
          } else {
            const which = SMASH_ORDER[6 - R.city];
            R.city--;
            await FX.arena.smash(which);
            if (!alive(R)) return;
            setCity();
          }
          $('#next').hidden = false;
          $('#next').onclick = () => { AUDIO.stop(); AUDIO.play('tap'); R.i++; ask(); };
        },
      });
      setTimeout(() => { if (alive(R)) AUDIO.word(q.word); }, 400);
    };
    ask();
  }

  /* ================= Snipe the Pic ================= */
  function pictureWords() {
    const L = G.curLevel();
    let pool = L.words.filter(w => w.pic);
    if (pool.length < 3) { pool = W.levels.filter(l => !l.hidden).flatMap(l => l.words).filter(w => w.pic); toast('Using picture words for this game.'); }
    return pool;
  }
  function snipe() {
    const pool = pictureWords();
    const R = newRound('read', shuf(pool).slice(0, 5));
    G.show('read', `<div class="play"><div class="bgnight"></div>
  <div class="topbar">${backBtn()}<span class="title">Snipe the Pic</span><span id="pips"></span><span class="tright">${pill()}</span></div>
  <div class="body"><div class="board panel" id="board"></div></div></div>`);
    R.tok = G.tok;
    preloadRound(R.qs);
    const ask = () => {
      if (!alive(R)) return;
      if (R.i >= R.qs.length) return G.roundEnd(R);
      $('#pips').innerHTML = pips(5, R.res, R.i);
      const q = R.qs[R.i]; R.tries = 0;
      const opts = shuf([q, ...shuf(pool.filter(x => x.pic !== q.pic)).slice(0, 2)]);
      $('#board').innerHTML = `<div><span class="caption">Read it, then tap the picture.</span></div>
  <p class="bigword">${wordHTML(q)}</p>
  <div class="opts">${opts.map(o => `<button class="opt" data-w="${esc(o.word)}" aria-label="Picture">${o.pic}</button>`).join('')}</div>
  <div class="row"><button class="btn yel" id="help" hidden>${I.speaker} Hear the word</button><span class="say" id="say">Two shots. Make them count.</span><button class="btn yel big" id="next" hidden style="margin-left:auto">Next</button></div>`;
      $('#help').onclick = () => AUDIO.word(q.word);
      $$('.opt').forEach(b => b.onclick = () => {
        if (b.dataset.w === q.word) {
          $$('.opt').forEach(x => x.disabled = true);
          b.classList.add('right', 'pop');
          AUDIO.play('right'); const c = centre(b); FX.right(c.x, c.y);
          $('#say').className = 'say ok'; $('#say').textContent = `Sniped. That says ${q.word}.`;
          setTimeout(() => { if (alive(R)) AUDIO.word(q.word); }, 300);
          const first = R.tries === 0;
          if (first) payChip(R, b);
          G.answer(R, q, first, R.tries + 1);
          R.i++; setTimeout(ask, 1600);
        } else {
          b.classList.add('wrong'); b.disabled = true; R.tries++;
          AUDIO.play('wrong');
          $('#help').hidden = false;
          if (R.tries >= 2) {
            $$('.opt').forEach(x => { x.disabled = true; if (x.dataset.w === q.word) x.classList.add('right'); });
            $('#say').className = 'say no'; $('#say').innerHTML = `This one says ${wordHTML(q)}.`;
            R.shown = true;
            AUDIO.seq([300, () => AUDIO.word(q.word)]);
            G.answer(R, q, false, 2);
            $('#pips').innerHTML = pips(5, R.res, R.i);
            $('#next').hidden = false;
            $('#next').onclick = () => { AUDIO.play('tap'); R.i++; ask(); };
          } else { $('#say').className = 'say no'; $('#say').textContent = 'Not that one. One shot left.'; }
        }
      });
    };
    ask();
  }

  /* ================= Spot the Imposter ================= */
  function imposter() {
    const R = newRound('flip', shuf(W.D.flips).slice(0, 5).map(p => ({ pair: p, word: p[Math.random() * 2 | 0] })));
    G.show('flip', `<div class="play"><div class="bgnight"></div>
  <div class="topbar">${backBtn()}<span class="title">Spot the Imposter</span><span id="pips"></span><span class="tright">${pill()}</span></div>
  <div class="body"><div class="board panel" id="board"></div></div></div>`);
    R.tok = G.tok;
    preloadRound(R.qs.flatMap(q => q.pair));
    const ask = () => {
      if (!alive(R)) return;
      if (R.i >= R.qs.length) return G.roundEnd(R);
      $('#pips').innerHTML = pips(5, R.res, R.i);
      const q = R.qs[R.i]; R.tries = 0;
      const opts = shuf(q.pair);
      $('#board').innerHTML = `<div><span class="caption">Which word did you hear?</span></div>
  <div class="row"><button class="btn yel big" id="hear">${I.speaker} Hear it again</button></div>
  <div class="opts" style="grid-template-columns:repeat(2,minmax(0,1fr))">${opts.map(o => `<button class="opt wopt" data-w="${esc(o)}">${wordHTML(W.chunk(o))}</button>`).join('')}</div>
  <p class="say" id="say">One of these is a fake.</p>`;
      $('#hear').onclick = () => AUDIO.word(q.word);
      setTimeout(() => { if (alive(R)) AUDIO.word(q.word); }, 350);
      $$('.opt').forEach(b => b.onclick = () => {
        if (b.dataset.w === q.word) {
          $$('.opt').forEach(x => x.disabled = true);
          b.classList.add('right', 'pop');
          AUDIO.play('right'); const c = centre(b); FX.right(c.x, c.y);
          $('#say').className = 'say ok'; $('#say').textContent = `Spot on. ${q.word}.`;
          const first = R.tries === 0;
          if (first) payChip(R, b);
          G.answer(R, { word: q.word, parts: W.chunk(q.word).parts, tricky: [] }, first, R.tries + 1);
          R.i++; setTimeout(ask, 1500);
        } else {
          b.classList.add('wrong'); b.disabled = true; R.tries++;
          AUDIO.play('wrong');
          $('#say').className = 'say no'; $('#say').textContent = `That one says ${b.dataset.w}. Listen again.`;
          AUDIO.seq([200, () => AUDIO.word(b.dataset.w), 500, () => AUDIO.word(q.word)]);
        }
      });
    };
    ask();
  }

  /* ================= Villain Files =================
     Rescoped as case files (brief 12): js/files.js. The three stage 1 stories became files (game/villains/files.js). */
  function files() { FILES.open(); }

  /* ================= Brainrot Lab ================= */
  // What the Lab is for (brief 23): reading long made-up names by their chunks. A name he has never seen can't be guessed
  // from its first letters or its shape, so he has to work through every chunk to the very end. Rory's made-up creature
  // names force that: a root he knows (croc, trumpet) and an ending that doesn't help him guess (-ello, -issimo).
  const AN = [['shark', '🦈'], ['croc', '🐊'], ['frog', '🐸'], ['goat', '🐐'], ['crab', '🦀'], ['snail', '🐌'], ['duck', '🦆'], ['pig', '🐷'], ['squid', '🦑'], ['owl', '🦉'], ['mon.key', '🐒'], ['rab.bit', '🐇'], ['sloth', '🦥'], ['hip.po', '🦛']];
  const OB = [['ba.nan', '🍌'], ['pizz', '🍕'], ['rock.et', '🚀'], ['trum.pet', '🎺'], ['cheese', '🧀'], ['lem.on', '🍋'], ['car.rot', '🥕'], ['sock', '🧦'], ['spoon', '🥄'], ['drum', '🥁'], ['boot', '🥾'], ['toast', '🍞'], ['cup.cake', '🧁'], ['to.mat', '🍅'], ['chip', '🍟']];
  const OBW = r => { r = r.replace(/\./g, ''); return { pizz: 'pizza', banan: 'banana', tomat: 'tomato' }[r] || r; };
  const S1 = ['ino', 'ello', 'etto', 'ardo', 'ucci', 'oni'], S2 = ['ini', 'elli', 'oni', 'issimo', 'ella', 'ucci', 'ano'];
  const cap = x => x[0].toUpperCase() + x.slice(1);
  function part(root, suf) { const r = root.split('.'); const last = r[r.length - 1]; if (/e$/.test(last) && /^[aeiou]/.test(suf)) r[r.length - 1] = last.slice(0, -1); r[0] = cap(r[0]); return [...r, suf]; }
  function mk(a, o, s1, s2) { const w1 = part(AN[a][0], s1), w2 = part(OB[o][0], s2); return { a, o, s1, s2, w1, w2, name: w1.join('') + ' ' + w2.join('') }; }
  const rnd = n => Math.random() * n | 0;
  // drawn, not emoji (brief 13): the thing takes the place of one part of the animal (js/lab-art.js)
  const pic = (c, w = 260) => `<span class="cr">${LAB_ART.creature(c.a, c.o, w)}</span>`;
  const nameHTML = c => `<span class="names">${wordHTML({ parts: c.w1 })}${wordHTML({ parts: c.w2 })}</span>`;
  // the names in nicola's voice (Rory's pick, voice-1): each half recorded on its own (tools/brainrot_voice.py), played back to back
  const sayName = async (c, opts) => { await AUDIO.loadBank('brainrot/voice', 'nicola'); return AUDIO.halves([c.w1, c.w2].map(w => 'br-' + AUDIO.slug(w.join(''))), c.name, opts); };
  const N = AN.length * OB.length;

  /* ---------- the limit (23-15): ONE line. Rory picked 'words' (14:49) ----------
     'none': no limit. 'words': each week word he spells right first go today, in any other game,
     opens a jar, up to 3 a day. 'day3', 'day4': that many new jars a day. Making creatures, hearing their names and
     mending jars are never limited; only new jars are. Nothing new is saved: today's jars come from the jars' own dates,
     today's words from the log. */
  const LAB_LIMIT = 'words'; // Rory, 23-15 A, 3 Dec 14:49: "Earned by today's words, up to 3"
  const labToday = () => WEEK.today();
  function jarsAllowed(mode = LAB_LIMIT) {
    if (mode === 'day3') return 3;
    if (mode === 'day4') return 4;
    if (mode !== 'words') return Infinity;
    const day = labToday(), mine = new Set((WEEK.cur ? WEEK.cur.words : []).map(w => w.plain)), got = new Set();
    for (const e of STORE.readLog()) if (e[0].slice(0, 10) === day && e[3] && e[1] !== 'brain' && mine.has(e[2])) got.add(e[2]);
    return Math.min(3, got.size);
  }
  const jarsToday = () => STORE.zoo.filter(z => z.d === labToday() && !z.n).length;
  const jarsLeft = () => Math.max(0, jarsAllowed() - jarsToday());
  const fullLine = () => LAB_LIMIT === 'words' ? 'Spell a week word right first go to open a jar.' : 'No more new jars today. More tomorrow.';

  /* ---------- cracks (23-17): a jar cracks a few days after it's bottled, and finding its name again mends it ----------
     Each jar keeps d (the day it was bottled or last mended) and n (times mended): its next crack waits 3 days, then
     7, 14 and 30. Never more than 3 cracked at once, and no more than 3 mended a day, so it can't become a chore.
     A cracked jar keeps its creature; nothing is ever lost here (23-19: only a jar he puts up in a battle). */
  const GAP = [3, 7, 14, 30];
  const days = (from, to) => Math.round((Date.UTC(+to.slice(0, 4), +to.slice(5, 7) - 1, +to.slice(8, 10)) - Date.UTC(+from.slice(0, 4), +from.slice(5, 7) - 1, +from.slice(8, 10))) / 864e5);
  function crackedJars() {
    const day = labToday(), zoo = STORE.zoo;
    const mended = zoo.filter(z => z.n > 0 && z.d === day).length;
    const due = zoo.filter(z => z.d && days(z.d, day) >= GAP[Math.min(z.n || 0, GAP.length - 1)])
      .sort((p, q) => (days(q.d, day) - GAP[Math.min(q.n || 0, 3)]) - (days(p.d, day) - GAP[Math.min(p.n || 0, 3)]));
    return new Set(due.slice(0, Math.max(0, 3 - mended)));
  }

  /* ---------- hear it, find it written (23-14), harder as the shelves fill (23-16) ----------
     Nobody listens to him: the creature says its name, and he finds it written among four real Lab names, each one
     chunk different. The four get closer as he fills jars: a whole word different (1 to 50), then an ending (51 to
     120), then endings that look and sound alike, on the longer names (121 to 210). Never a misspelling. */
  const LIKE1 = { ino: ['oni', 'etto'], oni: ['ino', 'ardo'], ello: ['etto', 'ino'], etto: ['ello', 'ardo'], ardo: ['oni', 'etto'], ucci: ['ello', 'ino'] };
  const LIKE2 = { ini: ['oni', 'elli'], oni: ['ini', 'ano'], elli: ['ella', 'ini'], ella: ['elli', 'ano'], ano: ['oni', 'ella'], ucci: ['ini', 'issimo'], issimo: ['ini', 'ucci'] };
  const ROOTA = { 0: [5, 8, 12], 1: [4, 2], 2: [1, 3], 3: [2, 6], 4: [1, 5], 5: [0, 12], 6: [3, 7], 7: [6, 9], 8: [0, 5], 9: [7, 6], 10: [11, 13], 11: [10, 13], 12: [5, 0], 13: [10, 11] };
  const ROOTO = { 0: [5, 13], 1: [10, 2], 2: [3, 6], 3: [2, 6], 4: [14, 7], 5: [0, 6], 6: [2, 5], 7: [8, 10], 8: [7, 10], 9: [10, 1], 10: [9, 7], 11: [13, 4], 12: [0, 13], 13: [11, 0], 14: [4, 7] };
  const tier = () => STORE.zoo.length < 50 ? 1 : STORE.zoo.length < 120 ? 2 : 3;
  const other = (list, not) => { const l = list.filter(x => x !== not); return l[rnd(l.length)]; };
  function lookalikes(c, t = tier()) {
    const pickA = () => t === 3 ? ROOTA[c.a][rnd(ROOTA[c.a].length)] : other([...AN.keys()], c.a);
    const pickO = () => t === 3 ? ROOTO[c.o][rnd(ROOTO[c.o].length)] : other([...OB.keys()], c.o);
    const s1 = () => t === 3 ? LIKE1[c.s1][rnd(2)] : other(S1, c.s1), s2 = () => t === 3 ? LIKE2[c.s2][rnd(2)] : other(S2, c.s2);
    const ways = t === 1 ? [() => mk(pickA(), c.o, c.s1, c.s2), () => mk(c.a, pickO(), c.s1, c.s2), () => mk(pickA(), c.o, c.s1, c.s2)]
      : [() => mk(c.a, c.o, s1(), c.s2), () => mk(c.a, c.o, c.s1, s2()), () => (rnd(2) ? mk(pickA(), c.o, c.s1, c.s2) : mk(c.a, pickO(), c.s1, c.s2))]; // at 3, a root that looks alike
    const out = [c], seen = new Set([c.name]);
    for (const way of ways) for (let k = 0; k < 20; k++) { const x = way(); if (!seen.has(x.name)) { seen.add(x.name); out.push(x); break; } }
    while (out.length < 4) { const x = mk(rnd(AN.length), c.o, c.s1, c.s2); if (!seen.has(x.name)) { seen.add(x.name); out.push(x); } }
    return shuf(out);
  }
  // the check, drawn into box: Hear it again, the four names, and what Gully says. done({ right, first, tries })
  function findIt(box, c, { ask = 'Which name did you hear?', onRight, done } = {}) {
    const four = lookalikes(c);
    let tries = 0;
    box.innerHTML = `<div class="find"><div class="row"><button class="btn yel" id="hearAgain">${I.speaker} Hear it again</button></div>
  <p class="findq">${esc(ask)}</p>
  <div class="opts nm4">${four.map(x => `<button class="opt wopt nm" data-k="${x === c ? 1 : 0}">${nameHTML(x)}</button>`).join('')}</div>
  <p class="say" id="fsay">Each one is a chunk different. Read every chunk to the very end.</p></div>`;
    const say = (t, k = '') => { const s = box.querySelector('#fsay'); s.className = 'say' + (k ? ' ' + k : ''); s.textContent = t; };
    box.querySelector('#hearAgain').onclick = () => sayName(c, { slow: tries > 0 });
    box.querySelectorAll('.nm').forEach(b => b.onclick = () => {
      if (b.dataset.k === '1') {
        box.querySelectorAll('.nm').forEach(x => x.disabled = true);
        b.classList.add('right', 'pop'); AUDIO.play('right'); const p = centre(b); FX.right(p.x, p.y);
        if (onRight) say(onRight(tries === 0), 'ok');
        done({ right: true, first: tries === 0, tries: tries + 1, el: b });
        return;
      }
      tries++; b.classList.add('wrong'); b.disabled = true; AUDIO.play('wrong');
      if (tries >= 2) {
        box.querySelectorAll('.nm').forEach(x => { x.disabled = true; if (x.dataset.k === '1') x.classList.add('right'); });
        say(`This one is ${c.name}.`, 'no');
        setTimeout(() => sayName(c, { slow: true }), 300);
        done({ right: false, first: false, tries: 2, el: b });
      } else { say('Not that one. Listen again, and read every chunk.', 'no'); setTimeout(() => sayName(c, { slow: true }), 300); }
    });
    setTimeout(() => { if (box.isConnected) sayName(c); }, 250);
  }
  // bottle a creature: a new pair is a new jar (if a jar is left today), the same pair with new endings renames its jar
  function bottle(c) {
    const at = STORE.zoo.findIndex(z => z.a === c.a && z.o === c.o);
    if (at >= 0) {
      if (mk(c.a, c.o, STORE.zoo[at].s1, STORE.zoo[at].s2).name === c.name) return 'Already in the Zoo.';
      Object.assign(STORE.zoo[at], { s1: c.s1, s2: c.s2 }); STORE.saveZoo(); return `Same jar, new name: ${c.name}.`;
    }
    // no jar left (brief 25-1): the line is true to the day (3 bottled: done), and the round's end opens the jar card
    if (!jarsLeft()) { noJar = true; return `Right. ${jarsAllowed() >= 3 ? 'That’s 3 new jars today.' : fullLine()}`; }
    STORE.zoo = [{ a: c.a, o: c.o, s1: c.s1, s2: c.s2, d: labToday(), n: 0 }, ...STORE.zoo]; STORE.saveZoo();
    return `Bottled. ${c.name} joins the Zoo.`;
  }
  /* ---------- where jars come from (brief 25-1, Rory's photo of 4 Dec: "where do I go to spell the word right?") ----------
     A card in the leave card's look (brief 20) with the places a week word is spelled, never just a note: Load out (when
     a slot is ready) and Rampage, or the story first. The back arrow and Escape close it (its Not now is data-no). The
     "New jars today" pill opens it too. Nothing new is saved. */
  let noJar = false; // a find in Read the creatures that couldn't be bottled: no jar left today
  function jarCard() {
    if (document.getElementById('jarBox')) return;
    const allowed = jarsAllowed(), left = jarsLeft(), more = allowed < 3, story = !WEEK.cur || WEEK.storyDone();
    const ready = story && window.POWERS ? POWERS.ready() : 0;
    const title = left ? `${left} new jar${left === 1 ? '' : 's'} to open today.` : more ? 'Jars open with this week’s words.' : 'That’s 3 new jars today.';
    const line = more ? 'Each week word you spell right first go today opens a jar. Up to 3 a day.' : 'More tomorrow.';
    const goes = !more ? '' : !story ? '<button class="btn hot big" id="jarRead" type="button">Read the story</button>'
      : `${ready ? `<button class="btn yel big lo-end" id="jarLoad" type="button">Load out <small>${ready} ready</small></button>` : ''}<button class="btn hot big" id="jarRp" type="button">Rampage</button>`;
    const box = document.createElement('div');
    box.className = 'navdim jarbox'; box.id = 'jarBox';
    box.innerHTML = `<div class="navcard" role="dialog" aria-label="${esc(title)}"><span class="cf" aria-hidden="true">${ART.gully(150, '172 16 180 116')}</span><span class="ct"><b>${esc(title)}</b><span>${esc(line)}</span></span>
  <span class="cb">${goes}<button class="btn big" id="jarNo" type="button" data-no>${more ? 'Not now' : 'OK'}</button></span></div>`;
    document.body.appendChild(box);
    const behind = [...document.body.children].filter(el => el !== box && !/^(SCRIPT|STYLE|NOSCRIPT)$/.test(el.tagName) && !el.inert && el.id !== 'back');
    behind.forEach(el => { el.inert = true; });
    const close = () => { box.remove(); behind.forEach(el => { el.inert = false; }); };
    const go = f => () => { close(); AUDIO.play('whoosh'); f(); };
    box.querySelector('#jarNo').onclick = () => { AUDIO.play('tap'); close(); };
    box.addEventListener('click', e => { if (e.target === box) { AUDIO.play('tap'); close(); } });
    if (box.querySelector('#jarRead')) box.querySelector('#jarRead').onclick = go(() => STORY.open());
    if (box.querySelector('#jarLoad')) box.querySelector('#jarLoad').onclick = go(() => LOADOUT.open());
    if (box.querySelector('#jarRp')) box.querySelector('#jarRp').onclick = go(() => NAV.away('rampage.html'));
  }
  function mend(j) { Object.assign(j, { d: labToday(), n: (j.n || 0) + 1 }); STORE.saveZoo(); }
  // a crack across a jar's glass: ink, with a pale edge (its colours are the Lab's tokens, in lab.css)
  const CRACK = '<svg class="crack" viewBox="0 0 100 120" aria-hidden="true"><path class="ci" d="M20 30L38 46L30 58L52 70L46 84L66 96M38 46L50 40M52 70L64 66"/><path class="ce" d="M20 30L38 46L30 58L52 70L46 84L66 96"/></svg>';

  function labHome() {
    const L = { a: 0, o: 0, s1: S1[0], s2: S2[0] };
    G.show('lab', `<div class="play"><div class="bgnight"></div>
  <div class="topbar">${backBtn()}<span class="title">Brainrot Lab</span><span class="tright" style="margin-left:auto">${LAB_LIMIT !== 'none' ? '<button class="jtoday" id="jtoday" type="button"></button>' : ''}${pill()}</span></div>
  <div class="body"><div class="board panel" id="board"></div></div></div>`);
    NAV.here('lab', null, () => G.home()); // a step from the home (brief 20)
    // the board is drawn once; a tap on a picker redraws only the creature on the bench, and saving redraws only the Zoo
    // (redrawing every drawing on each tap kept the iPad busy painting, and held up the second half of the name)
    $('#board').innerHTML = `<div class="row"><button class="btn hot big" id="readC">Read the creatures</button><span class="hint">Five creatures. Hear each name, then find it.</span></div>
  <p class="sect">Invent a creature</p>
  <div class="labbox panel" id="bench"></div>
  <p class="hint">Pick an animal, a thing and two endings.</p>
  <div class="pickrow" id="pa">${AN.map((x, i) => `<button class="lv" data-i="${i}" aria-pressed="${i === L.a}"><span class="lic">${LAB_ART.animal(i, 46)}</span>${esc(x[0].replace(/\./g, ''))}</button>`).join('')}</div>
  <div class="pickrow" id="s1">${S1.map(x => `<button class="lv" data-v="${x}" aria-pressed="${x === L.s1}">-${x}</button>`).join('')}</div>
  <div class="pickrow" id="po">${OB.map((x, i) => `<button class="lv" data-i="${i}" aria-pressed="${i === L.o}"><span class="lic tic">${LAB_ART.thing(i, 30)}</span>${esc(OBW(x[0]))}</button>`).join('')}</div>
  <div class="pickrow" id="s2">${S2.map(x => `<button class="lv" data-v="${x}" aria-pressed="${x === L.s2}">-${x}</button>`).join('')}</div>
  <div id="zooBox"></div>`;
    const press = (row, on) => $$(`#${row} .lv`).forEach(b => b.setAttribute('aria-pressed', String(on(b))));
    const jtoday = () => { const t = $('#jtoday'); if (t) { t.textContent = jarsAllowed() === Infinity ? '' : `New jars today: ${jarsLeft()}`; t.onclick = () => { AUDIO.play('tap'); jarCard(); }; } };
    // the bench: the creature, its name to read out loud and hear, and Bottle it (which hides the name and asks for it)
    const bench = () => {
      const c = mk(L.a, L.o, L.s1, L.s2);
      $('#bench').innerHTML = `${pic(c)}<div id="benchR"><p class="bname">${nameHTML(c)}</p><p class="hint">Read it out loud. Check it. Then bottle it.</p><div class="row" style="margin-top:10px"><button class="btn yel" id="hearC">${I.speaker} Check</button><button class="btn" id="saveC">Bottle it</button></div></div>`;
      press('pa', b => +b.dataset.i === L.a); press('po', b => +b.dataset.i === L.o); press('s1', b => b.dataset.v === L.s1); press('s2', b => b.dataset.v === L.s2);
      $('#hearC').onclick = () => sayName(c);
      $('#saveC').onclick = () => {
        const at = STORE.zoo.findIndex(z => z.a === c.a && z.o === c.o);
        if (at >= 0 && mk(c.a, c.o, STORE.zoo[at].s1, STORE.zoo[at].s2).name === c.name) return toast('Already in the Zoo.');
        if (at < 0 && !jarsLeft()) { AUDIO.play('back'); return jarCard(); }
        AUDIO.play('tap');
        findIt($('#benchR'), c, { onRight: () => bottle(c), done: r => {
          G.answer({ res: [], log: [], i: 0, g: 'brain' }, { word: c.name, parts: [...c.w1, ...c.w2], tricky: [] }, r.first, r.tries);
          if (r.right) zooDraw();
          setTimeout(() => { if ($('#benchR')) bench(); }, r.right ? 2200 : 3200);
        } });
      };
    };
    // My Zoo: a jar each, cracked ones marked; a tap says the name, or on a cracked jar, asks for it to mend it
    const zooDraw = () => {
      const zoo = STORE.zoo, cracked = crackedJars();
      $('#zooBox').innerHTML = `<p class="sect zoohead"><b>MY ZOO</b><span>${zoo.length} of ${N} found</span>${cracked.size ? `<span class="cracks">${cracked.size} cracked. Tap one to mend it.</span>` : ''}</p>${zoo.length ? '' : '<p class="hint">The Zoo is empty. Suspiciously empty.</p>'}
  <div class="jars">${zoo.map((z, i) => { const c2 = mk(z.a, z.o, z.s1, z.s2), k = cracked.has(z); return `<button class="jar${k ? ' cracked' : ''}" data-z="${i}" aria-label="${esc(c2.name)}${k ? ', cracked' : ''}"><span class="jg">${LAB_ART.jar(LAB_ART.creature(c2.a, c2.o, 240, '', true), 150)}${k ? CRACK : ''}</span>${nameHTML(c2)}</button>`; }).join('')}</div>`;
      // empty jars wait to the end of the last shelf (a whole shelf of them when it's full)
      const jars = $('.jars'), cols = getComputedStyle(jars).gridTemplateColumns.split(' ').length || 1;
      const left = zoo.length < N ? (cols - zoo.length % cols) % cols || cols : 0;
      jars.insertAdjacentHTML('beforeend', Array.from({ length: left }, () => `<div class="jar empty" aria-hidden="true">${LAB_ART.jar(null, 150)}<span class="q">?</span></div>`).join(''));
      $$('[data-z]').forEach(b => b.onclick = () => {
        const z = STORE.zoo[+b.dataset.z], c2 = mk(z.a, z.o, z.s1, z.s2);
        if (!b.classList.contains('cracked')) return sayName(c2);
        // mend it: the bench shows the cracked creature, and asks for its name
        AUDIO.play('tap');
        $('#bench').innerHTML = `${pic(c2)}<div id="benchR"></div>`;
        $('#bench').scrollIntoView({ block: 'nearest', behavior: G.calm() ? 'auto' : 'smooth' });
        findIt($('#benchR'), c2, { ask: 'Mend it: which name did you hear?', onRight: () => { mend(z); return `Mended. ${c2.name} is back on the shelf.`; }, done: r => {
          G.answer({ res: [], log: [], i: 0, g: 'brain' }, { word: c2.name, parts: [...c2.w1, ...c2.w2], tricky: [] }, r.first, r.tries);
          if (r.right) zooDraw();
          setTimeout(() => { if ($('#benchR')) bench(); }, r.right ? 2200 : 3200);
        } });
      });
      jtoday();
    };
    $('#readC').onclick = () => { AUDIO.play('whoosh'); labRead(); };
    $('#pa').onclick = e => { const b = e.target.closest('[data-i]'); if (b) { L.a = +b.dataset.i; AUDIO.play('tap'); bench(); } };
    $('#po').onclick = e => { const b = e.target.closest('[data-i]'); if (b) { L.o = +b.dataset.i; AUDIO.play('tap'); bench(); } };
    $('#s1').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { L.s1 = b.dataset.v; AUDIO.play('tap'); bench(); } };
    $('#s2').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { L.s2 = b.dataset.v; AUDIO.play('tap'); bench(); } };
    bench(); zooDraw();
  }
  // Read the creatures: five creatures he hasn't bottled yet (on the longer names once the shelves are well filled),
  // each says its name and he finds it written. Right first go: a chip, and it's bottled; right second go: bottled.
  function wild(n) {
    const have = new Set(STORE.zoo.map(z => z.a + '-' + z.o)), long = (a, o) => /\./.test(AN[a][0]) || /\./.test(OB[o][0]);
    let free = [];
    for (let a = 0; a < AN.length; a++) for (let o = 0; o < OB.length; o++) if (!have.has(a + '-' + o)) free.push([a, o]);
    if (tier() === 3 && free.some(([a, o]) => long(a, o))) free = shuf(free).sort((p, q) => long(q[0], q[1]) - long(p[0], p[1]));
    else free = shuf(free);
    const out = free.slice(0, n).map(([a, o]) => mk(a, o, S1[rnd(S1.length)], S2[rnd(S2.length)]));
    while (out.length < n) out.push(mk(rnd(AN.length), rnd(OB.length), S1[rnd(S1.length)], S2[rnd(S2.length)])); // a full Zoo: practice
    return out;
  }
  function labRead() {
    const R = newRound('brain', wild(5));
    noJar = false;
    G.show('lab', `<div class="play"><div class="bgnight"></div>
  <div class="topbar">${backBtn()}<span class="title">Brainrot Lab</span><span id="pips"></span><span class="tright">${pill()}</span></div>
  <div class="body"><div class="board panel" id="board"></div></div></div>`);
    R.tok = G.tok;
    // a step up from the Lab, and a round from the first name to its round end (brief 20)
    NAV.here('labround', 'lab', () => labHome());
    NAV.round(true, { pause: () => AUDIO.stop() });
    const ask = () => {
      if (!alive(R)) return;
      if (R.i >= R.qs.length) {
        G.roundEnd(R);
        // a find that couldn't be bottled: over the end card, where jars come from (brief 25-1)
        if (noJar && jarsAllowed() < 3) setTimeout(() => { if (G.screen === 'end') jarCard(); }, 1400);
        return;
      }
      $('#pips').innerHTML = pips(5, R.res, R.i);
      const q = R.qs[R.i]; R.tries = 0;
      $('#board').innerHTML = `<div class="labbox panel lab-find">${pic(q, 300)}<div id="findBox"></div></div>
  <div class="row"><button class="btn yel big" id="next" hidden style="margin-left:auto">Next</button></div>`;
      // a full Zoo makes these practice: a pair he has is only named, never renamed
      findIt($('#findBox'), q, { onRight: () => STORE.zoo.some(z => z.a === q.a && z.o === q.o) ? `Correct. It's ${q.name}.` : bottle(q), done: r => {
        if (!alive(R)) return;
        if (r.right && r.first) payChip(R, r.el);
        if (!r.right) R.shown = true;
        G.answer(R, { word: q.name, parts: [...q.w1, ...q.w2], tricky: [] }, r.first, r.tries);
        if (r.right) { R.i++; setTimeout(ask, 1700); return; } // (the old round's 1.6 s, and a moment to read "Bottled")
        $('#pips').innerHTML = pips(5, R.res, R.i);
        $('#next').hidden = false;
        $('#next').onclick = () => { AUDIO.play('tap'); R.i++; ask(); };
      } });
    };
    ask();
  }

  // for the checks (tools/lab_v2_check.cjs): the Lab's own rules, to try them without playing every case
  window.GAMES.lab = { mk, lookalikes, tier, cracked: crackedJars, allowed: jarsAllowed, left: jarsLeft, wild, GAP, LIMIT: LAB_LIMIT, S1, S2, AN: AN.length, OB: OB.length };

  function start(g) {
    ({ spell: spellStrike, boss: monsterAttack, read: snipe, flip: imposter, story: files, lab: labHome, brain: labRead })[g]();
  }
  window.GAMES.start = start;
})();
