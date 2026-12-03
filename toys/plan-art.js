/* Plan the heist (toy B): the drawings. Comic-book SVG in the game's own style (heavy ink, cel shadows), all original.
   The world is one long strip, 5200 x 420, left to right:
     desert | county line | the hills (the landscape, with contour lines) | the town and the chip shop |
     the headland with the statue, the gulls' habitat on the cliff | the harbour, an estuary behind it |
     the island | open sea | another country.
   Gully himself comes from game/js/art.js (stage 1), drawn without his bin and without the chip in his beak
   (Rory's ruling 7 on the re-scope form). So does Gold, from the crew's art pass. Grumblor is art.js's kaiju in Grumblor's colours. */
(function () {
  const OUT = '#0b0710';
  const W = 5200, H = 420;
  let N = 0; const uid = p => 'pa' + p + (++N);
  const svg = (w, h, body, vb) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb || `0 0 ${w} ${h}`}" width="${w}" height="${h}">${body}</svg>`;
  const HT = (id, r = 1.4, s = 6, c = OUT, rot = 25) => `<pattern id="${id}" width="${s}" height="${s}" patternUnits="userSpaceOnUse" patternTransform="rotate(${rot})"><circle cx="${s / 2}" cy="${s / 2}" r="${r}" fill="${c}"/></pattern>`;
  const pts = a => a.map(p => p.join(' ')).join('L');

  /* ---------- where things are (shared with plan.js, so the drawings and the physics line up) ---------- */
  const G = {
    W, H,
    ground: 330,        // the street, the fields, the desert floor
    sea: 360,           // the water's surface
    seabed: 412,
    cliffX: 2900,       // the headland's sea edge
    headTop: 270,       // the headland's top, where the statue stands
    seaEnd: 4750,       // where another country starts
    shore2: 320,        // another country's quay
    hill: [[1050, 330], [1150, 322], [1250, 272], [1330, 202], [1400, 152], [1450, 142], [1500, 152], [1570, 202], [1640, 262], [1690, 276], [1730, 256], [1770, 250], [1810, 270], [1850, 318], [1880, 330]],
    island: [[4030, 412], [4070, 330], [4110, 302], [4290, 302], [4330, 330], [4370, 412]],
    desert: [0, 1000], county: 1000, hills: [1050, 1880], town: [1900, 2660],
  };

  /* ---------- the sky (stays still while the camera moves) ---------- */
  function sky() {
    const g = uid('sky'), d = uid('d');
    return svg(1180, 420, `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1440"/><stop offset=".55" stop-color="#9e3150"/><stop offset="1" stop-color="#f07a45"/></linearGradient>${HT(d, 2.4, 10, '#2a1440', 20)}</defs>
 <rect width="1180" height="420" fill="url(#${g})"/>
 <rect width="1180" height="200" fill="url(#${d})" opacity=".55"/>
 <g id="moon"><circle cx="930" cy="78" r="38" fill="#ffe9b0" stroke="${OUT}" stroke-width="4"/><circle cx="916" cy="66" r="7" fill="#e8cf8f"/><circle cx="944" cy="92" r="5" fill="#e8cf8f"/><circle cx="944" cy="62" r="4" fill="#e8cf8f"/></g>`);
  }

  /* ---------- the world strip ---------- */
  function trees(list) {
    return list.map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-4" y="-6" width="8" height="22" fill="#5a3a22" stroke="${OUT}" stroke-width="3"/><circle cx="0" cy="-20" r="18" fill="#3f6e2a" stroke="${OUT}" stroke-width="3.5"/><circle cx="6" cy="-24" r="8" fill="#5a8f3a"/></g>`).join('');
  }
  function blocks(x0, x1, base, seed, fill, top) {
    let s = '', x = x0, r = seed;
    const rnd = () => { r = (r * 9301 + 49297) % 233280; return r / 233280; };
    while (x < x1) {
      const w = 60 + Math.round(rnd() * 50), h = 70 + Math.round(rnd() * 110), y = base - h;
      s += `<rect x="${x}" y="${y}" width="${w}" height="${h + 10}" fill="${fill}"/><rect x="${x}" y="${y}" width="${w}" height="6" fill="${top}"/>`;
      for (let wy = y + 16; wy < base - 16; wy += 24) for (let wx = x + 8; wx < x + w - 18; wx += 18) if (rnd() < .3) s += `<rect x="${wx}" y="${wy}" width="8" height="12" fill="#ffd28a" opacity=".8"/>`;
      x += w + 4;
    }
    return s;
  }
  function world() {
    const d = uid('d'), s = uid('s'), hc = uid('hc');
    const hill = G.hill;
    const hillPath = `M${pts(hill)}Z`;
    // contour lines: level dashed lines across the hill, clipped to its shape
    const contours = [300, 262, 224, 186].map(y => `<path d="M1040 ${y}H1890" stroke="#e4f7a8" stroke-width="3" stroke-dasharray="12 9" fill="none" opacity=".85"/>`).join('');
    return svg(W, H, `<defs>${HT(d, 1.6, 7)}${HT(s, 1.3, 6, '#7a5320')}<clipPath id="${hc}"><path d="${hillPath}"/></clipPath></defs>
 <!-- far hills, behind everything -->
 <path d="M0 330C200 250 360 290 520 262C700 232 860 300 1040 270C1300 228 1500 290 1700 250C1900 214 2100 280 2300 244C2500 214 2700 262 2900 250L2900 330H0Z" fill="#5a2a5c" opacity=".55"/>
 <!-- the desert -->
 <path d="M0 326Q120 314 240 326T480 324T720 328T1000 326V420H0Z" fill="#e8b86a" stroke="${OUT}" stroke-width="4"/>
 <path d="M0 360Q160 350 300 362T640 358T1000 364V420H0Z" fill="#d49a52"/>
 <path d="M0 326Q120 314 240 326T480 324T720 328T1000 326V420H0Z" fill="url(#${s})" opacity=".25"/>
 <g stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round">
  <path d="M190 326V262Q190 250 200 250Q210 250 210 262V326Z M190 290H174V276Q174 268 181 268Q188 268 188 276" fill="#4f8a3a"/>
  <path d="M760 326V280Q760 270 768 270Q776 270 776 280V326Z M776 300H790V288Q790 281 784 281" fill="#4f8a3a"/>
  <!-- the hideout: a tarp on poles -->
  <path d="M360 326L420 262L480 326Z" fill="#c2573a"/><path d="M420 262L480 326H452Z" fill="#8f3a24" stroke="none"/><path d="M360 326L420 262L480 326Z" fill="none"/>
  <path d="M406 326V296H434V326" fill="#2a1a12"/>
 </g>
 <g transform="translate(120 70)" opacity=".9"><circle r="34" fill="#ffd96b" stroke="${OUT}" stroke-width="4"/></g>
 <!-- the county line -->
 <path d="M1000 330V420" stroke="#fff3c4" stroke-width="5" stroke-dasharray="14 10"/>
 <g stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"><rect x="996" y="262" width="8" height="68" fill="#6a4a2a"/><rect x="964" y="244" width="72" height="36" rx="3" fill="#2f6e4a"/>
  <path d="M974 262H998M974 262l6-6M974 262l6 6M1026 262H1002M1026 262l-6-6M1026 262l-6 6" stroke="#fff3c4" stroke-width="3"/></g>
 <!-- fields, from the county line to the town -->
 <rect x="1000" y="328" width="900" height="92" fill="#5a8a3a" stroke="${OUT}" stroke-width="4"/>
 <path d="M1000 360H1900M1000 392H1900" stroke="#4a7a2e" stroke-width="5"/>
 <!-- the hills (the landscape), with contour lines -->
 <g id="hillsUp">
  <path d="${hillPath}" fill="#4f7a34" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>
  <g clip-path="url(#${hc})"><path d="M1450 130C1560 160 1640 240 1700 340H1890V120Z" fill="#3a5f26"/><path d="M1450 130C1560 160 1640 240 1700 340H1890V120Z" fill="url(#${d})" opacity=".3"/>${contours}</g>
  <path d="${hillPath}" fill="none" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>
  ${trees([[1230, 282, 1], [1380, 164, .9], [1530, 182, 1], [1760, 252, .8], [1320, 222, .8]])}
 </g>
 <g id="hillsFlat" style="display:none">
  <path d="M1040 330Q1200 318 1300 326T1500 322T1700 328T1890 330" fill="none" stroke="${OUT}" stroke-width="5"/>
  <g stroke="${OUT}" stroke-width="3" fill="#6b4a2a"><path d="M1180 330l14-10 12 10Z"/><path d="M1420 330l20-14 16 14Z"/><path d="M1640 330l10-8 12 8Z"/></g>
 </g>
 <!-- the contour road: level, round the foot of the hills -->
 <path id="contourRoad" d="M1040 329H1890" stroke="#e4f7a8" stroke-width="4" stroke-dasharray="14 10"/>
 <!-- the town: back buildings, then the street -->
 <g opacity=".95">${blocks(1900, 2660, 330, 11, '#6a5a7a', '#ffb27a')}</g>
 <rect x="1900" y="328" width="760" height="92" fill="#7a7f8c" stroke="${OUT}" stroke-width="4"/>
 <path d="M1900 344H2660" stroke="#5f6470" stroke-width="5"/>
 <!-- the chip shop -->
 <g stroke="${OUT}" stroke-width="4.5" stroke-linejoin="round">
  <rect x="1960" y="170" width="240" height="160" fill="#e8d8b8"/>
  <rect x="2160" y="172" width="38" height="156" fill="#c9b48e" stroke="none"/>
  <rect x="1950" y="160" width="260" height="16" fill="#8a7a6a"/>
  <rect x="2150" y="126" width="22" height="36" fill="#8a7a6a"/>
  <path d="M1960 218H2200L2190 246H1970Z" fill="#e0392a"/>
  <path d="M1990 218L1984 246M2020 218L2016 246M2050 218L2048 246M2080 218V246M2110 218L2112 246M2140 218L2144 246M2170 218L2176 246" stroke="#fff3e0" stroke-width="8"/>
  <path d="M1960 218H2200L2190 246H1970Z" fill="none"/>
  <rect x="1980" y="256" width="120" height="58" fill="#ffe9a3"/><path d="M2040 256V314" stroke-width="4"/>
  <rect x="2118" y="256" width="52" height="74" fill="#6a3a24"/>
  <g transform="translate(2050 180) scale(1.1)"><rect x="-6" y="-2" width="8" height="26" rx="2" fill="#ffd23f" transform="rotate(-12 -2 11)"/><rect x="4" y="-4" width="8" height="28" rx="2" fill="#ffc21a"/><rect x="14" y="-2" width="8" height="26" rx="2" fill="#ffd23f" transform="rotate(12 18 11)"/><path d="M-12 12H28L23 34H-7Z" fill="#e0392a"/></g>
 </g>
 <!-- the headland, with the gulls' habitat on its cliff -->
 <g id="cliffWhole" stroke="${OUT}" stroke-width="5" stroke-linejoin="round">
  <path d="M2660 330L2720 ${G.headTop}H2900V420H2660Z" fill="#8a7a5a"/>
  <path d="M2840 ${G.headTop}H2900V420H2860Z" fill="#6a5a42" stroke="none"/>
  <path d="M2660 330L2720 ${G.headTop}H2900V420H2660Z" fill="none"/>
  <path d="M2720 ${G.headTop}H2900" stroke="#5a8a3a" stroke-width="9"/>
  <g stroke-width="3"><path d="M2888 302h30v6h-30Z" fill="#8a7a5a"/><path d="M2884 340h28v6h-28Z" fill="#8a7a5a"/>
   <ellipse cx="2905" cy="300" rx="13" ry="5" fill="#a07a4a"/><ellipse cx="2898" cy="338" rx="12" ry="5" fill="#a07a4a"/>
   <ellipse cx="2902" cy="297" rx="3.5" ry="4.5" fill="#f1ead8"/><ellipse cx="2909" cy="297" rx="3.5" ry="4.5" fill="#e6dcc0"/></g>
 </g>
 <g id="cliffEroded" style="display:none" stroke="${OUT}" stroke-width="5" stroke-linejoin="round">
  <path d="M2660 330L2720 ${G.headTop + 30}H2780L2800 330Q2820 360 2840 420H2660Z" fill="#8a7a5a"/>
  <path d="M2800 420Q2810 380 2830 376Q2850 380 2860 420Z" fill="#6a5a42"/>
  <g fill="#7a6a4a"><path d="M2850 412l20-18 22 18Z"/><path d="M2890 412l14-12 16 12Z"/><path d="M2930 412l12-9 12 9Z"/></g>
 </g>
 <!-- the sea, from the headland to another country (its front is drawn over the boats by the game) -->
 <rect x="${G.cliffX}" y="${G.sea}" width="${G.seaEnd - G.cliffX}" height="60" fill="#1f5f7a"/>
 <!-- the far bank, and the estuary: a river opening out into the sea -->
 <path d="M2900 330C3100 318 3300 322 3480 316L3560 300L3620 288L3700 288L3760 300L3840 318C4000 322 4400 318 4750 326V362H2900Z" fill="#6a4a6a" opacity=".85"/>
 <path d="M3480 360L3600 300Q3640 284 3660 284Q3690 286 3700 300L3860 360Z" fill="#3a86a0"/>
 <path d="M3600 300Q3630 270 3610 240Q3600 222 3630 204" fill="none" stroke="#3a86a0" stroke-width="10" stroke-linecap="round"/>
 <path d="M3500 358L3590 314L3620 330L3560 360Z M3820 360L3712 314L3690 330L3760 360Z" fill="#8a6a4a" opacity=".9"/>
 <g fill="#f1ead8"><circle cx="3570" cy="336" r="2.5"/><circle cx="3760" cy="340" r="2.5"/><circle cx="3740" cy="332" r="2"/></g>
 <!-- the seabed -->
 <path d="M2900 412Q3100 404 3300 412T3700 410T4100 412T4750 410V420H2900Z" fill="#c9a86a"/>
 <!-- the island -->
 <g stroke="${OUT}" stroke-width="5" stroke-linejoin="round">
  <path d="M${pts(G.island)}Z" fill="#7a6a5a"/>
  <path d="M4070 330L4110 302H4290L4330 330Z" fill="#5a8a3a"/>
  <path d="M4290 302L4330 330L4370 412H4320Z" fill="#5a4a3a" stroke="none"/>
  <path d="M${pts(G.island)}Z" fill="none"/>
  <rect x="4150" y="270" width="44" height="32" fill="#b8b0a0"/><path d="M4144 272L4172 252L4200 272Z" fill="#5a4a5a"/><rect x="4166" y="284" width="12" height="18" fill="#2a1a12"/>
  <rect x="4262" y="232" width="20" height="70" fill="#f1ead8"/><path d="M4262 252h20M4262 276h20" stroke="#e0392a" stroke-width="8"/><rect x="4258" y="222" width="28" height="12" fill="#ffd23f"/><path d="M4256 222L4272 208L4288 222Z" fill="#e0392a"/>
 </g>
 <!-- another country -->
 <g stroke="${OUT}" stroke-width="5" stroke-linejoin="round">
  <path d="M${G.seaEnd} ${G.shore2}H${W}V420H${G.seaEnd}Z" fill="#b89a7a"/>
  <rect x="${G.seaEnd}" y="${G.shore2}" width="${W - G.seaEnd}" height="10" fill="#d9c09a"/>
  <rect x="4860" y="232" width="70" height="88" fill="#e88aa8"/><path d="M4852 236Q4895 190 4938 236Z" fill="#3aa0a0"/>
  <rect x="4960" y="210" width="56" height="110" fill="#f2c94a"/><path d="M4954 214L4988 180L5022 214Z" fill="#3aa0a0"/>
  <rect x="5040" y="246" width="90" height="74" fill="#7ac0e0"/><path d="M5034 250Q5085 214 5136 250Z" fill="#e88aa8"/>
  <g stroke-width="3"><rect x="4880" y="262" width="14" height="20" fill="#2a1a3a"/><rect x="4976" y="240" width="14" height="20" fill="#2a1a3a"/><rect x="5070" y="270" width="14" height="20" fill="#2a1a3a"/></g>
  <path d="M4800 320V160" stroke-width="6"/>
  <g transform="translate(4803 164)"><rect width="84" height="54" fill="#2fa59a"/><rect y="18" width="84" height="18" fill="#ff8a3a"/><path d="M42 18l4 8 8 1-6 5 2 8-8-4-8 4 2-8-6-5 8-1Z" fill="#ffd23f" stroke-width="2"/><rect width="84" height="54" fill="none"/></g>
 </g>
 <!-- the sea, frozen (only in a freezing climate) -->
 <g id="ice" style="display:none" stroke="${OUT}" stroke-width="4" stroke-linejoin="round">
  <rect x="${G.cliffX}" y="${G.sea - 8}" width="${G.seaEnd - G.cliffX}" height="68" fill="#cfeaf5"/>
  <path d="M3000 360l40 14 30-10 50 18M3400 356l30 20 60-6M3900 362l24 16 44-8 30 12M4500 358l30 18" fill="none" stroke="#8ac0d8" stroke-width="3"/>
  <path d="M2720 ${G.headTop}H2900M1960 162H2210M4110 302H4290" stroke="#f4fbff" stroke-width="10"/>
 </g>
 <!-- bunting for the international fair: flags from lots of made-up countries -->
 <g id="bunting" style="display:none">${bunting()}</g>`);
  }
  function bunting() {
    const cols = [['#2fa59a', '#ff8a3a'], ['#e0392a', '#ffd23f'], ['#3a5fd0', '#f1ead8'], ['#41e08a', '#4b2a6e'], ['#ff7ab0', '#2a1440'], ['#ffd23f', '#1f5f7a']];
    let s = '';
    [[1950, 2210, 150], [2220, 2650, 210]].forEach(([a, b, y]) => {
      s += `<path d="M${a} ${y}Q${(a + b) / 2} ${y + 40} ${b} ${y}" fill="none" stroke="${OUT}" stroke-width="3"/>`;
      for (let i = 1; i < 9; i++) {
        const t = i / 9, x = a + (b - a) * t, yy = y + 4 * 40 * t * (1 - t) * .9, c = cols[i % cols.length];
        s += `<g transform="translate(${x.toFixed(0)} ${yy.toFixed(0)})" stroke="${OUT}" stroke-width="2.5"><path d="M-12 0H12L0 26Z" fill="${c[0]}"/><path d="M-6 0H6L0 13Z" fill="${c[1]}" stroke="none"/></g>`;
      }
    });
    return s;
  }

  /* ---------- the props (each drawn at 2x for a sharp texture) ---------- */
  function van() { // faces left, so it drives towards the desert. The serving hatch is open: "into the chip van" means through it.
    return svg(200, 120, `<g stroke="${OUT}" stroke-width="4" stroke-linejoin="round">
 <path d="M10 98V54Q10 40 24 36L44 20H186Q194 20 194 28V98Z" fill="#f2e2b4"/>
 <path d="M150 22H186Q194 22 194 30V96H150Z" fill="#d9c38e" stroke="none"/>
 <path d="M10 98V54Q10 40 24 36L44 20H186Q194 20 194 28V98Z" fill="none"/>
 <path d="M20 52L40 30H62V52Z" fill="#9ad0e8"/>
 <path d="M10 70H194" stroke="#e0392a" stroke-width="10"/>
 <rect id="hatch" x="88" y="32" width="78" height="34" fill="#2a1a12"/><path d="M86 32L92 18H168L164 32Z" fill="#e0392a"/>
 <rect x="80" y="64" width="94" height="8" fill="#b8b0a0"/>
 <g transform="translate(120 -4)"><rect x="-10" y="0" width="7" height="20" rx="2" fill="#ffd23f" transform="rotate(-12 -6 10)"/><rect x="-2" y="-2" width="7" height="22" rx="2" fill="#ffc21a"/><rect x="6" y="0" width="7" height="20" rx="2" fill="#ffd23f" transform="rotate(12 10 10)"/><path d="M-14 12H18L14 28H-10Z" fill="#e0392a"/></g>
 <circle cx="44" cy="100" r="15" fill="#1a1424"/><circle cx="44" cy="100" r="6" fill="#8a93a3"/>
 <circle cx="160" cy="100" r="15" fill="#1a1424"/><circle cx="160" cy="100" r="6" fill="#8a93a3"/>
 <rect x="4" y="78" width="12" height="8" fill="#ffd23f"/></g>`, '0 0 200 120');
  }
  function ferry() {
    return svg(230, 120, `<g stroke="${OUT}" stroke-width="4" stroke-linejoin="round">
 <path d="M6 70H224L204 110H26Z" fill="#c22a1a"/><path d="M6 70H224L220 80H10Z" fill="#f1ead8"/>
 <path d="M40 70V40H170V70Z" fill="#f1ead8"/><path d="M130 40H170V70H130Z" fill="#d9d0bc" stroke="none"/><path d="M40 70V40H170V70Z" fill="none"/>
 <path d="M60 40V22H140V40Z" fill="#f1ead8"/>
 <g fill="#9ad0e8" stroke-width="3"><rect x="52" y="48" width="16" height="12"/><rect x="78" y="48" width="16" height="12"/><rect x="104" y="48" width="16" height="12"/><rect x="72" y="27" width="16" height="9"/><rect x="104" y="27" width="16" height="9"/></g>
 <path d="M150 22V4H174V22Z" fill="#ffd23f"/><path d="M150 10H174" stroke-width="5"/>
 <g fill="#ffd23f" stroke-width="3"><circle cx="40" cy="90" r="6"/><circle cx="190" cy="90" r="6"/></g></g>`);
  }
  function authority() { // the harbour authority's patrol boat: a badge, a blue light, no words
    return svg(160, 90, `<g stroke="${OUT}" stroke-width="4" stroke-linejoin="round">
 <path d="M4 52H156L140 84H18Z" fill="#26305a"/><path d="M4 52H156L152 60H8Z" fill="#f1ead8"/>
 <path d="M50 52V28H120V52Z" fill="#f1ead8"/><rect x="60" y="34" width="22" height="12" fill="#9ad0e8" stroke-width="3"/><rect x="92" y="34" width="20" height="12" fill="#9ad0e8" stroke-width="3"/>
 <rect id="light" x="76" y="14" width="18" height="14" rx="3" fill="#5aa0ff"/>
 <path d="M30 62L40 58L50 62V72Q40 78 30 72Z" fill="#ffd23f" stroke-width="3"/><path d="M40 62V72M36 66H44" stroke-width="2.5"/></g>`);
  }
  function bin() {
    return svg(72, 84, `<g stroke="${OUT}" stroke-width="4" stroke-linejoin="round">
 <path d="M8 18H64L58 80H14Z" fill="#2b4a40"/><path d="M40 18H64L58 80H40Z" fill="#172a23" stroke="none"/><path d="M8 18H64L58 80H14Z" fill="none"/>
 <path d="M22 24L24 74M36 24V74M50 24L48 74" stroke="#122019" stroke-width="4"/>
 <path d="M2 8H70L68 20H4Z" fill="#3a6253"/><rect x="28" y="2" width="16" height="7" rx="2" fill="#3a6253" stroke-width="3"/></g>`);
  }
  function chips() {
    return svg(44, 48, `<g stroke="${OUT}" stroke-width="3" stroke-linejoin="round"><rect x="10" y="4" width="7" height="24" rx="2" fill="#ffd23f" transform="rotate(-12 13 16)"/><rect x="18" y="2" width="7" height="26" rx="2" fill="#ffc21a"/><rect x="26" y="4" width="7" height="24" rx="2" fill="#ffd23f" transform="rotate(12 29 16)"/><path d="M5 18H39L34 44H10Z" fill="#e0392a" stroke-width="3.5"/><path d="M22 18H39L34 44H22Z" fill="#a82418" stroke="none"/><path d="M5 18H39L34 44H10Z" fill="none" stroke-width="3.5"/><path d="M11 26H33" stroke="#f1d9c8" stroke-width="3.5"/></g>`);
  }
  function chip() { return svg(10, 26, `<rect x="1.5" y="1.5" width="7" height="23" rx="2" fill="#ffd23f" stroke="${OUT}" stroke-width="2.5"/>`); }
  function statue() { // a stone fish on a plinth: hat sold separately
    return svg(80, 150, `<g stroke="${OUT}" stroke-width="4" stroke-linejoin="round">
 <rect x="6" y="104" width="68" height="44" fill="#9aa0a8"/><rect x="2" y="98" width="76" height="10" fill="#b8bcc4"/><path d="M50 108H74V148H50Z" fill="#7a808a" stroke="none"/><rect x="6" y="104" width="68" height="44" fill="none"/>
 <path d="M40 98C22 90 16 60 22 36C26 20 34 12 40 10C46 12 54 20 58 36C64 60 58 90 40 98Z" fill="#b8bcc4"/>
 <path d="M40 10C46 12 54 20 58 36C64 60 58 90 40 98Z" fill="#8a909a" stroke="none"/>
 <path d="M40 98C22 90 16 60 22 36C26 20 34 12 40 10C46 12 54 20 58 36C64 60 58 90 40 98Z" fill="none"/>
 <path d="M30 98L22 104H58L50 98" fill="#b8bcc4"/>
 <circle cx="34" cy="34" r="4" fill="${OUT}"/><path d="M30 48Q40 54 50 48" fill="none" stroke-width="3"/>
 <path d="M18 60L8 52L16 70Z M62 60L72 52L64 70Z" fill="#9aa0a8"/></g>`);
  }
  function hat() {
    return svg(54, 32, `<g stroke="${OUT}" stroke-width="4" stroke-linejoin="round"><path d="M14 24Q12 4 27 4Q42 4 40 24Z" fill="#26202e"/><path d="M4 26Q27 18 50 26Q27 32 4 26Z" fill="#26202e"/><path d="M14 20Q27 16 40 20" stroke="#e0392a" stroke-width="5" fill="none"/></g>`);
  }
  function atlas() {
    return svg(48, 38, `<g stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"><rect x="4" y="4" width="40" height="30" rx="3" fill="#3a5fd0"/><rect x="4" y="28" width="40" height="6" fill="#f1ead8"/><circle cx="24" cy="16" r="9" fill="#5ac0e0"/><path d="M18 12q4 -3 6 2t5 3M20 20q3 -2 6 1" fill="none" stroke="#41a04a" stroke-width="3"/></g>`);
  }
  function turf() { // a lump of the landscape, tree included
    return svg(76, 74, `<g stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"><path d="M6 50Q38 36 70 50L62 70H14Z" fill="#6b4a2a"/><path d="M6 50Q38 36 70 50Q38 58 6 50Z" fill="#5a8a3a"/><rect x="34" y="20" width="8" height="26" fill="#5a3a22"/><circle cx="38" cy="16" r="14" fill="#3f6e2a"/></g>`);
  }
  function crab() {
    return svg(70, 50, `<g stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
 <path d="M14 40l-8 8M22 42l-4 7M48 42l4 7M56 40l8 8" fill="none"/>
 <ellipse cx="35" cy="34" rx="22" ry="13" fill="#e0502a"/><path d="M35 22Q55 24 56 36Q50 44 35 46Z" fill="#b8381c" stroke="none"/><ellipse cx="35" cy="34" rx="22" ry="13" fill="none"/>
 <path d="M14 30Q4 24 6 14" fill="none"/><path d="M56 30Q66 24 64 14" fill="none"/>
 <path d="M2 12Q4 2 12 6L8 12L14 14Q8 20 2 12Z" fill="#e0502a"/><path d="M68 12Q66 2 58 6L62 12L56 14Q62 20 68 12Z" fill="#e0502a"/>
 <path d="M28 22V12M42 22V12" fill="none"/><circle cx="28" cy="10" r="4" fill="#f1ead8"/><circle cx="42" cy="10" r="4" fill="#f1ead8"/><circle cx="29" cy="10" r="1.8" fill="${OUT}" stroke="none"/><circle cx="43" cy="10" r="1.8" fill="${OUT}" stroke="none"/></g>`);
  }
  function gull() { // one of the gulls: plain, no shades (only Gully has those)
    return svg(56, 44, `<g stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round">
 <path d="M8 26Q14 10 32 12Q44 14 46 24Q44 34 30 36H14Q6 34 8 26Z" fill="#e9ebf2"/>
 <path d="M14 22Q26 16 34 24Q30 32 18 32Z" fill="#8a91ad"/>
 <circle cx="42" cy="16" r="9" fill="#e9ebf2"/><path d="M50 16L58 18L50 21Z" fill="#f2c230"/><circle cx="44" cy="14" r="2" fill="${OUT}" stroke="none"/>
 <path d="M24 36L22 42M32 36L32 42" stroke="#d98a92" stroke-width="3"/></g>`);
  }
  // Gold, from art.js (the crew's art pass, Rory's pick, 2 Dec 2026), cropped tight with his rocket out: he can't fly here.
  // Faces right. 66 x 72 (SIZE.gold in plan.js): kept short enough that his face clears the job banner on the chip shop roof.
  const GOLD_CROP = '76 -20 338 372';
  // (in whatever he has bought Gold in the chip shop, brief 6)
  const wearing = () => (window.STORE && STORE.shop ? STORE.shop.wear : { gully: '', gold: [] });
  function goat() { return window.ART.gold(66, GOLD_CROP, { lit: false, shadow: false, wear: wearing().gold }); }
  // Gully from stage 1's art (game/js/art.js), cropped above his bin, without the chip in his beak
  const TOOTHPICK = '<path d="M306 84L288 108L294 112L312 88Z" fill="#ffd23f" stroke-width="2.5"/>';
  // (in a hat from the chip shop, the crop starts higher so the hat isn't cut off: plan.js makes his picture taller to match)
  const GULLY_CROP = () => (wearing().gully ? '40 -38 340 304' : '40 10 340 256');
  function gullyBird() { return window.ART.gully(240, GULLY_CROP(), { hat: wearing().gully }).replace(TOOTHPICK, ''); }
  function grumblor() {
    const m = window.GCH_W.monsters.find(x => x.id === 'grumblor');
    return window.ART.kaijuSVG(m, 'all', 540);
  }

  /* ---------- the topic cards: a small map or picture for each word, so he sees what it means ---------- */
  const C = {
    island: `<rect width="200" height="130" fill="#2c7f98"/><path d="M50 70Q40 34 90 30Q150 24 156 62Q162 100 110 104Q60 108 50 70Z" fill="#5a8a3a" stroke="${OUT}" stroke-width="4"/><path d="M62 70Q58 46 92 42Q140 38 142 64" fill="none" stroke="#7aaa4a" stroke-width="5"/><path d="M20 20q8-6 16 0M160 110q8-6 16 0M24 110q8-6 16 0" stroke="#8ad8f0" stroke-width="3" fill="none"/>`,
    estuary: `<rect width="200" height="130" fill="#5a8a3a"/><path d="M0 130V96Q60 86 80 70Q96 50 92 20Q90 6 96 0H110Q104 16 108 34Q114 70 150 86Q180 94 200 96V130Z" fill="#2c7f98" stroke="${OUT}" stroke-width="4"/><path d="M76 82Q90 70 96 56M124 80Q112 68 108 54" fill="none" stroke="#a07a4a" stroke-width="8"/><path d="M30 116q8-5 16 0M150 118q8-5 16 0" stroke="#8ad8f0" stroke-width="3" fill="none"/>`,
    desert: `<rect width="200" height="130" fill="#f4d58a"/><circle cx="160" cy="30" r="18" fill="#ffd96b" stroke="${OUT}" stroke-width="3"/><path d="M0 90Q50 70 100 90T200 86V130H0Z" fill="#e8b86a" stroke="${OUT}" stroke-width="4"/><path d="M0 110Q60 98 120 112T200 108" fill="none" stroke="#c9944a" stroke-width="4"/><path d="M50 92V60Q50 52 56 52Q62 52 62 60V92M62 72H72V62" fill="#4f8a3a" stroke="${OUT}" stroke-width="3.5"/>`,
    abroad: `<rect width="200" height="130" fill="#2c7f98"/><path d="M0 0H60Q70 60 50 130H0Z" fill="#5a8a3a" stroke="${OUT}" stroke-width="4"/><path d="M200 0H150Q134 60 156 130H200Z" fill="#b89a7a" stroke="${OUT}" stroke-width="4"/><rect x="18" y="56" width="18" height="16" fill="#f1ead8" stroke="${OUT}" stroke-width="3"/><path d="M60 64H138" stroke="#ffd23f" stroke-width="6" stroke-dasharray="10 6"/><path d="M128 52L146 64L128 76Z" fill="#ffd23f" stroke="${OUT}" stroke-width="3"/><path d="M172 70V30" stroke="${OUT}" stroke-width="3"/><rect x="172" y="30" width="22" height="14" fill="#2fa59a" stroke="${OUT}" stroke-width="2.5"/><rect x="172" y="35" width="22" height="4" fill="#ff8a3a"/>`,
    country: `<rect width="200" height="130" fill="#2c7f98"/><path d="M40 20Q100 6 150 24Q176 60 156 100Q110 124 58 108Q24 80 40 20Z" fill="#b89a7a" stroke="${OUT}" stroke-width="5"/><path d="M96 70V30" stroke="${OUT}" stroke-width="3"/><rect x="96" y="30" width="34" height="22" fill="#2fa59a" stroke="${OUT}" stroke-width="3"/><rect x="96" y="37" width="34" height="8" fill="#ff8a3a"/>`,
    county: `<rect width="200" height="130" fill="#2c7f98"/><path d="M40 20Q100 6 150 24Q176 60 156 100Q110 124 58 108Q24 80 40 20Z" fill="#5a8a3a" stroke="${OUT}" stroke-width="5"/><path d="M98 14Q92 60 104 116M40 66Q100 58 166 70" fill="none" stroke="#f1ead8" stroke-width="3" stroke-dasharray="7 5"/><path d="M98 14Q140 12 150 24Q170 50 166 70Q100 58 98 60Z" fill="#ffd23f" opacity=".8"/>`,
    contour: `<rect width="200" height="130" fill="#d9e8b0"/><ellipse cx="100" cy="66" rx="88" ry="56" fill="none" stroke="#7a5a2a" stroke-width="3"/><ellipse cx="102" cy="64" rx="64" ry="40" fill="none" stroke="#7a5a2a" stroke-width="3"/><ellipse cx="104" cy="62" rx="40" ry="24" fill="none" stroke="#7a5a2a" stroke-width="3"/><ellipse cx="106" cy="60" rx="16" ry="9" fill="#7a5a2a"/><ellipse cx="102" cy="64" rx="64" ry="40" fill="none" stroke="#e0392a" stroke-width="5" stroke-dasharray="10 7"/>`,
    landscape: `<rect width="200" height="130" fill="#9ad0e8"/><path d="M0 70Q50 30 100 64T200 50V130H0Z" fill="#4f7a34" stroke="${OUT}" stroke-width="4"/><path d="M0 100Q70 84 130 100T200 96V130H0Z" fill="#7aaa4a"/><path d="M120 130Q110 110 130 100Q150 92 150 80" fill="none" stroke="#2c7f98" stroke-width="7"/><g stroke="${OUT}" stroke-width="3"><rect x="40" y="62" width="6" height="14" fill="#5a3a22"/><circle cx="43" cy="56" r="10" fill="#3f6e2a"/></g>`,
    habitat: `<rect width="200" height="130" fill="#9ad0e8"/><path d="M0 0H120V130H0Z" fill="#8a7a5a" stroke="${OUT}" stroke-width="4"/><path d="M60 74H150V84H60Z" fill="#8a7a5a" stroke="${OUT}" stroke-width="4"/><ellipse cx="112" cy="72" rx="26" ry="9" fill="#a07a4a" stroke="${OUT}" stroke-width="3"/><ellipse cx="104" cy="66" rx="6" ry="8" fill="#f1ead8" stroke="${OUT}" stroke-width="2.5"/><ellipse cx="118" cy="66" rx="6" ry="8" fill="#e6dcc0" stroke="${OUT}" stroke-width="2.5"/><g transform="translate(140 30)"><path d="M0 14Q6 0 22 2Q34 4 34 14Q30 22 18 22H4Z" fill="#e9ebf2" stroke="${OUT}" stroke-width="3"/><path d="M34 10L44 12L34 15Z" fill="#f2c230" stroke="${OUT}" stroke-width="2"/></g>`,
    erosion: `<rect width="200" height="130" fill="#9ad0e8"/><path d="M0 20H110Q120 60 104 70Q118 90 112 130H0Z" fill="#8a7a5a" stroke="${OUT}" stroke-width="4"/><path d="M110 20H150L140 50" fill="none" stroke="${OUT}" stroke-width="3" stroke-dasharray="6 5"/><path d="M0 100H200V130H0Z" fill="#2c7f98"/><path d="M130 96q10-10 20 0t20 0t20 0" fill="none" stroke="#f1ead8" stroke-width="4"/><g fill="#7a6a4a" stroke="${OUT}" stroke-width="3"><path d="M126 88l10-10 10 10Z"/><path d="M150 96l7-7 7 7Z"/></g><path d="M156 40l10 14M170 30l8 16" stroke="#f1ead8" stroke-width="4"/>`,
    climate: `<rect width="200" height="130" fill="#2d2440"/>${Array.from({ length: 12 }, (_, i) => `<g transform="translate(${22 + (i % 6) * 31} ${40 + Math.floor(i / 6) * 50})"><circle r="11" fill="#ffd96b" stroke="${OUT}" stroke-width="3"/></g>`).join('')}<path d="M10 66H190" stroke="#b3a9c6" stroke-width="2" stroke-dasharray="4 4"/>`,
    international: `<rect width="200" height="130" fill="#2d2440"/><g stroke="${OUT}" stroke-width="3"><path d="M30 100V24"/><rect x="30" y="24" width="50" height="32" fill="#3a5fd0"/><rect x="30" y="35" width="50" height="10" fill="#f1ead8"/><path d="M170 100V24"/><rect x="120" y="24" width="50" height="32" fill="#2fa59a"/><rect x="120" y="35" width="50" height="10" fill="#ff8a3a"/></g><path d="M66 82H134M66 82l10-8M66 82l10 8M134 96H66M134 96l-10-8M134 96l-10 8" fill="none" stroke="#ffd23f" stroke-width="5" stroke-linecap="round"/>`,
    atlas: `<rect width="200" height="130" fill="#2d2440"/><path d="M20 20H98V116H20Z M102 20H180V116H102Z" fill="#efe6d2" stroke="${OUT}" stroke-width="4"/><path d="M30 40Q50 30 70 44T90 60Q70 80 46 76T30 40Z M112 50Q140 34 168 52Q160 90 130 96Q110 80 112 50Z" fill="#7aaa4a" stroke="${OUT}" stroke-width="2.5"/><path d="M20 116Q60 104 98 116Q140 104 180 116" fill="none" stroke="${OUT}" stroke-width="4"/>`,
    authority: `<rect width="200" height="130" fill="#2c7f98"/><g transform="translate(20 34) scale(1)" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"><path d="M4 52H156L140 84H18Z" fill="#26305a"/><path d="M50 52V28H120V52Z" fill="#f1ead8"/><rect x="76" y="14" width="18" height="14" rx="3" fill="#5aa0ff"/><path d="M30 62L40 58L50 62V72Q40 78 30 72Z" fill="#ffd23f" stroke-width="3"/></g><path d="M84 30l-10-12M106 30l10-12M95 26V12" stroke="#5aa0ff" stroke-width="4" stroke-linecap="round"/>`,
  };
  const card = id => C[id] ? svg(200, 130, C[id]) : '';

  window.PLAN_ART = { G, sky, world, van, ferry, authority, bin, chips, chip, statue, hat, atlas, turf, crab, gull, goat, gullyBird, grumblor, card, OUT };
})();
