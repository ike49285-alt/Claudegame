/* =====================================================================
   DANCING: a set goes on for as long as the player wants. Each move takes one minute, tips land as it goes, the room's taste keeps changing, and things happen.
   v.show = { at, crowd, want, wantFor, n, last, run, off, seen, tips, cut, ev, evs, quiet }
   v.dances = { night, n } minutes danced tonight   v.fans = 0-100, how many people come to see the player   v.priv = a private dance { pay, mood, n, off, ev, ruled }
   Nothing here is explicit. The player sets the limit, can always say no without losing anything, and can stop at any point. Nobody gets to touch them.
   ===================================================================== */
const DANCE = { step: 1 / 60, share: .4, pay: .092, fresh: 15, stale: .048, floor: .1, interrupt: 16, scene: 8, bored: 4, keep: 5, privates: 2, privPay: 17, privLen: 9 };   // share: how much of a move's cost and reward each minute carries
const VENUES = {
  club: { name: 'Marigold House', back: 'Club', when: 'late', cut: () => NIGHT.clubCut, rate: .78, layers: true, start: 4 },
  bar: { name: 'The Lantern', back: 'place:bar1', when: 'late', cut: () => 0, rate: .62, start: 8 },
  busk: { name: 'the street', back: 'Street', when: 'day', cut: () => 0, rate: .42, start: 2 }
};
/* What the room is in the mood for. The player reads it from the clue. */
const TASTES = {
  slow: { club: 'Conversations have gone low. Somebody has turned their lamp down.', bar: 'It\'s got late in here. People are leaning on each other.', busk: 'People are walking slower than usual, with nowhere to be.' },
  fast: { club: 'Feet are tapping under every table.', bar: 'They\'re banging glasses on the bar in time.', busk: 'Somebody has started clapping along, nearly on the beat.' },
  close: { club: 'The front row has pulled its chairs in.', bar: 'The stools have all turned round to face you.', busk: 'A few of them have stepped off the curb to see your face.' }
};
const danceNight = () => Math.floor((State.variables.minutes - 360) / 1440);
const minutesTonight = () => { const d = State.variables.dances; return d && d.night === danceNight() ? d.n : 0; };
const freshness = () => limit(1 - Math.max(0, minutesTonight() - DANCE.fresh) * DANCE.stale, DANCE.floor, 1);
const SHOW_ORDER = ['hat', 'glasses', 'outer', 'shoes', 'legs', 'upper', 'lower', 'underupper', 'underlower'], LIMITS = { under: ['Stop at underwear'], top: ['Stop at the last layer'], all: ['No limit'] };
/* The next layer that can come off. The limit is about what would be left on, so with no underwear on, the clothes over it stay. */
const stays = (slot, off) => {
  const lim = State.variables.showLimit || 'under', on = k => !!worn(k) && !off.includes(k), bottom = slot === 'lower' || (slot === 'upper' && worn('upper').full); if (lim === 'all') return false;
  if (slot === 'underlower') return true; if (slot === 'underupper') return lim === 'under';
  return (bottom && !on('underlower') && !(slot === 'upper' && on('lower')) && !(slot === 'lower' && worn('upper')?.full && on('upper'))) || (slot === 'upper' && lim === 'under' && !on('underupper'));
};
const offLeft = off => SHOW_ORDER.filter(k => worn(k) && !off.includes(k)), offNext = off => offLeft(off).find(k => !stays(k, off)), offPast = off => offLeft(off)[0];
const lockShows = off => !!lockItem() && !['lower', 'underlower'].some(s => worn(s) && !off.includes(s)) && (off.includes('lower') || off.includes('underlower') || off.includes('upper'));
const newTaste = s => { const k = Object.keys(TASTES).filter(t => t !== s.want); s.want = k[random(0, k.length - 1)]; s.wantFor = random(4, 9); };
const appeal = at => at === 'busk' ? (looks() + skill('charm')) / 2 : (looks() + allure()) / 2;

