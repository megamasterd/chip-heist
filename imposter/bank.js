/* The Imposter's lookalike bank (brief 7): the same for every week. Rory ticked all three tiers (2 Dec 2026).
   Tiers come in order: the everyday ones first, then the middle ones, then the harder ones (England's Appendix 1
   lists these by year; Scotland's benchmarks name none). Every word here is a real word, spelled right: no made-up
   misspellings anywhere in the game (Rory's ruling). Checked by tools/imposter_texts.cjs + tools/imposter_spell.ps1.
   words: the lookalikes. items: a sentence with _ where the word goes, and a: the word that fits.
   why: one line for each word, shown (and read) when it's picked wrong or after two tries.
   chunks: syllables for the two-syllable words, so every choice is shown in chunks like the week's words.
   Voice keys (voice E, tools/imposter_voice.py): im-b-<id>-<n> reads item n whole; im-b-<id>-why-<word> reads why.
   The block between DATA and END is strict JSON. */
window.GCH_IMP_BANK = /*DATA*/{
 "tiers": ["The everyday ones", "The middle ones", "The harder ones"],
 "pairs": [
  {"id": "there", "tier": 1, "words": ["there", "their", "they're"],
   "items": [
    {"s": "Gully parked the chip van over _.", "a": "there"},
    {"s": "The puffins guard _ island like bouncers.", "a": "their"},
    {"s": "The gulls are back, and _ after our chips.", "a": "they're"}],
   "why": {"there": "There is a place: over there. It has here inside it.",
           "their": "Their means it belongs to them.",
           "they're": "They're is short for they are."}},
  {"id": "to", "tier": 1, "words": ["to", "too", "two"],
   "items": [
    {"s": "Gordon ate _ portions of chips.", "a": "two"},
    {"s": "Granite is _ heavy for the pedal boat.", "a": "too"},
    {"s": "The crew went _ the island at midnight.", "a": "to"}],
   "why": {"to": "To goes somewhere: to the island.",
           "too": "Too means as well, or more than enough: too heavy.",
           "two": "Two is the number 2."}},
  {"id": "your", "tier": 1, "words": ["your", "you're"],
   "items": [
    {"s": "Is that _ chip, or mine?", "a": "your"},
    {"s": "Gully says _ the best speller in the crew.", "a": "you're"}],
   "why": {"your": "Your means it belongs to you.",
           "you're": "You're is short for you are."}},
  {"id": "its", "tier": 1, "words": ["its", "it's"],
   "items": [
    {"s": "The chip van lost _ wheel on the hill.", "a": "its"},
    {"s": "Gordon says _ raining again on the island.", "a": "it's"}],
   "why": {"its": "Its means belonging to it: the van lost its wheel.",
           "it's": "It's is short for it is, or it has."}},
  {"id": "where", "tier": 1, "words": ["where", "were", "wear"],
   "items": [
    {"s": "Nobody knows _ Gully hid the chips.", "a": "where"},
    {"s": "The puffins _ not happy to see us.", "a": "were"},
    {"s": "Gordon has to _ a life jacket on the boat.", "a": "wear"}],
   "why": {"where": "Where asks about a place. It has here inside it.",
           "were": "Were is for the past: they were.",
           "wear": "Wear is what you do with clothes."}},
  {"id": "here", "tier": 1, "words": ["here", "hear"],
   "items": [
    {"s": "Come over _ and look at the map.", "a": "here"},
    {"s": "Can you _ Grumblor snoring?", "a": "hear"}],
   "why": {"here": "Here is this place.",
           "hear": "Hear is what you do with your ear. It has ear inside it."}},
  {"id": "quiet", "chunks": {"quiet": "qui.et"}, "tier": 1, "words": ["quiet", "quite"],
   "items": [
    {"s": "Be _: the pigeon is listening.", "a": "quiet"},
    {"s": "The island was _ small, really.", "a": "quite"}],
   "why": {"quiet": "Quiet means not noisy.",
           "quite": "Quite means a bit, or very: quite small."}},

  {"id": "whose", "tier": 2, "words": ["whose", "who's"],
   "items": [
    {"s": "Gully asked _ chips these were.", "a": "whose"},
    {"s": "Gully wants to know _ been eating his chips.", "a": "who's"}],
   "why": {"whose": "Whose asks who something belongs to.",
           "who's": "Who's is short for who is, or who has."}},
  {"id": "piece", "tier": 2, "words": ["piece", "peace"],
   "items": [
    {"s": "Gordon ate a _ of the map.", "a": "piece"},
    {"s": "The puffins just wanted some _ and quiet.", "a": "peace"}],
   "why": {"piece": "A piece is a bit of something: a piece of pie.",
           "peace": "Peace means calm, with no fighting."}},
  {"id": "brake", "tier": 2, "words": ["brake", "break"],
   "items": [
    {"s": "Granite pressed the _ on the chip van.", "a": "brake"},
    {"s": "Try not to _ the glass box.", "a": "break"}],
   "why": {"brake": "A brake stops a van or a bike.",
           "break": "Break means smash, or a rest."}},
  {"id": "weather", "chunks": {"weather": "weath.er", "whether": "wheth.er"}, "tier": 2, "words": ["weather", "whether"],
   "items": [
    {"s": "The _ on the island was cold and wet.", "a": "weather"},
    {"s": "Gordon could not decide _ to swim or sail.", "a": "whether"}],
   "why": {"weather": "Weather is rain, sun, wind and snow.",
           "whether": "Whether is for choosing: whether to swim or sail."}},
  {"id": "accept", "chunks": {"accept": "ac.cept", "except": "ex.cept"}, "tier": 2, "words": ["accept", "except"],
   "items": [
    {"s": "Everyone fitted in the boat _ Granite.", "a": "except"},
    {"s": "The pigeon would not _ a chip as payment.", "a": "accept"}],
   "why": {"accept": "Accept means take, or agree to.",
           "except": "Except means not including: everyone except Granite."}},
  {"id": "meet", "tier": 2, "words": ["meet", "meat"],
   "items": [
    {"s": "The crew will _ at the bin at midnight.", "a": "meet"},
    {"s": "Gordon does not eat _. He eats chips.", "a": "meat"}],
   "why": {"meet": "Meet is when people come together.",
           "meat": "Meat is food from an animal."}},

  {"id": "practice", "chunks": {"practice": "prac.tice", "practise": "prac.tise"}, "tier": 3, "words": ["practice", "practise"],
   "items": [
    {"s": "Gordon does an hour of headbutting _ every day.", "a": "practice"},
    {"s": "Gordon likes to _ his headbutts on a tyre.", "a": "practise"}],
   "why": {"practice": "Practice with a c is the thing: an hour of practice.",
           "practise": "Practise with an s is the doing: Gordon practises. Advice and advise work the same way, and you can hear that pair."}},
  {"id": "advice", "chunks": {"advice": "ad.vice", "advise": "ad.vise"}, "tier": 3, "words": ["advice", "advise"],
   "items": [
    {"s": "Quill gave Gordon some good _ about boats.", "a": "advice"},
    {"s": "I _ you not to wake Grumblor.", "a": "advise"}],
   "why": {"advice": "Advice with a c is the thing you give.",
           "advise": "Advise with an s is the doing. You can hear the z sound."}},
  {"id": "past", "tier": 3, "words": ["past", "passed"],
   "items": [
    {"s": "The pedal boat went _ the puffins.", "a": "past"},
    {"s": "Gully _ the chips to Gordon.", "a": "passed"}],
   "why": {"past": "Past means by, or before now: past the puffins.",
           "passed": "Passed is what someone did: he passed the chips."}},
  {"id": "heard", "tier": 3, "words": ["heard", "herd"],
   "items": [
    {"s": "Gordon _ a strange noise in the estuary.", "a": "heard"},
    {"s": "A _ of goats ran over the hill.", "a": "herd"}],
   "why": {"heard": "Heard is the past of hear. It has ear inside it.",
           "herd": "A herd is a group of animals."}},
  {"id": "steal", "tier": 3, "words": ["steal", "steel"],
   "items": [
    {"s": "The crew planned to _ the Golden Chip.", "a": "steal"},
    {"s": "The glass box had a _ lid.", "a": "steel"}],
   "why": {"steal": "Steal means take what isn't yours.",
           "steel": "Steel is a hard metal."}},
  {"id": "guest", "tier": 3, "words": ["guest", "guessed"],
   "items": [
    {"s": "The pigeon was not an invited _.", "a": "guest"},
    {"s": "Quill _ the answer straight away.", "a": "guessed"}],
   "why": {"guest": "A guest is a visitor.",
           "guessed": "Guessed is what you did when you made a guess."}},
  {"id": "aloud", "chunks": {"aloud": "a.loud", "allowed": "al.lowed"}, "tier": 3, "words": ["aloud", "allowed"],
   "items": [
    {"s": "Quill read the map _ to the crew.", "a": "aloud"},
    {"s": "Nobody is _ to touch the chip.", "a": "allowed"}],
   "why": {"aloud": "Aloud means out loud.",
           "allowed": "Allowed means you may do it."}}
 ]
}/*END*/;
