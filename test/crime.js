// Plays 30 days of crime at different skill levels, to check that it pays, and that it costs.
const fs = require('fs'); let x = fs.readFileSync(__dirname + '/../index.html', 'utf8');
x = x.slice(x.indexOf('<script>\n') + 9, x.lastIndexOf('</script>')); x = x.slice(0, x.indexOf('const SHOPS'));
const stub = `const document={getElementById:()=>({addEventListener(){},textContent:'',set innerHTML(v){}})};const window={};let SHOPS={};function render(){};\n`;
const body = `
function link(l, d, r) { links.push([l, r]); return ''; }
const press = (p, re) => { links = []; PASSAGES[p](); const l = links.find(k => re.test(k[0])); if (l) l[1](); return !!l; };
function settle(v, out) { let n = 0; while (n++ < 40) {
  if (v.pend) { const id = v.pend; delete v.pend; startFight(all.foes[id], place); }
  if (v.fight) { fightMove(v.fight.round ? ['punch', 'dodge', 'swing', 'block'][random(0, 3)] : 'start'); n--; if (!v.fight) chase(); continue; }
  if (v.caught) { out.caught++; const c = v.caught.kind; press('Caught', c === 'shop' ? /double|Talk/ : /Run/); continue; }
  if (v.arrest) { out.arrests++; if (!press('Station', /Pay the fine/)) press('Station', /Do the time/); continue; }
  if (v.jail) { out.jail++; press('Jail', /Keep to/); continue; } return; } }
function month(kind, sk, o = {}) {
  State.variables = {}; PASSAGES.StoryInit(); const v = State.variables, out = { caught: 0, arrests: 0, jail: 0, got: 0 }; Object.assign(v, { skills: { stealth: sk, charm: sk, handy: sk, smarts: sk }, money: 100, energy: 85, hunger: 70, thirst: 70, hygiene: 80, stress: 20 }, o); const start = v.money;
  while (v.minutes < 30 * 1440) { const day = setup.day(); v.minutes = (day - 1) * 1440 + (kind === 'house' ? 1360 : 780); v.area = kind === 'house' ? (day % 2 ? 'hill1' : 'glass1') : ['glass1', 'lantern1', 'old1', 'tide1'][day % 4];
    for (const k of ['energy', 'hunger', 'thirst']) v[k] = 85; v.collapsed = ''; v.stress = 25; place = 'Street';
    if (kind === 'pocket') for (let i = 0; i < 3 && setup.day() === day && !v.jail; i++) { place = 'Crime'; press('Crime', /pocket/); settle(v, out); }
    if (kind === 'con') { press('Crime', /sad story/); settle(v, out); } if (kind === 'rob') { press('Crime', /Corner/); settle(v, out); }
    if (kind === 'house') { press('Crime', /break in/); let n = 0; if (v.job) press('House', sk > 20 && carrying('picks1') ? /Pick/ : /windows/); while (v.job && !v.caught && n++ < 12) { if (v.job.noise > v.job.limit * .62 || v.job.took >= 3) { press('House', /Get out/); break; } press('House', /shoes off/) || press('House', n % 2 ? /search/ : /grab/); } settle(v, out); }
    if (!v.jail && setup.day() === day && patrol('Street')) settle(v, out);
    for (const id of hotGoods()) { while (carrying(id)) { v.money += Math.round(all.items[id].value * .5); giveItem(id, -1); } }
    v.minutes = Math.max(v.minutes, day * 1440); for (const k in v.heat || {}) v.heat[k] = Math.max(0, v.heat[k] - 7); }
  out.got = v.money - start; return out; }
for (const kind of ['pocket', 'con', 'rob', 'house']) for (const sk of [0, 40, 80]) { const r = Array.from({ length: 300 }, () => month(kind, sk, { bag: { picks1: 1 }, phys: 30 + sk / 3 })), a = f => r.reduce((n, q) => n + f(q), 0) / r.length;
  console.log(kind.padEnd(7), 'skill', String(sk).padEnd(3), '$' + (a(q => q.got) / 30).toFixed(1).padStart(6), 'a day | caught', a(q => q.caught).toFixed(1), '| arrests', a(q => q.arrests).toFixed(1), '| days in jail', a(q => q.jail).toFixed(1)); }`;
(0, eval)(stub + x + body + '\n}');
