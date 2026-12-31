// Plays every stranger and thousands of intimate encounters, and checks what they lead to.
const fs = require('fs'); let x = fs.readFileSync(__dirname + '/../index.html', 'utf8');
x = x.slice(x.indexOf('<script>\n') + 9, x.lastIndexOf('</script>')); x = x.slice(0, x.indexOf('const SHOPS'));
const stub = `const document={getElementById:()=>({addEventListener(){},textContent:'',set innerHTML(v){}})};const window={};let SHOPS={};function render(){};\n`;
const body = `
function link(l, d, r) { links.push([l, r]); return ''; }
let bad = 0; const told = new Set(), oops = m => { bad++; if (!told.has(m) && told.size < 25) { told.add(m); console.log('PROBLEM', m); } };
const reset = o => { State.variables = {}; PASSAGES.StoryInit(); Object.assign(State.variables, { money: 60, energy: 80, hunger: 70, thirst: 70, hygiene: 70, minutes: 1440 * 3 + 720 }, o); };
const draw = p => { links = []; const t = PASSAGES[p](); if (/undefined|NaN|\\\\[object|[{]\\\\w+[}]/.test(t + (State.variables.msg || ''))) oops(p + ' has broken text: ' + (t + '|' + State.variables.msg).match(/.{0,60}(undefined|NaN|\\\\[object|[{]\\\\w+[}]).{0,60}/)[0]); if (!links.length) oops(p + ' is a dead end'); return links; };
const M = { listen: /^(Ask, and l|L)isten/, joke: /^Joke/, kind: /^Be kind/, straight: /^Be straight/, space: /^Give them/ };
// strangers: a careful player reads the clue, a careless one presses anything
for (const [who, charm] of [['careful, new', 0], ['careless, new', 0], ['careful, charming', 60], ['careless, charming', 60]]) {
  let warm = 0, n = 0, fights = 0, left = 0, turns = 0;
  for (const s of STRANGERS) for (let i = 0; i < 250; i++) {
    reset({ skills: { charm } }); if (s.foe) noteFoe(s.foe, { spared: 1 }); talkTo(s, 'Street'); n++; let k = 0;
    while (place === 'Meet' && State.variables.meet && k++ < 60) { State.variables.msg = ''; const l = draw('Meet'), m = State.variables.meet; turns++; let pickd = /careful/.test(who) && l.find(q => M[m.want]?.test(q[0])); if (!pickd) pickd = l[random(0, l.length - 1)]; if (/careful/.test(who) && m.warm) pickd = l[l.length - 1]; pickd[1](); }
    if (k >= 60) oops(s.id + ' never ends'); if (State.variables.fight) fights++; else if ((State.variables.known?.[s.id]?.stage || 0) >= 1) warm++; else left++;
  }
  console.log(who.padEnd(20), 'liked you', (warm / n * 100).toFixed(0) + '%', '| turned into a fight', (fights / n * 100).toFixed(1) + '%', '| nothing came of it', (left / n * 100).toFixed(0) + '%', '| turns', (turns / n).toFixed(1));
}
// every second and third meeting, both ways
for (const s of STRANGERS) for (const yes of [0, 1]) { for (let i = 0; i < 40; i++) { reset({ known: { [s.id]: { stage: 1, day: 1 } } }); talkTo(s, 'Street'); const l = draw('Meet'); if (l.length !== 2) oops(s.id + ' favor has ' + l.length + ' answers'); l[yes ? 0 : 1][1](); if (State.variables.known[s.id].stage !== 2) oops(s.id + ' did not move on'); State.variables.minutes += 2880; State.variables.collapsed = ''; talkTo(s, 'Street'); draw('Meet')[0][1](); if (State.variables.known[s.id].stage !== 3) oops(s.id + ' did not finish'); State.variables.minutes += 2880; talkTo(s, 'Street'); draw('Meet'); } }
// they can all turn up
const seen = {}; for (const a of Object.keys(all.areas)) for (let h = 0; h < 24; h += 3) for (let i = 0; i < 300; i++) { reset({ area: a, minutes: 1440 * 5 + h * 60, foes: Object.fromEntries(STRANGERS.filter(s => s.foe).map(s => [s.foe, { spared: 1 }])), known: Object.fromEntries(STRANGERS.filter(s => s.foe).map(s => [s.id, { stage: 1, day: 1 }])) }); const s = passerby('Street'); if (s) seen[s.id] = 1; }
for (const s of STRANGERS) if (!seen[s.id]) oops(s.id + ' can never turn up');
// being close: read the mood, press anything, or rush it
const K = Object.fromEntries(Object.keys(KINKS).map(k => [k, 2]));
for (const style of ['reads the mood', 'presses anything', 'rushes']) for (const [t, pid] of [['home', 'cass1'], ['client', '']]) {
  let q = 0, n = 0, waits = 0, stops = 0, like0 = 0, len = 0, tips = 0;
  for (let i = 0; i < 2500; i++) {
    reset({ kinks: K, npc: { cass1: { dating: true } }, likes: { cass1: 50 }, club: { in: 1 } }); const v = State.variables, cash = v.money;
    startClose(t === 'home' ? { who: pid, then: t, back: 'Street' } : { name: 'Your client', pro: 'they', then: t, back: 'Club', ease: 40, data: { pay: 20, house: true, kind: 'fine', safe: false } }); let k = 0, last;
    while (place === 'Close' && v.close && k++ < 80) { v.msg = ''; const l = draw('Close'), c = v.close; last = closeScore(c); if (c.ev === 'wait') waits++; const fade = l.find(z => /Turn the lamp/.test(z[0]));
      if (c.ev) { l[random(0, l.length - 1)][1](); if (!v.close) stops++; continue; } if (fade && (c.n > 7 || style === 'rushes')) { fade[1](); break; }
      const want = style === 'rushes' ? 'sure' : c.want, fit = l.filter(z => byName('moves').some(m => z[0].replace(' *', '') === m.name && m.mood === want && m.id !== c.last)); const any = l.filter(z => !/fade out|Stop here/.test(z[0])); (style !== 'presses anything' && fit.length ? fit : any)[random(0, (style !== 'presses anything' && fit.length ? fit : any).length - 1)][1](); }
    if (k >= 80) oops('close never ends (' + style + ')'); q += last; len += k; n++; like0 += liking('cass1') - 50; tips += v.money - cash;
  }
  console.log(style.padEnd(18), t.padEnd(7), 'went', (q / n).toFixed(0), 'of 100 | turns', (len / n).toFixed(1), '| asked to slow down', (waits / n).toFixed(2), '| stopped early', (stops / n * 100).toFixed(0) + '%', t === 'home' ? '| liking +' + (like0 / n).toFixed(1) : '| paid $' + (tips / n).toFixed(0) + ' of $13');
}
// the struggling game: every limit, and the word at every point
{ let n = 0, turns = 0, fun = 0; for (const id of ['ilse1', 'rook1', 'priya1']) for (let i = 0; i < 600; i++) {
  reset({ kinks: { struggle: true } }); startStruggle(id); const ok = State.variables.str.ok = { chase: !!random(0, 1), hold: !!random(0, 1), talk: !!random(0, 1) }; let k = 0;
  draw('Struggle').find(l => /see you try/.test(l[0]))[1](); const stopAt = i % 3 ? 99 : random(1, 7);
  while (State.variables.str && k++ < 60) {
    State.variables.msg = ''; const l = draw('Struggle'), s = State.variables.str, need = STR_CUES[s.cue].need, word = l.find(z => /lamplighter/.test(z[0]));
    if (!word) oops('no way to say the word'); if (need && !ok[need]) oops('off the table, but it happened: ' + s.cue); fun = Math.max(fun, s.fun);
    if (k >= stopAt) { word[1](); if (State.variables.str) oops('the word did not stop it'); break; }
    const m = l.filter(z => !/lamplighter|yourself lose/.test(z[0])); m[random(0, m.length - 1)][1](); turns++;
  }
  n++; if (k >= 60) oops('struggling never ends'); if (/undefined|NaN/.test(State.variables.msg || '')) oops('broken text after struggling: ' + State.variables.msg);
} console.log('struggling'.padEnd(20), 'turns', (turns / n).toFixed(1)); }
console.log(bad ? bad + ' problems' : 'All encounters fine');`;
(0, eval)(stub + x + body + '\n}');
