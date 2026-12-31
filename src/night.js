/* =====================================================================
   MARIGOLD HOUSE: dancing, stripping, sex work, chastity, and the clinic.
   Everyone is a consenting adult, the player can always say no or stop, and nothing here is explicit: scenes fade out, or play what the player wrote for that moment.
   v.show = a set on stage   v.client = the person asking   v.trade = { price, tonight, day, regular }   v.lock = { key: 'me' or a person's id, since, until }
   v.noTrade / v.noLock turn sex work or chastity off for this run.
   ===================================================================== */
const NIGHT = { clubCut: .3, houseCut: .35, base: 17, perNight: 3, rounds: 6, prices: { low: ['Low', .75, 1], fair: ['Fair', 1, .78], high: ['High', 1.45, .5] }, ill: .05, checkup: 20 };
const tradeOn = () => !State.variables.noTrade, lockOn = () => !State.variables.noLock;
const trade = () => { const v = State.variables, t = v.trade || {}; return t.day === setup.day() || (t.day === setup.day() - 1 && setup.hourOfDay() < 6) ? t : { ...t, tonight: 0, day: setup.day() }; };
const setTrade = o => { State.variables.trade = { ...trade(), ...o }; };

/* ---------- chastity ---------- */
const lockItem = () => { const x = worn('genitals'); return x?.locks && State.variables.lock ? x : null; };
const holder = () => { const k = lockItem() && State.variables.lock.key; return k && k !== 'me' ? all.people[k] : null; };
const unlock = () => { const v = State.variables; delete v.lock; const on = { ...wear() }; if (all.items[on.genitals]?.locks) { giveItem(on.genitals, 1); delete on.genitals; v.wear = on; } };
{
  const wearBase = wearItem, offBase = takeOff, desireBase = addDesire, learnBase = learn, pass = setup.pass;
  wearItem = id => { const v = State.variables, x = all.items[id]; if (x?.slot === 'genitals' && lockItem() && holder()) return; if (x?.locks && !lockOn()) return; wearBase(id); if (x?.slot !== 'genitals') return; if (x.locks && wearing(id)) { v.lock = { key: 'me', since: v.minutes, until: 0 }; setup.say('It closes with a small, definite click. The key is warm in your hand.'); } else delete v.lock; };
  takeOff = slot => { if (slot === 'genitals' && holder()) return; offBase(slot); if (slot === 'genitals' && !worn('genitals')) delete State.variables.lock; };
  addDesire = n => desireBase(lockItem() ? (n > 0 ? n * 1.7 : State.variables.freed ? n : n * .2) : n);
  learn = (k, n) => learnBase(k, lockItem() && desire() > 25 ? n * 1.2 : n);                  // nothing to do with it but concentrate
  setup.pass = (h, asleep) => {
    const v = State.variables, day = setup.day(), ok = pass(h, asleep), p = holder();
    if (p && setup.day() > day) { if (npc(p.id).dating) like(p.id, 1); }
    if (v.lock && v.lock.key !== 'me' && (!p || !npc(p.id).dating)) { v.lock.key = 'me'; if (lockItem()) setup.say('An envelope finds you, with a small key in it and no note.'); }
    if (v.ill && !god()) { setup.add('energy', -h * .8); }
    return ok;
  };
}
/* The chance, out of 100, that they say no. Finding you attractive makes them want to keep it. Loving you and your charm make them give in, and so does every no before this one.
   The mood of the day is luck, fixed until tomorrow so the odds shown are the odds rolled. */
function refusal(p) {
  if (god()) return 0; const v = State.variables, day = setup.day(), l = v.lock;
  if (l.moodDay !== day) { l.moodDay = day; l.mood = random(-15, 15); }
  return Math.round(limit(48 + (looks() - 50) * .6 - (liking(p.id) - 50) * .45 - skill('charm') * .35 + l.mood + (l.until > v.minutes ? 20 : 0) - (l.no || 0) * 8, 5, 90));
}
/* What a partner can do about the key. Handing over the key is an act of trust: no means no until they change their mind.
   The one sure way to get it back is to end the relationship, which leaves them at -50 or lower. Lockpicks are a gamble, and hurt them.
   The chastity switch under "You" is a setting for the person playing, not part of the story, and always turns it all off. */
