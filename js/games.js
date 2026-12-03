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

  /* ================= Villain Files ================= */
  function files() {
    G.show('story', `<div class="play"><div class="bgnight"></div>
  <div class="topbar">${backBtn()}<span class="title">Villain Files</span><span class="tright" style="margin-left:auto">${pill()}</span></div>
  <div class="body"><div class="board panel"><div><span class="caption">Pick a file.</span></div>
  <div class="storylist">${W.D.stories.map((s, i) => `<button class="card" data-st="${i}"><span class="ic">${ART.CARD.story}</span><b>${esc(s.title)}</b><span class="tag">${s.lines.length} lines</span></button>`).join('')}</div></div></div></div>`);
    $$('[data-st]').forEach(b => b.onclick = () => { AUDIO.play('whoosh'); story(+b.dataset.st); });
  }
  function story(si) {
    const st = W.D.stories[si];
    G.show('story', `<div class="play"><div class="bgnight"></div>
  <div class="topbar"><button class="btn sq" id="toFiles" aria-label="Back to the stories">${I.back}</button><span class="title">${esc(st.title)}</span><span class="tright" style="margin-left:auto">${pill()}</span></div>
  <div class="body"><div class="board panel">
    <div class="row"><button class="btn yel" id="readMe">${I.speaker} Read it to me</button><button class="btn" id="stop">Stop</button><button class="btn" id="prev" aria-label="Back a line">${I.back}</button><button class="btn" id="nxt">Next line</button><button class="btn hot" id="done" style="margin-left:auto">I read it!</button></div>
    <p class="hint">Tap a word to hear it. <b>Next line</b> moves the yellow bar.</p>
    <div class="story" id="story">${st.lines.map((s, i) => `<span class="s" data-i="${i}">${s.split(' ').map(w => `<span class="w">${esc(w)}</span>`).join(' ')}</span>`).join(' ')}</div>
  </div></div></div>`);
    const tok = G.tok;
    $('#toFiles').onclick = () => { AUDIO.play('tap'); files(); };
    AUDIO.preload(st.lines.map((_, i) => `st${si}-${i}`));
    let cur = 0;
    const ss = $$('#story .s');
    const hl = i => { cur = Math.max(0, Math.min(ss.length - 1, i)); ss.forEach((s, k) => s.classList.toggle('hl', k === cur)); };
    hl(0);
    $$('#story .w').forEach(w => w.onclick = e => {
      e.stopPropagation();
      AUDIO.stop();
      w.classList.add('tap'); setTimeout(() => w.classList.remove('tap'), 600);
      AUDIO.word(W.storyWord(w.textContent));
    });
    $('#nxt').onclick = () => { AUDIO.play('tap'); hl(cur + 1); };
    $('#prev').onclick = () => { AUDIO.play('tap'); hl(cur - 1); };
    $('#readMe').onclick = () => {
      const steps = [];
      for (let i = cur; i < st.lines.length; i++) steps.push(() => hl(i), () => AUDIO.line(`st${si}-${i}`, st.lines[i]), 350);
      AUDIO.seq(steps);
    };
    $('#stop').onclick = () => AUDIO.stop();
    $('#done').onclick = async () => {
      $('#done').disabled = true;
      AUDIO.stop(); AUDIO.play('win'); STORE.stamp();
      STORE.logAnswer('story', st.title, true, 1);
      addChips(3);
      const from = centre($('#done')), to = centre($('#chipPill'));
      await FX.flyChips(from, to, 3, () => { bumpChips(1); AUDIO.chip(); });
      toast('Case closed. Three chips.');
      setTimeout(() => { if (G.tok === tok) G.home(); }, 1200);
    };
  }

  /* ================= Brainrot Lab ================= */
  // Rory's made-up creature names: they force real decoding, not guessing from memory
  const AN = [['shark', '🦈'], ['croc', '🐊'], ['frog', '🐸'], ['goat', '🐐'], ['crab', '🦀'], ['snail', '🐌'], ['duck', '🦆'], ['pig', '🐷'], ['squid', '🦑'], ['owl', '🦉'], ['mon.key', '🐒'], ['rab.bit', '🐇'], ['sloth', '🦥'], ['hip.po', '🦛']];
  const OB = [['ba.nan', '🍌'], ['pizz', '🍕'], ['rock.et', '🚀'], ['trum.pet', '🎺'], ['cheese', '🧀'], ['lem.on', '🍋'], ['car.rot', '🥕'], ['sock', '🧦'], ['spoon', '🥄'], ['drum', '🥁'], ['boot', '🥾'], ['toast', '🍞'], ['cup.cake', '🧁'], ['to.mat', '🍅'], ['chip', '🍟']];
  const OBW = r => { r = r.replace(/\./g, ''); return { pizz: 'pizza', banan: 'banana', tomat: 'tomato' }[r] || r; };
  const S1 = ['ino', 'ello', 'etto', 'ardo', 'ucci', 'oni'], S2 = ['ini', 'elli', 'oni', 'issimo', 'ella', 'ucci', 'ano'];
  const cap = x => x[0].toUpperCase() + x.slice(1);
  function part(root, suf) { const r = root.split('.'); const last = r[r.length - 1]; if (/e$/.test(last) && /^[aeiou]/.test(suf)) r[r.length - 1] = last.slice(0, -1); r[0] = cap(r[0]); return [...r, suf]; }
  function mk(a, o, s1, s2) { const w1 = part(AN[a][0], s1), w2 = part(OB[o][0], s2); return { a, o, s1, s2, w1, w2, name: w1.join('') + ' ' + w2.join('') }; }
  function combo() { const r = n => Math.random() * n | 0; return mk(r(AN.length), r(OB.length), S1[r(S1.length)], S2[r(S2.length)]); }
  // drawn, not emoji (brief 13): the thing takes the place of one part of the animal (js/lab-art.js)
  const pic = (c, w = 260) => `<span class="cr">${LAB_ART.creature(c.a, c.o, w)}</span>`;
  const nameHTML = c => `<span class="names">${wordHTML({ parts: c.w1 })}${wordHTML({ parts: c.w2 })}</span>`;
  // the names in nicola's voice (Rory's pick, voice-1): each half recorded on its own (tools/brainrot_voice.py), played back to back
  const sayName = async (c, opts) => { await AUDIO.loadBank('brainrot/voice', 'nicola'); return AUDIO.halves([c.w1, c.w2].map(w => 'br-' + AUDIO.slug(w.join(''))), c.name, opts); };

  function labHome() {
    const L = { a: 0, o: 0, s1: S1[0], s2: S2[0] };
    G.show('lab', `<div class="play"><div class="bgnight"></div>
  <div class="topbar">${backBtn()}<span class="title">Brainrot Lab</span><span class="tright" style="margin-left:auto">${pill()}</span></div>
  <div class="body"><div class="board panel" id="board"></div></div></div>`);
    const N = AN.length * OB.length;
    // the board is drawn once; a tap on a picker redraws only the creature on the bench, and saving redraws only the Zoo
    // (redrawing every drawing on each tap kept the iPad busy painting, and held up the second half of the name)
    $('#board').innerHTML = `<div class="row"><button class="btn hot big" id="readC">Read the creatures</button><span class="hint">Five cursed names. Find each one.</span></div>
  <p class="sect">Invent a creature</p>
  <div class="labbox panel" id="bench"></div>
  <p class="hint">Pick an animal, a thing and two endings.</p>
  <div class="pickrow" id="pa">${AN.map((x, i) => `<button class="lv" data-i="${i}" aria-pressed="${i === L.a}"><span class="lic">${LAB_ART.animal(i, 46)}</span>${esc(x[0].replace(/\./g, ''))}</button>`).join('')}</div>
  <div class="pickrow" id="s1">${S1.map(x => `<button class="lv" data-v="${x}" aria-pressed="${x === L.s1}">-${x}</button>`).join('')}</div>
  <div class="pickrow" id="po">${OB.map((x, i) => `<button class="lv" data-i="${i}" aria-pressed="${i === L.o}"><span class="lic tic">${LAB_ART.thing(i, 30)}</span>${esc(OBW(x[0]))}</button>`).join('')}</div>
  <div class="pickrow" id="s2">${S2.map(x => `<button class="lv" data-v="${x}" aria-pressed="${x === L.s2}">-${x}</button>`).join('')}</div>
  <div id="zooBox"></div>`;
    const press = (row, on) => $$(`#${row} .lv`).forEach(b => b.setAttribute('aria-pressed', String(on(b))));
    const bench = () => {
      const c = mk(L.a, L.o, L.s1, L.s2);
      $('#bench').innerHTML = `${pic(c)}<div><p class="bname">${nameHTML(c)}</p><p class="hint">Read it out loud. Then check.</p><div class="row" style="margin-top:10px"><button class="btn yel" id="hearC">${I.speaker} Check</button><button class="btn" id="saveC">Save to my Zoo</button></div></div>`;
      press('pa', b => +b.dataset.i === L.a); press('po', b => +b.dataset.i === L.o); press('s1', b => b.dataset.v === L.s1); press('s2', b => b.dataset.v === L.s2);
      $('#hearC').onclick = () => sayName(c);
      $('#saveC').onclick = () => {
        // a jar for each animal-and-thing pair (Rory, 13-3): the endings change the name, not the jar
        const at = STORE.zoo.findIndex(z => z.a === L.a && z.o === L.o);
        if (at >= 0 && mk(L.a, L.o, STORE.zoo[at].s1, STORE.zoo[at].s2).name === c.name) return toast('Already in the Zoo.');
        if (at >= 0) { STORE.zoo[at] = { a: L.a, o: L.o, s1: L.s1, s2: L.s2 }; STORE.saveZoo(); AUDIO.play('tap'); toast(`Same jar, new name: ${c.name}.`); return zooDraw(); }
        STORE.zoo = [{ a: L.a, o: L.o, s1: L.s1, s2: L.s2 }, ...STORE.zoo]; STORE.saveZoo();
        AUDIO.play('right'); addChips(1); toast(`${c.name} joins the Zoo. One chip.`); zooDraw();
      };
    };
    const zooDraw = () => {
      const zoo = STORE.zoo;
      $('#zooBox').innerHTML = `<p class="sect zoohead"><b>MY ZOO</b><span>${zoo.length} of ${N} found</span></p>${zoo.length ? '' : '<p class="hint">The Zoo is empty. Suspiciously empty.</p>'}
  <div class="jars">${zoo.map((z, i) => { const c2 = mk(z.a, z.o, z.s1, z.s2); return `<button class="jar" data-z="${i}" aria-label="${esc(c2.name)}">${LAB_ART.jar(LAB_ART.creature(c2.a, c2.o, 240, '', true), 150)}${nameHTML(c2)}</button>`; }).join('')}</div>`;
      // empty jars wait to the end of the last shelf (a whole shelf of them when it's full)
      const jars = $('.jars'), cols = getComputedStyle(jars).gridTemplateColumns.split(' ').length || 1;
      const left = zoo.length < N ? (cols - zoo.length % cols) % cols || cols : 0;
      jars.insertAdjacentHTML('beforeend', Array.from({ length: left }, () => `<div class="jar empty" aria-hidden="true">${LAB_ART.jar(null, 150)}<span class="q">?</span></div>`).join(''));
      $$('[data-z]').forEach(b => b.onclick = () => { const z = STORE.zoo[+b.dataset.z]; sayName(mk(z.a, z.o, z.s1, z.s2)); });
    };
    $('#readC').onclick = () => { AUDIO.play('whoosh'); labRead(); };
    $('#pa').onclick = e => { const b = e.target.closest('[data-i]'); if (b) { L.a = +b.dataset.i; AUDIO.play('tap'); bench(); } };
    $('#po').onclick = e => { const b = e.target.closest('[data-i]'); if (b) { L.o = +b.dataset.i; AUDIO.play('tap'); bench(); } };
    $('#s1').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { L.s1 = b.dataset.v; AUDIO.play('tap'); bench(); } };
    $('#s2').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { L.s2 = b.dataset.v; AUDIO.play('tap'); bench(); } };
    bench(); zooDraw();
  }
  function labRead() {
    const R = newRound('brain', Array.from({ length: 5 }, combo));
    G.show('lab', `<div class="play"><div class="bgnight"></div>
  <div class="topbar"><button class="btn sq" id="toLab" aria-label="Back to the Lab">${I.back}</button><span class="title">Brainrot Lab</span><span id="pips"></span><span class="tright">${pill()}</span></div>
  <div class="body"><div class="board panel" id="board"></div></div></div>`);
    R.tok = G.tok;
    $('#toLab').onclick = () => { AUDIO.play('tap'); labHome(); };
    const ask = () => {
      if (!alive(R)) return;
      if (R.i >= R.qs.length) return G.roundEnd(R);
      $('#pips').innerHTML = pips(5, R.res, R.i);
      const q = R.qs[R.i]; R.tries = 0;
      let o1, a2;
      do { o1 = Math.random() * OB.length | 0; } while (o1 === q.o);
      do { a2 = Math.random() * AN.length | 0; } while (a2 === q.a);
      const opts = shuf([q, { a: q.a, o: o1 }, { a: a2, o: q.o }]);
      $('#board').innerHTML = `<div><span class="caption">Read the name. Which creature is it?</span></div>
  <p class="bname">${nameHTML(q)}</p>
  <div class="opts">${opts.map((o, i) => `<button class="opt crw" data-k="${o === q ? 1 : 0}" aria-label="Creature ${i + 1}">${pic(o)}</button>`).join('')}</div>
  <div class="row"><button class="btn yel" id="help" hidden>${I.speaker} Hear the name</button><span class="say" id="say">Read both words to the very end.</span><button class="btn yel big" id="next" hidden style="margin-left:auto">Next</button></div>`;
      $('#help').onclick = () => sayName(q, { slow: true });
      $$('.opt').forEach(b => b.onclick = () => {
        if (b.dataset.k === '1') {
          $$('.opt').forEach(x => x.disabled = true);
          b.classList.add('right', 'pop'); AUDIO.play('right'); const c = centre(b); FX.right(c.x, c.y);
          $('#say').className = 'say ok'; $('#say').textContent = `Correct. It's ${q.name}.`;
          const first = R.tries === 0;
          if (first) payChip(R, b);
          G.answer(R, { word: q.name, parts: [...q.w1, ' ', ...q.w2].filter(p => p !== ' '), tricky: [] }, first, R.tries + 1);
          R.i++; setTimeout(ask, 1600);
        } else {
          b.classList.add('wrong'); b.disabled = true; R.tries++; AUDIO.play('wrong');
          $('#help').hidden = false;
          if (R.tries >= 2) {
            $$('.opt').forEach(x => { x.disabled = true; if (x.dataset.k === '1') x.classList.add('right'); });
            $('#say').className = 'say no'; $('#say').textContent = `This one is ${q.name}.`;
            R.shown = true;
            G.answer(R, { word: q.name, parts: [...q.w1, ...q.w2], tricky: [] }, false, 2);
            $('#pips').innerHTML = pips(5, R.res, R.i);
            $('#next').hidden = false;
            $('#next').onclick = () => { AUDIO.play('tap'); R.i++; ask(); };
          } else { $('#say').className = 'say no'; $('#say').textContent = 'Sneaky. Check both words again.'; }
        }
      });
    };
    ask();
  }

  function start(g) {
    ({ spell: spellStrike, boss: monsterAttack, read: snipe, flip: imposter, story: files, lab: labHome, brain: labRead })[g]();
  }
  window.GAMES.start = start;
})();
