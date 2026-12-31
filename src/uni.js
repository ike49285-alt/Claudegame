/* =====================================================================
   HAVEN CITY UNIVERSITY: how a run begins, halls, fees, lectures, exams and the degree. The people and stories are in campus.js.
   v.uni = { major, from: the Monday it started, know: 0 to 100, heard: day of last lecture, read: [day, times], ate: day, sat: last exam period dealt with, passes, fails in a row, caught, result: { score, day }, best, out, done }
   A room in halls is v.home with dorm: true, so storage, lateness and lockouts work the same way as anywhere else.
   ===================================================================== */
const UNI = { fee: 85, free: 14, guest: 110, back: 40, join: 60, passes: 6, exam: 11, period: 14, grades: [['A', 80, 45], ['B', 65, 65], ['C', 50, 85], ['D', 40, 85], ['F', 0, 85]] };
const MAJORS = { law: ['Law', 'smarts', 'Reading the small print, and then the smaller print.'], trade: ['Business', 'charm', 'Shaking hands, and knowing what it costs.'], eng: ['Engineering', 'handy', 'Why it fell down, and whose fault it was.'], stage: ['Performing arts', 'dance', 'Standing where the light is.'], crime: ['Criminology', 'stealth', 'How they did it. The class takes notes very carefully.'], sport: ['Sports science', 'brawl', 'What a body can do, and how to make it stop.'] };
LIFE.rooms.push({ name: 'your half of Room 14', rent: UNI.fee, text: 'Two beds, two desks, one window, and Marisol\'s law books holding up most of it. The showers are down the hall, and they\'re hot.' });
const uni = () => State.variables.uni, student = () => !!uni() && !uni().out, inHalls = () => !!State.variables.home?.dorm;
const uniDay = () => setup.day() - uni().from, examIn = () => { const d = uniDay(), c = Math.floor(d / UNI.period), at = c * UNI.period + UNI.exam; return d < 0 ? at - d : (d > at || uni().sat >= c ? at + UNI.period : at) - d; };
const period = () => Math.floor(uniDay() / UNI.period);
const gradeOf = n => UNI.grades.find(g => n >= g[1]);
const hallsHome = v => ({ dorm: true, tier: 2, rent: UNI.fee, dueAt: v.minutes + UNI.free * 1440, owed: 0, lateSince: 0, fee: false, talked: false, locked: false, stash: {}, cash: 0, up: {}, since: v.minutes });
const nextMonday = () => setup.day() + (7 - weekday()) % 7;
const enroll = (major, from) => { State.variables.uni = { ...(uni() || { know: 0, passes: 0 }), major, from, fails: 0, caught: 0, sat: -1, out: false, read: [0, 0] }; delete uni().result; };
const focus = () => { const v = State.variables; return (v.energy < 30 ? .55 : 1) * (stress() > 70 ? .7 : 1) * (v.hunger < 20 ? .75 : 1); };
const learnt = n => { uni().know = limit(uni().know + n); };
MARK_FX['has a degree'] = v => { if (v.uni) v.uni.done = true; };

/* ---------- how it begins ---------- */
PASSAGES.Start = () => {
  State.variables.area = 'uni1';
  let o = `The bus stops at the top of University Hill, and sighs, and lets you off. You have a jacket, what's in your pockets, and a letter that says you've got a place.\nThis is Haven City. People come here grown, on buses like yours. Nobody here is under eighteen, and at the university most of them are a good way past it: bus drivers, bakers, a bishop, all starting again. The ones who stay are men and trans women, every last one, and nobody remembers who started it. It's just who the city is for.\nYour needs run from 0 to 100, and higher is better. If thirst, hunger or energy hits zero, you collapse.\n"Name," says the porter. "And what are you here to study?"\n`;
  for (const k in MAJORS) o += link(`${MAJORS[k][0]} (${SKILLS[MAJORS[k][1]].toLowerCase()})`, 'Room', () => { const v = State.variables; enroll(k, 1); v.home = hallsHome(v); v.area = 'uni1'; v.pendStory = 'arrive1'; learn(MAJORS[k][1], 5); setup.say(`"${MAJORS[k][0]}," says the porter, writing it down. "${MAJORS[k][2]}" He slides a key across. "Room 14. You're sharing. Mind the third stair."`); }) + '\n';
  return o + 'Or you could give him back the letter.\n' + link('"I\'m not here to study." Walk down into the city with nothing', 'Street', () => { State.variables.area = 'home'; });
};

