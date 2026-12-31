/* Four seasons of weather, nights out in each, and whether a new player can live through the first weeks. */
const fs = require('fs'); let x = fs.readFileSync(__dirname + '/../index.html', 'utf8');
x = x.slice(x.indexOf('<script>\n') + 9, x.lastIndexOf('</script>')); x = x.slice(0, x.indexOf('const SHOPS'));
const stub = "const document={getElementById:()=>({addEventListener(){},textContent:'',set innerHTML(v){}})};const window={};let SHOPS={};function render(){};function link(){return ''}\n";
const body = String.raw`
let bad = 0; const oops = m => { bad++; console.log('PROBLEM', m); };
const reset = o => { State.variables = {}; PASSAGES.StoryInit(); Object.assign(State.variables, { energy: 90, hunger: 90, thirst: 90 }, o); };
const S = {}; for (let r = 0; r < 12; r++) { reset(); let last = '', runs = 0; for (let h = 0; h < 365 * 24; h += 3) { const s = skyAt(h * 60), o = S[s.season] ??= { n: 0, lo: 999, hi: -999, sum: 0, k: {}, chg: 0 }; o.n++; o.sum += s.t; o.lo = Math.min(o.lo, s.t); o.hi = Math.max(o.hi, s.t); o.k[s.k] = (o.k[s.k] || 0) + 1; if (s.k !== last) o.chg++; last = s.k; if (s.k === 'snow' && s.t > 33) oops('warm snow'); if (!SKY_TEXT[s.k] || !SKY_NAME[s.k]) oops('no words for ' + s.k); } }
for (const k in S) { const o = S[k]; console.log(k.padEnd(7), 'low', o.lo, 'mean', Math.round(o.sum / o.n), 'high', o.hi, '| lasts', (o.n * 3 / o.chg).toFixed(1) + 'h |', Object.entries(o.k).sort((a, b) => b[1] - a[1]).map(([w, n]) => w + ' ' + Math.round(n / o.n * 100) + '%').join(' ')); }
const START = { ...START_WEAR }, WINTER = { ...START, outer: 'parka1', upper: 'jumper1', underupper: 'thermal1', legs: 'long1', shoes: 'heavy1', hat: 'beanie1' };
for (const [name, wearIt] of [['starting clothes', START], ['winter clothes', WINTER]]) for (let q = 0; q < 4; q++) for (const area of ['park1', 'home']) {
  let down = 0, cold = 0, sick = 0; const N = 400; for (let i = 0; i < N; i++) { reset({ minutes: (q * 91 + random(1, 86)) * 1440 + 22 * 60, wear: wearIt, area }); const t = State.variables.minutes; place = 'Sleep Rough'; setup.pass(8, true); if (State.variables.collapsed) down++; if (State.variables.chill < -30) cold++; if (State.variables.sickUntil > t) sick++; }
  console.log(('sleeping rough, ' + SEASONS[q] + ', ' + name + (area === 'home' ? ', on the grate' : '')).padEnd(66), 'clinic', Math.round(down / N * 100) + '%', '| shivering', Math.round(cold / N * 100) + '%', '| caught a cold', Math.round(sick / N * 100) + '%');
  if (q === 0 && down) oops('autumn puts people in the clinic'); if (name[0] === 'w' && down / N > .1) oops('winter clothes are not enough');
}
for (let q = 0; q < 4; q++) { let down = 0, soaked = 0, tears = 0; for (let i = 0; i < 300; i++) { reset({ minutes: (q * 91 + random(1, 86)) * 1440 + 10 * 60, wear: q === 1 ? WINTER : START }); place = 'Street'; for (let h = 0; h < 16; h++) { setup.pass(.5); State.variables.thirst = 90; } if (State.variables.collapsed) down++; if (wet() >= 60) soaked++; } console.log(('a day outside, ' + SEASONS[q]).padEnd(30), 'clinic', Math.round(down / 3) + '% | soaked', Math.round(soaked / 3) + '%'); if (down > 9) oops('a day outside is too deadly in ' + SEASONS[q]); }
reset({ wet: 90, chill: -60 }); place = 'Market'; setup.pass(2); if (wet() > 1 || chill() < -10) oops('you never dry off');
for (const e of Object.values(all.events)) if (/^sky/.test(e.id) && !e.sky) oops(e.id + ' lost its weather'); if (all.items.parka1.warm !== 11 || CLEAN.items({ slot: 'outer' }).warm !== 4) oops('warmth is wrong');
for (const id in all.items) if (all.items[id].slot && !WARM[id] && !['genitals', 'glasses'].includes(all.items[id].slot)) oops('no warmth set: ' + id);
for (let i = 0; i < 3000; i++) { reset({ minutes: random(0, 365 * 1440), wet: random(0, 100), chill: random(-100, 100), area: 'docks1' }); place = 'Street'; const t = [skyLine(), skyShort(), forecast(), PASSAGES.Market(), PASSAGES['Sleep Rough'](), skyPaint('back') + skyPaint('ground') + skyPaint('front')].join(' '); if (/undefined|NaN/.test(t)) { oops('broken text: ' + t.match(/.{0,50}(undefined|NaN).{0,30}/)[0]); break; } }
console.log(bad ? bad + ' problems' : 'The weather is fine');
`;
(0, eval)(stub + x + body + '\n}');
