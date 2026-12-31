/* =====================================================================
   HAVEN CITY UNIVERSITY: how a run begins, halls, fees, the timetable, registration, exams, grades and the degree. The catalog is in courses.js; people and stories are in campus.js.
   Fall starts on the first Monday from September 1 (15 weeks), spring from January 15 (16 weeks, one off), and summer from June 1 (8 weeks, optional). 3 credits a course, 120 for a degree: 12 courses in a field, 6 core, and electives.
   v.uni = { v: 3, major, from: day, log: [[course, term key, grade]], cur: [{ id, slot, know, hit, work, mid, fin, join }], key: term they're for, closed: last term graded, fee, low: bad terms in a row, caught, out, done, extra: credits from older saves, ate, read: [day, times], went: [day, ids] }
   A room in halls is v.home with dorm: true, so storage, lateness and lockouts work the same way as anywhere else.
   ===================================================================== */
const UNI = { fee: 85, free: 14, guest: 125, back: 40, join: 60, credits: 120, most: 6, summer: 2, marks: [['A', 85, 4], ['B', 72, 3], ['C', 58, 2], ['D', 48, 1], ['F', 0, 0]], part: { att: .1, work: .2, mid: .25, fin: .45 } };
const TERMS = [{ name: 'Spring', from: [1, 15], weeks: 16, off: 8, mid: 7, essay: 12 }, { name: 'Summer', from: [6, 1], weeks: 8, off: -1, mid: 3, essay: 5 }, { name: 'Fall', from: [9, 1], weeks: 15, off: -1, mid: 7, essay: 11 }];
const SLOTS_U = [[[0, 2, 4], 9, 1], [[0, 2, 4], 10, 1], [[0, 2, 4], 11, 1], [[0, 2, 4], 13, 1], [[0, 2, 4], 14, 1], [[1, 3], 9, 1.5], [[1, 3], 11, 1.5], [[1, 3], 14, 1.5], [[1, 3], 18, 1.5]];
const hourText = h => `${Math.floor(h) % 12 || 12}${h % 1 ? ':30' : ''} ${h < 12 ? 'AM' : 'PM'}`, slotText = i => `${SLOTS_U[i][0].length === 3 ? 'Mon, Wed, Fri' : 'Tue, Thu'} at ${hourText(SLOTS_U[i][1])}`;
const CAT = {};
for (const f in MAJORS) MAJORS[f].courses.forEach((c, i) => { const [title, text] = c.split('|'); CAT[f + i] = { id: f + i, title, text, field: f, i, level: i < 3 ? 1 : i < 7 ? 2 : i < 10 ? 3 : i < 11 ? 4 : 5, skill: MAJORS[f].skill }; });
CORE.forEach((c, i) => { const [title, text] = c.split('|'); CAT['core' + i] = { id: 'core' + i, title, text, field: 'core', level: 1, skill: ['smarts', 'smarts', 'charm', 'smarts', 'smarts', 'charm'][i] }; });
ELECTIVES.forEach((c, i) => { const [title, text, skill] = c.split('|'); CAT['free' + i] = { id: 'free' + i, title, text, field: 'free', level: 1, skill }; });
const codeOf = c => `${c.field === 'core' ? 'Core' : c.field === 'free' ? 'Elective' : `${MAJORS[c.field].name} ${c.level > 4 ? 499 : c.level * 100 + c.i + 1}`}`;
LIFE.rooms.push({ name: 'your half of Room 14', rent: UNI.fee, text: 'Two beds, two desks, one window, and Marisol\'s law books holding up most of it. The showers are down the hall, and they\'re hot.' });

/* ---------- terms ---------- */
const termOf = (Y, k) => { const T = TERMS[k]; let start = Y * 365 + doyOf(...T.from); while (weekdayAt(start)) start++; return { ...T, k, key: Y * 3 + k, start, end: start + T.weeks * 7, midAt: start + T.mid * 7 + 4, essayAt: start + T.essay * 7 + 4, finals: start + (T.weeks - 1) * 7, addBy: start + 11 }; };
const termByKey = key => termOf(Math.floor(key / 3), mod(key, 3));
/* The term that's on, or the next one to start. */
const termFrom = a => { for (let key = (Math.floor(a / 365) - 1) * 3; ; key++) { const t = termByKey(key); if (t.end > a) return t; } };
const thisTerm = () => termFrom(absDay());
const regTerm = () => { const t = thisTerm(), a = absDay(); return uni()?.closed === t.key || a > t.addBy ? termByKey(t.key + 1) : t; };
const teaches = (t, a) => { const w = Math.floor((a - t.start) / 7); return w >= 0 && w < t.weeks - 1 && w !== t.off && weekdayAt(a) < 5 && !holidayAt(a) && a !== t.midAt; };
const meetings = (t, slot, from = t.start) => { let n = 0; for (let a = Math.max(from, t.start); a < t.finals; a++) if (teaches(t, a) && SLOTS_U[slot][0].includes(weekdayAt(a))) n++; return n; };
/* Every course runs at three different times, and they change from term to term. */
const sections = (id, key) => { const n = [...id].reduce((x, c) => x * 31 + c.charCodeAt(0) | 0, key * 77), s = []; for (let i = 0; s.length < 3; i++) { const x = Math.floor(roll(n, i) * SLOTS_U.length); if (!s.includes(x)) s.push(x); } return s.sort((a, b) => a - b); };
const finalAt = (t, i) => ({ day: t.finals + Math.min(i, 4), h: i > 4 ? 14 : 9 });

