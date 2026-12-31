/* =====================================================================
   KINKS: what the player is into, what other people are into, and trying things together.
   v.kinks = { id: 1 curious, 2 into it }; missing means off, and then it never comes up.   v.kinkExp = { id: 0-100 }
   npc.kinkSaid = { id: true if they're into it too, false if not }   v.play = { who, kink, beat, gentle }   v.lastPlay = { who, kink }
   v.makeover = { who, limit 1-3, stage, task, since, day }: "forcefem" as a game two people agreed to play. Every order can be refused, for nothing.
   v.crossCut = 'f' or 'm': whose clothes count as crossdressing for the player   v.madeUp = minute the makeup wears off
   Always: both people said yes, "off" is respected everywhere, no answer is ever punished, and the scene fades out. Nothing explicit here.
   ===================================================================== */
const kinkLevel = id => State.variables.kinks?.[id] || 0;
const kinksOn = () => Object.keys(KINKS).filter(kinkLevel);
const HAD = 30;      // how much good experience before the game suggests that "curious" might be an understatement
/* A small good feeling, when something they like happens. */
function thrill(id, calm, warmth, exp = 1) {
  const v = State.variables, l = kinkLevel(id); if (!l) return false; const k = l === 2 ? 1 : .6, was = v.kinkExp?.[id] || 0, now = limit(was + exp);
  addStress(-calm * k); addDesire(warmth * k); v.kinkExp = { ...v.kinkExp, [id]: now };
  if (l === 1 && was < HAD && now >= HAD) setup.say(`You've been calling yourself curious about ${KINKS[id][1]}. You might be past curious. (You can change it under "You".)`);
  return true;
}

/* ---------- clothes across the line, and makeup ---------- */
const crossCut = () => State.variables.crossCut || (me().pro === 'she' ? 'm' : 'f');
const crossPieces = () => Object.keys(SLOTS).filter(s => s && worn(s)?.cut === crossCut());
const crossed = () => crossPieces().length >= 2;
const crossHidden = () => crossPieces().length > 0 && !crossPieces().some(slotShows);
const madeUp = () => (State.variables.madeUp || 0) > State.variables.minutes;
function makeupScore(k) { return madeUp() ? { looks: 5, allure: 7 }[k] || 0 : 0; }
{
  const pass = setup.pass;
  setup.pass = (h, asleep) => {
    const v = State.variables, ok = pass(h, asleep); if ((asleep && h > 2) || !v.kinks) return ok; const t = Math.min(h, 4); // waiting counts as resting, so only long sleeps are skipped
    if (crossPieces().length) thrill('cross', t * (crossed() ? 1.2 : .5), t * (crossHidden() ? 1.2 : .3), t * .4);
    if (outfit('looks') + outfit('allure') >= 28) thrill('dress', t * .8, t * .2, t * .25);
    if (skin().length) thrill('marks', t * .3, 0, t * .05);
    if (lockItem()) thrill('tease', t * .3, t * .4, t * .1);
    return ok;
  };
}

