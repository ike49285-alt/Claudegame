/* =====================================================================
   THE PLAYER'S BODY AND SKILLS, CLOTHES, AND FIGHTS
   ===================================================================== */
const START_WEAR = { outer: 'jack1', upper: 'tee1', lower: 'jeans1', underupper: 'vest1', underlower: 'pants1', legs: 'socks1', shoes: 'shoes1' };
const limit = (x, a = 0, b = 100) => Math.max(a, Math.min(b, x));
const phys = () => State.variables.phys ?? 30, hurt = () => State.variables.hurt || 0;
const skill = k => State.variables.skills?.[k] || 0;
/* Attractiveness is how good you look. Allure is how much you stand out. Both are worked out fresh each time. */
const looks = () => { const v = State.variables; return Math.round(limit(14 + v.hygiene * .28 + v.energy * .1 + v.hunger * .06 + phys() * .16 - hurt() * .15 + outfit('looks') + skinScore('looks') + (quality('face') ? 8 : 0))); };
const allure = () => { const h = setup.hourOfDay(); return Math.round(limit(4 + looks() * .35 + (h >= 18 || h < 5 ? 10 : 0) + outfit('allure') + skinScore('allure') + (quality('loud') ? 10 : 0))); };
function statOf(k) {
  if (k === 'day') return setup.day();
  if (k === 'looks') return looks();
  if (k === 'allure') return allure();
  if (k === 'phys') return Math.round(phys());
  if (k === 'heat') return heatIn(areaNow());
  if (k === 'rep') return rep();
  if (k === 'stress') return stress();
  if (k === 'desire') return desire();
  return own(SKILLS, k) ? Math.floor(skill(k)) : k === 'money' ? State.variables.money : Math.round(State.variables[k]);
}
function train(n) { const v = State.variables, p = phys(); v.phys = limit(p + (n > 0 ? n * (1 - p / 130) : n), 5); }
/* Skills only ever go up, and slow down as they grow. */
let learn = (k, n) => {
  const v = State.variables, was = skill(k), now = limit(was + n * (1 - was / 115));
  v.skills = { ...v.skills, [k]: now };
  if (Math.floor(now / 10) > Math.floor(was / 10)) setup.say(`${SKILLS[k]} is now ${Math.floor(now / 10) * 10}.`);
};
const helped = c => c.risk ? limit(c.risk * (c.trait ? 1 - .6 * statOf(c.trait) / 100 : 1) * strain(), 0, c.risk >= 100 ? 100 : 95) : 0;
const tips = (c, cash) => cash > 0 && (c.trait === 'looks' || c.trait === 'allure') ? Math.round(cash * (1 + statOf(c.trait) / 200)) : cash;

/* ---------- how living changes your body ---------- */
{
  const add = setup.add, pass = setup.pass, cans = setup.collectCans, labor = setup.dayLabor, recover = setup.recover;
  setup.add = (k, n) => add(k, k === 'energy' && n < 0 ? n * (1 - phys() / 400) : n);          // fit people tire more slowly
  setup.pass = (hours, asleep) => {
    const ok = pass(hours, asleep), v = State.variables;
    v.hurt = Math.max(0, hurt() - hours * (asleep ? 4 : 1.5));
    if (!god()) train(-hours * (.045 + (v.hunger < 25 ? .25 : 0) + (v.thirst < 15 ? .1 : 0) + (v.energy < 20 && !asleep ? .2 : 0)));
    return ok;
  };
  setup.collectCans = () => { cans(); train(.5); learn('smarts', .3); };
  setup.dayLabor = short => { const before = State.variables.shifts; labor(short); if (State.variables.shifts > before) { train(short ? 1.4 : 2.6); learn('handy', short ? .6 : 1); } };
  setup.pickChance = base => limit(base + (looks() - 50) * .2 + phys() * .25, 20, 95);
  setup.recover = () => { recover(); State.variables.hurt = 0; delete State.variables.fight; delete State.variables.pend; delete State.variables.afterFight; delete State.variables.tale; };
  const meal = setup.buyMeal, bin = setup.dumpster, soup = setup.soupKitchen;
  setup.buyMeal = () => { meal(); train(-.7); };                                               // junk food
  setup.dumpster = () => { bin(); train(-.5); };
  setup.soupKitchen = () => { const h = State.variables.hunger; soup(); if (State.variables.hunger > h) train(.5); };
  setup.buyGoodMeal = () => { setup.earn(-9); setup.add('hunger', 48); setup.add('thirst', 8); train(.6); setup.say('Rice, greens, an actual piece of chicken. You feel it doing you good.'); };
}

