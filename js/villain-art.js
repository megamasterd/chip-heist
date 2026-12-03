/* Villain Files' drawings (brief 12), leaning into the noir look (Rory, 3 Dec: noir for the whole game, as a later pass;
   Villain Files first, from the noir study, mocks/noir-art.js and briefs/pending/noir-art-study.md on main).
   No colour is written into a drawing. Every shape carries a class (k-...), and css/files.css gives each class a colour or
   a light from the shared tokens (--night, --panel, --pink, --teal, --sodium, --shade, --fog ... the study's names). So the
   whole-game pass re-lights Villain Files by changing tokens, never by redrawing. VART.relight({ pink: '#...' }) sets
   tokens on the page for a quick try.
   - The light, as the study rules it: a pink key light from a sign (up and to the left), a teal rim from behind, hard
     shadow shapes in deep indigo with ink hatching inside the deepest, spot blacks. Gold stays gold.
   - The pigeon from the Harbour Authority is the Imposter's (IMP_ART.pigeon), Grumblor is the game's kaiju (ART.kaijuSVG),
     and Gold is the crew's (ART.gold): their own colours come from art.js until the whole-game pass gives art.js a light
     option. The mugshot's light (the key wash, the blind shadows and the rim) falls over them here.
   - The Haar (sea fog) and the cat on the bin lid are drawn here, in the noir light, with their colours as classes.
   No words are drawn into the pictures except the case number on the mugshot board. */