function startShow(at) {
  const v = State.variables, V = VENUES[at], change = at === 'club' && v.outfits?.stage && !sameClothes(v.outfits.stage); if (change) changeInto(v.outfits.stage); if (change) thrill('dress', 3, 1, 1);
  v.show = { at, crowd: Math.round(limit(V.start + appeal(at) * .2 + skill('dance') * .1 + (v.fans || 0) * .15, 0, 45)), n: 0, off: [], seen: [], evs: [], tips: 0, quiet: 1 }; newTaste(v.show);
  setup.say(at === 'club' ? (change ? 'You change into your stage outfit. ' : '') + '"Next up," says Odette into the microphone, and then something kind about you that isn\'t quite true.' : at === 'bar' ? 'The owner moves two glasses and a bowl of nuts. That\'s your stage: nine feet of bar, a bit sticky.' : 'You put a tin down on the pavement with your own two quarters in it, so it doesn\'t look lonely.');
  place = 'Stage';
}
function endShow(text, hush) {
  const v = State.variables, s = v.show; if (!s) return; const V = VENUES[s.at], tips = Math.round(s.tips), cut = Math.round(tips * V.cut());
  delete v.show; place = V.back; if (!s.n) { setup.say(text || 'You change your mind, and step back down.'); return; }
  v.danced = setup.day(); setup.earn(tips - cut); addStress(s.crowd > 60 ? -6 : s.crowd < 25 ? 4 : 0); if (s.at !== 'busk') { addRep(1); for (const p of partners()) hearsay(p, 5); }
  v.fans = limit((v.fans || 0) + (s.crowd - 40) / 30 * Math.min(1, s.n / 15) * (s.at === 'club' ? 1 : .4));
  setup.say(`${text ? text + ' ' : ''}${hush ? '' : s.crowd > 75 ? 'They\'re on their feet.' : s.crowd > 45 ? 'It\'s a good, warm sort of clapping.' : 'Somebody claps. Somebody else joins in, to be kind.'}${hush ? '' : ' '}${s.n} minute${s.n === 1 ? '' : 's'}, ${cashText(tips)}${cut ? `, and ${cashText(cut)} of it to the house` : ''}.`);
  if (s.off.length) learn('bold', s.off.length * .25); if (s.n >= 5) { if (s.crowd > 55) thrill('watched', 7, 5, 3); if (s.crowd > 75) thrill('praise', 6, 2, 2); if (crossPieces().length) thrill('cross', 4, 2, 2); }
  if (s.at === 'club') { if (v.priv?.night === danceNight() && !v.priv.n && !v.collapsed) place = 'Private'; else v.pendMoment = 'stage'; }
}
/* One minute. */
function beat(kind, text, crowd, energy, boost = 1) {
  const v = State.variables, s = v.show, V = VENUES[s.at], hit = s.want === kind, S = DANCE.share; s.run = s.last === kind ? (s.run || 1) + 1 : 1; s.last = kind;
  if (s.run > DANCE.bored && MOVES[kind]) { crowd -= 2 * (s.run - DANCE.bored); text += ' You\'ve done a lot of this. They\'ve noticed.'; } else if (hit && crowd > 0) { crowd += 4; if (s.run === 1) text += ' It\'s exactly what they wanted.'; }
  s.crowd = Math.round(limit(s.crowd + crowd - 2)); s.n++; setup.add('energy', energy * S);
  const busy = s.at === 'busk' ? 1 : weekday() > 3 && weekday() < 6 ? 1.25 : 1, worth = kind === 'rest' ? 0 : s.crowd * DANCE.pay * (.4 + skill('dance') / 260 + appeal(s.at) / 170) * V.rate * busy * freshness() * boost * S * random(40, 160) / 100;
  const tip = Math.floor(worth + random(0, 99) / 100);                                  // whole dollars, so some minutes bring nothing
  s.tips += tip; s.lastTip = tip; learn('dance', (.12 + s.crowd / 500) * freshness() * S); train(.1 * S); if (s.at !== 'busk') addDesire((kind === 'close' ? 2 : .8) * S);
  v.dances = { night: danceNight(), n: minutesTonight() + 1 };
  setup.say(text + (tip ? ` ${cashText(tip)}.` : ''));
  if (!setup.pass(DANCE.step)) return endShow('The lights go soft at the edges, and then the floor comes up.', true);
  if (!isTime(V.when) && !god()) return endShow(s.at === 'busk' ? 'It\'s getting dark, and the street is emptying.' : 'That\'s the last song of the night.');
  if (v.energy < 6 && !god()) return endShow('Your legs have made the decision for you.');
  if (--s.wantFor <= 0) newTaste(s);
  if (s.quiet > 0) s.quiet--; else if (random(1, 100) <= DANCE.interrupt) { const k = pickTurn(s); if (k) { s.ev = k; s.evs = [...s.evs, k].slice(-5); s.quiet = 3; return; } }
  if (s.at !== 'busk' && random(1, 100) <= DANCE.scene) v.pendMoment = 'onstage';
}
/* The three ways to dance, as they come out for one minute. */
function dance(kind) {
  const s = State.variables.show, d = skill('dance') / 100, [, good, bad] = MOVES[kind][s.at], line = l => { const k = l.filter(t => t !== s.line); return s.line = k[random(0, k.length - 1)]; };
  if (kind === 'slow') return beat(kind, line(good), 3 + d * 2.5, -4);
  if (kind === 'fast') return lucky(50, 'dance') ? beat(kind, line(good), 6 + d * 2.5, -7) : beat(kind, line(bad), -5, -7);
  learn('charm', .3 * DANCE.share); beat(kind, line(good), 2 + skill('charm') * .04, -4);
}
/* The same again, until the room changes its mind, gets bored, or something happens. */
function keepGoing() {
  const v = State.variables, s = v.show, kind = s.last, want = s.want, was = v.msg || ''; let n = 0, tips = 0;
  do { v.msg = ''; dance(kind); n++; tips += s.lastTip; } while (v.show && !s.ev && !v.pendMoment && s.want === want && n < DANCE.keep && s.run < DANCE.bored);
  const last = v.show ? '' : v.msg; v.msg = was; setup.say(last || `You keep that up for ${n === 1 ? 'a minute' : n + ' minutes'}. ${tips ? cashText(tips) + '.' : 'Nobody reaches for their pocket.'}`);
}