/* ---------- clothes ---------- */
const clothesNote = x => [['looks', 'attractiveness'], ['allure', 'allure'], ['guard', 'protection']].filter(([k]) => x[k]).map(([k, w]) => `${x[k] > 0 ? '+' : ''}${x[k]} ${w}`).join(', ');
function drawYou() {
  $('you').hidden = !!testing && place !== 'Fight';
  $('ycount').textContent = `You: attractiveness ${looks()}, allure ${allure()}, physique ${Math.round(phys())}${hurt() >= 1 ? `, hurt ${Math.round(hurt())}` : ''}`;
  const bar = (name, n, note) => `<section><div><span>${name}</span><span>${Math.floor(n)}</span></div><i><b style="width:${n}%"></b></i>${note ? `<span class="soft">${note}</span>` : ''}</section>`;
  $('ylist').innerHTML = `<div class="bars wide">${bar('Attractiveness', looks(), 'Helps you get what you want. Comes from being clean, rested, fed, fit and well dressed.')}${bar('Allure', allure(), 'Gets you noticed. Better tips, more trouble.')}${bar('Physique', phys(), 'Grows with hard work and real food. Drops with hunger, junk food, exhaustion and sitting around.')}</div>
  <button data-editme>${State.variables.me ? `${esc(me().name || 'Your character')}: change how you look` : 'Create your character'}</button>
  <button data-desire>Arousal: ${State.variables.noDesire ? 'off' : 'on'}</button>
  <button data-kinks>What you're into: ${kinksOn().length || 'nothing set'}</button><button data-trade>Sex work: ${tradeOn() ? 'on' : 'off'}</button><button data-lockon>Chastity: ${lockOn() ? 'on' : 'off'}</button>
  <h2>Skills</h2><div class="bars">${Object.keys(SKILLS).map(k => bar(SKILLS[k], skill(k))).join('')}</div>
  <h2>Wearing</h2>${Object.keys(SLOTS).filter(k => k && worn(k)).map(k => { const x = worn(k); return `<div class="ev"><strong>${SLOTS[k]}: ${esc(x.name)}</strong><span class="soft">${[clothesNote(x), slotShows(k) ? '' : 'covered'].filter(Boolean).join(', ')}</span>${canTakeOff(k) && place !== 'Fight' && place !== 'Collapse' && !testing ? `<button data-off="${k}">Take it off</button>` : ''}</div>`; }).join('')}<p class="soft">Nothing on: ${Object.keys(SLOTS).filter(k => k && !worn(k)).map(k => SLOTS[k].toLowerCase()).join(', ') || 'you\'re wearing something everywhere'}.</p>
  ${lockNote()}${drawSkin()}`;
}

