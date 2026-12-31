/* =====================================================================
   PEOPLE IN THE CITY: where they are, talking, gifts, dating.
   v.npc[id] = { chat, gift, flirt, favor: day last done, fact: how many told, dating, seen: minute, line }
   ===================================================================== */
const weekday = () => (setup.day() - 1) % 7, DAYNAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const isDay = d => d === 'all' || (d === 'end') === (weekday() > 4);
const whereIs = p => p.week.find(w => isTime(w.when) && isDay(w.days) && (w.place !== 'Room' || inHalls()))?.place || '';
const personAt = name => String(name).startsWith('with:') ? all.people[name.slice(5)] : null;
const npc = id => State.variables.npc?.[id] || {}, setNpc = (id, o) => { State.variables.npc = { ...State.variables.npc, [id]: { ...npc(id), ...o } }; };
const like = (id, n) => { State.variables.likes = { ...State.variables.likes, [id]: Math.max(-100, Math.min(100, liking(id) + (n > 0 ? warm(n) : n))) }; };
const mood = p => { const n = liking(p.id); return n < -14 ? 'cold' : n < 15 ? 'neutral' : n < 50 ? 'warm' : 'close'; };
const met = id => !!State.variables.likes && id in State.variables.likes;
const partners = () => Object.values(all.people).filter(p => npc(p.id).dating);
const called = p => PRONOUNS[p.pro] || PRONOUNS.they;
/* Who is standing where the player is. Closed places are empty. */
function peopleHere(name) {
  const here = name === 'Street' ? 'home' : name.startsWith('area:') ? name.slice(5) : name.startsWith('place:') ? name.slice(6) : name;
  const p = customPlace(name); if (p && !isTime(p.when) && !god()) return [];
  return byName('people').filter(x => x.on && (whereIs(x) === here || (here === 'home' && whereIs(x) === 'Street')));
}
const hereList = name => { const l = peopleHere(name); return l.length ? '<h2>Here now</h2>\n' + l.map(p => link(met(p.id) ? `Talk to ${p.name}` : p.about ? `Talk to a stranger (${p.about.split(/[.,]/)[0].toLowerCase()})` : `Talk to ${p.name}`, 'with:' + p.id, () => { const v = State.variables; v.talkBack = name; if (!met(p.id)) { v.likes = { ...v.likes, [p.id]: liking(p.id) }; v.justMet = p.id; } setup.pass(1 / 12); setNpc(p.id, { seen: v.minutes }); })).join('\n') + '\n' : ''; };
const placeOfPerson = p => { const w = whereIs(p); return w ? placeName(w) : 'nobody knows where'; };

