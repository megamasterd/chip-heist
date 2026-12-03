/* This week's villain file (brief 12, Villain Files), written with this week's words (the Geography list).
   Checked by a person before it reaches a child, like the rest of the week. No made-up misspellings (Rory's ruling).
   Same shape as game/villains/files.js: the first answer is the right one; proof lines count through the file from 0.
   Voice keys (voice E, tools/villain_voice.py week u3w4, this week's voice folder): vf-<id>-<line>, vf-<id>-q<n>, -a<k>.
   The block between DATA and END is strict JSON: the voice tool reads it. */
window.GCH_WEEKS = window.GCH_WEEKS || {};
window.GCH_WEEKS.u3w4 = Object.assign(window.GCH_WEEKS.u3w4 || {}, { villain: /*DATA*/{
 "id": "authority", "case": 4, "art": "pigeon", "name": "The Harbour Authority",
 "facts": {"known": "Fining things", "seen": "The estuary", "weakness": "Hills"},
 "pages": [
  ["Nobody gave the pigeon a job. He just turned up one day in a very small hat.",
   "He said he was the Harbour Authority, and that the whole estuary was his."],
  ["He fines boats for being too wet. He fines gulls for breathing near the island.",
   "He keeps an atlas under his wing, with every county in Scotland circled in red."],
  ["He has never once flown up a hill. He walks the long way round every contour.",
   "Last seen: buying a one-way ferry ticket. Going abroad."]],
 "questions": [
  {"q": "What does the pigeon want?", "a": ["To be in charge of everything", "A bigger hat", "To learn to swim"], "proof": [1, 3]},
  {"q": "What is his weakness?", "a": ["Hills", "Rain", "Boats"], "proof": [4]},
  {"q": "Where is he going next?", "a": ["Abroad", "The island", "The chip shop"], "proof": [5]}]
}/*END*/ });
