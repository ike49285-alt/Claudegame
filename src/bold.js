/* =====================================================================
   BEING SEEN: going out undressed, being spotted, and dares. Off until the player switches it on under "You".
   v.boldOK = the switch   v.sight = { k } somebody who has just noticed   v.dare = { id, step, nerve, eyes, sit, was, with, n }   v.dares = { id: times done }   v.bareFame = 0-100, how much people talk
   Boldness is a skill: it only goes up. How undressed somebody can go depends on it, and so does how much it costs them.
   Everybody in this city is an adult. Nobody touches the player, nobody follows them, and a fight never starts because of it. The player can cover up at any moment, for nothing.
   The people who see can be pleased, bored or put out, but it's never aimed at somebody who has asked for it to stop.
   ===================================================================== */
const BOLD = { need: { 1: 0, 2: 12, 3: 30 }, day: 14, seen: 42, dayEyes: 1.5, fine: 25 };
const DARK = () => isTime('late');
/* 0 dressed, 1 underwear or no shirt, 2 half bare, 3 naked. A long coat covers everything. */
function exposure() {
  const flat = me().shape === 'straight', outer = worn('outer'), closed = outer && drawnAs(outer.id).k === 'coat', low = bottomOn() || closed, high = topOn() || !!outer;
  const bottom = low ? 0 : worn('underlower') ? 1 : 2, top = high ? 0 : worn('underupper') || flat ? 1 : 2; return bottom === 2 && top && !worn('underupper') ? 3 : Math.max(bottom, top);
}
const onlyCoat = () => !exposure() && !!worn('outer') && !bottomOn() && !worn('underlower'), bareUnder = () => !exposure() && !worn('underlower');
const outdoors = () => onStreet(place) || place === 'Sight' || place === 'Dare';
const needBold = l => BOLD.need[l] + (DARK() ? 0 : BOLD.day);
/* Called every time the player reaches a street. */
function doorCheck() {
  const v = State.variables, l = exposure(); if (!l) return; if (!v.boldOK) return getDressed();
  if (god() || skill('bold') >= needBold(l)) { if (!v.bareSince) { v.bareSince = v.minutes; setup.say({ 1: 'You step outside like that. The air notices before anybody else does.', 2: 'You step outside. There\'s a great deal of weather, all of a sudden.', 3: 'You step outside with nothing on at all. The door clicks shut behind you.' }[l]); } return; }
  if (v.boldTry !== setup.day()) { v.boldTry = setup.day(); v.boldTries = 0; } if (v.boldTries < 3) { v.boldTries++; learn('bold', 2.2); addDesire(3); }
  getDressed(1); setup.say(['You get as far as the door, with your hand on the handle. Not yet.', 'You open it an inch, and shut it again, with your heart going like a train.', 'One foot over the step. Then you laugh, and go back in.'][random(0, 2)] + ' You put something on first.' + (DARK() ? '' : ' It might be easier after dark.'));
}
/* Shops, clinics and other people's rooms: something goes on first. */
const DOORS_CLOSED = ['Market', 'Laundromat', 'Soup Kitchen', 'Labor Hall', 'Hostel', 'Landlord', 'Lender', 'Parlor', 'Clinic'];
const coverIndoors = () => { if (exposure() && (DOORS_CLOSED.includes(place) || customPlace(place) || personAt(place))) { getDressed(1); setup.say('You cover up at the door.'); } };
{
  const pass = setup.pass, can = canTakeOff;
  setup.pass = (h, asleep) => {
    const v = State.variables, ok = pass(h, asleep), t = Math.min(h, 3); if (!v.boldOK || !outdoors()) return ok; const l = exposure();
    if (l) { learn('bold', t * l * .35); thrill('watched', t * l * 1.4, t * l, t * .4) || addStress(t * l * 1.6 * (1 - skill('bold') / 110)); addHeat(t * l * (DARK() ? .8 : 1.6)); setup.add('energy', -t * l * .6); }
    else if (onlyCoat() || bareUnder()) { learn('bold', t * .12); thrill('watched', t * .8, t * .9, t * .2); }
    return ok;
  };
  canTakeOff = slot => can(slot) || !!(State.variables.boldOK && onStreet(place) && slot !== 'genitals');
}
const talkMore = n => { const v = State.variables; v.bareFame = limit((v.bareFame || 0) + n); };
/* People who are dating the player hear about it. */
function wordGetsBack() {
  const v = State.variables; if (v.bareTold === setup.day()) return; const p = partners().find(() => random(1, 100) <= 20 + (v.bareFame || 0) * .4); if (!p) return; v.bareTold = setup.day(); const w = who(p);
  if (p.kinks.watched) { like(p.id, 3); addDesire(5); setup.say(`There's a message from ${w.N}: "Was that you? Tell me it was you."`); } else if (p.jealous) { like(p.id, -4); setup.say(`${w.N} has heard. "Everybody's seen you but me this week," ${w.they} say${w.s}.`); } else { like(p.id, 1); setup.say(`${w.N} has heard. ${w.They} think${w.s} it's the funniest thing that's happened all month.`); }
}

