/* =====================================================================
   WEATHER, WARMTH AND WEAR
   The sky is worked out from the clock and v.skySeed, so nothing about it is stored, and looking at the forecast can't change it.
   v.wet = 0 to 100   v.chill = -100 freezing to 100 overheating   v.skyShift = days the calendar has been moved (dev mode)   v.skyForce = { k, until } (dev mode)
   ===================================================================== */
const SKY = { warmest: 80, coldest: 30, swing: 8, drift: 9,            // degrees Fahrenheit
  comfort: 75, ease: 12, perWarm: 2.2, coldRate: 3.2, hotRate: 2.2, soak: { drizzle: 16, rain: 45, storm: 85, snow: 12 }, grate: 20, freeze: 30, collapse: 92 };
const SEASONS = ['autumn', 'winter', 'spring', 'summer'];
const roll = (a, b) => { let x = Math.imul((a | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul((b | 0) + 0x7f4a7c15, 0xc2b2ae35); x ^= x >>> 15; x = Math.imul(x, 0x2c1b3c6d); x ^= x >>> 12; x = Math.imul(x, 0x297a2d39); return ((x ^ x >>> 15) >>> 0) / 4294967296; };
/* A smooth line through one random point every `gap` hours. */
const wave = (h, gap, salt) => { const s = (State.variables.skySeed || 7) + salt, i = Math.floor(h / gap), t = h / gap - i, e = t * t * (3 - 2 * t); return roll(s, i) * (1 - e) + roll(s, i + 1) * e; };
const skyHour = m => m / 60 + (State.variables.skyShift || 0) * 24;
const seasonAt = m => SEASONS[Math.floor(mod(dateAt(absDay(m)).m - 9, 12) / 3)];
function skyAt(m = State.variables.minutes) {
  const h = skyHour(m), day = h / 24, hour = h % 24, season = seasonAt(m), f = State.variables.skyForce, forced = f && m < f.until ? f.k : '';
  const x = wave(h, 9, 11) * .55 + wave(h, 31, 23) * .45 + { autumn: .05, winter: .03, spring: .04, summer: -.06 }[season];
  let k = x < .42 ? 'clear' : x < .53 ? 'cloud' : x < .62 ? 'grey' : x < .69 ? 'drizzle' : x < .79 ? 'rain' : 'storm';
  const mid = (SKY.warmest + SKY.coldest) / 2; let t = mid - (SKY.warmest - SKY.coldest) / 2 * Math.cos(2 * Math.PI * (absDay(m) + hour / 24 - 20) / 365) + (wave(h, 70, 37) - .5) * 2 * SKY.drift + SKY.swing * Math.cos(2 * Math.PI * (hour - 15) / 24) - (x >= .62 ? 4 : 0);
  if (forced) { k = { snow: 'rain', cold: 'clear', hot: 'clear', fog: 'grey' }[forced] || forced; if (forced === 'snow') t = Math.min(t, 27); if (forced === 'cold') t = 12; if (forced === 'hot') t = 95; if (['rain', 'storm', 'drizzle', 'fog'].includes(forced)) t = Math.max(t, 42); }
  const falls = ['drizzle', 'rain', 'storm'].includes(k), snow = falls && t <= 33;
  const fog = forced === 'fog' || (!forced && !falls && hour >= 4 && hour < 10 && season !== 'summer' && roll((State.variables.skySeed || 7) + 51, Math.floor(day)) < .22);
  return { k: snow ? 'snow' : fog ? 'fog' : k, hard: k === 'storm', t: Math.round(t), season, hour };
}
/* How much snow is lying: what fell over the last two days, less what melted. */
let snowMemo = [];
function lying() {
  const v = State.variables, key = [v.skySeed, v.skyShift, Math.floor(v.minutes / 60), v.skyForce?.k, v.skyForce?.until].join(); if (snowMemo[0] === key) return snowMemo[1];
  let n = 0; for (let m = Math.max(0, v.minutes - 2880); m <= v.minutes; m += 120) { const s = skyAt(m); n = limit(n + (s.k === 'snow' ? (s.hard ? 16 : 9) : s.t > 35 ? -(s.t - 34) : 0)); }
  snowMemo = [key, n]; return n;
}
const wet = () => State.variables.wet || 0, chill = () => State.variables.chill || 0;
const warmth = () => Object.keys(SLOTS).reduce((n, s) => n + (s && worn(s) ? worn(s).warm : 0), 0);
const keepsDry = () => { const s = skyAt(), coat = (worn('outer')?.dry || 0) / 100, u = perk('dry') ? (s.hard ? .4 : .75) : 0; return 1 - (1 - coat) * (1 - u) * (1 - (worn('hat')?.dry || 0) / 100); };
const holdsSky = k => { const s = skyAt(); switch (k) { case '': return true; case 'clear': return s.k === 'clear' || s.k === 'cloud'; case 'grey': return s.k === 'grey'; case 'rain': return ['drizzle', 'rain', 'storm'].includes(s.k); case 'storm': return s.k === 'storm'; case 'fog': case 'snow': return s.k === k; case 'white': return lying() >= 20; case 'cold': return s.t <= SKY.freeze; case 'hot': return s.t >= 84; case 'soaked': return wet() >= 60; } return s.season === k; };
/* Is the player out in it? Events, fights and stories happen wherever they started. */
let wasOut = false, sheltered = 0;
const outNow = () => { if (sheltered) return false; if (onStreet(place) || place === 'Sleep Rough' || place === 'Map') return true; return ['Event', 'Story', 'Fight', 'Meet', 'Crime', 'After', 'Sight', 'Dare'].includes(place) && wasOut; };
const inside = f => { sheltered++; try { return f(); } finally { sheltered--; } };
const aim = (t, extra = 0) => { const eff = t + extra + SKY.perWarm * warmth() * (1 - wet() * .006) - wet() * .1, d = eff - SKY.comfort; return d < -SKY.ease ? limit((d + SKY.ease) * SKY.coldRate, -100, 0) : d > SKY.ease && t > 70 ? limit((d - SKY.ease) * SKY.hotRate) : 0; };
function skyTick(hours, asleep) {
  const v = State.variables; if (v.skySeed === undefined) v.skySeed = random(1, 1e6); if (god() || testing) { v.wet = 0; v.chill = 0; return; }
  const from = v.minutes - Math.round(hours * 60), isOut = outNow(), doorway = asleep && place === 'Sleep Rough'; let left = hours, coldest = 0;
  while (left > .001) {
    const h = Math.min(left, 1), s = skyAt(from + (hours - left) * 60); left -= h;
    const fall = SKY.soak[s.k === 'snow' && s.hard ? 'drizzle' : s.k] || 0, warmAir = isOut ? Math.max(0, s.t - 40) / 4 : 40;
    v.wet = limit(wet() + (isOut && fall ? fall * h * (1 - keepsDry()) * (doorway ? .3 : 1) : -(6 + warmAir) * h));
    let goal = isOut ? aim(s.t, doorway && areaNow() === 'home' && s.t < 50 ? SKY.grate : 0) : 0; if (doorway) goal = Math.min(goal, 45);      // asleep in the heat, you kick things off
     v.chill = chill() + (goal - chill()) * (1 - Math.exp(-h * (isOut ? .5 : 1.4))); coldest = Math.min(coldest, chill());
    const k = Math.max(0, Math.abs(chill()) - 30) / 70; if (!k) continue;
    addStress(k * 2 * h); if (!asleep) setup.add('energy', -k * 2.4 * h); if (chill() > 0) { setup.add('thirst', -k * 4 * h); setup.add('hygiene', -k * 2 * h); }
    if (isOut && Math.abs(chill()) >= SKY.collapse && !v.collapsed && !(s.season === 'autumn' && chill() < 0)) { v.collapsed = chill() < 0 ? 'the cold' : 'the heat'; break; }
  }
  if (coldest < -55 && v.minutes > (v.sickUntil || 0) && random(1, 100) <= hours * (wet() > 40 ? 7 : 3)) { v.sickUntil = v.minutes + 1440; setup.say('You can\'t stop sneezing. You\'ve caught a cold.'); }
  if (isOut && !asleep) wearDown(hours * (wet() > 40 ? .3 : .15));
}
/* Being out in all weathers slowly scuffs what you've got on. It never gets worse than scuffed without a fight. */
function wearDown(chance) { if (Math.random() >= chance) return; const on = ['shoes', 'shoes', 'lower', 'outer', 'upper'].filter(s => worn(s) && (s !== 'upper' || !worn('outer'))); if (!on.length) return; const x = worn(on[random(0, on.length - 1)]), was = tearOf(x.id); if (was >= 40) return; setTear(x.id, was + 2); if (was < 15 && was + 2 >= 15) setup.say(`Your ${x.name.toLowerCase()} could do with some mending.`); }

/* ---------- saying it ---------- */
const SKY_NAME = { clear: 'Clear', cloud: 'Some cloud', grey: 'Overcast', drizzle: 'Drizzle', rain: 'Rain', storm: 'Storm', snow: 'Snow', fog: 'Fog' };
const SKY_TEXT = {
  clear: { day: ['The sky\'s so blue that people keep looking at it.', 'Hard, bright light. Every window\'s got a sun in it.', 'Not a cloud. Somebody\'s hung their bedding out over the street.'], night: ['It\'s a clear night, and there are actual stars, if you stand between the lamps.', 'The moon\'s up over the rooftops, minding its business.'] },
  cloud: { day: ['The sun comes and goes, like somebody thinking about it.', 'Big slow clouds, all going the same way.'], night: ['The moon keeps ducking behind things.', 'There\'s a bit of cloud, lit up orange from underneath.'] },
  grey: { day: ['The sky\'s the color of an old saucepan.', 'It hasn\'t rained yet. Everyone\'s carrying themselves as if it had.'], night: ['No stars tonight. The cloud\'s right down on the roofs.'] },
  drizzle: { day: ['It isn\'t raining, exactly. You\'re just getting wet.', 'A fine rain, the kind that gets into sleeves.'], night: ['Every lamp has a halo of fine rain.'] },
  rain: { day: ['It\'s raining, steadily, like it\'s being paid by the hour.', 'Rain runs down the gutters with leaves and bus tickets in it.'], night: ['The street\'s all wet light. The rain hasn\'t let up.', 'It\'s raining, and the whole city sounds like frying.'] },
  storm: { day: ['The rain\'s coming in sideways. The pigeons are walking.', 'Water\'s jumping up off the road. Thunder, somewhere over the docks.'], night: ['The storm\'s got the street to itself, and it\'s throwing the bins about.'] },
  snow: { day: ['It\'s snowing. Everything\'s gone quiet, and a bit closer together.', 'Snow, in big soft pieces, taking its time.'], night: ['Snow\'s coming down through the lamplight, and there\'s nobody else\'s footprints but yours.'] },
  fog: { day: ['Fog. The far side of the street is just a rumor.', 'The fog\'s so thick that you can hear people before they happen.'], night: ['Fog, and a foghorn, and your own footsteps.'] }
};
const hourIsDay = h => h >= 6 && h < 19;
function skyLine() {
  const s = skyAt(), L = SKY_TEXT[s.k][hourIsDay(s.hour) ? 'day' : 'night'], bits = [L[Math.floor(State.variables.minutes / 240) % L.length]];
  if (s.k !== 'snow' && lying() >= 20) bits.push('There\'s snow on the ground, going grey at the edges.');
  if (s.t <= 20) bits.push('It\'s so cold that it hurts to breathe in.'); else if (s.t <= SKY.freeze) bits.push('It\'s freezing.'); else if (s.t >= 90) bits.push('The heat comes up off the pavement like a hand.'); else if (s.t >= 84) bits.push('It\'s hot.');
  const me = feelLine(); if (me) bits.push(me); return bits.join(' ');
}
function feelLine() {
  if (god()) return ''; const c = chill(), w = wet(), g = outNow() ? aim(skyAt().t) : 0;
  if (c <= -70) return 'You can\'t feel your hands. You need to get indoors, now.'; if (c >= 70) return 'Your head\'s swimming. You need shade and water, now.';
  if (w >= 60) return c < -30 ? 'You\'re soaked through, and shivering.' : 'You\'re soaked through.'; if (c <= -30) return 'You\'re shivering.'; if (c >= 30) return 'You\'re far too hot.';
  return g <= -45 ? 'You aren\'t dressed for this. It won\'t take long to feel it.' : g >= 45 ? 'You\'re wearing too much for this.' : w >= 25 ? 'You\'re damp.' : '';
}
const skyShort = () => { const s = skyAt(); return `${holiday() ? HOLIDAYS[holiday()].name + ' · ' : ''}${SKY_NAME[s.k]}, ${s.t}°F${wet() >= 60 ? ' · Soaked' : wet() >= 25 ? ' · Damp' : ''}${chill() <= -30 ? ' · Cold' : chill() >= 30 ? ' · Hot' : ''}`; };
/* Tomorrow, honestly: it reads the same sky you'll be standing under. */
function forecast() {
  const v = State.variables, start = (Math.floor(v.minutes / 1440) + 1) * 1440, all8 = [8, 11, 14, 17, 20].map(h => skyAt(start + h * 60)), order = ['clear', 'cloud', 'grey', 'fog', 'drizzle', 'rain', 'snow', 'storm'], worst = all8.map(s => s.k).sort((a, b) => order.indexOf(b) - order.indexOf(a))[0], ts = all8.map(s => s.t), cold = skyAt(start + 28 * 60).t;
  return `Tomorrow: ${{ clear: 'clear all day', cloud: 'fair, with some cloud', grey: 'overcast', fog: 'fog early on', drizzle: 'drizzle at times', rain: 'rain', snow: 'snow', storm: 'storms' }[worst]}, up to ${Math.max(...ts)}°F, and down to ${cold}°F overnight.`;
}

/* ---------- where it touches the rest of the game ---------- */
{
  const init = PASSAGES.StoryInit, pass = setup.pass, recover = setup.recover, here = setup.here, rough = PASSAGES['Sleep Rough'], market = PASSAGES.Market, wash = PASSAGES.Laundromat, room = PASSAGES.Room, sleepOut = setup.sleepStreet;
  PASSAGES.StoryInit = () => { const o = init(); State.variables.skySeed = random(1, 1e6); return o; };
  setup.pass = (h, asleep) => { const was = State.variables.collapsed, ok = pass(h, asleep); skyTick(h, asleep); return ok && (State.variables.collapsed || '') === (was || ''); };
  setup.recover = () => { recover(); State.variables.wet = 0; State.variables.chill = 0; };
  setup.here = () => { const o = here(), s = skyAt(); return { ...o, cans: o.cans * (s.k === 'storm' ? .7 : s.k === 'rain' || s.k === 'snow' ? .85 : 1), rob: o.rob * (s.k === 'storm' || s.t <= 20 ? .5 : 1) }; };
  const second = (text, line) => { const i = text.indexOf('\n'); return i < 0 ? text + '\n' + line + '\n' : text.slice(0, i + 1) + line + '\n' + text.slice(i + 1); };
  PASSAGES['Sleep Rough'] = () => {
    const v = State.variables, lows = [0, 2, 4, 6, 8].map(h => skyAt(v.minutes + h * 60)), low = Math.min(...lows.map(s => s.t)), risk = aim(low, areaNow() === 'home' ? SKY.grate : 0), falls = lows.some(s => SKY.soak[s.k]), h = setup.hourOfDay();
    let line = `It'll get down to ${low}°F.${falls ? ' There\'s rain or snow on the way, and only so much doorway.' : ''}${areaNow() === 'home' && low < 50 ? ' There\'s a steam grate here, and it\'s better than a blanket.' : ''}${god() ? '' : risk <= -SKY.collapse ? ' Dressed like this, you won\'t wake up here. You\'ll wake up at the clinic.' : risk <= -45 ? ' You\'ll be cold.' : ''}`;
    if (low <= SKY.freeze + 2 && (h >= 18 || h < 4)) line += '\n' + link('Go to the soup kitchen hall. Bea puts out cots on freezing nights (7 hr, free)', 'Soup Kitchen', () => inside(() => { setup.pass(.3); if (!setup.pass(7, true)) return; setup.add('energy', 58); addStress(-6); setup.say('Forty cots, one stove, and somebody who snores like a ferry. Bea walks up and down with a flashlight, tucking in grown men. You\'re warm. That\'s all it is, and it\'s everything.'); })) + '\n';
    return second(rough(), line);
  };
  PASSAGES.Market = () => second(market(), `There's a small television over the counter. "${forecast()}"`);
  PASSAGES.Laundromat = () => second(wash(), wet() >= 15 ? State.variables.money >= 2 || god() ? link('Put everything through the dryer ($2, 30 min)', 'Laundromat', () => { setup.earn(-2); inside(() => setup.pass(.5)); State.variables.wet = 0; State.variables.chill = Math.max(0, chill()); addStress(-4); setup.say('You sit in a borrowed robe and watch your trousers go round. When you put them back on, it\'s like being forgiven.'); }) : 'The dryer costs $2. You don\'t have it, but it\'s warm in here.' : 'It\'s warm in here, and it smells of soap.');
  PASSAGES.Room = () => { const h = State.variables.home, o = room(); if (!h || h.locked) return o; return second(o, `Outside the window: ${SKY_NAME[skyAt().k].toLowerCase()}, ${skyAt().t}°F.${h.up.radio ? ` The radio says: "${forecast()}"` : ''}` + (wet() >= 15 ? '\n' + link('Hang your clothes by the pipe and get dry (30 min)', 'Room', () => { setup.pass(.5); State.variables.wet = 0; addStress(-3); setup.say('They steam. So do you, a bit.'); }) : '')); };
}
/* Rain and fog are good to anyone who doesn't want to be seen. */
const skyHides = () => wasOut && ['rain', 'storm', 'fog', 'snow'].includes(skyAt().k);
REMARKS.unshift([() => wet() >= 60, 'They look at the puddle you\'re making. "Is it raining?" they say.', 3], [() => wasOut && skyAt().t <= SKY.freeze && !worn('outer'), '"Where\'s your coat?" they say, before they say anything else.', 4]);

/* ---------- drawing it: still, muted, and never a flash ---------- */
function skyPaint(part) {
  const s = skyAt(), day = hourIsDay(s.hour); let o = '';
  if (part === 'back') { if (['grey', 'drizzle', 'rain', 'storm', 'snow', 'fog'].includes(s.k)) o += `<rect width="700" height="300" fill="${day ? '#7b7d86' : '#1b1b24'}" opacity="${s.k === 'storm' ? .75 : s.k === 'rain' ? .6 : .45}"/>`; else { o += day ? '' : `<path d="M90 34h2v2h-2zM210 22h2v2h-2zM352 40h2v2h-2zM470 18h2v2h-2zM640 46h2v2h-2zM290 66h2v2h-2z" fill="#cfc6bd" opacity=".6"/>`; if (s.k === 'cloud') o += `<path d="M80 62q24-26 56-8q34-16 52 10q22 0 22 14H62q0-14 18-16zM430 44q22-20 46-6q28-12 42 8q20 2 20 13H414q0-13 16-15z" fill="${day ? '#c3bcbd' : '#3b3547'}" opacity=".55"/>`; } }
  if (part === 'ground' && lying() >= 20) o += `<path d="M0 262q90-9 180-4t180-3 180 3 160-4v14H0z" fill="${day ? '#c5c6cd' : '#7f8292'}"/>`;
  if (part === 'front') {
    if (['drizzle', 'rain', 'storm'].includes(s.k)) { const n = { drizzle: 26, rain: 52, storm: 86 }[s.k], lean = s.k === 'storm' ? 13 : 4; let d = ''; for (let i = 0; i < n; i++) d += `M${Math.floor(roll(i, 3) * 720)} ${Math.floor(roll(i, 5) * 270)}l-${lean} ${s.k === 'drizzle' ? 9 : 19}`; o += `<path d="${d}" stroke="#aab4c0" stroke-width="1.6" opacity=".38" fill="none"/>`; }
    if (s.k === 'snow') for (let i = 0; i < 60; i++) o += `<circle cx="${Math.floor(roll(i, 3) * 700)}" cy="${Math.floor(roll(i, 5) * 275)}" r="${1.4 + roll(i, 9) * 1.8}" fill="#d7d8de" opacity=".6"/>`;
    if (s.k === 'fog') o += `<rect width="700" height="300" fill="${day ? '#a5a5ab' : '#3a3a46'}" opacity=".42"/><rect y="150" width="700" height="150" fill="${day ? '#b0afb4' : '#41414e'}" opacity=".3"/>`;
  }
  return o;
}
