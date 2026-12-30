// Plays 8 weeks as different kinds of player, to check that rent is hard but fair.
const fs = require('fs'); let x = fs.readFileSync(__dirname + '/../index.html', 'utf8');
x = x.slice(x.indexOf('<script>\n') + 9, x.lastIndexOf('</script>')); x = x.slice(0, x.indexOf('const SHOPS'));
const stub = `const document={getElementById:()=>({addEventListener(){},textContent:'',set innerHTML(v){}})};const window={};let SHOPS={};function render(){};\n`;
const body = `
function link(l, d, r) { links.push([l, r]); return ''; }
const click = (p, re) => { links = []; PASSAGES[p](); const l = links.find(k => re.test(k[0])); if (l) l[1](); return !!l; };
function life(kind, extra) {
  State.variables = {}; PASSAGES.StoryInit(); const v = State.variables; v.boots = true; v.money = 230; v.minutes = 9 * 60; let lates = 0, wasOwed = false, homeless = 0, worked = 0, sum = 0;
  click('Landlord', /back room/);
  for (let d = 0; d < 56; d++) {
    if (!v.home || v.home.locked) homeless++;
    v.minutes = Math.ceil(v.minutes / 1440) * 1440 - 1080 + (v.minutes % 1440 < 360 ? 0 : 1440); lifeTick(0);   // 6 AM
    const labor = kind === 'labor' ? d % 7 < 5 : kind === 'part time' ? d % 7 < 3 : false;
    if (labor && !(extra && d >= 14 && d < 21)) { const s = v.shifts; v.energy = Math.max(v.energy, 75); setup.dayLabor(); if (v.shifts > s) worked++; } else if (kind !== 'labor') for (let i = 0; i < 4; i++) setup.collectCans();
    setup.earn(-Math.min(v.money, 17)); v.hunger = 65; v.thirst = 70; v.energy = 60; v.hygiene = 80; v.collapsed = ''; delete v.pend;
    if (v.home) { if (v.home.owed && !wasOwed) lates++; if (v.home.owed && v.money >= v.home.owed + 5) click('Landlord', /Pay what|Settle/); else if (v.home.owed && v.minutes % 1440 < 960) click('Landlord', /Fix things/); wasOwed = !!v.home?.owed; }
    if (v.home && !v.home.locked) { setup.pass(8, true); addStress(-14); } else setup.sleepStreet(8);
    v.energy = 90; v.hunger = 60; v.thirst = 60; v.collapsed = ''; v.msg = ''; sum += stress();
  }
  return { homeless, money: v.money + (v.home?.cash || 0), worked, stress: sum / 56 };
}
for (const [k, e] of [['labor'], ['labor', true], ['part time'], ['cans']]) { const r = Array.from({ length: 400 }, () => life(k, e)), avg = f => r.reduce((a, b) => a + f(b), 0) / r.length;
  console.log((k + (e ? ', loses week 3' : '')).padEnd(22), 'keeps the room', Math.round(avg(a => a.homeless ? 0 : 100)) + '%', '| cash after 8 weeks $' + Math.round(avg(a => a.money)), '| shifts a week', (avg(a => a.worked) / 8).toFixed(1), '| stress', Math.round(avg(a => a.stress))); }
// a loan can never run away
State.variables = {}; PASSAGES.StoryInit(); State.variables.minutes = 1300; click('Lender', /Borrow \\$100/); for (let i = 0; i < 60; i++) { State.variables.minutes += 1440; lifeTick(0); } console.log('$100 loan ignored for 60 days:', State.variables.loan.owed);`;
(0, eval)(stub + x + body + '\n}');
