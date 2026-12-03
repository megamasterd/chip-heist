/* The chip shop's art (brief 6): all our own, lifted and improved from mocks/shop.js. */
/* Gully's Chip Heist: the chip shop's pictures, as SVG built in code, in art.js's comic-book look (ink outlines, light
   from the upper left, cel shadows with halftone, a danger-orange rim on the right-hand edges).
   - The two new Rampage monsters: The Haar (a sea fog with teeth) and Colossal Gull (Gully's big cousin). Each faces
     right and stands on its ground line (SHOPART.MON gives each one's viewBox and ground y), the size of the kaiju.
   - The shop cards' pictures: hats, Gold's wear, the towns, the power moves, the monsters.
   - The Rampage skies, one per town: a far skyline on the street line (y 742), muted so the near town reads in front.
   The towns are generic and made up: no real landmark, no real city, no club's colours, no writing.
   Loaded after art.js (it uses ART.gully, ART.gold, ART.granite, ART.rng and ART.burstPath). */
(function () {
  const A = window.ART, OUT = A.OUT, rng = A.rng;
  let N = 0; const uid = p => 'sa' + p + (++N);
  const f1 = n => (+n).toFixed(1), f2 = n => (+n).toFixed(2);
  const HT = (id, r = 1.4, s = 6, c = OUT, rot = 25) => `<pattern id="${id}" width="${s}" height="${s}" patternUnits="userSpaceOnUse" patternTransform="rotate(${rot})"><circle cx="${s / 2}" cy="${s / 2}" r="${r}" fill="${c}"/></pattern>`;
  const svg = (vb, w, body) => { const p = vb.split(' ').map(Number); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${Math.round(w * p[3] / p[2])}" aria-hidden="true">${body}</svg>`; };
  const inner = s => s.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  const grad = (id, stops) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const sparkle = (x, y, r, c = '#fff') => `<path d="M${f1(x)} ${f1(y - r)}L${f1(x + r * .22)} ${f1(y - r * .22)}L${f1(x + r)} ${f1(y)}L${f1(x + r * .22)} ${f1(y + r * .22)}L${f1(x)} ${f1(y + r)}L${f1(x - r * .22)} ${f1(y + r * .22)}L${f1(x - r)} ${f1(y)}L${f1(x - r * .22)} ${f1(y - r * .22)}Z" fill="${c}" stroke="none"/>`;
  // a leg or a wisp of even width: ink first, colour over it (as art.js's limbs)
  const limb = (d, col, wide, ink = 12) => `<path d="${d}" fill="none" stroke="${OUT}" stroke-width="${wide + ink}"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${wide}"/>`;
  // a run of puffs through the points (clockwise), each bulging outward: a cloud's edge
  function puffs(P, k = .58) {
    let d = `M${P[0][0]} ${P[0][1]}`;
    for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], r = Math.hypot(b[0] - a[0], b[1] - a[1]) * k; d += `A${f1(r)} ${f1(r)} 0 0 1 ${f1(b[0])} ${f1(b[1])}`; }
    return d + 'Z';
  }
  // points along a cubic, and a filled stroke along points that tapers from w0 wide to w1
  function bez(p0, p1, p2, p3, n = 14) {
    const out = [];
    for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; out.push([0, 1].map(k => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k])); }
    return out;
  }
  function taper(pts, w0, w1 = 0) {
    const L = [], R = [], n = pts.length - 1;
    pts.forEach((p, i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, hw = (w0 + (w1 - w0) * i / n) / 2;
      L.push([p[0] - dy / l * hw, p[1] + dx / l * hw]); R.push([p[0] + dy / l * hw, p[1] - dx / l * hw]);
    });
    const pt = q => `${f1(q[0])} ${f1(q[1])}`;
    return `M${L.map(pt).join('L')}L${R.reverse().map(pt).join('L')}Z`;
  }
  const POSE = p => (p === 'a' ? 1 : p === 'b' ? 2 : 0);

  /* ---------- the new monsters ---------- */
  // Both drawn in the kaiju's frame (540 x 490, ground at 470), so the game can stand them on the street the same way.
  const MON = { haar: { vb: '0 0 540 490', ground: 470 }, gull: { vb: '0 0 540 490', ground: 470 } };

  // The Haar: a sea fog with teeth. A great rolling fog bank, glowing cyan eyes, a toothy grin, wisps trailing behind.
  // It floats a little above the street (its shadow on the ground line). pose 'a' and 'b': its underside and wisps
  // roll a step on, and it bobs, for walking.
  const FOG = { lite: '#f7fafd', base: '#dde5ef', shade: '#a6b4c8', deep: '#5d6a88', eye: '#7ffcf0', glow: '#3ff0e0' };
  function haar(w = 540, pose = 'stand', vb = MON.haar.vb) {
    const id = uid('hr'), ph = POSE(pose), bob = [0, -7, 3][ph], sh = [0, 16, -14][ph], wv = [0, 10, -9][ph];
    const TOP = [[78, 292], [68, 228], [98, 166], [150, 118], [214, 86], [286, 70], [358, 80], [418, 112], [458, 162], [474, 226], [466, 292]];
    const BOT = [[442, 348], [396 + sh, 386], [334 + sh, 400], [270 + sh, 404], [206 + sh, 396], [150 + sh * .5, 378], [102, 344]];
    const BODY = puffs([...TOP, ...BOT]);
    // wisps: tapered, curling off the back and the underside
    const curl = (a, b) => taper([...bez(...a), ...bez(...b).slice(1)], 34, 6);
    const W1 = curl([[120, 200], [80, 186], [52, 166], [54, 138]], [[54, 138], [56, 118], [80, 116], [82, 134]]);
    const W2 = curl([[96, 286], [60, 292 + wv], [30, 284 + wv], [20, 262 + wv]], [[20, 262 + wv], [12, 244 + wv], [30, 232 + wv], [40, 246 + wv]]);
    const W3 = taper(bez([170, 378], [120, 404 + wv], [64, 414 - wv], [2, 404 + wv * .6]), 34, 3);
    const dr = [[0, 8], [10, -6], [-8, 10]][ph];
    const D1 = taper(bez([300 + sh, 398], [298 + sh, 424 + dr[0]], [276 + sh, 440 + dr[0]], [246 + sh, 438 + dr[0]]), 26, 3);
    const D2 = taper(bez([392 + sh, 384], [392 + sh, 410 + dr[1]], [374 + sh, 426 + dr[1]], [348 + sh, 426 + dr[1]]), 24, 3);
    // the grin's teeth along the top lip (pointing down) and the bottom lip (pointing up)
    const teeth = (P, n, lenK, flip) => {
      const pts = bez(...P, n); let d = '';
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[i + 1], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), s = flip ? -1 : 1;
        d += `M${f1(a[0])} ${f1(a[1])}L${f1(m[0] - dy / l * l * lenK * s)} ${f1(m[1] + dx / l * l * lenK * s)}L${f1(b[0])} ${f1(b[1])}Z`;
      }
      return d;
    };
    const LIP = [[320, 254], [352, 274], [420, 272], [466, 242]], LOW = [[332, 284], [360, 306], [410, 308], [446, 274]];
    const MOUTH = 'M320 254C352 274 420 272 466 242C468 268 454 292 428 304C392 320 346 308 328 286C320 276 318 264 320 254Z';
    return svg(vb, w, `<defs>${HT(id + 'd', 1.7, 7)}<clipPath id="${id}b"><path d="${BODY}"/></clipPath><clipPath id="${id}m"><path d="${MOUTH}"/></clipPath>
 <radialGradient id="${id}g"><stop offset="0" stop-color="${FOG.glow}" stop-opacity=".9"/><stop offset="1" stop-color="${FOG.glow}" stop-opacity="0"/></radialGradient></defs>
<ellipse cx="270" cy="471" rx="220" ry="14" fill="${OUT}" opacity=".16"/><ellipse cx="270" cy="471" rx="160" ry="9" fill="${OUT}" opacity=".3"/>
<g stroke="${OUT}" stroke-linejoin="round" stroke-linecap="round" transform="translate(0 ${bob})">
 <path d="${W1}" fill="${FOG.shade}" stroke-width="6"/><path d="${W2}" fill="${FOG.base}" stroke-width="6"/><path d="${W3}" fill="${FOG.shade}" stroke-width="6"/>
 <path d="${D1}" fill="${FOG.shade}" stroke-width="5"/><path d="${D2}" fill="${FOG.shade}" stroke-width="5"/>
 <path d="${BODY}" fill="${FOG.base}" stroke-width="8"/>
 <g clip-path="url(#${id}b)" stroke="none">
  <path d="M500 110C486 230 440 330 300 386C220 414 140 396 70 342V470H540V100Z" fill="${FOG.shade}"/>
  <path d="M500 110C486 230 440 330 300 386C220 414 140 396 70 342V470H540V100Z" fill="url(#${id}d)" opacity=".35"/>
  <path d="M96 236C104 186 140 146 196 118M236 96C262 86 290 82 318 86" fill="none" stroke="${FOG.lite}" stroke-width="10"/>
  <circle cx="160" cy="190" r="16" fill="${FOG.lite}"/><circle cx="250" cy="128" r="12" fill="${FOG.lite}"/>
  <path d="M422 116C442 128 456 144 464 162M440 352C420 372 392 386 360 394" fill="none" stroke="#ff8a50" stroke-width="6"/>
 </g>
 <path d="M140 262C146 226 176 206 214 210M226 168C240 136 278 122 312 136M190 340C206 312 240 304 270 318M96 300C106 284 124 276 144 280" fill="none" stroke="#8592ab" stroke-width="4.5"/>
 <path d="${BODY}" fill="none" stroke-width="8"/>
 <path d="M326 190C332 166 378 156 402 174C408 198 390 220 360 220C338 220 324 208 326 190Z" fill="${FOG.deep}" stroke="none" opacity=".85"/><path d="M414 186C420 166 450 160 466 172C468 192 456 210 436 210C422 210 412 200 414 186Z" fill="${FOG.deep}" stroke="none" opacity=".85"/>
 <circle cx="364" cy="194" r="46" fill="url(#${id}g)" stroke="none"/><circle cx="440" cy="187" r="34" fill="url(#${id}g)" stroke="none"/>
 <path d="M330 176C350 158 384 156 400 170" fill="none" stroke="${FOG.deep}" stroke-width="12"/><path d="M330 176C350 158 384 156 400 170M418 164C430 154 448 154 458 162" fill="none" stroke-width="6"/>
 <path d="M340 198C346 182 372 176 390 184C388 200 372 210 354 208C346 206 342 202 340 198Z" fill="${FOG.eye}" stroke-width="5"/>
 <path d="M424 190C430 178 446 174 456 178C456 192 446 200 436 200C430 198 426 194 424 190Z" fill="${FOG.eye}" stroke-width="4.5"/>
 <path d="M352 192C360 186 372 184 380 187M432 186C438 182 446 181 450 182" fill="none" stroke="#fff" stroke-width="5"/>
 <path d="${MOUTH}" fill="#241632" stroke-width="6"/>
 <g clip-path="url(#${id}m)" stroke="none"><ellipse cx="392" cy="300" rx="44" ry="16" fill="${FOG.glow}" opacity=".35"/></g>
 <path d="${teeth(LIP, 9, .55, false)}" fill="#eef4fa" stroke-width="2.5"/>
 <path d="${teeth(LOW, 6, .5, true)}" fill="#eef4fa" stroke-width="2.5"/>
 <path d="${MOUTH}" fill="none" stroke-width="6"/>
 <path d="M312 250Q318 246 322 252M462 236Q470 236 470 246" fill="none" stroke-width="5"/>
</g>`);
  }

  // Colossal Gull: Gully's big cousin. A huge, scruffy herring gull: broad chest, streaky winter head, a feather out of
  // place, a cheeky raised brow, and a chip wrapper stuck to one foot. No shades, no chain, no bin: he is not Gully.
  // pose 'a': his near leg steps forward; 'b': his far leg does.
  const GULL = { white: '#eceef5', shade: '#a9aec8', grey: '#b9c0d6', greyD: '#868fab', tip: '#17131f', leg: '#e0909a', legD: '#b8656f', beak: '#f2c230', beakD: '#d39a17', streak: '#8d88a6' };
  function gullFoot(x, y, lift, col, dark, wrapper) {
    return `<g transform="translate(${x} ${y}) rotate(${lift ? -14 : 0}) scale(1.3)">
 <path d="M-12 -2L-22 -4" stroke-width="7"/><path d="M-12 -2L-22 -4" stroke="${col}" stroke-width="3"/>
 <path d="M-8 -9C6 -8 24 -5 42 -1C47 1 46 7 42 8C38 6 34 6 31 9C27 6 23 6 19 9C15 6 10 6 6 9L-11 8C-16 6 -14 -7 -8 -9Z" fill="${col}" stroke-width="4.5"/>
 <path d="M-6 -4L40 2M-6 -1L30 6M-6 2L18 7" fill="none" stroke="${dark}" stroke-width="2"/>
 ${wrapper ? `<g transform="translate(20 0) rotate(-5)"><path d="M-17 -8L-3 -13L11 -9L24 -12L28 1L21 10L4 11L-14 9L-20 0Z" fill="#f1ead8" stroke-width="4"/>
  <path d="M9 -9L24 -12L28 1L21 10L7 10Z" fill="#d6cbb2" stroke="none"/><circle cx="-6" cy="4" r="3" fill="#e6d3a0" stroke="none"/><circle cx="14" cy="-3" r="2.5" fill="#cdb98a" stroke="none"/>
  <path d="M-19 -1L27 -3" stroke="#e0392a" stroke-width="3.5"/><path d="M-8 -10L-5 9M5 -10L9 10M17 -10L15 3" fill="none" stroke="#b8ad96" stroke-width="2"/>
  <path d="M-17 -8L-3 -13L11 -9L24 -12L28 1L21 10L4 11L-14 9L-20 0Z" fill="none" stroke-width="4"/>
  <rect x="16" y="-23" width="6" height="15" rx="1.5" fill="#ffd23f" stroke-width="3" transform="rotate(28 19 -15)"/></g>` : ''}</g>`;
  }
  function gull(w = 540, pose = 'stand', vb = MON.gull.vb) {
    const id = uid('cg'), ph = POSE(pose);
    // [hip x, foot x, lift] for the far leg and the near one
    const F = [[[262, 250, 0], [318, 316, 0]], [[260, 222, 0], [318, 360, 18]], [[264, 304, 18], [314, 276, 0]]][ph];
    const leg = ([hx, fx, lift], col, dark, wrapper) => { const fy = 458 - lift, ax = (hx + fx) / 2 - 7, ay = (390 + fy) / 2;
      return limb(`M${hx} 384L${ax} ${ay}L${fx} ${fy - 6}`, col, 17, 11) + gullFoot(fx, fy, lift, col, dark, wrapper); };
    const BODY = 'M68 268C102 218 164 186 234 176C272 172 298 160 318 150L436 170C456 204 466 252 460 302C454 352 418 388 360 398C304 408 232 406 182 390C136 376 100 342 68 268Z';
    const WING = 'M334 206C296 186 226 188 172 210C130 228 98 254 64 278L22 296L52 298L32 314L72 308L58 324L108 314C168 318 250 316 302 300C344 286 362 240 334 206Z';
    const HEAD = 'M318 152C308 104 336 64 382 60C428 56 460 88 460 132C460 172 434 200 394 206C356 210 326 190 318 152Z';
    const TAIL = 'M114 302L28 328L44 314L24 308L46 298L34 286L102 276Z';
    return svg(vb, w, `<defs>${HT(id + 'd', 1.6, 6.5)}<clipPath id="${id}b"><path d="${BODY}"/></clipPath><clipPath id="${id}w"><path d="${WING}"/></clipPath><clipPath id="${id}h"><path d="${HEAD}"/></clipPath>
 <clipPath id="${id}e"><circle cx="414" cy="118" r="14"/></clipPath></defs>
<ellipse cx="270" cy="471" rx="190" ry="11" fill="${OUT}" opacity=".45"/>
<g stroke="${OUT}" stroke-linejoin="round" stroke-linecap="round">
 ${leg(F[0], GULL.legD, '#8f4a54', false)}
 <path d="${TAIL}" fill="${GULL.white}" stroke-width="6"/><path d="M100 284L44 304" stroke="${GULL.shade}" stroke-width="3"/>
 <path d="M232 180C222 160 206 150 190 150C202 144 222 148 240 172Z" fill="${GULL.white}" stroke-width="5"/>
 <path d="${BODY}" fill="${GULL.white}" stroke-width="8"/>
 <g clip-path="url(#${id}b)" stroke="none">
  <path d="M40 306C140 352 300 360 480 262V430H40Z" fill="${GULL.shade}"/><path d="M40 306C140 352 300 360 480 262V430H40Z" fill="url(#${id}d)" opacity=".35"/>
  <path d="M452 214C462 256 458 310 438 352" fill="none" stroke="#ff8a50" stroke-width="6"/><path d="M110 240C150 208 208 192 262 186" fill="none" stroke="#fff" stroke-width="7"/>
 </g>
 <path d="${BODY}" fill="none" stroke-width="8"/>
 <path d="M426 238q9 7 18 0M434 272q9 7 18 0M430 306q9 7 18 0M410 338q9 7 18 0M396 214q9 7 18 0" fill="none" stroke="${GULL.greyD}" stroke-width="3"/>
 <path d="M459 258l15 1l-13 9ZM460 300l15 4l-14 6Z" fill="${GULL.white}" stroke-width="4"/>
 ${leg(F[1], GULL.leg, GULL.legD, true)}
 <path d="M216 310C212 328 202 342 188 348C202 350 220 340 232 314Z" fill="${GULL.grey}" stroke-width="5"/><path d="M220 318C214 330 206 338 196 344" fill="none" stroke="${GULL.greyD}" stroke-width="2"/>
 <path d="${WING}" fill="${GULL.grey}" stroke-width="8"/>
 <g clip-path="url(#${id}w)" stroke="none">
  <path d="M120 290C200 298 290 292 370 246V340H120Z" fill="${GULL.greyD}"/><path d="M120 290C200 298 290 292 370 246V340H120Z" fill="url(#${id}d)" opacity=".4"/>
  <path d="M0 250L132 236L126 340L0 340Z" fill="${GULL.tip}"/>
  <circle cx="44" cy="298" r="5" fill="#fff"/><circle cx="74" cy="304" r="4.5" fill="#fff"/><circle cx="100" cy="300" r="4" fill="#fff"/>
  <path d="M176 222C226 204 286 200 328 212" fill="none" stroke="#e4e8f2" stroke-width="5"/><path d="M340 214C350 240 344 266 326 284" fill="none" stroke="#ff8a50" stroke-width="5"/>
 </g>
 <path d="${WING}" fill="none" stroke-width="8"/>
 <path d="M150 262Q192 248 240 258M146 284Q196 274 254 282M226 230Q262 220 302 230M132 250L132 306" fill="none" stroke="${GULL.greyD}" stroke-width="3.5"/>
 <path d="M156 304C206 308 262 304 304 292" fill="none" stroke="#fff" stroke-width="3.5"/>
 <path d="M354 72C342 60 328 56 316 60C324 48 342 48 358 62Z" fill="${GULL.white}" stroke-width="4.5"/>
 <path d="M368 66C354 44 360 18 388 8C380 24 384 38 400 44C390 48 382 56 382 66Z" fill="${GULL.white}" stroke-width="5"/><path d="M376 60C370 44 374 28 386 16" fill="none" stroke="${GULL.shade}" stroke-width="2.5"/>
 <path d="${HEAD}" fill="${GULL.white}" stroke-width="8"/>
 <g clip-path="url(#${id}h)" stroke="none">
  <path d="M300 168C350 200 420 200 474 150V230H300Z" fill="${GULL.shade}"/><path d="M300 168C350 200 420 200 474 150V230H300Z" fill="url(#${id}d)" opacity=".35"/>
  <path d="M452 98C464 124 462 160 446 186" fill="none" stroke="#ff8a50" stroke-width="6"/><path d="M332 116C338 92 354 76 378 68" fill="none" stroke="#fff" stroke-width="7"/>
  <path d="M336 104l9 -4M350 90l9 -3M330 136l9 -3M346 124l9 -4M338 164l9 -3M356 176l8 -3M366 86l8 -4M360 150l8 -3M378 182l8 -3M340 182l8 -2" stroke="${GULL.streak}" stroke-width="3.5"/>
 </g>
 <path d="${HEAD}" fill="none" stroke-width="8"/>
 <circle cx="414" cy="118" r="18" fill="none" stroke="#e0392a" stroke-width="5"/>
 <circle cx="414" cy="118" r="14" fill="#fff4b0" stroke-width="4.5"/><circle cx="421" cy="120" r="6" fill="${OUT}" stroke="none"/><circle cx="423" cy="118" r="2" fill="#fff" stroke="none"/>
 <g clip-path="url(#${id}e)" stroke="none"><path d="M396 98H436V115C424 111 408 112 396 118Z" fill="${GULL.white}"/></g>
 <path d="M398 117C408 111 422 110 431 115" fill="none" stroke-width="6"/>
 <path d="M394 98C404 90 424 88 438 94" fill="none" stroke-width="7"/>
 <path d="M450 112C478 104 508 108 526 120C538 128 538 142 528 148C524 140 516 136 504 136L452 140Z" fill="${GULL.beak}" stroke-width="6"/>
 <path d="M452 140L504 137C514 139 520 147 518 157C504 161 478 159 456 153Z" fill="${GULL.beakD}" stroke-width="5"/>
 <circle cx="510" cy="149" r="6.5" fill="#d8342a" stroke="none"/>
 <path d="M460 118L510 118" stroke="#fff0b0" stroke-width="3.5"/><path d="M476 124l10 1" stroke-width="3"/>
 <path d="M454 140C446 140 440 134 441 124" fill="none" stroke-width="5"/><path d="M438 146q-6 -2 -8 -8" fill="none" stroke="${GULL.streak}" stroke-width="3"/>
</g>`);
  }

  /* ---------- the shop cards: hats and Gold's wear, lifted from art.js's own drawings ---------- */
  // art.js marks each outfit piece <!--wear--> ... <!--/wear-->; a card shows the piece alone, centred.
  function lift(s, only) {
    const defs = (s.match(/<defs>[\s\S]*?<\/defs>/) || [''])[0], parts = [];
    s.replace(/<!--wear-->([\s\S]*?)<!--\/wear-->/g, (m, x) => { parts.push(x); return m; });
    return defs + (only == null ? parts.join('') : parts[only] || '');
  }
  // each piece's middle, scale (and turn) in a 90 x 80 card, worked out from its paths
  const HAT_FIT = { crown: [0, -26, .64], cap: [12, -10, .5], pirate: [0, -18, .51], bobble: [-1, -27, .64], hard: [10, -19, .51] };
  // the cape is shown hanging (turned a quarter), on a gold cord, without its collar
  const BIT_FIT = { crown: [0, -26, .64], cape: [192, 123, .3, -90], shades: [335, 82, 1.05], scarf: [287, 188, .56], bow: [0, 0, 1.3] };
  const card = (w, at, body, extra = '') => svg('0 0 90 80', w, `<g transform="translate(45 41) scale(${at[2]}) rotate(${at[3] || 0}) translate(${-at[0]} ${-at[1]})" stroke="${OUT}" stroke-linejoin="round" stroke-linecap="round">${body}</g>${extra}`);
  function hatIcon(id, w = 90) { return card(w, HAT_FIT[id] || HAT_FIT.crown, lift(A.gully(400, undefined, { hat: id }))); }
  function goldBitIcon(id, w = 90) {
    const at = BIT_FIT[id] || BIT_FIT.crown, cape = id === 'cape';
    return card(w, at, lift(A.gold(400, undefined, { wear: [id] }), cape ? 0 : null),
      cape ? `<path d="M36 7Q46 14 56 7" fill="none" stroke="${OUT}" stroke-width="4.5" stroke-linecap="round"/><path d="M36 7Q46 14 56 7" fill="none" stroke="#ffc93a" stroke-width="2"/><circle cx="46" cy="10.5" r="4.5" fill="#ffc93a" stroke="${OUT}" stroke-width="2"/><circle cx="46" cy="10.5" r="1.6" fill="#e0392a"/>` : '');
  }

  /* ---------- the towns, as little scenes for the cards (220 x 140) ---------- */
  function blocks(r, x0, x1, base, minH, maxH, minW, maxW, o) {
    let x = x0, s = '';
    while (x < x1) {
      const w = Math.round(minW + r() * (maxW - minW)), h = Math.round(minH + r() * (maxH - minH)), y = base - h;
      s += `<rect x="${x}" y="${y}" width="${w}" height="${h + 10}" fill="${o.fill}"${o.ink ? ` stroke="${OUT}" stroke-width="${o.ink}"` : ''}/>`;
      if (o.side) s += `<rect x="${x + w - Math.round(w * .28)}" y="${y + (o.ink ? o.ink / 2 : 0)}" width="${Math.round(w * .28) - (o.ink ? o.ink / 2 : 0)}" height="${h + 8}" fill="${o.side}"/>`;
      if (o.top) s += `<rect x="${x + (o.ink ? 1 : 0)}" y="${y + (o.ink ? 1 : 0)}" width="${w - (o.ink ? 2 : 0)}" height="${o.topH || 3}" fill="${o.top}"/>`;
      if (o.win) for (let wy = y + 7; wy < base - 6; wy += o.wy || 9) for (let wx = x + 4; wx < x + w - 6; wx += o.wx || 7) if (r() < o.lit) s += `<rect x="${wx}" y="${wy}" width="${o.ww || 3}" height="${o.wh || 4}" fill="${o.win}"${o.winOp ? ` opacity="${o.winOp}"` : ''}/>`;
      if (o.ink) s += `<rect x="${x}" y="${y}" width="${w}" height="${h + 10}" fill="none" stroke="${OUT}" stroke-width="${o.ink}"/>`;
      x += w + (o.gap || 0);
    }
    return s;
  }
  const thumb = (w, stops, body) => { const id = uid('t'); return svg('0 0 220 140', w, `<defs>${grad(id + 's', stops)}${HT(id + 'd', .9, 4)}</defs><rect width="220" height="140" fill="url(#${id}s)"/>${body(id)}`); };
  const TOWN = {
    // Monster Town: dusk, a low sun, block buildings (as the Rampage)
    monster: w => thumb(w, [[0, '#2a1440'], [.55, '#9e3150'], [.9, '#f07a45']], id => `<circle cx="168" cy="92" r="28" fill="#ffcf7a" opacity=".55"/>
 <g opacity=".75">${blocks(rng(7), -6, 226, 118, 40, 84, 16, 30, { fill: '#4a2350', win: '#ffb36b', lit: .2, winOp: .6, gap: 2 })}</g>
 ${blocks(rng(21), -4, 226, 120, 26, 62, 26, 40, { fill: '#7a8292', side: '#4f5666', top: '#ffb27a', win: '#ffe9a3', lit: .45, ink: 2.5, gap: 4, wx: 8, wy: 10 })}
 <rect y="118" width="220" height="22" fill="#173f50" stroke="${OUT}" stroke-width="2.5"/><path d="M0 130H220" stroke="#2a5a6e" stroke-width="2" stroke-dasharray="12 8"/>`),
    // The Harbour: boats, a lighthouse, a granite quay
    harbour: w => thumb(w, [[0, '#24427a'], [.6, '#6aa0c8'], [1, '#f2c48a']], id => `<circle cx="70" cy="76" r="18" fill="#fff0c0" opacity=".6"/>
 <path d="M188 40L60 70L60 84Z" fill="#fff3c4" opacity=".3"/>
 <rect y="90" width="220" height="50" fill="#1f5f7a"/><path d="M0 90H220" stroke="#8ad8f0" stroke-width="1.5" opacity=".6"/>
 <path d="M96 102h22M130 112h30M100 124h18M150 98h16M168 120h26" stroke="#8ad8f0" stroke-width="2" opacity=".7"/>
 <g stroke="${OUT}" stroke-width="2.5" stroke-linejoin="round">
  <path d="M4 66H32V92H4ZM34 58H62V92H34Z" fill="#9aa1ad"/><path d="M24 66H32V92H24ZM54 58H62V92H54Z" fill="#6b7280" stroke="none"/><path d="M4 66H32V92H4ZM34 58H62V92H34Z" fill="none"/>
  <path d="M2 66L18 54L34 66ZM32 58L48 46L64 58Z" fill="#4a5060"/>
  <path d="M10 72h5v6h-5ZM40 66h5v6h-5ZM48 78h5v6h-5Z" fill="#ffe9a3" stroke="none"/>
  <path d="M0 92H86V140H0Z" fill="#8a909a"/><path d="M60 92H86V140H60Z" fill="#666d7a" stroke="none"/>
  <path d="M0 104H86M0 118H86M20 92V104M44 92V104M68 92V104M10 104V118M34 104V118M58 104V118M22 118V140M48 118V140M74 118V140" stroke="#5a606c" stroke-width="1.5"/>
  <path d="M0 92H86V140H0Z" fill="none"/><path d="M2 93H84" stroke="#c9ced8" stroke-width="2"/>
  <path d="M74 86h8v6h-8Z" fill="#2f333c"/>
  <path d="M168 104Q174 92 194 92Q214 92 220 104V140H164Z" fill="#5a5f6e"/>
  <path d="M184 40H198L202 96H180Z" fill="#f1ead8"/><path d="M194 40H198L202 96H192Z" fill="#c9bfa8" stroke="none"/><path d="M183 54H199M182 72H200" stroke="#e0392a" stroke-width="7"/><path d="M184 40H198L202 96H180Z" fill="none"/>
  <path d="M182 30H200V40H182Z" fill="#ffd23f"/><path d="M180 30L191 20L202 30Z" fill="#c22a1a"/>
  <path d="M146 64V100" stroke-width="2"/><path d="M147 66L164 96H147Z" fill="#f1ead8"/>
  <path d="M104 100H162L156 114H112Z" fill="#c22a1a"/><path d="M104 100H162L159 106H106Z" fill="#e0392a" stroke="none"/><path d="M104 100H162L156 114H112Z" fill="none"/>
  <path d="M116 100V88H134V100Z" fill="#f1ead8"/><path d="M120 92h5v4h-5Z" fill="#4a9ac0" stroke="none"/><path d="M140 100V80" stroke-width="2"/>
 </g>
 <path d="M112 116h40" stroke="#c22a1a" stroke-width="2" opacity=".5"/>`),
    // The Prom: the beach, the funfair, the big wheel
    prom: w => thumb(w, [[0, '#3f7fd0'], [.6, '#9fd4f2'], [1, '#ffe7a8']], id => {
      let spokes = '', cars = '';
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, x = 64 + Math.cos(a) * 36, y = 52 + Math.sin(a) * 36; spokes += `M64 52L${f1(x)} ${f1(y)}`; cars += `<rect x="${f1(x - 4)}" y="${f1(y - 1)}" width="8" height="7" rx="2" fill="${['#e0392a', '#41a0e0', '#ffd23f', '#41e08a'][i % 4]}"/>`; }
      return `<circle cx="188" cy="26" r="14" fill="#fff6d0" opacity=".9"/>
 <rect y="84" width="220" height="16" fill="#2c8fb0"/><path d="M0 90Q14 87 28 90T56 90T84 90T112 90T140 90T168 90T196 90T224 90" fill="none" stroke="#e6f6fb" stroke-width="2"/>
 <rect y="100" width="220" height="40" fill="#e8c27a"/><path d="M0 100H220" stroke="${OUT}" stroke-width="2.5"/>
 <g fill="#c9a060">${[[20, 120], [60, 130], [104, 116], [150, 128], [196, 118], [80, 112]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6"/>`).join('')}</g>
 <g stroke="${OUT}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">
  <path d="M64 52L42 100M64 52L86 100" stroke-width="4"/>
  <circle cx="64" cy="52" r="36" fill="none" stroke-width="6"/><circle cx="64" cy="52" r="36" fill="none" stroke="#f1ead8" stroke-width="2.5"/>
  <path d="${spokes}" stroke-width="1.6"/>${cars}<circle cx="64" cy="52" r="5" fill="#ffd23f"/>
  <path d="M146 100V44H166V100Z" fill="#f1ead8"/><path d="M158 44H166V100H158Z" fill="#c9bfa8" stroke="none"/>
  <path d="M146 54L166 48M146 68L166 62M146 82L166 76M146 96L166 90" stroke="#e0392a" stroke-width="5"/><path d="M146 100V44H166V100Z" fill="none"/>
  <path d="M142 44L156 16L170 44Z" fill="#e0392a"/><path d="M156 16L170 44H160Z" fill="#a82418" stroke="none"/><path d="M142 44L156 16L170 44Z" fill="none"/>
  <path d="M156 16V8" stroke-width="2"/><path d="M156 8L166 11L156 14Z" fill="#ffd23f" stroke-width="1.5"/>
  <path d="M176 100V88L184 82L192 88V100ZM194 100V88L202 82L210 88V100Z" fill="#41a0e0"/><path d="M176 88L184 82L192 88ZM194 88L202 82L210 88Z" fill="#f1ead8"/>
  <path d="M100 26Q124 36 146 30" fill="none" stroke-width="1.5"/>
 </g>
 <g stroke="${OUT}" stroke-width="1.2">${[0, 1, 2, 3, 4].map(i => `<path d="M${104 + i * 9} ${28 + i * 1.6}l4 7l4 -6Z" fill="${['#e0392a', '#ffd23f', '#41a0e0', '#41e08a', '#ff8ab0'][i]}"/>`).join('')}</g>`;
    }),
    // Granite Street: grey granite towers and one very spiky spire
    granite: w => thumb(w, [[0, '#3a3f5a'], [.6, '#8a90aa'], [1, '#c9cbd8']], id => {
      const r = rng(41); let fleck = '';
      for (let i = 0; i < 70; i++) fleck += `<circle cx="${f1(r() * 220)}" cy="${f1(40 + r() * 90)}" r="${f1(.6 + r() * .7)}" fill="${r() < .5 ? '#3a3f4c' : '#eef0f5'}"/>`;
      return `<ellipse cx="60" cy="40" rx="70" ry="10" fill="#c9cbd8" opacity=".3"/><ellipse cx="170" cy="60" rx="60" ry="8" fill="#c9cbd8" opacity=".25"/>
 <g stroke="${OUT}" stroke-width="2.5" stroke-linejoin="round">
  <path d="M0 70H40V140H0ZM40 52H82V140H40ZM140 64H182V140H140ZM182 78H220V140H182Z" fill="#9aa1ad"/>
  <path d="M30 70H40V140H30ZM72 52H82V140H72ZM172 64H182V140H172ZM210 78H220V140H210Z" fill="#6b7280" stroke="none"/>
  <path d="M40 52L61 38L82 52ZM140 64L161 48L182 64Z" fill="#6b7280"/>
  <path d="M96 140V58H126V140Z" fill="#b8bfca"/><path d="M118 58H126V140H118Z" fill="#7d8492" stroke="none"/>
  <path d="M96 58L111 2L126 58Z" fill="#b8bfca"/><path d="M111 2L126 58H116Z" fill="#7d8492" stroke="none"/><path d="M96 58L111 2L126 58Z" fill="none"/>
  <path d="M92 64L96 34L100 64ZM122 64L126 34L130 64ZM102 40L104 22L106 40ZM116 40L118 22L120 40Z" fill="#b8bfca" stroke-width="2"/>
  <path d="M96 140V58H126V140Z" fill="none"/><path d="M0 70H40V140H0ZM40 52H82V140H40ZM140 64H182V140H140ZM182 78H220V140H182Z" fill="none"/>
 </g>
 <g opacity=".9">${fleck}</g>
 <g fill="#3a3f5a">${[[8, 82], [20, 82], [8, 104], [48, 66], [62, 66], [48, 90], [62, 112], [148, 78], [162, 100], [190, 92], [202, 114], [104, 76], [104, 100]].map(([x, y]) => `<path d="M${x} ${y + 12}V${y + 3}Q${x + 3} ${y - 1} ${x + 6} ${y + 3}V${y + 12}Z"/>`).join('')}</g>
 <g fill="#ffe9a3">${[[20, 104], [62, 90], [148, 100], [190, 114], [104, 124]].map(([x, y]) => `<path d="M${x} ${y + 12}V${y + 3}Q${x + 3} ${y - 1} ${x + 6} ${y + 3}V${y + 12}Z"/>`).join('')}</g>
 ${sparkle(30, 96, 4)}${sparkle(110, 50, 4)}${sparkle(170, 86, 3.5)}${sparkle(58, 124, 3)}
 <rect y="128" width="220" height="12" fill="#4a4f5f" stroke="${OUT}" stroke-width="2.5"/>`;
    }),
    // The Ground: a football stadium at night, floodlights on, big stands, nobody in
    ground: w => thumb(w, [[0, '#0b0a1e'], [.6, '#1e1a44'], [1, '#33285a']], id => {
      const r = rng(13); let st = '';
      for (let i = 0; i < 18; i++) st += `<circle cx="${f1(r() * 220)}" cy="${f1(r() * 40)}" r="${f1(.5 + r() * .8)}" fill="#e9e0ff" opacity="${f2(.3 + r() * .5)}"/>`;
      const pylon = (x, top) => `<path d="M${x} 96V${top + 8}" stroke-width="3"/><path d="M${x - 9} ${top}H${x + 9}V${top + 9}H${x - 9}Z" fill="#fff3c4" stroke-width="2"/><path d="M${x - 9} ${top + 4.5}H${x + 9}M${x - 3} ${top}V${top + 9}M${x + 3} ${top}V${top + 9}" stroke="#d9c98a" stroke-width="1"/>`;
      const beam = (x, top, tx) => `<path d="M${x - 9} ${top + 9}L${tx - 30} 128L${tx + 30} 128L${x + 9} ${top + 9}Z" fill="#fff3c4" opacity=".14"/>`;
      return `${st}${beam(14, 14, 80)}${beam(206, 14, 140)}${beam(64, 30, 110)}${beam(156, 30, 110)}
 <g stroke="${OUT}" stroke-width="2.5" stroke-linejoin="round">
  <path d="M8 96L22 50H198L212 96Z" fill="#5a5f78"/><path d="M160 50H198L212 96H170Z" fill="#41455c" stroke="none"/>
  <path d="M18 62H202M14 74H206M10 86H210" stroke="#7d84a0" stroke-width="2"/><path d="M8 96L22 50H198L212 96Z" fill="none"/>
  <path d="M16 44H204V50H16Z" fill="#2a2c3c"/><path d="M18 46H202" stroke="#9aa1c0" stroke-width="1.5"/>
  <path d="M0 140V96H220V140Z" fill="#3f9a4a"/>
  <path d="M30 96L20 140H44L52 96ZM74 96L68 140H92L96 96ZM118 96L116 140H140L140 96ZM162 96L164 140H188L184 96Z" fill="#4aa856" stroke="none"/>
  <path d="M0 96H220" stroke-width="2.5"/><path d="M110 96V140M84 118A26 9 0 1 0 136 118A26 9 0 1 0 84 118" fill="none" stroke="#f1ead8" stroke-width="1.8"/>
  ${pylon(14, 14)}${pylon(206, 14)}${pylon(64, 30)}${pylon(156, 30)}
 </g>`;
    }),
    // The Castle: a castle keep on a hill
    castle: w => thumb(w, [[0, '#3a2a6e'], [.55, '#b04a5e'], [1, '#ffb36b']], id => `<circle cx="38" cy="92" r="22" fill="#ffcf7a" opacity=".6"/>
 <path d="M0 110Q40 90 90 104Q150 84 220 100V140H0Z" fill="#6a3a5a" opacity=".6"/>
 <g stroke="${OUT}" stroke-width="2.5" stroke-linejoin="round">
  <path d="M0 140V118Q50 96 110 88Q170 94 220 122V140Z" fill="#4f7a34"/><path d="M110 88Q170 94 220 122V140H150Q170 112 110 88Z" fill="#3a5c26" stroke="none"/>
  <path d="M0 140V118Q50 96 110 88Q170 94 220 122V140Z" fill="none"/>
  <path d="M106 140Q118 120 104 108Q96 100 108 92" fill="none" stroke="#c9b07a" stroke-width="4"/>
  <path d="M84 92V46H136V92Z" fill="#b8a888"/><path d="M124 46H136V92H124Z" fill="#8a7a62" stroke="none"/>
  <path d="M84 46V38H92V46H100V38H108V46H116V38H124V46H132V38H136V46" fill="#b8a888"/>
  <path d="M84 92V46H136V92Z" fill="none"/>
  <path d="M70 92V32H90V92ZM130 92V32H150V92Z" fill="#c9b898"/><path d="M84 32H90V92H84ZM144 32H150V92H144Z" fill="#9a8a70" stroke="none"/>
  <path d="M70 32V24H76V32H84V24H90V32M130 32V24H136V32H144V24H150V32" fill="none"/><path d="M70 92V32H90V92ZM130 92V32H150V92Z" fill="none"/>
  <path d="M100 92V74Q110 64 120 74V92Z" fill="#2a1a12"/>
  <path d="M78 46v8M78 66v8M140 46v8M140 66v8M104 54v8M116 54v8" stroke="#2a1a12" stroke-width="3"/>
  <path d="M92 58H128M92 72H100M120 72H128" stroke="#8a7a62" stroke-width="1.5"/>
  <path d="M110 38V12" stroke-width="2"/><path d="M110 12C118 10 122 16 130 14L128 22C120 24 116 18 110 20Z" fill="#ff8a50" stroke-width="2"/>
 </g>
 <path d="M168 30l4 3l4 -3M184 40l3 2l3 -2" fill="none" stroke="${OUT}" stroke-width="1.8" stroke-linecap="round"/>`),
  };
  function town(id, w = 220) { return (TOWN[id] || TOWN.monster)(w); }

  /* ---------- the Rampage skies, one per town (1180 x 820; the street line at y 742) ---------- */
  const GROUND = 742;
  const sky = (stops, body) => { const id = uid('sk'); return svg('0 0 1180 820', 1180, `<defs>${grad(id, stops)}</defs><rect width="1180" height="820" fill="url(#${id})"/>${body(id)}`); };
  const SKY = {
    // Monster Town: as rampage.js has drawn it (dusk, a low sun, far towers with a few lit windows)
    monster: () => sky([[0, '#2a1440'], [.55, '#9e3150'], [.9, '#f07a45']], () => {
      const r = rng(7); let far = '';
      for (let x = -20; x < 1180 + 40;) { const w = 50 + r() * 70, h = 120 + r() * 230; far += `<rect x="${x.toFixed(0)}" y="${(GROUND - h).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" fill="#4a2350"/>`; for (let k = 0; k < 4; k++) if (r() < .5) far += `<rect x="${(x + 10 + r() * (w - 24)).toFixed(0)}" y="${(GROUND - h + 16 + r() * (h - 40)).toFixed(0)}" width="8" height="10" fill="#ffb36b" opacity=".5"/>`; x += w + 6; }
      return `<circle cx="930" cy="470" r="120" fill="#ffcf7a" opacity=".5"/><g opacity=".75">${far}</g>`;
    }),
    // The Harbour: dawn over the sea; cranes, a ship, masts and a far lighthouse
    harbour: () => sky([[0, '#1c335f'], [.55, '#4f86b4'], [.88, '#f2c08a']], () => {
      const c = '#2c4468', crane = (x, k) => `<g transform="translate(${x} ${GROUND}) scale(${k})"><path d="M-40 0V-250H-28V0ZM28 0V-250H40V0Z"/><path d="M-40 -120H40V-108H-40ZM-40 -240H40V-228H-40Z"/><path d="M-34 -120L34 -228M34 -120L-34 -228" stroke="${c}" stroke-width="7"/>
 <path d="M-150 -262H170V-246H-150Z"/><path d="M-10 -300H10V-246H-10Z"/><path d="M0 -298L-150 -262M0 -298L170 -262" stroke="${c}" stroke-width="4"/><path d="M90 -246V-196M70 -196H110V-184H70Z" stroke="${c}" stroke-width="3"/></g>`;
      let masts = ''; [150, 196, 232, 268].forEach((x, i) => { masts += `<path d="M${x} ${GROUND - 26}V${GROUND - 150 - i * 14}" stroke="${c}" stroke-width="5"/><path d="M${x - 30} ${GROUND - 26}H${x + 34}L${x + 26} ${GROUND}H${x - 24}Z"/>`; });
      return `<circle cx="300" cy="600" r="110" fill="#ffe3a8" opacity=".45"/>
 <rect y="612" width="1180" height="140" fill="#2d5d82" opacity=".9"/><path d="M0 612H1180" stroke="#9fd0e8" stroke-width="3" opacity=".45"/>
 <path d="M230 640h140M250 664h100M270 690h60M560 650h90M820 676h120" stroke="#ffe3a8" stroke-width="4" opacity=".35"/>
 <g fill="${c}" opacity=".82">
  <path d="M0 ${GROUND}V600Q30 580 70 590Q100 596 120 ${GROUND}Z"/><path d="M50 594V470H72V594Z"/><path d="M44 470H78V452H44Z"/><path d="M61 452V436"/>
  ${masts}
  <path d="M330 ${GROUND}V690H540V${GROUND}Z"/><path d="M350 690L392 664L434 690ZM440 690L482 664L524 690Z"/>
  <path d="M560 ${GROUND}L580 690H760L746 ${GROUND}Z"/><path d="M640 690V650H700V690ZM650 650V630H672V650Z"/>
  ${crane(820, 1)}${crane(1040, .85)}
 </g>
 <g fill="#fff3c4" opacity=".55"><circle cx="61" cy="462" r="6"/></g><path d="M61 462L-40 430L-40 494Z" fill="#fff3c4" opacity=".12"/>`;
    }),
    // The Prom: a sunny afternoon; the big wheel and the helter-skelter far off, the sea behind
    prom: () => sky([[0, '#2f6fc4'], [.55, '#86c3ec'], [.9, '#ffe3a3']], () => {
      const c = '#6f6a9e'; let spokes = '', cars = '';
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, x = 840 + Math.cos(a) * 170, y = 500 + Math.sin(a) * 170; spokes += `M840 500L${f1(x)} ${f1(y)}`; cars += `<rect x="${f1(x - 13)}" y="${f1(y - 2)}" width="26" height="22" rx="6"/>`; }
      return `<circle cx="1000" cy="190" r="70" fill="#fff6d0" opacity=".7"/>
 <rect y="652" width="1180" height="100" fill="#3a8fb0" opacity=".8"/><path d="M0 652H1180" stroke="#e6f6fb" stroke-width="3" opacity=".6"/>
 <g fill="${c}" stroke="${c}" opacity=".66">
  <path d="M840 500L760 ${GROUND}H784L840 520L896 ${GROUND}H920Z" stroke="none"/>
  <circle cx="840" cy="500" r="170" fill="none" stroke-width="14"/><circle cx="840" cy="500" r="150" fill="none" stroke-width="4"/>
  <path d="${spokes}" fill="none" stroke-width="5"/>${cars}<circle cx="840" cy="500" r="20"/>
  <path d="M300 ${GROUND}V500H360V${GROUND}Z" stroke="none"/><path d="M290 500L330 410L370 500Z" stroke="none"/><path d="M330 410V380" stroke-width="5"/><path d="M330 380L360 390L330 400Z" stroke="none"/>
  <path d="M282 520L378 548M280 580L380 608M278 640L382 668M276 700L384 728" fill="none" stroke-width="20"/><path d="M286 520L374 546M284 580L376 606M282 640L378 666M280 700L380 726" fill="none" stroke="#9a94c4" stroke-width="5"/>
  <path d="M0 ${GROUND}V700H240V${GROUND}ZM430 ${GROUND}V706H700V${GROUND}ZM980 ${GROUND}V704H1180V${GROUND}Z" stroke="none"/>
  <path d="M20 700L70 676L120 700ZM130 700L180 676L230 700ZM460 706L510 684L560 706ZM580 706L630 684L680 706ZM1000 704L1050 680L1100 704Z" stroke="none"/>
 </g>`;
    }),
    // Granite Street: an overcast silver sky; grey spires, one very spiky
    granite: () => sky([[0, '#2a2e44'], [.55, '#6a7190'], [.92, '#b8bccb']], () => {
      const c = '#4c5268', r = rng(17); let far = '', win = '';
      const spire = (x, w, h, sh) => `<path d="M${x} ${GROUND}V${GROUND - h}H${x + w}V${GROUND}Z"/><path d="M${x - 4} ${GROUND - h}L${x + w / 2} ${GROUND - h - sh}L${x + w + 4} ${GROUND - h}Z"/>`;
      for (let x = -10; x < 1190;) { const w = 60 + r() * 60, h = 130 + r() * 150; far += r() < .45 ? spire(x, w, h, 50 + r() * 70) : `<path d="M${f1(x)} ${GROUND}V${f1(GROUND - h)}H${f1(x + w)}V${GROUND}Z"/>`; for (let k = 0; k < 3; k++) if (r() < .5) win += `<rect x="${f1(x + 10 + r() * (w - 24))}" y="${f1(GROUND - h + 20 + r() * (h - 50))}" width="8" height="14" rx="4"/>`; x += w + 10; }
      // the very spiky one
      const sx = 640, sb = GROUND - 330;
      const spiky = `<path d="M${sx - 50} ${GROUND}V${sb}H${sx + 50}V${GROUND}Z"/><path d="M${sx - 34} ${sb}L${sx} ${sb - 250}L${sx + 34} ${sb}Z"/>
  ${[-50, -28, 28, 50].map(dx => `<path d="M${sx + dx - 8} ${sb + 4}L${sx + dx} ${sb - 70 + Math.abs(dx)}L${sx + dx + 8} ${sb + 4}Z"/>`).join('')}
  ${[-1, 1].map(s => [60, 120, 180].map(h => `<path d="M${sx + s * (30 - h / 9) - 4} ${sb - h + 10}L${sx + s * (30 - h / 9) + s * 14} ${sb - h - 18}L${sx + s * (30 - h / 9) + 4} ${sb - h + 14}Z"/>`).join('')).join('')}`;
      return `<circle cx="300" cy="260" r="80" fill="#e8e6f0" opacity=".3"/>
 <g fill="#c9cbd8" opacity=".22"><ellipse cx="260" cy="200" rx="300" ry="34"/><ellipse cx="860" cy="300" rx="340" ry="30"/><ellipse cx="560" cy="430" rx="420" ry="26"/></g>
 <g fill="${c}" opacity=".85">${far}${spiky}</g><g fill="#dfe3f2" opacity=".22">${win}</g>`;
    }),
    // The Ground: night; the stands' long dark bowl and four floodlight pylons, beams on
    ground: () => sky([[0, '#080716'], [.6, '#1a1740'], [1, '#362a5c']], id => {
      const r = rng(29); let st = '';
      for (let i = 0; i < 70; i++) st += `<circle cx="${Math.round(r() * 1180)}" cy="${Math.round(r() * 420)}" r="${f1(.6 + r() * 1.4)}" fill="#e9e0ff" opacity="${f2(.2 + r() * .55)}"/>`;
      const c = '#262248', P = [[150, 250], [420, 300], [760, 300], [1030, 250]];
      const pylon = ([x, t]) => `<path d="M${x - 14} ${GROUND - 160}L${x - 5} ${t + 40}H${x + 5}L${x + 14} ${GROUND - 160}Z" fill="${c}"/><path d="M${x - 12} ${t + 60}L${x + 8} ${t + 110}M${x + 12} ${t + 60}L${x - 8} ${t + 110}M${x - 13} ${t + 130}L${x + 10} ${t + 190}M${x + 13} ${t + 130}L${x - 10} ${t + 190}" stroke="${c}" stroke-width="4"/>
 <rect x="${x - 46}" y="${t}" width="92" height="44" rx="4" fill="${c}"/>${[0, 1, 2, 3].map(i => [0, 1].map(j => `<rect x="${x - 40 + i * 21}" y="${t + 6 + j * 19}" width="17" height="14" rx="3" fill="#fff3c4"/>`).join('')).join('')}`;
      const beam = ([x, t]) => `<path d="M${x - 40} ${t + 44}L${x < 590 ? x + 120 : x - 420} ${GROUND}H${x < 590 ? x + 420 : x - 120}L${x + 40} ${t + 44}Z" fill="url(#${id}b)"/>`;
      return `<defs><linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c4" stop-opacity=".22"/><stop offset="1" stop-color="#fff3c4" stop-opacity=".03"/></linearGradient>
 <radialGradient id="${id}g"><stop offset="0" stop-color="#fff3c4" stop-opacity=".5"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient></defs>
 ${st}${P.map(beam).join('')}${P.map(([x, t]) => `<circle cx="${x}" cy="${t + 22}" r="110" fill="url(#${id}g)"/>`).join('')}
 <g opacity=".95"><path d="M60 ${GROUND}V610L120 560H1060L1120 610V${GROUND}Z" fill="${c}"/><path d="M100 556H1080V544H100Z" fill="#1c1838"/>
  <path d="M110 600H1070M90 640H1090M76 680H1104M66 716H1114" stroke="#3a3466" stroke-width="4"/>
  ${P.map(pylon).join('')}</g>`;
    }),
    // The Castle: golden hour; a hill with a castle keep, battlements and a flag
    castle: () => sky([[0, '#3a2a6e'], [.5, '#b04a5e'], [.88, '#ffb36b']], () => {
      const c = '#4a2f5a', k = '#3c2650';
      const crenel = (x0, x1, y) => { let s = ''; for (let x = x0; x < x1; x += 22) s += `<rect x="${x}" y="${y - 16}" width="12" height="18"/>`; return s; };
      return `<circle cx="260" cy="560" r="100" fill="#ffd28a" opacity=".5"/>
 <path d="M0 ${GROUND}V650Q160 600 330 640Q420 660 520 ${GROUND}Z" fill="#5a3560" opacity=".5"/>
 <g opacity=".88"><path d="M380 ${GROUND}Q520 640 660 560Q800 500 900 520Q1040 548 1180 620V${GROUND}Z" fill="${c}"/>
  <g fill="${k}"><rect x="740" y="400" width="130" height="140"/>${crenel(740, 870, 400)}<rect x="700" y="360" width="56" height="180"/>${crenel(700, 756, 360)}<rect x="856" y="360" width="56" height="180"/>${crenel(856, 912, 360)}
   <rect x="640" y="460" width="300" height="90"/>${crenel(640, 940, 460)}<path d="M805 400V300" stroke="${k}" stroke-width="6"/><path d="M805 300C830 292 846 312 872 304L866 330C842 338 826 318 805 324Z" fill="#ff8a50" opacity=".85"/></g>
  <g fill="#ffb36b" opacity=".45"><rect x="720" y="400" width="10" height="20" rx="5"/><rect x="876" y="410" width="10" height="20" rx="5"/><rect x="796" y="440" width="12" height="22" rx="6"/></g></g>`;
    }),
  };
  function townSky(id) { return (SKY[id] || SKY.monster)(); }

  /* ---------- the power moves (160 x 110) ---------- */
  const MOVE = {
    // Belly flop: a big round belly comes down on the street, and everything near it goes flat
    belly: w => { const id = uid('mb'); return svg('0 0 160 110', w, `<defs>${HT(id + 'd', 1.1, 4.5)}<clipPath id="${id}c"><path d="M18 -10C18 50 44 86 80 86C116 86 142 50 142 -10Z"/></clipPath></defs>
 <path d="${A.burstPath(80, 88, 74, 40, 12, .25, 3)}" fill="#ffd23f" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/><path d="${A.burstPath(80, 88, 44, 24, 10, .2, 5)}" fill="#ff7a45"/>
 <g stroke="${OUT}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
  <path d="M6 70L18 64L22 88L8 90Z" fill="#9aa3b2" transform="rotate(-24 14 88)"/><path d="M154 70L142 64L138 88L152 90Z" fill="#c9734a" transform="rotate(24 146 88)"/>
  <rect x="10" y="40" width="7" height="6" fill="#9aa3b2" transform="rotate(30 13 43)"/><rect x="144" y="34" width="7" height="6" fill="#c9734a" transform="rotate(-20 147 37)"/><rect x="24" y="22" width="5" height="5" fill="#ffe9a3"/>
  <path d="M30 20C18 30 10 40 4 54M130 20C142 30 150 40 156 54" fill="none" stroke-width="16"/><path d="M30 20C18 30 10 40 4 54M130 20C142 30 150 40 156 54" fill="none" stroke="#3f7a35" stroke-width="9"/>
  <path d="M-2 52L4 62L10 52M150 52L156 62L162 52" fill="#d9c7a0" stroke-width="2"/>
  <path d="M18 -10C18 50 44 86 80 86C116 86 142 50 142 -10Z" fill="#3f7a35" stroke-width="4"/>
  <g clip-path="url(#${id}c)" stroke="none"><path d="M44 -10C40 40 54 76 80 82C106 76 120 40 116 -10Z" fill="#6fae5a"/><path d="M104 -10C130 20 134 60 112 90H160V-10Z" fill="#24481f" opacity=".75"/><path d="M104 -10C130 20 134 60 112 90H160V-10Z" fill="url(#${id}d)" opacity=".4"/>
   <path d="M24 0C24 40 40 70 62 82" fill="none" stroke="#ff8a50" stroke-width="3"/></g>
  <path d="M50 30H110M48 52H112M58 72H102" stroke-width="2.5"/>
  <path d="M18 -10C18 50 44 86 80 86C116 86 142 50 142 -10Z" fill="none" stroke-width="4"/>
  <path d="M0 92H160V110H0Z" fill="#173f50"/><path d="M40 92L48 100L42 108M112 92L106 102L116 108" fill="none" stroke-width="2.5"/>
  <path d="M8 18V4M152 18V4M30 10V-2M130 10V-2" stroke="#fff3c4" stroke-width="3"/>
 </g>`); },
    // Gull dive-bomb: Gully calls in the gulls, and down they come on the street
    dive: w => {
      const g = (x, y, r, k) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})" stroke="${OUT}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">
 <path d="M-34 -4H-62M-30 6H-54M-36 -14H-56" stroke="#fff3c4" stroke-width="3" opacity=".8"/>
 <path d="M-4 -2L-30 -20L-38 -16L-26 -2Z" fill="#4a5066"/><path d="M-30 -20L-38 -16L-34 -12Z" fill="#15121d" stroke="none"/>
 <path d="M-20 0C-14 -8 4 -10 14 -4C20 0 20 6 14 8C4 12 -14 8 -20 0Z" fill="#e9ebf2"/><path d="M-6 6C4 8 12 6 16 2C14 8 6 12 -6 10Z" fill="#a3a8c4" stroke="none"/>
 <path d="M14 -4L28 0L14 6Z" fill="#f2c230"/><circle cx="8" cy="-2" r="1.6" fill="${OUT}" stroke="none"/>
 <path d="M-6 0L-24 14L-30 10L-16 0Z" fill="#4a5066"/></g>`;
      return svg('0 0 160 110', w, `<path d="${A.burstPath(108, 92, 22, 12, 8, .3, 2)}" fill="#ffd23f" stroke="${OUT}" stroke-width="2.5" stroke-linejoin="round"/>
 <g stroke="${OUT}" stroke-width="2.5" stroke-linejoin="round"><path d="M116 92V58H144V92Z" fill="#9aa3b2"/><path d="M136 58H144V92H136Z" fill="#5f6878" stroke="none"/><path d="M116 92V58H144V92Z" fill="none"/><path d="M120 64h5v6h-5ZM130 64h5v6h-5ZM120 76h5v6h-5Z" fill="#ffe9a3" stroke="none"/>
  <path d="M0 92H160V110H0Z" fill="#173f50"/><path d="M8 100H40M60 100H92" stroke="#2a5a6e" stroke-width="2.5"/></g>
 <g fill="#e9ebf2" stroke="${OUT}" stroke-width="2"><circle cx="40" cy="90" r="5"/><circle cx="48" cy="86" r="4"/><circle cx="100" cy="88" r="4"/></g>
 ${g(30, 56, 52, 1)}${g(84, 30, 58, 1.15)}${g(130, 20, 64, .9)}`);
    },
    // Chip storm: it rains chips. Hard.
    storm: w => {
      const id = uid('ms'), r = rng(5); let chips = '';
      [[24, 52], [46, 70], [70, 50], [92, 74], [114, 54], [136, 70], [36, 86], [82, 90], [124, 88], [58, 36], [104, 34]].forEach(([x, y]) => { const a = -24 + r() * 14; chips += `<g transform="translate(${x} ${y}) rotate(${f1(a)})"><path d="M0 -18V-30" stroke="#fff3c4" stroke-width="2" opacity=".7"/><rect x="-3.5" y="-9" width="7" height="18" rx="2" fill="#ffd23f"/><path d="M-1 -7V7" stroke="#e0a800" stroke-width="2"/></g>`; });
      const C = 'M22 34C10 34 6 20 16 14C14 2 30 -4 40 4C46 -8 66 -10 74 2C84 -8 104 -6 108 6C122 0 140 8 136 20C150 22 152 36 140 38Z';
      return svg('0 0 160 110', w, `<defs>${HT(id + 'd', 1.1, 4.5)}<clipPath id="${id}c"><path d="${C}"/></clipPath></defs>
 <g stroke="${OUT}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">
  <path d="M0 98H160V110H0Z" fill="#173f50"/>
  <g transform="translate(20 96) rotate(-80)"><rect x="-3.5" y="-9" width="7" height="18" rx="2" fill="#ffd23f"/></g><g transform="translate(140 96) rotate(70)"><rect x="-3.5" y="-9" width="7" height="18" rx="2" fill="#ffc21a"/></g>
  ${chips}
  <path d="${C}" fill="#5a4f74" stroke-width="3.5"/>
  <g clip-path="url(#${id}c)" stroke="none"><path d="M0 26C40 32 100 32 160 22V50H0Z" fill="#3a3050"/><path d="M0 26C40 32 100 32 160 22V50H0Z" fill="url(#${id}d)" opacity=".4"/><path d="M24 12C30 4 40 2 48 6M78 4C86 -2 96 0 102 6" fill="none" stroke="#8a7fb0" stroke-width="3.5"/></g>
  <path d="${C}" fill="none" stroke-width="3.5"/>
  <g transform="translate(118 10) rotate(16)"><path d="M-9 -2H9L7 12H-7Z" fill="#e0392a"/><path d="M-6 3H6" stroke="#f1d9c8" stroke-width="2.5"/><path d="M-4 -2V-8M0 -2V-10M4 -2V-7" stroke-width="2.5"/></g>
 </g>`);
    },
    // Goat charge: Gold runs the length of the street (rocket lit), speed lines behind him
    charge: w => {
      const g = A.gold(112, '20 -20 400 372', { lit: true, shadow: false }).replace('<svg ', '<svg x="44" y="0" ');
      return svg('0 0 160 110', w, `<path d="M0 98H160V110H0Z" fill="#173f50" stroke="${OUT}" stroke-width="2.5"/>
 <g stroke-linecap="round"><path d="M4 40H40M0 56H34M8 72H42M14 88H44" stroke="${OUT}" stroke-width="7"/><path d="M4 40H40M0 56H34M8 72H42M14 88H44" stroke="#fff3c4" stroke-width="3.5"/></g>
 <g fill="#b3a9c6" stroke="${OUT}" stroke-width="2"><circle cx="56" cy="96" r="6"/><circle cx="46" cy="92" r="4.5"/><circle cx="66" cy="99" r="4"/></g>
 <g transform="rotate(-6 100 60)">${g}</g>
 <path d="M150 34l8 -6M152 50h8M150 66l8 6" stroke="#ffd23f" stroke-width="3.5" stroke-linecap="round"/>`);
    },
  };
  function move(id, w = 160) { return (MOVE[id] || MOVE.belly)(w); }

  /* ---------- the monsters' card pictures (square) ---------- */
  const MON_ICON = {
    gold: w => A.gold(w, '8 -36 410 410', { lit: true }),
    granite: w => A.granite(w, '-16 92 392 392'),
    haar: w => haar(w, 'stand', '0 40 510 510'),
    gull: w => gull(w, 'stand', '0 0 540 540'),
  };
  function monIcon(id, w = 150) { return (MON_ICON[id] || MON_ICON.gold)(w); }

  window.SHOPART = { MON, haar, gull, hatIcon, goldBitIcon, town, townSky, move, monIcon };
})();
