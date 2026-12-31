/* =====================================================================
   EVENTS made in the event maker.
   One event: { id, name, place, when, chance, repeat, on, after, need, text,
                choices: [{ label, text, fx, risk, badText, badFx }] }
   fx: { money, thirst, hunger, energy, hygiene, hours, who, like }   who is a person's id
   One place:  { id, name, text, color, when, on, actions: [choice + { daily }] }
   One area:   { id, name, text, scene, links: [area ids], cans, rob, fountain, bus, on, actions }
   One item:   { id, name, text, value, use, fx, perk }
   A choice can also have min: { stat, n }, has: an item id, and sleep. fx can hold item + count.
   One person: { id, name, about, start }       feelings run from -100 to 100
   ===================================================================== */
const PLACES = { any: 'Anywhere', linked: 'Only when something else leads to it', outside: 'On any street', Street: 'The Grates, on the street', Market: 'Corner market', Laundromat: 'Laundromat', 'Soup Kitchen': 'Soup kitchen', 'Labor Hall': 'Labor hall', Hostel: 'Hostel', Room: 'Your room', Landlord: 'Building office', Lender: 'Crane\'s table', Parlor: 'Tattoo parlor', Jail: 'In jail', Club: 'Marigold House', Clinic: 'Walk-in clinic', client: 'Private moment: with a client', onstage: 'Private moment: during a set, between songs', stage: 'Private moment: after a set on stage', private: 'Private moment: after a private dance', locked: 'Private moment: giving somebody your key', unlocked: 'Private moment: being unlocked', askkey: 'Private moment: getting the key back', refused: 'Private moment: being told no', play: 'Private moment: trying something you\'re both into', madeover: 'Private moment: after an order in the makeover game', dare: 'Private moment: after a dare', alone: 'Private moment: time alone', together: 'Private moment: going home with someone' };
const WHENS = { any: ['Any time', 0, 24], morning: ['Morning, 5 AM to noon', 5, 12], afternoon: ['Afternoon, noon to 6 PM', 12, 18], evening: ['Evening, 6 to 10 PM', 18, 22], night: ['Night, 10 PM to 5 AM', 22, 29], day: ['Daytime, 8 AM to 6 PM', 8, 18], late: ['After dark, 6 PM to 5 AM', 18, 29] };
const CHANCES = { 5: 'Rarely (5%)', 15: 'Sometimes (15%)', 35: 'Often (35%)', 100: 'Every time (100%)' };
const FX = { money: ['Cash', 500], thirst: ['Thirst', 100], hunger: ['Hunger', 100], energy: ['Energy', 100], hygiene: ['Hygiene', 100], hours: ['Hours', 12], phys: ['Physique', 20], stress: ['Stress', 100], desire: ['Arousal', 100], heat: ['Police attention', 100], rep: ['Street name', 100], delin: ['Delinquency', 30] };
const SKILLS = { brawl: 'Brawling', charm: 'Charm', smarts: 'Street smarts', stealth: 'Stealth', handy: 'Handiwork', dance: 'Dancing', bold: 'Boldness' };
const TRAITS = { '': 'Nothing, just luck', looks: 'Attractiveness', allure: 'Allure', phys: 'Physique', ...SKILLS };
const SLOTS = { '': 'Not clothing', hat: 'Hat', glasses: 'Glasses', outer: 'Outer', upper: 'Upper', lower: 'Lower', underupper: 'Under, upper', underlower: 'Under, lower', legs: 'Legs', shoes: 'Shoes', genitals: 'Genitals' };
const OLD_SLOTS = { top: 'upper', bottom: 'lower', feet: 'shoes' };
const WANTS = { money: 'Your money', hurt: 'To hurt you', spar: 'A friendly spar' };
const NEEDS = { '': 'No rule', money: 'Cash', thirst: 'Thirst', hunger: 'Hunger', energy: 'Energy', hygiene: 'Hygiene', looks: 'Attractiveness', allure: 'Allure', phys: 'Physique', brawl: 'Brawling', charm: 'Charm', smarts: 'Street smarts', stealth: 'Stealth', handy: 'Handiwork', dance: 'Dancing', stress: 'Stress', desire: 'Arousal', heat: 'Police attention', rep: 'Street name', day: 'Day number' };
const PERKS = { '': 'Nothing special', sleep: 'Sleeping rough', safe: 'Not getting robbed', cans: 'Collecting cans', dry: 'Staying dry', walk: 'Walking faster', fight: 'Hitting harder in fights' };
const SCENES = { city: 'Old city street', downtown: 'Glass towers', towers: 'Apartment towers', rich: 'Nice houses', neon: 'Nightlife', factory: 'Factories', rails: 'Railyard', water: 'Harbor', beach: 'Beach', park: 'Park', woods: 'Woods', campus: 'University' };
const REST = 8 * 60;                      // minutes before a repeating event can come back

const SHAPES = { '': 'In between', straight: 'Straight', curved: 'Curved' }, BEARDS = { '': 'None', stubble: 'Stubble', beard: 'Beard', tache: 'Moustache' }, DRESSED = ['outer', 'upper', 'lower', 'legs', 'shoes', 'hat', 'glasses'];      // for the paper dolls, in doll.js
const TINT_IDS = { '': 'Go by the name', black: 'Black', white: 'White', grey: 'Grey', brown: 'Brown', red: 'Red', orange: 'Orange', yellow: 'Yellow', green: 'Green', teal: 'Teal', blue: 'Blue', violet: 'Violet', pink: 'Pink' };
const KINKS = {      // name, how the player says it, a surprised one-word echo, what the other person likes about it
  watched: ['Being watched', 'being watched', 'Being looked at', 'watching other people look at you'], tease: ['Teasing and denial', 'being teased and made to wait', 'Making you wait', 'making you wait'], charge: ['Being in charge', 'being in charge', 'You, giving orders', 'being told what to do'], yield: ['Giving up control', 'giving up control', 'Me, giving orders', 'being the one who decides'],
  tied: ['Being tied up', 'being tied up', 'Rope', 'rope, and being careful with it'], praise: ['Praise', 'being told you\'re good', 'Telling you you\'re good', 'telling you exactly how good you are'], dress: ['Dressing up', 'dressing up', 'Dressing up', 'getting dressed up for no reason'], marks: ['Marks and body writing', 'being marked and written on', 'Writing on you', 'writing on people'],
  cross: ['Crossdressing', 'crossdressing', 'Wearing that', 'seeing you in the clothes nobody handed you'], femme: ['Forcefem, as an agreed game', 'being "made" to dress up pretty', 'Making you over', 'making you over, and pretending you\'ve got no choice'],
  struggle: ['Struggling, as an agreed game', 'putting up a fight, and losing', 'Putting up a fight', 'chasing somebody who wants to be caught']
};
const STYLES_F = { '': 'No special style', grappler: 'Grabs and tackles', quick: 'Quick jabs', big: 'Slow, huge swings', careful: 'Waits for an opening' };      // how an opponent fights: the odds are in fight.js
const COND = { '': 'Always', mark: 'If the game remembers', nomark: 'Unless the game remembers', seen: 'If they went through this scene', noseen: 'Unless they went through this scene', stat: 'If the player\'s stat is', bond: 'If a person\'s feeling is', item: 'If they\'re carrying', noitem: 'Unless they\'re carrying', wears: 'If they\'re wearing', nowears: 'Unless they\'re wearing', shows: 'If a tattoo or writing shows on', noshows: 'Unless a tattoo or writing shows on', dating: 'If they\'re seeing', nodating: 'Unless they\'re seeing', withwho: 'If they just went home with', from: 'If their past is', trait: 'If they have the trait', body: 'If their anatomy is', pro: 'If their pronouns are', record: 'If they\'ve been arrested', norecord: 'Unless they\'ve been arrested', islocked: 'If they\'re locked', holdskey: 'If the key is held by', worker: 'If they\'ve done sex work', dancer: 'If they\'ve danced on stage', into: 'If they\'re into (or curious about)', notinto: 'Unless they\'re into', shares: 'If the person they\'re with is into it too', played: 'If they\'ve just tried', crossed: 'If they\'re crossdressed', madeup: 'If they\'re wearing makeup', madeover: 'If they\'re playing the makeover game', exposed: 'If they\'re undressed', dared: 'If they\'ve ever finished a dare', rough: 'If the rough side is switched on', owes: 'If they\'re late paying Crane', sky: 'If the weather is', student: 'If they\'re a student (for this many days)', holiday: 'If it\'s a holiday', indebted: 'If they have a student loan', skipping: 'If they should be in class right now', delinquent: 'If their delinquency is at least', credits: 'If they have this many credits', field: 'If their degree field is', halls: 'If they live in halls', nohalls: 'Unless they live in halls', degree: 'If they have a degree' };
const PARTS = { face: 'Face', neck: 'Neck', chest: 'Chest', back: 'Back', arms: 'Arms', hands: 'Hands', belly: 'Belly', hips: 'Hips', butt: 'Backside', groin: 'Groin', thighs: 'Thighs', calves: 'Lower legs', feet: 'Feet' };
const COLORS = { orange: ['Orange', '#d98b4a'], teal: ['Teal', '#7fa9b5'], gold: ['Gold', '#c9a05c'], red: ['Red', '#b56b6b'], green: ['Green', '#8fae82'], violet: ['Violet', '#a08cba'], grey: ['Grey', '#a8a29a'] };
const FEELINGS = [[75, 'Devoted to you'], [45, 'Trusts you'], [15, 'Likes you'], [-14, 'Neutral'], [-44, 'Dislikes you'], [-100, 'Hates you']];
const KINDS = ['stories', 'events', 'places', 'people', 'items', 'areas', 'foes', 'moves'], LOCAL = ['moves'];      // LOCAL ones are never sent anywhere: they stay on this device
const kindMap = () => Object.fromEntries(KINDS.map(k => [k, {}]));
const mine = kindMap(), base = kindMap(), all = kindMap();   // the player's own, the built-in city, and both together
const ID = { test: x => typeof x === 'string' && /^[a-z0-9]{3,40}$/i.test(x) }, own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const feeling = n => FEELINGS.find(f => n >= f[0])[1];
const liking = id => State.variables.likes?.[id] ?? all.people[id]?.start ?? 0;
const byName = kind => Object.values(all[kind]).sort((a, b) => a.name.localeCompare(b.name));
const customPlace = p => String(p).startsWith('place:') ? all.places[p.slice(6)] : null;
const customArea = p => String(p).startsWith('area:') ? all.areas[p.slice(5)] : null;
const placeName = p => PLACES[p] || all.places[p]?.name || all.areas[p]?.name || (all.people[p] ? 'With ' + all.people[p].name : 'A place you deleted');

const newId = () => 'e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const blankChoice = () => ({ label: '', text: '', fx: {}, risk: 0, badText: '', badFx: {}, min: { stat: '', dir: 'above', n: 0 }, has: '', when: 'any', sleep: false, trait: '' });

/* These turn anything (typed, pasted or loaded) into a safe, complete record. */
const str = (s, n) => (typeof s === 'string' ? s : '').slice(0, n).trim();
const num = (x, a, b) => Math.max(a, Math.min(b, Number(x) || 0));
const idOf = x => ID.test(x) ? x : newId();
function cleanFx(f) {
  const o = {};
  for (const k in FX) { const x = num(f?.[k], k === 'hours' ? 0 : -FX[k][1], FX[k][1]); if (x) o[k] = x; }
  if (ID.test(f?.who)) { o.who = f.who; o.like = num(f.like, -100, 100); }
  if (ID.test(f?.item)) { const n = Math.round(num(f.count ?? 1, -20, 20)); if (n) { o.item = f.item; o.count = n; } }
  if (ID.test(f?.foe)) o.foe = f.foe;
  if (ID.test(f?.story)) o.story = f.story;
  if (['alone', 'together', 'client', 'onstage', 'stage', 'private', 'locked', 'unlocked', 'askkey', 'refused', 'play', 'madeover', 'dare'].includes(f?.moment)) o.moment = f.moment;
  if (own(PARTS, f?.ink?.part) && str(f.ink.text, 60)) o.ink = { part: f.ink.part, kind: f.ink.kind === 'tattoo' ? 'tattoo' : 'writing', text: str(f.ink.text, 60) };
  return o;
}
const cleanChoice = c => ({ label: str(c?.label, 120) || 'Continue', text: str(c?.text, 4000), fx: cleanFx(c?.fx), risk: num(c?.risk, 0, 100), badText: str(c?.badText, 4000), badFx: cleanFx(c?.badFx),
  min: { stat: own(NEEDS, c?.min?.stat) ? c.min.stat : '', n: num(c?.min?.n, 0, 1000) }, has: ID.test(c?.has) ? c.has : '', when: own(WHENS, c?.when) ? c.when : 'any', sleep: c?.sleep === true, trait: own(TRAITS, c?.trait) ? c.trait : '' });
