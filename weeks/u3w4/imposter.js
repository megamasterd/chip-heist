/* This week's Imposter cases (brief 7). Checked by a person before they reach a child, like the rest of the week.
   Rory's ruling: no made-up misspellings anywhere. Every word here is real and spelled right; the pigeon's mischief
   is a real word in the wrong place.
   looks:  the week's own lookalikes. items: a sentence with _ for the gap, a: the word that fits, and, where it's
           drawn, scene: the picture for each word (a wrong pick plays out) and oops: the line for a wrong pick.
   swaps:  a line of this week's story (story.js line number) with one real word swapped in.
   labels: the week's picture with its labels (map units, 400 x 250); the pigeon swaps two of the `swap` words.
   Voice keys (voice E, tools/imposter_voice.py, in this week's voice folder): im-u3w4-look-<id>-<n>,
   im-u3w4-why-<word>, im-u3w4-oops-<id>-<n>, im-u3w4-swap-<line> (the line as the pigeon left it),
   im-u3w4-mean-<word>. The block between DATA and END is strict JSON.
   noswap (brief 26): the week's sentences struck after a person read them as the pigeon leaves them (tools/new-week.py
   swaps): with the pigeon's word in, each still makes sense, or nearly, so he'd have no fair word to find. "<word>:<n>",
   n = 0 or 1, the word's first or second sentence. swapsRead: the stamp of that read (new-week.py swaps --read). */
window.GCH_WEEKS = window.GCH_WEEKS || {};
window.GCH_WEEKS.u3w4 = Object.assign(window.GCH_WEEKS.u3w4 || {}, { imposter: /*DATA*/{
 "swapsRead": "f78e11ce43e8",
 "noswap": ["authority:0", "contour:1", "country:0", "county:0", "county:1", "estuary:1", "habitat:1", "island:0", "landscape:0", "landscape:1"],
 "looks": [
  {"id": "desert", "words": ["desert", "dessert"], "chunks": {"dessert": "des.sert"},
   "items": [
    {"s": "Gordon got lost in the _ and ran out of water.", "a": "desert",
     "scene": {"desert": "dunes", "dessert": "pudding"},
     "oops": {"dessert": "Gordon is lost in a giant pudding."}},
    {"s": "After the chips, Gordon had sticky toffee pudding for _.", "a": "dessert",
     "scene": {"dessert": "bowl", "desert": "sandbowl"},
     "oops": {"desert": "Gordon's pudding is a bowl of sand."}}],
   "why": {"desert": "A desert is hot, dry and sandy. One s.",
           "dessert": "Dessert is pudding. Two s's, like a second helping."}},
  {"id": "country", "words": ["country", "county"],
   "items": [
    {"s": "Scotland is a _ with a lot of rain.", "a": "country"},
    {"s": "A _ is just one part of a country.", "a": "county"}],
   "why": {"country": "A country is a whole land with its own name, like Scotland.",
           "county": "A county is one part of a country."}}
 ],
 "swaps": [
  {"line": 16, "right": "desert", "wrong": "dessert"},
  {"line": 1, "right": "country", "wrong": "county"},
  {"line": 14, "right": "there", "wrong": "their"},
  {"line": 18, "right": "wear", "wrong": "were"},
  {"line": 20, "right": "habitat", "wrong": "climate"},
  {"line": 7, "right": "estuary", "wrong": "habitat"}
 ],
 "labels": {
  "pic": "atlas",
  "spots": [
   {"w": "river", "x": 14, "y": 76},
   {"w": "estuary", "x": 92, "y": 118},
   {"w": "island", "x": 216, "y": 138},
   {"w": "contour", "x": 40, "y": 204},
   {"w": "sea", "x": 322, "y": 178}
  ],
  "swap": ["estuary", "island", "contour"]
 }
}/*END*/ });