function keyTalk(p, go) {
  const v = State.variables; if (!lockOn() || !lockItem()) return ''; const [, they, , their] = called(p), They = they[0].toUpperCase() + they.slice(1), s = p.pro === 'they' ? '' : 's';
  if (v.lock.key === 'me') return npc(p.id).dating ? [[0, 'until you ask for it back'], [3, 'for three days'], [7, 'for a week']].map(([d, t]) => go(`Give ${PRONOUNS[p.pro][2]} the key ${t}`, () => { v.lock = { ...v.lock, key: p.id, until: d ? v.minutes + d * 1440 : 0 }; like(p.id, 8); addDesire(8); setup.say(`${They} look${s} at the key, and then at you. "You're sure?" You are. It goes on the chain around ${their} neck.`); v.pendMoment = 'locked'; })).join('') : '';
  if (v.lock.key !== p.id) return '';
  const left = v.lock.until - v.minutes, early = left > 0, no = refusal(p), asked = v.lock.asked === setup.day() && !god();
  return `${They} ha${p.pro === 'they' ? 've' : 's'} your key.${early ? ` The date you picked is ${days(left)}.` : ''}\n`
    + (asked ? `${They} already said no today. It might be worth asking again tomorrow.\n` : go(`Ask for the key (${100 - no}% yes)`, () => {
      learn('charm', .8);
      if (random(1, 100) > no) { v.lock = { ...v.lock, key: 'me', until: 0, no: 0 }; setup.say(`${They} hold${s} it out by the chain, and make${s} you reach a little.`); v.pendMoment = 'askkey'; return; }
      v.lock = { ...v.lock, asked: setup.day(), no: (v.lock.no || 0) + 1 }; like(p.id, 2); addDesire(10); v.pendMoment = 'refused';
      setup.say([`"No," ${they} say${s}, very kindly, and button${s} the key back under ${their} collar.`, `${They} pretend${s} to think about it. "Ask me tomorrow."`, `${They} look${s} you up and down, slowly. "Like that? Not a chance."`][random(0, 2)]);
    }))
    + (npc(p.id).tease === setup.day() ? '' : go('Let them tease you about it', () => { setNpc(p.id, { tease: setup.day() }); like(p.id, 4); addDesire(14); addStress(-4); setup.say(`${They} jingle${s} it, once, in the middle of a sentence about something else entirely.`); }));
}
const lockNote = () => { const v = State.variables; if (!lockItem()) return ''; const p = holder(); return `<div class="ev"><strong>Locked</strong><span class="soft">${p ? `${esc(p.name)} has the key.${v.lock.until > v.minutes ? ` Until ${days(v.lock.until - v.minutes)}.` : ''}` : 'You have the key.'} Arousal builds faster, and skills grow faster.</span>${p && carrying('picks1') && place !== 'Fight' ? '<button data-picklock>Pick the lock (it will hurt them)</button>' : ''}</div>`; };
function pickLock() { const v = State.variables, p = holder(); if (!p || !carrying('picks1')) return; if (random(1, 100) <= helped({ risk: 55, trait: 'handy' })) setup.say('The pick slips. You take a moment.'); else { like(p.id, -14); v.lock.key = 'me'; setup.say(`It gives. ${p.name} still has a key that doesn't open anything, and you'll have to explain that.`); } learn('handy', 1); }