/* ---------- the student ---------- */
function uni() {
  const u = State.variables.uni; if (!u || u.v === 3) return u;
  const n = State.variables.uni = { v: 3, major: own(MAJORS, u.major) ? u.major : 'law', from: Math.min(u.from || 1, setup.day()), log: [], cur: [], fee: UNI.fee, low: 0, caught: 0, out: !!u.out, done: !!u.done, extra: (u.passes || 0) * 6, ate: u.ate, read: [0, 0], went: [0, []] };      // from the first version, which had six exams
  if (!n.done && !n.out) starter(); return n;
}
const student = () => !!uni() && !uni().out, inHalls = () => !!State.variables.home?.dorm, uniDay = () => setup.day() - uni().from;
const passed = id => uni().log.some(l => l[0] === id && l[2] !== 'F'), taking = id => uni().cur.some(c => c.id === id);
const credits = () => uni().extra + new Set(uni().log.filter(l => l[2] !== 'F').map(l => l[0])).size * 3;
const inField = (f, lv) => Object.values(CAT).filter(c => c.field === f && (!lv || c.level === lv) && passed(c.id)).length;
const gradePoint = g => UNI.marks.find(m => m[0] === g)[2], gpaOf = list => list.length ? list.reduce((n, l) => n + gradePoint(l[2]), 0) / list.length : 0, gpa = () => gpaOf(uni().log);
const yearName = () => { const c = credits(); return c >= 90 ? 'final year' : c >= 60 ? 'third year' : c >= 30 ? 'second year' : 'first year'; };
const minors = () => Object.keys(MAJORS).filter(f => f !== uni().major && inField(f) >= 5);
const lacks = () => ({ credits: Math.max(0, UNI.credits - credits()), field: 12 - inField(uni().major), core: CORE.length - inField('core'), intern: passed('intern') ? 0 : 1 });
function cantTake(id) {
  const c = CAT[id], f = c.field; if (passed(id)) return 'passed'; if (taking(id)) return 'you\'re in it'; if (!own(MAJORS, f) || c.level === 1) return '';
  const name = MAJORS[f].name; if (c.level === 2) return inField(f, 1) >= 2 ? '' : `needs two ${name} courses at 100 level`; if (c.level === 3) return inField(f, 2) >= 3 ? '' : `needs three at 200 level`; if (c.level === 4) return inField(f, 3) >= 2 ? '' : 'needs two at 300 level';
  return f !== uni().major ? 'only for people whose field it is' : !passed(f + 10) ? 'needs the senior seminar' : credits() < 90 ? 'needs 90 credits' : '';
}
const clash = slot => uni().cur.find(c => c.slot === slot);
function signUp(id, slot) { const u = uni(), t = regTerm(); if (u.key !== t.key) { u.key = t.key; u.cur = []; } u.cur.push({ id, slot, know: 0, hit: 0, work: 0, join: Math.max(absDay(), t.start) }); }
/* Four sensible classes, so nobody has to plan a timetable before they've unpacked. */
function starter() {
  const u = uni(), t = regTerm(); if (u.key !== t.key) { u.key = t.key; u.cur = []; }
  for (const pool of [Object.values(CAT).filter(c => c.field === u.major), Object.values(CAT).filter(c => c.field === u.major), Object.values(CAT).filter(c => c.field === 'core'), offered(t.key).map(id => CAT[id])]) { const c = pool.find(c => !cantTake(c.id) && sections(c.id, t.key).some(s => !clash(s))); if (c) signUp(c.id, sections(c.id, t.key).find(s => !clash(s))); }
}
const offered = key => ELECTIVES.map((_, i) => 'free' + i).sort((a, b) => roll(key * 13, +a.slice(4)) - roll(key * 13, +b.slice(4))).slice(0, 12);
const hallsHome = v => ({ dorm: true, tier: 2, rent: UNI.fee, dueAt: v.minutes + UNI.free * 1440, owed: 0, lateSince: 0, fee: false, talked: false, locked: false, stash: {}, cash: 0, up: {}, since: v.minutes });
const enroll = major => { const old = uni() || {}; State.variables.uni = { v: 3, major, from: old.from || setup.day(), log: old.log || [], cur: [], closed: old.closed, fee: UNI.fee, low: 0, caught: 0, out: false, done: false, extra: old.extra || 0, read: [0, 0], went: [0, []] }; starter(); };
const focus = () => { const v = State.variables; return (v.energy < 30 ? .55 : 1) * (stress() > 70 ? .7 : 1) * (v.hunger < 20 ? .75 : 1) * (foggy() ? .8 : 1); };
MARK_FX['has a degree'] = v => { if (v.uni) v.uni.done = true; };

/* ---------- how it begins ---------- */
PASSAGES.Start = () => {
  State.variables.area = 'uni1';
  let o = `The bus stops at the top of University Hill, and sighs, and lets you off. It's Monday, the first of September. You have a jacket, what's in your pockets, and a letter that says you've got a place.\nThis is Haven City. People come here grown, on buses like yours. Nobody here is under eighteen, and at the university most of them are a good way past it: bus drivers, bakers, a bishop, all starting again. The ones who stay are men and trans women, every last one, and nobody remembers who started it. It's just who the city is for.\nYour needs run from 0 to 100, and higher is better. If thirst, hunger or energy hits zero, you collapse.\n"Name," says the porter. "And what's your field? You can change it later. Everybody does."\n`;
  for (const k in MAJORS) o += link(`${MAJORS[k].name} (${SKILLS[MAJORS[k].skill].toLowerCase()})`, 'Room', () => { const v = State.variables; enroll(k); v.home = hallsHome(v); v.area = 'uni1'; v.pendStory = 'arrive1'; learn(MAJORS[k].skill, 5); setup.say(`"${MAJORS[k].name}," says the porter, writing it down. "${MAJORS[k].line}" He slides a key across. "Room 14. You're sharing. Mind the third stair."`); }) + '\n';
  return o + 'Or you could give him back the letter.\n' + link('"I\'m not here to study." Walk down into the city with nothing', 'Street', () => { State.variables.area = 'home'; });
};

