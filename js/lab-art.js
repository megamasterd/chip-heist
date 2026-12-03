/* Gully's Chip Heist: the Brainrot Lab's creatures, drawn (brief 13, Rory's rulings 3 Dec 2026).
   "Swap a part": a thing takes the place of one part of an animal (a croc's snout is a trumpet, a shark's fin a banana,
   a snail's shell a cupcake), so both halves stay whole and read at a glance in "Read the creatures".
   14 animals and 15 things, each drawn once, in the game's comic style (heavy ink, a cel shadow with halftone, an orange
   rim); every one of the 210 pairs draws itself. All our own: nothing like any real brainrot character's picture.
   Drawn first in mocks/lab-art.js (main, adfd43b) for Rory's pick; built on branch brainrot-art.
   LAB_ART.creature(a, o, w): animal index a (games.js AN order), thing index o (OB order), width w.
   LAB_ART.animal(a, w), LAB_ART.thing(o, w): the picker icons. LAB_ART.jar(svg, w) / LAB_ART.jar(null, w): My Zoo's jars. */
(function () {
  const OUT = '#0b0710';
  let N = 0; const uid = p => 'lr' + p + (++N);
  const HT = (id, r = 1.2, s = 5) => `<pattern id="${id}" width="${s}" height="${s}" patternUnits="userSpaceOnUse" patternTransform="rotate(25)"><circle cx="${s / 2}" cy="${s / 2}" r="${r}" fill="${OUT}"/></pattern>`;
  const svg = (body, w, vb = '0 0 240 200', label = '') => { const p = vb.split(' ').map(Number); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${Math.round(w * p[3] / p[2])}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${body}</svg>`; };
  const g = inner => `<g stroke="${OUT}" stroke-linejoin="round" stroke-linecap="round">${inner}</g>`;
  const shadow = (cx = 120, rx = 96) => `<ellipse cx="${cx}" cy="188" rx="${rx}" ry="7" fill="${OUT}" opacity=".45"/>`;
  const eye = (x, y, r = 5, brow = 0) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff8e0" stroke-width="3"/><circle cx="${x + r * .25}" cy="${y}" r="${r * .5}" fill="${OUT}" stroke="none"/>${brow ? `<path d="M${x - r - 4} ${y - r - 2 - brow}L${x + r + 4} ${y - r + 2}" stroke-width="4"/>` : ''}`;
  const thick = (d, c, w = 8) => `<path d="${d}" fill="none" stroke-width="${w + 8}"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;

  /* ---------- the light (brief 15, the noir pass, is coming): every colour here is marked by its job ----------
     material: the thing's own colour, which stays put; shade: L.shade(material, hex); a key light or highlight: L.key(hex);
     the rim: L.rim(hex). They read ART.LOOK when the noir pass adds it (briefs/pending/noir-art-study.md); until then this
     stand-in hands back the exact colour it was given, so today's comic look is drawn byte for byte as before. */
  const COMIC = { shade: (m, hex) => hex, key: hex => hex, rim: hex => hex };
  const L = {
    shade: (m, hex) => ((window.ART && window.ART.LOOK) || COMIC).shade(m, hex),
    key: hex => ((window.ART && window.ART.LOOK) || COMIC).key(hex),
    rim: hex => ((window.ART && window.ART.LOOK) || COMIC).rim(hex),
  };
  const lit = k => ({ base: k.base, belly: k.belly, shade: L.shade(k.base, k.shade), hi: L.key(k.hi) });

  /* ================= the 15 things, in a 100 x 100 box round (0, 0), business end up ================= */
  const THINGS = [
    ['banana', () => g(`<path d="M-34 38C-6 44 30 20 38 -24C40 -34 36 -42 30 -46L24 -40C22 0 2 24 -38 28Z" fill="#ffd23f" stroke-width="4.5"/>
 <path d="M-30 35C-4 40 28 18 36 -20C30 8 12 26 -30 32Z" fill="${L.shade('#ffd23f', '#e0a800')}" stroke="none"/><path d="M-22 25C4 21 18 4 24 -24" fill="none" stroke="${L.key('#fff3b8')}" stroke-width="3.5"/>
 <path d="M24 -40L28 -50L36 -56L38 -50L30 -44Z" fill="#7a5a2a" stroke-width="3"/><path d="M-38 28L-34 38L-44 36Z" fill="#3a2a1a" stroke-width="3"/>
 <circle cx="10" cy="14" r="2" fill="${L.shade('#ffd23f', '#7a5a2a')}" stroke="none"/><circle cx="-8" cy="26" r="1.6" fill="${L.shade('#ffd23f', '#7a5a2a')}" stroke="none"/>`)],
    ['pizza', () => g(`<path d="M-40 -34Q0 -50 40 -34L4 48Q0 54 -4 48Z" fill="#ffcf5a" stroke-width="4.5"/><path d="M16 -38L38 -32L4 48Z" fill="${L.shade('#ffcf5a', '#e8a82a')}" stroke="none"/>
 <path d="M-42 -36Q0 -56 42 -36L38 -26Q0 -42 -38 -26Z" fill="#c8823a" stroke-width="4.5"/><path d="M-30 -40Q0 -50 30 -40" fill="none" stroke="#e8b070" stroke-width="3"/>
 <g fill="#d8402f" stroke-width="2.5"><circle cx="-14" cy="-12" r="7"/><circle cx="12" cy="-6" r="6"/><circle cx="-2" cy="16" r="5"/></g>
 <path d="M-22 -24q3 8 0 14M20 -20q3 8 0 14" fill="none" stroke="${L.key('#ffe9a0')}" stroke-width="3"/>`)],
    ['rocket', () => g(`<path d="M-18 6L-34 34L-18 30Z M18 6L34 34L18 30Z" fill="#e0392a" stroke-width="4"/><path d="M-7 36Q0 58 7 36Z" fill="#ff8a2a" stroke-width="3"/><path d="M-3 37Q0 48 3 37Z" fill="#ffd23f" stroke="none"/>
 <path d="M0 -52C16 -36 20 -8 18 26H-18C-20 -8 -16 -36 0 -52Z" fill="#e8eaf0" stroke-width="4.5"/><path d="M6 -46C16 -30 20 -6 18 26H6C10 0 10 -24 6 -46Z" fill="#b9c0cc" stroke="none"/>
 <path d="M0 -52C10 -42 14 -32 15 -24H-15C-14 -32 -10 -42 0 -52Z" fill="#e0392a" stroke-width="4"/><path d="M-12 26H12L8 36H-8Z" fill="#5f6878" stroke-width="3.5"/>
 <circle cx="0" cy="-4" r="9" fill="#5fc8f0" stroke-width="4"/><path d="M-4 -8q2 -3 6 -3" fill="none" stroke="${L.key('#fff')}" stroke-width="2.5"/><path d="M-18 26C-20 -8 -16 -36 0 -52" fill="none" stroke="${L.key('#fff')}" stroke-width="3" opacity=".6"/>`)],
    ['trumpet', () => g(`<path d="M-26 -50C-20 -32 -8 -22 -6 -8H6C8 -22 20 -32 26 -50Z" fill="#ffc93a" stroke-width="4.5"/><path d="M8 -26C14 -34 20 -40 26 -50L18 -48C14 -38 10 -32 6 -24Z" fill="${L.shade('#ffc93a', '#c9850e')}" stroke="none"/>
 <ellipse cx="0" cy="-50" rx="26" ry="6" fill="#7a4a00" stroke-width="4"/><path d="M-14 -40C-10 -30 -6 -24 -4 -16" fill="none" stroke="${L.key('#fff3b8')}" stroke-width="3"/>
 <path d="M4 34C28 34 28 2 4 2" fill="none" stroke-width="13"/><path d="M4 34C28 34 28 2 4 2" fill="none" stroke="#ffc93a" stroke-width="6"/>
 <rect x="-6" y="-10" width="12" height="52" rx="3" fill="#ffc93a" stroke-width="4"/><path d="M2 -8V40" stroke="#c9850e" stroke-width="3"/>
 <g fill="#e8e2d6" stroke-width="3"><rect x="-16" y="6" width="8" height="18" rx="2"/><rect x="-16" y="0" width="8" height="5" rx="1.5" fill="#c9850e"/></g>
 <path d="M-5 42H5L4 52H-4Z" fill="#c9850e" stroke-width="3"/>`)],
    ['cheese', () => g(`<path d="M-44 38H40V-38Z" fill="#ffd84a" stroke-width="4.5"/><path d="M14 -14L40 -38V38H6C14 20 16 0 14 -14Z" fill="${L.shade('#ffd84a', '#e8b81a')}" stroke="none"/>
 <path d="M-44 38H40V30H-34Z" fill="#e0a800" stroke-width="3.5"/>
 <g fill="#e0a800" stroke-width="2.5"><circle cx="16" cy="10" r="7"/><circle cx="28" cy="-14" r="5"/><circle cx="-8" cy="22" r="4.5"/><circle cx="30" cy="20" r="4"/></g>
 <path d="M-36 30L32 -30" fill="none" stroke="${L.key('#fff3b8')}" stroke-width="3"/>`)],
    ['lemon', () => g(`<path d="M-36 2C-40 -26 -12 -40 10 -36C34 -32 46 -12 40 10C34 34 6 42 -16 36C-30 30 -34 18 -36 2Z" fill="#ffe84a" stroke-width="4.5"/>
 <path d="M30 -20C42 -6 40 14 30 26C18 38 0 40 -14 36C10 30 30 10 30 -20Z" fill="${L.shade('#ffe84a', '#e0c020')}" stroke="none"/>
 <path d="M-38 2l-9 -1 5 8Z M40 -6l8 -7 -1 11Z" fill="#e0c020" stroke-width="3"/><path d="M-24 -14C-16 -26 -4 -30 8 -30" fill="none" stroke="${L.key('#fffbd0')}" stroke-width="4"/>
 <path d="M6 -36C12 -50 26 -54 34 -48C26 -42 18 -38 6 -36Z" fill="#4f9a3a" stroke-width="3.5"/>
 <g fill="${L.shade('#ffe84a', '#c8a810')}" stroke="none"><circle cx="-10" cy="8" r="1.6"/><circle cx="6" cy="18" r="1.6"/><circle cx="18" cy="2" r="1.6"/><circle cx="-4" cy="-6" r="1.4"/></g>`)],
    ['carrot', () => g(`<path d="M-6 -30L-16 -54L-4 -42L0 -58L6 -42L16 -52L8 -30Z" fill="#4f9a3a" stroke-width="3.5"/>
 <path d="M-18 -28C-10 -34 10 -34 18 -28L4 48C2 54 -2 54 -4 48Z" fill="#ff8a2a" stroke-width="4.5"/><path d="M6 -32C12 -32 16 -30 18 -28L4 48C2 54 0 52 -1 50C6 20 8 -8 6 -32Z" fill="#d8601a" stroke="none"/>
 <path d="M-12 -12H-4M-9 6H-2M-6 24H0M8 -18H14M6 2H11" stroke="#a8440e" stroke-width="2.5"/><path d="M-12 -24C-10 -6 -8 12 -4 30" fill="none" stroke="${L.key('#ffc08a')}" stroke-width="3"/>`)],
    ['sock', () => g(`<path d="M-16 -46H16V6C16 16 24 20 32 24C46 30 44 48 28 48H-6C-20 48 -20 36 -16 24Z" fill="#f4f0e8" stroke-width="4.5"/>
 <path d="M6 -46H16V6C16 16 24 20 32 24C46 30 44 48 28 48H14C24 40 22 28 10 20C6 10 6 -20 6 -46Z" fill="${L.shade('#f4f0e8', '#d8d0c0')}" stroke="none"/>
 <path d="M-16 -24H16V-16H-16Z" fill="#d8402f" stroke-width="2.5"/><path d="M-16 -6H16V2H-16Z" fill="#3f6fd0" stroke-width="2.5"/>
 <path d="M18 34C24 30 34 30 40 36C42 44 36 48 28 48H16C14 42 14 38 18 34Z" fill="#3f6fd0" stroke-width="3"/>
 <path d="M-18 -50H18V-36H-18Z" fill="#d8402f" stroke-width="4"/><path d="M-10 -48V-38M-2 -48V-38M6 -48V-38M14 -48V-38" stroke="#ff8a70" stroke-width="2.5"/>`)],
    ['spoon', () => g(`<path d="M-4 -10H4L6 48Q0 52 -6 48Z" fill="#b9c0cc" stroke-width="4"/>
 <path d="M0 -54C18 -54 22 -32 14 -18C8 -8 -8 -8 -14 -18C-22 -32 -18 -54 0 -54Z" fill="#c9d0dc" stroke-width="4.5"/>
 <path d="M4 -52C16 -46 18 -30 12 -20C8 -14 2 -12 -2 -12C8 -22 10 -38 4 -52Z" fill="${L.shade('#b9c0cc', '#9aa3b2')}" stroke="none"/><ellipse cx="-6" cy="-36" rx="4" ry="8" fill="${L.key('#fff')}" stroke="none" opacity=".8"/>`)],
    ['drum', () => g(`<path d="M-30 -44L14 -14M30 -44L-14 -14" stroke-width="10"/><path d="M-30 -44L14 -14M30 -44L-14 -14" stroke="#c8823a" stroke-width="5"/><circle cx="-30" cy="-44" r="4" fill="#f4efe3" stroke-width="2.5"/><circle cx="30" cy="-44" r="4" fill="#f4efe3" stroke-width="2.5"/>
 <path d="M-40 -8V26Q0 44 40 26V-8Z" fill="#d8402f" stroke-width="4.5"/><path d="M14 -6H40V26Q30 32 14 35Z" fill="${L.shade('#f4efe3', '#a82418')}" stroke="none"/>
 <path d="M-36 -2L-24 26L-12 0L0 30L12 0L24 26L36 0" fill="none" stroke="#ffd23f" stroke-width="3.5"/>
 <ellipse cx="0" cy="-8" rx="40" ry="12" fill="#f4efe3" stroke-width="4.5"/><path d="M-40 26Q0 44 40 26" fill="none" stroke="#9aa3b2" stroke-width="5"/>`)],
    ['boot', () => g(`<path d="M-18 -46H14V6C14 12 22 16 34 18C46 20 48 38 42 42H-22Z" fill="#7a4a2a" stroke-width="4.5"/>
 <path d="M4 -46H14V6C14 12 22 16 34 18C46 20 48 38 42 42H20C30 34 22 24 8 18C4 6 4 -20 4 -46Z" fill="${L.shade('#7a4a2a', '#5a321a')}" stroke="none"/>
 <path d="M-26 40H46V52H-26Z" fill="#2a1a12" stroke-width="4"/><path d="M-22 -48H18V-40H-22Z" fill="#9a6a3a" stroke-width="3.5"/>
 <path d="M-12 -30L8 -22M8 -30L-12 -22M-12 -14L8 -6M8 -14L-12 -6M-12 2L8 10M8 2L-12 10" stroke="#f4efe3" stroke-width="2.5"/>`)],
    ['toast', () => g(`<path d="M-38 -16C-50 -38 -30 -54 -10 -44C0 -56 26 -56 34 -38C50 -32 46 -12 36 -8V46H-36V-8C-44 -10 -44 -14 -38 -16Z" fill="#b8742a" stroke-width="4.5"/>
 <path d="M-28 -14C-38 -30 -24 -42 -10 -34C0 -44 20 -44 26 -32C38 -28 36 -14 28 -10V38H-28V-10Z" fill="#f0c67a" stroke-width="2.5"/>
 <path d="M10 -40C22 -40 34 -30 28 -10V38H10C18 10 18 -20 10 -40Z" fill="#d8a050" stroke="none"/>
 <rect x="-14" y="-4" width="22" height="14" rx="3" fill="#fff3a8" stroke-width="3"/><path d="M-10 0h10" stroke="#fff" stroke-width="2.5"/>`)],
    ['cupcake', () => g(`<path d="M-30 4H30L22 46H-22Z" fill="#ff7aa8" stroke-width="4.5"/><path d="M14 4H30L22 46H10Z" fill="${L.shade('#ff7aa8', '#d84a7e')}" stroke="none"/>
 <path d="M-20 6L-14 46M-8 6L-5 46M4 6L4 46M16 6L13 46" stroke="#ffd0e0" stroke-width="3"/><path d="M-30 4H30L22 46H-22Z" fill="none" stroke-width="4.5"/>
 <path d="M-36 8C-42 -6 -28 -14 -20 -14C-22 -28 -6 -34 4 -26C10 -38 30 -32 26 -16C38 -14 42 2 36 8Z" fill="#fff3e0" stroke-width="4.5"/>
 <path d="M18 -18C26 -12 34 -4 34 6H22C24 -2 22 -10 18 -18Z" fill="#e0cbe8" stroke="none"/><path d="M-26 -2C-20 -8 -12 -10 -6 -8" fill="none" stroke="${L.key('#fff')}" stroke-width="3"/>
 <path d="M-22 -4l4 3M-6 -14l5 1M10 -6l3 4M-12 2l5 -1M20 -2l4 -3" stroke-width="3" stroke="#41b0e0"/><path d="M-16 -16l2 4M2 -2l4 2M14 -20l-1 4" stroke-width="3" stroke="#ffd23f"/>
 <path d="M4 -38C6 -46 10 -50 14 -52" fill="none" stroke="#4f9a3a" stroke-width="3"/><circle cx="4" cy="-34" r="7" fill="#e0392a" stroke-width="3.5"/><circle cx="2" cy="-36" r="2" fill="#ff9a8a" stroke="none"/>`)],
    ['tomato', () => g(`<path d="M-42 4C-42 -22 -20 -34 0 -34C22 -34 42 -22 42 4C42 30 22 44 0 44C-22 44 -42 30 -42 4Z" fill="#e0392a" stroke-width="4.5"/>
 <path d="M20 -28C38 -16 44 8 34 26C24 40 8 44 -6 44C24 32 32 2 20 -28Z" fill="${L.shade('#e0392a', '#a82418')}" stroke="none"/><path d="M-30 -8C-26 -20 -16 -26 -6 -28" fill="none" stroke="${L.key('#ff9a80')}" stroke-width="4"/>
 <path d="M0 -34L-16 -44L-4 -30L-20 -26L-2 -24L0 -12L4 -24L20 -26L6 -30L16 -44Z" fill="#4f9a3a" stroke-width="3"/><path d="M0 -36V-48" stroke="#3a7a2a" stroke-width="4"/>`)],
    ['chip', () => g(`<g stroke-width="3"><rect x="-20" y="-46" width="9" height="40" rx="2" fill="#ffd23f" transform="rotate(-12 -16 -26)"/><rect x="-5" y="-52" width="9" height="46" rx="2" fill="#ffc21a"/><rect x="10" y="-46" width="9" height="40" rx="2" fill="#ffd23f" transform="rotate(12 14 -26)"/></g>
 <path d="M-32 -8H32L24 46H-24Z" fill="#e0392a" stroke-width="4.5"/><path d="M6 -8H32L24 46H4Z" fill="${L.shade('#ffd23f', '#a82418')}" stroke="none"/><path d="M-32 -8H32L24 46H-24Z" fill="none" stroke-width="4.5"/>
 <path d="M-27 10H27" stroke="#f1d9c8" stroke-width="5"/>`)],
  ];
  const thingAt = (o, x, y, s, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${THINGS[o][1]()}</g>`;

  /* ================= the 14 animals, in games.js's order. Each gives up one part (its slot) to the thing ================= */
  // a body with its cel shadow, rim and highlight, clipped inside it
  const body = (id, d, k, shade, hi, rim = '') => `<defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs><path d="${d}" fill="${k.base}" stroke-width="5"/>
 <g clip-path="url(#${id})" stroke="none">${shade ? `<path d="${shade}" fill="${k.shade}" opacity=".8"/><path d="${shade}" fill="url(#${id}d)" opacity=".35"/>` : ''}${hi ? `<path d="${hi}" fill="none" stroke="${k.hi}" stroke-width="4"/>` : ''}${rim ? `<path d="${rim}" fill="none" stroke="${L.rim('#ff8a50')}" stroke-width="4"/>` : ''}</g><path d="${d}" fill="none" stroke-width="5"/>`;
  const ANIMALS = [
    { name: 'shark', k: { base: '#7d8fa8', shade: '#56657c', belly: '#dfe6ee', hi: '#b9c6d8' }, slot: [{ x: 124, y: 50, s: .78, r: -6 }],
      draw(k, s, id) { const B = 'M20 120C38 92 92 76 150 78C188 80 214 94 226 110C214 126 188 138 150 140C100 144 46 138 20 120Z';
        return g(`<path d="M26 118L2 84L14 120L4 152Z" fill="${k.base}" stroke-width="4.5"/>${s[0] || `<path d="M102 82L124 36L148 80Z" fill="${k.base}" stroke-width="4.5"/><path d="M124 36L148 80H134Z" fill="${k.shade}" stroke="none"/>`}
 <defs><clipPath id="${id}b"><path d="${B}"/></clipPath></defs><path d="${B}" fill="${k.base}" stroke-width="5"/>
 <g clip-path="url(#${id}b)" stroke="none"><path d="M24 122C80 136 160 142 230 112V170H20Z" fill="${k.belly}"/><path d="M20 132C80 154 170 156 230 120V176H20Z" fill="${k.shade}" opacity=".7"/><path d="M20 132C80 154 170 156 230 120V176H20Z" fill="url(#${id}d)" opacity=".35"/>
  <path d="M60 94C100 82 140 80 170 84" fill="none" stroke="${k.hi}" stroke-width="4"/><path d="M214 104C220 112 218 120 210 126" fill="none" stroke="${L.rim('#ff8a50')}" stroke-width="4"/></g>
 <path d="${B}" fill="none" stroke-width="5"/><path d="M128 132L110 166L152 136Z" fill="${k.base}" stroke-width="4"/>
 <path d="M166 100q-5 10 0 20M174 98q-5 11 0 22M182 98q-5 10 0 20" fill="none" stroke="${k.shade}" stroke-width="3"/>${eye(198, 100, 5, 2)}
 <path d="M176 120Q198 130 222 114" fill="none" stroke-width="4"/><path d="M182 122l3 6 3 -5 3 6 3 -6 3 6 3 -6 3 5 3 -6" fill="#fff" stroke-width="2"/>`); } },
    { name: 'croc', vb: '0 0 272 200', k: { base: '#4f8a3c', shade: '#33602a', belly: '#c9d98a', hi: '#8fc070' }, slot: [{ x: 226, y: 122, s: .82, r: 90 }],
      draw(k, s, id) { const B = 'M36 130C40 108 70 100 110 100C140 100 158 96 172 98C188 100 194 114 192 124C190 138 176 146 160 148C130 152 80 152 44 146C38 142 36 136 36 130Z';
        const leg = (x, c) => `<path d="M${x} 138L${x - 4} 172H${x + 16}L${x + 16} 138Z" fill="${c}" stroke-width="4"/><path d="M${x - 6} 172h24" stroke-width="5"/>`;
        return g(`${leg(56, k.shade)}${leg(140, k.shade)}<path d="M40 130C22 130 8 124 0 116C14 112 26 110 44 114Z" fill="${k.base}" stroke-width="4.5"/>
 <defs><clipPath id="${id}b"><path d="${B}"/></clipPath></defs><path d="${B}" fill="${k.base}" stroke-width="5"/>
 <g clip-path="url(#${id}b)" stroke="none"><path d="M30 134C80 148 150 150 200 132V170H30Z" fill="${k.belly}"/><path d="M30 142C80 160 150 160 200 140V176H30Z" fill="${k.shade}" opacity=".6"/><path d="M30 142C80 160 150 160 200 140V176H30Z" fill="url(#${id}d)" opacity=".35"/><path d="M60 108C90 102 130 102 160 100" fill="none" stroke="${k.hi}" stroke-width="4"/></g>
 <path d="${B}" fill="none" stroke-width="5"/><path d="M58 104l7 -11 7 10M82 101l7 -11 7 10M106 100l7 -11 7 10M130 100l7 -11 7 10" fill="${k.shade}" stroke-width="3.5"/>
 ${leg(76, k.base)}${leg(160, k.base)}
 ${s[0] || `<path d="M188 108L238 114C242 118 240 128 234 130L188 136Z" fill="${k.base}" stroke-width="4.5"/><path d="M194 132l3 -6 3 5 3 -6 3 5 3 -6 3 5 3 -6 3 5" fill="#fff" stroke-width="2"/>`}
 <path d="M166 100C168 86 184 84 188 98Z" fill="${k.base}" stroke-width="4"/>${eye(178, 94, 4.5, 1)}`); } },
    { name: 'frog', vb: '0 0 260 200', k: { base: '#5aa83c', shade: '#3a7a2a', belly: '#c8e08a', hi: '#9ad870' }, slot: [{ x: 222, y: 84, s: .62, r: 20 }],
      draw(k, s, id) { const B = 'M54 150C46 112 76 88 120 86C164 84 190 104 194 130C196 154 176 170 140 172H80C64 170 56 162 54 150Z';
        return g(`<path d="M48 150C28 152 24 178 46 184H86C72 178 64 166 68 156Z" fill="${k.shade}" stroke-width="4.5"/>
 ${s[0] ? `<path d="M190 130C204 124 210 112 214 104" fill="none" stroke-width="11"/><path d="M190 130C204 124 210 112 214 104" fill="none" stroke="${L.key('#ff7a9a')}" stroke-width="5"/>${s[0]}` : ''}
 ${body(id + 'b', B, k, 'M50 150C100 168 160 168 200 132V190H50Z', 'M80 104C100 96 130 94 150 96', 'M190 120C192 136 186 150 170 160')}
 <path d="M90 150C110 162 150 164 176 150" fill="none" stroke="${k.belly}" stroke-width="10" opacity=".9"/>
 <circle cx="116" cy="88" r="18" fill="${k.base}" stroke-width="4.5"/><circle cx="156" cy="84" r="18" fill="${k.base}" stroke-width="4.5"/>
 <circle cx="116" cy="86" r="11" fill="#fff8e0" stroke-width="3"/><rect x="109" y="83" width="14" height="5" rx="2.5" fill="${OUT}" stroke="none"/><circle cx="156" cy="82" r="11" fill="#fff8e0" stroke-width="3"/><rect x="149" y="79" width="14" height="5" rx="2.5" fill="${OUT}" stroke="none"/>
 <path d="M102 74L128 80M142 70L170 72" stroke-width="4"/><path d="M146 126Q172 138 194 126" fill="none" stroke-width="4"/>
 <path d="M150 164L144 184H180L170 170" fill="${k.base}" stroke-width="4.5"/>`); } },
    { name: 'goat', k: { base: '#ece6da', shade: '#b8ae9c', belly: '#f8f4ec', hi: '#ffffff' }, slot: [{ x: 182, y: 30, s: .58, r: -54 }, { x: 200, y: 26, s: .62, r: -28 }],
      draw(k, s, id) { const B = 'M56 110C54 86 76 78 100 80L150 78C174 76 186 92 184 112C182 130 168 140 148 140H84C64 140 56 128 56 110Z';
        const H = 'M178 54C180 40 194 34 204 38C212 42 216 52 218 62L228 82C230 88 226 92 220 92H206C196 92 190 86 186 78C180 74 176 64 178 54Z';
        const leg = (d, c) => `<path d="${d}" fill="none" stroke-width="16"/><path d="${d}" fill="none" stroke="${c}" stroke-width="8"/>`, hoof = x => `<path d="M${x - 7} 180H${x + 7}L${x + 8} 188H${x - 8}Z" fill="#3b2b22" stroke-width="3"/>`;
        return g(`${leg('M86 130L92 156L80 180', k.shade)}${leg('M152 132L154 180', k.shade)}${hoof(80)}${hoof(154)}
 <path d="M60 98C50 92 48 82 54 74C60 82 64 88 66 94Z" fill="${k.base}" stroke-width="3.5"/><path d="M150 96C156 76 168 62 182 56L198 70C192 84 186 100 178 112Z" fill="${k.base}" stroke-width="4.5"/>
 ${leg('M72 130L78 156L66 182', k.base)}${leg('M166 132L170 182', k.base)}${hoof(66)}${hoof(170)}
 ${body(id + 'b', B, k, 'M50 122C90 136 150 136 190 114V160H50Z', 'M76 88C100 84 130 82 156 82')}
 ${s[0] || `<path d="M188 44C180 26 168 18 152 18C164 26 174 36 180 50Z" fill="#7d6450" stroke-width="3.5"/>`}
 <path d="M180 58C170 56 160 60 154 68C164 70 174 68 182 64Z" fill="${k.base}" stroke-width="3.5"/><path d="${H}" fill="${k.base}" stroke-width="5"/>
 <path d="M206 90C204 100 208 110 214 116C216 106 216 98 214 90Z" fill="${k.shade}" stroke-width="3.5"/>
 ${eye(200, 58, 4.5, 1)}<path d="M220 76q3 2 6 0" fill="none" stroke-width="3"/><path d="M226 86Q218 90 212 86" fill="none" stroke-width="3"/>
 ${s[1] || `<path d="M198 40C192 20 178 10 160 10C174 18 186 30 192 46Z" fill="#a8846a" stroke-width="3.5"/>`}`); } },
    { name: 'crab', k: { base: '#e0502a', shade: '#b8381c', belly: '#f4a080', hi: '#ff9a7a' }, slot: [{ x: 46, y: 54, s: .56, r: -22 }, { x: 194, y: 54, s: .56, r: 22 }],
      draw(k, s, id) { const B = 'M54 132C54 104 86 92 120 92C154 92 186 104 186 132C186 156 156 166 120 166C84 166 54 156 54 132Z';
        const legs = side => { const m = x => side ? 240 - x : x; return [[70, 146, 40, 160, 34, 184], [76, 154, 52, 172, 50, 188], [86, 160, 72, 178, 74, 190]].map(([a, b, c, d, e, f]) => thick(`M${m(a)} ${b}L${m(c)} ${d}L${m(e)} ${f}`, k.shade, 6)).join(''); };
        const arm = side => thick(side ? 'M172 116C188 104 194 90 194 76' : 'M68 116C52 104 46 90 46 76', k.base, 10);
        return g(`${legs(0)}${legs(1)}${arm(0)}${arm(1)}
 ${s[0] || `<path d="M24 64C22 46 40 36 52 44L46 58L60 58C64 74 48 84 34 80Z" fill="${k.base}" stroke-width="4.5"/>`}${s[1] || `<path d="M216 64C218 46 200 36 188 44L194 58L180 58C176 74 192 84 206 80Z" fill="${k.base}" stroke-width="4.5"/>`}
 <path d="M106 96L100 66M134 96L140 66" fill="none" stroke-width="9"/><path d="M106 96L100 66M134 96L140 66" fill="none" stroke="${k.base}" stroke-width="4"/>
 ${body(id + 'b', B, k, 'M50 140C90 160 150 160 190 140V170H50Z', 'M78 108C100 98 130 98 150 100', 'M180 120C184 132 180 146 168 154')}
 ${eye(100, 62, 8)}${eye(140, 62, 8)}<path d="M104 134Q120 126 136 134" fill="none" stroke-width="4"/>
 <g fill="${k.belly}" stroke="none"><circle cx="82" cy="118" r="4"/><circle cx="160" cy="116" r="3.5"/><circle cx="150" cy="140" r="3"/></g>`); } },
    { name: 'snail', k: { base: '#d9b48a', shade: '#a8845a', belly: '#ecd2b0', hi: '#f4e2c8' }, slot: [{ x: 106, y: 108, s: 1.06, r: 0 }],
      draw(k, s) { return g(`<path d="M14 178C30 164 110 158 186 160C210 160 226 168 228 178Z" fill="${k.base}" stroke-width="5"/><path d="M24 178C60 172 150 170 226 176" fill="none" stroke="${k.shade}" stroke-width="4"/>
 <path d="M180 166C182 140 198 126 214 128C228 132 230 150 224 168Z" fill="${k.base}" stroke-width="5"/>
 <path d="M206 132L200 100M218 132L224 102" fill="none" stroke-width="9"/><path d="M206 132L200 100M218 132L224 102" fill="none" stroke="${k.base}" stroke-width="4"/>
 ${eye(199, 96, 7)}${eye(225, 98, 7)}<path d="M204 150Q214 156 222 148" fill="none" stroke-width="3.5"/>
 ${s[0] || `<circle cx="106" cy="112" r="50" fill="#a0603a" stroke-width="5"/><path d="M106 112m-8 0a8 8 0 1 1 16 0a16 16 0 1 1 -30 -4a26 26 0 1 1 50 8a36 36 0 1 1 -66 -14" fill="none" stroke="#5a3a1a" stroke-width="4"/>`}`); } },
    { name: 'duck', vb: '0 0 256 200', k: { base: '#f4f0e6', shade: '#c8c0b0', belly: '#ffffff', hi: '#ffffff' }, slot: [{ x: 222, y: 84, s: .5, r: 90 }],
      draw(k, s, id) { const B = 'M54 128C50 104 72 92 100 96L150 100C176 104 186 124 178 146C170 164 140 170 110 168C76 166 58 150 54 128Z';
        const foot = x => `<path d="M${x} 160L${x - 2} 180" fill="none" stroke-width="8"/><path d="M${x} 160L${x - 2} 180" fill="none" stroke="#f2a81d" stroke-width="4"/><path d="M${x - 12} 186L${x - 2} 178L${x + 12} 186Z" fill="#f2a81d" stroke-width="3.5"/>`;
        return g(`${foot(112)}${foot(132)}<path d="M58 118L34 104L48 130Z" fill="${k.base}" stroke-width="4"/>
 ${body(id + 'b', B, k, 'M50 140C90 162 150 166 190 136V180H50Z', 'M70 110C90 100 120 100 140 104', 'M176 124C182 140 176 156 160 164')}
 <path d="M80 118C100 108 132 110 150 124C134 142 104 148 82 142Z" fill="${k.shade}" stroke-width="4"/><path d="M92 128Q112 122 132 128" fill="none" stroke="${L.key('#fff')}" stroke-width="3"/>
 <path d="M150 112C152 92 162 80 174 74L190 96C182 104 174 114 170 126Z" fill="${k.base}" stroke-width="4.5"/>
 <circle cx="180" cy="78" r="28" fill="${k.base}" stroke-width="5"/><path d="M196 62C204 72 206 86 200 98" fill="none" stroke="${L.rim('#ff8a50')}" stroke-width="4"/>
 ${s[0] || `<path d="M200 76L242 84L200 96Z" fill="#f2a81d" stroke-width="4.5"/><path d="M204 88H236" stroke-width="2.5"/>`}
 ${eye(186, 70, 5, 1)}`); } },
    { name: 'pig', vb: '0 0 256 200', k: { base: '#f4a6b4', shade: '#d87a8c', belly: '#ffd0da', hi: '#ffd8e0' }, slot: [{ x: 214, y: 118, s: .5, r: 90 }],
      draw(k, s, id) { const B = 'M50 124C48 96 74 84 110 84H150C180 84 200 100 200 126C200 150 180 166 150 166H86C64 166 52 148 50 124Z';
        const leg = (x, c) => `<path d="M${x} 152V182H${x + 16}V152Z" fill="${c}" stroke-width="4"/><path d="M${x} 176H${x + 16}" stroke-width="3"/>`;
        return g(`${leg(74, k.shade)}${leg(150, k.shade)}<path d="M54 112c-14 -6 -18 8 -10 12s12 -2 6 -10" fill="none" stroke-width="7"/><path d="M54 112c-14 -6 -18 8 -10 12s12 -2 6 -10" fill="none" stroke="${k.base}" stroke-width="3"/>
 ${body(id + 'b', B, k, 'M46 136C90 160 160 166 204 130V180H46Z', 'M70 96C100 88 130 88 160 90', 'M196 110C200 126 194 144 180 154')}
 ${leg(90, k.base)}${leg(166, k.base)}
 <path d="M164 92L172 64L192 88Z" fill="${k.base}" stroke-width="4"/><path d="M172 72L184 86" stroke="${k.shade}" stroke-width="3"/>
 ${eye(186, 104, 5, 1)}<path d="M178 132Q188 138 196 132" fill="none" stroke-width="3.5"/>
 ${s[0] || `<ellipse cx="204" cy="118" rx="10" ry="15" fill="${k.shade}" stroke-width="4.5"/><circle cx="202" cy="112" r="2.5" fill="${OUT}" stroke="none"/><circle cx="202" cy="124" r="2.5" fill="${OUT}" stroke="none"/>`}`); } },
    { name: 'squid', k: { base: '#e07ab0', shade: '#b04a80', belly: '#f8c0dc', hi: '#ffc8e4' }, slot: [{ x: 120, y: 50, s: .86, r: 0 }],
      draw(k, s, id) { const B = 'M76 98C76 82 164 82 164 98V132C164 148 76 148 76 132Z';
        const ten = [[88, 'M88 134C82 156 70 166 58 182'], [104, 'M104 138C102 160 94 172 88 188'], [120, 'M120 140C120 162 120 174 118 190'], [136, 'M136 138C138 160 146 172 152 188'], [152, 'M152 134C158 156 170 166 182 182']];
        return g(`${ten.map(([, d], i) => thick(d, i % 2 ? k.shade : k.base, 9)).join('')}
 ${s[0] || `<path d="M78 98C78 52 102 22 120 10C138 22 162 52 162 98Z" fill="${k.base}" stroke-width="5"/><path d="M130 22C146 40 158 64 160 96H138C140 70 138 44 130 22Z" fill="${k.shade}" stroke="none"/>`}
 ${body(id + 'b', B, k, 'M70 130C100 146 140 146 170 128V160H70Z', 'M86 92C100 88 120 88 136 88', 'M160 100C164 112 162 126 156 136')}
 <circle cx="102" cy="114" r="13" fill="#fff8e0" stroke-width="3.5"/><circle cx="106" cy="114" r="6" fill="${OUT}" stroke="none"/><circle cx="138" cy="114" r="13" fill="#fff8e0" stroke-width="3.5"/><circle cx="142" cy="114" r="6" fill="${OUT}" stroke="none"/>
 <path d="M88 100L116 104M152 100L124 104" stroke-width="4"/>`); } },
    { name: 'owl', k: { base: '#8a6a4a', shade: '#6a4a30', belly: '#d8c0a0', hi: '#b89a74' }, slot: [{ x: 90, y: 54, s: .46, r: -22 }, { x: 150, y: 54, s: .46, r: 22 }],
      draw(k, s, id) { const B = 'M74 176C58 134 66 82 120 74C174 82 182 134 166 176Z';
        return g(`<path d="M14 178H226" stroke-width="16"/><path d="M14 178H226" stroke="#7a5a3a" stroke-width="10"/>
 ${s[0] || `<path d="M82 86L84 50L104 78Z" fill="${k.base}" stroke-width="4"/>`}${s[1] || `<path d="M158 86L156 50L136 78Z" fill="${k.base}" stroke-width="4"/>`}
 ${body(id + 'b', B, k, 'M140 80C176 96 180 150 166 180H120C150 150 156 110 140 80Z', 'M84 110C90 94 104 84 120 80', 'M166 110C172 130 170 154 164 172')}
 <path d="M92 132C104 124 136 124 148 132C150 152 140 170 120 172C100 170 90 152 92 132Z" fill="${k.belly}" stroke-width="3.5"/><path d="M106 144l6 6 6 -6 6 6 6 -6 6 6M108 158l6 6 6 -6 6 6 6 -6" fill="none" stroke="${k.shade}" stroke-width="2.5"/>
 <path d="M70 120C58 140 60 160 72 172L84 150Z M170 120C182 140 180 160 168 172L156 150Z" fill="${k.shade}" stroke-width="4"/>
 <circle cx="100" cy="104" r="22" fill="#e8d8b8" stroke-width="4"/><circle cx="140" cy="104" r="22" fill="#e8d8b8" stroke-width="4"/>
 <circle cx="100" cy="104" r="13" fill="#ffd23f" stroke-width="3.5"/><circle cx="102" cy="104" r="6.5" fill="${OUT}" stroke="none"/><circle cx="140" cy="104" r="13" fill="#ffd23f" stroke-width="3.5"/><circle cx="142" cy="104" r="6.5" fill="${OUT}" stroke="none"/>
 <path d="M84 88L112 96M156 88L128 96" stroke-width="4"/><path d="M114 116H126L120 130Z" fill="#f2a81d" stroke-width="3"/>
 <path d="M104 174l-4 8M112 176l0 8M128 176l0 8M136 174l4 8" stroke="#f2a81d" stroke-width="4"/>`); } },
    { name: 'monkey', k: { base: '#9a6a3a', shade: '#6a4a24', belly: '#e0b88a', hi: '#c08a52' }, slot: [{ x: 50, y: 104, s: .62, r: -34 }],
      draw(k, s, id) { const B = 'M70 166C58 124 80 100 112 100C142 100 160 124 154 166Z';
        return g(`${s[0] || thick('M74 150C40 150 28 110 48 88C58 78 70 86 64 94', k.base, 9)}
 ${body(id + 'b', B, k, 'M120 100C156 110 164 140 156 170H112C140 150 142 120 120 100Z', 'M82 124C88 110 100 104 112 102')}
 <path d="M98 140C110 132 132 134 140 148C138 162 128 168 116 168C104 168 96 156 98 140Z" fill="${k.belly}" stroke-width="3.5"/>
 ${thick('M86 158C78 172 92 184 120 182H150', k.base, 10)}${thick('M144 122C164 132 170 150 162 166', k.base, 9)}
 <circle cx="124" cy="66" r="11" fill="${k.base}" stroke-width="4"/><circle cx="124" cy="66" r="5" fill="${k.belly}" stroke="none"/>
 <circle cx="150" cy="70" r="30" fill="${k.base}" stroke-width="5"/><path d="M170 52C180 64 180 82 172 92" fill="none" stroke="${L.rim('#ff8a50')}" stroke-width="4"/>
 <path d="M140 70C140 56 160 54 166 62C176 60 184 70 180 82C178 94 166 98 156 96C144 94 140 84 140 70Z" fill="${k.belly}" stroke-width="3.5"/>
 ${eye(156, 70, 4.5, 1)}${eye(172, 70, 4.5, 1)}<path d="M160 86Q168 90 176 84" fill="none" stroke-width="3"/>`); } },
    { name: 'rabbit', k: { base: '#c8c0d0', shade: '#9a90a8', belly: '#f0eaf4', hi: '#ebe6f0' }, slot: [{ x: 156, y: 40, s: .54, r: -14 }, { x: 180, y: 38, s: .56, r: 10 }],
      draw(k, s, id) { const B = 'M60 172C48 132 70 106 110 106C150 106 170 132 160 172Z';
        const H = 'M140 98C140 78 156 66 172 68C190 70 200 86 196 102C192 118 176 126 160 122C148 120 140 110 140 98Z';
        return g(`${s[0] || `<path d="M150 76C142 52 146 26 158 20C168 28 168 54 162 76Z" fill="${k.base}" stroke-width="4.5"/><path d="M154 70C150 52 152 36 158 30C162 40 162 56 160 70Z" fill="#f4b8c8" stroke="none"/>`}
 <circle cx="58" cy="150" r="13" fill="#fff" stroke-width="4"/>
 ${body(id + 'b', B, k, 'M120 106C160 118 170 146 162 176H110C140 160 146 130 120 106Z', 'M74 130C82 116 96 110 110 108')}
 <ellipse cx="112" cy="178" rx="32" ry="8" fill="${k.base}" stroke-width="4"/>
 <path d="${H}" fill="${k.base}" stroke-width="5"/><path d="M188 80C196 92 196 106 188 116" fill="none" stroke="${L.rim('#ff8a50')}" stroke-width="4"/>
 ${s[1] || `<path d="M172 72C172 48 182 22 196 18C204 28 198 54 186 74Z" fill="${k.base}" stroke-width="4.5"/><path d="M178 66C180 48 186 32 194 26C198 36 194 52 186 66Z" fill="#f4b8c8" stroke="none"/>`}
 ${eye(178, 90, 5, 1)}<circle cx="196" cy="100" r="4" fill="#f48aa8" stroke-width="2.5"/><path d="M192 108Q186 114 180 110M200 104l14 -4M200 108l14 2" fill="none" stroke-width="2.5"/>`); } },
    { name: 'sloth', k: { base: '#9a8a6a', shade: '#7a6a4a', belly: '#e8dcc0', hi: '#b8a88a' }, slot: [{ x: 120, y: 40, s: 1.02, r: 90 }],
      draw(k, s, id) { const B = 'M80 112C76 142 92 174 120 174C148 174 164 142 160 112C156 94 140 86 120 86C100 86 84 94 80 112Z';
        const claws = x => `<path d="M${x - 8} 44q4 -10 10 -4M${x - 2} 44q4 -10 10 -4M${x + 4} 46q4 -8 8 -2" fill="none" stroke-width="3.5"/>`;
        return g(`${s[0] || `<path d="M6 36C60 30 180 30 234 38L234 50C180 44 60 44 6 50Z" fill="#7a5a3a" stroke-width="5"/>`}
 ${thick('M90 116L94 50', k.base, 12)}${thick('M150 116L146 50', k.base, 12)}${claws(94)}${claws(146)}
 ${body(id + 'b', B, k, 'M124 86C162 100 168 150 150 178H118C146 150 148 110 124 86Z', 'M88 120C92 104 104 94 118 90')}
 ${thick('M104 164L98 190', k.shade, 10)}${thick('M136 164L142 190', k.shade, 10)}
 <ellipse cx="120" cy="118" rx="24" ry="17" fill="${k.belly}" stroke-width="3.5"/><path d="M98 112C104 120 112 120 116 114M142 112C136 120 128 120 124 114" fill="${k.shade}" stroke-width="3"/>
 <circle cx="108" cy="114" r="3" fill="${OUT}" stroke="none"/><circle cx="132" cy="114" r="3" fill="${OUT}" stroke="none"/><ellipse cx="120" cy="124" rx="5" ry="3.5" fill="${L.shade('#9a8a6a', '#3b2b22')}" stroke="none"/><path d="M112 130Q120 136 128 130" fill="none" stroke-width="3"/>`); } },
    { name: 'hippo', vb: '0 0 256 200', k: { base: '#9a8ab0', shade: '#7a6a90', belly: '#c8b8d8', hi: '#c0b4d4' }, slot: [{ x: 182, y: 112, s: .5, r: -8 }, { x: 214, y: 112, s: .5, r: 8 }],
      draw(k, s, id) { const B = 'M40 120C40 90 70 76 110 76H150C180 76 196 92 196 116C196 146 178 160 150 160H76C54 160 40 144 40 120Z';
        const leg = (x, c) => `<path d="M${x} 148V182H${x + 22}V148Z" fill="${c}" stroke-width="4"/>`;
        return g(`${leg(62, k.shade)}${leg(140, k.shade)}<path d="M44 112L30 106L38 118Z" fill="${k.base}" stroke-width="3.5"/>
 ${body(id + 'b', B, k, 'M36 132C80 160 160 164 200 128V176H36Z', 'M60 92C90 82 130 80 160 82')}
 ${leg(80, k.base)}${leg(158, k.base)}
 <path d="M168 136L222 138C232 140 232 154 222 156L168 154Z" fill="${k.base}" stroke-width="4.5"/><path d="M174 140H218" stroke="#7a2a4a" stroke-width="5"/>
 <path d="M160 84C176 68 208 70 224 86L228 108C228 120 220 126 208 126H168C160 112 156 96 160 84Z" fill="${k.base}" stroke-width="5"/><path d="M168 126H210L206 132H172Z" fill="#7a2a4a" stroke-width="3"/>
 <circle cx="172" cy="74" r="7" fill="${k.base}" stroke-width="3.5"/>${eye(186, 84, 5, 1)}<ellipse cx="212" cy="88" rx="3" ry="4" fill="${OUT}" stroke="none"/><ellipse cx="222" cy="92" rx="3" ry="4" fill="${OUT}" stroke="none"/>
 <path d="M222 100C226 108 224 116 218 120" fill="none" stroke="${L.rim('#ff8a50')}" stroke-width="4"/>
 ${s[0] || `<path d="M178 140L184 116L192 140Z" fill="#f4efe3" stroke-width="3.5"/>`}${s[1] || `<path d="M206 140L212 116L220 140Z" fill="#f4efe3" stroke-width="3.5"/>`}`); } },
  ];

  // lite: no halftone dots, for the small drawings (the picker icons and the jars): they can't be seen that small,
  // and they are the costliest thing to paint
  const lite = s => s.replace(/<pattern[\s\S]*?<\/pattern>/g, '').replace(/<path[^>]*fill="url\(#[^)]*d\)"[^>]*\/>/g, '');
  function creature(a, o, w = 240, label = '', small = false) {
    const A = ANIMALS[a], id = uid('c'), K = lit(A.k);
    const parts = A.slot.map(p => thingAt(o, p.x, p.y, p.s, p.r));
    const vb = A.vb || '0 0 240 200', vw = +vb.split(' ')[2];
    const out = svg(`<defs>${HT(id + 'bd')}${HT(id + 'd')}</defs>${shadow(vw / 2, vw * .4)}${A.draw(K, parts, id)}`, w * vw / 240, vb, label);
    return small ? lite(out) : out;
  }
  function animal(a, w = 60) { const A = ANIMALS[a], id = uid('p'), vb = A.vb || '0 0 240 200'; return lite(svg(A.draw(lit(A.k), [], id), w, vb)); }
  function thing(o, w = 40) { return svg(THINGS[o][1](), w, '-56 -60 112 116'); }
  // My Zoo's specimen jar: a creature in green liquid behind glass, or an empty jar waiting with a question mark
  function jar(inner, w = 150) {
    const id = uid('j'), GLASS = 'M30 34H130Q144 34 144 48V174Q144 192 126 192H34Q16 192 16 174V48Q16 34 30 34Z';
    let art = `<text x="80" y="140" text-anchor="middle" font-family="'Russo One',Lexend,sans-serif" font-size="64" fill="#6fdc4a" opacity=".55">?</text>`;
    if (inner) { const vw = +(inner.match(/viewBox="[^"]*?(\d+) \d+"/) || [0, 240])[1], k = 118 / vw; art = `<g transform="translate(${(80 - vw * k / 2).toFixed(1)} 76) scale(${k.toFixed(3)})">${inner.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</g>`; }
    return svg(`<defs><clipPath id="${id}c"><path d="${GLASS}"/></clipPath><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fdc4a" stop-opacity=".16"/><stop offset="1" stop-color="#3c9a2c" stop-opacity=".5"/></linearGradient></defs>
 <ellipse cx="80" cy="194" rx="66" ry="6" fill="${OUT}" opacity=".5"/><path d="${GLASS}" fill="#1a2a2e"/>
 <g clip-path="url(#${id}c)"><path d="M10 92Q40 84 80 92T150 90V200H10Z" fill="url(#${id}g)"/>${art}
  <g fill="#c8ffb0" opacity=".5"><circle cx="40" cy="170" r="3"/><circle cx="52" cy="150" r="2"/><circle cx="118" cy="160" r="3.5"/><circle cx="126" cy="132" r="2"/></g>
  <path d="M30 50V170" stroke="#fff" stroke-width="6" opacity=".18"/><path d="M42 50V96" stroke="#fff" stroke-width="3" opacity=".22"/></g>
 <path d="${GLASS}" fill="none" stroke="${OUT}" stroke-width="5"/>
 <rect x="24" y="16" width="112" height="22" rx="5" fill="#5f6878" stroke="${OUT}" stroke-width="5"/><path d="M38 20V34M54 20V34M70 20V34M86 20V34M102 20V34M118 20V34" stroke="#3f4654" stroke-width="3"/>
 <rect x="28" y="18" width="104" height="5" rx="2" fill="#9aa3b2"/>`, w, '0 0 160 200');
  }
  window.LAB_ART = { creature, animal, thing, jar, ANIMALS: ANIMALS.map(a => a.name), THINGS: THINGS.map(t => t[0]) };
})();
