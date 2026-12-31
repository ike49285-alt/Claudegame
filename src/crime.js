/* =====================================================================
   CRIME, POLICE AND JAIL.   Numbers are in CRIME.
   v.heat = { district: 0-100 }  v.rep = street name 0-100  v.record = arrests
   v.caught = { kind, back, sev, item }  v.arrest = { fine, days, sev }  v.jail = { left }  v.job = a break-in in progress
   ===================================================================== */
const CRIME = {
  rich: { glass1: 1.6, hill1: 1.5, lantern1: 1.2, old1: 1, tide1: 1, docks1: .8, park1: .8, home: .6, flats1: .6, mill1: .6 },
  cool: .5, pocket: 40, con: 48, fine: 30, perArrest: 25, fence: .45,
  homes: { hill1: ['A dark house', 1.5], flats1: ['A dark apartment', .7], old1: ['A closed shop', 1], glass1: ['An empty office', 1.3] },
  rooms: { kitchen: ['Kitchen', ['silver2', 'radio3']], study: ['Study', ['camera2', 'phone2']], bedroom: ['Bedroom', ['ring2', 'watch2']], hall: ['Hallway', ['radio3', 'phone2']], attic: ['Top floor', ['paint2', 'camera2']] }
};
const heatIn = id => Math.round(State.variables.heat?.[id] || 0), rep = () => Math.round(State.variables.rep || 0), record = () => State.variables.record || 0;
const heatWord = n => n < 15 ? 'quiet' : n < 35 ? 'watchful' : n < 60 ? 'looking for somebody' : 'looking for you';
const oddsWord = r => r < 20 ? 'easy' : r < 38 ? 'fair odds' : r < 58 ? 'risky' : 'very risky';
const hotGoods = () => bagList().filter(id => all.items[id].hot);
/* Covering your face helps. Ink people can describe, and being hard to forget, do not. */
function memorable() {
  let m = 1; if (worn('hat')) m -= .15; if (worn('glasses')) m -= .15; if ((worn('outer')?.allure || 0) <= -8) m -= .15;
  if (['face', 'neck', 'hands'].some(p => markOn(p) && partShows(p))) m += .2; if (allure() > 60) m += .15;
  return Math.max(.5, m);
}
const addHeat = (n, id = areaNow()) => { const v = State.variables; if (god() && n > 0) return; v.heat = { ...v.heat, [id]: limit((v.heat?.[id] || 0) + (n > 0 ? n * memorable() : n)) }; };
const addRep = n => { State.variables.rep = limit((State.variables.rep || 0) + (n > 0 ? n * (1 - rep() / 130) : n)); };
const crimeRisk = (base, trait) => god() ? 0 : limit(helped({ risk: Math.max(1, base + heatIn(areaNow()) / 3 + (allure() - 30) * .2), trait }), 4, 92);
const isLate = () => { const h = setup.hourOfDay(); return h >= 22 || h < 5; };
const caught = (kind, sev, more) => { State.variables.caught = { kind, sev, back: 'Street', ...more }; place = 'Caught'; };
{
  const pass = setup.pass, recover = setup.recover;
  setup.pass = (h, asleep) => { const v = State.variables, ok = pass(h, asleep); if (v.heat) v.heat = Object.fromEntries(Object.entries(v.heat).map(([k, n]) => [k, Math.max(0, n - h * CRIME.cool)]).filter(x => x[1] > .1)); return ok; };
  setup.recover = () => { recover(); for (const k of ['caught', 'arrest', 'jail', 'job']) delete State.variables[k]; };
}

