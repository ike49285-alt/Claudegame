/* =====================================================================
   BRANCHING STORIES
   One story: { id, name, on, repeat, place, when, chance, cond, scenes }      place/when/chance/cond: how it starts
   One scene: { id, name, text, extras: [{ if, text }], place, when, wait, clue, ending, choices }
     The first scene opens the story. A later scene with no place, time or wait plays straight away.
     Otherwise the story pauses, and picks up when the player is there at the right time.
   A story choice is an event choice plus:
     next, badNext      scene ids ('' ends the story; an empty badNext means the same as next)
     onWin, onLose, onFlee   scene ids after a fight this choice starts ('' means next)
     mark               a memory to keep, which any story can check later
     show               a condition: the choice is hidden unless it holds
   A condition: { k, a, dir, n }. See COND in events.js.
   Progress is in State.variables.tales[id] = { at, since, seen, done }, memories in .marks.
   ===================================================================== */
let testStory = null, sceneAt = -1;
const storyOf = id => testing && testStory?.id === id ? testStory : all.stories[id];
const sceneOf = (s, id) => s?.scenes.find(x => x.id === id);
const taleOf = id => State.variables.tales?.[id];
const setTale = (id, t) => { State.variables.tales = { ...State.variables.tales, [id]: t }; };

/* ---------- conditions ---------- */
function holds(c) {
  if (!c?.k) return true;
  const v = State.variables, side = x => c.dir === 'below' ? x < c.n : x >= c.n;
  const [story, scene] = String(c.a).split(':');
  switch (c.k) {
    case 'mark': return !!v.marks?.[c.a];
    case 'nomark': return !v.marks?.[c.a];
    case 'seen': return !!taleOf(story)?.seen?.[scene];
    case 'noseen': return !taleOf(story)?.seen?.[scene];
    case 'stat': return own(NEEDS, c.a) && c.a ? side(statOf(c.a)) : true;
    case 'bond': return all.people[c.a] ? side(liking(c.a)) : false;
    case 'item': return !!carrying(c.a);
    case 'noitem': return !carrying(c.a);
    case 'record': return record() > 0;
    case 'norecord': return !record();
    case 'islocked': return !!lockItem();
    case 'holdskey': return holder()?.id === c.a;
    case 'worker': return !!v.trade?.ever;
    case 'into': return kinkLevel(c.a) > 0;
    case 'notinto': return !kinkLevel(c.a);
    case 'shares': return kinkLevel(c.a) > 0 && !!all.people[v.withWho]?.kinks[c.a];
    case 'played': return v.lastPlay?.kink === c.a;
    case 'student': return student() && uniDay() + 1 >= (c.n || 0);
    case 'holiday': return c.a ? holiday() === c.a : !!holiday();
    case 'skipping': return skipping();
    case 'delinquent': return delin() >= (c.n || 1);
    case 'indebted': return loanTotal() > 0;
    case 'credits': return !!uni() && credits() >= (c.n || 0);
    case 'field': return uni()?.major === c.a;
    case 'halls': return inHalls();
    case 'nohalls': return !inHalls();
    case 'degree': return !!v.marks?.['has a degree'];
    case 'sky': return holdsSky(own(SKIES, c.a) ? c.a : '');
    case 'rough': return roughOn() && setup.day() >= (c.n || 0) && !(c.a === 'crane' && crimeBossGone());
    case 'owes': return roughOn() && !!v.loan && !crimeBossGone() && lateDays() >= (c.n || 0);
    case 'exposed': return exposure() > 0;
    case 'dared': return Object.keys(v.dares || {}).length > 0;
    case 'crossed': return crossed();
    case 'madeup': return madeUp();
    case 'madeover': return !!v.makeover;
    case 'dancer': return !!v.danced;
    case 'dating': return !!npc(c.a).dating;
    case 'nodating': return !npc(c.a).dating;
    case 'withwho': return v.withWho === c.a;
    case 'from': return me().from === c.a;
    case 'trait': return quality(c.a);
    case 'body': return me().body === c.a;
    case 'pro': return me().pro === c.a;
    case 'wears': return wearing(c.a);
    case 'nowears': return !wearing(c.a);
    case 'shows': return skin().some(m => m.part === c.a && partShows(m.part));
    case 'noshows': return !skin().some(m => m.part === c.a && partShows(m.part));
  }
  return true;
}

