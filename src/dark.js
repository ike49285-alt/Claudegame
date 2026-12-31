/* =====================================================================
   THE RULES FOR THE ROUGH SIDE (stories are in rough.js), and STRUGGLING, a kink two people agree to.
   v.rough = false switches the rough side off.   loan.lateAt = when a debt to Crane first went late   loan.hit = how far he's gone
   Things that happen to the character against their will are never sexual. Struggling is the opposite: it's agreed in advance, on screen, with a word that always stops it.
   v.str = { who, flip, ok: { chase, hold, talk }, fight, fun, n, cue, clue, ask, last, run }
   ===================================================================== */
const roughOn = () => State.variables.rough !== false;
const takeCash = share => { const v = State.variables, n = Math.round(v.money * share); if (n > 0) setup.earn(-n); return n; };
/* What a memory does to the player when it's made. */
const MARK_FX = {
  'hurt in the cold store': v => { v.hurt = limit(hurt() + 38); }, 'felt Crane\'s hammer': v => { v.hurt = limit(hurt() + 22); if (v.loan) { v.loan.lateAt = v.minutes - 1440; } },
  'gave Pike your money': v => { const n = takeCash(1); if (n) setup.say(`${cashText(n)}, all of it.`); },
  'Joss cleaned you out': v => {
    const m = v.marks || {}, share = m['told Joss everything'] ? .85 : m['held something back from Joss'] ? .35 : .55; let n = takeCash(share); if (v.home && v.home.cash > 0) { const c = Math.round(v.home.cash * share); v.home.cash = Math.max(0, v.home.cash - c); n += c; }
    v.jossTook = n; setup.say(n ? `${cashText(n)} gone.` : 'There wasn\'t anything to take. He looked anyway.'); if (m['signed for Joss'] && !crimeBossGone()) { if (v.loan) { v.loan.owed += 120; v.loan.cap += 180; } else v.loan = { owed: 120, cap: 300, dueAt: v.minutes + 4 * 1440 }; setup.say('And you owe Crane $120 you never borrowed.'); }
  },
  'took it back from Joss': v => { if (v.jossTook) setup.earn(v.jossTook); v.jossTook = 0; }, 'forgave Joss': v => { if (v.jossTook) setup.earn(v.jossTook); v.jossTook = 0; },
  'split it with Joss': v => { const n = Math.round((v.jossTook || 0) / 2); if (n) setup.earn(n); v.jossTook = (v.jossTook || 0) - n; }, 'Joss paid you back': v => { if (v.jossTook) setup.earn(v.jossTook); v.jossTook = 0; },
  'told Crane he\'d get his money': v => { if (v.loan) v.loan.lateAt = v.minutes; },
  'gave Joss to Crane': v => { delete v.loan; }, 'did the job for Crane': v => { delete v.loan; }, 'owes for the birds': v => { if (v.loan) { v.loan.owed += 60; v.loan.cap += 60; v.loan.lateAt = v.minutes; } },
  'gave Crane a name': v => { if (v.loan) { v.loan.dueAt = v.minutes + LIFE.week; delete v.loan.lateAt; } }, 'made Crane laugh': v => { if (v.loan) { v.loan.dueAt = v.minutes + LIFE.week; delete v.loan.lateAt; } }
};
const lateDays = () => { const l = State.variables.loan; return l?.lateAt ? (State.variables.minutes - l.lateAt) / 1440 : 0; };
/* Crane, when he isn't paid: things, then people, then work. Each step happens once for each debt, and any payment buys two days. */
function craneTick() {
  const v = State.variables, l = v.loan; if (!l || god() || crimeBossGone()) return; if (!l.lateAt && v.minutes > l.dueAt) l.lateAt = Math.min(l.dueAt, v.minutes); if (!roughOn() || !l.lateAt) return;
  const d = lateDays(), hit = l.hit || 0;
  if (d >= 5 && hit < 1) {
    l.hit = 1; addStress(12); const best = bagList().filter(id => all.items[id].value >= 8 && !all.items[id].locks).sort((a, b) => all.items[b].value - all.items[a].value)[0], box = v.home && !v.home.locked ? Math.round(v.home.cash / 2) : 0;
    if (box) v.home.cash -= box; if (best) giveItem(best, -1); const got = box + (best ? Math.round(all.items[best].value / 2) : 0); l.owed = Math.max(1, l.owed - got);
    setup.say(box || best ? `Somebody's been through your things. ${[best && `Your ${all.items[best].name.toLowerCase()} is gone`, box && `${cashText(box)} is gone from the cash box`].filter(Boolean).join(', and ')}, and there's a pistachio shell where it was. Crane takes it off what you owe.` : 'Somebody\'s been through your things. There was nothing worth taking, so they broke something small.');
  } else if (d >= 9 && hit < 2) {
    l.hit = 2; addStress(14); const p = byName('people').filter(p => p.id !== 'crane1' && met(p.id) && liking(p.id) >= 15).sort((a, b) => liking(b.id) - liking(a.id))[0];
    if (p) { like(p.id, -8); setup.say(`Two men with an umbrella stopped ${p.name} in the street today, and asked after your health. ${p.name} isn't hurt. ${p.name} isn't happy.`); } else setup.say('Two men with an umbrella are asking people where you sleep. People are telling them.');
  } else if (d >= 14 && hit < 3) { l.hit = 3; addStress(14); setup.say('The foreman at the labor hall has had a visit. "Not until you\'ve squared it with him," he says, looking at his clipboard. "I\'ve got rent of my own."'); }
}
{
  const pass = setup.pass, problem = setup.laborProblem; setup.pass = (h, asleep) => { const ok = pass(h, asleep); craneTick(); return ok; };
  setup.laborProblem = (...a) => { const l = State.variables.loan; return l && l.hit >= 3 && roughOn() && !god() && !crimeBossGone() ? 'The foreman looks through you. "Not until you\'ve squared it with Crane."' : problem(...a); };
}
/* The way out that doesn't need money: work nobody else will do. */
const badJob = go => { const v = State.variables, l = v.loan; return !l || !l.lateAt || !roughOn() ? '' : v.badJob === setup.day() && !god() ? '' : go('Do the job nobody else will ($80 off, 4 hr, stealth helps)', () => {
  v.badJob = setup.day(); setup.add('energy', -22); addStress(12); const bad = random(1, 100) <= helped({ risk: 52, trait: 'stealth' }); learn('stealth', bad ? 1 : 2.4); if (!setup.pass(4)) return;
  if (bad) { v.hurt = limit(hurt() + 24); addHeat(20); payLoan(30); setup.say('It goes wrong in the first ten minutes, and then it goes on going wrong for four hours. "Well, you turned up," says Crane, and takes thirty off.'); }
  else { addHeat(9); payLoan(80); setup.say('You carry something heavy from one place you shouldn\'t be to another. Nobody tells you what it is. You find you\'re grateful.'); } }); };

