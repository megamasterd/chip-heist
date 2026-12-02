/* Plan the heist (toy B): every word the toy shows or says.
   The block between DATA and END is strict JSON: tools/toy_plan_voice.py reads it to record each tile, word and line
   in voice E, so keep it JSON (double quotes, no trailing commas, no comments inside).

   "topic" is this week's school list (Rory's photo, 2 Dec 2026: Unit 3 Week 4, Geography). A new list each week
   goes here. "chunks" splits a word into syllables with dots; a silent letter sits in square brackets: "i[s].land".
   A tile's text can hold a topic word in braces, "to the {island}": it shows in chunks and the scene draws it.
   Every word and line here is checked by a person before it reaches a child (the line list in briefs/gate/). */
window.PLAN_WORDS = /*DATA*/{
 "topic": {
  "name": "Geography",
  "words": [
   {"id": "abroad", "chunks": "a.broad", "means": "In or to another country."},
   {"id": "atlas", "chunks": "at.las", "means": "A book of maps."},
   {"id": "authority", "chunks": "au.thor.i.ty", "means": "The people in charge. Here, the harbour boss and their boat."},
   {"id": "climate", "chunks": "cli.mate", "means": "The weather a place usually has, year after year."},
   {"id": "contour", "chunks": "con.tour", "means": "A line on a map that joins places at the same height."},
   {"id": "country", "chunks": "coun.try", "means": "A land with its own name, flag and leaders."},
   {"id": "county", "chunks": "coun.ty", "means": "A part of a country, with its own name."},
   {"id": "desert", "chunks": "des.ert", "means": "A very dry place where it hardly ever rains."},
   {"id": "erosion", "chunks": "e.ro.sion", "means": "Land being worn away by water, wind or ice."},
   {"id": "estuary", "chunks": "es.tu.a.ry", "means": "Where a river meets the sea."},
   {"id": "habitat", "chunks": "hab.i.tat", "means": "The place an animal lives."},
   {"id": "international", "chunks": "in.ter.na.tion.al", "means": "Between different countries."},
   {"id": "island", "chunks": "i[s].land", "means": "Land with water all the way round it."},
   {"id": "landscape", "chunks": "land.scape", "means": "Everything you can see across the land: hills, fields and rivers."}
  ]
 },
 "tiles": [
  {"id": "o-midnight", "kind": "open", "text": "at midnight,", "fx": "night"},
  {"id": "o-suddenly", "kind": "open", "text": "suddenly,", "fx": "fast"},
  {"id": "o-fog", "kind": "open", "text": "in thick fog,", "fx": "fog"},
  {"id": "o-hot", "kind": "open", "text": "in a hot {climate},", "fx": "hot"},
  {"id": "o-freezing", "kind": "open", "text": "in a freezing {climate},", "fx": "ice"},
  {"id": "o-erosion", "kind": "open", "text": "after years of {erosion},", "fx": "erosion"},
  {"id": "o-fair", "kind": "open", "text": "at the {international} fair,", "fx": "fair"},

  {"id": "n-gully", "kind": "noun", "text": "Gully", "name": true, "e": "gully"},
  {"id": "n-gulls", "kind": "noun", "text": "the gulls", "plural": true, "e": "gulls"},
  {"id": "n-crab", "kind": "noun", "text": "the crab", "e": "crab"},
  {"id": "n-grumblor", "kind": "noun", "text": "Grumblor", "name": true, "e": "grumblor"},
  {"id": "n-authority", "kind": "noun", "text": "the {authority}", "e": "authority"},
  {"id": "n-chips", "kind": "noun", "text": "the chips", "plural": true, "e": "chips"},
  {"id": "n-bin", "kind": "noun", "text": "the bin", "e": "bin"},
  {"id": "n-van", "kind": "noun", "text": "the chip van", "e": "van"},
  {"id": "n-ferry", "kind": "noun", "text": "the ferry", "e": "ferry"},
  {"id": "n-statue", "kind": "noun", "text": "the statue", "e": "statue"},
  {"id": "n-atlas", "kind": "noun", "text": "the {atlas}", "e": "atlas"},
  {"id": "n-landscape", "kind": "noun", "text": "the {landscape}", "e": "landscape"},

  {"id": "v-drops", "kind": "verb", "text": "drops", "base": "drop", "act": "throw", "power": 0},
  {"id": "v-tosses", "kind": "verb", "text": "tosses", "base": "toss", "act": "throw", "power": 1},
  {"id": "v-kicks", "kind": "verb", "text": "kicks", "base": "kick", "act": "throw", "power": 2},
  {"id": "v-throws", "kind": "verb", "text": "throws", "base": "throw", "act": "throw", "power": 2},
  {"id": "v-hurls", "kind": "verb", "text": "hurls", "base": "hurl", "act": "throw", "power": 3},
  {"id": "v-launches", "kind": "verb", "text": "launches", "base": "launch", "act": "throw", "power": 4},
  {"id": "v-smashes", "kind": "verb", "text": "smashes", "base": "smash", "act": "smash", "power": 3},
  {"id": "v-wrecks", "kind": "verb", "text": "wrecks", "base": "wreck", "act": "smash", "power": 4},
  {"id": "v-carries", "kind": "verb", "text": "carries", "base": "carry", "act": "carry"},
  {"id": "v-drives", "kind": "verb", "text": "drives", "base": "drive", "act": "drive"},
  {"id": "v-sails", "kind": "verb", "text": "sails", "base": "sail", "act": "sail"},
  {"id": "v-flies", "kind": "verb", "text": "flies", "base": "fly", "act": "fly"},
  {"id": "v-pushes", "kind": "verb", "text": "pushes", "base": "push", "act": "push"},

  {"id": "p-van", "kind": "place", "text": "into the chip van", "at": "van"},
  {"id": "p-statue", "kind": "place", "text": "at the statue", "at": "statue"},
  {"id": "p-roof", "kind": "place", "text": "off the roof", "at": "roof", "from": true},
  {"id": "p-harbour", "kind": "place", "text": "into the harbour", "at": "harbour"},
  {"id": "p-island", "kind": "place", "text": "to the {island}", "at": "island"},
  {"id": "p-estuary", "kind": "place", "text": "up the {estuary}", "at": "estuary"},
  {"id": "p-desert", "kind": "place", "text": "across the {desert}", "at": "desert"},
  {"id": "p-abroad", "kind": "place", "text": "{abroad}", "at": "abroad"},
  {"id": "p-country", "kind": "place", "text": "to another {country}", "at": "abroad"},
  {"id": "p-county", "kind": "place", "text": "across the {county}", "at": "county"},
  {"id": "p-contour", "kind": "place", "text": "along the {contour}", "at": "contour", "route": true},
  {"id": "p-landscape", "kind": "place", "text": "over the {landscape}", "at": "hills", "route": true},
  {"id": "p-habitat", "kind": "place", "text": "to the {habitat}", "at": "habitat"},
  {"id": "p-moon", "kind": "place", "text": "at the moon", "at": "moon"},

  {"id": "h-gently", "kind": "how", "text": "very gently", "power": -1},
  {"id": "h-fast", "kind": "how", "text": "very fast", "power": 1},
  {"id": "h-catapult", "kind": "how", "text": "with a catapult", "power": 2},
  {"id": "h-atlas", "kind": "how", "text": "with the {atlas}"},
  {"id": "h-disguise", "kind": "how", "text": "in disguise"},

  {"id": "j-andthen", "kind": "join", "text": "and then"},
  {"id": "j-but", "kind": "join", "text": "but"},
  {"id": "j-so", "kind": "join", "text": "so"},
  {"id": "j-because", "kind": "join", "text": "because"},

  {"id": "and", "kind": "and", "text": "and"},
  {"id": "comma", "kind": "mark", "text": ","},
  {"id": "stop", "kind": "mark", "text": "."}
 ],
 "jobs": [
  {"id": "chips-van", "title": "Get the chips into the chip van.", "scene": "town", "goal": "chips-in-van",
   "bank": ["o-suddenly", "o-midnight", "n-gully", "n-gulls", "n-crab", "n-grumblor", "n-chips", "n-bin", "v-drops", "v-tosses", "v-throws", "v-hurls", "v-launches", "p-van", "p-roof", "p-harbour", "p-moon", "h-gently", "h-fast", "j-andthen", "j-but"]},
  {"id": "hat", "title": "Knock the hat off the statue.", "scene": "town", "goal": "hat-off",
   "bank": ["o-erosion", "o-suddenly", "n-gully", "n-gulls", "n-crab", "n-grumblor", "n-bin", "n-chips", "n-atlas", "n-statue", "v-drops", "v-kicks", "v-throws", "v-hurls", "v-launches", "v-smashes", "p-statue", "p-roof", "p-harbour", "p-moon", "h-catapult", "h-gently", "j-andthen", "j-so", "p-habitat"]},
  {"id": "island", "title": "Hide the chips on the island.", "scene": "sea", "goal": "chips-on-island",
   "bank": ["o-freezing", "o-midnight", "n-gully", "n-gulls", "n-crab", "n-grumblor", "n-chips", "n-van", "n-ferry", "v-throws", "v-hurls", "v-launches", "v-carries", "v-drives", "v-sails", "v-flies", "p-island", "p-harbour", "p-estuary", "p-moon", "h-gently", "h-catapult", "j-andthen", "j-because"]},
  {"id": "abroad", "title": "The international chip deal. Get the chips abroad. The authority is watching.", "scene": "sea", "goal": "chips-abroad", "patrol": true,
   "bank": ["o-midnight", "o-fog", "o-fair", "n-gully", "n-gulls", "n-crab", "n-grumblor", "n-authority", "n-chips", "n-ferry", "n-van", "v-throws", "v-hurls", "v-launches", "v-drives", "v-sails", "v-flies", "v-smashes", "p-abroad", "p-country", "p-harbour", "h-disguise", "h-atlas", "j-andthen", "j-but", "j-so"]},
  {"id": "desert", "title": "Get the chip van over the hills to the desert.", "scene": "land", "goal": "van-in-desert",
   "bank": ["o-hot", "o-suddenly", "n-gully", "n-crab", "n-grumblor", "n-gulls", "n-van", "n-landscape", "n-atlas", "v-drives", "v-carries", "v-pushes", "v-flies", "v-hurls", "v-wrecks", "v-smashes", "p-desert", "p-contour", "p-landscape", "p-county", "h-atlas", "h-gently", "h-fast", "j-andthen", "j-so", "j-because"]}
 ],
 "lines": {
  "intro": "Build the plan. Then press Go.",
  "no-capital": "No capital letter at the start. The crew won't take it seriously.",
  "no-stop": "No full stop. A plan needs an end.",
  "stop-end": "The full stop goes at the very end.",
  "bad-capital": "Capitals go at the start, and on names.",
  "no-who": "Who does it? Start with someone from the crew.",
  "no-verb": "What do they do? Add a doing word.",
  "no-thing": "Do it to what? Add a thing after the doing word.",
  "list-and": "Two in a list need 'and' between them.",
  "list-comma": "Three in a list need a comma, then 'and'.",
  "comma-where": "That comma is lost. Commas go between things in a list, or after the opener.",
  "because-who": "After 'because', say who does it.",
  "two-places": "One place at a time. Try a joining word for the next bit.",
  "too-long": "That's a long plan. Even for us. Try a shorter one.",
  "opener-start": "The opener goes at the very start.",
  "order": "Those words are in a muddle. Try: who, does what, to what, where.",
  "win1": "Job done.",
  "win2": "Job done. Nobody saw a thing.",
  "win3": "That worked. Don't ask how.",
  "win4": "Flawless. Mostly.",
  "win5": "Job done. Act natural.",
  "bits": "It got there. In bits.",
  "short": "It fell short. Try a stronger doing word.",
  "short-max": "Even that fell short. Try a catapult. Or Grumblor.",
  "short-big": "Too far, even for Grumblor. Try a catapult. Or a boat.",
  "far": "Too much power. Try a gentler doing word, or very gently.",
  "spill": "The chips went everywhere except the van. Gentler.",
  "lift": "Too heavy for them. Send someone stronger, or more crew.",
  "sank": "It sank. Try sails or flies. Or change the climate.",
  "stuck-sand": "Stuck. Boats need water.",
  "stuck-ice": "The sea is frozen. Boats are stuck. Vans, though...",
  "caught": "The authority caught them. Try the dark, the fog, or a disguise.",
  "flip": "The hill was too steep. Go round it, along the contour. Or very gently.",
  "hat-stays": "The hat didn't move. Throw something harder.",
  "cant-fly": "Grumblor can't fly. He's checked.",
  "crab-fly": "The crab can't fly. It knows.",
  "thing-do": "Things can't do jobs. Pick someone from the crew.",
  "wrong-thing": "Nice. But this job is about the chips.",
  "wrong-van": "Nice. But this job is about the chip van.",
  "nowhere": "Where to? Add a place.",
  "not-there": "Close. It didn't get there.",
  "moon": "The moon has been hit. The moon is fine.",
  "eaten": "Some chips went missing. The gulls look full.",
  "soggy": "The chips are soggy. They'll dry.",
  "next": "Next job",
  "finish": "Finish",
  "replay": "Play it again",
  "all-done": "Five jobs. Five plans. Statues will be built. Small ones."
 }
}/*END*/;

/* ---------- helpers built on the data ---------- */
(function () {
  const D = window.PLAN_WORDS;
  const TOPIC = {};
  D.topic.words.forEach(w => { TOPIC[w.id] = w; });
  const TILE = {};
  D.tiles.forEach(t => { TILE[t.id] = t; });

  // "i[s].land" -> [{t:'is', silent:[1]}, {t:'land', silent:[]}] and the plain word "island"
  function chunks(spec) {
    return spec.split('.').map(part => {
      const silent = []; let t = '';
      for (let i = 0; i < part.length; i++) {
        if (part[i] === '[') { const j = part.indexOf(']', i); for (let k = i + 1; k < j; k++) { silent.push(t.length); t += part[k]; } i = j; }
        else t += part[i];
      }
      return { t, silent };
    });
  }
  const plain = spec => chunks(spec).map(c => c.t).join('');

  // the words a tile says, with braces taken out: "to the {island}" -> "to the island"
  const say = text => text.replace(/[{}]/g, '');

  // file keys for the recorded voice (must match tools/toy_plan_voice.py)
  const slug = t => String(t).toLowerCase().replace(/'/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'x';

  window.PLAN_W = { D, TOPIC, TILE, chunks, plain, say, slug };
})();