(function () {
  let uidN = 0;
  const uid = p => `${p}${++uidN}`;

  // put one of the game's own <svg> drawings at x, y, w wide, inside another svg
  function place(svg, x, y, w) {
    const vb = (svg.match(/viewBox="([^"]+)"/) || [])[1];
    const [, , vw, vh] = (vb || '0 0 100 100').split(/[\s,]+/).map(Number);
    const h = Math.round(w * vh / vw);
    return svg.replace(/<svg\b([^>]*)>/, (m, attrs) => `<svg${attrs.replace(/\s(width|height|x|y)="[^"]*"/g, '')} x="${x}" y="${y}" width="${w}" height="${h}">`);
  }
  // ink hatching for the deepest shadows (the study: 2.6 wide, about 38 degrees, 9 apart); the lines are k-ink
  const HATCH = id => `<pattern id="${id}" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)"><path class="k-inkline" d="M0 4.5H9" stroke-width="2.6"/></pattern>`;

  /* ---------- the Haar: a bank of sea fog with something in it ---------- */
  function haar(w = 220) {
    const id = uid('hr');
    const BANK = 'M22 150C4 132 10 106 36 100C26 70 52 50 80 58C88 30 122 22 142 42C166 26 200 40 198 70C222 78 226 110 206 124C218 142 202 160 180 156Z';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 230 180" width="${w}" height="${Math.round(w * 180 / 230)}" aria-hidden="true">
<defs><clipPath id="${id}"><path d="${BANK}"/></clipPath>${HATCH(id + 'x')}</defs>
<g class="k-ink" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
<path class="k-fogwisp" d="M8 164Q40 150 70 162T132 160T196 164" fill="none" stroke-width="6"/>
<path class="k-fog" d="${BANK}"/>
<g clip-path="url(#${id})" stroke="none">
 <path class="k-shade" d="M0 116Q70 100 130 124T240 112V190H0Z"/>
 <path d="M120 128Q170 118 240 108V190H120Z" fill="url(#${id}x)" opacity=".55"/>
 <path class="k-fog-hi" d="M30 92Q60 50 110 52Q150 50 170 66Q120 60 84 76Q54 88 30 92Z"/>
 <path class="k-keyline" d="M36 100C26 70 52 50 80 58C88 30 122 22 142 42" fill="none" stroke-width="6"/>
 <path class="k-rimline" d="M198 70C222 78 226 110 206 124C218 142 202 160 180 156" fill="none" stroke-width="5"/>
</g>
<path d="${BANK}" fill="none" stroke-width="5"/>
<path class="k-fogline" d="M54 92Q70 84 84 90M120 86Q138 78 156 88" fill="none" stroke-width="4"/>
<ellipse class="k-eye" cx="82" cy="102" rx="15" ry="10"/><ellipse class="k-eye" cx="146" cy="102" rx="15" ry="10"/>
<circle class="k-inkfill" cx="86" cy="104" r="4.5" stroke="none"/><circle class="k-inkfill" cx="150" cy="104" r="4.5" stroke="none"/>
<path class="k-inkfill" d="M74 128Q114 150 158 128"/><path class="k-fog-hi" d="M84 132L90 140L96 134L102 142L108 135L114 143L120 135L126 142L132 134L138 140L146 132" stroke-width="2"/>
<path class="k-fogwisp" d="M204 112Q222 118 226 134M30 104Q12 98 6 84" fill="none" stroke-width="5"/>
</g></svg>`;
  }

  /* ---------- the cat on the bin lid: a spot-black shape, lit pink on top and teal from behind ---------- */
  function cat(w = 220) {
    const id = uid('ct');
    const BODY = 'M70 152Q56 108 82 86Q76 62 96 56L90 24L114 48Q124 44 136 48L156 24L152 58Q170 66 166 90Q186 112 170 152Z';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 230 190" width="${w}" height="${Math.round(w * 190 / 230)}" aria-hidden="true">
<defs><clipPath id="${id}"><path d="${BODY}"/></clipPath>${HATCH(id + 'x')}</defs>
<g class="k-ink" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
<path class="k-lid-lo" d="M30 166H200L192 184H38Z"/><rect class="k-lid" x="24" y="152" width="182" height="18" rx="7"/><rect class="k-lid-lo" x="102" y="142" width="26" height="12" rx="4"/>
<path class="k-keyline" d="M30 154H120" fill="none" stroke-width="3"/>
<path d="M158 150Q204 146 198 104Q194 84 176 88" fill="none" stroke-width="13"/><path class="k-fur" d="M158 150Q204 146 198 104Q194 84 176 88" fill="none" stroke-width="6"/>
<path class="k-fur" d="${BODY}"/>
<g clip-path="url(#${id})" stroke="none">
 <path class="k-shade2" d="M60 120Q120 132 190 104V160H60Z"/>
 <path d="M60 126Q120 138 190 110V160H60Z" fill="url(#${id}x)" opacity=".6"/>
 <path class="k-keyline" d="M90 26L106 50Q124 44 140 50L156 26" fill="none" stroke-width="5"/>
 <path class="k-rimline" d="M152 58Q170 66 166 90Q186 112 170 152" fill="none" stroke-width="5"/>
</g>
<path d="${BODY}" fill="none"/>
<path class="k-earin" d="M96 30L106 46M150 30L142 46" stroke-width="3"/>
<ellipse class="k-cateye" cx="108" cy="76" rx="10" ry="12"/><ellipse class="k-cateye" cx="140" cy="76" rx="10" ry="12"/>
<path d="M108 68V84M140 68V84" stroke-width="4"/>
<path class="k-nose" d="M118 92L124 97L130 92Z" stroke-width="2.5"/><path d="M124 97V101M116 104Q124 108 132 104" fill="none" stroke-width="2.5"/>
<path class="k-whisker" d="M96 96L72 92M96 101L72 104M152 96L176 92M152 101L176 104" stroke-width="2"/>
<path d="M82 152V140M98 152V142M142 152V142M158 152V140" stroke-width="3"/>
</g></svg>`;
  }

  /* ---------- a file still to come: a silhouette under the lamp ---------- */
  const lock = (w = 220) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 180" width="${w}" height="${Math.round(w * 180 / 220)}" aria-hidden="true">
<path class="k-inkfill" d="M58 176Q50 100 110 84Q170 100 162 176Z"/><circle class="k-inkfill" cx="110" cy="62" r="36"/>
<path class="k-rimline" d="M146 40Q150 62 136 84M150 100Q166 120 162 176" fill="none" stroke-width="4"/>
<path class="k-lockmark" d="M98 54Q98 40 110 40Q124 40 124 54Q124 64 112 70V82M112 94V96" fill="none" stroke-width="9" stroke-linecap="round"/></svg>`;

  /* ---------- each villain inside the 220 x 200 mugshot frame ---------- */
  function grumblorM() {
    return ((window.GCH_W && GCH_W.D.monsters) || []).find(x => x.id === 'grumblor') || null;
  }
  const KIND = {
    grumblor: () => { const m = grumblorM(); return m && window.ART ? place(ART.kaijuSVG(m, 'head', 415), -90, -112, 415) : lock(200); },
    pigeon: () => place(IMP_ART.pigeon(160), 36, 8, 160),
    haar: () => place(haar(210), 6, 4, 210),
    cat: () => place(cat(200), 10, -10, 200),
    gold: () => place(ART.gold(260, '250 20 170 160'), -16, 2, 250),
    lock: () => place(lock(200), 10, 6, 200),
  };

  // a week's villain is its Boss (brief 16, 16-11): the mugshot is cropped from the Boss's own drawing (weeks/<id>/boss.js,
  // its "mug" the viewBox round the head, in the kaiju frame's units); a file whose art is "boss:<week id>"
  function bossMug(id) {
    const b = ((window.GCH_WEEKS || {})[id] || {}).boss;
    if (!b || !b.svg) return KIND.lock();
    return place(b.svg.replace(/viewBox="[^"]*"/, `viewBox="${b.mug || '110 0 320 290'}"`), 0, 0, 220);
  }

  // a mugshot, lit noir: the wall and height chart, the villain, the sign's pink key light, blind shadows across, the teal
  // rim from the lamp behind, then the case number on its board
  function mug(kind, caseNo, w = 220) {
    const id = uid('mg');
    const lines = [0, 1, 2, 3, 4].map(i => `<path class="k-chart" d="M0 ${26 + i * 34}H220" stroke-width="2"/>`).join('');
    const blinds = [0, 1, 2, 3, 4, 5].map(i => `<path class="k-blind" d="M${-40 + i * 52} 0L${-10 + i * 52} 0L${110 + i * 52} 200L${80 + i * 52} 200Z"/>`).join('');
    const who = /^boss:/.test(kind) ? bossMug(kind.slice(5)) : (KIND[kind] || KIND.lock)();
    const plate = caseNo == null ? '' : `<rect class="k-plate" x="62" y="170" width="96" height="26" rx="3" stroke-width="3"/><text class="k-platetext" x="110" y="190" text-anchor="middle" font-family="Lexend, sans-serif" font-weight="700" font-size="18" letter-spacing="1">${String(caseNo).padStart(2, '0')}</text>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 200" width="${w}" height="${Math.round(w * 200 / 220)}" class="vf-mugsvg" aria-hidden="true">
<defs><linearGradient id="${id}w" x1="0" y1="0" x2="0" y2="1"><stop class="k-s-top" offset="0"/><stop class="k-s-mid" offset=".6"/><stop class="k-s-low" offset="1"/></linearGradient>
<radialGradient id="${id}k" cx="0" cy="0" r="200" gradientUnits="userSpaceOnUse"><stop class="k-s-key" offset="0"/><stop class="k-s-keyout" offset="1"/></radialGradient></defs>
<rect width="220" height="200" fill="url(#${id}w)"/>${lines}
${who}
<rect class="k-keywash" width="220" height="200" fill="url(#${id}k)"/>
<g class="k-blinds">${blinds}</g>
<path class="k-rimedge" d="M216 0V200" stroke-width="4"/>
${plate}</svg>`;
  }

  // a quick re-light: set tokens on the page (e.g. VART.relight({ pink: '#ff3d9a', teal: '#2fe3d3' }))
  function relight(over, el = document.documentElement) { Object.entries(over || {}).forEach(([k, v]) => el.style.setProperty('--' + k.replace(/[A-Z]/g, c => '-' + c.toLowerCase()), v)); }

  window.VART = { mug, haar, cat, lock, relight, KINDS: Object.keys(KIND) };
})();