/* ---------- days passing ---------- */
function uniTick() {
  const v = State.variables, u = v.uni; if (!u || !student()) return; const day = setup.day();
  if (u.tick === undefined) u.tick = day; if (u.tick < day) { u.know = limit(u.know - (day - u.tick) * .6); u.tick = day; }
  if (u.result && day >= u.result.day) results();
  if (u.done || u.out) return;
  const c = period(), d = uniDay(); if (d < 0) return; const due = d % UNI.period > UNI.exam ? c : c - 1;
  if ((u.sat ?? -1) < due) { u.sat = due; setup.say('The exam\'s been and gone, and there was an empty chair in row nine.'); settle(0); }
}
function results() { const u = uni(), r = u.result; delete u.result; if (r.caught) return settle(0, true); settle(r.score); }
function settle(score, caught) {
  const v = State.variables, u = uni(), g = gradeOf(score), h = v.home; if (!g || !u) return; u.last = g[0]; u.know = limit(u.know * .55);
  if (g[0] === 'F') { u.fails++; addStress(14); if (caught) u.caught++; if (u.fails >= 2 || u.caught >= 2) { u.out = true; if (h?.dorm) h.rent = UNI.guest; setup.say(`There's a letter with the crest on it. You're off the course. ${h?.dorm ? `You can stay in halls as a guest, at ${cashText(UNI.guest)} a week. ` : ''}The bursar can let you back on.`); } else setup.say(`The lists are up. ${caught ? 'Next to your name it says VOID.' : 'You failed.'} You're on probation: fail the next one and you're off the course.`); return; }
  u.fails = 0; u.passes++; addStress(g[0] === 'A' ? -18 : -8); learn(MAJORS[u.major][1], g[0] === 'A' ? 5 : 3);
  if (h?.dorm) h.rent = g[2]; else if (g[0] === 'A') setup.earn(40);
  setup.say(`The lists are up. You got ${g[0] === 'A' ? 'an A' : 'a ' + g[0]}. ${h?.dorm ? (g[2] < UNI.fee ? `That's a scholarship: fees are ${cashText(g[2])} a week until the next one.` : `Fees stay at ${cashText(g[2])} a week.`) : g[0] === 'A' ? 'There\'s a $40 prize with it.' : ''} That's ${u.passes} of ${UNI.passes} for your degree.`);
  if (u.passes >= UNI.passes && !u.done) { u.done = true; v.pendStory = 'grad1'; }
}
{
  const pass = setup.pass, land = PASSAGES.Landlord, doors = EXTRA_DOORS.flats1;
  setup.pass = (h, asleep) => { const ok = pass(h, asleep); uniTick(); return ok; };
  PASSAGES.Landlord = () => inHalls() && setup.isOpen('office') ? 'Mr. Varga sits behind a desk covered in other people\'s keys. A small television is on with the sound off.\n"You\'ve got a bed on the hill," he says. "One bed at a time. Give theirs up first, and then come and see me."' + back() : land();
  EXTRA_DOORS.flats1 = () => doors().filter(d => d[0] !== 'Room' || !inHalls());
  EXTRA_DOORS.uni1 = () => [...(inHalls() && !State.variables.home.locked ? [['Room', 'Your room in halls']] : []), ['Bursar', 'The bursar\'s office']];
}
const uniLine = () => { const u = uni(); if (!u) return ''; if (u.done) return 'Graduate'; if (u.out) return 'Off the course'; const n = examIn(); return n === 0 ? 'Exam today' : `Exam in ${n} day${n > 1 ? 's' : ''}`; };

