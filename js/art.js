/* Gully's Chip Heist: the comic-book art, as SVG built in code.
   Lifted from the mocks (mocks/screens.js, art pass 2 Dec 2026) so the game looks like what Rory approved.
   Every character is original: Gully and his crew (Gold, Granite, Quill), and the kaiju drawn for Grumblor, Skronkadoodle
   and Mega Mawfish (one body, three colourings).
   Heavy ink outlines, cel shadows and halftone dots live in the art only, never behind words. */
(function () {
  const W = 1180, H = 820, OUT = '#0b0710';
  let N = 0; const uid = p => p + (++N);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const word = (parts, cls = '') => `<span class="word ${cls}">${parts.map(p => `<span class="c">${esc(p)}</span>`).join('')}</span>`;
  function rng(seed) { let s = seed; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
  // halftone dot pattern
  const HT = (id, r = 1.4, s = 6, c = OUT, rot = 25) => LOOK.hatch && c === OUT ? HATCH(id) : `<pattern id="${id}" width="${s}" height="${s}" patternUnits="userSpaceOnUse" patternTransform="rotate(${rot})"><circle cx="${s / 2}" cy="${s / 2}" r="${r}" fill="${c}"/></pattern>`;

  /* ---------- the light: ART.LOOK (brief 15, the noir look; first worn by the home, 3 Dec 2026) ----------
     Every drawing is lit by one LOOK: 'comic' (today's, the default) or 'noir'. Nothing is redrawn for a look:
     - each drawing is made as it always was, then relight(kind, svg) swaps its own colours BY THEIR JOB (a shade, a rim,
       a key-light edge, a sky) for the look's tokens, from one map per kind of drawing (LOOKS.noir.maps);
     - ink dots become ink hatching (HT, above); silhouette ink goes from 7 to 8 (LOOK.ink);
     - a few noir-only shapes come in through away(key, ...) (the side turned from the light, a cloud over the moon),
       and give '' in comic.
     In 'comic' all of it hands back exactly what it was given, so today's drawings are byte for byte the same
     (tools/look_check.cjs compares every drawing with weekly's). A hat Gully wears keeps its own colours (<!--wear-->).
     The tokens are the noir study's (mocks/noir-art.js and briefs/pending/noir-art-study.md on main), the same values
     Villain Files' css/files.css carries as CSS tokens, so the whole-game pass lifts both into one place. */
  const TOK = { night: '#0c1124', panel: '#18203f', dusk: '#2b2160', band: '#070a16', pink: '#ff3d9a', pinkHi: '#ff9ccf', teal: '#2fe3d3', tealHi: '#c4fff8',
    sodium: '#ffb347', window: '#ffcf6b', shade: '#3b3a7a', shade2: '#201f50', lit: '#efe6f6', drop: '#05070f' };
  const KEEP = new Set(['#ffd23f', '#ffc21a', '#ffc93a', '#fff3b8', '#f2a81d', '#c9850e', '#7a4a00', '#f2c230', '#ffe9a3']);   // loot and gold stay gold
  const LOOKS = {
    comic: { name: 'comic' },
    noir: {
      name: 'noir', tok: TOK, hatch: true, ink: 8, inkKinds: ['gully'], stars: 22,
      maps: {
        // Gully and his bin: today's colour -> its job in the noir light
        gully: {
          '#e9ebf2': TOK.lit, '#a3a8c4': '#9790c8', '#ff8a50': TOK.teal, '#c9c2f0': TOK.pinkHi, '#8a91ad': TOK.pinkHi, '#8c91ad': '#5d5aa0',
          '#4a5066': '#3f4472', '#15121d': OUT, '#2c3245': TOK.shade2, '#6b7290': '#5753a3', '#3d3a4c': '#24224a', '#e6e8ef': '#8f86c4',
          '#d98a92': '#c25a86', '#b8656f': '#6e2c58', '#d39a17': '#7a4a10', '#fff0b0': TOK.pinkHi, '#4b2f7a': '#1d5d74',
          '#2b4a40': '#2a5a66', '#172a23': '#163e49', '#41705f': TOK.pink, '#20382f': '#1d4955', '#122019': '#0f2f39', '#3a6253': '#3a7584',
          '#5f907d': TOK.pinkHi, '#22382f': '#163e49', '#1a1424': '#0b0f1c', '#d8362a': '#c8264a', '#a22216': '#5e0f2c', '#f1d9c8': '#e9c9d8',
        },
        // the gull that crosses the moon
        gull: { '#e9ebf2': TOK.lit, '#c9cde0': '#cfc8ec', '#8a91ad': '#9790c8', '#2c3245': '#5d5aa0' },
        // the home's sky: the moon cooler, its shadow indigo, the rays lavender, the dots navy
        sky: { '#3a2c5e': '#1b2350', '#ffb36b': '#9c8cff', '#fff4d0': '#f4f0e2', '#e8cf8f': '#cdc6ad', '#c9ae6e': '#7d7aa6', '#d9c288': '#bfb79c', '#ffcf8a': '#cfc6ff', '#ffe9b0': '#e8e4ff' },
        // the night town: buildings in night blue, roof edges a dim teal, windows sodium
        city: { '#1d1630': '#111840', '#ff8a50': '#1f6f86', '#140f22': '#0a0f2a', '#ffd977': TOK.window, '#2c2348': '#1b2350', '#100c1a': '#0a0f2c', '#241c3a': '#1b2350' },
      },
      // the crew (Gold, Quill, Granite) only peek round the bin on the home: their rim goes teal and every other colour
      // takes a tenth of the dusk, no more, so they read at a glance; their own hand-lit noir comes in their own stage
      tint: { crew: h => h === '#ff8a50' || h === '#ff7a45' ? TOK.teal : KEEP.has(h) ? h : mixc(h, TOK.dusk, .1) },
      away: {
        // Gully's belly, turned from the sign, in hard shadow with hatching in the deepest part; a pink key along his back
        'gully.body': id => `<path d="M100 256C180 246 250 232 320 196V262H100Z" fill="${TOK.shade}"/><path d="M200 262C240 246 280 230 320 214V262Z" fill="url(#${id}d)" opacity=".5"/><path d="M178 116C196 104 212 96 232 96" fill="none" stroke="${TOK.pinkHi}" stroke-width="5"/>`,
        // teal under his beak, from the street behind
        'gully.beak': () => `<path d="M310 89L350 90" stroke="${TOK.teal}" stroke-width="2.5"/>`,
        // (a bank of cloud across the moon was tried and taken out: Rory, 3 Dec, "that clouds behind his head not too
        // great either". The moon stays clean behind Gully's head.)
      },
    },
  };
  let LOOK = LOOKS.comic;
  const HATCH = id => `<pattern id="${id}" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)"><path d="M0 4.5H9" stroke="${OUT}" stroke-width="2.6"/></pattern>`;
  function relight(kind, svg) {
    if (!LOOK.maps) return svg;
    const m = LOOK.maps[kind] || {}, f = LOOK.tint && LOOK.tint[kind];
    const swap = t => t.replace(/#[0-9a-fA-F]{6}\b/g, h => { const k = h.toLowerCase(); return m[k] || (f ? f(k) : h); });
    let out = svg.split(/(<!--wear-->[\s\S]*?<!--\/wear-->)/).map(t => t.startsWith('<!--wear-->') ? t : swap(t)).join('');
    if (LOOK.ink && LOOK.inkKinds.includes(kind)) out = out.split(/(<!--wear-->[\s\S]*?<!--\/wear-->)/).map(t => t.startsWith('<!--wear-->') ? t : t.replace(/stroke-width="7"/g, `stroke-width="${LOOK.ink}"`)).join('');
    return out;
  }
  const away = (k, ...a) => (LOOK.away && LOOK.away[k] ? LOOK.away[k](...a) : '');
  // ART.look('noir') sets the light; ART.look() says which; ART.withLook('noir', () => ...) lights one piece of work
  function look(name) { if (name) LOOK = LOOKS[name] || LOOKS.comic; return LOOK.name; }
  function withLook(name, fn) { const was = LOOK; LOOK = LOOKS[name] || LOOKS.comic; try { return fn(); } finally { LOOK = was; } }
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
    // the page buttons turn pages with filled triangles; the corner's arrow alone means "go out" (brief 20)
    prev: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" aria-hidden="true"><path d="M28 7L9 20l19 13Z" fill="currentColor" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/></svg>`,
    next: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" aria-hidden="true"><path d="M12 7L31 20L12 33Z" fill="currentColor" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/></svg>`,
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

  /* ---------- the chip shop's outfits (brief 6): Gully's hats and Gold's wear, all our own ----------
     Lifted from mocks/shop.js and drawn up to this file's style. Each piece sits between <!--wear--> and <!--/wear-->
     marks, so the shop's cards (js/shop-art.js) can lift it out and show it on its own. */
  // the crown: Gully's and Gold's (s thickens the ink when it is drawn small)
  function crownArt(c, d, s = 1) {
    const sw = n => f1(n * s);
    const PTS = 'M-46 -10L-54 -42L-28 -24L0 -54L28 -24L54 -42L46 -10Z', BAND = 'M-49 -13H49L51 6Q0 13 -51 6Z';
    return `<clipPath id="${c}"><path d="${PTS}"/><path d="${BAND}"/></clipPath>
 <path d="M-40 -10C-42 -36 -20 -46 0 -46C20 -46 42 -36 40 -10Z" fill="#c22a3a" stroke-width="${sw(5)}"/><path d="M8 -45C30 -40 40 -28 40 -10H14Z" fill="#7e1626" stroke="none"/>
 <path d="${PTS}" fill="${GOLD.base}" stroke-width="${sw(6)}"/><path d="${BAND}" fill="${GOLD.mid}" stroke-width="${sw(6)}"/>
 <g clip-path="url(#${c})" stroke="none"><path d="M16 -70L70 -70V20H12Z" fill="${GOLD.shade}"/><path d="M-60 0Q0 6 60 0V20H-60Z" fill="${GOLD.shade}"/>
  <path d="M16 -70L70 -70V20H12Z" fill="url(#${d})" opacity=".35"/>
  <path d="M-49 -39L-44 -16M-24 -26L-4 -47" stroke="${GOLD.hi}" stroke-width="${sw(4)}"/><path d="M-44 -7H10" stroke="${GOLD.hi}" stroke-width="${sw(3.5)}"/>
  <path d="M50 -35L46 -10L48 4" fill="none" stroke="#ff8a50" stroke-width="${sw(4)}"/></g>
 <path d="${PTS}" fill="none" stroke-width="${sw(6)}"/><path d="${BAND}" fill="none" stroke-width="${sw(6)}"/>
 <g stroke-width="${sw(3.5)}"><circle cx="-54" cy="-43" r="6.5" fill="${GOLD.base}"/><circle cx="54" cy="-43" r="6.5" fill="${GOLD.shade}"/><circle cx="0" cy="-56" r="7.5" fill="${GOLD.base}"/>
  <path d="M0 -10L8 -2L0 6L-8 -2Z" fill="#e0392a"/><circle cx="-28" cy="-2" r="5" fill="#41a0e0"/><circle cx="28" cy="-2" r="5" fill="#41e08a"/></g>
 <path d="M-2 -7L2 -4" stroke="#fff" stroke-width="${sw(2)}" opacity=".8"/>${sparkle(-33, -30, 7 * s)}`;
  }
  // Gully's hats, drawn about the top of his head: the origin at (250 34), turned -8 to lie along his crown, the brim
  // pulled down to y 0 to 8 over his brow line. They hide his two feather tufts (left out when he wears one).
  const HAT_AT = 'translate(250 34) rotate(-8)';
  const HAT = {
    crown: (c, d) => crownArt(c, d),
    // a tweed flat cap, its peak over his shades
    cap: (c, d) => {
      const BODY = 'M-60 7C-64 -12 -46 -29 -14 -31C18 -33 44 -22 56 -3L58 7Q0 13 -60 7Z';
      const r = rng(19); let fleck = '';
      for (let i = 0; i < 46; i++) fleck += `<path d="M${f1(-60 + r() * 120)} ${f1(-32 + r() * 42)}l3 -2" stroke="${i % 3 ? '#4a3820' : '#d9bf8f'}" stroke-width="2"/>`;
      return `<clipPath id="${c}"><path d="${BODY}"/></clipPath>
 <path d="M40 -5C60 -8 78 -2 88 7C84 13 74 14 66 14L40 11Z" fill="#6b5333" stroke-width="6"/><path d="M44 10L66 11C74 11 82 10 86 8" fill="none" stroke="#2e2214" stroke-width="3"/>
 <path d="${BODY}" fill="#8a6d45" stroke-width="7"/>
 <g clip-path="url(#${c})" stroke="none">${fleck}
  <path d="M12 -40C44 -30 66 -10 66 20H-70V0Q0 6 12 -40Z" fill="#5c4529" opacity=".85"/><path d="M12 -40C44 -30 66 -10 66 20H-70V0Q0 6 12 -40Z" fill="url(#${d})" opacity=".35"/>
  <path d="M-54 -4C-52 -18 -38 -26 -18 -27" fill="none" stroke="#c2a173" stroke-width="4"/><path d="M50 -10L56 4" stroke="#ff8a50" stroke-width="4"/></g>
 <path d="${BODY}" fill="none" stroke-width="7"/>
 <path d="M-14 -30C10 -28 32 -18 44 -3" fill="none" stroke="#3e2f1c" stroke-width="3"/><circle cx="-14" cy="-30" r="5" fill="#8a6d45" stroke-width="3.5"/>`;
    },
    // a pirate hat: black, gold trim, a friendly skull over two crossed chips
    pirate: (c, d) => {
      const HAT = 'M-74 7C-64 -6 -52 -14 -44 -26C-32 -50 32 -50 44 -26C52 -14 64 -6 74 7C40 -3 -40 -3 -74 7Z';
      return `<clipPath id="${c}"><path d="${HAT}"/></clipPath>
 <path d="${HAT}" fill="#2b2540" stroke-width="7"/>
 <g clip-path="url(#${c})" stroke="none"><path d="M14 -52C40 -40 58 -18 80 8H-80V4Q0 -10 14 -52Z" fill="#15111f"/><path d="M14 -52C40 -40 58 -18 80 8H-80V4Q0 -10 14 -52Z" fill="url(#${d})" opacity=".3"/>
  <path d="M-66 2C-56 -10 -46 -16 -38 -27C-26 -45 26 -45 38 -27C46 -16 56 -10 66 2" fill="none" stroke="${OUT}" stroke-width="10"/>
  <path d="M-66 2C-56 -10 -46 -16 -38 -27C-26 -45 26 -45 38 -27C46 -16 56 -10 66 2" fill="none" stroke="${GOLD.base}" stroke-width="4.5"/>
  <path d="M-30 -36C-18 -44 -4 -45 8 -44" fill="none" stroke="#5a4f86" stroke-width="4"/><path d="M60 -8L70 2" stroke="#ff8a50" stroke-width="4"/></g>
 <path d="${HAT}" fill="none" stroke-width="7"/>
 <g transform="translate(0 -18)" stroke-width="3"><rect x="-3.5" y="-15" width="7" height="30" rx="2" fill="#ffd23f" transform="rotate(48)"/><rect x="-3.5" y="-15" width="7" height="30" rx="2" fill="#ffc21a" transform="rotate(-48)"/>
  <path d="M-10 0C-12 -10 -6 -14 0 -14C6 -14 12 -10 10 0L6 3V7H-6V3Z" fill="#f1ead8"/><circle cx="-4" cy="-4" r="3" fill="${OUT}" stroke="none"/><circle cx="4" cy="-4" r="3" fill="${OUT}" stroke="none"/>
  <path d="M-2 4V7M2 4V7" stroke-width="1.6"/></g>`;
    },
    // a knitted bobble hat: red and cream, a turned-up cuff and a fat bobble
    bobble: (c, d) => {
      const DOME = 'M-52 -2C-54 -30 -32 -44 -4 -44C26 -44 50 -30 50 -2Z', CUFF = 'M-58 -10C-20 -14 20 -14 56 -10L58 8C20 12 -20 12 -60 8Z';
      let rib = ''; for (let x = -52; x <= 52; x += 8) rib += `M${x} ${x < -40 || x > 40 ? -7 : -9}V${x < -40 || x > 40 ? 6 : 8}`;
      return `<clipPath id="${c}"><path d="${DOME}"/></clipPath><clipPath id="${c}k"><path d="${CUFF}"/></clipPath>
 <path d="${DOME}" fill="#e0392a" stroke-width="7"/>
 <g clip-path="url(#${c})" stroke="none"><path d="M-60 -26Q0 -34 60 -26V-17Q0 -25 -60 -17Z" fill="#f1ead8"/>
  <path d="M10 -50C40 -40 56 -20 56 4H-60V-6Q0 -10 10 -50Z" fill="#a82418" opacity=".75"/><path d="M10 -50C40 -40 56 -20 56 4H-60V-6Q0 -10 10 -50Z" fill="url(#${d})" opacity=".35"/>
  <path d="M-44 -16C-42 -28 -30 -38 -14 -40" fill="none" stroke="#ff8a6c" stroke-width="4"/><path d="M44 -20L48 -6" stroke="#ff8a50" stroke-width="4"/></g>
 <path d="${DOME}" fill="none" stroke-width="7"/>
 <path d="${CUFF}" fill="#f1ead8" stroke-width="7"/>
 <g clip-path="url(#${c}k)" stroke="none"><path d="${rib}" stroke="#c9bfa8" stroke-width="2.5"/><path d="M20 -16H64V14H16Z" fill="#c9bfa8" opacity=".7"/><path d="M50 -10L52 6" stroke="#ff8a50" stroke-width="4"/></g>
 <path d="${CUFF}" fill="none" stroke-width="7"/>
 <path d="${burstPath(-8, -48, 15, 11, 11, .2, 4)}" fill="#f1ead8" stroke-width="5"/><path d="M-2 -59C7 -55 9 -46 4 -39C0 -46 -2 -52 -2 -59Z" fill="#c9bfa8" stroke="none"/>
 <path d="M-16 -52C-15 -56 -12 -58 -9 -59" fill="none" stroke="#fff" stroke-width="3"/>`;
    },
    // a builder's hard hat: yellow, a ridge along the top, a peak at the front
    hard: (c, d) => {
      const DOME = 'M-50 -2C-50 -34 -26 -50 2 -50C32 -50 52 -32 52 -2Z', TOP = 'M-38 -24C-30 -36 -14 -41 2 -41C20 -41 36 -36 44 -22';
      return `<clipPath id="${c}"><path d="${DOME}"/></clipPath>
 <path d="M-62 -4H56C70 -4 82 2 86 8C84 13 76 13 70 13H-60C-66 13 -68 2 -62 -4Z" fill="#f2a81d" stroke-width="6"/><path d="M-58 9H72C78 9 82 9 84 8" fill="none" stroke="#a8700a" stroke-width="3"/>
 <path d="${DOME}" fill="#ffc21a" stroke-width="7"/>
 <g clip-path="url(#${c})" stroke="none"><path d="M-60 -60H60V-22L44 -22C36 -36 20 -41 2 -41C-14 -41 -30 -36 -38 -24H-60Z" fill="#ffd84a"/><path d="M14 -56C44 -42 58 -20 58 4H-60V-4Q0 -8 14 -56Z" fill="#d4910b" opacity=".8"/><path d="M14 -56C44 -42 58 -20 58 4H-60V-4Q0 -8 14 -56Z" fill="url(#${d})" opacity=".35"/>
  <path d="M-42 -10C-42 -22 -38 -30 -32 -34M-30 -42C-20 -47 -8 -49 4 -49" fill="none" stroke="#fff3b8" stroke-width="4"/><path d="M46 -26L50 -6" stroke="#ff8a50" stroke-width="4"/>
  <path d="M-60 -14H60" stroke="#ff8a50" stroke-width="7" opacity=".9"/><path d="M-60 -14H60" stroke="#fff3b8" stroke-width="2" opacity=".7"/></g>
 <path d="${DOME}" fill="none" stroke-width="7"/>
 <path d="${TOP}" fill="none" stroke-width="4"/>`;
    },
  };
  const hatOn = (kind, id) => `<g transform="${HAT_AT}"><!--wear-->${HAT[kind](id + 'H', id + 'd')}<!--/wear--></g>`;

  /* ---------- Gully ---------- */
  // o.hat: 'crown' | 'cap' | 'pirate' | 'bobble' | 'hard' (the chip shop's hats); left out, his bare head as before
  // the emotes' props, in Gully's own units, hidden (opacity 0) until css/emotes.css shows them: The Flex's glints, Chip
  // Toss's chip, The Big Squawk's shout lines (inside his head's group, so they move with it)
  const EMOTE_PROPS = {
    bird: `<g class="p-star" opacity="0"><path d="M60 94L67 113L86 120L67 127L60 146L53 127L34 120L53 113Z" fill="#ffd23f" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/><path d="M26 152L30 164L42 168L30 172L26 184L22 172L10 168L22 164Z" fill="#ffd23f" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/></g>`
      + `<g class="p-chip" opacity="0"><rect x="-6" y="-24" width="12" height="48" rx="3" fill="#ffd23f" stroke="${OUT}" stroke-width="5"/><path d="M-1 -18V16" stroke="#fff0b0" stroke-width="3"/></g>`,
    head: `<g class="p-shout" opacity="0" stroke="${OUT}" stroke-width="7" stroke-linecap="round" fill="none"><path d="M366 52L388 36"/><path d="M374 80L400 80"/><path d="M366 108L388 122"/></g>`,
  };
  function gully(w = 420, vb = '0 0 400 440', o = {}) {
    const p = vb.split(' ').map(Number), h = Math.round(w * p[3] / p[2]), id = uid('g'), hat = o && HAT.hasOwnProperty(o.hat) ? o.hat : '';
    // o.part: 'bin' draws only his bin (and its shadow), 'bird' only Gully: the home keeps the bin still while he idles
    const part = o && (o.part === 'bin' || o.part === 'bird') ? o.part : '';
    // o.rig (brief 23-12, emotes): his body, wing, head and lower beak each in a group of their own, and the emotes' props
    // (a glint, a chip, shout lines) hidden until an emote shows them (css/emotes.css). Without it, byte for byte as before.
    const RG = s => (o && o.rig ? s : '');
    // a hat needs headroom: when one is on and the crop's top edge would cut it, the crop reaches up to y -38 (and as
    // much wider, about its middle), so the picture keeps its size in pixels and the hat is whole (any hat: same size)
    const v = hat && p[1] > -38 ? (H => [p[0] - (p[2] * H / p[3] - p[2]) / 2, -38, p[2] * H / p[3], H].map(f1).join(' '))(p[1] + p[3] + 38) : vb;
    const BODY = 'M112 216C116 172 138 134 176 114C196 102 212 92 232 94C264 98 292 132 294 170C296 202 282 226 258 236L152 236C134 232 118 226 112 216Z';
    const HEAD = 'M190 98C184 72 188 48 206 34L270 24C286 28 298 42 304 58L306 74C302 90 292 100 280 106C254 116 216 114 190 98Z';
    const WING = 'M170 120C204 124 236 150 242 188C246 210 232 224 208 226L122 228L54 238L72 224L46 220L78 210L62 200L104 196C112 164 134 132 170 120Z';
    const BIN = 'M84 282H316L302 420H98Z';
    return relight('gully', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${v}" width="${w}" height="${h}" aria-hidden="true"><defs>${HT(id + 'd')}
<clipPath id="${id}b"><path d="${BODY}"/></clipPath><clipPath id="${id}h"><path d="${HEAD}"/></clipPath><clipPath id="${id}w"><path d="${WING}"/></clipPath><clipPath id="${id}k"><path d="${BIN}"/></clipPath></defs>
${part === 'bird' ? '' : `<ellipse cx="200" cy="432" rx="176" ry="9" fill="${OUT}" opacity=".55"/>`}
<g stroke="${OUT}" stroke-linejoin="round" stroke-linecap="round">
${part === 'bird' ? '' : ` <path d="${BIN}" fill="#2b4a40" stroke-width="7"/>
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
`}${part === 'bin' ? '' : `${RG('<g class="r-bird">')} <path d="M122 220L74 246L98 248L134 230Z" fill="#e6e8ef" stroke-width="5"/>
 <path d="M206 232L203 256H212L215 232Z" fill="#d98a92" stroke-width="4"/>
 <path d="M240 232L238 256H247L249 232Z" fill="#b8656f" stroke-width="4"/>
 <path d="M186 262Q206 248 224 262L214 266L206 260L198 266Z" fill="#d98a92" stroke-width="4"/>
 <path d="M222 262Q242 248 260 262L250 266L242 260L234 266Z" fill="#b8656f" stroke-width="4"/>
 <path d="${BODY}" fill="#e9ebf2" stroke-width="7"/>
 <g clip-path="url(#${id}b)" stroke="none">
  <path d="M250 104C298 132 304 206 260 240H186C236 216 256 166 250 104Z" fill="#a3a8c4"/>
  <path d="M250 104C298 132 304 206 260 240H186C236 216 256 166 250 104Z" fill="url(#${id}d)" opacity=".35"/>
  <path d="M290 140C298 168 294 202 270 226" fill="none" stroke="#ff8a50" stroke-width="5"/>${away('gully.body', id)}
 </g>
 <path d="${BODY}" fill="none" stroke-width="7"/>
 <path d="M226 170q8 6 16 0M212 192q8 6 16 0M238 206q8 6 16 0" fill="none" stroke="#8c91ad" stroke-width="2.5"/>
 ${RG('<g class="r-wing">')}<path d="${WING}" fill="#4a5066" stroke-width="7"/>
 <g clip-path="url(#${id}w)" stroke="none">
  <path d="M40 190L134 186L128 244L36 250Z" fill="#15121d"/>
  <path d="M106 210L246 200C244 222 228 232 206 232L118 234Z" fill="#2c3245"/>
  <path d="M106 210L246 200C244 222 228 232 206 232L118 234Z" fill="url(#${id}d)" opacity=".45"/>
 </g>
 <path d="${WING}" fill="none" stroke-width="7"/>
 <path d="M174 126C204 130 228 150 236 178" fill="none" stroke="#8a91ad" stroke-width="3"/>
 <path d="M124 204Q172 194 222 206M120 216Q160 210 204 222" fill="none" stroke="#6b7290" stroke-width="2.5"/>
 <path d="M132 192Q100 200 70 214M126 204Q96 214 64 228" fill="none" stroke="#3d3a4c" stroke-width="2.5"/>${RG('</g>')}
 ${chainE(id)}
 ${RG('<g class="r-head">')}<path d="${HEAD}" fill="#e9ebf2" stroke-width="7"/>
 <g clip-path="url(#${id}h)" stroke="none">
  <path d="M188 88C222 108 268 104 310 82V120H188Z" fill="#a3a8c4"/>
  <path d="M188 88C222 108 268 104 310 82V120H188Z" fill="url(#${id}d)" opacity=".35"/>
  <path d="M298 50C306 64 306 82 298 98" fill="none" stroke="#ff8a50" stroke-width="5"/>
  <path d="M198 56C202 44 210 36 222 32" fill="none" stroke="#c9c2f0" stroke-width="5"/>
 </g>
 <path d="${HEAD}" fill="none" stroke-width="7"/>
 ${RG('<g class="r-jaw">')}<path d="M300 80L350 80C358 82 358 90 352 92L306 90Z" fill="#d39a17" stroke-width="5"/>${RG('</g>')}
 <path d="M298 58L352 66C366 68 374 76 370 90C364 82 358 80 352 80L300 80Z" fill="#f2c230" stroke-width="5"/>
 <path d="M306 66L348 71" stroke="#fff0b0" stroke-width="3"/>
 ${RG('<g class="r-jaw">')}<circle cx="347" cy="86" r="4.5" fill="#d8342a" stroke="none"/>${RG('</g>')}${away('gully.beak')}
 ${shadesC(id)}
 <path d="M210 36Q262 32 308 46" fill="none" stroke-width="8"/>
 ${hat ? hatOn(hat, id) : '<path d="M246 18L254 36M256 16L264 34" fill="none" stroke-width="3.5"/>'}${RG(EMOTE_PROPS.head + '</g>' + EMOTE_PROPS.bird + '</g>')}`}
</g></svg>`);
  }

  /* ---------- Gully's crew: Gold, Granite and Quill (art pass, Rory's picks, 2 Dec 2026) ----------
     Drawn to match gully(): ink at 7 on outlines and 4 to 5 inside, light from the upper left, a cel shadow clipped
     inside each shape with halftone over it, a danger-orange rim on the right-hand edges. Same units as gully()
     (Gully on his bin is 400 x 440), so at one scale their sizes are real. Each faces right and stands on the ground
     line near the bottom of its viewBox (Gold 346, Granite 470, Quill 422 on her books, 344 without).
     Picked from mocks/squad.js on main (e943e2a): Gold B, Granite A, Quill A. All three are our own. */
  const fit = (vb, w, body) => { const p = vb.split(' ').map(Number); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${Math.round(w * p[3] / p[2])}" aria-hidden="true">${body}</svg>`; };
  // a leg: ink first, colour over it, so the outline is even all round (as the kaiju's arms)
  const limb = (d, col, wide, ink = 12) => `<path d="${d}" fill="none" stroke="${OUT}" stroke-width="${wide + ink}"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${wide}"/>`;

  // Gold: a gold goat named Gold (Rory's ruling), the chaos one. Shaggy, big ridged horns, a toothy grin, and one big
  // red rocket strapped to his back. lit: false puts the rocket out (a puff of smoke): in Plan the heist he can't fly.
  const HORN = { base: '#3b2b22', hi: '#7d6450', shade: '#1f1612' };
  const hoof = (x, y, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-10 -4H10L12 9H-12Z" fill="${HORN.shade}" stroke-width="4"/><path d="M0 -2V9" stroke="${HORN.hi}" stroke-width="2"/></g>`;
  const jet = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})" stroke="${OUT}" stroke-linejoin="round">
 <path d="M0 -14C-20 -22 -40 -12 -62 -20C-50 -8 -58 0 -84 4C-58 8 -50 14 -60 26C-38 16 -20 24 0 14Z" fill="#ff5a2e" stroke-width="4"/>
 <path d="M0 -8C-14 -12 -28 -6 -42 -10C-34 -2 -38 4 -54 6C-36 8 -30 12 -36 18C-22 12 -12 16 0 8Z" fill="#ffd23f" stroke="none"/>
 <path d="M0 -3C-8 -4 -16 -2 -24 0C-16 2 -8 4 0 3Z" fill="#fff8e0" stroke="none"/></g>`;
  const puff = (x, y) => `<g fill="#7e74a0" stroke="${OUT}" stroke-width="3" opacity=".85"><circle cx="${x - 10}" cy="${y - 2}" r="7"/><circle cx="${x - 24}" cy="${y - 10}" r="9"/><circle cx="${x - 40}" cy="${y - 22}" r="6"/></g>`;
  // Gold's wear from the chip shop, in his own units. The crown, shades and bow tie are drawn inside his head's group
  // (a size up, with his head); the cape and scarf are not.
  const CAPE = { base: '#7b2ea6', shade: '#4a1a6a', hi: '#b06ad8' }, SCARF = { base: '#1fa38f', shade: '#11695b', hi: '#7fe6cf', stripe: '#f1ead8' };
  const WEAR = {
    // the cape: tied at his throat, it streams back over the rocket and out behind him. Drawn early, so his body,
    // the rocket, his tail and his near horn all sit in front of it.
    cape: id => {
      const C = 'M306 100C290 80 262 70 228 70C192 70 160 62 128 54C112 50 98 50 86 56C94 72 88 88 80 102C92 114 88 130 82 144C94 156 92 172 86 188C102 196 120 196 134 190L304 152Z';
      return `<!--wear--><clipPath id="${id}wk"><path d="${C}"/></clipPath>
 <path d="${C}" fill="${CAPE.base}" stroke-width="7"/>
 <g clip-path="url(#${id}wk)" stroke="none"><path d="M60 124C110 116 200 106 320 104V230H60Z" fill="${CAPE.shade}"/><path d="M60 124C110 116 200 106 320 104V230H60Z" fill="url(#${id}d)" opacity=".35"/>
  <path d="M294 90C270 78 230 78 190 76C160 72 130 62 104 58" fill="none" stroke="${CAPE.hi}" stroke-width="5"/>
  <path d="M90 60C98 76 92 90 85 102C96 114 92 130 86 144C98 156 96 172 90 186" fill="none" stroke="${GOLD.base}" stroke-width="5"/></g>
 <path d="M250 80C210 86 160 84 112 76M200 88C164 98 130 100 98 98M150 98C128 118 110 134 92 150" fill="none" stroke="${CAPE.shade}" stroke-width="4"/>
 <path d="${C}" fill="none" stroke-width="7"/><!--/wear-->`;
    },
    // its tie: a purple collar under the rocket's nose, with a gold clasp
    tie: id => `<!--wear--><path d="M296 143C312 139 330 145 345 153L343 163C329 155 312 151 295 153Z" fill="${CAPE.base}" stroke-width="5"/>
 <circle cx="328" cy="152" r="9" fill="${GOLD.base}" stroke-width="4.5"/><circle cx="328" cy="152" r="3.5" fill="#e0392a" stroke-width="2"/><path d="M322 147Q325 145 328 145" fill="none" stroke="${GOLD.hi}" stroke-width="2.5"/><!--/wear-->`,
    // a knitted scarf round his neck: one end hangs down his chest, the other flies back over the rocket
    scarf: id => {
      const BAND = 'M290 142C306 134 332 140 350 150L346 178C330 168 306 164 288 168Z';
      const FLY = 'M298 148C276 138 254 144 232 136C237 146 235 156 226 164C250 168 274 162 296 166Z';
      const HANG = 'M330 166C338 186 336 208 330 230L350 234C354 212 354 188 348 166Z';
      return `<!--wear--><clipPath id="${id}wf"><path d="${FLY}"/><path d="${BAND}"/><path d="${HANG}"/></clipPath>
 <path d="M233 137l-9 -3M231 150l-10 0M227 162l-8 3" fill="none" stroke="${SCARF.stripe}" stroke-width="7"/><path d="M233 137l-9 -3M231 150l-10 0M227 162l-8 3" fill="none" stroke-width="2.5"/>
 <path d="${FLY}" fill="${SCARF.base}" stroke-width="6"/>
 <path d="M331 230l-1 9M338 232l0 9M345 233l1 9" fill="none" stroke="${SCARF.stripe}" stroke-width="6"/><path d="M331 230l-1 9M338 232l0 9M345 233l1 9" fill="none" stroke-width="2.5"/>
 <path d="${HANG}" fill="${SCARF.base}" stroke-width="6"/>
 <path d="${BAND}" fill="${SCARF.base}" stroke-width="6"/>
 <g clip-path="url(#${id}wf)" stroke="none">
  <path d="M248 130V172M266 130V172M314 120L304 180M326 124L318 182M320 186H360M320 206H360" stroke="${SCARF.stripe}" stroke-width="7"/>
  <path d="M220 158C250 160 280 158 300 162L290 172H220ZM280 160C306 158 330 164 352 176V190H280ZM342 170C346 200 344 220 340 240H360V170Z" fill="${SCARF.shade}" opacity=".8"/>
  <path d="M220 158C250 160 280 158 300 162L290 172H220ZM280 160C306 158 330 164 352 176V190H280ZM342 170C346 200 344 220 340 240H360V170Z" fill="url(#${id}d)" opacity=".35"/>
  <path d="M294 142C310 137 330 141 346 150M240 140C258 146 276 142 296 150" fill="none" stroke="${SCARF.hi}" stroke-width="4"/></g>
 <path d="${FLY}" fill="none" stroke-width="6"/><path d="${HANG}" fill="none" stroke-width="6"/><path d="${BAND}" fill="none" stroke-width="6"/><!--/wear-->`;
    },
    // shades over his eye, the arm back to his ear (his brow still sits on top)
    shades: id => {
      const L = 'M318 68H362C362 86 352 97 340 97C328 97 318 86 318 68Z';
      return `<!--wear--><path d="M300 80L320 72" stroke-width="5"/><clipPath id="${id}ws"><path d="${L}"/></clipPath>
 <path d="${L}" fill="#17112a" stroke-width="5"/>
 <g clip-path="url(#${id}ws)" stroke="none"><path d="M314 85Q340 93 366 85V100H314Z" fill="#4b2f7a"/><path d="M345 64H353L337 100H329Z" fill="#fff" opacity=".35"/></g>
 <path d="M325 74H334" stroke="#fff" stroke-width="3" opacity=".8"/><path d="M311 68H369" stroke-width="7"/><!--/wear-->`;
    },
    // a red bow tie with white spots, at his throat (over his beard)
    bow: id => `<g transform="translate(332 139) rotate(-14) scale(1.35)"><!--wear--><clipPath id="${id}wb"><path d="M-3 0L-21 -12C-27 -4 -27 4 -21 12ZM3 0L21 -12C27 -4 27 4 21 12Z"/></clipPath>
 <path d="M-3 0L-21 -12C-27 -4 -27 4 -21 12ZM3 0L21 -12C27 -4 27 4 21 12Z" fill="#e0392a" stroke-width="5"/>
 <g clip-path="url(#${id}wb)" stroke="none"><path d="M-30 3H30V16H-30Z" fill="#a82418"/><path d="M-30 3H30V16H-30Z" fill="url(#${id}d)" opacity=".35"/>
  <g fill="#fff3e8"><circle cx="-16" cy="-4" r="2.6"/><circle cx="-11" cy="5" r="2.2"/><circle cx="12" cy="-5" r="2.6"/><circle cx="17" cy="4" r="2.2"/></g></g>
 <path d="M-3 0L-21 -12C-27 -4 -27 4 -21 12ZM3 0L21 -12C27 -4 27 4 21 12Z" fill="none" stroke-width="5"/>
 <rect x="-6" y="-7.5" width="12" height="15" rx="4" fill="#c22a1a" stroke-width="4.5"/><!--/wear--></g>`,
    // the crown, perched on his head in front of his horns
    crown: id => `<g transform="translate(336 52) rotate(6) scale(.62)"><!--wear-->${crownArt(id + 'wc', id + 'd', 1.45)}<!--/wear--></g>`,
  };
  // o.wear: any of 'crown', 'cape', 'shades', 'scarf', 'bow' (the chip shop's outfits)
  function gold(w = 420, vb = '0 -26 420 386', o = {}) {
    const lit = o.lit !== false, id = uid('go'), wear = new Set(o.wear || []);
    const on = k => wear.has(k) ? WEAR[k](id) : '';
    const BODY = 'M106 196C98 166 120 146 152 150C190 154 224 146 252 142C282 138 304 156 308 184C312 204 306 222 296 234L300 248L284 244L282 256L268 248L262 258L250 248L240 256L230 247L218 255L208 246L196 254L186 246L172 254L162 244L148 250L140 240L126 244L122 232L108 232C108 222 106 210 106 196Z';
    const NECK = 'M256 172C260 138 278 106 302 88L340 104C332 130 322 162 314 198C298 210 268 204 256 172Z';
    const HEAD = 'M298 86C298 64 314 50 334 52C350 54 360 66 364 82L382 114C386 124 380 132 370 132H350C336 132 326 124 320 114C306 108 298 98 298 86Z';
    const ROCKET = 'M150 104H290C318 104 336 114 346 124C336 134 318 144 290 144H150Z';
    // legs: the far ones darker and behind, the near front one raised (pawing the ground, ready to go)
    const FH = 'M156 232L170 272L148 302L150 332', FF = 'M268 238L270 290L270 332';
    const NH = 'M132 232L146 272L122 302L124 334', NF = 'M282 234L290 272L310 290L300 312';
    const big = 'transform="translate(318 104) scale(1.16) translate(-318 -104)"'; // his head is drawn a size up
    return fit(vb, w, `<defs>${HT(id + 'd')}
<clipPath id="${id}b"><path d="${BODY}"/></clipPath><clipPath id="${id}n"><path d="${NECK}"/></clipPath><clipPath id="${id}h"><path d="${HEAD}"/></clipPath><clipPath id="${id}r"><path d="${ROCKET}"/></clipPath></defs>
${o.shadow === false ? '' : `<ellipse cx="216" cy="342" rx="138" ry="8" fill="${OUT}" opacity=".55"/>`}
<g stroke="${OUT}" stroke-linejoin="round" stroke-linecap="round">
 ${limb(FH, GOLD.shade, 16)}${limb(FF, GOLD.shade, 16)}${hoof(150, 334)}${hoof(270, 334)}
 <g ${big}><path d="M308 62C296 26 262 10 222 18C250 24 274 40 288 70Z" fill="${HORN.shade}" stroke-width="5"/></g>${on('cape')}
 <path d="M110 180C96 168 92 150 100 136C110 148 116 160 120 172Z" fill="${GOLD.base}" stroke-width="5"/>
 <path d="${NECK}" fill="${GOLD.base}" stroke-width="7"/>
 <g clip-path="url(#${id}n)" stroke="none"><path d="M318 96C306 134 306 172 318 206H350V96Z" fill="${GOLD.shade}"/><path d="M318 96C306 134 306 172 318 206H350V96Z" fill="url(#${id}d)" opacity=".35"/>
  <path d="M330 104C322 134 318 164 316 196" fill="none" stroke="#ff8a50" stroke-width="5"/></g>
 <path d="${NECK}" fill="none" stroke-width="7"/>
 ${limb(NH, GOLD.base, 17)}
 <path d="${BODY}" fill="${GOLD.base}" stroke-width="7"/>
 <g clip-path="url(#${id}b)" stroke="none">
  <path d="M90 212C150 236 236 236 320 192V270H90Z" fill="${GOLD.shade}"/>
  <path d="M90 212C150 236 236 236 320 192V270H90Z" fill="url(#${id}d)" opacity=".35"/>
  <path d="M300 168C308 196 302 224 280 240" fill="none" stroke="#ff8a50" stroke-width="5"/>
  <path d="M128 162C168 154 220 154 262 146" fill="none" stroke="${GOLD.hi}" stroke-width="5"/>
 </g>
 <path d="${BODY}" fill="none" stroke-width="7"/>
 <path d="M122 196C128 222 150 236 172 234M246 170q12 12 8 30M150 172q14-4 24 4" fill="none" stroke="${GOLD.deep}" stroke-width="3" opacity=".7"/>
 ${limb(NF, GOLD.base, 17)}${hoof(124, 336)}${hoof(300, 314, -40)}
 <path d="M288 254L291 270M140 250L144 264" stroke="${GOLD.shade}" stroke-width="4"/>
 <path d="M200 150L214 248M262 146L282 236" stroke-width="12"/><path d="M200 150L214 248M262 146L282 236" stroke="#5a2a4a" stroke-width="6"/>
 <rect x="208" y="196" width="14" height="12" rx="2" fill="#ffd23f" stroke-width="3.5"/>
 <path d="${ROCKET}" fill="#d8362a" stroke-width="6"/>
 <g clip-path="url(#${id}r)" stroke="none"><path d="M140 128H350V150H140Z" fill="#a22216"/><path d="M140 128H350V150H140Z" fill="url(#${id}d)" opacity=".4"/><path d="M160 112H300" stroke="#ff8a70" stroke-width="5"/></g>
 <path d="M290 104C318 104 336 114 346 124C336 134 318 144 290 144Z" fill="#ffd23f" stroke-width="5"/><path d="M296 112C314 114 326 118 334 122" stroke="#fff3b8" stroke-width="3" fill="none"/>
 <path d="M226 104V144M240 104V144" stroke="#f1d9c8" stroke-width="5"/><path d="${ROCKET}" fill="none" stroke-width="6"/>
 <path d="M164 104L150 80H184L196 104ZM164 144L150 166H184L196 144Z" fill="#a22216" stroke-width="5"/>
 <path d="M152 108L132 100V148L152 140Z" fill="#5f6f86" stroke-width="5"/><ellipse cx="132" cy="124" rx="5" ry="22" fill="#ff8a50" stroke-width="4"/>
 ${lit ? jet(128, 124, 1.15) : puff(128, 118)}${wear.has('cape') ? WEAR.tie(id) : ''}${on('scarf')}
 <g ${big}>
 <path d="M304 80C290 72 270 76 256 90C272 98 292 96 306 90Z" fill="${GOLD.base}" stroke-width="5"/>
 <path d="M300 84C288 80 276 84 266 90C280 93 292 91 302 88Z" fill="${GOLD.deep}" stroke="none"/>
 <path d="${HEAD}" fill="${GOLD.base}" stroke-width="7"/>
 <g clip-path="url(#${id}h)" stroke="none">
  <path d="M296 104C322 120 356 122 396 106V140H296Z" fill="${GOLD.shade}"/>
  <path d="M296 104C322 120 356 122 396 106V140H296Z" fill="url(#${id}d)" opacity=".35"/>
  <path d="M362 78L384 116" fill="none" stroke="#ff8a50" stroke-width="5"/>
  <path d="M306 74C310 62 318 56 330 54" fill="none" stroke="${GOLD.hi}" stroke-width="5"/>
 </g>
 <path d="${HEAD}" fill="none" stroke-width="7"/>
 <path d="M372 106q4 3 8 0" fill="none" stroke-width="3.5"/>
 <ellipse cx="338" cy="80" rx="10" ry="10" fill="#fff8e0" stroke-width="4"/><rect x="330" y="77" width="16" height="6" rx="3" fill="${OUT}" stroke="none"/>${on('shades')}
 <path d="M322 64L354 70" stroke-width="6"/>
 <path d="M352 118C362 126 376 128 384 120L380 112C372 118 362 118 354 114Z" fill="#2a0f22" stroke-width="4"/>
 <path d="M358 117L360 122L364 118L367 123L370 118L373 122L377 116" fill="#f4efe3" stroke-width="2"/>
 <path d="M346 128C338 150 342 176 356 194C358 182 362 186 368 176C368 160 370 144 366 130Z" fill="${GOLD.mid}" stroke-width="5"/>${on('bow')}
 <path d="M318 58C308 16 270 -2 226 8C256 14 284 34 298 68Z" fill="${HORN.base}" stroke-width="6"/>
 <path d="M300 40l14-6M288 26l12-10M272 16l8-11M256 11l4-10M244 10l1-9" stroke="${HORN.hi}" stroke-width="3"/>${on('crown')}
 </g>
 ${sparkle(184, 172, 9)}
</g>`);
  }

  // Granite: a golem of grey Aberdeen granite, the strong builder. Built from dressed blocks like the city's buildings,
  // mica flecks that glint, lit windows for eyes under a lintel each, arms folded: big, calm, and not impressed.
  // Grey blocks and his own square shape, nothing like any famous rock hero.
  const GRAN = { hi: '#c9ced8', base: '#9aa1ad', shade: '#6b7280', deep: '#474c58', dark: '#2f333c' };
  function grain(seed, x0, y0, w, h, n) { // the stone's grain: dark and white flecks and the odd sliver of mica
    const r = rng(seed); let out = '';
    for (let i = 0; i < n; i++) {
      const x = x0 + r() * w, y = y0 + r() * h, k = r();
      out += k < .55 ? `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(1.4 + r() * 1.6)}" fill="${GRAN.dark}"/>` : k < .85 ? `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(1.2 + r() * 1.2)}" fill="#eef0f5"/>` : `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(3 + r() * 3)}" height="2" fill="#5a4f4a"/>`;
    }
    return out;
  }
  function granite(w = 360, vb = '0 0 360 480') {
    const id = uid('gr');
    const TORSO = 'M64 176L296 176L272 300L250 388H110L88 300Z';
    const HEAD = 'M118 120L132 104H228L242 120L246 198H114Z';
    const ARM_L = 'M26 186L92 176L102 300L42 310Z', ARM_R = 'M268 176L334 186L318 310L258 300Z';
    const BACKF = 'M84 228L290 254L292 300L80 276Z', FRONTF = 'M54 276L280 236L292 288L66 324Z';
    const FIST = 'M254 230H298Q310 230 310 242V274Q310 286 298 286H254Q246 286 246 276V240Q246 230 254 230Z';
    return fit(vb, w, `<defs>${HT(id + 'd', 1.5, 6.5)}
<clipPath id="${id}t"><path d="${TORSO}"/></clipPath><clipPath id="${id}h"><path d="${HEAD}"/></clipPath><clipPath id="${id}f"><path d="${FRONTF}"/></clipPath>
<clipPath id="${id}l"><path d="${ARM_L}"/></clipPath><clipPath id="${id}r"><path d="${ARM_R}"/></clipPath><clipPath id="${id}k"><path d="${FIST}"/></clipPath>
<radialGradient id="${id}g"><stop offset="0" stop-color="#ffd23f" stop-opacity=".9"/><stop offset="1" stop-color="#ffd23f" stop-opacity="0"/></radialGradient></defs>
<ellipse cx="180" cy="470" rx="150" ry="9" fill="${OUT}" opacity=".55"/>
<g stroke="${OUT}" stroke-linejoin="round" stroke-linecap="round">
 <path d="M112 380H168L172 466H104Z" fill="${GRAN.shade}" stroke-width="7"/><path d="M196 380H252L258 466H190Z" fill="${GRAN.base}" stroke-width="7"/>
 <path d="M144 382H168L172 466H146Z" fill="${GRAN.deep}" stroke="none"/><path d="M230 382H252L258 466H232Z" fill="${GRAN.shade}" stroke="none"/>
 <path d="M106 424H170M192 424H256" stroke-width="4"/>
 <path d="M112 380H168L172 466H104ZM196 380H252L258 466H190Z" fill="none" stroke-width="7"/>
 <path d="M98 460H178L180 470H96ZM184 460H264L266 470H182Z" fill="${GRAN.deep}" stroke-width="5"/>
 <path d="${TORSO}" fill="${GRAN.base}" stroke-width="8"/>
 <g clip-path="url(#${id}t)" stroke="none">
  ${grain(11, 64, 176, 232, 212, 120)}
  <path d="M230 176H300L276 300L254 392H200C226 330 236 250 230 176Z" fill="${GRAN.shade}" opacity=".85"/>
  <path d="M230 176H300L276 300L254 392H200C226 330 236 250 230 176Z" fill="url(#${id}d)" opacity=".4"/>
  <path d="M60 182H296" stroke="${GRAN.hi}" stroke-width="8"/>
  <path d="M290 186L268 300L248 384" fill="none" stroke="#ff8a50" stroke-width="5"/>
 </g>
 <path d="M70 220H290M92 326H268M104 358H256M150 326V358M214 326V358M128 358V388M232 358V388M180 358V388M120 176V220M240 176V220" stroke="${GRAN.deep}" stroke-width="4"/>
 <path d="${TORSO}" fill="none" stroke-width="8"/>
 <path d="${BACKF}" fill="${GRAN.shade}" stroke-width="7"/><path d="M84 240L290 266" stroke="${GRAN.base}" stroke-width="5"/>
 <path d="${ARM_L}" fill="${GRAN.base}" stroke-width="7"/><path d="${ARM_R}" fill="${GRAN.shade}" stroke-width="7"/>
 <g clip-path="url(#${id}l)" stroke="none">${grain(23, 26, 176, 76, 134, 34)}<path d="M26 186L92 176L94 192L28 202Z" fill="${GRAN.hi}"/></g>
 <g clip-path="url(#${id}r)" stroke="none">${grain(29, 258, 176, 76, 134, 34)}<path d="M302 186L334 186L318 310L290 306Z" fill="${GRAN.deep}" opacity=".8"/><path d="M302 186L334 186L318 310L290 306Z" fill="url(#${id}d)" opacity=".4"/><path d="M328 198L314 300" stroke="#ff8a50" stroke-width="5"/></g>
 <path d="M32 244L96 236M264 236L328 244" stroke="${GRAN.deep}" stroke-width="4"/>
 <path d="${ARM_L}M${ARM_R.slice(1)}" fill="none" stroke-width="7"/>
 <path d="${FRONTF}" fill="${GRAN.base}" stroke-width="8"/>
 <g clip-path="url(#${id}f)" stroke="none">${grain(37, 54, 236, 240, 90, 50)}<path d="M50 306L296 262V330H50Z" fill="${GRAN.shade}"/><path d="M50 306L296 262V330H50Z" fill="url(#${id}d)" opacity=".4"/><path d="M62 282L276 244" stroke="${GRAN.hi}" stroke-width="6"/></g>
 <path d="M128 264L134 314M204 250L212 300" stroke="${GRAN.deep}" stroke-width="4"/>
 <path d="${FRONTF}" fill="none" stroke-width="8"/>
 <path d="${FIST}" fill="${GRAN.base}" stroke-width="7"/>
 <g clip-path="url(#${id}k)" stroke="none">${grain(43, 246, 230, 64, 56, 14)}<path d="M286 230H312V288H282C290 270 290 248 286 230Z" fill="${GRAN.shade}"/><path d="M304 238V280" stroke="#ff8a50" stroke-width="4"/></g>
 <path d="${FIST}" fill="none" stroke-width="7"/>
 <path d="M252 248H292M252 264H292" stroke="${GRAN.deep}" stroke-width="4"/>
 <path d="${HEAD}" fill="${GRAN.base}" stroke-width="8"/>
 <g clip-path="url(#${id}h)" stroke="none">${grain(41, 114, 104, 132, 94, 48)}
  <path d="M214 104H250V200H208C218 168 218 132 214 104Z" fill="${GRAN.shade}" opacity=".85"/><path d="M214 104H250V200H208C218 168 218 132 214 104Z" fill="url(#${id}d)" opacity=".4"/>
  <path d="M122 122L136 108H206" fill="none" stroke="${GRAN.hi}" stroke-width="6"/><path d="M114 128H246" stroke="${GRAN.deep}" stroke-width="4"/><path d="M238 150L242 194" stroke="#ff8a50" stroke-width="5"/>
 </g>
 <path d="${HEAD}" fill="none" stroke-width="8"/>
 <path d="M130 136L178 143L178 157L128 150ZM232 136L184 143L184 157L234 150Z" fill="${GRAN.hi}" stroke-width="5"/><path d="M206 140L230 137L232 149L206 153Z" fill="${GRAN.base}" stroke="none"/><path d="M130 136L178 143L178 157L128 150ZM232 136L184 143L184 157L234 150Z" fill="none" stroke-width="5"/>
 <circle cx="156" cy="168" r="26" fill="url(#${id}g)" stroke="none"/><circle cx="206" cy="168" r="26" fill="url(#${id}g)" stroke="none"/>
 <rect x="139" y="154" width="34" height="26" fill="#ffd23f" stroke-width="5"/><rect x="189" y="154" width="34" height="26" fill="#ffd23f" stroke-width="5"/>
 <path d="M141 156H171V166H141ZM191 156H221V166H191Z" fill="${GRAN.deep}" stroke="none"/>
 <path d="M139 166H173M189 166H223" stroke-width="4"/>
 <path d="M156 180V166M206 180V166" stroke-width="3"/>
 <path d="M154 190H208L212 187" fill="none" stroke-width="4.5"/>
 ${sparkle(94, 212, 9)}${sparkle(254, 204, 7)}${sparkle(170, 298, 8)}${sparkle(150, 116, 6)}${sparkle(120, 350, 6)}${sparkle(58, 290, 6)}
</g>`);
  }

  // Quill: a crow, the brains, sharp and sarcastic (she). A monocle on a gold cord, and her quill: a feather PEN,
  // curved and barbed with an inky nib, held in her wing tip and dipped in her ink pot, never anything like a blade.
  // perch: false leaves out her books (she stands on the ground); pot: false leaves out the ink pot.
  const CROW = { base: '#2b2540', mid: '#3d3560', shade: '#17131f', sheen: '#5ff0e0', hi: '#7a6fb0' };
  const PLUME = { base: '#f1ead8', hi: '#ffffff', shade: '#b9abd6', line: '#8f82b8' };
  function quillPen(x, y, k, rot) { // nib at (x, y), the feather up the pen's own y axis
    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})" stroke="${OUT}" stroke-linejoin="round" stroke-linecap="round">
 <path d="M0 -40C-14 -70 -14 -116 2 -150C8 -156 14 -152 12 -144L20 -150C24 -140 22 -128 18 -118L26 -122C28 -100 22 -84 14 -74L22 -74C18 -60 10 -50 2 -44Z" fill="${PLUME.base}" stroke-width="4.5"/>
 <path d="M0 -40C-14 -70 -14 -116 2 -150C-2 -112 -2 -78 6 -46Z" fill="${PLUME.shade}" stroke="none"/>
 <path d="M2 -44C4 -80 6 -116 4 -148" fill="none" stroke="${PLUME.line}" stroke-width="3"/>
 <path d="M5 -66L18 -76M6 -92L20 -104M6 -118L18 -130M3 -70L-8 -84M2 -98L-9 -112" fill="none" stroke="${PLUME.line}" stroke-width="2.2"/>
 <path d="M-4 -40C-12 -46 -16 -52 -14 -60M8 -44C14 -50 18 -50 22 -48" fill="none" stroke-width="3"/>
 <path d="M2 -42L0 -12" stroke-width="8"/><path d="M2 -42L0 -12" stroke="${PLUME.hi}" stroke-width="3.5"/>
 <path d="M-4 -14H5L1 4Z" fill="#17131f" stroke-width="3.5"/><path d="M0.5 -12L0.8 -2" stroke="#9a8fc8" stroke-width="1.5"/>
 </g>`;
  }
  const inkPot = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})" stroke="${OUT}" stroke-linejoin="round">
 <path d="M-28 0C-32 -20 -26 -34 -13 -38V-48H13V-38C26 -34 32 -20 28 0Z" fill="#3a2f6a" stroke-width="6"/>
 <path d="M6 -36C18 -30 24 -18 24 -4H8C12 -16 10 -28 6 -36Z" fill="#241c48" stroke="none"/>
 <path d="M-20 -26C-18 -32 -14 -34 -10 -35" fill="none" stroke="#9a8fc8" stroke-width="3.5"/>
 <rect x="-17" y="-56" width="34" height="10" rx="2" fill="#1a1428" stroke-width="5"/>
 <path d="M-24 -14H24" stroke="#ffd23f" stroke-width="5"/></g>`;
  function quill(w = 300, vb = null, o = {}) {
    const id = uid('qu'), perch = o.perch !== false, pot = o.pot !== false;
    vb = vb || (perch ? '0 0 300 430' : '0 58 300 296');
    const BODY = 'M78 236C70 196 92 160 128 148C162 138 196 150 210 180C222 206 220 240 200 262C178 282 140 288 112 278C94 272 82 256 78 236Z';
    const HEAD = 'M160 150C150 124 158 96 184 86C208 78 232 90 238 114C242 132 236 148 222 156C204 166 174 166 160 150Z';
    const BEAK = 'M228 108C248 104 268 110 284 124C268 128 250 130 232 132Z';
    const TAIL = 'M96 262L36 300L44 284L26 284L46 270L30 262L82 244Z';
    const WING = 'M104 186C132 170 170 178 192 204C200 212 204 220 210 228C196 252 170 262 126 262L76 262C76 230 84 202 104 186Z';
    const potX = 240, potY = perch ? 338 : 342;
    const books = perch ? `
 <path d="M30 380H262L268 420H24Z" fill="#7a2a3a" stroke-width="7"/><path d="M180 380H262L268 420H176Z" fill="#521a28" stroke="none"/><path d="M30 380H262L268 420H24Z" fill="none" stroke-width="7"/>
 <path d="M44 392H250M44 408H250" stroke="#ffd23f" stroke-width="4"/>
 <path d="M48 338H240L246 380H42Z" fill="#2c4a6a" stroke-width="7"/><path d="M170 338H240L246 380H166Z" fill="#1d3249" stroke="none"/><path d="M48 338H240L246 380H42Z" fill="none" stroke-width="7"/>
 <path d="M62 350H226" stroke="#e8dcc0" stroke-width="4"/><path d="M62 366H226" stroke="#e8dcc0" stroke-width="2.5"/>` : '';
    return fit(vb, w, `<defs>${HT(id + 'd', 1.3, 5.5, '#000')}
<clipPath id="${id}b"><path d="${BODY}"/></clipPath><clipPath id="${id}h"><path d="${HEAD}"/></clipPath><clipPath id="${id}w"><path d="${WING}"/></clipPath><clipPath id="${id}k"><path d="${BEAK}"/></clipPath></defs>
<ellipse cx="150" cy="${perch ? 422 : 344}" rx="${perch ? 130 : 96}" ry="7" fill="${OUT}" opacity=".55"/>
<g stroke="${OUT}" stroke-linejoin="round" stroke-linecap="round">
 ${books}
 <path d="M126 276L122 334M156 278L160 334" stroke-width="11"/><path d="M126 276L122 334M156 278L160 334" stroke="#3b3550" stroke-width="5"/>
 <path d="M104 338L122 332L138 340M140 338L160 332L176 340" fill="none" stroke-width="8"/><path d="M104 338L122 332L138 340M140 338L160 332L176 340" fill="none" stroke="#3b3550" stroke-width="3.5"/>
 <path d="${TAIL}" fill="${CROW.shade}" stroke-width="6"/><path d="M80 252L40 280" stroke="${CROW.hi}" stroke-width="2.5"/>
 <path d="${BODY}" fill="${CROW.base}" stroke-width="7"/>
 <g clip-path="url(#${id}b)" stroke="none">
  <path d="M170 150C224 176 226 256 186 290H120C176 264 196 214 170 150Z" fill="${CROW.shade}"/>
  <path d="M170 150C224 176 226 256 186 290H120C176 264 196 214 170 150Z" fill="url(#${id}d)" opacity=".5"/>
  <path d="M208 186C220 214 214 244 194 264" fill="none" stroke="#ff8a50" stroke-width="5"/>
  <path d="M90 214C96 188 112 168 136 158" fill="none" stroke="${CROW.hi}" stroke-width="5"/>
 </g>
 <path d="${BODY}" fill="none" stroke-width="7"/>
 <path d="M176 214q-8 6-16 0M168 236q-8 6-16 0M186 238q-8 6-16 0" fill="none" stroke="${CROW.hi}" stroke-width="2.5"/>
 <path d="${WING}" fill="${CROW.mid}" stroke-width="7"/>
 <g clip-path="url(#${id}w)" stroke="none">
  <path d="M60 232C110 236 160 232 230 196V280H60Z" fill="${CROW.shade}"/><path d="M60 232C110 236 160 232 230 196V280H60Z" fill="url(#${id}d)" opacity=".45"/>
  <path d="M112 186C140 178 168 184 186 200" fill="none" stroke="${CROW.sheen}" stroke-width="4" opacity=".8"/>
 </g>
 <path d="${WING}" fill="none" stroke-width="7"/>
 <path d="M96 222Q130 214 170 224M92 240Q124 236 150 246" fill="none" stroke="${CROW.hi}" stroke-width="2.5"/>
 ${pot ? inkPot(potX, potY, .9) : ''}
 ${quillPen(potX - 2, potY - 52, .95, 20)}
 <path d="M200 222C214 220 238 230 250 242C256 250 252 258 244 256C246 264 238 268 232 262C226 268 216 264 218 256C206 256 196 244 200 222Z" fill="${CROW.mid}" stroke-width="5"/>
 <path d="M226 240Q238 244 244 252M216 244Q226 250 230 260" fill="none" stroke="${CROW.hi}" stroke-width="2.5"/>
 <path d="${HEAD}" fill="${CROW.base}" stroke-width="7"/>
 <g clip-path="url(#${id}h)" stroke="none">
  <path d="M156 140C184 156 216 156 246 134V170H156Z" fill="${CROW.shade}"/><path d="M156 140C184 156 216 156 246 134V170H156Z" fill="url(#${id}d)" opacity=".5"/>
  <path d="M234 102C240 118 238 134 230 146" fill="none" stroke="#ff8a50" stroke-width="5"/>
  <path d="M168 116C170 102 178 92 190 88" fill="none" stroke="${CROW.sheen}" stroke-width="5" opacity=".85"/>
 </g>
 <path d="${HEAD}" fill="none" stroke-width="7"/>
 <path d="M166 92L152 78L172 84L168 70L184 84Z" fill="${CROW.base}" stroke-width="4.5"/>
 <path d="${BEAK}" fill="#3a3448" stroke-width="6"/>
 <g clip-path="url(#${id}k)" stroke="none"><path d="M228 120H290V134H228Z" fill="#1d1928"/><path d="M236 112C252 110 264 114 274 120" fill="none" stroke="#8a84a8" stroke-width="3"/></g>
 <path d="${BEAK}" fill="none" stroke-width="6"/><path d="M232 122L266 123" stroke-width="3"/>
 <circle cx="206" cy="112" r="11" fill="#dfe6f2" stroke-width="4"/><circle cx="208" cy="113" r="4.5" fill="${OUT}" stroke="none"/>
 <path d="M194 107H220" stroke-width="5"/>
 <circle cx="206" cy="112" r="17" fill="none" stroke="#ffd23f" stroke-width="4"/><circle cx="206" cy="112" r="17" fill="none" stroke="${OUT}" stroke-width="1.5"/>
 <path d="M196 102Q200 98 206 97" stroke="#fff" stroke-width="2.5" fill="none" opacity=".8"/>
 <path d="M200 128C192 150 196 176 186 198" fill="none" stroke="#ffd23f" stroke-width="2.2"/>
</g>`);
  }

  /* ---------- crab legs for the Rampage monster (Rory, 2 Dec 2026: "crab legs, definitely crab legs") ----------
     Three a side, jointed, in the claws' orange; they stand him on the street in place of the sea foam, so he scuttles
     instead of hopping. pose: 'stand' (all down), 'a' and 'b' (every other leg lifted, in turn: the scuttle), 'tuck'
     (folded up under him, in the air). The tips meet the ground at y 470, where the foam's foot was, so nothing that
     places him has to move. */
  const LEGS = [ // the left side, back to front: hip, knee, tip, and colour / shade; the right side mirrors about x 260
    { h: [168, 390], k: [70, 336], t: [40, 462], c: ['#b8431f', '#8a2e14'] },
    { h: [178, 404], k: [100, 366], t: [80, 467], c: ['#d0502c', '#9c3618'] },
    { h: [190, 418], k: [136, 394], t: [122, 470], c: ['#e8603a', '#b8431f'] },
  ];
  const LIFT = { a: [[0, 2], [1]], b: [[1], [0, 2]] };
  function crabLegs(pose) {
    const at = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const pt = p => `${f1(p[0])} ${f1(p[1])}`;
    const up = LIFT[pose] || [[], []];
    let out = `<ellipse cx="260" cy="471" rx="${pose === 'tuck' ? 150 : 238}" ry="11" fill="${OUT}" opacity=".35" stroke="none"/>`;
    for (let i = 0; i < 3; i++) for (const side of [0, 1]) {
      const L = LEGS[i], mir = q => side ? [520 - q[0], q[1]] : q.slice();
      const h = mir(L.h); let k = mir(L.k), t = mir(L.t);
      if (pose === 'tuck') { k = [h[0] + (k[0] - h[0]) * .78, k[1] - 34]; t = [h[0] + (t[0] - h[0]) * .42, h[1] + 30]; }
      else if (up[side].includes(i)) { k = [k[0], k[1] - 18]; t = [t[0] + (side ? -10 : 10), t[1] - 30]; }
      const dx = t[0] - k[0], dy = t[1] - k[1], len = Math.hypot(dx, dy), n = [-dy / len, dx / len];
      const off = (q, d) => [q[0] + n[0] * d, q[1] + n[1] * d];
      const low = `M${pt(off(k, 15))}L${pt(off(at(k, t, .8), 7))}L${pt(t)}L${pt(off(at(k, t, .8), -7))}L${pt(off(k, -15))}Z`, m = at(k, t, .8);
      const ux = k[0] - h[0], uy = k[1] - h[1], ul = Math.hypot(ux, uy), un = [-uy / ul, ux / ul];
      out += `<path d="M${pt(h)}L${pt(k)}" fill="none" stroke-width="44"/><path d="M${pt(h)}L${pt(k)}" fill="none" stroke="${L.c[0]}" stroke-width="32"/>
 <path d="M${pt(at(h, k, .3))}L${pt(at(h, k, .85))}" fill="none" stroke="${L.c[1]}" stroke-width="9" transform="translate(${f1(un[0] * (side ? -9 : 9))} ${f1(un[1] * (side ? -9 : 9))})"/>
 ${i === 2 ? `<path d="M${pt(at(h, k, .35))}L${pt(at(h, k, .8))}" fill="none" stroke="#ffa070" stroke-width="5" transform="translate(${f1(un[0] * (side ? 8 : -8))} ${f1(un[1] * (side ? 8 : -8))})"/>` : ''}
 <path d="${low}" fill="${L.c[0]}" stroke="none"/>
 <path d="M${pt(off(m, 7))}L${pt(t)}L${pt(off(m, -7))}Z" fill="#3a1410" stroke="none"/>
 <path d="${low}" fill="none" stroke-width="5"/>
 <path d="M${pt(off(at(k, t, .3), 12))}l${f1(n[0] * 8 + dx / len * 5)} ${f1(n[1] * 8 + dy / len * 5)}M${pt(off(at(k, t, .55), 9))}l${f1(n[0] * 7 + dx / len * 5)} ${f1(n[1] * 7 + dy / len * 5)}" fill="none" stroke-width="3.5"/>
 <circle cx="${f1(k[0])}" cy="${f1(k[1])}" r="15" fill="${L.c[1]}" stroke-width="5"/>`;
    }
    return out;
  }

  /* ---------- the kaiju (palette per monster) ---------- */
  function kaiju(id, P, legs) {
    const SHELL = 'M70 250C80 150 160 80 260 72C360 80 440 150 452 250C420 236 380 232 350 244H170C140 232 100 236 70 250Z';
    // on crab legs his trunk ends in a rounded underside above them, in place of a trunk standing in the foam
    const TORSO = legs ? 'M150 240C140 320 146 384 158 418C196 448 324 448 362 418C374 384 380 320 370 240Z' : 'M150 240C140 320 150 400 160 470H360C370 400 380 320 370 240Z';
    const HEAD = 'M190 236C196 196 230 182 260 182C290 182 324 196 330 236C334 268 312 296 260 300C208 296 186 268 190 236Z';
    return `<defs>${HT(id + 'd', 1.7, 7)}<clipPath id="${id}s"><path d="${SHELL}"/></clipPath><clipPath id="${id}t"><path d="${TORSO}"/></clipPath><clipPath id="${id}h"><path d="${HEAD}"/></clipPath>
 <radialGradient id="${id}g"><stop offset="0" stop-color="${P.glow}" stop-opacity=".85"/><stop offset="1" stop-color="#ffd23f" stop-opacity="0"/></radialGradient>
 <radialGradient id="${id}m"><stop offset="0" stop-color="#ffb347"/><stop offset="1" stop-color="#c2311d"/></radialGradient></defs>
 <g stroke="${OUT}" stroke-linejoin="round" stroke-linecap="round"><!--A-->${legs ? crabLegs(legs) : ''}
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
  <path d="${legs ? 'M192 320H328M190 360H330M194 398H326' : 'M192 320H328M190 360H330M189 400H331M189 440H331'}" stroke-width="4"/>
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
  ${legs ? '' : `<path d="M130 470C140 446 162 440 180 452C192 436 214 438 222 452C236 440 258 442 266 454C280 440 302 442 312 456C328 444 350 448 360 470Z" fill="#cfe9f0" stroke-width="5"/>`}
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
    return relight('sky', `<svg xmlns="http://www.w3.org/2000/svg" class="abs" style="left:0;top:0" width="1180" height="820" viewBox="0 0 1180 820" aria-hidden="true"><defs>${HT(id + 'd', 2.2, 9, '#3a2c5e', 20)}
 <radialGradient id="${id}m" cx=".35" cy=".35"><stop offset="0" stop-color="#fff4d0"/><stop offset="1" stop-color="#e8cf8f"/></radialGradient>
 <linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="1"/></linearGradient>
 <mask id="${id}k"><rect width="1180" height="820" fill="url(#${id}f)"/></mask></defs>
 ${stars(5, LOOK.stars || 70, 1180, 520)}
 <rect width="1180" height="820" fill="url(#${id}d)" mask="url(#${id}k)" opacity=".8"/>
 <g transform="translate(300 372)">${rays(0, 0, 440, 22, '#ffb36b', .07, 9)}</g>
 <circle cx="300" cy="372" r="96" fill="url(#${id}m)" stroke="${OUT}" stroke-width="5"/>
 <path d="M340 285A96 96 0 0 1 320 466A106 106 0 0 0 340 285Z" fill="#c9ae6e"/>
 <circle cx="262" cy="330" r="13" fill="#d9c288"/><circle cx="318" cy="414" r="9" fill="#d9c288"/><circle cx="246" cy="392" r="7" fill="#d9c288"/><circle cx="330" cy="330" r="6" fill="#d9c288"/>${away('sky.moon')}
</svg>`);
  }
  function nightCity() {
    return relight('city', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1180 300" width="1180" height="300" aria-hidden="true">
 ${blocks({ x0: -10, x1: 1190, base: 240, minH: 70, maxH: 170, minW: 60, maxW: 110, fill: '#1d1630', top: '#ff8a50', side: '#140f22', win: '#ffd977', lit: .2, seed: 7 })}
 <path d="M840 240V70L860 36L880 70V240Z" fill="#1d1630" stroke="#ff8a50" stroke-width="2"/>
 <path d="M1010 240V120H1090V100H1100V240" fill="#1d1630"/><path d="M1020 120L1060 56H1120" fill="none" stroke="#2c2348" stroke-width="7"/><path d="M1100 56V96" stroke="#2c2348" stroke-width="3"/>
 <rect y="236" width="1180" height="64" fill="#100c1a"/>
 <path d="M0 258H1180M0 280H1180" stroke="#241c3a" stroke-width="3" stroke-dasharray="44 26"/>
</svg>`);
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
  // legs: a crab-leg pose for Rampage ('stand', 'a', 'b', 'tuck'); left out, he rises from the sea foam as before
  function kaijuSVG(m, part, w, legs) {
    const s = kaiju(uid('k'), palette(m), legs);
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

  /* ---------- the home's atmosphere (brief 11, ruled 2 Dec; built with brief 15's noir home, 3 Dec 2026) ----------
     Lifted from mocks/atmos-make.cjs on main (the layers, CSS and timings Rory saw on the mock), leaving out the
     searchlight, the chip van and the haar, as ruled. Each piece is lit by the LOOK like everything else.
     homeAtmos(vb) -> { sky, city, peeks, props }:
     - sky (the same 1180 x 820 frame as homeSky()): the twinkles, the moon's halo and slow rays, and the gull;
     - city (the same 1180 x 300 frame as nightCity()): window overlays on nightCity()'s own windows (same blocks, seed 7);
     - peeks (Gully's own box, vb): the crew round the bin and Grumblor's eyes, behind the bin; front: Gold in front of it;
     - props (Gully's own box, noir only): our chip-shop sign (a picture, no letters). The home's lights are the moon and it. */
  const sparkle4 = (x, y, r) => `<path d="M${f1(x)} ${f1(y - r)}L${f1(x + r * .25)} ${f1(y - r * .25)}L${f1(x + r)} ${f1(y)}L${f1(x + r * .25)} ${f1(y + r * .25)}L${f1(x)} ${f1(y + r)}L${f1(x - r * .25)} ${f1(y + r * .25)}L${f1(x - r)} ${f1(y)}L${f1(x - r * .25)} ${f1(y - r * .25)}Z"/>`;
  // twinkles only in open sky: never in the logo's or the bubble's box (landscape, and portrait's shifted sky too)
  const ATMOS_KEEPOUT = [[14, 8, 400, 126], [30, 140, 376, 160], [196, 268, 208, 208], [200, 220, 270, 100], [450, 400, 420, 170]];
  function twinkles(n) {
    const r = rng(11); let s = '', k = 0, tries = 0;
    while (k < n && tries++ < 4000) {
      const x = r() * 600, y = r() * 560, q = r();
      if (ATMOS_KEEPOUT.some(([x0, y0, w, h]) => x > x0 - 6 && x < x0 + w + 6 && y > y0 - 6 && y < y0 + h + 6)) continue;
      s += `<g class="tw" style="--d:${f1(-r() * 6)}s;--t:${f1(3.5 + r() * 4)}s">${sparkle4(x, y, 2.6 + q * 3.4)}</g>`; k++;
    }
    return s;
  }
  function moonGlow() {
    let r = '';
    for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, w = .045; r += `<path d="M300 372L${f1(300 + Math.cos(a - w) * 420)} ${f1(372 + Math.sin(a - w) * 420)}L${f1(300 + Math.cos(a + w) * 420)} ${f1(372 + Math.sin(a + w) * 420)}Z"/>`; }
    return `<g class="rays" fill="#ffcf8a" opacity=".05">${r}</g><circle class="halo" cx="300" cy="372" r="150" fill="url(#atHalo)"/>`;
  }
  const gullFly = () => relight('gull', `<g class="gull"><g transform="scale(1.5)" stroke="${OUT}" stroke-linejoin="round" stroke-linecap="round">
 <path class="w2" d="M-2 0Q-8 -14 -2 -24Q6 -16 8 -2Z" fill="#8a91ad" stroke-width="2.5"/>
 <path d="M16 0L28 -5L26 1L29 6Z" fill="#c9cde0" stroke-width="2.5"/>
 <ellipse cx="2" cy="1" rx="17" ry="6.5" fill="#e9ebf2" stroke-width="3"/>
 <circle cx="-15" cy="-2" r="6" fill="#e9ebf2" stroke-width="3"/><path d="M-20 -2L-30 0L-20 2Z" fill="#f2c230" stroke-width="2"/><circle cx="-16" cy="-3.5" r="1.3" fill="${OUT}" stroke="none"/>
 <path class="w1" d="M-4 0Q-2 -18 14 -26Q12 -14 26 -16Q16 -6 10 2Z" fill="#c9cde0" stroke-width="3"/><path d="M14 -26Q12 -14 26 -16L22 -12Q14 -14 15 -22Z" fill="#2c3245" stroke="none"/></g></g>`);
  // nightCity()'s own windows: the same blocks and seed, so a light that changes is a real window of a real building
  function windowSlots() {
    const r = rng(7); let x = -10; const out = [];
    while (x < 1190) {
      const w = Math.round(60 + r() * 50), h = Math.round(70 + r() * 100), y = 240 - h;
      for (let wy = y + 20; wy < 240 - 18; wy += 26) for (let wx = x + 9; wx < x + w - 26; wx += 20) out.push({ x: wx, y: wy, lit: r() < .2 });
      x += w + Math.round(r() * 10);
    }
    return out;
  }
  function winOverlays() {
    const r = rng(19); let s = '';
    windowSlots().forEach(o => { if (o.lit || r() < .25) s += `<rect class="win${o.lit ? ' off' : ''}" x="${o.x}" y="${o.y}" width="9" height="13" fill="${o.lit ? '#1d1630' : '#ffd977'}"/>`; });
    return s;
  }
  const inner = svg => { const open = svg.match(/^<svg[^>]*>/)[0]; return svg.slice(open.length, svg.lastIndexOf('</svg>')); };
  // the crew pop their heads round the bin, ALL AT ONE SCALE (Rory, 3 Dec: "Scales off": the crew were the wrong size next
  // to Gully and the bin). At their true size (the art pass's units) the goat and the golem are bigger than the bin they
  // hide behind, so every head is drawn at CREW_K of it: each comes out about the size of Gully's own head.
  // crop: the head in the drawing's own units; (X, Y): where the crop's top-left sits when shown, in Gully's box;
  // (dx, dy): how far it is moved to hide; flip: he faces left; clipY: a line he hides below (the lid, the street)
  const CREW_K = .62;
  // the crew are off the home for now (Rory, 3 Dec: "Let's just keep gully only for now"): true brings them back
  const CREW_ON_HOME = false;
  const crewHead = (cls, art, [cx, cy, cw, ch], X, Y, dx, dy, flip = false, clipY = 0) => {
    const k = CREW_K, sx = flip ? X + (cx + cw) * k : X - cx * k, sy = Y - cy * k;
    const g = `<g class="peek ${cls}" style="--hx:${f1(sx + dx)}px;--hy:${f1(sy + dy)}px;--sx:${f1(sx)}px;--sy:${f1(sy)}px"><g transform="scale(${flip ? -k : k} ${k})"><clipPath id="c-${cls}"><rect x="${cx}" y="${cy}" width="${cw}" height="${ch}"/></clipPath><g clip-path="url(#c-${cls})">${inner(art)}</g></g></g>`;
    return clipY ? `<clipPath id="cl-${cls}"><rect x="-300" y="-300" width="1000" height="${clipY + 300}"/></clipPath><g clip-path="url(#cl-${cls})">${g}</g>` : g;
  };
  const crewArt = () => ({ gold: relight('crew', gold(420, undefined, { lit: false, shadow: false })), quill: relight('crew', quill(300, undefined, { perch: false, pot: false })), granite: relight('crew', granite(360)) });
  const GOLD_HEAD = [230, -24, 180, 230], QUILL_HEAD = [140, 60, 160, 120], GRANITE_HEAD = [100, 96, 160, 110];
  // our sign: a poke of chips and a fish in neon tube (one chip's tube flickers now and then), on a bracket left of the bin
  function propSign(fid = 'atGlow') {
    const tube = (d, c, core, cls = '') => `<path class="${cls}" d="${d}" fill="none" stroke="${c}" stroke-width="5"/><path class="${cls}" d="${d}" fill="none" stroke="${core}" stroke-width="1.8"/>`;
    const glow = (d, c) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="11" opacity=".75" filter="url(#${fid})"/>`;
    const poke = 'M-6 334H34L28 352H0Z', chips = ['M4 334L0 318', 'M14 334V314'], dead = 'M24 334L28 318', fish = 'M40 336C48 326 64 326 72 336C64 346 48 346 40 336Z', tail = 'M72 336L82 328V344Z';
    return `<g class="light-sign" stroke-linecap="round" stroke-linejoin="round">
 <path d="M-40 292H66M-8 292V304M58 292V304" fill="none" stroke="${OUT}" stroke-width="5"/>
 <rect x="-18" y="302" width="104" height="56" rx="5" fill="#0d0a1f" stroke="${OUT}" stroke-width="4"/>
 ${[poke, ...chips].map(d => glow(d, TOK.pink)).join('')}${[fish, tail].map(d => glow(d, TOK.teal)).join('')}
 ${tube(poke, TOK.pink, TOK.pinkHi)}${chips.map(d => tube(d, TOK.pink, TOK.pinkHi)).join('')}
 <g class="flick">${glow(dead, TOK.pink)}${tube(dead, TOK.pink, TOK.pinkHi)}</g>
 ${tube(fish, TOK.teal, TOK.tealHi)}${tube(tail, TOK.teal, TOK.tealHi)}<circle cx="47" cy="335" r="2" fill="${TOK.tealHi}"/></g>`;
  }
  // o.shop: the home as the shop window (brief 15, 15-2 B): the sign hangs on the alley wall instead (shopHome()), and
  // the wet street is the alley's own (css), so Gully's box has no props
  function homeAtmos(vb = '0 0 400 440', o = {}) {
    const noirOn = LOOK.name === 'noir';
    const sky = relight('sky', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1180 820" width="1180" height="820" aria-hidden="true"><defs>
 <radialGradient id="atHalo"><stop offset=".6" stop-color="#ffe9b0" stop-opacity="0"/><stop offset=".66" stop-color="#ffe9b0" stop-opacity=".55"/><stop offset="1" stop-color="#ffb36b" stop-opacity="0"/></radialGradient>
 <clipPath id="atKeep"><path class="keep" clip-rule="evenodd" d="M-4000 -4000H6000V6000H-4000Z"/></clipPath></defs>
 <g clip-path="url(#atKeep)"><g class="L-stars">${moonGlow()}</g><g class="L-stars" fill="#fff6d8">${twinkles(noirOn ? 14 : 34)}</g><g class="L-gull">${gullFly()}</g></g></svg>`);
    // the town's windows keep clear of the title and the bubble too (js/atmos.js cuts holes in .keep), so on the upright
    // shop window, where the town shows behind the hanging sign, no window lights up inside the sign's box (brief 15)
    const city = relight('city', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1180 300" width="1180" height="300" aria-hidden="true"><defs><clipPath id="atKeepC"><path class="keep" clip-rule="evenodd" d="M-4000 -4000H6000V6000H-4000Z"/></clipPath></defs><g class="L-windows" clip-path="url(#atKeepC)">${winOverlays()}</g></svg>`);
    const C = CREW_ON_HOME ? crewArt() : null;
    const peeks = `<svg class="peeks" xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" aria-hidden="true"><defs><clipPath id="pk"><path d="M-200 -200H700V432H-200Z"/></clipPath></defs>
 <g class="L-eyes eyes" transform="translate(356 214)"><ellipse cx="0" cy="0" rx="40" ry="16" fill="#d8ff6b" opacity=".18"/><g class="lid"><path d="M-22 -3L-6 -6L-8 3L-20 3Z" fill="#d8ff6b"/><path d="M22 -3L6 -6L8 3L20 3Z" fill="#d8ff6b"/></g></g>
 ${CREW_ON_HOME ? `<g class="L-crew" clip-path="url(#pk)">
 ${crewHead('p-gold', C.gold, GOLD_HEAD, 300, 262, -105, 0)}
 ${crewHead('p-quill', C.quill, QUILL_HEAD, 296, 186, 0, 90, false, 262)}
 ${crewHead('p-granite', C.granite, GRANITE_HEAD, 4, 360, 95, 0, true)}
 </g>` : ''}</svg>`;
    const front = !CREW_ON_HOME ? '' : `<svg class="peeks front" xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" aria-hidden="true"><defs><clipPath id="pkF"><path d="M-200 -200H700V436H-200Z"/></clipPath></defs>
 <g class="L-crew" clip-path="url(#pkF)">${crewHead('p-gold-front', C.gold, GOLD_HEAD, 118, 300, 0, 150)}</g></svg>`;
    const props = noirOn && !o.shop ? `<svg class="props" xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" aria-hidden="true"><defs>
 <filter id="atGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter></defs>
 ${propSign()}
 <g stroke-linecap="round" opacity=".8"><path d="M-4 436h14M20 438h8M44 436h12" stroke="${TOK.pinkHi}" stroke-width="3"/></g></svg>` : '';
    return { sky, city, peeks, front, props };
  }

  /* ---------- the home as a noir scene: the shop window (brief 15; Rory's picks 3 Dec 2026 07:19, 15-2 B and 15-3 A) ----------
     The alley on the left (Gold on the roof against the moon, our sign and a lamp on the wall, Gully on his bin, Granite
     behind it); the chip shop on the right, its neon sign over the lit window that holds "This week" and the games.
     title(w): the neon title, in Tilt Neon (Andy Clymer, SIL Open Font Licence 1.1, shipped in fonts/ with its licence,
     never fetched): a sign hanging on two chains, pink and teal tubes, the I in CHIP flickering now and then (css .flickt;
     never in calm or Reduce Motion). One function, so the front page lifts it as it is (ART.title).
     shopHome(): the rest of the scene's pictures, lit by the current LOOK (the home draws them inside withLook('noir')):
     the crew standing, all at one scale (CREW_K of their art-pass size, Rory's "Scales off"), the sign and the lamp.
     Where a crew member's feet are, as a share of the drawing's width from the bottom of its box (+ below, - above), so
     css can stand each on a line: gold 12/420 below, quill 10/300 above, granite 10/360 above. */
  function title(w = 430) {
    const id = uid('tt'), h = Math.round(w * 150 / 460);
    const tube = (x, y, s, txt, c, core) => `<text x="${x}" y="${y}" font-size="${s}" fill="none" stroke="${c}" stroke-width="7" stroke-linejoin="round" opacity=".75" filter="url(#${id}g)">${txt}</text>
 <text x="${x}" y="${y}" font-size="${s}" fill="${core}" stroke="${c}" stroke-width="3" stroke-linejoin="round" paint-order="stroke">${txt}</text>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 150" width="${w}" height="${h}" role="img" aria-label="Gully's Chip Heist" class="title neon"><defs><filter id="${id}g" x="-20%" y="-30%" width="140%" height="160%"><feGaussianBlur stdDeviation="5"/></filter></defs>
 <path d="M60 0V18M400 0V18" stroke="${OUT}" stroke-width="4"/><rect x="6" y="16" width="448" height="128" rx="12" fill="#0b0920" stroke="${OUT}" stroke-width="5"/>
 ${[[20, 30], [440, 30], [20, 130], [440, 130]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#3a3260"/>`).join('')}
 <g font-family="'Tilt Neon', Lexend, sans-serif" font-weight="400" letter-spacing="3">
 ${tube(30, 66, 44, "GULLY'S", TOK.pink, TOK.pinkHi)}
 ${tube(30, 128, 58, 'CH<tspan class="flickt">I</tspan>P HEIST', TOK.teal, TOK.tealHi)}</g></svg>`;
  }
  function shopHome() {
    const C = crewArt(), id = uid('sh');
    // our sign on its bracket (the same drawing as propSign, with a glow of its own)
    const sign = `<svg class="wallsign" xmlns="http://www.w3.org/2000/svg" viewBox="-44 286 134 76" aria-hidden="true"><defs><filter id="${id}g" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter></defs>${propSign(id + 'g')}</svg>`;
    // a lamp on an arm out of the shop's wall, throwing teal light down the alley (the rain falls in its cone)
    const lamp = `<svg class="lampart" xmlns="http://www.w3.org/2000/svg" viewBox="-60 -30 120 110" aria-hidden="true"><defs><radialGradient id="${id}l"><stop offset="0" stop-color="${TOK.tealHi}" stop-opacity=".9"/><stop offset=".3" stop-color="${TOK.teal}" stop-opacity=".45"/><stop offset="1" stop-color="${TOK.teal}" stop-opacity="0"/></radialGradient></defs>
 <circle class="lampglow" cx="0" cy="12" r="50" fill="url(#${id}l)"/>
 <g stroke="${OUT}" stroke-linejoin="round"><path d="M60 -14H0V0" fill="none" stroke-width="6"/><path d="M-15 0h30l-5 12h-20z" fill="${TOK.tealHi}" stroke-width="3.5"/></g></svg>`;
    return { gold: C.gold, quill: C.quill, granite: C.granite, sign, lamp };
  }

  window.ART = { OUT, I, look, withLook, LOOKS, TOK, relight, homeAtmos, title, shopHome, gully, gold, granite, quill, kaijuSVG, KJ, palette, building, TOWN, arenaBack, homeSky, nightCity, logo, bigW, bigL, shield, CARD, burstPath, appIcon, rng };
})();
