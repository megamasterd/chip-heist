/* Gully's Chip Heist: the weeks. Each week is a folder in weeks/ with words.js, story.js and its voice recordings.
   Oldest first; the game opens the LAST one. Older weeks stay for comeback words.
   A new week: add its folder, record it (tools/voice.py week <id> --voice E), then add its id here. */
window.GCH_WEEK_IDS = ['u3w4'];
// the day his school week starts, as a getDay() number (Rory, 4 Dec 2026: "we run Tuesday to Monday"): 2 is Tuesday.
// The default only: the Grown-ups' corner can change it on the iPad (STORE.S.weekStart, js/week.js). Each week's weekOf
// is its first day; tools/new-week.py reads this line.
window.GCH_WEEK_START = 2;
