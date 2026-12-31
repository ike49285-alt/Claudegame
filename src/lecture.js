/* =====================================================================
   SITTING IN CLASS, AND NOT: every class is walked to, starts on time, and goes by in steps of 20 minutes: focus, socialize or daydream. Missing them adds up as delinquency.
   v.lesson = { id, step, of, late, q: something happening, seen }   on u: delin 0 to 100, pals 0 to 100 (how well the row knows you), checked: minute absences were last counted to, note: excused until, summon: day the dean expects you by, hours: conduct hours owed, dean: day last seen
   on a class: miss, dropped
   Everybody here is a grown adult: the attendance office is about paperwork, money and lenders, and it never touches anyone.
   ===================================================================== */
const DELIN = { miss: 4, late: 1.5, came: -.7, exam: 12, cheat: 20, arrest: 10, free: 3, knock: 4, drop: 9, noticed: 20, warned: 40, report: 60, hearing: 80, hours: 3, off: -7 };
const delin = () => uni()?.delin || 0, pals = () => uni()?.pals || 0, addPals = n => { uni().pals = limit(pals() + n); };
const delinName = () => { const d = delin(); return d >= DELIN.hearing ? 'Facing a hearing' : d >= DELIN.report ? 'On report' : d >= DELIN.warned ? 'Warned' : d >= DELIN.noticed ? 'Noticed' : 'Clean'; };
const allowed = c => termByKey(uni().key).k === 1 ? 2 : DELIN.free, dropAt = c => termByKey(uni().key).k === 1 ? 5 : DELIN.drop;
/* Goes up, and somebody writes to you about it. */
function delinq(n) {
  const v = State.variables, u = uni(); if (!u || u.out || u.done || god()) return; const was = delin(); u.delin = limit(was + n); const now = u.delin, past = x => was < x && now >= x;
  if (n < 0) return; if (now >= 100) return boot('You\'ve missed your last last chance.');
  if (past(DELIN.hearing)) { u.hearing = absDay() + 5; addStress(14); setup.say(`A letter, with a stamp on it that says FINAL. There's a hearing about you. Be at the dean's office by ${dateText(u.hearing)}, or it'll go ahead without you.`); }
  else if (past(DELIN.report)) { u.off = 0; u.fee = UNI.fee; u.hours = (u.hours || 0) + 9; addStress(10); setup.say('You\'re on report. Any scholarship\'s gone, you owe nine conduct hours, and a copy\'s been sent to your lenders. They like to know where their money is. They won\'t lend you any more until you\'re off it.'); }
  else if (past(DELIN.warned)) { u.summon = absDay() + 5; addStress(6); setup.say(`There's a note under your door. The dean of students would like to see you by ${dateText(u.summon)}. It's got the word "pattern" in it.`); }
  else if (past(DELIN.noticed)) setup.say('A man with a clipboard says your name as you go past, quite quietly, just to see if you turn round.');
}
function boot(why) { const u = uni(), t = u.cur.length ? termByKey(u.key) : null; delete State.variables.lesson; for (const c of u.cur) { c.void = 1; c.mid = c.mid ?? 0; c.fin = 0; } u.out = true; if (t) closeTerm(t); u.delin = 40; delete u.hearing; delete u.summon; delete u.hours; addStress(18); setup.say(`${why} You're suspended. Every class this term goes down as an F, and you still owe the money for them.${inHalls() ? ` Your bed's ${cashText(UNI.guest)} a week now.` : ''} The bursar can let you back on.`); }
/* Counts every class that's gone by without the player in it. */
function countAbsences() {
  const v = State.variables, u = uni(); if (!u) return; const from = u.checked ?? v.minutes; u.checked = v.minutes; if (u.out || !u.cur.length || god() || v.minutes <= from) return; const t = termByKey(u.key), shift = absDay() - setup.day();
  for (let d = Math.floor(from / 1440) + 1; d <= setup.day(); d++) { const a = d + shift; if (!teaches(t, a)) continue; for (const c of [...u.cur]) {
    const cut = ((d - 1) * 24 + SLOTS_U[c.slot][1] + .5) * 60; if (c.void || c.dropped || a <= c.join || !SLOTS_U[c.slot][0].includes(weekdayAt(a)) || cut <= from || cut > v.minutes || (u.went?.[0] === d && u.went[1].includes(c.id))) continue;
    const name = CAT[c.id].title; if ((u.note || 0) >= cut) { setup.say(`You missed ${name}. The clinic's sent a note, so it doesn't count.`); continue; }
    if (random(1, 100) <= pals() * .45) { c.know = limit(c.know + .5); addPals(-7); setup.say(`You missed ${name}. Somebody in your row signed you in, and there's a page of notes under your door.`); continue; }
    c.miss = (c.miss || 0) + 1; const free = allowed(c), last = dropAt(c); addPals(-1);
    if (c.miss >= last) { c.void = c.dropped = 1; c.mid = c.mid ?? 0; c.fin = 0; addStress(8); setup.say(`You've been thrown out of ${name}: ${c.miss} absences. It's an F. You still owe the money for it.`); }
    else setup.say(`You missed ${name}. ${c.miss < free ? `That's ${c.miss} of the ${free} you're allowed.` : c.miss === free ? 'That\'s the last one you\'re allowed.' : `That's ${c.miss}. It's knocked your grade down again, and at ${last} you're out of the class.`}`);
    delinq(DELIN.miss); if (u.out) return; } }
}
function deanTick() {
  const u = uni(); if (!u || u.out) return; const a = absDay();
  if (u.summon !== undefined && a > u.summon) { u.summon = a + 5; setup.say('You didn\'t go and see the dean. That\'s been written down as well.'); delinq(9); }
  if (u.hearing !== undefined && !u.out && a > u.hearing) { delete u.hearing; boot('The hearing went ahead without you. It took four minutes.'); }
}
{
  const pass = setup.pass, recover = setup.recover, doors = EXTRA_DOORS.uni1;
  setup.pass = (h, asleep) => { const ok = pass(h, asleep); countAbsences(); deanTick(); return ok; };
  setup.recover = () => { const u = uni(); if (u) u.note = State.variables.minutes + 720; recover(); delete State.variables.lesson; if (u) u.note = State.variables.minutes + 360; };
  EXTRA_DOORS.uni1 = () => [...doors(), ...(student() && !uni().done ? [['Dean', 'The dean of students']] : [])];
}

/* ---------- in the room ---------- */
const STEP = 1 / 3, stepsOf = c => Math.round(SLOTS_U[c.slot][2] * 3);
/* Who you know in this class. */
const inClass = c => ({ law: 'mari1', lit: 'crewe1', core: 'crewe1', eng: 'dilys1', free: 'dilys1' })[CAT[c.id].field];
function sitDown(c) {
  const v = State.variables, u = uni(), at = SLOTS_U[c.slot][1], now = setup.hourOfDay(), late = Math.max(0, now - at), of = stepsOf(c); u.went = [setup.day(), [...(u.went?.[0] === setup.day() ? u.went[1] : []), c.id]];
  if (now < at && !inside(() => setup.pass(at - now))) return; const missed = late > .1 ? Math.max(1, Math.round(late * 3)) : 0; v.lesson = { id: c.id, step: missed, of, late: missed }; place = 'Lecture';
  if (missed) { delinq(DELIN.late); if (!uni().out) setup.say('You\'re late. Four hundred heads turn round, and you climb over eleven people to get to a seat.'); else place = 'area:uni1'; } else delinq(DELIN.came);
}
const DO = {
  focus: ['Focus', c => ['You write it all down. Some of it even makes sense in the order you wrote it.', 'You get it. For about a minute, you really get it.', 'You ask a question. There\'s a pause, and then somebody else says, "Yes, I was wondering that."', 'You underline something twice. You\'ve never underlined anything twice before.']],
  social: ['Socialize', c => ['You pass a note along the row. By the time it comes back, there are nine people\'s handwriting on it.', 'The man next to you has drawn the lecturer as a heron. You add the fish.', 'You find out who\'s working nights, who\'s in love, and who hasn\'t paid.', 'You share a bag of nuts, one at a time, whenever the chalk squeaks.']],
  dream: ['Daydream', c => ['There\'s a pigeon on the window ledge. It\'s got a very full life.', 'You\'re on a beach. You\'ve got a hat. Nobody owes anybody anything.', 'You think about lunch, and then about last night, and then about lunch.', 'You work out how many ceiling tiles there are. It\'s a hundred and forty. You check.']]
};
/* Things that happen in the middle of a class. Each choice says what it does and returns what to say. */
const CLASS_TURNS = [
  { id: 'called', text: () => '"Row nine," says the lecturer, without looking up. "You, with the pen. What do you think?" It goes very quiet.', do: [
    ['Answer', c => { const ok = random(1, 100) <= 30 + c.know * .8; if (ok) { c.know = limit(c.know + 1); addPals(2); delinq(-1.5); addStress(-3); return '"Yes," says the lecturer, slowly. "That\'s rather better than what I was going to say."'; } addStress(5); return '"No," says the lecturer, quite kindly. "But I like how sure you were."'; }], ['Bluff (charm helps)', () => { if (random(1, 100) > helped({ risk: 55, trait: 'charm' })) { learn('charm', .5); addPals(3); return 'You talk for a minute and a half. Nobody\'s sure what you said. Everybody nods.'; } addStress(6); return '"That," says the lecturer, "was a sentence."'; }], ['Say that you don\'t know', () => { addStress(1); return '"Good," says the lecturer. "Nor did I, for years."'; }]] },
  { id: 'copy', text: () => 'The man next to you has fallen behind. He\'s got his warehouse badge on. He\'s trying to read your notes without moving his head.', do: [
    ['Slide them over', () => { addPals(6); addStress(-3); return 'He copies the lot, and draws you a very small thank-you in the margin.'; }], ['Sell them to him ($4)', () => { setup.earn(4); addPals(-4); return 'He counts it out in coins. He doesn\'t draw you anything.'; }], ['Put your arm round them', () => { addPals(-3); return 'He looks at your arm. Then he looks at the clock.'; }]] },
  { id: 'register', text: () => 'The attendance sheet comes along the row. The man two seats down isn\'t here. He\'s written in pencil on the desk: PLEASE.', do: [
    ['Sign for him (stealth helps)', () => { if (random(1, 100) <= helped({ risk: 22, trait: 'stealth' })) { delinq(4); return 'You\'ve spelled his name wrong. The man with the clipboard holds it up to the light, and then he holds you up to the light.'; } learn('stealth', .5); addPals(12); return 'You do his signature with your left hand. Tomorrow there\'ll be a coffee on your desk, and one day he\'ll do yours.'; }], ['Pass it on', () => 'You pass it on. So does everybody else.']] },
  { id: 'nobody', text: () => 'The lecturer hasn\'t come. The rule is ten minutes. It\'s been nine. Four hundred people are watching the clock, and the clock\'s four minutes slow.', do: [
    ['Lead everyone out (charm helps)', () => { const L = State.variables.lesson; if (random(1, 100) <= helped({ risk: 40, trait: 'charm' })) { delinq(3); return 'You meet the lecturer in the doorway. Everybody behind you sits down again very fast. You\'re the only one standing.'; } addPals(10); addStress(-10); L.step = L.of; return 'You all go out at once, like water out of a bath. You\'re a hero until about lunchtime.'; }], ['Go up to the board and start it yourself', c => { c.know = limit(c.know + 1.5); addPals(5); learn('charm', .5); return 'You only mean it as a joke. You get twenty minutes in before you notice the lecturer at the back, taking notes.'; }], ['Wait', () => { addStress(-1); return 'He gets there at nine minutes fifty. He teaches in three other places, and he\'s run from the second one.'; }]] },
  { id: 'letter', text: () => 'A woman comes in with a pile of envelopes, and starts reading out names. They\'re the ones with windows in. She\'s doing it in front of everybody.', do: [
    ['Put your hand up for one that isn\'t yours', () => { addPals(9); addStress(-4); return 'The man it belongs to was looking at his shoes. After that, every name she reads gets nine hands. She goes away with the whole pile.'; }], ['Look at your desk', () => { addStress(4); return 'She reads out yours. She reads out the amount.'; }]] },
  { id: 'nap', text: () => 'Somebody behind you is snoring. It\'s a very small, regular snore. The lecturer\'s stopped talking, and he\'s looking along the rows.', do: [
    ['Cough, loudly, on the snore', () => { addPals(7); return 'You cough. The whole row coughs. The lecturer says there must be something going round.'; }], ['Drop a book', () => { addPals(2); return 'He wakes up and says, "Present!" It\'s a very good impression of somebody who was.'; }], ['Leave him to it', () => { addPals(-2); return '"Would somebody," says the lecturer, "wake up the gentleman, and tell him what he owes per minute."'; }]] }
];
function leaveClass(say) { const v = State.variables; delete v.lesson; place = 'area:uni1'; if (say) setup.say(say); }
PASSAGES.Lecture = () => {
  const v = State.variables, L = v.lesson, u = uni(), c = L && u?.cur.find(c => c.id === L.id); if (!c || c.void) return link('Go on', 'Lecture', () => leaveClass());
  const k = CAT[c.id], n = meetings(termByKey(u.key), c.slot), each = 44 / n / L.of * hardness(c) * focus(), turn = CLASS_TURNS.find(t => t.id === L.q), go = (l, f, cls) => link(l, 'Lecture', () => { place = 'Lecture'; f(); }, cls) + '\n', friend = all.people[inClass(c)], pal = friend && met(friend.id) ? friend : null;
  const end = () => { if (State.variables.lesson !== L) return; if (L.step < L.of) return; c.hit++; setup.add('energy', -1); leaveClass(); setup.say('Chairs scrape. That\'s the end of the class.'); };
  let o = `<strong>${esc(k.title)}</strong>\n${L.step === (L.late || 0) ? esc(k.text) : ''}\n<div class="bars duel">${talkBar('Class', `${Math.round((L.of - L.step) * 20)} minutes left`, L.step / L.of * 100)}${talkBar('Learned', L.got > .75 ? 'Most' : L.got > .4 ? 'Some' : L.got ? 'A little' : 'Nothing', Math.min(100, (L.got || 0) * 100))}</div>\n`.replace('\n\n', '\n');
  if (turn) return o + `<div class="intent">${esc(turn.text())}</div>\n` + turn.do.map(([l, f]) => go(l, () => { delete L.q; const say = f(c); if (!say || uni().out) return leaveClass(); setup.say(say); end(); })).join('');
  const act = kind => () => {
    if (!inside(() => setup.pass(STEP))) return; if (v.lesson !== L || uni().out) { if (place === 'Lecture') leaveClass(); return; } L.step++;
    const lines = DO[kind][1](c); let say = lines[random(0, lines.length - 1)], part = 1, risk = 0;
    if (kind === 'focus') { addStress(1.2); setup.add('energy', -.8); part = 1.15; learn(k.skill, 7 / n / L.of); if (focus() < .8) say = 'You try. Your eyes keep closing, and the words slide off.'; }
    if (kind === 'social') { addStress(-3); part = .35; risk = 9; addPals(1.6); learn('charm', .15); if (pal && random(1, 100) <= 45) { like(pal.id, 1); say = { mari1: 'Marisol\'s written "OBJECTION" on her hand, and she holds it up whenever the lecturer says something she doesn\'t like.', crewe1: 'Anselm corrects your spelling in a note that you\'d written about him.', dilys1: 'Dilys has got one earphone in, and she gives you the other one. It\'s her own show.' }[pal.id] || say; } }
    if (kind === 'dream') { addStress(-5.5); addDesire(1.5); part = .15; risk = 5; if (v.energy < 30) { setup.add('energy', 5); risk = 16; say = 'You close your eyes for one second. When you open them, there\'s a different person talking.'; } }
    c.know = limit(c.know + each * part); L.got = (L.got || 0) + part * focus() / L.of;
    if (risk && random(1, 100) <= risk) { delinq(2.5); say += kind === 'dream' ? ' The lecturer\'s standing over you. "Welcome back," he says. The man with the clipboard writes something down.' : ' "Something to share?" says the lecturer. There isn\'t. The man with the clipboard writes something down.'; }
    if (uni().out) return leaveClass(); setup.say(say); if (L.step < L.of && !L.seen && random(1, 100) <= 16) { L.seen = 1; L.q = CLASS_TURNS[random(0, CLASS_TURNS.length - 1)].id; } end();
  };
  if (L.late && L.step === L.late) o += 'You\'ve missed the start.\n';
  o += link('Focus for 20 minutes (learn, tiring)', 'Lecture', () => { place = 'Lecture'; act('focus')(); }, 'main') + '\n' + link('Socialize for 20 minutes (make friends, less stress)', 'Lecture', () => { place = 'Lecture'; act('social')(); }) + '\n' + link('Daydream for 20 minutes (much less stress)', 'Lecture', () => { place = 'Lecture'; act('dream')(); }) + '\n';
  return o + (L.step < L.of ? go('Slip out of the back (stealth helps)', () => { const caught = random(1, 100) <= helped({ risk: 48, trait: 'stealth' }); if (L.step * 2 >= L.of) c.hit += .5; learn('stealth', .5); if (caught) { delinq(DELIN.miss); if (uni().out) return leaveClass(); return leaveClass('You get as far as the door. It\'s got the loudest hinge in the city. The man with the clipboard\'s on the other side of it.'); } leaveClass('You go out bent double, behind a row of coats. It\'s a lovely day out here. It would be, wouldn\'t it?'); }) : '');
};
/* Is there a class on right now that the player should be in? */
const skipping = () => { const h = setup.hourOfDay(); return !State.variables.lesson && todays().some(c => !c.void && !wentTo(c.id) && h >= SLOTS_U[c.slot][1] && h < SLOTS_U[c.slot][1] + SLOTS_U[c.slot][2]); };

/* ---------- the dean of students ---------- */
PASSAGES.Dean = () => {
  const v = State.variables, u = uni(), h = setup.hourOfDay(), go = (l, f, c) => link(l, 'Dean', f, c) + '\n'; if (!u || u.out) return 'The door\'s got your name on a list outside it, with a line through.' + back(); if ((h < 9 || h >= 17 || weekday() > 4 || holiday()) && !god()) return 'Nobody\'s in. A card says: WEEKDAYS, 9 TO 5. BE ON TIME.' + back();
  delete u.summon; const d = Math.round(delin()); let o = `Dean Pruett has a very tidy desk, a very full drawer, and a box of tissues placed where you can reach it. She's got your file open.\n<div class="ev"><strong>${delinName()}</strong><span class="soft">Delinquency ${d} of 100. ${u.hours ? `You owe ${u.hours} conduct hours.` : 'You don\'t owe any conduct hours.'}</span>${u.cur.map(c => `<span class="soft">${esc(CAT[c.id].title)}: ${c.dropped ? 'thrown out' : `${c.miss || 0} missed`}</span>`).join('')}</div>\n`;
  if (u.hearing !== undefined) {
    const done = (keep, say) => { delete u.hearing; if (!keep) return boot(say); u.delin = 55; u.hours = (u.hours || 0) + 12; addStress(-10); setup.say(say + ' You can stay. You owe twelve more conduct hours.'); }, mari = liking('mari1') >= 25, voss = liking('voss1') >= 20;
    o += 'This is the hearing. There are three of them, behind a long table, and a chair for you that\'s been set a bit too far away.\n' + go('Tell them the truth: what it costs, and how many jobs you\'ve got', () => { addStress(6); done(random(1, 100) <= 62 + skill('charm') * .3, 'You read them your week, hour by hour. It takes longer than they\'ve set aside. One of them stops writing.'); }) + go('Tell them what they want to hear (charm helps)', () => { const ok = random(1, 100) > helped({ risk: 60, trait: 'charm' }); done(ok, ok ? 'You say "growth" four times, and "journey" once. They love it.' : '"I\'d like to talk about my journey," you say. "So would we," says the dean, and closes the file.'); });
    if (mari) o += go('Let Marisol speak for you', () => { like('mari1', -3); done(true, 'She\'s brought the handbook, with forty little flags in it. "Section nine," says Marisol. You\'ve never seen three people turn pages so fast.'); }); if (voss) o += go('Ask Professor Voss to sit next to you', () => { like('voss1', -4); done(true, 'He doesn\'t say anything. He just sits there, with his hands folded, looking at each of them in turn. He taught all three.'); });
    return o + back();
  }
  if (u.hours || d >= 8) o += u.worked === setup.day() ? 'You\'ve done your conduct hours for today.\n' : v.energy < 25 ? 'You\'re too tired to do any conduct hours.\n' : go(`Do ${DELIN.hours} conduct hours (unpaid)`, () => { u.worked = setup.day(); if (!inside(() => setup.pass(DELIN.hours))) return; setup.add('energy', -6); addStress(3); toll('unpaid', DELIN.hours); u.hours = Math.max(0, (u.hours || 0) - DELIN.hours); delinq(DELIN.off); setup.say(['You put letters into envelopes. They\'re all to people like you.', 'You scrape gum off the bottom of four hundred seats. Some of it\'s historical.', 'You repaint the sign that says WELCOME.', 'You alphabetize the dean\'s drawer. You\'re under three different letters.'][random(0, 3)]); });
  if (d >= 5) o += (u.dean ?? -9) > setup.day() - 7 ? 'She\'s heard your side of it this week.\n' : go('Explain yourself (charm helps)', () => { u.dean = setup.day(); inside(() => setup.pass(.5)); if (random(1, 100) > helped({ risk: 45, trait: 'charm' })) { learn('charm', 1); delinq(-8); addStress(-4); setup.say('You tell her about the nights. She doesn\'t write that down. She crosses something out, instead.'); } else { delinq(-2); addStress(3); setup.say('"I do understand," says the dean. It\'s what she says to everyone. She\'s got a stamp of it.'); } });
  const bad = u.cur.filter(c => c.miss && !c.void); if (bad.length) o += '<h2>Office hours</h2>\n' + (u.office === setup.day() ? 'You\'ve been to one today.\n' : bad.map(c => go(`Catch up on ${CAT[c.id].title} (1 hr, makes up one absence)`, () => { u.office = setup.day(); if (!inside(() => setup.pass(1))) return; setup.add('energy', -3); c.miss--; c.hit += .7; c.know = limit(c.know + 1.2); delinq(-3); setup.say('The lecturer\'s office is a cupboard, and he shares it with three others and a mop. He\'s so pleased that anybody came.'); })).join(''));
  return o + back();
};

/* ---------- seen where you shouldn't be ---------- */
{
  const add = e => { e = CLEAN.events({ when: 'any', ...e }); base.events[e.id] = e; all.events[e.id] = e; };
  add({ id: 'skip1', name: 'The man with the clipboard', place: 'outside', when: 'day', chance: 24, cond: { k: 'skipping', a: '' }, text: '"Nice weather," says a man with a clipboard. It\'s Mr. Pell, from the attendance office. He looks at his watch, and then at you, and then at his list. "Isn\'t there somewhere you\'re meant to be?"', choices: [
    { label: 'Run', trait: 'phys', risk: 40, text: 'He doesn\'t run. He\'s got a knee. He shouts something about your future, and it gets smaller and smaller behind you.', fx: { energy: -7, stress: -4 }, badText: 'He doesn\'t run either. He just writes, while you try to get over a wall.', badFx: { energy: -8, delin: 7, stress: 6 } }, { label: 'Say that it isn\'t you', trait: 'charm', risk: 45, text: '"People say that," you tell him. "It\'s the hair." He writes down a question mark.', fx: { stress: -2 }, badText: '"It\'s got a photograph," says Mr. Pell, and turns the clipboard round.', badFx: { delin: 7, stress: 5 } }, { label: 'Own up', text: '"Everybody runs," he says, a bit sadly. He puts you down as "on the way". He lets you hold the clipboard, for a second, to see how heavy it is.', fx: { delin: 2, stress: 1 } }] });
  add({ id: 'skip2', name: 'Not in class either', place: 'outside', when: 'day', chance: 18, cond: { k: 'skipping', a: '' }, text: 'You know that face. He sits three rows behind you, and he isn\'t there now, and neither are you. He\'s got a bottle of something and a whole afternoon.', choices: [
    { label: 'Spend it with him', text: 'You sit on a wall and don\'t learn anything. It\'s the best class you\'ve had all term.', fx: { hours: 2, stress: -20, thirst: 8 } }, { label: 'Swap places: you go to his job, he goes to your class', trait: 'charm', risk: 35, text: 'You carry crates for two hours. He takes beautiful notes. You split the money.', fx: { hours: 2, money: 14, energy: -8, delin: -3 }, badText: 'He fell asleep. He did it in your name.', badFx: { hours: 2, money: 14, energy: -8, delin: 4 } }, { label: 'Pretend you haven\'t seen each other', text: 'You both look at a poster with great interest.', fx: {} }] });
  add({ id: 'skip3', name: 'Everyone\'s going to the beach', place: 'uni1', when: 'day', chance: 7, sky: 'hot', cond: { k: 'student', a: '' }, text: 'It\'s too hot to think. Somebody\'s got a truck, and there are already eleven people in it, and they\'re all looking at you. "There\'s room," they say. There isn\'t.', choices: [
    { label: 'Get in the truck', text: 'You come back in the evening with sand in everything, and your nose burned, and a song in your head that nobody knows the end of.', fx: { hours: 5, stress: -34, energy: -6, hygiene: 6 } }, { label: 'Stay, and watch it go', text: 'You can hear them singing all the way down the hill.', fx: { stress: 4 } }] });
}
