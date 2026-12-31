// Plays 30 nights of dancing and sex work at three levels, to check pay, stress and risk.
const fs = require('fs'); let x = fs.readFileSync(__dirname + '/../index.html', 'utf8');
x = x.slice(x.indexOf('<script>\n') + 9, x.lastIndexOf('</script>')); x = x.slice(0, x.indexOf('const SHOPS'));
const stub = `const document={getElementById:()=>({addEventListener(){},textContent:'',set innerHTML(v){}})};const window={};let SHOPS={};function render(){};\n`;
const body = `
function link(l, d, r) { links.push([l, r, d]); return ''; }
const press = (p, re) => { links = []; PASSAGES[p](); const l = links.find(k => re.test(k[0])); if (l) { l[1](); if (['Club'].includes(p) && !State.variables.goTo) place = l[2]; delete State.variables.goTo; } return !!l; };
function run(kind, sk, fit, locked) {
  State.variables = {}; PASSAGES.StoryInit(); const v = State.variables, out = { bad: 0, arrests: 0, ill: 0, stress: 0 }; const all_ = Object.fromEntries(Object.keys(SKILLS).map(k => [k, sk]));
  Object.assign(v, { skills: { ...all_ }, money: 0, phys: 30 + sk / 3, club: { in: 1 }, area: 'lantern1', stress: 20 }); if (fit) { v.bag = {}; for (const id of ['tophat1', 'shades1', 'boa1', 'dress1', 'stock1', 'heels1']) { giveItem(id, 1); wearItem(id); } }
  if (locked) { giveItem('belt2', 1); wearItem('belt2'); }
  for (let d = 1; d <= 30; d++) { v.minutes = d * 1440 + 1260; Object.assign(v, { energy: 85, hunger: 75, thirst: 75, hygiene: 90, hurt: 0, collapsed: '' }); if (v.ill) { out.ill++; delete v.ill; v.money -= 20; } place = 'Club';
    if (kind === 'dance') { v.showLimit = fit ? 'all' : 'under'; press('Club', /Do a set/); let n = 0; while (v.show && n++ < 20) { const s = v.show, r = s.round; const want = r % 2 ? /Lose a layer/ : sk > 30 && r < 5 ? /Spin/ : r < 3 ? /Pick one/ : /slow/; press('Stage', want) || press('Stage', /slow/); } }
    else for (let i = 0; i < 7 && (trade().tonight || 0) < 3 && !v.jail; i++) { place = kind === 'house' ? 'Club' : 'Row'; press(place, /Sit at|Wait/); let n = 0; while (n++ < 6) {
      if (v.pend) { const id = v.pend; delete v.pend; startFight(all.foes[id], 'Street'); } if (v.fight) { out.bad++; let m = 0; while (v.fight && m++ < 80) fightMove(v.fight.round ? ['punch', 'dodge', 'swing'][random(0, 2)] : 'run'); }
      if (v.caught) { out.bad++; press('Caught', /Talk/); } if (v.arrest) { out.arrests++; press('Station', /Pay/) || press('Station', /work it off/) || press('Station', /time/); } while (v.jail) press('Jail', /Keep/);
      if (v.client) { if (v.client.stage) press('Client', /Hold/); else press('Client', v.client.hunch ? /Say no/ : /Say yes/); } else break; } }
    out.stress += stress(); out.des = (out.des || 0) + desire(); if (!locked) v.desire = 20; v.stress = Math.max(0, (v.stress ?? 15) - 15); }
  out.got = v.money; out.dance = skill('dance'); return out; }
for (const [k, fit, locked] of [['dance'], ['dance', 1], ['street'], ['street', 1], ['house'], ['house', 1], ['street', 0, 1], ['house', 0, 1]]) for (const sk of [0, 40, 80]) { const r = Array.from({ length: 200 }, () => run(k, sk, fit, locked)), a = f => r.reduce((n, q) => n + f(q), 0) / r.length;
  console.log((k + (fit ? ', dressed up' : '') + (locked ? ', locked' : '')).padEnd(19), 'skill', String(sk).padEnd(3), '$' + (a(q => q.got) / 30).toFixed(0).padStart(4), 'a night | stress', a(q => q.stress / 30).toFixed(0).padStart(3), '| trouble', a(q => q.bad).toFixed(1), '| arrests', a(q => q.arrests).toFixed(1), '| ill', a(q => q.ill).toFixed(1), locked ? '| arousal ' + a(q => q.des / 30).toFixed(0) : ''); }`;
const odds = `
{ let yes = 0, sum = 0; const N = 20000; for (let i = 0; i < N; i++) { State.variables = {}; PASSAGES.StoryInit(); const v = State.variables; giveItem('belt2', 1); wearItem('belt2'); setNpc('dom1', { dating: true }); v.likes = { dom1: 60 }; v.lock.key = 'dom1'; links = []; showPerson(all.people.dom1); const l = links.find(k => /Ask for the key/.test(k[0])); sum += +l[0].match(/(\\d+)% yes/)[1]; l[1](); if (v.lock.key === 'me') yes++; }
  console.log('asking for the key: shown', (sum / N).toFixed(1) + '% on average, came true', (yes / N * 100).toFixed(1) + '%'); }`;
(0, eval)(stub + x + body + odds + '\n}');