/* ---------- on the hill ---------- */
function uniLinks() {
  const v = State.variables, u = uni(), h = setup.hourOfDay(), go = (l, f, d = 'Street', c) => link(l, d, f, c) + '\n'; let o = '<h2>Your day</h2>\n', eat = '';
  if (h >= 7 && h < 21) eat = inHalls() && !v.home.locked && u?.ate !== setup.day() ? go('Eat in the canteen (free once a day)', () => { if (u) u.ate = setup.day(); canteen(); }) : v.money >= 4 || god() ? go('Eat in the canteen ($4)', () => { setup.earn(-4); canteen(); }) : '';
  if (!u) return o + 'You\'re not a student here. The bursar could change that.\n' + eat;
  if (u.out) return o + 'You\'re off the course. The bursar\'s the one to see.\n' + eat;
  if (u.done) return o + eat;
  const n = examIn(), work = weekday() < 5;
  if (n === 0) o += h < 9 ? 'The exam\'s at nine, in the great hall.\n' : h < 12 ? go('Go in and sit the exam (3 hr)', startExam, 'Exam', 'main') : 'The doors of the great hall are shut. You can hear pens.\n';
  else if (work && uniDay() >= 0) o += u.heard === setup.day() ? 'You\'ve had today\'s lecture.\n' : h >= 7 && h < 11 ? go(h < 9.1 ? `Go to the ${MAJORS[u.major][0].toLowerCase()} lecture (2 hr)` : 'Slip into the lecture late (2 hr)', lecture, 'Street', 'main') : h < 7 ? 'Lectures start at nine.\n' : 'Lectures are over for today.\n';
  else o += uniDay() < 0 ? `Your course starts in ${-uniDay()} day${uniDay() < -1 ? 's' : ''}.\n` : 'No lectures at the weekend.\n';
  return o + `<p class="soft">Ready for the exam: ${u.know >= 80 ? 'as you\'ll ever be' : u.know >= 60 ? 'nearly' : u.know >= 40 ? 'shaky' : u.know >= 20 ? 'not very' : 'not at all'}. ${u.passes} of ${UNI.passes} exams passed.${u.fails ? ' You\'re on probation.' : ''}</p>\n` + eat;
}
function canteen() { inside(() => { setup.add('hunger', 42); setup.add('thirst', 14); setup.pass(.5); }); addStress(-2); setup.say(['It\'s pie. It\'s nearly always pie.', 'Soup, bread, and a very strong opinion about both from the man with the ladle.', 'Eggs on something. You sit with the second floor, and they argue about whether the something is toast.'][random(0, 2)]); }
const LECTURES = {
  law: ['A man bought a horse, in 1811, and it was dead. You spend two hours on whose fault that was.', 'It all turns on one comma. Voss lets it hang there for a full minute.'], trade: ['You sell a pen to the person next to you. They sell it back to you for more.', 'Today it\'s how to say no so that they thank you for it.'], eng: ['It\'s a film of a bridge falling down. You watch it eleven times. By the end, you can see it wanting to.', 'You build a tower out of paper. Yours holds up a shoe.'],
  stage: ['Two hours on how to walk into a room. You\'ve been doing it wrong all your life.', 'You\'re a tree. Then you\'re a tree with a secret. It\'s harder than it sounds.'], crime: ['The guest speaker\'s a retired burglar. Nobody can find the projector afterwards.', 'It\'s the art of not being remembered. You can\'t remember who taught it.'], sport: ['You learn the names of eleven things in your shoulder, and then how each one goes wrong.', 'It\'s balance today. You spend an hour finding out where your middle is.'] };