/* ---------- being spotted ---------- */
/* at: a district, or 'any'. row: only on Lantern Row. good: which answer goes down best. */
const SIGHTS = {
  window: { text: 'A light goes on, two floors up. Somebody comes to the window with a cup of tea, and stays there.', good: 'own', own: 'You stop under the lamp and give them a slow turn. The cup goes down. Then you hear clapping, one person\'s worth.', wave: 'You wave. After a second, they wave the cup.', hide: 'You step out of the light. The curtain waits a while, and then gives up.' },
  taxi: { text: 'A taxi comes round the corner, slows right down, and winds its window open.', good: 'wave', own: '"You\'ll catch your death!" shouts the driver, delighted, and drives off with the window still open.', wave: '"Need a lift, or a towel?" You wave him on. He sounds the horn all the way to the bridge.', hide: 'You\'re a doorway. You\'re part of the doorway. The taxi drives on, disappointed.' },
  smoker: { text: 'An old man in a vest is smoking on a fire escape. He looks down at you. He looks at the end of his cigarette.', good: 'own', own: '"Cold, is it?" he says. "Not yet," you say. He laughs until he has to hold the rail.', wave: 'He salutes you with two fingers. You get the feeling he\'s seen a few of these.', hide: 'By the time he\'s leaned over for a better look, there\'s nothing there. He\'ll be telling people about it for years.' },
  dog: { text: 'A woman\'s walking a very small dog. The dog sees you first, and it\'s the best night of its life.', good: 'wave', own: 'You stand your ground, hands on hips. "He doesn\'t like most people," she says, and she keeps her eyes very politely on your eyes.', wave: 'You crouch down and say hello to the dog. It\'s a perfectly ordinary conversation, apart from one thing.', hide: 'You get behind a post box. The dog tells everybody exactly where you are.' },
  couple: { text: 'Two men, arm in arm, on their way home. "Is that," says one. "Don\'t stare," says the other, staring.', good: 'own', own: '"Evening," you say, as you go past. "Evening," they say. You hear them hold it in all the way to the corner.', wave: '"Good for you, love!" calls the taller one, and gets hit with a hat.', hide: 'You find a wall to be behind. "I told you not to stare," says the wall.' },
  bike: { text: 'A courier goes by, looks back over his shoulder, and rides very slowly into a row of bins.', good: 'wave', own: 'You take a bow. A lid rolls all the way across the street, and falls over.', wave: '"You all right?" you call. "Never better," says a voice from inside the bins.', hide: 'You leave him to it. He\'ll never be able to explain it.' },
  cross: { text: '"Oh, for heaven\'s sake," says a woman with her shopping, and she isn\'t joking. "Not in front of my door."', good: 'hide', own: '"It\'s a free city," you say. "It\'s a free pavement," she says. "That\'s my step." It doesn\'t feel as good as the others did.', wave: 'You apologize, and she sniffs. "You\'ll want a scarf, at least," she says, as you go.', hide: 'Fair enough. You take it somewhere else. She nods, once, and gets her keys out.' },
  camera: { text: 'A camera on a bracket turns, whirring, and finds you. Its little red light looks surprised.', good: 'hide', own: 'You give it your best side. Somewhere, a guard spits out his coffee.', wave: 'You wave. It wobbles up and down. You\'re almost sure that was a nod.', hide: 'You count its sweep, and cross on the turn. That\'s a useful thing to have learned.' },
  shift: { at: ['docks1', 'mill1', 'rail1'], text: 'Six people on their break are sitting along a wall with their sandwiches. All six stop chewing.', good: 'own', own: 'You walk the length of the wall like it\'s a stage. When you get to the end, six bits of cardboard go up: 8, 9, 7, 9, 9, and one that just says HAT?', wave: '"Lovely night for it," says the one with the flask, and offers you some.', hide: 'You go round the back of a container. Somebody starts up a slow, hopeful clap.' },
  sashes: { at: ['lantern1'], row: 1, text: 'Eight women in sashes come out of a bar all at once, and see you, and scream. It\'s the good kind.', good: 'own', own: 'They make a tunnel out of their arms, and you go through it like you\'ve just won something. When you come out, you\'re wearing a sash and holding eleven dollars.', money: 11, wave: 'You blow them a kiss. Eight come back. One of them hits a policeman\'s horse.', hide: '"Come back!" they shout at the alley. "We\'re NICE!"' },
  tide: { at: ['tide1'], text: 'There\'s a man fishing off the wall in the dark, in a very good hat. He looks you up and down, and shuffles along to make room.', good: 'wave', own: 'You stand at the rail with your arms out, and let the sea wind have a good look. "Bracing," he says.', wave: 'You sit down next to him. He hands you the spare rod. Neither of you mentions it.', hide: 'You go down the steps to the dark end. "Mind the crabs," he calls.' },
  hill: { at: ['hill1', 'glass1'], text: 'A very expensive car stops. The back window comes down four inches. "Is it," says a voice, "for charity?"', good: 'own', own: '"Yes," you say. A folded twenty comes out through the gap.', money: 20, wave: 'You shake your head. "Pity," says the voice. The window goes up.', hide: 'You\'re behind a hedge clipped into a swan. It\'s a very good hedge.' },
  patrol: { police: 1, text: 'Headlights, slow ones, and a blue lamp that isn\'t lit yet. It\'s a patrol car, and it hasn\'t seen you. It\'s about to.' }
};
function spotted(dest) {
  const v = State.variables, l = exposure(); if (!v.boldOK || !l || god() && random(0, 1) || !onStreet(dest) || random(1, 100) > BOLD.seen * (DARK() ? 1 : BOLD.dayEyes)) return false;
  const id = areaNow(), police = l > 1 && random(1, 100) <= 12 + heatIn(id) * .5 && !(id === 'lantern1' && DARK()), k = police ? ['patrol'] : Object.keys(SIGHTS).filter(k => k !== 'patrol' && k !== v.lastSight && (!SIGHTS[k].at || SIGHTS[k].at.includes(id)) && (!SIGHTS[k].row || DARK())), local = k.filter(x => SIGHTS[x].at);
  v.sight = { k: local.length && random(0, 2) === 0 ? local[random(0, local.length - 1)] : k[random(0, k.length - 1)] }; v.lastSight = v.sight.k; place = 'Sight'; return true;
}
const bareCaught = () => { addHeat(8); caught('bare', 1); };
PASSAGES.Sight = () => {
  const v = State.variables, S = SIGHTS[v.sight?.k], l = Math.max(1, exposure()), go = (label, f) => link(label, 'Sight', () => { delete v.sight; place = 'Street'; f(); }) + '\n'; if (!S) return go('Go on', () => {});
  const calm = () => limit(1 - skill('bold') / 100, .1, 1), feel = (good, exp) => { learn('bold', exp * (.4 + l * .22)); const liked = thrill('watched', good ? 5 + l : 1, 3 + l, 2); if (!liked) addStress(good ? 2 * l * calm() - 2 : 3 * l * calm() + 1); };
  if (S.police) return S.text + '\n' + go('Get out of the light (stealth helps)', () => { if (random(1, 100) <= 45 + skill('stealth') * .5) { learn('stealth', 1.5); learn('bold', 2); addStress(4 * calm()); setup.say('You stand behind a drainpipe that\'s narrower than you are. The car rolls by. Your heart takes a bit longer.'); } else bareCaught(); })
    + go('Run for it (physique helps)', () => { setup.add('energy', -8); if (random(1, 100) <= 38 + phys() * .5) { train(.4); learn('bold', 2); addHeat(5); setup.say('Bare feet are very quiet. You\'re two streets away before the siren even clears its throat.'); } else bareCaught(); })
    + go('"Evening, officer" (boldness helps)', () => { if (random(1, 100) <= 15 + skill('bold') * .55 + skill('charm') * .2) { learn('bold', 3); learn('charm', 1); talkMore(3); setup.say('The window comes down. There\'s a very long silence. "We\'re going to drive round the block," says the officer. "Once."'); } else bareCaught(); })
    + go('Cover up, quickly', () => { getDressed(1); addStress(2 * calm()); setup.say('You\'re doing up the last button when the lights go over you. The car doesn\'t even slow down.'); });
  const act = (label, k, exp) => go(label, () => { const good = S.good === k; feel(good, good ? exp * 1.4 : exp); talkMore(k === 'own' ? 1.5 * l : k === 'wave' ? l : .3); if (k === 'own' && !good) addHeat(2 * l); if (k === 'own' && S.money) setup.earn(S.money); if (k === 'hide') learn('stealth', .8); setup.say(S[k]); if (k !== 'hide') wordGetsBack(); });
  return `${S.text}\n` + act('Own it', 'own', 2.4) + act('Say hello', 'wave', 1.8) + act('Step out of sight', 'hide', .8) + go('Cover up', () => { getDressed(1); learn('bold', .4); setup.say('That\'s enough for tonight. You get your clothes on, and you\'re just somebody on a street again.'); });
};