const cleanActions = a => (Array.isArray(a) ? a : []).slice(0, 12).map(x => ({ ...cleanChoice(x), daily: x?.daily === true }));
const cleanCond = c => ({ k: own(COND, c?.k) ? c.k : '', a: str(c?.a, 90), dir: c?.dir === 'below' ? 'below' : 'above', n: num(c?.n, -100, 1000) });
const CLEAN = {
  stories(s) {
    s = s && typeof s === 'object' ? s : {};
    const ids = new Set(), where = p => own(PLACES, p) || ID.test(p) ? p : '';
    const raw = (Array.isArray(s.scenes) ? s.scenes : []).slice(0, 80).map((x, i) => { let id = /^[a-z0-9_-]{1,40}$/i.test(x?.id) && typeof x.id === 'string' ? x.id : 's' + (i + 1); while (ids.has(id)) id += 'x'; ids.add(id); return [id, x || {}]; });
    if (!raw.length) { raw.push(['s1', {}]); ids.add('s1'); }
    const to = x => ids.has(x) ? x : '';
    return { id: idOf(s.id), name: str(s.name, 60) || 'Untitled story', on: s.on !== false, repeat: s.repeat === true, place: where(s.place) || 'any', when: own(WHENS, s.when) ? s.when : 'any', chance: num(s.chance ?? 35, 1, 100), cond: cleanCond(s.cond),
      scenes: raw.map(([id, x], i) => ({ id, name: str(x.name, 60), text: str(x.text, 6000), extras: (Array.isArray(x.extras) ? x.extras : []).slice(0, 6).map(e => ({ if: cleanCond(e?.if), text: str(e?.text, 3000) })),
        place: i ? where(x.place) : '', when: i && own(WHENS, x.when) ? x.when : 'any', wait: i ? Math.round(num(x.wait, 0, 60)) : 0, clue: str(x.clue, 200), ending: str(x.ending, 80),
        choices: (Array.isArray(x.choices) ? x.choices : []).slice(0, 6).map(c => ({ ...cleanChoice(c), next: to(c?.next), badNext: to(c?.badNext), onWin: to(c?.onWin), onLose: to(c?.onLose), onFlee: to(c?.onFlee), mark: str(c?.mark, 60), show: cleanCond(c?.show) })) })) };
  },
  events(e) {
    e = e && typeof e === 'object' ? e : {};
    const text = str(e.text, 4000);
    return {
      id: idOf(e.id), name: str(e.name, 80) || text.slice(0, 40) || 'Untitled event',
      place: own(PLACES, e.place) || ID.test(e.place) ? e.place : 'any',
      when: own(WHENS, e.when) ? e.when : 'any', sky: own(SKIES, e.sky) ? e.sky : '', cond: cleanCond(e.cond),
      chance: num(e.chance ?? 15, 1, 100), repeat: e.repeat !== false, on: e.on !== false,
      after: typeof e.after === 'string' && /^[a-z0-9]{3,40}(:\d)?$/i.test(e.after) ? e.after : '',
      need: { stat: own(NEEDS, e.need?.stat) ? e.need.stat : '', dir: e.need?.dir === 'above' ? 'above' : 'below', n: num(e.need?.n, 0, 1000) },
      bond: { who: ID.test(e.bond?.who) ? e.bond.who : '', dir: e.bond?.dir === 'below' ? 'below' : 'above', n: num(e.bond?.n, -100, 100) },
      has: ID.test(e.has) ? e.has : '',
      text, choices: (Array.isArray(e.choices) ? e.choices : []).slice(0, 5).map(cleanChoice)
    };
  },
  places(p) {
    p = p && typeof p === 'object' ? p : {};
    return { id: idOf(p.id), name: str(p.name, 30), text: str(p.text, 4000), color: own(COLORS, p.color) ? p.color : 'orange', when: own(WHENS, p.when) ? p.when : 'any', on: p.on !== false,
      area: ID.test(p.area) ? p.area : 'home', buys: num(p.buys, 0, 100), actions: cleanActions(p.actions) };
  },
  areas(p) {
    p = p && typeof p === 'object' ? p : {};
    return { id: idOf(p.id), name: str(p.name, 24), text: str(p.text, 4000), scene: own(SCENES, p.scene) ? p.scene : 'city', links: [...new Set((Array.isArray(p.links) ? p.links : []).filter(x => ID.test(x) && x !== p.id))].slice(0, 6),
      cans: num(p.cans ?? 100, 0, 200), rob: num(p.rob ?? 15, 0, 100), fountain: p.fountain === true, bus: p.bus === true, on: p.id === 'home' || p.on !== false, actions: cleanActions(p.actions) };
  },
  items(p) {
    p = p && typeof p === 'object' ? p : {};
    return { id: idOf(p.id), name: str(p.name, 40), text: str(p.text, 600), value: num(p.value, 0, 500), use: p.use === true, hot: p.hot === true, locks: p.locks === true, fx: cleanFx(p.fx), perk: own(PERKS, p.perk) ? p.perk : '',
      slot: own(OLD_SLOTS, p.slot) ? OLD_SLOTS[p.slot] : own(SLOTS, p.slot) ? p.slot : '', short: p.short === true, full: p.full === true, cut: ['f', 'm'].includes(p.cut) ? p.cut : '', tint: own(TINT_IDS, p.tint) ? p.tint : '', like: ID.test(p.like) ? p.like : '', looks: num(p.looks, -40, 40), allure: num(p.allure, -40, 40), guard: num(p.guard, 0, 20), warm: num(p.warm ?? (own(WARM, p.id) ? WARM[p.id][0] : SLOT_WARM[p.slot] || 0), 0, 12), dry: num(p.dry ?? (own(WARM, p.id) ? WARM[p.id][1] : 0), 0, 100) };
  },
  foes(p) {
    p = p && typeof p === 'object' ? p : {};
    const ev = x => ID.test(x) ? x : '';
    return { id: idOf(p.id), name: str(p.name, 40), text: str(p.text, 4000), area: ID.test(p.area) ? p.area : 'none', when: own(WHENS, p.when) ? p.when : 'any', wants: own(WANTS, p.wants) ? p.wants : 'money',
      hp: num(p.hp ?? 45, 10, 200), str: num(p.str ?? 8, 1, 40), skill: num(p.skill ?? 15, 0, 100), cash: num(p.cash, 0, 500), style: own(STYLES_F, p.style) ? p.style : '', onWin: ev(p.onWin), onLose: ev(p.onLose), onFlee: ev(p.onFlee) };
  },
  moves(p) {
    p = p && typeof p === 'object' ? p : {}; const one = (o, k, d) => own(o, k) ? k : d;
    return { id: idOf(p.id), name: str(p.name, 50), text: str(Array.isArray(p.text) ? p.text.join('\n') : p.text, 6000), phase: one({ start: 1, middle: 1, late: 1 }, p.phase, 'middle'), mood: one({ slow: 1, playful: 1, sure: 1, close: 1 }, p.mood, 'close'), heat: num(p.heat ?? 8, -10, 30), ease: num(p.ease ?? 2, -20, 30), kink: own(KINKS, p.kink) ? p.kink : '', free: p.free === true, on: p.on !== false };
  },
  people(p) {
    p = p && typeof p === 'object' ? p : {};
    const ids = a => (Array.isArray(a) ? a : []).filter(ID.test).slice(0, 4), L = p.look || {}, one = (o, k, d) => own(o, k) ? k : d, lines = (a, n) => (Array.isArray(a) ? a : typeof a === 'string' ? a.split('\n') : []).map(x => str(x, 600)).filter(Boolean).slice(0, n);
    return { id: idOf(p.id), name: str(p.name, 40), about: str(p.about, 600), start: num(p.start, -100, 100), on: p.on !== false, age: p.age ? Math.round(num(p.age, 18, 110)) : 30, pro: one(PRONOUNS, p.pro, 'they'), romance: p.romance === true, jealous: p.jealous === true, keymood: ['fine', 'into', 'hurt'].includes(p.keymood) ? p.keymood : '', kinks: Object.fromEntries(Object.keys(KINKS).filter(k => Array.isArray(p.kinks) ? p.kinks.includes(k) : p.kinks?.[k] === true).map(k => [k, true])),
      look: { skin: one(SKIN, L.skin, 's3'), hair: one(HAIR, L.hair, 'brown'), style: one(STYLES, L.style, 'short'), build: one(BUILDS, L.build, 'average'), coat: one(COATS, L.coat, 'slate'), shape: one(SHAPES, L.shape, ''), beard: one(BEARDS, L.beard, '') }, dress: Object.fromEntries(DRESSED.map(s => [s, typeof p.dress?.[s] === 'string' && /^(none|[a-z0-9]{3,40}(:#[0-9a-f]{6})?)$/i.test(p.dress?.[s]) ? p.dress[s] : '']).filter(x => x[1])),
      hello: Object.fromEntries(['cold', 'neutral', 'warm', 'close'].map(k => [k, str(p.hello?.[k], 600)])), chat: lines(p.chat, 12), facts: (Array.isArray(p.facts) ? p.facts : []).slice(0, 8).map(f => ({ n: num(f?.n, -100, 100), text: str(f?.text, 800) })).filter(f => f.text),
      loves: ids(p.loves), hates: ids(p.hates), week: (Array.isArray(p.week) ? p.week : []).slice(0, 8).map(w => ({ when: one(WHENS, w?.when, 'any'), days: one(DAYS, w?.days, 'all'), place: own(PLACES, w?.place) || ID.test(w?.place) ? w.place : '' })).filter(w => w.place) };
  }
};
for (const k of KINDS) for (const x of WORLD[k]) base[k][x.id] = CLEAN[k](x);
const merge = () => { for (const k of KINDS) all[k] = { ...base[k], ...mine[k] }; };
merge();
const usable = (kind, x) => kind === 'stories' ? x.scenes[0].text : kind === 'events' ? x.text : x.name;

/* ---------- god mode: nothing drops, everything is open, free and unlocked ---------- */
const god = () => !!State.variables.god, NEED_BARS = ['thirst', 'hunger', 'energy', 'hygiene'];
for (const [name, cheat] of Object.entries({
  add: (stat, n) => n < 0 && NEED_BARS.includes(stat), earn: n => n < 0, checkCollapse: () => true, isOpen: () => true, laborProblem: () => true
})) {
  const real = setup[name], answer = { checkCollapse: true, isOpen: true, laborProblem: '' }[name];
  setup[name] = (...a) => god() && cheat(...a) ? answer : real(...a);
}
function toggleGod() {
  if (place === 'Collapse') { State.variables.area = 'home'; place = 'Street'; }       // walk straight out of the clinic
  else { State.variables = JSON.parse(JSON.stringify(saved.vars)); place = saved.place; }
  const v = State.variables;
  if (v.god) {
    v.money = v.god.money;
    for (const k of NEED_BARS) v[k] = Math.max(v.god[k], 40);                          // never drop someone back into a collapse
    delete v.god;
  } else {
    v.god = { money: v.money }; for (const k of NEED_BARS) { v.god[k] = v[k]; v[k] = 100; }
    v.money = Math.max(v.money, 100); v.sickUntil = 0; v.collapsed = '';
  }
  render();
}

/* ---------- playing events ---------- */
const isTime = when => { const h = setup.hourOfDay(), w = WHENS[when]; return (h >= w[1] && h < w[2]) || h + 24 < w[2]; };
const onStreet = d => d === 'Street' || d.startsWith('area:');
const happensAt = (p, d) => own(MOMENTS, d) || own(MOMENTS, p) || d === 'Jail' ? p === d : d.startsWith('with:') ? 'with:' + p === d : p === 'any' || (p === d && p !== 'linked') || 'place:' + p === d || 'area:' + p === d || (p === 'outside' && onStreet(d)) || (p === 'home' && d === 'Street');

/* ---------- items ---------- */
const carrying = id => State.variables.bag?.[id] || 0;
const itemName = (id, n = 1) => (Math.abs(n) > 1 ? Math.abs(n) + ' x ' : '') + (all.items[id]?.name || 'something');
function giveItem(id, n) { const v = State.variables, left = Math.max(0, carrying(id) + n); v.bag = { ...v.bag, [id]: left }; if (!left) delete v.bag[id]; }
const perk = k => Object.keys(State.variables.bag || {}).some(id => all.items[id]?.perk === k);
const bagList = () => Object.keys(State.variables.bag || {}).filter(id => all.items[id]).sort((a, b) => all.items[a].name.localeCompare(all.items[b].name));

/* ---------- districts ---------- */
const areaNow = () => all.areas[State.variables.area] ? State.variables.area : 'home';
const streetOf = id => id === 'home' ? 'Street' : 'area:' + id;
setup.here = () => { const a = all.areas[areaNow()]; return { cans: a.cans / 100 * (perk('cans') ? 1.25 : 1), rob: god() ? 0 : a.rob / (perk('safe') ? 2 : 1), sleep: perk('sleep') ? 2 : 0 }; };
const areasOn = () => Object.values(all.areas).filter(a => a.on);
function neighbours(id) {
  const out = new Set(areasOn().filter(a => a.links.includes(id)).map(a => a.id));
  for (const l of all.areas[id]?.links || []) if (all.areas[l]?.on) out.add(l);
  out.delete(id);
  return [...out];
}
function blocksTo(from, to) {
  const dist = { [from]: 0 }, q = [from];
  for (const x of q) for (const n of neighbours(x)) if (!(n in dist)) { dist[n] = dist[x] + 1; q.push(n); }
  return dist[to];
}
const walkTime = blocks => blocks * WALK_HOURS * (perk('walk') ? 0.75 : 1);
const mins = h => { const m = Math.round(h * 60); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} hr${m % 60 ? ` ${m % 60} min` : ''}`; };
/* Built-in districts have fixed spots. New ones take the free spot nearest to what they connect to, never in the sea. */
function mapSpots() {
  const at = {}, used = new Set(), put = (id, x, y) => { at[id] = [x, y]; used.add(x + ',' + y); };
  for (const id in MAP_POS) put(id, ...MAP_POS[id]);
  for (const a of areasOn().filter(a => !MAP_POS[a.id]).sort((x, y) => x.id < y.id ? -1 : 1)) {
    const [tx, ty] = at[a.links.find(l => at[l])] || at.home; let best;
    for (let y = -9; y <= 3; y++) for (let x = 0; x < 4; x++) { if (used.has(x + ',' + y)) continue; const d = Math.hypot(x - tx, y - ty); if (!best || d < best[0]) best = [d, x, y]; }
    if (best) put(a.id, best[1], best[2]);
  }
  return at;
}
PASSAGES.Map = () => {
  const v = State.variables, cur = areaNow(), at = mapSpots(), list = areasOn().filter(a => at[a.id]);
  const sel = all.areas[v.mapSel]?.on ? v.mapSel : cur, top = Math.min(...list.map(a => at[a.id][1])), rows = 4 - top, cols = Math.max(...list.map(a => at[a.id][0])) + 1;
  const mid = id => [at[id][0] * 100 + 50, (at[id][1] - top) * 100 + 50];
  let roads = '';
  list.forEach(a => neighbours(a.id).forEach(n => {
    if (a.id > n || !at[n]) return;
    const [x, y] = mid(a.id), [X, Y] = mid(n), far = Math.abs(x - X) + Math.abs(y - Y) > 100, bend = far ? 30 : 0;
    roads += `<path d="M${x} ${y}Q${(x + X) / 2 + bend} ${(y + Y) / 2 - bend} ${X} ${Y}"/>`;
  }));
  const tiles = list.map(a => { const [x, y] = at[a.id]; return link(a.name + (a.id === cur ? ' (you)' : ''), 'Map', () => { v.mapSel = a.id; }, `t-${a.scene}${a.id === cur ? ' cur' : ''}${a.id === sel ? ' sel' : ''}`, `left:${x / cols * 100}%;top:${(y - top) / rows * 100}%;width:${100 / cols}%;height:${100 / rows}%`); }).join('');
  let o = `<div class="map${cols > 3 ? ' small' : ""}" style="--rows:${rows}"><svg viewBox="0 0 ${cols * 100} ${rows * 100}" preserveAspectRatio="none" aria-hidden="true">${roads}</svg>${tiles}</div><div class="sea" aria-hidden="true">The sea</div>\n`;
  const a = all.areas[sel], known = byName('places').filter(p => p.on && p.area === sel).map(p => p.name);
  if (sel === 'flats1') known.push('Building office (rooms to rent)'); if (sel === 'lantern1') known.push('Crane\'s table', 'Tattoo parlor', 'Marigold House'); if (sel === 'old1') known.push('Walk-in clinic');
  if (sel === 'home') known.unshift('Corner market', 'Laundromat', 'Soup kitchen', 'Labor hall', 'Hostel');
  o += `<h2>${esc(a.name)}</h2>\n${esc(a.text)}\n`;
  if (known.length) o += `Here: ${esc(known.join(', '))}.\n`;
  if (heatIn(sel) >= 15) o += `The police there are ${heatWord(heatIn(sel))}.\n`;
  if (sel !== cur) {
    const blocks = blocksTo(cur, sel), h = setup.hourOfDay(), go = () => { v.area = sel; v.mapSel = ''; };
    if (blocks) o += link(`Walk there (${mins(walkTime(blocks))})`, streetOf(sel), () => { if (setup.pass(walkTime(blocks))) { go(); train(blocks * .2); } }) + '\n';
    if (all.areas[cur].bus && a.bus) {
      if (h < BUS.from && !god()) o += 'No buses until 5 AM.\n';
      else if (v.money < BUS.cost) o += `The bus costs $${BUS.cost}. You don't have it.\n`;
      else o += link(`Take the bus ($${BUS.cost}, ${mins(BUS.hours)})`, streetOf(sel), () => { setup.earn(-BUS.cost); if (setup.pass(BUS.hours)) go(); }) + '\n';
    } else o += (a.bus ? 'There\'s no bus stop where you are.' : 'No bus goes there.') + '\n';
    if (!blocks && !a.bus) o += 'No road goes there yet. Connect it in the game maker.\n';
  }
  return o + link('Put the map away', 'Street', () => { v.mapSel = ''; });
};
const trouble = () => (areaNow() === 'lantern1' && tradeOn() && (isTime('late') || god()) ? link('Work the row', 'Row', () => {}) + '\n' : '') + dareLink() + link('Look for trouble', 'Crime', () => {}) + '\n';
const mapLink = () => link('Open the city map', 'Map', () => { State.variables.mapSel = ''; }, 'main') + '\n';
const doors = id => byName('places').filter(p => p.on && p.area === id).map(p => link(p.name, 'place:' + p.id, () => setup.walk()) + '\n').join('') + extraDoors(id);
function showArea(a) {
  const d = doors(a.id);
  return `${esc(a.text)}\n${a.cans && setup.isOpen('cans') ? link('Collect cans (2 hours)', 'Street', () => setup.collectCans()) + '\n' : ''}`
    + (a.fountain && setup.isOpen('fountain') ? link('Drink from the fountain (free)', 'Street', () => setup.drinkFountain()) + '\n' : '')
    + (a.id === 'uni1' ? uniLinks() : '') + actionList(a, 'Street') + '\n' + mapLink() + (d ? '<h2>Go to</h2>\n' + d : '') + (['old1', 'tide1'].includes(a.id) ? danceDoor('busk', 'Street') : '') + trouble()
    + '<h2>Rest</h2>\n' + link('Wait 30 minutes', 'Street', () => setup.wait(0.5)) + '\n' + link('Wait 2 hours', 'Street', () => setup.wait(2)) + '\n' + link('Find somewhere to sleep rough', 'Sleep Rough', () => {});
}
/* Why a choice can't be picked right now, or ''. */
function blocked(c) {
  if (god()) return '';
  const v = State.variables, cost = -(c.fx.money || 0), m = c.min;
  if (!testing && !isTime(c.when)) return `only ${WHENS[c.when][0].replace(/^.*?, /, '')}`;
  if (cost > v.money) return `you need ${setup.cash(cost)}`;
  if (c.has && !carrying(c.has) && !wearing(c.has)) return `you need ${itemName(c.has)}`;
  if (c.fx.item && c.fx.count < 0 && carrying(c.fx.item) < -c.fx.count) return `you need ${itemName(c.fx.item, c.fx.count)}`;
  if (m.stat && statOf(m.stat) < m.n) return m.stat === 'money' ? `you need ${setup.cash(m.n)}` : m.stat === 'day' ? `not until day ${m.n}` : `you need ${m.n} ${NEEDS[m.stat].toLowerCase()}`;
  return '';
}
function canFire(e, dest) {
  const v = State.variables, log = v.evLog || {};
  if (!e.on || !e.text || !happensAt(e.place, dest)) return false;
  if (e.has && !carrying(e.has) && !wearing(e.has)) return false;
  if (!isTime(e.when) || !holdsSky(e.sky) || !holds(e.cond)) return false;
  if (e.id in log && (!e.repeat || (v.minutes < log[e.id] + REST && !own(MOMENTS, e.place)))) return false;
  if (e.after && !(e.after in log)) return false;
  if (e.need.stat) { const x = statOf(e.need.stat); if (e.need.dir === 'above' ? x <= e.need.n : x >= e.need.n) return false; }
  if (e.bond.who) { if (!all.people[e.bond.who]) return false; const x = liking(e.bond.who); if (e.bond.dir === 'above' ? x <= e.bond.n : x >= e.bond.n) return false; }
  return true;
}
function pickEvent(dest) {
  if (!own(PLACES, dest) && !customPlace(dest) && !customArea(dest) && !personAt(dest)) return null;
  const hits = Object.values(all.events).filter(e => canFire(e, dest) && random(1, 100) <= e.chance);
  return hits.length ? hits[random(0, hits.length - 1)] : null;
}
function fxText(fx) {
  return Object.keys(FX).filter(k => fx[k]).map(k => k === 'hours' ? `${fx[k]} hr` : k === 'money' ? `${fx[k] < 0 ? '-' : '+'}$${Math.abs(fx[k])}` : `${fx[k] > 0 ? '+' : ''}${fx[k]} ${k === 'phys' ? 'physique' : k === 'desire' ? 'arousal' : k === 'heat' ? 'police attention' : k === 'rep' ? 'street name' : k === 'delin' ? 'delinquency' : k}`)
    .concat(all.people[fx.who] && fx.like ? `${all.people[fx.who].name} likes you ${fx.like > 0 ? 'more' : 'less'}` : [])
    .concat(all.items[fx.item] ? (fx.count > 0 ? '+' : '-') + itemName(fx.item, fx.count) : [])
    .concat(fx.ink ? `${fx.ink.kind === 'tattoo' ? 'new tattoo' : 'writing'} on your ${PART_WORDS[fx.ink.part]}` : []).join(', ');
}
function applyChoice(e, i) {
  const v = State.variables, c = e.choices[i];
  v.evLog = { ...v.evLog, [e.id]: v.minutes };
  if (!c) return;
  v.evLog[e.id + ':' + i] = v.minutes;
  resolve(c);
}
/* Rolls the risk and applies what happens. Used by event choices and place actions. */
const warm = n => n > 0 ? Math.max(1, Math.round(n * (.7 + looks() / 200 + skill('charm') / 200))) : n;     // good looks and charm win people over faster
function resolve(c) {
  const v = State.variables;
  const bad = c.risk && random(1, 100) <= helped(c), fx = { ...(bad ? c.badFx : c.fx) };
  if (fx.money) fx.money = tips(c, fx.money);
  const words = bad ? c.badText : c.text, sums = fxText(fx);
  if (words || sums) setup.say([words, sums && `(${sums})`].filter(Boolean).join(' '));
  if (all.people[fx.who]) v.likes = { ...v.likes, [fx.who]: Math.max(-100, Math.min(100, liking(fx.who) + warm(fx.like || 0))) };
  const how = bad ? 'bad' : 'good';
  if (fx.hours && !setup.pass(fx.hours, !!c.sleep)) return how;
  if (all.items[fx.item]) giveItem(fx.item, fx.count);
  if (fx.money) setup.earn(fx.money);
  for (const k of ['thirst', 'hunger', 'energy', 'hygiene']) if (fx[k]) setup.add(k, fx[k]);
  if (fx.phys) train(fx.phys);
  if (fx.stress) addStress(fx.stress);
  if (fx.desire) addDesire(fx.desire);
  if (fx.heat) addHeat(fx.heat);
  if (fx.delin) delinq(fx.delin);
  if (fx.rep) addRep(fx.rep);
  if (fx.moment) v.pendMoment = fx.moment;
  if (fx.ink) addMark(fx.ink.part, fx.ink.kind, fx.ink.text);
  if (own(SKILLS, c.trait)) learn(c.trait, bad ? .8 : 1.6);
  if (all.foes[fx.foe]) v.pend = fx.foe;
  if (all.stories[fx.story]) v.pendStory = fx.story;
  setup.checkCollapse();
  return how;
}
PASSAGES.Event = () => {
  const v = State.variables, e = v.ev.event, back = v.ev.back;
  let o = esc(e.text) + '\n';
  if (!e.choices.length) return o + link('Continue', back, () => applyChoice(e, -1));
  e.choices.forEach((c, i) => {
    const no = blocked(c);
    o += no ? `\n${esc(c.label)}: ${esc(no)}.\n` : '\n' + link(c.label, back, () => applyChoice(e, i)) + '\n';
  });
  if (!links.length) o += link('Walk away', back, () => applyChoice(e, -1));
  return o;
};
function actionList(p, dest) {
  const v = State.variables, day = setup.day();
  return p.actions.map((a, i) => {
    const key = p.id + ':' + i, no = blocked(a), cost = -(a.fx.money || 0);
    const tag = [cost > 0 && setup.cash(cost).replace('.00', ''), a.fx.hours && mins(a.fx.hours), a.trait && a.risk && `${TRAITS[a.trait].toLowerCase()} helps`].filter(Boolean).join(', ');
    if (a.daily && !testing && !god() && v.did?.[key] === day) return `\n${esc(a.label)}: come back tomorrow.\n`;
    if (no) return `\n${esc(a.label)}: ${esc(no)}.\n`;
    return '\n' + link(a.label + (tag ? ` (${tag})` : ''), dest, () => { v.did = { ...v.did, [key]: day }; resolve(a); }) + '\n';
  }).join('');
}
function showPlace(p) {
  const here = 'place:' + p.id;
  let o = '';
  if (!testing && !god() && !isTime(p.when)) o += `Closed. Hours: ${esc(WHENS[p.when][0].toLowerCase())}.\n`;
  else {
    o += esc(p.text) + '\n' + actionList(p, here) + (p.id === 'half1' ? '\n' + mendList((l, f) => link(l, here, f) + '\n', true) : '') + (p.id === 'bar1' ? '\n' + danceDoor('bar', here) : '');
    if (p.buys) {
      const hot = hotGoods().length ? '\nThey won\'t touch anything stolen.\n' : '', goods = bagList().filter(id => !all.items[id].hot).map(id => [id, Math.round(all.items[id].value * p.buys) / 100]).filter(g => g[1] > 0);
      o += '\n<h2>Sell</h2>\n' + (goods.map(([id, pay]) => link(`${itemName(id)} (${setup.cash(pay)})`, here, () => { giveItem(id, -1); setup.earn(pay); setup.say(`Sold: ${itemName(id)} for ${setup.cash(pay)}.`); })).join('\n') || 'You have nothing they want.') + '\n' + hot;
    }
  }
  return o + '\n' + link('Back to the street', 'Street', () => setup.walk());
}
/* Text for any place, built in or made by the player. */
function passage(name) {
  const who = personAt(name); if (who) return showPerson(who);
  if (onStreet(name)) wasOut = true; else if (own(SHOPS, name) || customPlace(name) || name === 'Sleep Rough') wasOut = false;
  let body = placeText(name); if (onStreet(name) && !testing) body = body.replace('\n', () => '\n' + skyLine() + '\n');
  if (['Start', 'Create', 'Kinks', 'Play', 'Meet', 'Close', 'After', 'Sight', 'Dare', 'Struggle', 'Exam', 'Lecture', 'Map', 'Event', 'Story', 'Fight', 'Collapse', 'TestDone', 'Sleep Rough'].includes(name) || testing) return body;
  const lift = liftLink(name), here = hereList(name), text = lift ? body.replace(/(<button data-i="\d+">Back to the street)/, m => lift + m) : body;
  return here ? text.replace('\n', () => '\n' + here) : text;       // right under the description
}
function placeText(name) {
  const p = customPlace(name); if (p) return p.id === 'lib1' && isTime(p.when) ? showPlace(p).replace('\n', () => '\n' + (uni()?.cur.length ? link('Get your books out', 'Books', () => { State.variables.booksBack = name; }) + '\n' : '')) : showPlace(p);
  const a = customArea(name); if (a) return showArea(a);
  const body = PASSAGES[name]();
  if (name === 'Market' && setup.isOpen('market')) {
    const shelf = ['water1', 'sand1', 'soap1'].map(id => all.items[id]).map(x => State.variables.money < x.value ? '' : link(`${x.name} to go (${setup.cash(x.value).replace('.00', '')})`, 'Market', () => { setup.earn(-x.value); giveItem(x.id, 1); setup.say(`You put it in your bag: ${x.name}.`); }) + '\n').join('');
    return body.replace(/(<button data-i="\d+">Back to the street)/, m => shelf + m);
  }
  if (name !== 'Street') return body;
  const home = all.areas.home;
  return body.replace(/^[^\n]*/, () => esc(home.text)).replace('<h2>Go to</h2>', () => actionList(home, 'Street') + '\n' + mapLink() + '<h2>Go to</h2>').replace('<h2>Rest</h2>', () => doors('home') + trouble() + '<h2>Rest</h2>');
}
function drawBag() {
  const list = testing ? [] : bagList(), v = State.variables;
  $('bag').hidden = !list.length;
  $('bcount').textContent = `Your bag (${list.reduce((n, id) => n + carrying(id), 0)})`;
  $('blist').innerHTML = list.map(id => { const x = all.items[id]; return `<div class="ev"><strong>${esc(x.name)}${carrying(id) > 1 ? ` x ${carrying(id)}` : ''}</strong><span class="soft">${esc([x.text, x.perk && `Helps with: ${PERKS[x.perk].toLowerCase()}.`].filter(Boolean).join(' '))}</span>${x.slot && clothesNote(x) ? `<span class="soft">${clothesNote(x)}</span>` : ''}${x.slot && place !== 'Collapse' && place !== 'Fight' ? `<button data-wear="${id}">Wear it</button>` : ''}${x.use && place !== 'Collapse' && place !== 'Fight' ? `<button data-use="${id}">Use it${fxText(x.fx) ? ` (${esc(fxText(x.fx))})` : ''}</button>` : ''}</div>`; }).join('');
}
function useItem(id) { const x = all.items[id]; if (!carrying(id)) return; giveItem(id, -1); setup.say(`You use it: ${x.name}.`); resolve({ fx: x.fx, text: '' }); }
const placeOk = name => !!(own(PASSAGES, name) || customPlace(name) || customArea(name) || personAt(name));
function signFor(name) { if (name === 'Private' || name === 'Dressing') name = 'Club'; if (name === 'Sight' || name === 'Dare') name = streetOf(areaNow()); if (name === 'Kinks') name = State.variables.kinkBack && State.variables.kinkBack !== 'Kinks' ? State.variables.kinkBack : 'Street'; if (name === 'Stage' && State.variables.show?.at && State.variables.show.at !== 'club') return signFor(VENUES[State.variables.show.at].back); if (personAt(name)) return signFor(State.variables.talkBack || 'Street'); const p = customPlace(name); return p ? [p.name, COLORS[p.color][1]] : SHOPS[name]; }
PASSAGES.TestDone = () => '<h2>End of test</h2>\nYour real run hasn\'t changed.\n' + link('Back to the game maker', 'TestDone', () => {});

/* ---------- saving ---------- */
const EKEY = 'city-survival-events';
let dirty = {}, db = null, pushing = false, stampN = 0;      // dirty: 'events/id' still to be sent
try {
  const s = JSON.parse(localStorage.getItem(EKEY));
  for (const k of KINDS) for (const x of Object.values(s?.[k] || {})) { const c = CLEAN[k](x); mine[k][c.id] = c; }
  for (const id in s?.dirty || {}) dirty[id.includes('/') ? id : 'events/' + id] = s.dirty[id];
} catch (e) {}
merge();
const keep = () => { merge(); try { localStorage.setItem(EKEY, JSON.stringify({ ...mine, dirty })); } catch (e) {} };
const status = t => { $('estatus').textContent = t; };
const itemAt = path => { const [k, id] = path.split('/'); return mine[k]?.[id]; };
async function push() {
  if (!db || pushing) return;
  pushing = true;
  try {
    for (let path; (path = Object.keys(dirty)[0]);) {
      const stamp = dirty[path], x = itemAt(path), ref = db.doc(path);
      if (x) await ref.set(JSON.parse(JSON.stringify(x))); else await ref.delete();
      if (dirty[path] === stamp) delete dirty[path];
      keep();
    }
    status('Saved to your account.');
  } catch (e) { status('Couldn\'t save online. Your work is kept in this browser for now.'); }
  pushing = false;
}
function store(kind, id, x) {
  if (x) mine[kind][id] = x; else delete mine[kind][id];
  if (LOCAL.includes(kind)) { keep(); return status('Kept on this device only.'); }
  dirty[kind + '/' + id] = Date.now() + ':' + stampN++; keep();
  if (db) push(); else status('Kept in this browser for now.');
}
const same = (kind, a, b) => { const f = o => JSON.stringify(Object.keys(o).sort().map(k => CLEAN[kind](o[k]))); return f(a) === f(b); };
async function connect() {
  try { db = await window.claude?.use?.('db') || null; } catch (e) { db = null; }
  if (!db) { status('Kept in this browser only. Use Copy everything for a backup.'); return; }
  for (const kind of KINDS.filter(k => !LOCAL.includes(k))) {
    let first = true;
    db.collection(kind).onSnapshot(s => {
      if (s.metadata?.fromCache) return;
      // An empty first answer never wipes what this browser holds: send it up again instead.
      if (first && !s.docs.length) for (const id in mine[kind]) dirty[kind + '/' + id] ??= 'again';
      first = false;
      const next = {}, was = mine[kind];
      s.docs.forEach(d => { const x = CLEAN[kind]({ ...d.data(), id: d.id }); if (!(kind + '/' + x.id in dirty)) next[x.id] = x; });
      for (const path in dirty) { const [k, id] = path.split('/'); if (k === kind && was[id]) next[id] = was[id]; }
      mine[kind] = next; keep();
      if (!same(kind, was, next)) { if (!$('elist').hidden) drawList(); else if (!$('game').hidden && !testing && kind !== 'events' && kind !== 'stories') refresh(); }
      if (Object.keys(dirty).length) push(); else status('Saved to your account.');
    }, () => status('Can\'t reach your saved work. Changes are kept in this browser.'));
  }
}

/* ---------- the maker ---------- */
const TEMPLATES = { events: {
  'Blank event': { text: '', choices: [blankChoice()] },
  'Risky job': { name: 'Night courier', place: 'Street', when: 'night', chance: 35, text: 'A man in a parked car rolls his window down. "Package across the district. No questions. Thirty bucks."', choices: [
    { label: 'Take the package', text: 'Nobody stops you. He pays in folded tens.', fx: { money: 30, hours: 2, energy: -5 }, risk: 30, badText: 'Two men step out of an alley. They take the package, and your cash with it.', badFx: { money: -20, hours: 2, energy: -20 } },
    { label: 'Keep walking', text: 'The window rolls back up.' }] },
  'Lucky find': { name: 'Dropped wallet', place: 'any', chance: 5, text: 'There\'s a wallet in the gutter. A few bills, and an ID with an address.', choices: [
    { label: 'Keep the cash', text: 'You drop the rest in a mailbox.', fx: { money: 18 } },
    { label: 'Return it', text: 'The woman at the door insists on feeding you.', fx: { hours: 1, hunger: 40, thirst: 20 } }] },
  'Meet someone': { name: 'Meet Dez', place: 'Soup Kitchen', repeat: false, chance: 35, text: 'The man beside you has forty years of weather on his face. "New, huh? I\'m Dez. You\'re working the wrong alleys."', choices: [
    { label: 'Ask him what he means', text: 'He draws you a map on a napkin.', fx: { hours: 0.5 } },
    { label: 'Nod and look away', text: 'He shrugs and goes back to his stew.' }] }
}, places: {
  'Blank place': { actions: [blankChoice()] },
  'Food stall': { name: 'Noodle cart', color: 'red', when: 'evening', text: 'Steam, a bare bulb, four plastic stools. The cook doesn\'t look up.', actions: [
    { label: 'Buy a bowl', text: 'It burns your tongue and you don\'t care.', fx: { money: -7, hunger: 45, thirst: 10 } },
    { label: 'Ask for leftovers', text: 'She slides you half a bowl without a word.', fx: { hunger: 20 }, risk: 50, badText: '"Buy or move."', badFx: {}, daily: true }] },
  'Workplace': { name: 'Car wash', color: 'teal', when: 'morning', text: 'Cash in hand, no questions. The water is freezing.', actions: [
    { label: 'Wash cars', text: 'Your hands are raw, but it\'s honest money.', fx: { money: 14, hours: 4, energy: -10, hygiene: 10 }, risk: 15, badText: 'A scratched door comes out of your pay.', badFx: { money: 5, hours: 4, energy: -10 }, daily: true }] },
  'Hangout': { name: 'Pool hall', color: 'green', when: 'night', text: 'Low lamps, slow music, people who know each other.', actions: [
    { label: 'Play for money', text: 'You sink the last ball and scoop up the bills.', fx: { money: 10, hours: 1 }, risk: 55, badText: 'You scratch on the eight.', badFx: { money: -10, hours: 1 } },
    { label: 'Sit and warm up', text: 'Nobody bothers you for an hour.', fx: { hours: 1, energy: 10 } }] }
}, people: {
  'Blank person': {},
  'Friendly face': { name: 'Dez', about: 'Forty years on these streets. Knows every alley.', start: 10 },
  'Hard case': { name: 'Marla', about: 'Runs things after dark. Doesn\'t like strangers.', start: -20 }
}, items: {
  'Blank item': {},
  'Food or drink': { name: 'Hot coffee', text: 'Burnt, but hot.', value: 2, use: true, fx: { energy: 12, thirst: 5 } },
  'Useful gear': { name: 'Rain poncho', text: 'Bright yellow, one tear.', value: 8, perk: 'sleep' },
  'Clothing': { name: 'Red dress shirt', text: 'Somebody\'s good shirt, once.', value: 14, slot: 'upper', looks: 9, allure: 8 },
  'Something to sell': { name: 'Broken watch', text: 'Stopped at 4:10.', value: 20 }
}, foes: {
  'Blank opponent': {},
  'Street robber': { name: 'The man in the grey cap', text: 'He steps out from between two parked cars. "Wallet. Come on."', area: 'any', when: 'late', wants: 'money', hp: 45, str: 8, skill: 20, cash: 8 },
  'Tough fighter': { name: 'The bouncer', text: 'He cracks his neck and takes off his watch.', wants: 'hurt', hp: 80, str: 12, skill: 45, cash: 20 },
  'Sparring partner': { name: 'Your partner', text: 'Gloves up, chin down.', wants: 'spar', hp: 45, str: 5, skill: 25 }
}, moves: {
  'Blank move': {},
  'Something tender': { name: 'Rest your forehead on theirs', phase: 'middle', mood: 'close', heat: 7, ease: 7, text: '{Who} breathe{s} in when you breathe out.' }
}, areas: {
  'Blank district': { links: ['home'], actions: [] },
  'Market district': { name: 'Night market', scene: 'neon', links: ['lantern1', 'old1'], bus: true, rob: 22, text: 'Strings of bulbs, smoke from a hundred grills, and three languages in every argument.', actions: [
    { label: 'Carry boxes for a stall', text: 'He pays you in coins and skewers.', fx: { money: 8, hunger: 15, hours: 2, energy: -6 }, daily: true }] },
  'Empty place': { name: 'Old fairground', scene: 'woods', links: ['pines1'], cans: 60, rob: 8, text: 'A dead carousel under a torn canopy. The horses still have their eyes.', actions: [
    { label: 'Search the ticket booth', text: 'A roll of old bills wedged behind the drawer.', fx: { money: 6, hours: 1 }, risk: 60, badText: 'Mouse nests.', badFx: { hours: 1 }, daily: true }] }
} };
const TABS = { events: ['Events', 'event', 'Events pop up while you play. Start from an example and change the words, or start blank. Set Where to a private moment to replace that fade to black with your own scene.'],
  places: ['Places', 'place', 'Places show up on the street under "Go to". Each one has its own things to do.'],
  people: ['People', 'person', 'People remember you. In any event or place, a choice can change how much someone likes you.'],
  items: ['Items', 'item', 'Any choice can give or take an item. The player carries them in a bag, and can sell them to places that buy things.'],
  areas: ['Districts', 'district', 'Districts are the areas on the city map. Put places in them, and give each one its own things to do on the street.'],
  foes: ['Fights', 'opponent', 'Opponents can jump the player on the street, or a choice in any event or place can start the fight.'],
  moves: ['Close', 'move', 'What the player can do, turn by turn, when they\'re close with somebody. Rewrite the built-in ones or add your own, as explicit as you like. These stay on this device: they\'re never saved online.'] };
let draft = null, before = '', tab = 'stories';
const opts = (o, cur) => Object.entries(o).map(([k, t]) => `<option value="${esc(k)}"${String(cur) === k ? ' selected' : ''}>${esc(Array.isArray(t) ? t[0] : t)}</option>`).join('');
const get = p => p.split('.').reduce((o, k) => o?.[k], draft);
const put = (p, x) => { const ks = p.split('.'), last = ks.pop(); ks.reduce((o, k) => o[k], draft)[last] = x; };
const area = (p, label, hint) => `<label for="${p}">${label}</label><textarea id="${p}" data-p="${p}" rows="3" placeholder="${esc(hint)}">${esc(get(p) || '')}</textarea>`;
const line = (p, label, hint) => `<label for="${p}">${label}</label><input id="${p}" data-p="${p}" maxlength="${p === 'name' ? { places: 30, people: 40 }[tab] || 80 : 120}" autocomplete="off" placeholder="${esc(hint)}" value="${esc(get(p) || '')}">`;
const pick = (p, label, o) => `<label for="${p}">${label}</label><select id="${p}" data-p="${p}">${opts(o, get(p))}</select>`;
const PCT = { risk: 1, rob: 1, cans: 1, buys: 1 };
const shown = (k, n) => PCT[k] ? (n || 0) + '%' : (k === 'hours' || k === 'n' || k === 'start' || ['age', 'wait', 'value', 'hp', 'str', 'skill', 'cash', 'guard', 'warm', 'dry'].includes(k) || !n) ? String(n || 0) : (n > 0 ? '+' : '') + n;
const tick = (p, label) => `<label class="tick"><input type="checkbox" id="${p}" data-p="${p}"${get(p) ? ' checked' : ''}> ${label}</label>`;
const names = (kind, none, skip) => ({ ...(none ? { '': none } : {}), ...Object.fromEntries(byName(kind).filter(x => x.id !== skip).map(x => [x.id, x.name])) });
const step = (p, label) => { const k = p.split('.').pop(); return `<div class="step"><span>${label}</span><div><button type="button" data-s="${p}" data-d="-1" aria-label="${label} down">&minus;</button><output id="o-${p}">${shown(k, get(p))}</output><button type="button" data-s="${p}" data-d="1" aria-label="${label} up">+</button></div></div>`; };
const more = p => { const open = get(p + '.item') || get(p + '.who') || get(p + '.foe') || get(p + '.story') || get(p + '.moment') || get(p + '.ink.text'); return `<details${open ? ' open' : ''}><summary>Items, people, fights and stories</summary>${itemRow(p)}${whoRow(p)}${pick(p + '.foe', 'Starts a fight with', names('foes', 'Nobody'))}${pick(p + '.story', 'Starts a story', names('stories', 'None', tab === 'stories' ? draft.id : ''))}${pick(p + '.moment', 'Leads to a private moment', { '': 'No', ...MOMENTS })}${inkRow(p)}</details>`; };
const inkRow = p => { if (!get(p + '.ink')) put(p + '.ink', { part: 'arms', kind: 'writing', text: '' }); return `${line(p + '.ink.text', 'Puts words on their skin', 'Leave empty for none')}<div class="two"><div>${pick(p + '.ink.part', 'Where', PARTS)}</div><div>${pick(p + '.ink.kind', 'How', { writing: 'Written', tattoo: 'Tattooed' })}</div></div>`; };
const steps = p => `<div class="steps">${Object.keys(FX).map(k => step(p + '.' + k, FX[k][0])).join('')}</div>` + more(p);
const itemRow = p => `${pick(p + '.item', 'Item gained or lost', names('items', 'None'))}<div id="count-${p}"${get(p + '.item') ? '' : ' hidden'}>${step(p + '.count', 'How many (minus takes them away)')}</div>`;
const peopleOpts = none => ({ '': none, ...Object.fromEntries(byName('people').map(x => [x.id, x.name])) });
const whoRow = p => Object.keys(all.people).length ? `${pick(p + '.who', 'Whose opinion of you changes?', peopleOpts('Nobody\'s'))}<div id="like-${p}"${get(p + '.who') ? '' : ' hidden'}>${step(p + '.like', 'How much they like you')}</div>` : '';
const choiceSet = (list, i, title) => { const p = `${list}.${i}`, tale = list.startsWith('scenes'), c = Object.assign(get(p), { ...(tale ? storyChoice() : blankChoice()), ...get(p) }); return `<fieldset><legend>${title} ${i + 1}</legend>
    ${line(p + '.label', 'Button text', list === 'actions' ? 'Buy a bowl' : 'Take the package')}
    ${area(p + '.text', tale ? 'What happens right after (optional)' : 'What happens', 'Nobody stops you.')}${tale ? storyRows(p) + `<details><summary>What it costs or gives</summary>${steps(p + '.fx')}</details>` : steps(p + '.fx')}
    ${step(p + '.risk', 'Chance it goes wrong')}
    ${pick(p + '.trait', 'What helps it go right', TRAITS)}
    <details${c.min.stat || c.has || c.sleep || c.when !== 'any' ? ' open' : ''}><summary>Requirements</summary>
      <div class="two"><div>${pick(p + '.min.stat', 'Needs at least', NEEDS)}</div>${step(p + '.min.n', 'This much')}</div>
      ${pick(p + '.has', 'Needs to be carrying (they keep it)', names('items', 'Nothing'))}
      ${pick(p + '.when', 'Only at this time', WHENS)}
      ${tick(p + '.sleep', 'This is sleep, so it doesn\'t tire them out')}</details>
    <div id="bad-${p}"${c.risk ? '' : ' hidden'}>${area(p + '.badText', 'What happens if it goes wrong', 'Two men step out of an alley.')}${steps(p + '.badFx')}</div>
    ${list === 'actions' ? `<label class="tick"><input type="checkbox" id="${p}.daily" data-p="${p}.daily"${c.daily ? ' checked' : ''}> Only once a day</label>` : ''}
    <button data-rm="${p}">Remove this ${title.toLowerCase()}</button></fieldset>`; };

const card = (e, about) => { const own_ = !!mine[tab][e.id], built = !!base[tab][e.id], some = tab === 'people' || tab === 'items', fixed = e.id === 'home' || tab === 'foes';
  return `<div class="ev"><strong>${esc(e.name)}</strong><span class="soft">${esc(about(e))}${e.on === false ? ', turned off' : ''}</span>
    <div class="row${some ? ' few' : ''}"><button data-edit="${e.id}">Edit</button>${some ? '' : `<button data-try="${e.id}">Try it</button>`}${some || fixed ? '' : `<button data-on="${e.id}">${e.on ? 'Turn off' : 'Turn on'}</button>`}${own_ ? `<button data-del="${e.id}">${built ? 'Undo edits' : 'Delete'}</button>` : ''}</div></div>`; };
function drawList() {
  const box = id => $('elist').querySelector(id)?.open ? ' open' : '', io = box('#io'), city = box('#city'), pasted = $('paste')?.value || '';
  const list = byName(tab).filter(x => mine[tab][x.id]), built = byName(tab).filter(x => !mine[tab][x.id]);
  const n = (x, w) => `${x} ${w}${x === 1 ? '' : 's'}`;
  const about = { stories: s => `${n(s.scenes.length, 'scene')}, ${n(new Set(s.scenes.map(x => x.ending).filter(Boolean)).size, 'named ending')}. Starts: ${placeName(s.place).toLowerCase()}, ${WHENS[s.when][0].split(',')[0].toLowerCase()}`,
    events: e => `${placeName(e.place)}, ${WHENS[e.when][0].split(',')[0].toLowerCase()}, ${e.chance}%`,
    places: p => `In ${all.areas[p.area]?.name || 'a district you deleted'}. ${WHENS[p.when][0]}. ${n(p.actions.length, 'thing')} to do`,
    people: p => `${p.week.length ? `Now at: ${placeOfPerson(p)}. ` : ''}Feels: ${feeling(liking(p.id)).toLowerCase()} (${liking(p.id)})`,
    items: x => [x.value ? `Worth $${x.value}` : 'Can\'t be sold', x.use && 'can be used', x.slot && 'clothing', x.perk && 'helps with ' + PERKS[x.perk].toLowerCase()].filter(Boolean).join(', '),
    areas: a => `${n(Object.values(all.places).filter(p => p.area === a.id).length + (a.id === 'home' ? 5 : 0), 'place')}, ${n(neighbours(a.id).length, 'road')}${a.bus ? ', bus stop' : ''}`,
    foes: f => `${f.area === 'none' ? 'Only when a choice starts it' : f.area === 'any' ? 'Any street' : all.areas[f.area]?.name || 'A deleted district'}. Health ${f.hp}, strength ${f.str}, skill ${f.skill}`,
    moves: x => `${PHASES[x.phase]}. ${CLOSE_MOODS[x.mood]}${x.kink ? `. ${KINKS[x.kink][0]}` : ''}. ${n(x.text.split('\n').filter(Boolean).length, 'line')}` }[tab];
  $('elist').innerHTML = `<h1>Game maker</h1>
  <div class="tabs">${KINDS.map(k => `<button data-tab="${k}" aria-pressed="${k === tab}">${TABS[k][0]}</button>`).join('')}</div>
  <p class="soft">${TABS[tab][2]}</p>
  <h2>Make a new one</h2><div class="two">${Object.keys(TEMPLATES[tab]).map(t => `<button data-new="${t}">${t}</button>`).join('')}</div>
  <h2>Your ${TABS[tab][0].toLowerCase()} (${list.length})</h2>${list.length ? '' : '<p class="soft">None yet.</p>'}${list.map(e => card(e, about)).join('')}
  ${built.length ? `<details id="city"${city}><summary>Already in the game (${built.length})</summary><p class="soft">Change any of these too. You can always undo your edits.</p>${built.map(e => card(e, about)).join('')}</details>` : ''}
  <details id="io"${io}><summary>Copy, paste, or use an AI</summary>
    <p class="soft">Give the instructions to any AI, ask it for anything on these tabs, then paste its answer below.</p>
    <button data-copy="ai">Copy instructions for an AI</button><button data-copy="all">Copy everything I made</button>
    <label for="paste">Paste here</label><textarea id="paste" rows="4"></textarea><button data-paste>Add what I pasted</button><p id="pnote" role="status"></p></details>
  <button data-play class="main">Back to the game</button>`;
  $('paste').value = pasted;
}
const peoplePlaces = () => { const o = { ...PLACES, ...Object.fromEntries(byName('areas').filter(a => a.id !== 'home').map(a => [a.id, a.name + ', on the street'])), ...names('places') }; for (const k of ['any', 'linked', 'outside', 'alone', 'together', 'client', 'onstage', 'stage', 'private', 'locked', 'unlocked', 'askkey', 'refused', 'play', 'madeover', 'dare', 'Room', 'Jail']) delete o[k]; return o; };
const COATNAMES = { night: 'Night blue', rust: 'Rust', moss: 'Moss', wine: 'Wine', slate: 'Slate', sand: 'Sand', plum: 'Plum', ink: 'Ink' };
const wearOpts = s => { const cur = draft.dress?.[s], o = { '': 'The usual', none: 'Nothing', ...Object.fromEntries(byName('items').filter(x => x.slot === s).map(x => [x.id, x.name])) }; if (cur && !(cur in o)) o[cur] = `${all.items[cur.split(':')[0]]?.name || 'Something'}, in their own color`; return o; };
/* The doll in the editor, redrawn after every change. */
function drawPreview() {
  const box = $('dollprev'); if (!box || !draft) return; try { if (tab === 'people') { const p = CLEAN.people({ ...draft, chat: [] }); box.innerHTML = dollPic(dollOf(p), 'full', p.name); }
  if (tab === 'items') { const x = CLEAN.items(draft), was = all.items[x.id]; all.items[x.id] = x; box.innerHTML = x.slot ? dollPic(doll({ ...me() }, { ...(x.slot === 'outer' ? { upper: 'tee1' } : {}), ...(['underlower', 'legs', 'genitals', 'lower'].includes(x.slot) || x.full ? {} : { lower: 'jeans1' }), [x.slot]: x.id }), 'full', x.name) : ''; if (was) all.items[x.id] = was; else delete all.items[x.id]; } } catch (e) { box.innerHTML = ''; }
}
const FORMS = {
  events() {
    const afters = { '': 'No, it can happen any time' };
    for (const e of byName('events')) if (e.id !== draft.id) { afters[e.id] = `After "${e.name}"`; e.choices.forEach((c, i) => { afters[`${e.id}:${i}`] = `After "${e.name}", if they chose "${c.label}"`; }); }
    const ch = { ...CHANCES }; if (!(draft.chance in ch)) ch[draft.chance] = draft.chance + '%';
    const where = { ...PLACES, ...Object.fromEntries(byName('areas').filter(a => a.id !== 'home').map(a => [a.id, a.name + ', on the street'])), ...names('places'), ...Object.fromEntries(byName('people').map(p => [p.id, 'While talking to ' + p.name])) }; if (draft.place === 'home') draft.place = 'Street'; if (!(draft.place in where)) where[draft.place] = placeName(draft.place);
    const sides = { above: 'above', below: 'below' };
    return `${line('name', 'Name (only you see this)', 'Night courier')}
    ${area('text', 'What the player reads', 'A man in a parked car rolls his window down.')}
    ${pick('place', 'Where', where)}${pick('when', 'When', WHENS)}${pick('sky', 'In what weather', SKIES)}${pick('chance', 'How often', ch)}
    <label class="tick"><input type="checkbox" id="repeat" data-p="repeat"${draft.repeat ? ' checked' : ''}> It can happen more than once</label>
    <details${draft.after || draft.need.stat || draft.has || draft.bond.who ? ' open' : ''}><summary>Extra rules</summary>
      ${pick('after', 'Does it follow another event?', afters)}
      ${pick('need.stat', 'Only if the player\'s', NEEDS)}
      <div class="two"><div>${pick('need.dir', 'is', sides)}</div>${step('need.n', 'This number')}</div>
      ${pick('has', 'Only if they\'re carrying', names('items', 'No rule'))}
      ${Object.keys(all.people).length ? `${pick('bond.who', 'Only if this person', peopleOpts('No rule'))}
      <div class="two"><div>${pick('bond.dir', 'likes you', sides)}</div>${step('bond.n', 'This number')}</div>
      <p class="soft">Feelings run from -100 (hates you) to 100 (devoted). 15 is "likes you" and 45 is "trusts you".</p>` : '<p class="soft">Add someone under People to make events depend on how they feel about you.</p>'}</details>
    ${draft.choices.map((c, i) => choiceSet('choices', i, 'Choice')).join('')}
    ${draft.choices.length < 5 ? '<button data-addc="choices">Add a choice</button>' : ''}`;
  },
  places: () => `${line('name', 'Name on the sign', 'Noodle cart')}
    ${area('text', 'What the player sees there', 'Steam, a bare bulb, four plastic stools.')}
    ${pick('area', 'Which district', names('areas'))}${pick('when', 'Open', WHENS)}${pick('color', 'Sign color', COLORS)}
    ${step('buys', 'Buys the player\'s items, paying this much of their value')}
    ${draft.actions.map((c, i) => choiceSet('actions', i, 'Thing to do')).join('')}
    ${draft.actions.length < 8 ? '<button data-addc="actions">Add a thing to do</button>' : ''}`,
  people: () => `${line('name', 'Name', 'Dez')}
    ${area('about', 'Who they are (shown once you\'ve met)', 'Forty years on these streets. Knows every alley.')}
    <div class="two"><div>${step('age', 'Age')}</div><div>${pick('pro', 'Pronouns', PRONOUNS)}</div></div>
    ${step('start', 'How they feel about you at first')}
    <h2>Where they are</h2><p class="soft">The first line that fits the time is used. With none, they never show up on their own.</p>
    ${draft.week.map((w, i) => `<fieldset><legend>Routine ${i + 1}</legend>${pick(`week.${i}.when`, 'When', WHENS)}${pick(`week.${i}.days`, 'Days', DAYS)}${pick(`week.${i}.place`, 'Where', { '': 'Pick a place', ...peoplePlaces() })}<button data-rml="week.${i}">Remove</button></fieldset>`).join('')}${draft.week.length < 8 ? '<button data-addl="week">Add to their routine</button>' : ''}
    <h2>What they say</h2>${area('hello.cold', 'Hello, if they dislike you', 'She keeps her eyes on the door.')}${area('hello.neutral', 'Hello, if they barely know you', '"Help you?"')}${area('hello.warm', 'Hello, if they like you', 'She moves her bag off the chair.')}${area('hello.close', 'Hello, if they trust you', 'She was already smiling.')}
    ${area('chat', 'Small talk, one per line', 'He tells you about the winter the river froze.')}
    <h2>What they'd tell a friend</h2>${draft.facts.map((f, i) => `<fieldset><legend>Secret ${i + 1}</legend>${step(`facts.${i}.n`, 'Once they like you this much')}${area(`facts.${i}.text`, 'What they tell you', 'She was at sea for eleven years.')}<button data-rml="facts.${i}">Remove</button></fieldset>`).join('')}${draft.facts.length < 8 ? '<button data-addl="facts">Add a secret</button>' : ''}
    <h2>Gifts and romance</h2>${pick('loves.0', 'Loves', names('items', 'Nothing special'))}${pick('loves.1', 'Also loves', names('items', 'Nothing special'))}${pick('hates.0', 'Hates', names('items', 'Nothing special'))}
    ${tick('romance', 'They can be more than a friend')}${tick('jealous', 'They mind if you see other people')}${pick('keymood', 'If they hold your key while you do sex work', { '': 'Decide from whether they\'re jealous', fine: 'They\'re fine with it', into: 'They like it', hurt: 'It hurts them' })}
    <h2>What they'd enjoy with you</h2><p class="soft">Only comes up if the player has it switched on too, and only if they can be more than a friend.</p>${Object.keys(KINKS).map(k => tick('kinks.' + k, KINKS[k][0])).join('')}
    <h2>How they look</h2><div class="two"><div>${pick('look.skin', 'Skin', SKIN)}</div><div>${pick('look.build', 'Build', BUILDS)}</div><div>${pick('look.hair', 'Hair color', HAIR)}</div><div>${pick('look.style', 'Hair', STYLES)}</div><div>${pick('look.shape', 'Figure', SHAPES)}</div><div>${pick('look.beard', 'Facial hair', BEARDS)}</div><div>${pick('look.coat', 'Coat color', COATNAMES)}</div></div><div id="dollprev"></div><h2>What they wear</h2><div class="two">${DRESSED.map(s => `<div>${pick('dress.' + s, SLOTS[s], wearOpts(s))}</div>`).join('')}</div>
    <p class="soft">Feelings run from -100 (hates you) to 100 (devoted). To write scenes with them, make a story or event and set Where to "While talking to" them.</p>`,
  items: () => `${line('name', 'Name', 'Hot coffee')}${area('text', 'What it is', 'Burnt, but hot.')}
    ${step('value', 'What it\'s worth in dollars (0 means it can\'t be sold)')}
    ${pick('perk', 'Carrying it helps with', PERKS)}
    ${tick('hot', 'It\'s stolen goods: only Rook buys it, and the police take it')}${tick('use', 'The player can use it up')}
    ${pick('slot', 'Can it be worn?', SLOTS)}
    <div id="slotbox"${draft.slot ? '' : ' hidden'}>${step('looks', 'Attractiveness')}${step('allure', 'Allure')}${step('guard', 'Protection in fights')}${step('warm', 'Warmth')}${step('dry', 'Keeps the rain out (0 to 100)')}${tick('short', 'Short: leaves the belly or legs bare')}${tick('locks', 'Genitals only: it locks, and has a key')}${tick('full', 'Upper only: covers the lower body too, like a dress')}${pick('cut', 'Whose clothes are these? (for crossdressing)', { '': 'Anybody\'s', f: 'Women\'s', m: 'Men\'s' })}<div class="two"><div>${pick('tint', 'Color', TINT_IDS)}</div><div>${pick('like', 'Drawn like', { '': 'Go by the name', ...Object.fromEntries(byName('items').filter(x => x.slot === draft.slot && x.slot && DRAWN[x.id]).map(x => [x.id, x.name])) })}</div></div><div id="dollprev"></div></div>
    <div id="usebox"${draft.use ? '' : ' hidden'}><h2>What using it does</h2>${steps('fx')}</div>`,
  foes: () => { const after = { '': 'The usual' }; for (const e of byName('events')) after[e.id] = `Play "${e.name}"`; for (const e of byName('stories')) after[e.id] = `Start the story "${e.name}"`;
    return `${line('name', 'Name (starts a sentence, like "The mugger")', 'The mugger')}${area('text', 'What the player reads when it starts', 'He steps out from between two parked cars.')}
    ${pick('area', 'Where they jump the player', { none: 'Nowhere, only when a choice starts it', any: 'Any street', ...names('areas') })}${pick('when', 'When', WHENS)}
    ${pick('wants', 'What they want', WANTS)}
    ${pick('style', 'How they fight', STYLES_F)}
    <div class="steps">${step('hp', 'Health')}${step('str', 'Strength')}${step('skill', 'Skill')}${step('cash', 'Cash they carry')}</div>
    <h2>What happens after</h2><p class="soft">Leave these on "The usual", or pick an event or story you wrote. Set its Where to "Only when something else leads to it".</p>
    ${pick('onWin', 'If the player wins', after)}${pick('onLose', 'If the player loses', after)}${pick('onFlee', 'If the player gets away', after)}`; },
  moves: () => `${line('name', 'Button text', 'Kiss their shoulder')}${area('text', 'What happens. One version per line, picked at random', '{Who} laugh{s} into your hair.')}
    <p class="soft">{who} is their name. {he}, {him} and {his} become their pronouns. {s} and {es} go on verbs, so "{He} laugh{s}" is right for everybody. {is}, {was} and {has} work too.</p>
    ${pick('phase', 'When it shows up', PHASES)}${pick('mood', 'What kind of move is it?', CLOSE_MOODS)}${pick('kink', 'Only if the player is into', { '': 'Nothing in particular', ...Object.fromEntries(Object.keys(KINKS).map(k => [k, KINKS[k][0]])) })}
    ${step('heat', 'How much it warms things up')}${step('ease', 'How much it puts them at ease')}${tick('free', 'Hide it while the player is locked')}`,
  areas: () => `${line('name', 'Name on the map', 'Night market')}${area('text', 'What the player sees there', 'Strings of bulbs and smoke from a hundred grills.')}
    ${pick('scene', 'What it looks like', SCENES)}
    ${draft.id === 'home' ? '' : pick('links.0', 'Road to', names('areas', 'No road', draft.id)) + pick('links.1', 'Another road to', names('areas', 'No road', draft.id))}
    ${tick('bus', 'It has a bus stop')}${draft.id === 'home' ? '' : tick('fountain', 'It has a drinking fountain')}
    ${step('cans', 'How good the can collecting is')}${step('rob', 'Chance of being robbed while sleeping here')}
    ${draft.actions.map((c, i) => choiceSet('actions', i, 'Thing to do')).join('')}
    ${draft.actions.length < 8 ? '<button data-addc="actions">Add a thing to do</button>' : ''}`
};
function drawForm() {
  if (tab === 'stories' && sceneAt >= 0) {
    $('eform').innerHTML = `<button data-outline>Back to the story</button><h1>${sceneAt ? 'Scene' : 'Opening scene'}</h1>${FORMS.stories()}
    <button data-outline class="main">Done with this scene</button><button data-tryscene>Try it from here</button>${sceneAt ? '<button data-rmscene>Delete this scene</button>' : ''}`;
    return;
  }
  $('eform').innerHTML = `<h1>${all[tab][draft.id] ? 'Edit' : 'New'} ${TABS[tab][1]}</h1>${FORMS[tab]()}
  <p id="ferr" role="alert"></p>
  <button data-save class="main">Save</button>${tab === 'stories' ? '<button data-tryscene>Try it without saving</button>' : tab === 'people' || tab === 'items' ? '' : '<button data-savetry>Save and try it</button>'}<button data-cancel>Cancel</button>`;
  drawPreview();
}
function show(view) {
  $('game').hidden = view !== 'game'; $('view').style.display = view === 'game' ? '' : 'none';
  $('maker').hidden = view === 'game' || view === 'dev'; $('dev').hidden = view !== 'dev'; $('elist').hidden = view !== 'list'; $('eform').hidden = view !== 'form';
  if (view === 'list') drawList(); if (view === 'form') drawForm();
  scrollTo(0, 0);
}
function edit(e) { sceneAt = -1; draft = JSON.parse(JSON.stringify(e)); if (tab === 'people') draft.chat = draft.chat.join('\n'); before = JSON.stringify(draft); show('form'); }
function tryItem(e) {
  if (tab === 'stories') return tryStory(e, 0);
  testing = true;
  const v = State.variables; Object.assign(v, { money: Math.max(v.money, 100), thirst: 70, hunger: 70, energy: 70, hygiene: 70, collapsed: '', msg: '' });
  if (tab === 'places') { place = 'place:' + e.id; v.area = e.area; } else if (tab === 'areas') { place = streetOf(e.id); v.area = e.id; } else if (tab === 'foes') startFight(e, 'TestDone'); else if (tab === 'moves') { const p = byName('people').find(x => x.romance); startClose({ who: p.id, then: 'test', back: 'TestDone', ease: 60 }); v.close.heat = { start: 12, middle: 45, late: 80 }[e.phase]; } else { v.ev = { event: e, back: 'TestDone' }; place = 'Event'; } show('game'); render();
}
function endTest() { testing = null; testStory = null; refresh(); show(draft ? 'form' : 'list'); }
function saveDraft() {
  const f = tab === 'events' ? 'text' : 'name';
  if (!draft[f].trim()) { $('ferr').textContent = f === 'text' ? 'Write what the player reads first.' : 'Give it a name first.'; $(f).focus(); return null; }
  if (tab === 'stories' && !draft.scenes[0].text.trim()) { $('ferr').textContent = 'Write the opening scene first.'; return null; }
  if (draft.actions) draft.actions = draft.actions.filter(a => a.label.trim() || a.text.trim());   // drop ones left empty
  const e = CLEAN[tab](draft); store(tab, e.id, e); draft = null; return e;
}
const aiText = () => `Write content for Haven City Stories, a text survival game set in Haven City. The player is an adult who arrived with $20 and gets by on collecting cans. Every character is an adult. Everyone who lives in the city is a man or a trans woman, and there are no children anywhere in it.
Reply with only one JSON object. Leave out any of the lists you don't need. It looks like this:
${JSON.stringify({ stories: [{ id: 'suitcase1', name: 'The suitcase', place: 'outside', when: 'late', chance: 35, scenes: [
    { id: 'open', name: 'Opening', text: 'What the player reads.', choices: [{ label: 'Take it', next: 'alone' }, { label: 'Hide', trait: 'stealth', risk: 40, text: 'It works.', next: 'alone', badText: 'It doesn\'t.', badNext: 'caught' }, { label: 'Leave it', text: 'What happens.', next: '' }] },
    { id: 'alone', name: 'Alone with it', text: 'What the player reads.', choices: [{ label: 'Open it', mark: 'opened the suitcase', next: 'deliver' }, { label: 'Leave it shut', next: 'deliver' }] },
    { id: 'caught', name: 'Caught', text: 'What the player reads.', choices: [{ label: 'Fight', fx: { foe: 'mugger1' }, next: 'deliver', onLose: 'lost' }] },
    { id: 'deliver', name: 'Two days later', place: 'libra1', when: 'day', wait: 2, clue: 'Take it to the library in Old Town.', text: 'What the player reads.', extras: [{ if: { k: 'mark', a: 'opened the suitcase' }, text: 'Text that only shows if they opened it.' }], ending: 'Delivered', choices: [{ label: 'Lie about it', show: { k: 'mark', a: 'opened the suitcase' }, next: '' }, { label: 'Hand it over', next: '' }] },
    { id: 'lost', name: 'It\'s gone', text: 'What the player reads.', ending: 'Empty hands', choices: [] }] }],
  people: [{ id: 'dez1', name: 'Dez', age: 44, pro: 'he', about: 'One line about them.', start: 0, romance: false, jealous: false, look: { skin: 's4', hair: 'grey', style: 'short', build: 'average', coat: 'rust' }, hello: { cold: 'If he dislikes you.', neutral: 'If he barely knows you.', warm: 'If he likes you.', close: 'If he trusts you.' }, chat: ['Small talk.', 'More small talk.'], facts: [{ n: 15, text: 'Something he tells friends.' }], loves: ['coffee1'], hates: [], week: [{ when: 'evening', days: 'all', place: 'bar1' }] }],
  items: [{ id: 'coffee1', name: 'Hot coffee', text: 'One line.', value: 2, use: true, fx: { energy: 12 }, perk: '' }],
  foes: [{ id: 'robber1', name: 'The mugger', text: 'What the player reads.', area: 'any', when: 'late', wants: 'money', hp: 45, str: 8, skill: 20, cash: 8, onWin: '', onLose: '', onFlee: '' }],
  areas: [{ id: 'nightmarket1', name: 'Night market', scene: 'neon', links: ['lantern1'], bus: true, fountain: false, cans: 100, rob: 20, text: 'What the player sees.', actions: [] }],
  places: [{ id: 'noodles1', area: 'nightmarket1', name: 'Noodle cart', color: 'red', when: 'evening', text: 'What the player sees.', actions: [{ label: 'Buy a bowl', text: 'What happens.', fx: { money: -7, hunger: 45 }, daily: false }, { label: 'Buy a coffee to go', text: 'What happens.', fx: { money: -2, item: 'coffee1', count: 1 } }], buys: 0 }],
  events: [{ id: 'courier1', name: 'Night courier', place: 'Street', when: 'night', chance: 15, repeat: true, after: '', need: { stat: 'money', dir: 'below', n: 20 }, bond: { who: 'dez1', dir: 'above', n: 15 }, text: 'What the player reads.', choices: [{ label: 'Button text', text: 'What happens.', fx: { money: 30, energy: -10, hours: 2, who: 'dez1', like: 5 }, risk: 30, badText: 'What happens if it goes wrong.', badFx: { money: -20 } }] }] }, null, 1)}
Rules:
- id: 3 or more letters and numbers, no spaces, different for everything.
- stories are branching stories, and the best thing to write. The first scene opens the story. Every choice names the next scene, and different choices should lead to different scenes. Aim for 8 to 20 scenes, 3 or more endings, and choices that matter several scenes later. Avoid choices that all lead to the same place.
- next: a scene id, or empty to end the story. badNext: where it goes if the risk fails. onWin, onLose, onFlee: where it goes after a fight started with fx.foe. Name each ending in ending, on the scene where the story stops.
- A scene can wait: place, when and wait (days) hold it until the player is there at the right time. Always give a waiting scene a clue for the journal. Leave all three out and it plays at once.
- mark: a memory saved when that choice is picked. Any later scene, in this story or another, can check it.
- if (on extras) and show (on choices) are conditions: { k, a, dir, n }. k: mark or nomark (a is the memory), seen or noseen (a is storyid:sceneid), stat (a is a stat, dir above or below, n), bond (a is a person's id, dir, n), item or noitem (a is an item's id). A story can have cond in the same format for who it starts for.
- fx.story, in any event or place: starts a story. Give that story the place linked if it should only start that way.
- Story and event places: ${Object.keys(PLACES).join(', ')}, a district's id, or a place's id. when: ${Object.keys(WHENS).join(', ')}. color: ${Object.keys(COLORS).join(', ')}.
- people: every one is an adult, 18 or older. week is where they are: the first line that fits the time and day is used. days: all, week or end. place: like an event's place. facts are told once they like the player at least n. loves and hates are item ids. romance: true means they can date the player. kinks: an object like {"tease": true} of what they'd enjoy with the player, from ${Object.keys(KINKS).join(' ')}. keymood: fine, into or hurt, for how they take the player doing sex work while they hold the key. look options: skin ${Object.keys(SKIN).join(' ')}, hair ${Object.keys(HAIR).join(' ')}, style ${Object.keys(STYLES).join(' ')}, build ${Object.keys(BUILDS).join(' ')}, coat ${Object.keys(COATS).join(' ')}, shape: empty, straight or curved, beard: empty, stubble, beard or tache. dress: what they wear, an object like {"outer": "wool1", "hat": "cap1"} of item ids or none, for ${DRESSED.join(' ')}.
- A story or event whose place is a person's id happens while talking to them. Pair it with cond { k: 'bond' } so it waits until they like the player.
- Text can use {name}, {they}, {them} and {their} for the player.
- More conditions: dating or nodating (a is a person's id), from (a is ${Object.keys(FROM).join(', ')}).
- chance: percent, 1 to 100. Most should be 5 to 15.
- after: empty, or another event's id, or id:0 for that event's first choice, id:1 for its second.
- need.stat: empty, money, thirst, hunger, energy, hygiene or day. dir: below or above.
- bond: leave out, or the event only happens if that person's feeling is above or below n. Feelings run from -100 (hates you) to 100 (devoted). 15 is likes you, 45 is trusts you.
- fx and badFx: money, thirst, hunger, energy, hygiene (needs run 0 to 100, higher is better), hours, and who with like to change one person's feeling. Leave out any that don't change. Most like changes should be 3 to 10.
- risk: percent chance the bad outcome happens. Actions in places can use risk, badText and badFx too. daily: true means once a day.
- areas are districts on the city map. links: ids of the districts it has roads to. scene: ${Object.keys(SCENES).join(', ')}. cans: 0 to 200, how good can collecting is. rob: percent chance of being robbed while sleeping there. actions: things to do on the street, same format as in places.
- Every place needs an area: the id of the district it is in.
- moves: what the player can do, turn by turn, when they are close with a consenting adult. text: a few versions, one per line. {who} {he} {him} {his} are the other person, {s} {es} {is} {was} {has} fit the verb to them. phase: start, middle, late. mood: slow, playful, sure, close. heat and ease: 0 to 15. kink: empty or a kink id.
- items: value is dollars (0 can't be sold). use: true lets the player use it up for its fx. perk: empty, sleep, safe, cans or walk, for something that helps just by carrying it.
- fx can also hold item (an item's id) with count. A minus count takes the item away.
- A choice or action can have min: { stat, n } (needs at least that much), has: an item id they must be carrying, when: a time of day, and sleep: true if the hours are spent asleep.
- trait: what lowers risk for that choice, and the skill it trains: ${Object.keys(TRAITS).filter(k => k).join(', ')}. need.stat and min.stat can use these too. Skills run 0 to 100 and start at 0. looks usually sits around 50.
- fx.stress and fx.desire (arousal) change those, -30 to 30. High stress or arousal makes risky choices fail more. Characters are consenting adults, and intimate scenes fade out.
- fx.heat is police attention in that district (5 to 30 for a crime) and fx.rep is street name. Items with hot: true are stolen goods. Conditions record and norecord check whether the player has been arrested. An event with the place Jail happens behind bars.
- More conditions: islocked, worker and dancer need no a, and holdskey takes a person's id. Clothing in the genitals slot with locks: true is a chastity device. fx.moment can be alone, together, client, onstage, stage, private, locked, unlocked, askkey, refused, play, madeover or dare. into, notinto, shares and played take a kink id (${Object.keys(KINKS).join(' ')}); crossed, madeup, madeover, exposed, dared, rough and owes need no a. Clothing can have cut: f or m, and tint: ${Object.keys(TINT_IDS).filter(Boolean).join(' ')}. Everyone in a scene is an adult who has agreed to it.
- fx.phys changes physique. Exercise is 1 to 3, junk food is -1.
- Clothing is an item with slot: ${Object.keys(SLOTS).filter(k => k).join(', ')}, plus looks and allure (-20 to 20) and guard (0 to 10), warm (0 to 12) and dry (0 to 100, how well it keeps rain out). An event can have sky: ${Object.keys(SKIES).filter(k => k).join(', ')}. short: true leaves the belly or legs bare. full: true on an upper item covers the lower body too. Under layers only count when nothing covers them.
- fx.ink: { part, kind, text } puts writing or a tattoo on the player. part: ${Object.keys(PARTS).join(', ')}. kind: writing or tattoo. Writing washes off.
- Conditions can also use wears or nowears (a is an item's id) and shows or noshows (a is a body part, for a tattoo or writing people can see).
- foes are opponents for turn-by-turn fights. area: none, any, or a district's id. wants: money, hurt or spar. hp 30 to 90, str 5 to 14, skill 0 to 60. onWin, onLose and onFlee: empty, or the id of an event to play after. Give that event the place linked.
- fx.foe: the id of an opponent this choice starts a fight with.
- buys: 0, or the percent of an item's value that place pays when the player sells.
- 1 to 4 choices per event, 1 to 5 actions per place.
- Money is tight: a meal is $5, a hostel bed $15, a day of hard labor pays $80.
People already in the game: ${byName('people').map(p => `${p.name} (id ${p.id})`).join(', ') || 'none'}.
Districts: ${byName('areas').map(p => `${p.name} (id ${p.id})`).join(', ')}.
Stories: ${byName('stories').map(p => `${p.name} (id ${p.id})`).join(', ') || 'none'}.
Opponents: ${byName('foes').map(p => `${p.name} (id ${p.id})`).join(', ')}.
Items: ${byName('items').map(p => `${p.name} (id ${p.id})`).join(', ')}.
Places: ${byName('places').map(p => `${p.name} (id ${p.id})`).join(', ') || 'none'}.`;
async function copy(text, btn) {
  try { await navigator.clipboard.writeText(text); btn.textContent = 'Copied'; }
  catch (e) { $('paste').value = text; $('paste').select(); $('pnote').textContent = 'Copying was blocked, so the text is in the box. Copy it from there.'; }
}
function pasteIn() {
  const t = $('paste').value, note = $('pnote'); let got;
  try { got = JSON.parse(t.slice(t.search(/[[{]/), Math.max(t.lastIndexOf(']'), t.lastIndexOf('}')) + 1)); } catch (e) { note.textContent = 'That isn\'t complete. Copy the whole answer, including the first and last bracket.'; return; }
  if (Array.isArray(got)) got = { events: got };
  else if (!KINDS.some(k => Array.isArray(got[k]))) got = Array.isArray(got.scenes) ? { stories: [got] } : { events: [got] };
  let count = 0;
  for (const kind of ['people', 'items', 'areas', 'foes', 'places', 'moves', 'stories', 'events']) for (const raw of Array.isArray(got[kind]) ? got[kind] : []) {
    const x = CLEAN[kind](raw); if (!usable(kind, x)) continue;
    if (kind === 'events' && !own(PLACES, x.place) && !all.places[x.place] && !all.areas[x.place] && !all.people[x.place]) x.place = 'any';
    if (kind === 'places' && !all.areas[x.area]) x.area = 'home';
    store(kind, x.id, x); count++;
  }
  if (!count) { note.textContent = 'Nothing usable in that text.'; return; }
  $('paste').value = ''; drawList();
  $('pnote').textContent = `Added or updated ${count}.`; $('pnote').closest('details').open = true;
}
$('maker').addEventListener('input', () => setTimeout(drawPreview, 0));
$('maker').addEventListener('input', ev => {
  const p = ev.target.dataset.p; if (!p) return;
  put(p, ev.target.type === 'checkbox' ? ev.target.checked : p === 'chance' ? +ev.target.value : ev.target.value);
  const m = p.match(/^(.*fx)\.(who|item)$/i);
  if (m) {
    const k = m[2] === 'who' ? 'like' : 'count', n = m[2] === 'who' ? 5 : 1, q = m[1] + '.' + k;
    $(k + '-' + m[1]).hidden = !ev.target.value;
    if (ev.target.value && !get(q)) { put(q, n); $('o-' + q).textContent = '+' + n; }
  }
  storyInput(p, ev.target.value);
  if (p === 'slot') $('slotbox').hidden = !ev.target.value;
  if (p === 'use') $('usebox').hidden = !ev.target.checked;
});
$('maker').addEventListener('click', ev => {
  const b = ev.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.s) {
    const k = d.s.split('.').pop(), now = get(d.s) || 0, dir = +d.d;
    const big = /(need|min)\.n$/.test(d.s), cond = /(^cond|show|if)\.n$/.test(d.s), size = k === 'hours' ? 0.5 : ['count', 'wait', 'age', 'str', 'guard', 'phys', 'looks', 'allure', 'warm'].includes(k) ? 1 : (k === 'money' || k === 'value' || big) && Math.abs(now + dir) <= 10 ? 1 : 5;
    const max = big || cond ? 1000 : k === 'wait' ? 60 : { value: 500, count: 20, cans: 200, hp: 200, str: 40, cash: 500, guard: 20, warm: 12, dry: 100, looks: 40, allure: 40 }[k] || FX[k]?.[1] || 100, min = k === 'hp' ? 10 : k === 'age' ? 18 : k === 'str' ? 1 : PCT[k] || big || ['value', 'hours', 'skill', 'cash', 'guard', 'wait', 'warm', 'dry'].includes(k) ? 0 : cond ? -100 : -max;
    const x = Math.max(min, Math.min(max, now + dir * size)); put(d.s, x); $('o-' + d.s).textContent = shown(k, x);
    if (k === 'risk') for (const id of ['bad-', 'alt-']) { const box = $(id + d.s.slice(0, -5)); if (box) box.hidden = !x; }
  } else if (tab === 'stories' && storyClick(d)) return;
  else if (d.tab) { tab = d.tab; drawList(); }
  else if (d.new) {
    const e = CLEAN[tab]({ ...TEMPLATES[tab][d.new], id: newId() });
    if (d.new.startsWith('Blank')) { e.name = ''; if (e.choices) e.choices = [blankChoice()]; if (e.scenes) e.scenes[0].choices = [storyChoice(), storyChoice()]; if (tab === 'places') e.actions = [blankChoice()]; }
    edit(e);
  }
  else if (d.edit) edit(all[tab][d.edit]);
  else if (d.try) tryItem(all[tab][d.try]);
  else if (d.on) { store(tab, d.on, { ...all[tab][d.on], on: !all[tab][d.on].on }); drawList(); }
  else if (d.del) { if (b.textContent !== 'Sure?') b.textContent = 'Sure?'; else { store(tab, d.del, null); drawList(); } }
  else if (d.copy) copy(d.copy === 'ai' ? aiText() : JSON.stringify(Object.fromEntries(KINDS.map(k => [k, Object.values(mine[k])])), null, 1), b);
  else if ('paste' in d) pasteIn();
  else if ('play' in d) { show('game'); refresh(); }
  else if (d.addc) { const l = get(d.addc); l.push(tab === 'stories' ? storyChoice() : blankChoice()); drawForm(); $(`${d.addc}.${l.length - 1}.label`).focus(); }
  else if (d.addl) { get(d.addl).push(d.addl === 'week' ? { when: 'day', days: 'all', place: '' } : { n: 15, text: '' }); drawForm(); }
  else if (d.rml) { const [l, i] = d.rml.split('.'); draft[l].splice(+i, 1); drawForm(); }
  else if (d.rm) { const ks = d.rm.split('.'), at = +ks.pop(); get(ks.join('.')).splice(at, 1); drawForm(); }
  else if ('save' in d) { if (saveDraft()) show('list'); }
  else if ('savetry' in d) { const e = saveDraft(); if (e) tryItem(e); }
  else if ('cancel' in d) { if (JSON.stringify(CLEAN[tab](draft)) !== JSON.stringify(CLEAN[tab](JSON.parse(before || '{}'))) && b.textContent === 'Cancel') b.textContent = 'Tap again to lose your changes'; else { draft = null; show('list'); } }
});
$('god').addEventListener('click', toggleGod);
$('make').addEventListener('click', () => show(draft ? 'form' : 'list'));