function lecture() {
  const u = uni(), late = setup.hourOfDay() >= 9.1, f = focus(); u.heard = setup.day(); const wait = Math.max(0, 9 - setup.hourOfDay()); if (!inside(() => setup.pass(wait + 2))) return; setup.add('energy', -3);
  learnt((late ? 4.5 : 7.5) * f); learn(MAJORS[u.major][1], late ? .9 : 1.5); setup.say(LECTURES[u.major][random(0, 1)] + (f < .8 ? ' Your eyes keep closing. Not much of it goes in.' : late ? ' "Good afternoon," says the lecturer, as you climb over eleven people.' : ''));
}
function studyLink(back) {
  const u = uni(); if (!u || u.out || u.done) return ''; const done = u.read?.[0] === setup.day() ? u.read[1] : 0; if (done >= 3 && !god()) return 'You\'ve read the same line nine times. That\'s enough for today.\n';
  const mari = back === 'Room' && whereIs(all.people.mari1) === 'Room' && liking('mari1') >= 15; return link(mari ? 'Study with Marisol (2 hr)' : 'Study (2 hr)', back, () => { const f = focus(); u.read = [setup.day(), done + 1]; if (!setup.pass(2)) return; setup.add('energy', -5); addStress(mari ? 0 : 4); if (mari) like('mari1', 1); learnt((6.5 - done * 1.3) * f * (mari ? 1.15 : 1)); learn('smarts', .5); setup.say(f < .8 ? 'You turn the pages. The pages turn back.' : mari ? 'She asks, you answer. You ask, she answers. You both look it up, and you were both wrong.' : ['It makes sense. You check that it still makes sense when you look away.', 'You fill four pages. Two of them are even about it.'][random(0, 1)]); }) + '\n';
}
{ const room = PASSAGES.Room; PASSAGES.Room = () => { const o = room(); if (!inHalls() || State.variables.home.locked) return o; const s = studyLink('Room'), i = o.indexOf('\n'); return s ? o.slice(0, i + 1) + s + o.slice(i + 1) : o; }; }

