/* =====================================================================
   PAPER DOLLS. One adult figure for everybody, 200 by 440, facing front, with each piece of clothing drawn from the body's own measurements so it fits every build.
   doll(L, D, o): L is a look { skin, hair, style, build, height, shape, beard, age }, D is what they're wearing { slot: 'item id' or 'item id:#hex' }.
   o: { mood, bruise, dirt, makeup, marks, tear: { item id: damage }, eyes }.
   The doll is never bare: with nothing on, it wears an outfit of leaves (leafBriefs, leafTop) that covers what underwear would. Keep it that way, and keep the pose neutral.
   ===================================================================== */
const TINTS = { black: '#23212a', white: '#c9c3ba', grey: '#6f6d75', brown: '#5f4636', red: '#7f3f40', orange: '#94603c', yellow: '#a78a4c', green: '#4c6350', teal: '#3f6a70', blue: '#3d4c6e', violet: '#5d4870', pink: '#96657a' };
/* How each item is drawn. k: the kind of garment, c: its color. Items not listed here use `like`, or the plain one for their slot. */
const DRAWN = {
  beanie1: { k: 'beanie', c: '#4b5a55' }, cap1: { k: 'cap', c: '#5d5347' }, wig1: { k: 'wig', c: '#6d3f35' }, tophat1: { k: 'tophat', c: '#1f1c26' },
  shades1: { k: 'shades', c: '#15131a' }, specs1: { k: 'specs', c: '#a79a85' },
  scarf2: { k: 'beanie', c: '#7c5a2e' }, rain1: { k: 'coat', c: '#8f7a3c', to: 292 }, parka1: { k: 'coat', c: '#4a5a52', to: 250 }, jumper1: { k: 'top', c: '#8b8069', sleeve: 208, neck: 'crew' }, linen1: { k: 'shirt', c: '#b9ae98', sleeve: 150 }, thermal1: { k: 'vest', c: '#a39a8e' }, long1: { k: 'socks', c: '#5a5560', from: 214 }, rubber1: { k: 'boots', c: '#4c5d3f' }, brim1: { k: 'cap', c: '#b09a68' },
  jack1: { k: 'jacket', c: '#46506a', to: 200 }, hood1: { k: 'hoodie', c: '#2b2f3a', to: 206 }, wool1: { k: 'coat', c: '#5b4c40', to: 300 }, leath1: { k: 'jacket', c: '#2a2026', to: 188, collar: 1, shine: 1 }, suit1: { k: 'suit', c: '#30364a', to: 212 }, boa1: { k: 'boa', c: '#7d4458' },
  tee1: { k: 'top', c: '#6c6a70', sleeve: 128, neck: 'crew' }, shirt1: { k: 'shirt', c: '#a9adb5', sleeve: 206 }, black1: { k: 'top', c: '#1f1c26', sleeve: 200, neck: 'scoop', fit: 1 }, crop1: { k: 'top', c: '#8a5560', sleeve: 116, neck: 'scoop', to: 146, fit: 1 }, dress1: { k: 'dress', c: '#35564a', neck: 'strap', to: 292, flare: 9 }, blouse1: { k: 'blouse', c: '#b8a9a4', sleeve: 204 }, waist1: { k: 'waistcoat', c: '#b9b4ac', c2: '#3a3630', sleeve: 168 },
  jeans1: { k: 'trousers', c: '#3a4560', to: 384, ease: 3 }, cargo1: { k: 'trousers', c: '#4d5140', to: 380, ease: 5, pockets: 1 }, tight1: { k: 'trousers', c: '#201f27', to: 380, ease: .8 }, skirt1: { k: 'skirt', c: '#5a3a4a', to: 256, flare: 7 }, shorts1: { k: 'trousers', c: '#74684f', to: 278, ease: 5 }, pleat1: { k: 'skirt', c: '#3b3f55', to: 286, flare: 20, pleats: 1 }, slacks1: { k: 'trousers', c: '#33323d', to: 386, ease: 3.5, crease: 1 },
  vest1: { k: 'vest', c: '#c2bcb2' }, lacetop1: { k: 'vest', c: '#4a2f3d', lace: 1 }, softbra1: { k: 'band', c: '#b59a90' }, bind1: { k: 'binder', c: '#8b8790' }, pad1: { k: 'vest', c: '#575b52', quilt: 1 },
  pants1: { k: 'briefs', c: '#a7a39c' }, laceund1: { k: 'briefs', c: '#4a2f3d', lace: 1 }, boxer1: { k: 'boxers', c: '#7c8aa0' },
  socks1: { k: 'socks', c: '#8a7f70', from: 330 }, tights1: { k: 'socks', c: '#221f29', from: 200, sheer: .86 }, stock1: { k: 'socks', c: '#2a2029', from: 252, sheer: .82, band: 1 },
  shoes1: { k: 'sneakers', c: '#7d7873' }, heavy1: { k: 'boots', c: '#33291f' }, shine1: { k: 'shoes', c: '#241d1c' }, mary1: { k: 'strapped', c: '#3a1f28' }, heels1: { k: 'heels', c: '#5e2636' },
  cup1: { k: 'none' }, belt2: { k: 'belt', c: '#8f949c' }
};
const PLAIN = { hat: 'beanie1', glasses: 'specs1', outer: 'jack1', upper: 'tee1', lower: 'jeans1', underupper: 'vest1', underlower: 'pants1', legs: 'socks1', shoes: 'shoes1', genitals: 'cup1' };
const tone = (hex, f) => '#' + [1, 3, 5].map(i => Math.round(limit(parseInt(hex.slice(i, i + 2), 16) * f, 0, 255)).toString(16).padStart(2, '0')).join('');
const f1 = n => Math.round(n * 10) / 10;

