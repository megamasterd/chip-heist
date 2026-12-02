/* Gully's Chip Heist: every word, sentence and story the game uses.
   The block between DATA and END is strict JSON: tools/voice.py reads it to record the voice, so keep it JSON
   (double quotes, no trailing commas, no comments inside).

   Words are written in sound chunks with dots: "sh.i.p". A word may end ":emoji" for Snipe the Pic.
   Tricky words carry a "!" before each chunk that does not sound the way it looks: "s.!ai.d".
   Rory's own lists are kept as he wrote them, except the tricky words, which were split into single letters
   and are now split by sound with the tricky part marked (reading-rule fix 5).
   Every sentence and line here is checked by a person before it reaches a child. */
window.GCH_WORDS = /*DATA*/{
 "levels": [
  {"id": "blends", "name": "Blends", "hidden": true,
   "words": ["f.r.o.g:🐸", "c.r.a.b:🦀", "d.r.u.m:🥁", "f.l.a.g:🚩", "s.w.i.m:🏊", "t.e.n.t:⛺", "c.l.a.p:👏", "s.l.e.d:🛷", "g.i.f.t:🎁"]},
  {"id": "sh", "name": "sh ch th ck",
   "words": ["sh.i.p:🚢", "f.i.sh:🐟", "ch.i.ck:🐥", "d.u.ck:🦆", "th.u.m.b:👍", "sh.e.ll:🐚", "t.r.u.ck:🚚", "s.o.ck:🧦"]},
  {"id": "vowel", "name": "ai ee oa oo igh",
   "words": ["t.r.ai.n:🚆", "s.n.ai.l:🐌", "r.ai.n:🌧️", "t.r.ee:🌳", "b.ee:🐝", "b.oa.t:⛵", "g.oa.t:🐐", "m.oo.n:🌙", "s.p.oo.n:🥄", "l.igh.t:💡"]},
  {"id": "magic", "name": "Magic e",
   "words": ["c.a.k.e:🎂", "k.i.t.e:🪁", "b.o.n.e:🦴", "c.u.b.e:🧊", "s.n.a.k.e:🐍", "r.o.s.e:🌹", "p.l.a.n.e:✈️", "s.m.i.l.e:😊"]},
  {"id": "rvowel", "name": "ar or ir ur",
   "words": ["c.ar:🚗", "s.t.ar:⭐", "sh.ar.k:🦈", "b.ir.d:🐦", "g.ir.l:👧", "c.or.n:🌽", "f.or.k:🍴", "ch.ur.ch:⛪"]},
  {"id": "big", "name": "Big words",
   "words": ["vil.lain:🦹", "mon.ster:👾", "ro.bot:🤖", "rock.et:🚀", "dan.ger:⚠️", "at.tack:⚔️", "ex.plode:💥", "dis.as.ter:🌋", "in.vis.i.ble:👻", "sec.ret:🤫"]},
  {"id": "tricky", "name": "Tricky words",
   "words": ["s.!ai.d", "w.!a.s", "b.e.c.!au.se", "th.!ey", "c.!oul.d", "p.!eo.p.le", "f.r.!ie.n.d", "d.!oe.s", "s.!ch.oo.l", "l.!au.!gh", "th.!ere", "wh.!ere", "w.!oul.d"]}
 ],
 "sentences": {
  "frog": "The frog jumped into the pond.",
  "crab": "A crab ran across the sand.",
  "drum": "Gully banged the drum to wake up the whole street.",
  "flag": "The pirate flag flapped in the wind.",
  "swim": "Seals swim in the harbour every morning.",
  "tent": "Our tent blew away in the storm.",
  "clap": "The crowd began to clap and cheer.",
  "sled": "We raced down the hill on a sled.",
  "gift": "She wrapped the gift in shiny paper.",
  "ship": "The ship sailed out of the harbour.",
  "fish": "Gully nicked a fish from the boat.",
  "chick": "The chick hatched out of its egg.",
  "duck": "A duck waddled across the road.",
  "thumb": "She held up her thumb to say yes.",
  "shell": "I found a shell on the beach.",
  "truck": "The chip truck parked by the beach.",
  "sock": "The goat ate my sock.",
  "train": "We took the train to Dundee.",
  "snail": "The snail left a slimy trail.",
  "rain": "It is pouring with rain again.",
  "tree": "The cat got stuck up a tree.",
  "bee": "A bee buzzed around the flowers.",
  "boat": "The fishing boat came back full of fish.",
  "goat": "The goat climbed onto the roof.",
  "moon": "The moon was full and bright.",
  "spoon": "Stir the soup with a spoon.",
  "light": "Switch on the light, it is dark in here.",
  "cake": "Gully ate the whole birthday cake.",
  "kite": "My kite flew high above the beach.",
  "bone": "The dog buried its bone in the garden.",
  "cube": "Drop an ice cube in your juice.",
  "snake": "The snake hissed and slid away.",
  "rose": "A red rose grew by the gate.",
  "plane": "The plane took off over the sea.",
  "smile": "The villain gave a sneaky smile.",
  "car": "The car was stuck in traffic.",
  "star": "Make a wish on a shooting star.",
  "shark": "The shark swam past the boat.",
  "bird": "A big bird landed on the bin.",
  "girl": "The girl scored the winning goal.",
  "corn": "Pop the corn in the pan.",
  "fork": "Gully never eats chips with a fork.",
  "church": "The church bells rang at noon.",
  "villain": "Every story needs a villain.",
  "monster": "The monster rose up out of the sea.",
  "robot": "The robot beeped and rolled away.",
  "rocket": "The rocket blasted off into space.",
  "danger": "Danger! The bridge is broken.",
  "attack": "The seagulls began their chip attack.",
  "explode": "The fireworks explode over the beach.",
  "disaster": "Dropping your chips is a disaster.",
  "invisible": "With the cloak on, he was invisible.",
  "secret": "Gully has a secret chip stash.",
  "said": "Mum said it was time for tea.",
  "was": "It was a windy day.",
  "because": "I wore a coat because it was cold.",
  "they": "They went to the beach.",
  "could": "Could you pass the ketchup?",
  "people": "Lots of people were at the match.",
  "friend": "My friend came to play.",
  "does": "Does anybody know where my chips went?",
  "school": "We walk to school.",
  "laugh": "The joke made everyone laugh.",
  "there": "There is a seagull on the roof.",
  "where": "Where did my chips go?",
  "would": "Would you like some chips?"
 },
 "flips": [["bad","dad"],["big","dig"],["bog","dog"],["bark","dark"],["bump","dump"],["bed","dead"],["pin","bin"],["pig","big"],["pat","bat"],["was","saw"],["on","no"],["top","pot"],["tip","pit"],["form","from"],["buck","duck"],["bent","dent"],["quit","quite"],["bud","dud"]],
 "stories": [
  {"title": "The Great Chip Heist", "lines": ["Every night, Gully watched the chip shop on the corner.", "He knew when the fryer stopped and when the bins came out.", "Tonight, he had a plan, and he had a crew.", "Three gulls would cause chaos at the front door.", "While the staff chased them, Gully would slip in the back.", "The plan was perfect, until a cat sat on the bin lid.", "Gully stared at the cat. The cat stared back.", "\"This town is not big enough for both of us,\" said Gully."]},
  {"title": "The Thing Under Union Street", "lines": ["Deep under the city, something woke up.", "It had slept for a thousand years under the granite.", "The ground shook, and a crack ran down the middle of the road.", "People ran, but one boy stood still and looked down.", "Two huge yellow eyes blinked up at him from the dark.", "\"Are you a monster?\" the boy asked.", "\"No,\" said a deep voice. \"I am just hungry.\"", "The boy thought for a moment, then held out his chips."]},
  {"title": "The Goat Who Broke Everything", "lines": ["Nobody knew where the goat came from.", "On Monday, it headbutted a bin into the harbour.", "On Tuesday, it ate the head teacher's homework pile.", "By Friday, it was standing on the roof of the school.", "The whole town shouted, \"Get that goat down!\"", "The goat looked at them all and did a backflip.", "Then it vanished, and nobody has seen it since.", "Some say it is still out there, waiting."]}
 ],
 "monsters": [
  {"id": "grumblor", "name": "Grum.blor", "body": "#3f7a35", "dark": "#24481f", "shell": "#4f8f3f", "shade": "#2b5523", "glow": "#d8ff6b"},
  {"id": "skronk", "name": "Skron.ka.doo.dle", "body": "#45286b", "dark": "#26143d", "shell": "#5d3590", "shade": "#331c56", "glow": "#fff36b"},
  {"id": "mawfish", "name": "Me.ga Maw.fish", "body": "#1f5f73", "dark": "#123845", "shell": "#2c7f98", "shade": "#174a5a", "glow": "#8ff7ff"}
 ],
 "letters": {"a": "ay", "b": "bee", "c": "see", "d": "dee", "e": "ee", "f": "eff", "g": "gee", "h": "aitch", "i": "eye", "j": "jay", "k": "kay", "l": "ell", "m": "em", "n": "en", "o": "oh", "p": "pee", "q": "cue", "r": "are", "s": "ess", "t": "tee", "u": "you", "v": "vee", "w": "double you", "x": "ex", "y": "why", "z": "zed"}
}/*END*/;