/* ---------- dancing on stage ---------- */
const SHOW_ORDER = ['hat', 'glasses', 'outer', 'shoes', 'legs', 'upper', 'lower', 'underupper', 'underlower'], LIMITS = { under: ['Stop at underwear', 7], top: ['Stop at the last layer', 8], all: ['No limit', 9] };
const nextOff = () => { const v = State.variables, last = LIMITS[v.showLimit || 'under'][1]; return SHOW_ORDER.slice(0, last).find(s => worn(s) && !v.show.off.includes(s)); };
function beat(text, crowd, energy) {
  const v = State.variables, s = v.show; s.crowd = Math.round(limit(s.crowd + crowd)); setup.add('energy', energy); s.round++; setup.say(text);
  if (s.round < NIGHT.rounds) return;
  const busy = weekday() > 3 && weekday() < 6 ? 1.25 : 1, tips = Math.round(s.crowd * (.1 + skill('dance') / 260 + (looks() + allure()) / 420) * busy), cut = Math.round(tips * NIGHT.clubCut);
  delete v.show; v.danced = setup.day(); if (!setup.pass(1)) { place = 'Club'; return; } setup.earn(tips - cut); learn('dance', 2 + s.crowd / 40); train(.5); addStress(s.crowd > 60 ? -6 : 3); addRep(1);
  setup.say(`${s.crowd > 75 ? 'They\'re on their feet.' : s.crowd > 45 ? 'It\'s a good, warm sort of clapping.' : 'Somebody claps. Somebody else joins in, to be kind.'} ${cashText(tips)} on the boards, ${cashText(cut)} to the house.`);
  for (const p of partners()) hearsay(p, 5); v.pendMoment = 'stage'; place = 'Club';
}
PASSAGES.Stage = () => {
  const v = State.variables, s = v.show; if (!s) return link('Go on', 'Club', () => { place = 'Club'; });
  const go = (label, f) => link(label, 'Stage', f) + '\n', ok = r => god() || random(1, 100) > helped({ risk: r, trait: 'dance' }), d = skill('dance') / 100, off = nextOff();
  let o = `<div class="bars wide duel"><section><div><span>The room</span><span>${s.crowd < 25 ? 'Talking over you' : s.crowd < 50 ? 'Starting to look up' : s.crowd < 75 ? 'Yours' : 'Holding its breath'}</span></div><i><b style="width:${s.crowd}%"></b></i></section></div>\n<div class="intent">${['The lights come down to one.', 'The drummer finds you.', 'Halfway. You can feel the floor through your feet.', 'Somebody at the back stops talking.', 'One more chorus.', 'Last bars.'][s.round]}</div>\n`;
  o += go('Take it slow', () => { const again = s.last === 'slow'; s.last = 'slow'; beat(again ? 'You\'ve done this bit. They\'ve noticed.' : 'You let them wait for it.', again ? 3 : 6 + d * 9, -2); });
  o += go('Spin on the pole (dancing helps)', () => { s.last = 'spin'; ok(52) ? beat('The whole room goes round, and you\'re the only thing holding still.', 15 + d * 10, -5) : beat('Your grip goes. You make it look like a choice, almost.', -8, -6); });
  if (!s.eyes || s.eyes < 2) o += go('Pick one face and dance for them (charm helps)', () => { s.last = 'eyes'; s.eyes = (s.eyes || 0) + 1; beat('They forget they\'re holding a drink.', (s.eyes > 1 ? 5 : 11) + skill('charm') * .08, -2); });
  if (off) o += go(`Lose a layer: ${worn(off).name.toLowerCase()}`, () => { s.off.push(off); s.last = 'off'; const x = all.items[wear()[off]]; beat(`${x.name}: you take your time about it, and it lands somewhere past the lights.`, 4 + Math.max(0, x.allure || 0) * .4 + s.off.length + d * 9, -2); });
  else o += 'That\'s as far as you said you\'d go tonight.\n';
  o += go('Catch your breath', () => { s.last = 'rest'; beat('You lean, and let the music do some of it.', -3, 5); });
  return o + link('Walk off', 'Club', () => { delete v.show; v.danced = setup.day(); setup.say('You take a bow you haven\'t earned, and go. Nobody minds. It\'s your set.'); place = 'Club'; });
};