/* ---------- on the street ---------- */
PASSAGES.Crime = () => {
  const v = State.variables, id = areaNow(), rich = CRIME.rich[id] || 0, day = setup.day(), go = (label, f) => link(label, 'Crime', f) + '\n', done = k => v.did?.[k] === day && !god(), mark = k => { v.did = { ...v.did, [k]: day }; };
  let o = `You slow down and start looking at ${esc(all.areas[id].name)} the other way: who's distracted, what's unlocked, who's watching.\nThe police here are ${heatWord(heatIn(id))}.${memorable() < .8 ? ' Nobody would remember your face.' : memorable() > 1.1 ? ' You\'re easy to describe.' : ''}\n`;
  if (!rich) return o + 'There\'s nobody here worth the trouble.\n' + link('Never mind', 'Street', () => { place = 'Street'; });
  const r1 = crimeRisk(CRIME.pocket + (isLate() ? 10 : 0), 'stealth');
  o += go(`Pick a pocket (30 min, ${oddsWord(r1)}, stealth helps)`, () => {
    if (!setup.pass(.5)) return; const bad = random(1, 100) <= r1; learn('stealth', bad ? .8 : 1.6);
    if (bad) { setup.say('A hand closes around your wrist.'); return caught('mark', 2); }
    const cash = Math.round(random(4, 16) * rich); setup.earn(cash); addHeat(9); addRep(1); addStress(1); setup.say(`Two fingers, one breath, and you're walking the other way with $${cash}.`);
    if (random(1, 100) <= 14) { const x = random(0, 2) ? 'phone2' : 'watch2'; giveItem(x, 1); setup.say(`And something heavier: ${itemName(x).toLowerCase()}.`); }
  });
  const r2 = crimeRisk(CRIME.con, 'charm');
  o += done('con') ? 'Your story needs a day to go cold.\n' : go(`Sell somebody a sad story (1 hr, ${oddsWord(r2)}, charm helps)`, () => {
    mark('con'); if (!setup.pass(1)) return; const bad = random(1, 100) <= r2; learn('charm', bad ? .8 : 1.8);
    if (bad) { addHeat(8); addStress(3); setup.say('They\'ve heard it before. They tell the next person too, loudly.'); return; }
    const cash = Math.round(random(8, 22) * rich); setup.earn(cash); addHeat(4); addRep(1); setup.say(`A lost ticket, a sick aunt, a bus in ten minutes. They press $${cash} into your hand and wish you luck.`);
  });
  o += done('rob') ? 'You\'ve pushed your luck enough for one day.\n' : go('Corner somebody and take their wallet (a fight)', () => { mark('rob'); if (!setup.pass(.5)) return; addStress(8); v.pend = 'mark1'; place = 'Street'; });
  const home = CRIME.homes[id];
  if (home) o += !isLate() && !god() ? `${home[0]} would be worth a look after 10 PM.\n` : done('house') ? 'One break-in a night is plenty.\n' : go(`${home[0]}: break in`, () => {
    mark('house'); const tip = v.tip === id; delete v.tip; const keys = Object.keys(CRIME.rooms), rooms = []; while (rooms.length < 4) { const k = keys[random(0, keys.length - 1)]; if (!rooms.some(r => r.k === k)) rooms.push({ k, left: 2 }); }
    v.job = { area: id, name: home[0], rich: home[1] * (tip ? 1.4 : 1), noise: 0, limit: tip ? 140 : 100, rooms, inside: false, took: 0, tip }; place = 'House';
  });
  return o + link('Never mind', 'Street', () => { place = 'Street'; });
};
/* Shops that sell things can be stolen from. */
const shelfOf = name => name === 'Market' ? ['water1', 'sand1', 'soap1'] : (customPlace(name)?.actions || []).filter(a => a.fx.money < 0 && a.fx.item && a.fx.count > 0).map(a => a.fx.item);
const liftLink = name => shelfOf(name).some(id => all.items[id]) && (name === 'Market' || isTime(customPlace(name).when) || god()) ? link('See what you could steal', 'Lift', () => { State.variables.liftAt = name; }) + '\n' : '';
PASSAGES.Lift = () => {
  const v = State.variables, at = v.liftAt || 'Market', leave = () => { place = at; };
  let o = 'You turn something over in your hands and look at everything except the counter.\n';
  for (const id of [...new Set(shelfOf(at))].filter(x => all.items[x])) {
    const x = all.items[id], r = crimeRisk(18 + x.value * 1.1, 'stealth');
    o += link(`${x.name} (${oddsWord(r)})`, 'Lift', () => {
      if (!setup.pass(.1)) return; const bad = random(1, 100) <= r; learn('stealth', bad ? .6 : 1.2); addStress(2);
      if (bad) { setup.say('"Open the bag, please."'); return caught('shop', 1, { back: at, item: id }); }
      giveItem(id, 1); addHeat(3 + x.value / 8); addRep(.5); setup.say(`Out of the door with it: ${x.name.toLowerCase()}. Nobody calls after you.`); place = 'Street';
    }) + '\n';
  }
  return o + link('Put it back', at, leave);
};

