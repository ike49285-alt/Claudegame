/* Whole degrees, week by week: do different students pass, how long does it take, and what do they owe? Also the calendar, and the loan afterwards. */
const fs = require('fs'); let x = fs.readFileSync(__dirname + '/../index.html', 'utf8');
x = x.slice(x.indexOf('<script>\n') + 9, x.lastIndexOf('</script>')); x = x.slice(0, x.indexOf('const SHOPS'));
const stub = "const document={getElementById:()=>({addEventListener(){},textContent:'',set innerHTML(v){}})};const window={};let SHOPS={};function render(){};\n";
const body = String.raw`
function link(l, d, r) { links.push([l, r]); return ''; }
let bad = 0; const oops = m => { bad++; if (bad < 20) console.log('PROBLEM', m); };
const look = p => { links = []; const t = PASSAGES[p] ? PASSAGES[p]() : placeText(p); if (/undefined|NaN/.test(t + links.map(l => l[0]).join() + (State.variables.msg || ''))) oops(p + ' has broken text: ' + (t + State.variables.msg).match(/.{0,60}(undefined|NaN).{0,20}/)?.[0]); return t; };
const press = (p, re) => { look(p); const l = links.find(z => re.test(z[0])); if (l) l[1](); return !!l; };
State.variables = {}; PASSAGES.StoryInit(); if (YEAR.length !== 365 || Object.keys(HOLIDAYS).some(k => !YEAR.some(d => d.feast === k)) || MONTHS.some((m, i) => YEAR.filter(d => d.m === i + 1 && !d.feast).length !== 30)) oops('the calendar is wrong'); if (dateText() !== 'September 1' || weekday()) oops('it does not start on Monday, September 1');
for (let Y = 0; Y < 30; Y++) for (let k = 0; k < 3; k++) { const t = termOf(Y, k), n = termByKey(t.key + 1); if (n.start < t.end) oops('terms overlap'); if (weekdayAt(t.start) || weekdayAt(t.midAt) !== 4 || weekdayAt(t.finals)) oops('term days are wrong'); if (meetings(t, 0) < 17 || meetings(t, 5) < 12) oops('too few classes in ' + t.name); }
for (const id in CAT) { if (!CAT[id].text || !own(SKILLS, CAT[id].skill)) oops('bad course ' + id); if (sections(id, 5).length !== 3) oops('bad sections'); }
const planFor = n => { const u = uni(), t = regTerm(); if (u.key !== t.key) { u.key = t.key; u.cur = []; } const all_ = [...Object.values(CAT).filter(c => c.field === u.major), ...Object.values(CAT).filter(c => c.field === 'core'), ...offered(t.key).map(i => CAT[i]), ...Object.values(CAT).filter(c => own(MAJORS, c.field) && c.field !== u.major)]; let m = 0; for (const c of all_) { if (u.cur.length >= n) break; if (cantTake(c.id) || (c.field === u.major && m >= 2)) continue; const s = sections(c.id, t.key).find(s => !clash(s)); if (s === undefined) continue; if (c.field === u.major) m++; signUp(c.id, s); } };
const KIND = { 'five classes, studies hard': { n: 5, hard: 1 }, 'four classes, studies hard': { n: 4, hard: 1 }, 'four classes, works evenings': { n: 4, hard: 0 }, 'five classes, works evenings': { n: 5, hard: 0 }, 'signs up and never opens a book': { n: 4, skip: 1 } };
for (const name in KIND) { const k = KIND[name], N = 12; let deg = 0, wk = 0, debt = 0, g = 0, out = 0, cr = 0, cash = 0;
  for (let i = 0; i < N; i++) {
    State.variables = {}; PASSAGES.StoryInit(); const v = State.variables; links = []; PASSAGES.Start(); links[i % 10][1](); delete v.pendStory; uni().cur = []; planFor(k.n); place = 'Room'; let w = 0;
    for (; w < 700 && !uni().done && !uni().out; w++) {
      const u = uni(); v.msg = ''; v.collapsed = ''; delete v.loan; v.hurt = 0; const reg = regTerm(); if ((!u.cur.length || u.key !== reg.key) && reg.k !== 1 && !(u.cur.length)) { planFor(k.n); } if (u.bill) { const at = v.minutes; v.minutes = Math.floor(at / 1440) * 1440 + 600; if (!press('Bursar', k.hard ? /more to live on/ : /Sign a student loan/)) oops('cannot sign a loan'); v.minutes = at; }
      const ex = examToday(); if (ex && setup.hourOfDay() < ex.end && !k.skip) { startExam(ex); let n = 0; while (v.exam && n++ < 12) press('Exam', v.exam.left - 45 >= (v.exam.qs.length - v.exam.i - 1) * 30 ? /Take your time/ : /what you know/); place = 'Room'; }
      if (k.skip) { place = 'Room'; inside(() => setup.pass(24, true)); v.energy = v.hunger = v.thirst = 90; } else { look('Room'); if (!press('Room', k.hard ? /study hard/ : /work evenings/)) { if (v.home.locked) { v.home.locked = false; v.home.owed = 0; cr--; } else oops('no way to pass the week'); } if (v.collapsed) { v.collapsed = ''; v.energy = v.hunger = v.thirst = 60; } }
      if (w % 9 === 0) { v.minutes += (setup.hourOfDay() < 10 ? 2 : 0) * 60; look('Registry'); look('Books'); look('area:uni1'); place = 'Room'; }
    }
    if (uni().done) { deg++; wk += (absDay() - RUN_START) / 365; g += gpa(); } if (uni().out) out++; debt += loanTotal(); cash += v.money; const l = lacks(); if (uni().done && (l.credits || l.field || l.core)) oops('a degree with something missing');
  }
  console.log(name.padEnd(34), 'degree', Math.round(deg / N * 100) + '%', '| suspended', Math.round(out / N * 100) + '%', deg ? '| years ' + (wk / deg).toFixed(1) + ' | GPA ' + (g / deg).toFixed(2) : '', '| owes', big(debt / N), '| cash', big(cash / N)); if (/hard/.test(name) && deg < N) oops('a hard-working student should graduate'); if (/never/.test(name) && deg) oops('a degree for nothing');
}
// after the degree: the loan on each plan, earning a graduate's wage, a labor hall wage, or nothing
for (const [name, wage, idr] of [['graduate job, standard plan', 625, 0], ['labor hall, standard plan', 320, 0], ['labor hall, income plan', 320, 1], ['no work, income plan', 0, 1]]) { State.variables = {}; PASSAGES.StoryInit(); const v = State.variables; enroll('law'); uni().cur = []; uni().done = true; uni().loan = { owed: 110000, int: 0, since: absDay(), left: absDay(), plan: idr ? 'idr' : 'std', next: absDay() + 7, missed: 0, earned: 0, who: 0 }; v.money = 100; let paid = 0, y = 0;
  for (; y < 21 && uni().loan; y++) for (let w = 0; w < 52 && uni().loan; w++) { setup.earn(wage); setup.earn(-Math.min(v.money, 135)); const m = v.money; v.minutes += 7 * 1440; tuitionTick(); paid += Math.max(0, m - v.money); if (v.money < 0) oops('the loan took more than they had'); v.money = Math.min(v.money, 900); }
  console.log(name.padEnd(34), 'paid', big(paid), '| still owes', big(loanTotal()), '| after', y, 'years'); if (idr && !wage && paid) oops('the income plan charged somebody with nothing'); if (idr && uni().loan && y > 20) oops('never forgiven'); }
{ State.variables = { uni: { major: 'eng', from: 1, know: 40, passes: 2, sat: 0, read: [0, 0] }, minutes: 9000 }; PASSAGES.StoryInit(); State.variables.uni = { major: 'eng', from: 1, know: 40, passes: 2 }; if (uni().v !== 3 || credits() !== 12 || !uni().cur.length) oops('older saves break'); }
for (const p of WORLD.people.slice(-5)) if (all.people[p.id].age < 21) oops(p.name + ' is too young'); if (all.people.voss1.romance) oops('Voss grades you');
console.log(bad ? bad + ' problems' : 'The university is fine');
`;
(0, eval)(stub + x + body + '\n}');