/* ---------- the exam ---------- */
const QUESTIONS = ['1. "It depends." Discuss.', '2. Explain it to somebody who was asleep.', '3. What went wrong, and when should they have noticed?', '4. Compare the two diagrams. One of them is a mistake.', '5. "Everybody knows that." Do they?', '6. Draw it. Marks will not be given for the horse.', '7. Which of these is the odd one out, and does it know?', '8. In your own words. Not Voss\'s.', '9. Argue against yourself, and lose.', '10. What would you have done?', '11. Give three reasons. The third one should be good.', '12. Say what the question should have been, and answer that.'];
function startExam() { const v = State.variables; const q = QUESTIONS.map((_, i) => i).sort(() => Math.random() - .5).slice(0, 5).sort((a, b) => a - b); v.exam = { q, i: 0, left: 180, score: 0, bluffs: 0, peeks: 0 }; place = 'Exam'; setup.say('Four hundred desks, four hundred people, and one clock. "You may turn over your papers," says Voss, "whenever you feel brave enough."'); }
function endExam(caught) {
  const v = State.variables, e = v.exam, u = uni(), mins = 180 - Math.max(0, e.left); delete v.exam; place = 'area:uni1'; u.sat = period(); u.result = { score: caught ? 0 : Math.round(e.score), day: setup.day() + 1, caught: !!caught }; if (e.crib) giveItem('crib1', -1); setup.add('energy', -6); inside(() => setup.pass(Math.max(.5, mins / 60)));
  if (caught) { addStress(20); setup.say('Voss doesn\'t shout. He lifts the paper off your desk by one corner, as if it was wet, and writes one word on it. The whole hall listens to you walk out.'); } else { addStress(-6); setup.say('Pens down. Outside, everybody\'s asking everybody what they put for the one with the horse. The lists go up tomorrow.'); }
}
PASSAGES.Exam = () => {
  const v = State.variables, e = v.exam; if (!e) return link('Go on', 'Exam', () => { place = 'area:uni1'; });
  const u = uni(), go = (l, mins, pts) => link(l, 'Exam', () => { place = 'Exam'; const got = pts(); if (!v.exam) return; e.left -= mins; e.score += limit(got, 0, 20); e.i++; if (e.i >= 5 || e.left <= 0) endExam(); }) + '\n';
  const fog = (v.energy < 25 ? 3 : 0) + (stress() > 70 ? 2.5 : 0), caught = risk => { if (random(1, 100) > helped({ risk, trait: 'stealth' })) return false; endExam(true); return true; };
  let o = `<div class="intent">${esc(QUESTIONS[e.q[e.i]])}</div>\nQuestion ${e.i + 1} of 5. ${e.left} minutes left.${fog ? ' Your head\'s full of wool.' : ''}\n`;
  o += go('Write down what you know (30 min)', 30, () => { setup.say(u.know > 55 ? 'You know this one. Your hand can\'t keep up.' : 'You know some of it. You write that bit twice.'); return u.know * .2 + random(-2, 4) - fog; });
  if (e.left >= 50) o += go('Take your time over it (55 min)', 55, () => { setup.say('You make a plan. You\'ve never made a plan before. It\'s wonderful.'); return u.know * .2 + random(3, 7) - fog; });
  o += go('Write beautifully about nothing (15 min, charm helps)', 15, () => { const n = 5 + skill('charm') * .1 + random(0, 4) - e.bluffs * 3; e.bluffs++; setup.say(e.bluffs > 1 ? 'There\'s only so much of this a person can read, and Voss has read it all.' : 'It says nothing at all, in lovely long sentences.'); return n; });
  o += go('Look at the paper next to you (stealth helps)', 25, () => { if (caught(34 + e.peeks * 12)) return 0; e.peeks++; learn('stealth', .8); setup.say('The man next to you has enormous handwriting. It\'s practically his fault.'); return random(11, 17); });
  if (carrying('crib1')) o += go('Unfold the answers inside your pen (stealth helps)', 20, () => { e.crib = 1; if (caught(22 + e.peeks * 8)) return 0; e.peeks++; setup.say('It\'s all there, in tiny writing. Your heart\'s so loud that you\'re sure he can hear it.'); return random(16, 20); });
  return o + link('Put your pen down and leave', 'Exam', () => endExam()) + '\n';
};

