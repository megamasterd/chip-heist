/* This week's words (the geography list). One list, checked by a person before it reaches a child.
   w: syllable chunks split with dots; [brackets] mark the tricky bit (boxed in its own colour when the word is done).
   tip: a short note about the tricky bit. fakes: lookalikes dropped as fakes in Rampage: real words only, at his level
   (Rory's ruling on brief 7; brief 16), never one of the word's own chunks.
   fix: for a word with no tricky bit, which letters go missing on the Fix it rung (0 = the first letter).
   mean: a one-line meaning. s: two sentences that use the word.
   weekOf: the Monday of his school week (brief 16): this week is the newest week whose Monday has come.
   The block between DATA and END is strict JSON: tools/voice.py reads it to record the voice. */
window.GCH_WEEKS = window.GCH_WEEKS || {};
window.GCH_WEEKS.u3w4 = Object.assign(window.GCH_WEEKS.u3w4 || {}, { words: /*DATA*/{
 "id": "u3w4",
 "title": "Geography words",
 "weekOf": "2026-11-30",
 "heist": {"place": "The chip van", "district": "harbour"},
 "words": [
  {"w": "a.br[oa]d", "tip": "oa says or", "fakes": ["board", "bread", "an"],
   "mean": "In another country, not your own.",
   "s": ["Gordon wants to go abroad, somewhere with camels.", "Gully has never been abroad. He gets seasick in a puddle."]},
  {"w": "at.las", "fix": [3], "fakes": ["last", "lass", "as"],
   "mean": "A book of maps.",
   "s": ["Quill opened the atlas at the map of Scotland.", "An atlas makes a very good doorstop."]},
  {"w": "[au].thor.i.ty", "tip": "au says or", "fakes": ["or", "thaw", "toy"],
   "mean": "The power to be in charge, or the people who are in charge.",
   "s": ["The pigeon from the Harbour Authority was in charge of the island.", "Gully does not get on with anyone in authority."]},
  {"w": "cli.m[ate]", "tip": "ate says it", "fakes": ["mat", "meat", "clip"],
   "mean": "The usual weather in a place, year after year.",
   "s": ["Scotland has a cold, wet climate.", "Gordon wanted a hot climate. He got rain."]},
  {"w": "con.t[our]", "tip": "our says oor", "fakes": ["tore", "ton", "cone"],
   "mean": "A line on a map that joins places at the same height.",
   "s": ["The contour lines were close together, so the hill was steep.", "Granite counted every contour line on the map."]},
  {"w": "c[ou]n.try", "tip": "ou says u", "fakes": ["count", "coin", "tree"],
   "mean": "A land with its own name and its own people, like Scotland.",
   "s": ["Every country in the world is in the atlas.", "Scotland is a country with a lot of rain."]},
  {"w": "c[ou]n.ty", "tip": "ou says ow", "fakes": ["count", "cow", "toy"],
   "mean": "One part of a country.",
   "s": ["A county is just one part of a country.", "The island is in the same county as the chip shop."]},
  {"w": "de[s].ert", "tip": "one s: desert, not dessert", "fakes": ["dress", "does", "art"],
   "mean": "A very dry place with hardly any rain.",
   "s": ["A desert is hot and dry, with sand for miles.", "Desert has one s. Dessert, with two, is pudding."]},
  {"w": "e.ro.[sion]", "tip": "sion says zhun", "fakes": ["shun", "row", "son"],
   "mean": "Land being worn away, slowly, by water, wind or ice.",
   "s": ["Erosion wore the cliff away, one tiny bit at a time.", "The waves caused the erosion of the beach."]},
  {"w": "es.tu.a.ry", "fix": [3], "fakes": ["two", "ray", "yes"],
   "mean": "The wide part of a river where it meets the sea.",
   "s": ["The crew crossed the estuary in a pedal boat.", "Seals sunbathe on the sand in the estuary."]},
  {"w": "hab.i.tat", "fix": [3], "fakes": ["hat", "tab", "it"],
   "mean": "The natural home of an animal or a plant.",
   "s": ["The island is the habitat of four hundred puffins.", "A pond is a good habitat for frogs."]},
  {"w": "in.ter.na.[tion].al", "tip": "tion says shun", "fakes": ["shun", "near", "all"],
   "mean": "Between countries, or from lots of countries.",
   "s": ["The Golden Chip was an international treasure.", "Gordon wants an international goat passport."]},
  {"w": "i[s].land", "tip": "the s is silent", "fakes": ["eye", "lend", "lane"],
   "mean": "Land with water all the way round it.",
   "s": ["The Golden Chip sat on a tiny island.", "You need a boat to get to the island."]},
  {"w": "land.scape", "fix": [4, 5], "tip": "two words joined: land and scape", "fakes": ["lend", "shape", "scrape"],
   "mean": "Everything you can see across a wide stretch of land.",
   "s": ["Grumblor's burp changed the whole landscape.", "The landscape was all rocks and puffins."]}
 ]
}/*END*/ });
