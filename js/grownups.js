/* Gully's Chip Heist: the Grown-ups' corner (opened with a press-and-hold on the home screen).
   Spellings: this week's school list, pasted in, with a sound-chunk preview (fix a split with dots: tr.ai.n).
   Reading: text size, spacing, calm mode. Sound: the voice, its speed, volumes. Credits: every licence. */
(function () {
  const { $, $$, esc, wordHTML, toast } = G;
  const S = STORE.S, save = STORE.save;
  const W = window.GCH_W;
  const I = ART.I;
  let tab = 'spell';

  function open(t) {
    tab = t || tab;
    G.show('grown', `<div class="grown">
  <div class="topbar" style="padding:max(16px,env(safe-area-inset-top)) 26px 0"><button class="btn" id="back">${I.back} Done</button><span class="title">Grown-ups' corner</span><span class="tright" style="margin-left:auto"><span class="hint">Saved on this device only</span></span></div>
  <div class="body">
    <div class="gnav" role="tablist">${[['spell', 'Spellings'], ['read', 'Reading'], ['sound', 'Sound'], ['credits', 'Credits']].map(([k, n]) => `<button class="gt" role="tab" data-t="${k}" aria-selected="${k === tab}">${n}</button>`).join('')}</div>
    <div class="gpanel" id="gp"></div>
  </div></div>`);
    $$('.gt').forEach(b => b.onclick = () => { tab = b.dataset.t; AUDIO.play('tap'); $$('.gt').forEach(x => x.setAttribute('aria-selected', x === b)); draw(); });
    draw();
  }

  function draw() {
    const gp = $('#gp');
    if (tab === 'spell') {
      gp.innerHTML = `<h2>This week's school spellings</h2>
  <p>Type or paste the words, one per line or with commas. They become a <b>My spellings</b> level on the home screen, for Spell Strike, Monster Attack and Snipe the Pic.</p>
  <textarea id="mine" spellcheck="false" autocapitalize="none" autocomplete="off" placeholder="train, rain, snail">${esc(S.mine || '')}</textarea>
  <p>How the game will split them into sound chunks. If a split is wrong, type the word with dots where the chunks break: <b>tr.ai.n</b>, <b>s.ai.d</b>. Put <b>!</b> before a tricky chunk to box it: <b>s.!ai.d</b>.</p>
  <div class="preview" id="prev"></div>
  <h3>The voice for school words</h3>
  <p id="ttsNote"></p>
  <div class="row"><button class="btn yel small" id="hearMine">${I.speaker} Hear the first word</button></div>
  <h3>Levels</h3>
  <label><input type="checkbox" id="blends" ${S.showBlends ? 'checked' : ''}> Show the Blends level (the first and easiest one)</label>`;
      const prev = () => {
        const ws = G.mySpellings();
        $('#prev').innerHTML = ws.length ? ws.map(w => wordHTML(w)).join('') : '<p>No words yet.</p>';
      };
      prev();
      $('#mine').oninput = e => { S.mine = e.target.value; save(); prev(); };
      $('#blends').onchange = e => { S.showBlends = e.target.checked; save(); };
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
  <p>The screen shakes on big hits. It stops when the iPad's Reduce Motion is on (Settings, Accessibility, Motion), or here.</p>
  <div class="seg" role="group" aria-label="Movement"><button data-m="auto" aria-pressed="${S.motion !== 'calm'}">Follow the iPad</button><button data-m="calm" aria-pressed="${S.motion === 'calm'}">Always calm</button></div>`;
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
  <p>Gully never talks: he squawks, and his lines are on screen. Right and wrong answers are sound effects. The voice only says the words to hear.</p>`;
      const sn = () => { $('#speedN').textContent = S.speed === 1 ? 'As recorded' : S.speed < 1 ? 'Slower' : 'Quicker'; };
      sn();
      $$('[data-v]').forEach(b => b.onclick = async () => { S.voice = b.dataset.v; save(); await AUDIO.useVoice(S.voice); $$('[data-v]').forEach(x => x.setAttribute('aria-pressed', x === b)); AUDIO.word('monster'); });
      $('#speed').oninput = e => { S.speed = +(+e.target.value).toFixed(2); save(); sn(); };
      $('#speed').onchange = () => AUDIO.word('because');
      $('#test').onclick = () => AUDIO.seq([() => AUDIO.word('ship'), 300, () => AUDIO.sentence('ship')]);
      $('#vvol').oninput = e => { S.vVol = +e.target.value; save(); AUDIO.applyVolumes(); };
      $('#fxvol').oninput = e => { S.fxVol = +e.target.value; save(); AUDIO.applyVolumes(); };
      $('#testFx').onclick = () => { AUDIO.play('hit'); setTimeout(() => AUDIO.squawk(), 500); };
    }
    if (tab === 'credits') {
      const v = AUDIO.voices.find(x => x.id === AUDIO.voiceId);
      gp.innerHTML = `<h2>Credits</h2><div class="credits">
  <p><b>Gully's Chip Heist</b>: game, characters, art and sound effects made for this game.</p>
  <p><b>Voice.</b> ${v ? esc(v.credit) : 'None loaded.'} The licence is at creativecommons.org/licenses/by/4.0.</p>
  <p><b>Lexend</b> font by The Lexend Project Authors. SIL Open Font Licence 1.1.</p>
  <p><b>Russo One</b> font by Jovanny Lemonad. SIL Open Font Licence 1.1.</p>
  <p><b>Phaser</b> game engine by Phaser Studio (Photon Storm). MIT Licence.</p>
  <p>The licence texts travel with the game, in its fonts and lib folders.</p>
  </div>
  <h3>Privacy</h3>
  <p>Everything this game saves (chips, rank, the spelling list, the Zoo, and each answer) stays on this device. Nothing is sent anywhere. There are no accounts and no adverts.</p>
  <h3>Start again</h3>
  <div class="row"><button class="btn small" id="reset">Reset chips and streak</button></div>`;
      $('#reset').onclick = () => {
        const b = $('#reset');
        if (b.dataset.sure) { S.chips = 0; S.streak = 0; S.last = ''; save(); b.textContent = 'Reset chips and streak'; delete b.dataset.sure; toast('Chips and streak reset.'); }
        else { b.dataset.sure = 1; b.textContent = 'Tap again to reset'; }
      };
    }
  }
  window.GROWN = { open };
})();
