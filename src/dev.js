/* =====================================================================
   DEV MODE: change anything and force any encounter. It edits the real run.
   ===================================================================== */
let devOpen = {};
/* Work from the saved moment, step out of anything half-finished if asked, then redraw. */
function devDo(f, leave) {
  State.variables = JSON.parse(JSON.stringify(saved.vars)); place = saved.place;
  const v = State.variables; v.msg = '';
  if (leave || place === 'Collapse' || place === 'Start') { for (const k of ['fight', 'tale', 'pend', 'pendStory', 'pendMoment', 'afterFight', 'caught', 'arrest', 'jail', 'job', 'show', 'priv', 'play', 'meet', 'close', 'after', 'sight', 'dare', 'str', 'exam', 'lesson', 'client', 'goTo']) delete v[k]; v.collapsed = ''; if (!placeOk(place) || ['Collapse', 'Start', 'Fight', 'Event', 'Story', 'Map', 'Create', 'Crime', 'Lift', 'House', 'Caught', 'Station', 'Jail', 'Stage', 'Private', 'Kinks', 'Play', 'Meet', 'Close', 'After', 'Sight', 'Dare', 'Struggle', 'Exam', 'Lecture', 'Row', 'Client'].includes(place) || personAt(place)) place = streetOf(areaNow()); }
  f(v); render();
}
const devGo = f => { devDo(f, true); show('game'); };
const BARS = { thirst: 'Thirst', hunger: 'Hunger', energy: 'Energy', hygiene: 'Hygiene', stress: 'Stress', desire: 'Arousal', phys: 'Physique', hurt: 'Hurt' };
function drawDev() {
  const v = State.variables, box = (id, title, body) => `<details data-box="${id}"${devOpen[id] ? ' open' : ''}><summary>${title}</summary>${body}</details>`;
  const slide = (key, name, n, lo = 0, hi = 100) => `<label for="d-${key}">${esc(name)}: <output id="do-${key}">${Math.round(n)}</output></label><input type="range" id="d-${key}" data-dev="${key}" min="${lo}" max="${hi}" value="${Math.round(n)}">`;
  const choose = (id, list, label) => `<label for="${id}">${label}</label><select id="${id}">${opts(list, $(id)?.value)}</select>`, act = (k, t) => `<button data-act="${k}">${t}</button>`;
  const where = { ...Object.fromEntries(areasOn().map(a => [streetOf(a.id), a.name + ', on the street'])), ...Object.fromEntries(byName('places').map(p => ['place:' + p.id, p.name])), Market: 'Corner market', Laundromat: 'Laundromat', 'Soup Kitchen': 'Soup kitchen', 'Labor Hall': 'Labor hall', Hostel: 'Hostel', Landlord: 'Building office', Lender: 'Crane\'s table', Parlor: 'Tattoo parlor', Club: 'Marigold House', Dressing: 'Marigold House, dressing room', Clinic: 'Walk-in clinic', ...(v.home && !v.home.locked ? { Room: 'Your room' } : {}) };
  const scenes = Object.fromEntries(byName('stories').flatMap(s => s.scenes.map(x => [`${s.id}:${x.id}`, `${s.name}: ${x.name || x.id}`])));
  const memories = Object.fromEntries(Object.values(all.stories).flatMap(s => s.scenes.flatMap(x => x.choices.map(c => c.mark))).filter(Boolean).map(m => [m, (v.marks?.[m] ? 'On: ' : 'Off: ') + m]));
  $('dev').innerHTML = `<h1>Dev mode</h1><p class="soft">Changes your real run. Day ${setup.day()}, ${setup.clock()}, ${setup.cash()}.</p><button data-act="play" class="main">Back to the game</button><p id="dnote" role="status"></p>`
    + box('stats', 'Stats and cash', `<label for="d-money">Cash</label><input type="number" inputmode="decimal" id="d-money" data-dev="money" min="0" value="${v.money}">${Object.keys(BARS).map(k => slide(k, BARS[k], { stress: stress(), desire: v.desire ?? 10, phys: phys(), hurt: hurt() }[k] ?? v[k])).join('')}${act('full', 'Fill every need')}${act('low', 'Nearly empty every need')}`)
    + box('skills', 'Skills', Object.keys(SKILLS).map(k => slide('skill-' + k, SKILLS[k], skill(k))).join('') + slide('cans', 'Hours of can collecting', v.canHours, 0, 100))
    + box('items', 'Items', choose('di', names('items'), 'Item') + act('give', 'Give me one') + act('take', 'Take one away') + act('giveall', 'Give me one of everything') + act('boots', v.boots ? 'Remove work boots' : 'Give me work boots'))
    + box('go', 'Place and time', choose('dw', where, 'Go to') + act('go', 'Go there') + choose('dh', { 6: '6 AM', 9: '9 AM', 12: 'Noon', 15: '3 PM', 19: '7 PM', 23: '11 PM', 2: '2 AM' }, 'Time') + act('time', 'Skip ahead to that time') + act('day', 'Skip one day') + act('week', 'Skip one week'))
    + box('force', 'Force an encounter', choose('de', names('events'), 'Event') + act('event', 'Play this event') + choose('ds', scenes, 'Story scene') + act('scene', 'Play from this scene') + choose('df', names('foes'), 'Opponent') + act('fight', 'Start this fight') + act('ambush', 'Get jumped by somebody who fits this street') + act('random', 'Any random event that fits here') + choose('dm', MOMENTS, 'Private moment') + act('moment', 'Play this private moment'))
    + box('people', 'People', byName('people').map(p => slide('like-' + p.id, p.name, liking(p.id), -100, 100)).join('') + choose('dn', names('people'), 'Person') + act('talk', 'Talk to them now') + act('date', 'Start or stop dating them') + act('newday', 'Let me talk, give and flirt again today') + act('me', 'Remake my character from scratch'))
    + box('mem', 'Story memories', choose('dk', memories, 'Memory') + act('mark', 'Turn it on or off') + act('forget', 'Forget all stories and memories'))
    + box('life', 'Rent and debt', act('room', v.home ? 'Give up the room' : 'Give me the back room') + (v.home ? act('due', 'Make rent due now') + act('lock', v.home.locked ? 'Let me back in' : 'Lock me out') : '') + act('late', 'Be a week later paying Crane') + act('loan', v.loan ? 'Clear my debt to Crane' : 'Owe Crane $120, already late') + act('clinic', 'Collapse and wake at the clinic'))
    + box('uni', 'University', choose('dum', Object.fromEntries(Object.entries(MAJORS).map(([k, m]) => [k, m.name])), 'Course') + act('enroll', 'Put me on this course, in halls') + (v.uni ? slide('know', 'How well I know my classes', uni().cur[0]?.know || 0) + slide('delin', 'Delinquency', delin()) + act('class', 'Sit in a class now') + act('exam', 'Sit the midterms now') + act('grade', 'Finish this term with As') + act('gradf', 'Fail this term') + act('credit', 'Give me 30 credits') + act('billme', 'Send me a tuition bill') + act('debtoff', 'Clear my tuition and student loan') + act('receipt', 'Show me the receipt') : ''))
    + box('sky', 'Weather and seasons', choose('dsk', { clear: 'Clear', grey: 'Overcast', rain: 'Rain', storm: 'Storm', snow: 'Snow', fog: 'Fog', cold: 'Bitter cold', hot: 'Heatwave' }, 'Weather') + act('sky', 'Make it so for 12 hours') + act('skyoff', 'Back to the real weather') + choose('dse', { autumn: 'Autumn', winter: 'Winter', spring: 'Spring', summer: 'Summer' }, 'Season') + act('season', 'Move to that season') + act('month', 'Move the calendar 4 weeks') + slide('wet', 'Wet', wet()) + slide('chill', 'Cold to hot', chill(), -100, 100))
    + box('crime', 'Crime and police', slide('heat', 'Police attention here', heatIn(areaNow())) + slide('rep', 'Street name', rep()) + act('stop', 'Get stopped by the police') + act('arrest', 'Get arrested') + act('jail', 'Go to jail for 3 days') + act('house', 'Start a break-in here') + act('loot', 'Give me one of each stolen thing') + act('wipe', 'Clear my record and all heat'))
    + box('night', 'Marigold House and chastity', act('stage', 'Go on stage') + act('bardance', 'Dance on the bar') + act('busk', 'Dance on the street') + choose('dturn', Object.fromEntries(Object.keys(TURNS).map(k => [k, k])), 'What happens') + act('turn', 'Make it happen in a set') + act('private', 'Give a private dance') + act('client', 'Meet a client on the street') + act('client2', 'Meet a client in the house') + act('lockme', lockItem() ? 'Unlock me' : 'Lock me') + choose('dl', names('people'), 'Who holds the key') + act('givekey', 'Give them the key') + act('ill', v.ill ? 'Cure me' : 'Make me ill') + act('again', 'Let me work and dance again tonight'))
    + box('meet', 'Encounters', choose('dms', Object.fromEntries(STRANGERS.map(s => [s.id, s.name])), 'Stranger') + choose('dmn', { 0: 'First meeting', 1: 'Second meeting', 2: 'Third, if you helped', 4: 'Third, if you didn\'t', 3: 'After that' }, 'Which meeting') + act('meet', 'Meet them') + choose('dmc', Object.fromEntries(byName('people').filter(p => p.romance).map(p => [p.id, p.name])), 'Somebody') + act('close', 'Be close with them') + act('rip', 'Tear my clothes') + act('strangers', 'Make every stranger forget me'))
    + box('bold', 'Being seen', act('boldok', v.boldOK ? 'Switch it off' : 'Switch it on') + act('strip', 'Take everything off') + choose('dsi', Object.fromEntries(Object.keys(SIGHTS).map(k => [k, k])), 'Who notices') + act('sight', 'Be noticed') + choose('dda', Object.fromEntries(Object.keys(DARES).map(k => [k, DARES[k].name])), 'Dare') + act('dare', 'Start this dare'))
    + box('kinks', 'Kinks', act('kinkall', 'Turn them all on') + act('kinkoff', 'Turn them all off') + choose('dkp', Object.fromEntries(byName('people').filter(p => p.romance).map(p => [p.id, p.name])), 'With') + choose('dkk', Object.fromEntries(Object.keys(PLAY).map(k => [k, KINKS[k][0]])), 'Which') + act('kinkplay', 'Try it together') + act('kinkknow', 'Start dating them, with everything talked about') + act('kinkmake', 'Start the makeover game with them') + act('kinkface', madeUp() ? 'Take my makeup off' : 'Do my makeup'))
    + box('skin', 'Tattoos and writing', choose('dp', PARTS, 'Where') + `<label for="dt">Words</label><input id="dt" maxlength="60" autocomplete="off">` + choose('dd', Object.fromEntries(Object.entries(DESIGNS).map(([k, d]) => [k, d[0]])), 'Tattoo design') + act('ink', 'Add the tattoo') + act('write', 'Write the words') + act('clean', 'Clear all skin'));
}
const note = t => { $('dnote').textContent = t; };
const firstRent = v => ({ tier: 0, rent: LIFE.rooms[0].rent, dueAt: v.minutes + LIFE.week, owed: 0, lateSince: 0, fee: false, talked: false, locked: false, stash: {}, cash: 0, up: {}, since: v.minutes });
const DEV = {
  play: () => { show('game'); refresh(); },
  full: v => { for (const k of NEED_BARS) v[k] = 100; v.stress = 0; v.hurt = 0; }, low: v => { for (const k of NEED_BARS) v[k] = 12; },
  give: () => giveItem($('di').value, 1), take: () => giveItem($('di').value, -1), giveall: () => { for (const id in all.items) giveItem(id, 1); }, boots: v => { v.boots = !v.boots; },
  day: v => { v.minutes += 1440; lifeTick(0); }, week: v => { v.minutes += 7 * 1440; lifeTick(0); },
  time: v => { const t = +$('dh').value * 60; v.minutes += ((t - v.minutes % 1440) + 1440) % 1440 || 1440; lifeTick(0); },
  mark: v => { const m = $('dk').value; v.marks = { ...v.marks, [m]: 1 }; if (saved.vars.marks?.[m]) delete v.marks[m]; }, forget: v => { v.tales = {}; v.marks = {}; v.evLog = {}; delete v.lastTale; },
  room: v => { if (v.home) delete v.home; else v.home = firstRent(v); }, due: v => { v.home.dueAt = v.minutes; lifeTick(0); }, lock: v => { v.home.locked = !v.home.locked; if (!v.home.locked) { v.home.owed = 0; v.home.lateSince = 0; v.home.dueAt = v.minutes + LIFE.week; } else v.home.owed = v.home.owed || v.home.rent; },
  date: v => { const id = $('dn').value; setNpc(id, { dating: !npc(id).dating, seen: v.minutes }); if (npc(id).dating && liking(id) < 50) v.likes = { ...v.likes, [id]: 50 }; }, newday: v => { for (const id in v.npc || {}) setNpc(id, { chat: 0, gift: 0, flirt: 0, date: 0, night: 0, favor: -1 }); },
  loan: v => { if (v.loan) delete v.loan; else v.loan = { owed: 120, cap: 250, dueAt: v.minutes - 2880 }; },
  loot: () => { for (const id in all.items) if (all.items[id].hot) giveItem(id, 1); }, wipe: v => { v.heat = {}; v.record = 0; delete v.lastStop; },
  lockme: v => { if (lockItem()) unlock(); else { v.noLock = false; giveItem('belt2', 1); wearItem('belt2'); } }, givekey: v => { if (!lockItem()) { v.noLock = false; giveItem('belt2', 1); wearItem('belt2'); } const id = $('dl').value; setNpc(id, { dating: true, seen: v.minutes }); v.likes = { ...v.likes, [id]: Math.max(60, liking(id)) }; v.lock.key = id; }, ill: v => { v.ill = v.ill ? 0 : 1; }, again: v => { delete v.danced; delete v.rehearsed; setTrade({ tonight: 0 }); },
  ink: () => addMark($('dp').value, 'tattoo', $('dt').value || 'words', $('dd').value), write: () => addMark($('dp').value, 'writing', $('dt').value || 'hello'), clean: v => { v.skin = []; }
};
/* These leave dev mode and drop you straight into the scene. */
const DEV_GO = {
  go: v => { const w = $('dw').value, a = customArea(w), p = customPlace(w); v.area = a ? a.id : p ? p.area : { Landlord: 'flats1', Room: inHalls() ? 'uni1' : 'flats1', Bursar: 'uni1', Board: 'uni1', Dean: 'uni1', Lender: 'lantern1', Parlor: 'lantern1', Club: 'lantern1', Clinic: 'old1' }[w] || 'home'; place = w; },
  event: v => { const e = all.events[$('de').value]; v.ev = { event: e, back: place }; place = 'Event'; },
  scene: v => { const [id, x] = $('ds').value.split(':'), s = all.stories[id]; if (!v.tales?.[id] || v.tales[id].done) setTale(id, { seen: {} }); enterScene(s, sceneOf(s, x), place); },
  fight: () => startFight(all.foes[$('df').value], place),
  ambush: () => { const id = areaNow(), who = Object.values(all.foes).filter(f => f.area === 'any' || f.area === id); startFight(who[random(0, who.length - 1)], place); },
  random: v => { const fits = Object.values(all.events).filter(e => e.on && e.text && happensAt(e.place, place)), e = fits[random(0, fits.length - 1)]; if (e) { v.ev = { event: e, back: place }; place = 'Event'; } else setup.say('No event fits this spot.'); },
  moment: () => { const m = $('dm').value; if (!playMoment(m, place)) setup.say(m === 'alone' ? 'You lock the door and take your time. (Nothing written for this moment yet.)' : 'You leave together. (Nothing written for this moment yet.)'); },
  talk: v => { const id = $('dn').value; v.talkBack = place; if (!met(id)) { v.likes = { ...v.likes, [id]: liking(id) }; v.justMet = id; } place = 'with:' + id; },
  me: v => { v.meBack = place; delete v.me; meDraft = null; place = 'Create'; },
  stop: () => caught('patrol', 1), arrest: () => arrest(2), jail: v => { v.jail = { left: 3, full: 3 }; place = 'Jail'; },
  house: v => { v.job = { area: areaNow(), name: 'A dark house', rich: 1, noise: 0, limit: 100, rooms: Object.keys(CRIME.rooms).slice(0, 4).map(k => ({ k, left: 2 })), inside: false, took: 0 }; place = 'House'; },
  late: v => { if (!v.loan) v.loan = { owed: 120, cap: 250, dueAt: v.minutes - 1440 }; v.loan.lateAt = (v.loan.lateAt || v.minutes) - 7 * 1440; v.loan.dueAt = Math.min(v.loan.dueAt, v.minutes - 1440); },
  enroll: v => { delete v.uni; enroll($('dum').value); if (v.home && !v.home.dorm) for (const id in v.home.stash) giveItem(id, v.home.stash[id]); v.home = hallsHome(v); v.area = 'uni1'; place = 'Room'; }, exam: v => { if (!uni().cur.length) starter(); v.area = 'uni1'; startExam({ kind: 'mid', h: setup.hourOfDay(), ids: uni().cur.map(c => c.id) }); }, grade: () => { if (!uni().cur.length) starter(); uni().cur.forEach(c => { c.hit = 99; c.work = c.mid = c.fin = 100; }); closeTerm(termByKey(uni().key)); }, gradf: () => { if (!uni().cur.length) starter(); uni().cur.forEach(c => { c.hit = c.work = c.mid = c.fin = 0; }); closeTerm(termByKey(uni().key)); },
  class: v => { if (!uni().cur.length) starter(); v.area = 'uni1'; const c = uni().cur[0]; v.lesson = { id: c.id, step: 0, of: stepsOf(c), late: 0 }; place = 'Lecture'; },
  receipt: () => { State.variables.area = 'uni1'; place = 'Receipt'; },
  billme: v => { if (!uni().cur.length) starter(); const n = uni().cur.length; uni().bill = { amt: billFor(n).total, due: absDay() + 14, key: uni().key, n, late: 0 }; }, debtoff: () => { delete uni().bill; delete uni().loan; },
  credit: () => { for (let i = 0; i < 10; i++) { const c = Object.values(CAT).sort((a, b) => (b.field === uni().major) - (a.field === uni().major) || (b.field === 'core') - (a.field === 'core')).find(c => !cantTake(c.id)); if (c) uni().log.push([c.id, thisTerm().key - 1, 'B']); } }, month: v => { v.skyShift = (v.skyShift || 0) + 28; },
  sky: v => { v.skyForce = { k: $('dsk').value, until: v.minutes + 720 }; }, skyoff: v => { delete v.skyForce; }, season: v => { const want = $('dse').value; v.skyShift = v.skyShift || 0; for (let i = 0; i < 60 && !(seasonAt(v.minutes) === want && dateAt(absDay()).m % 3 === 1); i++) v.skyShift += 7; },
  boldok: v => { v.boldOK = !v.boldOK; }, strip: v => { v.boldOK = true; for (const s of Object.keys(wear())) if (s !== 'genitals') { giveItem(wear()[s], 1); const w = { ...wear() }; delete w[s]; v.wear = w; } },
  sight: v => { v.boldOK = true; const k = $('dsi').value; if (SIGHTS[k].at) v.area = SIGHTS[k].at[0]; v.sight = { k }; place = 'Sight'; }, dare: v => { v.boldOK = true; const k = $('dda').value; if (DARES[k].at) v.area = DARES[k].at; if (DARES[k].wear === 'coat' && !hasCoat()) giveItem('wool1', 1); startDare(k, ''); },
  meet: v => { const s = strangerOf($('dms').value), n = +$('dmn').value; v.known = { ...v.known, [s.id]: n ? { stage: n === 4 ? 2 : n, choice: n === 4 ? 'no' : 'yes', day: 0, tale: 1 } : {} }; if (s.foe) noteFoe(s.foe, { spared: 1 }); talkTo(s, streetOf(areaNow())); },
  close: v => { const id = $('dmc').value; setNpc(id, { dating: true, seen: v.minutes }); v.likes = { ...v.likes, [id]: Math.max(50, liking(id)) }; v.talkBack = streetOf(areaNow()); startClose({ who: id, then: 'home', back: 'with:' + id }); },
  rip: v => { for (const s of ['outer', 'upper', 'lower']) if (worn(s)) setTear(worn(s).id, tearOf(worn(s).id) + 35); }, strangers: v => { delete v.known; delete v.foes; },
  kinkall: v => { v.kinks = Object.fromEntries(Object.keys(KINKS).map(k => [k, 2])); }, kinkoff: v => { delete v.kinks; delete v.makeover; }, kinkface: v => { v.madeUp = madeUp() ? 0 : v.minutes + 720; },
  kinkknow: v => { const id = $('dkp').value; setNpc(id, { dating: true, seen: v.minutes, kinkSaid: Object.fromEntries(Object.keys(KINKS).map(k => [k, !!all.people[id].kinks[k]])), play: 0 }); v.likes = { ...v.likes, [id]: Math.max(60, liking(id)) }; v.talkBack = streetOf(areaNow()); place = 'with:' + id; },
  kinkplay: v => { const id = $('dkp').value, k = $('dkk').value; v.kinks = { ...v.kinks, [k]: v.kinks?.[k] || 2 }; setNpc(id, { dating: true, seen: v.minutes }); v.likes = { ...v.likes, [id]: Math.max(60, liking(id)) }; v.talkBack = streetOf(areaNow()); v.play = { who: id, kink: k, beat: 0 }; place = 'Play'; },
  kinkmake: v => { const id = $('dkp').value; v.kinks = { ...v.kinks, femme: v.kinks?.femme || 2 }; all.people[id].kinks.femme = true; setNpc(id, { dating: true, seen: v.minutes, kinkSaid: { ...npc(id).kinkSaid, femme: true } }); v.likes = { ...v.likes, [id]: Math.max(60, liking(id)) }; v.makeover = { who: id, limit: 3, stage: 0, day: 0 }; v.talkBack = streetOf(areaNow()); place = 'with:' + id; },
  stage: v => { v.area = 'lantern1'; v.club = { in: 1 }; startShow('club'); }, bardance: v => { v.area = 'lantern1'; startShow('bar'); }, busk: v => { v.area = 'old1'; startShow('busk'); }, turn: v => { const k = $('dturn').value, t = TURNS[k]; if (!v.show || !t.at.includes(v.show.at)) { v.area = t.at[0] === 'busk' ? 'old1' : 'lantern1'; v.club = { in: 1 }; startShow(t.at[0]); } if (k === 'partner' && !inRoom()) setNpc('dom1', { dating: true, seen: v.minutes }); if (k === 'lock') { if (!lockItem()) { v.noLock = false; giveItem('belt2', 1); wearItem('belt2'); } } v.show.ev = k; place = 'Stage'; }, private: v => { v.area = 'lantern1'; v.club = { in: 1 }; v.priv = { night: danceNight(), count: 1, pay: 25, mood: 35, n: 0, off: [] }; place = 'Private'; }, client: v => { v.area = 'lantern1'; newClient(false); }, client2: v => { v.area = 'lantern1'; v.club = { in: 1 }; newClient(true); },
  clinic: v => { v.collapsed = 'exhaustion'; place = 'Collapse'; }
};
$('dev').addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return; const k = b.dataset.act;
  if (k === 'play') return DEV.play();
  if (own(DEV_GO, k)) return devGo(DEV_GO[k]);
  devDo(DEV[k]); drawDev(); note('Done.');
});
$('dev').addEventListener('input', e => { const k = e.target.dataset.dev; if (k && k !== 'money') $('do-' + k).textContent = e.target.value; });
$('dev').addEventListener('change', e => {
  const k = e.target.dataset.dev, n = Number(e.target.value) || 0; if (!k) return;
  devDo(v => {
    if (k === 'money') v.money = Math.max(0, Math.round(n * 100) / 100);
    else if (k === 'heat') v.heat = { ...v.heat, [areaNow()]: n };
    else if (k === 'delin') { uni().delin = 0; delinq(n); }
    else if (k === 'know') uni().cur.forEach(c => { c.know = n; });
    else if (k === 'cans') v.canHours = n;
    else if (k.startsWith('skill-')) v.skills = { ...v.skills, [k.slice(6)]: n };
    else if (k.startsWith('like-')) v.likes = { ...v.likes, [k.slice(5)]: n };
    else v[k] = NEED_BARS.includes(k) ? Math.max(1, n) : n;
  });
});
$('dev').addEventListener('toggle', e => { if (e.target.dataset?.box) devOpen[e.target.dataset.box] = e.target.open; }, true);
$('devbtn').addEventListener('click', () => { if (testing) return; show('dev'); drawDev(); });
