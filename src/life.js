/* =====================================================================
   RENT, STRESS, AROUSAL AND DEBT
   v.home = { tier, dueAt, rent, owed, lateSince, fee, talked, locked, stash, cash, up, since }
   v.loan = { owed, cap, dueAt }
   ===================================================================== */
const LIFE = {
  rooms: [{ name: 'the back room', rent: 110, text: 'One window, one bulb, a sink, a bed. The bathroom is down the hall and shared with nine people.' },
    { name: 'the corner room', rent: 150, text: 'Two windows and your own bathroom. The pipes knock at night, but they\'re your pipes.' }],
  week: 7 * 1440, grace: 3 * 1440, lockout: 14 * 1440, fee: 10, raise: 5, repairs: 25, jobs: 2,
  loans: [50, 100, 200], interest: 1.2, late: 1.15, cap: 2.5, errand: 40
};
const UPGRADES = { bed: ['A better mattress', 40, 'You sleep deeper.'], plate: ['A hot plate', 25, 'You can cook for yourself.'], radio: ['A radio', 20, 'Something to come home to.'] };
const MOMENTS = { alone: 'Time alone', together: 'Going home with someone', client: 'With a client', onstage: 'During a set, between songs', stage: 'After a set on stage', private: 'After a private dance', locked: 'Giving somebody your key', unlocked: 'Being unlocked', askkey: 'Getting the key back', refused: 'Being told no', play: 'Trying something you\'re both into', madeover: 'After an order in the makeover game', dare: 'After a dare' };
const stress = () => Math.round(State.variables.stress ?? 15), desire = () => State.variables.noDesire ? 0 : Math.round(State.variables.desire ?? 10);
let addStress = n => { const v = State.variables; if (!(god() && n > 0)) v.stress = limit((v.stress ?? 15) + n); };
let addDesire = n => { const v = State.variables; if (!v.noDesire && !(god() && n > 0)) v.desire = limit((v.desire ?? 10) + n); };
/* Being stressed or distracted makes risky choices go wrong more often. */
const strain = () => 1 + Math.max(0, stress() - 40) / 150 + Math.max(0, desire() - 60) / (lockItem() ? 400 : 200);
const crimeBossGone = () => { const m = State.variables.marks || {}; return !!(m['brought down Crane'] || m['burned the debts']); };
const days = m => { const d = Math.ceil(m / 1440); return d <= 0 ? 'today' : d === 1 ? 'tomorrow' : `in ${d} days`; };
const cashText = n => setup.cash(n).replace('.00', '');

