/* Gully's Chip Heist: what the game remembers, kept on this device only (localStorage).
   Nothing about the player is sent anywhere. Every saved name starts with "gully" (the site shares its address
   with Rory's other GitHub Pages sites).
   gully      settings and progress (the same key as Rory's first file, so chips and the school list carry over)
   gullyZoo   Brainrot Lab creatures (unchanged from Rory's file)
   gullyLog   every answer: [date-time, game, word, right first go (1/0), tries]. Invisible for now; stages 3 and 5 read it. */
(function () {
  const LEVEL_IDS = ['blends', 'sh', 'vowel', 'magic', 'rvowel', 'big', 'tricky', 'mine'];
  const DEFAULTS = {
    chips: 0, streak: 0, last: '', level: 'sh', mine: '',
    size: 1, wide: false, speed: 1, voice: '', vVol: 1, fxVol: .8, motion: 'auto', showBlends: false,
  };
  const S = Object.assign({}, DEFAULTS);
  const read = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };

  Object.assign(S, read('gully', {}));
  // Rory's file stored the level as a list position and the voice rate for the iPad voice
  if (typeof S.level === 'number') S.level = LEVEL_IDS[S.level] || 'sh';
  if ('rate' in S) { delete S.rate; }

  const save = () => write('gully', S);

  let zoo = read('gullyZoo', []);
  const saveZoo = () => write('gullyZoo', zoo.slice(0, 40));

  const LOG_MAX = 20000;
  // extra: the word ladder adds the rung and the week
  function logAnswer(game, word, firstGo, tries, ...extra) {
    const log = read('gullyLog', []);
    const d = new Date();
    const stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    log.push([stamp, game, word, firstGo ? 1 : 0, tries, ...extra]);
    if (log.length > LOG_MAX) log.splice(0, log.length - LOG_MAX);
    write('gullyLog', log);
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

  const RANKS = [[0, 'Noob'], [25, 'Rookie'], [75, 'Pro'], [150, 'Legend'], [300, 'Chip Lord']];
  function rank(chips = S.chips) {
    let i = 0;
    RANKS.forEach((r, k) => { if (chips >= r[0]) i = k; });
    const next = RANKS[i + 1];
    return { i, name: RANKS[i][1], next: next ? next[1] : null, need: next ? next[0] - chips : 0,
      pct: next ? (chips - RANKS[i][0]) / (next[0] - RANKS[i][0]) : 1 };
  }

  window.STORE = { S, save, get zoo() { return zoo; }, set zoo(z) { zoo = z; }, saveZoo, logAnswer, readLog: () => read('gullyLog', []), stamp, liveStreak, rank, RANKS, DEFAULTS };
})();
