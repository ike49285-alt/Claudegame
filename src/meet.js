/* =====================================================================
   ENCOUNTERS: talking (Meet) and being close (Close). Fights are in fight.js. All three show a line that hints at what the other person wants this turn.
   What can turn into what: talk to fight, fight to talk, talk to a drink, a drink to being close. A fight never leads to anything intimate, and being close never turns into a fight.
   v.meet = { id, temper -100..100, patience, want, run, last, said, flirts, back, fresh }   v.known = { stranger id: { stage, day, choice, tale } }
   v.close = { who, name, pro, then, heat, ease, want, wantFor, n, last, run, off, theirs, ev, evs, back, data }
   Being close: both people have already said yes. "Stop here" is always there and never costs anything. If ease drops too low, they ask to slow down, and it can't be pushed past that.
   Not explicit. It fades out, and the player can write their own move text on their own device.
   ===================================================================== */
const TALK = { patience: 7, warm: 60, cold: -50, chance: 24, gap: 150 };
const strangerOf = id => STRANGERS.find(s => s.id === id), knownTo = id => State.variables.known?.[id] || {}, setKnown = (id, x) => { const v = State.variables; v.known = { ...v.known, [id]: { ...knownTo(id), ...x } }; };
const WANTS_TALK = {
  listen: ['They\'ve got something to say, and they\'re waiting to see if you\'ll ask.', 'They start a sentence, and don\'t finish it.'], joke: ['The corner of their mouth is trying not to do something.', 'They\'re looking for an excuse to laugh.'],
  kind: ['They look tired, all of a sudden.', 'They\'re holding on to their own sleeve.'], straight: ['They\'re looking right at you. No nonsense, that look says.', 'They\'re weighing you up.'], space: ['They\'ve taken half a step back.', 'They look past you, at the street.']
};
/* What people notice first. The first one that fits is used. */
const REMARKS = [
  [() => State.variables.hygiene < 25, 'They breathe through their mouth, politely.', -12], [() => hurt() > 25, 'They look at the state of your face. "Who did that?"', 5], [() => crossed() && madeUp(), 'They look at you, all of you, the way people look at a good painting. "Well, now," they say.', 9],
  [() => ['outer', 'upper', 'lower'].some(s => worn(s) && tearOf(worn(s).id) >= 80), 'They look at what\'s left of your clothes, and then very hard at something else.', -5], [() => rep() >= 45, 'They know who you are. You can see them remember what they\'ve heard.', -4], [() => (State.variables.fans || 0) > 40, '"You\'re the dancer," they say, delighted.', 10],
  [() => (State.variables.bareFame || 0) >= 25, 'They look at your face, and then they work out where they know you from. "I didn\'t recognize you," they say, "with your clothes on."', 6], [() => looks() >= 78, 'They stand up a bit straighter when they see you.', 8], [() => skin().some(m => m.part === 'face' || m.part === 'hands' || m.part === 'neck'), 'They read your skin before they look at your eyes.', 0], [() => worn('hat')?.id === 'tophat1', '"Nice hat," they say. They mean it.', 6], [() => State.variables.energy < 25, '"You look worse than I feel," they say.', 2]
];
const newWant = m => { const k = Object.keys(WANTS_TALK).filter(x => x !== m.want); m.want = k[random(0, k.length - 1)]; m.clue = random(0, 1); };

/* ---------- talking ---------- */
function talkTo(s, back, extra = 0) {
  const v = State.variables, k = knownTo(s.id), r = REMARKS.find(x => x[0]()); v.lastMeet = v.minutes;
  v.meet = { id: s.id, temper: limit((s.start || 0) + extra + (looks() - 50) * .15 + skill('charm') * .12 + (r ? r[2] : 0) + (k.stage ? 15 : 0), -40, 45), patience: TALK.patience, back, fresh: 1, flirts: 0, tale: k.tale || 0, note: r && !k.stage ? r[1] : '' }; newWant(v.meet); place = 'Meet';
}
/* Rolled when you step onto a street and time has passed. */
function passerby(dest) {
  const v = State.variables; if (!onStreet(dest) || v.minutes < (v.lastMeet ?? -999) + TALK.gap || random(1, 100) > TALK.chance) return null;
  const id = areaNow(), day = setup.day(), here = STRANGERS.filter(s => (s.area === 'any' || s.area.includes(id)) && isTime(s.when) && knownTo(s.id).day !== day && (s.foe ? foeLog(s.foe).spared && knownTo(s.id).stage : true));
  const old = here.filter(s => knownTo(s.id).stage && knownTo(s.id).stage < 3), pool = old.length && random(1, 100) <= 65 ? old : here; return pool.length ? pool[random(0, pool.length - 1)] : null;
}
const giveFx = fx => { const v = State.variables; for (const k in fx || {}) { if (k === 'stress') addStress(fx[k]); else if (k === 'money') setup.earn(fx[k]); else if (k === 'rep') addRep(fx[k]); else if (k === 'phys') train(fx[k]); else if (k !== 'hours') setup.add(k, fx[k]); } if (fx?.hours) return setup.pass(fx.hours); return true; };