/* ---------- the bursar ---------- */
PASSAGES.Bursar = () => {
  const v = State.variables, u = uni(), h = v.home, hall = inHalls(), go = (l, f) => link(l, 'Bursar', f) + '\n', hr = setup.hourOfDay(); if ((hr < 8 || hr >= 18) && !god()) return 'The shutter\'s down. A card says: 8 TO 6. IF YOU\'RE CRYING, KNOCK.' + back();
  let o = 'The bursar is a small round man with a big square ledger. He looks sorry before you\'ve said anything.\n';
  if (u?.out) o += v.money >= UNI.back || god() ? go(`Get back on the course (${cashText(UNI.back)})`, () => { setup.earn(-UNI.back); enroll(u.major, nextMonday()); if (hall) h.rent = UNI.fee; setup.say('"Everybody gets a second go," he says. "I had four." You start again on Monday.'); }) : `It's ${cashText(UNI.back)} to get back on the course.\n`;
  if (!u) { o += `"It's ${cashText(UNI.join)} to register," he says. "${h ? 'You\'d keep your own place in the city.' : 'There\'s a bed in halls with it, and the first two weeks are free.'}"\n`; for (const k in MAJORS) o += v.money >= UNI.join || god() ? go(`Register for ${MAJORS[k][0]}`, () => { setup.earn(-UNI.join); enroll(k, nextMonday()); if (!v.home) v.home = hallsHome(v); setup.say(`"${MAJORS[k][2]}" He stamps something. ${v.home.dorm ? 'He slides you the key to Room 14. ' : ''}You start on Monday.`); if (v.home.dorm && !v.tales?.arrive1) v.pendStory = 'arrive1'; }) : ''; }
  if (hall) {
    o += h.owed ? h.locked ? `"You're ${cashText(h.owed)} behind," he says, "and I've had to change the lock. I'm so sorry. Your things are quite safe."\n` : `"You're ${cashText(h.owed)} behind," he says. If it isn't settled ${days(h.lateSince + LIFE.lockout - v.minutes)}, he has to change the lock.\n` : `Your fees are paid up. They're ${cashText(h.rent)} a week, due ${days(h.dueAt - v.minutes)}.\n`;
    if (h.owed && v.money >= h.owed) o += go(`Pay what you owe (${cashText(h.owed)})`, () => { setup.earn(-h.owed); h.owed = 0; h.lateSince = 0; addStress(-12); if (h.locked) { h.locked = false; h.dueAt = Math.max(h.dueAt, v.minutes + LIFE.week); setup.say('He gives you the key back with both hands.'); } else setup.say('He draws a line in the ledger, and looks as if he\'d like to hug you.'); });
    if (v.money >= 20 && h.owed > 20) o += go('Pay $20 toward it', () => { setup.earn(-20); h.owed -= 20; addStress(-2); });
    if (h.owed && !h.talked && !h.locked) o += go('Ask for a few more days', () => { h.talked = true; h.lateSince += 4 * 1440; addStress(-5); setup.say('"Four days," he says straight away. "I\'d say more, but I\'ve got a bursar."'); });
    if (h.owed && v.worked !== setup.day()) o += v.energy < 30 ? 'You could work some off in the kitchens, but you\'re too tired.\n' : go(`Scrub pans in the kitchens (4 hr, ${cashText(Math.min(30, h.owed))} off what you owe)`, () => { v.worked = setup.day(); setup.add('energy', -10); setup.add('hygiene', -10); if (!inside(() => setup.pass(4))) return; h.owed = Math.max(0, h.owed - 30); if (!h.owed) { h.lateSince = 0; if (h.locked) { h.locked = false; h.dueAt = Math.max(h.dueAt, v.minutes + LIFE.week); setup.say('That\'s all of it. He gives you your key back.'); } } setup.add('hunger', 20); setup.say('There\'s one pan that\'s been soaking since before the war. You leave it for the next person. That\'s the tradition.'); });
    if (!h.owed && v.money >= h.rent) o += go(`Pay the next week now (${cashText(h.rent)})`, () => { setup.earn(-h.rent); h.dueAt += LIFE.week; addStress(-4); setup.say('"Early!" he says. He shows the man at the next desk.'); });
    if (!h.locked) o += v.leaving ? go('Yes, give up the room', () => { delete v.leaving; for (const id in h.stash) giveItem(id, h.stash[id]); setup.earn(h.cash); delete v.home; setup.say('You hand in your key. You can still go to lectures. Marisol\'s left the light on, which doesn\'t help.'); }) + go('No, keep it', () => { delete v.leaving; }) : go('Give up your room in halls', () => { v.leaving = true; });
  }
  if (u?.done || v.marks?.['has a degree']) o += '<h2>Careers</h2>\n' + (weekday() > 4 ? 'The firms on Glass Row are shut at the weekend.\n' : v.temped === setup.day() ? 'You\'ve done your day.\n' : hr > 11 ? 'Office work starts in the morning.\n' : v.hygiene < 45 ? 'You\'d need to be cleaner than that for an office.\n' : go('Take a day\'s work at a firm on Glass Row (8 hr, $115)', () => { v.temped = setup.day(); setup.add('energy', -10); if (!inside(() => setup.pass(8))) return; setup.earn(115); learn('smarts', 1); addStress(4); setup.say('You sit in a tall blue building, and people bring you coffee, and ask you what you think.'); }));
  return o + back();
};