/* ---------- the body, as measurements ---------- */
const FRAMES = { slight: { sh: 35, ch: 26, wa: 22, hi: 27, arm: 6.2, leg: 13 }, average: { sh: 39, ch: 30, wa: 25.5, hi: 30, arm: 7.4, leg: 14.8 }, broad: { sh: 47, ch: 36, wa: 30, hi: 32, arm: 9.6, leg: 16.6 }, heavy: { sh: 44, ch: 37, wa: 40, hi: 40, arm: 10, leg: 18.6 } };
function frame(L) {
  const F = { ...(FRAMES[L.build] || FRAMES.average) }, s = L.shape || ''; if (s === 'curved') { F.sh -= 2.5; F.wa -= 2.5; F.hi += 4; F.leg += 1; F.arm -= .5; } if (s === 'straight') { F.sh += 1.5; F.wa += 1.5; F.hi -= 1.5; } F.curved = s === 'curved'; return F;
}
/* Half the torso's width at a height, by joining up the measurements smoothly. */
const along = (pts, y) => { if (y <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (y <= pts[i][0]) { const [a, b] = [pts[i - 1], pts[i]], t = (y - a[0]) / (b[0] - a[0]), e = t * t * (3 - 2 * t); return a[1] + (b[1] - a[1]) * e; } return pts[pts.length - 1][1]; };
const torsoW = (F, y) => along([[116, F.ch], [132, F.ch + (F.curved ? .5 : -.5)], [166, F.wa], [200, F.hi], [222, F.hi + 1]], y);
const legLine = F => [[200, F.hi * .5 + .5, F.leg + 1], [232, F.hi * .52, F.leg], [296, F.hi * .5, F.leg * .68], [326, F.hi * .5 + .5, F.leg * .72], [378, F.hi * .47, F.leg * .4], [390, F.hi * .47, F.leg * .42]];
const armLine = F => [[97, F.sh - F.arm * .7, F.arm * 1.05], [120, F.sh + 1.5, F.arm], [156, F.sh + 5, F.arm * .82], [172, F.sh + 6, F.arm * .8], [206, F.sh + 5.5, F.arm * .55]];
/* A smooth line through points. */
const curve = P => P.slice(1).map((p, i) => { const a = P[i], z = P[i - 1] || a, n = P[i + 2] || p; return `C${f1(a[0] + (p[0] - z[0]) / 6)} ${f1(a[1] + (p[1] - z[1]) / 6)} ${f1(p[0] - (n[0] - a[0]) / 6)} ${f1(p[1] - (n[1] - a[1]) / 6)} ${f1(p[0])} ${f1(p[1])}`; }).join('');
/* A limb, or anything that wraps one: `ease` is how loose, from and to are heights. side is -1 or 1. */
function limb(line, side, ease = 0, from = line[0][0], to = line[line.length - 1][0], end = 0) {
  const at = y => [along(line.map(p => [p[0], p[1]]), y), along(line.map(p => [p[0], p[2]]), y)], ys = [from, ...line.map(p => p[0]).filter(y => y > from + 3 && y < to - 3), to], out = [], back = [];
  for (const y of ys) { const [x, w] = at(y), g = ease + (y === to ? end : 0); out.push([100 + side * (x + w + g), y]); back.unshift([100 + side * (y > 224 && y < 384 && line.length === 6 ? Math.max(1.3, x - w - g) : x - w - g), y]); }
  return `M${out[0].map(f1).join(' ')}${curve(out)}L${back[0].map(f1).join(' ')}${curve(back)}Z`;
}
const path = (d, fill, x = '') => `<path d="${d}" fill="${fill}"${x}/>`, stroke = (d, c, w = 1.2, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${x}/>`;
/* The front of a top: neckline, shoulders, sides and hem. */
function front(F, o = {}) {
  const g = o.ease ?? 2, to = o.to ?? 204, nx = { crew: 10, scoop: 14, strap: 17, high: 9 }[o.neck || 'crew'], ny = { crew: 82, scoop: 86, strap: 98, high: 80 }[o.neck || 'crew'], nd = { crew: 91, scoop: 106, strap: 113, high: 85 }[o.neck || 'crew'], tip = o.bare ? Math.max(nx + 7, F.sh - 14) : F.sh + g - 1, ty = o.bare ? 92 : 95.5;
  const R = [[F.ch + g, 116]]; for (let y = 130; y < to - 4; y += 14) R.push([torsoW(F, y) + g + (o.boxy ? Math.max(0, F.ch - torsoW(F, y)) * .7 : 0), y]); R.push([torsoW(F, to) + g + (o.boxy ? Math.max(0, F.ch - torsoW(F, to)) * .7 : 0) + (o.flare || 0), to]);
  const r = R.map(([w, y]) => [100 + w, y]), l = R.map(([w, y]) => [100 - w, y]).reverse();
  return `M${100 - nx} ${ny}Q100 ${nd * 2 - ny} ${100 + nx} ${ny}L${f1(100 + tip)} ${ty}Q${f1(100 + F.ch + g + (o.bare ? -2 : 1))} 104 ${f1(r[0][0])} 116${curve(r)}Q100 ${to + (o.hem ?? 4)} ${f1(l[0][0])} ${to}${curve(l)}Q${f1(100 - F.ch - g - (o.bare ? -2 : 1))} 104 ${f1(100 - tip)} ${ty}Z`;
}
const skirtPath = (F, from, to, flare, g = 2) => { const a = torsoW(F, from) + g, h = F.hi + g + 1, b = h + flare; return `M${f1(100 - a)} ${from}Q100 ${from + 3} ${f1(100 + a)} ${from}C${f1(100 + h)} ${from + 14} ${f1(100 + h + flare * .3)} 206 ${f1(100 + b)} ${to}Q100 ${to + 9} ${f1(100 - b)} ${to}C${f1(100 - h - flare * .3)} 206 ${f1(100 - h)} ${from + 14} ${f1(100 - a)} ${from}Z`; };
const legsPair = (F, fill, ease, from, to, end, x = '') => [-1, 1].map(s => path(limb(legLine(F), s, ease, from, to, end), fill, x)).join('');
const sleeves = (F, fill, ease, to, end = 0, x = '') => [-1, 1].map(s => path(limb(armLine(F), s, ease, 95, to, end), fill, x)).join('');
/* Lines that make a sleeve or a trouser leg read as separate from what's next to it. */
const armSeam = (F, c, to) => [-1, 1].map(s => stroke(`M${f1(100 + s * (F.ch + 2.5))} 117L${f1(100 + s * (F.ch + 3))} ${Math.min(to, 150)}`, c, 1.3)).join('');

/* ---------- clothes ---------- */
const GARMENTS = {
  top: (F, c, o) => (o.sleeve ? sleeves(F, tone(c, .9), o.fit ? 1 : 2.6, o.sleeve, o.fit ? 0 : 1.5) : '') + path(front(F, { neck: o.neck, to: o.to || 206, ease: o.fit ? 1.2 : 2.6, boxy: !o.fit }), c) + chestShade(F, c) + armSeam(F, tone(c, .72), o.sleeve || 0),
  shirt: (F, c, o) => sleeves(F, tone(c, .9), 2.6, o.sleeve, .5) + path(front(F, { neck: 'high', to: 210, ease: 3, boxy: 1 }), c) + chestShade(F, c) + armSeam(F, tone(c, .72), 200) + stroke('M100 90V211', tone(c, .72), 1.2) + [104, 124, 144, 164, 184].map(y => `<circle cx="102.6" cy="${y}" r="1.2" fill="${tone(c, .6)}"/>`).join('') + path('M88 80L100 90L93 99L84 86Z', tone(c, 1.12)) + path('M112 80L100 90L107 99L116 86Z', tone(c, 1.12)),
  blouse: (F, c, o) => [-1, 1].map(s => path(limb(armLine(F).map(([y, x, w]) => [y, x, w + (y > 150 && y < 200 ? 4 : 1)]), s, 2, 95, o.sleeve, -1), tone(c, .9))).join('') + path(front(F, { neck: 'high', to: 198, ease: 2.4 }), c) + chestShade(F, c) + armSeam(F, tone(c, .75), 200) + path('M100 91Q86 82 84 92Q88 99 100 93Q112 99 116 92Q114 82 100 91Z', tone(c, 1.13)) + path('M99 93L93 122L99 117L102 95Z', tone(c, 1.08)) + path('M101 93L108 118L102 115Z', tone(c, .97)),
  waistcoat: (F, c, o) => GARMENTS.shirt(F, c, o) + path(front(F, { neck: 'strap', to: 200, ease: 3.2, bare: 1, hem: 12 }), o.c2) + stroke('M100 118V206', tone(o.c2, .6), 1.2) + [130, 148, 166, 184].map(y => `<circle cx="102.8" cy="${y}" r="1.4" fill="#a08a5c"/>`).join(''),
  dress: (F, c, o) => path(skirtPath(F, 160, o.to, o.flare, 1.6), c) + path(front(F, { neck: o.neck, to: 174, ease: 1.6, bare: 1 }), c) + chestShade(F, c) + stroke(`M${f1(100 - F.hi * .4)} 204Q${f1(100 - F.hi * .5)} 250 ${f1(100 - F.hi * .55)} ${o.to - 4}M${f1(100 + F.hi * .35)} 200Q${f1(100 + F.hi * .4)} 246 ${f1(100 + F.hi * .5)} ${o.to - 2}`, tone(c, .76), 1.4),
  trousers: (F, c, o) => { const w = torsoW(F, 180) + 2; return legsPair(F, c, o.ease, 204, o.to, o.ease * .5) + path(`M${f1(100 - w)} 176Q100 180 ${f1(100 + w)} 176C${f1(100 + F.hi + o.ease)} 190 ${f1(100 + F.hi + o.ease + 1)} 200 ${f1(100 + F.hi + o.ease)} 220L101 226H99L${f1(100 - F.hi - o.ease)} 220C${f1(100 - F.hi - o.ease - 1)} 200 ${f1(100 - F.hi - o.ease)} 190 ${f1(100 - w)} 176Z`, c)
    + stroke(`M100 184V${o.to > 300 ? 262 : o.to}`, tone(c, .66), 1.5) + stroke(`M${f1(100 - w + 1)} 181Q100 185 ${f1(100 + w - 1)} 181`, tone(c, .7), 1.2) + stroke(`M${f1(100 - w + 5)} 183Q${f1(100 - w + 8)} 194 ${f1(100 - F.hi)} 198M${f1(100 + w - 5)} 183Q${f1(100 + w - 8)} 194 ${f1(100 + F.hi)} 198`, tone(c, .74), 1.1)
    + (o.pockets ? [-1, 1].map(s => path(`M${f1(100 + s * (F.hi * .52 + 5))} 252h${s * 13}v20h${-s * 13}z`, tone(c, .86))).join('') : '') + (o.crease ? [-1, 1].map(s => stroke(`M${f1(100 + s * F.hi * .52)} 232L${f1(100 + s * F.hi * .48)} 380`, tone(c, 1.25), 1)).join('') : ''); },
  skirt: (F, c, o) => path(skirtPath(F, 174, o.to, o.flare), c) + stroke(`M${f1(100 - torsoW(F, 178) - 1)} 180Q100 184 ${f1(100 + torsoW(F, 178) + 1)} 180`, tone(c, .7), 1.2) + (o.pleats ? [-.75, -.45, -.15, .15, .45, .75].map(t => stroke(`M${f1(100 + t * F.wa)} 184L${f1(100 + t * (F.hi + o.flare))} ${o.to + 4 - Math.abs(t) * 4}`, tone(c, .74), 1.3)).join('') : stroke(`M${f1(100 - F.hi * .5)} 200L${f1(100 - F.hi * .55)} ${o.to}`, tone(c, .78), 1.2)),
  vest: (F, c, o) => path(front(F, { neck: 'strap', to: 196, ease: 1, bare: 1 }), c) + chestShade(F, c) + (o.lace ? laceEdge(F, 194, tone(c, 1.5)) : '') + (o.quilt ? [128, 146, 164, 182].map(y => stroke(`M${f1(100 - torsoW(F, y))} ${y}Q100 ${y + 4} ${f1(100 + torsoW(F, y))} ${y}`, tone(c, .75), 1.2)).join('') : ''),
  band: (F, c) => chestBand(F, c, 112, 134) + stroke(`M${f1(100 - F.ch * .55)} 113L${f1(100 - F.sh * .5)} 91M${f1(100 + F.ch * .55)} 113L${f1(100 + F.sh * .5)} 91`, c, 2.6) + stroke(`M100 116V128`, tone(c, .75), 1),
  binder: (F, c) => path(front(F, { neck: 'scoop', to: 146, ease: .8, bare: 1, hem: 2 }), c) + stroke(`M${f1(100 - torsoW(F, 142))} 142Q100 145 ${f1(100 + torsoW(F, 142))} 142`, tone(c, .75), 1.2),
  briefs: (F, c, o) => path(`M${f1(100 - torsoW(F, 188) - .6)} 188Q100 193 ${f1(100 + torsoW(F, 188) + .6)} 188L${f1(100 + F.hi + 1)} 207Q${f1(100 + F.hi * .4)} 212 106 226H94Q${f1(100 - F.hi * .4)} 212 ${f1(100 - F.hi - 1)} 207Z`, c) + (o.lace ? laceEdge(F, 190, tone(c, 1.5)) : ''),
  boxers: (F, c) => legsPair(F, c, 2.4, 204, 240, 1) + path(`M${f1(100 - torsoW(F, 184) - 1)} 184Q100 188 ${f1(100 + torsoW(F, 184) + 1)} 184L${f1(100 + F.hi + 2.4)} 220L100 226L${f1(100 - F.hi - 2.4)} 220Z`, c) + [-.7, -.35, .35, .7].map(t => stroke(`M${f1(100 + t * F.wa)} 192L${f1(100 + t * F.hi)} 236`, tone(c, 1.25), 1)).join('') + stroke('M100 206V240', tone(c, .7), 1.2) + stroke(`M${f1(100 - torsoW(F, 188))} 189Q100 193 ${f1(100 + torsoW(F, 188))} 189`, tone(c, .7), 2),
  socks: (F, c, o) => legsPair(F, c, .5, o.from, 390, 0, o.sheer ? ` opacity="${o.sheer}"` : '') + (o.from < 210 ? path(`M${f1(100 - torsoW(F, 186) - .5)} 186Q100 190 ${f1(100 + torsoW(F, 186) + .5)} 186L${f1(100 + F.hi + 1.4)} 214L100 228L${f1(100 - F.hi - 1.4)} 214Z`, c, ` opacity="${o.sheer}"`) : '') + (o.band ? legsPair(F, tone(c, .6), 1, o.from, o.from + 9, 0) : ''),
  jacket: (F, c, o) => coat(F, c, o.to, 11) + (o.collar ? path('M86 80L78 92L92 112L96 96Z', tone(c, 1.35)) + path('M114 80L122 92L108 112L104 96Z', tone(c, 1.35)) : path('M88 79L82 88L93 98L97 90Z', tone(c, 1.2)) + path('M112 79L118 88L107 98L103 90Z', tone(c, 1.2))) + (o.shine ? stroke(`M${f1(100 - F.sh + 2)} 104Q${f1(100 - F.sh - 2)} 130 ${f1(100 - F.sh - 3)} 150`, '#6a5a62', 1.8) : ''),
  suit: (F, c, o) => coat(F, c, o.to, 7) + path('M87 80L79 90L85 96L82 100L97 142L98 104Z', tone(c, 1.25)) + path('M113 80L121 90L115 96L118 100L103 142L102 104Z', tone(c, 1.25)) + `<circle cx="93" cy="152" r="1.6" fill="${tone(c, .55)}"/>` + path(`M${f1(100 + F.ch * .4)} 124h9v3h-9z`, '#b9b4ac'),
  coat: (F, c, o) => coat(F, c, o.to, 9, 8) + path('M86 79L76 92L90 122L97 100Z', tone(c, 1.22)) + path('M114 79L124 92L110 122L103 100Z', tone(c, 1.22)) + [140, 162, 184].map(y => `<circle cx="87" cy="${y}" r="2.2" fill="${tone(c, .55)}"/>`).join(''),
  hoodie: (F, c, o) => sleeves(F, tone(c, .9), 4, 208, -1) + path(front(F, { neck: 'crew', to: o.to, ease: 4, boxy: 1 }), c) + chestShade(F, c) + armSeam(F, tone(c, .6), 200) + path('M82 88Q80 70 100 74Q120 70 118 88Q112 104 100 105Q88 104 82 88ZM90 87Q92 97 100 98Q108 97 110 87Q100 93 90 87Z', tone(c, 1.25), ' fill-rule="evenodd"') + stroke('M94 102V120M106 102V117', '#8f8a90', 1.2) + path('M82 172H118L124 196H76Z', tone(c, .84)),
  boa: (F, c) => { let o = ''; for (let i = 0; i <= 26; i++) { const t = i / 26, a = Math.PI * (1.15 + t * -1.3), x = t < .3 ? 100 - 20 - (1 - t / .3) * 6 : t > .7 ? 100 + 20 + (t - .7) / .3 * 6 : 100 - 20 + (t - .3) / .4 * 40, y = t < .3 ? 96 + (1 - t / .3) * 104 : t > .7 ? 96 + (t - .7) / .3 * 84 : 96 + Math.sin((t - .3) / .4 * Math.PI) * -8; o += `<circle cx="${f1(x + (i % 2 ? 2 : -2))}" cy="${f1(y)}" r="${6 + i % 3}" fill="${tone(c, .85 + (i % 3) * .17)}"/>`; } return o; },
  belt: (F, c) => path(`M${f1(100 - torsoW(F, 184) - 1.6)} 183Q100 188 ${f1(100 + torsoW(F, 184) + 1.6)} 183V191Q100 196 ${f1(100 - torsoW(F, 184) - 1.6)} 191Z`, c) + path('M93 191H107L104 226H96Z', tone(c, .86)) + path('M94 186h12v10H94z', tone(c, 1.25)) + stroke('M97 186v-3a3 3 0 0 1 6 0v3', tone(c, 1.3), 1.6) + '<circle cx="100" cy="190.5" r="1.4" fill="#2b2a30"/>',
  none: () => ''
};
const chestShade = (F, c) => F.curved ? stroke(`M${f1(100 - F.ch + 3)} 128Q${f1(100 - F.ch * .5)} 139 98 130M${f1(100 + F.ch - 3)} 128Q${f1(100 + F.ch * .5)} 139 102 130`, tone(c, .78), 1.4) : '';
const laceEdge = (F, y, c) => { let d = ''; const w = torsoW(F, y); for (let x = -w; x < w - 3; x += 6) d += `M${f1(100 + x)} ${y}q3 5 6 0`; return stroke(d, c, 1.1); };
const chestBand = (F, c, a, b) => path(`M${f1(100 - F.ch - .8)} ${a + 3}Q${f1(100 - F.ch * .5)} ${a - 3} 100 ${a + 4}Q${f1(100 + F.ch * .5)} ${a - 3} ${f1(100 + F.ch + .8)} ${a + 3}L${f1(100 + torsoW(F, b) + .8)} ${b}Q100 ${b + 4} ${f1(100 - torsoW(F, b) - .8)} ${b}Z`, c);
/* An open coat: two halves with a gap, so whatever is under it shows. */
function coat(F, c, to, gap, flare = 2) {
  const half = s => { const g = 5, R = [[F.ch + g, 116], [torsoW(F, 140) + g + 1, 140], [torsoW(F, 166) + g + 3, 166], [torsoW(F, 200) + g + 1, 196]]; if (to > 214) R.push([F.hi + g + flare * .6, 240], [F.hi + g + flare, to]); else R.push([torsoW(F, to) + g + 1, to]); const r = R.map(([w, y]) => [100 + s * w, y]); return `M${100 + s * 11} 81L${f1(100 + s * (F.sh + 3.5))} 95Q${f1(100 + s * (F.ch + 7))} 104 ${f1(r[0][0])} 116${curve(r)}L${f1(100 + s * (gap + (to > 214 ? 3 : 1)))} ${to + 2}Q${100 + s * gap} 150 ${100 + s * 7} 92Z`; };
  return sleeves(F, tone(c, .88), 4.4, 208, .6) + path(half(-1), c) + path(half(1), c) + armSeam(F, tone(c, .6), 200) + stroke(`M${100 - gap} 124L${f1(100 - gap - (to > 214 ? 3 : 1))} ${to}`, tone(c, .65), 1.3) + stroke(`M${100 + gap} 124L${f1(100 + gap + (to > 214 ? 3 : 1))} ${to}`, tone(c, .65), 1.3);
}
function shoe(F, k, c) {
  const x = F.hi * .47; return [-1, 1].map(s => { const m = 100 + s * x, t = s * 3; return {
    sneakers: path(`M${f1(m - 8)} 384Q${f1(m)} 378 ${f1(m + 8)} 384L${f1(m + 10 + t)} 400Q${f1(m + t)} 406 ${f1(m - 10 + t)} 400Z`, c) + path(`M${f1(m - 10.5 + t)} 399Q${f1(m + t)} 405 ${f1(m + 10.5 + t)} 399V404Q${f1(m + t)} 409 ${f1(m - 10.5 + t)} 404Z`, '#c2bbb0') + stroke(`M${f1(m - 4)} 387l8 2M${f1(m - 4)} 391l9 2`, '#cfc8bd', 1),
    boots: path(`M${f1(m - 10)} 344Q${f1(m)} 348 ${f1(m + 10)} 344L${f1(m + 10)} 384L${f1(m + 12 + t)} 402Q${f1(m + t)} 408 ${f1(m - 12 + t)} 402L${f1(m - 10)} 384Z`, c) + path(`M${f1(m - 12.5 + t)} 400H${f1(m + 12.5 + t)}V407H${f1(m - 12.5 + t)}Z`, tone(c, .6)) + stroke(`M${f1(m - 4)} 354l8 3M${f1(m - 4)} 363l8 3M${f1(m - 4)} 372l8 3M${f1(m - 4)} 381l8 3`, tone(c, 1.9), 1.2),
    shoes: path(`M${f1(m - 7.5)} 386Q${f1(m)} 381 ${f1(m + 7.5)} 386L${f1(m + 9.5 + t)} 402Q${f1(m + t)} 408 ${f1(m - 9.5 + t)} 402Z`, c) + stroke(`M${f1(m - 3 + t)} 397q4 2 7 0`, tone(c, 2.6), 1.3),
    strapped: path(`M${f1(m - 8.5 + t * .6)} 395Q${f1(m + t)} 390 ${f1(m + 8.5 + t * .6)} 395L${f1(m + 8.5 + t)} 403Q${f1(m + t)} 408 ${f1(m - 8.5 + t)} 403Z`, c) + stroke(`M${f1(m - 7)} 389Q${f1(m)} 393 ${f1(m + 7)} 389`, c, 2.6),
    heels: path(`M${f1(m - 6.5 + t * .4)} 396Q${f1(m + t)} 390 ${f1(m + 6.5 + t * .4)} 396L${f1(m + 6.5 + t)} 409Q${f1(m + t)} 414 ${f1(m - 6.5 + t)} 409Z`, c) + path(`M${f1(m - s * 5 - 1.5)} 392h3l-.6 21h-1.8z`, tone(c, .7)) + stroke(`M${f1(m - 6)} 385Q${f1(m)} 389 ${f1(m + 6)} 385`, c, 2) }[k]; }).join('');
}

/* What the doll wears when the player has nothing on: an outfit made of leaves, so it can't be missed. It covers what plain underwear would. */
const LEAF = '#5f7d4a', leaf = (x, y, s, r, c) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${r}) scale(${s})">${path('M0 -2C4 -5 9 -3 8 3C13 3 15 9 10 12C13 17 8 21 4 19C3 23 1 26 0 29C-1 26 -3 23 -4 19C-8 21 -13 17 -10 12C-15 9 -13 3 -8 3C-9 -3 -4 -5 0 -2Z', c)}${stroke('M0 0V25M0 10L7 6M0 10L-7 6M0 17L6 15M0 17L-6 15', tone(c, .7), 1)}</g>`;
const leafBriefs = F => { const w = torsoW(F, 190), n = Math.ceil(w / 9); let o = GARMENTS.briefs(F, tone(LEAF, .62), {}); for (let i = -n; i <= n; i++) if (i) o += leaf(100 + i * (w - 5) / n, 190, .62, -i * 4, tone(LEAF, i % 2 ? .85 : 1.05)); return o + stroke(`M${f1(100 - w)} 189Q100 195 ${f1(100 + w)} 189`, '#7a6a45', 2.2) + leaf(100, 192, 1.28, 0, tone(LEAF, 1.2)); };
const leafTop = F => { const w = F.ch; return chestBand(F, tone(LEAF, .62), 110, 136) + [-1, 1].map(s => leaf(100 + s * (w - 5), 110, .85, s * -8, tone(LEAF, .85)) + leaf(100 + s * w * .47, 107, 1.12, s * 6, tone(LEAF, 1.1))).join('') + stroke(`M${f1(100 - w)} 113Q100 118 ${f1(100 + w)} 113`, '#7a6a45', 2); };

/* ---------- head ---------- */
const HAIRS = {
  short: c => path('M79 44Q75 14 100 13Q125 14 121 44Q119 33 113 28Q100 34 87 27Q81 33 79 44Z', c) + stroke('M88 20Q98 15 110 19', tone(c, 1.3), 1.5),
  long: c => path('M79 48Q74 13 100 12Q126 13 121 48Q121 34 112 26Q98 38 84 34Q80 40 79 48Z', c) + stroke('M102 15Q92 22 86 32', tone(c, 1.3), 1.5),
  tied: c => path('M80 42Q77 14 100 13.5Q123 14 120 42Q117 27 100 25Q83 27 80 42Z', c) + stroke('M90 18Q88 24 84 31M100 16V24M110 18Q112 24 116 31', tone(c, 1.3), 1.2),
  curls: c => [[82, 40, 7], [79, 30, 8], [85, 20, 9], [96, 15, 9.5], [108, 16, 9.5], [117, 24, 9], [121, 34, 7.5], [119, 43, 6], [92, 24, 8], [106, 24, 8]].map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${tone(c, .9 + (i % 3) * .13)}"/>`).join(''),
  shaved: c => path('M80 40Q78 16 100 15.5Q122 16 120 40Q117 27 100 25Q83 27 80 40Z', c, ' opacity=".6"')
};
const HAIR_BACK = { long: c => path('M78 40Q68 84 73 122Q84 132 92 118L92 70H108L108 118Q116 132 127 122Q132 84 122 40Z', tone(c, .78)), tied: c => `<circle cx="100" cy="9" r="9" fill="${tone(c, .85)}"/>`, curls: c => path('M76 34Q70 60 78 68L122 68Q130 60 124 34Z', tone(c, .78)) };
const HATS = {
  beanie: c => path('M77 35Q75 6 100 6Q125 6 123 35Z', c) + path('M75 30Q100 24 125 30V39Q100 33 75 39Z', tone(c, .8)) + stroke('M88 12Q86 20 86 27M100 9V26M112 12Q114 20 114 27', tone(c, .82), 1.2),
  cap: c => path('M77 32Q74 10 100 9Q128 10 124 32Q100 24 77 32Z', c) + path('M76 31Q100 21 126 31Q128 38 118 37Q100 30 82 37Q73 38 76 31Z', tone(c, .72)),
  tophat: c => path('M83 28L80 -14Q100 -20 120 -14L117 28Z', c) + path('M82 18L81.500 11Q100 6 118.500 11L118 18Q100 13 82 18Z', '#7d4458') + path('M66 29Q100 18 134 29Q132 35 100 32Q68 35 66 29Z', tone(c, 1.25))
};
function face(L, S, o) {
  const m = o.mood || 'neutral', brow = tone(HAIR[L.hair]?.[1] || '#55392c', L.hair === 'white' || L.hair === 'grey' ? .75 : .8), ink = '#241c22', up = { cold: 1.5, neutral: 0, warm: -.8, close: -1.2, hurt: -1 }[m] ?? 0;
  const shut = m === 'hurt', lid = o.makeup ? '#7a4a6b' : tone(S, .8);
  let x = o.bruise > 12 ? `<ellipse cx="109" cy="48" rx="8" ry="6.500" fill="#5b3350" opacity="${o.bruise > 35 ? .6 : .35}"/>` : ''; x += [-1, 1].map(s => { const e = 100 + s * 8.6; return (o.makeup ? path(`M${e - 5} 44.5Q${e} 38 ${e + 5} 44.500Z`, lid, ' opacity=".75"') : '') + (shut && s > 0 ? stroke(`M${e - 3.6} 46.500q3.600 2 7.200 0`, ink, 1.6) : `<ellipse cx="${e}" cy="46" rx="3.7" ry="${m === 'close' ? 2.2 : 2.7}" fill="#e9e2d8"/><circle cx="${e}" cy="46.200" r="2.1" fill="${ink}"/>` + stroke(`M${e - 4.2} 44.800Q${e} ${m === 'cold' ? 43.2 : 42} ${e + 4.2} 44.800`, ink, o.makeup ? 2 : 1.3)) + (o.makeup ? stroke(`M${e + s * 4} 44.500l${s * 2.4} -1.800`, ink, 1.2) : '') + stroke(`M${f1(e - s * 4.6)} ${f1(38.6 + up)}Q${e} ${f1(36.4 - up * .3)} ${f1(e + s * 5)} ${f1(38.4 - up * .4)}`, brow, L.shape === 'curved' ? 1.5 : 2); }).join('');
  x += stroke('M99 50Q97.500 55 101 56', tone(S, .72), 1.3);
  const lip = o.makeup ? '#8f3a48' : tone(S, .66), my = 62; x += stroke({ cold: `M94 ${my + .6}Q100 ${my - 1.4} 106 ${my + .8}`, neutral: `M94.500 ${my}Q100 ${my + 1.2} 105.500 ${my}`, warm: `M93.500 ${my - .8}Q100 ${my + 3.4} 106.500 ${my - .8}`, close: `M92.500 ${my - 1.4}Q100 ${my + 5} 107.500 ${my - 1.4}`, hurt: `M94 ${my + 1}q3 -2 6 0t6 -.500` }[m] || '', lip, o.makeup ? 2.8 : 1.8);
  if ((L.age || 30) >= 52) x += stroke('M88 53Q90 57 88.500 60M112 53Q110 57 111.500 60M83.500 49l-2 1.500M116.500 49l2 1.500M93 32.500h14', tone(S, .78), .9);
  if (L.beard) { const h = tone(HAIR[L.hair]?.[1] || '#55392c', .92); x += L.beard === 'stubble' ? path('M81 52Q82 71 100 73Q118 71 119 52Q115 57 108 57.500Q100 56 92 57.500Q85 57 81 52ZM94 61.500Q100 64.500 106 61.500Q100 60 94 61.500Z', h, ' opacity=".3" fill-rule="evenodd"') : L.beard === 'tache' ? path('M91 60.500Q95 56 100 58Q105 56 109 60.500Q104 61 100 60Q96 61 91 60.500Z', h) : path('M80 48Q80 78 100 82Q120 78 120 48Q117 57 109 57Q100 54.500 91 57Q83 57 80 48ZM93.500 61.500Q100 66 106.500 61.500Q100 59.500 93.500 61.500Z', h, ' fill-rule="evenodd"'); }
  if (o.bruise > 35) x += stroke('M88 58l5 -2.500', '#7c2f33', 1.6) + path('M103 63.500q2 3 1 6', 'none', ' stroke="#7c2f33" stroke-width="1.4"');
  if (o.dirt) x += path('M84 55q5 -3 7 1q-2 4 -6 3zM112 34q5 1 4 4q-4 1 -5 -2z', '#3b322b', ' opacity=".4"');
  return x;
}

/* ---------- ink: small drawings on whatever skin shows ---------- */
const markSpots = F => { const x = F.hi * .5; return { face: [114, 56, .5], neck: [106, 79, .6], chest: [100 - F.ch * .5, 106, .8], arms: [100 + F.sh + 3, 136, .8], hands: [100 + F.sh + 5.5, 214, .5], belly: [112, 164, .8], hips: [100 + F.hi * .7, 182, .7], thighs: [100 - x, 256, 1], calves: [100 + x, 334, .8], feet: [100 - x, 388, .5] }; };
const INK = {
  swallow: 'M-9 -3Q-3 -5 0 0Q4 -7 10 -7Q5 -2 3 2L9 7L2 5L-4 8L-1 3Q-6 2 -9 -3Z', moon: 'M4 -8A8 8 0 1 0 4 8A6.5 6.500 0 1 1 4 -8Z', thorns: 'M-9 0Q-5 -3 0 0T9 0M-6 -1.500l-1 -4M-1 0l1 4M4 1l1 -4M7 1l1 3', moth: 'M0 -5Q-9 -11 -11 -3Q-10 3 -2 2Q-8 6 -4 9Q0 7 0 2Q0 7 4 9Q8 6 2 2Q10 3 11 -3Q9 -11 0 -5Z', lamp: 'M0 10V-4M-3 10h6M-4 -4h8l-1.500 -6h-5zM-8 -7l-3 -1M8 -7l3 -1M0 -12v-3', wave: 'M-10 -4q3 -4 6 0t6 0t6 0M-10 1q3 -4 6 0t6 0t6 0M-10 6q3 -4 6 0t6 0t6 0'
};
function inkOn(F, marks, S) {
  const P = markSpots(F), dark = tone(S, 1)[1] < '6'; return marks.filter(m => P[m.part]).map(m => { const [x, y, s] = P[m.part], own_ = m.kind === 'writing', d = own_ || !INK[m.design] ? 'M-9 -2q2 -4 3 0t3 0t3 -1t3 1t4 -1M-7 4q2 -4 3 0t3 0t4 0t3 -1' : INK[m.design], solid = ['swallow', 'moon', 'moth'].includes(m.design) && !own_, c = own_ ? '#27336b' : dark ? '#15161c' : '#2c3a44'; return `<g transform="translate(${f1(x + (own_ && marks.some(z => z !== m && z.part === m.part) ? -4 : 0))} ${f1(y + (own_ && marks.some(z => z !== m && z.part === m.part) ? 12 : 0))}) scale(${s})" opacity="${own_ ? .35 + (m.fresh || 3) * .2 : .85}">${solid ? path(d, c) : stroke(d, c, 1.6)}</g>`; }).join('');
}
/* Rips, drawn on top of the piece that has them. */
function rips(F, slot, n, S) {
  if (n < 45) return ''; const x = F.hi * .52, spots = { outer: [[100 + F.ch * .75, 146], [100 - F.sh - 4, 150], [100 - F.ch * .7, 178], [100 + F.sh + 4, 120]], upper: [[100 + F.ch * .45, 150], [100 - F.ch * .5, 178], [100 - F.ch * .4, 122], [100 + F.ch * .6, 186]], lower: [[100 - x, 292], [100 + x, 244], [100 + x, 318], [100 - x, 240]] }[slot]; if (!spots) return '';
  return spots.slice(0, n >= 80 ? 4 : 2).map(([a, b], i) => `<g transform="translate(${f1(a)} ${b}) rotate(${i * 47 - 30})">${path('M-7 0L-3 -3L0 -2L3 -4L7 0L4 2L1 4L-2 2.500L-4 3Z', slot === 'lower' ? tone(S, .8) : '#17141b')}${stroke('M-9 -1l3 1M8 1l3 -1', '#cfc8bd', .7)}</g>`).join('');
}

/* ---------- putting it together ---------- */
const drawnAs = spec => { const [id, tint] = String(spec).split(':'), x = all.items[id], d = DRAWN[id] || DRAWN[x?.like] || DRAWN[PLAIN[x?.slot]] || DRAWN.tee1, c = tint || (x?.tint && TINTS[x.tint]) || (DRAWN[id] ? d.c : guessTint(x)) || d.c || '#6c6a70'; return { ...(!DRAWN[id] && !DRAWN[x?.like] ? guessKind(x) || d : d), c: /^#[0-9a-f]{6}$/i.test(c) ? c : '#6c6a70', id }; };
/* Items the player made: read the color and the kind from the name. */
const guessTint = x => { const n = `${x?.name || ''} ${x?.text || ''}`.toLowerCase(), k = Object.keys(TINTS).find(k => new RegExp(`\\b${k}\\b`).test(n)); return k ? TINTS[k] : ''; };
const guessKind = x => { const n = (x?.name || '').toLowerCase(), hit = [[/dress|gown/, 'dress1', 'upper'], [/blouse/, 'blouse1', 'upper'], [/shirt|button/, 'shirt1', 'upper'], [/crop/, 'crop1', 'upper'], [/skirt/, 'skirt1', 'lower'], [/short/, 'shorts1', 'lower'], [/coat|parka/, 'wool1', 'outer'], [/hood/, 'hood1', 'outer'], [/suit|blazer/, 'suit1', 'outer'], [/boot/, 'heavy1', 'shoes'], [/heel/, 'heels1', 'shoes'], [/top hat/, 'tophat1', 'hat'], [/cap/, 'cap1', 'hat'], [/wig/, 'wig1', 'hat'], [/shade|dark|sun/, 'shades1', 'glasses'], [/stocking/, 'stock1', 'legs'], [/tight/, 'tights1', 'legs']].find(([r, , s]) => s === x?.slot && r.test(n)); return hit ? (({ c, ...d }) => d)(DRAWN[hit[1]]) : null; };
function doll(L, D = {}, o = {}) {
  const S = SKIN[L.skin]?.[1] || SKIN.s3[1], F = frame(L), H = HAIR[L.hair]?.[1] || HAIR.brown[1], g = {}; for (const s in D) if (D[s]) g[s] = drawnAs(D[s]);
  const wig = g.hat?.k === 'wig', style = wig ? 'long' : L.style, hair = wig ? g.hat.c : H, put = s => g[s] && GARMENTS[g[s].k] ? GARMENTS[g[s].k](F, g[s].c, g[s]) + rips(F, s, o.tear?.[g[s].id] || 0, S) : '', sh = tone(S, .82), heels = g.shoes?.k === 'heels';
  let x = `<ellipse cx="100" cy="${heels ? 413 : 406}" rx="${F.hi + 14}" ry="5" fill="#000" opacity=".28"/>`;
  if (style !== 'tied' || !g.hat) x += HAIR_BACK[style]?.(hair) || '';
  // skin
  x += [-1, 1].map(s => path(limb(armLine(F), s), tone(S, .95)) + path(`M${f1(100 + s * (F.sh + 5.5 - F.arm * .55))} 204Q${f1(100 + s * (F.sh + 1))} 214 ${f1(100 + s * (F.sh + 2.5))} 224Q${f1(100 + s * (F.sh + 6))} 231 ${f1(100 + s * (F.sh + 9))} 224Q${f1(100 + s * (F.sh + 10))} 212 ${f1(100 + s * (F.sh + 5.5 + F.arm * .55))} 204Z`, tone(S, .95))).join('');
  x += legsPair(F, S, 0, 200, 390, 0) + (g.shoes ? '' : [-1, 1].map(s => path(`M${f1(100 + s * F.hi * .47 - 6)} 386h12l${s > 0 ? 5 : 1} 14q-6 5 -${18} 0l${s > 0 ? -1 : -5} 0z`, S)).join(''));
  x += path('M91 62V80Q91 86 84 88H116Q109 86 109 80V62Z', tone(S, .86)) + path(front(F, { neck: 'high', to: 216, ease: 0, hem: 6 }), S) + stroke('M88 95Q95 99 98 98M112 95Q105 99 102 98', sh, 1.2) + stroke('M100 224V236', sh, 1.2);
  if (o.marks) x += inkOn(F, o.marks, S);
  // underneath, always
  x += put('underlower') || leafBriefs(F); if (!g.underupper && !g.upper && L.shape !== 'straight') x += leafTop(F);
  x += put('genitals') && !g.underlower ? put('genitals') : ''; x += put('legs') + put('underupper');
  if (g.shoes) x += shoe(F, g.shoes.k, g.shoes.c);
  const long = g.upper && ['dress'].includes(g.upper.k), tuck = ['skirt'].includes(g.lower?.k) || ['blouse', 'shirt', 'waistcoat'].includes(g.upper?.k); x += long || tuck ? (long ? put('lower') + put('upper') : put('upper') + put('lower')) : put('lower') + put('upper');
  x += put('outer');
  // head
  x += `<ellipse cx="79.500" cy="48" rx="3.500" ry="6" fill="${sh}"/><ellipse cx="120.500" cy="48" rx="3.500" ry="6" fill="${sh}"/>` + path('M80 40Q79 14 100 14Q121 14 120 40Q121 58 111 68Q105 74 100 74Q95 74 89 68Q79 58 80 40Z', S) + face(L, S, o);
  x += (HAIRS[style] || HAIRS.short)(hair); if (g.glasses) x += [-1, 1].map(s => g.glasses.k === 'shades' ? path(`M${100 + s * 2} 41.500H${100 + s * 17}Q${100 + s * 18} 52.500 ${100 + s * 10} 53Q${100 + s * 2.5} 53 ${100 + s * 2} 41.500Z`, g.glasses.c) : `<circle cx="${100 + s * 8.8}" cy="46.500" r="6.600" fill="#dfe6ea" fill-opacity=".12" stroke="${g.glasses.c}" stroke-width="1.500"/>`).join('') + stroke('M97.500 45.500q2.500 -1.500 5 0', g.glasses.c, 1.5);
  if (g.hat && !wig) x += (HATS[g.hat.k] || HATS.beanie)(g.hat.c);
  return x;
}
/* As a picture. part: 'full' or 'bust'. */
const dollPic = (x, part = 'full', name = '') => `<svg class="doll ${part}" viewBox="${part === 'bust' ? '48 -4 104 118' : '30 -22 140 442'}" role="img" aria-label="${esc(name)}">${x}</svg>`;

/* ---------- who wears what ---------- */
const LOOKS = {      // skin hair style build shape beard : clothes
  oona: ['s2 white tied slight', { outer: 'wool1:#6a4b3c', upper: 'blouse1:#a9a294', lower: 'slacks1', shoes: 'shine1', hat: 'cap1:#2f3b52' }], teodor: ['s3 brown short broad straight beard', { upper: 'waist1', lower: 'cargo1:#6b5a45', shoes: 'heavy1' }], wren: ['s5 plum curls slight', { upper: 'crop1:#a78a4c', lower: 'cargo1:#4f5f73', shoes: 'shoes1' }],
  halloran: ['s1 grey short average straight', { outer: 'suit1:#3a3d48', upper: 'shirt1', lower: 'slacks1:#3a3d48', shoes: 'shine1' }], juno: ['s4 black shaved average curved', { upper: 'black1:#23404a', lower: 'tight1:#23404a', shoes: 'heavy1' }], abel: ['s6 black short average straight stubble', { outer: 'jack1:#4b4660', upper: 'tee1:#4f8189', lower: 'slacks1:#4f8189', shoes: 'shoes1' }],
  posy: ['s2 white curls slight curved', { outer: 'suit1:#6a3a48', upper: 'blouse1', lower: 'pleat1:#3b2f3b', legs: 'tights1', shoes: 'mary1', glasses: 'specs1' }], mikkel: ['s1 grey short heavy straight beard', { outer: 'wool1:#3d4a45', upper: 'shirt1:#7b6a55', lower: 'cargo1', shoes: 'heavy1' }], dee: ['s4 brown tied broad curved', { upper: 'tee1:#a78a4c', lower: 'jeans1', shoes: 'shoes1' }],
  lio: ['s3 teal shaved slight', { outer: 'hood1:#4c5a4c', lower: 'jeans1', shoes: 'heavy1', glasses: 'specs1' }], cal: ['s2 brown short slight straight stubble', { outer: 'jack1:#5f584c', upper: 'tee1', lower: 'jeans1', shoes: 'shoes1' }], desmond: ['s5 black short broad straight tache', { outer: 'suit1:#4a3b34', upper: 'shirt1:#8d8a7a', lower: 'slacks1', shoes: 'shine1' }],
  ruiz: ['s4 black short broad straight', { outer: 'jack1:#7a5a34', upper: 'tee1:#3a3f4a', lower: 'cargo1', shoes: 'heavy1', hat: 'beanie1:#3a3a44' }], marlon: ['s6 black shaved broad straight beard', { outer: 'hood1:#5a3036', lower: 'jeans1:#2b2f3d', shoes: 'shoes1' }],
  steps1: ['s2 black short average straight', { outer: 'wool1:#26242c', upper: 'shirt1:#5f5d66', lower: 'slacks1', shoes: 'shine1', hat: 'cap1:#26242c' }], yard1: ['s3 brown short broad straight stubble', { outer: 'jack1:#2f3b52', upper: 'shirt1:#6f7a88', lower: 'slacks1', shoes: 'heavy1', hat: 'cap1:#2f3b52' }], collect1: ['s1 blond short average straight', { outer: 'leath1', upper: 'black1', lower: 'slacks1', shoes: 'shine1' }],
  driver1: ['s2 grey shaved broad straight', { upper: 'waist1', lower: 'slacks1', shoes: 'shine1' }], spar1: ['s5 black tied average curved', { upper: 'crop1:#7f3f40', lower: 'shorts1:#23212a', shoes: 'shoes1' }], ring1: ['s3 brown short average straight', { lower: 'shorts1:#7f3f40', shoes: 'heavy1' }], cut1: ['s2 black short broad straight tache', { outer: 'suit1:#23212a', upper: 'shirt1', lower: 'slacks1:#23212a', shoes: 'shine1' }],
  mark1: ['s3 brown short average', { outer: 'wool1:#7a6a50', upper: 'shirt1', lower: 'slacks1', shoes: 'shine1' }], cell1: ['s4 black shaved heavy straight', { upper: 'tee1:#8a5a34', lower: 'slacks1:#8a5a34', shoes: 'shoes1' }], nightman1: ['s1 grey short heavy straight', { outer: 'jack1:#3b4238', upper: 'shirt1:#8a8d7a', lower: 'cargo1', shoes: 'heavy1' }],
  pike1: ['s1 grey short average straight', { outer: 'wool1:#4a4038', upper: 'waist1', lower: 'slacks1', shoes: 'shine1', glasses: 'specs1' }], joss2: ['s3 brown curls slight straight stubble', { outer: 'jack1:#6a5a3a', upper: 'tee1:#7f3f40', lower: 'jeans1', shoes: 'shoes1' }],
  porter2: ['s2 red short broad straight beard', { upper: 'waist1:#c9c3ba', lower: 'cargo1:#4f5f63', shoes: 'heavy1' }], boxer2: ['s6 black short slight straight', { outer: 'hood1:#6f6d75', lower: 'shorts1:#23212a', legs: 'socks1:#c9c3ba', shoes: 'shoes1' }], coat2: ['s3 black short heavy straight beard', { outer: 'wool1:#2b2a33', upper: 'tee1:#4a4750', lower: 'cargo1:#2f2e36', shoes: 'heavy1', hat: 'beanie1' }],
  guard2: ['s1 brown short average straight', { outer: 'jack1:#23212a', upper: 'shirt1:#7a869a', lower: 'slacks1:#23212a', shoes: 'heavy1' }], bottle2: ['s2 blond long slight', { outer: 'jack1:#6a4b3c', upper: 'tee1:#7a4a6b', lower: 'jeans1', shoes: 'shoes1' }], twin2: ['s4 brown curls broad straight', { upper: 'tee1:#4c6350', lower: 'jeans1', shoes: 'shoes1' }]
};
const readLook = t => { const [skin, hair, style, build, shape, beard] = t.split(' '); return { skin, hair, style, build, shape: SHAPES[shape] ? shape : '', beard: BEARDS[beard] ? beard : '' }; };
/* Somebody without a look of their own gets one from their id, so it's the same every time. */
const seeded = id => { let n = 7; for (const c of String(id)) n = (n * 31 + c.charCodeAt(0)) >>> 0; const pick = a => { n = (n * 1103515245 + 12345) >>> 0; return a[(n >>> 8) % a.length]; }; return [{ skin: pick(Object.keys(SKIN)), hair: pick(['black', 'brown', 'red', 'blond', 'grey']), style: pick(Object.keys(STYLES)), build: pick(Object.keys(BUILDS)), shape: pick(['', 'straight']), beard: '' }, { outer: pick(['jack1', 'hood1', 'wool1', 'leath1']) + ':' + pick(Object.values(COATS)), upper: 'tee1', lower: pick(['jeans1', 'cargo1', 'slacks1']), shoes: pick(['shoes1', 'heavy1']) }]; };
/* A person from the cast: their coat color goes on whatever outer layer they wear. */
const personDress = p => { const d = { outer: 'jack1', upper: 'shirt1', lower: 'slacks1', shoes: 'shine1' }; for (const s in p.dress || {}) if (p.dress[s]) d[s] = p.dress[s] === 'none' ? '' : p.dress[s]; if (d.outer && !d.outer.includes(':')) d.outer += ':' + (COATS[p.look.coat] || COATS.slate); return d; };
const dollOf = (p, o = {}) => doll({ ...p.look, age: p.age }, personDress(p), o);
const someone = id => { const s = LOOKS[id] || LOOKS[STRANGERS.find(x => x.foe === id)?.id]; return s ? [{ ...readLook(s[0]), age: STRANGERS.find(x => x.id === id || x.foe === id)?.age }, s[1]] : seeded(id); };
const strangerDoll = (id, o) => doll(...someone(id), o);
/* The player, as they are right now. `modest` leaves on everything but coats, hats and shoes, for scenes. */
function myDoll(o = {}) {
  const v = State.variables, d = { ...wear() }; for (const s of o.off || []) if (['outer', 'hat', 'glasses', 'shoes'].includes(s)) delete d[s];
  const covered = !!(d.lower || all.items[d.upper]?.full || d.underlower); if (covered && d.genitals) delete d.genitals;
  return doll({ shape: '', beard: '', ...me() }, d, { mood: hurt() > 45 ? 'hurt' : stress() > 70 ? 'cold' : stress() < 18 ? 'warm' : 'neutral', bruise: hurt(), dirt: (v.hygiene ?? 50) < 22, makeup: madeUp(), tear: v.tear, marks: skin().filter(m => partShows(m.part)), ...o });
}
/* Who the player is face to face with right now, as [doll, look]. */
function facing() {
  const v = State.variables, p = personAt(place); if (p) return [dollOf(p, { mood: mood(p) }), p.look];
  if (place === 'Fight' && v.fight) { const f = v.fight; return [strangerDoll(f.foe.id, { mood: f.foe.wants === 'spar' ? 'warm' : f.nerve < 30 ? 'neutral' : 'cold', bruise: (1 - f.foeHp / f.foe.hp) * 70 })]; }
  if (place === 'After' && v.after) return [strangerDoll(v.after.id, { mood: 'neutral', bruise: v.after.how === 'win' ? 55 : 10 })];
  if (place === 'Meet' && v.meet) return [strangerDoll(v.meet.id, { mood: v.meet.temper >= TALK.warm ? 'close' : v.meet.temper >= 25 ? 'warm' : v.meet.temper < 0 ? 'cold' : 'neutral' })];
  if (place === 'Close' && v.close) { const c = v.close, q = all.people[c.who], o = { mood: c.ease < 35 ? 'neutral' : 'close' }; return q ? [dollOf(q, o), q.look] : c.data?.id ? [strangerDoll(c.data.id, o)] : null; }
  if (place === 'Struggle' && v.str && all.people[v.str.who]) { const q = all.people[v.str.who]; return [dollOf(q, { mood: 'close' }), q.look]; }
  if (place === 'Play' && v.play && all.people[v.play.who]) { const q = all.people[v.play.who]; return [dollOf(q, { mood: 'close' }), q.look]; }
  return null;
}
/* Standing in the scenery: x is the middle, scale 1 is about 40 units tall. */
const standing = (pic, x, scale, L = {}) => { const k = scale * .165 * ({ small: .93, tall: 1.06 }[L.height] || 1); return `<g transform="translate(${f1(x - 100 * k)} ${f1(264 - 408 * k)}) scale(${k.toFixed(3)})">${pic}</g>`; };
