/* Gully's Chip Heist: what the game remembers, kept on this device only (localStorage).
   Nothing about the player is sent anywhere. Every saved name starts with "gully" (the site shares its address
   with Rory's other GitHub Pages sites).
   gully      settings and progress (the same key as Rory's first file, so chips and the school list carry over)
   gullyZoo   Brainrot Lab creatures (unchanged from Rory's file)
   gullyLog   every answer: [date-time, game, word, right first go (1/0), tries]. Invisible for now; stages 3 and 5 read it.
   gullyShop  the chip shop (brief 6): what he owns, what Gully and Gold are wearing, his monster, town and move.
   gullyKeep  keeping progress (brief 8): when the last backup was saved, the Home Screen card, whether the iPad was
              asked to keep the game's storage. It belongs to this iPad, so a backup never carries it.
   S.chips is the chips in his pocket (spending lowers it); S.earned is every chip he has ever earned, and the rank
   reads that, so spending never lowers his rank. */
(function () {
  const LEVEL_IDS = ['blends', 'sh', 'vowel', 'magic', 'rvowel', 'big', 'tricky', 'mine'];
  const DEFAULTS = {
    chips: 0, earned: 0, streak: 0, last: '', level: 'sh', mine: '',
    size: 1, wide: false, speed: 1, voice: '', vVol: 1, fxVol: .8, music: true, mVol: .35, motion: 'auto', showBlends: false,
  };
  const S = Object.assign({}, DEFAULTS);
  const read = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };

  function loadS() {
    Object.keys(S).forEach(k => delete S[k]);
    Object.assign(S, DEFAULTS, read('gully', {}));
    // Rory's file stored the level as a list position and the voice rate for the iPad voice
    if (typeof S.level === 'number') S.level = LEVEL_IDS[S.level] || 'sh';
    if ('rate' in S) { delete S.rate; }
    // chips ever earned starts at what he has (the shop's first day), and never falls below it
    if (!(S.earned >= S.chips)) S.earned = Math.max(S.earned || 0, S.chips || 0);
  }
  loadS();

  // while a backup is being brought back (js/keep.js), nothing on this page may save over it before the reload
  let frozen = false;
  const save = () => (frozen ? false : write('gully', S));
  // every chip won goes in his pocket AND on his all-time total (the rank). Every game adds chips through this.
  function earn(n) { if (!(n > 0)) return; S.chips = (S.chips || 0) + n; S.earned = (S.earned || 0) + n; save(); }

  // the chip shop: owned item ids, what's worn, his picks for Rampage, and whether he's been in yet
  const SHOP0 = () => ({ owned: [], wear: { gully: '', gold: [] }, monster: '', town: 'monster', move: '', seen: false });
  const shop = {};
  function loadShop() {
    Object.keys(shop).forEach(k => delete shop[k]);
    Object.assign(shop, SHOP0(), read('gullyShop', {}));
    if (!shop.wear || typeof shop.wear !== 'object') shop.wear = { gully: '', gold: [] };
    if (!Array.isArray(shop.wear.gold)) shop.wear.gold = [];
    if (!Array.isArray(shop.owned)) shop.owned = [];
  }
  loadShop();
  const saveShop = () => (frozen ? false : write('gullyShop', shop));
  function resetShop() { Object.assign(shop, SHOP0()); try { localStorage.removeItem('gullyShop'); } catch (e) { /* private mode */ } }

  let zoo = read('gullyZoo', []);
  // My Zoo keeps one jar per animal-and-thing pair, all 210 (brief 13); older saves may hold a pair twice, so keep the newest
  const onePerPair = z => { const seen = new Set(); return z.filter(j => { const k = j.a + '-' + j.o; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 210); };
  zoo = onePerPair(zoo);
  // brief 23-17: each jar keeps d (the day it was bottled or last mended) and n (times mended), for its cracks. A jar from
  // before has no date: it gets today's, saved at once, so its first crack comes a few days on (never more than 3 at once).
  function dateJars() {
    const t = new Date(), day = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
    let changed = false;
    zoo.forEach(z => { if (!z.d) { z.d = day; z.n = z.n || 0; changed = true; } });
    if (changed && !frozen) write('gullyZoo', zoo);
  }
  dateJars();
  // brief 20: back from Rampage or Plan the heist through the browser's back-forward cache, this page still holds what it
  // had before; read again what those pages saved (the ladder and the log are read fresh every time already)
  function reload() { loadS(); loadShop(); zoo = onePerPair(read('gullyZoo', [])); dateJars(); }
  const saveZoo = () => { zoo = onePerPair(zoo); write('gullyZoo', zoo); };

  const LOG_MAX = 20000;
  // extra: the word ladder adds the rung and the week
  function logAnswer(game, word, firstGo, tries, ...extra) {
    if (frozen) return;
    const log = read('gullyLog', []);
    const d = new Date();
    const stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    log.push([stamp, game, word, firstGo ? 1 : 0, tries, ...extra]);
    if (log.length > LOG_MAX) log.splice(0, log.length - LOG_MAX);
    write('gullyLog', log);
    persistOnce();
  }
  // keeping progress: this iPad's own notes, and asking it once, quietly, after his first answer, to keep the game's
  // storage (as Scurries does). Nothing on screen changes either way.
  const keep = () => read('gullyKeep', {});
  function keepSet(o) { const k = Object.assign(keep(), o); write('gullyKeep', k); return k; }
  function persistOnce() {
    if ('persisted' in keep()) return;
    keepSet({ persisted: null });
    try {
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().then(r => keepSet({ persisted: !!r }), () => keepSet({ persisted: false }));
    } catch (e) { /* not offered: fine */ }
  }

  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  function stamp() {
    const t = today();
    if (S.last === t) return;
    const y = new Date(Date.now() - 864e5);
    const yt = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, '0')}-${String(y.getDate()).padStart(2, '0')}`;
    S.streak = S.last === yt ? S.streak + 1 : 1;
    S.last = t;
    save();
  }
  // a streak only counts if it reached today or yesterday
  function liveStreak() {
    const y = new Date(Date.now() - 864e5);
    const yt = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, '0')}-${String(y.getDate()).padStart(2, '0')}`;
    return (S.last === today() || S.last === yt) ? S.streak : 0;
  }

  // the city ranks (brief 23-35 A, Rory 3 Dec 21:52): on words got (spelled whole on two days) across every week, so they
  // last months (City Legend at 220). The old ranks ran on chips and topped out in the first week; their top one, Chip
  // Lord (300 chips ever earned), is kept as a badge (chipLord). Nothing new is saved: words got are read from the ladder.
  const RANKS = [[0, 'Bin Raider'], [15, 'Harbour Hand'], [40, 'Prom Prowler'], [80, 'Castle Crasher'], [140, 'Street Boss'], [220, 'City Legend']];
  const CHIP_LORD = 300;
  const gotSt = st => (window.WEEK && WEEK.isGot ? WEEK.isGot(st) : (st.days || []).length >= 2);
  function wordsGot(ladder = read('gullyLadder', {})) { let n = 0; for (const wk of Object.values(ladder || {})) for (const st of Object.values((wk && wk.words) || {})) if (st && gotSt(st)) n++; return n; }
  const chipLord = (earned = Math.max(S.earned || 0, S.chips || 0)) => earned >= CHIP_LORD;
  function rank(got = wordsGot()) {
    let i = 0;
    RANKS.forEach((r, k) => { if (got >= r[0]) i = k; });
    const next = RANKS[i + 1];
    return { i, name: RANKS[i][1], next: next ? next[1] : null, need: next ? next[0] - got : 0, got,
      pct: next ? (got - RANKS[i][0]) / (next[0] - RANKS[i][0]) : 1 };
  }

  window.STORE = { S, save, get zoo() { return zoo; }, set zoo(z) { zoo = z; }, saveZoo, logAnswer, readLog: () => read('gullyLog', []), stamp, liveStreak, rank, RANKS, wordsGot, chipLord, DEFAULTS, earn, shop, saveShop, resetShop,
    keep, keepSet, freeze: () => { frozen = true; }, unfreeze: () => { frozen = false; }, reload };
})();