/* ---------- playing ---------- */
const rightPlace = (p, dest) => !p || happensAt(p, dest) || (!own(PLACES, p) && !all.places[p] && !all.areas[p] && !all.people[p]);      // a deleted place never blocks a story
const straightOn = s => testing || (!s.place && !s.wait && s.when === 'any');
const canBegin = s => { const t = taleOf(s.id); return testing || (s.on && s.scenes[0]?.text && (!t || (t.done && s.repeat))); };
const pause = s => { const day = s.wait ? `in ${s.wait} day${s.wait > 1 ? 's' : ''}` : '', where = s.place && s.place !== 'any' ? placeName(s.place) : '', time = s.when === 'any' ? '' : WHENS[s.when][0].split(',')[0].toLowerCase(); return [where, time, day].filter(Boolean).join(', '); };
function enterScene(s, scene, back) {
  const v = State.variables, t = taleOf(s.id) || {};
  setTale(s.id, { ...t, at: scene.id, since: v.minutes, seen: { ...t.seen, [scene.id]: 1 }, done: '' });
  v.tale = { id: s.id, scene: scene.id, back }; place = 'Story';
}
function startStory(s, back) { State.variables.lastTale = State.variables.minutes; setTale(s.id, { seen: {} }); enterScene(s, s.scenes[0], back); }
/* What should play now: first a story that was waiting for this place and time, then maybe a new one. */
function storyFor(dest) {
  const v = State.variables;
  if (!onStreet(dest) && !own(PLACES, dest) && !customPlace(dest) && !personAt(dest)) return null;
  for (const id in v.tales || {}) {
    const t = v.tales[id], s = all.stories[id], scene = !t.done && s?.on && sceneOf(s, t.at);
    if (scene && rightPlace(scene.place, dest) && isTime(scene.when) && v.minutes >= t.since + scene.wait * 1440) return () => enterScene(s, scene, dest);
  }
  if (v.minutes < (v.lastTale ?? -9999) + (personAt(dest) ? 30 : 360)) return null;
  const fresh = Object.values(all.stories).filter(s => canBegin(s) && happensAt(s.place, dest) && isTime(s.when) && holds(s.cond) && random(1, 100) <= s.chance);
  return fresh.length ? () => startStory(fresh[random(0, fresh.length - 1)], dest) : null;
}
/* Move the story on to a scene, or end it. Plays the scene now if nothing makes it wait. */
function moveOn(s, from, nextId, back) {
  const v = State.variables, t = taleOf(s.id) || { seen: {} }, next = sceneOf(s, nextId);
  delete v.tale; place = back;
  if (!next) {
    const done = from?.ending || 'The end';
    setTale(s.id, { ...t, at: '', done, since: v.minutes });
    setup.say(from?.ending ? `Story finished: ${done}.` : 'That\'s the end of it.');
  } else {
    setTale(s.id, { ...t, at: next.id, since: v.minutes });
    if (straightOn(next) && !v.collapsed) { if (testing && pause(next)) setup.say(`[Later: ${pause(next)}]`); enterScene(s, next, back); }
  }
}
function chooseStory(s, scene, c, back) {
  const v = State.variables;
  if (!c) return moveOn(s, scene, '', back);
  const bad = resolve(c) === 'bad', nextId = bad && c.badNext ? c.badNext : c.next;
  if (c.mark && !bad) { v.marks = { ...v.marks, [c.mark]: 1 }; if (own(MARK_FX, c.mark)) MARK_FX[c.mark](v); }
  if (v.pend && !v.collapsed) {                          // a fight comes first, and how it ends picks the scene
    v.afterFight = { id: s.id, from: scene.id, win: c.onWin || nextId, lose: c.onLose || nextId, flee: c.onFlee || nextId, ownLoss: !!c.onLose };
    setTale(s.id, { ...taleOf(s.id), at: nextId || scene.id });
    delete v.tale; place = back; return;
  }
  moveOn(s, scene, nextId, back);
}
function afterFightStory(a, how, back) { const s = storyOf(a.id); if (s) moveOn(s, sceneOf(s, a.from), a[how], back); }
PASSAGES.Story = () => {
  const v = State.variables, s = storyOf(v.tale?.id), scene = sceneOf(s, v.tale?.scene), back = v.tale?.back || 'Street';
  if (!scene) return 'The moment passes.\n' + link('Go on', 'Street', () => { delete v.tale; place = back; });
  let o = esc(scene.text) + '\n' + scene.extras.filter(x => x.text && holds(x.if)).map(x => esc(x.text) + '\n').join('');
  for (const c of scene.choices) {
    if (!holds(c.show)) continue;
    const no = blocked(c), tag = [c.fx.money < 0 && setup.cash(-c.fx.money).replace('.00', ''), c.risk && c.trait && `${TRAITS[c.trait].toLowerCase()} helps`].filter(Boolean).join(', ');
    o += no ? `\n${esc(c.label)}: ${esc(no)}.\n` : '\n' + link(c.label + (tag ? ` (${tag})` : ''), 'Story', () => chooseStory(s, scene, c, back)) + '\n';
  }
  if (!links.length) o += link(scene.choices.length ? 'Walk away' : 'Continue', 'Story', () => chooseStory(s, scene, null, back));
  return o;
};
function drawJournal() {
  const v = State.variables, rows = Object.keys(v.tales || {}).map(id => [all.stories[id], v.tales[id]]).filter(r => r[0]);
  const open = rows.filter(r => !r[1].done), done = rows.filter(r => r[1].done);
  $('journal').hidden = !rows.length || !!testing;
  $('jcount').textContent = `Journal (${open.length} open, ${done.length} finished)`;
  $('jlist').innerHTML = open.map(([s, t]) => { const scene = sceneOf(s, t.at), hint = scene && (scene.clue || (pause(scene) && `Next: ${pause(scene)}.`)); return `<div class="ev"><strong>${esc(s.name)}</strong><span class="soft">${esc(hint || 'It isn\'t over.')}</span></div>`; }).join('')
    + done.map(([s, t]) => `<div class="ev"><strong>${esc(s.name)}</strong><span class="soft">Ended: ${esc(t.done)}</span></div>`).join('');
}

