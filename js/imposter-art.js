/* The Imposter's drawings (brief 7), in the game's comic-book style: heavy ink, flat fills, no words drawn in.
   - The pigeon from the Harbour Authority ("a pigeon in a very small hat", this week's story): our own, drawn here.
   - Gold is the game's own Gold (ART.gold, Rory's pick in the crew art pass).
   - The atlas map is the story's picture 2 (stories/u3w4-make.cjs), without its words: the labels are the game's.
   - The scenes a lookalike plays out: dunes (desert), a giant pudding, a bowl of pudding, a bowl of sand. */
(function () {
  const OUT = '#0b0710';

  // the pigeon, side on, facing right. flap: wings up, flying off (no feet)
  function pigeonBody(flap) {
    const wing = flap
      ? '<path d="M-20 0Q-30 -60 10 -74Q4 -40 18 -8Z" fill="#7a7c96"/><path d="M-6 -50L6 -30M-14 -36L0 -18" stroke="#4a4c62" stroke-width="3" fill="none"/>'
      : '<path d="M-30 4Q0 -8 26 8Q14 36 -28 30Z" fill="#7a7c96"/><path d="M-14 10L4 14M-18 20L0 24" stroke="#4a4c62" stroke-width="3" fill="none"/>';
    return `<g stroke="${OUT}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
<path d="M-36 14L-72 30L-66 8Z" fill="#5d5f78"/>
${flap ? '' : '<path d="M-6 40L-8 60M10 40L12 60M-18 60H0M2 60H22" fill="none" stroke="#e0566b" stroke-width="5"/>'}
<ellipse cx="0" cy="14" rx="40" ry="32" fill="#9a9cb4"/>
<path d="M8 -14Q30 -10 32 8Q22 20 6 12Z" fill="#4f9c7e"/><path d="M14 -2Q24 2 27 10" fill="none" stroke="#8a5bb0" stroke-width="5"/>
${wing}
<circle cx="22" cy="-24" r="17" fill="#9a9cb4"/>
<path d="M36 -27L53 -21L36 -16Z" fill="#3a3448"/><path d="M33 -29Q38 -32 41 -26" fill="#efe6d2" stroke-width="2.5"/>
<circle cx="26" cy="-27" r="5.5" fill="#ff9a3c"/><circle cx="27.5" cy="-26.5" r="2.4" fill="${OUT}" stroke="none"/><path d="M19 -33L32 -31" fill="none" stroke-width="3.5"/>
<path d="M12 -39Q22 -49 32 -40Z" fill="#2b3a6b"/><path d="M29 -40L41 -38" stroke-width="4"/><circle cx="21" cy="-43" r="2.6" fill="#ffd23f" stroke-width="1.5"/>
</g>`;
  }
  const pigeon = (w = 140, { flap = false } = {}) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-80 -84 140 150" width="${w}" height="${Math.round(w * 150 / 140)}" aria-hidden="true">${pigeonBody(flap)}</svg>`;

  // the atlas page: a river widening into an estuary and out to the sea, an island with contour lines, hills on land
  function atlas() {
    const rings = (cx, cy, rs) => rs.map(([rx, ry], i) => `<ellipse cx="${cx + i * 1.5}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${i ? 'none' : '#cfe0a8'}" stroke="${i ? '#a0662a' : OUT}" stroke-width="${i ? 1.4 : 2}"/>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 250" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
<rect x="4" y="4" width="392" height="242" rx="6" fill="#efe6cf" stroke="${OUT}" stroke-width="3"/>
<path d="M4 70 C80 74 120 96 170 112 C220 128 250 118 300 100 L396 66 L396 246 L300 246 C250 200 210 180 170 160 C120 140 80 124 4 118Z" fill="#9fd3e6" stroke="${OUT}" stroke-width="2"/>
<path d="M300 100 L396 66 L396 246 L300 246 C280 200 290 140 300 100Z" fill="#6fb6d4"/>
<path d="M14 92q12 -5 24 0t24 0M150 128q10 -4 20 0M320 130q10 -4 20 0t20 0M330 200q10 -4 20 0" fill="none" stroke="#5a9fc0" stroke-width="1.6" stroke-linecap="round"/>
${rings(238, 150, [[44, 24], [32, 16], [20, 9], [8, 4]])}
<path d="M240 146l8 8M248 146l-8 8" stroke="#d8402f" stroke-width="2.6" stroke-linecap="round"/>
<g fill="none" stroke="#a0662a" stroke-width="1.4"><path d="M30 238Q34 196 80 190Q130 188 138 226Q140 240 136 246"/><path d="M50 240Q54 206 84 202Q118 202 122 232"/><path d="M68 240Q70 216 88 214Q104 214 106 236"/></g>
<path d="M18 20h44M18 30h30" stroke="#c9b98f" stroke-width="3" stroke-linecap="round"/>
</svg>`;
  }

  // the lookalike scenes, 1100 x 250, layered as HTML so Gold can sit inside the pudding
  const W = 1100, H = 250;
  const svg = (body, cls = '') => `<svg class="${cls}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">${body}</svg>`;
  const sky = id => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a1f55"/><stop offset="1" stop-color="#e8794a"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#${id})"/>`;
  const goldAt = (x, y, w, flip = false) => `<div class="ip-gold" style="left:${x}px;top:${y}px;width:${w}px${flip ? ';transform:scaleX(-1)' : ''}">${window.ART.gold(w)}</div>`;
  const drops = (x, y) => `<path d="M${x} ${y}q-6 12 0 16 6-4 0-16Z M${x + 30} ${y + 12}q-6 12 0 16 6-4 0-16Z" fill="#6fd0ff" stroke="${OUT}" stroke-width="3"/>`;
  const bowl = (x, y, fill) => `<g transform="translate(${x} ${y})" stroke="${OUT}" stroke-width="5" stroke-linejoin="round">${fill}<path d="M-110 0H110Q100 70 0 74Q-100 70 -110 0Z" fill="#e8dcc0"/><path d="M-90 12H90" stroke="#c9b98f" stroke-width="6"/></g>`;
  let N = 0;
  const SCENES = {
    hidden() {
      const id = 'ips' + (++N);
      return svg(`${sky(id)}<path d="M0 214Q300 200 600 214T1100 210V250H0Z" fill="#c9a35a" stroke="${OUT}" stroke-width="4"/>
<rect x="600" y="20" width="460" height="214" rx="8" fill="#2a1f3d" stroke="${OUT}" stroke-width="5"/>
<path d="M640 40V234M700 40V234M760 40V234M820 40V234M880 40V234M940 40V234M1000 40V234" stroke="#22192f" stroke-width="10"/>
<text x="780" y="196" font-family="'Russo One',Lexend,sans-serif" font-size="160" fill="#ffd23f" stroke="${OUT}" stroke-width="8" paint-order="stroke">?</text>`) + goldAt(150, 40, 230);
    },
    dunes() {
      const id = 'ips' + (++N);
      return svg(`${sky(id)}<circle cx="930" cy="70" r="46" fill="#ffd977" stroke="${OUT}" stroke-width="5"/>
<path d="M0 170Q200 120 420 168T860 150T1100 160V250H0Z" fill="#e0b25a" stroke="${OUT}" stroke-width="5"/>
<path d="M0 214Q300 190 620 216T1100 206V250H0Z" fill="#c9a35a" stroke="${OUT}" stroke-width="5"/>
<path d="M120 200q40 -10 80 0M560 222q50 -12 100 0M860 200q40 -10 80 0" fill="none" stroke="#a87e36" stroke-width="5" stroke-linecap="round"/>
<g stroke="${OUT}" stroke-width="5" stroke-linejoin="round"><path d="M790 206V118Q790 100 806 100Q822 100 822 118V206Z" fill="#5d8a4a"/><path d="M790 160H770V136Q770 126 778 126Q786 126 786 136V146" fill="#5d8a4a"/></g>`) + goldAt(330, 52, 240) + svg(drops(560, 60), 'ip-over');
    },
    pudding() {
      return svg(`<rect width="${W}" height="${H}" fill="#e8794a"/><path d="M0 220Q300 208 600 220T1100 216V250H0Z" fill="#c9a35a" stroke="${OUT}" stroke-width="4"/>
<ellipse cx="560" cy="228" rx="410" ry="24" fill="#ffe08a" stroke="${OUT}" stroke-width="5"/>
<path d="M310 230Q310 44 560 36Q810 44 810 230Z" fill="#7a3f1c" stroke="${OUT}" stroke-width="6"/>
<path d="M340 92Q560 16 780 92" fill="none" stroke="#c46a1e" stroke-width="22" stroke-linecap="round"/>`) + goldAt(440, 0, 230) + svg(`
<path d="M316 136Q560 102 804 136L810 230H310Z" fill="#7a3f1c" stroke="${OUT}" stroke-width="6"/>
<path d="M318 136Q560 102 802 136L800 156Q780 186 762 154Q730 190 708 152Q672 194 646 150Q610 192 584 148Q548 190 522 148Q488 188 464 150Q430 186 408 152Q376 182 356 154Q336 176 320 154Z" fill="#c46a1e" stroke="${OUT}" stroke-width="5"/>
<g transform="translate(910 104) rotate(28)" stroke="${OUT}" stroke-width="5"><ellipse cx="0" cy="0" rx="38" ry="52" fill="#b8b0a0"/><rect x="-10" y="46" width="20" height="150" rx="8" fill="#b8b0a0"/></g>
${drops(640, 40)}`, 'ip-over');
    },
    bowl() {
      const id = 'ips' + (++N);
      return svg(`${sky(id)}<rect y="196" width="${W}" height="54" fill="#8a5a2a" stroke="${OUT}" stroke-width="5"/>
${bowl(720, 128, '<path d="M-96 2Q-90 -66 0 -70Q90 -66 96 2Z" fill="#7a3f1c"/><path d="M-80 -40Q0 -84 80 -40L78 -28Q60 -6 44 -30Q20 -4 0 -30Q-20 -4 -44 -30Q-62 -6 -78 -28Z" fill="#c46a1e"/>')}
<path d="M880 70l8 -14 8 14M904 56l8 -14 8 14" fill="none" stroke="#ffd23f" stroke-width="5" stroke-linecap="round"/>`) + goldAt(240, 30, 240);
    },
    sandbowl() {
      const id = 'ips' + (++N);
      return svg(`${sky(id)}<rect y="196" width="${W}" height="54" fill="#8a5a2a" stroke="${OUT}" stroke-width="5"/>
${bowl(720, 128, '<path d="M-96 2Q-60 -60 0 -64Q60 -60 96 2Z" fill="#e0b25a"/><path d="M-60 -20q20 -8 40 0M10 -36q20 -8 40 0" fill="none" stroke="#a87e36" stroke-width="5" stroke-linecap="round"/><g transform="translate(30 -58)"><path d="M0 0V-36Q0 -46 8 -46Q16 -46 16 -36V0Z" fill="#5d8a4a"/></g>')}`) + goldAt(240, 30, 240) + svg(drops(470, 50), 'ip-over');
    },
  };
  const scene = name => `<div class="ip-scene">${(SCENES[name] || SCENES.hidden)()}</div>`;

  window.IMP_ART = { pigeon, atlas, scene, SCENES: Object.keys(SCENES) };
})();