/* ---------- time passing ---------- */
function lifeTick(hours, asleep) {
  const v = State.variables, h = v.home, loan = v.loan;
  if (god()) { if (h) h.dueAt = Math.max(h.dueAt, v.minutes + 1440); if (loan) loan.dueAt = Math.max(loan.dueAt, v.minutes + 1440); return; }
  const strainNow = (v.hunger < 25 ? .7 : 0) + (v.thirst < 25 ? .5 : 0) + (v.energy < 20 && !asleep ? .5 : 0) + (hurt() > 20 ? .3 : 0) + (h?.owed && !h.locked ? .3 : 0) + (loan && v.minutes > loan.dueAt ? .5 : 0);
  addStress(hours * (strainNow || -.35));
  if (!asleep) addDesire(hours * .45);
  if (h && !h.locked) {
    while (v.minutes >= h.dueAt) {
      h.dueAt += LIFE.week; h.owed += h.rent; h.jobs = 0;
      if (!h.lateSince) { h.lateSince = h.dueAt - LIFE.week; h.fee = false; h.talked = false; }
      setup.say(`${h.dorm ? 'Your room and board is' : 'Rent is'} due: ${cashText(h.owed)}. Pay at ${h.dorm ? 'the bursar\'s office on University Hill' : 'the building office in Eastflats'}.`);
      if (h.dueAt - h.since > 365 * 1440) { h.since += 365 * 1440; h.rent += LIFE.raise; setup.say(`A polite note under the door says rent goes up $${LIFE.raise} from next week.`); }
    }
    if (h.owed && !h.fee && v.minutes > h.lateSince + LIFE.grace + (h.talked ? 4 * 1440 : 0)) { h.owed += LIFE.fee; h.fee = true; setup.say(`A $${LIFE.fee} late fee goes on your rent.`); }
    if (h.owed && v.minutes > h.lateSince + LIFE.lockout) { h.locked = true; h.owed = Math.max(0, h.owed - h.rent); addStress(20); setup.say('Your key doesn\'t fit any more. There\'s a new lock, and a note: your things are in the office until you settle up.'); }
  }
  if (loan) {
    if (crimeBossGone()) { delete v.loan; setup.say('Nobody is left to collect what you owed Crane.'); }
    else while (v.minutes >= loan.dueAt + LIFE.week) { loan.dueAt += LIFE.week; loan.owed = Math.min(loan.cap, Math.round(loan.owed * LIFE.late)); }
  }
}
{
  const pass = setup.pass, rough = setup.sleepStreet, hostel = setup.sleepHostel, shower = setup.shower, recover = setup.recover;
  setup.pass = (h, asleep) => { const ok = pass(h, asleep); lifeTick(h, asleep); return ok; };
  setup.sleepStreet = h => { const cash = State.variables.money; rough(h); addStress(h * .8 + (State.variables.money < cash ? 8 : 0)); };
  setup.sleepHostel = h => { hostel(h); addStress(-h * 1.2); };
  setup.shower = () => { shower(); addDesire(-8); addStress(-3); };
  setup.recover = () => { recover(); addStress(10); };
}
function lifeAfterFight(how, foe) { if (foe.wants !== 'spar') addStress({ win: 2, lose: 14, flee: 6 }[how]); else addStress(-6); }
/* Crane's collector turns up when a loan is late, at most once a day. */
function collector(dest) {
  const v = State.variables, l = v.loan;
  if (!l || god() || !onStreet(dest) || (l.lateAt ? lateDays() < 1 : v.minutes < l.dueAt + 1440) || v.minutes < (l.seen || 0) + 1440 || random(1, 100) > (roughOn() ? Math.min(50, 22 + lateDays() * 2) : 25)) return null;
  l.seen = v.minutes; return all.foes.collect1;
}
function payLoan(n) { const v = State.variables; if (!v.loan) return; v.loan.owed = Math.max(0, Math.round((v.loan.owed - n) * 100) / 100); if (n >= 20 && v.loan.lateAt) v.loan.lateAt = Math.min(v.minutes, v.loan.lateAt + 2 * 1440); if (v.loan.owed < 1) { delete v.loan; setup.say('You\'re square with Crane.'); } }

/* ---------- private moments: blank unless the player has written something for them ---------- */
function playMoment(name, back) {
  const fits = [...Object.values(all.stories).filter(s => s.place === name && canBegin(s) && isTime(s.when) && holds(s.cond)), ...Object.values(all.events).filter(e => e.place === name && canFire(e, name))].filter(x => random(1, 100) <= x.chance);
  const x = fits[random(0, fits.length - 1)]; if (!x) return false;
  State.variables.msg = '';                              // the player's scene replaces the fade to black
  if (x.scenes) startStory(x, back); else { State.variables.ev = { event: x, back }; place = 'Event'; }
  return true;
}