/* ---------- things that happen during a set ---------- */
/* Tips from the crowd shrink as the night goes on. `exact` is for money the text names. */
const bump = (crowd, tip, text, exact) => { const s = State.variables.show; s.crowd = Math.round(limit(s.crowd + crowd)); tip = tip > 0 ? Math.max(1, Math.round(tip * (.3 + .7 * freshness()) * (exact ? 1 : .6))) : 0; s.tips += tip; delete s.ev; setup.say(text + (tip > 0 ? ` ${cashText(tip)}.` : '')); };
const lucky = (risk, trait) => god() || random(1, 100) > helped({ risk, trait });
const inRoom = () => partners()[0];
const onlooker = () => { const p = inRoom(), [, they, them, their] = called(p); return { p, they, them, their, They: they[0].toUpperCase() + they.slice(1), s: p.pro === 'they' ? '' : 's' }; };
const TURNS = {
  note: { at: ['club', 'bar'], text: () => 'Somebody at the front is holding up a folded note, and looking pleased with himself.', does: () => [
    ['Take it with your teeth (dancing helps)', () => lucky(45, 'dance') ? bump(10, 20, 'You take it on the turn, without slowing down. The table roars.') : bump(-4, 10, 'You miss, laugh, and take it by hand like anybody would.')],
    ['Point at the edge of the stage', () => bump(2, random(8, 20), 'He puts it down where you\'re pointing. Most of them do, if you just expect it.')],
    ['Dance right past it', () => bump(5, random(0, 1) * 12, 'You don\'t even look. Every other hand in the room goes to its pocket to see if they can do better.')]] },
  heckler: { at: ['club', 'bar', 'busk'], text: s => s.at === 'busk' ? '"Get a job!" shouts a man in a van, stopped at the light.' : '"My gran moves better than that!" says somebody at the back, to his own table, for the whole room.', does: s => [
    ['Answer him (charm helps)', () => { learn('charm', .8); lucky(50, 'charm') ? bump(13, s.at === 'busk' ? 2 : 6, s.at === 'busk' ? '"I\'m at it!" you shout back. "Where are you meant to be?" The light goes green on the laughter.' : '"Bring her Thursday," you say. "We\'re short." The room is yours, and his table is laughing hardest.') : (addStress(4), bump(-7, 0, 'It comes out a second too late, and a bit too loud.')); }],
    ['Dance better, at him (dancing helps)', () => lucky(55, 'dance') ? bump(11, 5, 'You give him the hardest thing you know, and hold the end of it. He finds something to look at in his glass.') : (addStress(3), bump(-6, 0, 'You reach for the hard one, and it isn\'t there tonight.'))],
    ['Let it go by', () => { addStress(1); bump(-2, 0, 'It goes past you and hits the wall. The next bar starts anyway.'); }]] },
  climber: { at: ['club', 'bar'], text: s => s.at === 'club' ? 'A man has one knee on the stage. He thinks he\'s part of this now.' : 'Someone is trying to get up on the bar with you, and has got as far as his elbows.', does: s => [
    [s.at === 'club' ? 'Step back and let the door deal with him' : 'Step back and look at the owner', () => bump(-3, 0, s.at === 'club' ? 'The very large man from the door is just suddenly there. "This way, sir." It takes four seconds.' : 'The owner takes him by the belt, like a suitcase.')],
    ['Turn him into part of the act (charm helps)', () => { learn('charm', .8); lucky(58, 'charm') ? bump(16, 8, 'You take his hat, put it on, and point him back to his seat. He goes, delighted, to applause.') : (addStress(6), bump(-9, 0, 'He thinks you mean it. It takes two people to explain that you don\'t.')); }],
    ['Put a foot on his shoulder and push (brawling helps)', () => { learn('brawl', .5); if (lucky(50, 'brawl')) return bump(9, 4, 'He sits down on the floor, very surprised. Someone starts a cheer.'); if (s.at === 'bar') { endShow('He comes up swinging.', true); State.variables.pend = 'drunk1'; return; } addStress(5); bump(-8, 0, 'He grabs for the edge and takes the tablecloth with him. The door gets there before he\'s up.'); }]] },
  request: { at: ['club'], ok: s => !offNext(s.off) && !!offPast(s.off), text: s => `Someone lays a neat fan of notes on the boards, and looks at the last things you've got on. That's past where you said you'd stop.`, does: s => [
    ['Shake your head, and smile', () => { thrill('charge', 4, 0, 2); bump(3, 0, 'You wag one finger. The room laughs, the notes go back in the wallet, and nobody thinks less of you.'); }],
    ['Say you\'ll think about it for double', () => { learn('charm', .5); lucky(55, 'charm') ? bump(6, 12, 'He laughs, and leaves a few for the nerve of it.') : bump(-2, 0, 'He takes the notes back, one at a time.'); }],
    ['Decide you want to, just for tonight', () => { const x = offPast(s.off); if (x) { s.off.push(x); s.seen.push(x); } addDesire(4); bump(14, 25, 'It\'s your idea by the time you do it. You make sure they can tell.', true); }]] },
  admirer: { at: ['club'], ok: () => { const v = State.variables; return !v.priv || v.priv.night !== danceNight() || (v.priv.n && v.priv.count < DANCE.privates); }, text: () => { const x = State.variables.show; x.pay = x.pay || Math.round(DANCE.privPay * (.6 + appeal('club') / 130 + skill('dance') / 250)); return `Odette catches your eye from the bar, and tips her head at a quiet table. She holds up fingers: a private dance, three songs, ten minutes, ${cashText(x.pay)}, tips on top. She raises her eyebrows. It's a question.`; }, does: s => [
    ['Nod: after this set', () => { const v = State.variables, count = v.priv?.night === danceNight() ? v.priv.count : 0; v.priv = { night: danceNight(), count: count + 1, pay: s.pay, mood: 35, n: 0, off: [] }; delete s.pay; bump(2, 0, 'Odette writes it down. The quiet table orders another drink and sits up straighter.'); }],
    ['Shake your head', () => { delete s.pay; bump(0, 5, 'Odette goes over and says something kind. The table nods, and leaves a five on the stage on the way to the bar.', true); }]] },
  slip: { at: ['club', 'bar', 'busk'], text: s => worn('shoes') && !s.off.includes('shoes') ? 'Something goes in your shoe. The heel, or your ankle, but something.' : 'The floor is wet just there, and you find out all at once.', does: s => [
    ['Make it a step (dancing helps)', () => lucky(52, 'dance') ? bump(9, 4, 'You go all the way down with it, and come up on the beat. You\'ll have to remember how you did that.') : (State.variables.hurt = limit(hurt() + 4), bump(-6, 0, 'You nearly get away with it. Your knee doesn\'t.'))],
    ['Stop, and laugh with them', () => bump(1, 2, 'You hold up a hand, find your feet, and bow. They like you for it.')]] },
  duet: { at: ['club'], text: () => 'The dancer with the grey plait steps up from the side, one hand out. "Room for two?" she says, not moving her lips.', does: () => [
    ['Take her hand', () => { learn('dance', .5); lucky(42, 'dance') ? bump(18, 9, 'She leads, and then, without telling you, she lets you. Half of what lands is hers. It\'s still more.') : bump(4, 3, 'You\'re half a beat behind her the whole way. She makes it look like the plan.'); }],
    ['Give her the stage for a song', () => { setup.add('energy', 6); learn('dance', .8); bump(-3, 0, 'You sit on the piano and watch her feet, and get your breath back.'); }]] },
  lock: { at: ['club'], ok: s => lockShows(s.off) && !s.lockSeen, text: () => 'The light catches the lock. You can hear the exact moment the front row works out what it is.', does: s => [
    ['Let them look', () => { s.lockSeen = 1; addDesire(8); const p = holder(); if (p && npc(p.id).knows_ && workMood(p) === 'into') like(p.id, 2); bump(15, 10, `${p ? '"Who\'s got the key?" somebody calls. "Not you," you say.' : 'You touch one finger to your lips.'} They love it.`); }],
    ['Turn, and keep it to yourself', () => { s.lockSeen = 1; bump(1, 3, 'You turn your hip out of the light. Let them wonder.'); }]] },
  partner: { at: ['club', 'bar'], ok: s => !!inRoom() && !s.partner, text: () => { const { p, They, s } = onlooker(); return `Someone has come in and stopped by the door. It's ${esc(p.name)}. ${npc(p.id).knows_ ? `${They} knew you'd be here. ${They} find${s} a wall to lean on.` : `${They} didn't know about this. ${They} do${p.pro === 'they' ? '' : 'es'} now.`}`; }, does: s => { const o = onlooker(), knew = npc(o.p.id).knows_, hurtBy = workMood(o.p) === 'hurt'; return [
    [`Dance this one for ${o.them}`, () => { s.partner = 1; setNpc(o.p.id, { knows_: 1 }); addDesire(5); if (knew || !hurtBy) { like(o.p.id, knew ? 5 : 2); return bump(12, 5, `You look at one person for the length of a song. The room can tell, and doesn't mind being left out.${knew ? '' : ` ${o.They} stay${o.s} to the end of it.`}`); } like(o.p.id, -7); addStress(4); bump(6, 3, `${o.They} watch${o.p.pro === 'they' ? '' : 'es'} all of it, with ${o.their} coat still on. Then the door swings, and there's nobody there.`); }],
    ['Carry on as if you haven\'t seen', () => { s.partner = 1; if (!knew) { setNpc(o.p.id, { knows_: 1 }); like(o.p.id, hurtBy ? -12 : -5); addStress(4); } bump(-2, 0, knew ? `${o.They} lift${o.s} a glass anyway.` : `${o.They} saw you see ${o.them}.`); }],
    ['Stop, and go over', () => { setNpc(o.p.id, { knows_: 1 }); if (!knew) like(o.p.id, hurtBy ? -4 : 3); else like(o.p.id, 3); endShow(knew ? `You climb down in the middle of the song and kiss ${o.them} hello.` : `You climb down in the middle of the song, and tell ${o.them} all of it, by the coats.`, true); }]]; } },
  rain: { at: ['busk'], text: () => 'It starts to rain, the fat, slow kind.', does: () => [
    ['Dance in it (dancing helps)', () => { setup.add('hygiene', -6); lucky(48, 'dance') ? bump(20, 5, 'Umbrellas go up in a ring around you, and nobody leaves.') : bump(-10, 1, 'You\'re very wet, and so is the tin.'); }],
    ['Pack up', () => endShow('You run for a doorway with the tin under your coat.', true)]] },
  officer: { at: ['busk'], text: () => 'A patrol officer has stopped to watch, with his thumbs in his belt. "Got a permit for that?"', does: () => [
    ['Hold out a hand and ask him to dance (charm helps)', () => { learn('charm', 1); lucky(62, 'charm') ? bump(22, 6, 'Four stiff steps and a turn. "I never saw you," he says, bright red, to the biggest crowd you\'ve had all day.') : endShow('"Pack it up," he says. He doesn\'t take the tin, at least.', true); }],
    ['Say you were just finishing', () => endShow('"Good," he says, and waits until you have.', true)]] },
  couple: { at: ['busk'], text: () => 'An old couple have put their shopping down. He\'s looking at her. She\'s looking at your feet.', does: () => [
    ['Slow down, and make room for them', () => { addStress(-6); bump(14, 5, 'They\'ve done this one before, a long time ago, in better shoes. Everybody on the street stops.'); }],
    ['Show her the step', () => { learn('charm', .6); bump(8, 3, 'She has it in two tries. "Forty years I\'ve been doing it wrong," she tells him.'); }]] },
  busker: { at: ['busk'], text: () => 'A man with an accordion has set up across the road. He looks over, and lifts his eyebrows.', does: () => [
    ['Nod him over, and split it', () => { learn('dance', .8); bump(16, 3, 'You\'ve got a band now. He knows every tune ever written, and two good ones.'); }],
    ['Try to outdo him (dancing helps)', () => lucky(55, 'dance') ? bump(12, 6, 'He takes his cap off to you, in the end, and puts something in your tin.') : bump(-12, 0, 'They drift across the road, one by one. He\'s very good.')]] }
};
const pickTurn = s => { const k = Object.keys(TURNS).filter(k => TURNS[k].at.includes(s.at) && !s.evs.includes(k) && (!TURNS[k].ok || TURNS[k].ok(s))); return k[random(0, k.length - 1)]; };