/* ---------- struggling, as a game ---------- */
KINK_NOTES.struggle = 'Putting up a fight, and losing it, with somebody you\'re seeing. You both agree to the rules first. During the game "no" and "stop" are just part of it, and one word, or two squeezes of the hand, really does stop it.';
PLAY.struggle = { ask: () => '', go: () => '', on: '', after: w => `"You nearly had me," says ${w.N}, which isn't true. There's a blanket, and a glass of water, and somebody checking your wrists under the lamp. "All right?" ${w.they} ask${w.s}. "All right all right?" You're so all right that you can't move.` };
const STR_OK = { chase: ['Being chased round the room', 'Off the table: chasing'], hold: ['Being held down by the wrists', 'Off the table: being held down'], talk: ['Being teased about it, out loud', 'Off the table: teasing'] };
/* What the other one does, and which answer makes the best game of it. need: only if that's been agreed. */
const STR_CUES = {
  door: { good: 'slip', text: w => `${w.N} leans on the door, and folds ${w.their} arms, and smiles.` }, round: { need: 'chase', good: 'slip', text: w => `${w.They} come${w.s} round the table after you. You go round it the other way. You both know how this ends.` },
  wrist: { need: 'hold', good: 'push', text: w => `${w.They} ${w.has} got one of your wrists, and then the other one. It isn't tight. It doesn't need to be.` }, near: { good: 'push', text: w => `${w.N} takes one step closer, and then another one, until your back's against the wall.` },
  told: { need: 'talk', good: 'argue', text: w => `"I thought you were supposed to be strong," says ${w.N}, very kindly.` }, laugh: { good: 'argue', text: w => `"That was it?" ${w.they} say${w.s}. "That was the whole escape?"` }, wait: { good: 'work', text: w => `${w.N} just waits, not even out of breath. "Take your time," ${w.they} say${w.s}.` }
};
const STR_MOVES = {
  push: ['Push back', ['You shove. It\'s like shoving a wardrobe that\'s enjoying itself.', 'You get one arm free, and you look so pleased about it that you lose the other one.', 'You heave with everything you\'ve got. You go about four inches.']],
  slip: ['Make a break for it', ['You duck under, and you\'re nearly at the door. Nearly.', 'You get as far as the rug. It\'s always the rug.', 'You feint left. It works! You\'re so surprised that you stop.']],
  argue: ['"I would never"', ['"I\'d never let you," you say. "No," you\'re told. "I can see that."', 'You list your objections, in order. They\'re all noted.', '"This is outrageous," you say, into somebody\'s shoulder.']],
  work: ['Make them work for it', ['You go completely limp, and weigh nine hundred pounds.', 'You hook your foot round the leg of the bed. It takes a while to find your foot.', 'You say nothing at all, and look at the ceiling, and don\'t help one bit.']]
};
const strCue = s => { const k = Object.keys(STR_CUES).filter(k => k !== s.cue && (!STR_CUES[k].need || s.ok[STR_CUES[k].need])); s.cue = k[random(0, k.length - 1)]; };
function strStop(text, how) {
  const v = State.variables, s = v.str, p = all.people[s.who]; delete v.str; place = 'with:' + p.id; setNpc(p.id, { play: setup.day() }); setup.say(text);
  if (how === 'word') { like(p.id, 4); addStress(-6); setup.pass(.5); } else if (how === 'no') like(p.id, 1); else playDone(p, { kink: 'struggle', gentle: s.gentle }, how);
}
PASSAGES.Struggle = () => {
  const v = State.variables, s = v.str, p = s && all.people[s.who]; if (!p) return link('Go on', 'Struggle', () => { delete v.str; place = 'Street'; });
  const w = who(p), go = (label, f, cls) => link(label, 'Struggle', f, cls) + '\n';
  const word = () => go('Say "lamplighter"', () => strStop(`"Lamplighter," you say, in your ordinary voice, and everything stops, all at once, as if somebody had turned on a light. ${w.N} lets go and sits back. "Got you," ${w.they} say${w.s}. "I'm here. What do you need?" It turns out to be toast.`, 'word'));
  if (!s.n && !s.started) return `"So let's say it properly first," says ${w.N}, and sits down on the edge of the bed. "You're going to put up a fight. You're going to lose. You can say no, and stop, and don't, as much as you like, and I'll take no notice, because that's the game. But 'lamplighter' stops it dead. And if you can't talk, squeeze my hand twice. Tell me what's in."\n<div class="moves">`
    + Object.keys(STR_OK).map(k => link(STR_OK[k][s.ok[k] ? 0 : 1], 'Struggle', () => { s.ok = { ...s.ok, [k]: !s.ok[k] }; }, s.ok[k] ? 'main' : '')).join('') + '</div>\n' + `<p class="soft">Tap one to take it off the table. You can both change your minds about any of it, at any point.</p>`
    + go('"I\'d like to see you try"', () => { s.started = 1; strCue(s); setup.say(`${w.N} takes off ${w.their} watch, and puts it on the shelf, very carefully. "Then you'd better run," ${w.they} say${w.s}.`); }, 'main') + go('Agree, but ask for it gently', () => { s.started = 1; s.gentle = 1; strCue(s); setup.say(`"Gently," says ${w.N}, and nods. "I can do that. I'll check on you more than you need."`); })
    + go('Not tonight', () => strStop(`"Not tonight," you say. "Then not tonight," says ${w.N}, and budges up to make room for you. "Cards?"`, 'no'));
  let o = `<div class="bars duel">${talkBar('Your fight', s.fight > 65 ? 'Plenty' : s.fight > 30 ? 'Some' : 'Nearly gone', s.fight)}${talkBar('Mood', s.fun > 65 ? 'Grinning' : s.fun > 30 ? 'Enjoying this' : 'Warming up', s.fun)}</div>\n<p class="soft">It's a game, and you both agreed to it. "Lamplighter" stops it.</p>`;
  if (s.ask) return o + `<div class="intent">A thumb presses the inside of your wrist, once. It's the question: still good?</div>\n` + go('Squeeze once. Still good', () => { delete s.ask; s.fun = limit(s.fun + 10); setup.say(`"Good," says ${w.N}, quite differently, and then the other voice comes back. "Now. Where were we?"`); }) + go('Squeeze twice. Slower', () => { delete s.ask; s.gentle = 1; s.fun = limit(s.fun + 5); setup.say(`${w.They} let${w.s} you up straight away, and wait${w.s}, with one hand where you can hold it. When you go on, it's slower.`); }) + word();
  o += `<div class="intent">${STR_CUES[s.cue].text(w)}</div>\n<div class="moves">` + Object.keys(STR_MOVES).map(m => link(STR_MOVES[m][0], 'Struggle', () => {
    const good = STR_CUES[s.cue].good === m, L = STR_MOVES[m][1]; s.run = s.last === m ? (s.run || 1) + 1 : 1; s.last = m; s.n++; s.fight = limit(s.fight - random(9, 15) * (s.gentle ? .8 : 1)); s.fun = limit(s.fun + (good ? 17 : 6) - (s.run > 2 ? 6 : 0)); addDesire(2); setup.add('energy', s.gentle ? -.7 : -1.4); if (m === 'push') train(.1);
    setup.say(L[random(0, L.length - 1)] + (good ? ' You\'re both trying not to laugh.' : '')); if (s.n % 3 === 0) s.ask = 1; if (s.fight <= 0) return strStop('You lose. You lose completely, and with a great deal of complaining, and the rest of the evening belongs to the two of you.', Math.max(40, s.fun)); strCue(s); })).join('') + '</div>\n';
  return o + go('Let yourself lose', () => strStop('"All right," you say. "All right. You win." It\'s astonishing how nice that is to say. The rest of the evening belongs to the two of you.', Math.max(35, s.fun))) + word();
};
const startStruggle = id => { const v = State.variables; v.str = { who: id, ok: { chase: true, hold: true, talk: true }, fight: 85, fun: 10, n: 0 }; place = 'Struggle'; };
