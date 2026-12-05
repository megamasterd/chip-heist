/* Gully's Chip Heist: the chip shop (brief 6, Rory's rulings, 2 Dec 2026).
   Gully runs it from behind the counter. Tabs for Monsters, Towns, Moves and Outfits; every price shown, the ones he
   can't reach yet dimmed, never hidden. Buying asks "Sure?" first, then the chips fly out of his pocket and the thing
   is his, with Use (for Rampage) or Wear. The outfits have a mirror: tap a piece to try it on Gully or Gold first.
   Spending lowers the chips in his pocket, never his rank (the rank reads every chip ever earned).
   Nothing here involves real money, there are no adverts and no links out, and nothing leaves the iPad: what he owns
   is saved in gullyShop, and every purchase goes in gullyLog as game "shop". The stock is js/shop-data.js. */
(function () {
  const { S } = STORE, D = SHOPDATA, sh = STORE.shop, W = window.GCH_W;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pickOne = a => a[Math.random() * a.length | 0];
  const I = ART.I;
  const A = () => window.SHOPART || {};
  const owns = id => sh.owned.includes(id);
  const kindOf = tab => D.ITEMS.filter(i => i.kind === tab && !i.hidden).sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0)); // the week's new things first

  /* ---------- pictures ---------- */
  const blank = w => `<svg viewBox="0 0 90 80" width="${w}" height="${Math.round(w * 80 / 90)}">${I.chip.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`;
  function pic(it, w) {
    const a = A();
    try {
      // a week's own thing (brief 16): its Boss from the Boss's own drawing, a small thing from the picture it brings
      const b = it.boss && window.WEEK && WEEK.boss ? WEEK.boss(it.week) : null;
      if (b && b.svg) return b.svg.replace(/<svg/, `<svg width="${w}" height="${Math.round(w * 490 / 540)}"`);
      if (it.svg) return it.svg.replace(/<svg/, `<svg width="${w}"`);
      if (it.kind === 'monster') return a.monIcon ? a.monIcon(it.id, w) : blank(w);
      if (it.kind === 'town') return a.town ? a.town(it.art, w) : blank(w);
      if (it.kind === 'move') return a.move ? a.move(it.id, w) : blank(w);
      // an emote: Gully in its key pose, still (brief 23-12); it moves when he picks the card (the counter's Gully does it)
      if (it.kind === 'emote') return `<span class="emopose still e-${it.emote}">${ART.gully(w, '20 -60 400 330', { part: 'bird', hat: sh.wear.gully || '', rig: true })}</span>`;
      if (it.who === 'gully') return a.hatIcon ? a.hatIcon(it.piece, w) : blank(w);
      return a.goldBitIcon ? a.goldBitIcon(it.piece, w) : blank(w);
    } catch (e) { return blank(w); }
  }
  // the crew, dressed in what he's bought (and, in the mirror, what he's trying on)
  const gullyArt = (w, vb, hat = sh.wear.gully) => ART.gully(w, vb, { hat: hat || '' });
  const goldArt = (w, vb, wear = sh.wear.gold, o = {}) => ART.gold(w, vb, Object.assign({ lit: false, wear }, o));

  /* ---------- Gully's lines: how far off a thing is, in sessions. Older tone, never pushy. ---------- */
  const PER_SESSION = 85; // about what a 5 to 10 minute session earns
  function howFar(it) {
    const gap = it.price - S.chips;
    const name = it.kind === 'outfit' ? `The ${it.name.toLowerCase()}` : it.name;
    const costs = /^shades$/i.test(it.name) ? 'cost' : 'costs'; // (the shades cost)
    if (gap <= 0) return pickOne([`${name} ${costs} ${it.price}. You've got ${S.chips}. Yours if you want it.`, `${it.price} for ${it.kind === 'outfit' ? `the ${it.name.toLowerCase()}` : it.name}. You can afford it. Your call.`]);
    const n = gap / PER_SESSION;
    const when = n <= 1 ? 'One more session, probably.' : n <= 2 ? 'A session or two.' : n <= 3 ? 'Two more sessions, maybe three.' : 'A few more sessions. Worth the wait.';
    return `You've got ${S.chips}. ${name} ${costs} ${it.price}. ${when}`;
  }
  const HELLO = {
    first: ['Welcome to the shop. Spend your chips here. Your rank stays where it is.'],
    again: ['Back again. Have a look.', 'Browse. No rush.', 'Everything’s on the shelves. Your chips, your call.', 'Open for business. Mostly chips.'],
    tab: {
      monster: 'New monsters for Rampage. Each one smashes its own way.',
      town: 'New towns to wreck. Each has one big thing to knock down.',
      move: 'A word right after a slip sets off your move. Right first time is still FIRE.',
      outfit: 'Tap anything to try it on. Buy it if it suits.',
      emote: 'My victory moves. Tap one and I’ll show you.',
    },
    bought: ['Sold. It’s yours.', 'Pleasure doing business.', 'Good choice. Don’t tell the gulls.'],
    mine: { monster: 'That one’s yours. Tap Use and it’s your monster in Rampage.', town: 'Yours. Tap Use to wreck it next.', move: 'Yours. Tap Use and a word sets it off.', outfit: 'Yours. Tap Wear.', emote: 'Yours. Tap me on the home and I’ll do it.' },
    tryOn: ['Suits you.', 'Bold. I like it.', 'Very smart. Very suspicious.'],
  };

  /* ---------- the screen ---------- */
  let tab = 'monster', sel = null, tryOn = null, here = 0;
  function open(t) {
    tab = t || tab;
    if (D.reprice) D.reprice(); // today's prices: up a little each week he plays (brief 16, 16-13)
    sel = null; tryOn = { gully: sh.wear.gully, gold: sh.wear.gold.slice() };
    const first = !sh.seen;
    if (first) { sh.seen = true; STORE.saveShop(); }
    draw(pickOne(first ? HELLO.first : HELLO.again));
  }
  function draw(line) {
    here = G.tok + 1; // G.show bumps the token
    const tabs = D.TABS.map(([k, n]) => `<button class="shtab${k === tab ? ' on' : ''}" data-t="${k}" aria-pressed="${k === tab}">${esc(n)}</button>`).join('');
    const body = tab === 'outfit' ? outfitsHTML() : `<div class="shgrid g-${tab}">${gridHTML()}</div>${tab === 'move' ? `<p class="shnote">Yours already: ${D.START.moves.join(', ')}. Bought moves join them, and you choose which one a word sets off.</p>` : ''}`;
    G.show('shop', `<div class="bgnight"></div><div class="shop t-${tab}">
  <div class="shtop">${G.backBtn()}<div class="shtitle"><b>The Chip Shop</b><span>Spend your chips. Your rank stays.</span></div>${G.pill()}</div>
  <div class="shside">${tab === 'outfit' ? mirrorHTML() : counterHTML()}<div class="shbubble" id="shsay">${esc(line || HELLO.tab[tab])}</div></div>
  <div class="shmain"><div class="shtabs" role="tablist">${tabs}</div>${body}${D.ITEMS.some(i => i.start != null && i.price < i.start * 2) ? '<p class="shfoot">Prices go up a little each week you play.</p>' : ''}</div>
</div>`);
    NAV.here('shop', null, () => G.home()); // a step from the home; its tabs aren't steps (brief 20)
    $$('.shtab').forEach(b => b.onclick = () => { if (b.dataset.t === tab) return; AUDIO.play('tap'); tab = b.dataset.t; sel = null; draw(HELLO.tab[tab]); });
    $$('.shcard').forEach(c => c.onclick = e => pickCard(c.dataset.id, e));
    $$('.shmini').forEach(c => c.onclick = () => pickMini(c.dataset.id));
    const act = $('#shact'); if (act) act.onclick = () => action(sel);
  }
  function counterHTML() {
    return `<div class="shcounter"><div class="shgully">${ART.gully(260, '40 -44 340 298', { hat: sh.wear.gully || '', rig: true })}</div><div class="shdesk"><span>Chips</span></div></div>`;
  }
  function say(t) { const b = $('#shsay'); if (b) b.textContent = t; }

  // a card: picture, name, line, and price (dimmed if he can't reach it yet), or Yours with Use / In use
  function inUse(it) { return it.kind === 'monster' ? sh.monster === it.id : it.kind === 'town' ? sh.town === it.id : it.kind === 'move' ? sh.move === it.id : false; }
  function tagHTML(it) {
    if (owns(it.id)) return `<span class="shown2">${I.tick}<b>Yours</b></span>${it.kind === 'emote' ? '' : inUse(it) ? '<span class="shuse on">In use</span>' : `<span class="shuse">Use</span>`}`;
    // a price that went up this week says so, quietly: a small grey note beside it, no sound, no pop-up (brief 16)
    return `<span class="shprice${it.price > S.chips ? ' dear' : ''}">${I.chip}<b>${it.price}</b></span>${it.rise > 0 ? `<span class="shup">up ${it.rise}</span>` : ''}`;
  }
  function cardHTML(it) {
    return `<button class="shcard${owns(it.id) ? ' owned' : ''}${sel === it.id ? ' sel' : ''}${!owns(it.id) && it.price > S.chips ? ' far' : ''}" data-id="${it.id}">
  <span class="shpic">${pic(it, it.kind === 'town' ? 220 : 150)}</span><b class="shname">${esc(it.name)}</b><span class="shline">${esc(it.line)}</span><span class="shtag">${tagHTML(it)}</span>${it.isNew && !owns(it.id) ? '<span class="shnew">New this week</span>' : ''}</button>`;
  }
  function gridHTML() {
    let html = kindOf(tab).map(cardHTML).join('');
    if (tab === 'town') {
      const t = D.START.town;
      html += `<button class="shcard owned start${sel === t.id ? ' sel' : ''}" data-id="${t.id}"><span class="shpic">${A().town ? A().town('monster', 220) : blank(220)}</span><b class="shname">${esc(t.name)}</b><span class="shline">${esc(t.line)}</span><span class="shtag"><span class="shown2">${I.tick}<b>Yours</b></span>${sh.town === 'monster' || !sh.town ? '<span class="shuse on">In use</span>' : '<span class="shuse">Use</span>'}</span></button>`;
    }
    if (tab === 'monster') html += `<div class="shhave"><span class="lbl">Yours already</span><span class="mons">${W.monsters.map(m => `<span class="m">${ART.kaijuSVG(m, 'all', 90, 'stand')}</span>`).join('')}</span></div>`;
    return html;
  }
  function itemFor(id) { return id === 'monster' ? D.START.town : D.byId(id); }
  function pickCard(id, e) {
    const it = itemFor(id); if (!it) return;
    AUDIO.play('tap');
    // a second tap on the action part of a selected card does the action
    if (sel === id && e && e.target.closest('.shuse, .shprice')) return action(id);
    sel = id;
    $$('.shcard').forEach(c => c.classList.toggle('sel', c.dataset.id === id));
    if (it.kind === 'emote') showOff(it); // Watch it move: the counter's Gully does it
    if (owns(id) || id === 'monster') { say(HELLO.mine[it.kind]); return showAct(it); }
    say(howFar(it));
    showAct(it);
  }
  // the one action button, under the grid (big enough for a thumb): Buy, Use, Wear or Take off
  function showAct(it) {
    let bar = $('#shbar');
    if (!bar) { bar = document.createElement('div'); bar.id = 'shbar'; bar.className = 'shbar'; $('.shmain').appendChild(bar); }
    const mine = owns(it.id) || it.id === 'monster';
    let btn;
    // too few chips: how many more, and where they come from (brief 25-1): home, the next step glowing
    if (!mine) btn = it.price > S.chips ? `<button class="btn" id="shact" disabled>${I.chip}<span>${it.price - S.chips} more to go</span></button><button class="btn hot" id="shEarn" type="button">Earn chips</button>` : `<button class="btn yel" id="shact">${I.chip}<span>Buy for ${it.price}</span></button>`;
    else if (it.kind === 'outfit') btn = `<button class="btn yel" id="shact">${worn(it) ? 'Take off' : 'Wear'}</button>`;
    else if (it.kind === 'emote') btn = `<button class="btn yel" id="shact">Watch it</button>`;
    else btn = inUse(it) || (it.id === 'monster' && (!sh.town || sh.town === 'monster')) ? `<button class="btn" id="shact" disabled>${I.tick}<span>In use</span></button>` : `<button class="btn yel" id="shact">Use</button>`;
    bar.innerHTML = `<span class="shsel"><b>${esc(it.name)}</b><span>${esc(it.kind === 'outfit' ? `For ${it.who === 'gully' ? 'Gully' : 'Gordon'}. ${it.line}` : it.line)}</span></span>${btn}`;
    $('#shact').onclick = () => action(it.id);
    const earn = $('#shEarn'); if (earn) earn.onclick = () => { AUDIO.play('whoosh'); G.home(); G.nudge('.home .step.next'); };
  }
  function action(id) {
    const it = itemFor(id); if (!it) return;
    if (!owns(id) && id !== 'monster') return confirmBuy(it);
    AUDIO.play('tap');
    if (it.kind === 'outfit') { toggleWear(it); return; }
    if (it.kind === 'emote') { showOff(it); return; }
    if (it.kind === 'monster') sh.monster = it.id;
    if (it.kind === 'town') sh.town = it.id;
    if (it.kind === 'move') sh.move = it.id;
    STORE.saveShop();
    const keep = sel; draw(it.kind === 'monster' ? `${it.name} it is. See you in Rampage.` : it.kind === 'town' ? `${it.name} next. Bring a helmet.` : `${it.name} it is. Spell a word and stand back.`);
    sel = keep; const c = $(`.shcard[data-id="${keep}"]`); if (c) { c.classList.add('sel'); showAct(it); }
  }

  // an emote, done by the Gully behind the counter (twice through; in calm mode, its pose held still)
  function showOff(it) { if (window.EMOTE) EMOTE.play($('.shgully'), it.emote, { loops: 2 }); }

  /* ---------- buying: "Sure?", then the chips fly out and it's his ---------- */
  function confirmBuy(it) {
    if (it.price > S.chips) { AUDIO.play('back'); say(howFar(it)); return; }
    AUDIO.play('tap');
    const box = document.createElement('div');
    box.className = 'shsure';
    box.innerHTML = `<div class="shsurecard" role="dialog" aria-label="Buy ${esc(it.name)}"><span class="shpic">${pic(it, it.kind === 'town' ? 240 : 170)}</span>
  <div class="shsuretext"><b>Sure?</b><span>${esc(it.name)} for ${it.price} chips.</span><span class="after">You'll have ${S.chips - it.price} left. Your rank stays the same.</span></div>
  <div class="row"><button class="btn yel big" id="shyes">${I.chip}<span>Yes, buy it</span></button><button class="btn big" id="shno" data-no>Not yet</button></div></div>`;
    $('.shop').appendChild(box); $('.shop').classList.add('asking');
    const close = () => { box.remove(); const sh = $('.shop'); if (sh) sh.classList.remove('asking'); };
    $('#shno').onclick = () => { AUDIO.play('back'); close(); say('No rush. It’ll be here.'); };
    $('#shyes').onclick = () => { close(); buy(it); };
  }
  async function buy(it) {
    if (owns(it.id) || it.price > S.chips) return;
    const from = G.centre($('#chipPill')), cardEl = $(`.shcard[data-id="${it.id}"], .shmini[data-id="${it.id}"]`);
    const to = cardEl ? G.centre(cardEl) : { x: innerWidth / 2, y: innerHeight / 2 };
    // saved first, before any animation
    S.chips -= it.price; STORE.save();
    sh.owned.push(it.id);
    if (it.kind === 'monster' && !sh.monster) sh.monster = it.id;
    if (it.kind === 'outfit') wearOn(it);
    STORE.saveShop();
    STORE.logAnswer('shop', it.id, 1, 0, it.price, it.kind);
    const n = $('#chipN'); if (n) n.textContent = S.chips;
    const tok = G.tok;
    AUDIO.play('whoosh');
    try { await FX.init(); await FX.flyChips(from, to, Math.min(12, Math.max(5, Math.round(it.price / 40))), () => { if (G.tok === tok) AUDIO.chip(); }); } catch (e) { /* the sale stands */ }
    if (G.tok !== tok) return;
    AUDIO.play('rankup', { vol: .8 });
    sel = it.id;
    draw(pickOne(HELLO.bought) + ' ' + HELLO.mine[it.kind]);
    const c = $(`.shcard[data-id="${it.id}"], .shmini[data-id="${it.id}"]`);
    if (c) { c.classList.add('sel', 'justbought'); }
    showAct(it);
    if (it.kind === 'emote') showOff(it);
    try { const r = c.getBoundingClientRect(); FX.confetti(r.left + r.width / 2, r.top + 20, 40); } catch (e) { /* no confetti */ }
  }

  /* ---------- outfits: the racks and the mirror ---------- */
  const worn = it => it.who === 'gully' ? sh.wear.gully === it.piece : sh.wear.gold.includes(it.piece);
  function wearOn(it) { if (it.who === 'gully') sh.wear.gully = it.piece; else if (!sh.wear.gold.includes(it.piece)) sh.wear.gold.push(it.piece); }
  function toggleWear(it) {
    if (worn(it)) { if (it.who === 'gully') sh.wear.gully = ''; else sh.wear.gold = sh.wear.gold.filter(p => p !== it.piece); }
    else wearOn(it);
    STORE.saveShop();
    tryOn = { gully: sh.wear.gully, gold: sh.wear.gold.slice() };
    const keep = sel; draw(worn(it) ? pickOne(HELLO.tryOn) : 'Off it comes.'); sel = keep;
    const c = $(`.shmini[data-id="${keep}"]`); if (c) c.classList.add('sel');
    showAct(it);
  }
  // the mirror (Rory, 3 Dec 2026: the caption ran over Gold's legs): the two figures in their own box, each sized to fit
  // it whole; under them, the caption on its own solid panel, grouped by who wears what. Never words over the art.
  function mirrorHTML() {
    const gi = tryOn.gully ? D.ITEMS.find(i => i.who === 'gully' && i.piece === tryOn.gully) : null;
    const go = tryOn.gold.map(p => D.ITEMS.find(i => i.who === 'gold' && i.piece === p)).filter(Boolean);
    const line = [gi ? `Gully: ${gi.name.toLowerCase()}.` : '', go.length ? `Gordon: ${go.map(i => i.name.toLowerCase()).join(', ')}.` : ''].filter(Boolean).join(' ') || 'The mirror';
    return `<div class="shmirror"><div class="mfig"><div class="mg">${gullyArt(250, '40 -44 340 298', tryOn.gully)}</div><div class="mgold">${goldArt(230, '20 -60 400 420', tryOn.gold, { shadow: false })}</div></div>
  <p class="trying">${esc(line)}</p></div>`;
  }
  function outfitsHTML() {
    const row = who => kindOf('outfit').filter(i => i.who === who).map(it => {
      const on = who === 'gully' ? tryOn.gully === it.piece : tryOn.gold.includes(it.piece);
      return `<button class="shmini${on ? ' on' : ''}${sel === it.id ? ' sel' : ''}${owns(it.id) ? ' owned' : ''}" data-id="${it.id}" aria-pressed="${on}"><span class="shpic">${pic(it, 84)}</span><span class="nm">${esc(it.name)}</span>${owns(it.id) ? `<span class="shown2 sm">${I.tick}<b>${worn(it) ? 'On' : 'Yours'}</b></span>` : `<span class="shprice sm${it.price > S.chips ? ' dear' : ''}">${I.chip}<b>${it.price}</b></span>`}${it.isNew && !owns(it.id) ? '<span class="shnew">New this week</span>' : ''}</button>`;
    }).join('');
    return `<div class="shracks"><b class="rack">Gully</b><div class="shrow">${row('gully')}</div><b class="rack">Gordon</b><div class="shrow">${row('gold')}</div></div>`;
  }
  // tap a piece: it goes on in the mirror (or comes off). Owned pieces are put on or taken off for real.
  function pickMini(id) {
    const it = D.byId(id); if (!it) return;
    AUDIO.play('tap');
    if (owns(id)) { sel = id; toggleWear(it); return; }
    if (it.who === 'gully') tryOn.gully = tryOn.gully === it.piece ? '' : it.piece;
    else tryOn.gold = tryOn.gold.includes(it.piece) ? tryOn.gold.filter(p => p !== it.piece) : [...tryOn.gold, it.piece];
    sel = id;
    const on = it.who === 'gully' ? tryOn.gully === it.piece : tryOn.gold.includes(it.piece);
    const keepTry = tryOn;
    draw(on ? `${pickOne(HELLO.tryOn)} ${howFar(it)}` : 'Off it comes.');
    tryOn = keepTry;
    const c = $(`.shmini[data-id="${id}"]`); if (c) c.classList.add('sel');
    showAct(it);
  }

  /* ---------- the Boss prize (from Rampage's Boss of the week): his pick of two, free ---------- */
  // the next monster and the next town he doesn't own, in list order; two of one kind if he has all of the other;
  // null if he owns everything (then it's chips)
  function prizeChoices() {
    const mon = kindOf('monster').filter(i => !owns(i.id)), town = kindOf('town').filter(i => !owns(i.id));
    if (mon.length && town.length) return [mon[0], town[0]];
    const rest = mon.length ? mon : town;
    return rest.length ? rest.slice(0, 2) : null;
  }
  function givePrize(id) {
    const it = D.byId(id); if (!it || owns(id)) return false;
    sh.owned.push(id);
    if (it.kind === 'monster') sh.monster = id;
    if (it.kind === 'town') sh.town = id;
    STORE.saveShop();
    STORE.logAnswer('shop', id, 1, 0, 0, it.kind, 'prize');
    return true;
  }

  window.SHOP = { open, pic, gullyArt, goldArt, prizeChoices, givePrize, owns, get tab() { return tab; } };
})();