/* ---------- the stage ---------- */
const meter = (name, word, n) => `<div class="bars wide duel"><section><div><span>${name}</span><span>${word}</span></div><i><b style="width:${n}%"></b></i></section></div>\n`;
const MOVES = {
  slow: {
    club: ['Slow and low', ['You let them wait for it.', 'You take one whole verse to get from one end of the stage to the other.', 'You move like the music is something warm you\'re wading through.', 'Your shoulders say something, and your hips disagree.', 'You lean back until the lights are all you can see.']],
    bar: ['Something slow', ['You go the length of the bar as if it was a mile.', 'You step between the glasses without looking down.', 'You sit on the edge, cross your legs, and make that the whole show.', 'The jukebox skips. You wait for it, and so do they.']],
    busk: ['Something slow', ['You take up the whole pavement, a little at a time.', 'You turn so slowly that a pigeon stays where it is.', 'You draw a big, lazy circle with one toe, and dance around it.', 'You let your arms go wherever the wind is going.']] },
  fast: {
    club: ['Fast, on the pole (dancing helps)', ['The whole room goes round, and you\'re the only thing holding still.', 'You climb, let go with your hands, and hear somebody gasp.', 'Three turns, one hand, and you land without a sound.', 'You drop, and stop a foot from the floor.'], ['Your grip goes. You make it look like a choice, almost.', 'You run out of spin halfway round, and walk the rest.', 'The pole squeaks. It\'s a very loud squeak.']],
    bar: ['Fast, all footwork (dancing helps)', ['Every glass on the bar jumps, and none of them fall.', 'Your heels are louder than the jukebox, and in better time.', 'You kick a beer mat into the air and catch it.', 'The regulars pick up their drinks, just in case, and cheer.'], ['One glass goes. Then the other glass.', 'Your foot finds the bowl of nuts.', 'You lose the beat, and then the edge, and get both back late.']],
    busk: ['Fast, all footwork (dancing helps)', ['Your feet get ahead of you, and you let them.', 'You use the curb, the lamppost, and a very surprised bin.', 'You rattle out something so quick that a cyclist stops.', 'You jump the tin, both ways, without looking.'], ['You trip on the tin. A quarter goes down a drain.', 'You land in the one puddle.', 'The lamppost is closer than you thought.']] },
  close: {
    club: ['Pick one face, and dance for them (charm helps)', ['They forget they\'re holding a drink.', 'They look behind them, to check you mean them. You do.', 'You hold their eye until they smile first.', 'Their friends start nudging them. They don\'t notice.']],
    bar: ['Work along the stools (charm helps)', ['You take a sip of somebody\'s drink and give it back.', 'You straighten a stranger\'s collar with one toe.', 'You crouch down, whisper "hello," and move on to the next stool.', 'You borrow a pair of reading glasses, and return them to the wrong person.']],
    busk: ['Pull somebody in for a turn (charm helps)', ['She says no, no, no, and then she\'s dancing.', 'A courier gives you one full turn, parcel and all.', 'You bow to a man in a suit. He looks around, and bows back.', 'A very old woman leads. You let her.']] }
};
PASSAGES.Stage = () => {
  const v = State.variables, s = v.show; if (!s) return link('Go on', 'Club', () => { place = 'Club'; });
  if (!s.at) { s.at = 'club'; s.tips = 0; s.n = 0; s.seen = [...s.off]; s.evs = []; }            // a set saved before sets had no end
  if (!s.want) newTaste(s);
  const V = VENUES[s.at], go = (label, f) => link(label, 'Stage', () => { place = 'Stage'; f(); }) + '\n', f = freshness();
  const who = s.at === 'busk' ? 'The street' : 'The room';
  let o = meter(who, s.crowd < 25 ? (s.at === 'busk' ? 'Walking past' : 'Talking over you') : s.crowd < 50 ? 'Starting to look' : s.crowd < 75 ? 'Yours' : 'Holding its breath', s.crowd);
  o += `<p class="soft">${s.n ? `${s.n} minute${s.n === 1 ? '' : 's'} in` : 'The first few bars'}. ${s.at === 'busk' ? 'In the tin' : 'Tips so far'}: ${cashText(Math.round(s.tips))}. Energy ${Math.round(v.energy)}.${s.off.length ? ` Off: ${s.off.map(k => esc((worn(k)?.name || k).toLowerCase())).join(', ')}.` : ''}</p>`;
  if (s.ev && TURNS[s.ev]) { const t = TURNS[s.ev]; return o + `<div class="intent">${t.text(s)}</div>\n` + t.does(s).map(([l, g]) => go(l, g)).join(''); }
  o += `<div class="intent">${TASTES[s.want][s.at]}${f < .75 ? ` ${f < .45 ? 'They\'ve seen a lot of you tonight. The tips are drying up.' : 'You\'ve been up here a while, and it shows in the tips.'}` : ''}</div>\n`;
  for (const k of Object.keys(MOVES)) o += go(MOVES[k][s.at][0], () => dance(k));
  if (MOVES[s.last] && s.run < DANCE.bored) o += go(`Keep that up (up to ${DANCE.keep} min)`, keepGoing);
  if (V.layers) {
    const off = offNext(s.off);
    if (off) o += go(`Lose a layer: ${worn(off).name.toLowerCase()}`, () => { const again = s.seen.includes(off), x = worn(off); s.off.push(off); if (!again) s.seen.push(off); beat('layer', `${x.name}: you take your time about it, and it lands somewhere past the lights.`, again ? 1 : 5 + Math.max(0, x.allure || 0) * .3 + s.seen.length * .7 + skill('dance') * .03, -4, again ? 1 : 2); });
    else o += 'That\'s as far as you said you\'d go tonight.\n';
    if (s.off.length) o += go('Put something back on', () => { const x = s.off.pop(); beat('dress', `${worn(x)?.name || 'Something'}: you make putting it on look like the good part.`, 1, -2); });
  }
  o += go('Catch your breath', () => beat('rest', s.at === 'busk' ? 'You sit on the curb and count the tin, mostly for show.' : 'You lean, and let the music do some of it.', -2, 4));
  return o + go('Finish the set', () => endShow(s.n ? 'You take your bow.' : ''));
};
/* Where a set can start, apart from Marigold House. */
function danceDoor(at, dest) {
  const v = State.variables, V = VENUES[at]; if (!isTime(V.when) && !god()) return '';
  if (v.energy < 20 && !god()) return 'You\'re too tired to dance.\n';
  if (at === 'bar' && v.hygiene < 45 && !god()) return 'You\'d want to be cleaner before you got up on the bar.\n';
  return link(at === 'bar' ? 'Get up and dance on the bar' : 'Dance for change on the corner', dest, () => { startShow(at); v.goTo = 'Stage'; }) + '\n';
}

