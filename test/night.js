// Plays 30 nights of dancing and sex work at three levels, to check pay, stress and risk.
const fs = require('fs'); let x = fs.readFileSync(__dirname + '/../index.html', 'utf8');
x = x.slice(x.indexOf('<script>\n') + 9, x.lastIndexOf('</script>')); x = x.slice(0, x.indexOf('const SHOPS'));
const stub = `const document={getElementById:()=>({addEventListener(){},textContent:'',set innerHTML(v){}})};const window={};let SHOPS={};function render(){};\n`;
const body = `
function link(l, d, r) { links.push([l, r, d]); return ''; }
const press = (p, re) => { links = []; PASSAGES[p](); const l = links.find(k => re.test(k[0])); if (l) { l[1](); if (['Club'].includes(p) && !State.variables.goTo) place = l[2]; delete State.variables.goTo; } return !!l; };
function run(kind, sk, fit, locked) {
  const long = /long/.test(kind), at = /bar/.test(kind) ? 'bar' : /busk/.test(kind) ? 'busk' : 'club'; if (/dance/.test(kind)) kind = 'dance';
  State.variables = {}; PASSAGES.StoryInit(); const v = State.variables, out = { bad: 0, arrests: 0, ill: 0, stress: 0 }; const all_ = Object.fromEntries(Object.keys(SKILLS).map(k => [k, sk]));
  Object.assign(v, { skills: { ...all_ }, money: 0, phys: 30 + sk / 3, club: { in: 1 }, area: 'lantern1', stress: 20 }); if (fit) { v.bag = {}; for (const id of ['tophat1', 'shades1', 'boa1', 'dress1', 'stock1', 'heels1']) { giveItem(id, 1); wearItem(id); } }
  if (locked) { giveItem('belt2', 1); wearItem('belt2'); }
  for (let d = 1; d <= 30; d++) { v.minutes = d * 1440 + 1260; Object.assign(v, { energy: 85, hunger: 75, thirst: 75, hygiene: 90, hurt: 0, collapsed: '' }); if (v.ill) { out.ill++; delete v.ill; v.money -= 20; } place = 'Club';
    if (kind === 'dance') { out.songs = out.songs || 0; delete v.priv; v.showLimit = fit ? 'all' : 'under'; if (at === 'busk') { v.area = 'old1'; v.minutes -= 540; } startShow(at); let n = 0, m = 0; const stop = long ? 199 : 20;
      while (v.show && n++ < 300) { const s = v.show; if (s.ev) { out.turns = (out.turns || 0) + 1; links = []; PASSAGES.Stage(); links[random(0, links.length - 1)][1](); if (v.pend) { delete v.pend; out.bad++; } continue; }
        if (s.n >= stop || v.energy < 12) { out.songs += s.n; press('Stage', /Finish/); break; }
        const W = { slow: 0, fast: 1, close: 2 }; links = []; PASSAGES.Stage(); if (m++ % 4 === 2 && links.some(l => /Lose a/.test(l[0]))) press('Stage', /Lose a/); else links[s.run > 3 && s.last === s.want ? (W[s.want] + 1) % 3 : W[s.want]][1](); }
      if (place === 'Private') { out.priv = (out.priv || 0) + 1; n = 0; while (place === 'Private' && n++ < 25) press('Private', /Hands|Say no|slow/) ; } delete v.client; v.area = 'lantern1'; }
    else for (let i = 0; i < 7 && (trade().tonight || 0) < 3 && !v.jail; i++) { place = kind === 'house' ? 'Club' : 'Row'; press(place, /Sit at|Wait/); let n = 0; while (n++ < 6) {
      for (let z = 0; v.close && z < 60; z++) { links = []; PASSAGES.Close(); const c = v.close, fade = links.find(l => /Turn the lamp/.test(l[0])), l = c.ev ? links.slice(0, 1) : fade && c.n > 7 ? [fade] : links.filter(l => !/fade out|Stop here/.test(l[0])); l[random(0, l.length - 1)][1](); }
      if (v.client?.stage === 'unpaid') { links = []; PASSAGES.Client(); links[random(0, 2)][1](); }
      delete v.after; delete v.pendMoment;
      if (v.pend) { const id = v.pend; delete v.pend; startFight(all.foes[id], 'Street'); } if (v.fight) { out.bad++; let m = 0; while (v.fight && m++ < 80) fightMove(v.fight.round ? ['punch', 'dodge', 'swing'][random(0, 2)] : 'run'); }
      if (v.caught) { out.bad++; press('Caught', /Talk/); } if (v.arrest) { out.arrests++; press('Station', /Pay/) || press('Station', /work it off/) || press('Station', /time/); } while (v.jail) press('Jail', /Keep/);
      if (v.client) { if (v.client.stage) press('Client', /Hold/); else press('Client', v.client.hunch ? /Say no/ : /Say yes/); } else break; } }
    out.stress += stress(); out.des = (out.des || 0) + desire(); if (!locked) v.desire = 20; v.stress = Math.max(0, (v.stress ?? 15) - 15); }
  out.got = v.money; out.dance = skill('dance'); return out; }
for (const [k, fit, locked] of [['dance'], ['dance', 1], ['dance long'], ['dance long', 1], ['dance bar'], ['dance bar', 1], ['dance busk'], ['street'], ['street', 1], ['house'], ['house', 1], ['street', 0, 1], ['house', 0, 1]]) for (const sk of [0, 40, 80]) { const r = Array.from({ length: 200 }, () => run(k, sk, fit, locked)), a = f => r.reduce((n, q) => n + f(q), 0) / r.length;
  console.log((k + (fit ? ', dressed up' : '') + (locked ? ', locked' : '')).padEnd(19), 'skill', String(sk).padEnd(3), '$' + (a(q => q.got) / 30).toFixed(0).padStart(4), 'a night | stress', a(q => q.stress / 30).toFixed(0).padStart(3), '| trouble', a(q => q.bad).toFixed(1), '| arrests', a(q => q.arrests).toFixed(1), '| ill', a(q => q.ill).toFixed(1), /dance/.test(k) ? '| minutes ' + a(q => q.songs / 30).toFixed(1) + ' happenings ' + a(q => q.turns / 30).toFixed(1) + ' private ' + a(q => (q.priv || 0) / 30).toFixed(2) + ' skill now ' + a(q => q.dance).toFixed(0) : locked ? '| arousal ' + a(q => q.des / 30).toFixed(0) : ''); }`;
const odds = `
{ let yes = 0, sum = 0; const N = 20000; for (let i = 0; i < N; i++) { State.variables = {}; PASSAGES.StoryInit(); const v = State.variables; giveItem('belt2', 1); wearItem('belt2'); setNpc('dom1', { dating: true }); v.likes = { dom1: 60 }; v.lock.key = 'dom1'; links = []; showPerson(all.people.dom1); const l = links.find(k => /Ask for the key/.test(k[0])); sum += +l[0].match(/(\\d+)% yes/)[1]; l[1](); if (v.lock.key === 'me') yes++; }
  console.log('asking for the key: shown', (sum / N).toFixed(1) + '% on average, came true', (yes / N * 100).toFixed(1) + '%'); }`;
(0, eval)(stub + x + body + odds + '\n}');