/* ---------- breaking in: every move makes noise ---------- */
function makeNoise(n) {
  const v = State.variables, j = v.job; let add = n * (1 - skill('stealth') / 170) * (worn('shoes') ? 1 : .8) * random(70, 130) / 100;
  if (random(1, 100) <= 8) { add += 14; setup.say('Something creaks.'); }
  j.noise = god() ? 0 : Math.round(j.noise + add); setup.pass(1 / 6);
  // the louder it has been, the likelier somebody wakes: there is no safe number
  if (j.noise >= j.limit || (!god() && random(1, 1000) <= 260 * (j.noise / j.limit) ** 2)) { setup.say(j.area === 'glass1' || j.area === 'old1' ? 'A light goes on in the hall. A guard\'s radio crackles.' : 'A light goes on upstairs. "Who\'s there?"'); caught('house', 4); return false; }
  return true;
}
function leaveHouse() { const v = State.variables, j = v.job; delete v.job; place = 'Street'; if (j.inside) { addHeat(14 + j.took * 5, j.area); addRep(2 + j.took * 2); learn('stealth', 1 + j.took * .6); addStress(4); setup.say(j.took ? 'You\'re three streets away before you breathe properly.' : 'You leave with empty hands and a story you can\'t tell.'); } }
PASSAGES.House = () => {
  const v = State.variables, j = v.job; if (!j) return link('Go on', 'Street', () => { place = 'Street'; });
  const go = (label, f) => link(label, 'House', f) + '\n', bar = `<div class="bars wide duel"><section class="${j.noise > j.limit * .65 ? 'low' : ''}"><div><span>Noise</span><span>${j.noise < j.limit * .35 ? 'Silent' : j.noise < j.limit * .65 ? 'Careful now' : 'Too loud'}</span></div><i><b style="width:${limit(j.noise / j.limit * 100)}%"></b></i></section></div>\n`;
  if (!j.inside) {
    let o = `${esc(j.name)}, no lights, one loose gutter ticking in the wind.${j.tip ? ' Rook was right. Nobody\'s home.' : ''}\n`; const into = n => { j.inside = true; makeNoise(n); };
    const r = crimeRisk(38, 'stealth');
    o += go(`Try the windows (${oddsWord(r)}, stealth helps)`, () => { if (random(1, 100) <= r) { setup.say('The third one gives, with a shriek you feel in your teeth.'); into(42); } else { setup.say('The third one was never latched.'); into(8); } });
    if (carrying('picks1')) o += go('Pick the lock (handiwork helps)', () => { const bad = random(1, 100) <= helped({ risk: 45, trait: 'handy' }); learn('handy', 1.4); setup.say(bad ? 'It takes three tries and some scratching.' : 'It turns like it knew you.'); into(bad ? 22 : 3); });
    if (carrying('crow1')) o += go('Force the door with the crowbar (loud)', () => { setup.say('Fast, ugly, and loud.'); into(36); });
    return o + link('Walk on by', 'Street', () => { delete v.job; place = 'Street'; });
  }
  let o = bar + (j.took ? `You've taken ${j.took} thing${j.took > 1 ? 's' : ''}.\n` : 'Your eyes get used to the dark.\n');
  if (worn('shoes')) o += 'Your shoes sound enormous in here.\n' + go('Take your shoes off', () => { const on = { ...wear() }; giveItem(on.shoes, 1); delete on.shoes; v.wear = on; setup.say('Cold floor. No sound.'); });
  j.rooms.forEach(r => {
    const [name, loot] = CRIME.rooms[r.k], find = chance => { r.left--; if (random(1, 100) > chance) return setup.say('Nothing worth carrying.'); if (random(1, 100) <= 45) { const c = Math.round(random(8, 26) * j.rich); setup.earn(c); setup.say(`An envelope at the back of a drawer: $${c}.`); } else { const x = loot[random(0, loot.length - 1)]; giveItem(x, 1); setup.say(`You find something: ${all.items[x].name.toLowerCase()}.`); } j.took++; };
    if (!r.left) { o += `${name}: nothing left.\n`; return; }
    o += go(`${name}: grab what's in sight`, () => { find(44); makeNoise(15); }) + go(`${name}: search it properly`, () => { find(72); makeNoise(r.k === 'bedroom' ? 34 : 26); });
  });
  o += go('Stand still and listen', () => { const calm = Math.max(2, 14 - (j.waits || 0) * 4); j.waits = (j.waits || 0) + 1; j.noise = Math.max(0, j.noise - calm); setup.pass(1 / 4); setup.say(calm > 4 ? 'The house settles around you.' : 'You\'re only losing time now.'); });
  return o + link('Get out', 'Street', leaveHouse);
};