/* ---------- fights ---------- */
const INTENTS = {
  jab: [45, 'is about to throw a quick punch.'], heavy: [25, 'winds up for a huge swing.'], guard: [12, 'covers up and watches you.'],
  grab: [10, 'reaches out to grab you.'], wait: [8, 'stops to catch a breath.']
};
const maxHp = () => Math.round(40 + phys() * .6 + (quality('tough') ? 10 : 0));
function plan(f) {
  let roll = random(1, 100); f.intent = 'jab';
  for (const k in INTENTS) { roll -= INTENTS[k][0]; if (roll <= 0) { f.intent = k; break; } }
  if (f.held && f.intent === 'grab') f.intent = 'heavy';
  f.read = god() || random(1, 100) <= 60 + skill('brawl') * .4;            // experience teaches you to read people
}
function startFight(foe, back) {
  const v = State.variables;
  v.fight = { foe: JSON.parse(JSON.stringify(foe)), foeHp: foe.hp, hp: Math.max(12, Math.round(maxHp() - hurt())), max: maxHp(), round: 0, back, held: false, open: false, talks: 0, intent: 'jab', read: true,
    early: foe.wants !== 'spar' && random(1, 100) <= 25 + skill('smarts') * .6 };
  v.lastFight = v.minutes; place = 'Fight';
}
/* Rolled when you step onto a street and time has passed. Danger, time of day and allure all multiply. */
function ambush(dest) {
  const v = State.variables;
  if (god() || !onStreet(dest) || v.minutes < (v.lastFight ?? 0) + 180) return null;
  const h = setup.hourOfDay(), time = h >= 22 || h < 5 ? 1.2 : h >= 18 ? .7 : .2;
  if (random(1, 1000) > setup.here().rob * 10 * time * (.4 + allure() / 60) * .35 * (1 - skill('smarts') / 250)) return null;
  const id = areaNow(), who = Object.values(all.foes).filter(f => isTime(f.when) && (f.area === 'any' || f.area === id));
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
  lifeAfterFight(how, foe); crimeAfterFight(how, foe);
  const tale = v.afterFight, slot = foe['on' + how[0].toUpperCase() + how.slice(1)]; delete v.afterFight;
  const next = tale ? null : all.events[slot], begins = tale || testing ? null : all.stories[slot];
  if (how === 'win') { if (foe.cash) { setup.earn(foe.cash); setup.say(`You pick up ${setup.cash(foe.cash)}.`); } }
  if (how === 'lose' && !spar && !next && !begins && !tale?.ownLoss) {                 // the default ending, used when no event is set
    const lost = Math.round(v.money * (foe.wants === 'money' ? 50 : 20)) / 100;
    if (lost && !god()) { setup.earn(-lost); if (foe.id === 'collect1') payLoan(lost); setup.say(`${setup.cash(lost)} is gone.`); }
    setup.say('You come to on the pavement an hour later.'); setup.pass(1, true);
  }
  setup.checkCollapse();
  if (next && !testing && !v.collapsed) { v.ev = { event: next, back: f.back }; place = 'Event'; } else place = f.back;
  if (begins && !v.collapsed && canBegin(begins)) startStory(begins, f.back);
  if (tale) afterFightStory(tale, how, f.back);
}
function fightMove(move) {
  const v = State.variables, f = v.fight, foe = f.foe, N = foe.name, has = x => random(1, 100) <= x, say = setup.say;
  const tired = v.energy < 15 ? .7 : 1, spread = () => random(80, 122) / 100;
  if (move === 'start') { f.round = 1; plan(f); say(foe.wants === 'spar' ? 'You touch gloves.' : 'You put your fists up.'); return; }
  const aim = 72 + skill('brawl') * .25 - foe.skill * .2 + (f.open ? 20 : 0), power = (7 + phys() * .09 + skill('brawl') * .07) * (perk('fight') ? 1.35 : 1) * tired * (god() ? 3 : 1) * (f.open ? 1.5 : 1);
  let block = 1, dodged = false, bonus = false;
  const strike = (times, off) => {
    if (!has(aim - off)) { say('You miss.'); return; }
    const d = Math.max(1, Math.round(power * times * spread())); f.foeHp -= d;
    say(times > 1 ? `Your big swing lands hard (${d}).` : `You land a punch (${d}).`);
    if (times > 1 && f.held) { f.held = false; say('You tear loose.'); }
  };
  if (move === 'punch') strike(f.intent === 'guard' ? .45 : 1, 0);
  if (move === 'swing') { strike(2.1, 24); setup.add('energy', -4); }
  if (move === 'block') { block = .25; if (f.intent === 'jab') bonus = true; say('You cover up.'); }
  if (move === 'dodge') {
    dodged = has(45 + phys() * .2 + skill('brawl') * .3 + (f.intent === 'heavy' || f.intent === 'grab' ? 32 : 0) - (f.held ? 20 : 0));
    if (dodged) { bonus = f.intent !== 'wait' && f.intent !== 'guard'; say('You slip to the side.'); if (f.held) { f.held = false; say('You twist free.'); } } else say('You move too late.');
  }
  if (move === 'sneak') { if (has(55 + skill('stealth') * .4)) { learn('stealth', 1.5); learn('smarts', 1); return endFight('flee', 'You step into a doorway and wait. Nobody comes.'); } say('A bottle rolls under your foot.'); }
  if (move === 'run') {
    if (has(20 + phys() * .3 + skill('stealth') * .2 - foe.skill * .2 + (f.open ? 25 : 0) + (f.intent === 'wait' || f.intent === 'guard' || !f.round ? 20 : 0) - (f.held ? 40 : 0))) { setup.add('energy', -8); train(.3); return endFight('flee', 'You run until your lungs burn. Nobody is behind you.'); }
    say('You don\'t get far.');
  }
  if (move === 'talk') {
    if (has(18 + skill('charm') * .5 + looks() * .15 + (f.foeHp < foe.hp * .4 ? 25 : 0) - (foe.wants === 'hurt' ? 10 : 0) - f.talks * 15)) { learn('charm', 2); return endFight('flee', `You keep your voice level and your hands open. ${N} backs off.`); }
    f.talks++; learn('charm', .5); say('It isn\'t working.');
  }
  if (move === 'pay') { const pay = god() ? 0 : Math.round(v.money * 60) / 100; setup.earn(-pay); if (foe.id === 'collect1') payLoan(pay); return endFight('flee', `You hand over ${setup.cash(pay)}. ${N} counts it and walks away.`); }
  f.open = bonus;
  if (f.foeHp <= 0) return endFight('win', foe.wants === 'spar' ? `${N} taps out, grinning.` : `${N} goes down and stays down.`);
  if (f.round && foe.wants !== 'spar' && f.foeHp < foe.hp * .2 && has(30)) return endFight('win', `${N} has had enough, and runs.`);
  // their turn
  const hit = (times, off) => {
    if (dodged) return say(`${N} hits nothing but air.`);
    if (!has(76 + foe.skill * .2 - skill('brawl') * .15 - off)) return say(`${N} misses.`);
    const d = god() ? 0 : Math.max(1, Math.round(foe.str * times * block * (1 - limit(outfit('guard'), 0, 40) / 60) * spread()));
    f.hp -= d; say(times > 1 ? `${N} connects with everything (${d}).` : `${N} hits you (${d}).`);
  };
  if (f.intent === 'jab') hit(1, 0);
  if (f.intent === 'heavy') hit(2.7, 12);
  if (f.intent === 'guard' && move !== 'punch' && move !== 'swing') say(`${N} keeps a guard up.`);
  if (f.intent === 'wait') { f.open = true; say(`${N} is breathing hard. That's an opening.`); }
  if (f.intent === 'grab') { if (dodged || has(35)) say(`${N} grabs at you and misses.`); else { f.held = true; f.hp -= god() ? 0 : 2; say(`${N} has a fistful of your clothes.`); } }
  if (f.hp <= 0) { f.hp = 0; return endFight('lose', foe.wants === 'spar' ? 'You wake up looking at the ceiling. A towel lands on your face.' : 'The ground comes up fast.'); }
  f.round++; plan(f);
}
PASSAGES.Fight = () => {
  const v = State.variables, f = v.fight; if (!f) return link('Go on', 'Street', () => { place = 'Street'; });
  const foe = f.foe, go = (label, move) => link(label, 'Fight', () => fightMove(move)) + '\n';
  if (!f.round) {
    if (foe.wants === 'spar') return `${esc(foe.text)}\n` + go('Start', 'start') + link('Not today', f.back, () => { const tale = v.afterFight; delete v.fight; delete v.afterFight; place = f.back; if (tale) afterFightStory(tale, 'flee', f.back); });
    return `${esc(foe.text)}\n` + (f.early ? 'You spotted this early.\n' + go('Slip away unseen', 'sneak') : '') + go('Fight', 'start') + go('Run', 'run') + go('Talk your way out', 'talk')
      + (foe.wants === 'money' && v.money >= 1 ? go(`Hand over most of your cash (${setup.cash(Math.round(v.money * 60) / 100)})`, 'pay') : '');
  }
  const bar = (name, n, max, low) => `<section class="${low ? 'low' : ''}"><div><span>${esc(name)}</span><span>${Math.max(0, n)} of ${max}</span></div><i><b style="width:${limit(n / max * 100)}%"></b></i></section>`;
  return `<div class="bars duel">${bar('You', f.hp, f.max, f.hp < f.max * .3)}${bar(foe.name, f.foeHp, foe.hp, false)}</div>\n`
    + `<div class="intent">${esc(foe.name)} ${f.read ? INTENTS[f.intent][1] : 'is moving, and you can\'t tell what\'s coming.'}</div>\n`
    + (f.held ? 'You\'re being held. A big swing or a dodge can break you loose.\n' : '') + (f.open ? 'You have an opening. Your next hit is more likely to land and hits harder, and it\'s a good time to run.\n' : '')
    + '<div class="moves">' + [['Punch', 'punch'], ['Big swing', 'swing'], ['Block', 'block'], ['Dodge', 'dodge'], [foe.wants === 'spar' ? '' : 'Run', 'run'], [foe.wants === 'spar' ? '' : 'Talk', 'talk']].filter(m => m[0]).map(m => link(m[0], 'Fight', () => fightMove(m[1]))).join('') + '</div>\n'
    + (foe.wants === 'money' && v.money >= 1 ? go(`Hand over most of your cash (${setup.cash(Math.round(v.money * 60) / 100)})`, 'pay') : '')
    + (foe.wants === 'spar' ? link('Call it a day', 'Fight', () => endFight('flee', 'You bow out, sore but standing.')) : '');
};