/* ---------- the settings page ---------- */
PASSAGES.Kinks = () => {
  const v = State.variables, back = v.kinkBack && placeOk(v.kinkBack) && v.kinkBack !== 'Kinks' ? v.kinkBack : streetOf(areaNow()), L = { 0: 'Off', 1: 'Curious', 2: 'Into it' };
  let o = '<h2>What you\'re into</h2>\nAnything that\'s off never comes up. You can change these whenever you like, and nobody holds it against you.\n<div>';
  for (const id of Object.keys(KINKS)) o += `<label for="k-${id}">${KINKS[id][0]}</label><select id="k-${id}" data-kink="${id}">${opts(L, String(kinkLevel(id)))}</select><p class="soft">${KINK_NOTES[id]}${kinkLevel(id) === 1 && (v.kinkExp?.[id] || 0) >= HAD ? ' You might be past curious.' : ''}</p>`;
  o += `<label for="k-cut">For you, crossdressing means wearing</label><select id="k-cut" data-kcut>${opts({ f: 'Women\'s clothes', m: 'Men\'s clothes' }, crossCut())}</select><label for="k-name">The name you go by, made over (if you want one)</label><input id="k-name" data-kname maxlength="24" autocomplete="off" value="${esc(v.overName || '')}">`;
  return o + '</div>\n' + link('Done', 'Kinks', () => { delete v.kinkBack; place = back; }, 'main');
};
$('story').addEventListener('change', e => {
  const d = e.target.dataset, v = State.variables; if (!d.kink && !('kcut' in d) && !('kname' in d)) return;
  if (d.kink) { const k = { ...v.kinks }, n = +e.target.value; if (n) k[d.kink] = n; else delete k[d.kink]; v.kinks = k; if (d.kink === 'femme' && !n) delete v.makeover; }
  else if ('kcut' in d) v.crossCut = e.target.value === 'm' ? 'm' : 'f'; else v.overName = str(e.target.value, 24);
  const id = e.target.id; render(); $(id)?.focus();
});
const KINK_NOTES = {
  watched: 'A good crowd settles you. Works on any stage, and outdoors if you\'ve switched on "Going out undressed".', tease: 'Being locked, being refused your key, and being made to wait feel good.', charge: 'Setting the rules, and seeing them kept.', yield: 'Handing over the decisions to somebody you trust.',
  tied: 'Only ever with somebody you\'re seeing. Never with a client.', praise: 'Being told you did well, by somebody who means it.', dress: 'Good clothes ease your stress while you\'re wearing them.', marks: 'Ink, writing, and having somebody\'s words on you.',
  cross: 'Eases your stress while you\'re wearing it. Hidden under your clothes, it\'s a secret. On show, it\'s a statement.', femme: 'Being made over, "against your will", by somebody you\'re seeing. It\'s a game you both agree to: they give orders, you put up a fight, and "not today" always works.'
};

/* ---------- talking about it ---------- */
const who = p => { const [, they, them, their] = called(p), s = p.pro === 'they' ? '' : 's'; return { N: esc(/^(the|mr|mrs|ms|miss|dr|old|big|little)\b/i.test(p.name) ? p.name : p.name.split(' ')[0]), they, them, their, They: they[0].toUpperCase() + they.slice(1), Their: their[0].toUpperCase() + their.slice(1), s, es: s && 'es', is: s ? 'is' : 'are', has: s ? 'has' : 'have', do_: s ? 'does' : 'do' }; };
const shared = p => Object.keys(KINKS).filter(k => kinkLevel(k) && npc(p.id).kinkSaid?.[k] && p.kinks[k]);
function kinkTalk(p, go) {
  const v = State.variables, n = npc(p.id), day = setup.day(), w = who(p); if (!p.romance || !(n.dating || liking(p.id) >= 40) || !kinksOn().length) return '';
  const said = n.kinkSaid || {}, left = kinksOn().filter(k => !(k in said)), say = (k, how) => { const yes = !!p.kinks[k]; setNpc(p.id, { kinkSaid: { ...said, [k]: yes }, kinkDay: day }); v.kinkTalk = ''; learn('charm', .6); how(yes); };
  let o = '';
  if (left.length && (n.kinkDay !== day || god())) {
    o += go(v.kinkTalk === p.id ? 'Never mind' : 'Talk about what you\'re into', () => { v.kinkTalk = v.kinkTalk === p.id ? '' : p.id; });
    if (v.kinkTalk === p.id) {
      o += '<div class="gifts">' + left.map(k => go(`Bring up ${KINKS[k][1]}`, () => say(k, yes => {
        if (yes) { like(p.id, 7); addDesire(6); addStress(-5); setup.say([`You say it fast, to the table. ${w.They} go${w.es} quiet, and then pink. "Oh," ${w.they} say${w.s}. "Me too."`, `"${KINKS[k][2]}?" ${w.They} put${w.s} down what ${w.they} ${w.is} holding. "I didn't know how to bring it up."`, `${w.They} laugh${w.s}, but not at you. "I've been waiting for one of us to be brave."`][random(0, 2)]); }
        else { like(p.id, 2); setup.say([`${w.They} think${w.s} about it properly. "It's not for me," ${w.they} say${w.s}. "I'm glad you told me, though."`, `"Honestly? No," ${w.they} say${w.s}, and take${w.s} your hand so you know it's only that. "What else have you got?"`][random(0, 1)]); }
      }))).join('')
        + go(`Ask what ${w.they} like${w.s}`, () => { const k = left.find(x => p.kinks[x]); if (!k) { setNpc(p.id, { kinkDay: day }); v.kinkTalk = ''; like(p.id, 2); return setup.say(`"I'm easy," ${w.they} say${w.s}. "I like it when you stay for breakfast."`); } say(k, () => { like(p.id, 6); addDesire(6); setup.say(`It takes ${w.them} two goes to start the sentence. It's ${KINKS[k][3]}. "Is that strange?" You tell ${w.them} it isn't.`); }); }) + '</div>\n';
    }
  }
  const able = shared(p).filter(k => PLAY[k]); if (n.dating && able.length) o += n.play === day && !god() ? '' : link(v.kinkPick === p.id ? 'Not now' : 'Try something you\'re both into (2 hr)', 'with:' + p.id, () => { v.kinkPick = v.kinkPick === p.id ? '' : p.id; }) + '\n' + (v.kinkPick === p.id ? '<div class="gifts">' + able.map(k => link(KINKS[k][0], 'Play', () => { v.kinkPick = ''; if (k === 'struggle') { startStruggle(p.id); v.goTo = 'Struggle'; return; } v.play = { who: p.id, kink: k, beat: 0 }; v.goTo = 'Play'; })).join('') + '</div>\n' : '');
  return o + makeoverTalk(p, go);
}