/* ---------- the building in Eastflats ---------- */
const varga = n => { const v = State.variables; v.likes = { ...v.likes, varga1: limit(liking('varga1') + n, -100, 100) }; };
const back = () => '\n' + link('Back to the street', 'Street', () => setup.walk());
PASSAGES.Landlord = () => {
  const v = State.variables, h = v.home, go = (l, f) => link(l, 'Landlord', f) + '\n';
  if (!setup.isOpen('office')) return 'The shutter is down. Office hours are 8 AM to 8 PM.' + back();
  let o = 'Mr. Varga sits behind a desk covered in other people\'s keys. A small television is on with the sound off.\n';
  if (!h) {
    LIFE.rooms.slice(0, 2).forEach((r, i) => { const cost = r.rent * 2; o += `${esc(r.name[0].toUpperCase() + r.name.slice(1))}: ${cashText(r.rent)} a week. ${esc(r.text)}\n` + (v.money >= cost ? go(`Rent ${r.name} (${cashText(cost)}: first week and deposit)`, () => {
      setup.earn(-cost); v.home = { tier: i, rent: r.rent, dueAt: v.minutes + LIFE.week, owed: 0, lateSince: 0, fee: false, talked: false, locked: false, stash: {}, cash: 0, up: {}, since: v.minutes };
      varga(3); addStress(-15); setup.say('He slides a key across the desk. "Don\'t lose it. The last one lost it." It\'s the first door you\'ve been able to lock since you got here.'); }) : `You need ${cashText(cost)} to move in.\n`); });
    return o + back();
  }
  if (h.locked) {
    o += `"${cashText(h.owed)}," he says. "Then we never had this conversation." Your things are in a box behind him.\n`;
    o += v.money >= h.owed ? go(`Settle up (${cashText(h.owed)})`, () => { setup.earn(-h.owed); for (const id in h.stash) giveItem(id, h.stash[id]); setup.earn(h.cash); delete v.home; addStress(-10); setup.say('He hands you the box. The room has gone to somebody else, but there will be others.'); }) : 'You don\'t have it.\n';
    return o + workOff(go) + back();
  }
  if (h.owed) {
    o += `"You're behind," he says. "${cashText(h.owed)}." He says it to the television. If it isn't settled ${days(h.lateSince + LIFE.lockout - v.minutes)}, he changes the lock.\n`;
    if (v.money >= h.owed) o += go(`Pay what you owe (${cashText(h.owed)})`, () => { setup.earn(-h.owed); h.owed = 0; h.lateSince = 0; varga(1); addStress(-12); setup.say('He writes it in the book and shows you the page.'); });
    if (v.money >= 20 && h.owed > 20) o += go('Pay $20 toward it', () => { setup.earn(-20); h.owed -= 20; addStress(-2); });
    if (!h.talked) o += go('Ask for a few more days (charm helps)', () => { h.talked = true; const ok = random(1, 100) <= 40 + skill('charm') * .5 + liking('varga1') * .4; learn('charm', 1); if (ok) { h.lateSince += 4 * 1440; addStress(-5); setup.say('He looks at you properly for the first time. "Four days. Because you asked."'); } else { varga(-3); setup.say('"Everybody asks," he says.'); } });
    o += workOff(go);
  } else {
    o += `You're paid up. Rent is ${cashText(h.rent)}, due ${days(h.dueAt - v.minutes)}.\n`;
    if (v.money >= h.rent) o += go(`Pay next week now (${cashText(h.rent)})`, () => { setup.earn(-h.rent); h.dueAt += LIFE.week; varga(2); addStress(-4); setup.say('"Early," he says, and it might be a compliment.'); });
    const up = LIFE.rooms[1]; if (!h.tier && v.money >= up.rent) o += go(`Move to ${up.name} (${cashText(up.rent)} now, then ${cashText(up.rent)} a week)`, () => { setup.earn(-up.rent); h.tier = 1; h.rent = up.rent; h.dueAt = v.minutes + LIFE.week; addStress(-8); setup.say('You carry everything you own down one corridor. It takes two trips.'); });
    o += go('Move out and get your deposit back', () => { for (const id in h.stash) giveItem(id, h.stash[id]); setup.earn(h.cash + h.rent); delete v.home; setup.say('He counts your deposit out twice, and shakes your hand.'); });
  }
  return o + back();
};
function workOff(go) {
  const v = State.variables, h = v.home;
  if (!h.owed) return '';
  if (v.worked === setup.day()) return 'You\'ve done today\'s repairs.\n';
  if ((h.jobs || 0) >= LIFE.jobs && !h.locked) return 'There\'s nothing left to fix this week.\n';
  if (v.energy < 35) return 'You could work some of it off with repairs, but you\'re too tired.\n';
  return go(`Fix things around the building (4 hr, ${cashText(Math.min(LIFE.repairs, h.owed))} off what you owe)`, () => { v.worked = setup.day(); h.jobs = (h.jobs || 0) + 1; setup.add('energy', -12); setup.add('hygiene', -10); if (!setup.pass(4)) return; h.owed = Math.max(0, h.owed - LIFE.repairs); if (!h.owed) h.lateSince = 0; learn('handy', 2); varga(3); setup.say('Two taps, a hinge, and something in the boiler room you\'d rather not describe.'); });
}
const canAlone = () => !State.variables.noDesire;
PASSAGES.Room = () => {
  const v = State.variables, h = v.home; if (!h || h.locked) return 'The lock has been changed.' + back();
  const go = (l, f, d = 'Room') => link(l, d, f) + '\n', room = LIFE.rooms[h.tier];
  let o = esc(room.text) + '\n' + (h.owed ? `There's a note under the door. You owe ${cashText(h.owed)}.\n` : `${h.dorm ? 'Your room and board is' : 'Rent is'} due ${days(h.dueAt - v.minutes)}.\n`);
  const rest = h.up.bed ? 15 : 13;
  for (const n of [4, 8]) o += go(`Sleep ${n} hours`, () => { if (!setup.pass(n, true)) return; setup.add('energy', rest * n); addStress(-n * (h.up.bed ? 2.4 : 1.8)); setup.say(random(0, 1) ? 'Nobody wakes you.' : 'You sleep with your shoes off.'); });
  if (v.thirst < 95) o += go('Drink from the tap (free)', () => { setup.add('thirst', 50); setup.pass(.1); });
  o += go(h.tier ? 'Take a hot shower' : 'Wash at the sink', () => { if (!setup.pass(.5)) return; setup.add('hygiene', h.tier ? 80 : 40); addDesire(h.tier ? -8 : 0); addStress(h.tier ? -6 : -1); });
  if (h.up.plate) o += v.money >= 3 ? go('Cook something ($3)', () => { setup.earn(-3); setup.add('hunger', 45); setup.add('thirst', 10); train(.5); addStress(-3); setup.pass(.5); setup.say('Rice, an egg, too much pepper. You made it.'); }) : '';
  o += v.practiced === setup.day() ? '' : go('Practice dancing (1 hr)', () => { v.practiced = setup.day(); setup.add('energy', -7); if (!setup.pass(1)) return; learn('dance', 2); train(.6); addStress(-3); setup.say('There\'s just enough floor. The neighbor below bangs on the ceiling, in time.'); });
  if (h.up.radio) o += go('Listen to the radio (1 hr)', () => { setup.pass(1); addStress(-9); setup.say('A late show, two people arguing about birds.'); });
  if (canAlone() && lockItem()) o += 'You\'re locked. Time alone wouldn\'t get you very far.\n';
  else if (canAlone()) o += go('Take some time for yourself (30 min)', () => { if (!setup.pass(.5)) return; addDesire(-75); addStress(-6); setup.say('You lock the door and take your time. It\'s nobody\'s business but yours.'); v.pendMoment = 'alone'; });
  o += mendList(go);
  o += '<h2>Keep things here</h2>\n' + `Cash box: ${cashText(h.cash)}. Nobody can rob you of what you leave here.\n`;
  if (v.money >= 1) o += go('Put all your cash away', () => { const n = v.money; setup.earn(-n); if (!god()) h.cash = Math.round((h.cash + n) * 100) / 100; });
  if (v.money > 20) o += go('Put away all but $20', () => { const n = Math.round((v.money - 20) * 100) / 100; setup.earn(-n); if (!god()) h.cash = Math.round((h.cash + n) * 100) / 100; });
  if (h.cash) o += go('Take the cash box out', () => { setup.earn(h.cash); h.cash = 0; });
  for (const id of bagList()) o += go(`Leave here: ${itemName(id)}`, () => { giveItem(id, -1); h.stash = { ...h.stash, [id]: (h.stash[id] || 0) + 1 }; });
  for (const id in h.stash) if (all.items[id]) o += go(`Take: ${itemName(id)}${h.stash[id] > 1 ? ` (${h.stash[id]} here)` : ''}`, () => { giveItem(id, 1); h.stash = { ...h.stash, [id]: h.stash[id] - 1 }; if (!h.stash[id]) delete h.stash[id]; });
  const todo = Object.keys(UPGRADES).filter(k => !h.up[k]);
  if (todo.length) o += '<h2>Make it better</h2>\n' + todo.map(k => v.money >= UPGRADES[k][1] ? go(`${UPGRADES[k][0]} ($${UPGRADES[k][1]})`, () => { setup.earn(-UPGRADES[k][1]); h.up = { ...h.up, [k]: 1 }; addStress(-5); setup.say(UPGRADES[k][2]); }) : `${UPGRADES[k][0]}: $${UPGRADES[k][1]}.\n`).join('');
  return o + back();
};