/* ---------- days passing ---------- */
function uniTick() {
  const v = State.variables, u = uni(); if (!u) return; const a = absDay(), h = setup.hourOfDay();
  if (!u.out && u.cur.length) {
    const t = termByKey(u.key), last = finalAt(t, u.cur.length - 1);
    if ((a > t.midAt || (a === t.midAt && h >= 13)) && !v.exam) { const miss = u.cur.filter(c => c.mid === undefined && c.join <= t.midAt); if (miss.length) { for (const c of miss) c.mid = 0; if (a <= t.midAt + 7) setup.say('The midterms have been and gone, and there was an empty chair in row nine.'); } }
    if (a > t.finals + 4 || (a === last.day && h >= last.h + 4 && !v.exam) || u.cur.every(c => c.fin !== undefined)) closeTerm(t);
  }
  if (v.home?.dorm) { const t = thisTerm(); v.home.rent = u.out || u.done || ( t.k !== 1 && a > t.addBy && u.closed !== t.key && (u.key !== t.key || !u.cur.length)) ? UNI.guest : u.fee; }
}
function scoreOf(c, t) { const n = meetings(t, c.slot, c.join) * .9 || 1; return UNI.part.att * 100 * Math.min(1, c.hit / n) + UNI.part.work * c.work + UNI.part.mid * (c.mid ?? c.fin ?? 0) + UNI.part.fin * (c.fin ?? 0); }
function closeTerm(t) {
  const v = State.variables, u = uni(), list = u.cur.map(c => { const s = c.void ? 0 : scoreOf(c, t); return [c.id, t.key, UNI.marks.find(m => s >= m[1])[0]]; }); const kept = u.cur; u.cur = []; u.closed = t.key; u.log = [...u.log, ...list]; if (!list.length) return;
  for (const c of kept) if (c.book) setup.earn(4);
  const g = gpaOf(list); for (const l of list) if (l[2] !== 'F') learn(CAT[l[0]].skill, l[2] === 'A' ? 2 : 1); if (own(MAJORS, u.major)) addStress(g >= 3 ? -16 : g >= 2 ? -8 : 12);
  setup.say(`${t.name} grades are up. ${list.map(l => `${CAT[l[0]].title}: ${l[2]}`).join('. ')}. That's ${g.toFixed(1)} for the term, and ${Math.min(credits(), 999)} credits in all.`);
  if (u.done) return; u.fee = g >= 3.7 ? 45 : g >= 3 ? 65 : UNI.fee; u.off = g >= 3.7 ? .25 : g >= 3 ? .1 : 0;
  if (g < 2 || u.caught >= 2) { u.low++; if (u.low >= 2 || u.caught >= 2) { u.out = true; setup.say(`There's a letter with the crest on it. You've been suspended.${inHalls() ? ` You can stay in halls as a guest, at ${cashText(UNI.guest)} a week.` : ''} The bursar can let you back on.`); return; } setup.say('You\'re on probation. Get at least a 2.0 next term, or you\'ll be suspended.'); }
  else { u.low = 0; if (u.off) setup.say(`That's a merit scholarship: ${u.off * 100}% off next term's tuition${inHalls() ? `, and your room's ${cashText(u.fee)} a week` : ''}. It's in a very large envelope, for what it is.`); }
  const l = lacks(); if (!l.credits && !l.field && !l.core && !l.intern) { u.done = true; v.pendStory = 'grad1'; } else setup.say(`Sign up for ${regTerm().name.toLowerCase()} at the registry.`);
}
{
  const pass = setup.pass, land = PASSAGES.Landlord, doors = EXTRA_DOORS.flats1;
  setup.pass = (h, asleep) => { const ok = pass(h, asleep); uniTick(); return ok; };
  PASSAGES.Landlord = () => inHalls() && setup.isOpen('office') ? 'Mr. Varga sits behind a desk covered in other people\'s keys. A small television is on with the sound off.\n"You\'ve got a bed on the hill," he says. "One bed at a time. Give theirs up first, and then come and see me."' + back() : land();
  EXTRA_DOORS.flats1 = () => doors().filter(d => d[0] !== 'Room' || !inHalls());
  EXTRA_DOORS.uni1 = () => [...(inHalls() && !State.variables.home.locked ? [['Room', 'Your room in halls']] : []), ['Registry', 'The registry (classes and grades)'], ['Bursar', 'The bursar\'s office (money and jobs)']];
}
const away = n => n <= 0 ? 'today' : n === 1 ? 'tomorrow' : n < 15 ? `in ${n} days` : `in ${Math.round(n / 7)} weeks`;
/* The next thing on the academic calendar. */
function nextUp() {
  const u = uni(), a = absDay(), t = thisTerm(); if (!u || u.out) return ''; if (!u.cur.length) return u.done ? '' : `${regTerm().name} classes start ${away(regTerm().start - a)}`;
  const k = termByKey(u.key); if (a < k.start) return `${k.name} classes start ${away(k.start - a)}`; if (a <= k.midAt && u.cur.some(c => c.mid === undefined)) return `Midterms ${away(k.midAt - a)}`; if (a <= k.essayAt && u.cur.some(c => c.work < 90)) return `Coursework due ${away(k.essayAt - a)}`;
  const i = u.cur.findIndex(c => c.fin === undefined); return i < 0 ? '' : `Finals ${away(Math.max(0, finalAt(k, i).day - a))}`;
}
const uniLine = () => { const u = uni(); return !u ? '' : u.done && !u.cur.length ? 'Graduate' : u.out ? 'Suspended' : nextUp(); };

/* ---------- classes ---------- */
const wentTo = id => uni().went?.[0] === setup.day() && uni().went[1].includes(id);
const todays = () => { const u = uni(), a = absDay(); if (!u || u.out || !u.cur.length) return []; const t = termByKey(u.key); return teaches(t, a) ? u.cur.filter(c => SLOTS_U[c.slot][0].includes(weekday())).sort((x, y) => SLOTS_U[x.slot][1] - SLOTS_U[y.slot][1]) : []; };
const stillOn = () => todays().filter(c => !wentTo(c.id) && setup.hourOfDay() <= SLOTS_U[c.slot][1] + .5);
const hardness = c => [1, 1, .92, .85, .8, .8][CAT[c.id].level];
function attend(c, quiet) {
  const u = uni(), t = termByKey(u.key), [, at, len] = SLOTS_U[c.slot], now = setup.hourOfDay(), late = now > at + .1, f = focus(), n = meetings(t, c.slot); u.went = [setup.day(), [...(u.went?.[0] === setup.day() ? u.went[1] : []), c.id]];
  if (!inside(() => setup.pass(Math.max(0, at - now) + len - (late ? now - at : 0)))) return false; if (!u.cur.includes(c)) return true; setup.add('energy', -2); c.hit++; c.know = limit(c.know + 44 / n * f * hardness(c) * (late ? .6 : 1)); learn(CAT[c.id].skill, 7 / n);
  if (!quiet) setup.say(CAT[c.id].text + (f < .8 ? ' Your eyes keep closing. Not much of it goes in.' : late ? ' You climb over eleven people to get to a seat.' : '')); return true;
}
/* The exam that can be sat right now, or later today. */
function examToday() { const u = uni(), a = absDay(); if (!u || u.out || !u.cur.length) return null; const t = termByKey(u.key); if (a === t.midAt && u.cur.some(c => c.mid === undefined)) return { kind: 'mid', h: 9, end: 12, ids: u.cur.filter(c => c.mid === undefined).map(c => c.id) }; const i = u.cur.findIndex((c, i) => c.fin === undefined && finalAt(t, i).day === a); return i < 0 ? null : { kind: 'fin', h: finalAt(t, i).h, end: finalAt(t, i).h + 2, ids: [u.cur[i].id] }; }
function uniLinks() {
  const v = State.variables, u = uni(), h = setup.hourOfDay(), go = (l, f, d = 'Street', c) => link(l, d, f, c) + '\n'; let o = '<h2>Your day</h2>\n', eat = '';
  if (h >= 7 && h < 21) eat = inHalls() && !v.home.locked && u?.ate !== setup.day() ? go('Eat in the canteen (free once a day)', () => { if (u) u.ate = setup.day(); canteen(); }) : v.money >= 4 || god() ? go('Eat in the canteen ($4)', () => { setup.earn(-4); canteen(); }) : '';
  if (!u) return o + 'You\'re not a student here. The bursar could change that.\n' + eat; if (u.out) return o + 'You\'ve been suspended. The bursar\'s the one to see.\n' + eat;
  const ex = examToday(), on = stillOn(), all = todays(), t = u.cur.length ? termByKey(u.key) : null, a = absDay();
  if (ex) { const name = ex.kind === 'mid' ? 'midterms' : `${CAT[ex.ids[0]].title} final`; o += h < ex.h - 1 ? `The ${esc(name)} ${ex.kind === 'mid' ? 'are' : 'is'} at ${hourText(ex.h)}, in the great hall.\n` : h < ex.end ? go(`Go in and sit the ${name} (${ex.kind === 'mid' ? 3 : 2} hr)`, () => startExam(ex), 'Exam', 'main') : 'The doors of the great hall are shut. You can hear pens.\n'; }
  else if (on.length) { const c = on[0], at = SLOTS_U[c.slot][1]; o += at - h <= 1.5 ? go(`Go to ${CAT[c.id].title} (${hourText(at)})`, () => attend(c), 'Street', 'main') : `Next class: ${esc(CAT[c.id].title)}, at ${hourText(at)}.\n`; if (on.length > 1 || at - h > 1.5) o += go(`Go to all of today's classes (${on.length}, until ${hourText(SLOTS_U[on[on.length - 1].slot][1] + SLOTS_U[on[on.length - 1].slot][2])})`, allDay); }
  else o += all.length ? 'You\'re done with classes for today.\n' : holiday() ? `It's ${HOLIDAYS[holiday()].name}. Nobody's teaching.\n` : !u.cur.length ? u.done ? '' : `You're not signed up for anything. ${regTerm().name} classes start on ${dateText(regTerm().start)}. The registry has the list.\n` : a < t.start ? `${t.name} classes start on ${dateText(t.start)}.\n` : Math.floor((a - t.start) / 7) === t.off ? 'It\'s the week off. The hill\'s nearly empty.\n' : weekday() > 4 ? 'There are no classes at the weekend.\n' : a >= t.finals ? 'It\'s finals week. Nobody\'s speaking above a whisper.\n' : 'You haven\'t got a class today.\n';
  return o + (u.cur.length ? go('Get your books out', () => { v.booksBack = 'Street'; }, 'Books') : '') + eat;
}
function allDay() { let n = 0; for (const c of stillOn()) { if (State.variables.thirst < 30) setup.add('thirst', 30); if (!attend(c, true)) return; n++; } setup.say(`${n === 1 ? 'One class' : n + ' classes'}, and your hand\'s stopped working. ${CAT[todays()[random(0, todays().length - 1)].id].text}`); }
function canteen() { inside(() => { setup.add('hunger', 42); setup.add('thirst', 14); setup.pass(.5); }); addStress(-2); setup.say(['It\'s pie. It\'s nearly always pie.', 'Soup, bread, and a very strong opinion about both from the man with the ladle.', 'Eggs on something. You sit with the second floor, and they argue about whether the something is toast.'][random(0, 2)]); }

/* ---------- working on your own ---------- */
const timesRead = () => uni().read?.[0] === setup.day() ? uni().read[1] : 0;
const withMari = back => back === 'Room' && whereIs(all.people.mari1) === 'Room' && liking('mari1') >= 15;
function studyOne(c, mari, lib) { const u = uni(), n = timesRead(), f = focus(), t = termByKey(u.key); u.read = [setup.day(), n + 1]; if (!inside(() => setup.pass(2))) return false; setup.add('energy', -5); addStress(mari ? 0 : 3); if (mari) like('mari1', 1); if (u.cur.includes(c)) c.know = limit(c.know + (5 - n) * hardness(c) * f * (c.book || lib ? 1 : .55) * (1 - c.know / 130) * (t.k === 1 ? 1.5 : 1) * (mari ? 1.15 : 1)); learn('smarts', .3); return true; }
function writeOne(c) { const u = uni(), f = focus(); u.read = [setup.day(), timesRead() + 1]; if (!inside(() => setup.pass(2))) return false; setup.add('energy', -5); addStress(3); c.work = limit(c.work + (22 + random(0, 8)) * f); return true; }
PASSAGES.Books = () => {
  const v = State.variables, u = uni(), dest = v.booksBack || 'Street', out = link('Put your books away', dest, () => {}); if (!u?.cur.length) return 'You haven\'t got any classes to study for.\n' + out;
  const t = termByKey(u.key), a = absDay(), n = timesRead(), mari = withMari(dest), lib = dest === 'place:lib1', go = (l, f) => link(l, 'Books', f) + '\n', part = limit((a - t.start) / (t.finals - t.start), .12, 1);
  let o = `${mari ? 'Marisol clears half her desk for you. It\'s the nicest thing she does.' : 'You spread it all out.'} ${nextUp()}.${lib ? ' The library has one copy of everything, on a chain.' : ''}\n`; if (n >= 4 && !god()) return o + 'You\'ve read the same line nine times. That\'s enough for one day.\n' + out;
  for (const c of u.cur) { const k = c.know / part; o += `<div class="ev"><strong>${esc(CAT[c.id].title)}</strong><span class="soft">${a < t.start + 14 && c.know < 12 ? 'It\'s early days.' : k >= 85 ? 'You\'re on top of it.' : k >= 65 ? 'You mostly follow it.' : k >= 45 ? 'It\'s slipping.' : 'You\'re lost.'} ${a <= t.essayAt ? `Coursework: ${c.work >= 90 ? 'finished' : c.work > 0 ? `${Math.round(c.work)}% there` : 'not started'}.` : ''}${c.book ? '' : lib ? ' You\'re using the copy on the chain.' : ' Without the textbook, not much goes in.'}</span></div>\n`
    + go('Study it (2 hr)', () => { if (studyOne(c, mari, lib)) setup.say(focus() < .8 ? 'You turn the pages. The pages turn back.' : mari ? 'She asks, you answer. You ask, she answers. You both look it up, and you were both wrong.' : ['It makes sense. You check that it still makes sense when you look away.', 'You fill four pages. Two of them are even about it.'][random(0, 1)]); }) + (a <= t.essayAt && c.work < 90 ? go('Work on the coursework (2 hr)', () => { if (writeOne(c)) setup.say(c.work >= 90 ? 'It\'s finished. You read it out loud to the wall, and the wall has no notes.' : ['You write a page, and cross out most of it. What\'s left is good.', 'You find the thing it\'s about. It wasn\'t what you thought it was about.'][random(0, 1)]); }) : ''); }
  const need = u.cur.filter(c => !c.book); if (need.length) o += '<h2>Textbooks</h2>\n<p class="soft">They\'re new editions. They\'re always new editions. Or the library\'s free.</p>\n' + need.map(c => { const n = bookCost(c.id); return v.money >= n || god() ? go(`Buy the book for ${CAT[c.id].title} (${big(n)})`, () => { setup.earn(-n); c.book = 1; setup.say('It\'s by the lecturer. So are all the other books on the list.'); }) : `<p class="soft">${esc(CAT[c.id].title)}: ${big(n)}.</p>\n`; }).join('') + `<p class="soft">They buy them back afterwards, for four dollars.</p>\n`;
  return o + out;
};
/* Four years is a long time. This plays an ordinary week, and stops for anything that needs the player. hard: every evening on books, or some of them on shifts at the Union. */
function quietWeek(mode) {
  const v = State.variables, hard = mode === true, any = mode === 'any', u = uni(), cash = v.money, from = v.minutes; let shifts = 0, why = ''; const msg = v.msg; v.msg = ''; const notes = [];
  const fed = n => { v.thirst = Math.max(v.thirst, n); v.hunger = Math.max(v.hunger, n * .8); v.energy = Math.max(v.energy, 45); };       // you look after yourself, in the ordinary way
  const hear = () => { if (v.msg) notes.push(v.msg); v.msg = ''; };
  for (let d = 0; d < 7; d++) {
    if (d || setup.hourOfDay() > 20 || setup.hourOfDay() < 7) { let wait = mod(7.5 - setup.hourOfDay(), 24) || 24; while (wait > 0) { const n = Math.min(wait, 8); fed(100); inside(() => setup.pass(n, true)); wait -= n; } v.energy = Math.max(v.energy, 88); v.hygiene = Math.max(v.hygiene, 85); hear(); }
    if (v.collapsed) { why = 'You\'ve stopped, because your body has.'; break; }
    if (examToday()) { why = 'There\'s an exam today.'; break; } if (holiday() && d) { why = `It's ${HOLIDAYS[holiday()].name}.`; break; } if (v.home.owed && v.money >= v.home.owed) { setup.earn(-v.home.owed); v.home.owed = 0; v.home.lateSince = 0; notes.push('You paid your room and board.'); } if (v.pendStory) break;
    u.ate = setup.day(); fed(90); if (v.money >= 4) setup.earn(-4); else v.hunger = Math.min(v.hunger, 60);
    for (const c of stillOn()) { fed(60); if (!attend(c, true)) break; } if (v.collapsed) continue;
    const t = u.cur.length ? termByKey(u.key) : null, a = absDay(), study = !fed(80) && t && a >= t.start && a < t.end && (hard ? weekday() !== 5 : weekday() % 3 === 0);
    if (study) for (let i = 0; i < (hard && weekday() === 6 ? 2 : 1); i++) { const todo = u.cur.filter(c => c.work < 90), wk = Math.floor((a - t.start) / 7); if (!u.cur.length) break; fed(70); if (todo.length && a <= t.essayAt && wk >= t.essay - (t.k === 1 ? 4 : 7)) writeOne(todo.sort((x, y) => x.work - y.work)[0]); else studyOne([...u.cur].sort((x, y) => x.know - y.know)[0], false, true); }
    if (u.intern !== undefined && weekday() < 5 && !holiday() && setup.hourOfDay() < 17 && (weekday() % 2 === 0 || !stillOn().length)) { fed(70); internDay(true); hear(); }
    if (any && !v.collapsed) { fed(75); const wd = weekday(); if ((wd === 1 || wd === 4) && plasmaLeft() > 0) { givePlasma(); shifts++; } else if (wd === 6 && sq().sleep !== week_()) { sleepStudy(); shifts++; } else if (!zipOff()) { zipShift(); shifts++; } v.msg = ''; if (setup.hourOfDay() < 18 && (wd === 0 || wd === 3 || wd === 5) && !zipOff()) { fed(70); zipShift(); shifts++; v.msg = ''; } }
    if (!hard && !any && [1, 2, 4, 5].includes(weekday()) && setup.hourOfDay() < 20 && !v.collapsed) { fed(70); inside(() => setup.pass(4)); setup.earn(30); shifts++; learn('charm', .4); addStress(1); }
    addStress(hard ? 1 : 0); if (stress() > 85) addStress(-6); hear();
  }
  v.msg = msg; const n = Math.round((v.minutes - from) / 1440); setup.say(`${n > 1 ? `${n} days go by` : 'A day goes by'}.${shifts ? any ? ` You took ${shifts} bits of work off the board: tubes, wires and other people's dinners.` : ` You worked ${shifts} shift${shifts > 1 ? 's' : ''} at the Union.` : ''} ${v.money >= cash ? `You're up ${cashText(v.money - cash)}.` : `You spent ${cashText(cash - v.money)}.`} ${[...new Set(notes)].join(' ')} ${why}`.replace(/\s+/g, ' ').trim());
}
{ const room = PASSAGES.Room; PASSAGES.Room = () => {
  const o = room(), v = State.variables, u = uni(); if (!inHalls() || v.home.locked) return o; const i = o.indexOf('\n'); let s = u?.cur.length && !u.out ? link('Get your books out', 'Books', () => { v.booksBack = 'Room'; }) + '\n' : '';
  if (u && !u.out) s += link('Let the week go by, and study hard', 'Room', () => quietWeek(true)) + '\n' + link('Let the week go by, and work evenings', 'Room', () => quietWeek(false)) + '\n' + link('Let the week go by, and take whatever\'s on the board', 'Room', () => quietWeek('any')) + '\n';
  return o.slice(0, i + 1) + s + o.slice(i + 1);
}; }

/* ---------- exams ---------- */
const QUESTIONS = ['1. "It depends." Discuss.', '2. Explain it to somebody who was asleep.', '3. What went wrong, and when should they have noticed?', '4. Compare the two diagrams. One of them is a mistake.', '5. "Everybody knows that." Do they?', '6. Draw it. Marks will not be given for the horse.', '7. Which of these is the odd one out, and does it know?', '8. In your own words. Not Voss\'s.', '9. Argue against yourself, and lose.', '10. What would you have done?', '11. Give three reasons. The third one should be good.', '12. Say what the question should have been, and answer that.'];
function startExam(x) {
  const v = State.variables, n = x.kind === 'mid' ? limit(x.ids.length, 4, 6) : 4, q = QUESTIONS.map((_, i) => i).sort(() => Math.random() - .5).slice(0, n).sort((a, b) => a - b); inside(() => setup.pass(Math.max(0, x.h - setup.hourOfDay())));
  v.exam = { kind: x.kind, qs: q.map((k, i) => ({ q: k, id: x.ids[i % x.ids.length] })), i: 0, left: x.kind === 'mid' ? 30 * n + 15 : 120, got: {}, bluffs: 0, peeks: 0 }; v.exam.all = v.exam.left; place = 'Exam'; setup.say('Four hundred desks, four hundred people, and one clock. "You may turn over your papers," says Voss, "whenever you feel brave enough."');
}
function endExam(caught) {
  const v = State.variables, e = v.exam, u = uni(); delete v.exam; place = 'area:uni1'; if (e.crib) giveItem('crib1', -1);
  for (const id of new Set(e.qs.map(x => x.id))) { const c = u.cur.find(c => c.id === id); if (!c) continue; const n = e.qs.filter(x => x.id === id).length; c[e.kind] = caught ? 0 : Math.round((e.got[id] || 0) / n * 5); if (caught && e.kind === 'fin') c.void = 1; }
  if (caught) { u.caught++; addStress(20); setup.say('Voss doesn\'t shout. He lifts the paper off your desk by one corner, as if it was wet, and writes one word on it. The whole hall listens to you walk out.'); }
  else { addStress(-5); setup.say(e.kind === 'mid' ? 'Pens down. Outside, everybody\'s asking everybody what they put for the one with the horse.' : 'Pens down. That\'s one more class you never have to go to again. You\'ll miss it, probably, by about Thursday.'); }
  setup.add('energy', -5); inside(() => setup.pass(Math.max(.5, (e.all - Math.max(0, e.left)) / 60)));
}
PASSAGES.Exam = () => {
  const v = State.variables, e = v.exam; if (!e) return link('Go on', 'Exam', () => { place = 'area:uni1'; });
  const u = uni(), q = e.qs[e.i], c = u.cur.find(c => c.id === q.id), know = limit((c?.know || 0) * (e.kind === 'mid' ? 2 : 1)), go = (l, mins, pts) => link(l, 'Exam', () => { place = 'Exam'; const got = pts(); if (!v.exam) return; e.left -= mins; e.got[q.id] = (e.got[q.id] || 0) + limit(got, 0, 20); e.i++; if (e.i >= e.qs.length || e.left <= 0) endExam(); }) + '\n';
  const fog = (v.energy < 25 ? 3 : 0) + (stress() > 70 ? 2.5 : 0), caught = risk => { if (random(1, 100) > helped({ risk, trait: 'stealth' })) return false; endExam(true); return true; };
  let o = `<div class="intent">${esc(QUESTIONS[q.q])}</div>\n${esc(CAT[q.id].title)}. Question ${e.i + 1} of ${e.qs.length}. ${e.left} minutes left.${fog ? ' Your head\'s full of wool.' : ''}\n`;
  o += go('Write down what you know (30 min)', 30, () => { setup.say(know > 60 ? 'You know this one. Your hand can\'t keep up.' : 'You know some of it. You write that bit twice.'); return know * .2 + random(-2, 3) - fog; });
  if (e.left >= 45) o += go('Take your time over it (45 min)', 45, () => { setup.say('You make a plan. You\'ve never made a plan before. It\'s wonderful.'); return know * .2 + random(2, 5) - fog; });
  o += go('Write beautifully about nothing (15 min, charm helps)', 15, () => { const n = 5 + skill('charm') * .08 + random(0, 4) - e.bluffs * 3; e.bluffs++; setup.say(e.bluffs > 1 ? 'There\'s only so much of this a person can read, and Voss has read it all.' : 'It says nothing at all, in lovely long sentences.'); return n; });
  o += go('Look at the paper next to you (stealth helps)', 25, () => { if (caught(30 + e.peeks * 12)) return 0; e.peeks++; learn('stealth', .8); setup.say('The man next to you has enormous handwriting. It\'s practically his fault.'); return random(11, 17); });
  if (carrying('crib1')) o += go('Unfold the answers inside your pen (stealth helps)', 20, () => { e.crib = 1; if (caught(20 + e.peeks * 8)) return 0; e.peeks++; setup.say('It\'s all there, in tiny writing. Your heart\'s so loud that you\'re sure he can hear it.'); return random(16, 20); });
  return o + link('Put your pen down and leave', 'Exam', () => endExam()) + '\n';
};

/* ---------- the registry ---------- */
PASSAGES.Registry = () => {
  const v = State.variables, u = uni(), hr = setup.hourOfDay(), go = (l, f, c) => link(l, 'Registry', f, c) + '\n', back_ = back(); if ((hr < 8 || hr >= 18 || holiday()) && !god()) return 'The registry\'s shut. Through the glass you can see all those drawers, with everybody in them.' + back();
  if (!u) return 'Drawers, up to the ceiling. "Are you one of ours?" says the clerk. You aren\'t, yet. The bursar\'s next door.' + back_; if (u.out) return 'The clerk slides your drawer open, looks at it, and slides it shut again. "The bursar first," she says.' + back_;
  const t = regTerm(), a = absDay(), mine = u.key === t.key ? u.cur : [], live = u.cur.length && u.key !== t.key ? termByKey(u.key) : null, r = v.reg || (v.reg = {}), l = lacks(), most = t.k === 1 ? UNI.summer : UNI.most, name = c => `${esc(c.title)} <span class="soft">${codeOf(c)}</span>`;
  let o = `Drawers, up to the ceiling. The clerk knows which one's yours without looking.\n<div class="ev"><strong>${esc(MAJORS[u.major].name)}, ${yearName()}</strong><span class="soft">${credits()} of ${UNI.credits} credits. ${u.log.length ? `GPA ${gpa().toFixed(2)}.` : 'No grades yet.'}${u.low ? ' On probation.' : ''}${minors().length ? ` Minor in ${minors().map(f => MAJORS[f].name).join(' and ')}.` : ''}</span><span class="soft">${u.done ? 'You\'ve got your degree.' : `Still to pass: ${[l.field && `${l.field} in your field`, l.core && `${l.core} core`, l.intern && 'an internship', l.credits && `${l.credits} credits in all`].filter(Boolean).join(', ')}.`}</span></div>\n`;
  if (live) o += `You're in the middle of ${live.name.toLowerCase()} term. Sign-up for ${t.name.toLowerCase()} opens when it's over.\n<h2>Your classes now</h2>\n` + u.cur.map(c => `<div class="ev"><strong>${name(CAT[c.id])}</strong><span class="soft">${slotText(c.slot)}. Midterm ${c.mid === undefined ? 'to come' : c.mid}.</span></div>\n`).join('') + (r.drop && taking(r.drop) ? go(`Yes, drop ${CAT[r.drop].title}`, () => { u.cur = u.cur.filter(c => c.id !== r.drop); delete r.drop; setup.say('She takes a card out of your drawer, and tears it neatly in half.'); }) + go('No, keep it', () => { delete r.drop; }) : a <= live.essayAt ? u.cur.map(c => go(`Drop ${CAT[c.id].title}`, () => { r.drop = c.id; })).join('') : '');
  else {
    o += `<h2>${t.name} term</h2>\nClasses ${a < t.start ? 'start' : 'started'} on ${dateText(t.start)}. You can change them until ${dateText(t.addBy)}. ${t.k === 1 ? 'Summer\'s optional, twice as fast, and two classes at most.' : 'Four is a full load. Five gets you out in four years. Six is a cry for help.'}\n` + (mine.length ? '' : 'You haven\'t signed up for anything.\n') + mine.map(c => `<div class="ev"><strong>${name(CAT[c.id])}</strong><span class="soft">${slotText(c.slot)}</span></div>\n`).join('') + (mine.length ? go(r.dropping ? 'Keep them all' : 'Drop a class', () => { v.reg = { dropping: !r.dropping }; }) + (r.dropping ? '<div class="moves">' + mine.map(c => link(CAT[c.id].title, 'Registry', () => { u.cur = u.cur.filter(x => x.id !== c.id); }, 'main')).join('') + '</div>\n' : '') : '');
    if (u.bill?.late && t.key !== u.bill.key) return o + '"There\'s a hold on you," says the clerk. "It\'s the tuition. See the bursar. Take a chair in with you."\n' + back_;
    if (u.sit !== undefined && t.key <= u.sit) return o + `"You're sitting this one out," says the clerk. "Get some sleep. Get some money."\n` + back_;
    if (!mine.length) o += go('Let the clerk pick you a sensible four', () => { starter(); if (t.k === 1) u.cur = u.cur.slice(0, 2); }, 'main');
    if (mine.length >= most) o += `That's the most you can take.\n`; else {
      const cats = { [u.major]: `Your field: ${MAJORS[u.major].name}`, core: 'Core', free: 'Electives', other: 'Other fields' }; o += '<h2>Add a class</h2>\n<div class="moves">' + Object.keys(cats).map(k => link(cats[k], 'Registry', () => { v.reg = { at: r.at === k ? '' : k }; }, r.at === k ? 'main' : '')).join('') + '</div>\n';
      if (r.at === 'other') o += '<div class="moves">' + Object.keys(MAJORS).filter(f => f !== u.major).map(f => link(MAJORS[f].name, 'Registry', () => { v.reg = { at: 'other', f }; }, r.f === f ? 'main' : '')).join('') + '</div>\n<p class="soft">Any class counts toward your credits. Five in one other field makes a minor.</p>\n';
      const f = r.at === 'other' ? r.f : r.at, list = !f ? [] : f === 'free' ? offered(t.key).map(id => CAT[id]) : Object.values(CAT).filter(c => c.field === f);
      for (const c of list) { const no = cantTake(c.id); if (no) { if (no !== 'passed' && f === u.major) o += `<p class="soft">${esc(c.title)}: ${no}.</p>\n`; continue; } o += go(c.title, () => { v.reg = { ...r, pick: r.pick === c.id ? '' : c.id }; }); if (r.pick === c.id) o += `<p class="soft">${codeOf(c)}. Helps ${SKILLS[c.skill].toLowerCase()}. ${esc(c.text)}</p>\n` + sections(c.id, t.key).map(s => clash(s) ? `<p class="soft">${slotText(s)}: clashes with ${esc(CAT[clash(s).id].title)}.</p>\n` : go(slotText(s), () => { signUp(c.id, s); v.reg = { ...r, pick: '' }; }, 'main')).join(''); }
    }
  }
  if (u.log.length) o += go(r.log ? 'Put your transcript away' : 'Look at your transcript', () => { v.reg = { log: !r.log }; }) + (r.log ? [...new Set(u.log.map(x => x[1]))].map(k => `<div class="ev"><strong>${termByKey(k).name}, year ${Math.floor(k / 3) + 1}</strong>${u.log.filter(x => x[1] === k).map(x => `<span class="soft">${esc(CAT[x[0]].title)}: ${x[2]}</span>`).join('')}</div>\n`).join('') : '');
  if (!u.done) o += go(r.move ? 'Stay in your field' : 'Change your field', () => { v.reg = { move: !r.move }; }) + (r.move ? '<p class="soft">Classes you\'ve passed still count as credits.</p>\n<div class="moves">' + Object.keys(MAJORS).filter(f => f !== u.major).map(f => link(MAJORS[f].name, 'Registry', () => { u.major = f; v.reg = {}; setup.say(`"${MAJORS[f].name}," she says, and moves you to another drawer. "${MAJORS[f].line}"`); })).join('') + '</div>\n' : '');
  return o + back_;
};

/* ---------- the bursar ---------- */
PASSAGES.Bursar = () => {
  const v = State.variables, u = uni(), h = v.home, hall = inHalls(), go = (l, f, c) => link(l, 'Bursar', f, c) + '\n', hr = setup.hourOfDay(); if ((hr < 8 || hr >= 18) && !god()) return 'The shutter\'s down. A card says: 8 TO 6. IF YOU\'RE CRYING, KNOCK.' + back();
  let o = 'The bursar is a small round man with a big square ledger. He looks sorry before you\'ve said anything.\n';
  if (u?.out) o += v.money >= UNI.back || god() ? go(`Get back on the course (${cashText(UNI.back)})`, () => { setup.earn(-UNI.back); enroll(u.major); if (hall) h.rent = UNI.fee; setup.say(`"Everybody gets a second go," he says. "I had four." You're signed up for ${regTerm().name.toLowerCase()} term, from ${dateText(regTerm().start)}.`); }) : `It's ${cashText(UNI.back)} to get back on the course.\n`;
  if (!u) { o += `"It's ${cashText(UNI.join)} to register," he says. "${h ? 'You\'d keep your own place in the city.' : 'There\'s a bed in halls with it, and the first two weeks are free.'}"\n`; for (const k in MAJORS) o += v.money >= UNI.join || god() ? go(`Register for ${MAJORS[k].name}`, () => { setup.earn(-UNI.join); enroll(k); if (!v.home) v.home = hallsHome(v); setup.say(`"${MAJORS[k].line}" He stamps something. ${v.home.dorm ? 'He slides you the key to Room 14. ' : ''}${regTerm().name} classes start on ${dateText(regTerm().start)}, and the registry can change them.`); if (v.home.dorm && !v.tales?.arrive1) v.pendStory = 'arrive1'; }) : ''; }
  if (hall) {
    o += h.owed ? h.locked ? `"You're ${cashText(h.owed)} behind," he says, "and I've had to change the lock. I'm so sorry. Your things are quite safe."\n` : `"You're ${cashText(h.owed)} behind," he says. If it isn't settled ${days(h.lateSince + LIFE.lockout - v.minutes)}, he has to change the lock.\n` : `Your room and board is paid up. It's ${cashText(h.rent)} a week, due ${days(h.dueAt - v.minutes)}.\n`;
    if (h.owed && v.money >= h.owed) o += go(`Pay what you owe (${cashText(h.owed)})`, () => { setup.earn(-h.owed); h.owed = 0; h.lateSince = 0; addStress(-12); if (h.locked) { h.locked = false; h.dueAt = Math.max(h.dueAt, v.minutes + LIFE.week); setup.say('He gives you the key back with both hands.'); } else setup.say('He draws a line in the ledger, and looks as if he\'d like to hug you.'); });
    if (v.money >= 20 && h.owed > 20) o += go('Pay $20 toward it', () => { setup.earn(-20); h.owed -= 20; addStress(-2); });
    if (h.owed && !h.talked && !h.locked) o += go('Ask for a few more days', () => { h.talked = true; h.lateSince += 4 * 1440; addStress(-5); setup.say('"Four days," he says straight away. "I\'d say more, but I\'ve got a bursar."'); });
    if (h.owed && v.worked !== setup.day()) o += v.energy < 30 ? 'You could work some off in the kitchens, but you\'re too tired.\n' : go(`Scrub pans in the kitchens (4 hr, ${cashText(Math.min(30, h.owed))} off what you owe)`, () => { v.worked = setup.day(); setup.add('energy', -10); setup.add('hygiene', -10); if (!inside(() => setup.pass(4))) return; h.owed = Math.max(0, h.owed - 30); if (!h.owed) { h.lateSince = 0; if (h.locked) { h.locked = false; h.dueAt = Math.max(h.dueAt, v.minutes + LIFE.week); setup.say('That\'s all of it. He gives you your key back.'); } } setup.add('hunger', 20); setup.say('There\'s one pan that\'s been soaking since before the war. You leave it for the next person. That\'s the tradition.'); });
    if (!h.owed && v.money >= h.rent) o += go(`Pay the next week now (${cashText(h.rent)})`, () => { setup.earn(-h.rent); h.dueAt += LIFE.week; addStress(-4); setup.say('"Early!" he says. He shows the man at the next desk.'); });
    if (!h.locked) o += v.leaving ? go('Yes, give up the room', () => { delete v.leaving; for (const id in h.stash) giveItem(id, h.stash[id]); setup.earn(h.cash); delete v.home; setup.say('You hand in your key. You can still go to lectures. Marisol\'s left the light on, which doesn\'t help.'); }) + go('No, keep it', () => { delete v.leaving; }) : go('Give up your room in halls', () => { v.leaving = true; });
  }
  o += tuitionDesk(go);
  const done = u?.done || v.marks?.['has a degree'], cr = u ? credits() : 0;
  if (done || (cr >= 60 && passed('intern'))) { const J = MAJORS[u?.major || 'law'], job = done ? { who: J.job[0], pay: J.job[1] + (gpa() >= 3.7 ? 15 : 0), h: 8, text: J.job[2], by: 11 } : { who: `${J.job[0]}, as a trainee`, pay: cr >= 90 ? 62 : 48, h: 4, text: 'You make the tea, and you watch, and by the end they\'ve let you do a real bit.', by: 15 };
    o += '<h2>Careers</h2>\n' + (weekday() > 4 || holiday() ? 'Nobody\'s hiring today.\n' : u?.bill?.late ? '"I\'d love to send them your transcript," he says. "I\'m not allowed to, until the tuition\'s settled."\n' : v.temped === setup.day() ? 'You\'ve done your day.\n' : hr > job.by ? 'It\'s too late in the day to start.\n' : v.hygiene < 45 ? 'You\'d need to be cleaner than that.\n' : go(`Work at ${job.who} (${job.h} hr, ${cashText(job.pay)})`, () => { v.temped = setup.day(); setup.add('energy', -job.h * 1.3); if (!inside(() => setup.pass(job.h))) return; setup.earn(job.pay); learn(J.skill, job.h / 8); addStress(3); setup.say(job.text); })); }
  else if (u && !u.out) o += '<p class="soft">After 60 credits you\'ll need an internship. They\'re on the jobs board. He can find you paid trainee work once you\'ve done one.</p>\n';
  return o + back();
};
