/* Rampage's words: this week's school list, kept as ONE list, because a new list comes every week.
   To change the words: edit the list below, then record them in the game voice from the project folder:
       <voice venv python> tools/voice.py record --voice E
   (tools/voice.py reads this file; the README of the voice tools is at the top of that file.)

   Each word is split into syllable chunks with dots. [Brackets] mark the tricky bit, which is shown in its own colour
   when the word is finished. tip: a short note shown with the finished word (leave it out for none).
   decoys: chunks that look close to the real ones; they drop from the buildings as fakes. Never a real chunk of the word.
   The block between DATA and END is strict JSON (double quotes, no trailing commas, no comments inside).
   Every list is checked by a person before it reaches a child. */
window.RAMPAGE_WORDS = /*DATA*/{
 "name": "Geography words",
 "words": [
  {"w": "a.br[oa]d", "tip": "oa says or", "decoys": ["brawd", "brode", "ab"]},
  {"w": "at.las", "decoys": ["att", "lass", "us"]},
  {"w": "[au].thor.i.ty", "tip": "au says or", "decoys": ["or", "aw", "ther", "tee"]},
  {"w": "cli.m[ate]", "tip": "ate says it", "decoys": ["mit", "clie", "mat"]},
  {"w": "con.t[our]", "tip": "our says oor", "decoys": ["tor", "ton", "cont"]},
  {"w": "c[ou]n.try", "tip": "ou says u", "decoys": ["count", "cun", "tree"]},
  {"w": "c[ou]n.ty", "tip": "ou says ow", "decoys": ["count", "cown", "tee"]},
  {"w": "de[s].ert", "tip": "one s: desert, not dessert", "decoys": ["dess", "dez", "urt"]},
  {"w": "e.ro.[sion]", "tip": "sion says zhun", "decoys": ["tion", "shun", "roe"]},
  {"w": "es.tu.a.ry", "decoys": ["ess", "tue", "rey"]},
  {"w": "hab.i.tat", "decoys": ["habb", "tatt", "it"]},
  {"w": "in.ter.na.[tion].al", "tip": "tion says shun", "decoys": ["sion", "shun", "nar", "ul"]},
  {"w": "i[s].land", "tip": "the s is silent", "decoys": ["eye", "ile", "lend"]},
  {"w": "land.scape", "decoys": ["lan", "skape", "scap"]}
 ]
}/*END*/;