/* ---------- the dressing room ----------
   v.wardrobe = { item id: how many }   v.outfits = { stage, street } as { slot: item id }. Street is what the player came in wearing. Whatever is locked on stays put. */
const DRESS_SLOTS = () => Object.keys(SLOTS).filter(k => k && k !== 'genitals');
const outfitNow = () => Object.fromEntries(DRESS_SLOTS().filter(k => worn(k)).map(k => [k, wear()[k]]));
const sameClothes = o => DRESS_SLOTS().every(k => (all.items[o[k]] ? o[k] : '') === (worn(k) ? wear()[k] : ''));
const outfitText = o => DRESS_SLOTS().filter(k => all.items[o[k]]).map(k => esc(all.items[o[k]].name.toLowerCase())).join(', ') || 'nothing at all';
const setOutfit = (k, o) => { State.variables.outfits = { ...State.variables.outfits, [k]: o }; };
const hang = (id, n) => { const w = { ...State.variables.wardrobe }; w[id] = (w[id] || 0) + n; if (w[id] <= 0) delete w[id]; State.variables.wardrobe = w; };
/* Everything that comes off is hung up. Pieces come from the wardrobe, then the bag. */
function changeInto(o) {
  const v = State.variables, old = outfitNow(), on = { ...wear() }, lost = [];
  for (const k in old) { hang(old[k], 1); delete on[k]; }
  const take = id => { if (v.wardrobe[id]) hang(id, -1); else if (carrying(id)) giveItem(id, -1); else return false; return true; };
  for (const k of DRESS_SLOTS()) if (all.items[o[k]]) { if (take(o[k])) on[k] = o[k]; else { lost.push(all.items[o[k]].name.toLowerCase()); if (old[k] && !(k === 'lower' && all.items[on.upper]?.full) && take(old[k])) on[k] = old[k]; } }
  if (old.lower && !on.lower && !all.items[on.upper]?.full && take(old.lower)) on.lower = old.lower;         // never left without either
  v.wear = on; if (lost.length) setup.say(`You can't find your ${lost.join(' or your ')}.`);
}
function wearHere(id) { const was = outfitNow(); hang(id, -1); giveItem(id, 1); wearItem(id); if (!wearing(id)) { giveItem(id, -1); return hang(id, 1); } for (const k in was) if (wear()[k] !== was[k] && carrying(was[k])) { giveItem(was[k], -1); hang(was[k], 1); } }
/* Remember what the player walked in wearing, unless it's the stage outfit. */
const cameIn = () => { const o = State.variables.outfits; if (!o?.stage || !sameClothes(o.stage)) setOutfit('street', outfitNow()); };
/* The ways out of Marigold House: as you came, or as you are. */
function clubExits() {
  const o = State.variables.outfits?.street, out = (label, f, cls) => link(label, 'Street', () => { f(); setup.walk(); }, cls);
  return o && State.variables.club?.in && !sameClothes(o) ? out('Change back and leave', () => { changeInto(o); setup.say('You change back into what you came in.'); }, 'main') + '\n' + out('Leave dressed like this', () => {}) : out('Back to the street', () => {});
}
PASSAGES.Dressing = () => {
  const v = State.variables, go = (label, f) => link(label, 'Dressing', f) + '\n', w = v.wardrobe || {}, { stage, street } = v.outfits || {}, bag = bagList().filter(id => all.items[id].slot);
  let o = `A long mirror with half its bulbs, a rail, and a locker with your name on it, spelled nearly right. Nobody goes through anybody's things here.\nYou're wearing: ${outfitText(outfitNow())}.\n<h2>Outfits</h2>\n`;
  o += stage ? `Your stage outfit: ${outfitText(stage)}. You'll change into it when you go on.\n` : 'Put on what you want to dance in, then save it as your stage outfit. You\'ll change into it by yourself every time you go on.\n';
  if (stage && !sameClothes(stage)) o += go('Change into your stage outfit', () => changeInto(stage));
  if (street && !sameClothes(street)) o += go('Change back into what you came in', () => changeInto(street));
  if (!stage || !sameClothes(stage)) o += go('Save this as your stage outfit', () => { setOutfit('stage', outfitNow()); setup.say('Saved as your stage outfit.'); });
  if (!street || !sameClothes(street)) o += go('Save this as what you go home in', () => { setOutfit('street', outfitNow()); setup.say('Saved. That\'s what you\'ll change into when you leave.'); });
  if (stage) o += go('Forget the stage outfit', () => setOutfit('stage', undefined));
  o += mirrorTalk(go) + mendList(go);
  o += '<h2>On the rail</h2>\n' + (Object.keys(w).filter(id => all.items[id]).length ? '' : 'Nothing yet.\n');
  for (const id of Object.keys(w).filter(id => all.items[id])) o += `<div class="ev"><strong>${esc(all.items[id].name)}${w[id] > 1 ? ` x ${w[id]}` : ''}</strong>${clothesNote(all.items[id]) ? `<span class="soft">${clothesNote(all.items[id])}</span>` : ''}<div class="moves">${link('Put it on', 'Dressing', () => wearHere(id))}${link('Put it in your bag', 'Dressing', () => { hang(id, -1); giveItem(id, 1); })}</div></div>\n`;
  if (bag.length) { o += '<h2>In your bag</h2>\n' + (bag.length > 1 ? go('Hang up all of it', () => { for (const id of bag) { const n = carrying(id); giveItem(id, -n); hang(id, n); } }) : ''); for (const id of bag) o += go(`Hang up: ${itemName(id)}`, () => { giveItem(id, -1); hang(id, 1); }); }
  return o + link('Back to the house', 'Club', () => {});
};