/* ---------- caught ---------- */
/* Police stop people more when the district is hot. */
function patrol(dest) {
  const v = State.variables; if (god() || (!onStreet(dest) && dest !== 'Crime') || v.minutes < (v.lastStop || 0) + 240) return false;
  const h = heatIn(areaNow()); if (h < 22 || random(1, 1000) > (h - 12) * 2.6 * (hotGoods().length ? 1.3 : 1) * (.6 + memorable() * .4)) return false;
  v.lastStop = v.minutes; caught('patrol', hotGoods().length ? 2 : 1); return true;
}
const CAUGHT = {
  shop: ['The clerk is between you and the door. They look more tired than angry.', 'Pay double and apologize'], mark: ['They have you by the sleeve, and they\'re shouting. People are turning round.'],
  bare: ['"Right," says the officer, looking firmly at the top of your head. "Let\'s have a word about trousers."'],
  house: ['Footsteps, a switch, somebody\'s breathing. You have about four seconds.'], patrol: ['"Evening," says the officer, and doesn\'t mean it. "Mind if I ask where you\'ve been tonight?"']
};
PASSAGES.Caught = () => {
  const v = State.variables, c = v.caught; if (!c) return link('Go on', 'Street', () => { place = 'Street'; });
  const go = (label, f) => link(label, 'Caught', f) + '\n', free = (text, heat, back = 'Street') => { if (c.kind === 'bare') getDressed(1); delete v.caught; delete v.job; addHeat(heat); setup.say(text); place = back; }, roll = n => god() || random(1, 100) <= limit(n, 5, 92), lost = text => { if (c.kind === 'bare') getDressed(1); setup.say(text); arrest(c.sev); };
  const h = heatIn(areaNow()), price = c.item ? Math.ceil(all.items[c.item].value * 2) : 0, bribe = Math.round(20 + h / 2 + record() * 10);
  let o = CAUGHT[c.kind][0] + '\n';
  if (c.kind === 'bare') o += go('Get dressed, and say sorry', () => { const n = (v.bareWarned || 0) + 1; v.bareWarned = n; learn('bold', 1); if (n < 3 || roll(45 + skill('charm') * .4)) return free(n === 1 ? 'You get a warning, a blanket and a sticker about road safety.' : '"You again," says the officer. "One of these days I\'ll have to fill in the form."', 4); if (v.money >= BOLD.fine) { setup.earn(-BOLD.fine); return free(`It's a $${BOLD.fine} ticket. Under "reason", it just says "Obvious".`, -5); } lost('"Third time," says the officer. "I have to fill in the form."'); });
  o += go('Run (physique and stealth help)', () => { setup.add('energy', -8); if (roll(38 + phys() * .35 + skill('stealth') * .25 - (c.kind === 'house' ? 6 : 0) - h * .1)) { train(.3); learn('stealth', 1); free('Corner, alley, fence, and the shouting gets smaller.', c.kind === 'house' ? 24 : 14); } else lost('You make it as far as the corner.'); });
  o += c.kind === 'house' ? go('Hide (stealth helps)', () => { if (roll(34 + skill('stealth') * .55)) { learn('stealth', 2); free('You stand behind a coat for eleven minutes, being a coat. Then you leave by the window.', 12); } else lost('The wardrobe door opens. You both scream.'); })
    : go('Talk your way out (charm helps)', () => { if (roll(26 + skill('charm') * .5 + looks() * .18 - h * .2 - (hotGoods().length && c.kind === 'patrol' ? 10 : 0))) { learn('charm', 2); free(c.kind === 'patrol' ? '"Get home safe," the officer says at last.' : 'By the end, they\'re apologizing to you.', 3); } else { learn('charm', .6); lost('You hear yourself talking, and it isn\'t helping.'); } });
  if (c.kind === 'shop' && v.money >= price) o += go(`Pay double and apologize ($${price})`, () => { setup.earn(-price); giveItem(c.item, 1); free('They take the money, and keep looking at you until you\'re gone.', 2); });
  if (c.kind === 'patrol' && v.money >= bribe) o += go(`"Is there a fine I could pay right now?" ($${bribe}, street smarts helps)`, () => { if (roll(48 + skill('smarts') * .45)) { setup.earn(-bribe); learn('smarts', 1.5); free('The notebook closes. You were never here.', -8); } else { c.sev++; lost('"Now that," says the officer, "is a second offense."'); } });
  o += go(c.kind === 'patrol' ? 'Let them search you' : 'Give up', () => { if (c.kind === 'patrol' && !hotGoods().length && h < 70) return free('They go through your pockets, find your whole life in there, and hand it back.', -10); lost(c.kind === 'patrol' ? 'They hold it up to the light. "And where did we buy this?"' : 'You put your hands where they can see them.'); });
  return o;
};
function arrest(sev) {
  const v = State.variables; delete v.caught; delete v.job;
  if (god()) { place = 'Street'; return; }
  for (const id of hotGoods()) giveItem(id, -carrying(id));
  v.arrest = { sev, fine: CRIME.fine * sev + CRIME.perArrest * record(), days: Math.min(10, sev + record()) }; v.record = record() + 1; delinq(DELIN.arrest); addStress(12); addHeat(-40); place = 'Station';
  for (const p of partners()) like(p.id, -4);
}
PASSAGES.Station = () => {
  const v = State.variables, a = v.arrest; if (!a) return link('Go on', 'Street', () => { place = 'Street'; });
  const go = (label, f) => link(label, 'Station', f) + '\n', out = text => { delete v.arrest; v.area = 'home'; setup.say(text); place = 'Street'; };
  let o = `A bench, a clock, a form in triplicate. Anything stolen is in a clear bag with a number on it.\n"${cashText(a.fine)}, or ${a.days} day${a.days > 1 ? 's' : ''}," says the desk sergeant. "Up to you, really."\n`;
  o += v.money >= a.fine ? go(`Pay the fine (${cashText(a.fine)})`, () => { setup.earn(-a.fine); out('You sign three times. The daylight\'s very bright.'); }) : `You can't cover the fine.\n`;
  if (a.sev < 4 && record() < 4) o += go('Offer to work it off (8 hours in an orange vest)', () => { setup.add('energy', -10); v.thirst = Math.max(v.thirst, 60); v.hunger = Math.max(v.hunger, 45); v.energy = Math.max(v.energy, 55); setup.pass(8); train(1); out('Eight hours of other people\'s litter. Somebody asks if you\'re an astronaut.'); });
  const friend = byName('people').filter(p => met(p.id) && liking(p.id) >= 40 && p.id !== 'crane1').sort((x, y) => liking(y.id) - liking(x.id))[0];
  if (friend) o += go(`Call ${friend.name}`, () => { like(friend.id, -10); setNpc(friend.id, { seen: v.minutes }); out(`${friend.name} comes, pays, and doesn't say anything until you're both outside. "Don't thank me," ${called(friend)[1]} ${friend.pro === 'they' ? 'say' : 'says'}. "Just don't make me do it twice."`); });
  return o + go(`Do the time (${a.days} day${a.days > 1 ? 's' : ''})`, () => { v.jail = { left: a.days, full: a.days }; delete v.arrest; setup.say('Belt, laces, pockets. The door makes exactly the sound you thought it would.'); place = 'Jail'; });
};
PASSAGES.Jail = () => {
  const v = State.variables, j = v.jail; if (!j) return link('Walk out', 'Street', () => { v.area = 'home'; place = 'Street'; });
  const day = (label, f) => link(label, 'Jail', () => {
    f(); v.minutes += 1440; v.hunger = 60; v.thirst = 70; v.energy = 75; v.hygiene = Math.max(v.hygiene, 55); if (v.heat) v.heat = Object.fromEntries(Object.entries(v.heat).map(([k, n]) => [k, Math.max(0, n - 25)])); v.hurt = Math.max(0, hurt() - 30); lifeTick(0); heartTick(); j.left--;
    if (j.left <= 0) { delete v.jail; v.area = 'home'; addStress(-10); setup.say('They give you your laces back in an envelope. Outside, everything\'s moving.'); place = 'Street'; } else place = 'Jail';
  }) + '\n';
  return `Nine steps by six. Somebody has scratched a very good drawing of a horse into the wall.\n${j.left} day${j.left > 1 ? 's' : ''} to go.\n`
    + day('Exercise until the lights go out', () => { train(1.6); setup.say('Push-ups, and counting, and push-ups.'); }) + day('Play cards and listen', () => { learn('smarts', 2.5); addRep(2); setup.say('You lose nine games and learn eleven names.'); })
    + day('Work in the laundry', () => { setup.earn(5); learn('handy', 1); setup.say('Five dollars, and hands that smell of bleach.'); }) + day('Keep to yourself', () => { addStress(-8); setup.say('You sleep, and look at the horse.'); })
    + day('Stare back at the one who\'s staring', () => { addRep(4); if (random(1, 100) <= 55) v.pend = 'cell1'; else setup.say('He looks away first.'); });
};
function crimeAfterFight(how, foe) {
  if (foe.id !== 'mark1') return; const v = State.variables;
  if (how === 'win') { const c = Math.round(random(14, 34) * (CRIME.rich[areaNow()] || .6)); setup.earn(c); addRep(4); addHeat(28); addStress(6); setup.say(`You take the wallet. $${c}, and a photograph you wish you hadn't looked at.`); if (random(1, 100) <= 18 + heatIn(areaNow()) * .5) v.chased = 1; } else addHeat(16);
}
/* Rook buys what nobody else will, and knows who is on holiday. */
function rookDeals(p, go) {
  if (p.id !== 'rook1') return ''; const v = State.variables, rate = Math.min(.68, CRIME.fence + Math.max(0, liking('rook1')) / 300 + rep() / 700), week = Math.floor(setup.day() / 7);
  let o = hotGoods().length ? '<h2>Sell to Rook</h2>\n' + hotGoods().map(id => { const pay = Math.round(all.items[id].value * rate); return go(`${itemName(id)} ($${pay})`, () => { giveItem(id, -1); setup.earn(pay); like('rook1', 1); setup.say('He weighs it in one hand, pays with the other, and it\'s gone.'); }); }).join('') : '';
  if (!carrying('picks1') && v.money >= 25) o += go('Buy a set of lockpicks ($25)', () => { setup.earn(-25); giveItem('picks1', 1); setup.say('"For when you lose your keys," he says, very seriously.'); });
  if (!v.tip && v.tipWeek !== week && (liking('rook1') >= 20 || rep() >= 25)) o += go('Ask if he\'s heard anything', () => { const ids = Object.keys(CRIME.homes), id = ids[random(0, ids.length - 1)]; v.tip = id; v.tipWeek = week; setup.say(`"${all.areas[id].name}," he says to the air. "Somebody's away till Sunday. I didn't say that."`); });
  if (v.tip) o += `He's told you about a place in ${esc(all.areas[v.tip]?.name || 'the city')}. It's empty at night.\n`;
  return o;
}
/* Somebody saw the robbery: the police are there when the fight ends. */
function chase() { const v = State.variables; if (!v.chased) return; delete v.chased; if (v.collapsed || god()) return; setup.say('Somebody\'s seen. A whistle, and boots.'); caught('patrol', 3); }
const crimeLine = () => { const h = heatIn(areaNow()); return h >= 15 ? `Police: ${heatWord(h)}` : ''; };
