/* Gully's Chip Heist: the comic-book art, as SVG built in code.
   Lifted from the mocks (mocks/screens.js, art pass 2 Dec 2026) so the game looks like what Rory approved.
   Every character is original: Gully, and the kaiju drawn for Grumblor, Skronkadoodle and Mega Mawfish (one body, three colourings).
   Heavy ink outlines, cel shadows and halftone dots live in the art only, never behind words. */
(function () {
  const W = 1180, H = 820, OUT = '#0b0710';
  let N = 0; const uid = p => p + (++N);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const word = (parts, cls = '') => `<span class="word ${cls}">${parts.map(p => `<span class="c">${esc(p)}</span>`).join('')}</span>`;
  function rng(seed) { let s = seed; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
  // halftone dot pattern
  const HT = (id, r = 1.4, s = 6, c = OUT, rot = 25) => `<pattern id="${id}" width="${s}" height="${s}" patternUnits="userSpaceOnUse" patternTransform="rotate(${rot})"><circle cx="${s / 2}" cy="${s / 2}" r="${r}" fill="${c}"/></pattern>`;
  // comic starburst path
  function burstPath(cx, cy, ro, ri, n, jitter = 0, seed = 1) {
    const r = rng(seed); let d = '';
    for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2 - Math.PI / 2, rr = (i % 2 ? ri : ro) * (1 + (r() - .5) * jitter); d += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)}`; }
    return d + 'Z';
  }
  function rays(cx, cy, len, n, fill, op, seed = 3) {
    const r = rng(seed); let s = '';
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, w = .05 + r() * .06, L = len * (.7 + r() * .3); s += `<path d="M${cx} ${cy}L${(cx + Math.cos(a - w) * L).toFixed(0)} ${(cy + Math.sin(a - w) * L).toFixed(0)}L${(cx + Math.cos(a + w) * L).toFixed(0)} ${(cy + Math.sin(a + w) * L).toFixed(0)}Z" fill="${fill}" opacity="${op}"/>`; }
    return s;
  }

  /* ---------- icons ---------- */
  const I = {
    chip: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" aria-hidden="true"><g stroke="${OUT}" stroke-width="2.5" stroke-linejoin="round"><rect x="10" y="4" width="6" height="22" rx="1.5" fill="#ffd23f" transform="rotate(-12 13 15)"/><rect x="17" y="2" width="6" height="24" rx="1.5" fill="#ffc21a"/><rect x="24" y="4" width="6" height="22" rx="1.5" fill="#ffd23f" transform="rotate(12 27 15)"/><path d="M6 17H34L30 37H10Z" fill="#e0392a" stroke-width="3"/><path d="M20 17H34L30 37H20Z" fill="#a82418" stroke="none"/><path d="M6 17H34L30 37H10Z" fill="none" stroke-width="3"/><path d="M11 24H29" stroke="#f1d9c8" stroke-width="3"/></g></svg>`,
    stick: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" aria-hidden="true"><rect x="15" y="3" width="10" height="34" rx="2" fill="#ffd23f" stroke="${OUT}" stroke-width="3"/><rect x="20" y="5" width="3" height="30" fill="#e0a800"/></svg>`,
    speaker: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" aria-hidden="true"><path d="M5 15h7l9-8v26l-9-8H5z" fill="currentColor" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/><path d="M26 13q5 7 0 14M31 8q9 12 0 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg>`,
    slow: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" aria-hidden="true"><path d="M5 15h7l9-8v26l-9-8H5z" fill="currentColor" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/><path d="M26 15q4 5 0 10" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg>`,
    flame: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2c3 8 13 12 13 23a13 13 0 0 1-26 0c0-6 4-10 6-14 1 4 3 6 5 6-1-6 0-11 2-15z" fill="#ff5a2e" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/><path d="M20 18c2 4 7 7 7 12a7 7 0 0 1-14 0c0-3 3-6 4-9 1 1 2 1 3-3z" fill="#ffd23f"/></svg>`,
    lock: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" aria-hidden="true"><path d="M13 18v-5a7 7 0 0 1 14 0v5" fill="none" stroke="currentColor" stroke-width="4"/><rect x="8" y="17" width="24" height="18" rx="2" fill="currentColor" stroke="${OUT}" stroke-width="3"/></svg>`,
    back: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" aria-hidden="true"><path d="M24 8L11 20l13 12" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    tick: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3L35 11V29L20 37L5 29V11Z" fill="#41e08a" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/><path d="M12 20l6 6 11-12" fill="none" stroke="${OUT}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    again: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3L35 11V29L20 37L5 29V11Z" fill="#ff7a45" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/><path d="M27 15a8 8 0 1 0 1 9" fill="none" stroke="${OUT}" stroke-width="4" stroke-linecap="round"/><path d="M28 9v7h-7" fill="none" stroke="${OUT}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    mic: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" aria-hidden="true"><rect x="14" y="4" width="12" height="20" rx="6" fill="currentColor" stroke="${OUT}" stroke-width="3"/><path d="M9 19a11 11 0 0 0 22 0M20 30v6M13 36h14" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg>`,
    snd: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" aria-hidden="true"><path d="M6 15h7l9-8v26l-9-8H6z" fill="#b3a9c6"/><path d="M27 13q5 7 0 14" fill="none" stroke="#b3a9c6" stroke-width="4" stroke-linecap="round"/></svg>`,
    bldg: (on) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 40" aria-hidden="true"><rect x="4" y="${on ? 4 : 26}" width="22" height="${on ? 33 : 11}" fill="${on ? '#9aa3b2' : '#4a4058'}" stroke="${OUT}" stroke-width="3"/>${on ? '<rect x="19" y="6" width="5" height="29" fill="#5f6878"/><rect x="8" y="11" width="5" height="6" fill="#ffe9a3"/><rect x="8" y="22" width="5" height="6" fill="#ffe9a3"/>' : ''}</svg>`,
  };

  /* ---------- Gully's shades and chain (Rory's ruling, 2 Dec 2026) ----------
     Shades C: Scurries' plain Sunglasses, from ../Scurries/scurries-live.html at 87e67b6 (gullSVG FACE 1),
     drawn 3.6 times bigger and inked in this game's black. Lifted from Scurries; Scurries itself is never edited.
     Chain E: the flat gold link chain from mocks/gully-shades.html round 3 (main, ff2c554): one strand from under the
     back of his head, down across his neck, to a chip medallion on his chest that faces straight out.
     Lifted from that mock as-is, except its gold palette is called GOLD here (G is the game's own object elsewhere). */
  const GOLD = { hi: '#fff3b8', base: '#ffc93a', mid: '#f2a81d', shade: '#c9850e', deep: '#7a4a00' };
  const f1 = n => (+n).toFixed(1), f2 = n => (+n).toFixed(2);
  const sparkle = (x, y, r) => `<path d="M${f1(x)} ${f1(y - r)}L${f1(x + r * .22)} ${f1(y - r * .22)}L${f1(x + r)} ${f1(y)}L${f1(x + r * .22)} ${f1(y + r * .22)}L${f1(x)} ${f1(y + r)}L${f1(x - r * .22)} ${f1(y + r * .22)}L${f1(x - r)} ${f1(y)}L${f1(x - r * .22)} ${f1(y - r * .22)}Z" fill="#fff" stroke="none"/>`;
  // the curve the chain hangs on
  const qp = (P, t) => { const u = 1 - t; return [u * u * P[0][0] + 2 * u * t * P[1][0] + t * t * P[2][0], u * u * P[0][1] + 2 * u * t * P[1][1] + t * t * P[2][1]]; };
  const qa = (P, t) => Math.atan2(2 * (1 - t) * (P[1][1] - P[0][1]) + 2 * t * (P[2][1] - P[1][1]), 2 * (1 - t) * (P[1][0] - P[0][0]) + 2 * t * (P[2][0] - P[1][0])) * 180 / Math.PI;
  const qd = P => `M${P[0][0]} ${P[0][1]}Q${P[1][0]} ${P[1][1]} ${P[2][0]} ${P[2][1]}`;
  // Rory, 2 Dec: the chain's end (where the medallion hangs) sits at the front edge of his chest, its outer edge lined up
  // with the outer edge of his chest outline (measured on the rendered drawing)
  const STRAND = [[212, 104], [234, 157], [280.3, 150]];
  const shadow2D = (id, w) => `<g clip-path="url(#${id}b)"><path d="${qd(STRAND)}" fill="none" stroke="#6b7290" stroke-width="${w}" opacity=".5" transform="translate(3 6)"/></g>`;
  const plain = () => ({ s: 1, sq: 1, dim: false });
  function links(P, n, depth) { // round links and edge-on links, one after the other
    let rings = '', bars = '';
    for (let i = 0; i <= n; i++) {
      const t = i / n, [x, y] = qp(P, t), d = depth(t);
      const at = `transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(qa(P, t))}) scale(${f2(d.s)} ${f2(d.s * d.sq)})"`;
      const ring = d.dim ? GOLD.shade : GOLD.base, hi = d.dim ? GOLD.base : GOLD.hi, bar = d.dim ? GOLD.shade : GOLD.mid;
      if (i % 2 === 0) rings += `<g ${at}><ellipse rx="9.5" ry="6.5" fill="none" stroke="${OUT}" stroke-width="8"/><ellipse rx="9.5" ry="6.5" fill="none" stroke="${ring}" stroke-width="3.6"/><path d="M-6 -4.6Q0 -7.2 6 -4.6" fill="none" stroke="${hi}" stroke-width="1.8"/></g>`;
      else bars += `<g ${at}><rect x="-9" y="-3.2" width="18" height="6.4" rx="3.2" fill="${bar}" stroke="${OUT}" stroke-width="3.2"/><path d="M-5.5 -1.1H5" stroke="${hi}" stroke-width="1.6"/></g>`;
    }
    return rings + bars;
  }
  const bail = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="4.5" ry="6.5" fill="none" stroke="${OUT}" stroke-width="7"/><ellipse cx="${x}" cy="${y}" rx="4.5" ry="6.5" fill="none" stroke="${GOLD.base}" stroke-width="3"/>`;
  const cartonMark = (cx, cy, k, kx = 1) => `<g transform="translate(${cx} ${cy}) scale(${f2(k * kx)} ${f2(k)})" stroke="${GOLD.deep}" stroke-width="2" stroke-linejoin="round"><rect x="-8.5" y="-12" width="4.6" height="12" rx="1" fill="${GOLD.hi}" transform="rotate(-12 -6 -6)"/><rect x="-2.3" y="-14" width="4.6" height="14" rx="1" fill="${GOLD.hi}"/><rect x="3.9" y="-12" width="4.6" height="12" rx="1" fill="${GOLD.hi}" transform="rotate(12 6 -6)"/><path d="M-11 -2H11L8 12H-8Z" fill="${GOLD.shade}"/><path d="M-8 4H8" stroke="${GOLD.hi}" stroke-width="2"/></g>`;
  // the chip medallion (called face-on: turn = false)
  function coin(id, cx, cy, r, turn) {
    const k = r / 24, w = Math.max(4, 5 * k), rx = turn ? r * .8 : r, edge = turn ? 5.5 * k : 0;
    return `<clipPath id="${id}c"><ellipse cx="${cx}" cy="${cy}" rx="${f1(rx)}" ry="${r}"/></clipPath>
 ${edge ? `<ellipse cx="${f1(cx - edge)}" cy="${cy}" rx="${f1(rx)}" ry="${r}" fill="${GOLD.deep}" stroke="${OUT}" stroke-width="${f1(w)}"/><path d="M${f1(cx - edge - rx * .55)} ${f1(cy - r * .84)}V${f1(cy + r * .84)}" stroke="${GOLD.shade}" stroke-width="${f1(2 * k)}" stroke-dasharray="2 3" fill="none"/>` : ''}
 <ellipse cx="${cx}" cy="${cy}" rx="${f1(rx)}" ry="${r}" fill="${GOLD.shade}" stroke="${OUT}" stroke-width="${f1(w)}"/>
 <g clip-path="url(#${id}c)" stroke="none"><ellipse cx="${f1(cx - rx * .16)}" cy="${f1(cy - r * .16)}" rx="${f1(rx * .94)}" ry="${f1(r * .94)}" fill="${GOLD.base}"/>
  <path d="M${f1(cx - rx * .74)} ${f1(cy - r * .08)}A${f1(rx * .76)} ${f1(r * .76)} 0 0 1 ${f1(cx - rx * .08)} ${f1(cy - r * .74)}" fill="none" stroke="${GOLD.hi}" stroke-width="${f1(3.5 * k)}" stroke-linecap="round"/></g>
 <ellipse cx="${cx}" cy="${cy}" rx="${f1(rx * .7)}" ry="${f1(r * .7)}" fill="none" stroke="${GOLD.shade}" stroke-width="${f1(2.6 * k)}"/>
 ${cartonMark(cx, cy + 2 * k, 1.05 * k, rx / r)}
 <ellipse cx="${cx}" cy="${cy}" rx="${f1(rx)}" ry="${r}" fill="none" stroke="${OUT}" stroke-width="${f1(w)}"/>
 ${sparkle(cx - rx * .5, cy - r * .56, r * .4)}${sparkle(cx + rx * .64, cy + r * .2, r * .2)}`;
  }
  // shades C: Scurries' Sunglasses (FACE 1), scaled 3.6 times and inked in this game's black
  const shadesC = id => {
    const L = 'M26.5 26H38.5Q38.5 33.5 32.5 33.5Q26.5 33.5 26.5 26Z';
    return `<g transform="translate(284 57) scale(3.6) translate(-32.5 -29.6)">
 <path d="M25 27.5L13.5 28.5" fill="none" stroke-width="2.4"/><path d="M24.5 26.2H40" fill="none" stroke-width="2.6"/>
 <clipPath id="${id}s"><path d="${L}"/></clipPath>
 <path d="${L}" fill="#17112a" stroke-width="1.6"/>
 <g clip-path="url(#${id}s)" stroke="none"><path d="M26 30.6Q32.5 32 39 30.6V34H26Z" fill="#4b2f7a"/><path d="M33.6 25.5L35.6 25.5L31.6 34L29.6 34Z" fill="#fff" opacity=".35"/></g>
 <path d="M29 28.3H31.6" stroke="#fff" stroke-width="1.3" opacity=".75"/>
 <path d="${L}" fill="none" stroke-width="1.6"/></g>`;
  };
  // chain E as on card E: shadow, links, the bail, and the medallion facing straight out
  const chainE = id => shadow2D(id, 9) + links(STRAND, 10, plain) + bail(280.3, 155) + coin(id, 280.3, 181, 23, false);

  /* ---------- Gully ---------- */
  function gully(w = 420, vb = '0 0 400 440') {
    const p = vb.split(' ').map(Number), h = Math.round(w * p[3] / p[2]), id = uid('g');
    const BODY = 'M112 216C116 172 138 134 176 114C196 102 212 92 232 94C264 98 292 132 294 170C296 202 282 226 258 236L152 236C134 232 118 226 112 216Z';
    const HEAD = 'M190 98C184 72 188 48 206 34L270 24C286 28 298 42 304 58L306 74C302 90 292 100 280 106C254 116 216 114 190 98Z';
    const WING = 'M170 120C204 124 236 150 242 188C246 210 232 224 208 226L122 228L54 238L72 224L46 220L78 210L62 200L104 196C112 164 134 132 170 120Z';
    const BIN = 'M84 282H316L302 420H98Z';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}" aria-hidden="true"><defs>${HT(id + 'd')}
<clipPath id="${id}b"><path d="${BODY}"/></clipPath><clipPath id="${id}h"><path d="${HEAD}"/></clipPath><clipPath id="${id}w"><path d="${WING}"/></clipPath><clipPath id="${id}k"><path d="${BIN}"/></clipPath></defs>
<ellipse cx="200" cy="432" rx="176" ry="9" fill="${OUT}" opacity=".55"/>
<g stroke="${OUT}" stroke-linejoin="round" stroke-linecap="round">
 <path d="${BIN}" fill="#2b4a40" stroke-width="7"/>
 <g clip-path="url(#${id}k)" stroke="none">
  <path d="M236 282H320L306 424H228Z" fill="#172a23"/>
  <path d="M236 282H320L306 424H228Z" fill="url(#${id}d)" opacity=".55"/>
  <path d="M92 286H104L112 420H100Z" fill="#41705f"/>
  <path d="M120 362c18-6 30 4 46-2s22 10 40 2v70H120Z" fill="#20382f"/>
 </g>
 <path d="${BIN}" fill="none" stroke-width="7"/>
 <path d="M132 298L136 404M168 298L169 404M204 298L203 404M240 298L237 404M276 298L271 404" stroke="#122019" stroke-width="6"/>
 <path d="M150 330q16-10 32 4M256 352l10 14" fill="none" stroke="#122019" stroke-width="3"/>
 <path d="M60 256H340L334 284H66Z" fill="#3a6253" stroke-width="7"/>
 <path d="M70 262H330" stroke="#5f907d" stroke-width="3"/><path d="M240 278H330" stroke="#22382f" stroke-width="4"/>
 <rect x="40" y="258" width="24" height="14" rx="2" fill="#3a6253" stroke-width="5"/>
 <circle cx="112" cy="424" r="13" fill="#1a1424" stroke-width="5"/><circle cx="288" cy="424" r="13" fill="#1a1424" stroke-width="5"/>
 <g transform="translate(334 366) rotate(20)"><path d="M0 0H42L38 56H4Z" fill="#d8362a" stroke-width="4"/><path d="M22 2H40L36 54H24Z" fill="#a22216" stroke="none"/><path d="M6 18H36" stroke="#f1d9c8" stroke-width="5"/></g>
 <g stroke-width="3"><rect x="318" y="418" width="7" height="22" rx="1.5" fill="#ffd23f" transform="rotate(70 321 429)"/><rect x="298" y="424" width="7" height="20" rx="1.5" fill="#ffc21a" transform="rotate(100 301 434)"/></g>
 <path d="M122 220L74 246L98 248L134 230Z" fill="#e6e8ef" stroke-width="5"/>
 <path d="M206 232L203 256H212L215 232Z" fill="#d98a92" stroke-width="4"/>
 <path d="M240 232L238 256H247L249 232Z" fill="#b8656f" stroke-width="4"/>
 <path d="M186 262Q206 248 224 262L214 266L206 260L198 266Z" fill="#d98a92" stroke-width="4"/>
 <path d="M222 262Q242 248 260 262L250 266L242 260L234 266Z" fill="#b8656f" stroke-width="4"/>
 <path d="${BODY}" fill="#e9ebf2" stroke-width="7"/>
 <g clip-path="url(#${id}b)" stroke="none">
  <path d="M250 104C298 132 304 206 260 240H186C236 216 256 166 250 104Z" fill="#a3a8c4"/>
  <path d="M250 104C298 132 304 206 260 240H186C236 216 256 166 250 104Z" fill="url(#${id}d)" opacity=".35"/>
  <path d="M290 140C298 168 294 202 270 226" fill="none" stroke="#ff8a50" stroke-width="5"/>
 </g>
 <path d="${BODY}" fill="none" stroke-width="7"/>
 <path d="M226 170q8 6 16 0M212 192q8 6 16 0M238 206q8 6 16 0" fill="none" stroke="#8c91ad" stroke-width="2.5"/>
 <path d="${WING}" fill="#4a5066" stroke-width="7"/>
 <g clip-path="url(#${id}w)" stroke="none">
  <path d="M40 190L134 186L128 244L36 250Z" fill="#15121d"/>
  <path d="M106 210L246 200C244 222 228 232 206 232L118 234Z" fill="#2c3245"/>
  <path d="M106 210L246 200C244 222 228 232 206 232L118 234Z" fill="url(#${id}d)" opacity=".45"/>
 </g>
 <path d="${WING}" fill="none" stroke-width="7"/>
 <path d="M174 126C204 130 228 150 236 178" fill="none" stroke="#8a91ad" stroke-width="3"/>
 <path d="M124 204Q172 194 222 206M120 216Q160 210 204 222" fill="none" stroke="#6b7290" stroke-width="2.5"/>
 <path d="M132 192Q100 200 70 214M126 204Q96 214 64 228" fill="none" stroke="#3d3a4c" stroke-width="2.5"/>
 ${chainE(id)}
 <path d="${HEAD}" fill="#e9ebf2" stroke-width="7"/>
 <g clip-path="url(#${id}h)" stroke="none">
  <path d="M188 88C222 108 268 104 310 82V120H188Z" fill="#a3a8c4"/>
  <path d="M188 88C222 108 268 104 310 82V120H188Z" fill="url(#${id}d)" opacity=".35"/>
  <path d="M298 50C306 64 306 82 298 98" fill="none" stroke="#ff8a50" stroke-width="5"/>
  <path d="M198 56C202 44 210 36 222 32" fill="none" stroke="#c9c2f0" stroke-width="5"/>
 </g>
 <path d="${HEAD}" fill="none" stroke-width="7"/>
 <path d="M300 80L350 80C358 82 358 90 352 92L306 90Z" fill="#d39a17" stroke-width="5"/>
 <path d="M298 58L352 66C366 68 374 76 370 90C364 82 358 80 352 80L300 80Z" fill="#f2c230" stroke-width="5"/>
 <path d="M306 66L348 71" stroke="#fff0b0" stroke-width="3"/>
 <circle cx="347" cy="86" r="4.5" fill="#d8342a" stroke="none"/>
 <path d="M306 84L288 108L294 112L312 88Z" fill="#ffd23f" stroke-width="2.5"/>
 ${shadesC(id)}
 <path d="M210 36Q262 32 308 46" fill="none" stroke-width="8"/>
 <path d="M246 18L254 36M256 16L264 34" fill="none" stroke-width="3.5"/>
</g></svg>`;
  }

  /* ---------- the kaiju (palette per monster) ---------- */
  function kaiju(id, P) {
    const SHELL = 'M70 250C80 150 160 80 260 72C360 80 440 150 452 250C420 236 380 232 350 244H170C140 232 100 236 70 250Z';
    const TORSO = 'M150 240C140 320 150 400 160 470H360C370 400 380 320 370 240Z';
    const HEAD = 'M190 236C196 196 230 182 260 182C290 182 324 196 330 236C334 268 312 296 260 300C208 296 186 268 190 236Z';
    return `<defs>${HT(id + 'd', 1.7, 7)}<clipPath id="${id}s"><path d="${SHELL}"/></clipPath><clipPath id="${id}t"><path d="${TORSO}"/></clipPath><clipPath id="${id}h"><path d="${HEAD}"/></clipPath>
 <radialGradient id="${id}g"><stop offset="0" stop-color="${P.glow}" stop-opacity=".85"/><stop offset="1" stop-color="#ffd23f" stop-opacity="0"/></radialGradient>
 <radialGradient id="${id}m"><stop offset="0" stop-color="#ffb347"/><stop offset="1" stop-color="#c2311d"/></radialGradient></defs>
 <g stroke="${OUT}" stroke-linejoin="round" stroke-linecap="round"><!--A-->
  <path d="M360 250C410 262 446 290 466 326" fill="none" stroke-width="66"/>
  <path d="M360 250C410 262 446 290 466 326" fill="none" stroke="${P.body}" stroke-width="52"/>
  <path d="M380 278C414 290 438 310 452 334" fill="none" stroke="${P.dark}" stroke-width="16"/>
  <path d="M452 318C486 310 512 336 506 372C494 356 480 350 466 352Z" fill="#e8603a" stroke-width="6"/>
  <path d="M450 330C428 352 436 386 466 394C456 378 456 362 466 352Z" fill="#b8431f" stroke-width="6"/>
  <path d="M150 252C104 236 80 204 74 160" fill="none" stroke-width="68"/>
  <path d="M150 252C104 236 80 204 74 160" fill="none" stroke="${P.body}" stroke-width="54"/>
  <path d="M112 238C86 222 72 198 66 172" fill="none" stroke="#ff8a50" stroke-width="6"/>
  <path d="M36 170C20 140 30 104 64 96C96 92 118 116 112 148C106 172 70 186 36 170Z" fill="#e8603a" stroke-width="6"/>
  <path d="M58 166C80 172 100 162 106 146" fill="none" stroke="#a83a1e" stroke-width="9"/>
  <path d="M64 98C58 62 80 32 112 22C104 50 104 74 112 102Z" fill="#e8603a" stroke-width="6"/>
  <path d="M110 120C138 112 156 84 150 52C140 76 128 92 108 100Z" fill="#b8431f" stroke-width="6"/>
  <path d="M100 40l7 5M103 56l8 3M105 72l8 2M136 74l7-4M130 88l8-2" stroke-width="3"/>
  <path d="M44 124C52 110 62 104 76 104" fill="none" stroke="#ffa070" stroke-width="4"/>
  <path d="${TORSO}" fill="${P.body}" stroke-width="8"/>
  <g clip-path="url(#${id}t)" stroke="none">
   <path d="M190 280C186 350 186 420 190 470H330C334 420 334 350 330 280Z" fill="${P.tlight}"/>
   <path d="M300 240H380V470H300Z" fill="${P.dark}" opacity=".75"/>
   <path d="M300 240H380V470H300Z" fill="url(#${id}d)" opacity=".45"/>
   <path d="M158 250C150 320 156 400 166 470" fill="none" stroke="#ff8a50" stroke-width="6"/>
  </g>
  <path d="M192 320H328M190 360H330M189 400H331M189 440H331" stroke-width="4"/>
  <path d="${TORSO}" fill="none" stroke-width="8"/>
  <path d="M120 150L106 116L142 136ZM168 104L164 68L194 96ZM224 82L232 44L250 80ZM282 80L296 44L302 82ZM334 96L360 68L354 106ZM386 138L418 118L402 152Z" fill="#d9c7a0" stroke-width="5"/>
  <path d="${SHELL}" fill="${P.shell}" stroke-width="8"/>
  <g clip-path="url(#${id}s)" stroke="none">
   <path d="M60 206C140 176 380 176 460 206V260H60Z" fill="${P.shade}"/>
   <path d="M300 60C380 90 440 150 460 230V60Z" fill="${P.shade}" opacity=".85"/>
   <path d="M300 60C380 90 440 150 460 230V60ZM60 206C140 176 380 176 460 206V260H60Z" fill="url(#${id}d)" opacity=".45"/>
   <path d="M86 236C92 150 170 92 260 84" fill="none" stroke="#ff8a50" stroke-width="7"/>
   <path d="M124 168C154 128 202 106 242 100" fill="none" stroke="${P.slight}" stroke-width="5"/>
  </g>
  <path d="M110 206Q260 128 410 206M150 150Q260 104 370 150" fill="none" stroke-width="3.5"/>
  <path d="${SHELL}" fill="none" stroke-width="8"/>
  <g fill="#cfc2a8" stroke-width="3"><circle cx="128" cy="222" r="9"/><circle cx="146" cy="234" r="6"/><circle cx="388" cy="222" r="8"/><circle cx="404" cy="208" r="5"/></g>
  <g fill="${OUT}" stroke="none"><circle cx="128" cy="222" r="3"/><circle cx="388" cy="222" r="3"/></g>
  <g fill="${P.dots}" stroke="none"><circle cx="176" cy="226" r="4"/><circle cx="196" cy="232" r="3"/><circle cx="346" cy="230" r="4"/><circle cx="326" cy="236" r="3"/><circle cx="240" cy="380" r="3"/><circle cx="282" cy="410" r="3"/></g>
  <!--HEAD--><g transform="translate(260 266) scale(1.32) translate(-260 -240)">
  <path d="${HEAD}" fill="${P.head}" stroke-width="7"/>
  <g clip-path="url(#${id}h)" stroke="none">
   <path d="M280 182C320 196 340 240 320 300H262Z" fill="${P.dark}"/>
   <path d="M280 182C320 196 340 240 320 300H262Z" fill="url(#${id}d)" opacity=".45"/>
  </g>
  <path d="${HEAD}" fill="none" stroke-width="8"/>
  <path d="M196 224Q260 196 324 224L318 238Q260 214 202 238Z" fill="${P.brow}" stroke-width="4"/>
  <circle cx="236" cy="244" r="24" fill="url(#${id}g)" stroke="none"/><circle cx="284" cy="244" r="24" fill="url(#${id}g)" stroke="none"/>
  <path d="M222 240L250 236L246 251L226 251Z" fill="${P.glow}" stroke-width="3.5"/>
  <path d="M298 240L270 236L274 251L294 251Z" fill="${P.glow}" stroke-width="3.5"/>
  <path d="M237 238V250M283 238V250" stroke-width="3.5"/>
  <path d="M206 230L218 227L216 237ZM314 230L302 227L304 237Z" fill="${P.glow}" stroke-width="2.5"/>
  <path d="M212 262Q260 296 308 262L300 286Q260 318 220 286Z" fill="#2a0f22" stroke-width="5"/>
  <ellipse cx="260" cy="286" rx="28" ry="10" fill="url(#${id}m)" stroke="none"/>
  <path d="M218 268L224 280L230 271L236 284L242 274L248 287L254 276L260 289L266 276L272 287L278 274L284 284L290 271L296 280L302 268" fill="#ece3cc" stroke-width="2"/>
  <path d="M226 288L232 280L238 292L246 284L252 296L260 288L268 296L274 284L282 292L288 280L294 288" fill="#ece3cc" stroke-width="2"/>
  <path d="M214 272L196 304L224 288ZM306 272L324 304L296 288Z" fill="#d9c7a0" stroke-width="4"/>
  </g><!--/HEAD-->
  <path d="M130 470C140 446 162 440 180 452C192 436 214 438 222 452C236 440 258 442 266 454C280 440 302 442 312 456C328 444 350 448 360 470Z" fill="#cfe9f0" stroke-width="5"/>
 </g>`;
  }

  /* ---------- scenery ---------- */
  function blocks({ x0, x1, base, minH, maxH, minW, maxW, fill, top, side, win, lit, seed, stroke }) {
    const r = rng(seed); let x = x0, s = '';
    while (x < x1) {
      const w = Math.round(minW + r() * (maxW - minW)), h = Math.round(minH + r() * (maxH - minH)), y = base - h, k = stroke ? 2 : 0;
      s += `<rect x="${x}" y="${y}" width="${w}" height="${h + 20}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="4"` : ''}/>`;
      if (side) s += `<rect x="${x + w - 16}" y="${y + k}" width="${16 - k}" height="${h + 18}" fill="${side}"/>`;
      if (top) s += `<rect x="${x + k}" y="${y + k}" width="${w - 2 * k}" height="7" fill="${top}"/>`;
      for (let wy = y + 20; wy < base - 18; wy += 26) for (let wx = x + 9; wx < x + w - 26; wx += 20) if (r() < lit) s += `<rect x="${wx}" y="${wy}" width="9" height="13" fill="${win}"/>`;
      x += w + Math.round(r() * 10);
    }
    return s;
  }
  function stars(seed, n, w, h) { const r = rng(seed); let s = ''; for (let i = 0; i < n; i++) s += `<circle cx="${Math.round(r() * w)}" cy="${Math.round(r() * h)}" r="${(r() * 1.6 + .5).toFixed(1)}" fill="#e9e0ff" opacity="${(r() * .55 + .2).toFixed(2)}"/>`; return s; }
  function homeSky() {
    const id = uid('hs');
    return `<svg xmlns="http://www.w3.org/2000/svg" class="abs" style="left:0;top:0" width="1180" height="820" viewBox="0 0 1180 820" aria-hidden="true"><defs>${HT(id + 'd', 2.2, 9, '#3a2c5e', 20)}
 <radialGradient id="${id}m" cx=".35" cy=".35"><stop offset="0" stop-color="#fff4d0"/><stop offset="1" stop-color="#e8cf8f"/></radialGradient>
 <linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="1"/></linearGradient>
 <mask id="${id}k"><rect width="1180" height="820" fill="url(#${id}f)"/></mask></defs>
 ${stars(5, 70, 1180, 520)}
 <rect width="1180" height="820" fill="url(#${id}d)" mask="url(#${id}k)" opacity=".8"/>
 <g transform="translate(300 372)">${rays(0, 0, 440, 22, '#ffb36b', .07, 9)}</g>
 <circle cx="300" cy="372" r="96" fill="url(#${id}m)" stroke="${OUT}" stroke-width="5"/>
 <path d="M340 285A96 96 0 0 1 320 466A106 106 0 0 0 340 285Z" fill="#c9ae6e"/>
 <circle cx="262" cy="330" r="13" fill="#d9c288"/><circle cx="318" cy="414" r="9" fill="#d9c288"/><circle cx="246" cy="392" r="7" fill="#d9c288"/><circle cx="330" cy="330" r="6" fill="#d9c288"/>
</svg>`;
  }
  function nightCity() {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1180 300" width="1180" height="300" aria-hidden="true">
 ${blocks({ x0: -10, x1: 1190, base: 240, minH: 70, maxH: 170, minW: 60, maxW: 110, fill: '#1d1630', top: '#ff8a50', side: '#140f22', win: '#ffd977', lit: .2, seed: 7 })}
 <path d="M840 240V70L860 36L880 70V240Z" fill="#1d1630" stroke="#ff8a50" stroke-width="2"/>
 <path d="M1010 240V120H1090V100H1100V240" fill="#1d1630"/><path d="M1020 120L1060 56H1120" fill="none" stroke="#2c2348" stroke-width="7"/><path d="M1100 56V96" stroke="#2c2348" stroke-width="3"/>
 <rect y="236" width="1180" height="64" fill="#100c1a"/>
 <path d="M0 258H1180M0 280H1180" stroke="#241c3a" stroke-width="3" stroke-dasharray="44 26"/>
</svg>`;
  }

  /* ---------- lettering (Russo One: logo and one-word hits only) ---------- */
  function logo() {
    const id = uid('lg');
    const t = (y, s, txt) => `<text x="10" y="${y}" font-size="${s}" fill="${OUT}" stroke="${OUT}" stroke-width="12" stroke-linejoin="round" transform="translate(5 6)">${txt}</text><text x="10" y="${y}" font-size="${s}" fill="url(#${id})" stroke="${OUT}" stroke-width="9" stroke-linejoin="round" paint-order="stroke">${txt}</text>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="350" height="122" viewBox="0 0 350 122" role="img" aria-label="Gully's Chip Heist"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset=".52" stop-color="#ffe36e"/><stop offset=".52" stop-color="#ffb31a"/></linearGradient></defs>
 <g font-family="'Russo One',Lexend,sans-serif" letter-spacing="1">${t(52, 42, "GULLY'S")}${t(108, 46, 'CHIP HEIST')}</g></svg>`;
  }
  function bigW() {
    const id = uid('w');
    return `<svg xmlns="http://www.w3.org/2000/svg" width="290" height="290" viewBox="0 0 290 290" aria-label="W"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset=".5" stop-color="#ffe36e"/><stop offset=".5" stop-color="#ffb31a"/></linearGradient>${HT(id + 'd', 2.2, 9, OUT)}</defs>
 <path d="${burstPath(145, 145, 142, 98, 14, .2, 6)}" fill="#ff4f3a" stroke="${OUT}" stroke-width="6" stroke-linejoin="round"/>
 <path d="${burstPath(145, 145, 142, 98, 14, .2, 6)}" fill="url(#${id}d)" opacity=".25"/>
 <g font-family="'Russo One',Lexend,sans-serif" font-size="210">
  <text x="40" y="222" fill="${OUT}" transform="translate(8 9)">W</text>
  <text x="40" y="222" fill="url(#${id})" stroke="${OUT}" stroke-width="10" stroke-linejoin="round" paint-order="stroke">W</text>
 </g></svg>`;
  }

  const shield = (w, fill, star) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 46" width="${w}" height="${Math.round(w * 46 / 40)}" aria-hidden="true"><path d="M20 2L37 8V22C37 34 28 41 20 44C12 41 3 34 3 22V8Z" fill="${fill}" stroke="${OUT}" stroke-width="3"/><path d="M20 2L37 8V22C37 34 28 41 20 44Z" fill="${OUT}" opacity=".22"/><path d="M20 11l3.5 7 7.5 1-5.5 5 1.5 7.5L20 28l-7 3.5 1.5-7.5-5.5-5 7.5-1Z" fill="${star}" stroke="${OUT}" stroke-width="1.5"/></svg>`;

  /* ---------- game additions ---------- */
  const SVG = (vb, w, h, body, extra = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}" ${extra}>${body}</svg>`;

  function mixc(a, b, t) {
    const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const A = p(a), B = p(b);
    return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
  }
  // a monster's colours (from words.js) -> the kaiju palette
  function palette(m) {
    return { body: m.body, dark: m.dark, shell: m.shell, shade: m.shade, glow: m.glow,
      head: mixc(m.body, m.shell, .3), brow: mixc(m.dark, '#000000', .3),
      tlight: mixc(m.body, '#ffffff', .2), slight: mixc(m.shell, '#ffffff', .3), dots: '#5ff0e0' };
  }
  // the kaiju as a texture: 'all', 'body' (no head) or 'head' (head only, same frame so it lines up)
  const KJ = { w: 540, h: 490, neckX: 260, neckY: 352 };
  function kaijuSVG(m, part, w) {
    const s = kaiju(uid('k'), palette(m));
    const a = s.indexOf('<!--A-->'), h0 = s.indexOf('<!--HEAD-->'), h1 = s.indexOf('<!--/HEAD-->');
    let inner;
    if (part === 'body') inner = s.slice(0, h0) + s.slice(h1);
    else if (part === 'head') inner = s.slice(0, a) + s.slice(h0, h1) + '</g>';
    else inner = s;
    return SVG(`0 0 ${KJ.w} ${KJ.h}`, w, Math.round(w * KJ.h / KJ.w), inner);
  }

  // one city block for the fight, drawn to be knocked down
  function building(w, h, seed) {
    const r = rng(seed); let win = '';
    for (let y = 22; y < h - 18; y += 26) for (let x = 10; x < w - 26; x += 20) win += `<rect x="${x}" y="${y}" width="9" height="13" fill="${r() < .5 ? '#ffe9a3' : '#4a4058'}"/>`;
    return SVG(`-4 -4 ${w + 8} ${h + 8}`, w + 8, h + 8,
      `<rect x="0" y="0" width="${w}" height="${h}" fill="#8a93a3"/><rect x="${w - 16}" y="2" width="14" height="${h - 4}" fill="#5c6474"/><rect x="2" y="2" width="${w - 4}" height="7" fill="#ffb27a"/>${win}<rect x="0" y="0" width="${w}" height="${h}" fill="none" stroke="${OUT}" stroke-width="4"/>`);
  }
  // where the six buildings stand (design space 1180 x 410, ground at 352), clear of the kaiju in the middle
  const TOWN = [{ x: 196, w: 84, h: 150, s: 31 }, { x: 288, w: 70, h: 196, s: 32 }, { x: 366, w: 66, h: 128, s: 33 },
    { x: 818, w: 78, h: 172, s: 34 }, { x: 904, w: 92, h: 136, s: 35 }, { x: 1004, w: 74, h: 204, s: 36 }];

  // the dusk sky behind the fight (no kaiju, no front buildings: Phaser draws those)
  function arenaBack() {
    const g = uid('dusk'), ad = uid('ad');
    return SVG('0 0 1180 410', '100%', '100%', `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1440"/><stop offset=".5" stop-color="#9e3150"/><stop offset="1" stop-color="#f07a45"/></linearGradient>${HT(ad + 'd', 2.4, 10, '#2a1440', 20)}${HT(ad + 'w', 1.5, 6, OUT)}</defs>
 <rect x="-600" width="2380" height="410" fill="url(#${g})"/>
 <rect x="-600" width="2380" height="230" fill="url(#${ad}d)" opacity=".7"/>
 <g>${rays(590, 230, 900, 30, '#ffd9a0', .07, 4)}</g>
 <circle cx="1010" cy="250" r="92" fill="#ffcf7a" opacity=".55"/><circle cx="1010" cy="250" r="92" fill="url(#${ad}w)" opacity=".12"/>
 <g opacity=".6">${blocks({ x0: -400, x1: 1600, base: 352, minH: 130, maxH: 220, minW: 70, maxW: 120, fill: '#4a2350', win: '#ffb36b', lit: .12, seed: 3 })}</g>
 ${blocks({ x0: -400, x1: 190, base: 352, minH: 110, maxH: 200, minW: 72, maxW: 110, fill: '#7a8292', top: '#ffb27a', side: '#4f5666', win: '#ffe9a3', lit: .35, seed: 21, stroke: OUT })}
 ${blocks({ x0: 1086, x1: 1600, base: 352, minH: 100, maxH: 220, minW: 72, maxW: 110, fill: '#7a8292', top: '#ffb27a', side: '#4f5666', win: '#ffe9a3', lit: .35, seed: 5, stroke: OUT })}
 <rect x="-600" y="346" width="2380" height="70" fill="#173f50"/>`,
      'preserveAspectRatio="xMidYMax slice" aria-hidden="true"');
  }

  // the home-card icons, as drawn on the mock
  const CARD = {
    spell: `<svg viewBox="0 0 64 64"><g stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"><path d="M32 4l5 14 14-4-8 12 12 8-15 2 2 15-10-11-10 11 2-15-15-2 12-8-8-12 14 4Z" fill="#ff4f3a" opacity=".9"/><rect x="6" y="14" width="28" height="28" rx="3" fill="#30274d"/><text x="10" y="34" font-family="Lexend" font-weight="700" font-size="15" fill="#f4effc" stroke="none">sh</text><rect x="28" y="28" width="28" height="28" rx="3" fill="#ffd23f"/><text x="35" y="48" font-family="Lexend" font-weight="700" font-size="15" fill="#1d1526" stroke="none">ip</text></g></svg>`,
    boss: `<svg viewBox="0 0 64 64"><g stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"><path d="M14 20L8 4L24 16ZM28 14L32 0L38 14ZM42 16L56 4L50 22Z" fill="#d9c7a0"/><path d="M6 64C4 34 16 14 32 14C48 14 60 34 58 64Z" fill="#4b2a6e"/><path d="M40 16C52 24 60 40 58 64H38Z" fill="#26143d" stroke="none"/><path d="M14 34L28 32L26 40L16 40ZM50 34L36 32L38 40L48 40Z" fill="#fff36b"/><path d="M18 48Q32 60 46 48L42 56Q32 64 22 56Z" fill="#2a0f22"/></g></svg>`,
    read: `<svg viewBox="0 0 64 64"><g fill="none" stroke="${OUT}" stroke-width="9"><circle cx="32" cy="32" r="20"/><path d="M32 2v16M32 46v16M2 32h16M46 32h16"/></g><g fill="none" stroke="#ff4f3a" stroke-width="4.5"><circle cx="32" cy="32" r="20"/><path d="M32 2v16M32 46v16M2 32h16M46 32h16"/></g><circle cx="32" cy="32" r="5" fill="#ffd23f" stroke="${OUT}" stroke-width="2.5"/></svg>`,
    flip: `<svg viewBox="0 0 64 64"><path d="M39 39l17 17" stroke="${OUT}" stroke-width="13" stroke-linecap="round"/><path d="M39 39l17 17" stroke="#ffd23f" stroke-width="7" stroke-linecap="round"/><circle cx="26" cy="26" r="19" fill="#1a1428" stroke="${OUT}" stroke-width="9"/><circle cx="26" cy="26" r="19" fill="none" stroke="#ffd23f" stroke-width="4"/><text x="13" y="33" font-family="Lexend" font-weight="700" font-size="19" fill="#f4effc">b</text><text x="26" y="33" font-family="Lexend" font-weight="700" font-size="19" fill="#ff7a45">d</text></svg>`,
    story: `<svg viewBox="0 0 64 64"><g stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"><path d="M4 12h20l6 6h30v38H4Z" fill="#8a6a1e"/><path d="M4 22h56v34H4Z" fill="#d9b24a"/><path d="M34 22h26v34H34Z" fill="#b38c2c" stroke="none"/><path d="M4 22h56v34H4Z" fill="none"/><rect x="12" y="30" width="38" height="14" fill="none" stroke="#c22a1a" stroke-width="3.5" transform="rotate(-8 31 37)"/></g></svg>`,
    lab: `<svg viewBox="0 0 64 64"><g stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"><path d="M24 4h16M27 4v18L8 56q-2 6 6 6h36q8 0 6-6L37 22V4" fill="#1a1428"/><path d="M15 42h34l7 14q1 5-5 5H13q-6 0-5-5Z" fill="#6fdc4a"/><path d="M38 42h11l7 14q1 5-5 5H40Z" fill="#3c9a2c" stroke="none"/></g><circle cx="28" cy="34" r="3" fill="#6fdc4a"/><circle cx="36" cy="26" r="2.5" fill="#6fdc4a"/></svg>`,
  };
  // the big L for a rough round (same lettering as the W)
  function bigL() {
    const id = uid('l');
    return `<svg xmlns="http://www.w3.org/2000/svg" width="290" height="290" viewBox="0 0 290 290" aria-label="L"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset=".5" stop-color="#e6dcf7"/><stop offset=".5" stop-color="#b9abd6"/></linearGradient></defs>
 <path d="${burstPath(145, 145, 142, 98, 14, .2, 9)}" fill="#4a3d66" stroke="${OUT}" stroke-width="6" stroke-linejoin="round"/>
 <g font-family="'Russo One',Lexend,sans-serif" font-size="210"><text x="70" y="222" fill="${OUT}" transform="translate(8 9)">L</text><text x="70" y="222" fill="url(#${id})" stroke="${OUT}" stroke-width="10" stroke-linejoin="round" paint-order="stroke">L</text></g></svg>`;
  }
  // the app icon: Gully's head and shades on night purple
  function appIcon(size) {
    const g = gully(400).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="${size}" height="${size}"><defs><radialGradient id="ai" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#4b2f7a"/><stop offset="1" stop-color="#140f1f"/></radialGradient></defs><rect width="512" height="512" fill="url(#ai)"/><g transform="translate(-330 64) scale(2.1)">${g}</g></svg>`;
  }

  window.ART = { OUT, I, gully, kaijuSVG, KJ, palette, building, TOWN, arenaBack, homeSky, nightCity, logo, bigW, bigL, shield, CARD, burstPath, appIcon, rng };
})();