/* ---------- helpers built on the data ---------- */
(function () {
  const D = window.GCH_WORDS;

  // "s.!ai.d:😊" -> {word:'said', parts:['s','ai','d'], tricky:[1], pic:'😊'}
  function parseWord(t) {
    const [spec, pic] = t.split(':');
    const raw = spec.split('.').filter(Boolean);
    const tricky = [];
    const parts = raw.map((p, i) => { if (p[0] === '!') { tricky.push(i); return p.slice(1); } return p; });
    return { word: parts.join(''), parts, tricky, pic: pic || '' };
  }

  // Sound chunks for words nobody split by hand (school spellings). Longest match first.
  const GRAPHEMES = ['tch', 'dge', 'igh', 'air', 'ear', 'eer', 'ure', 'ore', 'oor', 'our', 'ough', 'augh',
    'sh', 'ch', 'th', 'wh', 'ph', 'ck', 'ng', 'qu', 'kn', 'wr', 'mb',
    'ai', 'ay', 'ee', 'ea', 'oa', 'ow', 'oo', 'ou', 'oi', 'oy', 'ue', 'ew', 'ie', 'ey', 'au', 'aw',
    'ar', 'or', 'ir', 'ur', 'er', 'll', 'ss', 'ff', 'zz'].sort((a, b) => b.length - a.length);

  const KNOWN = {};
  D.levels.forEach(l => l.words.forEach(t => { const w = parseWord(t); if (w.parts.length > 1 || !KNOWN[w.word]) KNOWN[w.word] = w; }));

  function chunk(word) {
    word = String(word).toLowerCase().trim();
    if (word.includes('.')) return parseWord(word.replace(/[^a-z.'!]/g, ''));
    const clean = word.replace(/[^a-z']/g, '');
    if (KNOWN[clean]) return { ...KNOWN[clean], pic: '' };
    const parts = [];
    let i = 0;
    const letters = clean.replace(/'/g, '');
    while (i < letters.length) {
      const g = GRAPHEMES.find(x => letters.startsWith(x, i));
      // a trailing magic e stays its own chunk, as in Rory's lists (c.a.k.e)
      if (g && !(g.length === 2 && i + 2 === letters.length && /e$/.test(g) && g !== 'ee' && g !== 'ue' && g !== 'ie' && g !== 'ey')) { parts.push(g); i += g.length; }
      else { parts.push(letters[i]); i++; }
    }
    return { word: letters, parts, tricky: [], pic: '' };
  }

  // spare tiles: the common confusions for each chunk
  const SWAP = { b: 'd', d: 'b', p: 'q', q: 'p', m: 'n', n: 'm', ee: 'ea', ea: 'ee', ai: 'ay', ay: 'ai', oa: 'ow', ow: 'oa', oo: 'ue', ue: 'oo',
    sh: 'ch', ch: 'sh', th: 'f', ck: 'k', k: 'ck', ar: 'or', or: 'ar', ir: 'ur', ur: 'er', er: 'ur', igh: 'ie', ie: 'igh', e: 'a', a: 'e', i: 'e', o: 'u', u: 'o',
    ey: 'ay', oul: 'ood', eo: 'ee', oe: 'u', au: 'or', ere: 'air', gh: 'f', se: 's', le: 'el', ll: 'l', mb: 'm', s: 'z', c: 'k', w: 'wh', wh: 'w',
    lain: 'lane', ster: 'stir', bot: 'bod', et: 'it', ger: 'jer', tack: 'tak', plode: 'plod', as: 'az', ter: 'tur', vis: 'viz', ble: 'bel', ret: 'rit',
    vil: 'vill', mon: 'mun', ro: 'roe', rock: 'rok', dan: 'dain', at: 'att', ex: 'ecks', dis: 'diss', in: 'en', sec: 'seck' };
  const DECOY = ['a', 'e', 'i', 'o', 'u', 'b', 'd', 'p', 'sh', 'ch', 'th', 'ck', 'ee', 'ai', 'oa', 's', 't', 'n'];

  function decoys(parts, n = 3) {
    const out = new Set();
    parts.forEach(p => { if (SWAP[p] && !parts.includes(SWAP[p])) out.add(SWAP[p]); });
    const pool = DECOY.slice().sort(() => Math.random() - .5);
    for (const d of pool) { if (out.size >= n) break; if (!parts.includes(d)) out.add(d); }
    return [...out].sort(() => Math.random() - .5).slice(0, n);
  }

  const levels = D.levels.map(l => ({ id: l.id, name: l.name, hidden: !!l.hidden, words: l.words.map(parseWord) }));
  const monsters = D.monsters.map(m => ({ ...m, parts: m.name.split(' ').map(w => w.split('.')), plain: m.name.replace(/\./g, '') }));

  // file keys for the recorded voice (must match tools/voice.py)
  const slug = t => String(t).toLowerCase().replace(/'/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'x';
  const storyWord = w => w.toLowerCase().replace(/[^a-z']/g, '');

  window.GCH_W = { D, parseWord, chunk, decoys, levels, monsters, slug, storyWord };
})();