/* ---------- trying it: ask, begin, afterwards ---------- */
const PLAY = {
  watched: { ask: w => `${w.N} knows a rooftop bar with one long window, and a table right in it. "Everybody'll see us," ${w.they} say${w.s}. "That's the idea, isn't it?"`, go: w => `Forty people, and every one of them has looked at least once. ${w.N} leans in. "Third table on the left," ${w.they} say${w.s}. "They can't stop." ${w.Their} hand is on the back of your chair, and nowhere else.`, on: 'Sit up straighter, and let them look', after: w => `You don't stop laughing until the bottom of the stairs. "Did you see her face?" says ${w.N}. The rest of the night happens with the curtains closed.` },
  tease: { ask: w => `${w.N} sets an egg timer on the table. "Until that goes," ${w.they} say${w.s}, "you don't get to touch anything. Including me."`, go: w => `${w.They} read${w.s} to you. ${w.They} fix${w.es} your collar. ${w.They} walk${w.s} past much closer than the room needs ${w.them} to. The timer has eleven minutes left. ${w.They} pick${w.s} it up, and add${w.s} ten.`, on: 'Hold still, and complain about it', after: w => `When it finally rings, ${w.they} look${w.s} at it as if ${w.they} ${w.has} never heard a bell before. "Hm," says ${w.N}. "Tomorrow, maybe." You throw a cushion.` },
  charge: { ask: w => `"Tell me what to do," says ${w.N}. ${w.They} ${w.has} already sat down on the floor, back against the bed, looking up.`, go: w => `You take your time. You have ${w.them} put the lamp where you want it, and then the chair, and then ${w.them}self, more or less. Every time you say "good", ${w.they} breathe${w.s} out.`, on: 'Tell them what happens next', after: w => `Afterwards you're the one who gets the blanket, and the water, and asks how that was. "Bossy," says ${w.N}, into your shoulder. "Do it again Thursday."` },
  yield: { ask: w => `"Phone off," says ${w.N}. "Shoes there. You don't decide anything else tonight. Not one thing. All right?"`, go: w => `It's astonishing how loud your head was. ${w.N} tells you where to stand, and you stand there. ${w.They} tell${w.s} you to wait, and you wait. ${w.They} check${w.s} your face every time, before the next thing.`, on: 'Do as you\'re told', after: w => `"Back to you now," ${w.they} say${w.s}, later, and hand${w.s} you a biscuit as if it was a certificate. You sleep like something dropped down a well.` },
  tied: { ask: w => `${w.N} lays it out on the bed: soft cotton rope, washed so often it's gone grey, and a pair of blunt scissors where both of you can reach them. "Scissors first," ${w.they} say${w.s}. "Always."`, go: w => `Two loops, a finger's width of slack, and a knot that comes undone with one pull. ${w.They} show${w.s} you which end. "Hands warm?" They are. You lean your weight into it, and it holds you.`, on: 'Test the knot, and nod', after: w => `${w.N} rubs your wrists with ${w.their} thumbs until the lines fade. It takes ages. Neither of you is in a hurry for it to be over.` },
  praise: { ask: w => `"I'm going to say some true things," says ${w.N}, "and you're not allowed to argue with any of them."`, go: w => `${w.They} start${w.s} with your hands. Then the way you talk to people who are having a bad day. You open your mouth. "No arguing," ${w.they} say${w.s}, and carr${w.s ? 'ies' : 'y'} on, lower, with ${w.their} mouth by your ear.`, on: 'Don\'t argue', after: w => `"There," says ${w.N}, at the end of all of it. "Was that so hard?" It was, a bit. You're still warm from it when you wake up.` },
  dress: { ask: w => `${w.N} has got tickets to nothing at all. "We're just going to get dressed as if we did," ${w.they} say${w.s}, "and see how long we last."`, go: w => `You do each other's buttons. ${w.They} step${w.s} back to look at you, and forget${w.s} what ${w.they} ${w.is} saying. There's a record on. You get as far as the door, twice.`, on: 'Ask them to help with the last button', after: w => `Neither of you ever makes it outside. It's the best-dressed you've ever been for toast.` },
  marks: { ask: w => `${w.N} pulls the cap off a pen with ${w.their} teeth. "Somewhere only you'll know about," ${w.they} say${w.s}. "Or somewhere everybody will. You pick."`, go: w => `The nib is cold, and ${w.they} ${w.is} writing slowly on purpose. You try to work out the words by feel. "Stop wriggling," says ${w.N}. "You'll make me misspell it."`, on: 'Hold still', after: w => `In the morning there's a word on your hip in somebody else's handwriting. You button up over it, and carry it around all day.`, mark: 1 },
  cross: { ask: w => `${w.N} holds the wardrobe door open, and looks from it to you. "Go on, then," ${w.they} say${w.s}. "Show me. Take as long as you like."`, go: w => `You come out before you've lost your nerve. ${w.N} doesn't say anything for a second. Then ${w.they} make${w.s} a little circle with one finger: turn around. You turn around. "There you are," ${w.they} say${w.s}.`, on: 'Walk over there like you own the place', after: w => `Much later, ${w.they} hang${w.s} everything up for you, properly, on the good hangers. "These stay here," says ${w.N}. "So you've got no excuse."` }
};
PASSAGES.Play = () => {
  if (State.variables.play?.kink === 'struggle') { const id = State.variables.play.who; delete State.variables.play; startStruggle(id); return PASSAGES.Struggle(); }
  const v = State.variables, q = v.play, p = q && all.people[q.who], P = q && PLAY[q.kink]; if (!p || !P) return link('Go on', 'Play', () => { delete v.play; place = 'Street'; });
  const w = who(p), home = 'with:' + p.id, go = (label, f) => link(label, 'Play', f) + '\n', out = text => { delete v.play; setup.say(text); place = home; };
  if (!q.beat) return `${P.ask(w)}\nYou've agreed on a word, and it's "lamplighter". If either of you says it, everything stops, and nobody has to explain.\n`
    + go('Say yes', () => { q.beat = 1; }) + go('Say yes, but gently', () => { q.beat = 1; q.gentle = 1; }) + go('Not tonight', () => { like(p.id, 1); out(`"Not tonight," you say, and ${w.they} put${w.s} the kettle on instead. That's nice too.`); });
  return `${P.go(w)}\n` + (q.gentle ? `${w.They} check${w.s} in more than ${w.they} need${w.s} to. You like that ${w.they} do${w.es}.\n` : '') + go(P.on, () => {
    const d = { kink: q.kink, gentle: q.gentle }; setNpc(p.id, { play: setup.day() }); delete v.play; place = home;
    if (['watched', 'tease', 'dress'].includes(d.kink)) return playDone(p, d, 60); startClose({ who: p.id, then: 'play', back: home, data: d, heat: 30, ease: Math.round(limit(52 + liking(p.id) * .3 + (d.gentle ? 10 : 0), 30, 90)) });
  }) + (q.gentle ? '' : go('Ask to slow down', () => { q.gentle = 1; setup.say(`"Slower?" says ${w.N}. "Slower's good." It is.`); })) + go('Say the word', () => { like(p.id, 3); addStress(-5); setNpc(p.id, { play: setup.day() }); out(`"Lamplighter," you say, and it all just stops. ${w.N} gets you a blanket and a glass of water, and doesn't ask. "Thank you for saying it," ${w.they} tell${w.s} you, after a while.`); });
};