/* ---------- dares ---------- */
/* wear: what's left on. need: boldness. len: how far it is. calm: a quiet place, with fewer eyes. */
const DARES = {
  coat: { name: 'Nothing but a coat', need: 0, wear: 'coat', len: 5, calm: 1, start: 'One long coat, done up to the neck, and not a stitch under it. Round the block and back. Nobody will know. That\'s the whole trouble.', done: 'You get home and lean on the door. Four people said good evening to you. One of them asked for directions, and you gave them, in detail.' },
  block: { name: 'Round the block in your underwear', need: 6, wear: 'under', len: 5, start: 'Your clothes are folded on a wall. It\'s one block. People have walked round it for a hundred years without it being anything special.', done: 'You come round the last corner at a run that you\'d describe as a stroll. Your clothes are where you left them. You aren\'t quite.' },
  roof: { name: 'The tower roof, arms out', at: 'flats1', need: 14, wear: 'none', len: 4, calm: 1, start: 'Twenty floors up, there\'s a door that says NO, and it doesn\'t lock. The wind comes straight off the sea.', done: 'You stand at the edge of the light with your arms out, and the whole city glitters at you as if it had been told to. Nobody\'s looking up. Somebody might be.' },
  sea: { name: 'Swim off the seawall', at: 'tide1', need: 12, wear: 'none', len: 5, calm: 1, start: 'The water\'s black, and it\'s making little inviting noises against the steps.', done: 'It\'s so cold that you shout, and the shout goes all the way across and comes back. You float there like something that was always meant to be in the sea.', fx: { hygiene: 25 } },
  yard: { name: 'Through the railyard and back', at: 'rail1', need: 20, wear: 'none', len: 6, start: 'Nine tracks, a signal lamp, and a lot of dark in between. You touch the far fence, and you come back. Those are the rules. You made them up.', done: 'You slap the far fence, and it rings the entire length of the yard. You come back across nine tracks like a small, bare express.' },
  fountain: { name: 'Dance in the park fountain', at: 'park1', need: 26, wear: 'none', len: 6, start: 'The fountain in Harrow Park is lit from underneath. It was obviously built for this, whatever the plaque says.', done: 'You finish with one arm up, like the statue. An owl says something. You decide it\'s applause.', fx: { hygiene: 15 }, dance: 1 },
  glass: { name: 'Past every window on Glass Row', at: 'glass1', need: 38, wear: 'none', len: 7, start: 'Six hundred windows, polished every morning. You can see yourself in all of them. So can anyone who\'s working late.', done: 'By the far end you\'ve stopped looking at the doors and started looking at yourself. All six hundred of you. You look like you know something.' },
  row: { name: 'Lantern Row, end to end', at: 'lantern1', need: 50, wear: 'none', len: 8, start: 'It\'s half a mile, it\'s the brightest street in the city, and it\'s late, so everybody\'s here. You hand your clothes to Odette\'s doorman. He gives you a ticket for them.', done: 'By the halfway lamp they\'re leaning out of windows. By the end there\'s a band. The doorman takes your ticket without a word, and then he shakes your hand.', crowd: 1, money: 45 }
};
const SITS = {
  clear: ['Nobody. Just you and the hum of the lamps.', 'It\'s empty all the way to the corner.'], lights: ['Headlights slide along the wall, coming your way.', 'An engine, close, and getting closer.'], window: ['A curtain moves. There\'s a face in the gap.', 'Somebody\'s come out on a balcony with a drink.'],
  steps: ['Footsteps round the corner, and keys.', 'A torch, swinging, not far off.'], crowd: ['A bar door opens, and a whole table\'s worth of people comes out.', 'There\'s a queue. It\'s stopped being a queue. It\'s turned round.']
};
/* For each move: [steps, eyes, nerve, thrill] when things are clear, lights, window, steps, crowd. */
const DARE_MOVES = {
  walk: ['Walk on', { clear: [1, 4, 3, 1], lights: [1, 26, -14, 2], window: [1, 10, -5, 2], steps: [1, 22, -13, 2], crowd: [1, 20, -12, 2] }, ['Chin up, one foot, then the other one.', 'You walk as if you had somewhere to be.']],
  linger: ['Take your time', { clear: [1, 11, 9, 5], lights: [0, 34, -16, 4], window: [1, 15, 2, 5], steps: [0, 30, -15, 4], crowd: [1, 25, -7, 5] }, ['You slow right down. The air goes all the way round you.', 'You stop, and feel exactly how outside you are.']],
  own: ['Make a show of it', { clear: [0, 8, 5, 3], lights: [0, 30, -6, 5], window: [1, 10, 13, 8], steps: [0, 26, -8, 4], crowd: [1, 13, 15, 9] }, ['You turn, slowly, like something in a jeweler\'s window.', 'You take a bow, and hold it a second longer than you need to.']],
  hide: ['Find a shadow', { clear: [0, -6, 0, 0], lights: [0, -14, 3, 2], window: [0, -8, -3, 0], steps: [0, -14, 3, 2], crowd: [0, -8, -5, 0] }, ['There\'s a doorway. You become it.', 'You stand behind something thin, and think thin thoughts.']],
  run: ['Run for it', { clear: [2, 18, -8, 2], lights: [2, 27, -10, 3], window: [2, 25, -10, 2], steps: [2, 31, -10, 3], crowd: [2, 27, -11, 3] }, ['You go. It\'s amazing how fast you are with nothing to carry.', 'Bare feet, cold stone, and an enormous grin.']]
};
const newSit = d => { const D = DARES[d.id], pool = D.crowd ? ['crowd', 'crowd', 'window', 'lights', 'clear'] : D.calm ? ['clear', 'clear', 'clear', 'window', 'steps', 'lights'] : ['clear', 'clear', 'lights', 'window', 'steps']; d.sit = pool[random(0, pool.length - 1)]; d.clue = random(0, 1); };
const dareFits = k => { const D = DARES[k]; return !D.at || D.at === areaNow(); }, hasCoat = () => ['wool1', ...Object.keys(all.items).filter(id => all.items[id].slot === 'outer' && drawnAs(id).k === 'coat')].find(id => wearing(id) || carrying(id));
function startDare(id, withWho) {
  const v = State.variables, D = DARES[id], was = { ...wear() }, on = {}; if (was.genitals) on.genitals = was.genitals; if (D.wear === 'coat') { const c = hasCoat(); on.outer = c; if (was.shoes) on.shoes = was.shoes; v.dareCoat = was.outer === c ? '' : c; } if (D.wear === 'under') for (const s of ['underupper', 'underlower', 'shoes', 'legs']) if (was[s]) on[s] = was[s];
  v.wear = on; if (D.wear === 'under' && !on.underlower) on.underlower = 'pants1'; v.dare = { id, step: 0, nerve: Math.round(limit(42 + (skill('bold') - D.need) * .6 + (withWho ? 18 : 0), 30, 90)), eyes: DARK() ? 0 : 18, was, with: withWho || '', n: 0 }; newSit(v.dare); setup.say(D.start); place = 'Dare';
}
/* Clothes back on, exactly as they were. */
function dressAfter() { const v = State.variables, d = v.dare; if (!d) return; v.wear = d.was; delete v.dareCoat; }
function endDare(how) {
  const v = State.variables, d = v.dare, D = DARES[d.id], times = v.dares?.[d.id] || 0, p = d.with && all.people[d.with], w = p && who(p); dressAfter(); delete v.dare; delete v.bareSince; place = 'Street';
  if (how === 'caught') { addHeat(6); setup.say('A torch, and a voice behind it. Your clothes come flying at you out of the dark.'); return caught('bare', 1); }
  if (!setup.pass(.5)) return;
  if (how === 'bail') { learn('bold', 1.5); addStress(3 * (1 - skill('bold') / 110)); setup.say(`You grab your clothes and get into them any old how. It still counts for something.${w ? ` "Halfway's further than most," says ${w.N}.` : ''}`); if (p) like(p.id, 1); return; }
  v.dares = { ...v.dares, [d.id]: times + 1 }; learn('bold', times ? 2 : 5 + D.need / 12); addDesire(8); thrill('watched', 14, 6, 6) || addStress(-6); talkMore(D.crowd ? 12 : D.calm ? 1 : 4); if (D.money) setup.earn(D.money); if (D.dance) learn('dance', 1); for (const k in D.fx || {}) setup.add(k, D.fx[k]);
  setup.say(D.done + (D.money ? ` There's ${cashText(D.money)} in your shoes.` : '')); if (p) { like(p.id, 6); setNpc(p.id, { seen: v.minutes }); setup.say(`${w.N} is waiting with your clothes over one arm, and forgets to hand them back for a bit.`); v.withWho = p.id; } else wordGetsBack(); v.pendMoment = 'dare';
}
function dareMove(m) {
  const v = State.variables, d = v.dare, D = DARES[d.id], slip = !god() && random(1, 100) <= (m === 'run' ? 24 - phys() * .2 : m === 'hide' && ['lights', 'steps'].includes(d.sit) ? 26 - skill('stealth') * .25 : 0); let [step, eyes, nerve, warm] = DARE_MOVES[m][1][d.sit]; if (slip) { step = 0; eyes = m === 'run' ? eyes * .6 : 17; nerve -= 7; } const lines = DARE_MOVES[m][2], calm = 1 - skill('bold') / 160;
  d.n++; d.run = d.last === m ? (d.run || 1) + 1 : 1; d.last = m; d.step += step; d.eyes = limit(d.eyes + (eyes > 0 ? eyes * (D.calm ? .75 : 1) * (DARK() ? 1 : 1.25) : eyes) - 2); d.nerve = limit(d.nerve + (nerve < 0 ? nerve * calm : nerve) - (m === 'hide' && d.run > 2 ? 8 : 0)); setup.add('energy', m === 'run' ? -4 : -1); if (m === 'run') train(.1); if (m === 'hide') learn('stealth', .3); learn('bold', .15 * (1 + warm / 5)); addDesire(warm * .3);
  setup.say(slip ? m === 'run' ? 'You stub your toe on a curb, and say so, loudly.' : 'It\'s a good shadow. It\'s just a bit small.' : lines[random(0, lines.length - 1)] + ({ lights: { hide: ' The headlights go over, and past.' }, steps: { hide: ' The footsteps go by. They were whistling.' }, window: { own: ' There\'s a whistle from up there, a long, admiring one.' }, crowd: { own: ' The whole street cheers.' } }[d.sit]?.[m] || ''));
  if (v.energy < 4 && !god()) return endDare('bail'); if (d.eyes >= 100 && !god()) return endDare(D.crowd ? 'bail' : 'caught'); if (d.nerve <= 0 && !god()) return endDare('bail'); if (d.step >= D.len) return endDare('done'); newSit(d);
}
PASSAGES.Dare = () => {
  const v = State.variables, d = v.dare, go = (label, f, cls) => link(label, 'Dare', f, cls) + '\n';
  if (!d) {
    let o = `Things you could dare yourself to do here.${DARK() ? '' : ' It\'s broad daylight, so there\'ll be more eyes.'}\n`, n = 0; const b = skill('bold'), p = partners().find(p => p.kinks.watched && kinkLevel('watched') && npc(p.id).kinkSaid?.watched), w = p && who(p); if (p) o += go(v.dareWith ? `Go alone` : `Ask ${w.N} to come and hold your clothes`, () => { v.dareWith = v.dareWith ? '' : p.id; if (v.dareWith) setup.say(`"Hold your clothes," ${w.they} say${w.s}. "What an awful job. Yes."`); });
    for (const k of Object.keys(DARES).filter(dareFits)) { const D = DARES[k], done = v.dares?.[k] || 0, need = D.need + (DARK() || D.wear === 'coat' ? 0 : BOLD.day); n++; o += D.wear === 'coat' && !hasCoat() ? `${D.name}: you'd need a long coat.\n` : b < need && !god() ? `${D.name}: not yet. It takes boldness ${need}, and yours is ${Math.floor(b)}.\n` : v.energy < 15 && !god() ? `${D.name}: you're too tired.\n` : go(D.name + (done ? ` (done ${done === 1 ? 'once' : done + ' times'})` : ''), () => { startDare(k, v.dareWith); delete v.dareWith; }); }
    const far = Object.values(DARES).filter(D => D.at && D.at !== areaNow() && b >= D.need).map(D => `${D.name.toLowerCase()} (${all.areas[D.at]?.name})`); if (far.length) o += `Somewhere else: ${esc(far.join(', '))}.\n`;
    return o + go('Not tonight', () => { delete v.dareWith; place = 'Street'; });
  }
  const D = DARES[d.id], left = D.len - d.step;
  return `<div class="bars duel">${talkBar('Your nerve', d.nerve > 65 ? 'Steady' : d.nerve > 30 ? 'Jumpy' : 'Going', d.nerve)}${talkBar('Eyes on you', d.eyes < 30 ? 'Hardly any' : d.eyes < 65 ? 'Some' : 'A lot', d.eyes)}</div>\n<p class="soft">${left === 1 ? 'Nearly there.' : `${left} more stretches to go.`}</p><div class="intent">${SITS[d.sit][d.clue]}</div>\n<div class="moves">` + Object.keys(DARE_MOVES).map(m => link(DARE_MOVES[m][0], 'Dare', () => dareMove(m))).join('') + '</div>\n' + go('Stop, and get dressed', () => endDare('bail'));
};
const dareLink = () => State.variables.boldOK ? link('Dare yourself', 'Dare', () => { place = 'Dare'; }) + '\n' : '';
