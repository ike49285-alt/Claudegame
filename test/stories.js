// Checks every built-in story, then plays each one thousands of times with random choices.
const fs = require('fs'); let x = fs.readFileSync(__dirname + '/../index.html', 'utf8');
x = x.slice(x.indexOf('<script>\n') + 9, x.lastIndexOf('</script>')); x = x.slice(0, x.indexOf('const SHOPS'));
const stub = `const document={getElementById:()=>({addEventListener(){},textContent:'',set innerHTML(v){}})};const window={};let SHOPS={};function render(){};\n`;
const body = `
function link(l, d, r) { links.push([l, r]); return ''; }
let bad = 0; const oops = m => { bad++; console.log('PROBLEM', m); };
for (const s of Object.values(all.stories)) {
  const raw = WORLD.stories.find(r => r.id === s.id), ids = new Set(s.scenes.map(x => x.id)), marks = new Set(Object.values(all.stories).flatMap(t => t.scenes.flatMap(x => x.choices.map(c => c.mark))));
  const conds = s.scenes.flatMap(x => [...x.extras.map(e => e.if), ...x.choices.map(c => c.show)]);
  for (const r of raw?.scenes || []) for (const c of r.choices) for (const k of ['next', 'badNext', 'onWin', 'onLose', 'onFlee']) if (c[k] && !ids.has(c[k])) oops(s.name + ': ' + r.id + ' leads to missing scene ' + c[k]);
  for (const c of conds) { if (/mark/.test(c.k) && !marks.has(c.a)) oops(s.name + ': nothing sets the memory "' + c.a + '"'); if (/seen/.test(c.k) && !all.stories[c.a.split(':')[0]]?.scenes.some(x => x.id === c.a.split(':')[1])) oops('unknown scene ' + c.a); if (c.k === 'bond' && !all.people[c.a]) oops('unknown person ' + c.a); }
  for (const x of s.scenes) for (const c of x.choices) for (const f of [c.fx, c.badFx]) { if (f.foe && !all.foes[f.foe]) oops('unknown opponent ' + f.foe); if (f.item && !all.items[f.item]) oops('unknown item ' + f.item); if (f.who && !all.people[f.who]) oops('unknown person ' + f.who); }
  const seen = {}, ends = {}, len = [], paths = new Set(); let stuck = 0;
  for (let i = 0; i < 6000; i++) {
    State.variables = {}; PASSAGES.StoryInit(); const v = State.variables; v.money = 200; v.skills = { charm: 20, stealth: 20, smarts: 20 };
    startStory(s, 'Street'); const path = []; let n = 0;
    while (n++ < 150) {
      if (v.fight) { const f = v.fight; fightMove(f.round ? ['punch', 'dodge', 'block', 'swing', 'run'][random(0, 4)] : 'start'); v.msg = ''; continue; }
      if (v.pend) { const id = v.pend; delete v.pend; startFight(all.foes[id], 'Street'); continue; }
      const t = v.tales[s.id]; if (t.done) break;
      if (v.collapsed) setup.recover(); v.energy = v.hunger = v.thirst = 90; v.hurt = 0;
      if (!v.tale) { const w = sceneOf(s, t.at); v.minutes = Math.max(v.minutes, t.since + w.wait * 1440); while (!isTime(w.when)) v.minutes += 60; const dest = !w.place || w.place === 'outside' || w.place === 'any' ? 'Street' : all.areas[w.place] ? 'area:' + w.place : all.places[w.place] ? 'place:' + w.place : all.people[w.place] ? 'with:' + w.place : w.place; const go = storyFor(dest); if (!go) { stuck++; oops(s.name + ': stuck waiting for ' + w.id); break; } go(); }
      links = []; path.push(v.tale.scene); seen[v.tale.scene] = (seen[v.tale.scene] || 0) + 1; PASSAGES.Story(); links[random(0, links.length - 1)][1](); v.msg = '';
    }
    if (n >= 150) stuck++; ends[v.tales[s.id].done || 'NEVER ENDED'] = (ends[v.tales[s.id].done || 'NEVER ENDED'] || 0) + 1; len.push(path.length); paths.add(path.join('>'));
  }
  for (const id of ids) if (!seen[id]) oops(s.name + ': scene never reached: ' + id);
  if (ends['NEVER ENDED']) oops(s.name + ': did not end ' + ends['NEVER ENDED'] + ' times'); if (ends['The end']) oops(s.name + ': an ending has no name (' + ends['The end'] + ')');
  console.log(s.name + ': ' + s.scenes.length + ' scenes, ' + paths.size + ' different routes, about ' + (len.reduce((a, b) => a + b) / len.length).toFixed(1) + ' scenes each'); console.log(ends);
}
// everyone in the cast can actually be met, and their gifts and places exist (as somebody living in halls)
State.variables.home = { dorm: true };
for (const p of Object.values(all.people)) { if (!p.week.length) oops(p.name + ' is never anywhere'); for (const w of p.week) { if (!own(PLACES, w.place) && !all.places[w.place] && !all.areas[w.place]) oops(p.name + ': unknown place ' + w.place); const pl = all.places[w.place]; let ok = false; for (let m = 0; m < 7 * 1440; m += 30) { State.variables = { minutes: m, home: { dorm: true } }; if (whereIs(p) === w.place && (!pl || isTime(pl.when))) ok = true; } if (!ok) oops(p.name + ' can never be found at ' + w.place + ' (' + w.when + ')'); } for (const i of [...p.loves, ...p.hates]) if (!all.items[i]) oops(p.name + ': unknown item ' + i); }
console.log(bad ? bad + ' problems' : 'All stories fine');`;
(0, eval)(stub + x + body + '\n}');