function endTalk(text, x) { const v = State.variables, m = v.meet, s = strangerOf(m.id); if (s && !testing) setKnown(s.id, { day: setup.day(), tale: m.tale, ...x }); delete v.meet; place = m.back; if (text) setup.say(text); }
function speak(move) {
  const v = State.variables, m = v.meet, s = strangerOf(m.id), hit = m.want === move, taste = s.taste?.[move] || 0; let d = (hit ? 13 : 1) + taste, text = '';
  m.fresh = 0; m.note = ''; m.run = m.last === move ? (m.run || 1) + 1 : 1; m.last = move; if (m.run > 2) d -= 7 * (m.run - 2); setup.pass(1 / 20); if (v.collapsed) { delete v.meet; return; }
  if (move === 'listen') { if (m.tale < s.tale.length) { text = s.tale[m.tale++]; d += 5; } else { text = 'You\'ve heard the rest of it. You listen anyway.'; d -= 3; } learn('smarts', .3); }
  if (move === 'joke') { const ok = random(1, 100) <= 48 + skill('charm') * .45 + (hit ? 20 : 0); learn('charm', .5); if (ok) { d += 4; text = [`${s.name} laughs, and looks surprised about it.`, `It gets a snort, which from ${s.name} you suspect is a lot.`, 'You tell the one about the ferryman and the goose. It works. It always works.'][random(0, 2)]; } else { d = -9 + Math.min(0, taste); text = ['It lands on the pavement between you, and lies there.', 'You get to the end of it. "Is that the end of it?"'][random(0, 1)]; } }
  if (move === 'kind') { text = d > 8 ? ['You say it simply, and it goes in.', `${s.name} doesn't answer for a bit. "Well," ${s.pro} say${s.pro === 'they' ? '' : 's'}. "Thank you."`][random(0, 1)] : d > 0 ? '"That\'s nice of you," you\'re told, in the voice people use for that.' : `"I don't need you to be nice to me," says ${s.name}.`; learn('charm', .3); }
  if (move === 'straight') { text = d > 8 ? [`You say what you actually think. ${s.name} nods slowly. "Finally," says the nod.`, `"You don't dress it up, do you?" says ${s.name}. It sounds like a compliment.`][random(0, 1)] : d > 0 ? 'You say it plainly. It gets a shrug.' : 'That was a bit too plain.'; learn('smarts', .3); }
  if (move === 'space') { d += hit ? 4 : 0; m.patience += hit ? 1 : 0; text = d > 8 ? ['You lean on the wall, and look at the street too, and don\'t say anything. It helps.', 'You let it be quiet. After a while, it\'s a different kind of quiet.'][random(0, 1)] : 'You both look at the street. It goes on a bit long.'; }
  if (move === 'flirt') { const ok = s.date && random(1, 100) <= 30 + looks() * .4 + skill('charm') * .25 + m.temper * .3; learn('charm', .6); if (ok) { d = 8 + taste; m.flirts++; addDesire(3); text = [`${s.name} looks at you, and then looks again.`, `"Are you like this with everybody?" says ${s.name}. "No," you say. It's nearly true.`][random(0, 1)]; } else { d = s.date ? -5 : -4; text = s.date ? 'It sails right past.' : `"That's sweet," says ${s.name}, "and no."`; } }
  if (move === 'food') { const id = ['sand1', 'pistach1', 'fishpie1', 'coffee1'].find(carrying); giveItem(id, -1); d = 16; m.fed = 1; addStress(-2); text = `You hold out the ${all.items[id].name.toLowerCase()}, and ${s.name} takes half and gives you half back.`; setup.add('hunger', 8); }
  if (move === 'tough') { const ok = random(1, 100) <= 25 + rep() * .6 + phys() * .3; d = ok ? -18 : -28; if (ok) m.patience = 0; text = ok ? `You let your face go flat. ${s.name} finds a reason to be somewhere else.` : `"Oh, are we doing that?" says ${s.name}.`; addRep(ok ? .6 : 0); }
  m.temper = limit(m.temper + d, -100, 100); if (!m.patience && move === 'tough') return endTalk(text); m.patience--; setup.say(text); newWant(m);
  if (m.temper <= TALK.cold) { const foe = s.foe && all.foes[s.foe], back = m.back; if (foe) { noteFoe(foe.id, { spared: 0 }); endTalk('That does it.'); return startFight(foe, back); } return endTalk(`"We're done here," says ${s.name}, and is gone.`); }
  if (m.temper >= TALK.warm && !m.warm) { m.warm = 1; const k = knownTo(s.id); if (!k.stage) { setup.say(s.warm); giveFx(s.warmFx); if (!testing) setKnown(s.id, { stage: 1, day: setup.day() }); learn('charm', 1); } m.patience = Math.max(m.patience, 2); }
  else if (m.patience <= 0) endTalk(m.temper > 20 ? `"I should get on," says ${s.name}. "I'll see you around."` : `${s.name} nods, and that seems to be that.`, m.temper > 20 && !knownTo(s.id).stage ? { stage: 1 } : {});
}
const moodWord = t => t >= 75 ? 'Very fond of you' : t >= TALK.warm ? 'Warm' : t >= 25 ? 'Easing up' : t >= 0 ? 'Wary' : t >= -25 ? 'Annoyed' : 'About to snap';
const talkBar = (name, word, n) => `<section><div><span>${esc(name)}</span><span>${word}</span></div><i><b style="width:${limit(n)}%"></b></i></section>`;
PASSAGES.Meet = () => {
  const v = State.variables, m = v.meet, s = m && strangerOf(m.id); if (!s) return link('Go on', 'Meet', () => { delete v.meet; place = 'Street'; });
  const k = knownTo(s.id), go = (label, f) => link(label, 'Meet', f) + '\n', bye = () => link('Say goodbye', 'Meet', () => endTalk('You leave it there.', !k.stage && m.temper > 20 ? { stage: 1 } : {}));
  /* the second meeting asks for something, and the third remembers */
  if (k.stage === 1 && !m.asked && k.day !== setup.day()) return `${s.again}\n` + (() => { const F = s.favor, opt = (c, yes) => { const [label, text, fx, trait, risk, bad] = c, broke = fx?.money < 0 && v.money < -fx.money; return broke ? '' : go(label, () => { endTalk('', { stage: 2, choice: yes ? 'yes' : 'no' }); if (risk && random(1, 100) <= helped({ risk, trait })) { setup.say(bad); addStress(2); giveFx({ hours: fx.hours, money: fx.money > 0 ? Math.round(fx.money / 2) : 0 }); } else { setup.say(text); giveFx(fx); } if (trait) learn(trait, 1.5); }); }; return opt(F.yes, 1) + opt(F.no, 0); })();
  if (k.stage === 2 && k.day !== setup.day()) return `${k.choice === 'yes' ? s.endYes : s.endNo}\n` + go('Stay a while', () => { const good = k.choice === 'yes'; giveFx(good ? s.giftYes : s.giftNo); endTalk(good ? 'It\'s a good hour. You don\'t get so many of those that you can\'t count them.' : '', { stage: 3 }); setup.pass(.5); }) + (s.date && k.choice === 'yes' && !m.drinks ? go(`Ask ${esc(s.name)} for a drink`, () => { giveFx(s.giftYes); setKnown(s.id, { stage: 3, day: setup.day() }); m.drinks = 1; m.temper = 80; m.flirts = 2; setup.say(`"I thought you'd never," says ${s.name}.`); }) : '') + go('Not now', () => endTalk('You wave, and keep going.', { day: setup.day() }));
  if (m.drinks === 2) return `The place ${esc(s.name)} picks has six stools and no sign. You talk until they start putting the other stools up. Outside, neither of you starts walking.\n` + go('Say goodnight', () => endTalk(`${s.name} kisses you on the cheek, just the once, near the corner of your mouth. You think about the geography of it all the way home.`, { date: 1 }))
    + go(`"Do you want to go somewhere quieter?"`, () => { const back = m.back; endTalk(`"Yes," says ${s.name}, straight away, and then laughs at how fast that was.`, { date: 1 }); startClose({ name: s.name, pro: s.pro, then: 'fling', back, data: { id: s.id }, ease: 52 }); });
  let o = m.fresh ? `<div class="who">${dollPic(strangerDoll(s.id, { mood: 'neutral' }), 'full', s.name)}<div>${k.stage >= 3 ? s.later : s.first}</div></div>\n` + (m.note ? m.note + '\n' : '') : '';
  o += `<div class="bars duel">${talkBar(s.name, moodWord(m.temper), (m.temper + 100) / 2)}${talkBar('Time for you', m.patience > 4 ? 'Plenty' : m.patience > 2 ? 'Some' : 'Not much', m.patience / (TALK.patience + 1) * 100)}</div>\n<div class="intent">${WANTS_TALK[m.want][m.clue]}</div>\n`;
  if (m.warm) o += `${esc(s.name)} is glad you stopped.\n`;
  const b = (label, x) => link(label, 'Meet', () => speak(x)); o += '<div class="moves">' + b(m.tale < s.tale.length ? 'Ask, and listen' : 'Listen', 'listen') + b('Joke', 'joke') + b('Be kind', 'kind') + b('Be straight', 'straight') + b('Give them space', 'space') + b('Flirt', 'flirt') + (!m.fed && ['sand1', 'pistach1', 'fishpie1', 'coffee1'].some(carrying) ? b('Share your food', 'food') : '') + b('Stare them down', 'tough') + '</div>\n';
  if (s.date && m.flirts >= 2 && m.temper >= TALK.warm && (v.money >= 6 || god())) o += go('Ask them for a drink ($6, 1 hr)', () => { setup.earn(-6); if (!setup.pass(1)) return; setup.add('thirst', 12); addStress(-10); addDesire(8); for (const p of partners()) hearsay(p, 10); m.drinks = 2; });
  return o + bye();
};