/* ---------- writing them ---------- */
TABS.stories = ['Stories', 'story', 'Stories branch. Each choice can lead to a different scene, right away or days later, and the game remembers what the player did.'];
const blankCond = () => ({ k: '', a: '', dir: 'above', n: 0 });
const blankScene = id => ({ id, name: '', text: '', extras: [], place: '', when: 'any', wait: 0, clue: '', ending: '', choices: [] });
const storyChoice = () => ({ ...blankChoice(), next: '', badNext: '', onWin: '', onLose: '', onFlee: '', mark: '', show: blankCond() });
const freshId = s => { let n = s.scenes.length + 1; while (sceneOf(s, 's' + n)) n++; return 's' + n; };
TEMPLATES.stories = {
  'Blank story': { scenes: [{ id: 's1', name: 'Opening', text: '', choices: [] }] },
  'Someone needs help': { name: 'The man on the steps', place: 'outside', when: 'evening', chance: 35, scenes: [
    { id: 's1', name: 'Opening', text: 'A man in a good suit is sitting on the kerb with one shoe on. "They took my phone. Could you just walk me to the bus?"', choices: [
      { label: 'Walk him to the bus', text: 'He talks the whole way and never asks your name.', fx: { hours: 0.5 }, mark: 'helped the man in the suit', next: 's2' },
      { label: 'Go through his pockets', text: 'A money clip. He doesn\'t even argue.', fx: { money: 22 }, mark: 'robbed the man in the suit', next: 's3' },
      { label: 'Keep walking', text: 'He puts his head back down.', next: '' }] },
    { id: 's2', name: 'He remembers', place: 'glass1', when: 'day', wait: 2, clue: 'The man you helped works somewhere on Glass Row.', ending: 'A good turn', text: 'The same man, both shoes on, comes out of a revolving door and stops dead. "It\'s you."', choices: [
      { label: 'Let him buy you lunch', text: 'You order twice. He pretends not to notice.', fx: { hunger: 60, thirst: 30, hours: 1 } }] },
    { id: 's3', name: 'So does he', place: 'outside', when: 'late', wait: 2, clue: 'Somebody has been asking about you.', ending: 'What you took', text: 'He\'s brought a friend this time. The friend is not in a suit.', choices: [
      { label: 'Give it back', text: 'He counts it twice.', fx: { money: -22 } },
      { label: 'Fight', text: 'The friend cracks his knuckles.', fx: { foe: 'tough1' } }] }] }
};
const allMarks = () => { const o = {}; for (const s of [...Object.values(all.stories), draft]) for (const x of s?.scenes || []) for (const c of x.choices) if (c.mark?.trim()) o[c.mark.trim()] = c.mark.trim(); return o; };
const sceneName = (s, x) => x.name || x.text.slice(0, 30) || 'Empty scene';
const sceneOpts = none => ({ ...(none === undefined ? {} : { '': none }), ...Object.fromEntries(draft.scenes.map(x => [x.id, sceneName(draft, x)])), '+': 'Make a new scene' });
function condRow(p, title) {
  const c = get(p) || blankCond(); if (!get(p)) put(p, c);
  const seen = {}; for (const s of [draft, ...byName('stories').filter(s => s.id !== draft.id)]) for (const x of s.scenes) seen[`${s.id}:${x.id}`] = (s === draft ? '' : s.name + ': ') + sceneName(s, x);
  const from = { mark: allMarks(), nomark: allMarks(), seen, noseen: seen, stat: NEEDS, bond: names('people'), item: names('items'), noitem: names('items'), wears: names('items'), nowears: names('items'), shows: PARTS, noshows: PARTS, dating: names('people'), nodating: names('people'), holdskey: names('people'), withwho: names('people'), from: FROM, trait: TRAITLIST, body: BODIES, pro: PRONOUNS, sky: SKIES, holiday: Object.fromEntries(Object.keys(HOLIDAYS).map(k => [k, HOLIDAYS[k].name])), field: Object.fromEntries(Object.keys(MAJORS).map(k => [k, MAJORS[k].name])), ...Object.fromEntries(['into', 'notinto', 'shares', 'played'].map(k => [k, Object.fromEntries(Object.keys(KINKS).map(x => [x, KINKS[x][0]]))])) }[c.k];
  let o = pick(p + '.k', title, COND);
  if (from) { const list = { '': 'Pick one', ...from }; delete list['No rule']; if (c.a && !(c.a in list)) list[c.a] = c.a; list[''] = 'Pick one'; o += pick(p + '.a', 'Which one?', list); }
  if (c.k === 'delinquent') o += step(p + '.n', 'Delinquency'); if (c.k === 'credits') o += step(p + '.n', 'Credits'); if (c.k === 'student') o += step(p + '.n', 'Days'); if (c.k === 'stat' || c.k === 'bond') o += `<div class="two"><div>${pick(p + '.dir', 'is', { above: 'at least', below: 'below' })}</div>${step(p + '.n', 'This number')}</div>`;
  if ((c.k === 'mark' || c.k === 'nomark') && !Object.keys(allMarks()).length) o += '<p class="soft">Nothing to remember yet. Fill in "Remember this" on a choice first.</p>';
  return o;
}
const whereOpts = none => ({ ...(none ? { '': none } : {}), ...PLACES, ...Object.fromEntries(byName('areas').filter(a => a.id !== 'home').map(a => [a.id, a.name + ', on the street'])), ...names('places'), ...Object.fromEntries(byName('people').map(p => [p.id, 'While talking to ' + p.name])) });
/* The story as a tree. Each scene is drawn once; later arrows just name it. */
function outline() {
  const drawn = new Set();
  const goes = (label, id, cls = '') => { const x = sceneOf(draft, id); return `<li${cls ? ` class="${cls}"` : ''}><span class="soft">${esc(label)}</span>${!id ? '<em>The story ends</em>' : !x ? '<em>Missing scene</em>' : drawn.has(id) ? `<em>Goes to "${esc(sceneName(draft, x))}"</em>` : node(x)}</li>`; };
  const node = x => {
    drawn.add(x.id);
    const wait = pause(x), kids = [];
    for (const c of x.choices) {
      const l = c.label || 'Unnamed choice', fight = c.fx.foe || c.badFx.foe;
      kids.push(goes(l, c.next));
      if (c.risk && c.badNext && c.badNext !== c.next) kids.push(goes(l + ', if it goes wrong', c.badNext, 'bad'));
      if (fight) for (const [k, t] of [['onWin', 'win'], ['onLose', 'lose'], ['onFlee', 'get away']]) if (c[k]) kids.push(goes(`${l}, if they ${t}`, c[k], 'bad'));
    }
    return `<button data-scene="${draft.scenes.indexOf(x)}">${esc(sceneName(draft, x))}${wait ? `<small>Waits: ${esc(wait)}</small>` : ''}${x.ending ? `<small>Ending: ${esc(x.ending)}</small>` : ''}${x.text.trim() ? '' : '<small>Nothing written yet</small>'}</button>${kids.length ? `<ul>${kids.join('')}</ul>` : ''}`;
  };
  const first = node(draft.scenes[0]), loose = draft.scenes.filter(x => !drawn.has(x.id));
  return `<div class="tree">${first}</div>${loose.length ? `<h2>Not connected yet</h2><p class="soft">No choice leads to these.</p>${loose.map(x => drawn.has(x.id) ? '' : `<div class="tree">${node(x)}</div>`).join('')}` : ''}`;
}
/* Extra fields shown on a choice that belongs to a story scene. */
function storyRows(p) {
  const c = get(p), jump = k => c[k] ? `<button data-jump="${p}.${k}">Open that scene</button>` : '';
  const fight = c.fx.foe || c.badFx.foe;
  return `${pick(p + '.next', 'Leads to', sceneOpts('The story ends'))}${jump('next')}
    <div id="alt-${p}"${c.risk ? '' : ' hidden'}>${pick(p + '.badNext', 'If it goes wrong, leads to', sceneOpts('The same scene'))}${jump('badNext')}</div>
    ${fight ? ['onWin', 'onLose', 'onFlee'].map((k, i) => pick(`${p}.${k}`, ['If they win the fight', 'If they lose', 'If they get away'][i], sceneOpts('The same scene')) + jump(k)).join('') : ''}
    ${line(p + '.mark', 'Remember this (a few words, checked later)', 'lied to Nessa')}
    ${condRow(p + '.show', 'When does this choice appear?')}`;
}
FORMS.stories = () => {
  if (sceneAt >= 0) {
    const x = draft.scenes[sceneAt], p = `scenes.${sceneAt}`;
    return `<p class="soft">${esc(draft.name || 'Untitled story')}</p>${line(p + '.name', 'Scene name (only you see this)', 'The deal')}
    ${area(p + '.text', 'What the player reads', 'She slides the envelope across the table and doesn\'t let go of it.')}
    ${x.extras.map((e, i) => `<fieldset><legend>Extra text ${i + 1}</legend>${condRow(`${p}.extras.${i}.if`, 'When does it appear?')}${area(`${p}.extras.${i}.text`, 'What it adds', 'She knows you opened it.')}<button data-rmx="${i}">Remove this text</button></fieldset>`).join('')}
    ${x.extras.length < 6 ? '<button data-addx>Add text that only shows sometimes</button>' : ''}
    ${sceneAt ? `<details${x.place || x.wait || x.when !== 'any' ? ' open' : ''}><summary>Make the player wait for this scene</summary><p class="soft">Leave these alone and it plays straight away.</p>
      ${pick(p + '.place', 'Where', whereOpts('No need to go anywhere'))}${pick(p + '.when', 'When', WHENS)}${step(p + '.wait', 'Days that must pass first')}
      ${line(p + '.clue', 'Journal note while they wait', 'Nessa wants you at The Lantern after dark.')}</details>` : ''}
    ${x.choices.map((c, i) => choiceSet(p + '.choices', i, 'Choice')).join('')}
    ${x.choices.length < 6 ? `<button data-addc="${p}.choices">Add a choice</button>` : ''}
    ${line(p + '.ending', 'If the story ends here, name the ending', 'Walked away clean')}`;
  }
  return `${line('name', 'Story name (the player sees it in their journal)', 'The red suitcase')}
  <h2>Scenes</h2><p class="soft">Tap a scene to write it.</p>${outline()}
  <h2>How it starts</h2>${pick('place', 'Where', whereOpts())}${pick('when', 'When', WHENS)}${pick('chance', 'How often', { ...CHANCES, ...(draft.chance in CHANCES ? {} : { [draft.chance]: draft.chance + '%' }) })}
  ${condRow('cond', 'Who can it start for?')}${tick('repeat', 'It can happen again after it ends')}`;
};
function openScene(i) { sceneAt = i; drawForm(); scrollTo(0, 0); }
function storyClick(d) {
  const x = draft?.scenes?.[sceneAt];
  if (d.scene) openScene(+d.scene);
  else if (d.jump) openScene(draft.scenes.indexOf(sceneOf(draft, get(d.jump))));
  else if ('outline' in d) openScene(-1);
  else if ('addx' in d) { x.extras.push({ if: blankCond(), text: '' }); drawForm(); }
  else if (d.rmx) { x.extras.splice(+d.rmx, 1); drawForm(); }
  else if ('rmscene' in d) {
    draft.scenes.splice(sceneAt, 1);
    for (const s of draft.scenes) for (const c of s.choices) for (const k of ['next', 'badNext', 'onWin', 'onLose', 'onFlee']) if (c[k] === x.id) c[k] = '';
    openScene(-1);
  }
  else if ('tryscene' in d) tryStory(CLEAN.stories(draft), Math.max(0, sceneAt));
  else return false;
  return true;
}
/* Picking "Make a new scene" in any "leads to" box adds one and points at it. */
function storyInput(p, value) {
  if (tab !== 'stories') return;
  if (value === '+' && /\.(next|badNext|onWin|onLose|onFlee)$/.test(p)) { const s = blankScene(freshId(draft)); s.name = `Scene ${draft.scenes.length + 1}`; draft.scenes.push(s); put(p, s.id); drawForm(); }
  else if (/\.(next|badNext|onWin|onLose|onFlee|foe)$/.test(p)) drawForm();
  else if (/(^cond|\.show|\.if)\.k$/.test(p)) { put(p.replace(/k$/, 'a'), ''); drawForm(); }
}
function tryStory(s, at) {
  testing = true; testStory = s;
  const v = State.variables; Object.assign(v, { money: Math.max(v.money, 100), thirst: 80, hunger: 80, energy: 80, hygiene: 70, collapsed: '', msg: '' });
  setTale(s.id, { seen: {} }); enterScene(s, s.scenes[at], 'TestDone'); show('game'); render();
}