/* ---------- clients ---------- */
const CLIENTS = [
  ['A tired man in a good coat, who asks if you\'re cold before he asks anything else.', .15, 1], ['A woman with paint on her hands and exact change.', .1, 1], ['A sailor with one night ashore, grinning at everything.', .25, 1.1], ['Somebody in a wedding suit, without a wedding.', .3, 1.2],
  ['A broad woman from the docks, who says she mostly wants the company.', .08, .9], ['A man who looks over his shoulder before he looks at you.', .5, 1.3], ['Two rings, no wallet in sight, and a very smooth voice.', .55, 1.4], ['A quiet person with a book under one arm, who can\'t quite meet your eye.', .08, 1],
  ['A loud one, with three friends watching from across the street.', .45, 1.15], ['An older man with a cane, who calls you by the wrong name and then apologizes.', .06, 1]
];
/* Working while locked: fewer people ask, but some ask because of it. */
const LOCKED = { asks: .75, keen: 30, bonus: 1.4 };
function newClient(house) {
  const v = State.variables, t = trade(), [text, risk, rich] = CLIENTS[random(0, CLIENTS.length - 1)], price = NIGHT.prices[t.price || 'fair'], back = !!(t.regular && random(1, 100) <= 25);
  const trouble = !back && random(1, 1000) <= risk * (house ? 350 : 620), kind = !trouble ? 'fine' : house ? 'rude' : random(1, 100) <= 25 + heatIn('lantern1') * .4 ? 'police' : random(0, 1) ? 'thief' : 'unpaid';
  const keen = !!lockItem() && !back && random(1, 100) <= LOCKED.keen;
  v.client = { keen, text: back ? 'It\'s the one who asked for you by name last time. They\'ve brought you a coffee.' : text, house, kind, back, pay: Math.max(8, Math.round(NIGHT.base * (.6 + looks() / 150 + allure() / 200 + skill('charm') / 220) * price[1] * rich * (back ? 1.25 : 1) * (keen ? LOCKED.bonus : 1))), hunch: trouble && random(1, 100) <= 30 + skill('smarts') * .65 };
  place = 'Client';
}
/* Being seen, or not telling somebody who'd want to know. */
function hearsay(p, chance) { if (npc(p.id).knows_ || random(1, 100) > chance) return; if (p.jealous) { like(p.id, -14); setup.say(`${p.name} has heard where you've been working. From somebody else.`); } else like(p.id, -3); setNpc(p.id, { heard: 1 }); }
/* How the person with the key takes it, once a day, if they know about the work. */
const workMood = p => p.keymood || (p.jealous ? 'hurt' : 'fine');
function keyholderHears() {
  const v = State.variables, p = holder(); if (!p || !npc(p.id).knows_ || npc(p.id).workDay === setup.day()) return; setNpc(p.id, { workDay: setup.day() }); const They = called(p)[1][0].toUpperCase() + called(p)[1].slice(1), s = p.pro === 'they' ? '' : 's';
  if (workMood(p) === 'into') { like(p.id, 3); addDesire(6); setup.say(`There's a message from ${p.name}: "Still locked? Good. Tell me later."`); }
  else if (workMood(p) === 'hurt') { like(p.id, -4); addStress(2); setup.say(`${p.name} knows where you are tonight. ${They} ${p.pro === 'they' ? 'are' : 'is'} trying to be all right about it, with your key in ${called(p)[3]} hand.`); }
  else setup.say(`A message from ${p.name}: "Get home safe."`);
}
PASSAGES.Client = () => {
  const v = State.variables, c = v.client, home = c?.house ? 'Club' : 'Row'; if (!c) return link('Go on', 'Street', () => { place = 'Street'; });
  const go = (label, f) => link(label, 'Client', f) + '\n', done = text => { delete v.client; if (text) setup.say(text); place = home; };
  if (c.stage === 'unpaid') return 'Afterwards, they pat their pockets and make a face. "I\'ll get you next time."\n'
    + go('Hold your ground (charm helps)', () => { if (random(1, 100) > helped({ risk: 60, trait: 'charm' })) { setup.earn(c.pay); learn('charm', 1.5); done(`You don't raise your voice. You just don't move. ${cashText(c.pay)} turns up after all.`); } else { addStress(8); done('They\'re gone before you\'ve finished the sentence.'); } }) + go('Make it a fight', () => { delete v.client; v.pend = 'drunk1'; place = 'Street'; }) + go('Let it go', () => { addStress(6); done('You write down what they looked like, for the others.'); });
  let o = `${esc(c.text)}\n` + (c.keen ? 'You tell them you\'re locked. They already knew. That\'s why they asked for you.\n' : lockItem() ? 'You tell them you\'re locked. They think about it, and nod.\n' : '') + `"${cashText(c.pay)}?"\n` + (c.hunch ? 'Something about this one is wrong. You couldn\'t say what.\n' : '');
  o += go(`Say yes (1 hr, ${cashText(c.pay)}${c.house ? `, ${cashText(Math.round(c.pay * NIGHT.houseCut))} to the house` : ''})`, () => {
    const safe = carrying('condom1'); setTrade({ tonight: (trade().tonight || 0) + 1, ever: 1 });
    if (c.kind === 'police') { delete v.client; setup.say('A badge, held low. "Sorry," they say, and might mean it.'); return caught('patrol', 2); }
    if (c.kind === 'thief') { delete v.client; setup.say('Around the corner, the voice changes. It was never about that.'); v.pend = 'mugger1'; place = 'Street'; return; }
    if (c.kind === 'rude') { addStress(5); setTrade({ tonight: trade().tonight - 1 }); return done('One wrong word, and there\'s a very large man in the doorway, being polite. The client leaves. You don\'t have to say a thing.'); }
    if (!setup.pass(1)) return; if (safe) giveItem('condom1', -1); setup.add('energy', -6); setup.add('hygiene', -14); addStress(Math.max(2, 9 - skill('charm') / 20 - (c.back ? 4 : 0))); addDesire(lockItem() ? 9 : -12); learn('charm', 1); if (!c.house) addHeat(5);
    if (!safe && !god() && random(1, 1000) <= NIGHT.ill * 1000 * (c.house ? .4 : 1)) v.illAt = v.minutes + 2880;
    for (const p of partners()) hearsay(p, holder()?.id === p.id ? 20 : 8); keyholderHears();
    if (c.kind === 'unpaid') { c.stage = 'unpaid'; return; }
    setup.earn(c.pay - (c.house ? Math.round(c.pay * NIGHT.houseCut) : 0)); if (!c.back && random(1, 100) <= 14 + skill('charm') * .2) { setTrade({ regular: 1 }); setup.say('At the door, they ask your name, and when you\'ll be around.'); }
    done('The door closes, and an hour goes by that belongs to nobody but the two of you. You count the money twice, out of habit.'); v.pendMoment = 'client';
  });
  if (!c.back) o += go('Ask for the money first (street smarts helps)', () => { learn('smarts', 1); if (c.kind === 'unpaid' || c.kind === 'thief') return done('The smile goes. So do they. That tells you what you needed to know.'); if (random(1, 100) <= helped({ risk: 35, trait: 'smarts' })) return done('They don\'t like being asked, and wander off to somebody who won\'t.'); c.pay = Math.round(c.pay * 1.1); c.kind = c.kind === 'fine' ? 'fine' : c.kind; setup.say(`They count it into your hand, and round it up to ${cashText(c.pay)}.`); });
  return o + go('Say no', () => { learn('smarts', c.kind === 'fine' ? .2 : 1.2); done(c.kind === 'fine' ? '"No problem," they say, and tip their hat.' : 'You say no, and watch the face that was underneath the smile.'); });
};
const priceRow = dest => 'Your price: ' + NIGHT.prices[trade().price || 'fair'][0].toLowerCase() + '.\n' + '<div class="moves">' + Object.keys(NIGHT.prices).map(k => link(NIGHT.prices[k][0], dest, () => setTrade({ price: k }), k === (trade().price || 'fair') ? 'main' : '')).join('') + '</div>\n';
const whyNot = () => { const v = State.variables; return v.ill ? 'You don\'t feel right. The clinic in Old Town is open in the daytime.' : ''; };
/* Waits for somebody. A higher price means a longer wait. */
function wait4(house) { const v = State.variables; if (!setup.pass(house ? .25 : .4)) return; if (random(1, 100) <= 100 * NIGHT.prices[trade().price || 'fair'][2] * (lockItem() ? LOCKED.asks : 1) || god()) newClient(house); else { place = house ? 'Club' : 'Row'; setup.say(house ? 'You finish a drink and half a conversation.' : 'Headlights, footsteps, nobody.'); } }
PASSAGES.Row = () => {
  const v = State.variables, t = trade(), go = (label, f) => link(label, 'Row', f) + '\n', leave = link('Go back to the street', 'Street', () => { place = 'Street'; });
  if (!isTime('late') && !god()) return 'The row is asleep. It\'s just a street in the daytime.\n' + leave;
  let o = `Under the lanterns, everyone has their own few feet of wall. A woman in a green coat nods you toward an empty stretch. "Stay in the light, love."\nThe police here are ${heatWord(heatIn('lantern1'))}.\n`; const no = whyNot();
  if (no) return o + no + '\n' + leave; if (t.tonight >= NIGHT.perNight && !god()) return o + 'That\'s enough for one night.\n' + leave;
  return o + priceRow('Row') + go('Wait for somebody', () => wait4(false)) + leave;
};
PASSAGES.Club = () => {
  const v = State.variables, c = v.club || {}, out = link('Back to the street', 'Street', () => setup.walk()), go = (label, dest, f) => link(label, dest, f) + '\n';
  if (!isTime('late') && !god()) return 'Marigold House is shut, with one window open upstairs and somebody singing scales. It opens at 6 PM.\n' + out;
  let o = 'Marigold House has yellow lamps, a small stage, a good piano, and a sign by the stairs: Everyone here can say no. Adults only, and the door checks.\n';
  o += v.money >= 5 || god() ? go('Buy a drink and watch the show ($5, 1 hr)', 'Club', () => { setup.earn(-5); if (!setup.pass(1)) return; addStress(-8); addDesire(8); setup.add('thirst', 12); learn('dance', .5); setup.say('The dancer on stage makes a very difficult thing look like a passing thought. You watch her feet.'); }) : '';
  if (!c.in) return o + (v.hygiene >= 50 || god() ? go('Ask about work', 'Club', () => { v.club = { in: 1 }; like('odette1', 2); setup.say('Odette walks once around you, like a tailor. "Dancers keep seventy cents of the dollar. Upstairs, sixty-five, if you want upstairs, and nobody here will ever ask you twice. You set your own rules. If you change your mind halfway through a sentence, that\'s the end of the sentence."'); }) : 'You\'d want to be cleaner before you asked about work here.\n') + out;
  o += '<h2>The stage</h2>\n' + ({ under: 'Tonight you\'ll stop at your underwear.\n', top: 'Tonight you\'ll keep one last layer on.\n', all: 'Tonight you haven\'t set a limit. You can still walk off any time.\n' })[v.showLimit || 'under'] + '<div class="moves">' + Object.keys(LIMITS).map(k => link(LIMITS[k][0], 'Club', () => { v.showLimit = k; }, k === (v.showLimit || 'under') ? 'main' : '')).join('') + '</div>\n';
  o += v.danced === setup.day() && !god() ? 'You\'ve done your set tonight.\n' : v.energy < 25 && !god() ? 'You\'re too tired to dance.\n' : go('Do a set (1 hr)', 'Stage', () => { v.show = { round: 0, crowd: Math.round(limit(4 + looks() * .12 + allure() * .1 + skill('dance') * .1, 0, 40)), off: [] }; setup.say('"Next up," says Odette into the microphone, and then something kind about you that isn\'t quite true.'); });
  o += v.rehearsed === setup.day() && !god() ? '' : go('Rehearse with the others (1 hr)', 'Club', () => { v.rehearsed = setup.day(); setup.add('energy', -8); if (!setup.pass(1)) return; learn('dance', 3); train(.7); addStress(-3); setup.say('"Again," says the woman with the grey plait. "From the hip. No, that\'s your knee."'); });
  if (tradeOn()) { const no = whyNot(); o += '<h2>Upstairs</h2>\n' + (no ? no + '\n' : trade().tonight >= NIGHT.perNight && !god() ? 'Odette shakes her head. "Three\'s plenty. Go home."\n' : priceRow('Club') + go('Sit at the bar and see who asks', 'Club', () => { wait4(true); v.goTo = place; })); }
  return o + out;
};