function playDone(p, d, q) {
  const v = State.variables, k = d.kink, g = d.gentle, P = PLAY[k], w = who(p); v.withWho = p.id; v.lastPlay = { who: p.id, kink: k }; if (!setup.pass(2)) return; setNpc(p.id, { seen: v.minutes });
  like(p.id, 3 + q * .05); setup.add('energy', -6); addDesire(k === 'tease' ? 25 : g ? -40 : -60); addStress((g ? -7 : -3) - q * .06); thrill(k, 14, 0, 8); if (P.mark && !markOn('hips', 'writing')) addMark('hips', 'writing', ['mine', 'good', 'ask me', 'Tuesday'][random(0, 3)]);
  setup.say(P.after(w)); v.pendMoment = 'play';
}

/* ---------- made over: a game with orders in it ---------- */
const overName = () => esc(State.variables.overName || '');
const ORDERS = [
  { n: 1, wear: ['laceund1'], order: w => `There's something in tissue paper on your side of the bed. "You'll wear those today," says ${w.N}, not looking up from the paper. "Under everything. Nobody'll know but me."`, seen: w => `${w.They} hook${w.s} one finger in your waistband, look${w.s}, and let${w.s} go. "Good," ${w.they} say${w.s}. "All day? Good."` },
  { n: 1, wear: ['laceund1', 'softbra1', 'stock1'], order: w => `"One thing was easy," says ${w.N}. "Today it's a set." ${w.They} ${w.has} ironed them. You didn't know you could iron those.`, seen: w => `${w.They} make${w.s} you roll up one trouser leg to prove it. "Straight seams," ${w.they} say${w.s}. "Somebody's been practicing."` },
  { n: 2, makeup: true, order: w => `${w.N} pats the stool in front of the mirror. "Sit. Chin up. If you move, we start again." ${w.They} ${w.has} the brushes laid out like a surgeon.`, seen: w => `${w.They} tilt${w.s} your chin to the lamp. "I'm very good at this," ${w.they} say${w.s}, and then, quieter: "You're very pretty. Shut up. You are."` },
  { n: 2, wear: ['blouse1', 'pleat1', 'mary1'], order: w => `Blouse, skirt, shoes with a strap. They're hanging on the back of the door, and your own clothes are nowhere to be seen. "In the wash," says ${w.N}, smiling. They're folded on the chair behind you, where you can both see them.`, seen: w => `"Walk to the window and back," says ${w.N}. You do it. "Smaller steps." You do it again. ${w.They} clap${w.s}, twice.` },
  { n: 2, wear: ['wig1', 'dress1', 'heels1'], makeup: true, order: w => `"All of it, today," says ${w.N}. The dress, the heels, the hair on its stand. "And you'll answer to ${overName() ? `'${overName()}'` : 'whatever I call you'}." ${w.They} hold${w.s} up the zip. "Well?"`, seen: w => `${w.N} walks all the way around you. "${overName() || 'Darling'}," ${w.they} say${w.s}, trying it out, and you turn your head before you've thought about it. You both notice.` },
  { n: 3, wear: ['wig1', 'dress1', 'heels1'], makeup: true, order: w => `"Get your coat," says ${w.N}. "No, leave it. I want them to see you. We've got a table at eight, and I've booked it under ${overName() ? `'${overName()}'` : 'your other name'}."`, seen: w => `The waiter says "This way, miss," and holds your chair. ${w.N} watches you over the menu for the entire evening, and never once looks at the food.`, out: 1 }
];
const orderNow = m => ORDERS.map((o, i) => [o, i]).filter(([o]) => o.n <= m.limit);
const dressedAs = o => (o.wear || []).every(wearing) && (!o.makeup || madeUp());
function makeoverTalk(p, go) {
  const v = State.variables, n = npc(p.id), m = v.makeover, w = who(p), day = setup.day(); if (!n.dating || !kinkLevel('femme') || !n.kinkSaid?.femme || !p.kinks.femme) return '';
  if (!m) return go(`Ask ${w.them} to make you over`, () => { v.makeAsk = p.id; }) + (v.makeAsk === p.id ? `<div class="intent">"So here's the game," says ${w.N}. "I give the orders. You say you couldn't possibly. Then you do it. And if you mean no, you say 'not today', and I'll put it all away and never mention it. How far do we go?"</div>\n` + [[1, 'Only things nobody can see'], [2, 'Everything, but not on purpose in public'], [3, 'Everything, and out on the town']].map(([l, t]) => go(t, () => { delete v.makeAsk; v.makeover = { who: p.id, limit: l, stage: 0, day: 0 }; like(p.id, 6); addDesire(8); setup.say(`You shake on it, very seriously. "I'd never agree to this," you say. "No," says ${w.N}. "Of course not."`); })).join('') + go('Think about it some more', () => { delete v.makeAsk; }) : '');
  if (m.who !== p.id) return '';
  const list = orderNow(m), o = m.task != null && ORDERS[m.task]; let t = '<h2>The game</h2>\n';
  if (o) {
    if (dressedAs(o) && v.minutes >= m.since + (o.out ? 0 : 180)) t += go(o.out ? 'Go to dinner, exactly like this (2 hr)' : `Let ${w.them} see that you did as you were told`, () => { m.task = null; m.stage = Math.max(m.stage, ORDERS.indexOf(o) + 1); m.done = (m.done || 0) + 1; if (o.out && !setup.pass(2)) return; like(p.id, 7); addStress(-8); addDesire(10); thrill('femme', 12, 6, 8); setup.say(o.seen(w)); v.lastPlay = { who: p.id, kink: 'femme' }; v.withWho = p.id; v.pendMoment = 'madeover'; });
    else t += dressedAs(o) ? `"Not yet," says ${w.N}. "Keep it on a few hours. Go about your day."\n` : `You're not wearing it any more. ${w.N} raises one eyebrow, and leaves it at that.\n` + go('Put it back on', () => dressMe(o));
    t += go('"Not today," you say, and mean it', () => { m.task = null; m.day = day; addStress(-3); setup.say(`${w.They} nod${w.s} at once, and the voice ${w.they} give${w.s} orders in goes away. "Course. Do you want your jumper?"`); });
  } else if (m.day !== day || god()) {
    const next = list.find(([, i]) => i >= m.stage) || list[random(0, list.length - 1)], [x, i] = [ORDERS[m.offer ?? next[1]], m.offer ?? next[1]];
    if (m.offer == null) t += go(`See what ${w.they} ${w.has} planned for you`, () => { m.offer = next[1]; });
    else {
      const yes = text => { delete m.offer; m.day = day; m.task = i; m.since = v.minutes; dressMe(x); thrill('femme', 4, 8, 3); setup.say(text); };
      t += `<div class="intent">${x.order(w)}</div>\n` + go('"I couldn\'t possibly," you say, and do it', () => { like(p.id, 2); yes([`"You could," says ${w.N}. You could. You put up exactly as much of a fight as it takes to be fun.`, `"It wasn't a question," says ${w.N}, with ${w.their} eyes shining. You sigh as loudly as you can, and hold out your arms.`, `You list six excellent reasons. ${w.N} listens to all of them, nodding, and does up your buttons.`][random(0, 2)]); })
        + go('Do it without a word', () => yes(`${w.N} looks a little surprised, and then very pleased.`)) + go('"Not today," you say, and mean it', () => { delete m.offer; m.day = day; addStress(-3); setup.say(`"Not today," ${w.they} say${w.s}, and it's all back in the drawer before you've finished feeling bad about it. "Tea?"`); });
    }
  } else t += 'Nothing more today.\n';
  t += m.limit < 3 ? go('Say you\'d go further than you agreed', () => { m.limit++; delete m.offer; setup.say(`"Oh, would you," says ${w.N}.`); }) : ''; t += m.limit > 1 ? go('Ask to keep it smaller', () => { m.limit--; delete m.offer; if (ORDERS[m.task]?.n > m.limit) m.task = null; setup.say(`"Done," says ${w.N}. "Your game too."`); }) : '';
  return t + go('Stop playing', () => { delete v.makeover; like(p.id, 1); setup.say(`"All right," says ${w.N}, and kiss${w.es} you on the forehead. "It was a good game." The clothes are yours to keep.`); });
}
function dressMe(o) { const v = State.variables; for (const id of o.wear || []) { if (wearing(id)) continue; if (!carrying(id)) { if (v.wardrobe?.[id]) hang(id, -1); giveItem(id, 1); } wearItem(id); } if (o.makeup) v.madeUp = v.minutes + 12 * 60; }

