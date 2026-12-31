/* Twelve weeks of different students: do they pass, and can they pay? */
const fs = require('fs'); let x = fs.readFileSync(__dirname + '/../index.html', 'utf8');
x = x.slice(x.indexOf('<script>\n') + 9, x.lastIndexOf('</script>')); x = x.slice(0, x.indexOf('const SHOPS'));
const stub = "const document={getElementById:()=>({addEventListener(){},textContent:'',set innerHTML(v){}})};const window={};let SHOPS={};function render(){};\n";
const body = String.raw`
function link(l, d, r) { links.push([l, r]); return ''; }
let bad = 0; const oops = m => { bad++; if (bad < 20) console.log('PROBLEM', m); };
const press = (p, re) => { links = []; const t = PASSAGES[p] ? PASSAGES[p]() : placeText(p); if (/undefined|NaN/.test(t + links.map(l => l[0]).join())) oops(p + ' has broken text'); const l = links.find(z => re.test(z[0])); if (l) l[1](); return !!l; };
const KIND = { 'every lecture, studies twice, shifts at weekends': { hear: 1, study: 2, work: 'end' }, 'every lecture, studies once, works evenings': { hear: 1, study: 1, work: 'eve' }, 'half the lectures, works evenings': { hear: .5, study: 0, work: 'eve' }, 'never goes': { hear: 0, study: 0, work: 'eve' }, 'cheats': { hear: .3, study: 0, work: 'eve', cheat: 1 }, 'does nothing at all': { hear: 0, study: 0, work: '' } };
for (const name in KIND) { const k = KIND[name], N = 120, g = {}; let deg = 0, off = 0, lock = 0, cash = 0, pass = 0, voided = 0;
  for (let i = 0; i < N; i++) {
    State.variables = {}; PASSAGES.StoryInit(); const v = State.variables; links = []; PASSAGES.Start(); links[random(0, 5)][1](); delete v.pendStory; let locked = 0; v.skills = { ...v.skills, stealth: 25 };
    for (let d = 0; d < 84; d++) {
      while (setup.hourOfDay() < 8.4 || setup.hourOfDay() > 21) { place = 'Room'; v.minutes += 30; } v.energy = 85; v.hunger = 60; v.thirst = 80; v.stress = 35; v.hygiene = 80; v.collapsed = ''; place = 'area:uni1';
      if (v.uni.result?.caught) voided++; const had = v.uni.passes; press('area:uni1', /canteen/); while (setup.hourOfDay() < 9 ) v.minutes += 10;
      if (examIn() === 0 && !v.uni.done && !v.uni.out && k.hear > 0) { if (press('area:uni1', /sit the exam/)) { let n = 0; while (v.exam && n++ < 9) press('Exam', k.cheat ? /paper next to you/ : v.exam.left - 55 >= (4 - v.exam.i) * 30 ? /Take your time/ : /what you know/); if (n > 8) oops('the exam never ends'); if (v.uni.result?.caught) g.void = (g.void || 0) + 1; } else oops('no way into the exam'); }
      else if (Math.random() < k.hear) press('area:uni1', /lecture/);
      place = 'place:lib1'; for (let s = 0; s < k.study; s++) press('place:lib1', /^Study/); if (k.work === 'eve' && weekday() < 5 && d % 2 || k.work === 'end' && weekday() > 4) { setup.earn(32); inside(() => setup.pass(4)); } setup.earn(-Math.min(v.money, 5));
      place = 'Bursar'; const h = v.home; if (setup.day() % 7 === 0 || h.owed) { const at = v.minutes; v.minutes = Math.floor(at / 1440) * 1440 + 600; press('Bursar', /^Pay what you owe/); v.minutes = at; } if (h.locked) locked = 1; if (v.uni.last && v.uni.passes !== had) g[v.uni.last] = (g[v.uni.last] || 0) + 1;
      place = 'Room'; inside(() => setup.pass(1)); v.minutes = (Math.floor(v.minutes / 1440) + (setup.hourOfDay() < 8 && d ? 0 : 1)) * 1440 + 500; setup.pass(.1); v.msg = '';
    }
    if (v.uni.done) deg++; if (v.uni.out) off++; lock += locked; cash += v.money + v.home.cash; pass += v.uni.passes;
  }
  console.log(name.padEnd(50), 'passed', (pass / N).toFixed(1), '| degree', Math.round(deg / N * 100) + '%', '| thrown out', Math.round(off / N * 100) + '%', '| locked out of halls', Math.round(lock / N * 100) + '%', '| cash', Math.round(cash / N), JSON.stringify(g));
}
for (const p of WORLD.people.slice(-5)) { const c = all.people[p.id]; if (c.age < 21) oops(c.name + ' is too young'); } if (all.people.voss1.romance) oops('Voss grades you');
console.log(bad ? bad + ' problems' : 'The university is fine');
`;
(0, eval)(stub + x + body + '\n}');
