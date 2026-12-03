/* Gully's Chip Heist: the Grown-ups' corner (opened with a press-and-hold on the home screen).
   This week (brief 4): a plain meter of the week's words (rung, days spelled whole, got) and the level for the other
   games. Spellings: a school list typed in by hand (the fallback), with a sound-chunk preview (fix a split: tr.ai.n).
   Reading: text size, spacing, calm mode. Sound: the voice, its speed, volumes. Credits: every licence. */
(function () {
  const { $, $$, esc, wordHTML, toast } = G;
  const S = STORE.S, save = STORE.save;
  const W = window.GCH_W;
  const I = ART.I;
  let tab = 'week';

  function open(t) {
    tab = t || tab;
    G.show('grown', `<div class="grown">
  <div class="topbar" style="padding:max(16px,env(safe-area-inset-top)) 26px 0">${G.backBtn()}<span class="title">Settings</span><span class="tright" style="margin-left:auto"><span class="hint">Saved on this device only</span></span></div>
  <div class="body">
    <div class="gnav" role="tablist">${[['week', 'This week'], ...(WEEK.ids && WEEK.ids.length > 1 ? [['all', 'All weeks']] : []), ['spell', 'Spellings'], ['read', 'Reading'], ['sound', 'Sound'], ['credits', 'Credits']].map(([k, n]) => `<button class="gt" role="tab" data-t="${k}" aria-selected="${k === tab}">${n}</button>`).join('')}</div>
    <div class="gpanel" id="gp"></div>
  </div></div>`);
    NAV.here('grown', null, () => G.home()); // a step from the home: the arrow is its way back (brief 20)
    $$('.gt').forEach(b => b.onclick = () => { tab = b.dataset.t; AUDIO.play('tap'); $$('.gt').forEach(x => x.setAttribute('aria-selected', x === b)); draw(); });
    draw();
  }

  // a date as "Wed 2 Dec"
  const day = ymd => { if (!ymd) return ''; const d = new Date(+ymd.slice(0, 4), +ymd.slice(5, 7) - 1, +ymd.slice(8, 10)); return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); };

  function draw() {
    const gp = $('#gp');
    if (tab === 'all' && window.PAST) { PAST.allWeeks(gp, draw); return; } // every week (brief 9)
    if (tab === 'week') {
      // the plain meter: each of the week's words, its rung, the days it was spelled whole, and got or not yet
      const wk = WEEK.latest || WEEK.cur; // this week, even while he's gone back to a past one (brief 9)
      if (!wk) { gp.innerHTML = '<h2>This week</h2><p>No week loaded.</p>'; return; }
      const got = WEEK.gotOf(wk.id), need = WEEK.needOf(wk.id);
      const all = (() => { try { return JSON.parse(localStorage.getItem('gullyLadder') || '{}')[wk.id] || {}; } catch (e) { return {}; } })();
      const story = !!all.story, beaten = !!all.boss;
      const L = G.levels(), lv = G.curLevel();
      gp.innerHTML = `${window.KEEP ? KEEP.panelHTML() : ''}<h2>This week: ${esc(wk.title)}</h2>
  <p><b>${got} of ${wk.words.length}</b> words got. The story: ${story ? `read (${esc(day(all.story))})` : 'not read yet'}. Boss of the week: ${beaten ? `beaten (${esc(day(all.boss))}), so the week is complete` : got >= need ? 'open' : `opens at ${need} got`}.</p>
  <table class="meter"><thead><tr><th>Word</th><th>Rung</th><th>Spelled whole on</th><th>Got</th></tr></thead><tbody>
  ${wk.words.map(w => { const st = WEEK.state(w.plain, wk.id); const g = WEEK.isGot(st); return `<tr><td><b>${esc(w.plain)}</b></td><td>${st.rung}. ${esc(WEEK.RUNGS[Math.min(st.rung, 5)])}</td><td>${st.days.map(day).map(esc).join(', ') || '-'}</td><td>${g ? '<b class="gotyes">Got</b>' : 'Not yet'}</td></tr>`; }).join('')}
  </tbody></table>
  <p class="hint">The rungs: 1 Meet it (in the story), 2 Build it (chunks), 3 Fix it (type the tricky bit), 4 Spell it whole (type the word), 5 Use it (comes with Plan the heist). Two right-first-go answers on a rung move a word up; a miss moves it down one. A word is got when he spells it whole right on two different days. Nothing here leaves the iPad.</p>
  <h3>Level for the other games</h3>
  <p>For Spell Strike, Monster Attack and Snipe the Pic (the week's words are in Rampage).</p>
  <div class="levels" role="group" aria-label="Level">${L.map(l => `<button class="lv" data-l="${esc(l.id)}" aria-pressed="${l.id === lv.id}">${esc(l.name)}</button>`).join('')}</div>
  <label><input type="checkbox" id="blends" ${S.showBlends ? 'checked' : ''}> Show the Blends level (the first and easiest one)</label>`;
      if (window.KEEP) KEEP.wirePanel(draw);
      $$('#gp .lv').forEach(b => b.onclick = () => { S.level = b.dataset.l; save(); AUDIO.play('tap'); $$('#gp .lv').forEach(x => x.setAttribute('aria-pressed', x === b)); });
      $('#blends').onchange = e => { S.showBlends = e.target.checked; save(); draw(); };
      return;
    }
    if (tab === 'spell') {
      gp.innerHTML = `<h2>This week's school spellings</h2>
  <p>Type or paste the words, one per line or with commas. They become a <b>My spellings</b> level (pick it in the This week tab) for Spell Strike, Monster Attack and Snipe the Pic. The week's own words come in each week with the story.</p>
  <textarea id="mine" spellcheck="false" autocapitalize="none" autocomplete="off" placeholder="train, rain, snail">${esc(S.mine || '')}</textarea>
  <p>How the game will split them into sound chunks. If a split is wrong, type the word with dots where the chunks break: <b>tr.ai.n</b>, <b>s.ai.d</b>. Put <b>!</b> before a tricky chunk to box it: <b>s.!ai.d</b>.</p>
  <div class="preview" id="prev"></div>
  <h3>The voice for school words</h3>
  <p id="ttsNote"></p>
  <div class="row"><button class="btn yel small" id="hearMine">${I.speaker} Hear the first word</button></div>`;
      const prev = () => {
        const ws = G.mySpellings();
        $('#prev').innerHTML = ws.length ? ws.map(w => wordHTML(w)).join('') : '<p>No words yet.</p>';
      };
      prev();
      $('#mine').oninput = e => { S.mine = e.target.value; save(); prev(); };
      const tn = () => {
        const note = $('#ttsNote');
        if (!note) return; // the tab was changed before the iPad listed its voices
        AUDIO.pickTTS();
        const n = AUDIO.ttsName;
        note.innerHTML = (/fiona/i.test(n)
          ? `School words the game has not recorded are read by the iPad's own voice: <b>${esc(n)}</b> (Scottish).`
          : `School words the game has not recorded are read by the iPad's own voice${n ? `, now <b>${esc(n)}</b>` : ''}. For a Scottish voice, add <b>Fiona</b> on the iPad: Settings, Accessibility, Spoken Content, Voices, English, Fiona.`)
          + ' Words the game already knows (like <b>ship</b> or <b>because</b>) use the game voice.';
      };
      tn(); setTimeout(tn, 800);
      $('#hearMine').onclick = () => { const w = G.mySpellings()[0]; if (!w) return toast('Add a word first.'); AUDIO.word(w.word); };
    }
    if (tab === 'read') {
      gp.innerHTML = `<h2>Reading</h2>
  <p>These change every word in the game.</p>
  <label>Text size <input type="range" id="size" min="0.85" max="1.4" step="0.05" value="${S.size}"></label>
  <label><input type="checkbox" id="wide" ${S.wide ? 'checked' : ''}> Extra space between letters and words</label>
  <div class="preview" style="font-size:calc(56px * var(--ts))">${wordHTML(W.chunk('sh.ar.k'))}${wordHTML(W.chunk('t.r.ai.n'))}</div>
  <p class="hint" style="font-size:calc(24px * var(--ts))">Hear it, then build it from the sound tiles.</p>
  <h3>Movement</h3>
  <p>The screen shakes on big hits. It stops when the iPad's Reduce Motion is on (in the iPad's own Settings: Accessibility, Motion), or here.</p>
  <div class="seg" role="group" aria-label="Movement"><button data-m="auto" aria-pressed="${S.motion !== 'calm'}">Follow the iPad</button><button data-m="calm" aria-pressed="${S.motion === 'calm'}">Always calm</button></div>
  <h3>Spray It: the guard’s torch</h3>
  <p>The torch is a timer. Slower gives him longer to spray each word. Caught twice, and the word is shown.</p>
  <label>Torch speed <input type="range" id="torch" min="0.5" max="1.5" step="0.1" value="${S.torchSpeed || 1}"></label><p class="hint" id="torchN"></p>`;
      // Spray It's torch (Rory, 2 Dec 2026): 1 is as built; below 1 gives more time, above gives less
      const tn = () => { const v = S.torchSpeed || 1; $('#torchN').textContent = v === 1 ? 'As built' : v < 1 ? 'Slower: more time for each word' : 'Quicker: less time'; };
      tn();
      $('#torch').oninput = e => { S.torchSpeed = +(+e.target.value).toFixed(1); save(); tn(); };
      $('#size').oninput = e => { S.size = +e.target.value; save(); G.applySettings(); };
      $('#wide').onchange = e => { S.wide = e.target.checked; save(); G.applySettings(); };
      $$('[data-m]').forEach(b => b.onclick = () => { S.motion = b.dataset.m; save(); G.applySettings(); $$('[data-m]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
    }
    if (tab === 'sound') {
      const vs = AUDIO.voices;
      gp.innerHTML = `<h2>Sound</h2>
  <h3>Game voice</h3>
  ${vs.length ? `<div class="seg" role="group" aria-label="Game voice">${vs.map(v => `<button data-v="${esc(v.id)}" aria-pressed="${v.id === AUDIO.voiceId}">${esc(v.name)}</button>`).join('')}</div>` : '<p>No recorded voice found.</p>'}
  <label>Voice speed <input type="range" id="speed" min="0.75" max="1.15" step="0.05" value="${S.speed}"></label>
  <div class="row"><button class="btn yel small" id="test">${I.speaker} Hear it</button><span class="hint" id="speedN"></span></div>
  <label>Voice volume <input type="range" id="vvol" min="0.2" max="1.5" step="0.05" value="${S.vVol}"></label>
  <label>Effects volume <input type="range" id="fxvol" min="0" max="1.2" step="0.05" value="${S.fxVol}"></label>
  <div class="row"><button class="btn small" id="testFx">Hear an effect</button></div>
  <label>Music volume <input type="range" id="mvol" min="0" max="1" step="0.05" value="${S.mVol == null ? .35 : S.mVol}"></label>
  <p class="hint">The music plays on the home only, after a tap there. The ♪ button on the home turns it off and on.</p>
  <p>Gully never talks: he squawks, and his lines are on screen. Right and wrong answers are sound effects. The voice only says the words to hear.</p>`;
      const sn = () => { $('#speedN').textContent = S.speed === 1 ? 'As recorded' : S.speed < 1 ? 'Slower' : 'Quicker'; };
      sn();
      $$('[data-v]').forEach(b => b.onclick = async () => { S.voice = b.dataset.v; save(); await AUDIO.useVoice(S.voice); $$('[data-v]').forEach(x => x.setAttribute('aria-pressed', x === b)); AUDIO.word('monster'); });
      $('#speed').oninput = e => { S.speed = +(+e.target.value).toFixed(2); save(); sn(); };
      $('#speed').onchange = () => AUDIO.word('because');
      $('#test').onclick = () => AUDIO.seq([() => AUDIO.word('ship'), 300, () => AUDIO.sentence('ship')]);
      $('#vvol').oninput = e => { S.vVol = +e.target.value; save(); AUDIO.applyVolumes(); };
      $('#fxvol').oninput = e => { S.fxVol = +e.target.value; save(); AUDIO.applyVolumes(); };
      $('#mvol').oninput = e => { S.mVol = +e.target.value; save(); AUDIO.applyVolumes(); };
      $('#testFx').onclick = () => { AUDIO.play('hit'); setTimeout(() => AUDIO.squawk(), 500); };
    }
    if (tab === 'credits') {
      const v = AUDIO.voices.find(x => x.id === AUDIO.voiceId);
      gp.innerHTML = `<h2>Credits</h2><div class="credits">
  <p><b>Gully's Chip Heist</b>: game, characters, art and sound effects made for this game.</p>
  <p><b>Voice.</b> ${v ? esc(v.credit) : 'None loaded.'} The licence is at creativecommons.org/licenses/by/4.0.</p>
  <p><b>Brainrot Lab's names.</b> Voice made with Kokoro (the Italian voice nicola, im_nicola), by hexgrad. Apache Licence 2.0.</p>
  <p><b>Lexend</b> font by The Lexend Project Authors. SIL Open Font Licence 1.1.</p>
  <p><b>Russo One</b> font by Jovanny Lemonad. SIL Open Font Licence 1.1.</p>
  <p><b>Tilt Neon</b> font, for the title, by The Tilt Project Authors (Andy Clymer). SIL Open Font Licence 1.1.</p>
  <p><b>Phaser</b> game engine by Phaser Studio (Photon Storm). MIT Licence.</p>
  <p><b>Home music.</b> Night heist: our own, made in code.</p>
  <p>The licence texts travel with the game, in its fonts and lib folders.</p>
  </div>
  <h3>Privacy</h3>
  <p>Everything this game saves (chips, rank, the chip shop, the spelling list, the Zoo, and each answer) stays on this device. Nothing is sent anywhere. There are no accounts, no adverts, and nothing to buy with real money: the chip shop only takes chips won in the game.</p>
  <p>A backup is a file you keep. The game never sends it anywhere.</p>
  <h3>Start again</h3>
  <p>This clears his chips, the chips he has ever earned (his rank), his streak and everything bought in the chip shop.</p>
  <div class="row"><button class="btn small" id="reset">Reset chips, rank, shop and streak</button></div>`;
      $('#reset').onclick = () => {
        const b = $('#reset');
        if (b.dataset.sure) { S.chips = 0; S.earned = 0; S.streak = 0; S.last = ''; save(); STORE.resetShop(); b.textContent = 'Reset chips, rank, shop and streak'; delete b.dataset.sure; toast('Chips, rank, shop and streak reset.'); }
        else { b.dataset.sure = 1; b.textContent = 'Tap again to reset'; }
      };
    }
  }
  window.GROWN = { open };
})();
