/* =====================================================================
   FIGHTS. Part of the encounter system with meet.js: a talk can turn into a fight, and a fight can be turned back into a talk.
   v.fight = { foe, foeHp, hp, max, round, back, intent, read, open, held, early, talks, pos, nerve, used: {} }
   pos: apart, close (in a clinch), down (the player's on the ground), over (the other one is).   nerve: how much they still want this. At 0 they stop.
   v.tear = { item id: damage 0-100 }   v.foes = { foe id: { won, lost, spared, at } }
   Clothes get torn in fights but never come off, and a fight never turns into anything intimate. Keep it that way.
   ===================================================================== */
const INTENTS = {
  jab: [42, 'is about to throw a quick punch.'], heavy: [24, 'winds up for a huge swing.'], guard: [11, 'covers up and watches you.'],
  grab: [9, 'reaches out to grab you.'], wait: [8, 'stops to catch a breath.'], tackle: [6, 'drops a shoulder to charge you.']
};
const STYLE_ODDS = { grappler: { grab: 26, tackle: 18, jab: 24, heavy: 14 }, quick: { jab: 62, heavy: 10 }, big: { heavy: 42, wait: 16, jab: 24 }, careful: { guard: 28, jab: 34 } };
const maxHp = () => Math.round(40 + phys() * .6 + (quality('tough') ? 10 : 0));
const foeLog = id => State.variables.foes?.[id] || {}, noteFoe = (id, x) => { const v = State.variables; v.foes = { ...v.foes, [id]: { ...foeLog(id), ...x, at: v.minutes } }; };
const inHeels = () => worn('shoes')?.id === 'heels1';
function plan(f) {
  const odds = Object.fromEntries(Object.keys(INTENTS).map(k => [k, STYLE_ODDS[f.foe.style]?.[k] ?? INTENTS[k][0]]));
  if (f.pos === 'down' || f.pos === 'close') odds.tackle = 0; if (f.held) odds.grab = 0;
  let roll = random(1, Object.values(odds).reduce((a, b) => a + b, 0)); f.intent = 'jab';
  for (const k in odds) { roll -= odds[k]; if (roll <= 0) { f.intent = k; break; } }
  f.read = god() || random(1, 100) <= 60 + skill('brawl') * .4;            // experience teaches you to read people
}
function startFight(foe, back) {
  const v = State.variables, log = foeLog(foe.id);
  v.fight = { foe: JSON.parse(JSON.stringify(foe)), foeHp: foe.hp, hp: Math.max(12, Math.round(maxHp() - hurt())), max: maxHp(), round: 0, back, held: false, open: false, talks: 0, intent: 'jab', read: true, pos: 'apart', used: {},
    nerve: Math.round(limit(62 + foe.skill * .4 - rep() * .25 - Math.max(0, phys() - 50) * .3 - (log.won || 0) * 8 + (log.lost || 0) * 5, 25, 95)),
    early: foe.wants !== 'spar' && random(1, 100) <= 25 + skill('smarts') * .6 };
  v.lastFight = v.minutes; place = 'Fight';
}
/* Rolled when you step onto a street and time has passed. Danger, time of day and allure all multiply. */
function ambush(dest) {
  const v = State.variables;
  if (god() || !onStreet(dest) || v.minutes < (v.lastFight ?? 0) + 180) return null;
  const h = setup.hourOfDay(), time = h >= 22 || h < 5 ? 1.2 : h >= 18 ? .7 : .2;
  if (random(1, 1000) > setup.here().rob * 10 * time * (.4 + allure() / 60) * .35 * (1 - skill('smarts') / 250)) return null;
  const id = areaNow(), who = Object.values(all.foes).filter(f => isTime(f.when) && (f.area === 'any' || f.area === id) && !foeLog(f.id).spared);      // somebody you let go doesn't try again
  return who.length ? who[random(0, who.length - 1)] : null;
}
function endFight(how, text) {
  const v = State.variables, f = v.fight, foe = f.foe, spar = foe.wants === 'spar', wound = Math.max(0, f.max - f.hp);
  setup.say(text);
  delete v.fight;
  v.lastFight = v.minutes;
  if (f.round) {
    v.hurt = limit(wound * (spar ? .25 : how === 'lose' ? .6 : .7));
    learn('brawl', how === 'win' ? 4 : how === 'lose' ? 2.5 : 1); train(.5);
  }
  if (!spar && !testing) noteFoe(foe.id, how === 'win' ? { won: (foeLog(foe.id).won || 0) + 1 } : how === 'lose' ? { lost: (foeLog(foe.id).lost || 0) + 1 } : {});
  lifeAfterFight(how, foe); crimeAfterFight(how, foe);
  const tale = v.afterFight, slot = foe['on' + how[0].toUpperCase() + how.slice(1)]; delete v.afterFight;
  const next = tale ? null : all.events[slot], begins = tale || testing ? null : all.stories[slot];
  const choose = !spar && !tale && !next && !begins && !testing && foe.id !== 'mark1' && f.round && (how === 'win' || f.calmed);
  if (how === 'win' && !choose && foe.cash) { setup.earn(foe.cash); setup.say(`You pick up ${setup.cash(foe.cash)}.`); }
  if (how === 'lose' && !spar && !next && !begins && !tale?.ownLoss) {                 // the default ending, used when no event is set
    const lost = Math.round(v.money * (foe.wants === 'money' ? 50 : 20)) / 100;
    if (lost && !god()) { setup.earn(-lost); if (foe.id === 'collect1') payLoan(lost); setup.say(`${setup.cash(lost)} is gone.`); }
    setup.say('You come to on the pavement an hour later.'); setup.pass(1, true);
  }
  setup.checkCollapse();
  if (next && !testing && !v.collapsed) { v.ev = { event: next, back: f.back }; place = 'Event'; } else place = f.back;
  if (begins && !v.collapsed && canBegin(begins)) startStory(begins, f.back);
  if (tale) afterFightStory(tale, how, f.back);
  if (choose && !v.collapsed && place === f.back) { v.after = { id: foe.id, name: foe.name, cash: foe.cash, how, back: f.back }; place = 'After'; }
}
/* What to do with somebody who has stopped fighting. */
PASSAGES.After = () => {
  const v = State.variables, a = v.after; if (!a) return link('Go on', 'After', () => { place = 'Street'; });
  const go = (label, f) => link(label, 'After', () => { delete v.after; place = a.back; f(); }) + '\n', person = STRANGERS.find(s => s.foe === a.id), N = esc(a.name);
  if (a.how === 'win') return `${N} is on the ground, and isn't getting up to try again.\n`
    + (a.cash ? go(`Take what they've got (${cashText(a.cash)})`, () => { setup.earn(a.cash); addRep(1); addStress(1); setup.say(`You pick up ${setup.cash(a.cash)}.`); }) : '')
    + go('Help them up', () => { noteFoe(a.id, { spared: 1 }); addStress(-5); if (person) return talkTo(person, a.back, 5); setup.say(`${N} looks at your hand for a long time before taking it.`); })
    + go('"Tell people about this," you say', () => { addRep(3.5); setup.say('They will. That\'s the kind of thing that gets around.'); }) + go('Walk away', () => setup.say('You don\'t look back.'));
  return `${N} lets both hands drop, and breathes.\n` + go('Ask what this was really about', () => { noteFoe(a.id, { spared: 1 }); if (person) return talkTo(person, a.back, 10); learn('charm', 1); addStress(-3); setup.say(`"Bad week," says ${N[0].toLowerCase() + N.slice(1)}, in the end. "Bad year."`); }) + go('Walk away while it\'s quiet', () => setup.say('You go. Nobody follows.'));
};