/* ---------- being close ---------- */
const CLOSE_WANTS = {
  slow: [w => `${w.N} is in no hurry at all.`, w => `${w.They} close${w.s} ${w.their} eyes, and breathe${w.s} out slowly.`], playful: [w => `There's a grin starting at one side of ${w.their} mouth.`, w => `${w.N} raises an eyebrow at you, like a dare.`],
  sure: [w => `${w.They} wait${w.s} to see what you'll do.`, w => `${w.N} is holding very still, and watching your hands.`], close: [w => `${w.They} ${w.has} got hold of your sleeve, and ${w.is}n't letting go.`, w => `${w.N} looks at you as if ${w.they} ${w.is} trying to learn you by heart.`]
};
/* Fills in a move's text. Verbs follow the name or the pronoun, whichever came last: "Wren laughs", "they laugh". */
const say4 = (t, w) => {
  let named = false;
  return t.replace(/\{(who|he|him|his|s|es|is|was|has)\}|[.?!"\n]/gi, (m, k, at) => {
    if (!k) { named = false; return m; } const l = k.toLowerCase(); if (l === 'who') named = !/\b(to|with|for|of|at|says?|\{s\}) $/i.test(t.slice(0, at)); if (l === 'he') named = false;
    const one = !!w.s || named || /^ \{who\}/i.test(t.slice(at + m.length)), r = { who: w.N, he: w.they, him: w.them, his: w.their, s: one ? 's' : '', es: one ? 'es' : '', is: one ? 'is' : 'are', was: one ? 'was' : 'were', has: one ? 'has' : 'have' }[l];
    return k[0] !== l[0] ? r[0].toUpperCase() + r.slice(1) : r; });
};
const closeWho = c => who({ name: c.name, pro: c.pro }), closeP = c => c.who && all.people[c.who];
const newMood = c => { const k = Object.keys(CLOSE_WANTS).filter(x => x !== c.want); c.want = k[random(0, k.length - 1)]; c.clue = random(0, 1); c.wantFor = random(1, 3); };
/* then says what happens at the end: home, client, play, fling or test. */
function startClose(o) {
  const v = State.variables, p = o.who && all.people[o.who]; v.close = { name: p?.name, pro: p?.pro, heat: 12 + Math.round(desire() * .1), ease: o.ease ?? Math.round(limit(40 + liking(p?.id) * .35, 30, 80)), n: 0, off: [], theirs: 0, evs: [], ...o }; newMood(v.close); place = 'Close';
}
const isFree = c => !lockItem() || v_free(c), v_free = c => holder()?.id === c.who || State.variables.lock?.key === 'me';
const closePhase = c => c.heat >= 72 ? 'late' : c.heat >= 36 ? 'middle' : 'start', PHASES = { start: 'At the start', middle: 'Once it\'s warmer', late: 'Near the end' }, CLOSE_MOODS = { slow: 'Slow', playful: 'Playful', sure: 'Sure of yourself', close: 'Tender' };
function closeMove(x) {
  const v = State.variables, c = v.close, w = closeWho(c), hit = c.want === x.mood, p = closeP(c), lines = x.text.split('\n').filter(Boolean), pick = lines.filter(l => l !== c.line); c.line = pick[random(0, pick.length - 1)] || lines[0] || '';
  c.run = c.last === x.id ? (c.run || 1) + 1 : 1; c.last = x.id; let heat = x.heat * (hit ? 1.35 : .75), ease = x.ease + (hit ? 5 : x.mood === 'sure' && c.want === 'slow' ? -14 : -5);
  if (x.kink && (p ? p.kinks[x.kink] : 1)) { heat += 4; thrill(x.kink, 2, 1, 1); } if (p && npc(p.id).favs?.includes(x.id)) { heat += 5; ease += 3; } if (c.run > 1) { heat -= 4 * (c.run - 1); ease -= 2; }
  c.heat = limit(c.heat + heat); c.ease = limit(c.ease + ease); c.n++; addDesire(1.2); setup.add('energy', -.6); learn('charm', .15);
  setup.say(say4(c.line, w) + (hit && c.n % 2 ? ' That\'s exactly what was wanted.' : '')); if (hit && p && c.run === 1 && random(1, 100) <= 14 && !(npc(p.id).favs || []).includes(x.id)) { setNpc(p.id, { favs: [...(npc(p.id).favs || []), x.id].slice(-6) }); setup.say(`(You'll remember that ${p.name.split(' ')[0]} likes that.)`); }
  closeTick(c);
}
function closeTick(c) { if (--c.wantFor <= 0) newMood(c); if (c.ease < 22) { c.ev = 'wait'; return; } if (c.n > 2 && c.evs.length < 3 && random(1, 100) <= 17) { const k = Object.keys(HITCHES).filter(k => k !== 'wait' && !c.evs.includes(k) && (!HITCHES[k].ok || HITCHES[k].ok(c))); if (k.length) { c.ev = k[random(0, k.length - 1)]; c.evs.push(c.ev); } } }
const nudge = (heat, ease, text) => { const c = State.variables.close; c.heat = limit(c.heat + heat); c.ease = limit(c.ease + ease); delete c.ev; setup.say(text); };
/* Small real things that happen. */
const HITCHES = {
  wait: { text: w => `"Wait," says ${w.N}. "Can we slow down?"`, does: (c, w) => [['"Of course." Stop, and just stay close', () => nudge(-12, 34, `You stop. You stay where you are, and breathe. After a while, ${w.they} find${w.s} your hand. "Okay," ${w.they} say${w.s}. "Thank you. Hi."`)], ['Leave it there for tonight', () => stopClose('You leave it there, and it\'s all right.')]] },
  elbow: { text: w => `Somebody's elbow meets somebody's nose. It's your elbow, and it's ${w.their} nose.`, does: (c, w) => [['Laugh', () => nudge(2, 9, `${w.They} laugh${w.s} first. Then neither of you can stop.`)], ['Kiss it better', () => nudge(6, 6, `"Bit to the left," says ${w.N}. "No, my left."`)]] },
  sure: { text: w => `${w.N} stops for a second. "Is this all right?" ${w.they} ask${w.s}. "Actually all right?"`, does: (c, w) => [['"Yes," and mean it', () => { addStress(-3); nudge(8, 10, 'You say it out loud. It turns out that\'s nice to say, and nice to hear.'); }], ['"Go a bit slower"', () => nudge(-5, 16, `"Slower," ${w.they} say${w.s}, as if you'd given ${w.them} a present.`)], ['"Not tonight, actually"', () => stopClose(`"Then not tonight," says ${w.N}, and pull${w.s} the blanket up over both of you.`)]] },
  phone: { ok: c => c.then !== 'client', text: () => 'A phone starts buzzing its way across the floor.', does: (c, w) => [['Let it', () => nudge(4, 2, 'It gets as far as the skirting board, and gives up.')], ['Kick it under the bed', () => nudge(6, 1, `"That was mine," says ${w.N}. ${w.They} do${w.es}n't seem upset.`)]] },
  wall: { text: () => 'Someone bangs on the wall. Three times, with feeling.', does: (c, w) => [['Shush each other, badly', () => nudge(5, 7, 'It makes it much, much worse.')], ['Bang back', () => nudge(8, 2, 'There\'s a silence. Then, faintly, applause.')]] },
  lock: { ok: () => !!lockItem(), text: w => `${w.Their} hand finds the lock, and stops.`, does: (c, w) => { const key = holder(); return key && key.id === c.who ? [['Look at the chain round their neck', () => nudge(12, 6, `${w.They} take${w.s} the key out, look${w.s} at it, and look${w.s} at you. "Ask me nicely," says ${w.N}. You ask very nicely.`)], ['"Leave it on"', () => { thrill('tease', 6, 6, 4); nudge(12, 4, `"Leave it on," ${w.they} say${w.s} after you, slowly, and smile${w.s}.`); }]] : [['"There\'s plenty else"', () => { thrill('tease', 4, 5, 3); nudge(8, 6, 'There is, too. You spend a while proving it.'); }], ['Tell them about it', () => nudge(3, 9, `You explain. ${w.N} listens all the way to the end. "That," ${w.they} say${w.s}, "is the best thing I've heard all week."`)]]; } },
  tear: { ok: () => ['upper', 'lower', 'outer'].some(s => worn(s) && tearOf(worn(s).id) >= 45), text: w => `${w.N} finds the place where your clothes are torn, and looks up at you.`, does: (c, w) => [['"You should see the other one"', () => nudge(7, 3, `${w.They} laugh${w.s}, but ${w.they} kiss${w.es} your knuckles anyway, all of them.`)], ['Tell them what happened', () => { addStress(-6); nudge(1, 11, 'You tell it. You didn\'t know you\'d been carrying it around.'); }]] }
};
/* The end. q is how good it was, 0 to 100. */
const closeScore = c => c.n ? Math.round(limit(c.heat * .55 + c.ease * .45)) : 55;
const ENDINGS = {
  home: (c, q) => goHome(all.people[c.who], q), client: (c, q) => clientDone(c.data, q), play: (c, q) => playDone(all.people[c.who], c.data, q), test: () => { place = 'TestDone'; },
  fling: (c, q) => { const s = strangerOf(c.data.id), free = isFree(c); if (!setup.pass(2)) return; addStress(-8 - q * .1); if (free) State.variables.freed = 1; addDesire(free ? -50 - q * .3 : 8); delete State.variables.freed; setup.say(`Later, ${s.name} walks you back as far as your street, and doesn't make any promises, and doesn't need to.`); State.variables.withWho = ''; State.variables.pendMoment = 'together'; }
};
function finishClose() { const v = State.variables, c = v.close, q = closeScore(c); delete v.close; place = c.back; if (q >= 75 && c.n) setup.say('It was one of the good ones.'); ENDINGS[c.then](c, q); }
function stopClose(text) {
  const v = State.variables, c = v.close, p = closeP(c); delete v.close; place = c.back; setup.say(text); addStress(-3);
  if (c.then === 'home') { if (!setup.pass(8, true)) return; setup.add('energy', 85); like(p.id, 3); setNpc(p.id, { seen: v.minutes }); setup.say(`You both sleep like stones. In the morning there's a second cup already poured.`); v.talkBack = v.home && !v.home.locked ? 'Room' : 'Street'; if (v.talkBack === 'Room') v.area = 'flats1'; }
  if (c.then === 'client') { const part = Math.round(c.data.pay * .4); setup.pass(.5); setup.earn(part); delete v.client; setup.say(`They pay for the time, ${cashText(part)}, and hold the door for you. Those are the rules, and they knew them.`); }
  if (c.then === 'play') { like(p.id, 3); setup.pass(.5); }
}
/* What comes off next, theirs and yours. It stays a list of coats and shirts. */
const THEIR_LAYERS = [w => `You help ${w.them} out of ${w.their} coat. It gets hung up, which is the last thing tonight that does.`, w => `${w.Their} shirt has a great many buttons, and you both lose count.`, w => `${w.They} step${w.s} out of the rest of it, and make${w.s} no fuss about it at all.`];
PASSAGES.Close = () => {
  const v = State.variables, c = v.close; if (!c) return link('Go on', 'Close', () => { place = 'Street'; });
  const w = closeWho(c), p = closeP(c), go = (label, f, cls) => link(label, 'Close', f, cls) + '\n', phase = closePhase(c), free = isFree(c), favs = p ? npc(p.id).favs || [] : [];
  let o = `<div class="bars duel">${talkBar(c.name === 'Your client' ? 'Them' : c.name.split(' ')[0], c.heat < 36 ? 'Warming up' : c.heat < 72 ? 'Flushed' : 'Barely holding on', c.heat)}${talkBar('At ease', c.ease < 35 ? 'Nervous' : c.ease < 65 ? 'Comfortable' : 'Completely', c.ease)}</div>\n`;
  const stop = () => go('Stop here', () => stopClose(`"Let's stop there," you say, and that's all you have to say.`));
  if (c.ev && HITCHES[c.ev]) return o + `<div class="intent">${HITCHES[c.ev].text(w)}</div>\n` + HITCHES[c.ev].does(c, w).map(([l, f]) => go(l, f)).join('') + (c.ev === 'wait' ? '' : stop());
  o += `<div class="intent">${CLOSE_WANTS[c.want][c.clue](w)}</div>\n`;
  if (c.heat >= 72) o += go(c.ease < 40 ? 'Turn the lamp off, and hold on to each other' : 'Turn the lamp off', finishClose, 'main');
  const list = byName('moves').filter(x => x.on && (x.phase === phase || (phase === 'late' && x.phase === 'middle' && favs.includes(x.id))) && (!x.kink || (kinkLevel(x.kink) && (!p || npc(p.id).kinkSaid?.[x.kink] !== false))) && (!x.free || free));
  o += '<div class="moves">' + list.map(x => link(x.name + (favs.includes(x.id) ? ' *' : ''), 'Close', () => closeMove(x))).join('');
  o += link('Ask what they\'d like', 'Close', () => { c.asked = c.n; c.ease = limit(c.ease + 6); c.n++; setup.say(`You ask. ${w.N} ${{ slow: `say${w.s}, "Slowly."`, playful: `say${w.s}, "Surprise me."`, sure: `say${w.s}, "You decide."`, close: `say${w.s}, "Just come here."` }[c.want]}`); });
  const off = phase !== 'start' || c.n > 1 ? offLeft(c.off).filter(k => phase === 'late' || !/^under/.test(k))[0] : ''; if (off) o += link(`Take off your ${worn(off).name.toLowerCase()}`, 'Close', () => { c.off.push(off); c.heat = limit(c.heat + 6); c.ease = limit(c.ease + 2); c.n++; setup.say(`Your ${worn(off).name.toLowerCase()} end${/s$/i.test(worn(off).name) ? '' : 's'} up on the back of the chair, more or less.`); closeTick(c); });
  if (c.theirs < THEIR_LAYERS.length && (c.theirs === 0 || phase !== 'start')) o += link(['Help them out of their coat', 'Undo their buttons', 'And the rest of it'][c.theirs], 'Close', () => { setup.say(THEIR_LAYERS[c.theirs](w)); c.theirs++; c.heat = limit(c.heat + 6); c.ease = limit(c.ease + (c.want === 'slow' ? 3 : 0)); c.n++; closeTick(c); });
  o += '</div>\n' + (favs.length ? `<p class="soft">* You've learned that ${w.they} like${w.s} this.</p>` : '');
  return o + (c.heat < 72 ? go('Let the rest fade out', finishClose) : '') + stop();
};