/* ---------- borrowing ---------- */
PASSAGES.Lender = () => {
  const v = State.variables, l = v.loan, go = (t, f) => link(t, 'Lender', f) + '\n';
  if (crimeBossGone()) return 'The corner table is empty. Somebody has left a single pistachio shell on it.' + back();
  if (!isTime('late') && !god()) return 'The Lantern is dark. Crane only does business at night.' + back();
  let o = 'Crane keeps the corner table at The Lantern, and a small black notebook.\n';
  if (!l) {
    o += '"I don\'t do paperwork," he says. "I do memory. You bring back a fifth on top, inside a week. After that it gets heavier."\n';
    for (const n of [...LIFE.loans, ...(State.variables.uni?.bill ? [500, 1500] : [])]) o += go(`Borrow $${n} (pay back $${n * LIFE.interest} within a week)`, () => { setup.earn(n); toll('crane', n); v.loan = { owed: Math.round(n * LIFE.interest), cap: Math.round(n * LIFE.cap), dueAt: v.minutes + LIFE.week }; addStress(4); setup.say('He counts it out in soft old bills. It takes no time at all.'); });
  } else {
    o += `"${cashText(l.owed)}," he says without opening the notebook. ${v.minutes > l.dueAt || l.lateAt ? 'It\'s late, and it\'s growing.' : `It's due ${days(l.dueAt - v.minutes)}.`}\n`;
    if (v.money >= l.owed) o += go(`Pay it all (${cashText(l.owed)})`, () => { const n = l.owed; setup.earn(-n); addStress(-15); payLoan(n); });
    if (v.money >= 20 && l.owed > 20) o += go('Pay $20', () => { setup.earn(-20); payLoan(20); });
    o += badJob(go);
    if (v.errand !== setup.day()) o += go(`Run an errand for him (3 hr, $${LIFE.errand} off, street smarts helps)`, () => { v.errand = setup.day(); const bad = random(1, 100) <= helped({ risk: 40, trait: 'smarts' }); learn('smarts', bad ? .8 : 1.6); if (!setup.pass(3)) return; if (bad) { setup.say('Somebody was waiting at the address, and it wasn\'t the person you were sent to see.'); v.pend = 'tough1'; } else { setup.say('You deliver an envelope and don\'t ask.'); payLoan(LIFE.errand); } });
  }
  return o + back();
};
const EXTRA_DOORS = { flats1: () => [['Landlord', 'Building office'], ...(State.variables.home && !State.variables.home.locked ? [['Room', 'Your room']] : [])], old1: () => [['Clinic', 'Walk-in clinic']], lantern1: () => [['Club', 'Marigold House'], ['Lender', 'Crane\'s table'], ['Parlor', 'Tattoo parlor']] };
const extraDoors = id => (EXTRA_DOORS[id]?.() || []).map(([p, n]) => link(n, p, () => { if (p === 'Club') cameIn(); setup.walk(); }) + '\n').join('');
function lifeLine() { const v = State.variables, h = v.home; return [h && (h.locked ? 'Locked out' : h.owed ? `${h.dorm ? 'Board' : 'Rent'} owed ${cashText(h.owed)}` : `${h.dorm ? 'Board' : 'Rent'} due ${days(h.dueAt - v.minutes)}`), uniLine(), ...moneyLine(), sideLine(), v.loan && `You owe Crane ${cashText(v.loan.owed)}`, crimeLine(), nightLine()]; }