/* ---------- torn clothes ---------- */
const tearOf = id => State.variables.tear?.[id] || 0, tearWord = n => n >= 80 ? 'in rags' : n >= 45 ? 'torn' : n >= 15 ? 'scuffed' : '';
const tearCost = id => { const n = tearOf(id); return n >= 80 ? 14 : n >= 45 ? 8 : n >= 15 ? 2 : 0; };
const setTear = (id, n) => { const t = { ...State.variables.tear }; if (n >= 1) t[id] = Math.min(100, Math.round(n)); else delete t[id]; State.variables.tear = t; };
function ripSomething(hard) {
  const on = ['outer', 'upper', 'lower'].filter(s => worn(s) && (s === 'lower' || s === 'outer' || !worn('outer') || random(0, 2) === 0)); if (!on.length || god()) return;
  const x = worn(on[random(0, on.length - 1)]), was = tearWord(tearOf(x.id)); setTear(x.id, tearOf(x.id) + random(8, 18) * (hard ? 1.6 : 1) * (1 - limit(x.guard || 0, 0, 10) / 16)); const now = tearWord(tearOf(x.id)); if (now !== was) setup.say(`Your ${x.name.toLowerCase()} ${/s$/i.test(x.name) && !/dress$/i.test(x.name) ? 'are' : 'is'} ${now}.`);
}
/* Mending: by hand anywhere quiet, or for money at Half Measures. */
function mendList(go, paid) {
  const v = State.variables, ids = Object.keys(v.tear || {}).filter(id => all.items[id] && tearOf(id) >= 15 && (wearing(id) || carrying(id) || (place === 'Dressing' && v.wardrobe?.[id]))); if (!ids.length) return '';
  return '<h2>Mending</h2>\n' + ids.map(id => { const x = all.items[id], cost = Math.max(2, Math.round(tearOf(id) / 12)), nm = esc(x.name.toLowerCase());
    return paid ? (v.money >= cost || god() ? go(`Have your ${nm} mended ($${cost})`, () => { setup.earn(-cost); setTear(id, 0); setup.say('It comes back with smaller stitches than it started with.'); }) : `Mending your ${nm} would cost $${cost}.\n`)
      : go(`Mend your ${nm} (30 min, handiwork helps)`, () => { if (!setup.pass(.5)) return; learn('handy', 1.2); setTear(id, tearOf(id) - 35 - skill('handy') * .7); setup.say(tearOf(id) >= 15 ? 'Better. Not good, but better.' : 'You\'d have to know where to look.'); }); }).join('');
}