/* ---------- clients who ask ---------- */
const CLIENT_KINKS = { tease: '"Could you make me wait for it?" they ask.', charge: '"Would you tell me what to do?" they ask, to their shoes.', yield: '"I\'d like to be the one giving the orders. Politely," they add.', praise: '"This is stupid," they say. "I\'d just like to tell you how lovely you are. For quite a long time."', dress: '"Would you keep all of that on?" they ask. "It\'s so nice."', cross: '"You look wonderful in that," they say. "Would you leave it on?"' };
const clientKink = () => { const k = Object.keys(CLIENT_KINKS).filter(x => kinkLevel(x) && (x !== 'cross' || crossPieces().length)); return k.length && random(1, 100) <= 26 ? k[random(0, k.length - 1)] : ''; };

/* ---------- Odette and the mirror ---------- */
const mirrorTalk = go => (kinkLevel('cross') || kinkLevel('femme')) && !madeUp() ? go('Ask Odette to do your face (30 min)', () => { const v = State.variables; if (!setup.pass(.5)) return; v.madeUp = v.minutes + 12 * 60; like('odette1', 3); addStress(-5); thrill('cross', 4, 2, 3); setup.say([`"Look up," says Odette. "I've done this for bankers, sailors, and one bishop. Everybody blinks. Don't blink."`, `She turns you to the mirror by the shoulders, and doesn't say anything. She doesn't have to.`, `"Whoever you are tonight," says Odette, doing the last corner, "stand up straight when you're them."`][random(0, 2)]); }) : '';