/* ---------- a private dance ---------- */
PASSAGES.Private = () => {
  const v = State.variables, q = v.priv; if (!q || q.done) return link('Go on', 'Club', () => { place = 'Club'; });
  const go = (label, f) => link(label, 'Private', () => { place = 'Private'; f(); }) + '\n', d = skill('dance') / 100, off = offNext(q.off);
  const end = (text, paid) => { const tip = paid < 1 ? 0 : Math.round(q.pay * q.mood / 100 * random(20, 90) / 100), cut = Math.round((q.pay * paid + tip) * NIGHT.clubCut); q.n = Math.max(1, q.n); q.done = 1; setup.earn(Math.round(q.pay * paid) + tip - cut); place = 'Club'; for (const p of partners()) hearsay(p, 3); setup.say(`${text} ${cashText(Math.round(q.pay * paid) + tip)}, and ${cashText(cut)} of it to the house.`); if (paid === 1) v.pendMoment = 'private'; };
  const turn = (text, mood, energy, want) => {
    q.last = want; q.mood = limit(q.mood + mood * DANCE.share); q.n++; setup.add('energy', energy * DANCE.share); learn('dance', .15); addDesire(1.2); setup.say(text); if (!setup.pass(DANCE.step)) return end('You sit down, all at once.', 1);
    if (q.n < DANCE.privLen) { if (!q.ruled && q.n > 1 && random(1, 100) <= 8) q.ev = 1; return; }
    v.fans = limit((v.fans || 0) + q.mood / 90); if (tradeOn() && !whyNot() && (trade().tonight || 0) < NIGHT.perNight && q.mood > 55) { q.ask = 1; return; } end('The third song ends, and they clap, quietly, just the one of them.', 1);
  };
  let o = `A small room with a curtain, one good chair, and a bell by the door that Odette's man can hear from anywhere. The rule is painted on the wall: They dance. You sit.\n` + meter('Them', q.mood < 40 ? 'Shy' : q.mood < 70 ? 'Smiling' : 'Spellbound', q.mood);
  if (q.ask) return o + `<div class="intent">"Would you," they start, and look at the ceiling, meaning upstairs. "You can say no. I just thought I'd ask."</div>\n` + go('Say you\'ll talk about it at the bar', () => { end('You take the chair next to theirs, and name a price.', 1); delete v.pendMoment; newClient(true); Object.assign(v.client, { text: 'The one from the quiet table, from the good chair, still a bit pink.', kind: 'fine', hunch: false }); }) + go('Say no, and thank them for asking', () => end('"Worth a try," they say. They leave a bigger tip than they meant to.', 1));
  if (q.ev) return o + '<div class="intent">Their hand comes up off the arm of the chair, toward your hip. It hasn\'t got there.</div>\n'
    + go('"Hands," you say, and wait', () => { delete q.ev; q.ruled = 1; q.mood = limit(q.mood - 4); thrill('charge', 5, 2, 3); learn('charm', .5); setup.say('The hand goes straight back. "Sorry. Sorry." They sit on it, to be sure.'); })
    + go('Ring the bell', () => { addStress(2); end('The curtain moves before the bell has stopped. They pay in full, and leave by the back.', 1); delete v.pendMoment; });
  o += `<p class="soft">Song ${Math.floor(q.n / 3) + 1} of 3.</p>`;
  o += go('Take it slow', () => turn(['You\'ve got all the time there is, and only one person to spend it on.', 'You turn, slowly, and let them wonder if you\'ll turn back.', 'There\'s no hurry in you anywhere.'][random(0, 2)], q.last === 'slow' ? 3 : 10 + d * 12, -3, 'slow'));
  o += go('Talk to them while you dance (charm helps)', () => { learn('charm', .4); turn(['They tell you about their boat, or their divorce. You\'re not sure which. You nod in the right places.', 'You ask what they do. They tell you what they wish they did.', 'You make them laugh, and they look surprised to hear it.'][random(0, 2)], (q.last === 'talk' ? 2 : 8) + skill('charm') * .14, -2, 'talk'); });
  o += go('Dance closer', () => { addDesire(1.5); turn(['Close enough to hear them forget to breathe. Not one inch closer than you meant.', 'You lean in as if you\'re about to tell them something, and don\'t.', 'Both of their hands stay on the arms of the chair, and they\'re holding on.'][random(0, 2)], q.last === 'near' ? 3 : 9 + allure() * .1, -3, 'near'); });
  if (off) o += go(`Lose a layer: ${worn(off).name.toLowerCase()}`, () => { q.off.push(off); turn(`${worn(off).name}: over the back of their chair.`, 12, -2, 'layer'); });
  return o + go('End it here', () => end('You stop, and say that\'s all for tonight, and it is. Nobody argues.', Math.min(1, q.n / DANCE.privLen)));
};