/* ---------- one turn ---------- */
function fightMove(move) {
  const v = State.variables, f = v.fight, foe = f.foe, N = foe.name, has = x => random(1, 100) <= x, say = setup.say, spar = foe.wants === 'spar', was = f.round; f.pos = f.pos || 'apart'; f.used = f.used || {}; f.nerve = f.nerve ?? 60;
  const tired = v.energy < 15 ? .7 : 1, spread = () => random(80, 122) / 100;
  if (move === 'start') { f.round = 1; plan(f); say(spar ? 'You touch gloves.' : 'You put your fists up.'); return; }
  const place_ = { apart: 0, close: 8, over: 18, down: -22 }[f.pos];
  const aim = 72 + skill('brawl') * .25 - foe.skill * .2 + (f.open ? 20 : 0) + place_, power = (7 + phys() * .09 + skill('brawl') * .07) * (perk('fight') ? 1.35 : 1) * tired * (god() ? 3 : 1) * (f.open ? 1.5 : 1);
  let block = 1, dodged = false, bonus = false, stunned = false;
  const free = () => { if (f.held || f.pos === 'close') { f.held = false; f.pos = 'apart'; return true; } return false; };
  const strike = (times, off, hit, miss) => {
    if (!has(aim - off)) { say(miss || 'You miss.'); return false; }
    const d = Math.max(1, Math.round(power * times * spread())); f.foeHp -= d; if (!spar) f.nerve -= d * .7;
    say(`${hit} (${d}).`); return true;
  };
  if (move === 'punch') strike(f.intent === 'guard' && f.pos !== 'over' ? .45 : 1, 0, { apart: 'You land a punch', close: 'Your elbow finds a rib', over: 'You hit them while they\'re down', down: 'You catch a knee from the ground' }[f.pos]);
  if (move === 'swing') { if (strike(2.1, 24, 'Your big swing lands hard') && free()) say('You tear loose.'); setup.add('energy', -4); }
  if (move === 'kick') { const boots = worn('shoes')?.guard ? .3 : 0; if (!strike(1.4 + boots, inHeels() ? 24 : 12, boots ? 'Your boot lands, laces and all' : 'Your kick lands', 'You kick the air, and it nearly kicks back.') && has(30)) f.slip = 1; setup.add('energy', -2); }
  if (move === 'block') { block = .25; if (f.intent === 'jab') bonus = true; say('You cover up.'); }
  if (move === 'dodge') {
    dodged = has(45 + phys() * .2 + skill('brawl') * .3 + (['heavy', 'grab', 'tackle'].includes(f.intent) ? 32 : 0) - (f.held ? 20 : 0) - (inHeels() ? 8 : 0));
    if (dodged) { bonus = f.intent !== 'wait' && f.intent !== 'guard'; say('You slip to the side.'); if (free()) say('You twist free.'); } else say('You move too late.');
  }
  if (move === 'shove') { if (has(48 + phys() * .4 - foe.str * 1.6 + skill('brawl') * .2)) { free(); stunned = ['heavy', 'grab', 'tackle'].includes(f.intent); bonus = stunned; f.nerve -= 5; say(stunned ? 'You shove them off balance before they\'ve started.' : 'You shove them back, and get some room.'); } else say('It\'s like pushing a wall.'); }
  if (move === 'clinch') { if (has(58 + skill('brawl') * .3 - foe.skill * .15)) { f.pos = 'close'; say('You step inside their reach and hang on.'); } else say('They keep you at arm\'s length.'); }
  if (move === 'throw') { if (has(36 + skill('brawl') * .4 + phys() * .3 - foe.skill * .25)) { const d = Math.max(1, Math.round(power * .9 * spread())); f.foeHp -= d; f.nerve -= 14; f.pos = 'over'; f.held = false; stunned = true; learn('brawl', .4); say(`You turn your hip, and they go over it (${d}).`); } else say('You heave. Nothing moves.'); }
  if (move === 'up') { if (has(58 + phys() * .3)) { f.pos = 'apart'; say('You roll, and come up standing.'); } else say('You get one knee under you, and lose it.'); }
  if (move === 'grit') { f.used.grit = 1; if (has(50 + skill('smarts') * .4)) { stunned = true; bonus = true; learn('smarts', 1); f.nerve -= 6; say('A handful of the street, right in the eyes.'); } else say('The wind takes it.'); }
  if (move === 'heels') { f.used.heels = 1; const id = wear().shoes; State.variables.wear = { ...wear() }; delete State.variables.wear.shoes; giveItem(id, 1); say('You step out of your heels, and you\'re a different fighter.'); }
  if (move === 'shout') {
    f.used.shout = 1; const h = setup.hourOfDay(), whistle = perk('safe');
    if (has((h >= 7 && h < 18 ? 60 : h >= 18 && h < 23 ? 42 : 24) + (whistle ? 30 : 0))) { f.nerve -= 42; say(whistle ? 'You blow the whistle until your ears ring. Windows go up all along the street.' : 'You shout, and a window goes up. Then another one. "I\'m calling somebody!"'); } else say('Somewhere above you, a light goes off.');
  }
  if (move === 'stay') { f.nerve -= 22 + rep() * .25 + skill('charm') * .2 + phys() * .1; say('"Stay down," you say. "I mean it."'); stunned = has(60); }
  if (move === 'letup') { f.pos = 'apart'; f.nerve -= 32; stunned = true; say(`You step back, and let ${spar ? 'them' : 'them'} stand up.`); }
  if (move === 'sneak') { if (has(55 + skill('stealth') * .4)) { learn('stealth', 1.5); learn('smarts', 1); return endFight('flee', 'You step into a doorway and wait. Nobody comes.'); } say('A bottle rolls under your foot.'); }
  if (move === 'run') {
    if (has(20 + phys() * .3 + skill('stealth') * .2 - foe.skill * .2 + (f.open ? 25 : 0) + (f.intent === 'wait' || f.intent === 'guard' || !f.round ? 20 : 0) - (f.held ? 40 : 0) + { apart: 0, close: -10, over: 40, down: -30 }[f.pos] - (inHeels() ? 14 : 0))) { setup.add('energy', -8); train(.3); return endFight('flee', 'You run until your lungs burn. Nobody is behind you.'); }
    say('You don\'t get far.');
  }
  if (move === 'talk') {
    const n = Math.max(4, (15 + skill('charm') * .4 + looks() * .08 + (f.foeHp < foe.hp * .4 ? 16 : 0) + (foeLog(foe.id).won ? 8 : 0) - (foe.wants === 'hurt' ? 3 : 0) - f.talks * 1.5) * random(50, 150) / 100 * (f.round ? 1 : 1.25));
    f.talks++; f.nerve -= n; learn('charm', .7); say(n > 28 ? ['"You don\'t want to do this," you say, and you can see them wonder if that\'s true.', 'You keep your voice level and your hands open. Something in their face shifts.'][random(0, 1)] : n > 14 ? 'They\'re listening. They don\'t want to be.' : 'It isn\'t working.');
    if (!f.round) stunned = has(35 + skill('charm') * .4);
  }
  if (move === 'pay') { const pay = god() ? 0 : Math.round(v.money * 60) / 100; setup.earn(-pay); if (foe.id === 'collect1') payLoan(pay); return endFight('flee', `You hand over ${setup.cash(pay)}. ${N} counts it and walks away.`); }
  f.open = bonus;
  if (f.foeHp <= 0) return endFight('win', spar ? `${N} taps out, grinning.` : `${N} goes down and stays down.`);
  if (!spar && f.nerve <= 0) { if (f.talks && f.foeHp > foe.hp * .3) { f.calmed = 1; learn('charm', 1.5); return endFight('flee', `${N} backs off.`); } return endFight('win', `${N} has had enough.`); }
  // their turn
  const hit = (times, off) => {
    if (dodged) return say(`${N} hits nothing but air.`);
    if (f.pos === 'close' && times > 2) times = 1.5;                                    // no room for a real swing
    if (!has(76 + foe.skill * .2 - skill('brawl') * .15 - off + (f.slip ? 15 : 0) + (f.pos === 'down' ? 8 : 0))) return say(`${N} misses.`);
    const d = god() ? 0 : Math.max(1, Math.round(foe.str * times * block * (f.pos === 'down' ? 1.1 : 1) * (1 - limit(outfit('guard'), 0, 40) / 60) * spread()));
    f.hp -= d; say(times > 1 ? `${N} connects with everything (${d}).` : `${N} hits you (${d}).`); if (!spar && has(times > 1 ? 40 : 18)) ripSomething(times > 1);
  };
  if (stunned) { /* they lose their turn */ }
  else if (f.pos === 'over') { if (has(48 + foe.skill * .3)) { f.pos = 'apart'; say(`${N} scrambles up.`); } else say(`${N} can't get up yet.`); }
  else {
    if (f.intent === 'jab') hit(1, 0);
    if (f.intent === 'heavy') hit(2.7, 12);
    if (f.intent === 'guard' && move !== 'punch' && move !== 'swing') say(`${N} keeps a guard up.`);
    if (f.intent === 'wait') { f.open = true; say(`${N} is breathing hard. That's an opening.`); }
    if (f.intent === 'grab') { if (dodged || has(35)) say(`${N} grabs at you and misses.`); else { f.held = true; f.pos = 'close'; f.hp -= god() ? 0 : 2; say(`${N} has a fistful of your clothes.`); if (!spar && has(35)) ripSomething(); } }
    if (f.intent === 'tackle') { if (dodged || has(block < 1 ? 60 : 30)) say(`${N} charges past you.`); else { f.pos = 'down'; f.held = false; f.hp -= god() ? 0 : 4; say(`${N} hits you like a door, and you're on your back.`); } }
  }
  delete f.slip;
  if (f.hp <= 0) { f.hp = 0; return endFight('lose', spar ? 'You wake up looking at the ceiling. A towel lands on your face.' : 'The ground comes up fast.'); }
  if (!was && move === 'talk' && stunned) return;                                       // still only talking
  f.round++; plan(f);
}
const SPOTS = { apart: '', close: 'You\'re locked together, too close for big swings.', down: 'You\'re on the ground.', over: 'They\'re on the ground, and you\'re not.' };
PASSAGES.Fight = () => {
  const v = State.variables, f = v.fight; if (!f) return link('Go on', 'Street', () => { place = 'Street'; });
  const foe = f.foe, spar = foe.wants === 'spar', pos = f.pos || 'apart', used = f.used || {}, go = (label, move) => link(label, 'Fight', () => fightMove(move)) + '\n', log = foeLog(foe.id), street = onStreet(f.back) || f.back === 'Street' || f.back === 'TestDone';
  const nerve = f.nerve ?? 60, will = nerve > 65 ? 'Sure of it' : nerve > 38 ? 'Thinking about it' : nerve > 15 ? 'Wavering' : 'Nearly done';
  const bar = (name, word, n, low) => `<section class="${low ? 'low' : ''}"><div><span>${esc(name)}</span><span>${word}</span></div><i><b style="width:${limit(n)}%"></b></i></section>`;
  if (!f.round) {
    if (spar) return `${esc(foe.text)}\n` + go('Start', 'start') + link('Not today', f.back, () => { const tale = v.afterFight; delete v.fight; delete v.afterFight; place = f.back; if (tale) afterFightStory(tale, 'flee', f.back); });
    return `${esc(foe.text)}\n` + (log.won > 0 ? 'They know your face. They remember how it went.\n' : log.lost > 0 ? 'They know your face. "You again," they say, pleased about it.\n' : '') + (f.talks ? `<div class="bars duel wide">${bar('Their nerve', will, nerve)}</div>\n` : '')
      + (f.early ? 'You spotted this early.\n' + go('Slip away unseen', 'sneak') : '') + go('Fight', 'start') + go('Run', 'run') + go(f.talks ? 'Keep talking' : 'Talk to them', 'talk') + (used.shout || !street ? '' : go('Shout for help', 'shout'))
      + (foe.wants === 'money' && v.money >= 1 ? go(`Hand over most of your cash (${setup.cash(Math.round(v.money * 60) / 100)})`, 'pay') : '');
  }
  const M = { punch: { close: 'Elbow', over: 'Hit them', down: 'Hit back' }[pos] || 'Punch', swing: 'Big swing', kick: pos === 'down' ? 'Kick up' : 'Kick', block: 'Block', dodge: 'Dodge', shove: 'Shove', clinch: 'Get in close', throw: 'Throw them', up: 'Roll and get up', run: 'Run', talk: 'Talk', shout: 'Shout for help', grit: 'Dirt in the eyes', stay: '"Stay down"', letup: 'Let them up', heels: 'Kick off your heels' };
  const list = { apart: ['punch', 'kick', 'swing', 'block', 'dodge', 'shove', 'clinch'], close: ['punch', 'throw', 'swing', 'block', 'dodge', 'shove'], down: ['up', 'kick', 'block', 'punch'], over: ['punch', 'stay', 'letup'] }[pos].slice();
  if (!spar) { list.push('talk', 'run'); if (street) { if (!used.shout) list.push('shout'); if (!used.grit && pos !== 'over') list.push('grit'); } } if (inHeels() && pos === 'apart' && !used.heels) list.push('heels');
  return `<div class="bars duel">${bar('You', `${Math.max(0, f.hp)} of ${f.max}`, f.hp / f.max * 100, f.hp < f.max * .3)}${bar(foe.name, `${Math.max(0, f.foeHp)} of ${foe.hp}`, f.foeHp / foe.hp * 100)}</div>${spar ? '' : `<div class="bars duel wide">${bar('Their nerve', will, nerve)}</div>`}\n`
    + `<div class="intent">${esc(foe.name)} ${pos === 'over' ? 'is trying to get up.' : f.read ? INTENTS[f.intent][1] : 'is moving, and you can\'t tell what\'s coming.'}</div>\n`
    + (SPOTS[pos] ? SPOTS[pos] + '\n' : '') + (f.held ? 'You\'re being held. A big swing, a shove or a dodge can break you loose.\n' : '') + (f.open ? 'You have an opening. Your next hit is more likely to land and hits harder, and it\'s a good time to run.\n' : '')
    + '<div class="moves">' + list.map(m => link(M[m], 'Fight', () => fightMove(m))).join('') + '</div>\n'
    + (foe.wants === 'money' && v.money >= 1 ? go(`Hand over most of your cash (${setup.cash(Math.round(v.money * 60) / 100)})`, 'pay') : '')
    + (spar ? link('Call it a day', 'Fight', () => endFight('flee', 'You bow out, sore but standing.')) : '');
};