function showPerson(p) {
  const v = State.variables, n = npc(p.id), day = setup.day(), feel = liking(p.id), m = mood(p), [, they, them, their] = called(p), They = they[0].toUpperCase() + they.slice(1), here = 'with:' + p.id, back = v.talkBack || 'Street';
  const go = (label, f) => link(label, here, f) + '\n', done = k => n[k] === day && !god(), are = p.pro === 'they' ? 'are' : 'is';
  let o = `<div class="who">${dollPic(dollOf(p, { mood: m }), 'full', p.name)}<div>` + (v.justMet === p.id ? `${esc(p.about)}<br>"${esc(p.name)}," ${they} ${p.pro === 'they' ? 'say' : 'says'}.` : `${esc(p.hello[m] || `${p.name} nods.`)}`) + `<div class="soft">${esc(p.name)}${p.age ? `, ${p.age}` : ''}. ${feeling(feel)}${n.dating ? '. You\'re seeing each other' : ''}.</div></div></div>\n`;
  if (feel < -44) return o + `${They} won't talk to you.\n` + (done('chat') ? '' : go('Apologize (charm helps)', () => { setNpc(p.id, { chat: day }); if (random(1, 100) <= 30 + skill('charm') * .5) { like(p.id, 12); setup.say(`${They} ${p.pro === 'they' ? 'hear' : 'hears'} you out. It's a start.`); } else setup.say('It comes out wrong.'); learn('charm', 1); })) + link('Leave', back, () => {});
  if (!done('chat')) o += go('Talk for a while (30 min)', () => { delete v.justMet; if (!setup.pass(.5)) return; const lines = p.chat.length ? p.chat : [`You and ${p.name} talk about nothing much.`], i = ((n.line ?? random(0, 99)) + 1) % lines.length; setNpc(p.id, { chat: day, line: i, seen: v.minutes }); like(p.id, 4); addStress(-4); learn('charm', 1); setup.say(lines[i]); });
  else o += 'You\'ve talked today.\n';
  const fact = p.facts[n.fact || 0]; if (fact && feel >= fact.n) o += go(`Ask about ${them === 'her' ? 'her' : them === 'him' ? 'him' : 'them'}`, () => { setNpc(p.id, { fact: (n.fact || 0) + 1 }); like(p.id, 3); setup.say(fact.text); });
  if (!done('gift') && bagList().length) o += link('Give something', here, () => { v.giving = !v.giving; }) + '\n' + (v.giving ? '<div class="gifts">' + bagList().map(id => link(itemName(id), here, () => {
    giveItem(id, -1); v.giving = false; setNpc(p.id, { gift: day, knows: { ...n.knows, [id]: p.loves.includes(id) ? 'loves' : p.hates.includes(id) ? 'hates' : 'fine' } });
    if (p.loves.includes(id)) { like(p.id, 14); setup.say(`${They} ${p.pro === 'they' ? 'hold' : 'holds'} it for a moment too long. You got that exactly right.`); } else if (p.hates.includes(id)) { like(p.id, -8); setup.say(`${They} ${p.pro === 'they' ? 'look' : 'looks'} at it, and then at you. That was the wrong thing.`); } else { like(p.id, Math.min(6, 2 + all.items[id].value / 8)); setup.say(`"Thanks," ${they} ${p.pro === 'they' ? 'say' : 'says'}, and ${p.pro === 'they' ? 'mean' : 'means'} it.`); }
  })).join('') + '</div>\n' : '');
  if (p.romance && !n.dating && feel >= 10 && !done('flirt')) o += go('Flirt (attractiveness helps)', () => { setNpc(p.id, { flirt: day }); const ok = random(1, 100) > helped({ risk: 60, trait: 'looks' }); learn('charm', ok ? 1.5 : .8); if (ok) { like(p.id, 6); addDesire(6); setup.say(`${They} ${p.pro === 'they' ? 'laugh' : 'laughs'}, and ${p.pro === 'they' ? 'hold' : 'holds'} your eye a little longer than ${they} ${p.pro === 'they' ? 'need' : 'needs'} to.`); } else { like(p.id, -2); setup.say('It lands somewhere near the floor. You both pretend not to look at it.'); } });
  if (p.romance && !n.dating && feel >= 45) o += go('Ask if this could be something', () => { setNpc(p.id, { dating: true, since: day }); like(p.id, 6); addStress(-12); setup.say(`${They} ${p.pro === 'they' ? 'think' : 'thinks'} about it for about as long as it takes to breathe in. "I was wondering when you'd ask."`); });
  if (n.dating) {
    if (!done('date')) o += v.money >= 8 || god() ? go('Spend the evening together ($8, 2 hr)', () => { setup.earn(-8); setNpc(p.id, { date: day }); if (!setup.pass(2)) return; like(p.id, 5); addStress(-16); addDesire(8); setNpc(p.id, { seen: v.minutes }); setup.say(`You walk, and eat something hot out of paper, and neither of you wants to be the one to say it's late.`); }) : 'An evening out would cost $8.\n';
    if (!done('night') && (setup.hourOfDay() >= 18 || setup.hourOfDay() < 5 || god())) o += go(`Go home together (until morning)`, () => { setNpc(p.id, { night: day }); startClose({ who: p.id, then: 'home', back: here }); v.goTo = 'Close'; });
    o += v.ending === p.id ? go('Yes, end it', () => { delete v.ending; const key = holder()?.id === p.id; setNpc(p.id, { dating: false }); if (v.makeover?.who === p.id) delete v.makeover; like(p.id, -25); addStress(12); if (key) { v.likes = { ...v.likes, [p.id]: Math.min(-50, liking(p.id)) }; v.lock = { ...v.lock, key: 'me', until: 0, no: 0 }; addStress(8); setup.say(`You ask for the key, and for everything else back too. ${They} ${p.pro === 'they' ? 'put' : 'puts'} it in your hand without looking at you, and that's the last thing either of you says.`); return; } setup.say(`${They} ${p.pro === 'they' ? 'nod' : 'nods'} for a while. "All right," ${they} ${p.pro === 'they' ? 'say' : 'says'}.`); }) : link(holder()?.id === p.id ? 'End things, and take your key back (they won\'t forgive you)' : 'End things', here, () => { v.ending = p.id; }) + '\n';
  }
  o += rookDeals(p, go) + keyTalk(p, go) + workTalk(p, go) + kinkTalk(p, go);
  if (feel >= 30 && n.favor !== Math.floor(day / 7) && v.hunger < 60) o += go(`Ask for a meal`, () => { setNpc(p.id, { favor: Math.floor(day / 7) }); setup.add('hunger', 45); setup.add('thirst', 15); like(p.id, -2); setup.say(`${They} ${p.pro === 'they' ? 'don\'t' : 'doesn\'t'} make you ask twice.`); });
  return o + link('Leave', back, () => { delete v.justMet; delete v.ending; v.giving = false; delete v.kinkTalk; delete v.kinkPick; delete v.makeAsk; });
}
/* A night together. q is how it went, 0 to 100. */
function goHome(p, q) {
  const v = State.variables, [, they] = called(p), They = they[0].toUpperCase() + they.slice(1);
  v.withWho = p.id; if (!setup.pass(8, true)) return; setup.add('energy', 90); v.hygiene = Math.max(v.hygiene, 80); like(p.id, 2 + q * .08); addStress(-12 - q * .15); const free = holder()?.id === p.id || (lockItem() && v.lock.key === 'me'), kept = free && holder(); if (free) v.freed = 1; addDesire(-60 - q * .5); delete v.freed; setNpc(p.id, { seen: v.minutes });
  setup.say(`${v.home && !v.home.locked ? 'The city goes on at your window without you' : `${They} ${p.pro === 'they' ? 'have' : 'has'} a narrow bed`}, and the rest belongs to the two of you. In the morning there's a second cup already poured.`); if (kept) setup.say(`The key comes off its chain for the night, and goes back on it in the morning.`); v.pendMoment = kept ? 'unlocked' : 'together'; v.talkBack = v.home && !v.home.locked ? 'Room' : 'Street'; if (v.talkBack === 'Room') v.area = 'flats1';
}
/* People who are dating notice being forgotten, and some notice being one of several. */
function heartTick() {
  const v = State.variables, day = setup.day(); if (v.heartDay === day) return; const skip = v.heartDay === undefined; v.heartDay = day; if (skip || god()) return;
  const all_ = partners();
  for (const p of all_) {
    if (v.minutes > (npc(p.id).seen || 0) + 5 * 1440) like(p.id, -3);
    if (p.jealous && all_.length > 1 && random(1, 100) <= 12) { like(p.id, -22); addStress(8); setup.say(`Word travels. ${p.name} has heard you're seeing somebody else.`); }
    if (liking(p.id) < 20) { setNpc(p.id, { dating: false }); if (v.makeover?.who === p.id) delete v.makeover; addStress(14); setup.say(`There's a note from ${p.name}. It's short, and it isn't unkind. It's over.`); }
  }
}
{ const pass = setup.pass; setup.pass = (h, asleep) => { const ok = pass(h, asleep); heartTick(); return ok; }; }
function drawPeople() {
  const known = byName('people').filter(p => met(p.id));
  $('people').hidden = !known.length || !!testing;
  $('pcount').textContent = `People you know (${known.length})`;
  $('plist').innerHTML = known.map(p => { const f = liking(p.id), n = npc(p.id), told = p.facts.slice(0, n.fact || 0), gifts = Object.entries(n.knows || {}).filter(([id, k]) => k !== 'fine' && all.items[id]).map(([id, k]) => `${k} ${all.items[id].name.toLowerCase()}`);
    return `<div class="ev"><div class="withface">${dollPic(dollOf(p, { mood: f < -14 ? 'cold' : f >= 45 ? 'close' : f >= 15 ? 'warm' : 'neutral' }), 'bust', p.name)}<div><strong>${esc(p.name)}${n.dating ? ' (together)' : ''}</strong><span class="${f < -14 ? 'cold' : 'soft'}">${feeling(f)} (${Math.round(f)})</span>${p.about ? `<span class="soft">${esc(p.about)}</span>` : ''}${p.week.length ? `<span class="soft">Usually: ${esc(p.week.map(w => `${placeName(w.place)}, ${WHENS[w.when][0].split(',')[0].toLowerCase()}${w.days === 'all' ? '' : `, ${DAYS[w.days].toLowerCase()}`}`).join('; '))}.</span>` : ''}${told.map(x => `<span class="soft">${esc(x.text)}</span>`).join('')}${gifts.length ? `<span class="soft">${esc(gifts.join(', '))}.</span>` : ''}</div></div></div>`; }).join('');
}
