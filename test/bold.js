// Plays every dare and every sighting, and checks clothes come back and nothing gets stuck.
const fs = require('fs'); let x = fs.readFileSync(__dirname + '/../index.html', 'utf8');
x = x.slice(x.indexOf('<script>\n') + 9, x.lastIndexOf('</script>')); x = x.slice(0, x.indexOf('const SHOPS'));
const stub = `const document={getElementById:()=>({addEventListener(){},textContent:'',set innerHTML(v){}})};const window={};let SHOPS={};function render(){};\n`;
const body = `
function link(l, d, r) { links.push([l, r]); return ''; }
let bad = 0; const told = new Set(), oops = m => { bad++; if (!told.has(m) && told.size < 25) { told.add(m); console.log('PROBLEM', m); } };
const reset = o => { State.variables = {}; PASSAGES.StoryInit(); Object.assign(State.variables, { boldOK: true, money: 60, energy: 85, hunger: 80, thirst: 80, hygiene: 70, minutes: 1440 * 3 + 1380, bag: { wool1: 1 } }, o); };
const draw = p => { links = []; const t = PASSAGES[p]() + (State.variables.msg || ''); if (/undefined|NaN/.test(t)) oops(p + ' has broken text'); if (!links.length) oops(p + ' is a dead end'); return links; };
const BEST = { clear: 'linger', lights: 'hide', window: 'own', steps: 'hide', crowd: 'own' }, order = Object.keys(DARE_MOVES);
for (const [who, f] of [['reads the street', d => BEST[d.sit]], ['presses anything', () => order[random(0, 4)]], ['just runs', () => 'run']]) for (const over of [0, 30]) {
  const row = []; for (const k of Object.keys(DARES)) { let done = 0, caughtN = 0, n = 0, turns = 0; for (let i = 0; i < 800; i++) {
    reset({ area: DARES[k].at || 'home', skills: { bold: Math.min(100, DARES[k].need + over) } }); const was = JSON.stringify(wear()), v = State.variables; startDare(k, ''); if (!v.dare) oops(k + ' did not start'); if (exposure() === 0 && DARES[k].wear !== 'coat') oops(k + ' leaves them dressed'); let m = 0;
    while (v.dare && m++ < 200) { draw('Dare'); v.msg = ''; dareMove(f(v.dare)); } if (m >= 200) oops(k + ' never ends (' + who + ')'); if (JSON.stringify(wear()) !== was) oops(k + ' does not give the clothes back'); n++; turns += m; if (v.dares?.[k]) done++; if (v.caught) { caughtN++; draw('Caught'); } }
    row.push(k + ' ' + Math.round(done / n * 100) + '%' + (caughtN ? '/' + Math.round(caughtN / n * 100) : '')); }
  console.log((who + ', bold +' + over).padEnd(27), row.join(' | ')); }
for (const k of Object.keys(SIGHTS)) for (let i = 0; i < 60; i++) for (let j = 0; j < 4; j++) { reset({ area: 'lantern1', wear: {}, skills: { bold: 40 } }); State.variables.sight = { k }; place = 'Sight'; draw('Sight')[j][1](); if (place === 'Sight') oops(k + ' goes nowhere'); if (State.variables.caught) { const l = draw('Caught'); l[random(0, l.length - 1)][1](); if (State.variables.caught && !State.variables.arrest) oops('caught does not end'); if (exposure()) oops('still undressed after the police'); } }
// a week of trying: how fast does boldness grow, and does it need the switch
reset({ boldOK: false, wear: {} }); doorCheck(); if (exposure()) oops('went out bare with the switch off');
const grow = []; reset({ wear: {} }); const v = State.variables; for (let day = 1; day <= 21; day++) { v.minutes = 1440 * day + 1380; for (let t = 0; t < 3; t++) { v.wear = {}; place = 'Street'; delete v.bareSince; doorCheck(); if (exposure()) { setup.pass(.5); if (spotted('Street')) { const l = draw('Sight'); l[random(0, 2)][1](); delete v.caught; delete v.arrest; } } } v.energy = v.hunger = v.thirst = 80; v.collapsed = ''; v.msg = ''; if (day % 7 === 0) grow.push('day ' + day + ': ' + Math.round(skill('bold')) + (exposure() ? ' (out)' : '')); }
console.log('trying it every night:', grow.join(', ')); console.log(bad ? bad + ' problems' : 'All fine');`;
(0, eval)(stub + x + body + '\n}');