/* ---------- the clinic ---------- */
PASSAGES.Clinic = () => {
  const v = State.variables, go = (label, f) => link(label, 'Clinic', f) + '\n', out = link('Back to the street', 'Street', () => setup.walk()), free = weekday() === 0;
  if (!isTime('day') && !god()) return 'The walk-in clinic is shut. It\'s open 8 AM to 6 PM.\n' + out;
  let o = `Plastic chairs, a fish tank, a nurse called Imre who has seen everything and says so.${free ? ' Mondays are free.' : ''}\n`; const cost = free ? 0 : NIGHT.checkup;
  if (v.money >= cost) o += go(`Get a checkup (${cost ? '$' + cost : 'free'}, 1 hr)`, () => { setup.earn(-cost); if (!setup.pass(1)) return; const was = v.ill || v.illAt; delete v.ill; delete v.illAt; addStress(-5); setup.say(was ? '"Common, boring, and curable," says Imre, writing it down. "You came in. That\'s the whole trick. Take all of these, even once you feel fine."' : '"All clear," says Imre. "See you in a month. I mean that."'); });
  if (hurt() >= 5) o += v.money >= 15 || free ? go(`Get patched up (${free ? 'free' : '$15'})`, () => { setup.earn(free ? 0 : -15); v.hurt = Math.max(0, hurt() - 40); setup.pass(.5); setup.say('Six stitches and a lecture.'); }) : 'Getting patched up costs $15, or nothing on Mondays.\n';
  if (!carrying('condom1')) o += go('Take a handful from the bowl', () => { giveItem('condom1', 5); setup.say('"That\'s what the bowl\'s for," says Imre.'); });
  if (holder()) o += `Imre looks at the lock, and then at you. "Whose key?" You tell him. "Then that's between you and ${esc(holder().name)}," he says, and puts the bolt cutters back.\n`;
  else if (lockItem()) o += go('Ask them to cut the lock off', () => { unlock(); setup.pass(.25); setup.say('Imre goes and gets the small bolt cutters without being told which size. "Tuesday," he says. "It\'s always a Tuesday."'); });
  return o + out;
};
{ const pass = setup.pass; setup.pass = (h, asleep) => { const ok = pass(h, asleep), v = State.variables; if (v.illAt && v.minutes > v.illAt) { delete v.illAt; v.ill = 1; setup.say('You don\'t feel right. It might be worth seeing the clinic in Old Town.'); } return ok; }; }
/* Things to say to a partner about all this. */
function workTalk(p, go) {
  const v = State.variables, n = npc(p.id); if (!n.dating || n.knows_ || !(v.trade?.ever || v.danced)) return ''; const [, they] = called(p), s = p.pro === 'they' ? '' : 's';
  return go('Tell them how you\'ve been making money', () => { const ok = !p.jealous || random(1, 100) <= 45 + skill('charm') * .4 + liking(p.id) * .2; setNpc(p.id, { knows_: 1 }); if (ok) { like(p.id, n.heard ? 3 : 7); addStress(-8); setup.say(`${they[0].toUpperCase() + they.slice(1)} listen${s} all the way to the end. "Are you safe?" ${they} ask${s}. It's the only question.`); } else { like(p.id, -12); addStress(4); setup.say(`It's quiet for a bit. "Thank you for telling me," ${they} say${s}. "I need a day or two with it."`); } });
}
const nightLine = () => State.variables.ill ? 'Not feeling right' : '';
