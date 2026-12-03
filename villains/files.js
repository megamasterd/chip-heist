/* Villain Files (brief 12): the files that aren't tied to a week. Each week's own villain is in weeks/<id>/villain.js.
   Checked by a person before they reach a child, like every word list (Rory's line list on the question board).
   Rory's ruling: no made-up misspellings anywhere. Every word here is real and spelled right; our own characters only,
   and real places get made-up names (Granite Street is one of the shop's towns).
   A file:  id, case (its number), art (a VART drawing), name, facts {known, seen, weakness},
            pages: three pages of lines, read in order (a line is one paragraph),
            questions: { q, a: [the right answer, then two wrong ones], proof: [the line or lines that prove it, counted
            through the whole file from 0] }.
   bonus: Gold's old record is a file like the others, but he's crew now, so it's marked as an old record.
   Voice keys (voice E, tools/villain_voice.py, game/villains/voice/E/): vf-<id>-<line>, vf-<id>-q<n>, vf-<id>-q<n>-a<k>,
   and the shared lines vf-l-<key> below. The block between DATA and END is strict JSON: the voice tool reads it. */
window.GCH_FILES = /*DATA*/{
 "lines": {
  "page1": "Not quite. Look at page 1.",
  "page2": "Not quite. Look at page 2.",
  "page3": "Not quite. Look at page 3.",
  "prove": "Now tap the line that proves it.",
  "proof": "That's the proof.",
  "nope": "That line doesn't say it. Try again.",
  "shown": "Here's the line that proves it.",
  "cracked": "Case cracked."
 },
 "files": [
  {"id": "grumblor", "case": 1, "art": "grumblor", "name": "Grumblor",
   "facts": {"known": "Flattening towns", "seen": "Under Granite Street", "weakness": "Chips"},
   "pages": [
    ["Deep under Granite Street, something woke up after a thousand years.",
     "The road cracked down the middle, and two huge yellow eyes looked up."],
    ["His name is Grumblor. He is the size of a bus, and twice as loud.",
     "He has flattened three towns, a bridge and one very surprised bin."],
    ["He never smashes the chip shop. He stops outside it and sniffs.",
     "One brave boy once held out his chips. Grumblor sat down and purred."]],
   "questions": [
    {"q": "Where did Grumblor wake up?", "a": ["Under Granite Street", "In the harbour", "On the moon"], "proof": [0]},
    {"q": "What has he flattened?", "a": ["Three towns, a bridge and a bin", "The chip shop", "Nothing at all"], "proof": [3]},
    {"q": "What is his weakness?", "a": ["Chips", "Rain", "Loud music"], "proof": [4, 5]}]},
  {"id": "haar", "case": 2, "art": "haar", "name": "The Haar",
   "facts": {"known": "Making things vanish", "seen": "Rolling in off the sea", "weakness": "Sunshine"},
   "pages": [
    ["The Haar is a sea fog with eyes. It rolls in off the water without a sound.",
     "When the Haar comes in, you can't see your own feet."],
    ["Things go missing in the fog. Hats. Bikes. Once, a whole ice cream van.",
     "It hides in the harbour all morning, cold and grey and grinning."],
    ["On a hot, bright day, it shrinks to the size of a sock and sulks.",
     "Gully keeps a torch in his bin, just in case."]],
   "questions": [
    {"q": "What goes missing when the Haar comes in?", "a": ["Hats, bikes and an ice cream van", "Only chips", "Nothing at all"], "proof": [2]},
    {"q": "Where does it hide in the morning?", "a": ["In the harbour", "Under the bin", "In the chip van"], "proof": [3]},
    {"q": "What is its weakness?", "a": ["A hot, bright day", "Snow", "Loud noises"], "proof": [4]}]},
  {"id": "cat", "case": 3, "art": "cat", "name": "The Cat on the Lid",
   "facts": {"known": "Never moving", "seen": "The chip shop bins", "weakness": "Fish suppers"},
   "pages": [
    ["Nobody knows the cat's name. It has never told anyone.",
     "Every night it sits on the bin lid behind the chip shop, and it never moves."],
    ["Gully's whole heist plan needed that lid. The cat would not budge.",
     "Gully tried a staring contest. He lost in four seconds."],
    ["The only thing that shifts the cat is a fish supper, opened slowly.",
     "It eats the fish, ignores the chips, and walks off like it owns the town."]],
   "questions": [
    {"q": "Where does the cat sit?", "a": ["On the bin lid behind the chip shop", "On the roof", "In the chip van"], "proof": [1]},
    {"q": "How did the staring contest go?", "a": ["Gully lost in four seconds", "Gully won", "The cat fell asleep"], "proof": [3]},
    {"q": "What is its weakness?", "a": ["A fish supper", "Loud music", "Rain"], "proof": [4]}]},
  {"id": "gold", "case": 0, "art": "gold", "name": "Gordon's old record", "bonus": true,
   "facts": {"known": "Breaking everything", "seen": "The school roof", "weakness": "A job to do"},
   "pages": [
    ["Nobody knew where the goat came from. One Monday, it was just there.",
     "On Monday, it headbutted a bin into the harbour."],
    ["On Tuesday, it ate a whole pile of homework. Not even its own.",
     "By Friday, it was standing on the school roof, doing backflips."],
    ["Then Gully gave it a job on the crew, and a new name: Gordon.",
     "It has not broken anything since. Well. Not much."]],
   "questions": [
    {"q": "What did the goat do on Monday?", "a": ["Headbutted a bin into the harbour", "Ate a pile of homework", "Climbed the school roof"], "proof": [1]},
    {"q": "Where was it by Friday?", "a": ["On the school roof", "In the harbour", "At the chip shop"], "proof": [3]},
    {"q": "What stopped it breaking things?", "a": ["A job on the crew", "A fence", "A long nap"], "proof": [4]}]}
 ]
}/*END*/;
